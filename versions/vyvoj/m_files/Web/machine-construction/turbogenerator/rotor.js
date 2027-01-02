import {coil} from './coil.js'

export function rotating({T,tau,N,lod,put,cyl,ring,arc,radial}){
 cyl('shaft','steel',0,0,0,.319,8.827,null,N)
 ring('rotor','gun',0,6.65,.32,.449)
 const slots=[]
 for(const p of [0,Math.PI])for(let i=0;i<8;i++){
  const d=.552+i*.121
  for(const a of [p-d,p+d])slots.push((a+tau)%tau)
  coil({T,tau,lod,put,arc},p,i,d)
 }
 slots.sort((a,b)=>a-b)
 slots.forEach((a,i)=>{
  const b=slots[i+1]??slots[0]+tau
  arc('rotor','steel',0,6.648,.45,.657,a+.039,b-.039)
  arc('keys','bright',0,6.64,.6,.654,a-.038,a+.038)
  if(lod<2)for(let j=-7;j<=7;j++){
   const x=j*.409
   cyl('keys','dark',x,.655*Math.cos(a),.655*Math.sin(a),.009,.002,a,8)
  }
 })
 for(const s of [-1,1]){

  ring('field','ins',s*3.732,.809,.451,.471)
  for(const p of [0,Math.PI]){
   for(const direction of [-1,1]){
    const t=p+direction*.735
    arc('field','spacer',s*4.128,.058,.379,.598,t-.714,t+.714)
    arc('field','ins',s*4.091,.011,.451,.596,t-.714,t+.714)
   }
   radial('field','tie',s*3.748,.531,p+Math.PI/2,.804,.131,.061,.006)
   arc('field','spacer',s*3.641,.616,.473,.594,p+Math.PI/2-.133,p+Math.PI/2-.071)
   arc('field','spacer',s*3.641,.616,.473,.594,p+Math.PI/2+.071,p+Math.PI/2+.133)
  }
  for(let j=0;j<12;j++){
   radial('field','steel',s*3.735,.385,j*tau/12,.798,.132,.068,.009)
  }
  ring('bands','band',s*3.743,.828,.601,.679)
  ring('bands','bright',s*4.189,.062,.36,.673)
  ring('bands','gun',s*4.231,.019,.321,.468)
  for(const x of [3.36,4.099])ring('bands','steel',s*x,.021,.6795,.681)
  ring('fans','gun',s*4.357,.204,.32,.378)
  ring('fans','bright',s*4.361,.171,.379,.405)

  for(let i=0;i<12;i++){
   const pos=[],idx=[],rows=lod===2?3:6,cols=lod===2?8:18
   for(let j=0;j<=rows;j++)for(let h=0;h<cols;h++){
    const u=j/rows,t=tau*h/cols,v=Math.cos(t),r=.401+.267*u
    const a=tau*i/12+s*(v*(.135-.045*u)+.033*(1-v*v))+.057*u
    pos.push(s*(4.355+.039*u)+v*(.075+.03*u)+.011*Math.sin(t),r*Math.cos(a),r*Math.sin(a))
    const b=j*cols+h,c=j*cols+(h+1)%cols
    if(j<rows)idx.push(b,c,b+cols,c,c+cols,b+cols)
   }
   for(let j=1;j<cols-1;j++){
    const e=rows*cols;idx.push(0,j+1,j,e,e+j,e+j+1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(s<0?idx.reverse():idx);g.computeVertexNormals()
   put('fans','bright',g)
  }
  cyl('shaft','bright',s*5.206,0,0,.251,1.583,null,N)
  ring('shaft','steel',s*4.569,.154,.252,.363)
  ring('shaft','bronze',s*4.692,.088,.252,.339)
  ring('shaft','gun',s*4.775,.075,.252,.307)
  for(let j=0;j<20;j++){
   const a=j*tau/20
   for(const x of [4.538,4.598])radial('shaft','dark',s*x,.363,a,.03,.004,.064,.004)
  }
 }
 ring('shaft','ivory',-5.032,.432,.252,.281)
 ring('shaft','resin',-5.267,.034,.252,.293)
 ring('shaft','steel',-5.441,.307,.252,.329)
 ring('shaft','gun',-5.688,.174,.252,.361)
 for(let i=0;i<14;i++){
  const a=tau*i/14
  radial('shaft','steel',-5.686,.367,a,.138,.027,.132,.007)
  for(const t of [-1,1])cyl('shaft','dark',-5.686+t*.035,.382*Math.cos(a),.382*Math.sin(a),.017,.008,a,6)
 }
}


