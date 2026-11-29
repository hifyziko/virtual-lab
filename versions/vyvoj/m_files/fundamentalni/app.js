'use strict';
const $=id=>document.getElementById(id);
const key=new URLSearchParams(location.search).get('pokus');
const lesson=Object.hasOwn(lessons,key)?lessons[key]:null;
const state={},P=Physics, blue='#356ac3',red='#b45b43',teal='#267e80',gray='#69808a',amber='#b57825';
const fmt=(n,d=3)=>Number((Math.abs(n)<1e-14?0:n).toPrecision(d)).toLocaleString('cs-CZ',{maximumSignificantDigits:d,useGrouping:false}).replace(',','{,}');
const mathCache=new Map();
function math(tex){
  if(!mathCache.has(tex)){
    if(mathCache.size>1500)mathCache.clear();
    mathCache.set(tex,katex.renderToString(tex,{output:'html',throwOnError:true}));
  }
  return mathCache.get(tex);
}
const typeset=s=>s.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex));
function quantity(v,u){
  const unit=u==='°'?'^\\circ':u?'\\,\\mathrm{'+u+'}':'';
  return fmt(v,5)+unit;
}
const line=(x,y,X,Y,color=gray,width=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
const rect=(x,y,w,h,color,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+color+'"/>';
const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
const label=(x,y,s,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+s+'</text>';
const texAt=(x,y,s,w=165)=>'<foreignObject x="'+(x-w/2)+'" y="'+(y-14)+'" width="'+w+'" height="32"><div xmlns="http://www.w3.org/1999/xhtml" class="formula">'+math(s)+'</div></foreignObject>';
const poly=(points,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
const sample=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
function arrow(x,y,X,Y,color){
  const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
  if(len<1)return '';
  const tip=Math.min(15,len*.4),base=len-tip,half=Math.min(5,len*.12);
  return '<polygon transform="translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')" fill="'+color+'" points="0,-2 '+base+',-2 '+base+',-'+half+' '+len+',0 '+base+','+half+' '+base+',2 0,2"/>';
}
function axes(xmin,xmax,ymin,ymax,xlab,ylab,xDigits=3){
  const X=x=>92+810*(x-xmin)/(xmax-xmin),Y=y=>248-190*(y-ymin)/(ymax-ymin);
  let grid=texAt(135,21,ylab,260)+texAt(838,292,xlab,225);
  for(let i=0;i<=4;i++){
    const x=xmin+i*(xmax-xmin)/4,y=ymin+i*(ymax-ymin)/4;
    grid+=line(X(x),58,X(x),248,'#dce6e8',1)+texAt(X(x),265,fmt(x,xDigits),104);
    grid+=line(92,Y(y),902,Y(y),'#dce6e8',1)+texAt(47,Y(y),fmt(y,3),88);
  }
  const clip='plot-'+(++axes.id);
  grid+='<defs><clipPath id="'+clip+'">'+rect(91,57,812,192,'white')+'</clipPath></defs>';
  return {X,Y,grid,draw:body=>grid+'<g clip-path="url(#'+clip+')">'+body+'</g>',
    curve:(f,color,min=xmin,max=xmax)=>poly(sample(min,max,280,x=>[X(x),Y(f(x))]),color)};
}
axes.id=0;
function readings(rows){$('readings').innerHTML=rows.map(([name,tex])=>'<div><small>'+name+'</small>'+math(tex)+'</div>').join('');}
let gasSim,gasSteps=0,playing=false,last=0,hallOffset=0,hallTime=0,cycleState=0,frame=0;
function step(){
 if(key==='gas'){for(let j=0;j<4;j++)gasSim.step();gasSteps+=4;}
 if(key==='polar'){state.phase=(state.phase+2)%360;$('phase').value=state.phase;}
 if(key==='cycle')cycleState=(cycleState+1)%4;
 if(key==='hall'){
   if(state.mode)hallTime=Math.min(5,hallTime+.05);
   else hallOffset+=P.hall(state.I*.001,state.B,state.sign?1:-1).v*.00005;
   if(playing && state.mode && hallTime>=5)$('play').click();
 }
 draw();
}
function animate(now){
 if(!playing)return;
 if(!document.hidden&&!document.querySelector('dialog').open&&now-last>(key==='cycle'?950:55)){step();last=now;}
 if(playing)frame=requestAnimationFrame(animate);
}
function init(){
 $('back').href=lesson?'index.html':'../index.html';if(!lesson)$('back').textContent='← Laboratoř';
 $('bench').hidden=!lesson;$('guide').hidden=!lesson;$('catalog').hidden=!!lesson;
 document.querySelector('h1').textContent=lesson?lesson.title:'Fundamentální fyzika · pracovní pokusy';
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 if(!lesson){
 const items=Object.entries(lessons).map(([id,l])=>['?pokus='+id,l.title,l.subtitle]);
 items.push(['../fuze-bariera/index.html','Kvantové tunelování','Stávající pokus · Coulombova bariéra a vlnový balík'],['../em-vlna/index.html','Vznik elektromagnetické vlny','Stávající pokus · retardovaná pole náboje a dipólu']);
 $('catalog').innerHTML=items.map(([href,title,sub])=>'<a href="'+href+'">'+title+'<small>'+sub+'</small></a>').join('');return;
 }
 document.title=lesson.title+' · HiFyziko Virtual Lab';
 for(const [id,c] of Object.entries(lesson.controls)){
   state[id]=c.value;
   const l=document.createElement('label');l.htmlFor=id;l.textContent=c.label;
   const input=document.createElement(c.options?'select':'input');input.id=id;
   if(c.options)c.options.forEach((s,i)=>input.add(new Option(s,i)));
   else{Object.assign(input,{type:'range',min:c.min,max:c.max,step:c.step});const o=document.createElement('output');o.id=id+'Value';l.append(o);}
   input.value=c.value;input.oninput=()=>{state[id]=Number(input.value);if(key==='hall'){hallTime=0;hallOffset=0;}draw();};l.append(input);$('controls').append(l);
 }
 $('firstTitle').textContent=lesson.plots[0];$('secondTitle').textContent=lesson.plots[1];
 $('explanation').innerHTML='<h3>Doporučený pokus</h3><p>'+lesson.story+'</p><h3>Fyzikální model</h3><p>'+typeset(lesson.theory)+'</p><h3>Zdroje a návaznosti</h3><p><a href="'+lesson.source[1]+'">'+lesson.source[0]+'</a></p><a href="'+lesson.related[1]+'">'+lesson.related[0]+'</a>';
 for(const item of extraSources[key]||[]){
   const p=document.createElement('p');
   if(Array.isArray(item)){const a=document.createElement('a');a.textContent=item[0];a.href=item[1];p.append(a);}
   else p.textContent=item;
   $('explanation').append(p);
 }
 $('guide').onclick=()=>document.querySelector('dialog').showModal();$('close').onclick=()=>document.querySelector('dialog').close();
 if(key==='gas')gasSim=collisionExperiment();
 if(['gas','polar','hall','cycle'].includes(key)){
  $('actions').innerHTML='<button id="play" class="primary">Spustit</button><button id="step">Krok</button><button id="reset">Obnovit</button>';
  $('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Zastavit':'Spustit';cancelAnimationFrame(frame);if(playing){if(key==='hall'&&hallTime>=5)hallTime=0;frame=requestAnimationFrame(animate);}};
  $('step').onclick=()=>{if(playing)$('play').click();step();};
  $('reset').onclick=()=>{if(playing)$('play').click();if(key==='gas'){gasSim=collisionExperiment();gasSteps=0;}else if(key==='hall'){hallOffset=0;hallTime=0;}else if(key==='cycle')cycleState=0;else{state.phase=0;$('phase').value=0;}draw();};
 }
 draw();
 const observer=new ResizeObserver(()=>fitPlots());observer.observe($('bench'));
}
function draw(){
 for(const [id,c] of Object.entries(lesson.controls))if(!c.options)$(id+'Value').innerHTML=math(quantity(state[id],c.unit));
 const [upper,lower,rows]=scenes[key](state);$('first').innerHTML=upper;$('second').innerHTML=lower;readings(rows);
 fitPlots();
}
function fitPlots(){
 const portrait=matchMedia('(max-width:640px) and (orientation:portrait)').matches;
 for(const id of ['first','second']){
   const svg=$(id),stretch=portrait&&(id==='second'||['bands','black','lines','spin'].includes(key));
   svg.setAttribute('preserveAspectRatio',stretch?'none':'xMidYMid meet');
   if(!stretch && !svg.dataset.stretched)continue;
   const bounds=svg.getBoundingClientRect(),scale=stretch?(bounds.width/960)/(bounds.height/306):1;
   for(const el of svg.querySelectorAll('text,foreignObject,circle')){
     if(!stretch){el.removeAttribute('transform');continue;}
     const circle=el.localName==='circle';
     const y=Number(el.getAttribute(circle?'cy':'y'))+(el.localName==='foreignObject'?14:0);
     el.setAttribute('transform','translate(0 '+(y*(1-scale))+') scale(1 '+scale+')');
   }
   if(stretch)svg.dataset.stretched='true';else delete svg.dataset.stretched;
 }
}
