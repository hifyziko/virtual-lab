// An FFT of the same sample interval as the oscilloscope, without repeating
// the right endpoint. No padding or interpolation of the waveform itself.
const ConverterSpectrum=(()=>{
  'use strict';
  const tau=2*Math.PI;
  function radix2(re,im,inverse=false){
    const n=re.length;
    for(let i=1,j=0;i<n;i++){
      let m=n>>1;
      for(;j&m;m>>=1)j^=m;
      j^=m;
      if(j>i){
        [re[i],re[j]]=[re[j],re[i]];
        [im[i],im[j]]=[im[j],im[i]];
      }
    }
    for(let length=2;length<=n;length*=2){
      const half=length>>1, angle=(inverse?tau:-tau)/length;
      const c=Math.cos(angle),s=Math.sin(angle);
      for(let offset=0;offset<n;offset+=length){
        let x=1,y=0;
        for(let i=offset;i<offset+half;i++){
          const j=i+half, a=x*re[j]-y*im[j],b=y*re[j]+x*im[j];
          re[j]=re[i]-a;im[j]=im[i]-b;
          re[i]+=a;im[i]+=b;
          const next=c*x-s*y;
          y=s*x+c*y;x=next;
        }
      }
    }
    if(inverse)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}
  }
  // Bluestein's convolution keeps the bin spacing exactly 1/T for arbitrary
  // window lengths. Retain the chirp of the last length for panning / channel changes.
  let kernel;
  function transform(samples){
    const n=samples.length, last=Math.floor(n/2);
    const re=new Float64Array(last+1), im=new Float64Array(last+1), rms=new Float64Array(last+1);
    if((n&(n-1))===0){
      const a=Float64Array.from(samples),b=new Float64Array(n);
      radix2(a,b);
      re.set(a.subarray(0,last+1));im.set(b.subarray(0,last+1));
    }else{
      const size=2**Math.ceil(Math.log2(2*n-1));
      if(kernel?.n!==n){
        const c=new Float64Array(n),s=new Float64Array(n);
        const x=new Float64Array(size),y=new Float64Array(size);
        for(let j=0;j<n;j++){
          const angle=Math.PI*(j*j%(2*n))/n;
          x[j]=c[j]=Math.cos(angle);y[j]=s[j]=Math.sin(angle);
          if(j){x[size-j]=x[j];y[size-j]=y[j];}
        }
        radix2(x,y);
        kernel={n,c,s,x,y};
      }
      const {x,y,c,s}=kernel;
      const a=new Float64Array(size),b=new Float64Array(size);
      for(let j=0;j<n;j++){a[j]=samples[j]*c[j];b[j]=-samples[j]*s[j];}
      radix2(a,b);
      for(let j=0;j<size;j++){
        const real=a[j]*x[j]-b[j]*y[j];
        b[j]=a[j]*y[j]+b[j]*x[j];a[j]=real;
      }
      radix2(a,b,true);
      for(let k=0;k<=last;k++){
        re[k]=a[k]*c[k]+b[k]*s[k];im[k]=b[k]*c[k]-a[k]*s[k];
      }
    }
    let energy=0;
    for(let k=0;k<=last;k++){
      const paired=k!==0&&k*2!==n;
      const scale=(paired?2:1)/n;
      re[k]*=scale;im[k]=paired?im[k]*scale:0;
      rms[k]=Math.hypot(re[k],im[k])*(paired?Math.SQRT1_2:1);
      energy+=rms[k]**2;
    }
    return {n,last,re,im,rms,total:Math.sqrt(energy)};
  }

  // On desktop WebKit the HTML inside a scaled SVG can lose its viewBox offset.
  // Phone layouts already position their own labels in the shared phone layer.
  function placeWebKitLabels(graph){
    if(!/AppleWebKit/.test(navigator.userAgent)||/Chrome|Chromium|Edg\//.test(navigator.userAgent))return;
    const host=graph.parentElement,layer=document.createElement('div');
    if(getComputedStyle(host).position==='static')host.style.position='relative';
    layer.setAttribute('aria-hidden','true');
    layer.className='scope-label-layer';
    host.append(layer);
    let scheduled=false;
    const refresh=()=>{
      if(scheduled)return;
      scheduled=true;
      requestAnimationFrame(()=>{
        scheduled=false;
        if(!graph.isConnected||document.documentElement.classList.contains('telefon'))return;
        const origin=layer.getBoundingClientRect(),labels=document.createDocumentFragment();
        const scale=parseFloat(getComputedStyle(layer).width)/origin.width;
        if(!Number.isFinite(scale))return;
        for(const box of graph.querySelectorAll('foreignObject')){
          const label=box.firstElementChild,ctm=box.getScreenCTM();
          if(!label||!ctm)continue;
          const style=getComputedStyle(label),span=label.cloneNode(true);
          const point=new DOMPoint(box.x.baseVal.value,box.y.baseVal.value).matrixTransform(ctm);
          const wrapper=document.createElement('div');
          wrapper.style.cssText='position:absolute;transform-origin:top left';
          Object.assign(wrapper.style,{left:(point.x-origin.left)*scale+'px',top:(point.y-origin.top)*scale+'px',
            width:box.width.baseVal.value+'px',height:box.height.baseVal.value+'px',
            transform:'scale('+scale+') matrix('+[ctm.a,ctm.b,ctm.c,ctm.d,0,0].join(',')+')'});
          for(const k of ['fontSize','color','display','lineHeight','height','gap','whiteSpace','placeItems','transform'])span.style[k]=style[k];
          wrapper.append(span);
          labels.append(wrapper);
        }
        layer.replaceChildren(labels);
        graph.classList.add('placed-labels');
      });
    };
    new ResizeObserver(refresh).observe(graph);
    new MutationObserver(refresh).observe(graph,{childList:true});
    window.addEventListener('resize',refresh);
    refresh();
  }

  function mount({$,tex,decimal,p,signals,probes,available,signalColor,plot,lastCycle}){
    placeWebKitLabels($('diagram'));
    placeWebKitLabels($('plot'));
    const scope=$('plot').closest('.scope'), toggle=$('fftToggle');
    const graph=$('fftGraph'),picker=$('fftChannel'),scale=$('fftSpan');
    const poleA=probes.find(probe=>probe.symbol==='u_{V4}');
    const poleB=probes.find(probe=>probe.symbol==='u_{V2}');
    const names={
      'u':'Napětí zátěže','i':'Proud zátěže','i_d':'Proud zdroje',
      'u_{V4}':'Levý pól (V₄)','u_{V2}':'Pravý pól (V₂)',
      'u_R':'Napětí na R','u_L':'Napětí na L','U_d':'Napětí zdroje',
      'u_r^*':'Řídicí signál','-u_r^*':'Opačná reference','u_{\\text{nos}}^*':'Nosný signál','g':'Spínací povel'
    };
    const priority=['u','i','u_{V4}','u_{V2}','i_d','u_R','u_L'];
    const rank=k=>{const i=priority.indexOf(signals[k][0]);return i<0?priority.length:i;};
    const keys=signals.map((_,k)=>k).sort((a,b)=>rank(a)-rank(b));
    let choices='',source,active=false,selected=0,limit=1,track='base',wanted=0;
    let left=0,right=1,binHz=1,baseHz=0,baseIndex=0,unit='',symbol='',wave;
    const color='#ab4a08', freq=f=>decimal(f,2)+'\\,\\mathrm{Hz}';
    const format=(x,digits=3)=>decimal(x,Math.abs(x)>0&&Math.abs(x)<.01?5:digits);
    function channel(){
      const valid=keys.filter(available),next=valid.join(',');
      if(next!==choices){
        const before=Number(picker.value);
        picker.replaceChildren();
        for(const k of valid){
          const key=signals[k][0], device=/^([iu])_\{([VD])(\d)\}$/.exec(key);
          const title=names[key]||(device?(device[1]==='i'?'Proud ':'Napětí ')+device[2]+device[3]:key);
          picker.add(new Option(title,String(k)));
        }
        if(choices&&valid.includes(before))picker.value=String(before);
        choices=next;
      }
      return Number(picker.value);
    }
    function measure(model,start,end){
      const key=Number(picker.value),n=end-start;
      if(!source||source.model!==model||source.start!==start||source.end!==end||source.key!==key){
        const samples=new Float64Array(n);
        for(let j=0;j<n;j++)samples[j]=model.samples[start+j].values[key];
        source={model,start,end,key,...transform(samples)};
      }
      const dt=model.period/(model.samples.length-1);
      binHz=1/(n*dt);
      const event=p.stepMs/1000;
      baseHz=!p.frequencyStep||end*dt<=event+1e-12?p.refHz:start*dt>=event-1e-12?p.afterHz:0;
      const cycles=baseHz/binHz;
      baseIndex=baseHz&&Math.abs(cycles-Math.round(cycles))<1e-7?Math.round(cycles):0;
      const pwm=p.mode!=='six';
      if(track==='carrier'&&pwm&&scale.value==='low'&&p.carrier>10*(baseHz||p.refHz))track='free';
      const target=scale.value==='low'?10*(baseHz||p.refHz):
        scale.value==='full'?Infinity:Math.max(pwm?2.5*p.carrier:0,25*(baseHz||p.refHz));
      limit=Math.min(source.last,Math.max(4,Math.ceil(target/binHz-1e-9)));
      const requested=track==='base'?(baseHz||wanted):track==='carrier'&&pwm?p.carrier:wanted;
      selected=Math.min(limit,Math.max(0,Math.round(requested/binHz)));
      const [name,u]=signals[key];
      unit=u==='1'?'':'\\,'+u;
      symbol=name.startsWith('u')&&unit?'U':name.startsWith('i')?'I':'X';
      $('fftCycle').disabled=!(p.frequencyStep?p.afterHz:p.refHz);
      $('fftFundamental').disabled=!baseHz||baseHz<.5*binHz;
      $('fftCarrier').disabled=!pwm||p.carrier<.5*binHz;
      $('fftPrev').disabled=selected===0;
      $('fftNext').disabled=selected===limit;
      $('fftFundamental').setAttribute('aria-pressed',String(track==='base'&&!$('fftFundamental').disabled));
      $('fftCarrier').setAttribute('aria-pressed',String(track==='carrier'&&!$('fftCarrier').disabled));
      if(track==='carrier'&&pwm)wanted=p.carrier;
      if(track==='base'&&baseHz)wanted=baseHz;
      const {re,im,rms,total}=source;
      const angle=tau*selected/n;
      wave=new Float64Array(n+1);
      for(let j=0;j<n;j++)wave[j]=re[selected]*Math.cos(angle*j)-im[selected]*Math.sin(angle*j);
      wave[n]=wave[0];
      const order=baseIndex&&selected%baseIndex===0?selected/baseIndex:0;
      const index=order?String(order):selected?'f':'0';
      $('fftResolution').innerHTML=tex('\\Delta f='+freq(binHz));
      $('fftSelection').innerHTML=tex(freq(selected*binHz))+(order?tex('\\mu='+order):'')+
        tex(symbol+'_{'+index+'}='+format(rms[selected])+unit);
      let totals=tex(symbol+'_{\\text{ef}}='+format(total)+unit);
      // A switching frequency incommensurate with f1 creates interharmonics.
      // Avoid interpreting leakage, a step, or a zero fundamental as THD.
      if(baseIndex&&baseIndex<=source.last&&rms[baseIndex]>Math.max(1e-9,total*1e-6)&&
        (!pwm||Number.isInteger(p.carrier/baseHz))){
        let harmonics=0;
        for(let k=2*baseIndex;k<=source.last;k+=baseIndex)harmonics+=rms[k]**2;
        totals+=tex('\\mathrm{THD}_{'+symbol+'}='+decimal(100*Math.sqrt(harmonics)/rms[baseIndex],2)+'\\,\\%');
      }
      $('fftTotals').innerHTML=totals;
      poles(angle);
      draw();
    }
    function poles(angle){
      const {model,n,start}=source;
      let ar=0,ai=0,br=0,bi=0;
      for(let j=0;j<n;j++){
        const sample=model.samples[start+j],a=poleA.read(sample,p),b=poleB.read(sample,p);
        const c=Math.cos(angle*j),s=-Math.sin(angle*j);
        ar+=a*c;ai+=a*s;br+=b*c;bi+=b*s;
      }
      const norm=(selected&&selected*2!==n?Math.SQRT2:1)/n;
      const a=Math.hypot(ar,ai)*norm,b=Math.hypot(br,bi)*norm;
      const u=Math.hypot(ar-br,ai-bi)*norm;
      const delta=Math.atan2(Math.abs(ai*br-ar*bi),ar*br+ai*bi)*180/Math.PI;
      const volts=x=>format(x,2)+'\\,\\mathrm V';
      $('fftPoles').innerHTML='<div><strong>Pólová napětí</strong>'+tex(freq(selected*binHz))+
        (selected&&Math.min(a,b)>1e-6?tex('\\Delta\\varphi='+decimal(delta,1)+'^\\circ'):'')+'</div>'+
        '<div>'+tex('U_{a}='+volts(a))+tex('U_{b}='+volts(b))+
        tex('U='+volts(u))+'</div>';
    }
    function extrema(){
      const {re,im}=source,peak=Math.hypot(re[selected],im[selected]);
      return selected?[-peak,peak]:[re[0],re[0]];
    }
    function legend(){
      return '<span><i style="border-top:2.25px solid '+color+'"></i>'+tex(freq(selected*binHz))+'</span>';
    }

    function draw(){
      const {rms,key,last}=source;
      const w=graph.clientWidth||740,h=graph.clientHeight||180;
      graph.setAttribute('viewBox','0 0 '+w+' '+h);
      const phone=w<510,compact=document.documentElement.hasAttribute('data-compact-lesson');
      const font=phone?12:compact?Math.min(21,Math.max(15,11*w/Math.max(1,graph.getBoundingClientRect().width))):15;
      graph.style.setProperty('--fft-ink',font+'px');
      const tickH=font*1.65;
      const label=(x,y,s,width)=>'<foreignObject x="'+(x-width/2)+'" y="'+(y-tickH/2)+'" width="'+width+'" height="'+tickH+'"><div class="axis">'+tex(s)+'</div></foreignObject>';
      left=Math.max(font*4.6,w*(compact?106/870:76/840));right=w-Math.max(w*.029,font*1.6);
      const top=tickH*.6,bottom=h-tickH*1.15;
      const x=k=>left+(right-left)*k/limit;
      let peak=0;
      for(let k=0;k<=limit;k++)peak=Math.max(peak,rms[k]);
      const step=10**Math.floor(Math.log10(Math.max(.001,peak)/5));
      const max=Math.max(step,Math.ceil(peak*1.06/step)*step);
      const y=v=>bottom-(bottom-top)*v/max;
      const khz=limit*binHz>3000,scaleHz=khz?1000:1;
      const ticks=phone?(limit%5===0?5:3):5;
      let svg=`<rect class="graticule" x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="4"/>`;
      for(let i=0;i<=ticks;i++){
        const k=i*limit/ticks,px=x(k);
        svg+=`<path class="grid" d="M${px} ${top}V${bottom}"/>`;
        const value=decimal(k*binHz/scaleHz,2);
        svg+=label(Math.min(w-2*font,px),bottom+tickH*.57,value,font*5);
      }
      for(const v of [0,max/2,max]){
        svg+=`<path class="grid" d="M${left} ${y(v)}H${right}"/>`;
        svg+=label(left/2,y(v),format(v,3)+(v===max?unit:''),left-2);
      }
      svg+=label(left*.46,bottom+tickH*.57,'f/\\mathrm{'+(khz?'kHz':'Hz')+'}',left*.9);
      const width=Math.min(10,Math.max(1.3,(right-left)/limit*.44));
      // In the full Nyquist view many bins may share a screen column. Draw its
      // largest line, while keyboard and +/- still move by a single bin.
      let bars='';
      for(let k=0;k<=limit;){
        const column=Math.round(x(k));
        let best=k++;
        while(k<=limit&&Math.round(x(k))===column){if(rms[k]>rms[best])best=k;k++;}
        if(best!==selected&&rms[best]>max*1e-10)
          bars+=`M${x(best).toFixed(2)} ${bottom}V${y(rms[best]).toFixed(2)}`;
      }
      const px=x(selected),py=y(rms[selected]);
      svg+=`<path stroke="${signalColor(key)}" stroke-width="${width}" d="${bars}"/>
        <path class="marker" d="M${px} ${top}V${bottom}"/>
        <path stroke="${color}" stroke-width="${Math.max(width,2.4)}" d="M${px} ${bottom}V${py}"/>
        <circle class="curve-marker" id="fftPoint" fill="${color}" cx="${px}" cy="${py}" r="5"/>`;
      graph.innerHTML=svg;
      const boxes=graph.querySelectorAll('foreignObject');
      const lastTick=boxes[ticks].querySelector('.katex-html').getBoundingClientRect();
      const boundary=graph.getBoundingClientRect();
      if(lastTick.right>boundary.right){
        const shift=(lastTick.right-boundary.right+1)*w/boundary.width;
        boxes[ticks].setAttribute('transform','translate('+(-shift)+' 0)');
      }
      const endX=boxes[ticks].querySelector('.katex-html').getBoundingClientRect().left;
      let prevX=boxes[0].querySelector('.katex-html').getBoundingClientRect().right;
      for(let i=1;i<ticks;i++){
        const box=boxes[i].querySelector('.katex-html').getBoundingClientRect();
        if(box.left<prevX+4||box.right>endX-4)boxes[i].style.visibility='hidden';
        else prevX=box.right;
      }
      graph.setAttribute('aria-valuemin','0');
      graph.setAttribute('aria-valuemax',String(limit));
      graph.setAttribute('aria-valuenow',String(selected));
      graph.setAttribute('aria-valuetext',(selected*binHz).toLocaleString('cs-CZ')+' Hz, '+
        rms[selected].toLocaleString('cs-CZ')+' '+(unit?' '+(symbol==='I'?'A':'V'):''));
      scale.title='Horní mez '+(limit*binHz).toLocaleString('cs-CZ')+' Hz, mez celého spektra '+(last*binHz).toLocaleString('cs-CZ')+' Hz';
    }
    function select(k){
      track='free';wanted=Math.min(limit,Math.max(0,k))*binHz;
      plot();
    }
    function pick(clientX){
      const rect=graph.getBoundingClientRect();
      const position=((clientX-rect.left)*graph.clientWidth/rect.width-left)/(right-left);
      const target=position*limit, radius=limit*3/rect.width;
      const nearest=Math.min(limit,Math.max(0,Math.round(target)));
      let bin=nearest;
      for(let i=Math.max(0,Math.ceil(target-radius));i<=Math.min(limit,Math.floor(target+radius));i++)
        if(source.rms[i]>source.rms[bin])bin=i;
      if(bin!==selected)select(bin);
    }
    let drag;
    graph.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      graph.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,started:e.pointerType==='mouse'};
      if(drag.started)pick(e.clientX);
    };
    graph.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
      if(!drag.started&&Math.max(dx,dy)>=7){
        if(dy>dx){drag=null;return;}
        drag.started=true;
      }
      if(drag.started)pick(e.clientX);
    };
    graph.onpointerup=e=>{
      if(drag?.id===e.pointerId)pick(e.clientX);
      drag=null;
    };
    graph.onpointercancel=graph.onlostpointercapture=()=>{drag=null;};
    graph.onkeydown=e=>{
      const k={ArrowRight:selected+1,ArrowUp:selected+1,ArrowLeft:selected-1,ArrowDown:selected-1,
        Home:0,End:limit,PageUp:selected+10,PageDown:selected-10}[e.key];
      if(k!==undefined){e.preventDefault();select(k);}
    };
    toggle.onclick=()=>{
      active=!active;
      $('channelMenu').open=false;
      $('channelMenu').hidden=active;
      $('scopeZero').hidden=active;
      picker.hidden=$('fftPanel').hidden=$('fftPoles').hidden=!active;
      scope.classList.toggle('fft-active',active);
      toggle.setAttribute('aria-pressed',String(active));
      if(!active){source=null;wave=null;kernel=null;}
      plot();
    };
    picker.onchange=scale.onchange=plot;
    $('fftCycle').onclick=lastCycle;
    $('fftPrev').onclick=()=>select(selected-1);
    $('fftNext').onclick=()=>select(selected+1);
    $('fftFundamental').onclick=()=>{track='base';plot();};
    $('fftCarrier').onclick=()=>{
      if(scale.value==='low'&&limit*binHz<p.carrier)scale.value='auto';
      track='carrier';plot();
    };
    addGuide($,tex);
    return {get active(){return active;},channel,measure,extrema,legend,valueAt:j=>wave[j],color};
  }

  function addGuide($,tex){
    const target=$('story').querySelector('#loadTheory');
    target.insertAdjacentHTML('beforebegin',`
      <section id="fftGuide"><h3>FFT • Kam se ztratí nosná?</h3>
      <p>Zvolte bipolární PWM a zátěž RL. Nastavte výstupní frekvenci ${tex('f_1=50\\,\\mathrm{Hz}')},
      spínací frekvenci ${tex('f_s=500\\,\\mathrm{Hz}')} a hloubku modulace ${tex('80\\,\\%')}.
      Zapněte <b>FFT</b>, ponechte napětí zátěže a stiskněte <b>Poslední perioda</b>. Tlačítkem <b>Základní</b>
      vyberte první harmonickou. Oranžová křivka v osciloskopu ukazuje její průběh. Porovnejte jej s pulzy napětí.</p>
      <p>Stiskněte <b>Nosná</b>. Pod schématem odečtěte efektivní hodnoty vybrané složky
      obou pólových napětí ${tex('U_a,U_b')} proti záporné sběrnici a velikost jejich fázového rozdílu ${tex('\\Delta\\varphi')}.
      Levý pól měříte na ${tex('V_4')}, pravý na ${tex('V_2')}. Na zátěži se napětí odečítají.</p>
      <p>${tex('u=u_a-u_b,\\quad U=|\\overline U_a-\\overline U_b|')}</p>
      <p>Při bipolární PWM mají obě složky na ${tex('500\\,\\mathrm{Hz}')} opačnou fázi, takže se jejich velikosti na zátěži sečtou.
      Přepněte na unipolární PWM. Obě větve stále spínají, ale stejně velké soufázové složky se nyní v rozdílu vyruší.
      Zkuste vybrat levý a pravý pól jednotlivě. Na výstupu najděte postranní složky u dvojnásobku spínací frekvence
      ${tex('2f_s\\pm f_1')}. Zůstala základní harmonická stejná?</p>
      <p>Přepněte na proud zátěže. Změňte řízení zpět na bipolární a sledujte zvlnění i celkové harmonické zkreslení
      ${tex('\\mathrm{THD}_I')}. Zopakujte pokus s větší indukčností. Pro sinusovou složku o frekvenci ${tex('f')}
      je velikost impedance ${tex('|Z|=\\sqrt{R^2+(2\\pi f L)^2}')}. Indukčnost tak omezuje především vysokofrekvenční složky proudu.
      Při čistě odporové zátěži zůstane poměr složek proudu stejný jako u napětí.</p>
      <h3>Jak odečítat spektrum</h3>
      <p>Vyberte čáru dotykem, tažením nebo šipkami. Tlačítka − a + posouvají výběr po jedné složce. Výška čáry udává
      efektivní hodnotu složky ve stejných jednotkách jako horní průběh. Výběr kanálu platí jen při zapnuté FFT.
      Celé spektrum sahá až k polovině vzorkovací frekvence. U hustých čar vidíte v každém sloupci nejsilnější složku.</p>
      <p>Rychlá Fourierova transformace zpracuje ${tex('N')} rovnoměrných vzorků viditelného úseku délky ${tex('T')}
      bez pravého krajního bodu. Frekvenční krok je ${tex('\\Delta f=1/T')}. Změňte časovou základnu tak, aby
      výřez obsahoval necelou periodu. Při periodickém opakování úseku vzniká na hranici nespojitost a energie jedné
      složky se rozloží do více čar. Totéž zkuste s výřezem přes skok zadání. Základní a Nosná vybírají nejbližší čáru.</p>
      <p>${tex('X')} označuje měřenou veličinu, ${tex('X_{\\text{ef}}')} její celkovou efektivní hodnotu,
      ${tex('X_0')} velikost stejnosměrné složky a ${tex('X_f')} efektivní hodnotu čáry na frekvenci ${tex('f')}.
      Pokud se do výřezu vejde celý počet výstupních period, zobrazí se u harmonických řád ${tex('\\mu=f/f_1')}.
      U stejnosměrné složky i na polovině vzorkovací frekvence se započítává jen jedna spektrální čára.</p>
      <p>${tex('\\mathrm{THD}_X=\\frac{\\sqrt{\\sum_{\\mu=2}^{\\mu_{\\max}}X_\\mu^2}}{X_1}\\,100\\,\\%')}</p>
      <p>Součet zahrnuje všechny vyšší harmonické až do meze vzorkování bez ohledu na nastavený rozsah grafu.
      Údaj se zobrazí při celém počtu výstupních period, nenulové základní harmonické a u PWM při celočíselném
      poměru ${tex('f_s/f_1')}. Pro posouzení ustáleného stavu vynechte rozběh. Výsledek platí pro vzorkovaný průběh modelu.
      Velmi rychlé změny mezi vzorky výpočet nerozliší.</p></section>`);
  }
  return {mount,transform};
})();
