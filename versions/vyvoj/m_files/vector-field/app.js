(()=>{
'use strict';
const $=id=>document.getElementById(id),{field,local,sample}=VectorLab;
const pi=Math.PI,tau=2*pi,blue='#21639c',green='#008269',orange='#bf5413',ink='#153e54',violet='#764294';
const names=['Vektorové čáry','Tok plochou','Cirkulace','Divergence','Rotace'];
const fields=['Homogenní','Zdroj','Vír','Sedlo','Proměnné pole','Nabitý válec','Vodič'];
const questions=['Kde je pole nejsilnější?','Kdy je tok největší?','Kolik proudu křivka obepíná?','Kde má pole zřídla?','Kde se kolo roztočí?'];
const mathCache=new Map();
function math(tex){
 if(!mathCache.has(tex)){
  if(mathCache.size>=500)mathCache.clear();
  mathCache.set(tex,katex.renderToString(tex,{throwOnError:true}));
 }
 return mathCache.get(tex);
}
const fmt=n=>(Math.abs(n)<.005?0:n).toFixed(2).replace('.', '{,}').replace('-0{,}00','0{,}00');
const backdrop=$('background').getContext('2d');
const amber='#ac560a',magnetic='#1b5baf';
const symbol=()=>s.mode===5?'D':s.mode===6?'H':s.tab===1&&s.mode===0?'B':'A';
const tone=()=>s.mode===5?amber:s.mode===6?magnetic:blue;
const stage=$('stage'),base=$('map').getContext('2d'),ctx=$('motion').getContext('2d');
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
let s={},W,H,K,cx,cy,spin=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag,frame,last=0;
const xy=(x,y)=>[cx+x*K,cy-y*K];
const world=(x,y)=>[(x-cx)/K,(cy-y)/K];
function button(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;$(parent).append(b);return b;
}
function active(id,i){[...$(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function stroke(c,points,color,w=1){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function circle(c,x,y,r,fill,line,width=1){
 c.beginPath();c.arc(x,y,r,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function arrow(c,x,y,dx,dy,color,width=2){
 const len=Math.hypot(dx,dy);if(len<1)return;
 const head=Math.min(len*.6,width*4.2),b=Math.min(head*.48,width*2.15),a=Math.min(width/2,b*.55);
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.beginPath();
 for(const [u,v] of [[0,-a],[len-head,-a],[len-head,-b],[len,0],[len-head,b],[len-head,a],[0,a]])c.lineTo(u,v);
 c.closePath();c.fillStyle=color;c.fill();c.restore();
}
function label(tex,x,y,color=ink){
 const el=document.createElement('div');el.innerHTML=math(tex);el.style.color=color;
 el.style.left=clamp(x,28,W-28)+'px';el.style.top=clamp(y,23,H-23)+'px';$('labels').append(el);
}
function row(title,value,color=ink){
 const el=document.createElement('div');el.innerHTML='<span>'+title+'</span><strong style="color:'+color+'">'+math(value)+'</strong>';$('meter').append(el);
}
function flow(c){
 const m=s.mode,M=Math.hypot(W,H)/K,tone='#89b9c9';
 const curve=(a,b,f)=>stroke(c,Array.from({length:161},(_,i)=>xy(...f(a+(b-a)*i/160))),tone,1.35);
 if(!s.g)return;
 if(m===1)for(let i=0;i<16;i++)curve(0,M,t=>[t*Math.cos(tau*i/16),t*Math.sin(tau*i/16)]);
 if(m===2)for(let r=.5;r<M;r+=.5)circle(c,cx,cy,r*K,null,tone,1.35);
 if(m===3){
  for(const d of [-1,1])for(const e of [-1,1])for(const h of [.16,.5,1,1.8,3,4.6,6.6,9,12]){
   if(h<M*M)curve(Math.log(h/M),Math.log(M),u=>[d*Math.exp(u),e*h*Math.exp(-u)]);
  }
  stroke(c,[[0,cy],[W,cy]],tone);stroke(c,[[cx,0],[cx,H]],tone);
 }
 if(m===0||m===4)for(let j=-Math.ceil(M*2);j<=Math.ceil(M*2);j++)
  curve(-M,M,x=>[x,j*.5+(m===4?x-Math.sqrt(2.6)*Math.atan(x/Math.sqrt(2.6)):0)]);
}
function gradient(c,stops){
 const paint=c.createLinearGradient(cx-K,cy-K,cx+K,cy+K);
 stops.forEach((v,i)=>paint.addColorStop(i/(stops.length-1),v));
 return paint;
}
function cylinder(c,electric){
 const edge=gradient(c,electric?['#734925','#ffcd70','#fff6cd','#c67724','#9f5a21']:
  ['#7e3821','#ffbc78','#a3471e','#fff0ba','#833317']);
 const core=gradient(c,electric?['#ffc563','#fff3c4','#ffdc80']:
  ['#a9532e','#ffd5a1','#dd844d','#ffbf86','#a64d28']);
 c.save();
 c.shadowColor='#43230c46';c.shadowBlur=14;c.shadowOffsetY=5;
 circle(c,cx,cy,K,edge,'#854322',1.4);
 c.restore();
 circle(c,cx,cy,K-5,core,'#ffffffaa',1.6);
 // Repeated signs denote a uniform volume charge or axial current density.
 if(!s.g)return;
 const count=W<550?8:12;
 const radius=K*(W<550?.10:.076);
 for(const [distance,n] of [[.33,count/2],[.826,count]]){
 for(let i=0;i<n;i++){
  const angle=tau*i/n;
  const x=cx+distance*K*Math.cos(angle),y=cy+distance*K*Math.sin(angle);
  const col=electric?'#954008':'#562a19';
  circle(c,x,y,radius,electric?'#fff5cd':'#fff2d6',col,1.3);
  const a=radius*.58,w=Math.max(1.6,radius*.24);
  if(electric){
   stroke(c,[[x-a,y],[x+a,y]],col,w);
   if(s.g>0)stroke(c,[[x,y-a],[x,y+a]],col,w);
  }else if(s.g>0)circle(c,x,y,radius*.4,col);
  else for(const sign of [-1,1])stroke(c,[[x-a,y-sign*a],[x+a,y+sign*a]],col,w);
 }
 }
}
function cylindricalMap(c){
 const electric=s.mode===5;
 const limit=Math.hypot(cx,cy)/K;
 const small=W<550,count=small?16:24;
 const glow=c.createRadialGradient(cx,cy,0,cx,cy,K*4.6);
 glow.addColorStop(0,'#fff');
 glow.addColorStop(.22,electric?'#ffe5ae':'#c3e3ff');
 glow.addColorStop(.6,electric?'#fff6df':'#eaf6ff');
 glow.addColorStop(1,electric?'#fffcf6':'#f8fbff');
 if(s.g){c.fillStyle=glow;c.fillRect(0,0,W,H)}
 cylinder(c,electric);
 if(!s.g)return;
 const line=electric?'#c27726a8':'#3e81c8a6';
 const radial=(r,a)=>[cx+r*K*Math.cos(a),cy-r*K*Math.sin(a)];
 function vector(r,a){
  if(!$('arrows').checked)return;
  const direction=a+(electric?0:pi/2);
  const length=Math.sign(s.g)*Math.min(K*(r<1?.29:.48),54)*Math.tanh(1.55*Math.abs(s.g)*Math.min(r,1/r));
  const [x,y]=radial(r,a),dx=length*Math.cos(direction),dy=-length*Math.sin(direction);
  const width=small?2.45:3.1;
  arrow(c,x-dx/2,y-dy/2,dx,dy,tone(),width);
 }
 if(electric){
  for(let i=0;i<count;i++){
   const a=tau*(i+.5)/count;
   if($('lines').checked)stroke(c,[radial(.23,a),radial(limit,a)],line,1.55);
   for(let r=1.26;r<limit;r+=.94)vector(r,a);
   if(i%4===0)vector(.57,a);
  }
 }else{
  for(const r of rings()){
   if($('lines').checked)circle(c,cx,cy,r*K,null,line,1.65);
   const count=Math.max(4,Math.round(tau*r/(small?1.55:1.28)));
   for(let i=0;i<count;i++)vector(r,tau*(i+.25)/count+r*.7);
  }
 }
}
function rings(){
 const values=[.58,1.2,1.98,2.48,3.06,3.76,4.58,5.5];
 return values.filter(r=>r<Math.hypot(cx,cy)/K);
}
let backgroundKey='';
function drawMap(){
 const c=backdrop;
 const key=[W,H,c.canvas.width,s.mode,s.g,$('lines').checked,$('arrows').checked].join('|');
 if(key===backgroundKey)return;
 backgroundKey=key;
 c.clearRect(0,0,W,H);
 if(s.mode>=5){cylindricalMap(c);return}
 const wash=c.createLinearGradient(0,0,0,H);
 wash.addColorStop(0,'#f9fcff');wash.addColorStop(.5,'#e1f3f8');wash.addColorStop(1,'#f9fcff');
 c.fillStyle=wash;c.fillRect(0,0,W,H);
 const step=W<550?1:.5,space=K*step;
 for(let x=cx%space;x<W;x+=space)stroke(c,[[x,0],[x,H]],'#dce9ec');
 for(let y=cy%space;y<H;y+=space)stroke(c,[[0,y],[W,y]],'#dce9ec');
 stroke(c,[[0,cy],[W,cy]],'#99b4be',1.3);stroke(c,[[cx,0],[cx,H]],'#99b4be',1.3);
 arrow(c,W-28,cy,22,0,ink);arrow(c,cx,26,0,-22,ink);
 if($('lines').checked)flow(c);
 if($('arrows').checked)for(let i=-Math.floor(cx/space);i<=cx/space;i++)for(let j=-Math.floor(cy/space);j<=cy/space;j++){
  const [x,y]=xy(i*step,j*step),[u,v]=field(s.mode,i*step,j*step,s.g),len=Math.hypot(u,v);
  if(!len)continue;
  const mag=.79*space*Math.tanh(len/2)/len;
  arrow(c,x-u*mag/2,y+v*mag/2,u*mag,-v*mag,blue,W<550?1.7:2.1);
 }
}
function normalize(){
 const margin=s.tab===0?.24:s.r;
 s.x=clamp(s.x,-cx/K+margin+.13,cx/K-margin-.13);
 s.y=clamp(s.y,-(H-cy)/K+margin+.16,(cy-58)/K-margin-.18);
}
function profile(){
 const panel=$('profile');
 panel.hidden=s.tab!==0||s.mode<5;
 if(panel.hidden)return;
 const r=Math.hypot(s.x,s.y),g=Math.abs(s.g);
 const max=Math.max(3,Math.ceil(Math.hypot(cx,cy)/K));
 const x=v=>18+238*v/max,y=v=>92-50*v;
 const points=Array.from({length:121},(_,i)=>{
  const d=1+i*(max-1)/120;
  return x(d)+','+y(g/d);
 });
 const curve='M18,92 L'+points.join(' ');
 const color=tone();
 panel.innerHTML='<svg viewBox="0 0 280 116" aria-hidden="true">'+
  '<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".36"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>'+
  '<path d="'+curve+' V92 Z" fill="url(#fade)"/>'+
  '<path d="M18 10V92H263" stroke="#7999a9" fill="none"/>'+
  '<path d="M'+x(1)+' 10V92" stroke="#718a98" stroke-dasharray="4 4"/>'+
  '<path d="'+curve+'" stroke="'+color+'" stroke-width="3" fill="none"/>'+
  '<circle cx="'+x(r)+'" cy="'+y(g*Math.min(r,1/r))+'" r="5.8" fill="'+violet+'" stroke="white" stroke-width="2"/></svg>'+
  '<span style="left:12%;top:10%">'+math(symbol())+'</span>'+
  '<span style="left:'+100*x(1)/280+'%;top:89%">'+math('a')+'</span>'+
  '<span style="left:94%;top:89%">'+math('r')+'</span>';
}
function reading(value){
 return value===null?'\\text{na rozhraní}':fmt(value);
}
function paint(){
 if(!W||!H||!K)return;
 normalize();drawMap();base.clearRect(0,0,W,H);
 const {mode:m,tab:t,x,y,r,g,angle}=s,[px,py]=xy(x,y),[u,v]=field(m,x,y,g);
 const c=base,R=K*r,[div,curl]=local(m,x,g,y);
 const small=W<550;
 $('probe').style.left=px+'px';$('probe').style.top=py+'px';
 $('labels').replaceChildren();$('meter').replaceChildren();
 if(m<5){label('x',W-22,cy+21);label('y',cx+22,65)}
 row('Sonda '+math('P'),'('+fmt(x)+';\\,'+fmt(y)+')');
 profile();
 const vector='\\mathbf '+symbol();
 const fieldName=m===5?'Elektrické pole':m===6?'Magnetické pole':'Pole';
 const keys=[[tone(),fieldName+' '+math(vector)],[green,t===1?'Po normále':t===3?'Ven':'Po směru'],[orange,t===1?'Proti normále':t===3?'Dovnitř':'Proti směru']];
 if(t===0){
  keys.splice(1,2,[violet,'Sonda '+math('P')]);
  const l=Math.hypot(u,v);
  const reachX=u>0?W-px-5:px-5,reachY=v>0?py-5:H-py-5;
  const scale=Math.min(K*1.14,Math.min(W,H)*.32/(l||1),reachX/(Math.abs(u)||1e-8),reachY/(Math.abs(v)||1e-8));
  if(m>=5){
   c.save();c.setLineDash([6,5]);
   stroke(c,[[cx,cy],[px,py]],ink,1.8);
   c.restore();
   if(Math.hypot(x,y)>1.1)label('r',(px+cx)/2,(py+cy)/2+13);
  }
  c.save();c.setLineDash([5,4]);stroke(c,[[px,py],[px+scale*u,py],[px+scale*u,py-scale*v]],violet,2);c.restore();
  arrow(c,px,py,scale*u,-scale*v,'#ffffff',7);arrow(c,px,py,scale*u,-scale*v,violet,5);
  row('Složka '+math(symbol()+'_x'),fmt(u));
  row('Složka '+math(symbol()+'_y'),fmt(v));
  row('Velikost '+math('|'+vector+'|'),fmt(l),violet);
 }else{
  const {segments,positive,negative,sum}=sample(s);
  const gate=t===1;
  if(gate){
   const a=Math.sin(angle)*R,b=Math.cos(angle)*R;
   if(m===0&&g){
    const color=g*b>0?green:orange;
    const wash=c.createLinearGradient(0,0,W,0);
    wash.addColorStop(0,color+'05');wash.addColorStop(.5,color+'31');wash.addColorStop(1,color+'05');
    c.fillStyle=wash;c.fillRect(0,py-b,W,2*b);
    c.save();c.setLineDash([6,5]);
    for(const side of [-1,1])stroke(c,[[0,py+b*side],[W,py+b*side]],color,1.8);
    c.restore();
   }
   stroke(c,[[px-a,py-b],[px+a,py+b]],'#fff',13);
   stroke(c,[[px-a,py-b],[px+a,py+b]],ink,8);
   const dx=Math.cos(angle)*Math.min(85,K),dy=-Math.sin(angle)*Math.min(85,K);
   arrow(c,px,py,dx,dy,ink,4);label('\\mathbf n',px+dx*1.23,py+dy*1.23);
  }else{
   circle(c,px,py,R,'#ffffff1c','#fffffff0',10);
   if((m===6&&t===2)||(m===5&&t===3)){
    if(Math.hypot(x,y)<r+1&&Math.hypot(x,y)+1>r&&s.g){
     c.save();c.clip();circle(c,cx,cy,K,'#0082692b');c.restore();
    }
   }
   circle(c,px,py,R,null,ink,2.5);
   if(t!==3){
    arrow(c,px+13,py-R-12,-26,0,ink,3);
    label('C',px+31,py-R-14);
   }
  }
  // Paint whole spans of equal sign. The sampling density is independent
  // of the number of arrows, including while the contour is dragged.
  const color=q=>Math.abs(q)<1e-6?'#809bac':q>0?green:orange;
  const n=segments.length;
  for(let start=0;start<n;){
   const col=color(segments[start].q);
   let end=start+1;
   while(end<n&&color(segments[end].q)===col)end++;
   if(gate){
    const point=i=>[px-R*Math.sin(angle)*(2*i/n-1),py-R*Math.cos(angle)*(2*i/n-1)];
    stroke(c,[point(start),point(end)],col,4);
   }else{
    c.beginPath();c.arc(px,py,R,-tau*end/n,-tau*start/n);
    c.strokeStyle=col;c.lineWidth=t===3?4.5:3.2;c.stroke();
   }
   start=end;
  }
  const step=n/(R<45?4:R<83?6:gate?10:12);
  for(let i=Math.floor(step/2);i<n;i+=step){
   const p=segments[i];
   const [X,Y]=xy(p.X,p.Y),col=color(p.q);
   const length=Math.tanh(1.65*p.q)*Math.min(gate?55:48,R*(gate?.63:.45));
   const width=gate||t===3?(small?2.8:3.7):(small?3.7:4.7);
   const startX=X-p.nx*length*.5,startY=Y+p.ny*length*.5;
   if(gate||t===3)arrow(c,startX,startY,p.nx*length,-p.ny*length,'#fff',width+2.7);
   arrow(c,startX,startY,p.nx*length,-p.ny*length,col,width);
  }
  if(gate){
   for(const side of [-1,1]){
    circle(c,px+side*R*Math.sin(angle),py+side*R*Math.cos(angle),7,'white',ink,3);
   }
  }
  if(t===4){
   keys.push([violet,'Kolo']);
   row('Oběh po kružnici',fmt(sum));row('Otáčení kola',curl===null?reading(null):Math.abs(curl)<1e-6?'0':curl>0?'\\circlearrowleft':'\\circlearrowright',violet);
   row('Rotace '+math('(\\operatorname{rot}'+vector+')_z'),reading(curl),violet);
  }else{
   row(keys[1][1],fmt(positive),green);row(keys[2][1],fmt(negative),orange);
   row(t===2?'Cirkulace':m===5?'Tok '+math('\\Psi'):symbol()==='B'?'Tok '+math('\\Phi'):'Výsledný tok',fmt(sum));
   if((t===2&&m===6)||(t===3&&m===5)){
    const fraction=g?Math.min(1,Math.abs(sum/g)/tau):0;
    row(t===2?'Podíl proudu':'Podíl náboje',g?fmt(fraction*100)+'\\,\\%':'\\text{bez zdroje}',violet);
    const bar=document.createElement('progress');
    bar.setAttribute('aria-label',t===2?'Podíl proudu':'Podíl náboje');
    bar.value=fraction;
    $('meter').append(bar);
   }
   if(t===3)row('Divergence '+math('\\operatorname{div}'+vector),reading(div),violet);
  }
 }
 $('badge').innerHTML=keys.map(([col,title])=>'<b style="color:'+col+'">'+title+'</b>').join('');
 label('P',px+(t===0&&u>0?-18:18),py+(t===0&&v>0?20:-(t===4?Math.min(.55*R,55)+12:20)),violet);
 circle(c,px,py,8,ink,'white',2);circle(c,px,py,2.7,'white');
 $('question').textContent=t===2&&m!==6?'Kde pole míří po směru oběhu?':questions[t];
 $('strength').textContent=m===5?'Náboj na délku':m===6?'Proud':'Měřítko pole';
 $('gainOut').innerHTML=math(fmt(m>=5?tau*g:Math.abs(g)));
 $('angleOut').innerHTML=math(Math.round(angle*180/pi)+'^\\circ');
 $('sizeOut').innerHTML=math(fmt(t===1?2*r:r));
 $('fields').children[1].textContent=s.direction<0?'Propad':'Zdroj';
 active('fields',m);$('reverse').setAttribute('aria-pressed',s.direction<0);
 renderMotion();
}
let dots=[],tracer=[],tracing=false;
function newDot(i){
 if(s.mode===6){
  const radii=rings().slice(1),r=radii[i%radii.length],a=Math.random()*tau;
  return [r*Math.cos(a),r*Math.sin(a)];
 }
 if(s.mode===5){
  const count=W<550?16:24,a=tau*(i%count+.5)/count;
  const r=.28+Math.random()*Math.hypot(cx,cy)/K;
  return [r*Math.cos(a),r*Math.sin(a)];
 }
 return world(Math.random()*W,Math.random()*H);
}
function seed(){
 dots=Array.from({length:Math.round(W*H/(s.mode>=5?6200:3600))},(_,i)=>newDot(i));
 tracer=[];tracing=false;
}
function advance(p,dt){
 if(s.mode===6||s.mode===2){
  const [x,y]=p;
  const delta=dt*s.g/(s.mode===6?Math.max(1,x*x+y*y):1);
  return [x*Math.cos(delta)-y*Math.sin(delta),y*Math.cos(delta)+x*Math.sin(delta)];
 }
 const [x,y]=p,[a,b]=field(s.mode,x,y,s.g),[u,v]=field(s.mode,x+a*dt/2,y+b*dt/2,s.g);
 return [x+dt*u,y+dt*v];
}
function renderMotion(){
 if(!W)return;
 const [x,y]=xy(s.x,s.y),R=K*s.r,c=ctx;
 c.clearRect(0,0,W,H);
 if(s.g)for(const p of dots){
  const [a,b]=xy(...p);
  if(s.tab===4&&Math.hypot(a-x,b-y)<Math.min(.55*R,55))continue;
  if(s.mode>=5){
   if(Math.hypot(...p)<.94)continue;
   const [u,v]=field(s.mode,...p,s.g);
   const length=Math.min(14,K*.15);
   stroke(c,[[a-u*length,b+v*length],[a,b]],tone()+'50',2.4);
  }
  circle(c,a,b,W<550?1.9:2.45,tone()+'bd');
 }
 if(tracer.length){
  const path=tracer.map(p=>xy(...p));
  stroke(c,path,'#fff',6);stroke(c,path,violet,3);circle(c,...path.at(-1),6,violet,'white',2);
 }
 if(s.tab===4){
  const radius=Math.min(.55*R,55);c.save();c.translate(x,y);c.rotate(-spin);
  circle(c,0,0,radius,'#ffffffcd','#fff',6);
  circle(c,0,0,radius,null,'#637788',2);
  const blade=c.createLinearGradient(0,-radius*.2,0,radius*.2);
  blade.addColorStop(0,'#432863');blade.addColorStop(.52,'#ae88dc');blade.addColorStop(1,'#582575');
  for(let i=0;i<6;i++){
   c.rotate(pi/3);c.fillStyle=i===0?'#d67921':blade;c.strokeStyle='#fff';c.lineWidth=1.5;
   c.beginPath();c.moveTo(0,0);c.lineTo(.9*radius,-.2*radius);c.quadraticCurveTo(1.12*radius,0,.9*radius,.2*radius);c.closePath();c.fill();c.stroke();
  }
  circle(c,0,0,Math.min(9,radius*.3),ink,'white',2);circle(c,0,0,Math.min(4,radius*.15),'#cce2ea');c.restore();
 }
}
function tick(now){
 const dt=Math.min(.045,(now-last)/1000);last=now;
 if(run&&!$('explanation').open&&W&&!document.hidden){
  spin+=(local(s.mode,s.x,s.g,s.y)[1]??0)*dt/2;
  if(s.g){
   for(let i=0;i<dots.length;i++){
    let p=advance(dots[i],dt*.52);
    const [x,y]=xy(...p);
    if(x<0||y<0||x>W||y>H||Math.random()<dt*.34)p=newDot(i);
    dots[i]=p;
   }
   if(tracing){
    const p=advance(tracer.at(-1),dt*.65),[x,y]=xy(...p);
    if(x<0||y<0||x>W||y>H||tracer.length>1000)tracing=false;
    else tracer.push(p);
   }
  }
  renderMotion();
 }
 frame=requestAnimationFrame(tick);
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
 const d=Math.min(3,Math.max(1,devicePixelRatio*stage.getBoundingClientRect().width/W));
 for(const c of [backdrop,base,ctx]){
  c.canvas.width=Math.round(W*d);c.canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);
 }
 backgroundKey='';
 K=Math.min(W/6.4,(H-64)/5.8);cx=W/2;cy=H/2+22;seed();paint();
}
function resetTrace(){tracer=[];tracing=false;spin=0;paint()}
function changeMode(m){s.mode=m;seed();resetTrace()}
function play(b){run=b;$('play').textContent=run?'Pozastavit':'Spustit'}
function center(){s.x=s.y=0;resetTrace()}
function select(t){
 s={tab:t,mode:[5,0,6,5,6][t],x:t===0?1.4:0,y:t===0?.8:0,g:1,direction:1,r:t===4?1.52:1.55,angle:0};
 $('gain').value=1;$('size').value=s.r;$('angle').value=0;
 $('lines').checked=$('arrows').checked=true;
 $('question').textContent=questions[t];active('chapters',t);
 $('sizeLabel').hidden=!t;$('sizeName').textContent=t===1?'Šířka plochy':'Poloměr';
 $('angleLabel').hidden=t!==1;
 $('compare').replaceChildren();
 if(!t){
  button('compare','Sledovat čáru',()=>{tracer=[[s.x,s.y]];tracing=true;play(true)});
  button('compare','Smazat stopu',resetTrace);
 }else if(t===1){
  for(const a of [0,90])button('compare',a?'Podél pole':'Napříč polem',()=>{s.angle=a*pi/180;$('angle').value=a;paint()});
 }else{
  for(const [name,r] of [['Malá kružnice',.65],['Velká kružnice',1.8]])button('compare',name,()=>{s.r=r;$('size').value=r;paint()});
 }
 seed();resetTrace();
}
function pointer(e){
 const b=stage.getBoundingClientRect();
 return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height];
}
function move(e){
 [s.x,s.y]=world(...pointer(e));
 resetTrace();
}
stage.onpointerdown=e=>{
 if(e.target.closest('#center')||!e.isPrimary)return;
 const [x,y]=pointer(e),[a,b]=xy(s.x,s.y);
 drag='move';
 if(s.tab===1)for(const sign of [-1,1]){
  const X=a+sign*K*s.r*Math.sin(s.angle),Y=b+sign*K*s.r*Math.cos(s.angle);
  if(Math.hypot(x-X,y-Y)<Math.min(19,K*s.r*.6)){drag='turn';break}
 }
 stage.setPointerCapture(e.pointerId);
 if(drag==='move')move(e);
};
stage.onpointermove=e=>{if(drag&&stage.hasPointerCapture(e.pointerId)){
 if(drag==='turn'){
  const [x,y]=pointer(e),[a,b]=xy(s.x,s.y);
  const a0=Math.atan2(x-a,y-b);
  const next=a0+(Math.cos(a0-s.angle)<0?pi:0);
  s.angle=Math.atan2(Math.sin(next),Math.cos(next));$('angle').value=Math.round(s.angle*180/pi);paint();
 }else move(e);
}};
stage.onlostpointercapture=()=>drag=null;
$('probe').onkeydown=e=>{
 const shift={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!shift)return;
 e.preventDefault();s.x+=shift[0]*.1;s.y+=shift[1]*.1;resetTrace();
};
names.forEach((v,i)=>button('chapters',(i+1)+' · '+v,()=>select(i)));
fields.forEach((v,i)=>button('fields',v,()=>changeMode(i)));
for(const i of [5,6]){
 const button=$('fields').children[i];
 button.innerHTML='<span aria-hidden="true">'+(i===5?'＋':'⊙')+'</span>'+fields[i];
}
$('play').onclick=()=>play(!run);
$('reverse').onclick=()=>{s.direction*=-1;s.g*=-1;resetTrace()};
$('gain').oninput=e=>{s.g=s.direction*Number(e.target.value);resetTrace()};
$('angle').oninput=e=>{s.angle=pi*e.target.value/180;paint()};
$('size').oninput=e=>{s.r=Number(e.target.value);paint()};
$('arrows').onchange=$('lines').onchange=paint;
$('restart').onclick=()=>select(s.tab);$('center').onclick=center;
const stories=[
 String.raw`Zvol Nabitý válec a táhni sondu \(P\) od osy přes povrch ven. Sleduj fialovou šipku a bod v grafu. Nejdelší šipku najdeš na povrchu. Přepni na Vodič a zopakuj pohyb. Jak se změnil směr? Stiskni Sledovat čáru. U válce vede čára radiálně, u vodiče je tečná šipka kolmá k poloměru a čára se uzavře. Změř složky vektoru a porovnej je s jeho velikostí \(|\mathbf A|=\sqrt{A_x^2+A_y^2}\).`,
 String.raw`V homogenním magnetickém poli sleduj plochu z boku. Uchop bílý konec a natoč ji. Barevný pás ukazuje, která část pole prochází plochou. Největší tok dostaneš, když normála \(\mathbf n\) míří po poli. Jakmile jsou indukční čáry rovnoběžné s plochou, pás zmizí. Otoč normálu ještě dál a sleduj změnu znaménka. Pro homogenní pole je \(\Phi=BS\cos\alpha\), kde \(\alpha\) je úhel mezi magnetickou indukcí \(\mathbf B\) a normálou. Obecně tok sčítá kolmé složky \(\int_S\mathbf A\cdot\mathbf n\,\mathrm dS\).`,
 String.raw`Zvol Vodič a malou kružnici ve středu. Zvětšuj ji, až obepne celý průřez. Pak už se cirkulace nemění. Delší dráhu přesně vyrovná slabší pole. Posuň kružnici stranou, aby vodič ležel celý mimo ni. Zelené a oranžové příspěvky se vyruší. Cirkulace \(\Gamma=\oint_C\mathbf A\cdot\mathrm d\mathbf l\) sčítá tečné složky podél křivky \(C\). Kladně ji obcházíme proti směru hodinových ručiček. Pro intenzitu magnetického pole \(\mathbf H\) zde platí \(\Gamma=I_{\text{uvnitř}}\).`,
 String.raw`Nabitý válec protíná uzavřenou měřicí plochu ve tvaru válce jednotkové výšky. Její plášť vidíš v řezu jako kružnici. Podstavami pole neprochází. Zvol malou kružnici a přetáhni ji celou mimo náboj. Pole zde trvá, ale co vstoupí dovnitř, zase vystoupí. Elektrický indukční tok \(\Psi=\oint_S\mathbf D\cdot\mathrm d\mathbf S\) udává uzavřený náboj. Divergence měří zřídlovost v bodě \(P\). Zmenšujeme-li objem \(V\) kolem něj, dostaneme \(\operatorname{div}\mathbf D=\lim_{V\to0}\Psi/V\). V sedlovém poli porovnej přítok a odtok.`,
 String.raw`Přesuň střed kola z osy vodiče těsně za povrch. Čáry stále obíhají vodič, ale kolo se zastaví. Zvětši kružnici tak, aby dál obepínala část proudu. Cirkulace po této kružnici je nenulová, přesto je místní rotace v bodě \(P\) nulová. Porovnej výsledek s polem Vír. Pro kružnici kolem sondy s plochou \(S\) platí \((\operatorname{rot}\mathbf A)_z=\lim_{S\to0}\Gamma/S\). Kolo znázorňuje polovinu této složky jako úhlovou rychlost v modelovém čase. Je to ukazatel, nikoli výpočet mechanických sil.`
];
$('help').onclick=()=>{
 const body='<h3>'+names[s.tab]+'</h3><p>'+stories[s.tab]+'</p>'+String.raw`
 <h3>Ovládání</h3><p>Sondu \(P\) přesuň tažením, klepnutím nebo šipkami na klávesnici. Souřadnice rostou doprava a vzhůru. Tlačítko Na střed vrátí sondu do počátku. Zelené šipky na hranici přispívají kladně, oranžové záporně. Značky v pohybu ukazují směr pole. Při sledování čáry kreslíme stopu ve směru vektoru. Dráha nabité částice by vyžadovala samostatný výpočet sil.</p>
 <h3>Dva řezy ve stejném měřítku</h3>
 <p>Uvažuj velmi dlouhý válec o poloměru \(a\). Vzdálenost od jeho osy je \(r\). V dielektriku je rovnoměrně rozložený volný náboj \(\lambda\) na jednotku délky. Znaménka ukazují jeho polaritu. Elektrická indukce \(\mathbf D\) míří radiálně. Uvnitř má radiální složku \(D_r=\lambda r/(2\pi a^2)\), vně \(D_r=\lambda/(2\pi r)\).</p>
 <p>Vodičem protéká rovnoměrně rozložený stálý proud \(I\). Tečka značí směr k tobě, křížek od tebe. Intenzita magnetického pole \(\mathbf H\) míří po tečně. Uvnitř je \(H_\varphi=Ir/(2\pi a^2)\), vně \(H_\varphi=I/(2\pi r)\). Podíl proudu i náboje odpovídá části průřezu uvnitř měřicí kružnice. Na samotném rozhraní se jednostranné derivace liší.</p>
 <h3>Co model zjednodušuje</h3>
 <p>Číselné údaje jsou v modelových jednotkách, \(a=1\). Posuvník nastavuje velikost zdroje, Obrátit směr mění znaménko. Graf ukazuje velikost pole, délky šipek jsou pro čitelnost omezené. Hodnoty na hranici sčítáme numericky, místní derivace počítáme analyticky. Pole se ve směru \(z\) nemění a \(A_z=0\).</p>
 <p>Pro srovnání použij homogenní pole, zdroj, vír, sedlo a proměnné pole. Při jednotkovém měřítku mají složky \((A_x,A_y)\) postupně \((1,0)\), \((x,y)\), \((-y,x)\), \((x,-y)\) a \((0{,}65+x^2/4,x^2/4)\). Na kartě Tok plochou představuje homogenní pole magnetickou indukci.</p>
 <h3>Podklady</h3>
 <p>Základní pojmy a zákony teorie elektromagnetického pole, s. 6–7, vztahy (1.12) až (1.16) a oddíl 1.3.4 Vírovost a zřídlovost vektorového pole.</p>
 <p>J. Kotlan, TEL1, Elektrostatické a proudové pole, cvičení 13. 10. 2020, s. 9–11, obr. 4.23 a 4.24b. J. Kotlan, Magnetické pole proudové, s. 2, příklad dlouhého válcového vodiče. Posuvná měřicí kružnice, srovnávací pole a kolo jsou výuková rozšíření.</p>`;
 $('story').innerHTML=body.replace(/\\\((.*?)\\\)/g,(_,tex)=>math(tex));
 $('explanation').showModal();
};
const observer=new ResizeObserver(resize);
select(0);play(run);resize();observer.observe(stage);frame=requestAnimationFrame(tick);
window.HiFyzikoFusionDispose=()=>{observer.disconnect();cancelAnimationFrame(frame)};
})();
