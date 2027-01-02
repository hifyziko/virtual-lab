import {statorCore} from './core.js'

export function stationary(tools){
 const {T,tau,lod,put,box,radial,cyl,ring,tube}=tools
 const slots=48,pitch=tau/slots,turn=[],ends=[]
 statorCore(tools,slots)
 inlet(tools)

 for(const s of [-1,1]){
  ring('cage','inner',s*3.171,.39,1.416,1.596)
  ring('cage','steel',s*3.378,.024,1.218,1.578)
  ring('braces','resin',s*3.424,.062,1.227,1.542)
  supports(tools,s)
  for(let i=0;i<24;i++){
   const t=tau*i/24
   radial('cage','dark',s*3.174,1.598,t,.196,.006,.076,.008)
   radial('cage','ins',s*3.174,1.604,t,.162,.005,.041)
  }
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

  ends.push([0,copper.length-24].map(offset=>{
   const v=new T.Vector3()
   for(let j=0;j<8;j++)v.add(new T.Vector3().fromArray(copper,offset+j*3))
   return v.multiplyScalar(.125)
  }))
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
 connect(tools,ends)
 return turn
}

function supports({T,put,radial,cyl,ring,tau,lod},s){
 const shape=new T.Shape()
 shape.moveTo(3.453,1.444)
 shape.lineTo(3.58,1.444)
 for(let j=0;j<7;j++){
  const x=3.58+j*.098
  shape.quadraticCurveTo(x+.049,1.407,x+.098,1.444)
 }
 for(const [x,r] of [[4.33,1.424],[4.36,1.39],[4.36,1.20],[4.27,1.188],[4.10,1.189],[3.92,1.176],[3.76,1.14],[3.59,1.066],[3.456,1.004],[3.453,1.444]])shape.lineTo(x,r)
 for(const x of [3.538,3.664,3.794,4.058,4.192,4.294]){
  const h=new T.Path()
  h.absarc(x,1.365,x===4.294?.025:.015,0,tau,true)
  shape.holes.push(h)
 }
 const slot=new T.Path()
 slot.moveTo(3.846,1.229);slot.lineTo(3.846,1.388);slot.lineTo(4.012,1.388);slot.lineTo(4.012,1.229);slot.closePath()
 shape.holes.push(slot)
 const plate=new T.ExtrudeGeometry(shape,{depth:.054,bevelEnabled:false,curveSegments:lod?5:9})
 plate.translate(0,0,-.027)
 if(s<0)plate.rotateY(Math.PI)
 for(let j=0;j<24;j++){
  const a=j*tau/24
  put('braces','support',plate.clone(),0,0,0,a)
  radial('braces','support',s*3.48,1.39,a,.054,.231,.155,.006)
  for(const d of [-.043,.043])cyl('braces','steel',s*3.526,1.412*Math.cos(a+d),1.412*Math.sin(a+d),.022,.042,null,6)
  radial('braces','support',s*4.284,1.182,a,.105,.065,.09,.006)
  cyl('braces','steel',s*4.363,1.257*Math.cos(a),1.257*Math.sin(a),.024,.028,null,6)
 }
 for(let i=0;i<4;i++)ring('braces','ivory',s*(3.87+i*.039),.037,1.235,1.365)
}

function inlet({T,tau,put,box,lod}){
 const face=new T.Shape()
 face.moveTo(-.26,-.143);face.lineTo(.26,-.143);face.lineTo(.26,.143);face.lineTo(-.26,.143);face.closePath()
 for(const x of [-.108,.108]){
  const h=new T.Path()
  h.absellipse(x,0,.068,.084,0,tau,true,0)
  face.holes.push(h)
 }
 const plate=new T.ExtrudeGeometry(face,{depth:.041,bevelEnabled:false,curveSegments:lod?12:24})
 plate.translate(0,0,1.49)
 put('cage','inner',plate,.3595,0,0,tau/48)
 for(const x of [.106,.613])box('cage','inner',x,-.197,1.471,.026,.29,.098,tau/48)
}

function connect({T,put,lod,radial},ends){
 const pt=(x,r,a)=>new T.Vector3(-x,r*Math.cos(a),r*Math.sin(a))
 for(const [inner,outer] of ends){
  const u=Math.atan2(inner.z,inner.y),v=Math.atan2(outer.z,outer.y)
  const lo=Math.hypot(inner.y,inner.z),hi=Math.hypot(outer.y,outer.z)
  const points=[pt(4.328,lo,u),pt(4.372,lo,u),pt(4.412,lo+.018,u),
   pt(4.423,(lo+hi)/2,u+Math.atan2(Math.sin(v-u),Math.cos(v-u))/2),
   pt(4.412,hi-.018,v),pt(4.372,hi,v),pt(4.328,hi,v)]
  const path=new T.CatmullRomCurve3(points)
  const bend=(part,material,r)=>put(part,material,new T.TubeGeometry(path,lod?16:30,r,lod?10:16))
  bend('bars','statorCopper',.029)
  bend('insulation','resin',.035)
  for(const [r,a] of [[lo,u],[hi,v]]){
   radial('bars','statorCopper',-4.313,r,a,.069,.069,.071,.007)
   radial('insulation','tie',-4.32,r,a,.076,.078,.079,.006)
  }
 }
}
