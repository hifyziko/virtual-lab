(()=>{'use strict';
 const entries=[
  {id:'mat-derivace',group:'obvody',num:'08',title:'Derivace a integrál',description:'Změřte rychlost vagónu a určete posunutí z plochy pod grafem rychlosti.',page:'teorie/derivace.html',kind:'Interaktivní experiment',directPage:true},
  {id:'mat-diferencial',group:'obvody',num:'09',title:'Totální diferenciál',description:'Na elektromagnetu prozkoumejte citlivost na proud a vzduchovou mezeru a sečtěte jejich diferenciální příspěvky.',page:'teorie/diferencial.html',kind:'Interaktivní experiment',directPage:true},
  {id:'em18-vykon',group:'obvody',num:'01',title:'Proč je výkon součinem napětí a proudu?',description:'Měňte intenzitu pole a průřez vodiče a sledujte, jak pole předává energii pohybujícím se elektronům.',page:'teorie/vykon.html',kind:'Interaktivní experiment'},
  {id:'em20-stredni',group:'obvody',num:'02',title:'Střední hodnota',description:'Najděte stálý proud, který za zvolenou dobu přenese stejný náboj jako proměnný proud.',page:'teorie/stredni.html',kind:'Interaktivní experiment'},
  {id:'em19-hodnoty',group:'obvody',num:'03',title:'Efektivní hodnota',description:'Od okamžitého výkonu přes energii za periodu ke stejnému ohřevu.',page:'teorie/hodnoty.html',kind:'Interaktivní experiment'},
  {id:'em23-fazory',group:'obvody',num:'04',title:'Komplexní čísla a fázory',description:'Součet sinusových napětí v časovém grafu, pomocí komplexorů a ve fázorovém diagramu.',page:'teorie/fazor.html',kind:'Interaktivní experiment'},
  {id:'mat-operace',group:'obvody',num:'04a',title:'Geometrie komplexních operací',description:'Sledujte posunutí, otáčení a změny měřítka v komplexní rovině.',page:'teorie/operace.html',kind:'Interaktivní experiment',directPage:true},
  {id:'mat-slozky',group:'obvody',num:'04b',title:'Souměrné složky',description:'Rozložte trojici fázorů a sestavte ji zpět z jejích složek.',page:'teorie/slozky.html',kind:'Interaktivní experiment',directPage:true},
  {id:'em21-fft',group:'obvody',num:'06',title:'FFT · Rozklad a skládání signálu',description:'Rozložte napětí na harmonické složky a složte z nich původní průběh.',page:'teorie/fft.html',kind:'Interaktivní experiment'},
  {id:'em22-tok',group:'obvody',num:'07',title:'Spřažený magnetický tok',description:'Posouvejte a natáčejte tři cívky, měňte jejich proudy a sledujte na mapách snímače, jak se příspěvky ke spřaženému toku sčítají nebo ruší.',page:'teorie/tok.html',kind:'Interaktivní experiment'},
  {id:'em06-vlna',group:'electromagnetism',num:'12',title:'Anténa a elektromagnetická vlna',description:'Od střídavého proudu v anténě k vyzařování a prostorové elektromagnetické vlně.',page:'em-vlna/index.html',kind:'Interaktivní experiment'},
  {id:'em07-elektron',group:'electromagnetism',num:'13',title:'Příběh elektronu',description:'Od katodové trubice ke kvantovému poli. Prostorové modely a pokusy, které měnily představu o elektronu.',page:'pribeh-elektronu/index.html',kind:'Interaktivní experiment'},
  {id:'em25-relativita',group:'electromagnetism',num:'07',title:'Elektromagnetismus očima relativity',description:'Jak se při změně pozorovatele změní rozestupy částic a síla na elektron pod vodičem?',page:'relativity/index.html',kind:'Interaktivní experiment'},
  {id:'mat-vektorove-pole',group:'obvody',num:'03',title:'Vektorové pole',description:'Rozpracováno · Porovnejte pole nabitého válce a vodiče s proudem. Pohybujte sondou, měřte tok a sledujte otáčení kola.',page:'vector-field/index.html',kind:'Interaktivní experiment'},
  {id:'em24-maxwell',group:'obvody',num:'04',title:'Maxwellovy rovnice',description:'Čtyři zákony elektromagnetického pole: náboj, magnet, závit a kondenzátor. Pak si vyzkoušej princip bezdrátového nabíjení.',page:'maxwell/index.html',kind:'Interaktivní experiment'},
  {id:'em17-naboje',group:'electrostatics',num:'01',title:'Silové účinky na náboj',description:'Pohybujte třemi náboji a porovnejte okamžitou Coulombovu sílu se zpožděnou odezvou a vyzařováním.',page:'silove-ucinky/index.html',kind:'Interaktivní experiment'},
  {id:'em09-diody',group:'converters',num:'01',title:'Diodové usměrňovače',description:'Uzlové a můstkové spojení, komutace proudu a usměrněné napětí.',page:'menice/diody.html',kind:'Interaktivní experiment'},
  {id:'em10-tyristory',group:'converters',num:'02',title:'Řízený tyristorový usměrňovač',description:'Vliv úhlu řízení na střední hodnotu usměrněného napětí v trojfázovém uzlovém spojení.',page:'menice/tyristory.html',kind:'Interaktivní experiment'},
  {id:'em11-pwm',group:'converters',num:'03',title:'Princip pulzně šířkové modulace',description:'Porovnání řídicího a nosného signálu, poměrná doba sepnutí a proud zátěže.',page:'menice/pwm.html',kind:'Interaktivní experiment'},
  {id:'em12-pulzni',group:'converters',num:'04',title:'Stejnosměrné pulzní měniče',description:'Přenos energie tlumivkou ve snižujícím a zvyšujícím měniči.',page:'menice/pulzni.html',kind:'Interaktivní experiment'},
  {id:'em13-jednofazovy',group:'converters',num:'05',title:'Jednofázový napěťový střídač',description:'Napětí H-můstku a přechod proudu mezi tranzistory a diodami.',page:'menice/jednofazovy.html',kind:'Interaktivní experiment'},
  {id:'em08-stridac',group:'converters',num:'06',title:'Třífázový napěťový střídač',description:'Spínání můstku, měření fázových napětí a proudu při obdélníkovém řízení a sinusové PWM.',page:'stridac/index.html',kind:'Interaktivní experiment'},
  {id:'em14-stridavy',group:'converters',num:'07',title:'Střídavý měnič napětí',description:'Fázové řízení a zánik proudu odporové a induktivní zátěže.',page:'menice/stridavy.html',kind:'Interaktivní experiment'},
 ];
 for(const entry of entries){
 Lab.register({...entry,mount(app){
  const shell=document.createElement('section');shell.className='fusion-module-shell imported-workspace';
  const loading=document.createElement('div');loading.className='lab-loading fusion-module-loading';loading.innerHTML='<h1>'+entry.title+'</h1><p role="status">Načítání modulu…</p><progress aria-label="Načítání modulu"></progress>';
  const frame=document.createElement('iframe');frame.className='fusion-module-frame';frame.title=entry.title;frame.setAttribute('allow','fullscreen');shell.append(loading,frame);app.classList.add('fusion-module-host');app.replaceChildren(shell);
  let disposed=false,loaded=false;const fail=()=>{if(disposed||loaded)return;loading.querySelector('p').textContent='Modul se nepodařilo načíst.';loading.querySelector('progress')?.remove();if(!loading.querySelector('button')){const b=document.createElement('button');b.textContent='Zkusit znovu';b.onclick=()=>Lab.route();loading.append(b);}};
  const syncCompact=()=>{if(entry.directPage&&loaded&&!disposed)frame.contentWindow?.postMessage({type:'virtual-lab:compact-frame',width:window.compactModuleFrame?.()?.pixels??null},'*');};
  const ready=e=>{if(e.source!==frame.contentWindow||e.data?.type!=='virtual-lab:fusion-ready'||e.data.id!==entry.id||disposed)return;loaded=true;syncCompact();clearTimeout(timer);loading.remove();frame.classList.add('is-ready');};
  if(entry.directPage)window.addEventListener('resize',syncCompact);
  const timer=setTimeout(fail,30000);window.addEventListener('message',ready);frame.onerror=fail;
  if(entry.id==='mat-vektorove-pole'&&new URLSearchParams(location.search).has('cviceni'))frame.contentWindow.name='vector-exercises';
  if(entry.directPage)frame.src=entry.page;else frame.srcdoc=LabProgress.value('fusion-'+entry.id);
  Lab.dispose=()=>{disposed=true;clearTimeout(timer);window.removeEventListener('message',ready);window.removeEventListener('resize',syncCompact);try{frame.contentWindow.HiFyzikoFusionDispose?.();}catch{}frame.remove();app.classList.remove('fusion-module-host');};
 }});
 Lab.catalog=Lab.catalog.filter(e=>e.id!==entry.id);if(!entry.unlisted)Lab.catalog.push(entry);
 }

 // Park shares the theory catalog but keeps its original machine renderer and URL.
 const park=Lab.catalog.find(entry=>entry.id==='sm08-rotor-dq');
 if(park){
  Lab.catalog.splice(Lab.catalog.indexOf(park),1);
  Lab.catalog.splice(Lab.catalog.findIndex(entry=>entry.id==='mat-slozky')+1,0,park);
 }
 // Keep catalog order and the visible cards aligned, including the phone menu.
 const placements=[['obvody','mat-vektorove-pole','mat-diferencial'],['obvody','em24-maxwell','mat-vektorove-pole'],['obvody','em22-tok','em24-maxwell'],
  ['electromagnetism','em25-relativita','em03-silove-ucinky']];
 for(const [,id,after] of placements){
  const item=Lab.catalog.find(entry=>entry.id===id);
  if(!item||!Lab.catalog.some(entry=>entry.id===after))continue;
  Lab.catalog.splice(Lab.catalog.indexOf(item),1);
  Lab.catalog.splice(Lab.catalog.findIndex(entry=>entry.id===after)+1,0,item);
 }
 const videos={
  skinEffect:['Hi! Fyziko','Ih4qNOzUVRg','Skin efekt: Co se děje uvnitř vodiče?'],
  waveEnergy:['Hi! Fyziko','zmusHqMUzTs','Jak se k nám dostane energie ze Slunce?'],
  electricPower:['Hi! Fyziko','TRPdQ8eZvvk','P=U·I: proč je výkon součin napětí a proudu?'],
  effectiveValue:['Hi! Fyziko','qg5NEnb1tIY','Efektivní hodnota: Jak ji počítat z hlavy!'],
  ac:['FEL','HXBZv-t9tEI','Jednofázový střídavý měnič napětí'],
  thyristor:['FEL','iMyYb7KfW2g','Třífázový řízený usměrňovač'],
  dc:['FEL','066aVmquTYc','Pulzní měniče'],
  inductionMotor:['FEL','7RcME07VY_E','Asynchronní motor (princip + točivé magnetické pole)'],
  synchronousMotor:['FEL','5Yt2YNfT5i0','Synchronní motor – základní princip (a moment setrvačnosti)'],
  synchronousTypes:['FEL','J_Tx_rsNyIM','Synchronní motor – přehled konstrukčních variant'],
  synchronousCircuit:['FEL','U7X45Q6DkUI','Synchronní generátor – náhradní schéma a fázorový diagram'],
  inrush:['FEL','8FWVLV-13O8','Transformátor – zapínací proud'],
  magnetizing:['FEL','qMwq9txX_P0','Transformátor – magnetizační proud a magnetizace jádra'],
  transformerCircuit:['FEL','Cm8Dbactib4','Transformátor – náhradní schéma'],
  inductionGenerator:['FEL','hmNyh2oTFVs','Samobuzený asynchronní generátor v ostrovním režimu'],
  rotatingField:['FEL','kbrGetJTP9g','Točivé magnetické pole – speciální případy'],
  commutation:['FEL','qm8hd_PobzI','DC vs BLDC motor – princip komutace'],
  lawson:['Hi! Fyziko','3qf_iuaxSL4','Klíč k jaderné fúzi na Zemi: Lawsonovo kritérium'],
  driveLab:['FEL','V4_7Mdthq10','Asynchronní motor napájený z napěťového střídače'],
  induction:['Hi! Fyziko','iYRDAGwQ7xw','Kde se bere střídavé napětí?'],

  generator:['Hi! Fyziko','wZnj-o6T_IM','Jak generátor mění mechanickou práci na elektřinu'],
  tokamak:['Hi! Fyziko','9ZgmyX7rf_Q','Tokamak: jak ovládnout energii hvězd na Zemi'],
  confinement:['Hi! Fyziko','JJ2EdQtTvV0','Magnety místo gravitace'],
  heating:['Hi! Fyziko','4YmiUwEbErg','Ohřev plazmatu']
 };
 const related={
  'hf-skin-proximity':['skinEffect'],
  'em06-vlna':['waveEnergy'],
  'em18-vykon':['electricPower'],
  'em20-stredni':['effectiveValue'],
  'em19-hodnoty':['effectiveValue'],
  'em10-tyristory':['thyristor'],
  'em12-pulzni':['dc'],
  'em08-stridac':['driveLab'],
  'em14-stridavy':['ac'],
  'am01-princip':['inductionMotor'],
  'am02-momentova-charakteristika':['inductionMotor','inductionGenerator'],
  'am04-trakcni':['driveLab'],
  'em01-indukovane-napeti':['induction'],
  'em01-pohybove-napeti':['induction'],
  'em04-premena':['generator'],
  'sm01-princip':['synchronousMotor','induction'],
  'sm03-torque':['synchronousTypes'],
  'sm02-schema':['synchronousCircuit','induction'],
  'sm05-isolated':['induction','generator'],
  'sm06-torque-origin':['generator'],
  'tocive-pole':['rotatingField'],
  '11-transformator':['inrush'],
  'tr02-magnetizacni':['magnetizing'],
  'tr03-schema':['transformerCircuit'],
  'dc18-dve-pole':['commutation'],
  'dc15-bldc':['commutation'],
  'fu12-lawson':['lawson'],
  'fu14-milniky':['lawson'],
  'fu09-princip':['tokamak'],
  'fu04-udrzeni':['confinement'],
  'fu15-nbi':['heating'],
  'fu13-ohrev':['heating']
 };
 Lab.lessonVideos=id=>(related[id]||[]).map(name=>videos[name]);
 const home=Lab.home;
 Lab.home=function(...args){
  const template=document.createElement('template');template.innerHTML=home.apply(this,args);
  const cardsInOrder=entries.filter(entry=>!entry.unlisted);
  if(park)cardsInOrder.splice(cardsInOrder.findIndex(entry=>entry.id==='mat-slozky')+1,0,{...park,kind:'Interaktivní experiment'});
  for(const entry of cardsInOrder){
   const cards=template.content.querySelector('#group-'+entry.group+' .cards');
   if(cards&&!cards.querySelector('[href="#'+entry.id+'"]'))cards.insertAdjacentHTML('beforeend','<a class="card ready" href="#'+entry.id+'"><div class="cardfoot"><span class="num">'+entry.num+'</span><span class="badge">'+entry.kind+'</span></div><h3>'+entry.title+'</h3><p>'+entry.description+'</p><div class="cardfoot"><span>Otevřít modul</span><span>↗</span></div></a>');
  }

  const calculusCard=template.content.querySelector('#group-obvody .cards a[href="#mat-derivace"]');
  if(calculusCard)calculusCard.parentElement.prepend(calculusCard);
  const differentialCard=template.content.querySelector('#group-obvody .cards a[href="#mat-diferencial"]');
  if(calculusCard && differentialCard)calculusCard.after(differentialCard);
  for(const [group,id,after] of placements){
   const cards=template.content.querySelector('#group-'+group+' .cards');
   if(!cards)continue;
   const card=cards.querySelector('a.card[href="#'+id+'"]');
   const anchor=cards.querySelector('a.card[href="#'+after+'"]');
   if(card&&anchor)anchor.after(card);
   cards.querySelectorAll('a.card .num').forEach((label,i)=>label.textContent=String(i+1).padStart(2,'0'));
  }
  const syncCards=template.content.querySelector('#group-sync .cards');
  if(park&&syncCards)syncCards.insertAdjacentHTML('afterend','<p><a href="#sm08-rotor-dq">Parkova transformace statorových proudů →</a></p>');
  for(const [id,names] of Object.entries(related)){
   const card=template.content.querySelector('.cards a.card[href="#'+id+'"]');
   if(!card)continue;
   const tile=document.createElement('div');
   tile.className='card-with-video';
   card.before(tile);
   tile.append(card);
   const links=document.createElement('div');
   links.className='card-videos';
   tile.append(links);
   for(const name of names){
    const [source,video,title]=videos[name];
    const link=document.createElement('a');
    link.className='card-video-link';
    link.href='https://www.youtube.com/watch?v='+video;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.setAttribute('aria-label',source+' – '+title+' (YouTube, nová karta)');
    const label=document.createElement('span');
    label.className='card-video-label';
    const sameChannel=names.filter(key=>videos[key][0]===source);
    label.textContent=sameChannel.length>1?source+' '+(sameChannel.indexOf(name)+1):source;
    const preview=document.createElement('span');
    preview.className='card-video-preview';
    preview.setAttribute('aria-hidden','true');
    const thumbnail=document.createElement('span');
    thumbnail.className='card-video-thumbnail';
    thumbnail.style.setProperty('--video-thumbnail','url(https://i.ytimg.com/vi/'+video+'/mqdefault.jpg)');
    const caption=document.createElement('span');
    caption.className='card-video-caption';
    caption.textContent=title;
    preview.append(thumbnail,caption);
    link.append(label,preview);
    links.append(link);
   }
  }
  // Keep the experiment and the exercise as independent keyboard targets.
  for(const {id,source,title} of Lab.exerciseLinks||[]){
   const card=template.content.querySelector('.cards a.card[href="#'+source+'"]');
   if(!card)continue;
   let tile=card.closest('.card-with-video');
   if(!tile){
    tile=document.createElement('div');
    card.before(tile);tile.append(card);
   }
   tile.classList.add('card-with-exercise');
   const exercise=document.createElement('a');
   exercise.className='practice-link';
   exercise.href='cviceni.html#'+id;
   exercise.title='Cvičení · '+title;
   exercise.setAttribute('aria-label',exercise.title);
   exercise.innerHTML='<svg data-plain-svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 15 16 3 21 8 9 20 3 21Z M13 6 18 11 M4 15 9 20"/></svg>Cvičení';
   tile.append(exercise);
  }
  return template.innerHTML;
 };
 Lab.route();
})();
