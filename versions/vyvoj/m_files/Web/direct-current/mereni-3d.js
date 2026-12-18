'use strict';
function mountDcStand(canvas,pick,loadControl){
 const {T,gl,pixelBudget,maxSide,scene,perspective,orthographic,environment,mat,add,box,cyl,bolt,tube,V,enamel,steel,black,red,rack,leads,rim,roundBox,cablePaint,tag,post,panel,cable,casing}=measurementStudio(canvas);
// @gallery pmSetup
 const PI=Math.PI,axis=1.27,scaleX=-1.38;
 const green=enamel(0x69835e,.22,.33,.41),frame=enamel(0x466440,.26,.28,.54);
 const graphite=enamel(0x242527,.32,.24,.64),iron=mat(0x535756,.65,.32);
 const bakelite=enamel(0x542c21,.16,.29,.43),brass=mat(0xbf9756,.73,.24),cream=mat(0xe4d3b1);
 const copper=mat(0xa05322,.5,.3),slate=mat(0x13181a),blue=cablePaint[0];
 // Jemná struktura odlitku v laku. Rozptyl odrazu zachovává barvu materiálu.
 const grain=new Uint8Array(256*256*4);
 let seed=427;
 for(let i=0;i<grain.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const value=seed>>>24;
  grain.set([value,value,value,255],i);
 }
 const mapGrain=new T.DataTexture(grain,256,256);
 mapGrain.wrapS=mapGrain.wrapT=T.RepeatWrapping;
 mapGrain.generateMipmaps=true;mapGrain.minFilter=T.LinearMipmapLinearFilter;mapGrain.magFilter=T.LinearFilter;
 mapGrain.needsUpdate=true;
 for(const m of [frame,green,graphite]){m.bumpMap=mapGrain;m.bumpScale=.00085}
 function group(parent=scene,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 const assembly=group(),base=group(assembly),motor=group(base,0,axis),shaft=group(base,0,axis),generator=group(assembly),casework=group(generator);
// @endgallery
 // Na skutečném stojanu je chvění patrné už kolem 2,5 A, před proudovým přetížením.
 const vibration=measurementVibration(assembly,queue,current=>{
  const load=Math.max(0,Math.min(1,(current-2.4)/.6));
  return 1-(1-load)**3;
 });
 scene.add(rack,leads);
// @gallery pmHelpers
 const drum=(p,m,x,r,w,y=axis,z=0,n=80)=>cyl(p,m,r,r,w,x,y,z,n);
 function bar(p,m,a,b,r,n=20){
  const end=V(...b),start=V(...a),d=end.clone().sub(start),mid=start.lerp(end,.5);
  const rod=add(p,new T.CylinderGeometry(r,r,d.length(),n),m,...mid.toArray());
  rod.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return rod;
 }
 function flange(p,m,x,outer,inner,depth,start=0,length=PI*2){
  const shape=new T.Shape();
  if(length===PI*2){
   shape.absarc(0,0,outer,0,length,false);
   const hole=new T.Path();hole.absarc(0,0,inner,0,length,true);shape.holes.push(hole);
  }else{
   shape.absarc(0,0,outer,start,start+length,false);
   shape.absarc(0,0,inner,start+length,start,true);shape.closePath();
  }
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:64});
  geo.translate(0,0,-depth/2);geo.rotateY(PI/2);return add(p,geo,m,x,axis,0);
 }
 function circle(count,r,fn){
  for(let j=0;j<count;j++){const a=j*2*PI/count;fn(r*Math.cos(a),r*Math.sin(a),a)}
 }
 function nut(p,x,y,z){
  bar(p,iron,[x,y,z],[x,y+.018,z],.081);
  bar(p,steel,[x,y+.018,z],[x,y+.079,z],.061,6);
  bar(p,iron,[x,y+.079,z],[x,y+.102,z],.032);
 }
// @endgallery
// @gallery balanceBase
 // Lože má volný prostor pro protizávaží. Pevné jsou stojiny a kruhy ložisek.
 for(const s of [-1,1]){
  roundBox(base,frame,2.94,.18,.46,-.91,.145,s*.75);
  for(const x of [-2.27,.45])if(s<0||x<0)nut(base,x,.235,s*.82);
  roundBox(base,iron,2.94,.08,.15,-.91,.042,s*.79);
 }
 for(const x of [-2.08,-1.69,.06,.36])roundBox(base,frame,.34,.18,1.1,x,.145,0);
 const supports=group(base),housing=group(motor),armature=group(base,0,axis),field=group(motor),core=group(armature);
 for(const x of [-1.76,.08]){
  roundBox(supports,frame,.16,.39,1.15,x,.415,0);
  flange(supports,frame,x,.789,.62,.159);
  drum(supports,frame,x,.285,.28);
  drum(supports,iron,x+.136,.205,.048);
  for(const s of [-1,1]){
   bar(supports,frame,[x,.36,.48*s],[x,axis,.705*s],.105);
   bar(supports,frame,[x,axis,0],[x,.63,.36*s],.074);
  }
  circle(12,.702,(y,z)=>bolt(supports,x+.09,axis+y,z,true));
 }
 // Výkyvná kostra, větrací otvory, stahovací pásky a závěs závaží.
 const ports=24,portAngle=j=>j*2*PI/ports;
 drum(housing,green,-.85,.55,1.48,0);
 for(const x of [-1.56,-.14]){
  const face=new T.Shape();
  face.absarc(0,0,.575,0,2*PI,false);
  circle(ports,.475,(y,z)=>{
   const hole=new T.Path();hole.absarc(-z,y,.05,0,2*PI,true);face.holes.push(hole);
  });
  const casting=new T.ExtrudeGeometry(face,{depth:.2,curveSegments:18,bevelEnabled:false});
  casting.rotateY(PI/2);add(housing,casting,green,x-.1);
  drum(housing,slate,x,.55,.084,0);
  drum(housing,iron,x,.582,.021,0);
  drum(housing,frame,x,.305,.38,0);
 }
 drum(housing,steel,-1.41,.555,.025,0);
 roundBox(motor,iron,.49,.11,.34,-.88,-.559,0);
 bar(motor,brass,[-.88,-.57,0],[-.88,-.8,0],.064);
 bar(motor,bakelite,[-.88,-.75,0],[-.88,-1.08,0],.19,64);
 bar(motor,brass,[-.88,-1.08,0],[-.88,-1.106,0],.18);
 roundBox(housing,steel,.23,.055,.59,-.57,.553,0);
 for(const z of [-.22,.22])bolt(housing,-.57,.59,z);
 const plate=roundBox(housing,red,.21,.019,.26,-.28,.48,.28);plate.rotation.x=.53;
 for(const x of [-.35,-.32,-.25])box(housing,brass,.012,.008,.192,x,.496,.29).rotation.x=.53;
 // Názorná kotva. Hřídel s komutátorem rotuje, nosič kartáčů se vychyluje s kostrou.
 drum(armature,steel,-.85,.113,2,0);
 const {pitch,lamination}=measurementArmature({T,armature,core,slate,brass,iron,mat,add,cyl,V});
 // Odběžná hrana je v místních souřadnicích obou držáků na straně +y.
 const brushHalf=.0215,commRadius=.179,edgeAngle=Math.asin(brushHalf/commRadius);
