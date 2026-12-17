'use strict';
// DC22. Lineární model v souřadnicích rotoru, shodná síť a řešič jako u SM13.
// Samostatné přepočítání při změně geometrie, mimo sestavení webu.
const fs=require('node:fs'),path=require('node:path');
const solve=require('../magnetic-field/linear-solver.cjs');
const N=161,R=224,h=2*R/(N-1);
const geometry={pairs:2,inner:124,outer:140,halfArc:35,slots:24,coilSpan:5};
const nu=new Float64Array(N*N),rhs=[new Float64Array(N*N),new Float64Array(N*N)];
const {inner,outer,pairs,halfArc}=geometry;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const k=j*N+i,x=-R+i*h,y=-R+j*h,r=Math.hypot(x,y),t=Math.atan2(y,x);
 const pole=Math.round(t*pairs/Math.PI),a=t-pole*Math.PI/pairs;
 const edge=Math.abs(a)-halfArc*Math.PI/180;
 const magnet=r>=inner&&r<=outer;
 nu[k]=r<inner||r>160&&r<211?1/350:magnet&&edge<=0?1/1.05:1;
 // Radiální magnetizace. Na obou bocích magnetu tečou opačné vázané proudy.
 if(magnet)rhs[0][k]=(pole%2?-1:1)*Math.sign(a)*Math.max(0,1-Math.abs(r*edge)/h)/h;
 // První harmonická proudové vrstvy pro brzdný moment při kladných otáčkách.
 if(r>153&&r<160)rhs[1][k]=Math.cos(pairs*t);
}
const {fields,stats}=solve({N,h,nu,rhs});
const normalized=fields.map(f=>{
 let max=0;
 for(const v of f)max=Math.max(max,Math.abs(v));
 return Array.from(f,v=>Math.round(v/max*10000));
});
const data={N,R,geometry,fields:normalized};
fs.writeFileSync(path.join(__dirname,'mereni-field-basis.js'),'window.PmsmBenchFields='+JSON.stringify(data)+';\n');
console.log(stats);
