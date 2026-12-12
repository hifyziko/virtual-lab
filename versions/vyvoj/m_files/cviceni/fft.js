(() => {
  'use strict';
  const N=64, f1=50, T=1000/f1, tau=2*Math.PI;
  // Složitější signál z teorie/fft.js. Stejná vzorkovací frekvence i fáze.
  const source=[1,.58,.38,.26,.19,.14,.10].map((a,j)=>({mu:2*j+1,a,phase:.24*j}));
  const games=[
    [{out:[7]}, {out:[3,11]}, {out:[5,9],back:13}],
    [{out:[5]}, {out:[7,13]}, {out:[3,11],back:9}],
    [{out:[9]}, {out:[5,11]}, {out:[7,13],back:3}],
    [{out:[3]}, {out:[5,9]}, {out:[3,13],back:7}],
    [{out:[11]}, {out:[3,7]}, {out:[9,13],back:5}]
  ];
  const fmt=(v,n=2)=>(Math.abs(v)<1e-8?0:v).toFixed(n).replace('.',',').replace('-','−');
  const math=(tex,plain)=>window.katex?window.katex.renderToString(tex,{throwOnError:false}):plain;
  const style='<style>'+
    '.lfft{height:100%;min-height:0;display:grid;grid-template-rows:auto minmax(0,1.8fr) auto minmax(0,1fr);color:#173344;font-variant-numeric:tabular-nums;line-height:1.2}'+
    '.lfft .lf-row{display:flex;align-items:center;gap:clamp(10px,1.4vw,25px);padding:3px 12px;min-height:2.55em;white-space:nowrap}'+
    '.lfft .lf-row strong{font-size:max(18px,1em);font-weight:650}'+
    '.lfft .lf-legend{display:inline-flex;align-items:center;gap:.45em;font-weight:600}'+
    '.lfft .lf-legend:before{content:"";width:2.1em;border-top:3px solid currentColor}'+
    '.lfft .lf-goal{color:#315eac}.lfft .lf-goal:before{border-top-style:dashed}.lfft .lf-real{color:#007e6c}'+
    '.lfft .lf-trial{color:#000}.lfft .lf-trial.idle{visibility:hidden}'+
    '.lfft .lf-metric{margin-left:auto;display:inline-flex;align-items:baseline;gap:.55em}'+
    '.lfft .lf-value{min-width:4.7em;font-weight:700;color:#007e6c}.lfft .lf-line{min-height:0;position:relative}'+
    '.lfft .lf-line canvas{width:100%;height:100%;display:block;cursor:crosshair;touch-action:none}'+
    '.lfft .lf-sub{border-top:1px solid #d5e3de;padding-top:5px}.lfft .lf-instruction{margin-left:auto;color:#48626f}'+
    '.lfft .lf-next[hidden]{display:none}.lfft .lf-next{margin-left:auto}'+
    '.lfft .lf-grid{min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));padding:0 12px 4px;gap:0}'+
    '.lfft button.lf-bar{box-sizing:border-box;min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;gap:0;position:relative;align-items:stretch;width:100%;height:100%;color:#173344;padding:0 0 2px;background:none;border:0;border-radius:6px;box-shadow:none;font:inherit;line-height:1.16;cursor:pointer;touch-action:manipulation;transform:none}'+
    '.lfft button.lf-bar:focus-visible{outline:2px solid #315eac;outline-offset:-2px}'+
    '.lfft .lf-bar .lf-slot{display:flex;flex-direction:column;justify-content:end;align-items:center;border-bottom:1px solid #94b5af;min-height:0;background:linear-gradient(to top,transparent calc(50% - .5px),#e3eeeb 50%,transparent calc(50% + .5px))}'+
    '.lfft .lf-height{display:block;width:46%;height:calc((100% - 1.5em) * var(--amp));min-height:3px;background:linear-gradient(#078e7b,#087b70);box-shadow:inset 0 2px #026d60;border-radius:4px 4px 0 0}'+
    '.lfft .lf-number{line-height:1.38;color:#006956}.lfft .lf-bar .katex{font-size:1.08em}'+
    '.lfft .lf-mu{padding-top:3px;font-weight:600}.lfft .lf-hz{color:#415e6c}'+
    '.lfft .lf-bar[aria-pressed=false] .lf-height{background:repeating-linear-gradient(135deg,#fff 0 5px,#dfebe8 5px 8px);border:1.5px dashed #79948e;border-bottom:none;box-sizing:border-box;box-shadow:none}'+
    '.lfft .lf-bar[aria-pressed=false] .lf-number{color:#7a3851;font-weight:600}'+
    '.lfft .lf-bar.lf-over{background:#edf4f3;color:#000}.lfft .lf-over .lf-height{outline:2px solid #000;outline-offset:-1px}.lfft .lf-over .lf-mu{color:#000}'+
    '.lfft .lf-toggle{min-width:8.6em}.lfft .lf-toggle[aria-pressed=true],.lfft .lf-toggle[aria-pressed=true]:hover{color:#fff;background:#315eac;border-color:#315eac}'+
    '@media(max-height:660px){.lfft{grid-template-rows:auto minmax(0,1.4fr) auto minmax(0,1fr)}}'+
    '@media(max-width:1000px){.lfft .lf-row{gap:9px;padding-inline:5px}.lfft .lf-grid{padding-inline:3px}.lfft .lf-legend:before{width:1.4em}.lfft .lf-trial.idle{display:none}}'+
  '</style>';

  lesson({
    id:'fft',source:'em21-fft',title:'Odruš signál',variants:games.length,
    topic:'FFT · Rozklad a skládání signálu',intro:'Najdi rušivé složky ve spektru.',
    help(variant=0){
      const game=games[variant%games.length];
      const hz=orders=>orders.map(mu=>'$'+mu*f1+'\\,\\mathrm{Hz}$').join(' a ');
      return '<h3>Jak číst průběhy</h3>'+
      '<p>Modrá čárkovaná křivka je zadaný průběh. Zelená ukazuje součet zapnutých harmonických. Přejeď přes sloupec ve spektru. Černá křivka předvede, jak by se změnil výstup. Kliknutím změnu potvrdíš. Stejně funguje přechod klávesou Tab a potvrzení mezerníkem.</p>'+
      '<p>Tlačítkem <b>Rozdíl</b> zobrazíš odchylku výstupu od cíle. Pokud zbývá jediná sinusovka, přetáhni myš mezi dvěma sousedními maximy. Změříš periodu a z ní určíš frekvenci jako $1/\\Delta t$. Vypnuté sloupce jsou šrafované. Kliknutím na ně můžeš složku vrátit.</p>'+
      '<h3>Co měříš</h3><p>Za jednu periodu $T=20\\,\\mathrm{ms}$ vykoná harmonická řádu $\\mu$ právě $\\mu$ kmitů. Její frekvence je $f_\\mu=\\mu\\cdot50\\,\\mathrm{Hz}$. Ve spektru jsou pouze nenulové složky vstupu, sloupce udávají jejich amplitudy.</p>'+
      '<p>Efektivní chyba je $\\sqrt{\\frac1{64}\\sum_{i=0}^{63}(u_i-u_{\\text{cíl},i})^2}$. Každé vyřazení zachová fáze a amplitudy ostatních složek. Ideální odrušení je tu možné díky známému cíli a samostatným rušivým frekvencím.</p>'+
      '<details><summary>Ukázat řešení</summary><p>Zapni rozdíl. Když v něm zbývá jediná sinusovka, spočítej její kmity za celou šířku grafu. Ve spektru najdi stejný řád a ověř, že černý náhled leží na nule. U složitějšího rozdílu nejprve hledej největší pokles chyby.</p>'+
      '<p>V prvním kroku vyřaď složku '+hz(game[0].out)+'. Ve druhém vyřaď '+hz(game[1].out)+'. Ve třetím vrať '+hz([game[2].back])+' a vyřaď '+hz(game[2].out)+'.</p></details>'+
      '<h3>Tip pro výuku</h3><p>Nech studenty nejdřív odhadnout, zda stačí vypnout nejvyšší frekvenci. Zkus to a porovnej chybu se stavem před zásahem. Pak spočítejte kmity v rozdílu a ověřte předpověď v náhledu. Ve třetím kroku ukaž, že i malá vysokofrekvenční složka může patřit k užitečnému signálu.</p>';
    },
    mount({root,step,feedback,variant=0}){
      const game=games[variant%games.length], last=game.length-1;
      const bins=source.map(c=>({...c,phase:c.phase-tau*c.mu*((variant%games.length)*3)/N}));
      const full=(1<<bins.length)-1;
      const bit=j=>1<<j;
      const bitOf=mu=>bit((mu-1)/2);
      const samples=bins.map(({mu,a,phase})=>Array.from({length:N},(_,i)=>a*Math.sin(tau*mu*i/N+phase)));
      const wave=(mask,t)=>bins.reduce((s,c,j)=>s+((mask&bit(j))?c.a*Math.sin(tau*c.mu*t/T+c.phase):0),0);
      let level=0,active,goal,over=-1,delta=false,cursor=null,measure=null;
      function error(mask){
        let sq=0;
        for(let i=0;i<N;i++){
          let d=0;
          for(let j=0;j<bins.length;j++)d+=samples[j][i]*(((mask>>j)&1)-((goal>>j)&1));
          sq+=d*d;
        }
        return Math.sqrt(sq/N);
      }
      const volts=x=>fmt(x,3)+' V';
      root.innerHTML=style+'<div class="lfft">'+
        '<div class="lf-row"><span class="lf-legend lf-goal">Cíl</span><span class="lf-legend lf-real">Výstup</span>'+
        '<span class="lf-legend lf-trial idle">Náhled</span>'+
        '<span class="lf-metric">Efektivní chyba <strong class="lf-value"></strong></span>'+
        '<button type="button" class="lf-toggle" aria-pressed="false">Rozdíl</button></div>'+
        '<div class="lf-line"><canvas role="img" aria-label="Průběh napětí za jednu periodu, od nuly do dvaceti milisekund"></canvas></div>'+
        '<div class="lf-row lf-sub"><strong>Spektrum vstupu</strong><span class="lf-instruction"></span>'+
        '<button type="button" class="primary lf-next" hidden>Další krok →</button></div>'+
        '<div class="lf-grid">'+bins.map(({mu,a},j)=>
          '<button class="lf-bar" type="button" data-mu="'+mu+'" style="--amp:'+a+'">'+
          '<span class="lf-slot"><span class="lf-number"></span><span class="lf-height"></span></span>'+
          '<span class="lf-mu">'+math('\\mu = '+mu,'μ = '+mu)+'</span>'+
          '<span class="lf-hz">'+math((mu*f1)+'\\,\\mathrm{Hz}',(mu*f1)+' Hz')+'</span></button>').join('')+'</div></div>';
      const find=q=>root.querySelector(q);
      const canvas=find('canvas'), ctx=canvas.getContext('2d'),toggle=find('.lf-toggle'),next=find('.lf-next');
      const buttons=[...root.querySelectorAll('.lf-bar')];
      const labels=bins.map(({a})=>math(fmt(a).replace(',','{,}')+'\\,\\mathrm{V}',fmt(a)+' V'));
      let left=0,right=1;
      function draw(){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        const dpr=window.devicePixelRatio||1;
        if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
          canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        }
        ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        ctx.clearRect(0,0,w,h);
        const size=Math.max(16,Math.min(22,Math.round(w/80)));
        const blue='#315eac',green='#007e6c',black='#000',muted='#48626f';
        const top=size*.8,bottom=h-1.85*size;
        left=size*4.3;right=w-size*1.35;
        const X=t=>left+(right-left)*t/T;
        const candidate=over>=0?active^bit(over):active;
        const trace=(mask,t)=>wave(mask,t)-(delta?wave(goal,t):0);
        // Součet amplitud rozdílových složek ohraničí i špičky mezi vzorky.
        const bound=mask=>bins.reduce((s,c,j)=>s+(((mask^goal)&bit(j))?c.a:0),0);
        const limit=delta?[.2,.4,.6,.8,1,1.5,2,3].find(v=>v>=Math.max(bound(active),bound(candidate))):2;
        const Y=v=>top+(bottom-top)*(.5-v/(2*limit));
        function label(s,x,y,align='center',color=muted){
          ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=size+'px "Segoe UI",sans-serif';ctx.fillText(s,x,y);
        }
        function line(x,y,x2,y2,color,width=1){
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
        }
        ctx.fillStyle='#f8fbfa';ctx.fillRect(left,top,right-left,bottom-top);
        ctx.lineCap='round';ctx.lineJoin='round';
        for(let t=1;t<20;t+=2)line(X(t),top,X(t),bottom,'#e7efec',.8);
        for(let t=0;t<=20;t+=2){
          line(X(t),top,X(t),bottom,'#d7e5e1');
          label(String(t),X(t),bottom+size);
        }
        for(let i=-2;i<=2;i++){
          const v=i*limit/2;
          line(left,Y(v),right,Y(v),v?'#d7e5e1':'#9ab5ad',v?1:1.4);
          label(fmt(v,2).replace(/,00$/,'').replace(/(,\d)0$/,'$1'),left-10,Y(v),'right');
        }
        ctx.save();ctx.translate(size*.95,Y(0));ctx.rotate(-Math.PI/2);label(delta?'Rozdíl (V)':'Napětí (V)',0,0);ctx.restore();
        label('t (ms)',X(19),bottom+size);
        ctx.save();ctx.beginPath();ctx.rect(left,top-3,right-left,bottom-top+6);ctx.clip();
        const steps=Math.max(640,Math.ceil(right-left));
        function curve(mask){
          const path=new Path2D();
          for(let i=0;i<=steps;i++){
            const t=T*i/steps;path.lineTo(X(t),Y(trace(mask,t)));
          }
          return path;
        }
        const actual=curve(active),target=curve(goal),trial=over>=0?curve(candidate):null;
        const curves=[[actual,green,2.55],[target,blue,2.5,[9,7],.75]];
        if(trial)curves.push([trial,'#ffffffcd',4.6,[],0],[trial,black,2.25,[],.52]);
        plotCurves(ctx,left,right,Y(0),curves);
        if(cursor!==null){
          const x=X(cursor),d=wave(active,cursor)-wave(goal,cursor);
          const dt=measure?Math.abs(cursor-measure.start):0;
          if(measure){
            const a=X(measure.start);
            ctx.fillStyle='#315eac19';ctx.fillRect(a,top,x-a,bottom-top);
            line(a,top,a,bottom,'#315eac',1.45);
            line(a,top+2,x,top+2,'#315eac',3);
          }
          line(x,top,x,bottom,'#173344',1.25);
          line(x,Y(trace(goal,cursor)),x,Y(trace(active,cursor)),'#173344',3);
          for(const [mask,color] of [[goal,blue],[active,green]]){
            ctx.beginPath();ctx.arc(x,Y(trace(mask,cursor)),4.5,0,tau);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke();
          }
          const txt=dt>.05?'Δt = '+fmt(dt,3)+' ms   ·   1/Δt = '+fmt(1000/dt,1)+' Hz':
            fmt(cursor)+' ms   ·   Δu = '+volts(d),width=ctx.measureText(txt).width+30;
          const start=x+width+12>right?x-width-9:x+9;
          const y=trace(active,cursor)>0?bottom-size*1.84:top+6;
          ctx.fillStyle='#173344';ctx.beginPath();ctx.roundRect(start,y,width,size*1.7,5);ctx.fill();
          label(txt,start+width/2,y+size*.84,'center','#fff');
        }
        ctx.restore();
      }
      function paint(){
        const done=active===goal;
        find('.lf-goal').textContent=delta?'Nula':'Cíl';
        find('.lf-real').textContent=delta?'Výstup − cíl':'Výstup';
        const preview=find('.lf-trial');
        preview.classList.toggle('idle',over<0);
        preview.textContent=over<0?'Náhled':'Náhled · '+volts(error(active^bit(over)));
        find('.lf-value').textContent=volts(error(active));
        toggle.setAttribute('aria-pressed',String(delta));
        toggle.textContent=delta?'Oba průběhy':'Rozdíl';
        next.hidden=!done||level===last;
        buttons.forEach((b,j)=>{
          const on=!!(active&bit(j));
          b.classList.toggle('lf-over',over===j);
          if(b.getAttribute('aria-pressed')!==String(on)){
            b.setAttribute('aria-pressed',String(on));
            b.setAttribute('aria-label','Harmonická řádu '+bins[j].mu+', '+bins[j].mu*f1+' Hz, '+fmt(bins[j].a)+' V');
            b.querySelector('.lf-number').innerHTML=on?labels[j]:'Vypnuto';
          }
        });
        const hint=find('.lf-instruction');
        if(over>=0){
          hint.textContent=((active&bit(over))?'Vyřadit ':'Vrátit ')+bins[over].mu*f1+' Hz · chyba po kliknutí '+volts(error(active^bit(over)));
        }else if(done){
          hint.textContent='Výstup se shoduje s cílem.';
        }else{
          hint.textContent=delta?'Tažením mezi vrcholy změř časový odstup.':'Najetím na sloupec zobrazíš náhled, kliknutím ho přepneš.';
        }
        draw();
      }
      function commit(){
        const done=active===goal;
        let command,result;
        if(done){
          command=level===last?'Všechny tři signály jsou obnovené.':'Signál je obnovený. Přejdi na další krok.';
          result=level===last?'Chyba je nulová ve všech 64 vzorcích. Zkus jiné zadání.':
            'Rušení bylo na '+game[level].out.map(mu=>mu*f1+' Hz').join(' a ')+'.';
        }else if(goal&~active){
          command='Kliknutím na šrafovaný sloupec vrať chybějící užitečnou složku.';
          result='Sleduj, po vrácení které složky klesne chyba.';
        }else{
          const count=game[level].out.filter(mu=>active&bitOf(mu)).length;
          command=count===2?'Vyřaď dvě rušivé složky tak, aby se výstup kryl s cílem.':
            'Kliknutím na sloupec vyřaď jednu rušivou složku.';
          result=count===2?'Zkus nejdřív odstranit výraznější zvlnění.':
            'V režimu Rozdíl změř tažením periodu nebo spočítej kmity za 20 ms.';
        }
        step(level+1,game.length,command);
        feedback(done&&level===last,result);
        paint();
      }
      function start(){
        const round=game[level];
        over=-1;cursor=null;measure=null;delta=false;
        active=round.back?full^bitOf(round.back):full;
        goal=round.out.reduce((mask,mu)=>mask^bitOf(mu),full);
        commit();
      }
      buttons.forEach((b,j)=>{
        const preview=()=>{if(over!==j){over=j;paint()}};
        const leave=()=>{if(over===j){over=-1;paint()}};
        b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')preview()});
        b.addEventListener('pointerleave',leave);
        b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))preview()});
        b.addEventListener('blur',leave);
        b.addEventListener('click',()=>{over=-1;active^=bit(j);commit()});
      });
      next.addEventListener('click',()=>{if(active===goal&&level<last){level++;start()}});
      toggle.addEventListener('click',()=>{delta=!delta;over=-1;cursor=null;measure=null;paint()});
      function position(ev,snap){
        const rect=canvas.getBoundingClientRect();
        const pos=(ev.clientX-rect.left)*canvas.clientWidth/rect.width;
        if(!snap&&(pos<left||pos>right))return null;
        const t=Math.max(0,Math.min(T,T*(pos-left)/(right-left)));
        // Přichycení pouze k extrémům jediné zbývající harmonické.
        const diff=active^goal;
        if(snap&&delta&&diff&&!(diff&(diff-1))){
          const {mu,phase}=bins[Math.log2(diff)];
          const period=T/mu,peak=period*(.25-phase/tau);
          const near=peak+Math.round(2*(t-peak)/period)*period/2;
          if(near>=0&&near<=T&&Math.abs(near-t)*(right-left)/T<10)return near;
        }
        return t;
      }
      canvas.addEventListener('pointerdown',ev=>{
        if(ev.button||measure)return;
        cursor=position(ev,true);
        measure={start:cursor,id:ev.pointerId};canvas.setPointerCapture(ev.pointerId);draw();
      });
      canvas.addEventListener('pointermove',ev=>{
        if(measure&&measure.id!==ev.pointerId)return;
        cursor=position(ev,!!measure);draw();
      });
      canvas.addEventListener('lostpointercapture',ev=>{
        if(measure?.id===ev.pointerId){measure=null;cursor=position(ev,false);draw()}
      });
      canvas.addEventListener('pointerleave',()=>{if(!measure){cursor=null;draw()}});
      start();
      const observer=new ResizeObserver(draw);observer.observe(canvas);
      return ()=>observer.disconnect();
    }
  });
})();
