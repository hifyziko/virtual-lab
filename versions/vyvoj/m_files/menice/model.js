/* Ideal educational circuits; time in seconds, voltage in volts, current in amperes. */
const ConverterModel = (() => {
  const tau = 2 * Math.PI;
  const phase = (x, k) => Math.sin(tau * (x - k / 3));
  const mod = (x, n) => ((x % n) + n) % n;
  const pairs = [[0,1],[0,2],[1,2],[1,0],[2,0],[2,1]];
  function bridge(x, delay = 0) {
    const sector = mod(Math.floor(6 * (x - delay / 360 - 1 / 12) + 1e-10), 6);
    const [hi, lo] = pairs[sector];
    const volts = [0,1,2].map(k => 24 * phase(x,k));
    return {hi, lo, volts, out:volts[hi] - volts[lo]};
  }
  const diodeForwardDrop = 0.7;
  const diodeGroups = {
    star: {upper:[1,2,3],lower:[]},
    three: {upper:[1,3,5],lower:[4,6,2]},
    single: {upper:[1,3],lower:[4,2]}
  };
  function diodeReading(sample,mode,selected,drop){
    const {upper,lower}=diodeGroups[mode];
    const upperPhase=upper.indexOf(selected);
    const top=upperPhase>=0;
    const k=top?upperPhase:lower.indexOf(selected);
    const [hi,lo]=sample.state;
    const v=sample.values;
    const phaseVoltage=v[k];
    const conducting=k===(top?hi:lo);
    // Both DC rails float relative to the source when the whole bridge blocks.
    // Only the difference between the rail potentials is known in this state.
    if(hi<0&&mode!=='star')return [null,0];
    const rail=top?(mode==='star'?v[3]:v[hi]-drop):v[lo]+drop;
    return [conducting?drop:top?phaseVoltage-rail:rail-phaseVoltage,conducting?v[4]:0];
  }
  const thyristorForwardDrop = 0.9;
  const switchResistance = 0.1;
  function driveVoltageRatio(mode,freq,settings={}){
    const ceiling=(settings.ceiling??100)/100, boost=(settings.boost??12)/100;
    if(mode==='fixed')return ceiling;
    const base=mode==='boosted'?boost+(1-boost)*Math.max(0,freq-5)/45:freq/50;
    return Math.min(ceiling,base);
  }
  function referencePhase(t,p){
    return tau*50*(p.frequencyStep?Math.min(t,(p.stepMs??42)/1000):t);
  }
  function voltageScale(id,supply){
    if(supply!=='drive')return 1;
    if(id==='pulzni')return 220/24;
    if(id==='pwm'||id==='jednofazovy')return 325/30;
    return 230*Math.SQRT2/24;
  }
  function solve(id, settings) {
    const scale=(id==='diody'||id==='tyristory')&&settings.inputVoltage>0
      ?settings.inputVoltage*Math.SQRT2/24:voltageScale(id,settings.supply);
    // The ideal circuits are linear for fixed switching states. Solve at the
    // bench base voltage and refer volts, amps and watts to the selected source.
    const p={...settings,emf:(settings.emf??6)/scale};
    const inductiveOnly=id==='stridavy'&&p.load==='l';
    const resistance=inductiveOnly?.001:(p.resistance??10), inductance=(p.inductance??5)/1000;
    const drops=p.conductionDrops || (id==='diody' && p.diodeDrop);
    const diodeDrop=drops?diodeForwardDrop/scale:0;
    const thyristorDrop=drops?thyristorForwardDrop/scale:0;
    const deviceR=drops?switchResistance:0;
    const bridgeR=(id==='jednofazovy'&&!p.splitSupply?2:1)*deviceR;
    const lagEmf=(p.lag??0)*Math.PI/180;
    const freq = p.freq || 50, carrier = p.carrier || 500, duty = (p.duty ?? 50) / 100;
    const sourcePeriod = id === 'kmitocet' ? 1 / freq : .02;
    const periods = (p.periods===2 ? 2 : 1)*(p.recordFactor??1);
    const period = periods*sourcePeriod;
    const switching = id==='pwm' || id==='pulzni' || (id==='jednofazovy' && p.mode!=='six');
    const count = switching ? Math.max(2400,Math.ceil(period*carrier*(p.recordFactor>1?100:400))) : 2400*periods;
    const stepTime=(p.stepMs??(p.periods===2?20:10))/1000;
    const frequencyStep=id==='jednofazovy'&&p.frequencyStep;
    const dt = period / count;
    const decay = Math.exp(-dt * resistance / inductance);
    const bridgeDecay = bridgeR?Math.exp(-dt*(resistance+bridgeR)/inductance):decay;
    const samples = [];
    const hasEmf = p.load === 'motor';
    const emfAmplitude = hasEmf ? (p.emf ?? 6) : 0;
    let current = 0, thyristor = 0;
    const controlled=id==='tyristory';
    const firingAngle=Math.max(0,Math.min(165,Number.isFinite(p.angle)?p.angle:0));
    const firingStep=p.mode==='single'?180:p.mode==='three'?60:120;
    let activeHi=-1,activeLo=-1;
    const direction = i => Math.abs(i)<1e-7 ? 0 : Math.sign(i);
    const startup=inductiveOnly||(id==='jednofazovy'&&p.startup);
    // Warm up loads shown in steady state before the displayed window.
    for (let n = startup?0:-Math.ceil((id==='pulzni'?.24:Math.max(.06,10*inductance/resistance)) / dt); n <= count; n++) {
      const t = n * dt, x = t * 50, theta = tau * x;
      const cycle = mod(t * carrier + 1e-12,1);
      const tri = id === 'pwm' ? cycle : 1 - Math.abs(2 * cycle - 1);
      const sine = Math.sin(frequencyStep?referencePhase(t,p):theta);
      const grid = bridge(x), delay = p.angle || 0;
      let values, state, metric, gates;
      const loadCurrent = (voltage,emf=0) => {
        const target = (voltage-emf)/resistance;
        current = p.load === 'r' ? target : current * decay + target * (1 - decay);
        return current;
      };
      if (id === 'diody' || id === 'tyristory') {
        const single = p.mode === 'single';
        const midpoint=p.mode==='star';
        const halfCycle=mod(n,2400);
        const input=single&&halfCycle%1200===0?0:24*sine;
        const volts=single?[input,0,0]:grid.volts;
        const b=controlled?bridge(x,firingAngle):grid;
        const positive=mod(360*x-(controlled?firingAngle:0)+1e-9,360)<180;
        const hi=single?(positive?0:1):b.hi;
        const lo=midpoint?-1:single?1-hi:b.lo;
        const drop=(controlled?thyristorDrop:diodeDrop)*(midpoint?1:2);
        if(controlled){
          // A short paired firing pulse also permits a bridge to restart from zero current.
          const pulse=mod(360*x-(single?0:30)-firingAngle+1e-9,firingStep)<1;
          gates=pulse?[hi,lo]:[-1,-1];
          if(pulse){
            if(activeHi>=0){
              if(volts[hi]>=volts[activeHi]-1e-10)activeHi=hi;
              if(!midpoint&&volts[lo]<=volts[activeLo]+1e-10)activeLo=lo;
            }else if(volts[hi]-(midpoint?0:volts[lo])-drop>emfAmplitude){
              activeHi=hi;activeLo=lo;
            }
          }
        }else{activeHi=hi;activeLo=lo;}
        let v=emfAmplitude;
        if(activeHi>=0){
          v=volts[activeHi]-(midpoint?0:volts[activeLo])-drop;
          current=Math.max(0,loadCurrent(v,emfAmplitude));
          if(!current){activeHi=-1;activeLo=-1;v=emfAmplitude;}
        }
        state=[activeHi,activeLo];
        values=[...volts,v,current];
        metric = v;
      } else if (id === 'pwm' || id === 'jednofazovy') {
        const half = id === 'pwm';
        const wave=p.wave==='triangle'?2/Math.PI*Math.asin(sine):sine;
        const modulation=p.wave==='step'?(t>=stepTime-1e-12?(p.levelAfter??50):(p.level??-50))/100:
          p.wave==='constant'?(p.level??0)/100:(p.depth??80)/100*wave;
        const ref=half&&p.mode==='fixed'?duty:.5+.5*modulation;
        const gate = p.mode==='pwm'?ref>=tri:ref>tri;
        const rightGate=p.mode==='unipolar'?1-ref>tri:!gate;
        const ideal = half ? 30 * Number(gate) : (Number(gate)-Number(rightGate))*(p.splitSupply?15:30);
        const emf = half && p.mode==='fixed' ? emfAmplitude : emfAmplitude*Math.sin(theta-lagEmf);
        const target = (ideal-emf)/(resistance+bridgeR);
        const nextCurrent = p.load==='r'?target:current*bridgeDecay+target*(1-bridgeDecay);
        const i = startup&&p.load!=='r'?current:nextCurrent, v = ideal-bridgeR*i;
        current = nextCurrent;
        values = [ref, tri, Number(gate), v, i]; state = [Number(gate),Math.sign(i)];
        if(p.mode==='unipolar')state.push(Number(rightGate));
        metric = v;
      } else if (id === 'stridavy') {
        const polarity = sine >= 0 ? 1 : -1;
        // Sustained firing command from alpha to the end of each half-cycle.
        const emf=emfAmplitude*Math.sin(theta-lagEmf);
        if (delay<180 && !thyristor && polarity*(24*sine-emf)>thyristorDrop && mod(x, .5)*360+1e-9 >= delay) thyristor = polarity;
        let v = thyristor ? 24*sine-thyristor*thyristorDrop : emf;
        let i = loadCurrent(v,emf);
        if (thyristor && i*thyristor <= 0) {
          current = 0; i = 0; thyristor = 0; v = emf;
        }
        values = [24*sine,v,i]; state = [thyristor]; metric = v*v;
      } else if (id === 'kmitocet') {
        const link = 1.5*Math.sqrt(3)*48/Math.PI-2*diodeDrop;
        const amplitude = link/2*driveVoltageRatio(p.mode,freq,p);
        const u = amplitude*phase(t*freq,0);
        const reactance=p.load==='r'?0:tau*freq*inductance;
        const lag=Math.atan2(reactance,resistance+deviceR);
        const currents=[0,1,2].map(k=>{
          const angle=tau*(t*freq-k/3)-lag;
          return (amplitude*Math.sin(angle)-emfAmplitude*Math.sin(angle-lagEmf))/Math.hypot(resistance+deviceR,reactance);
        });
        values = [grid.out-2*diodeDrop,link,u-deviceR*currents[0],
          amplitude*phase(t*freq,1)-deviceR*currents[1],
          amplitude*phase(t*freq,2)-deviceR*currents[2],currents[0]];
        const power=currents.reduce((sum,i,k)=>sum+i*amplitude*phase(t*freq,k),0);
        state = [power>1e-7?grid.hi:-1,power>1e-7?grid.lo:-1,...currents.map(direction),direction(power)];
      } else {
        // Three-phase six-pulse bridge, constant DC current. Match the PWM input's
        // sinusoidal current to the diode input's mean three-phase active power.
        const dcCurrent = Math.max(0,loadCurrent(grid.out-2*diodeDrop,emfAmplitude));
        const rect = dcCurrent*(Number(grid.hi === 0)-Number(grid.lo === 0));
        values = [24*sine,rect,0,24*sine*rect]; state=[grid.hi,grid.lo]; metric=24*sine*rect;
      }
      if (n >= 0) samples.push(controlled?{values,state,metric,gates}:{values,state,metric});
    }
    const meanCount=count/periods;
    let result = id==='kmitocet' ? null : samples.slice(0,meanCount).reduce((sum,s) => sum+s.metric,0)/meanCount;
    if(id==='aktivni'){
      const dcBus=52, dcPower=dcBus*(dcBus-emfAmplitude)/resistance/3;
      // First-order conduction loss evaluated at the ideal sinusoidal current.
      const shift=(p.phi??0)*Math.PI/180;
      const gain=1/Math.cos(shift);
      const activePower=dcPower+deviceR*(2*dcPower*gain/24)**2/2;
      for(let n=0;n<=count;n++){
        const s=samples[n],x=n/count;
        const peak=2*activePower*gain/24;
        s.values[2]=peak*phase(x-shift/tau,0);
        // Per-phase averaged bridge terminal voltage referred to the grid neutral.
        const diDt=tau*50*peak*Math.cos(tau*x-shift);
        s.bridgeVoltage=(s.values[0]-.001*diDt)*scale;
        if(p.mode==='active'){
          s.values[3]=s.values[0]*s.values[2];
          s.state=[...([0,1,2].map(k=>direction(activePower*phase(x-shift/tau,k)))),direction(activePower)];
        }
      }
      if(p.mode==='active')result=activePower;
    }
    if (id === 'stridavy') result = Math.sqrt(result);
    if(scale!==1){
      const normalized=id==='pwm'||id==='jednofazovy'?3:id==='pulzni'?1:0;
      for(const s of samples){
        for(let k=normalized;k<s.values.length;k++)s.values[k]*=id==='aktivni'&&k===3?scale*scale:scale;
        if(s.metric!==undefined)s.metric*=id==='aktivni'||id==='stridavy'?scale*scale:scale;
      }
      if(result!==null)result*=id==='aktivni'?scale*scale:scale;
    }
    return {samples,period,result};
  }
  // Integrate the RL response between comparator crossings. The two sides of
  // each switching edge share a timestamp, including at the reset of the ramp.
  function fastPwm(p){
    const period=p.periods===2?.04:.02, fs=p.carrier, ud=30*voltageScale('pwm',p.supply);
    const pathR=p.conductionDrops?switchResistance:0;
    const r=(p.resistance??10)+pathR, l=(p.inductance??5)/1000, resistive=p.load==='r';
    const fixed=p.mode==='fixed', emf=p.load==='motor'?(p.emf??6):0;
    const omega=tau*50, lag=(p.lag??0)*Math.PI/180;
    const z=resistive?r:Math.hypot(r,omega*l), loadLag=resistive?0:Math.atan2(omega*l,r);
    const ref=t=>fixed?(p.duty??50)/100:.5+.005*(p.depth??80)*Math.sin(omega*t);
    const samples=[];
    let base=0, onTime=0, dropArea=0;
    // The homogeneous transient has decayed by exp(-24) at the start of the record.
    const first=resistive?0:-Math.ceil(24*l/r*fs);
    for(let j=first;j<=Math.floor(period*fs);j++){
      const t0=j/fs;
      let duty=ref(t0);
      if(!fixed){
        // The slope of the reference is much smaller than the carrier slope.
        for(let k=0;k<10;k++)duty=ref((j+duty)/fs);
      }
      const split=(j+duty)/fs;
      if(j>=0)onTime+=Math.max(0,Math.min(period,split)-t0);
      for(const on of [true,false]){
        const from=on?t0:split,to=on?split:(j+1)/fs;
        if(to<=from)continue;
        const target=on?ud/r:0;
        const response=t=>resistive?target:base+(target-base)*(-Math.expm1(-(t-from)*r/l));
        if(j>=0&&from<=period){
          const last=Math.min(to,period);
          const divisions=Math.max(1,Math.ceil((last-from)*Math.max(600000,4*fs)));
          let previous;
          for(let k=0;k<=(last===from?0:divisions);k++){
            const t=k===divisions?last:from+(last-from)*k/divisions;
            const ui=fixed?emf:emf*Math.sin(omega*t-lag);
            const i0=response(t),i=i0-(fixed?emf/r:emf*Math.sin(omega*t-lag-loadLag)/z);
            const drop=pathR*i;
            if(previous)dropArea+=(t-previous.t)*(drop+previous.drop)/2;
            previous={t,drop};
            samples.push({time:t,values:[ref(t),Math.max(0,Math.min(1,(t-t0)*fs)),+on,(on?ud:0)-drop,i,ui,i0,duty*ud],state:[+on,Math.sign(i)]});
          }
        }
        base=response(to);
      }
    }
    return {samples,period,result:(ud*onTime-dropArea)/period};
  }
  function squareBridge(p){
    const cycle=.02, samplesPerCycle=2400, periods=(p.periods===2?2:1)*(p.recordFactor??1);
    const period=cycle*periods, count=samplesPerCycle*periods, omega=tau/cycle;
    const u=30*voltageScale('jednofazovy',p.supply);
    const pathR=p.conductionDrops?2*switchResistance:0;
    const r=(p.resistance??10)+pathR, l=(p.inductance??5)/1000;
    const resistive=p.load==='r';
    const emf=p.load==='motor'?(p.emf??6):0, lag=(p.lag??0)*Math.PI/180;
    const phaseLag=Math.atan2(omega*l,r);
    const impedance=Math.hypot(r,omega*l);
    const target=u/r;
    const peak=target*Math.tanh(cycle*r/(4*l));
    const samples=[];
    // The startup record adds the decaying offset needed for zero initial current.
    const startup=p.startup&&!resistive;
    let voltageSum=0;
    // Use the integer sample index so the switch falls exactly on the edge.
    for(let n=0;n<=count;n++){
      const t=n*period/count;
      const index=n%samplesPerCycle, half=samplesPerCycle/2;
      const gate=+(index<half), sign=gate?1:-1;
      const sinceEdge=(index%half)*cycle/samplesPerCycle;
      const transient=startup?Math.exp(-t*r/l):0;
      const baseline=sign*(resistive?target:
        -peak+(target+peak)*-Math.expm1(-sinceEdge*r/l))+peak*transient;
      const induced=emf*Math.sin(omega*t-lag);
      const i=baseline-emf/impedance*(Math.sin(omega*t-lag-phaseLag)-Math.sin(-lag-phaseLag)*transient);
      const v=sign*u-pathR*i;
      if(n<samplesPerCycle)voltageSum+=v;
      samples.push({values:[.5+.005*(p.depth??80)*Math.sin(omega*t),
        1-Math.abs(2*mod(t*(p.carrier||500)+1e-12,1)-1),gate,v,i,induced,baseline],
        state:[gate,Math.sign(i)],metric:v});
    }
    return {samples,period,result:startup?voltageSum/samplesPerCycle:0};
  }
  // Phase-peak dq convention, d aligned with the grid voltage.
  // An averaged inner current loop and the capacitor energy balance are
  // integrated on the same time grid. The dc port supplies a constant load.
  // Hold the averaged regulator sample throughout the local 1 ms carrier window.
  function rectifierPwm(sample,time,frequency,offsetUs){
    const bus=sample.values[1],phaseV=[0,1,2].map(k=>{
      const angle=tau*(50*time-k/3);
      return sample.vd*Math.cos(angle)-sample.vq*Math.sin(angle);
    });
    const common=-(Math.max(...phaseV)+Math.min(...phaseV))/2;
    const references=phaseV.map(v=>2*(v+common)/bus);
    const phase=(offsetUs*frequency/1e6)%1;
    const carrier=1-4*Math.abs(phase-.5);
    const gates=references.map(v=>Number(v>carrier));
    const poles=gates.map(g=>(g-.5)*bus);
    return {references,common,phaseV,carrier,gates,poles,bus,feasible:sample.requiredBus<=bus};
  }
  function regulatedRectifier(p){
    const period=.5*(p.recordFactor??1), count=Math.round(period*10000), dt=period/count, peak=230*Math.SQRT2;
    const c=(p.busC??4700)*1e-6, reactor=(p.gridL??1)/1000, loadPower=p.loadPower??1800, nominal=700, event=(p.stepMs??80)/1000;
    // Fixed current-controller gain Kp = Lnom / tauNom, with ideal decoupling.
    const currentTau=(p.loopMs??3)/1000*reactor/.001;
    const response=-Math.expm1(-dt/currentTau);
    const base=loadPower/(1.5*peak), samples=[];
    let energy=.5*c*nominal**2, d=base, q=0, firstInfeasibleTime=null;
    for(let n=0;n<=count;n++){
      const time=n*dt, changed=time>=event-1e-12;
      const reference=nominal+(p.mode==='voltage'&&changed?(p.voltageStep??50):0);
      // The reference current supplies the load and corrects stored energy.
      const dRef=base+(p.mode==='voltage'?(.5*c*reference**2-energy)/(.075*1.5*peak):(changed?(p.dStep??0):0));
      const qRef=p.mode==='dq'&&changed?(p.qStep??6):0;
      const phases=[0,1,2].map(k=>{
        const angle=tau*(50*time-k/3);
        return d*Math.cos(angle)-q*Math.sin(angle);
      });
      const bus=Math.sqrt(2*energy/c);
      // Converter-side voltage across a lossless grid reactor, grid-to-bridge current.
      const omega=tau*50;
      const vd=peak-reactor*((dRef-d)/currentTau-omega*q);
      const vq=-reactor*((qRef-q)/currentTau+omega*d);
      // Any common-mode shift cancels in the line-to-line voltage span.
      const phaseVoltage=[0,1,2].map(k=>{
        const angle=tau*(50*time-k/3);
        return vd*Math.cos(angle)-vq*Math.sin(angle);
      });
      const requiredBus=Math.max(...phaseVoltage)-Math.min(...phaseVoltage);
      if(firstInfeasibleTime===null && requiredBus>bus)firstInfeasibleTime=time;
      samples.push({requiredBus,values:[reference,bus,...phases,dRef,d,qRef,q],vd,vq,state:[changed?1:0],metric:1.5*peak*d});
      const nextD=d+(dRef-d)*response;
      const nextQ=q+(qRef-q)*response;
      // Subtract the energy gained by the three input reactors.
      energy+=(1.5*peak*(d+nextD)/2-loadPower)*dt-.75*reactor*(nextD**2+nextQ**2-d**2-q**2);
      d=nextD;q=nextQ;
    }
    return {period,samples,firstInfeasibleTime,result:samples[count].values[1]};
  }
  // Three independent DC-port experiments with the same equivalent resistive load.
  // Backward Euler with a blocking diode at the source. Times and stored states
  // correspond to the end of the integration step in every exported sample.
  const linkSourceResistance=1;
  function compareLinks(p){
    const period=.02, count=2400, dt=period/count, rs=linkSourceResistance;
    const r=p.linkR??20, l=(p.linkL??15)/1000, c=(p.linkC??1000)*1e-6;
    const a=dt/l, b=dt/c, unload=1+b/r, scale=voltageScale('kmitocet',p.supply);
    let iL=0,uC=0,iLC=0,uLC=0;
    const samples=[];
    for(let n=-Math.ceil(.4/dt);n<=count;n++){
      const u=scale*bridge(50*n*dt).out-(p.conductionDrops?2*diodeForwardDrop:0);
      iL=(iL+a*u)/(1+a*(rs+r));
      const freeU=uC/unload;
      uC=u>freeU?(uC+b*u/rs)/(unload+b/rs):freeU;
      iLC=Math.max(0,(iLC+a*(u-uLC/unload))/(1+a*(rs+b/unload)));
      uLC=(uLC+b*iLC)/unload;
      if(n>=0)samples.push({state:[1],values:[u,uC,uLC,null,null,iL,null,iLC,null]});
    }
    return {period,samples,result:null};
  }
  function chopper(p){
    const boost=p.mode==='boost', hysteresis=p.controlMode==='hyst';
    const source=24*voltageScale('pulzni',p.supply), r=p.resistance??10, l=(p.inductance??5)/1000;
    const resistive=!boost&&p.load==='r', emf=p.load==='motor'?(p.emf??0):0;
    const parallelLoad=boost&&['rl','motor'].includes(p.load);
    const inputInductance=parallelLoad?.080:l;
    const stepTime=(p.stepMs??10)/1000;
    const dutyBefore=(p.duty??50)/100, dutyAfter=(p.dutyAfter??p.duty??50)/100;
    const peak=(p.shape??50)/100, frequency=p.carrier??500;
    const setpoint=p.setpoint??10, band=p.band??2;
    const period=(p.periods===2?.04:.02)*(p.recordFactor??1), count=Math.max(8000,Math.ceil(period*frequency*200),Math.ceil(period*200000));
    const dt=period/count, decay=-Math.expm1(-r*dt/l);
    const switchR=p.conductionDrops?switchResistance:0, forward=p.conductionDrops?diodeForwardDrop:0;
    const pathDecay=-Math.expm1(-(r+switchR)*dt/l);
    let current=0,loadCurrent=0,on=true,sum=0,lastDecision=-1;
    const samples=[];
    for(let n=0;n<=count;n++){
      const afterStep=n*dt>=stepTime-1e-12;
      const duty=afterStep?dutyAfter:dutyBefore;
      const target=afterStep?(p.setpointAfter??setpoint):setpoint;
      const phase=mod(n*dt*frequency+1e-12,1);
      const carrier=peak===0?1-phase:peak===1?phase:phase<peak?phase/peak:(1-phase)/(1-peak);
      if(!hysteresis)on=duty>carrier;
      else if(!resistive||Math.floor(n*dt*20000+1e-9)!==lastDecision){
        if(current>=target+band/2)on=false;
        else if(current<=target-band/2)on=true;
        lastDecision=Math.floor(n*dt*20000+1e-9);
      }
      if(resistive)current=on?Math.max(0,(source-emf)/(r+switchR)):0;
      const applied=on?source-switchR*current:-forward;
      const injected=on?0:current;
      const output=parallelLoad?loadCurrent:boost?injected:current;
      // KCL at the output: D2 clamps negative voltage, the shunt takes
      // surplus input-reactor current without forcing the load current to jump.
      const voltage=parallelLoad?Math.max(-forward,40*(injected-loadCurrent)):
        boost?r*output:current>0||on&&source>=emf?applied:Math.max(0,emf);
      const freewheel=parallelLoad&&loadCurrent+voltage/40>injected+1e-9;
      const offSlope=source-voltage-forward;
      const inputL=boost?(on?applied:current>0?offSlope:Math.max(0,offSlope)):0;
      samples.push({values:[hysteresis?current:duty,hysteresis?target-band/2:carrier,voltage,output,emf,0],state:[+on,+(current>0),+freewheel,Math.sign(output),parallelLoad?Math.sign(voltage):0],
        metric:voltage,feedback:current,target,inputL});
      if(n<count)sum+=voltage;
      if(parallelLoad)loadCurrent+=((voltage-emf)/r-loadCurrent)*decay;
      if(boost&&(on||parallelLoad))current=Math.max(0,current+dt*inputL/inputInductance);
      else if(!resistive){
        const target=boost?(source-forward)/r:on?(source-emf)/(r+switchR):(-forward-emf)/r;
        current=Math.max(0,current+(target-current)*(on?pathDecay:decay));
      }
    }
    // With V1 held off, the source still supplies the load through D1.
    const offVoltage=Math.max(0,source-forward);
    const offCurrent=Math.max(0,(offVoltage-emf)/r)+(parallelLoad?offVoltage/40:0);
    const last=samples[samples.length-1];
    const aboveBand=boost&&hysteresis&&!last.state[0]&&last.feedback>last.target+band/2&&last.inputL>0;
    return {period,samples,result:sum/count,offCurrent:aboveBand?offCurrent:null};
  }
  function simulate(id,p){
    if(id==='pulzni'){
      const model=chopper(p);
      if(p.load==='motor'&&p.emf){
        const baseline=chopper({...p,emf:0});
        model.samples.forEach((s,n)=>s.values[5]=baseline.samples[n].values[3]);
      }else model.samples.forEach(s=>s.values[5]=s.values[3]);
      return model;
    }
    if(id==='tyristory'&&!Object.hasOwn(diodeGroups,p.mode))p={...p,mode:'star'};
    if(id==='kmitocet'&&p.view==='flow')return compareLinks(p);
    if(id==='aktivni'&&(p.mode==='voltage'||p.mode==='dq'))return regulatedRectifier(p);
    if(id==='pwm'&&['half','bridge'].includes(p.mode)){
      const model=simulate('jednofazovy',{...p,mode:'pwm',splitSupply:p.mode==='half'});
      const n=model.samples.length-1, cycles=model.period*p.carrier;
      let first=0;
      while(first<n){
        const edge=Math.floor(first*cycles/n+1e-9)+1;
        const end=Math.min(n,Math.max(first+1,Math.ceil(edge*n/cycles-1e-9)));
        let total=0;
        for(let i=first;i<end;i++)total+=model.samples[i].values[3];
        for(let i=first;i<end;i++)model.samples[i].values.push(total/(end-first));
        first=end;
      }
      model.samples[n].values.push(model.samples[n-1].values[7]);
      return model;
    }
    if(id==='jednofazovy'&&p.mode!=='pwm'&&p.mode!=='unipolar')return squareBridge(p);
    if(id==='pwm'&&p.carrier>2000)return fastPwm(p);
    const result=solve(id,p),motor=p.load==='motor';
    // A matched second experiment isolates the effect of the induced voltage.
    const baseline=motor&&p.emf!==0?solve(id,{...p,emf:0}):result;
    const currentIndex={diody:4,tyristory:4,pwm:4,pulzni:3,jednofazovy:4,stridavy:2,kmitocet:5,aktivni:p.mode==='active'?2:1}[id];
    const ac=id==='jednofazovy'||id==='stridavy'||id==='kmitocet'||(id==='pwm'&&p.mode==='sine');
    const frequency=id==='kmitocet'?(p.freq||50):50;
    const count=result.samples.length-1;
    for(let n=0;n<=count;n++){
      const sample=result.samples[n],time=result.period*n/count;
      const ui=motor?(p.emf??6)*(ac?Math.sin(tau*frequency*time-(p.lag??0)*Math.PI/180):1):0;
      if(id!=='stridavy')sample.values.push(ui,baseline.samples[n].values[currentIndex]);
      if(id==='pwm')sample.values.push(sample.values[0]*30*voltageScale(id,p.supply));
      if(id==='aktivni')sample.values.push(sample.bridgeVoltage);
      if(id==='kmitocet')sample.values.push(24*voltageScale(id,p.supply)*phase(50*time,0));
    }
    if(id==='diody'||id==='tyristory'){
      const mode=Object.hasOwn(diodeGroups,p.mode)?p.mode:'three';
      const {upper,lower}=diodeGroups[mode];
      const selected=[...upper,...lower].includes(p.selectedDiode)?p.selectedDiode:upper[0];
      const drop=p.diodeDrop||p.conductionDrops?(id==='tyristory'?thyristorForwardDrop:diodeForwardDrop):0;
      result.meanCurrent=result.samples.slice(0,2400).reduce((sum,s)=>sum+s.values[4],0)/2400;
      for(const sample of result.samples)
        sample.values.push(...diodeReading(sample,mode,selected,drop));
    }
    return result;
  }
  // Voltage probes use the direction drawn at their component (start minus tip).
  function switchNumber(leg,upper,legs){
    return upper?2*leg+1:(legs===2?[4,2]:[4,6,2])[leg];
  }
  // 0 = bez proudu, 1 = tranzistor, 2 = antiparalelní dioda.
  function conductingValve([gate,currentSign,rightGate=1-gate],leg,upper){
    const upperSelected=Boolean(leg===0?gate:rightGate);
    if(!currentSign||upperSelected!==upper)return 0;
    const outgoing=leg===0?currentSign:-currentSign;
    return (upper?outgoing>0:outgoing<0)?1:2;
  }
  function componentVoltages(id){
    const probes=[];
    const add=(symbol,read,available=()=>true,band=1)=>probes.push({symbol,read,available,band});
    const dc=p=>30*voltageScale(id,p.supply);
    const links=p=>id==='kmitocet'&&p.view==='flow';
    if(['diody','tyristory','pwm','jednofazovy','pulzni','stridavy','kmitocet'].includes(id)){
      const indices={diody:[3,4,5],tyristory:[3,4,5],pwm:[3,4,5],jednofazovy:[3,4,5],stridavy:[1,2],pulzni:[2,3,4],kmitocet:[2,5,6]}[id];
      const [u,i,e]=indices;
      const resistance=p=>p.load==='l'?.001:(p.resistance??10);
      const visibleLoad=p=>!links(p);
      add('u_R',(s,p)=>resistance(p)*s.values[i],p=>visibleLoad(p)&&p.load!=='l');
      add('u_L',(s,p)=>(u<0?s.metric:s.values[u])-resistance(p)*s.values[i]-(e===undefined?0:s.values[e]),p=>visibleLoad(p)&&p.load!=='r');
    }
    if(id==='stridavy'){
      add('u_{V1}',s=>s.values[0]-s.values[1]);
      add('u_{V2}',s=>s.values[1]-s.values[0]);
    }
    if(id==='pulzni'){
      const input=p=>24*voltageScale(id,p.supply);
      add('U_1',(s,p)=>input(p));
      probes.push({symbol:'I_{\\max}',unit:'\\mathrm A',band:0,available:p=>p.controlMode==='hyst',read:(s,p)=>s.target+p.band/2});
      add('u_{L_d}',s=>s.inputL,p=>p.mode==='boost');
      const parallel=p=>p.mode==='boost'&&['rl','motor'].includes(p.load);
      add('u_{R_p}',s=>s.metric,parallel);
      add('u_{D2}',s=>-s.metric,parallel);
      add('u_{V1}',(s,p)=>p.mode==='boost'?input(p)-s.inputL:input(p)-s.metric);
      add('u_{D1}',(s,p)=>p.mode==='boost'?input(p)-s.inputL-s.metric:-s.metric);
    }
    if(id==='jednofazovy')probes.push({symbol:'-u_r^*',unit:'1',band:0,available:p=>p.mode==='unipolar',
      read:(s,p,t)=>-(p.depth??80)/100*Math.sin(referencePhase(t,p))});
    if(id==='jednofazovy')probes.push({symbol:'i_d',unit:'\\mathrm A',band:2,
      available:p=>p.mode==='pwm'||p.mode==='unipolar',read:s=>(s.state[0]-(s.state[2]??1-s.state[0]))*s.values[4]});
    if(id==='pwm'||id==='jednofazovy'){
      add('U_d',(s,p)=>dc(p));
      for(const [leg,phase] of ['a','b'].entries())for(const upper of [true,false]){
        const index=switchNumber(leg,upper,2);
        const half=p=>id==='pwm'&&p.mode!=='bridge';
        const exists=p=>leg===0||!half(p);
        const drop=(s,p)=>{
          const bus=dc(p),output=s.values[3],pole=p.mode==='half'?bus/2+output:half(p)?output:(bus+(leg?-output:output))/2;
          if(p.mode==='unipolar'){
            const gate=leg===0?s.state[0]:s.state[2];
            const current=leg===0?s.values[4]:-s.values[4];
            const terminal=gate*bus-(p.conductionDrops?switchResistance*current:0);
            return upper?bus-terminal:terminal;
          }
          return upper?bus-pole:pole;
        };
        if(id==='jednofazovy'){
          for(const [device,kind] of [['V',1],['D',2]]){
            probes.push({symbol:'i_{'+device+index+'}',deviceCurrent:true,unit:'\\mathrm A',band:2,available:exists,
              read:s=>conductingValve(s.state,leg,upper)===kind?Math.abs(s.values[4]):0});
          }
        }
        add('u_{V'+index+'}',drop,exists);
        add('u_{D'+index+'}',(s,p)=>-drop(s,p),exists);
      }
    }
    if(id==='kmitocet'){
      add('u_{L,I}',(s,p)=>s.values[0]-(linkSourceResistance+p.linkR)*s.values[5],links);
      add('u_{L,LC}',s=>s.values[7]>0?s.values[0]-linkSourceResistance*s.values[7]-s.values[2]:0,links);
      add('u_{R,I}',(s,p)=>p.linkR*s.values[5],links);
    }
    if(id==='aktivni')for(const [k,phaseName] of ['a','b','c'].entries()){
      const angle=t=>tau*(50*t-k/3);
      const grid=t=>230*Math.SQRT2*Math.cos(angle(t));
      const terminal=(s,t)=>s.vd*Math.cos(angle(t))-s.vq*Math.sin(angle(t));
      add('u_{s'+phaseName+'}',(s,p,t)=>grid(t),undefined,0);
      add('u_{R'+phaseName+'}',()=>0,undefined,0); // Lossless grid reactors in the averaged model.
      add('u_{L'+phaseName+'}',(s,p,t)=>grid(t)-terminal(s,t),undefined,0);
      for(const upper of [true,false]){
        const index=switchNumber(k,upper,3);
        const drop=(s,p,t)=>{
          const {common,bus}=rectifierPwm(s,t,1,0),pole=terminal(s,t)+common;
          return bus/2+(upper?-pole:pole);
        };
        add('u_{V'+index+'}',drop,undefined,0);
        add('u_{D'+index+'}',(s,p,t)=>-drop(s,p,t),undefined,0);
      }
    }
    return probes;
  }
  return {simulate,diodeReading,switchNumber,conductingValve,componentVoltages,rectifierPwm,bridge,linkSourceResistance,driveVoltageRatio,voltageScale,diodeGroups,diodeForwardDrop,thyristorForwardDrop,switchResistance};
})();
if (typeof module !== 'undefined') module.exports = ConverterModel;
