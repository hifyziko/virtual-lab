import * as T from 'three'
import {part,cyl as cylinder,box as cuboid,ring as torus} from '../../src/engine/parts.js'
// Rovné části madel používají jen krajní profily. Podrobnější dělení je v kolenech.
export function pipe(parent,material,points,r,bend=.22,segments){
 const pts=points.map(a=>new T.Vector3(...a)),rows=[pts[0]]
 for(let j=1;j<pts.length-1;j++){
   const a=pts[j-1],b=pts[j],c=pts[j+1]
   const u=b.distanceTo(a),v=b.distanceTo(c),d=Math.min(bend,.45*u,.45*v)
   const start=b.clone().lerp(a,d/u),end=b.clone().lerp(c,d/v)
   for(let k=0;k<=5;k++){
     const t=k/5
     rows.push(start.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(end,t*t))
   }
 }
 rows.push(pts.at(-1))
 const n=segments??(r<.01?6:9),positions=[],normals=[],uv=[],tri=[]
 let tangent
 for(const [j,v] of rows.entries()){
   const axis=rows[Math.min(j+1,rows.length-1)].clone().sub(rows[Math.max(j-1,0)]).normalize()
   if(!tangent)tangent=Math.abs(axis.x)>.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0)
   const right=new T.Vector3().crossVectors(axis,tangent).normalize()
   tangent=new T.Vector3().crossVectors(right,axis).normalize()
   for(let k=0;k<=n;k++){
     const a=2*Math.PI*k/n,normal=tangent.clone().multiplyScalar(Math.cos(a)).addScaledVector(right,Math.sin(a))
     positions.push(...v.clone().addScaledVector(normal,r).toArray());normals.push(...normal.toArray())
     uv.push(k/n,j/(rows.length-1))
     const h=j*(n+1)+k
     if(j&&k)tri.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
   }
 }
 const g=new T.BufferGeometry()
 for(const [name,vals,size] of [['position',positions,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(vals,size))
 g.setIndex(tri)
 return part(parent,material,g,0,0,0)
}
export function box(p,m,x,y,z,w,h,d,r=0){
 return cuboid(p,m,x,y,z,w,h,d,r<.006?0:r)
}
export function cyl(p,m,x,y,z,r,h,n=32,axis='y',rt=r){
 return cylinder(p,m,x,y,z,r,h,Math.min(n,r<.01?9:r<.021?14:r<.052?18:32),axis,rt)
}
export function ring(p,m,x,y,z,r,t,axis='y',n=48){
 return torus(p,m,x,y,z,r,t,axis,Math.min(n,r<.061?18:30))
}
