(()=>{'use strict';
const animated=new Set(['princip','kotva','rozbeh','komutace','pwm','univerzalni','bldc','bldc-poloha']);
window.DCVisualUI={mount(app,entry,entries,index){
 if(entry.id==='dc03-schema')return window.DCDrive.mount(app,entry);
 if(['dc08-rizeni','dc11-brzdeni'].includes(entry.id))return window.DCOperating.mount(app,entry,entry.id.split('-')[1]);
 if(entry.id==='dc19-vinuti-komutace')return window.DCWindingCommutation.mount(app,entry);
 if(entry.id==='dc06-komutace')return window.DCCommutation.mount(app,entry);
 if(entry.id==='dc15-bldc')return window.DCBLDC.mount(app,entry);
 if(entry.id==='dc02-kotva')return window.DCArmature.mount(app,entry);
 if(entry.standaloneField)return window.DCComposition.mount(app,entry);
 if(entry.simplePrinciple)return window.DCSimpleUI.mount(app,entry);
 const standalone=!!entry.standaloneField,kind=entry.visualKind||entry.id.replace(/^dc\d+-/,''),cfg=DCVisual.configs[kind],defaults={commutationAngle:null,mode:standalone?'explore':'run',fieldView:standalone?'unrolled':'section',probe:1,position:kind==='komutace'?.45:kind==='princip'&&!standalone?.1:.12,amount:kind==='pwm'?.55:kind==='princip'&&!standalone?.35:.75,flux:1,excitation:true,armature:true,compensation:true,time:0,omega:0,inertia:1.8,field:true,armatureReaction:true,interpoles:true,sparks:true,sparkRemaining:0,sparkSide:'left',forces:true,currents:true,coil:true,step:0,playing:false},state={...defaults};
 let frame=0,last=0,lastPaint=0,dirty=true,disposed=false,previousContact=null,previousPosition=state.position;
 app.classList.add('module-window-host');
 const transport=`<div class="dc-transport">${animated.has(kind)?'<button id="dc-play" aria-pressed="false">▶ Animovat</button>':''}<button id="dc-reset">Výchozí stav</button></div>`;
 const stepTabs=`<div class="learning-tabs" role="group" aria-label="Kroky výkladu">${(entry.steps||[]).map((s,i)=>`<button data-dc-step="${i}" aria-pressed="${i===0}">${s}</button>`).join('')}</div>`;
 app.innerHTML=`<div class="workspace learning-workspace uniform-module-layout dc-workspace ${kind==='princip'?'dc-princip-workspace':kind==='bldc-poloha'?'dc-bldc-position':''}"><div class="modulehead"><a class="back" href="#group-dc">← Stejnosměrné stroje</a><span class="num">${entry.num}</span><h1>${entry.title}</h1>${entry.draft?'<span class="badge">Rozpracováno</span>':''}<div class="actions">${kind==='princip'?'<select id="dc-mode" aria-label="Režim"><option value="run">Chod stroje</option><option value="explore">Průzkum polí</option></select><select id="dc-view" aria-label="Pohled na pole"><option value="section">Řez strojem</option><option value="unrolled">Rozvinutí obvodu</option></select><button id="dc-play" aria-pressed="false">▶ Spustit pomalu</button><button id="dc-reset">Výchozí stav</button>':''}<button id="dc-full">Celá obrazovka</button></div></div>${['princip','bldc-poloha'].includes(kind)?'':`<div class="dc-intro"><p class="learning-lead">${entry.description}</p></div>`}${['princip','bldc-poloha'].includes(kind)?'':`<div class="dc-toolbar">${stepTabs}${transport}</div>`}<div class="dc-controls"><label>${cfg[0]}<output id="dc-position-value"></output><input id="dc-position" type="range" min="0" max="1" step="0.002" value="${state.position}"></label><label><span id="dc-amount-label">${cfg[1]}</span><output id="dc-amount-value"></output><input id="dc-amount" type="range" min="${kind==='pwm'?.1:kind==='bldc-poloha'?0:['princip','reakce','kompenzace'].includes(kind)?-1.4:.15}" max="${kind==='pwm'?.9:1.4}" step="0.01" value="${state.amount}"></label>${kind==='princip'?'<label>Budicí proud<output id="dc-flux-value"></output><input id="dc-flux" type="range" min="-1.5" max="1.5" step="0.01" value="1"></label><label><span id="dc-inertia-label">Setrvačnost</span><output id="dc-inertia-value"></output><input id="dc-inertia" type="range" min="0.3" max="6" step="0.1" value="1.8"></label><div class="dc-layer-controls">':''}<label class="dc-field-control"><input id="dc-field" type="checkbox" checked>Magnetické siločáry</label>${kind==='princip'?'<label class="dc-field-control"><input id="dc-reaction" type="checkbox" checked>Pole kotvy</label><label class="dc-field-control"><input id="dc-forces" type="checkbox" checked>Síly</label><label class="dc-field-control"><input id="dc-currents" type="checkbox" checked>Proudy vodičů</label><label class="dc-field-control"><input id="dc-coil" type="checkbox" checked>Sledovaná cívka</label><label class="dc-field-control"><input id="dc-sparks" type="checkbox" checked>Ukázka jiskření</label><label class="dc-field-control"><input id="dc-interpoles" type="checkbox" checked>Pole pomocných pólů</label><label class="dc-field-control"><input id="dc-excitation" type="checkbox" checked>Pole buzení</label><label class="dc-field-control"><input id="dc-compensation" type="checkbox" checked>Pole kompenzace</label></div>':'<span class="dc-controls-note">Změňte parametr a porovnejte propojené pohledy.</span>'}${kind==='bldc-poloha'?transport:''}</div><div class="dc-visual-grid"><section class="learning-panel dc-scene-panel"><div class="dc-panel-heading"><h2 id="dc-scene-title"></h2><span id="dc-formula" class="dc-panel-equation"></span></div><svg id="dc-scene" data-plain-svg viewBox="0 0 900 570" role="img" aria-label="${entry.title}: technická kresba"></svg></section>${kind==='bldc-poloha'?'<section class="learning-panel dc-scene-panel dc-bridge-panel"><h2>Spínání a proudová cesta</h2><svg id="dc-bridge" data-plain-svg viewBox="524 19 519 415" role="img" aria-label="Tranzistorový můstek a spínací logika"></svg></section>':''}<div class="dc-charts">${[0,1].map(i=>`<section class="learning-panel dc-chart-panel"><h2 id="dc-chart-title-${i}"></h2><svg id="dc-chart-${i}" data-plain-svg viewBox="0 0 540 234" role="img" aria-label="Graf k tématu ${entry.title}"></svg><div class="dc-chart-legend" id="dc-legend-${i}"></div></section>`).join('')}</div></div><strong id="dc-step-title"></strong><p id="dc-step-text"></p><div class="dc-bottom"><p id="dc-model-note"></p>${kind==='princip'?'':`<details class="learning-explanation"><summary>Vysvětlení modelu</summary><p>${entry.experiment} ${entry.observe}</p><p>Pole je lineární numerický model s vyhlazenými rotorovými drážkami a zvětšenou vzduchovou mezerou. Sycení pole se zde nepočítá. V principu je mechanika modelem s předepsaným proudem: ${DCVisual.tex('J\\frac{\\mathrm d\\omega}{\\mathrm dt}=\\Phi i_a-0{,}35\\omega')} v poměrných veličinách. Ruční natočení rotor podrží; tlačítko Spustit pohyb jej uvolní. Pauza zastaví čas simulace, nevypíná proud. Grafy používají poměrné veličiny; omezení konkrétního modelu je uvedeno pod kresbou.</p></details>`}</div></div>`;
 if(kind==='princip'||kind==='bldc-poloha')window.MachineSound?.mount(app);let previousSoundSector=null;
 const $=id=>app.querySelector('#'+id),hasField=['princip','kotva','rozbeh','reakce','kompenzace','seriovy','univerzalni','bldc','bldc-poloha'].includes(kind);
 app.querySelector('.dc-field-control').hidden=!hasField;
 if(!standalone&&kind==='princip')for(const id of ['dc-reaction','dc-excitation','dc-compensation','dc-interpoles'])$(id).closest('label').hidden=true;
 if(standalone){for(const id of ['dc-amount','dc-forces','dc-coil','dc-sparks'])$(id).closest('label').hidden=true;}
 if(['schema','seriovy','bilance'].includes(kind))$('dc-position').closest('label').hidden=true;
 if(kind==='bldc-poloha'){$('dc-amount').closest('label').hidden=true;$('dc-amount').closest('label').style.display='none';}
 if(kind==='bldc-poloha'){
  const button=document.createElement('button');button.id='dc-hold-phase';button.textContent='Podržet dvojici fází';button.setAttribute('aria-pressed','false');app.querySelector('.dc-transport').prepend(button);
  button.onclick=()=>{state.commutationAngle=state.commutationAngle===null?state.position*2*Math.PI:null;state.omega=0;dirty=true;};
  const svg=$('dc-scene');let drag=null;const point=e=>{const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());};
  svg.style.touchAction='none';
  svg.onpointerdown=e=>{if(e.button!==0||state.step===2)return;const p=point(e);if(!p||Math.hypot(p.x-265,p.y-282)>147||Math.hypot(p.x-265,p.y-282)<12)return;e.preventDefault();drag={id:e.pointerId,a:Math.atan2(282-p.y,p.x-265)};state.playing=false;state.omega=0;svg.setPointerCapture(e.pointerId);dirty=true;};
  svg.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const p=point(e);if(!p||Math.hypot(p.x-265,p.y-282)<12)return;const a=Math.atan2(282-p.y,p.x-265),d=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));state.position=(state.position+d/(2*Math.PI)+1)%1;drag.a=a;dirty=true;};
  const end=e=>{if(drag?.id!==e.pointerId)return;drag=null;if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);state.playing=true;last=0;dirty=true;};
  svg.onpointerup=end;svg.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;state.playing=false;}};svg.onlostpointercapture=()=>{drag=null;};
 }

 function render(){
  if(kind==='bldc-poloha'){const sector=Math.floor((((state.commutationAngle??state.position*2*Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/3));if(previousSoundSector!==null&&sector!==previousSoundSector)window.MachineSound?.play('switch');previousSoundSector=sector;const held=state.commutationAngle!==null;$('dc-hold-phase').setAttribute('aria-pressed',String(held));$('dc-hold-phase').textContent=held?'Dvojice držena · uvolnit':'Podržet dvojici fází';$('dc-hold-phase').hidden=state.step===2;$('dc-hold-phase').style.display=state.step===2?'none':'';}
  if(kind==='princip'&&!standalone){const contact=DCMachineArt.brushContact(-state.position*2*Math.PI);if(state.sparks&&previousContact?.shorted&&!contact.shorted&&state.position!==previousPosition&&Math.abs(state.amount)>.001){const delta=Math.atan2(Math.sin((state.position-previousPosition)*2*Math.PI),Math.cos((state.position-previousPosition)*2*Math.PI));state.sparkSide=delta>=0?'left':'right';state.sparkRemaining=.42;window.MachineSound?.play();}previousContact=contact;previousPosition=state.position;}

  app.classList.toggle('dc-explore',kind==='princip'&&state.mode==='explore');
  app.querySelector('.dc-field-control').hidden=!hasField||(kind==='bldc-poloha'&&state.step===2);
  $('dc-amount-label').textContent=kind==='bldc-poloha'&&state.step===2?'Proud napájení':kind==='brzdeni'&&state.step===2?'Brzdný odpor':cfg[1];
  const chart=$('dc-chart-0');
  const plotWidth=kind==='bldc-poloha' && chart.clientWidth>0
   ?Math.min(820,Math.max(540,Math.round(235*chart.clientWidth/Math.max(1,chart.clientHeight)))):540;
  const plotHeight=kind==='bldc-poloha'&&chart.clientWidth>0&&chart.clientHeight>0
   ?Math.max(145,Math.round(plotWidth*chart.clientHeight/chart.clientWidth)):234;
  const r=DCVisual.render(kind,state,state.step,plotHeight,plotWidth); const scene=$('dc-scene');
  $('dc-scene-title').textContent=r.panels?'Rotor a Hallovy sondy':r.mainTitle;
  if(kind==='bldc-poloha'){
   scene.setAttribute('viewBox',r.panels?'0 34 525 494':'0 0 900 570');
   const bridge=$('dc-bridge');bridge.innerHTML=r.panels?.circuit??'';
   if(bridge.parentElement)bridge.parentElement.hidden=!r.panels;
  }
  scene.innerHTML=r.panels?.rotor??r.scene;
  r.charts.forEach((c,i)=>{$('dc-chart-title-'+i).textContent=c.title;const plot=$('dc-chart-'+i);if(kind==='bldc-poloha')plot.setAttribute('viewBox','0 0 '+plotWidth+' '+plotHeight);plot.innerHTML=c.svg;$('dc-legend-'+i).innerHTML=c.legend;});
  $('dc-step-title').textContent=standalone?'Skládání polí':kind==='princip'?'Proud, pole a pohyb':entry.steps[state.step];$('dc-step-text').textContent=kind==='princip'?(state.mode==='explore'?'Vyberte vinutí a měňte zkušební proud. Rotor stojí.':'Spusťte pohyb, měňte proud kotvy, buzení a setrvačnost.'):entry.text[state.step];$('dc-formula').innerHTML=DCVisual.tex(entry.formula);$('dc-model-note').textContent=r.note;
  const angle=['princip','kotva','reakce','kompenzace','bldc','bldc-poloha'].includes(kind),pos=angle?(state.position*360).toFixed(0)+'^{\\circ}':(state.position*(kind==='rozbeh'?10:1)).toFixed(2).replace('.','{,}');
  $('dc-position-value').innerHTML=DCVisual.tex(pos);$('dc-amount-value').innerHTML=DCVisual.tex(state.amount.toFixed(2).replace('.','{,}')+(kind==='pwm'?'':'\\,\\mathrm{p.u.}'));
  if(kind==='princip'){const explore=state.mode==='explore';$('dc-mode').value=state.mode;$('dc-view').hidden=true;$('dc-mode').hidden=true;$('dc-play').hidden=standalone;$('dc-view').value=state.fieldView;$('dc-play').disabled=explore;$('dc-inertia-label').textContent=explore?'Zkušební proud':'Setrvačnost';$('dc-inertia').min=explore?-1.5:.3;$('dc-inertia').max=explore?1.5:6;for(const id of ['dc-reaction','dc-excitation','dc-compensation','dc-interpoles'])$(id).disabled=!explore;$('dc-flux').value=state.flux;$('dc-flux-value').innerHTML=DCVisual.tex(state.flux.toFixed(2).replace('.','{,}')+'\\,\\mathrm{p.u.}');$('dc-inertia').value=state.mode==='explore'?state.probe:state.inertia;$('dc-inertia-value').innerHTML=DCVisual.tex((state.mode==='explore'?state.probe:state.inertia).toFixed(1).replace('.','{,}')+'\\,\\mathrm{p.u.}');}
  $('dc-position').value=state.position;$('dc-amount').value=state.amount;
  app.querySelectorAll('[data-dc-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.dcStep===state.step)));
  if($('dc-play')){$('dc-play').textContent=state.playing?'Ⅱ Pozastavit':kind==='princip'?'▶ Spustit pomalu':'▶ Animovat';$('dc-play').setAttribute('aria-pressed',String(state.playing));}dirty=false;
 }
 for(const [id,key]of [['dc-position','position'],['dc-amount','amount']])$(id).oninput=()=>{state[key]=+$(id).value;if(key==='position'){state.playing=false;state.omega=0;}dirty=true;};
 const layers=[['dc-reaction','armatureReaction'],['dc-sparks','sparks'],['dc-forces','forces'],['dc-currents','currents'],['dc-coil','coil'],['dc-interpoles','interpoles'],['dc-excitation','excitation'],['dc-compensation','compensation']];
 if(kind==='princip'){

  $('dc-legend-1').onclick=e=>{const button=e.target.closest('[data-comm-phase]');if(!button)return;const offset={before:.052+.02,during:.006,after:-.052+.012-.02}[button.dataset.commPhase];if(offset===undefined)return;const theta=-Math.PI/4+offset;state.position=(((-theta/(2*Math.PI))%1)+1)%1;state.playing=false;state.omega=0;dirty=true;};
  $('dc-mode').onchange=()=>{state.mode=standalone?'explore':'run';state.playing=false;state.omega=0;dirty=true;};
  $('dc-flux').oninput=()=>{state.flux=+$('dc-flux').value;dirty=true;};
  $('dc-inertia').oninput=()=>{state[state.mode==='explore'?'probe':'inertia']=+$('dc-inertia').value;dirty=true;};
  for(const [id,key]of layers)$(id).onchange=()=>{state[key]=$(id).checked;dirty=true;};
  const svg=$('dc-scene');let drag=null;
  const point=e=>{const matrix=svg.getScreenCTM();if(!matrix)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(matrix.inverse());};
  const angle=p=>Math.atan2(p.y-280,p.x-278);
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;svg.classList.remove('dc-dragging');if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);};
  svg.onpointerdown=e=>{if(state.mode==='explore'&&state.fieldView==='unrolled')return;if(e.button!==0||drag)return;const p=point(e);if(!p)return;const r=Math.hypot(p.x-278,p.y-280);if(r>145.6||r<12)return;e.preventDefault();drag={id:e.pointerId,angle:angle(p)};state.playing=false;state.omega=0;dirty=true;svg.setPointerCapture(e.pointerId);svg.classList.add('dc-dragging');};
  svg.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const p=point(e);if(!p||Math.hypot(p.x-278,p.y-280)<12)return;const a=angle(p),delta=Math.atan2(Math.sin(a-drag.angle),Math.cos(a-drag.angle));drag.angle=a;state.position=((state.position+delta/(2*Math.PI))%1+1)%1;dirty=true;};
  svg.onpointerup=end;svg.onpointercancel=end;svg.onlostpointercapture=e=>{if(drag&&e.pointerId===drag.id){drag=null;svg.classList.remove('dc-dragging');}};
 }

 $('dc-field').onchange=()=>{state.field=$('dc-field').checked;dirty=true;};
 if($('dc-play'))$('dc-play').onclick=()=>{if(kind==='princip'&&state.mode==='explore')return;state.playing=!state.playing;last=0;dirty=true;};
 $('dc-reset').onclick=()=>{Object.assign(state,defaults);previousContact=null;previousPosition=state.position;state.history=[];$('dc-field').checked=true;if(kind==='princip')for(const [id,key]of layers)$(id).checked=state[key];dirty=true;};
 app.querySelectorAll('[data-dc-step]').forEach(b=>b.onclick=()=>{state.step=+b.dataset.dcStep;dirty=true;});
 $('dc-full').onclick=()=>{document.body.classList.toggle('fullscreen');window.dispatchEvent(new Event('resize'));};
 const chartResize=kind==='bldc-poloha'&&typeof ResizeObserver==='function'?new ResizeObserver(()=>{dirty=true;}):null;
 chartResize?.observe($('dc-chart-0'));
 render();
 function tick(now){if(disposed)return;if(!document.hidden){if(state.sparkRemaining>0){state.sparkRemaining=Math.max(0,state.sparkRemaining-(last?Math.min(.06,(now-last)/1000):0));dirty=true;}if(state.playing){const dt=last?Math.min(.06,(now-last)/1000):0;if(kind==='princip')DCVisual.principleStep(state,dt*.3);else if(kind==='bldc-poloha'&&state.step!==2)DCVisual.bldcStep(state,dt);else state.position+=dt/(kind==='rozbeh'?12:10);if(state.position>1){if(['rozbeh','komutace'].includes(kind)){state.position=1;state.playing=false;}else state.position%=1;}dirty=true;}if(dirty&&now-lastPaint>65){render();lastPaint=now;}}last=now;frame=requestAnimationFrame(tick);}
 frame=requestAnimationFrame(tick);window.dcVisualState=()=>({...state,kind});
 Lab.dispose=()=>{disposed=true;chartResize?.disconnect();cancelAnimationFrame(frame);delete window.dcVisualState;document.body.classList.remove('fullscreen');};
}};
})();

