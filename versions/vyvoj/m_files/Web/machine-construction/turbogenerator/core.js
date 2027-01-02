

export function statorCore({T,tau,lod,put,radial},slots){
 const pitch=tau/slots,step=.105,gap=.022,half=(step-gap)/2
 const polar=(a,r,t=0)=>new T.Vector2(r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a))
 const bore=.7035,slotHalf=.026,lip=Math.asin(slotHalf/bore)
 const n=slots*(lod===0?4:2)
 const outer=Array.from({length:n},(_,i)=>polar(i*tau/n,1.411))
 const inner=[]
 for(let i=0;i<slots;i++){
  const a=(i+.5)*pitch
  inner.push(polar(a-lip,bore),polar(a,.987,-slotHalf),polar(a,1.006,-.022),
   polar(a,1.006,.022),polar(a,.987,slotHalf),polar(a+lip,bore),polar(a+pitch/2,bore))
 }

 inner.reverse()
 const pos=[],normal=[],ix=[]
 const points=outer.concat(inner),count=points.length
 for(const sign of [-1,1])for(const v of points){
  pos.push(sign*half,v.x,v.y);normal.push(sign,0,0)
 }
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(outer,[inner])){
  ix.push(c,b,a,a+count,b+count,c+count)
 }
 function walls(path,pos,normal,ix){
 for(let i=0;i<path.length;i++){
  const a=path[i],b=path[(i+1)%path.length],k=pos.length/3
  const side=new T.Vector2(b.y-a.y,a.x-b.x).normalize()
  for(const x of [-half,half])for(const v of [a,b]){
   const norm=path===outer?v.clone().normalize():side
   pos.push(x,v.x,v.y);normal.push(0,norm.x,norm.y)
  }
  ix.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 }
 walls(inner,pos,normal,ix)
 const pv=[],nv=[],iv=[]
 walls(outer,pv,nv,iv)

 const rim=new T.BufferGeometry()
 rim.setAttribute('position',new T.Float32BufferAttribute(pv,3))
 rim.setAttribute('normal',new T.Float32BufferAttribute(nv,3))
 rim.setIndex(iv)
 const packet=new T.BufferGeometry()
 packet.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 packet.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 packet.setIndex(ix)
 for(let i=0;i<64;i++){
  put('core','packet',packet.clone(),(i-31.5)*step)
  put('core','rib',rim.clone(),(i-31.5)*step)
  if(i===63)continue

  for(let j=0;j<slots;j++)radial('core','steel',(i-31)*step,1.057,j*pitch,gap-.0002,.677,.008)
 }
 for(let i=0;i<slots;i++)radial('core','tie',0,.714,(i+.5)*pitch,6.686,.021,.041)
}

