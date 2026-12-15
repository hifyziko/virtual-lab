'use strict';
(()=>{
 const M=MotorBench,$=id=>document.getElementById(id),nf=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('cs-CZ',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
 const svgNS='http://www.w3.org/2000/svg',C={u:'#265ab0',i:'#b64b2e',p:'#007865',ind:'#7753aa',grey:'#647780',fit:'#5d4c86'};
 const mem={no:0,short:0,stator:0,rotor:0},log={no:[],short:[],stator:[],rotor:[]},hist={no:[],short:[],stator:[],rotor:[]},pages={no:0,short:0,stator:0,rotor:0};
 const completed=new Set();
 const names={no:'Naprázdno',short:'Nakrátko',ratio:'Převod'};
 let mode='no',side='stator',powered=false,hold=null,block=false,view='station',ledger='readings',cut=false,timer=null,model,modelVisible=true,message='',opts=[],labCurves=false;
 const sound=measurementAudio($('measurementSound'),'motor');
 const motion=M.rotorMotion();
 // One teaching clock for acceleration, meter readings, shaft angle and sound.
 let starting=false,startCurrent=null,supply=0;
 const advance=now=>motion.step(now,starting?1/3:1);
 function startReading(live){
  const visible=startCurrent!==null&&powered&&mode==='no';
  $('wireHint').classList.toggle('running',visible);
  if(!visible)return;
  $('status').textContent=starting?'Rozběh':'Zdroj připojen';
  $('wireHint').textContent='Při sepnutí '+nf(startCurrent,2)+' A → nyní '+nf(live.i,2)+' A';
 }
 let animation=0,lastShaft='',lastShaftPaint=0;
 function showShaft({rpm,turn,live},show){
  model?.rotate(turn);
  const readout=$('shaftSpeed'),rounded=Math.round(rpm);
  readout.hidden=!show;
  const i=live.i.toFixed(2),label='n='+rounded+'\\,\\mathrm{min}^{-1}\\quad I_1='+i.replace('.','{,}')+'\\,\\mathrm A';
  if(!show||lastShaft===label)return;
  lastShaft=label;
  if(window.katex)katex.render(label,readout);
  else readout.textContent=rounded+' min⁻¹ · '+nf(live.i,2)+' A';
 }
 function animate(now){
  animation=0;
  const state=advance(now);
  model?.rotate(state.turn);
  if(now-lastShaftPaint>=90||!motion.moving()){
   showShaft(state,powered||state.rpm>0);
   if(powered){
    const nominal=value();
    showMeters(state.live);updateSave(nominal,state.live);
   }
   lastShaftPaint=now;
  }
  const {rpm}=state;
  sound.set({powered,voltage:powered?nval()/M.un:0,rpm});
  if(motion.moving())animation=requestAnimationFrame(animate);
 }
 function updateMotion(){
  // Advance with the old target before applying a change in supply or lock.
  const free=mode==='no'&&!block,now=performance.now(),voltage=powered?nval():0;
  const prior=advance(now);
  const switchedOn=free&&voltage>0&&supply===0;
  if(supply!==voltage||!free){
   startCurrent=null;
   starting=free&&voltage>0&&value().allowed&&prior.rpm<.99*value().n;
  }
  supply=voltage;
  motion.setSupply(voltage,free);
  const state=advance(now);
  if(switchedOn)startCurrent=state.live.i;
  showShaft(state,free&&(powered||state.rpm>0));
  sound.set({powered,voltage:voltage/M.un,rpm:state.rpm});
  if(!motion.moving()&&animation){cancelAnimationFrame(animation);animation=0;}
  if(!animation&&motion.moving())animation=requestAnimationFrame(animate);
  return state.live;
 }
 const key=()=>mode==='ratio'?side:mode;
 const hostWidth=()=>{try{return parent.innerWidth||innerWidth}catch{return innerWidth}};
 const narrow=()=>{$('lab').toggleAttribute('data-motor-narrow',hostWidth()<851)};
 const refreshForResize=()=>{narrow();if(view==='graphs')requestAnimationFrame(paintPlots)};
 window.addEventListener('resize',refreshForResize);narrow();
 try{model=mountMotor($('modelCanvas'))}catch(err){$('modelCanvas').hidden=true;$('motorFallback').hidden=false;for(const id of ['cut','homeView','closer','farther'])$(id).hidden=true}
 const nval=()=>mem[key()];
 const value=()=>mode==='no'?M.noLoad(nval()):mode==='short'?M.locked(nval()):M.ratio(side,nval());
 const shown=()=>powered?value():hold;
 const reading=()=>shown()??(view==='graphs'&&nval()>0&&(log[key()].some(v=>v.demo)||$('method').value==='auto'&&mode==='no')?value():null);
 function math(el){for(const e of el.querySelectorAll('[data-tex]'))if(window.katex&&!e.firstChild)katex.render(e.dataset.tex,e,{throwOnError:false})}
 function stop(keep=false){clearTimeout(timer);timer=null;if(keep&&powered&&mode==='short')hold=value();powered=false}
 function change(next,nextSide=side){
  if(next===mode&&nextSide===side)return;
  stop();hold=null;message='';if((next==='no')!==(mode==='no'))block=false;
  mode=next;side=nextSide;ledger='readings';setRange();draw();
 }
 function memo(k){hist[k].push(log[k].map(p=>({...p})));}
 function record(entry){
  const v=entry||reading();if(!v?.allowed||v.u<=0)return;
  const k=key(),a=log[k],old=a.findIndex(p=>Math.abs((p.setVoltage??p.u)-(v.setVoltage??v.u))<1e-8);memo(k);if(old>=0)a.splice(old,1);
  a.push({...v});a.sort((a,b)=>a.u-b.u);draw();
 }
 function sample(){
  stop();hold=null;
  const pairs=[['no',[520,470,430,400,350,295,250,215]],['short',[15,30,45,60,75,90,Math.min(110,M.lockMax),M.lockMax]],['stator',[80,145,215,295,365,400,445,490]],['rotor',[35,65,95,125,155,185,215,245,275,305]]];
  const removing=pairs.some(([k])=>log[k].some(v=>v.demo));
  for(const [k,ar] of pairs){
   memo(k);
   if(removing){log[k]=log[k].filter(x=>!x.demo);continue;}
   const us=[...new Set(ar.filter(u=>u<=M.lockMax||k!=='short'))];const series=us.map(u=>k==='no'?M.noLoad(u):k==='short'?M.locked(u):M.ratio(k,u)).filter(m=>m.allowed);
   for(const v of series)if(!log[k].some(x=>Math.abs(x.u-v.u)<1e-8))log[k].push({...v,demo:true});
   log[k].sort((a,b)=>a.u-b.u);
  }
  if(!removing){for(const [k,v] of [['no',400],['short',Math.round(M.lockMax*2/3)],['stator',400],['rotor',220]])if(!mem[k])mem[k]=v;setRange();}
  draw();
 }
 function setRange(){const bounds=mode==='no'?[0,520]:mode==='short'?[0,M.lockMax]:side==='stator'?[0,520]:[0,320];for(const k of ['voltage','graphVoltage'])Object.assign($(k),{min:bounds[0],max:bounds[1],step:1,value:mem[key()]});}
 function voltage(v){mem[key()]=+v;setRange();draw();}
 function rated(){voltage(mode==='no'?M.un:mode==='short'?Math.round(M.lockMax*2/3):side==='stator'?M.un:220)}
 function show(v){view=v;document.querySelector('main').classList.toggle('practice',v==='station');$('station').hidden=v!=='station';$('bench').hidden=v!=='graphs';$('connectTab').setAttribute('aria-pressed',v==='station');$('acGraphs').setAttribute('aria-pressed',v==='graphs');draw();if(view==='graphs')requestAnimationFrame(paintPlots);}
 const board=mountMotorBoard($('board'),()=>{message='';draw()});
  function wiring(){
  const short=mode!=='ratio',rotor=mode==='ratio'&&side==='rotor';
  const blue=C.u,rust=C.i,active=powered?'#087768':'#738892';
  const ports=(x,clr,labels)=>labels.map((v,i)=>{const y=53+i*33;return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="white" stroke="'+clr+'" stroke-width="2"/><text x="'+(x+(x<225?9:-9))+'" y="'+(y+5)+'" text-anchor="'+(x<225?'start':'end')+'" fill="'+clr+'">'+v+'</text>'}).join('');
  const left=rotor?'V₁':'3~',right=short?'':rotor?'3~':'V₂',rightCaption=short?'Rotor zkratován':rotor?'Regulovaný zdroj':'Rotor otevřený';
  const lead=(from,to,n)=>'<path d="M'+from+' 53H'+to+' M'+from+' 86H'+to+(n===3?' M'+from+' 119H'+to:'')+'" stroke="'+active+'" fill="none" stroke-width="1.8"/>';
  const branch=(x,s,value)=>'<rect x="'+(x-22)+'" y="'+(value==='3~'?41:63)+'" width="44" height="'+(value==='3~'?90:46)+'" rx="8" fill="white" stroke="'+s+'" stroke-width="2"/><text x="'+x+'" y="92" text-anchor="middle" fill="'+s+'" font-size="21" font-weight="700">'+value+'</text>';
  const bridge='<path d="M332 53h44v66h-44 M332 86h44" fill="none" stroke="'+rust+'" stroke-width="2.3"/>';
  const meterWires=(x,x2)=>'<path d="M'+x+' 53h'+(x2-x)+'V63 M'+x+' 119h'+(x2-x)+'V109" fill="none" stroke="'+active+'" stroke-width="1.8"/>';
  return '<svg viewBox="0 0 450 163" role="img" aria-label="'+(short?'Třífázový zdroj na statoru, tři rotorové svorky spojené nakrátko.':rotor?'Zdroj na rotoru, voltmetr na otevřeném statoru.':'Zdroj na statoru, voltmetr na otevřeném rotoru.')+'"><g font-family="system-ui,sans-serif" font-size="15" font-weight="650">'+
   '<rect x="118" y="28" width="214" height="111" rx="11" fill="white" stroke="#aabfc7"/>'+
   '<text x="170" y="49" text-anchor="middle" fill="'+blue+'">STATOR</text><text x="275" y="49" text-anchor="middle" fill="'+rust+'">ROTOR</text>'+
   (rotor?meterWires(118,54):lead(77,118,3))+(short?bridge:rotor?lead(332,375,3):meterWires(332,397))+branch(54,rotor?blue:active,left)+(right?branch(397,rotor?active:rust,right):'')+
   ports(118,blue,['U','V','W'])+ports(332,rust,['K','L','M'])+
   '<line x1="166" x2="283" y1="86" y2="86" stroke="#859aa2" stroke-dasharray="4 4"/><circle cx="224" cy="86" r="20" fill="#eef5f7" stroke="#668996" stroke-width="2"/><text x="224" y="92" text-anchor="middle" fill="#315965">M</text>'+
   '<text x="73" y="149" text-anchor="middle" fill="'+blue+'">'+(rotor?'Stator otevřený':'Regulovaný zdroj')+'</text><text x="378" y="149" text-anchor="middle" fill="'+rust+'">'+rightCaption+'</text></g></svg>';
 }

 function terminalScheme(){
  const pins={},xs=[105,270,435],ink='#274e56',blue=C.u,red=C.i,copper='#ac501f';let art='';
  const text=(x,y,t,c=ink,z=19)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+z+'" font-family="system-ui,sans-serif">'+t+'</text>';
  const stroke=(d,c=ink,w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>';
  const circle=(x,y,r=5,c=ink,b='white')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="2" fill="'+b+'"/>';
  const pin=(id,x,y,c=ink)=>{pins[id]=[x,y];art+=circle(x,y,5,c);};
  const dial=(x,y,name,c)=>circle(x,y,21,c,'#f9fcfb')+text(x,y+6,name,c,18);
  for(let i=0;i<3;i++){
   const x=xs[i],j=i+1;pin('L'+j,x,35);art+=text(x,25,'L'+j);
   pin('A'+j+'1',x,73,red);pin('A'+j+'2',x,134,red);art+=stroke('M'+x+' 73v61',red)+dial(x,104,'A'+['','₁','₂','₃'][j],red);
  }
  for(const [x,i] of [[105,1],[435,2]]){
   pin('W'+i+'I',x,172,red);pin('W'+i+'O',x,244,red);const sign=i===1?1:-1;pin('W'+i+'+',x-sign*45,209,blue);pin('W'+i+'−',x+sign*45,209,blue);
   art+=stroke('M'+x+' 172v72',red)+stroke('M'+(x-45)+' 209h90',blue)+dial(x,209,'W'+(i===1?'₁':'₂'),C.p);
   art+='<g data-watt-current="'+i+'">'+stroke('M'+(x+10)+' 169v16m-4-4 4 4 4-4',red,2)+'</g>'+
    '<g data-watt-voltage="'+i+'">'+stroke('M'+(x-49*sign)+' 195h'+17*sign+'m'+(-4*sign)+' -4l'+4*sign+' 4 '+(-4*sign)+' 4',blue,2)+'</g>';
  }
  for(const [x,i] of [[190,1],[350,2]]){
   pin('V'+i+'1',x-39,292,blue);pin('V'+i+'2',x+39,292,blue);art+=stroke('M'+(x-39)+' 292h78',blue)+dial(x,292,'V',blue)+text(x,261,'U'+(i===1?'₁':'₂'),blue,17);
  }
  for(const [row,y,list] of [[0,364,['U','V','W']],[1,522,['K','L','M']]]){
   const dir=row?-1:1;
   for(let j=0;j<3;j++){
    const x=xs[j];pin(list[j],x,y,copper);art+=text(x+21,y+6,list[j],ink);
    art+=windingEdge(x,y,x,y+dir*63,copper,4);
   }
   art+=stroke('M105 '+(y+dir*63)+'H435',ink,3)+circle(270,y+dir*63,3,ink,ink);
  }
  art+=stroke('M66 438H474M66 446H474','#8ca1a6',1.8);
  art+=text(46,390,'Stator Y',ink,17)+text(47,503,'Rotor Y',ink,17);
  art+=text(270,571,mode==='ratio'?(side==='stator'?'Rotor otevřený':'Stator otevřený'):(board.ready()?'Rotor zkratován':'Rotorové svorky K, L, M'),copper,18);
  const links=board.links().map(([a,b],n)=>{const u=pins[a],v=pins[b];if(!u||!v)return '';const mid=u[1]===522&&v[1]===522?543:(u[1]+v[1])/2+(n%5-2)*5;const route='M'+u[0]+' '+u[1]+' V'+mid+' H'+v[0]+' V'+v[1];return stroke(route,'white',5.5)+stroke(route,powered?(n%2?blue:C.p):'#69858d',2.4);}).join('');
  return '<svg viewBox="0 0 540 590" role="img" aria-label="Schéma měřicí desky a dvou vinutí motoru">'+art+links+'</svg>';
 }
 function aronScheme(v){
  const values=v&&M.aron(v.u,v.i,v.cos),c=powered?C.p:C.grey;
  return `<svg viewBox="0 0 450 163" role="img" aria-label="Aronovo zapojení wattmetrů. Proudové cívky v L1 a L3, napětí U–V a W–V, společný uzel V.">
  <g fill="none" stroke="${c}" stroke-width="2"><path d="M75 41h218m-218 40h218m-218 40h218"/>
  <path d="M175 41v24h36v16m-36 40V96h36V81" stroke="${C.u}" stroke-dasharray="4 2"/>
  <path data-watt-current="1" d="M94 41h26m-5-4 5 4-5 4" stroke="${C.i}"/>
  <path data-watt-current="2" d="M94 121h26m-5-4 5 4-5 4" stroke="${C.i}"/>
  <path data-watt-voltage="1" d="M175 47v12m-4-4 4 4 4-4" stroke="${C.u}"/>
  <path data-watt-voltage="2" d="M175 115v-12m-4 4 4-4 4 4" stroke="${C.u}"/></g>
  <g font-family="system-ui,sans-serif" font-weight="650" font-size="15" text-anchor="middle" fill="#204854">
  <rect x="28" y="27" width="48" height="110" rx="8" fill="white" stroke="${c}" stroke-width="2"/><text x="52" y="87">3~</text>
  <circle cx="149" cy="41" r="13" fill="white" stroke="${c}"/><text x="149" y="46" font-size="13">W₁</text>
  <circle cx="149" cy="121" r="13" fill="white" stroke="${c}"/><text x="149" y="126" font-size="13">W₂</text>
  <circle cx="211" cy="81" r="3" fill="${C.u}"/><text x="224" y="59" font-size="12" fill="${C.u}">U–V</text>
  <text x="224" y="108" font-size="12" fill="${C.u}">W–V</text>
  <text x="147" y="19">${nf(values?.[0]??0,1)} W</text><text x="147" y="153">${nf(values?.[1]??0,1)} W</text>
  <rect x="293" y="27" width="132" height="110" rx="9" fill="white" stroke="#7999a4"/>
  <text x="352" y="48">U · stator</text><text x="352" y="86">V · stator</text><text x="352" y="125">W · stator</text></g></svg>`;
 }
 function benchReadings(v){
  const ratio=mode==='ratio',no=mode==='no',u=v?.u??0,i=v?.i??0;
  const [w1,w2]=!ratio&&v&&M.aron(u,i,v.cos)||[0,0];
  const voltage=value=>({value,scale:mode==='short'?160:600,unit:'V'});
  const current=value=>({value,scale:20,unit:'A'});
  const watt=(value,scale,signed=false)=>({value,scale,unit:'W',signed});
  return {'U₁':voltage(u),'A₁':current(i),'A₂':current(ratio?0:i),'A₃':current(ratio?0:i),
   'U₂':voltage(ratio?v?.ind??0:u),
   'W₁':watt(w1,no?4000:1000,true),'W₂':watt(w2,no?7000:2000)};
 }
 function meters(v,readings){
  const p=v?.p??0;
  const tex=(value,plain)=>window.katex?katex.renderToString(value,{output:'html'}):plain;
  const number=(x,d)=>nf(x,d).replace(',','{,}').replace(/\s/g,'\\,');
  const total=measurementPanel.totals(tex('P=W_1+W_2','P = W₁ + W₂'),tex(number(p,1)+'\\,\\mathrm W',nf(p,1)+' W'),
   '<span>'+tex('n='+number(v?.n??0,0)+'\\,\\mathrm{min}^{-1}','n = '+nf(v?.n??0,0)+' min⁻¹')+'</span>');
  $('protocol').classList.toggle('ratioPanel',mode==='ratio');
  $('ratioLive').hidden=mode!=='ratio';
  if(mode==='ratio'){
   const stator=side==='stator';
   const fed=[['U₁',stator?'U₁':'U₂'],['U₂',stator?'Uᵢ₂':'Uᵢ₁'],['A₁','A₁']];
   const gauges=compact=>fed.map(([id,label])=>measurementDial(label,readings[id],{compact})).join('');
   const result=M.evaluate(log.stator,log.rotor);
   $('ratioLive').innerHTML=tex('k=\\dfrac{U_{\\mathrm{i}1}}{U_{\\mathrm{i}2}}='+(result?number(result.k,3):'\\text{—}'),'k = '+(result?nf(result.k,3):'—'));
   $('acFaces').innerHTML=fed.map(([id,label])=>{
    const {value,scale,unit}=readings[id];
    return measurementPanel.large(label,value,scale,unit,nf(value,unit==='A'?2:1)+' '+unit);
   }).join('');
   $('meters').innerHTML=gauges(true);return;
  }
  $('acFaces').innerHTML=Object.entries(readings).map(([id,r])=>measurementPanel.dial(id,r,tex(number(r.value,r.unit==='A'?2:1)+'\\,\\mathrm{'+r.unit+'}',nf(r.value,r.unit==='A'?2:1)+' '+r.unit))).join('')+total;
  const no=mode==='no';
  $('meters').innerHTML=measurementDial(no?'U₁':'Uₖ',readings['U₁'],{compact:true})+measurementDial(no?'I₀':'Iₖ',readings['A₁'],{compact:true})+measurementDial(no?'P₀':'Pₖ',{value:p,scale:no?6000:1600,unit:'W'},{compact:true});
 }
 function showMeters(v){
  const readings=benchReadings(v);
  model?.readings(readings);
  meters(v,readings);
  if(mode!=='ratio'&&$('schemaMode').value==='aron')$('diagram').innerHTML=aronScheme(v);
 }
 function updateSave(v,live){
  const changing=mode==='no'&&powered&&v?.allowed&&(Math.abs(v.n-live.n)>.05||Math.abs(v.i-live.i)>.001||Math.abs(v.p-live.p)>.05);
  if(!changing)starting=false;
  startReading(live);
  $('save').disabled=!v?.allowed||v.u<=0||changing;
  $('record').disabled=$('save').disabled;
 }
  const svg=(tag,a,txt)=>{const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;return n};
 function chart(div,o){
  const node=div.querySelector('svg'),w=Math.max(138,node.clientWidth),h=Math.max(82,node.clientHeight);
  node.setAttribute('viewBox','0 0 '+w+' '+h);node.setAttribute('aria-label',o.label);node.replaceChildren();
  const sceneScale=parseFloat(getComputedStyle($('lab')).getPropertyValue('--module-scene-scale'))||1;
  const px=(hostWidth()>=851&&window!==parent)?1/Math.max(.45,Math.min(1,sceneScale)):1;
  const x0=39*px,y0=22*px,x1=w-15*px,y1=h-30*px,tx=x=>x0+(x1-x0)*x/o.x,ty=y=>y1-(y1-y0)*y/o.y;
  const ln=(x,y,x2,y2,stroke,width=1,dash='')=>node.append(svg('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash}));
  const txt=(x,y,label,anchor='middle',fill='#3a5562',size=11)=>node.append(svg('text',{x,y,fill,'font-size':size*px,'text-anchor':anchor,'font-family':'system-ui,sans-serif'},label));
  for(let n=0;n<=4;n++){
    const x=o.x*n/4,y=o.y*n/4;ln(tx(x),y0,tx(x),y1,'#e1e9ed');ln(x0,ty(y),x1,ty(y),'#e1e9ed');
    txt(tx(x),y1+13*px,nf(x,o.x<=24?1:0));txt(x0-5*px,ty(y)+4*px,nf(y,o.y<=24?1:0),'end');
  }
  ln(x0,y0,x0,y1,'#78929d');ln(x0,y1,x1,y1,'#78929d');txt(2,10*px,o.yLabel,'start');txt(x1,y1+26*px,o.xLabel,'end');
  if(o.ref&&o.ref<=o.x){ln(tx(o.ref),y0,tx(o.ref),y1,'#778a94',1,'4 4');txt(tx(o.ref)-3*px,y0+10*px,'Uₙ','end')}
  for(const series of o.series){
    const repr=series.points.filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=o.x&&y<=o.y);
    if(repr.length>1)node.append(svg('polyline',{points:repr.map(([x,y])=>tx(x)+','+ty(y)).join(' '),fill:'none',stroke:series.color,'stroke-width':series.fit||series.lowVoltage?2.45:1.9,'stroke-linecap':'round','stroke-linejoin':'round','data-lab-fit':series.fit?'true':'false','stroke-dasharray':series.dash||'',...(series.lowVoltage?{'data-low-voltage':'true','aria-label':series.label}:{})}));
    if(!series.dash&&!series.fit)for(const [x,y] of repr)node.append(svg('circle',{cx:tx(x),cy:ty(y),r:3,fill:series.color,stroke:'white','stroke-width':.8}));
  }
  if(o.focus){const [x,y]=o.focus;if(x>=0&&x<=o.x&&y>=0&&y<=o.y){ln(tx(x),ty(y),tx(x),y1,C.grey,1,'4 3');node.append(svg('circle',{cx:tx(x),cy:ty(y),r:5,fill:'white',stroke:C.fit,'stroke-width':2}));}}
  if(o.live){const [x,y]=o.live;if(x>=0&&x<=o.x&&y>=0&&y<=o.y)node.append(svg('circle',{cx:tx(x),cy:ty(y),r:4.7,fill:'white',stroke:C.p,'stroke-width':2}));}
 }

 const labRows=Object.fromEntries([...$('lesson-guide-content').content.querySelectorAll('table[data-lab-series]')].map(t=>[t.dataset.labSeries,[...t.tBodies[0].rows].map(r=>[...r.cells].map(c=>Number(c.textContent.replace(',','.'))))]));
 const refPlots=(()=>{
  function fit(k,x,y,d,color,label,swap=false){
   let points=M.labFit(labRows[k].map(p=>[p[x],p[y]]),d);
   if(swap)points=points.map(([a,b])=>[b,a]);
   return {points,color,label,fit:true};
  }
  const lowVoltage={points:M.lowVoltageSweep(),color:C.i,label:'Simulace při nízkém napětí',dash:'5 4',lowVoltage:true};
  const noA={x:10,y:440,xLabel:'I₀ [A]',yLabel:'U₁ [V]',label:'Naprázdno · napětí a proud',series:[fit('no',0,1,6,C.u,'U₁',true),lowVoltage]};
  const noB={x:440,y:1200,xLabel:'U₁ [V]',yLabel:'P₀ [W]',label:'Příkon naprázdno',series:[fit('no',0,2,5,C.p,'P₀')]};
  const shortA={x:140,y:18,xLabel:'Uₖ [V]',yLabel:'Iₖ [A]',label:'Proud nakrátko',series:[fit('short',0,1,2,C.i,'Iₖ')]};
  const shortB={x:140,y:2600,xLabel:'Uₖ [V]',yLabel:'Pₖ [W]',label:'Příkon nakrátko',series:[fit('short',0,2,2,C.p,'Pₖ')]};
  const ratio=['stator','rotor'].map((k,i)=>({x:20,y:400,xLabel:i?'I₂ [A]':'I₁ [A]',yLabel:'U [V]',label:i?'Napájený rotor':'Napájený stator',series:[fit(k,1,0,4,C.u,i?'U₂':'U₁'),fit(k,1,2,4,C.ind,i?'Uᵢ₁':'Uᵢ₂')]}));
  return {no:[noA,noB],short:[shortA,shortB],ratio};
 })();
 function plots(v){
  const series=(data,x,y,color,label)=>({color,label,points:data.map(p=>[p[x],p[y]])}),dose=log[key()];
  let a,b,note='';
  if(mode==='ratio'){
   const r=M.evaluate(log.stator,log.rotor),sr=r?.s||log.stator.find(p=>Math.abs(p.u-M.un)<1e-8);
   [a,b]=['stator','rotor'].map((k,index)=>{
    const x=12,y=600,list=log[k],pt=r?.[index?'r':'s'];
    const z=[series(list,'i','u',C.u,index?'U₂':'U₁'),series(list,'i','ind',C.ind,index?'Uᵢ₁':'Uᵢ₂')];
    if(sr){const s=sr.ind/sr.i,m=Math.min(x,y/s);z.push({dash:'4 4',color:C.fit,label:'Stejná X₁₂',points:[[0,0],[m,m*s]]});}
    return {x,y,xLabel:index?'I₂ [A]':'I₁ [A]',yLabel:'U [V]',label:index?'Napájený rotor':'Napájený stator',series:z,focus:pt?[pt.i,pt.ind]:null,live:v&&side===k?[v.i,v.ind]:null};
   });
   note=r?'Převod k = '+nf(r.k,3)+' · Součinitel rozptylu σ = '+nf(r.sigma,3):sr?'Doplň body s napájeným rotorem, aby měly průsečík se stejnou směrnicí.':'Zapiš napětí na otevřeném rotoru při 400 V na statoru.';
  }else if(mode==='no'){
   const f=M.intercept(dose),sq=ledger==='parts',x=sq?280:560,xx=p=>sq?p.u*p.u/1000:p.u;
   const by=(f,color,label)=>({color,label,points:dose.map(p=>[xx(p),f(p)])});
   const z=[by(p=>p.p,C.p,'P₀'),by(p=>p.p-p.cu,C.ind,'P₀ − 3R₁I₀²'),by(p=>p.cu,C.i,'3R₁I₀²')];
   if(f){const top=sq?280:560;z.push({color:C.fit,label:'Extrapolace',dash:'5 4',points:Array.from({length:31},(_,i)=>{const u=i*top/30;return [u,f.b+(sq?1000*u:u*u)*f.m]})});}
   a={x:12,y:560,xLabel:'I₀ [A]',yLabel:'U₁ [V]',label:'Charakteristika naprázdno',series:[series(dose,'i','u',C.u,'U₁')],live:v?.allowed?[v.i,v.u]:null};
   b={x,y:600,xLabel:sq?'U₁² [10³ V²]':'U₁ [V]',yLabel:'P [W]',label:'Ztráty naprázdno',series:z,focus:f&&sq?[0,f.b]:null,live:v?.allowed?[xx(v),v.p]:null};
   note=f?'Mechanické ztráty z extrapolace: '+nf(f.b,1)+' W':!v?'Body ukládej po ustálení otáček.':v.allowed?'Skluz '+nf(v.slip*100,2)+' %':'Mimo rozsah ustálených odečtů';
  }else{
   const x=Math.ceil(M.lockMax/20)*20;
   a={x,y:16,xLabel:'Uₖ [V]',yLabel:'Iₖ [A]',label:'Charakteristika nakrátko',series:[series(dose,'u','i',C.i,'Iₖ')],live:v?[v.u,v.i]:null};
   b={x,y:1700,xLabel:'Uₖ [V]',yLabel:'P [W]',label:'Ztráty nakrátko',series:[series(dose,'u','p',C.p,'Pₖ'),series(dose,'u','cu',C.i,'Joulovy'),series(dose,'u','add',C.ind,'Přídavné')],live:v?[v.u,v.p]:null};
   note=v?'Účiník '+nf(v.cos,3)+' · rotor stojí':'Virtuální proudový limit 15 A; odečet zůstane po vypnutí.';
  }
  if(labCurves){
   [a,b]=refPlots[mode];
   note='ZČU · proložení jen v měřeném rozsahu'+(mode==='ratio'?' · převod neurčen':'');
  }
  const source=labCurves?'ZČU · ':'';
  opts=[a,b];$('chartTitle').textContent=source+a.label;$('chartSecond').textContent=source+b.label;$('result').textContent=note;
  if(view==='graphs')paintPlots();
 }
 function paintPlots(){
  if(view!=='graphs'||!opts.length)return;
  for(const [i,id] of ['chartA','chartB'].entries()){
   const d=$(id),o=opts[i];d.previousElementSibling.querySelector('.motor-plot-legend').innerHTML=o.series.map(s=>'<span><b style="color:'+s.color+'">'+(s.dash?'┄':s.fit?'━':'●')+'</b>'+s.label+'</span>').join('');chart(d,o);
  }
 }
 let lastSize='';new ResizeObserver(entries=>{const r=entries[0].contentRect,q=r.width+'×'+r.height;if(q!==lastSize){lastSize=q;requestAnimationFrame(paintPlots)}}).observe($('charts'));
 function table(){
  const r=log[key()],ratio=mode==='ratio',n=mode==='no',loss=ledger==='parts',phase=ledger==='phases';
  let heads,vec;
  if(ratio){heads=side==='stator'?['U₁ [V]','I₁ [A]','Uᵢ₂ [V]']:['U₂ [V]','I₂ [A]','Uᵢ₁ [V]'];vec=p=>[p.u,p.i,p.ind]}
  else if(loss){heads=['U [V]','P [W]','Joulovy [W]',n?'Železo [W]':'Přídavné [W]',n?'Mechanické [W]':'n [min⁻¹]'];vec=p=>[p.u,p.p,p.cu,n?p.iron:p.add,n?p.mech:p.n]}
  else if(phase){heads=['U₁ [V]','U₂ [V]','A₁ [A]','A₂ [A]','A₃ [A]','W₁ [W]','W₂ [W]'];vec=p=>[...(p.volts??[p.u,p.u]),...(p.amps??[p.i,p.i,p.i]),...(p.watt??M.aron(p.u,p.i,p.cos))]}
  else {heads=n?['U₁ [V]','I₀ [A]','P₀ [W]','cos φ [–]','n [min⁻¹]']:['Uₖ [V]','Iₖ [A]','Pₖ [W]','cos φ [–]','n [min⁻¹]'];vec=p=>[p.u,p.i,p.p,p.cos,p.n]}
  const digs=ratio?[0,2,1]:phase?[0,0,2,2,2,1,1]:loss?[0,1,1,1,1]:[0,2,1,3,0];
  $('thead').innerHTML='<tr><th>Č.</th>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'<th aria-label="Odebrat bod"></th></tr>';
  const perPage=hostWidth()>1600?12:7,k=key(),pagesTotal=Math.max(1,Math.ceil(r.length/perPage));pages[k]=Math.max(0,Math.min(pagesTotal-1,pages[k]));
  const offset=pages[k]*perPage;
  $('tbody').innerHTML=r.slice(offset,offset+perPage).map((p,i)=>{const j=offset+i;return '<tr'+(p.demo?' class="demoRow"':'')+'><td><button data-row="'+j+'" title="Nastavit tento bod">'+(j+1)+'</button></td>'+vec(p).map((q,i)=>'<td>'+nf(q,digs[i])+'</td>').join('')+'<td><button data-delete="'+j+'" aria-label="Odebrat bod '+(j+1)+'">×</button></td></tr>'}).join('');
  $('tbody').querySelectorAll('[data-delete]').forEach(e=>e.onclick=()=>{memo(k);r.splice(+e.dataset.delete,1);draw();});
  $('pageNumber').textContent=(pages[k]+1)+' / '+pagesTotal;
  $('prev').disabled=pages[k]<=0;$('next').disabled=pages[k]>=pagesTotal-1;
  $('tbody').querySelectorAll('[data-row]').forEach(e=>e.onclick=()=>voltage(r[+e.dataset.row].setVoltage??r[+e.dataset.row].u));
  $('empty').hidden=!!r.length;$('clear').disabled=!r.length;$('export').disabled=!r.length;$('undo').disabled=!hist[key()].length;
  $('count').textContent='('+r.length+')';$('reviewCount').textContent=r.length+' b.';
  $('protocolNote').textContent=(ratio?'Stator: '+log.stator.length+' · rotor: '+log.rotor.length+' bodů':r.some(p=>p.demo)?'Obsahuje ukázkové body':'Simulované odečty')+' · Y/Y, 50 Hz';
  $('export').onclick=()=>{
   const csv='\ufeff'+['Původ',...heads].join(';')+'\r\n'+r.map(p=>[p.demo?'Simulace – ukázka':p.manual?'Simulace – ruční odečet':'Simulace – automatický odečet',...vec(p).map(q=>String(Number(q.toFixed(4))).replace('.',','))].join(';')).join('\r\n');
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),e=document.createElement('a');e.href=url;e.download='asynchronni-motor-'+key()+'.csv';e.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
 }
 function draw(){
  const v=reading(),ready=()=>{
   board.set({mode,side:mode==='ratio'?side:'stator',method:$('method').value,powered});
   return board.ready();
  };
  const ok=ready();
  document.querySelectorAll('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',mode===e.dataset.mode));
  document.querySelectorAll('[data-view]').forEach(e=>{e.hidden=mode==='ratio'&&e.dataset.view!=='readings';e.setAttribute('aria-pressed',ledger===e.dataset.view)});
  for(const id of ['feed','graphFeed']){$(id).hidden=mode!=='ratio';$(id).value=side;$(id).disabled=powered;}
  $('feedState').hidden=mode==='ratio';$('method').disabled=powered;
  for(const id of ['wireAll','wireUndo','wireClear','wireHelp'])$(id).disabled=powered;
  $('wireHelp').disabled=powered||board.hasLoose();
  $('wireHint').classList.toggle('bad',!!message);$('wireHint').textContent=message||board.status();
  $('boardTitle').textContent=names[mode]+' · AC';$('rigTitle').textContent=names[mode];
  $('lock').hidden=mode==='no';$('lock').disabled=powered;$('lock').textContent=block?'Uvolnit hřídel':'Zajistit hřídel';$('lock').setAttribute('aria-pressed',block);
  $('voltage').disabled=mode==='short'&&powered;$('graphVoltage').disabled=mode==='short'&&powered;
  $('voltageValue').textContent=nf(nval(),0)+' V';$('graphSetpoint').textContent=$('voltageValue').textContent;
  $('power').textContent=powered?'Vypnout zdroj':mode==='short'?'Krátce sepnout':'Zapnout zdroj';
  $('power').disabled=!powered&&ok&&mode!=='no'&&!block;
  const d=Object.values(log).flat();$('exampleData').disabled=powered;$('exampleData').textContent=d.some(x=>x.demo)?'Odebrat ukázku':'Doplnit ukázku';
  $('status').textContent=powered?'Zdroj připojen':hold?'HOLD · Uₖ '+nf(hold.u,0)+' V':mode!=='no'&&!block?'Hřídel nezajištěna':'Zdroj odpojen';
  $('previewStatus').textContent=$('status').textContent;$('mechanical').textContent=block?'Hřídel zajištěna':powered&&mode==='no'?'Volný chod':'Hřídel volná';
  $('fallbackLock').setAttribute('visibility',block?'visible':'hidden');model?.set({block,...board.physical()});
  const live=updateMotion();
  $('schemaMode').options[1].disabled=mode==='ratio';
  if(mode==='ratio'||$('schemaMode').value!=='aron')$('diagram').innerHTML=terminalScheme();
  $('graphDiagram').innerHTML=wiring();showMeters(powered&&mode==='no'?live:v);updateSave(v,live);table();plots(v);
 }
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>change(b.dataset.mode);
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{ledger=b.dataset.view;draw()};
 for(const id of ['feed','graphFeed'])$(id).onchange=e=>{if(!powered)change('ratio',e.target.value)};
 for(const id of ['voltage','graphVoltage'])$(id).oninput=e=>voltage(e.target.value);
 for(const id of ['rated','stationRated'])$(id).onclick=rated;
 $('labCurves').onclick=()=>{
  labCurves=!labCurves;
  $('labCurves').setAttribute('aria-pressed',String(labCurves));
  $('labCurves').textContent=labCurves?'Grafy simulace':'Měření ZČU';
  plots(reading());
 };
 $('method').onchange=()=>{message='';draw()};
 $('connectTab').onclick=()=>show('station');$('acGraphs').onclick=()=>{if(!powered&&!hold&&$('method').value!=='auto'&&!completed.has(key())&&!log[key()].length){message='Nejprve zapoj obvod a zapni zdroj.';draw();return}message='';show('graphs')};$('schemaMode').onchange=draw;
 $('wireAll').onclick=board.fill;$('wireUndo').onclick=board.undo;$('wireClear').onclick=board.clear;$('wireHelp').onclick=board.next;
 $('lock').onclick=()=>{if(powered||mode==='no')return;block=!block;hold=null;message='';draw()};
 $('power').onclick=()=>{
  if(powered){stop(true);draw();return;}
  if(!board.ready()){message='Zdroj nezapnut. '+board.status();draw();return;}
  if(mode!=='no'&&!block){message='Nejprve zajisti hřídel.';draw();return;}
  if(mode==='short'&&nval()===0){message='Nastav zkušební napětí.';draw();return;}
  hold=null;message='';powered=true;completed.add(key());draw();if(mode==='short')timer=setTimeout(()=>{stop(true);draw()},2400);
 };
 function copyReadings(){
  const raw=reading();if($('save').disabled||!raw?.allowed||raw.u<=0)return;
  if($('method').value==='auto'){record();return}
  const rp=mode==='ratio',no=mode==='no',ww=rp?null:M.aron(raw.u,raw.i,raw.cos);
  const fields=rp?[[['u','Napájené vinutí',raw.u,'V',1],['i','Proud',raw.i,'A',2],['ind','Otevřené vinutí',raw.ind,'V',1]]]:[
   [['u1','U₁',raw.u,'V',1],['u2','U₂',raw.u,'V',1],...(no?[['n','Otáčky',raw.n,'min⁻¹',0]]:[])],
   [1,2,3].map((j,i)=>['i'+j,['A₁','A₂','A₃'][i],raw.i,'A',2]),
   [['w1','W₁',ww[0],'W',1],['w2','W₂',ww[1],'W',1]]
  ];
  $('copyError').textContent='';
  $('copyFields').innerHTML=fields.map((row,i)=>'<div class="readingGroup"><h3>'+(rp?'Převod':['Napětí a otáčky','Proudy','Wattmetry'][i])+'</h3>'+row.map(([k,label,v,unit,digits])=>'<label><span class="readingValue">'+label+' = '+nf(v,digits)+'</span><span class="entryWithUnit"><input class="entry" required inputmode="decimal" data-key="'+k+'" aria-label="Odečet '+label+'"> '+unit+'</span></label>').join('')+'</div>').join('');
  const dialog=$('copyForm'),form=$('copyInputs');$('copyTotals').hidden=rp;
  const read=()=>Object.fromEntries([...$('copyFields').querySelectorAll('input')].map(e=>[e.dataset.key,e.value.trim()?Number(e.value.trim().replace(/\s/g,'').replace(',','.').replace('−','-')):NaN]));
  const aggregate=(o)=>({u:(o.u1+o.u2)/2,i:(o.i1+o.i2+o.i3)/3,p:o.w1+o.w2});
  const totals=()=>{if(rp)return;const a=aggregate(read());$('copyTotals').textContent='Průměr U = '+nf(a.u,1)+' V · průměr I = '+nf(a.i,2)+' A · P = '+nf(a.p,1)+' W';};
  form.oninput=totals;
  form.onsubmit=e=>{
   e.preventDefault();const o=read();
   if(Object.entries(o).some(([k,v])=>!Number.isFinite(v)||v<0&&!/^w/.test(k))){$('copyError').textContent='Zadej číselné hodnoty ve vyznačených jednotkách.';return;}
   let v;
   if(rp){if(o.i<=0||o.ind<=0||o.u<=0){$('copyError').textContent='Odečty napětí a proudu musejí být kladné.';return;}v={...raw,...o};}
   else{
     const a=aggregate(o),cos=a.p/(Math.sqrt(3)*a.u*a.i);
     if(!Number.isFinite(cos)||cos<0||cos>1){$('copyError').textContent='Součet wattmetrů neodpovídá zadanému napětí a proudu.';return;}
     const cu=3*a.i*a.i*(M.r1+(no?0:M.k*M.k*M.r2)), n=no?o.n:0;
     if(no&&Math.abs(M.ns-n)/M.ns>.01){$('copyError').textContent='Zadané otáčky jsou mimo mez zkoušky naprázdno.';return;}
     v={...raw,...a,cu,cos,n,slip:(M.ns-n)/M.ns,watt:[o.w1,o.w2],amps:[o.i1,o.i2,o.i3],volts:[o.u1,o.u2],iron:no?a.p-cu-raw.mech:raw.iron,add:no?raw.add:a.p-cu};
   }
   dialog.close();record({...v,setVoltage:nval(),manual:true});
  };
  $('cancelCopy').onclick=()=>dialog.close();totals();dialog.showModal();
 }
 for(const id of ['save','record'])$(id).onclick=copyReadings;
 $('prev').onclick=()=>{pages[key()]--;draw()};$('next').onclick=()=>{pages[key()]++;draw()};
 $('exampleData').onclick=sample;$('clear').onclick=()=>{const k=key();memo(k);log[k]=[];draw()};$('undo').onclick=()=>{const k=key();if(hist[k].length)log[k]=hist[k].pop();draw()};
 $('cut').onclick=()=>{cut=!cut;model?.cut(cut);$('cut').setAttribute('aria-pressed',cut);$('cut').textContent=cut?'Zakrytovat':'Odkrytovat';$('caseLabel').textContent=cut?'Vinutý rotor a sběrací kroužky':'Kroužkový motor · montáž na patkách'};
 $('closer').onclick=()=>model?.zoom(.87);$('farther').onclick=()=>model?.zoom(1.15);$('homeView').onclick=()=>model?.home();
 const preview=$('modelPreview'),panel=$('modelPanel'),mount=$('station'),before=$('protocol');
 function expand(){if(preview.open)return;preview.prepend(panel);panel.hidden=false;preview.showModal();}
 $('modelToggle').onclick=expand;$('modelExpand').onclick=expand;
 preview.onclose=()=>{mount.insertBefore(panel,before);panel.hidden=!modelVisible;};
 $('inlineModelToggle').onclick=()=>{modelVisible=false;panel.hidden=true;mount.classList.remove('withModel');const b=$('modelRestore');if(b)b.hidden=false;};
 const restore=document.createElement('button');restore.id='modelRestore';restore.textContent='Zobrazit 3D';restore.hidden=true;$('boardTitle').after(restore);
 restore.onclick=()=>{modelVisible=true;panel.hidden=false;mount.classList.add('withModel');restore.hidden=true;};
 if($('fallbackGuide')){$('fallbackGuide').onclick=()=>$('motorHelp').showModal();$('helpContent').append($('lesson-guide-content').content.cloneNode(true));math($('helpContent'));$('closeHelp').onclick=()=>$('motorHelp').close()}
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(powered){stop(true);draw()}
  sound.stop();
 });
 setRange();draw();
})();
