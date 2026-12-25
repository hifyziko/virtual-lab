(()=>{'use strict';
const colors={exc:'#a76914',rel:'#8661b1',cage:'#346fc0',total:'#007e6c'},$=id=>document.getElementById(id);
const plots=new Map(),W=640;

// The same scale maps the curves, the shaft-load line and both operating points.
// Only an actual cage transient can extend the steady-state envelope. Hold the
// wider range until the cage settles, rather than following every oscillation.
let transient=0,quietSince=null;
function momentLimit(s,a,capacity,A,B){
 const peak=Math.max(capacity,Math.abs(A),Math.abs(B),Math.abs(s.load));
 if(!s.damper||s.type.startsWith('ipm')){
  transient=0;quietSince=null;
 }else if(Math.abs(a.cage)>.02){
  quietSince=null;
 }else{
  quietSince??=s.t;
  if(s.t-quietSince>.6)transient=0;
 }
 if(s.damper&&Math.abs(a.total)>Math.max(peak,transient)*1.04){
  transient=Math.min(peak+2.25,Math.ceil(Math.abs(a.total)*4)/4);
 }
 const extent=Math.max(peak,transient);
 if(!extent)return 1;
 // Keep the half ticks readable also at low excitation.
 const step=extent<.4?.02:extent<1?.1:.2;
 return +(Math.ceil(extent*1.065/step)*step).toFixed(2);
}
function frame(plot,angular,force){
 const {left,right,top,bottom,unit,limit,y}=plot;
 const mid=(left+right)/2,zero=y(0),narrow=W<28*unit;
 const text=(x,Y,title,anchor='middle',fill='#60747b')=>
  `<text x="${x}" y="${Y}" text-anchor="${anchor}" style="font-size:var(--hf-plot-tick,var(--hf-tick-note,13px));fill:${fill}">${title}</text>`;
 const region=(x,Y,w,h,c,tag='')=>`<rect ${tag} x="${x}" y="${Y}" width="${w}" height="${h}" fill="${c}"/>`;
 let h=angular?
  region(left,top,mid-left,bottom-top,'#f2f9f6','data-regime="motor"')+
  region(mid,top,right-mid,bottom-top,'#f3f6fc','data-regime="generator"'):
  region(left,top,right-left,zero-top,'#f2f9f6')+region(left,zero,right-left,bottom-zero,'#f3f6fc');
 const count=bottom-top>=5.6*unit?2:1;
 for(let i=-count;i<=count;i++){
  const value=i*limit/count,Y=y(value);
  h+=`<path d="M${left} ${Y}H${right}" stroke="${i===0?'#a7bdb4':'#e7eeea'}"/>`;
  h+=text(left-.4*unit,Y+(narrow&&i===-count?-.48:.15)*unit,value.toLocaleString('cs-CZ'),'end');
 }
 const labels=angular?[-180,-90,0,90,180]:[0,3,6,9,12];
 labels.forEach((v,i)=>{
  const anchor=narrow?'middle':i===0?'start':i===4?'end':'middle';
  h+=text(left+i*(right-left)/4,bottom+1.09*unit,v+(angular?'°':' s'),anchor);
 });
 const titleY=.91*unit;
 h+=text(angular&&narrow?.12*unit:left,titleY,force?'Fₜ · p. j.':'M · p. j.','start','#19313b');
 if(angular){
  const row=narrow?top-1.6*unit:titleY;
  const motor=narrow?W*.25:Math.max((left+mid)/2,12.5*unit);
  const generator=narrow?W*.71:Math.min((mid+right)/2,W-6.1*unit);
  h+=text(motor,row,'Motor · β &lt; 0','middle','#257e68');
  h+=text(generator,row,'Generátor · β &gt; 0','middle','#4f6b9c');
  h+=text(W-.2*unit,titleY,'β','end','#19313b');
 }else{
  h+=text(right-.4*unit,top+unit,'Kladný moment / síla','end','#257e68');
  h+=text(right-.4*unit,bottom-.4*unit,'Záporný moment / síla','end','#4f6b9c');
  if(!force){
   const sample=right-8.3*unit;
   h+=`<line x1="${sample-1.6*unit}" x2="${sample}" y1="${.64*unit}" y2="${.64*unit}" stroke="#9c6143" stroke-width="2" stroke-dasharray="6 4"/>`;
   h+=text(right,1.05*unit,'Moment zátěže','end','#9c6143');
  }
 }
 return h;
}
// Map the available rectangle directly. The SVG stays isotropic even in a
// short notebook window. Margins depend on typography, never on a live value.
function preparePlot(id,limit,key,background){
 const svg=$(id),angular=id==='characteristic';
 let plot=plots.get(id);
 if(!plot){
  svg.innerHTML='<g></g><g></g>';
  plot={svg,background:svg.firstElementChild,series:svg.lastElementChild};
  plots.set(id,plot);
 }
 const {width,height}=svg.getBoundingClientRect();
 const sceneScale=parseFloat(getComputedStyle(svg).getPropertyValue('--module-scene-scale'))||1;
 const H=width&&height?W*height/width:270,px=width?W/(width*sceneScale):1;
 const tick=step=>window.HiFyzikoTokens?.size('tick',step);
 const unit=Math.max((tick('small')||12)*px,Math.min(tick('note')||13,(tick('lead')||16)*px));
 if(plot.H!==H||plot.unit!==unit||plot.key!==key||plot.limit!==limit){
  const left=4.05*unit,right=W-(W<28*unit?1.7:.6)*unit;
  const top=(angular&&W<28*unit?4.1:1.76)*unit,bottom=Math.max(top+1,H-1.76*unit);
  const x=fraction=>left+(right-left)*fraction;
  const y=value=>(top+bottom)/2-value/limit*(bottom-top)/2;
  Object.assign(plot,{H,unit,key,limit,left,right,top,bottom,x,y});
  svg.style.setProperty('--hf-plot-tick',unit+'px');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  plot.background.innerHTML=frame(plot,angular,key==='force')+background(plot);
  SyncMath.svg(plot.background);
 }
 return plot;
}
function path(points,color,width=1.7,dash=''){return `<path d="${points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join('')}" fill="none" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;}
window.SyncCharts=function(s,a){
 const request=s.load,{capacity}=SyncPrinciple.loadLimits(s),{A,B}=SyncPrinciple.coefficients(s);
 const limit=momentLimit(s,a,capacity,A,B);
 const characteristic=preparePlot('characteristic',limit,[A,B,request].join(':'),({x,y,left,right})=>{
  const markup=`<path data-reference="shaft-load" d="M${left} ${y(request)}H${right}" stroke="#9c6143" stroke-width="1.7" stroke-dasharray="7 4"><title>Zadaný moment na hřídeli Mz</title></path>`;
  const series={exc:[],rel:[],total:[]};
  for(let i=0;i<=240;i++){
   const b=-Math.PI+i/240*2*Math.PI,e=-A*Math.sin(b),r=-B*Math.sin(2*b),X=x(i/240);
   series.exc.push([X,y(e)]);series.rel.push([X,y(r)]);series.total.push([X,y(e+r)]);
  }
  return markup+'<g class="moment-curves">'+Object.keys(series).map(k=>path(series[k],colors[k],k==='total'?2.8:1.7)).join('')+'</g>';
 });
 const xc=characteristic.x((Math.PI+a.beta)/(2*Math.PI)),yc=characteristic.y(a.exc+a.rel),yt=characteristic.y(a.total);
 characteristic.series.innerHTML=`<path d="M${xc} ${characteristic.top}V${characteristic.bottom}" stroke="#b4c7c0"/><circle cx="${xc}" cy="${yc}" r="5" fill="white" stroke="#007e6c" stroke-width="2"/><path d="M${xc} ${yc}V${yt}" stroke="#346fc0" stroke-width="3"/><circle cx="${xc}" cy="${yt}" r="3.5" fill="#346fc0"/>`;
 const force=$('traceType').value==='force',lim=force?3:6,scale=force?.5:1;
 const trace=preparePlot('timeTrace',lim,force?'force':'moment',()=>'');
 const start=Math.max(0,s.t-12);
 const series=force?['exc','rel','cage','total']:['exc','rel','cage','total','load'];
 trace.series.innerHTML=series.map(k=>path(s.history.map(p=>[trace.x((p.t-start)/12),trace.y(p[k]*scale)]),k==='load'?'#9c6143':colors[k],k==='total'?2.6:k==='load'?2:1.3,k==='total'?'':k==='load'?'6 4':'4 3')).join('');
};})();

