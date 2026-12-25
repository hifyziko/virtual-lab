const assert=require('node:assert/strict');
const solve=require('../versions/vyvoj/m_files/relativity/app.js');
const {loopSection,radiusRatio,azimuth,draggedDistance}=solve;
for(const u of [-.85,0,.8])for(const v of [-.8,0,.85])for(const boost of [0,.5,1]){
 const amp=5e22*u*v*solve.mmPerSecond**2*boost;
 let previous=-Infinity;
 for(let deg=0;deg<=360;deg++){
  const theta=deg*Math.PI/180;
  const [a,b]=[0,1].map(i=>loopSection(theta,i,u,v,boost));
  assert(a.net+b.net===0);
  assert.equal(a.ionScale,b.ionScale);
  assert(Math.abs(a.share-Math.sign(u*v)*boost*Math.cos(theta))<1e-14);
  assert(Math.abs(a.electronScale-a.ionScale-amp*Math.cos(theta))<1e-14);
  if(deg%180===90)assert(a.net===0);
  const x=azimuth(theta,amp);
  assert(x>previous&&Math.abs(x-amp*Math.sin(x)-theta)<1e-12);
  previous=x;
 }
}
let previous=2;
for(let i=0;i<=1000;i++){
 const R=radiusRatio(i/1000);
 assert(i>450||R===2);
 assert(R>=previous&&R<=100);
 previous=R;
}
assert.equal(previous,100);
console.log('9747 simultaneous antipodal sections and 1001 zoom positions passed');
let velocities=0;
for(const scale of [1,.001/299792458]){
 for(const i of [-.85,0,.6])for(const j of [-.6,0,.6,.85]){
  const u=i*scale,v=j*scale,L=scale===1?1e-9:13600;
  const lab=solve(u,v,0,.05,L),rest=solve(u,v,v,.05,L);
  assert(lab.net===0&&lab.FE===0&&rest.FB===0);
  assert(Math.sign(rest.FE)===Math.sign(u*v));
  assert(Math.sign(rest.net)===Math.sign(u*v));
  assert(Math.abs(rest.FE-rest.g*lab.FB)<=1e-14*Math.abs(rest.FE));
  assert(Math.abs(rest.speed)<1);
  assert(Math.abs(rest.plus+rest.minus-rest.net/L)<1e-15);
  assert(solve(u,v,v,.1,L).FE===rest.FE/2);
  velocities++;
 }
}
console.log(velocities+' velocity pairs passed');

