(()=>{'use strict';const $=id=>document.getElementById(id),M=window.SyncPrinciple,D=180/Math.PI;let s=M.create(),paused=false,last=null,lastDraw=0,drag=null,slipAt=-100,oldSlips=0;const fmt=(x,n=1)=>x.toLocaleString('cs-CZ',{minimumFractionDigits:n,maximumFractionDigits:n});

// An illustrative blade-like whoosh at crossings of the relative electrical angle.
function createFieldPassingSound(host){
 let context=null,noise=null,master=null,enabled=true,unavailable=false,disposed=false,previous=null,gate=false,lastPulse=-Infinity,previewUntil=0,generation=0;
 let handVoice=null;
 function stopHand(){
  if(!handVoice)return;
  const {source,gain,filter}=handVoice,now=context.currentTime;
  gain.gain.setTargetAtTime(0,now,.014);
  source.onended=()=>{source.disconnect();gain.disconnect();filter.disconnect();};
  source.stop(now+.08);handVoice=null;
 }
 function handSound(speed){
  if(!handVoice){
   const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
   source.buffer=noise;source.loop=true;filter.type="lowpass";filter.Q.value=.45;gain.gain.value=0;
   source.connect(filter);filter.connect(gain);gain.connect(master);source.start();handVoice={source,filter,gain};
  }
  const strength=1-Math.exp(-speed/6),now=context.currentTime;
  handVoice.filter.frequency.setTargetAtTime(300+530*strength,now,.045);
  handVoice.gain.gain.setTargetAtTime(.83*strength,now,.035);
 }
 const voices=new Set();
 function setGate(on){if(!context||gate===on)return;gate=on;const now=context.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(on ? .16 : 0,now,.015);}
 function release(voice){for(const node of voice.nodes)try{node.disconnect();}catch{}voices.delete(voice);}
 function silence(){stopHand();generation++;previous=null;previewUntil=0;setGate(false);if(context)for(const voice of voices)for(const source of voice.sources)try{source.stop(context.currentTime+.06);}catch{release(voice);}}
 async function setEnabled(on,preview=false){
  const request=generation;if(disposed)return false;enabled=!!on;previous=null;if(!enabled){silence();return false;}
  try{
   if(!context){const Audio=host.AudioContext||host.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');context=new Audio();master=context.createGain();master.gain.value=0;master.connect(context.destination);noise=context.createBuffer(1,Math.ceil(context.sampleRate*.8),context.sampleRate);const samples=noise.getChannelData(0);let soft=0;for(let i=0;i<samples.length;i++){const white=Math.random()*2-1;soft=.985*soft+.015*white;samples[i]=Math.max(-1,Math.min(1,soft*4+white*.06));}}
   if(context.state==='closed')throw Error('Audio closed');if(context.state!=='running')await context.resume();if(context.state!=='running')throw Error('Audio did not start');unavailable=false;if(enabled&&preview&&request===generation){setGate(true);previewUntil=context.currentTime+pulse(7,true)+.04;}return enabled;
  }catch{enabled=false;unavailable=true;silence();return false;}
 }
 function pulse(speed,force=false){
  const now=context.currentTime;if((!force&&now-lastPulse<.045)||voices.size>=4)return 0;lastPulse=now;
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),envelope=context.createGain(),duration=Math.max(.22,Math.min(.55,.62-Math.abs(speed)*.018));source.buffer=noise;filter.type='lowpass';filter.Q.value=.45;
  filter.frequency.setValueAtTime(530,now);filter.frequency.exponentialRampToValueAtTime(320,now+duration);envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(.6,now+.085);envelope.gain.linearRampToValueAtTime(.5,now+duration*.55);envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
  const tone=context.createOscillator(),toneGain=context.createGain();tone.type='sine';tone.frequency.setValueAtTime(130+Math.min(Math.abs(speed),20)*2,now);tone.frequency.exponentialRampToValueAtTime(110+Math.min(Math.abs(speed),20),now+duration);toneGain.gain.value=.07;source.connect(filter);filter.connect(envelope);tone.connect(toneGain);toneGain.connect(envelope);envelope.connect(master);const voice={sources:[source,tone],nodes:[source,filter,tone,toneGain,envelope]};voices.add(voice);source.onended=()=>release(voice);source.start(now);tone.start(now);tone.stop(now+duration+.02);source.stop(now+duration+.04);return duration;
 }
 function update(state,playing){
  const poles=state.type==='ipm4'||state.type==='spm4'?2:1,phase=poles*(state.field-state.rotor),key=state.type,rotorField=state.type.startsWith('ipm')||state.type.startsWith('spm')||(state.excitation&&state.excitationLevel>1e-3),speed=poles*(state.fieldOmega-state.omega),current={phase,key,t:state.t};
  if(state.drive==="hand"&&enabled&&!disposed&&playing&&rotorField&&context?.state==="running"&&Math.abs(state.fieldOmega)>.035&&Math.abs(speed)>.05){
   setGate(true);handSound(Math.abs(speed));previous=null;return;
  }
  stopHand();
  const fast=state.drive==='auto'&&state.autoSpeed===7,audible=enabled&&!disposed&&fast&&playing&&rotorField&&context?.state==='running'&&Number.isFinite(phase);
  if(!audible){if(gate&&!(fast&&playing&&enabled&&context?.state==='running'&&context.currentTime<previewUntil))silence();previous=current;return;}setGate(true);
  if(previous&&previous.key===key&&state.t>=previous.t&&state.t-previous.t<.2&&Math.abs(speed)>.35){const crossed=Math.abs(Math.floor(phase/Math.PI)-Math.floor(previous.phase/Math.PI));if(crossed)pulse(speed);}
  previous=current;
 }
 function activate(eligible=false,preview=true){if(!eligible||!enabled||disposed)return Promise.resolve(false);if(context?.state==='running')return Promise.resolve(true);return setEnabled(true,preview&&!context);}
 function dispose(){if(disposed)return;enabled=false;silence();disposed=true;for(const voice of [...voices])release(voice);context?.close()?.catch?.(()=>{});}
 return {setEnabled,activate,update,silence,dispose,get enabled(){return enabled;},get unavailable(){return unavailable;}};
}
const fieldPassingSound=createFieldPassingSound(window);
function syncSoundButton(){const button=$('fieldSound');button.setAttribute('aria-pressed',String(fieldPassingSound.enabled));button.setAttribute('aria-label',(fieldPassingSound.enabled?'Vypnout':'Zapnout')+' zvuk míjení polí');button.disabled=fieldPassingSound.unavailable&&!window.AudioContext&&!window.webkitAudioContext;button.title=fieldPassingSound.unavailable?'Zvuk se nepodařilo spustit. Zkuste jej znovu zapnout.':'Zvuk ručního mávnutí a rychlého míjení polí';}
function activateFieldSound(){fieldPassingSound.activate(s.drive==='auto'&&s.autoSpeed===7&&!paused).then(syncSoundButton);}
$('fieldSound').onclick=async()=>{const on=!fieldPassingSound.enabled;await fieldPassingSound.setEnabled(on,on&&s.drive==='auto'&&s.autoSpeed===7&&!paused);syncSoundButton();};

document.addEventListener('visibilitychange',()=>{if(document.hidden)fieldPassingSound.silence();last=null;});
addEventListener('pagehide',event=>{if(event.persisted)fieldPassingSound.silence();else fieldPassingSound.dispose();});

document.querySelector('.workspace').insertBefore(document.querySelector('.charts'),document.querySelector('.inspector'));
function fitWorkspace(){if(!matchMedia('(min-width:1150px)').matches)return;const box=document.querySelector('.workspace');let height=innerHeight,top=box.getBoundingClientRect().top+scrollY;try{if(frameElement){const footerHeight=parseFloat(parent.getComputedStyle(parent.document.documentElement).getPropertyValue('--project-credit-space'))||0;height=parent.innerHeight-footerHeight;top+=frameElement.getBoundingClientRect().top+parent.scrollY;}}catch{}const main=box.closest('main');if(main.classList.contains('uniform-module-layout')){height=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--module-host-height'))||1000;top=box.getBoundingClientRect().top+scrollY;}
// Count the actual following rows. The main's minimum height includes empty
// canvas space; treating it as a footer reservation keeps the drawings short.
const following=Array.from(main.children).slice(Array.from(main.children).indexOf(box)+1);
const tail=following.reduce((sum,row)=>{if(!row.getClientRects().length)return sum;const style=getComputedStyle(row),summary=row.matches('details[open]')?row.querySelector('summary'):null;return sum+(summary?summary.getBoundingClientRect().height:row.getBoundingClientRect().height)+(parseFloat(style.marginTop)||0)+(parseFloat(style.marginBottom)||0);},parseFloat(getComputedStyle(main).paddingBottom)||0);
const available=Math.max(340,Math.floor(height-top-tail));if(Math.abs(parseFloat(box.style.getPropertyValue('--workspace-height'))-available)>1||!box.style.getPropertyValue('--workspace-height'))box.style.setProperty('--workspace-height',available+'px');}
window.fitSyncPrincip=fitWorkspace;
addEventListener('resize',fitWorkspace);new ResizeObserver(fitWorkspace).observe(document.querySelector('.controls'));document.fonts.ready.then(fitWorkspace);requestAnimationFrame(fitWorkspace);
function syncControls(){$('pause').setAttribute('aria-pressed',String(paused));for(const id of ['type','inertia','excitationLevel','load'])$(id).value=s[id];for(const id of ['excitation','damper'])$(id).checked=s[id];$('inertiaOut').textContent=fmt(s.inertia);$('excitationOut').textContent=fmt(s.excitationLevel,2);$('loadOut').textContent=fmt(s.load,2);$('slow').setAttribute('aria-pressed',String(s.drive==='auto'&&s.autoSpeed===.65));$('fast').setAttribute('aria-pressed',String(s.drive==='auto'&&s.autoSpeed===7));const pm=s.type.startsWith('ipm');$('excitation').disabled=pm;$('excitation').checked=pm||s.excitation;$('excitationLevel').disabled=pm;$('damper').disabled=pm;$('damper').checked=!pm&&s.damper;$('excitationName').textContent=pm?'Permanentní magnety':'Buzení rotoru';document.querySelector('.chart-legend .gold').textContent=pm?'━ Magnety':'━ Buzení';document.querySelector('.torque-row.gold > span').textContent=pm?'Magnety':'Buzení';$('fieldSource').options[0].textContent=pm?'Výsledné: stator + magnety':'Výsledné: stator + buzení';$('fieldSource').options[2].textContent=pm?'Jen příspěvek magnetů':'Jen příspěvek buzení';$('excitationCaption').textContent=pm?'Tok magnetů (pevný)':'Buzení Iᶠ / Iᶠ₀';$('excitationOut').textContent=pm?'pevný':fmt(s.excitationLevel,2);if(window.SyncMath)SyncMath.controls(s);}
function slider(){const deg=s.target*D,min=Number($('angle').min),max=Number($('angle').max);if(deg<min||deg>max){const center=Math.round(deg/360)*360;$('angle').min=center-360;$('angle').max=center+360;}$('angle').value=deg;SyncMath.slider(s);}
function setTarget(angle){if(s.drive!=="hand")fieldPassingSound.silence();if(!fieldPassingSound.unavailable)fieldPassingSound.activate(true,false);paused=false;s.drive='hand';s.target=angle;syncControls();slider();drawMachine(performance.now());}
function describe(a){const noSync=(!s.excitation||s.excitationLevel===0)&&s.type==='smooth',still=Math.abs(s.fieldOmega)<.03,settled=Math.abs(a.slip)<.06&&Math.abs(a.acceleration)<.07;
const bounds=M.loadLimits(s),overload=s.drive==='auto'&&(s.load<bounds.min-1e-6||s.load>bounds.max+1e-6);let state,text,slip=false;if(overload){state=Math.abs(a.slip)>1?'Ztráta synchronismu':'Přetížení · rotor vypadává';text='Požadovaný moment překročil synchronní mez. Ustálený synchronní chod není možný. Snižte zatížení nebo zvyšte buzení; klec může dočasně přispívat momentem.';slip=true;}else if(noSync&&!s.damper){state='Bez elektromagnetického momentu';text=s.type==='smooth'?'Hladký rotor bez buzení a bez klece nemá v tomto ideálním modelu co táhnout. Pole může rotorem procházet, aniž jej roztočí.':'Buzení i reluktanční moment jsou vypnuté. Pole rotorem prochází, ale model nevytváří hnací moment.';}
else if(noSync&&s.damper){state='Asynchronní účinek klece';text='Klec reaguje na rozdíl rychlostí. Při mechanickém odporu se rotor ustálí pod rychlostí pole. Zkuste teď zapnout buzení.';}
else if(settled){state=still?'Rotor se ustálil':'Rotor sleduje pole';text=still?'Rotor našel rovnovážnou polohu. Posuňte pole a sledujte nové vychýlení a dokmitání.':'Pole a rotor se otáčejí společně. Nenulový úhel β vytváří moment právě rovný zadanému momentu na hřídeli.';}
else if((s.t-slipAt<3&&Math.abs(a.slip)>.4)||(Math.abs(a.slip)>1.5&&Math.abs(a.beta)>1.3)){state='Pole rotoru utíká';text='Vzájemná poloha není stálá. Moment mění velikost i směr. Zpomalte pole nebo zapněte tlumicí klec a sledujte zachycení.';slip=true;}
else{state=still?'Rotor dokmitává':'Rotor dohání pole';text=s.excitation?'Rotor kvůli setrvačnosti nereaguje okamžitě. Moment mění jeho rychlost; tlumení postupně odebírá energii kmitání.':'Železný rotor se natáčí do směru snazšího průchodu toku. Bez buzení jsou polohy pootočené o 180° rovnocenné.';}
$('state').textContent=state;$('statusDot').classList.toggle('slip',slip);setText('explanation',text,true);
setText('constructionNote',s.type.startsWith('ipm')?'Vnořené PM: pevný tok magnetů, Lq > Ld. Reluktanční složka má opačné znaménko než u buzeného vyniklého rotoru.':s.type==='smooth'?'Hladký rotor: stejné magnetické vlastnosti v obou osách, Mrel = 0.':'Vyniklé póly: různá magnetická vodivost v osách d a q. Reluktanční moment působí i bez buzení.',true);}
function bar(id,value){const percent=Math.min(50,Math.abs(value)/2.4*50),el=$(id+'Bar');el.style.width=percent+'%';el.style.left=(value>=0?50:50-percent)+'%';}
// Keep the expensive field paths and the moving KaTeX labels in separate SVG groups.
const machine=$('machine'),artLayers=new Map(),sceneLayers=new Map(),labels=new Map(),visibleLabels=new Set();
function group(parent){
 const node=document.createElementNS('http://www.w3.org/2000/svg','g');
 parent.append(node);return node;
}
for(const key of ['stator','rotor','field','details'])sceneLayers.set(key,{node:group(machine)});
const labelLayer=group(machine);
const textValues=new Map();
function setText(id,text,math=false){
 if(textValues.get(id)===text)return;
 const node=$(id);node.textContent=text;textValues.set(id,text);
 if(math)SyncMath.inline(node);
}
function moveLabel(key,x,y,text,color,size){
 visibleLabels.add(key);
 let label=labels.get(key);
 if(!label){
  label={node:group(labelLayer)};labels.set(key,label);
 }
 if(label.text!==text){
  label.node.replaceChildren(SyncMath.sceneLabel(text,color,size));label.text=text;
 }
 const transform=`translate(${x} ${y})`;
 if(label.transform!==transform){label.node.setAttribute('transform',transform);label.transform=transform;}
 if(label.hidden){label.node.removeAttribute('display');label.hidden=false;}
}
let field='',lastFieldDraw=-Infinity;
function drawMachine(t,refreshField=false){
 if(refreshField||t-lastFieldDraw>=65){
  field=window.SyncFieldLines(s,$('fieldSource').value);lastFieldDraw=t;
 }
 visibleLabels.clear();
 const opts={axes:$('axes').checked,forces:$('forces').checked,layers:artLayers,label:moveLabel};
 window.SyncMachineArt(s,false,opts,field);
 for(const [key,{markup,transform}] of artLayers){
  const layer=sceneLayers.get(key);
  if(layer.markup!==markup){layer.node.innerHTML=markup;layer.markup=markup;}
  if(layer.transform!==transform){if(transform)layer.node.setAttribute('transform',transform);layer.transform=transform;}
 }
 for(const [key,label] of labels){
  if(!visibleLabels.has(key)&&!label.hidden){label.node.setAttribute('display','none');label.hidden=true;}
 }
}
function drawReadings(){
 const a=M.values(s);
 setText('betaNote',Math.abs(a.beta)<.01?'Osy jsou téměř souosé':a.beta<0?'Pole předbíhá osu rotoru':'Osa rotoru předbíhá pole');
 bar('exc',a.exc);bar('rel',a.rel);bar('damper',a.cage);describe(a);
 SyncCharts(s,a);setText('traceNote',$('traceType').value==='force'?'Síla jedné ze dvou ekvivalentních tečných šipek: Fₜ = M/(2r), r = 1 p. j. Stejné barvy složek jako vlevo; nejde o místní sílu z výpočtu pole.':'Posledních 12 sekund ukázky. Zeleně celkový moment, zlatě buzení, fialově reluktance a modře klec.',true);
 setText('energyFlow',Math.abs(s.fieldOmega)<.02?'Stojaté pole · mechanický přechod':Math.abs(a.total*s.fieldOmega)<.015?'Bez významného přenosu výkonu':a.total*s.fieldOmega<0?'Generátorický režim · hřídel → pole':a.power>0?'Motorický režim · pole → hřídel':'Elektromagnetické brzdění');
 SyncMath.live(s,a);
}
function draw(){drawMachine(performance.now(),true);drawReadings();}
function auto(speed){paused=false;s.drive='auto';s.autoSpeed=speed;if(speed===7)activateFieldSound();else fieldPassingSound.silence();syncControls();}
$('angle').oninput=()=>setTarget(Number($('angle').value)/D);$('slow').onclick=()=>auto(.65);$('fast').onclick=()=>auto(7);$('stop').onclick=()=>{fieldPassingSound.silence();paused=false;s.target=s.field;s.drive='hand';s.fieldOmega=0;syncControls();draw();};$('pause').onclick=()=>{paused=!paused;if(paused)fieldPassingSound.silence();else activateFieldSound();syncControls();draw();};
for(const id of ['type','inertia','excitationLevel','excitation','damper','load'])$(id).oninput=()=>{s[id]=$(id).type==='checkbox'?$(id).checked:id==='type'?$(id).value:Number($(id).value);if(id==='excitationLevel')s.excitation=s.excitationLevel>0;if(s.type.startsWith('ipm'))s.damper=false;const period=(s.type.startsWith('ipm')||s.excitation?2*Math.PI:Math.PI)/M.polePairs(s);s.lastWell=Math.floor((s.field-s.rotor+period/2)/period);syncControls();draw();};
for(const id of ['fieldSource','axes','forces'])$(id).oninput=draw;
$('loadedRun').onclick=()=>{fieldPassingSound.silence();const settings={type:s.type,excitation:s.excitation,excitationLevel:s.excitationLevel,inertia:s.inertia,friction:s.friction};s=Object.assign(M.create(),settings);s.drive='auto';s.autoSpeed=.65;s.fieldOmega=.65;s.omega=.65;s.load=.55;s.damper=!s.type.startsWith('ipm');let lo=0,hi=0;const co=M.coefficients(s),required=s.load;for(let k=1;k<=1000;k++){hi=k*Math.PI/1000;if(co.A*Math.sin(hi)+co.B*Math.sin(2*hi)>=required)break;lo=hi;}for(let i=0;i<50;i++){let b=(lo+hi)/2;if(co.A*Math.sin(b)+co.B*Math.sin(2*b)<s.load)lo=b;else hi=b;}s.rotor=s.field-(lo+hi)/(2*M.polePairs(s));paused=false;slipAt=-100;oldSlips=0;syncControls();draw();};$('traceType').onchange=draw;
function pointerAngle(e){const p=$('machine').createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform($('machine').getScreenCTM().inverse());return Math.atan2(267-q.y,q.x-280);}
$('machine').onpointerdown=e=>{if(e.button!==0)return;const angle=pointerAngle(e);drag={id:e.pointerId,last:angle};$('machine').setPointerCapture(e.pointerId);$('machine').classList.add('dragging');setTarget(s.field+M.wrap(angle-s.field));e.preventDefault();};$('machine').onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const a=pointerAngle(e),delta=M.wrap(a-drag.last);drag.last=a;setTarget(s.target+delta);};function endDrag(){drag=null;$('machine').classList.remove('dragging');}$('machine').onpointerup=endDrag;$('machine').onpointercancel=endDrag;$('machine').onlostpointercapture=endDrag;
function frame(t){
 if(last!==null&&!paused&&!document.hidden){
  // Catch up after a missed frame using the model's existing integration steps.
  const dt=Math.min((t-last)/1000,.12);
  M.step(s,Math.min(dt,.06));
  if(dt>.06)M.step(s,dt-.06);
  if(s.slips!==oldSlips){slipAt=s.t;oldSlips=s.slips;}
  drawMachine(t);
  if(t-lastDraw>=65){
   if(!drag)slider();
   drawReadings();lastDraw=t;
  }
 }
 fieldPassingSound.update(s,!paused&&!document.hidden);
 last=document.hidden?null:t;requestAnimationFrame(frame);
}
new ResizeObserver(()=>SyncCharts(s,M.values(s))).observe(document.querySelector('.charts'));
syncControls();slider();draw();requestAnimationFrame(frame);
window.syncPrincipState=()=>({...s,...M.values(s),paused,history:undefined});
})();
