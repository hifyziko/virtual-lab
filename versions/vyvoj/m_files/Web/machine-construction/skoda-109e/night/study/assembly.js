import {winding,blower,specimen} from './winding.js'
import * as T from 'three'
import {group,box,cyl,part,bake,beam,pipe} from '../../src/engine/parts.js'
import {plain} from '../../src/engine/materials.js'
import {skin} from '../train/body.js'
import {roof} from '../train/roof.js'
import {chassis} from '../train/chassis.js'
import {separateFaces} from '../../src/engine/surfaces.js'
import {colors,mesh} from './motorMesh.js'
import {data} from './data.js'
const pi=Math.PI,both=[-1,1]
const metal=c=>plain(c,.39,.45)
function fan(g,m,y,r){
 cyl(g,m.black,0,y,0,r,.028,32)
 for(let i=0;i<11;i++){
   const h=group(g,0,y+.021,0,i*2*pi/11)
   box(h,m.rim,r*.51,0,0,r*.77,.012,r*.24).rotation.x=.32
 }
 cyl(g,m.iron,0,y+.025,0,r*.26,.044,16)
 for(let i=-4;i<=4;i++)box(g,m.steel,0,y+.055,i*r/5,2*r*Math.sqrt(1-i*i/25),.009,.008)
}
// Indexed Blender parts share buffers across the four drives and detail view.
let castings
// Filter a grid cell rather than drawing subpixel wires in a distant view.
function grilleMap(){
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d')
 ctx.fillStyle='#737d82';ctx.fillRect(0,0,64,64)
 ctx.fillStyle='#192025';ctx.fillRect(8,7,48,50)
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
export function grilleDetail(near){
 if(!castings)return
 for(const {key,mat} of castings){
   if(key==='bars')mat.visible=near
   if(key==='screen')mat.color.setScalar(near?.038:1)
 }
}
function install(parent,mode){
 if(!castings){
   const unpack=(s,C)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
   castings=mesh.map(([kind,key,v,i])=>{
     const g=new T.BufferGeometry()
     const vertices=Float32Array.from(unpack(v,Int16Array),n=>n/30000)
     const pos=[],normal=[]
     for(let j=0;j<vertices.length;j+=6){
       pos.push(vertices[j],vertices[j+1],vertices[j+2])
       normal.push(vertices[j+3],vertices[j+4],vertices[j+5])
     }
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
     g.setIndex(new T.BufferAttribute(unpack(i,Uint32Array),1))
     const polished=['steel','cast','bright','bolt'].includes(key)
     const mat=plain(parseInt(colors[key==='bars'?'cast':key],16)||0xffffff,polished?.64:.29,polished?.31:.51)
     if(key==='screen'){
       const uv=[]
       for(let j=0;j<pos.length;j+=3)uv.push((Math.abs(pos[j])-.106)*12/.201,(Math.atan2(Math.abs(pos[j+2]),pos[j+1])-.29)*22)
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       mat.map=grilleMap()
     }
     mat.onBeforeCompile=shader=>{
       shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPos=position;')
       shader.fragmentShader='varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         vec3 cell=floor(localPos*680.);
         float grain=fract(sin(dot(cell,vec3(12.9898,78.233,35.435)))*43758.5453);
         float coverage=1.-smoothstep(.3,1.,length(fwidth(localPos*680.)));
         diffuseColor.rgb*=1.+coverage*.106*(grain-.5);`)
     }
     return {kind,g,mat,key}
   })
 }
 for(const {kind,g,mat} of castings)if(mode?kind===mode:kind!=='half')part(parent,mat,g,0,0,0)
}
function housing(p){install(p)}
function pinion(p){install(p,'gear')}
// Dimensions in metres from ML4550K6_3D_polovina. Axis X is transverse.
// ED606241, EdP2707 figs. 5–11, EdP2768 figs. 6–7.
// Each bar is formed at one end before insertion. The oblique angle and
// runout are reconstructed from the photographs, not production tolerances.
function cageBar(end,hand){
 const pos=[],indices=[]
 const r=.0125,t=.00445,c=.00045
 const outline=[[r-c,t],[-r+c,t],[-r,t-c],[-r,-t+c],[-r+c,-t],[r-c,-t],[r,-t+c],[r,t-c]]
 // Keep the slot section straight. The broad face remains oblique at the ring.
 const angle=hand*pi/6
 const rows=[[-.2575,0,.0012],[-.2545,0,0],[-.2275,0,0],[.229,0,0]]
 for(let j=1;j<=16;j++){
   const u=j/16
   rows.push([.229+.0285*u,angle*u,Math.max(0,(.0285*u-.0255)*.4)])
 }
 // Split normals across the chamfers but keep each twisted face smooth.
 for(let edge=0;edge<outline.length;edge++){
   for(let j=0;j<rows.length;j++){
     const [x,a,bevel]=rows[j],base=pos.length/3
     for(const [y,z] of [outline[edge],outline[(edge+1)%outline.length]]){
       const radial=y*Math.cos(a)-z*Math.sin(a)
       pos.push(x,radial-(y>0?bevel:0),y*Math.sin(a)+z*Math.cos(a))
     }
     if(j)indices.push(base-2,base-1,base,base,base-1,base+1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 if(end<0)geo.rotateY(pi)
 return geo
}
function section(g,m,rotor,caseHalf,bearings,slots){
 const sub=name=>{const p=group(rotor);p.name=name;return p}
 const coreGroup=sub('core'),barsGroup=sub('bars'),rings=sub('rings'),shaft=sub('shaft')
 // The 3D magnetic study omits ventilation. Restore it from the 2D input.
 function packet(parent,shape,mat){
   const geo=new T.ExtrudeGeometry(shape,{depth:.455,bevelEnabled:false,curveSegments:12})
   geo.rotateY(pi/2);part(parent,mat,geo,-.2275,0,0)
 }
 function holes(shape,n,radius,bore,start=0,count=n){
   for(let i=0;i<count;i++){
     const a=start+2*pi*i/n,hole=new T.Path()
     hole.absarc(radius*Math.cos(a),radius*Math.sin(a),bore,0,2*pi,true)
     shape.holes.push(hole)
   }
 }
 function radial(path,a,r,t){
   path.lineTo(r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a))
 }
 const core=new T.Shape()
 core.moveTo(.248,0)
 for(let i=0;i<62;i++){
   const a=2*pi*(i+.5)/62
   for(const [r,t] of [[.248,-.002],[.24,-.002],[.24,-.0057],[.215,-.00445],[.215,.00445],[.24,.0057],[.24,.002],[.248,.002]])radial(core,a,r,t)
   radial(core,a+pi/62,.248,0)
 }
 core.closePath()
 holes(core,1,0,.095);holes(core,15,.136,.0135);holes(core,15,.176,.0135,pi/15)
 packet(coreGroup,core,m.steel)
 const stator=new T.Shape()
 stator.moveTo(-.39,0)
 for(let i=1;i<=144;i++)radial(stator,pi+pi*i/144,.39,0)
 for(let i=0;i<36;i++){
   const a=2*pi-(i+.5)*pi/36
   for(const [r,t] of [[.25,.0053],[.254,.0068],[.2999,.0068],[.2999,-.0068],[.254,-.0068],[.25,-.0053]])radial(stator,a,r,t)
 }
 stator.lineTo(-.25,0);stator.closePath()
 holes(stator,72,.363,.013,pi+pi/72,36)
 packet(g,stator,m.steel)
 function sleeve(mat,r,R,length,x=0,arc=pi,parent=g){
   const path=new T.Shape()
   path.absarc(0,0,R,pi,pi+arc,false)
   path.absarc(0,0,r,pi+arc,pi,true);path.closePath()
   const geo=new T.ExtrudeGeometry(path,{depth:length,bevelEnabled:false,curveSegments:56})
   geo.rotateY(pi/2);part(parent,mat,geo,x-length/2,0,0)
 }
 cyl(shaft,m.rim,0,0,0,.095,.455,64,'x')
 for(const s of both){
   cyl(shaft,m.rim,s*.298,0,0,.09,.141,48,'x')
   cyl(shaft,m.rim,s*.4055,0,0,.08,.074,48,'x')
   cyl(shaft,m.rim,s*.456,0,0,.0625,.027,48,'x')
 }
 // The detachable pinion is a separate part in the exploded view.
 install(caseHalf,'half')
 // EdP2707: opposite hands alternate among the formed ends on each face.
 // With 31 formed ends per face the repeat at the index seam is illustrative.
 const bars=[cageBar(1,1),cageBar(-1,1),cageBar(1,-1),cageBar(-1,-1)]
 for(let i=0;i<62;i++){
   const h=group(barsGroup);h.rotation.x=pi/2+(i+.5)*pi/31
   part(h,m.copper,bars[((i+30)%62)%4],0,.2275,0)
 }
 for(let i=0;i<36;i++){
   const h=group(slots);h.rotation.x=pi/2+(i+.5)*pi/36
   box(h,m.black,0,.276,0,.455,.045,.013)
   for(let j=0;j<20;j++)box(h,m.copper,0,.256+j*.00206+(j>=10?.0015:0),0,.455,.0017,.008)
 }
 for(const s of both){
   sleeve(m.copper,.215,.245,.03,s*.2725,2*pi,rings)
   sleeve(m.steel,.091,.114,.044,s*.365,2*pi,bearings)
   sleeve(m.iron,.111,.296,.022,s*.348,pi,caseHalf)
   sleeve(m.steel,.091,.115,.045,s*.366,pi,caseHalf)
   sleeve(m.iron,.081,.099,.022,s*.401,pi,caseHalf)

 }
}
function converter(g,doors,m){
 // Local +Z faces the aisle. Two service openings based on Beneš, fig. 6-1.
 box(doors,m.iron,0,0,-.357,3.54,1.78,.056)
 for(const x of [-1.76,-.59,.18,1.31,1.76])box(g,m.lid,x,0,0,.037,1.8,.75)
 for(const s of both){
   box(s>0?doors:g,m.lid,0,.881*s,0,3.55,.043,.764)
   const bay=group(g,s<0?-1.17:.745,0,0)
   bay.scale.x=1.36
   const d=group(doors,s<0?-1.17:.745,0,.394)
   for(const a of both){
     box(d,m.lid,a*.279,0,0,.551,1.732,.041,.009)
     box(d,m.iron,a*.077,.035,.025,.034,.13,.025)
     for(const y of [-.69,.69])cyl(d,m.rim,a*.502,y,.022,.018,.02,8,'z')
   }
   for(let j=0;j<4;j++){
     const y=.63-j*.426
     box(bay,m.rim,0,y-.204,0,.795,.032,.712)
     for(let k=0;k<2;k++){
       const x=(k-.5)*.386
       box(bay,m.black,x,y,-.066,.347,.35,.47)
       box(bay,m.board,x,y,.177,.339,.296,.024)
       if(s===1&&k===1&&j===0){
         for(let l=-3;l<=3;l++){
           box(bay,m.chalk,x+.044*l,y,.232,.023,.274,.087)
           beam(bay,m.rubber,[x+.044*l,y+.11,.288],[x+.044*l-.025,y-.098,.328],.007)
         }
       }else{
         box(bay,m.rim,x,y,.23,.262,.155,.091)
         for(let l=-4;l<=4;l++)box(bay,m.steel,x+l*.027,y,.279,.011,.147,.019)
         for(const a of both){
           box(bay,m.iron,x,y+a*.119,.242,.303,.043,.079)
           for(let l=-2;l<=2;l++)cyl(bay,m.rim,x+l*.055,y+a*.119,.288,.011,.017,6,'z')
         }
       }
     }
     if(s<0&&j<2){
       box(bay,m.orange,0,y+.078,.32,.76,.062,.032)
       box(bay,m.orange,-.356,y,.32,.058,.164,.031)
     }
   }
 }
 for(const [x,w] of [[-.397,.364],[-.016,.364],[1.535,.408]]){
   box(g,m.lid,x,0,0,w,1.764,.749,.009)
   box(g,m.iron,x-.084,0,.381,.043,.144,.024)
   for(const y of [-.77,.77])cyl(g,m.rim,x+.104,y,.382,.018,.017,6,'z')
 }
 fan(group(doors,1.416,0,0),m,.911,.279)
}

function auxiliary(g,door,m,id,w){
 const cool=id.startsWith('V')&&id!=='VS',res=id.startsWith('R')
 box(door,m.iron,0,0,-.353,w,1.76,.04)
 for(const s of both){
   box(g,m.lid,s*(w/2-.014),0,0,.027,1.76,.73)
   if(!cool||s<0)box(s>0&&!res?door:g,m.lid,0,.869*s,0,w,.028,.73)
 }
 if(cool)return blower(g,m,w)
 if(res){
   box(g,m.black,0,0,0,w-.06,1.68,.64)
   for(let j=0;j<20;j++)box(g,res?m.copper:m.steel,0,-.77+j*.08,-.327,w-.091,.023,.039)
   for(let j=0;j<20;j++)box(g,res?m.copper:m.steel,0,-.77+j*.08,.327,w-.091,.023,.039)
   fan(g,m,.892,Math.min(w*.43,.308))
 }else if(id==='FIRE'){
   cyl(g,m.burgundy,0,-.074,0,.119,1.14,24)
   for(const y of [-.54,.35])cyl(g,m.iron,0,y,0,.129,.054,24)
   cyl(g,m.gold,0,.553,0,.044,.12,12)
   pipe(g,m.rubber,[[0,.61,0],[0,.721,0],[.104,.721,0],[.104,.721,-.29]],.022)
 }else if(id==='Z'||id==='VS'){
   for(let j=-1;j<=1;j++){
     cyl(g,m.ivory,0,j*.48,0,.194,.57,24,'z')
     cyl(g,m.rim,0,j*.48,.308,.042,.053,12,'z')
     pipe(g,m.iron,[[0,j*.48,.307],[0,j*.48,.345],[w*.402,j*.48,.345],[w*.402,j*.48,-.29]],.014)
     for(const z of [-.154,.154])cyl(g,m.iron,0,j*.48,z,.205,.036,24,'z')
   }
 }else if(id==='K'){
   cyl(g,m.cast,0,-.335,0,.28,.59,32,'z')
   for(let j=-4;j<=4;j++)cyl(g,m.iron,0,-.335,j*.057,.291,.018,32,'z')
   for(const s of both){
     const t=group(g,s*.154,.19,0);t.rotation.z=-s*.326
     for(let j=0;j<9;j++)box(t,m.rim,0,j*.041,0,.24,.029,.479)
     beam(g,m.copper,[s*.25,.55,0],[s*.31,.73,.265],.024)
   }
 }else if(id.startsWith('CTRL')||id==='NA'){
   for(let row=-1;row<=1;row++){
     const y=row*.55
     box(g,m.iron,0,y-.247,0,w-.04,.038,.68)
     for(let j=-3;j<=3;j++){
       const x=j*w*.115
       box(g,m.board,x,y,0,.012,.39,.579)
       box(g,m.al,x,y,.304,w*.093,.414,.028)
       for(let n=0;n<3;n++)cyl(g,n?m.green:m.orange,x,y+.151-.04*n,.323,.008,.01,8,'z')
       pipe(g,m.rubber,[[x,y-.08,.32],[x,y-.128,.352],[0,y-.203,.352],[0,y-.203,.31]],.007)
     }
   }
 }else{
   for(let j=-2;j<=2;j++){
     const y=j*.309
     box(g,m.steel,0,y,0,w*.84,.242,.34)
     for(let i=-1;i<=1;i++){
       const x=i*w*.262
       box(g,m.iron,x,y,.204,w*.22,.19,.093)
       cyl(g,id==='PD'?m.rim:m.ivory,x,y,.272,w*.071,.058,12,'z')
       beam(g,id==='PD'?m.rubber:m.copper,[x,y-.08,.264],[x+.038,y-.22,.259],.012)
     }
   }
 }
}
// External fittings reconstructed from the workshop photograph. No winding model.
function transformer(g,m){
 box(g,m.frame,0,.666,0,1.796,.694,3.98,.058)
 box(g,m.iron,0,1.012,0,1.91,.068,4.117,.021)
 for(let j=-3;j<=3;j++){
   const z=j*.523
   box(g,m.iron,0,.307,z,1.9,.05,.058)
   for(const x of [-.824,.824])cyl(g,m.rim,x,.271,z,.024,.027,6)
 }
 for(const s of both){
   box(g,m.frame,0,1.135,s*1.891,2.045,.18,.219,.017)
   for(const a of both){
     box(g,m.iron,a*.857,1.202,s*1.893,.289,.111,.227)
     box(g,m.frame,a*.82,.611,s*1.967,.127,.53,.287)
   }
   for(let j=0;j<10;j++){
     const z=-1.342+j*.203
     cyl(g,m.oxide,s*.615,1.107,z,.063,.133,16)
     for(const y of [1.071,1.123,1.164])cyl(g,m.gold,s*.615,y,z,.078,.016,16)
     cyl(g,m.gold,s*.615,1.209,z,.034,.092,12)
   }
   for(let j=0;j<6;j++){
     const z=.879+j*.149
     cyl(g,m.oxide,s*.435,1.121,z,.063,.135,16)
     pipe(g,m.ivory,[[s*.435,1.174,z],[s*.435,1.216,z],[s*.791,1.216,z],[s*.791,1.141,z]],.02)
   }
   pipe(g,m.black,[[.78*s,.81,.95],[1.046*s,.81,.95],[1.046*s,.81,1.681],[.78*s,.81,1.681]],.061)
   for(const z of [1.13,1.42]){
     cyl(g,m.iron,1.046*s,.81,z,.122,.061,24,'z')
     cyl(g,m.rim,1.046*s,.81,z+.035,.099,.017,24,'z')
   }
   for(const z of [-1.226,-1.546]){
     box(g,m.al,.972*s,.646,z,.161,.385,.289,.014)
     cyl(g,m.iron,1.063*s,.691,z,.033,.039,12,'x')
   }
   pipe(g,m.ivory,[[1.063*s,.691,-1.546],[1.12*s,.691,-1.546],[1.12*s,.422,-1.546],[1.12*s,.422,-1.013],[.877*s,.422,-1.013]],.015)
 }
}
export function assembly(engine,scene){
 const {m:paint,cloneCabins}=engine.inspection
 const m={...paint,oxide:metal(0x943910),cast:metal(0x374852),copper:metal(0xca662d),board:metal(0x206456),orange:metal(0xff6911)}
 const root=group(scene),parts={},doors={},info={...data}
 const add=(id,name,fn,param)=>{info[id]={name,fn,param,joins:[]}}
 const make=id=>{const p=parts[id]=group(root);p.name=id;return p}
 const roofGroup=make('CH'),base=make('base'),left=make('left'),right=make('right')
 skin(roofGroup,m,{'-1':left,1:right,base})
 const onRoof=['P1','P2','LDC','SDC','VAC','OD']
 for(const id of onRoof)make(id)
 roof(roofGroup,roofGroup,m,parts)
 add('SDC','Stejnosměrný svod','Vede stejnosměrné napájení ze střechy do přístrojové skříně DC.','3 kV DC')
 add('OD','Odpojovače','Oddělují větve střešní výzbroje a připojují zvolený sběrač.','Dva sběrače · tři napájecí soustavy')
 info.CH={...data.CH,name:'Střešní výzbroj a sání'}
 info.AKU={...data.AKU,fn:'Napájí nízkonapěťové obvody při odstavení. Nabíječ je připojen k pomocným pohonům.',param:'24 V · poloha schránek podle herního modelu.'}
 for(const [i,pair] of cloneCabins().entries()){
   const cab=make('cab'+i)
   for(const src of pair)cab.add(src)
   add(cab.name,'Stanoviště '+(i?'II':'I'),'Pult umožňuje řídit vozidlo a sledovat stav výzbroje.','Dvě stanoviště na opačných koncích skříně.')
 }
 const floor=make('floor')
 for(let j=-6;j<=6;j++){
   box(floor,m.al,0,1.51,j*.78,.949,.038,.771)
   for(const x of [-.415,.415])box(floor,m.iron,x,1.532,j*.78,.028,.008,.122)
 }
 for(const s of both){
   box(base,m.frame,.906*s,1.515,0,.85,.063,10.4)
   box(roofGroup,m.lid,s*.376,3.546,0,.127,.087,10.26)
   for(let i=0;i<5;i++)cyl(roofGroup,m.iron,s*(.168+.026*i),3.547,0,.01,10.22,8,'z')
   for(let j=-2;j<=2;j++)box(roofGroup,m.chalk,s*.376,3.495,j*2,.087,.021,1.585)
 }
 const motor=(o,z,s)=>{
   const id='TM'+((z<0?1:3)+(s>0?1:0)),g=make(id)
   g.position.set(0,.648,z+s*.697)
   if(s<0)g.rotation.y=pi
   housing(g,m)
   info[id]={...data[id],param:'ML 4550 K/6 · rotor Ø 496 mm · vrtání statoru Ø 500 mm · mezera 2 mm · paket 455 mm · hřídel Ø 190 mm. 62 drážek rotoru a 72 statoru. Ø statoru 780 mm. Tvar štítů a čel vinutí je přibližný.'}
 }
 chassis(base,m,{part:make,motor})
 transformer(parts.TR,m)
 info.TR={...data.TR,param:'15 kV / 16,7 Hz nebo 25 kV / 50 Hz · hmotnost přes 15 t. Tvar nádoby a polohy vývodů jsou přibližné.'}
 add('AC2','Přístroje AC u stanoviště II',data.AC.fn,data.AC.param)
 add('CTRL','Zabezpečovací zařízení I','Zpracovává informace pro zabezpečení jízdy.','První ze dvou skříní podle přílohy C.')
 add('CTRL2','Zabezpečovací zařízení II','Zpracovává informace pro zabezpečení jízdy.','Druhá skříň u kompresoru, poloha podle přílohy C.')
 add('FIRE','Hasicí zařízení','Slouží k potlačení požáru ve strojovně.','Jedna skupina u stanoviště II podle přílohy C.')
 add('HT','Přepojovač topení','Přizpůsobuje napájení vlakového topení použité soustavě.','Skříň u druhého brzdového odporníku.')
 const layout=[
   [-1,'V1 CTRL DC AC M1 HT R2 V3 VS',[-5.14,-4.5,-3.74,-2.98,-1.82,1.82,2.4,3.24,3.97,5.14]],
   [1,'PD Z V2 R1 M2 AC2 NA CTRL2 FIRE K V4',[-5.14,-4.58,-3.99,-3.32,-1.82,1.82,2.39,2.94,3.39,3.74,4.52,5.14]]]
 for(const [s,names,edges] of layout)names.split(' ').forEach((id,i)=>{
   const g=make(id),w=edges[i+1]-edges[i]-.024
   g.position.set(s*.941,2.465,(edges[i]+edges[i+1])/2);g.rotation.y=-s*pi/2
   const door=doors[id]=group(root)
   door.position.copy(g.position);door.rotation.copy(g.rotation);door.name=id
   if(/^V[1-4]$/.test(id))info[id]={...data[id],fn:'Samostatný ventilátor žene vzduch do trakčního motoru. Proud se rozdělí do podélných kanálů statoru a dvou řad otvorů rotoru.',param:'Vnější nucené chlazení · přívod v horní části štítu. Tvar oběžného kola, počet lopatek a přiřazení sloupu k motoru jsou ilustrační.'}
   if(id.startsWith('M'))converter(g,door,m)
   else{
     auxiliary(g,door,m,id,w)
     box(door,m.lid,0,0,.384,w,1.762,.033,.009)
     box(door,m.black,w*.34,0,.407,.031,.127,.021)
     for(const a of both)cyl(door,m.rim,-w*.406,a*.697,.409,.014,.028,8,'z')
   }
 })
 const detail=make('motor'),cut=make('section')
 const rotor=make('rotor')
 install(detail,"body")
 for(const key of ['shieldL','shieldR','lid'])install(make(key),key)
 pinion(make("pinion"));section(cut,m,rotor,make('caseHalf'),make('bearings'),make('slots'))
 for(const g of rotor.children)bake(g,false)
 for(const p of root.children)if(!/^(cab|TM|motor|caseHalf|rotor|shield|lid)/.test(p.name))bake(p,false)
 // Only compare parts which coexist. The cab clones share live game buffers.
 for(const k of ['cab0','cab1','motor','rotor','section','caseHalf','shieldL','shieldR','lid','bearings','slots','pinion'])parts[k].visible=false
 const audit=separateFaces(root,true,true)
 if(location.search.includes('check'))audit.remaining=separateFaces(root,false,true).overlaps
 root.userData.surfaceAudit=audit
 specimen(make('coil'),make('turns'),make('weave'),m)
 winding(make('halfCoils'),m)
 winding(make('coils'),m,true)
 const slotTop=make('slotTop')
 slotTop.rotation.x=pi;slotTop.add(parts.slots.clone());slotTop.children[0].visible=true
 const top=make('statorTop')
 top.rotation.x=pi;top.add(cut.clone());top.children[0].visible=true
 blower(make('FV'),m,.654,true)
 info.FV={name:'Motor ventilátoru cizího chlazení',fn:'Samostatný elektromotor pohání oběžné kolo ventilátoru. Proud vzduchu tak může chladit trakční motor i při rozjezdu, kdy se jeho hřídel otáčí pomalu.',param:'Schematická rekonstrukce pohonu z chladicího sloupu. Otáčení je zpomalené.',joins:['V1','TM1']}
 root.traverse(o=>o.layers.set(20))
 return {root,parts,doors,info,onRoof}
}
