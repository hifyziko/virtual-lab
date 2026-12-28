// Lipno I. Adaptace meridiánů a mřížky z tools/francis.py a src/world/hydro.js.
// Všechny díly používají stejný souřadný systém a metry, azimut atan2(x,z).
import * as T from 'three'
import {TAU,group,part,box,cyl,pipe,ring,bake} from './parts.js'
const {cos,sin,PI,sqrt,acos,atan2,hypot,max,min}=Math
const mix=(a,b,u)=>a+(b-a)*u
const polar=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const signedVolume=(v,idx)=>{
  let s=0
  for(let i=0;i<idx.length;i+=3){
    const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
    s+=v[a]*(v[b+1]*v[c+2]-v[b+2]*v[c+1])+v[a+1]*(v[b+2]*v[c]-v[b]*v[c+2])+v[a+2]*(v[b]*v[c+1]-v[b+1]*v[c])
  }
  return s/6
}
// Stejný princip jako toCreasedNormals ve Virtual Labu. Zdrojová
// topologie je indexovaná, nevyžaduje slučovat body na centimetrové síti.
function smoothShell(vertices,triangles){
  const points=series(vertices.length/3,i=>new T.Vector3().fromArray(vertices,i*3))
  const on=points.map(()=>[]),p=[],idx=[],normals=[],map=new Map()
  const faces=series(triangles.length/3,i=>{
    const a=triangles[3*i],b=triangles[3*i+1],c=triangles[3*i+2]
    for(const j of [a,b,c])on[j].push(i)
    return T.Triangle.getNormal(points[a],points[b],points[c],new T.Vector3())
  })
  for(let i=0;i<triangles.length;i++){
    const j=triangles[i],normal=faces[Math.floor(i/3)]
    const adjacent=on[j].filter(f=>normal.dot(faces[f])>.42)
    const id=j+'|'+adjacent.join()
    if(!map.has(id)){
      const n=new T.Vector3()
      for(const f of adjacent)n.add(faces[f])
      map.set(id,p.length/3)
      p.push(...points[j].toArray());normals.push(...n.normalize().toArray())
    }
    idx.push(map.get(id))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setIndex(idx)
  return g
}
// Řady uzavřených profilů, periodická hrana bez švu. Čela lopatek
// triangulujeme po dvojicích tlaková/sací strana při témž u.
function skin(rows,loop=false,blade=false){
  const n=rows[0].length,h=rows.length,idx=[],v=rows.flat(2)
  for(let i=0;i<(loop?h:h-1);i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n,c=(a+n)% (h*n),d=(b+n)%(h*n)
    idx.push(a,c,b,c,d,b)
  }
  if(blade)for(let end=0;end<2;end++){
    const off=end*(h-1)*n
    const tri=(a,b,c)=>idx.push(off+a,off+(end?c:b),off+(end?b:c))
    for(let i=0;i<n/2;i++){
      const a=i,b=i+1,c=(n-i)%n,d=n-b
      if(a!==c)tri(a,b,c)
      if(b!==d)tri(c,b,d)
    }
  }
  if(signedVolume(v,idx)<0)idx.reverse()
  if(blade)return smoothShell(v,idx)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
function lathe(p,m,points,n){
  const q=points.map(([r,y])=>new T.Vector2(r,y))
  let area=0
  for(let i=0;i<q.length;i++)area+=q[i].cross(q[(i+1)%q.length])
  if(area<0)q.reverse()
  return part(p,m,new T.LatheGeometry([...q,q[0]],n),0,0,0)
}
function rim(p,m,i,o,y,h,n=80){
  const b=min(.008,h*.22,(o-i)*.23),s=y-h/2,t=y+h/2
  return lathe(p,m,[[i,s+b],[i+b,s],[o-b,s],[o,s+b],[o,t-b],[o-b,t],[i+b,t],[i,t-b]],n)
}
function screws(p,m,r,y,n,d=.028,phase=0){
  for(let i=0;i<n;i++)cyl(p,m,...polar(TAU*i/n+phase,r,y),d,d*1.14,6)
}
function impeller(G,m,P,lod){
  const {runner:p,band:q}=G, n=[144,88,48][lod],R=P.runnerD/2,r=R-.009,h=P.gateH/2
  const crown=u=>[r-(r-.245)*u,h-(h+.585)*u**2.25]
  const band=u=>[r-(r-.773)*sin(u*PI/2),-h-(.749-h)*u**1.59]
  const intervals=[44,26,13][lod]
  const path=f=>series(intervals+1,i=>f(i/intervals))
  lathe(p,m.stainless,[...path(crown),[.245,-.609],[.24,-.617],[.196,-.679],[.178,-.7],[.138,-.755],[.099,-.819],[.096,-.838],[.096,-.85],[.073,-.85],[.073,P.flangeY],[.456,P.flangeY],[.47,P.flangeY-.012],[.47,.529],[.445,.511],[.491,.445],[.648,.397],[.863,.359],[R-.038,.355],[R-.038,.338],[R,.338],[R,.325],[R-.003,.324],[R-.003,.31],[R,.309],[R,h+.009]],n)
  lathe(q,m.stainless,[...path(band),[.775,-.757],[.824,-.757],[.834,-.748],[.834,-.694],[.829,-.684],[.829,-.643],[.839,-.568],[.876,-.472],[.938,-.414],[1.013,-.373],[R-.017,-.352],[R-.017,-.327],[R,-.327],[R,-h-.009]],n)
  for(const [parent,r0,y,d] of [[q,.833,-.719,.016],[p,.469,.553,.012],[q,.829,-.66,.018],[p,R-.002,.317,.014]])rim(parent,m.steel,r0-.005,r0+.002,y,d,n)
  rim(p,m.bright,.073,.096,-.849,.012,n)
  rim(p,new T.MeshStandardMaterial({name:'Vnitřní stěna',color:0x101112,roughness:.96,metalness:.8}),.072,.073,-.12,1.44,n)
  if(lod<2){
    screws(p,m.bright,.416,.624,16,.028)
    screws(p,m.steel,.157,-.74,16,.012)
    for(let i=0;i<10;i++){
      const f=group(p,0,0,0,i*TAU/10),b=group(f,0,-.644,.226)
      b.rotation.x=PI*.25
      cyl(b,m.dark,0,0,0,.0185,.009,16,'z')
      ring(b,m.bright,0,0,.004,.019,.002,'z',24)
    }
  }
  const spans=lod===0?[0,.004,.014,.033,.062,...series(17,i=>.1+.8*i/16),.938,.967,.986,.996,1]:series(lod===1?13:7,i=>i/(lod===1?12:6))
  const nu=[80,44,24][lod]
  function twist(u,v){
    return .076*v+.29*u+.54*u*u-.137*u*v+(.058*u*u-.045)*sin(PI*v)
  }
  function mid(u,v){
    const [r1,h1]=crown(u),[r2,h2]=band(u)
    return polar(twist(u,v)+PI/P.runnerN,mix(r1,r2,v),mix(h1,h2,v))
  }
  let minWeb=Infinity
  const blade=skin(spans.map(v=>series(nu,j=>{
    const t=TAU*j/nu,u=.5-.5*cos(t),[r1,h1]=crown(u),[r2,h2]=band(u)
    const blend=.082*Math.exp(-min(v,1-v)/.032)
    const half=sin(t)*(.045-.021*u+blend+.004*u/Math.sqrt(1.001-u))
    const sweep=twist(u,v)
    const rho=mix(r1,r2,v)
    minWeb=min(minWeb,rho*(TAU/P.runnerN-2*Math.abs(half)))
    return polar(sweep+half,rho,mix(h1,h2,v))
  })),false,true)
  const copies=new T.InstancedMesh(blade,m.stainless,P.runnerN)
  copies.name='Lopatky oběžného kola'
  for(let j=0;j<P.runnerN;j++)copies.setMatrixAt(j,new T.Matrix4().makeRotationY(j*TAU/P.runnerN))
  bake(p,false);bake(q,false);p.add(copies)
  return {blade,copies,minWeb,crown,band,mid}
}
// Lokální souřadnice náběžné a odtokové hrany jednoho hydraulického profilu.
function foil(chord,thickness,camber,steps){
  return series(steps,j=>{
    const a=TAU*j/steps,t=(1-cos(a))/2
    return [chord*(.41-t),camber*(4*t*(1-t)-.9676)+thickness*sin(a)*(1-.69*t)]
  })
}
function foilGeo(points,height){
  const g=new T.ExtrudeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,z))),{depth:height,bevelEnabled:false})
  g.rotateX(PI/2).translate(0,height/2,0)
  // Společné normály na bocích profilu, ostrá hrana u obou čel.
  const {position,normal}=g.attributes,n=points.length
  for(let i=0;i<position.count;i++){
    if(Math.abs(normal.getY(i))>.5)continue
    const j=points.findIndex(([x,z])=>hypot(position.getX(i)-x,position.getZ(i)-z)<1e-6)
    const [x0,z0]=points[(j+n-1)%n],[x1,z1]=points[(j+1)%n]
    const d=hypot(x1-x0,z1-z0)
    normal.setXYZ(i,(z1-z0)/d,0,(x0-x1)/d)
  }
  return g
}
function vanePair(profile,R,pitch,theta){
  return [0,pitch].map(a=>profile.map(([x,z])=>[
    R*sin(a)+x*cos(a+theta)+z*sin(a+theta),
    R*cos(a)-x*sin(a+theta)+z*cos(a+theta)
  ]))
}
function clearance([A,B]){
  let d=Infinity
  function delta(p,a,b){
    const x=b[0]-a[0],z=b[1]-a[1],u=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)))
    return (p[0]-a[0]-u*x)**2+(p[1]-a[1]-u*z)**2
  }
  const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  for(let i=0;i<A.length;i++){
    const a=A[i],b=A[(i+1)%A.length]
    for(let j=0;j<B.length;j++){
      const c=B[j],e=B[(j+1)%B.length]
      if(side(a,b,c)*side(a,b,e)<0&&side(c,e,a)*side(c,e,b)<0)return -1
      d=min(d,delta(a,c,e),delta(c,a,b))
    }
  }
  return sqrt(d)
}
function governor(G,m,P,lod,historical){
  const R=P.gateR,n=P.gateN,pitch=TAU/n,h=P.gateH/2
  const section=foil(2.36*R*sin(pitch/2),.052,.021,[56,36,22][lod])
  const vane=foilGeo(section,2*h-.002),spacing=theta=>clearance(vanePair(section,R,pitch,theta))
  // Najít skutečný doraz pro zvolený počet lopatek a diskretizaci.
  let lo=0,hi=.52
  for(let k=0;k<26;k++){
    const mid=(lo+hi)/2
    if(spacing(-mid)<.00025)lo=mid
    else hi=mid
  }
  const closed=-hi,stroke=.56
  const wheel=group(G.control),bush=group(G.control)
  const rp=1.044,L=.31,A=.192,gates=[],servos=[]
  const lever=new T.Group(),rod=new T.Group(),guide=new T.Group()
  part(guide,new T.MeshStandardMaterial({name:'Rozváděcí profil',color:0xb5ab91,metalness:.81,roughness:.31}),vane,0,0,0)
  cyl(guide,m.steel,0,-h-.102,0,.042,.212,20)
  cyl(guide,m.steel,0,(h+.625)/2,0,.043,.625-h+.004,20)
  box(lever,m.green,0,.558,-A/2,.081,.067,A,.013)
  cyl(lever,m.green,0,.558,0,.068,.084,24)
  cyl(lever,m.bright,0,.611,0,.041,.028,6)
  cyl(lever,m.green,0,.558,-A,.051,.07,20)
  cyl(lever,m.bright,0,.629,-A,.029,.12,18)
  box(rod,m.steel,0,.638,L/2,.052,.043,L,.007)
  for(const z of [0,L]){
    cyl(rod,m.steel,0,.638,z,.049,.051,20)
    cyl(rod,m.brass,0,.665,z,.037,.006,20)
    cyl(rod,m.iron,0,.681,z,.021,.025,6)
  }
  bake(rod,false);bake(lever,false);bake(guide,false)
  const arrays=[]
  function repeat(parent,template,key,name){
    for(const src of template.children){
      const mesh=new T.InstancedMesh(src.geometry,src.material,n)
      mesh.name=name+' • '+src.material.name
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parent.add(mesh);arrays.push({mesh,key})
    }
  }
  repeat(G.gates,guide,'fin','Lopatky a čepy')
  repeat(G.control,lever,'arm','Výkyvné páky')
  repeat(G.control,rod,'link','Pevná táhla')
  rim(wheel,m.yellow,.876,1.121,.768,.105)
  rim(wheel,m.iron,.892,1.095,.709,.014)
  rim(wheel,m.yellow,.88,.954,.948,.26)
  rim(wheel,m.yellow,.855,1.104,1.105,.083)
  screws(wheel,m.steel,1.03,1.158,n,.021)
  for(let i=0;i<n;i++){
    const a=i*pitch
    const mount=group(bush,0,0,0,a)
    if(!lod){
      const bearing=group(mount,0,0,R)
      rim(bearing,m.green,.044,.103,.453,.08,28)
      rim(bearing,m.brass,.044,.063,.506,.026,28)
      rim(bearing,m.green,.058,.087,-.459,.109,28)
      rim(bearing,m.brass,.043,.058,-.459,.109,28)
    }else{
      cyl(mount,m.green,0,.453,R,.103,.08,16)
      cyl(mount,m.brass,0,.503,R,.063,.029,16)
      cyl(mount,m.green,0,-.459,R,.087,.109,16)
    }
    cyl(mount,m.steel,0,-.531,R,.05,.037,6)
    if(!lod)for(const x of [-.076,.076])cyl(mount,m.bright,x,.5,R,.011,.016,6)
    const fin=new T.Object3D(),arm=new T.Object3D(),link=new T.Object3D()
    fin.position.set(...polar(a,R,0));arm.position.copy(fin.position)
    fin.name='Rozváděcí lopatka '+(i+1)
    cyl(wheel,m.bright,...polar(a,rp,.682),.029,.13,20)
    cyl(wheel,m.yellow,...polar(a,rp,.703),.051,.045,20)
    gates.push({fin,arm,link,a})
  }
  for(const s of [-1,1]){
    const mounting=group(wheel,0,0,0,(s>0?0:PI)-.242),anchor=group(G.control,0,0,0,s>0?0:PI)
    box(mounting,m.yellow,0,1.104,1.28,.288,.107,.764,.02)
    cyl(mounting,m.yellow,0,1.112,1.612,.159,.119,28)
    cyl(mounting,m.bright,0,1.235,1.612,.078,.328,20)
    cyl(mounting,m.black,0,1.391,1.612,.094,.035,28)
    for(const x of [-.045,.045])cyl(mounting,m.bright,x,1.414,1.612,.013,.012,6)
    for(const x of [-.13,.13]){
      const cheek=new T.Shape()
      cheek.moveTo(0,0);cheek.lineTo(.455,0);cheek.lineTo(.455,.202);cheek.lineTo(.315,.202);cheek.closePath()
      part(mounting,m.yellow,new T.ExtrudeGeometry(cheek,{depth:.027,bevelEnabled:false}),x+.013,1.143,.939).rotation.y=-PI/2
    }
    for(const y of [1.145,1.340])box(mounting,m.yellow,0,y,1.612,.335,.052,.337,.011)
    box(mounting,m.yellow,0,1.219,1.79,.335,.328,.023,.005)
    if(lod<2){
      for(const path of [
        [[-.132,.122],[-.132,.018],[-.068,.122]],
        [[-.132,-.052],[-.132,-.122],[-.104,-.122],[.046,.122],[-.025,.122]],
        [[-.061,-.122],[.01,-.122],[.132,.077],[.132,.122],[.089,.122]],
        [[.053,-.122],[.124,-.122],[.132,-.109],[.132,.006]]
      ]){
        const stripe=new T.Shape(path.map(([x,y])=>new T.Vector2(x*1.25,y*1.33)))
        part(mounting,m.black,new T.ExtrudeGeometry(stripe,{depth:.002,bevelEnabled:false}),0,1.219,1.802)
      }
    }
    const base=group(anchor,-3.93,1.245,1.627),body=group(base),piston=group(base)
    const support=group(bush,0,0,0,s>0?0:PI)
    cyl(support,m.red,-3.989,1.245,1.627,.401,.052,40,'x')
    if(lod<2)for(let j=0;j<20;j++){
      const a=j*TAU/20
      cyl(support,m.steel,-3.949,1.245+.36*cos(a),1.627+.36*sin(a),.019,.032,6,'x')
    }
    cyl(body,m.orange,1,0,0,.156,2,36,'x')
    for(let x of [0,.16,1.653,1.95]){
      cyl(body,m.orange,x,0,0,x===0?.329:.193,.066,36,'x')
      if(lod<2)for(let j=0;j<12;j++)cyl(body,m.steel,x,.174*cos(j*TAU/12),.174*sin(j*TAU/12),.011,.095,6,'x')
    }
    cyl(body,m.black,2.074,0,0,.118,.15,24,'x')
    if(!historical&&!lod)for(let i=0;i<7;i++)cyl(body,m.dark,2.012+.02*i,0,0,.135,.009,32,'x')
    if(lod<2)for(let z of [-.061,.061])pipe(body,m.steel,[[.25,.134,z],[.25,.234,z],[1.53,.234,z],[1.53,.141,z]],.013,.051)
    cyl(piston,m.bright,-1.056,0,0,.082,2.036,24,'x')
    cyl(piston,m.orange,-.488,0,0,.093,.847,24,'x')
    cyl(piston,m.orange,0,0,0,.119,.133,24)
    bake(body,false);bake(piston,false)
    servos.push({base,piston})
  }
  bake(wheel,false);bake(bush,false)
  let current=0
  function setOpening(f){
    current=max(0,min(1,f))
    const theta=closed-current*stroke,beta=theta-closed+.28
    const x=-A*sin(beta),z=R-A*cos(beta),rho=hypot(x,z)
    const phi=atan2(x,z)+acos((rho*rho+rp*rp-L*L)/(2*rho*rp))
    wheel.rotation.y=phi
    for(const {a,fin,arm,link} of gates){
      fin.rotation.y=a+theta
      arm.rotation.y=a+beta
      link.position.set(x*cos(a)+z*sin(a),0,z*cos(a)-x*sin(a))
      link.rotation.y=a+atan2(rp*sin(phi)-x,rp*cos(phi)-z)
      for(const o of [fin,arm,link])o.updateMatrix()
    }
    for(const {mesh,key} of arrays){
      gates.forEach((g,i)=>mesh.setMatrixAt(i,g[key].matrix))
      mesh.instanceMatrix.needsUpdate=true
      mesh.boundingSphere=null
      mesh.boundingBox=null
    }
    const dx=3.93+1.612*sin(phi-.242),dz=1.612*cos(phi-.242)-1.627
    for(const {base,piston} of servos){base.rotation.y=-atan2(dz,dx);piston.position.x=hypot(dx,dz)}
    return {theta,phi}
  }
  function inspect(){
    const initial=current
    let linkError=0,pinError=0,vaneGap=Infinity,minRadius=Infinity,maxRadius=0,actuatorError=0,instanceError=0
    const mat=new T.Matrix4()
    const states=[]
    const tip=(o,x,z)=>new T.Vector3(x,0,z).applyQuaternion(o.quaternion).add(o.position)
    for(let i=0;i<=40;i++){
      const {theta,phi}=setOpening(i/40)
      const pair=vanePair(section,R,pitch,theta),gap=clearance(pair)
      vaneGap=min(vaneGap,gap)
      for(const [x,z] of pair[0]){
        minRadius=min(minRadius,hypot(x,z));maxRadius=max(maxRadius,hypot(x,z))
      }
      for(const {a,arm,link} of gates){
        const p=tip(arm,0,-A),q=new T.Vector3(...polar(wheel.rotation.y+a,rp,0))
        linkError=max(linkError,Math.abs(p.distanceTo(q)-L))
        pinError=max(pinError,p.distanceTo(link.position),q.distanceTo(tip(link,0,L)))
      }
      for(const {base,piston} of servos){
        const q=tip(base,piston.position.x,0)
        actuatorError=max(actuatorError,q.distanceTo(new T.Vector3(...polar(phi-.242,1.612,1.245))))
      }
      for(const {mesh,key} of arrays)gates.forEach((g,k)=>{
        mesh.getMatrixAt(k,mat)
        mat.elements.forEach((a,l)=>instanceError=max(instanceError,Math.abs(a-g[key].matrix.elements[l])))
      })
      if(!(i%10))states.push({fraction:i/40,theta,phi,gap,extension:servos[0].piston.position.x})
    }
    setOpening(initial)
    return {states,linkError,pinError,vaneGap,minRadius,maxRadius,actuatorError,instanceError}
  }
  setOpening(.72)
  return {gates,wheel,servos,setOpening,inspect}
}

