import {enclosure,staircase,accessDoors,offset} from './enclosure.js'
import * as T from 'three'
import {group,part,box,cyl,pipe,ring,bake,TAU} from './parts.js'

// Profiles follow the outside upwards. Individual bearing pads have radial end faces.
export function mechanics(G,m,P,lod,old){
 const {sin,cos,PI}=Math, hi=lod===0,N=[128,72,48][lod], R=P.shaftR
 const {shaft,collar,upper,lower,guide,bracket,aux,hood,supply,foundation}=G
 const burgundy=new T.MeshStandardMaterial({color:old?0x891d22:0x912326,metalness:.32,roughness:.27})
 const paint=old?m.lightGreen:m.white
 function lat(p,mat,points,n=N){
  return part(p,mat,new T.LatheGeometry([...points,points[0]].map(v=>new T.Vector2(...v)),n),0,0,0)
 }
 function rim(p,mat,ri,ro,y,h,n=N){
  const a=y-h/2,b=y+h/2,d=Math.min(.01,h*.16,(ro-ri)*.16)
  return lat(p,mat,[[ri,a+d],[ri+d,a],[ro-d,a],[ro,a+d],[ro,b-d],[ro-d,b],[ri+d,b],[ri,b-d]],n)
 }
 function bolt(p,x,y,z,r=.03,mat=m.steel){
  if(lod===2)return
  if(hi)cyl(p,m.dark,x,y+.005,z,1.26*r,.01,16)
  cyl(p,mat,x,y+r*.49+.009,z,r,r,6)
  if(hi)cyl(p,m.bright,x,y+r*1.12+.009,z,.54*r,r*.24,12)
 }
 function studs(p,n,r,y,size=.027,mat){
  for(let i=0;i<n;i++)bolt(p,sin(TAU*i/n)*r,y,cos(TAU*i/n)*r,size,mat)
 }
 function pads(p,mat,count,ri,ro,y,h,gap){
  const q=new T.Shape(),d=PI/count-gap
  q.absarc(0,0,ro,-d,d,false);q.absarc(0,0,ri,d,-d,true);q.closePath()
  const geo=new T.ExtrudeGeometry(q,{depth:h-.004,bevelSegments:1,bevelSize:.002,bevelThickness:.002,curveSegments:hi?24:12})
  geo.rotateX(-PI/2)
  for(let j=0;j<count;j++)part(p,mat,geo,0,y+.002,0).rotation.y=j*TAU/count
 }
 // Bored forging, two radiused shoulders and fitted coupling. No stationary shaft surfaces.
 const a=P.flangeY
 lat(shaft,m.steel,[[.104,a],[R,a],[R,1.94],[R-.002,1.96],[R-.011,1.98],[R-.018,2.01],[R-.02,2.06],[R-.02,2.87],[R-.014,2.93],[R+.014,2.98],[.48,3.015],[.565,3.018],[.58,3.035],[.58,3.18],[.104,3.18]])
 lat(shaft,m.steel,[[.104,3.185],[.58,3.185],[.58,3.33],[.56,3.35],[.445,3.36],[.392,3.38],[.367,3.416],[R,3.46],[R,9.78],[.34,9.8],[.22,9.81],[.18,9.86],[.18,11.67],[.163,11.696],[.104,11.696]])
 rim(shaft,m.dark,.104,.57,3.1825,.005)
 studs(shaft,16,.508,3.35,.043)
 for(let i=0;i<16;i++)cyl(shaft,m.dark,.508*sin(i*TAU/16),3.00,.508*cos(i*TAU/16),.042,.045,6)
 for(let y of [1.50,P.lowerY,9.573])rim(collar,m.bright,R,.377,y,y>9?.31:.32)
 for(let y of [1.28,1.3,1.32,1.715,1.735,3.84,4.27,9.735])rim(collar,m.dark,R,.374,y,.012)
 // Axial load on film, shoes, pivots, bed, welded upper spider and frame.
 const u=P.thrustY
 lat(collar,m.steel,[[R,u],[.788,u],[.8,u+.012],[.8,u+.16],[.77,u+.19],[.532,u+.19],[.48,u+.21],[.452,u+.25],[.446,u+.298],[R,u+.298]])
 studs(collar,16,.55,u+.19,.029)
 rim(collar,m.bright,.47,.797,u-.009,.018)
 rim(upper,paint,.401,1.098,8.739,.19)
 rim(upper,m.iron,.43,.97,8.86,.052)
 if(lod<2){
  pads(upper,m.brass,12,.46,.802,8.974,.111,.022)
  pads(upper,m.steel,12,.46,.802,9.085,.016,.022)
  for(let i=0;i<12;i++){
   let p=group(upper,0,0,0,i*TAU/12+PI/2)
   cyl(p,m.iron,0,8.914,.63,.123,.056)
   cyl(p,m.steel,0,8.958,.63,.074,.032)
   for(let s of [-1,1])bolt(p,.102*s,8.886,.8,.022)
  }
  for(let y of [8.942,9.016,9.09,9.164])ring(upper,m.copper,0,y,0,.92,.026,'y',N)
 }
 rim(upper,paint,1,1.098,9.125,.61)
 rim(upper,m.steel,.965,1.14,9.417,.058)
 rim(upper,paint,.516,1.139,9.474,.056)
 studs(upper,36,1.058,9.502)
 function radial(p,y,r,mat){
  if(lod<2){
   pads(p,m.brass,10,.379,.451,y-.144,.288,.025)
   pads(p,m.iron,10,.451,.503,y-.133,.266,.03)
   for(let j=0;j<10;j++){
    const t=group(p,0,y,0,j*TAU/10+PI/2)
    cyl(t,m.steel,0,0,(.5+r-.065)/2,.063,r-.56,16,'z')
   }
  }
  if(p===upper)rim(p,mat,r-.072,r,9.626,.249)
  else rim(p,mat,r-.072,r,y,.336)
  rim(p,mat,.391,r+.044,y+.19,.05)
  if(p!==upper)rim(p,mat,.393,r+.054,y-.197,.064)
  studs(p,24,r-.01,y+.215,.022)
 }
 radial(upper,9.565,.603,paint)
 radial(lower,P.lowerY,.74,paint)
 radial(guide,1.50,.653,m.white)
 rim(guide,m.white,.396,.693,1.236,.072)
 rim(guide,m.white,.4,.488,1.818,.208)
 rim(guide,m.steel,.398,.502,1.93,.017)
 studs(guide,16,.46,1.939,.014)
 for(let j=0;j<2;j++){
  const t=group(guide,0,0,0,j*PI)
  box(t,m.white,0,1.5,.663,.034,.32,.073)
  for(let h of [1.385,1.5,1.615])cyl(t,m.steel,0,h,.681,.014,.056,6,'x')
 }
 // Instrument harness on cable hoop and split guide housing, V10 panorama.
 if(lod<2){
  ring(guide,m.steel,0,1.386,0,.707,.008,'y',96)
  ring(guide,m.black,0,1.401,0,.711,.006,'y',96)
  for(let i=0;i<12;i++){
   const t=group(guide,0,0,0,(i+.5)*TAU/12)
   box(t,m.steel,0,1.36,.681,.014,.01,.101)
   cyl(t,m.steel,0,1.381,.717,.005,.046,10)
   if(!old&&i%2===0){
    cyl(t,m.brass,0,1.744,.544,.024,.062,6)
    cyl(t,m.black,0,1.777,.544,.016,.017,12)
    pipe(t,m.black,[[0,1.78,.544],[0,1.837,.557],[.045,1.834,.718],[.09,1.45,.709],[.142,1.40,.698]],.006,.07)
   }
  }
  box(guide,m.brass,0,1.824,.493,.215,.126,.009,.003)
  for(let i=0;i<5;i++)box(guide,m.dark,0,1.86-i*.015,.498,.14-i*.012,.004,.002)
 }
 // Box beams braced by diaphragms, upper and lower guide supports.
 for(let top of [true,false]){
  const p=top?bracket:lower,y=top?P.seatTop:3.84,mt=top?paint:m.lightGreen
  const r0=top?1.088:.738,r1=P.seatR+.18,h=top?.708:.54,len=r1-r0
  for(let j=0;j<8;j++){
   const t=group(p,0,y,0,j*TAU/8)
   box(t,mt,0,.045,r0+len/2,.513,.09,len,.012)
   box(t,mt,0,h-.038,r0+len/2,.428,.076,len,.01)
   for(let s of [-1,1]){
    box(t,mt,s*.129,h/2,r0+len/2,.04,h-.16,len)
    for(let k=0;k<5;k++)box(t,mt,s*.176,h/2,r0+.045+k*(len-.135)/4,.089,h-.16,.033,.004)
    for(let z of [3.21,3.44])bolt(t,s*.232,h, z,.035)
   }
   box(t,mt,0,h/2,3.347,.59,h,.385,.012)
   if(hi){
    cyl(t,m.dark,0,h,1.65,.161,.015,48)
    cyl(t,mt,0,h+.016,1.65,.15,.024,48)
    for(let i=0;i<8;i++)bolt(t,.123*sin(i*PI/4),h+.028,1.65+.123*cos(i*PI/4),.012)
   }
   if(!top){
    const base=group(foundation,0,0,0,j*TAU/8)
    box(base,m.concrete,0,3.492,3.51,.895,.6,.81,.025)
    box(base,m.dark,0,3.816,3.38,.73,.048,.656)
   }
  }
 }
 rim(foundation,m.concrete,3.07,4.68,3.068,.252)
 // Auxiliary machine above the combined bearing, separate from the main field supply.
 rim(aux,burgundy,.418,1.07,9.841,.121)
 rim(aux,m.dark,.24,.857,10.05,.28)
 rim(aux,burgundy,.562,.949,10.444,.667)
 rim(aux,burgundy,.23,.968,10.809,.075)
 rim(aux,burgundy,.215,.405,10.872,.068)
 rim(collar,burgundy,.18,.203,11.315,.827)
 rim(collar,burgundy,.074,.203,11.761,.068)
 rim(collar,m.brass,.07,.111,11.806,.022)
 rim(collar,m.bright,.18,.221,10.992,.052)
 for(let j=0;j<12;j++){
  const t=group(aux,0,0,0,j*TAU/12)
  box(t,burgundy,0,9.645,.85,.137,.279,.298,.012)
  box(t,burgundy,0,10.025,.904,.115,.274,.25,.012)
  for(let s of [-1,1])box(t,burgundy,s*.147,10.45,.951,.025,.635,.066,.007)
  box(t,burgundy,0,10.892,.668,.047,.112,.581,.008)
  for(let k=0;k<7;k++)box(t,m.black,0,10.246+k*.052,.953,.189,.028,.018)
  for(let s of [-1,1])box(t,burgundy,.092*s,10.409,.97,.019,.408,.06)
  box(t,burgundy,0,10.402,.993,.061,.752,.078,.007).rotation.z=-.42
  box(t,burgundy,0,10.916,.623,.108,.099,.654,.008)
  cyl(t,m.bright,0,10.977,.849,.023,.023,6)
  cyl(t,m.brass,0,10.977,.406,.018,.021,6)
 }
 studs(aux,24,.895,10.847,.017)
 box(aux,burgundy,.08,10.511,1.003,.39,.39,.173,.033)
 box(aux,m.brass,.08,10.511,1.092,.235,.123,.01)
 pipe(aux,m.black,[[.24,10.51,1.032],[.4,10.51,1.036],[.58,10.25,.98],[.58,9.475,1.05]],.026)
 const deck=group(hood,0,-offset,0)
 enclosure(deck,m)
 accessDoors(deck,{...m,sill:m.iron,brushed:m.bright,shell:m.white,rim:m.stainless,porcelain:m.white},1)
 const stairs=group(deck,0,0,11)
 staircase(stairs,m)
 // Pipes at the upper and lower bearings lead to a plate cooler in the service bay.
 if(lod<2){
  for(let j=0;j<2;j++){
   let t=group(supply,0,0,0,1.08+j*.135)
   pipe(t,m.orange,[[0,9.203,1.07],[0,9.203,3.92],[0,8.8,4.18],[0,3.59,4.18]],.064,.19)
   for(let z of [1.19,3.09,3.155])cyl(t,m.orange,0,9.203,z,.116,.044,32,'z')
   for(let y of [4.5,4.559,7.41,7.469])cyl(t,m.orange,0,y,4.18,.114,.046)
   pipe(t,m.green,[[0,4.055,.726],[0,4.055,3.79],[0,3.65,3.79]],.048,.18)
  }
  const rack=group(supply,0,3.58,0,1.1475)
  box(rack,m.blue,0,0,4,.93,.58,.624,.026)
  for(let k=0;k<22;k++)box(rack,m.steel,-.402+.038*k,0,4,.017,.552,.678)
  for(let y of [-.212,.212])cyl(rack,m.iron,0,y,4.359,.029,1.01,12,'x')
 }
 for(let p of [shaft,collar,upper,lower,guide,bracket,aux,hood,supply,foundation])if(p.children.length)bake(p,false)
}
