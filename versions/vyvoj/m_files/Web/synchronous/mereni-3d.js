/* Parametrická sestava: laboratorní soustrojí, ne CAD konkrétního výrobce. */
'use strict';
function mountGenerator(canvas){
 const {T,gl,pixelBudget,maxSide,scene,perspective,orthographic,environment,mat,add,box,cyl,bolt,tube,V,enamel,steel,black,red,rack,leads,housing,face,rim,roundBox,casing,cablePaint,tag,post,panel,cable}=measurementStudio(canvas);
 let camera=perspective;
// @gallery smSetup
 const cast=enamel(0x858277,.34,.26,.6),cream=enamel(0xd5cfb6,.18,.29,.48),shaft=new T.Group();
 const assembly=new T.Group();
 assembly.name="Soustrojí";scene.add(assembly);assembly.add(shaft);
 shaft.position.y=1;
 for(const z of [-.54,.54])box(scene,steel,6.6,.1,.19,0,.05,z);
 // Každý pól nese cívku s rovnými boky ve směru hřídele a zaoblenými čely.
 function group(parent){const part=new T.Group();parent.add(part);return part}
 const shell=cast.clone(),covers=[],core=new T.Group();
 core.position.x=.77;shaft.add(core);core.visible=false;
 const copper=mat(0xc6672e,.55,.3),insulation=mat(0x482d20,.2,.55),iron=mat(0x64737e,.56,.27);
// @endgallery
 const {geometry, N, R}=window.GeneratorFields,scale=.86/211;
// @gallery smPoles
 const rotorPack=group(core);
 cyl(rotorPack,iron,geometry.hub*scale,geometry.hub*scale,1.66,0,0,0);
 const outline=new T.Shape(SixPoleSection.profile.map(([x,y])=>new T.Vector2(x*scale,y*scale)));
 const shoe=new T.ExtrudeGeometry(outline,{depth:1.55,bevelEnabled:false});
 shoe.rotateY(Math.PI/2);shoe.translate(-.775,0,0);
 const pole=new T.Group(),shoeParts=new T.Group();
 const poleSteel=mat(0x86939b,.69,.32);
 add(shoeParts,shoe,poleSteel);
 // Zapuštěné hlavy šroubů ve středu pólového nástavce.
 for(const x of [-.54,0,.54]){
  const recess=add(shoeParts,new T.CylinderGeometry(.035,.035,.005,24),black,x,0,-.598);
  const head=add(shoeParts,new T.CylinderGeometry(.029,.029,.006,24),steel,x,0,-.599);
  recess.rotation.x=head.rotation.x=Math.PI/2;
  box(shoeParts,black,.038,.006,.003,x,0,-.602).rotation.z=.76;
 }
 function rounded(path,x,y,r){
  path.moveTo(x-r,y);path.lineTo(-x+r,y);path.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);
  path.lineTo(-x,-y+r);path.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);
  path.lineTo(x-r,-y);path.absarc(x-r,-y+r,r,1.5*Math.PI,2*Math.PI);
  path.lineTo(x,y-r);path.absarc(x-r,y-r,r,0,Math.PI/2);
  return path;
 }
 const coil=geometry.coil,depth=(coil.outer-coil.inner)*scale,pitch=depth/9;
 function loop(offset,width,height,bevel){
  const inner=coil.side*scale+offset,outer=inner+width;
  const path=rounded(new T.Shape(),.765+outer-.06,outer,outer-.06);
  path.holes.push(rounded(new T.Path(),.765+inner-.06,inner,inner-.06));
  return new T.ExtrudeGeometry(path,{depth:height,curveSegments:5,bevelEnabled:bevel>0,
   bevelSegments:2,bevelSize:bevel,bevelThickness:bevel});
 }
 // Izolační vložka leží jen mezi jádrem pólu a vnitřní hranou závitů.
 const former=loop(-.0065,.004,depth-.002,0);
 add(pole,former,insulation,0,0,-coil.outer*scale+.001);
 const winding=loop(0,coil.width*scale,pitch-.005,.002);
 for(let j=0;j<9;j++)add(pole,winding,copper,0,0,-coil.outer*scale+j*pitch+.0025);
 for(let j=0;j<6;j++){
  const part=pole.clone(),steelPart=shoeParts.clone();
  part.rotation.x=steelPart.rotation.x=j*Math.PI/3;
  core.add(part);rotorPack.add(steelPart);
 }
