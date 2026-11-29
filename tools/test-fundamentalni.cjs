'use strict';
const assert=require('node:assert/strict');
const P=require('../versions/vyvoj/m_files/fundamentalni/model.js');
const gas=require('../versions/vyvoj/m_files/fundamentalni/collisions.js');
function near(label,actual,reference,tolerance){
  assert.ok(Math.abs(actual-reference)<=tolerance,label+' '+actual+' vs '+reference);
  console.log(label,actual,reference,Math.abs(actual-reference));
}
const T=3000,peak=P.peak(T,false);
near('Wien / um',peak*1e6,.965923985,1e-8);
near('Jacobian',P.spectrum(peak,T,false)*peak**2/P.c/P.spectrum(P.c/peak,T,true),1,1e-13);
let integral=0;
for(let i=0;i<10000;i++){
  const x=Math.exp(-21+(i+.5)*20/10000);
  integral+=Math.PI*P.spectrum(x,T,false)*x*20/10000;
}
near('Exitance W/m2',integral,5.670374419e-8*T**4,.001);
near('Band gap eV',2*P.bands(Math.PI,1,.6),1.2,1e-14);
near('Independent atoms',P.bands(1.3,0,.6),.6,1e-15);
for(const N of [2,12,64])for(const T of [50,300,1500])for(const n of [1,2]){
 for(const [t,d] of [[0,0],[0,2],[2,0],[2,2]]){
  const band=P.bandOccupation(t,d,N,T,n);
  assert(band.states.every(s=>s.occupation>=0&&s.occupation<=1));
  assert(Math.abs(2*band.states.reduce((sum,s)=>sum+s.occupation,0)/N-n)<1e-11);
 }
}
near('Hall metal mV (top-bottom)',P.hall(.001,.5,-1).voltage*1000,1.56037727,1e-8);
near('Hall reversal',P.hall(.001,.5,-1).voltage+P.hall(.001,.5,1).voltage,0,1e-16);
// Direct integration of current continuity and transverse momentum, independent of the closed form.
let Ey=0,vy=0;
const dtHall=1e-17,vx=P.hall(.001,.5,-1).v;
for(let i=0;i<100000;i++){
 const slopeField=1e22*P.e*vy/(12*8.8541878188e-12);
 const accel=-P.e*(Ey-vx*.5)/(.25*9.1093837139e-31)-vy/.2e-12;
 Ey+=dtHall*slopeField;vy+=dtHall*accel;
}
near('Hall field at 1 ps V/m',P.hallTransient(.001,.5,-1,1e-12).field,Ey,1e-5);
near('Hall initial voltage',P.hallTransient(.001,.5,-1,0).voltage,0,1e-16);
near('Hall settled voltage',P.hallTransient(.001,.5,-1,20e-12).voltage,P.hall(.001,.5,-1).voltage,1e-15);
near('Brayton ideal',P.cycle(8,1200,1).eta,1-8**(-2/7),1e-14);
for(const r of [2,8,12])for(const hot of [1050,1600])for(const eff of [.85,1]){
 const v=P.cycle(r,hot,eff);assert.ok(v.net>0 && v.eta<1-300/hot);
 near('Heat balance J/kg',v.input-1005*(v.T[3]-300)-v.net,0,1e-8);
}
near('Born orthogonal axes',P.spin(90,20,.4).prob[0],.5,1e-14);
for(const theta of [0,43,90,165,180]){
 const spin=P.spin(theta,20,.4);assert(Math.abs(spin.prob[0]+spin.prob[1]-1)<1e-15);
 assert.deepEqual(P.spin(theta,20,.4,true).prob,[.5,.5]);
}
near('Silver deflection mm (rounded reference)',P.spin(0,20,.4).y*1000,.14727,.000005);
near('Doppler H alpha FWHM nm',P.line(656.2711,10000,0).width,.04682,.0001);
near('Circular analyzer',P.polarization(1,90,63,0).ratio,.5,1e-14);
near('Crossed analyzer',P.polarization(0,0,90,0).ratio,0,1e-14);
for(const dt of [.04,.02]){
 const sim=gas(),N=sim.velocities.length;
 for(let i=0;i<64/dt;i++)sim.step(dt);
 const speeds=sim.velocities.map(v=>Math.hypot(...v));
 near('Mean squared speed',speeds.reduce((a,v)=>a+v*v,0)/N,3,1e-12);
 for(let j=0;j<3;j++)near('Momentum per particle',sim.velocities.reduce((a,v)=>a+v[j],0)/N,0,1e-13);
 near('Equilibrium mean speed (finite sample)',speeds.reduce((a,v)=>a+v,0)/N,Math.sqrt(8/Math.PI),.035);
 near('Equilibrium fourth moment',speeds.reduce((a,v)=>a+v**4,0)/N,15,1.5);
 let cdf=0,error=0;
 for(let x=.01;x<6;x+=.01){
  const z=x-.005;cdf+=.01*Math.sqrt(2/Math.PI)*z*z*Math.exp(-z*z/2);
  error=Math.max(error,Math.abs(cdf-speeds.filter(v=>v<=x).length/N));
 }
 near('Maxwell cumulative distribution max error',error,0,.04);
}
