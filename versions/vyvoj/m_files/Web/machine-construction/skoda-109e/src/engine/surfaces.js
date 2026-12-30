// Offset only overlapping flat faces, never an entire mesh or an adjoining edge.
// Positions from bake() are independent vertices. Shared and indexed geometry
// is deliberately left alone. All comparisons are in metres in world space.
import * as T from 'three'
export function separateFaces(root,apply=true,visibleOnly=false){
 const each=visibleOnly?root.traverseVisible.bind(root):root.traverse.bind(root)
 const planes=new Map(),usage=new Map(),eps=.000015
 const report={faces:0,overlaps:0,displaced:0,maxOffset:0}
 root.updateMatrixWorld(true)
 each(o=>{if(o.isMesh)usage.set(o.geometry,1+(usage.get(o.geometry)||0))})
 const pt=new T.Vector3(),v=new Float64Array(18)
 each(o=>{
  if(!o.isMesh||o.geometry.index||usage.get(o.geometry)>1||o.material.transparent||o.isSkinnedMesh)return
  const p=o.geometry.attributes.position
  if(!p||p.isInterleavedBufferAttribute)return
  const a=p.array,world=o.matrixWorld,inv=world.clone().invert().elements
  for(let i=0;i+17<a.length;i+=9){
    // Cheap reject for unrelated groups of triangles.
    if(a[i+3]!==a[i+9]||a[i+4]!==a[i+10]||a[i+5]!==a[i+11]||
       a[i+6]!==a[i+15]||a[i+7]!==a[i+16]||a[i+8]!==a[i+17])continue
    for(const j of [0,3,6,12]){
     pt.fromArray(a,i+j).applyMatrix4(world)
     v[j]=pt.x;v[j+1]=pt.y;v[j+2]=pt.z
    }
    for(let d=0;d<3;d++){
     const coord=v[d]
     if(Math.abs(coord-v[d+3])>eps||Math.abs(coord-v[d+6])>eps||Math.abs(coord-v[d+12])>eps)continue
     const u=(d+1)%3,w=(d+2)%3
     const left=Math.min(v[u],v[u+12]),right=Math.max(v[u],v[u+12])
     const bottom=Math.min(v[w],v[w+12]),top=Math.max(v[w],v[w+12])
     const area=(right-left)*(top-bottom)
     if(area<.000004)continue
     const signed=(v[u+3]-v[u])*(v[w+6]-v[w])-(v[w+3]-v[w])*(v[u+6]-v[u])
     if(Math.abs(Math.abs(signed)-area)>area*.00001)continue
     const sign=Math.sign(signed),key=Math.round(coord*40000)*8+2*d+(sign>0?1:0)
     let list=planes.get(key)
     if(!list)planes.set(key,list=[])
     list.push({left,right,bottom,top,area,inv,p,i,d,sign,level:0})
     report.faces++
     i+=9;break
    }
  }
 })
 for(const list of planes.values()){
  if(list.length<2)continue
  list.sort((a,b)=>a.left-b.left)
  for(let i=0;i<list.length-1;i++){
    const a=list[i]
    for(let k=i+1;k<list.length&&list[k].left<a.right-eps;k++){
      const b=list[k]
      if(b.top<=a.bottom+eps||b.bottom>=a.top-eps)continue
      report.overlaps++
      const [front,back]=a.area<=b.area?[a,b]:[b,a]
      ;(front.behind??=[]).push(back)
    }
  }
  if(!apply)continue
  // Larger surfaces form the substrate, with equal areas in stable reverse order.
  for(const a of list.reverse().sort((x,y)=>y.area-x.area)){
    if(!a.behind)continue
    for(const b of a.behind)a.level=Math.max(a.level,b.level+1)
    const {inv,p,i,d,sign}=a,dz=.00019*a.level*sign
    report.maxOffset=Math.max(report.maxOffset,Math.abs(dz))
    for(let j=0;j<18;j+=3)for(let k=0;k<3;k++)p.array[i+j+k]+=inv[d*4+k]*dz
    p.needsUpdate=true
    report.displaced++
  }
 }
 return report
}
