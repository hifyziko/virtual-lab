import {group,box,cyl,ring,bake,face} from '../../src/engine/parts.js'
import {paint,plain} from '../../src/engine/materials.js'
import {label} from '../../src/world/markings.js'
import {collides} from '../controls.js'

// X = náběžná hrana, Z = střed, šířka jedné půlky, dolní a horní okraj.
const spec={
 L1:[-.477,-4.60,.24,1.724,3.349], R1:[.477,-4.60,.24,1.724,3.349],
 L2:[-.477, 4.60,.24,1.724,3.349], R2:[.477, 4.60,.24,1.724,3.349],
 C1:[-.905,-5.88,.312,1.577,2.313], C2:[-.905,5.88,.312,1.577,2.313]
}
export const lockers=Object.keys(spec)
const state=new WeakMap()
export function access(s,key){
 return !key||!!s.cabinets?.[key]&&(state.get(s.cabinets)?.[key]??0)>.92
}
export function visibleInside(s,key){
 return !key||(state.get(s.cabinets)?.[key]??0)>.016
}
export function throughOpening(origin,prop){
 if(!prop.locker)return true
 const [x,z,r,lo,hi]=spec[prop.locker]
 const t=(x-origin.x)/(prop.x-origin.x)
 return t>=0&&t<=1&&Math.abs(origin.z+(prop.z-origin.z)*t-z)<r+.005&&
   origin.y+(prop.y-origin.y)*t>=lo&&origin.y+(prop.y-origin.y)*t<=hi
}
// Předměty visí na úchytech, v kapsách a v tvarovaných držácích. U papírů a
// plochého nářadí směřuje líc ke dveřím. Pozice je skutečný střed modelu.
export const places={
 11:[null,.852,1.627,-5.514,'floor'],
 12:[null,1.062,1.548,5.492,'floor'],
 13:['R1',.781,2.994,-4.711],14:['R2',.784,2.975,4.712],
 15:['R1',.723,2.68,-4.58],16:['R1',.764,2.966,-4.482],
 17:['L1',-.747,2.994,-4.477],18:['L1',-.765,2.966,-4.716],
 19:['L1',-.742,2.733,-4.699],20:['R1',.759,2.731,-4.449],
 21:['R1',.763,2.527,-4.493],22:['R1',.764,2.637,-4.767],
 23:['L1',-.74,2.667,-4.487],24:['L1',-.776,2.371,-4.455],
 25:['R1',.75,2.361,-4.664],26:['L1',-.71,2.097,-4.708,'cup'],
 27:['C1',-1.128,1.788,-5.745,'cup'],28:['C1',-1.148,1.711,-5.979,'cup'],
 29:['C1',-1.194,2.139,-6.032],30:['C1',-1.147,1.908,-6.084],
 31:['C2',-1.021,2.16,5.81],32:['C1',-1.147,2.155,-5.814],
 33:['C2',-1.127,1.946,5.7,'cup'],34:['C1',-1.161,2.122,-5.666],
 35:['L2',-.753,2.977,4.478],36:['L2',-.749,2.738,4.711],
 37:['L2',-.699,2.219,4.522,'cup'],38:['L2',-.734,2.972,4.758],
 39:['C2',-1.104,1.748,6.042,'cup'],
 40:[null,-1.296,2.707,5.752,'clip'],41:['R2',.774,2.527,4.497],
 42:['C2',-1.168,2.152,6.038],43:['C2',-1.137,2.176,5.675],
 44:['L1',-.761,2.438,-4.647],45:['C2',-1.111,1.974,5.91],
 46:['R2',.769,2.147,4.477],47:['R2',.782,2.973,4.484],
 48:['C2',-1.134,1.697,5.733]
}
export function orientProp(p){
 const spot=places[+p.id.slice(1)]
 if(!spot||spot[4]==='floor')return
 p.o.rotation.set(spot[4]==='cup'?0:Math.PI/2,-Math.sign(spot[1])*Math.PI/2,0,'YXZ')
}
function perforatedBack(){
 const map=paint(512,1536,(c,w,h)=>{
   c.fillStyle='#697982';c.fillRect(0,0,w,h)
   for(let j=0;j<39;j++)for(let i=0;i<11;i++){
     const x=36+i*44,y=27+j*39
     c.fillStyle='#8c9ca3';c.fillRect(x-4,y-4,9,10)
     c.fillStyle='#283944';c.fillRect(x-4,y-5,8,9)
   }
   const shade=c.createLinearGradient(0,0,w,0)
   for(const [t,col] of [[0,'#0009'],[.11,'#0001'],[.5,'#0000'],[.89,'#0001'],[1,'#0009']])shade.addColorStop(t,col)
   c.fillStyle=shade;c.fillRect(0,0,w,h)
 })
 return plain(0xffffff,.29,.71,{map,bumpMap:map,bumpScale:.001})
}
const pockets={
 16:[.145,.055,.018],19:[.154,.071,.04],23:[.125,.042,.026],30:[.086,.02,.012],
 32:[.074,.061,.014],35:[.197,.086,.053],36:[.204,.079,.03],46:[.127,.042,.026],48:[.154,.071,.04]
}
function holder(p,m,id,place){
 const [key,x,y,z,type]=place,s=Math.sign(x)
 if(type==='floor')return
 const b=group(p,x,y,z,-s*Math.PI/2)
 const rear=key?(key[0]==='C'?1.334:.859):1.412
 const offset=rear-Math.abs(x)
 if(type==='cup'){
   const bottom=({26:.054,27:.137,28:.051,33:.026,37:.167,39:.1})[id]
   box(b,m.trim,0,-bottom-.009,-offset/2+.043,.157,.018,offset+.111,.004)
   for(const k of [-1,1])box(b,m.iron,.075*k,-bottom+.019,-offset/2+.043,.009,.048,offset+.111)
   box(b,m.rim,0,-bottom+.011,.096,.156,.033,.011)
   if([26,27,37,39].includes(id)){
     const r=({26:.036,27:.047,37:.062,39:.039})[id]
     const y=id===37?-.084:id===27?.052:-.012
     ring(b,m.grip,0,y,0,r,.005,'y',18)
     box(b,m.iron,0,y,-(r+offset)/2,.023,.019,offset-r+.005)
   }
   return
 }
 if([18,20,34,43,44,45].includes(id)){
   const dy=({18:.03,20:.012,34:.03,43:.029,44:.012,45:.03})[id]
   cyl(b,m.iron,0,dy,(.02-offset)/2,.005,.02+offset,8,'z')
   cyl(b,m.rim,0,dy+.009,.02,.005,.028,8)
   return
 }
 if(id===31){
   box(b,m.mat,0,0,-.015,.057,.189,.018,.004)
   for(const k of [-1,1]){
     box(b,m.grip,0,k*.059,.006,.056,.019,.008,.003)
     box(b,m.trim,0,k*.059,-(offset+.021)/2,.033,.017,offset-.021)
   }
   return
 }
 if(pockets[id]){
   const [w,bottom,pad]=pockets[id],h=bottom*.64
   box(b,m.mat,0,-bottom+h/2,pad+.006,w+.012,h,.01,.002)
   box(b,m.grip,0,-bottom+h,pad+.009,w+.014,.008,.014,.003)
   for(const k of [-1,1]){
     box(b,m.grip,k*(w+.006)/2,-bottom+h/2,(pad-offset)/2,.007,h,pad+offset+.009)
     cyl(b,m.rim,k*(w/2-.006),-bottom+h,pad+.018,.003,.003,8,'z')
   }
   box(b,m.panel,0,-bottom-.004,(pad-offset)/2,w+.012,.009,pad+offset+.009)
   return
 }
 const pad=type==='clip'?.011:.032
 box(b,m.trim,0,0,-(offset+pad)*.5,.053,.08,Math.max(.006,offset-pad),.003)
 if([13,14,29,40,41,42,47].includes(+id)){
   box(b,m.rubber,0,0,-.021,.18,.239,.014,.006)
   box(b,m.iron,0,.104,.001,.079,.031,.042,.004)
   box(b,m.black,0,.104,.025,.041,.013,.011,.003)
 }else{
   const r=({15:.031,17:.048,21:.031,22:.021,24:.014,25:.015,38:.022})[id]||.074
   for(const k of [-1,1]){
     box(b,m.rim,k*r,-.012,-.011,.012,.038,.071)
     box(b,m.iron,k*(r-.006),-.012,.028,.024,.038,.012)
   }
   box(b,m.graphite,0,-.012,-.043,r*2+.014,.049,.015)
 }
}
function make(cover,m,key,back){
 const [x,z,r,lo,hi]=spec[key],s=Math.sign(x),y=(lo+hi)*.5,h=hi-lo,small=key[0]==='C'
 const rear=small?1.334:.859,d=rear-Math.abs(x)
 const body=group(cover),frame=group(body,x,y,z,-s*Math.PI/2)
 const metal=small?m.trim:m.ivory
 const half=small?.43:.48
 box(frame,m.graphite,0,0,-d-.054,half*2,h+(small?.07:.139),.083,.012)
 box(frame,small?m.cabinet:m.trim,0,0,-d-.005,r*2,h,.011)
 if(!small)face(frame,back,0,0,-d+.001,r*2,h)
 for(const j of [-1,1]){
   box(frame,metal,j*(r+half+.001)/2,0,-d/2+.001,half-r-.001,h+.058,d+.022,.003)
   box(frame,metal,0,j*(h*.5+.024),-d/2+.001,2*r,.042,d+.021,.003)
   box(frame,m.rubber,j*(r+.004),0,-.019,.016,h+.031,.021)
   for(let k=0;k<6;k++)box(frame,m.dark,j*(half-.053),.142+k*.026,.013,.057,.006,.003)
 }
 for(const [idx,place] of Object.entries(places))if(place[0]===key)holder(body,m,+idx,place)
 const pivots=[]
 const swing=small?2.695:2.781
 for(const sign of [-1,1]){
   const hinge=group(cover,x-s*.012,y,z+s*sign*r,-s*Math.PI/2)
   pivots.push({hinge,sign})
   const door=group(hinge,-sign*r*.5,0,-.012)
   box(door,small?m.body:m.lid,0,0,0,r-.004,h,.023,.006)
   box(door,m.trim,0,0,-.013,r-.054,h-.068,.008,.003)
   box(door,small?m.cabinet:m.ivory,0,0,-.018,r-.072,h-.093,.006)
   for(const k of [-1,1]){
     cyl(door,m.iron,sign*r*.5,k*(h*.5-.132),0,.012,.106,12)
     box(door,m.rim,sign*(r/2-.022),k*(h*.5-.132),.012,.041,.068,.011)
     const gripX=-sign*(r*.5-.056),gripY=small?.024:.115
     box(door,m.graphite,gripX,gripY,k*.018,.047,.171,.011,.004)
     box(door,m.rim,gripX,gripY,k*.036,.023,.119,.021,.005)
     for(const j of [-1,1])box(door,m.iron,gripX,gripY+.055*j,.028*k,.021,.018,.024)
   }
   if(sign===-1)label(door,0,h*.5-.087,.012,r-.051,.052,key,'#2d4346','#f3ecd7',true)
   if(!small)for(let k=0;k<4;k++)box(door,m.iron,0,-.658+.037*k,.013,.167,.011,.01,.004)
   bake(hinge)
 }
 bake(body)
 let value=0,previous=null
 function edge(t,dir,u){
   const a=swing*t
   return [x-s*(Math.sin(a)*u+.012*(1-Math.cos(a))),z+s*dir*(r-Math.cos(a)*u-.012*Math.sin(a))]
 }
 function blocks(t=value){
   if(t<.009)return []
   const list=[]
   for(const sign of [-1,1])for(let n=0;n<8;n++){
     const [a,b]=edge(t,sign,r*(n+.5)/8)
     list.push([a-.024,a+.024,b-.024,b+.024])
   }
   return list
 }
 function update(st,dt){
   const flags=st.cabinets,goal=Number(!!flags[key]),p=st.player
   if(previous!==flags){value=goal;previous=flags}
   if(value!==goal){
     const delta=Math.sign(goal-value)*Math.min(Math.abs(goal-value),dt*1.94)
     const n=Math.max(1,Math.ceil(Math.abs(delta)*22))
     for(let i=0;i<n;i++){
       const next=value+delta/n
       if(p&&collides(p.x,p.z,blocks(next),.17)&&!collides(p.x,p.z,blocks(value),.17))break
       value=next
     }
     if(Math.abs(value-goal)<1e-6)value=goal
   }
   if(!state.has(flags))state.set(flags,{})
   state.get(flags)[key]=value
   for(const {hinge,sign} of pivots)hinge.rotation.y=-s*Math.PI/2+sign*value*swing
 }
 function target(st){
   const [u,w]=edge(value,-1,r-.056)
   return {id:'cab:'+key,x:u,y:y+(small?.024:.115),z:w,secondGrip:2*z-w,r:value>.12?.125:.226,label:'Skříňka '+key+(st.cabinets[key]?' · zavřít':' · otevřít')}
 }
 return {target,update,blocks}
}
export function addLockers(cover,m){
 const g=group(cover)
 holder(g,m,40,places[40]);bake(g)
 const back=perforatedBack()
 return lockers.map(key=>make(cover,m,key,back))
}
