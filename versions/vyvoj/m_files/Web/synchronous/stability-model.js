(function(root){'use strict';
 // K. R. Padiyar, Power System Dynamics, 2nd ed., Example 7.1, model (1.0).
 // Machine MVA base, infinite bus 1 at angle zero. Rotor angle b is measured
 // relative to the infinite bus, not the variable terminal voltage.
 const machine=Object.freeze({xd:1.6,xq:1.55,xdp:.32,xe:.4,Tdo:6,H:5,D:0,f:60});
 const {xd,xq,xdp,xe,Tdo,f}=machine,ws=2*Math.PI*f,stepTime=1,duration=12,maxDuration=120;
 const xdT=xd+xe,xqT=xq+xe,xdpT=xdp+xe,r=xdpT/xdT,deltaX=xd-xdp;
 const saliency=1/xqT-1/xdT;
 // At each reference |Vt|=1. I=(Vt-1)/(j Xe) and Vt+j Xq I defines the
 // rotor axis. Its magnitude is neither the field voltage nor E'q.
 function operatingPoint(p1){
  const theta=Math.asin(p1*xe),vx=Math.cos(theta),vy=Math.sin(theta);
  const ix=vy/xe,iy=(1-vx)/xe,qx=vx-xq*iy,qy=vy+xq*ix;
  const b=Math.atan2(qy,qx),id=iy*Math.cos(b)-ix*Math.sin(b);
  const vq=Math.cos(b-theta),efd=vq-xd*id,eq=vq-xdp*id;
  return {p1,b,eq,efd};
 }
 const A=operatingPoint(.5),B=operatingPoint(1),efdA=A.efd;
 const cases=Object.freeze({A:Object.freeze({...A,k:1}),B:Object.freeze({...B,k:B.efd/efdA})});
 // Fixed E'q, or fixed field current after replacing X'd by Xd.
 const transientPower=(eq,b,xdPath=xdpT,xqPath=xqT)=>
  (eq/xdPath+(1/xqPath-1/xdPath)*Math.cos(b))*Math.sin(b);
 const staticPower=(k,b)=>transientPower(k*efdA,b,xdT,xqT);
 function staticLimit(k=1){
  // dP/db = A cos b + B cos(2b) vanishes once in (0,pi).
  const u=k*efdA/xdT,b=Math.acos(2*saliency/(u+Math.hypot(u,Math.sqrt(8)*saliency)));
  return {b,pe:staticPower(k,b)};
 }
 function angleAt(k,p,limit,falling=false){
  if(p===0)return falling?Math.PI:0;
  if(p===limit.pe)return limit.b;
  if(!falling){
   for(const c of [cases.A,cases.B])if(c.p1===p&&c.k===k)return c.b;
  }
  let lo=falling?limit.b:0,hi=falling?Math.PI:limit.b;
  for(let i=0;i<60;i++){
   const m=(lo+hi)/2;
   if((staticPower(k,m)<p)!==falling)lo=m;
   else hi=m;
  }
  return (lo+hi)/2;
 }
 // U(b) - U(b2) within the potential well, i.e. the integral of Pstatic - p2.
 // Half angles and the expansion of sin(x)-x avoid loss of precision near
 // zero steps, the equilibrium and the limit of static stability.
 const remainder=x=>Math.abs(x)<.01?x*x*x*(-1/6+x*x*(1/120-x*x/5040)):Math.sin(x)-x;
 function potentialRise(k,b2,b){
  const d=b-b2;
  const term=m=>2*Math.cos(m*b2)*Math.sin(m*d/2)**2+Math.sin(m*b2)*remainder(m*d);
  return Math.max(0,k*efdA/xdT*term(1)+saliency/4*term(2));
 }
 // Equal-area reference at fixed current. The first swing of a varying
 // field is integrated separately on the actual path in firstSwing().
 function areas(p1,dp,k=1){
  if(![p1,dp,k].every(Number.isFinite)||k<.5||k>2||p1<0||dp<0)throw Error('Invalid swing parameters');
  const peakLimit=staticLimit(k);
  if(p1>=peakLimit.pe)throw Error('Initial power must lie on the rising branch');
  const b1=angleAt(k,p1,peakLimit);
  const p2=dp>0&&Math.abs(p1+dp-peakLimit.pe)<=2*Number.EPSILON*peakLimit.pe?peakLimit.pe:p1+dp;
  if(p2>peakLimit.pe)return {k,p1,p2,b1,peakLimit,noEquilibrium:true,stable:false};
  const b2=angleAt(k,p2,peakLimit),bu=angleAt(k,p2,peakLimit,true);
  const area=b=>potentialRise(k,b2,b);
  const S1=area(b1),Smax=area(bu),stable=Smax>S1+32*Number.EPSILON*Math.max(S1,Smax);
  let b3=null;
  if(dp===0)b3=b1;
  else if(stable){
   let lo=b2,hi=bu;
   for(let j=0;j<60;j++){
    const m=(lo+hi)/2;
    if(area(m)<S1)lo=m;
    else hi=m;
   }
   b3=(lo+hi)/2;
  }
  return {k,p1,p2,b1,b2,bu,S1,Smax,b3,stable,peakLimit,noEquilibrium:p2===peakLimit.pe};
 }
 function electrical(a,b,ib=a.k){return b===a.b1&&ib===a.k?a.p1:staticPower(ib,b);}
 // The field current is referred to case A; E'q = efdA ib + (Xd-X'd) id.
 const transientVoltage=(b,ib)=>r*efdA*ib+(1-r)*Math.cos(b);
 function fieldCurrent(a,b,eq){
  if(b===a.b1&&eq===transientVoltage(a.b1,a.k))return a.k;
  return (eq-(1-r)*Math.cos(b))/(r*efdA);
 }
 function point(p,a,t,b,v,eq){
  if(!p.induction)eq=transientVoltage(b,a.k);
  const ib=p.induction?fieldCurrent(a,b,eq):a.k;
  const c=Math.cos(b),s=Math.sin(b),id=(c-eq)/xdpT,iq=s/xqT;
  const vd=-s+xe*iq,vq=c-xe*id,ut=Math.hypot(vd,vq),ia=Math.hypot(id,iq);
  // d(energy)/dt = -ws D v² - [efdA (ib-k)]² / [(Xd-X'd) T'd0].
  const energy=p.H*ws*v*v-a.p2*b-a.k*efdA/xdT*c-saliency*c*c/2+r*(efdA*(ib-a.k))**2/(2*deltaX);
  return {t,b,v,eq,ib,id,iq,vd,vq,ut,ia,pe:electrical(a,b,ib),pm:t<stepTime?a.p1:a.p2,energy};
 }
 // Sufficient condition for remaining within the angle, speed and field
 // tolerances. The excess energy cannot increase. Each boundary costs at
 // least the amount below. Stop the interval at the saddle if it is closer
 // than the angle tolerance: beyond it the potential decreases again.
 function settlingTest(p,a){
  if(a.noEquilibrium||!p.dp||(!p.induction&&!p.D))return null;
  const left=a.b2-.001,right=Math.min(a.b2+.001,a.bu);
  const bound=Math.min(potentialRise(a.k,a.b2,left),potentialRise(a.k,a.b2,right),
   p.H*ws*.00004**2,p.induction?r*(efdA*.001)**2/(2*deltaX):Infinity);
  return q=>q.b>left&&q.b<right&&
   p.H*ws*q.v*q.v+potentialRise(a.k,a.b2,q.b)+r*(efdA*(q.ib-a.k))**2/(2*deltaX)<bound;
 }
 // Dense output for the coupled states. Reconstruct the current and power
 // from those states, never by interpolating the plotted ordinates separately.
 function interpolate(p,a,x,y,t){
  if(t===x.t)return x;
  if(t===y.t)return y;
  if(t<=stepTime||!p.dp)return point(p,a,t,a.b1,0,transientVoltage(a.b1,a.k));
  const h=y.t-x.t,f=(t-x.t)/h;
  const cubic=(u,v,du,dv)=>u+(v-u)*f*f*(3-2*f)+h*f*(1-f)*((1-f)*du-f*dv);
  const acceleration=q=>(a.p2-q.pe-p.D*q.v)/(2*p.H);
  return point(p,a,t,cubic(x.b,y.b,ws*x.v,ws*y.v),
   cubic(x.v,y.v,acceleration(x),acceleration(y)),
   cubic(x.eq,y.eq,efdA*(a.k-x.ib)/Tdo,efdA*(a.k-y.ib)/Tdo));
 }
 function crossing(p,a,x,y,key,value){
  if(x[key]===value)return x;
  if(y[key]===value)return y;
  let lo=x.t,hi=y.t;
  for(let j=0;j<48;j++){
   const t=(lo+hi)/2;
   if(t===lo||t===hi)break;
   const q=interpolate(p,a,x,y,t);
   if((q[key]<value)===(x[key]<value))lo=t;
   else hi=t;
  }
  const q=interpolate(p,a,x,y,(lo+hi)/2);
  if(key==='pe')return {...q,pe:value};
  return point(p,a,q.t,key==='b'?value:q.b,key==='v'?value:q.v,q.eq);
 }
 // Integrate along the actual forward path. d(beta) = ws v dt.
 // Field-circuit effects are already included in pe. Only the explicit
 // damping term D v has a separate contribution to the kinetic balance.
 function accumulate(p,a,x,m,y){
  const h=ws*(y.t-x.t)/6;
  const integral=fn=>h*(fn(x)+4*fn(m)+fn(y));
  const s1=x.s1+integral(q=>Math.max(0,a.p2-q.pe)*q.v);
  const s2=x.s2+integral(q=>Math.max(0,q.pe-a.p2)*q.v);
  const sd=x.sd+p.D*integral(q=>q.v*q.v);
  return {t:y.t,b:y.b,pe:y.pe,v:y.v,s1,s2,sd};
 }
 function firstSwing(p,a,states,turn,samples,sampleStride){
  const initial=states[0],points=[{t:stepTime,b:initial.b,pe:initial.pe,v:0,s1:0,s2:0,sd:0}];
  // Integrate every solver interval before thinning the graph. The selected
  // points are common to the time history, the trajectory and its fills.
  // Even an aperiodic approach may last for the entire extended record.
  // Retain at least the resolution of the time graph for dense output.
  const stride=Math.max(1,Math.min(Math.ceil((states.length-1)/500),sampleStride)),selected=[];
  let x=initial,total=points[0];
  function add(y,keep){
   if(y.t<=x.t)return;
   total=accumulate(p,a,total,interpolate(p,a,x,y,(x.t+y.t)/2),y);
   if(keep){points.push(total);selected.push(y);}
   x=y;
  }
  for(let i=1;i<states.length;i++){
   const y=states[i];
   if((x.pe-a.p2)*(y.pe-a.p2)<0)add(crossing(p,a,x,y,'pe',a.p2),true);
   else if(!p.induction&&a.p2===a.peakLimit.pe&&x.b<a.peakLimit.b&&y.b>a.peakLimit.b){
    // At the static limit the steady curve touches the load line.
    add(crossing(p,a,x,y,'b',a.peakLimit.b),true);
   }
   add(y,i%stride===0||i===states.length-1||y.pe===a.p2);
  }
  const {s1,s2,sd,t:end}=total;
  const begin=samples.findIndex(q=>q.t===stepTime)+1;
  let count=0;
  while(samples[begin+count]?.t<=end)count++;
  samples.splice(begin,count,...selected);
  return {points,s1,s2,sd,end,turn};
 }
 // Subsequent half-swings start from rest at the preceding extremum.
 // On an interval split at both v=0 and pe=p2, (p2-pe) dβ has one sign.
 // Its integral is Δ(H ws v²) + D ws ∫v² dt, also on the return path.
 // Integrate the square of the cubic Hermite velocity exactly.
 function motionStep(p,a,x,y){
  const h=y.t-x.t,u=x.v,v=y.v;
  let damping=0;
  if(p.D){
   const du=h*(a.p2-x.pe-p.D*u)/(2*p.H),dv=h*(a.p2-y.pe-p.D*v)/(2*p.H);
   damping=p.D*ws*h/420*(156*(u*u+v*v)+108*u*v+
    (44*u+26*v)*du-(26*u+44*v)*dv+4*(du*du+dv*dv)-6*du*dv);
  }
  const work=p.H*ws*(v-u)*(v+u)+damping;
  return {t:y.t,b:y.b,pe:y.pe,v,s1:x.s1+Math.max(0,work),s2:x.s2+Math.max(0,-work),sd:x.sd+damping};
 }
 function motionOrigin(q){
  return {t:q.t,b:q.b,pe:q.pe,v:0,s1:0,s2:0,sd:0};
 }
 function motionBranches(p,a,swing,samples){
  const branches=[swing];
  if(!swing.turn)return branches;
  let leg=swing;
  for(let i=lowerIndex(samples,swing.end)+1;i<samples.length;i++){
   const q=samples[i];
   if(leg.turn){
    leg={points:[motionOrigin(leg.points.at(-1))]};
    branches.push(leg);
   }
   leg.points.push(motionStep(p,a,leg.points.at(-1),q));
   leg.end=q.t;leg.turn=q.v===0;
   if(q.b>=Math.PI)break;
  }
  return branches;
 }
 // v = (omega_r - omega_s)/omega_s, one pole pair. Fixed-step RK4.
 function simulate(p,dt=.001,maxSeconds=duration,minSeconds=duration){
  p={H:machine.H,D:machine.D,...p};
  if(![p.H,p.D,dt,maxSeconds,minSeconds].every(Number.isFinite)||!(p.H>0&&p.D>=0&&dt>0&&dt<=.01))throw Error('Invalid swing parameters');
  const a=areas(p.p1,p.dp,p.k),samples=[];
  p={...p,k:a.k,induction:!!p.induction};
  let b=a.b1,v=0,eq=transientVoltage(a.b1,a.k),lossTime=null,peak=null;
  const settled=settlingTest(p,a);
  let settledTime=p.dp?null:0;
  // Keep the four stages for the entire record, including the slow tail.
  const k1=[0,0,0],k2=[0,0,0],k3=[0,0,0],k4=[0,0,0];
  function derivative(out,b,v,eq){
   const ib=p.induction?fieldCurrent(a,b,eq):a.k;
   const pe=electrical(a,b,ib);
   out[0]=ws*v;out[1]=(a.p2-pe-p.D*v)/(2*p.H);out[2]=efdA*(a.k-ib)/Tdo;
   return pe;
  }
  function sample(t){if(samples.at(-1)?.t!==t)samples.push(point(p,a,t,b,v,eq));}
  // Keep the true turns and work boundaries before thinning to the graph
  // resolution. A load crossing and a turn can share a solver interval.
  function record(x,y){
   if((x.pe-a.p2)*(y.pe-a.p2)<0){
    const q=crossing(p,a,x,y,'pe',a.p2);
    if(q.t>samples.at(-1).t&&q.t<y.t)samples.push(q);
   }
   if(y.t>samples.at(-1).t&&(y.v===0||y.pe===a.p2||y.b===Math.PI))samples.push(y);
  }
  // Include the change of mechanical power exactly, even if dt does not divide 1 s.
  const rate=Math.ceil(1/dt),h=1/rate,start=stepTime*rate,stride=Math.max(1,Math.round(.02*rate));
  // A bounded conservative swing repeats forever. Keep integrating a
  // possible escape even if the unstable equilibrium is crossed very late.
  const extend=p.dp&&(p.D||p.induction||!a.stable);
  // When comparing excitation models, keep a common time axis even if one
  // solution settles sooner. A full pole slip always terminates the trace.
  const ceiling=Math.max(duration,Math.min(maxDuration,Math.ceil(maxSeconds)));
  const floor=Math.max(duration,Math.min(ceiling,Math.ceil(minSeconds)));
  let n=rate*(extend?ceiling:floor);
  const forward=[point(p,a,stepTime,b,v,eq)];
  let collecting=p.dp>0,turn=false,pastPi=false;
  sample(0);
  for(let i=1;i<=n;i++){
   const t=i/rate;
   if(i>start&&p.dp>0){
    const b0=b,v0=v,eq0=eq,pe0=derivative(k1,b,v,eq);
    derivative(k2,b+h*k1[0]/2,v+h*k1[1]/2,eq+h*k1[2]/2);
    derivative(k3,b+h*k2[0]/2,v+h*k2[1]/2,eq+h*k2[2]/2);
    derivative(k4,b+h*k3[0],v+h*k3[1],eq+h*k3[2]);
    b+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
    v+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
    eq+=h*(k1[2]+2*k2[2]+2*k3[2]+k4[2])/6;
    if(collecting){
     const last=forward.at(-1);
     let q=point(p,a,t,b,v,eq);
     if(last.v>0&&v<=0){
      q=crossing(p,a,last,q,'v',0);
      peak=p.induction?q:{t:q.t,b:q.b};
      turn=true;collecting=false;
     }
     if(q.b>=Math.PI){
      q=crossing(p,a,last,q,'b',Math.PI);
      turn=false;collecting=false;
     }
     forward.push(q);
    }
    if(turn&&!pastPi&&t>peak.t){
     const pe=electrical(a,b,p.induction?fieldCurrent(a,b,eq):a.k);
     const reverse=v0>0?v<=0:v0<0&&v>=0;
     if(reverse||b>=Math.PI||(pe0-a.p2)*(pe-a.p2)<0||(pe===a.p2&&pe0!==pe)){
      const afterTurn=(i-1)/rate<peak.t;
      let x=afterTurn?forward.at(-1):point(p,a,(i-1)/rate,b0,v0,eq0);
      let y=point(p,a,t,b,v,eq);
      if(reverse&&!afterTurn){
       const stop=crossing(p,a,x,y,'v',0);
       record(x,stop);x=stop;
      }
      if(y.b>=Math.PI){y=crossing(p,a,x,y,'b',Math.PI);pastPi=true;}
      record(x,y);
     }
    }
    if(!p.induction&&lossTime===null&&v>0&&b>=(a.bu??Math.PI))lossTime=t;
   }
   // The static unstable angle is not a loss criterion for a changing field.
   const slipped=Math.abs(b-a.b1)>=2*Math.PI;
   if(p.induction&&slipped)lossTime=t;
   if(i%stride===0||i===start||i===n||slipped){
    sample(t);
    if(settled&&settledTime===null&&lossTime===null&&i>=start&&settled(samples.at(-1))){
     settledTime=t;
     n=Math.min(n,Math.max(floor,Math.ceil(t)+1)*rate);
    }
   }
   if(slipped)break;
  }
  const swing=firstSwing(p,a,forward,turn,samples,stride);
  const motions=motionBranches(p,a,swing,samples);
  return {p,a,samples,lossTime,peak,swing,motions,settledTime,end:samples.at(-1).t};
 }
 function lowerIndex(s,t){
  let lo=0,hi=s.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(s[m].t>t)hi=m;else lo=m;}
  return lo;
 }
 function at(run,t){
  const s=run.samples;
  if(t<=0)return s[0];
  if(t>=run.end)return s.at(-1);
  const lo=lowerIndex(s,t);
  return interpolate(run.p,run.a,s[lo],s[lo+1],t);
 }
 function swingAt(run,t){
  const {points,end}=run.swing;
  if(t<=stepTime)return points[0];
  if(t>=end)return points.at(-1);
  const x=points[lowerIndex(points,t)];
  if(t===x.t)return x;
  return accumulate(run.p,run.a,x,at(run,(x.t+t)/2),at(run,t));
 }
 // At a turning instant show the completed branch. Immediately afterwards
 // reset all work integrals, retaining the shared extremum as the origin.
 function motionAt(run,t){
  t=Math.max(0,Math.min(run.end,t));
  const {motions,p,a}=run;
  let i=0,hi=motions.length-1;
  while(i<hi){
   const mid=(i+hi)>>1;
   if(motions[mid].end<t)i=mid+1;else hi=mid;
  }
  const leg=motions[i],end=p.dp&&t>stepTime?Math.min(t,leg.end):t;
  let points;
  if(!p.dp||t<=stepTime)points=[motionOrigin(at(run,t))];
  else if(end===leg.end)points=leg.points.slice();
  else{
   points=leg.points.slice(0,lowerIndex(leg.points,end)+1);
   const x=points.at(-1);
   if(x.t<end)points.push(i===0?swingAt(run,end):motionStep(p,a,x,at(run,end)));
  }
  const {s1,s2,sd}=points.at(-1);
  return {index:i+1,direction:i%2?-1:1,start:points[0].t,end,
   turn:leg.turn&&end===leg.end,points,s1,s2,sd};
 }
 // Instantaneous geometric limits on the same curve as the operating point.
 // No trajectory, stability prediction or fixed-flux extrapolation is involved.
 function availableAngles(ib,p2){
  if(ib<=0)return null;
  const peak=staticLimit(ib);
  if(p2>=peak.pe)return null;
  return {b2:angleAt(ib,p2,peak),bu:angleAt(ib,p2,peak,true)};
 }
 const api={availableAngles,machine,cases,efdA,f,ws,stepTime,duration,maxDuration,r,Tdo,areas,electrical,staticPower,staticLimit,transientPower,simulate,at,swingAt,motionAt};if(typeof module!=='undefined')module.exports=api;root.SyncStability=api;
})(typeof window==='undefined'?globalThis:window);