(()=>{
window.DCSimpleUI={mount(app,entry){
 const defaults={position:.035,amount:1,flux:1,lineCount:18,stator:true,rotor:true,commutation:true,forces:true,sparks:true,sparkRemaining:0,sparkDirection:1,playing:false},s={...defaults};let raf=0,last=0,paint=0,dirty=true,disposed=false,previousPosition=s.position;
 app.classList.add('module-window-host');
 app.innerHTML=`<div class="workspace learning-workspace uniform-module-layout dc-workspace dc-simple-workspace"><div class="modulehead"><a class="back" href="#group-dc">← Stejnosměrné stroje</a><span class="num">${entry.num}</span><h1>${entry.title}</h1><div class="actions"><button id="simple-play">▶ Spustit pomalu</button><button id="simple-reset">Výchozí stav</button><button id="simple-full">Celá obrazovka</button></div></div><div class="dc-controls"><label>Natočení cívky <output id="simple-angle"></output><input id="simple-position" aria-label="Natočení cívky" type="range" min="0" max="1" step=".001" value=".035"></label><label>Proud rotoru <output id="simple-current-value"></output><input id="simple-current" aria-label="Proud rotoru" type="range" min="-1.3" max="1.3" step=".05" value="1"></label><label>Budicí proud <output id="simple-flux-value"></output><input id="simple-flux" aria-label="Budicí proud" type="range" min="-1.3" max="1.3" step=".05" value="1"></label><div class="dc-layer-controls"><label><input id="simple-stator" type="checkbox" checked>Pole statoru</label><label><input id="simple-rotor" type="checkbox" checked>Pole rotoru</label><label><input id="simple-commutation" type="checkbox" checked>Komutace</label><label><input id="simple-forces" type="checkbox" checked>Síly</label><label title="Názorná ukázka nedokonalé komutace"><input id="simple-sparks" type="checkbox" checked>Ukázka jiskření</label></div></div><section class="learning-panel dc-simple-panel"><svg id="simple-scene" data-plain-svg viewBox="0 0 990 585" role="img" aria-label="Dvě pole, rotorová cívka a dvoudílný komutátor"></svg></section><div class="dc-simple-caption"><p>Tažením natočte cívku. Výběr polí mění pouze zobrazení; síly odpovídají oběma napájeným vinutím.</p><p>Lineární model · předepsané pomalé otáčení</p></div></div>`;
 const $=id=>app.querySelector('#simple-'+id),svg=$('scene');
 window.MachineSound?.mount(app);
 function render(){const delta=Math.atan2(Math.sin((s.position-previousPosition)*2*Math.PI),Math.cos((s.position-previousPosition)*2*Math.PI))/(2*Math.PI),dir=Math.sign(delta),edge=.25+dir*(.12-.035)/(2*Math.PI);if(dir&&s.sparks&&s.commutation&&Math.abs(s.amount)>.001&&Math.floor((previousPosition-edge)/.5)!==Math.floor((previousPosition+delta-edge)/.5)){s.sparkRemaining=.4;window.MachineSound?.play();s.sparkDirection=dir;}previousPosition=s.position;svg.innerHTML=DCMachineArt.simplePrinciple(s);$('angle').innerHTML=DCVisual.tex((s.position*360).toFixed(0)+'^{\\circ}');$('current-value').innerHTML=DCVisual.tex(s.amount.toFixed(2).replace('.','{,}')+'\\,\\mathrm{p.u.}');$('flux-value').innerHTML=DCVisual.tex(s.flux.toFixed(2).replace('.','{,}')+'\\,\\mathrm{p.u.}');$('position').value=s.position;$('play').textContent=s.playing?'Ⅱ Pozastavit':'▶ Spustit pomalu';$('play').setAttribute('aria-pressed',String(s.playing));dirty=false;}
 for(const [id,key] of [['position','position'],['current','amount'],['flux','flux']])$(id).oninput=()=>{s[key]=+$(id).value;if(id==='position')s.playing=false;dirty=true;};
 for(const key of ['stator','rotor','commutation','forces','sparks'])$(key).onchange=()=>{s[key]=$(key).checked;dirty=true;};
 $('play').onclick=()=>{s.playing=!s.playing;last=0;dirty=true;};
 $('reset').onclick=()=>{Object.assign(s,defaults);previousPosition=s.position;for(const key of ['stator','rotor','commutation','forces','sparks'])$(key).checked=s[key];$('current').value=s.amount;$('flux').value=s.flux;dirty=true;};
 $('full').onclick=()=>{document.body.classList.toggle('fullscreen');window.dispatchEvent(new Event('resize'));};
 let drag=null;const point=e=>{const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());};
 svg.onpointerdown=e=>{if(e.button!==0)return;const p=point(e);if(!p||Math.hypot(p.x-335,p.y-285)>120)return;e.preventDefault();drag={id:e.pointerId,a:Math.atan2(285-p.y,p.x-335)};s.playing=false;svg.setPointerCapture(e.pointerId);dirty=true;};
 svg.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const p=point(e);if(!p||Math.hypot(p.x-335,p.y-285)<12)return;const a=Math.atan2(285-p.y,p.x-335),d=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));s.position=(s.position+d/(2*Math.PI)+1)%1;drag.a=a;dirty=true;};
 const end=e=>{if(drag?.id!==e.pointerId)return;drag=null;if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);};svg.onpointerup=end;svg.onpointercancel=end;svg.onlostpointercapture=()=>{drag=null;};
 render();function tick(now){if(disposed)return;if(!document.hidden){if(s.sparkRemaining>0){s.sparkRemaining=Math.max(0,s.sparkRemaining-(last?Math.min(.06,(now-last)/1000):0));dirty=true;}if(s.playing){s.position=(s.position+(last?Math.min(.06,(now-last)/1000):0)/24)%1;dirty=true;}if(dirty&&now-paint>80){render();paint=now;}}last=now;raf=requestAnimationFrame(tick);}raf=requestAnimationFrame(tick);
 window.dcSimpleState=()=>({...s});Lab.dispose=()=>{disposed=true;cancelAnimationFrame(raf);delete window.dcSimpleState;document.body.classList.remove('fullscreen');};
}};
})();

