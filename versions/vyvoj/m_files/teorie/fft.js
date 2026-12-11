'use strict';
(() => {
  const el=id=>document.getElementById(id);
  const N=64, tau=2*Math.PI, fundamental=50;
  const palette=['#89724c','#177e82','#426aa3','#ad6436','#8763a1','#357685','#b27426','#875268'];
  const highlight="#000000";
  const color=k=>palette[k%palette.length];
  const format=n=>(Math.abs(n)<.00005?0:n).toLocaleString('cs-CZ',{maximumFractionDigits:3,useGrouping:false}).replace(',','{,}');
  const formulas=new Map();
  function math(tex){
    if(!formulas.has(tex))formulas.set(tex,katex.renderToString(tex));
    return formulas.get(tex);
  }
  function label(x,y,tex,w=85){
    return `<foreignObject x="${x-w/2}" y="${y}" width="${w}" height="32"><div class="axis-label" xmlns="http://www.w3.org/1999/xhtml">${math(tex)}</div></foreignObject>`;
  }
  // Radix-2 Cooley–Tukey FFT. Keep the complex phase for synthesis.
  function fft(samples){
    if(samples.length===1)return [[samples[0],0]];
    const even=fft(samples.filter((_,i)=>i%2===0)),odd=fft(samples.filter((_,i)=>i%2===1));
    const output=Array(samples.length);
    even.forEach(([re,im],k)=>{
      const angle=-tau*k/samples.length,[a,b]=odd[k];
      const real=a*Math.cos(angle)-b*Math.sin(angle),imag=a*Math.sin(angle)+b*Math.cos(angle);
      output[k]=[re+real,im+imag];output[k+even.length]=[re-real,im-imag];
    });
    return output;
  }
  const homeYaw=.8,homeElevation=.22;
  let yaw=homeYaw,elevation=homeElevation;
  let samples=[],bins=[],active=[];
  const value=(c,t)=>c.amplitude*Math.cos(tau*c.k*t+c.phase);
  function analyze(){
    const delay=Number(el('delay').value);
    el('delayValue').innerHTML=math(format(delay*1000/(N*fundamental))+'\\,\\mathrm{ms}');
    samples=Array.from({length:N},(_,i)=>{
      const angle=tau*((i-delay+N)%N)/N;
      switch(el('wave').value){
        case 'rich':return [1,.58,.38,.26,.19,.14,.1].reduce((u,a,j)=>u+a*Math.sin((2*j+1)*angle+.24*j),0);
        case 'sine':return .55+Math.sin(angle);
        case 'square':return (i-delay+N)%N<N/2?1:-1;
        case 'triangle':return 2*Math.asin(Math.sin(angle))/Math.PI;
        default:return Math.cos(angle-.8)+.55*Math.cos(3*angle+.5)+.28*Math.cos(5*angle-1.2);
      }
    });
    bins=fft(samples).slice(0,N/2+1).map(([re,im],k)=>({
      k,amplitude:Math.hypot(re,im)*(k===0||k===N/2?1:2)/N,phase:Math.atan2(im,re)
    }));
    const available=bins.filter(c=>c.amplitude>1e-10);
    const wave=el('wave').value,limit=el('limit');
    limit.disabled=wave!=='square'&&wave!=='triangle';
    const highest=limit.disabled?available[available.length-1].k:16;
    limit.max=highest;
    if(limit.disabled||limit.dataset.preset!==wave)limit.value=highest;
    limit.dataset.preset=wave;
    active=available.filter(c=>c.k<=Number(limit.value));
    samples=samples.map((_,i)=>active.reduce((u,c)=>u+value(c,i/N),0));
    const previous=Number(el('component').value);
    el('component').innerHTML=active.map(c=>`<option value="${c.k}">${c.k===0?"DC · 0 Hz":c.k*fundamental+" Hz"}</option>`).join('');
    el('component').value=active.some(c=>c.k===previous)?previous:active[0].k;
    draw();
  }
  function line(x,y,X,Y,stroke,width=1,dash=''){
    return `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  }
  function axis(start,end){
    const dx=end[0]-start[0],dy=end[1]-start[1],length=Math.hypot(dx,dy);
    if(length<1)return '';
    const x=dx/length,y=dy/length,bx=end[0]-7*x,by=end[1]-7*y;
    return line(...start,bx,by,'#788f8b',1.4)+'<polygon fill="#788f8b" points="'+
      [end,[bx-3*y,by+3*x],[bx+3*y,by-3*x]].join(' ')+'"/>';
  }
  // The two upright planes meet at the end of the measured time interval.
  // Time runs along the left face, frequency along the right face, volts upwards.
  let hoverBin=null;
  function spatialScene(progress,selected){
    const highest=Math.max(5,...active.map(c=>c.k));
    const included=active;
    const position=progress*included.length;
    const weights=active.map(c=>{const i=included.indexOf(c);if(i<0)return 0;const f=Math.max(0,Math.min(1,position-i));return f*f*(3-2*f);});
    const cy=Math.cos(yaw),sy=Math.sin(yaw),ce=Math.cos(elevation),se=Math.sin(elevation);
    const extent=Math.abs(cy)+Math.abs(sy);
    const fit=Math.min(1,340/(750*extent*Math.abs(se)+218*ce));
    const point=(t,k,u)=>{
      const time=(t-.5)*750,frequency=(k/highest-.5)*750;
      return [636+fit*(time*cy+frequency*sy),195+fit*((time*sy-frequency*cy)*se-54*u*ce)];
    };
    const edge=(a,b,stroke,width=1,dash='')=>line(...a,...b,stroke,width,dash);
    function trace(k,fn,stroke,width,opacity=1,halo=false,bin=null){
      const pts=Array.from({length:321},(_,i)=>point(i/320,k,fn(i/320)).map(v=>v.toFixed(2)).join(','));
      const geometry='points="'+pts.join(' ')+'" fill="none" stroke-linejoin="round" stroke-linecap="round"';
      const outline=halo?'<polyline '+geometry+' stroke="white" stroke-width="'+(width+2.4)+'" pointer-events="none"/>':'';
      const hit=bin===null?'':'<polyline '+geometry+' data-bin="'+bin+'" stroke="transparent" stroke-width="14" pointer-events="stroke"/>';
      return outline+'<polyline '+geometry+' stroke="'+stroke+'" stroke-width="'+width+'" opacity="'+opacity+'"/>'+hit;
    }
    let drawing='',foreground='';
    const timePoint=(t,u)=>point(t,0,u),freqPoint=(k,a)=>point(1,k,a);
    drawing+=axis(timePoint(0,-1.65),timePoint(0,1.88));
    drawing+=axis(timePoint(0,-1.65),timePoint(1.04,-1.65));
    drawing+=axis(freqPoint(0,0),freqPoint(highest*1.035,0));
    for(const u of [-1,0,1]){
      drawing+=edge(timePoint(0,u),timePoint(u ? .012 : 1,u),'#a2b3ac');
      const [x,y]=timePoint(0,u);
      drawing+=label(x-27,y-11,format(u),45);
    }
    for(const ms of [0,5,10,15,20]){
      drawing+=edge(timePoint(ms/20,-1.65),timePoint(ms/20,-1.53),'#879d98');
      const [x,y]=timePoint(ms/20,-1.65);
      drawing+=label(x-4,y+1,String(ms),40);
    }
    const [ux,uy]=timePoint(0,1.8),[tx,ty]=timePoint(1.04,-1.65);
    drawing+=label(ux-19,uy-24,'u\\,(\\mathrm V)',85)+label(tx,Math.min(388,ty+23),'t\\,(\\mathrm{ms})',95);
    const tickStep=highest>16?4:highest>8?2:1;
    for(let k=0;k<=highest;k+=tickStep){
      drawing+=edge(freqPoint(k,0),freqPoint(k,.095),'#879d98');
      const [x,y]=freqPoint(k,0);
      if(k||active.some(c=>c.k===0))drawing+=label(x+8,y+4,String(k*fundamental),62);
    }
    const [fx,fy]=freqPoint(highest,0);
    drawing+=label(fx+36,fy+18,'f\\,(\\mathrm{Hz})',100);
    // The front plane is the residual. On every sample the released contributions
    // plus this residual equal the original voltage at every slider position.
    const remaining=t=>active.reduce((sum,c,i)=>sum+(1-weights[i])*value(c,t),0);
    for(let i=active.length-1;i>=0;i--){
      const c=active[i],weight=weights[i],ink=color(c.k);
      drawing+=edge(freqPoint(c.k,0),freqPoint(c.k,c.amplitude),'#c5ceca',2,'2 4');
      drawing+='<g data-bin="'+c.k+'">'+edge(freqPoint(c.k,0),freqPoint(c.k,c.amplitude),'transparent',15)+'</g>';
      if(weight===0){
        if(hoverBin===c.k)foreground=trace(c.k,t=>value(c,t),highlight,2.4,1,true,c.k);
        continue;
      }
      const depth=weight*c.k;
      const released=t=>weight*value(c,t);
      if(weight<1){
        // Corresponding points on both curves share the same time coordinate.
        for(const t of [.125,.375,.625,.875]){
          drawing+=edge(point(t,0,released(t)),point(t,depth,released(t)),ink,1,'4 6');
        }
        drawing+=trace(0,released,ink,1.5,.38);
      }
      drawing+=edge(point(0,depth,0),point(1,depth,0),'#adbdb7',1,'3 5');
      if(selected===c.k)foreground=trace(depth,released,highlight,2.4,1,true,c.k);
      else drawing+=trace(depth,released,ink,1.35,.85,false,c.k);
      drawing+=edge(freqPoint(c.k,0),freqPoint(c.k,c.amplitude*weight),selected===c.k?highlight:ink,selected===c.k?2.8:1.6);
      const [x,y]=freqPoint(c.k,c.amplitude*weight);
      drawing+='<circle cx="'+x+'" cy="'+y+'" data-bin="'+c.k+'" r="3" fill="'+(selected===c.k?highlight:ink)+'"/>';
    }
    const original=t=>active.reduce((sum,c)=>sum+value(c,t),0);
    if(progress>0)drawing+=trace(0,original,'#8e495e',1.45,.8);
    drawing+=trace(0,remaining,'#075e5b',2.1,1);
    samples.forEach((v,i)=>{
      const [x,y]=timePoint(i/N,v);
      drawing+='<circle cx="'+x+'" cy="'+y+'" r="1.9" fill="#89485f"/>';
    });
    const current=included[Math.floor(position)];
    const caption=!included.length?'Žádná složka ve zvoleném rozsahu':progress===0?'Složený signál · '+included.length+(included.length===1?' složka':included.length<5?' složky':' složek'):progress===1?(included.length===active.length?'Úplný rozklad':'Zbytek po odečtení složek'):'Odděluje se '+current.k*fundamental+' Hz';
    el('separation').textContent=caption;
    return drawing+foreground;
  }

  function draw(){
    hideTip();
    const selected=Number(el('component').value),progress=Number(el('fold').value)/1000;
    el('limitValue').innerHTML=math(el('limit').value+'/'+el('limit').max);
    el('scene').innerHTML=spatialScene(progress,selected);
    let spectrum='';
    const baseline=115,barScale=68,barX=k=>75+k*35;
    for(const amp of [0,.5,1,1.5]){
      spectrum+=line(66,baseline-barScale*amp,1215,baseline-barScale*amp,'#d4dfd8')+label(34,baseline-barScale*amp-10,format(amp),60);
    }
    bins.forEach(c=>{
      const X=barX(c.k),top=baseline-barScale*c.amplitude;
      if(active.includes(c))spectrum+=`<g data-spectrum-order="${c.k}" color="${c.k===selected?highlight:color(c.k)}">`+line(X,baseline,X,top,'currentColor',3)+`<circle cx="${X}" cy="${top}" r="4" fill="currentColor"/></g>`;
      if(c.k%4===0)spectrum+=label(X,124,String(c.k*fundamental),64);
      if(active.includes(c))spectrum+=`<rect data-bin="${c.k}" x="${X-16}" y="5" width="32" height="112" fill="transparent"/>`;
    });
    el('spectrum').innerHTML=spectrum+axis([66,baseline],[66,3])+axis([66,baseline],[1228,baseline])+label(66,-22,'A_{\\mu}\\,(\\mathrm V)')+label(1267,103,'f\\,(\\mathrm{Hz})',78);
    const c=bins[selected];
    el('reading').innerHTML=math('\\mu='+c.k+',\\quad A_{\\mu}='+format(c.amplitude)+'\\,\\mathrm V,\\quad \\varphi_{\\mu}='+format(c.phase*180/Math.PI)+'^\\circ');
    el('amount').innerHTML=math(String(Math.round(progress*100))+'\\,\\%');
  }
  el('component').onchange=draw;
  el('spectrum').onclick=e=>{
    const k=e.target.dataset.bin;
    if(k!==undefined&&active.some(c=>c.k===Number(k))){el('component').value=k;draw();}
  };
  const scene=el('scene');
  let drag=null;
  const tip=el('componentTip');
  function hideTip(){tip.hidden=true;}
  function hover(e){
    const target=e.target.closest('[data-bin]');
    if(drag||!target||e.pointerType==='touch'){hideTip();return;}
    const c=bins[Number(target.dataset.bin)];
    if(tip.hidden||tip.dataset.bin!==target.dataset.bin){
      tip.dataset.bin=target.dataset.bin;
      tip.innerHTML=math(String(c.k*fundamental)+'\\,\\mathrm{Hz}')+' · '+math('A='+format(c.amplitude)+'\\,\\mathrm V')+
        (c.k?' · '+math('\\varphi='+format(c.phase*180/Math.PI)+'^\\circ'):' · DC');
      tip.hidden=false;
    }
    tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,e.clientX+14))+'px';
    tip.style.top=(e.clientY+18+tip.offsetHeight<innerHeight?e.clientY+18:Math.max(4,e.clientY-tip.offsetHeight-8))+'px';
  }
  function previewBin(event){
    const hit=event.target.closest('[data-bin]');
    const bin=hit?Number(hit.dataset.bin):null;
    if(bin!==hoverBin){
      hoverBin=bin;
      const focused=bin??+el('component').value;
      scene.innerHTML=spatialScene(+el('fold').value/1000,focused);
      el('spectrum').querySelectorAll('[data-spectrum-order]').forEach(node=>{
        const k=Number(node.dataset.spectrumOrder);node.setAttribute('color',k===focused?highlight:color(k));
      });
      el('spectrum').querySelectorAll('[data-bin]').forEach(node=>{
        node.setAttribute('fill',Number(node.dataset.bin)===bin?'rgba(0,0,0,.10)':'transparent');
      });
    }
    hover(event);
  }
  el('spectrum').onpointermove=previewBin;
  scene.onpointerleave=el('spectrum').onpointerleave=()=>{if(hoverBin!==null){hoverBin=null;draw();}else hideTip();};
  function turn(dx,dy){
    yaw-=dx*.006;
    elevation=Math.max(-1.15,Math.min(1.15,elevation+dy*.005));
    scene.innerHTML=spatialScene(+el('fold').value/1000,+el('component').value);
  }
  scene.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    if(hoverBin!==null){hoverBin=null;draw();}else hideTip();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    scene.setPointerCapture(e.pointerId);
  };
  scene.onpointermove=e=>{
    if(!drag){previewBin(e);return;}
    if(drag.id!==e.pointerId)return;
    turn(e.clientX-drag.x,e.clientY-drag.y);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
  scene.onkeydown=e=>{
    const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(d){e.preventDefault();turn(...d);}
  };
  el('homeView').onclick=()=>{yaw=homeYaw;elevation=homeElevation;draw();};
  el('limit').oninput=analyze;
  el('fold').oninput=()=>{
    const slider=el('fold'),steps=active.length||1;
    const snap=Math.round(Math.round(slider.value*steps/1000)*1000/steps);
    if(Math.abs(slider.value-snap)<=5)slider.value=snap;
    draw();
  };
  el('fold').onkeydown=e=>{
    const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
    if(direction){e.preventDefault();el('fold').value=Number(el('fold').value)+direction*10;el('fold').oninput();}
  };
  el('wave').onchange=()=>{el('fold').value=0;analyze();};
  el('delay').oninput=analyze;
  el('guide').onclick=()=>document.querySelector('dialog').showModal();
  el('story').innerHTML=String.raw`<h3>Jak vznikl průběh vlevo?</h3><p>Začněte obdélníkovým průběhem. Tažením myši otáčejte scénu. Tlačítkem Výchozí pohled obnovíte počáteční natočení. Vlevo jsou vzorky napětí za jednu periodu. Čas běží po časové ose směrem ke společné hraně. Směrem do hloubky roste frekvence. Každá sinusoida leží na hloubce své frekvence a probíhá rovnoběžně s časovou osou. Na frekvenční ose odečtete její amplitudu jako výšku barevné čáry. Spočítejte její kmity a najděte odpovídající čáru ve spektru. Za $20\,\mathrm{ms}$ vykoná složka $150\,\mathrm{Hz}$ tři kmity. Ukázáním na sinusoidu nebo její spektrální čáru odečtete amplitudu a fázi pro kosinový zápis.</p><h3>Oddělte složku a sledujte zbytek</h3><p>Najeďte na sloupec spektra a porovnejte frekvenci s počtem period příslušné složky v rozkladu. Kliknutím uložíte výběr pro odečet.</p><p>Táhněte doprava. Jak barevná sinusoida vystupuje z přední roviny, její příspěvek současně ubývá ze zeleného průběhu. V každém okamžiku je původní napětí součtem zbytku a oddělených složek. Táhněte zpět a sledujte jejich návrat. U obdélníku nastavte nejvyšší řád na pět. Výsledný průběh se skládá z první, třetí a páté harmonické. Přechod na šestý řád jej nezmění, sedmý řád přidá další sinusoidu. Při úplném rozkladu klesne zbytek na nulu.</p><h3>Co ovlivňuje tvar?</h3><p>U obdélníku sledujte, jak vyšší liché harmonické zpřesňují hranu. Mezi vzorky vidíte součet konečného počtu sinusoid. U trojúhelníku začněte prvním řádem. Uvidíte jedinou sinusoidu. Přidejte třetí a pátou harmonickou a sledujte, jak se narovnávají boky a zostřují vrcholy. Sudý řád průběh nezmění. Zvolte sinus s posunutou nulou: čára při $0\,\mathrm{Hz}$ představuje střední hodnotu. Nakonec změňte časový posun. Výšky čar zůstanou stejné, ale fáze jednotlivých harmonických i časový průběh se změní.</p><h3>Co počítá FFT?</h3><p>Z jedné periody bereme $N=64$ rovnoměrných vzorků, tedy $f_s=3200\,\mathrm{Hz}$. FFT je rychlý algoritmus pro diskrétní Fourierovu transformaci. Její komplexní koeficienty určují amplitudy a fáze. Rozteč čar je $f_s/N=50\,\mathrm{Hz}$. Pro reálné napětí stačí jednostranné spektrum až do $f_s/2$. Výšky čar udávají špičkové amplitudy ve voltech. Složka řádu $\mu$ přispívá napětím $A_\mu\cos(2\pi\mu f_1t+\varphi_\mu)$.</p><p>Prostorové zobrazení podle <a href="https://www.nti-audio.com/en/support/know-how/fast-fourier-transformation-fft" target="_blank" rel="noopener">NTi Audio · Fast Fourier Transformation FFT</a>. Další interaktivní výklad: <a href="https://www.jezzamon.com/fourier/" target="_blank" rel="noopener">Jez Swanson · An Interactive Introduction to Fourier Transforms</a>.</p>`.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex));
  analyze();
})();
