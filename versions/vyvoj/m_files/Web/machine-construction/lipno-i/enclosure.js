import * as T from 'three'
import {group,part,box,cyl,beam,TAU} from './parts.js'

// Odhad z fotografie čela TG2 a panoramatu 06. +Z ke vstupu, −X k rozvodně.
export const top=5.07, gallery=4.50, well=3.93, offset=well-9.78
export function enclosure(p,m){
 const {sin,cos,PI}=Math
 function band(mat,r,R,y,h,a=0,len=TAU){
   const pts=[[r,y],[R,y],[R,y+h],[r,y+h],[r,y]].map(([x,y])=>new T.Vector2(x,y))
   part(p,mat,new T.LatheGeometry(pts,Math.ceil(192*len/TAU),a,len),0,0,0)
   if(len<TAU)for(const theta of [a,a+len]){
     const q=group(p,0,0,0,theta)
     box(q,mat,0,y+h/2,(r+R)/2,.009,h,R-r)
   }
 }
 const {white,red,steel,iron,bright,black}=m
 band(iron,5.25,5.427,0,.063)
 band(steel,5.26,5.409,.063,.029)
 band(white,5.28,5.386,.092,2.966)
 band(white,5.28,5.386,3.073,gallery-3.117)
 band(white,5.28,5.386,gallery-.044,top-gallery-.025,0,PI)
 band(steel,5.308,5.396,3.058,.015)
 function louvre(theta,y,w,h,panes){
   const g=group(p,0,0,0,theta)
   box(g,white,0,y,5.384,w+.108,h+.106,.052,.009)
   box(g,bright,0,y,5.415,w+.048,h+.042,.032,.006)
   box(g,steel,0,y,5.432,w+.014,h+.012,.018)
   box(g,black,0,y,5.448,w,h,.018)
   const n=Math.ceil(h/.031)
   for(let j=0;j<n;j++)box(g,iron,0,y-h*.5+(j+.5)*h/n,5.463,w,.011,.029).rotation.x=.46
   for(let j=1;j<panes;j++)box(g,steel,w*(j/panes-.5),y,5.474,.031,h,.021)
   for(let x of [-w/2,w/2])box(g,steel,x,y,5.465,.024,h+.026,.036)
 }
 for(let side of [0,1]){
   const h=side?gallery:top,a=side*PI
   band(red,5.32,5.439,h-.064,.046,a,PI)
   band(bright,5.408,5.442,h-.023,.011,a,PI)
   band(white,side?3.34:2.36,5.427,h-.076,.076,a,PI)
   for(let j=0;j<14;j++){
     const q=group(p,0,0,0,a+PI*j/14)
     box(q,bright,0,1.56,5.386,.006,2.96,.004)
     box(q,steel,0,(3.073+h)/2,5.387,.009,h-3.085,.005)
     box(q,steel,0,h+.001,side?4.39:3.9,.007,.002,side?2.03:3.02)
     for(let r=side?3.55:2.55;r<5.4;r+=.36)cyl(q,iron,.043,h+.004,r,.01,.007,6)
     for(let y of [.14,3.01,3.137,h-.15])cyl(q,bright,.032,y,5.388,.009,.012,8,'z')
     if(j%3===1&&(!m.builtIn||!side))louvre(a+PI*(j+.5)/14,h-.612,1.04,.637,4)
     if(!side&&[1,2,3,4,9,10,11,12].includes(j))louvre(PI*(j+.5)/14,.33,1.115,.411,3)
   }
 }
 for(let s of [-1,1]){
   box(p,white,.044,4.737,s*3.89,.088,.61,3.03)
   box(p,red,.04,5.019,s*3.89,.099,.085,3.04)
 }
 band(white,2.337,2.36,well,top-well,0,PI)
 band(red,2.317,2.36,top-.12,.114,0,PI)
 for(let i=0;i<3;i++){
   const r=3.34-.343*i,y=gallery-.19*i
   band(red,r-.023,r+.02,y-.193,.19,PI,PI)
   band(white,r-.344,r,y-.25,.06,PI,PI)
   band(bright,r-.045,r+.009,y-.024,.016,PI,PI)
 }
 band(white,1.064,2.35,well-.088,.088)
 band(red,1.048,1.149,well,.051)
 for(let j=0;j<=10;j++){
   const a=j*PI/10,x=2.446*sin(a),z=2.446*cos(a)
   cyl(p,red,x,top+.513,z,.022,1.026,12)
   cyl(p,red,x,top+.043,z,.056,.086,12)
   if(j===10)break
   for(let y of [top+.323,top+.666,top+1.02]){
     const pts=Array.from({length:9},(_,i)=>new T.Vector3(2.446*sin(a+PI*i/80),y,2.446*cos(a+PI*i/80)))
     part(p,red,new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,y>top+1?.026:.014,10,false),0,0,0)
   }
 }
 for(let s of [-1,1]){
   for(let z of [3.39,5.47])cyl(p,red,0,gallery+.525,s*z,.021,1.05,10)
   for(let k=0;k<3;k++){
     beam(p,red,[0,top+.323+.346*k,s*2.446],[0,gallery+.323+.346*k,s*3.39],.017)
     beam(p,red,[0,gallery+.323+.346*k,s*3.39],[0,gallery+.323+.346*k,s*5.47],.017)
   }
 }
}
// Herní vymezení pracovního prostoru. Není součástí výukového řezu.
export function guard(p,m){
 for(let j=0;j<10;j++){
   const a=Math.PI+j*Math.PI/10,x=3.40*Math.sin(a),z=3.40*Math.cos(a)
   if(j){
     cyl(p,m.red,x,gallery+.48,z,.019,.96,10)
     cyl(p,m.iron,x,gallery+.028,z,.052,.056,10)
   }
   const pts=Array.from({length:9},(_,i)=>{
     const b=a+Math.PI*i/80
     return new T.Vector3(3.4*Math.sin(b),gallery+.922-.107*Math.sin(Math.PI*i/8),3.4*Math.cos(b))
   })
   const path=new T.CatmullRomCurve3(pts)
   part(p,m.red,new T.TubeGeometry(path,16,.014,8,false),0,0,0)
   for(let i=1;i<=7;i+=2)beam(p,m.white,path.getPoint((i-.41)/8).toArray(),path.getPoint((i+.41)/8).toArray(),.015,8)
 }
}

