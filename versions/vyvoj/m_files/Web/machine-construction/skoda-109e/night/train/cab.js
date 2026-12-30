import * as T from 'three'
import {box,cyl,pipe,ring} from './detail.js'
import {group,bake,beam,face,part} from '../../src/engine/parts.js'
import {label} from '../../src/world/markings.js'
import {glass,recess,shadow,screw,lens,tile} from '../../src/world/kit.js'
import {chair} from './seat.js'
const pi=Math.PI
export function outerDoor(assembly,m,side,moving,key){
 const d=group(assembly,0,0,0,side*pi/2)
 // A pocket behind the lever is cut into the sheet, leaving the inside lining intact.
 box(d,m.liner,0,.532,-.036,.804,1.065,.021,.009)
 const lower=new T.Shape()
 lower.moveTo(-.405,0);lower.lineTo(.405,0);lower.lineTo(.405,1.066);lower.lineTo(-.405,1.066);lower.closePath()
 const cup=new T.Path()
 cup.absellipse(.197*side,.447,.116,.169,0,Math.PI*2,true)
 lower.holes.push(cup)
 part(d,m.al,new T.ExtrudeGeometry(lower,{depth:.059,bevelEnabled:false,curveSegments:18}),0,0,-.0235)
 const aperture=new T.Shape()
 aperture.moveTo(-.405,1.064);aperture.lineTo(.405,1.064);aperture.lineTo(.405,1.798);aperture.lineTo(-.405,1.798);aperture.closePath()
 const hole=new T.Path()
 hole.moveTo(-.105,1.169);hole.lineTo(.105,1.169);hole.quadraticCurveTo(.214,1.169,.214,1.28)
 hole.lineTo(.214,1.605);hole.quadraticCurveTo(.214,1.716,.105,1.716)
 hole.lineTo(-.105,1.716);hole.quadraticCurveTo(-.214,1.716,-.214,1.605)
 hole.lineTo(-.214,1.28);hole.quadraticCurveTo(-.214,1.169,-.105,1.169);hole.closePath()
 aperture.holes.push(hole)
 part(d,m.inkBlue,new T.ExtrudeGeometry(aperture,{depth:.054,bevelEnabled:false,curveSegments:12}),0,0,-.021)
 part(d,m.liner,new T.ExtrudeGeometry(aperture,{depth:.025,bevelEnabled:false,curveSegments:12}),0,0,-.046)
 recess(d,m.rubber,.823,1.825,.899,-.01,0,.053)
 recess(d,m.rubber,.461,.584,1.443,.019,0,.119)
 recess(d,m.iron,.466,.587,1.443,-.06,0,.119)
 glass(d,0,1.442,0,.444,.552).material.userData.paneId='cab-'+key
 const exterior=group(d,.197*side,.447,.027)
 cyl(exterior,m.frame,0,0,-.047,.118,.007,30,'z').scale.z=1.46
 cyl(exterior,m.steel,0,0,-.042,.106,.007,30,'z').scale.z=1.43
 ring(exterior,m.steel,0,0,.009,.118,.005,'z').scale.y=1.445
 cyl(exterior,m.steel,-side*.044,-.035,-.016,.025,.062,16,'z')
 cyl(exterior,m.rim,-side*.044,-.035,.013,.031,.019,16,'z')
 box(exterior,m.rim,.019*side,-.037,.031,.147,.027,.028,.012)
 box(d,m.graphite,-.245*side,.866,-.049,.059,.179,.014,.006)
 cyl(d,m.rim,-.245*side,.897,-.066,.022,.034,16,'z')
 box(d,m.rim,-.177*side,.897,-.096,.167,.027,.026,.009)
 box(d,m.trim,0,.179,-.05,.72,.272,.009)
 for(const j of [-1,1])for(const k of [-1,1])cyl(d,m.rim,.329*j,.18+.12*k,-.056,.009,.006,6,'z')
 if(!moving)label(group(d,0,.758,-.053,pi),0,0,0,.374,.058,'ZÁMEK   /   ZAJIŠTĚNO','#713931','#fff')
}
export function cabInterior(p,seat,slide,m,lamp,unit){
 chair(seat,m)
 const shelf=unit===1?-1:1
 box(p,m.mat,0,-.042,.161,2.599,.084,2.982)
 box(p,m.liner,0,2.131,.472,2.146,.092,2.345,.026)
 box(p,m.trim,0,2.033,-.655,2.144,.125,.334,.023)
 for(let s of [-1,1]){
    box(p,m.liner,s*1.215,1.925,.45,.496,.073,2.359,.024).rotation.z=-s*.712
    box(p,m.trim,s*.722,2.081,.389,.173,.07,2.106,.024)
    box(p,lamp,s*.722,2.04,.389,.11,.015,2.03,.004)
    box(p,m.black,s*.417,1.969,-.633,.615,.023,.174)
    for(let i=0;i<34;i++)box(p,m.rim,s*(.137+.017*i),1.955,-.633,.004,.008,.155)
    const w=group(p,s*1.378,0,1.066,-s*pi/2)
    box(w,m.liner,0,.902,-.001,1.092,1.81,.046,.006)
    box(w,m.black,0,.097,.022,1.08,.194,.016)
    box(w,m.trim,0,1.368,.02,.901,.802,.032,.008)
    box(w,m.liner,0,1.368,.043,.88,.784,.025,.013)
    for(const k of [-1,1])for(const l of [-1,1])screw(w,m,k*.408,1.366+l*.349,.059,.009)
    const vent=group(w,-.239*s,1.256,.057)
    box(vent,m.trim,0,0,0,.291,.125,.012,.005)
    for(let i=0;i<5;i++)box(vent,m.black,0,.041-i*.02,.008,.267,.009,.006)
    label(w,.137*s,1.642,.057,.473,.077,'NOUZOVÝ VÝSTUP','#186453','#fff',true)
    label(w,.137*s,1.452,.057,.476,.239,'ŠKODA     /     109 E1|380  001-8     •     DKV PRAHA|STANOVIŠTĚ     '+(unit===1?'I':'II'),'#e5e9db','#3f5c64',true)
    pipe(w,m.rim,[[-.459*s,.847,.056],[-.459*s,.847,.117],[-.459*s,1.577,.117],[-.459*s,1.577,.056]],.016,.031)
    box(p,m.iron,1.374*s,.011,.11,.275,.023,.825)
    box(p,m.liner,s*1.405,.926,-.483,.098,1.854,.376)
    box(p,m.body,s*1.208,1.366,-.704,.452,.829,.093,.017).rotation.y=-s*.507
    box(p,m.trim,s*1.408,1.788,.11,.109,.063,.844)
    for(const j of [-1,1])box(p,m.rubber,s*1.411,.897,.11+j*.416,.138,1.815,.019)
    box(p,m.body,s*.908,.939,1.592,.97,1.894,.048,.009)
    box(p,m.ivory,s*.914,.939,1.722,.982,1.894,.042,.005)
    for(const j of [-1,1]){
       box(p,m.trim,s*.423,1.028,1.65+j*.076,.027,2.054,.031,.007)
       box(p,m.black,s*.433,1.019,1.65+j*.061,.014,2.038,.016)
    }
    // Rozvaděč 24 V na druhé straně se staví včetně pohyblivých krytů.
    if(s!==shelf){
       const rack=group(p,s*.81,.86,1.554,pi)
       box(rack,m.trim,0,0,0,.33,.396,.023,.008)
       box(rack,m.chalk,0,.034,.029,.251,.335,.027,.005)
       box(rack,m.inkBlue,0,.034,.046,.262,.344,.009,.004)
       label(rack,0,.073,.052,.228,.171,'109 E1|NÁVOD|OBSLUHA','#fff','#174f7c',true)
       box(rack,m.iron,0,-.121,.064,.33,.082,.021,.005)
       for(const a of [-1,1])box(rack,m.iron,a*.155,-.074,.039,.018,.174,.071)
    }
    if(s===shelf){
       const panel=group(p,s*.896,1.515,1.56,pi)
       box(panel,m.trim,0,0,0,.663,.67,.021,.015)
       box(panel,m.body,0,0,.017,.637,.646,.018,.015)
       label(panel,0,.214,.028,.486,.074,'STANOVIŠTĚ   '+(unit===1?'I':'II'),'#344e5f','#fff')
       label(panel,0,.035,.028,.5,.176,'ZÁZNAM O ODSTAVENÍ|PŘEDÁNO ÚDRŽBĚ  •  TM3|ODPOJENO   /   UZEMNĚNO','#ffefc8','#34251c')
       for(let j=0;j<5;j++)box(panel,m.trim,0,-.102-.032*j,.027,.443,.004,.002)
    }
 }
 box(p,m.liner,0,2.069,1.65,2.338,.12,.194)
 label(group(p,0,2.063,1.551,pi),0,0,0,.715,.076,'STROJOVNA     /     380','#1d3339','#eef4e2',true)
 box(p,m.iron,0,.008,1.65,1.061,.016,.165)
 for(let k=-1;k<=1;k++)box(p,m.black,0,.017,1.65+k*.042,.897,.003,.009)
 box(slide,m.trim,0,1.025,0,.858,2.045,.055,.021)
 for(let s of [-1,1]){
   const side=group(slide,0,0,s*.029,s<0?pi:0)
   box(side,m.ivory,0,1.032,0,.823,1.987,.006)
   label(side,0,1.704,.006,.56,.107,s>0?'STANOVIŠTĚ  '+(unit===1?'I':'II'):'VSTUP JEN PRO OBSLUHU','#f2bf57','#192432',true)
   box(side,m.rim,0,.225,.01,.755,.33,.011,.007)
   box(side,m.black,.298*s,1.071,.009,.087,.367,.014,.005)
   box(side,m.rim,.298*s,1.071,.019,.025,.228,.009,.003)
   label(side,0,1.089,.006,.329,.062,s>0?'←    ODSUNOUT':'ODSUNOUT    →','#273d42','#f2f4d8')
 }
 // Spodní skříňka je samostatný celek s pohyblivými dveřmi.
 box(p,m.trim,shelf*1.151,.82,.969,.49,.038,.865,.006)
 box(p,m.mat,shelf*1.151,.834,.969,.464,.012,.85)
 shadow(p,m,shelf*1.15,.004,.969,.718,1.037)
}
export function laptop(p,m){
 const mount=group(p,-1.128,2.361,-5.808,pi/2),o=group(mount)
 box(o,m.graphite,0,.009,0,.437,.018,.294,.009)
 box(o,m.iron,0,.019,.085,.134,.003,.072,.005)
 for(let j=0;j<5;j++)for(let k=0;k<15;k++)box(o,m.black,(k-7)*.026,.021,-.11+j*.029,.024,.004,.025)
 cyl(o,m.rim,0,.024,-.136,.012,.396,12,'x')
 const l=group(o,0,.024,-.14);l.rotation.x=-.186
 box(l,m.graphite,0,.13,0,.438,.261,.017,.009)
 const monitor=lens(l,0,.13,.009,.4,.222,(c,w,h)=>{
   tile(c,0,0,w,h,'','','#0c182b')
   tile(c,0,0,w,37,'DIAGNOSTIKA     •     380   /   001','#d3e4ee','#194361',19)
   for(let i=0;i<4;i++){
     tile(c,17+i*122,57,110,32,'TM '+(i+1),'#d0dbf1','#265374',17)
     tile(c,17+i*122,92,110,93,i===2?'?':'0',i===2?'#ffb96a':'#93e4de',i===2?'#54212b':'#123148',47)
   }
   tile(c,18,204,w-36,37,'TM3    /    CHYBÍ SIGNÁL SNÍMAČE','#ffdc9b','#51292b',18)
   tile(c,18,249,w-36,26,'PŘIPOJENO   •   24 V','#9cdadd','#0b324e',14)
 })
 // The service outlet is bolted to the worktop beside the computer.
 const socket=group(mount,.354,0,-.106)
 box(socket,m.iron,0,.0055,0,.186,.013,.121,.005)
 for(const i of [-1,1])for(const j of [-1,1])cyl(socket,m.rim,.084*i,.014,.043*j,.005,.005,8)
 box(socket,m.graphite,0,.074,0,.151,.128,.101,.008)
 box(socket,m.trim,0,.073,.051,.137,.107,.005,.003)
 label(socket,0,.107,.054,.127,.026,'DIAGNOSTIKA','#15191a','#fffaaf')
 box(socket,m.black,0,.066,.055,.048,.036,.014,.003)
 box(socket,m.rim,0,.066,.065,.037,.025,.01,.002)
 box(socket,m.black,0,.066,.084,.032,.021,.034,.003)
 for(let i=0;i<5;i++)cyl(socket,m.rubber,0,.066,.101+i*.004,.0095-i*.0008,.003,14,'z')
 for(const k of [-1,1])cyl(socket,m.rim,k*.052,.035,.055,.004,.004,8,'z')
 const status=m.litGreen.clone()
 cyl(socket,status,.046,.066,.056,.004,.009,12,'z')
 box(o,m.black,.225,.011,-.053,.031,.013,.023,.002)
 for(let j=0;j<4;j++)cyl(o,m.rubber,.241+j*.004,.011,-.053,.007-j*.0006,.004,12,'x')
 const lead=new T.CatmullRomCurve3([[.25,.011,-.053],[.267,.011,-.053],[.289,.008,-.035],[.273,.004,.062],[.295,.005,.103],[.351,.026,.097],[.354,.065,.042],[.354,.066,.009]].map(a=>new T.Vector3(...a)))
 const cable=part(mount,m.rubber,new T.TubeGeometry(lead,56,.0043,10,false),0,0,0)
 box(o,m.litGreen,-.194,.01,.148,.019,.004,.003)
 bake(socket);bake(o)
 o.userData.cargo=['laptop',.211,.136,1.55]
 let active=true
 return state=>{
   cable.visible=!state.damage.laptop
   monitor.surface.material.color.setScalar(cable.visible?1:.002)
   const live=state.laptop!==false
   if(live===active)return
   active=live
   status.color.copy(m.litGreen.color).multiplyScalar(live?1:.012)
   const c=monitor.tex.image.getContext('2d')
   tile(c,18,249,476,26,live?'PŘIPOJENO   •   24 V':'RELACE UKONČENA',live?'#9cdadd':'#e3bd93','#0b324e',14)
   monitor.tex.needsUpdate=true
 }
}
