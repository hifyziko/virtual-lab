'use strict';
const lightSpeed=299792458,mmPerSecond=.001/lightSpeed,copperDensity=13600;
// Gain applies only to the change in pitch. Opposite drifts can shorten
// the electron pitch three times as much as the initially stationary row.
const lengthGain=1e23,pitchGain=5e22;
// All speeds here are fractions of c. Avoid subtracting two numbers that
// round to one, both for the proper pitch and for the contraction from it.
function contraction(beta){
 return beta*beta/(1+Math.sqrt(1-beta*beta));
}
function solve(u,v,w,r,L){
 const c=lightSpeed,root=Math.sqrt(1-w*w),g=1/root,I=-L*u*c,B=-2e-7*I/r;
 const net=L*g*w*u,E=-2e-7*c*c*net/r,q=-1.602176634e-19;
 // At metal drift speeds both 1/g and g round to 1. Rationalise
 // 1 - sqrt(1-w²) before forming the individual density corrections.
 const loss=contraction(w),electronDelta=u*w-loss;
 const speed=(u-w)/(1-u*w),electronLoss=contraction(speed);
 const properExcess=contraction(u)/Math.sqrt(1-u*u);
 // The second neutral wire is always measured in the laboratory.
 const I2=-L*v*c,forcePerLength=-I2*B,probeSpeed=(v-w)/(1-v*w);
 return {g,I,I2,forcePerLength,probeSpeed,B:g*B,net,E,FE:q*E,FB:-q*c*probeSpeed*g*B,loss,
 ionCorrection:g*loss,electronCorrection:g*electronDelta,
 // Measured relative to d0. This expression also preserves exact equality
 // with the ions at w = 0, even when the proper electron pitch is larger.
 electronPitchChange:electronDelta/(1-u*w),properExcess,electronLoss,
 plus:g,minus:-g*(1-u*w),speed};
}
// Fixed linear scales for each quantity. Each reference is evaluated at
// the closest separation and the largest available speed, never per frame.
const vmax=.85*mmPerSecond;
const maxLab=solve(vmax,vmax,0,.02,copperDensity);
const maxRest=solve(vmax,vmax,vmax,.02,copperDensity);
function vectorSizes(m){
 const forceScale=128/Math.abs(maxLab.FB);
 return {
  electric:130*m.E/Math.abs(maxRest.E),
  magnetic:39*m.B/Math.abs(maxRest.B),
  force:forceScale*(m.FE+m.FB),
  electricForce:forceScale*m.FE,magneticForce:forceScale*m.FB,
  pairForce:92*m.forcePerLength/Math.abs(maxLab.forcePerLength),
  current1:256*m.I/Math.abs(maxLab.I),current2:256*m.I2/Math.abs(maxLab.I2),
  velocity:96*m.probeSpeed/vmax
 };
}
function approachDistance(current,target,dt){
 const remaining=(current-target)*Math.exp(-dt/.055);
 return Math.abs(remaining)<.004?target:target+remaining;
}
// t = x/r. Normalise dB for equal lengths to its value directly above P.
function wireContribution(t){return 1/Math.hypot(1,t)**3}
function drawingScales({loss,electronPitchChange,properExcess,electronLoss}){
 // All four lengths share the same origin d0 and the same linear gain.
 // The loss of the electron row is relative to its own pitch, gamma_u*d0.
 return {lengthScale:1-lengthGain*loss,ionScale:1-pitchGain*loss,
  electronScale:1+pitchGain*electronPitchChange,
  electronRestScale:1+pitchGain*properExcess,
  ionShortening:pitchGain*loss,electronShortening:pitchGain*(1+properExcess)*electronLoss};
}
// One shared time slice for both magnifiers. A stationary drawing of the
// laboratory circle locates the two elements. Particle pitch in each lens
// comes from the same rationalised solver as the straight conductors.
const tau=2*Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const span=(t,a,b)=>ease((t-a)/(b-a));
const wrap=t=>t-tau*Math.floor(t/tau);
const green='#00725e';
function loopSection(angle,i,U,V,phase){
 const c=Math.cos(angle);
 const a=U*mmPerSecond,b=V*mmPerSecond;
 const w=Math.abs(c)<1e-10?0:b*phase*c*(i?-1:1);
 const result=solve(a,b,w,.02,copperDensity);
 return {...drawingScales(result),net:result.net,share:a*b?result.net/(copperDensity*Math.abs(a*b)):0};
}
// Monotonic inverse of the normalised cumulative count. No symbols are
// added to a closed loop. A zero phase puts the selected electron at 12 h.
function azimuth(phi,amp){
 let t=phi;
 for(let k=0;k<5;k++)t-=(t-amp*Math.sin(t)-phi)/(1-amp*Math.cos(t));
 return t;
}
function radiusRatio(p){return 2*Math.pow(50,span(p,.45,1))}

