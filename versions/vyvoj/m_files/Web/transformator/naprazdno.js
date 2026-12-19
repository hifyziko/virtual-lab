// Sum simultaneous samples before spectral analysis. The common component
// of line currents differs from that of the three primary coils in delta.
function commonSpectrum(record,first,current){
 const rows=current?['Přívody','Primár','Sekundár']:['Ind. primár','Ind. sekundár','Sdr. sekundár'];
 const orders=[3,9,15],acc=rows.map(()=>orders.map(()=>[0,0]));
 const mean=v=>(v[0]+v[1]+v[2])/3;
 record.forEach((r,k)=>{
  const values=current?[mean(r.line),mean(r.i),mean(r.secondary)]:
   [1000*mean(r.ep),1000*mean(r.e),1000*((r.u[0]-r.u[1])+(r.u[1]-r.u[2])+(r.u[2]-r.u[0]))/3];
  orders.forEach((h,j)=>{
   const angle=h*Math.PI*(k-first)/120,x=Math.cos(angle),y=Math.sin(angle);
   values.forEach((v,i)=>{acc[i][j][0]+=v*x;acc[i][j][1]+=v*y});
  });
 },first,first+240);
 return rows.map((name,i)=>[name,...acc[i].map(pair=>Math.hypot(...pair)*Math.SQRT2/240)]);
}

