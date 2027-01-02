import * as T from 'three'
import {box,cyl,pipe,ring} from './detail.js'
import {group,part,beam,face,bake} from '../../src/engine/parts.js'
import {label,ink} from '../../src/world/markings.js'
import {glass,recess,screw} from '../../src/world/kit.js'
import {paint,plain,glow} from '../../src/engine/materials.js'
import {boardingRail,belt,width,radius,shoulder,depth,curve,top,front,sideTop,cabLift,cabBlend,cap,halfPane,pane} from './profile.js'
const pi=Math.PI,sides=[-1,1]
const mix=(a,b,t)=>a+(b-a)*t
const both=mat=>{const m=mat.clone();m.side=T.DoubleSide;return m}

// Sweep a rectangular parameter domain. UV coordinates follow the same curves
// as the surface, even where the width of a windscreen row changes.
function surface(p,mat,n,k,point,flip=false,repeat=1){
 const points=[],tex=[],idx=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/k,a=j*(n+1)+i
  points.push(...point(u,v));tex.push(u*repeat,v)
  if(i&&j)idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 if(flip)idx.reverse()
 g.setIndex(idx);g.computeVertexNormals()
 return part(p,mat,g,0,0,0)
}
function plate(p,mat,outline,z){
 const s=new T.Shape()
 for(const [i,[x,y]] of outline.entries())i?s.lineTo(x,y):s.moveTo(x,y)
 s.closePath()
 return part(p,mat,new T.ShapeGeometry(s),0,0,z)
}
function brand(p,x,y,z,w,h){
 const map=paint(512,256,(c)=>{
   c.strokeStyle='#c92617';c.lineWidth=28;c.lineCap='square';c.beginPath()
   c.moveTo(63,19);c.lineTo(274,19);c.lineTo(274,143)
   c.moveTo(330,19);c.lineTo(365,19);c.bezierCurveTo(523,19,523,237,365,237)
   c.lineTo(149,237);c.bezierCurveTo(-3,237,-3,75,149,75)
   c.lineTo(217,75);c.moveTo(217,133);c.lineTo(143,133)
   c.bezierCurveTo(99,133,99,181,143,181);c.lineTo(362,181)
   c.bezierCurveTo(447,181,447,76,362,76);c.lineTo(330,76);c.lineTo(330,142)
   c.stroke()
 })
 face(p,plain(0xffffff,.07,.45,{map,transparent:true,depthWrite:false}),x,y,z,w,h)
}

