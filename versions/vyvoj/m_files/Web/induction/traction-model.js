(function(root){
  'use strict';
  const FN=50, NN=1500, SLIP=4, R1=.35, R2=.3, L1=.0032, L2=.0051, LM=.081;
  const ratedVoltage=400/Math.sqrt(3);
  const compensationFullFrequency=6, compensationEndFrequency=20;
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
  const div=(a,b)=>{
    const d=b[0]**2+b[1]**2;
    return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];
  };

  function thevenin(f,r1,voltage){
    const w=2*Math.PI*f, z1=[r1,w*L1], zm=[0,w*LM], sum=[r1,w*(L1+LM)];
    const zth=div(mul(z1,zm),sum), eth=div([0,voltage*w*LM],sum);
    const rth=zth[0], xeq=zth[1]+w*L2, zmag=Math.hypot(rth,xeq);
    return {rth,xeq,zmag,e2:eth[0]**2+eth[1]**2,ws:Math.PI*f};
  }

  const base=thevenin(FN,R1,ratedVoltage);
  const normalizer=3*base.e2/(4*base.ws*(base.zmag+base.rth));
  const circuits=[new Map(),new Map(),new Map()];
  function circuit(f,withoutR1=false,compensate=true){
    f=Math.abs(f);
    if(!(f>0))throw new RangeError('Frekvence měniče musí mít nenulovou velikost.');
    const cache=circuits[withoutR1?0:compensate?1:2];
    if(cache.has(f))return cache.get(f);
    const w=2*Math.PI*f;
    const r1=withoutR1?0:R1;
    const gain=compensate?Math.max(0,Math.min(1,(compensationEndFrequency-f)/
      (compensationEndFrequency-compensationFullFrequency))):0;
    const baseVoltage=ratedVoltage*Math.min(1,f/FN);
    // U1 = Ubase + gain * R1 * I1. Solve the phasor loop at each slip.
    const residualR=r1*(1-gain);
    const peakSlip=R2/thevenin(f,residualR,baseVoltage).zmag;
    function operatingPoint(s){
      const rotorReactance=s*w*L2;
      const rotorDenominator=R2**2+rotorReactance**2;
      const conductance=s*R2/rotorDenominator;
      const susceptance=-s*rotorReactance/rotorDenominator-1/(w*LM);
      const leakage=w*L1;
      const idealReal=1-leakage*susceptance;
      const idealImag=leakage*conductance;
      const transfer=Math.hypot(idealReal+r1*conductance,idealImag+r1*susceptance);
      const controlledTransfer=Math.hypot(idealReal+residualR*conductance,idealImag+residualR*susceptance);
      const voltage=Math.min(ratedVoltage,baseVoltage*transfer/controlledTransfer);
      const flux=voltage/(transfer*w);
      const moment=6*w*flux**2*R2*s/(rotorDenominator*normalizer);
      return {voltage,flux,moment};
    }
    const moment=s=>operatingPoint(s).moment;
    const result={f,u:operatingPoint(peakSlip).voltage,moment,dfk:f*peakSlip,brakingDfk:f*peakSlip,
      motoringPeak:peakSlip,operatingPoint};
    cache.set(f,result);
    return result;
  }

  function envelope(f,withoutR1=false,compensate=true){
    const magnitude=Math.abs(f), x=magnitude/FN;
    if(magnitude===0){
      const nearZero=envelope(.1,withoutR1,compensate);
      if(!withoutR1&&!compensate)return {...nearZero,x:0,power:0,u:0,mk:0,limit:0};
      return {...nearZero,x:0,power:0,u:0};
    }
    const c=circuit(f,withoutR1,compensate), mk=c.moment(c.motoringPeak);
    const thermal=1/Math.max(1,x), limit=Math.min(thermal,.8*mk);
    return {x,flux:Math.min(1,1/x),mk,limit,u:c.operatingPoint(c.motoringPeak).voltage/ratedVoltage,
      power:limit*x,region:x<=1?0:thermal<=.8*mk?1:2};
  }

  function point(f,n,withoutR1=false,compensate=true){
    if(f===0)return {n,ns:0,df:0,f2:0,q:0,m:0,stable:true,s:0,powerMechanical:0,
      r1:withoutR1?0:R1,compensated:!withoutR1&&compensate,r2:R2,x2:0,z2:R2,phase:0,dfk:0,voltage:0,flux:0};
    const c=circuit(f,withoutR1,compensate), direction=Math.sign(f);
    const df=f-n/30, s=df/f, dfk=s<0?c.brakingDfk:c.dfk;
    const electrical=c.operatingPoint(s);
    const q=df/dfk, m=direction*electrical.moment;
    const f2=Math.abs(df), x2=2*Math.PI*f2*L2;
    return {n,ns:30*f,df,f2,q,m,stable:Math.abs(q)<=1,s,powerMechanical:m*n/NN,
      r1:withoutR1?0:R1,compensated:!withoutR1&&compensate,r2:R2,x2,z2:Math.hypot(R2,x2),phase:Math.atan2(x2,R2),dfk,
      voltage:electrical.voltage,flux:electrical.flux};
  }

  function transition(withoutR1=false){
    let lo=FN, hi=400;
    for(let i=0;i<40;i++){
      const mid=(lo+hi)/2;
      if(envelope(mid,withoutR1).region<2)lo=mid;
      else hi=mid;
    }
    return (lo+hi)/2;
  }
  const FK=transition(), FK0=transition(true);

  function equilibrium(f,load,withoutR1=false,compensate=true){
    const ns=30*f;
    if(f===0)return null;
    if(load===0)return ns;
    if(f===0)return {n,ns:0,df:0,f2:0,q:0,m:0,stable:true,s:0,powerMechanical:0,
      r1:withoutR1?0:R1,compensated:!withoutR1&&compensate,r2:R2,x2:0,z2:R2,phase:0,dfk:0,voltage:0,flux:0};
    const c=circuit(f,withoutR1,compensate), direction=Math.sign(f);
    const boundary=ns-30*Math.sign(load)*(Math.sign(load)===direction?c.dfk:c.brakingDfk);
    if(Math.abs(point(f,boundary,withoutR1,compensate).m)<Math.abs(load))return null;
    let lo=Math.min(ns,boundary), hi=Math.max(ns,boundary);
    for(let i=0;i<45;i++){
      const mid=(lo+hi)/2;
      if(point(f,mid,withoutR1,compensate).m>load)lo=mid;
      else hi=mid;
    }
    return (lo+hi)/2;
  }

  const api={FN,NN,SLIP,FK,FK0,envelope,point,circuit,equilibrium};
  if(typeof module==='object')module.exports=api;
  root.Traction=api;
})(typeof window==='object'?window:globalThis);
