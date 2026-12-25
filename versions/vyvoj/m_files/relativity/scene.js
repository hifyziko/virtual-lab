'use strict';
const relCopper=[[0,'#704431'],[.012,'#daa080'],[.05,'#945337'],[.14,'#d88b64'],[.24,'#ffceaa'],[.28,'#fff1d9'],[.32,'#ffdbb6'],[.42,'#ea9c74'],[.56,'#ac6040'],[.72,'#733e2c'],[.83,'#8e5039'],[.94,'#d78653'],[.98,'#ffc99a'],[1,'#763b26']];
function vectorPoints(x,y,dx,dy,width){
 const length=Math.hypot(dx,dy);if(!length)return [];
 const h=Math.min(width*2.9,length*.55),s=Math.min(width/2,h/3),neck=length-h;
 const tip=Math.min(width*1.4,h*.75);
 const u=dx/length,v=dy/length;
 return [[0,-s],[neck,-s],[neck,-tip],[length,0],[neck,tip],[neck,s],[0,s]]
  .map(([a,b])=>[x+a*u-b*v,y+a*v+b*u]);
}
 const wireCopper=[[0,'#663322'],[.04,'#965136'],[.14,'#bd6743'],[.3,'#da8054'],
  [.52,'#ea996d'],[.7,'#e28b5c'],[.86,'#bf6741'],[.96,'#92472d'],[1,'#653223']];
// Each viewport owns its gradients, masks and symbols. Prefix every SVG
// resource so the same charge can be drawn at different scales on one page.
function copperArt(canvas){
 const prefix=canvas.id==='scene'?'rel':canvas.id;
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
 const defs=append(canvas,'defs'),scene=append(canvas,'g');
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
  const i=gradientIndex++,id=prefix+'-grad-'+i;
  const g=gradients[i]??=append(defs,'linearGradient');
  attributes(g,{id,x1,y1,x2,y2,gradientUnits:'userSpaceOnUse'});
  stops(g,palette);
  return 'url(#'+id+')';
 }
 function clipped(rect,paint){
  const i=clipIndex++,id=prefix+'-clip-'+i;
  const box=clips[i]??=append(append(defs,'clipPath',{id}),'rect');
  attributes(box,rect);
  group({'clip-path':'url(#'+id+')'},paint);
 }
 stops(append(defs,'radialGradient',{id:prefix+'-shadow'}),[[0,'#1b2431'],[1,'#1b243100']]);
 function halo(cx,cy,rx,ry,opacity=.19){
  put('ellipse',{cx,cy,rx,ry,fill:'url(#'+prefix+'-shadow)',opacity});
 }
 function arrow(x,y,dx,dy,color,width=7){
  surface(vectorPoints(x,y,dx,dy,width),color);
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
  const symbol=append(defs,'g',{id:prefix+'-'+id,transform:'scale(1.34)'});
  append(symbol,'path',{d:signShape(id==='plus',.165),fill:color,stroke:'#fff8e4',
    'stroke-width':.18,'stroke-linejoin':'round','paint-order':'stroke'});
 }
 const tones={
  electron:['#effbff','#94d5ff','#3282c6','#0c4c92','#082a54','#629cd5'],
  ion:['#fff','#e1dbee','#a497bd','#72608c','#403458','#b1aec5'],
  gauge:['#fff','#c8eee8','#459881','#136659','#0b3534','#7ebfac']
 };
 for(const [kind,colors] of Object.entries(tones)){
  const id=prefix+'-'+kind;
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
  put('use',{href:'#'+prefix+'-'+kind,transform:'translate('+x+' '+y+') scale('+r+')',opacity});
  if(selected){
   for(const [dr,stroke,width] of [[4,'#fff',5],[5,'#aa620d',2.6]]){
    put('circle',{cx:x,cy:y,r:r+dr,stroke,fill:'none','stroke-width':width});
   }
  }
 }
 const copper=relCopper;
 // Fine longitudinal machining lines, also scalable at high magnification.
 const grain=append(defs,'pattern',{id:prefix+'-grain',width:167,height:23,patternUnits:'userSpaceOnUse'});
 for(let i=0;i<34;i++){
  const y=(i+.5)*23/34;
  append(grain,'path',{d:'M'+(i*59%116)+' '+y+'h'+(8+i*41%42),
   stroke:i%2?'#fff5dc':'#532919','stroke-width':.55,opacity:.08});
 }
 const liner=[[0,'#3b2b26'],[.035,'#ae8266'],[.085,'#a4a4a7'],[.26,'#d1d6dc'],[.6,'#edf0ef'],[.92,'#c7c5c0'],[.99,'#fcdbad'],[1,'#6f3a24']];
 // Cut ends of the crystal sample. A true circular cross section, tangent
 function section(y,r,cut=392){
  const left=500-cut,right=500+cut;
  const skin={x:Math.min(-320,480-cut*1.12),y:y-r,width:Math.max(1640,2.24*cut+40),height:r*2};
  put('rect',{x:Math.min(-320,480-cut*1.12),y:y+r,width:Math.max(1640,2.24*cut+40),height:18,
   fill:grad(0,y+r,0,y+r+18,[[0,'#1b24312b'],[1,'#1b243100']])});
  put('rect',{...skin,fill:grad(0,y-r,0,y+r,copper)});
  put('rect',{...skin,fill:'url(#'+prefix+'-grain)'});
  const depth=r*.76,a=depth*.25;
  const slot={x:left,y:y-depth,width:2*cut,height:2*depth,rx:depth*.31};
  put('rect',{...slot,fill:grad(0,y-depth,0,y+depth,liner)});
  put('rect',{...slot,stroke:'#7d452f','stroke-width':1.5,
   fill:grad(left,0,right,0,[[0,'#2c1309ab'],[a/(2*cut),'#80553144'],[a/cut,'#80553100'],[1-a/cut,'#80553100'],[1-a/(2*cut),'#80553144'],[1,'#2c1309ab']])});
  line([[left,y],[right,y]],'#57667144',1);
 }
 return {defs,scene,liner,copper,attributes,append,put,drawInto,group,layer,path,line,surface,
  stops,grad,clipped,halo,arrow,bead,section,begin(){gradientIndex=clipIndex=0}};
}


