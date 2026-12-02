(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const id = document.body.dataset.lesson, lesson = ConverterLessons[id];
  const p = {supply:'drive'}, colors = ['#2455a4','#b4650e','#8953a4','#087a69','#aa344b','#387745'];
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const decimal = (v,digits=2) => (Math.abs(v)<.5*10**(-digits)?0:v).toLocaleString('cs-CZ',{maximumFractionDigits:digits,useGrouping:false}).replace(',','{,}');
  const unit = s => s==='1'?'':s;
  const isDiode=id==='diody';
  const enabled = lesson.signals.map((signal,k)=>signal[3]!=='diode'&&!(id==='pwm'&&k===2));
  const signalColor=k=>({emf:'#a15b18',comparison:'#526c82'}[lesson.signals[k][3]]||colors[k%colors.length]);
  const channelName=k=>{
    const [symbol,, ,kind]=lesson.signals[k];
    if(kind==='emf')return 'Indukované napětí '+tex(symbol);
    if(kind==='comparison')return 'Proud při '+tex('u_i=0');
    return ['pwm','jednofazovy'].includes(id)?['Řídicí signál',id==='pwm'?'Pila':'Nosný signál','Spínací povel'][k]:'';
  };
  let model, start=0, end=2400, animation=0, lastState='';
  let count=2400;
  let diodeMarkers=[];
  let autoScale=false;
  const bandCount=3;
  const gains=Array(bandCount).fill(1);
  $('closeChannels').onclick=()=>{$('channelMenu').open=false;};
  if(isDiode){
    $('scopeZero').onchange=plot;
    const fixedButton=$('scopeFixed'), adaptiveButton=$('scopeScale');
    const setScale=adaptive=>{
      if(autoScale===adaptive)return;
      autoScale=adaptive;
      fixedButton.setAttribute('aria-pressed',String(!adaptive));
      adaptiveButton.setAttribute('aria-pressed',String(adaptive));
      plot();
    };
    fixedButton.onclick=()=>setScale(false);
    adaptiveButton.onclick=()=>setScale(true);
  }else{
    const toolbar=document.createElement('div');toolbar.className='verticalScale';
    toolbar.innerHTML='<label>Svislé měřítko <select id="band"><option value="all">Všechny stopy</option>'+
      gains.map((_,k)=>'<option value="'+k+'">Stopa '+(k+1)+'</option>').join('')+'</select></label>'+
      '<button id="lessY" aria-label="Zmenšit svislé zvětšení">−</button><button id="moreY" aria-label="Zvětšit svislé zvětšení">+</button>'+
      '<button id="fitY">Přizpůsobit</button>';
    $('channelMenu').after(toolbar);
    const rescale=factor=>{
      gains.forEach((g,k)=>{if($('band').value==='all'||Number($('band').value)===k)gains[k]=factor?Math.max(.125,Math.min(32,g*factor)):1;});plot();
    };
    $('lessY').onclick=()=>rescale(.5);$('moreY').onclick=()=>rescale(2);$('fitY').onclick=()=>rescale(0);
  }
  $('circuitTitle').textContent=lesson.title;
  $('diagram').setAttribute('viewBox',id==='kmitocet'?'0 0 755 370':id==='aktivni'?'0 0 555 370':'0 0 510 370');
  $('diagram').insertAdjacentHTML('beforebegin','<div class="key" id="key"><i></i>Proudová cesta <i></i>Vodivá dioda</div>');
  $('viewLabel').hidden=!['pwm','jednofazovy','pulzni'].includes(id);
  $('bridgeView').onchange=()=>{
    p.view=$('bridgeView').value;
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
    '<h3>Literatura</h3><p>Václav Kůs, <em>Elektrické pohony a výkonová elektronika</em>, kap. '+lesson.source+'. <a href="https://arl.ujep.cz/arl-ujep-repo/cs/detail-ujep_us_cat-0275266-Elektricke-pohony-a-vykonova-elektronika/?disprec=4&amp;iset=1" target="_blank" rel="noopener">Katalogový záznam</a></p>';
  const diodeDrop=$('diodeDrop');
  const dropsButton=diodeDrop||document.createElement('button');
  if(!diodeDrop){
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
  }else{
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
    const group=document.createElement('div');group.className='control';
    const parameter={resistance:'R',inductance:'L',emf:'u_i',lag:'\\varphi_i',inputVoltage:'U_a'}[c.key];
    group.innerHTML='<span>'+c.label+(parameter?' '+tex(parameter):'')+'</span>';
    const wideCarrier=id==='pwm'&&c.key==='carrier';
    // Each part of the slider covers a decade with a useful keyboard increment.
    const frequencyAt=v=>v<=2000?v:v<=3800?2000+(v-2000)*10:20000+(v-3800)*50;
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
        Object.assign(el,{type:'range',min:c.min,max:wideCarrier?5400:c.max,step:c.step,value:c.value});
        p[c.key]=c.value;
      }
      group.append(el);
      if(!c.items){const out=document.createElement('output');out.id=c.key+'Out';group.append(out);}
      el.oninput=()=>{
        p[c.key]=c.items?el.value:wideCarrier?frequencyAt(Number(el.value)):Number(el.value);update();
      };
    }
    const isLoad=(id==='tyristory'&&c.key==='angle')||['load','resistance','inductance','emf','lag','inputVoltage'].includes(c.key);
    if(['pwm','pulzni','jednofazovy','stridavy','kmitocet','aktivni'].includes(id)&&c.key==='mode')$('guide').before(group);
    else (isLoad?$('loadSetup'):$('settings')).append(group);
  }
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
    $('periods').onchange=()=>update();
    $('readings').before(Object.assign(document.createElement('div'),{id:'diodeTact'}));
  }
  lesson.signals.forEach(([symbol,u],k)=>{
    const el=document.createElement('label');el.style.setProperty('--signal',signalColor(k));
    el.innerHTML='<input type="checkbox"><i></i>'+(channelName(k)||tex(symbol+(unit(u)?'\\,/\\,'+u:'')));
    el.firstChild.checked=enabled[k];
    el.firstChild.onchange=()=>{enabled[k]=el.firstChild.checked;plot();};$('signals').append(el);
  });
  const available=k=>(!lesson.signals[k][3]||lesson.signals[k][3]==='diode'||p.load==='motor')&&!(isDiode&&p.mode==='single'&&(k===1||k===2))&&
    !(id==='jednofazovy'&&p.mode!=='pwm'&&k<2);
  function update(){
    if(isDiode){
      p.periods=Number($('periods').value);
      const {upper,lower}=ConverterModel.diodeGroups[p.mode];
      const numbers=[...upper,...lower].sort((a,b)=>a-b);
      if(!numbers.includes(p.selectedDiode))p.selectedDiode=numbers[0];
      $('selectedDiode').replaceChildren(...numbers.map(n=>new Option(String(n),n)));
      $('selectedDiode').value=p.selectedDiode;
    }
    const alternating=['jednofazovy','stridavy','kmitocet'].includes(id)||(id==='pwm'&&p.mode==='sine');
    const emfName='Indukované napětí';
    $('emf').previousElementSibling.innerHTML=emfName+' '+tex(alternating?'\\hat U_i':'U_i');
    $('emf').setAttribute('aria-label',alternating?'Amplituda indukovaného napětí':emfName);
    const limit=400;
    $('emf').min=alternating?0:-limit;$('emf').max=limit;
    if(alternating&&p.emf<0){p.emf=-p.emf;$('emf').value=p.emf;}
    p.emf=Math.max(Number($('emf').min),Math.min(limit,Math.round(p.emf/Number($('emf').step))*Number($('emf').step)));
    $('emf').value=p.emf;
    for(const c of lesson.controls.filter(c=>!c.items)){
      const inactive=(c.key==='duty'&&id==='pwm'&&p.mode!=='fixed')||
        (c.key==='depth'&&['fixed','six'].includes(p.mode))||(c.key==='carrier'&&p.mode==='six')||
        (c.key==='inductance'&&p.load==='r')||(c.key==='emf'&&p.load!=='motor')||
        (c.key==='lag'&&(p.load!=='motor'||(id==='pwm'&&p.mode==='fixed')));
      $(c.key).disabled=inactive;$(c.key+'Out').innerHTML=tex(decimal(p[c.key])+'\\,'+c.unit);
    }
    [...$('signals').children].forEach((el,k)=>{
      el.firstChild.disabled=!available(k);
      if(isDiode)el.hidden=el.firstChild.disabled;
    });
    const oldPosition=Number($('cursor').value);
    const oldTime=model?timeAt(oldPosition):null;
    const timeFraction=model?oldTime/model.period:oldPosition/count;
    model=ConverterModel.simulate(id,p);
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
  const label=(x,y,s,w=82)=>'<foreignObject x="'+x+'" y="'+y+'" width="'+w+'" height="24"><div class="axis">'+tex(s)+'</div></foreignObject>';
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
    const height=svg.clientWidth&&svg.clientHeight?840*svg.clientHeight/svg.clientWidth:500;
    const chartBottom=height-58, ticksY=height-45;
    svg.setAttribute('viewBox','0 0 840 '+height);
    const zoom=$('zoom')?.value??'1';
    const width=zoom==='cycle'?1/p.carrier:model.period/Number(zoom);
    const left=Math.min(model.period-width,Math.max(0,timeAt(+$('cursor').value)-width/2));
    const pos=+$('cursor').value;
    start=Math.min(pos,left===0?0:indexAt(left));
    end=Math.max(pos,start+1,left+width>=model.period-1e-14?count:indexAt(left+width));
    const span=end-start;
    const ticks=isDiode?12*p.periods:4, gridDivisions=isDiode?ticks:8;
    const centerZero=isDiode&&$('scopeZero').value==='center';
    let markup='', markerMarkup='', cursorPath='';
    diodeMarkers=[];
    const keysByBand=Array.from({length:bandCount},()=>[]);
    lesson.signals.forEach((sig,k)=>{if(available(k)&&enabled[k])keysByBand[sig[2]].push(k);});
    const shareVoltageScale=isDiode&&p.mode==='star';
    const sampleRange=keys=>{
      let min=Infinity,max=-Infinity;
      for(let n=start;n<=end;n++)for(const k of keys){
        const v=model.samples[n].values[k];
        if(v!==null){min=Math.min(min,v);max=Math.max(max,v);}
      }
      return [min,max];
    };
    const voltageRange=shareVoltageScale&&autoScale?sampleRange(keysByBand[0].concat(keysByBand[1])):null;
    const pitch=chartBottom/bandCount;
    for(let band=0;band<bandCount;band++){
      const keys=keysByBand[band],sharedVoltageBand=shareVoltageScale&&band<2;
      const top=23+band*pitch,height=pitch-31;
      if(isDiode)cursorPath+='M0 '+top+'v'+height;
      let [min,max]=!isDiode||autoScale
        ?(sharedVoltageBand?voltageRange:sampleRange(keys)):[Infinity,-Infinity];
      if(isDiode){
        const [limitMin,limitMax]=lesson.axisLimits[sharedVoltageBand?1:band];
        if(autoScale&&Number.isFinite(max)){
          const peak=Math.max(Math.abs(min),Math.abs(max),.05);
          const step=10**Math.floor(Math.log10(peak/2));
          max=Math.min(limitMax,Math.ceil(1.05*peak/step)*step);
          min=limitMin<0?-max:0;
        }else [min,max]=lesson.axisLimits[sharedVoltageBand?0:band];
        if(centerZero)min=-max;
      }else{
        if(!keys.length){min=0;max=1;}
        if(keys.some(k=>lesson.signals[k][1]==='1')){min=Math.min(0,min);max=Math.max(1,max);}
      }
      const middle=(min+max)/2, radius=(max-min>1e-9?(max-min)*.5:Math.max(.05,Math.abs(middle)*.025))/gains[band];
      min=middle-radius;max=middle+radius;
      const y=v=>top+height-7-(height-14)*(v-min)/(max-min);
      markup+='<defs><clipPath id="bandClip'+band+'"><rect x="76" y="'+top+'" width="740" height="'+height+'"/></clipPath></defs>';
      markup+='<rect class="graticule" x="76" y="'+top+'" width="740" height="'+height+'" rx="4"/>';
      markup+='<foreignObject x="76" y="'+(top-23)+'" width="740" height="23"><div class="plotLegend">'+keys.map(k=>{
        const [symbol,u,,kind]=lesson.signals[k],name=kind?tex(symbol):channelName(k)||tex(symbol);
        return '<span><i style="border-top:3px '+(kind==='comparison'?'dashed':'solid')+' '+signalColor(k)+'"></i>'+name+(unit(u)?' '+tex('['+u+']'):'')+'</span>';
      }).join('')+'</div></foreignObject>';
      for(let tick=0;tick<=gridDivisions;tick++){
        const x=76+740*tick/gridDivisions;
        markup+='<path class="grid" d="M'+x+' '+top+'v'+height+'"/>';
      }
      const digits=Math.min(8,Math.max(2,Math.ceil(-Math.log10(radius))+1));
      for(const val of [min,(max+min)/2,max])markup+='<path class="grid'+(isDiode&&val===0?' zero-line':'')+'" d="M76 '+y(val)+'h740"/>'+label(0,y(val)-11,decimal(val,digits),70);
      const outputVoltage=isDiode&&band===1?keys.find(k=>lesson.signals[k][0]==='u_d'):undefined;
      const drawOrder=outputVoltage===undefined?keys:keys.filter(k=>k!==outputVoltage).concat(outputVoltage);
      for(const k of drawOrder){
        const step=(['pwm','jednofazovy'].includes(id)&&(k===2||k===3))||(id==='pulzni'&&k===0)||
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
      if(isDiode){
        for(const k of drawOrder){
          markerMarkup+='<circle class="curve-marker" id="curveMarker'+k+'" clip-path="url(#bandClip'+band+')" r="5" fill="'+signalColor(k)+'"/>';
          diodeMarkers.push({k,y});
        }
      }
    }
    const microseconds=width<.001;
    const tickLabelWidth=isDiode?30:72;
    for(let k=0;k<=ticks;k++){
      const t=timeAt(start)+(timeAt(end)-timeAt(start))*k/ticks;
      markup+=label(76+740*k/ticks-tickLabelWidth/2,ticksY,
        decimal(isDiode?angleDegrees(t):t*(microseconds?1e6:1000)),tickLabelWidth);
    }
    const xUnit=isDiode?'\\omega t\\;[{}^\\circ]':microseconds?'t\\,/\\,\\mu\\mathrm{s}':'t\\,/\\,\\mathrm{ms}';
    if(!isDiode)cursorPath='M0 8V'+(chartBottom-7);
    svg.innerHTML=markup+label(709,height-24,xUnit,110)+'<path id="marker" class="marker" d="'+cursorPath+'"/>'+markerMarkup;
    for(const entry of diodeMarkers)entry.dot=$('curveMarker'+entry.k);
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
  let diagramLayout='';
  function cursor(){
    const pos=+$('cursor').value;
    if(pos<start||pos>end){plot();return;}
    const x=76+740*position(pos), {state:st,values}=model.samples[pos], key=st.join(',');
    $('marker').setAttribute('transform','translate('+x+' 0)');
    for(const {k,y,dot} of diodeMarkers){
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
      if(isDiode)showDiodeTact(st);
      const layout=p.mode+'-'+p.load+'-'+!!p.conductionDrops;
      if(layout!==diagramLayout){
        // Include the node labels (SVG foreignObjects) in the drawing bounds.
        // Holding the frame across switching states keeps the circuit stationary.
        const box=diagram.getBBox(),padding=22;
        if(box.width&&box.height){
          diagram.setAttribute('viewBox',[box.x-padding,box.y-padding,box.width+2*padding,box.height+2*padding].join(' '));
          diagramLayout=layout;
        }
      }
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
    if(!isDiode)stop();
    const loadTheory={
      r:'U odporové zátěže má proud stejný průběh jako napětí na zátěži. '+tex('i=u/R')+'.',
      rl:'U zátěže s odporem a indukčností se část energie akumuluje v indukčnosti. Po změně napětí může proud dále téci původním směrem. '+tex("L\\,\\frac{\\mathrm di}{\\mathrm dt}=u-Ri")+'.',
      motor:'U motorické zátěže představuje zdroj '+tex('u_i')+' vnitřní indukované napětí stroje. Napětí na svorkách zátěže je součtem indukovaného napětí, úbytku napětí na odporu a napětí na indukčnosti. '+tex('u=Ri+L\\,\\mathrm di/\\mathrm dt+u_i')+'.'
    };
    $('loadTheory').innerHTML=loadTheory[p.load]+(isDiode?' <small>(Kůs, kap. 4.2.1.)</small>':' <small>(Kůs, kap. 4.1 a 6.2–6.3.1.)</small>');
    document.querySelector('dialog').showModal();
  };
  update();
  const sizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>plot()):null;
  sizeObserver?.observe($('plot'));
  const headerObserver=typeof ResizeObserver==='function'?new ResizeObserver(fitSettings):null;
  headerObserver?.observe(header);
  document.fonts?.ready.then(fitSettings);
  window.HiFyzikoFusionDispose=()=>{stop();sizeObserver?.disconnect();headerObserver?.disconnect();};
})();
