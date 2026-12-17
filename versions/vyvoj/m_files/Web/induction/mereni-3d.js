/* Parametrická sestava: obecný patkový kroužkový motor, ne CAD konkrétního výrobce. */
'use strict';
function mountMotor(canvas){
 const T=THREE;
 // Při přesunu do dialogu může dotykový WebKit skrýt vrstvu WebGL.
 // Povrch WebGL proto zůstává na místě a do panelu předává hotový snímek.
 const touchWebKit=(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&
  /AppleWebKit/.test(navigator.userAgent)&&!/Chrom(?:e|ium)\//.test(navigator.userAgent);
 const presentFrame=touchWebKit?canvas.getContext('2d',{alpha:false}):null;
 const surface=presentFrame?document.createElement('canvas'):canvas;
 const gl=new T.WebGLRenderer({canvas:surface,antialias:true});gl.setPixelRatio(Math.min(2.5,Math.max(1.75,window.devicePixelRatio||1)));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,60);
 const {environment,key}=measurementLighting(gl,scene,1,[[8,.42,[0,-1.7,4.6],3.7],[.52,4,[-4,.7,1.8],4.7]]);
 const mat=(color,metalness=.1,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const enamel=(color,metalness,roughness,clearcoat)=>new T.MeshPhysicalMaterial({
  color,metalness,roughness,clearcoat,clearcoatRoughness:.16
 });
 const paint=enamel(0x153f87,.23,.265,.57),rim=enamel(0x224569,.38,.28,.46),dark=mat(0x26323b,.5),steel=mat(0x8e979e,.86,.265),iron=mat(0x303d46,.42),copper=mat(0xc36528,.58,.235),bronze=mat(0xaa7848,.71,.265),plate=mat(0x657680,.41,.31),rubber=mat(0x30342f),orange=enamel(0xa63d14,.23,.27,.54),ivory=mat(0xffe6b5);
 const outer=new T.Group(),axle=new T.Group(),inside=new T.Group(),lock=new T.Group(),power=new T.Group();const assembly=new T.Group();scene.add(assembly,power);assembly.add(outer,inside,axle,lock);
 function add(parent,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const box=(p,m,w,h,d,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function cyl(p,m,r1,r2,d,x,y,z,n=64){const o=add(p,new T.CylinderGeometry(r1,r2,d,n),m,x,y,z);o.rotation.z=-Math.PI/2;return o}
 function bolt(p,x,y,z,a=false){const o=add(p,new T.CylinderGeometry(.038,.038,.03,6),steel,x,y,z);if(a)o.rotation.z=Math.PI/2;return o}
 function tube(p,m,points,r=.021){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),44,r,8,false),m)}
 const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.23,color:0x293f47}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);
 function rounded(p,m,w,h,d,x,y,z,r=.035){
  r=Math.min(r,w*.23,h*.23,d*.23);
  const a=w/2-r,b=h/2-r,s=new T.Shape();
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
  s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:5});
  g.translate(0,0,-d/2+r);return add(p,g,m,x,y,z);
 }
 function turned(p,m,points,x,y,z){
  const g=new T.LatheGeometry(points.map(([r,a])=>new T.Vector2(r,a)),96);
  const o=add(p,g,m,x,y,z);o.rotation.z=-Math.PI/2;return o;
 }
 const stand=new T.Group();scene.add(stand);
 rounded(stand,dark,4.24,.095,1.77,-.08,.06,0,.022);rounded(stand,plate,4.24,.041,1.77,-.08,.12,0,.014);
 const y=.96,centerX=.24;
 const base=new T.Group();scene.add(base);
 // Souvislé patky s výztuhami a zapuštěnými šrouby.
 for(const side of [-1,1]){
  const z=side*.51;
  rounded(base,paint,1.71,.105,.411,.015,.19,z,.022);
  const gusset=new T.Shape();
  gusset.moveTo(-.68,.244);gusset.lineTo(.71,.244);gusset.lineTo(.56,.505);
  gusset.lineTo(-.53,.505);gusset.closePath();
  const g=new T.ExtrudeGeometry(gusset,{depth:.086,bevelSize:.014,bevelThickness:.014,bevelSegments:3});
  add(base,g,paint,0,0,z-.043);
  rounded(base,paint,1.95,.072,.16,.012,.51,z,.015);
  rounded(base,paint,1.815,.075,.22,.012,.485,side*.389,.014);
  for(const x of [-.708,.744]){
   add(base,new T.CylinderGeometry(.054,.055,.014,32),dark,x,.248,z+side*.111);
   bolt(base,x,.264,z+side*.111);
  }
  for(const x of [-.46,.46])rounded(base,paint,.07,.221,.247,x,.346,z-side*.06,.014);
 }
 // Štítek obsahuje pouze hodnoty společné měření.
 const label=document.createElement('canvas');label.width=512;label.height=184;
 const ctx=label.getContext('2d');ctx.fillStyle='#b79861';ctx.fillRect(0,0,512,184);
 ctx.fillStyle='#352d24';ctx.fillRect(6,6,500,49);ctx.fillStyle='#e7d4a9';
 ctx.font='bold 33px Arial';ctx.textAlign='center';ctx.fillText('ASYNCHRONNÍ MOTOR  3~',256,42);
 ctx.fillStyle='#2c2c32';ctx.font='bold 32px Arial';
 ctx.fillText('400 V',91,100);ctx.fillText('50 Hz',253,100);ctx.fillText('Y / Y',422,100);
 ctx.font='29px Arial';ctx.fillText('4 PÓLY',256,159);
 ctx.lineWidth=3;ctx.strokeStyle='#49392a';ctx.strokeRect(7,55,498,122);
 ctx.strokeRect(7,55,498,60);ctx.strokeRect(174,55,160,60);
 const info=new T.CanvasTexture(label);info.colorSpace=T.SRGBColorSpace;info.anisotropy=4;
 const tag=add(base,new T.PlaneGeometry(.48,.173),new T.MeshStandardMaterial({map:info,metalness:.27,roughness:.36}),.042,.361,.572);
 for(const x of [-.18,.264])for(const h of [.292,.43])add(base,new T.SphereGeometry(.0085,12,8),steel,x,h,.573);
 const rearCase=new T.Group();inside.add(rearCase);
 // Společný odlitek od předního ložiskového štítu až po zadní štít.
 turned(outer,paint,[[0,-1.022],[.596,-1.022],[.625,-1.004],[.625,1.033],[.605,1.058],[0,1.058]],0,y,0);
 for(let j=0;j<29;j++){
  const t=(.50+j/28*5.28);
  const fin=rounded(outer,paint,1.97,.134,.042,.016,y+.663*Math.cos(t),.663*Math.sin(t),.013);fin.rotation.x=t;
 }
 for(const s of [-1,1]){
  const end=s<0?-1.018:centerX+.812;
  const shield=turned(outer,paint,[[.13,0],[.61,0],[.651,.012],[.666,.036],[.663,.067],[.641,.083],[.565,.105],[.435,.151],[.332,.184],[.285,.215],[.164,.218],[.143,.234],[.13,.234]],end,y,0);
  shield.rotation.z=-s*Math.PI/2;
  const finRing=new T.Group();outer.add(finRing);finRing.position.set(end,y,0);
  ribbedEnd(finRing,s);
  cyl(outer,steel,.156,.156,.031,end+s*.231,y,0,80);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;bolt(outer,end+s*.138,y+.563*Math.cos(t),.563*Math.sin(t),true)}
 }
 // Pevná zadní část odlitku v podélném řezu. Souřadnice profilu
 // jsou osová poloha a poloměr. Řezné plochy jsou červeně zvýrazněné.
 const cutFace=mat(0x9a201a,.16,.36),wall=mat(0x3c474e,.28,.46);
 function sectionShell(profile,a=2.57,b=6.18){
  const vertices=[],index=[],n=52;
  const inner=profile.length/2;
  for(let i=0;i<profile.length;i++){
   const [x,r]=profile[i],[u,s]=profile[(i+1)%profile.length];
   for(let j=0;j<=n;j++){
    const t=a+(b-a)*j/n,k=vertices.length/3;
    vertices.push(x,r*Math.cos(t),r*Math.sin(t),u,s*Math.cos(t),s*Math.sin(t));
    if(j<n)index.push(k,k+2,k+1,k+2,k+3,k+1);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(index);geo.computeVertexNormals();
  const lining=geo.clone();
  geo.setDrawRange(0,inner*n*6);lining.setDrawRange(inner*n*6,inner*n*6);
  add(rearCase,geo,paint,0,y,0);add(rearCase,lining,wall,0,y,0);
  const path=new T.Shape(profile.map(([x,r])=>new T.Vector2(x,r)));
  const face=new T.ShapeGeometry(path);
  add(rearCase,face,cutFace,0,y,0).rotation.x=b;
  const reverse=face.clone();reverse.index.array.reverse();reverse.computeVertexNormals();
  add(rearCase,reverse,cutFace,0,y,0).rotation.x=a;
 }
 sectionShell([[-1.222,.237],[-1.19,.405],[-1.103,.636],[-1.02,.654],[-.985,.623],
  [.998,.623],[1.098,.657],[1.168,.576],[1.263,.217],
  [1.209,.217],[1.106,.544],[1.04,.591],[.994,.574],[-.988,.574],
  [-1.052,.585],[-1.13,.418],[-1.165,.237],[-1.193,.237]]);
 sectionShell([[1.067,.698],[1.518,.691],[1.557,.68],[1.639,.585],[1.639,.531],
  [1.613,.531],[1.61,.574],[1.531,.65],[1.508,.666],[1.067,.671]]);
 // Žebrování na neodříznuté straně včetně hran u roviny řezu.
 for(let j=0;j<29;j++){
  const t=.50+j/28*5.28;
  if(t>2.57)rounded(rearCase,paint,1.97,.134,.042,.016,y+.662*Math.cos(t),.662*Math.sin(t),.011).rotation.x=t;
 }
 // Průchod kartáčů nad kroužky a opracované osazení ložiska.
 for(const [x,r] of [[-1.153,.232],[1.239,.195]]){
  const profile=[[r,-.052],[r+.033,-.052],[r+.047,-.035],[r+.047,.037],[r+.033,.052],[r,.052],[r,-.052]];
  turned(rearCase,iron,profile,x,y,0);
  for(let j=0;j<6;j++){
   const t=j*Math.PI/3;
   const o=add(rearCase,new T.CylinderGeometry(.015,.015,.013,6),steel,x-.056,y+(r+.017)*Math.cos(t),(r+.017)*Math.sin(t));
   o.rotation.z=Math.PI/2;
  }
 }
 // Na straně hřídele zůstává při řezu vidět prstenec štítu a jeho radiální žebra.
 const housing=new T.Group();rearCase.add(housing);housing.position.set(-1.018,y,0);
 const flange=mat(0x14458d,.32,.28);
 function ribbedEnd(g,sign){
  const sec=new T.Shape();
  sec.moveTo(.106,.256);sec.lineTo(.212,.256);sec.lineTo(.178,.418);
  sec.lineTo(.122,.612);sec.lineTo(.068,.612);sec.closePath();
  const geo=new T.ExtrudeGeometry(sec,{depth:.026,bevelThickness:.006,bevelSize:.006,bevelSegments:3});
  geo.translate(0,0,-.013);if(sign<0)geo.rotateY(Math.PI);
  for(let i=0;i<24;i++){
   const angle=i*Math.PI/12;
   if(g.parent===rearCase&&angle<2.57)continue;
   const obj=add(g,geo,paint);
   obj.rotation.x=angle;
  }
 }
 const casting=new T.LatheGeometry([[.216,.164],[.574,.012],[.64,.031],[.643,.073],[.54,.103],[.308,.179],[.226,.202]]
  .map(([r,x])=>new T.Vector2(r,-x)),80,2.57-Math.PI/2,2*Math.PI-2.57);
 casting.rotateZ(-Math.PI/2);
 flange.side=T.DoubleSide;add(housing,casting,flange);
 ribbedEnd(housing,-1);
 turned(rearCase,steel,[[.129,-.061],[.222,-.061],[.239,-.052],[.239,-.017],[.227,-.012],[.216,-.012],[.21,-.032],[.129,-.032]],-1.159,y,0);
 // Ochranný kryt na protilehlém konci má vlastní čelní mřížku.
 const guard=new T.Group();outer.add(guard);guard.position.x=-.158;
 // Rozšířený lem směruje vzduch od oběžného kola podél motoru.
 turned(guard,paint,[[.669,1.225],[.694,1.225],[.704,1.234],[.704,1.293],[.693,1.302],
  [.693,1.681],[.689,1.703],[.679,1.72],[.603,1.792],[.578,1.806],[.541,1.807],
  [.529,1.799],[.529,1.779],[.575,1.775],[.657,1.698],[.669,1.681],[.669,1.225]],0,y,0);
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3;
  box(guard,rim,.28,.044,.043,1.314,y+.656*Math.cos(a),.656*Math.sin(a)).rotation.x=a;
  bolt(guard,1.261,y+.697*Math.cos(a),.697*Math.sin(a)).rotation.x=a;
 }
 // Jedna děrovaná čelní deska. Čtvercové otvory jsou skutečné průchody.
 const grille=new T.Shape();
 grille.absarc(0,0,.543,0,Math.PI*2,false);
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  const a=i*.079,b=j*.079,q=.03;
  if((i===0&&j===0)||Math.hypot(Math.abs(a)+q,Math.abs(b)+q)>.52)continue;
  const hole=new T.Path();
  hole.moveTo(a-q,b-q);hole.lineTo(a-q,b+q);hole.lineTo(a+q,b+q);hole.lineTo(a+q,b-q);hole.closePath();
  grille.holes.push(hole);
 }
 const meshGuard=new T.ExtrudeGeometry(grille,{depth:.014,bevelEnabled:false,curveSegments:56});
 meshGuard.rotateY(Math.PI/2);
 const screen=new T.Group();screen.position.x=guard.position.x;assembly.add(screen);
 add(screen,meshGuard,paint,1.78,y,0);
 turned(screen,paint,[[.519,-.01],[.555,-.01],[.555,.012],[.519,.012],[.519,-.01]],1.788,y,0);
 cyl(screen,rim,.033,.033,.01,1.799,y,0,20);
 cyl(screen,steel,.016,.016,.012,1.807,y,0,6);
 turned(axle,steel,[[0,-2.015],[.072,-2.015],[.087,-1.996],[.087,-1.65],[.105,-1.64],[.105,-1.222],[.125,-1.217],[.125,1.169],[.09,1.179],[.09,1.478],[.073,1.489],[0,1.489]],0,0,0);cyl(axle,steel,.17,.17,.14,-1.34,0,0);box(axle,steel,.25,.056,.058,-1.59,.094,0);axle.position.y=y;
 box(axle,ivory,.13,.012,.027,-1.87,.085,0); // Asymmetric witness mark on the exposed shaft.
 // Dvouvrstvé rozložené vinutí, jedna pólová rozteč na cívku.
 // Počty drážek jsou konstrukční předpoklad pro názorný řez.
 const stator=new T.Group(),frontCoils=new T.Group(),backCoils=new T.Group();
 inside.add(stator,frontCoils,backCoils);
 stator.position.x=frontCoils.position.x=backCoils.position.x=centerX;
 // Hrany výřezu probíhají těsně před odkrytými boky cívek.
 const startSlot=14,cutA=startSlot*Math.PI/18-.042,cutB=2*Math.PI+.042;
 const insulator=mat(0x743c25,.14,.53);
 const varnish=enamel(0x692811,.33,.31,.52),liner=mat(0xb39874,.13,.59);
 const sheets=mat(0x747c82,.86,.265),wedge=mat(0x9a6b40,.56,.38);
 // Odlesk opracovaného válce zůstane spojitý přes jednotlivé zuby.
 // Axiální stopa dělení plechů se utlumí pod rozlišením pixelu.
 sheets.onBeforeCompile=shader=>{
  shader.vertexShader='varying float axial;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n axial=position.x;');
  shader.fragmentShader='varying float axial;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float p=axial*120.0;
   float m=1.0-smoothstep(.15,.80,fwidth(p));
   float seam=1.0-smoothstep(.02,.14,abs(fract(p)-.5));
   float grain=fract(sin(floor(p)*45.1234)*2783.3);
   diffuseColor.rgb*=1.0-m*(.27*seam+.065*grain);
   roughnessFactor+=m*(.06*seam+.03*grain);
  `);
 };
 sheets.customProgramCacheKey=()=>'stacked-rotor';
 const rotor=new T.Group();axle.add(rotor);
 const woundCore=new T.Group();rotor.add(woundCore);woundCore.position.x=centerX;
 const rotorPack=new T.Group();woundCore.add(rotorPack);
 const stack=cyl(rotorPack,iron,.333,.333,1.31,0,0,0);stack.name='Rotorový paket';
 function winding(slots,rotating){
  const pitch=2*Math.PI/slots;
  const half=rotating?.655:.683,baseR=rotating?.346:.429;
  const slotRadius=rotating?.358:.472;
  const toothWidth=rotating?.059:.045;
  const lamella=new T.BoxGeometry(2*half,rotating?.05:.172,toothWidth);
  const crown=new T.CylinderGeometry(.39,.39,1.305,12,1,true,-.115,.23);
  crown.rotateZ(-Math.PI/2);crown.rotateX(-Math.PI/2);
  const windingMat=enamel(0xffffff,.37,.31,.38);windingMat.vertexColors=true;
  const params={slots,poles:MotorBench.poles,half:half+.006,reach:rotating?.119:.139,
   inner:baseR,outer:rotating?.371:.466,size:rotating?.0079:.0105};
  if(rotating)add(woundCore,measurementWinding(T,params),windingMat).name='Vinutí rotoru';
  else{
   add(backCoils,measurementWinding(T,{...params,cut:[cutA,cutB]}),windingMat,0,y,0).name='Řez statorovým vinutím';
   add(frontCoils,measurementWinding(T,{...params,cut:[cutB-2*Math.PI,cutA]}),windingMat,0,y,0);
  }
  for(let i=0;i<slots;i++){
   const a=i*pitch,b=a+pitch/2;

   const cy=rotating?0:y;
   if(rotating||i>=startSlot){
    const support=rotating?rotorPack:stator;
    add(support,lamella,rotating?sheets:iron,0,cy+slotRadius*Math.cos(b),slotRadius*Math.sin(b)).rotation.x=b;
    if(rotating){
     add(support,crown,sheets).rotation.x=b;
     box(support,iron,1.304,.008,.085,0,.384*Math.cos(b),.384*Math.sin(b)).rotation.x=b;
     box(support,wedge,1.307,.009,.014,0,.382*Math.cos(a),.382*Math.sin(a)).rotation.x=a;
    }else box(support,liner,1.375,.011,.035,0,cy+.405*Math.cos(a),.405*Math.sin(a)).rotation.x=a;
   }

  }
 }
 winding(36,false);winding(24,true);
 box(stator,liner,1.375,.011,.035,0,y+.405,0);
 for(const side of [-1,1])for(const x of [.683,.713,.737])
  add(woundCore,new T.TorusGeometry(.383,.0045,8,88),varnish,side*x,0,0).rotation.y=Math.PI/2;
 // Izolační čela s bandáží a vnitřními červenými přítlačnými prstenci.
 const primer=enamel(0x841d13,.22,.35,.17);
 for(const side of [-1,1]){
  const disk=new T.LatheGeometry([[.404,-.014],[.55,-.014],[.57,-.009],[.57,.013],[.405,.013],[.404,-.014]]
   .map(([r,x])=>new T.Vector2(r,x)),72,2.34-Math.PI/2,4.16);
  disk.rotateZ(-Math.PI/2);add(stator,disk,primer,side*.852,y,0);
  for(let j=0;j<5;j++){
   const a=2.53+j*.88;
   bolt(stator,.881*side,y+.527*Math.cos(a),.527*Math.sin(a),true);
  }
  for(const x of [.684,.704])add(woundCore,new T.TorusGeometry(.335,.008,9,80),insulator,side*x,0,0).rotation.y=Math.PI/2;
 }
 // Pevné jho a měděné průřezy v rovině řezu statorem.
 const statorPack=new T.LatheGeometry([[.498,-.68],[.57,-.68],[.57,.68],[.498,.68],[.498,-.68]]
   .map(([r,x])=>new T.Vector2(r,x)),76,cutA-Math.PI/2,cutB-cutA);
 statorPack.rotateZ(-Math.PI/2);add(stator,statorPack,iron,0,y,0);
 for(const a of [cutA,cutB]){
  const bank=new T.Group();stator.add(bank);bank.position.y=y;bank.rotation.x=a;
  box(bank,sheets,1.358,.077,.014,0,.53,0);
  box(bank,liner,1.368,.007,.03,0,.488,0);
 }
 const brushes=new T.Group();inside.add(brushes);
 // Tři souosé kroužky na izolačním pouzdře. Každý má svůj pevný
 // držák kartáče, ohebný přívod a samostatný vývod na K, L nebo M.
 const ringBoxX=-.664,ringBoxY=1.741,ringBoxZ=.038;
 const rings=-.858,brush=mat(0x282829,.08,.56),braid=mat(0xb77842,.55,.3);
 cyl(axle,rubber,.164,.164,.423,rings,0,0);
 rounded(brushes,rim,.43,.042,.087,rings,y+.377,-.071,.009);
 for(const dx of [-.192,.192])rounded(brushes,rim, .03,.213,.05,rings+dx,y+.5,-.071,.006);
 for(let j=0;j<3;j++){
  const x=rings+.134*(j-1);
  cyl(axle,rubber,.205,.205,.119,x,0,0);
  cyl(axle,bronze,.212,.212,.092,x,0,0);
  for(const s of [-1,1])cyl(axle,copper,.213,.213,.006,x+.043*s,0,0);
  rounded(brushes,brush,.066,.094,.071,x,y+.258,0,.004);
  for(const side of [-1,1])rounded(brushes,steel,.009,.076,.099,x+side*.039,y+.298,.011,.002);
  const clamp=add(brushes,new T.CylinderGeometry(.014,.014,.025,6),steel,x,y+.311,.052);
  clamp.rotation.x=Math.PI/2;
  rounded(brushes,iron,.092,.057,.091,x,y+.309,0,.006);
  rounded(brushes,iron,.082,.022,.132,x,y+.351,-.025,.004);
  bolt(brushes,x,y+.367,-.063);
  const end=ringBoxX+.14*(j-1);
  tube(brushes,braid,[[x,y+.321,.03],[x,y+.367,.097],[x,y+.332,.158],[x,y+.29,.201]],.012);
  tube(brushes,dark,[[x,y+.29,.201],[x,y+.442,.2],[end,y+.562,.129],[end,y+.616,.091],[end,ringBoxY-.125,ringBoxZ]],.016);
  // Přívody z vinutí patří k otáčející se části.
  const a=j*2*Math.PI/3;
  const lead=(u,r)=>[centerX-u,r*Math.cos(a),r*Math.sin(a)];
  tube(axle,insulator,[lead(.782,.326),lead(.81,.228),lead(.824,.144),lead(.913,.14)],.015);
 }
 // Poloha kroužků mezi vinutím a předním ložiskem podle řezu vinutého AM.
 // Vnitřní kroužek ložiska patří na hřídel, vnější do štítu.
 const cages=[];
 function bearing(x,bore){
  const pitch=bore+.052,ball=.029;
  const race=mat(0x8896a0,.83,.21);
  turned(rotor,race,[[bore,-.04],[bore+.017,-.04],[pitch-.021,-.035],[pitch-.021,-.022],
   [pitch-ball,0],[pitch-.021,.022],[pitch-.021,.035],[bore+.017,.04],[bore,.04],[bore,-.04]],x,0,0);
  turned(inside,race,[[pitch+.021,-.04],[pitch+.044,-.04],[pitch+.051,-.033],
   [pitch+.051,.033],[pitch+.044,.04],[pitch+.021,.04],[pitch+.021,.022],
   [pitch+ball,0],[pitch+.021,-.022],[pitch+.021,-.04]],x,y,0);
  const cage=new T.Group();inside.add(cage);cage.position.set(x,y,0);
  cages.push({cage,ratio:.5*(1-ball/pitch)});
  const sphere=new T.SphereGeometry(ball,20,12);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   add(cage,sphere,steel,0,pitch*Math.cos(a),pitch*Math.sin(a));
  }
  for(const s of [-1,1])add(cage,new T.TorusGeometry(pitch,.004,6,64),bronze,s*.018,0,0).rotation.y=Math.PI/2;
 }
 bearing(-1.15,.125);bearing(1.249,.09);
 // Rovné lopatky. Krátká vnitřní žebra na čele rotoru
 // ponechávají mezi paketem a kroužky místo pro vývody.
 function impeller(side,x,radius,height,bore,count){
  const main=side>0,wheel=new T.Group();
  wheel.name=main?'Ventilátor pod zadním krytem':'Ventilátor na čele rotoru';
  (main?axle:rotor).add(wheel);wheel.position.x=x;
  if(!main)wheel.rotation.y=Math.PI;
  const hub=bore+(main?.036:.039),finish=main?enamel(0x232e36,.23,.235,.62):mat(0x89969d,.67,.29);
  const path=new T.Shape();
  if(main){
   // Lisovaný ventilátor. Příruba se dvěma protilehlými otvory
   // navazuje na náboj a mělký kužel s obvodovým lemem.
   turned(wheel,finish,[[bore,.051],[.146,.051],[.164,.06],[.164,.079],
    [.15,.086],[hub,.1],[hub,.139],[hub-.004,.144],[bore,.144],[bore,.051]],0,0,0);
   const disk=new T.Shape();
   disk.absarc(0,0,.255,0,2*Math.PI,false);
   for(const [x,y,r] of [[0,0,.162],[0,.209,.035],[0,-.209,.035]]){
    const hole=new T.Path();hole.absarc(x,y,r,0,2*Math.PI,true);disk.holes.push(hole);
   }
   const plate=new T.ExtrudeGeometry(disk,{depth:.014,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:48});
   plate.rotateY(Math.PI/2);add(wheel,plate,finish,.062).rotation.x=Math.PI/8;
   turned(wheel,finish,[[.254,.06],[.451,-.01],[.467,-.012],[.475,-.008],[.478,.001],[.474,.008],
    [.462,.013],[.439,.016],[.352,.04],[.278,.071],[.254,.078],[.254,.06]],0,0,0);
   path.moveTo(.067,.269);path.lineTo(.126,.269);path.lineTo(height,.399);
   path.lineTo(height,.544);path.quadraticCurveTo(.089,.58,-.008,radius);
   path.lineTo(-.008,.463);path.lineTo(.013,.404);path.lineTo(.036,.349);path.closePath();
  }else{
   turned(wheel,finish,[[bore,-.012],[radius-.032,-.012],[radius-.02,-.007],[radius-.02,.003],
    [radius-.026,.008],[hub+.026,.008],[hub+.011,.012],[hub,.017],[hub,height*.79],
    [hub-.008,height*.86],[bore,height*.86],[bore,-.012]],0,0,0);
   path.moveTo(.003,hub-.007);path.lineTo(height,hub-.007);
   path.lineTo(height,radius-.035);path.lineTo(.013,radius);path.lineTo(.003,radius);path.closePath();
  }
  const blade=new T.ExtrudeGeometry(path,{depth:.008,bevelSegments:3,bevelThickness:.002,bevelSize:.002,curveSegments:12});
  blade.translate(0,0,-.004);
  for(let j=0;j<count;j++)add(wheel,blade,finish).rotation.x=j*2*Math.PI/count;
 }
 impeller(-1,-.594,.33,.033,.125,6);
 impeller(1,1.332,.575,.177,.09,8);
 const terminalBox=new T.Group();scene.add(terminalBox);
 // Svorkovnice bez vík. Modrá patří statoru, měděná rotoru.
 // Porcelánové můstky zůstávají přístupné i v řezu.
 const ports=[];
 function terminals(x,ids){
  const z=ringBoxZ,h=ringBoxY;
  rounded(terminalBox,ivory,.494,.071,.245,x,h-.019,z,.016);
  for(let i=0;i<3;i++){
   const q=x-.14+i*.14;
   add(terminalBox,new T.CylinderGeometry(.047,.048,.009,32),bronze,q,h+.019,z);
   add(terminalBox,new T.CylinderGeometry(.037,.037,.023,6),steel,q,h+.036,z);
   add(terminalBox,new T.CylinderGeometry(.025,.025,.048,24),steel,q,h+.064,z);
   add(terminalBox,new T.CylinderGeometry(.034,.034,.018,6),bronze,q,h+.081,z);
   add(terminalBox,new T.CylinderGeometry(.019,.019,.016,24),dark,q,h+.097,z);
   ports.push([q,h+.107,z]);
  }
  const bitmap=document.createElement('canvas');bitmap.width=384;bitmap.height=54;
  const g=bitmap.getContext('2d');g.fillStyle='#efe6cc';g.fillRect(0,0,384,54);g.fillStyle='#212731';
  g.font='bold 43px Arial';g.textAlign='center';
  for(let j=0;j<3;j++)g.fillText(ids[j],192+(j-1)*110,44);
  const texture=new T.CanvasTexture(bitmap);texture.colorSpace=T.SRGBColorSpace;
  add(terminalBox,new T.PlaneGeometry(.486,.064),new T.MeshStandardMaterial({map:texture}),x,h-.019,z+.124);
 }
 const bodyBoxX=.153,mid=(ringBoxX+bodyBoxX)/2,statorTop=ringBoxY;
 const baseY=statorTop-.105;
 rounded(terminalBox,paint,1.37,.108,.397,mid,baseY-.068,.027,.023);
 rounded(terminalBox,paint,1.457,.059,.487,mid,baseY,.024,.019);
 rounded(terminalBox,wall,1.375,.027,.406,mid,baseY+.037,.026,.008);
 // Z pohledové strany se odkrývá i stěna společné svorkovnice.
 rounded(outer,paint,1.44,.152,.04,mid,baseY+.085,.247,.009);
 rounded(terminalBox,paint,1.428,.262,.048,mid,baseY+.131,-.19,.01);
 rounded(terminalBox,wall,1.375,.219,.009,mid,baseY+.136,-.163,.003);
 for(const side of [-1,1]){
  const x=mid+side*.693;
  rounded(terminalBox,paint,.051,.244,.382,x,baseY+.122,.001,.012);
  rounded(terminalBox,paint,.073,.027,.407,x,baseY+.25,.001,.006);
  for(const z of [-.135,.121]){
   add(terminalBox,new T.CylinderGeometry(.025,.025,.012,24),dark,x,baseY+.269,z);
   add(terminalBox,new T.CylinderGeometry(.031,.031,.023,6),steel,x,baseY+.286,z);
  }
 }
 terminals(bodyBoxX,'UVW');terminals(ringBoxX,'KLM');
 for(let i=0;i<3;i++){
  const x=bodyBoxX+.14*(i-1);
  tube(brushes,insulator,[[x,statorTop-.087,ringBoxZ],[x,y+.523,.105],[x-.03,y+.468,.064],[x-.06,y+.43,.015]],.016);
 }
 function V3(x,y,z){return new T.Vector3(x,y,z)}
 const gland=mid+.75;
 cyl(terminalBox,steel,.086,.086,.073,gland,statorTop+.023,.043,6);
 cyl(terminalBox,steel,.069,.069,.135,gland+.044,statorTop+.023,.043,64);
 for(const dx of [.05,.067,.084,.101])cyl(terminalBox,dark,.07,.07,.004,gland+dx,statorTop+.023,.043,56);
 cyl(terminalBox,rubber,.051,.051,.005,gland+.112,statorTop+.023,.043,48);
 const eye=add(base,new T.TorusGeometry(.098,.021,12,56),steel,.754,1.715,0);
 eye.rotation.y=.07;
 add(base,new T.CylinderGeometry(.062,.066,.059,6),steel,.754,1.594,0);
 // Independent fixed restraint; the fork captures the reaction arm of the shaft collar.
 box(stand,dark,.56,.05,.49,-1.51,.193,0);for(const z of [-.18,.18])bolt(stand,-1.53,.237,z);
 box(lock,orange,.20,.25,.14,-1.55,.705,.092);box(lock,orange,.20,.25,.115,-1.55,.705,-.151);box(lock,orange,.22,.055,.38,-1.55,.58,-.026);
 box(lock,ivory,.144,.012,.037,-1.55,.83,.089);box(lock,ivory,.144,.012,.037,-1.55,.83,-.146);
 box(lock,orange,.22,.45,.135,-1.56,.405,0);box(stand,plate,.32,.125,.11,-1.64,.225,.29);
 // Středicí důlek na výstupní hřídeli.
 cyl(axle,dark,.034,.034,.003,-2.016,0,0,32);
 turned(axle,steel,[[.031,0],[.04,0],[.041,.004],[.031,.004],[.031,0]],-2.02,0,0);
 const bench=new T.Group(),marks=new T.Group(),tableRail=new T.Group(),posts={};scene.add(bench,marks,tableRail);
 const paintByColor=new Map(),connectionKeys=['U','V','W','K','L','M'];
 const get=c=>{if(!paintByColor.has(c))paintByColor.set(c,mat(c,.24,.46));return paintByColor.get(c)};
 // All posts, plugs and cable origins move with the rack. The front edge of
 // the auxiliary strip stays behind the motor base.
 const V=(x,y,z)=>new T.Vector3(x,y,z),scale=6.1,rackV=(x,y,z)=>V(x*scale-.06,y*4.85,z*scale);
 power.scale.setScalar(scale);
 const rackBoxes=(p,x,y,z,w,h,d,c)=>rounded(p,get(c),w*scale,h*4.85,d*scale,...rackV(x,y,z).toArray(),.015);
 const jack=(p,v,r,h,c)=>{const a=rackV(...v.toArray());return add(p,new T.CylinderGeometry(r*scale,r*scale,h*4.85,36),get(c),a.x,a.y+h*4.85/2,a.z)};
 function textTag(p,text,v,w,h,ink,bg){
  const bitmap=document.createElement('canvas');bitmap.width=768;bitmap.height=Math.max(64,Math.round(768*h*4.85/(w*scale)));
  const ctx=bitmap.getContext('2d'),map=new T.CanvasTexture(bitmap);
  const paint=reading=>{paintMeasurementFace(ctx,bitmap.width,bitmap.height,text,ink,bg,reading);map.needsUpdate=true;};
  paint();map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
  const a=rackV(...v.toArray());a.y+=.002;
  const o=add(p,new T.PlaneGeometry(w*scale,h*scale),new T.MeshBasicMaterial({map,toneMapped:false}),...a.toArray());
  o.rotation.x=-Math.PI/2;o.castShadow=false;
  return paint;
 }
 const readMeters=drawMeasurementRig([['Zdroj 3~',['L1','L2','L3']],['A₁',['A11','A12'],'A₁'],['A₂',['A21','A22'],'A₂'],['A₃',['A31','A32'],'A₃'],
 ['W₁',['W1I','W1O','W1+','W1−'],'W₁'],['W₂',['W2I','W2O','W2+','W2−'],'W₂'],['U₁',['V11','V12'],'U₁'],['U₂',['V21','V22'],'U₂']],
 {box:rackBoxes,cylinder:jack,textTag,V,rig:bench,marks,posts});
 for(const [id,p] of Object.entries(posts))posts[id]=rackV(...p.toArray()).divideScalar(scale);
 for(const [i,p] of ports.entries())posts[connectionKeys[i]]=V(...p).divideScalar(scale);
 let wireKey='';
 function cableMesh(geometry,material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  power.add(mesh);
  return mesh;
 }
 function route(edges,auxiliary){
  const sig=JSON.stringify([edges,auxiliary]);if(sig===wireKey)return;wireKey=sig;
  for(const o of [...power.children]){power.remove(o);o.geometry.dispose();}
  for(const o of [...tableRail.children]){
   tableRail.remove(o);o.geometry.dispose();
   if(o.material.map){o.material.map.dispose();o.material.dispose();}
  }
  const tablePosts={};
  if(auxiliary){
   rackBoxes(tableRail,0,.331,-.172,.62,.008,.072,0x586771);
   for(const x of [-.29,.29])rackBoxes(tableRail,x,.331,-.246,.017,.008,.09,0x586771);
   drawMeasurementAuxiliary({box:rackBoxes,cylinder:jack,textTag,V,rig:tableRail,posts:tablePosts});
  }
  const routedPosts={...posts,...Object.fromEntries(Object.entries(tablePosts).map(([id,p])=>[id,rackV(...p.toArray()).divideScalar(scale)]))};
  const {cords}=drawMeasurementLeads(T,{
   wires:edges,colors:measurementWireColors,posts:routedPosts,
   frontTerminals:connectionKeys,
   localBridge:(a,b)=>connectionKeys.includes(a)&&connectionKeys.includes(b)&&
    Math.floor(connectionKeys.indexOf(a)/3)===Math.floor(connectionKeys.indexOf(b)/3),
   freePoint:(x,y,i)=>rackV((x/620-.5)*.64,.372,-.40+.25*(y+190)/728).divideScalar(scale).add(V(0,.008*(i%4),0)),
   plug:(p,r,h,color,metal)=>cableMesh(new T.CylinderGeometry(r,r,h,48),metal?bronze:get(color),p.x,p.y+h/2,p.z),
   tube:(geometry,color)=>cableMesh(geometry,get(color))
  });
  canvas.dataset.cables=String(cords.length);
 }
 const homeCenter=V(-.06,.96,-1.06),homeAngle=.77,homeDistance=9.45;
 const center=homeCenter.clone(),pointers=new Map();
 let az=-.37,el=homeAngle,d=homeDistance,full=true,radius=d,frame=0;
 function queue(){if(!frame)frame=requestAnimationFrame(render)}
 const vibration=measurementVibration(assembly,queue);
 function render(now=performance.now()){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight,pr=gl.getPixelRatio();
  if(!w||!h)return;
  if(surface.width!==Math.floor(w*pr)||surface.height!==Math.floor(h*pr)){
   gl.setSize(w,h,false);
   if(presentFrame){canvas.width=surface.width;canvas.height=surface.height}
  }
  camera.aspect=w/h;camera.updateProjectionMatrix();radius=d*(camera.aspect>2.65?.87:1)*Math.max(1,1.13/camera.aspect);
  camera.position.copy(center).add(V(radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)));
  camera.lookAt(center);
  vibration.render(now,!full,Math.min(1,d/homeDistance));
  gl.render(scene,camera);
  if(presentFrame)presentFrame.drawImage(surface,0,0);
 }
 function set(next){lock.visible=next.block;route(next.links||[],next.auxiliary);}
 const shell=measurementLayer(outer),rear=measurementLayer(rearCase),grilleCover=measurementLayer(screen),feet=measurementLayer(base);
 const statorIron=measurementLayer(stator),frontCopper=measurementLayer(frontCoils),backCopper=measurementLayer(backCoils);
 const rotorIron=measurementLayer(rotorPack),terminalCover=measurementLayer(terminalBox),brushGear=measurementLayer(brushes);
 // Stín uvnitř odlitku i u paty válce je vázaný na díly, ne na kameru.
 // Vyhodnocení v souřadnicích stroje nevyžaduje další vykreslení scény.
 const shaded=new Set();
 function cavity(m){
  if(shaded.has(m)||!m.isMeshStandardMaterial)return;
  shaded.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-cavity';
  m.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer);
   shader.vertexShader='varying vec3 motorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n motorPos=(modelMatrix*vec4(position,1.0)).xyz-vec3(0.,.96,0.);');
   shader.fragmentShader='varying vec3 motorPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 q=motorPos;
    float r=length(q.yz);
    float openSide=smoothstep(-.05,.34,q.z+.16*q.y);
    float pocket=(1.-smoothstep(.48,.62,r))*smoothstep(-1.32,-1.04,q.x)*(1.-smoothstep(1.05,1.34,q.x));
    float vis=1.-pocket*(.81-.63*openSide);
    vis*=1.-.52*exp(-abs(q.y-.55)*12.)*smoothstep(.3,.55,q.y);
    float ends=min(abs(q.x+.424),abs(q.x-.906));
    vis*=1.-.42*exp(-ends*13.)*pocket;
    vis*=1.-.52*(1.-smoothstep(-.82,-.67,q.y));
    float ringZone=1.-smoothstep(.17,.28,abs(q.x+.858));
    vis*=1.-.46*ringZone*(1.-smoothstep(.18,.24,r));
    vis*=1.-.43*ringZone*exp(-abs(q.y-.235)*15.)*(1.-smoothstep(.025,.15,abs(q.z)));
    outgoingLight*=vis;
    #include <opaque_fragment>
   `);
  };
 }
 for(const root of [assembly,base,terminalBox]){
  root.traverse(o=>{if(o.isMesh)cavity(o.material)});
 }
 // Měkký kontaktní stín pod patkami, uplatní se i při oddělené prohlídce.
 const shadow=new T.Mesh(new T.PlaneGeometry(4.04,1.76),new T.ShaderMaterial({
  uniforms:{visibility:{value:1}},transparent:true,depthWrite:false,vertexShader:`varying vec2 p;void main(){
   p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform float visibility;varying vec2 p;void main(){
   vec2 d=max(vec2(0.),abs(vec2(p.x,abs(p.y)-.51))-vec2(.79,.145));
   float contact=exp(-dot(d,d)*65.);
   float soft=exp(-dot(p*vec2(.93,1.52),p*vec2(.93,1.52)));
   gl_FragColor=vec4(.018,.04,.055,visibility*(.52*contact+.35*soft));
  }`}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.142;shadow.renderOrder=1;scene.add(shadow);
 // První polovina dráhy končí podélným řezem. Ve druhé odložíme
 // zadní odlitek a plechy, ukážeme celý koš, potom vinutí rotoru.
 let opening=0;
 function cut(v){
  opening=Number(v);
  const t=opening,fade=(a,b)=>Math.max(0,Math.min(1,(b-t)/(b-a)));
  full=t<1;inside.visible=rotor.visible=t>0;
  shell(fade(0,1)**2);
  const frameOpacity=fade(1,1.34);
  rear(frameOpacity);grilleCover(frameOpacity);feet(frameOpacity);
  shadow.material.uniforms.visibility.value=frameOpacity;
  statorIron(fade(1.19,1.49));
  const windingOpacity=fade(1.56,1.8);
  frontCopper(Math.max(fade(.5,1),1-fade(1.26,1.49))*windingOpacity);
  backCopper(windingOpacity);
  rotorIron(fade(1.77,2));
  // Na pracovišti zůstávají vodiče zakončené ve svorkách.
  const accessories=stand.visible?1:fade(1.22,1.48);
  terminalCover(accessories);brushGear(accessories);
  canvas.setAttribute('aria-label',t>=1.8?'Vinutý rotor se třemi sběracími kroužky':
   t>=1.45?'Statorové a rotorové vinutí':t>0?'Vinutý rotor, tři sběrací kroužky a stator':'Konstrukce motoru na patkách');
  queue();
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
   const unit=2*radius*Math.tan(camera.fov*Math.PI/360)/(canvas.clientHeight*pointers.size);
   center.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),-dx*unit);
   center.addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*unit);
  }else{
   az-=dx*.009;el=Math.max(.08,Math.min(1.48,el+dy*.009));
  }
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  queue();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>pointers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.9)},{passive:false});
 function zoom(f){d=Math.max(3,Math.min(13,d*f));queue()}
 function workbench(show){stand.visible=bench.visible=marks.visible=tableRail.visible=power.visible=show;floor.position.y=show?-.008:.132;cut(opening)}
 function section(){workbench(false);az=-.721;el=.255;d=5.44;center.set(-.283,1.01,0);queue()}
 function home(){workbench(true);az=-.37;el=homeAngle;d=homeDistance;center.copy(homeCenter);queue();}
 const resize=new ResizeObserver(queue);resize.observe(canvas);
 cut(false);set({block:false});
 window.addEventListener('pagehide',()=>{resize.disconnect();cancelAnimationFrame(frame);key.shadow.dispose();environment.dispose();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});gl.dispose()},{once:true});
 return {set,cut,zoom,home,section,vibration:vibration.set,readings(values){readMeters(values);queue()},
  rotate(angle){
   if(axle.rotation.x===angle)return;
   const delta=(angle-axle.rotation.x+3*Math.PI)%(2*Math.PI)-Math.PI;
   axle.rotation.x=angle;
   for(const {cage,ratio} of cages)cage.rotation.x+=delta*ratio;
   queue();
  }};
}
