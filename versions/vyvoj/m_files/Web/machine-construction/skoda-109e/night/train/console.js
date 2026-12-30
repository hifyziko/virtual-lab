import * as T from 'three'
import {fitReceiver} from './receiver.js'
import {box,ring,pipe,cyl} from './detail.js'
import {beam,part,face,group,bake,TAU} from '../../src/engine/parts.js'
import {label,ink} from '../../src/world/markings.js'
import {arc,radial,screw,tile,lens,shadow} from '../../src/world/kit.js'
import {paint,plain,glow} from '../../src/engine/materials.js'

const layout=[['panel','P','DISPLEJE'],['head','L','ČELO'],['cab','K','KABINA'],null,null,['horn','T','HOUKAČKA'],['wiper','G','STĚRAČ']]
const speedReading=speed=>speed>0&&speed<.5?'<1':String(Math.round(speed))
const pi=Math.PI
function dial(c,x,y,r,speed,limit=220,pressure=false,unit='km/h'){
 c.save();c.translate(x,y)
 c.fillStyle=pressure?'#1e2324':'#0a1e2b';c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
 c.lineWidth=r*.023;c.strokeStyle='#7d969c';c.stroke()
 const rot=v=>-2.37+4.74*v/limit
 const point=(v,f)=>[Math.sin(rot(v))*r*f,-Math.cos(rot(v))*r*f]
 c.textAlign='center';c.textBaseline='middle'
 for(let i=0;i<=55;i++){
   c.strokeStyle=i>49?'#ff8b67':'#e5e9d8';c.lineWidth=i%5?1.9:3.3
   const v=i*limit/55
   c.beginPath();c.moveTo(...point(v,.95));c.lineTo(...point(v,i%5?.91:.84));c.stroke()
   if(!(i%5)){c.font='bold '+r*.139+'px Arial';c.fillStyle=c.strokeStyle;c.fillText(Math.round(v),...point(v,.7))}
 }
 c.font='bold '+r*.127+'px Arial';c.fillStyle='#b9cec8';c.fillText(pressure?'bar':unit,0,r*.48)
 c.fillStyle=pressure?'#ff7041':'#f6d54d'
 c.rotate(rot(speed));c.beginPath();c.moveTo(0,-r*.91);c.lineTo(-r*.036,r*.115);c.lineTo(r*.036,r*.115);c.fill()
 c.beginPath();c.fillStyle='#919899';c.arc(0,0,r*.082,0,TAU);c.fill();c.restore()
}