// @endgallery
 // Ve 3D leží siločáry v příčné rovině u bližšího čela. Souřadnice
 // z řešiče (u,v) odpovídají bodům (x,v,-u) vůči ose hřídele.
 const flux=new T.Group(),values=new Float32Array(N*N);
 core.add(flux);flux.visible=false;
 const ribbons=MeasurementFlux.ribbons(T,flux,scale);
 let fluxKey,wave=1;
 function updateFlux(angle){
  ribbons.opacity(Math.abs(wave));
  const direction=wave<0?-1:1;
  const key=Math.round(angle*1800/Math.PI)+'/'+direction;
  if(!flux.visible||key===fluxKey)return;
  fluxKey=key;
  const loops=SixPoleSection.trace(angle,values,!focused&&!frontView,direction);
  ribbons.update(loops,frontView||focused);
  canvas.dataset.fluxLoops=String(loops.length);
 }
// @gallery smStator
 // Podélný řez. Osa x směřuje od pohonu přes alternátor k budiči.
 const fixed=new T.Group(),moving=new T.Group();
 assembly.add(fixed);fixed.position.y=1;shaft.add(moving);
 const brass=mat(0xc38531,.68,.26),carbon=mat(0x232528,.13,.48),varnish=mat(0x91341b,.36,.33);
 const cutSteel=mat(0x95a3a6,.61,.3),paper=mat(0xc5ac78,.13,.46),slate=mat(0x343e43,.5,.36);
 const PI=Math.PI,radial=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
 function sector(g,m,x0,x1,inner,outer,a=2.8,b=6.42){
  const ring=new T.Shape();
  ring.absarc(0,0,outer,a+PI/2,b+PI/2,false);
  ring.absarc(0,0,inner,b+PI/2,a+PI/2,true);ring.closePath();
  const body=new T.ExtrudeGeometry(ring,{depth:x1-x0,curveSegments:56,bevelEnabled:false});
  body.rotateY(PI/2);return add(g,body,m,x0);
 }
 function band(g,m,x,r,w){return cyl(g,m,r,r,w,x,0,0,80)}
 function torus(g,m,x,r,b){return add(g,new T.TorusGeometry(r,b,9,80),m,x).rotation.y=PI/2}
 function lead(g,m,points,r,n=28){
  const curve=new T.CatmullRomCurve3(points.map(q=>V(...q)));
  return add(g,new T.TubeGeometry(curve,n,r,7,false),m);
 }
 const rearCase=group(fixed),statorPack=group(fixed),brushGear=group(fixed);
 // Část pláště za rovinou řezu, obrobené příruby a štíty.
 for(const [a,b,r] of [[-.278,1.818,.857],[1.86,3.04,.556]]){
  sector(rearCase,cast,a,b,r-.037,r);
  for(const x of [a,b]){
   sector(rearCase,cast,x-.033,x+.033,r-.07,r+.024);
   sector(rearCase,cutSteel,x-.021,x+.021,r-.092,r-.065);
   for(let j=0;j<5;j++){
    const t=PI+j*PI/5;
    const o=add(rearCase,new T.CylinderGeometry(.026,.026,.092,6),steel,...radial(x,r-.036,t));
    o.rotation.z=PI/2;
   }
  }
 }
 sector(rearCase,cast,-.363,-.306,.212,.804);
 sector(rearCase,cast,1.804,1.873,.38,.803);
 sector(rearCase,cast,3.047,3.098,.144,.51);
 // Paket plechů, drážky a čela rozloženého statorového vinutí.
 const bore=153*scale,slotPitch=2*PI/36;
 sector(statorPack,slate,-.009,1.549,.738,.811,2.808,6.412);
 for(let j=0;j<25;j++)sector(statorPack,iron,-.004+j*.062,.055+j*.062,.742,.815);
 for(let j=16;j<36;j++){
  const a=j*slotPitch;
  sector(statorPack,cutSteel,-.004,1.544,bore,.74,Math.max(2.8,a-.047),a+.047);
  const mid=a+.5*slotPitch;
  box(statorPack,paper,1.556,.082,.046,...radial(.77,.69,mid)).rotation.x=mid;
 }
 const turnMat=mat(0xffffff,.42,.3);turnMat.vertexColors=true;
 const coilParams={slots:36,poles:6,offset:.5,half:.791,reach:.19,inner:.666,outer:.711,size:.014};
 const backCoils=add(fixed,measurementWinding(T,{...coilParams,cut:[2.8,6.42]}),turnMat,.77);
 backCoils.name='Dvouvrstvé statorové vinutí';
 // Přední část koše doplníme po odkrytí plechů, aby v řezu zůstal vidět rotor.
 const frontCoils=add(fixed,measurementWinding(T,{...coilParams,cut:[6.42-2*PI,2.8]}),turnMat,.77);
 frontCoils.visible=false;
