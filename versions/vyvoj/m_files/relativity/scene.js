'use strict';
// Develop the same 32 material intervals into a straight line or a circular
// arc. The view scale changes; the charge count does not. Use a straight
// limit at zero curvature, avoiding subtracting two very large radii.
function bentWire(halfLength,angle,apex,side,halfWidth){
 const R=angle?halfLength/angle:Infinity;
 function at(fraction,radial=0){
  if(!angle)return [500+fraction*halfLength,apex-side*radial];
  const a=fraction*angle;
  return [500+(R+radial)*Math.sin(a),apex+side*(2*R*Math.sin(a/2)**2-radial*Math.cos(a))];
 }
 function site(i,phase,electron){
  const f=(i+.5+(electron?phase:0))/32;
  return at(2*(f-Math.floor(f))-1,(electron?-1:1)*halfWidth*.31);
 }
 return {at,site,halfWidth,angle,halfLength,apex,side};
}
// First fit both closed loops, then magnify the same central window.
// Only after magnification do we compare different radii at fixed gap.
// The visible arclength and particle pitch no longer scale with R there.
function loopPair(p,ratio){
 const ease=n=>{const x=Math.min(1,Math.max(0,n));return x*x*(3-2*x)};
 const split=ease(p),zoom=ease(p-1);
 const gap=160-97*split+169*zoom;
 const radius=237-111*split+338*zoom;
 const halfWidth=30-16*split+40*zoom;
 const lower=83+268.5*split+84.5*zoom;
 const k=2+(ratio-2)*ease((p-1.6)/.4);
 const make=side=>bentWire(radius*Math.PI,2*Math.PI/k,side>0?lower:lower-gap,side,halfWidth);
 const rise=gap/(k+Math.sqrt(k*k-1));
 return {upper:make(-1),lower:make(1),split,zoom,gap,rise};
}
// A dimension line is a single filled silhouette, including both tips.
function dimensionPoints(x,y1,y2,width){
 const h=Math.min(width*2.9,(y2-y1)*.34),a=h*.46,s=Math.min(h/4,width/2);
 return [[x,y1],[x+a,y1+h],[x+s,y1+h],[x+s,y2-h],[x+a,y2-h],
  [x,y2],[x-a,y2-h],[x-s,y2-h],[x-s,y1+h],[x-a,y1+h]];
}
if(typeof module!=='undefined')module.exports={bentWire,loopPair,dimensionPoints};
else
// EM25. Orthographic cutaways. Distances in the longitudinal measuring window
// use the same scale for both charge species. Transverse sizes are illustrative.
window.createRelativityScene=function(canvas,labels,canRotate){
 const tau=2*Math.PI;
 let dirty=true;
 const wire=HiFyzikoConductor(canvas,()=>{dirty=true},canRotate);
 const {project}=wire;
 const ink='#1c3645',muted='#506877',green='#00725e',amber='#b57825',magnetic='#356ac3',blue='#135494',violet='#66537e';
 const clamp=(n,max=1)=>Math.max(0,Math.min(max,n));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const wrap=(x,n)=>x-n*Math.floor(x/n);
 // Keep the vector elements alive between frames. The lattice, rulers and
 // magnified detail stay in drawing units at every zoom and pixel density.
 const svg=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
 function attributes(el,attrs){
  for(const key in el.params)if(!(key in attrs))el.removeAttribute(key);
  for(const key in attrs)if(el.params?.[key]!==attrs[key])el.setAttribute(key,attrs[key]);
  el.params=attrs;
  return el;
 }
 function append(parent,name,attrs={}){
  return attributes(parent.appendChild(svg(name)),attrs);
 }
 const defs=append(canvas,'defs'),scene=append(canvas,'g'),trace=document.getElementById('trace');
 let parent,alpha=1,gradientIndex,clipIndex;
 function put(name,attrs){
  const prev=parent.children[parent.used++];
  if(prev?.localName===name)return attributes(prev,attrs);
  const el=svg(name);
  if(prev)prev.replaceWith(el);else parent.appendChild(el);
  return attributes(el,attrs);
 }
 function drawInto(node,paint){
  const outer=parent;parent=node;node.used=0;
  paint();
  while(node.childElementCount>node.used)node.lastElementChild.remove();
  parent=outer;
 }
 function group(attrs,paint){drawInto(put('g',attrs),paint)}
 function layer(opacity,paint){
  if(opacity<=0)return;
  if(opacity>=1){paint();return}
  const old=alpha;alpha*=opacity;
  group({opacity},paint);
  alpha=old;
 }
 function path(points,fill,stroke='none',width=1,extra={}){
  if(!points.length)return;
  const d='M'+points.map(([x,y])=>x+' '+y).join('L')+(fill?'Z':'');
  put('path',{d,fill:fill||'none',stroke,'stroke-width':width,...extra});
 }
 const line=(points,color,width=1.6,extra)=>path(points,null,color,width,extra);
 const surface=(points,fill)=>path(points,fill);
 function stops(g,palette){
  if(g.palette===palette)return;
  drawInto(g,()=>{for(const [offset,color] of palette)put('stop',{offset,'stop-color':color})});
  g.palette=palette;
 }
 const gradients=[],shadows=[],clips=[];
 function grad(x1,y1,x2,y2,palette){
  const i=gradientIndex++,id='rel-grad-'+i;
  const g=gradients[i]??=append(defs,'linearGradient');
  attributes(g,{id,x1,y1,x2,y2,gradientUnits:'userSpaceOnUse'});
  stops(g,palette);
  return 'url(#'+id+')';
 }
 function clipped(rect,paint){
  const i=clipIndex++,id='rel-clip-'+i;
  const box=clips[i]??=append(append(defs,'clipPath',{id}),'rect');
  attributes(box,rect);
  group({'clip-path':'url(#'+id+')'},paint);
 }
 stops(append(defs,'radialGradient',{id:'rel-shadow'}),[[0,'#1b2431'],[1,'#1b243100']]);
 function halo(cx,cy,rx,ry,opacity=.19){
  put('ellipse',{cx,cy,rx,ry,fill:'url(#rel-shadow)',opacity});
 }
 let mobile=false,unit=1,ox=0,oy=0;
 function text(s,x,y,tone=ink,size=22){
  const el=put('text',{x,y,fill:tone,'font-size':Math.max(size,mobile?29:17),
   'font-family':'Segoe UI, sans-serif','font-weight':600,'text-anchor':'middle','dominant-baseline':'central'});
  if(el.textContent!==s)el.textContent=s;
 }
 const tags=[];
 let used=0;
 function math(s,x,y,tone=ink,size=23){
  if(!tags[used])tags.push(labels.appendChild(document.createElement('span')));
  const tag=tags[used++];
  if(!tag.className)tag.className='kLabel';
  if(tag.dataset.tex!==s){tag.innerHTML=katex.renderToString(s,{output:'html'});tag.dataset.tex=s}
  const style='left:'+(ox+x*unit)+'px;top:'+(oy+y*unit)+'px;color:'+tone+';opacity:'+alpha+';font-size:'+Math.max(13,unit*size)+'px!important';
  if(tag.dataset.style!==style){tag.style.cssText=style;tag.dataset.style=style}
  if(tag.hidden)tag.hidden=false;
 }
 function arrow(x,y,dx,dy,color,width=7){
  const length=Math.hypot(dx,dy);if(length<1)return;
  const h=Math.min(width*2.9,length*.4),s=Math.min(width/2,h/4),neck=length-h;
  const u=dx/length,v=dy/length;
  surface([[0,-s],[neck,-s],[neck,-h*.48],[length,0],[neck,h*.48],[neck,s],[0,s]]
    .map(([a,b])=>[x+a*u-b*v,y+a*v+b*u]),color);
 }
 // Build each sign as a single silhouette with semicircular ends.
 function signShape(plus,r){
  const a=.54,cap='A'+r+' '+r+' 0 0 1 ';
  const h=plus?'H'+(-r)+'V'+(-a)+cap+r+' '+(-a)+'V'+(-r):'';
  const b=plus?'H'+r+'V'+a+cap+(-r)+' '+a+'V'+r:'';
  return 'M'+(-a)+' '+(-r)+h+'H'+a+cap+a+' '+r+b+'H'+(-a)+cap+(-a)+' '+(-r)+'Z';
 }
 // Flat charge symbols overlay the intact surface of the wire.
 for(const [id,color] of [['plus','#6b3678'],['minus','#005eab']]){
  const symbol=append(defs,'g',{id:'rel-'+id,transform:'scale(1.34)'});
  append(symbol,'path',{d:signShape(id==='plus',.165),fill:color,stroke:'#fff8e4',
    'stroke-width':.18,'stroke-linejoin':'round','paint-order':'stroke'});
 }
 const tones={
  electron:['#effbff','#94d5ff','#3282c6','#0c4c92','#082a54','#629cd5'],
  ion:['#fff','#e1dbee','#a497bd','#72608c','#403458','#b1aec5'],
  gauge:['#fff','#c8eee8','#459881','#136659','#0b3534','#7ebfac']
 };
 for(const [kind,colors] of Object.entries(tones)){
  const id='rel-'+kind;
  const light=append(defs,'radialGradient',{id:id+'-light',fx:'.30',fy:'.20'});
  stops(light,[0,.09,.28,.62,.94,1].map((p,i)=>[p,colors[i]]));
  const symbol=append(defs,'g',{id});
  append(symbol,'circle',{r:1,fill:'url(#'+id+'-light)'});
  if(kind==='gauge')continue;
  for(const [fill,r] of [['#15233566',.155],['white',.105]]){
   append(symbol,'path',{d:signShape(kind==='ion',r),fill});
  }
 }
 function bead(x,y,r,kind,selected=false,opacity=1){
  put('use',{href:'#rel-'+kind,transform:'translate('+x+' '+y+') scale('+r+')',opacity});
  if(selected){
   for(const [dr,stroke,width] of [[4,'#fff',5],[5,'#aa620d',2.6]]){
    put('circle',{cx:x,cy:y,r:r+dr,stroke,fill:'none','stroke-width':width});
   }
  }
 }
 const copper=[[0,'#704431'],[.012,'#daa080'],[.05,'#945337'],[.14,'#d88b64'],[.24,'#ffceaa'],[.28,'#fff1d9'],[.32,'#ffdbb6'],[.42,'#ea9c74'],[.56,'#ac6040'],[.72,'#733e2c'],[.83,'#8e5039'],[.94,'#d78653'],[.98,'#ffc99a'],[1,'#763b26']];
 // Fine longitudinal machining lines, also scalable at high magnification.
 const grain=append(defs,'pattern',{id:'rel-grain',width:167,height:23,patternUnits:'userSpaceOnUse'});
 for(let i=0;i<34;i++){
  const y=(i+.5)*23/34;
  append(grain,'path',{d:'M'+(i*59%116)+' '+y+'h'+(8+i*41%42),
   stroke:i%2?'#fff5dc':'#532919','stroke-width':.55,opacity:.08});
 }
 const liner=[[0,'#3b2b26'],[.035,'#ae8266'],[.085,'#a4a4a7'],[.26,'#d1d6dc'],[.6,'#edf0ef'],[.92,'#c7c5c0'],[.99,'#fcdbad'],[1,'#6f3a24']];
 // Cut ends of the crystal sample. A true circular cross section, tangent
 // generators and the visible end face are projected in the EM18 camera.
 function stock(sign){
  const a=wire.basis[0],x0=sign*316,x1=sign*1120,R=127;
  const az=Math.atan2(wire.basis[2][2],wire.basis[1][2]);
  const rim=(x,t)=>project(x,R*Math.cos(az+t),R*Math.sin(az+t)).slice(0,2);
  const start=rim(x0,-tau/4),end=rim(x0,tau/4),[cx,cy]=project(x0,0,0);
  const [u,v]=start[1]<end[1]?[start,end]:[end,start];
  const finish=grad(u[0],u[1],v[0],v[1],copper);
  const near=sign*a[2]>0,ratio=Math.abs(a[2]),rotation=Math.atan2(-a[1],a[0])*360/tau;
  const [mx,my]=rim(x0,near?0:Math.PI);
  const sweep=(end[0]-cx)*(my-cy)>(end[1]-cy)*(mx-cx)?1:0;
  const arc='M'+end+'A'+R*ratio+' '+R+' '+rotation+' 0 '+sweep+' '+start;
  const shell=arc+'L'+rim(x1,-tau/4)+'L'+rim(x1,tau/4)+'Z';
  for(const fill of [finish,'url(#rel-grain)'])put('path',{d:shell,fill});
  if(!near){
   const cap=grad(u[0],u[1],v[0],v[1],[[0,'#ffddb1'],[.36,'#c77d53'],[.74,'#ad6843'],[1,'#eeb188']]);
   // Apply the gradient in screen space, then draw concentric tool marks.
   const other='A'+R*ratio+' '+R+' '+rotation+' 0 '+sweep+' '+end;
   put('path',{d:arc+other+'Z',fill:cap,stroke:'#85482a','stroke-width':1.25});
   for(let j=7;j<126;j+=5){
    put('ellipse',{cx,cy,rx:j*ratio,ry:j,transform:'rotate('+rotation+' '+cx+' '+cy+')',
     fill:'none',stroke:j===122?'#ffe5cd':'#6432141c','stroke-width':j===122?1.4:.55});
   }
  }else{
   for(const [delta,stroke,width] of [[0,'#783f24',2.5],[2.5,'#fff1ca',1.25],[6,'#642f1966',1.1],[7,'#ffedcca6',1.1],[10,'#642f1944',1.1]]){
    put('path',{d:arc,fill:'none',stroke,'stroke-width':width,
     transform:'translate('+a[0]*sign*delta+' '+(-a[1]*sign*delta)+')'});
   }
  }
 }
 const history=[];
 function travel(when){
  for(let i=history.length-1;i>=0;i--){
   const [t,x,v]=history[i];if(t<=when)return x+(when-t)*v;
  }
  return 0;
 }
 // Record longitudinal travel before the periodic wrap, in the same model
 // coordinates as carrier(…, 0, …). Positive displacement is along -x.
 function displacement(t){
  const mean=travel(t);
  return [wire.longitudinal(t,mean),mean];
 }
 function plot(t){
  const w=trace.clientWidth,h=trace.clientHeight;
  if(!w||!h)return;
  const n=150,duration=5;
  attributes(trace,{viewBox:'0 0 '+w+' '+h});
  const start=t-duration,samples=[];
  for(let i=0;i<=n;i++)samples.push(displacement(start+i*duration/n));
  const y0=samples[0][1],values=samples.flat();
  const low=Math.min(y0-64,...values)-14,high=Math.max(y0+64,...values)+14;
  const sy=y=>h-7-(h-14)*(y-low)/(high-low);
  const sx=i=>8+(w-16)*i/n;
  drawInto(trace,()=>{
   for(let i=0;i<=n;i+=30)line([[sx(i),3],[sx(i),h-4]],'#cbdbdf',1);
   line([[6,sy(y0)],[w-6,sy(y0)]],'#cbdbdf',1);
   for(const [j,color] of [[1,blue],[0,'#b8690c']]){
    line(samples.map((v,i)=>[sx(i),sy(v[j])]),color,2,{'stroke-linejoin':'round'});
    put('circle',{cx:sx(n),cy:sy(samples[n][j]),r:3,fill:color});
   }
  });
 }
 function lattice(s,h){
  const a=wire.basis[0];
  const scale=Math.min(1.34,425/(310*Math.abs(a[0])+125*Math.sqrt(1-a[0]**2)),253/(310*Math.abs(a[1])+125*Math.sqrt(1-a[1]**2)));
  const near=a[2]<0?-1:1;
  function end(sign){
   layer(smooth((.95-Math.abs(a[2]))/.2),()=>stock(sign));
  }
  const items=[];
  const detail={
   path,link:'rgba(84,74,108,.32)',
   radius:p=>9.3+2.6*clamp((p[2]+180)/360),
   atom([x,y,z],r,electron,selected){
    bead(x,y,selected?11:electron?8:r,electron?'electron':'ion',selected,electron?1:.84+.16*clamp((z+132)/264));
   },
   travel:age=>travel(s.t-age),
   trail(points,selected){
    if(!selected){line(points.slice(-9),'#235a952e',1.55);return}
    line(points,'#fffc',5.3,{'stroke-linejoin':'round'});
    for(let i=1;i<points.length;i++){
     line([points[i-1],points[i]],'#b8690c',3,{'stroke-linecap':'round',opacity:.08+.92*i/points.length});
    }
   }
  };
  wire.particles({step:0,elapsed:s.t,drift:s.offset,L:305,R:120,spacing:72,items,detail});
  group({transform:'translate('+(500+panX*h)+' '+(301+panY*h)+') scale('+scale*h+') translate(-485 -261)'},()=>{
   end(-near);
   items.sort((a,b)=>a.d-b.d).forEach(obj=>obj.draw());
   end(near);
  });
  if(s.on&&h>.92){
   const dx=-a[0],dy=a[1];
   const vx=dx*105*s.direction,vy=dy*90*s.direction;
   if(Math.hypot(dx,dy)>.08){
    text('Elektrický proud',220,579,ink);
    text('Drift elektronů',655,579,blue);
    arrow(421+vx/2,579+vy/2,-vx,-vy,ink);
    arrow(853-vx/2,579-vy/2,vx,vy,blue);
   }
  }
 }

 // A polished cylindrical envelope with a shallow longitudinal cut. Only
 // the exposed interval carries visible representative charges.
 function section(y,r,cut=392){
  const left=500-cut,right=500+cut;
  const skin={x:-320,y:y-r,width:1640,height:r*2};
  put('rect',{x:-320,y:y+r,width:1640,height:34,
   fill:grad(0,y+r,0,y+r+34,[[0,'#1b24312b'],[1,'#1b243100']])});
  put('rect',{...skin,fill:grad(0,y-r,0,y+r,copper)});
  put('rect',{...skin,fill:'url(#rel-grain)'});
  const depth=r*.76,a=depth*.25;
  const slot={x:left,y:y-depth,width:2*cut,height:2*depth,rx:depth*.31};
  put('rect',{...slot,fill:grad(0,y-depth,0,y+depth,liner)});
  put('rect',{...slot,stroke:'#7d452f','stroke-width':1.5,
   fill:grad(left,0,right,0,[[0,'#2c1309ab'],[a/(2*cut),'#80553144'],[a/cut,'#80553100'],[1-a/cut,'#80553100'],[1-a/(2*cut),'#80553144'],[1,'#2c1309ab']])});
  line([[left,y],[right,y]],'#57667144',1);
 }
 function track(y,d,kind,shift,r=12,cut=392){
  let count=0;
  clipped({x:500-cut+3,y:y-r*1.6,width:2*cut-6,height:r*3.4},()=>{
   for(let x=wrap(shift+d/2,d)+500-Math.ceil((cut+r)/d)*d;x<500+cut+r;x+=d){
    halo(x+2,y+r*.76,r*1.34,r*.62,.48);
    bead(x,y,r,kind);
    if(x>=200&&x<800)count++;
   }
  });
  return count;
 }
 function ruler(x,y,w,intervals=10){
  line([[x,y],[x+w,y]],muted,1.3);
  for(let i=0;i<=intervals*5;i++){
   const px=x+w*i/(intervals*5);
   line([[px,y],[px,y+(i%5===0?13:5)]],muted,i%5===0?1.8:1);
  }
 }
 function windowBox(y,r){
  put('rect',{x:200,y:y-r,width:600,height:r*2,fill:'#00775a0b'});
  for(const x of [200,800]){
   const d=(500-x)/12;
   line([[x+d,y-r],[x,y-r],[x,y+r],[x+d,y+r]],green,3.8);
  }
 }

 const mix=(a,b,h)=>a+(b-a)*h;
 function mean(s,cut=405){
  section(320,121,cut);
  track(283,60,'ion',0,17,cut);
  track(357,60,'electron',s.phase*60,15,cut);
  if(s.on){
   text('Směr elektrického proudu',500,99,ink,24);
   arrow(500+139*s.direction,149,-278*s.direction,0,ink);
   arrow(500-139*s.direction,494,278*s.direction,0,blue);
   text('Drift elektronů',500,548,blue,24);
  }else{
   text('Pevné ionty',500,130,violet,24);
   text('Nulový střední posun',500,518,blue,24);
  }
 }
 // A single smooth copper surface follows the axis. The off-axis soft
 // highlight is continuous across the bend and independent of the labels.
 const wireCopper=[[0,'#663322'],[.04,'#965136'],[.14,'#bd6743'],[.3,'#da8054'],
  [.52,'#ea996d'],[.7,'#e28b5c'],[.86,'#bf6741'],[.96,'#92472d'],[1,'#653223']];
 const highlight=[[0,'#ffded000'],[.21,'#ffd9b600'],[.38,'#ffd6ad36'],
  [.51,'#ffefd2b8'],[.56,'#fff6dcc9'],[.64,'#ffd8aa7a'],[.8,'#ffbd8500'],[1,'#ffc79400']];
 const finishes=[];
 function arcStock(shape){
  const {at,halfWidth:r,angle,halfLength,apex,side}=shape;
  const R=halfLength/angle,cy=apex+side*R;
  function material(palette,dx=0,dy=0){
   if(angle<.001)return grad(0,apex+dy+side*r,0,apex+dy-side*r,palette);
   const i=gradientIndex++,id='rel-skin-'+i;
   const g=finishes[i]??=append(defs,'radialGradient');
   attributes(g,{id,cx:500+dx,cy:cy+dy,r:R+r,gradientUnits:'userSpaceOnUse'});
   stops(g,palette.map(([t,c])=>[(R-r+2*t*r)/(R+r),c]));
   return 'url(#'+id+')';
  }
  function stroke(width,color,dy=0){
   const attrs={fill:'none',stroke:color,'stroke-width':width,transform:'translate(0 '+dy+')'};
   if(angle===Math.PI){
    put('circle',{...attrs,cx:500,cy,r:R});
   }else{
    const arc=angle>1e-6?'A'+R+' '+R+' 0 '+(angle>Math.PI/2?1:0)+' '+(side>0?1:0)+' ':'L';
    put('path',{...attrs,d:'M'+at(-1)+arc+at(1)});
   }
  }
  if(angle===Math.PI){
   const i=gradientIndex++,id='rel-shadow-'+i;
   const shadow=shadows[i]??=append(defs,'radialGradient',{id});
   const outer=R+r+19;
   stops(shadow,[[Math.max(0,R-r-19)/outer,'#16262f00'],[(R-r)/outer,'#16262f31'],
    [(R+r)/outer,'#16262f31'],[1,'#16262f00']]);
   put('circle',{cx:500,cy:cy+9,r:outer,fill:'url(#'+id+')'});
  }else{
   for(let i=1;i<=12;i++)stroke(2*r+i*2,'#16262f04',9);
  }
  stroke(2*r,material(wireCopper));
  stroke(2*r,material(highlight,-.24*r,-.34*r));
  stroke(2*r,grad(245,105,755,535,[[0,'#ffce9933'],[.24,'#ffe5be52'],
    [.46,'#ffefd200'],[.7,'#8e35152b'],[.94,'#58251154'],[1,'#68331c45']]));
 }
 // Only the visibility of the symbols changes with the selected arc.
 function arcParticles(shape,phase,exposure){
  if(exposure<=0)return;
  const {site,halfWidth:r,halfLength}=shape;
  const size=Math.min(.29*r,halfLength*.021,17);
  for(let i=0;i<32;i++)for(const electron of [false,true]){
   const [x,y]=site(i,phase,electron);
   if(x< -r||x>1000+r||y< -r||y>640+r)continue;
   const f=Math.abs(wrap(i+.5+(electron?phase:0),32)/16-1);
   const opacity=mix(smooth((exposure-f)*halfLength/(size*2)),1,smooth((exposure-.94)/.06));
   const kind=electron?'minus':'plus';
   put('use',{href:'#rel-'+kind,transform:'translate('+x+' '+y+') scale('+size+')',opacity});
  }
 }
 // A common time cursor traverses the three signed traces of one pulse.
 const charts=[['flux','flux',magnetic],['emf','emf','#b56b0b'],['current','drive',ink]]
  .map(([id,key,color])=>({root:document.getElementById(id),key,color}));
 let chartPulse,chartWidth,chartHeight;
 function plotInduction(pulse){
  const w=charts[0].root.clientWidth,h=charts[0].root.clientHeight;
  if(!w||!h||chartPulse===pulse&&chartWidth===w&&chartHeight===h)return;
  chartPulse=pulse;chartWidth=w;chartHeight=h;
  const {from,to,z}=pulse,x=t=>15+(w-22)*t,mid=h/2;
  const steps=Math.ceil(90*z),t=steps?i=>i*z/steps:()=>0;
  const points=Array.from({length:steps+1},(_,i)=>induction(from,to,t(i)));
  for(const {root,key,color} of charts){
   attributes(root,{viewBox:'0 0 '+w+' '+h});
   drawInto(root,()=>{
    for(let i=0;i<5;i++)line([[x(i/4),3],[x(i/4),h-3]],'#dbe4e6',1);
    for(const d of [-1,1]){
     const y=mid+d*(mid-6);
     line([[x(0),y],[x(1),y]],'#dbe4e6',1);
     line([[2,y],[10,y]],muted,1.3);
     if(d<0)line([[6,y-4],[6,y+4]],muted,1.3);
    }
    line([[x(0),mid],[x(1),mid]],'#829ba7',1.25);
    const curve=points.map((sample,i)=>[x(t(i)),mid-sample[key]*(mid-6)]);
    surface([[x(0),mid],...curve,[x(z),mid]],color+'17');
    line(curve,color,2.4,{'stroke-linejoin':'round'});
    line([[x(z),1],[x(z),h-1]],'#607e8b99',1.2);
    put('circle',{cx:x(z),cy:curve.at(-1)[1],r:3.9,fill:color,stroke:'#fff','stroke-width':1});
   });
  }
 }
 // The axial field passes through the aperture. Crosses and dots change
 // size and luminance with |B|, without implying a rotation of B.
 const fieldWash=append(defs,'radialGradient',{id:'rel-flux'});
 stops(fieldWash,[[0,'#78c7ff30'],[.6,'#77c4fe54'],[1,'#a5cbff00']]);
 const glow=append(defs,'radialGradient',{id:'rel-emf'});
 stops(glow,[[0,'#ffb02200'],[.68,'#ffb02200'],[.86,'#ffb0228c'],[.91,'#ffc251c7'],[1,'#ffb02200']]);
 function dial(r,fill,stroke='none',width=1,opacity=1){
  put('circle',{cx:500,cy:320,r,fill,stroke,'stroke-width':width,opacity});
 }
 // A curved shaft and its head form one silhouette. Positive SVG angles
 // run clockwise, opposite to the chosen positive circuit orientation.
 function sweep(r,dir,length,width,head,color,rotation){
  const pos=(theta,R)=>[dir*R*Math.sin(theta),-R*Math.cos(theta)];
  const arc=(radius,theta,d)=>'A'+radius+' '+radius+' 0 0 '+(d>0?1:0)+' '+pos(theta,radius);
  const a=-head/r,outer=r+width/2,inner=r-width/2;
  const d='M'+pos(-length,outer)+arc(outer,a,dir)+'L'+pos(a,r+head*.46)+
    'L'+pos(0,r)+'L'+pos(a,r-head*.46)+'L'+pos(a,inner)+arc(inner,-length,-dir)+'Z';
  put('path',{d,fill:color,transform:'translate(500 320) rotate('+rotation+')'});
 }
 function ringLegend(s){
  const {drive,flux,emf,pulse}=s;
  const b=Math.abs(flux),e=Math.abs(emf),current=Math.sign(drive);
  // A uniform axial field occupies open space, with no central object.
  if(b>0){
   const strength=Math.sqrt(b);
   dial(203,'url(#rel-flux)','none',1,strength);
   layer(strength,()=>{
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     if(i*i+j*j>5||!j&&Math.abs(i)<=1)continue;
     const cx=500+47*i,cy=320+47*j;
     const size=6+4*strength,v=.64*size;
     put('circle',{cx,cy,r:size,stroke:magnetic,fill:'none','stroke-width':2.2});
     if(flux>0)put('circle',{cx,cy,r:size*.36,fill:magnetic});
     else for(const sign of [-1,1])line([[cx-v,cy-v*sign],[cx+v,cy+v*sign]],magnetic,2.1);
    }
   });
  }
  math('Q=0',500,320,green,28);
  // Three co-directed highlights travel along a continuous electric
  // field line. Their positions carry no information about field strength.
  if(e){
   const bright=Math.sqrt(e);
   dial(159,'url(#rel-emf)','none',1,bright);
   dial(142,'none','#d47809',2.4,bright);
   layer(Math.min(1,2*bright),()=>{
    const dir=-Math.sign(emf);
    const trail=grad(-dir*142,-10,0,-142,[[0,'#ffb52500'],[.4,'#ffbe28'],[.82,'#e57c06'],[1,'#ac4600']]);
    for(let j=0;j<3;j++){
     sweep(142,dir,1.5,4+5*bright,21,trail,120*j+dir*360*pulse.z);
    }
   });
  }
  if(current)layer(Math.min(1,4*b),()=>{
   const length=.32+1.12*b;
   sweep(294,-current,length,6,20,ink,-current*length*90/Math.PI);
   sweep(183,current,length,5.5,18,blue,current*length*90/Math.PI);
  });
  const symbol=flux>0?'\\odot':flux<0?'\\otimes':'=0';
  math('\\mathbf B\\ '+symbol,128,88,magnetic,30);
  text('Magnetické pole',128,133,magnetic,22);
  math('\\mathbf E'+(emf?'\\ '+(emf>0?'\\circlearrowleft':'\\circlearrowright'):'=0'),128,504,'#ac5b07',30);
  text('Indukované pole',128,551,'#ac5b07',22);
  const dir=value=>value>0?'\\circlearrowleft':value<0?'\\circlearrowright':'=0';
  math('I\\ '+dir(drive),872,88,ink,30);
  text('Proud',872,133,ink,22);
  math('\\mathbf v_{\\mathrm d}\\ '+dir(-drive),872,504,blue,30);
  text('Drift elektronů',872,551,blue,22);
 }
 function roll(s,p){
  // Move the camera back far enough to show both ends before closing them.
  const show=smooth(p/.24),f=smooth((p-.12)/.88);
  const a=f*Math.PI,r=mix(121,30,show);
  const length=mix(960,418,show)+smooth((f-.44)/.56)*(237*Math.PI-418);
  const apex=320-(a?length*Math.sin(a/2)**2/a:0);
  layer(1-smooth(p/.12),()=>mean(s,405+show*620));
  layer(smooth(p/.12),()=>{
   const shape=bentWire(length,a,apex,1,r);
   const span=mix(.92,s.exposure,smooth(f/.9));
   arcStock(shape);arcParticles(shape,s.phase,span);
  });
  layer(smooth((p-.79)/.21),()=>ringLegend(s));
 }
 function separation(x,half,label,offset=0){
  const y1=320-half,y2=320+half;
  const axis=x;
  x+=offset;
  surface(dimensionPoints(x,y1,y2,3.8),green);
  for(const d of [-1,1]){
   const y=320+d*half;
   line([[offset?axis:x-12,y],[x+12,y]],green,2.4);
   if(offset)put('circle',{cx:axis,cy:y,r:4.2,fill:green});
  }
  math(label,x+(label==='r'?23:53),320,green,25);
 }
 function pair(s,p){
  const {upper,lower,split,zoom,gap,rise}=loopPair(p,s.ratio);
  const span=mix(s.exposure,.21,smooth(split*2))+.16*zoom;
  arcStock(lower);
  if(split>0)arcStock(upper);
  layer(1-smooth(split*4),()=>ringLegend(s));
  layer(smooth((split-.89)/.11)*(1-smooth(zoom/.49)),()=>{
   const r=gap*2;
   for(const side of [-1,1]){
    const cy=320+side*(gap/2+r);
    put('circle',{cx:500,cy,r:4.5,fill:ink});
    const dx=.8660254*r,dy=side*r/2;
    arrow(500,cy,dx,dy,ink,4.2);
    math('R',500+dx*.6-9,cy+dy*.6+side*22,ink,25);
   }
   text('Výřez',289,320,green,24);
   line([[342,320],[500-gap,320]],green,2.2);
   const mx=680;
   for(const side of [-1,1]){
    const y=320+side*gap/2;
    line([[500,y],[mx,y]],green,1.8,{'stroke-dasharray':'7 5'});
   }
   separation(mx,gap/2,'r');
  });
  layer(smooth((split-.8)/.2)*(1-smooth((zoom-.72)/.28)),()=>{
   const h=gap/2+rise+lower.halfWidth+9;
   put('rect',{x:500-gap,y:320-h,width:2*gap,height:2*h,rx:4,
    fill:'#0080660a',stroke:green,'stroke-width':3});
  });
  layer(smooth((zoom-.65)/.35),()=>{
   // Dashed tangents show how much each axis departs from its straight
   // approximation. Witness lines start at the actual axes at x=r.
   for(const side of [-1,1]){
    const y=320+side*gap/2;
    line([[148,y],[852,y]],green,2.6,{'stroke-dasharray':'10 6'});
   }
   separation(500,gap/2,'r');
   separation(500+gap,gap/2+rise,'r_{\\text{kraj}}',38);
   const d=s.direction;
   text('Proud',500,35,ink,23);
   text('Drift elektronů',278,320,blue,22);
   for(const side of [-1,1]){
    arrow(278-d*79,320+side*34,d*158,0,blue,6.6);
    arrow(500+d*106,320+side*242,-d*212,0,ink);
   }
  });
  // Keep the dimension lines and tangents behind the particle symbols.
  arcParticles(lower,s.phase,span);
  if(split>0)arcParticles(upper,s.phase,span);
 }
 // Keep the first centre fixed. Lines join identical particles at the two
 // simultaneous measurements; they are guides, not particle trajectories.
 function contraction(s){
  const x0=146,L0=708,L=L0*s.lengthScale,end=x0+L;
  text('A    Stejných deset částic',276,28,ink,25);
  math('\\text{Zkrácení v kresbě}\\;\\times '+s.lengthGain,735,28,amber,22);
  const top=103,bottom=228;
  const reference='#596976';
  if(L0-L>1)line([[x0+L0,top+22],[x0+L0,271]],muted,2,{'stroke-dasharray':'6 5'});
  for(let i=0;i<10;i++){
   const ref=x0+L0*i/9,measured=x0+L*i/9;
   line([[ref,top],[measured,bottom]],i===9?green:'#75929088',i===9?3:1.8);
   for(const [x,y] of [[ref,top],[measured,bottom]]){
    halo(x+1,y+15,23,8,.35);bead(x,y,16,'gauge');
   }
  }
  math('L_0',78,top,reference,28);
  math('L',78,bottom,green,28);
  for(const [y,length,color] of [[72,L0,reference],[263,L,green]]){
   line([[x0,y],[x0+length,y]],color,2);
   for(const x of [x0,x0+length])line([[x,y-8],[x,y+8]],color,2.6);
  }
  if(L0-L>1){
   arrow(x0+L0,263,end-x0-L0,0,amber,7);
  }
  math('L=L_0/\\gamma',213,315,green,24);
  text('Skutečné zkrácení',539,315,ink,22);
  math(s.shrink,815,315,green,25);
  line([[52,355],[948,355]],'#a8b7b7',1.4);
  text('B    Stejná délka okna',500,399,ink,25);
  const n=track(487,60*s.lengthScale,'gauge',s.gaugePhase*60*s.lengthScale,14,540);
  windowBox(487,42);ruler(200,545,600);
  math('\\text{Počet značek v okně}\\; '+n,500,594,green,24);
 }

 function spacingComparison(ionScale,electronScale){
  // The reference tick stays in the gap even when both pitches coincide.
  for(const [x,name,scale,tone] of [[99,'Rozestup iontů',ionScale,violet],[564,'Rozestup elektronů',electronScale,blue]]){
   const ref=x+273,end=x+273*scale;
   text(name,x+166,260,tone,22);
   line([[x,296],[ref,296]],'#85959d',4);
   for(const a of [x,ref])line([[a,289],[a,303]],muted,2);
   line([[ref,307],[ref,323]],muted,2,{'stroke-dasharray':'4 3'});
   math('d_0',ref+31,293,muted,21);
   line([[x,342],[end,342]],tone,6);
   for(const a of [x,end])bead(a,342,12,tone===blue?'electron':'ion');
  }
 }
 function wires(s){
  const {R,ionScale,electronScale,E,B,FE,FB,U,V,net,showDensity,showField,showForce}=s;
  const electric=smooth(s.view-6),magnet=smooth(s.view-7),pairView=smooth(s.pairView);
  const top=151,y=mix(448,386+(R-2)*13,electric);
  section(top,77);
  const n=track(top-23,60*ionScale,'ion',s.ionPhase*60*ionScale,14);
  // Even the closest opposed-drift markers fit without resizing particles.
  const l=track(top+23,60*electronScale,'electron',s.electronPhase*60*electronScale,11);
  math('\\text{Změny rozestupů}\\;\\times '+s.pitchGain,500,33,amber,21);
  if(showDensity){
   windowBox(top,86);
   text(n+' kladných',142,33,violet,23);
   text(l+' záporných',858,33,blue,23);
  }
  section(y,mix(42,68,pairView));
  layer(electric,()=>{
   const mx=56;
   surface(dimensionPoints(mx,top,y,3.6),ink);
   for(const yy of [top,y]){
    line([[mx-19,yy],[mx+19,yy]],ink);
   }
   math('r',mx+28,(top+y)/2+11,muted,23);
  });
  layer(pairView,()=>{
   track(y-21,60,'ion',s.ionPhase*60,14);track(y+21,60,'electron',s.probe,11);
   const dir=Math.sign(U*V);
   for(const a of [148,852]){
    const length=Math.min(83,(y-top)/2-66);
    arrow(a,top+dir*50,0,dir*length,green,8);arrow(a,y-dir*46,0,-dir*length,green,8);
   }
   // Conventional currents are opposite to the two electron drifts.
   for(const [speed,yy,j] of [[U,top+104,1],[V,y-94,2]]){
    const d=Math.sign(speed);
    math('I_'+j+(d?'':'=0'),318,yy,ink,22);
    arrow(500+d*128,yy,-d*256,0,ink);
   }
   text(dir>0?'Přitahování':dir<0?'Odpuzování':'Nulová síla',500,592,green,25);
  });
  const x=500+wrap(s.probe+226,452)-226;
  layer(1-electric,()=>{
   if(showDensity)spacingComparison(ionScale,electronScale);
   text(net>0?'Převaha kladného náboje':net<0?'Převaha záporného náboje':'Neutrální zdroj',500,382,green,23);
   text('Zkušební elektron',500,557,blue,23);
  });
  layer(1-pairView,()=>{
   if(V)arrow(x+Math.sign(V)*28,y,Math.sign(V)*83*(1-s.boost),0,blue,5.6);
   bead(x,y,17,'electron',true);
  });
  layer(electric*(1-pairView),()=>{
   if(showField){
    const ex=x-141;
    if(E)arrow(ex,y,0,-85*Math.sign(E),amber,8);
    layer(magnet,()=>{
     if(B){
      const bx=x+157;
      put('circle',{cx:bx,cy:y,r:19,fill:'none',stroke:magnetic,'stroke-width':4});
      if(B>0)put('circle',{cx:bx,cy:y,r:5,fill:magnetic});
      else for(const d of [-1,1])line([[bx-11,y+d*11],[bx+11,y-d*11]],magnetic,4);
     }
     math('\\mathbf B\\ '+(B>0?'\\odot':B<0?'\\otimes':'=0'),815,602,magnetic,26);
    });
    math('\\mathbf E\\ '+(E>0?'\\uparrow':E<0?'\\downarrow':'=0'),mix(273,178,magnet),602,amber,26);
   }
   if(showForce){
    const dir=Math.sign(FE+FB);
    arrow(x,y-dir*22,0,-dir*76,green,9);
    text(dir>0?'Přitažlivá síla':dir<0?'Odpudivá síla':'Nulová síla',mix(655,500,magnet),602,green,24);
   }
  });
 }
 function paintView(s){
  if(s.view<1){
   const h=smooth(1-s.view);
   halo(500,530,600,57,.16*h);
   layer(1-h,()=>mean(s));
   layer(h,()=>lattice(s,.56+.44*h));
  }else if(s.view<2)roll(s,s.view-1);
  else if(s.view<4)pair(s,s.view-2);
  else if(s.view<5){
   const stage=smooth(s.view-4);
   layer(1-stage,()=>pair(s,2));
   layer(stage,()=>contraction(s));
  }else if(s.view<6){
   const stage=smooth(s.view-5);
   layer(1-stage,()=>contraction(s));
   layer(stage,()=>wires(s));
  }else wires(s);
 }
 let previous=null,departing=null;

 function render(s){
  const w=canvas.clientWidth,H=canvas.clientHeight;if(!w||!H)return;
  mobile=w<560;used=gradientIndex=clipIndex=0;
  unit=Math.min(w/1000,H/640);ox=(w-1000*unit)/2;oy=(H-640*unit)/2;
  if(s.k<2||s.view<1){
   if(history.at(-1)?.[2]!==s.rate)history.push([s.t-s.h,s.offset-s.rate*s.h,s.rate]);
   while(history.length>1&&history[1][0]<s.t-5.2)history.shift();
   if(s.k<2)plot(s.t);
  }
  if(s.k===2)plotInduction(s.pulse);
  if(s.jump)departing=previous;
  if(s.fade>=1)departing=null;
  const f=departing?smooth(s.fade):1;
  drawInto(scene,()=>{
   layer(1-f,()=>paintView(departing));
   layer(f,()=>paintView(s));
  });
  previous=s;
  for(let i=used;i<tags.length;i++)tags[i].hidden=true;
  dirty=false;
 }
 // Single finger rotates through the EM18 trackball. Shift or a two-finger
 // gesture translates the view in screen coordinates, independent of orbit.
 const touches=new Map();
 let panX=0,panY=0,lastPoint=null;
 function center(){
  const a=[...touches.values()];
  return [0,1].map(i=>a.reduce((sum,v)=>sum+v[i],0)/a.length);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!canRotate()||e.button!==0)return;
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(e.shiftKey||touches.size>=2){
   e.stopImmediatePropagation();
   canvas.setPointerCapture(e.pointerId);
   lastPoint=center();
  }
 },true);
 canvas.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId)||!lastPoint||!canRotate())return;
  e.stopImmediatePropagation();
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  const p=center(),scale=canvas.getBoundingClientRect().width/canvas.clientWidth*unit;
  panX=Math.max(-260,Math.min(260,panX+(p[0]-lastPoint[0])/scale));
  panY=Math.max(-170,Math.min(170,panY+(p[1]-lastPoint[1])/scale));
  lastPoint=p;
  dirty=true;
 },true);
 function release(e){
  touches.delete(e.pointerId);
  if(lastPoint)lastPoint=touches.size?center():null;
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release,true);
 return {render,get dirty(){return dirty},reset(){wire.reset();panX=panY=0;lastPoint=null;touches.clear();dirty=true}};
};