// Dvojice navazujících ramen s mezipodestou. Horní rameno vede na TG1.
export function staircase(p,m){
 const {red,steel,bright,iron,dark}=m
 const rail=(a,b)=>beam(p,red,a,b,.022,12)
 function flight(x,y,z,angle,n,rise,run){
   const f=group(p,x,y,z,angle)
   for(let i=0;i<n;i++){
     const yc=-(i+1)*rise,zc=(i+.5)*run
     box(f,bright,0,yc-.027,zc,1.136,.054,run+.026,.004)
     for(let j=-2;j<=2;j++)box(f,steel,0,yc+.001,zc+j*.04,1.075,.003,.014)
     box(f,iron,0,yc-.038,zc+run/2,.987,.032,.016)
   }
   for(let s of [-1,1]){
     const x=s*.581
     box(f,iron,x,-n*rise/2-.078,n*run/2,.065,.187,n*Math.hypot(run,rise)+.14).rotation.x=Math.atan(rise/run)
     for(let j=0;j<=n;j+=n>6?4:n)cyl(f,red,x,-j*rise+.48,j*run,.022,1.13,10)
     for(let t of [.38,.71,1.045])beam(f,red,[x,t,0],[x,t-n*rise,n*run],.022,12)
   }
 }
 flight(-1.43,gallery,-5.51,0,20,.1875,.213)
 flight(-.85,.75,-.65,Math.PI/2,4,.1875,.27)
 box(p,steel,-1.43,.676,-.65,1.25,.148,1.2)
 box(p,bright,-1.43,.748,-.65,1.225,.015,1.198)
 // Vyložená hrana podesty navazuje na desku galerie bez překrytí povrchů.
 box(p,steel,-1.43,gallery-.066,-5.64,1.136,.144,.26)
 for(let j=0;j<4;j++)box(p,bright,-1.43,gallery+.008,-5.54-.055*j,1.066,.004,.014)
 for(let x of [-.85,-2.01]){
   cyl(p,red,x,.889,-.05,.024,1.81,10)
   for(let z of [-1.235,-.05])box(p,iron,x,.36,z,.088,.72,.088)
   for(let t of [1.13,1.46,1.795]){
     rail([-.85,t,-.05],[-2.01,t,-.05]);rail([-2.01,t,-.05],[-2.01,t,-1.25])
   }
 }
 for(let z of [-1.23,-.07])box(p,dark,.32,.006,z,.22,.012,.16)
}



