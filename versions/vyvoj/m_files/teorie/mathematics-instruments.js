// Supplementary views use the same working point and time as the main graph.
function auxiliaryDiagram(){
 const host=$('auxiliary');let a=[];
 const ink='#29444a',[blue,amber,green]=palette;
 function mark(tag,attrs,content=''){a.push('<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+content+'</'+tag+'>')}
 function stroke(x1,y1,x2,y2,color=ink,width=2){mark('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width})}
 function text(x,y,t){mark('text',{x,y,fill:ink,'font-size':14},t)}
 function curve(points,color){mark('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':2.4})}
 if(moduleId==='derivace'){
 const params={x0:s.x0,v0:s.profile==='accelerated'?0:2,acc:2},model=M.motion(s.profile,params);
 const points=Array.from({length:121},(_,i)=>model.x(i/12)),lo=Math.min(...points)-1,hi=Math.max(...points)+1;
 const width=Math.max(320,host.getBoundingClientRect().width),roadHeight=Math.min(110,Math.max(54,host.getBoundingClientRect().height/3.5));
 const scale=roadHeight/110,lane=roadHeight*.74,half=39*scale,inset=half+14;
 const position=v=>inset+(width-2*inset)*(v-lo)/(hi-lo),wagonX=position(model.x(s.time));
 text(4,16,'Přímá dráha');text(width-26,16,'+x');stroke(10,lane,width-18,lane);
 a.push('<g transform="translate('+wagonX+' '+lane+') scale('+scale+')">'+
  '<path d="M-39 -35H39L34 -18H-34Z" fill="#994e40" stroke="#613b35"/>'+
  '<path d="M-41 -35l3 -4h74l5 4Z" fill="#784039"/>'+
  '<path d="M-28 -33l2 13m13 -13v13m14 -13v13m14 -13v13m14 -13-2 13" fill="none" stroke="#c28976"/>'+
  '<path d="M-34 -17h68v9h-68z" fill="#84483c"/><path d="M-40 -8h80" stroke="#37444a" stroke-width="3"/>'+
  '<g fill="#364147" stroke="#b4ada1"><circle cx="-28" cy="-4" r="4"/><circle cx="-18" cy="-4" r="4"/><circle cx="18" cy="-4" r="4"/><circle cx="28" cy="-4" r="4"/></g></g>');
 text(4,roadHeight-2,fmt(lo)+' m');text(width-64,roadHeight-2,fmt(hi)+' m');
 const speed=points.map((_,i)=>model.v(i/12)),peak=Math.max(1,...speed.map(Math.abs));
 const height=Math.max(110,host.getBoundingClientRect().height-roadHeight);
 const chart=cartesianChart(width,height,0,10,Math.min(0,...speed),peak,'t (s)','v (m/s)');
 const {left,right,oy,sx,sy}=chart.transform;host.dataset.timeOrigin=left;host.dataset.timeScale=sx;const radius=chart.transform.bottom-chart.transform.top;
 const samples=speed.map((v,i)=>[left+sx*i/12,oy-sy*v].join(',')).join(' ');
 const cursor=left+sx*s.time;
 const guide='<line x1="'+cursor+'" x2="'+cursor+'" y1="'+chart.transform.top+'" y2="'+chart.transform.bottom+'" stroke="'+blue+'" stroke-width="1.4" stroke-dasharray="4 5" opacity=".65"/>';
 host.innerHTML='<svg class="motion-road" viewBox="0 0 '+width+' '+roadHeight+'" aria-label="Poloha vagónu">'+a.join('')+'</svg><svg class="motion-speed" viewBox="0 0 '+width+' '+height+'" aria-label="Rychlost vagónu v čase">'+chart.art+shadeWaveTrace('speed-curve',green,samples,left,right,oy,radius)+'<polyline points="'+samples+'" fill="none" stroke="'+green+'" stroke-width="2.6"/>'+guide+inkPoint()+'</svg>';return;
 function inkPoint(){return '<circle data-time-grip="true" class="handle" stroke="transparent" stroke-width="12" cx="'+cursor+'" cy="'+(oy-sy*model.v(s.time))+'" r="4" fill="'+blue+'"/>'}
 }else if(moduleId==='diferencial'&&card===0){
  const {width,height}=host.getBoundingClientRect();
  if(width<100||height<100){host.replaceChildren();return}
  const induction=gap=>M.magnetic(s.I,gap/1000,s.mode).B;
  const chart=cartesianChart(width,height,0,5,0,Math.max(.5,induction(.2))*1.12,'g (mm)','B (T)');
  const {ox,oy,sx,sy}=chart.transform;
  const samples=Array.from({length:121},(_,i)=>{
   const gap=.2+i*.04;
   return [ox+sx*gap,oy-sy*induction(gap)].join(',')
  }).join(' ');
  host.innerHTML='<svg viewBox="0 0 '+width+' '+height+'" aria-label="Indukce v závislosti na vzduchové mezeře">'+
   chart.art+'<polyline points="'+samples+'" fill="none" stroke="'+amber+'" stroke-width="2.6"/>'+
   '<circle cx="'+(ox+sx*s.g)+'" cy="'+(oy-sy*induction(s.g))+'" r="4.5" fill="'+amber+'" stroke="white" stroke-width="1.5"/></svg>';
  return
 }else if(moduleId==='diferencial'&&card>0&&card<5){
 const peak=Math.max(.001,...increments.map(Math.abs));
 const compare=card===3;
 const labels=compare?['Příspěvek proudu','Příspěvek mezery','Lineární odhad','Skutečná změna']:['Proud','Mezera','Součet','Přesně'];
 const reading=(v,signed=true)=>typesetPlot((signed&&v>0?'+':'')+texDecimal(v)+'\\,\\mathrm{mT}');
 host.innerHTML='<div class="increment-chart'+(compare?' increment-comparison':'')+'" role="group" aria-label="Příspěvky ke změně indukce"><strong>'+ (compare?'Změna indukce':'Změna indukce (mT)')+'</strong>'+increments.map((v,i)=>{
  const length=50*Math.abs(v)/peak;
  return '<div><span>'+labels[i]+'</span>'+(compare?'<output>'+reading(v)+'</output>':'')+'<span class="increment-track" aria-hidden="true"><i style="left:'+(v<0?50-length:50)+'%;width:'+length+'%;background:'+ [blue,amber,green,ink][i]+'"></i></span></div>'
 }).join('')+(compare?'<div class="increment-error"><span>Absolutní chyba linearizace</span><output>'+reading(Math.abs(increments[3]-increments[2]),false)+'</output></div>':'')+'</div>';return
 }else if(moduleId==='operace'){
 const p=M.z(s.x,s.y),q=M.z(s.u,s.v);
 const numbers=card===5?[M.pow(M.a,s.turn%3)]:card<4?[p,q]:[p];
 host.innerHTML='<table class="input-summary"><thead><tr><th>Vstup</th><th>Velikost</th><th>Argument</th></tr></thead><tbody>'+numbers.map((v,i)=>'<tr><th scope="row" style="color:'+palette[i]+'">'+(card===5?'Operátor '+typesetPlot('a'):typesetPlot('\\overline{z}_'+(i+1)))+'</th><td>'+typesetPlot(texDecimal(M.abs(v)))+'</td><td>'+(M.arg(v)===null?'neurčen':typesetPlot(texDecimal(M.arg(v)*180/Math.PI)+'^\\circ'))+'</td></tr>').join('')+'</tbody></table>';return
 }
 host.innerHTML=a.length?'<svg viewBox="0 0 300 255" aria-label="Doplňující měření">'+a.join('')+'</svg>':''
}

function drawPhaseWaves(phases,sequence=0,original=null){
 const surface=$('phaseWaves');
 const portrait=matchMedia('(max-width:600px) and (orientation:portrait)').matches;
 const box=portrait?surface.getBoundingClientRect():surface;
 const width=portrait?box.width:box.clientWidth,height=portrait?box.height:box.clientHeight;
 if(width<100||height<100)return;
 surface.setAttribute('viewBox','0 0 '+width+' '+height);
 const {wavePoints,waveStyles,waveShading,legendItem}=createWaveDrawing(palette.slice(0,3),ink.label,-1);
 const left=34,right=width-Math.max(36,2.1*captionSize().font*captionSize().px+12),top=46,bottom=height-29,zero=(top+bottom)/2;
 const peak=Math.max(3,Math.ceil(Math.SQRT2*Math.max(...phases.map(M.abs))));
 const radius=(bottom-top)/2,scale=radius/peak;
 const tick=(x,y,text,anchor)=>'<text class="scope-tick" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+text+'</text>';
 let reference='';
 let grid='',fill='',traces='',legend='',targets='',grips='';
 const gripCenters=[];
 for(let i=0;i<=4;i++){
  const x=left+(right-left)*i/4;
  grid+=ink.line([x,top],[x,bottom],'grid')+tick(x,bottom+17,['0','¼','½','¾','1'][i],'middle');
 }
 for(const v of [-peak,-1,0,1,peak]){
  const y=zero-v*scale;
  grid+=ink.line([left,y],[right,y],'grid')+tick(left-6,y+4,String(v),'end');
 }
 const winding=card===6,cursor=left+(right-left)*s.fieldTime;
 if(winding)grid+=ink.line([cursor,top],[cursor,bottom],'','#627779');
 if(original)original.forEach((v,i)=>{
  const points=wavePoints(t=>M.instant(v,2*Math.PI,t-.25),left,right,zero,scale);
  reference+='<polyline class="input-wave" points="'+points+'" fill="none" stroke="'+palette[i]+'" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>'
 });
 phases.forEach((phase,i)=>{
  const points=wavePoints(t=>Math.SQRT2*(phase.re*Math.sin(2*Math.PI*t)+phase.im*Math.cos(2*Math.PI*t)),left,right,zero,scale);
  if(M.abs(phase)>0)fill+=waveShading(i,points,left,right,zero,radius);
  traces+='<polyline class="wave-trace" points="'+points+'" fill="none" '+waveStyles[i]+'/>';
  if(card<=3)traces+=ink.dot([left,zero-Math.SQRT2*phase.im*scale],3.7,'class="wave-sample" fill="'+palette[i]+'" stroke="white" stroke-width="1"');
  if(winding)traces+=ink.dot([cursor,zero-M.instant(phase,2*Math.PI,s.fieldTime-.25)*scale],4,'class="wave-sample" fill="'+palette[i]+'" stroke="white"');
  if(winding||card===5){
   targets+='<polyline data-current="'+i+'" points="'+points+'" fill="none" stroke="transparent" stroke-width="14"/>';
   const phi=s[['p','q','r'][i]]/360;
   for(const landmark of [.25,.16,.34,.12,.38,.5,.75]){
    const time=(landmark-phi+2)%1,x=left+time*(right-left);
    const y=zero-M.instant(phase,2*Math.PI,time-.25)*scale;
    if(gripCenters.some(([u,v])=>Math.hypot(u-x,v-y)<30))continue;
    gripCenters.push([x,y]);
    grips+='<g data-current="'+i+'" class="current-grip">'+ink.dot([x,y],11,'fill="white" stroke="'+palette[i]+'" stroke-width="2"')+
     '<text x="'+x+'" y="'+y+'" dy=".34em" text-anchor="middle" style="font:600 14px Arial;fill:'+palette[i]+'">'+'ABC'[i]+'</text></g>';break
   }
  }
  legend+=legendItem(left+48+i*Math.min(84,(right-left-42)/3),17,(winding?'i_':'u_')+'{'+'ABC'[i]+(sequence||'')+'}',palette[i],waveStyles[i]);
 });
 surface.innerHTML=grid+fill+reference+ink.arrow([left,bottom],[left,top-5],'#657f83',1,8,.65)+ink.arrow([left,zero],[right+8,zero],'#657f83',1,8,.65)+traces+legend+ink.axisCaption(left,top-5,winding?'i':'u','above',winding?'A':'V')+ink.axisCaption(right+8,zero,'t/T','right')+targets+grips;
 if(winding||card===5)currentChart={left,right,scale,zero};
}
let currentChart,currentGrab;
function enableWaveEditing(){
 const surface=$('phaseWaves'),position=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(surface.getScreenCTM().inverse());
 surface.onpointerdown=e=>{
  if((card!==5&&card!==6)||e.button!==0||!currentChart)return;
  const start=position(e),{left,right,zero,scale}=currentChart,time=(start.x-left)/(right-left);
  if(time<0||time>1)return;
  stop();
  const target=e.target.closest('[data-current]');
  if(!target){if(card===6){s.fieldTime=time;draw()}return}
  const index=Number(target.dataset.current),key='ABC'[index],angleKey=['p','q','r'][index];
  const sine=Math.sin(time*2*Math.PI+rad(s[angleKey]));
  currentGrab={start,key,angleKey,limit:Math.max(2,Math.ceil(s[key])),magnitude:s[key],angle:s[angleKey],width:right-left,
   gain:Math.SQRT2*scale*(Math.abs(sine)<.25?(start.y>zero?-1:1):sine)};
  surface.setPointerCapture(e.pointerId)
 };
 surface.onpointermove=e=>{
  if((card!==5&&card!==6)||!currentGrab)return;
  const p=position(e),g=currentGrab;
  const limit=g.limit;
  s[g.key]=Math.round(20*Math.min(limit,Math.max(0,g.magnitude+(g.start.y-p.y)/g.gain)))/20;
  const angle=((g.angle-(p.x-g.start.x)*360/g.width+900)%360+360)%360-180;
  s[g.angleKey]=Math.round(angle*100)/100;
  if(card===5){
   if(phaseMode==='components')configureReconstruction();
   document.querySelector('[aria-label="Výchozí trojice"]').value=''
  }
  sequencePreset='';draw()
 };
 surface.onlostpointercapture=()=>{
  if(!currentGrab)return;
  currentGrab=null;if(card===6)windingRange=null;draw()
 }
}