// @endgallery
// @gallery smFan
 // Na hnací straně je radiální ventilátor a ložisko.
 band(moving,iron,-.271,.55,.027);band(moving,steel,-.216,.178,.134);
 const vane=new T.Shape();
 vane.moveTo(-.17,.179);vane.lineTo(-.27,.23);vane.lineTo(-.27,.51);
 vane.quadraticCurveTo(-.247,.567,-.171,.568);vane.closePath();
 const fanBlade=new T.ExtrudeGeometry(vane,{depth:.014,bevelSegments:2,bevelSize:.003,bevelThickness:.003});
 for(let j=0;j<12;j++)add(moving,fanBlade,cutSteel).rotation.x=j*PI/6;
// @endgallery
// @gallery smBearings
 const bearingTracks=[];
 function bearing(x,r){
  band(moving,steel,x,r+.016,.092);
  sector(fixed,iron,x-.046,x+.046,r+.072,r+.1,0,PI*2);
  const track=new T.Group();fixed.add(track);
  bearingTracks.push({track,ratio:.5*(1-.027/(r+.044))});
  const ball=new T.SphereGeometry(.027,16,10);
  for(let j=0;j<14;j++)add(track,ball,steel,...radial(x,r+.044,j*PI/7));
  torus(fixed,brass,x+.014,r+.044,.004);
 }
 bearing(-.378,.135);bearing(2.072,.098);bearing(3.075,.083);
 // Hladké kroužky jsou na rotoru. Držáky a uhlíky stojí.
 const clamps=group(moving);
 // Přítlačné kruhy drží čela pólů a ponechávají prostor pro přívody buzení.
 for(const x of [-.097,1.637]){
  sector(clamps,cutSteel,x-.014,x+.014,.245,.35,0,2*PI);
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   const o=add(clamps,new T.CylinderGeometry(.022,.022,.048,6),steel,...radial(x,.299,a));
   o.rotation.z=PI/2;
  }
 }
// @endgallery
// @gallery smExcitation
 band(moving,insulation,1.841,.19,.348);
 function brush(x,r,sign,w,deck){
  const holder=new T.Group();brushGear.add(holder);holder.position.x=x;
  if(sign<0)holder.rotation.x=PI;
  roundBox(holder,carbon,w,.091,.069,0,r+.045,0,.004);
  roundBox(holder,brass,w+.022,.066,.094,0,r+.113,0,.006);
  roundBox(holder,slate,w+.014,.021,.142,0,r+.157,-.025,.004);
  bolt(holder,0,r+.178,-.068);
  lead(holder,copper,[[0,r+.09,.037],[0,r+.153,.089],[.034,r+.207,.046],[.034,r+.22,-.049]],.009);
  roundBox(holder,brass,.036,.065,.038,.034,r+.196,-.05,.004);
  box(holder,iron,.033,deck-r-.15,.032,0,(deck+r+.15)/2,-.083);
 }
 for(let j=0;j<2;j++){
  const x=1.754+.17*j;
  band(moving,brass,x,.24,.122).name='Sběrací kroužek';
  for(const s of [-1,1])torus(moving,copper,x+.054*s,.239,.005);
  brush(x,.24,1,.08,.51);
  const a=j*PI+.17;
  lead(moving,insulation,[radial(1.639,.378,a),radial(1.677,.303,a),radial(1.671,.22,a),radial(1.689,.185,a)],.014);

 }
 roundBox(brushGear,iron,.41,.035,.075,1.84,.5,-.083,.006);
