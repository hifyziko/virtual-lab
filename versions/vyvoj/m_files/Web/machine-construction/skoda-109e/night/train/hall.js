import * as T from 'three'
import {group,bake,box,beam,part,cyl,ring,face} from '../../src/engine/parts.js'
import {label,danger,gauge,dial} from '../../src/world/markings.js'
import {screw,shadow} from '../../src/world/kit.js'
import {paint,plain} from '../../src/engine/materials.js'
import {addLockers} from './lockers.js'
import {auxiliary,auxiliaryAt,auxiliaryName,lockedTarget} from './service.js'
import {cabinPanels} from './cabPower.js'
export {operatePanel} from './service.js'
const sides=[-1,1],pi=Math.PI
const names={
 air:'Pneumatická výzbroj', tools:'Dílenská souprava', kit:'Servisní příslušenství'
}
const doorAt=new Map([['1/-6','air'],['-1/6','tools'],['1/3','kit']])
function tube(p,m,points,r,n=13){
 return part(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),n,r,6,false),0,0,0)
}
function checker(){
 const map=paint(256,256,(c,w,h)=>{
   c.fillStyle='#cec9b6';c.fillRect(0,0,w,h)
   for(let j=0;j<8;j++)for(let k=0;k<8;k++){
     c.save();c.translate(16+k*32,16+j*32);c.rotate((k+j)%2?pi/4:-pi/4)
     for(const a of [-1,1]){
       c.fillStyle=a<0?'#8f8274':'#e7e4cd'
       c.beginPath();c.ellipse(0,-a*2,16,3,0,0,2*pi);c.fill()
     }
     c.restore()
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const material=plain(0xf0ebcc,.25,.53,{map,bumpMap:map,bumpScale:.0018})
 material.userData.tile=.349
 return material
}
function cabinets(p,m,s,j,key){
 const z=.631*j
 const a=group(p,s*.953,0,z,-s*pi/2)
 const high=Math.abs(j)<=3?1.993:1.846
 const bright=j%4===0?m.lid:m.ivory
 box(a,m.graphite,0,.052,.034,.627,.091,.866)
 box(a,m.lid,0,.065,.447,.626,.04,.026)
 box(a,m.black,0,high+.022,.11,.628,.026,.61)
 if(!key){
    box(a,m.ivory,0,high*.5,.007,.625,high-.09,.858,.012)
    box(a,bright,0,high*.5+.026,.446,.622,high-.103,.027,.008)
    cyl(a,m.rim,.244,1.343,.471,.018,.023,12,'z')
    box(a,m.black,.244,1.342,.483,.005,.024,.002)
    box(a,m.graphite,.243,.429,.464,.036,.129,.012,.003)
    box(a,m.iron,.243,.431,.474,.01,.111,.008)
    if(j%2===0)for(let k=0;k<2;k++)screw(a,m,.262,high-.149-k*.706,.462,.009)
    if(Math.abs(j)===1||j===-4){
       face(a,danger(),0,1.254,.462,.163,.149)
       label(a,0,1.13,.461,.288,.052,'UZAMČENO   /   VN','#efca71','#241918')
    }
    if(j===0||Math.abs(j)===5){
       for(let k=0;k<6;k++){
          box(a,m.frame,0,1.471+k*.032,.461,.407,.013,.003)
          box(a,bright,0,1.478+k*.032,.463,.416,.017,.021).rotation.x=.389
       }
    }
    if(j===4||j===-3||!j){
       const tag=!j?'MĚNIČ   /   M'+(s===1?'2':'1'):s===1?(j>0?'PŘÍSTROJE AC':'ODPORNÍK'):(j>0?'ODPORNÍK':'PŘÍSTROJE AC')
       label(a,0,1.738,.461,.362,.063,tag,'#252e32','#efe8d8',true)
    }
 }else{
    // Hloubka a boční, zadní i horní stěna. Dvířka mají skutečný volný otvor.
    for(const i of sides){
       box(a,m.ivory,i*.295,.941,.026,.038,1.782,.878)
       box(a,m.lid,i*.253,.942,.449,.057,1.785,.028)
    }
    box(a,m.frame,0,.956,-.324,.596,1.797,.036)
    box(a,m.ivory,0,1.688,.052,.55,.277,.777)
    box(a,m.ivory,0,.245,.052,.55,.342,.777)
    box(a,m.lid,0,1.674,.447,.447,.244,.029)
    box(a,m.lid,0,.236,.447,.447,.328,.029)
    label(a,0,1.72,.464,.416,.055,(names[key]||auxiliaryName(key)).toUpperCase(),'#2d4346','#f3ecd7',true)
    label(a,0,1.65,.464,.398,.042,'DIDAKTICKÁ REKONSTRUKCE','#d5d7cb','#344141')
 }
 for(const y of [.32,1.522])cyl(a,m.rim,-.309,y,.461,.012,.114,10)
}
function airEquipment(a,m){
 for(const y of [.631,.929,1.227]){
    const v=group(a,-.087,y,.074)
    cyl(v,m.ivory,0,0,0,.118,.434,22,'z')
    for(const i of sides){
       cyl(v,m.ivory,0,0,i*.219,.117,.058,20,'z',.087)
       cyl(v,m.iron,0,0,i*.119,.121,.023,20,'z')
    }
    cyl(v,m.gold,0,0,.265,.027,.05,6,'z')
    cyl(v,m.frame,0,0,.295,.014,.026,10,'z')
    tube(v,m.iron,[[0,0,.296],[.019,-.027,.325],[.082,-.029,.328],[.159,-.008,.278],[.201,.025,.218]],.009)
 }
 box(a,m.iron,.109,.983,.199,.039,1.094,.336)
 for(let j=0;j<5;j++){
    const u=group(a,.151,.612+j*.148,.313)
    box(u,m.graphite,0,0,0,.08,.096,.073,.006)
    box(u,m.iron,0,.018,.043,.081,.053,.019)
    cyl(u,m.gold,0,-.019,.043,.014,.022,6,'z')
    box(u,j%2?m.burgundy:m.black,0,-.023,.059,.046,.017,.009)
    tube(u,m.black,[[.011,.052,.015],[.061,.067,-.007],[.069,.076,-.086],[.045,.121,-.141]],.007)
 }
 for(let k=0;k<7;k++)box(a,k%3?m.yellow:m.orange,.151,1.286+k*.027,.309,.077,.022,.053)
 gauge(a,m,-.08,1.435,.247,.081,null,'bar',10)
 for(const i of sides)box(a,m.ivory,i*.239,.973,.267,.025,1.071,.053)
 label(a,.093,.465,.378,.21,.041,'KONTROLA ZRAKEM','#222f36','#d8ddd5')
}
function tools(a,m){
 // Textilní pořadač, nástavce, klíče a svinuté servisní šňůry.
 box(a,m.graphite,0,1.193,.046,.407,.619,.038)
 for(let j=0;j<6;j++){
    const x=(j-2.5)*.064
    box(a,m.iron,x,1.116,.079,.014,.245+j*.027,.011,.003)
    ring(a,m.iron,x,1.24+j*.014,.078,.012+j*.0024,.006,'z',10)
    ring(a,m.iron,x,.986-j*.013,.078,.013+j*.002,.005,'z',10)
    box(a,m.trim,x,1.065,.104,.052,.061,.027)
    box(a,m.frame,x,.802,.214,.048,.052,.043)
    cyl(a,m.rim,x,.852,.219,.016+j*.0015,.055,12)
 }
 for(const y of [.526,.772])box(a,m.lid,0,y,.103,.461,.029,.584)
 const bag=group(a,0,.633,.124)
 box(bag,m.grip,0,0,0,.38,.177,.289,.036)
 box(bag,m.burgundy,0,.054,0,.382,.026,.291,.009)
 for(const x of [-.117,.117])box(bag,m.iron,x,.035,.149,.034,.059,.019)
 tube(bag,m.rubber,[[-.072,0,.152],[-.056,.009,.222],[.056,.009,.222],[.072,0,.152]],.012)
}
function installation(a,m){
 box(a,m.trim,0,.94,.181,.42,1.02,.04)
 for(let j=0;j<3;j++){
    const y=.635+j*.318
    box(a,m.rim,0,y,.241,.413,.023,.039)
    box(a,m.ivory,0,y+.142,.241,.418,.051,.056)
    label(a,0,y+.143,.271,.33,.023,['A1    A2    A3    A4    A5','B1    B2    B3    B4    B5','C1    C2    C3    C4    C5'][j],'#e1e3d3','#253943')
    for(let i=0;i<5;i++){
       const x=(i-2)*.071
       box(a,j===0?m.graphite:m.iron,x,y,.297,.062,.105,.061,.006)
       box(a,j===1?m.orange:m.rim,x,y+.019,.332,.051,.019,.016)
       for(const sign of sides){
         cyl(a,m.rim,x+sign*.011,y-.021,.334,.009,.014,8,'z')
         const mat=j===1?m.blue:sign===1?m.black:m.burgundy
         tube(a,mat,[[x+sign*.014,y+.048,.318],[x+sign*.012,y+.084,.307],[x+.015,y+.112,.243]],.004,6)
       }
    }
 }
 label(a,0,1.477,.338,.374,.043,'MĚŘICÍ ADAPTÉRY','#243a42','#f2edd3')
}
function opening(root,cover,m,s,j,key){
 const z=j*.631
 const frame=group(cover,.953*s,1.52,z,-s*pi/2)
 const hinge=group(frame,-.222,0,.476)
 box(hinge,m.lid,.222,.978,0,.441,1.137,.023,.009)
 for(const y of [.528,1.42]){
    cyl(hinge,m.iron,0,y,0,.014,.114,12)
    box(hinge,m.iron,.02,y,.005,.049,.071,.011)
 }
 for(const sign of sides){
   box(hinge,m.graphite,.381,1.088,sign*.017,.046,.169,.012,.003)
   box(hinge,m.rim,.381,1.088,sign*.027,.023,.123,.009,.003)
 }
 label(hinge,.202,.944,.012,.264,.063,({air:'PNEU',tools:'NÁŘADÍ',kit:'ADAPTÉRY'})[key],'#343c42','#efe8d8')
 bake(hinge)
 const inside=group(root,.953*s,1.52,z,-s*pi/2)
 ;({air:airEquipment,tools,kit:installation})[key](inside,m)
 bake(inside)
 const needle=key==='air'?group(inside,-.08,1.435,.307):null
 if(needle)box(needle,m.burgundy,0,.026,0,.004,.056,.003)
 const coverPane=group(frame)
 // Vizuální prohlídka přes pevný vnitřní průhledný kryt. Bez povelů na skutečné prvky.
 const clear=plain(0x99b3ae,.15,.25,{transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false})
 face(coverPane,clear,0,.978,.414,.435,1.139)
 for(const x of sides)box(coverPane,m.rim,.211*x,.978,.421,.009,1.13,.011)
 bake(coverPane)
 let value=0
 function position(t,u=.381){
    const ang=t*2.045
    return [s*(.477-Math.sin(ang)*u),z+s*(Math.cos(ang)*u-.222)]
 }
 function blocks(t=value){
    if(t<.015)return []
    const out=[]
    for(let k=0;k<9;k++){
       const [x,z]=position(t,.023+.049*k)
       out.push([x-.031,x+.031,z-.031,z+.031])
    }
    return out
 }
 function update(state,dt){
    const desired=Number(!!state.cabinets?.[key]),b=state.player
    if(value!==desired){
       const next=value+Math.sign(desired-value)*Math.min(Math.abs(desired-value),dt*2.38)
       const hits=t=>b&&blocks(t).some(([x,r,z,w])=>(b.x-T.MathUtils.clamp(b.x,x,r))**2+(b.z-T.MathUtils.clamp(b.z,z,w))**2<.17**2)
       if(!hits(next)||hits(value))value=next
    }
    hinge.rotation.y=-value*2.045
    if(needle)needle.rotation.z=2.35-state.pressure*.47
    inside.visible=!!(value>.004||state.cut)
    coverPane.visible=value>.004
 }
 function target(state){
   const [x,z]=position(value)
   return {id:'cab:'+key,r:.237,x,y:2.608,z,label:names[key]+(state.cabinets?.[key]?' · zavřít':' · otevřít')}
 }
 return {target,update,blocks}
}
function overhead(p,m){
 for(const s of sides){
   for(let j=0;j<4;j++)cyl(p,j===0?m.rubber:m.ivory,s*(.291+.065*j),2.041,0,.029,10.198,12,'z')
   for(let k=-6;k<=6;k++){
      box(p,m.iron,s*.397,2.008,.786*k,.29,.012,.033)
      box(p,m.black,s*.512,2.05,.786*k,.024,.078,.03)
   }
 }
 for(const z of [-3.001,2.921])for(let q=0;q<3;q++){
      const i=group(p,0,0,z+q*.067)
      tube(i,q===0?m.rubber:m.ivory,[[-.701,1.933,0],[-.321,1.965,0],[.271,1.956,0],[.702,1.941,0]],.026)
      for(const x of sides)cyl(i,m.iron,.446*x,1.956,0,.031,.064,10,'x')
 }
}
export function hall(root,cover,m,lamp){
 const p=group(cover,0,1.52,0),doors=addLockers(cover,m),tread=checker()
 const closed=[],extra=cabinPanels(root,cover,m),machineLamp=lamp.clone()
 const shadowMat=m.shade.clone();shadowMat.opacity=.21
 const shade={shade:shadowMat}
 box(p,m.frame,0,-.045,0,2.93,.081,10.22)
 box(p,m.lid,0,2.17,0,2.19,.107,10.338)
 for(let k=-8;k<=8;k++){
   box(p,tread,0,-.012,k*.6,1.08,.026,.594,.005)
   for(const s of sides){
     cyl(p,m.iron,.414*s,.002,.6*k+.219,.009,.003,6)
     shadow(p,shade,.507*s,.003,k*.6,.22,1.521)
   }
 }
 for(const s of sides){
   for(let j=-6;j<=6;j++){
      const key=doorAt.get(s+'/'+j),aux=auxiliaryAt(s,j)
      cabinets(p,m,s,j,key||aux)
      if(key)doors.push(opening(root,cover,m,s,j,key))
      else if(aux)extra.push(auxiliary(root,cover,m,aux))
      else closed.push(lockedTarget(s,j))
   }
 }
 overhead(p,m)
 for(let j=-3;j<=3;j++){
   box(p,m.frame,0,2.081,j*1.526,.413,.046,.138)
   box(p,machineLamp,0,2.052,j*1.526,.381,.015,.112)
   if(Math.abs(j)===3){
     box(p,m.backup,.174,2.041,j*1.526,.022,.011,.078)
   }
 }
 bake(p)
 return {
   interior:p,
   blocks:()=>doors.flatMap(d=>d.blocks()).concat(extra.flatMap(d=>d.blocks())),
   targets:s=>doors.map(d=>d.target(s)).concat(closed,extra.flatMap(d=>d.targets(s))),
   update(s,dt){
     for(const door of doors)door.update(s,dt)
     for(const door of extra)door.update(s,dt)
     machineLamp.color.setHex(0xfff6df).multiplyScalar((s.machineLight??s.cabin)?3.5:.025)
   }
 }
}
