(()=>{
lesson({
 id:'posuv',title:'Fázový posuv proudu',source:'mat-operace',topic:'Geometrie komplexních operací',
 variants:3,inlineVariants:true,intro:'Teče proud při nulovém napětí?',
 help:String.raw`<h3>Co by ukázal osciloskop?</h3>
<p>Zdroj sinusového napětí napájí vždy jediný ideální prvek. Vyber zapojení. Nastav proud tažením za červený hrot nebo vodorovným posunem červené křivky. Na vybraném tlačítku fungují i šipky po $1^\circ$ a se Shiftem po $15^\circ$. Každé zapojení si pamatuje vlastní nastavení.</p>
<p>Modré napětí čti vlevo ve voltech, červený proud vpravo v ampérech. Jejich velikosti mají různá měřítka. Porovnej okamžiky průchodu nulou a polohy vrcholů. Svislá čára ukazuje okamžik $t=T=20\,\mathrm{ms}$, kdy napětí prochází nulou a roste.</p>
<h3>Jak spolu souvisejí oba grafy?</h3>
<p>Volíme $u(t)=\hat U\sin(\omega t)$ a $i(t)=\hat I\sin(\omega t+\varphi_i)$, kde $\omega=2\pi f$ a $T=1/f$. Fázor $\overline U$ míří doprava. Otočením $\overline I$ proti směru hodinových ručiček zvětšíš fázi $\varphi_i$ a posuneš proud v čase doleva. Výška hrotu na stupnici amplitud dává $i(T)=\hat I\sin\varphi_i$. Vodorovná úsečka nad grafem měří vzdálenost vrcholů $|\Delta t|=T|\varphi_i|/360^\circ$ pro úhel ve stupních.</p>
<details><summary>Postup řešení</summary>
<p><b>Rezistor.</b> Platí $i=u/R$. Oba průběhy musí růst z nuly společně. Fázory mají shodný směr, $\overline I=\overline U/R$.</p>
<p><b>Induktor.</b> Z $u=L\,\mathrm di/\mathrm dt$ plyne, že při nulovém napětí má proud vodorovnou tečnu. Napětí se mění ze záporného na kladné, takže proud přestává klesat a začíná růst. Minimum odpovídá $\varphi_i=-90^\circ$ a $\overline I=-\mathrm j\overline U/(\omega L)$.</p>
<p><b>Kondenzátor.</b> Z $i=C\,\mathrm du/\mathrm dt$ plyne, že při nejrychlejším růstu napětí má proud kladné maximum. Odpovídá tomu $\varphi_i=+90^\circ$ a $\overline I=\mathrm j\omega C\overline U$.</p></details>
<h3>Pokus pro společnou výuku</h3>
<p>U induktoru nejprve umísti na svislou čáru kladný vrchol proudu. Nech spolužáky předpovědět, zda při následujícím kladném napětí proud poroste. Otoč fázor o půl otáčky a zkus totéž. Pak přepni na kondenzátor a vysvětli, proč právě tam patří na značku kladný vrchol.</p>
<p>Pracujeme s ustáleným sinusovým průběhem bez stejnosměrné složky. Velikost proudu je vypočtená pro každý prvek. Během řešení zkoušíš i průběhy, které by v daném zapojení vzniknout nemohly.</p>`,
 mount({root:host,step,feedback}){
 host.innerHTML=String.raw`<div id="vl-rlc-fazory" lang="cs" data-plain-text>
 <div class="rlc-select" role="group" aria-label="Zapojení se zdrojem sinusového napětí">
  <button type="button" aria-pressed="true"><span>Rezistor</span><svg aria-hidden="true"></svg><span data-formula="R=8\,\Omega"></span></button>
  <button type="button" aria-pressed="false"><span>Induktor</span><svg aria-hidden="true"></svg><span data-formula="L=20\,\mathrm{mH}"></span></button>
  <button type="button" aria-pressed="false"><span>Kondenzátor</span><svg aria-hidden="true"></svg><span data-formula="C=680\,\mathrm{\mu F}"></span></button>
 </div>
 <div class="rlc-legend">
  <span class="ru"><i></i>Napětí &nbsp;<span data-formula="\hat U=12\,\mathrm V"></span></span>
  <span class="ri"><i></i>Proud &nbsp;<span id="rlc-current"></span></span>
  <span><span data-formula="f=50\,\mathrm{Hz}"></span> &nbsp;·&nbsp; <span data-formula="T=20\,\mathrm{ms}"></span></span>
 </div>
 <div class="rlc-panels">
  <section><div class="rlc-head"><strong>Fázory</strong><span class="ri" id="rlc-angle"></span></div>
   <svg id="rlc-vectors" role="img" aria-label="Pevný fázor napětí míří doprava po kladné reálné ose. Tažením po kružnici natoč fázor proudu."></svg>
  </section>
  <section><div class="rlc-head"><strong>Časové průběhy</strong><span id="rlc-offset"></span></div>
   <svg id="rlc-waves" role="img" aria-label="Dvě periody napětí a proudu. Proud posouvej vodorovně, jeho velikost je pevná."></svg>
  </section>
 </div>
</div>
<style>
#vl-rlc-fazory{
 --mid:#42606c;--grid:#dfeae8;--axis:#809997;--surface:#fff;--u:#215daa;--i:#b32952;
 display:grid;grid-template-rows:auto auto minmax(0,1fr);height:100%;gap:var(--lesson-gap);min-width:0;min-height:0;
}
#vl-rlc-fazory .katex *{box-sizing:content-box}
#vl-rlc-fazory .katex{font-size:1.07em}
#vl-rlc-fazory .rlc-select{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--lesson-gap)}
#vl-rlc-fazory .rlc-select button{display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr 1fr;align-items:center;padding:.35em .8em;gap:.12em .65em;text-align:left;font-size:1em;font-weight:600;min-width:0}
#vl-rlc-fazory .rlc-select button[aria-pressed=true]{background:#f0faf6;border-color:var(--teal);box-shadow:inset 0 0 0 .6px var(--teal)}
#vl-rlc-fazory .rlc-select button>span:first-child{align-self:end}
#vl-rlc-fazory .rlc-select button[data-solved=true]>span:first-child:after{content:" ✓";color:var(--teal)}
#vl-rlc-fazory .rlc-select button>span:last-child{font-weight:400;color:var(--mid);white-space:nowrap;align-self:start}
#vl-rlc-fazory .rlc-select button>svg{grid-column:2;grid-row:1/3;height:clamp(60px,9vh,104px);width:clamp(135px,14vw,280px);display:block}
#vl-rlc-fazory .rlc-panels{display:grid;grid-template-columns:minmax(0,35fr) minmax(0,65fr);gap:var(--lesson-gap);min-height:0}
#vl-rlc-fazory section{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0;border:1px solid var(--edge);border-radius:11px;min-width:0}
#vl-rlc-fazory section>svg{display:block;width:100%;height:100%;min-height:0;touch-action:none;user-select:none;overflow:hidden}
#vl-rlc-fazory .rlc-head,#vl-rlc-fazory .rlc-legend{display:flex;align-items:center;justify-content:space-between;gap:.4em;font-weight:600}
#vl-rlc-fazory .rlc-head{height:2.1em;padding:.35em .75em 0;white-space:nowrap}
#vl-rlc-fazory .rlc-head strong{font-size:1.09em}
#vl-rlc-fazory .rlc-legend{padding:0 .7em;height:1.7em}
#vl-rlc-fazory .rlc-legend i{display:inline-block;width:2em;border-top:3px solid currentColor;vertical-align:middle;margin-right:.45em}
#vl-rlc-fazory .rlc-legend .ru i{border-top:2px dashed currentColor}
#vl-rlc-fazory .ru{color:var(--u)}
#vl-rlc-fazory .ri{color:var(--i)}
@media(max-width:1150px){#vl-rlc-fazory .rlc-select button{padding-inline:.5em;gap:0 .25em}}
</style>`;
 const root=host.querySelector('#vl-rlc-fazory'),el=id=>root.querySelector('#rlc-'+id);
 const vectors=el('vectors'),waves=el('waves'),buttons=Array.from(root.querySelectorAll('.rlc-select button'));
 const cache=new Map();
 function math(expr){
  const key=String(expr);
  if(!cache.has(key))cache.set(key,katex.renderToString(key,{output:'html',throwOnError:true}));
  return cache.get(key);
 }
 root.querySelectorAll('[data-formula]').forEach(e=>e.innerHTML=math(e.dataset.formula));
 const U=12,omega=2*Math.PI*50,period=20,rad=Math.PI/180;
 const parts=[
  {name:'Rezistor',param:'8 Ω',peak:U/8,phase:0,correct:'Proud i napětí procházejí nulou společně a rostou.'},
  {name:'Induktor',param:'20 mH',peak:U/(omega*.02),phase:-90,correct:'Napětí roste z nuly, proud má minimum.'},
  {name:'Kondenzátor',param:'680 μF',peak:U*omega*.00068,phase:90,correct:'Napětí roste z nuly, proud má maximum.'}
 ];
 const initial=[45,35,-40],wrap=p=>((p+180)%360+360)%360-180;
 const fmt=n=>n.toLocaleString('cs-CZ',{maximumFractionDigits:2}),pretty=p=>(p<0?'−':p>0?'+':'')+Math.abs(p)+'°';
 let values=initial.slice(),active=0,grab=null;
 let font=16;
 const grid='var(--grid)',axis='var(--axis)',ink='var(--ink)',mid='var(--mid)',blue='var(--u)',red='var(--i)',sheet='var(--surface)';
 const stroke=(x,y,X,Y,c,w=1,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
 const txt=(x,y,t,align='middle',c=mid,size=font)=>{
  const width=6*size,left=align==='middle'?x-width/2:align==='end'?x-width:x;
  const justify=align==='middle'?'center':align==='end'?'flex-end':'flex-start';
  return '<foreignObject x="'+left+'" y="'+(y-size*1.35)+'" width="'+width+'" height="'+size*2+'" pointer-events="none"><span xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:'+justify+';height:100%;font-size:'+size+'px;color:'+c+';white-space:nowrap">'+math(t)+'</span></foreignObject>';
 };
 const line=(d,c,w,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none" '+extra+'/>';
 const dims=s=>{const w=s.clientWidth,h=s.clientHeight;s.setAttribute('viewBox','0 0 '+w+' '+h);return [w,h]};
 function schema(svg,i){
  const [W,H]=dims(svg),w=W*64/H,h=64,cx=w/2,cy=h/2,t=8,b=h-8,sx=15,ex=w-sx;
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const length=Math.min(46,(ex-sx)*.57),a=cx-length/2,z=cx+length/2;
  let d=line('M'+sx+' '+(cy-11)+'V'+t+'H'+a+' M'+z+' '+t+'H'+ex+'V'+b+'H'+sx+'V'+(cy+11),ink,1.8);
  d+='<circle cx="'+sx+'" cy="'+cy+'" r="11" fill="none" stroke="'+blue+'" stroke-width="1.9"/>';
  d+=line('M'+(sx-7)+' '+cy+'q3.5 -9 7 0t7 0',blue,1.7);
  if(i===0)d+='<rect x="'+a+'" y="'+(t-5.8)+'" width="'+length+'" height="11.6" fill="none" stroke="'+ink+'" stroke-width="2"/>';
  if(i===1)d+=line('M'+a+' '+t+('a'+(length/8)+' 6 0 0 1 '+(length/4)+' 0').repeat(4),ink,2);
  if(i===2)d+=stroke(a,t,cx-3.5,t,ink,1.8)+stroke(cx+3.5,t,z,t,ink,1.8)+stroke(cx-3.5,t-7,cx-3.5,t+7,ink,2.4)+stroke(cx+3.5,t-7,cx+3.5,t+7,ink,2.4);
  d+='<path d="M'+ex+' '+(cy+5)+'l-4.5 -8h9Z" fill="'+red+'"/>';
  svg.innerHTML=d;
 }
 function knob(x,y){
  return '<g transform="translate('+x+' '+y+')"><circle r="12" fill="'+red+'" opacity=".12"/><circle r="5.6" fill="'+sheet+'" stroke="'+red+'" stroke-width="2.5"/></g>';
 }
 function arrow(x,y,r,p,c){
  return '<path transform="translate('+x+' '+y+') rotate('+(90-p)+')" d="M-1.6 0V'+(13-r)+'H-5.5L0 '+(-r)+'L5.5 '+(13-r)+'H1.6V0Z" fill="'+c+'"/>';
 }
 function phasors(){
  const [w,h]=dims(vectors),x=w/2,y=h/2+2,R=Math.min(w/2-2.2*font,h/2-2*font),p=values[active],d=p*rad,r=R*parts[active].peak/3;
  const xx=x+r*Math.cos(d),yy=y-r*Math.sin(d),q=R+14;
  let s='';
  for(let j=-3;j<=3;j++)if(j)s+=stroke(x+j*R/3,y-q,x+j*R/3,y+q,grid)+stroke(x-q,y+j*R/3,x+q,y+j*R/3,grid);
  s+=stroke(x-q,y,x+q,y,axis,1.4)+stroke(x,y-q,x,y+q,axis,1.4);
  s+=line('M'+(x+q-6)+' '+(y-3)+'l6 3 -6 3M'+(x-3)+' '+(y-q+6)+'l3 -6 3 6',ink,1.4);
  s+=txt(x+q+3,y-font*1.25,'+\\mathrm{Re}','end')+txt(x-9,y-q+font*.4,'+\\mathrm{Im}','end');
  s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+red+'" stroke-width="1.4" stroke-dasharray="3 4" opacity=".53"/>';
  s+=arrow(x,y,R,0,blue)+txt(x+R,y+1.85*font,'\\overline{U}','middle',blue,font*1.25);
  if(Math.abs(p)>3){
   const a=Math.min(30,r*.58);
   s+=line('M'+(x+a)+' '+y+' A'+a+' '+a+' 0 0 '+(p>0?0:1)+' '+(x+a*Math.cos(d))+' '+(y-a*Math.sin(d)),red,1.65);
  }
  // V okamžiku T je proud roven svislé složce jeho fázoru v měřítku amplitud.
  if(Math.abs(xx-x)>12&&Math.abs(yy-y)>4){
   s+=stroke(x,yy,xx,yy,red,1.35,'stroke-dasharray="4 4" opacity=".65"');
   s+='<circle cx="'+x+'" cy="'+yy+'" r="4.3" fill="'+sheet+'" stroke="'+red+'" stroke-width="2"/>';
  }
  s+=arrow(x,y,r,p,red)+'<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="'+ink+'"/>'+knob(xx,yy);
  // Popisek volíme na straně odvrácené od vodorovné projekce.
  const horizontal=Math.abs(Math.sin(d))<.45;
  const diagonal=!horizontal&&Math.abs(Math.cos(d))>.32;
  const lx=diagonal?xx+1.9*font*Math.cos(d):x+.68*(xx-x)+(horizontal?0:(xx<x-4?-1:1)*1.5*font);
  const ly=diagonal?yy-1.9*font*Math.sin(d):y+.68*(yy-y)+(horizontal?(yy<y+3?-1:1)*1.55*font:0);
  s+=txt(lx,ly+5,'\\overline{I}','middle',red,font*1.25);
  vectors.innerHTML=s;vectors.geometry={x,y,r,p};
 }
 let frame='';
 function waveforms(){
  const [w,h]=dims(waves),l=2.75*font,r=w-2.45*font,top=2.02*font,bt=h-2.55*font,y=(top+bt)/2,u=(bt-top)/6,k=(r-l)/40;
  const p=values[active],amp=parts[active].peak,g={l,k,y,u,hits:[]};let s='';
  function curve(a,phase){
   let d='';const steps=Math.max(360,Math.round(r-l));
   for(let j=0;j<=steps;j++){const f=j/steps;d+=(j?'L':'M')+(l+40*k*f).toFixed(2)+' '+(y-a*u*Math.sin(4*Math.PI*f+phase*rad)).toFixed(2)}
   return d;
  }
  const size=[w,h,font].join('/');
  if(size!==frame){
   frame=size;
   for(let t=0;t<=40;t+=2.5){
    const x=l+k*t;s+=stroke(x,top,x,bt,t%10?grid:axis,1,t%10?'':'opacity=".48"');
    if(t%(w<410?10:5)===0)s+=txt(x,bt+1.15*font,t);
   }
   for(let n=-3;n<=3;n++){
    const yy=y-u*n;s+=stroke(l,yy,r,yy,n?grid:axis,n?1:1.55);
    s+=txt(l-7,yy+font*.37,4*n,'end',blue)+txt(r+7,yy+font*.37,n,'start',red);
   }
   s+=txt(7,1.22*font,'u\\,[\\mathrm V]','start',blue,font)+txt(w-7,1.22*font,'i\\,[\\mathrm A]','end',red,font)+txt(w-8,bt+2.15*font,'t\\,[\\mathrm{ms}]','end',mid,font);
   const voltage=curve(3,0);
   waves.innerHTML=s+ChartUnderlight.svg('rlc-shade-u',voltage,blue,y)+line(voltage,blue,2.25,'stroke-dasharray="7 5"')+'<g class="rlc-dynamic"></g>';
  }
  s='';
  const xu=l+25*k,xi=xu-p*period*k/360;
  if(Math.abs(xu-xi)>1){
   s+=stroke(xu,13,xu,top,blue,1.2)+stroke(xi,13,xi,y-u*amp,red,1.2,'stroke-dasharray="3 3"')+stroke(xu,13,xi,13,mid,1.3);
   s+=stroke(xu,9,xu,17,blue,2)+stroke(xi,9,xi,17,red,2);
  }
  const cursor=l+period*k;
  s+=stroke(cursor,top,cursor,bt,ink,1.45,'stroke-dasharray="4 3"');
  const current=curve(amp,p);
  s+=ChartUnderlight.svg('rlc-shade-i',current,red,y)+line(current,red,2.55);
  for(let j=-2;j<=5;j++){
   const t=(90-p+180*j)*period/360,sign=j%2===0?1:-1;
   if(t>=0&&t<=40)g.hits.push({x:l+k*t,y:y-sign*amp*u});
  }
  for(const z of g.hits)s+=knob(z.x,z.y);
  s+='<circle cx="'+cursor+'" cy="'+y+'" r="4.3" fill="'+blue+'" stroke="'+sheet+'" stroke-width="1.5"/>';
  s+='<circle cx="'+cursor+'" cy="'+(y-amp*u*Math.sin(p*rad))+'" r="6.4" fill="none" stroke="'+red+'" stroke-width="2.5"/>';
  waves.querySelector('.rlc-dynamic').innerHTML=s;waves.geometry=g;
 }
 function render(){
  const part=parts[active],p=values[active],solved=values.map((a,i)=>a===parts[i].phase),n=solved.filter(Boolean).length;
  buttons.forEach((b,i)=>{
   b.dataset.solved=String(solved[i]);b.setAttribute('aria-pressed',String(i===active));
   b.setAttribute('aria-label',parts[i].name+' '+parts[i].param+', fáze proudu '+pretty(values[i])+(solved[i]?', správně':'')+'. Šipkami doleva a doprava měníš fázi.');
  });
  const num=v=>fmt(v).replace(',','{,}');
  el('current').innerHTML=math('\\hat I='+num(part.peak)+'\\,\\mathrm A');
  el('angle').innerHTML=math('\\varphi_i='+(p>0?'+':'')+p+'^\\circ');
  el('offset').innerHTML=math('i(20\\,\\mathrm{ms})='+num(Math.abs(Math.sin(p*rad))<1e-8?0:part.peak*Math.sin(p*rad))+'\\,\\mathrm A')+
   (waves.clientWidth>455?' &nbsp; · &nbsp; '+math('|\\Delta t|='+num(Math.abs(p)*period/360)+'\\,\\mathrm{ms}'):'');
  const hint=[
   p===-180?'Proud klesá, zatímco napětí roste. Platí to u rezistoru?':'Může při nulovém napětí protékat rezistorem proud?',
   p===90?'Za značkou je napětí kladné. Proud by měl růst.':'Při změně napětí ze záporného na kladné proud přestane klesat.',
   p===-90?'Napětí roste, ale zvolený proud je záporný. Zkus opačný směr.':'Na svislé čáře roste napětí nejrychleji. Jaký bude proud?'
  ];
  const message=solved[active]?part.correct:hint[active];
  step(n,3,'Jaký proud teče při nulovém napětí? U všech tří zapojení ho nastav tažením za fázor nebo křivku.');
  feedback(!grab&&n===3,n===3?'Správně. '+part.correct:message);
  phasors();waveforms();
 }
 function change(p,snap){
  let a=wrap(Math.round(p));
  if(snap&&Math.abs(a-Math.round(a/90)*90)<=5)a=wrap(Math.round(a/90)*90);
  if(a===values[active])return;
  values[active]=a;render();
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>{active=i;render()};
  b.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();active=i;
   change(values[i]+(e.key==='ArrowLeft'||e.key==='ArrowUp'?1:-1)*(e.shiftKey?15:1),false);
  };
 });
 function coords(s,e){
  const b=s.getBoundingClientRect();return [(e.clientX-b.left)*s.clientWidth/b.width,(e.clientY-b.top)*s.clientHeight/b.height];
 }
 function canDrag(s,e){
  const [x,y]=coords(s,e),g=s.geometry,tol=e.pointerType==='touch'?24:17;
  if(s===vectors)return Math.abs(Math.hypot(x-g.x,y-g.y)-g.r)<=tol;
  if(g.hits.some(z=>Math.hypot(x-z.x,y-z.y)<tol))return true;
  const a=parts[active].peak*g.u,t=(x-g.l)/g.k;
  if(t<0||t>40)return false;
  for(let j=-tol;j<=tol;j+=2){
   const yy=g.y-a*Math.sin((t+j/g.k)*2*Math.PI/period+values[active]*rad);
   if(Math.hypot(j,yy-y)<=tol)return true;
  }
  return false;
 }
 for(const s of [vectors,waves]){
  s.onpointerdown=e=>{
   if(grab||e.button!==0||!canDrag(s,e))return;
   const [x,y]=coords(s,e),g=s.geometry,offset=s===vectors?Math.atan2(g.y-y,x-g.x)/rad:0;
   grab={s,id:e.pointerId,x,p:values[active],offset:Math.abs(wrap(offset-values[active]))<=22?wrap(offset-values[active]):0};
   e.preventDefault();s.setPointerCapture(e.pointerId);s.style.cursor='grabbing';
   if(s===vectors)change(offset-grab.offset,true);
  };
  s.onpointermove=e=>{
   if(!grab){s.style.cursor=canDrag(s,e)?'grab':'default';return}
   if(grab.s!==s||grab.id!==e.pointerId)return;
   const [x,y]=coords(s,e),g=s.geometry;
   if(s===vectors){
    if(Math.hypot(g.x-x,g.y-y)>6)change(Math.atan2(g.y-y,x-g.x)/rad-grab.offset,true);
   }else change(grab.p-(x-grab.x)*360/(period*g.k),true);
  };
  s.onpointerup=s.onpointercancel=s.onlostpointercapture=e=>{
   if(!grab||e.pointerId!==grab.id)return;
   if(e.type==='pointercancel')values[active]=grab.p;
   grab=null;s.style.cursor='default';render();
  };
 }
 const resize=()=>{if(root.clientWidth){font=parseFloat(getComputedStyle(root).fontSize);buttons.forEach((b,i)=>schema(b.querySelector('svg'),i));render()}};
 const observer=new ResizeObserver(resize);
 observer.observe(root);resize();
 return ()=>observer.disconnect();
 }
});
})();

