import {statorCore} from './core.js'

export function stationary(tools){
 const {T,tau,lod,put,box,radial,cyl,ring,tube}=tools
 const slots=48,pitch=tau/slots,turn=[]
 statorCore(tools,slots)

 for(const s of [-1,1]){
  ring('cage','inner',s*3.171,.39,1.416,1.596)
  ring('cage','steel',s*3.378,.024,1.218,1.578)
  ring('braces','resin',s*3.424,.062,1.227,1.542)
  for(let i=0;i<24;i++){
   const t=tau*i/24
   radial('cage','dark',s*3.174,1.598,t,.196,.006,.076,.008)
   radial('cage','ins',s*3.174,1.604,t,.162,.005,.041)
   cyl('braces','steel',s*3.475,1.439*Math.cos(t),1.439*Math.sin(t),.046,.048,null,6)
   radial('braces','inner',s*3.84,1.329,t,.784,.074,.066,.013)
   radial('braces','tie',s*4.18,1.274,t,.104,.154,.088,.018)
   cyl('braces','steel',s*4.248,1.284*Math.cos(t),1.284*Math.sin(t),.028,.04,null,6)
  }
  for(const x of [3.597,3.966,4.147])ring('braces','inner',s*x,.065,1.214,1.296)
  ring('braces','inner',s*4.28,.071,.718,.804)
 }
 for(let i=-4;i<=4;i++){
  const x=i*.719
  ring('cage','inner',x,.173,1.414,1.569)
  for(const s of [-1,1]){
   const z=s*1.567
   box('cage','inner',x,.218,z,.23,.287,.067,0,.019)
   cyl('cage','inner',x,.22,s*1.617,.097,.065,Math.PI/2,24)
   cyl('cage','gun',x,.22,s*1.652,.059,.008,Math.PI/2,24)
   cyl('cage','steel',x,.22,s*1.659,.033,.01,Math.PI/2,6)
  }
 }
 for(let i=0;i<24;i++){
  const a=i*tau/24
  for(let j=0;j<8;j++){
   radial('cage','inner',(j-3.5)*.719,1.482,a,.543,.136,.096,.007)
  }
 }
 const layers=[96,64,44][lod]
 for(let i=0;i<slots;i++){
  const a=i*pitch
  function bar(material,geometry){
   put(material==='statorCopper'?'bars':'insulation',material,geometry)
   if(i===0)turn.push([material,geometry])
  }

  const path=[]
  for(const sign of [-1,1]){
   const pts=[]
   for(const [x,r,b] of [[0,.917,0],[3.17,.917,0],[3.37,.917,0],[3.51,.975,.024],
    [3.78,1.079,.176],[4.048,1.132,.351],[4.193,1.137,.403],[4.288,1.087,.413],
    [4.304,.996,.418],[4.227,.909,.435],[4.091,.867,.466],[3.703,.795,.689],
    [3.476,.78,.773],[3.357,.779,6*pitch],[3.149,.779,6*pitch],[0,.779,6*pitch]]){
    const t=a+pitch/2+b
    pts.push(new T.Vector3(sign*x,r*Math.cos(t),r*Math.sin(t)))
   }
   path.push(...(sign<0?pts:pts.reverse()).slice(0,-1))
  }

  const curve=new T.CatmullRomCurve3(path,true)
  const terminal=controlPoint=>{
   let lo=0,hi=.5
   for(let j=0;j<24;j++){
    const m=(lo+hi)/2
    if(curve.getUtoTmapping(m)<controlPoint/path.length)lo=m
    else hi=m
   }
   return (lo+hi)/2
  }
  const finish=terminal(6.75),start=terminal(8.35)

  const steps=layers*2,frames=curve.computeFrenetFrames(steps,true)
  const pos=[],idx=[],profile=[[-.78,-1],[.78,-1],[1,-.78],[1,.78],[.78,1],[-.78,1],[-1,.78],[-1,-.78]]

  const stations=[]
  for(let j=0;j<steps;j++){
   const p=curve.getPointAt(j/steps)
   if(Math.abs(p.x)<3.15&&j%6)continue
   stations.push(j/steps)
  }
  const tape=[]
  for(const s of [-1,1])for(const range of [[3.411,3.454,'lace'],[3.552,3.691,'wrap'],[3.947,3.993,'lace']]){
   const [start,end,material]=range

   for(let j=0;j<steps;j++){
    const u=j/steps,v=(j+1)/steps
    const a=curve.getPointAt(u).x*s,b=curve.getPointAt(v).x*s
    if((a<start)===(b<start))continue
    const find=(lo,hi,x)=>{
     for(let k=0;k<15;k++){
      const m=(lo+hi)/2
      if((curve.getPointAt(m).x*s<x)===(a<b))lo=m
      else hi=m
     }
     return (lo+hi)/2
    }
    const first=find(u,v,start)
    const last=find(Math.max(0,first-(a>b?.032:0)),Math.min(1,first+(a<b?.032:0)),end)
    const l=Math.min(first,last),h=Math.max(first,last)
    tape.push([l,h,material])
    stations.push(l,h,(l+h)/2)
   }
  }
  stations.push(start,finish)
  stations.sort((a,b)=>a-b)
  const ordered=stations.filter(t=>t>=start).concat(stations.filter(t=>t<=finish))
  stations.splice(0,stations.length,...ordered)
  const sections=[]
  for(let j=0;j<stations.length;j++){
   const t=stations[j],f=t*steps,n=Math.floor(f)
   const p=curve.getPointAt(t)
   const u=frames.normals[n].clone().lerp(frames.normals[n+1],f-n).normalize()
   const v=frames.binormals[n].clone().lerp(frames.binormals[n+1],f-n).normalize()
   const spread=T.MathUtils.smoothstep(Math.abs(p.x),3.37,3.98)
   sections.push({p,u,v,spread})
   for(let h=0;h<8;h++){
    const [dx,dy]=profile[h],q=p.clone().addScaledVector(u,dx*(.017+spread*.014)).addScaledVector(v,dy*(.017+spread*.017))
    pos.push(q.x,q.y,q.z)
    if(j===stations.length-1)continue
    const a=8*j+h,b=8*j+(h+1)%8,c=a+8,d=b+8
    idx.push(a,b,c,b,d,c)
   }
  }

  const length=pos.length/3,inside=[],copper=[]
  for(let j=0;j<sections.length;j++){
   const {p}=sections[j]
   const extension=new T.Vector3()
   if(j===0||j===sections.length-1)
    extension.copy(p).sub(sections[j===0?1:j-1].p).setLength(.008)
   for(let k=0;k<8;k++){
    const v=new T.Vector3().fromArray(pos,24*j+3*k).sub(p)
    inside.push(...p.clone().addScaledVector(v,.86).toArray())
    copper.push(...p.clone().addScaledVector(v,.825).add(extension).toArray())
   }
  }
  const shell=idx.slice(),metal=idx.slice()
  for(let j=0;j<idx.length;j+=3)
   shell.push(length+idx[j+2],length+idx[j+1],length+idx[j])
  const end=length-8
  for(let k=0;k<8;k++){
   const n=(k+1)%8
   shell.push(k,k+length,n,n,k+length,n+length,
    end+k,end+n,end+k+length,end+n,end+n+length,end+k+length)
  }

  copper.push(...copper.slice(0,24),...copper.slice(-24))
  for(let k=1;k<7;k++)metal.push(length,length+k+1,length+k,length+8,length+8+k,length+9+k)
  function sweep(material,vertices,faces){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex(faces);g.computeVertexNormals()
   bar(material,g)
  }
  sweep('ivory',pos.concat(inside),shell)
  sweep('statorCopper',copper,metal)
  for(const [first,last,m] of tape){
   const vertices=[],faces=[],lo=stations.indexOf(first),hi=stations.indexOf(last)
   for(let j=lo;j<=hi;j++){
    const {p,u,v,spread}=sections[j]
    for(const [dx,dy] of profile){
     const q=p.clone().addScaledVector(u,dx*(.0198+spread*.014)).addScaledVector(v,dy*(.0198+spread*.017))
     vertices.push(q.x,q.y,q.z)
    }
    if(j===hi)break
    for(let k=0;k<8;k++){
     const a=8*(j-lo)+k,b=8*(j-lo)+(k+1)%8
     faces.push(a,b,a+8,b,b+8,a+8)
    }
   }
   const e=(hi-lo)*8
   for(let k=1;k<7;k++)faces.push(0,k+1,k,e,e+k,e+k+1)
   const band=new T.BufferGeometry()
   band.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   band.setIndex(faces);band.computeVertexNormals()
   bar(m,band)
  }
  for(const s of [-1,1]){

   const tiePoint=(x,r,t)=>[s*x,r*Math.cos(t),r*Math.sin(t)]
   const base=a+pitch/2
   tube('braces','lace',[tiePoint(3.43,.761,base),tiePoint(3.475,.753,base+.022),
    tiePoint(3.533,.765,base+pitch/2),tiePoint(3.475,.753,base+pitch-.022),
    tiePoint(3.43,.761,base+pitch)],.0067,lod?6:12)
   const t=a+pitch/2+.415
   if(s>0)radial('insulation','inner',s*4.292,1.036,t,.104,.153,.079,.017)
   radial('braces','tie',s*4.12,1.17,t-.026,.078,.099,.063,.01)
   radial('braces','inner',s*4.232,.855,t+.026,.101,.112,.069,.012)
  }
 }
 return turn
}
