import {tracers} from './flow.js'
import {studioPass} from './studio.js'
import * as T from 'three'
import {OrbitControls} from './vendor/OrbitControls.js'
import {lightRig,finish} from './finish.js'
import {GLTFExporter} from './vendor/GLTFExporter.js'
import {assembly,names,moving} from './model.js'
const $=s=>document.getElementById(s), stage=$('stage'),canvas=document.querySelector('canvas'),scene=new T.Scene()
// Geometry uses the multisampled target in studioPass, the final pass is a quad.
const r=new T.WebGLRenderer({canvas,alpha:true,preserveDrawingBuffer:true})
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.88
const ao=studioPass(r),leftPass=studioPass(r)
r.localClippingEnabled=true
const shadows=lightRig(scene,r)
function surfaceModel(m){
 // The large steel diffuser is less reflective than machined bearing surfaces.
 const shell=m.m.steel.clone()
 shell.name='diffuser'
 m.G.draft.traverse(o=>{if(o.isMesh&&o.material===m.m.steel)o.material=shell})
 const done=new Set()
 m.root.traverse(o=>{
  if(o.isMesh&&!done.has(o.material)){
   finish(o.material,m.historical)
   done.add(o.material)
  }
 })
}
const persp=new T.PerspectiveCamera(33,1,.015,200),ortho=new T.OrthographicCamera(-1,1,1,-1,.01,200)
let cam=persp,ctrl,model,rot=0,running=false,labels=true,preset=0,dirty=true,last=performance.now(),w,h,ortHeight=10,autoHeight=0
let split=false,other=null,water=false,elapsed=0
const keys=Object.keys(names),all=keys.filter(k=>k!=='hood').join(' '),turb='guide cover control spiral stay gates runner band draft',rotor='rotor poles field',gen='frame cooling stator winding '+rotor,axis='shaft collar upper lower guide bracket'
const views=[
 ['Celé soustrojí',all,[.82,1.45,0],25.3,[-.34,.235,1]],
 ['Horní závěsná hvězda','bracket upper collar shaft aux frame',[0,9.37,0],7.85,[.51,.7,1]],
 ['Generátor bez krytů',gen+' shaft collar bracket upper lower',[0,6.64,0],9,[.55,.47,1],1,.18],
 ['Rotor',rotor,[0,6.5,0],6.42,[.38,.36,1]],
 ['Jeden pól','poles field',[0,6.5,2.1],4.24,[1,.37,.56]],
 ['Vinutí statoru','winding',[0,6.5,0],7.5,[.44,.63,1]],
 ['Ložiska a hřídel',axis,[0,6.39,0],13.7,[.42,.27,1]],
 ['Francisova turbína',turb+' shaft',[1.4,-3.18,0],16.8,[-.22,.45,1]],
 ['Turbína bez spirály','guide control stay gates runner band',[0,.48,0],7.1,[.42,.48,1]],
 ['Regulační kruh a rozváděcí lopaty','gates control',[0,.57,0],6.45,[0,1,.34]],
 ['Oběžné kolo','runner band',[0,-.1,0],3.06,[-.28,-.85,1]],
 ['Řez hydraulickou částí',turb+' shaft',[1.78,-3.37,0],14.55,[0,0,1],1,0,true],
 ['Podélný řez soustrojím',all,[1.5,1.73,0],24.9,[0,0,1],1,0,true],
 ['Protihlukový kryt a horní podlaží','hood aux shaft collar bracket upper',[0,8.94,2.61],15.75,[.88,1.06,1]],
 ['Příčný řez generátorem',gen+' shaft',[0,6.5,0],9.2,[0,1,.001],2,6.5,true],
 ['Závěsné ložisko','upper collar shaft',[0,9.22,0],2.96,[.35,.4,1],1,0],
 ['Proudění spirálou','spiral stay gates runner band',[0,0,-.36],9.2,[0,1,.001],2,0,true],
 ['Rozváděcí lopaty a oběžné kolo','stay gates runner band',[0,0,0],4.59,[0,1,.00001],2,.04,true],
 ['Čela vinutí','winding stator',[.13,8.05,2.4],1.61,[.21,.83,-1]]
]
const points={
 aux:[.57,10.43,.82],upper:[.87,9.24,.51],bracket:[2.25,8.94,0],shaft:[.29,2.42,.16],collar:[.56,9.21,0],lower:[-.62,4.11,0],guide:[.54,1.59,.18],
 rotor:[-1.08,7.85,.25],poles:[.03,6.6,2.38],field:[.309,7,2.07],stator:[-2.61,6.59,0],winding:[2.52,8.14,0],frame:[3.18,7.29,0],cooling:[3.29,6.9,1.32],
 spiral:[-3.1,.42,.25],cover:[1.55,1,0],control:[.12,1.28,1.44],gates:[1.38,0,0],stay:[-1.72,0,0],runner:[-.4,.31,0],band:[.49,-.55,.63],draft:[.42,-5.7,0],hood:[3,8.23,4.46],foundation:[3.31,3.12,.04]}
