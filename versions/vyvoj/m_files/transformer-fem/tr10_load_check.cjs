// Run after tr10_load.py, with the same group and resistance, from the project root.
const fs=require('fs'),assert=require('node:assert/strict');
const make=Function(fs.readFileSync('versions/vyvoj/m_files/Web/transformator/naprazdno-scope.js','utf8')+';return transformerRecord')();
const [group,ohm]=process.argv.slice(2),R=+ohm;
const cfg=Object.assign([group.slice(0,-1),group.endsWith('o')?'open':group.at(-1),2],{load:R});
const r=make(cfg,1,0,0,[0,0,0]);r.advance(200);
assert(r.settled());
const y=[];
r.forEach(row=>{
 const {load,secondary,u}=row;
 assert(Math.abs(load.reduce((x,v)=>x+v,0))<1e-8);
 for(let k=0;k<3;k++){
  const j=(k+1)%3;
  if(cfg[1]==='open'&&cfg[2]===k){assert(Math.abs(secondary[k])<1e-7);continue}
  const voltage=cfg[1]==='y'?u[k]-u[j]:u[k];
  assert(Math.abs(voltage-R*(load[k]-load[j])/1000)<1e-6);
 }
 assert(Math.abs(secondary.reduce((s,v,i)=>s+v*u[i]+load[i]**2*R/1000,0))<1e-5);
 y.push([...row.line,...row.i,...secondary,...load,...row.e.map(x=>1000*x)].map(x=>x/1000));
},r.length-240);
const ref=JSON.parse(fs.readFileSync('tmp/tr10-study/load-'+group+'-'+R+'.json','utf8'));
const errors=[];
for(const j of [0,3,6,9,12]){
 let err=0,norm=0;
 ref.forEach((v,k)=>{for(let m=j;m<j+3;m++){err+=(y[k][m]-v[m])**2;norm+=v[m]**2}});
 errors.push(100*Math.sqrt(err/norm));
}
function triplen(a,j){
 return [3,9,15].map(h=>1000*Math.SQRT2/240*Math.hypot(...[Math.cos,Math.sin].map(fn=>a.reduce((s,row,k)=>s+fn(h*k*Math.PI/120)*(row[j]+row[j+1]+row[j+2])/3,0))));
}
const digits=a=>a.map(v=>+v.toFixed(5));
const results={group,R,errors:digits(errors),full:digits(triplen(ref,6)),web:digits(triplen(y,6)),leads:digits(triplen(y,9))};
console.log(JSON.stringify(results));
assert(errors.every(x=>x<2));
assert(results.leads.every(x=>x===0));