// @endgallery
// @gallery smExciter
 // Stejnosměrný budič. Dvě pevné cívky, drážkovaná kotva a lamely.
 const armature=new T.Group();moving.add(armature);armature.position.x=2.066;
 armature.scale.set(-.614,.86,.86);
 const exciterPack=group(armature);
 measurementArmature({T,armature,core:exciterPack,slate,brass,iron,mat,add,cyl,V});
 band(moving,steel,2.524,.096,1.068);
 band(moving,steel,3.079,.083,.162);
 const exciterPoles=group(fixed);
 const green=mat(0x32594a,.31,.29);
 for(const sign of [-1,1]){
  const pole=group(exciterPoles);pole.position.x=2.515;
  if(sign<0)pole.rotation.x=PI;
  roundBox(pole,iron,.417,.218,.173,0,.415,0,.008);
  sector(pole,cutSteel,-.222,.222,.284,.326,-.605,.605);
  for(let j=0;j<9;j++){
   const s=rounded(new T.Shape(),.259,.158,.062);
   s.holes.push(rounded(new T.Path(),.217,.1,.036));
   const g=new T.ExtrudeGeometry(s,{depth:.012,curveSegments:6,bevelThickness:.002,bevelSize:.002,bevelSegments:2});
   g.rotateX(-PI/2);add(pole,g,j%3===0?green:insulation,0,.337+j*.018,0);
  }
  brush(2.931,.154,sign,.091,.466);
  // Od obou uhlíků komutátoru po zadní straně budiče k držákům kroužků.
  const x=sign>0?1.788:1.958;
  const route=[[2.965,sign*.374,-.049],[2.978,sign*.407,-.196],[2.945,sign*.313,-.349],
   [2.83,sign*.253,-.41],[2.38,sign*.253,-.41],[2.185,sign*.253,-.41]];
  if(sign<0)route.push([2.115,-.153,-.451],[2.092,0,-.478],[2.072,.166,-.441]);
  route.push([2.042,.303,-.348],[x+.045,.403,-.233],[x,.446,-.141],[x,.46,-.049]);
  lead(brushGear,sign>0?red:black,route,.012,54);
 }
 const trim=[],surface=new Map(),terminalCases=[],feet=[];
// @endgallery
 let sectionView=false,opening=0,isolatedRotor=false;
 const rear=measurementLayer(rearCase),statorIron=measurementLayer(statorPack);
 const backCopper=measurementLayer(backCoils),frontCopper=measurementLayer(frontCoils);
 const exciter=measurementLayer(exciterPoles),brushes=measurementLayer(brushGear);
 const rotorIron=measurementLayer(rotorPack,clamps,exciterPack);
 function reveal(){
  const open=core.visible&&(!focused||sectionView);
  fixed.visible=moving.visible=open;
  for(const part of trim)part.visible=(!focused||sectionView)&&shell.opacity>0;
  for(const part of terminalCases)part.visible=!focused;
  for(const part of feet)part.visible=(sectionView||!focused)&&opening<134;
  for(const part of covers)part.visible=shell.opacity>0;
 }
 function shield(value,field){
  const showField=field&&value>0&&!sectionView;
  const rotorOnly=focused&&!sectionView;
  if(opening===value&&flux.visible===showField&&rotorOnly===isolatedRotor)return;
  opening=value;isolatedRotor=rotorOnly;
  const fade=(a,b)=>Math.max(0,Math.min(1,(b-value)/(b-a)));
  // Stejná dráha jako u AM. Ve středu je podélný řez a ve třech
  // čtvrtinách je vidět celé statorové vinutí bez pláště a plechů.
  const opacity=fade(0,100);
  for(const material of [shell,...surface.values()]){
   material.opacity=opacity;
   if(material.transparent!==(opacity<1)){
    material.transparent=opacity<1;material.depthWrite=!material.transparent;material.needsUpdate=true;
   }
  }
  for(const cover of [...covers,...trim])cover.castShadow=value===0;
  rear(fade(100,134));base(fade(100,134));
  statorIron(fade(119,149));faceIron(fade(119,149));
  const windings=fade(156,180);
  backCopper(windings);frontCopper((1-fade(126,149))*windings);
  exciter(fade(149,173));brushes(fade(158,180));
  rotorIron(fade(rotorOnly?100:177,200));
  core.visible=value>0;flux.visible=showField;reveal();
  if(!flux.visible){fluxKey=null;canvas.dataset.fluxLoops='0'}
  queue();
 }
