// Standalone CAD display for the live tr09 terminal graph. No circuit state is stored here.
'use strict';
window.createWiringModel=function(canvas,scope=null){
const T=THREE,D=window.TrafoLabCAD;
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.005,7);
// Svislé válce vinutí odrážejí při pohledu shora dolní část okolí.
const {environment:reflection,key:sun}=measurementLighting(renderer,scene,.21,[
 [.42,3.8,[-1.85,-1.85,1.5],5.6],[.14,3.6,[-1.36,-1.9,1.83],2.7],
 [.64,3.4,[1.84,-1.72,.92],3.7],[.35,2.1,[.28,-1.3,1.73],1.2],
 [.62,3.2,[-1,-1.65,-1.9],4.6],[.35,4,[-2,.4,2.4],3],[.6,4,[3,.3,1.5],2]
]);
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
sun.shadow.normalBias=.0011;sun.shadow.bias=-.00015;
const materialKey=part=>{const endpoint=/^(stub|sleeve|wire|jacket)_([12])/.exec(part.id);if(endpoint)return (/^(sleeve|jacket)$/.test(endpoint[1])?'jacket':'lead')+(endpoint[2]==='1'?'HV':'LV');return part.group==='core'?'core':part.group==='lv'?'lv':part.group==='hv'?'hv':part.group==='frame'?'frame':part.group==='hardware'?'hardware':part.group==='leads'?'copper':part.id==='terminal_board'?'board':part.id.startsWith('terminal_contact_')?'brass':part.id.startsWith('terminal_body_')?(part.id.startsWith('terminal_body_1')?'terminalHV':'terminalLV'):part.id.startsWith('wrap_')?'wrap':part.id.startsWith('stand_')?'ceramic':'bobbin';};
const floor=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShadowMaterial({opacity:.16,color:0x293f47,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor);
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
 board:{color:'#101923',roughness:.41,clearcoat:.22,clearcoatRoughness:.19,envMapIntensity:.14},
 wrap:{color:'#a14313',metalness:.52,roughness:.24,clearcoat:.66,clearcoatRoughness:.14,envMapIntensity:.84},
 bobbin:{color:'#c29966',roughness:.38,clearcoat:.42,clearcoatRoughness:.23},
 core:{roughness:.29,envMapIntensity:1.05},
 frame:{color:'#647481',roughness:.3,envMapIntensity:.49},
 hardware:{roughness:.19,envMapIntensity:.92},
 brass:{color:'#cb8c29',roughness:.2,envMapIntensity:1.02}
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
let previewLayers=null,showLabels=true,readMeters=()=>{},opening=0;
const standard=(color,metalness=.1)=>new T.MeshStandardMaterial({color,roughness:metalness>.5?.17:.31,metalness});
function mesh(group,shape,finish,pos){
 const obj=new T.Mesh(shape,finish);
 if(pos)obj.position.copy(pos);
 group.add(obj);return obj;
}
const assembly=new T.Group();scene.add(assembly);
for(const part of D.parts){
 const solid=mesh(assembly,geometry(part),material(part));solid.name=part.id;solid.castShadow=true;solid.receiveShadow=true;
 const group=part.id.startsWith('terminal_screw_')?'terminals':/^(sleeve|jacket)_/.test(part.id)?'leads':part.group==='hardware'?'frame':part.group;
 if(!cadLayers.has(group))cadLayers.set(group,[]);
 cadLayers.get(group).push(solid);
 if(part.id.startsWith('terminal_contact_')){
  const bounds=solid.geometry.boundingBox,seat=bounds.getCenter(new T.Vector3());
  seat.y=bounds.max.y;
  seats[part.id.slice('terminal_contact_'.length)]=seat;
 }
}
// Posuvník ovládá fyzické vrstvy. Výběr částí v prohlídce zůstává nezávislý.
const layers=new Map();
for(const [group,parts] of cadLayers){
 for(const part of parts){
  const name=part.name;
  const layer=/^(stand|board)_/.test(name)||name==='terminal_board'?'board':
   name.startsWith('wrap_')?'wrap':name.startsWith('interlayer_')?'interlayer':
   group==='leads'?(name.split('_')[1].startsWith('1')?'leadHV':'leadLV'):group;
  if(!layers.has(layer))layers.set(layer,[]);
  layers.get(layer).push(part);
 }
}
const fadeLayer=new Map(Array.from(layers,([name,parts])=>[name,measurementLayer(...parts)]));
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
 const ctx=bitmap.getContext('2d');
 const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;
 const paint=reading=>{paintMeasurementFace(ctx,bitmap.width,bitmap.height,msg,color,bg,reading);map.needsUpdate=true;};
 paint();
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(group===rig||bg==='#e1e6e2'){
  const plate=mesh(group,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,side:T.FrontSide}),point);
  if(scope&&group===marks){
   plate.material.transparent=true;plate.material.depthTest=false;plate.material.depthWrite=false;plate.renderOrder=12;
  }
  plate.rotation.x=-Math.PI/2;return paint;
 }
 const sprite=new T.Sprite(new T.SpriteMaterial({map,toneMapped:false,depthTest:!(scope&&group===marks),depthWrite:false}));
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
// The raised instrument faces carry their own legends. Keep the recessed
// shelf below the screen clear for the three probe connections.
function instrumentPanel(title,x,width){
 const scopeFace=title==='Osciloskop',source=title.startsWith('Zdroj');
 const panel=new T.Group(),height=scopeFace ? .138 : .079;
 rig.add(panel);
 panel.rotation.x=-.69;
 panel.position.set(x,.43+height*.39,-.471-height*.32);
 function shell(w,h,z,d,r,color){
  const shape=new T.Shape(),u=w/2,v=h/2;
  shape.moveTo(-u+r,-v);shape.lineTo(u-r,-v);shape.quadraticCurveTo(u,-v,u,-v+r);
  shape.lineTo(u,v-r);shape.quadraticCurveTo(u,v,u-r,v);
  shape.lineTo(-u+r,v);shape.quadraticCurveTo(-u,v,-u,v-r);
  shape.lineTo(-u,-v+r);shape.quadraticCurveTo(-u,-v,-u+r,-v);
  return mesh(panel,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2,curveSegments:5}),standard(color),V(0,0,z));
 }
 shell(width,height,-.047,.045,.009,0x344653);
 shell(width-.008,height-.009,-.002,.005,.006,0xd4dddf);
 box(rig,x,.424,-.485,width*.83,.018,.026,0x41545d);
 // Printed faceplate. Lettering and graduations are in the local panel
 // coordinates, outside the display, keys, knobs and mounting bracket.
 const bitmap=document.createElement('canvas'),ctx=bitmap.getContext('2d');
 bitmap.width=1024;bitmap.height=Math.round(bitmap.width*(height-.016)/(width-.016));
 const w=bitmap.width,h=bitmap.height,unit=w/(width-.016);
 ctx.fillStyle='#e3e8e9';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#243a47';ctx.fillRect(0,0,w,.025*unit);
 ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='600 '+Math.round(.019*unit)+'px Arial';
 ctx.fillText(title,w/2,.013*unit,w-20);
 const cx=width/2-.034;
 if(!scopeFace){
  const y=.044*unit;
  ctx.lineWidth=.002*unit;
  if(source){
   for(let j=0;j<3;j++){
    ctx.strokeStyle=['#a94325','#334a56','#b58121'][j];ctx.beginPath();
    for(let i=0;i<=120;i++)ctx.lineTo(w*(.12+.76*i/120),y-.012*unit*Math.sin(Math.PI*i/60-j*2*Math.PI/3));
    ctx.stroke();
   }
  }else{
   ctx.strokeStyle='#126a61';ctx.beginPath();ctx.moveTo(w/6,y-.012*unit);ctx.lineTo(w*5/6,y-.012*unit);
   for(const p of [w/6,w/2,w*5/6]){
    ctx.moveTo(p,y-.012*unit);ctx.lineTo(p,y-.005*unit);
    ctx.rect(p-.004*unit,y-.005*unit,.008*unit,.013*unit);
    ctx.moveTo(p,y+.008*unit);ctx.lineTo(p,y+.016*unit);
   }
   ctx.stroke();
  }
 }else{
  ctx.strokeStyle='#51636d';ctx.lineWidth=.0011*unit;
  for(let j=0;j<3;j++)for(let k=-5;k<=5;k++){
   const a=k*.41,px=w/2+(cx+.007)*unit,py=h/2+(.013+(j-1)*.031)*unit;
   ctx.beginPath();
   for(const r of [.0115,.014])ctx.lineTo(px+unit*r*Math.sin(a),py-unit*r*Math.cos(a));
   ctx.stroke();
  }
 }
 const print=new T.CanvasTexture(bitmap);print.colorSpace=T.SRGBColorSpace;
 print.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 mesh(panel,new T.PlaneGeometry(width-.016,height-.016),new T.MeshBasicMaterial({map:print,toneMapped:false}),V(0,0,.0045));
 if(!scopeFace)return;
 const sw=width-.081;
 shell(sw+.008,.092,.005,.004,.004,0x192a34).position.set(-.026,-.013,.005);
 const map=new T.CanvasTexture(document.createElement('canvas'));
 map.colorSpace=T.SRGBColorSpace;
 mesh(panel,new T.PlaneGeometry(sw,.084),new T.MeshBasicMaterial({map,toneMapped:false}),V(-.026,-.013,.0105)).name='scope-screen';
 for(const [j,color] of [0xe3b64c,0x299fba,0x596f78].entries()){
  const y=.018-j*.031;
  for(const [r,z,c] of [[.010,.009,0x263542],[.009,.016,0x415365],[.008,.020,0x354956]]){
   const knob=mesh(panel,new T.CylinderGeometry(r,r,.007,32),standard(c),V(cx+.007,y,z));
   knob.rotation.x=Math.PI/2;
  }
  const a=[-.48,.6,-.2][j];
  box(panel,cx+.007-.005*Math.sin(a),y+.005*Math.cos(a),.024,.0016,.007,.001,0xe5edec).rotation.z=a;
  for(const dy of [-.006,.006])box(panel,cx-.016,y+dy,.008,.013,.007,.005,dy>0?0x647783:0x97a8af);
  box(panel,cx-.016,y+.012,.006,.013,.002,.001,color);
 }
 return ({screen})=>{if(screen){map.image=screen;map.needsUpdate=true}};
}
function configureBench(state){
 const {test,delta,group}=state;
 contact.material.uniforms.showStand.value=test==='preview'?0:1;
 clear(rig);clear(marks);jumpers.length=0;renderer.shadowMap.needsUpdate=true;
 for(const id in posts)delete posts[id];
 if(test==='scope'){
  for(const [id,p] of Object.entries(contacts))posts[id]=seats[id].clone().setY(p.y-.0005);
 }else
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
 readMeters=()=>{};
 if(test==='preview')return;
 const instruments=test==='scope'?[['Zdroj 3~',['L1','L2','L3','N']],['Osciloskop',['I','U+','U−']]]:test==='dc'?
 [['Zdroj DC',['B+','B−']],['Reostat',['R1','R2']],['A',['A+','A−'],'a'],['V',['V1','V2'],'v']]:
 test==='ratio'?[['Zdroj 3~',['L1','L2','L3']],['U  '+(state.feedHigh?'VN':'NN'),['H1','H2'],'u1'],['U  '+(state.feedHigh?'NN':'VN'),['V1','V2'],'u2']]:
 [['Zdroj 3~',['L1','L2','L3']],...['U','V','W'].map((l,i)=>[['A₁','A₂','A₃'][i],['A'+l+'1','A'+l+'2'],['a','b','c'][i]]),
 ['W₁',['W1I','W1O','W1U','W1N'],'w1'],['W₂',['W2I','W2O','W2U','W2N'],'w2'],['U₁',['H1','H2'],'uLine1'],['U₂',['V1','V2'],'uLine2']];
 if(test==='scope'&&state.load)instruments.push(['3 × '+state.load+' · Y',['RU','RV','RW']]);
 let drawScope;
 const frontPanel=test==='scope'?(title,x,width)=>{
  const display=instrumentPanel(title,x,width);
  if(display)drawScope=display;
 }:null;
 const meters=drawMeasurementRig(instruments,{box,cylinder,textTag,V,rig,marks,posts,frontPanel});
 readMeters=drawScope||meters;
 if(state.auxiliary)drawMeasurementAuxiliary({box,cylinder,textTag,V,rig,posts});
}
let previousConnections='';
// The schematic gives a preferred position. In 3D slide along that same
// conductor until the jaws and the insulated handle clear neighbouring leads.
function fitClamp(drawn,index,preferred){
 const path=drawn[index][0].geometry.parameters.path;
 const obstacles=[];
 for(const [i,[tube]] of drawn.entries()){
  if(i===index)continue;
  const {path:other,tubularSegments}=tube.geometry.parameters;
  const points=other.getPoints(tubularSegments);
  for(let j=1;j<points.length;j++)obstacles.push(new T.Line3(points[j-1],points[j]));
 }
 const near=V(0,0,0);
 function clearance(p){
  let d=Infinity;
  for(const segment of obstacles)d=Math.min(d,segment.closestPointToPoint(p,true,near).distanceToSquared(p));
  return Math.sqrt(d)-measurementLeadRadius;
 }
 const length=path.getLength(),eye=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
 let best;
 for(let i=0;i<=40;i++){
  const u=.13+.74*i/40,t=path.getUtoTmapping(u);
  const c=path.getPoint(t),tangent=path.getTangent(t).normalize();
  const jaw=clearance(c)-.024;
  if(best?.gap>0&&jaw<0)continue;
  const up=Math.abs(tangent.y)>.94?V(1,0,0):V(0,1,0);
  up.addScaledVector(tangent,-up.dot(tangent)).normalize();
  const bend=1-Math.abs(tangent.dot(path.getTangent(path.getUtoTmapping(Math.min(1,u+.012/length)))))+
             1-Math.abs(tangent.dot(path.getTangent(path.getUtoTmapping(Math.max(0,u-.012/length)))));
  for(const a of [0,.65,-.65,1.3,-1.3,2,-2,Math.PI]){
   const side=up.clone().applyAxisAngle(tangent,a);
   let gap=jaw;
   for(const offset of [.025,.042,.059,.069]){
    gap=Math.min(gap,clearance(c.clone().addScaledVector(side,offset))-.017);
   }
   const score=1000*Math.min(0,gap)+25*Math.min(.015,gap)+.35*Math.abs(tangent.dot(eye))
    -.85*Math.abs(u-preferred)-.11*Math.abs(a)-2*bend;
   if(!best||score>best.score)best={score,gap,c,tangent,side};
  }
 }
 return best;
}
function connect(state){
 const signature=JSON.stringify([state.test,state.group,state.wires,state.clip]);
 if(previousConnections===signature)return;
 clear(lines);
 const {cords:drawn,gap}=drawMeasurementLeads(T,{
  wires:state.wires,colors:state.colors,posts,
  bridges:rig.children.flatMap(bridge=>bridge.userData.route?[bridge.userData.route]:[]),
  freePoint:(x,y,i)=>V((x-310)*.001,.493+.008*(i%4),-.32+(y+190)*.00072),
  plug:(point,r,h,color,metal)=>cylinder(lines,point,r,h,color,metal),
  tube:(geometry,color)=>mesh(lines,geometry,standard(color))
 });
 // A current clamp surrounds one conductor. Its return cable ends on
 // the insulated handle, never on a second electrical terminal.
 delete canvas.dataset.clampGapMm;
 if(state.clip){
  const {index,id,parked,position=.58}=state.clip;
  const path=drawn[index]?.[0].geometry.parameters.path;
  const fit=path&&fitClamp(drawn,index,position);
  if(fit)canvas.dataset.clampGapMm=(1000*fit.gap).toFixed(2);
  const tangent=fit?.tangent??V(0,1,0);
  const c=fit?.c??posts[id].clone().add(parked?V(.012,.036,.082):V(0,.034,0));
  const parts=[],add=(geo,color,pos)=>{const o=mesh(lines,geo,standard(color),pos);parts.push(o);return o};
  if(!path&&!parked)add(new T.CylinderGeometry(.004,.004,.061,16),0x445861,c);
  const side=fit?.side??V(1,0,0);
  const along=t=>c.clone().addScaledVector(side,t);
  const normal=side.clone().cross(tangent).normalize();
  const orientation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,normal,tangent.clone().negate()));
  for(const sign of [-1,1]){
   const jaw=add(new T.TorusGeometry(.018,.006,16,36,Math.PI-(parked?.65:.05)),0xf5a323,c);
   jaw.quaternion.copy(orientation);jaw.rotateZ(sign>0?.025:Math.PI+(parked?.625:.025));
  }
  const body=add(new T.BoxGeometry(.054,.022,.015),0x1368a3,along(.042));
  body.quaternion.copy(orientation);
  for(const sign of [-1,1]){
   const dial=add(new T.CylinderGeometry(.008,.008,.003,32),0x202c38,along(.033).addScaledVector(tangent,sign*.008));
   dial.quaternion.setFromUnitVectors(V(0,1,0),tangent);
   add(new T.BoxGeometry(.017,.013,.002),0xbef2da,along(.055).addScaledVector(tangent,sign*.008)).quaternion.copy(orientation);
  }
  const port=posts.I.clone(),tip=along(.067);
  parts.push(cylinder(lines,port,.008,.024,0x1368a3));
  const lead=new T.CatmullRomCurve3(parked?[port.clone().add(V(0,.022,0)),port.clone().add(V(.045,.072,.022)),along(.086).add(V(0,.02,0)),tip]:[port.clone().add(V(0,.02,0)),port.clone().add(V(0,.086,0)),
   tip.clone().lerp(port,.48).add(V(0,.105,0)),along(.093),tip]);
  add(new T.TubeGeometry(lead,64,.0038,12),0x1368a3);
  drawn.push(parts);
 }


 cords.length=0;cords.push(...drawn);
 previousConnections=signature;
 canvas.dataset.clearanceMm=String(Math.min(.004,gap)*1000);
 canvas.dataset.cables=String(cords.length);
 canvas.dataset.bridges=jumpers.join(',');
}
const cameraTarget=V(0,0,0);
let az=.16,el=.82,zoom=1,view='all',key='',frame=0,drag=null;
const vibration=measurementVibration(assembly,queue);
function render(now=performance.now()){
 frame=0;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 // Stejné rozlišení při otáčení i v klidu, s ohledem na limity zařízení.
 const limit=renderer.capabilities.maxTextureSize;
 const dpr=Math.min(Math.max(2,window.devicePixelRatio||1),Math.sqrt(10000000/(w*h)),limit/w,limit/h);
 if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
 if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
 camera.aspect=w/h;
 const top=view==='terminals';
 const preview=key.startsWith('preview');
 const center=preview?(top?V(0,.39,0):V(0,.215,0)):(top?V(0,.433,-.19):V(0,.275,-.175));
 if(scope){center.z-=.043;center.add(pan);cameraTarget.copy(center)}
 const distance=(preview?Math.max(top?.86:1.04,.94/camera.aspect):top?Math.max(1.21,1.31/camera.aspect):Math.max(1.62,1.51/camera.aspect))/zoom;
 camera.position.copy(center).add(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(distance));
 vibration.render(now,preview||top,Math.min(1,1/zoom));
 camera.lookAt(center);camera.updateProjectionMatrix();renderer.render(scene,camera);
}
function queue(){if(!frame)frame=requestAnimationFrame(render)}
function applyVisibility(){
 const preview=key.startsWith('preview');
 const fade=(a,b)=>Math.max(0,Math.min(1,(b-opening)/(b-a)));
 // Na zapojeném pracovišti ponechat kontakty pro vodiče a můstky.
 const board=fade(0,24),hv=fade(30,56),lv=fade(68,94);
 const opacity={board:preview?board:.12+.88*board,terminals:preview?board:1,
  frame:fade(0,24),wrap:fade(8,30),hv,leadHV:hv,interlayer:fade(54,68),
  lv,leadLV:lv,insulation:fade(81,100)};
 for(const [name,apply] of fadeLayer)apply(opacity[name]??1);
 const visible=group=>!preview||!previewLayers||previewLayers.has(group);
 for(const [group,parts] of cadLayers)for(const part of parts)part.visible=visible(group)&&part.material.opacity>0;
 rig.visible=visible('terminals')&&(!preview||board>0);
 marks.visible=showLabels&&rig.visible;
 contact.visible=!preview||!previewLayers||previewLayers.size>0;
 contact.material.uniforms.showFeet.value=visible('frame')?opacity.frame:0;
 renderer.shadowMap.needsUpdate=true;
 queue();
}
function reset(next){
 if(scope)pan.set(0,0,0);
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
// The scope uses exposed winding ends. Its three sensor leads never enter
// the electrical node graph. Project the same seats used by the cable plugs.
function publishSockets(){
 if(!scope)return;
 const sockets=[];
 for(const [id,p] of Object.entries(posts)){
  const q=p.clone().project(camera);
  sockets.push({id,x:(q.x+1)*canvas.clientWidth/2,y:(1-q.y)*canvas.clientHeight/2});
 }
 return sockets;
}
const pointers=new Map(),pan=new T.Vector3();
function midpoint(){
 const [a,b]=[...pointers.values()];
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a;
}
function startGesture(e){
 pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);
 drag={at:midpoint(),start:[e.clientX,e.clientY],moved:pointers.size>1};
}
function moveGesture(e){
 if(!drag||!pointers.has(e.pointerId))return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 const pos=midpoint(),dx=pos[0]-drag.at[0],dy=pos[1]-drag.at[1];
 if(!drag.moved&&Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1])<5)return;
 drag.moved=true;
 if(e.shiftKey||pos.length===3){
  const u=2*camera.position.distanceTo(cameraTarget)*Math.tan(camera.fov*Math.PI/360)/canvas.clientHeight;
  pan.add(V(-dx*u,dy*u,0).applyQuaternion(camera.quaternion));
  if(pos[2]&&drag.at[2])scale(pos[2]/drag.at[2]);
 }else{
  az-=dx*.009;el=Math.max(.08,Math.min(1.56,el+dy*.009));
 }
 drag.at=pos;queue();
}
function endGesture(e){
 if(!pointers.delete(e.pointerId))return;
 const tap=drag&&!drag.moved&&e.type==='pointerup';
 drag=pointers.size?{at:midpoint(),moved:true}:null;
 if(!tap)return;
 const b=canvas.getBoundingClientRect();
 const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 const near=publishSockets().map(p=>({...p,d:Math.hypot(p.x-x*canvas.clientWidth,p.y-y*canvas.clientHeight)})).sort((a,b)=>a.d-b.d)[0];
 if(near?.d<13)return scope.socket(near.id);
 const ray=new T.Raycaster();
 ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
 const hit=ray.intersectObjects(cords.flat(),false)[0];
 if(hit){
  const i=cords.findIndex(parts=>parts.includes(hit.object));
  scope.cable(i);return;
 }
 if(scope.display&&ray.intersectObject(rig,true)[0]?.object.name==='scope-screen')return scope.display();
 // Let a finger pick a thin wire just outside its rendered surface.
 if(!scope.probing())return;
 let best=12,index=-1;
 cords.forEach(([wire],i)=>{
  const curve=wire.geometry.parameters.path;
  if(!curve)return;
  for(let k=1;k<80;k++){
   const q=curve.getPointAt(k/80).project(camera);
   const d=Math.hypot(((q.x+1)/2-x)*b.width,((1-q.y)/2-y)*b.height);
   if(d<best){best=d;index=i}
  }
 });
 if(index>=0)scope.cable(index);
}
if(scope){
 canvas.onpointerdown=startGesture;canvas.onpointermove=moveGesture;
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=endGesture;
}

const observer=new ResizeObserver(queue);observer.observe(canvas);
return {
 update(state){
  const k=state.test+state.group+(state.test==='ratio'?state.feedHigh:'')+String(!!state.auxiliary);
  if(k!==key){configureBench(state);key=k;applyVisibility()}
  connect(state);queue();
 },
 readings(values){readMeters(values);queue()},
 select(i){
  cords.forEach((parts,n)=>parts.forEach(p=>{
   p.material.transparent=i>=0&&i!==n;p.material.opacity=p.material.transparent?.13:1;
   p.material.depthWrite=!p.material.transparent;
  }));queue();
 },
 labels(value){showLabels=value;applyVisibility()},
 shield(value){opening=value;applyVisibility()},
 layers(visible){previewLayers=new Set(visible);applyVisibility()},
 reset,scale,vibration:vibration.set,
 dispose(){observer.disconnect();cancelAnimationFrame(frame);clear(scene);sun.shadow.dispose();reflection.dispose();renderer.dispose();renderer.forceContextLoss()}
};
};
