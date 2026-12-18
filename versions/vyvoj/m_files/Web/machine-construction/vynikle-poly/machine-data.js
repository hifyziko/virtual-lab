'use strict';
// Bloky z měření vkládá tools/build-lab-machines.cjs.
window.MachineGeometry=function(T){
 // @include common
 // @include mesh
 // @include materials
 // @include winding
 // @include armature
 // @include drive
 const geometry={hub:77,stem:21,shoulder:120,shoe:46,radius:147,coil:{inner:81,outer:116,side:23,width:16}},scale=.86/211;
 const SixPoleSection=(g=>{
  // @include poleProfile
  return {profile};
 })(geometry);
 // @include smSetup
 // @include smPoles
 // @include smStator
 const collectFan=capture(moving);
 // @include smFan
 const fan=collectFan();
 // @include smBearings
 const collectRings=capture(moving);
 // @include smExcitation
 const rings=collectRings();
 // @include smExciter
 // @include smFrame
 // @include smCoupling
 const spindle=cyl(shaft,steel,.135,.135,2.52,.74,0,0);
 const front=group(fixed);
 sector(front,slate,-.009,1.549,.738,.811,6.412-2*PI,2.808);
 for(let j=0;j<25;j++)sector(front,iron,-.004+j*.062,.055+j*.062,.742,.815,6.42-2*PI,2.8);
 for(let j=0;j<16;j++){
  const a=j*slotPitch,mid=a+.5*slotPitch;
  sector(front,cutSteel,-.004,1.544,bore,.74,a-.047,a+.047);
  box(front,paper,1.556,.082,.046,...radial(.77,.69,mid)).rotation.x=mid;
 }
 section(rearCase,[front,frontCoils,...covers,...trim,...terminalCases]);
 part('base','housing','Patky alternátoru','Alternator feet',[0,-.8,0],feet);
 part('frame','housing','Kostra alternátoru a budiče','Alternator and exciter housings',[0,0,-1.7],rearCase,covers,trim,terminalCases);
 part('stator-core','stator','Svazek statoru · 36 drážek','36-slot stator stack',[.2,0,0],statorPack,front);
 part('stator-winding','stator','Třífázové vinutí statoru','Three-phase winding',[-1.88,0,0],frontCoils,backCoils);
 part('brushes','hardware','Kartáče a vodiče buzení','Brush gear and field leads',[4.12,.94,0],brushGear);
 part('exciter-primary','hardware','Pevné póly budiče','Stationary exciter poles',[4.35,.9,0],exciterPoles);
 part('exciter-secondary','rotor','Kotva budiče s komutátorem','Exciter armature and commutator',[4.35,0,0],armature);
 part('slip-rings','rotor','Dva sběrací kroužky','Two slip rings',[3.94,0,0],rings);
 part('external-fan','rotor','Radiální ventilátor','Radial fan',[-2.65,0,0],fan);
 part('rotor-core','rotor','Jho a šest pólových nástavců','Yoke and six pole shoes',[3.87,0,0],rotorPack,clamps);
 part('pole-coils','rotor','Šest budicích cívek','Six field coils',[2.08,0,0],core);
 for(const [i,{track,ratio}] of bearingTracks.entries())
  part('track-'+i,'hardware','Kuličky ložiska '+(i+1),'Bearing balls '+(i+1),[0,-.64,0],track).speed=ratio;
 part('bearing','hardware','Vnější kroužky ložisek','Outer bearing races',[0,-.64,0],fixed);
 part('shaft','rotor','Hřídel a vnitřní kroužky','Shaft and inner races',[-1.1,0,0],moving,spindle);
 part('coupling','rotor','Spojka','Coupling',[-2.95,0,0],shaft);
 part('drive','housing','Hnací motor a lože','Drive motor and rails',[-3.4,0,0],drive,scene.children.filter(o=>o.isMesh)).wholeOnly=true;
 const model=machine(1,1.24,localize('Synchronní generátor s vyniklými póly','Salient-pole alternator'),
  localize('V pohledu Celé soustrojí najdi hnací motor vlevo. Přepni na podélný řez a sleduj menší stejnosměrný budič vpravo. Porovnej jeho dělený komutátor se dvěma hladkými kroužky alternátoru. Komutátor mechanicky usměrňuje napětí kotvy. Přes kartáče a kroužky protéká stejnosměrný proud do šesti cívek rotoru. V pohledu Rotor stroj zastav a spočítej pólové nástavce. Při jedné otáčce projdou kolem zubu statoru tři dvojice pólů. Ve statoru se tedy indukují tři periody napětí. Rozměry jsou názorné podle SM13.',
  'Choose Whole set and locate the drive on the left. In section, compare the segmented DC exciter commutator with the two smooth alternator rings. The commutator rectifies the armature voltage. The rings feed DC into six field coils. Count the pole shoes in Rotor view. Three pole pairs produce three electrical cycles per revolution. Illustrative SM13 dimensions.'),
  [['Kostra','Frame','frame base drive'],['Stator','Stator','stator-core bearing track-0 track-1 track-2 external-fan coupling'],['Vinutí','Winding','stator-winding'],['Budič','Exciter','brushes exciter-primary exciter-secondary'],['Kroužky','Rings','slip-rings'],['Cívky','Coils','pole-coils'],['Póly','Poles','rotor-core'],['Hřídel','Shaft','shaft']]);
 model.modeLabels={all:localize('Celé soustrojí','Whole set')};
 return model;
};
