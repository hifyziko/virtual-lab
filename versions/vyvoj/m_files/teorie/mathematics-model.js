const MathematicsLab = (() => {
// Hi!Fyziko: independent reference calculations, no DOM or dependencies.
// Complex representation {re, im}; phasors RMS, exp(+jωt); magnetic model SI.
const z=(re=0,im=0)=>({re,im});
const add=(a,b)=>z(a.re+b.re,a.im+b.im);
const sub=(a,b)=>z(a.re-b.re,a.im-b.im);
const scale=(a,k)=>z(a.re*k,a.im*k);
const mul=(a,b)=>z(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
const conj=a=>z(a.re,-a.im);
const abs=a=>Math.hypot(a.re,a.im);
const arg=a=>abs(a)===0?null:Math.atan2(a.im,a.re);
const polar=(r,p)=>z(r*Math.cos(p),r*Math.sin(p));
function div(a,b){
  if(b.re===0&&b.im===0) throw new RangeError('Zero divisor');
  const s=Math.max(Math.abs(b.re),Math.abs(b.im)),br=b.re/s,bi=b.im/s;
  const d=br*br+bi*bi,ar=a.re/s,ai=a.im/s;
  return z((ar*br+ai*bi)/d,(ai*br-ar*bi)/d);
}
function pow(a,n){
  if(!Number.isSafeInteger(n))throw new RangeError('Integer exponent required');
  if(abs(a)===0&&n<=0)throw new RangeError('Undefined zero power');
  if(n<0)return pow(div(z(1),a),-n);
  let r=z(1),b=a;
  while(n>0){if(n%2)r=mul(r,b);n=Math.floor(n/2);if(n)b=mul(b,b);}
  return r;
}
function roots(a,n){
  if(!Number.isSafeInteger(n)||n<1||n>128)throw new RangeError('Root degree 1–128');
  if(abs(a)===0)return [z()];
  return Array.from({length:n},(_,k)=>polar(abs(a)**(1/n),(arg(a)+2*Math.PI*k)/n));
}
const a=z(-0.5,Math.sqrt(3)/2),a2=conj(a);
const sum=xs=>xs.reduce(add,z());
const centroid=xs=>scale(sum(xs),1/3);
function sequences([A,B,C]){
  return [centroid([A,B,C]),centroid([A,mul(a,B),mul(a2,C)]),centroid([A,mul(a2,B),mul(a,C)])];
}
function phases([u0,u1,u2]){
  return [sum([u0,u1,u2]),sum([u0,mul(a2,u1),mul(a,u2)]),sum([u0,mul(a,u1),mul(a2,u2)])];
}
const centered=xs=>{const c=centroid(xs);return xs.map(x=>sub(x,c));};
function sequenceSets([u0,u1,u2]){
  return [[u0,u0,u0],[u1,mul(a2,u1),mul(a,u1)],[u2,mul(a,u2),mul(a2,u2)]];
}
const instant=(u,omega,t)=>Math.SQRT2*mul(u,polar(1,omega*t)).re;
const field=(i1,i2,omega,t,K=1)=>scale(add(mul(i1,polar(1,omega*t)),mul(conj(i2),polar(1,-omega*t))),K);

// Differentiation/integration reference profiles: x in metres, t in seconds.
function motion(kind,{x0=0,v0=2,acc=1,A=3,omega=1}={}){
  if(kind==='constant')return {x:t=>x0+v0*t,v:t=>v0,acc:t=>0};
  if(kind==='accelerated')return {x:t=>x0+v0*t+acc*t*t/2,v:t=>v0+acc*t,acc:t=>acc};
  if(kind==='sinusoidal')return {x:t=>x0+A*Math.sin(omega*t),v:t=>A*omega*Math.cos(omega*t),acc:t=>-A*omega*omega*Math.sin(omega*t)};
  throw new RangeError('Unknown motion');
}
function secant(f,t,h){if(!Number.isFinite(h)||h===0)throw new RangeError('Nonzero step required');return (f(t+h)-f(t))/h;}
function riemann(f,t1,t2,n,rule='midpoint'){
  if(!Number.isSafeInteger(n)||n<1||n>1000000)throw new RangeError('Invalid partition');
  const offset={left:0,midpoint:.5,right:1}[rule];
  if(offset===undefined)throw new RangeError('Unknown rule');
  const dt=(t2-t1)/n;let total=0;
  for(let k=0;k<n;k++)total+=f(t1+(k+offset)*dt)*dt;
  return total;
}
// Exact travelled distance from monotone pieces of the known motion profiles.
function distance(kind,t1,t2,params={}){
  const lo=Math.min(t1,t2),hi=Math.max(t1,t2),m=motion(kind,params),cuts=[lo,hi];
  const {v0=2,acc=1,omega=1}=params;
  if(kind==='accelerated'&&acc!==0){const t=-v0/acc;if(lo<t&&t<hi)cuts.push(t);}
  if(kind==='sinusoidal'&&omega!==0){const w=Math.abs(omega);for(let k=Math.ceil((w*lo-Math.PI/2)/Math.PI);;k++){const t=(Math.PI/2+k*Math.PI)/w;if(t>=hi)break;if(t>lo)cuts.push(t);}}
  cuts.sort((a,b)=>a-b);let total=0;for(let i=1;i<cuts.length;i++)total+=Math.abs(m.x(cuts[i])-m.x(cuts[i-1]));return total;
}

// Quasistatic magnetic circuit: g = total series air-gap length in metres.
const defaults=Object.freeze({N:300,lc:.30,S:4e-4,mu0:4*Math.PI*1e-7,mur:2000,Bs:1.6,Hs:600});
function magnetic(I,g,mode='linear',p=defaults){
  const {N,lc,mu0,mur,Bs,Hs}=p;
  if(!Number.isFinite(I)||!Number.isFinite(g)||g<=0||![N,lc,mu0,mur,Bs,Hs].every(v=>Number.isFinite(v)&&v>0))throw new RangeError('Invalid magnetic parameters');
  if(mode==='linear'){
    const D=g+lc/mur,SI=mu0*N/D,B=SI*I,Sg=-B/D,H=B/(mu0*mur);
    return {B,H,SI,Sg,residual:lc*H+g*B/mu0-N*I};
  }
  if(mode!=='nonlinear')throw new RangeError('Unknown material model');
  const b=h=>mu0*h+Bs*Math.tanh(h/Hs),target=N*Math.abs(I);
  let lo=0,hi=target/lc;
  for(let k=0;k<80;k++){const m=(lo+hi)/2;if(lc*m+g*b(m)/mu0<target)lo=m;else hi=m;}
  const H=Math.sign(I)*(lo+hi)/2,B=b(H),q=Math.tanh(H/Hs),bp=mu0+Bs/Hs*(1-q*q),D=lc+g*bp/mu0;
  return {B,H,SI:N*bp/D,Sg:-(B/mu0)*bp/D,residual:lc*H+g*B/mu0-N*I};
}
function differential(I,g,dI,dg,mode='linear',p=defaults){
  const base=magnetic(I,g,mode,p),end=magnetic(I+dI,g+dg,mode,p);
  const current=base.SI*dI,gap=base.Sg*dg,linear=current+gap,exact=end.B-base.B;
  return {base,end,current,gap,linear,exact,residual:exact-linear};
}
function induced(I,g,dIdt,dgdt,mode='linear',p=defaults){
  const {SI,Sg}=magnetic(I,g,mode,p),current=-p.N*p.S*SI*dIdt,gap=-p.N*p.S*Sg*dgdt;
  return {current,gap,total:current+gap};
}
return {z,add,sub,scale,mul,conj,abs,arg,polar,div,pow,roots,a,a2,centroid,sequences,phases,centered,sequenceSets,instant,field,motion,secant,riemann,distance,defaults,magnetic,differential,induced};
})();
if(typeof module==='object') module.exports=MathematicsLab;

