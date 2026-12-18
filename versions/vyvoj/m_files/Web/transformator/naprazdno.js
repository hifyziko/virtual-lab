// The CAD viewer is only an illustration. All electrical samples come from Twin Builder.
(()=>{
 const el=id=>document.getElementById('ja'+id);
 const records=[], muted=new Set();
 const fmt=(n,d=2)=>n.toFixed(d).replace('.',',');
 const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
 const orders=[1,3,5,7,9,11,13];
 function harmonic(x,mu){
  let a=0,b=0;
  x.forEach((v,j)=>{
   const angle=2*Math.PI*mu*j/x.length;
   a+=v*Math.cos(angle);b+=v*Math.sin(angle);
  });
  return Math.SQRT2*Math.hypot(a,b)/x.length;
 }
 let viewer,data,phase,signals,row;
 function plot(id,xmin,xmax,ymin,ymax,xTitle,yTitle,columns=4){
  const c=el(id),w=c.clientWidth,h=c.clientHeight,r=devicePixelRatio;
  c.width=Math.round(w*r);c.height=Math.round(h*r);
  const ctx=c.getContext('2d');
  // Reset the shared PowerLab KaTeX label layer as well as the bitmap.
  ctx.clearRect(0,0,c.width,c.height);
  ctx.scale(r,r);
  const left=45,right=w-13,top=23,bottom=h-27;
  const X=v=>left+(right-left)*(v-xmin)/(xmax-xmin);
  const Y=v=>bottom-(bottom-top)*(v-ymin)/(ymax-ymin);
  ctx.font='12px system-ui';ctx.fillStyle='#324e68';
  function line(x,y,u,v,zero){
   ctx.strokeStyle=zero?'#8aa2b6':'#dfebf3';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  ctx.fillText(yTitle,5,14);
  ctx.textAlign='right';ctx.fillText(xTitle,w-2,h-4);
  for(let k=0;k<=4;k++){
   const v=ymin+(ymax-ymin)*k/4;
   line(left,Y(v),right,Y(v),!v);
   ctx.fillText(fmt(v,Math.abs(ymax)<1?2:1).replace(/,0+$/,''),left-5,Y(v)+4);
  }
  ctx.textAlign='center';
  for(let k=0;k<=columns;k++){
   const v=columns?xmin+(xmax-xmin)*k/columns:0;
   if(!columns)break;
   line(X(v),top,X(v),bottom,!v);
   ctx.fillText(fmt(v,1).replace(/,0$/,''),X(v),bottom+13);
  }
  function curve(x,y,color,dash=false){
   ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash?[6,5]:[]);
   ctx.beginPath();
   y.forEach((v,j)=>ctx.lineTo(X(x[j]),Y(v)));
   ctx.lineTo(X(id==='Wave'?20:x[0]),Y(y[0]));ctx.stroke();
  }
  return {X,Y,ctx,curve,bottom};
 }
 function draw(){
  if(!data)return;
  const visible=signals.filter(s=>!muted.has(s.name));
  const limit=Math.max(1,...visible.flatMap(s=>s.values.map(Math.abs)));
  const peak=Math.ceil(limit/4)*4;
  const wave=plot('Wave',0,20,-peak,peak,'t [ms]','i [mA]');
  visible.forEach(s=>wave.curve(s.values.map((_,j)=>20*j/s.values.length),s.values,s.color,s.name==='Vinutí'&&visible.length>1));
  const H=data.h[phase],B=data.b[phase],radius=Math.ceil(Math.max(...H.map(Math.abs))/20)*20;
  plot('Loop',-radius,radius,-.4,.4,'H [A/m]','B [T]').curve(H,B,'#176999');
  const scale=Math.max(1,Math.ceil(Math.max(0,...visible.flatMap(s=>s.spectrum))/2)*2);
  const {ctx,X,Y,bottom}=plot('FFT',0,orders.length,0,scale,'μ','Iμ [mA]',0);
  orders.forEach((mu,k)=>{
   const center=X(k+.5),width=(X(1)-X(0))*.76/visible.length;
   ctx.fillStyle='#324e68';ctx.fillText(mu,center,bottom+15);
   visible.forEach((s,j)=>{
    ctx.fillStyle=s.color;
    const value=Y(s.spectrum[k]);
    ctx.fillRect(center+width*(j-visible.length/2),value,width*.94,bottom-value);
   });
  });
 }
 function configure(){
  const primary=el('Primary').value,secondary=el('Secondary').value,level=parseInt(el('Level').value);
  const neutral=el('Neutral');
  neutral.disabled=primary!=='YN';
  if(neutral.disabled)neutral.checked=false;
  const group=(primary==='YN'&&!neutral.checked?'Y':primary)+secondary;
  data=jaSamples[group+level];
  phase=el('Phase').selectedIndex;
  el('Group').textContent=primary+secondary+(primary==='YN'?(neutral.checked?' · N připojen':' · N odpojen'):'');
  const voltage=12247*Math.SQRT1_2*level/100*(primary==='D'?1:Math.sqrt(3));
  el('Voltage').textContent='U sdružené '+fmt(voltage/1000)+' kV';
  viewer?.update({test:'preview',feedHigh:true,group,delta:[primary==='D',secondary==='d'],wires:[],colors:[],auxiliary:false});
  signals=[];
  function add(name,color,values){
   const s={name,color,values,rms:rms(values),spectrum:orders.map(mu=>harmonic(values,mu))};
   signals.push(s);return s;
  }
  const line=add('Přívod','#175eb0',data.line[phase]);
  const winding=add('Vinutí','#d25414',data.winding[phase]);
  const n=neutral.checked?add('N','#098272',data.line[0].map((v,i)=>v+data.line[1][i]+data.line[2][i])):null;
  const d=secondary==='d'?add('Sekundár d','#8a46ac',data.secondary[phase]):null;
  if(signals.every(s=>muted.has(s.name)))muted.clear();
  el('Legend').replaceChildren(...signals.map(s=>{
   const button=document.createElement('button');
   button.style.setProperty('--ink',s.color);
   button.textContent=s.name+' '+fmt(s.rms)+' mA';
   button.setAttribute('aria-pressed',!muted.has(s.name));
   button.onclick=()=>{
    if(muted.has(s.name))muted.delete(s.name);
    else if(signals.some(other=>other!==s&&!muted.has(other.name)))muted.add(s.name);
    button.setAttribute('aria-pressed',!muted.has(s.name));draw();
   };
   return button;
  }));
  const peak=Math.max(...data.b[phase].map(Math.abs));
  el('Peak').textContent='Bmax '+fmt(peak,3)+' T';
  el('Third').textContent='μ = 3 · přívod '+fmt(line.spectrum[1])+' mA · vinutí '+fmt(winding.spectrum[1])+' mA';
  row=[el('Group').textContent,el('Phase').value,level,fmt(voltage/1000),fmt(line.rms),fmt(winding.rms),n?fmt(n.rms):'',d?fmt(d.rms,3):'',fmt(line.spectrum[1]),fmt(winding.spectrum[1]),fmt(peak,3)];
  draw();
 }
 function prepare(){
  if(!viewer){
   try{
    viewer=window.createWiringModel(el('Avatar'));
    viewer.reset('all');viewer.labels(true);viewer.shield(+el('Fade').value);
    el('Load').hidden=true;
   }catch(error){
    console.warn(error);
    el('Load').innerHTML='<button>Obnovit 3D model</button>';
    el('Load').querySelector('button').onclick=prepare;
    el('Load').hidden=false;
   }
  }
  configure();
 }
 configure();
 const timer=setTimeout(()=>{if(!viewer)el('Load').hidden=false},220);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{prepare();clearTimeout(timer)}));
 window.addEventListener('pagehide',()=>viewer?.dispose(),{once:true});
 el('Top').onclick=()=>viewer?.reset('terminals');
 el('All').onclick=()=>viewer?.reset('all');
 el('Fade').oninput=e=>viewer?.shield(+e.target.value);
 for(const id of ['Neutral','Secondary','Level','Phase'])el(id).onchange=configure;
 el('Primary').onchange=()=>{el('Neutral').checked=el('Primary').value==='YN';configure()};
 new ResizeObserver(draw).observe(el('Wave'));
 const head=['Zapojení','Fáze','U [%]','Us [kV]','I přívod [mA]','I vinutí [mA]','I N [mA]','I d [mA]','I₃ přívod [mA]','I₃ vinutí [mA]','Bmax [T]'];
 function table(){
  el('Log').textContent='Protokol ('+records.length+')';
  el('CSV').disabled=el('Clear').disabled=!records.length;
  el('Head').innerHTML='<tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr>';
  el('Rows').innerHTML=records.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
 }
 el('Record').onclick=()=>{records.push(row);table()};
 el('Log').onclick=()=>{table();el('Records').showModal()};
 el('Done').onclick=()=>el('Records').close();
 el('Clear').onclick=()=>{records.length=0;table()};
 el('CSV').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+[head,...records].map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='proud-naprazdno.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
})();

