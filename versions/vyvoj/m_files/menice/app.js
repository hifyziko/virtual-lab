(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const id = document.body.dataset.lesson, lesson = ConverterLessons[id];
  const p = {supply:'drive',frequencyStep:false,periods:['aktivni','kmitocet'].includes(id)?1:2}, colors = ['#2455a4','#b4650e','#8953a4','#087a69','#aa344b','#387745'];
  if(id==='aktivni'||id==='kmitocet')colors.push('#283a58','#9b4840','#376778');
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const decimal = (v,digits=2) => (Math.abs(v)<.5*10**(-digits)?0:v).toLocaleString('cs-CZ',{maximumFractionDigits:digits,useGrouping:false}).replace(',','{,}');
  const unit = s => s==='1'?'':s;
  const controlled=id==='tyristory',isRectifier=id==='diody'||controlled;
  const regulated=id==='aktivni';
  let showSwitchingStrip=true;
  let stepTimeInitialized=false;
  const fixedLimits=lesson.axisLimits;
  const probeStart=lesson.signals.length;
  const probes=ConverterModel.componentVoltages(id);
  if(isRectifier){
    // The two native diode slots are the V1 measurements. Other ports are sampled on demand.
    for(const sig of lesson.signals.filter(sig=>sig[3]==='diode')){
      sig[0]=sig[0][0]+'_{\\mathrm V1}';sig[4]=1;
    }
    for(let n=2;n<=6;n++)for(const [index,letter,unit,band] of [[0,'u','\\mathrm V',1],[1,'i','\\mathrm A',2]]){
      probes.push({symbol:letter+'_{\\mathrm V'+n+'}',unit,band,diode:n,
        available:p=>Object.values(ConverterModel.diodeGroups[p.mode]).some(group=>group.includes(n)),
        read:(sample,p)=>ConverterModel.diodeReading(sample,p.mode,n,0)[index]});
    }
  }
  lesson.signals=[...lesson.signals,...probes.map(probe=>[probe.symbol,probe.unit||'\\mathrm V',probe.band,probe.diode?'diode':'component',probe.diode])];
  const pulse=id==='pulzni', hysteresis=()=>pulse&&p.controlMode==='hyst';
  const bipolarSignals=()=>id==='pwm'||id==='jednofazovy'&&p.mode!=='six';
  const pwmEnabled=[true,true], currentEnabled=[true,true];
  let previousTopology='buck';
  const pulseTargets={buck:[10,15],boost:[60,65]};
  let enabled = lesson.signals.map((signal,k)=>signal[3]!=='component'&&signal[3]!=='diode'&&(id!=='kmitocet'||[2,8].includes(k)));
  if(pulse){enabled[4]=false;enabled[5]=false;}
  if(pulse)enabled[lesson.signals.findIndex(sig=>sig[0]==='I_{\\max}')]=true;
  const outputSignals=lesson.signals;
  if(id==='jednofazovy')enabled[lesson.signals.findIndex(sig=>sig[0]==='-u_r^*')]=true;
  const outputEnabled=enabled;
  const linkSignals=outputSignals.map((signal,k)=>({
    0:['u_{\\mathrm{usm}}',signal[1],0],1:['u_{C}',signal[1],1],2:['u_{C,LC}',signal[1],1],
    5:['i_{L}',signal[1],2],7:['i_{L,LC}',signal[1],2]
  }[k]||signal));
  const linkEnabled=linkSignals.map((_,k)=>[0,1,2,5,7].includes(k));
  const comparingLinks=()=>id==='kmitocet'&&p.view==='flow';
  const isDeviceCurrent=k=>{
    const [,unit,,kind]=lesson.signals[k];
    return kind==='diode'&&unit==='\\mathrm A'||probes[k-probeStart]?.deviceCurrent===true;
  };
  const dashedSignal=k=>isDeviceCurrent(k)||lesson.signals[k][3]==='comparison';
  const signalColor=k=>lesson.signals[k][3]==='diode'?colors[lesson.signals[k][4]-1]:({emf:'#a15b18',comparison:'#526c82',bridgeVoltage:'#b4650e'}[lesson.signals[k][3]]||colors[k%colors.length]);
  const signalSymbol=k=>lesson.signals[k][0];
  const channelName=k=>{
    const [symbol,, ,kind]=lesson.signals[k];
    if(kind==='emf')return 'Indukované napětí '+tex(symbol);
    if(id==='jednofazovy'&&symbol==='i_d')return 'Proud zdroje '+tex(symbol);
    if(kind==='comparison')return 'Proud při '+tex('u_i=0');
    return ['pwm','jednofazovy'].includes(id)?['Řídicí signál','Nosný signál','Spínací povel'][k]:'';
  };
  let model, start=0, end=2400, animation=0, lastState='';
  let count=2400, timeWindowStart=0, timeWindowWidth=0;
  let previousStepMode=null, preservedWidth=null, restoreWindowStart=null, manualTimebase=false;
  const timebase=$('timebase');
  let adjustingStep=false;
  function showStepMarker(visible){
    adjustingStep=visible;
    const marker=$('stepMarker');
    if(marker)marker.style.display=visible?'':'none';
  }
  function bindStepMarker(input){
    input.addEventListener('pointerdown',()=>showStepMarker(true));
    input.addEventListener('keydown',event=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key))showStepMarker(true);
    });
    for(const type of ['keyup','blur','pointerup','pointercancel','lostpointercapture'])input.addEventListener(type,()=>showStepMarker(false));
  }
  let curveMarkers=[];
  let autoScale=true;
  const ranges=new Map();
  ConverterDiagram.bindDeviceHover($('diagram'));
  const bandCount=3;
  const gains=Array(bandCount).fill(1);
  $('closeChannels').onclick=()=>{$('channelMenu').open=false;};
  if(!$('scopeZero'))$('channelMenu').insertAdjacentHTML('afterend',"<select id=\"scopeZero\" aria-label=\"Poloha nuly\"><option value=\"default\">Nula podle grafu</option><option value=\"center\">Nula uprostřed</option></select><div class=\"scopeScale\" role=\"group\" aria-label=\"Svislé měřítko\"><button type=\"button\" id=\"scopeFixed\" aria-pressed=\"false\">Zamrazit měřítko</button><button type=\"button\" id=\"scopeScale\" aria-pressed=\"true\">Přizpůsobené</button></div>");
  $('scopeZero').onchange=plot;
  function setScopeScale(adaptive){
    if(adaptive)ranges.clear();
    autoScale=adaptive;
    $('scopeFixed').setAttribute('aria-pressed',String(!adaptive));
    $('scopeScale').setAttribute('aria-pressed',String(adaptive));
    if(model)plot();
  }
  $('scopeFixed').onclick=()=>setScopeScale(false);
  $('scopeScale').onclick=()=>setScopeScale(true);
  setScopeScale(true);
  $('circuitTitle').textContent=lesson.title;
  $('diagram').setAttribute('viewBox',id==='kmitocet'?'-10 0 765 445':id==='aktivni'?'-12 -12 883 534':'0 0 510 370');
  $('diagram').insertAdjacentHTML('beforebegin','<div class="key" id="key"><i></i>Proudová cesta <i></i>Vodivá dioda</div>');
  if(controlled)$('key').innerHTML='<i></i>Proudová cesta <span style="color:#1266a0">━</span> Řídicí impulz';
  if(regulated){$('cursor').value=408;$('key').remove();$('loadSetup').remove();$('viewLabel').hidden=false;
    $('bridgeView').replaceChildren(new Option('Silové zapojení','power'),new Option('Regulace d a q','control'));setupSwitching();p.view='power';}
  if(id==='kmitocet'){
    $('viewLabel').hidden=false;
    $('bridgeView').replaceChildren(new Option('Meziobvody','flow'),new Option('Skalární řízení','scalar'),new Option('Tok výkonu a U/f','overview'));
    p.view='flow';
    $('key').hidden=true;
  }
  if(regulated||id==='kmitocet')$('bridgeView').onchange=()=>{
    p.view=$('bridgeView').value;
    if(regulated){lastState='';cursor();}
    else update();
  };
  $('diagram').setAttribute('aria-label',lesson.title);
  $('story').innerHTML='<h3>Základní teorie</h3><p>'+lesson.theory+'</p>'+
    (id==='diody'?'<p>'+lesson.interpretation+'</p><p>Při vedení ideálních diod platí</p>':'<p>'+tex(lesson.formula)+'</p><p>'+lesson.meaning+'</p>')+
    '<p>'+tex(lesson.derivation)+'</p>'+
    (id==='diody'?'<p>'+lesson.meaning+'</p><p>'+tex(lesson.formula)+'</p><p>'+tex('T')+' je perioda vstupu. '
      +tex('u_a,u_b,u_c')+' jsou okamžitá napětí fází. V jednofázovém zapojení je '+tex('u_a')+' vstupní napětí. '
      +tex('u_d,i_d')+' jsou okamžité výstupní veličiny a '+tex('U_d,I_d')+' jejich střední hodnoty. '
      +'Když diody nevedou, platí '+tex('u_d=u_i')+'. U zátěže bez indukovaného napětí je '+tex('u_i=0')+'.</p>':'<p>'+lesson.interpretation+'</p>')+
    '<p id="loadTheory"></p>'+
    '<h3>Pokus</h3><p>'+lesson.task+'</p><h3>Podmínky pokusu</h3><p>'+lesson.assumptions+'</p>'+
    (lesson.source?'<h3>Literatura</h3><p>Václav Kůs, <em>Elektrické pohony a výkonová elektronika</em>, kap. '+lesson.source+'. <a href="https://arl.ujep.cz/arl-ujep-repo/cs/detail-ujep_us_cat-0275266-Elektricke-pohony-a-vykonova-elektronika/?disprec=4&amp;iset=1" target="_blank" rel="noopener">Katalogový záznam</a></p>':'');
  if(lesson.theorySections){
    const heading=$('story').querySelector('h3'),intro=heading.nextElementSibling;
    while(intro.nextElementSibling!==$('loadTheory'))intro.nextElementSibling.remove();
    const fragment=document.createDocumentFragment();
    for(const [title,...entries] of lesson.theorySections){
      const section=document.createElement('h4');section.textContent=title;fragment.append(section);
      for(const entry of entries){
        const paragraph=document.createElement('p');
        if(typeof entry==='string')paragraph.textContent=entry;
        else {paragraph.className='model-equation';paragraph.innerHTML=tex(entry.equation);}
        fragment.append(paragraph);
      }
    }
    const references=document.createElement('p');
    references.append('Další výklad k porovnání: ');
    lesson.relatedReading.forEach(([title,url],i)=>{
      const link=document.createElement('a');link.textContent=title;link.href=url;
      link.target='_blank';link.rel='noopener';if(i)references.append(' · ');references.append(link);
    });
    fragment.append(references);intro.after(fragment);
  }
  $('story').insertAdjacentHTML('beforeend','<p>Najděte v legendě značku napětí ze schématu. Kladná hodnota znamená vyšší potenciál na začátku napěťové šipky než u jejího hrotu. Zvolte Zamrazit měřítko, změňte parametr zátěže a porovnejte výšku průběhu na stejné stupnici.</p>');
  if(id!=='kmitocet')$('story').insertAdjacentHTML('beforeend','<p>Ve spínacím diagramu posuňte kurzor na začátek silné čáry a sledujte ve schématu, který prvek přebírá proud. Čára trvá po dobu vedení prvku. U dvojice tranzistoru a zpětné diody porovnejte barvu čáry s označením V a D.</p>');
  if(id==='diody')$('story').insertAdjacentHTML('beforeend','<p>V nabídce Kanály zaškrtněte napětí a proudy diod jednotlivě. Každý vybraný průběh má v grafu vlastní značku a jednotku. Při otevření vidíte napětí zdroje, výstupní napětí a proud zátěže. Volba diody zvýrazňuje součástku ve schématu. Šipky napětí zůstávají u všech diod při libovolném výběru kanálů. Napěťová šipka u diody míří od anody ke katodě. Posuňte kurzor přes začátek vedení a porovnejte napětí a proud této diody.</p>');
  if(controlled)$('story').insertAdjacentHTML('beforeend','<p>V trojfázovém můstku zvolte odporovou zátěž a úhel 165°. Posuňte kurzor na řídicí impulz: přívod hradla zmodrá. Pokud má dvojice tyristorů v tomto okamžiku závěrné napětí, proud nevznikne a řádky spínacího diagramu zůstanou prázdné. Přepněte na jednofázový můstek. Při stejném úhlu ještě uvidíte krátký proudový pulz před koncem každé půlvlny.</p>');
  const recordings={
    pwm:'3f napěťový střídač – Teorie (KEV FEL ZČU), závěrečný snímek PWM.',
  };
  if(regulated)$('story').insertAdjacentHTML('beforeend','<h3>Laboratorní měření KEV</h3><p>Po zvýšení žádaného napětí přechodně vzroste obálka síťových proudů. <a href="https://www.youtube.com/watch?v=R8O4yQL7RK4&amp;t=1040s" target="_blank" rel="noopener noreferrer">Laboratorní měření KEV ve videu (17:20)</a></p>');
  const recording=lesson.recording||recordings[id];
  if(regulated)$('story').insertAdjacentHTML('beforeend','<p>Šipky v silovém schématu sledují znaménka vypočtených fázových proudů v čase kurzoru. V regulačním schématu ukazuje vektor okamžitý proud v souřadnicích '+tex('\\alpha,\\beta')+'. Napětí na vstupech transformace jsou průměrné požadované složky napětí můstku. Model je počítá z rozdílu síťového napětí a napětí na vstupní tlumivce.</p>');
  if(regulated)$('story').insertAdjacentHTML('beforeend','<p>U vstupních tlumivek tento model zanedbává odpor vinutí, takže jeho napětí je nulové. V hlavním osciloskopu jsou napětí tranzistorů a antiparalelních diod střední hodnoty za spínací periodu. Jejich referenční šipky míří opačně. Přepněte na detail PWM a porovnejte je s okamžitým spínáním.</p>');
  if(recording)$('story').insertAdjacentHTML('beforeend','<h3>Výukové video KEV</h3><p>'+recording+'</p>');
  if(id==='diody'){
    const description=document.createElement('p');
    description.innerHTML='Osciloskop používá elektrický úhel '+tex('x=\\omega t')+', kde '+tex('\\omega=2\\pi/T')+
      '. Ve stupních tedy '+tex('x=360^\\circ\\,t/T')+'. Vstupní napětí '+tex('U_a')+
      ' je efektivní hodnota napětí fáze, u jednofázového můstku celého vstupu. Na diodě měříte '
      +tex('u_{\\mathrm V}=u_{\\mathrm A}-u_{\\mathrm K}')+' a proud '+tex('i_{\\mathrm V}')+
      ' od anody ke katodě. Stejným směrem míří šipka referenčního napětí u diody. V závěrném směru je '+tex('u_{\\mathrm V}<0')+
      '. Před změnou parametrů zvolte Zamrazit měřítko a porovnejte amplitudy při stejném rozsahu os. Volba Přizpůsobené nastaví rozsah podle zapnutých kanálů. V trojfázovém uzlovém spojení mají oba napěťové grafy společné měřítko. Pokud závěrné napětí diody přesáhne zamrazený rozsah, použijte přizpůsobení. Ve výchozím nastavení je nula u napětí uprostřed a u proudu dole. Volba Nula uprostřed vystředí nulu ve všech grafech.';
    $('story').querySelector('#loadTheory').before(description);
  }
  for(const c of lesson.controls){
    if(c.key==='mode'&&c.items.length===1){
      p.mode=c.items[0][0];
      continue;
    }
    const group=document.createElement('div');group.className='control';
    const parameter={resistance:'R',inductance:'L',emf:'u_i',lag:'\\varphi_i',inputVoltage:'U_a',outputVoltage:'U_2',duty:'z',dutyAfter:'z'}[c.key];
    group.innerHTML='<span>'+c.label+(parameter?' '+tex(parameter):'')+'</span>';
    if(c.key==='load'){
      group.id='loadOptions';
      for(const [v,label] of c.items){
        const wrapper=document.createElement('label');
        wrapper.innerHTML='<input type="radio" name="load" value="'+v+'">'+tex(label);
        const radio=wrapper.firstChild;radio.checked=v===c.value;radio.onchange=()=>{p.load=v;update();};
        group.append(wrapper);
      }
      p.load=c.value;
    }else{
      const el=document.createElement(c.items?'select':'input');el.setAttribute('aria-label',c.label);el.id=c.key;
      if(c.items){
        for(const [v,label] of c.items)el.add(new Option(label,v));
        p[c.key]=c.items[0][0];
      }else{
        Object.assign(el,{type:'range',min:c.min,max:c.max,step:c.step,value:c.value});
        ConverterDiagram.addSliderStops(el);
        p[c.key]=c.value;
      }
      group.append(el);
      if(c.key==='stepMs')bindStepMarker(el);
      if(!c.items){const out=document.createElement('output');out.id=c.key+'Out';out.htmlFor.add(c.key);group.append(out);}
      const applyControl=()=>{
        p[c.key]=c.items?el.value:Number(el.value);
        if(id==='jednofazovy'&&c.key==='mode'){
          p.frequencyStep=['pwmStep','unipolarStep'].includes(el.value);
          if(p.frequencyStep){
            p.mode=el.value==='unipolarStep'?'unipolar':'pwm';
            
            $('depth').value=p.depth;$('carrier').value=p.carrier;
            if((p.recordFactor??1)<2){
              $('recordLength').value='2';
              p.recordFactor=2;
            }
          }
        }
        if(regulated&&c.key==='mode'){p.view='control';$('bridgeView').value=p.view;}
        update();
      };
      el.oninput=['mode','wave','controlMode'].includes(c.key)?()=>ConverterDiagram.changeMode(applyControl):applyControl;
    }
    const isLoad=(id==='tyristory'&&c.key==='angle')||['load','resistance','inductance','emf','lag','phi','inputVoltage','outputVoltage'].includes(c.key);
    if(['mode','wave'].includes(c.key)){
      group.dataset.headerControl='';
      $('guide').before(group);
      if(c.key==='mode')group.firstElementChild.textContent='Zapojení';
    }
    else (isLoad?$('loadSetup'):$('settings')).append(group);
  }
  for(const [before,after] of [['level','levelAfter'],['duty','dutyAfter'],['setpoint','setpointAfter'],['refHz','afterHz'],['depth','afterDepth']]){
    if(!$(after))continue;
    const beforeLabel=$(before).previousElementSibling, afterLabel=$(after).previousElementSibling;
    const sharedLabel=afterLabel.textContent.replace(' (po)',' (před)');
    beforeLabel.dataset.pairLabel=afterLabel.dataset.pairLabel=sharedLabel;
  }
  if(id==='kmitocet'){
    const panel=document.createElement('div');panel.id='linkSettings';
    for(const key of ['linkL','linkC'])panel.append($(key).parentElement);
    const supply=document.createElement('div');supply.innerHTML=tex('U_{s,\\mathrm{ef}}=230\\,\\mathrm V,\\quad f_s=50\\,\\mathrm{Hz},\\quad R_s=1\\,\\Omega');
    panel.append(supply);$('loadSetup').append(panel);
  }
  if(id==='kmitocet'||regulated){
    const editor=document.createElement('div');
    editor.className='component-editor';editor.hidden=true;
    const diagram=$('diagram');diagram.after(editor);
    diagram.setAttribute('role','group');
    let selected;
    function closeEditor(){
      editor.hidden=true;
      diagram.querySelector('[data-edit="'+selected+'"]')?.focus();
    }
    function openEditor(event){
      const button=event.target.closest('[data-edit]');
      if(!button||event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
      event.preventDefault();
      selected=button.dataset.edit;
      if(selected==='boost'&&p.mode!=='boosted'){
        $('mode').value='boosted';$('mode').dispatchEvent(new Event('input'));
      }
      const source=$(selected),input=source.cloneNode(false),label=document.createElement('label'),out=document.createElement('output'),close=document.createElement('button');
      input.removeAttribute('id');input.value=source.value;
        if(key==='stepMs')bindStepMarker(input);
      label.append(source.getAttribute('aria-label'),input);
      close.textContent='Zavřít';close.onclick=closeEditor;
      const refresh=()=>{out.innerHTML=$(selected+'Out').innerHTML;};
      input.oninput=()=>{source.value=input.value;source.dispatchEvent(new Event('input'));refresh();};
      refresh();editor.replaceChildren(label,out,close);editor.hidden=false;input.focus();
    }
    diagram.addEventListener('click',openEditor);diagram.addEventListener('keydown',openEditor);
    editor.onkeydown=e=>{if(e.key==='Escape')closeEditor();};
    $('bridgeView').addEventListener('change',()=>{editor.hidden=true;});
  }
  if(regulated){
    const diagram=$('diagram'),dialog=$('regulatorDialog');
    diagram.after(dialog);
    const validity=document.createElement('div');validity.id='rectifierValidity';
    $('plot').before(validity);
    let activeBlock;
    function openBlock(event){
      const block=event.target.closest('[data-regulator]');
      if(!block||event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
      event.preventDefault();
      activeBlock=block.dataset.regulator;
      {
        p.mode=activeBlock==='voltage'?'voltage':'dq';
        $('mode').value=p.mode;update();
      }
      $('regulatorTitle').textContent={voltage:'Regulace napětí meziobvodu',d:'Regulace proudu v ose d',q:'Regulace proudu v ose q'}[activeBlock];
      const keys={voltage:['voltageStep','stepMs'],d:['dStep','stepMs','loopMs'],q:['qStep','stepMs','loopMs']}[activeBlock];
      const panel=$('regulatorSettings');panel.replaceChildren();
      for(const key of keys){
        const source=$(key),input=source.cloneNode(false),label=document.createElement('label'),output=document.createElement('output');
        input.removeAttribute('id');input.value=source.value;
        if(key==='stepMs')bindStepMarker(input);
        label.append(source.getAttribute('aria-label'),input,output);
        output.innerHTML=$(key+'Out').innerHTML;
        input.oninput=()=>{source.value=input.value;source.dispatchEvent(new Event('input'));input.style.setProperty('--fill',source.style.getPropertyValue('--fill'));output.innerHTML=$(key+'Out').innerHTML;};
        panel.append(label);
      }
      if(!dialog.open)dialog.show();
    }
    diagram.addEventListener('click',openBlock);diagram.addEventListener('keydown',openBlock);
    $('bridgeView').addEventListener('change',()=>dialog.close());
    dialog.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.close();});
    dialog.addEventListener('close',()=>diagram.querySelector('[data-regulator="'+activeBlock+'"]')?.focus());
  }
  $('settings').dataset.headerControl='';
  const settings=$('settings'),topControls=[...settings.children],header=$('guide').parentElement;
  const title=header.querySelector('h1'),measure=document.createElement('canvas').getContext('2d');
  let lifted=null;
  function fitSettings(){
    if(isRectifier||settings.parentElement===header||['pwm','pulzni','jednofazovy','stridavy','kmitocet','aktivni'].includes(id))return;
    const style=getComputedStyle(settings),gap=parseFloat(style.columnGap)||0;
    const available=settings.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    const widths=topControls.map(group=>group.offsetWidth);
    const required=widths.reduce((sum,w)=>sum+w,0)+gap*(widths.length-1);
    const loneTail=required>available&&required-widths.at(-1)-gap<=available;
    const candidate=loneTail?topControls.at(-1):null;
    measure.font=getComputedStyle(title).font;
    const titleWidth=measure.measureText(title.textContent).width+55;
    const buttons=[...header.children].filter(el=>el!==title&&el!==lifted);
    const room=header.clientWidth-titleWidth-buttons.reduce((sum,el)=>sum+el.offsetWidth,0)-6*(buttons.length+1);
    const next=candidate&&candidate.offsetWidth<=room?candidate:null;
    if(next===lifted)return;
    if(lifted)settings.append(lifted);
    if(next)header.insertBefore(next,$('guide'));
    lifted=next;
  }
  if(isRectifier){
    $('signals').before(Object.assign(document.createElement('label'),{className:'diodePicker',
      innerHTML:(controlled?'Vybraný tyristor ':'Vybraná dioda ')+tex('V_k')+' <select id="selectedDiode" aria-label="Číslo vybraného ventilu"></select>'}));
  }
  if(isRectifier||id==='pwm'){
    const stripChoice=document.createElement('label');
    stripChoice.className='diodePicker';
    stripChoice.innerHTML='<input type="checkbox" id="showConductionStrip" checked> Spínací diagram';
    $('signals').before(stripChoice);
    stripChoice.firstChild.onchange=()=>{showSwitchingStrip=stripChoice.firstChild.checked;plot();};
  }
  if(isRectifier){
    $('selectedDiode').onchange=()=>{
      p.selectedDiode=Number($('selectedDiode').value);
      update();
    };
    $('readings').before(Object.assign(document.createElement('div'),{id:'diodeTact'}));
  }
  if(isRectifier||pulse||id==='pwm'||id==='jednofazovy'||id==='stridavy')$('story').insertAdjacentHTML('beforeend','<p>Najeďte na ventil ve schématu. Ve spínacím diagramu najděte jeho interval vedení a porovnejte jej s průběhem proudu zapnutým v nabídce Kanály.</p>');
  const channelLabels=lesson.signals.map(([,u],k)=>{
    const el=document.createElement('label');el.style.setProperty('--signal',signalColor(k));
    el.innerHTML='<input type="checkbox"><i></i><span>'+(channelName(k)||tex(signalSymbol(k)+(unit(u)?'\\,/\\,'+u:'')))+'</span>';
    el.firstChild.checked=enabled[k];
    el.firstChild.onchange=()=>{enabled[k]=el.firstChild.checked;if(pulse&&k<2)(hysteresis()?currentEnabled:pwmEnabled)[k]=enabled[k];lastState='';plot();};return el;
  });
  function channelGroup(k){
    const [symbol,,,kind,number]=lesson.signals[k];
    if(kind==='diode')return (controlled?'Tyristor ':'Dioda ')+'V'+number;
    const device=/^[ui]_\{([VD])(\d+)\}$/.exec(symbol);
    if(device)return (device[1]==='D'?'Dioda ':id==='stridavy'?'Tyristor ':'Tranzistor ')+device[1]+device[2];
    if(comparingLinks()){
      if(k===0)return 'Usměrňovač';
      if(symbol.includes('LC'))return 'Meziobvod LC';
      return k===1?'Kapacitní meziobvod':'Proudový meziobvod';
    }
    if(isRectifier&&k<3||symbol==='u_s'||symbol==='U_1'||symbol==='U_d'&&id!=='kmitocet'||id==='jednofazovy'&&symbol==='i_d')return 'Napájení';
    if(regulated){
      if(k<2)return 'Stejnosměrný meziobvod';
      if(k>=5&&k<=8)return k<7?'Regulace osy d':'Regulace osy q';
      return 'Síť a vstupní tlumivky';
    }
    if(id==='kmitocet'){
      if(k===0||k===1)return 'Usměrňovač a meziobvod';
      if(symbol.includes('síť'))return 'Napájení';
    }
    if(pulse){
      if(k<2||symbol==='I_{\\max}')return hysteresis()?'Regulace proudu':'Modulace PWM';
      if(symbol==='u_{L_d}')return 'Vstupní tlumivka';
      if(symbol==='u_{R_p}')return 'Paralelní odpor';
    }
    if(['pwm','jednofazovy'].includes(id)&&(k<3||symbol==='-u_r^*'))return 'Modulace PWM';
    return 'Zátěž';
  }
  let groupLayout='';
  function groupChannels(){
    const names=channelLabels.map((label,k)=>label.hidden?'':channelGroup(k));
    const key=names.join('|');
    if(key===groupLayout)return;
    groupLayout=key;
    const groups=new Map();
    names.forEach((name,k)=>{
      if(!name)return;
      if(!groups.has(name)){
        const box=document.createElement('fieldset'),title=document.createElement('legend');
        title.textContent=name;
        box.append(title);
        groups.set(name,box);
      }
      groups.get(name).append(channelLabels[k]);
    });
    $('signals').replaceChildren(...groups.values());
  }
  const available=k=>k>=probeStart?probes[k-probeStart].available(p):comparingLinks()?[0,1,2,5,7].includes(k):regulated?(p.mode==='dq'?k>=1:k<7):lesson.signals[k][3]==='bridgeVoltage'?p.mode==='active':lesson.signals[k][3]==='average'?['half','bridge'].includes(p.mode):id==='aktivni'&&(k===1||k===2)?k===(p.mode==='active'?2:1):(!lesson.signals[k][3]||lesson.signals[k][3]==='diode'||(p.load==='motor'&&!(pulse&&p.mode==='boost')))&&!(isRectifier&&p.mode==='single'&&(k===1||k===2))&&
    !(id==='jednofazovy'&&p.mode==='six'&&k<2)&&!((id==='pwm'||id==='jednofazovy'&&p.mode!=='six')&&k===2);
  if(['pulzni','pwm','jednofazovy','aktivni'].includes(id)){
    const label=document.createElement('label'), select=document.createElement('select');
    label.textContent='Délka záznamu ';
    select.id='recordLength';
    const base=id==='aktivni'?500:40;
    for(const factor of (id==='jednofazovy'?[1,2,4,12]:[1,4,12])){
      const ms=base*factor;
      select.add(new Option(ms<1000?ms+' ms':ms/1000+' s',String(factor)));
    }
    if(id==='jednofazovy'){select.value='4';p.recordFactor=4;}
    label.append(select);
    document.querySelector('.transport').append(label);
    $('story').insertAdjacentHTML('beforeend','<p>Táhlem Čas změny nastavte okamžik změny od začátku záznamu. Posuňte skok na pozdější čas a porovnejte průběh před změnou zadání a odezvu po ní.</p>');
    select.onchange=()=>{
      previousStepMode=null;
      p.recordFactor=Number(select.value);
      const input=$('stepMs');
      if(input){
        input.max=String(base*p.recordFactor);
        p.stepMs=Math.min(p.stepMs,Number(input.max));
        input.value=String(p.stepMs);
      }
      update();
    };
    $('story').insertAdjacentHTML('beforeend','<p>Prodlužte délku záznamu a sledujte, kdy se obálka proudu nebo napětí přestane měnit. U spínaného měniče zůstává i po ustálení periodické zvlnění. Časovým kurzorem porovnejte stejnou část dvou pozdějších period.</p>');
  }
  function initializeStepTime(initialMs){
    const input=$('stepMs');
    p.stepMs=Math.ceil(initialMs);
    Object.assign(input,{min:0,max:Math.max(p.stepMs+40,40*(p.recordFactor??1)),value:p.stepMs});
    stepTimeInitialized=true;
  }
  function update(){
    settings.classList.toggle('paired-settings',pulse||(id==='pwm'&&p.wave==='step')||(id==='jednofazovy'&&p.frequencyStep));
    if(id==='jednofazovy'){
      if(p.frequencyStep&&!stepTimeInitialized){
        const settleMs=p.load==='r'?0:5*p.inductance/p.resistance;
        initializeStepTime(Math.max(settleMs,1000/p.refHz));
      }
      for(const key of ['stepMs','afterHz','afterDepth'])$(key).parentElement.hidden=!p.frequencyStep;
      const depthLabel='Hloubka modulace'+(p.frequencyStep?' (před)':'');
      $('depth').previousElementSibling.textContent=depthLabel;
      $('depth').setAttribute('aria-label',depthLabel);
      const label='Výstupní frekvence'+(p.frequencyStep?' (před)':'');
      $('refHz').previousElementSibling.textContent=label;
      $('refHz').parentElement.title=label;
      $('refHz').setAttribute('aria-label',label);
    }
    if(id==='pwm')$('refHz').parentElement.hidden=!['sine','triangle'].includes(p.wave);
    if(id==='pwm'&&p.wave==='step'&&!stepTimeInitialized){
      initializeStepTime(p.load==='r'?1000/p.carrier:5*p.inductance/p.resistance);
    }
    if(pulse){
      if(!stepTimeInitialized){
        const U1=24*ConverterModel.voltageScale(id,p.supply);
        const initialMs=p.mode==='buck'?(p.load==='r'?0:5*p.inductance/p.resistance):
          (hysteresis()?p.inductance*(p.setpoint+p.band/2)/U1:1000/p.carrier);
        initializeStepTime(initialMs);
      }
      $('outputVoltage').parentElement.hidden=p.mode!=='boost';
      $('loadOptions').hidden=p.mode==='boost';
      for(const key of ['resistance','emf'])$(key).parentElement.hidden=p.mode==='boost';
    }
    if(id==='pwm'){
      $('stepMs').parentElement.hidden=p.wave!=='step';
      const title=$('mode').selectedOptions[0].textContent+' s bipolární PWM';
      $('circuitTitle').textContent=title;
      $('diagram').setAttribute('aria-label',title);
    }
    if(pulse){
      const after=$(hysteresis()?'setpointAfter':'dutyAfter').parentElement,step=$('stepMs').parentElement;
      if(after.nextElementSibling!==step)after.after(step);
      const boost=p.mode==='boost', feedback=boost?'i_L':'i_d';
      if(previousTopology!==p.mode){
        pulseTargets[previousTopology]=[p.setpoint,p.setpointAfter];
        [p.setpoint,p.setpointAfter]=pulseTargets[p.mode];
        $('setpoint').value=p.setpoint;
        previousTopology=p.mode;
      }
      $('inductance').previousElementSibling.innerHTML=(boost?'Vstupní tlumivka ':'Indukčnost ')+tex(boost?'L_d':'L');
      for(const key of ['shape','duty','dutyAfter','carrier','setpoint','setpointAfter','band'])
        $(key).parentElement.hidden=['setpoint','setpointAfter','band'].includes(key)!==hysteresis();
      const names=hysteresis()?[feedback,'I_{\\min}']:['u_r^*','u_{\\text{nos}}^*'];
      for(let k=0;k<2;k++){
        const sig=lesson.signals[k],label=channelLabels[k];
        sig[0]=names[k];sig[1]=hysteresis()?'\\mathrm A':'1';
        label.lastElementChild.innerHTML=tex(sig[0]+(unit(sig[1])?'\\,/\\,'+sig[1]:''));
        enabled[k]=(hysteresis()?currentEnabled:pwmEnabled)[k];
        label.firstChild.checked=enabled[k];
      }
    }
    if(id==='kmitocet'){
      const links=comparingLinks();
      lesson.signals=links?linkSignals:outputSignals;enabled=links?linkEnabled:outputEnabled;
      document.body.classList.toggle('compare-links',links);
      for(const key of ['boost','ceiling'])$(key).parentElement.hidden=links;
      for(const select of ['mode','freq'])$(select).disabled=links;
      for(const key of ['linkL','linkC','linkR'])$(key).parentElement.hidden=!links;
      $('circuitTitle').textContent=links?'Porovnání meziobvodů':p.view==='scalar'?'Skalární řízení':'Tok výkonu a U/f';
      for(const [k,el] of channelLabels.entries()){
        const [symbol,u]=lesson.signals[k];el.replaceChildren(el.firstChild,el.children[1]);
        el.insertAdjacentHTML('beforeend',tex(symbol+'\\,/\\,'+u));el.firstChild.checked=enabled[k];
      }
    }
    if(isRectifier){
      const {upper,lower}=ConverterModel.diodeGroups[p.mode];
      const numbers=[...upper,...lower].sort((a,b)=>a-b);
      if(!numbers.includes(p.selectedDiode))p.selectedDiode=numbers[0];
      $('selectedDiode').replaceChildren(...numbers.map(n=>new Option(String(n),n)));
      $('selectedDiode').value=p.selectedDiode;
      lesson.signals.forEach(([,u,,kind,n],k)=>{
        if(kind!=='diode')return;
        const label=channelLabels[k];
        label.lastElementChild.innerHTML=tex(signalSymbol(k)+'\\,/\\,'+u);
        label.firstElementChild.setAttribute('aria-label',(u==='\\mathrm A'?(controlled?'Proud tyristorem V':'Proud diodou V'):(controlled?'Napětí na tyristoru V':'Napětí na diodě V'))+n);
      });
    }
    if($('emf')){
      const alternating=id==='kmitocet';
      const emfName='Indukované napětí';
      const emfLabel=$('emf').previousElementSibling;
      emfLabel.innerHTML='Napětí '+tex(alternating?'\\hat U_i':'U_i');
      emfLabel.title=emfName;
      $('emf').setAttribute('aria-label',alternating?'Amplituda indukovaného napětí':emfName);
      const limit=id==='tyristory'&&p.mode==='three'?600:id==='aktivni'&&p.mode==='active'?Math.ceil(2*52*ConverterModel.voltageScale(id,p.supply)):400;
      $('emf').min=alternating?0:-limit;$('emf').max=limit;
      if(alternating&&p.emf<0){p.emf=-p.emf;$('emf').value=p.emf;}
      p.emf=Math.max(Number($('emf').min),Math.min(limit,Math.round(p.emf/Number($('emf').step))*Number($('emf').step)));
      $('emf').value=p.emf;
    }
    for(const c of lesson.controls.filter(c=>!c.items)){
      if(id==='pwm'&&['depth','level','levelAfter'].includes(c.key)){
        const visible=c.key==='depth'?['sine','triangle'].includes(p.wave):
          p.wave==='step';
        $(c.key).parentElement.style.display=visible?'':'none';
      }
      const inactive=(c.key==='boost'&&p.mode!=='boosted')||(c.key==='voltageStep'&&p.mode!=='voltage')||(['dStep','qStep'].includes(c.key)&&p.mode!=='dq')||(c.key==='phi'&&p.mode!=='active')||(c.key==='duty'&&id==='pwm'&&p.mode!=='fixed')||
        (c.key==='depth'&&['fixed','six'].includes(p.mode))||(c.key==='carrier'&&p.mode==='six')||
        (c.key==='resistance'&&p.load==='l')||(c.key==='inductance'&&p.load==='r'&&!(pulse&&p.mode==='boost'))||(c.key==='emf'&&p.load!=='motor')||
        (c.key==='lag'&&(p.load!=='motor'||(id==='pwm'&&p.mode==='fixed')));
      if(id==='stridavy'&&c.key==='resistance')$(c.key).parentElement.hidden=p.load==='l';
      if(regulated)$(c.key).parentElement.hidden=['busC','gridL','loadPower'].includes(c.key)||inactive||(c.key==='loopMs'&&p.mode==='dq');
      $(c.key).disabled=inactive;
      const range=$(c.key), controls=range.parentElement.parentElement;
      if(controls.id==='loadSetup'||controls.id==='settings'&&$('stepMs')){
        range.style.setProperty('--fill',100*(range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min))+'%');
      }
      $(c.key+'Out').innerHTML=tex(decimal(p[c.key])+'\\,'+c.unit);
    }
    channelLabels.forEach((el,k)=>{
      el.firstChild.disabled=!available(k);
      if(k>=probeStart||isRectifier||['aktivni','kmitocet','pwm','jednofazovy'].includes(id)||lesson.signals[k][3]==='average')el.hidden=el.firstChild.disabled;
    });
    groupChannels();
    if(regulated)$('circuitTitle').textContent='Napěťový pulzní usměrňovač';
    const showStep=pulse||(id==='pwm'&&p.wave==='step')||(id==='jednofazovy'&&p.frequencyStep)||
      (regulated&&['voltage','dq'].includes(p.mode));
    const hasInitialView=showStep||id==='jednofazovy';
    const stepMode=hasInitialView?[p.mode,p.wave,p.controlMode,p.frequencyStep].join('|'):null;
    const keepView=!!model&&(manualTimebase||(hasInitialView&&stepMode===previousStepMode));
    previousStepMode=stepMode;
    const visibleFactor=keepView && timebase ? Math.ceil((timeWindowStart+timeWindowWidth)*25-1e-9) : 0;
    const previousPeriod=model?.period;
    const oldPosition=Number($('cursor').value);
    const oldTime=model?timeAt(oldPosition):null;
    const timeFraction=model?oldTime/model.period:oldPosition/count;
    if(controlled){
      try{
        const result=ConverterModel.simulate(id,{...p,selectedDiode:1});
        if(!Number.isFinite(result.result)||!Number.isFinite(result.meanCurrent)||
          !result.samples.every(sample=>sample.values.every((v,k)=>Number.isFinite(v)||
            (k===7&&v===null&&p.mode!=='star'&&sample.state[0]<0))))throw Error('Neplatný výsledek');
        model=result;
        $('play').disabled=$('cursor').disabled=false;
      }catch(error){
        stop();model=null;lastState='';
        for(const target of ['diagram','plot','diodeTact'])$(target).replaceChildren();
        $('play').disabled=$('cursor').disabled=true;
        const retry=document.createElement('button');retry.type='button';retry.textContent='Opakovat výpočet';retry.onclick=update;
        $('readings').replaceChildren('Výpočet se nezdařil. ',retry);
        return;
      }
    }else if(id==='jednofazovy'){
      const tauMs=p.load==='r'?0:p.inductance/p.resistance;
      const settledMs=5*tauMs;
      const windowMs=1000/((p.frequencyStep?p.afterHz:p.refHz)||50);
      const firstSteady=(p.frequencyStep?p.stepMs:0)+settledMs;
      const factor=Math.max(visibleFactor,p.recordFactor,Math.ceil((firstSteady+windowMs)/40));
      model=ConverterModel.simulate(id,{...p,recordFactor:factor,startup:true});
      model.initialEnd=(firstSteady+windowMs)/1000;
      model.initialWidth=windowMs/1000;
    }else if(id==='pwm'&&p.wave==='step'){
      const settleMs=p.load==='r'?0:5*p.inductance/p.resistance;
      model=ConverterModel.simulate(id,{...p,startup:true,recordFactor:Math.max(visibleFactor,p.recordFactor??1,Math.ceil((p.stepMs+settleMs+20)/40))});
    }else model=ConverterModel.simulate(id,pulse?{...p,recordFactor:Math.max(visibleFactor,p.recordFactor??1,Math.ceil((p.stepMs+40)/40))}:isRectifier?{...p,selectedDiode:1}:id==='pwm'?{...p,recordFactor:Math.max(visibleFactor,p.recordFactor??1)}:p);
    if(regulated){
      const limit=model.firstInfeasibleTime,notice=$('rectifierValidity');
      notice.classList.toggle('infeasible',limit!==null);
      notice.textContent=limit===null?'Výukový model ideální proudové smyčky':'Od '+(limit*1000).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' ms překročen napěťový limit můstku. Další průběh je pouze výpočet ideální smyčky.';
    }
    if(comparingLinks()){
      const u=model.samples.map(s=>s.values[1]);
      $('readings').textContent='Zvlnění na C (max − min): '+(Math.max(...u)-Math.min(...u)).toLocaleString('cs-CZ',{maximumFractionDigits:1,minimumFractionDigits:1})+' V';
    }else if(id==='kmitocet')$('readings').textContent='Samostatný pokus U/f · konstantní napětí meziobvodu';
    if(bipolarSignals())for(const {values} of model.samples){
      values[0]=2*values[0]-1;
      values[1]=2*values[1]-1;
    }
    count=model.samples.length-1;
    $('cursor').max=count;
    $('cursor').value=indexAt(oldTime!==null&&(isRectifier||model.period!==previousPeriod)?Math.min(oldTime,model.period):timeFraction*model.period);
    preservedWidth=null;
    if(keepView){
      if(!timebase)restoreWindowStart=timeWindowStart;
      if(timebase && timeWindowWidth){
        const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
        preservedWidth=Math.min(model.period,timeWindowWidth);
        timebase.value=1000*Math.log(preservedWidth/model.period)/Math.log(minimum/model.period);
      }
    }else if(showStep){
      const event=Math.min(model.period,p.stepMs/1000);
      if(timebase){
        const cycle=id==='jednofazovy'?1/(p.afterHz||p.refHz):1/p.carrier;
        const tau=p.load==='r'||(pulse&&p.mode==='boost')?0:p.inductance/(1000*p.resistance);
        const after=Math.max((id==='jednofazovy'?1:4)*cycle,3*tau);
        const before=Math.min(event,id==='jednofazovy'?1/p.refHz:after/2);
        const width=Math.min(model.period,before+after);
        const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
        timebase.value=1000*Math.log(Math.max(minimum,width)/model.period)/Math.log(minimum/model.period);
        timeWindowWidth=scopeWidth();
        timeWindowStart=Math.max(0,Math.min(event-before,model.period-timeWindowWidth));
      }else{
        const response=p.mode==='voltage'?.075:(p.loopMs??3)*(p.gridL??1)/1000;
        const width=Math.max(.04,6*response);
        const options=Array.from($('zoom').options,option=>Number(option.value));
        $('zoom').value=options.reduce((best,next)=>Math.abs(Math.log(model.period/(width*next)))<
          Math.abs(Math.log(model.period/(width*best)))?next:best);
      }
      $('cursor').value=indexAt(event);
    }else if(model.initialEnd && timebase){
      const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
      timebase.value=1000*Math.log(model.initialWidth/model.period)/Math.log(minimum/model.period);
      timeWindowStart=model.initialEnd-model.initialWidth;timeWindowWidth=model.initialWidth;
      $('cursor').value=indexAt(model.initialEnd-model.initialWidth/2);
    }
    fitSettings();
    if(isRectifier){
      $('readings').innerHTML=tex('U_d='+decimal(model.result)+'\\,\\mathrm V')
        +tex('I_d='+decimal(model.meanCurrent)+'\\,\\mathrm A');
    }else if(lesson.reading){
      const [symbol,u]=lesson.reading;
      const scale=ConverterModel.voltageScale(id,p.supply);
      const input=id==='pwm'||id==='jednofazovy'?['U_d',30]:id==='pulzni'?['U_1',24]:
        id==='aktivni'&&p.mode==='active'?['U_d',52]:['\\hat U_s',24];
      const sourceValue=input[0]+'='+decimal(input[1]*scale)+'\\,\\mathrm V';
      $('readings').innerHTML=tex(symbol+'='+decimal(model.result)+'\\,'+u)+'<small>'+tex(sourceValue)+'</small>';
      if(id==='pulzni'&&model.unreachableBand){
        const note=document.createElement('small');
        note.textContent='Proud nad pásmem při vypnutém V₁';
        note.title='Výstupní napětí nestačí ke snížení proudu. Zvyšte napětí zdroje U₂.';
        $('readings').append(note);
      }
    }
    lastState='';plot();
  }
  const label=(x,y,s,w=82,h=24)=>'<foreignObject x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"><div class="axis">'+tex(s)+'</div></foreignObject>';
  function timeAt(n){return model.samples[n].time??model.period*n/count;}
  function angleDegrees(t){return 360*t*p.periods/model.period;}
  function indexAt(t){
    if(model.samples[0].time===undefined)return Math.max(0,Math.min(count,Math.round(t/model.period*count)));
    let lo=0,hi=count;
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2);
      if(timeAt(mid)<=t)lo=mid;else hi=mid-1;
    }
    return lo;
  }
  function position(n){return (timeAt(n)-timeAt(start))/(timeAt(end)-timeAt(start));}
  function conductionStrip(availableHeight){
    if(!showSwitchingStrip||regulated||id==='kmitocet')return {height:0,markup:''};
    const paired=id==='pwm'||id==='jednofazovy';
    const legs=id==='pwm'&&p.mode!=='bridge'?1:2;
    const groups=ConverterModel.diodeGroups[isRectifier?p.mode:'star'];
    const numbers=paired?Array.from({length:legs},(_,leg)=>[true,false].map(top=>ConverterModel.switchNumber(leg,top,2))).flat():
      id==='pulzni'?[1,1]:id==='stridavy'?[1,2]:[...groups.upper,...groups.lower];
    numbers.sort((a,b)=>a-b);
    const pitch=availableHeight?(availableHeight-3)/numbers.length:ConverterDiagram.switchingRows.pitch, colors=['#087a69','#b4650e'];
    const pairedLabels=paired||id==='pulzni';
    let markup='<g class="conduction-strip" data-height="'+(numbers.length*pitch+3)+'" aria-label="Spínací diagram">';
    for(const [row,number] of numbers.entries()){
      const y=pitch*(row+.5);
      const leg=number===1||number===4?0:1, upper=number%2===1;
      function conducting(state){
        if(paired)return ConverterModel.conductingValve(state,leg,upper);
        const [a,b,freewheel]=state;
        if(pulse)return row===2?(freewheel?2:0):b>0&&(row===0?!!a:!a)?row+1:0;
        if(id==='stridavy')return a===(number===1?1:-1)?1:0;
        return groups.upper[a]===number||groups.lower[b]===number?1:0;
      }
      const paths=['',''];
      let from=start,previous=conducting(model.samples[start].state);
      for(let n=start+1;n<=end;n++){
        const next=n===end?0:conducting(model.samples[n].state);
        if(next===previous)continue;
        if(previous)paths[previous-1]+=ConverterDiagram.switchingRows.interval(76+740*position(from),76+740*position(n),y);
        previous=next;from=n;
      }
      for(const [k,d] of paths.entries()){
        if((k&&!pairedLabels)||(pulse&&Math.min(row,1)!==k))continue;
        const x=pairedLabels&&!pulse?20+32*k:50;
        markup+='<g data-device-row="'+(k?'D':'V')+number+'">'+ConverterDiagram.switchingRows.label(x,y,k?'D':'V',number,colors[k]);
        if(d)markup+='<path d="'+d+'" fill="'+colors[k]+'"/>';
        markup+='</g>';
      }
    }
    return {markup:markup+'</g>',height:numbers.length*pitch+3};
  }
  function scopeWidth(){
    if(!timebase)return model.period/Number($('zoom')?.value??1);
    const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
    return preservedWidth ?? model.period*(minimum/model.period)**(Number(timebase.value)/1000);
  }
  function plot(){
    if(!model)return;
    // Keep the time width constant in SVG units and give the traces the full
    // measured panel height. Both axes, labels and traces retain their proportions.
    const svg=$('plot');
    const compact=document.documentElement.hasAttribute('data-compact-lesson');
    const vbox=compact?870:840,origin=compact?-30:0;
    const height=svg.clientWidth&&svg.clientHeight?vbox*svg.clientHeight/svg.clientWidth:500;
    const physicalScale=svg.getBoundingClientRect().width/vbox;
    const axisHeight=compact?30:24,legendHeight=compact?28:23;
    const chartBottom=height-(compact?65:58),ticksY=height-(compact?51:45);
    svg.setAttribute('viewBox',origin+' 0 '+vbox+' '+height);
    if(compact)svg.style.setProperty('--small-scope-ink',Math.min(23,Math.max(17,11/Math.max(.01,physicalScale)))+'px');
    else svg.style.removeProperty('--small-scope-ink');
    const width=scopeWidth();
    const pos=+$('cursor').value, cursorTime=timeAt(pos);
    const clampStart=value=>Math.max(0,Math.min(model.period-width,value));
    if(timebase){
      const offset=timeWindowWidth?(cursorTime-timeWindowStart)/timeWindowWidth:.5;
      const anchor=offset>=0&&offset<=1?offset:.5;
      timeWindowStart=clampStart(cursorTime-width*anchor);
      timeWindowWidth=width;
    }else{
      timeWindowStart=clampStart(restoreWindowStart??(cursorTime-width/2));
      restoreWindowStart=null;
    }
    const left=timeWindowStart;
    start=Math.min(pos,left===0?0:indexAt(left));
    end=Math.max(pos,start+1,left+width>=model.period-1e-14?count:indexAt(left+width));
    const span=end-start;
    const ticks=isRectifier?12*p.periods:4, gridDivisions=isRectifier?ticks:8;
    if(timebase){
      const seconds=(timeAt(end)-timeAt(start))/gridDivisions, micro=seconds<.001;
      const value=decimal(seconds*(micro?1e6:1000));
      $('timebaseOut').innerHTML=tex(value+(micro?'\\,\\mu\\mathrm{s}':'\\,\\mathrm{ms}'))+ '<span> / díl.</span>';
      timebase.setAttribute('aria-valuetext',seconds.toLocaleString('cs-CZ',{maximumSignificantDigits:3})+' sekundy na dílek');
    }
    const centerZero=$('scopeZero').value==='center';
    let markup='', markerMarkup='', cursorPath='';
    curveMarkers=[];
    const keysByBand=Array.from({length:bandCount},()=>[]);
    lesson.signals.forEach((sig,k)=>{if(available(k)&&enabled[k])keysByBand[sig[2]].push(k);});
    for(const keys of keysByBand)for(const k of keys){
      if(k<probeStart||model.samples[0].values[k]!==undefined)continue;
      const probe=probes[k-probeStart];
      model.samples.forEach((s,n)=>{s.values[k]=probe.read(s,p,s.time??model.period*n/count);});
    }
    const shareVoltageScale=(isRectifier&&p.mode==='star')||id==='kmitocet';
    const sampleRange=keys=>{
      let min=Infinity,max=-Infinity;
      for(let n=start;n<=end;n++)for(const k of keys){
        const v=model.samples[n].values[k];
        if(v!==null){min=Math.min(min,v);max=Math.max(max,v);}
      }
      return [min,max];
    };
    const voltageRange=shareVoltageScale?sampleRange(keysByBand[0].concat(keysByBand[1])):null;
    const bands=keysByBand.map((_,band)=>band).filter(band=>keysByBand[band].length);
    const strip=conductionStrip(bands.length?0:chartBottom);
    const pitch=(chartBottom-strip.height)/Math.max(1,bands.length);
    const stripAfterSignals=(pulse||id==='pwm')&&bands[0]===0;
    const stripY=stripAfterSignals?pitch:0;
    markup+='<g transform="translate(0 '+stripY+')">'+strip.markup+'</g>';
    if(strip.height)cursorPath+='M0 '+stripY+'v'+strip.height;
    for(const [row,band] of bands.entries()){
      const keys=keysByBand[band],sharedVoltageBand=shareVoltageScale&&band<2;
      const legendSpace=isRectifier?legendHeight*Math.max(1,Math.ceil(keys.length/5)):legendHeight;
      const top=(stripAfterSignals&&row===0?0:strip.height)+legendSpace+row*pitch,height=pitch-legendSpace-8;
      cursorPath+='M0 '+top+'v'+height;
      let [min,max]=sharedVoltageBand?voltageRange:sampleRange(keys);
      if(pulse&&!hysteresis()&&band===0){
        min=0;max=1;
      }else if(bipolarSignals()&&band===0){
        min=-1;max=1;
      }else if(isRectifier||id==='pwm'){
        const [limitMin]=fixedLimits[sharedVoltageBand?1:band];
        if(Number.isFinite(max)){
          const peak=Math.max(Math.abs(min),Math.abs(max),.05);
          const step=10**Math.floor(Math.log10(peak/2));
          max=Math.ceil(1.05*peak/step)*step;
          min=limitMin<0?-max:0;
        }else [min,max]=fixedLimits[sharedVoltageBand?0:band];

      }else{
        if(!Number.isFinite(max)){min=0;max=1;}

        if(!centerZero&&keys.some(k=>lesson.signals[k][1]==='1')){min=Math.min(0,min);max=Math.max(1,max);}
      }
      const rangeKey=(pulse&&band===0?p.controlMode:'')+(comparingLinks()?'link':'output')+band;
      if(!autoScale&&ranges.has(rangeKey))[min,max]=ranges.get(rangeKey);
      else ranges.set(rangeKey,[min,max]);
      if(centerZero){max=Math.max(.05,Math.abs(min),Math.abs(max));min=-max;}
      const middle=(min+max)/2, radius=(max-min>1e-9?(max-min)*.5:Math.max(.05,Math.abs(middle)*.025))/gains[band];
      min=middle-radius;max=middle+radius;
      const y=v=>top+height-7-(height-14)*(v-min)/(max-min);
      markup+='<defs><clipPath id="bandClip'+band+'"><rect x="76" y="'+top+'" width="740" height="'+height+'"/></clipPath></defs>';
      markup+='<rect class="graticule" x="76" y="'+top+'" width="740" height="'+height+'" rx="4"/>';
      markup+='<foreignObject x="76" y="'+(top-legendSpace)+'" width="740" height="'+legendSpace+'"><div class="plotLegend'+(isRectifier&&keys.length>5?' wrappedLegend':'')+'">'+keys.map(k=>{
        const [,u,,kind]=lesson.signals[k],symbol=signalSymbol(k),name=kind?tex(symbol):channelName(k)||tex(symbol);
        return '<span><i style="border-top:2.25px '+(dashedSignal(k)?'dashed':'solid')+' '+signalColor(k)+'"></i>'+name+(unit(u)?' '+tex('['+u+']'):'')+'</span>';
      }).join('')+'</div></foreignObject>';
      for(let tick=0;tick<=gridDivisions;tick++){
        const x=76+740*tick/gridDivisions;
        markup+='<path class="grid" d="M'+x+' '+top+'v'+height+'"/>';
      }
      const digits=Math.min(8,Math.max(2,Math.ceil(-Math.log10(radius))+1));
      for(const val of [min,(max+min)/2,max])markup+='<path class="grid'+(val===0?' zero-line':'')+'" d="M76 '+y(val)+'h740"/>'+label(compact?-28:0,y(val)-(compact?14:11),decimal(val,digits),compact?100:70,axisHeight);
      const outputVoltage=isRectifier&&band===1?keys.find(k=>lesson.signals[k][0]==='u_d'):undefined;
      const orderedKeys=outputVoltage===undefined?keys:keys.filter(k=>k!==outputVoltage).concat(outputVoltage);
      const drawOrder=orderedKeys.filter(k=>!isDeviceCurrent(k)).concat(orderedKeys.filter(isDeviceCurrent));
      if(band===0&&(id==='pwm'||id==='jednofazovy'||(pulse&&!hysteresis()))&&drawOrder.includes(1)){
        drawOrder.splice(drawOrder.indexOf(1),1);
        drawOrder.unshift(1);
      }
      for(const k of drawOrder){
        const step=(id==='pwm'&&p.wave==='step'&&k===0)||(['pwm','jednofazovy'].includes(id)&&(k===2||k===3))||(pulse&&k===2&&p.mode==='buck')||
          (id==='jednofazovy'&&p.mode==='six'&&p.load==='r'&&k===4);
        const x=n=>(76+740*position(n)).toFixed(3);
        const value=n=>model.samples[n].values[k];
        let data='';
        if(lesson.signals[k][3]==='diode'){
          let previous=null;
          for(let n=start;n<=end;n++){
            const v=value(n);
            if(v!==null){
              const edge=previous!==null&&model.samples[n].state.some((phase,i)=>phase!==model.samples[n-1].state[i]);
              data+=edge?'H'+x(n)+'V'+y(v).toFixed(3):(previous===null?'M':'L')+x(n)+' '+y(v).toFixed(3);
            }
            previous=v;
          }
        }else if(step){
          data='M'+x(start)+' '+y(value(start)).toFixed(3);
          for(let n=start+1;n<=end;n++){
            if(value(n)!==value(n-1)){
              data+='H'+x(n)+'V'+y(value(n)).toFixed(3);
            }
          }
          data+='H'+x(end);
        }else{
          data='M'+x(start)+' '+y(value(start)).toFixed(3);
          // Preserve the endpoints and extrema in chronological order in every pixel column.
          const columns=Math.max(1,Math.round(svg.clientWidth*740/840*(window.devicePixelRatio||1)));
          for(let col=0;col<Math.min(columns,span);col++){
            const total=Math.min(columns,span);
            const first=start+1+Math.floor(col*span/total),last=start+Math.floor((col+1)*span/total);
            let low=first,high=first;
            for(let i=first+1;i<=last;i++){
              if(value(i)<value(low))low=i;
              if(value(i)>value(high))high=i;
            }
            for(const i of [...new Set([first,low,high,last])].sort((a,b)=>a-b))
              data+='L'+x(i)+' '+y(value(i)).toFixed(3);
          }
        }
        const glow=id==='pwm'&&lesson.signals[k][0]==='i';
        const device=/^i_\{(?:\\mathrm\s*)?([VD])(\d+)\}/.exec(signalSymbol(k));
        markup+='<path data-device-curve="'+(device?device[1]+device[2]:'')+'" class="trace'+(glow?' glow-trace':'')+'" color="'+signalColor(k)+'" clip-path="url(#bandClip'+band+')" stroke="'+signalColor(k)+'" '+(dashedSignal(k)?'stroke-dasharray="5 4" ':'')+'d="'+data+'"/>';
      }
      for(const k of drawOrder){
        markerMarkup+='<circle class="curve-marker" id="curveMarker'+k+'" clip-path="url(#bandClip'+band+')" r="5" fill="'+signalColor(k)+'"/>';
        curveMarkers.push({k,y});
      }
    }
    if(!strip.height&&!bands.length)markup+='<text x="446" y="'+(height/2)+'" text-anchor="middle" fill="#49626a">Vyberte průběhy v nabídce Kanály.</text>';
    const microseconds=width<.001;
    const tickLabelWidth=isRectifier?(compact?52:30):72;
    const skipLabels=compact&&isRectifier?Math.max(1,Math.ceil(ticks/(Math.max(1,Math.floor(740*physicalScale/30))))):1;
    for(let k=0;k<=ticks;k++){
      if(k!==ticks&&(k%skipLabels!==0||ticks-k<skipLabels))continue;
      const t=timeAt(start)+(timeAt(end)-timeAt(start))*k/ticks;
      markup+=label(76+740*k/ticks-tickLabelWidth/2,ticksY,
        decimal(isRectifier?angleDegrees(t):t*(microseconds?1e6:1000)),tickLabelWidth,axisHeight);
    }
    const xUnit=isRectifier?'\\omega t\\;[{}^\\circ]':microseconds?'t\\,/\\,\\mu\\mathrm{s}':'t\\,/\\,\\mathrm{ms}';

    svg.innerHTML=markup+label(709,height-24,xUnit,110,axisHeight)+'<path id="marker" class="marker" d="'+cursorPath+'"/>'+markerMarkup;
    const eventTime=p.stepMs/1000;
    if(eventTime>=timeAt(start)&&eventTime<=timeAt(end)){
      const stepX=76+740*(eventTime-timeAt(start))/(timeAt(end)-timeAt(start));
      svg.insertAdjacentHTML('beforeend','<path id="stepMarker" aria-label="Čas změny" fill="none" stroke="#ad387b" stroke-width="2.5" stroke-dasharray="8 5" pointer-events="none" transform="translate('+stepX+' 0)" d="'+cursorPath+'"/>');
      showStepMarker(adjustingStep);
    }
    for(const entry of curveMarkers)entry.dot=$('curveMarker'+entry.k);
    cursor();
  }
  function showDiodeTact([hi,lo]){
    if(hi<0){
      const voltage=p.load==='motor'?'u_d=u_i':'u_d=u_i=0';
      $('diodeTact').innerHTML=(controlled?'Tyristory nevedou':'Diody nevedou')+'<span class="diodeTactVoltage">'+tex(voltage)+'</span>';
      return;
    }
    const {upper,lower}=ConverterModel.diodeGroups[p.mode];
    const phase=['u_a','u_b','u_c'];
    const devices='V_'+upper[hi]+(lo>=0?',\\,V_'+lower[lo]:'');
    let voltage=p.mode==='single'?(hi===0?'u_a':'-u_a'):phase[hi]+(lo>=0?'-'+phase[lo]:'');
    $('diodeTact').innerHTML='Vedení '+tex(devices)+'<span class="diodeTactVoltage">'+tex('u_d='+voltage)+'</span>';
  }
  let diagramLayout='',liveReadings=[];
  function setupSwitching(){
    $('showSwitching').onchange=()=>{lastState='';cursor();};
    const panel=document.createElement('section');
    panel.id='switchDetail';panel.setAttribute('aria-label','Spínací povely a napětí větví');
    panel.innerHTML='<div class="fast-controls"><label>Nosná <select id="fastHz"><option value="1000">1 kHz</option><option selected value="2000">2 kHz</option><option value="4000">4 kHz</option></select></label><label>Rychlý kurzor <input id="fastUs" type="range" min="0" max="1000" step="1" value="125"></label><output id="fastTime"></output></div><svg id="fastPlot" viewBox="0 0 720 427" role="img" aria-label="Trojúhelníková nosná, reference a tři pulzní napětí"></svg><div id="fastState"></div>';
    $('plot').after(panel);
    for(const id of ['fastHz','fastUs'])$(id).oninput=cursor;
    ConverterDiagram.bindTimeCursor($('fastPlot'),()=>[86,686],()=>+$('fastUs').value/1000,fraction=>{
      if(animation)stop();
      $('fastUs').value=Math.round(fraction*1000);
      cursor();
    },null,stop);
  }
  function drawSwitching(sample,time){
    const hz=+$('fastHz').value,us=+$('fastUs').value;
    const d=ConverterModel.rectifierPwm(sample,time,hz,us),period=1e6/hz;
    p.fastGates=d.gates;
    p.fastSigns=sample.values.slice(2,5).map(i=>Math.abs(i)<1e-8?0:Math.sign(i));
    p.fastFeasible=d.feasible;
    const x=t=>86+.60*t, scale=Math.max(1.1,...d.references.map(r=>Math.abs(r)*1.1));
    const y=v=>94-62*v/scale, colors=['#8953a4','#087a69','#aa344b'];
    const path=(points,color,w=1.2)=>'<path d="'+points+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>';
    const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
    const dot=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+c+'" stroke="white"/>';
    const fmt=v=>v.toLocaleString('cs-CZ',{maximumFractionDigits:2});
    let svg=label(8,18,'Nosná a fázové reference [1]')+label(8,y(1)+4,'+1')+label(8,y(-1)+4,'−1');
    for(const level of [-1,0,1])svg+=path('M86 '+y(level)+'H686','#cedcd9',1);
    let triangle='M86 '+y(-1);
    for(let t=0;t<1000;t+=period)triangle+='L'+x(t+period/2)+' '+y(1)+'L'+x(t+period)+' '+y(-1);
    svg+=path(triangle,'#586976')+path('M'+x(us)+' 27V160','#617781',1);
    d.references.forEach((ref,k)=>{
      svg+=path('M86 '+y(ref)+'H686',colors[k])+dot(x(us),y(ref),colors[k]);
      const mid=199+46*k,high=mid-12,low=mid+12;
      svg+=label(8,mid+5,'u'+'abc'[k]+'O')+path('M86 '+mid+'H686','#d6e0df',1);
      let steps='M86 '+(ref>-1?high:low);
      if(ref>-1&&ref<1){
        for(let t=0;t<1000;t+=period){
          const up=t+(1+ref)*period/4,down=t+period-(1+ref)*period/4;
          steps+='H'+x(up)+'V'+low+'H'+x(down)+'V'+high;
        }
      }
      svg+=path(steps+'H686',colors[k])+path('M'+x(us)+' '+(mid-15)+'v30','#617781',1)+dot(x(us),d.gates[k]?high:low,colors[k]);
      const sign=p.fastSigns[k];
      for(const upper of [true,false]){
        const number=ConverterModel.switchNumber(k,upper,3);
        const row=312+ConverterDiagram.switchingRows.pitch*(number-1),transistor=upper?sign<0:sign>0;
        const color=transistor?'#087a69':'#b4650e';
        svg+=ConverterDiagram.switchingRows.label(34,row,sign?(transistor?'V':'D'):'V/D',number,color);
        if(!sign)continue;
        let intervals='';
        const edge=(1+Math.max(-1,Math.min(1,ref)))*period/4;
        for(let t=0;t<1000;t+=period){
          const runs=upper?[[t,t+edge],[t+period-edge,t+period]]:[[t+edge,t+period-edge]];
          for(const [a,b] of runs)if(b>a)intervals+=ConverterDiagram.switchingRows.interval(x(a),x(b),row);
        }
        svg+='<path d="'+intervals+'" fill="'+color+'"/>';
      }
    });
    svg+=path('M'+x(us)+' 302V402','#617781',1)+dot(x(us),y(d.carrier),'#586976')+label(86,422,'0')+label(570,422,'1 000 µs');
    $('fastPlot').innerHTML=svg;
    $('fastTime').textContent=us+' µs';
    const state=$('fastState');
    if(!state.firstChild){
      state.innerHTML='<b class="fast-warning">Požadavek mimo dosah můstku · omezené povely</b><strong></strong><table><thead><tr><th>Větev</th><th>Reference</th><th>Horní / dolní</th><th>Napětí k O</th><th>Ideální vedení¹</th></tr></thead><tbody>'+colors.map((color,k)=>'<tr><th style="color:'+color+'">'+'abc'[k]+'</th><td></td><td></td><td></td><td></td></tr>').join('')+'</tbody></table><small>¹Vodivý prvek je odvozen ze znaménka průměrovaného proudu.</small>';
    }
    state.firstChild.style.visibility=d.feasible?'hidden':'visible';
    state.querySelector('strong').textContent='Vzorek regulace '+fmt(time*1000)+' ms · nosná '+fmt(d.carrier);
    d.gates.forEach((g,k)=>{
      const sign=p.fastSigns[k],device=!sign?'bez proudu':(g?'horní ':'dolní ')+((g?sign<0:sign>0)?'tranzistor':'dioda');
      const cells=state.querySelector('tbody').rows[k].cells;
      [fmt(d.references[k]),g+' / '+(1-g),fmt(d.poles[k])+' V',device].forEach((value,j)=>{cells[j+1].textContent=value;});
    });
    return d;
  }
  function cursor(){
    if(!model)return;
    const pos=+$('cursor').value;
    if(pos<start||pos>end){plot();return;}
    const x=76+740*position(pos), {state:st,values}=model.samples[pos];
    const switching=regulated&&p.view==='power'&&$('showSwitching').checked;
    if(regulated){p.showSwitching=switching;$('showSwitching').disabled=p.view!=='power';}
    if(regulated)document.body.classList.toggle('rectifier-switching',switching);
    const detail=switching?drawSwitching(model.samples[pos],timeAt(pos)):null;
    if(controlled)p.gates=model.samples[pos].gates;
    const key=st.join(',')+(controlled?'|'+p.gates.join(','):'')+(detail?' PWM '+detail.gates.join('')+p.fastSigns.join(',')+detail.feasible:'');
    if(id==='pwm')$('readings').innerHTML=tex('\\langle u\\rangle_{T_s}='+decimal(values[7])+'\\,\\mathrm V');
    if(regulated){
      $('readings').innerHTML=tex('U_{dc}='+decimal(values[1])+'\\,\\mathrm V')+tex('i_d='+decimal(values[6])+'\\,\\mathrm A')+tex('i_q='+decimal(values[8])+'\\,\\mathrm A');
    }
    $('marker').setAttribute('transform','translate('+x+' 0)');
    for(const {k,y,dot} of curveMarkers){
      const value=values[k];
      dot.style.display=value===null?'none':'';
      if(value!==null){
        dot.setAttribute('cx',x);
        dot.setAttribute('cy',y(value));
      }
    }
    if(isRectifier)$('cursor').setAttribute('aria-valuetext',angleDegrees(timeAt(pos)).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' stupňů');
    if(key!==lastState){
      const diagram=$('diagram');
      diagram.innerHTML=ConverterDiagram.draw(id,st,p);lastState=key;
      liveReadings=Array.from(diagram.querySelectorAll('[data-value]'));
      if(isRectifier)showDiodeTact(st);
      const layout=p.view+'-'+p.mode;
      if(pulse){
        diagram.setAttribute('viewBox','-30 -6 568 380');
        diagram.setAttribute('preserveAspectRatio','xMidYMax meet');
      }else if(id==='pwm'){
        diagram.setAttribute('viewBox','-12 16 482 340');
      }else if(!regulated&&id!=='kmitocet'&&layout!==diagramLayout){
        // Include the node labels (SVG foreignObjects) in the drawing bounds.
        // Holding the frame across switching states keeps the circuit stationary.
        const bounds=[diagram.getBBox()];
        const loads=lesson.controls.find(control=>control.key==='load')?.items??[];
        if(loads.length>1){
          const current=diagram.innerHTML;
          for(const [load] of loads){
            if(load===p.load)continue;
            diagram.innerHTML=ConverterDiagram.draw(id,st,{...p,load});
            bounds.push(diagram.getBBox());
          }
          diagram.innerHTML=current;
          liveReadings=Array.from(diagram.querySelectorAll('[data-value]'));
        }
        const padding=22;
        const left=Math.min(...bounds.map(box=>box.x))-padding, top=Math.min(...bounds.map(box=>box.y))-padding;
        const right=Math.max(...bounds.map(box=>box.x+box.width))+padding, bottom=Math.max(...bounds.map(box=>box.y+box.height))+padding;
        if(right>left&&bottom>top){
          diagram.setAttribute('viewBox',[left,top,right-left,bottom-top].join(' '));
          diagramLayout=layout;
        }
      }
    }
    if(hysteresis()){
      const sample=model.samples[pos];
      const error=sample.target-sample.feedback;
      // The icon has no numbered axis. Compress the tails beyond the two
      // switching thresholds so the loop stays stationary during startup.
      const ratio=error/(p.band/2), magnitude=Math.abs(ratio);
      const offset=magnitude<=1?22*magnitude:22*(2-1/magnitude);
      $('hystDot').setAttribute('cx',340+Math.sign(error)*offset);
      $('hystDot').setAttribute('cy',st[0]?118:150);
    }
    for(const node of liveReadings){
      const key=node.dataset.value;
      const value=key==='vd'||key==='vq'?model.samples[pos][key]:key==='freq'?p.freq:key==='amplitude'?values[1]*ConverterModel.driveVoltageRatio(p.mode,p.freq,p)/2:values[Number(key)];
      node.textContent=value.toLocaleString('cs-CZ',{minimumFractionDigits:1,maximumFractionDigits:1})+' '+node.dataset.unit;
    }
    if(comparingLinks())for(const tip of $('diagram').querySelectorAll('[data-cap-flow]')){
      const filtered=tip.dataset.capFlow==='2',u=values[filtered?2:1];
      const inputCurrent=filtered?values[7]:Math.max(0,(values[0]-u)/ConverterModel.linkSourceResistance);
      const capacitorCurrent=inputCurrent-u/p.linkR;
      tip.setAttribute('transform',capacitorCurrent<0?'rotate(180)':'rotate(0)');
      tip.style.opacity=Math.abs(capacitorCurrent)<.01?'0':'1';
    }
    if(regulated&&p.view!=='control')for(const tip of $('diagram').querySelectorAll('[data-current-arrow]')){
      const i=values[Number(tip.dataset.currentArrow)];tip.setAttribute('transform',i<0?'rotate(180)':'rotate(0)');tip.style.opacity=Math.abs(i)<.02?'0':'1';
    }
    if(regulated&&p.view==='control'){
      const unitsPerAmp=4;
      const x=138+values[2]*unitsPerAmp,y=458-(values[3]-values[4])/Math.sqrt(3)*unitsPerAmp;
      const vector=$('diagram').querySelector('[data-vector]'),tip=$('diagram').querySelector('[data-vector-tip]');
      vector.setAttribute('x2',x);vector.setAttribute('y2',y);tip.setAttribute('cx',x);tip.setAttribute('cy',y);
    }
  }
  function stop(){cancelAnimationFrame(animation);animation=0;$('play').textContent='Spustit';}
  $('cursor').oninput=()=>{if(animation)stop();cursor();};
  if(timebase){
    timebase.oninput=()=>{manualTimebase=true;preservedWidth=null;plot();};
    ConverterDiagram.bindWheelTimebase($('plot'),timebase,()=>[76,816],fraction=>{
      if(animation)stop();
      $('cursor').value=indexAt(timeAt(start)+fraction*(timeAt(end)-timeAt(start)));
    });
  }
  else if(!isRectifier)$('zoom').onchange=()=>{manualTimebase=true;plot();};
  ConverterDiagram.bindTimeCursor($('plot'),()=>[76,816],()=>model?position(+$('cursor').value):NaN,fraction=>{
    if(animation)stop();
    const time=timeAt(start)+fraction*(timeAt(end)-timeAt(start));
    $('cursor').value=fraction===1?end:indexAt(time);
    cursor();
  },()=>{
    const left=timeWindowStart,width=scopeWidth(),selected=timeAt(+$('cursor').value);
    return delta=>{
      if(width>=model.period)return;
      const next=Math.max(0,Math.min(model.period-width,left-delta*width));
      timeWindowStart=next;
      if(!timebase)restoreWindowStart=next;
      $('cursor').value=indexAt(Math.max(next,Math.min(next+width,selected)));
      plot();
    };
  },stop);
  function slowdown(){
    const v=Number($('slow').value);
    if(id!=='pwm'||v<=10)return v;
    return v<=19?(v-9)*10:(v-18)*100;
  }
  if(id==='pwm'){
    const updateSlowdown=()=>{
      const text=slowdown().toLocaleString('cs-CZ')+'×';
      $('slowFactor').textContent=text;
      $('slow').setAttribute('aria-valuetext',text);
    };
    $('slow').oninput=updateSlowdown;
    updateSlowdown();
  }
  $('play').onclick=()=>{
    if(animation){stop();return;}
    let prev=performance.now(),time=timeAt(+$('cursor').value);
    function frame(now){
      const duration=timebase?timeWindowWidth:model.period;
      time=(time+Math.min(100,now-prev)*duration*.55/(2400*slowdown()))%model.period;
      prev=now;
      $('cursor').value=indexAt(time);cursor();animation=requestAnimationFrame(frame);
    }
    $('play').textContent='Pozastavit';animation=requestAnimationFrame(frame);
  };
  $('story').insertAdjacentHTML('beforeend','<p>Kliknutím do grafu nastavíte časový kurzor. Tažením svislé čárkované čáry měníte okamžik odečtu. Tažením pozadí posunete přiblížený časový výřez.</p>');
  if(timebase)$('story').insertAdjacentHTML('beforeend','<p>Posuňte časový kurzor na spínací hranu a táhlem Časová základna ji přibližte. Kolečkem nad grafem přiblížíte nebo oddálíte průběh kolem času pod ukazatelem. Odečet udává čas na jeden dílek vodorovné mřížky. Levá krajní poloha ukáže celý záznam.</p>');
  $('guide').onclick=()=>{

    const loadTheory={
      r:'U odporové zátěže má proud stejný průběh jako napětí na zátěži. '+tex('i=u/R')+'.',
      rl:'U zátěže s odporem a indukčností se část energie akumuluje v indukčnosti. Po změně napětí může proud dále téci původním směrem. '+tex("L\\,\\frac{\\mathrm di}{\\mathrm dt}=u-Ri")+'.',
      motor:'V sériové zátěži nastavujete '+tex('u_i')+' jako indukované napětí. Napětí na svorkách zátěže je součtem indukovaného napětí, úbytku napětí na odporu a napětí na indukčnosti. '+tex('u=Ri+L\\,\\mathrm di/\\mathrm dt+u_i')+'.'
    };
    if(!regulated)$('loadTheory').innerHTML=pulse&&p.mode==='boost'?'Výstupní zdroj udržuje nastavené napětí. Při kladném středním napětí na ideální tlumivce roste proud každou periodu a ustálený proud nevznikne.':id==='kmitocet'&&!comparingLinks()?loadTheory[p.load]:comparingLinks()?'Šipka u kondenzátoru sleduje jeho okamžitý proud. Při nabíjení míří od horního vodiče dolů, při vybíjení nahoru.':loadTheory[p.load]+(!lesson.source?'':controlled?' <small>(Kůs, kap. 4.3.4–4.4.)</small>':isRectifier?' <small>(Kůs, kap. 4.2.1.)</small>':' <small>(Kůs, kap. 4.1 a 6.2–6.3.1.)</small>');
    $('story').closest('dialog').showModal();
  };
  update();
  const sizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>plot()):null;
  sizeObserver?.observe($('plot'));
  const headerObserver=typeof ResizeObserver==='function'?new ResizeObserver(fitSettings):null;
  headerObserver?.observe(header);
  document.fonts?.ready.then(fitSettings);
  window.HiFyzikoFusionDispose=()=>{stop();sizeObserver?.disconnect();headerObserver?.disconnect();};
})();