// Spojené záplaty tlakové skříně. Hrany sdílejí indexy, v jazyku spirály
// se obě poloviny sbíhají v jednom vrcholu a poslední čtyřúhelník je trojúhelník.
function weldPatches(){
  const v=[],idx=[],points=new Map()
  function vertex(p){
    const k=p.map(n=>Math.round(n*1e7)).join(',')
    if(!points.has(k)){points.set(k,v.length/3);v.push(...p)}
    return points.get(k)
  }
  function patch(rows){
    let prev=null
    for(const row of rows){
      const ids=row.map(vertex)
      if(prev)for(let j=1;j<ids.length;j++){
        const a=prev[j-1],b=prev[j],c=ids[j],d=ids[j-1]
        if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)
        if(a!==c&&c!==d&&a!==d)idx.push(a,c,d)
      }
      prev=ids
    }
  }
  function finish(){
    const links=new Map(),edges=series(idx.length/3,()=>[])
    for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
      const a=idx[i+j],b=idx[i+(j+1)%3],k=min(a,b)*v.length+max(a,b)
      if(!links.has(k))links.set(k,[i/3,a])
      else{
        const [p,t]=links.get(k)
        edges[p].push([i/3,t===a]);edges[i/3].push([p,t===a]);links.delete(k)
      }
    }
    const rev=[false],stack=[0]
    while(stack.length){
      const i=stack.pop()
      for(const [j,flip] of edges[i])if(rev[j]===undefined){rev[j]=flip!==rev[i];stack.push(j)}
    }
    rev.forEach((f,i)=>{if(f){const k=i*3,t=idx[k];idx[k]=idx[k+2];idx[k+2]=t}})
    if(signedVolume(v,idx)<0)idx.reverse()
    const g=smoothShell(v,idx)
    g.userData.seamEdges=links.size
    return g
  }
  return {patch,finish}
}
function volute(G,m,P,lod){
  const scroll=G.spiral,{patch,finish}=weldPatches()
  const h=P.gateH/2,r0=1.94,a0=1.014,center=r0+sqrt(a0*a0-h*h),wall=.043
  const nu=[164,96,60][lod],nv=[72,48,32][lod],ni=nv/4,nt=nv/8
  const radius=u=>sqrt(.296**2+(a0*a0-.296**2)*(1-u))
  const end=1.94+.296+sqrt(.296**2-h*h)
  const angle=TAU-acos((center-a0)/end)
  const X=-4.85
  function scrollPoint(u,v=0,w=0){
    const t=max(0,u),a=radius(t),c=r0+sqrt(a*a-h*h)
    const xyz=polar(PI-t*angle,c+w*a*cos(TAU*v),w*a*sin(TAU*v))
    if(u<0)xyz[0]=X*(-u)
    return xyz
  }
  function section(u,v,w=0){
    const a=radius(u),c=r0+sqrt(a*a-h*h),b=(2*v-1)*(PI-Math.asin(h/a))
    return polar(PI-u*angle,c+(a+w)*cos(b),(a+w)*sin(b))
  }
  const openings=[],entrances=[]
  for(const w of [0,wall]){
    const tongue=section(1,.5,w)
    // Tloušťka obálky se u rozdělovací hrany plynule vytrácí.
    const C=(u,v)=>{
      const p=section(u,v,w)
      p[2]+=((center-a0+w)+tongue[2])*(-1)*u**32*sin(PI*v)**6
      return p
    }
    const tube=series(nu+1,i=>series(nv+1,j=>C(i/nu,j/nv)))
    const last=tube[nu],first=tube[0],xT=tongue[0],delta=Math.asin(h/a0)
    const inner=series(ni+1,j=>{
      const b=delta*(1-2*j/ni)
      return [xT,(a0+w)*sin(b),-center+(a0+w)*cos(b)]
    })
    // Přechod z kruhového vstupu do rozevřeného C. Hrdlo předrozvaděče
    // zůstává mezi hraničními křivkami y = ±h po celém obvodu.
    const along=series(nt+1,k=>first.map(([,y,z])=>[xT*k/nt,y,z]))
    const circ=[...along[nt].slice(0,-1),...inner]
    const entry=circ.map(([,y,z])=>[X,y,z])
    patch(tube);patch(along);patch([entry,circ])
    openings.push([0,nv].map(k=>tube.map(row=>row[k])))
    entrances.push(entry)
    for(const side of [0,1]){
      const arc=side?last.slice(nv/2).reverse():last.slice(0,nv/2+1)
      const innerHalf=side?inner.slice(0,ni/2+1):inner.slice(ni/2).reverse()
      // Rozdělit hraniční křivku na stejný počet úseků pomocí
      // triangulace střídavých kroků. Počátek leží na válci předrozvaděče.
      const boundary=[...along.slice(0,-1).map(row=>row[side?nv:0]),...innerHalf]
      const rows=series(nt+1,k=>arc.map((p,j)=>{
        const t=k/nt,b=boundary[Math.floor(j/2)]
        if(j===0)return polar(PI+(TAU-angle)*t,mix(-b[2],hypot(p[0],p[2]),t),mix(b[1],p[1],t))
        const q=p.map((v,l)=>mix(b[l],v,t))
        const R=-boundary[0][2],f=cos(min(1,j/(nv/2))*PI/2)**2
        q[0]+=R*(t*sin(TAU-angle)-sin(t*(TAU-angle)))*f
        q[2]+=R*(mix(1,cos(TAU-angle),t)-cos(t*(TAU-angle)))*f
        return q
      }))
      patch(rows)
      openings.at(-1)[side].push(...rows.slice(0,-1).reverse().map(row=>row[0]))
    }
  }
  for(const i of [0,1])patch(openings.map(a=>a[i]))
  patch(entrances)
  const shell=finish()
  part(scroll,m.green,shell,0,0,0).name='Tlaková spirála'
  const detail=group(scroll)
  if(lod<2)for(let i=1;i<26;i++){
    const u=i/26,heavy=i%5===0,delta=heavy?.0017:.00072
    const rows=series(nv+1,j=>[[u-delta,0],[u-delta*.7,heavy?.028:.009],[u+delta*.7,heavy?.028:.009],[u+delta,0]].map(([r,b])=>section(r,j/nv,wall+b-.003)))
    part(detail,heavy?m.lightGreen:m.green,skin(rows,false,true),0,0,0)
  }
  const pipework=group(detail,0,0,-center)
  pipework.rotation.z=-PI/2
  for(const x of [X+.07,-3.015,-2.889]){
    rim(pipework,m.green,a0+wall-.002,a0+.179,x,.124)
    if(lod<2)screws(pipework,m.steel,a0+.117,x+(x===-2.889?.077:-.077),32,.031)
  }
  for(const x of [-4.18,-2.1])rim(pipework,m.green,a0+wall-.002,a0+wall+.025,x,.046)
  bake(detail,false)
  return {shell,scrollPoint,scrollAngle:angle}
}
function diffuser(G,m,P,lod){
  // Tvar dolní části odpovídá obr. 12, IOP 49 (2016) 072011.
  // Výška vyústění se vztahuje ke středu profilu za mírným stoupáním.
  const root=G.draft,n=[80,52,32][lod],q=[108,64,34][lod],bend=2.95,top=-.764
  const out=8.5-bend,rise=1.02,vert=top-P.outletY+rise-bend,length=vert+bend*PI/2+out
  function coordinates(u,v,w,ratio){
    const d=u*length,phi=min(PI/2,max(0,(d-vert)/bend)),tail=max(0,d-vert-bend*PI/2)
    const b=v*TAU,t=tail/out,turn=phi*2/PI,f=min(1,d/vert)
    const s=min(1,.48*turn+.52*t)
    const rx=(.777+.315*f-.245*turn+.49*t+w)*ratio,rz=(.777+.315*f+.612*turn+.688*t+w)*ratio
    const k=1/(cos(b)**6+sin(b)**6)**(s/6)
    return [bend*(1-cos(phi))+tail+rx*k*cos(phi)*cos(b),
      top-min(vert,d)-bend*sin(phi)+rise*t*t*(2-t)+rx*k*sin(phi)*cos(b),rz*k*sin(b)]
  }
  const pt=(u,v,w=0)=>coordinates(u,v,w,1)
  const center=u=>coordinates(u,0,0,0)
  function swept(a,b,top,base,N){
    return skin(series((N+1)*2,i=>series(n,j=>pt(mix(a,b,(i>N?2*N+1-i:i)/N),j/n,i>N?base:top))),true)
  }
  const shell=swept(0,1,.073,0,q)
  part(root,m.steel,shell,0,0,0)
  const detail=group(root)
  for(const [a,b] of [[0,.013],[.125,.132],[.252,.26],[.39,.397],[.52,.527],[.599,.606],[.99,1]]){
    if(lod===2&&a>0&&b<1)continue
    part(detail,m.iron,swept(a,b,b===1?.172:.117,.072,2),0,0,0)
  }
  if(lod<2)screws(detail,m.bright,.881,top+.011,36,.024)
  bake(detail,false)
  return {shell,pt,center}
}