function makeExperiment(svg,math){
 const {defs,scene,append,put,group,drawInto,arrow,line,grad,stops,begin,bead,layer}=copperArt(svg);
 const ion='#66537e',electron='#135494',green='#00725e',amber='#b57825',mag='#356ac3',red='#b64933',ink='#1c3645';
 const resources=[['e','#4399de','#0d5f9e'],['i','#a294d0','#604786']];
 for(const [id,mid,dark] of resources){
  const g=append(defs,'radialGradient',{id:'orb-'+id,cx:'.38',cy:'.27',r:'.77'});
  for(const [offset,color,opacity] of [[0,'white',.98],[.14,'#ffffff',.62],[.45,mid,.23],[.78,mid,.47],[.94,dark,.55],[1,mid,.15]])
   append(g,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
 }
 const copper=[[0,'#79472c'],[.12,'#ffdea9'],[.28,'#ce8662'],[.5,'#8a492c'],[.76,'#e29868'],[.91,'#ffdaa0'],[1,'#763e28']];
 const tracks=[[1.78,'#824628'],[1.74,'#c87d55'],[1.68,'#f3bb84'],[1.63,'#fed5a4'],[1.57,'#ad6846'],[1.51,'#854b32'],[1.44,'#cf9874'],[1.39,'#826554'],[1.35,'#d9d3c8'],[1.27,'#f7f3e8']];
 const cache=new Map();
 let W,H,font;
 function caption(x,y,s,color=ink,scale=1){
  const tag=put('foreignObject',{x:x-110,y:y-19,width:220,height:38,'pointer-events':'none'});
  if(!cache.has(s)){if(cache.size>240)cache.clear();cache.set(s,math(s))}
  if(tag.value!==s){
   tag.innerHTML='<div xmlns="http://www.w3.org/1999/xhtml" class="math">'+cache.get(s)+'</div>';tag.value=s;
  }
  tag.firstChild.style.cssText='color:'+color+';font-size:'+font*scale+'px';
 }
 function orb(x,y,r,ratio,kind,angle=0,pointOnly=false){
  const c=kind==='e'?electron:ion;
  group({transform:'translate('+x+' '+y+') rotate('+(angle*180/Math.PI)+')','data-row':kind},()=>{
   put('ellipse',{rx:r*ratio,ry:r,fill:'url(#orb-'+kind+')',stroke:c,'stroke-opacity':.64,'stroke-width':Math.min(1.6,.044*r)});
   const a=Math.max(2.4,Math.min(11,r*.30));
   put('circle',{r:a+.7,fill:'white',opacity:.9});
   put('circle',{r:a,fill:c,'data-center':''});
   if(!pointOnly&&a>3){
    put('path',{transform:'rotate('+(-angle*180/Math.PI)+')',d:'M'+(-a*.57)+' 0H'+a*.57+(kind==='i'?'M0 '+(-a*.57)+'V'+a*.57:''),stroke:'white','stroke-width':a*.24,'stroke-linecap':'round'});
   }
  });
 }
 function dimension(x,x2,y,lineY,text,color){
  const h=Math.sign(lineY-y),a=Math.min(6,(x2-x)/6),gap=font*.95;
  for(const xx of [x,x2])line([[xx,y],[xx,lineY+6*h]],color,1,{'stroke-dasharray':'3 3',opacity:.7});
  line([[x,lineY],[x2,lineY]],color,1.6);
  for(const [xx,sg] of [[x,1],[x2,-1]])put('path',{d:'M'+xx+' '+lineY+'l'+sg*a+' -4v8Z',fill:color});
  caption((x+x2)/2,lineY+h*gap,text,color);
 }
 const num=x=>String(+x.toPrecision(3)).replace('.','{,}');
 function row1(m,phase){
  const d=Math.min(W/(W<600?3.9:6.7),H*.53),r=.3*d,y=H*.49,f=phase-Math.floor(phase+.5);
  for(let j=-Math.ceil(W/(2*d))-1;j<=Math.ceil(W/(2*d))+1;j++)orb(W/2+(j+f)*d,y,r,m.bodyE,'e',0,true);
  const x=W/2+f*d;
  dimension(x-r*m.bodyE,x+r*m.bodyE,y,y-r-30,num(.6*m.bodyE)+'\\,\\mathrm m',electron);
  dimension(x,x+d,y,y+r+30,'1\\,\\mathrm m',green);
  if(m.u){
   const yy=y-r-3,xx=W/2-d*1.5;
   arrow(xx,yy,d*m.u,0,green,5);caption(xx+d*m.u/2,yy-16,'v',green);
  }
 }
 function paintWire(m,step,t,phaseI,phaseE,k,previous){
  const close=step===3?ease(t):step===2?0:1, bend=(1-span(close,.48,1))**2;
  const windowSize=wireWindow(W,H);
  const R=Math.min(H*.329,W*.33),pitch=mix(tau*R/count,windowSize.pitch,span(close,0,.65));
  const center=H*.5;
  let top=step>=7?H*.215:center;
  if(step===7&&previous===6)top=mix(center,top,k);
  const y0=mix(center-R,top,span(close,0,.62)),cx=W/2;
  const xy=(j,a)=>{const [x,y,theta]=arcPoint(j,bend,pitch,a*pitch);return [cx+x,y0+y,theta]};
  let trace='';
  if(bend){
   const rr=pitch*count/(tau*bend);
   if(rr<Math.max(W,H)*4){
    trace='M'+cx+' '+y0+'a'+rr+' '+rr+' 0 1 1 0 '+(2*rr)+'a'+rr+' '+rr+' 0 1 1 0 '+(-2*rr);
   }else{
    const half=W*.5+pitch,dy=half*half/(rr+Math.sqrt(rr*rr-half*half));
    trace='M'+(cx-half)+' '+(y0+dy)+'A'+rr+' '+rr+' 0 0 1 '+(cx+half)+' '+(y0+dy);
   }
   for(const [size,color] of tracks)put('path',{d:trace,fill:'none',stroke:color,'stroke-width':pitch*size});
  }else{
   const half=.89*pitch;
   put('rect',{x:0,y:y0-half,width:W,height:2*half,fill:grad(0,y0-half,0,y0+half,copper)});
   put('rect',{x:0,y:y0-half,width:W,height:2*half,fill:'url(#scene-grain)'});
   put('rect',{x:0,y:y0-.68*pitch,width:W,height:pitch*1.36,fill:'#f7f3e8',stroke:'#927056','stroke-width':1.4});
  }
  put('path',{d:bend?trace:'M0 '+y0+'H'+W,stroke:'#6f8185','stroke-dasharray':'4 6','stroke-width':1,opacity:.38,fill:'none'});
  function particles(positive){
   const alpha=positive?(step===4?0:1):(step===5?0:1);
   const from=positive?(previous===4?0:1):(previous===5?0:1);
   const resetFrame=(step===5&&previous===4)||(step===6&&previous===5);
   const outgoing=resetFrame&&k<.5;
   const opacity=resetFrame?(outgoing?from*(1-span(k,0,.5)):alpha*span(k,.5,1)):previous>=3&&step>=4?mix(from,alpha,k):alpha;
   if(opacity===0)return;
   const phase=positive?phaseI:phaseE;
   const state=outgoing?experiment(previous,1,{}):m;
   const f=phase-Math.floor(phase+.5),space=positive?state.di:state.de,body=positive?state.bodyI:state.bodyE;
   const band=positive?-.33:.33,sign=positive?-1:1,color=positive?ion:electron;
   const n=bend?Math.min(Math.ceil(count/2/bend)+1,Math.ceil((W+H)*2/(pitch*space))+2):0;
   const [first,end]=bend?[-n,n]:rowBounds(windowSize.length,space,f);
   layer(opacity,()=>{
    for(let i=first;i<end;i++){
     if(bend&&Math.abs(i+f)>=count/(2*bend)&&i+f!==-count/(2*bend))continue;
     const [x,y,theta]=xy((i+f)*space,band);
     if(x< -pitch||x>W+pitch||y>H+pitch)continue;
     orb(x,y,pitch*.26,body,positive?'i':'e',theta);
    }
    if(!bend&&step<7){
     const x=cx+f*pitch*space;
     dimension(x,x+pitch*space,y0+band*pitch,y0+sign*(pitch*.94+15),num(space)+'\\,\\mathrm m',color);
     const v=positive?-state.w:state.speed;
     if(Math.abs(v)>.001){
      const x0=cx-1.6*pitch,y=y0+sign*(pitch*.94+15);
      arrow(x0,y,pitch*v,0,color,5);
     }
    }
   });
  }
  particles(true);particles(false);
  if(step===2){
   caption(cx,center-font*.72,'N_+=N_-='+count,ink,W<500?.87:1.04);
   caption(cx,center+font*.85,'\\Delta\\varphi=22{,}5^\\circ',green);
   if(m.u>0){
    arrow(cx-R*.42,y0-pitch*1.15,R*.84*m.u/.6,0,electron,4);
   }
  }
  if(step===3&&close<.7){
   layer(1-span(close,.05,.7),()=>{
    const [x,y]=xy(.96,0);
    put('rect',{x:2*cx-x,y:y0-pitch,width:2*(x-cx),height:2.1*pitch,rx:9,stroke:green,'stroke-width':2.4,fill:'none','stroke-dasharray':'7 4'});
   });
  }
  return y0;
 }

 function forces(m,y0,step,probeX){
  const small=W<550, s=wireWindow(W,H).pitch;
  const x=W/2+probeX*Math.min(s,W*.134),y=y0+H*(.325+.065*m.r/(m.metal?.01:1));
  const size=Math.max(9,Math.min(17,H*.034));
  const m0=experiment(7,0,{});
  const ref=m.metal?experiment(9,0,{metal:true,probe:.8,current:-.8,observer:.8,radius:2}):m0;
  // A common linear force scale for all three arrows. Allow extra room
  // for strong opposing contributions in the independent experiment.
  const norm=Math.max(Math.abs(ref.FE),Math.abs(m.total),Math.abs(m.FE),Math.abs(m.FB));
  const Enorm=Math.max(Math.abs(ref.E),Math.abs(m.E));
  const arm=Math.min(H*.14,W*.17),gap=Math.min(W*.135,132);
  const center=Math.max(2.03*gap,Math.min(W-2.03*gap,x));
  const slots=step===7?[-.82,.82]:[-1.53,-.57,.57,1.53];
  const vectors=[['E',m.E/Enorm,amber,'\\mathbf E'],['FE',m.FE/norm,red,'\\mathbf F_{\\mathrm e}'],
   ['FB',m.FB/norm,mag,'\\mathbf F_{\\mathrm m}'],['F',m.total/norm,green,'\\mathbf F']];
  line([[center+slots[0]*gap,y],[center+slots.at(-1)*gap,y]],'#819092',1,{'stroke-dasharray':'3 5'});
  bead(x,y,size,'electron',true);
  for(let i=0;i<slots.length;i++){
   const [id,v,c,name]=vectors[i],xx=center+slots[i]*gap,dy=-v*arm;
   group({'data-vector':id,'data-dy':dy},()=>{
    if(Math.abs(dy)>.02)arrow(xx,y,0,dy,c,Math.min(8,gap*.14));
    put('circle',{cx:xx,cy:y,r:2.7,fill:c});
    caption(xx,y+(dy>0?1:-1)*Math.max(font*1.45,Math.abs(dy)+font),name+(v===0?'=0':''),c,small?.86:1);
   });
  }
  if(m.probeSpeed){
   const dx=Math.min(W*.14,125)*m.probeSpeed/m.unit;
   const yy=y+size+10;
   arrow(x,yy,dx,0,electron,4);caption(x,yy+font,'v^{\\prime}',electron,.88);
  }
  if(step>=8&&m.B){
   const xx=W*.066,yy=y0+H*.26;
   put('circle',{cx:xx,cy:yy,r:font*.59,stroke:mag,'stroke-width':1.9,fill:'none'});
   if(m.B>0)put('circle',{cx:xx,cy:yy,r:font*.17,fill:mag});
   else for(const i of [-1,1])line([[xx-font*.4,yy-i*font*.4],[xx+font*.4,yy+i*font*.4]],mag,1.7);
   caption(xx+font*1.38,yy,'\\mathbf B',mag);
  }
 }
 return {draw({step,t,m,ei,ii,probeX,prior,fraction}){
  W=svg.clientWidth;H=svg.clientHeight;
  if(W<10||H<30)return;
  font=Math.max(14,Math.min(23,W*.0175));
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.style.cursor=step===9?'ns-resize':'ew-resize';
  begin();drawInto(scene,()=>{
   if(step===1)row1(m,ei);
   else{
    const y=paintWire(m,step,t,ii,ei,fraction,prior);
    if(step>=7)layer(prior===6?fraction:1,()=>forces(m,y,step,probeX));
   }
  });
 }};
}

