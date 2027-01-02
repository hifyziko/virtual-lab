// Nízké pomocné napětí ve hře. Dvojice páček zrcadlí světla a jas pultu.
// Oba kryty jsou společné pro herní pohled i technický průřez.
import * as T from 'three'
import {group,bake,box,cyl,face} from '../../src/engine/parts.js'
import {label} from '../../src/world/markings.js'
import {screw} from '../../src/world/kit.js'
import {glow,plain} from '../../src/engine/materials.js'
import {pipe} from './detail.js'

const sides=[-1,1],panels={deskA:-1,deskB:1}
const opened=new WeakMap()
const center=.896,depth=5.411,height=3.022,r=.202,travel=2.71
const controls=['cabin','bright']
const names=['Osvětlení kabin','Jas displejů']
function near(s,side){
 const p=s.player
 return p&&s.inside&&!s.seat&&!s.climb&&side*p.z>5.385&&Math.hypot(p.x-center,p.z-side*depth)<1.53
}
export function operateCabPanel(s,id,say){
 const [op,key,setting]=id.split(':')
 if(!Object.hasOwn(panels,key)||!['case','switch'].includes(op))return false
 const side=panels[key]
 if(!near(s,side))return true
 if(op==='case'){
   s.cabinets[key]=!s.cabinets[key]
 }else{
   if(!s.cabinets[key]||!(opened.get(s.cabinets)?.[key]>.99)||!controls.includes(setting))return true
   s[setting]=!s[setting]
   const value=setting==='bright'?(s.bright?'denní režim':'noční režim'):(s.cabin?'zapnuto':'vypnuto')
   say?.(names[controls.indexOf(setting)]+' · '+value)
 }
 s.fx?.('click',center,height,side*depth)
 return true
}
function panel(root,cover,m,key){
 const side=panels[key],n=side<0?'I':'II'
 const frame=group(cover,center,height,side*depth,side<0?Math.PI:0)
 const body=group(frame)
 box(body,m.trim,0,0,-.121,.653,.685,.038,.009)
 box(body,m.graphite,0,0,-.099,.599,.621,.012)
 for(const i of sides){
   box(body,m.body,i*.259,0,-.056,.098,.635,.101,.008)
   box(body,m.body,0,i*.279,-.055,.416,.079,.102,.008)
   box(body,m.iron,i*.206,0,-.04,.012,.478,.097)
   box(body,m.iron,0,i*.243,.001,.399,.011,.014)
   for(const j of sides)screw(body,m,i*.282,j*.294,-.003,.008)
   for(let j=0;j<7;j++)box(body,m.graphite,i*.257,.096-j*.031,-.004,.048,.009,.006)
 }
 label(body,0,.281,-.002,.384,.047,'PALUBNÍ SÍŤ   /   24 V   •   '+n,'#243642','#e8ece8',true)
 label(body,0,-.28,-.002,.369,.031,'DIDAKTICKÁ REKONSTRUKCE','#d5d7cb','#344141')
 bake(body)
 const fixed=group(root,center,height,side*depth,side<0?Math.PI:0)
 const panel=group(fixed)
 box(panel,m.iron,0,.112,-.084,.376,.027,.02)
 const levers=[]
 for(let i=0;i<8;i++){
   const x=(i-3.5)*.045
   const q=group(panel,x,.112,-.054)
   box(q,m.body,0,0,0,.043,.123,.062,.007)
   box(q,m.chalk,0,0,.023,.042,.083,.026,.004)
   box(q,m.black,0,.001,.038,.033,.039,.007)
   box(q,i%4?m.graphite:m.burgundy,0,.007,.047,.028,.021,.017).rotation.x=.39
   box(q,m.green,0,.028,.038,.021,.008,.005)
   for(const k of sides){
    screw(q,m,0,k*.052,.031,.006)
    pipe(q,i%3===0?m.blue:i%3===1?m.black:m.burgundy,[[0,k*.056,0],[0,k*.093,0],[0,k*.093,-.053]],.0033,.021)
    cyl(q,m.yellow,0,k*.072,0,.004,.014,7)
   }
 }
 label(panel,0,.084,-.016,.356,.015,'F1          F2          F3          F4          F5          F6          F7          F8','#f3ecd4','#1a3945')
 box(panel,m.trim,0,-.107,-.067,.385,.205,.064,.006)
 for(let i=0;i<2;i++){
   const x=(i-.5)*.182
   label(panel,x,-.037,-.033,.143,.032,i?'JAS PULTU':'KABINY','#244357','#f3ecc9')
   box(panel,m.black,x,-.114,-.032,.087,.092,.008,.004)
   const indicator=glow(0x10df70,1.3)
   cyl(panel,m.iron,x-.062,-.115,-.028,.012,.015,12,'z')
   cyl(panel,indicator,x-.062,-.115,-.02,.009,.005,12,'z')
   const lever=group(fixed,x,-.114,-.024)
   box(lever,m.graphite,0,0,0,.071,.081,.013,.004)
   box(lever,m.white,0,.021,.007,.003,.012,.003)
   for(let j=0;j<3;j++)box(lever,m.trim,0,-.014-j*.006,.008,.044,.002,.003)
   bake(lever)
   levers.push({lever,indicator,key:controls[i]})
   for(const j of sides)screw(panel,m,x+j*.07,-.184,-.034,.006)
 }
 bake(panel)
 const glass=plain(0x98b9c9,.26,.11,{transparent:true,opacity:.187,side:T.DoubleSide,depthWrite:false})
 const doors=sides.map(k=>{
   const hinge=group(frame,k*r,0,0),leaf=group(hinge,-k*r/2,0,0)
   face(leaf,glass,0,0,0,r-.021,.444)
   for(const i of sides){
     box(leaf,m.iron,i*(r/2-.009),0,0,.015,.47,.017,.004)
     box(leaf,m.trim,0,i*.226,0,r-.03,.018,.016,.004)
     cyl(hinge,m.rim,0,i*.181,0,.009,.077,12)
     box(leaf,m.rim,-k*(r/2-.023),i*.032,.017,.022,.013,.029)
   }
   box(leaf,m.black,-k*(r/2-.021),0,.031,.017,.083,.019,.005)
   return bake(hinge)
 })
 let angle=0,previous
 function edge(k,t,l){
   return [center+side*k*(r-Math.cos(t*travel)*l),side*(depth+Math.sin(t*travel)*l)]
 }
 function blocks(t=angle){
   const b=[[.57,1.222,side<0?-depth:5.249,side<0?-5.249:depth]]
   for(const k of sides)for(let j=0;j<6;j++){
      const [x,z]=edge(k,t,(.5+j)*r/6)
      const dx=j===5?.033:.022
      b.push([x-dx,x+dx,z-dx,z+dx])
   }
   return b
 }
 function update(s,dt){
   const flags=s.cabinets,goal=Number(!!flags?.[key]),p=s.player
   if(previous!==flags){angle=goal;previous=flags}
   if(angle!==goal){
     const hit=v=>p&&blocks(v).some(([x,r,z,w])=>(p.x-T.MathUtils.clamp(p.x,x,r))**2+(p.z-T.MathUtils.clamp(p.z,z,w))**2<.17**2)
     const delta=Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*2.2)
     const count=Math.ceil(Math.abs(delta)*31)
     for(let i=0;i<count;i++){
       const next=angle+delta/count
       if(hit(next)&&!hit(angle))break
       angle=next
     }
     if(Math.abs(angle-goal)<1e-6)angle=goal
   }
   if(flags){
     if(!opened.has(flags))opened.set(flags,{})
     opened.get(flags)[key]=angle
   }
   doors.forEach((g,i)=>g.rotation.y=sides[i]*travel*angle)
   for(const q of levers){
     q.indicator.color.setHex(0x54f59a).multiplyScalar(s[q.key]?1.7:.019)
     q.lever.rotation.x=T.MathUtils.damp(q.lever.rotation.x,s[q.key]?-.28:.28,23,dt)
   }
 }
 function targets(s){
   const [x,z]=edge(-1,angle,r-.02)
   const open=!!s.cabinets?.[key]
   const out=[{id:'case:'+key,x,y:height,z,secondGripX:2*center-x,r:angle>.15?.095:.178,label:'Palubní síť '+n+(open?' · zavřít kryt':' · otevřít kryt')}]
   if(open&&angle>.99&&near(s,side))for(let i=0;i<2;i++){
    const x=center+side*sides[i]*.091
    out.push({id:'switch:'+key+':'+controls[i],x,y:height-.114,z:side*(depth-.016),r:.071,label:names[i]})
   }
   return out
 }
 return {targets,blocks:()=>blocks(),update}
}
export const cabinPanels=(root,cover,m)=>Object.keys(panels).map(k=>panel(root,cover,m,k))