// Kruhy s průchozími otvory pro čepy rozvaděče a přírubové šrouby.
function distributorHousing(G,m,P,lod){
  const stay=G.stay,cover=G.cover,n=P.gateN,r=P.gateR,h=P.gateH/2
  const Q=[136,88,56][lod]
  const staySection=foil(.445,.047,.015,[44,28,16][lod])
  const tongue=foil(.635,.045,.016,[44,28,16][lod]).map(([x,z])=>[x+.082,z])
  const fixed=foilGeo(staySection,2*h)
  const rs=1.72,radii=[]
  // Obr. 5. Na obvodu TG2 je devatenáct běžných profilů a delší
  // dělicí jazyk u vtoku. Počet je nezávislý na pohyblivém rozvaděči.
  for(let i=0;i<P.stayN;i++){
    const a=PI+.216-TAU*i/P.stayN
    const angle=i?-.49+.124*sin(i*TAU/P.stayN):-.695
    const geo=i?fixed:foilGeo(tongue,2*h)
    part(stay,m.lightGreen,geo,...polar(a,rs,0)).rotation.y=a+angle
    radii.push(...vanePair(i?staySection:tongue,rs,0,angle)[0].map(([x,z])=>hypot(x,z)))
  }
  for(const s of [-1,1]){
    const seat=new T.Shape()
    seat.absarc(0,0,1.63,0,TAU,false)
    const hole=(x,z,r0)=>{
      const p=new T.Path()
      p.absarc(x,z,r0,0,TAU,true);seat.holes.push(p)
    }
    hole(0,0,1.094)
    for(let i=0;i<n;i++)hole(r*sin(i*TAU/n),r*cos(i*TAU/n),.044)
    const plate=new T.ExtrudeGeometry(seat,{depth:.168,bevelEnabled:false,curveSegments:lod?12:24})
    part(stay,m.steel,plate.rotateX(-PI/2),0,s===1?h:-h-.168,0)
    rim(stay,m.green,1.63,1.943,s*(h+.084),.168,Q)
    rim(stay,m.lightGreen,1.646,1.86,s*(h+.192),.048,Q)
    screws(stay,m.steel,1.735,s*(h+.235),2*n,.03)
  }
  lathe(stay,m.iron,[[.844,-.764],[.936,-.764],[.947,-.663],[1.138,-.511],[1.638,-.48],[1.638,-.418],[1.093,-.418],[1.034,-.428],[.937,-.456],[.893,-.507],[.854,-.6]],Q)
  lathe(cover,m.green,[[.404,.674],[.532,.674],[.538,.557],[.624,.481],[.922,.404],[1.085,.371],[1.085,.25],[1.094,.25],[1.094,.418],[1.143,.418],[1.143,.445],[1.108,.462],[.817,.535],[.811,.985],[.4,.985]],Q)
  rim(cover,m.white,.4,.813,1.064,.16,Q)
  rim(cover,m.white,.4,.824,P.seatHydro-.028,.056,Q)
  rim(cover,m.steel,.401,.469,.824,.044,Q)
  screws(cover,m.steel,.764,P.seatHydro+.015,28,.025)
  for(let i=0;i<n;i++){
    const b=group(cover,0,0,0,(i+.5)*TAU/n)
    const web=new T.Shape()
    web.moveTo(.808,.522);web.lineTo(1.111,.455);web.lineTo(1.111,.501);web.lineTo(.817,.678);web.lineTo(.808,.678);web.closePath()
    part(b,m.green,new T.ExtrudeGeometry(web,{depth:.033,bevelEnabled:false}),.0165,0,0).rotation.y=-PI/2
    cyl(b,m.steel,0,.451,1.153,.024,.044,6)
    if(i%2===0){
      box(b,m.green,0,.708,1.808,.061,.49,.089)
      box(b,m.green,0,.931,1.402,.047,.079,.88)
    }
  }
  // Rozebíratelný rošt. Uprostřed zůstává prstencový průchod pro unášecí pouzdro.
  rim(cover,m.green,1.911,1.97,.984,.096,Q)
  rim(cover,m.iron,.975,1.017,.992,.073,Q)
  if(lod===0){
    for(let j=0;j<288;j++)box(group(cover,0,0,0,TAU*j/288),m.steel,0,1,1.464,.008,.056,.897)
    for(let j=0;j<23;j++){
      const radius=1.031+.0395*j
      const g=new T.LatheGeometry([[radius,.983],[radius+.006,.983],[radius+.006,1.028],[radius,1.028],[radius,.983]].map(v=>new T.Vector2(...v)),144)
      part(cover,m.steel,g,0,0,0)
    }
  }else rim(cover,m.steel,1.015,1.913,1,.047,Q)
  for(let s of [-1,1]){
    const rail=group(cover,0,0,0,s*PI/2)
    if(lod!==2){
      pipe(rail,m.red,[[-.499,1.006,1.875],[-.499,2.029,1.875],[-.499,2.029,2.4],[.499,2.029,2.4],[.499,2.029,1.875],[.499,1.006,1.875]],.021,.096)
      for(const x of [-.499,.499]){
        cyl(rail,m.red,x,1.094,1.875,.037,.168,20)
        box(rail,m.green,x,1.037,1.875,.135,.026,.13)
      }
      pipe(rail,m.red,[[-.499,1.497,1.875],[-.499,1.497,2.4],[.499,1.497,2.4],[.499,1.497,1.875]],.016,.057)
    }
  }
  bake(stay,false);bake(cover,false)
  return {stayMin:min(...radii),stayMax:max(...radii)}
}
export function hydraulic(G,m,P,lod=0,historical=false){
  const runner=impeller(G,m,P,lod),control=governor(G,m,P,lod,historical)
  const stat=distributorHousing(G,m,P,lod),scroll=volute(G,m,P,lod),draft=diffuser(G,m,P,lod)
  function diagnostics(){
    const checks=control.inspect()
    const {blade,minWeb,copies,crown,band}=runner
    const normal=blade.attributes.normal
    let minNormal=Infinity
    for(let i=0;i<normal.count;i++)minNormal=min(minNormal,hypot(normal.getX(i),normal.getY(i),normal.getZ(i)))
    return {...checks,...stat,
      gates:control.gates.length,blades:copies.count,
      runnerClearance:checks.minRadius-P.runnerD/2,stayClearance:stat.stayMin-checks.maxRadius,
      channelWidth:minWeb,bladeVolume:signedVolume(blade.attributes.position.array,blade.index.array),minNormal,
      spiralOpenEdges:scroll.shell.userData.seamEdges,
      inletHeightError:Math.abs(crown(0)[1]-band(0)[1]-P.gateH),
      draftRadialStep:draft.pt(0,0)[0]-band(1)[0],draftAxialGap:band(1)[1]-draft.pt(0,0)[1],
      outletHeightError:Math.abs(draft.pt(1,.25)[1]-P.outletY)}
  }
  return {...control,runner,draft,diagnostics,scrollPoint:scroll.scrollPoint,scrollAngle:scroll.scrollAngle}
}


