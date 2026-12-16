'use strict';
// SM13. Stejná metoda konečných objemů jako build-transient-fields.cjs.
// Šestipólový model v souřadnicích rotoru. Rozměry jsou relativní.
const fs=require('node:fs'),path=require('node:path');
const solve=require('../magnetic-field/linear-solver.cjs');
const N=161,R=224,h=2*R/(N-1),size=N*N;
const geometry={hub:77,stem:21,shoulder:120,shoe:46,radius:147,coil:{inner:81,outer:116,side:23,width:16}};
const g=geometry;
const nu=new Float64Array(size),sources=Array.from({length:3},()=>new Float64Array(size));
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const k=j*N+i,x=-R+i*h,y=-R+j*h,r=Math.hypot(x,y),theta=Math.atan2(y,x);
 const pole=Math.round(theta*3/Math.PI),sign=pole%2?-1:1;
 const a=theta-pole*Math.PI/3,u=r*Math.cos(a),v=r*Math.sin(a);
 const iron=r<g.hub||(u<=g.shoulder&&Math.abs(v)<g.stem)||(u>g.shoulder&&r<g.radius&&Math.abs(v)<g.shoe);
 nu[k]=((r>160&&r<211)||iron)?1/350:1;
 if(r>153&&r<160){sources[0][k]=Math.sin(3*theta);sources[1][k]=-Math.cos(3*theta)}
 const coil=g.coil;
 if(u>=coil.inner&&u<=coil.outer&&Math.abs(v)>coil.side&&Math.abs(v)<coil.side+coil.width)
  sources[2][k]=sign*Math.sign(v);
}
// Na kartézské síti se počet bodů v šikmých pólech nepatrně liší.
// Projekce na antisymetrii jedné pólové rozteče odstraní tuto chybu
// z obou polí ještě před vynucením nulového přírůstku spřaženého toku.
function sixPoles(data){
 const c=(N-1)/2;
 function sample(x,y){
  const u=c+x,v=c+y,i=Math.floor(u),j=Math.floor(v),m=u-i,n=v-j,k=j*N+i;
  if(i<0||j<0||i>=N-1||j>=N-1)return 0;
  return (1-n)*((1-m)*data[k]+m*data[k+1])+n*((1-m)*data[k+N]+m*data[k+N+1]);
 }
 const t=Math.sqrt(3)/2;
 return data.map((z,k)=>{
  const x=k%N-c,y=Math.floor(k/N)-c;
  if(Math.hypot(x,y)>=c)return 0;
  return (z-sample(x/2-y*t,y/2+x*t)-sample(x/2+y*t,y/2-x*t))/3;
 });
}
const {fields:raw,stats}=solve({N,h,nu,rhs:sources.map(s=>s.slice())});
const fields=raw.map(sixPoles);

const dot=(i,v)=>sources[i].reduce((sum,x,k)=>sum+x*v[k]*h*h,0);
const L=sources.map((_,i)=>raw.map(v=>dot(i,v)));
for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)
 if(Math.abs(L[i][j]-L[j][i])>1e-6*Math.sqrt(L[i][i]*L[j][j]))throw Error('Reciprocita');
// Jediný uzavřený rotorový obvod je budicí vinutí. Jeho změnový tok
// je v rázové aproximaci nulový, tedy Lbb ib + Lbs is = 0.
function response(axis){
 if(!(L[2][2]>0))throw Error('Indukčnost budicího vinutí');
 const ib=-dot(2,fields[axis])/dot(2,fields[2]);
 const field=fields[axis].map((v,k)=>v+ib*fields[2][k]);
 if(Math.abs(dot(2,field))>1e-6*L[axis][axis])throw Error('Tok rotoru');
 return field;
}
const axes=[response(0),response(1)],effective=axes.map((a,i)=>dot(i,a));
console.log({stats,effective,ratio:effective[0]/effective[1]});
if(!(effective[1]>effective[0]&&effective[0]>0))throw Error('Ověř pořadí os');
const peak=Math.max(...axes.flatMap(a=>Array.from(a,Math.abs)));
const data={N,R,geometry,effective,fields:axes.map(a=>Array.from(a,v=>Math.round(32767*v/peak)))};
fs.writeFileSync(path.join(__dirname,'mereni-field-basis.js'),'window.GeneratorFields='+JSON.stringify(data)+';\n');
