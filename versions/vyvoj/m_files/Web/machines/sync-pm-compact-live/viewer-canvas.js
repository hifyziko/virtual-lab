/* Two views share one prepared field; decoding/colouring run off the UI thread. */
(()=>{'use strict';
const m=window.FIELD_META,$=id=>document.getElementById(id),N=m.times.length,n=m.n,r=m.r*1000,S=2*n-1,Q=360/(m.geometry_sector_deg||m.sector_deg),sectorAngle=(m.geometry_sector_deg||m.sector_deg)*Math.PI/180;
const cache=new Map(),requested=new Set(),pending=new Map();let current=0,shown=-1,playing=true,last=0,zoom=5,cx=0,cy=60,drag=false,loading=0;
const factor={mm:1,cm:10,m:1000}[m.cad.units];
const shapes=m.cad.objects.map(o=>{const p=new Path2D(),clip=new Path2D();for(const e of o.edges){if((m.sector_deg===90&&e.every(v=>Math.abs(v[0])<1e-7))||e.every(v=>Math.abs(v[1])<1e-7))continue;e.forEach((v,i)=>i?p.lineTo(v[0]*factor,v[1]*factor):p.moveTo(v[0]*factor,v[1]*factor));}
 if(o.conductor){let rest=o.edges.map(e=>e.map(v=>v.slice(0,2))),limit=rest.length+1;while(rest.length&&limit--){let chain=rest.pop();while(Math.hypot(chain.at(-1)[0]-chain[0][0],chain.at(-1)[1]-chain[0][1])>1e-5){let best=Infinity,idx=-1,rev=false;rest.forEach((e,i)=>{for(const end of [0,e.length-1]){const d=Math.hypot(chain.at(-1)[0]-e[end][0],chain.at(-1)[1]-e[end][1]);if(d<best){best=d;idx=i;rev=end!==0}}});if(idx<0||best>1e-4)break;let e=rest.splice(idx,1)[0];if(rev)e.reverse();chain.push(...e.slice(1));}chain.forEach((v,i)=>i?clip.lineTo(v[0]*factor,v[1]*factor):clip.moveTo(v[0]*factor,v[1]*factor));clip.closePath();}}
 if(o.name==='Rotor')cy=Math.max(...o.edges.flat().map(v=>Math.hypot(v[0],v[1])*factor));return {path:p,clip,conductor:o.conductor,rotating:o.rotating};});
function workerCode(){let cfg,map,signs,inside;onmessage=async({data:d})=>{if(d.init){cfg=d;const {n,S,anti,nx,sector}=d;const angle=sector*Math.PI/180;map=new Uint32Array(S*S);signs=new Int8Array(S*S);inside=new Uint8Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const xx=x-n+1,yy=n-1-y,q=Math.floor(((Math.atan2(yy,xx)+Math.PI*2)%(Math.PI*2))/angle),a=q*angle,c=Math.cos(a),s=Math.sin(a),ix=Math.min(n-1,Math.max(sector===180?1-n:0,Math.round(c*xx+s*yy))),iy=Math.min(n-1,Math.max(0,Math.round(-s*xx+c*yy))),i=y*S+x;map[i]=iy*nx+ix+(sector===180?n-1:0);signs[i]=anti&&q%2?-1:1;inside[i]=Math.hypot(xx,yy)<=n-1;}return}try{const v=new Float32Array(d.buffer),{n,S,anti,peaks,nx}=cfg,L=n*nx,B=new Uint8ClampedArray(S*S*4),J=new Uint8ClampedArray(S*S*4),A=new Float32Array(S*S),palette=[[0,0,255],[0,191,255],[0,223,128],[255,255,0],[255,128,0],[255,0,0]];
 function colour(a,i,t){t=Math.min(1,Math.max(0,t));const h=Math.min(4,Math.floor(t*5)),f=t*5-h;for(let c=0;c<3;c++)a[i+c]=Math.round(palette[h][c]+f*(palette[h+1][c]-palette[h][c]));a[i+3]=255;}
 const bv=new Float32Array(S*S),jv=new Float32Array(S*S);
 for(let i=0;i<S*S;i++){const k=map[i];A[i]=v[L+k]*signs[i];bv[i]=v[k];jv[i]=Math.abs(v[2*L+k]);}
 // Bounded separable cubic interpolation of scalar FEM values, before colour mapping.
 const H=2*S-1,HB=new Uint8ClampedArray(H*H*4),HJ=new Uint8ClampedArray(H*H*4);
 function midpoint(a,b,c,d){return Math.max(Math.min(b,c),Math.min(Math.max(b,c),(-a+9*b+9*c-d)/16));}
 function horizontal(v){const h=new Float32Array(S*H);for(let y=0;y<S;y++){const row=y*S,dest=y*H;for(let x=0;x<S;x++){h[dest+2*x]=v[row+x];if(x<S-1)h[dest+2*x+1]=midpoint(v[row+Math.max(0,x-1)],v[row+x],v[row+x+1],v[row+Math.min(S-1,x+2)]);}}return h;}
 const bh=horizontal(bv),jh=horizontal(jv);
 for(let y=0;y<H;y++){const yy=y/2,y0=Math.floor(yy),row=y0*H,odd=y%2,ra=Math.max(0,y0-1)*H,rc=Math.min(S-1,y0+1)*H,rd=Math.min(S-1,y0+2)*H;for(let x=0;x<H;x++){const xx=x/2;if((xx-n+1)**2+(yy-n+1)**2>(n-1)**2)continue;const i=(y*H+x)*4,b=odd?midpoint(bh[ra+x],bh[row+x],bh[rc+x],bh[rd+x]):bh[row+x],j=odd?midpoint(jh[ra+x],jh[row+x],jh[rc+x],jh[rd+x]):jh[row+x];colour(HB,i,b/peaks[0]);colour(HJ,i,j/peaks[2]);}}
 // Contours are prepared once per time step in this worker, shared by both views.
 const lines=[],step=2*peaks[1]/20;for(let y=0;y<S-1;y++)for(let x=0;x<S-1;x++){const a=A[y*S+x],b=A[y*S+x+1],c=A[(y+1)*S+x+1],e=A[(y+1)*S+x],first=Math.max(1,Math.ceil((Math.min(a,b,c,e)+peaks[1])/step)),last=Math.min(19,Math.floor((Math.max(a,b,c,e)+peaks[1])/step));for(let l=first;l<=last;l++){const level=-peaks[1]+step*l;let count=0,x1,y1,x2,y2;function hit(xx,yy){if(!count){x1=xx;y1=yy}else{x2=xx;y2=yy}count++;}if((a<level)!==(b<level))hit(x+(level-a)/(b-a),y);if((b<level)!==(c<level))hit(x+1,y+(level-b)/(c-b));if((c<level)!==(e<level))hit(x+1-(level-c)/(e-c),y+1);if((e<level)!==(a<level))hit(x,y+1-(level-e)/(a-e));if(count===2)lines.push(x1,y1,x2,y2);}}
 const b=await createImageBitmap(new ImageData(HB,H,H)),j=await createImageBitmap(new ImageData(HJ,H,H));postMessage({k:d.k,b,j,lines:new Float32Array(lines)},[b,j]);}catch(e){postMessage({k:d.k,error:String(e)})}};}
const worker=new Worker(URL.createObjectURL(new Blob(['('+workerCode.toString()+')()'],{type:'text/javascript'})));worker.postMessage({init:true,n,S,nx:m.nx||n,ny:m.ny||n,sector:m.sector_deg||90,anti:m.antiperiodic,peaks:m.peaks});
/* Lossless temporal decoding after bounded display quantization, off the UI thread. */
const rawFrames=new Map(),loadedBlocks=new Set(),blockScripts=new Map(),BS=m.compact.block_size;
function decodeCode(){onmessage=async({data:d})=>{try{const bytes=Uint8Array.from(atob(d.data),c=>c.charCodeAt(0)),plain=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),L=(d.nx||d.n)*(d.ny||d.n),T=d.count,frames=Array.from({length:T},()=>new Float32Array(3*L));let offset=0;
 for(let c=0;c<3;c++){const bits=d.bits[c],mask=(1<<bits)-1,half=1<<(bits-1),signed=c!==0,scale=signed?half-1:mask,low=plain.subarray(offset,offset+L*T),high=bits>8?plain.subarray(offset+L*T,offset+2*L*T):null;offset+=L*T*(bits>8?2:1);
  for(let p=0;p<L;p++){let q=0;for(let t=0;t<T;t++){const i=p*T+t,z=low[i]+(high?high[i]*256:0),delta=(z>>>1)^-(z&1);q=(q+delta)&mask;frames[t][c*L+p]=((signed&&q>=half?q-(1<<bits):q)/scale)*d.peaks[c];}}
 }if(offset!==plain.length)throw Error('Invalid block length');const buffers=frames.map(f=>f.buffer);postMessage({block:d.block,buffers},buffers);
 }catch(e){postMessage({block:d.block,error:String(e)})}};}
