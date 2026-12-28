/* Hi! Fyziko: independent local construction viewer, no external assets required. */
(() => {
'use strict';
const $=id=>document.getElementById('mc-'+id), canvas=$('scene'), el=$('error'), q=new URLSearchParams(location.search);
const fromGallery=q.get('odkud')==='galerie';if(fromGallery)$('back').href='../index.html';
const words={
cs:{back:fromGallery?'← 3D prohlídky':'← Elektrické stroje',reset:'Výchozí pohled',explode:'Rozebrání',view:'Pohled',assembly:'Zobrazit',play:'Roztočit rotor',pause:'Zastavit rotor',parts:'Součásti stroje',detail:'Detail součásti',pick:'Vyber součást v seznamu nebo v modelu.',guide:'Tažením otáčej · Shift + tažení posouvá · kolečkem přibližuj',touch:'Jedním prstem otáčej · dvěma posouvej a přibližuj',canvas:'Interaktivní 3D model. Šipky otáčejí, plus a minus přibližují, Home obnoví pohled.',all:'Celý stroj',cutaway:'Podélný řez',inside:'Bez kostry',stator:'Stator',rotor:'Rotor',iso:'Prostorový',end:'Od hřídele',side:'Z boku',top:'Shora',coil:'Jedna cívka',rotorcoil:'Rotorová cívka',roebel:'Roebelova tyč',fan:'Rozevřít čelo',strands:'Rozevřít vodiče',trace:'Sledovat vodič',section:'Poloha řezu',backMachine:'Zpět ke stroji',show:'Zobrazit',hide:'Skrýt',unavailable:'Model se nepodařilo načíst. Obnov stránku nebo ověř podporu WebGL.'},
en:{back:fromGallery?'← 3D gallery':'← Electrical machines',reset:'Reset view',explode:'Explode',view:'View',assembly:'Show',play:'Spin rotor',pause:'Stop rotor',parts:'Machine parts',detail:'Part details',pick:'Select a part in the list or on the model.',guide:'Drag to orbit · Shift + drag to pan · scroll to zoom',touch:'One finger to orbit · two fingers to pan or zoom',canvas:'Interactive 3D model. Arrow keys orbit, plus and minus zoom, Home resets the view.',all:'Whole machine',cutaway:'Longitudinal section',inside:'Without housing',stator:'Stator',rotor:'Rotor',iso:'Perspective',end:'Shaft end',side:'Side',top:'Top',coil:'One coil',rotorcoil:'One rotor coil',roebel:'Roebel bar',fan:'Open end turns',strands:'Spread strands',trace:'Trace one strand',section:'Section position',backMachine:'Back to machine',show:'Show',hide:'Hide',unavailable:'Could not open the model. Reload the page or check WebGL support.'}};
let lang=q.get('lang')==='en'?'en':'cs';
const tr=k=>words[lang][k], loc=v=>typeof v==='string'?v:(v?.[lang]??v?.cs??v?.en??'');
function error(){el.hidden=false;el.textContent=tr('unavailable');document.querySelectorAll('.machine-controls input,.machine-controls select,.machine-controls button').forEach(x=>x.disabled=true);}

function enhanceWindings(T,data){
 const mm=.001, tau=Math.PI*2, V=(x,y,z)=>new T.Vector3(x,y,z), smooth=t=>t*t*(3-2*t);
 const material=(color,metalness=.57,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const merge=gs=>{
  const n=gs.reduce((a,g)=>a+g.attributes.position.array.length,0),p=new Float32Array(n),q=new Float32Array(n);
  let ofs=0;for(const g of gs){p.set(g.attributes.position.array,ofs);q.set(g.attributes.normal.array,ofs);ofs+=g.attributes.position.array.length;g.dispose();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));return g;
 };
 function sweep(points,w,h,closed){
  const n=points.length,M=8,pos=[],indices=[],corners=[[-.8,-1],[.8,-1],[1,-.8],[1,.8],[.8,1],[-.8,1],[-1,.8],[-1,-.8]];
  for(let i=0;i<n;i++){
   const p=points[i], b=points[i===0?(closed?n-1:0):i-1], c=points[i===n-1?(closed?0:n-1):i+1];
   const dir=closed?p.clone().sub(b).normalize().add(c.clone().sub(p).normalize()).normalize():V(1,0,0);
   let rad=closed?V(0,p.y,p.z).normalize():V(0,1,0);rad.addScaledVector(dir,-rad.dot(dir)).normalize();if(rad.lengthSq()<.5)rad=V(0,0,1).addScaledVector(dir,-dir.z).normalize();
   const side=V(0,0,0).crossVectors(dir,rad);
   for(const [a,b] of corners){const q=p.clone().addScaledVector(rad,a*w).addScaledVector(side,b*h);pos.push(q.x*mm,q.y*mm,q.z*mm);}
   if(i||closed){const prior=(i+n-1)%n;for(let j=0;j<M;j++){const k=(j+1)%M,a=prior*M+j,b=prior*M+k,c=i*M+k,d=i*M+j;indices.push(a,b,c,a,c,d);}}
  }
  if(!closed)for(let k=1;k+1<M;k++){const a=(n-1)*M;indices.push(0,k+1,k,a,a+k,a+k+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();const flat=g.toNonIndexed();g.dispose();return flat;
 }
 function winding(c){
  const [lhs,rhs,rA,A,rB,B,H,rise,W,tooth]=c,d=Math.atan2(Math.sin(B-A),Math.cos(B-A)),m=A+d/2,sg=Math.sign(d);
  const point=(x,r,t)=>V(x,r*Math.sin(t),-r*Math.cos(t));
  const result=[];
  const oneEnd=(axis,reverse)=>{
   const points=[],L=axis>0?rhs:lhs;
   if(tooth){
    for(let i=0;i<=72;i++){const t=i/72, f=smooth(t),b=Math.sin(Math.PI*t);points.push(point(L+axis*H*b,rA+(rB-rA)*f+rise*b*b,A+d*f));}
   }else{
    const notch=Math.min(Math.abs(d)*.095, .028),delta=Math.abs(d)/2-notch;
    const tmax=.98,inv=t=>t-Math.atan(t),cone=t=>(Math.sqrt(1+t*t)-1)/(Math.sqrt(1+tmax*tmax)-1);
    const lift=Math.max(rise,H*.21),track=Math.abs(rA-rB)<W*2.7?(W*2.9):0;
    const leg=(start,r,dir,extra,t)=>{const a=cone(t);return point(L+axis*H*a,r+(lift+extra)*a,start+dir*delta*inv(t)/inv(tmax));};
    const arm=(side,t)=>side===0?leg(A,rA,sg,0,t):leg(B,rB,-sg,track,t);
    const p=arm(0,tmax),s=arm(1,tmax);
    const handle=(side,v)=>v.clone().addScaledVector(v.clone().sub(arm(side,tmax-.001)).normalize(),Math.max(W*1.35,H*.065));
    const q=handle(0,p),r=handle(1,s);
    for(let i=0;i<=42;i++)points.push(arm(0,tmax*i/42));
    for(let i=1;i<=20;i++){const t=i/20,u=1-t;points.push(p.clone().multiplyScalar(u**3).addScaledVector(q,3*u*u*t).addScaledVector(r,3*u*t*t).addScaledVector(s,t**3));}
    for(let i=41;i>=0;i--)points.push(arm(1,tmax*i/42));
   }
   result.push(...(reverse?points.reverse():points));
  };
  oneEnd(1,false);oneEnd(-1,true);
  return sweep(result,W,W*1.14,true);
 }
 /* Round magnet wire: continuous paths through the stack and ends.
    Filament counts are a visual sampling, not electrical turn counts. */
 const wireStyles={
  'round-creator':{rows:4,cols:5,rw:.36,width:3.85,h:1.04,swing:.25,flat:.17,shift:.07},
  'round-slot':{rows:3,cols:4,rw:.55,width:4.7,h:.94,swing:.14,flat:.16,shift:.11},
  'round-rotor':{rows:3,cols:4,rw:.53,width:4.7,h:.80,swing:.08,flat:.27,shift:-.08},
  'round-prius':{rows:3,cols:3,rw:.51,width:3.8,h:1.93,swing:.13,flat:.15,shift:.07},
  'round-salient':{rows:2,cols:3,rw:.32,width:2.1,h:.94,swing:.15,flat:.17,shift:.09},
  'round-tooth':{rows:3,cols:3,rw:.50,width:3.6,h:.84,swing:0,flat:.48,shift:0}
 };
 function roundWindings(T,specs,key){
  const k=wireStyles[key], positions=[],normals=[],indices=[],N=32,M=7;
  const push=(p,a)=>{positions.push(p.x*.001,p.y*.001,p.z*.001);normals.push(a.x,a.y,a.z);};
  function bundle([lhs,rhs,rA,A,rB,B,H,rise,W],i){
   const start=indices.length,d=Math.atan2(Math.sin(B-A),Math.cos(B-A)),curve=[];
   for(const axis of [1,-1]){
    const L=axis>0?rhs:lhs;
    for(let j=0;j<=N;j++){
     const t=(axis===1?j:N-j)/N, f=smooth(t), b=Math.sin(Math.PI*t), tilt=k.shift*Math.sin(2*Math.PI*t)*b;
     const ang=A+d*(f+tilt), R=rA+(rB-rA)*f;
     const profile=1-Math.pow(1-b,1+k.flat*4);
     let r=R+H*k.swing*b*(key==='round-creator'?(.87+.60*Math.cos(Math.PI*t)):1);
     if(key==='round-rotor')r-=H*.17*b*b;
     if(key==='round-prius')r+=(i%6-2.5)*1.5*b*b;
     if(key==='round-tooth')r=R+rise*.74*b*b;
     const depth=k.h*H*(key==='round-creator'?(.95+.035*Math.cos(2*Math.PI*i/3)):key==='round-prius'?(1-.021*(i%6)):1);
     curve.push(V(L+axis*depth*profile,r*Math.sin(ang),-r*Math.cos(ang)));
    }
   }
   const n=curve.length,support=[],side=[];
   for(let j=0;j<n;j++){
    const c=curve[j],before=curve[(j+n-1)%n],after=curve[(j+1)%n];
    const tangent=c.clone().sub(before).normalize().add(after.clone().sub(c).normalize()).normalize();
    const radial=V(0,c.y,c.z).normalize();radial.addScaledVector(tangent,-radial.dot(tangent)).normalize();
    if(radial.lengthSq()<.5)radial.copy(V(0,0,1)).addScaledVector(tangent,-tangent.z).normalize();
    support.push(radial);side.push(V(0,0,0).crossVectors(tangent,radial));
   }
   for(let row=0;row<k.rows;row++)for(let col=0;col<k.cols;col++){
    const base=positions.length/3, pitch=k.width/(Math.max(k.rows,k.cols)-.30);
    const u=(row-(k.rows-1)/2)*pitch,v=(col-(k.cols-1)/2)*pitch;
    for(let j=0;j<n;j++){
     const t=(j%(N+1))/N,a=Math.sin(Math.PI*t)**2;
     const rough=key==='round-tooth'?.08:.18,scale=1+.22*a;
     const jitter=rough*a, p=curve[j].clone().addScaledVector(support[j],scale*u+jitter*Math.sin(8*t+row+col*.3+i))
      .addScaledVector(side[j],scale*v+jitter*Math.cos(5*t+col+row*.7+i*.6));
     for(let m=0;m<M;m++){
      const wa=tau*m/M,normal=support[j].clone().multiplyScalar(Math.cos(wa)).addScaledVector(side[j],Math.sin(wa));
      push(p.clone().addScaledVector(normal,k.rw),normal);
      const a=base+j*M+m,b=base+j*M+(m+1)%M,c=base+((j+1)%n)*M+(m+1)%M,d=base+((j+1)%n)*M+m;
      indices.push(a,b,c,a,c,d);
     }
    }
   }
   return {i,start,indexCount:indices.length-start,end:positions.length/3};
  }
  const spans=specs.map(bundle);
  const geometry=(pn,nn,ix)=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pn,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);return g;
  };
  const full=geometry(positions,normals,indices), single=geometry(positions.slice(0,spans[0].end*3),normals.slice(0,spans[0].end*3),indices.slice(0,spans[0].indexCount));
  full.userData.winding={style:key,coils:spans.length,wiresShownPerCoil:k.rows*k.cols};
  single.userData.winding={style:key,coils:1,wiresShownPerCoil:k.rows*k.cols};
  return {full,single};
 }
 function oneCAD(part,count){
  const geo=part.object.geometry,ix=geo.index.array,pa=geo.attributes.position, parent=Int32Array.from({length:pa.count},(_,i)=>i),by=new Map();
  function find(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
  function unite(a,b){const x=find(a),y=find(b);if(x!==y)parent[x]=y;}
  for(let i=0;i<pa.count;i++){const key=[pa.getX(i),pa.getY(i),pa.getZ(i)].map(x=>Math.round(x*1e8)).join(':');if(by.has(key))unite(i,by.get(key));else by.set(key,i);}
  for(let i=0;i<ix.length;i+=3){unite(ix[i],ix[i+1]);unite(ix[i],ix[i+2]);}
  const cn=new Map();for(let i=0;i<pa.count;i++){const k=find(i),cur=cn.get(k)||[0,0,0];cur[0]+=pa.getY(i);cur[1]+=pa.getZ(i);cur[2]++;cn.set(k,cur);}
  const selected=new Set([...cn.entries()].filter(([,p])=>Math.abs(Math.atan2(p[1],p[0]))<Math.PI/count).map(([k])=>k));
  if(!selected.size)return;
  const subset=[];for(let i=0;i<ix.length;i+=3)if(selected.has(find(ix[i])))subset.push(ix[i],ix[i+1],ix[i+2]);
  if(!subset.length||subset.length>ix.length/5)return;
  const x=new T.BufferGeometry();
  for(const name of ['position','normal']){const a=geo.attributes[name], raw=new a.array.constructor(subset.length*3);subset.forEach((v,i)=>raw.set(a.array.subarray(v*3,v*3+3),i*3));x.setAttribute(name,new T.BufferAttribute(raw,3,a.normalized));}
  return new T.Mesh(x,part.object.material);
 }
 const extra=[];
 const addCoil=(p,obj)=>{const id=p.rotor?'rotorcoil':'coil';if(!obj||extra.some(x=>x.viewOnly===id))return;
  extra.push({id:id+'-isolated',group:'detail',viewOnly:id,name:id==='coil'?{cs:'Jedna cívka',en:'One coil'}:{cs:'Rotorová cívka',en:'One rotor coil'},description:{cs:'',en:''},explode:[0,0,0],object:obj});};
 for(const p of data.parts){
  const mat=p.object.material;
  if(p.coilSpecs?.length){
   const round=p.windingShape&&roundWindings(T,p.coilSpecs,p.windingShape);
   const gs=round?null:p.coilSpecs.map(winding),one=round?round.single:gs[0].clone();
   p.object.geometry.dispose();p.object.geometry=round?round.full:merge(gs);
   const tone=mat.color.clone();if(p.windingShape==='round-creator')tone.lerp(new T.Color('#824527'),.42).multiplyScalar(.78);
   p.object.material=material(tone,round ? .43 : .63,round ? .31 : .26);
   addCoil(p,new T.Mesh(one,p.object.material));

  }else if(p.coilCAD)addCoil(p,oneCAD(p,p.coilCAD));
  else if(p.coilSegment){
   const g=p.object.geometry;
   if(p.coilSegment>100){
    const unique=new T.BufferGeometry();for(const name of ['position','normal'])unique.setAttribute(name,new T.BufferAttribute(g.attributes[name].array.slice(0,p.coilSegment*3),3));
    addCoil(p,new T.Mesh(unique,mat));
   }
  }
  if(p.onePole){const clone=new T.Mesh(p.onePole,mat);addCoil({...p,rotor:true},clone);}
 }
 let spreadRoebel=null,setTrace=null,sampleSection=null;
 if(data.roebel){
  const bar=new T.Group(),N=8,L=150,tail=36,tracks=[];
  const cols=Array.from({length:N},(_,i)=>[-1.42,(i-(N-1)/2)*1.32]).concat(Array.from({length:N},(_,i)=>[1.42,((N-1)/2-i)*1.32]));
  for(let n=0;n<cols.length;n++){
   const mesh=new T.Mesh(new T.BufferGeometry(),material(n===0?'#62d1e5':n===N?'#f7ba67':n<N?'#b46c3c':'#d18b53',.66,.26));tracks.push(mesh);bar.add(mesh);
  }

  // The cut diagram and the 3D strand geometry use the same material-point sampling.
  function strandAt(n,fraction){
   const u=Math.max(0,Math.min(cols.length,fraction*cols.length));
   const j=Math.min(cols.length-1,Math.floor(u)),t=u-j,q=smooth(Math.max(0,Math.min(1,(t-.15)/.7)));
   const a=cols[(n+j)%cols.length],b=cols[(n+j+1)%cols.length];
   return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+(a[0]!==b[0]?Math.sign(a[1])*1.2*Math.sin(Math.PI*q):0)];
  }
  const marker=new T.LineLoop(new T.BufferGeometry().setFromPoints([V(0,-.0034,-.007),V(0,.0034,-.007),V(0,.0034,.007),V(0,-.0034,.007)]),
    new T.LineBasicMaterial({color:'#90eed3',transparent:true,opacity:.65,depthTest:false,depthWrite:false}));
  marker.renderOrder=12;marker.visible=false;bar.add(marker);
  sampleSection=(fraction,visible)=>{
   marker.visible=visible;marker.position.x=(-L/2+fraction*L)*mm;
   return Array.from({length:cols.length},(_,n)=>strandAt(n,fraction));
  };
  const route=spread=>{
   for(let n=0;n<tracks.length;n++){
    const points=[],a=cols[n];
    const push=(x,loc)=>points.push(V(x,loc[0],loc[1]));
    push(-L/2-9,a);
    for(let i=0;i<cols.length*18;i++){const f=i/(cols.length*18);push(-L/2+L*f,strandAt(n,f));}
    push(L/2,a);
    for(let j=1;j<=16;j++){const t=j/16,q=smooth(t)*spread;push(L/2+tail*t,[a[0]*(1+q*3.1),a[1]*(1+q*1.2)]);}
    const m=tracks[n];m.geometry.dispose();m.geometry=sweep(points,.99,.47,false);
   }
  };
  setTrace=trace=>{for(let n=0;n<tracks.length;n++){const m=tracks[n].material,chosen=n===0,ghost=trace&&!chosen;
   if(m.transparent!==ghost){m.transparent=ghost;m.needsUpdate=true;}
   m.opacity=ghost?.14:1;m.depthWrite=!ghost;tracks[n].castShadow=!ghost;
   m.color.set(chosen?(trace?'#aaf4d6':'#62d1e5'):n===N?'#f7ba67':n<N?'#b46c3c':'#d18b53');
   m.emissive.set(chosen&&trace?'#228579':'#000');m.emissiveIntensity=chosen&&trace?.53:0;
  }};
  const max=new T.Box3();route(1);max.setFromObject(bar);route(0);
  extra.push({id:'roebel-strands',group:'detail',viewOnly:'roebel',name:{cs:'Roebelova tyč',en:'Roebel bar'},description:{cs:'16 dílčích vodičů · 360° přeložení · názorný model',en:'16 strands · 360° transposition · teaching model'},explode:[0,0,0],object:bar,extraBounds:max});
  spreadRoebel=route;
 }
 data.parts.push(...extra);
 return {spreadRoebel,setTrace,sampleSection};
}

const boot=()=>{
const T=window.THREE;
if(!T||typeof window.MachineGeometry!=='function'){error();return;}
const data=window.MachineGeometry(T,q.get('machine'));
if(!Array.isArray(data?.parts)||!data.parts.length)throw Error('Missing model geometry');
if(new Set(data.parts.map(p=>p.id)).size!==data.parts.length)throw Error('Duplicate part ID');
const lesson=$('lesson'),lessonOpen=$('lesson-open');
const studies=data.studies||{};
const detailModes=['coil','rotorcoil','roebel',...Object.keys(studies)];
const flowButton=$('flow'),barLink=$('bar');
if(data.barLink&&barLink){
 const url=new URL(data.barLink,location.href);
 if(fromGallery)url.searchParams.set('odkud','galerie');
 barLink.href=url.href;
 barLink.hidden=false;
}
if(lesson&&lessonOpen){
 document.getElementById('viewer').setAttribute('data-has-lesson','');
 lessonOpen.hidden=false;
 lessonOpen.addEventListener('click',()=>lesson.showModal());
 lesson.addEventListener('close',()=>lessonOpen.focus());
}
if(data.stableMobileCanvas)document.getElementById('viewer').setAttribute('data-stable-canvas','');
const hasSection=data.cutPlane||data.hasSection;
const initialMode=data.initialMode??(data.cutPlane?'cutaway':'all');
const winding=enhanceWindings(T,data);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=!data.transparentStage;renderer.shadowMap.type=T.PCFShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=.92;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(data.fieldOfView??33,1,.005,100);
scene.add(new T.HemisphereLight(0xffffff,0x89969e,.68));
const rig=new T.Group();scene.add(rig);
const v=a=>new T.Vector3().fromArray(a);
const axis=v(data.shaftAxis??data.axis??[1,0,0]).normalize();if(axis.lengthSq()<.9)axis.set(1,0,0);
const center=v(data.center??[0,0,0]);
let up=v(data.up??[0,1,0]).normalize();
if(up.lengthSq()<.9||Math.abs(axis.dot(up))>.995)up=Math.abs(axis.y)>.9?new T.Vector3(0,0,1):new T.Vector3(0,1,0);
const cross=new T.Vector3().crossVectors(axis,up).normalize();
up=new T.Vector3().crossVectors(cross,axis).normalize();camera.up.copy(up);
const placements=data.parts.map(p=>{
 if(!p.object?.isObject3D)throw Error('Invalid 3D part: '+p.id);
 const placement=new T.Group(), spin=new T.Group(), anchor=new T.Group();
 placement.userData.partId=p.id;
 placement.add(spin);spin.add(anchor);anchor.add(p.object);rig.add(placement);
 spin.position.copy(center);anchor.position.copy(center).negate();
 const materials=[];
 p.object.traverse(o=>{if(!o.isMesh||!o.material)return;
  const replace=m=>{
   const copy=m.clone();
   if(data.hasSection){
    copy.onBeforeCompile=m.onBeforeCompile;copy.customProgramCacheKey=m.customProgramCacheKey;
    if(p.cutPlane)copy.side=T.DoubleSide;
   }
   if(data.studioFinish&&copy.isMeshStandardMaterial){const copper=/wind|coil|conductor|bars/.test(p.id);copy.roughness=copper?.26:Math.min(copy.roughness,.32);copy.envMapIntensity=copper?1.12:1.04;}materials.push({m:copy,color:copy.color?.clone(),emissive:copy.emissive?.clone(),opacity:copy.opacity,transparent:copy.transparent,depthWrite:copy.depthWrite});return copy;};
  o.castShadow=o.receiveShadow=!o.userData.cutFace;
  o.material=Array.isArray(o.material)?o.material.map(replace):replace(o.material);
 });
 return {...p,placement,spin,materials,offset:v(p.explode??[0,0,0])};
});
const global=placements.filter(p=>!p.viewOnly).reduce((b,p)=>b.union(new T.Box3().setFromObject(p.placement)),new T.Box3());
if(global.isEmpty())throw Error('Empty model bounds');
const home=global.getCenter(new T.Vector3()), size=global.getSize(new T.Vector3()), radius=Math.max(1e-8,size.length()/2);
const maxOffset=placements.reduce((m,p)=>Math.max(m,p.offset.length()),0);
const explodedBox=placements.filter(p=>!p.viewOnly).reduce((b,p)=>b.union(new T.Box3().setFromObject(p.placement).translate(p.offset)),new T.Box3());
const partBounds=new Map(placements.map(p=>[p.id,(p.extraBounds||new T.Box3().setFromObject(p.placement))]));
const folder=location.pathname.split('/').filter(Boolean).filter(s=>!s.endsWith('.html')).pop();
const hud=window.attachMachineHUD(renderer,scene,camera,placements.map(p=>[p.id,p.placement]),folder==='asynchronni'?q.get('model')||'am1':folder);
const centers=new Map(placements.map(p=>[p.id,new T.Box3().setFromObject(p.object).getCenter(new T.Vector3())]));
const localPoint=new T.Vector3(),camDir=new T.Vector3(),camRight=new T.Vector3(),camUp=new T.Vector3();
const keyLight=new T.DirectionalLight(0xfff3dd,2.1),fill=new T.DirectionalLight(0xc8e1ff,.75);
keyLight.position.set(-1.3,2.8,1.4);fill.position.set(1.1,.8,-1.7);scene.add(keyLight,keyLight.target,fill);
if(data.fitToParts){
 const frontLight=new T.DirectionalLight(0xfff3e7,1.15);
 frontLight.position.set(1.7,.45,.6);
 scene.add(frontLight);
}
keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.radius=3.6;keyLight.shadow.bias=-.00012;
const shadowFloor=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({color:0x030913,opacity:.42,depthWrite:false}));
if(data.fitToParts)shadowFloor.material.opacity=.2;
shadowFloor.rotation.x=-Math.PI/2;shadowFloor.receiveShadow=true;shadowFloor.renderOrder=-5;scene.add(shadowFloor);
const studio=new T.Scene();studio.background=new T.Color('#374656');
for(const [w,h,pos,power] of [[1.25,4,[-3,.6,1.6],7],[.4,4,[-2,.4,2.4],10],[1,4,[3,.3,1.5],5],[3,.65,[0,3,-2],8],[1,3,[.5,0,-3],3]]){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(power,power,power),side:T.DoubleSide,toneMapped:false}));
 mesh.position.fromArray(pos);mesh.lookAt(0,0,0);studio.add(mesh);
}
try {
 const pmrem=new T.PMREMGenerator(renderer), env=pmrem.fromScene(studio,.04,.1,18);
 scene.environment=env.texture;pmrem.dispose();
} finally {studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}
let bearingAngle=0;
let active=null, mode=initialMode, view='iso', explode=0, wanted=0, angle=0, play=false,last=0,frame=0,zoom=1, az=.52, elev=.43;
const hidden=new Set(),uncoverOverride=new Set(), target=home.clone(), ptrs=new Map();
let fitBase=global, fitExploded=explodedBox, fitRadius=radius;
const fitCenter=home.clone(), previousCenter=home.clone();
let width=0,height=0, gesture=false,uiScale=1;
function monitorSize(){
 uiScale=Math.max(1,Math.min(1.8,innerWidth/1920,innerHeight/1080));
 document.documentElement.style.setProperty('--model-ui',uiScale);
 width=0;
}
monitorSize();
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let spinRequested=!reduce.matches;
let runFlow=!reduce.matches,flowTime=0;
const mobile=window.matchMedia('(pointer:coarse)');
let spread=0, spreadFrame=0;
let traceStrand=true,cutSection=.34;
function updateSection(){
 const box=$('section-ui'),svg=$('section-svg');if(!box||!svg)return;
 const visible=mode==='roebel'&&traceStrand;box.hidden=!visible;
 const arr=winding.sampleSection?.(cutSection,visible);
 if(!arr||!visible)return;
 const ns='http://www.w3.org/2000/svg';const make=(tag,attrs)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);return a;};
 svg.setAttribute('aria-label',lang==='cs'?'Příčný řez':'Cross-section');
 svg.replaceChildren(...arr.map(([y,z],i)=>make('rect',{x:40+y*10-5,y:39-z*4.8-2.4,width:10,height:4.8,rx:1,fill:i===0?'#abf7dc':'#c0774d',opacity:i===0?'1':'.7'})));
 $('section-amount').textContent=Math.round(100*cutSection)+' %';
}
const dim=new T.Color('#90a1a0'), hot=new T.Color('#66d0ad');
const ray=new T.Raycaster(), coord=new T.Vector2();
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function hasHiddenParent(o){for(;o;o=o.parent)if(!o.visible)return true;return false;}
function permitted(p){
 if(mode==='part')return p.id===active;
 if(detailModes.includes(mode))return p.viewOnly===mode;
 if(p.viewOnly)return false;
 if(p.wholeOnly&&mode!=='all')return false;
 if(mode==='inside')return p.group!=='housing';
 if(mode==='stator')return p.group==='stator'&&p.id!=='leads';
 if(mode==='rotor')return !!p.rotor||p.group==='rotor';
 return true;
}
// Stages are ordered from the outer fittings to the last visible component.
// Omit absent stages, including on the two-part deep-bar model.
function motorStages(){
 const order=data.revealOrder||[
  ['Kryty','Covers','terminal-lid fan-cover cooler coolant-ports cooling board'],
  ['Štíty','Shields','front-shield rear-shield front-endshield rear-endshield brush_end drive_end front-holder rear-holder'],
  ['Kostra','Frame','frame housing jacket jacket-insulation terminals base slot-wall'],
  ['Uložení','Supports','external-fan bearing rear-bearing front-bearing front_bearing rear_bearing brush-holder brushes brush_plate brush_holders carbon_brushes leads stator-mount'],
  ['Budič','Exciter','exciter-primary exciter-primary-winding exciter-secondary exciter-secondary-winding exciter-support rectifier-carrier diode-bridge exciter-mount'],
  ['Stator','Stator','stator-core stator-stack stator'],
  ['Vinutí','Windings','stator-winding winding-u winding-v winding-w stator-bars stator-copper windings coils'],
  ['Kruhy','End rings','cage-rings'],
  ['Kroužky','Rings','slip-rings ring-insulator rear-retaining-ring front-retaining-ring'],
  ['Magnety','Magnets','magnet-n magnet-s magnets-0 magnets-1 magnets'],
  ['Cívky','Coils','wound-rotor armature_winding armature-winding pole-coils pole-insulation field-winding slot-wedges slot-lining'],
  ['Rotor','Rotor','rotor-core armature_core rotor-yoke bell forged-rotor rotor-holder rotor-carrier'],
  ['Klec','Cage','rotor-cage'],
  ['Komutátor','Commutator','commutator'],
  ['Hřídel','Shaft','shaft'],
  ['Tyč','Bar','deep-bar']
 ];
 const remaining=new Set(placements.filter(p=>!p.viewOnly).map(p=>p.id));
 const groups=[];
 for(const [cs,en,ids] of order){
  const remove=ids.split(' ').filter(id=>remaining.delete(id));
  if(remove.length)groups.push({cs,en,remove});
 }
 if(remaining.size)groups.unshift({cs:'Příslušenství',en:'Fittings',remove:[...remaining]});
 // A stop names the layer visible after removing the preceding groups.
 return groups.map((group,i)=>{
  const last=i===groups.length-1;
  let label=group;
  if(i===0)label={cs:'Celek',en:'Complete'};
  else if(group.remove.includes('rotor-cage')&&placements.some(p=>p.id==='cage-rings'))label={cs:'Tyče',en:'Bars'};
  else if(group.remove.includes('front-bearing')||group.remove.includes('front_bearing'))label={cs:'Ložiska',en:'Bearings'};
  else if(group.remove.includes('brush_plate'))label={cs:'Kartáče',en:'Brushes'};
  return {cs:label.cs,en:label.en,remove:last?[]:group.remove};
 });
}
const reveal=createReveal(data.reveal??motorStages());
let prior;
const section=data.reveal&&window.createPartSection(T,{
 parts:placements.map(p=>p.placement),name:i=>loc(placements[i].name),
 selected:()=>placements.findIndex(p=>p.id===active),
 singles:[['excitation','Jedna budicí cívka','One field coil'],['poles','Jeden hlavní pól','One main pole'],['interpoles','Jeden pomocný pól','One interpole']]
  .map(([id,cs,en])=>[placements.findIndex(p=>p.id===id),8,cs,en]),
 enter(){
  prior={mode,active,angle,play,explode,wanted,target:target.clone(),az,elev,zoom,hidden:[...hidden]};
  hidden.clear();mode='part';play=false;angle=0;wanted=explode=0;
  for(const p of placements){p.placement.position.set(0,0,0);p.spin.quaternion.identity()}
 },
 display(i,box){
  active=placements[i].id;fitBase=box;fitExploded=box.clone();
  fitRadius=box.getSize(new T.Vector3()).length()/2;
  centerFit();target.copy(fitCenter);zoom=1;update()
 },
 redraw:queue,
 leave(){
  ({mode,active,angle,play,explode,wanted,az,elev,zoom}=prior);
  prior.hidden.forEach(id=>hidden.add(id));
  assemblyFrame();target.copy(prior.target);zoom=prior.zoom;updateLabels()
 }
});
function createReveal(stops){
 const lastIndex=stops.length-1,slider=$('peel'),holder=slider.closest('.mc-reveal');
 const labels=holder.querySelector('.mc-stops');
 let progress=0,goal=0;
 const cuts=new Map();
 slider.max=String(lastIndex*100);
 labels.style.gridTemplateColumns='repeat('+stops.length+',minmax(0,1fr))';
 holder.style.setProperty('--inset',50/stops.length+'%');
 renderer.localClippingEnabled=true;
 for(const [index,step] of stops.entries()){
  const button=document.createElement('button');
  button.type='button';
  button.onclick=()=>move(index,false);
  labels.append(button);
  for(const id of step.remove){
   const part=placements.find(p=>p.id===id),box=partBounds.get(id);
   const pad=Math.max(1e-6,(box.max.y-box.min.y)*.005);
   const plane=new T.Plane(new T.Vector3(0,-1,0),box.max.y+pad);
   for(const {m} of part.materials){
    m.clippingPlanes=part.cutPlane&&!m.userData.uncut?[plane,part.cutPlane]:[plane];
    m.clipShadows=true;
   }
   cuts.set(id,{index,part,plane,lo:box.min.y-pad,hi:box.max.y+pad});
  }
 }
 const limits=stops.map((_,n)=>{
  const base=new T.Box3(),apart=new T.Box3();
  for(const p of placements){
   if(p.viewOnly||(cuts.get(p.id)?.index??Infinity)<n)continue;
   const box=partBounds.get(p.id);
   base.union(box);apart.union(box.clone().translate(p.offset));
  }
  return {base,apart};
 });
 function bounds(n){
  const {base,apart}=limits[n];
  return new T.Box3(base.min.clone().lerp(apart.min,explode),base.max.clone().lerp(apart.max,explode));
 }
 const removed=p=>(mode==='all'||mode==='cutaway')&&progress>=(cuts.get(p.id)?.index??Infinity)+1;
 function mark(){
  const i=Math.floor(goal),t=loc(stops[i]);
  slider.value=String(Math.round(goal*100));
  slider.setAttribute('aria-valuetext',Number.isInteger(goal)?t:t+' → '+loc(stops[i+1]));
  $('peel-value').textContent=loc(stops[Math.round(goal)]);
  [...labels.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(Math.abs(j-goal)<.001)));
 }
 function move(v,immediate){
  const switching=mode!=='all'&&(data.revealFromWhole||mode!=='cutaway');
  if(switching){mode='all';$('mode').value=mode;assemblyFrame()}
  const dirty=switching||hidden.size||active||!immediate;
  hidden.clear();active=null;
  goal=clamp(v,0,lastIndex);
  if(immediate)progress=goal;
  mark();if(dirty)update();else queue();
 }
 slider.addEventListener('input',()=>{
  const v=Number(slider.value)/100,n=Math.round(v);
  move(!data.stableReveal&&Math.abs(v-n)<.06?n:v,true)
 });
 slider.addEventListener('change',()=>{
  const v=Number(slider.value)/100,n=Math.round(v);
  if(!data.stableReveal&&Math.abs(n-v)<.15)move(n,true)
 });
 slider.addEventListener('keydown',e=>{
  const dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:['ArrowRight','ArrowUp'].includes(e.key)?1:0;
  if(dir){e.preventDefault();move(dir>0?Math.floor(goal)+1:Math.ceil(goal)-1,false)}
 });
 let previous=-1;
 return {
  removed,bounds,lastIndex,
  get value(){return progress},
  get moving(){return goal!==progress},
  labels(){
   $('peel-label').textContent=lang==='cs'?'Odkrývání':'Reveal';
   slider.setAttribute('aria-label',$('peel-label').textContent);
   [...labels.children].forEach((b,i)=>{b.textContent=loc(stops[i]);b.title=b.textContent});mark()
  },
  frame(dt=0){
   const speed=Math.max(.01,dt)*3.6;
   if(reduce.matches||Math.abs(goal-progress)<=speed)progress=goal;
   else progress+=Math.sign(goal-progress)*speed;
   for(const {plane,index,hi,lo,part} of cuts.values()){
    const k=clamp(progress-index,0,1);
    plane.constant=k===0 ? radius*4+maxOffset : hi+(lo-hi)*k+part.offset.y*explode;
   }
   if(previous!==Math.floor(progress)){
    previous=Math.floor(progress);
    if(active&&removed({id:active}))active=null;
    update();
   }
  },
  restore(p){progress=goal=cuts.get(p.id).index;mark()},
  reset(){progress=goal=0;mark()}
 };
}

