(() => {
  'use strict';
  const M = PhasorModel;
  const cases = [[15,45], [12.5,-45], [17.5,135], [10,-135], [15,-90]];
  // Pevný první fázor a požadovaný součet ve složkách [Re, Im].
  const sums = [[[6,8],[12,-5]],[[-8,6],[9,12]],[[4,-4],[-12,-9]]];
  const fmt = (v, d=1) => (Math.abs(v)<1e-8 ? 0 : v).toLocaleString('cs-CZ',{maximumFractionDigits:d}).replace('-', '−');
  const cycle = x => x-Math.floor(x);
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const blue='#315eac', pink='#b02a55', green='#007e6c', ink='#173344', gray='#526c77';
  const gold='#a75b08', cyan='#23639b';
  const component=n=>String(n).replace('.','{,}');
  const complex=([x,y])=>'('+component(x)+(y<0?'-':'+')+'\\mathrm{j}'+component(Math.abs(y))+')\\,\\mathrm V';
  const zeroTime=sum=>cycle(-M.arg(sum)/M.tau);
  function sumHelp([first,sum]){
    const b=M.add(sum,M.scale(first,-1));
    return '<h3>Jak najít druhý fázor</h3>'+
      '<p>Oranžový fázor $\\overline{U}_1$ je pevný. Modrý $\\overline{U}_2$ začíná u jeho hrotu. Táhni za volný konec modré šipky, nebo ho posouvej klávesami se šipkami v krocích po $0{,}5\\,\\mathrm V$. Zelená šipka spojuje počátek s výsledným hrotem. Vpravo jsou dvě periody. Oranžová a modrá sinusovka ukazují napětí jednotlivých fázorů. Zelená křivka je součtem jejich okamžitých hodnot. Nastav druhý fázor tak, aby se zelená křivka překryla s růžovou předlohou. Amplituda součtu je v tomto cvičení omezena na $20\\,\\mathrm V$.</p>'+
      '<p>Najetím na časový graf odečteš obě napětí. Začni v časech $0$ a $0{,}25\\,\\mathrm s$. Pro výsledný fázor $\\overline{U}=a+\\mathrm j b$ je při frekvenci $1\\,\\mathrm{Hz}$ průběh $u(t)=a\\sin(2\\pi f t)+b\\cos(2\\pi f t)$. Při startu tedy čteš složku $b$, po čtvrtině periody složku $a$.</p>'+
      '<details><summary>Postup řešení</summary><p>Cílové napětí je na začátku $'+sum[1]+'\\,\\mathrm V$ a po čtvrtině periody $'+sum[0]+'\\,\\mathrm V$. Od výslednice $\\overline{U}='+complex(sum)+'$ odečti pevný fázor $\\overline{U}_1='+complex(first)+'$. Nastav $\\overline{U}_2='+complex(b)+'$ a pusť hrot.</p>'+
      '<p>První vzestupný průchod nulou nastane při $2\\pi f t+\\arg\\overline{U}=2\\pi k$ pro nejmenší nezáporný čas. Časovou značku posuň na $t\\approx '+component(+zeroTime(sum).toFixed(4))+'\\,\\mathrm s$.</p></details>'+
      '<h3>Tip pro výuku</h3><p>Nejprve posuň modrý hrot vodorovně, pak svisle. Porovnej, který ze dvou odečtů se změnil. Po složení vlny vyzkoušej oba průchody nulou. Když komplexor míří doprava, jeho hrot při otáčení stoupá a napětí roste. Při směru doleva naopak klesá.</p>';
  }
  const titles = [
    'Natáhni modrou šipku nebo táhni vrchol vlny svisle na výšku růžového maxima.',
    'Otoč šipku nebo posuň modrou vlnu vodorovně, až se oba průběhy překryjí.',
    'Přetáhni zelenou časovou značku na první kladné maximum napětí.'
  ];
  lesson({
    id:'fazory', source:'em23-fazory', title:'Od fázoru k sinusovce', variants:cases.length+sums.length,advancedFrom:cases.length,
    topic:'Komplexní čísla a fázory', intro:'Pohybem fázoru slaď obě vlny.',
    help(variant=0){
      if(variant>=cases.length)return sumHelp(sums[variant-cases.length]);
      return '<h3>Jak pracovat s grafy</h3>'+
      '<p>Vlevo uchop hrot modré šipky, vpravo můžeš táhnout přímo za modrou křivku. Nejprve měníš délku šipky, pak její směr. Když se nastavení přichytí k cíli, pusť myš. V posledním kroku táhni časovou značku nebo otáčej zelenou šipkou. Po zaměření grafu fungují i klávesy se šipkami.</p>'+
      '<p>V prvních dvou krocích stačí najet do časového grafu. Zelená značka ukáže, jak souvisí výška komplexoru s napětím v daném okamžiku. Nastavení se tím nezmění.</p>'+
      '<h3>Co ukázat ve výuce</h3>'+
      '<p>Nejdřív nechej studenty porovnat výšky vrcholů. Délka fázoru $\\overline{U}_\\mathrm{m}$ udává amplitudu $U_\\mathrm{m}$. Pak otoč šipku proti směru hodinových ručiček. Zvětšením počáteční fáze $\\varphi$ se vlna posune doleva. Její výška se nezmění.</p>'+
      '<p>Při frekvenci $f=1\\,\\mathrm{Hz}$ trvá perioda jednu sekundu. Graf ukazuje dvě periody. Zkus táhnout za obě maxima. Fáze se mění u celé křivky současně. Časový průběh je $u(t)=U_\\mathrm{m}\\sin(2\\pi f t+\\varphi)$. Kladná reálná osa míří doprava, imaginární nahoru. Po nastavení času zůstává modrý fázor na místě. Otáčí se zelený komplexor $\\overline{U}_\\mathrm{m}\\,\\mathrm e^{\\mathrm j2\\pi f t}$. Jeho svislý průmět je okamžité napětí $u(t)$.</p>'+
      '<details><summary>Řešení podle růžové křivky</summary>'+
      '<p>Přečti amplitudu na svislé ose a čas prvního maxima na vodorovné ose. Pro první maximum musí hrot komplexoru směřovat svisle vzhůru. Proto $\\varphi=90^\\circ-360^\\circ f t_\\mathrm{max}$ s případným přičtením celé otáčky.</p>'+
      '<ul>'+cases.map(([a,p])=>'<li>$'+String(a).replace('.','{,}')+'\\,\\mathrm{V}$, fáze $'+p+'^\\circ$, maximum v $'+String(cycle(.25-p/360)).replace('.','{,}')+'\\,\\mathrm{s}$.</li>').join('')+'</ul></details>';
    },
    mount({root,step,feedback,variant=0}) {
      const hard=variant>=cases.length,periods=2;
      // |U₂| může při tažení dosáhnout |U| + |U₁|. Osy během tahu nemění měřítko.
      const limit=hard?30:20;
      const [fixed,sum]=hard?sums[variant-cases.length]:[[0,0],null];
      const [goal,angle]=hard?[M.size(sum),M.arg(sum)*360/M.tau]:cases[variant];
      const tMax=hard?zeroTime(sum):cycle(.25-angle/360);
      const target=hard?sum:M.polar(goal,M.radians(angle));
      let n=hard?1:0,amp=7.5,phase=hard?angle:0,time=0,drag=null,g,probe=null,second=[8,0];
      const current=()=>hard?M.add(fixed,second):M.polar(amp,M.radians(phase));
      root.innerHTML='<style>'+
        '.ph-lab{position:absolute;inset:0;display:grid;grid-template-columns:var(--split,40%) 1fr;grid-template-rows:auto minmax(0,1fr);font-variant-numeric:tabular-nums;color:#173344;user-select:none}'+
        '.ph-lab .ph-top{display:flex;align-items:center;justify-content:space-between;gap:.45em;padding:.6em 1em;border-bottom:1px solid #d5e3de;white-space:nowrap}'+
        '.ph-lab .ph-top:first-child{border-right:1px solid #d5e3de}'+
        '.ph-lab .ph-top b{font-size:1.13em;font-weight:600}'+
        '.ph-lab .ph-read{font-weight:600;color:#315eac}'+
        '.ph-lab .ph-key{display:flex;align-items:center;gap:1em;font-weight:600}'+
        '.ph-lab .ph-key>span:not(.pl-typeset):before{display:inline-block;width:1.6em;margin-right:.42em;vertical-align:middle;border-top:3px solid currentColor;content:""}'+
        '.ph-lab .ph-key>span.ph-goal:before{border-top-style:dashed}.ph-lab .ph-key>span.ph-part:before{border-top-width:2px}.ph-lab .ph-part .katex{font-size:1.04em}'+
        '.ph-lab .ph-pair{font-size:.98em!important;font-weight:500;line-height:1.45}'+
        '.ph-lab .ph-pair .katex{font-size:1.05em}'+
        '.ph-lab .ph-area{position:relative;grid-column:1/-1;min-height:0}'+
        '.ph-lab canvas{display:block;width:100%;height:100%;position:absolute;inset:0;touch-action:none;outline:none}'+
        '.ph-lab canvas:focus-visible:not(.ph-pointer){outline:2px solid #315eac;outline-offset:-2px}'+
        '.ph-lab .ph-axis{position:absolute;pointer-events:none;color:#365663;font-size:.92em;white-space:nowrap;transform:translate(-50%,-50%)}'+
        '.ph-lab .ph-axis .katex{font-size:1.08em}'+
        '</style><div class="ph-lab"><div class="ph-top"><b>Fázor</b><span class="ph-read"></span></div>'+
        '<div class="ph-top"><b>Napětí v čase</b><div class="ph-key"></div></div>'+
        '<div class="ph-area"><canvas tabindex="0" role="group"></canvas></div></div>';
      const lab=root.querySelector('.ph-lab'), pane=lab.querySelector('.ph-area');
      const cv=pane.querySelector('canvas'), c=cv.getContext('2d');
      const heading=lab.querySelector('b'), read=lab.querySelector('.ph-read'), key=lab.querySelector('.ph-key');
      const axes=['\\mathrm{Im}\\,[\\mathrm V]','\\mathrm{Re}\\,[\\mathrm V]','u\\,[\\mathrm V]','t\\,[\\mathrm s]'].map(tex=>{
        const node=document.createElement('span');
        node.className='ph-axis';
        katex.render(tex,node,{throwOnError:false,output:'html'});
        pane.append(node);
        return node;
      });
      function resize(){
        const w=pane.clientWidth,h=pane.clientHeight;
        if(!w||!h)return;
        const d=window.devicePixelRatio||1;
        cv.width=Math.round(w*d);cv.height=Math.round(h*d);
        c.setTransform(cv.width/w,0,0,cv.height/h,0,0);
        const fs=clamp(Math.round(w/80),16,21), split=Math.round(clamp(h+.5*fs,w*.36,w*.425));
        lab.style.setProperty('--split',split+'px');
        const cx=split*.5+fs*.65, cy=(h-fs*1.35)/2;
        const r=Math.min(cy-2.2*fs,split/2-2.95*fs);
        const x0=split+3.45*fs, span=w-x0-1.6*fs;
        g={w,h,fs,split,cx,cy,r,x0,span,k:r/limit};
        [[cx-r,cy-r-1.13*fs],[cx,cy+r+2.42*fs],[x0,cy-r-1.13*fs],[x0+span/2,cy+r+2.42*fs]].forEach(([x,y],i)=>{
          axes[i].style.left=x+'px';axes[i].style.top=y+'px';
        });
        draw();
      }
      function line(x1,y1,x2,y2,color,width=1,dash=[]){
        c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();
      }
      function circle(x,y,r,color,width=2,fill=null,dash=[]){
        c.beginPath();c.arc(x,y,r,0,M.tau);
        if(fill){c.fillStyle=fill;c.fill();}
        c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();
      }
      function label(value,x,y,align='center',color=gray){
        c.fillStyle=color;c.font=g.fs+'px "Segoe UI",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y);
      }
      function arrow([x,y],color,origin=[0,0],width=1){
        const {cx,cy,k,fs}=g, len=M.size([x,y])*k;
        if(len<.5)return;
        const head=Math.min(len*.58,fs*1.23*width),wing=head*.41,shaft=Math.min(2*width,wing*.36);
        c.save();c.translate(cx+k*origin[0],cy-k*origin[1]);c.rotate(-Math.atan2(y,x));c.fillStyle=color;
        c.beginPath();c.moveTo(0,-shaft);c.lineTo(len-head,-shaft);c.lineTo(len-head,-wing);
        c.lineTo(len,0);c.lineTo(len-head,wing);c.lineTo(len-head,shaft);c.lineTo(0,shaft);
        c.closePath();c.fill();c.restore();
      }
      function handle(x,y,color){
        const d=g.fs*.44;
        circle(x,y,d+6,color+'15',1,color+'1e');
        circle(x,y,d+1,'white',2,'white');
        circle(x,y,d,color,2.7,'white');
        circle(x,y,d*.39,color,1,color);
      }
      function marker(x,y,color){
        circle(x,y,g.fs*.31,'white',1.8,color);
      }
      function equation(node,index,vector){
        const tex='\\overline{U}_'+index+'='+complex(vector);
        if(node.dataset.equation!==tex){
          node.dataset.equation=tex;
          katex.render(tex,node,{throwOnError:false,output:'html'});
        }
      }
      function draw(){
        if(!g)return;
        const {w,h,fs,split,cx,cy,r,x0,span,k}=g;
        const v=current(),instant=n===2?time:probe,rot=M.rotate(v,M.tau*(instant??0));
        const y=a=>cy-a*k,x=t=>x0+t*span/periods,color=hard?green:blue;
        if(hard){
          equation(heading,1,fixed);equation(read,2,second);
        }else{
          const values=fmt(amp)+' V　'+fmt(phase,0)+'°';
          if(read.dataset.values!==values){read.dataset.values=values;read.textContent=values}
        }
        if(n===2)key.querySelector('.ph-time').textContent='t = '+fmt(time,4)+' s　u = '+fmt(rot[1],2)+' V';
        c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
        line(split,0,split,h,'#d5e3de');
        for(const [a,b] of [[cx-r,cx+r],[x0,x(periods)]]){
          c.fillStyle='#f8fbfa';c.fillRect(a,cy-r,b-a,2*r);
          for(let j=-limit;j<=limit;j+=5){
            line(a,y(j),b,y(j),j===0?'#718b90':'#d7e5e2',j===0?1.45:1);
            if(j%10===0||k*5>1.3*fs)label(fmt(j),a-(a===x0?fs:10),y(j),'right');
          }
        }
        const ty=cy+r+fs;
        for(let j=-limit;j<=limit;j+=5){
          const a=cx+j*k;
          line(a,cy-r,a,cy+r,j===0?'#718b90':'#d7e5e2',j===0?1.45:1);
          if(k*5>2.1*fs||j%10===0)label(fmt(j),a,ty);
        }
        for(let i=0;i<=4*periods;i++){
          const t=i/4,b=x(t);
          line(b,cy-r,b,cy+r,i%4?'#d7e5e2':'#91aeb2',i%4?1:1.45);
          if(span>450||i%2===0)label(fmt(t,2),b,ty);
        }
        const radius=M.size(v)*k;
        if(n===0){
          circle(cx,cy,goal*k,pink,1.8,null,[6,6]);
          line(x0,y(goal),x(periods),y(goal),pink,1.3,[5,6]);
          line(x0,y(amp),x(.25),y(amp),blue,1.35,[4,5]);
        }
        circle(cx,cy,radius,color+'8a',1.5,color+'0c',[4,5]);
        if(radius>4*fs)for(let i=0;i<24;i++){
          const a=i*M.tau/24,cos=Math.cos(a),sin=Math.sin(a),d=i%3?3:6;
          line(cx+(radius-d)*cos,cy-(radius-d)*sin,cx+(radius+d)*cos,cy-(radius+d)*sin,color+'86',i%3?1:1.55);
        }
        function curve(vec,end=periods){
          const trace=new Path2D(),steps=Math.max(2,Math.ceil(span*end/periods));
          for(let b=0;b<=steps;b++){
            const t=end*b/steps;trace.lineTo(x(t),y(M.sample(vec,t)));
          }
          return trace;
        }
        const curves=[[curve(v),color,2.8]];
        if(n<2)curves.unshift([curve(target),pink,2.7,[9,7],.82]);
        if(hard)curves.unshift([curve(fixed),gold,1.9,[],.52],[curve(second),blue,1.9,[],.52]);
        plotCurves(c,x0,x(periods),cy,curves);
        if(hard){
          if(n===1){
            for(const t of [0,.25]){
              const yy=y(M.sample(target,t));
              line(x(t),cy,x(t),yy,pink,1.55,[4,5]);marker(x(t),yy,pink);
              marker(x(t),y(M.sample(v,t)),green);
            }
            line(cx+fixed[0]*k,y(fixed[1]),cx+v[0]*k,y(fixed[1]),blue+'9d',1.3,[3,5]);
            line(cx+v[0]*k,y(fixed[1]),cx+v[0]*k,y(v[1]),blue+'9d',1.3,[3,5]);
          }
          arrow(fixed,gold);
          arrow(second,blue,fixed);
          marker(cx+fixed[0]*k,y(fixed[1]),gold);
        }else if(n===1&&phase){
          c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,.38*amp*k,0,-M.radians(phase),phase>0);
          c.closePath();c.fillStyle='#315eac21';c.fill();
        }
        arrow(v,color);
        const moving=hard?cyan:green;
        if(instant!==null){
          const xx=cx+rot[0]*k,yy=y(rot[1]),xt=x(instant);
          if(n===2&&time>0){
            c.beginPath();c.arc(cx,cy,radius,-M.arg(v),-M.arg(v)-M.tau*time,true);
            c.lineWidth=2.6;c.strokeStyle=moving;c.stroke();
            c.setLineDash([]);c.lineWidth=3.2;c.stroke(curve(v,time));
          }
          line(xx,yy,split-5,yy,moving,1.7,[6,5]);
          line(x0,yy,xt,yy,moving,1.7,[6,5]);
          line(xt,cy-r,xt,cy+r,moving,1.5);
          line(xt,cy,xt,yy,moving,3.2);
          arrow(rot,moving,[0,0],.85);
          if(hard){
            marker(xt,y(M.sample(fixed,instant)),gold);
            marker(xt,y(M.sample(second,instant)),blue);
          }
          if(n===2){
            handle(xx,yy,moving);handle(xt,yy,moving);
          }else{
            marker(xx,yy,moving);marker(xt,yy,moving);
            const ty=y(M.sample(target,instant));
            marker(xt,ty,pink);
            const txt='t = '+fmt(instant,3)+' s  ·  '+(hard?'Součet ':'Vlna ')+fmt(rot[1],2)+' V  ·  Cíl '+fmt(M.sample(target,instant),2)+' V';
            const width=Math.min(span-12,c.measureText(txt).width+fs*2.7);
            const left=clamp(xt-width/2,x0+6,x(periods)-width-6),top=yy<cy?cy+r-2.25*fs:cy-r+.45*fs;
            c.beginPath();c.roundRect(left,top,width,fs*1.8,6);c.fillStyle=ink;c.fill();
            label(txt,left+width/2,top+fs*.88,'center','white');
          }
        }
        if(n<2){
          if(!hard)for(let i=0;i<periods;i++)handle(x(i+cycle(.25-phase/360)),y(amp),blue);
          handle(cx+v[0]*k,y(v[1]),blue);
        }
        marker(cx,cy,ink);
      }
      function near(){
        if(hard&&n===1)return current().every((u,i)=>u===sum[i]);
        return n===0 ? amp===goal : n===1 ? phase===angle : time===tMax;
      }
      function update(){
        draw();
        const ok=near();
        if(n===2&&time>=1){
          feedback(false,hard?'Jsi ve druhé periodě. Hledej první vzestupný průchod nulou vlevo od 1 s.':
            'Jsi ve druhé periodě. Najdi první kladné maximum vlevo od 1 s.');
        }else if(hard&&n===1){
          const [,b]=current();
          feedback(false,ok?'Zelený součet se kryje s růžovou předlohou. Pusť hrot.':
            b!==sum[1]?'V čase 0 s porovnej zelený součet s cílem. Změň svislou složku.':
            'V čase 0,25 s porovnej součet s cílem. Změň vodorovnou složku.');
        }else if(hard){
          const slope=M.rotate(sum,M.tau*time)[0];
          feedback(ok,ok?'V čase '+fmt(time,4)+' s prochází napětí nulou a roste.':
            slope<0?'Zde napětí klesá. Hledej průchod zespodu nahoru.':'Při průchodu nulou směrem vzhůru míří komplexor doprava.');
        }else if(n===0)feedback(false,ok?'Výšky maxim souhlasí. Pusť šipku nebo křivku.':
          'Amplituda je '+fmt(amp)+' V, cílová amplituda je '+fmt(goal)+' V.');
        else if(n===1)feedback(false,ok?'Průběhy se překrývají. Pusť šipku nebo křivku.':
          'Fáze je '+fmt(phase,0)+'°. Posun vlny doleva fázi zvětšuje.');
        else feedback(ok,ok?'V čase '+fmt(time,3)+' s míří komplexor vzhůru a napětí dosahuje '+fmt(goal)+' V.':
          'Sleduj výšku zeleného hrotu. V maximu míří komplexor vzhůru.');
      }
      function enter(){
        const title=hard?(n===1?'Táhni modrý hrot tak, aby zelený součet obou fázorů odpovídal růžové vlně.':
          'Posuň časovou značku na první průchod nulou, při kterém napětí roste.'):titles[n];
        step(hard?n:n+1,hard?2:3,title);cv.setAttribute('aria-label',title);
        if(hard){
          heading.classList.add('ph-pair');heading.style.color=gold;read.classList.add('ph-pair');
        }else heading.textContent=n===2?'Fázor a komplexor':'Fázor';
        key.style.color=hard?cyan:green;
        const parts=hard?[gold,blue].map((c,i)=>'<span class="ph-part" style="color:'+c+'">'+
          katex.renderToString('u_'+(i+1),{output:'html'})+'</span>').join(''):'';
        key.innerHTML=parts+(n===2?'<span class="ph-time"></span>':
          '<span style="color:'+(hard?green:blue)+'">'+(hard?'Součet':'Tvoje vlna')+'</span><span class="ph-goal" style="color:'+pink+'">Cíl</span>');
        update();
      }
      function compose(dx,dy){
        // Ponecháme výslednici v rozsahu obou os i pro diagonální tah.
        const s=Math.max(1,Math.hypot(dx,dy)/20);
        const v=[dx,dy].map(z=>Math.round(z*2/s)/2);
        if(M.size(v)>20){
          const j=Math.abs(v[0])>Math.abs(v[1])?0:1;
          v[j]-=.5*Math.sign(v[j]);
        }
        second=M.add(v,M.scale(fixed,-1));
        update();
      }
      function adjust(value,fine=false){
        if(n===0){
          amp=clamp(Math.round(value*2)/2,1,20);
          if(!fine&&Math.abs(value-goal)*g.k<10)amp=goal;
        }else if(n===1){
          phase=Math.round(360*cycle((value+180)/360))-180;
          if(!fine&&Math.abs(phase-angle)<5)phase=angle;
        }else{
          time=clamp(value,0,periods);
          if(Math.abs(time-tMax)<(fine?(hard ? .00051 : 1e-8):Math.max(.009,11*periods/g.span)))time=tMax;
        }
        update();
      }
      function pos(e){
        const b=cv.getBoundingClientRect();
        return {x:(e.clientX-b.left)*g.w/b.width,y:(e.clientY-b.top)*g.h/b.height};
      }
      function move(e){
        if(!drag||drag.id!==e.pointerId)return;
        const {x,y}=pos(e),{cx,cy,k,x0,span}=g;
        if(drag.left){
          const dx=x-cx-drag.dx,dy=cy-y+drag.dy;
          if(hard&&n===1)compose(dx/k,dy/k);
          else if(!n)adjust(Math.hypot(dx,dy)/k);
          else if(Math.hypot(dx,dy)>8){
            const a=Math.atan2(dy,dx)/M.tau;
            adjust(n===1?a*360:cycle(a-phase/360)+Math.min(periods-1,Math.floor(time)));
          }
        }else if(n===0)adjust(drag.onWave?drag.amp+(drag.y-y)*drag.sign/k:Math.abs(cy-y)/k);
        else if(n===1)adjust(drag.phase-(x-drag.x)*360*periods/span);
        else adjust((x-x0-drag.dx)*periods/span);
      }
      cv.onpointerdown=e=>{
        if(drag||!g||e.button!==0)return;
        const {x,y}=pos(e),{split,cx,cy,k,x0,span}=g;
        const left=x<split;
        if(hard&&n===1&&!left)return;
        probe=null;
        const v=M.rotate(current(),M.tau*time);
        const dx=x-(left?cx+v[0]*k:x0+time*span/periods),dy=y-cy+v[1]*k;
        const hit=left?Math.hypot(dx,dy)<28:Math.abs(dx)<18;
        const sample=M.sample(v,(x-x0)*periods/span);
        drag={id:e.pointerId,x,y,left,amp,phase,sign:sample<0?-1:1,onWave:Math.abs(cy-y-sample*k)<29,dx:hit?dx:0,dy:hit?dy:0};
        e.preventDefault();cv.classList.add('ph-pointer');cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);
        cv.style.cursor='grabbing';move(e);
      };
      cv.onpointermove=e=>{
        if(drag)move(e);
        else if(g){
          const {x,y}=pos(e),{x0,span,cy,r}=g;
          cv.style.cursor=x<g.split?'grab':hard&&n===1?'crosshair':n===0?'ns-resize':'ew-resize';
          const t=clamp((x-x0)*periods/span,0,periods);
          const at=hard&&Math.abs(t*4-Math.round(t*4))*span/(4*periods)<7?Math.round(t*4)/4:t;
          const next=n<2&&x>=x0-6&&x<=x0+span+6&&Math.abs(y-cy)<=r?at:null;
          if(next!==probe){probe=next;draw()}
        }
      };
      cv.onpointerleave=()=>{if(probe!==null){probe=null;draw()}};
      cv.onpointerup=e=>{
        if(drag?.id!==e.pointerId)return;
        move(e);drag=null;cv.style.cursor='grab';
        if(n<2&&near()){n++;enter();}
      };
      cv.onlostpointercapture=cv.onpointercancel=()=>{drag=null;};
      cv.onblur=()=>cv.classList.remove('ph-pointer');
      cv.onkeydown=e=>{
        cv.classList.remove('ph-pointer');
        const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
        if(!d||drag)return;
        e.preventDefault();
        if(e.repeat&&near())return;
        probe=null;
        if(hard&&n===1){
          const [x,y]=current(),horizontal=e.key==='ArrowRight'||e.key==='ArrowLeft';
          compose(x+(horizontal ? .5*d : 0),y+(horizontal ? 0 : .5*d));
          if(near()){n++;enter()}
          return;
        }
        const tick=(v,unit)=>d>0?(Math.floor(v/unit+1e-8)+1)*unit:(Math.ceil(v/unit-1e-8)-1)*unit;
        const tickTime=hard ? Math.round(time*1000)/1000+d*.001 : tick(time,1/80);
        adjust(n===0?amp+d*.5:n===1?tick(phase,5):tickTime,true);
        if(n<2&&near()){n++;enter();}
      };
      const observer=new ResizeObserver(resize);observer.observe(pane);
      resize();enter();
      return ()=>{observer.disconnect();cv.onpointerdown=cv.onpointermove=cv.onpointerleave=cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=cv.onkeydown=cv.onblur=null;};
    }
  });
})();
