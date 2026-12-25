// Reproduce tr10_fem.py mesh(6) and project onto tr10_campaign.py train basis.
const fs=require('fs'),dir='tmp/tr10-study/',buf=fs.readFileSync(dir+'basis.npy');
const n=18,cols=Array.from({length:n},(_,i)=>i),centres=[-70,0,70];
function axis(knots,limit){
 const b=[...new Set(knots)].sort((a,b)=>a-b),a=[];
 for(let i=1;i<b.length;i++){
  const d=b[i]-b[i-1],s=Math.ceil(d/6);
  for(let j=0;j<s;j++)a.push(b[i-1]+j*d/s);
 }
 const end=b.at(-1),extra=Array.from({length:9},(_,i)=>end+6*((limit-end)/6)**(i/8));
 return [...extra.map(x=>-x).reverse(),...a,end,...extra];
}
const x=axis(centres.flatMap(c=>[-1,1].flatMap(s=>[10,14,20,23,29].map(w=>c+s*w))),240),y=axis([-60,-40,-32,0,32,40,60],200);
const rows=[],C=Array.from({length:6},()=>cols.map(()=>0)),K=cols.map(()=>cols.map(()=>0));
const a=y.map((_,j)=>x.map((_,i)=>cols.map(k=>i*j&&i<x.length-1&&j<y.length-1?buf.readDoubleLE(128+8*(96*((j-1)*(x.length-2)+i-1)+k)):0)));
for(let j=0;j<y.length-1;j++)for(let i=0;i<x.length-1;i++){
 const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
 if((i+j)%2===1)p.push(p.shift());
 for(const z of [[p[0],p[1],p[2]],[p[0],p[2],p[3]]]){
  const X=z.map(([i])=>x[i]),Y=z.map(([,j])=>y[j]),v=z.map(([i,j])=>a[j][i]);
  const cx=X.reduce((a,b)=>a+b)/3,cy=Y.reduce((a,b)=>a+b)/3,w=(x[i+1]-x[i])*(y[j+1]-y[j])*5e-7;
  const core=Math.abs(cx)<80&&Math.abs(cy)<60&&(Math.abs(cy)>40||Math.abs(cx)<10||Math.abs(cx)>60);
  const grad=t=>cols.map(k=>v.reduce((s,u,r)=>s+u[k]*(t[(r+2)%3]-t[(r+1)%3]),0)*.001/(2*w));
  const gx=grad(X),gy=grad(Y);
  if(core)rows.push([w,...gx,...gy]);
  for(let k=0;k<n;k++)for(let l=0;l<n;l++)K[k][l]+=w*(gx[k]*gx[l]+gy[k]*gy[l])/(4e-7*Math.PI*(core?2000:1));
  C.forEach((c,m)=>{
   const rel=cx-centres[m%3];
   if(Math.abs(cy)<32&&Math.abs(Math.abs(rel)-(m<3?17:26))<3)
    for(let k=0;k<n;k++)c[k]-=Math.sign(rel)*(m<3?200:100)*w*(v[0][k]+v[1][k]+v[2][k])/(3*.006*.064);
  });
 }
}
const err=Math.max(...K.flatMap((r,i)=>r.map((v,j)=>Math.abs(v-Number(i===j)))));
console.log(n,rows.length,err,C[0].slice(0,6));
if(err>1e-6||rows.length!==896)throw Error('Energy metric mismatch');

const file='versions/vyvoj/m_files/Web/transformator/naprazdno-scope.js';
const source=fs.readFileSync(file,'utf8'),core=Function(source+';return femCore')();
const model={C,rows},samples=[];

for(const [g,deg,vol,mask] of [['Yy',0,1,7],['YNd',120,1.1,7],['Dy',30,1,7],['Dd',0,1,7],['YNy',0,1,1],['Yd',90,1,3],['YNy',70,1.24,7],['Yy',55,.9,7],['YNy',60,1.5,1],['YNy',37,1,3]]){
 let m=core([g.slice(0,-1),g.at(-1)],0,model);
 for(let k=0;k<80;k++){
 const u=[0,1,2].map(j=>vol*101.78*Math.sin(deg*Math.PI/180+(k+.5)*Math.PI/40-j*2*Math.PI/3));
 m.advance(1/4000,g[0]==='D'?u.map((x,j)=>(x-u[(j+1)%3])/Math.sqrt(3)):u,mask);
 if(k%2===1)samples.push(m.memory.slice());
 }
}
{
const cols=model.rows.map((row,i)=>{
 const res=new Float64Array(samples.length*n+1);res[0]=row[0]*100;
 let k=1;
 for(const a of samples){
 const j=6*i,x=a[j],y=a[j+1],s=180*((x*x+y*y)/2.25)**6;
 const h=s*x+22*a[j+2]+16*a[j+4],l=s*y+22*a[j+3]+16*a[j+5];
 for(let d=0;d<n;d++)res[k++]=row[0]*(h*row[d+1]+l*row[d+n+1]);
 }
 return res;
});
const size=cols[0].length,target=new Float64Array(size);
for(const c of cols)for(let k=0;k<size;k++)target[k]+=c[k];
for(let i=1;i<size;i+=n){
 const g=1/Math.max(.04,Math.hypot(...target.slice(i,i+n)));
 for(let j=i;j<i+n;j++){target[j]*=g;for(const c of cols)c[j]*=g}
}
const dot=(x,y)=>{let s=0;for(let i=0;i<size;i++)s+=x[i]*y[i];return s};
const norm=cols.map(c=>Math.sqrt(dot(c,c))),active=[],res=target.slice(),corr=cols.map(c=>dot(c,target)),G=new Map();
for(let it=0;it<240;it++){
 let best=0,index=-1;
 cols.forEach((c,i)=>{const v=dot(c,res)/norm[i];if(v>best&&!active.includes(i)){best=v;index=i}});
 active.push(index);
 G.set(index,cols.map(c=>dot(c,cols[index])));
 let weights;
 while(true){
 const a=active.map(i=>[...active.map(j=>G.get(i)[j]),corr[i]]);
 const l=a.length;
 for(let k=0;k<l;k++){
 const d=a[k][k];for(let j=k;j<=l;j++)a[k][j]/=d;
 for(let i=0;i<l;i++)if(i!==k){const s=a[i][k];for(let j=k;j<=l;j++)a[i][j]-=s*a[k][j]}
 }
 weights=a.map(r=>r[l]);
 const min=Math.min(...weights);
 if(min>0)break;
 active.splice(weights.indexOf(min),1);
 }
 res.set(target);
 active.forEach((i,j)=>{const c=cols[i];for(let k=0;k<size;k++)res[k]-=weights[j]*c[k]});

 if(active.length===144){
  const reduced={C,rows:active.map((i,j)=>[model.rows[i][0]*weights[j],...model.rows[i].slice(1)])};
  const line='const femProjection='+JSON.stringify(reduced)+';';
  if(!source.includes('const femProjection='))throw Error('Missing projection');
  if(process.argv.includes('--write'))fs.writeFileSync(file,source.replace(/const femProjection=.*;/,line));
  else if(!source.includes(line))throw Error('Projection differs. Inspect the basis before regenerating with --write.');
  console.log('TR10 POD 18 modes, 144 integration sites. Training residual',Math.sqrt(dot(res,res)/dot(target,target)));
  break;
 }
}
if(active.length!==144)throw Error('Cubature did not converge');
}
