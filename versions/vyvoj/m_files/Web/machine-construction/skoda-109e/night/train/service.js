import * as T from 'three'
import {group,bake,box,part,cyl,ring,face,beam} from '../../src/engine/parts.js'
import {label,ink,gauge} from '../../src/world/markings.js'
import {screw} from '../../src/world/kit.js'
import {plain,glow,paint} from '../../src/engine/materials.js'
import {instruments,instrumentHeight,instrument,readPanel,tray,fanRotor,breakers,paperChart} from './devices.js'
import {operateCabPanel} from './cabPower.js'

// Small auxiliary controls are separate from the inaccessible electrical plant.
// Positions and visible wiring are a game reconstruction, see docs/osvetleni.md.
const cells={
 machine:{side:1,z:-5*.631,name:'Osvětlení strojovny'},
 meter:{side:1,z:2*.631,name:'Kontrola 24 V'},
 vent:{side:-1,z:5*.631,name:'Větrání skříně'},
 ...instruments
}
const positionMap=new Map(Object.entries(cells).map(([id,c])=>[c.side+'/'+Math.round(c.z/.631),id]))
export const auxiliaryAt=(s,j)=>positionMap.get(s+'/'+j)
export const auxiliaryName=id=>cells[id]?.name
const opened=new WeakMap()
const sides=[-1,1],r=.177,base=.489
const heights={machine:1.074,meter:.997,vent:1.005,...Object.fromEntries(Object.keys(instruments).map(id=>[id,instrumentHeight-.034]))}
const lockNames=new Map()
export function lockedTarget(side,j){
 const power=Math.abs(j)===1||j===-4
 const id='lock:'+(side>0?'R':'L')+j
 const entry={id,x:side*.463,y:2.862,z:.631*j+side*.244,
   r:.128,label:power?'Uzamčeno · VN':'Uzamčeno · servisní skříň'}
 lockNames.set(id,entry)
 return entry
}
function near(s,x,z){
 const p=s.player
 return p&&s.inside&&!s.seat&&!s.climb&&Math.abs(p.z)<5.11&&Math.hypot(p.x-x,p.z-z)<1.76
}
function withinOpening(s,id){
 const {side,z}=cells[id],p=s.player
 if(!near(s,.522*side,z))return false
 const d=.529-p.x*side
 if(d<.165)return false
 // Both the switch and its user's hand must fit through the door opening.
 const t=.076/d
 const y=heights[id]+t*(p.eye-heights[id])
 return Math.abs(p.z-z)*t<.162&&y>.411&&y<1.547
}
const lightOn=s=>s.machineLight??!!s.cabin
function labelFor(s,id){
 if(instruments[id])return s.readouts?.[id]?'Zpět na přehled':'Zobrazit údaj · '+cells[id].name
 if(id==='machine')return lightOn(s)?'Zhasnout ve strojovně':'Rozsvítit ve strojovně'
 if(id==='vent')return s.machineVent?'Vypnout ventilátor':'Zapnout ventilátor'
 return s.meterUntil>s.clock?'Zkouška kontrolek · probíhá':'Zkouška kontrolek'
}
export function operatePanel(s,id,say){
 if(operateCabPanel(s,id,say))return true
 if(id.startsWith('lock:')){
  const entry=lockNames.get(id)
  if(!entry)return false
  if(near(s,entry.x,entry.z)){
   s.fx?.('click',entry.x,entry.y,entry.z,.43)
   say?.(entry.label)
  }
  return true
 }
 const [action,key]=id.split(':')
 if(!Object.hasOwn(cells,key)||!['case','switch'].includes(action))return false
 const {z,side}=cells[key]
 if(!near(s,base*side,z))return true
 if(action==='case'){
   s.cabinets??={}
   s.cabinets[key]=!s.cabinets[key]
 }else{
   if(!s.cabinets?.[key]||!(opened.get(s.cabinets)?.[key]>.98)||!withinOpening(s,key))return true
   if(instruments[key])readPanel(s,key,say)
   if(key==='machine'){
     s.machineLight=!lightOn(s)
     say?.(s.machineLight?'Strojovna · osvětlení zapnuto':'Strojovna · nouzové světlo')
   }
   if(key==='vent'){
     s.machineVent=!s.machineVent
     say?.(s.machineVent?'Větrání skříně · zapnuto':'Větrání skříně · vypnuto')
   }
   if(key==='meter'){
     if(s.meterUntil>s.clock)return true
     s.meterUntil=s.clock+3
     say?.('Zkouška kontrolek · '+Number(s.battery??24.6).toFixed(2).replace('.',',')+' V')
   }
 }
 s.fx?.('click',base*side,1.52+heights[key],z)
 return true
}
function cable(p,m,points,r=.004){
 const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
 part(p,m,new T.TubeGeometry(curve,10,r,6,false),0,0,0)
}
function plaque(p,x,y,z,w,h,text,bg='#e1ddc6',fg='#212f32'){
 const map=ink(text,bg,fg,w/h,true).map
 face(p,new T.MeshBasicMaterial({map,color:0xbbc5c6}),x,y,z,w,h)
}
function diode(p,m,x,y,z){
 cyl(p,m.iron,x,y,z,.021,.022,14,'z')
 ring(p,m.rim,x,y,z+.012,.018,.002,'z',16)
 const light=glow(0x24cd67,1.14)
 cyl(p,light,x,y,z+.014,.016,.006,16,'z')
 return light
}
function paddle(p,fixed,m,y){
 box(fixed,m.black,0,y,.392,.085,.125,.043,.005)
 for(const i of sides)plaque(fixed,.069,y+i*.04,.403,.029,.03,i>0?'I':'O')
 const g=group(p,0,y,.418)
 box(g,m.trim,0,0,0,.071,.102,.017,.007)
 box(g,m.white,0,.029,.009,.028,.004,.002)
 ring(g,m.chalk,0,-.029,.009,.008,.0016,'z',12)
 return bake(g)
}
function rail(p,m,x,y,z,num){
 box(p,m.rim,x,y,z,.038*num+.022,.036,.034)
 for(let j=0;j<num;j++){
   const k=x+(j-(num-1)*.5)*.038
   box(p,j===0?m.blue:j===num-1?m.orange:m.body,k,y,z+.039,.035,.067,.053,.003)
   for(const a of sides){
    cyl(p,m.graphite,k,y+a*.017,z+.066,.009,.003,8,'z')
    box(p,m.rim,k,y+a*.017,z+.068,.011,.002,.001)
   }
   cable(p,j===0?m.blue:m.black,[[k,y-.027,z+.032],[k,y-.067,z+.031],[k+.013,y-.087,z-.038],[k+.014,y-.138,z-.043]])
 }
}
function illumination(p,fixed,m){
 const y=heights.machine
 box(fixed,m.trim,0,1.17,.348,.299,.385,.079,.011)
 box(fixed,m.body,0,1.17,.388,.284,.369,.012,.008)
 const a=diode(fixed,m,-.091,y,.404),b=diode(fixed,m,-.09,1.214,.404)
 plaque(fixed,.038,1.217,.397,.139,.058,'NOUZOVÉ')
 plaque(fixed,0,1.312,.397,.237,.053,'STROJOVNA')
 const lever=paddle(p,fixed,m,y)
 breakers(fixed,m,1.435,'L')
 // Two visibly different enclosed lighting relays, underneath the switch.
 for(const side of sides){
   const x=side*.071
   box(fixed,m.ivory,x,.832,.251,.124,.161,.148,.006)
   box(fixed,m.dark,x,.844,.326,.095,.074,.012,.004)
   label(fixed,x,.796,.333,.077,.022,side<0?'KL–01':'KL–02','#ddd8bf','#373734')
   box(fixed,side<0?m.blue:m.yellow,x,.844,.336,.054,.041,.013)
   for(const u of [-.037,0,.037]){
     screw(fixed,m,x+u,.892,.328,.008)
     cable(fixed,side<0?m.blue:m.black,[[x+u,.89,.26],[x+u,.949,.262],[x+u,.977,.219],[x+u,1.065,.219]])
   }
 }
 rail(fixed,m,0,.617,.232,6)
 return (s,dt)=>{
  const on=lightOn(s)
  a.color.setHex(0x36ee86).multiplyScalar(on?1.57:.021)
  b.color.setHex(0xf19b29).multiplyScalar(1.09)
  lever.rotation.x=T.MathUtils.damp(lever.rotation.x,on?-.28:.28,23,dt)
 }
}
function voltage(p,fixed,m){
 box(fixed,m.graphite,0,1.284,.316,.311,.416,.065,.012)
 box(fixed,m.body,0,1.284,.349,.292,.407,.012,.008)
 gauge(fixed,m,0,1.337,.352,.105,null,'V',32,true)
 const needle=group(p,0,1.337,.413)
 box(needle,m.burgundy,0,.038,0,.003,.077,.003)
 cyl(needle,m.graphite,0,0,.002,.011,.005,12,'z')
 bake(needle)
 const lamps=[0,1,2].map(j=>diode(fixed,m,(j-1)*.082,1.155,.374))
 plaque(fixed,0,1.106,.359,.256,.038,'BAT      SÍŤ      TEST')
 cyl(fixed,m.graphite,0,heights.meter,.362,.047,.085,24,'z')
 ring(fixed,m.rim,0,heights.meter,.403,.037,.005,'z',20)
 const button=group(p,0,heights.meter,.411)
 cyl(button,m.yellow,0,0,0,.031,.023,24,'z')
 bake(button)
 plaque(fixed,0,.911,.371,.244,.045,'TEST KONTROLEK')
 box(fixed,m.trim,0,.903,.34,.268,.07,.058)
 for(const j of [-1,0,1]){
  const x=.079*j
  for(const v of [.623,.778])box(fixed,m.rim,x,v,.278,.047,.047,.048,.004)
  cyl(fixed,m.porcelain,x,.706,.278,.023,.12,12)
  for(const s of sides)cyl(fixed,m.gold,x,.706+s*.046,.278,.024,.021,12)
  cable(fixed,j===0?m.burgundy:m.black,[[x,.777,.254],[x,.847,.252],[x*.75,.87,.213],[x*.71,.934,.198]])
 }
 return (s,dt)=>{
  const active=s.meterUntil>s.clock
  needle.rotation.z=2.35-T.MathUtils.clamp((s.battery??24.6)/32,0,1)*4.7
  button.position.z=T.MathUtils.damp(button.position.z,s.meterUntil-s.clock>2.76?.398:.411,28,dt)
  lamps.forEach((v,j)=>v.color.setHex([0x38ec79,0xff9831,0xe54432][j]).multiplyScalar(active||j===0?1.58:.015))
 }
}
function ventilator(p,fixed,m){
 const y=1.304
 box(fixed,m.dark,0,y,.118,.292,.295,.178,.018)
 cyl(fixed,m.black,0,y,.245,.134,.092,28,'z')
 const rotor=fanRotor(p,m);rotor.position.set(0,y,.318)
 for(let j=0;j<6;j++)ring(fixed,m.iron,0,y,.354,.039+j*.019,.0029,'z',28)
 for(let j=0;j<4;j++){
   const arm=group(fixed,0,y,.358)
   arm.rotation.z=Math.PI*(.25+j*.5)
   box(arm,m.iron,0,.09,0,.006,.162,.005)
   cyl(arm,m.iron,0,.161,-.083,.009,.162,8,'z')
   screw(arm,m,0,.161,.004)
 }
 box(fixed,m.body,0,.989,.361,.305,.213,.057,.006)
 const lamp=diode(fixed,m,-.091,heights.vent,.402)
 const lever=paddle(p,fixed,m,heights.vent)
 plaque(fixed,0,.91,.393,.259,.041,'VĚTRÁNÍ SKŘÍNĚ')
 box(fixed,m.green,0,.715,.232,.262,.256,.022,.005)
 for(let i=0;i<4;i++){
   box(fixed,m.iron,.053,.654+.041*i,.279,.082,.021,.076)
   cyl(fixed,m.black,-.076,.65+.042*i,.278,.018,.086,14,'z')
   cyl(fixed,m.rim,-.076,.65+.042*i,.322,.016,.003,12,'z')
 }
 for(const j of [-.122,.122]){
   cable(fixed,m.black,[[j,.774,.267],[j,.844,.279],[j,.951,.186],[j,1.18,.172]])
 }
 let speed=0
 return (s,dt)=>{
  const on=!!s.machineVent
  speed=T.MathUtils.damp(speed,on?12:0,on?3:1.7,dt)
  rotor.rotation.z=(rotor.rotation.z-speed*dt)%(Math.PI*2)
  lamp.color.setHex(0x36ee86).multiplyScalar(on?1.6:.015)
  lever.rotation.x=T.MathUtils.damp(lever.rotation.x,on?-.28:.28,23,dt)
 }
}
function leaves(frame,m,id){
 return sides.map(sign=>{
   const hinge=group(frame,sign*r,0,.464)
   const leaf=group(hinge,-sign*r*.5,0,-.013)
   box(leaf,m.lid,0,.978,0,r-.003,1.132,.022,.006)
   box(leaf,m.ivory,0,.978,-.011,r-.045,1.067,.006)
   for(const y of [.498,1.46]){
     cyl(hinge,m.rim,0,y,0,.012,.073,10)
     box(leaf,m.steel,sign*(r/2-.012),y,.008,.022,.036,.011)
   }
   box(leaf,m.frame,-sign*(r/2-.039),1.152,.014,.035,.139,.012,.003)
   box(leaf,m.rim,-sign*(r/2-.039),1.152,.024,.02,.094,.018,.004)
   bake(hinge)
   let paper=null
   if(sign===-1){
     paper=group(hinge,-sign*r*.5,0,-.013)
     paperChart(paper,m,id)
     bake(paper)
   }
   return {hinge,paper}
 })
}
let shade
function recessShade(fixed){
 if(!shade){
  const map=paint(128,192,(c,w,h)=>{
   const back=c.createLinearGradient(0,0,0,h)
   back.addColorStop(0,'#00000000');back.addColorStop(.48,'#00000033');back.addColorStop(1,'#000000b5')
   c.fillStyle=back;c.fillRect(0,0,w,h)
   const edges=c.createLinearGradient(0,0,w,0)
   edges.addColorStop(0,'#00000080');edges.addColorStop(.27,'#00000000')
   edges.addColorStop(.73,'#00000000');edges.addColorStop(1,'#00000080')
   c.fillStyle=edges;c.fillRect(0,0,w,h)
  })
  shade=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false})
 }
 face(fixed,shade,0,.417,.263,.332,.31,0,Math.PI/2)
 face(fixed,shade,0,1.548,.263,.332,.31,0,Math.PI/2)
}
function path(cell,t,j,u){
 const a=t*(cell.read?2.35:1.858)
 return [cell.side*(base-u*Math.sin(a)+.013*Math.cos(a)),cell.z+cell.side*j*(r-u*Math.cos(a)-.013*Math.sin(a))]
}
function leafBoxes(cell,t){
 if(t<.001)return []
 const bounds=[]
 for(const j of sides)for(let k=0;k<6;k++){
  const [x,z]=path(cell,t,j,(k+.5)*r/6)
  bounds.push([x-.025,x+.025,z-.025,z+.025])
 }
 return bounds
}
export function auxiliary(root,cover,m,id){
 const cell=cells[id],{side,z}=cell
 const frame=group(cover,side*.953,1.52,z,-side*Math.PI/2)
 const trim=group(frame)
 for(const j of sides){
   box(trim,m.lid,j*.201,.978,.446,.048,1.128,.027,.006)
   box(trim,m.graphite,j*.179,.978,.43,.007,1.136,.032)
 }
 bake(trim)
 const doors=leaves(frame,m,id),contents=group(root,side*.953,1.52,z,-side*Math.PI/2)
 const fixed=group(contents)
 box(fixed,m.trim,0,.978,.093,.376,1.146,.034)
 recessShade(fixed)
 for(const j of sides){
   box(fixed,m.ivory,j*.164,.978,.263,.017,1.14,.322)
   for(let i=0;i<22;i++)box(fixed,m.graphite,j*.164,.471+i*.047,.425,.012,.014,.002)
   for(const y of [.51,.91,1.33,1.49])screw(fixed,m,j*.163,y,.425,.005)
 }
 for(const j of sides)tray(fixed,m,j*.147)
 const controller=cell.read?instrument(contents,fixed,m,id):({machine:illumination,meter:voltage,vent:ventilator})[id](contents,fixed,m)
 const guard=plain(0x9dbac6,.15,.25,{transparent:true,opacity:.118,side:T.DoubleSide,depthWrite:false})
 const top=id==='vent'?1.112:id==='machine'?1.365:1.501
 const bottom=cell.read?1.376:id==='vent'?.877:id==='machine'?.978:.873
 for(const [a,b] of cell.read?[[.41,bottom]]:[[.41,bottom],[top,1.546]]){
  face(fixed,guard,0,(a+b)*.5,.427,.337,b-a)
  box(fixed,m.rim,0,a,.428,.339,.009,.007)
  box(fixed,m.rim,0,b,.428,.339,.009,.007)
 }
 bake(fixed)
 let value=0,previous=null
 function update(s,dt){
  const flags=s.cabinets
  const desired=Number(!!flags?.[id])
  const p=s.player
  if(previous!==flags){value=desired;previous=flags}
  if(value!==desired){
    const hits=t=>p&&leafBoxes(cell,t).some(([x,r,z,w])=>(p.x-T.MathUtils.clamp(p.x,x,r))**2+(p.z-T.MathUtils.clamp(p.z,z,w))**2<.167**2)
    const delta=Math.sign(desired-value)*Math.min(Math.abs(desired-value),dt*2.08)
    const count=Math.ceil(Math.abs(delta)*27)
    for(let i=0;i<count;i++){
      const next=value+delta/count
      if(hits(next)&&!hits(value))break
      value=next
    }
    if(Math.abs(value-desired)<1e-6)value=desired
  }
  if(flags){
   if(!opened.has(flags))opened.set(flags,{})
   opened.get(flags)[id]=value
  }
  doors.forEach((d,i)=>d.hinge.rotation.y=sides[i]*(cell.read?2.35:1.858)*value)
  doors[0].paper.visible=value>.01
  controller(s,dt)
  contents.visible=!!(value>.004||s.cut)
 }
 function targets(s){
  const [x,w]=path(cell,value,-1,r-.039)
  const open=!!s.cabinets?.[id]
  const out=[{id:'case:'+id,x,y:2.672,z:w,secondGrip:2*z-w,r:.108,label:cell.name+(open?' · zavřít':' · otevřít')}]
  if(open&&value>.98&&withinOpening(s,id)){
    out.push({id:'switch:'+id,x:side*.529,y:1.52+heights[id],z,r:.081,label:labelFor(s,id)})
  }
  return out
 }
 return {targets,blocks:()=>leafBoxes(cell,value),update}
}