// @gallery smFrame
 const drive=group(assembly);drive.position.set(-2,1,0);
 measurementSiemens({box,cyl,bolt,steel,paint:cream,body:drive,feet:drive});
 for(const [x,r,w,paint] of [[.77,.86,2.1,cast],[2.45,.56,1.18,cast]]){
  const first=assembly.children.length;
  function cover(a,b,width,pos){
   const part=cyl(assembly,x===.77?shell:paint,a,b,width,pos,1,0);
   if(x===.77)covers.push(part);
  }
  cover(r,r,w,x);
  for(const sign of [-1,1]){
   const end=x+sign*w*.5;
   cover(r+.025,r+.025,.07,end);
   cover(r*.77,r*.88,.09,end+sign*.06);
   cyl(assembly,steel,.23,.23,.12,end+sign*.11,1,0);
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5;
    bolt(assembly,end+sign*.05,1+r*.94*Math.sin(a),r*.94*Math.cos(a),true);
   }
   if(x<2){
    const base=new T.Group();assembly.add(base);feet.push(base);
    roundBox(base,paint,1.66,.102,.36,x,.151,sign*.54,.019);
    roundBox(base,paint,1.47,.07,.155,x,.34,sign*.496,.014);
    for(const k of [-1,1]){
     const xx=x+k*.532;
     const side=new T.Shape();
     side.moveTo(-.142,0);side.lineTo(.142,0);side.lineTo(.086,.203);side.lineTo(-.086,.203);side.closePath();
     const g=new T.ExtrudeGeometry(side,{depth:.15,bevelThickness:.012,bevelSize:.012,bevelSegments:3});
     add(base,g,paint,xx,.196,sign*.456-.075);
     bolt(base,x+k*.723,.213,sign*.62);
    }
   }
  }
  terminalCases.push(box(assembly,x>2?cream:cast,.56,.45,.25,x,.96,r));
   for(let k=0;k<6;k++)terminalCases.push(cyl(assembly,black,.038,.038,.055,x+.31,.88+.14*(k%2),r-.08+.08*Math.floor(k/2)));
   for(const k of [-1,1]){
    for(let j=-5;j<=5;j++){
     const a=j*.05;
     box(assembly,black,.19,.028,.012,x+k*w*.39,1+r*Math.sin(a),r*Math.cos(a)).rotation.x=-a;
    }
   }
   box(assembly,steel,.59,.024,.35,x,1+r*.84,r*.55).rotation.x=.58;
  for(const obj of assembly.children.slice(first)){
   if(covers.includes(obj)||terminalCases.includes(obj))continue;
   if(feet.includes(obj))continue;
   if(!surface.has(obj.material))surface.set(obj.material,obj.material.clone());
   obj.material=surface.get(obj.material);
   trim.push(obj);
  }
 }
// @endgallery
 const base=measurementLayer(...feet);
 cyl(shaft,steel,.135,.135,4.355,-.1775,0,0);
// @gallery smCoupling
 // Adjacent coupling faces share one axial boundary. No overlapping outer walls.
 for(const [a,b,m] of [[-.885,-.755,steel],[-.755,-.56,black],[-.56,-.46,steel]]){
  cyl(shaft,m,.244,.244,b-a,(a+b)/2,0,0);
 }
 box(shaft,red,.42,.045,.066,-.66,.237,0);
