// Hra používá vlastní nízkonapěťové kontrolní moduly. Dispozice v prostoru
// vychází z přílohy C, přístroje ani jejich zapojení nejsou servisní podklad.
import * as T from 'three'
import {group,bake,part,face} from '../../src/engine/parts.js'
import {plain,paint,glow} from '../../src/engine/materials.js'
import {label,gauge} from '../../src/world/markings.js'
import {screw} from '../../src/world/kit.js'
import {box,cyl,pipe,ring} from './detail.js'

const sides=[-1,1]
const volts=s=>(s.battery??24.6).toFixed(2).replace('.',',')+' V'
const pressure=s=>(s.pressure??2.4).toFixed(2).replace('.',',')+' bar'
const fan=s=>s.machineVent?'V CHODU':'V KLIDU'
// Karty leží v lisovaném rámečku na rubu levých dvířek. Jedna textura
// na typ sestavy, záznamy jsou pouze ilustrace pro zdejší fiktivní moduly.
const papers=new Map()
export function paperChart(p,m,id){
 const type=instruments[id]?.build
 if(!papers.has(type)){
  const pneumatic=type===compressor||type===pneumatics
  const vent=type===exchanger
  const electronic=type===cards||type===telemetry||type===recorder
  const title=pneumatic?'VZDUCH':vent?'CHLAZENÍ':electronic?'DIAGNOSTIKA':'KONTROLA'
  const map=paint(320,512,(c,w,h)=>{
   c.fillStyle='#efeada';c.fillRect(0,0,w,h)
   c.fillStyle='#354551';c.fillRect(11,12,w-22,53)
   c.textAlign='center';c.font='bold 28px Arial';c.fillStyle='#f4edd4'
   c.fillText(title,w/2,48)
   c.strokeStyle='#4b5553';c.lineWidth=2;c.fillStyle='#36474c'
   c.font='18px Arial'
   const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
   const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
   for(let j=0;j<3;j++){
    const y=114+j*75
    c.fillText(String(j+1),32,y+7);dot(74,y,10)
    if(pneumatic){
     dot(153,y,23);line(153,y,139,y-17);line(85,y,130,y);line(176,y,230,y)
     c.strokeRect(230,y-11,43,22)
    }else if(electronic){
     c.strokeRect(128,y-19,74,38);line(84,y,128,y);line(202,y,273,y)
     c.fillText('A'+j,165,y+6);dot(275,y,4)
    }else{
     c.strokeRect(121,y-10,52,20)
     line(84,y,121,y);line(173,y,219,y);line(219,y,250,y-16)
     dot(219,y,4);dot(251,y,5);line(256,y,277,y)
    }
   }
   c.strokeRect(14,313,292,184)
   for(let i=1;i<5;i++)line(14,313+36*i,306,313+36*i)
   line(108,313,108,497);line(241,313,241,497)
   c.font='bold 17px Arial';c.fillText('PLÁN',61,336)
   c.fillText('PROHLÍDKA',176,336);c.fillText('OK',273,336)
   c.font='17px Arial'
   for(let i=0;i<4;i++){
    const y=372+i*36
    c.fillText(['P1','P2','K1','K2'][i],61,y)
    if(i===3)continue
    c.fillText(['07. 02.','26. 05.','17. 09.'][i],176,y)
    c.strokeStyle='#1f4999';line(265,y-9,270,y-1);line(270,y-1,281,y-15)
   }
  })
  papers.set(type,plain(0xffffff,.07,.63,{map}))
 }
 const sheet=group(p,0,.864,-.016,Math.PI)
 box(sheet,m.trim,0,0,.003,.138,.237,.008)
 face(sheet,papers.get(type),0,0,.008,.127,.21)
 for(const side of sides){
   box(sheet,m.rim,0,side*.106,.01,.129,.011,.007)
   for(const j of sides)screw(sheet,m,j*.053,side*.106,.014,.003)
 }
}
const rows=[
 // id, strana, pole, název, druhá stránka přístroje, obsah
 ['ioA',-1,-6,'Signály stanoviště I',s=>s.a||s.leftA?'OTEVŘENO':'ZAVŘENO',cards],
 ['logger',-1,-5,'Záznam událostí',s=>s.laptop?'RELACE AKTIVNÍ':'ODPOJENO',recorder],
 ['relay',-1,-3,'Pomocná relé',s=>s.head?'SVĚTLA ZAP.':'SVĚTLA VYP.',relays],
 ['duct',-1,-2,'Odtah vzduchu',fan,exchanger],
 ['driveA',-1,0,'Dohled měniče I',()=> 'TM 1, 2   •   0 ot/min',telemetry],
 ['heater',-1,2,'Kontrola topení',()=> 'TOPENÍ VYP.',fuses],
 ['dryer',-1,3,'Vysoušení vzduchu',pressure,pneumatics],
 ['airPump',-1,4,'Kontrola kompresoru',()=> 'MOTOR STOJÍ',compressor],
 ['thermal',1,-3,'Teplota odporníku',()=> 'T2    +19 °C',exchanger],
 ['charge',1,-2,'Kontrola baterie',volts,fuses],
 ['driveB',1,0,'Dohled měniče II',()=> 'TM 3   •   BEZ SIGNÁLU',telemetry],
 ['firePanel',1,4,'Požární signalizace',()=> 'ČIDLA     4 / 4',fire],
 ['ioB',1,5,'Signály stanoviště II',s=>s.b||s.leftB?'OTEVŘENO':'ZAVŘENO',cards],
 ['reservoir',1,6,'Manometry zásoby',pressure,pneumatics]
]
export const instrumentHeight=1.453
export const instruments=Object.fromEntries(rows.map(([id,side,j,name,read,build],i)=>[
 id,{id,side,z:j*.631,name,read,build,code:'D'+String(i+1).padStart(2,'0')}
]))
export function page(s,id){
 const {read}=instruments[id]
 return s.readouts?.[id]?read(s):'DOHLED   /   24 V'
}
export function readPanel(s,id,say){
 s.readouts??={}
 s.readouts[id]=!s.readouts[id]
 s.pressed=id;s.pressedUntil=s.clock+.19
 const {name}=instruments[id]
 say?.(name+' · '+page(s,id).replace(/ +/g,' '))
}
// Žlaby, lisovací dutinky, značení, DIN profily a svorkovnice jsou společné
// všem typům. Jednotlivé druhy přístrojů využívají vlastní sestavy níže.
function wire(p,m,points,r=.003,n=7){
 const path=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
 part(p,m,new T.TubeGeometry(path,n,r,6,false),0,0,0)
}
export function tray(p,m,x){
 const q=group(p,x,.96,.172)
 box(q,m.iron,0,0,0,.043,1.016,.087)
 box(q,m.dark,0,0,.047,.034,1.01,.009)
 box(q,m.body,Math.sign(x)*.016,0,.061,.012,1.013,.029)
 // Otevřené štěrbiny s viditelným tmavým žlabem mezi jednotlivými zuby.
 for(let i=0;i<34;i++)box(q,m.liner,-Math.sign(x)*.006,i*.0295-.486,.061,.032,.019,.027)
 for(const i of [-.47,0,.47]){
  box(q,m.trim,0,i,.076,.044,.022,.006)
  screw(q,m,0,i,.081)
 }
}
function din(p,m,y){
 box(p,m.iron,0,y,.156,.286,.041,.09)
 for(const j of sides)box(p,m.rim,0,y+j*.018,.208,.291,.009,.017)
}
function tag(p,m,y,name,color='#31434a'){
 box(p,m.trim,0,y,.214,.285,.038,.053)
 label(p,0,y,.241,.261,.031,name,'#f1efd9',color)
 for(const j of sides)screw(p,m,j*.136,y,.241,.004)
}
function terminals(p,m,y,prefix,count=8){
 const pitch=.256/count
 din(p,m,y)
 for(let j=0;j<count;j++){
  const x=(j-(count-1)*.5)*pitch
  const side=Math.sign(x)||1
  const housing=j===0?m.blue:j===count-1?m.orange:m.body
  box(p,housing,x,y,.251,pitch-.0018,.072,.088)
  box(p,m.trim,x,y,.296,pitch-.006,.048,.004)
  for(const v of sides){
    cyl(p,m.iron,x,y+.015*v,.299,.008,.004,8,'z')
    box(p,m.rim,x,y+.015*v,.3015,.011,.002,.0016).rotation.z=(j-1)*.33*v
    const to=y+v*(.069+.006*(j%3))
    const color=(j%3===0?m.blue:j%3===1?m.burgundy:m.black)
    wire(p,color,[[x,y+v*.025,.259],[x,y+v*.056,.266],[x+side*.021,to,.229],[side*.155,to+v*.019,.188+j*.004]],.0026)
    cyl(p,m.yellow,x,y+v*.044,.263,.0042,.016,7)
  }
  box(p,m.chalk,x,y,.298,pitch-.003,.011,.005)
 }
 label(p,0,y,.3015,.252,.011,prefix+'1       2         3         4         5         6         7         8','#eee7ce','#13202a')
}
export function breakers(p,m,y,code){
 din(p,m,y)
 const pitch=.041
 for(let j=0;j<6;j++){
  const x=(j-2.5)*pitch
  box(p,m.ivory,x,y,.251,pitch-.0017,.144,.101)
  for(const v of sides){
   box(p,m.liner,x,y+v*.061,.303,.036,.023,.009)
   screw(p,m,x,y+v*.061,.309,.007)
   wire(p,j===0||j===3?m.blue:j===1||j===4?m.burgundy:m.black,[[x,y+v*.067,.249],[x,y+v*.099,.249],[x+.009,y+v*.119,.194],[x+.009,y+v*.121,.123]])
   cyl(p,m.chalk,x,y+v*.084,.249,.005,.014,7)
  }
  box(p,m.chalk,x,y,.314,.039,.096,.031)
  box(p,m.graphite,x,y-.007,.331,.033,.039,.008)
  box(p,j%3?m.black:m.burgundy,x,y-.003,.344,.031,.023,.021).rotation.x=.32
  for(const z of [-1,0,1])box(p,m.iron,x,y+z*.004,.356-z*.0012,.022,.001,.002)
  box(p,m.green,x,y+.021,.331,.02,.005,.004)
 }
 label(p,0,y+.034,.331,.244,.014,code+'1           2            3            4            5            6','#fffcdf','#2f4544')
}
function relays(p,m,id){
 breakers(p,m,id==='relay'?1.226:.658,'K')
 if(id==='relay'){
   tag(p,m,1.091,'K1     K2     K3     K4')
   terminals(p,m,.591,'X')
 }
 din(p,m,.915)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.064
  const d=group(p,x,.915,.235)
  box(d,m.graphite,0,0,0,.06,.182,.087)
  for(const k of sides){
    for(const dir of sides){
     const u=k*.014
     screw(d,m,u,dir*.073,.045,.009)
     wire(d,dir<0?m.blue:m.black,[[u,dir*.083,.024],[u,dir*.117,.026],[u*.43,dir*.128,-.018],[u*.32,dir*.131,-.096]],.003)
    }
  }
  box(d,m.trim,0,0,.051,.056,.115,.019)
  box(d,j%2===0?m.cabinet:m.body,0,0,.075,.05,.101,.038)
  box(d,m.black,0,.011,.095,.037,.048,.006)
  box(d,j%2===0?m.orange:m.blue,0,.011,.101,.022,.031,.009)
  box(d,m.ivory,0,-.033,.095,.03,.011,.005)
 }
}
function cards(p,m,id){
 const side=id==='ioA'?-1:1
 box(p,m.iron,0,1.099,.203,.28,.381,.154,.009)
 box(p,m.black,0,1.101,.291,.257,.335,.043)
 for(let i=0;i<7;i++){
  const x=(i-3)*.0355
  const shell=group(p,x,1.101,.316)
  box(shell,i===2?m.graphite:m.trim,0,0,0,.032,.313,.033)
  for(const j of sides){
   box(shell,m.rim,0,.147*j,.021,.029,.012,.014)
   screw(shell,m,0,.147*j,.029,.0038)
  }
  box(shell,m.chalk,0,.109,.019,.023,.041,.006)
  for(let k=0;k<4;k++){
   const h=.071-k*.014
   box(shell,k===0?m.litGreen:(k===2&&i%2===0?m.backup:m.black),-.005,h,.019,.009,.007,.006)
   box(shell,m.body,.007,h,.018,.006,.003,.004)
  }
  box(shell,m.black,0,-.036,.02,.022,.088,.023)
  for(let k=0;k<5;k++)box(shell,m.rim,0,-.005-k*.013,.033,.014,.005,.005)
  if(i%2!==0){
    box(shell,m.rim,0,-.103,.019,.026,.026,.014)
    box(shell,m.black,0,-.103,.038,.019,.021,.032)
    wire(shell,i===3?m.yellow:m.black,[[0,-.103,.052],[0,-.111,.079],[0,-.177,.074],[.012*side,-.213,-.014],[.044*side,-.217,-.141]],.0048)
  }
 }
 tag(p,m,.825,id==='ioA'?'A   /   VSTUPY I':'B   /   VSTUPY II')
 terminals(p,m,.624,id==='ioA'?'X':'Y')
}
function recorder(p,m){
 for(let j=0;j<2;j++){
  const q=group(p,0,1.267-j*.219,.24)
  box(q,m.graphite,0,0,0,.275,.173,.162,.009)
  box(q,j?m.iron:m.trim,0,0,.082,.256,.153,.009)
  label(q,0,.047,.088,.197,.032,j?'ČASOVÁ ZÁKLADNA':'PAMĚŤ   •   A / B','#ddd7bb','#19282c')
  for(let i=0;i<7;i++)box(q,m.black,-.087+i*.029,0,.087,.019,.007,.005)
  for(const i of sides){
   box(q,m.black,.049*i,-.041,.088,.079,.04,.019)
   box(q,m.rim,.049*i,-.041,.101,.061,.012,.009)
   cyl(q,i>0?m.litGreen:m.led,i*.106,-.042,.09,.006,.01,8,'z')
   for(const k of sides)screw(q,m,.117*i,.066*k,.088)
  }
 }
 tag(p,m,.885,'NAPÁJENÍ   /   ZÁZNAM')
 breakers(p,m,.664,'A')
}
function telemetry(p,m,id){
 const failed=id==='driveB'
 const q=group(p,0,1.157,.19)
 box(q,m.graphite,0,0,0,.273,.342,.166,.007)
 for(let j=0;j<2;j++){
  const x=(j-.5)*.132
  const u=group(q,x,0,.096)
  box(u,m.trim,0,0,0,.125,.325,.043)
  box(u,m.liner,0,.004,.021,.111,.296,.009)
  label(u,0,.116,.027,.088,.039,'TM '+((failed?3:1)+j),'#194157','#e5eaea')
  for(let i=0;i<5;i++){
    box(u,m.black,0,.071-i*.019,.026,.061,.01,.004)
    box(u,i===0?(failed&&!j?m.alarm:m.litGreen):m.iron,0,.071-i*.019,.03,.049,.004,.005)
  }
  cyl(u,m.iron,0,-.061,.041,.033,.028,8,'z')
  cyl(u,m.rim,0,-.061,.061,.026,.022,14,'z')
  cyl(u,m.black,0,-.061,.083,.013,.024,12,'z')
  for(const a of sides)screw(u,m,.046*a,.139,.028)
  wire(u,j?m.blue:m.black,[[0,-.061,.094],[0,-.084,.108],[0,-.179,.093],[x,-.234,.053],[x,-.258,-.107]],.009)
 }
 tag(p,m,.844,failed?'OTÁČKY  /  3 + 4':'OTÁČKY  /  1 + 2')
 terminals(p,m,.632,failed?'Y':'X')
}


