/* Parametrická sestava: laboratorní soustrojí, ne CAD konkrétního výrobce. */
'use strict';
function mountGenerator(canvas){
 const T=THREE;
 const gl=new T.WebGLRenderer({canvas,antialias:true});
 // Vyšší vzorkování v panelu i ve zvětšeném okně s omezením velikosti bufferu.
 const pixelBudget=matchMedia('(pointer:coarse)').matches?3200000:7200000;
 const maxSide=Math.min(gl.capabilities.maxTextureSize,gl.getContext().getParameter(gl.getContext().MAX_RENDERBUFFER_SIZE));
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.setClearColor(0xeef4f3);
 gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.97;
 const scene=new T.Scene(),perspective=new T.PerspectiveCamera(33,1,.05,60);
 const orthographic=new T.OrthographicCamera(-1,1,1,-1,.05,60);
 let camera=perspective;
 scene.add(new T.HemisphereLight(0xe7f2ff,0x647581,1.15));
 const key=new T.DirectionalLight(0xffefd7,2.7);key.position.set(-2,6,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.7,bottom:-3.4,near:.1,far:12});key.shadow.normalBias=.018;scene.add(key);
 const fill=new T.DirectionalLight(0xc5ddff,1.35);fill.position.set(1,2,-4);scene.add(fill);
 // Neutral studio reflections give machined steel and cast paint distinct finishes.
 const studio=new T.Scene();studio.background=new T.Color(0x334657);
 for(const [w,h,p,e] of [
  [5,3,[-5,4,3],3.7],[2,5,[4,3,-4],3],[4,2,[0,6,0],4.6],[4,3,[1,1,6],1.4],
  [11,.52,[0,4.2,5.4],11],[10,.72,[0,5,-2.8],10],[9,.4,[0,.15,5.6],5.5]
 ]){
  const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(e,e,e),toneMapped:false,side:T.DoubleSide}));
  light.position.fromArray(p);light.lookAt(0,0,0);studio.add(light);
 }
 const pmrem=new T.PMREMGenerator(gl),environment=pmrem.fromScene(studio,.012);pmrem.dispose();scene.environment=environment.texture;
 for(const light of studio.children){light.geometry.dispose();light.material.dispose();}
 const mat=(color,metalness=.1,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 function add(parent,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const box=(p,m,w,h,d,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function cyl(p,m,r1,r2,d,x,y,z,n=112){const o=add(p,new T.CylinderGeometry(r1,r2,d,n),m,x,y,z);o.rotation.z=-Math.PI/2;return o}
 function bolt(p,x,y,z,a=false){const o=add(p,new T.CylinderGeometry(.038,.038,.03,6),steel,x,y,z);if(a)o.rotation.z=Math.PI/2;return o}
 function tube(p,m,points,r=.021){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),72,r,14,false),m)}
 const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.23,color:0x293f47}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);
 const V=(...args)=>new T.Vector3(...args);
 const enamel=(color,metalness,roughness,clearcoat)=>new T.MeshPhysicalMaterial({
  color,metalness,roughness,clearcoat,clearcoatRoughness:.16
 });
 const steel=mat(0xb7bdc0,.8,.18),cast=enamel(0x858277,.34,.26,.6),cream=enamel(0xd5cfb6,.18,.29,.48);
 const black=mat(0x22292c,.1,.31),red=mat(0xb94226,.14,.25),shaft=new T.Group();
 const assembly=new T.Group();
 assembly.name="Soustrojí";scene.add(assembly);assembly.add(shaft);
 shaft.position.y=1;
 for(const z of [-.54,.54])box(scene,steel,6.6,.1,.19,0,.05,z);
 // Každý pól nese cívku s rovnými boky ve směru hřídele a zaoblenými čely.
 const shell=cast.clone(),covers=[],core=new T.Group();
 core.position.x=.77;shaft.add(core);core.visible=false;
 const copper=mat(0xc6672e,.55,.3),insulation=mat(0x482d20,.2,.55),iron=mat(0x64737e,.56,.27);
 const {geometry, N, R}=window.GeneratorFields,scale=.86/211;
 cyl(core,iron,geometry.hub*scale,geometry.hub*scale,1.66,0,0,0);
 const outline=new T.Shape(SixPoleSection.profile.map(([x,y])=>new T.Vector2(x*scale,y*scale)));
 const shoe=new T.ExtrudeGeometry(outline,{depth:1.55,bevelEnabled:false});
 shoe.rotateY(Math.PI/2);shoe.translate(-.775,0,0);
 const pole=new T.Group();
 add(pole,shoe,steel);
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
 const former=loop(-.006,coil.width*scale+.003,depth+.005,0);
 add(pole,former,insulation,0,0,-coil.outer*scale-.0025);
 const winding=loop(0,coil.width*scale,pitch-.005,.002);
 for(let j=0;j<9;j++)add(pole,winding,copper,0,0,-coil.outer*scale+j*pitch+.0025);
 for(let j=0;j<6;j++){
  const part=pole.clone();part.rotation.x=j*Math.PI/3;core.add(part);
 }
 // Ve 3D leží siločáry v příčné rovině u bližšího čela. Souřadnice
 // z řešiče (u,v) odpovídají bodům (x,v,-u) vůči ose hřídele.
 const flux=new T.Group(),values=new Float32Array(N*N);
 core.add(flux);flux.visible=false;
 function ribbon(color,order){
  const m=new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,side:T.DoubleSide,
   depthTest:false,depthWrite:false,forceSinglePass:true});
  const mesh=new T.Mesh(new T.BufferGeometry(),m);
  mesh.renderOrder=order;mesh.frustumCulled=false;flux.add(mesh);
  return mesh;
 }
 const edge=ribbon(0xeaffeb,10),ink=ribbon(0x007464,11);
 let fluxKey,wave=1;
 function updateFlux(angle){
  edge.material.opacity=ink.material.opacity=Math.abs(wave);
  const direction=wave<0?-1:1;
  const key=Math.round(angle*1800/Math.PI)+'/'+direction;
  if(!flux.visible||key===fluxKey)return;
  fluxKey=key;
  const loops=SixPoleSection.trace(angle,values,!focused&&!frontView,direction);
  function draw(mesh,width){
   const positions=[],indices=[];
   function point(u,v){positions.push(0,v*scale,-u*scale)}
   for(const {points:path,arrow} of loops){
    const base=positions.length/3,n=path.length;
    for(let j=0;j<n;j++){
     const a=path[(j+n-1)%n],b=path[(j+1)%n],p=path[j];
     const dx=b.x-a.x,dy=b.y-a.y,k=width/(Math.hypot(dx,dy)||1);
     point(p.x-dy*k,p.y+dx*k);point(p.x+dy*k,p.y-dx*k);
     const start=base+2*j,end=base+2*((j+1)%n);
     indices.push(start,start+1,end,end,start+1,end+1);
    }
    if(!arrow)continue;
    const {dx,dy}=arrow,tip=arrow;
    const head=positions.length/3,l=5+width,w=3+width;
    point(tip.x+dx*l,tip.y+dy*l);
    point(tip.x-dx*l-dy*w,tip.y-dy*l+dx*w);
    point(tip.x-dx*l+dy*w,tip.y-dy*l-dx*w);
    indices.push(head,head+1,head+2);
   }
   const g=mesh.geometry;
   if(!g.attributes.position||g.attributes.position.count<positions.length/3||g.index.count<indices.length){
    g.dispose();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(2*positions.length),3).setUsage(T.DynamicDrawUsage));
    g.setIndex(new T.BufferAttribute(new Uint16Array(2*indices.length),1).setUsage(T.DynamicDrawUsage));
   }
   g.attributes.position.array.set(positions);g.attributes.position.needsUpdate=true;
   g.index.array.set(indices);g.index.needsUpdate=true;
   g.setDrawRange(0,indices.length);
  }
  const fine=frontView||focused;
  draw(edge,fine?1.95:3.75);draw(ink,fine?1.08:2.2);
  canvas.dataset.fluxLoops=String(loops.length);
 }
 function shield(percent,field){
  const opacity=1-percent/100;
  if(shell.opacity===opacity&&flux.visible===(field&&percent>0))return;
  shell.opacity=opacity;
  if(shell.transparent!==(percent>0)){
   shell.transparent=percent>0;shell.depthWrite=!shell.transparent;shell.needsUpdate=true;
   for(const cover of covers)cover.castShadow=!shell.transparent;
  }
  core.visible=percent>0;flux.visible=field&&core.visible;
  if(!flux.visible){fluxKey=null;canvas.dataset.fluxLoops='0'}
  queue();
 }
 for(const [x,r,w,paint] of [[-2,.67,1.9,cream],[.77,.86,2.1,cast],[2.45,.56,1.18,cast]]){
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
    box(assembly,paint,w*.77,.12,.35,x,.16,sign*.54);
    box(assembly,paint,w*.69,.43,.18,x,.41,sign*.47);
    for(const k of [-1,1])bolt(assembly,x+k*w*.31,.23,sign*.65);
   }
  }
  if(x<0){
   for(let j=0;j<42;j++){
    const a=j*Math.PI/21;
    box(assembly,cream,w*.9,.12,.018,x,1+.69*Math.cos(a),.69*Math.sin(a)).rotation.x=a;
   }
   box(assembly,cream,.72,.35,.58,x+.25,1.8,0);
   box(assembly,cream,.77,.04,.62,x+.25,1.99,0);

  }else{
   box(assembly,x>2?cream:cast,.56,.45,.25,x,.96,r);
   for(let k=0;k<6;k++)cyl(assembly,black,.038,.038,.055,x+.31,.88+.14*(k%2),r-.08+.08*Math.floor(k/2));
   for(const k of [-1,1]){
    for(let j=-5;j<=5;j++){
     const a=j*.05;
     box(assembly,black,.19,.028,.012,x+k*w*.39,1+r*Math.sin(a),r*Math.cos(a)).rotation.x=-a;
    }
   }
   box(assembly,steel,.59,.024,.35,x,1+r*.84,r*.55).rotation.x=.58;
  }
 }
 cyl(shaft,steel,.135,.135,4.7,0,0,0);
 for(const [x,w,m] of [[-.82,.13,steel],[-.65,.21,black],[-.51,.1,steel]]){
  cyl(shaft,m,.244,.244,w,x,0,0);
 }
 box(shaft,red,.42,.045,.066,-.66,.237,0);
 // Přístrojová deska před stroji. Pevná část napájí měnič, přepojované
 // kabely odpovídají párům skutečně propojených zdířek na desce.
 const rack=new T.Group(),leads=new T.Group();
 scene.add(rack,leads);
 const housing=enamel(0x334856,.26,.26,.55),face=enamel(0xe1e6e2,.07,.29,.35),rim=mat(0x586771,.48,.25);
 const collar=mat(0x363f42,.32),socketMetal=mat(0x91a4ab,.72,.2),socketHole=mat(0x19262c);
 function roundBox(p,m,w,h,d,x,y,z,r=.035){
  r=Math.min(r,w*.23,h*.23,d*.23);
  const a=w/2-r,b=h/2-r,s=new T.Shape();
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
  s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:5});
  g.translate(0,0,-d/2+r);return add(p,g,m,x,y,z);
 }
 function casing(parent,w,top,d,x,z){
  const body=roundBox(parent,housing,w,d,top,x,top/2,z,.035);
  const lid=roundBox(parent,face,w-.02,d-.02,.046,x,top,z,.01);
  body.rotation.x=lid.rotation.x=-Math.PI/2;
  // Měkký kontaktní stín základny doplňuje směrový stín světla.
  const pad=.19,bitmap=document.createElement('canvas'),density=160;
  bitmap.width=Math.ceil((w+2*pad)*density);bitmap.height=Math.ceil((d+2*pad)*density);
  const ctx=bitmap.getContext('2d');
  ctx.scale(density,density);ctx.fillStyle=ctx.shadowColor='#263c47';
  ctx.shadowBlur=.105*density;
  ctx.beginPath();ctx.roundRect(pad,pad,w,d,.065);ctx.fill();
  const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;
  const shadow=add(parent,new T.PlaneGeometry(w+2*pad,d+2*pad),
   new T.MeshBasicMaterial({map,transparent:true,opacity:.38,depthWrite:false,toneMapped:false}),x+.023,-.003,z+.03);
  shadow.rotation.x=-Math.PI/2;shadow.castShadow=shadow.receiveShadow=false;
 }
 const cablePaint=[0x1654c0,0xcd421e,0x008763].map(color=>mat(color,.1,.28));
 function tag(parent,x,y,z,w,h,caption,bg='#e1e6e2',ink='#294650'){
  const image=document.createElement('canvas');
  image.width=Math.max(256,Math.round(680*w));image.height=Math.round(image.width*h/w);
  const c=image.getContext('2d'),map=new T.CanvasTexture(image);
  const draw=reading=>{paintMeasurementFace(c,image.width,image.height,caption,ink,bg,reading);map.needsUpdate=true};
  draw();map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
  const o=add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z);
  o.rotation.x=-Math.PI/2;o.castShadow=false;return draw;
 }
 function post(parent,x,y,z,color,front=false){
  function ring(radius,height,offset,material){
   const part=add(parent,new T.CylinderGeometry(radius,radius,height,32),material,x,y+(front?0:offset),z+(front?offset:0));
   if(front)part.rotation.x=Math.PI/2;
  }
  ring(.082,.036,.004,collar);
  ring(.069,.022,.03,color===black||color===rim?socketMetal:color);
  ring(.045,.012,.042,socketMetal);
  ring(.034,.009,.046,socketHole);
  return [x,y,z];
 }
 function panel(x,w,caption,parent=rack){
  casing(parent,w,.478,1.52,x,3.04);
  tag(parent,x,.506,3.54,w-.12,.33,caption);
 }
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
  function cable(a,b,paint,via,front=false,otherFront=false,thickness=.032){
   const parts=[];
   const end=(p,facing)=>{
    const [x,y,z]=p;
    const plug=add(leads,new T.CylinderGeometry(.052,.059,.148,18),paint,x,y+(facing?0:.09),z+(facing?.09:0));
    parts.push(plug);
    if(facing)plug.rotation.x=Math.PI/2;
    return [x,y+(facing?0:.15),z+(facing?.15:0)];
   };
   const points=[end(a,front),...via,end(b,otherFront)];
   parts.push(tube(leads,paint,points,thickness));
   return parts;
  }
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
  statorFace.visible=frontView&&core.visible;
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
  spindle.visible=on;
 }
 function home(){
  isolate(false);az=dualView ? -.72 : -.12;el=dualView ? .53 : homeAngle;
  d=homeDistance;center.copy(homeCenter);queue();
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
 function front(){
  isolate(true);frontView=true;az=Math.PI/2;el=0;d=3.45;
  center.set(.77,1,0);queue();
 }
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
 return {home,focus,front,zoom,route,shield,ammeter,rotate(angle,pulse=1,level=0,now=0){
  wave=pulse;shaft.rotation.x=angle;shake=level;time=now;queue();
 }};
}