const decoder=new Worker(URL.createObjectURL(new Blob(['('+decodeCode.toString()+')()'],{type:'text/javascript'})));
window.receiveBlock=(block,count,data)=>{blockScripts.get(block)?.remove();blockScripts.delete(block);decoder.postMessage({block,count,data,n,nx:m.nx||n,ny:m.ny||n,bits:m.compact.bits,peaks:m.peaks});};
decoder.onmessage=({data:d})=>{if(d.error){loadedBlocks.delete(d.block);$('status').textContent='Chyba dat: '+d.error;playing=false;return}d.buffers.forEach((buffer,i)=>rawFrames.set(d.block*BS+i,buffer));const center=Math.floor(current/BS);for(const k of rawFrames.keys())if(Math.abs(Math.floor(k/BS)-center)>1&&!(m.loop&&k<BS)){rawFrames.delete(k);loadedBlocks.delete(Math.floor(k/BS));}prefetch();};
function loadBlock(block){if(block*BS>=N||loadedBlocks.has(block))return;loadedBlocks.add(block);const script=document.createElement('script');blockScripts.set(block,script);script.src='b'+String(block).padStart(4,'0')+'.js';script.onerror=()=>{loadedBlocks.delete(block);script.remove();$('status').textContent='Datový blok nelze načíst.';playing=false;};document.head.append(script);}
function request(k){if(k>=N||requested.has(k)||loading>=3)return;const buffer=rawFrames.get(k);if(!buffer){loadBlock(Math.floor(k/BS));return}requested.add(k);loading++;worker.postMessage({k,buffer});}
function prefetch(){request(current);for(let i=1;i<=8;i++)request(m.loop?(current+i)%N:current+i);loadBlock(Math.floor(current/BS)+1);}