// Physical values remain of order 10^-24. Only the changes in the picture
// are magnified. Exercise every pair of slider settings, including reversal.
const {mmPerSecond,drawingScales}=solve;
const copper=13600;
const metal=(u,v)=>solve(u*mmPerSecond,v*mmPerSecond,v*mmPerSecond,.05,copper);
const sample=metal(.8,.8);
assert.equal(mmPerSecond,.001/299792458);
assert(Math.abs(sample.I+10.88)<1e-12);
assert(Math.abs(sample.loss-3.560480179371579e-24)<1e-36);
assert.equal(sample.loss,metal(.8,-.8).loss);
assert.equal(sample.loss,metal(0,.8).loss);
assert.equal(sample.speed,0);
const neutral=metal(.8,0);
const labPitches=drawingScales(neutral);
assert.equal(labPitches.lengthScale,1);
assert.equal(labPitches.ionScale,1);
assert.equal(labPitches.electronScale,1);
assert(labPitches.electronRestScale>1.17);
assert(labPitches.electronShortening>0&&!labPitches.ionShortening);
assert.equal(neutral.net,0);
const visible=drawingScales(sample);
assert.equal(visible.electronRestScale,labPitches.electronRestScale);
assert.equal(visible.electronShortening,0);
assert.equal(visible.electronScale,visible.electronRestScale);
assert(visible.lengthScale<.65&&visible.ionScale<.83&&visible.electronScale>1.17);
for(let i=-85;i<=85;i++)for(let j=-85;j<=85;j++){
 const m=metal(i/100,j/100);
 const {lengthScale,ionScale,electronScale,electronRestScale,ionShortening,electronShortening}=drawingScales(m);
 assert.equal(electronRestScale,drawingScales(metal(i/100,0)).electronRestScale);
 assert(Math.abs(electronRestScale-electronScale-electronShortening)<4e-16);
 assert(Math.abs(1-ionScale-ionShortening)<2e-16);
 assert.equal(ionShortening===0,j===0);
 assert.equal(electronShortening===0,i===j);
 assert.equal(m.properExcess===0,i===0);
 if(!i)assert.equal(electronScale,ionScale);
 assert(lengthScale>.59&&lengthScale<=1&&ionScale>.79&&ionScale<=1);
 assert(electronScale*60>22&&electronScale<1.21);
 const scale=Math.abs(m.ionCorrection)+Math.abs(m.electronCorrection);
 assert(Math.abs(m.ionCorrection+m.electronCorrection-m.net/copper)<=3*Number.EPSILON*scale);
 assert.equal(Math.sign(electronScale-ionScale),Math.sign(i*j)||0);
 assert.equal(Math.sign(m.FE)||0,Math.sign(i*j)||0);
 if(!j)assert.equal(m.loss,0);
 else assert(m.loss>0&&lengthScale<1);
}
console.log('29241 copper drift settings, signed densities and amplified spacings passed');
// Reference values at resolvable speeds and the full manual observer sweep.
for(const u of [-.7,0,.4])for(const w of [-.6,0,.4,.7]){
 const m=solve(u,.25,w,.05,1);
 const dRest=1/Math.sqrt(1-u*u),d= Math.sqrt(1-w*w)/(1-u*w);
 assert(Math.abs(1+m.properExcess-dRest)<1e-14);
 assert(Math.abs(dRest*(1-m.electronLoss)-d)<1e-14);
 assert(Math.abs(1+m.electronPitchChange-d)<1e-14);
}
for(const u of [-.8,0,.8])for(const v of [-.8,0,.8]){
 const proper=drawingScales(metal(u,0)).electronRestScale;
 for(let i=0;i<=1000;i++){
  const w=v*(i/1000);
  const m=solve(u*mmPerSecond,v*mmPerSecond,w*mmPerSecond,.02,copper);
  const a=drawingScales(m);
  assert.equal(a.electronRestScale,proper);
  assert(Math.abs(a.electronScale+a.electronShortening-proper)<5e-16);
  assert.equal(Math.sign(m.net)||0,Math.sign(w*u)||0);
  if(!w)assert.equal(a.electronScale,a.ionScale);
  if(u===w)assert.equal(a.electronShortening,0);
 }
}
console.log('Proper pitches, relative contraction and charge sign passed for 9009 observer settings');

// A change of observer redistributes the force between E and B. Changing r
// must scale both fields and forces, leaving currents and speeds untouched.
const {vectorSizes,approachDistance}=solve;
const close=(a,b)=>assert(Math.abs(a-b)<=1e-13*Math.max(Math.abs(a),Math.abs(b)),a+' vs '+b);
let distances=0;
for(const u of [-.85,0,.8])for(const v of [-.8,0,.85])for(const fraction of [0,.5,1]){
 const at=r=>solve(u*mmPerSecond,v*mmPerSecond,v*mmPerSecond*fraction,r,copper);
 const m=at(.02),a=vectorSizes(m);
 close(m.forcePerLength,2e-7*m.I*m.I2/.02);
 close(m.FE+m.FB,at(.02).forcePerLength*1.602176634e-19/copper);
 close(a.force,a.electricForce+a.magneticForce);
 if(!fraction)assert(m.FE===0&&m.E===0);
 if(fraction===1)assert(m.FB===0&&m.probeSpeed===0);
 if(u&&!v)assert(m.B!==0&&a.magnetic!==0&&a.force===0);
 for(const r of [.0201,.04,.0525,.0999,.10]){
  const b=vectorSizes(at(r));
  for(const key of ['electric','magnetic','force','pairForce','electricForce','magneticForce'])
   close(b[key]*r,a[key]*.02);
  for(const key of ['velocity','current1','current2'])assert.equal(b[key],a[key]);
  distances++;
 }
}
for(const [start,target] of [[2,10],[10,2],[5,5.01],[5.01,5]]){
 let r=start;
 for(let i=0;i<60;i++){
  const next=approachDistance(r,target,1/60);
  assert(next>=Math.min(r,target)&&next<=Math.max(r,target));
  r=next;
 }
 assert.equal(r,target);
}
console.log(distances+' field and force scaling checks, monotone distance control passed');
// Every manual observer setting, including reversed current and stationary probe.
let handChecks=0;
for(const U of [-.85,0,.8])for(const V of [-.8,0,.8]){
 const u=U*mmPerSecond,v=V*mmPerSecond;
 const lab=vectorSizes(solve(u,v,0,.02,copper));
 for(let i=0;i<=1000;i++){
  const fraction=i/1000;
  const m=solve(u,v,v*(1-fraction),.02,copper),s=vectorSizes(m);
  close(s.force,lab.force);
  close(s.force,s.electricForce+s.magneticForce);
  if(i===0)assert(!s.magneticForce&&!s.velocity);
  if(i===1000)assert(!s.electricForce&&!m.E);
  if(!U||!V)assert(!s.force&&!s.magneticForce&&!s.electricForce);
  else {
   assert(Math.abs(s.electricForce/s.force-(1-fraction))<1e-12);
   assert(Math.abs(s.magneticForce/s.force-fraction)<1e-12);
   assert.equal(Math.sign(s.force),Math.sign(U*V));
  }
  handChecks++;
 }
}
console.log(handChecks+' manual observer settings passed');
for(const scale of [.29,.5,1,1.8])for(const from of [2,3.57,10])for(const to of [2,4.01,7.15,10]){
 const dy=scale*(to-from);
 close(draggedDistance(from,dy,scale),to);
 assert.equal(Math.sign(dy),Math.sign(to-from));
}
console.log('48 wire drag positions and directions passed');
// Compare the local cross product and the integral with the long-wire field.
const {wireContribution}=solve;
assert.equal(wireContribution(0),1);
for(let i=-200;i<=200;i++){
 const t=i/100;
 close(wireContribution(t),wireContribution(-t));
 close(wireContribution(t),1/(1+t*t)**1.5);
}
for(const r of [.02,.05,.1]){
 const m=solve(.8*mmPerSecond,0,0,r,copper);
 let integral=0;
 // x/r = tan(theta) maps both infinite ends to finite integration limits.
 const step=Math.PI/10000;
 for(let i=0;i<10000;i++){
  const t=Math.tan(-Math.PI/2+(i+.5)*step);
  integral+=wireContribution(t)*(1+t*t)*step;
 }
 assert(Math.abs(1e-7*Math.abs(m.I)*integral/r/m.B-1)<1e-8);
}
console.log('401 Biot-Savart samples and 3 long-wire integrals passed');

