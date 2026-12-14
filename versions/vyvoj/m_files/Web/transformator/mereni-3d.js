// Standalone CAD display for the live tr09 terminal graph. No circuit state is stored here.
'use strict';
window.createWiringModel=function(canvas){
const T=THREE,D=window.TrafoLabCAD;
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
renderer.setClearColor(0xf1f6f5);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=.92;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.005,7);
scene.add(new T.HemisphereLight(0xffffff,0x89969e,.55));
const sun=new T.DirectionalLight(0xfff3dd,2.2);sun.position.set(-.62,1.35,.65);scene.add(sun);
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-.67,right:.67,top:.86,bottom:-.58,near:.3,far:2.6});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0011;sun.shadow.bias=-.00015;
const fill=new T.DirectionalLight(0xc8e1ff,.8);fill.position.set(.5,.4,-.7);scene.add(fill);
const materialKey=part=>{const endpoint=/^(stub|sleeve|wire|jacket)_([12])/.exec(part.id);if(endpoint)return (/^(sleeve|jacket)$/.test(endpoint[1])?'jacket':'lead')+(endpoint[2]==='1'?'HV':'LV');return part.group==='core'?'core':part.group==='lv'?'lv':part.group==='hv'?'hv':part.group==='frame'?'frame':part.group==='hardware'?'hardware':part.group==='leads'?'copper':part.id==='terminal_board'?'board':part.id.startsWith('terminal_contact_')?'brass':part.id.startsWith('terminal_body_')?(part.id.startsWith('terminal_body_1')?'terminalHV':'terminalLV'):part.id.startsWith('wrap_')?'wrap':part.id.startsWith('stand_')?'ceramic':'bobbin';};
// Procedural studio reflections stay entirely local: no HDR download or texture dependency.
const studio=new T.Scene();studio.background=new T.Color('#374656');
function softbox(w,h,position,power){const m=new T.MeshBasicMaterial({color:new T.Color().setRGB(power,power,power),side:T.DoubleSide,toneMapped:false}),p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.fromArray(position);p.lookAt(0,0,0);studio.add(p);}
softbox(1.25,4,[-3,.6,1.6],8);
softbox(.28,4,[-2,.4,2.4],12);
softbox(.96,4,[3,.3,1.5],6);
softbox(3,.58,[0,3,-2],9);
softbox(1,3,[.5,0,-3],3.8);
softbox(2.4,3,[-.3,.3,4],.58);
softbox(6,6,[0,-4,0],.08);
softbox(.42,3.8,[-1.85,-1.85,1.5],8.5);
softbox(.16,3.6,[-1.36,-1.9,1.83],4);
softbox(.76,3.4,[1.84,-1.72,.92],5);
softbox(.38,2.1,[.28,-1.3,1.73],2.7);
softbox(.68,3.2,[-1,-1.65,-1.9],6);
softbox(3,1,[.8,3,1.6],1.7);
const pmrem=new T.PMREMGenerator(renderer),reflection=pmrem.fromScene(studio,.01,.1,20);scene.environment=reflection.texture;pmrem.dispose();for(const p of studio.children){p.geometry.dispose();p.material.dispose();}
const floor=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShadowMaterial({opacity:.095,color:0x142738,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor);
// Diffuse contact shadow in floor coordinates, anchored to the four feet.
const contact=new T.Mesh(new T.PlaneGeometry(1.3,1.3),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{showStand:{value:1},showFeet:{value:1}},
 vertexShader:`varying vec2 ground;
 void main(){vec4 world=modelMatrix*vec4(position,1.);ground=world.xz;
 gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`uniform float showStand;
 uniform float showFeet;
 varying vec2 ground;
 float shade(vec2 p,vec2 size,float blur){
  vec2 d=max(abs(p)-size,0.)/blur;
  return exp(-dot(d,d));
 }
 void main(){
  vec2 p=vec2(abs(ground.x),ground.y);
  vec2 feet=p-vec2(.160,0.);
  vec2 stand=p-vec2(.298,-.428);
  float occlusion=.22*shade(p,vec2(.188,.052),.092)
    +showStand*.14*shade(p-vec2(0.,-.428),vec2(.248,.038),.1)
    +.105*shade(ground-vec2(.11,-.14),vec2(.12,.06),.16)
    +showFeet*.38*shade(feet,vec2(.039,.095),.012)
    +showStand*.32*shade(stand,vec2(.019,.074),.012);
  gl_FragColor=vec4(.036,.073,.088,occlusion);
 }`
}));
contact.rotation.x=-Math.PI/2;contact.position.y=-.0005;contact.renderOrder=1;scene.add(contact);
function decode(data){const b=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),out=[];let value=0,shift=0,last=0;for(const byte of b){value+=(byte&127)*2**shift;if(byte&128){shift+=7;continue;}last+=(value%2)?-(value+1)/2:value/2;out.push(last);value=shift=0;}if(shift)throw Error('Neúplný varint');return out;}
function geometry(data){if(!data)return null;const p=decode(data.positions).map(v=>v*D.metadata.coordinateScale),idx=decode(data.indices),adj=Array.from({length:p.length/3},()=>[]),faces=[];
 // Smooth curved surfaces while retaining real sharp edges and planar CAD cut caps.
 for(let i=0;i<idx.length;i+=3){const a=new T.Vector3().fromArray(p,idx[i]*3),b=new T.Vector3().fromArray(p,idx[i+1]*3),c=new T.Vector3().fromArray(p,idx[i+2]*3),n=b.sub(a).cross(c.sub(a)).normalize();faces.push(n);for(let j=0;j<3;j++)adj[idx[i+j]].push(n);}
 const positions=[],normals=[],indices=[],cache=new Map(),normal=new T.Vector3();
 for(let i=0;i<idx.length;i++){const source=idx[i],face=faces[Math.floor(i/3)];normal.set(0,0,0);for(const n of adj[source])if(n.dot(face)>.70710678)normal.add(n);normal.normalize();const key=source+':'+[normal.x,normal.y,normal.z].map(v=>Math.round(v*1e5)).join(',');let target=cache.get(key);if(target===undefined){target=positions.length/3;cache.set(key,target);positions.push(...p.slice(source*3,source*3+3));normals.push(normal.x,normal.y,normal.z);}indices.push(target);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(indices);g.computeBoundingBox();return g;}
const materialCache=new Map();
// The CAD surfaces share a local studio environment. Only exposed metal is metallic.
const finishes={
 board:{color:'#15212a',roughness:.62,clearcoat:.22,clearcoatRoughness:.29,envMapIntensity:.35},
 wrap:{color:'#9b5022',metalness:.32,roughness:.2,clearcoat:1,clearcoatRoughness:.085,envMapIntensity:1.04},
 bobbin:{color:'#c29966',roughness:.38,clearcoat:.42,clearcoatRoughness:.23},
 core:{roughness:.29,envMapIntensity:1.05},
 frame:{roughness:.19,envMapIntensity:1.2},
 hardware:{roughness:.15,envMapIntensity:1.2},
 brass:{color:'#e4ac45',roughness:.16,envMapIntensity:1.35}
};
for(const name of ['hv','lv','copper','leadHV','leadLV'])finishes[name]={roughness:.17,clearcoat:.55,clearcoatRoughness:.11,envMapIntensity:1.22};
for(const name of ['jacketHV','jacketLV','terminalHV','terminalLV'])finishes[name]={roughness:.32,clearcoat:.6,clearcoatRoughness:.18};
function material(part){const key=materialKey(part);if(materialCache.has(key))return materialCache.get(key);const {label,...properties}=D.materials[key],m=new T.MeshPhysicalMaterial({...properties,...finishes[key],side:T.DoubleSide});m.name=label;m.userData.finish=key;
 if(['core','hv','lv'].includes(part.group)){m.onBeforeCompile=shader=>{shader.vertexShader='varying vec3 modelPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelPosition=position;');shader.fragmentShader='varying vec3 modelPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat phase=modelPosition.${part.group==='core'?'z':'y'} / ${part.group==='core'?'0.0005':'0.003'};float stripe=abs(fract(phase)-.5);float footprint=max(fwidth(phase),.001);float ink=(1.0-smoothstep(.04-footprint,.04+footprint,stripe))*(1.0-smoothstep(.3,1.0,footprint));diffuseColor.rgb*=1.0-ink*${part.group==='core'?'.17':'.07'};`);};m.customProgramCacheKey=()=>key;}
 materialCache.set(key,m);return m;}