export function skin(p,m,sidesBySign){
 // One mipmapped panel keeps distant slats from shimmering.
 const filter=new T.MeshStandardMaterial({roughness:.48,metalness:.27,side:T.DoubleSide,map:paint(512,192,c=>{
  c.fillStyle='#7798b7';c.fillRect(0,0,512,192)
  c.fillStyle='#102842';c.fillRect(4,4,504,184)
  for(let y=7;y<185;y+=15){
   c.fillStyle='#204e81';c.fillRect(7,y,498,12)
   c.fillStyle='#376a9d';c.fillRect(7,y,498,3)
  }
 })})
 const blue=both(m.inkBlue),al=both(m.al)
 if(!sidesBySign)box(p,m.frame,0,1.369,0,2.446,.209,16.22)
 else for(const s of sides){
   box(sidesBySign.base,m.frame,s*.843,1.369,0,.76,.209,16.22)
   box(sidesBySign.base,m.frame,0,1.369,s*6.616,.926,.209,2.988)
 }
 for(const s of sides){
  // The actual car has a continuous fluted wall with canted cutbacks.
  const f=group(sidesBySign?.[s]||p,s*1.50,0,0,s*pi/2)
  box(f,m.inkBlue,0,1.411,-.022,10.43,.646,.077,.012)
  box(f,m.al,0,2.47,-.021,10.432,1.533,.076)
  for(const a of sides){
   const h=group(f);h.scale.x=a
   plate(h,blue,[[5.19,1.085],[5.383,1.085],[6.033,.866],[6.338,.866],[6.338,1.437],[6.187,1.437],[6.11,1.723],[5.19,1.723]],.018)
   plate(h,al,[[5.19,1.719],[6.109,1.711],[6.179,1.428],[6.34,1.428],[6.34,belt],[5.19,belt]],.0181)
   plate(h,blue,[[5.974,belt],[6.34,belt],[6.34,top(width)],[5.19,top(width)],[5.19,3.236],[5.80,3.236]],.018)
   plate(h,al,[[5.19,belt-.002],[5.98,belt-.002],[5.801,3.237],[5.19,3.237]],.019)
   box(h,m.frame,5.705,1.302,-.039,.98,.372,.099)
   box(h,m.inkBlue,5.738,2.32,-.06,1.044,1.594,.082)
   box(h,m.inkBlue,5.702,3.245,-.03,1.04,.05,.094)
   box(h,m.inkBlue,2.611,3.25,-.016,5.23,.036,.068)
  }
  for(let k=0;k<14;k++){
   const y=1.775+k*.1082,r=6.081-(y-1.775)*.24
   const gap=(k>=2&&k<=11)?.965:0
   for(const a of sides){
    const len=r-gap
    cyl(f,m.al,(r+gap)*a/2,y,.016,.024,len,12,'x')
   }
  }
  // Individually fitted plate above the two shore supply covers.
  const logo=group(f,0,2.474,.0188)
  box(logo,m.graphite,0,0,0,1.947,1.064,.014,.013)
  box(logo,m.al,0,0,.009,1.927,1.05,.014,.011)
  brand(logo,0,.108,.017,.925,.48)
  label(logo,0,-.325,.017,1.01,.161,m.number||'380 001-8',null,'#b52e1b')
  for(const a of sides)for(const b of sides)screw(logo,m,.923*a,.481*b,.019,.012)
  for(const a of sides){
   const hatch=group(f,.459*a,1.405,.0188)
   box(hatch,m.black,0,0,0,.872,.531,.011,.036)
   box(hatch,m.inkBlue,0,0,.008,.852,.507,.015,.028)
   for(const x of [-.333,.333])screw(hatch,m,x,.154,.019,.022)
   label(hatch,0,.11,.016,.102,.069,'⚡','#f6ca44','#191b22')
   box(hatch,m.iron,0,-.148,.017,.122,.043,.007)
   if(a>0){
    label(f,3.426,1.584,.022,1.632,.095,'CZ – ČD  91 54 7 '+(m.number||'380 001-8'),null,'#ac2619')
    label(f,4.633,1.405,.021,.474,.192,'200    R|P 104 t   G 82 t','#195991','#eee',true)
    for(let k=0;k<6;k++)label(f,2.66+k*.176,1.323,.023,.144,.082,['CZ','SK','A','DE','PL','HU'][k],'#195991','#eee',true)
   }else{
    label(f,-4.413,1.437,.02,.71,.13,'ŠKODA',null,'#faf9ef')
    label(f,-3.212,1.305,.02,.84,.081,'R 120 m   •   87,6 t',null,'#f7f8e9')
    label(f,-2.083,1.371,.02,.343,.215,(m.number?.slice(0,7)||'380 001')+'|109 E1','#202b37','#dddfd7',true)
   }
  }
  // Curved coving with inset filters and a raised central roof bay.
  const rail=(z,t,d=0)=>{
   const [x,y]=sideTop(t),up=.145*T.MathUtils.smoothstep(2.42-Math.abs(z),0,.43)
   return [s*(x+d*Math.cos(t*1.4)),y+up*t+d*Math.sin(t*1.4),z]
  }
  surface(p,blue,120,20,(u,v)=>rail(mix(-5.2,5.2,u),v),s>0,5)
  for(const b of sides)for(const [lo,hi] of [[.023,1.029],[1.054,1.977],[2.43,3.54],[3.58,4.66],[4.70,5.804]]){
   surface(p,filter,1,11,(u,v)=>rail(b*mix(lo,hi,u),.10+.55*v,.007),s*b<0)
  }
 }
}