// The trace must follow the same electron as the EM18 renderer, even across a
// periodic boundary. Record the projected centre from the real particle pass.
const fs=require('node:fs'),vm=require('node:vm');
const host={Conductivity:require('../versions/vyvoj/m_files/fusion/conductivity/model.js')};
const source=fs.readFileSync(require.resolve('../versions/vyvoj/m_files/teorie/conductor.js'),'utf8');
vm.runInNewContext(source,{window:host});
// EM25 provides vector paths and has no canvas rendering context.
const wire=host.HiFyzikoConductor({},()=>{});
for(const t of [0,.9,4.2,11]){
 for(const drift of [-900,-43,0,43,900]){
  const items=[];
  let center,ions=0,electrons=0,links=0;
  wire.particles({step:0,elapsed:t,drift,L:305,R:120,spacing:72,items,detail:{
   path(points){assert.equal(points.length,2);links++},
   link:'#111',radius:()=>10,travel:()=>drift,trail(){},
   atom(p,r,negative,selected){if(selected)center=p;if(negative)electrons++;else ions++}
  }});
  items.forEach(item=>item.draw());
  assert.equal(ions,81);
  assert.equal(electrons,13);
  assert(links>0);
  const a=wire.basis[0],x=(center[0]-485)*a[0]+(261-center[1])*a[1]+center[2]*a[2];
  const cycles=(x+wire.longitudinal(t,drift))/610;
  assert(Math.abs(cycles-Math.round(cycles))<1e-12);
 }
}
console.log('20 lattice/trace comparisons passed');

// Showing the mean motion must keep the actual 3D lattice indefinitely,
// even for users who opt out of animations. Only the cut command switches.
for(const reduced of [false,true]){
 const state={stage:'motion',view:0,reveal:0,t:8.3,offset:-21};
 const advance=frames=>{for(let i=0;i<frames;i++)solve.advanceLatticeView(state,1/60,reduced)};
 state.stage='drift';advance(1800);
 assert.equal(state.view,0);assert.equal(state.reveal,1);
 state.stage='cut';advance(30);
 if(!reduced)assert(state.view>0&&state.view<1);
 advance(100);assert.equal(state.view,1);
 state.stage='drift';advance(130);
 assert.equal(state.view,0);assert.equal(state.reveal,1);
 state.stage='motion';advance(60);assert.equal(state.reveal,0);
 assert.equal(state.t,8.3);assert.equal(state.offset,-21);
}
console.log('Drift overlay, explicit section and back navigation passed');

