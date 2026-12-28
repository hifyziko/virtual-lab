import * as T from 'three'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
import {mergeGeometries} from './vendor/BufferGeometryUtils.js'

export const TAU=Math.PI*2
export function group(parent,x=0,y=0,z=0,ry=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.rotation.y=ry
  parent.add(g)
  return g
}
export function part(parent,material,geometry,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
const cache=new Map()
function reuse(key,make){
  if(!cache.has(key))cache.set(key,make())
  return cache.get(key)
}
export function box(p,m,x,y,z,w,h,d,r=0){
  let g=reuse([w,h,d,r,m.userData.tile].join(),()=>{
    const geom=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
    // Měřítko textury je v metrech, včetně bočních ploch.
    const {uv,normal}=geom.attributes,t=m.userData.tile
    if(t)for(let i=0;i<uv.count;i++){
      const u=Math.abs(normal.getX(i))>.65?d:w,v=Math.abs(normal.getY(i))>.65?d:h
      uv.setXY(i,uv.getX(i)*u/t,uv.getY(i)*v/t)
    }
    return geom
  })
  return part(p,m,g,x,y,z)
}
export function cyl(p,m,x,y,z,r,h,n=32,axis='y',rt=r){
  const g=reuse('C'+[r,h,n,rt,m.userData.tile].join(),()=>{
    const geom=new T.CylinderGeometry(rt,r,h,n)
    const {uv,normal}=geom.attributes,t=m.userData.tile
    if(t)for(let i=0;i<uv.count;i++){
      const cap=Math.abs(normal.getY(i))>.8
      uv.setXY(i,uv.getX(i)*(cap?r*2:TAU*r)/t,uv.getY(i)*(cap?r*2:h)/t)
    }
    return geom
  })
  const a=part(p,m,g,x,y,z)
  if(axis==='x')a.rotation.z=-Math.PI/2
  if(axis==='z')a.rotation.x=Math.PI/2
  return a
}
export function ring(p,m,x,y,z,r,t,axis='y',n=48){
  const o=part(p,m,reuse('R'+[r,t,n].join(),()=>new T.TorusGeometry(r,t,8,n)),x,y,z)
  if(axis==='y')o.rotation.x=-Math.PI/2
  if(axis==='x')o.rotation.y=Math.PI/2
  return o
}
export function beam(p,m,a,b,r,n=10){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
  const o=cyl(p,m,...u.lerp(v,.5).toArray(),r,dir.length(),n)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  return o
}
// Přímé úseky s plynulými koleny. Poloměr je omezen délkou kratší větve.
export function pipe(p,m,points,r,bend=.22){
  const path=new T.CurvePath(),pts=points.map(a=>new T.Vector3(...a))
  let a=pts[0]
  for(let i=1;i<pts.length-1;i++){
    const b=pts[i],c=pts[i+1],d=Math.min(bend,b.distanceTo(a)*.67,b.distanceTo(c)*.48)
    const u=b.clone().lerp(a,d/b.distanceTo(a)),v=b.clone().lerp(c,d/b.distanceTo(c))
    path.add(new T.LineCurve3(a,u));path.add(new T.QuadraticBezierCurve3(u,b,v));a=v
  }
  path.add(new T.LineCurve3(a,pts.at(-1)))
  return part(p,m,new T.TubeGeometry(path,Math.min(220,Math.max(20,Math.ceil(path.getLength()/(bend*.24)))),r,12,false),0,0,0)
}
export function face(p,m,x,y,z,w,h,ry=0,rx=0){
  let a=part(p,m,new T.PlaneGeometry(w,h),x,y,z)
  a.rotation.set(rx,ry,0,'YXZ')
  return a
}
// Sdružit pouze nepohyblivé díly jednoho celku. Souřadnice zůstávají lokální.
export function bake(root,cast=true){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(),buckets=new Map()
  root.traverse(o=>{
    if(!o.isMesh)return
    if(!buckets.has(o.material))buckets.set(o.material,[])
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    buckets.get(o.material).push(g)
  })
  root.clear()
  for(let [m,parts] of buckets){
    const g=mergeGeometries(parts,false)
    const mesh=part(root,m,g,0,0,0)
    mesh.castShadow=cast&&!m.transparent&&!m.isMeshBasicMaterial
    mesh.receiveShadow=!m.transparent
  }
  cache.clear()
  return root
}

