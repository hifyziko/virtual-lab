import * as T from 'three'
import {assembly,moving} from './model.js'
import {conductorProfile} from './coil.js'

window.THREE=T
const text=(cs,en)=>({cs,en})

const info={
 upper:['Upper frame','Horní polovinu kostry lze oddělit ve vodorovné dělicí rovině. Pod pláštěm jsou vidět příčná žebra.','The upper frame separates at the horizontal joint. Transverse ribs stiffen the shell.'],
 lower:['Lower frame','Spodní polovina nese vnitřní sestavu statoru. Podél obou boků vede šroubovaný spoj s horní polovinou.','The lower frame carries the stator assembly. Bolted joints run along both sides.'],
 ends:['Front flange','Příruba lemuje otvor na jednom konci kostry. Otvorem je vidět čelo statorového vinutí.','The flange surrounds the frame opening. The stator end winding is visible through it.'],
 rear:['Rear flange','Protilehlá příruba uzavírá druhý konec pláště po obvodu.','The opposite flange forms the rim at the other end of the housing.'],
 springs:['Leaf springs','Plochá pera pružně spojují vnitřní a vnější kostru. Na koncích jsou vidět šroubové spoje.','Flat springs connect the inner and outer frames. Look for the bolted ends.'],
 cage:['Inner frame','Podélné výztuhy spojují prstence kolem svazku statoru.','Longitudinal ribs connect the rings around the stator core.'],
 core:['Stator laminations','Radiální kanály mezi pakety plechů propojují vzduchovou mezeru s vnějším obvodem svazku. Chladicím médiem je vodík.','Gaps between lamination packets form radial cooling ducts. The bore has slots for the winding.'],
 insulation:['Stator bar insulation','Světlá izolace obaluje měděné tyče. V Odkrývání zvol Vinutí a sleduj jejich průběh pod izolací.','Pale insulation surrounds the copper bars. Select Windings on the Reveal slider to see the copper underneath.'],
 bars:['Stator winding','Každá cívka má jeden závit. Její dvě aktivní strany leží v různých drážkách. Tyče sousedních cívek sdílejí drážku ve dvou vrstvách.','Each coil has one turn. Its two active sides occupy different slots. Each slot contains bars from two coils in separate layers.'],
 braces:['End supports','Opěrné kruhy a převazy zpevňují tyče tam, kde vycházejí ze statoru.','Support rings and ties brace the bars as they leave the stator.'],
 shaft:['Shaft','Osa hřídele je zároveň osou otáčení celé rotorové sestavy.','The shaft defines the axis of rotation of the rotor assembly.'],
 rotor:['Rotor body','V podélných drážkách tělesa leží budicí vinutí. Mezi rotorem a statorem je vzduchová mezera.','Longitudinal slots house the field winding. An air gap separates the rotor and stator.'],
 field:['Field winding','Stejnosměrný proud v měděných cívkách vytváří magnetické pole rotoru. Čela cívek překrývají bandáže.','Direct current in the copper coils creates the rotor field. Retaining rings cover the coil ends.'],
 keys:['Slot wedges','Klíny uzavírají drážky na obvodu rotoru a drží vodiče při otáčení.','Wedges close the rotor slots and retain the conductors as the shaft spins.'],
 bands:['Retaining rings','Bandáže zachycují odstředivé síly působící na čela budicího vinutí.','The rings restrain the field winding ends against centrifugal forces.'],
 fans:['Fans','Lopatky na obou koncích rotoru se otáčejí s hřídelí a zajišťují oběh chladiva.','Blades at both ends turn with the shaft and circulate the cooling medium.']
}
const revealOrder=[
 ['Příruby','Flanges','ends rear'],
 ['Kostra','Frame','upper'],
 ['Uložení','Supports','lower springs cage'],
 ['Stator','Stator','core braces'],
 ['Izolace','Insulation','insulation'],
 ['Vinutí','Windings','bars'],
 ['Bandáž','Rings','bands fans keys'],
 ['Cívky','Coils','field'],
 ['Rotor','Rotor','rotor shaft']
]

function corners(box){
 const points=[]
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])
  points.push(new T.Vector3(x,y,z))
 return points
}

