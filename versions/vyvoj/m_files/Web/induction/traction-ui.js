(()=>{'use strict';const $=id=>document.getElementById(id),T=Traction;let saved=null,savedWithoutR1=false,savedCompensation=true,withoutR1=false,compensation=true,running=true,last=0,n=1488;const fmt=x=>x.toLocaleString('cs-CZ',{maximumFractionDigits:1}),tex=x=>fmt(x).replace(/\s/g,'').replace(',','{,}');function math(id,s){katex.render(s,$(id),{throwOnError:false})}const label=(x,y,s,w=120)=>`<foreignObject x="${x-w/2}" y="${y-13}" width="${w}" height="32"><div xmlns="http://www.w3.org/1999/xhtml" class="math-label">${katex.renderToString(s,{throwOnError:false})}</div></foreignObject>`;
const path=(pts,color,width=2,dash='')=>`<path d="${pts.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''} stroke-linejoin="round"/>`;
const line=(x1,y1,x2,y2,color,dash='')=>path([[x1,y1],[x2,y2]],color,1,dash);const dot=(x,y,c,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="2"/>`;
// Same clipped, Gaussian-faded underlight as the traces in the theory lessons.
function shadeTrace(id,color,points,start,end,bounds){
  const geometry=points.map(point=>point.join(',')).join(' ');
  const area=[start.join(','),geometry,end.join(',')].join(' ');
  const [x,y,width,height]=bounds;
  return '<defs><polyline id="'+id+'" points="'+geometry+'"/>'+
    '<clipPath id="'+id+'-area"><polygon points="'+area+'"/></clipPath>'+
    '<filter id="'+id+'-fade" filterUnits="userSpaceOnUse" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" color-interpolation-filters="sRGB">'+
    '<feGaussianBlur stdDeviation="7"/></filter></defs>'+
    '<g clip-path="url(#'+id+'-area)"><use href="#'+id+'" fill="none" stroke="'+color+'" stroke-width="16" stroke-opacity=".44" filter="url(#'+id+'-fade)"/></g>';
}
const signed=x=>Math.abs(x)<.05?'0':(x>0?'+':'')+tex(x);
const familyMarkup=new Map();
const mainPlot=$('tractionPlot');
let plotWidth=740;
const envelopePlot=$('envelopePlot');
let envelopeWidth=460,envelopeHeight=230;
const envelopeLeft=44,envelopeRightMargin=28,envelopeTop=47;
function envelopeSpan(){return envelopeWidth-envelopeLeft-envelopeRightMargin}
const speedMin=Number($('speed').min),speedMax=Number($('speed').max);
const frequencyMin=Number($('frequency').min),frequencyMax=Number($('frequency').max);
const plotSpeedMin=speedMin-200,plotSpeedMax=speedMax+200;
const fullView={mmin:-4,mmax:4,nmin:plotSpeedMin,nmax:plotSpeedMax};
let visible={...fullView};
function ticks(min,max,count){
  const raw=(max-min)/count, magnitude=10**Math.floor(Math.log10(raw));
  const step=[1,2,2.5,5,10].find(value=>value*magnitude>=raw)*magnitude;
  return Array.from({length:Math.floor(max/step+1e-10)-Math.ceil(min/step-1e-10)+1},
    (_,index)=>Number(((Math.ceil(min/step-1e-10)+index)*step).toPrecision(8)));
}
const family=[5.8,15,30,50,65,80,100,115,130].flatMap(f=>[-f,f]);
function draw(){const f=+$('frequency').value,load=+$('load').value,a={...T.envelope(f,withoutR1,compensation),...T.point(f,n,withoutR1,compensation)},old=saved===null?null:T.point(saved,n,savedWithoutR1,savedCompensation),equilibrium=T.equilibrium(f,load,withoutR1,compensation),fk=withoutR1?T.FK0:T.FK;const {mmin,mmax,nmin,nmax}=visible;
const left=70,right=plotWidth-36,span=right-left,mid=(left+right)/2;
const X=m=>left+(m-mmin)/(mmax-mmin)*span,Y=n=>680-(n-nmin)/(nmax-nmin)*625;
const clampY=y=>Math.max(55,Math.min(680,y));
const splitX=Math.max(left,Math.min(right,X(0))),splitY=clampY(Y(0));
window.tractionAxes={...visible};window.tractionEnvelopeAt=freq=>({f:freq,n:30*freq,limit:T.envelope(freq,withoutR1,compensation).limit});let h='<defs><clipPath id="plotClip"><rect x="'+left+'" y="55" width="'+span+'" height="625" rx="8"/></clipPath>'+
  '</defs>';
h+='<g clip-path="url(#plotClip)"><rect x="'+left+'" y="55" width="'+span+'" height="625" fill="#f8f2ed"/>'+
  '<rect x="'+splitX+'" y="55" width="'+(right-splitX)+'" height="'+(splitY-55)+'" fill="#edf5f1"/>'+
  '<rect x="'+left+'" y="'+splitY+'" width="'+(splitX-left)+'" height="'+(680-splitY)+'" fill="#edf5f1"/>'+
  '<rect x="'+left+'" y="55" width="'+span+'" height="'+(clampY(Y(30*fk))-55)+'" fill="#796b80" fill-opacity=".035"/><rect x="'+left+'" y="'+clampY(Y(-30*fk))+'" width="'+span+'" height="'+(680-clampY(Y(-30*fk)))+'" fill="#796b80" fill-opacity=".035"/></g>'+
  '<rect x="'+left+'" y="55" width="'+span+'" height="625" rx="8" fill="none" stroke="#bacbc6"/>';for(const v of ticks(mmin,mmax,8)){h+=line(X(v),55,X(v),680,v===0?'#849a94':'#e1e9e5');h+=label(X(v),702,String(v).replace('.','{,}'),50)}for(const v of ticks(nmin,nmax,8)){h+=line(left,Y(v),right,Y(v),v===0?'#849a94':'#e1e9e5');h+=label(36,Y(v),''+v,68)}h+=label(mid,731,'M/M_N');h+=label(65,26,'n\\;[\\mathrm{min}^{-1}]',130);for(const [lo,hi,positive,negative] of [[left,splitX,'Brzdění','Pohon'],[splitX,right,'Pohon','Brzdění']]){
  if(hi-lo<80)continue;
  if(nmax>0)h+='<text x="'+((lo+hi)/2)+'" y="43" text-anchor="middle">'+positive+'</text>';
  if(nmin<0)h+='<text x="'+((lo+hi)/2)+'" y="667" text-anchor="middle">'+negative+'</text>';
}
function curve(freq,color,weight=2,zeroR=withoutR1,compensate=compensation,underlight=false){
  if(underlight&&freq===0)return '';
  if(freq===0)return path([[X(0),55],[X(0),680]],color,weight);
  const center=30*freq;
  const reach=Math.max(center-plotSpeedMin,plotSpeedMax-center);
  const c=T.circuit(freq,zeroR,compensate);
  const direction=Math.sign(freq);
  const stableMin=center-30*(direction>0?c.dfk:c.brakingDfk);
  const stableMax=center+30*(direction>0?c.brakingDfk:c.dfk);
  const at=speed=>[X(T.point(freq,speed,zeroR,compensate).m),Y(speed)];
  const all=Array.from({length:801},(_,i)=>at(center+(i-400)*reach/400));
  if(underlight)return shadeTrace('traction-underlight',color,all,[X(0),all[0][1]],[X(0),all.at(-1)[1]],[left,55,span,625]);
  const stable=Array.from({length:121},(_,i)=>at(stableMin+(stableMax-stableMin)*i/120));
  return path(all,color,weight,'4 5')+path(stable,color,weight+1);
}
h+='<g clip-path="url(#plotClip)">';const envPositive=[],envNegative=[];for(let speed=speedMin;speed<=speedMax;speed+=10){const limit=T.envelope(speed/30,withoutR1,compensation).limit;envPositive.push([X(limit),Y(speed)]);envNegative.push([X(-limit),Y(speed)])}const envelopePolygon=[...envPositive,...envNegative.reverse()];h+='<path d="'+envelopePolygon.map((pt,i)=>(i?'L':'M')+pt.join(',')).join(' ')+' Z" fill="#846695" fill-opacity=".055"/>';h+=path(envPositive,'#8b5b9b',2,'7 4')+path(envNegative,'#8b5b9b',2,'7 4');h+=curve(f,'#007e6c',2.3,withoutR1,compensation,true);
if($('family').checked){
  const modeKey=withoutR1?'zero':compensation?'compensated':'resistive';
  if(!familyMarkup.has(modeKey))familyMarkup.set(modeKey,family.map(freq=>curve(freq,'#bacac3',1.25)).join(''));
  h+=familyMarkup.get(modeKey);
}
for(const boundary of [-30*fk,30*fk])h+=line(left,Y(boundary),right,Y(boundary),'#8b5b9b','5 4');
h+=curve(f,'#007e6c',2.3);
if(old)h+=curve(saved,'#222',1,savedWithoutR1,savedCompensation);
h+=line(X(load),55,X(load),680,'#b97a19','5 5');h+=line(left,Y(n),right,Y(n),'#7b9298','3 5');if(old)h+=line(X(old.m),Y(n),X(a.m),Y(n),'#19313b');h+='</g>';if(n>=nmin&&n<=nmax)h+=label(right-64,Math.max(76,Math.min(650,Y(n)-20)),'n='+tex(n),130);if(a.ns>=nmin&&a.ns<=nmax&&mmin<=0&&mmax>=0){const nsY=Math.max(82,Math.min(650,Y(a.ns)));h+=line(224,nsY,X(0),Y(a.ns),'#007e6c','4 4');h+='<rect class="ns-badge" x="80" y="'+(nsY-14)+'" width="144" height="28" rx="4" fill="#fff" stroke="#007e6c" stroke-width="1.5"/>';h+='<foreignObject class="ns-label" x="84" y="'+(nsY-14)+'" width="136" height="28"><div xmlns="http://www.w3.org/1999/xhtml" style="height:28px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-size:18px;color:#006b5b;line-height:1">'+katex.renderToString('n_s='+tex(a.ns),{throwOnError:false})+'</div></foreignObject>';}
if(a.ns>=nmin&&a.ns<=nmax&&mmin<=0&&mmax>=0){
  const badgeY=Math.max(82,Math.min(650,Y(a.ns)));
  h+=`<g data-frequency-handle="" style="cursor:ns-resize" fill="transparent"><title>Tažením změnit frekvenci</title><rect x="80" y="${badgeY-14}" width="144" height="28"/><circle cx="${X(0)}" cy="${Y(a.ns)}" r="13"/></g>`;
}
h+='<g class="traction-markers" clip-path="url(#plotClip)" pointer-events="none">';
h+=dot(X(a.limit),Y(a.ns),'#8b5b9b',4)+dot(X(-a.limit),Y(a.ns),'#8b5b9b',4);
if(old)h+=dot(X(old.m),Y(n),'#222',4);
h+=dot(X(0),Y(a.ns),'#007e6c',4);if(equilibrium!==null)h+=`<circle cx="${X(load)}" cy="${Y(equilibrium)}" r="9" fill="none" stroke="#8b5b9b" stroke-width="2"/>`;
h+=dot(X(a.m),Y(n),a.m<0?'#ba523d':'#007e6c',7)+'</g>';
mainPlot.innerHTML=h;
const plotSpan=envelopeSpan(),end=envelopeLeft+plotSpan,bottom=envelopeHeight-54,height=bottom-envelopeTop;
const ex=v=>envelopeLeft+(v-frequencyMin)/(frequencyMax-frequencyMin)*plotSpan;
const ey=v=>bottom-v/1.1*height;let e='<defs>'+
  '<linearGradient id="frequencyFluxLight" x2="0%" y2="100%"><stop stop-color="#f8fcf9"/><stop offset="1" stop-color="#e7f2eb"/></linearGradient>'+
  '<linearGradient id="frequencyPowerLight" x2="0%" y2="100%"><stop stop-color="#fafbff"/><stop offset="1" stop-color="#eaf0fa"/></linearGradient>'+
  '<linearGradient id="frequencyLimitLight" x2="0%" y2="100%"><stop stop-color="#fbf8fc"/><stop offset="1" stop-color="#ece0ef"/></linearGradient>'+
  '</defs>';
for(const [lo,hi,c]of [[frequencyMin,-fk,'url(#frequencyLimitLight)'],[-fk,-T.FN,'url(#frequencyPowerLight)'],[-T.FN,T.FN,'url(#frequencyFluxLight)'],[T.FN,fk,'url(#frequencyPowerLight)'],[fk,frequencyMax,'url(#frequencyLimitLight)']])e+=`<rect x="${ex(lo)}" y="${envelopeTop}" width="${ex(hi)-ex(lo)}" height="${height}" fill="${c}"/>`;for(const x of [frequencyMin,-fk,-T.FN,0,T.FN,fk,frequencyMax]){e+=line(ex(x),envelopeTop,ex(x),bottom,'#cbd9d3','3 5');e+=label(ex(x),bottom+20,tex(x),64)}for(const v of [0,.5,1]){e+=line(envelopeLeft,ey(v),end,ey(v),'#dce6e1');e+=label(22,ey(v),tex(v),44)}const frequencyTraces=[['u','#316fcb'],['power','#c05245'],['limit','#19313b']].map(([key,color])=>({
  key,color,points:Array.from({length:frequencyMax-frequencyMin+1},(_,i)=>{
    const x=frequencyMin+i;
    return [ex(x),ey(T.envelope(x,withoutR1,compensation)[key])];
  })
}));
for(const {key,color,points} of frequencyTraces)e+=shadeTrace('frequency-underlight-'+key,color,points,[envelopeLeft,bottom],[end,bottom],[envelopeLeft,envelopeTop,plotSpan,height]);
for(const {color,points} of frequencyTraces)e+=path(points,color,2.5);
e+=line(ex(f),envelopeTop,ex(f),bottom,'#718b82','4 4');
for(const [center,title] of [[frequencyMin/2,'← Záporný směr otáčení pole'],[frequencyMax/2,'Kladný směr otáčení pole →']]){
  e+=`<text x="${ex(center)}" y="15" text-anchor="middle" style="font-weight:600;fill:#253e48">${title}</text>`;
}
for(const [center,title] of [[-(fk+frequencyMax)/2,'Mez zvratu'],[-(T.FN+fk)/2,'Plný výkon'],[0,'Plný tok'],[(T.FN+fk)/2,'Plný výkon'],[(fk+frequencyMax)/2,'Mez zvratu']]){
  e+='<text x="'+ex(center)+'" y="38" text-anchor="middle">'+title+'</text>';
}
e+=label(envelopeLeft+plotSpan/2,envelopeHeight-9,'f_1\\;[\\mathrm{Hz}]');e+=`<rect data-frequency-handle="" x="${ex(f)-8}" y="${envelopeTop}" width="16" height="${height}" fill="transparent" style="cursor:ew-resize"><title>Tažením změnit frekvenci</title></rect>`;e+='<g class="frequency-markers" pointer-events="none">';
for(const {key,color} of frequencyTraces)e+=dot(ex(f),ey(a[key]),color,4);
$('envelopePlot').innerHTML=e+'</g>';
math('freqOut',tex(f)+'\\,\\mathrm{Hz}');math('speedOut',tex(n)+'\\,\\mathrm{min}^{-1}');math('loadOut',tex(load)+'\\,M_N');math('voltageRead',tex(Math.sqrt(3)*a.voltage)+'\\,\\mathrm V');math('motorRead',tex(a.m)+'\\,M_N');if(old)math('deltaRead',signed(a.m-old.m)+'\\,M_N');else $('deltaRead').textContent='—';math('syncRead',tex(a.ns)+'\\,\\mathrm{min}^{-1}');math('slipRead',tex(a.df)+'\\,\\mathrm{Hz}');
math('rotorFrequencyRead',tex(a.f2)+'\\,\\mathrm{Hz}');math('reactanceRead',a.x2.toFixed(3).replace('.', '{,}')+'\\,\\Omega');const operatingMode=f===0?'Měnič vypnutý':Math.abs(a.df)<1e-8?'Synchronní otáčky':
  Math.abs(n)<1?'Rotor stojí':a.powerMechanical<0?'Brzdění':'Motorický chod';
math('reserveRead',signed(a.m-load)+'\\,M_N');
math('accelerationRead',signed(250/+$('inertia').value*(a.m-load))+'\\,\\mathrm{min}^{-1}/\\mathrm{s}');
if(equilibrium===null)$('equilibriumRead').textContent='—';
else math('equilibriumRead',tex(equilibrium)+'\\,\\mathrm{min}^{-1}');
math('powerRead',tex(a.powerMechanical)+'\\,P_b');
const warning=a.m<fullView.mmin||a.m>fullView.mmax?'Moment mimo rozsah':
  !a.stable?'Za momentem zvratu':Math.abs(a.m)>a.limit+.01?'Nad dovolenou obálkou':'';
const status=$('explanation');
status.textContent=warning||operatingMode;
status.classList.toggle('point-warning',Boolean(warning));
status.title=warning?operatingMode+' · '+warning:operatingMode;
[...document.querySelectorAll('.regions>span')].forEach((el,i)=>el.classList.toggle('active',i===a.region));$('regionText').textContent=a.region===2?'Dovolený moment omezuje mez zvratu.':
  a.region===1?'Napěťový strop omezuje tok.':
  a.compensated?'Napěťový přídavek odezní do 20 Hz.':'Skalární řízení U/f.';window.tractionState=()=>({...a,equilibrium,saved,load:+$('load').value,running});}
$('zeroR1').onclick=()=>{
  withoutR1=!withoutR1;
  $('zeroR1').setAttribute('aria-pressed',String(withoutR1));
  updateCompensationButton();
  draw();
};
function updateCompensationButton(){
  $('compensation').disabled=withoutR1;
  $('compensation').checked=compensation&&!withoutR1;
  $('compensationState').textContent=withoutR1?'Vypnuto':compensation?'Zapnuto':'Vypnuto';
}
$('compensation').onchange=event=>{
  compensation=event.target.checked;
  updateCompensationButton();
  draw();
};
function mode(){ $('run').textContent=running?'Dynamika: zapnutá':'Dynamika: vypnutá';$('run').setAttribute('aria-pressed',String(running));$('speed').disabled=running;}
for(const id of ['frequency','speed','load','family','inertia'])$(id).addEventListener('input',()=>{if(id==='speed')n=+$('speed').value;draw()});$('reference').onchange=event=>{
  const enabled=event.target.checked;
  saved=enabled?+$('frequency').value:null;
  savedWithoutR1=withoutR1;
  savedCompensation=compensation;
  $('referenceLegend').style.display=enabled?'':'none';
  draw();
};$('run').onclick=()=>{running=!running;last=performance.now();mode();draw()};document.querySelectorAll('[data-tex]').forEach(el=>katex.render(el.dataset.tex,el,{throwOnError:false}));
function enableFrequencyDrag(plot,vertical){
  const input=$('frequency');
  let drag=null;
  function coordinate(event){
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(plot.getScreenCTM().inverse());
    return vertical?point.y:point.x;
  }
  plot.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag||!event.target.closest('[data-frequency-handle]'))return;
    drag={id:event.pointerId,start:coordinate(event),frequency:Number(input.value),
      hzPerUnit:vertical?-(visible.nmax-visible.nmin)/(625*30):(frequencyMax-frequencyMin)/envelopeSpan()};
    plot.setPointerCapture(event.pointerId);
    plot.style.cursor=vertical?'ns-resize':'ew-resize';
    event.preventDefault();
  });
  plot.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const value=drag.frequency+(coordinate(event)-drag.start)*drag.hzPerUnit;
    const previous=input.value;
    input.value=String(value);
    if(input.value!==previous)input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  plot.addEventListener('lostpointercapture',()=>{drag=null;plot.style.cursor=''});
}
enableFrequencyDrag(mainPlot,true);
enableFrequencyDrag($('envelopePlot'),false);
function setZoom(next){
  visible=next;
  familyMarkup.clear();
  $('resetTractionZoom').disabled=Object.keys(fullView).every(key=>visible[key]===fullView[key]);
  mainPlot.classList.toggle('zoomed',!$('resetTractionZoom').disabled);
  draw();
}
function zoomAxis(min,max,fullMin,fullMax,anchor,factor,minimumSpan){
  const span=Math.max(minimumSpan,Math.min(fullMax-fullMin,(max-min)*factor));
  if(span>=fullMax-fullMin)return [fullMin,fullMax];
  const start=Math.max(fullMin,Math.min(fullMax-span,min+anchor*(max-min-span)));
  return [start,start+span];
}
function graphPoint(event){
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(mainPlot.getScreenCTM().inverse());
}
function insideGraph(point){
  return point.x>=70&&point.x<=plotWidth-36&&point.y>=55&&point.y<=680;
}
let pan=null;
mainPlot.addEventListener('pointerdown',event=>{
  if(pan||!event.isPrimary||event.button!==0||event.defaultPrevented||$('resetTractionZoom').disabled)return;
  const start=graphPoint(event);
  if(!insideGraph(start))return;
  pan={id:event.pointerId,start,axes:{...visible}};
  mainPlot.setPointerCapture(event.pointerId);
  mainPlot.classList.add('panning');
  event.preventDefault();
});
mainPlot.addEventListener('pointermove',event=>{
  if(!pan||event.pointerId!==pan.id)return;
  const point=graphPoint(event),{axes,start}=pan;
  const width=axes.mmax-axes.mmin,height=axes.nmax-axes.nmin;
  const mmin=Math.max(fullView.mmin,Math.min(fullView.mmax-width,axes.mmin-(point.x-start.x)*width/(plotWidth-106)));
  const nmin=Math.max(fullView.nmin,Math.min(fullView.nmax-height,axes.nmin+(point.y-start.y)*height/625));
  if(mmin!==visible.mmin||nmin!==visible.nmin)setZoom({mmin,mmax:mmin+width,nmin,nmax:nmin+height});
});
mainPlot.addEventListener('lostpointercapture',event=>{
  if(pan?.id!==event.pointerId)return;
  pan=null;
  mainPlot.classList.remove('panning');
});
mainPlot.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||!event.deltaY)return;
  const point=graphPoint(event);
  const span=plotWidth-106;
  if(!insideGraph(point))return;
  event.preventDefault();
  if(pan)return;
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?400:1);
  const factor=Math.exp(Math.max(-.4,Math.min(.4,delta*.0018)));
  const [mmin,mmax]=zoomAxis(visible.mmin,visible.mmax,fullView.mmin,fullView.mmax,(point.x-70)/span,factor,.25);
  const [nmin,nmax]=zoomAxis(visible.nmin,visible.nmax,fullView.nmin,fullView.nmax,(680-point.y)/625,factor,250);
  setZoom({mmin,mmax,nmin,nmax});
},{passive:false});
$('resetTractionZoom').onclick=()=>setZoom({...fullView});
mainPlot.ondblclick=()=>setZoom({...fullView});
function fitPlot(){const layout=document.querySelector('.traction-layout');if(innerWidth<=900){layout.classList.remove('fitted');$('tractionPlot').style.removeProperty('height');return}let height=innerHeight,offset=0;try{if(window.frameElement){height=parent.innerHeight;offset=frameElement.getBoundingClientRect().top}}catch(e){}if(document.querySelector('main.uniform-module-layout')){layout.classList.add('fitted');layout.style.removeProperty('--work-height');$('tractionPlot').style.removeProperty('height');return;}const reserve=90,available=Math.max(220,Math.floor(height-offset-layout.getBoundingClientRect().top-reserve));layout.classList.add('fitted');layout.style.setProperty('--work-height',available+'px');$('tractionPlot').style.removeProperty('height')}
const plotResize=new ResizeObserver(()=>{
  const {clientWidth,clientHeight}=mainPlot;
  if(!clientWidth||!clientHeight)return;
  // Extend the horizontal coordinate range at the same scale as the y axis.
  const width=Math.max(210,Math.round(740*clientWidth/clientHeight));
    const unit=clientHeight/740;
  const w=envelopePlot.clientWidth/unit,h=envelopePlot.clientHeight/unit;
  if(!w||!h)return;
  if(width===plotWidth&&w===envelopeWidth&&h===envelopeHeight)return;
  envelopeWidth=w;
  envelopeHeight=h;
  envelopePlot.setAttribute('viewBox','0 0 '+w+' '+h);
  plotWidth=width;
  mainPlot.setAttribute('viewBox','0 0 '+width+' 740');
  familyMarkup.clear();
  draw();
});
plotResize.observe(mainPlot);
plotResize.observe(envelopePlot);
window.addEventListener('resize',()=>requestAnimationFrame(fitPlot));new ResizeObserver(()=>requestAnimationFrame(fitPlot)).observe(document.querySelector('main>.card'));new MutationObserver(()=>requestAnimationFrame(fitPlot)).observe(document.documentElement,{attributes:true,attributeFilter:['style']});document.fonts.ready.then(()=>requestAnimationFrame(fitPlot));requestAnimationFrame(()=>requestAnimationFrame(fitPlot));
function tick(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;if(running){const a=T.point(+$('frequency').value,n,withoutR1,compensation);n=Math.max(speedMin,Math.min(speedMax,n+dt*250/+$('inertia').value*(a.m-+$('load').value)));$('speed').value=n;draw()}requestAnimationFrame(tick)}mode();draw();requestAnimationFrame(tick);
})();
