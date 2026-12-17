'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=DcEfficiency,S=measurementPlotStyle;
 const [blue,,green,violet,brown]=measurementWireColors;
 const fmt=(v,d=2)=>Number(v).toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d});
 const n=S.number,math=S.math;
 let powered=false,zero=null,point=null,rows=[],showGraphs=false,stand,notice='';
 const sound=measurementAudio($('measurementSound'),'dc');
 let drive=M.drive(),frame=0,lastTime=null;
 function tick(){
  frame=0;
  if(lastTime===null)return;
  if(performance.now()-lastTime<45)frame=requestAnimationFrame(tick);
  else refresh(false,true);
 }
 window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
 const board=mountDcBoard($('board'),()=>{notice='';resetTare();refresh(true)});
 const loadSlider=$('load');
 const setpoints=['ua','ib'];
 function resetTare(){
  zero=null;
 }
 for(const id of setpoints){
  const slider=$(id),number=$(id+'Number');
  slider.oninput=()=>refresh();
  number.onchange=()=>{
   if(number.value!=='')slider.value=number.value;
   refresh();
  };
 }
 try{stand=mountDcStand($('machine'),id=>board.pick(id),{
  position(id){
   const el=$(id);return (el.value-el.min)/(el.max-el.min);
  },
  turn(id,fraction){
   const el=$(id);el.value=+el.min+fraction*(el.max-el.min);el.oninput();
  },
  enabled:()=>!loadSlider.disabled,
  set(value){loadSlider.value=value;applyLoad(true)}
 })}
 catch(error){console.error(error);$('machine').hidden=true;$('modelPanel').querySelector('.modelStage').textContent='Pro zobrazení stojanu je potřeba WebGL.'}
 const plots=[
  {id:'powerPlot',legend:'powerLegend',series:[['input','P_p','W',blue],['output','P','W',green],['torque','M','N\\cdot m',violet]],limit:250,alt:1.75},
  {id:'speedPlot',legend:'speedLegend',series:[['n','n','min^{-1}',blue],['eta','\\eta','',brown]],limit:1600,alt:1}
 ];
 function detail(row){
  const factor=(value,digits)=>value<0?'('+n(value,digits)+')':n(value,digits);
  const sections=[
   ['Nastavení zdrojů','U_a='+n(row.ua,0)+'\\,\\mathrm V,\\quad I_b='+n(row.ib,2)+'\\,\\mathrm A'],
   ['Příkon kotvy','P_p=U_a I_a='+n(row.ua,0)+'\\cdot'+n(row.i,3)+'='+n(row.input)+'\\,\\mathrm W'],
   row.uncorrected?['Moment bez korekce','M=M_s='+n(row.scale,3)+'\\,\\mathrm{N\\cdot m}']:['Moment po korekci','M=M_s-M_k='+n(row.scale,3)+'-'+factor(row.zero,3)+'\\approx'+n(row.torque,3)+'\\,\\mathrm{N\\cdot m}'],
   ['Otáčky','n=U_t/k_t='+n(row.tach,1)+'/0{,}02='+n(row.n,0)+'\\,\\mathrm{min^{-1}}'],
   ['Mechanický výkon','P=M\\pi n/30='+n(row.torque,3)+'\\cdot\\pi\\cdot'+factor(row.n,0)+'/30\\approx'+n(row.output)+'\\,\\mathrm W'],
   ['Účinnost vztažená k příkonu kotvy',!row.input?'P_p=0\\,\\mathrm W,\\quad\\eta=\\text{—}':'\\eta=P/P_p='+n(row.output)+'/'+n(row.input)+'\\approx'+n(row.eta,3)]
  ];
  $('pointCalculations').innerHTML=sections.map(([title,tex])=>'<section><h3>'+title+'</h3>'+math(tex)+'</section>').join('');
  $('pointDetail').showModal();
 }
 // Vyhlazujeme jen čáru. Značky a odkazy do protokolu zůstávají na odečtech.
 function characteristic(coords,color,width){
  const points=coords.filter(([x,y],j)=>!j||x!==coords[j-1][0]||y!==coords[j-1][1]);
  if(points.length<3)return S.polyline(points,color,width);
  // Zohlednit nerovnoměrné rozestupy proudů. Krajní body ponechat pevné.
  const controls=points.map(([x,y],j)=>{
   if(!j||j===points.length-1)return [x,y];
   const [a,u]=points[j-1],[b,v]=points[j+1];
   if(x===a||x===b)return [x,y];
   const linear=u+(v-u)*(x-a)/(b-a);
   return [x,y+.35*(linear-y)];
  });
  const xy=([x,y])=>x.toFixed(2)+' '+y.toFixed(2);
  let d='M'+xy(controls[0]);
  for(let j=1;j<controls.length-1;j++){
   const [x,y]=controls[j],[a,b]=controls[j+1];
   const end=j===controls.length-2?[a,b]:[(x+a)/2,(y+b)/2];
   d+='Q'+xy(controls[j])+' '+xy(end);
  }
  return S.line(d,color,width);
 }
 function chart(def){
  const plot=$(def.id),series=def.series;
  if(!plot.clientWidth||!plot.clientHeight)return;
  const last=series.at(-1),left=series[0],div=S.divisions(plot);
  const current=point?.settled&&!point.overRange&&!point.limited&&point.input>0?point:null;
  const points=current?[...rows,current]:rows;
  const maxOf=(key,min)=>points.reduce((best,p)=>Math.max(best,p[key]),min);
  function vertical(key,min){
   if(!points.some(p=>p[key]<0))return S.ticks(maxOf(key,min),div.rows);
   const both=points.some(p=>p[key]>0);
   const max=points.reduce((best,p)=>Math.max(best,Math.abs(p[key])),min);
   const positive=S.ticks(max,both?Math.max(2,Math.floor(div.rows/2)):div.rows);
   const negative=positive.slice(1).reverse().map(v=>-v);
   return negative.concat(both?positive:[0]);
  }
  const xTicks=S.ticks(maxOf('i',3),div.columns),yTicks=vertical(left[0],def.limit);
  const groups=new Map();
  for(const row of rows){
   const key=[row.ua,row.ib,row.direction,row.demo,row.uncorrected].join('/');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
  }
  const second={ticks:vertical(last[0],def.alt),title:S.title(last[1],last[2]),color:last[3],scale:1};
  const axes=S.axes(plot,xTicks,yTicks,S.title('I_a','A'),S.title(left[1],left[2]),{xScale:1,yScale:1,yColor:left[3]},second);
  let art='';const hit=[];
  for(const [j,[key,tex,,color]] of series.entries()){
   const y=j===series.length-1?axes.y2:axes.y;
   for(const group of groups.values()){
    const sorted=group.filter(row=>key!=='eta'||row.input).sort((a,b)=>a.i-b.i);
    if(!sorted.length)continue;
    const demo=group[0].demo,coords=sorted.map(row=>[axes.x(row.i),y(row[key])]);
    // Pomocný počátek podle grafů P. Pánka. Skutečné I₀ a P₀ zůstávají na svých souřadnicích.
    const first=sorted[0];
    if(first.i>0){
     const origin=key==='n'?first.n:0;
     if(key!=='n'||first.torque===0){
      const start=[axes.x(0),y(origin)];
      art+=S.polyline([start,coords[0]],color,2).replace('<path','<path stroke-dasharray="3 4" opacity=".8"');
      art+='<circle cx="'+start[0]+'" cy="'+start[1]+'" r="4" fill="white" stroke="'+color+'" stroke-width="2"/>';
     }
    }
    const line=characteristic(coords,color,j===0?3.4:2.6);
    art+=(demo?line.replace('<path','<path stroke-dasharray="6 4"'):line);
    for(const [i,[x,v]] of coords.entries()){hit.push({x,y:v,row:sorted[i]});art+=S.marker(x,v,color,sorted[i].i)}
   }
   if(current)art+='<circle cx="'+axes.x(point.i)+'" cy="'+y(point[key])+'" r="7.5" fill="none" stroke="'+color+'" stroke-width="2.6"/>';
  }
  axes.install(art);
  $(def.legend).innerHTML=series.map(([key,tex,,color])=>'<span class="series-key" style="color:'+color+'"><i class="swatch"></i>'+math(tex)+'</span>').join('');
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
  $('entries').innerHTML=rows.map((r,j)=>'<tr data-u="'+j+'" tabindex="0"><td><button data-pick="'+j+'">'+fmt(r.i,3)+'</button></td>'+
    [fmt(r.ua,0),fmt(r.ib,2),fmt(r.torque,3)+(r.uncorrected?' (bez korekce)':''),fmt(r.n,0),fmt(r.input),fmt(r.output),r.input?fmt(r.eta,3):'—'].map(v=>'<td>'+v+'</td>').join('')+
    '<td><button data-delete="'+j+'" aria-label="Odebrat bod">×</button></td></tr>').join('');
  $('undo').disabled=$('clear').disabled=$('export').disabled=!rows.length;
  $('exampleData').textContent=rows.some(r=>r.demo)?'Odebrat ukázku':'Doplnit ukázku';
 }
 function refresh(rewire=false,timed=false){
  const load=+$('load').value;
  const ua=+$('ua').value,ib=+$('ib').value;
  const polarity=board.polarity();
  const now=performance.now(),dt=lastTime===null?0:Math.min(1.5,(now-lastTime)/1000);
  // Ruční odečet platí až do nového odečtu nebo vypnutí zdroje.
  // Ve volném měření se do prvního odečtu používá modelová korekce.
  const uncorrected=zero===null&&$('practiceMachine').value!=='free';
  const connected=powered||board.valid();
  const live=drive.advance(dt,powered,connected?load:0,ua,ib,polarity.direction,uncorrected?0:zero);
  $('brakeValue').textContent=fmt(Math.abs(live.brake))+' N·m';
  live.uncorrected=uncorrected;
  lastTime=live.settled?null:now;
  if(!live.settled&&!frame)frame=requestAnimationFrame(tick);
  point=powered||!live.settled?live:null;
  if(point)point.ib*=polarity.meter;
  if(rewire){
   $('stationOverview').innerHTML=dcCircuit(polarity);
   $('swapArm').disabled=!board.canSwap(0);
   $('swapField').disabled=!board.canSwap(1);
  }
  if(!timed)for(const id of setpoints)$(id+'Number').value=$(id).value;
  $('supplySettings').textContent=fmt(M.ratedPower,0)+' W · '+fmt(M.ratedRpm,0)+' min⁻¹';
  $('stationOverview').querySelector('[data-ua]').textContent='Zdroj kotvy · '+fmt(ua,0)+' V';
  $('stationOverview').querySelector('[data-ib]').textContent='Buzení · '+fmt(ib,2)+' A';
  if(rewire){board.render();stand?.route(board.links())}
  stand?.update(point,load);if(!timed)$('loadNumber').value=load;
  loadSlider.setAttribute('aria-valuetext',load+' %');
  board.readings(point,load);
  setDcWipers($('stationOverview'),load);
  const values=[
   ['Napětí kotvy','U_a',point?.ua??0,1,'V'],['Tachodynamo','U_t',point?.tach??0,2,'V'],
   ['Proud kotvy','I_a',point?.i??0,3,'A'],['Buzení','I_b',point?.ib??0,2,'A'],
   ['Stupnice','M_s',point?.scale??0,3,'N·m']
  ];
  $('live').innerHTML=values.map(([title,name,v,d,unit])=>'<tr><th>'+title+'</th><td>'+math(name)+'</td><td>'+math(n(v,d))+'</td><td>'+unit+'</td></tr>').join('');
  $('extra').innerHTML='<span>'+math('n='+n(point?.n??0,0)+'\\,\\mathrm{min}^{-1}')+'</span><span>'+math('M_k='+(uncorrected?'\\text{—}':n(live.zero,3)+'\\,\\mathrm{N\\cdot m}'))+'</span>';
  const corrected=powered&&!live.overRange?math((uncorrected?'M_s=':'M=')+n(live.torque,3)+'\\,\\mathrm{N\\cdot m}') : math('M=\\text{—}');
  $('extra').insertAdjacentHTML('beforeend','<span>'+corrected+'</span>');
  $('live').rows[2].classList.toggle('above-rating',live.i>M.estimatedRatedCurrent);
  $('extra').firstElementChild.classList.toggle('above-rating',Math.abs(live.n)>M.ratedRpm);
  $('benchDials').innerHTML=[['U_t',point?.tach??0,M.tachRange(live.tach),'V',2],['I_a',point?.i??0,5,'A',3]].map(([label,value,scale,unit,d])=>
   measurementPanel.dial(math(label),{value,scale,unit,signed:unit==='V'},math(n(value,d)+'\\,\\mathrm{'+unit+'}'))).join('');
  const ready=powered&&ua>0&&ib>0&&live.settled&&!live.limited&&!live.overRange;
  const hint=!powered?'':!ib?'Nastav buzení.':!ua?'Zvyš napětí kotvy.':!live.settled?'Počkej na ustálení.':
   live.limited?'Zdroj omezuje proud.':live.overRange?'Moment je mimo stupnici. Sniž zátěž.':
   uncorrected?'Moment bez korekce.':'';
  $('wireHint').textContent=notice||hint||(powered?'Zdroj připojen.':board.status());
  $('load').disabled=$('loadNumber').disabled=!powered;
  $('save').disabled=!powered;
  $('tare').disabled=!ready||load!==0;
  $('tare').textContent=uncorrected?'Odečíst Mₖ':'Znovu odečíst Mₖ';
  $('zeroLoad').disabled=!load;
  $('notice').textContent=notice||hint;
  $('power').textContent=powered?'Vypnout zdroj':'Zapnout zdroj';
  for(const id of ['method','practiceMachine','wireAll','wireUndo','wireClear','wireHelp'])$(id).disabled=powered;
  $('wireUndo').disabled=powered||!board.canUndo();
  $('wireAll').disabled=$('wireHelp').disabled=powered||board.valid();
  $('wireClear').disabled=powered||!board.links().length;
  const stress=Math.max(0,Math.min(1,(live.i-M.estimatedRatedCurrent)/(M.currentLimit-M.estimatedRatedCurrent)));
  sound.set({powered:powered&&ua>0,voltage:live.i/M.readings.at(-1)[0],rpm:Math.abs(live.n),stress});
  if(!timed||live.settled)drawCharts();
 }
 function view(graphs){
  showGraphs=graphs;$('station').hidden=graphs;$('bench').hidden=!graphs;
  $('lab').classList.toggle('practice',!graphs);
  $(graphs?'meters':'protocol').append($('instruments'));
  $(graphs?'settings':'modelPanel').append($('benchDials'));
  $(graphs?'settings':'protocol').append($('controls'),$('notice'),$('actions'));
  $(graphs?'actions':'supply').prepend($('power'));layout();
  $('connectTab').setAttribute('aria-pressed',String(!graphs));$('acGraphs').setAttribute('aria-pressed',String(graphs));
  drawCharts();
 }
 $('connectTab').onclick=()=>view(false);$('acGraphs').onclick=()=>view(true);
 $('power').onclick=()=>{
  if(!powered&&!board.valid()){notice='Nejprve dokonči zapojení podle schématu.';refresh();return}
  powered=!powered;notice='';board.power(powered);
  if(!powered)resetTare();
  refresh(true);
 };
 function initialSources(){
  $('ua').value=0;
  $('ib').value=0;
 }
 $('method').onchange=e=>board.mode(e.target.value);
 $('practiceMachine').onchange=()=>{resetTare();refresh()};
 $('wireAll').onclick=()=>board.fill();$('wireUndo').onclick=()=>board.undo();
 $('wireClear').onclick=()=>board.clear();$('wireHelp').onclick=()=>board.next();
 let dragging=false;
 loadSlider.onpointerdown=e=>{dragging=e.button===0};
 for(const event of ['pointerup','pointercancel','lostpointercapture','blur','keydown'])loadSlider.addEventListener(event,()=>{dragging=false;loadSlider.classList.remove('snapped')});
 loadSlider.oninput=e=>applyLoad(dragging&&e?.isTrusted);
 function applyLoad(snapToReadings){
  if(snapToReadings){
   const stops=M.readings.map(([i])=>100*(i-M.readings[0][0])/(M.readings.at(-1)[0]-M.readings[0][0]));
   const radius=Math.max(.45,100/Math.max(32,loadSlider.clientWidth-16));
   const nearest=stops.reduce((a,b)=>Math.abs(a-loadSlider.value)<Math.abs(b-loadSlider.value)?a:b);
   const snap=Math.abs(nearest-loadSlider.value)<=radius;
   if(snap)loadSlider.value=nearest;
   loadSlider.classList.toggle('snapped',dragging&&snap);
  }
  refresh();
 }
 $('zeroLoad').onclick=()=>{loadSlider.value=0;loadSlider.oninput()};
 $('loadNumber').onchange=e=>{loadSlider.value=e.target.value||loadSlider.value;loadSlider.oninput()};
 $('tare').onclick=()=>{if(point){zero=point.scale;refresh()}};
 $('save').onclick=()=>{if(point&&!$('save').disabled){rows.push({...point,demo:false});drawRows();drawCharts()}};
 $('exampleData').onclick=()=>{
  if(rows.some(r=>r.demo))rows=rows.filter(r=>!r.demo);
  else rows.push(...M.readings.map(row=>({...M.evaluate(row),demo:true})));
  drawRows();view(true);
 };
 bindMeasurementRows($('records'),row=>{const point=rows[+row.dataset.u];if(point)detail(point)},row=>{rows.splice(+row.dataset.u,1);drawRows();drawCharts()});
 $('undo').onclick=()=>{rows.pop();drawRows();refresh()};
 $('clear').onclick=()=>{rows=[];drawRows();drawCharts()};
 $('export').onclick=()=>{
  const keys=['i','scale','tach','zero','torque','n','input','output','eta','ua','ib'];
  const header='Původ;I [A];Mₛ [N·m];Uₜ [V];Mₖ [N·m];M [N·m];n [min⁻¹];Pₚ [W];P [W];η [–];Uₐ [V];Iᵦ [A]';
  const csv=[header,...rows.map(row=>[row.demo?'Ukázka':'Simulace',...keys.map(k=>(k==='zero'&&row.uncorrected)||(k==='eta'&&!row.input)?'':String(+row[k].toFixed(6)).replace('.',','))].join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='ucinnost-stejnosmerneho-motoru.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 };
 $('swapArm').onclick=()=>board.reverse(0);
 $('swapField').onclick=()=>board.reverse(1);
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
  const cut=$('showField').getAttribute('aria-pressed')==='true';
  $('modelExpand').textContent=wide?'Zmenšit':cut?'Zvětšit':'Zvětšit 3D';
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
   shield.value=btn.id==='pm3'?previousShield:Math.max(87,+shield.value);
  }else if(previousShield!==null){
   shield.value=previousShield;previousShield=null;
  }
  const cut=btn.id==='showField';
  $('machine').hidden=$('view3').hidden=cut;
  $('rotorSection').toggleAttribute('hidden',!cut);
  $('fieldKey').hidden=!cut;
  $('modelTitle').textContent=cut?'Pole generátoru PMSM':'Soustrojí';
  $('inlineModelToggle').textContent=cut?'Skrýt':'Skrýt 3D';
  layout();stand?.view(btn.id);stand?.shield(+shield.value);
 };
 $('shield').oninput=e=>stand?.shield(+e.target.value);
 $('closer').onclick=()=>stand?.zoom(.85);$('farther').onclick=()=>stand?.zoom(1.16);
 $('newTask').onclick=()=>{if($('gripSection').getAttribute('aria-pressed')==='true')$('gripSection').click();drive=M.drive();lastTime=null;powered=false;board.power(false);$('load').value=0;initialSources();resetTare();rows=[];board.clear();if($('method').value==='auto')board.fill();drawRows();view(false);refresh(true)};
 // Při návratu k ustálenému stroji neběží časovač, ale zvuk se musí obnovit.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 initialSources();resetTare();drawRows();refresh(true);
})();
