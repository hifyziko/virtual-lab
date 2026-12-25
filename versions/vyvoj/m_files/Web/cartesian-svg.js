/* Desktop Cartesian plots. Keep each experiment's data, selection events and
   coordinate transforms. Diagrams that draw directly on canvas are separate. */
(()=>{
'use strict';
const charts={
 '01-drazky':['mmf','currents','fund'],'02-rozloha':[0,1,2,3],'03-pohyb':[1,2,3],
 '04-cinitel':[0,1,2,3],'05-drazkove':[0,1],'06-casoprostor':[0,1,2],
 '07-vinuti':[0,1,2,3],'10-asynchronni':[1],'12-krok':[0,1,2,3],
 'tocive-pole':[1,3],'08-vozidla':[1,2,3]
};
const {attach,label,math}=HiFyzikoPlot;
const desktop=()=>innerWidth>=HiFyzikoTokens.spec.desktop&&!document.documentElement.classList.contains('telefon');
const originalPanel=Lab.panel;
Lab.panel=function(id,...args){
 const html=originalPanel(id,...args);
 if(desktop()&&location.hash==='#10-asynchronni'&&['plot0','plot2'].includes(id))
  return html.replace('<div class="canvaswrap"><canvas ','<div class="canvaswrap" style="position:relative"><svg data-motor-scene data-plain-svg style="position:absolute;inset:0;display:block;width:100%;height:100%" ').replace('</canvas>','</svg>');
 if(!desktop()||!charts[location.hash.slice(1)]?.some(k=>(typeof k==='number'?'plot'+k:k)===id))return html;
 return html.replace('<div class="canvaswrap"><canvas ','<div class="canvaswrap" style="position:relative"><svg data-cartesian style="position:absolute;inset:0;display:block;width:100%;height:100%" ').replace('</canvas>','</svg>');
};
const mathNames={
 'B/Bref':'B/B_{\\mathrm{ref}}','2B₁B₂ / Bref²':'2B_1 B_2/B_{\\mathrm{ref}}^2','p/pref':'p/p_{\\mathrm{ref}}',
 'i / Imax':'i/I_{\\mathrm{max}}','i / Iref':'i/I_{\\mathrm{ref}}',
 'kᵧ':'k_\\mathrm{y}','kᵣ':'k_\\mathrm{r}','kᵥ':'k_\\mathrm{v}','|kᵣ|':'|k_\\mathrm{r}|','|kᵥ|':'|k_\\mathrm{v}|',
 '|kp(ν)|':'|k_\\mathrm{p}(\\nu)|','kₚ(n)':'k_\\mathrm{p}(\\nu)','|kₚ(n)|':'|k_\\mathrm{p}(\\nu)|',
 'ot/min':'\\mathrm{ot/min}','kW':'\\mathrm{kW}','kWh/100 km':'\\mathrm{kWh}/100\\,\\mathrm{km}'
};
const num=v=>String(v).replace(/\s/g,'').replace(/[.,]/,'{,}').replace('−','-');
const fmt=v=>Math.abs(v)<1e-10?'0':num(Number(v.toPrecision(7)).toLocaleString('cs-CZ',{useGrouping:false,maximumFractionDigits:5}));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const n=x=>Math.round(x*100)/100;
function caption(x,y,text,angle=0,color='#294c58',align='center',small=false){
 const name=mathNames[text],digits=/^[−+-]?[\d\s]+([.,]\d+)?$/.test(text),harmonic=/^([νμ])\s*=\s*(\d+)$/.exec(text);
 if(/^[UVW][₁₂]$/.test(text))return label(x,y,text[0]+'_'+(text[1]==='₁'?1:2),'tick',align,color);
 const phase=/^F([123])(?::\s*([\d.,]+))?$/.exec(text);
 if(phase)return label(x,y,'F_'+phase[1]+(phase[2]?':'+num(phase[2]):''),'tick',align,color);
 const result=/^(?:ν=(\d+) · )?\|kᵣ\|\s*=\s*([\d.,]+)$/.exec(text);
 if(result)return label(x,y,(result[1]?'\\nu='+result[1]+'\\;\\cdot\\;':'')+'|k_{\\mathrm r}|='+num(result[2]),'tick',align,color);
 const tex=name||(digits?num(text):harmonic?'\\'+(harmonic[1]==='ν'?'nu':'mu')+'='+harmonic[2]:null);
 const anchor=align==='left'?0:align==='right'?520:260;
 const symbols={'ν':'\\nu','μ':'\\mu','ωt':'\\omega t','β':'\\beta','T₁':'T_1','F₁':'F_1','min⁻¹':'\\mathrm{min}^{-1}','B':'B','Nm':'\\mathrm{Nm}','km/h':'\\mathrm{km/h}','n':'n'};
 const html=tex?'':esc(text).replace(/ωt|T₁|F₁|min⁻¹|km\/h|ν|μ|β|\b(?:B|Nm|n)\b/g,k=>math(symbols[k]));
 const size='var(--hf-'+(small&&!(angle&&text==='Ostatní: % vlastní reference')?'ticks':'axis')+')';
 const inner=tex?label(0,0,tex,name?'axis':'tick',align,color):
  '<foreignObject x="'+(-anchor)+'" y="-24" width="520" height="48" style="overflow:visible;pointer-events:none"><div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:'+({left:'flex-start',center:'center',right:'flex-end'})[align]+';height:100%"><span data-caption="" style="white-space:nowrap;line-height:1.15;font-size:'+size+'!important;font-family:Segoe UI,system-ui,sans-serif;font-weight:400;color:'+color+'">'+html+'</span></div></foreignObject>';
 return '<g transform="translate('+n(x)+' '+n(y)+') rotate('+angle+')">'+inner+'</g>';
}
function ticks(lo,hi,count){
 const raw=(hi-lo)/Math.max(1,count),unit=10**Math.floor(Math.log10(raw));
 const step=[1,2,2.5,5,10].find(v=>v*unit>=raw)*unit;
 if(!Number.isFinite(step)||step<=0)return [];
 const first=Math.ceil(lo/step-1e-8),last=Math.floor(hi/step+1e-8);
 return Array.from({length:Math.min(100,last-first+1)},(_,i)=>(i+first)*step);
}
function trace(xs,ys,X,Y){
 let d='',pen=false;
 for(let i=0;i<xs.length;i++){
   if(!Number.isFinite(xs[i])||!Number.isFinite(ys[i])){pen=false;continue}
   d+=(pen?'L':'M')+n(X(xs[i]))+' '+n(Y(ys[i]));pen=true;
 }
 return d;
}
function chart(svg,xlim,ylim,xlabel='',ylabel='',opts={}){
 const rect=svg.getBoundingClientRect(),w=rect.width,h=rect.height;
 if(w<60||h<50)return null;
 const scale=HiFyzikoTokens.scale(innerWidth),id='xy-'+svg.id;
 const ee=svg.id==='ee-chart',winding=opts.bare||svg.id==='plot0'&&location.hash==='#07-vinuti';
 const yTicks=ticks(...ylim,Math.max(3,Math.floor((h-58*scale)/(50*scale))));
 const digits=Math.max(2,...yTicks.map(v=>fmt(v).replace('{,}',',').length));
 const topName=ylabel&&!mathNames[ylabel]&&ylabel.length*10*scale>h-74*scale;
 const pad={l:Math.ceil((digits*10+12+(!topName&&ylabel||ee?27:4))*scale),
   r:Math.ceil((opts.textRight?90:opts.rightAxis?78:29)*scale),t:Math.ceil((topName?38:17)*scale),b:Math.ceil(58*scale)};
 if(winding)Object.assign(pad,{l:14,r:14,t:14,b:14});
 if(opts.bare)Object.assign(pad,{l:16*w/svg.clientWidth,r:16*w/svg.clientWidth,t:16*h/svg.clientHeight,b:16*h/svg.clientHeight});
 const l=pad.l,r=w-pad.r,t=pad.t,b=h-pad.b;
 if(r<=l||b<=t)return null;
 const X=x=>l+(x-xlim[0])/(xlim[1]-xlim[0])*(r-l),Y=y=>b-(y-ylim[0])/(ylim[1]-ylim[0])*(b-t);
 const view='0 0 '+w+' '+h;
 if(svg.getAttribute('viewBox')!==view)svg.setAttribute('viewBox',view);
 svg.setAttribute('data-plain-svg','');attach(svg);
 const cacheKey=[view,scale,...xlim,...ylim,xlabel,ylabel,opts.rightAxis,opts.rightColor].join('|');
 if(svg.dataset.axes!==cacheKey){
   let grid='',names='';
   const gridline=(d,x)=>'<path d="'+d+'" class="'+(Math.abs(x)<1e-9?'hf-zero':'hf-grid')+'"/>';
   const degree=xlabel.includes('°')&&xlim[1]-xlim[0]===360;
   const count=r-l>=710*scale?8:4;
   const xt=degree?Array.from({length:count+1},(_,i)=>xlim[0]+360*i/count):ticks(...xlim,Math.max(2,Math.floor((r-l)/(97*scale))));
   for(const v of xt){grid+=gridline('M'+n(X(v))+' '+t+'V'+b,v);names+=label(X(v),b+16*scale,fmt(v))}
   for(const v of yTicks){grid+=gridline('M'+l+' '+n(Y(v))+'H'+r,v);names+=label(l-9*scale,Y(v),fmt(v),'tick','right')}
   if(opts.rightAxis){
    const [lo,hi]=opts.rightAxis;
    for(const v of ticks(lo,hi,b-t<100*scale?2:4)){
     const y=b-(v-lo)/(hi-lo)*(b-t);
     names+=label(r+7*scale,y,fmt(v),'tick','left',opts.rightColor);
    }
   }
   if(xlabel)names+=caption((l+r)/2,h-14*scale,xlabel);
   if(ylabel)names+=topName?caption(l,14*scale,ylabel,0,'#294c58','left'):caption(14*scale,(t+b)/2,ylabel,-90);
   const backdrop=winding?'':'<rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'" rx="6" fill="url(#'+id+'-wash)" stroke="#bacbc6"/><g>'+grid+'</g>';
   svg.innerHTML='<defs><linearGradient id="'+id+'-wash" x2="0" y2="1"><stop stop-color="#f9fbfc"/><stop offset="1" stop-color="#f0f7f4"/></linearGradient><clipPath id="'+id+'-clip"><rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'"/></clipPath></defs>'+
    backdrop+'<g data-xy-data=""></g><g data-xy-axes="">'+(winding?'':names)+'</g>';
   svg.dataset.axes=cacheKey;
 }
 const clip=' clip-path="url(#'+id+'-clip)"';
 let drawing='',lights=0;
 const layer=svg.querySelector('[data-xy-data]');
 queueMicrotask(()=>{if(layer.isConnected&&layer._markup!==drawing){layer.innerHTML=drawing;layer._markup=drawing}});
 const dash=a=>a?.length?' stroke-dasharray="'+a.join(' ')+'"':'';
 // Existing annotation helpers use a small set of path commands. They share
 // the curve's coordinates and clipping, including selection and pointer marks.
 let path='',stack=[];
 const style=['strokeStyle','fillStyle','lineWidth','globalAlpha','dash','textAlign','textBaseline','font','tx','ty','rotation'];
 const c={canvas:svg,strokeStyle:'#294c58',fillStyle:'#294c58',lineWidth:1,globalAlpha:1,dash:[],tx:0,ty:0,rotation:0,
 save(){stack.push(style.map(k=>this[k]))},restore(){const a=stack.pop();if(a)style.forEach((k,i)=>this[k]=a[i])},
 translate(x,y){this.tx+=x;this.ty+=y},rotate(a){this.rotation+=a*180/Math.PI},
 setLineDash(a){this.dash=a},beginPath(){path=''},closePath(){path+='Z'},
 moveTo(x,y){path+='M'+n(x)+' '+n(y)},lineTo(x,y){path+='L'+n(x)+' '+n(y)},
 rect(x,y,a,d){path+='M'+x+' '+y+'h'+a+'v'+d+'h'+(-a)+'Z'},
 roundRect(x,y,a,d,r){path+='M'+(x+r)+' '+y+'h'+(a-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(d-2*r)+'q0 '+r+' '+(-r)+' '+r+'h'+(2*r-a)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+'v'+(2*r-d)+'q0 '+(-r)+' '+r+' '+(-r)+'Z'},
 arc(x,y,r){path+='M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0'},
 clip(){/* All plot primitives already use the data rectangle. */},
 clearRect(){drawing=''},
 fillRect(x,y,a,d){this.beginPath();this.rect(x,y,a,d);this.fill()},
 strokeRect(x,y,a,d){this.beginPath();this.rect(x,y,a,d);this.stroke()},
 fill(){drawing+='<path'+clip+' d="'+path+'" fill="'+this.fillStyle+'" opacity="'+this.globalAlpha+'"/>'},
 stroke(){drawing+='<path'+clip+' d="'+path+'" fill="none" stroke="'+this.strokeStyle+'" stroke-width="'+this.lineWidth+'" opacity="'+this.globalAlpha+'"'+dash(this.dash)+'/>'},
 measureText(s){return {width:String(s).length*10*scale}},
 fillText(s,x,y){
  const turn=this.rotation,vertical=turn!==0;
  let px=this.tx+x,py=this.ty+y-(this.textBaseline==='middle'||vertical?0:4*scale);
  if(vertical&&opts.textRight){px=w-15*scale;py=(b+t)/2}
  if(this.textBaseline==='top')py+=12*scale;
  if(winding&&s==='N')py+=10*scale;
  drawing+=caption(px,py,s,turn,this.fillStyle,this.textAlign||'center',true);
 }};
 return {c,w,h,X,Y,pad,textScale:scale,
   line(xs,ys,color,width=1.5,dashes=[]){
    const d=trace(xs,ys,X,Y);if(!d)return;
    drawing+='<path'+clip+' d="'+d+'" fill="none" stroke="'+color+'" '+(width>=2?'class="hf-trace"':'stroke-width="'+width+'"')+dash(dashes)+'/>';
   },
   lineRight(xs,ys,color,width,dashes){const [lo,hi]=opts.rightAxis;this.line(xs,ys.map(v=>ylim[0]+(v-lo)*(ylim[1]-ylim[0])/(hi-lo)),color,width,dashes)},
   dot(x,y,color,radius=HiFyzikoTokens.spec.marker-1){drawing+='<circle'+clip+' cx="'+n(X(x))+'" cy="'+n(Y(y))+'" r="'+(radius+.5)+'" fill="'+color+'" stroke="white" stroke-width="'+HiFyzikoTokens.spec.zero+'"/>'},
   underlight(xs,ys,color){drawing+='<g'+clip+'>'+ChartUnderlight.svg(id+'-light-'+lights++,trace(xs,ys,X,Y),color,Y(0))+'</g>'}
 };
}
Lab.energySVG=canvas=>{
 if(!desktop())return canvas;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.id=canvas.id;svg.setAttribute('data-cartesian','');
 svg.style.cssText='display:block;width:100%;height:100%;position:absolute;inset:0';
 canvas.replaceWith(svg);return svg;
};
const bars=Lab.vehicleContributions;
Lab.vehicleContributions=function(svg,values,colors,unit,bounds){
 if(svg.localName!=='svg')return bars.apply(this,arguments);
 const {width:w,height:h}=svg.getBoundingClientRect();if(!w||!h)return;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('data-plain-svg','');attach(svg);
 const k=HiFyzikoTokens.scale(innerWidth),left=106*k,right=w-112*k,top=27*k;
 const row=(h-53*k)/4,names=['Valení','Vzduch','Svah','Celkem'];
 const X=v=>left+(v-bounds[0])*(right-left)/(Math.max(1,bounds[1])-bounds[0]),zero=X(0);
 let out=caption(w-16,14*k,unit,0,'#536c76','right');
 values.forEach((v,i)=>{
  const y=top+row*(i+.5),thick=Math.min(22*k,row*.36),x=X(v);
  if(i===3)out+='<rect x="8" y="'+(y-.45*row)+'" width="'+(w-16)+'" height="'+row*.9+'" rx="7" fill="#f0f6f4"/>';
  out+=caption(16,y,names[i],0,colors[i],'left',true);
  for(const [x0,width,fill] of [[left,right-left,'#e9efed'],[Math.min(x,zero),Math.abs(x-zero),colors[i]]])
   out+='<rect x="'+x0+'" y="'+(y-thick/2)+'" width="'+width+'" height="'+thick+'" rx="5" fill="'+fill+'"/>';
  out+=label(w-16,y,num(v.toFixed(1)),'tick','right',colors[i]);
 });
 if(bounds[0]<0)out+='<path d="M'+zero+' '+top+'v'+(row*4)+'" stroke="#8ba39d" stroke-dasharray="3 4"/>';
 svg.innerHTML=out+caption(16,h-13*k,w<420?'Záporné = ve směru jízdy.':'Záporné hodnoty působí ve směru jízdy.',0,'#637980','left',true);
};
const original=Lab.chart;
Lab.chart=function(surface,...args){
 if(surface.localName==='svg'&&surface.hasAttribute('data-cartesian'))return chart(surface,...args);
 return original.call(this,surface,...args);
};
})();