function canopy(p,blue,m){
 // Join the rounded front roof to the flatter section just beyond the doors.
 const edge=top(width)
 for(const s of sides){
  const xAt=(u,v)=>s*sideTop(v)[0]*Math.sin(u*pi*.5)
  surface(p,blue,48,20,(u,v)=>cap(xAt(u,v),v))
  surface(p,blue,32,20,(u,v)=>{
   const [x,y]=sideTop(v),z=cap(x,v)[2]
   const end=mix(z,-5.2,u)
   return [s*x,y+cabLift(v)*cabBlend(end),end]
  })
  surface(p,blue,48,32,(u,v)=>{
   const [x,y,z]=cap(xAt(u,1),1)
   const end=mix(z,-5.2,v)
   const h=3.761+cabLift(1)*cabBlend(end)+(y-3.761-cabLift(1))*T.MathUtils.smoothstep(-end,5.86,7.02)
   return [x,h,end]
  })
  const seal=both(m.rubber)
  surface(p,seal,36,1,(u,v)=>{
    const x=s*mix(1.109,width,Math.sin(pi/2*u))
    return front(x,top(x)-.02*(1-v),.005)
  })
  const line=cap(width,0)[2]
  box(p,m.rubber,s*(width+.002),edge-.01,(line-5.824)/2,.009,.019,-line-5.824,.003)
  surface(p,seal,1,16,(u,v)=>{
    const [x,y]=sideTop(v)
    return [s*(x+.002),y+cabLift(v)+.003,-7.226+.161*v+.009*u]
  })
 }
}
function forwardGlass(p,m,blue,key){
 const border=both(m.black)
 for(const s of sides){
  const skin=(u,v)=>pane(s*mix(halfPane(v),width,Math.sin(u*pi/2)),v)
  surface(p,blue,32,28,(u,v)=>skin(u,v*v))
  surface(p,blue,4,22,(u,v)=>{
    const [x,y,z]=pane(s*width,v)
    return [x,y,mix(z,-7.145,u)]
  })
  surface(p,border,2,38,(u,v)=>{
    const t=v*v
    return pane(s*(halfPane(t)-.05*u),t,.004)
  })
  // Deep interior return following the raked and bowed jambs.
  surface(p,both(m.trim),2,30,(u,v)=>{
    const t=v*v
    return pane(s*(halfPane(t)-.003*u),t,-.122*u)
  })
  surface(p,both(m.liner),2,30,(u,v)=>{
    const t=v*v
    return pane(s*(halfPane(t)+.115*u),t,-.12)
  })
  surface(p,both(m.liner),6,20,(u,v)=>{
   const x=mix(halfPane(v)+.027,1.343,u)
   return [s*x,mix(2.528,3.475,v),mix(pane(x,v,-.116)[2],-7.455,u)]
  })
  for(const t of [.22,.86]){
    const [x,y,z]=pane(s*(halfPane(t)+.062),t,-.124)
    screw(p,m,x,y,z,.009)
  }
  for(const h of [0,1])surface(p,border,18,1,(u,v)=>{
    const t=h?v*.07+.93:v*.051
    return pane(s*(halfPane(t)-.003)*u,t,.0045)
  })
 }
 const scratch=glass(p,0,0,0,1,1,true)
 p.remove(scratch)
 // The denser exterior reflection faces outward only. The driver looks out
 // through the same opening, including the bottom radii and upper arc.
 const renderPane=(mat,d)=>surface(p,mat,40,28,(u,v)=>pane((2*u-1)*halfPane(v*v),v*v,d),true)
 scratch.material.userData.paneId='windshield-'+key
 renderPane(scratch.material,0)
 const reflection=plain(0x465b66,.51,.099,{transparent:true,opacity:.894,depthWrite:false,envMapIntensity:2.61,side:T.FrontSide})
 renderPane(reflection,.001)
 for(const s of sides){
  surface(p,border,4,1,(u,v)=>pane(s*(.718+u*.145),.869+v*.067,.005))
 }
 // Roller blind, lintel and padded lower rim.
 box(p,m.trim,0,3.486,-7.678,2.185,.14,.164,.022)
 box(p,m.liner,0,3.555,-7.599,2.24,.157,.15,.029);box(p,m.graphite,0,3.414,-7.688,2.144,.059,.073,.021)
 cyl(p,m.iron,0,3.376,-7.674,.011,2.116,12,'x')
 box(p,m.rubber,0,3.36,-7.66,.102,.018,.014,.006)
 box(p,m.body,0,2.022,-7.995,2.363,1.04,.082,.022)
 box(p,m.trim,0,2.523,-7.838,2.224,.106,.27,.026)
 box(p,m.graphite,0,2.577,-7.847,2.206,.021,.274,.009)
}
function wiper(q,c,m){
 const blade=group(c,0,-1.52,6.85)
 const pivotY=2.415
 for(const x of [-.032,.032])cyl(q,m.black,x,pivotY,-depth(pivotY)-.044,.027,.087,16,'z')
 const arms=sides.map(s=>{
  const root=group(blade,s*.032,pivotY,-depth(pivotY)-.086)
  root.rotation.x=Math.atan(.247)
  const arm=group(root)
  beam(arm,m.black,[0,0,0],[.177,.412,0],.014)
  beam(arm,m.black,[.177,.412,0],[.32,.68,0],.009)
  cyl(arm,m.iron,.32,.68,0,.019,.027,16,'z')
  return arm
 })
 const rubber=group(blade,.32,3.075,-7.998)
 const q2=group(rubber)
 q2.rotation.x=Math.atan(.247)
 box(q2,m.black,0,-.071,.043,.018,.725,.018,.004)
 for(const s of sides)beam(q2,m.graphite,[0,0,0],[0,s*.269-.069,.043],.009)
 bake(rubber)
 return s=>{
  const a=s.wiper?.646*(1-Math.cos((s.clock-(s.sweep||0))*3.72)):0
  for(const arm of arms)arm.rotation.z=a
  const x=.32*Math.cos(a)-.68*Math.sin(a),y=pivotY+(.32*Math.sin(a)+.68*Math.cos(a))*.971
  rubber.position.set(x,y,-depth(y)+curve(x)-.065)
 }
}
export function windshield(shell,c,m,key){
 const p=group(shell,0,-1.52,6.85)
 const blue=both(m.inkBlue),al=both(m.al)
 // The lower moulding and the glass share a single rake.
 for(const s of sides){
  surface(p,al,38,7,(u,v)=>front(s*width*Math.sin(u*pi/2),mix(1.431,belt,v)))
  surface(p,al,3,7,(u,v)=>{
    const y=mix(1.431,belt,v)
    return [s*width,y,mix(-depth(y)+curve(width),-7.144,u)]
  })
  surface(p,blue,32,1,(u,v)=>front(s*width*Math.sin(u*pi/2),mix(1.388,1.431,v)))
  const f=group(p,s*1.517,0,0,s*pi/2)
  const a=group(f);a.scale.x=s
  box(a,m.inkBlue,7.505,1.151,-.047,.745,.558,.093,.012)
  box(a,m.inkBlue,7.505,1.412,-.048,.736,.045,.095)
  // Recesses in the skirt below the door, with dark tread wells.
  for(const [x,w] of [[6.44,.2],[7.04,.2]])box(a,m.inkBlue,x,1.149,-.041,w,.562,.096)
  for(const [y,h] of [[.923,.114],[1.202,.157],[1.47,.108]])box(a,m.inkBlue,6.74,y,-.041,.41,h,.096)
  box(a,m.inkBlue,6.74,1.431,-.076,.814,.167,.08);box(a,m.frame,6.74,1.146,-.193,.779,.73,.027)
  for(const t of sides){
    const x=6.74+t*.448
    box(a,m.inkBlue,x,1.376,-.049,.082,.519,.102)
    box(a,m.al,x,2.011,-.049,.082,1.153,.103)
    box(a,m.inkBlue,x,2.925,-.049,.082,.675,.103)
    box(a,m.frame,x,2.017,-.003,.064,1.948,.012,.012)
  }
  box(a,m.inkBlue,6.74,3.29,-.042,.857,.102,.085,.011)
  box(a,m.graphite,6.74,3.324,-.016,.9,.026,.057,.006)
  box(a,m.inkBlue,6.74,3.338,-.014,.918,.016,.063,.008)
  label(f,s*7.497,1.33,.005,.422,.061,'DKV: PRAHA',null,'#fdfced')
  label(f,s*7.495,1.105,.005,.361,.134,'R   128 t     P   104 t|G    82 t   •    200','#1350a2','#f1f3eb',true)
  label(f,s*6.138,2.974,.011,.078,.157,c.rotation.y?'2':'1',null,'#eeefec')
  box(a,m.inkBlue,6.073,3.012,.003,.075,.132,.029,.006)
  label(f,s*6.13,1.08,.009,.101,.062,'TBO',null,'#fff')
 }
 canopy(p,blue,m)
 forwardGlass(p,m,blue,key)
 return wiper(p,c,m)
}