// @endgallery
 // Přístrojová deska před stroji. Pevná část napájí měnič, přepojované
 // kabely odpovídají párům skutečně propojených zdířek na desce.
 scene.add(rack,leads);
 const loadPanel=new T.Group();
 rack.add(loadPanel);
 panel(-2.87,.79,'Síť');panel(-1.83,1.18,'Měnič');panel(-.3,1.76,'Analyzátor');
 panel(1.42,1.56,'Svorky',loadPanel);
 casing(rack,1.06,.478,1.52,2.8,3.04);
 const gridPort=post(rack,-2.87,.51,2.7,black),feed=post(rack,-2.16,.51,2.7,black);
 const motorPort=post(rack,-1.62,.51,2.52,black);
 tag(rack,-1.78,.51,3.05,.84,.3,'Hz','#0b383a','#94e8c7');
 tag(rack,-.3,.51,2.89,1.47,.31,'U   I   P   Q','#0b383a','#94e8c7');
 const input=[],voltage=[],output=[],target=[],sg=[];
 for(let i=0;i<3;i++){
  const paint=cablePaint[i];
  input.push(post(rack,-.8+i*.5,.51,2.49,paint));
  voltage.push(post(rack,-.62+i*.5,.51,2.49,paint));
  output.push(post(rack,-.8+i*.5,.51,3.19,paint));
  target.push(post(loadPanel,.94+i*.48,.51,3.19,paint));
  sg.push(post(rack,.55+i*.22,1.03,1,paint,true));
 }
 const acPaint=[mat(0x8a5025),cablePaint[0]];
 const bField=[post(rack,2.58,1.08,.7,red,true),post(rack,2.58,.85,.7,black,true)];
 const bOut=[post(rack,2.29,1.08,.7,red,true),post(rack,2.29,.85,.7,black,true)];
 const f=[post(rack,.67,.83,1,red,true),post(rack,.89,.83,1,black,true)];
 let rackKey,updateLeads,drawAmmeter,lastReading,dualView=false,focused=false,frontView=false;
 function route(mode,{links,auxiliary}){
  const key=mode+':'+auxiliary;
  if(key!==rackKey){
   updateLeads=prepareRack(mode,auxiliary);
   rackKey=key;
  }
  updateLeads(links);
 }
 function prepareRack(mode,auxiliary){
  for(const item of [...leads.children]){
   leads.remove(item);item.geometry.dispose();
   if(item.material.map){item.material.map.dispose();item.material.dispose()}
  }
  const short=mode==='short',dual=mode==='dual',slip=mode==='slip',grid=mode==='sync'||mode==='load';
  dualView=dual;drawAmmeter=null;lastReading=null;
  // Vykresluj skutečné dvojice zdířek. Elektrická průchodnost přes jiný
  // vodič nebo můstek nesmí v pohledu soustrojí vytvořit další kabel.
  const sockets=new Map(),routes=new Map();
  function socket(id,position,front=false){sockets.set(id,{position,front})}
  const linkKey=(a,b)=>a<b?a+':'+b:b+':'+a;
  function path(a,b,paint,via){routes.set(linkKey(a,b),{a,b,paint,via})}
  const fixed=dual?0:2;
  if(!dual){
   cable(gridPort,feed,black,[[-2.8,.87,2.63],[-2.53,.96,2.6],[-2.23,.87,2.63]],false,false,.045);
   cable([-1.76,1.82,.3],motorPort,black,[[-1.76,1.78,.78],[-1.75,1,1.18],[-1.73,.27,1.65],[-1.64,.8,2.22],[-1.62,.86,2.44]],true,false,.046);
  }
  loadPanel.visible=mode!=='no';
  if(loadPanel.visible)tag(leads,1.42,.51,2.72,1.36,.41,short?'K1–K3':dual||slip?'Autotrafo':'Síť · Q');
  if(short)box(leads,matCopper,1.08,.04,.09,1.42,.513,3.19);
  if(grid)box(leads,mode==='load'?connected: red,.18,.08,.14,1.42,.56,2.41);
  // Svorkovnice mezi generátorem a analyzátorem. Každé pole má tři spojené zdířky.
  const strip=[];
  if(auxiliary)for(let j=0;j<(dual?2:3);j++){
   const x=-.99+.72*j;
   casing(leads,.70,.405,.69,x,1.81);
   tag(leads,x,.436,1.986,.43,.235,'X'+(j+1));
   const pitch=.21;
   box(leads,matCopper,2*pitch+.10,.018,.10,x,.438,1.68);
   strip.push([-pitch,0,pitch].map(dx=>post(leads,x+dx,.45,1.68,rim)));
  }
  canvas.dataset.rails=String(strip.length);
  for(const [j,row] of strip.entries())row.forEach((post,k)=>socket('X'+(j+1)+'abc'[k],post));
  for(let i=0;i<3;i++){
   const n=i+1,c=cablePaint[i],phase='UVW'[i];
   socket(phase,sg[i],true);
   if(dual&&i===2)continue;
   const port='I'+n+(dual||slip?'−':'+'),out='I'+n+(dual||slip?'+':'−'),load=(short?'K':'L')+n;
   socket('U'+n,voltage[i]);socket(port,input[i]);socket(out,output[i]);socket(load,target[i]);
   for(const [j,row] of strip.entries())row.forEach((a,k)=>{
    const id='X'+(j+1)+'abc'[k];
    path(phase,id,c,[[sg[i][0],1.03,1.29],[a[0]+.15,.85+i*.12,1.41],[a[0],.76,1.56]]);
    for(const [jack,x] of [[port,input[i][0]],['U'+n,voltage[i][0]]]){
     // Ponech čitelný střed čela X1–X3 i při zapojených odbočkách.
     const side=mode==='no'||short?(j===0?1:-1):jack===port?-1:1;
     const lane=strip[j][1][0]+side*.275;
     path(id,jack,c,[[a[0],.79,1.73],[lane,.85,1.86],[lane,.75,2.29],[x,.75,2.41]]);
    }
   });
   for(const [jack,x] of [[port,input[i][0]],['U'+n,voltage[i][0]]]){
    path(phase,jack,c,[[.55+i*.22,1.03,1.32],[-.34+i*.41,.38,1.61+i*.12],[x,.73,2.2],[x,.85,2.41]]);
   }
   const x=output[i][0],X=target[i][0],h=.94+.15*i;
   path(out,load,c,[[x+.08,h-.09,3.18-i*.14],[(x+X)/2,h,3.18-i*.38],[X-.08,h-.09,3.18-i*.14]]);
  }
  socket('F1',f[0],true);socket('F2',f[1],true);
  if(!slip){
   casing(leads,1.14,.405,.78,1.50,1.84);
   drawAmmeter=tag(leads,1.50,.434,2.015,.82,.33,'A');
   tag(leads,1.04,.434,1.7,.15,.19,dual?'+':'−');
   tag(leads,1.96,.434,1.7,.15,.19,dual?'−':'+');
   socket(dual?'Ab+':'Ab−',post(leads,1.24,.45,1.68,dual?red:black));
   socket(dual?'Ab−':'Ab+',post(leads,1.76,.45,1.68,dual?black:red));
   path('F1',dual?'Ab+':'Ab−',red,[[.66,.80,1.31],[.92,.76,1.53],[1.24,.73,1.58]]);
   if(dual){
    path('F2','Ab−',black,[[.91,.86,1.23],[1.47,.76,1.32],[1.76,.73,1.54]]);
   }else{
    socket('B+',bOut[0],true);socket('B−',bOut[1],true);
    path('B+','Ab+',red,[[2.24,1.03,1.13],[1.98,.86,1.38],[1.76,.74,1.54]]);
    path('F2','B−',black,[[1.06,.69,1.21],[1.62,.50,1.13],[2.20,.69,1.01]]);
    box(leads,rim,.98,.014,.68,2.8,.51,2.66);
    tag(leads,2.8,.52,2.65,.96,.24,'+   DC   −');
    tag(leads,2.8,.51,3.57,.96,.33,'Autotrafo');
    for(const [j,sign] of ['+','−'].entries()){
     const x=2.55+j*.5;
     socket('BF'+sign,bField[j],true);socket('DC'+sign,post(leads,x,.53,2.44,j?black:red));
     socket('AC'+(j+1),post(leads,x,.53,2.88,rim));
     socket('AT'+(j+1),post(leads,x,.51,3.26,acPaint[j]));
     for(let k=0;k<2;k++){
      const h=.83+(k===j?0:j*.15);
      path('AT'+(j+1),'AC'+(k+1),acPaint[j],[[x,h,3.22],[2.55+k*.5,h,2.92]]);
     }
     path('BF'+sign,'DC'+sign,j?black:red,[[2.61+j*.34,.93-j*.16,1.12],[x,.56,1.72],[x,.81,2.19],[x,.85,2.36]]);
    }
   }
  }
  // V jedné konfiguraci ponech stejné objekty všech nezměněných kabelů.
  const installed=new Map();
  return links=>{
   const active=new Set(links.map(([a,b])=>linkKey(a,b)));
   for(const [key,parts] of installed)if(!active.has(key)){
    for(const part of parts){leads.remove(part);part.geometry.dispose()}
    installed.delete(key);
   }
   for(const [p,q] of links){
    const key=linkKey(p,q);
    if(installed.has(key))continue;
    const route=routes.get(key),from=sockets.get(route?.a??p),to=sockets.get(route?.b??q);
    if(!from||!to)continue; // Volný banánek nemá protější zdířku.
    const a=from.position,b=to.position;
    const via=route?.via??[[a[0],a[1]+.45,a[2]+.32],[b[0],b[1]+.45,b[2]+.32]];
    installed.set(key,cable(a,b,route?.paint??warningLead,via,from.front,to.front));
   }
   canvas.dataset.cables=String(fixed+installed.size);
   canvas.dataset.connections=JSON.stringify([...installed.keys()]);
   queue();
  };
 }
 const warningLead=mat(0xe19718),matCopper=mat(0xc47e35,.5),connected=mat(0x278667);
 const homeCenter=V(0,.82,1.34),homeDistance=9.9,homeAngle=.77;
 const center=homeCenter.clone(),pointers=new Map();
 let az=-.12,el=homeAngle,d=homeDistance,radius=d,frame=0;
 function queue(){if(!frame)frame=requestAnimationFrame(render)}
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let shake=0,time=0;
 function render(){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const pr=Math.min(3.25,Math.max(2.75,devicePixelRatio||1),Math.sqrt(pixelBudget/(w*h)),maxSide/Math.max(w,h));
  if(canvas.width!==Math.floor(w*pr)||canvas.height!==Math.floor(h*pr))gl.setDrawingBufferSize(w,h,pr);
  camera=frontView?orthographic:perspective;
  const aspect=w/h;
  if(frontView){
   const half=.96*d/3.45;
   camera.top=half*Math.max(1,1/aspect);camera.bottom=-camera.top;
   camera.right=half*Math.max(1,aspect);camera.left=-camera.right;
   radius=6;
  }else{
   camera.aspect=aspect;radius=d*Math.max(1.06,1.38/aspect);
  }
  camera.updateProjectionMatrix();
  camera.position.copy(center).add(V(radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)));
  camera.lookAt(center);
  statorFace.visible=frontView&&core.visible&&opening<149;
  if(statorFace.visible)statorFace.position.x=.77+(camera.position.x<.77?-.875:.875);
  if(flux.visible){
   const faceOffset=focused ? .895 : .77;
   flux.position.x=camera.position.x<core.position.x?-faceOffset:faceOffset;
   updateFlux(shaft.rotation.x);
  }
  // Stroje se společnou hřídelí se nepatrně naklánějí v uložení.
  // Základ, přístrojová deska i kamera jsou pevné. V řezu pohyb potlačíme.
  const amplitude=focused||reducedMotion.matches?0:shake*Math.min(1,d/homeDistance);
  const t=time*.001*2*Math.PI;
  assembly.rotation.x=amplitude*(.011*Math.sin(5.2*t)+.004*Math.sin(8.7*t+.6));
  assembly.rotation.z=amplitude*.0028*Math.sin(6.4*t+.9);
  gl.render(scene,camera);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return;
  pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  const before=pointers.get(e.pointerId);
  if(!before)return;
  const dx=e.clientX-before[0],dy=e.clientY-before[1];
  if(e.shiftKey||pointers.size===2){
   const unit=2*(frontView?camera.top:radius*Math.tan(camera.fov*Math.PI/360))/(canvas.clientHeight*pointers.size);
   center.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),-dx*unit);
   center.addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*unit);
  }else{
   az-=dx*.009;el=Math.max(frontView?-.95:0,Math.min(1.48,el+dy*.009));
  }
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  queue();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>pointers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.9)},{passive:false});
 function zoom(f){d=Math.max(frontView ? 1.3 : 3,Math.min(25,d*f));queue()}
 // Při prohlídce rotoru odložíme sousední stroje, desku i ložiskové domky.
 const spindle=cyl(shaft,steel,.135,.135,2.65,.77,0,0);
 spindle.visible=false;
 const surrounding=[
  ...scene.children.filter(o=>!o.isLight&&o!==assembly),
  ...assembly.children.filter(o=>o!==shaft&&!covers.includes(o)),
  ...shaft.children.filter(o=>o!==core&&o!==spindle)
 ];
 function isolate(on){
  focused=on;frontView=false;fluxKey=null;
  for(const item of surrounding)item.visible=!on;
  spindle.visible=on;sectionView=false;reveal();
 }
 function home(){
  isolate(false);az=dualView ? -.72 : -.12;el=dualView ? .53 : homeAngle;
  d=homeDistance;center.copy(homeCenter);queue();
 }
 function section(){
  isolate(true);sectionView=true;reveal();az=.36;el=.235;d=5.32;center.set(1.43,.95,0);queue();
 }
 function focus(){
  isolate(true);az=.86;el=.34;d=4.25;center.set(.82,1,0);queue();
 }
 // Čelní řez statorem. Rozměry navazují na společnou síť pole.
 const statorFace=new T.Group();
 scene.add(statorFace);statorFace.position.set(.77+.875,1,0);statorFace.rotation.y=Math.PI/2;
 const lamination=new T.MeshBasicMaterial({color:0xcddede,side:T.DoubleSide,toneMapped:false}),slot=mat(0xb78a60,.2,.44);
 add(statorFace,new T.RingGeometry(153*scale,211*scale,180),lamination).castShadow=false;
 for(let j=0;j<36;j++){
  const a=(j+.5)*Math.PI/18;
  box(statorFace,slot,18*scale,14*scale,.003,171*scale*Math.cos(a),171*scale*Math.sin(a),.002).rotation.z=a;
 }
 const faceIron=measurementLayer(statorFace);
 function front(){
  isolate(true);frontView=true;az=Math.PI/2;el=0;d=3.45;
  center.set(.77,1,0);queue();
 }
 reveal();
 const resize=new ResizeObserver(queue);resize.observe(canvas);
 window.addEventListener('pagehide',()=>{
  resize.disconnect();cancelAnimationFrame(frame);environment.dispose();
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  gl.dispose();
 },{once:true});
 function ammeter(value,scale){
  if(!drawAmmeter)return;
  const reading=Math.round(value*100)/100;
  if(reading===lastReading)return;
  drawAmmeter({value:reading,scale});lastReading=reading;queue();
 }
 return {home,section,focus,front,zoom,route,shield,ammeter,rotate(angle,pulse=1,level=0,now=0){
  const delta=angle-shaft.rotation.x;
  for(const {track,ratio} of bearingTracks)track.rotation.x+=Math.atan2(Math.sin(delta),Math.cos(delta))*ratio;
  wave=pulse;shaft.rotation.x=angle;shake=level;time=now;queue();
 }};
}
