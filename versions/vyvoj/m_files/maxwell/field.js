/* Axial section of an equivalent bound surface current. SI in BiotSavart;
   display coordinates in cm. Use rotation symmetry about the y axis. */
(function(root){
 'use strict';
 const BS=typeof module==='object'?require('../em-core/biot-savart.js'):root.BiotSavart;
 const tau=2*Math.PI, turns=24, radius=1.35, length=6, segments=48, amp=42;
 const wires=[];
 for(let i=0;i<turns;i++){
   const point=j=>[radius*.01*Math.cos(j*tau/segments),.01*length*((i+.5)/turns-.5),-radius*.01*Math.sin(j*tau/segments)];
   for(let j=0;j<segments;j++)wires.push(BS.prepare(point(j),point(j+1),.00125));
 }
 function direct(r,y){
   const b=BS.field(wires,[r*.01,y*.01,0],amp);
   return [b[0],b[1]];
 }
 const w=91,h=141,grid=new Float64Array(2*w*h);
 let rows=0;
 function prepare(end=h){
   for(;rows<Math.min(end,h);rows++)for(let i=0;i<w;i++){
     const [a,b]=direct(i/10,rows/10),k=2*(rows*w+i);
     grid[k]=a;grid[k+1]=b;
   }
   return rows/h;
 }
 function field(r,y){
   if(rows!==h)prepare();
   const a=Math.abs(r)*10,b=Math.abs(y)*10;
   if(a>w-1||b>h-1)return direct(r,y);
   const i=Math.min(w-2,Math.floor(a)),j=Math.min(h-2,Math.floor(b)),u=a-i,v=b-j;
   const mix=k=>grid[k]*(1-u)+grid[k+2]*u;
   const sample=k=>mix(k)*(1-v)+mix(k+2*w)*v;
   const k=2*(j*w+i);
   return [Math.sign(r*y)*sample(k),sample(k+1)];
 }
 // Disk flux in µWb. Midpoint integration of the normal component.
 function disk(r,y){
   const n=96,dr=r/n;
   let sum=0;
   for(let i=0;i<n;i++){
     const rho=(i+.5)*dr;
     sum+=rho*field(rho,y)[1];
   }
   return tau*100*dr*sum;
 }
 function oscillation(t,r,f,sign,lift=0){
   const y=6.9-lift+3.1*Math.cos(t),v=-3.1*tau*f*Math.sin(t);
   // dPhi/dy = -2πr Br(r,y). y is the magnet height above the loop.
   return {y,flux:sign*disk(r,y),voltage:sign*100*tau*r*field(r,y)[0]*v};
 }
 function streamline(r){
   let y=0;
   const half=[];
   for(let j=0;j<600;j++){
     half.push([r,y]);
     const [a,b]=field(r,y),d=.026/Math.hypot(a,b);
     const [u,v]=field(r-a*d,y-b*d),step=.052/Math.hypot(u,v);
     if(y-v*step<=0&&j>10){half.push([r-u*y/v,0]);break}
     r-=u*step;y-=v*step;
   }
   return half.slice().reverse().concat(half.slice(1).map(([x,y])=>[x,-y]));
 }
 // Quasistatic capacitor. Approximate each conducting plate with coaxial
 // rings of charge. Fit the surface potential, never FEM samples.
 const plateRadius=.0345,gap=.0246,R=plateRadius*100,half=1.35;
 const cosines=Array.from({length:96},(_,i)=>Math.cos((i+.5)*Math.PI/96));
 const radii=Array.from({length:24},(_,j)=>R*(j+.5)/24);
 function potential(r,a,z){
  let sum=0;
  for(const u of cosines)sum+=1/Math.sqrt(z*z+(r-a)**2+2*r*a*(1-u));
  return sum/cosines.length;
 }
 function weights(){
  const m=radii.map(r=>[...radii.map(a=>potential(r,a,.12)-potential(r,a,2*half-.12)),1]);
  for(let j=0;j<m.length;j++){
   const d=m[j][j];
   for(let k=j;k<=m.length;k++)m[j][k]/=d;
   for(let i=0;i<m.length;i++)if(i!==j){
    const t=m[i][j];for(let k=j;k<=m.length;k++)m[i][k]-=t*m[j][k]
   }
  }
  return m.map(row=>row.at(-1))
 }
 const q=weights(),charge=q.reduce((a,b)=>a+b,0);
 // E in V/m, for U = V(lower)-V(upper), coordinates in cm.
 function electric(r,z,U=1){
  let x=0,y=0;
  for(let j=0;j<q.length;j++){
   const a=radii[j];
   for(const u of cosines){
    const d=(r-a)**2+2*r*a*(1-u),b=z+half,t=z-half;
    const f=d+b*b,g=d+t*t;
    const p=q[j]/(f*Math.sqrt(f)),n=q[j]/(g*Math.sqrt(g));
    x+=(r-a*u)*(p-n);y+=b*p-t*n
   }
  }
  const scale=50*U/cosines.length;
  return [x*scale,y*scale]
 }
 // Oriented solid angle of the integration disk, averaged around each ring.
 // Combine with conduction before evaluating the limiting plane at a plate.
 function fraction(r,z){
  let sum=0;
  for(let j=0;j<q.length;j++){
   const a=radii[j];
   for(const u of cosines){
    const d=Math.sqrt((r-a)**2+2*r*a*(1-u)+z*z);
    sum+=q[j]*r*(r-a*u)/(d*(d+Math.abs(z)))
   }
  }
  return Math.sign(z)*sum/(2*charge*cosines.length)
 }
 // Fraction of the total linked current. Its contours in the axial section
 // are field lines. Keep the untruncated solution for numerical comparisons.
 function linked(r,z){
  const shift=Math.abs(z)<half?0:Math.abs(z)===half ? .5 : 1;
  return shift+fraction(r,z+half)-fraction(r,z-half);
 }
 const seeds=[.85,2.05,3.15,3.85,4.55,5.55,6.5];
 const edge=seeds.at(-1),visibleFlux=linked(edge,0);
 function circuit(current,r,cap,bend,z=2.7,visible=false){
  const conduction=cap&&(Math.abs(z)<half||bend)?0:current;
  const f=cap?linked(r,z):1;
  const share=visible?Math.min(1,Math.max(0,f/visibleFlux)):f;
  const circulation=current*share,displacement=circulation-conduction;
  const Ht=circulation/(tau*r*.01);
  return {conduction,displacement,circulation,Ht,H:Math.abs(Ht)};
 }
 function capacitorField(r,z,U){
  return linked(Math.abs(r),z)>visibleFlux+1e-10?[0,0]:electric(r,z,U);
 }
 function electricLine(r){
  const upper=[[r,0]];
  let z=0;
  for(let j=0;j<240;j++){
   const [a,b]=electric(r,z),mid=.0225/Math.hypot(a,b);
   const [x,y]=electric(r+mid*a,z+mid*b),step=.045/Math.hypot(x,y);
   r+=x*step;z+=y*step;
   upper.push([r,z]);
   if(r<=R&&z>=gap*50&&z<=half+.12)break
  }
  return upper.slice(1).reverse().map(([r,z])=>[r,-z]).concat(upper)
 }
 // Quasistatic on-axis field; receiver assumed small. Open-circuit voltage only.
 function couplingDemo(gapMm,ac=true){
  const z=gapMm/1000,R=.055,a=.010,Ntx=10,Nrx=20,omega=tau*85000;
  const B=2*Math.PI*1e-7*Ntx*R*R/Math.pow(R*R+z*z,1.5);
  return {B,voltage:ac?Nrx*omega*Math.PI*a*a*B:0};
 }
 // Phase is shared by the schematic field, current and receiver's voltage.
 function couplingSample(demo,ac,phase){
  if(!ac)return {i:1,b:demo.B,u:0};
  const s=Math.sin(phase),c=Math.cos(phase);
  return {i:s,b:demo.B*s,u:-demo.voltage*c};
 }
 // Normalize the ring field by the total free charge (coordinates in cm).
 function curlH(r,z,current){
   return current*electric(r,z)[1]*200/(4*Math.PI*charge);
 }
 // Axial component at the loop centre, positive along the flux normal.
 function curlE(y,speed,sign){
   const step=.001;
   return -sign*speed*(field(0,y+step)[1]-field(0,y-step)[1])/(2*step);
 }
 // Components in an axial section. Positions in cm, velocity in cm/s.
 function rotationE(x,y,speed,sign){
  const step=.05,plus=field(x,y+step),minus=field(x,y-step);
  return plus.map((b,k)=>sign*speed*(b-minus[k])/(2*step));
 }
 function rotationH(x,y,current,cap,visible=false){
  const wire=Math.abs(x)<=.21, plate=Math.abs(Math.abs(y)-1.35);
  if(cap&&((plate<=.12&&Math.abs(x)<=plateRadius*100)||(plate<=.4&&Math.abs(x)<.66)))return null;
  if(wire&&(!cap||Math.abs(y)>1.35))return null;
  if(!cap)return [0,0];
  if(visible&&linked(Math.abs(x),y)>visibleFlux+1e-10)return [0,0];
  const [r,z]=electric(Math.abs(x),y),scale=current*200/(4*Math.PI*charge*(visible?visibleFlux:1));
  return [Math.sign(x)*r*scale,z*scale];
 }
 const api={seeds,visibleFlux,capacitorField,rotationE,rotationH,curlE,curlH,couplingSample,couplingDemo,electric,electricLine,plateRadius,gap,circuit,prepare,direct,field,disk,oscillation,streamline,radius,length,turns,amp,h};
 if(typeof module==='object')module.exports=api;else root.MaxwellField=api;
})(globalThis);

