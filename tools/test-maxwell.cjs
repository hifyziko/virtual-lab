'use strict';
const assert=require('node:assert/strict');
const M=require('../versions/vyvoj/m_files/maxwell/field.js');
const close=(a,b,tol)=>assert(Math.abs(a-b)<=tol*Math.max(Math.abs(b),1e-10),a+' vs '+b);
M.prepare();
// Independent closed form for the on-axis induction of a uniformly magnetized cylinder.
const f=z=>z/Math.hypot(z,M.radius);
for(const y of [0,4,5,6.9,8.5,10]){
 const ref=2*Math.PI*1e-7*M.turns*M.amp/(M.length*.01)*(f(y+M.length/2)-f(y-M.length/2));
 close(M.field(0,y)[1],ref,.006);
}
for(const r of [2.4,4,5]){
 for(const t of [.4,1.3,1.9,2.4,4.7]){
  const freq=.5,h=.001;
  const {flux,voltage}=M.oscillation(t,r,freq,1);
  const u=(M.oscillation(t-h,r,freq,1).flux-M.oscillation(t+h,r,freq,1).flux)*Math.PI*freq/h;
  close(voltage,u,.04);
  close(M.oscillation(t,r,2*freq,1).voltage,2*voltage,1e-10);
  close(M.oscillation(t,r,freq,-1).flux,-flux,1e-10);
 }
}
for(const r of [2.65,3.8,5.2,6.65]){
 const path=M.streamline(r);
 assert(path.length<1200);assert(path[0].every((v,i)=>v===path.at(-1)[i]));
}
for(const i of [-5,0,3.5]){
 const a=M.circuit(i,4,true,false),b=M.circuit(i,4,true,true);
 close(a.circulation,b.circulation,1e-12);close(a.conduction+a.displacement,b.displacement,1e-12);
 close(a.H,Math.abs(a.circulation)/(.08*Math.PI),1e-12);
 const gap=M.circuit(i,2,true,false,0);
 assert(gap.conduction===0);
 close(gap.circulation,gap.displacement,1e-12);
 if(i)assert(Math.abs(gap.circulation)<Math.abs(i));
 close(M.circuit(i,4,false,false).H,Math.abs(i)/(.08*Math.PI),1e-12);
 close(M.circuit(i,4,true,false,-2.7).H,a.H,1e-12);
 close(M.electric(0,0)[1],40.6324,.001);
 close(M.electric(4,0)[1],21.3173,.02);
}
console.log('PASS: axial field, Faraday derivative, frequency, polarity and line closure.');

for(const distance of [25,35,60,120]){
 const c=M.couplingDemo(distance),dc=M.couplingDemo(distance,false);
 assert.equal(dc.voltage,0); assert.equal(dc.B,c.B);
 close(c.voltage,20*2*Math.PI*85000*Math.PI*.01**2*c.B,1e-12);
 if(distance>25) assert(c.voltage<M.couplingDemo(distance-1).voltage);
}
console.log('PASS: coupling demo open-circuit voltage decreases with distance; steady DC retains B but no induced voltage.');

{
 const d=M.couplingDemo(35);
 const s=p=>M.couplingSample(d,true,p);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-10);
 near(s(0).b,0);near(s(0).u,-d.voltage);
 near(s(Math.PI/2).b,d.B);near(s(Math.PI/2).u,0);
 near(s(Math.PI).b,0);near(s(Math.PI).u,d.voltage);
 near(s(3*Math.PI/2).b,-d.B);near(s(3*Math.PI/2).u,0);
 const dt=1e-5,a=.72;near(s(a).u,-d.voltage/d.B*(s(a+dt).b-s(a-dt).b)/(2*dt));
 assert.deepEqual(M.couplingSample(d,false,1.3),{i:1,b:d.B,u:0});
}
console.log('PASS: common phase, field reversal, Faraday quadrature, and steady DC.');


{
 const assert=require('node:assert/strict');
 require('../versions/vyvoj/m_files/maxwell/dd-wpt.js');
 const D=globalThis.DDWpt,{L,M,Lf,Cf,C1,C2,Rf,R1,R2,RL}=D.params;
 const abs=D.mag,z=(r,x,i)=>[r*i[0]-x*i[1],x*i[0]+r*i[1]],plus=(...v)=>v[0].map((_,k)=>v.reduce((q,a)=>q+a[k],0)),neg=v=>v.map(x=>-x);
 for(const f of [76000,82000,85000,90000,94000]){
  const w=2*Math.PI*f,v=D.solve(f);
  assert(abs(plus(z(R2+RL,w*L-1/(w*C2),v.rx),z(0,w*M,v.tx)))<1e-10);
  assert(abs(plus(z(R1,w*L-1/(w*C1),v.tx),z(0,w*M,v.rx),neg(v.node)))<1e-10);
  assert(abs(plus(v.node,z(Rf,w*Lf,v.input),[-v.U,0]))<1e-10);
  assert(abs(plus(v.tx,z(0,w*Cf,v.node),neg(v.input)))<1e-10);
  const pl=Rf*abs(v.input)**2+R1*abs(v.tx)**2+(R2+RL)*abs(v.rx)**2;
  assert(Math.abs(v.U*v.input[0]-pl)<1e-9);
  assert(v.diff<-20&&v.diff>-170);
 }
 const v=D.solve(85000);
 assert(Math.abs(v.diff+90)<1e-10);
 assert(abs(v.rx)>.7);
 const q=[-.208,.075],A=D.sample(...q,1,.75),B=D.sample(...q,-1,-.75),F=D.sample(...q,1,0),G=D.sample(...q,0,.75);
 for(let i=0;i<2;i++){assert(Math.abs(A[i]+B[i])<1e-9);assert(Math.abs(A[i]-F[i]-G[i])<1e-9);}
 assert(D.field(1,0)!==D.field(0,1)&&D.field(1,0).includes('<path')&&!D.field(0,0));
 console.log('PASS: LCC-S Kirchhoff equations, power balance, -90 deg at tune, and field superposition.');
}