worker.onmessage=({data:d})=>{loading--;if(d.error){requested.delete(d.k);$('status').textContent='Chyba dat: '+d.error;playing=false;return}const p=new Path2D();for(let i=0;i<d.lines.length;i+=4){p.moveTo((d.lines[i]/(S-1)*2-1)*r,(1-d.lines[i+1]/(S-1)*2)*r);p.lineTo((d.lines[i+2]/(S-1)*2-1)*r,(1-d.lines[i+3]/(S-1)*2)*r)}d.flux=p;delete d.lines;cache.set(d.k,d);for(const [k,f]of cache)if(cache.size>12&&k!==current&&!(m.loop&&current>N-12&&k<8)&&(k<current-2||k>current+9)){f.b.close();f.j.close();cache.delete(k);requested.delete(k)}if(d.k===current){shown=current;draw();$('play').disabled=false;}prefetch();};
function paint(canvas,x,y,span,frame){const ctx=canvas.getContext('2d'),sz=canvas.width,scale=sz/span;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#f5f9f8';ctx.fillRect(0,0,sz,sz);ctx.save();ctx.translate(sz/2,sz/2);ctx.scale(scale,-scale);ctx.translate(-x,-y);ctx.save();ctx.scale(1,-1);ctx.drawImage(frame.b,-r,-r,2*r,2*r);ctx.restore();
 const angle=m.rotor_angle_deg[shown]*Math.PI/180;
 const conductors=new Path2D();for(const o of shapes)if(o.conductor)for(let q=0;q<Q;q++){const a=q*sectorAngle+(o.rotating?angle:0);conductors.addPath(o.clip,new DOMMatrix([Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]));}
 ctx.save();ctx.clip(conductors);ctx.scale(1,-1);ctx.drawImage(frame.j,-r,-r,2*r,2*r);ctx.restore();ctx.strokeStyle='#173541b0';ctx.lineWidth=(canvas.id==='detail'?1.1:.85)*(canvas.width/canvas.clientWidth)/scale;ctx.lineCap='butt';ctx.stroke(frame.flux);
 const pixelRatio=canvas.width/canvas.clientWidth;ctx.strokeStyle='#102a35';ctx.lineWidth=(canvas.id==='detail'?1.55:1)*pixelRatio/scale;ctx.lineJoin='round';for(const o of shapes)for(let q=0;q<Q;q++){ctx.save();ctx.rotate(q*sectorAngle+(o.rotating?angle:0));ctx.stroke(o.path);ctx.restore()}ctx.restore();}
