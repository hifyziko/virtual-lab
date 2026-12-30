import * as T from 'three'
import {part,group,box,cyl,beam,pipe} from '../../src/engine/parts.js'
const pi=Math.PI
// The two slot sides are ten pitches apart (22160-10-08, pp. 12–15).
// Form the head on a developed cylinder. Only the nose changes layers.
// Bend radii, wrapping and terminal exits are reconstructed, not tooling data.
const slot=pi/36
const profile=[
 // axial distance, circumferential position in slots, radius
 [.2275,0,.26527],[.239,0,.26527],[.245,.055,.2656],[.251,.226,.266],
 [.274,1.67,.268],[.296,3.05,.270],[.317,4.37,.272],
 [.321,4.61,.273],[.324,4.78,.276],[.326,4.91,.282],
 [.3265,5,.288],[.326,5.09,.294],[.324,5.22,.300],
 [.321,5.39,.302],[.317,5.63,.303],[.296,6.95,.300],
 [.274,8.33,.296],[.251,9.774,.290],[.245,9.945,.288],
 [.239,10,.28737],[.2275,10,.28737]
]
function tape(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')
 ctx.fillStyle='#ab7443';ctx.fillRect(0,0,128,128)
 for(let i=0;i<128;i++){
   ctx.fillStyle=i%3?'#ffffff0b':'#1f08051c';ctx.fillRect(i,0,1,128)
 }
 ctx.fillStyle='#49281666';ctx.fillRect(0,0,8,128)
 ctx.fillStyle='#ffecd440';ctx.fillRect(8,0,5,128)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.65,side:T.DoubleSide})
}
function conductorMesh(parent,material){
 const pos=[],uv=[],idx=[]
 // Rounded rectangular section. Stack direction remains radial through the bend.
 function path(rows,halfHeight,halfWidth,cut=false){
   const b=Math.min(.0013,halfHeight*.28)
   const corners=[]
   for(const [a,d] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
     const u=[a*halfHeight,d*(halfWidth-b)],v=[a*(halfHeight-b),d*halfWidth]
     corners.push(...(a===d?[u,v]:[v,u]))
   }
   let length=0,base=pos.length/3
   for(let j=0;j<rows.length;j++){
     const [x,t,r]=rows[j],prev=rows[Math.max(0,j-1)],next=rows[Math.min(j+1,rows.length-1)]
     const dx=next[0]-prev[0],ds=(next[1]-prev[1])*slot*r,n=Math.hypot(dx,ds)
     if(j)length+=Math.hypot(x-prev[0],(t-prev[1])*slot*r,r-prev[2])
     for(let k=0;k<8;k++){
       const [dr,w]=corners[k],a=slot*t+w*dx/(n*r)
       const safe=cut?Math.max(0,Math.min(pi,a)):a
       pos.push(x-w*ds/n,-(r+dr)*Math.sin(safe),(r+dr)*Math.cos(safe))
       uv.push(length/.012+dr*18,0)
       if(j){
         const u=base+8*j+k,v=base+8*j+(k+1)%8
         idx.push(u-8,v-8,u,v-8,v,u)
       }
     }
   }
   for(const start of [base,base+8*(rows.length-1)])for(let k=1;k<7;k++)idx.push(start,start+k,start+k+1)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx);geo.computeVertexNormals()
   part(parent,material,geo,0,0,0)
 }
 return {path,finish}
}
function endRows(start,sign,cut){
 const rows=[]
 for(let j=0;j<profile.length;j++){
   const [x,u,r]=profile[j],t=start+u
   if(j&&cut){
     const [px,pu,pr]=profile[j-1]
     for(const edge of [0,36])if(start+pu<edge&&edge<t){
       const f=(edge-start-pu)/(u-pu)
       rows.push([sign*(px+f*(x-px)),edge,pr+f*(r-pr)])
     }
   }
   if(!cut||t>=0&&t<=36)rows.push([sign*x,t,r])
 }
 return rows
}
export function winding(parent,m,full=false){
 const bundle=conductorMesh(parent,tape())
 for(let i=full?0:-10;i<(full?72:36);i++){
   for(const sign of [-1,1]){
     const rows=endRows(i+.5,sign,!full)
     if(rows.length>1)bundle.path(rows,.0106,.00492,!full)
   }
 }
 bundle.finish()
}
export function specimen(wrapped,bare,cage,m){
 const shell=conductorMesh(wrapped,tape())
 const copper=m.copper.clone();copper.side=T.DoubleSide
 const wire=conductorMesh(bare,copper)
 const front=endRows(-5,1,false),back=endRows(-5,-1,false).reverse()
 const loop=[...front,...back]
 // The pair winds around the former five times. Shift one turn in the
 // return head; both incoming and outgoing ends are on the terminal side.
 const lead=(side,delta)=>{
   const r=.2875+side*.014+delta
   return [[-.378,side*.84,r],[-.35,side*.84,r],[-.338,side*.645,r],[-.33,side*.48,r],[-.326,side*.435,r]]
 }
 const mid=front.length+10
 const open=[...lead(-1,0),...loop.slice(mid+5),...loop.slice(0,mid-4),...lead(1,0).reverse()]
 shell.path(open,.0106,.00492);shell.finish()
 for(let p=0;p<2;p++){
   const delta=(p-4.5)*.00206,rows=lead(-1,delta)
   for(let turn=0;turn<5;turn++){
     const offset=delta+turn*.00412
     for(let k=turn===0?mid+5:mid;k<loop.length;k++){
       const [x,t,r]=loop[k];rows.push([x,t,r+offset])
     }
     for(let k=0;k<(turn===4?mid-4:mid);k++){
       const [x,t,r]=loop[k]
       rows.push([x,t,r+offset+(turn===4?0:.00412*Math.max(0,1-t/5))])
     }
   }
   rows.push(...lead(1,delta+.01648).reverse())
   wire.path(rows,.00085,.004)
 }
 wire.finish()
 // Share the same formed shape across all slots. A contrasting coil shows the pitch.
 const rest=tape()
 rest.color.setHex(0x756453)
 const highlight=tape()
 highlight.emissive.setHex(0x472000)
 const ref=wrapped.children[0]
 for(let i=0;i<72;i++){
   const coil=part(cage,i?rest:highlight,ref.geometry,0,0,0)
   coil.rotation.x=(i+.5)*slot
 }

}

