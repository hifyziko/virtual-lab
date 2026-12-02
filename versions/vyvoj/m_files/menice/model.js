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
  function voltageScale(id,supply){
    if(supply!=='drive')return 1;
    if(id==='pulzni')return 220/24;
    if(id==='pwm'||id==='jednofazovy')return 325/30;
    return 230*Math.SQRT2/24;
  }
  function solve(id, settings) {
    const scale=id==='diody'&&settings.inputVoltage>0
      ?settings.inputVoltage*Math.SQRT2/24:voltageScale(id,settings.supply);
    // The ideal circuits are linear for fixed switching states. Solve at the
    // bench base voltage and refer volts, amps and watts to the selected source.
    const p={...settings,emf:(settings.emf??6)/scale};
    const resistance=p.resistance??10, inductance=(p.inductance??5)/1000;
    const drops=p.conductionDrops || (id==='diody' && p.diodeDrop);
    const diodeDrop=drops?diodeForwardDrop/scale:0;
    const thyristorDrop=drops?thyristorForwardDrop/scale:0;
    const deviceR=drops?switchResistance:0;
    const bridgeR=(id==='jednofazovy'?2:1)*deviceR;
    const lagEmf=(p.lag??0)*Math.PI/180;
    const freq = p.freq || 50, carrier = p.carrier || 500, duty = (p.duty ?? 50) / 100;
    const sourcePeriod = id === 'kmitocet' ? 1 / freq : .02;
    const periods = id==='diody'&&p.periods===2 ? 2 : 1;
    const period = periods*sourcePeriod;
    const switching = id==='pwm' || id==='pulzni' || (id==='jednofazovy' && p.mode==='pwm');
    const count = switching ? Math.max(2400,Math.ceil(period*carrier*400)) : 2400*periods;
    const dt = period / count;
    const decay = Math.exp(-dt * resistance / inductance);
    const bridgeDecay = bridgeR?Math.exp(-dt*(resistance+bridgeR)/inductance):decay;
    const samples = [];
    const hasEmf = p.load === 'motor';
    const emfAmplitude = hasEmf ? (p.emf ?? 6) : 0;
    const boost = p.mode === 'boost', nominal = boost ? 24/(1-duty) : 24*duty;
    let capacitor = Math.max(nominal,emfAmplitude), current = 0, thyristor = 0;
    let inductor = Math.max(0,(capacitor-emfAmplitude)/resistance)/(boost?1-duty:1);
    if(id==='pulzni')current=(capacitor-emfAmplitude)/resistance;
    const direction = i => Math.abs(i)<1e-7 ? 0 : Math.sign(i);
    // Warm up the dynamic loads, including the intervals before the displayed window.
    for (let n = -Math.ceil((id==='pulzni'?.24:Math.max(.06,10*inductance/resistance)) / dt); n <= count; n++) {
      const t = n * dt, x = t * 50, theta = tau * x;
      const cycle = mod(t * carrier + 1e-12,1);
      const tri = id === 'pwm' ? cycle : 1 - Math.abs(2 * cycle - 1);
      const sine = Math.sin(theta);
      const grid = bridge(x), delay = p.angle || 0;
      let values, state, metric;
      const loadCurrent = (voltage,emf=0) => {
        const target = (voltage-emf)/resistance;
        current = p.load === 'r' ? target : current * decay + target * (1 - decay);
        return current;
      };
      if (id === 'diody' || id === 'tyristory') {
        const single = p.mode === 'single';
        const b = id === 'diody' ? grid : bridge(x, delay);
        const midpoint = p.mode === 'star' || id === 'tyristory';
        const halfCycle = mod(n,2400);
        const input = single&&(halfCycle%1200===0) ? 0 : 24*sine;
        const rectified = single ? Math.abs(input) : midpoint ? b.volts[b.hi] : b.out;
        let v = rectified - (id==='tyristory'?thyristorDrop:diodeDrop*(midpoint?1:2));
        current = Math.max(0,loadCurrent(v,emfAmplitude));
        const i=current;
        if(!i)v=emfAmplitude;
        state = single ? (halfCycle<1200 ? [0,1] : [1,0]) : [b.hi,id==='diody'&&midpoint?-1:b.lo];
        if(!i)state=[-1,-1];
        values = [single ? input : b.volts[0], single ? 0 : b.volts[1], single ? 0 : b.volts[2], v, i];
        metric = v;
      } else if (id === 'pwm' || id === 'jednofazovy') {
        const half = id === 'pwm';
        const ref = half && p.mode === 'fixed' ? duty : .5 + .5*(p.depth ?? 80)/100*sine;
        const gate = ref > tri;
        const ideal = half ? 30 * Number(gate) : gate ? 30 : -30;
        const emf = half && p.mode==='fixed' ? emfAmplitude : emfAmplitude*Math.sin(theta-lagEmf);
        const target = (ideal-emf)/(resistance+bridgeR);
        current = p.load==='r'?target:current*bridgeDecay+target*(1-bridgeDecay);
        const i = current, v = ideal-bridgeR*i;
        values = [ref, tri, Number(gate), v, i]; state = [Number(gate),Math.sign(i)]; metric = v;
      } else if (id === 'pulzni') {
        const on = cycle < duty;
        let vl = boost ? (on?24:24-capacitor) : (on?24:0)-capacitor;
        vl-=on ? deviceR*inductor : diodeDrop;
        if(inductor<=0 && vl<0)vl=0;
        const i=loadCurrent(capacitor,emfAmplitude);
        const ic=(boost&&on?0:inductor)-i;
        capacitor+=dt*ic/.0022;
        inductor=Math.max(0,inductor+dt*vl/.05);
        values = [Number(on),vl,inductor,i]; state = [Number(on),direction(inductor),direction(ic),direction(i)]; metric = capacitor;
      } else if (id === 'stridavy') {
        const polarity = sine >= 0 ? 1 : -1;
        // Sustained firing command from alpha to the end of each half-cycle.
        const emf=emfAmplitude*Math.sin(theta-lagEmf);
        if (!thyristor && polarity*(24*sine-emf)>thyristorDrop && mod(x, .5)*360+1e-9 >= delay) thyristor = polarity;
        let v = thyristor ? 24*sine-thyristor*thyristorDrop : emf;
        let i = loadCurrent(v,emf);
        if (thyristor && i*thyristor <= 0) {
          current = 0; i = 0; thyristor = 0; v = emf;
        }
        values = [24*sine,v,i]; state = [thyristor]; metric = v*v;
      } else if (id === 'kmitocet') {
        const link = 1.5*Math.sqrt(3)*48/Math.PI-2*diodeDrop;
        const amplitude = link/2*(p.mode === 'vf' ? freq/50 : 1);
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
      if (n >= 0) samples.push({values,state,metric});
    }
    const meanCount=count/periods;
    let result = id==='kmitocet' ? null : samples.slice(0,meanCount).reduce((sum,s) => sum+s.metric,0)/meanCount;
    if(id==='aktivni'){
      const dcBus=52, dcPower=dcBus*(dcBus-emfAmplitude)/resistance/3;
      // First-order conduction loss evaluated at the ideal sinusoidal current.
      const activePower=dcPower+deviceR*(2*dcPower/24)**2/2;
      for(let n=0;n<=count;n++){
        const s=samples[n],x=n/count;
        s.values[2]=2*activePower/24*phase(x,0);
        if(p.mode==='active'){
          s.values[3]=s.values[0]*s.values[2];
          s.state=[...([0,1,2].map(k=>direction(activePower*phase(x,k)))),direction(activePower)];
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
    const period=.02, fs=p.carrier, ud=30*voltageScale('pwm',p.supply);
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
            samples.push({time:t,values:[ref(t),Math.max(0,Math.min(1,(t-t0)*fs)),+on,(on?ud:0)-drop,i,ui,i0],state:[+on,Math.sign(i)]});
          }
        }
        base=response(to);
      }
    }
    return {samples,period,result:(ud*onTime-dropArea)/period};
  }
  function squareBridge(p){
    const period=.02, count=2400, omega=tau/period;
    const u=30*voltageScale('jednofazovy',p.supply);
    const pathR=p.conductionDrops?2*switchResistance:0;
    const r=(p.resistance??10)+pathR, l=(p.inductance??5)/1000;
    const resistive=p.load==='r';
    const emf=p.load==='motor'?(p.emf??6):0, lag=(p.lag??0)*Math.PI/180;
    const phaseLag=Math.atan2(omega*l,r);
    const impedance=Math.hypot(r,omega*l);
    const target=u/r;
    const peak=target*Math.tanh(period*r/(4*l));
    const samples=[];
    // The two half-periods start at opposite steady-periodic current extrema.
    // Use the integer sample index so the switch falls exactly on the edge.
    for(let n=0;n<=count;n++){
      const t=n*period/count;
      const index=n%count, gate=+(index<count/2), sign=gate?1:-1;
      const sinceEdge=(index%(count/2))*period/count;
      const baseline=sign*(resistive?target:
        -peak+(target+peak)*-Math.expm1(-sinceEdge*r/l));
      const induced=emf*Math.sin(omega*t-lag);
      const i=baseline-emf/impedance*Math.sin(omega*t-lag-phaseLag);
      const v=sign*u-pathR*i;
      samples.push({values:[.5+.005*(p.depth??80)*Math.sin(omega*t),
        1-Math.abs(2*mod(t*(p.carrier||500)+1e-12,1)-1),gate,v,i,induced,baseline],
        state:[gate,Math.sign(i)],metric:v});
    }
    return {samples,period,result:0};
  }
  function simulate(id,p){
    if(id==='jednofazovy'&&p.mode!=='pwm')return squareBridge(p);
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
      sample.values.push(ui,baseline.samples[n].values[currentIndex]);
    }
    if(id==='diody'){
      const mode=Object.hasOwn(diodeGroups,p.mode)?p.mode:'three';
      const {upper,lower}=diodeGroups[mode];
      const selected=[...upper,...lower].includes(p.selectedDiode)?p.selectedDiode:upper[0];
      const drop=p.diodeDrop||p.conductionDrops?diodeForwardDrop:0;
      result.meanCurrent=result.samples.slice(0,2400).reduce((sum,s)=>sum+s.values[4],0)/2400;
      for(const sample of result.samples)
        sample.values.push(...diodeReading(sample,mode,selected,drop));
    }
    return result;
  }
  return {simulate,bridge,voltageScale,diodeGroups,diodeForwardDrop,thyristorForwardDrop,switchResistance};
})();
if (typeof module !== 'undefined') module.exports = ConverterModel;