const tags=['aux frame shaft guide spiral draft','aux upper bracket','upper winding stator poles rotor','rotor poles field','poles field','winding','upper bracket lower shaft guide','guide control spiral draft','guide gates control stay','gates control','runner band','guide spiral gates runner draft','upper stator rotor lower shaft gates draft','aux hood','stator poles winding','upper collar','spiral stay gates runner','stay gates runner','winding']
const short={aux:'Pomocný generátor',upper:'Závěsné ložisko',lower:'Spodní vodicí ložisko',runner:'Oběžné kolo',collar:'Nákružek *',control:'Regulační kruh'}
const sources={
 frame:'ČEZ · Zakázka na generální opravu TG1, hlavní a pomocný generátor (2014)',
 winding:'ČEZ · Zakázka na generální opravu TG1, hlavní a pomocný generátor (2014)',
 aux:'VUT Brno · Pomocný generátor VE Lipno I, obr. 4',
 stay:'VUT Brno · Hydraulické ztráty v kanálu Francisovy turbíny na Lipně I',
 cover:'ČEZ · Fotografie víka spirály TG2 z roku 2020',
 cooling:'ČEZ · Vnitřní prostory generátoru TG2',
 bracket:'ČEZ · Vnitřní prostory generátoru TG2'
}
const descriptive=new Set(['collar','poles','field','foundation','supply','band'])
let revision=0,shadowRevision=0,panMode=false
function invalidate(){dirty=true;revision++;shadowRevision++}
// Obě synchronizované projekce sdílejí jedno plátno. Ovládání počítá s šířkou jedné poloviny.
class ViewControls extends OrbitControls{
 _updateZoomParameters(x,y){
  if(split){
   const b=canvas.getBoundingClientRect()
   x=b.left+2*((x-b.left)%w)
  }
  super._updateZoomParameters(x,y)
 }
 _pan(dx,dy){super._pan(split&&cam===ortho?2*dx:dx,dy)}
}
function tool(){
 ctrl.mouseButtons.LEFT=panMode?T.MOUSE.PAN:T.MOUSE.ROTATE
 ctrl.touches.ONE=panMode?T.TOUCH.PAN:T.TOUCH.ROTATE
 canvas.style.cursor=panMode?'grab':'default'
 $('pan').classList.toggle('on',panMode)
 $('pan').setAttribute('aria-pressed',String(panMode))
}
$('pan').onclick=()=>{panMode=!panMode;tool()}
const waterViews=[0,7,11,12,16,17]
const shortcuts={whole:0,wholeCut:12,passage:11,blades:17}
for(const [id,index] of Object.entries(shortcuts))$(id).onclick=()=>select(index)
function flowTools(){
 $('flowViews').hidden=!water
 for(const [id,index] of Object.entries(shortcuts)){
  $(id).classList.toggle('on',preset===index)
  $(id).setAttribute('aria-pressed',String(preset===index))
 }
}