function drawScreen(c,id,state){
 const {speed=0,clock=0,unit=1,pressure=2.4}=state
 const amber='#faba39',mint='#8ee1ca',grey='#b4c8cb',fg='#effbfa',bg='#111b21'
 c.fillStyle=bg;c.fillRect(0,0,640,480)
 tile(c,0,0,105,43,'380',fg,'#286279',23)
 tile(c,105,0,354,43,['POMOCNÉ POHONY','PŘEHLED VOZIDLA','JÍZDA   •   STAN. '+unit][id],fg,'#1d303f')
 const s=Math.floor(clock)
 tile(c,459,0,181,43,new Date(1000*(s+2*3600+17*60)).toISOString().slice(11,19),fg,'#16354a')
 if(id===2){
   dial(c,166,224,145,speed,230)
   dial(c,477,224,145,Math.abs(state.tractive||0),300,false,'kN')
   tile(c,114,351,113,51,speedReading(speed),fg,'#182f41',41)
   tile(c,365,351,214,51,state.voltage||'0 V',amber,'#182f41',30)
 }else if(id===1){
   for(let j=0;j<4;j++){
     const x=24+j*152,lost=j===2&&!state.voltage
     tile(c,x,64,135,37,'TM  '+(j+1),fg,'#28475b')
     c.fillStyle='#122b3d';c.fillRect(x,108,135,169)
     for(let k=0;k<8;k++){c.fillStyle='#345362';c.fillRect(x+6,117+20*k,123,1)}
     for(let k=0;k<3;k++){
       const h=Math.min(speed*.58,[104,109,88][k])
       c.fillStyle=[mint,'#659ad6',amber][k];c.fillRect(x+13+k*40,269-h,27,h)
     }
     ;['TM','M','U'].forEach((name,k)=>tile(c,x+12+40*k,113,29,25,name,fg,'#1d3344',14))
     tile(c,x,282,135,34,'km/h',grey,'#1d3344',17)
     tile(c,x,318,135,54,lost?'—':speedReading(speed),lost?amber:fg,'#071823',34)
   }
   tile(c,18,384,600,35,state.voltage?'OTÁČKY TM   /   PŘEPOČET NA RYCHLOST':'TM3   /   BEZ SIGNÁLU OTÁČEK',amber,'#302b23',19)
 }else{
   ;['Světlo kabiny','Zásobník vzduchu','Čelní osvětlení','Palubní síť','Stěrač'].forEach((a,i)=>{
     tile(c,20,60+i*70,365,60,a,grey,'#243743',25)
     const value=[state.cab?'ZAP':'VYP',pressure.toFixed(2).replace('.',',')+' bar',state.head?'ZAP':'VYP',(state.battery??24).toFixed(1).replace('.',',')+' V',state.wiper?'CHOD':'KLID'][i]
     tile(c,390,60+i*70,228,60,value,mint,'#12272d',23)
   })
 }
 tile(c,0,431,640,49,state.voltage?'SIMULACE':'ODSTAVENO   /   BEZ TRAKČNÍHO NAPĚTÍ','#1a1711','#edae39',22)
}
function screen(p,m,id,w){
 const h=w*.718
 box(p,m.black,0,0,.022,w,h,.03,.008)
 box(p,m.graphite,0,0,.038,w-.024,h-.024,.009,.004)
 const W=w-.089,H=W*.75
 const {surface,tex}=lens(p,0,0,.044,W,H,(c)=>drawScreen(c,id,{}),640)
 for(let s of [-1,1]){
   for(let i=0;i<10;i++){
     const x=(i-4.5)*(W+.003)/10,y=s*(H/2+.015)
     box(p,m.rim,x,y,.045,.021,.021,.006,.003)
     box(p,m.black,x,y,.048,.018,.018,.005,.002)
     if(i%2===0)label(p,x,y,.051,.011,.009,(s<0?'F':'')+(i+1),null,'#ffffff')
   }
   for(let j=0;j<7;j++){
     const x=s*(W/2+.015),y=(j-3)*H/7
     box(p,m.rim,x,y,.045,.02,.02,.007,.002)
     box(p,m.black,x,y,.049,.016,.016,.005,.002)
     cyl(p,m.chalk,x,y,.052,.0016,.001,8,'z')
   }
   for(const t of [-1,1])screw(p,m,s*(w/2-.008),t*(h/2-.023),.04,.004)
 }
 return state=>{
   surface.material.color.setScalar(state.damage?.["panel"+state.unit] ? .002 : state.panel ? 1 : .095)
   drawScreen(tex.image.getContext('2d'),id,state);tex.needsUpdate=true
 }
}
function toggle(p,m,x,z,type,tag,material){
 const o=group(p,x,0,z)
 cyl(o,m.rim,0,.003,0,.021,.005)
 cyl(o,m.black,0,.008,0,.018,.008)
 if(type===0){
   cyl(o,m.dark,0,.023,0,.012,.02)
   box(o,m.black,0,.043,0,.017,.031,.039,.005).rotation.x=.17
   box(o,m.chalk,0,.059,0,.002,.001,.017)
 }else if(type===1){
   cyl(o,m.iron,0,.027,0,.006,.032)
   cyl(o,m.black,0,.052,0,.018,.03,32,'y',.015)
   cyl(o,m.black,0,.069,0,.016,.006)
 }else cyl(o,material||m.blue,0,.015,0,.014,.011)
 if(tag)label(o,0,.001,.038,.077,.014,tag,'#305878','#eafaff').rotation.x=-pi/2
}
function lever(p,m,x,z,large){
 const o=group(p,x,0,z)
 box(o,m.black,0,.004,0,.108,.146,.009,.008)
 const half=cyl(o,m.graphite,0,-.013,0,.07,.085,48,'x')
 for(let j=-1;j<2;j++)ring(o,m.black,j*.02,-.013,0,.07,.002,'x')
 const arm=group(o,0,.031,0);arm.rotation.x=large?-.034:.19
 cyl(arm,m.rim,0,.055,0,.009,.11)
 cyl(arm,m.black,0,.11,0,.018,.028)
 if(large){
  box(arm,m.grip,0,.132,0,.11,.041,.045,.013)
  for(const s of [-1,1])cyl(arm,m.black,.049*s,.132,0,.021,.013,24,'x')
 }else{cyl(arm,m.black,0,.143,0,.018,.074,32,'y',.025);cyl(arm,m.grip,0,.181,0,.023,.005)}
 for(let i=0;i<6;i++)box(o,m.chalk,-.048,.01,-.05+i*.02,.009,.002,.002)
 label(o,0,.001,.09,.11,.019,large?'JÍZDA   /   BRZDA':'PŘÍMOČINNÁ','#345b72','#edf9f7').rotation.x=-pi/2
}
function matice(p,m){
 const o=group(p,0,.831,-.435)
 box(o,m.black,0,.002,0,.39,.01,.198,.006)
 box(o,m.graphite,0,.008,0,.378,.006,.186,.004)
 const tones=[m.litGreen,m.backup,m.yellow,m.chalk,m.litGreen,m.blue,m.red]
 for(let j=0;j<5;j++)for(let i=0;i<12;i++){
   const x=(i-5.5)*.03,z=(j-2)*.034
   box(o,m.black,x,.014,z,.028,.007,.03,.002)
   box(o,tones[(i<2&&j<3?6:i<5?2:(i+2*j)%5)],x,.019,z,.023,.007,.025,.002)
 }
 const map=paint(864,410,(c,w,h)=>{
   c.font='bold 17px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#112427'
   const labels=['HV','V','B1','B2','T1','T2','T3','T4','CP','INV','S','P','STOP','R','AKU','24','AC','DC','Z','P','T','K','M','O']
   for(let j=0;j<5;j++)for(let i=0;i<12;i++)c.fillText(labels[(i+j*12)%labels.length],36+72*i,41+j*82,49)
 })
 face(o,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.023,0,.36,.17,0,-pi/2)
 for(let s of [-1,1])cyl(o,m.iron,.155*s,.023,-.1,.009,.064,20,'x')
 box(o,m.panel,0,.006,-.178,.385,.012,.145,.004)
 box(o,m.body,0,.013,-.178,.367,.005,.129,.003)
}

