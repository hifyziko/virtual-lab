'use strict';
(()=>{
 const M=GeneratorBench, style=measurementPlotStyle, $=id=>document.getElementById(id);
 const sound=measurementAudio($('measurementSound'),'generator');
 const math=style.math, fmt=(x,n=2)=>Number.isFinite(x)?style.number(x,n):'—';
 const value=(x,unit='',n=2)=>Number.isFinite(x)?math(fmt(x,n)+(unit?'\\,\\mathrm{'+unit+'}':'')):'—';
 const names={no:'Naprázdno',short:'Nakrátko',fit:'Vyhodnocení',slip:'Skluzová metoda',dual:'Dvojfázové napájení',sync:'Připojení na síť',load:'V-křivky'};
 const modes=Object.keys(names),colors=measurementWireColors;
 const key='sm13-measurement-1';
 const empty=()=>({no:[],short:[],slip:[],dual:[],load:[]});
 const newArchive=()=>({no:[],short:[],load:[]});
 let archive=newArchive(),closed={},oldIndex=-1;
 let log=empty(),gradient=125,accepted=false,paired=false;
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&Object.keys(log).every(k=>Array.isArray(data.log[k]))){
   archive=data.archive??newArchive();closed=data.closed??{};
   log=data.log;gradient=data.gradient;accepted=data.accepted;paired=data.paired;
   // Starší protokoly vyřazovaly body podle odchylky výkonu a proudu.
   for(const r of log.load)delete r.excluded;
   // Dříve se i první sestup od nižšího vrcholu ukládal jako chyba.
   let descent=false,previous=null;
   for(const r of log.no){
    if(previous&&(r.excluded==='Nedokončená vzestupná větev'||r.excluded?.startsWith('Dílčí smyčka. Zvyš'))&&r.ib<previous.ib){
     r.down=true;delete r.excluded;
    }
    if(!r.excluded){
     if(descent&&!r.down&&r.ib>previous.ib+.002)r.excluded='Dílčí smyčka po obratu';
     else{descent=descent||r.down;previous=r}
    }
   }
   if(data.powerConvention!=='passive'){
    for(const k of ['load','dual','slip'])for(const r of log[k]){
     r.p=-r.p;r.q=-r.q;
     if(k==='load')r.target=-r.target;
    }
   }
  }
 }catch{}
 let coupling=null;
 let own=null,review=null,gripping=false,preferredView='wiring';
 let storageError=false,series=M.seriesFor(log);
 function save(){
  if(own)return;
  try{localStorage.setItem(key,JSON.stringify({log,archive,closed,gradient,accepted,paired,powerConvention:'passive'}));storageError=false}
  catch{storageError=true}
 }
 let s=M.create(),mode='no',view='wiring',mixed=false,model,rotation=0;
 let history=[],clock=0,dirty=true,graph='i',message='',lastTip='';
 const button=(id,label,active=false)=>'<button id="'+id+'" aria-pressed="'+active+'">'+label+'</button>';
 const row=content=>'<div class="row">'+content+'</div>';
 let frozen=false,cursors=[],pending=false,receipt=null;
 function resetTrace(){
  history=[];clock=0;cursors=[];frozen=false;dirty=true;
 }
 const {targets,loadTargets,driveRange}=M, current=()=>review?.point??M.read(s,mode,mixed);
 const fitted=()=>M.reactances(series,gradient,!!own);

 function curveDone(target){
  const rows=series.load.filter(r=>r.target===target);
  return rows.some(r=>r.q<-200)&&rows.some(r=>r.q>200)&&rows.some(r=>Math.abs(r.q)<400);
 }
 function complete(k){
  switch(k){
   case 'no':{
    return M.spansRated(series.no)||series.no.some(r=>!r.down)&&series.no.some(r=>r.down);
   }
   case 'short':return !!M.reactances(series,125).id;
   case 'fit':return accepted;
   case 'slip':case 'dual':return ['d','q'].every(axis=>series[k].some(r=>r.axis===axis));
   case 'sync':return paired;
   case 'load':return [1,-1].some(sign=>targets.every(p=>curveDone(sign*p)));
  }
 }
 const freeMode=()=>!!own||$('practiceMachine').selectedIndex===1;
 const automatic=()=>$('method').value==='auto';
 function tabs(){
  const free=freeMode();
  if(!$('chooseMode').children.length){
   $('chooseMode').innerHTML=modes.map(k=>'<button data-step="'+k+'">'+names[k]+'</button>').join('');
  }
  modes.forEach((k,j)=>{
   const tab=$('chooseMode').children[j];
   tab.disabled=!free&&!modes.slice(0,j).every(complete);
   tab.setAttribute('aria-pressed',String(k===mode));
   tab.dataset.done=String(complete(k));
  });
 }
 function enter(next,nextView=own?preferredView:'wiring'){
  if(mode===next){
   if(next==='load'&&log.load.length)show('graphs');
   return;
  }
  pending=false;
  alternatePlot=false;oldIndex=-1;
  const returning=review?.source;
  review=null;
  if(next==='load'&&!s.connected&&!log.load.length&&freeMode()){
   s=loadStandby();coupling=null;graph='i';
  }else if(next==='load'&&!s.connected){
   if(!log.load.length){
    if(mode!=='sync')enter('sync');
    say('Nejprve připoj generátor na síť.');return;
   }
   // Čtení protokolu nemění stav zdroje, pohonu ani spínače sítě.
   const point=log.load.findLast(r=>r.target===s.target)??log.load.at(-1);
   const sign=log.load.some(r=>s.loadSign*r.target>0)?s.loadSign:Math.sign(log.load.find(r=>r.target)?.target||-1);
   review={source:mode||'no',point,target:point.target,loadSign:Math.sign(point.target)||sign};
   nextView='graphs';graph='i';
  }
  if(next==='sync'&&mode==='load'&&(s.connected||returning==='sync')){
   // Otevření síťového spínače nemění stav pohonu, budiče ani polohu hřídele.
   s.connected=false;s.hold=false;s.watts=0;s.settled=0;s.suggestGraphs=false;
   coupling=null;
  }else if(next!=='load'){
   coupling=null;
   const grid=s.grid;
   s=M.create();s.grid=grid;resetTrace();
   if(automatic()&&['short','no'].includes(next))s.hz=50;
   if(next==='dual'){s.feed=27.7;s.hz=0;s.angle=13}
   if(next==='slip')s.hz=49.75;
   if(next==='sync'){s.hz=49.8;s.direction=Math.random()<.5?1:-1}
  }
  if(own&&next==='slip')exampleTrace();
  if(next==='fit')phaseTable=false;
  gripping=false;wide=false;mode=next;selectedPoint=review?.point??null;
  view=mode==='fit'?'graphs':mode==='sync'?'wiring':nextView;
  dirty=true;
  message='';lastTip='';build();
 }
 function loadStandby(){
  return {...M.create(),grid:s.grid,direction:s.grid,hz:50.06,excitation:38.4};
 }
 // Přímý start ve volném režimu neplní krok ručního fázování.
 function startLoad(){
  if(!freeMode()||mode!=='load')return;
  if(review){
   s=loadStandby();s.target=review.target;s.loadSign=review.loadSign;
   review=null;selectedPoint=null;
  }
  Object.assign(s,{connected:true,running:true,preset:true,rpm:1000,phase:0,field:s.excitation,ib:M.exciter(s.excitation)});
  message='';dirty=true;build();
 }
 // Stavová zpráva nesmí při změně délky posunout ovladače ani být useknutá.
 for(const el of [$('notice'),$('wireHint')]){
  const checkFit=()=>{
   const clipped=el.clientWidth>0&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1);
   el.classList.toggle('hintOverflow',clipped);
  };
  new ResizeObserver(checkFit).observe(el);
  new MutationObserver(checkFit).observe(el,{childList:true});
 }
 function say(t){message=t;if(view==='wiring')$('wireHint').textContent=t;$('notice').textContent=t}
 const rack=mountGeneratorBoard($('board'),()=>{message='';board();refresh()});
 const wired=()=>rack.ready();
 function board(){
  rack.set({mode:mode==='load'?'sync':mode,side:s.preset?'preset':own?'example':'stator',method:s.preset?'auto':$('method').value,powered:s.running});

  model?.route?.(mode,rack.physical());
  diagram();
  const wrong=rack.hasError();
  for(const id of ['wireHint','notice'])$(id).classList.toggle('wiringError',wrong);
  $('wireHint').textContent=rack.status();

  $('method').disabled=s.running;
  for(const id of ['wireAll','wireUndo','wireClear','wireHelp'])$(id).disabled=s.running;
  $('wireHelp').disabled=s.running||wired();
  $('wireAll').disabled=s.running||wired();
  runControls();
 }
 for(const [id,fn] of Object.entries({wireAll:'fill',wireHelp:'next',wireClear:'clear',wireUndo:'undo'}))$(id).onclick=rack[fn];
 $('method').onchange=()=>{
  if(mode==='sync')s.preset=false;
  controls();board();refresh();
 };
 $('stationOverview').onclick=$('whole').onclick=e=>{
  if(e.target.closest('[data-autotrafo]'))return;
  $('stationDiagram').innerHTML=$('stationOverview').innerHTML;
  $('schemeDialog').showModal();
 };
 $('endCircuit').onclick=()=>$('schemeDialog').close();
 const overview=$('stationOverview'), enlarged=$('stationDiagram');
 function schemeScale(zoom){
  enlarged.classList.toggle('magnified',zoom);
  $('schemeScale').setAttribute('aria-pressed',String(zoom));
  $('schemeScale').textContent=zoom?'Celé schéma':'Přiblížit 2×';
  enlarged.scrollTop=0;enlarged.scrollLeft=0;
 }
 $('schemeScale').onclick=()=>schemeScale(!enlarged.classList.contains('magnified'));
 $('schemeDialog').addEventListener('close',()=>{schemeScale(false);enlarged.replaceChildren()});
 const tapInput=()=>$(['slip','dual'].includes(mode)?'feed':'excitation');
 function setTap(){
  const input=tapInput();
  if(!input)return;
  for(const root of ($("schemeDialog").open?[overview,enlarged]:[overview])){
   const tap=root.querySelector('[data-tap]');
   if(!tap||!root.querySelector('[data-percent]'))continue;
   if(input.id==='feed'){
    const offset=50-100*(s.feed-input.min)/(input.max-input.min);
    tap.setAttribute('transform','translate(0 '+offset+')');
    root.querySelector('[data-contact]').setAttribute('d','M804 200v'+offset+'h24');
    root.querySelector('[data-percent]').textContent=s.feed.toFixed(1).replace('.',',')+' V';
    continue;
   }
   const offset=53-60*s.excitation/100;
   tap.setAttribute('transform','translate(0 '+offset+')');
   root.querySelector('[data-contact]').setAttribute('d','M816 496v'+offset);
   root.querySelector('[data-percent]').textContent=fmtPercent(s.excitation);
  }
 }
 const fmtPercent=x=>x.toFixed(1).replace('.',',')+' %';
 function adjustTap(value){
  const input=tapInput();
  if(!input)return;
  const before=input.value;
  input.value=value;
  if(before!==input.value)input.oninput();
  else setTap();
 }
 function bindTap(root){
  let drag=null;
  const target=e=>e.target.closest('[data-autotrafo]');
  function position(e){
   const svg=root.querySelector('svg');
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   const input=tapInput();
   return input.id==='feed'?+input.min+(250-p.y)*(input.max-input.min)/100:(549-p.y)/.6;
  }
  root.addEventListener('pointerdown',e=>{
   if(!target(e)||e.button!==0||drag)return;
   e.preventDefault();
   const input=tapInput(),start=position(e),atHandle=Math.abs(start-input.value)<(input.id==='feed'?(input.max-input.min)*.1:12);
   drag={id:e.pointerId,offset:atHandle?input.value-start:0};
   target(e).setPointerCapture(e.pointerId);
   if(!atHandle)adjustTap(start);
  });
  root.addEventListener('pointermove',e=>{
   if(e.pointerId===drag?.id)adjustTap(position(e)+drag.offset);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{
   if(e.pointerId===drag?.id)drag=null;
  });
  root.addEventListener('wheel',e=>{
   if(!target(e)||!e.deltaY)return;
   e.preventDefault();
   adjustTap(tapInput().value-Math.sign(e.deltaY)*(e.shiftKey?1:.1));
  },{passive:false});
 }
 bindTap(overview);bindTap(enlarged);
 function diagram(){
  $('circuitTitle').textContent='Schéma · '+names[mode];
  $('circuitDetailTitle').textContent='Schéma zapojení · '+names[mode];
  overview.setAttribute('aria-label','Zvětšit schéma zapojení · '+names[mode]);
  overview.innerHTML=stationCircuit(mode,mixed,rack.physical().auxiliary);
  setTap();
 }
 const labels={hz:['Měnič','Hz',2],excitation:['Buzení','%',1],feed:['Autotrafo 3~','V',1],angle:['Poloha rotoru','°',1]};
 function slider(k,min,max,step){
  const [title]=labels[k];
  const offset=k==='hz'&&mode==='load'?'<span id="driveOffset"></span>':'';
  return '<label class="adjust"><span>'+title+offset+'</span><input type="range" id="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[k]+'"><input type="number" aria-label="'+title+'" id="'+k+'Num" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[k]+'"><span>'+labels[k][1]+'</span></label>';
 }
 // Přichytává se jen tažení. Šipky, číselné pole a odbočka ve schématu zůstávají jemné.
 function snapSlider(k,input){
  const v=+input.value;
  let points=[],radius;
  if(k==='hz'){
   points=mode==='load'?[M.driveFor(s)]:mode==='slip'?[49.75,50.25]:[50];
   radius=mode==='load'?.045:mode==='slip'?.015:.08;
  }else if(k==='angle'){
   points=[0,30,60,90,120];radius=2;
  }else if(k==='feed'){
   points=mode==='dual'?[27.7]:[60,80,100];radius=mode==='dual'?.5:1;
  }else{
   // Odbočky pro půlampéry Ib a pro jmenovité napětí naprázdno.
   const tap=(Math.round(M.exciter(v)*2)/2-M.exciter(0))/(M.exciter(100)-M.exciter(0))*100;
   points=mode==='sync'?[38.4]:mode==='short'?[tap]:[38.4,tap];
   radius=mode==='short'?.45:.85;
  }
  // Na úzké dráze musí jít značku zasáhnout alespoň jedním pixelem.
  radius=Math.max(radius,(input.max-input.min)/Math.max(32,input.clientWidth-16));
  const point=points.find(p=>p>=+input.min&&p<=+input.max&&Math.abs(v-p)<=radius);
  if(point!==undefined)input.value=point;
  input.classList.toggle('snapped',point!==undefined);
 }
 function controls(){
  endInspection();
  const sync=mode==='sync',load=mode==='load',dual=mode==='dual',slip=mode==='slip';
  $('heading').textContent={no:'Měření naprázdno',short:'Měření nakrátko',fit:'Podélná reaktance',slip:'Skluzová metoda',dual:'Rázové reaktance',sync:'Připojení na síť',load:'Zatěžování na síti'}[mode];
  $('power')?.remove();
  $('notice').classList.remove('wiringError');
  if(mode==='fit'){fitControls();return}
  if(review){reviewControls();return}
  const power=button('power',s.connected?'Odpojit síť':load?'Spustit přifázované':s.running?'Vypnout zdroj':'Zapnout zdroj',s.running);
  let options='';
  if(sync||slip)options+=button('direction','Směr AM '+(s.direction===1?'↻':'↺'))+'<strong>Sled '+(sync?'sítě ':'zdroje ')+(s.grid===1?'L1–L2–L3':'L1–L3–L2')+'</strong>';
  if(dual)options+=button('holdRotor',s.rotorHeld?'Uvolnit rotor':'Přidržet rotor',s.rotorHeld);
  if(sync)options+='<select id="bulbs" aria-label="Žárovky"><option>Na tmu</option><option>Smíšené</option></select>';
  if(load)options+='<label>Cíl <select id="target">'+loadTargets.map(p=>'<option value="'+p+'">'+String(p).replace('-','−')+' W</option>').join('')+'</select></label>'+button('hold','Držet výkon',s.hold);
  $('controls').innerHTML=(options?row(options):'')+(dual?slider('angle',0,120,.1):slider('hz',load?driveRange.min:slip?49.51:0,load?driveRange.max:slip?50.49:55,load?.001:.01))+
    (slip||dual?slider('feed',dual?1:40,dual?30:100,.1):slider('excitation',0,mode==='short'?47:100,.1));
  for(const k in labels){
   const input=$(k),number=$(k+'Num');
   if(!input)continue;
   let dragging=false;
   input.addEventListener('pointerdown',e=>{dragging=e.button===0});
   const release=()=>{dragging=false;input.classList.remove('snapped')};
   for(const event of ['pointerup','pointercancel','lostpointercapture','blur','keydown'])input.addEventListener(event,release);
   input.oninput=e=>{
    if(dragging&&e?.isTrusted)snapSlider(k,input);
    const cancelled=pending;
    if(mode==='load')receipt=null;
    pending=false;s[k]=+input.value;
    if(k==='angle')s.angularSpeed=0;
    if(k==='excitation'||k==='feed')setTap();
    number.value=s[k];
    s.settled=0;message=cancelled?'Změna nastavení zrušila čekání. Stiskni Uložit.':'';
    if(mode==='slip'){
     resetTrace();
     if(view==='graphs')graphPanel();
    }
    if(mode==='dual')dirty=true;
    refresh();
   };
   number.onchange=()=>{input.value=number.value||s[k];input.oninput()};
  }
  if(dual){
   const angle=$('angle'),lock=$('holdRotor');
   $('angleNum').onkeydown=e=>{if(e.key==='Enter')e.currentTarget.blur()};
   angle.onpointerdown=e=>{
    if(e.button!==0)return;
    gripping=true;
    angle.setPointerCapture(e.pointerId);
   };
   angle.onpointerup=angle.onpointercancel=angle.onlostpointercapture=()=>{gripping=false};
   lock.onclick=()=>{
    s.rotorHeld=!s.rotorHeld;s.angularSpeed=0;s.settled=0;message='';
    lock.setAttribute('aria-pressed',String(s.rotorHeld));
    lock.textContent=s.rotorHeld?'Uvolnit rotor':'Přidržet rotor';
    refresh();
   };
  }
  if(sync||slip){
   $('direction').onclick=()=>{
    pending=false;receipt=null;message='';endInspection();
    M.reverseDrive(s);
    if(slip){resetTrace();if(view==='graphs')graphPanel()}
    refresh();
   };
  }
  if(sync){
   $('bulbs').selectedIndex=Number(mixed);
   $('bulbs').onchange=()=>{mixed=!!$('bulbs').selectedIndex;diagram();refresh()};
  }
  if(load){
   $('target').value=s.target;
   $('target').onchange=()=>{pending=false;receipt=null;s.target=+$('target').value;if(s.target)s.loadSign=Math.sign(s.target);s.settled=0;message='';dirty=true;if(view==='graphs')table();refresh()};
   $('hold').disabled=!curveDone(0)&&!$('practiceMachine').selectedIndex;
   $('hold').onclick=()=>{s.hold=!s.hold;controls();refresh()};
   $('hz').disabled=$('hzNum').disabled=s.hold;
  }
  $('actions').innerHTML=(['no','short'].includes(mode)?button('rated','1 000 ot/min'):'')+button('record',sync?'Připojit na síť':'Uložit')+button('next',load?'Dokončit':'Pokračovat');
  if($('rated'))$('rated').onclick=()=>{$('hz').value=50;$('hz').oninput()};
  $('record').onclick=requestRecord;
  if(!sync)$('record').setAttribute('aria-live','polite');
  $('next').onclick=()=>{
   if(!load)return enter(modes[modes.indexOf(mode)+1]);
   if(!locked())toggleRun();
   show('graphs');say('Měření dokončeno. Protokol můžeš uložit do CSV.');
  };
  $(view==='wiring'?'supply':'actions').insertAdjacentHTML('afterbegin',power);
  $('power').className='strong';
  if(load)$('power').dataset.grid='';
  $('power').onclick=()=>{
   if(s.connected){enter('sync');return}
   if(load){startLoad();return}
   if(!wired()){say('Zkontroluj zapojení.');return}
   M.cancelReversal(s);
   pending=false;receipt=null;s.running=!s.running;s.settled=0;message='';dirty=true;
   if(s.running&&mode==='slip')resetTrace();
   endInspection();
   $('power').setAttribute('aria-pressed',String(s.running));
   $('power').textContent=s.running?'Vypnout zdroj':'Zapnout zdroj';
   board();refresh();
  };
  instruments();
 }
 function instruments(){
  const quantities=[['voltages','U_1, U_2, U_3','V'],['lines','U_{12}, U_{23}, U_{31}','V'],['currents','I_1,I_2,I_3','A'],
    ['active','P_1,P_2,P_3','W'],['reactive','Q_1,Q_2,Q_3','var']];
  $('instruments').innerHTML='<div class="display"><strong>Analyzátor generátoru</strong><table><thead><tr><th>Veličina</th><th>L1</th><th>L2</th><th>L3</th></tr></thead><tbody>'+
    quantities.map(([key,title,unit])=>'<tr><th>'+math(style.title(title,unit))+'</th>'+[0,1,2].map(j=>'<td id="'+key+j+'"></td>').join('')+'</tr>').join('')+
    '</tbody></table><div class="totals">'+['P','Q','S','\\lambda','f'].map((name,j)=>'<div>'+math(name)+'<strong id="sum'+j+'"></strong></div>').join('')+'</div></div>'+
    '<div class="readouts" id="extra"></div>';
 }
 // Stupnice zůstávají na místě. Ručky sledují nezaokrouhlený vzorek,
 // číselné údaje mají vlastní pomalejší obnovování.
 const dialHost=$('benchDials');
 const dialSets={
  no:[['U_0','u',800,'V'],['I_b','ib',10,'A']],
  short:[['I_k','i',16,'A'],['I_b','ib',5,'A']],
  slip:[['U','u',100,'V'],['I_s','i',6,'A']],
  dual:[['I_s','i',5,'A'],['I_{\\text{rot}}','rotor',3,'A']],
  load:[['P','p',15,'kW',true],['I_s','i',16,'A']]
 };
 let dials=[];
 function dialReadings(r,numbers=true){
  const defs=dialSets[mode];
  if(!defs||dialHost.hidden)return;
  if(dialHost.dataset.mode!==mode){
   dialHost.dataset.mode=mode;
   dialHost.innerHTML=defs.map(([label,,scale,unit,signed])=>
    measurementPanel.dial(math(label),{value:0,scale,unit,signed},'')).join('');
   dials=defs.map(([,key,scale,unit,signed],index)=>{
    const node=dialHost.children[index];
    const needle=node.querySelector('[data-needle]');
    if(key==='p')needle.insertAdjacentHTML('beforebegin','<path data-goal="" d="M77 26L73.5 34H80.5Z" fill="#c57900"><title>Cílový výkon</title></path>');
    return {key,scale,unit,signed,needle,goal:node.querySelector('[data-goal]'),number:node.querySelector('strong')};
   });
  }
  for(const d of dials){
   if(d.goal&&d.target!==r.target){
    d.goal.setAttribute('transform',measurementPanel.needleTransform(r.target/1000,d.scale,true));d.target=r.target;
   }
   const reading=d.key==='p'?r.p/1000:r[d.key];
   const transform=measurementPanel.needleTransform(reading,d.scale,d.signed);
   if(transform!==d.transform){
    d.needle.setAttribute('transform',transform);
    d.transform=transform;
   }
   if(!numbers)continue;
   const digits=d.unit==='V'?1:2,formatted=fmt(reading,digits);
   if(d.last!==formatted){
    d.number.innerHTML=value(reading,d.unit,digits);
    d.last=formatted;
   }
  }
 }
 function display(r){
  dialReadings(r);
  const title=$('instruments').querySelector('.display>strong');
  const label=review?'Uložený odečet':examined?'Odečet z grafu':'Analyzátor generátoru';
  if(title&&title.textContent!==label)title.textContent=label;
  if(view==='wiring'){
   const face=$('fieldFace');
   if(face){
    const scale=mode==='dual'?3:mode==='short'?5:10;
    if(!face.firstElementChild){
     face.innerHTML=measurementPanel.dial('',{value:0,scale,unit:'A',faceOnly:true});
    }
    const meter=$('fieldNumber');
    const needle=face.querySelector('[data-needle]');
    const turn=measurementPanel.needleTransform(r.rotor,scale);
    if(needle.getAttribute('transform')!==turn)needle.setAttribute('transform',turn);
    model?.ammeter?.(r.rotor,scale);
    const reading=r.rotor.toFixed(2).replace('.',',');
    if(meter.textContent!==reading)meter.textContent=reading;
   }
   [r.u,r.i,r.p/1000].forEach((v,j)=>{
    const node=$('rackValue'+j);
    const reading=s.running||automatic()?v.toFixed(j===0?1:2).replace('.',','):'—';
    if(node.textContent!==reading)node.textContent=reading;
   });
   const updateAnalyzer=root=>{
    const lcd=root.querySelector('[data-analyzer-value]');
    if(!lcd)return;
    const reading=$(lcd.dataset.analyzerValue==='V'?'rackValue0':'rackValue1').textContent;
    if(lcd.textContent!==reading)lcd.textContent=reading;
   };
   updateAnalyzer(overview);
   if($('schemeDialog').open)updateAnalyzer(enlarged);
  }
  const dual=mode==='dual';
  for(let j=0;j<3;j++){
   for(const k of ['voltages','lines','currents'])put(k+j,r[k][j]);
   for(const k of ['active','reactive']){
    const total=k==='active'?r.p:r.q;
    put(k+j,dual?null:total/3,1);
   }
  }
  [r.p,r.q,r.apparent,r.pf,r.f].forEach((v,j)=>put('sum'+j,v,j<3?1:2,['W','var','VA','','Hz'][j]));
  if(mode==='load')$('sum3').parentNode.dataset.kind=factorKind(r);
  const field=dual?'I_{\\text{rot}}':'I_b';
  const info=[['n',r.rpm,'min^{-1}',1],[field,r.rotor,'A',2]];
  if(!dual&&mode!=='slip')info.push(['U_b',fieldVoltage(r),'V',1]);
  if(mode==='load')info.push(['\\Delta P',r.p-r.target,'W',1]);

  const extra=$('extra');
  extra.classList.toggle('speedWarning',speedTest()&&s.running&&offSpeed(r));
  const extraKey=info.map(([k,x,u,n])=>k+fmt(x,n)).join('/');
  if(extra.dataset.reading===extraKey)return;
  extra.dataset.reading=extraKey;
  const html=info.map(([k,x,u,n])=>'<span>'+math(k+'='+(typeof x==='string'?x:fmt(x,n)+'\\,\\mathrm{'+u+'}'))+'</span>').join('');
  extra.innerHTML=html;
 }
 function put(id,x,n=2,unit=''){
  const node=$(id),key=fmt(x,n);
  if(node.dataset.reading!==key){node.dataset.reading=key;node.innerHTML=value(x,unit,n)}
 }

 const speedTest=()=>mode==='no'||mode==='short';
 const fieldVoltage=r=>r.ib*5.8;
 let alternatePlot=false;
 const offSpeed=r=>Math.abs(r.rpm-M.rated.speed)>2;
 function noLoadWarning(r){
  const a=s.sweep,last=series.no.at(-1);
  if(!a)return '';
  if(a.minor)return 'Dílčí smyčka. Vrať se na '+a.edge.toFixed(2).replace('.',',')+' A.';
  if(!a.down&&last?.down)return 'Vrať se k vrcholu a potom snižuj buzení.';
  if(last&&a.down===!!last.down&&(a.down?r.ib>last.ib+.002:r.ib<last.ib-.002))return a.down?'Pokračuj ve snižování buzení.':'Pokračuj ve zvyšování buzení.';
  return '';
 }
 function tip(r){
  if(mode==='load'&&!s.connected)return 'Zvol „Spustit přifázované“.';
  if(!wired())return view==='graphs'?(rack.hasError()?'Oprav chybu v zapojení.':'Nejprve dokonči zapojení.'):'';
  if(s.reversal)return !s.rpm?'Zastaveno · změna směru':s.direction===s.reversal.from?'Měnič brzdí soustrojí.':'Rozběh v opačném směru.';
  if(!s.running)return s.rpm>1?'Doběh soustrojí.':'Zapni zdroj.';
  if(mode==='sync'){
   if(!r.canConnect)return 'Sled fází se liší. Změň směr AM.';
   if(r.freqWarning)return 'Lze sepnout s rázem. Dolaď frekvenci měničem.';
   if(r.voltageWarning)return 'Lze sepnout s rázem. Dolaď napětí buzením.';
   if(r.phaseWarning)return 'Lze sepnout s rázem. Vyčkej na zelené pásmo.';
   return 'Podmínky hladkého připojení splněny.';
  }
  if(mode==='slip'){
   if(s.direction!==s.grid)return 'Změň směr AM.';
   if(Math.abs(s.hz-50)<.005)return 'Nastav malý nenulový skluz.';
   if(!readySlip())return 'Vyčkej na celý průběh proudu.';
   if(complete('slip'))return 'Oba extrémy zapsány.';
   if(automatic())return 'Ulož minimum a maximum proudu.';
   if(view==='wiring')return 'Otevři Grafy a protokol a zastav záznam.';
   if(!frozen)return 'Zastav záznam a vyber v grafu minimum a maximum.';
   if(cursors.length<2)return 'Klikni v grafu na minimum a maximum proudu.';
   return 'Zapiš oba extrémy z průběhu.';
  }
  if(mode==='dual'&&!s.rotorHeld&&!series.dual.some(point=>point.axis==='d'))return 'Pro odečet maxima přidrž rotor a nastav jeho polohu.';
  if(mode==='load'&&coupling)return (coupling.severity?'Připojeno s rázem':'Hladké připojení')+' ('+coupling.degrees.toFixed(1).replace('.',',')+'°).';
  if(mode==='no'&&noLoadWarning(r))return noLoadWarning(r);
  if(speedTest()&&offSpeed(r))return 'Mimo 1 000 ot/min. Lze uložit.';
  if(s.settled<.35)return 'Vyčkej na ustálení.';
  if(mode==='load'){
   if(Math.abs(r.p-r.target)>tolerance())return s.hold?'Výkon se dorovnává.':r.p>r.target?'Zvyš frekvenci měniče.':'Sniž frekvenci měniče.';
   if(r.i>14.5)return 'Proud přesahuje jmenovitou hodnotu.';
   return complete('load')?'Všechny hladiny změřeny.':curveDone(s.target)?'Hladina změřena. Zvol další výkon.':'Proměř minimum i obě strany křivky.';
  }
  if(mode==='dual')return complete(mode)?'Obě polohy změřeny.':'Najdi maximum i minimum proudů při stejném napětí.';
  if(mode==='no'){
   if(s.sweep?.down&&!M.spansRated(series.no))return 'Vzestupná větev nepokrývá 400 V.';
   if(s.sweep?.down)return 'Sestupná větev. Snižuj buzení.';
   return 'Vzestupná větev. Zvyšuj buzení.';
  }
  if(complete(mode))return 'Měření splněno. Pokračuj do další etapy.';
  return 'Zvyšuj buzení až ke jmenovitému proudu.';
 }
 const tolerance=()=>Math.max(35,Math.abs(s.target)*.015);
 const readySlip=()=>history.length>2&&history.at(-1).time-history[0].time>=.5/Math.abs(50-s.hz);
 function requestRecord(){
  if(mode!=='slip'||!automatic()){record();return}
  if(!s.running||!wired()||review)return;
  if(mode==='slip'&&(s.direction!==s.grid||Math.abs(s.hz-50)<.005)){say(tip(current()));return}
  pending=true;message='';refresh();
 }
 function record(){
  const r=current();
  if(review||locked()||!r||!wired()||!s.running)return;
  message='';
  if(mode==='sync'){
   if(!r.canConnect){say('Sepnutí blokováno. '+tip(r));return}
   const degrees=s.phase*180/Math.PI;
   const severity=r.severity;
   sound.synchronize(severity);
   coupling={start:performance.now(),degrees,severity};
   s.connected=true;s.rpm=1000;s.hz=M.clamp(s.hz,driveRange.min,driveRange.max);s.watts=0;s.phase=0;s.settled=0;
   paired=true;s.suggestGraphs=true;save();enter('load','wiring');return;
  }
  if(mode==='slip'){
   if(!readySlip()||s.direction!==s.grid){say(tip(r));return}
   if(automatic()){
    frozen=true;
    cursors=[history.reduce((a,b)=>a.i<b.i?a:b),history.reduce((a,b)=>a.i>b.i?a:b)];
    if($('freeze'))$('freeze').textContent='Spustit záznam';
   }
   const samples=cursors.slice().sort((a,b)=>a.i-b.i);
   if(samples.length!==2){say('Vyber oba extrémy proudu.');return}
   const low=Math.min(...history.map(r=>r.i)),high=Math.max(...history.map(r=>r.i));
   if(samples[0].i>low*1.025||samples[1].i<high*.975){
    say('Upřesni polohy kurzorů v extrémech proudu.');return;
   }
   log.slip.push(...samples.map((r,j)=>({...r,axis:j?'q':'d',time:r.time-history[0].time})));
  }else if(mode==='dual'){
   const alignment=Math.cos(3*r.angle*Math.PI/180)**2;
   const extreme=alignment<=.003||alignment>=.997;
   if(!freeMode()&&!extreme)r.excluded='Mimo osu d nebo q';
   else if(!freeMode()&&Math.abs(r.u-27.7)>1.2)r.excluded='Uprav napětí zdroje';
   else if(!freeMode()&&series.dual.some(x=>x.u!==r.u))r.excluded='Jiné napětí než u prvního bodu';
   r.axis=extreme?(alignment>.5?'d':'q'):'';
   log.dual.push(r);
  }else{
   if(mode==='no'){
    if(!log.no.length)s.sweep=null;
    M.trackSweep(s,series.no);
    const warning=noLoadWarning(r);
    if(warning)r.excluded=warning;
    else r.down=!!s.sweep?.down;
    if(r.down&&s.sweep)r.peak=s.sweep.peak;
   }
   log[mode].push(r);
   if(speedTest()&&!r.excluded)accepted=false;
  }
  updateLog(true);
 }
 function updateLog(added=false){
  endInspection();
  series=M.seriesFor(log);
  if(!curveDone(0)&&!freeMode())s.hold=false;
  save();tabs();message='';dirty=true;
  const rows=dataRows(),last=rows.at(-1),count=rows.length;
  selectedPoint=added?last:null;
  if(mode==='no')probe=undefined;
  receipt=null;
  if(added){
   const temporary=own||storageError;
   const prefix=own?'V ukázce':storageError?'Jen v paměti':'Uloženo';
   const id=mode==='slip'?(count-1)+'–'+count:count;
   receipt={until:performance.now()+1800,label:temporary?prefix+' '+id:'✓ Uloženo '+id,warning:!!last.excluded||!!storageError};
   message=prefix+' · '+(mode==='slip'?'body ':'bod ')+id;
   if(last.excluded)message=mode==='no'?prefix+' · dílčí smyčka':message+' · '+last.excluded;
   else if(speedTest()&&offSpeed(last))message+=' · '+Math.round(last.rpm)+' místo 1 000 ot/min';
   else if(mode==='no')message+=last.down?' · sestup':' · vzestup';
  }
  runControls();
  if(view==='graphs')table();
  refresh();
 }
 let stress=0,vibration=0;
 function driveSound(r){
  const stopped=(review?.source??mode)==='dual';
  stress=s.running?M.overload(r):0;
  sound.set({powered:s.running,voltage:s.running?(stopped?s.feed/400:Math.min(1,s.hz/50)):0,
   hz:stopped?50:s.hz,rpm:stopped?0:s.rpm,stress});
 }
 function refresh(){
  const r=M.read(s,review?.source??mode,mixed);
  driveSound(r);
  if(mode==='fit')return;
  if(review){display(review.point);drawPlot(review.point);return}
  if(!r){
   enter('sync');say('Ztráta synchronismu. Zvyš buzení a znovu připoj stroj.');return;
  }
  if(mode==='dual'){
   model?.shield?.(+$('shield').value,s.running);
   if(fieldOpen){
    $('gripSection').textContent=s.rotorHeld?'Uvolnit':'Přidržet';
    $('gripSection').setAttribute('aria-pressed',String(s.rotorHeld));
    if(!hidden3&&view==='wiring')paintSection?.(s,wave());
   }
  }
  if(mode==='dual'&&!gripping){
   const angle=s.angle.toFixed(1);
   $('angle').value=angle;
   if(document.activeElement!==$('angleNum'))$('angleNum').value=angle;
  }
  display(examined??r);
  $('power').disabled=mode!=='load'&&!wired();
  if($('direction')){
   const changing=!!s.reversal,hz=$('hz'),num=$('hzNum');
   $('direction').disabled=changing||(!s.running&&s.rpm>0);
   const name='Směr AM '+(s.direction===1?'↻':'↺');
   if($('direction').textContent!==name)$('direction').textContent=name;
   if(changing||hz.disabled){
    hz.disabled=num.disabled=changing;
    hz.min=num.min=!changing&&mode==='slip'?49.51:0;
    hz.value=num.value=s.hz.toFixed(2);
   }
  }
  if($('freeze'))$('freeze').disabled=!readySlip()||!s.running;
  if(mode==='load'){
   const diff=s.hz-M.rated.frequency;
   const offset=$('driveOffset');
   const label='  Δf '+(diff<-.0005?'−':diff>.0005?'+':'')+Math.abs(diff).toFixed(3).replace('.',',')+' Hz';
   if(offset.textContent!==label)offset.textContent=label;
  }
  if(mode==='load'){
   $('hold').disabled=!curveDone(0)&&!freeMode();
   $('hz').disabled=$('hzNum').disabled=s.hold;
  }
  if(s.hold){
   $('hz').value=s.hz;$('hzNum').value=s.hz.toFixed(3);
  }
  const live=s.running&&!s.reversal&&wired(),saveButton=$('record');
  if(mode==='sync')saveButton.disabled=!live;
  else{
   const slip=mode==='slip';
   const manualBlocked=slip&&(!readySlip()||cursors.length!==2||s.direction!==s.grid);
   saveButton.disabled=locked()||!live||pending||(!automatic()&&manualBlocked);
   if(pending&&slip&&readySlip()){
    pending=false;record();return;
   }
   if(receipt&&performance.now()>=receipt.until){receipt=null;if(mode==='load'||mode==='no')message=''}
   const count=dataRows().length;
   const label=pending?'Čekám…':receipt?.label||('Uložit'+(count?' · '+count:''));
   if(saveButton.textContent!==label)saveButton.textContent=label;
   saveButton.classList.toggle('saved',!!receipt);
   saveButton.classList.toggle('warning',!!receipt?.warning);
  }
  $('next').disabled=!complete(mode)||mode==='sync'||oldIndex>=0;
  $('next').hidden=mode==='sync';
  if(message.startsWith('Sepnutí')&&r.canConnect)message='';
  const hint=storageError&&!own?'Jen v paměti. Ulož CSV před zavřením.':oldIndex>=0?'Prohlížíš dřívější pokus.':closed[mode]?'Měření ukončeno.':pending?'Čekám na celý průběh proudu.':message||tip(r);
  if(view==='wiring'&&wired()&&$('wireHint').textContent!==hint)$('wireHint').textContent=hint;
  if(lastTip!==hint||$('notice').textContent!==hint){$('notice').textContent=hint;lastTip=hint}
  if(mode==='sync')syncFace(r);
  else if(view==='graphs')drawPlot(r);
 }
 function fitControls(){
  $('controls').innerHTML='<label class="adjust">Sklon přímky<input id="slope" type="range" min="90" max="165" step=".5" value="'+gradient+'"><output id="slopeValue"></output></label>';
  $('instruments').innerHTML='<div id="construction"></div><div class="answers">'+
   ['X_{d\\text{nas}}=\\dfrac{U_n}{\\sqrt{3}\\,I_{k0}}','X_d=\\dfrac{U_n}{\\sqrt{3}\\,I_\\delta}'].map((formula,i)=>'<label>'+math(formula+'=')+' <input id="answer'+i+'" type="number" step=".01" min="0"> '+math('\\Omega')+'</label>').join('')+'</div>';
  $('actions').innerHTML=button('check','Ověřit výpočet')+button('next','Pokračovat');
  function construction(){
   const f=fitted();
   if(automatic()){
    [f.saturated,f.unsaturated].forEach((x,j)=>{
     const input=$('answer'+j);
     input.type='text';input.readOnly=true;input.placeholder='—';
     input.value=Number.isFinite(x)?x.toFixed(2).replace('.',','):'';
    });
   }
   $('check').disabled=!f.ik||!f.id;
   $('slopeValue').innerHTML=value(gradient,'V/A',1);
   $('construction').innerHTML='<h2>Odečty pro '+value(400,'V',0)+'</h2><table><tr><th>Charakteristika</th><th>'+math('I_b')+'</th><th>'+math('I_k')+'</th></tr>'+
    [['Naprázdno',f.ib,f.ik,'I_{k0}'],['Vzduchová mezera',f.gap,f.id,'I_\\delta']].map(([k,b,i,symbol])=>'<tr><th>'+k+'</th><td>'+value(b,'A')+'</td><td>'+math(symbol+'=')+value(i,'A')+'</td></tr>').join('')+'</table>';
   $('notice').textContent=!M.spansRated(series.no)?'Vzestupná větev naprázdno nepokrývá 400 V.':
    !f.ik||!f.id?'Doplň rozsah nakrátko nebo uprav sklon.':
    automatic()?'Prolož počáteční část charakteristiky a ověř sklon přímky.':'Prolož počáteční část a doplň obě reaktance.';
   $('next').disabled=!accepted;
   dirty=true;drawPlot();
  }
  $('slope').oninput=()=>{gradient=+$('slope').value;accepted=false;save();tabs();construction()};
  $('check').onclick=()=>{
   const f=fitted();
   if(!f.ik||!f.id)return;
   const ok=Math.abs(gradient-125)<=7&&[f.saturated,f.unsaturated].every((v,j)=>Math.abs(Number($('answer'+j).value.replace(',','.'))-v)<.03*v);
   if(ok){accepted=true;save();tabs();$('next').disabled=false}
   say(ok?'Výpočet souhlasí.':'Zkontroluj sklon přímky a přepočet sdruženého napětí.');
  };
  $('next').onclick=()=>enter('slip');
  construction();
 }
 // Při stojícím pohonu se ciferník nepřekresluje v animační smyčce.
 const scopeSize=new ResizeObserver(()=>{
  if(mode==='sync'&&$('scope')?.clientHeight){
   const r=current();
   synchroscope($('scope'),s.phase,r.canConnect&&!r.severity);
  }
 });
 function syncPanel(){
  scopeSize.disconnect();
  $('syncPanel').innerHTML='<div id="syncRead"></div><div id="dial"><canvas id="scope" aria-label="Synchronoskop"></canvas><div id="lampRing" role="img" aria-label="Fázovací žárovky">'+
    Array.from({length:6},(_,j)=>'<i style="--j:'+j+'"></i>').join('')+'</div></div>'+
    '<div id="difference"></div><div id="checks"></div>';
  scopeSize.observe($('scope'));
 }
 function syncFace(r){
  const data=[['Generátor',r.u,r.f],['Síť',400,50],['Rozdíl',r.u-400,r.f-50]];
  $('syncRead').innerHTML=data.map(([k,u,f],j)=>'<div>'+k+'<strong>'+value(u,'V',1)+'</strong>'+
   (j<2?'<span class="voltageTrack" style="--level:'+M.clamp(u/600*100,0,100)+'%"></span>':'<span></span>')+value(f,'Hz')+'</div>').join('');
  const lamps=$('lampRing').querySelectorAll('i');
  lamps.forEach((lamp,j)=>{
   const level=Math.min(1,r.lamps[[0,0,2,1,1,2][j]]/460);
   lamp.style.background='hsl(43 98% '+(15+level*62)+'%)';
   lamp.style.boxShadow='0 0 '+level*24+'px #ffb712';
  });
  $('difference').innerHTML=r.differences.map((v,k)=>'<span>'+math('\\Delta U_'+(k+1))+' '+value(v,'V',1)+'</span>').join('');
  $('checks').innerHTML=['Sled fází','Frekvence','Napětí','Fáze'].map((t,j)=>j===3&&r.phaseWarning||j===1&&r.freqWarning||j===2&&r.voltageWarning?'<span class="warn">⚠ '+t+'</span>':'<span class="'+(r.checks[j]?'ok':'bad')+'">'+(r.checks[j]?'✓ ':'× ')+t+'</span>').join('');
  synchroscope($('scope'),s.phase,r.canConnect&&!r.severity);
 }
 // Geometrie ručky a stupnice ze cvičení Připojit synchronák (cviceni/sit.js).
 function synchroscope(canvas,th,ready){
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  if(canvas.width!==2*w||canvas.height!==2*h){canvas.width=w*2;canvas.height=h*2}
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
  const side=w>=h+112&&h<190,cy=h/2,pad=Math.max(9,h*.058);
  const cx=side?w/2-52:w/2;
  const r=Math.max(1,Math.min(w*.46,(cy-(side?3:2*pad))/1.05)),rad=Math.PI/180;
  const point=(a,b,t=th)=>[cx+r*(-a*Math.sin(t)+b*Math.cos(t)),cy+r*(-a*Math.cos(t)-b*Math.sin(t))];
  function circle(size,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(cx,cy,r*size,0,2*Math.PI);ctx.fill();
  }
  circle(1.05,'#a4bbc2');circle(1,'#17384a');circle(.85,'#eef5f6');
  for(const [limit,color] of [[M.phaseBand.limit,'#f1a634'],[M.phaseBand.smooth,'#33d5a5']]){
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=r*.145;
   ctx.arc(cx,cy,.922*r,(-90-limit)*rad,(-90+limit)*rad);ctx.stroke();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#153646';
  ctx.font='600 '+Math.max(10,r*.1)+'px system-ui';
  for(let n=0;n<360;n+=5){
   ctx.beginPath();ctx.strokeStyle='white';ctx.lineWidth=n%30?1:2;
   ctx.moveTo(...point(.976,0,n*rad));ctx.lineTo(...point(n%30?.928:.87,0,n*rad));ctx.stroke();
   if(n%45===0)ctx.fillText((n>180?n-360:n)+'°',...point(.69,0,n*rad));
  }
  ctx.beginPath();
  for(const [a,b] of [[-.16,-.02],[.76,-.019],[.76,-.055],[.93,0],[.76,.055],[.76,.019],[-.16,.02]])ctx.lineTo(...point(a,b));
  ctx.fillStyle=ready?'#00846d':'#cc8323';ctx.fill();circle(.06,'#193d50');
  const labelX=side?cx+1.05*r+56:cx;
  if(side)ctx.font='600 12px system-ui';
  ctx.fillText('Synchronoskop',labelX,side?cy-11:pad);
  if(side)ctx.font='600 16px system-ui';
  ctx.fillText((th/rad).toFixed(1).replace('.',',')+'°',labelX,side?cy+12:h-pad);
 }

 // Předchozí pokus se pouze zobrazuje. Pohon, síť a poslední měření
 // zůstávají nezávislé na tom, kterou řadu student právě prohlíží.
 const locked=()=>oldIndex>=0||!!closed[mode];
 const shownRows=()=>oldIndex>=0?archive[mode][oldIndex]:log[mode]||[];
 function runControls(){
  const bank=archive[mode],bar=$('runBar'),pick=$('runPick');
  const atBoard=view==='wiring',toolbar=$('station').querySelector('.wire-toolbar');
  const show=!!bank&&(!atBoard||s.running)&&(!review||bank.length>0);
  toolbar.hidden=show&&atBoard;
  bar.hidden=!show;
  if(!show)return;
  if(atBoard)toolbar.after(bar);else $('records').before(bar);
  const index=oldIndex<0?bank.length:oldIndex;
  pick.replaceChildren(...[...bank,log[mode]].map((_,j)=>new Option('Pokus '+(j+1),j)));
  pick.value=index;pick.disabled=!bank.length;
  $('finishRun').textContent=closed[mode]?'Obnovit zápis':'Ukončit měření';
  $('finishRun').hidden=$('newRun').hidden=!!review;
  $('finishRun').disabled=oldIndex>=0||!log[mode].length||!!review;
  $('newRun').disabled=oldIndex>=0||!log[mode].length||!!review;
 }
 function toggleRun(){
  if(!archive[mode]||review||oldIndex>=0||!log[mode].length)return;
  closed[mode]=!closed[mode];
  endInspection();receipt=null;message='';dirty=true;
  save();runControls();if(view==='graphs')table();refresh();
 }
 $('finishRun').onclick=toggleRun;
 $('newRun').onclick=()=>{
  if(!archive[mode]||review||oldIndex>=0||!log[mode].length)return;
  archive[mode].push(log[mode]);
  log[mode]=[];closed[mode]=false;
  if(mode==='no')s.sweep=null;
  if(speedTest())accepted=false;
  updateLog();
 };
 $('runPick').onchange=()=>{
  const j=+$('runPick').value;
  oldIndex=j===archive[mode].length?-1:j;
  endInspection();receipt=null;selectedPoint=null;probe=undefined;dirty=true;message='';
  if(review){
   const rows=shownRows(),point=rows.find(r=>r.target===review.target)??rows.at(-1);
   review.point=point;review.target=point.target;review.loadSign=Math.sign(point.target)||-1;
   reviewControls();
  }
  runControls();if(view==='graphs')table();refresh();
 };
 function dataRows(){
  if(mode==='fit')return [...series.no,...log.short];
  if(mode==='load')return shownRows().filter(r=>r.target===(review??s).target);
  return shownRows();
 }
 const keyOf=k=>({no:alternatePlot?'ub':'u',short:alternatePlot?'ub':'i',fit:'u',dual:alternatePlot?'rotor':'i',slip:'i',load:graph}[k]);
 let selectedPoint=null,examined=null;
 function endInspection(){examined=null}
 $('controls').addEventListener('input',endInspection,true);
 $('controls').addEventListener('click',endInspection,true);
 function reviewControls(){
  const levels=loadTargets.filter(p=>shownRows().some(r=>r.target===p));
  $('controls').innerHTML='<label>Výkon <select id="target"></select></label><label>Bod <select id="samplePick"></select></label>';
  for(const p of levels)$('target').add(new Option(String(p/1000).replace('-','−')+' kW',p));
  $('target').value=review.target;
  $('target').onchange=()=>selectSample(shownRows().find(r=>r.target===+$('target').value));
  $('samplePick').onchange=()=>selectSample(dataRows()[+$('samplePick').value]);
  $('notice').textContent='';
  $('actions').innerHTML=button('detail','Výpočet bodu')+button('reviewReturn','K fázování')+
   (freeMode()?button('startLoad','Spustit přifázované'):'');
  if($('startLoad'))$('startLoad').onclick=startLoad;
  $('detail').onclick=()=>pointDetail(review.point);
  $('reviewReturn').onclick=()=>enter('sync');
  instruments();
  $('instruments').querySelector('.display>strong').textContent='Uložený odečet';
 }
 function highlightSample(){
  const records=$('records'),selectedIndex=dataRows().indexOf(selectedPoint);
  for(const node of records.querySelectorAll('[data-index]')){
   node.classList.toggle('selected',node.dataset.index===String(selectedIndex));
  }
  const picked=records.querySelector('.selected');
  if(!picked)return;
  const box=records.getBoundingClientRect(),at=picked.getBoundingClientRect();
  const top=box.top+records.querySelector('thead').getBoundingClientRect().height;
  if(at.top<top)records.scrollTop+=at.top-top;
  else if(at.bottom>box.bottom)records.scrollTop+=at.bottom-box.bottom;
 }
 function selectSample(r){
  selectedPoint=r;
  if(examined!==r)endInspection();
  if(review){
   const changed=r.target!==review.target;
   review.point=r;review.target=r.target;
   if(r.target)review.loadSign=Math.sign(r.target);
   $('target').value=r.target;
   if(changed){dirty=true;table()}
   $('samplePick').value=dataRows().indexOf(r);
   display(r);
  }
  highlightSample();
  drawPlot(current());
 }
 function pointDetail(r){
  selectSample(r);
  const k=mode==='fit'?(log.short.includes(r)?'short':'no'):mode;
  const rows=k==='load'?shownRows().filter(row=>row.target===r.target):mode==='fit'?log[k]:shownRows();
  $('pointTitle').textContent=names[k]+' · bod '+(rows.indexOf(r)+1);
  const fields=$('pointCalculations');
  fields.replaceChildren();
  if(r.excluded){
   const note=document.createElement('strong');
   note.className='excludedNote';
   note.textContent='Mimo vyhodnocení · '+r.excluded;
   fields.append(note);
  }
  const group=(title,...lines)=>{
   const section=document.createElement('section');
   section.innerHTML='<h3>'+title+'</h3>'+lines.map(line=>'<div>'+math(line)+'</div>').join('');
   fields.append(section);
  };
  const n=fmt,unit=(x,u,d=2)=>n(x,d)+'\\,\\mathrm{'+u+'}';
  const voltage=unit(r.u,'V',1),amps=unit(r.i,'A',3),ib=unit(r.ib,'A',3);
  if(k==='slip'){
   const d=r.axis==='d',u=d?'U_{\\max}':'U_{\\min}',i=d?'I_{\\min}':'I_{\\max}';
   group(d?'Podélná poloha':'Příčná poloha',u+'='+voltage,i+'='+amps);
   if(r.i>0)group('Synchronní reaktance','X_'+r.axis+'=\\frac{'+u+'}{\\sqrt{3}\\,'+i+'}',
    '\\frac{'+n(r.u)+'}{\\sqrt{3}\\cdot '+n(r.i,3)+'}\\approx '+unit(r.u/(Math.sqrt(3)*r.i),'\\Omega'));
  }else if(k==='dual'){
   const suffix=r.axis?'_'+r.axis:'';
   group('Poloha rotoru','\\alpha='+n(r.angle,1)+'^\\circ','I_{\\text{rot}}='+unit(r.rotor,'A',3));
   group('Napájené fáze','U='+voltage+',\\quad I='+amps,'|P|='+unit(Math.abs(r.p),'W'));
   if(r.i>0&&r.u>0){
    const c=M.clamp(Math.abs(r.p)/(r.u*r.i),0,1);
    group('Fázový posun','\\cos\\varphi=\\frac{|P|}{U I}',
     '\\frac{'+n(Math.abs(r.p))+'}{'+n(r.u,1)+'\\cdot '+n(r.i,3)+'}\\approx '+n(c,3));
    group('Rázová reaktance',"X"+suffix+"''=\\frac{U}{2I}\\sin\\varphi",
     '\\frac{'+n(r.u,1)+'\\cdot '+n(Math.sqrt(1-c*c),3)+'}{2\\cdot '+n(r.i,3)+'}\\approx '+unit(Math.abs(r.q)/(2*r.i*r.i),'\\Omega'));
   }
  }else{
   const readings=['I_b='+ib,k==='no'?'U_0='+voltage:(k==='short'?'I_k':'I_s')+'='+amps];
   if(k!=='load')readings.push('n='+unit(r.rpm,'min^{-1}',1)+(offSpeed(r)?'\\ne n_n':''));
   group(k==='no'?(r.down?'Sestupná větev':'Vzestupná větev'):'Odečet',...readings);
   if(k==='short'){
    group('Střední proud','I_k=\\frac{I_1+I_2+I_3}{3}',
     '\\frac{'+r.currents.map(a=>n(a,2)).join('+')+'}{3}\\approx '+unit(M.mean(r.currents),'A'));
   }else if(k==='no'){
    group('Sdružené napětí','U_0=\\sqrt{3}\\,\\frac{U_1+U_2+U_3}{3}',
     '\\sqrt{3}\\cdot '+n(M.mean(r.voltages),2)+'\\approx '+voltage);
   }else{
    group('Výkony','P='+unit(r.p,'W',1),'Q='+unit(r.q,'var',1));
    group('Zdánlivý výkon','S=\\sqrt{3}\\,U I_s',
     '\\sqrt{3}\\cdot '+n(r.u,1)+'\\cdot '+n(r.i,3)+'\\approx '+unit(r.apparent,'VA',1));
    if(r.apparent>0)group('Celkový účiník'+(factorKind(r)?' · '+factorKind(r):''),'\\lambda=\\frac{|P|}{S}',
     '\\frac{'+n(Math.abs(r.p),1)+'}{'+n(r.apparent,1)+'}\\approx '+n(r.pf,3));
   }
   if(mode==='fit'){
    const f=fitted();
    if(f.ik&&f.id&&(accepted||automatic())){
     for(const [name,x,i,z] of [['Nasycená reaktance','X_{d\\text{nas}}',f.ik,f.saturated],['Nenasycená reaktance','X_d',f.id,f.unsaturated]]){
      group(name+' při jmenovitém napětí',x+'=\\frac{400}{\\sqrt{3}\\cdot '+n(i,3)+'}\\approx '+unit(z,'\\Omega'));
     }
    }
   }
  }
  // Nastavení nepřenáší běh pohonu ani stav síťového spínače.
  const canSet=!own&&!review&&!s.running&&s.rpm<1&&['no','short','dual'].includes(mode);
  presentMeasurementPoint($('pointDetail'),canSet?()=>{
   for(const [id,v] of mode==='dual'?[['angle',r.angle],['feed',r.u]]:[['hz',r.hz],['excitation',r.excitation]]){
    $(id).value=v;$(id).oninput();
   }
  }:null);
 }
 // Enter otevře detail, ale nesmí zároveň potvrdit tlačítko Zavřít.
 $('records').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('[data-index]'))e.preventDefault();
 });
 function table(){
  const rows=dataRows();
  const extra=mode==='load'?['P','Q','\\lambda']:mode==='dual'?['|P|','X^{\\prime\\prime}']:mode==='slip'?['X']:['n'];
  for(const id of ['undo','clear'])$(id).disabled=locked()||!!review||!rows.length||mode==='fit';
  $('readings').setAttribute('aria-pressed',!phaseTable);$('phases').setAttribute('aria-pressed',phaseTable);
  $('records').onkeydown=null;
  if(mode==='fit'&&!phaseTable){
   const cell=(r,k,n=2)=>!r?'<td></td>':'<td data-index="'+rows.indexOf(r)+'" tabindex="0" title="Zobrazit výpočet">'+value(r[k],'',n)+'</td>';
   const columns=[['Naprázdno ↑',series.no.filter(r=>!r.down),'u'],['Naprázdno ↓',series.no.filter(r=>r.down),'u'],['Nakrátko',log.short,'i']];
   const head=columns.map(([label,,k])=>'<th colspan="2">'+label+'</th>').join('');
   const units=columns.map(([,,k])=>'<th>'+math(style.title('I_b','A'))+'</th><th>'+math(k==='u'?style.title('U_0','V'):style.title('I_k','A'))+'</th>').join('');
   const count=Math.max(...columns.map(([,points])=>points.length));
   const body=Array.from({length:count},(_,i)=>'<tr>'+columns.map(([,pts,k])=>cell(pts[i],'ib')+cell(pts[i],k,k==='u'?1:2)).join('')+'</tr>').join('');
   $('records').innerHTML='<table class="comparison"><thead><tr>'+head+'</tr><tr>'+units+'</tr></thead><tbody>'+body+'</tbody></table>';
   const pick=e=>{
    const cell=e.target.closest('td[data-index]');
    if(cell)pointDetail(rows[+cell.dataset.index]);
   };
   $('records').onclick=pick;
   $('records').onkeydown=e=>{if(e.key==='Enter')pick(e)};
   $('records').scrollTop=0;highlightSample();return;
  }
  const measured=mode==='no'?['I_b','U_b','U_1','U_2','U_3','U_0','n']:['I_b','U_b','I_1','I_2','I_3','I_k','n'];
  const headers=phaseTable?['U_1','U_2','U_3','U_{12}','U_{23}','U_{31}','I_1','I_2','I_3']:
   speedTest()?measured:mode==='dual'?['\\alpha','U','I_1','I_2','I_{\\text{rot}}','I_s',...extra]:
   [mode==='slip'?'t':'I_b','U','I_1','I_2','I_3','I_s',...extra];
  const body=rows.map((r,j)=>{
   const first=mode==='slip'?r.time:mode==='dual'?r.angle:r.ib;
   const cols=mode==='no'?[r.ib,fieldVoltage(r),...r.voltages,r.u]:
    mode==='short'?[r.ib,fieldVoltage(r),...r.currents,M.mean(r.currents)]:
    mode==='dual'?[first,r.u,r.currents[0],r.currents[1],r.rotor,r.i]:[first,r.u,...r.currents,M.mean(r.currents)];
   if(mode==='load')cols.push(r.p,r.q,r.pf);
   else if(mode==='dual')cols.push(Math.abs(r.p),Math.abs(r.q)/(2*r.i*r.i));
   else if(mode==='slip')cols.push(r.u/(Math.sqrt(3)*r.i));
   else cols.push(r.rpm);
   return '<tr tabindex="0" '+(r.excluded?'data-excluded ':'')+'data-u="'+r.u+'" data-index="'+j+'" title="Zobrazit výpočet bodu"><th><button data-pick="'+j+'" aria-label="Výpočet bodu '+(j+1)+'">'+(r.excluded?'! ': '')+(r.axis||(mode==='slip'?['d','q'][j]:mode==='no'?(r.down?'↘':'↗'):j+1))+'</button></th>'+
    (phaseTable?[...r.voltages,...r.lines,...r.currents]:cols).map((v,i)=>!phaseTable&&speedTest()&&i===cols.length-1&&offSpeed(r)?
     '<td class="speedWarning" title="Mimo jmenovité otáčky 1 000 ot/min">'+value(v)+'</td>':'<td>'+value(v)+'</td>').join('')+'<td>'+(mode==='fit'||review||locked()?'':'<button data-delete data-remove="'+j+'" aria-label="Odebrat bod '+(j+1)+'">×</button>')+'</td></tr>';
  }).join('');
  const heading=k=>{
   const unit=({n:'min^{-1}',t:'s',P:'W','|P|':'W',Q:'var','\\alpha':'{}^\\circ'})[k]||
    ({I:'A',U:'V',X:'\\Omega'})[k[0]];
   return math(k)+(unit?'<span class="columnUnit"> '+math('[\\mathrm{'+unit+'}]')+'</span>':'');
  };
  $('records').innerHTML='<table'+(headers.length>7?' class="wideReadings"':'')+'><thead><tr><th></th>'+headers.map(k=>'<th>'+heading(k)+'</th>').join('')+'<th></th></tr></thead><tbody>'+body+'</tbody></table>';
  for(const node of $('records').querySelectorAll('[data-excluded]'))node.title='Mimo vyhodnocení · '+rows[node.dataset.index].excluded;
  $('records').scrollTop=$('records').scrollHeight;
  if(review){
   const picker=$('samplePick');
   picker.replaceChildren(...rows.map((r,j)=>new Option((j+1)+' · Ib = '+r.ib.toFixed(2).replace('.',',')+' A',j)));
   picker.value=rows.indexOf(review.point);
   selectedPoint=review.point;
  }
  highlightSample();
  bindMeasurementRows($('records'),node=>pointDetail(rows[+node.dataset.index]),node=>{
   const index=node.dataset.index;
   if(review||locked()||mode==='fit')return;
   if(mode==='slip')log.slip.splice(index-index%2,2);
   else log[mode].splice(log[mode].indexOf(rows[index]),1);
   if(mode==='no'&&!log.no.length)s.sweep=null;
   if(mode==='no'||mode==='short')accepted=false;
   updateLog();
  });
 }
 function graphPanel(){
  endInspection();
  const choice=mode==='load'?'<select id="quantity" aria-label="Osa grafu"><option value="i">V-křivky</option><option value="p">Činný výkon</option><option value="pf">Účiník</option><option value="q">Jalový výkon</option></select>':
   mode==='dual'?'<select id="quantity" aria-label="Osa grafu"><option value="i">Proud statoru</option><option value="rotor">Proud rotoru</option></select>':
   speedTest()?'<select id="quantity" aria-label="Osa grafu">'+(mode==='no'?'<option value="u">Napětí naprázdno</option>':'<option value="i">Proud nakrátko</option>')+'<option value="ub">Budicí napětí</option></select>':'';
  $('panel').innerHTML=row((mode==='slip'?button('freeze',frozen?'Spustit záznam':'Zastavit záznam'):'')+choice+'<div id="series" ></div>')+
   '<div class="plot" id="plot"></div>';
  if(choice){
   $('quantity').value=keyOf(mode);
   $('quantity').onchange=()=>{
    if(mode!=='load')alternatePlot=['ub','rotor'].includes($('quantity').value);
    else graph=$('quantity').value;
    dirty=true;refresh();
   };
  }
  if(mode==='slip'){
   $('freeze').onclick=()=>{
    pending=false;if(frozen)resetTrace();else frozen=true;
    message='';graphPanel();refresh();
   };
  }
  probe=undefined;
  watch.disconnect();watch.observe($('plot'));
  table();dirty=true;drawPlot(current());
  const plot=$('plot');
  function selectPoint(e){
   const bounds=plot.getBoundingClientRect();
   const x=(e.clientX-bounds.left)*plot.clientWidth/bounds.width;
   const y=(e.clientY-bounds.top)*plot.clientHeight/bounds.height;
   if(mode==='no'&&$('branchReading')){
    probe=M.clamp((x-axis.left)*axis.maxX/(axis.right-axis.left),0,axis.maxX);
    dirty=true;drawPlot(current());
   }
   if(mode==='fit'&&x>axis.left+5){
    const slope=(axis.bottom-y)/(axis.bottom-axis.y(1))*(axis.x(1)-axis.left)/(x-axis.left);
    $('slope').value=slope;$('slope').oninput();
   }
   if(mode==='slip'&&frozen&&history.length){
    const distance=r=>Math.abs(axis.x(r.time-history[0].time)-x);
    const sample=history.reduce((a,b)=>distance(a)<distance(b)?a:b);
    if(cursors.length<2)cursors.push(sample);
    else cursors[distance(cursors[0])<distance(cursors[1])?0:1]=sample;
    message='';refresh();
   }
  }
  function nearest(div,e,radius=e.pointerType==='touch'?17:9){
   const b=div.getBoundingClientRect();
   let best=null,dist=radius;
   for(const {x,y,r} of div.samples||[]){
    const dx=b.left+x*b.width/div.clientWidth-e.clientX;
    const dy=b.top+y*b.height/div.clientHeight-e.clientY;
    const d=Math.hypot(dx,dy);
    if(d<dist){dist=d;best=r}
   }
   return best;
  }
  function bindProbe(div,background){
   bindMeasurementPlot(div,e=>nearest(div,e),background,pointDetail);
   // Záchyt drží plocha grafu i při překreslení os nebo změně hladiny.
   const down=div.onpointerdown,move=div.onpointermove,up=div.onpointerup,cancel=div.onpointercancel;
   let grip=null;
   const inspect=r=>{
    if(!r)return;
    examined=r;if(!review&&mode!=='fit')display(r);
    if(mode==='no'){probe=r.ib;dirty=true}
    selectSample(r);
   };
   div.onpointerdown=e=>{
    if(!e.target.closest('.readingCross'))return down(e);
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,r:div.reading,moved:false};
    div.setPointerCapture(e.pointerId);
    inspect(grip.r);
   };
   div.onpointermove=e=>{
    if(!grip||e.pointerId!==grip.id)return move(e);
    if(Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>4)grip.moved=true;
    const r=nearest(div,e,Infinity);
    if(r&&r!==selectedPoint)inspect(r);
   };
   function release(e,open){
    const was=grip;grip=null;
    if(s.running)endInspection();
    if(open&&!was.moved)pointDetail(was.r);
    refresh();
   }
   div.onpointerup=e=>grip?release(e,true):up(e);
   div.onpointercancel=div.onlostpointercapture=e=>grip?release(e,false):cancel(e);
   div.onkeydown=e=>{
    if(!e.target.matches('.readingCross'))return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();pointDetail(div.reading);return}
    const dir=({ArrowLeft:-1,ArrowRight:1})[e.key];
    if(!dir)return;
    e.preventDefault();
    const points=div.samples.slice().sort((a,b)=>a.x-b.x);
    inspect(points[M.clamp(points.findIndex(p=>p.r===div.reading)+dir,0,points.length-1)].r);
    div.querySelector('.readingCross')?.focus({preventScroll:true});
   };
   div.onkeyup=e=>{if(s.running&&e.key.startsWith('Arrow')){endInspection();refresh()}};
  }
  bindProbe(plot,selectPoint);
  plot.style.touchAction=mode==='fit'?'none':'pan-y';
 }
 function sampleMarker(div,x,y,r,color,radius){
  div.samples.push({x,y,r});
  return style.marker(x,y,color,r.u,radius);
 }
 // Čárkovaná křivka je pod měřenými body. Kříž a odečet pracují pouze s nimi.
 function referencePaths(ax,power=false){
  return plotSeries.map(({reference,color})=>{
   if(reference.length<2)return '';
   const path=reference.map(({ib,i,p},j)=>(j?'L':'M')+ax.x(ib).toFixed(2)+' '+ax.y(power?15+p/1000:i).toFixed(2)).join('');
   return '<path data-reference d="'+path+'" stroke="'+color+'" stroke-opacity=".68" stroke-width="1.45" stroke-dasharray="8 4" fill="none"/>';
  }).join('');
 }
 function selection(div){
  const samples=div.samples;
  if(!samples?.length){div.querySelector('.readingCross')?.remove();div.reading=null;return ''}
  const focused=samples.find(p=>p.r===selectedPoint);
  const hit=focused??(mode==='no'&&$('branchReading')?
   samples.reduce((a,b)=>Math.abs(a.r.ib-(probe??3.2))<=Math.abs(b.r.ib-(probe??3.2))?a:b):
   samples[Math.floor(samples.length/2)]);
  let cross=div.querySelector('.readingCross');
  if(!cross){
   cross=document.createElement('button');
   cross.type='button';cross.className='readingCross';
   cross.title='Táhni průsečík pomocných os na bod nebo použij šipky. Kliknutím otevřeš výpočet.';
   cross.setAttribute('aria-label','Odečet z grafu, posun šipkami, výpočet klávesou Enter');
   cross.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6"/></svg><span></span>';
   div.append(cross);
  }
  const {x,y,r}=hit;
  div.reading=r;
  cross.style.left=x+'px';cross.style.top=y+'px';
  const label=cross.lastElementChild;
  const show=examined===r;
  label.hidden=!show;
  if(show&&(label.sample!==r||label.field!==keyOf(mode))){
   label.sample=r;label.field=keyOf(mode);
   const X=mode==='dual'?'\\alpha='+fmt(r.angle,1)+'^\\circ':mode==='slip'?'t='+fmt(r.time)+'\\,\\mathrm{s}':'I_b='+fmt(r.ib)+'\\,\\mathrm A';
   const Y=keyOf(mode)==='ub'?'U_b='+fmt(fieldVoltage(r))+'\\,\\mathrm V':
    keyOf(mode)==='rotor'?'I_{\\text{rot}}='+fmt(r.rotor)+'\\,\\mathrm A':
    mode==='no'||mode==='fit'&&!log.short.includes(r)?'U_0='+fmt(r.u,1)+'\\,\\mathrm V':
    mode==='load'&&graph==='p'?'P='+fmt(r.p/1000)+'\\,\\mathrm{kW}':
    mode==='load'&&graph==='pf'?'\\lambda='+fmt(r.pf,3)+'\\,\\text{'+factorKind(r)+'}':
    mode==='load'&&graph==='q'?'Q='+fmt(r.q,0)+'\\,\\mathrm{var}':
    (mode==='short'||mode==='fit'?'I_k':'I_s')+'='+fmt(r.i)+'\\,\\mathrm A';
   label.innerHTML=math(X)+'<br>'+math(Y);
  }
  label.classList.toggle('toLeft',x>div.clientWidth/2);
  label.classList.toggle('below',y<80);
  const a=axis;
  return '<path class="readingLines" d="M'+a.left+' '+y+'H'+a.right+'M'+x+' '+a.top+'V'+a.bottom+'"/>';
 }
 let axis,plotSeries,previousRange,probe;
 function compareBranches(){
  const up=plotSeries[0].rows,down=plotSeries[1].curve??plotSeries[1].rows;
  if(up.length<2||down.length<2)return '';
  const low=Math.max(up[0].ib,down.at(-1).ib),high=Math.min(up.at(-1).ib,down[0].ib);
  if(low>=high)return '';
  const ib=M.clamp(probe??selectedPoint?.ib??3.2,low,high);
  const delta=M.voltageFit(down,true,!!own)(ib)-M.voltageFit(up,false,!!own)(ib);
  const label=document.createElement('span');
  label.id='branchReading';
  label.innerHTML=math('I_b=')+value(ib,'A')+'  '+math('\\Delta U_0=')+value(delta,'V');
  $('series').append(label);
  if(probe===undefined||examined?.ib===ib)return '';
  const x=axis.x(ib);
  return '<path d="M'+x+' '+axis.top+'V'+axis.bottom+'" stroke="#547b86" stroke-width="1.5" stroke-dasharray="5 4"/>';
 }
 const factorKind=r=>Math.abs(r.q)<.5?'':r.q>0?'ind.':'kap.';
 function regulation(div){
  const {x,y,left,right,top}=axis;
  let paths='';
  const compact=right-left<550;
  const placed=[];
  const guides=M.powerFactorLoci(shownRows(),(review??s).loadSign);
  guides.sort((a,b)=>a.side-b.side||a.points.at(-1).i-b.points.at(-1).i);
  for(const {pf,side,points} of guides){
   const d=points.map(({ib,i},j)=>(j?'L':'M')+x(ib).toFixed(2)+' '+y(i).toFixed(2)).join('');
   paths+='<path data-pf="'+pf+'" d="'+d+'" stroke="#537687" stroke-opacity=".65" stroke-width="1.45" stroke-dasharray="5 5" fill="none"/>';
   const end=points.at(-1),tag=document.createElement('span');
   tag.className='plot-label pf-guide';
   tag.innerHTML=math((compact&&side?'':'\\lambda=')+(pf===1?'1':fmt(pf,1)))+(side?' '+factorKind(end):'');
   div.append(tag);
   const half=tag.offsetWidth/2,ht=tag.offsetHeight;
   const px=x(end.ib),py=y(end.i);
   const tx=side>0?right-half-1:M.clamp(px,left+half+1,right-half-1);
   let ty=Math.max(top+ht/2+1,py+(side>0?ht*.7:-ht));
   while(placed.some(p=>Math.abs(p.x-tx)<p.half+half+3&&Math.abs(p.y-ty)<ht+2)){
    ty-=ht+3;
    if(ty<top+ht/2){ty=Math.max(...placed.map(p=>p.y))+ht+3;break}
   }
   placed.push({x:tx,y:ty,half});
   if(Math.abs(ty-py)>ht+1||Math.abs(tx-px)>half+6)paths+='<path d="M'+tx+' '+ty+'L'+px+' '+py+'" stroke="#79949e" fill="none" stroke-dasharray="2 4"/>';
   tag.style.left=tx+'px';tag.style.top=ty+'px';
  }
  return paths;
 }
 function drawPlot(live){
  const div=$('plot');
  if(view!=='graphs'||!div||div.clientWidth<10||div.clientHeight<10)return;
  const slip=mode==='slip',dual=mode==='dual',load=mode==='load',fit=mode==='fit';
  const noLoad=fit||mode==='no';
  const plotted=oldIndex<0?series:M.seriesFor({...log,[mode]:shownRows()});
  const peak=key=>Math.max(0,...(fit?log.no:shownRows()).map(r=>r[key]),!locked()&&!fit&&s.running&&live?live[key]:0);
  const field=keyOf(mode),yMax={u:noLoad?Math.max(500,peak('u')):700,i:dual?5:slip?6:load?Math.max(16,...plotted.load.map(r=>Math.ceil(r.i))):16,pf:1,q:12000,rotor:3}[field];
  const offset=field==='q'?12000:field==='p'?15:0;
  const xmax=dual?120:slip?Math.max(own&&frozen?4:3,Math.min(55,.55/Math.abs(50-s.hz))):load?10:noLoad?Math.max(5,Math.ceil(peak('ib'))):5;
  const ymax=field==='ub'?xmax*6:offset?2*offset:yMax;
  const range=xmax+'/'+Math.ceil(ymax/100);
  if(noLoad&&range!==previousRange)dirty=true;
  previousRange=range;
  const dualAxis=fit||slip;
  const pointX=r=>dual?r.angle:slip?r.time-(history[0]?.time||0):r.ib;
  const pointY=r=>field==='ub'?fieldVoltage(r):offset+(field==='p'?r.p/1000:r[field]);
  if(dirty){
   const {columns,rows}=style.divisions(div);
   const second=dualAxis?{title:style.title(fit?'I_k':'U',fit?'A':'V'),color:colors[1],scale:1,ticks:style.ticks(fit?16:100,rows)}:null;
   const ticks=field==='q'?[0,6000,12000,18000,24000]:field==='p'?[0,5,10,15,20,25,30]:noLoad&&field==='u'?Array.from({length:1+Math.ceil(ymax/100)},(_,j)=>100*j):style.ticks(ymax,rows);
   axis=style.axes(div,style.ticks(xmax,columns),ticks,slip?style.title('t','s'):dual?'\\alpha\\;[{}^\\circ]':style.title('I_b','A'),
    {rotor:style.title('I_{\\text{rot}}','A'),ub:style.title('U_b','V'),u:style.title('U_0','V'),i:style.title(mode==='short'?'I_k':'I_s','A'),pf:'\\lambda',q:style.title('Q','var'),p:style.title('P','kW')}[field],
    {xScale:1,yScale:1,yColor:colors[0],titleInset:.92},second);
   axis.install('<g class="data"></g><g class="live"></g>');
   if(offset){
    const labels=div.querySelectorAll('.plot-label.tick-end');
    ticks.forEach((v,j)=>labels[j].innerHTML=math(String(v-offset)));
   }
   plotSeries=[];
   const add=(rows,label,color,secondary=false)=>plotSeries.push({rows,label,color,secondary});
   if(field==='ub')add(plotted[mode],'Buzení',colors[0]);
   else if(mode==='no'||fit){
    const up=plotted.no.filter(r=>!r.down),down=plotted.no.filter(r=>r.down);
    add(up,'Vzestupná',colors[0]);
    add(down,'Sestupná',fit?colors[2]:colors[1]);
    if(up.length&&down.length){
     const top=up.at(-1),first=down[0],descent=plotSeries.at(-1);
     // Naměřený vrchol patří do proložení obou větví, ale do odečtů jen jednou.
     // Pokud obrat proběhl mezi zápisy, spojíme přímo sousední odečty.
     if(top.ib>first.ib&&(first.peak==null||Math.abs(top.ib-first.peak)<.016)){
      descent.curve=[top,...down];
     }else descent.joinFrom=top;
    }
    if(fit)add(log.short,'Nakrátko',colors[1],true);
   }else if(load){
    targets.forEach((level,j)=>{
     const p=(review??s).loadSign*level;
     const rows=plotted.load.filter(r=>r.target===p);
     add(rows,value(p/1000,'kW',0),colors[j]);
     plotSeries.at(-1).reference=M.constantPowerCurve(rows);
    });
   }else if(slip){
    add(history,'Proud',colors[0]);add(history,'Napětí',colors[1],true);
   }else add(plotted[mode],dual?(field==='rotor'?'Rotor':'Stator'):'Nakrátko',colors[0]);
   $('series').innerHTML=plotSeries.map(item=>'<span style="color:'+item.color+'">● '+item.label+'</span>').join('');
  }
  const {x,y,y2,left,right,bottom}=axis;
  if(dirty||slip){
   div.samples=[];
   let svg=mode==='no'&&field==='u'?compareBranches():'';
   if(offset)svg+=style.line('M'+left+' '+y(offset)+'H'+right,'#80989e',1.45);
   if(load&&field==='i')svg+=referencePaths(axis)+regulation(div);
   if(load&&field==='p')svg+=referencePaths(axis,true);
   for(const series of plotSeries){
    const points=series.rows.map(r=>[x(pointX(r)),series.secondary?y2(fit?r.i:r.u):y(pointY(r))]).sort((a,b)=>a[0]-b[0]);
    let line=points;
    const curve=series.curve??series.rows;
    if(noLoad&&field==='u'&&!series.secondary&&curve.length>=2){
     const reverse=series===plotSeries[1];
     const a=curve[0].ib,b=curve.at(-1).ib;
     const voltage=M.voltageFit(curve,reverse,!!own);
     line=Array.from({length:161},(_,j)=>{const ib=a+(b-a)*j/160;return [x(ib),y(voltage(ib))]});
    }
    if(series.joinFrom)line.unshift([x(series.joinFrom.ib),y(series.joinFrom.u)]);
    if(!dual||own)svg+=style.polyline(line,series.color,slip?2.6:1.9);
    if(!slip)svg+=series.rows.map(r=>sampleMarker(div,x(pointX(r)),series.secondary?y2(r.i):y(pointY(r)),r,series.color,load?2.6:2.9)).join('');
   }
   if(mode==='no'){
    for(const r of shownRows().filter(r=>r.excluded)){
     const px=x(pointX(r)),py=y(pointY(r));
     div.samples.push({x:px,y:py,r});
     svg+='<circle data-minor cx="'+px+'" cy="'+py+'" r="4" fill="#ffefdb" stroke="#bc5a15" stroke-width="1.7"/>';
    }
   }
   if(fit){
    const f=fitted();
    svg+=style.line('M'+left+' '+bottom+'L'+x(500/gradient)+' '+y(500),colors[3]);
    svg+=style.line('M'+left+' '+y(400)+'H'+right,'#667d87',1.3);
    for(const [b,i] of [[f.ib,f.ik],[f.gap,f.id]]){
     if(b!==null&&i!==null)svg+='<path d="M'+x(b)+' '+y(400)+'V'+y2(i)+'H'+right+'" stroke="#665097" stroke-dasharray="5 3" fill="none" stroke-width="2"/>';
    }
   }
   if(slip&&frozen){
    for(const r of cursors){
     const x0=x(pointX(r));
     svg+=style.line('M'+x0+' '+axis.top+'V'+bottom,colors[3],1.7);
     svg+=style.marker(x0,y(r.i),colors[3],0,4);
    }
   }
   if(slip&&log.slip.length){
    for(const r of log.slip){
     svg+=style.line('M'+left+' '+y(r.i)+'H'+right,colors[2],1.3);
     if(frozen)svg+=sampleMarker(div,x(r.time),y(r.i),r,colors[2],3);
    }
   }
   div.querySelector('.data').innerHTML=svg;dirty=false;
  }
  const trail=mode==='no'&&field==='u'&&s.sweep?.trace.length?style.polyline(s.sweep.trace.map(([b,u])=>[x(b),y(u)]),'#bc5a15',1.8):'';
  div.querySelector('.live').innerHTML=selection(div)+(live&&!locked()&&(s.running||review)&&!slip&&!fit?trail+style.marker(x(pointX(live)),y(pointY(live)),'#e99819',0,4):'');
 }
 let hidden3=false,wide=false,phaseTable=false;
 let fieldOpen=false,paintSection,shieldSetting,detailShield,drag,modelMode,selectedView='home3';
 // Při 50 Hz odpovídají tři sekundy obrazu jedné periodě. Měření má vlastní čas.
 let pulsing=false,phaseTime=0;
 // Relativní amplituda při stálé frekvenci, plný kontrast na horní odbočce.
 const wave=()=>mode==='dual'?M.clamp(s.feed/30,0,1)*Math.cos(phaseTime):1;
 const section=$('rotorSection');
 function updateModel(){
  const assemblyMode=mode==='load'?'sync':mode;
  if(modelMode!==assemblyMode){
   modelMode=assemblyMode;selectedView='home3';detailShield=undefined;fieldOpen=false;phaseTime=0;
   model?.home?.();
  }
  const dual=mode==='dual',cut=dual&&fieldOpen;
  $('showField').hidden=$('pulseField').hidden=!dual;
  $('machineViews').hidden=hidden3;
  for(const button of $('machineViews').children)button.setAttribute('aria-pressed',String(button.id===selectedView));
  $('modelTitle').textContent=cut?'Pole generátoru':selectedView==='section3'?'Generátor a budič':'Soustrojí';
  $('machine').hidden=cut||!model?.shield;
  $('view3').hidden=cut;
  $('fieldKey').hidden=!cut;section.toggleAttribute('hidden',!cut);
  const defaultShield=selectedView==='front3'||selectedView==='section3'?100:selectedView==='focus3'?93:shieldSetting??(dual?83:0);
  $('shield').value=detailShield??defaultShield;
  describeShield();
  model?.shield?.(+$('shield').value,dual&&s.running);
  if(cut){
   $('modelExpand').textContent=wide?'Zmenšit':'Zvětšit';
   $('inlineModelToggle').textContent='Skrýt';
   paintSection??=SixPoleSection.mount(section);
   paintSection(s,wave());
  }else model?.rotate(dual?s.angle*Math.PI/180:rotation,wave());
 }
 function describeShield(){
  const slider=$('shield'),value=+slider.value;
  const section=selectedView==='section3'||selectedView==='home3';
  const label=value===100&&section?'Podélný řez':value>=195?'Vinutí rotoru':
   section&&value>=149&&value<=156?'Statorové vinutí':(value/2).toLocaleString('cs-CZ')+' %';
  slider.setAttribute('aria-valuetext',label);
 }
 $('shield').oninput=()=>{
  if(selectedView==='home3')shieldSetting=+$('shield').value;
  else detailShield=+$('shield').value;
  describeShield();
  model?.shield?.(+$('shield').value,mode==='dual'&&s.running);
 };
 for(const button of $('machineViews').children)button.onclick=()=>{
  detailShield=undefined;selectedView=button.id;fieldOpen=selectedView==='showField';
  if(!fieldOpen)model?.[({home3:'home',section3:'section',focus3:'focus',front3:'front'})[selectedView]]?.();
  layout();refresh();
 };
 $('pulseField').onclick=()=>{
  pulsing=!pulsing;phaseTime=0;
  $('pulseField').setAttribute('aria-pressed',String(pulsing));
  $('pulseField').title=pulsing?'Zastavit pole v kladném maximu':'Spustit zpomalenou pulzaci pole';
  dirty=true;
 };
 $('gripSection').onclick=()=>$('holdRotor').click();
 function polar(e){
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(section.getScreenCTM().inverse());
  return Math.hypot(x,y)>15?Math.atan2(-y,x):null;
 }
 section.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  const a=polar(e);
  if(a===null)return;
  gripping=true;drag={id:e.pointerId,a,angle:s.angle};
  section.setPointerCapture(e.pointerId);
 };
 section.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const a=polar(e);
  if(a===null)return;
  const d=a-drag.a;
  drag.angle+=Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI;
  drag.a=a;
  $('angle').value=(drag.angle%120+120)%120;
  $('angle').oninput();
 };
 section.onpointerup=section.onpointercancel=section.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId){drag=null;gripping=false}
 };
 function layout(){
  const dial=mode==='sync'&&!wide;
  if($('syncPanel').parentElement!==$('modelPanel'))$('modelPanel').append($('syncPanel'));
  $('modelPanel').hidden=hidden3&&!dial;
  const stage=$('machine').parentElement;
  stage.hidden=stage.nextElementSibling.hidden=hidden3;
  $('inlineModelToggle').textContent=hidden3?'Zobrazit 3D':'Skrýt 3D';
  $('station').classList.toggle('withModel',dial||!hidden3);
  $('syncPanel').hidden=!dial;
  $('modelPanel').classList.toggle('synchronizing',dial);
  $('station').classList.toggle('wideModel',wide);
  $('modelExpand').textContent=wide?'Zmenšit':'Zvětšit 3D';
  const atBoard=view==='wiring';
  const dialParent=$(atBoard?'modelPanel':'settings');
  if(dialHost.parentElement!==dialParent)dialParent.insertBefore(dialHost,$(atBoard?'syncPanel':'controls'));
  dialHost.hidden=!dialSets[mode]||atBoard&&(hidden3||wide);
  if(!hidden3&&!model&&view==='wiring'){
   try{
    model=mountGenerator($('machine'));
    model.route(mode,rack.physical());
    $('closer').onclick=()=>model.zoom(.85);$('farther').onclick=()=>model.zoom(1.16);
   }catch{$('machine').hidden=true;$('machine').parentElement.append('Pro zobrazení modelu je potřeba WebGL.');model={rotate(){}}}
  }
  updateModel();
 }
 $('inlineModelToggle').onclick=()=>{hidden3=!hidden3;wide=false;layout()};
 $('modelExpand').onclick=()=>{hidden3=false;wide=!wide;layout()};
 $('modelToggle').onclick=()=>{
  if(mode==='fit')return;
  hidden3=false;wide=!wide;show('wiring');
 };
 function show(next){
  endInspection();
  if(review&&next==='wiring')return enter('sync');
  view=next;
  if(mode!=='fit'&&mode!=='sync')preferredView=view;
  const station=view==='wiring';
  $('lab').classList.toggle('practice',station);
  $('station').hidden=!station;$('bench').hidden=station;
  $('connectTab').setAttribute('aria-pressed',station);
  if(!station)s.suggestGraphs=false;
  $('acGraphs').classList.toggle('suggested',station&&mode==='load'&&!!s.suggestGraphs);
  $('acGraphs').setAttribute('aria-pressed',!station);
  $('connectTab').disabled=$('modelToggle').disabled=mode==='fit';
  $('acGraphs').disabled=mode==='sync'&&!log.load.length;
  $('bench').classList.toggle('review',!!review);
  $('bench').classList.toggle('evaluation',mode==='fit');
  if(mode==='sync')syncPanel();
  if(mode!=='fit'&&!review)board();else runControls();
  $(station?'protocol':'meters').append($('instruments'));
  $(station?'protocol':'settings').append($('controls'),$('notice'),$('actions'));
  if($('power'))$(station?'supply':'actions').prepend($('power'));
  layout();
  if(!station)graphPanel();
  refresh();
 }
 $('connectTab').onclick=()=>show('wiring');
 $('acGraphs').onclick=()=>mode==='sync'?enter('load','graphs'):show('graphs');
 $('readings').onclick=()=>{phaseTable=false;table()};
 $('phases').onclick=()=>{phaseTable=true;table()};
 $('undo').onclick=()=>{const rows=dataRows();if(rows.length)$('records').querySelector('[data-remove="'+(rows.length-1)+'"]')?.click()};
 $('clear').onclick=()=>{
  if(review||locked()||mode==='fit'||!confirm('Vymazat odečty této zkoušky na zvolené hladině?'))return;
  const rows=dataRows();
  log[mode]=log[mode].filter(r=>!rows.includes(r));
  if(mode==='no')s.sweep=null;
  if(['no','short'].includes(mode))accepted=false;
  updateLog();
 };
 // Ukázka používá běžné odečty, osy i CSV. Rozpracované měření držíme zvlášť.
 function exampleLog(){
  const read=(k,options)=>M.read({...M.create(),running:true,rpm:1000,...options},k);
  const no=M.branches.flatMap((rows,j)=>rows.slice(j).map(({ib,voltages,u})=>({
   ...read('no',{ib,down:!!j,branch:j}),voltages,u,
   lines:voltages.map((a,k)=>{const b=voltages[(k+1)%3];return Math.sqrt(a*a+b*b+a*b)})
  })));
  const short=[.7,1.2,1.8,2.4,3,3.6,4,4.325].map(ib=>read('short',{ib}));
  const slip=[0,1].map(j=>({...read('slip',{slip:j*Math.PI/2,rpm:995}),axis:j?'q':'d',time:j}));
  const dual=Array.from({length:25},(_,j)=>({
   ...read('dual',{rpm:0,feed:27.7,angle:5*j}),axis:j%6?'':j%12?'q':'d'
  }));
  const load=[];
  for(const target of loadTargets)for(let k=3;k<=34;k++){
   const ib=k/4,r=read('load',{connected:true,ib,watts:target,target});
   if(r&&r.i<=M.rated.current)load.push({...r,target});
  }
  return {no,short,slip,dual,load};
 }
 function exampleTrace(){
  history=Array.from({length:101},(_,j)=>({...M.read({...s,running:true,rpm:995,slip:j*Math.PI/50},'slip'),time:j/25}));
  clock=4;frozen=true;cursors=[history[0],history[25]];
 }
 function toggleExample(){
  pending=false;
  if(!own){
   own={log,archive,closed,oldIndex,gradient,accepted,paired,mode,view,s,review,history,clock,cursors,frozen,mixed,graph,alternatePlot,phaseTable,
    hidden3,preferredView,method:$('method').value,practice:$('practiceMachine').selectedIndex};
   review=null;archive=newArchive();closed={};oldIndex=-1;log=exampleLog();gradient=125;accepted=paired=true;
   $('method').value='auto';
   $('exampleData').textContent='Vlastní měření';
   $('practiceMachine').selectedIndex=1;
   const next=mode;
   s=M.create();mode='';preferredView='graphs';hidden3=false;enter(next);
  }else{
   ({log,archive,closed,oldIndex,gradient,accepted,paired,mode,view,s,review,history,clock,cursors,frozen,mixed,graph,alternatePlot,phaseTable,hidden3,preferredView}=own);
   $('method').value=own.method;
   $('practiceMachine').selectedIndex=own.practice;
   own=null;wide=false;dirty=true;message='';lastTip='';
   $('exampleData').textContent='Doplnit ukázku';
   build();
  }
 }
 $('exampleData').onclick=toggleExample;
 function build(){
  series=M.seriesFor(log);receipt=null;
  drag=null;gripping=false;
  $('restart').disabled=!!own;
  tabs();controls();show(view);
 }
 $('chooseMode').onclick=e=>{if(e.target.dataset.step)enter(e.target.dataset.step,preferredView)};
 $('practiceMachine').onchange=()=>{
  pending=false;
  if(own&& !$('practiceMachine').selectedIndex){toggleExample();$('practiceMachine').selectedIndex=0}
  if(!$('practiceMachine').selectedIndex){
   const first=modes.find(k=>!complete(k));
   if(first&&modes.indexOf(first)<modes.indexOf(mode))enter(first);
   else if(mode==='load'&&!review&&(!s.connected||s.preset))enter('sync');
   if(!curveDone(0))s.hold=false;
  }
  tabs();if(mode==='load'){controls();refresh()}
 };

 $('restart').onclick=()=>{
  if(!confirm('Smazat všechny odečty této úlohy a znovu vylosovat sled fází?'))return;
  rack.reset();archive=newArchive();closed={};oldIndex=-1;log=empty();gradient=125;accepted=paired=false;s=M.create();mode='';save();enter('no');
 };
 $('export').onclick=()=>{
  const header='Etapa;Cíl W;Ib A;U1 V;U2 V;U3 V;U12 V;U23 V;U31 V;I1 A;I2 A;I3 A;U V;I A;P W;Q var;S VA;λ;f Hz;n ot/min;úhel °;t s;osa;větev;charakter účiníku;poznámka;Ub V;Pokus';
  const rows=[header];
  for(const [k,active] of Object.entries(log)){
   for(const [index,list] of [...(archive[k]??[]),active].entries())for(const r of list)rows.push([names[k],k==='load'?r.target:'',r.rotor,...r.voltages,...r.lines,...r.currents,r.u,r.i,r.p,r.q,r.apparent,r.pf,r.f,r.rpm,r.angle,r.time,r.axis,k==='no'?(r.down?'sestupná':'vzestupná'):'',k==='load'?factorKind(r):'',r.excluded||'',k==='slip'||k==='dual'?'':fieldVoltage(r),String(index+1)].map(x=>typeof x==='number'?x.toFixed(4).replace('.',','):x).join(';'));
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='synchronni-stroj.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 };
 const watch=new ResizeObserver(()=>{dirty=true;drawPlot(current())});

 let last=performance.now(),paint=0;
 function animate(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const moving=s.running||s.ib>.001||s.rpm>0;
  phaseTime=mode==='dual'&&s.running&&pulsing?(phaseTime+dt*2*Math.PI/3)%(2*Math.PI):0;
  if(moving){
   if(coupling&&now-coupling.start>1900)coupling=null;
   const activeMode=review?.source??mode;
   M.step(s,dt,activeMode,gripping);
   if(activeMode==='no'){
    if(log.no.length)M.trackSweep(s,series.no);
    else s.sweep=null;
   }
   if(mode==='dual'&&!gripping&&!s.rotorHeld&&s.angularSpeed!==0)$('angle').value=s.angle.toFixed(1);
   if(!s.running&&s.rpm<.01&&s.ib<.001){s.rpm=0;s.ib=0;s.field=0;refresh()}
   // Desetinová rychlost pro čitelnost směru spojky i při nižší snímkové frekvenci.
   rotation=(rotation+s.direction*s.rpm*dt*Math.PI/300)%(2*Math.PI);
   const slipSample=mode==='slip'&&!s.reversal?current():null;
   if(slipSample&&!frozen&&s.running&&s.settled>.35&&s.direction===s.grid){
    clock+=dt;history.push({...slipSample,time:clock});
    const span=Math.max(3,Math.min(55,.55/Math.abs(50-s.hz)));
    while(history.length&&clock-history[0].time>span)history.shift();
   }
   if(now-paint>=(mode==='sync'?33:100)){paint=now;refresh()}
   else if(slipSample&&!examined)dialReadings(slipSample,false);
  }
  // Pohyb a zvuk používají provozní odečet, i když student prochází starší body.
  const level=stress+s.running*.07*Math.min(1,s.rpm/1000);
  vibration+=(level-vibration)*(1-Math.exp(-dt/(level>vibration ? .12 : .28)));
  if(!moving&&vibration<.001)vibration=0;
  if(view==='wiring'&&model&&!hidden3&&!$('modelPanel').hidden&&(moving||dirty||vibration)){
   const t=coupling?(now-coupling.start)/1000:0;
   const swing=coupling?Math.sign(coupling.degrees||1)*(.09+.4*coupling.severity)*Math.sin(17*t)*Math.exp(-4*t):0;
   if(mode==='dual'&&fieldOpen)paintSection?.(s,wave());
   else model.rotate(mode==='dual'?s.angle*Math.PI/180:rotation+swing,wave(),vibration,now);
   dirty=false;
  }
  requestAnimationFrame(animate);
 }
 build();requestAnimationFrame(animate);
})();
