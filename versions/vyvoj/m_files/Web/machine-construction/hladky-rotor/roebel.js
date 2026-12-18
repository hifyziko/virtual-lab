'use strict';
const back=document.getElementById('back');
if(back){
 const route=new URLSearchParams(location.search);
 if(route.get('stroj')==='tvv-200'){
  back.href='../tvv-200/index.html';
  back.textContent='← TVV‑200‑2';
 }else if(route.get('stroj')==='stavba-statoru'){
  back.href='../stavba-statoru/index.html';
  back.textContent='← Stavba statoru';
 }else if(route.get('stroj')==='ag10'){
  back.href='../ag10/index.html';
  back.textContent='← WEG AG10';
 }
 if(route.get('odkud')==='galerie')back.href+='?odkud=galerie';
}
const T=THREE,$=s=>document.getElementById(s),canvas=$('view');
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,24000);
const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
render.setPixelRatio(Math.min(2,window.devicePixelRatio));
render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=.72;
const vec=(...a)=>new T.Vector3(...a),pi=Math.PI;
const rig=new T.Group();scene.add(rig);
scene.add(new T.HemisphereLight(0xfff0de,0x8097af,1.52));
for(let [x,y,z,w] of [[3,5,1,1.65],[-1,1,-3,1.6],[5,-1,2,.55]]){
 const lamp=new T.DirectionalLight(0xffffff,w);lamp.position.set(x,y,z);scene.add(lamp);
}
const studio=new T.Scene();studio.background=new T.Color('#687987');
for(const [x,y,z,w,h] of [[0,2,2,8,.75],[0,2,-2,7,2],[-2,0,2,1,4],[3,-2,0,5,1]]){
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(2.2,2.1,2.05)}));
 panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);
}
const pmrem=new T.PMREMGenerator(render);
scene.environment=pmrem.fromScene(studio,.04).texture;pmrem.dispose();
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(x,h)),ease=t=>clamp(t)**2*(3-2*clamp(t));
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const wet=i=>i%3===1,H=i=>wet(i)?5:2.1,sep=.28;
const height=5*(5+4.2+sep*3);
const layout=list(31,j=>{
 const cells=[];let y=-height/2;
 for(let k=0;k<15;k++){
  const h=H((k+30-j)%30)+sep;
  cells.push([y+h/2,-4.58]);y+=h;
 }
 y=height/2;
 for(let k=15;k<30;k++){
  const h=H((k+30-j)%30)+sep;
  cells.push([y-h/2,4.58]);y-=h;
 }
 return cells;
});
// The outgoing strip has to clear its neighbour before the column advances.
function yz(i,f){
 const phase=f<.25?60*f:f<.75?15+30*(f-.25):30+60*(f-.75);
 const j=Math.min(44,Math.floor(phase)),t=phase-j,u=ease((t-.24)/.52);
 const k=(i+j)%30,[y,z]=layout[j%30][k],[Y,Z]=layout[j%30+1][(k+1)%30];
 const end=k===14||k===29,sgn=k===14?1:-1;
 const yy=end?y+sgn*(H(i)+.37)*Math.sin(Math.min(1,Math.min(t,1-t)/.37)*pi/2):y+(Y-y)*t;
 return [yy,z+(Z-z)*u];
}
const stations=[0];
for(let step=0;step<45;step++){
 const base=step<15?step/60:step<30?.25+(step-15)/30:.75+(step-30)/60;
 for(const t of [.08,.16,.24,.34,.45,.55,.66,.76,.84,.92,1])stations.push(base+t/(step>=15&&step<30?30:60));
}
const bundles=list(30,i=>stations.map(f=>[f,...yz(i,f)]));
const copper=i=>wet(i)?'#d38447':i%3===0?'#c86b36':'#b95429';
const material=(color,met=.55)=>new T.MeshStandardMaterial({color,metalness:met,roughness:.31,side:T.DoubleSide});
const wire=bundles.map((_,i)=>{const m=new T.Mesh(new T.BufferGeometry(),material(copper(i)));m.userData.i=i;rig.add(m);return m});
const jacket=new T.Mesh(new T.BufferGeometry(),material('#d2b88a',.07));rig.add(jacket);
const hud=window.attachMachineHUD(render,scene,camera,[['jacket',jacket],...wire.map((m,i)=>[wet(i)?'hollow':'solid',m])],'roebel');
const marker=new T.LineLoop(new T.BufferGeometry().setFromPoints([[0,-34,-14],[0,34,-14],[0,34,14],[0,-34,14]].map(p=>vec(...p))),
 new T.LineBasicMaterial({color:'#84f8de',depthTest:false,transparent:true,opacity:.94}));
