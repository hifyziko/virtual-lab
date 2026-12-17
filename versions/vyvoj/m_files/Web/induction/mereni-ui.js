'use strict';
(()=>{
 const M=MotorBench,$=id=>document.getElementById(id),nf=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('cs-CZ',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
 const svgNS='http://www.w3.org/2000/svg',C={cos:measurementWireColors[4],u:measurementWireColors[0],i:measurementWireColors[1],p:measurementWireColors[2],ind:measurementWireColors[3],grey:'#647780',fit:'#5d4c86'};
 const mem={no:0,short:0,stator:0,rotor:0},log={no:[],short:[],stator:[],rotor:[]},hist={no:[],short:[],stator:[],rotor:[]},pages={no:0,short:0,stator:0,rotor:0};
 const completed=new Set();
 const names={no:'Naprázdno',short:'Nakrátko',ratio:'Převod'};
 let mode='no',side='stator',powered=false,hold=null,block=false,view='station',ledger='readings',cut=false,model,modelVisible=true,message='',opts=[],labCurves=false;
 const sound=measurementAudio($('measurementSound'),'motor');
 const motion=M.rotorMotion(),branch=M.descendingBranch();
 const characteristic=u=>branch[u]??M.noLoad(u);
 let lowReading=null,detail=false;
 // The same instantaneous speed drives the shaft, meter readings and sound.
 let starting=false,startCurrent=null,supply=0,lowRange=false;
 const advance=now=>motion.step(now,starting?M.startingTimeScale:powered&&supply>0&&supply<212?8:1);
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
  const i=live.i.toFixed(2),label='n\\approx '+rounded+'\\,\\mathrm{min}^{-1}\\quad I_1='+i.replace('.','{,}')+'\\,\\mathrm A';
  const rotor=live.u>0&&live.u<=120?'U^{\\prime}_{\\mathrm{i}2}='+live.inducedRotor.toFixed(2).replace('.','{,}')+'\\,\\mathrm V':'';
  if(!show||lastShaft===label+rotor)return;
  lastShaft=label+rotor;
  if(window.katex){
   readout.replaceChildren(...[label,rotor].filter(Boolean).map(tex=>{
    const item=document.createElement('span');
    katex.render(tex,item);
    return item;
   }));
  }else readout.textContent=rounded+' min⁻¹ · '+nf(live.i,2)+' A'+(rotor?' · U′ᵢ₂ '+nf(live.inducedRotor,2)+' V':'');
 }
 function updateFeedback(state){
  const rotorFeed=mode==='ratio'&&side==='rotor';
  const voltageRatio=powered?nval()/(rotorFeed?M.un/M.k:M.un):0;
  const point=mode==='no'?state.live:powered?value():null;
  const currentRatio=powered?(point?.i??0)/(rotorFeed?M.ratedI*M.k:M.ratedI):0;
  const ratio=Math.max(voltageRatio,currentRatio);
  model?.vibration(ratio);
  sound.set({powered,voltage:mode==='short'?currentRatio:voltageRatio,rpm:state.rpm,stress:measurementOverload(ratio)});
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
    if(view==='graphs'&&!labCurves&&(!lastPlot||lastPlot.n!==state.rpm||lastPlot.u!==state.live.u))plots(state.live);
   }
   lastShaftPaint=now;
  }
  updateFeedback(state);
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
  updateFeedback(state);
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
 const reading=()=>{
  if(powered)return mode==='no'&&nval()<212?lowReading:value();
  if(hold)return hold;
  if(view!=='graphs'||!nval())return null;
  const saved=log[key()].find(p=>(p.setVoltage??p.u)===nval());
  if(saved)return saved;
  return mode==='no'?characteristic(nval()):value();
 };
 function math(el){for(const e of el.querySelectorAll('[data-tex]'))if(window.katex&&!e.firstChild)katex.render(e.dataset.tex,e,{throwOnError:false})}
 function stop(keep=false){if(keep&&powered&&mode==='short')hold=value();powered=false}
 function change(next,nextSide=side){
  if(next===mode&&nextSide===side)return;
  stop();hold=null;message='';if((next==='no')!==(mode==='no'))block=false;
  mode=next;side=nextSide;ledger='readings';setRange();draw();
 }
 function memo(k){hist[k].push(log[k].map(p=>({...p})));}
 function protocolRow({n,slip,inducedRotor,settled,extended,...row}){return row}
 function record(entry){
  const v=entry||reading();if(!v?.allowed||v.u<=0)return;
  const k=key(),a=log[k],old=a.findIndex(p=>Math.abs((p.setVoltage??p.u)-(v.setVoltage??v.u))<1e-8);memo(k);if(old>=0)a.splice(old,1);
  a.push(protocolRow(v));a.sort((a,b)=>a.u-b.u);draw();
 }
 function sample(){
  stop();hold=null;
  const pairs=[['no',[520,500,480,460,440,420,400,350,295,250,215,180,140,110,100,85,74,65,55,50,45,40,36,34,32]],['short',[15,30,45,60,75,90,Math.min(110,M.lockMax),M.lockMax]],['stator',[80,145,215,295,365,400,445,490]],['rotor',[35,65,95,125,155,185,215,245,275,305]]];
  const removing=pairs.some(([k])=>log[k].some(v=>v.demo));
  for(const [k,ar] of pairs){
   memo(k);
   if(removing){log[k]=log[k].filter(x=>!x.demo);continue;}
   const us=[...new Set(ar.filter(u=>u<=M.lockMax||k!=='short'))];const series=us.map(u=>k==='no'?characteristic(u):k==='short'?M.locked(u):M.ratio(k,u)).filter(m=>m.allowed);
   for(const v of series)if(!log[k].some(x=>Math.abs(x.u-v.u)<1e-8))log[k].push({...protocolRow(v),demo:true});
   log[k].sort((a,b)=>a.u-b.u);
  }
  if(!removing){for(const [k,v] of [['no',lowRange?100:400],['short',M.lockRated],['stator',400],['rotor',220]])if(!mem[k])mem[k]=v;setRange();}
  draw();
 }
 function setRange(){
  const max=mode==='no'?(lowRange?120:520):mode==='short'?M.lockMax:side==='stator'?520:320;
  for(const id of ['voltage','graphVoltage'])Object.assign($(id),{min:0,max,step:mode==='short'?.1:1,value:mem[key()]});
  $('lowVoltageRange').hidden=mode!=='no';
  $('lowVoltageRange').setAttribute('aria-pressed',String(lowRange));
 }
 function voltage(v){
  if(!powered)hold=null;
  selectedPoint=null;mem[key()]=+v;
  if(mode==='no'&&nval()>120)lowRange=false;
  setRange();draw();
 }
 function rated(){voltage(mode==='no'?M.un:mode==='short'?M.lockRated:side==='stator'?M.un:220)}
 function show(v){view=v;document.querySelector('main').classList.toggle('practice',v==='station');$('station').hidden=v!=='station';$('bench').hidden=v!=='graphs';$('connectTab').setAttribute('aria-pressed',v==='station');$('acGraphs').setAttribute('aria-pressed',v==='graphs');draw();if(view==='graphs')requestAnimationFrame(paintPlots);}
 const board=mountMotorBoard($('board'),()=>{message='';draw()});
 function wiring(){
  const short=mode!=='ratio',rotor=!short&&side==='rotor';
  const blue=C.u,rust=C.i,ink='#2c5059',active=powered?'#087768':'#738892';
  const label=(x,y,t,c=ink,z=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+z+'">'+t+'</text>';
  const stroke=(d,c)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="2" fill="none" stroke-linejoin="round"/>';
  const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white" stroke="'+c+'" stroke-width="2"/>';
  function winding(left,source,names,color){
   const x=left?123:327,sign=left?-1:1,outer=x+sign*62,port=outer-sign*25;
   const name=left?'Stator':'Rotor';
   let art=label(x-sign*52,24,name,color,16);
   if(source){
    art+=stroke('M'+x+' 46H'+port+'M'+x+' 84H'+port+'M'+x+' 122H'+port,active)+
     '<rect x="'+(outer-25)+'" y="33" width="50" height="102" rx="9" stroke="'+active+'" fill="#f3f8f8" stroke-width="2"/>'+
     label(outer,91,'3~',active,21);
   }else if(short){
    art+=stroke('M327 46H389V122H327M327 84H389',rust)+circle(389,84,2.4,rust);
   }else{
    art+=stroke('M'+x+' 46H'+outer+'V84H'+x,color)+circle(outer,65,17,color)+label(outer,71,left?'V₁':'V₂',color,16);
   }
   for(const [j,id] of names.entries()){
    const y=46+j*38;
    art+=circle(x,y,4,color)+label(x-sign*16,y+5,id,color);
   }
   return art+label(left?90:360,158,source?'Regulovaný zdroj':short?'Rotor zkratován':name+' rozpojený',source?active:color,14);
  }
  return '<svg viewBox="0 0 450 168" role="img" aria-label="'+(short?'Třífázový zdroj na statoru, rotor nakrátko.':rotor?'Zdroj na rotoru, voltmetr mezi U a V.':'Zdroj na statoru, voltmetr mezi K a L.')+'"><g font-family="system-ui,sans-serif" font-weight="600">'+
   '<rect x="123" y="4" width="204" height="132" rx="12" fill="#f8fbfb" stroke="#adc4ca"/>'+
   stroke('M165 84H285','#bacdd1')+circle(225,84,25,ink)+label(225,91,'M',ink,21)+
   winding(true,!rotor,['U','V','W'],blue)+winding(false,rotor,['K','L','M'],rust)+'</g></svg>';
 }
 function terminalScheme(){
  const pins={},xs=[105,270,435],ink='#274e56',blue=C.u,red='#b54529',copper='#ac501f';let art='';
  const ratio=mode==='ratio',rotorPowered=ratio&&side==='rotor';
  const stator=['U','V','W'],rotor=['K','L','M'],upper=rotorPowered?rotor:stator,lower=rotorPowered?stator:rotor;
  const connections=board.schematicLinks(),used=new Set(connections.flat());
  const text=(x,y,t,c=ink,z=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+z+'" font-family="Arial,sans-serif">'+t+'</text>';
  const stroke=(d,c=ink,w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const circle=(x,y,r=5,c=ink,b='white')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="2" fill="'+b+'"/>';
  // Match TR09's meter faces, polarity indicators and socket colours.
  const pin=(id,x,y)=>{pins[id]=[x,y]};
  const sockets=()=>Object.entries(pins).map(([id,[x,y]])=>{
   const voltage=/^W[12][+−]$/.test(id),c=voltage?blue:/^W[12][IO]$/.test(id)?red:ink;
   return circle(x,y,voltage?3.3:4.3,c,used.has(id)?c:'white');
  }).join('');
  const dial=(x,y,name,kind,r=20)=>'<g data-meter-kind="'+kind+'">'+
   '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--meter-fill)" stroke="#819da0" stroke-width="2.2"/>'+
   text(x,y+7,name,'#34525a',21)+'</g>';
  const indicator=(x,y,angle,c)=>'<path transform="translate('+x+' '+y+') rotate('+angle+') scale(.34)" d="M0 -1.5H28V-6L41 0l-13 6v-4.5H0Z" fill="'+c+'"/>';
  for(let i=0;i<3;i++){
   const x=xs[i],j=i+1;pin('L'+j,x,35);art+=text(x,25,'L'+j);
   if(ratio&&j!==1&&!used.has('A'+j+'1')&&!used.has('A'+j+'2'))continue;
   pin('A'+j+'1',x,73);pin('A'+j+'2',x,134);art+=stroke('M'+x+' 73v61')+dial(x,104,'A'+['','₁','₂','₃'][j],'current')+text(x+34,110,upper[i]);
  }
  for(const [x,i] of [[105,1],[435,2]]){
   if(ratio&&!['I','O','+','−'].some(end=>used.has('W'+i+end)))continue;
   pin('W'+i+'I',x,172);pin('W'+i+'O',x,244);const sign=i===1?1:-1;pin('W'+i+'+',x-sign*45,209);pin('W'+i+'−',x+sign*45,209);
   art+=stroke('M'+x+' 172v72',red,3.8)+stroke('M'+(x-45)+' 209h90',blue,2.4)+dial(x,209,'W'+(i===1?'₁':'₂'),'power',23);
   art+='<g data-watt-current="'+i+'">'+indicator(x-10,170,90,red)+'</g>'+
    '<g data-watt-voltage="'+i+'">'+indicator(x-sign*45,198,sign>0?0:180,blue)+'</g>';
  }
  // Keep the wattmeter row only when the student has actually wired it.
  const shift=ratio?([...used].some(id=>/^W[12]/.test(id))?48:134):0;
  const top=364-shift,bottom=522-shift;
  for(const [x,i,y] of ratio?[[187.5,1,top-52],[187.5,2,bottom+52]]:[[190,1,292],[350,2,292]]){
   const sign=ratio||i===1?1:-1;
   pin('V'+i+'1',x-sign*39,y);pin('V'+i+'2',x+sign*39,y);
   art+=stroke('M'+(x-39)+' '+y+'h78',blue)+dial(x,y,'V','voltage')+text(x,y+(ratio&&i===2?40:-33),'U'+(i===1?'₁':'₂'),blue,19);
  }
  for(const [row,y,list] of [[0,top,upper],[1,bottom,lower]]){
   const dir=row?-1:1;
   for(let j=0;j<3;j++){
    const x=xs[j];pin(list[j],x,y);art+=text(x+21,y+6,list[j],ink);
    art+=windingEdge(x,y,x,y+dir*63,copper,4);
   }
   art+=stroke('M105 '+(y+dir*63)+'H435',ink,3)+circle(270,y+dir*63,3,ink,ink);
  }
  art+=stroke('M66 '+(top+74)+'H474M66 '+(top+82)+'H474','#8ca1a6',1.8);
  art+=text(51,top+34,rotorPowered?'Rotor Y':'Stator Y',ink,17)+text(51,bottom-24,rotorPowered?'Stator Y':'Rotor Y',ink,17);
  if(ratio)art+=text(375,bottom+58,rotorPowered?'Stator rozpojený':'Rotor rozpojený',copper,18);
  else art+=text(270,571,board.ready()?'Rotor zkratován':'Rotorové svorky K, L, M',copper,18);
  const key=(a,b)=>[a,b].sort().join(' ');
  const active=new Set(connections.map(([a,b])=>key(a,b)));
  const routes=new Map(),dots=new Map();
  const color=phase=>powered?measurementPhaseColors[phase]:'#69858d';
  const route=(a,b,phase,via=[],join)=>{
   if(!active.has(key(a,b)))return;
   const points=[pins[a],...via,pins[b]];
   const d='M'+points.map(p=>p.join(' ')).join('L');
   routes.set(key(a,b),{d,color:color(phase)});
   if(join&&active.has(key(join[1],b)))dots.set(join[0].join(' '),circle(...join[0],3,color(phase),color(phase)));
  };
  route('L1','A11',0);
  if(ratio){
   route('A12',upper[0],0);
   route('L2',upper[1],1);
   route('L3',upper[2],2);
  }else{
   route('L2','A21',1);
   route('L3','A31',2);
   route('A12','W1I',0);
   route('A32','W2I',2);
   route('W1O','U',0);
   route('A22','V',1);
   route('W2O','W',2);
   route('W1+','U',0,[[60,255],[105,255]],[[105,255],'W1O']);
   route('W1−','V',1,[[150,155],[270,155]],[[270,155],'A22']);
   route('W2+','W',2,[[480,255],[435,255]],[[435,255],'W2O']);
   route('W2−','V',1,[[390,155],[270,155]],[[270,155],'A22']);
  }
  if(ratio){
   for(let j=0;j<2;j++){
    const tap=[xs[j],top-52];
    route('V1'+(j+1),upper[j],j,[tap],[tap,j?'L2':'A12']);
    route('V2'+(j+1),lower[j],j,[[xs[j],bottom+52]]);
   }
  }else{
   route('V11',upper[0],0,[[151,276],[105,276]],[[105,276],'W1O']);
   route('V12',upper[1],1,[[229,268],[270,268]],[[270,268],'A22']);
   route('V21','W',2,[[389,276],[435,276]],[[435,276],'W2O']);
   route('V22','V',1,[[311,268],[270,268]],[[270,268],'A22']);
   route('K','L',2,[[105,543],[270,543]],[[270,543],'M']);
   route('M','L',2,[[435,543],[270,543]],[[270,543],'K']);
  }
  // An incomplete or different student connection still appears between its actual sockets.
  for(const [n,[a,b]] of connections.entries()){
   const u=pins[a],v=pins[b];
   if(!u||!v||routes.has(key(a,b)))continue;
   const mid=(u[1]+v[1])/2+(n%5-2)*5;
   routes.set(key(a,b),{d:'M'+u.join(' ')+'V'+mid+'H'+v[0]+'V'+v[1],color:'#69858d'});
  }
  const links=[...routes].map(([id,path])=>'<g data-schematic-link="'+id+'">'+stroke(path.d,'white',5.5)+stroke(path.d,path.color,2.4)+'</g>').join('');
  return '<svg viewBox="0 0 540 ' + (ratio?bottom+106:590) + '" role="img" aria-label="Schéma měřicí desky a dvou vinutí motoru">'+links+art+[...dots.values()].join('')+sockets()+'</svg>';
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
  const current=value=>({value,scale:no?50:20,unit:'A'});
  const watt=(value,scale,signed=false)=>({value,scale,unit:'W',signed,showScaleUnit:true});
  return {'U₁':voltage(u),'A₁':current(i),'A₂':current(ratio?0:i),'A₃':current(ratio?0:i),
   'U₂':voltage(ratio?v?.ind??0:u),
   'W₁':watt(w1,no?5000:1000,true),'W₂':watt(w2,no?20000:2000)};
 }
 function meters(v,readings){
  const p=v?.p??0;
  const tex=(value,plain)=>window.katex?katex.renderToString(value,{output:'html'}):plain;
  const number=(x,d)=>nf(x,d).replace(',','{,}').replace(/\s/g,'\\,');
  const total=measurementPanel.totals(tex('P=W_1+W_2','P = W₁ + W₂'),tex(number(p,1)+'\\,\\mathrm W',nf(p,1)+' W'),
   '');
  $('protocol').classList.toggle('ratioPanel',mode==='ratio');
  $('ratioLive').hidden=mode!=='ratio';
  if(mode==='ratio'){
   const stator=side==='stator';
   const fed=[['U₁',stator?'U₁':'U₂'],['U₂',stator?'Uᵢ₂':'Uᵢ₁'],['A₁','A₁']];
   const gauges=compact=>fed.map(([id,label])=>measurementDial(label,readings[id],{compact})).join('');
   const result=M.evaluate(log.stator,log.rotor);
   $('ratioLive').innerHTML=tex('p=\\dfrac{U_{\\mathrm{i}1}}{U_{\\mathrm{i}2}}='+(result?number(result.k,3):'\\text{—}'),'p = '+(result?nf(result.k,3):'—'));
   $('acFaces').innerHTML=fed.map(([id,label])=>{
    const {value,scale,unit}=readings[id];
    return measurementPanel.large(label,value,scale,unit,nf(value,unit==='A'?2:1)+' '+unit);
   }).join('');
   $('meters').innerHTML=gauges(true);return;
  }
  $('acFaces').innerHTML=Object.entries(readings).map(([id,r])=>measurementPanel.dial(id,r,tex(number(r.value,r.unit==='A'?2:1)+'\\,\\mathrm{'+r.unit+'}',nf(r.value,r.unit==='A'?2:1)+' '+r.unit))).join('')+total;
  const no=mode==='no';
  $('meters').innerHTML=measurementDial(no?'U₁':'Uₖ',readings['U₁'],{compact:true})+measurementDial(no?'I₀':'Iₖ',readings['A₁'],{compact:true})+measurementDial(no?'P₀':'Pₖ',{value:p,scale:no?20000:1600,unit:'W'},{compact:true});
 }
 function showMeters(v){
  const readings=benchReadings(v);
  model?.readings(readings);
  meters(v,readings);
  if(mode!=='ratio'&&$('schemaMode').value==='aron')$('diagram').innerHTML=aronScheme(v);
 }
 function updateSave(v,live){
  lowReading=mode==='no'&&powered&&live.u<212?M.extendedPoint(live):null;
  if(lowReading)v=lowReading;
  const changing=mode==='no'&&powered&&!lowReading&&v?.allowed&&(Math.abs(v.i-live.i)>.001||Math.abs(v.p-live.p)>.05);
  if(!changing)starting=false;
  startReading(live);
  $('save').disabled=!v?.allowed||v.u<=0||changing;
  $('record').disabled=$('save').disabled;
 }
  const svg=(tag,a,txt)=>{const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;return n};
 function powerFactor(v){
  return v?.u>0&&v.i>0?v.p/(Math.sqrt(3)*v.u*v.i):null;
 }
 function withPowerFactor(plot,rows,live,reference){
  const series=plot.series.slice();
  function add(data,style){
   series.push({factor:true,color:C.cos,label:"λ",rows:data,points:data.map(v=>[v.i,powerFactor(v)]),...style});
  }
  if(reference)add(reference,{dash:'5 3',model:true});
  if(labCurves){
   const end=Math.max(...labRows[mode].map(r=>r[0]));
   const measured=rows.filter(p=>p.u<=end);
   add(measured,{lab:true,fit:true});
   const tail=rows.slice(measured.length-1);
   if(tail.length>1)add(tail,{lab:true,dash:'4 3'});
  }else add(rows,{key:mode});
  return {...plot,series,factor:true,factorLive:powerFactor(live)};
 }
 const style=measurementPlotStyle,axisCache=new WeakMap();
 function plotTitle(label){
  const [symbol,unit]=label.split(' ');
  return style.title(symbol,unit.slice(1,-1));
 }
 function chart(div,o){
  if(!div.clientWidth||!div.clientHeight)return;
  const {columns,rows:divisions}=style.divisions(div);
  const xTicks=style.ticks(o.x,columns),yTicks=o.y===120?[0,30,60,90,120]:style.ticks(o.y,divisions);
  const second=o.factor?{title:style.title('\\lambda'),color:C.cos,scale:1,ticks:style.ticks(1,divisions)}:null;
  const nominal={xScale:1,yScale:1,yColor:div===$('chartA')?C.u:o.series[0].color};
  // Rotor animation updates values often. Keep the typeset scales until the chart changes.
  const signature=[div.clientWidth,div.clientHeight,getComputedStyle(div).fontSize,o.xLabel,o.yLabel,xTicks,yTicks,second?.ticks,nominal.yColor].join('|');
  let cached=axisCache.get(div);
  if(cached?.signature!==signature){
   const axis=style.axes(div,xTicks,yTicks,o.square?'U_1^2\\;[10^3\\,\\mathrm{V}^2]':plotTitle(o.xLabel),plotTitle(o.yLabel),nominal,second);
   axis.install('');
   const layer=svg('g',{class:'measurement-data'});
   div.querySelector('svg').append(layer);
   cached={signature,axis,layer};axisCache.set(div,cached);
  }
  const {axis,layer:node}=cached;
  node.replaceChildren();
  div.setAttribute('aria-label',o.label);
  const {left:x0,right:x1,top:y0,bottom:y1,x:tx,y:ty}=axis;
  const px=parseFloat(getComputedStyle(div).fontSize)/12;
  const ln=(x,y,x2,y2,stroke,width=1,dash='')=>node.append(svg('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash}));
  const txt=(x,y,label,anchor='middle',fill='#3a5562',size=11)=>node.append(svg('text',{x,y,fill,'font-size':size*px,'text-anchor':anchor,'font-family':'system-ui,sans-serif'},label));
  const fit=o.separation;
  if(fit){
   const {b,top,end}=fit;
   const shade=(points,fill,name)=>node.append(svg('polygon',{
    points:points.map(([x,y])=>tx(x)+','+ty(y)).join(' '),fill,'fill-opacity':.115,'data-loss':name
   }));
   shade([[0,0],[end,0],[end,b],[0,b]],C.ind,'mechanical');
   shade([[0,b],[end,b],[end,top]],C.u,'iron');
  }
  if(fit){
   const {b,top,start,end,m}=fit;
   ln(x0,ty(b),x1,ty(b),C.ind,2);
   ln(x0,ty(b),tx(start),ty(b+m*start),C.p,2,'5 4');
   ln(tx(start),ty(b+m*start),tx(end),ty(top),C.p,2);
   const label=(x,y,text,color)=>{
    txt(tx(x),ty(y)+4*px,text,'middle',color,11);
    node.lastChild.setAttribute('font-weight','600');
   };
   if(ty(0)-ty(b)>15*px)label(end*.5,b/2,'Mechanické ztráty · '+nf(b,1)+' W',C.ind);
   if(ty(b)-ty(top)>39*px)label(end*.69,b+.30*(top-b),'Ztráty v železe',C.u);
  }
  const targets=[];
  for(const series of o.series){
    const sy=series.factor?axis.y2:ty;
    const repr=[],rows=[];
    for(const [j,point] of series.points.entries()){
     const [x,y]=point;
     if(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=o.x&&y<=(series.factor?1:o.y)){
      repr.push(point);rows.push(series.rows?.[j]);
     }
    }
    if(!series.markersOnly&&repr.length>1){
     const path=style.polyline(repr.map(([x,y])=>[tx(x),sy(y)]),series.color,series.color===C.p?3.4:2.6);
     node.insertAdjacentHTML('beforeend',path);
     const curve=node.lastElementChild;
     curve.dataset.factor=!!series.factor;
     curve.dataset.labFit=!!series.fit;
     if(series.dash)curve.setAttribute('stroke-dasharray',series.dash);
    }
    if(series.factor||(!series.dash&&!series.fit))for(const [j,point] of repr.entries()){
     const [x,y]=point,p=rows[j];
     if(p)targets.push({x:tx(x),y:sy(y),p,k:series.key,lab:series.lab,model:series.model});
     if(series.dash||series.fit)continue;
     node.insertAdjacentHTML('beforeend',style.marker(tx(x),sy(y),series.color,p?.setVoltage??p?.u,series.color===C.p?6:5));
     const marker=node.lastElementChild;
     marker.dataset.factor=!!series.factor;
     if(p&&p===selectedPoint){marker.setAttribute('stroke','#142d39');marker.setAttribute('stroke-width',2)}
    }
  }
  if(o.modelRows)for(const p of o.modelRows){
   const x=o===opts[0]?p.i:o.square?p.u*p.u/1000:p.u;
   for(const y of o===opts[0]?[p.u]:[p.p,p.cu,p.mech,p.iron])if(Number.isFinite(y)&&x<=o.x&&y<=o.y)targets.push({x:tx(x),y:ty(y),p,model:true});
  }
  if(o.labTargets)for(const {x,y,p,k} of o.labTargets){
   if(Number.isFinite(y)&&x<=o.x&&y<=o.y)targets.push({x:tx(x),y:ty(y),p,k,lab:true});
  }
  if(o.labRows)for(const p of o.labRows){
   const x=o===opts[0]?p.i:p.u;
   const values=o===opts[0]?[p.u]:[p.p,p.cu,p.mech,p.iron];
   for(const y of values)if(Number.isFinite(y)&&x<=o.x&&y<=o.y)targets.push({x:tx(x),y:ty(y),p,lab:true});
  }
  node.style.cursor=targets.length?'pointer':'';
  div.pickPoint=e=>{
   const loc=new DOMPoint(e.clientX,e.clientY).matrixTransform(node.getScreenCTM().inverse());
   let best=null,dist=16*px;
   for(const t of targets){
    const d=Math.hypot(t.x-loc.x,t.y-loc.y)+(t.model?6*px:0);
    if(d<dist){best=t;dist=d;}
   }
   return best;
  };
  div.trackVoltage=e=>{
   if(labCurves)return;
   const loc=new DOMPoint(e.clientX,e.clientY).matrixTransform(node.getScreenCTM().inverse());
   const x=axis.maxX*Math.max(0,Math.min(1,(loc.x-x0)/(x1-x0)));
   let u=x;
   if(mode!=='ratio'&&o===opts[0])u=yTicks.at(-1)*Math.max(0,Math.min(1,(y1-loc.y)/(y1-y0)));
   if(o.square)u=Math.sqrt(x*1000);
   if(mode==='ratio'){
    const selectedSide=o===opts[0]?'stator':'rotor';
    if(side!==selectedSide){if(powered)return;change('ratio',selectedSide)}
    u=M.fromCurrent(side,x).u;
   }
   voltage(Math.min(+$('graphVoltage').max,mode==='short'?Math.round(u*10)/10:Math.round(u)));
  };
  if(o.focus){const [x,y]=o.focus;if(x>=0&&x<=o.x&&y>=0&&y<=o.y){ln(tx(x),ty(y),tx(x),y1,C.grey,1,'4 3');node.append(svg('circle',{cx:tx(x),cy:ty(y),r:5,fill:'white',stroke:C.fit,'stroke-width':2}));}}
  if(o.live){
   const [x,y]=o.live,color=nominal.yColor;
   if(Number.isFinite(o.factorLive)&&x>=0&&x<=o.x)
    node.append(svg('circle',{cx:tx(x),cy:axis.y2(o.factorLive),r:7.5,fill:'none','pointer-events':'none',stroke:C.cos,'stroke-width':2.6}));
   if(x>=0&&x<=o.x&&y>=0&&y<=o.y){
    ln(tx(x),y1,tx(x),ty(y),color,1.3,'3 4');
    ln(x0,ty(y),tx(x),ty(y),color,1.3,'3 4');
   }
   if(x>=0&&x<=o.x&&y>=0&&y<=o.y)node.append(svg('circle',{cx:tx(x),cy:ty(y),r:color===C.p?10:7.5,fill:'none','pointer-events':'none',stroke:color,'stroke-width':2.6}));}
 }

 for(const id of ['chartA','chartB']){
  const plot=$(id);
  bindMeasurementPlot(plot,e=>plot.pickPoint(e),e=>plot.trackVoltage(e),t=>pointDetail(t.p,t.k,t.lab));
 }
 const labRows=Object.fromEntries([...$('measurement-data').content.querySelectorAll('table[data-lab-series]')].map(t=>[t.dataset.labSeries,[...t.tBodies[0].rows].map(r=>[...r.cells].map(c=>Number(c.textContent.replace(',','.'))))]));
 const lossComponents=[['cu',C.i,'Jouleovy'],['mech',C.ind,'Mechanické'],['iron',C.u,'V železe']];
 const refPlots=(()=>{
  function fit(k,x,y,d,color,label,swap=false){
   let points=M.labFit(labRows[k].map(p=>[p[x],p[y]]),d);
   if(swap)points=points.map(([a,b])=>[b,a]);
   return {points,color,label,fit:true};
  }
  const current=fit('no',0,1,6,C.u,'U₁'),power=fit('no',0,2,5,C.p,'P₀');
  const swap=points=>points.map(([u,i])=>[i,u]);
  const extension=points=>({points,color:C.i,dash:'5 3',label:'Odhad'});
  const noA={x:20,y:500,xLabel:'I_0 [A]',yLabel:'U_1 [V]',label:'Naprázdno',series:[
   {...current,points:swap(current.points)},extension(swap(M.saturationTail(current.points,.00045)))]};
  const noB={x:500,y:2400,xLabel:'U_1 [V]',yLabel:'P_0 [W]',label:'Ztráty',series:[power,extension(M.saturationTail(power.points,.045))]};
  const base=M.fitRows(labRows.no.map(([u,i,p])=>({u,i,p,cu:3*M.r1*i*i})));
  const {b:mechanical,minU}=M.intercept(base);
  const estimated=(powers,currents)=>powers.map(([u,p],j)=>{
   const cu=3*M.r1*currents[j][1]**2;
   return {u,p,i:currents[j][1],cu,mech:u>=minU?mechanical:null,iron:u>=minU?p-cu-mechanical:null};
  });
  const lossRows=estimated(power.points,current.points).filter(p=>p.u>=minU).concat(estimated(noB.series[1].points,M.saturationTail(current.points,.00045)).slice(1));
  noA.labRows=noB.labRows=[...estimated(power.points,current.points).filter(p=>p.u<minU),...lossRows];
  noB.series.push(...lossComponents.map(([key,color,label])=>({label,color,dash:'4 3',points:lossRows.map(p=>[p.u,p[key]])})));
  noB.series[1].color=C.p;
  noB.series[1].label='P₀';
  const shortA={x:18,y:140,xLabel:'I_k [A]',yLabel:'U_k [V]',label:'Nakrátko',series:[fit('short',0,1,2,C.u,'Uₖ',true)]};
  const shortB={x:140,y:2600,xLabel:'U_k [V]',yLabel:'P_k [W]',label:'Příkon nakrátko',series:[fit('short',0,2,2,C.p,'Pₖ')]};
  const ratio=['stator','rotor'].map((k,i)=>({x:20,y:400,xLabel:i?'I_2 [A]':'I_1 [A]',yLabel:'U [V]',label:i?'Napájený rotor':'Napájený stator',series:[fit(k,1,0,4,C.u,i?'U₂':'U₁'),fit(k,1,2,4,C.ind,i?'Uᵢ₁':'Uᵢ₂')]}));
  for(const [j,plot] of [shortA,shortB].entries()){
   plot.labTargets=shortA.series[0].points.map(([i,u],index)=>{
    const p=shortB.series[0].points[index][1];
    return {x:j?u:i,y:j?p:u,p:{u,i,p},k:'short'};
   });
  }
  for(const [j,plot] of ratio.entries()){
   const k=j?'rotor':'stator';
   plot.labTargets=labRows[k].flatMap(([u,i,ind])=>[u,ind].map(y=>({x:i,y,p:{u,i,ind},k})));
  }
  const separation=base.map(v=>({...v,mech:mechanical,iron:v.p-v.cu-mechanical}));
  return {separation,no:[noA,noB],short:[shortA,shortB],ratio};
 })();
 const fullLoad=Array.from({length:521},(_,u)=>characteristic(u));
 const runningCurve=fullLoad.filter(p=>p.n>0&&p.allowed).map(p=>({...p}));
 M.evaluateLosses(runningCurve);
 let lastPlot=null;
 function lossPlot(rows,lab){
  const valid=M.fitRows(rows),f=M.intercept(valid);
  const points=valid.map(p=>[p.u**2/1000,p.p-p.cu]);
  const start=Math.min(...points.map(p=>p[0])),end=Math.max(1,...points.map(p=>p[0]));
  const top=f?f.b+1000*f.m*end:0;
  const separation=f&&f.b>=0&&f.m>=0?{start,end,top,b:f.b,m:1000*f.m}:null;
  const plot={square:true,separation,x:points.length?4*Math.ceil(end*1.04/4):280,
   y:Math.ceil(Math.max(100,top,...points.map(p=>p[1]))*1.10/20)*20,
   label:'Rozdělení ztrát',xLabel:'U₁² [10³ V²]',yLabel:'P [W]',
   series:[{points,rows:valid,lab,markersOnly:true,color:C.p,label:'P₀ − Pᴊ'}],
   focus:separation?[0,f.b]:null};
  const note=separation?'Pₘ = '+nf(f.b,1)+' W · proložení '+nf(f.minU,1)+'–'+nf(f.maxU,1)+' V':
   valid.length>=2?'Zkontroluj odečty pro proložení.':'Při snižování napětí zapiš alespoň dva body bez nárůstu proudu.';
  return {plot,note};
 }
 function plots(v){
  lastPlot=v;
  const series=(data,x,y,color,label)=>({color,label,rows:data,key:Object.keys(log).find(k=>log[k]===data),points:data.map(p=>[p[x],p[y]])}),dose=log[key()];
  let a,b,note='';
  if(mode==='ratio'){
   const r=M.evaluate(log.stator,log.rotor),sr=r?.s||log.stator.find(p=>Math.abs(p.u-M.un)<1e-8);
   [a,b]=['stator','rotor'].map((k,index)=>{
    const x=12,y=600,list=log[k],pt=r?.[index?'r':'s'];
    const z=[series(list,'i','u',C.u,index?'U₂':'U₁'),series(list,'i','ind',C.ind,index?'Uᵢ₁':'Uᵢ₂')];
    if(sr){const s=sr.ind/sr.i,m=Math.min(x,y/s);z.push({dash:'4 4',color:C.fit,label:'Stejná X₁₂',points:[[0,0],[m,m*s]]});}
    return {x,y,xLabel:index?'I_2 [A]':'I_1 [A]',yLabel:'U [V]',label:index?'Napájený rotor':'Napájený stator',series:z,focus:pt?[pt.i,pt.ind]:null,live:v&&side===k?[v.i,v.ind]:null};
   });
   note=r?'Převod p = '+nf(r.k,3)+' · Součinitel rozptylu σ = '+nf(r.sigma,3):sr?'Doplň body s napájeným rotorem, aby měly průsečík se stejnou směrnicí.':'Zapiš napětí na rozpojeném rotorovém vinutí při 400 V na statoru.';
  }else if(mode==='no'){
   const f=M.intercept(dose),x=560;
   const running=dose;
   const z=[];
   for(const [key,color,label] of [['p',C.p,'P₀'],...lossComponents]){
    const points=rows=>rows.map(p=>[p.u,p[key]]);
    z.push({color,label,points:points(runningCurve),dash:'5 3'},{color,label,rows:running,points:points(running)});
   }
   a={modelRows:runningCurve,x:12,y:560,xLabel:'I_0 [A]',yLabel:'U_1 [V]',label:'Naprázdno',series:[{points:runningCurve.map(p=>[p.i,p.u]),color:C.i,dash:'5 3',label:'Model'},series(running,'i','u',C.u,'U₁')],live:v?[v.i,v.u]:null};
   b={modelRows:runningCurve,x,y:700,xLabel:'U_1 [V]',yLabel:'P [W]',label:'Ztráty',series:z,live:v?[v.u,v.p]:null};
   note=f?'Mechanické ztráty z extrapolace: '+nf(f.b,1)+' W':v?'I₀ = '+nf(v.i,2)+' A · P₀ = '+nf(v.p,1)+' W':'Body ukládej po ustálení údajů měřidel.';
  }else{
   const x=Math.ceil(M.lockMax/20)*20;
   a={x:16,y:x,xLabel:'I_k [A]',yLabel:'U_k [V]',label:'Charakteristika nakrátko',series:[series(dose,'i','u',C.u,'Uₖ')],live:v?[v.i,v.u]:null};
   b={x,y:1700,xLabel:'U_k [V]',yLabel:'P [W]',label:'Ztráty',series:[series(dose,'u','p',C.p,'Pₖ'),series(dose,'u','cu',C.i,'Jouleovy'),series(dose,'u','add',C.ind,'Přídavné')],live:v?[v.u,v.p]:null};
   note=v?'Iₖ = '+nf(v.i,2)+' A · Iₙ = '+nf(M.ratedI,0)+' A · λ = '+nf(v.cos,3):'Iₙ = '+nf(M.ratedI,0)+' A · limit simulace 15 A';
  }
  if(labCurves){
   [a,b]=refPlots[mode];
   note=mode==='no'?'Čárkovaně odhad':'';
  }
  if(mode==='no'||mode==='short'){
   const data=labCurves?(a.labRows??a.labTargets.map(t=>t.p)):dose;
   a=withPowerFactor(a,data,labCurves?null:v,!labCurves&&mode==='no'?runningCurve:null);
  }
  if(mode==='no'&&ledger==='parts'){
   const result=lossPlot(labCurves?refPlots.separation:dose,labCurves);
   b=result.plot;note=result.note;
  }
  $('curveDetail').hidden=mode!=='no';
  if(mode==='no'&&detail)a={...a,x:2.4,y:120};
  const source=labCurves?'Měření · ':'';
  opts=[a,b];$('chartTitle').textContent=source+a.label;$('chartSecond').textContent=source+b.label;$('result').textContent=note;
  if(view==='graphs')paintPlots();
 }
 function paintPlots(){
  if(view!=='graphs'||!opts.length)return;
  for(const [i,id] of ['chartA','chartB'].entries()){
   const d=$(id),o=opts[i];d.previousElementSibling.querySelector('.motor-plot-legend').innerHTML=o.series.filter((s,j,list)=>!s.factor&&list.findIndex(t=>t.label===s.label)===j).map(s=>'<span><b style="color:'+s.color+'">'+(s.dash?'┄':s.fit?'━':'●')+'</b>'+s.label+'</span>').join('');chart(d,o);
  }
 }
 let lastSize='';new ResizeObserver(entries=>{const r=entries[0].contentRect,q=r.width+'×'+r.height;if(q!==lastSize){lastSize=q;requestAnimationFrame(paintPlots)}}).observe($('charts'));
 let selectedPoint=null;
 function pointDetail(p,k=key(),lab=false){
  const dialog=$('pointDetail'),fields=$('pointCalculations'),index=log[k].indexOf(p);
  const number=(x,d=2)=>nf(x,d).replace(',','{,}').replace(/\s/g,'\\,');
  const watts=x=>number(x,1)+'\\,\\mathrm W';
  const group=(title,...lines)=>{
   const section=document.createElement('section'),heading=document.createElement('h3');
   heading.textContent=title;section.append(heading);
   for(const line of lines){
    const row=document.createElement('div');
    if(window.katex)katex.render(line,row,{output:'html'});
    else row.textContent=line;
    section.append(row);
   }
   fields.append(section);
  };
  fields.replaceChildren();
  $('pointTitle').textContent=lab?'Měření · odečet z křivky':index<0?'Naprázdno · model':names[mode]+' · bod '+(index+1);
  const I=number(p.i,3),U=number(p.u,1),R=number(M.r1);
  group(k==='stator'?'Napájený stator':k==='rotor'?'Napájený rotor':'Odečet',
    'U='+U+'\\,\\mathrm V\\qquad I='+I+'\\,\\mathrm A');
  if(k==='stator'||k==='rotor'){
   group('Napětí rozpojeného vinutí','U_{\\mathrm i}='+number(p.ind,1)+'\\,\\mathrm V');
   if(p.i>0)group('Vzájemná reaktance','X_{12}=U_{\\mathrm i}/I='+number(p.ind/p.i)+'\\,\\Omega');
  }else{
   const short=k==='short',P=short?'P_{\\mathrm k}':'P_0',stator=3*M.r1*p.i*p.i;
   if(lab)group('Příkon',P+'='+watts(p.p));
   else{
    const [a,b]=p.watt??M.aron(p.u,p.i,p.cos);
    group('Příkon',P+'=W_1+W_2',number(a,1)+(b<0?'':'+')+number(b,1)+'\\approx '+watts(p.p));
   }
   if(Number.isFinite(powerFactor(p)))group('Účiník',
    short?'\\lambda=\\frac{P_k}{\\sqrt{3}\\,U_k I_k}':'\\lambda=\\frac{P_0}{\\sqrt{3}\\,U_1 I_0}',
    '\\frac{'+number(p.p,2)+'}{\\sqrt{3}\\cdot '+U+'\\cdot '+I+'}\\approx '+number(powerFactor(p),3));
   if(lab&&short){
    if(p.i>0)group('Činný odpor nakrátko','R_k=P_k/(3I_k^2)','R_k='+number(p.p/(3*p.i**2),3)+'\\,\\Omega');
   }else{
    group('Jouleovy ztráty statoru',short?'P_{\\mathrm{J1}}=3R_1 I_k^2':'P_{\\mathrm{J1}}=3R_1 I_0^2',
     '3\\cdot '+R+'\\cdot '+I+'^2\\approx '+watts(stator));
    if(short){
     const ratio=p.turns??M.k,{referred}=M.shortCopper(p.i,ratio);
     group('Odpor rotoru přepočtený na stator',
      'R_2^\\prime=p^2R_2',
      number(ratio,4)+'^2\\cdot '+number(M.r2)+'\\approx '+number(referred,5)+'\\,\\Omega');
     group('Jouleovy ztráty rotoru','P_{\\mathrm{J2}}=3R_2^\\prime I_k^2',
      '3\\cdot '+number(referred,5)+'\\cdot '+I+'^2\\approx '+watts(p.cu-stator));
     group('Jouleovy ztráty celkem','P_{\\mathrm J}=3(R_1+R_2^\\prime)I_k^2',
      '3('+R+'+'+number(referred,5)+')\\cdot '+I+'^2\\approx '+watts(p.cu));
     group('Přídavné ztráty', 'P_{\\text{př}}=P_{\\mathrm k}-P_{\\mathrm J}',
      number(p.p,1)+'-'+number(p.cu,1)+'\\approx '+watts(p.add));
    }else{
     group('Po odečtení ztrát statoru','P_0-P_{\\mathrm{J1}}='+number(p.p,2)+'-'+number(stator,2)+'\\approx '+watts(p.p-stator));
     const fit=M.intercept(lab?refPlots.separation:index<0?runningCurve:log.no);
     if(fit&&Number.isFinite(p.mech))group('Mechanické ztráty · extrapolace',
      'P_0-P_{\\mathrm J}\\approx aU_1^2+b',
      'U_1=0\\quad\\Rightarrow\\quad P_{\\mathrm m}=b='+watts(fit.b));
     else fields.append(fit?'Bod leží pod oblastí proložení.':'Pro rozdělení ztrát doplň body v přímkové části grafu.');
    }
    if(!short&&Number.isFinite(p.mech))group('Ztráty v železe','P_{\\mathrm{Fe}}=P_0-P_{\\mathrm J}-P_{\\mathrm m}',
      number(p.p,2)+'-'+number(p.cu,2)+'-'+number(p.mech,2)+'\\approx '+watts(p.iron));
    if(short||Number.isFinite(p.mech))group('Kontrola součtu',P+'='+(short?'P_{\\mathrm J}+P_{\\text{př}}':'P_{\\mathrm J}+P_{\\mathrm m}+P_{\\mathrm{Fe}}'),
      number(p.cu,1)+'+'+(short?number(p.add,1):number(p.mech,1)+'+'+number(p.iron,1))+'\\approx '+watts(p.p));
   }
  }
  if(index>=0){
   selectedPoint=p;
   pages[k]=Math.floor(index/(hostWidth()>1600?12:7));
   table();paintPlots();
  }
  presentMeasurementPoint(dialog,lab||powered?null:()=>{
   if(mode==='ratio'&&k!==side)change('ratio',k);
   voltage(p.setVoltage??p.u);
  });
 }
 bindMeasurementRows($('tbody'),row=>{
  const p=log[key()][Number(row.dataset.index)];
  if(p)pointDetail(p);
 },row=>{
  const k=key();
  memo(k);log[k].splice(Number(row.dataset.index),1);draw();
 });
 function table(){
  const r=log[key()],ratio=mode==='ratio',n=mode==='no',loss=ledger==='parts',phase=ledger==='phases';
  let heads,vec;
  if(ratio){heads=side==='stator'?['U₁ [V]','I₁ [A]','Uᵢ₂ [V]']:['U₂ [V]','I₂ [A]','Uᵢ₁ [V]'];vec=p=>[p.u,p.i,p.ind]}
  else if(loss){heads=n?['U [V]','P₀ [W]','Jouleovy statoru [W]','Železo [W]','Mechanické [W]']:['U [V]','P [W]','Jouleovy [W]','Přídavné [W]'];vec=p=>n?[p.u,p.p,p.cu,p.iron,p.mech]:[p.u,p.p,p.cu,p.add]}
  else if(phase){heads=['U₁ [V]','U₂ [V]','A₁ [A]','A₂ [A]','A₃ [A]','W₁ [W]','W₂ [W]'];vec=p=>[...(p.volts??[p.u,p.u]),...(p.amps??[p.i,p.i,p.i]),...(p.watt??M.aron(p.u,p.i,p.cos))]}
  else {heads=n?['U₁ [V]','I₀ [A]','P₀ [W]','λ [–]']:['Uₖ [V]','Iₖ [A]','Pₖ [W]','λ [–]'];vec=p=>[p.u,p.i,p.p,p.cos]}
  const digs=ratio?[0,2,1]:phase?[0,0,2,2,2,1,1]:loss?[0,1,1,1,1]:[0,2,1,3,0];
  if(mode==='short'){digs[0]=1;if(phase)digs[1]=1;}
  $('thead').innerHTML='<tr><th>Č.</th>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'<th aria-label="Odebrat bod"></th></tr>';
  const perPage=hostWidth()>1600?12:7,k=key(),pagesTotal=Math.max(1,Math.ceil(r.length/perPage));pages[k]=Math.max(0,Math.min(pagesTotal-1,pages[k]));
  const offset=pages[k]*perPage;
  $('tbody').innerHTML=r.slice(offset,offset+perPage).map((p,i)=>{const j=offset+i;return '<tr tabindex="0" data-u="'+(p.setVoltage??p.u)+'" data-index="'+j+'" class="'+(p.demo?'demoRow ':'')+(selectedPoint===p?'selected':'')+'"><td><button data-pick="'+(p.setVoltage??p.u)+'" data-row="'+j+'" title="Zobrazit výpočet bodu">'+(j+1)+'</button></td>'+vec(p).map((q,i)=>'<td>'+nf(q,digs[i])+'</td>').join('')+'<td><button data-delete="'+j+'" aria-label="Odebrat bod '+(j+1)+'">×</button></td></tr>'}).join('');
  $('pageNumber').textContent=(pages[k]+1)+' / '+pagesTotal;
  $('prev').disabled=pages[k]<=0;$('next').disabled=pages[k]>=pagesTotal-1;
  $('empty').hidden=!!r.length;$('clear').disabled=!r.length;$('export').disabled=!r.length;$('undo').disabled=!hist[key()].length;
  $('count').textContent='('+r.length+')';$('reviewCount').textContent=r.length+' b.';
  $('protocolNote').textContent=(ratio?'Stator: '+log.stator.length+' · rotor: '+log.rotor.length+' bodů':r.some(p=>p.demo)?'Obsahuje ukázkové body':'Simulované odečty')+' · Y/Y, 50 Hz';
  $('export').onclick=()=>{
   const csv='\ufeff'+['Původ',...heads].join(';')+'\r\n'+r.map(p=>[p.demo?'Simulace – ukázka':p.manual?'Simulace – ruční odečet':'Simulace – automatický odečet',...vec(p).map(q=>Number.isFinite(q)?String(Number(q.toFixed(4))).replace('.',','):'')].join(';')).join('\r\n');
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),e=document.createElement('a');e.href=url;e.download='asynchronni-motor-'+key()+'.csv';e.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
 }
 function draw(){
  M.evaluateLosses(log.no);
  const turns=M.evaluate(log.stator,log.rotor)?.k??M.k;
  for(const row of log.short){
   const {cu}=M.shortCopper(row.i,turns);
   Object.assign(row,{turns,cu,add:row.p-cu});
  }
  const v=reading(),ready=()=>{
   board.set({mode,side:mode==='ratio'?side:'stator',method:$('method').value,powered});
   return board.ready();
  };
  const ok=ready();
  document.querySelectorAll('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',mode===e.dataset.mode));
  document.querySelectorAll('[data-view]').forEach(e=>{e.hidden=mode==='ratio'&&e.dataset.view!=='readings';e.setAttribute('aria-pressed',ledger===e.dataset.view)});
  for(const id of ['feed','graphFeed']){$(id).hidden=mode!=='ratio';
   for(const button of $(id).querySelectorAll('[data-feed]')){
    button.setAttribute('aria-pressed',String(button.dataset.feed===side));
    button.disabled=powered;
   }
  }
  $('feedState').hidden=mode==='ratio';$('method').disabled=powered;
  for(const id of ['wireAll','wireUndo','wireClear','wireHelp'])$(id).disabled=powered;
  $('wireHelp').disabled=powered||board.hasLoose();
  $('wireHint').classList.toggle('bad',!!message);$('wireHint').textContent=message||board.status();
  $('boardTitle').textContent=names[mode]+' · AC';$('rigTitle').textContent=names[mode];
  $('lock').hidden=mode==='no';$('lock').disabled=powered;$('lock').textContent=block?'Uvolnit hřídel':'Zajistit hřídel';$('lock').setAttribute('aria-pressed',block);
  $('voltageValue').textContent=nf(nval(),mode==='short'?1:0)+' V';$('graphSetpoint').textContent=$('voltageValue').textContent;
  $('power').textContent=powered?'Vypnout zdroj':'Zapnout zdroj';
  $('power').disabled=!powered&&ok&&mode!=='no'&&!block;
  const d=Object.values(log).flat();$('exampleData').disabled=powered;$('exampleData').textContent=d.some(x=>x.demo)?'Odebrat ukázku':'Doplnit ukázku';
  $('status').textContent=powered?'Zdroj připojen':hold?'HOLD · Uₖ '+nf(hold.u,1)+' V':mode!=='no'&&!block?'Hřídel nezajištěna':'Zdroj odpojen';
  $('previewStatus').textContent=!powered&&!hold&&v?'Odečet v grafu':$('status').textContent;$('mechanical').textContent=block?'Hřídel zajištěna':powered&&mode==='no'?'Volný chod':'Hřídel volná';
  $('fallbackLock').setAttribute('visibility',block?'visible':'hidden');model?.set({block,...board.physical()});
  const live=updateMotion();
  $('schemaMode').options[1].disabled=mode==='ratio';
  if(mode==='ratio'||$('schemaMode').value!=='aron')$('diagram').innerHTML=terminalScheme();
  $('graphDiagram').innerHTML=wiring();showMeters(powered&&mode==='no'?live:v);updateSave(v,live);table();plots(mode==='no'&&powered?live:v);
 }
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>change(b.dataset.mode);
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{ledger=b.dataset.view;draw()};
 for(const button of document.querySelectorAll('[data-feed]'))button.onclick=()=>{if(!powered)change('ratio',button.dataset.feed)};
 for(const id of ['voltage','graphVoltage'])$(id).oninput=e=>voltage(e.target.value);
 for(const id of ['rated','stationRated'])$(id).onclick=rated;
 $('lowVoltageRange').onclick=()=>{
  lowRange=!lowRange;
  voltage(lowRange&&nval()>120?100:nval());
 };
 $('graphVoltage').onkeydown=e=>{if(e.key==='Enter'&&!$('record').disabled){e.preventDefault();copyReadings()}};
 $('curveDetail').onclick=()=>{
  detail=!detail;
  $('curveDetail').textContent=detail?'Celá křivka':'Detail 0–120 V';
  plots(reading());
 };
 $('labCurves').onclick=()=>{
  labCurves=!labCurves;
  $('labCurves').setAttribute('aria-pressed',String(labCurves));
  $('labCurves').textContent=labCurves?'Grafy simulace':'Měření';
  plots(reading());
 };
 $('method').onchange=()=>{message='';draw()};
 $('connectTab').onclick=()=>show('station');$('acGraphs').onclick=()=>{message='';show('graphs')};$('schemaMode').onchange=draw;
 $('wireAll').onclick=board.fill;$('wireUndo').onclick=board.undo;$('wireClear').onclick=board.clear;$('wireHelp').onclick=board.next;
 $('lock').onclick=()=>{if(powered||mode==='no')return;block=!block;hold=null;message='';draw()};
 $('power').onclick=()=>{
  if(powered){stop(true);draw();return;}
  if(!board.ready()){message='Zdroj nezapnut. '+board.status();draw();return;}
  if(mode!=='no'&&!block){message='Nejprve zajisti hřídel.';draw();return;}
  hold=null;message='';powered=true;completed.add(key());draw();
 };
 function copyReadings(){
  const raw=reading();if($('save').disabled||!raw?.allowed||raw.u<=0)return;
  if($('method').value==='auto'){record();return}
  const rp=mode==='ratio',no=mode==='no',ww=rp?null:M.aron(raw.u,raw.i,raw.cos);
  const fields=rp?[[['u','Napájené vinutí',raw.u,'V',1],['i','Proud',raw.i,'A',2],['ind','Rozpojené vinutí',raw.ind,'V',1]]]:[
   [['u1','U₁',raw.u,'V',1],['u2','U₂',raw.u,'V',1]],
   [1,2,3].map((j,i)=>['i'+j,['A₁','A₂','A₃'][i],raw.i,'A',2]),
   [['w1','W₁',ww[0],'W',1],['w2','W₂',ww[1],'W',1]]
  ];
  $('copyError').textContent='';
  $('copyFields').innerHTML=fields.map((row,i)=>'<div class="readingGroup"><h3>'+(rp?'Převod':['Napětí','Proudy','Wattmetry'][i])+'</h3>'+row.map(([k,label,v,unit,digits])=>'<label><span class="readingValue">'+label+' = '+nf(v,digits)+'</span><span class="entryWithUnit"><input class="entry" required inputmode="decimal" data-key="'+k+'" aria-label="Odečet '+label+'"> '+unit+'</span></label>').join('')+'</div>').join('');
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
     const cu=no?3*M.r1*a.i*a.i:M.shortCopper(a.i).cu;
     v={...raw,...a,cu,cos,watt:[o.w1,o.w2],amps:[o.i1,o.i2,o.i3],volts:[o.u1,o.u2],add:no?raw.add:a.p-cu};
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
