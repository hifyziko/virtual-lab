'use strict';
// DC23. Asynchronous drive and DC generator share the coupling axis.
window.MachineGeometry=function(T){
 // @include common
 // @include mesh
 // @include materials
 // @include cables
 {
 // @include posts
 // @include armature
 // @include fans
 // @include driveProfile
 // @include dynamoSetup
 // @include dynamoHelpers
 function tag(parent,x,y,z,w,h,caption,bg,ink){
  const stamp=document.createElement('canvas');
  stamp.width=256;stamp.height=96;
  const ctx=stamp.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,256,96);
  ctx.fillStyle=ink;ctx.font='bold 39px Arial';ctx.textAlign='center';ctx.fillText(caption,128,62,240);
  const map=new T.CanvasTexture(stamp);map.colorSpace=T.SRGBColorSpace;
  add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z).rotation.x=-PI/2;
 }
 const collectBed=capture(base);
 // @include dynamoBed
 const bedPlate=collectBed();
 // @include dynamoCasting
 // @include dynamoDrive
 // @include dynamoFrame
 // @include dynamoRotor
 // @include dynamoPoles
 // @include dynamoBrushes
 const cutPlane=new T.Plane(V(0,0,-1),0);
 const clips=(...args)=>{const entry=part(...args);entry.cutPlane=cutPlane;return entry};
 const drivePart=(...args)=>{const entry=part(...args);entry.wholeOnly=true;return entry};
 drivePart('bed','housing','Drážkovaná deska','Slotted bed',[0,-1.16,0],bedPlate);
 drivePart('drive','housing','Asynchronní pohon','Induction drive',[-3.4,0,0],casting,guard,driveFeet);
 drivePart('drive-stator','hardware','Stator pohonu a vinutí','Drive stator and winding',[-2.08,0,0],pack,coils);
 drivePart('drive-rotor','rotor','Kotva nakrátko s ventilátorem','Cage rotor and fan',[-1.08,0,0],driveRotor);
 drivePart('coupling','housing','Kryt spojky','Coupling guard',[-1.08,.96,0],coupling);
 clips('frame','housing','Jho, štíty a zvedací oko','Yoke, end shields and lifting eye',[0,0,-1.68],housing,fasteners,bearing);
 clips('fan-cover','housing','Větrací pás','Ventilated cover',[-1.35,0,0],band);
 clips('brush-cover','housing','Děrovaný kryt kartáčů','Perforated brush cover',[2.34,0,0],brushCover);
 part('terminals','housing','Svorkovnice F, A, D','F, A, D terminals',[0,-.45,.82],terminals);
 part('external-fan','rotor','Odstředivý ventilátor','Centrifugal fan',[-.68,0,0],fan);
 part('shaft','rotor','Hřídel dynama','Generator shaft',[-.95,0,0],shaft);
 part('brushes','hardware','Čtyři kartáče s pružinami','Four spring-loaded brushes',[1.87,0,0],brushGear);
 const aux=field.children.filter(o=>o.name.startsWith('Pomocný'));
 part('auxiliary','stator','Čtyři pomocné póly','Four interpoles',[0,.92,0],aux);
 part('field','stator','Hlavní póly s vinutím','Wound main poles',[0,0,0],field);
 part('rotor-core','rotor','Svazek kotvy · 48 drážek','48-slot armature stack',[1.43,0,0],core);
 part('commutator','rotor','Lamely komutátoru','Commutator bars',[2.62,0,0],armature.children.filter(o=>o.name==='Lamela komutátoru'));
 part('armature-winding','rotor','Vinutí kotvy a praporky','Armature winding and risers',[2.68,0,0],armature);
 part('base','housing','Patky dynama','Generator feet',[0,-.65,0],base.children.filter(o=>o.isMesh));
 const model=machine(axis,1.04,localize('Dynamo s hnacím asynchronním motorem','DC generator'),
  localize('Zvol Celé soustrojí a najdi spojku mezi asynchronním motorem a dynamem. V podélném řezu zastav rotor. Odklop kryty táhlem Odkrývání a vyber kartáče. Sleduj, jak pružina přitlačuje každý uhlík k lamelám. Při otáčení kartáč krátce spojí dvě sousední lamely a proud v připojené cívce má změnit směr. V pohledu Stator vyhledej mezi širokými hlavními póly úzké pomocné póly. Jejich pole při komutaci pomáhá obrátit proud v cívce. Jde o výukovou rekonstrukci z měření DC23.',
  'Choose Whole set and find the coupling. Pause in section, reveal the brushes and locate the springs. As a brush bridges adjacent bars, the coil current must reverse. In Stator view, find the narrow interpoles between the main poles. Their field assists current reversal during commutation. Educational reconstruction from DC23.'),
  [['Celek','All','bed coupling drive drive-stator drive-rotor fan-cover brush-cover terminals'],['Jho','Yoke','frame base external-fan'],['Kartáče','Brushes','brushes'],['Póly','Poles','field auxiliary'],['Lamely','Bars','commutator'],['Vinutí','Winding','armature-winding'],['Kotva','Core','rotor-core'],['Hřídel','Shaft','shaft']]);
 model.cutPlane=cutPlane;model.cutDepth=.12;
 model.modeLabels={all:localize('Celé soustrojí','Whole set')};
 return model;
 }
};
