/* Výuková aproximace pro symetrický třífázový stroj Y/Y; nejde o naměřená data. */
'use strict';
const MotorBench=(()=>{
 const un=400, ratedI=10, ns=1500,k=1.8,r1=.82,r2=.39,root3=Math.sqrt(3),x1=2.8,x2=1.25;
 // Monotónní saturační magnetizace: tečna se nemění skokově.
 const e=i=>68*(.54*i+.46*4*Math.atan(i/4));
 const solve=(f,target,lo=0,hi=100)=>{for(let n=0;n<55;n++){const m=(lo+hi)/2;if(f(m)<target)lo=m;else hi=m}return (lo+hi)/2};
 function noLoad(u){
  const u2=(u/un)**2, iron=142*u2,mech=88,q=u*(.0085+.0045*u2), loss=iron+mech;
  // Výpočet činné složky se společnou bilancí P = PFe + Pm + 3 R1 I².
  const a=3*r1,b=root3*u,c=loss+a*q*q,disc=b*b-4*a*c,w=disc>=0?2*c/(b+Math.sqrt(disc)):0;
  const i=Math.hypot(w,q),cu=a*i*i,p=loss+cu,slip=.0028/u2;
  return {u,i,p,cos:p/(root3*u*i),n:Math.max(0,ns*(1-slip)),slip,cu,iron,mech,allowed:slip<=.01};
 }
 function locked(u){
  const r=r1+k*k*r2,extra=.14,x=i=>6.3-1.6*i*i/(i*i+95);
  const i=u>0?solve(i=>root3*i*Math.hypot(r+extra,x(i)),u):0;
  const cu=3*r*i*i,add=3*extra*i*i,p=cu+add;
  return {u,i,i2:k*i,p,cos:u>0?p/(root3*u*i):null,n:0,slip:1,cu,add,allowed:i<=1.5*ratedI+1e-8};
 }
 function fromCurrent(side,i){
  const rotor=side==='rotor',ei=rotor?e(i/k)/k:e(i),r=rotor?r2:r1,x=rotor?x2:x1;
  const u=root3*Math.hypot(ei+x*i,r*i),ind=root3*(rotor?e(i/k):e(i)/k);
  return {u,i,ind,n:0,slip:1,side,allowed:true};
 }
 function ratio(side,u){return fromCurrent(side,u>0?solve(i=>fromCurrent(side,i).u,u):0)}
 const lerp=(a,b,t)=>a+(b-a)*t;
 function evaluate(a,b){
  const s=a.slice().sort((x,y)=>x.u-y.u);
  let u0=null;
  for(let n=1;n<s.length;n++)if(s[n-1].u<=un&&s[n].u>=un&&s[n-1].u!==s[n].u){
    const l=s[n-1],r=s[n],t=(un-l.u)/(r.u-l.u);
    u0={u:un,i:lerp(l.i,r.i,t),ind:lerp(l.ind,r.ind,t)};break;
  }
  u0=s.find(x=>Math.abs(x.u-un)<1e-8)||u0;
  if(!u0||u0.i<=0)return null;
  const slope=u0.ind/u0.i,h=b.filter(x=>x.i>0).slice().sort((a,b)=>a.i-b.i);let match=null;
  for(let n=1;n<h.length;n++){
   const l=h[n-1],r=h[n],a=l.ind-slope*l.i,b=r.ind-slope*r.i;
   if(a*b<=0&&a!==b){const t=a/(a-b);match={i:lerp(l.i,r.i,t),u:lerp(l.u,r.u,t),ind:lerp(l.ind,r.ind,t)};break}
  }
  if(!match)return null;
  return {s:u0,r:match,slope,k:match.ind/u0.ind,sigma:1-u0.ind*match.ind/(u0.u*match.u)};
 }
 function aron(u,i,cos){
  if(!Number.isFinite(cos))return null;const p=Math.acos(Math.max(-1,Math.min(1,cos)));
  return [u*i*Math.cos(p+Math.PI/6),u*i*Math.cos(p-Math.PI/6)];
 }
 function intercept(rows){
  const a=rows.filter(x=>x.allowed);if(a.length<2)return null;
  const xy=a.map(({u,p,cu})=>[u*u,p-cu]),mx=xy.reduce((s,v)=>s+v[0],0)/a.length,my=xy.reduce((s,v)=>s+v[1],0)/a.length;
  const xx=xy.reduce((s,[x])=>s+(x-mx)**2,0),m=xy.reduce((s,[x,y])=>s+(x-mx)*(y-my),0)/xx;
  return xx?{m,b:my-m*mx}:null;
 }
 // Constrained least squares, with a nondecreasing Bernstein control polygon.
 function labFit(points,d=4){
  const lo=Math.min(...points.map(p=>p[0])),hi=Math.max(...points.map(p=>p[0])),max=Math.max(...points.map(p=>p[1]));
  if(!(points.length>d&&hi>lo&&max>0))return [];
  const bin=[1];for(let j=1;j<=d;j++)bin[j]=bin[j-1]*(d-j+1)/j;
  const basis=t=>bin.map((a,j)=>a*t**j*(1-t)**(d-j));
  const arr=points.map(([x,y])=>[basis((x-lo)/(hi-lo)),y/max]);
  const dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0);
  function ordered(a){
   const pools=[];
   for(const v of a){
    pools.push({sum:v,n:1});
    while(pools.length>1){
     const b=pools.at(-1),a=pools.at(-2);
     if(a.sum/a.n<=b.sum/b.n)break;
     pools.pop();a.sum+=b.sum;a.n+=b.n;
    }
   }
   return pools.flatMap(({sum,n})=>Array(n).fill(Math.max(0,sum/n)));
  }
  let u=bin.map((_,j)=>j/d),v=u,alpha=1;
  for(let n=0;n<800;n++){
   const residuals=arr.map(([b,y])=>dot(b,v)-y);
   const grad=bin.map((_,j)=>arr.reduce((s,[b],i)=>s+b[j]*residuals[i],0)/arr.length);
   const next=ordered(v.map((a,j)=>a-grad[j])),beta=(1+Math.sqrt(1+4*alpha*alpha))/2;
   v=next.map((a,j)=>a+(alpha-1)/beta*(a-u[j]));u=next;alpha=beta;
  }
  return Array.from({length:161},(_,j)=>[j===160?hi:lo+(hi-lo)*j/160,dot(u,basis(j/160))*max]);
 }
 // Illustrative shaft dynamics. Only the steady-state model supplies readings.
 function rotorMotion(){
  const losses=speed=>.70+.30*speed**2;
  const rotorR=5.1,rotorX=rotorR/.19;
  // Real and negative imaginary parts of the admittance of R′₂/s + jX.
  const rotor=slip=>{
   const z=slip*rotorX,d=rotorR**2+z**2;
   return {g:slip*rotorR/d,b:slip*z/d};
  };
  let speed=0,turn=0,last=null,u=0,g0=0,b0=0,dragScale=rotor(.0028).g/losses(.9972),free=true;
  const torque=slip=>(u/un)**2*rotor(slip).g;
  return {
   setSupply(voltage,unlocked){
    if(u===voltage&&free===unlocked)return;
    u=voltage;
    free=unlocked;
    if(!free){speed=0;turn=0;}
    const refU=Math.max(un*Math.sqrt(.0028/.01),u);
    const ref=noLoad(refU),refRotor=rotor(ref.slip);
    const real=ref.p/(root3*refU),reactive=Math.sqrt(Math.max(0,ref.i**2-real**2));
    g0=real*root3/refU-refRotor.g;b0=reactive*root3/refU-refRotor.b;
    // Match the small-slip equilibrium. Below it use the limiting loss scale and shunt admittance.
    dragScale=(refU/un)**2*refRotor.g/losses(1-ref.slip);
   },
   step(now,timeScale=1){
    const dt=last===null?0:timeScale*Math.min(.25,Math.max(0,now-last)/1000);
    last=Math.max(last??now,now);
    if(free&&dt){
     const count=Math.ceil(dt/.005);
     for(let i=0;i<count;i++){
      const acceleratingTorque=torque(1-speed)/dragScale-losses(speed);
      speed=Math.max(0,Math.min(1,speed+.065*acceleratingTorque*dt/count));
     }
    }
    const rpm=speed*ns;
    // Slow the view so the direction of the marked shaft stays legible at frame rate.
    turn=(turn+2*Math.PI*.12*rpm/60*Math.min(dt,1/30))%(2*Math.PI);
    const y=rotor(1-speed);
    const active=g0+y.g,reactive=b0+y.b,admittance=Math.hypot(active,reactive);
    return {rpm,turn,live:{u,n:rpm,i:u/root3*admittance,p:u*u*active,cos:admittance?active/admittance:0}};
   },
   moving(){return free&&(speed>0||torque(1)>dragScale*losses(0))}
  };
 }
 function lowVoltageSweep(){
  const rotor=rotorMotion(),points=[];
  let time=0;
  rotor.setSupply(un,true);
  while(time<8000)rotor.step(time+=20);
  // Follow the running branch with a slow 0.5 V/s ramp. Keep acquisition order through the turn.
  for(let u=115;u>=50;u-=.25){
   rotor.setSupply(u,true);
   let state;
   for(let j=0;j<25;j++)state=rotor.step(time+=20);
   if(u<=100)points.push([state.live.i,u]);
  }
  return points;
 }
 return {labFit,rotorMotion,lowVoltageSweep,un,ratedI,ns,k,r1,r2,noLoad,locked,ratio,fromCurrent,evaluate,aron,intercept,lockMax:Math.floor(solve(u=>locked(u).i,1.5*ratedI,0,500))};
})();
if(typeof module!=='undefined')module.exports=MotorBench;