function centerFit(){
 let lo=fitBase.min.clone().lerp(fitExploded.min,explode),hi=fitBase.max.clone().lerp(fitExploded.max,explode);
 if(!data.stableReveal&&reveal.value>0&&(mode==='all'||mode==='cutaway')){
  const value=reveal.value,i=Math.min(Math.floor(value),reveal.lastIndex-1);
  const a=reveal.bounds(i),b=reveal.bounds(i+1),f=T.MathUtils.smoothstep(value-i,0,1);
  lo=a.min.lerp(b.min,f);hi=a.max.lerp(b.max,f)
 }
 previousCenter.copy(fitCenter);fitCenter.copy(lo).add(hi).multiplyScalar(.5);
 target.add(fitCenter).sub(previousCenter);
 return [lo,hi];
}
function assemblyFrame(){
 const parts=placements.filter(permitted);
 if(!parts.length)return;
 fitBase=parts.reduce((b,p)=>b.union(partBounds.get(p.id)),new T.Box3());
 fitExploded=parts.reduce((b,p)=>b.union(partBounds.get(p.id).clone().translate(p.offset)),new T.Box3());
 if(mode==='rotor'&&q.get('cut')==='1'){
  const field=placements.find(p=>p.id==='field-winding');
  if(field){fitBase=partBounds.get(field.id).clone();fitBase.min.x=fitBase.max.x-1.42;fitBase.max.x+=.12;fitExploded=fitBase.clone().translate(field.offset);}
 }
 fitRadius=Math.max(1e-8,fitBase.getSize(new T.Vector3()).length()/2);
 centerFit();target.copy(fitCenter);zoom=1;
}
function options(control,keys,value){
 control.replaceChildren(...keys.map(k=>{const o=document.createElement('option');o.value=k;o.textContent=tr(k);return o;}));
 if(keys.includes(value))control.value=value;
}
let torqueControl;
if(data.torque){
 const {limit,step}=data.torque;
 const panel=document.createElement('label'),caption=document.createElement('span');
 const input=document.createElement('input'),readout=document.createElement('output');
 panel.className='mc-torque';
 Object.assign(input,{id:'mc-torque',type:'range',min:-limit,max:limit,step,value:0});
 readout.setAttribute('for',input.id);
 panel.append(caption,readout,input);$('intro').after(panel);
 function refresh(){
  panel.hidden=!['cutaway','all'].includes(mode);
  caption.textContent=lang==='cs'?'Moment':'Torque';
  readout.textContent=input.valueAsNumber.toLocaleString(lang==='cs'?'cs-CZ':'en',{minimumFractionDigits:2,maximumFractionDigits:2})+' N·m';
  input.setAttribute('aria-valuetext',readout.textContent);
 }
 input.addEventListener('input',()=>{refresh();queue()});
 torqueControl={input,refresh};
}
function updateLabels(){
 section?.labels(lang==='en');
 reveal.labels();
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-text]').forEach(x=>x.textContent=tr(x.dataset.text));
 $('title').textContent=loc(data.title)||$('title').textContent;
 document.title=$('title').textContent+' | Hi! Fyziko';
 if($('zoom-in')){$('zoom-in').title=lang==='cs'?'Přiblížit':'Zoom in';$('zoom-in').setAttribute('aria-label',$('zoom-in').title);$('zoom-out').title=lang==='cs'?'Oddálit':'Zoom out';$('zoom-out').setAttribute('aria-label',$('zoom-out').title);}
 $('language').textContent=lang==='cs'?'EN':'CZ';$('language').lang=lang==='cs'?'en':'cs';
 $('language').setAttribute('aria-label',lang==='cs'?'English':'Čeština');
 canvas.setAttribute('aria-label',tr('canvas'));$('guide').textContent=tr(mobile.matches?'touch':'guide');
 $('intro').textContent=loc(data.intro);
 $('intro').hidden=!$('intro').textContent;
 if(lesson){
  const label=lang==='cs'?'Ovládání a výklad':'Controls and explanation';
  lessonOpen.textContent=$('lesson-title').textContent=label;
  $('lesson-close').textContent=lang==='cs'?'Zavřít':'Close';
  const tip=section?(lang==='cs'?'V režimu Součást a řez vyberte budicí vinutí. Posuňte čelní řez do poloviny a porovnejte tvar otvorů s hlavními póly. Budicí proud v cívkách vytváří magnetické pole. Vraťte se tlačítkem Sestava a roztočte rotor. Cívky zůstávají na statoru.':'Open Part & section and choose Field winding. Move the front section halfway through and compare the openings with the main poles. Current in the coils creates the field. Return to Assembly and spin the rotor. The coils stay on the stator.')+'\n\n':'';
  const guide=lang==='cs'?'Táhlem Rozebrání odsuň součásti od sebe. Táhlem Odkrývání postupně odstraňuj vrstvy shora dolů. Obě táhla můžeš kombinovat. Kliknutím na název pod druhým táhlem přejdeš přímo k vybrané vrstvě.':'Use Explode to separate parts and Reveal to peel successive layers from the top. Combine both sliders or select a stage below the second slider.';
  $('lesson-text').textContent=guide+'\n\n'+tip+loc(data.lesson??data.intro);
  $('reset').title=tr('reset');
 }
 options($('view'),['iso','end','side','top'],view);
 options($('mode'),['all',...(hasSection?['cutaway']:[]),...(placements.some(p=>p.group==='housing')?['inside']:[]),...(placements.some(p=>p.group==='stator')?['stator']:[]),...(!data.disableSpin&&placements.some(p=>p.rotor||p.group==='rotor')?['rotor']:[]),...detailModes.filter(k=>placements.some(p=>p.viewOnly===k))],mode);
 for(const option of $('mode').options){
  const label=data.modeLabels?.[option.value]||studies[option.value];
  if(label)option.textContent=loc(label);
 }
 if(data.barLink&&barLink){
  barLink.textContent=tr('roebel')+' ↗';
  $('mode').querySelector('[value="stator"]').after(new Option(barLink.textContent,'roebel-tvv'));
 }
 if(data.roebel){
  const principle=$('mode').querySelector('[value="roebel"]');
  principle.textContent=lang==='cs'?'Roebelova tyč · princip':'Roebel bar · principle';
  principle.before(new Option(tr('roebel')+' · TVV ↗','roebel-tvv'));
 }
 $('view').setAttribute('aria-label',tr('view'));$('mode').setAttribute('aria-label',tr('assembly'));
 update();
}
function update(){
 if(data.cutPlane)data.cutPlane.constant=mode==='cutaway'?(data.cutDepth??0):radius*4;
 const singleView=detailModes.includes(mode);
 const surface=document.getElementById('viewer');surface.toggleAttribute('data-detail',singleView);surface.dataset.mode=mode;
 const list=$('parts'), restore=document.activeElement?.dataset.focusKey;
 list.replaceChildren();
 const selected=placements.find(p=>(p.id===active||p.viewOnly===mode)&&permitted(p)&&!hidden.has(p.id));
 for(const p of placements){
  const visible=permitted(p)&&!reveal.removed(p)&&!hidden.has(p.id)&&!(q.get('cut')==='1'&&mode==='rotor'&&p.id.endsWith('-retaining-ring')&&!uncoverOverride.has(p.id));
  p.placement.visible=visible;
  p.object.traverse(o=>{if(o.userData.cutFace)o.visible=mode==='cutaway';
   if(o.userData.section)o.visible=(o.userData.section==='open')===(mode==='cutaway');

   if(o.isMesh)o.castShadow=visible&&!o.userData.cutFace&&(!selected||p.id===selected.id||p.viewOnly||p.group==='rotor');});
  if((p.viewOnly&&!visible)||(singleView&&!p.viewOnly)||(p.wholeOnly&&mode!=='all'))continue;
  const li=document.createElement('li'),choose=document.createElement('button'),show=document.createElement('button');
  choose.type=show.type='button';choose.textContent=loc(p.name)||p.id;choose.dataset.focusKey='choose-'+p.id;
  choose.dataset.partId=p.id;choose.setAttribute('aria-pressed',String(active===p.id));
  choose.addEventListener('click',()=>pick(p.id));
  show.className='mc-visible';show.dataset.focusKey='visible-'+p.id;
  show.textContent=visible?'◉':'○';
  show.title=tr(visible?'hide':'show')+': '+choose.textContent;
  show.setAttribute('aria-label',show.title);show.setAttribute('aria-pressed',String(visible));
  show.addEventListener('click',()=>{
   if(p.viewOnly||section?.open)return;
   if(!permitted(p)){mode='all';$('mode').value=mode;assemblyFrame();}
   if(reveal.removed(p))reveal.restore(p);
   if(visible){hidden.add(p.id);if(active===p.id)active=null;}
   else {hidden.delete(p.id);uncoverOverride.add(p.id);}
   update();
  });
  if(p.viewOnly){li.style.gridTemplateColumns='1fr';li.append(choose);}else li.append(choose,show);list.append(li);
  for(const {m,color,emissive,opacity,transparent,depthWrite} of p.materials){
   const focusedInside=selected&&selected.group!=='housing';
   const ghost=!!(focusedInside&&selected.id!==p.id&&(p.group==='housing'||p.group==='hardware'||(selected.rotor&&(p.group==='stator'||p.rotor))||(selected.group==='stator'&&p.group==='stator')));
   const nowTransparent=ghost||transparent;
   if(m.transparent!==nowTransparent){m.transparent=nowTransparent;m.needsUpdate=true;}
   m.opacity=ghost?opacity*(p.group==='housing'||p.group==='hardware'?.16:.23):opacity;
   m.depthWrite=ghost?false:depthWrite;
   if(color)m.color.copy(color).lerp(active&&active!==p.id?dim:hot,active&&!section?.open?(active!==p.id?.48:.12):0);
   if(emissive)m.emissive.copy(emissive).lerp(hot,active===p.id&&!section?.open ? .18 : 0);
  }
 }
 if(restore)Array.from(list.querySelectorAll('[data-focus-key]')).find(x=>x.dataset.focusKey===restore)?.focus();
 const h=document.createElement('h3'), p=document.createElement('p');
 h.textContent=selected?loc(selected.name)||selected.id:tr('detail');
 p.textContent=selected?loc(selected.description):tr('pick');p.hidden=!p.textContent;
 $('detail').replaceChildren(h,p);
 if($('roebel-shortcut')){$('roebel-shortcut').hidden=!data.roebel;$('roebel-shortcut-text').textContent=tr(mode==='roebel'?'backMachine':'roebel');}
 if($('trace')){$('trace').hidden=mode!=='roebel';$('trace').textContent=tr('trace');$('trace').setAttribute('aria-pressed',String(traceStrand));}
 if(mode==='roebel')winding.setTrace?.(traceStrand);
 updateSection();
 const canSpin=!data.disableSpin&&mode!=='part'&&placements.some(p=>((p.rotor&&!p.viewOnly)||p.spinTarget)&&p.placement.visible);
 play=spinRequested&&canSpin;
 $('rotor').hidden=!canSpin&&!data.stableReveal;
 if(data.stableReveal)$('rotor').disabled=!canSpin;
 if(flowButton){
  flowButton.hidden=!studies[mode]?.flow;
  flowButton.textContent=lang==='cs'?(runFlow?'Zastavit tok':'Spustit tok'):(runFlow?'Pause flow':'Show flow');
  flowButton.setAttribute('aria-pressed',String(runFlow));
 }
 $('explode').closest('label').hidden=singleView;
 $('peel').closest('.mc-reveal').hidden=singleView;
 torqueControl?.refresh();
 if($('fan')){$('fan').closest('label').hidden=mode!=='roebel';$('fan-label').textContent=tr(mode==='roebel'?'strands':'fan');}$('rotor').textContent=tr(play?'pause':'play');$('rotor').setAttribute('aria-pressed',String(play));
 queue();
}
function pick(id){
 if(section?.open)return section.choose(placements.findIndex(p=>p.id===id));
 const p=placements.find(p=>p.id===id);
 active=id===active?null:id;
 if(active&&p){if(!permitted(p)){mode='all';$('mode').value=mode;assemblyFrame();}if(reveal.removed(p))reveal.restore(p);hidden.delete(id);p.placement.visible=true;}
 update();
}
function reset(preset='iso'){
 view=preset;target.copy(fitCenter);zoom=1;
 [az,elev]=({iso:mode==='coil'&&data.detailView?data.detailView:(data.initialView??[.98,.31]),end:[0,0],side:[data.cutPlane&&!data.hasSection?-Math.PI/2:Math.PI/2,0],top:[0,Math.PI/2-.008]})[view];
 $('view').value=view;queue();
}
function cameraDistance(){
 const h=Math.tan(T.MathUtils.degToRad(camera.fov/2)),w=h*camera.aspect;
 const cp=Math.cos(elev);camDir.copy(axis).multiplyScalar(Math.cos(az)*cp).addScaledVector(cross,Math.sin(az)*cp).addScaledVector(up,Math.sin(elev));
 camRight.crossVectors(up,camDir).normalize();camUp.crossVectors(camDir,camRight);
 const [lo,hi]=centerFit();
 let fit=fitRadius;
 if(data.fitToParts&&reveal.value===0){
  for(const p of placements){
   if(!permitted(p))continue;
   for(const vertex of p.fitPoints){
    localPoint.copy(vertex).addScaledVector(p.offset,explode).sub(fitCenter);
    const extent=Math.max(Math.abs(localPoint.dot(camRight))/w,Math.abs(localPoint.dot(camUp))/h);
    fit=Math.max(fit,localPoint.dot(camDir)+extent*1.105);
   }
  }
  return fit/zoom;
 }
 for(const x of [lo.x,hi.x])for(const y of [lo.y,hi.y])for(const z of [lo.z,hi.z]){
  localPoint.set(x,y,z).sub(fitCenter);
  fit=Math.max(fit,localPoint.dot(camDir)+Math.max(Math.abs(localPoint.dot(camRight))/w,Math.abs(localPoint.dot(camUp))/h)*(reveal.value?1.05:1.13));
 }
 return fit/zoom;
}
function frameDraw(now){
 frame=0;const dt=last?Math.min(.045,(now-last)/1000):0;last=now;
 if(Math.abs(wanted-explode)<.0008||reduce.matches)explode=wanted;
 else explode+=(wanted-explode)*(1-Math.exp(-Math.max(.013,dt)*20));
 if(!section?.open)reveal.frame(dt);
 const flowing=studies[mode]?.flow&&runFlow;
 if(studies[mode]?.flow){
  if(flowing)flowTime+=dt;
  data.animateFlow(mode,flowTime);
 }
 if(play){bearingAngle+=dt*1.1;angle=bearingAngle%(Math.PI*2);}
 const tilt=torqueControl&&['all','cutaway'].includes(mode)?data.torque.angle(torqueControl.input.valueAsNumber):0;
 for(const p of placements){
  p.placement.position.copy(p.offset).multiplyScalar(explode);
  if(p.rotor||p.speed)p.spin.quaternion.setFromAxisAngle(axis,p.speed?bearingAngle*p.speed:angle);
  if(p.spinTarget)p.spinTarget.quaternion.setFromAxisAngle(axis,angle);
  if(p.reaction)p.spin.quaternion.setFromAxisAngle(axis,tilt);
 }
 const w=Math.max(1,canvas.clientWidth), h=Math.max(1,canvas.clientHeight);
 if(w!==width||h!==height){
  width=w;height=h;
  const density=Math.max((window.devicePixelRatio||1)*uiScale,data.transparentStage?1.6:1);
  renderer.setDrawingBufferSize(w,h,Math.min(density,3,4096/w,4096/h,Math.sqrt(8847360/(w*h))));
  camera.aspect=w/h;
 }
 const dist=cameraDistance(), cp=Math.cos(elev);
 const span=Math.max(1e-7,fitRadius*1.35+explode*maxOffset*.62);
 shadowFloor.visible=!data.transparentStage&&elev>.045;shadowFloor.position.set(fitCenter.x,fitBase.min.y+(fitExploded.min.y-fitBase.min.y)*explode-span*.037,fitCenter.z);shadowFloor.scale.setScalar(span*6);
 keyLight.target.position.copy(fitCenter);keyLight.position.copy(fitCenter).addScaledVector(up,span*2.7).addScaledVector(axis,-span*1.08).addScaledVector(cross,span*1.4);
 const sc=keyLight.shadow.camera;sc.left=sc.bottom=-span*1.36;sc.right=sc.top=span*1.36;sc.near=span*.06;sc.far=span*7;sc.updateProjectionMatrix();keyLight.shadow.normalBias=span*.0013;
 camera.position.copy(target).addScaledVector(axis,Math.cos(az)*cp*dist).addScaledVector(cross,Math.sin(az)*cp*dist).addScaledVector(up,Math.sin(elev)*dist);
 camera.near=Math.max(1e-10,fitRadius*.008,dist*.008);camera.far=Math.max(.01,dist+radius*30+maxOffset*8);
 if(data.transparentStage){
  const reach=radius*1.25+maxOffset*explode+target.distanceTo(home);
  camera.near=Math.max(camera.near,dist-reach);
  camera.far=dist+reach;
 }
 data.showRotorProfile?.(mode==='rotor' && camDir.dot(axis)>1-1e-9 &&
   !placements.some(p=>p.id==='cage-rings' && p.placement.visible));
 // Avoid losing depth precision on the close, parallel faces of a section.
 if(hasSection)camera.near=Math.max(camera.near,dist-radius*2-maxOffset*explode*2-target.distanceTo(fitCenter));
 camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera);
 const mark=$('mark'),pick=placements.find(p=>p.id===active&&p.placement.visible);
 hud?.update(lang==='cs'&&!section?.open,active);
 if(pick&&!section?.open&&!hud?.visible){
  localPoint.copy(centers.get(pick.id)).sub(center).applyQuaternion(pick.spin.quaternion).add(center).add(pick.placement.position).project(camera);
  mark.hidden=Math.abs(localPoint.x)>1||Math.abs(localPoint.y)>1||Math.abs(localPoint.z)>1;
  if(!mark.hidden){mark.textContent=loc(pick.name)||pick.id;mark.style.left=clamp((localPoint.x+1)*w/2,40,w-40)+'px';mark.style.top=clamp((1-localPoint.y)*h/2,30,h-25)+'px';}
 }else mark.hidden=true;
 if(flowing||play||explode!==wanted||(!section?.open&&reveal.moving))queue();else last=0;
}
function queue(){if(!frame)frame=requestAnimationFrame(frameDraw);}
function scale(f){zoom=clamp(zoom*f,.53,5);queue();}
function orbit(dx,dy){az+=dx*.009;elev=clamp(elev+dy*.009,-Math.PI/2+.008,Math.PI/2-.008);queue();}
function pan(dx,dy){
 const unit=2*cameraDistance()*Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.max(1,height*uiScale);
 const right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0), localUp=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
 target.addScaledVector(right,-dx*unit).addScaledVector(localUp,dy*unit);queue();
}
function hit(x,y){
 if(section?.open)return;
 const b=canvas.getBoundingClientRect();
 coord.set((x-b.left)/b.width*2-1,-((y-b.top)/b.height)*2+1);
 ray.setFromCamera(coord,camera);
 for(const hit of ray.intersectObjects(placements.filter(p=>p.placement.visible).map(p=>p.placement),true)){
  if(hasHiddenParent(hit.object))continue;
  if(hit.object.material.clippingPlanes?.some(plane=>plane.distanceToPoint(hit.point)<0))continue;
  let item=hit.object;
  while(item&&item!==rig){if(!item.visible)break;const id=item.userData.partId;if(id){pick(id);return;}item=item.parent;}
 }
 if(active)pick(active);
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(e.button>2||ptrs.size>=2)return;
 if(!ptrs.size)gesture=false;else gesture=true;
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button});
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 const p=ptrs.get(e.pointerId);if(!p)return;
 const x=e.clientX,y=e.clientY;
 if(Math.hypot(x-p.sx,y-p.sy)>3)gesture=true;
 if(ptrs.size===2){
  const other=[...ptrs.values()].find(z=>z!==p), old=Math.hypot(p.x-other.x,p.y-other.y), next=Math.hypot(x-other.x,y-other.y);
  if(old>6&&next>6)scale(next/old);
  pan((x-p.x)/2,(y-p.y)/2);
 } else if(gesture){
  if(e.shiftKey||p.button!==0)pan(x-p.x,y-p.y);
  else orbit(x-p.x,y-p.y);
 }
 p.x=x;p.y=y;
});
canvas.addEventListener('pointerup',e=>{const p=ptrs.get(e.pointerId);if(p&&!gesture&&p.button===0)hit(e.clientX,e.clientY);ptrs.delete(e.pointerId);});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>ptrs.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-.001*(e.deltaMode===1?e.deltaY*16:e.deltaY)));},{passive:false});
canvas.addEventListener('keydown',e=>{
 const delta={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
 if(delta)(e.shiftKey?pan:orbit)(...delta);
 else if(e.key==='+'||e.key==='=')scale(1.12);
 else if(e.key==='-')scale(1/1.12);
 else if(e.key==='Home')reset();
 else if(e.key==='Escape'&&active)pick(active);
 else return;
 e.preventDefault();
});
$('explode').addEventListener('input',()=>{wanted=Number($('explode').value)/100;$('amount').textContent=$('explode').value+' %';queue();});
$('view').addEventListener('change',()=>reset($('view').value));
$('roebel-shortcut')?.addEventListener('click',()=>{$('mode').value=mode==='roebel'?'all':'roebel-tvv';$('mode').dispatchEvent(new Event('change',{bubbles:true}));});
$('trace')?.addEventListener('click',()=>{traceStrand=!traceStrand;update();});
$('section-pos')?.addEventListener('input',()=>{cutSection=Number($('section-pos').value)/100;updateSection();queue();});
if($('fan'))$('fan').addEventListener('input',()=>{spread=Number($('fan').value)/100;$('fan-amount').textContent=$('fan').value+' %';if(!spreadFrame)spreadFrame=requestAnimationFrame(()=>{spreadFrame=0;if(mode==='roebel')winding.spreadRoebel?.(spread);queue();});});
$('mode').addEventListener('change',()=>{
 if((data.roebel||data.barLink)&&$('mode').value==='roebel-tvv'){
  $('mode').value=mode;
  location.href=data.barLink?barLink.href:'roebel.html'+(fromGallery?'?odkud=galerie':'');
  return;
 }
 if(mode==='roebel')winding.spreadRoebel?.(0);
 mode=$('mode').value;reveal.reset();spread=0;uncoverOverride.clear();
 if(studies[mode]){
  wanted=explode=0;$('explode').value='0';$('amount').textContent='0 %';
 }
 if($('fan')){$('fan').value='0';$('fan-amount').textContent='0 %';}
 hidden.clear();active=null;assemblyFrame();update();
 if(studies[mode])reset('side');
 else if(data.detailView)reset('iso');
});
flowButton?.addEventListener('click',()=>{runFlow=!runFlow;update();});
$('rotor').addEventListener('click',()=>{spinRequested=!spinRequested;update();});
$('reset').addEventListener('click',()=>{section?.close();if(torqueControl)torqueControl.input.value=0;mode=initialMode;hidden.clear();active=null;
 $('mode').value=mode;uncoverOverride.clear();
 wanted=explode=0;$('explode').value='0';$('amount').textContent='0 %';
 reveal.reset();assemblyFrame();update();reset()});
$('zoom-in')?.addEventListener('click',()=>scale(1.22));$('zoom-out')?.addEventListener('click',()=>scale(1/1.22));
$('language').addEventListener('click',()=>{lang=lang==='cs'?'en':'cs';updateLabels();});
new ResizeObserver(queue).observe(canvas);
window.addEventListener('resize',()=>{monitorSize();queue()});
mobile.addEventListener?.('change',updateLabels);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();error();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const askedMode=q.get('mode'), askedPart=q.get('part'), askedView=q.get('view');
if((hasSection&&askedMode==='cutaway')||['all','inside','stator','rotor'].includes(askedMode)||placements.some(p=>p.viewOnly===askedMode&&p.viewOnly))mode=askedMode;
if(mode==='rotor' && data.showRotorProfile && q.get('only')==='shaft'){
 for(const p of placements)if(permitted(p)&&p.id!=='shaft')hidden.add(p.id);
}else if(mode==='rotor' && data.showRotorProfile && q.get('cut')==='1'){
 hidden.add('external-fan');
 hidden.add('cage-rings');
}
if(askedPart&&placements.some(p=>p.id===askedPart&&permitted(p)))active=askedPart;
if(q.has('explode')){
 const x=Number(q.get('explode'));
 if(Number.isFinite(x)){wanted=explode=clamp(x,0,100)/100;$('explode').value=String(wanted*100);$('amount').textContent=$('explode').value+' %';}
}
if(q.has('peel')&&mode==='all'&&Number.isFinite(Number(q.get('peel')))){
 $('peel').value=q.get('peel');$('peel').dispatchEvent(new Event('input'));
}
reveal.frame();
assemblyFrame();updateLabels();reset(['iso','side','end','top'].includes(askedView)?askedView:studies[mode]?'side':'iso');
};
try{boot();}catch(e){console.error(e);error();}
})();