function draggedDistance(cm,dy,scale){return cm+dy/scale}
// Drift is an overlay on the same live lattice. Only the explicit cut
// command changes the representation, independently of particle time.
function advanceLatticeView(s,dt,reduced){
 const toward=(x,target,seconds)=>reduced?target:x+Math.sign(target-x)*Math.min(Math.abs(target-x),dt/seconds);
 s.reveal=toward(s.reveal,s.stage==='motion'?0:1,.85);
 s.view=toward(s.view,s.stage==='cut'?1:0,1.9);
}

// The guided experiment has one source and one point probe. u, v and w
// below are signed fractions of c. Positive transverse force is upwards.
const elementary=1.602176634e-19;
function experiment(step,t,free){
 const metal=step===9&&free.metal,unit=metal?mmPerSecond:1,L=metal?copperDensity:elementary;
 const u=step===9?-free.current*unit:step===1?(t===.66667?.6:t===.33333?.3:.9*t):step===2?.6*t:.6;
 const v=step===9?free.probe*unit:.6;
 const w=step===9?free.observer*unit:step===8?.6*(1-t):step===7?.6:step>=4?.6*t:0;
 const r=(step===9?free.radius:2)*(metal?.01:1);
 const a=solve(u,v,w,r,L);
 // Evaluate the transformed total directly to avoid subtractive cancellation
 // for a stationary laboratory probe in a moving frame.
 const total=solve(u,v,0,r,L).FB*Math.sqrt(1-w*w)/(1-v*w);
 return {...a,total,u,v,w,L,r,unit,metal,di:Math.sqrt(1-w*w),de:Math.sqrt(1-w*w)/(1-u*w),
  bodyE:Math.sqrt(1-a.speed*a.speed),bodyI:Math.sqrt(1-w*w)};
}
const count=16;
// Both rows are sampled over the same half-open interval of whole lab
// pitches. Leave space outside it for the complete end envelopes.
function wireWindow(width,height){
 const length=Math.max(width<610?5:9,Math.ceil(width/(height*.235)-.56));
 return {length,pitch:width/(length+.56)};
}
function rowBounds(length,spacing,phase){
 const half=length/(2*spacing),first=Math.ceil(-half-phase);
 return [first,spacing===1?first+length:Math.ceil(half-phase)];
}
function arcPoint(index,bend,pitch,offset=0){
 const k=tau*bend/count,a=k*index;
 if(!k)return [index*pitch,offset,0];
 const r=pitch/k;
 return [(r-offset)*Math.sin(a),offset+2*(r-offset)*Math.sin(a/2)**2,a];
}
if(typeof module!=='undefined')module.exports=Object.assign(solve,{experiment,arcPoint,count,wireWindow,rowBounds,drawingScales,mmPerSecond,vectorSizes,approachDistance,wireContribution,draggedDistance,loopSection,radiusRatio,azimuth,advanceLatticeView});
else (()=>{

const $=id=>document.getElementById(id);
const tex=src=>math(src);
const math=src=>katex.renderToString(src,{output:'html',throwOnError:true});
const setMath=(el,s)=>{if(el.dataset.tex!==s){el.innerHTML=math(s);el.dataset.tex=s}};
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s};
const toggle=(el,yes)=>{if(el.getAttribute('aria-pressed')!==String(yes))el.setAttribute('aria-pressed',String(yes))};
const fmt=x=>x===0?'0':String(+x.toPrecision(4)).replace('.', '{,}').replace(/e\+?(-?\d+)/,'\\cdot10^{$1}');
const speed=x=>fmt(x)+'\\,\\mathrm{mm/s}';

const lessons=[
 ['Kontrakce a rozestup','Změnila se také vzdálenost mezi středy?','Zvyš rychlost a pak ji vrať k nule. Porovnej krátkou kótu přes jeden obal s dlouhou kótou mezi tečkami. Každý střed má v laboratoři stejný posun.'],
 ['Uzavřený vodič','Mohly by se všechny rozestupy elektronů současně zmenšit, když se nezměnil obvod ani počet elektronů?','Rozjeď elektrony a zastav čas. Všechny dostaly stejný úhlový posun. Součet úhlových rozestupů tvoří celý kruh.'],
 ['Od prstence k přímce','Je narovnaný úsek v laboratoři nabitý?','Přibliž horní úsek. Ionty stojí a elektrony se pohybují. Pořád měříš v laboratoři. Na stejnou délku připadá stejně velký kladný i záporný náboj.'],
 ['Samostatně elektrony','Co se stane s rozestupem elektronů, když je doženeš?','Posouvej pozorovatele až do soustavy elektronů. Obaly se zakulatí a rozestup středů se zvětší. Při změně soustavy se mění i dvojice událostí, které pokládáš za současné.'],
 ['Samostatně ionty','Jak se změní rozestup iontů, když se vůči nim pohybuješ?','Začni znovu v laboratoři. Ionty jsou v ní v klidu. Při přechodu do soustavy elektronů se pohybují doleva a jejich rozestupy se zmenšují.'],
 ['Obě řady','Kterého náboje nyní připadá více na jednotku délky?','Zpomal změnu soustavy, zastav ji nebo obrať. Porovnej obě kóty. V soustavě elektronů jsou kladné ionty hustěji u sebe než elektrony.'],
 ['Elektrická síla','Proč míří síla na elektron proti elektrickému poli?','Podívej se na jediný elektron pod vodičem. Vůči tobě stojí. Vodič je v této soustavě kladně nabitý. Pole míří od něj, záporný náboj je přitahován.'],
 ['Návrat do laboratoře','Která složka síly zůstane v laboratoři?','Vrať pozorovatele do laboratoře a sleduj jednotlivé složky i jejich součet. Soustava se mění, pohyb zdroje a sondy v laboratoři zůstává stejný.'],
 ['Volný experiment','Kdy se elektron k vodiči přitahuje a kdy se odpuzuje?','Změň znaménko proudu, poté rychlosti sondy. Zastav sondu v laboratoři a měň jen pozorovatele. Elektrická a magnetická síla se pak přesně ruší. Přepni na měď a porovnej skutečné hodnoty.']
];
const blue='#135494',purple='#66537e',ink='#1c3645',amber='#b57825',mag='#356ac3',force='#00725e',red='#b64933';
const defaults=metal=>({metal,current:metal?-.8:-.6,probe:metal?.8:.6,observer:0,radius:2});
let step=1,unlocked=1,t=0,auto=false,run=false,direction=1,free=defaults(false),moved=false;
let ei=0,ii=0,probeX=0,last=0,frame=0,drag=null,swap=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fmtUnit=(x,unit)=>fmt(x)+'\\,\\mathrm{'+unit+'}';
const speedLabel=(x,m)=>m.metal?speed(x/m.unit):fmt(x)+'c';
const notes=[
 'Tečka označuje polohu částice. Obal je pomocné těleso s pevnou vlastní velikostí.',
 'Při rozjezdu vzniká proud opačného směru, než je pohyb elektronů.',
 'Přibližujeme horní úsek. Pozorovatel stojí.',
 'Ionty jsou skryté. Měřítko zůstává stejné.',
 'Elektrony jsou skryté. Začni opět v laboratoři.',
 'Obě vzdálenosti měříš současně ve stejné soustavě.',
 'Sonda stojí. Magnetické pole je nenulové, magnetická síla je nulová.',
 'Elektrické a magnetické pole jsou dvě vzájemně provázané složky elektromagnetického pole.',
 'Kladná síla míří k vodiči. Záporná míří od vodiče.'
];
function ranges(){
 const freeMode=step===9;
 $('controls').classList.toggle('free',freeMode);
 document.querySelector('.switch').hidden=!freeMode;
 toggle($('fast'),!free.metal);toggle($('metal'),free.metal);
 const list=freeMode?[
  ['current','Proud vodiče'],['probe','Rychlost sondy'],['observer','Rychlost pozorovatele'],['radius','Vzdálenost od vodiče']
 ]:step===7?[]:[['progress',['Rychlost společného pohybu','Rozjezd elektronů','Přiblížení výřezu'][step-1]||'Rychlost pozorovatele']];
 $('ranges').innerHTML=list.map(([id,text])=>{
  const radius=id==='radius',prog=id==='progress',limit=free.metal?.85:.8;
  const min=radius?1:prog?0:-limit,max=radius?4:prog?1:limit;
  const stops=radius?'1 2 3 4':prog?(step===1?'0 0.33333 0.66667 1':'0 0.5 1'):'-0.85 -0.8 -0.6 -0.3 0 0.3 0.6 0.8 0.85';
  return '<label class="range" for="'+id+'">'+text+'<output id="'+id+'Value"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+(radius?.01:prog?.00001:.001)+'" data-range-ticks data-range-stops="'+stops+'" value="'+(prog?0:free[id])+'"></label>';
 }).join('');
 for(const input of $('ranges').querySelectorAll('input')){
  input.oninput=()=>{
   auto=false;
   if(freeMode)free[input.id]=+input.value;
   else {t=step===8?1-input.value:+input.value;direction=1;run=step===3?!reduced.matches:step<=2&&t>0}
   request();
  };
 }
 $('action').hidden=freeMode||step===7;
 $('reverse').hidden=step<3||step===7||freeMode;
 $('clock').hidden=false;
}
function values(m){
 const list=[];
 const row=(name,val,color=ink)=>list.push([name,val,color]);
 if(step===1){
  row('Rozměr obalu',fmtUnit(.6*m.bodyE,'m'),blue);
  row('Vzdálenost středů',fmtUnit(1,'m'),force);
 }else if(step===2){
  row('Kladné náboje',String(count),purple);row('Elektrony',String(count),blue);
  row('Úhlový rozestup',fmt(360/count)+'^\\circ');
  row('Celkový náboj','0\\,\\mathrm C',force);
 }else if(step<=6){
  if(step!==4){row('Rychlost iontů',speedLabel(-m.w,m),purple);row('Rozestup iontů',fmtUnit(m.di,'m'),purple)}
  if(step!==5){row('Rychlost elektronů',speedLabel(m.speed,m),blue);row('Rozestup elektronů',fmtUnit(m.de,'m'),blue)}
  if(step===3||step===6)row('Náboj na metr',fmt(m.net/m.L)+'\\,e/\\mathrm m',force);
 }else{
  if(step===9)row('Drift v laboratoři',speedLabel(m.u,m),blue);
  row('Sonda vůči pozorovateli',speedLabel(m.probeSpeed,m));
  row('Hustota náboje',m.metal?fmtUnit(m.net,'C/m'):fmt(m.net/m.L)+'\\,e/\\mathrm m',purple);
  row('Elektrické pole',fmtUnit(Math.abs(m.E),'V/m'),amber);
  if(step>=8)row('Magnetické pole',fmtUnit(m.B,'T'),mag);
  row('Elektrická síla',fmtUnit(m.FE,'N'),red);
  row('Magnetická síla',fmtUnit(m.FB,'N'),mag);
  if(step!==7)row('Výsledná síla',fmtUnit(m.total,'N'),force);
 }
 const host=$('values');
 if(host.children.length!==list.length){
  host.classList.toggle('dense',list.length>4);
  host.innerHTML=list.map(()=>'<div class="read"><span></span><b></b></div>').join('');
 }
 list.forEach(([name,val,c],i)=>{
  const el=host.children[i];setText(el.firstChild,name);el.style.setProperty('--t',c);setMath(el.lastChild,val);
 });
}

const view=makeExperiment($('scene'),math);
function render(now){
 const m=experiment(step,t,free);
 if(step===1&&t>0)moved=true;
 const goal=step===1?moved:step===7||step===9||t===1;
 $('next').disabled=!goal;
 $('prev').disabled=step===1;
 setText($('next'),step===9?'Od začátku':step===8?'Volný pokus →':'Dále →');
 const atStart=t===0,atEnd=t===1;
 setText($('action'),auto?'Zastavit':atEnd?'Zopakovat':!atStart?'Pokračovat':['Zrychlit','Rozjet elektrony','Přiblížit výřez'][step-1]||(step===8?'Do laboratoře':'K elektronům'));
 setText($('clock'),run?'Zastavit čas':'Spustit čas');
 setText($('frameName'),m.w===0?'Laboratoř':m.w===m.u?'Soustava elektronů':m.w===m.v?'Soustava sondy':'Pohybující se pozorovatel');
 setText($('model'),m.metal?'Měď · skutečný drift':'Modelové rychlosti');
 if(step===9){
  for(const id of ['current','probe','observer','radius'])$(id).value=free[id];
  setMath($('currentValue'),m.metal?fmtUnit(m.I,'A'):fmtUnit(m.I*1e12,'pA'));
  setMath($('probeValue'),speedLabel(m.v,m));setMath($('observerValue'),speedLabel(m.w,m));
  setMath($('radiusValue'),fmtUnit(free.radius,m.metal?'cm':'m'));
 }else if(step!==7){
  $('progress').value=step===8?1-t:t;
  setMath($('progressValue'),step===3?Math.round(t*100)+'\\,\\%':speedLabel(step<=2?m.u:m.w,m));
 }
 values(m);
 setText($('note'),m.metal?'Skutečné hodnoty v mědi. Změny rozestupů jsou pod rozlišením kresby.':step===8&&!atEnd?'Sleduj součet sil při návratu. Kladná síla míří k vodiči.':notes[step-1]);
 const fraction=swap?ease((now-swap.start)/580):1;
 view.draw({step,t,m,ei,ii,probeX,prior:swap?.from,fraction});
 if(fraction===1)swap=null;
}
function enter(n){
 if(n<1||n>9||n>unlocked)return;
 const from=step;
 if(n===1)moved=false;
 if(n!==step&&!reduced.matches&&(n===1||step===1||Math.abs(n-step)>1)){
  $('scene').animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
 }
 if(n!==step&&!reduced.matches)swap={start:performance.now(),from};else swap=null;
 if(n===2||n===1||n===9){ii=ei=0}
 if(n===9)free=defaults(false);
 step=n;t=0;direction=1;auto=false;probeX=0;drag=null;
 run=!reduced.matches&&(step===3||step===7);
 if(n===3&&from===4){t=1;run=false}
 if(n===8&&from===9)t=1;
 setText($('chapterName'),lessons[n-1][0]);
 setText($('question'),lessons[n-1][1]);
 const keys=n===1?[[blue,'Střed částice'],['#80b8e3','Pomocný obal']]:
  [...(n===4?[]:[[purple,'Ionty']]),...(n===5?[]:[[blue,'Elektrony']]),...(n>=7?[['#bd791d','Zkušební elektron']]:[['#80b8e3','Pomocný obal']])];
 $('key').innerHTML=keys.map(([c,text])=>'<span><i style="--t:'+c+'"></i>'+text+'</span>').join('');
 $('scene').setAttribute('aria-label',n===9?'Táhni sondu svisle pro změnu vzdálenosti':'Tažením doprava ovládej průběh pokusu');
 for(const [i,b] of [...$('steps').children].entries()){
  b.disabled=i>=unlocked;
  if(i+1===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 ranges();last=0;render(performance.now());request();
}
function request(){if(!frame&&!document.hidden&&!$('guide').open)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;if(document.hidden||$('guide').open)return;
 const dt=last?Math.min(.045,(now-last)/1000)*+$('rate').value:0;last=now;
 if(auto){
  t=clamp(t+direction*dt/(step===2?4:step===1?3.5:5));
  if(t===1&&direction>0||t===0&&direction<0)auto=false;
 }
 if(run&&dt){
  const m=experiment(step,t,free),factor=dt*.95/m.unit;
  ii=(ii-factor*m.w/m.di)%count;ei=(ei+factor*m.speed/m.de)%count;
  if(step>=7){
   probeX+=factor*m.probeSpeed;
   if(Math.abs(probeX)>1.5){run=false;probeX=Math.sign(probeX)*1.5}
  }
 }
 render(now);if(run||auto||swap)request();else last=0;
}
function play(dir){
 direction=dir;
 if(step<=2)run=true;
 if(step>=4)run=false;
 auto=true;last=0;request();
}
$('action').onclick=()=>{
 if(auto){auto=false;run=false;request();return}
 if(t===1){t=0;direction=1}
 play(t===0?1:direction);
};
$('reverse').onclick=()=>play(t===0?1:t===1?-1:-direction);
$('clock').onclick=()=>{
 if(Math.abs(probeX)>=1.5)probeX=0;
 run=!run;if(run)auto=false;last=0;request();
};
$('next').onclick=()=>{
 if(step===9){enter(1);return}
 if($('next').disabled)return;
 unlocked=Math.max(unlocked,step+1);enter(step+1);
};
$('prev').onclick=()=>enter(step-1);
$('reset').onclick=()=>{ii=ei=0;enter(step)};
for(const metal of [false,true])$(metal?'metal':'fast').onclick=()=>{
 if(free.metal===metal)return;
 free=defaults(metal);probeX=0;run=false;ranges();request();
};
lessons.forEach(([name],i)=>{
 const b=document.createElement('button');b.id='ch'+(i+1);b.title=name;
 b.setAttribute('aria-label',(i+1)+'. '+name);b.textContent=i+1;b.onclick=()=>enter(i+1);$('steps').append(b);
});
const scene=$('scene');
function adjust(e){
 if(!drag)return;
 const dx=(e.clientX-drag.x)/drag.width,dy=(e.clientY-drag.y)/drag.height;
 if(step===9)free.radius=Math.max(1,Math.min(4,Math.round((drag.r+dy/.065)*100)/100));
 else if(step===7){ii=drag.ii+dx*8}
 else {t=clamp(drag.t+dx*1.65*(step===8?-1:1));if(step<=2)run=t>0}
 request();
}
scene.onpointerdown=e=>{
 if(e.button!==0)return;
 const b=scene.getBoundingClientRect();scene.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,width:b.width,height:b.height,r:free.radius,t,ii};
 auto=false;run=false;
};
scene.onpointermove=adjust;scene.onlostpointercapture=()=>drag=null;
scene.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();auto=run=false;
 const sign=['ArrowUp','ArrowRight'].includes(e.key)?1:-1;
 if(step===9)free.radius=Math.max(1,Math.min(4,free.radius-.05*sign));
 else if(step===7)ii+=sign*.05;
 else t=clamp(t+sign*.01*(step===8?-1:1));
 request();
};
const guide=$('guide');
guide.innerHTML=guide.innerHTML.replace(/\$([^$]+)\$/g,(_,s)=>math(s));
$('help').onclick=()=>{
 $('lesson').innerHTML='<h3>'+lessons[step-1][0]+'</h3><p>'+lessons[step-1][2]+'</p><p>Táhni přímo ve scéně nebo použij posuvník. Čísla nahoře tě vrátí do navštívených kroků. Tempo mění rychlost animace. Čas pohybu částic můžeš spustit samostatně.</p>';
 guide.showModal();
};
guide.onclose=()=>{last=0;request()};
document.addEventListener('visibilitychange',()=>{last=0;request()});
new ResizeObserver(request).observe($('viewport'));
enter(1);
})();
