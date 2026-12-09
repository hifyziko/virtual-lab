(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const id = document.body.dataset.lesson, lesson = ConverterLessons[id];
  const p = {supply:'drive',periods:['aktivni','kmitocet'].includes(id)?1:2}, colors = ['#2455a4','#b4650e','#8953a4','#087a69','#aa344b','#387745'];
  if(id==='aktivni'||id==='kmitocet')colors.push('#283a58','#9b4840','#376778');
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const decimal = (v,digits=2) => (Math.abs(v)<.5*10**(-digits)?0:v).toLocaleString('cs-CZ',{maximumFractionDigits:digits,useGrouping:false}).replace(',','{,}');
  const unit = s => s==='1'?'':s;
  const isDiode=id==='diody';
  const regulated=id==='aktivni';
  const fixedLimits=lesson.axisLimits||({
    tyristory:[[-350,350],[-450,450],[-200,200]],
    jednofazovy:[[-1,1],[-450,450],[-160,160]],stridavy:[[-350,350],[-450,450],[-160,160]],
    kmitocet:[[-500,500],[-500,500],[-160,160]],aktivni:[[640,800],[-15,15],[-15,15]]
  })[id];
  let enabled = lesson.signals.map((signal,k)=>signal[3]!=='diode'&&(id!=='kmitocet'||[2,8].includes(k)));
  const outputSignals=lesson.signals;
  const outputEnabled=enabled;
  const linkSignals=outputSignals.map((signal,k)=>({
    0:['u_{\\mathrm{usm}}',signal[1],0],1:['u_{C}',signal[1],1],2:['u_{C,LC}',signal[1],1],
    5:['i_{L}',signal[1],2],7:['i_{L,LC}',signal[1],2]
  }[k]||signal));
  const linkEnabled=linkSignals.map((_,k)=>[0,1,2,5,7].includes(k));
  const comparingLinks=()=>id==='kmitocet'&&p.view==='flow';
  const signalColor=k=>({emf:'#a15b18',comparison:'#526c82',bridgeVoltage:'#b4650e'}[lesson.signals[k][3]]||colors[k%colors.length]);
  const signalSymbol=k=>{
    const [symbol,,,kind]=lesson.signals[k];
    if(kind!=='diode'||!p.selectedDiode)return symbol;
    return symbol[0]+'_{\\mathrm D'+p.selectedDiode+'}';
  };
  const channelName=k=>{
    const [symbol,, ,kind]=lesson.signals[k];
    if(kind==='emf')return 'Indukované napětí '+tex(symbol);
    if(kind==='comparison')return 'Proud při '+tex('u_i=0');
    return ['pwm','jednofazovy'].includes(id)?['Řídicí signál','Nosný signál','Spínací povel'][k]:'';
  };
  let model, start=0, end=2400, animation=0, lastState='';
  let count=2400;
  let curveMarkers=[];
  let autoScale=false, pulseFixedLimits;
  const bandCount=3;
  const gains=Array(bandCount).fill(1);
  $('closeChannels').onclick=()=>{$('channelMenu').open=false;};
  if(!$('scopeZero'))$('channelMenu').insertAdjacentHTML('afterend',"<select id=\"scopeZero\" aria-label=\"Poloha nuly\"><option value=\"default\">Nula podle grafu</option><option value=\"center\">Nula uprostřed</option></select><div class=\"scopeScale\" role=\"group\" aria-label=\"Svislé měřítko\"><button type=\"button\" id=\"scopeFixed\" aria-pressed=\"true\">Pevné</button><button type=\"button\" id=\"scopeScale\" aria-pressed=\"false\">Přizpůsobené</button></div>");
  $('scopeZero').onchange=plot;
  function setScopeScale(adaptive){
    autoScale=adaptive;
    $('scopeFixed').setAttribute('aria-pressed',String(!adaptive));
    $('scopeScale').setAttribute('aria-pressed',String(adaptive));
    if(model)plot();
  }
  $('scopeFixed').onclick=()=>setScopeScale(false);
  $('scopeScale').onclick=()=>setScopeScale(true);
  setScopeScale(!isDiode&&!['pwm','pulzni'].includes(id));
  $('circuitTitle').textContent=lesson.title;
  $('diagram').setAttribute('viewBox',id==='kmitocet'?'-10 0 765 445':id==='aktivni'?'-12 -12 883 534':'0 0 510 370');
  $('diagram').insertAdjacentHTML('beforebegin','<div class="key" id="key"><i></i>Proudová cesta <i></i>Vodivá dioda</div>');
  $('viewLabel').hidden=!['pwm','jednofazovy','pulzni'].includes(id);
  if(regulated){$('cursor').value=408;$('key').remove();$('loadSetup').remove();$('viewLabel').hidden=false;
    $('bridgeView').replaceChildren(new Option('Silové zapojení','power'),new Option('Regulace d a q','control'));setupSwitching();p.view='power';}
  if(id==='kmitocet'){
    $('viewLabel').hidden=false;
    $('bridgeView').replaceChildren(new Option('Meziobvody','flow'),new Option('Skalární řízení','scalar'),new Option('Tok výkonu a U/f','overview'));
    p.view='flow';
    $('key').hidden=true;
  }
  $('bridgeView').onchange=()=>{
    p.view=$('bridgeView').value;
    if(id==='kmitocet'){update();return;}
    if(regulated){lastState='';cursor();return;}
    $('key').classList.toggle('commands',p.view==='commands');
    $('key').innerHTML=p.view==='commands'?'<i></i>Povel zapnout <i></i>Povel vypnout':'<i></i>Proudová cesta <i></i>Vodivá dioda';
    lastState='';cursor();
  };
  $('diagram').setAttribute('aria-label',lesson.title);
  $('story').innerHTML='<h3>Základní teorie</h3><p>'+lesson.theory+'</p>'+
    (isDiode?'<p>'+lesson.interpretation+'</p><p>Při vedení ideálních diod platí</p>':'<p>'+tex(lesson.formula)+'</p><p>'+lesson.meaning+'</p>')+
    '<p>'+tex(lesson.derivation)+'</p>'+
    (isDiode?'<p>'+lesson.meaning+'</p><p>'+tex(lesson.formula)+'</p><p>'+tex('T')+' je perioda vstupu. '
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
  const recordings={
    pwm:'3f napěťový střídač – Teorie (KEV FEL ZČU), závěrečný snímek PWM.',
  };
  if(regulated)$('story').insertAdjacentHTML('beforeend','<h3>Laboratorní měření KEV</h3><p>Po zvýšení žádaného napětí přechodně vzroste obálka síťových proudů. <a href="https://www.youtube.com/watch?v=R8O4yQL7RK4&amp;t=1040s" target="_blank" rel="noopener noreferrer">Laboratorní měření KEV ve videu (17:20)</a></p>');
  const recording=lesson.recording||recordings[id];
  if(regulated)$('story').insertAdjacentHTML('beforeend','<p>Šipky v silovém schématu sledují znaménka vypočtených fázových proudů v čase kurzoru. V regulačním schématu ukazuje vektor okamžitý proud v souřadnicích '+tex('\\alpha,\\beta')+'. Napětí na vstupech transformace jsou průměrné požadované složky napětí můstku. Model je počítá z rozdílu síťového napětí a napětí na vstupní tlumivce.</p>');
  if(recording)$('story').insertAdjacentHTML('beforeend','<h3>Výukové video KEV</h3><p>'+recording+'</p>');
  const diodeDrop=$('diodeDrop');
  const dropsButton=diodeDrop||document.createElement('button');
  if(!diodeDrop&&!regulated){
    dropsButton.id='diodeDrop';
    dropsButton.type='button';
    dropsButton.textContent='Úbytky polovodičů';
    dropsButton.setAttribute('aria-pressed','false');
    $('circuitTitle').after(dropsButton);
  }
  if(diodeDrop){
    const description=document.createElement('p');
    description.innerHTML='Osciloskop používá elektrický úhel '+tex('x=\\omega t')+', kde '+tex('\\omega=2\\pi/T')+
      '. Ve stupních tedy '+tex('x=360^\\circ\\,t/T')+'. Vstupní napětí '+tex('U_a')+
      ' je efektivní hodnota napětí fáze, u jednofázového můstku celého vstupu. Na diodě měříte '
      +tex('u_{\\mathrm D}=u_{\\mathrm A}-u_{\\mathrm K}')+' a proud '+tex('i_{\\mathrm D}')+
      ' od anody ke katodě. Stejným směrem míří šipka referenčního napětí u diody. V závěrném směru je '+tex('u_{\\mathrm D}<0')+
      '. Při porovnávání zapojení použijte měřítko Pevné. Volba Přizpůsobené nastaví rozsah podle zapnutých kanálů. V trojfázovém uzlovém spojení mají oba napěťové grafy společné měřítko. Pokud závěrné napětí diody přesáhne pevný rozsah, použijte přizpůsobení. Ve výchozím nastavení je nula u napětí uprostřed a u proudu dole. Volba Nula uprostřed vystředí nulu ve všech grafech.';
    const correction=document.createElement('p');
    correction.innerHTML='Po zapnutí úbytků se při vedení od ideálního výstupního napětí odečte '+tex('nU_F')+
      ', kde '+tex('U_F='+decimal(ConverterModel.diodeForwardDrop)+'\\,\\mathrm V')+' je propustný úbytek jedné diody a '+
      tex('n')+' je počet vodivých diod (jedna v uzlovém spojení, dvě v můstkovém).';
    $('story').querySelector('#loadTheory').before(description,correction);
  }else if(!regulated){
    const description=document.createElement('p');
    const diode=tex('U_F='+decimal(ConverterModel.diodeForwardDrop)+'\\,\\mathrm V');
    const thyristor=tex('U_T='+decimal(ConverterModel.thyristorForwardDrop)+'\\,\\mathrm V');
    const resistance=tex('R_{\\mathrm{on}}='+decimal(ConverterModel.switchResistance)+'\\,\\Omega');
    const onState='Ekvivalentní propustný odpor jednoho vodivého prvku je '+resistance+'. Úbytek roste s proudem.';
    description.innerHTML={
      tyristory:'Při započtení úbytků má každý vodivý tyristor konstantní úbytek '+thyristor+'. V uzlovém zapojení vede jeden tyristor.',
      stridavy:'Při započtení úbytků má vodivý tyristor konstantní úbytek '+thyristor+'. V daném okamžiku vede jeden ze dvojice.',
      pwm:onState,
      jednofazovy:onState+' Proud teče dvěma prvky můstku.',
      pulzni:'Dioda se modeluje konstantním úbytkem '+diode+'. '+onState,
      kmitocet:'Vstupní můstek má dvě vodivé diody s úbytkem '+diode+' na diodu. Výstupní stupeň má na fázi ekvivalentní odpor '+resistance+'.',
      aktivni:'V diodovém můstku vedou dvě diody s úbytkem '+diode+' na diodu. U pulzního vstupu se ztráta odhaduje z ekvivalentního odporu fáze '+resistance+' a efektivního proudu v ideálním modelu.'
    }[id];
    $('story').querySelector('#loadTheory').before(description);
  }
  dropsButton.onclick=()=>{
    p.conductionDrops=!p.conductionDrops;
    p.diodeDrop=id==='diody'&&p.conductionDrops;
    dropsButton.setAttribute('aria-pressed',String(p.conductionDrops));
    update();
  };
  for(const c of lesson.controls){
    if(c.key==='mode'&&c.items.length===1){
      p.mode=c.items[0][0];
      continue;
    }
    const group=document.createElement('div');group.className='control';
    const parameter={resistance:'R',inductance:'L',emf:'u_i',lag:'\\varphi_i',inputVoltage:'U_a'}[c.key];
    group.innerHTML='<span>'+c.label+(parameter?' '+tex(parameter):'')+'</span>';
    if(c.key==='load'){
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
        p[c.key]=c.value;
      }
      group.append(el);
      if(!c.items){const out=document.createElement('output');out.id=c.key+'Out';group.append(out);}
      el.oninput=()=>{
        p[c.key]=c.items?el.value:Number(el.value);
        if(regulated&&c.key==='mode'){p.view='control';$('bridgeView').value=p.view;}
        update();
      };
    }
    const isLoad=(id==='tyristory'&&c.key==='angle')||['load','resistance','inductance','emf','lag','phi','inputVoltage'].includes(c.key);
    if(['mode','wave'].includes(c.key)){
      group.dataset.headerControl='';
      $('guide').before(group);
      if(c.key==='mode')group.firstElementChild.textContent='Zapojení';
    }
    else (isLoad?$('loadSetup'):$('settings')).append(group);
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
      const keys={voltage:['voltageStep'],d:['dStep','loopMs'],q:['qStep','loopMs']}[activeBlock];
      const panel=$('regulatorSettings');panel.replaceChildren();
      for(const key of keys){
        const source=$(key),input=source.cloneNode(false),label=document.createElement('label'),output=document.createElement('output');
        input.removeAttribute('id');input.value=source.value;
        label.append(source.getAttribute('aria-label'),input,output);
        output.innerHTML=$(key+'Out').innerHTML;
        input.oninput=()=>{source.value=input.value;source.dispatchEvent(new Event('input'));output.innerHTML=$(key+'Out').innerHTML;};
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
    if(isDiode||settings.parentElement===header||['pwm','pulzni','jednofazovy','stridavy','kmitocet','aktivni'].includes(id))return;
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
  if(isDiode){
    $('signals').before(Object.assign(document.createElement('label'),{className:'diodePicker',
      innerHTML:'Vybraná dioda '+tex('D_k')+' <select id="selectedDiode" aria-label="Číslo vybrané diody"></select>'}));
    $('selectedDiode').onchange=()=>{
      p.selectedDiode=Number($('selectedDiode').value);
      lesson.signals.forEach((s,k)=>{if(s[3]==='diode'){
        enabled[k]=true;
        $('signals').children[k].firstChild.checked=true;
      }});
      update();
    };
    $('readings').before(Object.assign(document.createElement('div'),{id:'diodeTact'}));
  }
  lesson.signals.forEach(([,u],k)=>{
    const el=document.createElement('label');el.style.setProperty('--signal',signalColor(k));
    el.innerHTML='<input type="checkbox"><i></i><span>'+(channelName(k)||tex(signalSymbol(k)+(unit(u)?'\\,/\\,'+u:'')))+'</span>';
    el.firstChild.checked=enabled[k];
    el.firstChild.onchange=()=>{enabled[k]=el.firstChild.checked;plot();};$('signals').append(el);
  });
  const available=k=>comparingLinks()?[0,1,2,5,7].includes(k):regulated?(p.mode==='dq'?k>=1:k<7):lesson.signals[k][3]==='bridgeVoltage'?p.mode==='active':lesson.signals[k][3]==='average'?p.mode==='bridge':id==='aktivni'&&(k===1||k===2)?k===(p.mode==='active'?2:1):(!lesson.signals[k][3]||lesson.signals[k][3]==='diode'||p.load==='motor')&&!(isDiode&&p.mode==='single'&&(k===1||k===2))&&
    !(id==='jednofazovy'&&p.mode!=='pwm'&&k<2);
  function update(){
    if(id==='kmitocet'){
      const links=comparingLinks();
      lesson.signals=links?linkSignals:outputSignals;enabled=links?linkEnabled:outputEnabled;
      document.body.classList.toggle('compare-links',links);
      for(const key of ['boost','ceiling'])$(key).parentElement.hidden=links;
      for(const select of ['mode','freq'])$(select).disabled=links;
      for(const key of ['linkL','linkC','linkR'])$(key).parentElement.hidden=!links;
      $('circuitTitle').textContent=links?'Porovnání meziobvodů':p.view==='scalar'?'Skalární řízení':'Tok výkonu a U/f';
      for(const [k,el] of [...$('signals').children].entries()){
        const [symbol,u]=lesson.signals[k];el.replaceChildren(el.firstChild,el.children[1]);
        el.insertAdjacentHTML('beforeend',tex(symbol+'\\,/\\,'+u));el.firstChild.checked=enabled[k];
      }
    }
    if(isDiode){
      const {upper,lower}=ConverterModel.diodeGroups[p.mode];
      const numbers=[...upper,...lower].sort((a,b)=>a-b);
      if(!numbers.includes(p.selectedDiode))p.selectedDiode=numbers[0];
      $('selectedDiode').replaceChildren(...numbers.map(n=>new Option(String(n),n)));
      $('selectedDiode').value=p.selectedDiode;
      lesson.signals.forEach(([,u,,kind],k)=>{
        if(kind!=='diode')return;
        const label=$('signals').children[k];
        label.lastElementChild.innerHTML=tex(signalSymbol(k)+'\\,/\\,'+u);
        label.firstElementChild.setAttribute('aria-label',(u==='\\mathrm A'?'Proud diodou D':'Napětí na diodě D')+p.selectedDiode);
      });
    }
    if($('emf')){
      const alternating=id==='kmitocet';
      const emfName='Indukované napětí';
      $('emf').previousElementSibling.innerHTML=emfName+' '+tex(alternating?'\\hat U_i':'U_i');
      $('emf').setAttribute('aria-label',alternating?'Amplituda indukovaného napětí':emfName);
      const limit=id==='aktivni'&&p.mode==='active'?Math.ceil(2*52*ConverterModel.voltageScale(id,p.supply)):400;
      $('emf').min=alternating?0:-limit;$('emf').max=limit;
      if(alternating&&p.emf<0){p.emf=-p.emf;$('emf').value=p.emf;}
      p.emf=Math.max(Number($('emf').min),Math.min(limit,Math.round(p.emf/Number($('emf').step))*Number($('emf').step)));
      $('emf').value=p.emf;
    }
    for(const c of lesson.controls.filter(c=>!c.items)){
      if(id==='pwm'&&['depth','level','levelAfter'].includes(c.key)){
        const visible=c.key==='depth'?['sine','triangle'].includes(p.wave):
          c.key==='level'?['step','constant'].includes(p.wave):p.wave==='step';
        $(c.key).parentElement.style.display=visible?'':'none';
      }
      const inactive=(c.key==='boost'&&p.mode!=='boosted')||(c.key==='voltageStep'&&p.mode!=='voltage')||(['dStep','qStep'].includes(c.key)&&p.mode!=='dq')||(c.key==='phi'&&p.mode!=='active')||(c.key==='duty'&&id==='pwm'&&p.mode!=='fixed')||
        (c.key==='depth'&&['fixed','six'].includes(p.mode))||(c.key==='carrier'&&p.mode==='six')||
        (c.key==='resistance'&&p.load==='l')||(c.key==='inductance'&&p.load==='r')||(c.key==='emf'&&p.load!=='motor')||
        (c.key==='lag'&&(p.load!=='motor'||(id==='pwm'&&p.mode==='fixed')));
      if(id==='stridavy'&&c.key==='resistance')$(c.key).parentElement.hidden=p.load==='l';
      if(regulated)$(c.key).parentElement.hidden=['busC','gridL','loadPower'].includes(c.key)||inactive||(c.key==='loopMs'&&p.mode==='dq');
      $(c.key).disabled=inactive;$(c.key+'Out').innerHTML=tex(decimal(p[c.key])+'\\,'+c.unit);
    }
    [...$('signals').children].forEach((el,k)=>{
      el.firstChild.disabled=!available(k);
      if(isDiode||['aktivni','kmitocet','pwm','jednofazovy'].includes(id)||lesson.signals[k][3]==='average')el.hidden=el.firstChild.disabled;
    });
    if(regulated)$('circuitTitle').textContent='Napěťový pulzní usměrňovač';
    const oldPosition=Number($('cursor').value);
    const oldTime=model?timeAt(oldPosition):null;
    const timeFraction=model?oldTime/model.period:oldPosition/count;
    model=ConverterModel.simulate(id,id==='jednofazovy'?{...p,startup:true}:p);
    if(id==='pulzni'){
      const peaks=[1,1], lows=[0,0];
      for(const {values} of model.samples){
        peaks[0]=Math.max(peaks[0],Math.abs(values[1]));
        peaks[1]=Math.max(peaks[1],Math.abs(values[2]),Math.abs(values[3]));
        lows[1]=Math.min(lows[1],values[2],values[3]);
      }
      const roundedLimit=peak=>{
        const step=10**Math.floor(Math.log10(peak/2));
        return Math.ceil(1.05*peak/step)*step;
      };
      const voltageLimit=roundedLimit(peaks[0]), currentLimit=roundedLimit(peaks[1]);
      pulseFixedLimits=[[0,1],[-voltageLimit,voltageLimit],[lows[1]<0?-currentLimit:0,currentLimit]];
    }
    if(regulated){
      const limit=model.firstInfeasibleTime,notice=$('rectifierValidity');
      notice.classList.toggle('infeasible',limit!==null);
      notice.textContent=limit===null?'Výukový model ideální proudové smyčky':'Od '+(limit*1000).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' ms překročen napěťový limit můstku. Další průběh je pouze výpočet ideální smyčky.';
    }
    if(comparingLinks()){
      const u=model.samples.map(s=>s.values[1]);
      $('readings').textContent='Zvlnění na C (max − min): '+(Math.max(...u)-Math.min(...u)).toLocaleString('cs-CZ',{maximumFractionDigits:1,minimumFractionDigits:1})+' V';
    }else if(id==='kmitocet')$('readings').textContent='Samostatný pokus U/f · konstantní napětí meziobvodu';
    count=model.samples.length-1;
    $('cursor').max=count;
    $('cursor').value=indexAt(isDiode&&oldTime!==null?oldTime:timeFraction*model.period);
    fitSettings();
    if(isDiode){
      $('readings').innerHTML=tex('U_d='+decimal(model.result)+'\\,\\mathrm V')
        +tex('I_d='+decimal(model.meanCurrent)+'\\,\\mathrm A');
    }else if(lesson.reading){
      const [symbol,u]=lesson.reading;
      const scale=ConverterModel.voltageScale(id,p.supply);
      const input=id==='pwm'||id==='jednofazovy'?['U_d',30]:id==='pulzni'?['U_1',24]:
        id==='aktivni'&&p.mode==='active'?['U_d',52]:['\\hat U_s',24];
      const sourceValue=input[0]+'='+decimal(input[1]*scale)+'\\,\\mathrm V';
      $('readings').innerHTML=tex(symbol+'='+decimal(model.result)+'\\,'+u)+'<small>'+tex(sourceValue)+'</small>';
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
  function plot(){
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
    const zoom=$('zoom')?.value??'1';
    const width=zoom==='cycle'?1/p.carrier:model.period/Number(zoom);
    const left=Math.min(model.period-width,Math.max(0,timeAt(+$('cursor').value)-width/2));
    const pos=+$('cursor').value;
    start=Math.min(pos,left===0?0:indexAt(left));
    end=Math.max(pos,start+1,left+width>=model.period-1e-14?count:indexAt(left+width));
    const span=end-start;
    const ticks=isDiode?12*p.periods:4, gridDivisions=isDiode?ticks:8;
    const centerZero=$('scopeZero').value==='center';
    let markup='', markerMarkup='', cursorPath='';
    curveMarkers=[];
    const keysByBand=Array.from({length:bandCount},()=>[]);
    lesson.signals.forEach((sig,k)=>{if(available(k)&&enabled[k])keysByBand[sig[2]].push(k);});
    const shareVoltageScale=(isDiode&&p.mode==='star')||id==='kmitocet';
    const sampleRange=keys=>{
      let min=Infinity,max=-Infinity;
      for(let n=start;n<=end;n++)for(const k of keys){
        const v=model.samples[n].values[k];
        if(v!==null){min=Math.min(min,v);max=Math.max(max,v);}
      }
      return [min,max];
    };
    const voltageRange=shareVoltageScale&&(!isDiode||autoScale)?sampleRange(keysByBand[0].concat(keysByBand[1])):null;
    const visibleBands=id==='kmitocet'?Math.max(1,keysByBand.findLastIndex(keys=>keys.length)+1):bandCount;
    const firstBand=regulated&&p.mode==='dq'&&!keysByBand[0].length?1:0;
    const pitch=chartBottom/(visibleBands-firstBand);
    for(let band=firstBand;band<visibleBands;band++){
      const keys=keysByBand[band],sharedVoltageBand=shareVoltageScale&&band<2;
      const top=legendHeight+(band-firstBand)*pitch,height=pitch-legendHeight-8;
      cursorPath+='M0 '+top+'v'+height;
      let [min,max]=autoScale
        ?(sharedVoltageBand?voltageRange:sampleRange(keys)):[Infinity,-Infinity];
      if(isDiode||id==='pwm'){
        const [limitMin,limitMax]=fixedLimits[sharedVoltageBand?1:band];
        if(autoScale&&Number.isFinite(max)){
          const peak=Math.max(Math.abs(min),Math.abs(max),.05);
          const step=10**Math.floor(Math.log10(peak/2));
          max=Math.min(limitMax,Math.ceil(1.05*peak/step)*step);
          min=limitMin<0?-max:0;
        }else [min,max]=fixedLimits[sharedVoltageBand?0:band];
        if(centerZero)min=-max;
      }else{
        if(!autoScale)[min,max]=(pulseFixedLimits||fixedLimits)[band];
        else if(!keys.length){min=0;max=1;}
        if(centerZero){max=Math.max(.05,Math.abs(min),Math.abs(max));min=-max;}
        if(!centerZero&&keys.some(k=>lesson.signals[k][1]==='1')){min=Math.min(0,min);max=Math.max(1,max);}
      }
      const middle=(min+max)/2, radius=(max-min>1e-9?(max-min)*.5:Math.max(.05,Math.abs(middle)*.025))/gains[band];
      min=middle-radius;max=middle+radius;
      const y=v=>top+height-7-(height-14)*(v-min)/(max-min);
      markup+='<defs><clipPath id="bandClip'+band+'"><rect x="76" y="'+top+'" width="740" height="'+height+'"/></clipPath></defs>';
      markup+='<rect class="graticule" x="76" y="'+top+'" width="740" height="'+height+'" rx="4"/>';
      markup+='<foreignObject x="76" y="'+(top-legendHeight)+'" width="740" height="'+legendHeight+'"><div class="plotLegend">'+keys.map(k=>{
        const [,u,,kind]=lesson.signals[k],symbol=signalSymbol(k),name=kind?tex(symbol):channelName(k)||tex(symbol);
        return '<span><i style="border-top:3px '+(kind==='comparison'?'dashed':'solid')+' '+signalColor(k)+'"></i>'+name+(unit(u)?' '+tex('['+u+']'):'')+'</span>';
      }).join('')+'</div></foreignObject>';
      for(let tick=0;tick<=gridDivisions;tick++){
        const x=76+740*tick/gridDivisions;
        markup+='<path class="grid" d="M'+x+' '+top+'v'+height+'"/>';
      }
      const digits=Math.min(8,Math.max(2,Math.ceil(-Math.log10(radius))+1));
      for(const val of [min,(max+min)/2,max])markup+='<path class="grid'+(val===0?' zero-line':'')+'" d="M76 '+y(val)+'h740"/>'+label(compact?-28:0,y(val)-(compact?14:11),decimal(val,digits),compact?100:70,axisHeight);
      const outputVoltage=isDiode&&band===1?keys.find(k=>lesson.signals[k][0]==='u_d'):undefined;
      const drawOrder=outputVoltage===undefined?keys:keys.filter(k=>k!==outputVoltage).concat(outputVoltage);
      for(const k of drawOrder){
        const step=(id==='pwm'&&p.wave==='step'&&k===0)||(['pwm','jednofazovy'].includes(id)&&(k===2||k===3))||(id==='pulzni'&&k===0)||
          (id==='jednofazovy'&&p.mode!=='pwm'&&p.load==='r'&&k===4);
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
              const sameGate=model.samples[n].state[0]===model.samples[n-1].state[0];
              data+=p.conductionDrops&&k===3&&p.load!=='r'&&sameGate
                ?'L'+x(n)+' '+y(value(n)).toFixed(3)
                :'H'+x(n)+'V'+y(value(n)).toFixed(3);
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
        markup+='<path class="trace'+(glow?' glow-trace':'')+'" color="'+signalColor(k)+'" clip-path="url(#bandClip'+band+')" stroke="'+signalColor(k)+'" '+(lesson.signals[k][3]==='comparison'?'stroke-dasharray="5 4" ':'')+'d="'+data+'"/>';
      }
      for(const k of drawOrder){
        markerMarkup+='<circle class="curve-marker" id="curveMarker'+k+'" clip-path="url(#bandClip'+band+')" r="5" fill="'+signalColor(k)+'"/>';
        curveMarkers.push({k,y});
      }
    }
    const microseconds=width<.001;
    const tickLabelWidth=isDiode?(compact?52:30):72;
    const skipLabels=compact&&isDiode?Math.max(1,Math.ceil(ticks/(Math.max(1,Math.floor(740*physicalScale/30))))):1;
    for(let k=0;k<=ticks;k++){
      if(k!==ticks&&(k%skipLabels!==0||ticks-k<skipLabels))continue;
      const t=timeAt(start)+(timeAt(end)-timeAt(start))*k/ticks;
      markup+=label(76+740*k/ticks-tickLabelWidth/2,ticksY,
        decimal(isDiode?angleDegrees(t):t*(microseconds?1e6:1000)),tickLabelWidth,axisHeight);
    }
    const xUnit=isDiode?'\\omega t\\;[{}^\\circ]':microseconds?'t\\,/\\,\\mu\\mathrm{s}':'t\\,/\\,\\mathrm{ms}';

    svg.innerHTML=markup+label(709,height-24,xUnit,110,axisHeight)+'<path id="marker" class="marker" d="'+cursorPath+'"/>'+markerMarkup;
    for(const entry of curveMarkers)entry.dot=$('curveMarker'+entry.k);
    cursor();
  }
  function showDiodeTact([hi,lo]){
    if(hi<0){
      const voltage=p.load==='motor'?'u_d=u_i':'u_d=u_i=0';
      $('diodeTact').innerHTML='Diody nevedou<span class="diodeTactVoltage">'+tex(voltage)+'</span>';
      return;
    }
    const {upper,lower}=ConverterModel.diodeGroups[p.mode];
    const phase=['u_a','u_b','u_c'];
    const devices='D_'+upper[hi]+(lo>=0?',\\,D_'+lower[lo]:'');
    let voltage=p.mode==='single'?(hi===0?'u_a':'-u_a'):phase[hi]+(lo>=0?'-'+phase[lo]:'');
    if(p.conductionDrops)voltage+=lo>=0?'-2U_F':'-U_F';
    $('diodeTact').innerHTML='Vedení '+tex(devices)+'<span class="diodeTactVoltage">'+tex('u_d='+voltage)+'</span>';
  }
  let diagramLayout='',liveReadings=[];
  function setupSwitching(){
    $('showSwitching').onchange=()=>{lastState='';cursor();};
    const panel=document.createElement('section');
    panel.id='switchDetail';panel.setAttribute('aria-label','Spínací povely a napětí větví');
    panel.innerHTML='<div class="fast-controls"><label>Nosná <select id="fastHz"><option value="1000">1 kHz</option><option selected value="2000">2 kHz</option><option value="4000">4 kHz</option></select></label><label>Rychlý kurzor <input id="fastUs" type="range" min="0" max="1000" step="1" value="125"></label><output id="fastTime"></output></div><svg id="fastPlot" viewBox="0 0 720 338" role="img" aria-label="Trojúhelníková nosná, reference a tři pulzní napětí"></svg><div id="fastState"></div>';
    $('plot').after(panel);
    for(const id of ['fastHz','fastUs'])$(id).oninput=cursor;
  }
  function drawSwitching(sample,time){
    const hz=+$('fastHz').value,us=+$('fastUs').value;
    const d=ConverterModel.rectifierPwm(sample,time,hz,us),period=1e6/hz;
    p.fastGates=d.gates;
    p.fastSigns=sample.values.slice(2,5).map(i=>Math.abs(i)<1e-8?0:Math.sign(i));
    p.fastFeasible=d.feasible;
    const x=t=>86+.60*t, scale=Math.max(1.1,...d.references.map(r=>Math.abs(r)*1.1));
    const y=v=>94-62*v/scale, colors=['#8953a4','#087a69','#aa344b'];
    const path=(points,color,w=1.6)=>'<path d="'+points+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>';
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
    });
    svg+=dot(x(us),y(d.carrier),'#586976')+label(86,332,'0')+label(570,332,'1 000 µs');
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
    const pos=+$('cursor').value;
    if(pos<start||pos>end){plot();return;}
    const x=76+740*position(pos), {state:st,values}=model.samples[pos];
    const switching=regulated&&p.view==='power'&&$('showSwitching').checked;
    if(regulated){p.showSwitching=switching;$('showSwitching').disabled=p.view!=='power';}
    if(regulated)document.body.classList.toggle('rectifier-switching',switching);
    const detail=switching?drawSwitching(model.samples[pos],timeAt(pos)):null;
    const key=st.join(',')+(detail?' PWM '+detail.gates.join('')+p.fastSigns.join(',')+detail.feasible:'');
    if(id==='pwm'&&p.mode==='bridge')$('readings').innerHTML=tex('\\langle u\\rangle_{T_s}='+decimal(values[7])+'\\,\\mathrm V');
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
    if(isDiode)$('cursor').setAttribute('aria-valuetext',angleDegrees(timeAt(pos)).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' stupňů');
    if(key!==lastState){
      const diagram=$('diagram');
      diagram.innerHTML=ConverterDiagram.draw(id,st,p);lastState=key;
      liveReadings=Array.from(diagram.querySelectorAll('[data-value]'));
      if(isDiode)showDiodeTact(st);
      const layout=p.view+'-'+p.mode+'-'+p.load+'-'+!!p.conductionDrops;
      if(!regulated&&id!=='kmitocet'&&layout!==diagramLayout){
        // Include the node labels (SVG foreignObjects) in the drawing bounds.
        // Holding the frame across switching states keeps the circuit stationary.
        const box=diagram.getBBox(),padding=22;
        if(box.width&&box.height){
          diagram.setAttribute('viewBox',[box.x-padding,box.y-padding,box.width+2*padding,box.height+2*padding].join(' '));
          diagramLayout=layout;
        }
      }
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
  $('cursor').oninput=cursor;
  if(!isDiode)$('zoom').onchange=plot;
  $('plot').onclick=e=>{
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plot').getScreenCTM().inverse());
    $('cursor').value=indexAt(timeAt(start)+Math.min(1,Math.max(0,(pt.x-76)/740))*(timeAt(end)-timeAt(start)));cursor();
  };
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
      const duration=$('zoom')?.value==='cycle'?1/p.carrier:model.period;
      time=(time+Math.min(100,now-prev)*duration*.55/(2400*slowdown()))%model.period;
      prev=now;
      $('cursor').value=indexAt(time);cursor();animation=requestAnimationFrame(frame);
    }
    $('play').textContent='Pozastavit';animation=requestAnimationFrame(frame);
  };
  $('guide').onclick=()=>{

    const loadTheory={
      r:'U odporové zátěže má proud stejný průběh jako napětí na zátěži. '+tex('i=u/R')+'.',
      rl:'U zátěže s odporem a indukčností se část energie akumuluje v indukčnosti. Po změně napětí může proud dále téci původním směrem. '+tex("L\\,\\frac{\\mathrm di}{\\mathrm dt}=u-Ri")+'.',
      motor:'U motorické zátěže představuje zdroj '+tex('u_i')+' vnitřní indukované napětí stroje. Napětí na svorkách zátěže je součtem indukovaného napětí, úbytku napětí na odporu a napětí na indukčnosti. '+tex('u=Ri+L\\,\\mathrm di/\\mathrm dt+u_i')+'.'
    };
    if(!regulated)$('loadTheory').innerHTML=id==='kmitocet'&&!comparingLinks()?loadTheory[p.load]:comparingLinks()?'Šipka u kondenzátoru sleduje jeho okamžitý proud. Při nabíjení míří od horního vodiče dolů, při vybíjení nahoru.':loadTheory[p.load]+(!lesson.source?'':isDiode?' <small>(Kůs, kap. 4.2.1.)</small>':' <small>(Kůs, kap. 4.1 a 6.2–6.3.1.)</small>');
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
