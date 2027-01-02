

export function conductorProfile(n){
 const outer=[[-.015,-.0095],[.015,-.0095],[.0165,-.008],[.0165,.008],[.015,.0095],[-.015,.0095],[-.0165,.008],[-.0165,-.008]]
 const hole=Array.from({length:n},(_,i)=>[.009*Math.cos(2*Math.PI*i/n),.0056*Math.sin(2*Math.PI*i/n)])
 return {outer,hole}
}
export function coil({T,tau,lod,put,arc},pole,index,halfAngle){
 const reach=3.423+index*.094
 const corner=.066+index*.017
 const steps=[7,5,3][lod]
 const {outer,hole}=conductorProfile([12,10,8][lod])
 for(let layer=0;layer<6;layer++){
  const r=.4825+.021*layer
  const path=[]
  for(let cornerIndex=0;cornerIndex<4;cornerIndex++){
   const sx=[1,-1,-1,1][cornerIndex],sa=[1,1,-1,-1][cornerIndex]
   const x=sx*(reach-corner),y=sa*(r*halfAngle-corner)
   for(let j=0;j<=steps;j++){
    const a=(cornerIndex+j/steps)*Math.PI/2
    path.push([x+corner*Math.cos(a),y+corner*Math.sin(a),a])
   }
   if(cornerIndex%2){

    const n=Math.ceil(Math.abs(2*y/r)*[30,22,14][lod])
    for(let j=1;j<n;j++)path.push([sx*reach,y*(1-2*j/n),sx===1?0:Math.PI])
   }
  }
  const pos=[],tri=[]
  function surface(profile,inside){
   const start=pos.length/3,m=profile.length
   for(let j=0;j<path.length;j++){
    const [x,y,a]=path[j]
    for(let k=0;k<m;k++){
     const [w,h]=profile[k]
     const angle=pole+(y+w*Math.sin(a))/r,R=r+h
     pos.push(x+w*Math.cos(a),R*Math.cos(angle),R*Math.sin(angle))
     const A=start+j*m+k,B=start+j*m+(k+1)%m
     const C=start+((j+1)%path.length)*m+k,D=start+((j+1)%path.length)*m+(k+1)%m
     if(inside)tri.push(A,C,B,B,C,D)
     else tri.push(A,B,C,B,D,C)
    }
   }
  }
  function emit(material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setIndex(tri.slice());g.computeVertexNormals()
   put('field',material,g)
   pos.length=tri.length=0
  }
  surface(outer,false)
  emit('wire')
  surface(hole,true)
  emit('channel')

 }

 for(const s of [-1,1]){
  if(index<7)for(const d of [-.57,0,.57]){
   const a=pole+halfAngle*d
   arc('field','spacer',s*(reach+.047),.060,.476,.596,a-.045,a+.045)
  }
  for(const direction of [-1,1]){
   const a=pole+halfAngle*direction
   const l=reach-corner-3.328
   if(l>.08&&(direction<0||index<7))arc('field','spacer',s*(3.327+l/2),l-.003,.476,.594,a+.035,a+.086)
  }
 }
}