// Both inputs are sampled at the same instants. Moving the clip selects a
// different signal from the same transient without restarting the solver.
function createTransformerScope(panel){
 const $=id=>document.getElementById(id),svg=$('plot'),slider=$('cursor'),base=$('timebase');
 let N=3840,last=N-1,margin=25,follow=false,steady=false;
 const ranges=new Map();
 let preview=null,record=null,channels=[],start=0,end=last,animation=0,adaptive=true,markers=[],fftStart=-1;
 const fmt=(v,n=2)=>Number(v.toFixed(n)).toString().replace('.',',');
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 // Match the physical size of the controls even inside a scaled lesson.
 const size=g=>{
  const scale=Math.max(1,parseFloat(getComputedStyle(g).fontSize)/14);
  const w=g.clientWidth/scale,h=g.clientHeight/scale;
  if(w&&h)g.setAttribute('viewBox','0 0 '+w+' '+h);
  return {w,h};
 };
 const left=54,right=()=>svg.viewBox.baseVal.width-margin;
 const fraction=()=>record?(+slider.value-start)/(end-start):NaN;
 const text=(x,y,s,color='#264551',align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" style="fill:'+color+'">'+s+'</text>';
 function stop(){cancelAnimationFrame(animation);animation=0;$('play').textContent='Spustit'}
 const slow=()=>{const v=+$('slow').value;return v<=10?v:v<=19?(v-9)*10:(v-18)*100};
 $('slow').oninput=()=>$('slowFactor').textContent=slow()+'×';
 $('play').onclick=()=>{
  if(animation)return stop();
  manual();
  if(+slider.value===last)slider.value=0;
  let prev=performance.now(),pos=+slider.value;
  function frame(now){
   pos=Math.min(last,pos+Math.min(100,now-prev)*(end-start)*.55/(2400*slow()));
   if(pos>=last){slider.value=last;cursor();stop();return}
   prev=now;slider.value=Math.floor(pos);cursor();animation=requestAnimationFrame(frame);
  }
  $('play').textContent='Pozastavit';animation=requestAnimationFrame(frame);
 };
 function windowAt(first,width){
  start=clamp(Math.round(first),0,last-width);end=start+width;
  slider.value=clamp(+slider.value,start,end);
  render();
 }
 function zoom(){
  const z=+base.value/500;
  const width=Math.min(last,Math.round(719*(z<1?((record?.target||N)-1)/719:16/719)**Math.abs(z-1)));
  windowAt(+slider.value-width*clamp(fraction()||0,0,1),width);
 }
 function manual(){follow=steady=false;lengthLabel()}
 base.oninput=()=>{manual();zoom()};
 slider.oninput=()=>{manual();stop();cursor()};
 const bounds=()=>[left,right()];
 ConverterDiagram.bindWheelTimebase(svg,base,bounds,f=>{stop();slider.value=Math.round(start+f*(end-start))});
 ConverterDiagram.bindTimeCursor(svg,bounds,fraction,f=>{
  slider.value=Math.round(start+f*(end-start));cursor();
 },()=>{
  const first=start,width=end-start,pos=+slider.value;
  return delta=>{slider.value=pos;windowAt(first-delta*width,width)};
 },()=>{manual();stop()});
 function cursor(){
  if(!record)return;
  const pos=+slider.value;
  if(pos<start||pos>end)return windowAt(pos-(end-start)/2,end-start);
  const x=left+(right()-left)*fraction();
  $('trNow').textContent=fmt((pos+.5)/12,3)+' ms';
  const first=Math.min(pos,N-240);
  const rms=channels.slice(0,2).map(ch=>{
   if(!ch.valid||first<ch.first)return '';
   let sum=0;
   for(let k=first;k<first+240;k++)sum+=ch.data[k]**2;
   const value=Math.sqrt(sum/240),milli=ch.key==='I'&&value<1;
   return ch.key+' '+fmt(milli?1000*value:value,3)+' '+(ch.key==='U'?'V':milli?'mA':'A');
  }).filter(Boolean);
  $('trRms').textContent='Zdroj '+fmt(100*record.levelAt(pos+.5),1)+' %'+(rms.length?' · RMS · '+rms.join(' · '):'');
  $('marker')?.setAttribute('transform','translate('+x+' 0)');
  for(const {ch,y} of markers){
   const value=ch.data[pos],dot=$('curveMarker'+ch.key);
   if(!dot)continue;
   dot.style.display=Number.isFinite(value)?'':'none';
   dot.setAttribute('cx',x);dot.setAttribute('cy',y(value||0));
   $('instant'+ch.key).textContent=Number.isFinite(value)?fmt(value*ch.factor,3)+' '+ch.unit:'—';
  }
  if(!$('fftView').hidden)fft(pos);
 }
 // Mixed-radix FFT, 240 samples at 12 kHz. A rectangular window spans
 // exactly one fundamental period, retaining the 50 Hz bin spacing.
 function transform(a){
  const n=a.length;
  if(n===1)return [[a[0],0]];
  const r=n%2===0?2:n%3===0?3:5,m=n/r;
  const sub=Array.from({length:r},(_,j)=>transform(Array.from({length:m},(_,k)=>a[k*r+j])));
  return Array.from({length:n},(_,k)=>{
   let x=0,y=0;
   for(let j=0;j<r;j++){
    const [u,v]=sub[j][k%m],angle=-2*Math.PI*k*j/n,c=Math.cos(angle),s=Math.sin(angle);
    x+=u*c-v*s;y+=u*s+v*c;
   }
   return [x,y];
  });
 }
 let fftKey='I';
 function selectSpectrum(key){
  fftKey=key;
  for(const k of ['I','U'])$('fftPick'+k).setAttribute('aria-pressed',k===key);
  fftStart=-1;
  if(!$('fftView').hidden)fft(+slider.value);
 }
 for(const key of ['I','U'])$('fftPick'+key).onclick=()=>selectSpectrum(key);
 function channelUnits(ch,peak){
  if(ch.key==='F'){ch.factor=1000;ch.unit='mWb';return}
  ch.factor=ch.key==='I'?(peak<1?1000:1):((peak>=10000)?0.001:1);
  ch.unit=ch.key==='I'?(ch.factor===1000?'mA':'A'):(ch.factor===.001?'kV':'V');
 }
 function fft(pos){
  const first=Math.min(pos,N-240);
  if(first===fftStart)return;
  fftStart=first;
  $('fftWindow').textContent=record?'FFT · '+fmt(first/12)+'–'+fmt((first+240)/12)+' ms':'FFT';
  for(const k of ['I','U'])$('fft'+k).style.display=k===fftKey?'':'none';
  const shade=$('fftShade');
  if(shade)shade.setAttribute('transform','translate('+(left+(first-start)*(right()-left)/(end-start))+' 0)');
  const ch=channels.find(c=>c.key===fftKey),g=$('fft'+fftKey);
  const table=$('trCommon');
  table.hidden=!record;
  if(record){
   const currents=fftKey==='I',rows=commonSpectrum(record,first,currents);
   const value=x=>x<1e-6?'0':x<.001?'&lt;0,001':fmt(x,x>=100?1:3);
   table.innerHTML='<b>'+(currents?'I₀ [mA]':'U₀ [mV]')+'</b><b>μ = 3</b><b>μ = 9</b><b>μ = 15</b>'+
    rows.map(([name,...v])=>'<span>'+name+'</span>'+v.map(x=>'<span>'+value(x)+'</span>').join('')).join('');
  }
  if(ch){
   const {w,h}=size(g);
   if(!record||!ch.valid||!w||!h){g.innerHTML=record?text(w/2,h/2,ch.name):'';return}
   const samples=ch.data.subarray(first,first+240);
   if(first<ch.first){g.innerHTML=text(w/2,h/2,'Chybí společný potenciál');return}
   if(!ch.show)channelUnits(ch,Math.max(...samples.map(Math.abs)));
   const bins=transform(samples).slice(0,w<440?16:21)
    .map(([x,y],k)=>Math.hypot(x,y)*(k?Math.SQRT2:1)*ch.factor/240);
   const max=Math.max(...bins,1e-10),pitch=(w-32)/bins.length,bottom=h-19;
   g.innerHTML=text(4,14,ch.key+' ['+ch.unit+']  ·  '+ch.key+'₃ = '+fmt(bins[3],3)+' '+ch.unit,ch.color,'start')+
    bins.map((v,k)=>{
     const x=3+(k+.5)*pitch,height=Math.max(0,bottom-34)*v/max;
     return '<rect x="'+(x-pitch*.3)+'" width="'+pitch*.6+'" y="'+(bottom-height)+'" height="'+height+'" fill="'+ch.color+'"><title>μ = '+k+' · '+fmt(v,5)+' '+ch.unit+'</title></rect>'+text(x,h-3,k)+(v===max?text(clamp(x,31,w-32),bottom-height-3,fmt(v),ch.color):'');
    }).join('')+text(w-12,h-3,'μ');
  }
 }
 // Monotone cubic Hermite interpolation for resolved samples. Zero slope at
 // extrema prevents overshoot. Dense views keep the original peak envelope.
 function tracePath(X,Y,data,validFrom=0){
  const first=Math.max(validFrom,start);
  if(first>=end)return '';
  const span=end-first;
  if(span>Math.max(720,2*(right()-left)))return ConverterDiagram.sampledCurve(svg,first,end,X,Y,i=>data[i]);
  const slope=(a,b)=>a*b>0?2*a*b/(a+b):0;
  const dx=(X(end)-X(first))/span/3;
  let d='M'+X(first)+' '+Y(data[first]).toFixed(3);
  for(let i=first;i<end;i++){
   const a=data[i],b=data[i+1],step=b-a;
   const m=i===first?step:slope(a-data[i-1],step);
   const n=i+1===end?step:slope(step,data[i+2]-b);
   d+='C'+(+X(i)+dx).toFixed(3)+' '+Y(a+m/3).toFixed(3)+' '+(+X(i+1)-dx).toFixed(3)+' '+Y(b-n/3).toFixed(3)+' '+X(i+1)+' '+Y(b).toFixed(3);
  }
  return d;
 }
 const phosphor={I:'#ffda58',U:'#58dfff',S:'#78efa9',F:'#e5a1ff'};
 const ink='#c6d6de';
 let loop=null,hideLoop=0,loopFrame=0;
 function drawMaterial(w,h){
  const {br,hc,ascending,descending}=loop;
  const wide=w>=580,pw=wide?w/2:w,ph=wide?h:h/2;
  let art='';
  for(const zoom of [false,true]){
   const ox=zoom&&wide?pw:0,oy=zoom&&!wide?ph:0;
   const left=ox+39,right=ox+pw-20,top=oy+30,bottom=oy+ph-24;
   const limit=zoom?125:1400,bmax=zoom ? .25 : 1.75;
   const x=v=>(left+right)/2+v*(right-left)/(2*limit);
   const y=v=>(top+bottom)/2-v*(bottom-top)/(2*bmax);
   const key=zoom?'brDetail':'brMajor';
   art+=text(ox+8,oy+17,zoom?'Bᵣ = '+fmt(br*1000,1)+' mT':'Materiál · B [T]',zoom?'#ffce62':ink,'start')+
    text(right,oy+17,zoom?'B [mT]':'H<tspan baseline-shift="sub" font-size="10">c</tspan> = '+fmt(hc,1)+' A/m',ink,'end');
   art+='<defs><clipPath id="'+key+'"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'"/></clipPath></defs>';
   for(let j=-2;j<=2;j++){
    const px=x(limit*j/2),py=y(bmax*j/2);
    art+='<path stroke="'+(j?'#354854':'#91a7af')+'" d="M'+px+' '+top+'V'+bottom+'M'+left+' '+py+'H'+right+'"/>';
    if(j%2===0)art+=text(left-5,py+4,fmt(bmax*j/2*(zoom?1000:1)),ink,'end')+
     text(px,bottom+16,j?fmt(limit*j/2):'H [A/m]',ink,j===2?'end':j===-2?'start':'middle');
   }
   for(const [path,color] of [[ascending,'#ffce62'],[descending,'#67ddd2']]){
    art+='<path clip-path="url(#'+key+')" stroke="'+color+'" stroke-width="2.1" fill="none" d="'+
     path.map(([field,b],k)=>(k?'L':'M')+x(field).toFixed(2)+' '+y(b).toFixed(2)).join('')+'"/>';
   }
   art+='<circle data-br="'+br+'" cx="'+x(0)+'" cy="'+y(br)+'" r="5" stroke="#101b24" stroke-width="1.5" fill="#67ddd2"/>';
  }
  svg.innerHTML=art;
 }
 function drawLoop(w,h){
  const {major,minor,remanence}=loop;
  const wide=w>=580,teal='#67ddd2',amber='#ffce62';
  let art='';
  function chart(detail,ox,oy,width,height){
   const l=ox+42,r=ox+width-14,t=oy+31,b=oy+height-24;
   const xmax=detail ? .06 : 1.2,ymax=detail ? .23 : 2.1;
   const X=i=>(l+r)/2+i*(r-l)/(2*xmax),Y=f=>(t+b)/2-f*(b-t)/(2*ymax);
   const id=detail?'fluxZoom':'fluxLoop';
   art+=text(ox+9,oy+17,detail?'Malý cyklus · Φ₀ = '+fmt(remanence*1000,1)+' µWb':'Buzení U–V · tok U [mWb]',detail?amber:ink,'start');
   art+='<defs><clipPath id="'+id+'"><rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'"/></clipPath></defs>';
   for(let j=-2;j<=2;j++){
    const x=X(j*xmax/2),y=Y(j*ymax/2);
    art+='<path stroke="'+(j?'#354854':'#91a7af')+'" d="M'+x+' '+t+'V'+b+'M'+l+' '+y+'H'+r+'"/>';
    if(j%2===0){
     art+=text(l-5,y+4,fmt(j*ymax/2*(detail?1000:1)),ink,'end');
     art+=text(x,b+15,j?fmt(j*xmax/2*(detail?1000:1)):detail?'i [mA]':'i [A]',ink,j===2?'end':j===-2?'start':'middle');
    }
   }
   if(detail)art+=text(r,oy+17,'Φ [µWb]',ink,'end');
   const curve=(points,color,weight)=>'<path clip-path="url(#'+id+')" fill="none" stroke="'+color+'" stroke-width="'+weight+'" stroke-linejoin="round" d="'+points.map(([i,f],k)=>(k?'L':'M')+X(i).toFixed(2)+' '+Y(f).toFixed(2)).join('')+'"/>';
   const [rise,fall,back]=detail?minor:major;
   art+=curve(rise,amber,2.2)+curve(fall,teal,2.2)+curve(back,amber,2.2);
   art+='<circle cx="'+X(0)+'" cy="'+Y(back.at(-1)[1])+'" r="5.5" stroke="white" fill="#101b24" stroke-width="1.6"/>';
   art+='<circle data-remanence="'+remanence+'" cx="'+X(0)+'" cy="'+Y(remanence)+'" r="5" stroke="#101b24" stroke-width="1.5" fill="'+amber+'"/>';
  }
  const pw=wide?w/2:w,ph=wide?h:h/2;
  chart(false,0,0,pw,ph);
  chart(true,wide?pw:0,wide?0:ph,pw,ph);
  svg.innerHTML=art;
 }
 const fluxControl=$('trFlux');
 function closeLoop(){
  clearTimeout(hideLoop);cancelAnimationFrame(loopFrame);
  if(loop){loop=null;render()}
 }
 function showLoop(event){
  const material=event.target===$('trBr');
  if(record||fluxControl.disabled)return;
  clearTimeout(hideLoop);cancelAnimationFrame(loopFrame);
  loopFrame=requestAnimationFrame(()=>{
   if(record||fluxControl.disabled)return;
   const br=+$('trBr').value/1000;
   loop=material?materialLoop(br):transformerLoop(+fluxControl.value/100,br);
   render();
  });
  hideLoop=setTimeout(closeLoop,3500);
 }
 for(const control of [fluxControl,$('trBr')]){
  control.addEventListener('pointerdown',showLoop);
  control.addEventListener('input',showLoop);
  control.addEventListener('blur',closeLoop);
  control.addEventListener('keydown',e=>{if(e.key==='Escape')closeLoop()});
 }
 function panelTraces(){
  if(!record)return [];
  const traces=[];
  for(const ch of channels.slice(0,2)){
   if(!ch.valid||!ch.show)continue;
   const first=Math.max(ch.first,start);
   if(first>=end)continue;
   // Keep both extrema in acquisition order in each display column.
   const points=[];
   let peak=1e-12;
   for(let i=first;i<=end;){
    const column=Math.floor(480*(i-start)/(end-start));
    let lo=i,hi=i;
    do{
     if(ch.data[i]<ch.data[lo])lo=i;
     if(ch.data[i]>ch.data[hi])hi=i;
     i++;
    }while(i<=end&&Math.floor(480*(i-start)/(end-start))===column);
    peak=Math.max(peak,Math.abs(ch.data[lo]),Math.abs(ch.data[hi]));
    for(const k of lo===hi?[lo]:[Math.min(lo,hi),Math.max(lo,hi)])points.push([(k-start)/(end-start),ch.data[k]]);
   }
   traces.push({color:phosphor[ch.key],points:points.map(([x,v])=>[x,.5-.44*v/peak])});
  }
  return traces;
 }
 function render(){
  panel?.(panelTraces(),!!record&&!record.held);
  const {w,h}=size(svg);
  if(!w||!h)return;
  if(record)loop=null;
  if(loop){if(loop.ascending)drawMaterial(w,h);else drawLoop(w,h);return}
  if(!record&&preview){
   markers=[];fftStart=-1;
   $('trNow').textContent='—';$('timebaseOut').textContent='—';
   drawSwitch(svg,w,h,preview,null,true);
   fft(0);return;
  }
  const visible=channels.filter(c=>c.show);
  const overlay=$('voltageLayout').value==='both'&&visible.some(c=>c.key==='S')&&visible.some(c=>c.key==='U');
  const bands=visible.filter(c=>!overlay||c.key!=='S');
  const supply=channels.find(c=>c.key==='S');
  const extra=overlay?18:0,pitch=(h-25-extra)/Math.max(1,bands.length);
  margin=overlay?53:25;
  const width=right()-left,span=end-start,X=i=>(left+width*(i-start)/span).toFixed(3);
  const division=span/96;
  $('timebaseOut').textContent=(division<1?fmt(division*1000,1)+' µs':fmt(division)+' ms')+'/díl.';
  let art='',path='',dots='',shade='';
  markers=[];fftStart=-1;
  for(const [row,ch] of bands.entries()){
   const pair=overlay&&ch.key==='U',top=row*pitch+23+(ch.key==='I'?0:extra),high=Math.max(18,pitch-28);
   const bottom=top+high,ratio=pair?supply.ratio:1;
   let min=0,max=0;
   if(ch.valid)for(let k=Math.max(start,ch.first);k<=end;k++){
    const v=ch.data[k],s=pair?supply.data[k]/ratio:v;
    min=Math.min(min,v,s);max=Math.max(max,v,s);
   }
   if(!ch.valid||max-min<1e-9){min=-1;max=1}
   const rangeKey=ch.key+(pair?'/'+ratio:'');
   if(!adaptive&&ranges.has(rangeKey))[min,max]=ranges.get(rangeKey);
   else if(record&&ch.valid)ranges.set(rangeKey,[min,max]);
   if($('scopeZero').value==='center'){max=Math.max(-min,max);min=-max}
   const rows=high>210?8:4;
   const centered=Math.abs(max+min)<.08*(max-min);
   const mid=centered?0:(min+max)/2;
   const required=2*Math.max(max-mid,mid-min)*1.045/rows;
   const decade=10**Math.floor(Math.log10(required));
   const step=decade*[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*decade>=required);
   const half=rows*step/2;
   const origin=clamp(Math.round(mid/step)*step,max-half,min+half);
   min=origin-half;max=origin+half;
   const y=v=>bottom-high*(v-min)/(max-min);
   const peak=Math.max(Math.abs(min),Math.abs(max));
   channelUnits(ch,peak);
   if(pair)channelUnits(supply,peak*ratio);
   const clip='bandClip'+ch.key;
   art+='<defs><clipPath id="'+clip+'"><rect x="'+left+'" y="'+top+'" width="'+width+'" height="'+high+'"/></clipPath></defs>'+
    '<rect class="graticule" x="'+left+'" y="'+top+'" width="'+width+'" height="'+high+'" rx="4"/>';
   let grid='',marks='';
   for(let i=1;i<40;i++){
    const x=left+i*width/40;
    if(i%5===0)grid+='M'+x+' '+top+'v'+high;
    else marks+='M'+x+' '+(top+high/2-2)+'v4';
   }
   for(let i=1;i<rows*5;i++){
    const py=top+high*i/(rows*5);
    if(i%5===0)grid+='M'+left+' '+py+'h'+width;
    else marks+='M'+(left+width/2-2)+' '+py+'h4';
   }
   art+='<path class="grid" d="'+grid+'"/><path stroke="#647884" d="'+marks+'"/>';
   for(const v of high>75?[min,(min+max)/2,max]:[min,max]){
    const ty=clamp(y(v)+4,top+11,bottom-3);
    art+=text(left-5,ty,fmt(v*ch.factor,peak*ch.factor>99?0:2),phosphor[ch.key],'end');
    if(pair)art+=text(right()+5,ty,fmt(v*ratio*supply.factor),phosphor.S,'start');
   }
   if(record)for(const ms of new Set(record.poles.map(p=>p.ms))){
    const k=ms*12-.5;
    if(k<start-.5||k>end+.5)continue;
    const px=+X(clamp(k,start,end));
    const hits=record.poles.filter(p=>p.ms===ms);
    art+='<path data-switch="'+ms+'" d="M'+px+' '+top+'v'+high+'" stroke="#ff954e" stroke-width="1.7" stroke-dasharray="4 3"><title>'+hits.map(p=>'L'+(p.m+1)).join(', ')+' · '+fmt(ms)+' ms</title></path>'+
     '<path fill="#ff954e" d="M'+(px-5)+' '+top+'h10l-5 8Z"/>';
   }
   if(min<=0&&max>=0)art+='<path stroke="#728c9a" d="M'+left+' '+y(0)+'h'+width+'"/>';
   if(record&&ch.valid){
    path+='M0 '+top+'v'+high;
    shade+='<rect y="'+top+'" width="'+(width*240/span)+'" height="'+high+'"/>';
   }
   for(const c of pair?[ch,supply]:[ch]){
    const source=c.key==='S',ly=top-6-(pair&&!source?extra:0);
    const type=record?.held?record.probeType:$('trProbeMode').value[0];
    const title=source?'Zdroj '+c.name:c.key==='F'?'Φ · '+c.name:c.key==='U'?
     (type==='P'?'Fáz. ':type==='L'?'Sdr. ':type==='E'?'Ind. ':'U · ')+c.name:'I · '+c.name;
    const tint=phosphor[c.key],sensitivity=step*c.factor*(pair&&source?ratio:1);
    const label=title+' ['+c.unit+']',room=w-181;
    const scale=fmt(sensitivity,Math.min(9,Math.max(0,2-Math.floor(Math.log10(sensitivity)))))+'/díl';
    art+='<rect x="5" y="'+(ly-12)+'" width="17" height="15" rx="3" fill="'+tint+'"/>'+
     text(13.5,ly,'IUSF'.indexOf(c.key)+1,'#0a1420')+
     '<text x="27" y="'+ly+'" fill="'+tint+'" style="fill:'+tint+'" '+(label.length*6.6>room?'textLength="'+Math.max(80,room)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+label+'</text>'+
     text(w-91,ly,scale,tint,'end')+
     '<text id="instant'+c.key+'" x="'+(w-6)+'" y="'+ly+'" text-anchor="end" style="fill:'+tint+'"></text>';
    if(!record||!c.valid)continue;
    const project=c===supply&&pair?v=>y(v/ratio):y;
    const data=tracePath(X,project,c.data,c.first);
    art+='<path class="trace'+(source?' supply':'')+'" clip-path="url(#'+clip+')" stroke="'+phosphor[c.key]+'" d="'+data+'"/>';
    if(source)for(const {ms,m} of record.poles){
     const idx=ms*12-.5;
     if(idx<start-.5||idx>end+.5||!c.name.split('−').includes('L'+(m+1)))continue;
     const v=c.name.split('−').map(id=>id==='N'?0:record.source(idx,+id[1]-1));
     dots+='<circle data-contact="'+(m+1)+'" cx="'+X(clamp(idx,start,end))+'" cy="'+project(v[0]-v[1])+'" r="6" fill="none" stroke="#ff954e" stroke-width="2"/>';
    }
    dots+='<circle class="curve-marker" id="curveMarker'+c.key+'" clip-path="url(#'+clip+')" r="'+(source?3.5:4.5)+'" fill="'+phosphor[c.key]+'"/>';
    markers.push({ch:c,y:project});
   }
  }
  const digits=span<120?3:span<1200?2:1;
  const stride=width<190&&start>12000?4:width<360?2:1;
  for(let i=0;i<=4;i+=stride)art+=text(clamp(left+i*width/4,67,w-36),h-7,fmt((start+.5+span*i/4)/12,digits),ink);
  if(!visible.length)art+=text(w/2,h/2,'Vyber průběhy v nabídce Kanály.',ink);
  svg.innerHTML=art+text(2,h-7,'t [ms]','#c6d6de','start')+
   ($('fftView').hidden?'':'<defs><clipPath id="fftBounds"><rect x="'+left+'" width="'+width+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#fftBounds)"><g id="fftShade" fill="#96efff" opacity=".12">'+shade+'</g></g>')+
   '<path id="marker" class="marker" d="'+path+'"/>'+dots;
  if(record)cursor();else{$('trNow').textContent='—';fft(0)}
 }


 function setScale(auto){
  adaptive=auto;
  $('scopeFixed').setAttribute('aria-pressed',!auto);$('scopeScale').setAttribute('aria-pressed',auto);render();
 }
 $('scopeFixed').onclick=()=>setScale(false);$('scopeScale').onclick=()=>setScale(true);
 $('scopeZero').onchange=render;
 function menu(open){
  $('channelOptions').hidden=!open;
  $('openChannels').setAttribute('aria-expanded',open);
 }
 $('openChannels').onclick=()=>menu($('channelOptions').hidden);
 $('closeChannels').onclick=()=>menu(false);
 document.addEventListener('pointerdown',e=>{if(!$('channelMenu').contains(e.target))menu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
 const detail=$('trSwitchView'),colors=['#1263a2','#b44912','#007664'];
 $('trSwitchClose').onclick=()=>detail.close();
 $('trSwitch').onclick=()=>{
  if(!preview)return;
  stop();
  const {poles,source}=preview;
  $('trSwitchValues').innerHTML=poles.map(({ms,m,deg})=>
   '<div style="color:'+colors[m]+'"><b>L'+(m+1)+'</b> · '+fmt(ms)+' ms · '+fmt(deg,1)+'° · '+fmt(source(ms*12-.5,m),1)+' V</div>').join('');
  detail.showModal();
  const chart=$('trSwitchChart'),w=Math.max(300,chart.clientWidth),h=Math.max(240,chart.clientHeight);
  chart.setAttribute('viewBox','0 0 '+w+' '+h);
  drawSwitch(chart,w,h,preview,record?channels[0]:null,false);
 };
 function drawSwitch(chart,w,h,{poles,source,peak},c,inline){
  const axis=inline?ink:'#264551',phase=inline?['#ffda58','#58dfff','#78efa9']:colors;
  const end=20+Math.max(...poles.map(p=>p.ms)),count=Math.round(end*12);
  const top=inline?29+18*poles.length:21;
  const X=t=>48+(w-64)*(t+5)/(end+5),mid=c?.valid?h*.26:(top+h-24)/2,height=c?.valid?h*.17:Math.max(14,(h-top-42)/2);
  const Y=v=>mid-height*v/peak;
  let art=text(7,16,inline?'Sepnutí · síť vůči N [V]':'Síť vůči N [V]',axis,'start');
  if(inline)poles.forEach(({ms,m,deg},i)=>{
   const y=34+i*18;
   art+='<circle r="4" cx="9" cy="'+(y-4)+'" fill="'+phase[m]+'"/>'+text(20,y,'L'+(m+1)+' · '+fmt(ms)+' ms · '+fmt(deg,1)+'° · '+fmt(source(ms*12-.5,m),1)+' V',phase[m],'start');
  });
  const line=(x,y,r,s,color=inline?'#354955':'#ccdbdb',dash='')=>'<path stroke="'+color+'" stroke-dasharray="'+dash+'" d="M'+x+' '+y+' L'+r+' '+s+'"/>';
  for(let t=-5;t<=end;t+=5){
   art+=line(X(t),top,X(t),h-24);
   if(w>490||end<=32||t%10===0)art+=text(X(t),h-6,t,axis);
  }
  for(const v of [-peak,0,peak])art+=text(43,Y(v)+4,fmt(v,1),axis,'end')+line(48,Y(v),X(end),Y(v),v?(inline?'#354955':'#dce7e7'):'#859fa2');
  const path=(n,x,y,color)=>'<path fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linejoin="round" d="'+Array.from({length:n},(_,i)=>(i?'L':'M')+x(i)+' '+y(i)).join('')+'"/>';
  for(const {m} of poles)art+=path(count+61,i=>X(i/12-5),i=>Y(source(i-60.5,m)),phase[m]);
  if(c?.valid){
   const data=c.data.subarray(0,count),max=Math.max(.001,...data),min=Math.min(0,...data);
   const proj=v=>h-29-(h*.39-29)*(v-min)/(max-min);
   art+=text(3,h*.55,'I · '+c.name+' [A]',c.color,'start');
   for(const v of [min,max])art+=text(43,proj(v)+4,fmt(v),axis,'end')+line(48,proj(v),X(end),proj(v));
   art+=line(48,proj(0),X(end),proj(0),'#859fa2')+path(count,i=>X((i+.5)/12),i=>proj(data[i]),c.color);
  }
  for(const ms of new Set(poles.map(p=>p.ms)))art+=line(X(ms),top,X(ms),h-23,inline?'#ff954e':'#334d58','4 3');
  for(const {ms,m} of poles)art+='<circle data-pole="'+(m+1)+'" cx="'+X(ms)+'" cy="'+Y(source(ms*12-.5,m))+'" r="5" stroke="white" stroke-width="1.6" fill="'+phase[m]+'"/>';
  chart.innerHTML=art+text(7,h-6,'ms',axis,'start');
 };


 $('trFFT').onclick=()=>{$('fftView').hidden=!$('fftView').hidden;$('trFFT').setAttribute('aria-pressed',!$('fftView').hidden);render()};
 $('voltageLayout').onchange=render;
 $('fluxPhase').onchange=()=>{
  const ch=channels.find(c=>c.key==='F');
  ch.name=$('fluxPhase').value;
  ch.show=$('showF').checked=true;
  if(record)fill(0);
  render();
 };
 for(const key of ['I','U','S','F'])$('show'+key).onchange=()=>{
  const ch=channels.find(c=>c.key===key);
  if(ch)ch.show=$('show'+key).checked;
  render();
 };
 new ResizeObserver(render).observe(svg);
 window.addEventListener('pagehide',stop);
 $('scopeScale').setAttribute('aria-pressed',true);
 function fill(from){
  const [i,u,f,s]=channels,phase=$('fluxPhase').selectedIndex;
  record.forEach((v,k)=>{
   i.data[k]=i.read(v)/1000;u.data[k]=u.read(v);if(s)s.data[k]=s.read(v);
   f.data[k]=v.flux[phase];
  },from);
  for(const c of channels){
   if(!from)c.first=0;
   while(c.first<N&&!Number.isFinite(c.data[c.first]))c.first++;
   c.valid=c.first<N;
  }
 }
 function lengthLabel(){
  const done=record&&N===record.target;
  $('trLength').textContent=record?fmt(N/12000,1)+(done?'':' / '+record.target/12000)+' s':'';
  $('trLonger').hidden=!done||record.held||record.target>=3*record.batch;
  $('trFirst').disabled=$('trLast').disabled=$('trSteady').disabled=!record;
  $('trLast').setAttribute('aria-pressed',follow);
  $('trSteady').setAttribute('aria-pressed',steady);
  if(steady&&!done)$('trLength').textContent='Hledám · '+$('trLength').textContent;
  if(steady&&done&&!record.settled())$('trLength').textContent='Neustáleno · '+N/12000+' s';
 }
 function jump(tail,two=false){
  stop();follow=tail&&!two;steady=two;slider.value=tail?N-240:0;
  base.value=two?Math.round(500*(1+Math.log(479/719)/Math.log(16/719))):500;
  adaptive=true;$('scopeFixed').setAttribute('aria-pressed',false);$('scopeScale').setAttribute('aria-pressed',true);
  const count=two?480:720;
  lengthLabel();windowAt(tail?N-count:0,count-1);
 }
 $('trFirst').onclick=()=>jump(false);
 $('trLast').onclick=()=>jump(true);
 $('trSteady').onclick=()=>{
  jump(true,true);
  if(update.needsMore())$('trLonger').click();
 };
 update.needsMore=()=>steady&&record&&!record.held&&N===record.target&&N<3*record.batch&&!record.settled();
 function update(trace,current,voltage,i,u,source,network){
  preview=network;
  const reset=record!==trace;record=trace;
  $('trRms').hidden=!record;
  $('trFFT').disabled=!record;
  const fresh=reset&&record&&!record.held;
  if(!record||fresh){$('fftView').hidden=true;$('trFFT').setAttribute('aria-pressed','false')}
  if(reset){stop();slider.value=0;follow=steady=false}
  N=trace?.length||3840;last=N-1;slider.max=last;
  $('trSwitch').disabled=!network;$('play').disabled=slider.disabled=!trace;
  $('showS').disabled=!source;
  $('trSourceHint').hidden=!record||!!source;
  $('voltageLayout').disabled=!source;
  channels=[['I',i||'Proudová sonda',current,'#1368a3'],['U',u,voltage,'#ae461a']];
  channels.push(['F',$('fluxPhase').value,null,'#7644a0']);
  if(source)channels.push(['S',source.name,source.read,'#087567']);
  channels=channels.map(([key,name,read,color])=>({
   key,name,read,color,data:new Float64Array(trace?.target||0),ratio:source?.ratio,
   show:$('show'+key).checked
  }));
  if(trace){
   fill(0);
   for(const c of channels)if(!c.valid)c.name=c.key==='I'?'Sonda odložena':u==='U+ − U−'?'Připoj oba hroty':'Oddělené obvody';
  }
  if(fresh){
   ranges.clear();selectSpectrum('I');jump(false);return;
  }
  lengthLabel();
  if(reset||!record)zoom();else render();
 }
 update.capture=()=>{
  stop();
  record.held=true;record.target=record.length;
  record.probeType=$('trProbeMode').value[0];
  update.extend();
  const [i,u,,s]=channels;
  // Store measured channels independently of any later wiring changes.
  i.read=r=>1000*i.data[r.k];
  u.read=r=>u.data[r.k];
  if(s)s.read=r=>s.data[r.k];
  return {current:i.read,voltage:u.read,source:s?{read:s.read,name:s.name,ratio:s.ratio}:null};
 };
 update.redraw=render;
 update.trackLevel=()=>{
  stop();
  follow=!steady;
  base.value=steady?Math.round(500*(1+Math.log(479/719)/Math.log(16/719))):500;
  update.extend();
 };
 update.extend=()=>{
  const previous=N;N=record.length;last=N-1;slider.max=last;
  for(const c of channels)if(c.data.length<record.target){
   const data=new Float64Array(record.target+record.batch);data.set(c.data);c.data=data;
  }
  fill(previous);lengthLabel();
  if(steady){slider.value=N-240;windowAt(N-480,479)}
  else if(follow){slider.value=N-240;windowAt(N-720,719)}
  else if(end===previous-1&&start===0&&+base.value<500)zoom();
 };
 return update;
}
mountTransformerScope(createTransformerScope);

