'use strict';
const M=MathematicsLab, $=id=>document.getElementById(id);
const moduleId=document.body.dataset.fusionPage.slice(4);
const cards={
 operace:['Součet','Rozdíl','Součin','Podíl','Sdružení','Operátor a'],
 slozky:['Fázová napětí','Těžiště','Sousledná','Zpětná','Transformace','Rekonstrukce','Pole vinutí'],
 derivace:['Sečna a tečna','Rychlost','Obdélníky','Rekonstrukce','Dráha a posunutí'],
 diferencial:['Elektromagnet','Vliv proudu','Vliv mezery','Oba přírůstky','Kompenzace','Indukované napětí']
};
const defaults={fieldTime:0,fieldView:"phases",x:2,y:1,u:1,v:2,n:3,turn:0,A:1,B:1,C:1,p:0,q:-120,r:120,time:2,h:1,x0:0,N:4,profile:'accelerated',rule:'left',I:1,g:1,di:.1,dg:-.1,eps:1,mode:'linear',speed:1,measure:'position'};
let s={...defaults},card=0,frame=0,last=0,parts=[],rows=[],increments=[],transform,drag=null;
const plotMath=new Map();
function typesetPlot(formula){
 if(!plotMath.has(formula)){
  if(plotMath.size>=256)plotMath.clear();
  plotMath.set(formula,katex.renderToString(formula,{throwOnError:false}))
 }
 return plotMath.get(formula)
}
const ink=createPhasorDrawing(typesetPlot);
const palette=['#286db7','#bd5d17','#168052','#875589'],fmt=x=>Number(x.toFixed(5)).toLocaleString('cs-CZ',{maximumFractionDigits:5});
const point=(x,y)=>M.z(x,y),origin=point(0,0),rad=d=>d*Math.PI/180;
function svg(tag,attrs,content=''){parts.push('<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+content+'</'+tag+'>')}
function line(x,y,X,Y,color='#aebdbb',extra={}){svg('line',{x1:x,y1:y,x2:X,y2:Y,stroke:color,'stroke-width':2,...extra})}
function label(x,y,t,color='#29444a'){svg('text',{x,y,fill:color,'font-size':16},t)}
function axes(x0,x1,y0,y1,xunit,yunit,equal=false){
 const plot=$('plot');
 if(equal){
  const mobile=matchMedia('(max-width:600px) and (orientation:portrait)').matches;
  const box=mobile?plot.getBoundingClientRect():plot;
  const width=Math.max(80,mobile?box.width:box.clientWidth),height=Math.max(80,mobile?box.height:box.clientHeight);
  plot.setAttribute('viewBox','0 0 '+width+' '+height);
  const ox=(width-24)/2,oy=(height+20)/2,rx=Math.max(1,ox-17),ry=Math.max(1,(height-68)/2);
  const scale=drag&&transform?transform.sx:Math.min(rx,ry)/y1;
  transform={ox,oy,sx:scale,sy:scale,rx,ry};
  parts.push(ink.axes([ox,oy],rx,ry,scale,true,moduleId==='slozky'&&card===6?['\\alpha','\\beta']:undefined));return
 }
 const rect=plot.getBoundingClientRect(),width=Math.max(180,rect.width),height=Math.max(150,rect.height);
 plot.setAttribute('viewBox','0 0 '+width+' '+height);
 const key=[moduleId,card,s.profile,s.mode,s.measure].join('/');
 if(!chartRange||chartRange.key!==key)chartRange={key,bounds:[x0,x1,y0,y1]};
 const chart=cartesianChart(width,height,...chartRange.bounds,xunit,yunit);
 transform=chart.transform;parts.push(chart.art);const {left,top,right,bottom}=transform;parts.push('<defs><clipPath id="chart-window"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'"/></clipPath></defs>')
}
function cartesianChart(width,height,x0,x1,y0,y1,xunit,yunit){
 const textSize=Math.max(14,Math.min(21,width/52)),left=3.25*textSize,right=width-Math.max(4.3*textSize,captionSize().font*(1.9+.43*xunit.length)),top=3.05*textSize,bottom=height-2.4*textSize;
 function interval(span,count){const unit=10**Math.floor(Math.log10(span/count));return ([1,2,2.5,5,10].find(v=>v*unit>=span/count)||10)*unit}
 const dy=interval(y1-y0,5),low=Math.floor(y0/dy)*dy,high=Math.ceil(y1/dy)*dy,dx=interval(x1-x0,width>520?8:4);
 const sx=(right-left)/(x1-x0),sy=(bottom-top)/(high-low),ox=left-x0*sx,oy=bottom+low*sy;
 const axisY=Math.max(top,Math.min(bottom,oy)),axisX=Math.max(left,Math.min(right,ox));
 const tick=(x,y,n,anchor)=>'<text class="chart-tick" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+textSize+'px">'+fmt(Number(n.toPrecision(5)))+'</text>';
 let art='';
 for(let k=Math.ceil(x0/dx);k<=Math.floor(x1/dx+1e-8);k++){const x=ox+k*dx*sx;art+=ink.line([x,top],[x,bottom],'grid')+tick(x,bottom+textSize*1.35,k*dx,'middle')}
 for(let k=Math.round(low/dy);k<=Math.round(high/dy);k++){const y=oy-k*dy*sy;art+=ink.line([left,y],[right,y],'grid')+tick(left-7,y+textSize*.32,k*dy,'end')}
 function caption(x,y,unit,side){
  const [,symbol,units]=unit.match(/^(.*?) \((.*?)\)$/)||[unit,unit,''];
  return ink.axisCaption(x,y,symbol.replace('Δ','\\Delta '),side,units)
 }
 art+=ink.arrow([left,axisY],[right+8,axisY],'#657f83',1,8,.65)+ink.arrow([axisX,bottom],[axisX,top-5],'#657f83',1,8,.65);
 art+=caption(axisX,top-5,yunit,'above')+caption(right+8,axisY,xunit,'right');
 return {art,transform:{sx,sy,ox,oy,left,right,top,bottom}}
}
function graphTrace(points,color,id){
 const {left,right,top,bottom,oy}=transform;
 const coords=points.map(v=>xy(v).join(',')).join(' ');
 parts.push('<g clip-path="url(#chart-window)">'+shadeWaveTrace(id,color,coords,xy(points[0])[0],xy(points.at(-1))[0],oy,Math.max(bottom-top,1))+'</g>');
 path(points,color);
}
function xy(p){return [transform.ox+p.re*transform.sx,transform.oy-p.im*transform.sy]}
function path(points,color=palette[0],extra={}){svg('polyline',{points:points.map(p=>xy(p).join(',')).join(' '),fill:'none',stroke:color,'stroke-width':2.6,...(transform.left===undefined?{}:{'clip-path':'url(#chart-window)'}),...extra})}
const operationLabels=[],operationSegments=[],pendingCaptions=[],complexMarkers=[];
function captionSize(){
 const px=1/($('plot').getScreenCTM()?.a||1),font=Math.max(18,Math.min(32,14+innerWidth*.005));
 return {px,font,w:font*1.65*px,h:font*1.5*px}
}
function segmentCrossesLabel([p,q],x,y,w,h){
 let first=0,last=1;
 for(const [a,b,low,high] of [[p[0],q[0],x,x+w],[p[1],q[1],y,y+h]]){
  if(a===b){if(a<low||a>high)return false;continue}
  const u=(low-a)/(b-a),v=(high-a)/(b-a);
  first=Math.max(first,Math.min(u,v));last=Math.min(last,Math.max(u,v));
  if(first>last)return false
 }
 return true
}
const captionMetrics=new Map();
document.fonts.addEventListener('loadingdone',()=>{captionMetrics.clear();draw()});
function measuredCaption(symbol){
 if(captionMetrics.has(symbol))return captionMetrics.get(symbol);
 const probe=document.createElement('span');
 probe.setAttribute('aria-hidden','true');
 probe.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;white-space:nowrap';
 probe.innerHTML=typesetPlot(symbol);
 const math=probe.querySelector('.katex');
 math.style.cssText='display:inline-block;font-size:100px!important';
 document.body.append(probe);
 const box=math.getBoundingClientRect(),metrics={w:box.width/100,h:box.height/100};probe.remove();
 captionMetrics.set(symbol,metrics);return metrics
}
function operationLabel(start,end,symbol,color,widthEm=1.65,preferredSide=-1,segments=[],chain=null){
 if(moduleId==='operace'&&!segments.length){
  pendingCaptions.push({start,end,symbol,color,widthEm,preferredSide});return
 }
 const box=$('plot').viewBox.baseVal,size=captionSize(),metrics=measuredCaption(symbol);
 const em=size.font*size.px,pad=4*size.px;
 size.w=Math.max(widthEm,metrics.w+.18)*em;size.h=Math.max(1.5,metrics.h+.14)*em;
 const {w,h}=size,dx=end[0]-start[0],dy=end[1]-start[1],length=Math.hypot(dx,dy);
 const ux=length?dx/length:1,uy=length?dy/length:0,lines=[[start,end],...segments];
 let best;
 search:for(const extra of [0,.5,1.15,2,3.2]){
  for(const fraction of (chain?[.5,.65,.35,.8,.2]:[.80,.62,.44,.28])){
   for(const side of [preferredSide,-preferredSide]){
    const gap=(Math.abs(uy)*w+Math.abs(ux)*h)/2+pad*1.6+extra*em;
    const x=Math.min(box.width-w,Math.max(0,start[0]+dx*fraction-side*uy*gap-w/2));
    const y=Math.min(box.height-h,Math.max(0,start[1]+dy*fraction+side*ux*gap-h/2));
    const overlap=operationLabels.reduce((sum,r)=>sum+Math.max(0,Math.min(x+w+pad,r.x+r.w)-Math.max(x-pad,r.x))*Math.max(0,Math.min(y+h+pad,r.y+r.h)-Math.max(y-pad,r.y)),0)
     +lines.filter(s=>segmentCrossesLabel(s,x-pad,y-pad,w+2*pad,h+2*pad)).length*w*h;
    let score=overlap;
    if(chain){
     const cx=x+w/2,cy=y+h/2;
     const distance=([a,b])=>{
      const vx=b[0]-a[0],vy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((cx-a[0])*vx+(cy-a[1])*vy)/(vx*vx+vy*vy||1)));
      return Math.hypot(cx-a[0]-t*vx,cy-a[1]-t*vy)
     };
     const own=distance([start,end]);
     const nearest=Math.min(...chain.filter(([a,b])=>a[0]!==start[0]||a[1]!==start[1]||b[0]!==end[0]||b[1]!==end[1]).map(distance));
     score=overlap*100+Math.max(0,own+pad-nearest)*8+own+Math.abs(fraction-.5)*em;
    }
    if(!best||score<best.score)best={x,y,w,h,score};
    if(!chain&&overlap===0)break search
   }
  }
 }
 operationLabels.push(best);vectorCaption(best.x,best.y,size,symbol,color)
}
function vectorCaption(x,y,{w,h,font,px},symbol,color){
 parts.push('<foreignObject class="vector-caption" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+color+';font-size:'+font*px+'px">'+typesetPlot(symbol)+'</div></foreignObject>')
}

function arrow(p,q,color,name,handle='',markerTex){
 const start=xy(p),end=xy(q);
 if(moduleId==='operace')operationSegments.push([start,end]);
 parts.push(ink.arrow(start,end,color));
 if(handle)complexMarkers.push({start,end,color,key:handle,tex:markerTex||(handle==='p'?'\\overline{z}_1':'\\overline{z}_2')});
 else if(name&&moduleId==='operace')operationLabel(start,end,name,color);
 else if(name)parts.push(ink.label(end[0]+10,end[1]-22,name.replace('z₁','\\overline z_1').replace('z₂','\\overline z_2'),color));

}
function value(k,v){if(moduleId!=='slozky'&&/^[−+\d-][\d,.\s+-]*°?$/.test(String(v)))v=typesetPlot(String(v).replace(',','{,}').replace('°','^\\circ'));rows.push('<div class="value"><span>'+k+'</span><output>'+v+'</output></div>')}
function texDecimal(v,digits=5){return fmt(Number(v.toFixed(digits))||0).replace(',','{,}')}
function texComplex(p,digits=5){
 const a=Number(p.re.toFixed(digits)),b=Number(p.im.toFixed(digits));
 if(!b)return texDecimal(a);
 return (a?texDecimal(a):'')+(b<0?'-':a?'+':'')+'j'+(Math.abs(b)===1?'':texDecimal(Math.abs(b)))
}
function complex(p){if(moduleId==='operace')return typesetPlot(texComplex(p));return fmt(p.re)+(p.im<0?' − j':' + j')+fmt(Math.abs(p.im))}
let lastLesson='';function teach(question,story,formula){if(lastLesson===moduleId+card+formula)return;lastLesson=moduleId+card+formula;question=prompts[moduleId][card];$('heading').textContent=question;$('plot').setAttribute('aria-label',question);completeGuide(story,notation(formula));guideEquations();katex.render(notation(formula),$('formula'),{throwOnError:false})}
function slider(key,title,min,max,step,parent=$('controls')){const el=document.createElement('label');el.innerHTML=title+' <output></output><input type="range">';const input=el.querySelector('input');Object.assign(input,{min,max,step,value:s[key]});input.dataset.key=key;input.id='range-'+key;el.htmlFor=input.id;if(key==='time')input.onpointerdown=stop;input.oninput=()=>{stop();const active=input.dataset.key;s[active]=Number(input.value);if(moduleId==='slozky'&&card===5&&phaseMode==='components')applyComponentInputs();draw()};parent.append(el)}
function choice(key,items){const el=document.createElement('select');el.dataset.choice=key;el.setAttribute('aria-label',key==='mode'?'Model materiálu':key==='measure'?'Měřená veličina':key==='rule'?'Výběr bodu':'Průběh pohybu');for(const [v,t] of items)el.add(new Option(t,v));el.value=s[key];el.onchange=()=>{s[key]=el.value;draw()};$('controls').append(el)}
function button(text,action){const b=document.createElement('button');b.textContent=text;b.onclick=action;if(text==='Přizpůsobit osy')b.className='fit-axes';$('controls').append(b);return b}
let phaseCycle=0,phaseFrame=0;
function stop(){
 cancelAnimationFrame(frame);frame=0;const b=$('play');if(b){b.textContent='Přehrát';b.setAttribute('aria-pressed','false')}
 cancelAnimationFrame(phaseFrame);phaseFrame=0;
 const wave=$('wavePlay');if(wave){wave.textContent='Přehrát průběhy';wave.setAttribute('aria-pressed','false')}
}
function addWavePlayback(){
 const toggle=button('Přehrát průběhy',()=>{
  if(phaseFrame){stop();return}
  stop();toggle.textContent='Pozastavit průběhy';toggle.setAttribute('aria-pressed','true');
  let previous;
  function tick(now){
   if(previous!==undefined){
    const dt=Math.min(now-previous,40)/16000;
    if(card===6)s.fieldTime=(s.fieldTime+dt)%1;else phaseCycle=(phaseCycle+dt)%1;
    draw()
   }
   previous=now;phaseFrame=requestAnimationFrame(tick)
  }
  phaseFrame=requestAnimationFrame(tick)
 });
 toggle.id='wavePlay';toggle.setAttribute('aria-pressed','false')
}
function sliderGroup(caption,color){
 const group=document.createElement('section'),heading=document.createElement('strong');
 group.className='phase-sliders';group.setAttribute('role','group');group.setAttribute('aria-label',caption);
 group.style.setProperty('--phase-color',color);
 heading.textContent=caption;group.append(heading);$('controls').append(group);return group
}
let planeRange=6,chartRange,windingRange;
function setup(replay=false){
 phaseCycle=0;
 matrixViewport=null;
 windingRange=null;
 document.getElementById('operatorResult')?.remove();operatorProgress=1;
 stop();$('controls').replaceChildren();$('tabs').replaceChildren();
 cards[moduleId].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',String(card===i));b.onclick=()=>{card=i;if(moduleId==='slozky'&&(card===2||card===3))construction=1;setup(true);$('tabs').children[i].focus()};$('tabs').append(b)});
 if(moduleId==='operace'){
 for(const [keys,caption,color] of [['xy','Vektor z₁',palette[0]],['uv','Vektor z₂',palette[1]]].slice(0,card===5?0:card>=4?1:2)){
  const group=sliderGroup(caption,color);
  group.firstElementChild.innerHTML='Vektor '+typesetPlot('\\overline{z}_'+(keys==='xy'?1:2));
  slider(keys[0],typesetPlot('\\mathrm{Re}'),-3,3,.05,group);
  slider(keys[1],typesetPlot('\\mathrm{Im}'),-3,3,.05,group);
 } if(card!==5){const scaleButton=button('Přizpůsobit osy',()=>{
  const p=point(s.x,s.y),q=point(s.u,s.v);
  let length=1;
  if(card<4){const op=[M.add,M.sub,M.mul,M.div][card];length=card===3&&!M.abs(q)?0:M.abs(op(p,q))}
  planeRange=Math.max(2,Math.ceil(1.12*Math.max(M.abs(p),card<4?M.abs(q):0,length)));draw()
 });
 scaleButton.title='Jednorázově nastaví měřítko podle aktuálních hrotů';}
 if(card===5)operatorControls(replay)}
 if(moduleId==='slozky'){
  const winding=card===6;
  ['A','B','C'].forEach((key,i)=>{
   const group=sliderGroup('Fáze '+key,palette[i]);group.style.gridColumn=i+2;
   slider(key,winding?'Proud (A)':'Napětí (V)',0,Math.max(2,Math.ceil(s[key])),.05,group);
   slider('pqr'[i],'Úhel (°)',-180,180,.01,group)
  });
  if(winding)$('controls').querySelectorAll('input[data-key]').forEach(input=>{
   input.onchange=()=>{windingRange=null;draw()}
  })
 }
 if(moduleId==='derivace'){
  choice('profile',[['accelerated','Stálé zrychlení'],['constant','Stálá rychlost'],['sinusoidal','Změna směru']]);
  const time=sliderGroup('Pohyb v čase',palette[0]);time.style.gridColumn=2;
  slider('time','Čas (s)',0,10,.01,time);
  slider('speed','Tempo',.25,2,.25,time);
  if([0,2,3].includes(card)){
   const construction=sliderGroup(card===0?'Sečna':card===2?'Obdélníky':'Počáteční podmínka',palette[card===3?2:1]);
   construction.style.gridColumn=3;
   if(card===0)slider('h','Interval (s)',-1,1,.01,construction);
   if(card===2){
    slider('N','Počet dílků',1,64,1,construction);
    construction.append(button('Rozpůlit dílky',()=>{s.N=Math.min(64,s.N*2);draw()}));
    choice('rule',[['left','Levý kraj'],['midpoint','Střed']])
   }
   if(card===3)slider('x0','Poloha (m)',-5,5,.1,construction)
  }
  if(card===4)choice('measure',[['position','Posunutí'],['distance','Ujetá dráha']]);
  button('Přehrát',e=>{
   if(frame)return stop();
   if(s.time>=10)s.time=0;
   last=performance.now();e.target.textContent='Pozastavit';e.target.setAttribute('aria-pressed','true');
   function tick(t){
    s.time=Math.min(10,s.time+(t-last)*s.speed/1000);last=t;draw();
    if(s.time<10)frame=requestAnimationFrame(tick);else stop()
   }
   frame=requestAnimationFrame(tick)
  }).id='play'
 }
 if(moduleId==='diferencial'){
  choice('mode',[['linear','Lineární železo'],['nonlinear','Nasycení']]);
  const current=sliderGroup('Proud',palette[0]),gap=sliderGroup('Vzduchová mezera',palette[1]);
  current.style.gridColumn=2;gap.style.gridColumn=3;
  const caption=(tex,unit)=>'<span>'+typesetPlot(tex)+' ('+unit+')</span>';
  slider('I',caption('I_0','A'),0,8,.01,current);
  slider('g',caption('g_0','mm'),.2,5,.01,gap);
  if([1,3,5].includes(card))slider('di',card===5?caption('\\mathrm{d}I/\\mathrm{d}t','A/s'):caption('\\Delta I','A'),-.5,.5,.01,current);
  if(card>=2)slider('dg',card===5?caption('\\mathrm{d}g/\\mathrm{d}t','mm/s'):caption('\\Delta g','mm'),-.5,.5,.01,gap);
  if(card===3)slider('eps','Měřítko kroku',0,1,.01)
 }
 if(moduleId==='derivace'||moduleId==='diferencial'&&card>0)button('Přizpůsobit osy',()=>{chartRange=null;draw()});
 if(moduleId==='slozky'&&(card<=3||card===6))addWavePlayback();
 experimentControls();constructionPlayback(replay);if(moduleId==='diferencial')magnetControls(replay);button('Reset',()=>{s={...defaults};operatorSum=false;planeRange=6;if(moduleId==='diferencial')pinned=false;construction=1;selectedRow=1;selectedColumn=-1;sequencePreset='';phaseMode='phases';setup()}).id='reset-experiment';draw()
}
function drawOperandCopy(start,end){
 const [x,y]=xy(start),[u,v]=xy(end);
 const length=Math.hypot(u-x,v-y);
 if(length<2)return;
 const dx=(u-x)/length,dy=(v-y)/length,h=Math.min(9,length*.4);
 const bx=u-h*dx,by=v-h*dy,color=palette[1];
 svg('g',{class:'operand-trace',fill:'none',stroke:color,opacity:.82,'stroke-linecap':'round','stroke-linejoin':'round'},
  '<path d="M'+x+' '+y+' L'+bx+' '+by+'" stroke-width="1.8" stroke-dasharray="5 4"/>'+
  '<path d="M'+(bx-h*.35*dy)+' '+(by+h*.35*dx)+' L'+u+' '+v+' L'+(bx+h*.35*dy)+' '+(by-h*.35*dx)+'" stroke-width="1.5"/>');
 operationSegments.push([[x,y],[u,v]])
}
function differenceRotation(){
 return card===1?Math.PI*Math.min(1,construction/.35):0
}
function operations(){
 $('operationWork').hidden=card>=4;
 const readout=$('formula').closest('.math-readout');
 readout.classList.toggle('operand-readout',card<4);
 readout.querySelector('h2').textContent=card<4?'Vstupní vektory':'Odečty a matematický zápis';
 $('formula').hidden=card<2;
 if(card===5){drawOperator();return}
 const p=point(s.x,s.y),q=point(s.u,s.v);let results=[],formula='',story='',question=cards.operace[card],inputs=card<4?[p,q]:[p];
 const ops=[M.add,M.sub,M.mul,M.div,M.conj];if(card<5){if(card!==3||M.abs(q))results=[ops[card](p,q)];formula=['z_1+z_2','z_1-z_2','r_1r_2 e^{j(\\varphi_1+\\varphi_2)}','(r_1/r_2)e^{j(\\varphi_1-\\varphi_2)}','x-jy'][card];
 story=['Spusť konstrukci. Čárkovaná kopie oranžového vektoru se přesune na hrot modrého. Zelený vektor spojí počátek s koncem obou posunutí.','Sleduj čárkovanou kopii oranžového vektoru. Otočí se o půl otáčky a přesune se na hrot modrého. Zelený vektor pak ukáže rozdíl.','Polož druhý hrot na jednotkovou kružnici. Otáčením změníš argument součinu, vzdálenost od počátku určuje měřítko.','Otoč dělitel. Výsledek se otočí opačným směrem. Dělení nulou není definováno.','Přesuň první číslo nad reálnou osu. Jeho obraz má opačnou imaginární složku.'][card]}
 const range=planeRange;axes(-range*1.75,range*1.75,-range,range,'Re','Im',true);
 const pair=v=>[v.re,v.im], result=results.length?pair(results[0]):null;
 if(results.some(v=>Math.abs(v.re)*transform.sx>transform.rx||Math.abs(v.im)*transform.sy>transform.ry)){
  value('Výsledek mimo záběr','Přizpůsobit osy')
 }
 const forms=$('complexForms');forms.hidden=false;
 ink.planeForms(result,forms,5);
 if(card<4){
  showOperationWork(p,q,results[0]);
  const screen=v=>xy(point(v[0],v[1]));
  arrow(origin,p,palette[0],'z₁','p');
  if(card<2){
   const rotation=differenceRotation();
   const shift=card===0?construction:Math.max(0,(construction-.35)/.65);
   const tail=M.scale(p,shift);
   const delta=rotation===Math.PI?M.scale(q,-1):M.mul(q,M.polar(1,rotation));
   const tip=M.add(tail,delta);
   if(Math.max(M.abs(tail),M.abs(M.sub(tip,q)))*transform.sx>2)drawOperandCopy(tail,tip);
   arrow(origin,q,palette[1],'z₂','q');
   if(rotation===Math.PI&&M.abs(q)*transform.sx>26){
    operationLabel(xy(tail),xy(tip),'-\\overline{z}_2',palette[1])
   }
   if(construction===1)arrow(origin,results[0],palette[2],'')
  }else{
   parts.push(ink.construct(xy(origin),screen,[pair(p),pair(q)],'*/'[card-2],result,construction,palette));
   arrow(origin,q,palette[1],'z₂','q');
   if(result)operationSegments.push([xy(origin),xy(results[0])])
  }
  if(result&&construction===1)complexMarkers.push({start:xy(origin),end:xy(results[0]),tex:'\\overline{z}',color:palette[2]});
  teach(question,story,formula);return
 }
 arrow(origin,point(p.re,p.im*(1-2*construction)),palette[2],'w');
 value('Výsledek',complex(results[0]));
 inputs.forEach((v,i)=>arrow(origin,v,palette[i],i?'z₂':'z₁',i?'q':'p'));teach(question,story,formula)
}
function readComponentInputs(){
 const phases='ABC'.split('').map((key,i)=>M.polar(s[key],rad(s['pqr'[i]])));
 M.sequences(phases).forEach((z,i)=>{
  const length=M.abs(z);s['component'+i]=length<1e-10?0:length;
  s['angle'+i]=length<1e-10?0:M.arg(z)*180/Math.PI
 })
}
function applyComponentInputs(){
 const components=[0,1,2].map(i=>M.polar(s['component'+i],rad(s['angle'+i])));
 M.phases(components).forEach((z,i)=>{
  const length=M.abs(z);s['ABC'[i]]=length<1e-10?0:length;
  s['pqr'[i]]=length<1e-10?0:M.arg(z)*180/Math.PI
 });
 sequencePreset='';document.querySelector('[aria-label="Výchozí trojice"]').value=''
}
function configureReconstruction(){
 const components=phaseMode==='components';
 if(components)readComponentInputs();
 'ABC'.split('').forEach((phase,i)=>{
  const group=$('range-'+phase).closest('.phase-sliders'),name=components?['Nulová (netočivá)','Sousledná složka','Zpětná složka'][i]:'Fáze '+phase;
  group.firstElementChild.textContent=name;group.setAttribute('aria-label',name);
  for(const [id,key,label] of [[phase,components?'component'+i:phase,'Napětí (V)'],['pqr'[i],components?'angle'+i:'pqr'[i],'Úhel (°)']]){
   const input=$('range-'+id);input.dataset.key=key;input.parentElement.firstChild.textContent=label+' ';
   if(id===phase)input.max=Math.max(2,Math.ceil(s[key]-1e-10));
   input.value=s[key]
  }
 })
}
function sequences(){
 let abc=[M.polar(s.A,rad(s.p)),M.polar(s.B,rad(s.q)),M.polar(s.C,rad(s.r))];const seq=M.sequences(abc);
 const winding=card===6,component=card===2||card===3;
 const chartTitle=winding?'Proudy ve vinutích':component?(card===2?'Sousledná složka':'Zpětná složka')+' · čárkovaně zadané fáze':'Fázová napětí v čase';
 $('phaseScope').querySelector('h2').textContent=chartTitle;
 $('phaseScope').setAttribute('aria-label',chartTitle);$('phaseWaves').setAttribute('aria-label',chartTitle);
 if(phaseCycle&&!winding)abc=abc.map(v=>M.mul(v,M.polar(1,2*Math.PI*phaseCycle)));
 drawPhaseWaves(component?M.sequenceSets(M.sequences(abc))[card-1]:abc,component?card-1:0,component?abc:null);
 if(winding&&windingRange===null)windingRange=Math.max(1.4,1.23*(M.abs(seq[1])+M.abs(seq[2])),.83*Math.max(...abc.map(M.abs)));
 const range=card===4?matrixRange(abc):winding?windingRange:3;
 axes(-range,range,-range,range,'Re','Im',true);
 if(winding){drawWindingField(abc,seq);return}
 let handles=[];
 const arrowStarts=[];
 if(card===1){drawCentroid(abc,M.centroid(abc));handles=abc}
 if(card===5)handles=abc;
 if(card===5){const sets=M.sequenceSets(seq);abc.forEach((v,i)=>{let p=origin;sets.forEach((set,j)=>{const q=M.add(p,set[i]);arrow(p,q,palette[j],'');if(M.abs(set[i])>1e-10)arrowStarts[i]=p;p=q})})}
 else if(component)handles=drawSequenceCentroid(abc,card-1);
 else if(card===0){
  path([...abc,abc[0]],'#a7baba');abc.forEach((v,i)=>arrow(origin,v,palette[i],''));
  handles=abc
 }
 if(card===4)handles=sequenceGeometry(abc,seq,arrowStarts);
 phaseHandles(handles,arrowStarts);seq.forEach((v,i)=>value('U'+['₀','₁','₂'][i]+' (V)',complex(v)));
 teach(cards.slozky[card],['Sniž napětí fáze A. Sleduj změnu tvaru trojúhelníku a jeho těžiště.','Přesuň jeden vrchol. Třetina součtu všech tří vektorů ukazuje do těžiště.','V souměrném sousledném systému se po otočení B o 120° a C o 240° všechny vektory překryjí.','Pro zpětnou složku se fáze B otočí o 240° a fáze C o 120°. Jejich průměr s fází A dává zpětnou složku.','Každý řádek popisuje jiné otočení vstupních vektorů před zprůměrováním.','Sleduj příspěvky složek za sebou pro každou fázi. Poslední hrot se vrátí do původního vrcholu.'][card],card===4?'\\frac13\\begin{pmatrix}1&1&1\\\\1&a&a^2\\\\1&a^2&a\\end{pmatrix}':card===5?'U_A=U_0+U_1+U_2':['a=e^{j2\\pi/3}','U_0=(U_A+U_B+U_C)/3','\\begin{aligned}U_1&=(U_A+aU_B+a^2U_C)/3\\\\U_A&=U_0+\\boxed{U_1}+U_2\\end{aligned}','\\begin{aligned}U_2&=(U_A+a^2U_B+aU_C)/3\\\\U_A&=U_0+U_1+\\boxed{U_2}\\end{aligned}'][card])
}
function motion(){
 const m=M.motion(s.profile,{x0:s.x0,v0:s.profile==='accelerated'?0:2,acc:2}),t=s.time,velocity=[1,2].includes(card),f=card===4?(s.measure==='distance'?t=>M.distance(s.profile,0,t,{v0:s.profile==='accelerated'?0:2,acc:2}):t=>m.x(t)-m.x(0)):velocity?m.v:m.x;
 const samples=Array.from({length:181},(_,i)=>{const x=i/18;return point(x,f(x))});const ys=samples.map(p=>p.im);axes(0,10,Math.min(-1,...ys),Math.max(1,...ys)*1.12,'t (s)',velocity?'v (m/s)':card===4?(s.measure==='distance'?'s (m)':'Δx (m)'):'x (m)');
 if(card===2){const dt=t/s.N;for(let i=0;i<s.N;i++){const y=f((i+(s.rule==='left'?0:.5))*dt);path([point(i*dt,0),point(i*dt,y),point((i+1)*dt,y),point((i+1)*dt,0)],palette[1],{fill:y<0?'#f2d6c6':'#f3e5d7'})}
 const approx=M.riemann(f,0,t,s.N,s.rule);value('Součet (m)',fmt(approx));value('Chyba (m)',fmt(approx-(m.x(t)-m.x(0))))}
  graphTrace(samples,palette[0],'motion-trace');
 if(card===3){
 const integral=t=>t===0?0:M.riemann(m.v,0,t,128,'midpoint');
 path(samples.map(p=>point(p.re,s.x0+integral(p.re))),palette[2],{'stroke-dasharray':'5 4'});
 value('Rekonstrukce (m)',fmt(s.x0+integral(t)));value('Integrál rychlosti (m)',fmt(integral(t)))
 }
 if(card===0){const u=Math.max(0,Math.min(10,t+s.h));if(u!==t){path([point(t,f(t)),point(u,f(u))],palette[1]);value('Δx/Δt (m/s)',fmt(M.secant(f,t,u-t)))}path([point(t-.45,f(t)-.45*m.v(t)),point(t+.45,f(t)+.45*m.v(t))],palette[2])}
 const [x,y]=xy(point(t,f(t)));
 line(x,transform.top,x,transform.bottom,palette[0],{'stroke-width':1.4,'stroke-dasharray':'4 5',opacity:.65});
 graphHandle(x,y,palette[0],'time');value('Poloha (m)',fmt(m.x(t)));value('Rychlost (m/s)',fmt(m.v(t)));value('Posunutí (m)',fmt(m.x(t)-m.x(0)));if(card===1)value('Zrychlení (m/s²)',fmt(m.acc(t)));if(card===4)value('Dráha (m)',fmt(M.distance(s.profile,0,t,{v0:s.profile==='accelerated'?0:2,acc:2})));
 teach(cards.derivace[card],['Zastav čas a zmenšuj interval h. Směrnice sečny se blíží okamžité rychlosti.','Zvol změnu směru. Když rychlost projde nulou, vozidlo obrátí směr.','Zvyš počet obdélníků. Jejich podepsané plochy se sčítají v metrech.','Posuň počáteční polohu. Celý graf polohy se posune, sklon v každém čase zůstane stejný.','Zvol změnu směru a posuň čas přes celý cyklus. Záporná rychlost zmenšuje posunutí, ujetá dráha stále roste.'][card],['v=\\mathrm dx/\\mathrm dt','a=\\mathrm dv/\\mathrm dt','\\Delta x\\approx\\sum_i v(t_i)\\Delta t','x=x_0+\\int_0^t v\\,\\mathrm dt','s=\\int_0^t|v|\\,\\mathrm dt'][card])
}
function magnet(){
 $('formula').previousElementSibling.textContent=card===3?'Totální diferenciál':'Matematický zápis';
 $('formula').closest('.side').classList.toggle('compare-increments',card===3);
 const g=s.g/1000,base=M.magnetic(s.I,g,s.mode),clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 let dg=card>=2&&card!==5?clamp(s.dg,.2-s.g,5-s.g)*(card===3?s.eps:1)/1000:0;
 let di=card===4?-base.Sg/base.SI*dg:[1,3].includes(card)?clamp(s.di,-s.I,8-s.I)*(card===3?s.eps:1):0;
 if(card===4&&di!==0){let factor=clamp(s.I+di,0,8)-s.I;dg*=factor/di;di=factor}else di=clamp(s.I+di,0,8)-s.I;
 const d=M.differential(s.I,g,di,dg,s.mode);increments=[d.current,d.gap,d.linear,d.exact].map(v=>v*1000);
 if(card===0)drawMagneticCircuit(base.B);
 else if(card===4){axes(0,8,0,5,'I (A)','g (mm)');magneticMap(base,di,dg)}else if(card!==5){const byI=card===1,xmax=byI?8:5,xmin=byI?0:.2,curve=x=>byI?M.magnetic(x,g,s.mode).B:M.magnetic(s.I,x/1000,s.mode).B;
 const x=byI?s.I:s.g;axes(0,xmax,0,Math.max(.5,curve(xmin),curve(xmax))*1.12,byI?'I (A)':'g (mm)','B (T)');graphTrace(Array.from({length:151},(_,i)=>{const k=xmin+(xmax-xmin)*i/150;return point(k,curve(k))}),byI?palette[0]:palette[1],'magnetic-cut');const slope=byI?base.SI:base.Sg/1000;
 path([point(x-.2,base.B-.2*slope),point(x+.2,base.B+.2*slope)],palette[3],{'stroke-dasharray':'5 4'});const [cx,cy]=xy(point(x,base.B));const endX=x+(byI?di:dg*1000);path([point(x,base.B),point(endX,d.end.B)],palette[2],{'stroke-dasharray':'5 3'});const [ex,ey]=xy(point(endX,d.end.B));svg('circle',{cx:ex,cy:ey,r:4,fill:palette[2]});graphHandle(cx,cy,byI?palette[0]:palette[1],byI?'I':'g')}
 value(typesetPlot('B_0')+' (T)',fmt(base.B));if(card===0){value('Tok (mWb)',fmt(base.B*.4));value('Pole v mezeře (kA/m)',fmt(base.B/(4*Math.PI*1e-4)));}if(card>0&&card<5){value('Koncový proud (A)',fmt(s.I+di));value('Koncová mezera (mm)',fmt(s.g+1000*dg));}value(typesetPlot('S_I')+' (T/A)',fmt(base.SI));value(typesetPlot('S_g')+' (mT/mm)',fmt(base.Sg));
 if(card>0&&card<5&&card!==3){for(const [k,t] of [['current','Proud'],['gap','Mezera'],['linear','Lineární odhad'],['exact','Přesná změna'],['residual','Zbytek']])value(t+' (mT)',fmt(d[k]*1000));value('Absolutní chyba (mT)',fmt(Math.abs(d.residual)*1000));if(Math.abs(d.exact)>1e-8)value('Relativní chyba (%)',fmt(100*Math.abs(d.residual/d.exact)))}
 if(card===5){timeTrace();const u=M.induced(s.I,g,s.di,s.dg/1000,s.mode);value('Změna proudu (V)',fmt(u.current));value('Pohyb kotvy (V)',fmt(u.gap));value('Celkem (V)',fmt(u.total))}
 
 teach(cards.diferencial[card],['Přibliž kotvu zmenšením celkové mezery g. Sleduj indukci. Každá ze dvou sériových mezer má délku g/2.','Zvyš proud při pevné mezeře. Sklon tečny udává místní změnu indukce na ampér.','Zmenši mezeru. Záporný sklon a záporný přírůstek dávají kladnou změnu indukce.','Zmenšuj měřítko obou kroků a sleduj rozdíl přesné změny a součtu příspěvků.','Změň mezeru. Proud se upraví podél vrstevnice stálé indukce.','Změň rychlost proudu a pohybu kotvy. Sleduj znaménka obou příspěvků k indukovanému napětí.'][card]+' Kvazistatický model používá 300 závitů, délku železa 0,30 m a průřez 4 cm². Modré uzavřené siločáry znázorňují tok přes jádro, kotvu a obě mezery. Jejich sytost odpovídá vypočtené indukci. Model předpokládá stejný průřez po celém obvodu a zanedbává rozptyl, třepení pole na okrajích mezer, hysterezi a vířivé proudy. Nasycení popisuje ilustrační anhysterezní křivka.',card===5?'u_{ind}=-NS(S_I\\dot I+S_g\\dot g)':card===0?'NI=l_cH_c+gB/\\mu_0':'\\Delta B_{lin}=S_I\\Delta I+S_g\\Delta g')
 if(card===3)drawDifferentialEquation(d);
}
function draw(){operationLabels.length=0;operationSegments.length=0;pendingCaptions.length=0;complexMarkers.length=0;parts=[];rows=[];({operace:operations,slozky:sequences,derivace:motion,diferencial:magnet})[moduleId]();
 if(pendingCaptions.length){
  const {ox,oy,rx,ry}=transform;
  const lines=[...operationSegments,[[ox-rx,oy],[ox+rx,oy]],[[ox,oy-ry],[ox,oy+ry]]];
  for(const c of pendingCaptions)operationLabel(c.start,c.end,c.symbol,c.color,c.widthEm,c.preferredSide,lines,operationSegments)
 }
 if(complexMarkers.length)drawTipMarkers(complexMarkers);
 $('plot').innerHTML=parts.join('');$('values').innerHTML=rows.join('');auxiliaryDiagram();
 for(const surface of [$('plot'),$('phaseWaves'),document.querySelector('.motion-speed')])ink.sizeAxisCaptions(surface);
 if(moduleId==='slozky'&&card===4)matrixControls();document.querySelectorAll('input[data-key]').forEach(el=>{el.value=s[el.dataset.key];const out=el.previousElementSibling;if(moduleId!=='slozky'){if(out.dataset.value!==el.value){out.innerHTML=typesetPlot(texDecimal(Number(el.value)));out.dataset.value=el.value}}else out.textContent=fmt(Number(el.value))})}
let phaseGrab;
function graphHandle(cx,cy,color,key){
 svg('circle',{cx,cy,r:5,fill:color});
 if(moduleId==='diferencial'&&pinned)return;
 svg('circle',{cx,cy,r:12,fill:'transparent','data-graph-key':key,class:'handle'})
}
function setGraphValue(key,v){
 const slider=$('range-'+key);
 slider.value=v;
 s[key]=Number(slider.value)
}
function pointerPosition(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform($('plot').getScreenCTM().inverse())}
function phaseHandles(vectors,arrowStarts){
 const markers=vectors.map((v,i)=>({
  end:xy(v),start:xy(arrowStarts[i]||origin),key:'ABC'[i],color:palette[i],
  rotation:card===4?matrixPowers[selectedRow][i]*120:
   (card===2?[0,120,240][i]:card===3?[0,240,120][i]:0)*construction+phaseCycle*360
 }));
 drawTipMarkers(markers)
}
function drawTipMarkers(markers){
 const placed=[],px=captionSize().px;
 const font=Math.max(14,Math.min(23,11+innerWidth*.0035))*px;
 const radius=font*(moduleId==='operace'?.94:.77),spacing=2*radius+4*px;
 const bounds=$('plot').viewBox.baseVal;
 const nearShaft=(x,y)=>operationSegments.some(([[ax,ay],[bx,by]])=>{
  const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy)<radius+px
 });
 markers.forEach(({start:[ox,oy],end:[x,y],key,color,tex,rotation},i)=>{
  if(x<0||x>bounds.width||y<0||y>bounds.height)return;
  const direction=Math.hypot(x-ox,y-oy)>.01?Math.atan2(y-oy,x-ox):i*2*Math.PI/3;
  const clearance=radius+5*px;
  let cx,cy;
  for(let ring=0;cx===undefined;ring++){
   const distance=clearance+ring*spacing;
   for(const step of (ring===0&&!tex?[0]:[0,1,-1,2,-2,3,-3,4,-4,5,-5,6])){
    const angle=direction+step*Math.PI/6;
    const u=x+distance*Math.cos(angle),v=y+distance*Math.sin(angle);
    if(u<radius||u>bounds.width-radius||v<radius||v>bounds.height-radius)continue;
    if((tex&&nearShaft(u,v))||markers.some(({end:[a,b]})=>Math.hypot(u-a,v-b)<clearance-.001)||
       placed.some(([a,b])=>Math.hypot(u-a,v-b)<spacing)||
       operationLabels.some(r=>Math.hypot(u-Math.max(r.x,Math.min(r.x+r.w,u)),v-Math.max(r.y,Math.min(r.y+r.h,v)))<radius+px))continue;
    cx=u;cy=v;break
   }
   if(distance>Math.hypot(bounds.width,bounds.height))return;
  }
  if(Math.hypot(cx-x,cy-y)>clearance+px)
   line(x,y,cx,cy,color,{'stroke-width':px});
  if(key)svg('circle',{cx:x,cy:y,r:6*px,'data-tip':key,fill:'transparent',class:'handle'});
  placed.push([cx,cy]);
  svg('circle',{cx,cy,r:radius,class:'phase-marker',fill:'white',stroke:color,'stroke-width':1.7*px});
  if(tex)vectorCaption(cx-radius,cy-radius,{w:2*radius,h:2*radius,font:font/px,px},tex,color);
  else svg('text',{x:cx,y:cy,'text-anchor':'middle',dy:'.34em',style:'font:600 '+font+'px Arial,sans-serif;fill:'+color},key);
  if(key)svg('circle',{cx,cy,r:radius+px,class:'handle','data-handle':key,'data-angle':rotation||0,fill:'transparent'},'<title>'+ (tex?'Přetáhnout číslo '+(key==='p'?'z₁':'z₂'):'Přetáhnout fázi '+key)+'</title>')
 })
}
$('plot').onpointerdown=e=>{
 const key=e.target.dataset.graphKey||e.target.dataset.handle||e.target.dataset.tip;
 if(e.button!==0||!key)return;
 stop();drag=key;
 if(moduleId==='operace')phaseGrab={start:pointerPosition(e),tip:key==='p'?point(s.x,s.y):point(s.u,s.v)};
 if(moduleId==='slozky'){
  const index='ABC'.indexOf(drag),rotation=rad(Number(plot.querySelector('[data-handle='+key+']').dataset.angle)),angle=s[['p','q','r'][index]];
  const multiplier=card===4&&selectedColumn<0?3:1;
  phaseGrab={start:pointerPosition(e),tip:M.polar(s[drag],rad(angle)+rotation),rotation,index,multiplier}
 }
 $('plot').setPointerCapture(e.pointerId)
};
$('plot').onpointermove=e=>{if(!drag)return;const p=pointerPosition(e);
 if(moduleId==='derivace'||moduleId==='diferencial'){
  if(drag==='working-point'){setGraphValue('I',(p.x-transform.ox)/transform.sx);setGraphValue('g',(transform.oy-p.y)/transform.sy)}
  else setGraphValue(drag,(p.x-transform.ox)/transform.sx);
  draw();return
 }
 if(moduleId==='slozky'){
  const {start,tip,rotation,index,multiplier}=phaseGrab;
  const end=point(tip.re+multiplier*(p.x-start.x)/transform.sx,tip.im-multiplier*(p.y-start.y)/transform.sy);
  s[drag]=Math.min(Math.max(2,Math.ceil(M.abs(tip))),Math.round(M.abs(end)*20)/20);
  if(s[drag])s[['p','q','r'][index]]=Math.round((((Math.atan2(end.im,end.re)-rotation)*180/Math.PI+900)%360-180)*100)/100;
  if(card===5&&phaseMode==='components')readComponentInputs();
  sequencePreset='';const menu=document.querySelector('[aria-label="Výchozí trojice"]');if(menu)menu.value='';draw();return
 }
 const motion=point((p.x-phaseGrab.start.x)/transform.sx,(phaseGrab.start.y-p.y)/transform.sy);
 const clip=x=>Math.round(Math.max(-3,Math.min(3,x))*20)/20;s[drag==='p'?'x':'u']=clip(phaseGrab.tip.re+motion.re);s[drag==='p'?'y':'v']=clip(phaseGrab.tip.im+motion.im);draw()};
$('plot').onlostpointercapture=()=>{drag=null;draw()};
if(moduleId==='derivace'){
 const host=$('auxiliary');
 host.onpointerdown=e=>{
  if(e.button!==0||!e.target.hasAttribute('data-time-grip'))return;
  e.preventDefault();stop();host.setPointerCapture(e.pointerId)
 };
 host.onpointermove=e=>{
  if(!host.hasPointerCapture(e.pointerId))return;
  const graph=host.querySelector('.motion-speed');
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
  setGraphValue('time',(p.x-Number(host.dataset.timeOrigin))/Number(host.dataset.timeScale));draw()
 }
}
$('guide').onclick=()=>{$('help').showModal()};setup();new ResizeObserver(draw).observe($('plot'));