marker.renderOrder=10;rig.add(marker);
const initial=22;
let chosen=initial,trace=false,az=.91,el=.40,zoom=1,full=true,real=false,panX=0,panY=0,run=false,prev=0;
const length=()=>real?4300:815;
const corner=(h,w,b)=>[[-h,-w+b],[-h+b,-w],[h-b,-w],[h,-w+b],[h,w-b],[h-b,w],[-h+b,w],[-h,w-b]];
function geom(obj,path,outer,inner){
 const pos=[],idx=[];
 // Use a separate pair of vertices for each ribbon to preserve folded edges.
 function skin(ring,rev){
  for(let k=0;k<8;k++){
   let base=pos.length/3;
   const a=ring[k],b=ring[(k+1)%8];
   for(let j=0;j<path.length;j++){
    const [x,y,z]=path[j];
    pos.push(x,y+a[0],z+a[1],x,y+b[0],z+b[1]);
    if(j){
     const u=base+2*j-2;
     if(!rev)idx.push(u,u+1,u+3,u,u+3,u+2);else idx.push(u,u+3,u+1,u,u+2,u+3);
    }
   }
  }
 }
 skin(outer,false);if(inner)skin(inner,true);
 for(const side of [0,path.length-1]){
  const o=pos.length/3,[x,y,z]=path[side];
  for(const [dy,dz] of outer.concat(inner||[]))pos.push(x,y+dy,z+dz);
  const tri=(a,b,c)=>side?idx.push(o+a,o+b,o+c):idx.push(o+c,o+b,o+a);
  if(inner)for(let k=0;k<8;k++){let j=(k+1)%8;tri(k,j,8+j);tri(k,8+j,8+k)}
  else for(let j=1;j<7;j++)tri(0,j,j+1);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 obj.geometry.dispose();obj.geometry=g;
}
// Expand only the exposed portion. At each station every conductor keeps its
// cross-section and its place in the transposition sequence.
function spreadAt(f){
 const exposed=+$('wrap').value/100;
 return +$('fan').value/100*ease((f-1+exposed)/.26);
}
function build(){
 const L=length(),spread=+$('fan').value/100,extra=real?225:112;
 const scales=stations.map(spreadAt);
 wire.forEach((m,i)=>{
  const P=bundles[i].map(([f,y,z],j)=>[L*(f-.5),y+clamp(y,-24,24)*1.55*scales[j],z*(1+5*scales[j])]);
  const [,y,z]=P.at(-1);
  const [,y0,z0]=bundles[i].at(-1);
  for(let k=1;k<=18;k++){
   const t=k/18,s=ease(t);
   P.push([L/2+extra*t,y+(y0*(1+2.6*spread)-y)*s,z+(z0*(1+12*spread)-z)*s]);
  }
  geom(m,P,corner(H(i)/2,4.3,.24),wet(i)?corner(1,2.8,.12):null);
 });
 insulate();slice();
}
function insulate(){
 const w=+$('wrap').value/100,L=length();
 jacket.visible=w<1;
 if(w<1)geom(jacket,[[-L/2-.4,0,0],[(.5-w)*L,0,0]],corner(34,12.5,2.6),corner(31,9.3,.7));
 $('wo').textContent=Math.round(w*100)+' %';$('fo').textContent=$('fan').value+' %';draw();
}
function colors(){
 wire.forEach((m,i)=>{
  const faded=trace&&i!==chosen;
  m.material.color.set(trace&&i===chosen?'#39edcd':copper(i));
  m.material.transparent=faded;m.material.opacity=faded?.042:1;m.material.depthWrite=!faded;
  m.material.emissive.set(trace&&i===chosen?'#0c7561':'#000');m.material.needsUpdate=true;
 });
 jacket.material.transparent=trace;jacket.material.opacity=trace?.09:1;jacket.material.depthWrite=!trace;
 $('trace').setAttribute('aria-pressed',String(trace));slice();
}
function slice(){
 const f=+$('cut').value/4300;
 marker.position.x=length()*(f-.5);
 const s=spreadAt(f);
 marker.scale.set(1,1+1.18*s,1+1.8*s);
 $('co').textContent=$('cut').value+' mm';
 $('section').innerHTML=wire.map((m,i)=>{
  const [y,z]=yz(i,f),active=i===chosen;
  return '<rect data-id="'+i+'" x="'+(z-4.3)+'" y="'+(-y-H(i)/2)+'" width="8.6" height="'+H(i)+'" rx=".26" fill="'+(active?'#51eacc':copper(i))+'" stroke="'+(active?'#f8ffec':'#602e1d')+'" stroke-width="'+(active?.34:.08)+'"/>'+
   (wet(i)?'<rect pointer-events="none" x="'+(z-2.8)+'" y="'+(-y-1)+'" width="5.6" height="2" rx=".14" fill="#103552" stroke="#61d6ff" stroke-width=".2"/>':'');
 }).join('');
 $('value').textContent=(wet(chosen)?'Dutý':'Plný')+' č. '+(chosen+1);
 $('dims').textContent=wet(chosen)?'8,6 × 5 mm · dutina 5,6 × 2 mm':'8,6 × 2,1 mm';
 draw();
}
let pending=0,px=1;
function draw(){if(!pending)pending=requestAnimationFrame(paint)}
function paint(){
 pending=0;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 if(Math.abs(w*render.getPixelRatio()-canvas.width)>1||Math.abs(h*render.getPixelRatio()-canvas.height)>1)render.setSize(w,h,false);
 const dir=vec(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
 const right=vec(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right);
 const extra=real?225:112,L=length()+extra,spread=+$('fan').value/100;
 const size=v=>Math.abs(v.x)*L+Math.abs(v.y)*(72+116*spread)+Math.abs(v.z)*(30+104*spread);
 px=(full?Math.max(size(right)/w,size(up)/h)*1.09:Math.max((real?610:278)/w,(158+84*spread)/h))/zoom;
 camera.left=-w*px/2;camera.right=-camera.left;camera.top=h*px/2;camera.bottom=-camera.top;
 const target=vec(full?extra/2:marker.position.x,0,0).addScaledVector(right,panX*px).addScaledVector(up,panY*px);
 camera.position.copy(target).addScaledVector(dir,6500);camera.lookAt(target);camera.updateProjectionMatrix();render.render(scene,camera);hud.update();
}
function setMode(m){
 full=m!=='close';zoom=1;panX=panY=0;
 if(m==='end'){az=.001;el=.001}else {az=full?.91:.68;el=full?.21:.31}
 $('caption').textContent='Přeložení 540° · '+(real?'skutečné proporce':'podélně zkráceno');
 for(const k of ['full','close','end'])$(k).setAttribute('aria-pressed',String(m===k));$('real').setAttribute('aria-pressed',String(real));draw();
}
function select(i){chosen=i;trace=true;colors()}
$('section').onclick=e=>{if(e.target.dataset.id!=null)select(+e.target.dataset.id)};
let rebuildFrame=0;
function rebuild(){
 if(!rebuildFrame)rebuildFrame=requestAnimationFrame(()=>{rebuildFrame=0;build()});
}
$('wrap').oninput=()=>+$('fan').value?rebuild():insulate();
$('cut').oninput=()=>{offset=+$('cut').value;slice()};
$('fan').oninput=rebuild;
$('trace').onclick=()=>{trace=!trace;colors()};
for(const k of ['full','close','end'])$(k).onclick=()=>setMode(k);
$('real').onclick=()=>{real=!real;build();setMode($('end').getAttribute('aria-pressed')==='true'?'end':full?'full':'close')};
$('info').onclick=()=>$('guide').showModal();
let offset=0;
function tick(now){
 if(!run)return;
 offset=(offset+Math.min(80,now-prev)*.22)%4300;prev=now;$('cut').value=Math.round(offset);slice();requestAnimationFrame(tick);
}
$('play').onclick=()=>{run=!run;$('play').textContent=run?'Zastavit':'Posouvat řez';if(run){prev=performance.now();offset=+$('cut').value;requestAnimationFrame(tick)}};
$('reset').onclick=()=>{if(run)$('play').click();trace=real=false;chosen=initial;$('wrap').value=81;$('cut').value=3320;$('fan').value=0;build();colors();setMode('full')};
const pointers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:false})};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
 if(pointers.size===2){
  const q=[...pointers.values()].find(a=>a!==p);q.moved=true;
  const d=Math.hypot(p.x-q.x,p.y-q.y);
  if(d>10)zoom=clamp(zoom*Math.hypot(x-q.x,y-q.y)/d,.32,16);
  panX-=dx/2;panY+=dy/2;p.moved=true;
 }else if(e.shiftKey||e.buttons===2){panX-=dx;panY+=dy}
 else{az+=dx*.008;el=clamp(el+dy*.008,-1.54,1.54)}
 p.x=x;p.y=y;p.moved||=Math.abs(dx)+Math.abs(dy)>1;draw();
};
canvas.onpointerup=e=>{
 const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
 if(!p||p.moved)return;
 const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 const h=ray.intersectObjects(wire,false)[0];if(h)select(h.object.userData.i);
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.32,16);draw()};
canvas.oncontextmenu=e=>e.preventDefault();
new ResizeObserver(draw).observe(canvas);
build();colors();setMode('full');
