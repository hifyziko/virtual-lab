'use strict';
// DC22. The shaft and armature turn continuously. The cradle moves with torque.
window.MachineGeometry=function(T){
 // @include common
 // @include mesh
 // @include materials
 // @include cables
 {
 // @include armature
 // @include pmSetup
 // @include pmHelpers
 // @include balanceBase
 const brushGroups=[];
 // @include balanceField
  brushGroups.push(brush);
 // @include balanceBrushes
 const collectTacho=capture(base);
 // @include tacho
 const tachometer=collectTacho();
 const collectScale=capture(base);
 // @include balanceDial
 const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 // @include balanceScale
 const collectPointer=capture(motor);
 // @include balancePointer
 const pointer=collectPointer();
 // @include pmCoupling
 const rear=group(motor);
 flange(rear,green,-.85,.55,.521,1.48,-PI/2,PI).position.y=0;
 for(const x of [-1.56,-.14])flange(rear,frame,x,.577,.305,.14,-PI/2,PI).position.y=0;
 section(rear,housing);
 const shaftPiece=armature.children.find(o=>o.isMesh&&o.material===steel&&o.position.x===-.85);
 part('scale','housing','Stupnice a nosný rám','Scale and support frame',[0,.88,0],collectScale());
 part('pointer','hardware','Ručička a táhlo','Pointer and linkage',[.39,.51,0],pointer).reaction=true;
 part('tachometer','hardware','Tachodynamo','Tachogenerator',[-1.28,0,0],tachometer);
 part('supports','housing','Stojiny a uložení kostry','Cradle bearings and supports',[0,0,-1.62],supports);
 part('frame','housing','Výkyvná kostra','Pivoted frame',[0,0,-.96],housing,rear).reaction=true;
 part('brushes','hardware','Kartáče s držáky','Brushes and holders',[-1.19,.47,0],brushGroups).reaction=true;
 part('field','stator','Budicí póly a cívky','Field poles and coils',[1.21,0,0],field).reaction=true;
 part('weight','hardware','Rameno a protizávaží','Arm and counterweight',[.44,-.38,0],motor).reaction=true;
 part('coupling','rotor','Spojka','Coupling',[1.64,0,0],shaft);
 part('shaft','rotor','Hřídel kotvy','Armature shaft',[-1.97,0,0],shaftPiece);
 part('rotor-core','rotor','Svazek plechů kotvy','Armature stack',[.31,0,0],core);
 part('commutator','rotor','Lamely komutátoru','Commutator bars',[-1.21,0,0],armature.children.filter(o=>o.name==='Lamela komutátoru'));
 part('armature-winding','rotor','Vinutí kotvy','Armature winding',[-.64,0,0],armature);
 part('base','housing','Lože s výřezem pro závaží','Bed with counterweight clearance',[0,-.82,0],base);
 const model=machine(axis,.82,localize('Stejnosměrný dynamometr','DC dynamometer'),
  localize('Nastav pohled Od hřídele a pohni táhlem Moment na obě strany od nuly. Sleduj ručičku, závaží a zelenou kostru. Reakční moment vychyluje kostru i s kartáči. Moment tíhy závaží ji vrací do rovnováhy. Rameno tíhy je úměrné sinu úhlu výchylky, proto se dílky stupnice u krajů rozestupují. V podélném řezu porovnej pohyb kartáčů s otáčením lamel komutátoru. Táhlo nastavuje rovnovážnou polohu podle stupnice DC22. Rychlost animace je na momentu nezávislá.',
  'Choose Shaft end. Move Torque to either side of zero. Reaction torque tilts the frame, brush holders and pointer. The counterweight restores equilibrium. Its lever arm follows the sine of the tilt, so scale marks spread near the ends. In section, compare the brushes with the rotating commutator. This is a static DC22 balance model. Rotor animation speed is independent of torque.'),
  [['Celek','All','scale pointer weight base supports tachometer'],['Kostra','Frame','frame'],['Kartáče','Brushes','brushes'],['Póly','Poles','field coupling'],['Lamely','Bars','commutator'],['Vinutí','Winding','armature-winding'],['Kotva','Core','rotor-core'],['Hřídel','Shaft','shaft']]);
 model.torque={limit,step:limit/divisions,angle};
 return model;
 }
};
