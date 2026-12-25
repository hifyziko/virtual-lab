(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const id = document.body.dataset.lesson, lesson = ConverterLessons[id];
  const p = {supply:'drive',frequencyStep:false,periods:2}, colors = ['#2455a4','#b4650e','#8953a4','#087a69','#aa344b','#387745'];
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const decimal = (v,digits=2) => (Math.abs(v)<.5*10**(-digits)?0:v).toLocaleString('cs-CZ',{maximumFractionDigits:digits,useGrouping:false}).replace(',','{,}');
  const unit = s => s==='1'?'':s;
  const controlled=id==='tyristory',isRectifier=id==='diody'||controlled;
  let showSwitchingStrip=true;
  let plottedCompact;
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
  let enabled = lesson.signals.map((signal,k)=>signal[3]!=='component'&&signal[3]!=='diode');
  if(pulse){enabled[4]=false;enabled[5]=false;}
  if(pulse)enabled[lesson.signals.findIndex(sig=>sig[0]==='I_{\\max}')]=true;
  if(id==='jednofazovy')enabled[lesson.signals.findIndex(sig=>sig[0]==='-u_r^*')]=true;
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
  let spectrum=null;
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
  $('diagram').setAttribute('viewBox','0 0 510 370');
  $('diagram').insertAdjacentHTML('beforebegin','<div class="key" id="key"><i></i>Proudová cesta <i></i>Vodivá dioda</div>');
  if(controlled)$('key').innerHTML='<i></i>Proudová cesta <span style="color:#1266a0">━</span> Řídicí impulz';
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
  $('story').insertAdjacentHTML('beforeend','<p>Ve spínacím diagramu posuňte kurzor na začátek silné čáry a sledujte ve schématu, který prvek přebírá proud. Čára trvá po dobu vedení prvku. U dvojice tranzistoru a zpětné diody porovnejte barvu čáry s označením V a D.</p>');
  if(id==='diody')$('story').insertAdjacentHTML('beforeend','<p>V nabídce Kanály zaškrtněte napětí a proudy diod jednotlivě. Každý vybraný průběh má v grafu vlastní značku a jednotku. Při otevření vidíte napětí zdroje, výstupní napětí a proud zátěže. Volba diody zvýrazňuje součástku ve schématu. Šipky napětí zůstávají u všech diod při libovolném výběru kanálů. Napěťová šipka u diody míří od anody ke katodě. Posuňte kurzor přes začátek vedení a porovnejte napětí a proud této diody.</p>');
  if(controlled)$('story').insertAdjacentHTML('beforeend','<p>V trojfázovém můstku zvolte odporovou zátěž a úhel 165°. Posuňte kurzor na řídicí impulz: přívod hradla zmodrá. Pokud má dvojice tyristorů v tomto okamžiku závěrné napětí, proud nevznikne a řádky spínacího diagramu zůstanou prázdné. Přepněte na jednofázový můstek. Při stejném úhlu ještě uvidíte krátký proudový pulz před koncem každé půlvlny.</p>');
  const recordings={
    pwm:'3f napěťový střídač – Teorie (KEV FEL ZČU), závěrečný snímek PWM.',
  };
  const recording=lesson.recording||recordings[id];
  if(id==='jednofazovy')$('story').insertAdjacentHTML('beforeend',
    '<p>Při obdélníkovém řízení nastavte nejnižší frekvenci '+tex('1\\,\\mathrm{Hz}')+
    '. Můstek přepíná polaritu po půlperiodě, tedy po '+tex('0{,}5\\,\\mathrm{s}')+
    '. Vraťte se na '+tex('50\\,\\mathrm{Hz}')+' a porovnejte čas mezi přepnutími. Klesne na '+
    tex('10\\,\\mathrm{ms}')+', protože perioda je převrácená hodnota frekvence. U PWM můžete nastavit i '+
    tex('0\\,\\mathrm{Hz}')+'. Pak se zastaví fáze řídicí sinusovky.</p>');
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
        update();
      };
      el.oninput=['mode','wave','controlMode'].includes(c.key)?()=>ConverterDiagram.changeMode(applyControl):applyControl;
      if(id==='jednofazovy'&&c.key==='mode'){
        let pending=false;
        el.oninput=()=>{
          pending=true;
          ConverterDiagram.changeMode(()=>{pending=false;applyControl();});
        };
        el.onchange=()=>{if(!pending&&el.value!==bridgeMode())applyControl();};
        // History navigation can restore form values without an input event.
        window.addEventListener('pageshow',()=>setTimeout(()=>{
          if(el.value===bridgeMode()&&$('refHz').valueAsNumber===p.refHz&&
            $('afterHz').valueAsNumber===p.afterHz)return;
          p.refHz=$('refHz').valueAsNumber;
          p.afterHz=$('afterHz').valueAsNumber;
          applyControl();
        },0));
      }else if(id==='jednofazovy'&&['refHz','afterHz'].includes(c.key)){
        el.onchange=()=>{
          if(el.valueAsNumber!==p[c.key])applyControl();
        };
      }
    }
    const isLoad=(id==='tyristory'&&c.key==='angle')||['load','resistance','inductance','emf','lag','phi','inputVoltage','outputVoltage'].includes(c.key);
    if(['mode','wave'].includes(c.key)){
      group.dataset.headerControl='';
      $('guide').before(group);
    }
    else (isLoad?$('loadSetup'):$('settings')).append(group);
  }
  for(const [before,after] of [['level','levelAfter'],['duty','dutyAfter'],['setpoint','setpointAfter'],['refHz','afterHz'],['depth','afterDepth']]){
    if(!$(after))continue;
    const beforeLabel=$(before).previousElementSibling, afterLabel=$(after).previousElementSibling;
    const sharedLabel=afterLabel.textContent.replace(' (po)',' (před)');
    beforeLabel.dataset.pairLabel=afterLabel.dataset.pairLabel=sharedLabel;
  }
  $('settings').dataset.headerControl='';
  const settings=$('settings'),topControls=[...settings.children],header=$('guide').parentElement;
  const title=header.querySelector('h1'),measure=document.createElement('canvas').getContext('2d');
  let lifted=null;
  function fitSettings(){
    if(isRectifier||settings.parentElement===header||['pwm','pulzni','jednofazovy','stridavy'].includes(id))return;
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
    if(isRectifier&&k<3||symbol==='u_s'||symbol==='U_1'||symbol==='U_d'||id==='jednofazovy'&&symbol==='i_d')return 'Napájení';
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
  const available=k=>k>=probeStart?probes[k-probeStart].available(p):lesson.signals[k][3]==='average'?['half','bridge'].includes(p.mode):(!lesson.signals[k][3]||lesson.signals[k][3]==='diode'||(p.load==='motor'&&!(pulse&&p.mode==='boost')))&&!(isRectifier&&p.mode==='single'&&(k===1||k===2))&&
    !(id==='jednofazovy'&&p.mode==='six'&&k<2)&&!((id==='pwm'||id==='jednofazovy'&&p.mode!=='six')&&k===2);
  if(['pulzni','pwm','jednofazovy'].includes(id)){
    const label=document.createElement('label'), select=document.createElement('select');
    label.textContent='Délka záznamu ';
    select.id='recordLength';
    const base=40;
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
  // A stationary reference has no period; use a finite viewing window.
  const referenceWindow = hz => 1/(hz||50);
  function initializeStepTime(initialMs){
    const input=$('stepMs');
    p.stepMs=Math.ceil(initialMs);
    Object.assign(input,{min:0,max:Math.max(p.stepMs+40,40*(p.recordFactor??1)),value:p.stepMs});
    stepTimeInitialized=true;
  }
  function bridgeMode(){
    return p.mode+(p.frequencyStep?'Step':'');
  }
  function update(){
    settings.classList.toggle('paired-settings',pulse||(id==='pwm'&&p.wave==='step')||(id==='jednofazovy'&&p.frequencyStep));
    if(id==='jednofazovy'){
      const input=$('refHz'),square=p.mode==='six';
      const min=square?String(ConverterModel.squareFrequency(0)):'0';
      if(input.min!==min){
        input.min=min;
        input.list.options[0].value=min;
      }
      if(square)p.refHz=ConverterModel.squareFrequency(p.refHz);
      if(input.valueAsNumber!==p.refHz)input.value=p.refHz;
      if(p.frequencyStep&&!stepTimeInitialized){
        const settleMs=p.load==='r'?0:5*p.inductance/p.resistance;
        initializeStepTime(Math.max(settleMs,1000*referenceWindow(p.refHz)));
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
      const emfName='Indukované napětí';
      const emfLabel=$('emf').previousElementSibling;
      emfLabel.innerHTML='Napětí '+tex('U_i');
      emfLabel.title=emfName;
      $('emf').setAttribute('aria-label',emfName);
      const limit=id==='tyristory'&&p.mode==='three'?600:400;
      $('emf').min=-limit;$('emf').max=limit;
      p.emf=Math.max(Number($('emf').min),Math.min(limit,Math.round(p.emf/Number($('emf').step))*Number($('emf').step)));
      $('emf').value=p.emf;
    }
    for(const c of lesson.controls.filter(c=>!c.items)){
      if(id==='pwm'&&['depth','level','levelAfter'].includes(c.key)){
        const visible=c.key==='depth'?['sine','triangle'].includes(p.wave):
          p.wave==='step';
        $(c.key).parentElement.hidden=!visible;
      }
      const inactive=(c.key==='duty'&&id==='pwm'&&p.mode!=='fixed')||
        (c.key==='depth'&&['fixed','six'].includes(p.mode))||(c.key==='carrier'&&p.mode==='six')||
        (c.key==='resistance'&&p.load==='l')||(c.key==='inductance'&&p.load==='r'&&!(pulse&&p.mode==='boost'))||(c.key==='emf'&&p.load!=='motor')||
        (c.key==='lag'&&(p.load!=='motor'||(id==='pwm'&&p.mode==='fixed')));
      if(id==='stridavy'&&c.key==='resistance')$(c.key).parentElement.hidden=p.load==='l';
      $(c.key).disabled=inactive;
      const range=$(c.key), controls=range.parentElement.parentElement;
      if(controls.id==='loadSetup'||controls.id==='settings'&&$('stepMs')){
        range.style.setProperty('--fill',100*(range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min))+'%');
      }
      $(c.key+'Out').innerHTML=tex(decimal(p[c.key])+'\\,'+c.unit);
    }
    channelLabels.forEach((el,k)=>{
      el.firstChild.disabled=!available(k);
      if(k>=probeStart||isRectifier||['pwm','jednofazovy'].includes(id)||lesson.signals[k][3]==='average')el.hidden=el.firstChild.disabled;
    });
    groupChannels();
    const showStep=pulse||(id==='pwm'&&p.wave==='step')||(id==='jednofazovy'&&p.frequencyStep);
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
      const windowMs=1000*referenceWindow(p.frequencyStep?p.afterHz:p.refHz);
      const firstSteady=(p.frequencyStep?p.stepMs:0)+settledMs;
      const factor=Math.max(visibleFactor,p.recordFactor,Math.ceil((firstSteady+windowMs)/40));
      model=ConverterModel.simulate(id,{...p,recordFactor:factor,startup:true});
      model.initialEnd=(firstSteady+windowMs)/1000;
      model.initialWidth=windowMs/1000;
    }else if(id==='pwm'&&p.wave==='step'){
      const settleMs=p.load==='r'?0:5*p.inductance/p.resistance;
      model=ConverterModel.simulate(id,{...p,startup:true,recordFactor:Math.max(visibleFactor,p.recordFactor??1,Math.ceil((p.stepMs+settleMs+20)/40))});
    }else model=ConverterModel.simulate(id,pulse?{...p,recordFactor:Math.max(visibleFactor,p.recordFactor??1,Math.ceil((p.stepMs+40)/40))}:isRectifier?{...p,selectedDiode:1}:id==='pwm'?{...p,recordFactor:Math.max(visibleFactor,p.recordFactor??1)}:p);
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
        const cycle=id==='jednofazovy'?referenceWindow(p.afterHz||p.refHz):1/p.carrier;
        const tau=p.load==='r'||(pulse&&p.mode==='boost')?0:p.inductance/(1000*p.resistance);
        const after=Math.max((id==='jednofazovy'?1:4)*cycle,3*tau);
        const before=Math.min(event,id==='jednofazovy'?referenceWindow(p.refHz):after/2);
        const width=Math.min(model.period,before+after);
        const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
        timebase.value=1000*Math.log(Math.max(minimum,width)/model.period)/Math.log(minimum/model.period);
        timeWindowWidth=scopeWidth();
        timeWindowStart=Math.max(0,Math.min(event-before,model.period-timeWindowWidth));
      }
      $('cursor').value=indexAt(event);
    }else if(model.initialEnd && timebase){
      const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
      timebase.value=1000*Math.log(model.initialWidth/model.period)/Math.log(minimum/model.period);
      // The integer slider position is only an approximation of one cycle.
      // Keep the intended width until the student adjusts the time base.
      preservedWidth=model.initialWidth;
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
        ['\\hat U_s',24];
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
    if(!showSwitchingStrip)return {height:0,markup:''};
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
  function lastCycle(){
    const frequency=p.frequencyStep?p.afterHz:p.refHz;
    if(!frequency)return;
    stop();
    const minimum=Math.min(model.period,Math.max(model.period*16/count,.25/(p.carrier||500)));
    manualTimebase=true;
    timeWindowWidth=preservedWidth=Math.min(model.period,1/frequency);
    timeWindowStart=model.period-timeWindowWidth;
    timebase.value=1000*Math.log(timeWindowWidth/model.period)/Math.log(minimum/model.period);
    $('cursor').value=indexAt(timeWindowStart+timeWindowWidth/2);
    plot();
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
    const fft=spectrum?.active?spectrum:null;
    const channel=fft?.channel();
    lesson.signals.forEach((sig,k)=>{if(available(k)&&(fft?k===channel:enabled[k]))keysByBand[sig[2]].push(k);});
    for(const keys of keysByBand)for(const k of keys){
      if(k<probeStart||model.samples[0].values[k]!==undefined)continue;
      const probe=probes[k-probeStart];
      model.samples.forEach((s,n)=>{s.values[k]=probe.read(s,p,s.time??model.period*n/count);});
    }
    fft?.measure(model,start,end);
    const shareVoltageScale=(isRectifier&&p.mode==='star');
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
    const strip=fft?{height:0,markup:''}:conductionStrip(bands.length?0:chartBottom);
    const pitch=(chartBottom-strip.height)/Math.max(1,bands.length);
    // ResizeObserver retries when each band has room below its legend.
    if(bands.some(b=>pitch<=8+legendHeight*(isRectifier?Math.ceil(keysByBand[b].length/5):1)))return;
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
      if(fft){
        const [low,high]=fft.extrema();
        min=Math.min(min,low);max=Math.max(max,high);
      }
      const rangeKey=fft?'fft'+channel:(pulse&&band===0?p.controlMode:'')+'output'+band;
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
      }).join('')+(fft?fft.legend():'')+'</div></foreignObject>';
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
      if(fft)drawOrder.push('fft');
      for(const k of drawOrder){
        const step=(id==='pwm'&&p.wave==='step'&&k===0)||(['pwm','jednofazovy'].includes(id)&&(k===2||k===3))||(pulse&&k===2&&p.mode==='buck')||
          (id==='jednofazovy'&&p.mode==='six'&&p.load==='r'&&k===4);
        const x=n=>(76+740*position(n)).toFixed(3);
        const value=k==='fft'?n=>fft.valueAt(n-start):n=>model.samples[n].values[k];
        let data='';
        if(lesson.signals[k]?.[3]==='diode'){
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
          data=ConverterDiagram.sampledCurve(svg,start,end,x,y,value);
        }
        if(k==='fft'){
          markup+='<path id="fftWave" class="trace" clip-path="url(#bandClip'+band+')" stroke="'+fft.color+'" d="'+data+'"/>';
          continue;
        }
        const glow=id==='pwm'&&lesson.signals[k][0]==='i';
        const device=/^i_\{(?:\\mathrm\s*)?([VD])(\d+)\}/.exec(signalSymbol(k));
        markup+='<path data-device-curve="'+(device?device[1]+device[2]:'')+'" class="trace'+(glow?' glow-trace':'')+'" color="'+signalColor(k)+'" clip-path="url(#bandClip'+band+')" stroke="'+signalColor(k)+'" '+(dashedSignal(k)?'stroke-dasharray="5 4" ':'')+'d="'+data+'"/>';
      }
      for(const k of drawOrder){
        markerMarkup+='<circle class="curve-marker" id="curveMarker'+k+'" clip-path="url(#bandClip'+band+')" r="5" fill="'+(k==='fft'?fft.color:signalColor(k))+'"/>';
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
    plottedCompact=compact;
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
  let diagramLayout='';
  function cursor(){
    if(!model)return;
    const pos=+$('cursor').value;
    if(pos<start||pos>end){plot();return;}
    const x=76+740*position(pos), {state:st,values}=model.samples[pos];
    if(controlled)p.gates=model.samples[pos].gates;
    const key=st.join(',')+(controlled?'|'+p.gates.join(','):'');
    if(id==='pwm')$('readings').innerHTML=tex('\\langle u\\rangle_{T_s}='+decimal(values[7])+'\\,\\mathrm V');
    $('marker').setAttribute('transform','translate('+x+' 0)');
    for(const {k,y,dot} of curveMarkers){
      const value=k==='fft'?spectrum.valueAt(pos-start):values[k];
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
      if(isRectifier)showDiodeTact(st);
      const layout=String(p.mode);
      if(pulse){
        diagram.setAttribute('viewBox','-30 -6 568 380');
        diagram.setAttribute('preserveAspectRatio','xMidYMax meet');
      }else if(id==='pwm'){
        diagram.setAttribute('viewBox','-12 16 482 340');
      }else if(layout!==diagramLayout){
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
    $('loadTheory').innerHTML=pulse&&p.mode==='boost'?'Výstupní zdroj udržuje nastavené napětí. Při kladném středním napětí na ideální tlumivce roste proud každou periodu a ustálený proud nevznikne.':loadTheory[p.load]+(!lesson.source?'':controlled?' <small>(Kůs, kap. 4.3.4–4.4.)</small>':isRectifier?' <small>(Kůs, kap. 4.2.1.)</small>':' <small>(Kůs, kap. 4.1 a 6.2–6.3.1.)</small>');
    const dialog=$('story').closest('dialog');
    if(spectrum){
      // Keep the experiment in use at the top even on a short phone screen.
      if(spectrum.active)$('story').prepend($('fftGuide'));
      else $('loadTheory').before($('fftGuide'));
    }
    dialog.showModal();
    if(spectrum)dialog.scrollTop=0;
  };
  if(id==='jednofazovy')spectrum=ConverterSpectrum.mount({
    $,tex,decimal,p,signals:lesson.signals,probes,available,signalColor,plot,lastCycle
  });
  // A new same-origin frame can be populated after the host has chosen
  // its viewport mode. Use the existing host decision on the first plot.
  if(window.frameElement && window.parent.document.documentElement.hasAttribute('data-compact-lesson')){
    document.documentElement.setAttribute('data-compact-lesson','');
  }
  update();
  const sizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>plot()):null;
  sizeObserver?.observe($('plot'));
  // The host can select compact mode after the initial plot without resizing
  // the SVG. Each converter keeps its own time base and scale in plot().
  const compactObserver=typeof MutationObserver==='function'
    ?new MutationObserver(()=>{
      const compact=document.documentElement.hasAttribute('data-compact-lesson');
      if(compact!==plottedCompact)plot();
    }):null;
  compactObserver?.observe(document.documentElement,{attributes:true,attributeFilter:['data-compact-lesson']});
  const headerObserver=typeof ResizeObserver==='function'?new ResizeObserver(fitSettings):null;
  headerObserver?.observe(header);
  document.fonts?.ready.then(fitSettings);
  window.HiFyzikoFusionDispose=()=>{stop();sizeObserver?.disconnect();compactObserver?.disconnect();headerObserver?.disconnect();};
})();
