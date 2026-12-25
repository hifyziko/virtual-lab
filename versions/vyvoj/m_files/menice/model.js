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
  function referencePhase(t,p){
    const before=p.refHz??50;return tau*(before*t+(p.frequencyStep?((p.afterHz??0)-before)*Math.max(0,t-(p.stepMs??42)/1000):0));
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
    const sourcePeriod = .02;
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
      const sine = Math.sin(id==='jednofazovy'||id==='pwm'?referencePhase(t,p):theta);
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
          p.wave==='constant'?(p.level??0)/100:(frequencyStep&&t>=stepTime?(p.afterDepth??p.depth??80):(p.depth??80))/100*wave;
        const ref=half&&p.mode==='fixed'?duty:.5+.5*modulation;
        const gate = p.mode==='pwm'?ref>=tri:ref>tri;
        const rightGate=p.mode==='unipolar'?1-ref>tri:!gate;
        const ideal = half ? 30 * Number(gate) : (Number(gate)-Number(rightGate))*(p.splitSupply?15:30);
        const emf = half && p.mode==='fixed' ? emfAmplitude : emfAmplitude*Math.sin(referencePhase(t,p)-lagEmf);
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
      }
      if (n >= 0) samples.push(controlled?{values,state,metric,gates}:{values,state,metric});
    }
    const meanCount=count/periods;
    let result = samples.slice(0,meanCount).reduce((sum,s) => sum+s.metric,0)/meanCount;
    if (id === 'stridavy') result = Math.sqrt(result);
    if(scale!==1){
      const normalized=id==='pwm'||id==='jednofazovy'?3:id==='pulzni'?1:0;
      for(const s of samples){
        for(let k=normalized;k<s.values.length;k++)s.values[k]*=scale;
        if(s.metric!==undefined)s.metric*=id==='stridavy'?scale*scale:scale;
      }
      if(result!==null)result*=scale;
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
  // The square bridge represents periodic operation only. PWM may stop its reference.
  function squareFrequency(value){
    const hz=typeof value==='string'&&value.trim()?Number(value):value;
    return Number.isFinite(hz)?Math.max(1,Math.min(100,hz)):50;
  }
  function squareBridge(p){
    const frequency=squareFrequency(p.refHz), cycle=1/frequency, samplesPerCycle=2400;
    const period=(p.periods===2?.04:.02)*(p.recordFactor??1);
    const count=Math.ceil(period*frequency*samplesPerCycle), omega=tau*frequency;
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
    let voltageSum=0, meanSamples=0;
    for(let n=0;n<=count;n++){
      const t=n*period/count;
      const halfCycles=2*frequency*t, edge=Math.floor(halfCycles+1e-12);
      const gate=+(edge%2===0), sign=gate?1:-1;
      const sinceEdge=Math.max(0,halfCycles-edge)*cycle/2;
      const transient=startup?Math.exp(-t*r/l):0;
      const baseline=sign*(resistive?target:
        -peak+(target+peak)*-Math.expm1(-sinceEdge*r/l))+peak*transient;
      const induced=emf*Math.sin(omega*t-lag);
      const i=baseline-emf/impedance*(Math.sin(omega*t-lag-phaseLag)-Math.sin(-lag-phaseLag)*transient);
      const v=sign*u-pathR*i;
      if(n<count && t<cycle){voltageSum+=v;meanSamples++;}
      samples.push({values:[.5+.005*(p.depth??80)*Math.sin(omega*t),
        1-Math.abs(2*mod(t*(p.carrier||500)+1e-12,1)-1),gate,v,i,induced,baseline],
        state:[gate,Math.sign(i)],metric:v});
    }
    return {samples,period,result:startup?voltageSum/meanSamples:0};
  }
  // Phase-peak dq convention, d aligned with the grid voltage.
  function chopper(p){
    const boost=p.mode==='boost', hysteresis=p.controlMode==='hyst';
    const source=24*voltageScale('pulzni',p.supply), r=p.resistance??10, l=(p.inductance??5)/1000;
    const resistive=!boost&&p.load==='r', emf=p.load==='motor'?(p.emf??0):0;
    const outputSource=p.outputVoltage??400;
    const inputInductance=l;
    const stepTime=(p.stepMs??10)/1000;
    const dutyBefore=(p.duty??50)/100, dutyAfter=(p.dutyAfter??p.duty??50)/100;
    const peak=(p.shape??50)/100, frequency=p.carrier??500;
    const setpoint=p.setpoint??10, band=p.band??2;
    const period=(p.periods===2?.04:.02)*(p.recordFactor??1), count=Math.max(8000,Math.ceil(period*frequency*200),Math.ceil(period*200000));
    const dt=period/count, decay=-Math.expm1(-r*dt/l);
    const switchR=p.conductionDrops?switchResistance:0, forward=p.conductionDrops?diodeForwardDrop:0;
    const pathDecay=-Math.expm1(-(r+switchR)*dt/l);
    let current=0,on=true,sum=0,lastDecision=-1;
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
      const output=boost?injected:current;
      const voltage=boost?outputSource:current>0||on&&source>=emf?applied:Math.max(0,emf);
      const freewheel=false;
      const offSlope=source-voltage-forward;
      const inputL=boost?(on?applied:current>0?offSlope:Math.max(0,offSlope)):0;
      samples.push({values:[hysteresis?current:duty,hysteresis?target-band/2:carrier,voltage,output,boost?0:emf,0],state:[+on,+(current>0),+freewheel,Math.sign(output),0],
        metric:voltage,feedback:current,target,inputL});
      if(n<count)sum+=voltage;
      
      if(boost)current=Math.max(0,current+dt*inputL/inputInductance);
      else if(!resistive){
        const target=boost?(source-forward)/r:on?(source-emf)/(r+switchR):(-forward-emf)/r;
        current=Math.max(0,current+(target-current)*(on?pathDecay:decay));
      }
    }
    const last=samples[samples.length-1];
    const aboveBand=boost&&hysteresis&&!last.state[0]&&last.feedback>last.target+band/2&&last.inputL>0;
    return {period,samples,result:sum/count,unreachableBand:aboveBand};
  }
  function simulate(id,p){
    if(id==='pulzni'){
      const model=chopper(p);
      if(p.mode!=='boost'&&p.load==='motor'&&p.emf){
        const baseline=chopper({...p,emf:0});
        model.samples.forEach((s,n)=>s.values[5]=baseline.samples[n].values[3]);
      }else model.samples.forEach(s=>s.values[5]=s.values[3]);
      return model;
    }
    if(id==='tyristory'&&!Object.hasOwn(diodeGroups,p.mode))p={...p,mode:'star'};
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
    const currentIndex={diody:4,tyristory:4,pwm:4,pulzni:3,jednofazovy:4,stridavy:2}[id];
    const ac=id==='jednofazovy'||id==='stridavy'||(id==='pwm'&&p.mode==='sine');
    const frequency=50;
    const count=result.samples.length-1;
    for(let n=0;n<=count;n++){
      const sample=result.samples[n],time=result.period*n/count;
      const ui=motor?(p.emf??6)*(ac?Math.sin((id==='jednofazovy'?referencePhase(time,p):tau*frequency*time)-(p.lag??0)*Math.PI/180):1):0;
      if(id!=='stridavy')sample.values.push(ui,baseline.samples[n].values[currentIndex]);
      if(id==='pwm')sample.values.push(sample.values[0]*30*voltageScale(id,p.supply));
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
    if(['diody','tyristory','pwm','jednofazovy','pulzni','stridavy'].includes(id)){
      const indices={diody:[3,4,5],tyristory:[3,4,5],pwm:[3,4,5],jednofazovy:[3,4,5],stridavy:[1,2],pulzni:[2,3,4]}[id];
      const [u,i,e]=indices;
      const resistance=p=>p.load==='l'?.001:(p.resistance??10);
      const visibleLoad=p=>!(id==='pulzni'&&p.mode==='boost');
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
      add('U_2',s=>s.metric,p=>p.mode==='boost');
      add('u_{V1}',(s,p)=>p.mode==='boost'?input(p)-s.inputL:input(p)-s.metric);
      add('u_{D1}',(s,p)=>p.mode==='boost'?input(p)-s.inputL-s.metric:-s.metric);
    }
    if(id==='jednofazovy')probes.push({symbol:'-u_r^*',unit:'1',band:0,available:p=>p.mode==='unipolar',
      read:(s,p,t)=>-(p.frequencyStep&&t>=(p.stepMs??42)/1000?(p.afterDepth??p.depth??80):(p.depth??80))/100*Math.sin(referencePhase(t,p))});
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
    return probes;
  }
  return {simulate,squareFrequency,diodeReading,switchNumber,conductingValve,componentVoltages,bridge,voltageScale,diodeGroups,diodeForwardDrop,thyristorForwardDrop,switchResistance};
})();
if (typeof module !== 'undefined') module.exports = ConverterModel;
