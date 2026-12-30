import * as T from 'three'
import {part,group,box,cyl,ring,bake,TAU} from '../../src/engine/parts.js'
import {plain} from '../../src/engine/materials.js'

const shell=plain(0x364048,.04,.47), pad=plain(0x1e2529,.01,.68)
const amber=plain(0xe46c20,.03,.43), hole=plain(0x070b0e,0,.92)

// Profily výlisku v mm. Oblouk rukojeti nechává prostor pro prsty u kolébky.
function body(h){
 const rows=[
  [-110,16,12,1],[-109,22,17,2],[-106,26,21,3],[-100,28,23,4],
  [-88,29,25,5],[-78,28,25,5],[-68,26,22,3],[-57,23,18,0],
  [-44,21,16,-3],[-25,19,15,-5],[0,19,15,-6],[32,20,15,-5],
  [48,21,16,-3],[59,23,19,0],[69,26,23,4],[79,29,25,5],
  [91,29,25,5],[101,28,23,4],[106,25,21,3],[109,21,16,2],[110,15,12,1]
 ]
 const pos=[],idx=[],n=32
 const round=a=>Math.sign(a)*Math.pow(Math.abs(a),.68)
 rows.forEach(([y,w,d,z],j)=>{
  for(let i=0;i<n;i++){
   const a=TAU*i/n
   pos.push(.001*w*round(Math.sin(a)),.001*y,.001*(z+d*round(Math.cos(a))))
   if(j){
    const l=j*n+i,r=j*n+(i+1)%n
    idx.push(l-n,r-n,l,r-n,r,l)
   }
  }
 })
 const k=(rows.length-1)*n
 for(let i=1;i<n-1;i++)idx.push(0,i+1,i,k,k+i,k+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(idx);g.computeVertexNormals()
 part(h,shell,g,0,0,0)
}

// Svisle, čelní plocha k obličeji +Z. Šňůra navazuje v (0,-.139,0).
export function handset(parent,m){
 const h=group(parent)
 body(h)
 for(const s of [-1,1]){
  const y=.085*s
  cyl(h,pad,0,y,.027,.023,.013,32,'z',.021)
  ring(h,pad,0,y,.034,.0188,.0037,'z',32)
  cyl(h,hole,0,y,.0336,.0156,.001,28,'z')
  if(s>0){
   for(let j=-3;j<=3;j++)box(h,shell,0,y+j*.004,.0347,.0305*Math.sqrt(1-(j/4)**2),.00235,.0016,.0007)
  }else{
   cyl(h,shell,0,y,.0346,.0152,.0014,28,'z')
   for(let j=0;j<3;j++)for(let i=0;i<1+6*j;i++){
    const a=TAU*i/(1+6*j)
    cyl(h,hole,.0055*j*Math.sin(a),y+.0055*j*Math.cos(a),.0354,.00165,.0006,8,'z')
   }
  }
  // Zapouštěné šrouby na zádech korpusu a žebra proti sklouznutí.
  for(const x of [-.018,.018]){
   cyl(h,hole,x,y,-.0179,.0038,.0035,16,'z')
   cyl(h,m.iron,x,y,-.0196,.00245,.0009,12,'z')
   box(h,hole,x,y,-.0201,.0039,.00065,.0003).rotation.z=.62*s
  }
  for(let j=-2;j<=2;j++)box(h,pad,0,y+.004*j,-.0202,.020,.0018,.0016,.0006)
 }
 // Boční klíčování vysílače s vystouplým hmatníkem.
 box(h,pad,.019,.016,-.005,.009,.057,.024,.004)
 box(h,amber,.023,.017,-.005,.005,.046,.017,.0023)
 for(let j=-3;j<=3;j++)box(h,amber,.0257,.017+j*.004,-.005,.0013,.0015,.012,.0006)
 for(let j=0;j<6;j++)box(h,pad,-.018,-.033+.011*j,-.005,.0045,.002,.017,.001)
 cyl(h,pad,0,-.111,0,.010,.008,20,'y',.012)
 cyl(h,pad,0,-.126,0,.0048,.026,16,'y',.008)
 for(let i=0;i<5;i++)cyl(h,m.black,0,-.116-.0045*i,0,.009-i*.00075,.0028,16)
 return bake(h)
}

// Ovládací pult se při sloučení vyprázdní. Kotvy proto žijí v soustavě
// stanoviště, mimo pult i jeho nestejnoměrně škálovaného rodiče.
function marker(o,seat,name,u,v,w,sign){
 o.updateWorldMatrix(true,false)
 seat.updateWorldMatrix(true,false)
 const local=seat.matrixWorld.clone().invert().multiply(o.matrixWorld)
 const x=new T.Vector3(sign,0,0).transformDirection(local)
 const y=new T.Vector3(0,1,0).transformDirection(local)
 const z=new T.Vector3().crossVectors(x,y).normalize()
 y.crossVectors(z,x).normalize()
 const anchor=group(seat)
 anchor.name=name
 anchor.position.set(u,v,w).applyMatrix4(local)
 anchor.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}

export function fitReceiver(o,m,unit,seat){
 const c=group(o,-.125,0,0)
 box(c,shell,0,0,.080,.082,.211,.012,.005)
 for(const s of [-1,1]){
  const y=.085*s
  box(c,pad,0,y,.088,.072,.054,.013,.005)
  ring(c,m.black,0,y,.094,.018,.0027,'z',28)
  for(const x of [-1,1]){
   box(c,shell,.037*x,y,.111,.010,.041,.060,.004)
   box(c,pad,.034*x,y,.128,.005,.032,.018,.0018)
   box(c,shell,.019*x,.114*s,.112,.021,.009,.059,.004)
   cyl(c,m.gold,.006*x,y,.096,.0027,.005,12,'z')
  }
 }
 box(c,m.black,0,.042,.093,.017,.011,.021,.003)
 const jack=unit===1?-.061:.13
 cyl(o,m.iron,jack,-.081,.084,.013,.014,6,'z')
 cyl(o,m.black,jack,-.081,.102,.010,.034,20,'z',.006)
 for(let i=0;i<4;i++)cyl(o,pad,jack,-.081,.094+i*.005,.011-i*.001,.0035,16,'z')
 if(unit===1){
  marker(o,seat,'cab1RadioDock',-.125,0,.135,-1)
  marker(o,seat,'cab1RadioSocket',jack,-.081,.119,1)
  return
 }
 const h=handset(o,m)
 h.position.set(-.125,0,.135);h.rotation.y=Math.PI
 const curve=new T.CatmullRomCurve3([
  [-.125,-.139,.135],[-.12,-.19,.137],[-.06,-.289,.16],[.029,-.308,.178],
  [.106,-.236,.168],[.13,-.113,.154],[.13,-.081,.119]
 ].map(a=>new T.Vector3(...a)))
 const pts=[]
 for(let i=0;i<=300;i++){
  const t=i/300,a=t*TAU*20,r=.009*T.MathUtils.smoothstep(Math.min(t,1-t),.045,.13)
  const p=curve.getPointAt(t),axis=curve.getTangentAt(t)
  const side=new T.Vector3(0,0,1).cross(axis).normalize()
  p.addScaledVector(side,r*Math.cos(a)).addScaledVector(side.crossVectors(axis,side),r*Math.sin(a))
  pts.push(p)
 }
 part(o,m.black,new T.TubeGeometry(new T.CatmullRomCurve3(pts),300,.0034,6,false),0,0,0)
}