function conductors(G){

 const group=new T.Group(),{outer,hole}=conductorProfile(12)
 const path=xy=>xy.map(([x,y])=>new T.Vector2(x,y))
 const section=new T.Shape(path(outer))
 section.holes.push(new T.Path(path(hole)))
 const geometry=new T.ExtrudeGeometry(section,{depth:.115,bevelEnabled:false})
 const copper=G.field.children.find(o=>o.material.name==='wire').material
 for(let i=0;i<6;i++){
  const bar=new T.Mesh(geometry,copper)
  bar.position.set(0,(i-2.5)*.021,-.0575)
  group.add(bar)
 }
 group.rotation.y=-.48
 group.rotation.x=.21
 return group
}

function layeredMaterial(object,layers){
 object.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material,finish=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-layers-'+layers
  m.onBeforeCompile=shader=>{
   finish(shader)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'if (diffuseColor.a < 1.0) diffuseColor.a = 1.0 - pow(1.0 - diffuseColor.a, 1.0 / '+layers+'.0);\n#include <opaque_fragment>')
  }
 })
}

window.MachineGeometry=function(){
 const {G,singleTurn}=assembly(matchMedia('(max-width: 700px)').matches?1:0,true)

 const slot=Math.PI/48
 const cutPlane=new T.Plane(new T.Vector3(0,Math.sin(slot),-Math.cos(slot)),0)
 const offsets={upper:[0,4.8,0],lower:[0,-4.5,0],springs:[0,-4.5,0],ends:[1.65,0,0],rear:[-1.65,0,0]}
 const parts=Object.entries(info).map(([id,[en,csDesc,enDesc]])=>{
  const object=G[id],rotor=moving.includes(id)
  const group=rotor?'rotor':['upper','lower','rear','ends','springs'].includes(id)?'housing':'stator'
  if(!rotor)layeredMaterial(object,id==='core'?12:id==='insulation'?4:3)
  return {id,object,group,rotor,name:text(object.name,en),description:text(csDesc,enDesc),
   explode:rotor?[10.8,0,0]:offsets[id]||[0,0,0],cutPlane:rotor?null:cutPlane,
   fitPoints:corners(new T.Box3().setFromObject(object))}
 })
 const studies={}
 function study(id,name,description,object,extraBounds){
  studies[id]=name
  parts.push({id:'show-'+id,viewOnly:id,group:'detail',name,description,object,extraBounds,
   fitPoints:corners(extraBounds||new T.Box3().setFromObject(object))})
 }
 function detail(id,name,description,ids,center,direction,span){
  const object=new T.Group()
  for(const key of ids){
   const part=G[key].clone()
   part.position.fromArray(center).negate()
   part.userData.hudPart=key
   object.add(part)
  }
  object.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(
   new T.Vector3(...direction),new T.Vector3(),new T.Vector3(0,1,0))).invert()
  const size=new T.Vector3(span*1.35,span,span*.36)
  study(id,name,description,object,new T.Box3().setFromCenterAndSize(new T.Vector3(),size))
 }
 const winding=G.bars.clone()

 study('winding',text('Vinutí statoru','Stator winding'),
  text('Na čele vinutí jsou měděné oblouky a hlavice tyčí. Model ukazuje vnější tvar spojek. Zapojení do fází není zakreslené.','The end winding shows the external shape of the copper bends and bar heads. Phase connections are omitted.'),winding)
 detail('links',text('Čelní spojky','End connections'),
  text('Na koncích tyčí jsou nasazené hlavice s měděnými oblouky. V pohledu Opěry čel jsou vidět i izolační kryty.','Copper bends fit into the bar heads. Select End supports to see the insulating covers.'),
  ['bars'],[-4.31,.24,.99],[-1,.11,.44],.85)
 detail('supports',text('Opěry čel','End supports'),
  text('Zelené opěry kotví koš vinutí k čelnímu prstenci. Všimni si světlého pásu v otvorech opěr.','The green brackets anchor the winding basket to the end ring. Notice the pale band through the brackets.'),
  ['braces','bars','insulation','cage'],[-3.92,.24,1.26],[-.37,.57,1],1.29)
 detail('inlet',text('Vstup vodíku','Hydrogen inlet'),
  text('Pod radiálními kanály je dvojice otvorů v zapuštěné desce. Vnitřní rozvod vodíku je vynechán.','A recessed plate below the radial ducts has two openings. The internal hydrogen circuit is omitted.'),
  ['core','cage','bars','insulation'],[.3595,-.116,1.48],[-.18,-.116,1],.93)
 detail('ducts',text('Radiální kanály','Radial ducts'),
  text('V okně vnitřní kostry jsou vidět ústí kanálů mezi pakety plechů. Mezerami kolem rozpěrek prochází chladicí vodík. Rozteč je přibližná.','Look through the frame opening to see the gaps between lamination packets. Cooling hydrogen passes around the spacers. The pitch is approximate.'),
  ['core','cage','insulation','bars'],[.3595,.54,1.30],[-.305,.505,1],.66)
 study('turn',text('Jeden závit statoru','Single stator turn'),
  text('Od jednoho volného konce sleduj tyč až ke spojení na protějším čele. Druhou drážkou se závit vrací. Spojky uvidíš v pohledu Vinutí statoru.','Follow one bar from its free end to the connection at the far end. The other side returns through a different slot. Select Stator winding to see the links.'),singleTurn)
 detail('ties',text('Převazy čel','End ties'),
  text('Sleduj světlé převazy mezi sousedními tyčemi a žluté pásky na izolaci v ohybu.','Look for the pale ties between adjacent bars and the yellow tape on the bends.'),
  ['core','insulation','bars','braces'],[3.57,.694,.316],[1,-.616,-.312],.76)
 detail('spacers',text('Vložky pod bandáží','End spacers'),
  text('Po sejmutí bandáže jsou vidět vložky oddělující svazky měděných vodičů.','With the retaining ring removed, spacers are visible between the copper bundles.'),
  ['shaft','rotor','field','keys'],[3.79,.084,.524],[.46,.24,1],1.28)
 study('conductors',text('Duté vodiče','Hollow conductors'),
  text('Oválnými kanály uvnitř mědi může proudit chladivo. Šest vrstev je názorný příklad.','Coolant can flow through the oval passages. The six layers are illustrative.'),conductors(G))
 const terms={},bindings={}
 for(const p of parts){
  terms[p.id]=[p.name.cs,p.description.cs]
  bindings[p.id]=[p.id]
 }
 const folder=location.pathname.split('/').filter(s=>s&&!s.endsWith('.html')).pop()
 window.MachineCallouts={terms,models:{[folder]:bindings}}
 return {title:text('Turbogenerátor','Turbogenerator'),
  intro:text('Odkrývej vrstvy od kostry až k hřídeli.','Reveal the layers from the housing down to the shaft.'),
  lesson:text('Porovnej Čelní spojky s pohledem Opěry čel. Najdi dvojici otvorů v pohledu Vstup vodíku. V nabídce Zobrazit zvol Radiální kanály a porovnej mezery mezi pakety s podélným řezem. V detailu Jeden závit statoru sleduj obě strany jedné cívky. V Odkrývání přejdi z Izolace na Vinutí. V nabídce Zobrazit můžeš prohlédnout celé Vinutí statoru bez rotoru. Sleduj, kde tyče vystupují z drážek a jak jsou na čelech svázané. V nabídce Zobrazit zvol Převazy čel. Potom přejdi na Rotor a porovnej zakrytá čela s pohledem Vložky pod bandáží. V podélném řezu najdi vzduchovou mezeru mezi rotorem a statorem. Rozměry a počty prvků jsou přibližné.',
  'Compare End connections with End supports. Find the two openings in Hydrogen inlet. Select Radial ducts to see the gaps between packets. Follow the two sides in Single stator turn. Move Reveal from Insulation to Windings. Select Stator winding to inspect the copper without the rotor. Select End ties to see how they are braced. Switch to Rotor and compare the covered ends with End spacers. Locate the air gap in the longitudinal section. Dimensions and counts are approximate.'),
  parts,studies,revealOrder,axis:[1,0,0],center:[0,0,0],initialView:[2.24,.29],fieldOfView:29,
  fitToParts:true,studioFinish:true,stableMobileCanvas:true,initialMode:'all',hasSection:true,cutPlane}
}
