(()=>{'use strict';
 const $=id=>document.getElementById(id),M=SyncStability,K=SyncMath,deg=180/Math.PI,colors={blue:'#346fc0',gold:'#a76914',green:'#007e6c',field:'#863f93',red:'#b94730',grid:'#e1e9e5'},fmt=(x,n=2)=>x.toFixed(n).replace('.','{,}');
 let run,t=0,playing=false,last=0,lastDraw=0,graphView=false,curveRange='halfCurve';
 const period=2*Math.PI;
 const wrapAngle=b=>b-period*Math.floor(b/period);
 const tex=(id,s)=>K.set($(id),s),label=(x,y,s,c='#19313b',size=15,w=160)=>K.label(x,y,s,c,size,w);
 const compact=()=>document.documentElement.hasAttribute('data-compact-lesson');
 const chartLabel=(x,y,s,c='#19313b',size=15,w=160)=>{
  const scale=parseFloat(getComputedStyle($('experiment').closest('main')).getPropertyValue('--module-scene-scale'))||1;
  return label(x,y,s,c,Math.min(34,Math.max(size,11/scale)),w);
 };
 const line=(x,y,u,v,c=colors.grid,dash='')=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="1.4" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const svgTrace=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
 const path=(points,c,width=2.4)=>`<path d="${svgTrace(points)}" fill="none" stroke="${c}" stroke-width="${width}"/>`;
 const nSync=60*M.f; // Mechanical rpm for the displayed two-pole generator.
 const controls=['p1','dp','H','k','D'];
 let comparison;
 function comparisonFor(p){
  const key=[p.p1,p.dp,p.k,p.H,p.D].join('/');
  if(comparison?.key===key)return comparison;
  // Solve the same input with and without the field transient. The
  // checkbox selects a trajectory, never the plot bounds or the time base.
  const solve=(induction,min)=>M.simulate({...p,induction},.001,M.maxDuration,min);
  let live=solve(true);
  const fixed=solve(false,live.end);
  if(live.end<fixed.end&&live.lossTime===null)live=solve(true,fixed.end);
  const pair=[live,fixed],end=Math.max(live.end,fixed.end);
  const tickTime=[.5,1,2,2.5,5,10,15,20].find(step=>end<=7*step)||20;
  const timeSpan=Math.ceil(end/tickTime)*tickTime;
  const bounds=pair.map(swingWindow);
  const detail={left:Math.min(...bounds.map(r=>r.left)),right:Math.max(...bounds.map(r=>r.right)),
   low:Math.min(...bounds.map(r=>r.low)),high:Math.max(...bounds.map(r=>r.high))};
  const samples=pair.flatMap(r=>r.samples),angles=samples.map(s=>s.b*deg);
  if(live.a.b2!=null)angles.push(live.a.b2*deg);
  const lowAngle=Math.min(...angles),highAngle=Math.max(...angles),slip=pair.some(r=>r.lossTime!=null);
  const grid=slip?30:[1,2,5,10,15,30].find(v=>highAngle-lowAngle<=10*v)||30;
  const minB=slip?0:Math.max(0,grid*(Math.floor(lowAngle/grid)-1));
  const maxB=minB+2*grid*Math.max(1,Math.ceil((highAngle+grid-minB)/(2*grid)));
  const speed=Math.max(...samples.map(s=>Math.abs(s.v*nSync)));
  const maxV=speed<10?Math.max(2,Math.ceil(speed)):Math.ceil(speed/10)*10;
  const currents=live.samples.map(s=>s.ib);
  // Along the positive half-cycle the power is monotone in field current.
  const extrema=[Math.min(...currents),Math.max(...currents)];
  const powers=extrema.flatMap(ib=>Array.from({length:181},(_,j)=>M.staticPower(ib,j*Math.PI/180)));
  const current={low:Math.min(...powers),high:Math.max(...powers)};
  const peak=Math.max(live.a.peakLimit.pe,live.a.p2,current.high,M.staticLimit(1).pe);
  const deviation=Math.max(...currents.map(i=>Math.abs(i-p.k)*100));
  const axes={tickTime,timeSpan,detail,minB,maxB,maxV,
   currentMin:Math.floor(Math.min(0,current.low+1e-8)*10)/10,currentMax:1.10*peak,
   periodLimit:1.09*Math.max(peak,-current.low),
   deltaMax:[5,10,20,30,50,75,100,125,150,200,250,300,400,500,600,800].find(v=>v>=deviation)||Math.ceil(deviation)};
  comparison={key,live,fixed,axes};
  return comparison;
 }
 function prepare(event){
  const p=Object.fromEntries(controls.map(id=>[id,+$(id).value]));
  // Constrain the two sliders to the rising branch of the *static*
  // characteristic with external reactance included in both axes.
  const margin=1e-6;
  let lo=.5,hi=2;
  for(let i=0;i<36;i++){
   const k=(lo+hi)/2;
   if(M.staticLimit(k).pe<p.p1+margin)lo=k;else hi=k;
  }
  // Keep the textbook preset at full precision. A manual drag or arrow
  // key should reliably reach whole percentages such as 100 and 120.
  const minimumPercent=Math.ceil(hi*100-1e-8);
  if(event?.target?.id==='k'){
   p.k=Math.max(minimumPercent,Math.round(p.k*100))/100;
   $('k').value=String(p.k);
  }
  $('k').min=String(Math.min(minimumPercent/100,p.k));
  $('p1').max=(Math.min(120,Math.floor(100*(M.staticLimit(p.k).pe-margin)))/100).toFixed(2);
  p.induction=$('induction').checked;
  p.damper=$('damper').checked;
  if(!p.damper)p.D=0;
  $('D').disabled=!p.damper;
  const {live,fixed,axes:bounds}=comparisonFor(p);
  run={...(p.induction?live:fixed),detail:bounds.detail,p};
  prepareFirstSwing();
  t=['k','induction','damper','D','dp'].includes(event?.target?.id)?Math.min(t,run.end):0;
  playing=playing&&event?.target?.id==='induction'&&t<run.end;
  last=lastDraw=0;
  for(const id of controls)tex(id+'Out',id==='k'?fmt(p.k*100,Math.abs(p.k*100-Math.round(p.k*100))>1e-6?2:0)+'\\,\\%':fmt(p[id],id==='D'?0:id==='dp'?3:2)+(id==='H'?'\\,\\mathrm{s}':''));
  $('dp').setAttribute('aria-valuetext',p.dp.toFixed(3).replace('.',','));
  $('k').setAttribute('aria-valuetext',+(p.k*100).toFixed(2)+' %');
  tex('characteristic','P_{\\max}/S_{\\mathrm N}='+fmt(run.a.peakLimit.pe,3));
  $('reference').hidden=p.k===1;
  $('time').max=run.end;
  $('settled').disabled=!p.dp||run.settledTime==null;
  $('settled').title=!p.dp?'Při nulovém skoku je stroj už v rovnováze.':
   run.settledTime!=null?'Přejít k ustálenému chodu':
   run.lossTime!=null?'Rotor ztrácí synchronismus.':
   run.a.noEquilibrium?'Pro nový příkon chybí stabilní rovnováha.':
   !p.induction&&!p.D?'Při stálém proudu bez klece se kývání netlumí.':'V tomto záznamu se stroj ještě neustálil.';
  draw();
 }
 function machine(q){
  // On the symmetric two-pole rotor, reversing field current exchanges
  // both pole labels and the winding marks. The shaft axis stays at q.b.
  const magneticAxis=q.b+(q.ib<0?Math.PI:0);
  const s={...SyncPrinciple.create(),type:'smooth',excitation:true,excitationLevel:Math.abs(q.ib),rotor:magneticAxis,field:0,fieldOmega:0,omega:M.ws*q.v,damper:run.p.damper};let svg=SyncMachineArt(s,false,{axes:false,forces:false,driveLabel:'ref.'},'');
  const C=280,Y=267,r=159,end=Math.min(Math.PI,q.b),x=C+r*Math.cos(end),y=Y-r*Math.sin(end);
  svg+=line(C,Y,C+170,Y,colors.green)+line(C,Y,C+113*Math.cos(q.b),Y-113*Math.sin(q.b),colors.gold);
  if(q.b>0&&q.b<Math.PI)svg+=`<path d="M${C+r} ${Y}A${r} ${r} 0 0 0 ${x} ${y}" fill="none" stroke="${colors.gold}" stroke-width="2"/>`+label(C+180*Math.cos(end/2),Y-180*Math.sin(end/2),'\\beta',colors.gold,19,60);
  $('machine').innerHTML=svg;K.svg($('machine'));
 }
 // A damped machine can settle beyond its first local maximum. Include
 // the slow drift of the operating point in the fixed automatic detail.
 function swingWindow(run){
  const {a,swing}=run;
  const pts=run.p.induction&&!run.lossTime?run.samples:swing.points;
  const angles=pts.map(s=>s.b),values=pts.map(s=>s.pe);
  if(!a.noEquilibrium&&!run.lossTime)angles.push(a.b2);
  const start=Math.min(...angles),end=Math.max(...angles),span=end-start;
  const left=Math.max(0,start-.13*span),right=Math.min(Math.PI,end+.14*span);
  const low=Math.min(a.p1,...values),high=Math.max(a.p2,...values);
  return {left,right,low:low-.15*(high-low),high:high+.16*(high-low)};
 }
 function tickSpacing(span,count){
  const step=span/count,base=10**Math.floor(Math.log10(step));
  return [1,2,2.5,5,10].find(v=>v*base>=step)*base;
 }
 // A single reference for the two lobes of the first forward motion.
 // The small projection stops at reversal (or at the second load crossing).
 // Only the explicit explanation may show the result before the first turn.
 let emphasis=0;
 function setEmphasis(id){
  emphasis=id;
  for(const [key,n] of [['explainOne',1],['explainTwo',2],['compareAreas',3]])$(key).setAttribute('aria-pressed',String(n===id));
 }
 function prepareFirstSwing(){
  const {p,a,swing}=run,all=swing.points;
  const cross=all.findIndex((s,i)=>i>0&&s.pe===a.p2&&all[i-1].pe<a.p2&&all[i+1]?.pe>a.p2);
  const next=all.findIndex((s,i)=>i>cross&&s.pe===a.p2&&s.s2>0&&all[i+1]?.pe<a.p2);
  const end=next>=0?next:all.length-1,pts=all.slice(0,end+1),finish=pts.at(-1);
  const two=cross>0&&finish.s2>0;
  const b0=pts[0].b,b1=finish.b;
  const values=pts.map(s=>s.pe),low=Math.min(a.p2,...values),high=Math.max(a.p2,...values);
  const dx=b1-b0||1,dy=high-low||1;
  const gain=two?pts.slice(0,cross+1):pts,brake=two?pts.slice(cross):[];
  run.first={finish,two,gain,brake,equal:two?pts[cross]:null};
  setEmphasis(0);
  const precision=finish.s1>0&&finish.s1<.001?6:4;
  tex('firstAmount','S_1='+fmt(finish.s1,precision));
  tex('secondAmount','S_2='+fmt(finish.s2,precision));
  $('explainOne').disabled=!p.dp;
  $('explainTwo').disabled=!two;
  $('compareAreas').disabled=!two;
  $('gainCaption').textContent=!p.dp?'Příkon se nemění.':'Hřídel dodává více, než generátor předává síti.';
  $('brakeCaption').textContent=two?'Generátor předává síti více, než dodává hřídel.':'Výkon do sítě nepřevýší příkon.';
  const balance=finish.s1-finish.s2-finish.sd;
  const relation=!p.dp?'S_1=S_2=0':next>=0||!swing.turn?
   'S_1-S_2'+(p.D?'-S_D':'')+'='+fmt(Math.max(0,balance),precision):
   p.D?'S_1=S_2+S_D,\\quad S_D='+fmt(finish.sd,precision):'S_1=S_2';
  tex('firstRelation',relation);
  $('firstResult').textContent=!p.dp?'Bez výkyvu':next>=0?'Po druhém průsečíku rotor znovu zrychluje.':
   swing.turn?'V obratu má rotor synchronní otáčky.':finish.b>=Math.PI-1e-7?'Do půl otáčky se rotor neobrátil.':'Do konce záznamu bez obratu.';
  for(const [key,focus,w,h] of [['gainPicture',1,180,81],['brakePicture',2,180,81]]){
   const X=b=>8+(w-16)*(b-b0)/dx,Y=pe=>h-7-(h-14)*(pe-low)/dy;
   const base=Y(a.p2),map=s=>[X(s.b),Y(s.pe)];
   let picture=line(1,base,w-1,base,colors.red,'5 3');
   if(p.dp){
    const fill=(data,num,color)=>{
     const vertices=[[X(data[0].b),base],...data.map(map),[X(data.at(-1).b),base]];
     return '<path data-first-lobe="'+num+'" d="'+svgTrace(vertices)+'Z" fill="'+color+'" opacity="'+(num===focus?'.95':'.20')+'"/>';
    };
    picture=fill(gain,1,'#eac58c')+(two?fill(brake,2,'#81c7bb'):'')+picture;
    picture+=path(pts.map(map),colors.field,2.4);
    if(two)picture+='<circle cx="'+X(pts[cross].b)+'" cy="'+base+'" r="3" fill="#b9482b" stroke="white"/>';
   }
   $(key).innerHTML=picture;
  }
 }
 // Reveal only points reached so far. The first energy exchange stops
 // at reversal or renewed acceleration, even on a later pole slip.
 function firstAtCursor(){
  const {first}=run;
  if(graphView||t>=first.finish.t)return first;
  const finish=M.swingAt(run,t);
  const partial=points=>points.filter(s=>s.t<t).concat(finish);
  if(!first.equal||t<=first.equal.t)return {gain:partial(first.gain),brake:[],finish};
  return {gain:first.gain,brake:partial(first.brake),finish};
 }
 function showAreas(id){
  if(!run.p.dp||id!==1&&!run.first.two)return;
  curveRange='detailCurve';manualView=null;axes.detail=run.detail;
  setEmphasis(id);draw();
 }
 // The regular scales are the same even across presets. Only explicit
 // view controls may fit a new frame to a simulation or change its zoom.
 const standardAxes={currentMin:0,currentMax:1.2,periodLimit:1.2,
  timeSpan:60,tickTime:10,minB:30,maxB:90,maxV:10,deltaMax:30};
 let axes={...standardAxes},manualView=null,powerPlot,timeView=null,timePlot;
 function selectRange(id){
  setEmphasis(0);curveRange=id;manualView=null;
  if(id==='detailCurve'&&run.p.dp)axes.detail=run.detail;
  draw();
 }
 function fitAxes(){
  const {detail}=comparison.axes;
  axes={...comparison.axes,detail:run.p.dp?detail:axes.detail};
  if(M.at(run,t).b>Math.PI)curveRange='wholeCurve';
  manualView=timeView=null;
  draw();
 }
 function zoomTime(event){
  if(graphView||!timePlot||!event.deltaY||event.ctrlKey||event.metaKey)return;
  const {width,left,right,from,to}=timePlot;
  const box=$('history').getBoundingClientRect();
  const x=(event.clientX-box.left)*width/box.width;
  if(x<left||x>right)return;
  event.preventDefault();
  const f=(x-left)/(right-left),anchor=from+f*(to-from);
  const delta=event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?240:1);
  const span=Math.min(M.maxDuration,Math.max(.1,(to-from)*Math.exp(Math.max(-.55,Math.min(.55,delta*.002)))));
  const start=Math.max(0,Math.min(anchor-f*span,M.maxDuration-span));
  timeView={from:start,to:start+span};
  draw();
 }
 function zoomPower(event){
  if(!powerPlot||!event.deltaY||event.ctrlKey||event.metaKey)return;
  const {width,height,left,right,top,bottom,x0,x1,ymin,ymax}=powerPlot;
  const source=powerPlot;
  const bounds=$('power').getBoundingClientRect();
  const x=(event.clientX-bounds.left)*source.width/bounds.width;
  const y=(event.clientY-bounds.top)*source.height/bounds.height;
  if(!(x>=source.left&&x<=source.right&&y>=source.top&&y<=source.bottom))return;
  event.preventDefault();
  const fx=(x-source.left)/(source.right-source.left),fy=(source.bottom-y)/(source.bottom-source.top);
  const anchorB=source.x0+fx*(source.x1-source.x0),anchorP=source.ymin+fy*(source.ymax-source.ymin);
  const delta=event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?240:1);
  const dx=x1-x0,dy=ymax-ymin;
  const factor=Math.max(.05/deg/dx,.002/dy,Math.exp(Math.max(-.55,Math.min(.55,delta*.002))));
  const span=dx*factor;
  if(span>=period-1e-9){
   manualView={x0:0,x1:period,ymin:-axes.periodLimit,ymax:axes.periodLimit};
  }else{
   // Keep the angle and power under the pointer fixed, except at the limits.
   const start=Math.min(period-span,Math.max(0,anchorB-fx*span));
   const limit=Math.max(axes.periodLimit,-ymin,ymax);
   const rise=Math.min(2*limit,dy*factor);
   const low=Math.min(limit-rise,Math.max(-limit,anchorP-fy*rise));
   manualView={x0:start,x1:start+span,ymin:low,ymax:low+rise};
  }
  draw();
 }
 function power(q){
  const motion=M.motionAt(run,t);
  const recent=[];
  for(let i=run.samples.length-1;i>=0;i--){
   const s=run.samples[i];
   if(s.t<Math.max(t-1.6,M.stepTime))break;
   if(s.t<motion.start&&(!run.p.induction||s.t>=run.swing.end))recent.push(s);
  }
  recent.reverse();
  const el=$('power'),width=el.clientWidth||860,height=el.clientHeight||340;
  el.setAttribute('viewBox','0 0 '+width+' '+height);
  const plotLabel=compact()?chartLabel:label,{a,swing,p}=run,live=p.induction;
  const range=curveRange;
  const left=76,right=width-72,top=31,bottom=height-43;
  const {first}=run;
  const detail=axes.detail;
  const {x0,x1,ymin,ymax}=manualView||(range==='wholeCurve'?
   {x0:0,x1:period,ymin:-axes.periodLimit,ymax:axes.periodLimit}:range==='halfCurve'?
   {x0:0,x1:Math.PI,ymin:axes.currentMin,ymax:axes.currentMax}:
   {x0:detail.left,x1:detail.right,ymin:detail.low,ymax:detail.high});
  const viewBox={width,height,left,right,top,bottom,x0,x1,ymin,ymax};
  powerPlot=viewBox;
  const all=x0===0&&x1>=Math.PI,full=x1>Math.PI;
  const X=b=>left+(b-x0)/(x1-x0)*(right-left),Y=v=>bottom-(v-ymin)/(ymax-ymin)*(bottom-top);
  const curve=fn=>Array.from({length:241},(_,j)=>{const b=x0+(x1-x0)*j/240;return [X(b),Y(fn(b))]});
  const mapPoint=s=>[X(s.b),Y(s.pe)];
  const before=t<M.stepTime,pts=motion.points,shown=firstAtCursor(),readout=shown.finish;
  const complete=q.b>=Math.PI-1e-7;
  const resting=run.settledTime!=null&&t>=run.settledTime;
  const clip='power-window';
  const overview=range==='halfCurve'&&!manualView;
  $('detailCurve').disabled=overview&&!p.dp;
  $('detailCurve').textContent=overview?'Detail':'Přehled';
  $('detailCurve').title=overview?'Zvětšit okolí pracovního bodu a ploch':'Vrátit celý rozsah od 0 do 180°';
  $('detailCurve').setAttribute('aria-pressed',String(!overview));
  $('estimateKey').textContent=live?'Dostupné při tomto proudu':'Dostupné plochy';
  $('estimateKey').hidden=!p.dp;
  $('returnKey').hidden=!swing.turn||!p.dp;
   $('staticLegend').hidden=live;
   $('liveLegend').hidden=!live;
   $('fieldDelta').hidden=!live;
   $('fieldLinkage').hidden=!live;
   $('swingPeak').disabled=!swing.turn;
  const baseline=Y(a.p2);
  let out='<defs><clipPath id="'+clip+'"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'"/></clipPath></defs>';
  function ticks(lo,hi,step,render){
   let decimals=0;
   while(decimals<6&&Math.abs(step*10**decimals-Math.round(step*10**decimals))>1e-8)decimals++;
   for(let j=Math.ceil(lo/step-1e-8);j*step<=hi+1e-8;j++)render(j*step,fmt(j*step,decimals));
  }
  const angleSpan=(x1-x0)*deg;
  const small=right-left<510;
  const steps=angleSpan>210?(small?90:60):angleSpan>125?(small?60:30):tickSpacing(angleSpan,small?4:7);
  ticks(x0*deg,x1*deg,steps,(value,name)=>{
   const x=X(value/deg);
   out+=line(x,top,x,bottom)+plotLabel(x,bottom+28,name+'^{\\circ}','#526b76',15,90)
  });
  ticks(ymin,ymax,tickSpacing(ymax-ymin,graphView?7:5),(value,name)=>{
   const y=Y(value);
   out+=line(left,y,right,y,value===0?'#99acb1':colors.grid)+plotLabel(34,y+4,name,'#526b76',15,66)
  });
  out+=plotLabel(89,15,'P/S_{\\mathrm N}')+plotLabel(width-28,bottom+28,'\\beta','#19313b',17,48);
  const polygon=points=>'M'+X(points[0].b)+' '+baseline+'L'+points.map(s=>X(s.b).toFixed(2)+' '+Y(s.pe).toFixed(2)).join('L')+'L'+X(points.at(-1).b)+' '+baseline+'Z';
  out+='<g clip-path="url(#'+clip+')">';
  // Light the active curve toward the zero axis. The work polygons
  // are painted above the glow and retain their own colors.
  const powerAt=b=>M.staticPower(q.ib,b),blueCurve=curve(powerAt);
  const shine=points=>{
   // Keep the blur surface bounded even under extreme wheel zoom.
   const padded=points.map(([x,y])=>[x,Math.max(top-40,Math.min(bottom+40,y))]);
   return ChartUnderlight.svg(clip+'-power',svgTrace(padded),colors.blue,Math.min(bottom+40,Math.max(top-40,Y(0))));
  };
  out+=shine(blueCurve);
  // Hatch the full intervals against the instantaneous blue curve. The
  // simulated work and the first turn are drawn separately below.
  const available=p.dp?M.availableAngles(q.ib,a.p2):null;
  const reserve=!live&&!p.D&&!!available;
  if(p.dp){
   const hatch=(lo,hi,num,color,base,strength)=>{
    if(hi<=lo||lo>=x1||hi<=x0)return;
    const start=Math.max(lo,x0),end=Math.min(hi,x1);
    const count=Math.max(16,Math.ceil(240*(end-start)/(x1-x0)));
    const points=Array.from({length:count+1},(_,i)=>{
     const b=start+(end-start)*i/count;
     return {b,pe:powerAt(b)};
    });
    const id='power-shade-'+num;
    out+='<defs><pattern id="'+id+'" width="9" height="9" patternUnits="userSpaceOnUse">'+
     '<rect width="9" height="9" fill="'+base+'" fill-opacity="'+strength+'"/>'+
     '<path d="M-1 1L1 -1M0 9L9 0M8 10L10 8" stroke="'+color+'" stroke-opacity=".48" stroke-width="1.6"/></pattern></defs>';
    out+='<path data-available="'+num+'" d="'+polygon(points)+'" fill="url(#'+id+')" stroke="'+color+'" stroke-opacity=".62" stroke-width="1.15"/>';
   };
   hatch(a.b1,available?.b2??Math.PI,1,'#b67325','#f1cb94',.48);
   if(available)hatch(Math.max(a.b1,available.b2),available.bu,2,'#439e90','#cdebe4',.24);
  }
  // Match the work readouts to the same part of the path as the fills.
  if(p.dp){
   const lobe=(points,id,shade,tone)=>{
    const opacity=emphasis===3-id?'.19':'.83';
    return '<path data-area-active="'+id+'" d="'+polygon(points)+'" fill="'+shade+'" fill-opacity="'+opacity+'" stroke="'+tone+'" stroke-width="1.3"/>';
   };
   if(shown.gain.length>1)out+=lobe(shown.gain,1,'#eac58c','#986224');
   if(shown.brake.length>1)out+=lobe(shown.brake,2,'#81c7bb','#34766e');
  }
  if(live){
   // Only the instantaneous current curve moves. The dashed curve marks
   // the pre-step current for comparison.
   out+='<g data-reference="initial" stroke-dasharray="8 5">'+path(curve(b=>M.staticPower(a.k,b)),'#70848d',1.8)+'</g>';
   out+='<g data-curve="current">'+path(blueCurve,colors.blue,2.4)+'</g>';
  }else{
   if(a.k!==1)out+='<g data-reference="100" stroke-dasharray="8 5">'+path(curve(b=>M.staticPower(1,b)),'#566e78',2.2)+'</g>';
   out+=path(blueCurve,colors.blue,3);
  }
  // Keep the first outward trajectory attached to the initial operating
  // point. It is the actual Pe(beta(t), E'q(t)) used for the work integral.
  // Never extrapolate it past the cursor except in the full worked example.
  const forward=motion.index===1&&!graphView?pts:swing.points;
  if(live&&p.dp&&forward.length>1){
   const active=motion.index===1&&!graphView,points=forward.map(mapPoint);
   out+='<g data-first-path="true" data-field-trail="true" stroke-linejoin="round" opacity="'+(active||graphView?1:.8)+'">'+
    path(points,'#ffffff',active?6.6:5.4)+path(points,colors.field,active?4.4:3.3)+'</g>';
  }
  // Only the subsequent returns fade.
  if(!before&&p.dp){
   if(recent.length){
    const trail=recent.concat(pts[0]);
    out+='<g data-return-trail="true">';
    for(let i=0;i<trail.length-1;i+=5){
     const u=trail.slice(i,i+6);
     const opacity=Math.max(.035,.46*(1-(t-u.at(-1).t)/1.6));
     out+='<g opacity="'+opacity.toFixed(3)+'">'+path(u.map(mapPoint),colors.field,2.4)+'</g>';
    }
    out+='</g>';
   }
   if(pts.length>1&&(!live||motion.index>1))out+='<g data-field-trail="true" stroke-linejoin="round">'+path(pts.map(mapPoint),colors.field,3.5)+'</g>';
   if(q.b>Math.PI&&full){
    let seg=[],cycle=0;
    const tail=run.samples.filter(s=>s.b>=Math.PI&&s.t<t&&s.t>t-1.6).concat(q);
    for(const s of tail){
     const next=Math.floor(s.b/period);
     if(next!==cycle&&seg.length){
      seg.push([X(period),Y(0)]);out+=path(seg,colors.field);seg=[[X(0),Y(0)]];
     }
     seg.push([X(wrapAngle(s.b)),Y(s.pe)]);cycle=next;
    }
    out+=path(seg,colors.field);
   }
  }
  if(p.dp)out+=line(left,Y(a.p1),right,Y(a.p1),'#73868d','6 5');
  out+=line(left,baseline,right,baseline,colors.red,'7 4');
  if(!live&&p.dp&&(all||!swing.turn)&&a.bu)out+=line(X(a.bu),top,X(a.bu),bottom,colors.red,'4 5');
  // The simulated turnaround is a separate cue, not the end of the hatch.
  if(p.dp&&swing.turn){
   const x=X(swing.points.at(-1).b);
   out+='<path data-first-turn="true" d="M'+x+' '+top+'V'+bottom+'" stroke="#615584" stroke-dasharray="4 5" stroke-width="1.9" opacity=".8"/>';
   out+='<path d="M'+(x-5)+' '+top+'h10l-5 7Z" fill="#615584"/>';
  }
  const marker=full?{b:wrapAngle(q.b),pe:q.pe}:q;
  const xMark=X(marker.b),yMark=Y(marker.pe);
  powerPlot.outside=xMark<left||xMark>right||yMark<top||yMark>bottom||baseline<top||baseline>bottom||all&&blueCurve.some(([,y])=>y<top-1||y>bottom+1);
  if(p.dp){
   out+=line(xMark,yMark,xMark,bottom,'#96a5aa');
   if(t>=M.stepTime&&!complete&&Math.abs(yMark-baseline)>2){
    const gain=(a.p2-marker.pe)*motion.direction>0;
    out+='<path data-power-gap="true" d="M'+xMark+' '+yMark+'V'+baseline+'" stroke="'+(gain?'#af5600':'#006455')+'" stroke-width="'+(3.6)+'"/>';
   }
  }
  out+='</g>';
  const close=Y(a.p1)-baseline<26;
  if(p.dp&&a.p1>=ymin&&a.p1<=ymax)out+=plotLabel(width-35,Math.min(bottom+5,Y(a.p1)+(close?13:4)),'P_1','#526b76',15,65);
  if(a.p2>=ymin&&a.p2<=ymax)out+=plotLabel(width-35,baseline-(p.dp&&close?12:-4),p.dp?'P_2':'P_1{=}P_2',colors.red,15,70);
  const dot=(s,color,r,tag)=>s.b<x0||s.b>x1||s.pe<ymin||s.pe>ymax?'':'<circle '+tag+' cx="'+X(s.b)+'" cy="'+Y(s.pe)+'" r="'+r+'" fill="'+color+'" stroke="'+(color==='white'?'#435a63':'white')+'" stroke-width="2"/>';
  if(p.dp)out+=dot(first.gain[0],'white',5.2,'data-initial-point="true"');
  const equal=first.equal;
  if(equal&&graphView)out+=dot(equal,colors.red,5,'data-equality="true"');
  if(!before&&!resting&&p.dp)out+=dot(marker,'#fff1c7aa',11,'data-marker-halo="true" opacity=".8"');
  out+=dot(marker,'#843b04',7,'data-operating-point="true"');
  el.innerHTML=out;
  $('equalAngle').hidden=!equal||!graphView;
  if(equal&&graphView)tex('equalAngle','\\beta_{P}='+fmt(equal.b*deg,2)+'^{\\circ}');
  const phase=$('areaPhase');
  phase.dataset.way=before||resting||complete?'':motion.direction>0?'forward':'return';
  phase.textContent=!p.dp?'Rovnováha':before?'Před skokem':complete?(run.lossTime!==null&&t>=run.lossTime?'Prokluz':'Za 180°'):resting?'Ustáleno':
   motion.turn?(motion.index===1?'První obrat':'Obrat'):
   motion.direction>0?'Vpřed →':'← Zpět';
  const precision=first.finish.s1>0&&first.finish.s1<.001?6:4;
  const workScale=Math.max(1e-14,first.finish.s1,first.finish.s2);
  function work(id,symbol,value){
   const v=value>0&&value<.5*10**(-precision)?fmt(value/10**Math.floor(Math.log10(value)),1)+'\\cdot 10^{'+Math.floor(Math.log10(value))+'}':fmt(value,precision);
   tex(id,symbol+'='+v);
   $(id).style.setProperty('--progress',(100*value/workScale).toFixed(3)+'%');
  }
  work('areaOne','S_1',readout.s1);
  work('areaTwo','S_2',readout.s2);
  tex('damperArea','S_D='+fmt(readout.sd,precision));
  $('damperArea').hidden=!p.D&&!graphView;
  tex('swingAngle','\\beta='+fmt(q.b*deg,2)+'^{\\circ}');
  tex('terminalVoltage','U_{\\mathrm a}/U_{\\mathrm N}='+fmt(q.ut,3));
  tex('fieldCurrent','I_{\\mathrm b}/I_{\\mathrm b,A}='+fmt(q.ib*100,1)+'\\,\\%');
  if(live){
   const delta=(q.ib-a.k)*100;
   tex('fieldLinkage',"e'_q="+fmt(q.eq,3));
   tex('fieldDelta','\\Delta I_{\\mathrm b}/I_{\\mathrm b,A}='+(delta>=.05?'+':'')+fmt(Math.abs(delta)<.05?0:delta,1)+'\\,\\%');
  }else{
   $('reserve').hidden=!reserve;
   if(reserve)tex('reserve','S_{2,\\max}='+fmt(a.Smax,4)+',\\quad\\beta_u='+fmt(a.bu*deg,1)+'^{\\circ}');
  }
 }

 function history(q){
  const el=$('history'),width=el.clientWidth||860,height=el.clientHeight||330;
  el.setAttribute('viewBox','0 0 '+width+' '+height);
  const plotLabel=compact()?chartLabel:label,left=78,right=width-(compact()?91:82);
  const {minB,maxB,maxV,deltaMax}=axes;
  const {from,to}=timeView||{from:0,to:axes.timeSpan};
  timePlot={width,left,right,from,to};
  const X=time=>left+(time-from)/(to-from)*(right-left);
  const step=timeView?tickSpacing(to-from,6):axes.tickTime;
  const digits=step<1?Math.max(1,Math.ceil(-Math.log10(step))):0;
  const places=Math.abs(step*10**digits-Math.round(step*10**digits))>1e-8?digits+1:digits;
  const end=Math.min(t,to),shown=[];
  if(end>=from){
   shown.push(M.at(run,from));
   for(const s of run.samples)if(s.t>from&&s.t<end)shown.push(s);
   if(end>from)shown.push(end===t?q:M.at(run,end));
  }
  let out='';
  const speed=s=>s.v*nSync,angle=s=>s.b*deg,field=s=>(s.ib-run.p.k)*100;
  let outside=t<from||t>to;
  for(const [top,bottom,max,min,value,name,color] of [[26,height*.41,maxB,minB,angle,'\\beta\\;[{}^{\\circ}]',colors.gold],[height*.59,height-39,maxV,-maxV,speed,'\\Delta n\\;[\\mathrm{min}^{-1}]',colors.blue]]){
   const Y=v=>bottom-(v-min)/(max-min)*(bottom-top);
   const id=min<0?'rotor-speed':'rotor-angle',clip=id+'-frame';
   out+=plotLabel(100,top-10,name,color,15,190);
   for(const v of [min,(max+min)/2,max])out+=line(left,Y(v),right,Y(v))+plotLabel(35,Y(v)+7,fmt(v,0),min<0&&run.p.induction?colors.blue:'#60747b',13,65);
   for(let j=Math.ceil(from/step-1e-8);j*step<=to+1e-8;j++){
    const x=X(j*step);
    out+=line(x,top,x,bottom);
    if(min<0)out+=plotLabel(x,bottom+25,fmt(j*step,places),'#60747b',14,68);
   }
   if(min<0&&run.p.induction){
    out+=plotLabel(right-72,top-10,'\\Delta I_{\\mathrm b}/I_{\\mathrm b,A}\\;[\\%]',colors.field,15,190);
    for(const n of [-1,0,1])out+=plotLabel(right+39,Y(n*max)+3,fmt(n*deltaMax,0),colors.field,13,70);
   }
   // The two graphs share one SVG. Clip separately so an off-scale swing
   // cannot overwrite the other plot or either set of labels.
   out+='<defs><clipPath id="'+clip+'"><rect x="'+(left-1)+'" width="'+(right-left+2)+'" y="'+(top-1)+'" height="'+(bottom-top+2)+'"/></clipPath></defs><g clip-path="url(#'+clip+')">';
   const series=(fn,key,c,weight)=>{
    const points=shown.map(s=>{
     const v=fn(s);
     if(v<min||v>max)outside=true;
     return [X(s.t),Y(v)];
    });
    if(!points.length)return '';
    const padded=points.map(([x,y])=>[x,Math.min(bottom+36,Math.max(top-36,y))]);
    return ChartUnderlight.svg(key,svgTrace(padded),c,Y(Math.max(0,min)))+path(points,c,weight);
   };
   out+=series(value,id,color,2.4);
   if(min<0&&run.p.induction)out+='<g data-field-current="true">'+series(s=>field(s)*maxV/deltaMax,'field-change',colors.field,2.7)+'</g>';
   if(min>=0&&run.a.b2)out+=line(left,Y(run.a.b2*deg),right,Y(run.a.b2*deg),colors.green,'4 4');
   if(M.stepTime>=from&&M.stepTime<=to)out+=line(X(M.stepTime),top,X(M.stepTime),bottom,colors.red,'4 4');
   if(t>=from&&t<=to)out+=line(X(t),top,X(t),bottom,'#19313b');
   out+='</g>';
  }
  out+=plotLabel(width-(compact()?34:36),height-14,'t\\,[\\mathrm{s}]','#19313b',15,70);
  el.innerHTML=out;
  const warn=powerPlot.outside||(!graphView&&outside);
  $('fitAxes').classList.toggle('out-of-view',warn);
  $('fitAxes').title=warn?'Část průběhu leží mimo pevné osy. Přizpůsobit rozsah obou grafů.':'Jednorázově nastavit měřítko obou grafů podle pokusu';
 }
 function draw(){
  const panel=$('power');
  // Keep the two linked plots together until the axes fit. ResizeObserver retries.
  if(panel.clientWidth<=148||panel.clientHeight<=74)return;
  const q=M.at(run,t),lost=run.lossTime!==null&&t>=run.lossTime;machine(q);power(q);history(q);
  tex('betaValue',fmt(q.b*deg,1)+'^{\\circ}');tex('speedValue',fmt(Math.abs(q.v*nSync)<.05?0:q.v*nSync,1)+'\\,\\mathrm{min}^{-1}');tex('pmValue',fmt(q.pm,3)+'\\,S_{\\mathrm N}');tex('peValue',fmt(q.pe,3)+'\\,S_{\\mathrm N}');tex('timeOut',fmt(t)+'\\,\\mathrm{s}');$('time').value=t;
  $('pause').disabled=(!playing&&t===0)||t>=run.end;$('pause').textContent=playing?'Pozastavit':'Pokračovat';$('start').textContent=t>0?'Opakovat skok':'Provést skok';
  let status,explanation;if(t<M.stepTime){status=t===0?'Připraveno · ustálený chod':'Ustálený chod před skokem';explanation='Rotor má synchronní rychlost. Mechanický a elektrický výkon jsou stejné.';}
  else if(lost){status='Ztráta synchronismu';explanation=run.p.induction?'Rotor proklouzl vůči synchronnímu poli o celou otáčku.':'Rotor překročil mez návratu a předbíhá synchronní pole. Nový synchronní chod se neustaví.';}
  else if(run.a.noEquilibrium){status='Bez stabilní rovnováhy';explanation=run.p.induction?'Příkon dosáhl nebo překročil ustálené maximum. Ani přechodné zvýšení proudu nezajistí stabilní rovnováhu.':'Požadovaný výkon dosáhl maxima charakteristiky nebo jej překročil. Rotor pokračuje vpřed.';}
  else if(run.settledTime!=null&&t>=run.settledTime){status='Ustálený synchronní chod';explanation=run.p.dp===0?'Při nulovém skoku zůstává původní rovnováha zachována.':run.p.induction?'Budicí proud se vrátil k výchozí hodnotě. Pracovní bod leží na statické křivce.':'Rotor běží synchronní rychlostí v novém pracovním bodě.';}
  else {const accel=q.pm-q.pe-run.p.D*q.v;status=q.v>=0?(accel>=0?'Rotor zrychluje a předbíhá pole':'Rotor brzdí, ale stále předbíhá pole'):'Rotor se vrací vůči poli';explanation=q.v>=0&&accel<0?'Elektrický výkon a tlumení rotor brzdí. Krajní polohy dosáhne až po zániku odchylky otáček.':run.p.D===0?'Setrvačnost přenese rotor přes rovnováhu. Bez tlumení se kývání neztratí.':'Tlumení postupně odebírá energii kývání a rotor se blíží nové rovnováze.';}
  if(run.p.induction&&t>=M.stepTime&&(run.settledTime==null||t<run.settledTime)&&!lost&&!run.a.noEquilibrium&&run.p.dp>0){
   explanation=Math.abs(q.ib-run.p.k)<.001?'Budicí proud odpovídá počáteční hodnotě.':
    q.ib>run.p.k?'Budicí proud je větší než před skokem.':'Budicí proud je menší než před skokem.';
  }
  if(run.swing.turn&&t===run.swing.end){
   status='První maximum zátěžného úhlu';
   explanation=run.p.D?'Rotor má opět synchronní otáčky. Část energie odebrala tlumicí klec.':'Rotor má opět synchronní otáčky. Obě plochy prvního výkyvu jsou stejně velké.';
  }
  if(run.p.induction&&q.b>Math.PI&&!lost&&powerPlot.x1<=Math.PI)explanation='Pracovní bod přešel přes 180°. Oddalte graf kolečkem nebo přizpůsobte osy.';
  if(t>=run.end&&!lost&&run.settledTime==null&&!run.a.noEquilibrium){
   status=run.p.induction||run.p.D?'Ustálení nepotvrzeno':'Netlumené kývání';
   explanation=run.p.induction||run.p.D?'Do konce záznamu se návrat do rovnováhy nepodařilo potvrdit.':'Při stálém budicím proudu bez klece se velikost výkyvů nemění.';
  }
  $('status').textContent=status;$('status').classList.toggle('loss',lost);$('explanation').textContent=explanation;
 }
 for(const id of controls)$(id).addEventListener('input',prepare);
 $('damper').onchange=prepare;
 $('induction').onchange=prepare;
 $('settled').onclick=()=>{if(!$('settled').disabled){playing=false;t=run.end;draw();}};
 $('start').onclick=()=>{t=0;playing=true;last=lastDraw=0;draw();};$('pause').onclick=()=>{playing=!playing;last=0;draw();};$('reset').onclick=()=>{t=0;playing=false;draw();};$('time').oninput=()=>{playing=false;t=+$('time').value;draw();};
 for(const button of document.querySelectorAll('[data-preset]'))button.onclick=()=>{
  const name=button.dataset.preset,initial=name==='caseB'?M.cases.B:M.cases.A;
  // Release the previous case's range constraints before assigning either slider.
  $('k').min='.5';$('p1').max='1.2';
  $('k').value=initial.k;$('p1').value=initial.p1;
  $('dp').value=name==='caseB'?.02:name==='loss'?.14:.10;
  $('H').value=M.machine.H;$('D').value=20;$('damper').checked=name==='damped';
  prepare();
 };
 $('help').onclick=()=>{$('theory').showModal();playing=false;draw();};$('closeHelp').onclick=()=>$('theory').close();
 $('explainOne').onclick=()=>showAreas(1);
 $('explainTwo').onclick=()=>showAreas(2);
 $('compareAreas').onclick=()=>showAreas(3);
 $('swingPeak').onclick=()=>{if(run.swing.turn){setEmphasis(0);playing=false;t=run.swing.end;draw()}};
 $('detailCurve').onclick=()=>selectRange(curveRange==='halfCurve'&&!manualView?'detailCurve':'halfCurve');
 $('fitAxes').onclick=fitAxes;
 $('history').addEventListener('wheel',zoomTime,{passive:false});
 $('history').addEventListener('dblclick',()=>{timeView=null;draw()});
 $('power').addEventListener('wheel',zoomPower,{passive:false});
 $('power').addEventListener('mousedown',event=>{if(event.detail>1)event.preventDefault()});
 $('power').addEventListener('dblclick',()=>{manualView=null;draw()});
 $('graphView').onclick=()=>{graphView=!graphView;if(!graphView)setEmphasis(0);$('experiment').classList.toggle('graph-view',graphView);$('graphView').setAttribute('aria-pressed',String(graphView));$('graphView').textContent=graphView?'Zpět k rotoru':'Výklad ploch';draw();};
 document.addEventListener('visibilitychange',()=>{last=0;});
 function frame(now){if(playing&&last&&!document.hidden){const dt=Math.min(.05,(now-last)/1000);
  // One second of steady operation. Slow down only the transient.
  const lead=Math.min(dt,Math.max(0,M.stepTime-t));
  t=Math.min(run.end,t+lead+(dt-lead)*($('slow').checked?.35:1));if(t>=run.end){if(run.lossTime!=null&&Number.isFinite(run.lossTime))window.MachineSound?.play('slip');playing=false;}}last=now;if(now-lastDraw>30&&playing||t>=run.end&&lastDraw!==Infinity){draw();lastDraw=t>=run.end?Infinity:now;}if(playing&&lastDraw===Infinity)lastDraw=0;requestAnimationFrame(frame);}
 if(typeof ResizeObserver!=='undefined'){let resizePending=false;const observer=new ResizeObserver(()=>{if(resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;if(run)draw();});});observer.observe($('power'));observer.observe($('history'));}
 window.syncStabilityState=()=>({t,playing,graphView,...M.at(run,t),parameters:{...run.p},lossTime:run.lossTime,peak:run.peak,settledTime:run.settledTime,end:run.end});window.MachineSound?.mount(document);prepare();requestAnimationFrame(frame);
})();
