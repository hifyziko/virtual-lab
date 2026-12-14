(()=>{
const sets=[[335,-85,5],[465,108,-6],[350,-110,8],[440,96,-4]];
lesson({id:'sit',source:'sm12-synchronizing',title:'Přifázuj generátor',variants:sets.length,
 topic:'Fázování generátoru k síti',intro:'Vystihni okamžik pro připojení.',help(variant){
 const [,,df]=sets[variant%sets.length],target=(50+df/100).toFixed(2).replace('.',',');
 return '<p>Přetáhni vrchol oranžové vlny na modrou a pusť ho. Srovnáváš amplitudy fázových napětí při shodné fázi. Táhlo ukazuje efektivní hodnotu sdruženého napětí. Při shodě na 400 V se automaticky rozběhne synchroskop.</p>'+
 '<h3>Jak vystihnout okamžik sepnutí</h3>'+
 '<p>Zkus postupně 49 Hz, 50 Hz a 51 Hz. Modrou vlnu drží na místě synchronizace osciloskopu se sítí. Při vyšší frekvenci se oranžová vlna posouvá doleva, při nižší doprava. Při shodě frekvencí může ručka stát i mimo zelenou výseč.</p>'+
 '<p>Frekvenci měň táhlem nebo tažením v grafu do stran. Tlačítka − a + ji doladí po 0,01 Hz. Sepnout můžeš kdykoli tlačítkem <b>Sepnout</b> nebo mezerníkem. Pro přesné nastavení úhlu chyť ručku. Pohyb se zastaví a můžeš sepnout přímo v nastavené poloze.</p>'+
 '<p>Fázový rozdíl $\\delta$ se mění podle $\\mathrm{d}\\delta/\\mathrm{d}t=2\\pi(f_\\mathrm{G}-f_\\mathrm{s})$. Síť má frekvenci $f_\\mathrm{s}=50\\,\\mathrm{Hz}$, frekvenci generátoru $f_\\mathrm{G}$ nastavuješ ty. Sled fází je shodný. Regulátor udržuje nastavené napětí. Cvičení hodnotí jako úspěšné sepnutí s rozdílem napětí do 5 %, frekvencí do 0,10 Hz a úhlů do 5°.</p>'+
 '<h3>Co se stane po sepnutí</h3>'+
 '<p>Nastav 50 Hz a ručku na 0°. Sepni a sleduj proudy. Pak zvol <b>Zpět k ladění</b>, ponech 50 Hz a sepni při 60°. Stiskni <b>Minulý pokus</b>. Šedé čárkované křivky ukazují předchozí pokus ve stejném měřítku.</p>'+
 '<p>Při přesné shodě se v modelu proud ani kývání neobjeví. Při rozdílné fázi vzniká mezi odpovídajícími svorkami rozdíl okamžitých napětí. Po sepnutí vyvolá vyrovnávací proud. Elektromagnetický moment vrací rotor k rovnováze. Setrvačností ji rotor přeběhne a díky tlumení se výchylky postupně zmenšují.</p>'+
 '<p>Na stroj se díváš v soustavě rotující se sítí. Zelená osa je proto pevná. Oranžová osa se pohybuje s rotorem, fialová šipka ukazuje moment zprůměrovaný za poslední periodu. Úhel měříš od zelené osy. Kladné hodnoty míří doleva. Odečet pod strojem ukazuje aktuální polohu v rozsahu od $-180^\\circ$ do $+180^\\circ$. Dolní graf započítává i celé elektrické otáčky a stupnici přizpůsobí zobrazeným křivkám.</p>'+
 '<p>Horní graf ukazuje efektivní hodnotu proudu a střední elektromagnetický moment v poměrných hodnotách (p. u.). Obě hodnoty vycházejí z posledních 20 ms. Záporný moment stroj brzdí. Sleduj, jak se při kývání mění jeho znaménko.</p>'+
 '<h3>Co dělá tlumicí klec?</h3>'+
 '<p>Sepni při 50 Hz a úhlu 60°. Volba <b>Porovnat tlumení</b> je na začátku zapnutá. Zastav záznam přibližně po 370 ms. V dolním grafu odečti úhel s klecí (plná oranžová čára) a bez klece (čárkovaná zelená). Porovnej velikost dalších výchylek. Volbou <b>Tlumicí klec</b> přepínáš zobrazení stroje a horního grafu. Volba platí pro celý pokus od okamžiku sepnutí. Počáteční podmínky a měřítka grafů zůstávají stejné. Přepnutím klece se čas nezmění.</p>'+
 '<p>Při pohybu rotoru vůči poli sítě se v tyčích klece indukují proudy. Jejich moment působí proti rozdílu rychlostí, takže kývání rychleji zaniká. V modelu zapnuté kleci odpovídá $D_k=20$, vypnuté $D_k=0$. V obou případech zůstává vlastní tlumení stroje $D_0=2$, odpor vinutí a konstanta setrvačnosti $H=2\\,\\mathrm{s}$.</p>'+
 '<p>Oba grafy mají stejnou pevnou časovou osu. Záznam běží pětkrát zpomaleně. Zastav ho nebo táhni časem v kterémkoli grafu. Tlačítko <b>Špička</b> ukáže tři okamžité proudy a vybere největší absolutní hodnotu ze zaznamenaných vzorků. Detail můžeš přehrát dvacetkrát zpomaleně. Tlačítkem <b>Přehled</b> se vrátíš k celému záznamu.</p>'+
 '<p>Zkus při $50\\,\\mathrm{Hz}$ sepnout poblíž $-170^\\circ$. Bez klece může úhel dál klesat. Každý další pokles o $360^\\circ$ znamená, že se rotor za polem sítě opozdil o další elektrickou otáčku. První prokluz označuje svislá čárkovaná čára. Pokud jedna křivka kvůli velkému prokluzu zabírá většinu stupnice, vypni <b>Porovnat tlumení</b> a sleduj každý průběh zvlášť.</p>'+
 '<p>Model počítá až dvě sekundy chodu naprázdno. Během kývání počítá s konstantní amplitudou vnitřního napětí a pohybovou rovnicí pro otáčky blízké synchronním. Při velkém rozdílu frekvencí je průběh pouze názorný. Při překročení mezní odchylky otáček výpočet končí dříve.</p>'+
 '<details><summary>Postup řešení</summary><p>Srovnej napětí na 400 V. Zkus '+target+' Hz a sleduj, jak se ručka blíží k horní značce. Až bude uprostřed zelené výseče, stiskni mezerník. Zopakuj pokus s menším rozdílem frekvencí a porovnej proudový náraz.</p></details>'
},mount({root,variant,step,feedback}){
 const {ctx,canvas,bar,start,button,range,tag,draw,green,blue,gold,pink,ink,muted,grid,fmt,clamp,tau,text,rect,line,path,handle,dot,legend}=experiment(root,'Táhni za oranžový vrchol a srovnej napětí.');
 canvas.setAttribute('data-batch-labels','');
 const [u0,a0,df]=sets[variant%sets.length],M=Synchronizing,rad=Math.PI/180;
 const guide=document.getElementById('guide'),detail=.12;
 // Odchylku d zadáváme v setinách Hz, čas t v sekundách. Při ladění
 // integrujeme rozdíl frekvencí, za spínačem vše řídí jeden vzorek modelu.
 let part=0,u=u0,d=df>0?120:-120,preview=a0,scan=0,gridTime=0,t=0;
 let playing=false,last=0,anim=0,plot,slider,run=null,prev=null,compare=false,machine;
 let zoom=false,alternative=null,savedCursor=null;
 const fullSpan=()=>Math.max(run.end,alternative.end);
 const span=()=>zoom?Math.max(run.detailEnd,alternative.detailEnd):fullSpan();
 const end=()=>Math.min(run.end,span());
 const slowdown=()=>zoom?20:5;
 const supplyTag=tag('Síť  400 V  ·  50 Hz',blue);
 const minus=button('−',()=>tune(d-1)),plus=button('+',()=>tune(d+1));
 for(const b of [minus,plus]){
  b.title=(b===minus?'Snížit':'Zvýšit')+' frekvenci o 0,01 Hz';
  b.setAttribute('aria-label',b.title);b.style.cssText='font-size:1em;min-width:2.1em;padding-inline:.35em;color:'+gold
 }
 const cage=document.createElement('label');
 cage.style.cssText='display:flex;align-items:center;gap:.45em;min-height:2em;font-weight:600;cursor:pointer';
 const damper=document.createElement('input');
 damper.type='checkbox';damper.checked=true;
 damper.style.cssText='margin:0;width:1.1em;height:1.1em;accent-color:var(--teal);cursor:pointer;font:inherit';
 cage.append(damper,'Tlumicí klec');bar.append(cage);
 damper.onchange=()=>{
  if(!run)return;
  [run,alternative]=[alternative,run];
  machine.remove();machine=syncExerciseMachine(root,run.initial);
  // Při překročení mezní rychlosti může jeden záznam skončit dřív.
  const cursor=savedCursor??t;
  savedCursor=cursor>end()?cursor:null;
  t=Math.min(cursor,end());slider.set(t*1000);
  if(!playing||t>=end())stop();else resume();
  draw()
 };
 const close=button('Sepnout',measure,true);
 // Spínač zachytí polohu viditelnou při stisku, i když student tlačítko chvíli drží.
 close.onpointerdown=e=>{
  if(e.button||!e.isPrimary||part!==1)return;
  measure();draw()
 };
 const pause=button('Pozastavit',()=>playing?stop():play());
 const peak=button('Špička',()=>{
  zoom=!zoom;peak.textContent=zoom?'Přehled':'Špička';
  seek(zoom?run.peakTime:t)
 });
 peak.style.minWidth='5em';
 const overlay=button('Minulý pokus',()=>showPrevious(!compare));
 const pairLabel=cage.cloneNode(false),pair=damper.cloneNode(false);
 pair.checked=true;pairLabel.append(pair,'Porovnat tlumení');
 pairLabel.style.cssText+=';position:absolute;z-index:2;transform:translate(-100%,-50%);white-space:nowrap';
 root.append(pairLabel);
 function showPrevious(enabled){
  compare=enabled;
  if(enabled)pair.checked=false;
  overlay.setAttribute('aria-pressed',String(enabled));
  overlay.classList.toggle('primary',enabled)
 }
 pair.onchange=()=>{showPrevious(false);draw()};
 const retune=button('Zpět k ladění',()=>{
  stop();machine.remove();machine=null;prev=run;run=null;alternative=null;compare=false;zoom=false;savedCursor=null;
  part=1;configure();play()
 },true);
 function advance(stamp){
  if(!playing)return;
  const dt=clamp((stamp-last)/1000,0,.1);last=Math.max(stamp,last);
  if(!part)scan=(scan+dt/4)%1;
  else if(part===1){
   gridTime+=dt;
   if(d)preview=M.wrap((preview+dt*3.6*d)*rad)/rad
  }else{
   t=Math.min(end(),t+dt/slowdown());
   slider.set(t*1000);
   if(t>=end())stop()
  }
 }
 function tune(v){
  if(part!==1)return;
  advance(performance.now());
  d=clamp(Math.round(v),-500,500);slider.set(d);
  minus.disabled=d===-500;plus.disabled=d===500
 }
 function finishVoltage(){
  if(part||u!==400)return;
  stop();part=1;configure();play();draw()
 }
 function configure(){
  slider?.group.remove();
  supplyTag.hidden=!!run;cage.hidden=!part;
  minus.hidden=plus.hidden=close.hidden=part!==1;
  peak.hidden=retune.hidden=!run;peak.textContent='Špička';
  overlay.hidden=!run||!prev;pairLabel.hidden=!run;showPrevious(false);
  pause.style.minWidth=run?'8.5em':'7.4em';
  if(!part){
   step(1,3,'Přetáhni oranžový vrchol na modrou vlnu a pusť ho.');
   slider=range('Generátor',300,500,1,u,v=>v+' V',v=>u=v,gold);
   slider.a.onchange=finishVoltage
  }else if(part===1){
   step(2,3,'Dolaď frekvenci a sepni v zelené výseči tlačítkem nebo mezerníkem.');
   canvas.setAttribute('aria-label','Synchroskop a napětí. Tažením ručky nastav úhel, v grafu měň frekvenci. Mezerníkem sepni.');
   slider=range('Generátor',-500,500,1,d,v=>fmt(50+v/100,2)+' Hz',tune,gold);
   tune(d)
  }else{
   step(3,3,run.checks.every(Boolean)?'Přifázování se podařilo. Sleduj proudy a pohyb rotoru vůči síti.':
    !run.checks[1]?'Rozdíl frekvencí přesáhl 0,10 Hz. Sleduj proudy a pohyb rotoru.':
    'Sepnutí mimo zelenou výseč. Sleduj proudový náraz a kývání rotoru.');
   canvas.setAttribute('aria-label','Proud, moment a úhel rotoru po sepnutí. Tažením po grafu posuň čas.');
   slider=range('Čas po sepnutí',0,Math.round(fullSpan()*2000)/2,.5,0,v=>fmt(v,1)+' ms',v=>seek(v/1000),green);
   slider.group.lastChild.style.minWidth='6.6em';
   slider.a.onpointerdown=()=>{stop();draw()}
  }
  bar.insertBefore(slider.group,minus)
 }
 function stop(){
  playing=false;cancelAnimationFrame(anim);
  pause.textContent=run&&t>=end()?'Přehrát znovu':'Pokračovat'
 }
 function tick(stamp){
  if(!playing||root.hidden||document.hidden||guide.open)return;
  advance(stamp);draw();if(playing)anim=requestAnimationFrame(tick)
 }
 function resume(){
  if(!playing)return;
  cancelAnimationFrame(anim);last=performance.now();anim=requestAnimationFrame(tick)
 }
 function play(){
  if(playing)return;
  if(run&&t>=end()){savedCursor=null;t=0;slider.set(0)}
  playing=true;pause.textContent='Pozastavit';resume()
 }
 function seek(time){
  savedCursor=null;t=M.at(run,time).t;
  if(zoom&&t>end()){zoom=false;peak.textContent='Špička'}
  stop();slider.set(t*1000)
 }
 function measure(){
  if(part!==1)return;
  stop();
  const initial=M.create({voltage:u,df:d/100,delta:preview*rad,theta:tau*(gridTime*50%1)-Math.PI/2});
  // Obě varianty mají stejnou fázi sítě, úhel, napětí a počáteční otáčky.
  // Při přepínání se mění celý průběh od sepnutí, kurzor zůstává na místě.
  run=record(initial,damper.checked);
  alternative=record(initial,!damper.checked);
  machine=syncExerciseMachine(root,run.initial);
  part=2;t=0;configure();play()
 }
 function record(initial,withCage){
  const run=M.simulate({...initial,damper:withCage},2,{continueAfterSlip:true});
  // Odečty, krajní hodnoty i poloha kurzoru jsou ze stejných vzorků po 0,5 ms.
  run.peak=run.peakTime=run.maxMean=0;
  for(const sample of run.samples){
   sample.angle=M.wrap(sample.delta)/rad;
   run.maxMean=Math.max(run.maxMean,sample.current,Math.abs(sample.moment));
   const a=Math.max(...sample.i.map(Math.abs));
   if(a>run.peak){run.peak=a;run.peakTime=sample.t}
   sample.recordedPeak=run.peak;
  }
  run.detailEnd=Math.min(run.end,Math.max(detail,Math.ceil(run.peakTime/detail)*detail));
  return run
 }
 function setVoltage(y,mid,A){
  const perVolt=A*Math.sqrt(2/3)/420;
  u=Math.abs(mid-y-400*perVolt)<=6?400:clamp(Math.round((mid-y)/perVolt),300,500);
  slider.set(u)
 }
 // Křivky a jejich podsvícení vykreslíme jednou. Při přehrávání odkrýváme
 // hotovou vrstvu po kurzor. Po změně rozměrů nebo měřítka ji přepočítáme.
 const layers=new WeakMap();
 const rotorAngle=sample=>sample.delta/rad;
 let angleScale;
 function angleTicks(duration,second){
  if(angleScale?.run===run&&angleScale.second===second&&angleScale.duration===duration)return angleScale.ticks;
  // Stupnici určuje celé zobrazené časové okno, včetně zatím neodkryté části.
  let low=0,high=0;
  for(const record of second?[run,second]:[run]){
   const endIndex=Math.min(record.samples.length-1,Math.round(duration*2000));
   for(let i=0;i<=endIndex;i++){
    const value=rotorAngle(record.samples[i]);
    low=Math.min(low,value);high=Math.max(high,value)
   }
  }
  const padding=(high-low)*.04;
  if(low<0)low-=padding;
  if(high>0)high+=padding;
  const target=Math.max(1,(high-low)/5),power=10**Math.floor(Math.log10(target));
  const step=[1,2,5,10].find(factor=>factor*power>=target)*power;
  const first=Math.floor(low/step),last=Math.ceil(high/step);
  const ticks=first===last?[-1,0,1]:Array.from({length:last-first+1},(_,i)=>(first+i)*step);
  angleScale={run,second,duration,ticks};
  return ticks
 }
 function film(w,h,f){
  const q=M.at(run,t),other=compare?prev:null,cx=w*.179;
  const size=Math.max(0,Math.min(w*.342,h-7.9*f));
  const color=[green,blue,pink],torque='#7445ae';
  line(w*.355,4,w*.355,h-4,grid,1.4);
  text(cx,1.12*f,'Rotor vůči síti',ink,'center',1.22*f,650);
  const keys=[['Síť',green],['Rotor','#ca660c'],['Moment',torque]];
  keys.forEach(([s,c],j)=>text(cx+(j-1)*7.1*f,2.9*f,s,c,'center',f,650));
  machine.update(q,{x:canvas.offsetLeft+cx-size/2,y:canvas.offsetTop+(h-size)/2,size});
  text(cx,h-f*2.7,'Poloha rotoru   '+fmt(q.angle,2)+'°',gold,'center',1.2*f,650);
  text(cx,h-f*1.08,'Rozdíl frekvencí   '+(q.df>=.0005?'+':'')+fmt(q.df,3)+' Hz',muted,'center',f);

  // Stejná, pevná časová základna pro oba grafy. Detail zapíná pouze student.
  const L=w*.36+4*f,R=w-2.25*f,duration=span(),X=time=>L+(R-L)*time/duration;
  const angleColor='#ca660c',paired=pair.checked?[
   [run.initial.damper?run:alternative,angleColor,[],'S klecí'],
   [run.initial.damper?alternative:run,green,[8,5],'Bez klece']
  ]:null;
  const key=zoom?'peak':'maxMean';
  const maxCurrent=Math.max(run[key],alternative[key],other?.[key]||0);
  const unit=maxCurrent<.2 ? .025 : maxCurrent<1 ? .1 : maxCurrent<5 ? .25 : 1;
  const currentMax=Math.max(unit,Math.ceil(maxCurrent/unit)*unit);
  plot={L,R,duration};
  function graph(T,B,levels,curves,decimals,isAngle=false){
   const low=levels[0],high=levels.at(-1),Y=v=>T+(B-T)*(high-v)/(high-low);
   const zero=Y(0);
   rect(L,T,R-L,B-T,'#f3f8f8',4);
   for(const v of levels){
    line(L,Y(v),R,Y(v),v?grid:'#92a8ac',v?1:1.55);
    text(L-f*.52,Y(v),fmt(v,v?decimals:0)+(isAngle?'°':''),muted,'right',.92*f)
   }
   const ticks=zoom?6:5;
   for(let j=0;j<=ticks;j++){
    const time=duration*j/ticks,px=X(time);
    line(px,T,px,B,grid);
    text(px,B+1.03*f,fmt(time*1000)+(j===ticks?' ms':''),muted,'center',.94*f)
   }
   const slot=isAngle?1:0;
   if(!layers.has(run))layers.set(run,[]);
   const cache=layers.get(run);
   const layout=[w,h,canvas.width,canvas.height,low,high,duration,zoom,compare,isAngle&&pair.checked].join(',');
   if(cache[slot]?.layout!==layout){
    const {a:sx,d:sy}=ctx.getTransform();
    const x0=Math.floor((L-4)*sx),y0=Math.floor((T-4)*sy);
    const layer=document.createElement('canvas');
    layer.width=Math.ceil((R+4)*sx)-x0;layer.height=Math.ceil((B+4)*sy)-y0;
    const g=layer.getContext('2d'),grey=new Path2D();
    g.setTransform(sx,0,0,sy,-x0,-y0);
    function traces(record,previous,tint,dash=[]){
     const to=Math.round(Math.min(duration,record.end)*2000);
     const stride=Math.max(1,Math.floor(duration*2000/(R-L)));
     const paths=[];
     for(const [value,c] of curves){
      const points=[];
      for(let i=0;;i=Math.min(to,i+stride)){
       const sample=record.samples[i];
       points.push([X(sample.t),Y(value(sample))]);
       if(i===to)break
      }
      if(previous){
       grey.moveTo(...points[0]);
       for(let i=1;i<points.length;i++)grey.lineTo(...points[i])
      }else paths.push([points,tint||c,2.5,dash,isAngle?(dash.length?.6:1):.85])
     }
     if(paths.length)plotCurves(g,L,X(record.samples[to].t),zero,paths)
    }
    if(other)traces(other,true);
    if(isAngle&&paired){
     for(const [record,c,dash] of paired)traces(record,false,c,dash)
    }else traces(run,false);
    cache[slot]={layout,layer,x0,y0,grey}
   }
   const {layer,x0,y0,grey}=cache[slot];
   const cursor=X(q.t);
   ctx.save();
   if(other){
    ctx.strokeStyle='#81919a';ctx.lineWidth=1.65;ctx.setLineDash([6,5]);ctx.stroke(grey)
   }
   if(playing){
    ctx.beginPath();ctx.rect(L-4,T-4,cursor-L+4,B-T+8);ctx.clip()
   }
   ctx.resetTransform();ctx.drawImage(layer,x0,y0);ctx.restore();
   if(isAngle){
    for(const [record,color] of paired||[[run,pink]]){
     const slip=record.firstSlip;
     if(slip!==null&&slip<=duration&&(!playing||q.t>=slip))line(X(slip),T,X(slip),B,color,1.8,[6,4])
    }
   }
   line(cursor,T,cursor,B,ink,1.45,[4,4]);
   if(isAngle&&paired){
    for(const [record,c] of paired)if(t<=record.end)dot(cursor,Y(rotorAngle(M.at(record,t))),c,record.initial.damper?.43*f:.29*f,'white',1.3)
   }else for(const [value,c] of curves)dot(cursor,Y(value(q)),c,.32*f,'white',1.4)
  }
  const header=1.05*f;
  let curves;
  if(zoom){
   text(L,header,'Proudy (p. u.)',ink,'left',1.06*f,650);
   const slot=(R-L-17*f)/3;
   color.forEach((c,k)=>{
    const x=L+7.3*f+k*slot;
    text(x,header,'ABC'[k],c,'left',f,650);
    text(x+1.04*f,header,fmt(q.i[k],3),c,'left',f,550)
   });
   curves=color.map((c,k)=>[s=>s.i[k],c])
  }else{
   text(L,header,'Efektivní proud',blue,'left',f,650);
   text(L+8.05*f,header,fmt(q.current,3)+' p. u.',blue,'left',f,600);
   text((R+L)/2,header,'Střední moment',torque,'left',f,650);
   text((R+L)/2+8.4*f,header,fmt(q.moment,3)+' p. u.',torque,'left',f,600);
   curves=[[s=>s.current,blue],[s=>s.moment,torque]]
  }
  if(zoom)text(R,header,'Špička   '+fmt(playing?q.recordedPeak:run.peak,3)+' p. u.',ink,'right',f,600);
  graph(2.55*f,h/2-2*f,[-currentMax,0,currentMax],curves,unit===.025?3:currentMax%1?2:0);
  const row=h/2+1.08*f;
  pairLabel.style.left=canvas.offsetLeft+R+'px';
  pairLabel.style.top=canvas.offsetTop+row+'px';
  pairLabel.style.fontSize=.94*f+'px';
  if(paired){
   text(L,row,'Úhel',ink,'left',1.02*f,650);
   paired.forEach(([record,c,dash,label],i)=>{
    const x=L+3*f+i*(R-L-14.5*f)/2;
    line(x,row,x+1.55*f,row,c,2.8,dash);
    const value=t>record.end?'—':fmt(rotorAngle(M.at(record,t)),2)+'°';
    text(x+1.95*f,row,label+'  '+value,c,'left',.96*f,650)
   })
  }else{
   text(L,row,'Úhel rotoru',ink,'left',1.06*f,650);
   if(other)legend([['Minule','#72848d',[6,5]]],L+9*f,row);
   text(R-10.5*f,row,playing?'Zpomaleno '+slowdown()+'×':q.t===end()?'Konec záznamu':'Pozastaveno',muted,'right',f,600)
  }
  graph(h/2+2.55*f,h-2*f,angleTicks(duration,paired?alternative:other),[[rotorAngle,angleColor]],0,true);
  const valid=run.checks.every(Boolean);
  feedback(valid,run.endReason==='speed-limit'&&q.t===run.end?'Odchylka otáček překročila mez modelu.':
   run.firstSlip!==null&&q.t>=run.firstSlip?'První prokluz v čase '+fmt(run.firstSlip*1000,1)+' ms. Další průběh je orientační.':
   other?'Minulý pokus je šedě. Špička proudu byla '+fmt(other.peak,3)+' p. u.':
   !run.peak?'Napětí se shodují. Vyrovnávací proud je nulový a rotor vůči síti stojí.':
   paired?'Stroj a horní graf ukazují průběh '+(run.initial.damper?'s klecí.':'bez klece.'):
   'Sepnutí při '+fmt(run.initial.delta/rad,1)+'° a '+fmt(50+run.initial.df,2)+' Hz. Tažením po grafu posuň čas.')
 }
 function paint(w,h,f){
  if(run){film(w,h,f);return}
  const cx=w*.179,cy=h*.47,r=Math.min(w*.148,h*.335),z=part?preview:0,th=z*rad;
  const x=(s=1,a=th)=>cx-r*s*Math.sin(a),y=(s=1,a=th)=>cy-r*s*Math.cos(a);
  text(cx,1.3*f,'Synchroskop',ink,'center',1.22*f,650);
  line(w*.355,4,w*.355,h-4,grid,1.4);
  const ring=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
  ring.addColorStop(0,'#b3c9cc');ring.addColorStop(.42,'#edf4f6');ring.addColorStop(1,'#93adb6');
  dot(cx,cy,ring,r*1.047,'#8ba4ab',1.2);
  dot(cx,cy,'#17384a',r*.999,'#f8fdfd',1.4);
  const face=ctx.createRadialGradient(cx,cy,r*.52,cx,cy,r*.86);
  face.addColorStop(0,'#fff');face.addColorStop(1,'#edf4f6');
  dot(cx,cy,face,r*.85,'#577586',1.4);
  const sector=(radius,from,to,color,width)=>{
   ctx.save();ctx.lineCap='butt';ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();
   ctx.arc(cx,cy,radius,-tau/4-from*rad,-tau/4-to*rad,to>from);ctx.stroke();ctx.restore()
  };
  sector(r*.922,-5,5,'#33d5a5',r*.145);
  for(let n=0;n<360;n+=5){
   const b=n*rad;
   line(x(.976,b),y(.976,b),x(n%30?.928:.87,b),y(n%30?.928:.87,b),n%30?'#b9d1da':'#fff',n%30?1.1:2.1);
   if(n&&n%45===0)text(x(.711,b),y(.711,b),fmt(n>180?n-360:n)+'°',ink,'center',f*.96,600)
  }
  const tone=part&&Math.abs(z)<=5&&Math.abs(d)<=10?green:gold;
  if(part&&Math.abs(z)>.2){
   sector(.546*r,0,z,tone+'22',.14*r);
   sector(.614*r,0,z,tone,1.8);
   dot(x(.614),y(.614),tone,f*.21,'',0)
  }
  const side=(a,b)=>[cx+r*(-a*Math.sin(th)+b*Math.cos(th)),cy+r*(-a*Math.cos(th)-b*Math.sin(th))];
  ctx.save();ctx.shadowColor='#122d4840';ctx.shadowOffsetY=1.5;ctx.shadowBlur=3;
  path([side(-.16,-.02),side(.76,-.019),side(.76,-.055),side(.93,0),side(.76,.055),side(.76,.019),side(-.16,.02)],tone,0,[],true);
  ctx.restore();dot(cx,cy,ink,f*.66);dot(cx,cy,'#a4c1c9',f*.32,'#eaf3f7',1.2);
  text(cx,h-f*2.7,'Fázový rozdíl   '+fmt(z,1)+'°',tone,'center',1.2*f,650);
  text(cx,h-f*1.08,part===0?'Porovnání při stejné fázi':('Rozdíl frekvencí   '+(d>0?'+':'')+fmt(d/100,2)+' Hz'),muted,'center',f);
  const L=w*.36+4.4*f,R=w-2.45*f,T=f*4.8,B=h-4.1*f,mid=(B+T)/2,A=(B-T)/2;
  const scale=420;
  const X=j=>L+(R-L)*j,Y=v=>mid-A*v/scale;
  plot={L,R,T,B,mid,A,cx,cy,r};
  const periodCount=part?5:1,spanMs=20*periodCount;
  legend([['Síť',blue,[8,5]],['Generátor',gold]],L,f*1.35);
  text(R,f*1.35,part?'Ladění frekvence':'Amplituda',ink,'right',f*1.1,600);
  const bg=ctx.createLinearGradient(0,T,0,B);
  bg.addColorStop(0,'#f2f7fa');bg.addColorStop(.5,'#fbfcfc');bg.addColorStop(1,'#f2f7fa');
  rect(L,T,R-L,B-T,bg,4);
  for(let k=1;k<periodCount;k+=2)rect(X(k/periodCount),T,(R-L)/periodCount,B-T,'#315eac08');
  text(L-3,Y(scale)-f*1.45,'Fázové napětí (V)',ink,'left',f,600);
  for(const v of [-400,-200,0,200,400]){
   line(L,Y(v),R,Y(v),v?grid:'#92a8ac',v?1:1.55);text(L-f*.6,Y(v),fmt(v),muted,'right',f*.94)
  }
  const ticks=spanMs===100?10:4;
  for(let n=0;n<=ticks;n++){
   const j=n/ticks;line(X(j),T,X(j),B,spanMs===100&&n%2?grid:'#c2d6d9');text(X(j),B+1.14*f,n*spanMs/ticks,muted,'center',f)
  }
  text(R,B+2.72*f,'t (ms)',ink,'right',f,600);
  const co=Math.sqrt(2/3),hz=part?50+d/100:50;
  const wave=(value,freq,phase,t)=>co*value*Math.sin(tau*t*periodCount*freq/50+phase);
  const sampling=Math.ceil(R-L);
  const trace=(v,freq,phase)=>Array.from({length:sampling+1},(_,i)=>[X(i/sampling),Y(wave(v,freq,phase,i/sampling))]);
  const supply=trace(400,50,0),generated=trace(u,hz,th);
  plotCurves(ctx,L,R,mid,[[generated,gold,3.15],[supply,blue,2.55,[8,5],.8]]);
  if(!part){
   line(X(scan),T,X(scan),B,'#3555697a',1.5,[3,5]);
   dot(X(scan),Y(wave(u,hz,th,scan)),gold,f*.43);
   dot(X(scan),Y(wave(400,50,0,scan)),blue,f*.32);
   handle(X(.25),Y(u*co),gold,'↕')
  }else{
   const from=.4,to=from+1000/hz/spanMs,markY=T+.96*f;
   for(const j of [from,to]){
    const py=Y(wave(u,hz,th,j));
    line(X(j),markY,X(j),py,gold+'8a',1.25,[3,4]);
    dot(X(j),py,gold,.34*f,'white',1.6)
   }
   line(X(from),markY,X(to),markY,gold,2.2);
   for(const j of [from,to])line(X(j),markY-.32*f,X(j),markY+.32*f,gold,2.2);
   text(R,T-f*1.45,'Perioda generátoru   '+fmt(1000/hz,2)+' ms',gold,'right',f,600)
  }
  text(L,B+2.72*f,'Generátor   '+u+' V   ·   '+fmt(hz,2)+' Hz',gold,'left',f,600);
  feedback(false,!part?(u===400?'Amplitudy se shodují. Pusť vrchol.':u<400?'Zvětši amplitudu oranžové vlny.':'Zmenši amplitudu oranžové vlny.'):
   Math.abs(d)>10?'Pro úspěšné sepnutí dolaď frekvenci mezi 49,90 a 50,10 Hz.':
   Math.abs(z)<=5?'Ručka je ve výseči. Teď sepni.':
   !d?'Frekvence se shodují. Rozběhni ručku tlačítkem − nebo +, případně ji přetáhni.':
   'Ručku můžeš chytit a nastavit přesný úhel sepnutí.')
 }
 const onSpace=e=>{
  if(e.repeat||e.defaultPrevented||e.code!=='Space'||!root.clientWidth||part!==1||guide.open||e.target.closest('a,select,button:not(.primary),input[type=checkbox]'))return;
  e.preventDefault();measure();draw()
 };
 window.addEventListener('keydown',onSpace);
 const watch=new MutationObserver(resume);watch.observe(root,{attributes:true,attributeFilter:['hidden']});
 guide.addEventListener('close',resume);document.addEventListener('visibilitychange',resume);
 configure();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)stop();else play();
 function onDial(px,py){
  return part===1&&Math.hypot(px-plot.cx,py-plot.cy)<=plot.r*1.07
 }
 const cleanup=start(paint,(px,py)=>{
  const {L,R,mid,A,cx,cy}=plot;
  if(onDial(px,py)){
   stop();
   return (x,y)=>{
    if(part!==1||Math.hypot(x-cx,y-cy)<6)return;
    preview=Math.atan2(cx-x,cy-y)/rad;
    if(Math.abs(preview)<2)preview=0
   }
  }
  if(px<L-16)return null;
  if(!part)return (_,y)=>setVoltage(y,mid,A);
  if(run){
   const duration=plot.duration;
   return x=>seek(clamp((x-L)/(R-L),0,1)*duration)
  }
  const initial=d;
  return x=>tune(initial+(px-x)*1000/(R-L))
 },(x,y)=>canvas.style.cursor=onDial(x,y)?'grab':x<plot.L-16?'default':part?'ew-resize':'ns-resize',()=>{
  stop();machine?.remove();watch.disconnect();guide.removeEventListener('close',resume);
  document.removeEventListener('visibilitychange',resume);window.removeEventListener('keydown',onSpace);
  canvas.removeEventListener('pointerup',finishVoltage)
 });
 canvas.addEventListener('pointerup',finishVoltage);
 return cleanup
}});
})();
