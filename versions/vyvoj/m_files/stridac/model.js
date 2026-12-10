/* x is display time in units of 1/timeScaleHz seconds. */
const Inverter = (() => {
  const dc = 30;
  const switchResistance = 0.1;
  const triangle = x => 1 - 4 * Math.abs(x - Math.floor(x) - 0.5);
  // Bound the visible time window near DC while keeping the actual electrical frequency.
  const timeScaleHz = p => p.timeScaleHz ?? (p.frequency || 25);
  const phaseAt = (x,p) => x * p.frequency / timeScaleHz(p);
  function reference(x, phase, p) {
    if (p.mode === 'bench') return phase === 0 ? 2 * p.duty - 1 : -1;
    return p.depth * Math.sin(2 * Math.PI * (phaseAt(x,p) - phase / 3));
  }
  function intervals(p, first, last) {
    const ratio = p.switching / timeScaleHz(p);
    const edges = [first, last];
    if (p.mode === 'six') {
      const sectorsPerUnit = 6 * p.frequency / timeScaleHz(p);
      for (let i = Math.floor(first*sectorsPerUnit)+1; i < last*sectorsPerUnit; i++) edges.push(i / sectorsPerUnit);
    } else {
      // Each half-carrier is monotone and steeper than every reference.
      for (let half = Math.floor(2*ratio*first); half < 2*ratio*last; half++) {
        for (let phase = 0; phase < (p.mode === 'bench' ? 1 : 3); phase++) {
          let lo = Math.max(first, half / (2 * ratio));
          let hi = Math.min(last, (half + 1) / (2 * ratio));
          const delta = x => reference(x, phase, p) - triangle(x * ratio);
          const positive = delta(lo) > 0;
          if (positive === (delta(hi) > 0)) continue;
          for (let i = 0; i < 36; i++) {
            const mid = (lo + hi) / 2;
            if ((delta(mid) > 0) === positive) lo = mid;
            else hi = mid;
          }
          edges.push((lo + hi) / 2);
        }
      }
    }
    edges.sort((a,b) => a-b);
    const times = edges.filter((v,i) => !i || v - edges[i-1] > 1e-10);
    return times.slice(0,-1).map((start,i) => {
      const end = times[i+1], mid = (start + end) / 2;
      const bits = [0,1,2].map(k => Number(p.mode === 'six'
        ? ((Math.floor(6*phaseAt(mid,p))-2*k+6)%6)<3 : reference(mid,k,p) > triangle(mid*ratio)));
      const pole = bits.map(bit => dc * (bit - 0.5));
      const neutral = pole.reduce((a,b) => a+b,0) / 3;
      const load = pole.map(v => v-neutral);
      return {start,end,bits,pole,load};
    });
  }
  function build(p) {
    const deviceR=p.conductionDrops?switchResistance:0;
    const resistance=(p.resistance??10)+deviceR;
    const inductance = p.inductance ?? 0.04;
    const segments = intervals(p, 0, p.periods ?? 1);
    const rate = resistance / (inductance * timeScaleHz(p));
    const reactance = 2*Math.PI*p.frequency*inductance;
    const amplitude = p.loadType==='motor' ? p.emf : 0;
    const lag = (p.lag ?? 0)*Math.PI/180;
    const emf = (x,k=0) => amplitude*Math.sin(2*Math.PI*(phaseAt(x,p)-k/3)-lag);
    // Particular solution driven by the opposing sinusoidal phase voltage.
    const ampI = -amplitude/Math.hypot(resistance,reactance);
    const angle = lag+Math.atan2(reactance,resistance);
    const inducedCurrent = (x,k) => ampI*Math.sin(2*Math.PI*(phaseAt(x,p)-k/3)-angle);
    function advance(s,x,initial,k) {
      return initial+(s.load[k]/resistance-initial)*-Math.expm1(-rate*(x-s.start));
    }
    const resistive = p.loadType==='r';
    if (!resistive) {
      for(let k=0;k<3;k++){
        let value=-inducedCurrent(0,k);
        for(const s of segments){
          (s.switchCurrent ??= [0,0,0])[k]=value;
          value=advance(s,s.end,value,k);
        }
      }
    }
    const current = (s,x,k=0) => resistive ? s.load[k]/resistance :
      advance(s,x,s.switchCurrent[k],k)+inducedCurrent(x,k);
    for (const s of segments) s.initial=current(s,s.start);
    function at(x) {
      let lo=0, hi=segments.length;
      while (lo+1<hi) {
        const mid=(lo+hi)>>1;
        if (segments[mid].start<=x) lo=mid; else hi=mid;
      }
      return segments[lo];
    }
    const voltage=(s,x,k,type)=>s[type][k]-deviceR*current(s,x,k);
    return {segments, at, current, emf, voltage};
  }
  function conductingDevice(upper,current){
    if(Math.abs(current)<1e-9)return 'off';
    return (current>0)===Boolean(upper)?'transistor':'diode';
  }
  return {build, reference, triangle, dc, conductingDevice, switchResistance};
})();
if (typeof module !== 'undefined') module.exports = Inverter;