{
 const assert=require('node:assert/strict');
 require('../versions/vyvoj/m_files/maxwell/dd-viewer.js');
 const D=globalThis.DDWpt3,g=globalThis.DDWpt.params.g,pt=[.21,.117,.052],a=D.sample(...pt,1,0),b=D.sample(pt[0],pt[1],g-pt[2],0,1);
 for(let i=0;i<3;i++)assert(Math.abs(a[i]-b[i]*(i===2?1:-1))<2e-6,'axial-vector reflection');
 const t=D.traces(.8,-.4);
 assert(t.length>20&&t.some(l=>Math.max(...l.points.map(p=>p[1]))-Math.min(...l.points.map(p=>p[1]))>.01));
 console.log('PASS: volumetric basis obeys axial reflection; traced curves leave their initial planes.');
}

{
 const assert=require('node:assert/strict'),W=globalThis.DDWpt,B=globalThis.DDWpt3;
 for(const f of [76000,85000,94000]){
  const v=W.solve(f),pick=p=>W.lesson(v,true,p);
  const a=-W.angle(v.node)*Math.PI/180;
  const [q,i]=pick(a);
  assert(q>0&&Math.abs(i)<1e-10);
  const [q0,i0]=pick(a-Math.PI/2);
  assert(Math.abs(q0)<1e-12&&i0>0);
  const [,,lambda,u]=pick(-W.angle(v.tx)*Math.PI/180+Math.PI/2);
  assert(Math.abs(lambda)<1e-12&&u>0);
  assert.deepEqual(W.lesson(v,false,0),[null,null,W.params.M,0]);
  const p=.47,d=1e-6,diff=k=>(pick(p+d)[k]-pick(p-d)[k])/(2*d)*2*Math.PI*f;
  assert(Math.abs(diff(0)-pick(p)[1])<1e-7);
  assert(Math.abs(diff(2)+pick(p)[3])<1e-7);
 }
 for(const [i,j] of [[1,0],[0,1],[.85,-.37],[-.65,.91]]){
  const a=B.fluxSplit(i,j),b=B.fluxSplit(-i,-j);
  assert(a.into<0&&a.out>0&&Math.abs(a.sum)<.002);
  assert(Math.abs(a.into+b.out)<1e-12&&Math.abs(a.out+b.into)<1e-12);
 }
 console.log('PASS: plate charge and branch current; linked flux and voltage; inward and outward closed-surface flux.');
}
for(const z of [0,.5,2.7]){
 const r=3.5,h=.001;
 const I=x=>M.circuit(1,x,true,false,z).circulation;
 close(M.curlH(r,z,1),(I(r+h)-I(r-h))/(2*h*2*Math.PI*r*1e-4),.0001);
}
for(const y of [4,6,8]){
 const speed=2;
 close(M.curlE(y,speed,1),-(M.direct(0,y+.01)[1]-M.direct(0,y-.01)[1])*speed/.02,.01);
 close(M.curlE(y,0,1),0,1e-8);
}
console.log('PASS: axial curls vs annular current and direct field derivative');
for(const x of [0,1.8,3.8]){
 const [a,b]=M.rotationE(x,-5,2,1),h=.01;
 const lo=M.direct(x,-5-h),hi=M.direct(x,-5+h);
 if(x)close(a,(hi[0]-lo[0])/h,.03);
 close(b,(hi[1]-lo[1])/h,.03);
 const [r,z]=M.rotationH(x,.5,1,true);
 close(z,M.curlH(x,.5,1),1e-10);
 close(M.rotationH(-x,.5,1,true)[0],-r,1e-9);
}
assert.equal(M.rotationH(0,2,1,false),null);
assert.deepEqual(M.rotationH(2,2,1,false),[0,0]);
console.log('PASS: movable probe, both components and conductor exclusion');

for(const i of [-3,0,3]){
 for(const z of [-2.7,-1.7,1.7,2.7]){
  const a=M.circuit(i,4.7,true,false,z,true),b=M.circuit(i,4.7,true,true,z,true);
  close(a.conduction,i,1e-12);close(b.conduction,0,1e-12);
  close(a.circulation,b.circulation,1e-12);
  close(b.displacement-a.displacement,i,1e-12);
  close(2*Math.PI*.047*b.Ht,a.circulation,1e-12);
  if(Math.abs(z)>2)close(b.displacement,i,1e-12);
 }
 const edge=M.seeds.at(-1);
 let prev=0;
 for(let j=6;j<=75;j++){
  const r=j/10,a=M.circuit(i,r,true,false,0,true);
  assert(Math.abs(a.displacement)>=prev-1e-12);
  if(r>=edge)close(a.displacement,i,1e-12);
  else if(i)assert(Math.abs(a.displacement)<Math.abs(i));
  prev=Math.abs(a.displacement);
 }
 const r=2,h=.001,J=M.rotationH(r,0,i,true,true)[1];
 const flow=x=>M.circuit(i,x,true,false,0,true).displacement;
 close(J,(flow(r+h)-flow(r-h))/(2*h*2*Math.PI*r*1e-4),1e-5);
 close(M.rotationH(7,0,i,true,true)[1],0,1e-12);
}
console.log('PASS: visible flux boundary, signed tangential H and both integration surfaces');
