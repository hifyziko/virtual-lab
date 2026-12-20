const assert=require('node:assert/strict');
const solve=require('../versions/vyvoj/m_files/relativity/app.js');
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
assert.deepEqual(drawingScales(neutral),{lengthScale:1,ionScale:1,electronScale:1});
assert.equal(neutral.net,0);
const visible=drawingScales(sample);
assert(visible.lengthScale<.65&&visible.ionScale<.83&&visible.electronScale>1.17);
for(let i=-85;i<=85;i++)for(let j=-85;j<=85;j++){
 const m=metal(i/100,j/100);
 const {lengthScale,ionScale,electronScale}=drawingScales(m);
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

// The same material intervals must survive bending, reversing and unrolling.
// Chord length for consecutive centres on an offset arc of radius R±a.
const {bentWire}=require('../versions/vyvoj/m_files/relativity/scene.js');
let cases=0;
for(const side of [-1,1])for(const fraction of [0,1e-10,.125,.5,.75,1]){
 const length=760,angle=fraction*Math.PI,r=50;
 const shape=bentWire(length,angle,80,side,r);
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 assert.equal(distance(shape.at(0),[500,80]),0);
 if(fraction===1)assert(distance(shape.at(-1),shape.at(1))<1e-10);
 for(const negative of [false,true])for(const phase of [-53.75,0,10.3,96.8]){
  const points=Array.from({length:32},(_,i)=>shape.site(i,phase,negative));
  const chord=angle?2*(length/angle+(negative?-1:1)*r*.31)*Math.sin(angle/32):length/16;
  const order=points.map((p,i)=>[p,(i+.5+(negative?phase:0)+64)%32]).sort((a,b)=>a[1]-b[1]);
  for(let i=1;i<(fraction===1?33:32);i++){
   assert(Math.abs(distance(order[i-1][0],order[i%32][0])-chord)<1e-8);
  }
  assert(distance(points[4],shape.site(4,phase+32,negative))<1e-8);
  if(!negative)assert.deepEqual(points[3],shape.site(3,0,false));
  cases++;
 }
}
console.log(cases+' checks for constant spacing, periodicity and ring closure passed');

// The displayed flux is signed out of the screen and u_i is normalized
// to the peak for a reversal. Include stopping and an interrupted ramp.
for(const [start,end] of [[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1],[.31,-1],[-.81,0]]){
 const pulse=z=>solve.induction(start,end,z);
 assert.equal(pulse(0).drive,start);
 assert.equal(pulse(1).drive,end);
 assert(!pulse(0).emf&&!pulse(1).emf);
 for(const z of [.05,.25,.5,.75,.95]){
  const h=1e-5,{emf,flux,drive}=pulse(z);
  const derivative=(pulse(z+h).flux-pulse(z-h).flux)/(2*h);
  assert(Math.abs(emf+derivative/Math.PI)<1e-9);
  assert.equal(Math.sign(emf),Math.sign(end-start));
  assert.equal(flux,-drive);
 }
}
console.log('8 induction ramps and 40 Faraday law checks passed');

const {loopPair,dimensionPoints}=require('../versions/vyvoj/m_files/relativity/scene.js');
let lastEdge=Infinity;
for(const ratio of [2,3,5,10,25,50,100]){
 const {upper,lower,gap,rise}=loopPair(2,ratio);
 const R=lower.halfLength/lower.angle;
 assert.equal(gap,232);
 assert.equal(lower.apex-upper.apex,gap);
 assert(Math.abs(R/gap-ratio)<1e-12);
 const f=Math.asin(gap/R)/lower.angle;
 const edge=lower.at(f)[1]-upper.at(f)[1];
 assert(Math.abs(lower.at(f)[0]-500-gap)<1e-10);
 assert(Math.abs(edge-gap-2*rise)<1e-10);
 assert(edge>gap&&edge<lastEdge);
 lastEdge=edge;
}
assert(Math.abs(lastEdge/232-1.01)<1e-6);
for(let i=0;i<=100;i++){
 const {upper,lower,gap}=loopPair(1+i/100,2);
 assert.equal(upper.angle,Math.PI);
 assert(Math.abs(lower.halfLength/Math.PI/gap-2)<1e-12);
 assert(Math.abs(lower.apex-upper.apex-gap)<1e-10);
}
console.log('101 zoom scales and 7 local parallel approximations passed');

for(const length of [1,8,63,232,355]){
 const poly=dimensionPoints(17,5,5+length,3.8);
 assert.deepEqual(poly[0],[17,5]);
 assert.deepEqual(poly[5],[17,5+length]);
 for(let i=1;i<=4;i++){
  const [x,y]=poly[i],[otherX,otherY]=poly[10-i];
  assert(x>17&&y>5&&y<5+length);
  assert.equal(y,otherY);
  assert(Math.abs(x+otherX-34)<1e-12);
 }
 assert(poly[1][0]>poly[2][0]&&poly[2][1]<poly[3][1]);
 assert.equal(poly[1][1],poly[2][1]);
 assert.equal(poly[3][1],poly[4][1]);
}
console.log('5 short and long double-ended dimension arrows passed');
