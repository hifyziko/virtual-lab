import * as T from 'three'
import {part,group,box,cyl,beam} from '../../src/engine/parts.js'
import {label} from '../../src/world/markings.js'
import {plain,paint} from '../../src/engine/materials.js'
const sides=[-1,1],pi=Math.PI
const vec=p=>new T.Vector3(...p)
// Škoda Transportation, produktový katalog 109 E1, s. 7.
// Styčné plochy nárazníků ±9 m, osy čepů ±4,35 m, dvojkolí ±3,10 a ±5,60 m.
const PIVOT=4.350, HALF_WHEELBASE=1.250, WHEEL_RADIUS=.625, END_BEAM=7.900

function tube(p,m,points,r,n=13){
 return part(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),n,r,6,false),0,0,0)
}
// Obrys frézovaného nebo vyseknutého nosníku v čelní rovině.
function plate(p,m,pts,z,d,bevel=0){
 const path=new T.Shape(pts.map(a=>new T.Vector2(...a)))
 return part(p,m,new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1}),0,0,z-d/2)
}
function spring(p,m,x,y,z,r,h,loops=7){
 const path=[]
 for(let j=0;j<=loops*13;j++){
   const k=j/13,a=k*2*pi
   path.push([x+r*Math.cos(a),y+k*h/loops,z+r*Math.sin(a)])
 }
 tube(p,m.spring,path,r*.161,loops*13)
 for(const j of [0,h]){
   cyl(p,m.frame,x,y+j,z,r*1.193,.038,18)
   cyl(p,m.rubber,x,y+j+(j?-.021:.021),z,r*1.093,.011,18)
 }
}
function bolt(p,m,x,y,z,r=.012){
 cyl(p,m.iron,x,y,z,1.37*r,.006,8,'z')
 cyl(p,m.forged,x,y,z+.009,r,.013,6,'z')
}
function axle(truck,m,z){
 const p=group(truck,0,WHEEL_RADIUS,z)
 cyl(p,m.iron,0,0,0,.108,1.998,24,'x')
 for(const s of sides){
   // Jízdní plocha na TK, okolek na vnitřní straně hlavy kolejnice.
   const f=group(p,s*.754,0,0,s*pi/2)
   cyl(f,m.iron,0,0,-.055,.646,.028,48,'z',.622)
   cyl(f,m.tread,0,0,.006,WHEEL_RADIUS,.1,48,'z')
   cyl(f,m.tread,0,0,.062,.622,.013,48,'z',.608)
   cyl(f,m.forged,0,0,.068,.603,.012,48,'z')
   cyl(f,m.rubber,0,0,.071,.562,.016,48,'z')
   cyl(f,m.disc,0,0,.078,.547,.013,48,'z')
   cyl(f,m.frame,0,0,.087,.344,.022,36,'z')
   cyl(f,m.cast,0,0,.099,.311,.027,32,'z',.272)
   cyl(f,m.iron,0,0,.128,.203,.041,24,'z')
   for(let j=0;j<12;j++){
     const a=j*pi/6
     cyl(f,m.frame,.317*Math.cos(a),.317*Math.sin(a),.088,.022,.021,8,'z')
     cyl(f,m.iron,.317*Math.cos(a),.317*Math.sin(a),.101,.012,.014,6,'z')
   }
   for(const k of sides){
     const caliper=group(f,.492*k,.116,.106)
     caliper.rotation.z=k*.237
     box(caliper,m.cast,0,0,.022,.133,.244,.079,.014)
     box(caliper,m.iron,0,0,.086,.093,.198,.059,.011)
     cyl(caliper,m.graphite,0,.097,.109,.063,.072,12,'z')
     cyl(caliper,m.iron,0,-.061,.124,.038,.049,12,'z')
   }
 }
}
function axlebox(t,m,a,cabled){
 const u=group(t,a*HALF_WHEELBASE,WHEEL_RADIUS,0)
 const arm=group(u)
 plate(arm,m.cast,[[-.614,.037],[-.472,.098],[-.203,.049],[-.142,.111],[.184,.101],[.245,-.03],[.188,-.152],[-.116,-.153],[-.486,-.048],[-.606,-.063]].map(([x,y])=>[a*x,y]),.056,.129,.006)
 plate(arm,m.frame,[[-.431,.057],[-.206,.013],[-.133,-.106],[-.421,-.025]].map(([x,y])=>[a*x,y]),.123,.013)
 cyl(arm,m.frame,-a*.531,.007,.123,.102,.069,16,'z')
 bolt(arm,m,-a*.531,.007,.159,.036)
 cyl(u,m.cast,0,0,.125,.177,.083,24,'z')
 cyl(u,m.frame,0,0,.164,.149,.046,24,'z')
 cyl(u,m.cast,0,0,.198,.104,.033,24,'z')
 cyl(u,m.rubber,0,0,.224,.071,.024,20,'z')
 cyl(u,m.iron,0,0,.236,.057,.018,16,'z')
 for(let j=0;j<8;j++){
    const d=j*pi/4
    bolt(u,m,.13*Math.sin(d),.13*Math.cos(d),.188,.012)
 }
 if(cabled){
   cyl(u,m.gold,0,0,.254,.024,.021,6,'z')
   tube(u,m.rubber,[[0,0,.262],[-a*.081,-.153,.28],[-a*.384,-.227,.254],[-a*.589,-.059,.208],[-a*.621,.197,.167]],.013,22)
 }else box(u,m.yellow,.054,.096,.219,.034,.011,.013)
 for(const k of sides){
   // Párové válcové pružiny prvotního vypružení po stranách ložiskové skříně.
   const x=.356*k
   box(u,m.cast,x,-.071,.024,.21,.062,.209,.017)
   box(u,m.frame,x,.228,.029,.216,.063,.223,.009)
   spring(u,m,x,-.025,.027,.077,.221,4)
   cyl(u,m.rubber,x,.084,.027,.036,.187,10)
   beam(u,m.cast,[x,-.072,.061],[.145*k,-.079,.054],.047,8)
 }
 const damper=group(u,-a*.223,.126,.112)
 damper.rotation.z=a*.264
 cyl(damper,m.steel,0,-.051,0,.036,.186,14)
 cyl(damper,m.forged,0,.079,0,.02,.113,12)
 for(const j of sides)cyl(damper,m.graphite,0,.14*j,0,.043,.095,14,'z')
}
function bogie(p,m,z,inspect){
 const o=group(p,0,0,z)
 box(o,m.frame,0,.69,0,2.067,.331,.262,.028)
 for(const side of sides){
    const t=group(o,side*1.006,0,0,side*pi/2)
    // Podélník rámu se zvedá nad obě dvojkolí a klesá pod druhotným vypružením.
    const top=[[0,.694],[.398,.694],[.613,.781],[.826,.996],[1.626,.996],[1.918,.863],[1.918,.719],[1.584,.792],[.881,.792],[.57,.463],[.371,.401],[0,.401]]
    plate(t,m.frame,[...top,...top.slice(1,-1).reverse().map(([x,y])=>[-x,y])],-.029,.219,.008)
    box(t,m.cast,0,.406,.077,.833,.159,.452,.024)
    box(t,m.iron,0,.452,.16,.753,.018,.349,.006)
    box(t,m.cast,0,.989,.179,.769,.076,.368,.019)
    box(t,m.frame,0,1.14,.11,.571,.273,.333,.017)
    cyl(t,m.cast,0,1.239,.039,.194,.099,16)
    for(const a of sides){
      spring(t,m,.188*a,.485,.18,.142,.466,6)
      cyl(t,m.graphite,.186*a,.724,.168,.088,.473,16)
      // Kotevní třmeny a styčníky tlumičů na příčníku rámu a na skříni.
      const lug=(x,y,d=.227)=>{
         box(t,m.cast,a*x,y,.105,.115,.118,d,.009)
         cyl(t,m.frame,a*x,y,.185,.057,.046,10,'z')
      }
      lug(.475,.461);lug(.512,.919);lug(1.227,.964)
      beam(t,m.cast,[.483*a,.897,.116],[.497*a,.654,.096],.041)
      beam(t,m.iron,[1.227*a,.964,.109],[1.257*a,1.128,.221],.046)
      box(t,m.cast,1.254*a,1.144,.189,.172,.078,.199)
      box(t,m.cast,.405*a,.958,.128,.203,.146,.119)
      tube(t,m.rubber,[[.529*a,.932,.17],[.589*a,.873,.158],[.58*a,.619,.13],[.404*a,.516,.176]],.009)
      bolt(t,m,.334*a,.392,.304,.019)
      bolt(t,m,.124*a,.392,.304,.019)
      axlebox(t,m,a,side===a||z>0)
      const d=group(t,.493*a,.693,.209)
      d.rotation.z=-a*.082
      cyl(d,m.iron,0,-.022,0,.056,.313,14)
      cyl(d,m.forged,0,.181,0,.029,.128,12)
      for(const j of sides){
         cyl(d,m.frame,0,.231*j,0,.068,.129,12,'z')
         bolt(d,m,0,.231*j,.065,.022)
      }
      const yaw=group(t,.87*a,.939,.208)
      yaw.rotation.z=-a*.07
      cyl(yaw,m.spring,-.105*a,0,0,.061,.445,12,'x')
      cyl(yaw,m.forged,.223*a,0,0,.029,.239,12,'x')
      for(const j of sides){
         cyl(yaw,m.cast,.357*j,0,0,.064,.082,12,'z')
         bolt(yaw,m,.357*j,0,.043,.023)
      }
      tube(t,m.rubber,[[1.81*a,.77,.1],[1.742*a,.912,.148],[1.38*a,.902,.182],[1.075*a,.823,.151],[.658*a,.834,.137],[.511*a,1.047,.063]],.017)
      tube(t,m.iron,[[1.25*a,.687,.172],[1.533*a,.749,.193],[1.772*a,.833,.175],[1.909*a,1.068,.097]],.011)
      box(t,m.frame,1.794*a,.895,-.129,.176,.193,.374)
    }
    const tie=group(t,0,.599,.302)
    cyl(tie,m.rubber,0,.075,0,.034,.357,12)
    cyl(tie,m.iron,0,.287,0,.027,.144,12)
    for(const y of [-.08,.365])bolt(tie,m,0,y,.025,.023)
 }
 for(const s of sides){
    axle(o,m,s*HALF_WHEELBASE)
    const motor=group(o,0,.648,s*.697)
    if(inspect)inspect(motor,z,s)
    else{
    cyl(motor,m.graphite,0,0,0,.357,.988,22,'x')
    for(let k=0;k<15;k++){
       const a=k*2*pi/15
       box(motor,m.iron,0,.352*Math.sin(a),.352*Math.cos(a),.848,.022,.069).rotation.x=-a
    }
    for(const j of sides)cyl(motor,m.iron,j*.487,0,0,.377,.043,24,'x')
    cyl(motor,m.rim,s*.547,0,0,.117,.198,18,'x')
    }
    box(motor,m.frame,s*.532,-.048,.344*s,.149,.511,.841,.051)
    cyl(motor,m.frame,s*.532,0,.551*s,.327,.164,22,'x')
    cyl(motor,m.iron,s*.633,0,.551*s,.296,.035,22,'x')
    if(!inspect)tube(motor,m.rubber,[[.064,.295,0],[.168,.447,.042],[.383,.5,.082],[.529,.581,.077]],.043)
 }
}
function services(p,m,akku){
 if(!akku){
 // Vana pod rámem. Dolní rohy jsou zkosené, bez mezery do průběžného nosníku.
 const u=group(p,0,0,0,pi/2)
 plate(u,m.frame,[[-2.219,1.174],[-2.219,1.039],[-2.011,.353],[-1.956,.318],[1.956,.318],[2.011,.353],[2.219,1.039],[2.219,1.174]],0,1.941,.012)
 box(p,m.frame,0,1.214,0,2.251,.146,4.551,.017)
 }
 for(const s of sides){
   const f=group(p,.961*s,0,0,s*pi/2)
   if(!akku){
   box(f,m.cast,0,1.033,.056,4.406,.066,.132)
   box(f,m.cast,0,.384,.053,4.005,.074,.106)
   }
   for(const k of sides){
     if(!akku){
     const q=group(f,k*1.426,.718,.034)
     for(let j=-5;j<=5;j++)box(q,m.iron,j*.087,0,.01,.015,.565,.064)
     plate(q,m.graphite,[[-.36,-.238],[-.311,.242],[.312,.242],[.353,-.231]],.077,.018)
     for(const a of sides){
       box(q,m.cast,.349*a,0,.1,.036,.591,.05,.007)
       for(const y of [-.191,.191])bolt(q,m,.347*a,y,.128)
     }
     box(q,m.black,0,.041,.096,.522,.201,.015,.007)
     box(q,m.iron,0,.139,.113,.581,.036,.054)
     box(f,m.cast,2.088*k,.73,.079,.061,.711,.098,.012).rotation.z=-.29*k
     tube(f,m.rubber,[[k*1.993,.969,.138],[k*1.805,.873,.152],[k*1.671,.633,.175],[k*1.36,.512,.147],[k*1.116,.652,.102]],.021)
     }
     const battery=group(f,.437*k,.721,.175)
     if(akku)akku.attach(battery)
     box(battery,m.frame,0,0,0,.788,.602,.349,.029)
     box(battery,m.iron,0,.019,.182,.728,.521,.026,.008)
     box(battery,m.graphite,0,.021,.199,.693,.482,.017,.007)
     for(const a of sides){
       box(battery,m.rubber,.284*a,.057,.212,.049,.156,.016)
       box(battery,m.forged,.284*a,.055,.224,.021,.093,.009)
       bolt(battery,m,.281*a,-.14,.214)
     }
     label(battery,0,.026,.211,.299,.082,'AKU     •     24 V','#bbb6a2','#202521',true)
   }
 }
}
function plough(f,m){
 // Rozrážeč je tvořený dvěma křídly. Styk ve střední rovině je nejvíce vpředu.
 box(f,m.black,0,.594,-.217,2.11,.329,1.276,.021)
 for(const s of sides){
   const fin=group(f,0,0,.499)
   fin.rotation.y=s*.149
   const wing=group(fin)
   plate(wing,m.graphite,[[.007,.449],[.007,.186],[1.012,.186],[1.157,.217],[1.251,.284],[1.296,.448]].map(([x,y])=>[s*x,y]),-.037,.053,.004)
   const blade=group(wing,0,.448,0)
   blade.rotation.x=-.114
   plate(blade,m.al,[[.002,0],[.002,-.242],[1.011,-.242],[1.144,-.217],[1.241,-.145],[1.29,-.012]].map(([x,y])=>[s*x,y]),0,.022,.004)
   for(const x of [.266*s,.819*s]){
     box(blade,m.iron,x,-.109,.011,.014,.196,.006)
     for(const y of [-.172,-.087,-.034])bolt(blade,m,x,y,.016,.008)
   }
   box(wing,m.frame,s*.634,.483,-.019,1.259,.071,.084,.008)
   for(let k=0;k<4;k++)box(wing,m.cast,s*.802,.55+.044*k,-.032,.785,.02,.047,.005)
   const cheek=group(f,1.098*s,0,0,pi/2)
   plate(cheek,m.frame,[[-.326,.746],[-.284,.355],[-.191,.278],[.918,.332],[1.102,.458],[1.103,.831],[-.103,.885]],0,.123,.011)
   for(let j=0;j<3;j++){
      box(cheek,m.cast,.244,.47+j*.096,.067*s,1.071,.047,.014)
      for(const k of sides)cyl(cheek,m.iron,.244+k*.481,.47+j*.096,.085*s,.013,.022,6,'z')
   }
   // Ochranný oblouk v místě kolejových odklízečů.
   beam(f,m.frame,[s*.757,.291,-.21],[s*.756,.623,-.446],.056)
   box(f,m.iron,s*.757,.26,-.193,.223,.07,.155,.009)
   const shield=group(f,s*1.194,.628,-.219,s*pi/2)
   box(shield,m.frame,0,0,0,.373,.497,.104,.019)
   box(shield,m.iron,0,.041,.049,.309,.326,.027,.009)
   box(shield,m.graphite,0,.041,.071,.285,.309,.018,.007)
   for(const k of sides)for(const y of [-.09,.168])bolt(shield,m,.125*k,y,.076,.008)
   tube(shield,m.rubber,[[-.067,-.15,.011],[-.139,-.289,.006],[-.001,-.327,-.006],[.216,-.227,-.108]],.014)
 }
}
function bufferSteel(){
 // Tmavá mazací vrstva s odřenou střední plochou a drobnými rýhami.
 const map=paint(512,320,(ctx,w,h)=>{
   const tint=ctx.createRadialGradient(246,149,18,260,159,233)
   tint.addColorStop(0,'#444443');tint.addColorStop(.58,'#313233');tint.addColorStop(.97,'#1b1d1f')
   ctx.fillStyle=tint;ctx.fillRect(0,0,w,h)
   let seed=10575
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<620;j++){
     const x=rand()*w,y=rand()*h,len=rand()**3*97+4
     ctx.strokeStyle=rand()<.48?'#17141144':'#dcd6cc1b'
     ctx.lineWidth=.2+rand()**4*1.1
     ctx.beginPath();ctx.moveTo(x,y)
     ctx.quadraticCurveTo(x+.529*len,y+rand()*.16*len,x+len,y+(rand()-.5)*.24*len)
     ctx.stroke()
   }
 })
 return plain(0xffffff,.37,.57,{map,bumpMap:map,bumpScale:.0018})
}
function bufferHead(b,m){
 // Vyklenutý talíř se zaoblenými rohy. V ose leží jeho vrchol na z = 9 m.
 const g=new T.BoxGeometry(.591,.372,.076,24,16,1),pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),a=Math.max(Math.abs(x)-.236,0),b=Math.max(Math.abs(y)-.127,0)
   const f=1-.059/Math.max(.059,Math.hypot(a,b))
   const u=x-Math.sign(x)*a*f,v=y-Math.sign(y)*b*f
   pos.setXYZ(j,u,v,pos.getZ(j)-.19*(u*u+v*v))
 }
 g.computeVertexNormals()
 part(b,m.face,g,0,0,1.062)
}
function buffers(f,m,s){
 const b=group(f,s*.877,1.055,0)
 // Čelník je 1100 mm za čelem nárazníku. Na něm leží deformovatelná kazeta.
 box(b,m.black,0,0,.225,.502,.503,.447,.018)
 for(let j=0;j<5;j++)box(b,m.cast,0,0,.055+j*.088,.514,.511,.017,.006)
 box(b,m.cast,0,0,.489,.521,.461,.096,.012)
 cyl(b,m.frame,0,0,.618,.205,.236,20,'z')
 cyl(b,m.cast,0,0,.754,.218,.052,24,'z')
 cyl(b,m.rubber,0,0,.795,.178,.044,24,'z')
 cyl(b,m.disc,0,0,.895,.151,.184,24,'z')
 cyl(b,m.cast,0,0,.983,.179,.066,24,'z')
 for(const j of sides)for(const k of sides)bolt(b,m,j*.222,k*.188,.539,.018)
 cyl(b,m.black,0,0,1.018,.176,.039,24,'z')
 bufferHead(b,m)
 for(const j of sides)box(b,m.iron,.173*j,0,.991,.027,.23,.062)
}
function shoe(f,m,s){
 // Z čelníku vybíhají tři úzké rošty. Modrá bočnice pokračuje před nimi do klínu.
 const side=group(f,s*1.478,0,0,s*pi/2)
 const tie=group(f,s*1.252,0,0,s*pi/2)
 const sheet=(g,mat,pts,d=.036)=>plate(g,mat,pts.map(([z,y])=>[-z*s,y]),0,d,.003)
 sheet(side,m.inkBlue,[[.419,1.329],[.419,.878],[.475,.878],[.697,1.316]],.039)
 sheet(tie,m.inkBlue,[[.435,1.363],[.441,.858],[.579,.818],[.814,1.322]],.066)
 sheet(side,m.inkBlue,[[-.03,.87],[.003,.87],[.008,1.413],[-.03,1.413]])
 sheet(tie,m.frame,[[.008,.442],[.441,.442],[.446,1.3],[.008,1.3]],.066)
 for(const z of [.015,.422]){
   box(f,m.frame,s*1.269,.865,z,.08,.898,.048)
   box(f,m.frame,s*1.454,.698,z,.052,.409,.047)
   box(f,m.frame,s*1.375,.69,z,.174,.384,.031)
   for(const y of [.526,.738,.822])cyl(f,m.iron,s*1.481,y,z,.011,.011,6,'x')
 }
 for(let j=0;j<3;j++){
    const y=.511+j*.276,z=.219
    box(f,m.frame,s*1.373,y-.016,z,.227,.03,.426)
    box(f,m.black,s*1.373,y,z,.222,.009,.414)
    for(let i=0;i<14;i++)box(f,m.forged,s*1.373,y+.007,.024+i*.03,.242,.014,.009)
    for(let k=0;k<4;k++)box(f,m.forged,s*(1.274+.064*k),y+.007,z,.009,.012,.423)
    box(f,m.forged,s*1.492,y-.012,z,.016,.034,.453)
 }
 const grating=group(f,s*.877,1.317,.657)
 box(grating,m.iron,0,0,0,.574,.017,.278)
 for(let j=-4;j<=4;j++)box(grating,m.forged,0,-.013,.028*j,.565,.016,.007)
 box(grating,m.inkBlue,0,-.018,.142,.598,.018,.021,.005)
 tube(f,m.yellow,[[s*1.159,.834,.369],[s*1.179,.799,.512],[s*1.111,.773,.628],[s*.748,.773,.628],[s*.674,.787,.521],[s*.659,.845,.411]],.017)
 tube(tie,m.yellow,[[-.092*s,.863,.022],[-.198*s,.861,.049],[-.295*s,.91,.044],[-.448*s,.908,.021]],.009)
 tube(tie,m.rim,[[-.038*s,.967,.027],[-.096*s,.966,.05],[-.114*s,.901,.05],[-.155*s,.896,.024]],.008)
 for(let j=0;j<15;j++)box(f,m.iron,s*1.272,1.426,.441+j*.018,.427,.004,.009)
}
function drawgear(f,m){
 const hook=group(f,0,1.051,.502)
 box(hook,m.frame,0,0,0,.314,.271,.283,.027)
 box(hook,m.cast,0,0,.159,.23,.188,.091,.022)
 tube(hook,m.cast,[[0,0,.173],[0,.002,.377],[0,-.079,.427],[0,-.141,.387],[0,-.112,.334]],.046)
 for(const s of sides){
   beam(hook,m.iron,[s*.097,.022,.257],[s*.073,-.217,.416],.034,10)
   for(const y of [0,-.219]){
     cyl(hook,m.cast,s*.082,y,y===0?.261:.411,.049,.07,12,'x')
     cyl(hook,m.iron,s*.119,y,y===0?.261:.411,.024,.021,8,'x')
   }
   cyl(hook,m.iron,s*.105,-.493,.281,.026,.023,8,'x')
 }
 tube(hook,m.cast,[[-.069,-.481,.271],[-.081,-.628,.233],[-.066,-.706,.243],[0,-.741,.249],[.066,-.706,.243],[.081,-.628,.233],[.069,-.481,.271]],.023,18)
 cyl(hook,m.cast,0,-.223,.411,.04,.235,12,'x')
 cyl(hook,m.cast,0,-.493,.281,.036,.214,12,'x')
 beam(hook,m.iron,[0,-.227,.41],[0,-.506,.277],.027,10)
 for(let j=0;j<8;j++){
    const t=j/7,y=-.268-.178*t,z=.388-.085*t
    beam(hook,m.cast,[0,y,z],[0,y-.012,z-.006],.031,10)
 }
 cyl(hook,m.iron,0,-.399,.334,.036,.105,10,'x')
 beam(hook,m.red,[-.129,-.433,.312],[.136,-.365,.355],.018)
}
function hoses(f,m,s){
 for(const k of sides){
   const x=s*(.433+k*.101)
   const v=group(f,x,1.11,.419)
   const paint=k<0?m.red:m.yellow
   cyl(v,m.iron,0,0,.056,.043,.199,12,'z')
   cyl(v,paint,0,0,.135,.052,.086,8,'z')
   box(v,paint,0,.033,.129,.044,.127,.039,.006).rotation.z=s*.698
   cyl(v,m.forged,0,0,.193,.043,.051,8,'z')
   tube(v,m.rubber,[[0,0,.219],[s*.029,-.112,.307],[s*.071,-.329,.333],[-s*.026,-.495,.235],[-s*.128,-.461,.171]],.026,21)
   cyl(v,paint,-s*.14,-.459,.161,.044,.084,12,'z')
   cyl(v,m.iron,-s*.14,-.459,.212,.033,.041,12,'z')
   beam(v,m.black,[-s*.14,-.466,.23],[-s*.184,-.509,.28],.022)
 }
 box(f,m.frame,s*.219,.982,.463,.087,.134,.072,.013)
 cyl(f,m.iron,s*.198,1.015,.492,.031,.048,8,'z')
 cyl(f,m.iron,s*.87,.794,.485,.031,.048,8,'z')
 tube(f,m.rubber,[[s*.198,1.015,.484],[s*.277,.848,.594],[s*.461,.675,.566],[s*.778,.677,.484],[s*.87,.794,.49]],.019)
}
function endDetails(f,m){
 // Čelník u z = ±7,90, kraje horních stupaček u ±8,71.
 box(f,m.frame,0,1.007,-.218,2.743,.683,.437,.028)
 box(f,m.inkBlue,0,1.375,.318,2.653,.106,.98,.009)
 box(f,m.inkBlue,0,1.367,.792,2.635,.083,.071,.008)
 box(f,m.frame,0,1.374,.834,.221,.044,.036,.007)
 box(f,m.cast,0,1.023,.231,1.074,.527,.444,.018)
 for(const s of sides){
   box(f,m.inkBlue,s*1.292,1.358,.333,.416,.129,.726,.009)
   const crown=group(f,s*1.408,1.362,.739,s*.627)
   box(crown,m.inkBlue,0,0,0,.206,.118,.117,.012)
   box(crown,m.inkBlue,0,-.094,-.032,.177,.122,.083,.009)
   box(crown,m.black,0,.018,.059,.139,.034,.014,.006)
   box(f,m.inkBlue,s*.511,1.288,.657,.177,.183,.313,.011)
   box(f,m.inkBlue,s*.429,1.253,.635,.059,.137,.346,.011)
   buffers(f,m,s);shoe(f,m,s);hoses(f,m,s)
 }
 plough(f,m)
 drawgear(f,m)
}
export function chassis(p,m,inspect){
 const palette={...m,
   cast:plain(0x3e4444,.48,.56),
   forged:plain(0xafa995,.53,.45),
   tread:plain(0xb8b8b2,.58,.36),
   disc:plain(0x56595a,.55,.44),
   face:bufferSteel(),
   spring:plain(0x393e3d,.39,.61)
 }
 for(const s of sides){
   bogie(inspect?.part(s<0?'B1':'B2')||p,palette,s*PIVOT,inspect?.motor)
   endDetails(group(p,0,0,END_BEAM*s,s<0?pi:0),palette)
 }
 services(inspect?.part('TR')||p,palette,inspect?.part('AKU'))
}