// The call remains lit until the technician depresses the cradle switch.
const outgoing=s=>s.number||(s.prologue&&(s.call==='ring'||s.call==='talking'||(s.incident!=null&&s.incident<.75))?'214':'')
function radio(p,m,unit,seat){
 const o=group(p,1.012,.962,.13,-.86)
 o.rotation.order='YXZ';o.rotation.x=-.45
 const base=group(o)
 base.rotation.x=.45
 box(base,m.trim,-.047,-.125,.048,.215,.014,.081,.005)
 for(const x of [-.138,.042])box(base,m.iron,x,-.084,.048,.011,.070,.062,.003)
 box(o,m.trim,0,0,0,.367,.214,.12,.02)
 box(o,m.black,0,0,.06,.338,.186,.035,.01)
 fitReceiver(o,m,unit,seat)
 const display=lens(o,.028,.049,.078,.199,.056,()=>{})
 const keys=[['SOS','1','2','3','4','5','F1'],['C','6','7','8','9','0','F2'],['×','▲','▼','◀','▶','R','OK']]
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   box(o,m.trim,-.051+.031*i,.001-j*.028,.081,.026,.022,.006,.003)
   box(o,i===0?m.red:m.black,-.051+.031*i,.001-j*.028,.085,.023,.019,.005,.002)
 }
 const panel=lens(o,.042,-.027,.0878,.217,.084,(c,w,h)=>{
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#ffebba'
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
     c.font='bold '+(keys[j][i].length>1?21:30)+'px Segoe UI'
     c.fillText(keys[j][i],w*(i+.5)/7,h*(j+.5)/3,49)
   }
 })
 panel.surface.material.alphaTest=.28
 let last=''
 return s=>{
    const line=outgoing(s)
    const text=line?'VOLÁNÍ   '+line:'MÍSTNÍ SÍŤ'
    if(text===last)return
    last=text
    const {tex}=display,{image}=tex,ctx=image.getContext('2d')
    tile(ctx,0,0,image.width,45,'DEPO JIH     /     231','#fff2ab','#272920',32)
    tile(ctx,0,45,image.width,image.height-45,text,'#ffe289','#584813',66)
    tex.needsUpdate=true
 }
}
export function consoleDesk(scene,m,unit){
 const p=group(scene),updates=[]
 arc(p,m.trim,1.167,1.76,.695,.798,-.932,.932)
 arc(p,m.top,1.185,1.705,.794,.826,-.927,.927)
 arc(p,m.black,1.146,1.188,.765,.832,-.928,.928)
 arc(p,m.body,1.705,1.9,.755,1.156,-.843,.843)
 arc(p,m.graphite,1.626,1.749,1.151,1.181,-.857,.857)
 for(let s of [-1,1]){
   const base=radial(p,s*.596,1.55,.37)
   box(base,m.body,0,0,0,.805,.733,.435,.047)
   box(base,m.trim,0,-.015,.212,.72,.558,.034,.022)
   box(base,m.body,0,-.015,.233,.691,.535,.02,.014)
   for(let j=0;j<7;j++)box(base,m.dark,0,-.162+j*.022,.247,.32,.009,.012,.003)
   for(let j of [-1,1])screw(base,m,j*.306,.18,.247,.014)
   pipe(base,m.rim,[[-.081,.162,.245],[-.081,.162,.273],[.081,.162,.273],[.081,.162,.245]],.009,.013)
   shadow(p,m,.77*s,.004,-.08,1.28,1.086)
 }
 for(let i=-3;i<=3;i++){
   const mod=radial(p,i*.243,1.644,1.001,-.32)
   box(mod,m.trim,0,0,-.022,.407,.369,.084,.013)
   box(mod,i===1?m.trim:m.panel,0,0,.018,.381,.33,.017,.007)
   if(i===-2||i===-1||i===0)updates.push(screen(mod,m,i+2,.367))
   else if(i===1){
     for(const s of [-1,1]){
       cyl(mod,m.black,.017,.077*s,.039,.072,.036,56,'z')
       ring(mod,m.rim,.017,.077*s,.059,.067,.004,'z')
       const map=paint(320,320,c=>{c.fillStyle='#192429';c.fillRect(0,0,320,320);dial(c,160,160,156,s>0?0:2.4,11,true)})
       if(s<0){
         let last=-1
         updates.push(state=>{
           const v=Math.round(state.pressure*50)/50
           if(last===v)return
           last=v
           dial(map.image.getContext('2d'),160,160,156,v,11,true)
           map.needsUpdate=true
         })
       }
       part(mod,new T.MeshBasicMaterial({map}),new T.CircleGeometry(.064,48),.017,.077*s,.06)
       for(let j=0;j<4;j++){
         const x=.128*s,y=-.114+j*.077
         cyl(mod,m.rim,x,y,.04,.021,.029,24,'z')
         cyl(mod,s===1&&j===0?m.red:m.blue,x,y,.056,.016,.018,24,'z')
         cyl(mod,m.aqua,x-.027*s,y-.023,.036,.004,.008,16,'z')
       }
     }
   }else if(i===2){
     box(mod,m.black,0,0,.033,.31,.248,.019,.006)
     const radioPanel=lens(mod,0,.013,.046,.273,.163,(c,w,h)=>{
       c.fillStyle='#0a1e22';c.fillRect(0,0,w,h)
       tile(c,0,0,w,49,'SPOJENÍ   /   MÍSTNÍ','#8fcfc6','#12363a',24)
       tile(c,0,59,w,107,'– – –','#eff8c3','#0a1e22',94)
       tile(c,0,174,w,60,'OBVOD   /   DEPO','#f7a640','#0a1e22',25)
       for(let i=0;i<17;i++){c.fillStyle=i<8?'#4bada3':'#2d4d4a';c.fillRect(42+i*26,251,20,19)}
     })
     let lastNumber=''
     updates.push(state=>{
       radioPanel.surface.material.color.setScalar(state.damage?.["panel"+state.unit] ? .002 : state.panel ? 1 : .095)
       const n=state.number||''
       if(n===lastNumber)return
       lastNumber=n
       const {image}=radioPanel.tex,ctx=image.getContext('2d')
       tile(ctx,0,59,image.width,107,n||'– – –','#eff8c3','#0a1e22',94)
       tile(ctx,0,174,image.width,60,n?'VYZVÁNÍ':'OBVOD   /   DEPO','#f7a640','#0a1e22',25)
       radioPanel.tex.needsUpdate=true
     })
     for(let j=0;j<9;j++)box(mod,j<2?m.led:m.trim,(j-4)*.03,-.092,.05,.024,.016,.01,.002)
   }else{
     for(let j=0;j<20;j++)box(mod,m.black,0,-.084+j*.009,.028,.263,.004,.005)
     label(mod,0,.114,.028,.22,.031,i<0?'380   /   STANOVIŠTĚ '+unit:'INTERKOM','#16232b','#cdcebd')
   }
   for(let side of [-1,1])for(let t of [-1,1])screw(mod,m,side*.179,t*.15,.029)
 }
 matice(p,m)
 lever(radial(p,.198,1.445,.832),m,0,0,true)
 lever(radial(p,.375,1.45,.832),m,0,0,false)
 const bank=radial(p,-.368,1.4,.832), switches=[]
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){
   const x=(k-1.5)*.136,z=(j-1)*.112
   const [interactive,key,tag]=layout[j*4+k]||[]
   if(interactive){
      const o=radial(scene,-.368,1.4,.832)
      const g=group(o,x,.01,z)
      cyl(bank,m.iron,x,.004,z,.024,.008,32)
      cyl(bank,m.black,x,.009,z,.02,.006,32)
      if(interactive==='horn'){
        cyl(g,m.iron,0,.011,0,.028,.022)
        cyl(g,m.yellow,0,.027,0,.032,.015)
        cyl(g,m.yellow,0,.036,0,.029,.005)
        box(g,m.black,-.006,.039,0,.009,.001,.009)
        cyl(g,m.black,.004,.039,0,.005,.014,16,'x',.012).scale.x=.08
      }else{
        cyl(g,m.rim,0,.022,0,.007,.046)
        cyl(g,m.black,0,.049,0,.016,.03,32,'y',.013)
        box(g,m.chalk,0,.064,0,.003,.001,.012)
      }
      const led=glow(0x66ffc8,1)
      cyl(bank,led,x+.041,.004,z,.006,.006,16)
      label(bank,x,.001,z+.045,.106,.019,key+' · '+tag,'#172c34','#ffe3aa').rotation.x=-pi/2
      switches.push({g,led,interactive})
      continue
   }
   toggle(bank,m,x,z,(j+k)%3,['PULT','ČELO','KABINA','CLONA','VENT.','DÁLKOVÁ','STĚRAČ','MLHA','PÍSEK','SVĚTLA','VŮZ','DVEŘE'][j*4+k],k===3?m.chalk:m.blue)
 }
 for(let i=0;i<4;i++)toggle(radial(p,.52+.088*i,1.393,.832),m,0,0,i%3,['ŘÍZENÍ','POTVRDIT','REŽIM','TEST'][i])
 const stop=radial(p,-.643,1.516,.831)
 cyl(stop,m.yellow,0,.005,0,.057,.009);cyl(stop,m.black,0,.023,0,.032,.032)
 cyl(stop,m.burgundy,0,.049,0,.035,.039);cyl(stop,m.red,0,.072,0,.047,.021)
 label(stop,0,.001,.079,.095,.023,'NOUZE','#e5b638','#211c14').rotation.x=-pi/2
 for(let i=-3;i<=3;i++){
   const vent=radial(p,i*.19,1.883,1.163)
   cyl(vent,m.black,0,0,0,.051,.011)
   ring(vent,m.iron,0,.006,0,.05,.003)
   for(let k=-3;k<=3;k++)box(vent,m.trim,0,.007,k*.011,.086-Math.abs(k)*.009,.008,.004)
 }
 updates.push(radio(p,m,unit,scene.parent||scene))
 // Papírové rozkazy, mosazná spona, propiska.
 const sheet=radial(p,-.774,1.345,.838)
 for(let j=0;j<5;j++)box(sheet,j===0?m.blue:m.chalk,0,.003*j,0,.224,.002,.294).rotation.y=.014*j
 const paper=paint(512,660,(c,w,h)=>{
   tile(c,0,0,w,h,'','','#f4efd6')
   tile(c,26,23,460,58,'PŘEDÁNÍ VOZIDLA    /    380','#212935','#bebfab',25)
   for(let i=0;i<12;i++){
     c.fillStyle='#7a8a82';c.fillRect(27,102+i*36,454,1)
     c.font='18px monospace';c.textAlign='left';c.fillStyle='#313433'
     c.fillText(String(i+1).padStart(2,'0')+'     '+(40+i)+',0       22.'+String(9+i).padStart(2,'0')+'      '+(i===5?'DEPO':'•'),34,123+i*36)
   }
   c.strokeStyle='#a12d28';c.lineWidth=4;c.strokeRect(26,281,452,34);c.strokeRect(316,552,144,61)
 })
 face(sheet,plain(0xffffff,0,.85,{map:paper}),0,.014,0,.219,.285,0,-pi/2)
 box(sheet,m.rim,0,.018,-.133,.075,.009,.017,.003)
 cyl(sheet,m.blue,.086,.02,.023,.006,.141,16,'z')
 cyl(sheet,m.rim,.086,.02,.101,.006,.016,16,'z',.001)
 scene.attach(sheet);bake(sheet)
 sheet.userData.cargo=['orders'+unit,.136,.015,.15]
 bake(p)
 let previous=''
 return s=>{ s.unit=unit;
   for(const {g,led,interactive} of switches){
     if(interactive==='horn')g.position.y=s.horn||s.clock-s.hornAt<.22?-.003:.01
     else g.rotation.x=s[interactive]?-.42:.42
     led.color.set(s[interactive]?0x48ffbd:0x0d2923)
   }
   const k=[outgoing(s),s.call,s.voltage,Math.round(s.pressure*50),Math.floor(s.clock),speedReading(s.speed),s.stopped,s.head,s.door>.5,s.cab,s.wiper,s.panel,s.damage?.["panel"+unit]].join()
   if(previous!==k){for(const f of updates)f(s);previous=k}
 }
}