// @endgallery
 const flashes=[];
 const lightSpot=document.createElement('canvas');lightSpot.width=lightSpot.height=96;
 const lightCtx=lightSpot.getContext('2d'),glow=lightCtx.createRadialGradient(48,48,0,48,48,48);
 for(const [r,color] of [[0,'#ffffed'],[.13,'#fff2bb'],[.32,'#ffb13caa'],[.6,'#ff621039'],[1,'#ff430000']])glow.addColorStop(r,color);
 lightCtx.fillStyle=glow;lightCtx.fillRect(0,0,96,96);
 const spot=new T.CanvasTexture(lightSpot);spot.colorSpace=T.SRGBColorSpace;
 function brushFlash(brush,side){
  const root=group(brush,-1.398,brushHalf,commRadius*Math.cos(edgeAngle));
  const halo=new T.Sprite(new T.SpriteMaterial({map:spot,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  halo.position.set(0,.006,.003);root.add(halo);
  const hot=new T.MeshBasicMaterial({color:0xfff1b3,transparent:true,depthWrite:false,toneMapped:false});
  const arc=add(root,new T.TubeGeometry(new T.CatmullRomCurve3([
   V(0,0,0),V(.004,.008,.006),V(-.003,.016,.005),V(.002,.026,-.004)
  ]),10,.0028,5,false),hot);
  arc.castShadow=arc.receiveShadow=false;
  root.visible=false;
  flashes.push({root,halo,hot,side});
 }
 let transparency=0;
 function commutation(){
  // Úhel vůči výkyvné kostře. Od hrany kartáče odečteme půl šířky spáry.
  const direction=-Math.sign(point?.n??0);
  const steps=(direction*(motor.rotation.x-armature.rotation.x)-edgeAngle)/pitch+.04;
  const event=Math.floor(steps),progress=steps-event;
  const strength=point?.n?Math.min(1,point.i/3)*transparency:0;
  for(const {root,halo,hot,side} of flashes){
   // Krátký dosvit zachová čitelnost i při více lamelách během jednoho snímku.
   const variation=.72+.28*Math.sin(event*2.39+side*1.7);
   const intensity=strength*variation*Math.exp(-progress*1.5);
   root.visible=intensity>.025;
   if(!root.visible)continue;
   root.position.x=-1.398+.059*Math.sin(event*1.72+side);
   root.position.y=direction*brushHalf;
   root.scale.set(1,direction*(.55+.85*variation),.8+.55*variation);
   halo.scale.setScalar(.084+.068*intensity);
   halo.material.opacity=Math.min(1,2.65*intensity);
   hot.opacity=Math.min(1,3.15*intensity);
  }
 }
// @gallery balanceField
 for(const s of [-1,1]){
  const pole=group(field);
  if(s<0)pole.rotation.x=PI;
  roundBox(pole,iron,.66,.15,.25,-.73,.441,0,.009);
  flange(pole,lamination,-.73,.377,.332,.726,PI/2-.63,1.26).position.y=0;
  for(let k=0;k<6;k++){
   const y=.393+.022*k;
   const loop=[[-1.064,y,-.185],[-.396,y,-.185],[-.348,y,-.135],[-.348,y,.135],[-.396,y,.185],[-1.064,y,.185],[-1.112,y,.135],[-1.112,y,-.135]];
   const path=new T.CatmullRomCurve3(loop.map(q=>V(...q)),true,'catmullrom',.16);
   add(pole,new T.TubeGeometry(path,48,.011,8,true),copper);
  }
  const brush=group(pole);
  brush.rotation.x=-PI/2;
  box(brush,graphite,.132,2*brushHalf,.144,-1.398,0,.249);
// @endgallery
  brushFlash(brush,s);
// @gallery balanceBrushes
  roundBox(brush,brass,.163,.102,.069,-1.398,0,.262,.008);
  bar(brush,iron,[-1.56,0,.264],[-1.47,0,.264],.038);
  bar(brush,steel,[-1.398,0,.31],[-1.398,0,.333],.028,6);
  bar(brush,brass,[-1.525,.202,.258],[-1.525,.254,.258],.021,6);
  bar(brush,iron,[-1.56,0,.264],[-1.525,.223,.258],.023);
  tube(brush,copper,[[-1.398,0,.329],[-1.42,.067,.381],[-1.49,.157,.353],[-1.525,.202,.258]],.012);
 }
// @endgallery
 armature.visible=field.visible=false;
// @gallery tacho
 // Upevnění tachodynama a vývodů.
 drum(base,steel,-2.047,.113,.52);
 roundBox(base,frame,.07,.63,.6,-2.29,axis,0);
 drum(base,graphite,-2.74,.277,.84);
 for(const x of [-2.35,-2.92,-3.15])drum(base,iron,x,.284,.029);
 drum(base,black,-3.185,.202,.084);
 for(const s of [-1,1])for(const t of [-1,1])bolt(base,-2.33,axis+s*.249,.246*t,true);
// @endgallery
// @gallery pmCoupling
 // Spojka a osmihranná skříň generátoru.
 drum(shaft,steel,.69,.113,1.15,0);
 for(const [x,w,r,m] of [[.391,.34,.17,steel],[.581,.052,.15,iron],[.792,.357,.191,steel],[.965,.04,.205,iron]]){
  drum(shaft,m,x,r,w,0);
 }
 for(const x of [.36,.75])bar(shaft,black,[x,.145,0],[x,.193,0],.037,6);
// @endgallery
// @gallery pmFrame
 for(const y of [.062,.394])roundBox(generator,bakelite,2.34,.116,1.94,1.975,y,0).userData.hudPart='bed';
 for(const z of [-.812,.812]){
  for(const x of [.99,2.96]){
   box(generator,iron,.27,.25,.027,x,.25,z);
   nut(generator,x,.451,z);
   bar(generator,steel,[x,.078,z],[x,.46,z],.032);
  }
  roundBox(generator,iron,1.21,.171,.29,2.01,.537,.72*z).userData.hudPart='base';
  roundBox(generator,steel,.9,.085,.38,2.02,.654,.71*z);
  for(const x of [1.73,2.32])nut(generator,x,.696,.79*z);
 }
 function octagon(x,w,r,m){
  const shape=new T.Shape();
  // Zaoblené rohy odlitku, plechový pás kopíruje stejný profil.
  const rounding=.116;
  for(let i=0;i<8;i++){
   const a=(i+.5)*PI/4,rc=r-rounding/Math.cos(PI/8);
   shape.absarc(rc*Math.cos(a),rc*Math.sin(a),rounding,a-PI/8,a+PI/8,false);
  }
  shape.closePath();
  const hole=new T.Path();hole.absarc(0,0,.49,0,PI*2,true);shape.holes.push(hole);
  const g=new T.ExtrudeGeometry(shape,{depth:w-.042,bevelSize:.021,bevelThickness:.021,bevelSegments:4});
  g.translate(0,0,-w/2+.021);g.rotateY(PI/2);add(casework,g,m,x,axis,0);
 }
 octagon(1.171,.322,.777,iron);octagon(1.695,.72,.84,graphite);
 octagon(2.245,.378,.855,steel);octagon(2.59,.312,.79,iron);
 for(const x of [1,2.757]){
  flange(casework,steel,x,.615,.477,.047);
  flange(casework,iron,x,.492,.43,.12);
  circle(8,.549,(y,z)=>bolt(casework,x+(x>2?.04:-.04),axis+y,z,true));
 }
 drum(casework,iron,.987,.433,.168);drum(casework,steel,.93,.295,.154);
 // Zadní ložiskový štít se zapuštěným víkem a těsněním u hřídele.
 const endShield=group(generator);
 flange(endShield,iron,2.733,.451,.145,.096);
 flange(endShield,graphite,2.782,.403,.392,.009);
 flange(endShield,iron,2.781,.254,.104,.061);
 flange(endShield,steel,2.814,.196,.108,.012);
 flange(endShield,slate,2.814,.118,.098,.021);
 circle(6,.221,(y,z)=>bolt(endShield,2.821,axis+y,z,true));
 // Úhel magnetů i úhel siločar mají stejnou nulu jako v čelním řezu.
 const generatorRotor=group(shaft),generatorStator=group(generator);
 const pm=PmsmSection.geometry,pmScale=.351/pm.outer;
 drum(generatorRotor,lamination,1.876,pm.inner*pmScale,1.42,0);
// @endgallery
// @gallery pmMagnets
 for(const {a,color} of PmsmSection.magnets){
  const magnet=flange(generatorRotor,mat(parseInt(color.slice(1),16),.32,.37),1.876,
   pm.outer*pmScale-.003,pm.inner*pmScale,1.394,(a-pm.halfArc)*PI/180,pm.halfArc*PI/90);
  magnet.position.y=0;
 }
// @endgallery
 const flux=group(generatorRotor),ribbons=MeasurementFlux.ribbons(T,flux,pmScale);
 flux.visible=false;
 let lastReaction;
 function updateFlux(){
  flux.visible=transparency>.69&&generator.visible&&(rack.visible||pmView);
  if(!flux.visible){canvas.dataset.fluxLoops='0';return}
  flux.position.x=camera.position.x<1.876?1.361:2.391;
  ribbons.opacity(Math.min(.96,Math.max(0,(transparency-.69)*4.3)));
  const level=reaction(),key=level+'/'+pmView;
  if(lastReaction!==key){
   lastReaction=key;
   const loops=PmsmSection.trace(level,!pmView);
   ribbons.update(loops,pmView);flux.userData.count=loops.length;
  }
  canvas.dataset.fluxLoops=String(flux.userData.count);
 }
// @gallery pmCaps
 const indexPaint=enamel(0xf3da9c,.12,.43,.12);
 // Kontrolní proužek přes plášť a čela umožňuje sledovat otáčení i v řezu.
 box(generatorRotor,indexPaint,1.424,.005,.033,1.876,.351,0);
 for(const side of [-1,1]){
  const face=1.876+side*.721;
  drum(generatorRotor,iron,face,.353,.026,0);
  drum(generatorRotor,steel,face+side*.017,.158,.036,0);
  circle(6,.261,(y,z)=>{
   drum(generatorRotor,slate,face+side*.014,.032,.004,y,z,20);
   drum(generatorRotor,steel,face+side*.018,.021,.011,y,z,6);
  });
  box(generatorRotor,indexPaint,.005,.185,.035,face+side*.015,.259,0);
 }
// @endgallery
// @gallery pmEnd
 // Pastorek na volném konci hřídele je vidět v závěru záznamu stojanu.
 drum(generatorRotor,iron,2.857,.119,.052,0,0,6);
 drum(generatorRotor,steel,2.897,.084,.037,0);
 circle(20,.089,(y,z,a)=>{box(generatorRotor,steel,.036,.023,.013,2.897,y,z).rotation.x=a});
 box(generatorRotor,indexPaint,.006,.049,.015,2.918,.062,0);
 drum(shaft,steel,2.62,.092,.492,0);
 drum(shaft,iron,2.786,.105,.032,0);
 drum(shaft,steel,2.894,.034,.21,0);
// @endgallery
// @gallery pmStator
 // Profil jednoho zubu s půldrážkami po stranách. Natočení odpovídá řezu Pole.
 const statorBack=group(generator,1.876,axis),statorCut=group(generator,1.876,axis);
 const cutBands=[],backBands=[];
 function windStator(){
  const slotPitch=2*PI/pm.slots,halfStack=.515;
  const tooth=new T.Shape(),halfPitch=slotPitch/2;
  const outer=.489,foot=183*pmScale,neck=160*pmScale,bore=153*pmScale;
  const mouth=3*pmScale,width=10*pmScale;
  function flank(side,r,offset){
   const a=side*halfPitch;
   tooth.lineTo(r*Math.cos(a)+side*offset*Math.sin(a),r*Math.sin(a)-side*offset*Math.cos(a));
  }
  tooth.absarc(0,0,outer,-halfPitch,halfPitch,false);
  flank(1,foot,0);flank(1,foot,width);flank(1,neck,width);flank(1,neck,mouth);
  const toe=halfPitch-Math.asin(mouth/bore);
  tooth.absarc(0,0,bore,toe,-toe,true);
  flank(-1,neck,mouth);flank(-1,neck,width);flank(-1,foot,width);flank(-1,foot,0);tooth.closePath();
  const toothGeometry=new T.ExtrudeGeometry(tooth,{depth:2*halfStack,bevelEnabled:false,curveSegments:56});
  toothGeometry.translate(0,0,-halfStack);toothGeometry.rotateY(PI/2);
  const statorIron=mat(0x758588,.61,.35),cutEdge=mat(0x435252,.53,.45);
  for(let i=0;i<pm.slots;i++){
   const opening=i<pm.slots/3;
   const slice=group(opening?statorCut:statorBack);
   slice.rotation.x=i*slotPitch;
   add(slice,toothGeometry,statorIron);
   // Tenké tmavé vrstvy na čele a ve svazku plechů.
   for(const x of [-.497,-.33,-.165,0,.165,.33,.497]){
    const band=add(slice,toothGeometry,cutEdge,x);
    band.scale.set(.004,1.001,1.001);
    (opening?cutBands:backBands).push(band);
   }
  }
  // ORNL/TM-2005/183, obr. 3–4. Na jeden pól a fázi připadají dvě drážky.
  // Každá cívka vychází z vnitřní vrstvy a vrací se o pět drážek dál vnější vrstvou.
  const span=pm.coilSpan*slotPitch;
  const varnish=[mat(0xb34b1b,.38,.32),mat(0xd07132,.48,.28),mat(0xad461d,.44,.28)];
  const insulation=mat(0xe4c997,.03,.69),binding=mat(0xd9ba86,.02,.78);
  const local=group(generatorStator,1.876,axis);
  // Jeden tvar pro všechny drážky. Geometrie vodičů se sdílí i na telefonu.
  function repeat(geometry,material){
   const parts=new T.InstancedMesh(geometry,material,pm.slots);
   const rotation=new T.Matrix4();
   for(let i=0;i<pm.slots;i++)parts.setMatrixAt(i,rotation.makeRotationX((i+.5)*slotPitch));
   local.add(parts);
  }
  for(const s of [-1,1]){
   const paper=new T.BoxGeometry(1.075,.002,.055);
   paper.translate(0,s*.022,-.43);
   repeat(paper,insulation);
  }
  const wedge=new T.BoxGeometry(1.042,.042,.005);
  wedge.translate(0,0,-.404);repeat(wedge,insulation);
  const polar=(x,r,a)=>V(x,r*Math.sin(a),-r*Math.cos(a));
  for(let row=0;row<2;row++)for(let col=-2;col<=2;col++){
   const dr=(row-.5)*.009,offset=col*.008;
   const path=[];
   // Rovnoběžné vodiče se v čele stáčejí společně. Při přechodu mezi vrstvami
   // míjí stoupající větev každé cívky klesající větev sousední cívky.
   for(const side of [1,-1]){
    const inner=side>0,r0=(inner?.416:.444)+dr,a0=inner?0:span;
    for(const x of [-halfStack,0,halfStack-.025,halfStack])
     path.push(polar(side*x,r0,a0+side*offset/r0));
    for(let i=0;i<=32;i++){
     const t=i/32,w=2*t-1;
     const r=.43+dr+side*(.014*Math.tanh(6*w)+.013*Math.sin(PI*w));
     const rise=.172*(1-Math.sqrt(w*w+.024))+.058;
     const slope=-.344*w/Math.sqrt(w*w+.024)/(r*span);
     const shift=offset/Math.hypot(slope,1);
     const a=a0+side*(span*t+shift*slope/r);
     path.push(polar(side*(halfStack+rise-shift),r,a));
    }
   }
   const curve=new T.CatmullRomCurve3(path,true);
   repeat(new T.TubeGeometry(curve,196,.0038,6,true),varnish[(col+2+row)%3]);
  }
  // Motouz přes obě vrstvy u výstupu z drážky.
  for(const side of [-1,1]){
   const loop=[];
   circle(32,1,(u,v)=>loop.push(polar(side*(halfStack+.028),.43+.03*u,.061*v)));
   repeat(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),36,.0034,6,true),binding);
  }
 }
 windStator();
 for(const z of [-.224,.224]){
  for(const x of [1.476,1.901]){
   const y=axis+.78;
   bar(casework,iron,[x,y-.025,z],[x,y+.006,z],.036);
   bar(casework,black,[x,y+.006,z],[x,y+.01,z],.016,6);
  }
  bar(casework,steel,[2.15,axis+.758,z],[2.15,axis+.801,z],.032,6);
 }
// @endgallery
// @gallery balanceDial
 // Stejná čelní strana stupnice jako na stojanu, čitelná od spojky.
 // Oboustranná stupnice v N·m, dílek 0,02 a číslování po 0,2.
 // Z rovnováhy momentu tíhy M = m g l sin(φ) určíme rozteč a polohu ručky.
 const span=1.17,limit=1.8,divisions=90,angle=v=>Math.asin(Math.sin(1.055)*v/limit);
 const centerAngle=PI/2;
 flange(base,frame,scaleX,1.468,1.106,.094,centerAngle-span-.045,2*span+.09);
 // Trubky rámu se stýkají na pokos ve společném eliptickém řezu.
 // Příčky k oblouku stupnice mají na rámu sedlový svar.
 function scaleFrame(){
  const nodes=[[.23,-.878],[2.17,-.878],[2.68,0],[2.17,.878],[.23,.878]];
  const angles=nodes.slice(1).map(([y,z],i)=>Math.atan2(z-nodes[i][1],y-nodes[i][0]));
  const radius=.048,segments=48;
  function bead(points,size){
   const line=new T.CatmullRomCurve3(points,true);
   add(base,new T.TubeGeometry(line,segments*2,size,10,true),frame);
  }
  for(const [i,a] of angles.entries()){
   const [y,z]=nodes[i],[yy,zz]=nodes[i+1];
   const start=Math.tan((a-(angles[i-1]??a))/2),end=Math.tan((a-(angles[i+1]??a))/2);
   const length=Math.hypot(yy-y,zz-z);
   const geo=new T.CylinderGeometry(radius,radius,length,segments,1,true);
   const pos=geo.attributes.position,ring=[];
   for(let j=0;j<pos.count;j++){
    const top=pos.getY(j)>0;
    pos.setY(j,pos.getY(j)+pos.getZ(j)*(top?end:start));
    if(top&&j<segments)ring.push(V(pos.getX(j),pos.getY(j),pos.getZ(j)));
   }
   geo.rotateX(a);geo.translate(-2,(y+yy)/2,(z+zz)/2);
   add(base,geo,frame);
   if(i<angles.length-1){
    const origin=V(-2,(y+yy)/2,(z+zz)/2);
    bead(ring.map(v=>v.applyAxisAngle(V(1,0,0),a).add(origin)),.0045);
   }
  }
  for(let i=1;i<nodes.length-1;i++){
   const [y,z]=nodes[i],side=i===2?-1:1;
   bar(base,side<0?frame:steel,[-2,y,z],[side<0?-2.25:scaleX,y,z],.041,40);
   const seam=[],middle=(angles[i]+angles[i-1])/2;
   circle(segments,.041,(dy,dz)=>{
    const a=dy*Math.cos(middle)+dz*Math.sin(middle)>0?angles[i]:angles[i-1];
    const offset=dz*Math.cos(a)-dy*Math.sin(a);
    seam.push(V(-2+side*Math.sqrt(radius*radius-offset*offset),y+dy,z+dz));
   });
   bead(seam,.005);
  }
 }
 scaleFrame();
 for(const sign of [-1,1]){
  const z=sign*.878;
  bar(base,frame,[-2,.229,z],[-2,.295,z],.138);
  bar(base,steel,[-2,1.92,z],[scaleX,1.92,1.094*sign],.044);
 }
 const bitmap=document.createElement('canvas');bitmap.width=2048;bitmap.height=2048;
 const ctx=bitmap.getContext('2d');ctx.translate(1024,1024);ctx.scale(1024/1.46,1024/1.46);
 ctx.fillStyle='#f3ead2';ctx.fillRect(-1.5,-1.5,3,3);
 ctx.strokeStyle='#594d36';ctx.lineWidth=.004;
 for(const r of [1.143,1.204,1.415]){ctx.beginPath();ctx.arc(0,0,r,-PI/2-span-.01,-PI/2+span+.01);ctx.stroke()}
 ctx.lineCap='round';ctx.lineWidth=.055;
 const mirror=ctx.createLinearGradient(-1,0,1,0);
 for(const [t,color] of [[0,'#616762'],[.28,'#adb3a7'],[.53,'#646c69'],[.66,'#b7bbaa'],[1,'#646663']])mirror.addColorStop(t,color);
 ctx.strokeStyle=mirror;ctx.beginPath();ctx.arc(0,0,1.204,-PI/2-1.064,-PI/2+1.064);ctx.stroke();
 ctx.fillStyle='#272720';ctx.textAlign='center';ctx.textBaseline='middle';
 for(let i=-divisions;i<=divisions;i++){
  const major=i%10===0,value=i*limit/divisions;
  ctx.save();ctx.rotate(-angle(value));ctx.fillRect(-.003,-1.308,.006,major?.074:i%5===0?.059:.041);
  if(major){ctx.font='bold .065px Arial';ctx.fillText(Math.abs(value).toLocaleString('cs-CZ',{maximumFractionDigits:1}),0,-1.36)}
  ctx.restore();
 }
 ctx.font='bold .064px Arial';for(const a of [-1.122,1.122]){ctx.save();ctx.rotate(a);ctx.fillText('N·m',0,-1.27);ctx.restore()}
// @endgallery
 const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
// @gallery balanceScale
 const dial=new T.RingGeometry(1.127,1.45,180,1,centerAngle-span-.023,2*span+.046);
 add(base,dial,new T.MeshStandardMaterial({map,roughness:.58}),scaleX+.055,axis,0).rotation.y=PI/2;
 for(const a of [-1.15,-.67,0,.67,1.15])drum(base,brass,scaleX+.066,.018,.017,axis+1.431*Math.cos(a),1.431*Math.sin(a));
// @endgallery
// @gallery balancePointer
 // Reakční moment natáčí kostru, s ní radiální rameno, příčné táhlo a ručku.
 bar(motor,steel,[-.976,.535,0],[-.976,.65,0],.074);
 bar(motor,brass,[-.976,.61,0],[-.976,1.046,0],.027);
 bar(motor,steel,[-1.31,1.023,0],[-.936,1.023,0],.022);
 for(const x of [-1.289,-.976])bar(motor,brass,[x,.979,0],[x,1.061,0],.041,6);
 const hand=new T.Shape();hand.moveTo(-.029,1.008);hand.lineTo(.029,1.008);hand.lineTo(.018,1.168);hand.lineTo(0,1.311);hand.lineTo(-.018,1.168);hand.closePath();
 const needle=add(motor,new T.ExtrudeGeometry(hand,{depth:.012,bevelEnabled:false}),graphite,-1.293,0,0);
 needle.rotation.y=PI/2;
 drum(motor,steel,-1.267,.034,.023,1.033,0,32);
 box(motor,iron,.004,.005,.051,-1.254,1.033,0).rotation.x=.75;
 for(const z of [-.04,.04])bar(motor,steel,[-.975,.621,z],[-.975,.642,z],.014,6);
// @endgallery

 // Horní šestice je společná pro kotvu, buzení a tachodynamo.
 const sockets=new Map(),targets=[];
 function jack(id,x,y,z,color,front=false,parent=rack){
  const pos=post(parent,x,y,z,color,front);sockets.set(id,{pos,front});
  for(const part of parent.children.slice(-4)){part.userData.jack=id;targets.push(part)}
 }
 roundBox(base,frame,.95,.278,.944,-2.62,2.77,-.147);
 roundBox(base,bakelite,.99,.043,.984,-2.62,2.919,-.147);
 // Štítek za řadou zdířek. Každý symbol leží v ose příslušného páru.
 const legend=document.createElement('canvas');legend.width=960;legend.height=326;
 const ink=legend.getContext('2d');
 ink.fillStyle='#efe9dd';ink.fillRect(0,0,960,326);ink.lineWidth=8;
 ink.strokeStyle=ink.fillStyle='#242627';ink.font='bold 70px Arial';ink.textAlign='center';
 ink.save();ink.translate(0,81);ink.scale(1,.74);
 for(const [x,label] of [[160,'TD'],[800,'M']]){
  ink.beginPath();ink.ellipse(x,163,68,91,0,0,2*PI);ink.stroke();ink.fillText(label,x,188);
  for(const y of [49,256])ink.fillRect(x-25,y,50,21);
  ink.fillRect(x-4,9,8,42);ink.fillRect(x-4,276,8,42);
 }
 ink.beginPath();ink.moveTo(480,9);ink.lineTo(480,39);
 for(let i=0;i<4;i++)ink.arc(480,70+i*62,31,-PI/2,PI/2);
 ink.lineTo(480,318);ink.stroke();
 ink.restore();ink.font='bold 64px Arial';
 for(const [x,title] of [[160,'TD'],[480,'Buzení'],[800,'Kotva']])ink.fillText(title,x,65);
 for(const x of [44,916]){ink.beginPath();ink.arc(x,200,14,0,2*PI);ink.fill()}
 const markings=new T.CanvasTexture(legend);markings.colorSpace=T.SRGBColorSpace;markings.anisotropy=8;
 add(base,new T.PlaneGeometry(.921,.313),new T.MeshBasicMaterial({map:markings}),-2.618,2.943,-.436).rotation.x=-PI/2;
 const tails=[],insulation=[mat(0x136477),rim];
 for(const [i,pair] of [['T+','T-'],['F1','F2'],['A1','A2']].entries()){
  for(const [j,id] of pair.entries()){
   const x=-2.925+.307*i,z=j*.295-.152;
   jack(id,x,2.954,z,black,false,base);
   tag(base,x,2.945,z+.119,.19,.085,id,'#582f25','#fff4ce');
   if(i===0){
    const tz=j?.088:-.088;
    tube(base,insulation[j],[[x,2.641,z],[x,2.346,z],[-3.13,1.833,tz],[-3.052,1.518,tz]],.012);
   }else{
    const index=(i-1)*2+j;
    const angle=portAngle(index-2),y=.475*Math.cos(angle),endZ=.475*Math.sin(angle);
    tails.push({x,z,angle,wire:add(base,new T.BufferGeometry(),insulation[j])});
    const internal=[
     [[-1.42,.404,-.26],[-1.236,.427,-.223],[-1.077,.435,-.173]],
     [[-1.414,.385,-.273],[-1.309,0,-.441],[-1.226,-.34,-.305],[-1.078,-.435,-.173]],
     [[-1.573,.356,-.261],[-1.525,.258,-.202]],
     [[-1.574,.334,.298],[-1.56,0,.389],[-1.525,-.258,.202]]
    ];
    tube(field,insulation[j],[[-1.598,y,endZ],...internal[index]],.012);
   }
  }
 }
 // Vývody jsou nahoře pevné. Poslední část vstupuje v ose otvoru výkyvného štítu.
 function routeTails(){
  for(const {x,z,angle,wire} of tails){
   const a=angle+motor.rotation.x,y=axis+.475*Math.cos(a),endZ=.475*Math.sin(a);
   const path=new T.CatmullRomCurve3([V(x,2.641,z),V(x,2.342,z),V(x+.093,2.016,z),V(-2.056,y,endZ),V(-1.85,y,endZ),V(-1.72,y,endZ),V(-1.598,y,endZ)]);
   wire.geometry.dispose();wire.geometry=new T.TubeGeometry(path,42,.012,8,false);
  }
 }
 routeTails();
 roundBox(generator,cream,.46,1.048,.088,2.56,1.263,.822);
 for(const y of [.86,1.671]){
  bar(generator,steel,[2.56,y,.614],[2.56,y,.88],.026);
  bar(generator,iron,[2.56,y,.865],[2.56,y,.887],.043,6);
 }
 for(const [i,id] of ['U','V','W'].entries()){
  const y=1.57-.308*i;
  jack(id,2.56,y,.871,black,true,generator);
  tube(generator,insulation[1],[[2.433,axis+.41*Math.cos((i+2)*PI/6),.41*Math.sin((i+2)*PI/6)],[2.5,y,.616],[2.56,y,.815]],.014);
  const mark=group(generator,2.415,y,.869);mark.rotation.x=PI/2;
  tag(mark,0,0,0,.105,.147,id,'#e4d3b1','#222726');
 }
 // Přístrojové krabičky mají stejná víka, zdířky a čela jako na SM13.
 const meters=[];
 for(const [x,w,label,ids,face,range] of [
  [-2.84,1.06,'Voltmetr',['V+','V-'],'V',40],
  [.866,1.14,'Ampérmetr',['Ib+','Ib-'],'A',1],
  [2.41,1.83,'Zátěž',['R1','R2','R3']]
 ]){
  panel(x,w,label);
  if(range)meters.push([tag(rack,x,.508,3.015,w-.16,.426,face),range]);
  ids.forEach((id,j)=>{
   const px=x+(j-(ids.length-1)/2)*.516;
   jack(id,px,.51,2.515,ids.length===3?cablePaint[j]:j?black:red);
   if(ids.length===2)tag(rack,px+.13,.508,2.535,.09,.16,j?'−':'+');
   else tag(rack,px+.182,.508,2.515,.187,.134,id);
  });
 }
 // Stabilizovaný laboratorní zdroj kotvy s nastavením napětí a odečtem proudu.
 const supplyX=-1.604;
 casing(rack,1.304,.754,1.72,supplyX,2.944);
 tag(rack,supplyX,.781,3.575,1.18,.231,'Zdroj kotvy');
 for(const [j,id] of ['Ua+','Ua-'].entries()){
  const x=supplyX+(j?.382:-.382);
  jack(id,x,.786,2.305,j?black:red);
  tag(rack,x+(j?-.17:.17),.781,2.305,.144,.186,j?'−':'+','#e1e6e2',j?'#213447':'#b42d1a');
 }
 const lcd=document.createElement('canvas');lcd.width=512;lcd.height=372;
 const digits=lcd.getContext('2d'),screen=new T.CanvasTexture(lcd);
 screen.colorSpace=T.SRGBColorSpace;screen.anisotropy=8;
 roundBox(rack,graphite,.711,.05,.535,-1.854,.797,2.861,.011);
 const display=add(rack,new T.PlaneGeometry(.654,.475),new T.MeshBasicMaterial({map:screen,toneMapped:false}),-1.854,.824,2.861);
 display.rotation.x=-PI/2;display.castShadow=false;
 function showSupply(sample){
  digits.fillStyle='#092c32';digits.fillRect(0,0,512,372);
  digits.font='bold 104px Consolas, monospace';digits.textAlign='right';
  digits.fillStyle=sample?'#b9ffd7':'#648e88';
  digits.fillText(sample?sample.ua.toFixed(1).replace('.',',')+' V':'— V',487,140);
  digits.fillText(sample?sample.i.toFixed(3).replace('.',',')+' A':'— A',487,321);
  screen.needsUpdate=true;
 }
 const cv=mat(0x13443c);
 bar(rack,cv,[-2.089,.779,3.291],[-2.089,.803,3.291],.039);
 tag(rack,-1.926,.781,3.291,.195,.154,'CV');
 tag(rack,-1.268,.781,3.291,.402,.163,'Uₐ');
 const knob=group(rack,-1.265,.781,2.86);
 for(let i=-6;i<=6;i++){
  const tick=group(knob);tick.rotation.y=-i*PI/8;
  box(tick,rim,i%3?.009:.017,.007,i%3?.033:.065,0,.005,-.218);
 }
 bar(knob,steel,[0,0,0],[0,.042,0],.166,48);
 const voltageKnob=bar(knob,graphite,[0,.041,0],[0,.174,0],.143,36);
 circle(28,.143,(x,z)=>bar(knob,black,[x,.055,z],[x,.157,z],.007,6));
 const indexMark=group(knob);
 box(indexMark,cream,.019,.009,.112,0,.175,-.082);
 for(let i=0;i<10;i++)roundBox(rack,slate,.064,.043,.009,-2.106+i*.112,.468,3.805,.004);
 // Společný mechanický jezdec tří reostatů. Směr shodný s posuvníkem v panelu.
 const railX=2.41,travel=1.38,railZ=3.128;
 roundBox(rack,steel,1.65,.041,.197,railX,.528,railZ,.009);
 roundBox(rack,slate,1.53,.031,.087,railX,.547,railZ,.007);
 for(let i=0;i<=10;i++){
  const x=railX+travel*(i/10-.5);
  box(rack,black,.014,.009,i%5?.064:.115,x,.51,2.936);
  if(i%5===0)tag(rack,x,.509,2.789,.289,.144,i===5?'50 %':String(i*10));
 }
 const handle=group(rack,railX,.562,railZ);
 roundBox(handle,iron,.205,.05,.255,0,.022,0,.011);
 roundBox(handle,red,.163,.125,.279,0,.098,0,.022);
 box(handle,cream,.018,.006,.224,0,.162,0);
 for(const x of [-.045,.045])box(handle,black,.009,.005,.187,x,.162,0);
 // Zdroj buzení sedí na předsazené desce přišroubované k přednímu nosníku lože.
 // Souřadnice jsou společné se svorkovnicí, aby zástrčky zůstaly v osách zdířek.
 const fieldBox=group(base),bx=.21,faceZ=2.026;
 roundBox(fieldBox,iron,1.31,.064,1.452,bx,.267,1.398,.012);
 for(const x of [-.203,.45])nut(fieldBox,x,.299,.774);
 for(const x of [-.362,.782]){
  roundBox(fieldBox,iron,.048,.118,1.08,x,.178,1.512,.007);
  roundBox(fieldBox,steel,.052,.044,1.139,x,.311,1.527,.006);
  for(const z of [.948,2.053])bar(fieldBox,iron,[x,.331,z],[x,.361,z],.032,6);
 }
 roundBox(fieldBox,bakelite,1.084,.794,1.134,bx,.696,faceZ-.567,.013);
 roundBox(fieldBox,steel,1.127,.039,1.165,bx,1.11,faceZ-.567,.012);
 for(const [x,z] of [[bx,1.455],[bx-.038,.934],[bx+.038,.934],[bx+.283,1.226]]){
  bar(fieldBox,iron,[x,1.128,z],[x,1.136,z],.022,20);
  box(fieldBox,slate,.028,.002,.006,x,1.136,z);
 }
 tag(fieldBox,bx,1.132,1.803,.795,.216,'Buzení');
 roundBox(fieldBox,cream,.862,.18,.012,bx,.399,faceZ,.005);
 const knobX=bx-.188;
 bar(fieldBox,steel,[knobX,.893,faceZ],[knobX,.893,faceZ+.054],.106,6);
 bar(fieldBox,iron,[knobX,.893,faceZ+.05],[knobX,.893,faceZ+.098],.067,32);
 const fieldKnob=bar(fieldBox,red,[knobX,.893,faceZ+.091],[knobX,.893,faceZ+.23],.093,32);
 const fieldMark=group(fieldBox,knobX,.893,faceZ+.231);
 box(fieldMark,cream,.014,.078,.008,0,.04,0);
 circle(22,.093,(x,y)=>bar(fieldMark,red,[x,y,-.133],[x,y,-.009],.006,6));
 for(const plus of [false,true]){
  const x=bx+(plus?.24:-.24);
  jack(plus?'Ub+':'Ub-',x,.587,faceZ+.004,plus?red:blue,true,fieldBox);
  box(fieldBox,slate,.102,.016,.009,x,.4,faceZ+.009);
  if(plus)box(fieldBox,slate,.016,.102,.009,x,.4,faceZ+.009);
 }
 const installed=new Map(),warning=mat(0xe19718),palette=[red,black,red,red,black,...cablePaint,red,black];
 function route(edges){
  const active=new Set(edges.map(dcWireIndex.key));
  for(const [key,parts] of installed)if(!active.has(key)){
   for(const part of parts){leads.remove(part);part.geometry.dispose()}
   installed.delete(key);
  }
  for(const edge of edges){
   const key=dcWireIndex.key(edge),index=dcWireIndex.index(edge);
   if(installed.has(key))continue;
   const [start,end]=dcWireIndex.route(edge)?.edge??edge,a=sockets.get(start),b=sockets.get(end);
   if(!a||!b)continue;
   const [x,y,z]=a.pos,[u,v,w]=b.pos;
   let via=[[x,y+.42,z+.25],[u,v+.42,w+.25]];
   if(index>=5&&index<=7){
    const j=index-5;
    via=[[x,y,z+.41],[x+(j-1)*.52,y+.045,1.602],[u,.919,2.167],[u,.841,2.41]];
   }else if(index===0||index===1){
    const lane=index?-1.773:-2.071;
    via=[[x,y+.364,z-.064],[lane,1.293,1.83],[lane,2.284,1.154],[lane,3.201,.71],[u,3.346,w+.042]];
   }else if(index===2){
    // Vývod zdroje jde na vstup ampérmetru buzení.
    via=[[x,y,z+.245],[x+.035,.72,z+.408],[u-.038,.872,w+.02],[u,.805,w]];
   }else if(index===4){
    // Vratný vodič buzení obchází skříňku zleva a vstupuje zepředu.
    via=[[x,3.36,z+.086],[-2.542,3.22,.755],[-2.537,2.29,1.237],
     [-2.293,1.245,1.655],[-1.149,.736,1.878],[-.58,.563,2.186],[u-.163,.531,w+.337],[u,v,w+.25]];
   }else if(index>=8||index===3){
    const reverse=y<v,top=reverse?b.pos:a.pos,low=reverse?a.pos:b.pos;
    const lane=index>=8?-3.41-(index-8)*.16:-2.345;
    via=[[top[0],3.36,top[2]+.086],[lane,3.22,.755],[lane,2.29,1.237],[lane,1.185,1.58]];
    if(index===3)via.push([-.54,1.285,1.324],[.563,1.245,1.296],[1.026,1.123,1.695]);
    else via.push([(low[0]+lane)/2,1.168,1.912]);
    via.push([low[0],.906,2.209],[low[0],.823,2.43]);
    if(reverse)via.reverse();
   }
   installed.set(key,cable(a.pos,b.pos,edge.includes('Ub+')?red:edge.includes('Ub-')?black:palette[index]??warning,via,a.front,b.front,.027));
  }
  canvas.dataset.cables=String(installed.size);queue();
 }
 const fieldSection=document.getElementById('rotorSection'),grip=document.getElementById('gripSection');
 let cut=false,pmView=false,paintSection,held=false,drag;
 const drive=()=>Math.max(-1,Math.min(1,(point?.brake??0)/1.6));
 const reaction=()=>Math.round(-drive()*20)/50;
 function hold(value){
  held=value;
  grip.setAttribute('aria-pressed',String(held));
  grip.textContent=held?'Uvolnit obraz':'Přidržet obraz';queue();
 }
 grip.onclick=()=>hold(!held);
 function polar(e){
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(fieldSection.getScreenCTM().inverse());
  return Math.hypot(x,y)>15?Math.atan2(-y,x):null;
 }
 fieldSection.onpointerdown=e=>{
  const a=polar(e);
  if(e.button!==0||drag||a===null)return;
  drag={id:e.pointerId,a,angle:shaft.rotation.x};
  fieldSection.setPointerCapture(e.pointerId);
 };
 fieldSection.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const a=polar(e);if(a===null)return;
  shaft.rotation.x=drag.angle+a-drag.a;queue();
 };
 fieldSection.onpointerup=fieldSection.onpointercancel=fieldSection.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId){drag=null;queue()}
 };
 let dynamic=false,camera=perspective,az,el,d,radius,request=0,last=null,point=null,frontView=false;
 const center=V(),pointers=new Map();
 function queue(){if(!request)request=requestAnimationFrame(render)}
 function render(now){
  request=0;
  const surface=cut?fieldSection:canvas,w=surface.clientWidth,h=surface.clientHeight;if(!w||!h)return;
  const dt=Math.min(.09,(now-(last??now))/1000);
  // Při přidržení stojí pouze obrázek, odečty měření běží dál.
  if(point&&!(cut&&(held||drag))){
   const step=dt*point.n*PI/180;
   shaft.rotation.x+=cut||pmView?Math.max(-.26,Math.min(.26,step/10)):step;
  }
  armature.rotation.x=shaft.rotation.x;
  if(point&&last&&now-last>100&&!frontView&&!cut)dynamic=true;
  last=now;
  if(cut){
   paintSection??=PmsmSection.mount(fieldSection);
   paintSection(shaft.rotation.x,drive(),reaction());
   if(point?.n&&!held&&!drag)queue();
   return;
  }
  const budget=dynamic&&!frontView?Math.min(pixelBudget,1700000):pixelBudget;
  const pr=Math.min(3.25,Math.max(dynamic&&!frontView?1.7:2.75,devicePixelRatio||1),Math.sqrt(budget/(w*h)),maxSide/Math.max(w,h));
  if(canvas.width!==Math.floor(w*pr)||canvas.height!==Math.floor(h*pr))gl.setDrawingBufferSize(w,h,pr);
  const aspect=w/h;camera=frontView?orthographic:perspective;
  if(frontView){
   camera.top=.32*d*Math.max(1,1/aspect);camera.bottom=-camera.top;
   camera.right=.32*d*Math.max(1,aspect);camera.left=-camera.right;
   radius=6;
  }else{camera.aspect=aspect;radius=d*Math.max(1.168,1.39/aspect)}
  camera.updateProjectionMatrix();
  camera.position.copy(center).add(V(radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)));
  camera.lookAt(center);
  updateFlux();
  vibration.render(now,frontView,.26);
  const goal=-(point?.angle??0);
  if(motor.rotation.x!==goal){motor.rotation.x=goal;routeTails()}
  commutation();
  gl.render(scene,camera);
  if(point?.n&&(!frontView||armature.visible))queue();
 }
 function view(id){
  cut=id==='showField';pmView=id==='pm3';drag=null;hold(false);
  if(cut)return;
  const all=id==='home3';frontView=id==='front3';
  rack.visible=leads.visible=all;generator.visible=shaft.visible=!frontView;
  fieldBox.visible=!frontView;
  if(all){az=.326;el=.65;d=10.53;center.set(-.055,1.061,1.277)}
  else if(pmView){az=2.16;el=.29;d=2.82;center.set(1.94,axis,0)}
  else if(id==='rotor3'){az=PI-.35;el=.82;d=2.49;center.set(-.99,axis+.045,0)}
  else if(frontView){az=PI/2;el=0;d=5.17;center.set(scaleX,1.478,0)}
  else{az=1.033;el=.461;d=5.01;center.set(-1.06,1.621,0)}
  queue();
 }
 // Každá vrstva má vlastní materiály, aby zprůhlednění nezasáhlo lože ani ručku.
 function layer(parent){
  const materials=new Map();
  parent.traverse(o=>{
   if(!o.isMesh)return;
   if(!materials.has(o.material))materials.set(o.material,o.material.clone());
   o.material=materials.get(o.material);
  });
  return opacity=>{
   parent.visible=opacity>0;
   for(const m of materials.values()){
    if(m.transparent!==(opacity<1)){m.transparent=opacity<1;m.needsUpdate=true}
    m.depthWrite=!m.transparent;m.opacity=opacity;
   }
   parent.traverse(o=>{if(o.isMesh)o.castShadow=opacity===1});
  };
 }
 const backIron=layer(statorBack),cutIron=layer(statorCut);
 const shell=layer(casework),endCover=layer(endShield),motorCover=layer(housing),bearings=layer(supports),plates=layer(core),statorCoils=layer(generatorStator);
 function shield(value){
  const t=value/100;
  transparency=t;
  motorCover(1-t);
  shell((1-t)**2);
  endCover(Math.max(0,1-2*t));
  // V průhledném svazku by čela jednotlivých plechů zakryla vodiče za nimi.
  const cutOpacity=Math.min(1,Math.max(0,(.72-t)/.16)),backOpacity=Math.min(1,.12+(1-t)*5.5);
  cutIron(cutOpacity);backIron(backOpacity);
  for(const band of cutBands)band.visible=cutOpacity===1;
  for(const band of backBands)band.visible=backOpacity===1;
  statorCoils(t===0?0:Math.min(1,.14+(1-t)*4.6));
  bearings(Math.min(1,3*(1-t)));
  plates(Math.min(1,1-4*(t-.8)));
  armature.visible=field.visible=t>0;
  queue();
 }

 // Bod na dráze hledáme ve světových souřadnicích i při natočené kameře.
 function pointerRay(e){
  const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
  return ray;
 }
 function railPosition(e,grab=false){
  const ray=pointerRay(e).ray,p=V();
  const dist=ray.distanceSqToSegment(V(railX-travel/2,.646,railZ),V(railX+travel/2,.646,railZ),null,p);
  if(grab&&dist>.19**2)return null;
  return 100*((p.x-railX)/travel+.5);
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  if(!pointers.size&&fieldBox.visible&&!e.shiftKey){
   const hit=pointerRay(e).intersectObjects(rack.visible?[voltageKnob,fieldKnob]:[fieldKnob])[0];
   if(hit){
    const dial=hit.object===voltageKnob?'ua':'ib';
    pointers.set(e.pointerId,{dial,x:e.clientX,y:e.clientY,start:loadControl.position(dial),moved:true});
    canvas.setPointerCapture(e.pointerId);return;
   }
  }
  if(!pointers.size&&rack.visible&&!e.shiftKey&&loadControl.enabled()){
   const pos=railPosition(e,true);
   if(pos!==null){
    const current=100*((handle.position.x-railX)/travel+.5);
    const offset=Math.abs(pos-current)<8?current-pos:0;
    pointers.set(e.pointerId,{offset,moved:true});
    canvas.setPointerCapture(e.pointerId);
    if(!offset)loadControl.set(pos);
    return;
   }
  }
  if([...pointers.values()].some(p=>p.dial||p.offset!==undefined))return;
  for(const p of pointers.values())p.moved=true;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:pointers.size>0});
  canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
  const before=pointers.get(e.pointerId);if(!before)return;
  if(before.dial){
   loadControl.turn(before.dial,before.start+(e.clientX-before.x+before.y-e.clientY)/160);
   return;
  }
  if(before.offset!==undefined){
   if(loadControl.enabled())loadControl.set(railPosition(e)+before.offset);
   return;
  }
  const dx=e.clientX-before.x,dy=e.clientY-before.y;
  if(!before.moved&&Math.hypot(dx,dy)<4)return;
  if(e.shiftKey||pointers.size===2){
   const unit=2*(frontView?camera.top:radius*Math.tan(camera.fov*Math.PI/360))/(canvas.clientHeight*pointers.size);
   center.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),-dx*unit);
   center.addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*unit);
  }else{
   az-=dx*.009;el=Math.max(frontView?-.95:0,Math.min(1.48,el+dy*.009));
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:true});queue();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onpointerup=e=>{
  const before=pointers.get(e.pointerId);pointers.delete(e.pointerId);
  if(!before||before.moved||!rack.visible)return;
  const hit=pointerRay(e).intersectObjects(targets)[0];if(hit)pick(hit.object.userData.jack);
 };
 function zoom(f){d=Math.max(1.3,Math.min(25,d*f));queue()}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.9)};
 const observer=new ResizeObserver(queue);observer.observe(canvas);observer.observe(fieldSection);view('home3');
 window.addEventListener('pagehide',()=>{
  observer.disconnect();cancelAnimationFrame(request);environment.dispose();mapGrain.dispose();
  spot.dispose();for(const flash of flashes)flash.halo.material.dispose();
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  gl.dispose();
 },{once:true});
 return {route,zoom,view,shield,update(value,load){
  if(!value)dynamic=false;
  point=value;
  showSupply(point?.off?null:point);cv.emissive.setHex(point&&!point.off&&!point.limited?0x17ed8b:0);
  vibration.set(point?.n?point.i:0);
  indexMark.rotation.y=(.5-loadControl.position('ua'))*1.5*PI;
  fieldMark.rotation.z=(.5-loadControl.position('ib'))*1.5*PI;
  handle.position.x=railX+travel*(load/100-.5);
  for(const [draw,scale] of meters)draw({value:scale===1?(point?.ib??0):point?.tach??0,scale:scale===1?1:DcEfficiency.tachRange(point?.tach??0),signed:true});
  queue();
 }};
}
