import * as T from 'three'
import {part,group,box,cyl,beam} from '../../src/engine/parts.js'
import {plain} from '../../src/engine/materials.js'
const sides=[-1,1], LOW=3.761, HIGH=3.906, CONTACT=4.275
// Dvě nižší pole sběračů a zvýšený střed navazují na zaoblené boky.
function deck(p,m){
 const outer=5.20
 const profile=[[-outer,3.682],[-outer,LOW],[-2.42,LOW]]
 for(let j=1;j<=10;j++)profile.push([-2.42+.043*j,LOW+(HIGH-LOW)*T.MathUtils.smoothstep(j,0,10)])
 profile.push(...profile.slice().reverse().map(([z,y])=>[-z,y]))
 const path=new T.Shape(profile.map(pt=>new T.Vector2(...pt)))
 const top=new T.ExtrudeGeometry(path,{depth:2.22,bevelEnabled:false})
 top.rotateY(Math.PI/2)
 part(p,m.al,top,-1.11,0,0)
 for(const s of sides){
    for(const z of [1.971,2.447,3.517,5.177]){
       const h=z<1.98?HIGH:LOW
       box(p,m.iron,0,h+.002,z*s,2.215,.005,.012)
       box(p,m.rim,0,h+.006,(z-.014)*s,2.215,.009,.009)
       for(const t of sides)cyl(p,m.iron,t*1.065,h+.006,z*s,.012,.013,6)
    }
    const g=group(p,-.587*s,LOW,2.981*s)
    // Mříž nad výfukem odporníku s vrstveným sítem a horní obrubou.
    box(g,m.black,0,.006,0,.856,.017,.89)
    for(const k of sides){
       box(g,m.iron,.43*k,.016,0,.029,.042,.918)
       box(g,m.iron,0,.016,.445*k,.861,.042,.029)
       for(const x of [-.395,0,.395])cyl(g,m.rim,x,.039,.446*k,.008,.008,6)
    }
    for(let k=-13;k<=13;k++){
      box(g,m.iron,k*.03,.027,0,.007,.015,.871)
      box(g,m.iron,0,.018,k*.031,.852,.012,.007)
    }
 }
 // Výlez ve střeše nad strojovnou.
 const h=group(p,.543,HIGH,1.373)
 box(h,m.graphite,0,.004,0,.893,.016,.932,.008)
 box(h,m.al,0,.016,0,.868,.021,.904,.01)
 for(const k of sides){
    cyl(h,m.iron,.429,.026,.267*k,.021,.172,10,'z')
    box(h,m.iron,-.398,.028,.298*k,.073,.028,.087)
 }
}
function upright(p,m,x,y,z,h,ceramic,r=.073,n=5){
 const unit=group(p,x,y,z)
 cyl(unit,m.iron,0,.013,0,r*1.15,.027,12)
 cyl(unit,ceramic,0,h*.5,0,r*.514,h*.932,12)
 const delta=(h-.064)/n
 for(let j=0;j<n;j++){
   const y=.027+delta*(j+.5)
   cyl(unit,ceramic,0,y,0,r,.014,14,'y',r*.68)
 }
 cyl(unit,m.iron,0,h-.021,0,r*.623,.027,10)
 cyl(unit,m.rim,0,h,0,.035,.02,8)
 return unit
}
function line(p,mat,pts,r=.012){
 for(let j=1;j<pts.length;j++)beam(p,mat,pts[j-1],pts[j],r,8)
}
function flexible(p,mat,pts,r=.009,sections=12){
 const path=new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt)))
 part(p,mat,new T.TubeGeometry(path,sections,r,6,false),0,0,0)
}
function contactHead(frame,m){
 const p=group(frame,0,0,-.214),h=CONTACT-LOW
 // Kloub příčníku, lehká vahadla a dva uhlíkové smyky.
 cyl(p,m.iron,0,h-.121,0,.029,.983,16,'x')
 for(const s of sides){
   const z=.133*s
   box(p,m.graphite,0,h-.029,z,1.276,.025,.052,.007)
   box(p,m.black,0,h-.008,z,1.268,.016,.048)
   cyl(p,m.rim,.417*s,h-.118,0,.037,.089,12,'x')
   box(p,m.frame,.487*s,h-.082,0,.046,.026,.289)
   // Konce obou smyků přecházejí přes oblé vodicí růžky.
   for(const k of sides){
      beam(p,m.iron,[s*.416,h-.118,0],[s*.485,h-.061,k*.13],.016)
      cyl(p,m.forged,s*.484,h-.056,k*.135,.024,.044,8,'x')
      flexible(p,m.iron,[[s*.612,h-.019,k*.13],[s*.754,h-.035,k*.132],[s*.867,h-.081,k*.123],[s*.936,h-.145,k*.083],[s*.964,h-.198,k*.02],[s*.966,h-.211,0]],.013)
      flexible(p,m.copper,[[s*.407,h-.108,0],[s*.438,h-.076,k*.079],[s*.42,h-.035,k*.131]],.006)
   }
 }
}
function pantograph(gear,m,s){
 // Kloub nad kabinou, sběrací hlavice směrem ke strojovně.
 const t=group(gear,0,LOW,s*4.348,s<0?Math.PI:0)
 const pin=.247,elbow=.317,reach=1.782
 for(const j of sides){
    for(const d of [0,.738]){
      upright(t,m,.555*j,0,d,.173,m.porcelain,.093,4)
      box(t,m.iron,.556*j,.181,d,.178,.028,.109,.009)
      for(const k of sides)cyl(t,m.rim,j*.555+.072*k,.198,d,.011,.014,6)
    }
    box(t,m.iron,.532*j,.191,.369,.068,.046,.819)
    box(t,m.rim,.522*j,.218,.369,.078,.01,.784)
    box(t,m.frame,.275*j,.213,.16,.116,.065,.261,.008)
    cyl(t,m.iron,.275*j,pin,.059,.071,.089,16,'x')
    cyl(t,m.rim,.328*j,pin,.059,.033,.019,8,'x')
    beam(t,m.iron,[.274*j,.217,.112],[.49*j,.192,.68],.022)
    beam(t,m.graphite,[.173*j,pin,.057],[.124*j,elbow-.02,reach-.043],.015)
    // Rozvidlené horní rameno kloubového polopantografu a táhlo vodorovnosti.
    beam(t,m.forged,[.104*j,elbow,reach],[.411*j,CONTACT-LOW-.121,-.214],.024)
    beam(t,m.iron,[.166*j,elbow-.024,reach-.024],[.455*j,.311,.015],.011)
    beam(t,m.iron,[.452*j,.311,.015],[.416*j,CONTACT-LOW-.121,-.214],.012)
    beam(t,m.rim,[.333*j,.382,.313],[.165*j,.354,.913],.013)
    cyl(t,m.graphite,.126*j,elbow,reach,.061,.083,12,'x')
    cyl(t,m.rim,.179*j,elbow,reach,.026,.025,8,'x')
    flexible(t,m.copper,[[.146*j,pin,.058],[.177*j,.178,.118],[.201*j,.195,.311],[.258*j,.241,.205]])
    flexible(t,m.copper,[[.071*j,.313,reach-.087],[.084*j,.36,reach+.026],[.139*j,.342,reach+.036],[.129*j,elbow,reach-.036]])
 }
 for(const d of [0,.738]){
    box(t,m.iron,0,.195,d,1.23,.052,.067)
    box(t,m.rim,0,.223,d,1.12,.008,.078)
 }
 cyl(t,m.iron,0,pin,.059,.057,.611,16,'x')
 beam(t,m.forged,[0,pin,.059],[0,elbow,reach],.058,16)
 cyl(t,m.iron,0,elbow,reach,.054,.349,16,'x')
 cyl(t,m.graphite,0,.118,.332,.094,.247,16,'z')
 beam(t,m.iron,[0,.111,.226],[0,.218,.087],.029)
 beam(t,m.iron,[-.314,.367,.437],[.314,.367,.437],.017)
 contactHead(t,m)
}
function switchgear(g,m,parts){
 // Vedení podle pohledu shora v příloze C. Průchodky obou sběračů a dvě nezávislé větve.
 for(const s of sides){
    const x=.385*s
    for(const z of [2.615,3.434])upright(g,m,x,LOW,s*z,.193,m.porcelain,.073)
    const w=group(g,x,HIGH,1.74*s)
    upright(w,m,0,0,0,.187,m.chalk,.068)
    box(w,m.iron,0,.182,0,.096,.041,.134,.008)
    line(g,m.bus,[[x,LOW+.201,s*4.347],[x,LOW+.201,s*2.581],[x,HIGH+.193,s*1.826],[x,HIGH+.193,s*1.73]],.019)
    box(g,m.copper,x,LOW+.209,s*4.33,.099,.042,.064)
    for(const z of [2.61,3.435])box(g,m.rim,x,LOW+.202,s*z,.053,.027,.046)
    // Zelené kryty vzduchovodů u podélného lemu střední střešní vany.
    const u=group(g,.987*s,HIGH,0)
    box(u,m.green,0,.065,0,.083,.119,3.903,.016)
    for(const z of [-1.85,-.968,0,.968,1.85]){
       box(u,m.iron,0,.053,z,.098,.132,.029)
       box(u,m.iron,0,.015,z,.164,.031,.047)
    }
 }
 // Tlumení stejnosměrné větve v prvním nižším poli, přepěťová ochrana a svod DC.
 const choke=group(parts?.LDC||g,-.784,LOW,-2.974)
 for(const j of sides){
    upright(choke,m,0,0,.328*j,.14,m.porcelain,.063,3)
    box(choke,m.frame,0,.181,.319*j,.166,.146,.039,.011)
    cyl(choke,m.gold,0,.186,.335*j,.042,.098,10,'z')
 }
 cyl(choke,m.gold,0,.188,0,.099,.604,18,'z')
 for(let j=-9;j<=9;j++)cyl(choke,m.yellow,0,.188,j*.031,.106,.022,14,'z')
 line(g,m.bus,[[-.385,LOW+.201,-3.434],[-.784,LOW+.186,-3.434],[-.784,LOW+.186,-3.336]])
 line(g,m.bus,[[-.784,LOW+.186,-2.624],[-.784,LOW+.186,-2.557],[-.385,LOW+.201,-2.557]])
 const dc=group(parts?.SDC||g,-.641,HIGH,-1.307)
 upright(dc,m,0,0,0,.193,m.chalk,.064,6)
 upright(dc,m,0,0,.842,.193,m.porcelain,.072)
 line(dc,m.copper,[[.256,.191,-.432],[0,.193,-.432],[0,.193,.858]],.015)
 cyl(dc,m.porcelain,0,.172,.12,.049,.204,12,'z')
 // Při sklopených sběračích zůstávají odpojovače v klidové poloze.
 for(const [x,z,run] of [[-.19,-1.48,.716],[.442,-1.484,.693],[.108,.071,.636]]){
    const w=group(parts?.OD||g,x,HIGH,z)
    box(w,m.iron,0,.014,run/2,.196,.03,run+.207,.009)
    for(const d of [0,run]){
      upright(w,m,0,.017,d,.204,m.chalk,.075)
      box(w,m.iron,0,.218,d,.116,.039,.116,.005)
      cyl(w,m.gold,0,.244,d,.022,.021,8)
    }
    for(const s of sides)beam(w,m.forged,[.025*s,.241,0],[.025*s,.241,run],.012)
    beam(w,m.iron,[.063,.041,.031],[.113,.088,run*.63],.009)
    beam(w,m.rim,[.113,.088,run*.63],[.042,.177,run*.87],.009)
    cyl(w,m.frame,0,.243,.023,.024,.105,10,'x')
 }
 line(g,m.bus,[[-.385,HIGH+.193,-1.736],[-.19,HIGH+.24,-1.48],[.442,HIGH+.24,-1.48]],.016)
 line(g,m.bus,[[-.19,HIGH+.24,-.764],[.108,HIGH+.24,.071],[.442,HIGH+.24,-.791]],.016)
 // Hlavní vypínač střídavé větve a jeho svod na straně II.
 const ac=group(parts?.VAC||g,-.417,HIGH,1.278)
 box(ac,m.iron,0,.014,0,.289,.029,.878,.009)
 for(const s of sides){
    upright(ac,m,0,.016,.242*s,.14,m.chalk,.091,3)
    cyl(ac,m.rim,0,.198,.183*s,.129,.036,16,'z')
    cyl(ac,m.chalk,0,.198,.253*s,.099,.117,14,'z')
    cyl(ac,m.gold,0,.198,.339*s,.066,.059,10,'z')
 }
 cyl(ac,m.inkBlue,0,.198,0,.115,.339,18,'z')
 for(let j=-3;j<=3;j++)cyl(ac,m.blue,0,.198,j*.045,.122,.017,16,'z')
 upright(g,m,-.741,HIGH,.61,.201,m.chalk,.069)
 upright(g,m,-.741,HIGH,1.734,.201,m.chalk,.069)
 line(g,m.copper,[[-.741,HIGH+.201,.61],[-.417,HIGH+.198,.61],[-.417,HIGH+.198,.94]],.016)
 line(g,m.copper,[[-.741,HIGH+.201,1.734],[-.417,HIGH+.198,1.734],[-.417,HIGH+.198,1.619]],.016)
 line(g,m.bus,[[.108,HIGH+.24,.707],[.385,HIGH+.193,.884],[.385,HIGH+.193,1.74],[-.412,HIGH+.198,1.74]],.017)
 line(g,m.bus,[[-.417,HIGH+.198,.61],[.108,HIGH+.24,.707]],.017)
}
// Open mounting pads while the collectors are in the workshop. The pressed
// roof, air grilles and access hatch share the geometry of the powered unit.
export function maintenanceRoof(p,m){
 const insulator=plain(0x753627,.24,.31)
 deck(p,m)
 for(const s of sides){
   for(const k of sides){
     const x=.555*k
     for(const z of [4.348,5.086]){
       const t=upright(p,m,x,LOW,s*z,.168,insulator,.092,4)
       box(t,m.steel,0,.177,0,.172,.028,.118,.008)
       for(const u of sides)cyl(t,m.rim,u*.064,.197,0,.012,.018,6)
     }
   }
   const x=.96*s
   const pipe=group(p,x,HIGH,0)
   box(pipe,m.green,0,.065,0,.083,.119,3.903,.016)
   for(const z of [-1.85,-.968,0,.968,1.85]){
     box(pipe,m.iron,0,.053,z,.098,.132,.029)
     box(pipe,m.iron,0,.015,z,.164,.031,.047)
   }
   const lead=group(p,.742*s,LOW,s*2.995)
   for(const k of sides){
     upright(lead,m,0,0,k*.333,.203,insulator,.089,5)
     box(lead,m.steel,0,.209,k*.333,.115,.041,.107,.008)
     cyl(lead,m.gold,0,.243,k*.333,.023,.031,6)
   }
   line(lead,m.copper,[[0,.221,-.33],[0,.221,.33]],.019)
   flexible(lead,m.rubber,[[0,.21,.33],[.093,.138,.42],[.124,.054,.21],[.124,.023,.126]],.019)
   for(const z of [-1.36,-.824,-.288,.248]){
     const pad=group(p,-.617*s,HIGH,z)
     box(pad,m.frame,0,.017,0,.245,.031,.354,.01)
     box(pad,m.al,0,.038,0,.209,.017,.302,.008)
     for(const a of sides)for(const b of sides)cyl(pad,m.rim,.077*a,.054,.126*b,.013,.012,6)
   }
 }
}
export function roof(p,gear,m,parts){
 const paint={...m,forged:plain(0xafb6b9,.59,.43),porcelain:plain(0x743c26,.22,.38),bus:plain(0x80362c,.52,.49)}
 deck(p,paint)
 for(const s of sides)pantograph(parts?.[s<0?'P1':'P2']||gear,paint,s)
 switchgear(gear,paint,parts)
}
