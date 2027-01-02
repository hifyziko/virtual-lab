import * as T from 'three'
import {RoundedBoxGeometry} from '../lipno-i/vendor/RoundedBoxGeometry.js'
import {mergeGeometries} from '../lipno-i/vendor/BufferGeometryUtils.js'
import {finish} from '../lipno-i/finish.js'
import {casing} from './casing.js'
import {stationary} from './stator.js'
import {rotating} from './rotor.js'
export const names={lower:'Spodní kostra',upper:'Horní kostra',ends:'Čelní příruby',springs:'Pružná pera',cage:'Vnitřní kostra',core:'Plechy statoru',insulation:'Izolace statorových tyčí',bars:'Vinutí statoru',braces:'Výztuhy čel',shaft:'Hřídel',rotor:'Těleso rotoru',field:'Budicí vinutí',keys:'Klíny',bands:'Bandáže',fans:'Ventilátory'}
export const moving=['rotor','shaft','field','keys','bands','fans']
export function assembly(lod,splitEnds=false){
 const root=new T.Group(),G={},tau=2*Math.PI,N=[144,96,64][lod],banks={}
 const labels=splitEnds?{...names,ends:'Přední příruba',rear:'Zadní příruba'}:names
 for(const k in labels){G[k]=new T.Group();G[k].name=labels[k];root.add(G[k]);banks[k]=new Map()}
 const palette={
  shell:[0x829398,.27,.39],rib:[0x9ca9aa,.24,.42],lip:[0x596a70,.42,.33],inner:[0xc5c9b5,.13,.39],
  channel:[0x45231a,.42,.55],spacer:[0xd0a457,.17,.48],wrap:[0xe5b537,.10,.46],lace:[0xfdf6d9,.08,.56],
  support:[0x638962,.17,.48],statorCopper:[0xd4763b,.56,.32],ivory:[0xe2debe,.11,.4],tie:[0xb8b497,.15,.46],resin:[0x874838,.22,.38],ins:[0x544539,.28,.4],
  packet:[0x242a2d,1,.48],lamination:[0x505b5e,.71,.39],bright:[0xc0caca,.86,.27],steel:[0x868f93,.82,.33],gun:[0x414951,.74,.34],
  dark:[0x191f23,.3,.49],wire:[0xad552a,.67,.34],bronze:[0xad8051,.71,.32],band:[0xa0a4a4,.83,.26]
 }

 function put(k,m,g,x=0,y=0,z=0,a=0){
  if(a)g.rotateX(a)
  g.translate(x,y,z)
  g.deleteAttribute('uv')
  if(splitEnds&&k==='ends'&&x<0)k='rear'
  const bank=banks[k]
  if(!bank.has(m))bank.set(m,[])
  bank.get(m).push(g.index?g:g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i)))
 }
 function box(k,m,x,y,z,l,h,w,a=0,b=0){
  put(k,m,b&&lod<2?new RoundedBoxGeometry(l,h,w,1,b):new T.BoxGeometry(l,h,w),x,y,z,a)
 }
 function radial(k,m,x,r,a,l,h,w,b=0){box(k,m,x,r*Math.cos(a),r*Math.sin(a),l,h,w,a,b)}
 function cyl(k,m,x,y,z,r,l,a=null,n=16){
  const g=new T.CylinderGeometry(r,r,l,n)
  if(a===null)g.rotateZ(Math.PI/2)
  put(k,m,g,x,y,z,a||0)
 }
 function ring(k,m,x,l,r,R,n=N){
  const p=[[r,-l/2],[R,-l/2],[R,-l/2],[R,l/2],[R,l/2],[r,l/2],[r,l/2],[r,-l/2]]
  const g=new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),n)
  for(let i=0;i<=n;i++)for(let j=0;j<8;j++){
   const a=tau*i/n,d=j<2?0:j<4?1:j<6?0:-1
   g.attributes.normal.setXYZ(i*8+j,d*Math.sin(a),j<2?-1:j===4||j===5?1:0,d*Math.cos(a))
  }
  g.rotateZ(-Math.PI/2);put(k,m,g,x)
 }
 function arc(k,m,x,l,r,R,a,b){
  const sh=new T.Shape()
  sh.absarc(0,0,R,a,b,false);sh.absarc(0,0,r,b,a,true);sh.closePath()
  const g=new T.ExtrudeGeometry(sh,{depth:l,bevelEnabled:false,curveSegments:Math.max(3,Math.ceil(N*(b-a)/tau/2))})
  g.rotateY(Math.PI/2);g.rotateX(Math.PI/2);put(k,m,g,x-l/2)
 }
 function tube(k,m,points,r,steps=32){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  put(k,m,new T.TubeGeometry(path,steps,r,[10,7,5][lod]))
 }
 const tools={T,tau,N,lod,put,box,radial,cyl,ring,arc,tube}
 casing(tools)
 const turn=stationary(tools),singleTurn=new T.Group()
 singleTurn.rotation.set(.105,.69,.13,'ZYX')
 rotating(tools)
 for(const [k,bank] of Object.entries(banks))for(const [id,list] of bank){
  const [color,metalness,roughness]=palette[id]
  const mat=new T.MeshStandardMaterial({color,metalness,roughness});mat.name=id;finish(mat)
  if(k==='bars'||k==='insulation')for(const [m,geometry] of turn)if(m===id)singleTurn.add(new T.Mesh(geometry,mat))
  const g=mergeGeometries(list);g.computeBoundingBox()
  const o=new T.Mesh(g,mat);o.name=labels[k]+' · '+id;G[k].add(o)
  list.length=0
 }
 return {root,G,singleTurn,spin(a){for(const k of moving)G[k].rotation.x=a},
 explode(f,s=0){
  for(const k in G){
   const p=G[k].position;p.set(0,0,0)
   if(moving.includes(k))p.x=s+f*10
   else if(k==='upper')p.y=4.8*f
   else if(['lower','springs'].includes(k))p.y=-4.5*f
   else if(k==='ends')p.x=-11*f
   else if(k==='cage')p.y=2.92*f
  }
 }}
}
