(()=>{'use strict';
const $=id=>document.getElementById(id),M=AMTorque,C={green:'#007e6c',grey:'#899894',blue:'#406fce',red:'#c54d30',amber:'#a77319',ink:'#19313b'},fmt=(v,n=1)=>v.toLocaleString('cs-CZ',{minimumFractionDigits:n,maximumFractionDigits:n});
const fundamentalTop=110,fundamentalBottom=170;
let p={...M.defaults},data=[],baseline=[],limit=fundamentalTop,negativeLimit=fundamentalBottom,fit=true,manualScale=false,queued=false,range=1,normalizer=1;
let startPoint,breakdownPoint;
let slipMin=-1,slipMax=1,viewKind='base',spaceOrders=[];
const slipOf=n=>1-n/1500;
const spaceSlip=nu=>1-(nu%6===5?-1:1)/nu;
const text=(x,y,t,anchor='start',color='#60747b')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-family="system-ui" font-size="14">${t}</text>`;
const line=(x,y,X,Y,c='#e1e9e5',dash='')=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${c}" stroke-dasharray="${dash}"/>`;
function plotMath(tex,x,y,width,height,kind=''){
 return `<foreignObject x="${x-width/2}" y="${y-height/2}" width="${width}" height="${height}"><div xmlns="http://www.w3.org/1999/xhtml" class="plot-math ${kind}">${katex.renderToString(tex,{throwOnError:true})}</div></foreignObject>`;
}
const tickTex=(value,digits)=>Number(value.toFixed(digits)).toString().replace('.',String.raw`{,}`);
const valueTex=(value,digits)=>value.toFixed(digits).replace('.',String.raw`{,}`);
const guideTemplate=$('lesson-guide-content');
const barGuideResults=(guideTemplate?.content||document).querySelector('#bar-guide-results');
const barGuideValues=barGuideResults.querySelectorAll('[data-bar-value]');
const controlKeys=Object.keys(M.defaults).filter(k=>$(k));
const kw=order=>torqueWindingFactor(M.slotsPerPolePhase,M.winding.pitch,order);
const kw1=kw(1);
function readHarmonics(kind){
 const amplitudes={},included=[];
 for(const pick of document.querySelectorAll('.'+kind+'-pick')){
  const order=+pick.value,button=pick.closest('.harm-order').querySelector('button');
  button.hidden=false;button.disabled=!pick.checked;
  if(!pick.checked)button.setAttribute('aria-pressed','false');
  if(pick.checked)amplitudes[order]=100*(kind==='space'?Math.abs(kw(order)/kw1):1/order);
  if(pick.checked&&button.getAttribute('aria-pressed')==='true')included.push(order);
 }
 p[kind+'Amplitudes']=amplitudes;
 p[kind+'Orders']=Object.keys(amplitudes).map(Number);
 p[kind==='space'?'includedSpaceOrders':'includedTimeOrders']=included;
}
function read(){
 for(const k of controlKeys){
  const el=$(k);
  p[k]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'?el.value:+el.value;
  if(k==='speed')p[k]=1500*(1-+el.value);
 }
 readHarmonics('time');
 readHarmonics('space');
}
const sumGain=kind=>$(kind+'SumGain').getAttribute('aria-pressed')==='true'?Math.round(10**Number($(kind+'Gain').value)):1;
const shownMoment=v=>v.total+(sumGain('space')-1)*v.space+(sumGain('time')-1)*v.time;
function graph(){if(!data.length)return;const el=$('torquePlot'),w=Math.max(270,el.clientWidth),h=Math.max(220,el.clientHeight),L=68,R=19,T=25,B=112;
 const gain=Math.round(10**Number($('timeGain').value));
 const spaceGain=Math.round(10**Number($('spaceGain').value));
 $('spaceGainOut').textContent='×'+fmt(spaceGain,0);
 $('spaceGain').setAttribute('aria-valuetext','×'+spaceGain);
 const spaceGainLabel=spaceGain>1?' ×'+spaceGain:'';
 const gainLabel='×'+fmt(gain,0);
 $('timeGainOut').textContent=gainLabel;
 $('timeGain').setAttribute('aria-valuetext',gainLabel);
 const spaceColors={5:'#2b64bb',7:'#8c4aa6',11:'#a26a10',13:'#207989',17:'#a04c52',19:'#52649a',23:'#b84683',25:'#587e21',47:'#854d7b',49:'#257f83'};
 const timeColors=['#bf4828','#5745b5','#9a6134','#3a748e'];
 const enhanced=!!(p.includedSpaceOrders.length&&sumGain('space')!==1||p.includedTimeOrders.length&&sumGain('time')!==1);
 const shownData=data.map(v=>({n:v.n,total:shownMoment(v)}));
 document.querySelector('.legend .total').textContent=enhanced?'Součet se zesílenými harmonickými':'Celkový moment';
 $('torqueRead').closest('.readings').querySelector('h2').textContent=enhanced?'Skutečný pracovní bod':'Vybraný bod';
 const curves=[{values:shownData,color:C.green,width:2.7}];
 if($('reference').checked)curves.unshift({values:baseline,color:C.grey,width:1.7,dash:'6 4'});
 const components=[];
 const add=(kind,label,color,get,dash='',width=1.8)=>components.push({
  kind,label,color,dash,width,values:data.map(v=>({n:v.n,total:get(v)}))
 });
 if(p.includedSpaceOrders.length){
  add('main-field','Základní pole po přepočtu','#287b91',v=>v.main,'8 3',1.9);
 }
 {
  for(const nu of spaceOrders){
   const included=p.includedSpaceOrders.includes(nu);
   add('space-'+nu,`${nu}. prostorová${spaceGainLabel}${included?'':' · náhled'}`,spaceColors[nu],v=>(v.displaySpaceBranches.find(b=>b.nu===nu)?.torque??0)*spaceGain,included?'':'4 3');
  }
  for(const h of p.timeOrders){
   const color=timeColors[[5,7,11,13].indexOf(h)];
   const included=p.includedTimeOrders.includes(h);
   add('time-'+h,`${h}. časová ${gainLabel}${included?'':' · náhled'}`,color,v=>(v.displayTimeCircuits.find(c=>c.h===h)?.torque??0)*gain,included?'':'4 3');
  }
 }
 curves.push(...components);
 const legend=$('componentsLegend');
 legend.hidden=components.length===0;
 legend.innerHTML=components.map(c=>`<span class="curve-key${c.dash?' dashed':''}" style="--curve-color:${c.color}">${c.label}</span>`).join('');
 const gainNotes=[];
 if(spaceOrders.length&&spaceGain>1)gainNotes.push('Prostorové příspěvky ×'+spaceGain+'.');
 if(p.timeOrders.length&&gain>1)gainNotes.push('Časové příspěvky ×'+gain+'.');
 if(gainNotes.length)gainNotes.push(enhanced?'Zesílení platí i v součtu; odečty jsou skutečné.':'Celkový moment je bez zesílení.');
 $('gainNotice').textContent=gainNotes.join(' ');
 $('normalization').textContent='100 % = '+fmt(normalizer)+' N·m';
 $('normalization').title='Maximum přirozené motorické charakteristiky při 400 V, bez přídavného odporu.';
 const expanded=p.timeOrders.length>0||spaceOrders.length>0&&spaceGain>1;
 // Preview curves never control the scale of the physical characteristic.
 // Only the explicit axis button fits the display-amplified previews too.
 const physicalIncluded=p.includedSpaceOrders.length||p.includedTimeOrders.length;
 const axisValues=(manualScale?curves.flatMap(c=>c.values):physicalIncluded?shownData:[]).map(v=>v.total*100/normalizer);
 limit=Math.max(fundamentalTop,Math.max(...axisValues)*1.1);
 negativeLimit=Math.max(fundamentalBottom,-Math.min(...axisValues)*1.1);
 $('fit').hidden=!expanded&&!manualScale;
 fit=false;
 const right=w-R,bottom=h-B,width=right-L,height=bottom-T;
 const xs=s=>L+(s-slipMin)/(slipMax-slipMin)*width;
 const x=n=>xs(slipOf(n));
 const y=m=>T+(limit-m)/(limit+negativeLimit)*height;
 const x0=xs(0),xStart=xs(1),y0=y(0),midY=(T+bottom)/2;
 const brakeStart=Math.max(L,Math.min(right,xStart)),brakePct=(brakeStart-L)/width*100;
 const regimes=[
  {kind:'generator',name:'Generátorický',min:-Infinity,max:0,tex:'s<0',fill:'#f3f6fc'},
  {kind:'motor',name:'Motorický',min:0,max:1,tex:'0<s<1',fill:'#f2f9f6'},
  {kind:'brake',name:'Brzdný',min:1,max:Infinity,tex:'s>1',fill:'#fff7ec'}
 ].filter(r=>r.max>slipMin&&r.min<slipMax);
 const regimeBands=regimes.map(r=>{
  const a=xs(Math.max(slipMin,r.min)),b=xs(Math.min(slipMax,r.max));
  return `<rect data-regime="${r.kind}" x="${a}" y="${T}" width="${b-a}" height="${height}" fill="${r.fill}"/>`;
 }).join('');
 const regimeLabels=regimes.map(r=>{
  const a=xs(Math.max(slipMin,r.min)),b=xs(Math.min(slipMax,r.max));
  if(b-a<65)return '';
  const label=b-a<110?r.name.slice(0,4)+'.':r.name;
  return plotMath(String.raw`\text{${label}}`,(a+b)/2,r.kind==='generator'?T+18:bottom-25,b-a-6,22,'regime-label '+r.kind);
 }).join('');
 const curvePath=values=>values.map((v,k)=>(k?'L':'M')+x(v.n).toFixed(2)+' '+y(v.total*100/normalizer).toFixed(2)).join(' ');
 let svg=`<defs>
  <clipPath id="plotClip"><rect x="${L}" y="${T}" width="${width}" height="${height}" rx="9"/></clipPath>

 </defs>
 <g clip-path="url(#plotClip)">
  ${regimeBands}
  ${ChartUnderlight.svg('am-moment',curvePath(shownData),C.green,y0)}
 </g>
 <rect x="${L}" y="${T}" width="${width}" height="${height}" rx="9" fill="none" stroke="#d5e2df"/>`;
 const ticks=manualScale||physicalIncluded?[-negativeLimit,-negativeLimit/2,0,limit/2,limit]:[-negativeLimit,-100,-50,0,50,limit];
 const tickChars=Math.max(...ticks.map(value=>String(Math.round(value)).length));
 const titleX=Math.max(13,L-23-4.5*tickChars-13);
 for(const value of ticks){
  if(value&&y(value)>T&&y(value)<bottom)svg+=line(L,y(value),right,y(value),'#dce6e7');
  svg+=plotMath(tickTex(value,0),L-23,y(value),38,21,'tick y-tick');
 }
 const slips=[1];
 if(slipMin<=0&&slipMax>=0)slips.push(0);
 const rawStep=(slipMax-slipMin)/(w<500?4:7);
 const decade=10**Math.floor(Math.log10(rawStep));
 const step=[1,2,2.5,5,10].find(v=>v*decade>=rawStep)*decade;
 const candidates=[slipMin,slipMax];
 for(let i=Math.ceil(slipMin/step);i*step<slipMax;i++)candidates.push(i*step);
 for(const s of candidates)if(slips.every(t=>Math.abs(xs(t)-xs(s))>=38))slips.push(s);
 for(const slip of slips){
  const pos=xs(slip);
  if(slip&&slip!==1&&slip>slipMin&&slip<slipMax)svg+=line(pos,T,pos,bottom,'#dce6e7');
  svg+=plotMath(tickTex(slip,2),pos,bottom+15,37,22,slip===1?'start-tick':'tick');
 }
 const speedSlips=[1];
 for(const slip of [slipMin,slipMax,...slips]){
  if(speedSlips.every(other=>Math.abs(xs(other)-xs(slip))>=58))speedSlips.push(slip);
 }
 svg+=`<g data-speed-axis>`;
 const speedAxisY=bottom+55;
 svg+=line(L,speedAxisY,right,speedAxisY,'#9aafad');
 for(const slip of speedSlips){
  const pos=xs(slip),rpm=Math.round(60*M.fixed.f/M.fixed.p*(1-slip));
  svg+=line(pos,speedAxisY,pos,speedAxisY+4,'#9aafad');
  svg+=plotMath(tickTex(rpm,0),pos,speedAxisY+15,56,22,'tick speed-tick');
 }
 svg+=plotMath(String.raw`\text{Otáčky}\quad n\;[\mathrm{min}^{-1}]`,(L+right)/2,h-14,210,26,'axis');
 svg+='</g>';
 svg+=line(L,y0,right,y0,'#526c74');
 if(x0>=L&&x0<=right)svg+=line(x0,T,x0,bottom,'#526c74');
 svg+=plotMath(String.raw`\text{Skluz}\quad s\;[-]`,(L+right)/2,bottom+36,170,25,'axis');
 svg+=`<g transform="rotate(-90 ${titleX} ${midY})">${plotMath(String.raw`\text{Moment}\quad M/M_{\max,\text{př}}\;[\%]`,titleX,midY,240,26,'axis')}</g>`;
 if(spaceOrders.length){
  for(const nu of spaceOrders){
   const pos=xs(spaceSlip(nu));
   const color=spaceColors[nu];
   svg+=`<path d="M${pos} ${T}V${bottom}" fill="none" stroke="${color}" stroke-opacity=".55" stroke-dasharray="2 5"><title>${nu}. prostorová · synchronní skluz ${fmt(spaceSlip(nu),3)}</title></path>`;
  }
 }
 svg+=`<path data-start-slip d="M${xStart} ${T}V${bottom}" fill="none" stroke="#865818" stroke-width="1.4" stroke-dasharray="5 4"/>`;
 svg+=plotMath('s=1',Math.max(L+22,Math.min(right-22,xStart)),bottom-13,44,22,'start-tick');
 for(const c of curves){
  svg+=`<path data-component="${c.kind||''}" clip-path="url(#plotClip)" d="${curvePath(c.values)}" fill="none" stroke="${c.color}" stroke-width="${c.width}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${c.dash||''}"/>`;
 }
 const value=M.point(p,p.speed),cursorX=x(p.speed),cursorY=y(shownMoment(value)*100/normalizer);
 if(Math.abs(cursorX-xStart)>1)svg+=line(cursorX,T,cursorX,bottom,'#627e83','3 4');
 svg+=`<circle clip-path="url(#plotClip)" cx="${cursorX}" cy="${cursorY}" r="4" fill="#fff" stroke="${C.green}" stroke-width="2"/>`;
 for(const [point,symbol,name,color,offset] of [
  [startPoint,String.raw`M_{\mathrm{z}}`,'Záběrný moment','#186b62',1],
  [breakdownPoint,String.raw`M_{\mathrm{k}}`,'Moment zvratu','#9b641a',-1]
 ]){
  if(!point||enhanced)continue;
  const px=x(point.n),py=y(point.total*100/normalizer);
  if(px<L-1e-8||px>right+1e-8||py<T||py>bottom)continue;
  svg+=`<circle cx="${px}" cy="${py}" r="5.2" fill="${color}" stroke="#fff" stroke-width="2"><title>${name} · ${fmt(point.total)} N·m</title></circle>`;
  const labelY=py+offset*17<T+12?py+17:py+offset*17;
  svg+=plotMath(symbol,Math.min(right-19,Math.max(L+19,px)),labelY,38,23,offset>0?'tag start':'tag breakdown');
 }
 svg+=regimeLabels;
 el.setAttribute('viewBox',`0 0 ${w} ${h}`);el.innerHTML=svg;el.dataset.limit=limit;reading(value);fitModule();
}
function fitModule(){
 if(document.querySelector('main.uniform-module-layout')){document.body.style.zoom='';return;}
 const layout=document.querySelector('.layout');
 if(window.innerWidth<=800){document.body.style.zoom='';return;}
 const current=Number(document.body.style.zoom)||1;
 const naturalBottom=(layout.getBoundingClientRect().bottom+window.scrollY)/current;
 const scale=Math.min(1,(window.innerHeight-12)/naturalBottom);
 if(Math.abs(current-scale)>.002)document.body.style.zoom=String(scale);
}
function measurement(id,value,unit,digits=1){
 const el=$(id),tex=value==null?'':valueTex(value,digits)+'\\,'+unit;
 if(el.dataset.reading===tex)return;
 if(tex)katex.render(tex,el,{throwOnError:true});else el.textContent='—';
 el.dataset.reading=tex;
}
function reading(v){const s=1-p.speed/1500,r=M.rotor(p,Math.abs(s)*50);
 const torque='\\mathrm{N}\\!\\cdot\\!\\mathrm{m}';
 measurement('torqueRead',v.total,torque);measurement('slipRead',s*100,'\\%');
 measurement('freqRead',Math.abs(s)*50,'\\mathrm{Hz}');measurement('resRead',r.R,'\\Omega',3);
 measurement('reactRead',2*Math.PI*50*r.L,'\\Omega',3);measurement('startRead',startPoint.total,torque);
 measurement('maxRead',breakdownPoint?.total,torque);
 $('speedOut').innerHTML=katex.renderToString(String.raw`s=${s.toFixed(3).replace('.','{,}')}\quad n=${Math.round(p.speed)}\,\mathrm{min}^{-1}`,{throwOnError:true});if(p.rotor==='cage')bar(s);
}
function bar(s){
 const plot=$('barPlot');
 const viewWidth=255;
 const viewHeight=plot.clientWidth?Math.max(165,Math.round(viewWidth*plot.clientHeight/plot.clientWidth)):165;
 const f2=Math.abs(s)*50,b=M.bar(p,f2),mid=52,left=108,right=242;
 const scale=Math.min((viewHeight-53)/(b.N*b.dz),94/Math.max(...b.ws));
 const dy=b.dz*scale;
 const top=(viewHeight+1-b.N*dy)/2,bottom=top+b.N*dy;
 const currents=b.currents.map(i=>Math.sqrt(M.complex.abs2(i)));
 const densities=currents.map((i,k)=>i/(b.ws[k]*b.dz));
 const ratios=densities.map(j=>j*b.area);
 const maximum=Math.max(...ratios),maxLayer=ratios.indexOf(maximum);
 const axisMax=Math.max(4,Math.ceil(maximum));
 const x=ratio=>left+ratio/axisMax*(right-left);
 const leftEdge=[],rightEdge=[];
 let svg=text(mid,top-14,'vzduchová mezera','middle').replace('font-size="14"','font-size="11"');
 for(let k=0;k<b.N;k++){
  const half=b.ws[k]*scale/2,y=top+k*dy,t=Math.min(1,ratios[k]/4);
  const palette=[[0,0,255],[0,191,255],[0,223,128],[255,255,0],[255,128,0],[255,0,0]],segment=Math.min(4,Math.floor(t*5)),stops=[palette[segment],palette[segment+1]],blend=t*5-segment;
  const fill='rgb('+stops[0].map((v,i)=>Math.round(v+(stops[1][i]-v)*blend)).join(',')+')';
  svg+=`<rect x="${mid-half}" y="${y}" width="${2*half}" height="${dy+.15}" fill="${fill}"/>`;
  leftEdge.push([mid-half,y],[mid-half,y+dy]);
  rightEdge.push([mid+half,y],[mid+half,y+dy]);
 }
 const outline=[...leftEdge,...rightEdge.reverse()].map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 svg+=`<path d="${outline}Z" fill="none" stroke="#275b57" stroke-width="1.2"/>`;
 svg+=`<rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="5" fill="#f2f8f6"/>`;
 const ticks=[0,axisMax/2,axisMax];
 for(const tick of ticks){
  svg+=line(x(tick),top,x(tick),bottom,'#d6e6e0');
  svg+=plotMath(tickTex(tick,1),x(tick),bottom+12,22,18,'bar-math');
 }
 svg+=line(x(1),top,x(1),bottom,'#819d96','3 3');
 const profile=ratios.map((ratio,k)=>`${k?'H':'M'}${x(ratio)}${k?'':' '+top}V${top+(k+1)*dy}`).join('');
 svg+=`<path d="${profile}H${left}V${top}Z" fill="#b5d8ff"/><path d="${profile}" fill="none" stroke="#004ac7" stroke-width="2.2"/>`;
 svg+=plotMath(String.raw`J/J_{\text{prům}}`,(left+right)/2,top-14,92,22,'bar-math');
 svg+=plotMath(String.raw`${valueTex(p.depth,2)}\,\mathrm{mm}`,mid,bottom+12,92,18,'bar-math');
 plot.setAttribute('viewBox',`0 0 ${viewWidth} ${viewHeight}`);
 plot.innerHTML=svg;
 const values={
  density:String.raw`${valueTex(densities[maxLayer]/1e6,3)}\,\mathrm{A/mm^2}`,
  depth:String.raw`${valueTex((maxLayer+.5)*b.dz*1000,1)}\,\mathrm{mm}`,
  frequency:String.raw`${valueTex(f2,1)}\,\mathrm{Hz}`,
  resistance:String.raw`${valueTex(b.R*1e6,1)}\,\mu\Omega`,
  reactance:String.raw`${valueTex(b.Z[1]*1e6,1)}\,\mu\Omega`,
  ratio:String.raw`${valueTex(b.R/b.Rdc,2)}\times`
 };
 for(const node of barGuideValues){
  const tex=values[node.dataset.barValue];
  if(node.dataset.tex===tex)continue;
  node.dataset.tex=tex;
  if(!guideTemplate)katex.render(tex,node,{throwOnError:true});
 }
}
let schemaMode='base';
document.querySelectorAll('[data-schema]').forEach(button=>button.onclick=()=>{
 schemaMode=button.dataset.schema;
 document.querySelectorAll('[data-schema]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 schema();
});
function schema(){
 baseSchema();
 $('schema').closest('.schema-pane').querySelector('h2').textContent=schemaMode==='space'?'Rozšířený obvod · prostorové harmonické':schemaMode==='time'?'T článek · časová harmonická':'T článek · základní harmonická';
 const emphasize=t=>t.replace(/\\mu/g,String.raw`{\textcolor{#b45c16}{\boldsymbol{\mu}}}`).replace(/\\nu/g,String.raw`{\textcolor{#0039a6}{\boldsymbol{\nu}}}`);
 const math=t=>katex.renderToString(emphasize(t),{throwOnError:true});
 $('schema').closest('.schema-pane').dataset.mode=schemaMode;
 if(schemaMode==='base'){
  return;
 }
 if(schemaMode==='time'){
  const labels=[String.raw`R_1`,String.raw`\mu X_{1\sigma}`,String.raw`X'_{2\sigma,\mu}`,String.raw`R'_{2,\mu}/s_\mu`,String.raw`\mu X_m`,String.raw`R_{\rm Fe}`,String.raw`\frac{U_1}{\mu\sqrt3}`];
  $('schema').querySelectorAll('foreignObject div').forEach((el,i)=>{el.innerHTML=math(labels[i]);});
 }else{
  let svg='';
  const wire=d=>svg+=`<path d="${d}" fill="none" stroke="#182132" stroke-width="1.8"/>`;
  const resistor=(x,y,w=36)=>svg+=`<rect x="${x}" y="${y-9}" width="${w}" height="18" fill="white" stroke="#182132" stroke-width="1.8"/>`;
  const coil=(x,y)=>wire(`M${x} ${y} `+'a7 9 0 0 1 14 0 '.repeat(4));
  const label=(x,y,t)=>svg+=plotMath(emphasize(t),x,y,130,38,'schema-math');
  wire('M20 135H40 M76 135H90 M146 135H160 M500 135H508 M541 135H553V255H20');
  svg+='<path d="M508 135H541" fill="none" stroke="#182132" stroke-width="1.8" stroke-dasharray="2 5"/>';
  for(const y of [135,255])svg+=`<circle cx="20" cy="${y}" r="4" fill="white" stroke="#182132" stroke-width="1.8"/>`;
  resistor(40,135);coil(90,135);label(58,104,'R_1');label(118,104,String.raw`X_{1\sigma}`);label(35,205,String.raw`U_1/\sqrt3`);
  for(const [a,b,nu] of [[160,330,'1'],[330,500,String.raw`\nu`]]){
   svg+='<g style="color:#182132" class="schema-field">';
   wire(`M${a} 135V65H${a+25} M${a+61} 65H${a+89} M${a+145} 65H${b}V135 M${a} 135H${a+57} M${a+113} 135H${b}`);
   resistor(a+25,65);coil(a+89,65);coil(a+57,135);
   label(a+43,30,String.raw`R'_{2,${nu}}/s_{${nu}}`);label(a+117,30,String.raw`X'_{2\sigma,${nu}}`);label(a+85,104,String.raw`X_{m,${nu}}`);
   if(nu==='1'){wire(`M${a} 135V205H${a+64} M${a+106} 205H${b}V135`);resistor(a+64,205,42);label(a+85,227,String.raw`R_{\rm Fe}`);}
   svg+='</g>';
  }
  for(const [x,y] of [[160,135],[330,65],[330,135],[500,135]])svg+=`<circle cx="${x}" cy="${y}" r="3" fill="#182132"/>`;
  $('schema').setAttribute('viewBox','0 0 575 280');$('schema').innerHTML=svg;
 }
 const formulas=schemaMode==='time'
  ?[String.raw`U_\mu=U_1/\mu,\quad n_{s\mu}=\pm\mu n_s`,String.raw`s_\mu=1-n/n_{s\mu},\quad f_{2\mu}=|s_\mu|\mu f_1`]
  :[String.raw`n_{s\nu}=\pm n_s/\nu,\quad s_\nu=1-n/n_{s\nu}`,String.raw`q_\nu=|k_{w\nu}/k_{w1}|,\quad X_{m\nu}=q_\nu^2X_m/\nu^2`];
 $('schemaInfo').innerHTML=formulas.map(t=>'<div>'+math(t)+'</div>').join('')+'<div class="schema-caption">'+(schemaMode==='time'?'Samostatný obvod pro každý řád. R₂′ a X₂σ′ se přepočítají při f₂μ.':'Společný stator; další blok pro každý započtený řád. R₂ν′ a X₂σν′ obsahují qν². Vyšší řády bez ztrát v železe.')+'</div>';
}
function baseSchema(){
 // Resistor rectangle and four-arc coil geometry copied from the approved
 // transformator/nahradni_schema.html renderer; only connections/labels differ.
 let s='';const path=(d,color='#182132')=>s+='<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,color='#182132')=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="white" stroke="'+color+'" stroke-width="1.8"/>';
 const coil=(x,y,vertical=false,color='#182132')=>path('M'+x+' '+y+' '+(vertical?'a8 7 0 0 0 0 14 ':'a7 9 0 0 1 14 0 ').repeat(4),color);
 const label=(x,y,tex)=>{s+=`<foreignObject x="${x-65}" y="${y-20}" width="130" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="text-align:center;font-size:18px">${katex.renderToString(tex,{throwOnError:true})}</div></foreignObject>`;};
 path('M35 80H70 M112 80H145 M201 80H275 M275 80H330 M386 80H425 M467 80H510V230H35');
 rect(70,71,42,18);coil(145,80);coil(330,80);rect(425,71,42,18);
 label(91,49,'R_1');label(173,49,String.raw`X_{1\sigma}`);label(358,49,String.raw`X'_{2\sigma}`);label(446,49,String.raw`R'_2/s`);
 path('M275 80V105H240V125 M240 181V205H310V180 M310 130V105H275 M275 205V230');coil(240,125,true);rect(301,130,18,50);label(196,157,'X_m');label(354,157,String.raw`R_{\rm Fe}`);
 for(const y of [80,230])s+=`<circle cx="275" cy="${y}" r="3" fill="#182132"/>`;
 for(const y of [80,230])s+=`<circle cx="35" cy="${y}" r="3.5" fill="white" stroke="#182132"/>`;label(53,157,String.raw`U_1/\sqrt3`);
 $('schema').setAttribute('viewBox','0 15 535 240');$('schema').innerHTML=s;
 $('schemaInfo').textContent='R₁ = '+(p.statorResistance?'0,35':'0')+' Ω · Lₘ = 81 mH · RFe = 370 Ω. '+(p.rotor==='cage'?'Rozptyl statoru závisí na proudu, impedance klece na skluzu.':'L₁σ = 3,2 mH.')+(p.includedSpaceOrders.length?' Prostorové harmonické přidávají modální obvody.':'')+(p.includedTimeOrders.length?' Časové obvody: '+p.includedTimeOrders.map(h=>h+'f₁').join(', ')+'.':'');

}
function update(){read();document.querySelectorAll('.cage').forEach(e=>e.hidden=p.rotor!=='cage');document.querySelectorAll('.wound').forEach(e=>e.hidden=p.rotor!=='wound');
 barGuideResults.hidden=p.rotor!=='cage';
 window.dispatchEvent(new Event('am-torque-rotor-change'));
 for(const [k,unit,dec] of [['voltage',String.raw`\mathrm{V}`,0],['rext',String.raw`\Omega`,2],['width',String.raw`\mathrm{mm}`,2],['depth',String.raw`\mathrm{mm}`,2]]){
  katex.render(String.raw`${valueTex(p[k],dec)}\,${unit}`,$(k+'Out'),{throwOnError:true});
 }
 katex.render(valueTex(p.rscale,2),$('rscaleOut'),{throwOnError:true});
 spaceOrders=p.spaceOrders;
 viewKind=p.timeOrders.length?'time':spaceOrders.length?'space':'base';
 $('harmonicAction').hidden=viewKind==='base';
 for(const kind of ['time','space']){
  const gain=$(kind+'Gain'),inactive=!p[kind+'Orders'].length;
  gain.closest('.time-gain').hidden=false;
  gain.disabled=$(kind+'SumGain').disabled=inactive;
 }
 range=Math.max(1,...p.timeOrders.map(h=>h+2));
 slipMin=-range;
 const overviewMax=spaceOrders.some(order=>!M.slotOrders.includes(order))?1.4:spaceOrders.length?1.2:1;
 slipMax=Math.max(range,overviewMax);
 const cursor=$('speed');
 cursor.min=slipMin;cursor.max=slipMax;cursor.step=.005;
 p.speed=1500*(1-+cursor.value);
 $('axisNote').textContent=p.timeOrders.length?'Rozsah skluzu zahrnuje vybrané časové harmonické.'
  :`Skluz ${fmt(slipMin,0)} až ${Number(slipMax.toFixed(2)).toLocaleString('cs-CZ')} · moment −${fundamentalBottom} % až +${fundamentalTop} %.`;
 const natural={...p,voltage:400,rscale:1,rext:0,timeOrders:[],spaceOrders:[],includedTimeOrders:[],includedSpaceOrders:[]};normalizer=Math.max(...M.curve(natural).map(v=>v.total));
 data=M.slipCurve(p,1000,range,[slipMin,slipMax]);baseline=M.slipCurve(natural,1000,range,[slipMin,slipMax]);
 const runup=M.curve(p,600);
 startPoint=runup[0];
 const peak=runup.reduce((a,b)=>b.total>a.total?b:a);
 breakdownPoint=peak.n>0&&peak.n<1500?peak:null;
 schema();graph();
}
for(const k of controlKeys){const el=$(k);el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{if(k==='shape'){if(el.value==='siemens'){$('width').value=5.63;$('depth').value=26.22;}else{$('width').value=8;$('depth').value=30;}}if(k==='speed'){p.speed=1500*(1-+el.value);graph();return;}if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;update();});}});}
for(const k of ['reference'])$(k).addEventListener('change',()=>{fit=true;graph();});
for(const id of ['timeGain','spaceGain'])$(id).addEventListener('input',graph);
for(const kind of ['time','space'])$(kind+'SumGain').onclick=()=>{
 const button=$(kind+'SumGain');
 button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
 graph();
};
document.querySelectorAll('.time-pick,.space-pick').forEach(e=>e.addEventListener('change',()=>{fit=true;update();}));
document.querySelectorAll('.harm-include').forEach(button=>button.addEventListener('click',()=>{
 button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
 update();
}));
$('fit').onclick=()=>{manualScale=true;fit=true;graph();};
$('reset').onclick=()=>{
 for(const kind of ['time','space'])$(kind+'SumGain').setAttribute('aria-pressed','false');
 manualScale=false;
 document.querySelectorAll('.time-pick,.space-pick').forEach(e=>e.checked=false);
 $('timeGain').value=2;$('spaceGain').value=1;
 $('speed').min=-1;$('speed').max=1;
 for(const k of controlKeys){
  const el=$(k),v=k==='rotor'?'wound':M.defaults[k];
  if(el.type==='checkbox')el.checked=v;
  else el.value=k==='speed'?1-v/1500:v;
 }
 fit=true;update();
};
document.querySelectorAll('[data-tex]').forEach(el=>katex.render(el.dataset.tex,el,{throwOnError:true}));
window.addEventListener('resize',graph);new ResizeObserver(graph).observe($('torquePlot'));update();window.amTorqueState=()=>({parameters:{...p},limit,negativeLimit,range,slipMin,slipMax,normalizer,data,baseline,displayMoment:shownMoment(M.point(p,p.speed)),point:M.point(p,p.speed)});
})();
