(()=>{
 const orders=[5,7,11,13],periodMs=20,slotsPerWave=4,msPerSlot=periodMs/slotsPerWave;
 lesson({
  id:'krok',source:'12-krok',title:'Zkrať krok cívky',variants:orders.length,
  topic:'Činitel kroku',intro:'Vyruš napětí zvolené harmonické.',
  help(variant){
   const n=orders[variant%orders.length];
   return String.raw`
    <h3>Od drážek k napětí cívky</h3>
    <p>Modrá strana cívky zůstává v drážce $0$. Přetáhni malinovou stranu, klikni na drážku nebo použij šipky. Při změně kroku se pohyb pole zastaví. Ukazatel <b>Zkrácení</b> udává počet drážkových roztečí, o které je krok kratší než plný krok.</p>
    <p>Horní graf ukazuje pole podél drážek. Zlatá značka sleduje bod postupující vlny, kde pole prochází nulou ze záporné hodnoty do kladné. Za $5\,\mathrm{ms}$ se tento bod posune doprava o jednu drážkovou rozteč. Při přehrávání se po průchodu celou pólovou roztečí pokus opakuje od začátku.</p>
    <p>Dolní graf ukazuje napětí v čase. Jeho časová stupnice odpovídá rychlosti pohybu pole, takže oba zlaté ukazatele leží vždy přímo pod sebou. Čas posouvej táhlem, tažením vlny, kurzorem v dolním grafu nebo šipkami se Shiftem. Poloha cívky se přitom nemění.</p>
    <p>Modrá plná křivka patří levé straně, malinová čárkovaná pravé. Tmavá křivka je jejich součet. Stejné průběhy leží na sobě. Hledej takový krok, při němž tmavá křivka splývá s nulovou osou v celém grafu.</p>
    <h3>Proč se napětí sčítají nebo ruší?</h3>
    <p>Při průchodu závitem procházíš jeho dvěma stranami v opačných směrech. Proto mají jejich příspěvky k napětí opačná znaménka při stejné hodnotě pole. Když jsou na obou stranách opačná pole, napětí se naopak sčítají.</p>
    <p>Řády pro cvičení vybíráme podle výsledného pole souměrného třífázového vinutí s půlvlnovou symetrií při souměrném napájení. Vyšší prostorové harmonické tohoto pole mají řády $\nu=6k\pm1$. Pro $k=1$ dostaneš řády $5$ a $7$, pro $k=2$ řády $11$ a $13$. V každém zadání sleduješ, jak na jednu z nich reaguje samostatná cívka.</p>
    <p>Uvažuj jedinou postupující prostorovou harmonickou řádu $\nu$. Souřadnici $x$ a krok cívky $s$ měříme v drážkových roztečích. Jedna vlna zabírá čtyři rozteče. Poměrná hodnota magnetické indukce je $b(x,t)=B(x,t)/\hat B=\sin(\pi x/2-\theta)$, kde $\hat B$ je amplituda. Posun pole $\theta=2\pi t/T$ se za jednu periodu $T=20\,\mathrm{ms}$ změní o $360^\circ$. Přehrávání je zpomalené.</p>
    <p>Magnetický tok $\Phi$ je úměrný integrálu pole od $0$ do $s$. Zelená plocha přispívá kladně a oranžová záporně. Z Faradayova zákona $u=-\mathrm d\Phi/\mathrm dt$ pro tuto postupující vlnu vyjde rozdíl krajních hodnot pole. Pro názornost volíme amplitudu napětí každé strany $\hat U=1\,\mathrm V$.</p>
    <p>$u_{\text{levá}}=-\hat U\,b(0,t),\quad u_{\text{pravá}}=\hat U\,b(s,t)$</p>
    <p>$u_{\text{cívka}}=u_{\text{levá}}+u_{\text{pravá}}$. Znaménko $\approx$ upozorňuje na zaokrouhlení zobrazených čísel.</p>
    <p>Na pólovou rozteč připadá $2\nu$ drážkových roztečí. Relativní krok je $\beta=s/(2\nu)$. Horní ukazatele porovnávají velikost činitele kroku pro základní harmonickou $|k_{\mathrm p,1}|=|\sin(\pi\beta/2)|$ a zvolenou prostorovou harmonickou $|k_{\mathrm p,\nu}|=|\sin(\nu\pi\beta/2)|$. Amplituda napětí této harmonické na cívce je $2\hat U|k_{\mathrm p,\nu}|$.</p>
    <details><summary>Postup řešení</summary>
      <p>Posuň pravou stranu z drážky $`+2*n+String.raw`$ do drážky $4$. Je to nejkratší nenulový krok, při kterém má pole v obou drážkách stále stejnou hodnotu. Napětí jsou v každém okamžiku stejně velká a opačná. Stiskni <b>Ulož zkrácení kroku</b>.</p>
      <p>Druhý úkol začíná znovu s plným krokem. Tentokrát zkracuj po jedné rozteči a najdi první polohu, při níž napětí zvolené harmonické vymizí. Pravá strana skončí v drážce $`+(2*n-2)+String.raw`$. Stačí tedy zkrácení o dvě rozteče a zachováš alespoň $95\,\%$ základní harmonické. Tlačítkem <b>Zpět k 1. úkolu</b> se vrátíš k uloženému řešení.</p>
    </details>
    <h3>Pokus pro společnou výuku</h3>
    <p>Začni s plným krokem. Táhni kurzor na $5\,\mathrm{ms}$ a ukaž, že obě strany dávají po $1\,\mathrm V$. Posuň jej na $10\,\mathrm{ms}$. V tomto okamžiku je součet nulový, přesto má časový průběh amplitudu $2\,\mathrm V$. Přesuň stranu do drážky $4$ a spusť pohyb pole. Tentokrát zůstane celý součet na nule. Po uložení zkrácení porovnej, kolik základní harmonické zachováš při delším kroku.</p>`;
  },
  mount({root,variant,step,feedback}){
   const {ctx,canvas,start,button,range,tag,draw,green,blue,gold,pink,ink,muted,grid,fmt,clamp,tau,text,rect,line,handle,dot}=experiment(root,'Krok cívky upravíš šipkami. Čas posuneš tažením pole nebo dolního kurzoru nebo šipkami se Shiftem.');
   const n=orders[variant%orders.length],pole=2*n,absolute=(order,s)=>Math.abs(pitchValue(order,s/pole));
   const sumColor='#102b37';
   let s=pole,saved=null,shift=1,long=false,anim=0,last=0,left,dx,fieldTop,maxY,timeTop,hover=-1,onCursor=false;
   tag('Řád prostorové harmonické ν = '+n,ink);
   const offset=range('Posun pole v roztečích',0,pole,.01,shift,v=>fmt(v,2),v=>{stop();shift=v},gold);
   offset.group.lastChild.style.minWidth='3.7em';
   offset.group.title='Jedna drážková rozteč odpovídá 5 ms.';
   function stop(){if(!anim)return;cancelAnimationFrame(anim);anim=0;play.textContent='▶ Pohyb pole'}
   function frame(t){
    if(!root.clientWidth||document.hidden||document.querySelector('#guide')?.open){stop();return}
    // Za sekundu přehrávání urazí pole jednu drážkovou rozteč.
    travel=(travel+clamp(t-last,0,80)/1000)%pole;
    last=t;setShift(travel);draw();anim=requestAnimationFrame(frame);
   }
   let travel=shift;
   const play=button('▶ Pohyb pole',()=>{if(anim){stop();return}travel=shift;last=performance.now();play.textContent='Ⅱ Zastavit';anim=requestAnimationFrame(frame)});
   play.style.width='8.5em';
   const next=button('Ulož zkrácení kroku',()=>{
    stop();
    if(long){long=false;s=saved;next.textContent='Ulož zkrácení kroku'}
    else{saved=s;long=true;s=pole;next.textContent='Zpět k 1. úkolu'}
    next.classList.toggle('primary',!long);
    explain();
   },true);
   next.style.width='12em';
   function explain(){
    step(long?2:1,2,long?
     'Zkrať plný krok co nejméně. Potlač '+n+'. harmonickou a zachovej alespoň 95 % základní harmonické.':
     'Najdi nejkratší krok cívky, při kterém se napětí '+n+'. harmonické vyruší po celou periodu.');
   }
   explain();
   function set(v){stop();s=clamp(Math.round(v),1,pole)}
   function setShift(v){shift=clamp(Math.round(v*100)/100,0,pole);offset.set(shift)}
   function seek(v){stop();setShift(Math.abs(v-Math.round(v))*dx<4?Math.round(v):v)}
   function respond(a,b){
    const cancelled=b<1e-8;
    const ready=cancelled&&(long?s===pole-2&&a>=.95:s===slotsPerWave);
    next.disabled=!long&&!ready;
    let message;
    if(ready)message=long?'Napětí obou stran se vyruší v celé periodě. Ověř to pohybem pole.':'Součet je nulový v celé periodě. Stiskni „Ulož zkrácení kroku“.';
    else if(long)message=s===pole?'Začni v drážce '+pole+'. Posouvej pravou stranu doleva po jedné drážce.':
     cancelled?'Napětí se vyruší. Zkus menší zkrácení, aby zůstalo víc základní harmonické.':
     s===pole-1?'Po zkrácení o jednu rozteč ještě napětí nezmizelo. Zkus další drážku vlevo.':
     'Hledej vyrušení blíž k plnému kroku. Posuň pravou stranu doprava.';
    else if(cancelled)message='Napětí se vyruší. Najdeš ještě kratší krok se stejným výsledkem?';
    else if(s<slotsPerWave)message='Krok je příliš krátký. Zkus další drážku vpravo.';
    else if(s===pole)message='Táhni malinovou stranu doleva. Sleduj celou tmavou křivku napětí cívky.';
    else if(s%slotsPerWave===2)message='Obě napětí se sčítají. Hledej drážku se stejným průběhem pole jako v drážce 0.';
    else message='Napětí jsou časově posunutá. Najdi krok, kdy budou v každém okamžiku opačná.';
    feedback(long&&ready,message);
   }
   function paint(w,h,f){
    left=f*3.3;dx=(w-2*left)/pole;
    const X=j=>left+dx*j,x=X(s),right=X(pole),a=absolute(1,s),b=absolute(n,s);
    const midY=Math.max(4.4*f,h*.148),thick=Math.min(1.5*f,h*.052);
    const indexY=midY+thick*.78+.83*f,y0=indexY+.96*f;
    fieldTop=y0;maxY=h*.515;timeTop=maxY+3.16*f;
    const cy=(y0+maxY)/2,A=(maxY-y0)*.42;
    // x je v drážkových roztečích. Nulový průchod b(x,t) se posouvá
    // o x = t / msPerSlot, proto mají prostorový a časový kurzor společné X.
    const theta=tau*shift/slotsPerWave,field=(u,p)=>Math.sin(tau*(u%slotsPerWave)/slotsPerWave-p);
    const Y=u=>cy-A*field(u,theta),timeX=X(shift);
    function scale(u,x0,x1,title,color,reference){
     const y=.86*f;
     text(x0,y,title,ink,'left',f,500);text(x1,y,fmt(u*100,1)+' %',color,'right',1.04*f,650);
     rect(x0,1.63*f,x1-x0,f*.37,'#e1ece8',3);
     if(u>0)rect(x0,1.63*f,u*(x1-x0),f*.37,color,3);
     if(reference){const p=x0+reference*(x1-x0);line(p,1.45*f,p,2.18*f,ink,2)}
    }
    text(left,1.08*f,'Krok',muted,'left',f,500);
    text(w*.184,1.08*f,s+' / '+pole,ink,'right',1.1*f,650);
    const shortening=pole-s;
    text(w*.208,1.08*f,'Zkrácení',muted,'left',f,500);
    text(w*.396-3.68*f,1.08*f,shortening,pink,'right',1.1*f,650);
    text(w*.396-3.34*f,1.08*f,shortening===1?'rozteč':shortening>=2&&shortening<=4?'rozteče':'roztečí',pink,'left',.96*f,500);
    scale(a,w*.423,w*.667,'Základní harmonická',green,long?.95:undefined);
    scale(b,w*.703,right,'Řád ν = '+n,pink);
    const edge=Math.min(.45*dx,left-.35*f),slotW=Math.min(dx*.66,thick*.8);
    const beamX=left-edge,beamW=dx*pole+2*edge,beamY=midY-thick*.76;
    rect(beamX,beamY,beamW,thick*1.52,'#9fb9b7',5);
    rect(beamX+1,beamY+1,beamW-2,thick*1.52-3,'#e1ecea',4);
    for(const z of [.16,.31,1.21,1.36])line(beamX+3,beamY+z*thick,beamX+beamW-3,beamY+z*thick,'#cadbd8');
    for(let j=0;j<=pole;j++){
     const active=!j||s===j,xc=X(j),slotY=midY-thick*.55;
     const color=!j?blue:s===j?pink:hover===j?gold:ink;
     const tint=!j?'#e1edff':s===j?'#fce4ec':hover===j?'#fff1d2':'#fbfdfc';
     rect(xc-slotW*.5,slotY,slotW,thick*1.1,active||hover===j?color:'#a6bebb',4);
     rect(xc-slotW*.5+1.5,slotY+1.5,slotW-3,thick*1.1-3,tint,3);
     rect(xc-slotW*.19,beamY,slotW*.38,thick*.32,tint,1);
     if(hover===j||active)rect(xc-f*.91,indexY-.69*f,1.82*f,1.38*f,tint,4);
     text(xc,indexY,j,color,'center',f,active||hover===j?700:450);
    }
    const bridge=2.8*f,r=Math.min(.54*f,dx*.32,(midY-bridge)*.5);
    const conductor=ctx.createLinearGradient(left,0,x,0);
    conductor.addColorStop(0,blue);conductor.addColorStop(.47,blue);
    conductor.addColorStop(.53,pink);conductor.addColorStop(1,pink);
    ctx.beginPath();ctx.moveTo(left,midY);ctx.lineTo(left,bridge+r);
    ctx.quadraticCurveTo(left,bridge,left+r,bridge);ctx.lineTo(x-r,bridge);
    ctx.quadraticCurveTo(x,bridge,x,bridge+r);ctx.lineTo(x,midY);
    ctx.strokeStyle=conductor;ctx.lineWidth=4.8;ctx.stroke();
    if(shortening){
     // Úbytek vůči plnému kroku. Kóta nekoliduje s úchytem ani u jediné rozteče.
     const y=bridge,tip=x+f*.42,tail=right,head=Math.min(f*.62,(tail-tip)*.42);
     line(right,y,right,beamY,pink,1.5,[3,3]);
     ctx.beginPath();ctx.moveTo(tip,y);ctx.lineTo(tip+head,y+head*.5);
     ctx.lineTo(tip+head,y+1);ctx.lineTo(tail,y+1);ctx.lineTo(tail,y-1);
     ctx.lineTo(tip+head,y-1);ctx.lineTo(tip+head,y-head*.5);ctx.closePath();
     ctx.fillStyle=pink;ctx.fill();
    }
    dot(left,midY,blue,.58*f);dot(left,midY,'white',.21*f,'',0);
    handle(x,midY,pink);
    rect(left,y0,dx*pole,maxY-y0,'#f8fbfa',4);
    rect(left,y0,dx*s,maxY-y0,'#ecf5f2',3);
    for(let j=0;j<=pole;j++)line(X(j),y0,X(j),maxY,j%4?grid:'#aec7c3',1,j%4?[3,5]:[]);
    for(const v of [-1,-.5,.5,1])line(left,cy+v*A,X(pole),cy+v*A,grid,1);
    const wavePath=new Path2D();
    wavePath.moveTo(left,Y(0));
    for(let i=1;i<=pole*48;i++)wavePath.lineTo(X(i/48),Y(i/48));
    const area=new Path2D(wavePath);
    area.lineTo(X(pole),cy);area.lineTo(left,cy);area.closePath();
    for(const [y1,col] of [[y0,'#139d83'],[maxY,'#e98434']]){
     ctx.save();ctx.beginPath();ctx.rect(left,cy,dx*s,y1-cy);ctx.clip();
     const tone=ctx.createLinearGradient(0,cy,0,y1);
     tone.addColorStop(0,col+'1a');tone.addColorStop(1,col+'55');ctx.fillStyle=tone;ctx.fill(area);
     ChartUnderlight.canvasArea(ctx,wavePath,left,right,cy,col);
     ctx.restore();
    }
    for(let j=-2;j<=s/2;j++){
     const crest=2*j+1+shift;
     if(A<1.38*f||crest*dx<f||(s-crest)*dx<f)continue;
     const sign=j%2===0?1:-1;
     text(X(crest),cy-sign*A*.53,sign>0?'+':'−',sign>0?'#006d5a':'#984709','center',1.32*f,650);
    }
    line(left,cy,X(pole),cy,'#6d8b8b',1.8);
    text(left-.6*f,cy,'0',muted,'right',f);text(left-.6*f,cy-A,'1',muted,'right',f);text(left-.6*f,cy+A,'−1',muted,'right',f);
    ctx.strokeStyle='#93aec7';ctx.lineWidth=2.2;ctx.stroke(wavePath);
    ctx.save();ctx.beginPath();ctx.rect(left,y0,x-left,maxY-y0);ctx.clip();
    ctx.strokeStyle='#356b77';ctx.lineWidth=2.5;ctx.stroke(wavePath);ctx.restore();
    for(const [j,color] of [[0,blue],[s,pink]]){line(X(j),y0,X(j),maxY,color,2.4,[6,3]);dot(X(j),Y(j),color,.48*f)}
    if(hover>=0&&hover!==s){
     line(X(hover),y0,X(hover),maxY,muted,1.5,[4,4]);
     dot(X(hover),Y(hover),muted,.45*f);
    }

    if(onCursor)rect(timeX-.62*f,y0,1.24*f,maxY-y0,'#eea02b26',4);
    line(timeX,y0,timeX,maxY,'white',4.2);
    line(timeX,y0,timeX,maxY,gold,2.2);
    dot(timeX,cy,gold,.46*f);
    const u1=-field(0,theta),u2=field(s,theta);
    function term(x0,x1,name,value,color,dashed=false){
     const y=maxY+1.57*f;
     const v=fmt(value,2)+' V',lab=dashed&&v.startsWith('−')?'('+v+')':v;
     line(x0,y,x0+1.85*f,y,color,color===sumColor?4:3,dashed?[7,5]:[]);
     text(x0+2.35*f,y,name,color,'left',1.04*f,600);
     text(x1,y,lab,color,'right',1.26*f,700);
    }
    const eqY=maxY+1.57*f;
    term(left,w*.296,'Levá strana',u1,blue);
    text(w*.333,eqY,'+',ink,'center',1.4*f,600);
    term(w*.37,w*.636,'Pravá strana',u2,pink,true);
    const cents=u=>Math.round(u*100);
    text(w*.67,eqY,cents(u1)+cents(u2)===cents(u1+u2)?'=':'≈',ink,'center',1.4*f,600);
    term(w*.705,right,'Napětí cívky',u1+u2,sumColor);
    const timeBottom=h-1.94*f,zero=(timeTop+timeBottom)*.5,unit=(timeBottom-timeTop)*.218;
    const ty=u=>zero-unit*u;
    rect(left,timeTop,right-left,timeBottom-timeTop,'#f8fafc',4);
    for(let j=0;j<=pole;j++)line(X(j),timeTop,X(j),timeBottom,j%slotsPerWave?grid:'#aec7c3',1,j%slotsPerWave?[3,5]:[]);
    for(let u=-2;u<=2;u++){
     line(left,ty(u),right,ty(u),u?grid:'#92a8ae',u?1:1.55);
     if(unit>=1.14*f||u%2===0)text(left-.42*f,ty(u),fmt(u)+' V',muted,'right',.92*f);
    }
    const first=new Path2D(),second=new Path2D(),sum=new Path2D();
    for(let i=0;i<=pole*48;i++){
     const angle=tau*(i/48)/slotsPerWave,v=-field(0,angle),z=field(s,angle),xp=X(i/48);
     first.lineTo(xp,ty(v));second.lineTo(xp,ty(z));sum.lineTo(xp,ty(v+z));
    }
    plotCurves(ctx,left,right,zero,[
     [first,blue,2.7,[],.72],[second,pink,2.8,[8,7],.72],
     [sum,'#ffffffdd',5.5,[],0],[sum,sumColor,3.25]
    ]);
    if(onCursor)rect(timeX-.62*f,timeTop,1.24*f,timeBottom-timeTop,'#eea02b26',4);
    line(timeX,timeTop,timeX,timeBottom,'white',4.2);
    line(timeX,timeTop,timeX,timeBottom,gold,2.2);
    if(Math.abs(ty(u1)-ty(u2))<.7*f){
     dot(timeX,ty(u1),blue,.62*f);dot(timeX,ty(u2),pink,.34*f,'white',1);
    }else{
     dot(timeX,ty(u1),blue,.46*f);dot(timeX,ty(u2),pink,.46*f);
    }
    dot(timeX,ty(u1+u2),sumColor,.5*f);
    const readX=clamp(timeX,3.25*f,w-3.25*f),readY=h-.87*f;
    const stride=dx>4.5*f?1:2;
    for(let j=0;j<=pole;j+=stride)if(Math.abs(X(j)-readX)>4.6*f)text(X(j),readY,j*msPerSlot+' ms',muted,'center',.97*f);
    rect(readX-2.78*f,readY-.77*f,5.56*f,1.54*f,gold,5);
    text(readX,readY,fmt(shift*msPerSlot,2)+' ms','white','center',f,650);
    respond(a,b);
   }
   canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();const delta=e.key==='ArrowLeft'?-1:1;
     if(e.shiftKey){stop();setShift(shift+delta*.01)}else set(s+delta);
     draw();
    }
   };
   function probe(x,y){
    const j=y<fieldTop&&x>=left+dx*.5&&x<=left+dx*(pole+.5)?Math.round((x-left)/dx):-1;
    const nearTime=(y>=timeTop||(y>=fieldTop&&y<=maxY))&&Math.abs(x-left-shift*dx)<14;
    canvas.style.cursor=y<=maxY||y>=timeTop?'ew-resize':'default';
    if(hover!==j||onCursor!==nearTime){hover=j;onCursor=nearTime;draw()}
   }
   canvas.onpointerleave=()=>{hover=-1;onCursor=false;draw()};
   return start(paint,(x,y)=>{
    hover=-1;
    if(y>=timeTop){
     const delta=x-left-dx*shift,grab=Math.abs(delta)<14?delta:0;
     return u=>seek((u-left-grab)/dx);
    }
    if(y>maxY)return;
    if(y>=fieldTop&&Math.abs(x-left-dx*s)>=18){
     const startShift=shift;
     return u=>seek(startShift+(u-x)/dx);
    }
    const delta=x-left-dx*s,grab=Math.abs(delta)<18?delta:0;
    return u=>set((u-left-grab)/dx);
   },probe,stop);
  }
 });
})();
