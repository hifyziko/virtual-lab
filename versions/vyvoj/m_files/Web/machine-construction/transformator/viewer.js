const T=THREE,$=s=>document.querySelector(s),host=$('.machine-stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.025,90),V=T.Vector3;
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement;
host.prepend(canvas);renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;
renderer.toneMapping=T.NeutralToneMapping;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
const model=powerTransformer(T);scene.add(model);
// Studio softboxes in linear radiance. Only reflected light uses this map.
function studio(){
 const w=512,h=256,data=new Float32Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,t=y/h;
  const panel=(a,b,c,d,p)=>Math.abs(u-a)<c&&Math.abs(t-b)<d?p:0;
  let f=.055+.24*t+panel(.21,.56,.019,.17,4.6)+panel(.42,.62,.045,.095,3.8)
   +panel(.685,.60,.011,.16,7)+panel(.72,.60,.018,.16,5.3)
   +panel(.91,.59,.049,.097,3.8)+panel(.51,.845,.39,.025,3.7);
  data.set([f,f*.995,f*.98,1],(y*w+x)*4)
 }
 const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 scene.environment=env;scene.environmentIntensity=.67
}
studio();
scene.add(new T.HemisphereLight(0xf4faff,0xb7af9f,.58));
function sun(color,p,intensity){let l=new T.DirectionalLight(color,intensity);l.position.set(...p);scene.add(l);return l}
let key=sun(0xfff5e4,[-5,10,5],1.42);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-4,top:7,near:.2,far:23});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.006;key.shadow.bias=-.00015;key.shadow.radius=3;
sun(0xc9e0ff,[5,4,-4],1.26);sun(0xffffff,[-4,3,-7],.78);
const floor=new T.Mesh(new T.PlaneGeometry(45,45),new T.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
let tex=document.createElement('canvas');tex.width=tex.height=256;let ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(128,128,5,128,128,128);grad.addColorStop(0,'#1c323c85');grad.addColorStop(.64,'#1c323c44');grad.addColorStop(1,'#1c323c00');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
let ao=new T.Mesh(new T.PlaneGeometry(8,5.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}));ao.rotation.x=-Math.PI/2;ao.position.y=.006;scene.add(ao);
renderer.localClippingEnabled=true;
let target=new V(),az,el,span,width,frame,mode;
const views=[
 [0,.02,2.48,0,-.99,.245,8.04,7.52],
 [1,0,2.56,0,-.59,.23,7.86,7.4],
 [2,0,2.64,0,-.59,.23,7.57,7.2],
 [3,-.28,1.73,0,-.48,.29,4.39,6.37],
 [4,.29,1.68,0,-.47,.31,3.98,4.88],
 [5,.29,1.68,0,-.47,.31,3.96,4.76],
 [6,.29,1.68,0,-.47,.31,3.71,4.49],
 [0,-2.36,1.71,1.46,-1.23,.12,3,2],
 [1,.23,4.32,.2,-.54,.35,3.95,5.22],
 [1,2.85,4.71,0,.79,.27,2.98,3.5],
 [3,-1.96,1.83,0,-1.09,.19,3.56,2.2],
 [3,-.17,1.59,.54,-.34,.19,2.87,5.44],
 [1,.23,3.42,.51,-.37,.19,1.95,4.13]
];
const fanButton=$('#fan'),blades=model.getObjectByName('Chladiče').children.find(o=>o.userData.hubs);
const initial=blades.userData.hubs.map((hub,i)=>{let matrix=new T.Matrix4();blades.getMatrixAt(i,matrix);return matrix});
const rot=new T.Matrix4(),instance=new T.Matrix4(),offset=new V();
let spinning=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=0,lastTime=0;
function fanState(){
 fanButton.textContent=english?(spinning?'Stop fans':'Start fans'):(spinning?'Zastavit ventilátory':'Spustit ventilátory');
 lastTime=0;paint()
}
fanButton.onclick=()=>{spinning=!spinning;fanState()};
function paint(){
 if(frame)return;
 frame=requestAnimationFrame(time=>{
  frame=null;
  if(spinning&&!fanButton.disabled){
   angle+=Math.min(.05,(time-(lastTime||time))/1000)*1.95;lastTime=time;
   rot.makeRotationX(angle);
   initial.forEach((base,i)=>{
    const hub=blades.userData.hubs[i];
    offset.setFromMatrixPosition(base).sub(hub).applyMatrix4(rot).add(hub);
    instance.multiplyMatrices(rot,base).setPosition(offset);blades.setMatrixAt(i,instance)
   });
   blades.instanceMatrix.needsUpdate=true;paint()
  }else lastTime=0;
  renderer.render(scene,camera);hud.update(!english&&!section.open,rows.find(r=>r.g===active)?.item[2])
 })
}
// Move whole assemblies, retaining the local fan and winding transforms.
const expansion=$('#expand');
const shifts={
 'Chladiče':[-5,0,-10], 'Nádoba':[-2.8,0,-5.1], 'Výzbroj':[-2.8,0,-5.1],
 'Dno':[-2.8,-.4,-5.1], 'Víko':[-2.8,1.1,-5.1], 'Konzervátor':[-2.8,1.8,-5.1],
 'Průchodky':[-2.8,1.6,-5.1], 'Přepínač odboček':[0,0,-.8],
 'Pohon přepínače':[0,0,-.8], 'Vývody':[0,1.3,0], 'Stahovací konstrukce':[0,.4,0],
 'Vinutí strany nižšího napětí':[2.9,0,4], 'Vinutí strany vyššího napětí':[5.8,0,8]
};
const assemblies=model.children.map(group=>({
 group,origin:group.position.clone(),delta:new V(...(shifts[group.name]??[0,0,0])),
 bounds:new T.Box3().setFromObject(group)
}));
let spread=0;
function separate(amount){
 spread=amount;
 expansion.value=Math.round(amount*100);
 $('#expand-value').textContent=expansion.value+' %';
 for(const {group,origin,delta} of assemblies)group.position.copy(origin).addScaledVector(delta,amount);
}
expansion.oninput=()=>{
 stop();
 if($('#detail').selectedIndex)show(mode);
 separate(Number(expansion.value)/100);
 layers(position);draw();
};
function draw(){
 let d=Math.max(span,width/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
 if(spread>0){
  const bounds=new T.Box3();
  for(const item of assemblies)if(item.group.visible){
   bounds.union(item.bounds.clone().translate(item.delta.clone().multiplyScalar(spread)));
  }
  if(!bounds.isEmpty()){
   const size=bounds.getSize(new V());
   const padding=Math.hypot(size.x,size.z);
   const fit=Math.max(size.y+padding*Math.abs(Math.sin(el)),padding/camera.aspect);
   const standardView=standard(position);
   d=Math.max(d,fit*1.20*span/standardView[5]/(2*Math.tan(camera.fov*Math.PI/360)));
  }
 }
 camera.position.setFromSphericalCoords(d,Math.PI/2-el,az).add(target);camera.lookAt(target);camera.updateMatrixWorld();paint()
}

let names=['Celek','Nádoba','Bez nádoby','Aktivní část','Vinutí strany vyššího napětí','Vinutí strany nižšího napětí','Jádro'];
const slider=$('#reveal'),buttons=[],planes=[];
let position=0,motion=0;
// A cutting plane for each assembly travels only through its actual extent.
const stages=[['Chladiče'],['Nádoba','Konzervátor','Výzbroj'],['Víko','Průchodky','Dno'],['Pohon přepínače','Přepínač odboček','Vývody'],['Vinutí strany vyššího napětí'],['Vinutí strany nižšího napětí','Stahovací konstrukce']];
for(const [i,names] of stages.entries())for(const name of names){
 const g=model.getObjectByName(name),bounds=new T.Box3().setFromObject(g);
 const normal=['Dno','Víko','Chladiče'].includes(name)?new V(1,0,0):new V(0,-1,0);
 const plane=new T.Plane(normal,10),materials=new Map();
 for(const mesh of g.children){
  if(!materials.has(mesh.material)){
   const m=mesh.material.clone();m.clippingPlanes=[plane];m.clipShadows=true;m.side=T.DoubleSide;
   materials.set(mesh.material,m)
  }
  mesh.material=materials.get(mesh.material)
 }
 planes.push({g,plane,i,start:normal.x?-bounds.min.x:bounds.max.y,end:normal.x?-bounds.max.x:bounds.min.y})
}
function layers(value){
 position=value;fanButton.disabled=value>=.06;mode=Math.round(value);
 slider.value=value;slider.style.setProperty('--progress',value/6*100+'%');
 let exact=Math.abs(value-mode)<.0001;
 slider.setAttribute('aria-valuetext',exact?names[mode]:names[Math.floor(value)]+' → '+names[Math.ceil(value)]);
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',exact&&i===mode));
 for(const {g,plane,i,start,end} of planes){
    let t=T.MathUtils.clamp(value-i,0,1);
  // Remove the flat cover after the bushings. Sweep horizontally across plates.
  if(g.name==='Víko')t=T.MathUtils.clamp((t-.72)/.28,0,1);
  if(g.name==='Průchodky')t=Math.min(1,t/.72);
  g.visible=t<1;plane.constant=T.MathUtils.lerp(start+.003,end-.003,t)-plane.normal.dot(g.position)
 }
 for(let name of ['Jádro','Vinutí strany vyššího napětí','Vinutí strany nižšího napětí','Stahovací konstrukce','Vývody']){
  if(!spread&&value<=1&&!hidden.has(model.getObjectByName("Nádoba")))model.getObjectByName(name).visible=false
 }
 model.getObjectByName('Jádro').visible=spread>0||value>1||hidden.has(model.getObjectByName('Nádoba'));
 updateParts();
 let fade=T.MathUtils.clamp(3-value,0,1)*(1-spread);
 ao.visible=floor.visible=fade>0;ao.material.opacity=fade;floor.material.opacity=.16*fade;
 renderer.shadowMap.needsUpdate=true
}
function pose(){return [target.x,target.y,target.z,az,el,span,width]}
function applyPose(p){target.fromArray(p);[az,el,span,width]=p.slice(3);draw()}
function standard(v){
 const a=Math.floor(v),b=Math.min(6,a+1),t=T.MathUtils.smoothstep(v-a,0,1);
 return views[a].slice(1).map((x,i)=>T.MathUtils.lerp(x,views[b][i+1],t))
}
function scrub(v){
 const from=standard(position),to=standard(v),p=pose();
 // Retain manual camera offsets and magnification while peeling layers.
 const detail=$('#detail').selectedIndex;
 if(!detail)for(let i=0;i<7;i++)to[i]=i<5?to[i]+p[i]-from[i]:to[i]*p[i]/from[i];
 to[4]=T.MathUtils.clamp(to[4],-1.54,1.54);
 $('#detail').selectedIndex=0;layers(v);applyPose(to)
}
function stop(){cancelAnimationFrame(motion);motion=0}
function show(index,animate=false){
 stop();const [m,...dest]=views[index],from=pose(),start=position;
 $('#detail').selectedIndex=Math.max(0,index-6);
 if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches){layers(m);applyPose(dest);return}
 from[3]=dest[3]+Math.atan2(Math.sin(from[3]-dest[3]),Math.cos(from[3]-dest[3]));const begin=performance.now(),duration=430+Math.abs(m-start)*195;
 const step=now=>{
  let t=T.MathUtils.smoothstep(now-begin,0,duration);
  layers(T.MathUtils.lerp(start,m,t));applyPose(dest.map((x,i)=>T.MathUtils.lerp(from[i],x,t)));
  motion=t<1?requestAnimationFrame(step):0
 };
 motion=requestAnimationFrame(step)
}
names.forEach((name,i)=>{
 const b=document.createElement('button');const [label,voltage]=name.split(/ (?=vyššího|nižšího)/);
 b.textContent=label;
 if(voltage){const line=document.createElement('span');line.textContent=voltage;b.append(line);b.setAttribute('aria-label',name)}
 b.onclick=()=>show(i,true);
 $('#stops').append(b);buttons.push(b)
});
slider.onpointerdown=stop;
slider.oninput=()=>{
 stop();let v=+slider.value,near=Math.round(v);
 scrub(Math.abs(near-v)<.065?near:v)
};
slider.onchange=()=>{
 const v=+slider.value,n=Math.round(v);
 if(Math.abs(n-v)<.155)scrub(n)
};
slider.onkeydown=e=>{
 let d=['ArrowRight','ArrowUp'].includes(e.key)?1:['ArrowLeft','ArrowDown'].includes(e.key)?-1:0;
 if(d){e.preventDefault();stop();scrub(T.MathUtils.clamp(d>0?Math.floor(position)+1:Math.ceil(position)-1,0,6))}
};
$('#detail').onchange=e=>{separate(0);show(e.target.selectedIndex?6+e.target.selectedIndex:mode,true)};
$('#info').onclick=()=>$('dialog').showModal();$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
document.onfullscreenchange=()=>$('#full').setAttribute('aria-pressed',String(!!document.fullscreenElement));
$('#mc-reset').onclick=()=>{section.close();separate(0);hidden.clear();selectPart(null);show(0,true)};
function zoom(f){stop();f=Math.max(.24/span,Math.min(16/span,f));span*=f;width*=f;draw()}
$('#plus').onclick=()=>zoom(.78);$('#minus').onclick=()=>zoom(1.28);
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011))};
let pts=new Map();
canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pts.delete(e.pointerId);
canvas.onpointermove=e=>{
 let p=pts.get(e.pointerId);if(!p)return;pts.set(e.pointerId,e);
 let dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;
 if(e.shiftKey||pts.size>1){
 let other=[...pts.values()].find(q=>q!==e);
 if(other){let dist=q=>Math.hypot(q.clientX-other.clientX,q.clientY-other.clientY);zoom(Math.max(1,dist(p))/Math.max(1,dist(e)));dx/=2;dy/=2}
 target.add(new V(-dx,dy,0).applyQuaternion(camera.quaternion).multiplyScalar(Math.max(span,width/camera.aspect)/canvas.clientHeight))
 }else{az-=dx*.006;el=Math.max(-1.54,Math.min(1.54,el+dy*.006))}
 draw()
};
canvas.ondblclick=e=>{let ray=new T.Raycaster();ray.setFromCamera({x:2*e.offsetX/canvas.clientWidth-1,y:1-2*e.offsetY/canvas.clientHeight},camera);
 let hit=ray.intersectObjects(model.children.filter(g=>g.visible),true).find(h=>!h.object.material.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<0));if(hit){target.copy(hit.point);zoom(.49)}};