const rig=new T.Group(),lines=new T.Group(),marks=new T.Group();
scene.add(rig,lines,marks);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const contacts=Object.fromEntries(D.terminals.map(t=>[t.id,V(...t.xyz)]));
const seats={},posts={},cords=[],jumpers=[],cadLayers=new Map();
let previewLayers=null,showLabels=true;
const standard=(color,metalness=.1)=>new T.MeshStandardMaterial({color,roughness:metalness>.5?.17:.31,metalness});
function mesh(group,shape,finish,pos){
 const obj=new T.Mesh(shape,finish);
 if(pos)obj.position.copy(pos);
 group.add(obj);return obj;
}
for(const part of D.parts){
 const solid=mesh(scene,geometry(part),material(part));solid.name=part.id;solid.castShadow=true;solid.receiveShadow=true;
 const group=part.id.startsWith('terminal_screw_')?'terminals':/^(sleeve|jacket)_/.test(part.id)?'leads':part.group==='hardware'?'frame':part.group;
 if(!cadLayers.has(group))cadLayers.set(group,[]);
 cadLayers.get(group).push(solid);
 if(part.id.startsWith('terminal_contact_')){
  const bounds=solid.geometry.boundingBox,seat=bounds.getCenter(new T.Vector3());
  seat.y=bounds.max.y;
  seats[part.id.slice('terminal_contact_'.length)]=seat;
 }
}
function clear(group){
 group.traverse(o=>{
  if(o.isMesh||o.isSprite){
   if(!o.isSprite)o.geometry.dispose();
   o.material.map?.dispose();o.material.dispose();
  }
 });
 group.clear();
}
function box(group,x,y,z,w,h,d,c){
 const part=mesh(group,new T.BoxGeometry(w,h,d),standard(c),V(x,y,z));
 part.castShadow=part.receiveShadow=true;return part;
}
function cylinder(group,point,r,h,c,metal=0){
 return mesh(group,new T.CylinderGeometry(r,r,h,48),standard(c,metal),point.clone().add(V(0,h/2,0)));
}
function textTag(group,msg,point,w,h,color='#233f4b',bg='#ffffff'){
 const bitmap=document.createElement('canvas');
 bitmap.width=640;bitmap.height=Math.round(640*h/w);
 const ctx=bitmap.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,640,bitmap.height);
 ctx.fillStyle=color;ctx.font='bold '+Math.min(bitmap.height*.77,1020/msg.length)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(msg,320,bitmap.height/2+4);
 const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(group===rig||bg==='#e1e6e2'){
  const plate=mesh(group,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,side:T.FrontSide}),point);
  plate.rotation.x=-Math.PI/2;return plate;
 }
 const sprite=new T.Sprite(new T.SpriteMaterial({map,toneMapped:false,depthTest:true,depthWrite:false}));
 sprite.position.copy(point);sprite.scale.set(w,h,1);sprite.renderOrder=10;group.add(sprite);return sprite;
}
const brassThickness=.0025;
const brassFinish=()=>new T.MeshStandardMaterial({color:0xc79942,metalness:.64,roughness:.36,side:T.DoubleSide});
function brassPlate(outline,y,z,row){
 const shape=new T.ExtrudeGeometry(outline,{depth:brassThickness,bevelEnabled:false});
 const plate=mesh(rig,shape,brassFinish(),V(0,y+(row>0?brassThickness:0),z));
 plate.rotation.x=row*Math.PI/2;
 plate.castShadow=plate.receiveShadow=true;
 return plate;
}
function strip(a,b,row,lane,crossX){
 const [p,q]=[seats[a],seats[b]].sort((u,v)=>u.x-v.x);
 const base=p.y-.0005,top=base+.012;
 const half=.0036,bend=.010,start=Math.sign(lane),end=crossX==null?start:-start;
 const points=[new T.Vector2(p.x,start*bend),new T.Vector2(p.x,lane)];
 if(crossX!=null)points.push(new T.Vector2(crossX,lane),new T.Vector2(crossX,-lane));
 points.push(new T.Vector2(q.x,end*Math.abs(lane)),new T.Vector2(q.x,end*bend));
 const tangents=points.slice(1).map((point,i)=>point.clone().sub(points[i]).normalize());
 const railEdge=side=>points.map((point,i)=>{
  const prior=tangents[i-1],next=tangents[i],tangent=prior??next;
  // Sum the normals at each right-angle bend, including a square cap at the risers.
  const along=prior&&next?prior.clone().add(next):tangent;
  const edge=point.clone().add(new T.Vector2(-along.y,along.x).multiplyScalar(side*half));
  if(!prior||!next)edge.addScaledVector(tangent,prior?half:-half);
  return edge;
 });
 const outline=new T.Shape(railEdge(1).concat(railEdge(-1).reverse()));
 outline.closePath();
 const plate=brassPlate(outline,top,p.z,row);
 plate.name=a+'–'+b;jumpers.push(plate.name);
 const feet=[];
 for(const [point,direction] of [[p,start],[q,end]]){
  const zSign=row*direction;
  const foot=mesh(rig,new T.BoxGeometry(2*half,brassThickness,bend+half+.003),
   brassFinish(),V(point.x,base+brassThickness/2,point.z+zSign*(bend+half-.003)/2));
  foot.castShadow=foot.receiveShadow=true;
  const riser=mesh(rig,new T.BoxGeometry(2*half,top-base+brassThickness/2,brassThickness),
   brassFinish(),V(point.x,(top+base)/2+brassThickness/4,point.z+zSign*bend));
  riser.castShadow=riser.receiveShadow=true;
  feet.push(V(point.x,base+brassThickness/2,point.z+zSign*bend));
 }
 plate.userData.route=[feet[0],...points.map(({x,y})=>V(x,top+brassThickness/2,p.z+row*y)),feet[1]];
}
function starBus(prefix,row){
 const ids=[...'UVW'].map(phase=>prefix+phase+'2');
 const [p,,q]=ids.map(id=>seats[id]);
 const lug=.007,offset=.025,width=.007;
 // The flat bar runs beside the row. Only the three tabs reach the winding ends.
 const outline=new T.Shape();
 outline.moveTo(p.x-lug,offset+width);
 outline.lineTo(p.x-lug,offset);
 for(const id of ids){
  const {x}=seats[id];
  outline.lineTo(x-lug,offset);
  outline.lineTo(x-lug,-lug);
  outline.lineTo(x+lug,-lug);
  outline.lineTo(x+lug,offset);
 }
 outline.lineTo(q.x+lug,offset+width);
 outline.closePath();
 const bus=brassPlate(outline,p.y-.0005,p.z,row);
 bus.name=ids.join('–');jumpers.push(ids[0]+'–'+ids[1],ids[1]+'–'+ids[2]);
}
function configureBench(state){
 const {test,delta,group}=state;
 contact.material.uniforms.showStand.value=test==='preview'?0:1;
 clear(rig);clear(marks);jumpers.length=0;renderer.shadowMap.needsUpdate=true;
 for(const id in posts)delete posts[id];
 for(const [side,name] of ['VN','NN'].entries()){
  const prefix=String(side+1),row=side===0?1:-1;
  if(!delta[side])starBus(prefix,row);
  for(const [i,l] of [...'UVW'].entries()){
   const id=prefix+l+'1';
   posts[name+l]=seats[id].clone().setY(contacts[id].y-.0005);
   if(delta[side]){
    // With aligned winding starts, Dyn11 and YNd1 use U2–V1, YNd11 uses U2–W1.
    const dest='UVW'[(i+(group==='YNd11'?2:1))%3];
    const wrap=Math.abs('UVW'.indexOf(dest)-i)===2;
    // YNd11 interleaves all three pairs. Take one inner strip along the other
    // side and lead the last through the clear space between V2 and W1.
    const lane=wrap?.042:group==='YNd11'&&i===1?-.030:.030;
    const crossX=group==='YNd11'&&i===2?(seats[prefix+'V2'].x+seats[prefix+'W1'].x)/2:undefined;
    strip(prefix+l+'2',prefix+dest+'1',row,lane,crossX);
   }
  }
 }
 for(const [id,p] of Object.entries(contacts)){
  const front=id[0]==='1';
  textTag(marks,id,p.clone().add(V(0,.021,front?.064:-.052)),.039,.018,front?'#723512':'#184884','#fffffff0');
 }
 if(test==='preview')return;
 const instruments=test==='dc'?
 [['Zdroj DC',['B+','B−']],['Reostat',['R1','R2']],['A',['A+','A−']],['V',['V1','V2']]]:
 test==='ratio'?[['Zdroj 3~',['L1','L2','L3']],['U  '+(state.feedHigh?'VN':'NN'),['H1','H2']],['U  '+(state.feedHigh?'NN':'VN'),['V1','V2']]]:
 [['Zdroj 3~',['L1','L2','L3']],...['U','V','W'].map((l,i)=>[['A₁','A₂','A₃'][i],['A'+l+'1','A'+l+'2']]),
 ['W₁',['W1I','W1O','W1U','W1N']],['W₂',['W2I','W2O','W2U','W2N']],['U₁',['H1','H2']],['U₂',['V1','V2']]];
 const width=.64/Math.min(4,instruments.length);
 // Four raised connection boxes, with a clear passage behind the terminal board.
 const z=-.428;
 box(rig,0,.371,z,.658,.014,.143,0x586771);if(instruments.length>4)box(rig,0,.371,-.288,.658,.014,.143,0x586771);
 for(const x of [-.298,.298]){
  box(rig,x,.185,z,.018,.37,.025,0x65727a);
  box(rig,x,.009,z,.04,.018,.15,0x39464d);
 }
 instruments.forEach(([title,ids],i)=>{
  const x=-.32+width*(i%4+.5),z=i>=4?-.288:-.428;
  box(rig,x,.401,z,width-.007,.046,.128,0x334856);
  box(rig,x,.426,z,width-.008,.005,.126,0xe1e6e2);
  const ink='#294650';
  textTag(rig,title,V(x,.429,z-.041),width*.83,.036,ink,'#e1e6e2');
  ids.forEach((id,j)=>{
   const px=x+(j-(ids.length-1)/2)*(width-.009)/ids.length;
   const p=V(px,.4285,z+.027);
   const voltage=/^W[12][UN]$/.test(id),current=/^W[12][IO]$/.test(id);
   const size=voltage?.78:1,color=voltage?0x265ab0:current?0xb54529:id.endsWith('+')?0xb04028:0x607382;
   cylinder(rig,p,.014*size,.006,0x363f42);
   cylinder(rig,p.clone().add(V(0,.006,0)),.011*size,.005,color);
   cylinder(rig,p.clone().add(V(0,.011,0)),.006*size,.002,0x19262c);
   posts[id]=p.clone().add(V(0,.013,0));
   textTag(marks,id.startsWith('W')?({I:'I→',O:'I',U:'U→',N:'U'})[id.at(-1)]:id.startsWith('L')?id:id.at(-1),V(px,.429,z-.007),.033,.021,'#203743','#e1e6e2');
  });
 });
}
// All dimensions in metres. Each insulated lead is a sequence of capsules.
// Solve contacts in world coordinates before making the render mesh.
const wireRadius=.0048;
function cableDistance(a,b,c,d,delta){
 const u=b.clone().sub(a),v=d.clone().sub(c),w=a.clone().sub(c);
 const A=u.dot(u),B=u.dot(v),C=v.dot(v),D=u.dot(w),E=v.dot(w),den=A*C-B*B;
 const clip=t=>Math.max(0,Math.min(1,t));
 let s=den>1e-18?clip((B*E-C*D)/den):0;
 let t=C?(B*s+E)/C:0;
 if(t<0||t>1||!C){t=clip(t);s=A?clip((B*t-D)/A):0}
 return delta.copy(w).addScaledVector(u,s).addScaledVector(v,-t).length();
}
function leadShape(a,b,from,to,i,extra){
 const span=a.distanceTo(b),ext=Math.abs(a.z-b.z)>.108;
 const high=Math.max(a.y,b.y)+(ext?.081:.046)+.011*(i%4)+extra;
 const off=(i%2?1:-1)*Math.min(span*.12,.036);
 const arch=(t,h)=>a.clone().lerp(b,t).setY(h);
 const path=[a,...from,arch(.21,high),arch(.5,high-(ext?.022:.006)).add(V(ext?off:0,0,ext?0:off)),arch(.79,high),...to.slice().reverse(),b];
 const curve=new T.CatmullRomCurve3(path);
 return curve.getSpacedPoints(Math.max(22,Math.ceil(curve.getLength()/.009)));
}
function separateLeads(leads,fixed,verify=false){
 const delta=V(0,0,0),segments=[];
 function add(path,radius,locked){
  for(let i=1;i<path.length;i++)segments.push({path,i,a:path[i-1],b:path[i],radius,locked});
 }
 for(const lead of leads)add(lead.points,wireRadius,false);
 for(const obstacle of fixed)add(obstacle.points,obstacle.radius,true);
 function nudge(edge,amount){
  if(edge.locked)return;
  const {path,i}=edge;
  for(let j=Math.max(1,i-4);j<=Math.min(path.length-2,i+3);j++){
   const k=Math.abs(j-i+.5);
   path[j].addScaledVector(delta,amount*(k===.5?1:k===1.5?.71:k===2.5?.35:.1));
  }
 }
 function pass(move){
  let minimum=Infinity;
  for(const s of segments){
   const {a,b}=s,r=s.radius+.002;
   s.x=Math.min(a.x,b.x)-r;s.X=Math.max(a.x,b.x)+r;
   s.y=Math.min(a.y,b.y)-r;s.Y=Math.max(a.y,b.y)+r;
   s.z=Math.min(a.z,b.z)-r;s.Z=Math.max(a.z,b.z)+r;
  }
  segments.sort((a,b)=>a.x-b.x);
  for(let j=0;j<segments.length;j++){
   const s=segments[j];
   for(let k=j+1;k<segments.length&&segments[k].x<=s.X;k++){
    const t=segments[k];
    if(s.path===t.path||s.locked&&t.locked||t.y>s.Y||t.Y<s.y||t.z>s.Z||t.Z<s.z)continue;
    const dist=cableDistance(s.a,s.b,t.a,t.b,delta);
    const gap=dist-s.radius-t.radius;
    minimum=Math.min(minimum,gap);
    if(!move||gap>=.0024)continue;
    if(dist<1e-8)delta.set(0,1,0);else delta.multiplyScalar(1/dist);
    const push=Math.min(.005,.00255-gap)*(s.locked||t.locked?1:.53);
    nudge(s,push);nudge(t,-push);
   }
  }
  return minimum;
 }
 if(verify)return pass(false);
 for(let step=0;step<40;step++){
  if(step<26){
   for(const {points:p} of leads)for(let i=1;i<p.length-1;i++){
    delta.copy(p[i-1]).add(p[i+1]).multiplyScalar(.5);
    p[i].lerp(delta,.3);
   }
  }
  const gap=pass(true);
  if(step>=5&&gap>.0016)break;
 }
 return pass(false);
}
let previousConnections='';
function connect(state){
 const signature=JSON.stringify([state.test,state.group,state.wires]);
 if(previousConnections===signature)return;
 clear(lines);cords.length=0;
 const counts={},totals={},fixed=[],leads=[];
 for(const id of state.wires.flat())totals[id]=(totals[id]||0)+1;
 for(const [id,p] of Object.entries(posts))if(totals[id]){
  fixed.push({points:[p,p.clone().add(V(0,.025*totals[id],0))],radius:.008});
 }
 for(const bridge of rig.children)if(bridge.userData.route){
  fixed.push({points:bridge.userData.route,radius:.0036});
 }
 for(const [i,edge] of state.wires.entries()){
  const color=state.colors[i%state.colors.length];
  const ends=edge.map((id,j)=>{
   if(id.startsWith('~')){
    const [x,y]=id.slice(1).split(':').map(Number);
    const point=V((x-310)*.001,.493+.008*(i%4),-.32+(y+190)*.00072);
    while(fixed.some(f=>f.points.some(p=>point.distanceTo(p)<.026)))point.y+=.028;
    const base=point.clone().add(V(0,-.021,0));
    fixed.push({points:[base,point],radius:.009});
    return {start:point,point:point.clone().add(V(0,.017,0)),parts:[cylinder(lines,point.clone().add(V(0,-.012,0)),.009,.025,color),cylinder(lines,base,.004,.018,0xc3a157,.7)]};
   }
   const base=posts[id];
   if(!base)throw Error('Chybí souřadnice '+id);
   const count=counts[id]||0;counts[id]=count+1;
   const joint=base.clone().add(V(0,count*.025,0));
   const parts=[cylinder(lines,joint,.008,.006,0xb99854,.64),cylinder(lines,joint.clone().add(V(0,.006,0)),.008,.019,color)];
   const start=joint.clone().add(V(0,.016,0)),stacked=count+1<totals[id];
   // Lower stackable plugs have radial outlets. A lead never rises through
   // another plug seated above it.
   const dir=stacked?V(0,0,(count%2?-1:1)*(base.z>0?-1:1)):V(0,1,0);
   const point=start.clone().addScaledVector(dir,stacked?.017:.026);
   return {point,start,parts};
  });
  leads.push({edge,color,ends});
 }
 // Verify the actual tube stations after smoothing, including both plug exits.
 let gap=Infinity;
 const links=fixed.filter(o=>o.radius===.0036);
 for(let attempt=0;attempt<8;attempt++){
  for(const [i,l] of leads.entries()){
   const [a,b]=l.ends;
   const out=e=>[e.point.clone().lerp(e.start,-.5).add(V(0,.009,0))];
   l.points=leadShape(a.point,b.point,out(a),out(b),i,attempt*.006*((i*7+attempt)%4));
  }
  separateLeads(leads,fixed);
  for(const l of leads){
   const curve=new T.CatmullRomCurve3([l.ends[0].start,...l.points,l.ends[1].start]);
   curve.getPointAt=(t,target)=>curve.getPoint(t,target);
   curve.getTangentAt=(t,target)=>curve.getTangent(t,target);
   l.curve=curve;l.rings=2*(l.points.length+1);
   l.points=curve.getPoints(l.rings);
  }
  gap=separateLeads(leads,links,true);
  if(gap>.0003)break;
 }
 canvas.dataset.clearanceMm=String(Math.min(.004,gap)*1000);
 for(const {edge,color,curve,rings,ends} of leads){
  const cord=mesh(lines,new T.TubeGeometry(curve,rings,wireRadius,16,false),standard(color));
  cord.name=edge.join(' ↔ ');
  cords.push([cord,...ends.flatMap(e=>e.parts)]);
 }
 previousConnections=signature;
 canvas.dataset.cables=String(cords.length);
 canvas.dataset.bridges=jumpers.join(',');
}
let az=.16,el=.82,zoom=1,view='all',key='',frame=0,drag=null;
function render(){
 frame=0;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 // High-resolution idle frame, bounded by the graphics device and working memory.
 const limit=renderer.capabilities.maxTextureSize;
 const dpr=Math.min(drag?1:Math.max(2,window.devicePixelRatio||1),Math.sqrt(10000000/(w*h)),limit/w,limit/h);
 if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
 if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
 camera.aspect=w/h;
 const top=view==='terminals';
 const preview=key.startsWith('preview');
 const center=preview?(top?V(0,.39,0):V(0,.215,0)):(top?V(0,.433,-.19):V(0,.275,-.175));
 const distance=(preview?Math.max(top?.86:1.04,.94/camera.aspect):top?Math.max(1.21,1.31/camera.aspect):Math.max(1.62,1.51/camera.aspect))/zoom;
 camera.position.copy(center).add(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(distance));
 camera.lookAt(center);camera.updateProjectionMatrix();renderer.render(scene,camera);
}
function queue(){if(!frame)frame=requestAnimationFrame(render)}
function applyVisibility(){
 const preview=key.startsWith('preview');
 const visible=group=>!preview||!previewLayers||previewLayers.has(group);
 for(const [group,parts] of cadLayers)for(const part of parts)part.visible=visible(group);
 rig.visible=visible('terminals');
 marks.visible=showLabels&&visible('terminals');
 contact.visible=!preview||!previewLayers||previewLayers.size>0;
 contact.material.uniforms.showFeet.value=visible('frame')?1:0;
 renderer.shadowMap.needsUpdate=true;
 queue();
}
function reset(next){
 view=next;az=view==='all'?.16:0;el=view==='all'?.96:1.55;zoom=1;queue();
}
canvas.onpointerdown=e=>{if(e.isPrimary){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 az-=(e.clientX-drag[0])*.009;
 el=Math.max(.08,Math.min(1.56,el+(e.clientY-drag[1])*.009));
 drag=[e.clientX,e.clientY];queue();
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;queue()};
function scale(f){zoom=Math.min(3.5,Math.max(.6,zoom*f));queue()}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-.001*e.deltaY))};
const observer=new ResizeObserver(queue);observer.observe(canvas);
return {
 update(state){
  const k=state.test+state.group+(state.test==='ratio'?state.feedHigh:'');
  if(k!==key){configureBench(state);key=k;applyVisibility()}
  connect(state);queue();
 },
 select(i){
  cords.forEach((parts,n)=>parts.forEach(p=>{
   p.material.transparent=i>=0&&i!==n;p.material.opacity=p.material.transparent?.13:1;
   p.material.depthWrite=!p.material.transparent;
  }));queue();
 },
 labels(value){showLabels=value;applyVisibility()},
 layers(visible){previewLayers=new Set(visible);applyVisibility()},
 reset,scale,
 dispose(){observer.disconnect();cancelAnimationFrame(frame);clear(scene);sun.shadow.dispose();reflection.dispose();renderer.dispose();renderer.forceContextLoss()}
};
};
