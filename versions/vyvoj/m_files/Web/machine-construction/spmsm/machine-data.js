'use strict';
// Bloky z měření vkládá tools/build-lab-machines.cjs.
window.MachineGeometry=function(T){
 // @include common
 // @include mesh
 // @include materials
 // @include cables
 // @include pmSetup
 // @include pmHelpers
 const PmsmSection={geometry:{pairs:2,inner:124,outer:140,halfArc:35,slots:24,coilSpan:5},
  magnets:Array.from({length:4},(_,i)=>({a:i*90,color:i%2?'#527fb8':'#cf5d4c'}))};
 const lamination=mat(0x667277,.68,.39);
 // @include pmCoupling
 const coupling=shaft.children.slice();
 // @include pmFrame
 const collectMagnets=capture(generatorRotor);
 // @include pmMagnets
 const magnets=collectMagnets();
 // @include pmCaps
 const collectPinion=capture(generatorRotor);
 // @include pmEnd
 const pinion=collectPinion();
 // @include pmStator
 // Pro rozpad doplň průběžnou část hřídele skrytou v jádře.
 drum(shaft,steel,1.82,.092,1.13,0);
 const rear=group(generator),cutPlane=new T.Plane(V(0,0,-1),0);
 for(const side of [-1,1]){
  roundBox(generator,iron,.94,.13,.43,1.94,.701,side*.37,.02);
  roundBox(generator,iron,.94,.126,.22,1.94,.774,side*.189,.02);
 }
 flange(rear,iron,1.876,.546,.49,1.13,-PI/2-.32,PI+.64);
 for(const x of [1.31,2.44])flange(rear,graphite,x,.585,.491,.039,-PI/2-.32,PI+.64);
 section(rear,[casework,endShield]);
 part('frame','housing','Skříň generátoru','Generator frame',[0,0,-1.34],casework,rear);
 part('rear-shield','housing','Ložiskový štít','Bearing shield',[1.65,0,0],endShield).wholeOnly=true;
 part('stator-core','stator','Svazek statoru · 24 drážek','24-slot stator stack',[.98,0,0],statorBack,statorCut).cutPlane=cutPlane;
 part('stator-winding','stator','Dvouvrstvé vinutí a klíny','Double-layer winding and wedges',[0,0,0],generatorStator).cutPlane=cutPlane;
 part('base','housing','Patky a lože','Feet and bed',[0,-.63,0],generator);
 part('coupling','rotor','Spojka s hnacím motorem','Drive coupling',[-3.24,0,0],coupling);
 part('magnets','rotor','Čtyři povrchové magnety','Four surface magnets',[-.72,0,0],magnets);
 part('pinion','rotor','Pastorek','Pinion',[2,0,0],pinion);
 part('rotor-core','rotor','Jho rotoru a čelní desky','Rotor yoke and end plates',[-2.15,0,0],generatorRotor);
 part('shaft','rotor','Hřídel generátoru','Generator shaft',[-3.04,0,0],shaft);
 const model=machine(axis,2.12,localize('Synchronní generátor s permanentními magnety','Internal-rotor PMSM generator'),
  localize('V podélném řezu zastav rotor. Najdi úzkou vzduchovou mezeru mezi magnety a zuby statoru. Odkrýváním odstraň svazek plechů a sleduj čela cívek. V modelu DC22 je krok cívky zkrácen na pět drážkových roztečí. Přepni na Rotor a roztoč jej. Střídání barev ukazuje severní a jižní póly. Dvě dvojice pólů vyvolají za otáčku dvě periody napětí ve statorovém vinutí. Rozložení magnetů a počet drážek jsou výukové předpoklady.',
  'Pause the section view and locate the air gap. Reveal the end turns of the five-slot-pitch winding. In Rotor view, follow the alternating north and south surface magnets. Two pole pairs induce two voltage cycles per revolution. The magnet layout and slot count are teaching assumptions from DC22.'),
  [['Skříň','Frame','frame base rear-shield'],['Stator','Stator','stator-core'],['Vinutí','Winding','stator-winding'],['Magnety','Magnets','magnets pinion coupling'],['Jho','Yoke','rotor-core'],['Hřídel','Shaft','shaft']]);
 model.cutPlane=cutPlane;model.cutDepth=.16;model.initialView=[2.39,.38];
 return model;
};