// Externally driven ventilation. The blower belongs to the cooling column.
export function blower(g,m,w,isolated=false){
 const r=Math.min(w*.44,.307)
 if(!isolated){
 for(const s of [-1,1]){
   box(g,m.iron,0,-.7,s*.284,w-.045,.044,.058)
   box(g,m.cast,s*(w/2-.055),-.18,0,.045,1.58,.48)
 }
 const duct=group(g,0,-.326,0)
 cyl(duct,m.cast,0,0,0,r*.91,.915,48)
 for(let i=0;i<12;i++)cyl(duct,m.iron,0,.039*i-.375,0,r*.954,.018,48)
 for(const y of [-.78,.114,.28,.66]){
   cyl(g,m.rim,0,y,0,r,.032,48)
   for(let j=0;j<12;j++)cyl(g,m.iron,.87*r*Math.cos(j*pi/6),y+.021,.87*r*Math.sin(j*pi/6),.009,.015,6)
 }
 cyl(g,m.cast,0,.203,0,r*.84,.137,48)
 }
 cyl(g,m.iron,0,.453,0,r*.4,.31,36)
 for(let i=0;i<18;i++){
   const h=group(g,0,.454,0,i*pi/9)
   box(h,m.rim,r*.399,0,0,.021,.258,.011)
 }
 if(!isolated)for(const s of [-1,1])beam(g,m.iron,[0,.423,0],[s*(w*.5-.057),.45,0],.024)
 if(!isolated)pipe(g,m.rubber,[[.064,.426,.066],[.109,.404,.18],[w*.32,.126,.26],[w*.33,-.573,.283]],.011)
 if(isolated){
   for(const y of [.293,.613]){
     cyl(g,m.cast,0,y,0,r*.44,.029,40)
     cyl(g,m.rim,0,y+(y>.4?.021:-.021),0,r*.24,.017,32)
     for(let i=0;i<8;i++)cyl(g,m.iron,.098*Math.cos(i*pi/4),y+(y>.4?.02:-.02),.098*Math.sin(i*pi/4),.007,.012,6)
   }
   box(g,m.cast,0,.451,.143,.125,.119,.071,.008)
   box(g,m.rim,0,.451,.184,.131,.126,.009,.003)
   cyl(g,m.iron,0,.707,0,.026,.15,32)
 }else cyl(g,m.iron,0,.731,0,.044,.244,24)
 const impeller=group(g,0,.813,0)
 impeller.name="impeller"
 cyl(impeller,m.cast,0,0,0,r*.284,.105,32)
 cyl(impeller,m.rim,0,.067,0,r*.166,.034,20)
 for(let i=0;i<9;i++){
   const h=group(impeller,0,0,0,i*2*pi/9)
   const blade=new T.PlaneGeometry(1,1,7,5),p=blade.attributes.position
   for(let j=0;j<p.count;j++){
     const u=p.getX(j)+.5,v=p.getY(j)
     p.setXYZ(j,r*(.225+.735*u),r*(v*(.31-.16*u)+.045*Math.cos(v*pi)),r*(.18*u*u+v*(.14+.24*u)))
   }
   blade.computeVertexNormals()
   const mat=m.steel.clone();mat.side=T.DoubleSide
   part(h,mat,blade,0,0,0)
 }
 if(isolated)return
 for(const y of [.735,.901]){
   const ring=part(g,m.rim,new T.TorusGeometry(r,.012,8,56),0,y,0);ring.rotation.x=pi/2
 }
 for(let j=-4;j<=4;j++)box(g,m.steel,0,.906,j*r/5,2*r*Math.sqrt(1-j*j/25),.009,.009)
}
