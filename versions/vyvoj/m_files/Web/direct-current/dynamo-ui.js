'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=Dynamo,S=measurementPlotStyle;
 const [blue,,green]=measurementWireColors;
 const fmt=(v,d=2)=>Number(v).toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d});
 const n=S.number,math=S.math;
 let powered=false,closed=false,k=0,point=null,rows=[],showGraphs=false,stand,notice='';
 const sound=measurementAudio($('measurementSound'),'dc');
 let drive=M.drive(),frame=0,lastTime=null;
 function tick(){
  frame=0;
  if(lastTime===null)return;
  if(performance.now()-lastTime<45)frame=requestAnimationFrame(tick);
  else refresh(false,true);
 }
 window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});

 const board=mountDynamoBoard($('board'),()=>{notice='';refresh(true)},toggleKnife);
 const loadSlider=$('load'),setpoints=['startTime','ib','rb','load'];
 for(const id of setpoints){
  const slider=$(id),number=$(id+'Number');
  slider.oninput=()=>refresh();
  number.onchange=()=>{
   if(number.value!=='')slider.value=number.value;
   refresh();
  };
 }
 try{stand=mountDynamoStand($('machine'),id=>board.pick(id),{
  toggleKnife,
  position(id){
   const el=$(id);return (el.value-el.min)/(el.max-el.min);
  },
  turn(id,fraction){
   const el=$(id);el.value=+el.min+fraction*(el.max-el.min);el.oninput();
  },
  enabled:id=>!$(id).disabled,
  set(id,value){$(id).value=value;refresh()}
 })}
 catch(error){console.error(error);$('machine').hidden=true;$('modelPanel').querySelector('.modelStage').textContent='Pro zobrazení stojanu je potřeba WebGL.'}

 const plots=[{id:'powerPlot',legend:'powerLegend',offset:0},{id:'speedPlot',legend:'speedLegend',offset:3}];
 const labels=['Základní','Kompaundní','Protikompaundní'],colors=[blue,green,'#bf4520'];
 function detail(row){
  $('pointTitle').textContent=M.excitation[+(row.k>=3)]+' buzení · '+labels[row.k%3].toLowerCase();
  const sections=[
   ...(row.k>=3?[['Poloha budicího reostatu',n(row.rb,1)+'\\,\\%']]:[]),
   ['Pracovní bod','n='+n(row.n,0)+'\\,\\mathrm{min}^{-1},\\quad U_0='+n(row.u0,2)+'\\,\\mathrm{V}'],
   ['Úbytek napětí','\\Delta U=U_0-U='+n(row.u0,2)+'-'+n(row.u,2)+'='+n(row.drop,2)+'\\,\\mathrm V'],
   ['Výkon zátěže','P=UI='+n(row.u,2)+'\\cdot '+n(row.i,3)+'\\approx '+n(row.p,2)+'\\,\\mathrm W'],
   ['Odpor zátěže',!row.load?'I=0,\\quad R_z\\to\\infty':row.i?'R_z=\\frac{U}{I}=\\frac{'+n(row.u,2)+'}{'+n(row.i,3)+'}\\approx '+n(row.r,2)+'\\,\\Omega':'I=0,\\quad R_z\\ \\text{nelze určit z odečtů}']
  ];
  $('pointCalculations').innerHTML=sections.map(([title,tex])=>'<section><h3>'+title+'</h3>'+math(tex)+'</section>').join('');
  $('pointDetail').showModal();
 }

 function chart(def){
  const plot=$(def.id);if(!plot.clientWidth||!plot.clientHeight)return;
  const axes=S.axes(plot,[0,2,4,6,8,10],[0,20,40,60,80,100,120],S.title('I','A'),S.title('U','V'),{xScale:1,yScale:1});
  let art='';const hit=[],groups=new Map();
  for(const row of rows){
   if(row.k<def.offset||row.k>=def.offset+3)continue;
   const key=[row.k,row.demo,row.field,row.rb,row.n].join('|');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
  }
  for(const group of groups.values()){
   // Řadit podle polohy jezdce. Za maximem se proud vrací k menším hodnotám.
   group.sort((a,b)=>a.load-b.load);
   const coords=group.map(r=>[axes.x(r.i),axes.y(r.u)]),first=group[0],color=colors[first.k%3];
   if(coords.length>1){
    const smooth=Array.from({length:16*(coords.length-1)+1},(_,j)=>M.curve(coords,j/16));
    const line=S.polyline(smooth,color,2.4);
    art+=first.demo?line.replace('<path','<path stroke-dasharray="7 5"'):line;
   }
   for(const [j,[x,y]] of coords.entries()){
    hit.push({x,y,row:group[j]});art+=S.marker(x,y,color,group[j].i);
   }
  }
  if(powered&&k>=def.offset&&k<def.offset+3)art+='<circle cx="'+axes.x(point.i)+'" cy="'+axes.y(point.u)+'" r="7.5" fill="white" stroke="'+colors[k%3]+'" stroke-width="2.6"/>';
  axes.install(art);
  $(def.legend).innerHTML=labels.map((s,i)=>'<span class="series-key" style="color:'+colors[i]+'"><i class="swatch"></i>'+s+'</span>').join('');
  plot.hit=e=>{
   const box=plot.getBoundingClientRect(),x=(e.clientX-box.x)*plot.clientWidth/box.width,y=(e.clientY-box.y)*plot.clientHeight/box.height;
   let closest=null,distance=14;
   for(const p of hit){const d=Math.hypot(x-p.x,y-p.y);if(d<distance){distance=d;closest=p.row}}
   return closest;
  };
 }
 function drawCharts(){if(showGraphs)plots.forEach(chart)}
 for(const def of plots)bindMeasurementPlot($(def.id),e=>$(def.id).hit?.(e)??null,()=>{},detail);
 new ResizeObserver(drawCharts).observe($('charts'));
 function drawRows(){
  $('save').textContent=rows.length?'Uložit ('+rows.length+')':'Uložit';

  $('entries').innerHTML=rows.map((r,j)=>'<tr data-u="'+j+'" tabindex="0"><td>'+M.excitation[+(r.k>=3)]+'</td><td>'+['—','kp','pkp'][r.k%3]+'</td><td><button data-pick="'+j+'">'+fmt(r.i,3)+'</button></td>'+
    [fmt(r.u),r.load?fmt(r.r):'∞',fmt(r.p),fmt(r.drop)].map(v=>'<td>'+v+'</td>').join('')+
    '<td><button data-delete="'+j+'" aria-label="Odebrat bod">×</button></td></tr>').join('');
  $('undo').disabled=$('clear').disabled=$('export').disabled=!rows.length;
  $('exampleData').textContent=rows.some(r=>r.demo)?'Odebrat ukázku':'Doplnit ukázku';
 }
 function refresh(rewire=false,timed=false){
  const load=+$('load').value;

  const now=performance.now(),dt=lastTime===null?0:(now-lastTime)/1000;
  const live=drive(dt,powered,+$('startTime').value);
  lastTime=live.settled?null:now;
  if(!live.settled&&!frame)frame=requestAnimationFrame(tick);
  const locked=powered||live.n>0;
  board.power(locked);
  point=M.sample(k,load,+$('ib').value,live.n,+$('rb').value,closed);point.ramp=live.ramp;
  if(rewire||(!locked&&timed)){board.render();stand?.route(board.links())}
  for(const id of setpoints)if(document.activeElement!==$(id+'Number'))$(id+'Number').value=$(id).value;
  stand?.update(point);board.readings(point);
  const schema=$('stationOverview');
  setDcWipers(schema,load);
  if(k>=3)setDcWipers(schema.querySelector('[data-rb]'),100-point.rb);
  schema.querySelector('[data-contact]').setAttribute('d',closed?'M805 103H888':'M805 103L883 61');
  const values=[
   ['Otáčky','n',point.n,0,'min⁻¹'],['Naprázdno','U_0',point.u0,1,'V'],
   ['Napětí','U',point.u,2,'V'],['Proud','I',point.i,3,'A'],['Výkon','P',point.p,1,'W']
  ];
  $('live').innerHTML=values.map(([title,name,v,d,unit])=>'<tr><th>'+title+'</th><td>'+math(name)+'</td><td>'+math(n(v,d))+'</td><td>'+unit+'</td></tr>').join('');

  $('extra').innerHTML='<span>'+math('R_z='+(point.load?n(point.r,2)+'\\,\\Omega':'\\infty'))+'</span><span>'+math('\\Delta U='+n(point.drop,2)+'\\,\\mathrm V')+'</span>';
  $('benchDials').innerHTML=[['U',point.u,120,'V',2],['I',point.i,10,'A',3]].map(([label,value,scale,unit,d])=>
   measurementPanel.dial(math(label),{value,scale,unit},math(n(value,d)+'\\,\\mathrm{'+unit+'}'))).join('');
  const hint=!live.settled?(powered?'Rozběh · '+fmt(live.ramp*100,0)+' %':'Doběh soustrojí'):powered&&k<3&&!point.field?'Nastav buzení.':'';
  $('wireHint').textContent=notice||hint||(powered?'Pohon v chodu.':board.status());
  $('notice').textContent=notice||hint;
  $('power').textContent=powered?'Zastavit pohon':'Spustit pohon';
  $('startTime').disabled=$('startTimeNumber').disabled=locked;
  $('knife').textContent=closed?'K sepnut':'K rozepnut';
  $('knife').title=closed?'Rozepnout vypínač zátěže':'Sepnout vypínač zátěže';
  $('knife').setAttribute('aria-pressed',String(closed));
  $('save').disabled=!powered;
  $('nextPoint').disabled=!powered||!closed||load>=100;
  for(const id of ['method','practiceMachine','series','wireClear','wireHelp','wireAll','wireUndo'])$(id).disabled=locked;
  $('reverse').disabled=locked||k%3===0;
  $('wireUndo').disabled=locked||!board.canUndo();
  $('wireAll').disabled=$('wireHelp').disabled=locked||board.valid();
  $('wireClear').disabled=locked||!board.links().length;
  sound.set({powered:locked,voltage:live.ramp,rpm:point.n,stress:Math.max(0,(point.i-7)/3)});
  drawCharts();
 }
 function view(graphs){
  showGraphs=graphs;$('station').hidden=graphs;$('bench').hidden=!graphs;
  $('lab').classList.toggle('practice',!graphs);
  $(graphs?'meters':'protocol').append($('instruments'));
  $(graphs?'settings':'modelPanel').append($('benchDials'));
  $(graphs?'settings':'protocol').append($('controls'),$('notice'),$('actions'));
  $(graphs?'actions':'supply').prepend($('power'));
  if(graphs)$('power').after($('knife'));else $('supply').before($('knife'));
  layout();
  $('connectTab').setAttribute('aria-pressed',String(!graphs));$('acGraphs').setAttribute('aria-pressed',String(graphs));
  drawCharts();
 }
 $('connectTab').onclick=()=>view(false);$('acGraphs').onclick=()=>view(true);
 $('power').onclick=()=>{
  if(!powered&&!board.valid()){notice='Nejprve dokonči zapojení podle schématu.';refresh();return}
  powered=!powered;notice='';board.power(powered);
  refresh(true);
 };
 function configure(){
  k=3*+$('practiceMachine').value + +$('series').value;
  $('ib').parentElement.hidden=k>=3;
  $('rb').parentElement.hidden=k<3;
  board.configure(k);notice='';closed=false;loadSlider.value=M.stops(k)[1].toFixed(2);
  $('stationOverview').innerHTML=dynamoCircuit(k);refresh(true);
 }
 $('series').onchange=$('practiceMachine').onchange=configure;
 $('reverse').onclick=()=>{$('series').value=k%3===1?2:1;configure()};
 $('method').onchange=e=>board.mode(e.target.value);
 $('wireAll').onclick=()=>board.fill();$('wireUndo').onclick=()=>board.undo();
 $('wireClear').onclick=()=>board.clear();$('wireHelp').onclick=()=>board.next();

 $('nextPoint').onclick=()=>{loadSlider.value=M.stops(k).find(v=>v>+loadSlider.value+.005)??100;refresh()};
 function toggleKnife(){
  closed=!closed;
  const arc=M.openingArc(point,closed);
  sound.knife(closed,arc);
  refresh();
  if(arc){stand?.spark(arc);board.spark(arc)}
 }
 $('knife').onclick=toggleKnife;
 $('save').onclick=()=>{if(point&&!$('save').disabled){rows.push({...point,demo:false});drawRows();drawCharts()}};
 $('exampleData').onclick=()=>{
  if(rows.some(r=>r.demo))rows=rows.filter(r=>!r.demo);
  else rows.push(...M.examples());
  drawRows();view(true);
 };
 bindMeasurementRows($('records'),row=>{const point=rows[+row.dataset.u];if(point)detail(point)},row=>{rows.splice(+row.dataset.u,1);drawRows();drawCharts()});
 $('undo').onclick=()=>{rows.pop();drawRows();refresh()};
 $('clear').onclick=()=>{rows=[];drawRows();drawCharts()};
 $('export').onclick=()=>{
  const keys=['n','field','rb','setting','u0','i','u','r','p','drop'];
  const header='Původ;Zapojení;K;n [min⁻¹];Cizí buzení [%];Budicí reostat [%];Jezdec zátěže [%];U0 [V];I [A];U [V];Rz [Ω];P [W];ΔU [V]';
  const csv=[header,...rows.map(row=>[row.demo?'Ukázka':'Simulace',M.names[row.k],(row.closed??!!row.load)?'sepnut':'rozepnut',...keys.map(k=>{
   const value=k==='setting'?row.setting??row.load:row[k];
   return value===null?'':Number.isFinite(value)?String(+value.toFixed(6)).replace('.',','):'∞';
  })].join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='zatezovani-dynama.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 };
 $('whole').onclick=$('stationOverview').onclick=()=>{
  $('stationDiagram').replaceChildren($('stationOverview').firstElementChild.cloneNode(true));
  $('schemeDialog').showModal();
 };
 $('endCircuit').onclick=()=>$('schemeDialog').close();
 let hidden3=false,wide=false;
 function layout(){
  $('modelPanel').hidden=hidden3;
  $('station').classList.toggle('withModel',!hidden3);
  $('station').classList.toggle('wideModel',wide);
  $('modelExpand').textContent=wide?'Zmenšit':'Zvětšit 3D';
  $('benchDials').hidden=!showGraphs&&(hidden3||wide);
 }
 $('inlineModelToggle').onclick=()=>{hidden3=true;wide=false;layout()};
 $('modelExpand').onclick=()=>{hidden3=false;wide=!wide;layout()};
 $('modelToggle').onclick=()=>{hidden3=false;wide=!wide;view(false)};
 let previousShield=null;
 for(const btn of $('machineViews').children)btn.onclick=()=>{
  for(const item of $('machineViews').children)item.setAttribute('aria-pressed',String(item===btn));
  const shield=$('shield');
  if(btn.id==='rotor3'||btn.id==='pm3'){
   previousShield??=shield.value;
   shield.value=btn.id==='pm3'?(+previousShield||58):Math.max(87,+shield.value);
  }else if(previousShield!==null){
   shield.value=previousShield;previousShield=null;
  }
  layout();stand?.view(btn.id);stand?.shield(+shield.value);
 };
 $('shield').oninput=e=>stand?.shield(+e.target.value);
 $('closer').onclick=()=>stand?.zoom(.85);$('farther').onclick=()=>stand?.zoom(1.16);

 $('newTask').onclick=()=>{
  drive=M.drive();lastTime=null;powered=false;board.power(false);
  $('ib').value=0;$('rb').value=50;$('startTime').value=4;rows=[];board.clear();configure();drawRows();view(false);
 };
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 drawRows();configure();
})();
