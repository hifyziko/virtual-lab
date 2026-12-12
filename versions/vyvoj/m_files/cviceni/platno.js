// Podsvícení se kreslí souvisle směrem k nule. Ostré čáry přijdou nad všechny stíny.
function plotCurves(ctx,left,right,zero,curves){
 const paths=curves.map(([data,color,width,dash=[],strength])=>{
  const trace=data instanceof Path2D?data:new Path2D();
  if(trace!==data)for(const [x,y] of data)trace.lineTo(x,y);
  ChartUnderlight.canvasArea(ctx,trace,left,right,zero,color,strength);
  return [trace,color,width,dash]
 });
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 for(const [trace,color,width,dash] of paths){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke(trace)
 }
 ctx.restore()
}

function experiment(root,description){
 const green='#007965',blue='#315eac',gold='#a75b08',pink='#b02a55',ink='#173344',muted='#496672',grid='#d5e5e0',tau=Math.PI*2;
 const fmt=(n,d=0)=>Number(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('.',',').replace('-','−');
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 root.innerHTML='<div class="ex-tools"></div><canvas tabindex="0"></canvas>';
 root.style.cssText='display:grid;grid-template-rows:auto minmax(0,1fr);gap:6px;min-height:0;min-width:0';
 const bar=root.firstElementChild,canvas=root.lastElementChild,ctx=canvas.getContext('2d');
 bar.style.cssText='display:flex;align-items:center;gap:.65em;padding-bottom:.4em;border-bottom:1px solid #d5e5e0;white-space:nowrap;min-height:2.55em';
 canvas.style.cssText='width:100%;height:100%;min-height:0;touch-action:none;display:block;cursor:crosshair;outline-offset:-1px';
 canvas.setAttribute('aria-label',description);
 let W,H,f,live=true,paint,track,onpress,onmove;
 function button(txt,action,big=false){
  const b=document.createElement('button');b.textContent=txt;if(big)b.className='primary';bar.append(b);
  b.onclick=()=>{action();draw()};return b
 }
 function tag(txt,color=ink,styles=''){
  const e=document.createElement('strong');e.style.cssText='color:'+color+';font-weight:600;'+styles;e.textContent=txt;bar.append(e);return e
 }
 function range(name,lo,hi,step,value,format,change,c=green){
  const group=document.createElement('label');
  group.style.cssText='display:flex;align-items:center;gap:.6em;min-width:160px;flex:1;font-weight:600;color:'+c;
  group.innerHTML='<span>'+name+'</span><input type="range"><output style="min-width:5.7em;font-weight:600;text-align:right"></output>';bar.append(group);
  const a=group.querySelector('input');Object.assign(a,{min:lo,max:hi,step});a.style.cssText='flex:1;width:90px;color:'+c+';accent-color:'+c;
  function set(v){
   a.value=v;
   const label=format(+a.value),t=(+a.value-lo)/(hi-lo);
   a.style.setProperty('--pos','calc('+100*t+'% + '+(0.5-t)*18+'px)');
   a.setAttribute('aria-valuetext',label);
   if(group.lastChild.textContent!==label)group.lastChild.textContent=label
  }
  set(value);a.oninput=()=>{set(+a.value);change(+a.value);draw()};
  return {group,set,a}
 }
 function line(x1,y1,x2,y2,c=grid,l=1,dash=[]){
  ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=l;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])
 }
 function path(points,c=green,l=2.6,dash=[],fill=false){
  if(!points.length)return;
  ctx.beginPath();ctx.setLineDash(dash);ctx.lineWidth=l;ctx.strokeStyle=c;
  for(const [x,y] of points)ctx.lineTo(x,y);
  if(fill){ctx.closePath();ctx.fillStyle=c;ctx.fill()}else ctx.stroke();ctx.setLineDash([])
 }
 function rect(x,y,w,h,c,rad=0){ctx.beginPath();ctx.roundRect(x,y,w,h,rad);ctx.fillStyle=c;ctx.fill()}
 function text(x,y,s,c=ink,align='center',sz=f,b=450){ctx.font=b+' '+sz+'px "Segoe UI",sans-serif';ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);return ctx.measureText(s).width}
 function dot(x,y,c=green,r=6,border='white',s=2){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill();if(s>0){ctx.strokeStyle=border;ctx.lineWidth=s;ctx.stroke()}}
 function handle(x,y,c,txt='↔'){
  dot(x,y,c+'25',f*1.24,'',0);dot(x,y,c,f*.91,'white',2.2);
  if(txt==='●'){dot(x,y,'white',f*.27,'',0);return}
  ctx.save();ctx.translate(x,y);if(txt==='↕')ctx.rotate(tau/4);ctx.scale(f,f);
  path([[-.59,0],[-.25,-.28],[-.25,-.07],[.25,-.07],[.25,-.28],[.59,0],[.25,.28],[.25,.07],[-.25,.07],[-.25,.28]],'white',0,[],true);
  ctx.restore()
 }
 function label(x,y,s,c=ink){
  ctx.font='600 '+f+'px "Segoe UI"';const width=ctx.measureText(s).width+f*1.4;x=clamp(x,width/2+1,W-width/2-1);
  rect(x-width/2,y-f*.91,width,1.82*f,c,7);text(x,y-1,s,'white','center',f,600)
 }
 function legend(entries,x,y){
  for(const [s,c,dash]of entries){line(x,y,x+1.6*f,y,c,3,dash);x+=2*f;x+=text(x,y,s,c,'left',f,600)+1.55*f}
 }
 function draw(){
  if(!live||!paint||!canvas.clientWidth||!canvas.clientHeight)return;
  const dpr=Math.max(1.5,window.devicePixelRatio||1);
  W=canvas.clientWidth;H=canvas.clientHeight;f=clamp(Math.round(Math.min(W/75,H/26)),16,24);
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.lineJoin='round';ctx.lineCap='round';paint(W,H,f)
 }
 const xy=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
 canvas.onpointerdown=e=>{
  if(e.button||!onpress||track)return;
  const move=onpress(...xy(e));if(!move)return;
  canvas.focus({preventScroll:true});track={id:e.pointerId,move};canvas.setPointerCapture(e.pointerId);
  move(...xy(e));draw()
 };
 canvas.onpointermove=e=>{if(track?.id===e.pointerId){track.move(...xy(e));draw()}else if(!track&&onmove)onmove(...xy(e))};
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===track?.id){track=null;draw()}};
 const obs=new ResizeObserver(draw);obs.observe(canvas);
 const start=(fn,down,hover,cleanup)=>{paint=fn;onpress=down;onmove=hover;draw();return()=>{live=false;obs.disconnect();cleanup?.()}};
 return {canvas,bar,ctx,green,blue,gold,pink,ink,muted,grid,tau,fmt,clamp,button,tag,range,line,path,rect,text,dot,handle,label,legend,draw,start};
}
