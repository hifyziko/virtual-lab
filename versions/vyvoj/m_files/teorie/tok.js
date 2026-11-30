'use strict';
// Coordinates in cm, flux density in µT. Midpoint quadrature around a circular filament.
const segments=40, radius=3, sensorRadius=4;
const cosines=Array.from({length:segments/2},(_,i)=>Math.cos(2*Math.PI*(i+.5)/segments));
function fieldAt(coil,x,y,z){
 const axial=(x-coil.x)*coil.c+(y-coil.y)*coil.s;
 const lateral=-(x-coil.x)*coil.s+(y-coil.y)*coil.c;
 const radial=Math.hypot(lateral,z);
 let parallel=0,perpendicular=0;
 // Mirrored filament elements have equal radial and axial contributions.
 for(let j=0;j<cosines.length;j++){
  const cosine=cosines[j];
  const squared=axial*axial+radial*radial+radius*radius-2*radius*radial*cosine;
  const weight=1/(squared*Math.sqrt(squared));
  parallel+=(radius-radial*cosine)*weight;
  perpendicular+=axial*cosine*weight;
 }
 const factor=400*coil.i*radius*2*Math.PI/segments;
 const side=radial?perpendicular*lateral/radial:0;
 return [factor*(parallel*coil.c-side*coil.s),factor*(parallel*coil.s+side*coil.c)];
}
function coil(x,y,i,a=0){return {x,y,i,a,c:Math.cos(a*Math.PI/180),s:Math.sin(a*Math.PI/180)}}
const initial=()=>[coil(-6,3,3),coil(-6,-3,-2),coil(8,1,1)];
function sampleMaps(coils,size){
 const maps=Array.from({length:4},()=>new Float64Array(size*size)),flux=[0,0,0,0];
 let peak=0;
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const y=sensorRadius*(1-(row+.5)*2/size),z=sensorRadius*((col+.5)*2/size-1);
  if(y*y+z*z>sensorRadius**2)continue;
  const p=row*size+col;
  for(let k=0;k<3;k++){maps[k][p]=fieldAt(coils[k],0,y,z)[0];maps[3][p]+=maps[k][p]}
  for(let k=0;k<4;k++){peak=Math.max(peak,Math.abs(maps[k][p]));flux[k]+=maps[k][p]*10*(2*sensorRadius/size)**2*1e-4}
 }
 return {maps,flux,peak};
}
function calculateField({coils,preview,shown}){
 const {flux,peak}=sampleMaps(coils,preview?20:48),limit=Math.max(1,Math.ceil(peak));
 const contours=flux.map((_,k)=>{
  const bandsOut=[];
   const levels=preview?7:16,sectors=preview?20:48,rings=preview?5:12,bands=new Map();
   function sample(r,t){
    const x=r*Math.cos(t),y=r*Math.sin(t),sources=k===3?coils:[coils[k]];
    return {x,y,v:sources.reduce((sum,c)=>sum+fieldAt(c,0,-4*y,4*x)[0],0)/limit};
   }
   // Interpolate contour crossings inside each triangle of a polar mesh.
   function triangle(points){
    for(const sign of [-1,1]){
     const max=Math.min(levels,Math.floor(Math.max(...points.map(p=>sign*p.v))*levels));
     for(let l=1;l<=max;l++){
      const poly=[];
      points.forEach((p,i)=>{
       const q=points[(i+1)%3],u=sign*p.v-l/levels,w=sign*q.v-l/levels;
       if(u>=0)poly.push(p);
       if((u>=0)!==(w>=0)){const t=u/(u-w);poly.push({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)})}
      });
      // Adjacent clipped triangles share opposite edges. Only their outer
      // boundary belongs in the SVG delivered to the browser.
      const key=sign*l;if(!bands.has(key))bands.set(key,new Map());
      const edges=bands.get(key);
      const corners=poly.map(p=>Math.round(p.x*10000)+','+Math.round(p.y*10000));
      for(let i=0;i<corners.length;i++){
       const from=corners[i],to=corners[(i+1)%corners.length];
       if(from===to)continue;
       if(!edges.delete(to+':'+from))edges.set(from+':'+to,[from,to]);
      }
     }
    }
   }
   let prev=Array(sectors).fill(sample(0,0));
   for(let r=1;r<=rings;r++){
    const ring=Array.from({length:sectors},(_,i)=>sample(r/rings,2*Math.PI*i/sectors));
    for(let i=0;i<sectors;i++){const j=(i+1)%sectors;triangle([prev[i],ring[i],ring[j]]);if(r>1)triangle([prev[i],ring[j],prev[j]])}
    prev=ring;
   }
   for(const [key,edges] of [...bands].sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))){
    const rgb=(key<0?[37,113,179]:[188,88,44]).map(n=>Math.round(255+(n-255)*Math.abs(key)/levels));
    const next=new Map(),paths=[];
    for(const [from,to] of edges.values()){
     if(!next.has(from))next.set(from,[]);
     next.get(from).push(to);
    }
    while(next.size){
     const first=next.keys().next().value;
     let at=first,command='M';
     do{
      const [x,y]=at.split(',').map(Number);
      paths.push(command+(x/10000)+' '+(y/10000));command='L';
      const exits=next.get(at);
      if(!exits)break;
      const origin=at;at=exits.pop();
      if(!exits.length)next.delete(origin);
     }while(at!==first);
     paths.push('Z');
    }
    bandsOut.push({d:paths.join(''),fill:'rgb('+rgb.join(',')+')'});
   }
  return bandsOut;
 });
 const sources=coils.filter((c,k)=>shown[k] && c.i);
 const lines=[];
  for(const c of sources.filter(c=>c.i)){
   for(const offset of (preview?[-2,0,2]:[-2.45,-1.6,-.8,0,.8,1.6,2.45])){
    for(const dir of [-1,1]){
     let x=c.x-offset*c.s,y=c.y+offset*c.c;
     const points=[[x,y]];
     for(let step=0;step<(preview?95:190);step++){
      let bx=0,by=0;for(const source of sources){const b=fieldAt(source,x,y,0);bx+=b[0];by+=b[1]}
      const mag=Math.hypot(bx,by);if(mag<.015||!Number.isFinite(mag))break;
      const distance=preview?.38:.19;
      x+=dir*distance*bx/mag;y+=dir*distance*by/mag;points.push([x,y]);
      if(step>8&&Math.hypot(x-c.x+offset*c.s,y-c.y-offset*c.c)<.21)break;
     }
     if(points.length<2)continue;
     if(dir<0)points.reverse();
     const d='M'+points.map(p=>p.map(n=>n.toFixed(3)).join(' ')).join('L');
     lines.push({d,points:Float32Array.from(points.flat())});
    }
   }
  }
 const normals=Array.from({length:9},(_,j)=>sources.reduce((sum,c)=>sum+fieldAt(c,0,(j-4)*.78,0)[0],0));
 return {contours,lines,normals,flux,limit,preview};
}
if(typeof module!=='undefined')module.exports={coil,fieldAt,sampleMaps};
if(typeof document!=='undefined')init();
function init(){
 const $=id=>document.getElementById(id),canvas=$('field'),labels=['A','B','C','Součet'];
 let coils=initial(),active=0,drag=null,scheduled=false;
 let fieldLayer,artKey;
 const sceneWidth=840,sceneHeight=600;
 let zoom=1,viewX=350-sceneWidth/2,viewY=0;
 let worker=null,busy=false,pending=null;
 // A blob also works in the bundled srcdoc and the standalone local page.
 const workerCode=[
  'const segments='+segments+',radius='+radius+',sensorRadius='+sensorRadius+',cosines='+JSON.stringify(cosines),
  fieldAt.toString(),sampleMaps.toString(),calculateField.toString(),
  'onmessage=e=>{const field=calculateField(e.data);postMessage(field,field.lines.map(l=>l.points.buffer))}'
 ].join(';\n');
 const workerUrl=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
 try{
  worker=new Worker(workerUrl);
  worker.onmessage=({data})=>{
   busy=false;
   if(!pending||pending.preview===data.preview)paint(data);
   if(pending){const next=pending;pending=null;dispatch(next)}
  };
  worker.onerror=()=>{worker?.terminate();worker=null;busy=false;pending=null;redraw()};
 }catch{worker=null}
 URL.revokeObjectURL(workerUrl);
 addEventListener('pagehide',e=>{if(!e.persisted)worker?.terminate()},{once:true});
 let movingSlider=null,arrowPath,arrowLines=[],arrowStep=.19,animation=0;
 const artwork=new Map(),handles=[];
 const positionFormat=new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:1});
 function svg(parent,name,attrs={}){
  const node=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  parent.append(node);return node;
 }
 $('normal').onchange=redraw;
 const fmt=(x,n)=>Number(x.toFixed(n)).toLocaleString('cs-CZ',{maximumFractionDigits:n});
 const tiles=labels.map(label=>{
  const figure=document.createElement('figure'),caption=document.createElement('figcaption'),map=document.createElementNS('http://www.w3.org/2000/svg','svg'),value=document.createElement('output');
  caption.textContent=label;map.setAttribute('viewBox','-1 -1 2 2');figure.append(caption,map,value);$('tiles').append(figure);return {map,value};
 });
 function redraw(){
  if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()});
 }
 function moveArtwork(k=active){
  const c=coils[k],parts=artwork.get(labels[k]);
  if(!parts)return;
  const pose='translate('+c.x+' '+c.y+') rotate('+c.a+')';
  parts.group.setAttribute('transform',pose+' scale(.0454545)');
  parts.label.setAttribute('transform','translate('+(c.x+.55)+' '+(c.y+3.45)+') scale(1 -1)');
  handles[k].setAttribute('transform',pose);
  if(k===active)updatePosition(c);
 }
 function updatePosition(c){
  $('readout').textContent='Cívka '+labels[active]+'　 x = '+positionFormat.format(c.x)+' cm　 y = '+positionFormat.format(c.y)+' cm　 ·　 '+c.a+'°';
 }
 function dragPreview(){
  moveArtwork(drag.k);
  redraw();
 }
 function draw(){
  const request={coils:coils.map(c=>({...c})),preview:Boolean(drag||movingSlider),shown:labels.slice(0,3).map(k=>$('field'+k).checked)};

  if(busy){pending=request;return}
  dispatch(request);
 }
 function dispatch(request){
  if(!worker){paint(calculateField(request));return}
  busy=true;worker.postMessage(request);
 }
 function paint({flux,limit,preview,contours,lines,normals}){
  tiles.forEach(({map,value},k)=>{
   map.replaceChildren();
   for(const attrs of contours[k])svg(map,'path',attrs);
   svg(map,'circle',{r:.993,fill:'none',stroke:'#bccdcf','stroke-width':.012});
   value.textContent=fmt(flux[k],3)+' µWb';
  });
  $('scale').innerHTML='−'+limit+' µT　<span id="legend"></span>　+'+limit+' µT';

  const key=coils.map(c=>Math.sign(c.i)).join(',');
  if(key!==artKey){
  artKey=key;
  canvas.replaceChildren();
  const defs=svg(canvas,'defs');
  function gradient(type,id,stops){
   const g=svg(defs,type,{id});for(const [offset,tone] of stops)svg(g,'stop',{offset,'stop-color':tone});
  }
  gradient('linearGradient','copper',[[0,'#8c3615'],[.15,'#f7ad40'],[.35,'#ffe2a2'],[.6,'#e77527'],[.86,'#aa4219'],[1,'#6e301d']]);
  gradient('radialGradient','coilEnd',[[0,'#ffe9a7'],[.65,'#e58936'],[1,'#883d20']]);
  const finishes={A:['#94471f','#f4ac63','#ffe1ae'],B:['#397162','#79ac92','#d4e9cc'],C:['#515887','#969ac8','#e4def5']};
  for(const [name,[dark,mid,light]] of Object.entries(finishes)){
   gradient('linearGradient','wire'+name,[[0,dark],[.18,mid],[.35,light],[.62,mid],[1,dark]]);
   gradient('radialGradient','cap'+name,[[0,light],[.65,mid],[1,dark]]);
  }
  const scene=svg(canvas,'g',{transform:'translate(350 300) scale(22 -22)'});
  fieldLayer=svg(scene,'g',{'pointer-events':'none'});
  function winding(c,r,name){
   const group=svg(scene,'g',{transform:'translate('+c.x+' '+c.y+') rotate('+c.a+') scale(.0454545)'});
   if(name!=='S'){
    group.setAttribute('data-source',labels.indexOf(name));
    svg(group,'rect',{x:-21,y:-r*22-9,width:42,height:r*44+18,fill:'transparent'});
   }
   const end=r*22;
   for(const x of [-10,10]){
    const turn=svg(group,'g',{transform:'translate('+x+' 0)'});
    if(name==='S')svg(turn,'path',{d:'M0 '+(9-end)+'V'+(end-9),stroke:'#a66f40','stroke-width':1.1,'stroke-dasharray':'3 5',opacity:.22});
    else{
     svg(turn,'rect',{x:-7,y:-end,width:14,height:2*end,rx:6,fill:'url(#wire'+name+')',stroke:finishes[name][0],'stroke-width':1.4});
     svg(turn,'path',{d:'M-2.5 '+(8-end)+'V'+(end-8),stroke:'#fff6c5',opacity:.65,'stroke-width':1.4});
    }
    for(const y of [end,-end]){
     const cap=svg(turn,'g',{transform:'translate(0 '+y+')'});
     svg(cap,'circle',{r:9,fill:name==='S'?'url(#coilEnd)':'url(#cap'+name+')',stroke:finishes[name]?.[0]||'#7f3b20','stroke-width':1.4});
     svg(cap,'circle',{r:6.3,fill:'none',stroke:finishes[name]?.[2]||'#edb86a'});
     if(name==='S'||!c.i)continue;
     if((y>0)===(c.i>0))svg(cap,'circle',{r:2.5,fill:'#263b47'});
     else svg(cap,'path',{d:'M-3.6 -3.6L3.6 3.6M3.6 -3.6L-3.6 3.6',stroke:'#263b47','stroke-width':1.8});
    }
   }
   const label=svg(scene,'text',{transform:'translate('+(c.x+.55)+' '+(c.y+r+.45)+') scale(1 -1)','font-size':.9,'font-weight':700,fill:'#36505b'});label.textContent=name;if(name!=='S')label.setAttribute('data-source',labels.indexOf(name));artwork.set(name,{group,label});
  }
  winding(coil(0,0,0),4,'S');
  svg(scene,'path',{d:'M0 -4.83H1.55V-4.66L2 -4.9L1.55 -5.14V-4.97H0Z',fill:'#17666d'});
  coils.forEach((c,k)=>winding(c,3,labels[k]));
  coils.forEach((c,k)=>{
   const handle=svg(scene,'g',{transform:'translate('+c.x+' '+c.y+') rotate('+c.a+')'});
   handles[k]=handle;
   const tone=finishes[labels[k]][0];
   svg(handle,'path',{d:'M0 0H2','pointer-events':'none',stroke:tone,'stroke-width':.08});
   svg(handle,'circle',{cx:2,r:.55,fill:'transparent','data-rotate':k});
   svg(handle,'circle',{'data-rotate':k,cx:2,r:.32,fill:tone,stroke:'white','stroke-width':.06});
  });
  }
  // Input owns the grabbed winding, even while field results arrive.
  coils.forEach((_,k)=>{if(!drag||drag.k!==k)moveArtwork(k)});
  fieldLayer.replaceChildren();
  svg(fieldLayer,'path',{d:lines.map(line=>line.d).join(' '),fill:'none',stroke:'#679899','stroke-width':.052});
  arrowLines=lines;
  arrowStep=preview?.38:.19;
  arrowPath=svg(fieldLayer,'path',{fill:'#487d80'});
  if(!animation)animation=requestAnimationFrame(animateArrows);
  if($('normal').checked){
   for(let j=-4;j<=4;j++){
    const y=j*.78;
    const bn=normals[j+4];
    const length=2.8*Math.abs(bn)/limit;
    if(length<.015)continue;
    const head=Math.min(.3,length*.65),half=Math.min(.15,length*.35),neck=length-head;
    svg(fieldLayer,'polygon',{transform:'translate(0 '+y+') scale('+Math.sign(bn)+' 1)',points:[[0,-half*.32],[neck,-half*.32],[neck,-half],[length,0],[neck,half],[neck,half*.32],[0,half*.32]].join(' '),fill:bn<0?'#2571b3':'#bc582c'});
   }
  }
  updatePosition(coils[active]);
 }
 // All moving heads share one SVG path and one continuous time base.
 function animateArrows(time){
  animation=0;
  if(!arrowLines.length)return;
  const phase=(time*.0018)%6,heads=[];
  for(const {points} of arrowLines){
   for(let distance=phase;distance<(points.length/2-1)*arrowStep;distance+=6){
    const t=distance/arrowStep,i=Math.floor(t),p=2*i;
    const vx=points[p+2]-points[p],vy=points[p+3]-points[p+1];
    const dx=vx/arrowStep,dy=vy/arrowStep;
    const x=points[p]+(t-i)*vx,y=points[p+1]+(t-i)*vy;
    const point=(ahead,side)=>(x+ahead*dx-side*dy).toFixed(2)+' '+(y+ahead*dy+side*dx).toFixed(2);
    heads.push('M'+point(.2,0)+'L'+point(-.16,.12)+'L'+point(-.16,-.12)+'Z');
   }
  }
  arrowPath.setAttribute('d',heads.join(''));
  animation=requestAnimationFrame(animateArrows);
 }
 function sync(){

  coils.forEach((v,k)=>{ $('current'+labels[k]).value=v.i; $('amps'+labels[k]).textContent=fmt(v.i,1)+' A'; });redraw();
 }
 function rotate(a){Object.assign(coils[active],coil(coils[active].x,coils[active].y,coils[active].i,a));dragPreview()}
 function setupSlider(slider,deadZone,apply){
  slider.onpointerdown=e=>{movingSlider=slider;slider.setPointerCapture(e.pointerId)};
  slider.oninput=()=>{
   const value=Number(slider.value);
   apply(movingSlider===slider&&Math.abs(value)<=deadZone?0:value);
  };
  const finish=()=>{if(movingSlider===slider){movingSlider=null;redraw()}};
  slider.onlostpointercapture=finish;slider.onpointerup=finish;slider.onpointercancel=finish;
 }

 coils.forEach((_,k)=>{const slider=$('current'+labels[k]);setupSlider(slider,.2,value=>{active=k;coils[k].i=value;sync()})});labels.slice(0,3).forEach(k=>{$('field'+k).onchange=redraw});
 $('balance').onclick=()=>{coils=[coil(-6,3,3),coil(-6,-3,-3),coil(8,0,2,90)];active=0;labels.slice(0,3).forEach(k=>{$('field'+k).checked=true});sync()};
 function applyView(){
  canvas.setAttribute('viewBox',[viewX,viewY,sceneWidth/zoom,sceneHeight/zoom].join(' '));
 }
 function pixel(e){
  const rect=drag?.rect||canvas.getBoundingClientRect();
  return [sceneWidth*(e.clientX-rect.left)/rect.width,sceneHeight*(e.clientY-rect.top)/rect.height];
 }
 function point(e){
  const [px,py]=pixel(e);
  return [(viewX+px/zoom-350)/22,(300-viewY-py/zoom)/22];
 }
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  const [px,py]=pixel(e),old=zoom;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
  zoom=Math.max(.08,Math.min(40,zoom*Math.exp(-delta*.0015)));
  viewX+=px*(1/old-1/zoom);viewY+=py*(1/old-1/zoom);
  applyView();
 },{passive:false});
 $('fitField').onclick=()=>{
  const xs=[0,...coils.map(c=>c.x)],ys=[0,...coils.map(c=>c.y)];
  const left=Math.min(...xs)-5,right=Math.max(...xs)+5;
  const low=Math.min(...ys)-5,high=Math.max(...ys)+5;
  zoom=Math.min(1,sceneWidth/(22*(right-left)),sceneHeight/(22*(high-low)));
  viewX=350+11*(left+right)-sceneWidth/(2*zoom);viewY=300-11*(low+high)-sceneHeight/(2*zoom);
  applyView();
 };
 function panStart(e){
  const [px,py]=pixel(e);drag={mode:'pan',px,py,rect:canvas.getBoundingClientRect(),pointerId:e.pointerId};canvas.setPointerCapture(e.pointerId);
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(e.isPrimary===false)return;
  if(drag&&drag.pointerId!==e.pointerId)return;
  drag=null;
  if(e.button===1||e.button===2){e.preventDefault();panStart(e);return}
  const [x,y]=point(e);
  e.preventDefault();
  const grip=e.target.closest('[data-rotate]');
  const body=e.target.closest('[data-source]');
  // Use the SVG element actually under the pointer. At an overlap its
  // paint order determines which coil is visible and can be picked up.
  if(!grip&&!body){panStart(e);return}
  const k=Number(grip?grip.dataset.rotate:body.dataset.source);
  active=k;
  drag={mode:grip?'rotate':'move',k,pointerId:e.pointerId,
   rect:canvas.getBoundingClientRect(),dx:x-coils[k].x,dy:y-coils[k].y};
  canvas.setPointerCapture(e.pointerId);
  sync();
 };
 function followPointer(e){
  if(!drag||drag.pointerId!==e.pointerId)return;
  if(drag.mode==='pan'){
   const [px,py]=pixel(e);viewX+=(drag.px-px)/zoom;viewY+=(drag.py-py)/zoom;
   drag.px=px;drag.py=py;applyView();return;
  }
  const [x,y]=point(e),c=coils[drag.k];
  if(drag.mode==='rotate'){const a=Math.round(Math.atan2(y-c.y,x-c.x)*180/Math.PI);return rotate(Math.abs(a)<=4?0:a)}
  c.x=x-drag.dx;
  c.y=y-drag.dy;dragPreview();
 }
 function finishDrag(e){
  if(!drag||e.pointerId!==drag.pointerId)return;
  const moved=drag.mode!=='pan';
  if(e.type==='pointerup'&&moved)followPointer(e);
  drag=null;
  if(moved)redraw();
 }
 // Capture-phase listeners also receive moves over the maps and controls if
 // the embedded browser releases SVG pointer capture before mouseup.
 window.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pointerId)return;
  if(e.pointerType==='mouse'&&e.buttons===0){finishDrag(e);return}
  followPointer(e);
 },true);
 window.addEventListener('pointerup',finishDrag,true);
 window.addEventListener('pointercancel',finishDrag,true);
 window.addEventListener('blur',()=>{if(drag){drag=null;redraw()}});
 canvas.onlostpointercapture=e=>{
  if(drag&&e.pointerId===drag.pointerId&&e.buttons===0)finishDrag(e);
 };
 $('guide').onclick=()=>document.querySelector('dialog').showModal();
 window.katex?.render(String.raw`\Psi_{\mathrm S}=N_{\mathrm S}\int_S(\mathbf B_{\mathrm A}+\mathbf B_{\mathrm B}+\mathbf B_{\mathrm C})\cdot\mathbf n\,\mathrm dS`,$('formula'));
 sync();
}
