/* Parametrická sestava: obecný patkový kroužkový motor, ne CAD konkrétního výrobce. */
'use strict';
function mountMotor(canvas){
 const T=THREE;
 const gl=new T.WebGLRenderer({canvas,antialias:true});gl.setPixelRatio(Math.min(2.5,Math.max(1.75,window.devicePixelRatio||1)));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.setClearColor(0xeef4f3);
 gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.02;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,60);
 scene.add(new T.HemisphereLight(0xe7f2ff,0x647581,1.15));
 const key=new T.DirectionalLight(0xffefd7,2.7);key.position.set(-2,6,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.7,bottom:-3.4,near:.1,far:12});key.shadow.normalBias=.018;scene.add(key);
 const fill=new T.DirectionalLight(0xc5ddff,1.35);fill.position.set(1,2,-4);scene.add(fill);
 // Neutral studio reflections give machined steel and cast paint distinct finishes.
 const studio=new T.Scene();studio.background=new T.Color(0x415363);
 for(const [w,h,p,e] of [[5,3,[-5,4,3],4],[2,5,[4,3,-4],3],[4,2,[0,6,0],5],[4,3,[1,1,6],1.6]]){
  const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(e,e,e),toneMapped:false,side:T.DoubleSide}));
  light.position.fromArray(p);light.lookAt(0,0,0);studio.add(light);
 }
 const pmrem=new T.PMREMGenerator(gl),environment=pmrem.fromScene(studio,.04);pmrem.dispose();scene.environment=environment.texture;
 for(const light of studio.children){light.geometry.dispose();light.material.dispose();}
 const mat=(color,metalness=.1,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const paint=mat(0x315e6b,.26,.41),rim=mat(0x4d6971,.43),dark=mat(0x26323b,.5),steel=mat(0xaeb9bb,.84,.27),iron=mat(0x303d46,.42),copper=mat(0xc47235,.46),bronze=mat(0xc9a04c,.53,.27),plate=mat(0x9aabad,.28),rubber=mat(0x30342f),orange=mat(0x9e461a,.22),ivory=mat(0xffe6b5);
 const outer=new T.Group(),axle=new T.Group(),inside=new T.Group(),lock=new T.Group(),power=new T.Group();scene.add(outer,inside,axle,lock,power);
 function add(parent,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const box=(p,m,w,h,d,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function cyl(p,m,r1,r2,d,x,y,z,n=64){const o=add(p,new T.CylinderGeometry(r1,r2,d,n),m,x,y,z);o.rotation.z=-Math.PI/2;return o}
 function bolt(p,x,y,z,a=false){const o=add(p,new T.CylinderGeometry(.038,.038,.03,6),steel,x,y,z);if(a)o.rotation.z=Math.PI/2;return o}
 function tube(p,m,points,r=.021){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),44,r,8,false),m)}
 const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.16,color:0x293f47}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);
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
 rounded(scene,dark,4.24,.095,1.77,-.08,.06,0,.022);rounded(scene,plate,4.24,.041,1.77,-.08,.12,0,.014);
 const y=.96;
 for(const x of [-.67,.67])for(const z of [-.49,.49]){
  rounded(scene,paint,.52,.13,.43,x,.20,z);rounded(scene,paint,.33,.41,.29,x,.44,z*.82,.04);
  bolt(scene,x-.15,.304,z);bolt(scene,x+.15,.304,z);
 }
 turned(outer,paint,[[0,-.83],[.58,-.83],[.62,-.80],[.625,-.76],[.625,.76],[.62,.80],[.58,.83],[0,.83]],0,y,0);
 for(let j=0;j<29;j++){
  const t=(.50+j/28*5.28);
  const fin=rounded(outer,paint,1.53,.152,.045,0,y+.663*Math.cos(t),.663*Math.sin(t),.013);fin.rotation.x=t;
 }
 for(const s of [-1,1]){
  const shield=turned(outer,paint,[[.13,0],[.61,0],[.651,.012],[.666,.036],[.663,.067],[.641,.083],[.565,.105],[.435,.151],[.332,.184],[.285,.215],[.164,.218],[.143,.234],[.13,.234]],s*.812,y,0);
  shield.rotation.z=-s*Math.PI/2;
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=rounded(outer,rim,.043,.245,.068,s*.947,y+.443*Math.cos(a),.443*Math.sin(a),.011);b.rotation.x=a;
  }
  cyl(outer,steel,.156,.156,.031,s*1.043,y,0,80);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;bolt(outer,s*.95,y+.563*Math.cos(t),.563*Math.sin(t),true)}
 }
 // Kryt zadního ventilátoru a komory kroužků tvoří oddělené části.
 turned(outer,paint,[[.403,-.29],[.481,-.29],[.512,-.25],[.512,.15],[.504,.233],[.482,.278],[.448,.31],[.409,.316]],1.37,y,0);cyl(outer,rim,.45,.47,.035,1.682,y,0,96);cyl(outer,dark,.395,.395,.029,1.702,y,0,96);
 for(const r of [.13,.2,.27,.34,.39]){const g=add(outer,new T.TorusGeometry(r,.008,8,56),rim,1.724,y,0);g.rotation.y=Math.PI/2}
 for(let i=0;i<8;i++){const t=i*Math.PI/4;const b=box(outer,rim,.022,.395,.012,1.725,y+.20*Math.cos(t),.20*Math.sin(t));b.rotation.x=t}
 turned(axle,steel,[[0,-2.015],[.072,-2.015],[.087,-1.996],[.087,-1.65],[.105,-1.64],[.105,-1.15],[.125,-1.144],[.125,1.16],[.09,1.164],[.09,1.64],[.07,1.66],[0,1.66]],0,0,0);cyl(axle,steel,.17,.17,.14,-1.34,0,0);box(axle,steel,.25,.056,.058,-1.59,.094,0);box(axle,rim,.14,.164,.062,-1.55,-.17,-.033);axle.position.y=y;
 box(axle,ivory,.13,.012,.027,-1.87,.085,0); // Asymmetric witness mark on the exposed shaft.
 for(let j=0;j<3;j++){
  const x=1.09+.117*j;cyl(axle,rubber,.197,.197,.090,x,0,0);cyl(axle,bronze,.204,.204,.054,x,0,0);box(inside,dark,.038,.102,.069,x,y+.226,0);
  tube(inside,copper,[[x,y+.27,0],[x,y+.36,.08],[x,y+.34,.23],[1.30,y+.24,.38]]);
 }
 const stack=cyl(axle,iron,.362,.362,1.32,0,0,0);stack.name='Rotorový paket';
 for(let i=0;i<24;i++){const t=i*Math.PI/12;const o=box(axle,copper,1.27,.048,.052,0,.347*Math.cos(t),.347*Math.sin(t));o.rotation.x=t}
 for(const s of [-1,1]) for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=a+.42,r=.344;
  tube(axle,copper,[[s*.65,r*Math.cos(a),r*Math.sin(a)],[s*.76,r*Math.cos(a+.13),r*Math.sin(a+.13)],[s*.77,r*Math.cos(b-.1),r*Math.sin(b-.1)],[s*.65,r*Math.cos(b),r*Math.sin(b)]],.027);
 }
 for(let j=0;j<36;j++){const t=j*Math.PI/18;if(t>.32&&t<2.36)continue;const seg=box(inside,iron,1.52,.173,.077,0,y+.485*Math.cos(t),.485*Math.sin(t));seg.rotation.x=t;const v=box(inside,copper,1.42,.054,.039,0,y+.434*Math.cos(t+.055),.434*Math.sin(t+.055));v.rotation.x=t; }
 for(let i=0;i<9;i++){const t=i*Math.PI*2/9;const o=box(axle,dark,.055,.22,.07,1.51,.21*Math.cos(t),.21*Math.sin(t));o.rotation.x=t}
 // Víko svorkovnice je v měřicí scéně odklopeno; modrá = stator, měděná = rotor.
 const ports=[];
 function terminals(p,x,y,z,body,n){
  rounded(p,body,.57,.17,.42,x,y-.08,z,.024);rounded(p,dark,.46,.034,.31,x,y+.012,z,.012);
  for(let i=0;i<3;i++){const q=[x-.14+i*.14,y+.073,z];const b=add(p,new T.CylinderGeometry(.038,.046,.078,16),bronze,q[0],q[1]-.02,q[2]);bolt(p,q[0],q[1]+.028,q[2]);ports.push(q)}
  const lid=rounded(p,body,.55,.051,.405,x,y+.196,z-.20,.014);lid.rotation.x=-1.05;
 }
 terminals(scene,-.22,1.65,.18,paint,1);terminals(scene,1.34,1.17,.49,orange,2);
 const glands=[V3(-.535,1.58,.22),V3(1.655,1.10,.51)];
 function V3(x,y,z){return new T.Vector3(x,y,z)}
 for(const p of glands){
  cyl(scene,dark,.077,.077,.045,p.x,p.y,p.z,8);
  cyl(scene,rubber,.051,.056,.067,p.x,p.y,p.z,24);
 }

 // Independent fixed restraint; the fork captures the reaction arm of the shaft collar.
 box(scene,dark,.56,.05,.49,-1.51,.193,0);for(const z of [-.18,.18])bolt(scene,-1.53,.237,z);
 box(lock,orange,.20,.25,.14,-1.55,.705,.092);box(lock,orange,.20,.25,.115,-1.55,.705,-.151);box(lock,orange,.22,.055,.38,-1.55,.58,-.026);
 box(lock,ivory,.144,.012,.037,-1.55,.83,.089);box(lock,ivory,.144,.012,.037,-1.55,.83,-.146);
 box(lock,orange,.22,.45,.135,-1.56,.405,0);box(scene,plate,.32,.125,.11,-1.64,.225,.29);
 box(outer,plate,.36,.15,.014,.06,1.21,.595).rotation.x=-.26;
 const bench=new T.Group(),marks=new T.Group(),tableRail=new T.Group(),posts={};scene.add(bench,marks,tableRail);
 const paintByColor=new Map(),connectionKeys=['U','V','W','K','L','M'];
 const get=c=>{if(!paintByColor.has(c))paintByColor.set(c,mat(c,.24,.46));return paintByColor.get(c)};
 // All posts, plugs and cable origins move with the rack. The front edge of
 // the auxiliary strip stays behind the motor base and both open lids.
 const V=(x,y,z)=>new T.Vector3(x,y,z),scale=6.1,rackV=(x,y,z)=>V(x*scale-.06,y*4.85,z*scale);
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
 for(const k of Object.keys(posts))posts[k]=rackV(...posts[k].toArray());
 for(const [i,p] of ports.entries())posts[connectionKeys[i]]=V(...p);
 let wireKey='';
 const wires=measurementWireColors.map(c=>mat(c,.05,.43));
 function motorCable(branches,side){
  if(!branches.length)return;
  const gland=glands[side],direction=side?1:-1;
  const centroid=branches.reduce((sum,b)=>sum.add(b.p),V(0,0,0)).divideScalar(branches.length);
  const entry=centroid.add(V(0,-.055,.23));
  const approach=gland.clone().add(V(direction*.27,.045,.11));
  const face=gland.clone().add(V(direction*.045,0,0));
  tube(power,rubber,[entry,entry.clone().lerp(approach,.44).add(V(0,-.12,.06)),approach,face].map(p=>p.toArray()),branches.length===2?.045:.054);
  for(const {p,q,i,phase} of branches){
   const color=wires[i%wires.length],offset=(phase-1)*.025;
   tube(power,color,[p,p.clone().add(V(0,.069,0)),entry.clone().add(V(offset,.018,0)),entry.clone().add(V(offset,0,.026))].map(r=>r.toArray()),.014);
   const inner=gland.clone().add(V(-direction*.051,offset*.4,offset));
   const bend=inner.clone().add(V(-direction*.08,.14,0));
   tube(power,color,[inner,bend,q.clone().add(V(direction*.024,.074,.025)),q].map(r=>r.toArray()),.012);
   for(const e of [p,q])add(power,new T.CylinderGeometry(.025,.025,.073,20),color,e.x,e.y+.032,e.z);
  }
 }
 function route(edges,auxiliary){
  const sig=JSON.stringify([edges,auxiliary]);if(sig===wireKey)return;wireKey=sig;
  for(const o of [...power.children]){power.remove(o);o.geometry.dispose();}
  for(const o of [...tableRail.children]){
   tableRail.remove(o);o.geometry.dispose();
   if(o.material.map){o.material.map.dispose();o.material.dispose();}
  }
  const tablePosts={},parts={box:rackBoxes,cylinder:jack,textTag,V,rig:tableRail,marks:tableRail,posts:tablePosts};
  let leads;
  if(auxiliary){
   rackBoxes(tableRail,0,.331,-.172,.62,.008,.072,0x586771);
   for(const x of [-.29,.29])rackBoxes(tableRail,x,.331,-.246,.017,.008,.09,0x586771);
   drawMeasurementAuxiliary(parts);
   leads=edges.map(([a,b],i)=>({ends:connectionKeys.includes(a)&&auxiliaryTerminal(b)?[b,a]:[a,b],sources:[i],
    internal:![a,b].some(id=>connectionKeys.includes(id)||freeMeasurementPlug(id))}));
  }else{
   const direct=measurementTableWiring(edges,connectionKeys);leads=direct.leads;
   drawMeasurementJunctions(direct.junctions,parts);
  }
  const routedPosts={...posts,...Object.fromEntries(Object.entries(tablePosts).map(([id,p])=>[id,rackV(...p.toArray())]))};
  const bundles=[[],[]];
  const locate=id=>{
   if(!freeMeasurementPlug(id))return routedPosts[id];
   const [x,y]=id.slice(1).split(':').map(Number);
   return rackV((x/620-.5)*.64,.35,-.40+.25*(y+190)/728);
  };
  leads.forEach(({ends:[a,b],sources:[i],internal})=>{
   const p=locate(a),q=locate(b);if(!p||!q)return;
   if((a.startsWith('table:')||auxiliaryTerminal(a))&&connectionKeys.includes(b)){
    const slot=connectionKeys.indexOf(b);
    bundles[Math.floor(slot/3)].push({p,q,i,phase:slot%3});return;
   }
   const color=wires[i%wires.length];
   const start=p.clone().add(V(0,.068,0)),end=q.clone().add(V(0,.068,0));
   if(internal){
    const depth=4.85*(.336-.005*(i%6));
    const head=start.clone().add(V(0,.025,.17)),tail=end.clone().add(V(0,.025,.17));
    const bend=r=>r.clone().setY(depth);
    tube(power,color,[p,start,head,bend(head),bend(tail),tail,end,q].map(r=>r.toArray()),.011);
   }else{
   const d=p.distanceTo(q),h=Math.max(p.y,q.y)+.16+Math.min(.48,d*.11)+(i%5)*.045;
   const offset=((i%7)-3)*.033;
   const P=p.clone().lerp(q,.22),Q=p.clone().lerp(q,.78);
   P.y=h;Q.y=h+.04;P.x+=offset;Q.x+=offset;
   tube(power,color,[p,start,P,Q,end,q].map(x=>x.toArray()),.014);
   }
   for(const e of [p,q])add(power,new T.CylinderGeometry(.025,.025,.073,20),color,e.x,e.y+.032,e.z);
  });
  for(const [side,branches] of bundles.entries())motorCable(branches,side);
 }
 const homeCenter=V(-.06,.96,-1.06),homeAngle=.77,homeDistance=9.45;
 const center=homeCenter.clone(),pointers=new Map();
 let az=-.37,el=homeAngle,d=homeDistance,full=true,radius=d,frame=0;
 function queue(){if(!frame)frame=requestAnimationFrame(render)}
 function render(){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight,pr=gl.getPixelRatio();
  if(!w||!h)return;
  if(Math.abs(canvas.width-w*pr)>1||Math.abs(canvas.height-h*pr)>1)gl.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();radius=d*(camera.aspect>2.65?.87:1)*Math.max(1,1.13/camera.aspect);
  camera.position.copy(center).add(V(radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)));
  camera.lookAt(center);
  gl.render(scene,camera);
 }
 function set(next){lock.visible=next.block;route(next.links||[],next.auxiliary);}
 function cut(v){full=!v;outer.visible=full;inside.visible=!full;canvas.setAttribute('aria-label',v?'Vinutý rotor, tři sběrací kroužky a stator':'Konstrukce motoru na patkách');queue();}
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
 function home(){az=-.37;el=homeAngle;d=homeDistance;center.copy(homeCenter);queue();}
 const resize=new ResizeObserver(queue);resize.observe(canvas);
 cut(false);set({block:false});
 window.addEventListener('pagehide',()=>{resize.disconnect();cancelAnimationFrame(frame);environment.dispose();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});gl.dispose()},{once:true});
 return {set,cut,zoom,home,readings(values){readMeters(values);queue()},
  rotate(angle){if(axle.rotation.x!==angle){axle.rotation.x=angle;queue()}}};
}
