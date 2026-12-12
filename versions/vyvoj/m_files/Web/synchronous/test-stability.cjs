const assert=require('node:assert/strict'),M=require('./stability-model.js');
const close=(actual,expected,tol=1e-12)=>assert.ok(Math.abs(actual-expected)<=tol,actual+' vs '+expected);
// Padiyar 7.1 on the machine MVA base, not on the maximum-power base.
const xd=1.6,xq=1.55,xdp=.32,xe=.4,xdT=xd+xe,xqT=xq+xe,xdpT=xdp+xe;
const efdA=1.344548129935788,saliency=1/xqT-1/xdT,deltaX=xd-xdp;
const {A,B}=M.cases;
for(const [name,value] of Object.entries({xd,xq,xdp,xe,Tdo:6,H:5,D:0,f:60}))close(M.machine[name],value);
close(M.f,60);close(M.ws,120*Math.PI);close(M.efdA,efdA);
close(M.r,.36);close(M.Tdo,6);
const base={p1:.5,dp:.10,H:5,D:0},free=M.simulate(base),damped=M.simulate({...base,D:20});
assert(free.a.stable&&free.lossTime===null);
// The hatch follows the current power-angle curve, independently of the turn.
const constant=M.availableAngles(1,free.a.p2);
for(const key of ['b2','bu'])close(constant[key],free.a[key]);
assert(constant.bu>free.peak.b);
assert.equal(M.availableAngles(1,.70),null);
assert.equal(M.availableAngles(1,M.staticLimit().pe),null);
const delayedSlip=M.simulate({...base,dp:.40,induction:true},.001,120);
close(delayedSlip.peak.b*180/Math.PI,92.98542829,1e-7);
close(delayedSlip.lossTime,7.826);
assert.equal(M.availableAngles(1,delayedSlip.a.p2),null);
for(const q of delayedSlip.samples){
 const bounds=M.availableAngles(q.ib,delayedSlip.a.p2);
 if(!bounds)continue;
 assert(bounds.b2<bounds.bu);
 for(const b of [bounds.b2,bounds.bu])close(M.staticPower(q.ib,b),delayedSlip.a.p2);
}
assert(M.availableAngles(delayedSlip.peak.ib,delayedSlip.a.p2));
assert(Math.abs(free.peak.b-free.a.b3)<2e-6,'First peak must match equal-area construction');
for(const s of free.samples.filter(s=>s.t<1)){assert.equal(s.b,free.a.b1);assert.equal(s.v,0);assert.equal(s.pm,base.p1);}
const energy=free.samples.filter(s=>s.t>=1).map(s=>s.energy);
assert(Math.max(...energy)-Math.min(...energy)<1e-8,'Undamped energy conserved');
const heavy=M.simulate({...base,H:10});assert(Math.abs(heavy.peak.b-free.peak.b)<3e-6);assert(Math.abs((heavy.peak.t-1)/(free.peak.t-1)-Math.SQRT2)<1e-5);
assert(damped.peak.b<free.peak.b);assert(Math.abs(damped.samples.at(-1).b-damped.a.b2)<1e-5);assert(Math.abs(damped.samples.at(-1).v)<1e-7);
const de=damped.samples.filter(s=>s.t>=1);for(let i=1;i<de.length;i++)assert(de[i].energy<=de[i-1].energy+1e-10,'Damping cannot add oscillation energy');
const loss=M.simulate({...base,dp:.14});assert(loss.lossTime>1&&!loss.a.stable&&!loss.a.noEquilibrium&&loss.peak===null);assert(loss.samples.at(-1).b>=loss.a.b1+2*Math.PI);
const noEq=M.simulate({...base,dp:.20});assert(noEq.a.noEquilibrium&&noEq.lossTime>1);
assert.equal(noEq.a.b2,undefined);assert.equal(noEq.a.bu,undefined);
const zero=M.simulate({...base,dp:0});assert(zero.samples.every(s=>Math.abs(s.b-zero.a.b1)<1e-12&&Math.abs(s.v)<1e-12));
const fine=M.simulate(base,.0005);assert(Math.abs(fine.peak.b-free.peak.b)<2e-6,'Time step convergence');
assert.equal(M.at(free,.99).pm,.5);assert.equal(M.at(free,1).pm,.6);assert.equal(M.at(free,99).t,12);
for(const H of [1,10])for(const D of [0,40])for(const [p1,k] of [[.05,.5],[.9,2]])for(const dp of [0,.8]){
 const r=M.simulate({H,D,p1,k,dp});
 assert(r.samples.every(s=>[s.b,s.v,s.energy,s.pe,s.ia,s.ut].every(Number.isFinite)));
}
// Varying field current changes the fundamental term alone. The saliency
// term and the MVA base must stay fixed, so the two roots are not symmetric.
assert.deepEqual(M.simulate({...base,k:1}),free);
assert.deepEqual(M.areas(.5,.10),M.areas(.5,.10,1));
assert.equal(free.a.k,1);assert.equal(free.p.k,1);
const potential=(k,b)=>-k*efdA/xdT*Math.cos(b)-saliency*Math.cos(2*b)/4;
for(const k of [.5,.9,1.2,1.5,2]){
 const p={...base,p1:.20*k,dp:.13*k,k};
 const r=M.simulate(p),a=r.a;
 assert.equal(a.k,k);assert.equal(r.p.k,k);
 const primitive=b=>potential(k,b)-a.p2*b;
 close(M.staticPower(k,a.b1),p.p1);close(M.staticPower(k,a.b2),a.p2);close(M.staticPower(k,a.bu),a.p2);
 assert(a.b1<a.b2&&a.b2<a.peakLimit.b&&a.peakLimit.b<a.bu&&a.peakLimit.b<Math.PI/2);
 close(a.S1,primitive(a.b1)-primitive(a.b2));
 close(a.Smax,primitive(a.bu)-primitive(a.b2));
 close(a.S1,primitive(a.b3)-primitive(a.b2));close(r.peak.b,a.b3,3e-6);
 const initialEnergy=r.samples.find(s=>s.t===M.stepTime).energy;
 for(const s of r.samples){
  close(s.pe,k*efdA/xdT*Math.sin(s.b)+saliency*Math.sin(2*s.b)/2);
  if(s.t>=M.stepTime)close(s.energy,initialEnergy,1e-8);
 }
 const interpolated=M.at(r,1.273);
 close(interpolated.pe,M.staticPower(k,interpolated.b));
 const locked=M.simulate({...p,dp:0});
 assert.equal(locked.a.S1,0);assert.equal(locked.a.b3,locked.a.b1);
 assert(locked.a.stable&&locked.peak===null&&locked.lossTime===null);
 assert(locked.samples.every(q=>q.b===locked.a.b1&&q.v===0&&q.pm===q.pe));
}
// K. R. Padiyar, Power System Dynamics, 2nd ed., Example 7.1, pp. 235-236.
// Two published operating points. Unit bus and terminal magnitudes.
// Construct the axis from Vt + j Xq I, then project the actual voltage
// behind each reactance. The voltage behind Xq is neither E'q nor Efd.
const slope=(fn,x,h=1e-4)=>(fn(x-2*h)-8*fn(x-h)+8*fn(x+h)-fn(x+2*h))/(12*h);
function maximum(fn,start,end){
 for(let i=0;i<80;i++){
  const l=(2*start+end)/3,r=(start+2*end)/3;
  if(fn(l)<fn(r))start=l;else end=r;
 }
 return fn((start+end)/2);
}
for(const [state,P,eqBehindXq,K1,Kstatic,ratio,pmax,critical] of [
 [A,.5,1.3279,.9346,.4554,2.2187446979,.6723962554,.12862043448691485],
 [B,1,2.0382,1.1060,.2924,1.4534755724,1.0415673282,.031157464305274107]
]){
 const phi=Math.asin(P*xe),ix=Math.sin(phi)/xe,iy=(1-Math.cos(phi))/xe;
 const qx=Math.cos(phi)-xq*iy,qy=Math.sin(phi)+xq*ix;
 const angle=Math.atan2(qy,qx),id=iy*Math.cos(angle)-ix*Math.sin(angle);
 const iq=ix*Math.cos(angle)+iy*Math.sin(angle);
 const vq=Math.cos(angle-phi),vd=Math.sin(phi-angle);
 close(state.p1,P);close(state.b,angle);close(state.eq,vq-xdp*id);
 close(state.efd,vq-xd*id);close(state.k,state.efd/efdA);
 const q=M.simulate({...base,p1:P,k:state.k,dp:0,induction:true}).samples[0];
 close(q.ut,1);close(q.ia,Math.hypot(ix,iy));close(q.id,id);close(q.iq,iq);assert(q.id<0);
 close(q.vd,vd);close(q.vq,vq);close(q.ib,state.k);close(q.eq,state.eq);
 const pt=b=>M.transientPower(state.eq,b),ps=b=>M.staticPower(state.k,b);
 close(pt(angle),P);close(ps(angle),P);
 close(M.transientPower(state.efd,angle,xdT,xqT),P);
 // Half of the last published decimal, no fitted parameters.
 close(Math.hypot(qx,qy),eqBehindXq,.00005);
 close(slope(pt,angle),K1,.00005);
 // Check the simulated departure itself, independently of plotting:
 // a mechanical step leaves Pe, angle and field flux continuous. Extrapolate
 // the first two path secants to t = stepTime, before appreciable flux decay.
 const shot=M.simulate({...base,p1:P,k:state.k,dp:P===1?.02:.1,induction:true});
 const start=M.at(shot,M.stepTime);
 close(start.b,angle);close(start.pe,P);close(start.eq,state.eq);
 close(start.pm,P+shot.p.dp);
 const secant=dt=>{
  const y=M.at(shot,M.stepTime+dt);
  return (y.pe-start.pe)/(y.b-start.b);
 };
 const departure=2*secant(.001)-secant(.002);
 close(departure,K1,.00005);
 close(departure,slope(pt,angle),.000003);
 for(const sample of shot.swing.points){
  const y=M.at(shot,sample.t);
  close(sample.pe,y.vd*y.id+y.vq*y.iq);
  close(sample.pe,M.transientPower(y.eq,sample.b));
 }
 close(slope(ps,angle),Kstatic,.00005);
 // Ratios are our independent dq calculations, not published measurements.
 close(maximum(pt,0,Math.PI)/maximum(ps,0,Math.PI),ratio,1e-9);
 const limit=M.staticLimit(state.k);
 close(limit.pe,pmax,1e-10);close(limit.pe,maximum(ps,0,Math.PI));
 close(slope(ps,limit.b),0,1e-10);
 const areas=dp=>M.areas(P,dp,state.k);
 close(areas(critical).S1,areas(critical).Smax);
 assert(areas(critical-1e-8).stable&&!areas(critical+1e-8).stable);
 const tangent=areas(limit.pe-P);
 assert(tangent.noEquilibrium&&!tangent.stable);
 close(tangent.b2,limit.b);close(tangent.bu,limit.b);assert.equal(tangent.Smax,0);
 const near=areas(limit.pe-P-1e-9);
 assert(!near.noEquilibrium&&near.b2<limit.b&&near.bu>limit.b&&near.Smax>0);
}
// Constant mechanical power and inertia: increasing excitation alone
// prevents loss of synchronism for the original loss preset.
const rescued=M.simulate({...base,dp:.14,k:1.2});
assert(rescued.a.stable&&rescued.lossTime===null);
assert(rescued.a.b1<loss.a.b1&&rescued.a.b2<loss.a.b2);
close(rescued.peak.b,67.55895380*Math.PI/180,2e-6);
close(rescued.peak.t,1.73894983,2e-6);
const dampedRescue=M.simulate({...base,dp:.14,D:20});
assert(!dampedRescue.a.stable&&dampedRescue.lossTime===null);
for(const k of [.5,.9]){
 const r=M.simulate({...base,p1:.25,dp:.4,k});
 assert(r.a.noEquilibrium&&!r.a.stable&&r.a.k===k&&r.a.p2>r.a.peakLimit.pe);
 assert(r.lossTime>1&&r.samples.every(q=>Number.isFinite(q.b)&&Number.isFinite(q.pe)));
}
const excited=M.simulate({...base,p1:1.1,dp:.05,k:1.9,D:20},.003);
assert(excited.a.stable);assert.equal(M.at(excited,1).v,0);
assert.equal(M.at(excited,1).pe,1.1);close(M.at(excited,1).pm,1.15);
close(excited.samples.at(-1).b,excited.a.b2,1e-5);
for(const k of [.49,2.01,NaN])assert.throws(()=>M.simulate({...base,k}),/Invalid swing parameters/);
for(const p1 of [M.staticLimit(.5).pe,.5])assert.throws(()=>M.simulate({...base,p1,k:.5}),/rising branch/);
for(const invalid of [{dp:-.01},{H:0},{D:-1},{p1:-.01}])assert.throws(()=>M.simulate({...base,...invalid}));
for(const dt of [0,.02,NaN])assert.throws(()=>M.simulate(base,dt));
// One-axis dynamics. E'q changes continuously and the current follows it.
assert.deepEqual(M.simulate({...base,induction:false}),free);
const induced=M.simulate({...base,induction:true});
const coupledLossPreset=M.simulate({...base,dp:.14,induction:true});
const coupledDamped=M.simulate({...base,D:20,induction:true});
const coupledFine=M.simulate({...base,induction:true},.00025);
close(induced.peak.b,coupledFine.peak.b,1e-8);
assert(induced.peak.b<free.peak.b&&coupledDamped.peak.b<induced.peak.b);
assert.deepEqual(coupledLossPreset.a,loss.a,'Equal areas remain the constant-current reference');
assert.equal(coupledLossPreset.lossTime,null);
const inB={...base,p1:B.p1,k:B.k,dp:.02};
const freeB=M.simulate(inB),inducedB=M.simulate({...inB,induction:true});
const largeDamped=M.simulate({...base,dp:.14,D:20,induction:true});
assert(freeB.a.stable&&!freeB.lossTime&&!inducedB.lossTime);
close(freeB.peak.b,freeB.a.b3,2e-6);
// Independent integration in MATLAB R2024a. The clock includes the
// initial second. Only with induced current does peak power precede the
// first turning point in these presets.
for(const [run,time,beta,ib,pe,ut,peMax=pe,tMax=time] of [
 [free,1.9662317819,80.5383609622,1,.6652072281,.8803880207],
 [induced,1.5235875170,59.2627337366,1.1972426999,.6974384476,1.0004441600,.6977963222,1.5100415544],
 [coupledLossPreset,1.5184567532,63.8134458481,1.2798219199,.7771591692,.9974251617,.7777036047,1.5045456960],
 [dampedRescue,2.0938959662,81.5281672973,1,.6668066345,.8761835801],
 [largeDamped,1.5305696749,60.5444441382,1.2183059620,.7186543810,.9994478281,.7192007344,1.5122531385],
 [freeB,2.1341324147,82.8659943786,1.5492021610,1.0350055107,.9424852587],
 [inducedB,1.5052503194,75.2547410285,1.5920709379,1.0382151889,.9949810394,1.0383264563,1.4880392498]
]){
 const q=M.at(run,run.peak.t),power=t=>M.at(run,t).pe;
 close(q.t,time,1e-8);close(q.b*180/Math.PI,beta,1e-7);
 close(q.ib,ib,1e-8);close(q.pe,pe,1e-8);close(q.ut,ut,1e-8);
 close(maximum(power,M.stepTime,q.t),peMax,1e-8);
 close(power(tMax),peMax,1e-8);close(slope(power,tMax),0,1e-7);
 if(run.p.induction)assert(tMax<q.t&&q.pe<peMax);
}
// Crossing the unstable equilibrium (lossTime) precedes a full pole slip.
const poleSlip=2.9765294531,slipAngle=loss.a.b1+2*Math.PI;
assert(loss.lossTime<poleSlip&&loss.samples.at(-2).t<poleSlip&&loss.end>=poleSlip);
assert(M.at(loss,poleSlip-1e-8).b<slipAngle&&M.at(loss,poleSlip+1e-8).b>slipAngle);
const slip=M.simulate({...base,dp:.4,induction:true});
assert(slip.peak.t<slip.lossTime&&slip.a.noEquilibrium);
assert.equal(slip.lossTime,slip.end);
assert(slip.samples.at(-2).b<slip.a.b1+2*Math.PI&&slip.samples.at(-1).b>=slip.a.b1+2*Math.PI);
const steady=M.simulate({...base,k:.8,dp:0,induction:true});
assert(steady.samples.every(q=>q.ib===.8&&q.pe===q.pm&&q.v===0&&q.eq===steady.samples[0].eq));
for(const run of [free,freeB,excited,induced,inducedB,coupledDamped,coupledLossPreset,slip,steady]){
 const {k,H,induction}=run.p,{r}=M,ss=run.samples;
 if(induction&&run.peak){
  assert(ss.includes(run.peak));
  assert.deepEqual(M.at(run,run.peak.t),run.peak);
 }
 function check(q){
  close(q.eq,r*efdA*q.ib+(1-r)*Math.cos(q.b));
  close(q.eq,efdA*q.ib+deltaX*q.id);
  close(q.vd,-xq*q.iq);close(q.vq,q.eq+xdp*q.id);
  close(q.vd-xe*q.iq,-Math.sin(q.b));close(q.vq+xe*q.id,Math.cos(q.b));
  close(q.ut,Math.hypot(q.vd,q.vq));close(q.ia,Math.hypot(q.id,q.iq));
  close(q.pe,q.vd*q.id+q.vq*q.iq);
  close(q.pe,q.iq*Math.cos(q.b)-q.id*Math.sin(q.b));
  close(q.pe,M.staticPower(q.ib,q.b));
  close(q.pe,M.transientPower(q.eq,q.b));
  close(q.pe,q.eq*Math.sin(q.b)/xdpT+(1/xqT-1/xdpT)*Math.sin(2*q.b)/2);
  close(q.energy,H*M.ws*q.v**2-run.a.p2*q.b+potential(k,q.b)-saliency/4+
   r*(efdA*(q.ib-k))**2/(2*deltaX));
  if(!induction||q.t<=M.stepTime)assert.equal(q.ib,k);
  if(q.t<=M.stepTime){
   assert.equal(q.pe,run.a.p1);assert.equal(q.v,0);assert.equal(q.b,run.a.b1);
  }
 }
 check(ss[0]);
 for(let j=1;j<ss.length;j++){
  const prev=ss[j-1],q=ss[j];
  assert(q.t>prev.t);
  check(q);check(M.at(run,(q.t+prev.t)/2));
  if(induction)assert(q.energy<=prev.energy+1e-9,'Passive field winding cannot add swing energy');
 }
}
// Independent balance over the record, including field losses when D=0.
for(const run of [induced,inducedB,coupledDamped]){
 const {D,k}=run.p;
 const loss=q=>D*M.ws*q.v**2+(efdA*(q.ib-k))**2/(deltaX*M.Tdo);
 let dissipated=0,fluxChange=0;
 run.samples.forEach((q,j,s)=>{
  if(!j)return;
  const x=s[j-1],dt=q.t-x.t;
  dissipated+=dt*(loss(x)+loss(q))/2;
  fluxChange+=dt*efdA*(2*k-x.ib-q.ib)/(2*M.Tdo);
 });
 assert(dissipated>0);
 close(run.samples[0].energy-run.samples.at(-1).energy,dissipated,2e-5);
 close(run.samples.at(-1).eq-run.samples[0].eq,fluxChange,2e-5);
}
// Actual forward trajectory: integrate positive and negative work separately.
// Reference values from a second formulation integrating ib and the three
// work terms directly in time with a 10 microsecond step.
const overDamped=M.simulate({...base,p1:.3,dp:.01,k:.5,H:1,D:40});
const tangent=M.simulate({...base,dp:M.staticLimit().pe-base.p1});
const intersections=run=>run.swing.points.filter(q=>q.pe===run.a.p2);
close(free.swing.s1,free.a.S1,1e-9);
close(free.swing.s2,free.a.S1,1e-9);
close(induced.swing.s1,.00529100328,1e-9);
close(inducedB.swing.s1,.00018530903,1e-9);
close(coupledLossPreset.swing.s1,.01026864532,1e-9);
close(coupledLossPreset.swing.s2,.01026864532,1e-9);
close(largeDamped.swing.s1,.0102942592,1e-9);
close(largeDamped.swing.s2,.0035894562,1e-9);
close(largeDamped.swing.sd,.0067048030,1e-9);
assert(largeDamped.swing.s2<largeDamped.swing.s1);
assert.equal(intersections(coupledLossPreset).length,1);
assert(intersections(coupledLossPreset)[0].b<coupledLossPreset.a.b2);
assert(slip.swing.turn&&slip.swing.end<slip.lossTime,'First turn does not imply lasting stability');
assert.equal(loss.swing.turn,false);
assert.equal(loss.swing.points.at(-1).b,Math.PI);
const crossings=intersections(loss);
assert.equal(crossings.length,2);
close(crossings[0].b,loss.a.b2);close(crossings[1].b,loss.a.bu);
close(crossings[0].s1,loss.a.S1,1e-9);
close(loss.swing.s2,loss.a.Smax,1e-9);
assert(loss.swing.s1>crossings[1].s1,'Acceleration resumes after the second crossing');
assert.equal(intersections(tangent).length,1);
close(intersections(tangent)[0].b,tangent.a.peakLimit.b);
assert.equal(tangent.swing.s2,0);
assert.equal(noEq.swing.s2,0);
assert(!overDamped.swing.turn&&overDamped.swing.end===overDamped.end);
for(const run of [zero,steady]){
 assert.equal(run.swing.points.length,1);
 assert(!run.swing.turn&&run.swing.end===M.stepTime);
 assert.deepEqual([run.swing.s1,run.swing.s2,run.swing.sd],[0,0,0]);
}
for(const run of [zero,steady,free,freeB,damped,loss,noEq,induced,inducedB,slip,coupledLossPreset,coupledDamped,largeDamped,dampedRescue,overDamped,tangent]){
 const {points,end,turn,s1,s2,sd}=run.swing;
 assert.equal(points[0].t,M.stepTime);assert.equal(points.at(-1).t,end);
 assert.deepEqual(M.swingAt(run,0),points[0]);assert.deepEqual(M.swingAt(run,99),points.at(-1));
 assert.deepEqual([points.at(-1).s1,points.at(-1).s2,points.at(-1).sd],[s1,s2,sd]);
 if(turn){
  assert.equal(end,run.peak.t);
  assert.equal(points.at(-1).v,0);
  close(s1-s2,sd,1e-8);
 }
 function check(q,tol){
  const state=M.at(run,q.t);
  for(const key of ['b','pe','v'])assert.equal(q[key],state[key]);
  close(q.s1-q.s2-q.sd,run.p.H*M.ws*q.v**2,tol);
 }
 for(let j=1;j<points.length;j++){
  const x=points[j-1],y=points[j];
  assert(x.t<y.t&&x.b<=y.b+1e-12);
  assert(x.s1<=y.s1&&x.s2<=y.s2&&x.sd<=y.sd);
  assert((x.pe-run.a.p2)*(y.pe-run.a.p2)>=0,'Missing exact crossing in filled path');
  check(y,1e-8);
  check(M.swingAt(run,x.t+.37*(y.t-x.t)),1e-7);
 }
}
// The original 12 s window is still the default. Longer runs must keep the
// same first swing and avoid reporting a transient crossing as settling.
assert.equal(M.duration,12);assert.equal(M.maxDuration,120);
const extended=run=>M.simulate(run.p,.001,120);
// Each leg has its own origin, exact intersections and signed mechanical
// work. Seeking backwards should reveal neither later lobes nor later turns.
function checkMotion(run){
 const {p,a,motions}=run;
 for(let i=motions.length-1;i>=0;i--){
  const {end}=motions[i],m=M.motionAt(run,end),{points,direction}=m;
  assert.equal(m.index,i+1);assert.equal(direction,i%2?-1:1);
  assert.equal(m.start,i?motions[i-1].end:M.stepTime);
  assert.equal(points[0].t,m.start);assert.equal(points.at(-1).t,end);
  assert.deepEqual([points[0].v,points[0].s1,points[0].s2,points[0].sd],[0,0,0,0]);
  if(i)assert.equal(points[0].b,motions[i-1].points.at(-1).b);
  if(m.turn){
   close(m.s1-m.s2,m.sd,1e-8);
   assert.equal(points.at(-1).v,0);
   const before=M.motionAt(run,end-1e-7),after=M.motionAt(run,end+1e-7);
   assert(!before.turn&&before.index===m.index&&before.points.at(-1).t===end-1e-7);
   if(end<run.end){
    assert(!after.turn&&after.index===m.index+1&&after.direction===-direction);
    assert.equal(after.start,end);assert(after.s1+after.s2+after.sd<1e-10);
   }
  }
  for(let j=1;j<points.length;j++){
   const x=points[j-1],y=points[j],q=M.at(run,y.t);
   for(const key of ['b','v','pe'])assert.equal(y[key],q[key]);
   assert(y.t>x.t&&y.t<=end&&direction*(y.b-x.b)>=-1e-12);
   assert(y.s1>=x.s1&&y.s2>=x.s2&&y.sd>=x.sd);
   assert((x.pe-a.p2)*(y.pe-a.p2)>=0,'Missing load intersection');
   // The same side of the load line changes role on the way back.
   const signed=direction*(2*a.p2-x.pe-y.pe);
   if(signed>0)close(x.s2,y.s2,1e-12);
   if(signed<0)close(x.s1,y.s1,1e-12);
   close(y.s1-y.s2-y.sd,p.H*M.ws*y.v*y.v,1e-8);
  }
  const t=m.start+.41*(end-m.start),partial=M.motionAt(run,t),last=partial.points.at(-1);
  assert.equal(partial.index,m.index);assert.equal(partial.end,t);assert.equal(last.t,t);
  assert(partial.points.every(q=>q.t<=t));
  assert.equal(last.v,M.at(run,t).v);
  close(partial.s1-partial.s2-partial.sd,p.H*M.ws*last.v**2,1e-7);
  if(!i)assert.deepEqual(last,M.swingAt(run,t));
 }
}
for(const run of [zero,steady,free])for(const t of run.p.dp?[.6,1]:[0,.6,1,2.1,12]){
 const m=M.motionAt(run,t);
 assert.equal(m.points.length,1);assert.equal(m.points[0].t,t);
 assert.deepEqual([m.s1,m.s2,m.sd],[0,0,0]);
}
for(const run of [free,freeB,damped,loss,noEq,slip,overDamped,tangent])checkMotion(run);
const staticReturn=M.motionAt(free,free.motions[1].end);
close(staticReturn.s1,free.a.S1,1e-9);close(staticReturn.s2,free.a.S1,1e-9);
const afterSlip=M.motionAt(loss,loss.end);
assert.equal(afterSlip.end,loss.swing.end);
assert.deepEqual(afterSlip.points,loss.swing.points); // Includes S3 up to π.
// Independent checks on each side of the load line. Integrate both work
// terms directly in time using the dense output, including the return leg.
for(const run of [induced,coupledDamped,largeDamped]){
 const {p,a}=run,m=M.motionAt(run,run.motions[1].end);
 assert(m.direction===-1&&m.points[0].pe>a.p2&&m.points.at(-1).pe<a.p2);
 assert.equal(m.points.filter(q=>q.pe===a.p2).length,1);
 const n=4000,h=(m.end-m.start)/n;
 let positive=0,negative=0,damping=0;
 for(let j=0;j<n;j++){
  const q=M.at(run,m.start+(j+.5)*h),db=M.ws*q.v*h,work=(a.p2-q.pe)*db;
  positive+=Math.max(0,work);negative+=Math.max(0,-work);damping+=p.D*q.v*db;
 }
 close(m.s1,positive,1e-8);close(m.s2,negative,1e-8);close(m.sd,damping,1e-9);
}
for(const run of [zero,steady,free,freeB,loss,noEq,damped,dampedRescue]){
 const full=extended(run);
 assert.equal(full.end,run.end);
 assert.equal(full.settledTime,!run.p.dp?0:run===damped?6.54:run===dampedRescue?7.46:null);
}
const within=(q,a)=>Math.abs(q.b-a.b2)<.001&&Math.abs(q.v)<.00004&&Math.abs(q.ib-a.k)<.001;
for(const [short,settledTime,end] of [
 [induced,38.36,40],[inducedB,45.66,47],[coupledDamped,37.74,39],
 [coupledLossPreset,57.46,59],[largeDamped,58.58,60]
]){
 const full=extended(short),{a,p}=full;
 checkMotion(full);
 assert.equal(short.end,12);assert.equal(short.settledTime,null);
 assert.deepEqual(full.peak,short.peak);assert.deepEqual(full.swing,short.swing);
 assert.deepEqual(M.at(full,12),M.at(short,12));
 assert.equal(full.settledTime,settledTime);assert.equal(full.end,end);
 assert.equal(full.lossTime,null);assert.equal(M.at(full,200).t,end);
 // Check the proof independently against the absolute energy, rather than
 // reusing the small-angle expansion for potential differences.
 const U=b=>potential(a.k,b)-saliency/4-a.p2*b;
 const u0=U(a.b2);
 const limit=Math.min(U(a.b2-.001)-u0,U(a.b2+.001)-u0,a.Smax,
  p.H*M.ws*.00004**2,M.r*(efdA*.001)**2/(2*deltaX));
 assert(M.at(full,settledTime-.02).energy-u0>=limit);
 assert(M.at(full,settledTime).energy-u0<limit);
 for(let t=settledTime;t<=end;t+=.005)assert(within(M.at(full,t),a));
 assert(within(M.at(full,end),a));
 if(short===induced){
  const late=M.motionAt(full,full.motions.at(-2).end);
  assert(late.index>60&&late.s1>0&&late.s1<1e-7&&late.turn);
  close(late.s1,late.s2,1e-15);
  assert(within(M.at(full,34.42),a));
  assert(full.samples.some(q=>q.t>34.42&&q.t<settledTime&&!within(q,a)));
 }
}
assert.equal(M.simulate(induced.p,.001,5).end,12);
assert.equal(M.simulate(induced.p,.001,25).end,25);
assert.throws(()=>M.simulate(induced.p,.001,NaN));
// A slowly decaying tail, a delayed slip after several swings, and a
// stable fixed-current equilibrium just inside the saddle-node limit.
const slow=M.simulate({...induced.p,dp:.17},.001,200);
assert.equal(slow.end,120);assert.equal(slow.lossTime,null);assert.equal(slow.settledTime,null);
assert(!slow.a.noEquilibrium&&!within(M.at(slow,120),slow.a));
for(const [preset,dp,t] of [[induced,.18,98.157],[inducedB,.05,67.711]]){
 const late=M.simulate({...preset.p,dp},.001,120);
 checkMotion(late);
 const finalLeg=M.motionAt(late,late.end);
 assert(finalLeg.index>10&&finalLeg.direction===1&&!finalLeg.turn&&finalLeg.end<late.end);
 assert.equal(finalLeg.points.at(-1).b,Math.PI);
 assert(late.swing.turn&&late.a.noEquilibrium);
 assert.equal(late.settledTime,null);assert.equal(late.lossTime,t);assert.equal(late.end,t);
 assert(late.samples.at(-2).b<late.a.b1+2*Math.PI&&M.at(late,t).b>=late.a.b1+2*Math.PI);
}
// All three instantaneous tolerances hold at the step. Nonetheless the
// unstable equilibrium lies inside the angle tolerance and can be crossed.
const nearLimit={p1:M.staticLimit().pe-6e-8,dp:5e-8,H:1,D:.001};
const escape=M.simulate(nearLimit,.001,120);
assert(escape.a.bu-escape.a.b2<.001&&within(M.at(escape,M.stepTime),escape.a));
assert(escape.lossTime>12&&escape.end>escape.lossTime&&escape.settledTime===null);
const captured=M.simulate({...nearLimit,D:1},.001,120);
assert(captured.settledTime>1&&captured.settledTime<12&&captured.lossTime===null);
// Aperiodic motion may occupy the entire record. Its dense output must
// still have at least the ordinary time resolution for the late tail.
const aperiodic=M.simulate({...overDamped.p,induction:true},.001,120);
assert(!aperiodic.swing.turn&&aperiodic.end===62&&aperiodic.settledTime===60.94);
for(let i=1;i<aperiodic.samples.length;i++)assert(aperiodic.samples[i].t-aperiodic.samples[i-1].t<.020001);
close(M.at(aperiodic,45.513).b,M.swingAt(aperiodic,45.513).b);
console.log('PASS swing model: Padiyar 7.1 (a,b), fixed-flux maxima and independent current-state trajectories, constant and induced excitation, equilibrium, equal areas, signed work on every half-swing, energy balance, inertia, damping, loss of synchronism, interpolation, time-step convergence, energy-certified settling, late slips and parameter limits.');
