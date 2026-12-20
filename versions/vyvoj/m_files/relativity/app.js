'use strict';
const lightSpeed=299792458,mmPerSecond=.001/lightSpeed;
// Gain applies only to the change in pitch. Opposite drifts can shorten
// the electron pitch three times as much as the initially stationary row.
const lengthGain=1e23,pitchGain=5e22;
function solve(u,v,w,r,L){
 const c=lightSpeed,root=Math.sqrt(1-w*w),g=1/root,I=-L*u*c,B=-2e-7*I/r;
 const net=L*g*w*u,E=-2e-7*c*c*net/r,q=-1.602176634e-19;
 // At metal drift speeds both 1/g and g round to 1. Rationalise
 // 1 - sqrt(1-w²) before forming the individual density corrections.
 const loss=w*w/(1+root),electronDelta=u*w-loss;
 return {g,I,B:g*B,net,E,FE:q*E,FB:-q*c*(v-w)/(1-v*w)*g*B,loss,
 ionCorrection:g*loss,electronCorrection:g*electronDelta,
 electronPitchChange:electronDelta/(1-u*w),
 plus:g,minus:-g*(1-u*w),speed:(u-w)/(1-u*w)};
}
function drawingScales({loss,electronPitchChange}){
 return {lengthScale:1-lengthGain*loss,ionScale:1-pitchGain*loss,
  electronScale:1+pitchGain*electronPitchChange};
}
// Positive current is counterclockwise, positive flux points out of the
// screen. The prescribed total flux drives an inertial, lossless current.
// Normalized time z runs from 0 to 1. Voltage is scaled to a full reversal.
function induction(from,to,z){
 const step=to-from;
 const drive=z===1?to:z===.5?(from+to)/2:from+step*(1-Math.cos(Math.PI*z))/2;
 const emf=z===1?0:step*Math.sin(Math.PI*z)/2;
 return {drive,flux:-drive,emf};
}
if(typeof module!=='undefined')module.exports=Object.assign(solve,{induction,drawingScales,mmPerSecond});
else (()=>{
const $=id=>document.getElementById(id),tex=s=>katex.renderToString(s,{output:'html'});
const names=['Mřížka','Drift','Neutralita','Dvě smyčky','Kontrakce','Hustoty','Elektrická síla','Magnetická síla'];
for(const [id,symbol] of [['flux','\\Phi'],['emf','u_{\\mathrm i}'],['current','I']]){
 $(id).previousElementSibling.innerHTML=tex(symbol);
}
const story=[
'Zapni proud a pak zvol Změnit směr proudu. Tmavá šipka ukazuje dohodnutý směr elektrického proudu. Elektrony mají záporný náboj, proto driftují opačně. Ionty kmitají kolem uzlů mřížky. Okrová stopa patří sledovanému elektronu, modrá šipka ukazuje drift elektronů. V grafu sleduj podélný posun tohoto elektronu a jeho střední složku. Po obrácení proudu se změní sklon modré čáry, okrová dál kolísá. Při průchodu koncem zobrazeného úseku pokračuje záznam bez skoku. Graf používá názorné měřítko, kladný směr je ve výchozím pohledu doprava. Tažením nebo šipkami otáčej mřížku, se Shiftem nebo dvěma prsty ji posunuj. Tlačítkem Výchozí pohled obnovíš původní natočení. Model je schéma, kvantový pohyb v kovu neřeší.',
'V podélném řezu je nahoře řada kladných iontů a dole řada elektronů. Při oddálení nahrazujeme elektrony pravidelnými značkami. Bez proudu se zastaví jejich střední pohyb. Jednotlivé elektrony se dál pohybují.',
'Znaménka na horním oblouku představují kladné ionty a elektrony uvnitř hladkého měděného vodiče. Zvol Vyvolat proud indukcí a sleduj posun záporných značek vůči kladným. Přepni na Náboje po celém obvodu a porovnej rozestupy. Počty platí vždy pro celou smyčku. Přepnutím zobrazení měníš pouze viditelnost značek. Modré značky ukazují magnetické pole kolmé ke smyčce. Křížky míří do roviny, tečky z roviny. Při změně toku '+tex('\\Phi')+' vzniká po obvodu stejně silné tečné elektrické pole '+tex('\\mathbf E')+'. Sleduj jantarovou siločáru a průběh indukovaného napětí '+tex('u_{\\mathrm i}')+'. Největší napětí v absolutní hodnotě nastává při nejrychlejší změně toku. Po ustálení toku pole '+tex('\\mathbf E')+' zanikne a proud v tomto bezeztrátovém modelu přetrvá. Změň směr proudu. Záporné elektrony zrychlují proti poli, nejprve tedy zpomalí a pak se rozběhnou opačně. Každým obloukem jich stejně mnoho přitéká a odtéká. Rozestupy v laboratoři se nemění. Skutečný odporový vodič může mít povrchové náboje a vnější elektrické pole.',
'Na kartě Dvě smyčky sleduj poloměr '+tex('R')+' a nejmenší vzdálenost os vodičů '+tex('r')+'. Zelený rámeček vymezuje šířku '+tex('2r')+'. Nejdřív se přiblíží tento výřez. Pak se při stejném měřítku zvětšuje poloměr obou smyček. Posuvníkem Poloměr smyček porovnej odstupy uprostřed a na kraji. Pro '+tex('R=2r')+' je na kraji odstup asi o polovinu větší, pro '+tex('R=100r')+' jen o jedno procento. Oblouky se tu téměř kryjí se svými rovnoběžnými tečnami. Smyčky zůstávají uzavřené. V dalším modelu nahrazujeme jejich blízké části přímými vodiči a zanedbáváme vzdálené části obvodů. Tlačítkem Celé smyčky se vrať k celku.',
'Nastav rychlost pozorovatele na '+tex('0{,}8\\,\\mathrm{mm/s}')+' a přepínej mezi laboratoří a pohybujícím se pozorovatelem. V pokusu A porovnej vzdálenost mezi první a desátou částicí. Spojnice přiřazují stejné částice, okrová šipka ukazuje zkrácení. V každé soustavě měříš oba konce současně. Při změně soustavy se mění i to, které okamžiky jsou současné. V pokusu B se do stejně dlouhého okna vejde více značek. Částice nevznikají ani se nedeformují. Kresba zvětšuje jen změnu délky a rozestupů '+tex('10^{23}')+'krát. Procento ve scéně udává skutečné zkrácení. Obrať směr pohybu při stejné velikosti rychlosti. Zkrácení se nezmění. Při nulové rychlosti zmizí.',
'Nech proběhnout přechod z laboratoře do soustavy zkušebního elektronu. Šedá úsečka je laboratorní rozestup '+tex('d_0')+'. Při stejných kladných rychlostech se fialová řada iontů zahustí, modrá řada elektronů zřídne. Porovnej obě barevné úsečky se šedými. Obrať rychlost zkušebního elektronu. Teď se zkrátí oba rozestupy, více u elektronů. Výsledný náboj je záporný. V kartách 6 až 8 je změna rozestupů v kresbě zvětšená '+tex('5\\cdot10^{22}')+'krát pro oba druhy náboje. Počty značek v okně proto ilustrují změnu hustoty. Skutečné hustoty, pole a síly odečítej v panelu.',
'V soustavě zkušebního elektronu je elektron v klidu a působí na něj elektrická síla. Zelená šipka značí sílu, jantarová elektrické pole. Při souhlasném pohybu převládá kladný náboj. Pole míří dolů, na záporný elektron působí síla vzhůru. Změň znaménko rychlosti nebo nastav nulu a sleduj směr síly.',
'V laboratoři je horní vodič neutrální. Při souhlasném pohybu přitahuje zkušební elektron magnetická síla. Přejdi k elektronu. Magnetické pole zůstává, ale na stojící elektron magneticky nepůsobí. V obou soustavách má příčná síla stejný směr. Rozdíl velikostí je při těchto rychlostech tak malý, že po zaokrouhlení vycházejí stejné hodnoty. Zvol Celé vodiče. Teď rychlost určuje drift všech dolních elektronů. Souhlasné proudy se přitahují, opačné odpuzují. Elektrické a magnetické pole jsou složky jediného elektromagnetického pole. Jejich rozdělení závisí na pozorovateli. Magnetické pole nelze vždy odstranit změnou soustavy.'
];
$('story').innerHTML=story.map((s,i)=>'<p><b>'+(i+1)+'. '+names[i]+'</b> '+s+'</p>').join('');
$('math').innerHTML='Rychlosti driftu '+tex('u')+' a sondy '+tex('v')+' jsou kladné doprava. '+tex('w')+' je rychlost pozorovatele, '+tex('c')+' rychlost světla. Čárka značí jeho soustavu. V kroku 5 je řada v laboratoři v klidu.'+
['\\gamma_w=(1-w^2/c^2)^{-1/2},\\quad L=L_0/\\gamma_w',
'\\partial_t\\lambda+\\partial_x I=0,\\quad I=-\\lambda_0 u',
"\\lambda'=\\gamma_w(\\lambda-wI/c^2),\\quad u'=\\frac{u-w}{1-uw/c^2}",
"\\lambda'_+=\\gamma_w\\lambda_0,\\quad\\lambda'_-=-\\gamma_w\\lambda_0(1-wu/c^2)",
"\\lambda'_{\\text{celk}}=\\gamma_w\\lambda_0wu/c^2",
"E'_r=\\frac{\\lambda'_{\\text{celk}}}{2\\pi\\varepsilon_0r},\\quad B_\\varphi=\\frac{\\mu_0I}{2\\pi r},\\quad B'_\\varphi=\\gamma_w B_\\varphi",
"\\mathbf F=q(\\mathbf E+\\mathbf v\\times\\mathbf B),\\quad F'_\\perp=\\gamma_v F_\\perp\\ (w=v)",
'F_{2y}/\\ell=\\mu_0 I I_2/(2\\pi r),\\quad I_2=-\\lambda_0 v'].map(s=>'<p>'+tex(s)+'</p>').join('')+
'<p>'+tex('u_{\\mathrm i}=\\oint\\mathbf E\\cdot\\mathrm d\\mathbf s=-\\frac{\\mathrm d\\Phi}{\\mathrm dt}')+'</p>'+
'Kladný směr oběhu je proti směru hodinových ručiček, kladný tok míří z roviny ven. '+tex('\\mathrm d\\mathbf s')+' je orientovaný prvek obvodu. Ve smyčce předepisujeme celkový tok a zanedbáváme odpor. Elektrony mají setrvačnost, proto je změna proudu úměrná časovému integrálu napětí. Grafy používají pro každou veličinu vlastní měřítko. Jas a směrové značky znázorňují velikost a směr pole.'+
'<p>'+tex('r_{\\text{kraj}}=r+2\\bigl(R-\\sqrt{R^2-r^2}\\bigr)')+'</p>'+
'Odstup měříme svisle ve vodorovné vzdálenosti '+tex('r')+' od středu výřezu. Každý z oblouků se od své tečny vzdálí o '+tex('R-\\sqrt{R^2-r^2}')+'. Při porovnávání různých poloměrů sledujeme značky v místním výřezu, jejich počet neudává celkový náboj větší smyčky.<br><br>'+
'<p>'+tex('\\frac{L_0-L}{L_0}=\\frac{(w/c)^2}{1+\\sqrt{1-(w/c)^2}}')+'</p>'+
'Rozestupy iontů a elektronů měříme v podélném směru. Pro ionty platí '+tex("d'_+=d_0/\\gamma_w")+', pro elektrony '+tex("d'_-=d_0/[\\gamma_w(1-wu/c^2)]")+'. Kresba zvětšuje rozdíl od laboratorního rozestupu '+tex('d_0')+'. Ve výpočtu zůstávají všechny rychlosti i hustoty skutečné. Počítáme středy značek uvnitř okna včetně levé hrany a bez pravé. Při pohybu může počet kolísat o jednu značku.<br><br>'+
'Vlastní délka je '+tex('L_0')+', čas a poloha jsou '+tex('t,x')+'. Proud je tok náboje, '+tex('\\lambda')+' náboj na délku. Pro měděný vodič průřezu '+tex('1\\,\\mathrm{mm^2}')+' je kladná laboratorní hustota přibližně '+tex('\\lambda_0=13600\\,\\mathrm{C/m}')+'. Vzdálenost os je '+tex('r')+', délka úseku '+tex('\\ell')+'. Počítáme pouze pole horního nekonečného vodiče ve vakuu s permitivitou a permeabilitou '+tex('\\varepsilon_0,\\mu_0')+'. Radiální směr je dole od vodiče, kladná svislá síla nahoru, kladné magnetické pole z obrazovky. Sonda má náboj '+tex('q=-e')+'. Šipky ukazují směr. Rychlost animace je upravena pro pozorování pohybu.';
let k=0,paused=false,on=false,ringOn=false,zoom=false,moving=false,whole=false;
let t=0,boost=0,phase=0,drive=0,offset=0,direction=1;
let view=0,goal=0,pace=1,fade=1,jump=false,autoOpen=0,pairView=0;
let pulse={from:0,to:0,z:1},growth=0,autoGrow=false,holdPair=false,exposure=+$('exposure').value;
const loopRatio=()=>2*50**Math.max(0,growth);
const C=$('scene');
const scene=createRelativityScene(C,$('marks'),()=>k===0);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let refresh=true;
const observer=new ResizeObserver(()=>{refresh=true});
observer.observe(C);
observer.observe($('trace'));
observer.observe($('flux'));
const fmt=x=>x===0?'0':Number(x.toPrecision(4)).toString().replace('.', '{,}').replace(/e\+?(-?\d+)/,'\\cdot10^{$1}');
const gains={lengthGain:fmt(lengthGain).replace(/^1\\cdot/,''),pitchGain:fmt(pitchGain)};
function state(h){
 const U=+$('u').value/100,V=+$('v').value/100,R=+$('r').value,L=13600;
 const a=U*mmPerSecond,b=V*mmPerSecond,w=h*b;
 return {U,V,R,L,b,w,...solve(a,b,w,R/100,L)};
}
function update(){
 refresh=true;
 const {U,V,R}=state(boost);
 const velocity=x=>tex(fmt(x)+'\\,\\mathrm{mm/s}');
 $('uo').innerHTML=velocity(U);$('vo').innerHTML=velocity(V);$('ro').innerHTML=tex(R+'\\,\\mathrm{cm}');
 $('ul').innerHTML='Drift '+tex('u');$('vl').innerHTML=(whole?'Dolní drift ':k===4?'Pozorovatel ':'Elektron ')+tex('v');
 const running=k===2?ringOn:on;
 const question=[
  on?'Změň směr proudu. Jak se změní drift?':'Zapni proud. Zmizí neuspořádaný pohyb?',
  on?'Porovnej směr proudu s driftem elektronů.':'Zapni proud. Kam se posouvá řada elektronů?',
  ringOn?'Obrať proud. Kdy se tok mění nejrychleji?':'Vyvolej proud indukcí. Změní se rozestupy?',
  zoom?'Jak se při zvětšení poloměru mění odstup na kraji?':'Porovnej poloměr smyček s jejich odstupem.',
  moving?'Změň rychlost a sleduj zkrácení řady.':'Přepni se k pohybujícímu se pozorovateli.',
  moving?'Porovnej nové rozestupy s laboratorními.':'Přejdi do soustavy zkušebního elektronu.',
  'Změň směr pohybu elektronu. Kam míří síla?',
  whole?'Změň směr proudu ve spodním vodiči.':'Porovnej síly v obou soustavách.'
 ];
 $('question').textContent=question[k];
 C.classList.toggle('rotate',!k);C.tabIndex=k?-1:0;
 C.setAttribute('aria-label',k?names[k]:'Prostorová mřížka. Tažením nebo šipkami otáčejte.');
 const key='<span><i>+</i>Ionty</span><span><i class="electron">−</i>Elektrony</span>';
 const titles=[key+'<span><i class="trail"></i>Stopa</span>',key,'Elektromagnetická indukce','Dvě proudové smyčky'];
 const head=$('sceneHead');
 if(k===4){
  if(!head.querySelector('button'))head.replaceChildren();
  for(const [i,name] of ['Laboratoř','Pohybující se pozorovatel'].entries()){
   const button=head.children[i]||head.appendChild(document.createElement('button'));
   button.textContent=name;button.setAttribute('aria-pressed',moving===!!i);
   button.onclick=()=>{autoFrame=0;moving=!!i;update()};
  }
 }else head.innerHTML=titles[k]??(whole?'Oba vodiče v laboratoři':moving?'Soustava elektronu':'Laboratoř');
 const visibility={home:!k,travel:k<2,reverse:k<=3||whole,power:k<3,zoom:k===3,pulse:k===2,exposure:k===2,radius:k===3&&zoom,
  frame:k>=5&&k!==6&&!whole,both:k===7,u:k>=5,v:k>=4,r:k>=6,
  density:k>=5,field:k>=6&&!whole,force:k>=6&&!whole};
 for(const [id,show] of Object.entries(visibility)){
  const el=$(id);(el.closest('label')||el).hidden=!show;
 }
 $('prev').disabled=!k;$('next').disabled=k===7;
 $('power').textContent=k===2?(running?'Zastavit proud indukcí':'Vyvolat proud indukcí'):running?'Vypnout proud':'Zapnout proud';
 $('reverse').disabled=whole?V===0:k!==3&&!running;
 $('reverse').textContent=whole?'Změnit směr dolního proudu':'Změnit směr proudu';
 $('zoom').textContent=zoom?'Celé smyčky':'Přiblížit oblouky';
 $('frame').textContent=moving?'Přejít do laboratoře':'Přejít k elektronu';
 $('both').textContent=whole?'Jeden elektron':'Celé vodiče';
 $('run').textContent=paused?'Spustit':'Pozastavit';
 [...$('chapters').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===k));
 readout();
}
function readout(){
 const {L,b,I,ionCorrection,electronCorrection,loss,net,E,B,FE,FB,speed}=state(boost);

 const rows=[],row=(symbol,x,unit='')=>rows.push(tex(symbol+'='+fmt(x)+(unit?'\\,\\mathrm{'+unit+'}':'')));
 if(k===0)rows.push('Tažením otáčej mřížku',tex(on?'\\langle\\mathbf v\\rangle=\\mathbf v_{\\mathrm d}':'\\langle\\mathbf v\\rangle=\\mathbf 0'));
 if(k===1)rows.push('Střední pohyb',tex('\\lambda_++\\lambda_-=0'));
 if(k===2)rows.push(tex('u_{\\mathrm i}=-\\mathrm d\\Phi/\\mathrm dt'),tex('N_+=N_-=32'),tex('\\lambda_++\\lambda_-=0'));
 if(k===3){
  const ratio=loopRatio(),detail=zoom&&view===4;
  const title=detail?(ratio>=25?'Téměř rovnoběžné úseky':'Blízké oblouky'):zoom?'Přiblížení výřezu':'Dvě proudové smyčky';
  const head=$('sceneHead');
  if(head.dataset.title!==title||!head.textContent.includes(title)){
   head.innerHTML=title+(detail&&ratio>=25?' '+tex('R\\gg r'):'');head.dataset.title=title;
  }
  $('radius').disabled=!detail;
  $('radius').value=Math.round(1000*Math.max(0,growth));
  $('radiusValue').innerHTML=tex('R='+fmt(ratio)+'r');
  $('radius').setAttribute('aria-valuetext',ratio.toLocaleString('cs-CZ',{maximumFractionDigits:2})+' násobek odstupu');
  if(detail){
   const excess=2/(ratio+Math.sqrt(ratio*ratio-1));
   rows.push('Odstup uprostřed '+tex('r'),'Na kraji '+tex('r_{\\text{kraj}}\\approx '+fmt(1+excess)+'r'),
    'Rozdíl '+tex(fmt(Math.round(1000*excess)/10)+'\\,\\%'));
  }else if(view<=3||ratio===2)rows.push('Poloměr '+tex('R=2r'),'Šířka výřezu '+tex('2r'));
  rows.push('Souhlasné proudy '+tex('I_1=I_2'));
 }
 if(k===4){
  rows.push('Skutečné hodnoty');
  row('\\gamma-1',ionCorrection);
  row('(L_0-L)/L_0',loss);
 }
 if(k<4){
  const sign=k===2?Math.sign(drive):k===3||on?direction:0;
  if(!sign)rows.push('Bez proudu');
  else if(k===2){
   rows.push(sign>0?'Proud proti směru hodinových ručiček':'Proud po směru hodinových ručiček',
    sign>0?'Elektrony po směru hodinových ručiček':'Elektrony proti směru hodinových ručiček');
  }else if(k!==0){
   rows.push(sign>0?'Proud doleva · drift doprava':'Proud doprava · drift doleva');
  }
 }

 if(k>=5){
 if($('density').checked){
  const correction=x=>x?(x>0?'+':'')+fmt(x):'';
  rows.push(tex('\\lambda_+/\\lambda_0=1'+correction(ionCorrection)),
   tex('\\lambda_-/\\lambda_0=-1'+correction(electronCorrection)));
  row('\\lambda_{\\text{celk}}',net,'C/m');
 }
 if(k===5)row("u_{\\text{poz}}",speed/mmPerSecond,'mm/s');
 if(whole){row('I',I,'A');row('I_2',-L*b*lightSpeed,'A');row('F_{2y}/\\ell',B*L*b*lightSpeed,'N/m')}
 else if(k>=6){
 if($('field').checked){row('E_y',E,'V/m');if(k===7)row('B_z',B,'T')}
 if($('force').checked){row('F_{Ey}',FE,'N');if(k===7){row('F_{By}',FB,'N');row("F'_y",state(1).FE,'N');row('F_{y,\\text{lab}}',state(0).FB,'N')}}
 }}
 $('read').innerHTML=rows.join('<br>');
}
// Geometric keyframes: crystal, section, ring, two rings, parallel sections,
// neutral length gauge, transformed densities, electric and magnetic forces.
const seconds=[1.35,2.7,3.8,3.35,1.15,1.15,1.28,1.25];
let gaugePhase=0,ionPhase=0,electronPhase=0,probe=0,last=0,raf,autoFrame=0;
function focusLoops(detail){
 zoom=detail;autoOpen=0;holdPair=false;pace=1;goal=detail?4:3;
 autoGrow=detail&&!reduced.matches;
 if(detail&&view<=3)growth=reduced.matches?1:-.22;
}
function go(i){
 const from=k;
 if(i<0||i>7||i===k&&last)return;
 k=i;whole=false;
 moving=i===4||i===6||i===5&&from===6;
 // First show the identical laboratory pitches, then change observer.
 autoFrame=i===5&&!moving&&!reduced.matches?1.15:0;
 if(i===2&&from<2){ringOn=false;drive=0;pulse={from:0,to:0,z:1}}
 holdPair=autoGrow=false;zoom=i===3&&from>3;
 autoOpen=i===3&&!zoom&&!reduced.matches?2.8:0;
 if(i===3&&view<=3)growth=0;
 if(zoom&&view>=5)growth=1;
 goal=zoom?4:i>3?i+1:i;
 // Distant jumps dissolve between two live vector renders. Neighbouring
 // steps traverse the same path in reverse when the student goes back.
 pace=from<=3&&i<=3&&Math.abs(i-from)>1?1.7:1;
 if(Math.abs(i-from)>1&&!(from<=3&&i<=3)){
  jump=true;fade=0;view=goal;boost=i===6?1:0;pairView=0;
 }
 update();
}
names.forEach((s,i)=>{
 const el=document.createElement('button');el.textContent=(i+1)+'. '+s;
 el.onclick=()=>go(i);$('chapters').append(el);
});
const actions={
 home:()=>scene.reset(),run:()=>{paused=!paused;holdPair=paused&&k===3},
 power:()=>{if(k===2)ringOn=!ringOn;else on=!on},
 zoom:()=>focusLoops(!zoom),
 frame:()=>{autoFrame=0;moving=!moving},
 both:()=>{whole=!whole;moving=false},
 reverse:()=>{if(whole)$('v').value=-Number($('v').value);else direction*=-1}
};
for(const [id,action] of Object.entries(actions))$(id).onclick=()=>{action();update()};
$('next').onclick=()=>go(k+1);$('prev').onclick=()=>go(k-1);
$('help').onclick=()=>$('guide').showModal();
document.querySelector('aside').oninput=e=>{
 if(e.target===$('radius')){autoGrow=false;growth=+e.target.value/1000}
 update();
};
const approach=(x,target,s)=>x+Math.max(-s,Math.min(s,target-x));
function draw(now){
 const dt=Math.min(.08,(now-last)/1000),h=paused?0:dt;last=now;
 raf=requestAnimationFrame(draw);
 const motion=reduced.matches?20:dt;
 const reveal=+$('exposure').value;
 if(paused&&!refresh&&!scene.dirty&&exposure===reveal&&(holdPair||view===goal&&boost===+moving&&pairView===+whole&&fade===1))return;
 exposure=approach(exposure,reveal,motion/1.2);
 refresh=false;
 const lastView=view,lastGrowth=growth;
 if(view!==goal&&!holdPair){
  const leg=view<goal?Math.floor(view):Math.ceil(view)-1;
  view=approach(view,goal,motion*(leg===2||leg===3?1:pace)/seconds[leg]);
 }else if(autoOpen&&view===3){
  autoOpen=Math.max(0,autoOpen-h);
  if(!autoOpen){focusLoops(true);update()}
 }else if(autoGrow&&view===4){
  growth=approach(growth,1,h/5);
  if(growth===1)autoGrow=false;
 }
 if(view<=3&&goal<=3)growth=0;
 fade=approach(fade,1,motion/.72);
 if(autoFrame&&view===6&&fade===1&&boost===0){
  autoFrame=Math.max(0,autoFrame-h);
  if(!autoFrame){moving=true;update()}
 }
 // Let the reference row appear before the first change of observer.
 const previousBoost=boost,previousDrive=drive;
 const startContraction=k!==4||view===5&&fade===1;
 boost=approach(boost,+(moving&&startContraction),motion/(k===4||k===5&&view===6?2.1:1.04));
 pairView=approach(pairView,+whole,motion/.68);
 const rate=on?43*direction:0;
 if(k<2||view<1){t+=h;offset+=rate*h}
 const ringTarget=ringOn?direction:0;
 if(k===2&&pulse.to!==ringTarget)pulse={from:drive,to:ringTarget,z:0};
 if(k===2&&view===2&&pulse.z<1)pulse={...pulse,z:Math.min(1,pulse.z+h/3.8)};
 const field=induction(pulse.from,pulse.to,pulse.z);
 drive=field.drive;
 if(view<2)phase+=rate*h/60*(1-Math.max(0,view-1));
 else if(view<4.99){
  const handover=Math.min(1,view-2);
  phase+=h*(drive+(direction-drive)*handover)*1.6;
 }
 const m=state(boost),scales=drawingScales(m);
 if(view>=4){
  // Keep the phase at the centre fixed when pitch changes. Applying modulo
  // to the accumulated travel in pixels would make long-running rows jump.
  const step=h*135/60;
  gaugePhase=(gaugePhase-m.V*boost*step/scales.lengthScale)%1;
  ionPhase=(ionPhase-m.V*boost*step/scales.ionScale)%1;
  electronPhase=(electronPhase+m.speed/mmPerSecond*step/scales.electronScale)%1;
  probe+=(m.b-m.w)/(1-m.b*m.w)/mmPerSecond*h*135;
 }
 if(previousBoost!==boost||k===2&&Math.sign(previousDrive)!==Math.sign(drive)||
    k===3&&(view===4&&lastView!==4||lastGrowth!==growth&&(growth===0||growth===1||Math.floor(growth*100)!==Math.floor(lastGrowth*100))))readout();
 const shrink=fmt(100*m.loss)+'\\,\\%';
 scene.render({...m,...scales,k,t,h,rate,offset,on,direction,...field,pulse,phase,moving,exposure,ratio:loopRatio(),
  gaugePhase,ionPhase,electronPhase,probe,boost,pairView,view,shrink,jump,fade,...gains,
  showDensity:$('density').checked,showField:$('field').checked,showForce:$('force').checked});
 jump=false;
}
go(0);
raf=requestAnimationFrame(draw);

window.HiFyzikoFusionDispose=()=>{observer.disconnect();cancelAnimationFrame(raf)};
})();
