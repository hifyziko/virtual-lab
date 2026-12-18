'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=Dynamo,S=measurementPlotStyle;
 const [blue,,green]=measurementWireColors;
 const fmt=(v,d=2)=>Number(v).toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d});
 const n=S.number,math=S.math;
 let run=1;
 const runMark=id=>['●','■','◆','▲'][(id-1)%4];
 let direction=1,powered=false,closed=false,k=0,point=null,rows=[],showGraphs=false,stand,notice='';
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
  $('pointTitle').textContent=(row.demo?'Ukázka':'Řada '+row.run)+' · '+M.excitation[+(row.k>=3)]+' buzení · '+labels[row.k%3].toLowerCase();
  const sections=[
   ...(row.rb!=null?[['Zařazený odpor reostatu',n(row.rb,1)+'\\,\\%']]:[]),
   ['Pracovní bod','n='+n(row.n,0)+'\\,\\mathrm{min}^{-1},\\quad U_0='+n(row.u0,2)+'\\,\\mathrm{V}'],
   ['Úbytek napětí','\\Delta U=U_0-U='+n(row.u0,2)+'-'+n(row.u,2)+'='+n(row.drop,2)+'\\,\\mathrm V'],
   ['Výkon zátěže','P=UI='+n(row.u,2)+'\\cdot '+n(row.i,3)+'\\approx '+n(row.p,2)+'\\,\\mathrm W'],
   ['Odpor zátěže',!row.load?'I=0,\\quad R_z\\to\\infty':row.i?'R_z=\\frac{U}{I}=\\frac{'+n(row.u,2)+'}{'+n(row.i,3)+'}\\approx '+n(row.r,2)+'\\,\\Omega':'I=0,\\quad R_z\\ \\text{nelze určit z odečtů}']
  ];
  if(!row.demo&&$('curveMode').value==='fit'){
   const fit=M.linearFit(rows.filter(r=>M.seriesKey(r)===M.seriesKey(row)));
   if(fit)sections.push(['Lineární proložení řady','U='+n(fit.intercept,2)+'\\,\\mathrm V'+(fit.slope<0?'-':'+')+n(Math.abs(fit.slope),3)+'\\,\\Omega\\,|I|']);
   else sections.push(['Lineární proložení řady','\\text{Ulož dva body s různým proudem.}']);
  }
  $('pointCalculations').innerHTML=sections.map(([title,tex])=>'<section><h3>'+title+'</h3>'+math(tex)+'</section>').join('');
  $('pointDetail').showModal();
 }

 function chart(def){
  const plot=$(def.id);if(!plot.clientWidth||!plot.clientHeight)return;
  const reverse=[...rows,point].some(r=>r&&r.k>=def.offset&&r.k<def.offset+3&&r.u<0);
  const ticks=reverse?[-120,-80,-40,0,40,80,120]:[0,20,40,60,80,100,120];
  const axes=S.axes(plot,[0,2,4,6,8,10],ticks,S.title(reverse?'|I|':'I','A'),S.title('U','V'),{xScale:1,yScale:1});
  let art='';const hit=[],groups=new Map();
  for(const row of rows){
   if(row.k<def.offset||row.k>=def.offset+3)continue;
   const key=M.seriesKey(row);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
  }
  for(const group of groups.values()){
   // Řadit podle polohy jezdce. Za maximem se proud vrací k menším hodnotám.
   group.sort((a,b)=>a.load-b.load);
   const coords=group.map(r=>[axes.x(Math.abs(r.i)),axes.y(r.u)]),first=group[0],color=colors[first.k%3];
   art+='<g data-run="'+(first.run??'demo')+'">';
   if(coords.length>1){
    const mode=first.demo?'smooth':$('curveMode').value;
    let points=coords;
    if(mode==='smooth')points=Array.from({length:16*(coords.length-1)+1},(_,j)=>M.curve(coords,j/16));
    if(mode==='fit'){
     const fit=M.linearFit(group);
     points=fit?[fit.min,fit.max].map(i=>[axes.x(i),axes.y(fit.intercept+fit.slope*i)]):[];
    }
    const line=S.polyline(points,color,2.4);
    art+=first.demo?line.replace('<path','<path stroke-dasharray="7 5"'):line;
   }
   for(const [j,[x,y]] of coords.entries()){
    hit.push({x,y,row:group[j]});
    const shape=first.demo?0:(first.run-1)%4;
    if(!shape)art+=S.marker(x,y,color,group[j].i);
    else{
     const path=['','M-5 -5H5V5H-5Z','M0 -7L7 0L0 7L-7 0Z','M0 -7L6 5H-6Z'][shape];
     art+='<path transform="translate('+x+' '+y+')" d="'+path+'" stroke="white" stroke-width="1.6" fill="'+color+'"/>';
    }
   }
   art+='</g>';
  }
  if(powered&&point.k>=def.offset&&point.k<def.offset+3)art+='<circle cx="'+axes.x(Math.abs(point.i))+'" cy="'+axes.y(point.u)+'" r="7.5" fill="white" stroke="'+colors[point.k%3]+'" stroke-width="2.6"/>';
  axes.install(art);
  $(def.legend).innerHTML=labels.map((s,i)=>'<span class="series-key" style="color:'+colors[i]+'"><i class="swatch"></i>'+s+'</span>').join('');
  plot.hit=e=>{
   const box=plot.getBoundingClientRect(),x=(e.clientX-box.x)*plot.clientWidth/box.width,y=(e.clientY-box.y)*plot.clientHeight/box.height;
   let closest=null,distance=14;
   for(const p of hit){const d=Math.hypot(x-p.x,y-p.y);if(d<distance||(d===distance&&p.row.run===run)){distance=d;closest=p.row}}
   return closest;
  };
 }
 function drawCharts(){if(showGraphs)plots.forEach(chart)}
 $('curveMode').onchange=drawCharts;
 for(const def of plots)bindMeasurementPlot($(def.id),e=>$(def.id).hit?.(e)??null,()=>{},detail);
 new ResizeObserver(drawCharts).observe($('charts'));
 function drawRows(){
  const count=rows.filter(row=>row.run===run).length;
  $('runLabel').textContent=runMark(run)+' Řada '+run;
  $('newRun').disabled=!count;
  $('save').textContent=count?'Uložit ('+count+')':'Uložit';

  $('entries').innerHTML=rows.map((r,j)=>'<tr data-u="'+j+'" tabindex="0"><td>'+(r.demo?'–':runMark(r.run)+' '+r.run)+'</td><td>'+M.excitation[+(r.k>=3)]+'</td><td>'+['—','kp','pkp'][r.k%3]+'</td><td><button data-pick="'+j+'">'+fmt(r.i,3)+'</button></td>'+
    [fmt(r.u),r.load?fmt(r.r):'∞',fmt(r.p),fmt(r.drop)].map(v=>'<td>'+v+'</td>').join('')+
    '<td><button data-delete="'+j+'" aria-label="Odebrat bod">×</button></td></tr>').join('');
  $('undo').disabled=$('clear').disabled=$('export').disabled=!rows.length;
  $('exampleData').textContent=rows.some(r=>r.demo)?'Odebrat ukázku':'Doplnit ukázku';
 }
 function drawCircuit(){
  const markup=dynamoCircuit(k,board.links(),$('method').value,board.selection(),direction);
  $('stationOverview').innerHTML=markup;
  if($('schemeDialog').open)$('stationDiagram').innerHTML=markup;
 }
 function updateCircuit(root,signals){
  setDynamoIndications(root,signals);
  setDcWipers(root,point.setting);
  setDynamoRb(root,point.rb);
  root.querySelector('[data-contact]').setAttribute('d',closed?'M831 105H933':'M831 105L923 58');
 }
 function refresh(rewire=false,timed=false){
  const load=+$('load').value;

  const now=performance.now(),dt=lastTime===null?0:(now-lastTime)/1000;
  const field=+$('ib').value,rb=+$('rb').value,fixed=$('fixedSpeed').checked;
  let net=M.circuit(k,board.links(),closed,direction);
  if(powered&&((net.short&&(k>=3||field>0&&net.excitation))||(net.sourceShort&&field>0))){
   notice=net.short?'Zkrat kotvy. Ochrana odpojila pohon.':'Zkrat zdroje buzení. Ochrana vypnula zdroj.';
   powered=false;closed=false;rewire=true;
   net=M.circuit(k,board.links(),closed,direction);
   $('wireHint').animate?.([{opacity:1},{opacity:.25},{opacity:1}],{duration:480,iterations:2});
  }
  const reference=M.connectedPoint(net,load,field,1400,rb,closed);
  const live=drive(dt,powered,+$('startTime').value,reference.p,fixed);
  lastTime=live.settled?null:now;
  if(!live.settled&&!frame)frame=requestAnimationFrame(tick);
  const locked=powered||live.n>0;
  board.power(locked);
  point=M.connectedPoint(net,load,field,live.n,rb,closed);
  Object.assign(point,{ramp:live.ramp,settled:live.settled,fixed,direction,excitation:net.excitation});
  if(rewire||(!locked&&timed)){
   board.render();stand?.route(board.links());drawCircuit();
  }
  for(const id of setpoints)if(document.activeElement!==$(id+'Number'))$(id+'Number').value=$(id).value;
  stand?.update(point);board.readings(point);
  const signals=M.indications(k,net,point,closed?net:M.circuit(k,board.links(),true,direction));
  updateCircuit($('stationOverview'),signals);
  if($('schemeDialog').open)updateCircuit($('stationDiagram'),signals);
  const values=[
   ['Otáčky','n',point.n,0,'min⁻¹'],['Naprázdno','U_0',point.u0,1,'V'],
   ['Napětí','U',point.u,2,'V'],['Proud','I',point.i,3,'A'],['Výkon','P',point.p,1,'W']
  ];
  $('live').innerHTML=values.map(([title,name,v,d,unit])=>'<tr><th>'+title+'</th><td>'+math(name)+'</td><td>'+math(n(v,d))+'</td><td>'+unit+'</td></tr>').join('');

  $('extra').innerHTML='<span>'+math('R_z='+(point.load?n(point.r,2)+'\\,\\Omega':'\\infty'))+'</span><span>'+math('\\Delta U='+n(point.drop,2)+'\\,\\mathrm V')+'</span>';
  $('benchDials').innerHTML=[['U',point.voltmeter,120,'V',2],['I',point.ammeter,10,'A',3]].map(([label,value,scale,unit,d])=>
   measurementPanel.dial(math(label),{value,scale,unit,signed:true},math(n(value,d)+'\\,\\mathrm{'+unit+'}'))).join('');
  let hint='';
  if(!powered&&live.n>0)hint='Doběh soustrojí';
  else if(powered&&live.ramp<1)hint='Rozběh · '+fmt(live.ramp*100,0)+' %';
  else if(powered&&!live.settled)hint='Ustalování otáček';
  else if(powered&&k<3&&!field)hint='Nastav buzení.';
  $('wireHint').textContent=notice||hint||(powered?'Pohon v chodu.':board.status());
  $('notice').textContent=notice||hint;
  $('power').textContent=powered?'Zastavit pohon':'Spustit pohon';
  $('startTime').disabled=$('startTimeNumber').disabled=locked;
  $('knifeOpen').setAttribute('aria-pressed',String(!closed));
  $('knifeClosed').setAttribute('aria-pressed',String(closed));
  $('save').disabled=!powered;
  $('nextPoint').disabled=!powered||!closed||load>=100;
  $('phaseOrder').disabled=locked;
  $('phaseOrder').textContent=direction>0?'L1 L2 L3':'L1 L3 L2';
  $('swapField').disabled=!board.links().some(edge=>edge.includes('F1')||edge.includes('F2'));
  $('wireHelp').hidden=$('method').value!=='guided';
  $('wireAll').hidden=$('method').value==='manual';
  $('reverse').disabled=!board.links().some(edge=>edge.includes('D1')||edge.includes('D2'));
  $('wireUndo').disabled=!board.canUndo();
  $('wireAll').disabled=$('wireHelp').disabled=board.valid();
  $('wireClear').disabled=!board.links().length;
  sound.set({powered:locked,voltage:live.ramp*(.16+.94*point.effort),rpm:Math.abs(point.n),stress:point.stress});
  drawCharts();
 }
 function view(graphs){
  showGraphs=graphs;$('station').hidden=graphs;$('bench').hidden=!graphs;
  $('lab').classList.toggle('practice',!graphs);
  $(graphs?'meters':'protocol').append($('instruments'));
  $(graphs?'settings':'modelPanel').append($('benchDials'));
  $(graphs?'settings':'protocol').append($('controls'),$('notice'),$('actions'));
  $(graphs?'actions':'supply').prepend($('power'));
  if(graphs)$('meters').append($('knife'));else $('supply').before($('knife'));
  layout();
  $('connectTab').setAttribute('aria-pressed',String(!graphs));$('acGraphs').setAttribute('aria-pressed',String(graphs));
  drawCharts();
 }
 $('connectTab').onclick=()=>view(false);$('acGraphs').onclick=()=>view(true);
 $('fixedSpeed').onchange=()=>refresh();
 $('phaseOrder').onclick=()=>{direction*=-1;refresh(true)};
 $('swapField').onclick=()=>board.swap('F');
 $('power').onclick=()=>{
  powered=!powered;notice='';board.power(powered);
  refresh(true);
 };
 function configure(){
  k=3*+$('practiceMachine').value + +$('series').value;
  $('ib').parentElement.hidden=k>=3;
  board.configure(k);notice='';closed=false;loadSlider.value=M.stops(k)[1].toFixed(2);
  refresh(true);
 }
 $('series').onchange=$('practiceMachine').onchange=configure;
 $('reverse').onclick=()=>board.swap('D');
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
 $('knifeOpen').onclick=()=>{if(closed)toggleKnife()};
 $('knifeClosed').onclick=()=>{if(!closed)toggleKnife()};
 $('newRun').onclick=()=>{run++;drawRows();drawCharts()};
 $('save').onclick=()=>{if(point&&!$('save').disabled){rows.push({...point,run,demo:false});drawRows();drawCharts()}};
 $('exampleData').onclick=()=>{
  if(rows.some(r=>r.demo))rows=rows.filter(r=>!r.demo);
  else rows.push(...M.examples());
  drawRows();view(true);
 };
 bindMeasurementRows($('records'),row=>{const point=rows[+row.dataset.u];if(point)detail(point)},row=>{rows.splice(+row.dataset.u,1);drawRows();drawCharts()});
 $('undo').onclick=()=>{rows.pop();drawRows();refresh()};
 $('clear').onclick=()=>{rows=[];run=1;drawRows();drawCharts()};
 $('export').onclick=()=>{
  const keys=['n','field','rb','setting','u0','i','u','r','p','drop'];
  const header='Původ;Řada;Zapojení;K;n [min⁻¹];Cizí buzení [%];Budicí reostat [%];Jezdec zátěže [%];U0 [V];I [A];U [V];Rz [Ω];P [W];ΔU [V]';
  const csv=[header,...rows.map(row=>[row.demo?'Ukázka':'Simulace',row.run??'',M.names[row.k],(row.closed??!!row.load)?'sepnut':'rozepnut',...keys.map(k=>{
   const value=k==='setting'?row.setting??row.load:row[k];
   return value===null?'':Number.isFinite(value)?String(+value.toFixed(6)).replace('.',','):'∞';
  })].join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='zatezovani-dynama.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 };
 for(const root of [$('stationOverview'),$('stationDiagram')]){
  root.onclick=e=>{
   const terminal=e.target.closest('[data-terminal]'),wire=e.target.closest('[data-link]');
   if(terminal)board.pick(terminal.dataset.terminal);
   else if(wire)board.remove(+wire.dataset.link);
   else if(e.target.closest('[data-contact-toggle]'))toggleKnife();
   else if(root===$('stationOverview'))$('whole').click();
  };
  root.onkeydown=e=>{
   if(e.target.closest('[data-terminal]')&&['Enter',' '].includes(e.key)){
    e.preventDefault();board.pick(e.target.closest('[data-terminal]').dataset.terminal);
   }
  };
 }
 $('whole').onclick=()=>{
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
   shield.value=btn.id==='pm3'?0:Math.max(87,+shield.value);
  }else if(previousShield!==null){
   shield.value=previousShield;previousShield=null;
  }
  layout();stand?.view(btn.id);stand?.shield(+shield.value);
 };
 $('shield').oninput=e=>stand?.shield(+e.target.value);
 $('closer').onclick=()=>stand?.zoom(.85);$('farther').onclick=()=>stand?.zoom(1.16);

 $('newTask').onclick=()=>{
  drive=M.drive();lastTime=null;powered=false;direction=1;notice='';board.power(false);
  $('fixedSpeed').checked=false;$('ib').value=0;$('rb').value=5;$('startTime').value=4;rows=[];run=1;board.clear();configure();drawRows();view(false);
 };
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 drawRows();configure();
})();
