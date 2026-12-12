(()=>{
 const letters=['A','B','C'];
 function characteristic(sm){
  const p={...AMTorque.defaults,rotor:'wound',voltage:400,rext:.2,statorResistance:true,timePct:0,spacePct:0};
  const lo=sm?-180:0,hi=sm?0:60*AMTorque.fixed.f/AMTorque.fixed.p;
  const cap=sm?1.2:200,load=sm?.6:110;
  const torque=sm?x=>-Math.sin(x*Math.PI/180):x=>AMTorque.point(p,x).total;
  // Maximum a oba průsečíky určujeme přímo z modelu, nezávisle na rastru grafu.
  let l=lo,r=hi;
  for(let i=0;i<56;i++){
   const a=(2*l+r)/3,b=(l+2*r)/3;
   if(torque(a)<torque(b))l=a;else r=b;
  }
  const peak=sm?-90:(l+r)/2;
  function crossing(a,b,rising){
   for(let i=0;i<50;i++){
    const c=(a+b)/2;
    if((torque(c)<load)===rising)a=c;else b=c;
   }
   return (a+b)/2;
  }
  const unstable=crossing(lo,peak,true),stable=crossing(peak,hi,false);
  return {lo,hi,cap,load,torque,peak,unstable,stable,
   stops:[lo,unstable,peak,stable,hi],targets:[sm?unstable:lo,peak,stable],
   names:[sm?'Nestabilní bod':'Záběrný moment',sm?'Mez stability':'Moment zvratu','Stabilní pracovní bod']};
 }

 lesson({
  id:'motory',title:'Momentové charakteristiky',cardTitle:'Moment motoru',source:'am02-momentova-charakteristika',
  topic:'Momentová charakteristika AM',variants:2,variantLabels:['Asynchronní motor','Synchronní motor'],
  alternate:{id:'motory-sm',source:'sm03-torque',topic:'Momentová charakteristika'},
  intro:'Který průsečík se zátěží je stabilní?',
  help(variant){
   const controls=`<h3>Jak umístit značku</h3>
    <p>Přetáhni značku z horní řady na modrou křivku. Můžeš také vybrat značku a kliknout v grafu. Značka se přichytí k význačnému bodu, správné umístění potvrdí fajfka. Pokud se značky sejdou v jednom bodě, každou můžeš dál uchopit za její písmeno.</p>
    <p>Klávesou Tab vyber značku. Šipky vlevo a vpravo ji posouvají po křivce. S klávesou Ctrl přejdeš k sousednímu význačnému bodu. Home a End zvolí kraje grafu.</p>`;
   return controls+(variant===1?String.raw`
    <h3>Proč má jeden motor dva rovnovážné úhly?</h3>
    <p>Uvažujeme synchronní motor s hladkým rotorem připojený k tvrdé síti. Budicí proud i napětí sítě jsou stálé. Zanedbáváme odpor statoru a ztráty. Zátěžný úhel $\beta$ měříme od svorkového napětí k budicímu napětí. V motorickém chodu rotor za polem zaostává a $\beta$ je záporný.</p>
    <p>Modrá křivka je $M/M_{\max}=-\sin\beta$. Přerušovaná přímka udává stálý zatěžovací moment $M_{\mathrm z}=0{,}6\,M_{\max}$. V obou průsečících jsou otáčky synchronní a momenty se rovnají. Liší se odezva na malou změnu úhlu.</p>
    <p>Když rotor trochu předběhne svou rovnovážnou polohu, úhel se zvětší. Má-li se rotor vracet, musí motor vyvinout menší moment než zátěž. To platí na klesající větvi, kde je synchronizační tuhost $K_{\mathrm s}=-\mathrm d M/\mathrm d\beta$ kladná. Bez tlumení může rotor kolem stabilní polohy dále kývat.</p>
    <details><summary>Postup řešení</summary>
    <p>Umísti A na levý průsečík při $-143{,}1^\circ$. Na rostoucí větvi se odchylka zvětšuje. B patří na vrchol při $-90^\circ$. Tam je tuhost nulová a větší stálý moment už motor při daném buzení neunese. C patří na pravý průsečík při $-36{,}9^\circ$.</p></details>
    <h3>Pokus pro společnou výuku</h3>
    <p>Začni pravým průsečíkem. Posuň značku C kousek doprava a porovnej modrou křivku s přímkou zátěže. Zátěž nyní rotor brzdí. Zopakuj stejný posun u levého průsečíku. Tam má motor momentu přebytek a odchylka dál roste. Ptej se, proč samotná rovnost momentů k rozhodnutí nestačila.</p>
    <p>Podklad pro synchronizační moment je Bartoš, <i>Teorie elektrických strojů</i>, s. 124–127, obr. 125.</p>`:String.raw`
    <h3>Dokáže se motor s touto zátěží rozběhnout?</h3>
    <p>Kroužkový asynchronní motor už běží. Přerušovaná přímka představuje stálý zatěžovací moment $M_{\mathrm z}=110\,\mathrm{N\,m}$. Je-li modrá křivka nad přímkou, motor zrychluje. Pod přímkou zpomaluje. V obou průsečících jsou momenty v rovnováze.</p>
    <p>Záběrný moment odečteš při nulových otáčkách. Je menší než moment zátěže, takže se motor pod touto zátěží sám nerozběhne. Můžeš si představit rozběh bez zátěže a její následné připojení při dostatečných otáčkách.</p>
    <p>Počítáme ustálenou charakteristiku z náhradního schématu pro sdružené napětí $400\,\mathrm V$, frekvenci $50\,\mathrm{Hz}$ a dvě pólové dvojice. Přídavný odpor rotoru přepočtený na stator je $R'_{\mathrm{ext}}=0{,}20\,\Omega$. Skluz $s=1-n/n_{\mathrm s}$ klesá s otáčkami $n$. Při synchronních otáčkách $n_{\mathrm s}=1500\,\mathrm{min}^{-1}$ je moment nulový. Mechanické ztráty zanedbáváme.</p>
    <details><summary>Postup řešení</summary>
    <p>Umísti A na levý kraj křivky při $n=0$, kde motor vyvíjí $69{,}2\,\mathrm{N\,m}$. B patří na vrchol při přibližně $1186\,\mathrm{min}^{-1}$. Moment zvratu je $161{,}2\,\mathrm{N\,m}$. C umísti na pravý průsečík při přibližně $1383\,\mathrm{min}^{-1}$. Při malém poklesu otáček tam motor získá převahu nad zátěží a zrychlí zpět.</p></details>
    <h3>Pokus pro společnou výuku</h3>
    <p>Přesuň C na levý průsečík při přibližně $662\,\mathrm{min}^{-1}$. Posuň ji kousek doleva. Motor vyvíjí menší moment než zátěž a bude dál zpomalovat. Stejný posun od pravého průsečíku má opačný účinek. Nech spolužáky vysvětlit, proč se již roztočený motor může ustálit, i když se s připojenou zátěží nerozběhne.</p>
    <p>Podklad pro moment a skluz je Fitzgerald, Kingsley a Umans, <i>Electric Machinery</i>, kap. 6.2–6.5 a 6.7.</p>`);
  },
  mount({root,variant,step,feedback}){
   const sm=variant===1,m=characteristic(sm);
   const {canvas,bar,ctx,start,draw,green,blue,gold,pink,ink,muted,grid,clamp,fmt,dot,line,text}=experiment(root,
    'Moment motoru a stálá zátěž. Klávesou A, B nebo C vyber značku a šipkami ji posuň. Ctrl se šipkou přejde na další význačný bod.');
   const colors=[gold,pink,green],marks=[null,null,null],span=m.hi-m.lo;
   const sample=Array.from({length:901},(_,i)=>m.torque(m.lo+i*span/900));
   const math=src=>'<span class="pl-math">'+katex.renderToString(src,{output:'html',throwOnError:true})+'</span>';
   const num=(v,d=0)=>fmt(v,d).replace('−','-').replace(',','{,}');
   const ok=i=>marks[i]===m.targets[i];
   let active=0,drag=null,chart,handles=[],font,cache,cacheKey='',lastRead='';
   bar.style.display='grid';bar.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
   const buttons=m.names.map((name,i)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.marker=letters[i];b.style.cssText='touch-action:none;user-select:none;cursor:grab;font-weight:600;gap:.55em';
    b.innerHTML='<span style="display:inline-grid;place-items:center;width:1.55em;height:1.55em;background:'+colors[i]+';color:white;border-radius:50%">'+letters[i]+'</span>'+name+'<span aria-hidden="true" style="color:'+green+'">✓</span>';
    b.onclick=e=>{if(!e.detail){active=i;draw()}};
    b.onpointerdown=e=>begin(e,i,true);
    b.onkeydown=e=>key(e,i);
    bar.append(b);return b;
   });
   // Vektorová sazba má vlastní vrstvu. Při tahu se mění jen odečet.
   const axes=document.createElement('div'),read=document.createElement('div');
   for(const node of [axes,read]){
    node.className='motor-labels';node.setAttribute('data-plain-text','');
    node.style.cssText='position:absolute;pointer-events:none;white-space:nowrap;line-height:1.1';
    root.append(node);
   }
   function layout(w,h,f){
    const left=3.35*f,right=w-2.05*f,top=2.8*f,bottom=h-3.48*f;
    const X=x=>left+(x-m.lo)*(right-left)/span,Y=y=>bottom-(bottom-top)*y/m.cap;
    chart={left,right,top,bottom,X,Y,w,h};
    canvas.dataset.plot=JSON.stringify({left,right,top,bottom,lo:m.lo,hi:m.hi,cap:m.cap});
    const key=[canvas.width,canvas.height,w,h,f,canvas.offsetTop].join('/');
    if(cacheKey===key)return;
    cacheKey=key;
    cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;
    const c=cache.getContext('2d');c.setTransform(ctx.getTransform());
    function segment(x,y,u,v,color=grid,l=1,dash=[]){
     c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=l;c.stroke();
    }
    let html='';
    function caption(x,y,s,align=50,color=muted){
     html+='<div style="position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-'+align+'%,-50%);color:'+color+'">'+s+'</div>';
    }
    const rows=sm?6:5;
    for(let i=0;i<=6;i++){
     const v=m.lo+span*i/6,x=X(v);
     segment(x,top,x,bottom);caption(x,bottom+1.02*f,math(num(v)+(sm?'^\\circ':'')));
    }
    for(let i=0;i<=rows;i++){
     const v=m.cap*i/rows,y=Y(v);
     segment(left,y,right,y);caption(left-.52*f,y,math(num(v,sm&&i%5!==0?1:0)),100);
    }
    segment(left,top,left,bottom,'#809a9e',1.25);
    segment(left,bottom,right,bottom,'#809a9e',1.25);
    const points=sample.map((v,i)=>[left+i*(right-left)/(sample.length-1),Y(v)]);
    plotCurves(c,left,right,bottom,[[points,blue,Math.max(3,.19*f)]]);
    segment(left,Y(m.load),right,Y(m.load),gold,2.1,[.56*f,.34*f]);
    segment(3,1.05*f,1.95*f,1.05*f,blue,3.2);
    caption(2.42*f,1.05*f,math(sm?'M/M_{\\max}':'M\\;[\\mathrm{N\\,m}]'),0,ink);
    caption(w-.4*f,1.05*f,'<span style="display:inline-block;width:2em;border-top:2px dashed currentColor;vertical-align:middle;margin-right:.5em"></span>Zátěž '+math(sm?'M_{\\mathrm z}=0{,}6\\,M_{\\max}':'M_{\\mathrm z}=110\\,\\mathrm{N\\,m}'),100,gold);
    caption((left+right)/2,h-.83*f,sm?'Zátěžný úhel '+math('\\beta'):'Otáčky '+math('n\\;[\\mathrm{min}^{-1}]'),50,ink);
    axes.style.left=canvas.offsetLeft+'px';axes.style.top=canvas.offsetTop+'px';axes.style.fontSize=f+'px';
    axes.innerHTML=html;
    read.style.left=canvas.offsetLeft+.46*w+'px';read.style.top=canvas.offsetTop+1.05*f+'px';
    read.style.transform='translate(-50%,-50%)';read.style.fontSize=f+'px';
   }
   function update(){
    const count=letters.filter((_,i)=>ok(i)).length;
    for(const [i,b] of buttons.entries()){
     b.dataset.correct=String(ok(i));b.setAttribute('aria-pressed',String(i===active));
     b.setAttribute('aria-label',letters[i]+' · '+m.names[i]+(ok(i)?', správně':''));
     b.style.borderColor=i===active?colors[i]:'#c1d5ce';
     b.style.color=i===active?colors[i]:ink;
     b.style.background=i===active?colors[i]+'0c':'';
     b.lastElementChild.style.visibility=ok(i)?'visible':'hidden';
    }
    canvas.dataset.marks=JSON.stringify(marks);
    const x=marks[active],key=active+'/'+x;
    if(lastRead!==key){
     lastRead=key;
     read.style.color=x===null?muted:colors[active];
     read.innerHTML=x===null?(sm?'Hladký rotor · stálé buzení':'Kroužkový rotor · '+math('400\\,\\mathrm V')+' · '+math('50\\,\\mathrm{Hz}')):
      '<b>'+letters[active]+'</b>　'+math(sm?'\\beta='+num(x,1)+'^\\circ':'n='+num(x)+'\\,\\mathrm{min}^{-1}')+
      '　'+math(sm?'M/M_{\\max}='+num(m.torque(x),3):'M='+num(m.torque(x),1)+'\\,\\mathrm{N\\,m}');
    }
    step(Math.min(3,count+1),3,sm?'Vyznač na křivce oba pracovní body a mez stability.':'Motor už běží se stálou zátěží. Přetáhni tři značky na křivku.');
    const good=[
     sm?'Při posunu doprava motor přidá moment. Odchylka poroste.':'Záběrný moment je menší než zatěžovací. Motor se sám nerozběhne.',
     sm?'Na vrcholu je synchronizační tuhost nulová.':'Při momentu zvratu vyvíjí motor největší moment.',
     sm?'Při posunu doprava moment klesne. Zátěž brzdí rotor a vrací ho zpět.':'Když otáčky klesnou, moment motoru vzroste a motor zrychlí zpět.'
    ];
    let msg='Uchop značku za písmeno nebo vyber značku a klikni do grafu.';
    if(count===3)msg=sm?'Správně. Jen v pravém průsečíku působí moment proti změně úhlu.':'Správně. Na pravé větvi motor při poklesu otáček zrychlí zpět.';
    else if(ok(active))msg=good[active];
    else if(x===m.unstable)msg=sm?'Nestabilní bod. Při posunu doprava motor zrychluje dál.':'Nestabilní bod. Po zpomalení převáží zátěž a motor dál zpomaluje.';
    else if(x===m.stable)msg=sm?'Tady při větším úhlu moment klesá. Tento průsečík je stabilní.':'Při vyšších otáčkách převáží zátěž. Tento průsečík je stabilní.';
    else if(x!==null)msg=active===1?'Hledej vrchol modré křivky.':!sm&&active===0?'Při záběru stojí rotor v klidu.':
     (m.torque(x)>m.load?'Motor zrychluje. ':'Motor zpomaluje. ')+'Hledej průsečík se zátěží.';
    // Při pouhém přejetí přes cíl se splnění do galerie ještě neukládá.
    feedback(!drag&&count===3,msg);
   }
   function paint(w,h,f){
    font=f;layout(w,h,f);
    ctx.drawImage(cache,0,0,w,h);
    const {X,Y,top,bottom,left,right}=chart;
    const anchors=marks.map((v,i)=>v===null?null:{x:X(v),y:Y(m.torque(v)),i}).filter(Boolean);
    // I při shodě tří souřadnic musí jít uchopit každé písmeno zvlášť.
    handles=[];
    for(const {x,y,i} of anchors){
     const sign=marks[i]<m.peak?-1:1;
     let best,score=Infinity;
     for(const [u,v] of [[0,-2.16],[1.55,-1.85],[-1.55,-1.85],[2.12,-.7],[0,2.16],[-1.55,1.85],[-2.12,.7],
       [-2.4,-2.4],[2.4,2.4],[0,-4.55],[0,4.55],[-4.6,-1.6],[4.6,-1.6],[-1.8,-4.6],[1.8,-4.6]]){
      const a=x+sign*u*f,b=y+v*f;
      if(a<left+1.05*f||a>right+.92*f||b<top-.52*f||b>bottom-.92*f)continue;
      const overlaps=handles.filter(h=>Math.hypot(h.a-a,h.b-b)<2.13*f).length+
       anchors.filter(p=>Math.hypot(p.x-a,p.y-b)<1.45*f).length;
      const hitsCurve=[-.85,0,.85].some(d=>{
       const xx=a+d*f;
       return xx>=left&&xx<=right&&Math.abs(Y(m.torque(m.lo+(xx-left)*span/(right-left)))-b)<1.05*f;
      });
      const cost=100*overlaps+5*hitsCurve+4*(Math.abs(b-Y(m.load))<1.02*f)+Math.hypot(u,v);
      if(cost<score){score=cost;best={x,y,a,b,i}}
     }
     handles.push(best||{x,y,a:x,b:y-2*f,i});
    }
    for(const {x,y,a,b,i} of handles)line(x,y,a,b,colors[i],2);
    for(const {x,y,a,b,i} of handles){
     const c=colors[i];
     dot(x,y,c,.39*f);
     if(i===active)dot(a,b,c+'22',1.13*f,'',0);
     dot(a,b,c,.9*f);text(a,b-.04*f,letters[i],'white','center',.94*f,700);
    }
    update();
   }
   function hit(x,y){
    let nearest=null,d=font*1.35;
    for(const h of handles){
     const r=Math.min(Math.hypot(x-h.a,y-h.b),Math.hypot(x-h.x,y-h.y));
     if(r<d){nearest=h;d=r}
    }
    return nearest;
   }
   function coordinates(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*chart.w/r.width,(e.clientY-r.top)*chart.h/r.height];
   }
   function begin(e,i,fromBar){
    if(e.button!==0||drag||!chart)return;
    const [x,y]=coordinates(e),handle=fromBar?null:hit(x,y);
    active=handle?handle.i:i;
    e.currentTarget.focus({preventScroll:true});
    drag={id:e.pointerId,fromBar,initial:marks[active],dx:handle?x-handle.x:0};
    e.currentTarget.setPointerCapture(e.pointerId);
    if(fromBar||handle)draw();else move(e);
   }
   function move(e){
    if(!chart)return;
    const [x,y]=coordinates(e);
    if(!drag){canvas.style.cursor=hit(x,y)?'grab':'crosshair';return}
    if(drag.id!==e.pointerId)return;
    if(drag.fromBar&&(y<0||y>chart.h||x<0||x>chart.w))return;
    drag.fromBar=false;
    const unit=span/(chart.right-chart.left);
    const raw=clamp(m.lo+(x-chart.left-drag.dx)*unit,m.lo,m.hi);
    const near=m.stops.find(v=>Math.abs(v-raw)<=1.18*font*unit);
    const next=near??(sm?Math.round(raw*10)/10:Math.round(raw));
    if(next!==marks[active]){marks[active]=next;draw()}
   }
   function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(e.type==='pointercancel')marks[active]=drag.initial;
    drag=null;draw();
   }
   function key(e,i){
    if(drag)return;
    const letter=letters.indexOf(e.key.toUpperCase());
    if(letter>=0&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     e.preventDefault();active=letter;buttons[active].focus({preventScroll:true});draw();return;
    }
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();active=i;
    const dir=e.key==='ArrowRight'?1:-1,old=marks[i]??m.lo;
    const next=(dir===1?m.stops:[...m.stops].reverse()).find(v=>dir*(v-old)>1e-8);
    const increment=sm?1:5;
    marks[i]=e.key==='Home'?m.lo:e.key==='End'?m.hi:
     next!==undefined&&(e.ctrlKey||Math.abs(next-old)<=increment)?next:clamp(old+dir*increment,m.lo,m.hi);
    draw();
   }
   canvas.onpointerdown=e=>begin(e,active,false);
   canvas.onkeydown=e=>key(e,active);
   root.onpointermove=move;
   root.onpointerup=root.onpointercancel=root.onlostpointercapture=end;
   return start(paint);
  }
 });
})();
