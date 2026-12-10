/* Linear per-phase modal equivalent circuit. See MODEL.md for derivation. */
(function(root){
'use strict';
const C=(r=0,i=0)=>[r,i],add=(a,b)=>C(a[0]+b[0],a[1]+b[1]),mul=(a,b)=>C(a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]),scale=(a,k)=>C(a[0]*k,a[1]*k),abs2=a=>a[0]*a[0]+a[1]*a[1],div=(a,b)=>scale(mul(a,C(b[0],-b[1])),1/abs2(b)),parallel=(a,b)=>div(mul(a,b),add(a,b));
const mu=4*Math.PI*1e-7,rho=2.82e-8,length=.25,refArea=.008*.030,refer=.22/(rho*length/refArea);
const siemensWidths=[1.2,1.2,1.2,1.2,5.24,5.63,5.58,5.5,5.41,5.32,5.23,5.15,5.06,4.64,1.1,1.1,1.1,1.1,3.29,4.21,4.36,4.27,4.18,4.1,4.01,3.92,3.83,3.75,3.66,3.57,3.48,3.4,3.31,3.22,3.13,3.05,2.96,2.87,2.78,2.7,2.61,2.52,2.43,2.35,2.26,2.17,2.08,2,1.91,1.82,1.73,1.52];
const defaults={rotor:'cage',voltage:400,statorResistance:true,rscale:1,rext:0,shape:'siemens',width:5.63,depth:26.22,skin:true,timeOrder:5,timePct:0,spaceOrder:7,spacePct:0,speed:1200};
const fixed={f:50,p:2,R1:.35,X1:2*Math.PI*50*.0032,Xm:2*Math.PI*50*.081,RFe:370,Rw:.342,Xw:2*Math.PI*50*.0051,L20:.0051};
const winding={statorSlots:48,pitch:1};
const slotsPerPolePhase=winding.statorSlots/(6*fixed.p);
const slotOrders=[1,2].flatMap(k=>[-1,1].map(sign=>k*winding.statorSlots/fixed.p+sign));
function widthAt(p,t){const w=p.width/1000;return p.shape==='siemens'?w*siemensWidths[Math.min(51,Math.floor(t*52))]/5.63:p.shape==='trapezoid'?w*(.45+1.10*t):w;}
const layerCount=p=>8*(p.shape==='siemens'?siemensWidths.length:48);
function layers(p,N=layerCount(p)){if(p.shape==='siemens')N=Math.ceil(N/52)*52;const dz=p.depth/1000/N,l=p.shape==='siemens'?.1365:length,resistivity=p.shape==='siemens'?1/34.45e6:rho,ws=Array.from({length:N},(_,k)=>widthAt(p,(k+.5)/N)),R=ws.map(w=>resistivity*p.rscale*l/(w*dz)),L=ws.map((w,k)=>mu*l*dz/(p.shape==='siemens'?w:k?((w+ws[k-1])/2):2*w));return {N,dz,ws,R,L,area:ws.reduce((a,w)=>a+w*dz,0)};}
let lastMesh;
function barMesh(p,N){
 const key=[p.shape,p.width,p.depth,p.rscale,N].join(':');
 if(lastMesh?.key===key)return lastMesh.mesh;
 const g=layers(p,N),Rdc=1/g.R.reduce((a,r)=>a+1/r,0);
 let Ldc=g.L[0],below=1;
 for(let k=1;k<g.N;k++){below-=Rdc/g.R[k-1];Ldc+=g.L[k]*below*below;}
 const mesh={...g,Rdc,Ldc};
 lastMesh={key,mesh};
 return mesh;
}
function ladderImpedance(mesh,omega,trace){
 const {R,L,N}=mesh;
 let re=R[N-1],im=0;
 if(trace)trace[N-1]=C(re);
 for(let k=N-2;k>=0;k--){
  // R[k] in parallel with the deeper impedance and intervening leakage.
  const r=R[k],x=im+omega*L[k+1],sum=r+re,den=sum*sum+x*x;
  re=r*(re*sum+x*x)/den;
  im=r*r*x/den;
  if(trace)trace[k]=C(re,im);
 }
 return C(re,im+omega*L[0]);
}
function bar(p,f,N=layerCount(p)){
 const g=barMesh(p,N),{Rdc,Ldc}=g,omega=2*Math.PI*Math.abs(f);
 if(!p.skin||omega===0)return {...g,R:Rdc,L:Ldc,currents:g.R.map(r=>C(Rdc/r)),Z:C(Rdc,omega*Ldc)};
 const trace=Array(g.N),terminal=ladderImpedance(g,omega,trace);
 let V=trace[0];
 const currents=[];
 for(let k=0;k<g.N;k++){
  currents.push(scale(V,1/g.R[k]));
  if(k+1<g.N)V=mul(div(V,add(trace[k+1],C(0,omega*g.L[k+1]))),trace[k+1]);
 }
 return {...g,R:terminal[0],L:terminal[1]/omega,currents,Z:terminal};
}
// Effective 400 V Siemens 1LA7 163-4AA cage parameters identified from the
// catalogue operating points. Both components of bar impedance use one
// referral factor. Ring and residual leakage parameters are lumped estimates.
const rotorReference=bar({...defaults,skin:false,rscale:1},0);
// Keep the identified total rotor leakage at 50 Hz after refining the bar
// mesh: the small decrease in resolved slot leakage moves to the residual.
const cage={ringR:.09473,barR0:.20513,otherX:.25947,statorXMin:.555,statorXDelta:.9865,kneeCurrent:78.923};
const cageRefer=cage.barR0/rotorReference.R,otherLeakage=cage.otherX/(2*Math.PI*fixed.f);
function rotor(p,f){
 if(p.rotor==='wound')return {R:fixed.Rw+p.rext,L:fixed.L20,Rdc:fixed.Rw+p.rext,kr:1,kx:1,fr:Math.abs(f)};
 const fr=Math.abs(f),omega=2*Math.PI*fr,mesh=barMesh(p,layerCount(p)),ringR=cage.ringR*p.rscale;
 let R=mesh.Rdc,L=mesh.Ldc;
 if(p.skin&&omega){
  const z=ladderImpedance(mesh,omega);
  R=z[0];L=z[1]/omega;
 }
 return {R:ringR+cageRefer*R,L:cageRefer*L+otherLeakage,Rdc:ringR+cageRefer*mesh.Rdc,kr:R/mesh.Rdc,kx:L/mesh.Ldc,fr};
}
function statorLeakageAt(current){
 return cage.statorXMin+cage.statorXDelta/(1+(current/cage.kneeCurrent)**4);
}
function cageStatorReactance(voltage,load,R1){
 // Solve U = I |Z|. The real part may change sign in generator operation.
 // Xmin >= 9/16 ΔX makes I·X1(I) increasing for this saturation law.
 let lo=0,hi=voltage/(load[1]+cage.statorXMin);
 const resistance=R1+load[0];
 for(let k=0;k<32;k++){
  const current=(lo+hi)/2;
  if(current*Math.hypot(resistance,load[1]+statorLeakageAt(current))<voltage)lo=current;
  else hi=current;
 }
 return statorLeakageAt((lo+hi)/2);
}
function circuit(p,n,h=1,voltageRatio=1,spatial=true,fundamentalX){
 const ns=60*fixed.f/fixed.p,dirH=h%6===5?-1:1,omega=2*Math.PI*h*fixed.f;
 const modes=[{nu:1,q:1,dir:1}];if(spatial)for(const nu of (p.spaceOrders||[p.spaceOrder])){const q=(p.spaceAmplitudes?.[nu]??(slotOrders.includes(nu)?100:p.spacePct))/100;if(q>0)modes.push({nu,q,dir:nu%6===5?-1:1});}
 const branches=modes.map(mode=>{const sync=dirH*mode.dir*h*ns/mode.nu,s=1-n/sync,fr=Math.abs(s)*h*fixed.f,r=rotor(p,fr),k=mode.q**2,R=r.R*k,X=omega*r.L*k,Xm=h*fixed.Xm*k/mode.nu**2,RFe=mode.nu===1?fixed.RFe:Infinity,Zm=Number.isFinite(RFe)?parallel(C(RFe),C(0,Xm)):C(0,Xm);
  // Admittance form avoids the singular R/s at exactly synchronous speed.
  const Y=div(C(s),C(R,s*X)),Z=div(Zm,add(C(1),mul(Zm,Y)));
  return {...mode,sync,s,fr,R,X,Xm,RFe,Y,Z};});
 const load=branches.reduce((z,b)=>add(z,b.Z),C());
 const voltage=p.voltage/Math.sqrt(3)*voltageRatio;
 const R1=p.statorResistance===false?0:fixed.R1;
 const baseX=p.rotor==='wound'?fixed.X1:(fundamentalX??(h===1?cageStatorReactance(voltage,load,R1):circuit(p,n,1,1,spatial).X1));
 const X1=h*baseX,Zin=add(C(R1,X1),load),I=div(C(voltage),Zin);
 let torque=0,loss=3*abs2(I)*R1,airgap=0;
 for(const b of branches){b.E=mul(I,b.Z);b.I=mul(b.E,b.Y);b.pag=3*abs2(b.E)*b.R*b.s/(b.R*b.R+(b.s*b.X)**2);b.torque=b.pag/(b.sync*2*Math.PI/60);torque+=b.torque;airgap+=b.pag;loss+=3*abs2(b.I)*b.R+3*abs2(b.E)/b.RFe;}
 return {torque,branches,I,R1,X1,input:3*voltage*I[0],loss,airgap};
}
function point(p,n){
 const includedSpace=p.includedSpaceOrders;
 const actual=includedSpace?{...p,spaceOrders:includedSpace}:p;
 const fundamental=circuit(actual,n),timeCircuits=[],displayTimeCircuits=[];
 let displaySpaceBranches=fundamental.branches.slice(1);
 if(includedSpace&&(p.spaceOrders||[]).some(nu=>!includedSpace.includes(nu))){
  // Preview the selected spatial modes in a separate circuit. The physical
  // operating point and its stator current use only the included modes.
  const preview=circuit(p,n).branches.slice(1);
  displaySpaceBranches=preview.map(b=>displaySpaceBranches.find(actualBranch=>actualBranch.nu===b.nu)??b);
 }
 for(const h of p.timeOrders||[p.timeOrder]){
  const pct=p.timeAmplitudes?.[h]??p.timePct;
  if(pct<=0)continue;
  const contribution={h,...circuit(actual,n,h,pct/100,true,fundamental.X1)};
  displayTimeCircuits.push(contribution);
  if(!p.includedTimeOrders||p.includedTimeOrders.includes(h))timeCircuits.push(contribution);
 }
 const time=timeCircuits.reduce((a,c)=>a+c.torque,0);
 const space=fundamental.branches.slice(1).reduce((a,b)=>a+b.torque,0);
 const displaySpace=displaySpaceBranches.reduce((a,b)=>a+b.torque,0);
 const displayTime=displayTimeCircuits.reduce((a,c)=>a+c.torque,0);
 return {n,total:fundamental.torque+time,main:fundamental.branches[0].torque,space,time,fundamental,
  timeCircuit:timeCircuits[0]||null,timeCircuits,displaySpaceBranches,displayTimeCircuits,displaySpace,displayTime};
}

function curve(p,count=600){const ns=60*fixed.f/fixed.p;return Array.from({length:count+1},(_,k)=>point(p,ns*k/count));}
function slipCurve(p,count=800,range=1,[min,max]=[-range,range]){
 const slips=new Set(Array.from({length:count+1},(_,k)=>k===count?max:min+(max-min)*k/count));
 const addSlip=s=>{if(s>=min&&s<=max)slips.add(s);};
 addSlip(1);
 // Dense local samples retain narrow harmonic peaks even over a wide slip axis.
 const centers=[0,...(p.spaceOrders||[p.spaceOrder]).map(v=>1-(v%6===5?-1:1)/v),...(p.timeOrders||[p.timeOrder]).map(h=>1-(h%6===5?-1:1)*h)];
 for(const center of centers)for(let j=-100;j<=100;j++)addSlip(center+j*.001);
 for(const nu of (p.spaceOrders||[]).filter(v=>slotOrders.includes(v))){
  const center=1-(nu%6===5?-1:1)/nu;
  for(let j=-100;j<=100;j++)addSlip(center+j*.0002);
 }
 return [...slips].sort((a,b)=>a-b).map(s=>point(p,1500*(1-s)));}
const api={cage,cageRefer,otherLeakage,rotorReference,siemensWidths,slipCurve,defaults,fixed,winding,slotsPerPolePhase,slotOrders,widthAt,layers,bar,rotor,circuit,point,curve,complex:{C,add,mul,scale,abs2,div,parallel},refer};
if(typeof module!=='undefined')module.exports=api;root.AMTorque=api;
})(typeof window!=='undefined'?window:globalThis);