function fuses(p,m,id){
 const charging=id==='charge'
 const q=group(p,0,1.157,.205)
 if(charging){
  box(q,m.trim,0,0,0,.277,.373,.172,.012)
  for(const s of sides){
    gauge(q,m,s*.069,.079,.095,.059,s===1?0:.77,s>0?'A':'V',s>0?60:32)
    cyl(q,m.rim,s*.086,-.097,.106,.024,.044,16,'z')
    cyl(q,s>0?m.burgundy:m.black,s*.086,-.097,.142,.017,.031,10,'z')
    wire(q,s>0?m.burgundy:m.black,[[s*.086,-.097,.153],[s*.086,-.109,.185],[s*.114,-.216,.164],[s*.146,-.243,.117],[s*.146,-.27,.005]],.009)
  }
  for(let k=0;k<8;k++)box(q,m.black,0,-.055-k*.012,.086,.093,.006,.003)
 }else{
   for(let j=0;j<3;j++){
    const u=group(q,(j-1)*.091,0,0)
    box(u,m.graphite,0,0,0,.083,.32,.157,.007)
    for(let k=0;k<14;k++)box(u,m.rim,0,.127-k*.019,.089,.079,.004,.04)
    for(const v of sides){
      screw(u,m,0,.149*v,.08)
      wire(u,j===1?m.burgundy:m.black,[[0,v*.145,.01],[0,v*.177,.02],[.025,v*.196,.012],[.051,v*.199,-.082]],.005)
    }
   }
 }
 tag(p,m,.891,charging?'BATERIE  /  24 V':'ČIDLA TEPLOTY')
 box(p,m.trim,0,.675,.17,.274,.315,.094,.007)
 for(let j=0;j<4;j++){
  const u=group(p,(j-1.5)*.064,.675,.251)
  box(u,m.liner,0,0,0,.058,.274,.064,.006)
  cyl(u,m.porcelain,0,0,.042,.022,.159,16)
  for(const k of sides){
    box(u,m.iron,0,k*.108,.04,.055,.049,.043)
    cyl(u,m.gold,0,k*.073,.042,.024,.033,14)
    screw(u,m,0,k*.109,.062,.009)
    wire(u,k>0?m.burgundy:m.blue,[[0,k*.12,-.008],[0,k*.15,-.007],[-.012,k*.165,-.026],[-.012,k*.164,-.131]],.0048)
  }
  box(u,m.orange,0,.018,.064,.03,.021,.005)
 }
}
function pneumGauge(p,m,x,y,pressure){
 gauge(p,m,x,y,.285,.063,pressure,'bar',10)
 cyl(p,m.iron,x,y,.21,.038,.071,12,'z')
 cyl(p,m.gold,x,y-.066,.278,.018,.033,6)
}
function needles(p,m,points,unit){
 const stems=points.map(([x,y])=>{
  const pivot=group(p,x,y,.345)
  box(pivot,m.burgundy,0,.019,0,.0024,.058,.002)
  cyl(pivot,m.graphite,0,0,.002,.006,.003,10,'z')
  return bake(pivot)
 })
 return s=>{
  const ratio=unit==='V'?(s.battery??24.6)/32:(s.pressure??2.4)/10
  for(const a of stems)a.rotation.z=2.35-4.7*ratio
 }
}
function pneumatics(p,m,id){
 const dry=id==='dryer'
 for(const s of sides){
  const x=s*.074
  pneumGauge(p,m,x,1.249,null)
  const q=group(p,x,.866,.239)
  cyl(q,m.iron,0,0,0,.061,.477,18)
  cyl(q,dry?m.blue:m.porcelain,0,0,0,.063,.361,18)
  box(q,m.trim,0,0,-.079,.099,.445,.11,.008)
  for(const v of sides){
    cyl(q,m.iron,0,v*.209,0,.064,.031,20)
    cyl(q,m.rim,0,v*.19,0,.065,.012,20)
    cyl(q,m.gold,0,v*.251,0,.033,.044,6)
  }
  cyl(q,m.black,0,.289,0,.014,.049,12)
  pipe(q,m.gold,[[0,.289,0],[0,.289,.039],[0,.33,.039]],.011,.012)
  label(q,0,.02,.065,.089,.051,dry?'FILTR|'+(s<0?'A':'B'):'ZÁS. '+(s<0?'1':'2'),'#ebe6cd','#15191f',true)
  pipe(q,m.iron,[[0,-.264,0],[0,-.342,0],[s*.064,-.342,0],[s*.064,-.342,-.131]],.011,.018)
 }
 return needles(p.parent,m,[[-.074,1.249],[.074,1.249]],'bar')
}
function compressor(p,m){
 pneumGauge(p,m,0,1.234,null)
 box(p,m.trim,0,1.181,.194,.276,.257,.107,.008)
 for(const i of sides){
  for(let k=0;k<7;k++)box(p,m.black,i*.103,1.29-.024*k,.249,.031,.009,.006)
  const q=group(p,i*.068,.817,.239)
  cyl(q,m.graphite,0,0,0,.049,.367,16)
  for(let j=0;j<11;j++)cyl(q,m.iron,0,.016*j,0,.059,.009,14)
  box(q,m.cabinet,0,-.148,0,.113,.126,.112,.009)
  cyl(q,m.rim,0,-.142,.06,.044,.019,16,'z')
  for(const j of sides)for(const k of sides)screw(q,m,.041*j,-.146+.042*k,.056)
  cyl(q,m.gold,0,.196,0,.025,.033,6)
  pipe(q,m.copper,[[0,.209,0],[0,.257,0],[i*.075,.257,0],[i*.075,.257,-.13]],.009,.022)
  pipe(q,m.iron,[[0,-.191,0],[0,-.279,0],[i*.069,-.279,0],[i*.069,-.279,-.128]],.013,.028)
 }
 return needles(p.parent,m,[[0,1.234]],'bar')
}
function fire(p,m){
 box(p,m.burgundy,0,1.203,.251,.273,.236,.127,.009)
 for(let k=0;k<4;k++){
   const x=(k-1.5)*.057
   cyl(p,m.rim,x,1.198,.319,.018,.013,16,'z')
   cyl(p,m.litGreen,x,1.198,.327,.011,.006,12,'z')
   wire(p,m.burgundy,[[x,1.119,.241],[x,1.046,.241],[x*1.41,1.029,.208],[x*1.41,1.029,.107]],.0055)
 }
 label(p,0,1.279,.316,.231,.037,'ZÓNY    /   1  2  3  4','#821c20','#ffebce')
 label(p,0,1.139,.316,.195,.026,'POŽÁRNÍ DOHLED','#efedda','#742127')
 const q=group(p,0,.731,.236)
 cyl(q,m.burgundy,0,0,0,.102,.382,24)
 for(const v of sides){
  cyl(q,m.red,0,v*.196,0,.101,.039,24)
  cyl(q,m.rim,0,v*.123,0,.105,.023,24)
  box(q,m.iron,0,v*.123,-.107,.231,.04,.069)
 }
 box(q,m.iron,0,0,.1,.132,.155,.018,.007)
 label(q,0,0,.111,.123,.14,'PZ   /   01|KONTROLA|06  /  17','#fbf3d9','#8d2a27',true)
 cyl(q,m.gold,0,.248,0,.027,.077,8)
 cyl(q,m.gold,0,.263,.041,.016,.081,8,'z')
 gauge(q,m,0,.268,.083,.034,.6,'bar',20)
 for(const v of sides)pipe(q,m.black,[[0,.251,0],[.127*v,.251,0],[.127*v,-.22,0],[.127*v,-.22,-.13]],.008,.027)
}
export function fanRotor(p,m){
 const rotor=group(p)
 // Prohnutí i zkrut listu přibývají směrem k okraji.
 const v=[],uv=[],indices=[]
 for(let i=0;i<8;i++){
   const t=i/7
   for(let j=0;j<5;j++){
     const w=j/4-.5
     const r=.031+t*.094-w*w*.015
     const a=.72*t*t+.62*w
     v.push(r*Math.sin(a),r*Math.cos(a),r*(w*(.74-.47*t)+.104-.21*w*w))
     uv.push(t,w+.5)
     const n=i*5+j
     if(i&&j)indices.push(n-6,n-5,n,n-6,n,n-1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const vane=plain(0x9ca9aa,.51,.29,{side:T.DoubleSide})
 for(let i=0;i<7;i++)part(rotor,vane,geo,0,0,0).rotation.z=i*Math.PI*2/7
 cyl(rotor,m.iron,0,0,0,.041,.043,28,'z')
 cyl(rotor,m.black,0,0,.022,.037,.005,28,'z')
 cyl(rotor,m.rim,0,0,.026,.014,.006,8,'z')
 box(rotor,m.chalk,0,.029,.025,.012,.005,.002)
 return bake(rotor)
}
function exchanger(p,m,id){
 const duct=id==='duct'
 const y=duct?1.187:.71
 box(p,m.iron,0,y,.19,.272,.296,.14,.012)
 for(let j=0;j<19;j++)box(p,m.rim,(j-9)*.013,y,.261,.005,.273,.047)
 for(const sign of sides){
  const x=sign*.136
  pipe(p,m.copper,[[x,y-.148,.153],[x,y-.148,.281],[x,y+.148,.281],[x,y+.148,.151]],.009,.022)
 }
 const v=duct?.753:1.168
 box(p,m.graphite,0,v,.211,.287,.293,.165,.014)
 cyl(p,m.black,0,v,.29,.135,.043,28,'z')
 const rotor=fanRotor(p,m)
 rotor.position.set(0,v,.341)
 for(let j=0;j<6;j++)ring(p,m.rim,0,v,.383,.037+j*.019,.0028,'z',24)
 for(let j=0;j<4;j++){
  const u=group(p,0,v,.386)
  u.rotation.z=Math.PI*(.25+j*.5)
  box(u,m.rim,0,.091,0,.006,.174,.004)
  cyl(u,m.iron,0,.167,-.047,.008,.097,8,'z')
  screw(u,m,0,.167,.005)
 }
 tag(p,m,duct?.971:.953,duct?'ODTAH   /   V1':'TEPLOTA   /   T2')
 if(duct){
   // Zachovat vlastní osu otáčení při sloučení okolní geometrie.
   p.parent.attach(rotor)
   let speed=0
   return (s,dt)=>{
    speed=T.MathUtils.damp(speed,s.machineVent?10:0,s.machineVent?3:1.7,dt)
    rotor.rotation.z=(rotor.rotation.z-speed*dt)%(Math.PI*2)
   }
 }
}
function readout(p,fixed,m,id){
 const mat=glow(0xffffff,.82)
 const y=instrumentHeight
 box(fixed,m.graphite,0,y,.33,.291,.13,.126,.009)
 box(fixed,m.trim,0,y,.393,.28,.119,.015,.006)
 box(fixed,m.black,0,y+.021,.402,.228,.057,.006)
 const tex=paint(512,104,()=>{})
 mat.map=tex;mat.toneMapped=false
 const ctx=tex.image.getContext('2d')
 face(fixed,mat,0,y+.021,.406,.217,.044)
 const key=group(p,0,y-.034,.413)
 cyl(fixed,m.black,0,y-.034,.405,.023,.014,18,'z')
 cyl(key,m.blue,0,0,0,.018,.016,18,'z')
 label(key,0,0,.009,.026,.016,'▶','#183c65','#e6fbff')
 bake(key)
 for(const s of sides){
   for(const v of sides)screw(fixed,m,.129*s,y+.047*v,.401)
   label(fixed,.069*s,y-.035,.402,.068,.018,s>0?'ÚDAJ':instruments[id].code,'#2c393f','#dbdbc9')
   wire(fixed,m.black,[[s*.124,y,.33],[s*.138,y,.268],[s*.147,y,.249],[s*.147,y,.205]],.005)
 }
 let last
 return (s,dt)=>{
  key.position.z=T.MathUtils.damp(key.position.z,s.pressed===id&&s.pressedUntil>s.clock?.406:.413,24,dt)
  const value=page(s,id)
  if(last===value)return
  last=value
  ctx.fillStyle='#061d24';ctx.fillRect(0,0,512,104)
  ctx.fillStyle=value.includes('BEZ')?'#ffcd79':'#9ce5d8'
  ctx.font='bold 54px Consolas, monospace';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(value,256,55,480)
  tex.needsUpdate=true
 }
}
export function instrument(p,fixed,m,id){
 const fn=instruments[id].build(fixed,m,id)
 const screen=readout(p,fixed,m,id)
 return (s,dt)=>{fn?.(s,dt);screen(s,dt)}
}