let english=location.search.includes('lang=en'),active=null;
const hidden=new Set(),rows=[],cs=names;
const meta=[
 ['Chladiče',0,'Radiators','Olej v deskách předává teplo proudícímu vzduchu.','The oil transfers heat to the air between the panels.'],
 ['Nádoba',1,'Tank','Uzavírá aktivní část a izolační olej.','Contains the active assembly and insulating oil.'],
 ['Víko',1,'Cover','Nese průchodky a podpěry konzervátoru.','Supports the bushings and conservator.'],
 ['Dno',1,'Base','Přenáší hmotnost stroje na podklad.','Transfers the weight to the foundation.'],
 ['Průchodky',1,'Bushings','Vodič průchodky spojuje vývod vinutí s vnější svorkou. Izolační těleso odděluje vodič od kovového víka.','The bushing conductor connects a winding lead to the external terminal. Its insulation separates the conductor from the metal cover.'],
 ['Konzervátor',1,'Conservator','Vyrovnává změny objemu oleje při ohřevu.','Accommodates expansion of the oil.'],
 ['Výzbroj',1,'Accessories','Skříně, kabely a vypouštěcí ventil na čele nádoby.','Cabinets, cables and drain valve on the tank.'],
 ['Pohon přepínače',3,'Tap changer drive','Přenáší pohyb na přepínač odboček.','Operates the tap changer.'],
 ['Přepínač odboček',3,'Tap changer','Volbou odbočky mění počet zapojených závitů.','Changes the number of connected turns.'],
 ['Vývody',3,'Winding leads','Spojují vinutí s průchodkami a přepínačem.','Connect the windings to the bushings and tap changer.'],
 [cs[4],4,'Higher-voltage winding','Obklopuje vinutí strany nižšího napětí.','Surrounds the lower-voltage winding.'],
 [cs[5],5,'Lower-voltage winding','Leží blíže ke sloupku jádra.','Located closer to the core limb.'],
 ['Stahovací konstrukce',4,'Clamping frame','Nosníky a táhla drží sestavu pohromadě.','Beams and ties hold the assembly together.'],
 ['Jádro',6,'Core','Sloupky a spojky vedou společný magnetický tok.','Limbs and yokes carry the common magnetic flux.']
];
function selectPart(g){
 active=g;
 for(const row of rows){
  const on=active===row.g;
  row.pick.setAttribute('aria-pressed',String(on));
  for(const mesh of row.g.children)mesh.material.emissive.setHex(on&&!section.open?0x155345:0)
 }
 const item=rows.find(r=>r.g===g)?.item;
 $('.mc-detail h3').textContent=item?item[english?2:0]:english?'Part details':'Detail součásti';
 $('.mc-detail p').textContent=item?item[english?4:3]:english?'Select a part in the list or on the model.':'Vyber součást v seznamu nebo v modelu.';
 paint()
}
function updateParts(){
 for(const {g,toggle,pick} of rows){
  if(hidden.has(g))g.visible=false;
  const state=String(g.visible);
  if(toggle.getAttribute('aria-pressed')!==state){
   toggle.setAttribute('aria-pressed',state);toggle.textContent=g.visible?'◉':'○';
   toggle.title=(g.visible?(english?'Hide':'Skrýt'):(english?'Show':'Zobrazit'))+' '+pick.textContent;
   toggle.setAttribute('aria-label',toggle.title)
  }
 }
 if(active&&!active.visible)selectPart(null);
 fanButton.disabled=position>=.06||hidden.has(model.getObjectByName('Chladiče'))
}
const hud=window.attachMachineHUD(renderer,scene,camera,model.children.map(g=>[meta.find(m=>m[0]===g.name)?.[2],g]),'transformator');
for(const item of meta){
 const g=model.getObjectByName(item[0]),li=document.createElement('li'),pick=document.createElement('button'),toggle=document.createElement('button');
 toggle.className='mc-visible';li.append(pick,toggle);$('.mc-parts').append(li);
 rows.push({g,item,pick,toggle});
 function reveal(){
  hidden.delete(g);stop();layers(position);
  if(!g.visible||(!spread&&(position>item[1]||item[1]>=3&&position<item[1])))show(item[1])
 }
 pick.onclick=()=>{if(section.open)return section.choose(meta.indexOf(item));reveal();selectPart(active===g?null:g)};
 toggle.onclick=()=>{if(g.visible){hidden.add(g);layers(position);paint()}else{reveal();paint()}}
}
let down;
canvas.addEventListener('pointerdown',e=>down=pts.size===1?[e.clientX,e.clientY]:null);
canvas.addEventListener('pointerup',e=>{
 if(section.open)return;
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;
 const ray=new T.Raycaster();ray.setFromCamera({x:2*e.offsetX/canvas.clientWidth-1,y:1-2*e.offsetY/canvas.clientHeight},camera);
 const hit=ray.intersectObjects(model.children.filter(g=>g.visible),true).find(h=>!h.object.material.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<0));
 selectPart(hit?.object.parent===active?null:hit?.object.parent)
});
let prior;
const section=window.createPartSection(T,{
 parts:rows.map(r=>r.g),name:i=>meta[i][english?2:0],
 selected:()=>rows.findIndex(r=>r.g===active),
 singles:[[meta.findIndex(r=>r[0]===cs[5]),3,'Jedna cívka nižšího napětí','One lower-voltage coil'],
          [meta.findIndex(r=>r[0]===cs[4]),3,'Jedna cívka vyššího napětí','One higher-voltage coil']],
 enter(){stop();prior={pose:pose(),active,spread};separate(0);fanButton.disabled=true;ao.visible=floor.visible=false},
 display(i,box){
  for(const g of model.children)g.visible=g===rows[i].g;
  selectPart(rows[i].g);
  const size=box.getSize(new V());
  box.getCenter(target);
  span=1.15*(size.y+.31*size.z+.17*size.x);
  width=1.15*(size.x+.56*size.z);
  az=-.46;el=.27;draw()
 },
 redraw(){renderer.shadowMap.needsUpdate=true;paint()},
 leave(){separate(prior.spread);selectPart(prior.active);layers(position);applyPose(prior.pose);lastTime=0}
});
const options=[...$('#detail').options].map(o=>o.textContent);
function language(){
 document.documentElement.lang=english?'en':'cs';
 names=english?['Complete','Tank','Without tank','Active part','Higher-voltage winding','Lower-voltage winding','Core']:cs;
 const txt=(selector,c,e)=>$(selector).textContent=english?e:c;
  for(const [id,cz,en] of [['#full','Celá obrazovka','Fullscreen'],['#mc-reset','Výchozí pohled','Reset view'],['#minus','Oddálit','Zoom out'],['#plus','Přiblížit','Zoom in'],['#detail','Detail modelu','Model detail'],['#reveal','Odkrývání transformátoru','Reveal transformer']]){
  $(id).setAttribute('aria-label',english?en:cz);$(id).title=english?en:cz
 }
 txt('#expand-label','Rozebrání','Explode');txt('#reveal-label','Odkrývání','Reveal');
 txt('#mc-language','EN','CS');txt('h1','Výkonový transformátor','Power transformer');txt('header a','← 3D prohlídky','← 3D gallery');
 txt('#info','Ovládání a výklad','Controls and theory');txt('#mc-reset','Výchozí pohled','Reset view');txt('.mc-view span','Pohled','View');
 txt('aside h2','Součásti stroje','Machine parts');txt('dialog button','Zavřít','Close');
 $('dialog [lang=cs]').hidden=english;$('dialog [lang=en]').hidden=!english;
 if(matchMedia('(pointer:coarse)').matches)txt('.machine-guide','Jedním prstem otáčej · dvěma posouvej a přibližuj','One finger to orbit · two to pan and zoom');
 else txt('.machine-guide','Tažením otáčej · Shift + tažení posouvá · kolečkem přibližuj','Drag to orbit · Shift + drag to pan · scroll to zoom');
 const en=['Part detail…','Fans','Bushings','Conservator','Tap changer','Winding leads','Bushing flanges'];
 [...$('#detail').options].forEach((o,i)=>o.textContent=(english?en:options)[i]);
 buttons.forEach((b,i)=>{b.textContent=names[i];b.setAttribute('aria-label',names[i])});
 for(const r of rows){r.pick.textContent=r.item[english?2:0];r.toggle.removeAttribute('aria-pressed')}
 section.labels(english);selectPart(active);if(!section.open)layers(position);fanState()
}
$('#mc-language').onclick=()=>{english=!english;language()};
show(0);language();

new ResizeObserver(()=>{let w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);draw()}).observe(host);