export function accessDoors(p,m,id,mark){
 const entry=group(p,0,0,5.41)
 box(entry,m.ochre||m.orange,-.54,1.52,0,3.012,3.04,.17)
 box(entry,m.shell,-1.7,3.028,.018,5.35,.122,.27)
 if(m.ochre){
   // Čelní díl patří ke krytu. Při průhledu X se skryje společně s ním.
   // TG1 – kryt končí vedle pravé stojky schodiště (x = −0,85 m).
   const left=id===1?-.74:-1.6495, right=.4235, width=right-left
   const middle=(left+right)/2, vent=id===1?middle:-.282, span=id===1?.83:.994
   box(entry,m.shell,middle,3.983,.07,width,1.82,.13)
   box(entry,m.maroon,middle,4.909,.07,width,.04,.13)
   box(entry,m.brushed,left+.03,3.915,.142,.015,1.62,.015)
   if(id!==1)box(entry,m.iron,left+.148,4.169,.151,.025,.36,.025)
   box(entry,m.brushed,vent,4.395,.153,span+.108,.749,.041)
   box(entry,m.dark,vent,4.395,.177,span,.665,.019)
   for(let j=0;j<20;j++)box(entry,m.iron,vent,4.091+j*.032,.196,span,.011,.029).rotation.x=.46
   for(let j=-2;j<=2;j++)box(entry,m.steel,vent+j*span/4,4.395,.209,.029,.681,.021)
 }
 const g=group(entry,-.421,0,.094)
 box(g,m.iron,0,1.096,0,1.063,2.192,.048)
 box(g,m.shell,0,1.074,.039,.986,2.129,.052,.007)
 box(g,m.brushed,0,.09,.07,.987,.155,.014)
 for(let y of [.23,1.056,1.935])cyl(g,m.rim,.493,y,.077,.015,.118,12)
 box(g,m.brushed,-.414,1.037,.077,.053,.212,.018)
 cyl(g,m.iron,-.414,1.087,.11,.015,.081,12,'z')
 cyl(g,m.iron,-.355,1.087,.151,.014,.147,12,'x')
 cyl(g,m.black,-.414,1.005,.091,.009,.012,12,'z')
 mark?.(g)
 const a=group(entry,-2.62,0,-.013)
 box(a,m.iron,0,.093,0,1.091,.186,.524)
 box(a,m.brushed,0,1.208,0,1.086,2.059,.521,.01)
 box(a,m.dark,0,1.281,.267,.91,1.133,.029)
 box(a,m.brushed,0,1.281,.292,.876,1.096,.027)
 for(let i=0;i<5;i++)for(let j of [-1,1]){
    let x=j*.194,y=1.744-i*.136
    box(a,m.iron,x,y,.316,.311,.094,.023)
    box(a,m.black,x,y,.338,.288,.077,.021)
    box(a,m.porcelain,x,y-.029,.351,.22,.009,.012)
 }
 for(let i=-2;i<=2;i++){
    cyl(a,m.iron,i*.157,.936,.312,.045,.04,12,'z')
    cyl(a,i===0?m.red:m.black,i*.157,.936,.343,.031,.034,12,'z')
 }
}