function draw(){const f=cache.get(shown);if(!f)return;paint($('whole'),0,0,2*r,f);paint($('detail'),cx,cy,2*r/zoom,f);const c=$('whole'),ctx=c.getContext('2d'),w=c.width/zoom,x=c.width*(cx/r+1)/2-w/2,y=c.height*(1-cy/r)/2-w/2;ctx.strokeStyle='#a56a00';ctx.lineWidth=2;ctx.setLineDash([7,4]);ctx.strokeRect(x,y,w,w);ctx.setLineDash([]);
 const root=$('guide').getBoundingClientRect(),source=$('whole').parentElement.getBoundingClientRect(),target=$('detail').parentElement.getBoundingClientRect(),sy=source.top-root.top+18;for(const p of $('guide').querySelectorAll('.guide-halo,.guide-line'))p.setAttribute('d',`M${source.right-root.left-5} ${sy}H${target.left-root.left+5}`);$('zoomTag').textContent='Výřez '+zoom+'×';
 if(window.HiFyzikoSpeedReading)HiFyzikoSpeedReading($('readout'),m.times[shown]*1000,m.speed_rpm[shown]);else $('readout').textContent=(m.times[shown]*1000).toFixed(1).replace('.',',')+' ms · '+m.speed_rpm[shown].toFixed(0)+' min⁻¹';$('time').value=shown;$('status').textContent=playing?'Přehrávání':'Připraveno';}
function resize(){for(const id of ['whole','detail']){const c=$(id),size=Math.max(160,Math.min(c.parentElement.clientWidth-20,innerWidth>650?innerHeight-230:600));c.style.width=size+'px';c.style.height=size+'px';c.style.margin='auto';const frame=window.frameElement;
 const frameScale=frame?.offsetWidth ? frame.getBoundingClientRect().width/frame.offsetWidth : 1;
 const pixels=Math.max(1,Math.min(2828,Math.round(c.getBoundingClientRect().width*frameScale*(devicePixelRatio||1))));
 if(c.width!==pixels||c.height!==pixels)c.width=c.height=pixels;}draw();}
function tick(now){if(playing&&now-last>=1000/40){const next=shown+1;if(next>=N){if(m.loop){if(m.closing_endpoint_removed)last=now;current=shown=0;prefetch();if(cache.has(0))draw()}else{playing=false;$('play').textContent='Přehrát';}}else if(cache.has(next)){current=shown=next;last=now;draw();prefetch();}else{$('status').textContent='Načítání dalšího kroku…';prefetch();}}requestAnimationFrame(tick);}
function move(e){const b=$('whole').getBoundingClientRect(),half=r/zoom;cx=Math.max(-r+half,Math.min(r-half,((e.clientX-b.left)/b.width*2-1)*r));cy=Math.max(-r+half,Math.min(r-half,(1-(e.clientY-b.top)/b.height*2)*r));draw();}
$('whole').onpointerdown=e=>{drag=true;e.currentTarget.setPointerCapture(e.pointerId);move(e)};$('whole').onpointermove=e=>{if(drag)move(e)};$('whole').onpointerup=()=>drag=false;$('whole').onpointercancel=()=>drag=false;
$('zoom').onchange=()=>{zoom=+$('zoom').value;draw()};$('play').onclick=()=>{if(shown===N-1){current=0;shown=-1;prefetch()}playing=!playing;$('play').textContent=playing?'Pozastavit':'Přehrát';};$('time').max=N-1;$('time').oninput=()=>{playing=false;$('play').textContent='Přehrát';current=+$('time').value;if(cache.has(current)){shown=current;draw()}else $('status').textContent='Načítání vybraného okamžiku…';prefetch()};document.onvisibilitychange=()=>{if(document.hidden){playing=false;$('play').textContent='Přehrát'}};window.onpagehide=()=>{worker.terminate();decoder.terminate()};window.onresize=resize;
const hostFrame=window.frameElement;
if(hostFrame){
 let lastTransform=hostFrame.style.transform;
 const observer=new MutationObserver(()=>{
  if(lastTransform===hostFrame.style.transform)return;
  lastTransform=hostFrame.style.transform;
  resize();
 });
 observer.observe(hostFrame,{attributes:true,attributeFilter:['style']});
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
}
$('play').textContent='Pozastavit';$('scales').textContent='|B|: 0–'+m.peaks[0].toFixed(2)+' T · |J|: 0–'+m.peaks[2].toFixed(2)+' A/mm²';resize();prefetch();requestAnimationFrame(tick);
})();
