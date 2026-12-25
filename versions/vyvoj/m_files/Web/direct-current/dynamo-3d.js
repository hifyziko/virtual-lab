'use strict';
// Model dvouvrstvého vinutí s plným krokem. Šířka pásu je q drážek.
// @gallery driveProfile
function dynamoDriveLayout(T){
 const slots=36,poles=4,barCount=28,pitch=2*Math.PI/slots,q=slots/(3*poles);
 const coilParams={slots,poles,half:.646,reach:.197,inner:.453,outer:.499,size:.0084};
 const phase=[0xd35b28,0x297ea0,0x23916c].map(c=>new T.Color(c));
 // U+, W−, V+, U−, W+, V−. Oba boky v jedné drážce patří stejné fázi.
 const slotColors=Array.from({length:slots},(_,i)=>phase[[0,2,1][Math.floor(i/q)%3]]);
 const section=new T.Shape(),bore=new T.Path();
 for(let i=0;i<144;i++)section[i?'lineTo':'moveTo'](.65*Math.cos(i*Math.PI/72),-.65*Math.sin(i*Math.PI/72));
 section.closePath();
 for(let i=0;i<slots;i++){
  const a=Math.PI/2+i*pitch,t=a+pitch;
  bore.absarc(0,0,.424,a+.022,t-.022,false);
  bore.lineTo(.434*Math.cos(t-.045),.434*Math.sin(t-.045));
  bore.absarc(0,0,.522,t-.038,t+.038,false);
  bore.lineTo(.434*Math.cos(t+.045),.434*Math.sin(t+.045));
 }
 bore.closePath();section.holes.push(bore);
 const stack=new T.ExtrudeGeometry(section,{depth:1.28,curveSegments:3,bevelEnabled:false});
 stack.translate(0,0,-.64);stack.rotateY(Math.PI/2);
 return {pitch,slots,poles,barCount,coilParams,slotColors,stack};
}
// Vsypávané vinutí. V drážce jsou vodiče těsně u sebe, v čele
// se rozvolní a mění polohu. Jeden uzavřený povrch na každý vodič.
function dynamoDriveWinding(T,layout){
 const {slots,pitch,poles,slotColors,coilParams}=layout;
 const {inner,outer,half,reach,size}=coilParams;
 const sides=7,steps=22,span=2*Math.PI/poles;
 const bundle=[];
 for(let row=0;row<4;row++){
  const count=row%2?3:4;
  for(let col=0;col<count;col++)bundle.push([(row-1.5)*.88*size,(col-(count-1)/2)*size]);
 }
 const rings=2*(steps+1),vertices=slots*bundle.length*rings*sides;
 const positions=new Float32Array(3*vertices),colors=new Float32Array(3*vertices);
 const normals=new Float32Array(3*vertices),indices=new Uint32Array(6*vertices);
 const tangent=new T.Vector3(),radial=new T.Vector3(),across=new T.Vector3(),normal=new T.Vector3();
 const path=Array.from({length:rings},()=>new T.Vector3());
 let vertex=0,ix=0;
 for(let slot=0;slot<slots;slot++){
  const phase=slotColors[slot],bow=reach+.007*Math.sin(slot*2.7);
  for(const [j,[row,lane]] of bundle.entries()){
   const seed=slot*31+j*19,shade=.86+.19*Math.sin(seed);
   for(let i=0;i<rings;i++){
    const side=i<=steps?1:-1,t=(side===1?i:rings-1-i)/steps;
    const h=Math.sin(Math.PI*t),v=Math.cos(Math.PI*t),u=.5-.5*v;
    // U výstupu z drážky zůstávají boky axiální. Oblouky přes
    // devět drážek se vyklánějí ven a uvolňují prostor pro sousední cívky.
    const r=inner+(outer-inner)*u+row+h*(.061*h-.044*v+.0028*Math.sin(seed+6*t));
    const a=slot*pitch+span*u+(lane*v+.002*h*Math.sin(seed+7*t))/r;
    const x=half+h*(bow-lane+.004*Math.cos(seed+4*t));
    path[i].set(side*x,r*Math.cos(a),r*Math.sin(a));
   }
   const first=vertex;
   for(let i=0;i<rings;i++){
    const p=path[i];
    tangent.subVectors(path[(i+1)%rings],path[(i+rings-1)%rings]).normalize();
    radial.set(0,p.y,p.z);
    across.crossVectors(tangent,radial).normalize();radial.crossVectors(across,tangent);
    const next=i===rings-1?first:vertex+sides,base=vertex;
    for(let k=0;k<sides;k++){
     const a=2*Math.PI*k/sides,b=(k+1)%sides;
     normal.copy(radial).multiplyScalar(Math.cos(a)).addScaledVector(across,Math.sin(a));
     const radius=.48*size;
     positions[3*vertex]=p.x+radius*normal.x;
     positions[3*vertex+1]=p.y+radius*normal.y;
     positions[3*vertex+2]=p.z+radius*normal.z;
     normal.toArray(normals,3*vertex);
     colors[3*vertex]=phase.r*shade;colors[3*vertex+1]=phase.g*shade;colors[3*vertex+2]=phase.b*shade;
     indices[ix++]=vertex;indices[ix++]=base+b;indices[ix++]=next+k;
     indices[ix++]=next+k;indices[ix++]=base+b;indices[ix++]=next+b;
     vertex++;
    }
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(name,new T.BufferAttribute(data,3));
 g.setIndex(new T.BufferAttribute(indices,1));
 return g;
}
// @endgallery
function mountDynamoStand(canvas,pick,loadControl){
 // Stejný přenos snímku jako v AM06 při přesunu scény na dotykovém WebKitu.
 const touchWebKit=(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&
  /AppleWebKit/.test(navigator.userAgent)&&!/Chrom(?:e|ium)\//.test(navigator.userAgent);
 const presentFrame=touchWebKit?canvas.getContext('2d',{alpha:false}):null;
 const surface=presentFrame?document.createElement('canvas'):canvas;
 const {T,gl,pixelBudget,maxSide,scene,perspective,orthographic,environment,mat,add,box,cyl,bolt,tube,V,enamel,steel,black,red,rack,leads,rim,roundBox,cablePaint,tag,post,panel,cable,casing}=measurementStudio(surface);
// @gallery dynamoSetup
 const PI=Math.PI,axis=1.21;
 const castIron=enamel(0x2662a3,.24,.34,.39);
 const green=enamel(0x245893,.28,.52,.16),frame=enamel(0x204d81,.26,.28,.54);
 const graphite=enamel(0x242527,.32,.24,.64),iron=mat(0x535756,.65,.32);
 const bakelite=enamel(0x542c21,.16,.29,.43),brass=mat(0xbf9756,.73,.24),cream=mat(0xe4d3b1);
 const copper=mat(0xa05322,.5,.3),slate=mat(0x13181a),blue=cablePaint[0];
 // Jemná struktura povrchu odlitku.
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
 for(const m of [castIron,frame,green,graphite]){m.bumpMap=mapGrain;m.bumpScale=.00085}
 function group(parent=scene,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 const assembly=group(),base=group(assembly),motor=group(base,3.04,axis),shaft=group(base,0,axis);
 // Poměry krytů a jha podle fotografie, s osou společnou s pohonem.
 motor.scale.set(1.46,1.58,1.58);
 // Pásy kartáčů na volném konci, ventilátor u spojky.
 const internals=group(motor,-1.46);internals.rotation.y=PI;
 const armature=group(internals),core=group(armature),field=group(internals),housing=group(motor);
 const driveRotor=group(shaft);
// @endgallery
 const vibration=measurementVibration(assembly,queue,stress=>stress);
 scene.add(rack,leads);
// @gallery dynamoHelpers
 const drum=(p,m,x,r,w,y=0,z=0,n=80)=>cyl(p,m,r,r,w,x,y,z,n);
 function bar(p,m,a,b,r,n=20){
  const end=V(...b),start=V(...a),d=end.clone().sub(start),mid=start.lerp(end,.5);
  const rod=add(p,new T.CylinderGeometry(r,r,d.length(),n),m,...mid.toArray());
  rod.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return rod;
 }
 // Radiální spojovací díly leží v rovině yz. Délka stroje určuje
 // polohu jejich os, ale nesmí protáhnout průřez podél hřídele.
 function radialBar(parent,material,a,b,r,n){
  const part=bar(parent,material,a,b,r,n);
  part.scale.x=motor.scale.y/motor.scale.x;
  return part;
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
// @endgallery
// @gallery dynamoBed
 // Drážkovaná upínací deska a patky podle záznamu stanoviště.
 const bed=mat(0x795b43,.57,.53),shoe=mat(0x886345,.52,.45);
 bed.bumpMap=mapGrain;bed.bumpScale=.002;
 roundBox(base,bed,7.14,.135,2.68,0,.074,0,.018);
 for(let i=-5;i<=5;i++){
  roundBox(base,bed,7.1,.055,.214,0,.165,i*.242,.005);
  if(i<5)box(base,slate,7.08,.005,.028,0,.143,(i+.5)*.242);
 }
// @endgallery
// @gallery dynamoCasting
 const drive=group(base,-1.55,axis),casting=group(drive),pack=group(drive),coils=group(drive);
 const driveFeet=group(drive);
 const motorPaint=enamel(0x827b6e,.27,.46,.18);
 motorPaint.bumpMap=mapGrain;motorPaint.bumpScale=.0014;
 const rail=axis-.1925;
 const driveSteel=mat(0x5d5b55,.63,.36);
 drum(casting,motorPaint,0,.663,1.84);
 for(const sign of [-1,1]){
  const end=sign*.915;
  drum(casting,motorPaint,end,.675,.068);
  cyl(casting,motorPaint,.612-sign*.052,.612+sign*.052,.114,end+sign*.077,0,0);
  drum(casting,driveSteel,end+sign*.105,.225,.106);
  for(let j=0;j<4;j++){
   const a=PI/4+j*PI/2;
   const lug=group(casting,end);lug.rotation.x=a;
   roundBox(lug,motorPaint,.196,.183,.127,0,.655,0,.02);
   bolt(lug,.106*sign,.695,0,true);
  }
  roundBox(driveFeet,motorPaint,1.43,.078,.39,0,.216-rail,sign*.55);
  roundBox(driveFeet,motorPaint,1.24,.39,.163,0,.433-rail,sign*.415);
  for(const x of [-.54,.54]){
   add(driveFeet,new T.CylinderGeometry(.156,.156,.18,40),bed,x,.09-rail,sign*.524);
   const clamp=group(driveFeet,x*1.27,.289-rail,sign*.882);
   clamp.rotation.y=sign*x*.78;
   for(const side of [-1,1])box(clamp,shoe,.056,.068,.59,side*.074,0,0);
   for(const end of [-1,1]){
    const bend=add(clamp,new T.CylinderGeometry(.102,.102,.068,20,1,false,-PI/2,PI),shoe,0,0,end*.295);
    bend.rotation.y=end>0?0:PI;
   }
   add(clamp,new T.CylinderGeometry(.096,.096,.256,32),bed,0,-.162,sign*.268);
   add(clamp,new T.CylinderGeometry(.035,.035,.43,20),steel,0,-.074,0);
   add(clamp,new T.CylinderGeometry(.086,.086,.02,32),steel,0,.044,0);
   add(clamp,new T.CylinderGeometry(.052,.052,.054,6),driveSteel,0,.082,0);
  }
  roundBox(base,frame,1.68,.084,.397,1.94,.235,sign*.708);
  for(const x of [1.32,2.54]){
   roundBox(base,green,.14,.53,.2,x,.493,sign*.593).rotation.x=-sign*.33;
   bolt(base,x,.292,sign*.812);
  }
 }
 // Čtyři sady rovnoběžných žeber. U štítu končí zkosením.
 for(let face=0;face<4;face++){
  const bank=group(casting);bank.rotation.x=face*PI/2;
  for(let i=-5;i<=5;i++){
   if((face===0&&i===0)||(face===2&&Math.abs(i)>2))continue;
   const z=i*.101,root=Math.sqrt(.657**2-z*z);
   const tip=.797-.102*(i/5)**4;
   const profile=new T.Shape();
   profile.moveTo(-.92,root);profile.lineTo(.911,root);
   profile.lineTo(.911,tip-.075);profile.lineTo(.842,tip);
   profile.lineTo(-.88,tip);profile.lineTo(-.92,tip-.035);profile.closePath();
   const fin=new T.ExtrudeGeometry(profile,{depth:.021,bevelSize:.005,bevelThickness:.004,bevelSegments:2});
   add(bank,fin,motorPaint,0,0,z-.01);
  }
 }
 roundBox(casting,motorPaint,1.88,.159,.124,0,.727,0,.01);
 add(casting,new T.CylinderGeometry(.059,.069,.056,24),driveSteel,-.04,.826,0);
 add(casting,new T.TorusGeometry(.082,.024,12,36),driveSteel,-.04,.903,0).rotation.y=PI/2;
 // Při pohledu od ventilátoru leží skříňka vlevo.
 const junction=group(casting,.21,.423,-.803);
 junction.rotation.x=-1.074;
 roundBox(junction,motorPaint,.531,.31,.461,0,-.112,0,.03);
 roundBox(junction,motorPaint,.794,.269,.721,0,.119,0,.022);
 roundBox(junction,driveSteel,.799,.018,.726,0,.256,0,.004);
 roundBox(junction,motorPaint,.811,.144,.737,0,.333,0,.018);
 for(const z of [-.325,.325])bolt(junction,0,.41,z);
 box(junction,driveSteel,.249,.012,.162,-.067,.411,.037);
 for(const x of [-.17,.039])for(const z of [-.026,.10])add(junction,new T.CylinderGeometry(.009,.009,.012,12),steel,x,.421,z);
// @endgallery
 // Černý přívod začíná ve vývodce na straně svorkové skříně.
 const starter=group(),supplyCable=group(drive);
 const feed=post(starter,-2.87,.51,2.44,black);
 drum(junction,driveSteel,-.428,.084,.073,.135,-.114,6);
 drum(junction,black,-.509,.061,.099,.135,-.114);
 const outlet=V(-.554,.135,-.114).applyQuaternion(junction.quaternion).add(junction.position);
 const plug=V(...feed).sub(drive.position);
 add(starter,new T.CylinderGeometry(.055,.067,.145,24),black,feed[0],feed[1]+.104,feed[2]);
 // Půlkruhový ohyb nad konektorem drží poloměr větší než tloušťka kabelu.
 const path=[outlet.toArray(),[outlet.x-.17,outlet.y,outlet.z],
  [-.91,.236,-1.176],[-1.361,-.566,-1.147],[-1.746,-.966,-.795],
  [-1.838,-.971,-.146],[-1.768,-.971,.867],[-1.656,-.96,1.278],
  [-1.498,-1.006,1.61],[plug.x,-.875,1.943],[plug.x,plug.y+.12,plug.z-.36]];
 for(let j=0;j<=12;j++){
  const angle=PI*j/12;
  path.push([plug.x,plug.y+.305+.18*Math.sin(angle),plug.z-.18*(1+Math.cos(angle))]);
 }
 path.push([plug.x,plug.y+.155,plug.z]);
 const feedCurve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
 add(supplyCable,new T.TubeGeometry(feedCurve,196,.039,16,false),black);
// @gallery dynamoDrive
 // Plech se štěrbinou nad spojkou.
 const coupling=group(drive,1.55);
 for(const x of [-.316,.316])flange(coupling,motorPaint,x,.478,.459,.278,-.18,PI+.36).position.y=0;
 for(const start of [-.18,1.96])flange(coupling,motorPaint,0,.478,.459,.35,start,1.36).position.y=0;
 for(const z of [-.46,.46]){
  box(coupling,motorPaint,.906,.915,.032,0,-.545,z);
  roundBox(coupling,motorPaint,.95,.044,.154,0,-.994,z);
 }
 // Drážky a cívkové skupiny mají společnou rozteč.
 const layout=dynamoDriveLayout(T);
 const {stack,barCount}=layout;
 add(pack,stack,iron);
 const winding=dynamoDriveWinding(T,layout);
 add(coils,winding,mat(0xffffff,.51,.28),0).material.vertexColors=true;
 // Teple světlá vázací šňůra obepíná čela mezi sousedními skupinami.
 const twine=mat(0xe4c89e,.04,.65);
 const loop=[[.657,.435],[.708,.430],[.777,.446],[.831,.479],[.856,.515],
  [.861,.543],[.84,.566],[.81,.573],[.765,.56],[.705,.534],[.657,.515]];
 const cord=new T.TubeGeometry(new T.CatmullRomCurve3(loop.map(([x,r])=>V(x,r,0)),true),40,.004,6,true);
 for(const side of [-1,1])for(let i=0;i<layout.slots;i+=3){
  const tie=group(coils);tie.scale.x=side;tie.rotation.x=(i+2.5)*layout.pitch;
  for(const z of [-.004,.004])add(tie,cord,twine,0,0,z);
 }
 // Vnější kolo je na volném konci hřídele, za ložiskovým štítem.
 const fanX=-2.665,endX=fanX-.142;
 drum(driveRotor,steel,endX/2,.098,-endX);
 // Klec AM3. Drážka i tyč používají stejný profil a stejné natočení v každém řezu.
 const rotor=group(driveRotor,drive.position.x),rotorStack=group(rotor);
 const alloy=mat(0xb1b5b7,.69,.31),rotorSheet=mat(0x697077,.65,.38);
 const halfStack=.644,barPitch=2*PI/barCount;
 // Profil b: dvě kružnice spojené společnými tečnami. Ústí zůstává volné.
 const headR=.021,footR=.0115,headAt=.388,footAt=.3445,mouth=.0055;
 const joinAngle=Math.acos((footR-headR)/(headAt-footAt));
 const lipAngle=Math.asin(mouth/headR),mouthAngle=Math.asin(mouth/.415);
 const arcPoints=(center,r,start,end,n)=>Array.from({length:n+1},(_,i)=>{
  const a=start+(end-start)*i/n;
  return [center+r*Math.cos(a),r*Math.sin(a)];
 });
 const flank=[...arcPoints(headAt,headR,lipAngle,joinAngle,10),
  ...arcPoints(footAt,footR,joinAngle,PI,8)];
 const mirror=points=>points.slice().reverse().map(([r,t])=>[r,-t]);
 const conductor=[...flank,...mirror(flank.slice(0,-1)),
  ...arcPoints(headAt,headR,-lipAngle,lipAngle,4).slice(1,-1)];
 const slotWall=[...flank.slice().reverse(),[.415*Math.cos(mouthAngle),mouth]];
 function twisted(profile){
  const shape=new T.Shape(profile.map(([r,t])=>new T.Vector2(-t,r)));
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:2*halfStack,steps:12,bevelEnabled:false});
  geometry.translate(0,0,-halfStack);geometry.rotateY(PI/2);
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const angle=.057*pos.getX(i)/halfStack,c=Math.cos(angle),s=Math.sin(angle);
   const y=pos.getY(i),z=pos.getZ(i);
   pos.setY(i,y*c-z*s);pos.setZ(i,y*s+z*c);
  }
  geometry.computeVertexNormals();
  return geometry;
 }
 const barProfile=twisted(conductor);
 const tooth=[[.32,0],...slotWall];
 for(let i=1;i<6;i++){
  const a=mouthAngle+(barPitch-2*mouthAngle)*i/6;
  tooth.push([.415*Math.cos(a),.415*Math.sin(a)]);
 }
 for(const [r,t] of mirror(slotWall))tooth.push([r*Math.cos(barPitch)-t*Math.sin(barPitch),r*Math.sin(barPitch)+t*Math.cos(barPitch)]);
 tooth.push([.32*Math.cos(barPitch),.32*Math.sin(barPitch)]);
 const toothProfile=twisted(tooth);
 drum(rotorStack,rotorSheet,0,.329,2*halfStack);
 for(let i=0;i<barCount;i++){
  add(rotor,barProfile,alloy).rotation.x=i*barPitch;
  add(rotorStack,toothProfile,rotorSheet).rotation.x=i*barPitch;
 }
 const fanSide=group(rotor);
 for(const side of [-1,1]){
  const face=group(side<0?fanSide:rotor,side*halfStack);
  face.rotation.y=side<0?PI:0;
  flange(face,alloy,.043,.411,.255,.079).position.y=0;
  drum(face,driveSteel,.085,.202,.17);
  drum(face,steel,.211,.162,.09);
  drum(face,driveSteel,.262,.155,.012);
  drum(face,steel,.301,.127,.069);
  circle(4,.33,(y,z,a)=>roundBox(face,alloy,.119,.149,.029,.141,y,z,.007).rotation.x=a);
  for(let i=0;i<12;i++){
   if(i%3===0)continue;
   const a=i*PI/6;
   drum(face,alloy,.132,.019,.101,.368*Math.cos(a),.368*Math.sin(a),20);
  }
 }
 const wheel=group(driveRotor,fanX);
 wheel.name='Ventilátor pohonu';wheel.rotation.y=PI;
 measurementCoolingFan(T,add,wheel,enamel(0x1d272e,.19,.23,.55),.098);
 // Průchozí mřížka a plášť krytu zůstávají pevné. Lem vede vzduch k žebrům.
 const guard=group(drive,fanX-drive.position.x);guard.rotation.y=PI;
 // Zaoblený čtvercový kryt přechází do kruhového sání.
 const shroud=[[.849,-.241],[.867,-.241],[.867,.165],[.858,.2],[.826,.228],
  [.695,.284],[.646,.291],[.631,.277],[.631,.26],[.688,.258],[.839,.185],[.849,-.241]];
 const shellGuard=new T.LatheGeometry(shroud.map(([r,x])=>new T.Vector2(r,x)),128);
 const skinPoints=shellGuard.attributes.position;
 for(let i=0;i<skinPoints.count;i++){
  const x=skinPoints.getX(i),z=skinPoints.getZ(i),r=Math.hypot(x,z);
  const power=2+1.32*Math.max(0,(r-.693)/.174);
  const scale=r/(Math.abs(x)**power+Math.abs(z)**power)**(1/power);
  skinPoints.setX(i,x*scale);skinPoints.setZ(i,z*scale);
 }
 shellGuard.computeVertexNormals();
 add(guard,shellGuard,motorPaint).rotation.z=-PI/2;
 // Soustředné prstence na vstupu vzduchu a radiální výztuhy.
 for(let i=1;i<=5;i++){
  const radius=i*.113;
  flange(guard,motorPaint,.29,radius+.015,radius-.015,.019).position.y=0;
 }
 circle(6,.317,(y,z,a)=>box(guard,motorPaint,.024,.637,.032,.271,y,z).rotation.x=a);
 drum(guard,motorPaint,.295,.084,.028);
 drum(guard,steel,.31,.022,.014,0,0,6);
 const label=group(guard);label.rotation.x=-.14;
 box(label,cream,.249,.012,.547,.008,.87,0);
 bolt(guard,-.171,.875,0);
 for(const [x,r,w,m] of [[-.22,.196,.179,steel],[-.046,.248,.168,graphite],[.108,.196,.14,steel]])drum(driveRotor,m,x,r,w);
 circle(8,.208,(y,z,a)=>{box(driveRotor,brass,.135,.04,.055,-.046,y,z).rotation.x=a});
// @endgallery
// @gallery dynamoFrame
 // Válcové jho a odnímatelné plechové pásy podle referenční fotografie.
 const band=group(motor),brushCover=group(motor),fasteners=group(motor);
 const zinc=green,edge=frame;
 const recess=mat(0x242428,.32,.6),head=mat(0x8c8981,.64,.34);
 // Z polohy dvojic šroubů na plášti odvozujeme hlavní póly v úhlopříčkách.
 const poleAngle=PI/4,poleCenter=-.73;
 // Skutečné otvory v pásu. Hrany průduchů mají zaoblené konce.
 function ventSheet(parent){
  const p=[],normals=[];
  const r=.587,x0=-1.705,x1=-1.119,a=-1.59,b=-1.332,w=.021,spacing=.092,count=3;
  const outer=(x,t)=>[x,r*Math.sin(t),-r*Math.cos(t)];
  function strip(t,u,l0,l1,h0,h1){
   for(const [x,v] of [[l0,t],[l1,u],[h1,u],[h1,u],[h0,t],[l0,t]]){
    p.push(...outer(x,v));normals.push(0,Math.sin(v),-Math.cos(v));
   }
  }
  function full(from,to){
   const n=Math.ceil((to-from)*72);
   for(let j=0;j<n;j++)strip(from+(to-from)*j/n,from+(to-from)*(j+1)/n,x0,x0,x1,x1);
  }
  function lip(t,u,x,y){
   const v0=outer(x,t),v1=outer(y,u);
   const inner=([x,y,z])=>[x,y*.977,z*.977];
   const q=V().subVectors(V(...v1),V(...v0)).cross(V().subVectors(V(...inner(v0)),V(...v0))).normalize();
   for(const v of [v0,v1,inner(v0),inner(v0),v1,inner(v1)]){
    p.push(...v);normals.push(...q.toArray());
   }
  }
  for(let i=0;i<4;i++){
   const center=(i+.5)*PI/2;
   let t=center-PI/4;
   for(let j=-count;j<=count;j++){
    const c=center+j*spacing/r;
    full(t,c-w/r);t=c-w/r;
    const vane=group(parent);vane.rotation.x=c-PI/2;
    const blade=roundBox(vane,zinc,b-a+.014,.008,.036,(a+b)/2,r+.011,-.008,.003);
    blade.rotation.x=.58;
    lip(t,t,b,a);
    let dx=0;
    for(let n=1;n<=10;n++){
     const theta=n*PI/10,u=c-w*Math.cos(theta)/r,d=w*Math.sin(theta);
     strip(t,u,x0,x0,a-dx,a-d);strip(t,u,b+dx,b+d,x1,x1);
     lip(t,u,a-dx,a-d);lip(u,t,b+d,b+dx);
     dx=d;t=u;
    }
    lip(t,t,a,b);
   }
   full(t,center+PI/4);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  const finish=zinc.clone();finish.side=T.DoubleSide;
  add(parent,geo,finish,0,0,0);
 }
 // Duté jho nechává volné mezery mezi cívkami hlavních a pomocných pólů.
 const shell=new T.CylinderGeometry(.585,.585,.693,112,1,true);
 shell.rotateZ(-PI/2);
 add(housing,shell,castIron,-.739,0,0);
 flange(housing,iron,-.739,.578,.553,.679).position.y=0;
 for(const x of [-1.104,-1.082]){
  flange(housing,frame,x,.603,.505,.017).position.y=0;
 }
 flange(housing,green,-1.093,.612,.505,.026).position.y=0;
 // Pevný větraný kryt na volném konci hřídele. Uvnitř se otáčí oběžné kolo.
 // Odstředivé kolo otevřené směrem ke kotvě, podle řezu EDIBON EMT4-S.
 // Záporné x je sací strana, kladné x ložiskový štít.
 const fan=group(shaft,.951),fanPaint=mat(0x363c40,.32,.29);
 fan.rotation.y=PI;fan.scale.set(.93,1.48,1.48);
 drum(fan,iron,0,.165,.357);
 drum(fan,steel,-.155,.172,.028);
 const dish=new T.LatheGeometry([
  [.15,-.098],[.173,-.098],[.181,-.09],[.181,.05],[.186,.066],
  [.198,.079],[.222,.087],[.449,.087],[.468,.083],[.476,.084],
  [.479,.089],[.479,.103],[.473,.109],[.216,.109],[.197,.114],
  [.178,.13],[.15,.13],[.15,-.098]
 ].map(([r,x])=>new T.Vector2(r,x)),96);
 dish.rotateZ(-PI/2);add(fan,dish,fanPaint);
 // Zakulacený náběh u oka kola a zesílená pata přímé lopatky.
 const profile=new T.Shape();
 profile.moveTo(.093,.209);
 profile.quadraticCurveTo(.057,.199,.037,.179);
 profile.lineTo(-.034,.179);
 profile.quadraticCurveTo(-.062,.181,-.073,.216);
 profile.lineTo(-.103,.294);
 profile.quadraticCurveTo(-.11,.316,-.11,.34);
 profile.lineTo(-.11,.439);
 profile.quadraticCurveTo(-.11,.463,-.087,.463);
 profile.lineTo(.091,.463);profile.closePath();
 const vane=new T.ExtrudeGeometry(profile,{depth:.011,bevelSize:.003,bevelThickness:.003,bevelSegments:3,curveSegments:6});
 const foot=new T.Shape();
 foot.moveTo(.088,.006);foot.lineTo(.068,.006);
 foot.quadraticCurveTo(.086,.008,.088,.026);foot.closePath();
 const fillet=new T.ExtrudeGeometry(foot,{depth:.237,bevelEnabled:false,curveSegments:5});
 for(let j=0;j<12;j++){
  const blade=group(fan);blade.rotation.x=PI/12+j*PI/6;
  add(blade,vane,fanPaint,0,0,-.0055);
  for(const s of [-1,1]){
   const root=add(blade,fillet,fanPaint,0,.218,0);
   root.rotation.x=-PI/2;root.scale.y=s;
  }
 }
 drum(fan,steel,.184,.131,.036);
 // Sání od vinutí, výdech po obvodu kola.
 // Prstenec odděluje sání od výtlaku, ložiskový štít je až za ventilátorem.
 flange(housing,green,-1.19,.551,.503,.171).position.y=0;
 flange(housing,frame,-1.307,.554,.368,.022).position.y=0;
 flange(housing,green,-1.326,.391,.366,.043).position.y=0;
 for(let i=0;i<4;i++){
  const t=i*PI/2;
  flange(band,green,-1.486,.558,.496,.4,t-.119,.238).position.y=0;
 }
 for(const x of [-1.677,-1.135])flange(band,frame,x,.577,.489,.058).position.y=0;
 flange(housing,green,-1.698,.581,.218,.048).position.y=0;
 flange(housing,frame,-1.699,.251,.18,.1).position.y=0;
 flange(housing,steel,-1.70,.181,.113,.081).position.y=0;
 flange(housing,frame,-1.759,.214,.098,.032).position.y=0;
 circle(6,.465,(y,z)=>bolt(housing,-1.737,y,z,true));
 ventSheet(band);
 for(const x of [-1.699,-1.126])flange(band,edge,x,.59,.576,.01).position.y=0;
 // Pás s pákovým uzávěrem zakrývá okna kartáčů nad komutátorem.
 for(let i=0;i<4;i++){
  const t=(i+.5)*PI/2;
  flange(housing,green,-.13,.554,.484,.527,t-.164,.328).position.y=0;
 }
 flange(housing,frame,.127,.558,.167,.039).position.y=0;
 drum(housing,frame,.164,.158,.063);
 circle(4,.122,(y,z)=>bolt(housing,.201,y,z,true));
 // Okénka pod kartáči jsou děrovaná v pěti řadách.
 const perforated=new T.Group();
 brushCover.add(perforated);
 function coverStrip(x,width,start,arc){
  const geo=new T.CylinderGeometry(.582,.582,width,Math.max(2,Math.ceil(arc*24)),1,true,start,arc);
  geo.rotateZ(-PI/2);
  add(perforated,geo,castIron,x,0,0);
 }
 for(const start of [.31,PI+.31]){
  coverStrip(-.1275,.535,start,PI-.62);
  for(const x of [-.35,.095])coverStrip(x,.09,start-.62,.62);
  for(let i=0;i<=5;i++)coverStrip(-.298+i*.068,.017,start-.62,.62);
  for(let j=0;j<=8;j++)coverStrip(-.1275,.345,start-.62+j*.075,.02);
 }
 flange(brushCover,zinc,-.349,.594,.566,.091).position.y=0;
 flange(brushCover,edge,-.301,.597,.566,.012).position.y=0;
 flange(brushCover,zinc,.136,.59,.567,.016).position.y=0;
 for(const angle of [-.39,.76]){
  for(const x of [-.251,.015]){
   const latch=group(brushCover,x);latch.rotation.x=angle;
   for(const z of [-.116,.086]){
    roundBox(latch,frame,.085,.033,.059,0,.596,z,.006);
    bar(latch,steel,[-.048,.616,z],[.048,.616,z],.007);
   }
   roundBox(latch,green,.064,.023,.155,0,.625,.028,.005).rotation.x=.099;
   for(const dx of [-.034,.034])bar(latch,frame,[dx,.614,-.118],[dx,.638,.059],.006);
  }
 }
 // Na plášti jsou vidět jen dvojice nad hlavními póly.
 function poleFixings(angle){
  const row=group(fasteners);row.rotation.x=angle;
  const r=.036;
  for(const side of [-1,1]){
   const x=poleCenter+side*.094;
   radialBar(row,iron,[x,.453,0],[x,.607,0],.49*r);
   radialBar(row,recess,[x,.58,0],[x,.592,0],1.27*r,28);
   radialBar(row,head,[x,.592,0],[x,.6,0],1.15*r,28);
   radialBar(row,driveSteel,[x,.599,0],[x,.631,0],r,6);
   radialBar(row,steel,[x,.631,0],[x,.635,0],.885*r,6);
  }
 }
 for(const angle of [.454,1.119]){
  const tab=group(housing,poleCenter);tab.rotation.x=angle;
  box(tab,cream,.28,.013,.155,0,.59,0);
  tag(tab,0,.598,0,.258,.102,angle<1?'DYNAMO':'110 V   10 A','#e7d6ac','#443e33');
 }
 // Zvedací oko s plochou patkou.
 const hook=group(housing,poleCenter);
 roundBox(hook,green,.238,.072,.118,0,.601,0,.015);
 flange(hook,green,0,.12,.064,.071).position.y=.706;
 box(hook,green,.083,.061,.238,0,.627,0);
// @endgallery
// @gallery dynamoRotor
 // Hřídel prochází spojkou a končí pod víkem na straně kartáčů.
 drum(shaft,steel,1.663,.116,3.056);
 drum(shaft,iron,.338,.15,.117);
 const bearing=group(motor,.122);
 flange(bearing,steel,0,.174,.098,.064).position.y=0;
 flange(bearing,iron,-.035,.151,.112,.006).position.y=0;
 const poleCount=4;
 const {pitch,commX,commRadius,lamination}=measurementArmature({T,armature,core,slate,brass,iron,mat,add,cyl,V,poles:poleCount,slots:48});
 // Odběžná hrana je v místních souřadnicích držáku na straně +y.
 const brushHalf=.008,brushWidth=.057,edgeAngle=Math.asin(brushHalf/commRadius);
// @endgallery
 const flashes=[];
 const lightSpot=document.createElement('canvas');lightSpot.width=lightSpot.height=96;
 const lightCtx=lightSpot.getContext('2d'),glow=lightCtx.createRadialGradient(48,48,0,48,48,48);
 for(const [r,color] of [[0,'#ffffed'],[.13,'#fff2bb'],[.32,'#ffb13caa'],[.6,'#ff621039'],[1,'#ff430000']])glow.addColorStop(r,color);
 lightCtx.fillStyle=glow;lightCtx.fillRect(0,0,96,96);
 const spot=new T.CanvasTexture(lightSpot);spot.colorSpace=T.SRGBColorSpace;
 function brushFlash(brush,side){
  // Záblesky mají vlastní průhlednost, nezahrnujeme je do materiálů držáku.
  const emitter=group(internals);emitter.rotation.x=brush.rotation.x;
  const root=group(emitter,commX,brushHalf,commRadius*Math.cos(edgeAngle));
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
  // Úhel vůči kostře dynama. Od hrany kartáče odečteme půl šířky spáry.
  const direction=Math.sign(point?.n??0);
  const steps=(direction*(-armature.rotation.x)-edgeAngle)/pitch+.04;
  const event=Math.floor(steps),progress=steps-event;
  const strength=point?.n?Math.min(1,Math.abs(point.i)/10)*Math.min(1,transparency*3)*Math.max(0,Math.min(1,(.58-transparency)/.12)):0;
  for(const {root,halo,hot,side} of flashes){
   // Krátký dosvit zachová čitelnost i při více lamelách během jednoho snímku.
   const variation=.72+.28*Math.sin(event*2.39+side*1.7);
   const intensity=strength*variation*Math.exp(-progress*1.5);
   root.visible=intensity>.025;
   if(!root.visible)continue;
   root.position.x=commX+.4*brushWidth*Math.sin(event*1.72+side);
   root.position.y=direction*brushHalf;
   root.scale.set(1,direction*(.55+.85*variation),.8+.55*variation);
   halo.scale.setScalar(.084+.068*intensity);
   halo.material.opacity=Math.min(1,2.65*intensity);
   hot.opacity=Math.min(1,3.15*intensity);
  }
 }
// @gallery dynamoPoles
 // Vinutí na jádře má zaoblené rohy a ploché hrany izolovaných pásů.
 const coilPaint=enamel(0xb7552a,.51,.28,.31),varnish=mat(0x632717,.29,.45);
 const insulation=mat(0x355d39,.12,.48),poleSteel=mat(0x383e41,.63,.36);
 const seriesPaint=enamel(0xda762f,.59,.26,.25);
 // Geometrii jednoho závitu sdílejí všechny čtyři póly daného druhu.
 function poleTurn(half,depth,small=false){
  const corner=small ? .025 : .042;
  const outline=new T.Shape();
  function rectangle(path,x,z,r){
   path.moveTo(x-r,z);path.lineTo(-x+r,z);path.absarc(-x+r,z-r,r,PI/2,PI);
   path.lineTo(-x,-z+r);path.absarc(-x+r,-z+r,r,PI,1.5*PI);
   path.lineTo(x-r,-z);path.absarc(x-r,-z+r,r,1.5*PI,2*PI);
   path.lineTo(x,z-r);path.absarc(x-r,z-r,r,0,PI/2);
   return path;
  }
  rectangle(outline,.369,half,corner);
  outline.holes.push(rectangle(new T.Path(),.333,small ? .041 : .11,.009));
  const turn=new T.ExtrudeGeometry(outline,{depth,bevelSegments:2,bevelThickness:.0008,bevelSize:.0008,curveSegments:6});
  turn.rotateX(-PI/2);
  return turn;
 }
 const mainTurn=poleTurn(.151,.0058),seriesTurn=poleTurn(.174,.016);
 const separator=poleTurn(.177,.006),liner=poleTurn(.15,.006),auxTurn=poleTurn(.068,.023,true);
 const spread=PI/poleCount;
 function poleWindings(pole,small){
  if(small){
   for(let k=0;k<6;k++)add(pole,auxTurn,k===0||k===5?varnish:copper,-.73,.383+k*.026,0);
   return;
  }
  // Sériová cívka je součástí hlavního pólu i při rozpojených D1 a D2.
  const series=group(pole),main=group(pole);
  series.name='Sériové vinutí D1–D2';
  main.name='Hlavní budicí vinutí F1–F2';
  for(let k=0;k<3;k++)add(series,seriesTurn,seriesPaint,-.73,.382+k*.019,0);
  add(pole,separator,insulation,-.73,.439,0);
  add(pole,liner,insulation,-.73,.529,0);
  for(let k=0;k<10;k++)add(main,mainTurn,coilPaint,-.73,.448+k*.008,0);
 }
 // Jeden uhlík s pružným přívodem na každém ze čtyř ramen.
 const brushGear=group(internals);
 flange(brushGear,steel,-1.578,.365,.327,.019).position.y=0;
 function brushArm(angle,index){
  const brush=group(brushGear);brush.rotation.x=angle-PI/2;
  bar(brush,bakelite,[-1.563,0,.351],[-1.503,0,.351],.036);
  bar(brush,brass,[-1.567,0,.351],[-1.55,0,.351],.041);
  bar(brush,steel,[-1.607,0,.351],[-1.565,0,.351],.023,6);
  // Krátká radiální šachta, jeden uhlík a přímý přítlak pružinou.
  const holder=group(brush,commX,0,commRadius);
  const reach=commX+1.52;
  roundBox(brush,steel,.044,.053,.138,-1.52,0,.303,.006);
  roundBox(brush,steel,reach,.032,.043,commX-reach/2,.037,.24,.004);
  for(const s of [-1,1])bar(brush,steel,[-1.606,s*.041,.35],[-1.583,s*.041,.35],.011,6);
  box(holder,graphite,brushWidth,2*brushHalf,.073,0,0,.0365).name='Uhlík';
  for(const s of [-1,1]){
   box(holder,brass,.065,.006,.054,0,s*.012,.047);
   box(holder,brass,.004,.03,.054,s*.031,0,.047);
   box(holder,steel,.008,.043,.095,s*.037,0,.07);
  }
  roundBox(holder,steel,.085,.014,.089,0,.023,.069,.004);
  radialBar(holder,graphite,[0,0,.117],[0,0,.143],.045,32);
  radialBar(holder,bakelite,[0,0,.14],[0,0,.15],.046,32);
  box(holder,slate,.064,.006,.002,0,0,.15);
  const helix=[];
  for(let k=0;k<=48;k++){
   const a=k*PI/4;
   helix.push(V(.011*Math.cos(a),.011*Math.sin(a),.074+.044*k/48));
  }
  add(holder,new T.TubeGeometry(new T.CatmullRomCurve3(helix),72,.0023,6,false),steel);
  radialBar(holder,brass,[0,0,.071],[0,0,.075],.017);
  radialBar(holder,brass,[.021,.029,.095],[.021,.044,.095],.011,6);
  const lead=[V(.019,0,.072),V(.022,-.016,.098),V(.023,.007,.108),V(.021,.036,.095)];
  add(holder,new T.TubeGeometry(new T.CatmullRomCurve3(lead),22,.004,7,false),copper);
// @endgallery
  brushFlash(brush,index);
// @gallery dynamoBrushes
 }
 // Po devadesáti stupních se opakuje hlavní pól, pomocný pól a rameno kartáčů.
 for(let j=0;j<poleCount*2;j++){
  const small=j%2===1,angle=poleAngle-PI/2+j*spread;
  const pole=group(field);pole.rotation.x=angle;
  pole.name=(small?'Pomocný pól ':'Hlavní pól ')+(Math.floor(j/2)+1);
  if(!small)poleFixings(angle);
  roundBox(pole,poleSteel,.66,.205,small ? .076 : .214,poleCenter,.468,0,.006);
  poleWindings(pole,small);
  const halfArc=small ? .098 : .49;
  flange(pole,lamination,poleCenter,.371,.329,.718,PI/2-halfArc,2*halfArc).position.y=0;
  if(!small)brushArm(angle,j/2);
 }
 const sockets=new Map(),targets=[];
 function jack(id,x,y,z,color,front=false,parent=rack){
  const pos=post(parent,x,y,z,color,front);sockets.set(id,{pos,front});
  for(const part of parent.children.slice(-4)){part.userData.jack=id;targets.push(part)}
 }
 // Jediná svorkovnice. I nezapojené konce sériového vinutí zůstávají přístupné.
 const terminals=group(assembly);
 roundBox(terminals,green,.92,.36,.48,1.97,.754,.97,.058);
 roundBox(terminals,bakelite,1.06,.104,.472,1.97,.897,1.193,.02);
 for(const [x,prefix] of [[1.63,'F'],[1.97,'A'],[2.31,'D']]){
  for(const side of [-1,1]){
   const id=prefix+(side<0?'1':'2');
   jack(id,x,.954,1.203+side*.119,side<0?red:black,false,terminals);
   tag(terminals,x+.114,.953,1.203+side*.119,.102,.082,id,'#f3ede0','#153539');
  }
 }
// @endgallery
 panel(-2.87,1.08,'Softstartér',starter);
 const lamp=mat(0x184232);
 roundBox(starter,slate,.904,.052,.737,-2.87,.519,2.89);
 const bars=Array.from({length:10},(_,i)=>roundBox(starter,lamp.clone(),.057,.008,.30,-3.22+i*.078,.549,2.89,.003));
 const source=group(rack),rheostat=group(rack);
 panel(-1.64,1.19,'Buzení',source);
 const rbX=-2.41;
 casing(rheostat,1.35,.478,1.12,rbX,4.39);
 tag(rheostat,rbX,.506,4.821,1.11,.16,'Reostat Rb');
 for(const s of [-1,1]){
  const id=s<0?'R1':'R2';
  jack(id,rbX+s*.39,.51,3.994,black,false,rheostat);
  tag(rheostat,rbX+s*.142,.507,3.994,.19,.132,id);
 }
 panel(2.51,1.895,'Zátěž');
 const meters=[];
 for(const [x,w,id] of [[-1.64,.35,'B'],[-.335,.33,'I'],[.915,.33,'V'],[2.51,.691,'Z']]){
  for(const s of [-1,1]){
   const parent=id==='B'?source:rack;
   const row=id==='V'?2.405:id==='I'||id==='Z'?2.59:2.481;
   jack(id+(s<0?'+':'-'),x+s*w,.51,row,s<0?red:black,false,parent);
   tag(parent,x+s*(w-.182),.507,row,.132,.131,s<0?'+':'−');
  }
  if(id==='I'||id==='V'){
   const label=id==='I'?'A':'V';
   panel(x,1.16,id==='I'?'Ampérmetr':'Voltmetr');
   meters.push(tag(rack,x,.509,3.002,1.026,.536,label));
  }
 }
 const fieldKnob=add(source,new T.CylinderGeometry(.209,.237,.18,48),graphite,-1.64,.59,3);
 const fieldMark=group(source,-1.64,.686,3);
 box(fieldMark,cream,.019,.009,.147,0,0,-.116);
 for(let i=0;i<=10;i++){
  const a=(i/10-.5)*1.5*PI;
  box(source,slate,.013,.012,.06,-1.64+.3*Math.sin(a),.51,3-.3*Math.cos(a)).rotation.y=-a;
 }
 function slide(parent,id,x,travel,paint){
  const z=id==='rb'?4.546:3.128;
  roundBox(parent,steel,travel+.27,.041,.197,x,.528,z,.009);
  roundBox(parent,slate,travel+.15,.031,.087,x,.547,z,.007);
  for(let i=0;i<=10;i++){
   const tick=x+travel*(i/10-.5);
   box(parent,black,.014,.009,i%5?.064:.115,tick,.51,z-.192);
   if(i%5===0)tag(parent,tick,.509,z-.339,.289,.144,i===5?'50 %':String(i*10));
  }
  const handle=group(parent,x,.562,z);
  roundBox(handle,iron,.205,.05,.255,0,.022,0,.011);
  roundBox(handle,paint,.163,.125,.279,0,.098,0,.022);
  box(handle,cream,.018,.006,.224,0,.162,0);
  return {parent,id,x,travel,z,handle};
 }
 const slides=[slide(rheostat,'rb',rbX,.8,enamel(0x008164,0,1,0)),slide(rack,'load',2.51,1.38,red)];

 // Pákový vypínač. Živý je středový čep a pravá čelist, levá je volná.
 casing(rack,3.18,.478,1.04,0,4.39);
 tag(rack,0,.506,4.74,1.53,.252,'Vypínač K');
 const knife=group(rack,0,.501,4.34);
 const resin=enamel(0x171518,.09,.24,.62),nickel=mat(0xc3b9a2,.81,.24);
 const strip=new T.Shape();
 strip.moveTo(-.93,-.131);strip.lineTo(.93,-.131);
 strip.absarc(.93,0,.131,-PI/2,PI/2,false);strip.lineTo(-.93,.131);
 strip.absarc(-.93,0,.131,PI/2,1.5*PI,false);
 for(const x of [-.93,-.31,.93]){
  const hole=new T.Path();hole.absarc(x,0,.058,0,PI*2,true);strip.holes.push(hole);
 }
 const body=new T.ExtrudeGeometry(strip,{depth:.116,bevelSegments:4,bevelSize:.011,bevelThickness:.011,curveSegments:20});
 add(knife,body,resin,0,.011,0).rotation.x=-PI/2;
 for(const side of [-1,1]){
  const key=side<0?'K1':'K2';
  jack(key,side*1.345,.51,4.235,black);
  tag(rack,side*1.345,.506,4.538,.28,.17,key);
 }
 const pivot=.263,jaw=.602;
 for(const sign of [-1,0,1]){
  const x=sign*jaw,screw=x+(sign||1)*.177;
  roundBox(knife,nickel,.336,.016,.147,(x+screw)/2,.145,0,.003);
  bar(knife,steel,[screw,.15,0],[screw,.181,0],.053,32);
  box(knife,slate,.084,.002,.009,screw,.181,0).rotation.y=.3+x;
  // Křídelka z jednoho pásku s vyhnutými náběhy.
  for(const s of [-1,1]){
   const path=new T.Shape();
   const cheek=sign?[[.15,.066],[.223,.051],[.285,.016],[.319,.046],[.312,.059],[.282,.034],[.23,.067],[.15,.082]]:
    [[.15,.021],[.289,.021],[.289,.04],[.15,.04]];
   cheek.forEach(([h,z],i)=>path[i?'lineTo':'moveTo'](-s*z,h));
   path.closePath();
   const g=new T.ExtrudeGeometry(path,{depth:.133,bevelSize:.003,bevelThickness:.003,bevelSegments:2});
   add(knife,g,nickel,x-.0665).rotation.y=PI/2;
  }
 }
 bar(knife,steel,[0,pivot,-.052],[0,pivot,.052],.034,32);
 bar(knife,nickel,[0,pivot,.05],[0,pivot,.06],.043,32);
 box(knife,iron,.052,.009,.002,0,pivot,.061).rotation.z=.64;
 const lever=group(knife,0,pivot,0),openAngle=PI*.325;
 lever.rotation.z=openAngle;
 roundBox(lever,steel,.856,.102,.034,.379,0,0,.006);
 // Soustružená izolovaná rukojeť s prstencem a zakulaceným koncem.
 const gripProfile=[[0,.733],[.097,.733],[.106,.74],[.106,.793],[.1,.803],[.083,.81],[.079,1.051],
  [.076,1.075],[.063,1.10],[.044,1.118],[.023,1.128],[0,1.131]];
 add(lever,new T.LatheGeometry(gripProfile.map(([r,x])=>new T.Vector2(r,x)),48),resin).rotation.z=-PI/2;

 // Oba konce výboje drží na kovu. Díly kanálu se během pohybu jen přemísťují.
 const discharge=group(knife),hot=new T.MeshBasicMaterial({color:0xfffbe0,toneMapped:false});
 const corona=new T.MeshBasicMaterial({color:0xff7108,transparent:true,depthWrite:false,toneMapped:false});
 const joint=V(0,1,0),delta=V(),start=V(),end=V();
 const plasma=Array.from({length:12},()=>[hot,corona].map(m=>{
  const part=add(discharge,new T.CylinderGeometry(1,1,1,7),m);
  part.castShadow=part.receiveShadow=false;return part;
 }));
 const halos=Array.from({length:3},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:spot,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  discharge.add(sprite);return sprite;
 });
 discharge.visible=false;
 let flash=0,age=0,moveTime=0;
 function animateKnife(now){
  const dt=moveTime?Math.min(.065,(now-moveTime)/1000):.016;
  moveTime=now;
  const target=point?.closed?0:openAngle;
  const angle=lever.rotation.z+=Math.max(-5*dt,Math.min(3.2*dt,target-lever.rotation.z));
  const gap=angle>.165,life=.16+.24*flash;
  if(gap)age+=dt;
  if(!target||age>=life)flash=0;
  discharge.visible=!!flash&&gap&&rack.visible;
  if(discharge.visible){
   const q=flash*(1-.65*age/life),r=.007+.012*q;
   const length=jaw*Math.cos(angle)+.058*Math.sin(angle);
   const x=length*Math.cos(angle)+.05*Math.sin(angle),y=pivot+length*Math.sin(angle)-.05*Math.cos(angle);
   const jitter=Math.min(.05,Math.max(0,y-.3)*.17);
   start.set(jaw,.316,.04);
   corona.opacity=.26+.26*q;
   for(const [i,pair] of plasma.entries()){
    const t=(i+1)/plasma.length,bend=Math.sin(t*PI)*jitter;
    end.set(jaw+(x-jaw)*t+bend*(Math.random()+.4),.316+(y-.316)*t+bend*(Math.random()+1.3),.04-.024*t+bend*Math.random());
    delta.subVectors(end,start);
    const h=delta.length();
    delta.normalize();
    for(const [j,part] of pair.entries()){
     part.position.lerpVectors(start,end,.5);part.quaternion.setFromUnitVectors(joint,delta);
     part.scale.set(r*(1+1.6*j),h+.009,r*(1+1.6*j));
    }
    start.copy(end);
    if(i===5)halos[1].position.copy(end);
   }
   halos[0].position.set(jaw,.319,.04);halos[2].position.copy(end);
   for(const sprite of halos){sprite.scale.setScalar(.23+.35*q);sprite.material.opacity=.6+q*.4}
  }
  if(angle!==target||flash)queue();
 }

 const paints=new Map();
 function route(edges){
  for(const o of [...leads.children]){leads.remove(o);o.geometry.dispose()}
  const level=new Map();
  function end(id){
   const [x,y,z]=sockets.get(id).pos,offset=level.get(id)||0;
   level.set(id,offset+.17);return [x,y+offset,z];
  }
  // Měřicí odbočky patří do horní zdířky i po ručním zapojení v opačném pořadí.
  const layer=edge=>edge.some(id=>id.startsWith('V'))?2:edge.some(id=>/^[FBR]/.test(id))?0:1;
  const ordered=edges.slice().sort((a,b)=>layer(a)-layer(b));
  for(const [j,edge] of ordered.entries()){
   if(!edge.every(id=>sockets.has(id)))continue;
   let [a,b]=edge.map(end);
   if(a[1]<b[1]||(a[1]===b[1]&&a[2]>b[2]))[a,b]=[b,a];
   const color=dynamoColor(edge);
   if(!paints.has(color))paints.set(color,mat(Number('0x'+color.slice(1)),.11,.42));
   const [x,y,z]=a,[u,v,w]=b,lane=(j%5)*.084;
   let via;
   const key=dynamoKey(edge);
   if(key==='I+|V+'||key==='V-|Z-'){
    // Oblouk za řadou zdířek, vývod ze stohované zástrčky do strany.
    const back=key==='I+|V+'?2.16:2.035;
    via=[[x,y+.21,z-.12],[x,y+.22,back],[(x+u)/2,.716,back-.08],
     [u,v+.25,back],[u,v+.235,w-.09]];
   }else if(key==='I-|K1'){
    // K pravému okraji ampérmetru a před jeho stupnicí k levému kontaktu K.
    via=[[x,y+.225,z+.08],[.23,.8,2.788],[.28,.68,3.54],
     [.14,.669,3.804],[-.65,.636,3.83],[-1.21,.751,3.94],[u,v+.25,w-.1]];
   }else if(key==='K2|Z+'){
    const gap=1.524;
    const turn=(px,py,pz)=>pz>3.9?
     [[px,py+.235,pz-.062],[gap,.735,3.874]]:
     [[px,py+.22,pz+.09],[px+(gap-px)*.44,.835,pz+.168],[gap,.76,2.79]];
    via=[...turn(x,y,z),[gap,.624,3.29],...turn(u,v,w).reverse()];
   }else if(key==='A1|I+'){
    via=[[x-.115,y+.225,z+.034],[1.82,1.59,1.54],[.38,1.23,1.98],
     [u+.21,v+.24,w-.26],[u+.11,v+.15,w-.047]];
   }else if(key==='B+|R1'){
    via=[[x,y+.235,z+.1],[-2.39,.865,2.82],[-2.57,.82,3.42],[u,v+.23,w-.12]];
   }else if(key==='A1|R1'){
    via=[[x+.105,y+.184,z+.01],[2.015,1.855,1.33],[1.38,1.89,1.46],[-1.9,1.25,1.69],[-2.65,.84,2.4],[u,v+.25,w-.16]];
   }else if(key==='A2|F2'){
    const sign=Math.sign(u-x);
    via=[[x+.095*sign,y+.166,z+.033],[(x+u)/2,y+.2,z+.045],[u-.095*sign,v+.166,w+.033]];
   }else if(edge.includes('R2')&&z<1.6){
    via=[[x,y+.29,z+.09],[x-.4,1.34,1.53],[-1.42,.998,1.68],
     [-2.204,.834,2.03],[-2.284,.707,2.73],[-2.254,.684,3.59],[u,v+.23,w-.1]];
   }else if(edge.includes('R1')||edge.includes('R2')){
    via=[[x,y+.25,z],[(x+u)/2,1.21+lane,(z+w)/2],[u,v+.25,w]];
   }else if(z>3.9||w>3.9){
    const channel=(z>3.9?x:u)<0?-.95:1.524;
    const turn=(x,y,z)=>z>3.9?[[x,y+.26,z],[channel,.77,3.88]]:[[x,y+.27,z],[channel,.81,2.52]];
    via=[...turn(x,y,z),[channel,.624,3.2],...turn(u,v,w).reverse()];
   }else if(z<1.6&&w<1.6){
    via=[[x,y+.32,z+.05],[(x+u)/2,1.54+lane,1.65],[u,v+.32,w+.05]];
   }else if(z<1.6&&edge.includes('Z-')){
    via=[[x,y+.218,z+.116],[x+.42,1.23,1.623],[u+.188,.853,1.89],
     [u+.189,v+.22,w-.205],[u+.106,v+.15,w-.047]];
   }else if(z<1.6){
    via=[[x,y+.215,z+.106],[x,1.16+lane,1.61],[u,.90,1.87],
     [u,v+.20,w-.25],[u,v+.15,w-.106]];
   }
   else via=[[x,y+.309,z],[x,.79,2.029-lane],[(x+u)/2,.34+lane,1.675-lane],[u,.79,2.029-lane],[u,v+.29,w]];
   cable(a,b,paints.get(color),via,false,false,.027);
  }
  queue();
 }
 const covers=measurementLayer(brushCover,band,guard),bolts=measurementLayer(fasteners);
 const skin=measurementLayer(housing,terminals),driveSkin=measurementLayer(casting,supplyCable,coupling),ironParts=measurementLayer(pack);
 const rotorSheets=measurementLayer(rotorStack),rotorEnd=measurementLayer(fanSide,wheel);
 const copperParts=measurementLayer(coils),gear=measurementLayer(brushGear,bearing),poles=measurementLayer(field),rotorIron=measurementLayer(core);
 function shield(value){
  const fade=(a,b)=>Math.max(0,Math.min(1,(b-value)/(b-a)));
  transparency=value/100;
  // Kryt zůstává v provozní poloze i při průhledu na kartáče.
  covers(fade(0,28));bolts(fade(60,73));skin(fade(29,58));driveSkin(fade(0,58));
  ironParts(fade(43,70));gear(fade(46,58));poles(fade(62,82));copperParts(fade(69,88));rotorIron(fade(85,100));rotorSheets(fade(89,100));
  updateDriveVisibility();queue();
 }
 let driveView=false;
 function updateDriveVisibility(){
  // V pohledu na pohon odkryj čela tyčí, pak vrať oba kruhy celé klece.
  rotorEnd(driveView?Math.min(1,Math.max(0,(.85-transparency)/.1,(transparency-.90)/.09)):1);
  starter.visible=rack.visible||(driveView&&transparency<.58);
  supplyCable.visible=starter.visible&&transparency<.58;
  leads.visible=rack.visible&&transparency<.58;
 }
 let camera=perspective,az,el,d,radius,request=0,last=null,point=null,frontView=false;
 const center=V(),pointers=new Map();
 function queue(){if(!request)request=requestAnimationFrame(render)}
 function render(now){
  request=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dt=last?Math.min(.08,(now-last)/1000):0;last=now;
  animateKnife(now);
  shaft.rotation.x+=dt*(point?.n||0)*PI/180;armature.rotation.x=-shaft.rotation.x;
  const pr=Math.min(3.25,Math.max(2.45,devicePixelRatio||1),Math.sqrt(pixelBudget/(w*h)),maxSide/Math.max(w,h));
  if(surface.width!==Math.floor(w*pr)||surface.height!==Math.floor(h*pr)){
   gl.setDrawingBufferSize(w,h,pr);
   if(presentFrame){canvas.width=surface.width;canvas.height=surface.height}
  }
  const aspect=w/h;camera=frontView?orthographic:perspective;
  if(frontView){
   camera.top=.32*d*Math.max(1,1/aspect);camera.bottom=-camera.top;
   camera.right=.32*d*Math.max(1,aspect);camera.left=-camera.right;
   radius=6;
  }else{camera.aspect=aspect;radius=d*Math.max(1.168,1.39/aspect)}
  camera.updateProjectionMatrix();
  camera.position.copy(center).add(V(radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)));
  camera.lookAt(center);

  vibration.render(now,frontView,.95);commutation();gl.render(scene,camera);
  if(presentFrame)presentFrame.drawImage(surface,0,0);
  if(point?.n||point?.ramp)queue();
 }
 function view(id){
  frontView=id==='front3';driveFeet.visible=drive.visible=driveRotor.visible=!frontView;rack.visible=id==='home3'||id==='switch3';
  driveView=id==='pm3';updateDriveVisibility();
  const [x,z,a,e,distance]=({
   home3:[0,1.93,.19,.72,10.94],switch3:[0,4.35,-.24,.43,3.87],focus3:[1.83,0,.67,.39,5.48],rotor3:[2.21,0,.35,.23,4.12],
   front3:[1.97,0,PI/2,0,4.59],pm3:[-1.64,0,-.758,.417,4.99]
  })[id];
  center.set(x,id==='switch3' ? .846:axis,z);az=a;el=e;d=distance;queue();
 }
 function pointerRay(e){
  const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
  return ray;
 }
 function railPosition(e,{x:railX,travel,z:railZ},grab=false){
  const ray=pointerRay(e).ray,p=V();
  const dist=ray.distanceSqToSegment(V(railX-travel/2,.646,railZ),V(railX+travel/2,.646,railZ),null,p);
  if(grab&&dist>.19**2)return null;
  return 100*((p.x-railX)/travel+.5);
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  if(!pointers.size&&rack.visible&&!e.shiftKey){
   const hit=source.visible&&pointerRay(e).intersectObjects([fieldKnob])[0];
   if(hit){
    const dial='ib';
    pointers.set(e.pointerId,{dial,x:e.clientX,y:e.clientY,start:loadControl.position(dial),moved:true});
    canvas.setPointerCapture(e.pointerId);return;
   }
  }
  if(!pointers.size&&rack.visible&&!e.shiftKey){
   for(const rail of slides){
    if(!rail.parent.visible||!loadControl.enabled(rail.id))continue;
    const pos=railPosition(e,rail,true);
    if(pos===null)continue;
    const current=100*loadControl.position(rail.id);
    const offset=Math.abs(pos-current)<8?current-pos:0;
    pointers.set(e.pointerId,{rail,offset,moved:true});
    canvas.setPointerCapture(e.pointerId);
    if(!offset)loadControl.set(rail.id,pos);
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
   if(loadControl.enabled(before.rail.id))loadControl.set(before.rail.id,railPosition(e,before.rail)+before.offset);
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
  if(!before||before.moved||(!rack.visible&&!terminals.visible))return;
  if(rack.visible&&pointerRay(e).intersectObject(knife,true).some(hit=>hit.object.parent!==discharge)){
   loadControl.toggleKnife();return;
  }
  const hit=pointerRay(e).intersectObjects(targets.filter(o=>o.parent.visible))[0];if(hit)pick(hit.object.userData.jack);
 };
 function zoom(f){d=Math.max(1.3,Math.min(25,d*f));queue()}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.9)};
 const observer=new ResizeObserver(queue);observer.observe(canvas);view('home3');
 window.addEventListener('pagehide',()=>{
  observer.disconnect();cancelAnimationFrame(request);environment.dispose();mapGrain.dispose();
  spot.dispose();for(const sprite of halos)sprite.material.dispose();for(const flash of flashes)flash.halo.material.dispose();
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  gl.dispose();
 },{once:true});
 return {route,zoom,view,shield,spark(q){age=0;flash=q;queue()},update(p){
  if(p.closed!==point?.closed){moveTime=0;flash=0;age=0}
  point=p;vibration.set(point.stress);
  source.visible=p.k<3;
  if(source.visible)fieldMark.rotation.y=(.5-p.field/100)*1.5*PI;
  for(const rail of slides)if(rail.parent.visible)rail.handle.position.x=rail.x+rail.travel*((rail.id==='load'?p.setting:p.rb)/100-.5);
  meters[0]({value:p.ammeter,scale:10,signed:true});meters[1]({value:p.voltmeter,scale:120,signed:true});
  bars.forEach((b,i)=>b.material.emissive.setHex(p.ramp*10>i?0x17ed8b:0));
  queue();
 }};
}