function serviceLid(p,m){
 // The centre moulding flares out above the headlight recesses and
 // has rolled corners at the bottom, unlike a rectangular access plate.
 const edge=t=>.51-.085*(1-Math.sqrt(Math.max(0,1-(1-Math.min(1,t/.095))**2)))+.082*Math.max(0,t-.534)/.466
 const draw=(mat,delta,d)=>surface(p,both(mat),24,32,(u,v)=>front((2*u-1)*(edge(v)+delta),1.498-delta+v*(.85+2*delta),d))
 draw(m.trim,.006,.003)
 draw(m.al,0,.0056)
 for(const s of sides){
  for(const y of [1.579,2.067,2.303]){
   const x=s*(edge((y-1.498)/.85)-.055)
   const [,yy,z]=front(x,y,.007)
   cyl(p,m.graphite,x,yy,z,.007,.006,10,'z')
  }
 }
 const mount=(mat,d,h)=>surface(p,both(mat),14,4,(u,v)=>front((2*u-1)*(.338+h),2.355+(.199+h)*v,d))
 mount(m.graphite,.003,.006)
 mount(m.al,.005,.001)
 for(const a of [-.297,-.149,.148,.297])for(const y of [2.391,2.529])cyl(p,m.black,a,y,front(a,y,.006)[2],.006,.007,8,'z')
 const frontPlate=group(p,0,1.755,-depth(1.755)-.011,pi)
 frontPlate.rotation.order='YXZ';frontPlate.rotation.x=-Math.atan(.247)
 label(frontPlate,0,0,.002,.599,.142,m.number||'380 001-8','#c12617','#fff5e3',false)
 brand(frontPlate,0,.409,.001,.329,.177)
 for(const k of sides){
  const u=k*.398
  pipe(frontPlate,m.black,[[u,.534,-.008],[u,.534,.052],[u,.298,.05],[u,.298,-.008]],.019,.025)
  for(const y of [.301,.531])cyl(frontPlate,m.graphite,u,y,.003,.024,.021,12,'z')
 }
}
function lampUnit(p,m,flood,s){
 const x=s*.86,y=1.773
 const l=group(p,x,y,-depth(y)+curve(x)-.006,pi)
 l.rotation.order='YXZ'
 l.rotation.y=pi-s*.061;l.rotation.x=-Math.atan(.247)
 box(l,m.rim,0,0,.002,.571,.377,.016,.009)
 box(l,m.al,0,0,.009,.559,.364,.013,.008)
 box(l,m.rubber,0,0,.016,.498,.308,.011,.007)
 box(l,m.graphite,0,0,.024,.476,.282,.008,.006)
 for(const k of sides){
  const a=group(l,.11*k,0,.021)
  const outer=k===-s
  cyl(a,m.iron,0,0,.009,.098,.014,32,'z')
  cyl(a,outer?m.black:m.rim,0,0,.019,.092,.008,32,'z')
  ring(a,m.steel,0,0,.023,.092,.005,'z')
  if(outer){
   cyl(a,m.burgundy,0,0,.024,.088,.005,32,'z')
   cyl(a,flood,0,0,.028,.08,.004,32,'z')
   for(const n of [12,22,27]){
    const r=n===12?.042:n===22?.062:.078
    for(let i=0;i<n;i++){
      const b=i*2*pi/n
      cyl(a,m.chalk,Math.sin(b)*r,Math.cos(b)*r,.031,.004,.004,6,'z')
    }
   }
   cyl(a,m.iron,0,0,.032,.031,.007,16,'z')
  }else{
   for(let j=0;j<12;j++){
    const b=j*pi/6
    beam(a,m.steel,[.031*Math.sin(b),.031*Math.cos(b),.029],[.082*Math.sin(b),.082*Math.cos(b),.022],.003,5)
   }
   ring(a,m.trim,0,0,.029,.06,.008,'z')
   cyl(a,m.black,0,0,.03,.044,.009,30,'z')
   cyl(a,flood,0,0,.038,.033,.011,24,'z')
   ring(a,m.chalk,0,0,.036,.034,.003,'z')
   box(a,m.rim,0,0,.043,.144,.012,.008)
  }
  for(const j of [-1,0,1])screw(l,m,.239*j,.168*k,.018,.007)
 }
 face(l,plain(0x758d97,.63,.089,{opacity:.37,transparent:true,depthWrite:false,envMapIntensity:2.7}),0,0,.05,.488,.293)
 box(l,m.steel,-.329*s,0,.041,.087,.078,.099,.009)
}
export function lenses(shell,m,flood){
 const p=group(shell,0,-1.52,6.85)
 serviceLid(p,m)
 const patch=(mat,a,b,w,d)=>surface(p,both(mat),10,10,(u,v)=>cap((2*u-1)*w,mix(a,b,v),d))
 patch(m.trim,.112,.724,.191,.005)
 patch(m.steel,.132,.702,.178,.009)
 patch(m.graphite,.161,.672,.158,.012)
 // Headlight reflector and separate optical centre follow the arched cover.
 const radial=(mat,r0,r1,h)=>surface(p,both(mat),36,2,(u,v)=>{
   const a=pi*2*u,r=mix(r0,r1,v)
   return cap(r*Math.cos(a),.404+r*Math.sin(a)*1.78,h)
 })
 radial(m.steel,.088,.106,.015)
 radial(m.rim,.077,.089,.016)
 radial(flood,0,.078,.017)
 patch(plain(0xa6c0cd,.28,.099,{transparent:true,opacity:.38,depthWrite:false,envMapIntensity:1.75}),.15,.689,.167,.022)
 for(const s of sides){
   lampUnit(p,m,flood,s)
   const rail=(x,y,d)=>front(s*x,y,d)
   pipe(p,m.rim,[rail(.486,2.534,0),rail(.486,2.534,.071),rail(.873,2.534,.071),rail(1.171,2.534,.066),rail(1.171,2.534,-.012)],.014,.028)
   pipe(p,m.rim,[rail(1.397,1.467,.002),rail(1.397,1.467,.082),rail(1.397,2.124,.082),rail(1.397,2.124,-.01)],.014,.048)
   const plug=group(p,.672*s,2.405,front(.672,2.405)[2],pi)
   plug.rotation.order='YXZ';plug.rotation.x=-Math.atan(.247)
   box(plug,m.frame,0,0,.018,.138,.154,.055,.012)
   box(plug,m.rim,0,0,.061,.113,.132,.068,.011)
   box(plug,m.al,0,0,.097,.097,.114,.03,.009)
   box(plug,s>0?m.red:m.inkBlue,0,.002,.113,.093,.014,.003)
   cyl(plug,m.iron,0,.054,.096,.011,.112,10,'x')
 }
}
export function stairs(p,m){
 const {x:reach,z:offset,radius:r}=boardingRail
 for(const s of sides){
   const q=group(p,0,0, .11)
   for(let j=0;j<4;j++){
     const x=s*1.387,y=[-1.29,-.88,-.46,0][j]
     box(q,m.frame,x,y-.03,0,.224,.051,.729)
     for(let k=-4;k<=4;k++)box(q,m.rim,x+k*.025,y-.007,0,.009,.014,.736)
     for(let k=-13;k<=13;k++)box(q,m.iron,x,y-.01,k*.027,.226,.007,.009)
     box(q,m.steel,x+s*.112,y-.019,0,.009,.029,.729)
   }
   for(const a of sides){
     beam(q,m.frame,[1.33*s,-1.335,a*.371],[1.331*s,.013,a*.371],.035,8)
     beam(q,m.frame,[1.339*s,-1.307,a*.372],[1.206*s,-1.135,a*.372],.027,8)
     const z=a*offset
     // The bends terminate in sockets above two rubber-backed base plates.
     // Keep the entire length between them open for a gloved hand.
     pipe(q,m.rim,[[1.543*s,-.43,z],[reach*s,-.43,z],[reach*s,1.51,z],[1.543*s,1.51,z]],r,.029,22)
     for(const y of [-.43,1.51]){
       box(q,m.black,s*1.526,y,z,.008,.145,.071,.003)
       box(q,m.iron,s*1.534,y,z,.011,.136,.065,.005)
       cyl(q,m.rim,s*1.545,y,z,.027,.014,18,'x')
       for(const sign of sides){
         cyl(q,m.frame,s*1.541,y+.049*sign,z,.009,.004,14,'x')
         cyl(q,m.rim,s*1.546,y+.049*sign,z,.0068,.007,6,'x')
       }
     }
   }
 }
}