let uiScale=1
function fit(){
 uiScale=Math.max(1,Math.min(1.8,innerWidth/1920,innerHeight/1080))
 document.documentElement.style.setProperty('--model-ui',uiScale)
 w=stage.clientWidth/(split?2:1);h=stage.clientHeight
 const width=stage.clientWidth
 if(!width||!h)return
 const ratio=Math.min(window.HiFyzikoGraphics.density(canvas),4096/width,4096/h,Math.sqrt(8847360/(width*h)))
 if(canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(h*ratio)||r.getPixelRatio()!==ratio)
  r.setDrawingBufferSize(width,h,ratio)
 $('labels').setAttribute('viewBox','0 0 '+width/uiScale+' '+h/uiScale)
 persp.aspect=w/h;persp.updateProjectionMatrix()
 ortho.left=-ortHeight*w/h/2;ortho.right=-ortho.left;ortho.top=ortHeight/2;ortho.bottom=-ortho.top;ortho.updateProjectionMatrix()
 invalidate()
}
function orbit(camera,target,dir,height){
 if(ctrl)ctrl.dispose()
 cam=camera;ortHeight=height;cam.zoom=1;fit()
 cam.position.copy(target).addScaledVector(dir.clone().normalize(),cam===persp?height/2/Math.tan(persp.fov*Math.PI/360):54)
 cam.lookAt(target)
 ctrl=new ViewControls(cam,canvas);ctrl.zoomToCursor=true;ctrl.screenSpacePanning=true;tool();ctrl.target.copy(target);ctrl.minDistance=.11;ctrl.maxDistance=92;ctrl.minZoom=.19;ctrl.maxZoom=120;ctrl.update();ctrl.addEventListener('change',()=>{revision++;dirty=true})
 $('projection').selectedIndex=Number(cam===ortho)
}
function height(){return cam===ortho?ortHeight/cam.zoom:cam.position.distanceTo(ctrl.target)*2*Math.tan(persp.fov*Math.PI/360)}
const vec=a=>new T.Vector3(...a),dir=()=>cam.position.clone().sub(ctrl.target).normalize()
function orient(d){orbit(cam,ctrl.target,vec(d),height())}
function toggle(k,on){model.G[k].visible=on;$('c'+k).checked=on;invalidate()}
function show(list){for(const k of keys)toggle(k,list.split(' ').includes(k))}
function select(i){
 preset=(Number(i)+views.length)%views.length
 const [title,list,center,size,v,cut=0,level=0,orth=false]=views[preset]
 recolour()
 $('preset').selectedIndex=preset;model.E.singlePole(preset===4);other?.E.singlePole(preset===4)
 if(preset===4)play(false)
 if(!waterViews.includes(preset)){water=false;$('flow').classList.remove('on')}
 flowTools();model.spin(rot);show(list)
 $('explode').value=0;model.explode(0);$('explVal').value='0 %'
 const pad=Math.max(1,(preset===0||preset===12?.68:[7,8,9,13,16].includes(preset)?1.45:1.08)*h/w)
 autoHeight=size*pad
 orbit(orth?ortho:persp,vec(center),vec(v),autoHeight)
 $('cut').selectedIndex=cut;section(level);invalidate()
 $('status').textContent=$('unit').value+'   /   '+title
}
function isolate(k){
 for(let name of keys)toggle(name,k===name)
 model.E.singlePole(false);other?.E.singlePole(false);$('cut').selectedIndex=0;section(0)
 const box=new T.Box3().setFromObject(model.G[k]),d=box.getSize(new T.Vector3())
 orbit(cam,box.getCenter(new T.Vector3()),dir(),Math.max(1.1,d.y,d.x*h/w,d.z*h/w)*1.45)
 $('status').textContent='Sólo  /  '+names[k]
}
for(const [i,[name]] of views.entries())$('preset').add(new Option(String(i+1).padStart(2,'0')+'   '+name,i))
for(const k of keys){
 let row=document.createElement('div')
 row.innerHTML='<label><input id="c'+k+'" type="checkbox">'+names[k]+'</label><button title="Izolovat díl">Sólo</button>'
 if(descriptive.has(k)){
  row.firstElementChild.append(' *')
  row.title='Popis součásti modelu. Přesný název používaný na Lipně zůstává k ověření.'
 }else row.title=sources[k]||'ČEZ · Virtuální prohlídka vodní elektrárny Lipno'
 $('groups').append(row)
 $('c'+k).onchange=e=>toggle(k,e.target.checked)
 row.lastChild.onclick=()=>isolate(k)
}
const floorCut=new T.Plane(new T.Vector3(0,1,0),-5.846)
const plane=new T.Plane(),capScene=new T.Scene()
const stencil=(side,op)=>new T.MeshBasicMaterial({side,depthTest:false,colorWrite:false,depthWrite:false,stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilFail:op,stencilZFail:op,stencilZPass:op})
const inside=stencil(T.BackSide,T.IncrementWrapStencilOp),outside=stencil(T.FrontSide,T.DecrementWrapStencilOp)
const cap=new T.Mesh(new T.PlaneGeometry(88,88),new T.MeshStandardMaterial({color:0xe39253,metalness:.26,roughness:.48,side:T.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:T.NotEqualStencilFunc,stencilFail:T.ReplaceStencilOp,stencilZFail:T.ReplaceStencilOp,stencilZPass:T.ReplaceStencilOp}))
capScene.environment=scene.environment
capScene.environmentIntensity=1
const hatch={value:0}
cap.material.metalness=.64;cap.material.roughness=.39
finish(cap.material,false,true)
const machineFinish=cap.material.onBeforeCompile
cap.material.onBeforeCompile=shader=>{
 machineFinish(shader)
 shader.uniforms.hatch=hatch
 shader.fragmentShader='uniform float hatch;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
 float d=mod(gl_FragCoord.x-gl_FragCoord.y,8.);
 outgoingLight*=mix(1.,mix(.48,1.,smoothstep(.0,1.2,d)),hatch);
 #include <opaque_fragment>`)
}
const slices=[
 [0xbdc3c6,'shaft collar aux guide upper lower'],
 [0xd48a56,'winding field'],
 [0x818b8c,'frame cooling stator bracket supply foundation hood'],
 [0x747c80,'poles rotor'],
 [0xc1c5c6,'runner band'],
 [0xb69b77,'gates control'],
 [0x899799,'draft spiral cover stay']
]
// Barvy se mění na úrovni skupin. Sdílené původní materiály zůstávají nedotčené.
const teaching=[
 [0x148557,'frame cooling stator bracket foundation supply','Stator a rám'],
 [0x494ac4,'rotor poles','Rotor'],
 [0xeb621d,'winding field','Vinutí'],
 [0xf8b220,'shaft collar aux','Hřídel turbíny'],
 [0x9951ac,'guide upper lower','Ložiska'],
 [0x0076cc,'spiral cover stay','Spirála a víko'],
 [0x9ebd24,'control gates','Rozvod'],
 [0xe33333,'runner band','Oběžné kolo'],
 [0x009d9f,'draft','Savka']
]
let colouring=false
const original=new WeakMap()
$('colourKey').innerHTML=teaching.map(([rgb,,label])=>'<span><i style="background:#'+rgb.toString(16).padStart(6,'0')+'"></i>'+label+'</span>').join('')
function recolour(targets=[model,other]){
 const enabled=colouring&&preset!==13
 $('palette').hidden=preset===13
 $('palette').classList.toggle('on',enabled)
 $('palette').setAttribute('aria-pressed',String(enabled))
 $('palette').textContent=enabled?'Zobrazit materiály':'Rozlišit díly barvou'
 $('colourKey').hidden=!enabled
 for(const target of targets){
   if(!target||target.coloured===enabled)continue
   target.coloured=enabled
   // Po přepnutí nebo zrušení modelu uvolnit dočasné materiály.
   if(!enabled){
     const old=new Set()
     target.root.traverse(o=>{if(original.has(o)){old.add(o.material);o.material=original.get(o);original.delete(o)}})
     for(const mat of old)mat.dispose()
     continue
   }
   for(const [color,list] of teaching){
     const bank=new Map()
     for(const k of list.split(' '))target.G[k].traverse(o=>{
       if(!o.isMesh||['black','dark','rubber'].includes(o.material.name))return
       const mat=o.material
       if(!bank.has(mat)){
         const copy=mat.clone()
         copy.color.setHex(color).multiplyScalar(.69+.57*mat.color.g)
         copy.metalness=Math.min(.43,mat.metalness);copy.roughness=.34
         bank.set(mat,copy)
       }
       original.set(o,mat);o.material=bank.get(mat)
     })
   }
 }
}
$('palette').onclick=()=>{
 colouring=!colouring;recolour();invalidate()
}
function section(value){
 const t=$('cut').selectedIndex,s=$('slice')
 s.min=t===2?-13:-5;s.max=t===2?20:5;s.disabled=!t;s.value=value
 plane.normal.set(0,t===2?-1:0,t===2?0:-1);plane.constant=Number(s.value)
 cap.position.set(0,t===2?plane.constant:0,t===2?0:plane.constant);cap.rotation.x=t===2?-Math.PI/2:0
 $('sliceVal').value=t?(t===2?'Y ':'Z ')+Number(s.value).toFixed(2).replace('.',',')+' m':'—'
 invalidate()
}
function drawTags(){
 const w=stage.clientWidth/uiScale,h=stage.clientHeight/uiScale
 let svg=''
 if(labels&&!split&&w>535){
 const rows=[[],[]]
 for(const k of tags[preset].split(' ')){
  if(!model.G[k].visible||!points[k])continue
  let a=vec(points[k])
  if(preset===4&&k==='poles')a.set(.15,6.1,2.385)
  if([2,12,14].includes(preset)&&k==='poles')a.set(2.36,6.55,0)
  if(preset===10&&k==='runner')a.set(.21,-.57,.19)
  if(preset===14)a.y=6.5
  if(k==='runner'&&preset===17)a.set(.82,0,.03)
  if(k==='gates'&&[8,9].includes(preset))a.set(1,0,.96)
  if(k==='stay'&&preset===8)a.set(-1.36,0,1.07)
  a.y+=model.G[k].position.y
  let b=a.clone().project(cam),x=w*(1+b.x)/2,y=h*(1-b.y)/2
  if(x<8||x>w-8||y<50||y>h-31||Math.abs(b.z)>1)continue
  rows[+(x>w/2)].push({x,y,name:short[k]||names[k]+(descriptive.has(k)?' *':'')})
 }
 for(let side of [0,1]){
 let prev=39
 for(const {x,y,name} of rows[side].sort((a,b)=>a.y-b.y)){
  const py=Math.max(y,prev+32,77),width=17+name.length*(w>1100?7.65:6.65),left=side?w-width-18:18,end=side?left:left+width
  if(py>h-46||(!side&&x<end+8)||(side&&x>end-8))continue
  svg+='<path d="M'+x+' '+y+' L'+(end+(side?-22:22))+' '+py+' H'+end+'"/><circle cx="'+x+'" cy="'+y+'" r="3.3"/><rect x="'+left+'" y="'+(py-13)+'" width="'+width+'" height="26" rx="4"/><text x="'+(left+width/2)+'" y="'+(py+4)+'" text-anchor="middle">'+name+'</text>'
  prev=py
 }
 }
 }
 if($('labels').innerHTML!==svg)$('labels').innerHTML=svg
}
// Zachováme zaškrtnuté součásti a export. Skryté díly vynecháme jen při kreslení.
function drawnKeys(m,cut){
 const shown=keys.filter(k=>m.G[k].visible)
 if(cut||+$('explode').value)return shown
 const hidden=new Set()
 const allVisible=list=>list.every(k=>m.G[k].visible)
 if(m.G.hood.visible&&(cam.position.y>11||Math.hypot(cam.position.x,cam.position.z)>5.45)){
  for(const k of ['frame','stator','winding','poles','rotor','field','cooling','supply','bracket','upper'])hidden.add(k)
 }
 if(allVisible(['spiral','cover','draft'])&&Math.hypot(cam.position.x,cam.position.z)>4.4&&cam.position.y>1.5){
  for(const k of ['stay','gates','runner','band'])hidden.add(k)
 }
 return shown.filter(k=>!hidden.has(k))
}
function render(reuse=false){
 dirty=false;r.info.autoReset=false;r.info.reset();r.autoClear=false
 const flowOn=water&&waterViews.includes(preset)&&!+$('explode').value
 $('waterLegend').hidden=!flowOn
 $('waterLegend').textContent=+$('opening').value?($('cut').selectedIndex?'Stopy vody · schematicky':'Stopy vody přes plášť'):'Rozvod uzavřen · bez přítoku'
 if(split){
  for(const key of keys)other.G[key].visible=model.G[key].visible
  other.spin(rot);other.explode(+$('explode').value/100)
  model.root.visible=false;other.root.visible=true
  r.setViewport(0,0,w,h);draw(other,flowOn,leftPass,0,reuse)
  model.root.visible=true;other.root.visible=false
 }
 r.setViewport(split?w:0,0,w,h);draw(model,flowOn,ao,split?w:0,reuse)
 elapsed=0;if(!reuse)drawTags()
}
const longitudinal=[plane],floorPlanes=[floorCut]
// Batch every cap in a single render so MSAA resolves only once. References
// share the original buffers and transforms, including the instanced blades.
const masks=new WeakMap(),faces=[]
inside.clippingPlanes=outside.clippingPlanes=longitudinal
const localPlane=new T.Plane(),inverse=new T.Matrix4()
function mask(o,order){
 if(!o.isMesh)return
 const g=o.geometry
 if(!o.isInstancedMesh){
  if(!g.boundingBox)g.computeBoundingBox()
  localPlane.copy(plane).applyMatrix4(inverse.copy(o.matrixWorld).invert())
  if(!g.boundingBox.intersectsPlane(localPlane))return
 }
 let pair=masks.get(o)
 if(!pair){
  pair=[inside,outside].map(material=>{
   const m=o.isInstancedMesh?new T.InstancedMesh(g,material,0):new T.Mesh(g,material)
   if(o.isInstancedMesh)m.instanceMatrix=o.instanceMatrix
   m.matrixWorldAutoUpdate=m.matrixAutoUpdate=false
   m.matrixWorld=o.matrixWorld
   m.frustumCulled=false
   return m
  })
  masks.set(o,pair)
 }
 for(const m of pair){
  if(o.isInstancedMesh)m.count=o.count
  m.renderOrder=order
  capScene.add(m)
 }
}
function geometry(machine,visible,cut){
 for(const k of keys)machine.G[k].visible=visible.includes(k)
 r.clippingPlanes=[]
 r.render(scene,cam)
 if(!cut||!$('fill').checked)return
 const painted=machine.coloured
 hatch.value=painted?1:0
 capScene.clear()
 let order=0
 for(const [color,list] of (painted?[...teaching,[0xd6d0be,'hood']]:slices)){
  const start=capScene.children.length
  for(const k of list.split(' '))if(visible.includes(k))machine.G[k].traverseVisible(o=>mask(o,order))
  if(capScene.children.length===start)continue
  const face=faces[order]??=new T.Mesh(cap.geometry,cap.material)
  face.position.copy(cap.position);face.rotation.copy(cap.rotation)
  face.onBeforeRender=()=>face.material.color.setHex(color)
  face.renderOrder=order+1
  capScene.add(face)
  order+=2
 }
 if(order)r.render(capScene,cam)
 capScene.clear()
}
function draw(machine,flowOn,pass,offset,reuse){
 const cut=$('cut').selectedIndex
 if(!reuse){
  const shown=drawnKeys(machine,cut)
  const selected=keys.filter(k=>machine.G[k].visible)
  const movingKeys=shown.filter(k=>moving.includes(k))
  const fixed=shown.filter(k=>!moving.includes(k))
  const planes=cut?longitudinal:preset===13&&!+$('explode').value?floorPlanes:null
  if(machine.shadowRevision!==shadowRevision){
   for(const k of keys)machine.G[k].traverse(o=>{
    if(!o.isMesh)return
    o.material.clippingPlanes=planes;o.material.clipShadows=true
    o.castShadow=!moving.includes(k)
    o.receiveShadow=fixed.length>0
   })
   if(fixed.length)shadows(ctrl.target,autoHeight*(1+Number($('explode').value)/100))
   machine.shadowRevision=shadowRevision
  }
  pass.begin(split);r.clear()
  if(running&&movingKeys.length&&fixed.length){
   pass.stationary(revision,()=>geometry(machine,fixed,cut))
   geometry(machine,movingKeys,cut)
  }else geometry(machine,shown,cut)
  for(const k of keys)machine.G[k].visible=selected.includes(k)
 }
 pass.end(cam,flowOn,reuse,offset)
 if(flowOn){
  machine.flow.composite(pass.depth,offset*r.getPixelRatio(),pass.res.x,pass.res.y,!cut?.53:cut===1?.20:0)
  machine.flow.update(elapsed,rot,+$('opening').value/100)
  r.clippingPlanes=cut?longitudinal:[];r.render(machine.flow.scene,cam);r.clippingPlanes=[]
 }
}
function loop(t){
 let dt=Math.min(.14,(t-last)/1000);last=t;const reuse=!dirty&&!running
 if(water&&waterViews.includes(preset)&&!+$('explode').value&&+$('opening').value){elapsed=dt;dirty=true}
 if(running){rot-=dt*Number($('rpm').value)*Math.PI/30;model.spin(rot);dirty=true}
 if(dirty)render(reuse)
 requestAnimationFrame(loop)
}
function play(on){
 if(on&&preset===4)select(3)
 running=on;invalidate();$('run').textContent=running?'Ⅱ Zastavit':'▶ Roztočit'
}
function gate(v){$('opening').value=v;model.H.setOpening(v/100);other?.H.setOpening(v/100);$('openingVal').value=v+' %';invalidate()}
function explode(v){
 const f=v/100;$('explode').value=v;$('explVal').value=v+' %';model.explode(f)
 const base=views[preset][3]
 if([0,1,2,6,7,8,9,10,11,12,13,15,16,17].includes(preset)){
 const delta=([0,12].includes(preset)?17:preset===10?1.9:8)*f
 const shift=([7,8,9,10,11].includes(preset)?(preset===10?-5.7:-3.6):preset===2?1.5:[16,17].includes(preset)?-3.8:preset===1||preset===13||preset===15?3.5:0)*f
 orbit(cam,vec(views[preset][2]).add(new T.Vector3(0,shift,0)),dir(),autoHeight*(1+delta/base))
 }
 invalidate()
}
function recreate(){
 // Změna období či detailu ponechá vybranou část modelu pod lupou.
 const saved=ctrl&&{
  target:ctrl.target.clone(),direction:dir(),height:height(),cam,
  cut:$('cut').selectedIndex,level:+$('slice').value,
  amount:+$('explode').value,angle:rot,visible:keys.filter(k=>model.G[k].visible)
 }
 const remember=colouring;colouring=false;recolour();colouring=remember
 for(const m of [model,other])if(m){scene.remove(m.root);m.flow?.dispose();m.dispose()}
 other=null
 $('splitLabels').hidden=!split;$('gateN').disabled=split;$('glb').disabled=split;$('tags').disabled=split
 if(split){
  other=assembly({lod:$('lod').selectedIndex,historical:true,gateN:24,runnerN:+$('runnerN').value})
  other.flow=tracers(other);scene.add(other.root)
 }
 fit()
 model=assembly({lod:$('lod').selectedIndex,historical:!!$('era').selectedIndex,gateN:+$('gateN').value,runnerN:+$('runnerN').value})
 model.lod=$('lod').selectedIndex;model.historical=!!$('era').selectedIndex
 if(other){other.lod=model.lod;other.historical=true;surfaceModel(other)}
 surfaceModel(model)
 model.flow=tracers(model);scene.add(model.root);gate(+$('opening').value);select(preset)
 if(saved){
  show(saved.visible.join(' '))
  rot=saved.angle;model.spin(rot)
  if(saved.amount)explode(saved.amount)
  orbit(saved.cam,saved.target,saved.direction,saved.height)
  $('cut').selectedIndex=saved.cut;section(saved.level)
 }
 $('rating').textContent=$('unit').value+'  ·  '+($('era').selectedIndex?'71,4':'77,2')+' MVA  ·  16 pólů'
 if(split)$('rating').textContent=$('unit').value+' · 24 / 20 rozváděcích lopatek'
 else $('rating').textContent+=' · rozvod '+$('gateN').value
 render();$('load').hidden=true
}
for(const key of ['lod','era','gateN','runnerN','unit'])$(key).onchange=()=>{
 $('runnerN').value=Math.min(21,Math.max(12,Math.round(+$('runnerN').value)||17))
 $('load').hidden=false;requestAnimationFrame(()=>requestAnimationFrame(recreate))
}
function mode(n){
 split=n===2
 $('era').selectedIndex=Number(n===1);$('gateN').value=n===1?24:20
 ;['now','then','both'].forEach((k,i)=>$(k).classList.toggle('on',i===n))
 recreate()
}
$('then').onclick=()=>mode(1);$('now').onclick=()=>mode(0);$('both').onclick=()=>mode(2)
$('flow').onclick=()=>{
 if(water)water=false
 else{
  if(!waterViews.includes(preset))select(17)
  else if(+$('explode').value)explode(0)
  water=true
 }
 $('flow').classList.toggle('on',water);flowTools();invalidate()
}
$('prev').onclick=()=>select(preset-1);$('next').onclick=()=>select(preset+1);$('preset').onchange=e=>select(e.target.selectedIndex)
$('front').onclick=()=>orient([0,0,1]);$('top').onclick=()=>orient([0,1,.00001])
$('tags').onclick=()=>{labels=!labels;$('tags').classList.toggle('on',labels);invalidate()}
$('reset').onclick=()=>select(preset);$('run').onclick=()=>play(!running)
$('fill').onchange=invalidate
$('opening').oninput=e=>gate(+e.target.value)
$('rpm').oninput=()=>$('rpmVal').value=$('rpm').value.replace('.',',')+' min⁻¹';$('rpm').oninput()
$('projection').onchange=e=>orbit(e.target.selectedIndex?ortho:persp,ctrl.target,dir(),height())
$('slice').oninput=e=>section(+e.target.value)
$('cut').onchange=e=>{const t=e.target.selectedIndex;section(t===2?ctrl.target.y:0);if(t===2)orient([0,1,.0001]);if(t===1&&dir().z<.35)orient([0,0,1])}
$('explode').oninput=e=>explode(+e.target.value)
$('all').onclick=()=>{model.E.singlePole(false);other?.E.singlePole(false);show(keys.join(' '));select(0);toggle('hood',true)}
$('help').onclick=()=>$('lesson').showModal();$('menu').onclick=()=>document.querySelector('aside').classList.toggle('show')
window.addEventListener('keydown',e=>{if($('lesson').open||/SELECT|INPUT|BUTTON/.test(e.target.tagName))return
 if(e.key===' '){e.preventDefault();play(!running)}
 if(e.key==='ArrowRight')select(preset+1)
 if(e.key==='ArrowLeft')select(preset-1)
 if(e.key.toLowerCase()==='r')select(preset)
})
canvas.ondblclick=e=>{
 let a=new T.Raycaster(),rect=canvas.getBoundingClientRect()
 a.setFromCamera({x:((e.clientX-rect.x)%w)/w*2-1,y:1-(e.clientY-rect.y)/h*2},cam)
 const picked=split&&e.clientX-rect.x<w?other:model
 let parts=[]
 for(const k of drawnKeys(picked,$('cut').selectedIndex)){
  picked.G[k].traverseVisible(o=>{if(o.isMesh)parts.push(o)})
 }
 const hit=a.intersectObjects(parts,false).find(o=>!$('cut').selectedIndex||plane.distanceToPoint(o.point)>=0)
 if(hit)orbit(cam,hit.point,dir(),height()*.55)
}
async function exportGLB(){
 const data=await new GLTFExporter().parseAsync(model.root,{binary:true,onlyVisible:true})
 return data
}
$('glb').onclick=async()=>{
 play(false);$('glb').disabled=true
 try{const data=await exportGLB(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));a.download='Lipno-'+$('unit').value+'-'+(preset+1)+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
 catch(e){$('status').textContent=e.message}finally{$('glb').disabled=false}
}
new ResizeObserver(fit).observe(stage);window.addEventListener('resize',fit);fit()
const opts=new URLSearchParams(location.search);const requested=Number(location.hash.slice(1));if(requested>=1&&requested<=views.length)preset=requested-1
recreate()
window.tg={get model(){return model},get other(){return other},mode,get water(){return water},get camera(){return cam},get target(){return ctrl.target},views,select,gate,explode,render,section,show,orbit,exportGLB,r,scene,play,recreate,get preset(){return preset}}
requestAnimationFrame(loop)

if(opts.has('compare'))mode(2)
if(opts.has('flow'))$('flow').click()

