(()=>{'use strict';const colors={exc:'#a76914',rel:'#8661b1',cage:'#346fc0',total:'#007e6c'},$=id=>document.getElementById(id);
function frame(limit,xlabels,ytitle,angular=false){let h='<rect x="48" y="34" width="572" height="96" fill="#f2f9f6"/><rect x="48" y="130" width="572" height="96" fill="#f3f6fc"/>';if(angular)h='<rect data-regime="motor" x="48" y="34" width="286" height="192" fill="#f2f9f6"/><rect data-regime="generator" x="334" y="34" width="286" height="192" fill="#f3f6fc"/>';for(let i=-2;i<=2;i++){const y=130-i*48;h+=`<path d="M48 ${y}H620" stroke="${i===0?'#a7bdb4':'#e7eeea'}"/><text x="40" y="${y+4}" text-anchor="end" font-size="11">${(i*limit/2).toLocaleString('cs-CZ')}</text>`;}h+=`<text x="610" y="51" text-anchor="end" font-size="13" style="fill:#257e68">Motorický · +M</text><text x="610" y="218" text-anchor="end" font-size="13" style="fill:#4f6b9c">Generátorický · −M</text><text x="48" y="16" font-size="11">${ytitle} · p. j.</text>`;if(angular)h=h.replace(/<text x="610" y="51"[\s\S]*?<\/text><text x="610" y="218"[\s\S]*?<\/text>/,'<text x="60" y="51" font-size="13" style="fill:#257e68">Motor · β &lt; 0</text><text x="608" y="51" text-anchor="end" font-size="13" style="fill:#4f6b9c">Generátor · β &gt; 0</text>');for(const [x,label]of xlabels)h+=`<text x="${x}" y="249" text-anchor="middle" font-size="11">${label}</text>`;return h;}
// Rebuild the axes only when dimensions or chart settings change.
const plots=new Map();
function preparePlot(id,key,background){
 const svg=$(id);
 let plot=plots.get(id);
 if(!plot){
  svg.innerHTML='<g></g><g></g>';
  plot={svg,background:svg.firstElementChild,series:svg.lastElementChild};
  plots.set(id,plot);
 }
 const {width,height}=svg.getBoundingClientRect();
 const fitted=Boolean(width&&height),H=fitted?Math.max(140,640*height/width):270;
 // The host scales the iframe after its SVG has been laid out.
 const sceneScale=parseFloat(getComputedStyle(svg).getPropertyValue('--module-scene-scale'))||1;
 const labelSize=fitted?Math.max(13,Math.ceil(12*640/(width*sceneScale))):13;
 if(plot.H!==H||plot.labelSize!==labelSize||plot.fitted!==fitted||plot.key!==key){
  const top=fitted?Math.max(26,labelSize*1.6):34,bottom=fitted?H-Math.max(34,labelSize*1.8):226,scale=(bottom-top)/192;
  plot.y=v=>v<34?v:v>226?bottom+(v-226)*(fitted?.75:1):top+(v-34)*scale;
  svg.setAttribute('viewBox','0 0 640 '+H);
  plot.background.innerHTML=background(plot.y);
  fitBackground(plot.background,plot.y,scale);
  if(fitted){
   for(const label of plot.background.querySelectorAll('text')){
    label.style.fontSize=labelSize+'px';
    const x=Number(label.getAttribute('x')), y=Number(label.getAttribute('y'));
    if(y<top)label.setAttribute('y',labelSize);
    if(x===40){
     // Keep the bottom tick on its gridline, above the horizontal scale.
     label.setAttribute('y',Math.min(bottom+labelSize*.28,y));
    }else if(y>bottom){
     label.setAttribute('y',bottom+labelSize*1.25);
     if(x===48)label.setAttribute('text-anchor','start');
     if(label.textContent==='β'){label.setAttribute('x',610);label.setAttribute('y',labelSize);}
     if(x===620)label.setAttribute('text-anchor','end');
    }
    if(label.textContent==='Moment zátěže'){
     label.setAttribute('x',620);label.setAttribute('text-anchor','end');
     const sample=plot.background.querySelector('line');
     if(sample){sample.setAttribute('x1',335);sample.setAttribute('x2',360);sample.setAttribute('y1',labelSize*.7);sample.setAttribute('y2',labelSize*.7);}
    }
   }
  }
  SyncMath.svg(plot.background);
  plot.H=H;plot.labelSize=labelSize;plot.fitted=fitted;plot.key=key;
 }
 return plot;
}
function fitBackground(root,y,scale){
 for(const node of root.querySelectorAll(':scope > path')){
  node.setAttribute('d',node.getAttribute('d').replace(/^(M48 )(-?[\d.]+)/,(_,prefix,value)=>prefix+y(Number(value))));
 }
 for(const node of root.querySelectorAll('text,rect')){
  node.setAttribute('y',y(Number(node.getAttribute('y'))));
  if(node.hasAttribute('height'))node.setAttribute('height',Number(node.getAttribute('height'))*scale);
 }
}
function path(points,color,width=1.7,dash=''){return `<path d="${points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join('')}" fill="none" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;}
window.SyncCharts=function(s,a){
 const request=s.load,{capacity}=SyncPrinciple.loadLimits(s),{A,B}=SyncPrinciple.coefficients(s);
 const limit=Math.max(4,Math.ceil(capacity+2.25),Math.ceil(Math.abs(request)));
 const x=b=>48+(Math.PI+b)/(2*Math.PI)*572;
 const characteristic=preparePlot('characteristic',[A,B,limit,request].join(':'),fit=>{
  let markup=frame(limit,[-180,-90,0,90,180].map(d=>[x(d*Math.PI/180),d+'°']),'M',true);
  markup+='<path data-reference="shaft-load" d="M48 '+(130-request/limit*96)+'H620" stroke="#9c6143" stroke-width="1.7" stroke-dasharray="7 4"><title>Zadaný moment na hřídeli Mz</title></path><text x="620" y="265" text-anchor="end" font-size="11">β</text>';
  const y=v=>fit(130-v/limit*96),series={exc:[],rel:[],total:[]};
  for(let i=0;i<=240;i++){
   const b=-Math.PI+i/240*2*Math.PI,e=-A*Math.sin(b),r=-B*Math.sin(2*b);
   series.exc.push([x(b),y(e)]);series.rel.push([x(b),y(r)]);series.total.push([x(b),y(e+r)]);
  }
  return markup+'<g class="moment-curves">'+Object.keys(series).map(k=>path(series[k],colors[k],k==='total'?2.8:1.7)).join('')+'</g>';
 });
 const xc=x(a.beta),yc=characteristic.y(130-(a.exc+a.rel)/limit*96),yt=characteristic.y(130-a.total/limit*96);
 characteristic.series.innerHTML=`<path d="M${xc} 30V${characteristic.y(226)}" stroke="#b4c7c0"/><circle cx="${xc}" cy="${yc}" r="5" fill="white" stroke="#007e6c" stroke-width="2"/><path d="M${xc} ${yc}V${yt}" stroke="#346fc0" stroke-width="3"/><circle cx="${xc}" cy="${yt}" r="3.5" fill="#346fc0"/>`;
 const force=$('traceType').value==='force',lim=force?3:6,scale=force?.5:1;
 const trace=preparePlot('timeTrace',force,()=>frame(lim,[0,3,6,9,12].map(t=>[48+t/12*572,t+' s']),force?'Fₜ':'M')
  .replace('Motorický · +M','Kladný moment / síla').replace('Generátorický · −M','Záporný moment / síla')+
  (force?'':'<line x1="430" x2="457" y1="12" y2="12" stroke="#9c6143" stroke-width="2" stroke-dasharray="6 4"/><text x="464" y="16" font-size="13" style="fill:#9c6143">Moment zátěže</text>'));
 const start=Math.max(0,s.t-12);
 const series=force?['exc','rel','cage','total']:['exc','rel','cage','total','load'];
 trace.series.innerHTML=series.map(k=>path(s.history.map(p=>[48+(p.t-start)/12*572,trace.y(130-p[k]*scale/lim*96)]),k==='load'?'#9c6143':colors[k],k==='total'?2.6:k==='load'?2:1.3,k==='total'?'':k==='load'?'6 4':'4 3')).join('');
};})();
