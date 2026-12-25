(()=>{
'use strict';
const $=id=>document.getElementById(id),{field,local,sample}=VectorLab;
const practice=window.name==='vector-exercises'||new URLSearchParams(location.search).has('cviceni');
document.body.classList.add(practice?'practice':'lecture');
if(practice){
 const back=document.querySelector('a.back');
 back.href=window.name==='vector-exercises'?'cviceni.html':'../cviceni.html';
 back.textContent='← Zpět';
 back.title='Všechna cvičení';
 document.querySelector('h1').firstChild.nodeValue='Vektorové pole · Cvičení ';
 $('switchMode').textContent='Výklad →';
 $('help').hidden=$('reverse').hidden=$('gain').parentElement.hidden=true;
}
const pi=Math.PI,tau=2*pi,blue='#21639c',green='#007862',orange='#b14f31',ink='#153e54',violet='#553896';
const names=['Vektorové čáry','Tok plochou','Křivkový integrál','Zřídlovost pole','Vírovost pole','Gaussova a Stokesova věta'];
const fields=['Homogenní','Radiální','Vírové','Sedlové','Nehomogenní pole','Dielektrikum','Vodič'];
// Distances in the cross-section are expressed in units of the source radius.
const near=(x,y)=>Math.abs(x-y)<1e-6;
const magnitude=()=>Math.hypot(...field(s.mode,s.x,s.y,s.g));
const integral=()=>sample(s).sum;
const trials=[
 {
  setup:'V celém objemu dlouhého plného válce z homogenního dielektrika o poloměru $a$ je rovnoměrně rozložen kladný volný náboj.',
  ask:'Jaký je poměr velikostí elektrické indukce $D(a/2)/D(a)$? Vzdálenost měříme od osy.',
  choices:['$2$','$1/2$','$1/4$'],start:{x:1,y:0},
  end:{x:.5},
  measure:magnitude,result:(before,after)=>after/before,
  why:'Poloviční poloměr vymezí čtvrtinu náboje, ale polovinu plochy pláště. Proto je $D$ poloviční.'
 },
 {
  setup:'Rovinná plocha $S$ má v homogenním poli $\\mathbf B$ normálu ve směru indukce. Počáteční magnetický indukční tok je $\\Phi_0=BS>0$.',
  ask:'Jaký bude tok po natočení normály o $60^\\circ$ při stejné ploše a indukci?',
  choices:['$\\Phi_0/2$','$\\sqrt{3}\\Phi_0/2$','$\\Phi_0$'],start:{angle:0},
  end:{angle:pi/3},
  measure:integral,result:(before,after)=>after/before,
  why:'Tok určuje normálová složka. Platí $\\Phi/\\Phi_0=\\cos 60^\\circ=1/2$.'
 },
 {
  setup:'Dlouhým přímým válcovým vodičem o poloměru $a$ protéká stálý proud $I>0$ z nákresny. Soustřednou kružnici $C$ obcházíme proti směru hodinových ručiček.',
  ask:'Jakou hodnotu má $\\oint_C\\mathbf H\\cdot\\mathrm d\\mathbf l$ po zvětšení poloměru z $a$ na $2a$?',
  choices:['$I/2$','$I$','$2I$'],start:{r:1},
  end:{r:2},
  measure:integral,result:(before,after)=>after/before,
  why:'Intenzita klesne na polovinu, délka kružnice se zdvojnásobí. Obě křivky obepínají celý proud $I$.'
 },
 {
  setup:'V dlouhém dielektrickém válci je rovnoměrně rozložen kladný volný náboj. Vně je hustota náboje nulová. Střed $P$ měřicího válce leží vně dielektrika. Uzavřená plocha $S$ tohoto válce obklopuje část náboje.',
  ask:'Jaké znaménko má tok $\\Psi$ ven plochou $S$ a jakou hodnotu má $\\operatorname{div}\\mathbf D$ v bodě $P$?',
  choices:['$+,\\;0$','$+,\\;+$','$0,\\;0$'],start:{r:.8},
  end:{x:1.2},
  measure:integral,result:(_,after)=>after>0&&local(5,s.x,s.g,s.y)[0]===0?0:1,
  why:'Uvnitř $S$ je kladný náboj, proto $\\Psi>0$. V bodě $P$ platí $\\operatorname{div}\\mathbf D=\\rho=0$.'
 },
 {
  setup:'Dlouhým válcovým vodičem protéká stálý proud s rovnoměrnou hustotou ve směru $+z$. V okolí vodiče proud neteče. Kružnice $C$ se středem $P$ obepíná část proudu a má normálu $+z$.',
  ask:'Jaká je složka $(\\operatorname{rot}\\mathbf H)_z$ v bodě $P$ vně vodiče?',
  choices:['Kladná','Nulová','Záporná'],start:{r:1.35},
  end:{x:1.2},
  measure:()=>local(6,s.x,s.g,s.y)[1],result:(_,after)=>after,
  why:'V bodě $P$ platí $J_z=0$, a tedy $(\\operatorname{rot}\\mathbf H)_z=0$. Integrál po $C$ přitom zůstává kladný.'
 }
];
function theoremTrial(magneticCase){
 return {
  setup:magneticCase?'Dlouhým válcovým vodičem o poloměru $a$ protéká rovnoměrně rozložený stálý proud $I>0$. Kružnice je soustředná s vodičem a její normála míří po proudu.':
   'Dlouhý dielektrický válec o poloměru $a$ má konstantní kladnou objemovou hustotu náboje. Souosý měřicí válec má stálou výšku.',
  ask:magneticCase?'Na jakou část klesne integrál $\\mathbf H$ po kružnici při zmenšení poloměru z $a$ na $a/2$?':
   'Na jakou část klesne tok $\\mathbf D$ uzavřenou plochou měřicího válce při zmenšení jeho poloměru z $a$ na $a/2$?',
  choices:['$1/4$','$1/2$','$1$'],start:{r:1},
  end:{r:.5},
  measure:integral,result:(before,after)=>after/before,
  why:magneticCase?'Plocha průřezu klesla na čtvrtinu. Oba integrály podle Stokesovy věty dávají $I/4$.':
   'Objem klesl na čtvrtinu. Podle Gaussovy věty se ve stejném poměru zmenšil tok i uzavřený náboj.'
 };
}
const trialText=text=>text.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex));
function promptTrial(setup,ask){
 $('question').innerHTML=(setup?'<span>'+trialText(setup)+'</span>':'')+trialText(ask);
 $('answers').replaceChildren();
}
function prediction(){
 const chapter=s.chapter,magneticCase=chapter===5&&s.mode===6;
 if(!practice){
  const F='\\mathbf '+symbol();
  const formulas=[
   '|@|=\\sqrt{'+symbol()+'_x^2+'+symbol()+'_y^2}',
   '\\int_S @\\cdot\\mathrm d\\mathbf S',
   '\\oint_C @\\cdot\\mathrm d\\mathbf l',
   '\\operatorname{div}@=\\partial_x '+symbol()+'_x+\\partial_y '+symbol()+'_y',
   '(\\operatorname{rot}@)_z=\\partial_x '+symbol()+'_y-\\partial_y '+symbol()+'_x',
   magneticCase?'\\oint_C @\\cdot\\mathrm d\\mathbf l=\\int_S \\mathbf J\\cdot\\mathrm d\\mathbf S':'\\oint_S @\\cdot\\mathrm d\\mathbf S=\\int_V \\rho\\,\\mathrm dV'
  ];
  $('question').innerHTML=math(formulas[chapter].replaceAll('@',F));
  return;
 }
 const trial=chapter===5?theoremTrial(magneticCase):trials[chapter];
 promptTrial(trial.setup,trial.ask);
 trial.choices.forEach((choice,index)=>{
  const option=button('answers','',()=>{
   select(chapter,magneticCase);
   Object.assign(s,{x:0,y:0},trial.start);
   const before=trial.measure();
   Object.assign(s,trial.end);
   $('size').value=s.r;
   $('angle').value=Math.round(s.angle*180/pi);
   resetTrace();
   evaluatePrediction(trial,index,before,magneticCase);
  });
  option.innerHTML=trialText(choice);
 });
}
function evaluatePrediction(trial,index,before,magneticCase){
 const value=trial.result(before,trial.measure());
 const answers=[[2,.5,.25],[.5,Math.sqrt(3)/2,1],[.5,1,2],[0,1,2],[1,0,-1],[.25,.5,1]];
 const correct=near(value,answers[s.chapter][index]);
 const steps=[
  'D(r)=\\frac{\\rho r}{2},\\quad\\frac{D(a/2)}{D(a)}=\\frac12',
  '\\Phi=BS\\cos 60^\\circ=\\frac{\\Phi_0}{2}',
  '2\\pi(2a)H_\\varphi(2a)=4\\pi a\\frac{I}{4\\pi a}=I',
  '\\Psi=\\int_V\\rho\\,\\mathrm dV>0,\\quad\\rho(P)=0',
  '(\\operatorname{rot}\\mathbf H)_z(P)=J_z(P)=0',
  magneticCase?'I_{\\text{uvnitř}}=I\\frac{\\pi(a/2)^2}{\\pi a^2}=\\frac I4':'\\frac{\\Psi(a/2)}{\\Psi(a)}=\\frac{\\pi(a/2)^2}{\\pi a^2}=\\frac14'
 ];
 promptTrial(correct?'Předpověď potvrzena.':'Předpověď se nepotvrdila.',trial.why);
 $('question').insertAdjacentHTML('beforeend','<div class="solution">'+math(steps[s.chapter])+'</div>');
 if(correct)try{
  const k='vl-vector-'+(magneticCase?6:s.chapter);
  localStorage.setItem(k,'1');
 }catch{}
 button('answers','Opakovat',()=>select(s.chapter,magneticCase));
 button('answers','Další úloha',()=>s.chapter===5&&!magneticCase?select(5,true):select((s.chapter+1)%6));
}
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
const amber='#a75408',magnetic='#105bb3';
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
function arrow(c,x,y,dx,dy,color,width=2,outline=false){
 const length=Math.hypot(dx,dy);
 if(length<1)return;
 const head=Math.min(length*.5,width*3.8);
 const wing=head*.39;
 const half=Math.min(width/2,wing*.42);
 const neck=length-head;
 c.save();
 c.translate(x,y);
 c.rotate(Math.atan2(dy,dx));
 c.beginPath();
 c.moveTo(0,-half);
 c.lineTo(neck,-half);
 c.lineTo(neck,-wing);
 c.lineTo(length,0);
 c.lineTo(neck,wing);
 c.lineTo(neck,half);
 c.lineTo(0,half);
 c.closePath();
 // Outline the same silhouette so the tip and shoulders stay aligned.
 if(outline){
  c.lineJoin='round';
  c.lineWidth=Math.min(2.6,half*1.6);
  c.strokeStyle='#ffffffed';
  c.stroke();
 }
 c.fillStyle=color;
 c.fill();
 c.restore();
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
function cylinder(c,electric){
 const edge=electric?'#a58251':'#976449';
 circle(c,cx,cy,K,electric?'#fff0ca':'#f6d2b4',edge,1.6);
 circle(c,cx,cy,K-4,null,edge+'65',.9);
 // Repeated signs denote a uniform volume charge or axial current density.
 if(!s.g)return;
 const count=W<550?8:12;
 const radius=K*(W<550?.10:.076);
 for(const [distance,n] of [[.33,count/2],[.826,count]]){
 for(let i=0;i<n;i++){
  const angle=tau*i/n;
  const x=cx+distance*K*Math.cos(angle),y=cy+distance*K*Math.sin(angle);
  const col=electric?'#966623':'#805337';
  if(!electric)circle(c,x,y,radius,null,col,1.25);
  const a=radius*.64,w=Math.max(1.4,radius*.21);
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
  const light=c.createRadialGradient(cx,cy,K,cx,cy,Math.hypot(cx,cy));
 light.addColorStop(0,electric?'#fff5df':'#e5f3ff');
 light.addColorStop(.76,'#ffffff');
 light.addColorStop(1,'#f5f9fc');
 c.fillStyle=light;c.fillRect(0,0,W,H);
 cylinder(c,electric);
 if(!s.g)return;
 const line=electric?'#cc8229ac':'#4388d6a8';
 const radial=(r,a)=>[cx+r*K*Math.cos(a),cy-r*K*Math.sin(a)];
 function vector(r,a){
  if(!$('arrows').checked)return;
  const direction=a+(electric?0:pi/2);
  const length=Math.sign(s.g)*Math.min(K*(r<1?.23:.41),electric?46:32)*Math.tanh(1.55*Math.abs(s.g)*Math.min(r,1/r));
  const [x,y]=radial(r,a),dx=length*Math.cos(direction),dy=-length*Math.sin(direction);
  const width=small?2.1:2.75;
  arrow(c,x,y,dx,dy,tone(),width);
 }
 if(electric){
  for(let i=0;i<count;i++){
   const a=tau*(i+.5)/count;
   if($('lines').checked)stroke(c,[radial(.23,a),radial(limit,a)],line,1.45);
   for(let r=1.26;r<limit;r+=.94)vector(r,a);
   if(i%4===0)vector(.57,a);
  }
 }else{
  for(const r of rings()){
   if($('lines').checked)circle(c,cx,cy,r*K,null,line,1.5);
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
 c.fillStyle='#fcfdfd';c.fillRect(0,0,W,H);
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
  arrow(c,x,y,u*mag,-v*mag,blue,W<550?1.7:2.1);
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
 const max=Math.max(3,Math.hypot(cx,cy)/K);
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
 const fieldName=m===5?'Elektrická indukce':m===6?'Magnetické pole':'Pole';
 const keys=[[tone(),fieldName+' '+math(vector)],[green,t===1?'Po normále':t===3?'Ven':'Souhlasně'],[orange,t===1?'Proti normále':t===3?'Dovnitř':'Opačně']];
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
  const dx=scale*u,dy=-scale*v;
  if(Math.min(Math.abs(dx),Math.abs(dy))>12){
   c.save();
   c.setLineDash([4,4]);
   stroke(c,[[px,py],[px+dx,py],[px+dx,py+dy-Math.sign(dy)*9]],'#485f7e',1.25);
   c.restore();
  }
  arrow(c,px,py,dx,dy,violet,small?3.2:4.1,true);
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
    wash.addColorStop(0,color+'05');wash.addColorStop(.5,color+'20');wash.addColorStop(1,color+'05');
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
    const sign=s.clockwise?-1:1;
    arrow(c,px+13*sign,py-R-12,-26*sign,0,ink,3);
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
    c.strokeStyle=col;c.lineWidth=t===3?3:2.5;c.stroke();
   }
   start=end;
  }
  const step=n/(R<45?4:R<83?6:gate?10:12);
  for(let i=Math.floor(step/2);i<n;i+=step){
   const p=segments[i];
   const [X,Y]=xy(p.X,p.Y),col=color(p.q);
   const length=Math.tanh(1.65*p.q)*Math.min(gate?52:t===3?39:28,R*(gate?.63:t===3?.42:.27));
   const width=gate||t===3?(small?2.2:2.9):(small?3.2:3.8);
   arrow(c,X,Y,p.nx*length,-p.ny*length,col,width,gate||t===3);
  }
  if(gate){
   for(const side of [-1,1]){
    circle(c,px+side*R*Math.sin(angle),py+side*R*Math.cos(angle),7,'white',ink,3);
   }
  }
  if(s.chapter===5){
   const gauss=t===3;
   const area=VectorLab.overlap(Math.hypot(x,y),r);
   row(gauss?'Tok uzavřenou plochou':'Křivkový integrál',fmt(sum),green);
   row(gauss?'Objemový integrál':'Plošný integrál',fmt(2*g*area),violet);
   row(gauss?'Náboj '+math('Q'):'Proud '+math('I'),fmt(2*g*area));
   row(gauss?'Střední divergence':'Střední rotace '+math('(z)'),fmt(sum/(pi*r*r)));
   row(gauss?'Divergence v '+math('P'):'Rotace v '+math('P')+' '+math('(z)'),reading(gauss?div:curl),violet);
  }else if(t===4){
   keys.push([violet,'Kolo']);
   row('Křivkový integrál',fmt(sum));row('Střední rotace '+math('(z)'),fmt(sum/(pi*r*r)));
   row('Rotace '+math('(\\operatorname{rot}'+vector+')_z'),reading(curl),violet);
  }else{
   row(keys[1][1],fmt(positive),green);row(keys[2][1],fmt(negative),orange);
   row(t===2?'Křivkový integrál':m===5?'Tok '+math('\\Psi'):symbol()==='B'?'Magnetický indukční tok '+math('\\Phi'):'Výsledný tok',fmt(sum));
   if((t===2&&m===6)||(t===3&&m===5)){
    const fraction=g?Math.min(1,Math.abs(sum/g)/tau):0;
    row(t===2?'Podíl proudu':'Podíl náboje',g?fmt(fraction*100)+'\\,\\%':'\\text{bez zdroje}',violet);
    const bar=document.createElement('progress');
    bar.setAttribute('aria-label',t===2?'Podíl proudu':'Podíl náboje');
    bar.value=fraction;
    $('meter').append(bar);
   }
   if(t===3)row('Střední divergence',fmt(sum/(pi*r*r)));
   if(t===3)row('Divergence '+math('\\operatorname{div}'+vector),reading(div),violet);
  }
 }
 $('badge').innerHTML=keys.map(([col,title])=>'<b style="color:'+col+'">'+title+'</b>').join('');
 label('P',px+(t===0&&u>0?-18:18),py+(t===0&&v>0?20:-(t===4?Math.min(.55*R,55)+12:20)),violet);
 circle(c,px,py,10,'white',violet,1.8);circle(c,px,py,6,violet);circle(c,px,py,2,'white');

 $('strength').innerHTML=m===5?'Objemová hustota náboje '+math('\\rho'):m===6?'Proud':'Měřítko pole';
 $('gainOut').innerHTML=math(fmt(m===5?2*g:m===6?tau*g:Math.abs(g)));
 $('angleOut').innerHTML=math(Math.round(angle*180/pi)+'^\\circ');
 $('sizeOut').innerHTML=math(fmt(t===1?2*r:r));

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
 dots=Array.from({length:Math.round(W*H/(s.mode>=5?8600:5000))},(_,i)=>newDot(i));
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
   stroke(c,[[a-u*length,b+v*length],[a,b]],tone()+'32',1.6);
  }
  circle(c,a,b,W<550?1.45:1.9,tone()+'99');
 }
 if(tracer.length){
  const path=tracer.map(p=>xy(...p));
  stroke(c,path,'#fff',6);stroke(c,path,violet,3);circle(c,...path.at(-1),6,violet,'white',2);
 }
 if(s.tab===4){
  const radius=Math.min(.55*R,55);c.save();c.translate(x,y);c.rotate(-spin);
  circle(c,0,0,radius,'#ffffffcd','#fff',6);
  circle(c,0,0,radius,null,'#637788',2);
  const blade='#566580';
  for(let i=0;i<6;i++){
   c.rotate(pi/3);c.fillStyle=i===0?'#ae6226':blade;c.strokeStyle='#fff';c.lineWidth=1.5;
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
function changeMode(m){s.mode=m;prediction();seed();resetTrace()}
function play(b){run=b;$('play').textContent=run?'Pozastavit':'Spustit'}
function center(){s.x=s.y=0;resetTrace()}
function select(chapter,magneticCase=false){
 const t=chapter===5?(magneticCase?2:3):chapter;
 s={chapter,tab:t,mode:[5,0,6,5,6][t],x:t===0?1:practice&&chapter>=3&&chapter<5?1.2:0,y:0,g:1,direction:1,r:[1,1.55,1,.8,1.35][t],angle:0};
 $('gain').value=1;$('size').value=s.r;$('angle').value=0;
 $('lines').checked=$('arrows').checked=true;
 const destination=new URL(document.baseURI);
 destination.searchParams.set('tema',magneticCase?7:chapter+1);
 if(practice)destination.searchParams.delete('cviceni');
 else destination.searchParams.set('cviceni','1');
 $('switchMode').href=destination.href;
 prediction();active('chapters',chapter);
 $('fields').hidden=practice||chapter===5;
 $('theorems').hidden=chapter!==5;
 $('orientation').hidden=practice||chapter!==2;
 $('orientation').setAttribute('aria-pressed','false');
 if(chapter===5){
  s.x=0;s.r=1;$('size').value=s.r;
  active('theorems',magneticCase?1:0);
 }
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
  const degrees=Math.round(Math.atan2(Math.sin(next),Math.cos(next))*180/pi);
  $('angle').value=nearestStop(degrees,angleStops,3);
  s.angle=Number($('angle').value)*pi/180;paint();
 }else move(e);
}};
stage.onlostpointercapture=()=>drag=null;
$('probe').onkeydown=e=>{
 const shift={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!shift)return;
 e.preventDefault();s.x+=shift[0]*.1;s.y+=shift[1]*.1;resetTrace();
};
['Gaussova věta','Stokesova věta'].forEach((name,i)=>button('theorems',name,()=>{
 select(5,!!i);

}));
$('orientation').onclick=()=>{
 s.clockwise=!s.clockwise;
 $('orientation').setAttribute('aria-pressed',s.clockwise);
 paint();
};
names.forEach((v,i)=>button('chapters',(i+1)+' · '+v,()=>select(i)));
fields.forEach((v,i)=>button('fields',v,()=>changeMode(i)));
for(const i of [5,6]){
 const button=$('fields').children[i];
 button.innerHTML='<span aria-hidden="true">'+(i===5?'＋':'⊙')+'</span>'+fields[i];
}
$('play').onclick=()=>play(!run);
$('reverse').onclick=()=>{s.direction*=-1;s.g*=-1;resetTrace()};
const angleStops=[-180,-150,-135,-120,-90,-60,-45,-30,0,30,45,60,90,120,135,150,180];
function nearestStop(value,stops,tolerance){
 const closest=stops.reduce((a,b)=>Math.abs(value-a)<=Math.abs(value-b)?a:b);
 return Math.abs(value-closest)<=tolerance?closest:value;
}
function bindRange(id,stops,update){
 const input=$(id);
 let dragging=false;
 input.addEventListener('pointerdown',()=>{dragging=true});
 const release=()=>{dragging=false};
 window.addEventListener('pointerup',release,true);
 window.addEventListener('pointercancel',release,true);
 window.addEventListener('blur',release);
 input.addEventListener('keydown',release);
 input.oninput=()=>{
  if(dragging){
   const span=input.max-input.min;
   const tolerance=Math.min(span*.02,6*span/Math.max(80,input.getBoundingClientRect().width));
   input.value=nearestStop(input.valueAsNumber,stops,tolerance);
  }
  update(input.valueAsNumber);
 };
}
bindRange('gain',[0,.25,.5,.75,1,1.25,1.5],value=>{s.g=s.direction*value;resetTrace()});
bindRange('angle',angleStops,value=>{s.angle=pi*value/180;paint()});
bindRange('size',[.25,.5,.65,.75,.8,1,1.25,1.35,1.5,1.55,1.8,2,2.1],value=>{s.r=value;paint()});
$('arrows').onchange=$('lines').onchange=paint;
$('restart').onclick=()=>select(s.chapter,s.chapter===5&&s.mode===6);$('center').onclick=center;
const stories=[
 'Přesuňte sondu od osy nabitého dielektrického válce přes jeho povrch. Proč elektrická indukce nejprve roste a pak klesá? Uvnitř válce roste obepnutý náboj s druhou mocninou poloměru, plocha pláště pouze lineárně. Vně už se náboj nemění. Přepněte na vodič a porovnejte v témže bodě směr obou vektorů. Tečna k vektorové čáře určuje směr pole. Viz Kotlan, obr. 4.23 a 4.24b.',
 'Bílým úchytem natočte rovinnou plochu v homogenním magnetickém poli. Měříte magnetický indukční tok touto plochou. Barevný pás znázorňuje její kolmý průmět do roviny kolmé k poli. Určete, kdy je tok nulový a kdy mění znaménko. Pro úhel \\(\\alpha\\) mezi indukcí \\(\\mathbf B\\) a jednotkovou normálou \\(\\mathbf n\\) platí \\(\\Phi=BS\\cos\\alpha\\). V nehomogenním poli se sčítají příspěvky jednotlivých plošných elementů, \\(\\Phi=\\int_S\\mathbf B\\cdot\\mathrm d\\mathbf S\\). Viz Úvod, s. 6–7.',
 'Zvolte malou kružnici soustřednou s vodičem a zvětšujte její poloměr. Jakmile kružnice obepne celý proud, další prodloužení integrační dráhy vyrovná pokles intenzity. Podle Ampérova zákona celkového proudu ve stacionárním poli platí \\(\\oint_C\\mathbf H\\cdot\\mathrm d\\mathbf l=I_C\\). Zde je \\(I_C\\) orientovaný proud obepnutý křivkou. Obraťte orientaci křivky při stejném proudu. Změní se znaménko integrálu, protože se obrátí orientace tečného elementu i příslušné normály. Viz Kotlan, s. 2, a FEL ČVUT, MG/18.',
 'Přesuňte bod \\(P\\) mimo nabitý válec tak, aby měřicí oblast ještě obsahovala část náboje. Proč je tok kladný, i když je divergence v bodě nulová? Kružnice představuje řez uzavřenou válcovou plochou jednotkové výšky. Podstavami je tok nulový. Zmenšujte poloměr při pevné poloze sondy. Střední divergence \\(\\Psi/V\\) se blíží místní hodnotě \\(\\operatorname{div}\\mathbf D=\\rho\\), kde \\(\\rho\\) je objemová hustota volného náboje. Viz Kotlan, s. 9–11, a FS ČVUT, s. 4.',
 'Přesuňte sondu těsně za povrch vodiče. Proč se ukazatel zastaví, když vektorové čáry stále obíhají osu? Uvnitř vodiče platí \\(\\operatorname{rot}\\mathbf H=\\mathbf J\\), vně je proudová hustota \\(\\mathbf J\\) nulová. Křivkový integrál může zůstat nenulový, dokud kružnice obepíná proud. Vydělte jej plochou kruhu a zmenšujte poloměr. V limitě získáte složku rotace ve směru normály. Kolo graficky znázorňuje polovinu této složky v modelovém čase. Viz FEL ČVUT, MG/18, a FS ČVUT, s. 4.',
 'Ponechte polohu i poloměr a přepínejte mezi oběma větami. Gaussova věta spojuje tok uzavřenou plochou s rozložením náboje v objemu \\(\\oint_{\\partial V}\\mathbf D\\cdot\\mathrm d\\mathbf S=\\int_V\\operatorname{div}\\mathbf D\\,\\mathrm dV\\). Stokesova věta spojuje integrál po hranici s rotací na ploše \\(\\oint_{\\partial S}\\mathbf H\\cdot\\mathrm d\\mathbf l=\\int_S\\operatorname{rot}\\mathbf H\\cdot\\mathrm d\\mathbf S\\). První hodnotu počítáme z pole na hranici, druhou z hustoty zdroje a plochy překryvu. Přesuňte kružnici tak, aby zachytila jen část průřezu. Jak se změní oba výsledky? Viz FS ČVUT, s. 4.'
];
$('help').onclick=()=>{
 const body='<h3>'+names[s.chapter]+'</h3><p>'+stories[s.chapter]+'</p>'+String.raw`
 <h3>Ovládání</h3><p>Při tažení se posuvníky přichytí k význačným hodnotám. Šipkami na klávesnici nastavíte i mezilehlé hodnoty. Sondu \(P\) přesuňte tažením, klepnutím nebo šipkami na klávesnici. Pata šipky leží v bodě, kde vektor vyhodnocujeme. Souřadnice rostou doprava a vzhůru. Tlačítko Na střed vrátí sondu do počátku. Zelené šipky na hranici přispívají kladně, oranžové záporně. Značky v pohybu ukazují směr pole. Při sledování čáry kreslíme stopu ve směru vektoru. Dráha nabité částice by vyžadovala samostatný výpočet sil.</p>
 <h3>Dva řezy ve stejném měřítku</h3>
 <p>Zanedbáváme vliv konců obou válců a vnějších zdrojů pole. Uvažujte plný, velmi dlouhý válec z homogenního dielektrika (izolantu) o poloměru \(a\). Vzdálenost od jeho osy je \(r\). Volný náboj je rozložen rovnoměrně v celém objemu. Jeho objemovou hustotu značíme \(\rho\). Znaménka v řezu označují polaritu náboje. Elektrická indukce \(\mathbf D\) míří radiálně. Pro \(r\leq a\) platí \(D_r=\rho r/2\), pro \(r>a\) platí \(D_r=\rho a^2/(2r)\). Na povrchu se oba vztahy shodují.</p>
 <p>U plného vodivého válce v elektrostatické rovnováze by se přebytečný náboj rozložil na povrchu a uvnitř by bylo pole nulové.</p><p>V magnetostatické úloze protéká dlouhým přímým válcovým vodičem rovnoměrně rozložený stálý proud \(I\). Tečka značí směr z nákresny, křížek do nákresny. Intenzita magnetického pole \(\mathbf H\) míří po tečně. Uvnitř je \(H_\varphi=Ir/(2\pi a^2)\), vně \(H_\varphi=I/(2\pi r)\). Podíl proudu i náboje odpovídá části průřezu uvnitř měřicí kružnice. Na samotném rozhraní se jednostranné derivace liší.</p>
 <h3>Co model zjednodušuje</h3>
 <p>Číselné údaje jsou v modelových jednotkách, \(a=1\). Posuvník nastavuje velikost zdroje, Obrátit pole mění znaménko. Graf ukazuje velikost pole, délky šipek jsou pro čitelnost omezené. Hodnoty na hranici sčítáme numericky, místní derivace počítáme analyticky. Pole se ve směru \(z\) nemění a \(A_z=0\).</p>
 <p>Pro srovnání použij homogenní, radiální, vírové, sedlové a poslední nehomogenní pole. Při jednotkovém měřítku mají složky \((A_x,A_y)\) postupně \((1,0)\), \((x,y)\), \((-y,x)\), \((x,-y)\) a \((0{,}65+x^2/4,x^2/4)\). Na kartě Tok plochou představuje homogenní pole magnetickou indukci.</p>
 <h3>Podklady</h3>
 <p>Základní pojmy a zákony teorie elektromagnetického pole, s. 6–7, vztahy (1.12) až (1.16) a oddíl 1.3.4 Vírovost a zřídlovost vektorového pole.</p>
 <p>J. Kotlan, TEL1, Elektrostatické a proudové pole, cvičení 13. 10. 2020, s. 9–11, obr. 4.23 a 4.24b. J. Kotlan, Magnetické pole proudové, s. 2, příklad dlouhého válcového vodiče. </p><p><a href="https://elmag.fel.cvut.cz/sites/default/files/users/pankrac/files/Priklady_IV_magneticke_pole.pdf#page=18" target="_blank" rel="noopener">FEL ČVUT, Magnetické pole v dlouhém válcovém vodiči, MG/18</a>. <a href="https://users.fs.cvut.cz/~beckajan/Tribologie_4_zakony_proudeni.pdf#page=4" target="_blank" rel="noopener">FS ČVUT, Zákony pro řešení proudění tekutin, s. 4</a>. Posuvná měřicí kružnice, srovnávací pole a kolo jsou výuková rozšíření.</p>`;
 $('story').innerHTML=body.replace(/\\\((.*?)\\\)/g,(_,tex)=>math(tex));
 $('explanation').showModal();
};
const observer=new ResizeObserver(resize);
const topic=Number(new URL(document.baseURI).searchParams.get('tema'));
select(Number.isInteger(topic)&&topic>=1&&topic<=7?Math.min(topic-1,5):0,topic===7);play(run);resize();observer.observe(stage);frame=requestAnimationFrame(tick);
window.HiFyzikoFusionDispose=()=>{observer.disconnect();cancelAnimationFrame(frame)};
})();
