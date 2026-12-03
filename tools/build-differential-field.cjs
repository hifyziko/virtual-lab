/* Rebuild the 2-D magnetostatic flux-function samples embedded in the lesson.
   Linear triangular elements, Az=0 on the distant air boundary. Dimensions
   below use sketch units (0.25 mm/unit), except the specified gap in mm. */
const fs = require('node:fs');
const path = require('node:path');
const page = path.join(__dirname, '../versions/vyvoj/m_files/teorie/diferencial.html');
function axis(breaks, step) {
  const values = [];
  for (let k=1;k<breaks.length;k++) {
    const a=breaks[k-1], b=breaks[k];
    const far=a<0 || b>850;
    const count=Math.ceil((b-a)/(far?45:step));
    for(let i=0;i<count;i++) values.push(a+(b-a)*i/count);
  }
  return [...values,breaks.at(-1)];
}
const xs=axis([-600,0,173,277,328,470,518,622,820,1420],7);
const upper=axis([-600,0,42,64,65,143,144,166,273],6);
const lower=axis([0,52,200,810],7);
const nx=xs.length;
function solve(g) {
  const thickness=g*2; // each physical gap is g/2 mm
  const ys=[...upper,273+thickness/2,...lower.map(y=>273+thickness+y)];
  const size=nx*ys.length;
  const array=()=>new Float64Array(size);
  const diag=array(), east=array(),south=array(),rhs=array(),potential=array();
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<nx-1;i++){
    const dx=xs[i+1]-xs[i],dy=ys[j+1]-ys[j],x=xs[i]+dx/2,y=ys[j]+dy/2;
    const outer=x>173 && x<622 && y>=65 && y<273;
    const round=Math.hypot(Math.max(217-x,0,x-578),Math.max(109-y,0))<=44;
    const core=outer && round && (y<143 || x<277 || x>518);
    const plate=x>173 && x<622 && y>=273+thickness && y<325+thickness;
    const reluctivity=1/(core||plate?2000:1);
    const h=reluctivity*dy/(2*dx), v=reluctivity*dx/(2*dy),k=j*nx+i;
    east[k]+=h;east[k+nx]+=h;south[k]+=v;south[k+1]+=v;
    const current=x>328 && x<470 ? (y>42&&y<64?1:y>144&&y<166?-1:0):0;
    for(const node of [k,k+1,k+nx,k+nx+1])rhs[node]+=current*dx*dy/4;
  }
  const nodes=[];
  for(let j=1;j<ys.length-1;j++)for(let i=1;i<nx-1;i++){
    const k=j*nx+i;nodes.push(k);
    diag[k]=east[k]+east[k-1]+south[k]+south[k-nx];
  }
  // Jacobi-preconditioned conjugate gradients on the symmetric interior system.
  const residual=rhs.slice(), dir=array(), product=array();
  let rho=0;
  for(const k of nodes){dir[k]=residual[k]/diag[k];rho+=dir[k]*residual[k]}
  const initial=rho;
  for(let it=0;it<6000;it++){
    let denominator=0;
    for(const k of nodes){
      product[k]=diag[k]*dir[k]-east[k]*dir[k+1]-east[k-1]*dir[k-1]-south[k]*dir[k+nx]-south[k-nx]*dir[k-nx];
      denominator+=dir[k]*product[k];
    }
    const alpha=rho/denominator;
    let next=0;
    for(const k of nodes){potential[k]+=alpha*dir[k];residual[k]-=alpha*product[k];next+=residual[k]**2/diag[k]}
    if(next<initial*1e-16)break;
    if(it===5999)throw Error('Magnetic solve failed to converge');
    for(const k of nodes)dir[k]=residual[k]/diag[k]+next/rho*dir[k];
    rho=next;
  }
  const displayY=ys.map(y=>y<=273?y:y<273+thickness?273+(y-273)/thickness*(12+9*g):y-thickness+12+9*g);
  const columns=xs.map((x,i)=>i).filter(i=>xs[i]>=0&&xs[i]<=820);
  const rows=ys.map((y,j)=>j).filter(j=>ys[j]>=0&&ys[j]<=273+thickness+200);
  const values=rows.flatMap(j=>columns.map(i=>potential[j*nx+i]));
  const unit=Math.max(...values.map(Math.abs))/32760;
  const bytes=Buffer.alloc(values.length*2);
  values.forEach((v,i)=>bytes.writeInt16LE(Math.round(v/unit),2*i));
  return {g,x:columns.map(i=>+xs[i].toFixed(3)),y:rows.map(j=>+displayY[j].toFixed(3)),unit,values:bytes.toString('base64')};
}
const gaps=[.1,.15,.25,.375,.5,.75,1,1.25,1.5,1.75,2];
const fields=gaps.map(solve);
const data=JSON.stringify(fields);
const html=fs.readFileSync(page,'utf8');
if(!html.includes('/* FIELD DATA */'))throw Error('Missing data slot');
fs.writeFileSync(page,html.replace(/\/\* FIELD DATA \*\/[\s\S]*?\/\* END FIELD DATA \*\//,()=> '/* FIELD DATA */'+data+'/* END FIELD DATA */'));
