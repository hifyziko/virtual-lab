'use strict';
// Bloky z měření vkládá tools/build-lab-machines.cjs.
window.MachineGeometry=function(T){
 // @include common
 // @include winding
 // @include fans
 const MotorBench={poles:4};
 // @include amSetup
 // @include amBody
 const collectRings=capture(axle);
 // @include amRings
 const slips=collectRings();
 // @include amEnd
 // @include amCenter
 // Doplnění vyjmuté části statoru pro pohled na celý paket.
 const front=new T.Group();front.position.set(centerX,y,0);
 const sector=new T.LatheGeometry([[.498,-.68],[.57,-.68],[.57,.68],[.498,.68],[.498,-.68]]
   .map(([r,x])=>new T.Vector2(r,x)),56,cutB-2.5*Math.PI,2*Math.PI+cutA-cutB);
 add(front,sector.rotateZ(-Math.PI/2),iron);
 for(let i=0;i<startSlot;i++){
  const a=i*Math.PI/18,b=a+Math.PI/36;
  box(front,iron,1.366,.172,.045,0,.472*Math.cos(b),.472*Math.sin(b)).rotation.x=b;
  if(i)box(front,liner,1.375,.011,.035,0,.405*Math.cos(a),.405*Math.sin(a)).rotation.x=a;
 }
 for(const side of [-1,1]){
  const disk=new T.LatheGeometry([[.404,-.014],[.55,-.014],[.57,-.009],[.57,.013],[.405,.013],[.404,-.014]]
   .map(([r,x])=>new T.Vector2(r,x)),48,6.50-Math.PI/2,2*Math.PI-4.16);
  add(front,disk.rotateZ(-Math.PI/2),primer,side*.852,0,0);
 }
 section(rearCase,[outer,guard,front,frontCoils]);
 part('fan-cover','housing','Kryt a mřížka ventilátoru','Fan guard and grille',[2.1,0,0],guard,screen);
 part('terminals','housing','Svorkovnice U V W a K L M','Stator and rotor terminals',[0,.76,0],terminalBox);
 part('base','housing','Patky a štítek','Feet and nameplate',[0,-.8,0],base);
 part('frame','housing','Žebrovaná kostra a štíty','Finned frame and shields',[0,0,-1.35],outer,rearCase);
 part('brushes','hardware','Kartáče a přívody','Brushes and leads',[-.7,.65,0],brushes);
 part('stator-core','stator','Svazek statoru · 36 drážek','36-slot stator stack',[1.6,0,0],stator,front);
 part('stator-winding','stator','Třífázové vinutí statoru','Three-phase stator winding',[0,0,0],frontCoils,backCoils);
 part('external-fan','rotor','Ventilátor','Cooling fan',[1.64,0,0],wheel);
 part('slip-rings','rotor','Tři sběrací kroužky','Three slip rings',[-3.27,0,0],slips);
 part('rotor-core','rotor','Svazek rotoru · 24 drážek','24-slot rotor stack',[-1.2,0,0],rotorPack);
 part('wound-rotor','rotor','Třífázové vinutí rotoru','Three-phase rotor winding',[-2.95,0,0],woundCore);
 for(const [i,{cage,ratio}] of cages.entries()){
  part('cage-'+i,'hardware',i?'Zadní klec ložiska':'Přední klec ložiska',i?'Rear bearing cage':'Front bearing cage',[i?.74:-2.43,0,0],cage).speed=ratio;
 }
 part('bearing','hardware','Vnější kroužky ložisek','Outer bearing races',[0,-.4,0],inside);
 part('hub','rotor','Vnitřní kroužky a oběžné kolo','Inner races and impeller',[-2,0,0],rotor);
 part('shaft','rotor','Hřídel s perem','Keyed shaft',[-4.45,0,0],axle);
 return machine(y,2.1,localize('Kroužkový asynchronní motor','Wound-rotor induction motor'),
  localize('V podélném řezu sleduj tři hladké kroužky. Zastav rotor a najdi na každém kroužku kartáč. Od kartáčů vedou pevné přívody ke svorkám K, L, M. Roztoč rotor a porovnej pohyb kartáčů a kroužků. Přes tento kluzný kontakt lze k trojfázovému vinutí rotoru připojit vnější odpory a změnit rozběhový proud i moment. Odkrýváním porovnej obě vinutí. Počty drážek jsou výukovým předpokladem modelu AM06.',
  'Pause the rotor and follow each stationary brush to K, L or M. Restart and watch the rings turn under the brushes. External resistors connected here change starting current and torque. Reveal the two windings. Slot counts are illustrative, as in AM06.'),
  [['Kostra','Frame','frame base fan-cover terminals'],['Kartáče','Brushes','brushes bearing cage-0 cage-1 external-fan hub'],['Stator','Stator','stator-core'],['Vinutí','Winding','stator-winding'],['Kroužky','Rings','slip-rings'],['Cívky','Coils','wound-rotor'],['Rotor','Rotor','rotor-core'],['Hřídel','Shaft','shaft']]);
};