for(const u of [-.75,.65])for(const v of [-.7,.3])for(const boost of [0,.25,.5,.75,1]){
 const w=v*boost,m=solve(u,v,w,.02,copper),lab=solve(u,v,0,.02,copper);
 close(m.FE+m.FB,lab.FB*Math.sqrt(1-w*w)/(1-v*w));
}
console.log('20 transverse force transformations passed');

// Nine-stage lesson. Check lengths, densities and the force independently
// of the renderer, including the sign convention below a horizontal wire.
{
 const {experiment,arcPoint,count}=solve;
 const near=(a,b)=>assert(Math.abs(a-b)<=1e-12*Math.max(Math.abs(a),Math.abs(b),1e-36),a+' != '+b);
 for(let i=0;i<=200;i++){
  const t=i/200,first=experiment(1,t),ring=experiment(2,t),wire=experiment(3,t);
  assert.equal(first.de,1);near(first.bodyE,Math.sqrt(1-(.9*t)**2));
  assert.equal(ring.w,0);assert.equal(ring.de,1);assert.equal(ring.di,1);
  assert.equal(wire.w,0);assert.equal(wire.net,0);near(wire.bodyE,.8);
  const pts=Array.from({length:count},(_,j)=>arcPoint(j+t,1,1));
  for(let j=0;j<count;j++){
   const [x,y]=pts[j],[u,v]=pts[(j+1)%count];
   near(Math.hypot(u-x,v-y),count/Math.PI*Math.sin(Math.PI/count));
  }
  const e=experiment(4,t),ion=experiment(5,t),both=experiment(6,t);
  near(e.de,both.de);near(ion.di,both.di);near(e.de/e.bodyE,1.25);
  near(ion.di,ion.bodyI);near(both.net/both.L,1/both.di-1/both.de);
  const f=experiment(8,t),lab=experiment(8,1);
  near(f.total,f.FE+f.FB);near(f.total,lab.total*Math.sqrt(1-f.w**2)/(1-f.w*.6));
  assert(f.total>0&&f.FE>=0&&f.FB>=0);
 }
 near(experiment(4,1).de,1.25);near(experiment(5,1).di,.8);
 near(experiment(4,1).speed,0);near(experiment(6,1).net/experiment(6,1).L,.45);
 const rest=experiment(7,0),lab=experiment(8,1);
 assert(rest.E<0&&rest.FE>0&&rest.FB===0&&rest.B>0&&rest.probeSpeed===0);
 assert(lab.FE===0&&lab.FB>0&&lab.net===0);near(lab.total,.8*rest.total);
 for(const metal of [false,true])for(const current of [-.8,0,.8])
 for(const probe of [-.8,0,.8])for(const observer of [-.8,-.4,0,.4,.8]){
  const state={metal,current,probe,observer},a=experiment(9,0,{...state,radius:1}),b=experiment(9,0,{...state,radius:4});
  near(a.total,4*b.total);
  assert(Math.sign(a.total)===Math.sign(-current*probe));
  if(metal)near(a.I,13.6*current);
  if(observer===probe)assert(a.FB===0);
  if(probe===0)near(a.FE,-a.FB);
 }
 console.log('PASS EM25: 201 snapshots, 16 equally spaced centres per species, force transformation and 90 free settings.');
}

// Count source centres only. A partial pitch used to show 10 electrons
// beside 9 ions at the laboratory endpoint of step 8 on a 1366px screen.
{
 const {experiment,wireWindow,rowBounds}=solve;
 let cases=0;
 for(const [w,h] of [[308,262],[378,328],[922,361],[1027,476],[1485,787]]){
  const {length,pitch}=wireWindow(w,h);
  assert(Number.isInteger(length)&&pitch*(length+.52)<w);
  for(let i=0;i<=200;i++){
   const {di,de}=experiment(8,i/200);
   for(let j=0;j<=100;j++){
    const phase=j/100-.5;
    const [a,b]=rowBounds(length,di,phase),[c,d]=rowBounds(length,de,-phase);
    assert(b-a>=length&&d-c<=length);
    if(i===200)assert.equal(b-a,d-c);
    if(i===0)assert(b-a>d-c);
    cases++;
   }
  }
 }
 console.log('PASS EM25: '+cases+' moving viewport counts including both boundaries and laboratory neutrality.');
}
