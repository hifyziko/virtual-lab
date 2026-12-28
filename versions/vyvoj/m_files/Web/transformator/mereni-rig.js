/* Shared physical instrument rack for transformer and wound-rotor measurement. */
'use strict';
const measurementWireColors=['#174ec2','#c33719','#007658','#7525a9','#a65200','#106884','#b0125c','#4346a0'];
const measurementPhaseColors=['#a33f29','#275993','#287061'];
const measurementWattLabels=Object.freeze({I:'I→',O:'I',U:'U→',N:'U','+':'U→','−':'U'});
const auxiliaryRails=['X1','X2','X3','X4','X5'];
const auxiliaryContacts=['a','b','c'];
const auxiliaryTerminal=id=>auxiliaryRails.includes(id.slice(0,-1))&&auxiliaryContacts.includes(id.at(-1));
const transformerTerminals=['VNU','VNV','VNW','NNU','NNV','NNW'];
const transformerTerminal=id=>transformerTerminals.includes(id);
// In the ratio test only U and V of the open winding need measuring leads.
function transformerRail(terminal,feedHigh){
 const unused=feedHigh?'NNW':'VNW';
 return auxiliaryRails[transformerTerminals.filter(id=>id!==unused).indexOf(terminal)];
}
const transformerOutlet=terminal=>terminal.startsWith('VN')?'a':'c';
function transformerAuxiliaryWiring(wires,feedHigh=true){
 return measurementAuxiliaryWiring(wires,transformerTerminals,feedHigh);
}
function measurementAuxiliaryWiring(wires,terminals,feedLeft){
 const railFor=id=>transformerRail(transformerTerminals[terminals.indexOf(id)],feedLeft);
 const outlet=id=>terminals.indexOf(id)<3?"a":"c";
 const junctions=new Map();
 const edges=wires.map(edge=>{
  const [a,b]=edge,left=terminals.includes(a),right=terminals.includes(b);
  if(left===right||edge.some(freeMeasurementPlug))return edge;
  const terminal=left?a:b,rail=railFor(terminal);
  if(!rail)return edge;
  const count=junctions.get(terminal)??0;
  junctions.set(terminal,count+1);
  const tap=rail+(count===0?'b':outlet(terminal)==='a'?'c':'a');
  return left?[tap,b]:[a,tap];
 });
 for(const terminal of junctions.keys())edges.push([railFor(terminal)+outlet(terminal),terminal]);
 return edges;
}
function projectAuxiliaryWiring(wires){
 if(!wires.some(e=>e.some(auxiliaryTerminal)))return {edges:wires,origin:new Map()};
 const edges=[],origin=new Map(),adjacency=new Map();
 const common=id=>auxiliaryTerminal(id)?id.slice(0,-1):id;
 for(const edge of wires){
  if(edge.some(freeMeasurementPlug))continue;
  if(!edge.some(auxiliaryTerminal)){edges.push(edge);continue;}
  const [a,b]=edge.map(common);
  for(const [from,to] of [[a,b],[b,a]]){
   if(!adjacency.has(from))adjacency.set(from,[]);
   adjacency.get(from).push({to,edge});
  }
 }
 const visited=new Set();
 // Traverse from a real socket. Each projected connection retains the physical
 // plug it reaches so a short can be highlighted and removed at the table.
 for(const start of adjacency.keys()){
  if(auxiliaryRails.includes(start)||visited.has(start))continue;
  const pending=[start];visited.add(start);
  for(let i=0;i<pending.length;i++){
   for(const {to,edge} of adjacency.get(pending[i])){
    if(visited.has(to))continue;
    visited.add(to);pending.push(to);
    if(!auxiliaryRails.includes(to)){
     const connection=[start,to];edges.push(connection);origin.set(connection,edge);
    }
   }
  }
 }
 return {edges,origin};
}
const measurementTrace=(d,c='#274e56',w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>';
const freeMeasurementPlug=id=>id.startsWith('~');
function measurementPlugPosition({wires,posts,dc=false,terminals,plugSlots},index,end){
 const id=wires[index][end],p=posts[id],near=[];
 if(freeMeasurementPlug(id)){const [x,y]=id.slice(1).split(':').map(Number);return {x,y,loose:true}}
 wires.forEach((edge,i)=>{if(edge.includes(id))near.push(i)});
 const slot=plugSlots?.get(id)?.get(wires[index][1-end]);
 const offset=(slot??(near.indexOf(index)-(near.length-1)/2))*(!dc&&p.y<267?21:27);
 if(p.plugSide)return {x:p.x+p.plugSide*34,y:p.y+offset};
 const outgoing=p.auxiliary&&terminals.includes(wires[index][1-end]);
 return {x:p.x+offset,y:p.y+(outgoing?44:p.auxiliary?-30:p.up||p.y>=267&&!p.down?-34:34)};
}
const auxiliaryBoardPitch=620/auxiliaryRails.length,auxiliaryBoardLeft=auxiliaryBoardPitch/2,auxiliaryBoardHalfWidth=43;
function measurementCable({posts,dc=false,routeCable},p,q,c,i){
 const trace=measurementTrace;
 const route=routeCable?.(p,q,i);
 if(route)return trace(route,'white',10)+trace(route,c,6)+trace(route,'transparent',14);
 const rail=posts.X1b?.y;
 const above=rail-28,below=rail+44;
 if(Number.isFinite(rail)&&Math.min(p.y,q.y)<=above&&Math.max(p.y,q.y)>=below){
  const [a,b]=p.y<q.y?[p,q]:[q,p];
  const passages=[8,612];
  for(let n=1;n<auxiliaryRails.length;n++)passages.push(auxiliaryBoardLeft+(n-.5)*auxiliaryBoardPitch);
  const distance=x=>Math.hypot(x-a.x,above-a.y)+Math.hypot(x-b.x,b.y-below);
  const passage=passages.reduce((best,x)=>distance(x)<distance(best)?x:best);
  // Use the width of the gap for a gentle diagonal and keep both joins tangent.
  const clearance=passage===8||passage===612?0:auxiliaryBoardPitch/2-auxiliaryBoardHalfWidth-7;
  const slope=(b.x-a.x)/(b.y-a.y);
  const shift=Math.max(-clearance,Math.min(clearance,slope*(below-above)/2));
  const entry=passage-shift,exit=passage+shift,gradient=2*shift/(below-above);
  const d='M'+a.x+' '+a.y+' C'+a.x+' '+(above-18)+' '+(entry-gradient*20)+' '+(above-20)+' '+entry+' '+above+
   ' L'+exit+' '+below+' C'+(exit+gradient*14)+' '+(below+14)+' '+b.x+' '+(b.y-11)+' '+b.x+' '+b.y;
  return trace(d,'white',10)+trace(d,c,7.5)+trace(d,'transparent',16);
 }
 if(!dc&&Math.min(p.y,q.y)<0&&Math.max(p.y,q.y)>0){
  const [a,b]=p.y<0?[p,q]:[q,p];
  const gap=[5,206,407,511,615].sort((x,y)=>Math.abs(x-b.x)-Math.abs(y-b.x))[0]+(i%3-1)*4;
  const d='M'+a.x+' '+a.y+' C'+a.x+' 0 '+gap+' -51 '+gap+' 4 V106 Q'+gap+' 154 '+b.x+' '+b.y;
  return trace(d,'white',10)+trace(d,c,6)+trace(d,'transparent',14);
 }
 const common=p.y===q.y;
 let control=p.y<0&&q.y<0?-24:common&&p.y<140?163+Math.abs(q.x-p.x)*.22:common?p.y-48-Math.abs(q.x-p.x)*.15:(p.y+q.y)/2+(i%4-1.5)*16;
 if(Number.isFinite(rail)){
  if(Math.max(p.y,q.y)<=above)control=Math.min(above,control);
  if(Math.min(p.y,q.y)>=below)control=Math.max(below,control);
 }
 const d='M'+p.x+' '+p.y+(Math.abs(p.y-q.y)===27?' L':' C'+p.x+' '+control+' '+q.x+' '+control+' ')+q.x+' '+q.y;
 return trace(d,'white',12)+trace(d,c,7.5)+trace(d,'transparent',16);
}
function measurementAuxiliaryArt(posts,y,rails=auxiliaryRails){
 const trace=measurementTrace,lead="#274e56";
 return rails.map((rail,i)=>{
  const x=auxiliaryBoardLeft+i*auxiliaryBoardPitch;
  for(const [j,end] of auxiliaryContacts.entries())posts[rail+end]={x:x+(j-1)*25,y,label:end,auxiliary:true};
  return '<rect x="'+(x-auxiliaryBoardHalfWidth)+'" y="'+(y-21)+'" width="'+(2*auxiliaryBoardHalfWidth)+'" height="58" rx="8" fill="#ecf1ee" stroke="#688492" stroke-width="2"/>'+
   trace('M'+(x-25)+' '+y+'h50','#688492',4)+
   '<text class="auxiliary-label" x="'+x+'" y="'+(y+31)+'" fill="'+lead+'" font-size="14" font-family="Arial,sans-serif" text-anchor="middle">'+rail+'</text>';
 }).join('');
}
function dcRheostat(transform,lead){
 return '<g transform="'+transform+'">'+
  '<rect x="-13" y="12" width="26" height="80" fill="white" stroke="#203e4a" stroke-width="3"/>'+
  '<path data-wiper="" fill="'+lead+'"/>'+
  '<circle cy="110" r="5.5" fill="'+lead+'"/></g>';
}
function setDcWipers(root,load){
 // Poloha je názorná. Při větším zatížení je v obvodu kratší část odporu.
 const y=84-64*load/100;
 const d='M0 108H36V'+(y+2)+'H26V'+(y+7)+'L13 '+y+'L26 '+(y-7)+'V'+(y-2)+'H40V112H0Z';
 for(const wiper of root.querySelectorAll('[data-wiper]'))wiper.setAttribute('d',d);
}

function windingEdge(x,y,X,Y,color='#ac501f',turns=5){
 const len=Math.hypot(X-x,Y-y),r=Math.min(9,(len-12)/(2*turns)),pad=len/2-turns*r;
 return '<g data-winding="" transform="translate('+x+' '+y+') rotate('+Math.atan2(Y-y,X-x)*180/Math.PI+')">'+measurementTrace('M0 0H'+pad+'M'+(len-pad)+' 0H'+len)+measurementTrace('M'+pad+' 0'+('a'+r+' '+r+' 0 0 1 '+(2*r)+' 0').repeat(turns),color,4)+'</g>';
}
function measurementCaption(x,y,t,c="#274e56",size=18){
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle" font-family="Arial,sans-serif">'+t+'</text>';
}
function measurementPlugArt(pos,c,attributes='',title='',wrong=false){
 const trace=measurementTrace;
 return '<g '+attributes+' transform="translate('+pos.x+' '+pos.y+')">'+(title?'<title>'+title+'</title>':'')+
  (pos.loose?trace('M0 -23V-11','#86632e',6)+trace('M0 -23V-11','#f9d991',3):'')+
  (wrong?'<circle r="16" stroke="#b12d1d" stroke-width="2.5" fill="#ffe1ce"/>':'')+
  '<rect x="-13" y="-13" width="26" height="26" fill="transparent"/><rect x="-9" y="-14" width="18" height="28" rx="5" stroke="white" stroke-width="1.5" fill="'+c+'"/>'+
  trace('M-5 -4h10M-5 1h10M-5 6h10','#ffffffaa',2)+'</g>';
}
function measurementBoardArt(state){
 const {posts,wires,colors,selected,guide:next,wrong:bad,name}=state,trace=measurementTrace,blue="#265ab0",red="#b64b2e";
 let art="",handles="";
 wires.forEach(([a,b],i)=>{
  const c=colors[i%colors.length],p=measurementPlugPosition(state,i,0),q=measurementPlugPosition(state,i,1);
  const wrong=bad?.includes(a)&&bad.includes(b);
  art+='<g data-wire="'+i+'" style="cursor:pointer">'+measurementCable(state,p,q,c,state.cableLane?.(a,b)??i)+'</g>';
  [a,b].forEach((id,end)=>{
   const pos=end?q:p,post=posts[id],x=pos.x,y=pos.y;
   if(post)art+=trace('M'+post.x+' '+post.y+'L'+x+' '+y,c,7);
   const attrs=(pos.loose?'data-loose="true" ':'')+'data-plug="'+i+'" data-end="'+end+'"';
   handles+=measurementPlugArt(pos,c,attrs,'Přetáhnout banánek · '+name(id),wrong);
  });
 });
 for(const [id,p] of Object.entries(posts)){
  const mark=selected===id,guide=next?.includes(id);
  const voltage=/^W[12][UN]$/.test(id),current=/^W[12][IO]$/.test(id);
  const c=voltage?blue:current?red:'#163e49',surface=voltage?'#deebf8':current?'#f5e2dc':'#dfebe8';
  const label=p.auxiliary?'':p.y>=267?measurementCaption(p.down!=null?37:30,6,p.label):measurementCaption(0,-24,p.label,c,p.label.startsWith('OUT')?12:16);
  if(p.auxiliary||state.compactJacks){
   art+='<g class="jack" role="button" tabindex="0" aria-label="'+id+'" data-jack="'+id+'" transform="translate('+p.x+' '+p.y+')"><circle r="'+(p.auxiliary?13:17)+'" fill="transparent"/><circle r="11" stroke="'+(guide?'#ce8013':'#45636f')+'" stroke-width="3" fill="'+(mark?'#f4af39':guide?'#fff3cb':surface)+'"/><circle r="6" fill="#091e2b"/>'+label+'</g>';
   continue;
  }
  art+='<g class="jack" role="button" tabindex="0" aria-label="'+id+'" data-jack="'+id+'" transform="translate('+p.x+' '+p.y+')"><circle r="17" fill="transparent"/><circle r="'+(voltage?13:17)+'" stroke="'+(guide?'#ce8013':c)+'" stroke-width="'+(voltage?3:3.8)+'" fill="'+(mark?'#f4af39':guide?'#fff3cb':surface)+'"/><circle r="'+(voltage?7.4:10)+'" fill="#091e2b"/>'+label+'</g>';
 }
 return art+handles+'<g class="preview" pointer-events="none"></g>';
}
// Shared drawing style. Each experiment supplies its own quantities and series.
const measurementPlotStyle=(()=>{
const math=tex=>katex.renderToString(tex,{output:'html',throwOnError:true});
const number=(x,digits=2)=>(Math.round((x+Math.abs(x)*Number.EPSILON)*10**digits)/10**digits).toFixed(digits).replace('.','{,}');
function line(d,color='#253943',thickness=2.4){
 return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linejoin="round"/>`;
}
function divisions(plot){
  const em=parseFloat(getComputedStyle(plot).fontSize);
  const columns=Math.max(3,Math.min(8,Math.floor((plot.clientWidth-7.2*em)/(3.25*em))));
  const rows=Math.max(3,Math.min(5,Math.round((plot.clientHeight-4.75*em)/(2.55*em))));
  return {columns,rows};
}
function title(tex,unit){return tex+'\\;[\\mathrm{'+(unit||'-')+'}]'}
// Tick labels stay in the document coordinate system, independent of SVG zoom.
function ticks(max,divisions=5){
 const requested=(max>0?max:1)/divisions;
 const unit=10**Math.floor(Math.log10(requested));
 const step=[1,2,2.5,5,10].find(n=>n*unit>=requested*(1-1e-10))*unit;
 const count=Math.ceil((max>0?max:1)/step-1e-10);
 return Array.from({length:count+1},(_,i)=>i*step);
}
function tickNumber(value){
 const digits=Array.from({length:8},(_,n)=>n).find(n=>Math.abs(value*10**n-Math.round(value*10**n))<1e-7)??7;
 return number(value,digits);
}
function axes(plot,xTicks,yTicks,xTitle,yTitle,nominal,second){
 const w=plot.clientWidth,h=plot.clientHeight;
 const em=parseFloat(getComputedStyle(plot).fontSize);
 const left=em*3.6,right=w-em*(second?3.6:1.65),top=em*2.1,bottom=h-em*(2.1+(nominal.titleInset??.55));
 const maxX=xTicks.at(-1),x=value=>left+value/maxX*(right-left);
 const ordinate=(value,ticks)=>bottom-(value-ticks[0])/(ticks.at(-1)-ticks[0])*(bottom-top);
 const y=value=>ordinate(value,yTicks);
 const y2=value=>ordinate(value,second.ticks);
 let labels='',grid='';
 function label(px,py,tex,color='#405b67',anchor=''){
  labels+=`<span class="plot-label ${anchor}" style="left:${px}px;top:${py}px;color:${color}">${math(tex)}</span>`;
 }
 const axisColor='#45646c';
 grid+=`<rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="#f7faf9" rx="4"/>`;
 for(const t of xTicks){
  if(t)grid+=line(`M${x(t)} ${top}V${bottom}`,'#dce7e5',1);
  grid+=line(`M${x(t)} ${bottom}v4`,axisColor,1.3);
  label(x(t),bottom+em*.98,tickNumber(t/nominal.xScale),axisColor);
 }
 for(const v of yTicks){
  if(v!==yTicks[0])grid+=line(`M${left} ${y(v)}H${right}`,'#dce7e5',1);
  grid+=line(`M${left-4} ${y(v)}h4`,nominal.yColor,1.3);
  label(left-em*.55,y(v),tickNumber(v/nominal.yScale),nominal.yColor,'tick-end');
 }
 grid+=line(`M${left} ${top}V${bottom}`,nominal.yColor,1.4);
 grid+=line(`M${left} ${bottom}H${right}`,axisColor,1.4);
 label(left,em*.79,yTitle,nominal.yColor,'tick-start');
 label((left+right)/2,h-em*(nominal.titleInset??.55),xTitle,axisColor);
 if(second){
  grid+=line(`M${right} ${top}V${bottom}`,second.color,1.4);
  label(right,em*.79,second.title,second.color,'tick-end');
  for(const t of second.ticks){
   grid+=line(`M${right} ${y2(t)}h5`,second.color,1.5);
   label(right+em*.58,y2(t),tickNumber(t/second.scale),second.color,'tick-start');
  }
 }
 if(nominal.value!=null){
  const n=nominal.horizontal?y(nominal.value):x(nominal.value);
  const path=nominal.horizontal?`M${left} ${n}H${right}`:`M${n} ${top}V${bottom}`;
  grid+=`<path d="${path}" stroke="#7e8993" stroke-width="1.55" stroke-dasharray="6 5" fill="none"/>`;
  if(nominal.horizontal)label(right-em*.95,n-em*.7,nominal.tex);
  else label(n+(n>right-2*em?-em*.55:em*.55),top+em*.86,nominal.tex,axisColor,n>right-2*em?'tick-end':'tick-start');
 }
 function install(content){
  plot.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${grid}${content}</svg>${labels}`;
 }
 return {x,y,y2,left,right,top,bottom,w,maxX,install};
}
function polyline(points,color,width=2.6){
 if(points.length<2)return '';
 return line(points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(''),color,width);
}
function marker(x,y,color,voltage,r=5.3){
 return `<circle data-u="${voltage}" cx="${x}" cy="${y}" r="${r}" stroke="white" stroke-width="1.6" fill="${color}"/>`;
}
return {math,number,line,ticks,tickNumber,axes,polyline,marker,divisions,title};
})();

function bindMeasurementPlot(plot,hitTest,point,open){
 let drag=null;
 plot.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  const hit=hitTest(e);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,hit,active:hit===null&&e.pointerType!=='touch'};
  plot.setPointerCapture(e.pointerId);
  if(drag.active)point(e);
 };
 plot.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.active){
   const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
   if(Math.max(dx,dy)<8)return;
   if(e.pointerType==='touch'&&dy>=dx){drag=null;return}
   if(e.pointerType==='touch'&&dx<dy*1.35)return;
   drag.active=true;
  }
  point(e);
 };
 plot.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;
  if(!drag.active&&tap&&drag.hit!==null)open(drag.hit);
  else if(drag.active||tap)point(e);
  drag=null;
 };
 plot.onpointercancel=plot.onlostpointercapture=()=>{drag=null};
}
function bindMeasurementRows(body,open,remove){
 body.onclick=event=>{
  const row=event.target.closest('tr[data-u]');
  if(!row)return;
  if(event.target.closest('[data-delete]'))remove(row);
  else open(row);
 };
 body.onkeydown=event=>{
  if(event.key==='Enter'&&event.target.matches('tr[data-u]'))open(event.target);
 };
}
function presentMeasurementPoint(dialog,set){
 const button=dialog.querySelector('#pointSet');
 button.hidden=!set;
 button.onclick=()=>{dialog.close();set?.()};
 dialog.showModal();
 dialog.scrollTop=0;
}
function bindMeasurementDrag(svg,state,connect,redraw){
 let drag=null;
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 function nearest(p){
  let r=30,id='';
  const s=state();
  for(const [key,q] of Object.entries(s.posts)){
   const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<r){r=d;id=key}
  }
  return id;
 }
 svg.onpointerdown=e=>{
  const {wires,powered,canDrag}=state(),jack=e.target.closest('[data-jack]'),plug=e.target.closest('[data-plug]');
  if((!jack&&!plug)||!e.isPrimary||e.button!==0)return;
  const i=plug?+plug.dataset.plug:-1,end=plug?+plug.dataset.end:0;
  const from=plug?wires[i][1-end]:jack.dataset.jack;
  if(powered&&!canDrag?.(from))return;
  drag={id:e.pointerId,i,end,from,origin:point(e),moving:false};
  (jack||plug).setPointerCapture(e.pointerId);
 };
 svg.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const p=point(e),{origin,i,end,from}=drag,s=state(),{posts,wires,colors,dc}=s;
  if(!drag.moving&&Math.hypot(p.x-origin.x,p.y-origin.y)<5)return;
  if(!drag.moving){
   drag.moving=true;svg.classList.add('dragging');
   if(i>=0)for(const el of svg.querySelectorAll('[data-wire="'+i+'"],[data-plug="'+i+'"][data-end="'+end+'"]'))el.style.visibility='hidden';
  }
  const id=nearest(p),c=s.previewColor?.([from,id],i<0?wires.length:i)??colors[(i<0?wires.length:i)%colors.length];
  svg.querySelectorAll('.jack').forEach(el=>el.classList.toggle('drop',id===el.dataset.jack));
  const target=id?posts[id]:p,start=i>=0?measurementPlugPosition(s,i,1-end):posts[from];
  svg.querySelector('.preview').innerHTML=measurementCable(s,start,target,c,s.cableLane?.(from,id)??i+1)+measurementPlugArt({x:p.x,y:p.y,loose:!id},c);
 };
 function stop(e){
  if(!drag||e.pointerId!==drag.id)return;
  const {moving,i,end,from}=drag;drag=null;svg.classList.remove('dragging');
  if(!moving)return;
  const {powered,wires,canDrag}=state(),p=point(e),bounds=svg.viewBox.baseVal;
  let id=e.type==='pointerup'?nearest(p):'';
  if(e.type==='pointerup'&&i>=0&&!id){
   const clamp=(n,min,max)=>Math.round(Math.max(min,Math.min(max,n)));
   id='~'+clamp(p.x,17,603)+':'+clamp(p.y,bounds.y+28,bounds.y+bounds.height-18);
  }
  if((!powered||canDrag?.(from))&&id&&id!==from&&!wires.some((edge,index)=>index!==i&&edge.includes(id)&&edge.includes(from))){
   connect(i,end,from,id);
  }else redraw();
 }
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=stop;
}

function paintMeasurementFace(ctx,w,h,title,ink,bg,reading){
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 if(reading){
  const {value,scale,signed}=reading;
  const fraction=signed?.5+.5*value/scale:value/scale;
  const radius=h*.55,cx=w*520/768,cy=h*.86;
  const start=Math.PI*1.18,arc=Math.PI*.64;
  ctx.strokeStyle='#637582';ctx.lineWidth=w*5/768;
  ctx.beginPath();ctx.arc(cx,cy,radius,start,start+arc);ctx.stroke();
  for(let i=0;i<=10;i++){
   const a=start+arc*i/10,dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
   ctx.beginPath();ctx.moveTo(cx+dx,cy+dy);ctx.lineTo(cx+dx*.82,cy+dy*.82);ctx.stroke();
  }
  const a=start+arc*Math.max(0,Math.min(1,fraction));
  ctx.strokeStyle='#a83927';ctx.lineWidth=w*8/768;
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*radius*.92,cy+Math.sin(a)*radius*.92);ctx.stroke();
 }
 ctx.fillStyle=ink;ctx.font='bold '+Math.min(h*.66,w*1.43/title.length)+'px Arial';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,w*(reading?.26:.5),h*.55);
}
window.drawMeasurementRig=function(instruments,{box,cylinder,textTag,V,rig,marks,posts,frontPanel}){
 const faces=[];
 const width=.64/Math.min(4,instruments.length);
 // Four raised connection boxes, with a clear passage behind the terminal board.
 const z=-.428;
 box(rig,0,.371,z,.658,.014,.143,0x586771);if(instruments.length>4)box(rig,0,.371,-.288,.658,.014,.143,0x586771);
 for(const x of [-.298,.298]){
  box(rig,x,.185,z,.018,.37,.025,0x65727a);
  box(rig,x,.009,z,.04,.018,.15,0x39464d);
 }
 instruments.forEach(([title,ids,meter],i)=>{
  const x=-.32+width*(i%4+.5),z=i>=4?-.288:-.428;
  box(rig,x,.401,z,width-.007,.046,.128,0x334856);
  box(rig,x,.426,z,width-.008,.005,.126,0xe1e6e2);
  const ink='#294650';
  const face=frontPanel?frontPanel(title,x,width-.013):textTag(rig,title,V(x,.429,z-.041),width*.83,.036,ink,'#e1e6e2');
  if(meter)faces.push({meter,face,key:''});
  ids.forEach((id,j)=>{
   const px=x+(j-(ids.length-1)/2)*(width-.009)/ids.length;
   const p=V(px,.4285,z+.027);
   const voltage=/^W[12][UN+−]$/.test(id),current=/^W[12][IO]$/.test(id);
   const size=voltage?.78:1,color=voltage?0x265ab0:current?0xb54529:id.endsWith('+')?0xb04028:0x607382;
   cylinder(rig,p,.014*size,.006,0x363f42);
   cylinder(rig,p.clone().add(V(0,.006,0)),.011*size,.005,color);
   cylinder(rig,p.clone().add(V(0,.011,0)),.006*size,.002,0x19262c);
   posts[id]=p.clone().add(V(0,.013,0));
   const label=frontPanel?id:id.startsWith('W')?measurementWattLabels[id.at(-1)]:id.startsWith('L')?id:id.at(-1);
   textTag(marks,label,V(px,.429,z-.007),frontPanel ? .041 : .033,frontPanel ? .024 : .021,'#203743','#e1e6e2');
  });
 });
 return readings=>{
  for(const entry of faces){
   const reading=readings[entry.meter];
   if(!reading)continue;
   const key=JSON.stringify(reading);
   if(entry.key!==key){entry.face(reading);entry.key=key}
  }
 };
};

const measurementPanel=(()=>{
 const blue='#265ab0',red='#b54529',green='#007563',lead='#274e56',caption=measurementCaption;
function trace(d,c=lead,w=3,attr=''){
 return '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+attr+'/>';
}

function dot(x,y,r=4,fill='#253943'){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
}

function ticks(max,divisions=5){
 const requested=(max>0?max:1)/divisions;
 const unit=10**Math.floor(Math.log10(requested));
 const step=[1,2,2.5,5,10].find(n=>n*unit>=requested*(1-1e-10))*unit;
 const count=Math.ceil((max>0?max:1)/step-1e-10);
 return Array.from({length:count+1},(_,i)=>i*step);
}

 const tickNumber=x=>Number(x.toPrecision(7)).toLocaleString('cs-CZ',{maximumFractionDigits:7});
function benchScale(max,point,radius){
 const count=[5,4,6,3,7].find(n=>{
  const step=max/n,mantissa=step/10**Math.floor(Math.log10(step));
  return [1,1.5,2,2.5,3,5].some(value=>Math.abs(mantissa-value)<1e-8);
 });
 const guide=count?Array.from({length:count+1},(_,i)=>i*max/count):ticks(max,5);
 const major=guide.filter(v=>v<max-(guide[1]-guide[0])*.55);
 major.push(max);
 const angle=v=>116*v/max-58;
 let art=trace('M'+point(-58,radius)+' A'+radius+' '+radius+' 0 0 1 '+point(58,radius),'#52656b',1.25);
 for(const [i,v] of major.entries()){
  const a=angle(v),[x,y]=point(a,radius+14);
  art+=trace('M'+point(a,radius)+'L'+point(a,radius-11),'#52656b',1.8);
  art+=caption(x,y+5,tickNumber(v).replace('{,}',','),'#345059',15);
  if(i+1<major.length){
   for(let j=1;j<5;j++){
    const a=angle(v+(major[i+1]-v)*j/5);
    art+=trace('M'+point(a,radius)+'L'+point(a,radius-5),'#768489',1);
   }
  }
 }
 return art;
}

 function needleTransform(value,range,signed=false){
  const fraction=signed?.5+.5*value/range:value/range;
  return 'rotate('+((Math.max(0,Math.min(1,fraction))-.5)*110)+' 77 66)';
 }
 function dial(name,{value:val,scale:range,unit,signed=false,showScaleUnit=false,faceOnly=false,projector=false},readout,origin=''){
  const kind=unit==='V'?'voltage':unit==='A'?'current':'power';
  const c=unit==='V'?blue:unit==='A'?red:green;
  const scale=range>=1e6?1e6:range>=1000?1000:range<1?.001:1;
  val/=scale;range/=scale;
  unit=(scale===1e6?'M':scale===1000?'k':scale===.001?'m':'')+unit;
  const text=n=>Number(n.toPrecision(4)).toLocaleString('cs-CZ',{maximumSignificantDigits:4}).replace('-','−');
  let ticks='';
  for(let i=0;i<=20;i++)ticks+=trace('M77 18v'+(i%5?4:8),lead,1.3,'transform="rotate('+(i*5.5-55)+' 77 66)"');
  const limits=projector?
   caption(28,25,text(signed?-range:0),lead,24)+caption(77,8,text(signed?0:range/2),lead,24)+caption(126,25,text(range),lead,24):
   caption(29,31,text(signed?-range:0),lead,10.5)+caption(77,13,text(signed?0:range/2),lead,10.5)+caption(125,31,text(range),lead,10.5);
  const scaleUnit=showScaleUnit
   ? '<foreignObject data-scale-unit="'+unit+'" x="108" y="46" width="38" height="22"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+c+';font-size:14px;text-align:center">'+
    (window.katex?katex.renderToString('\\mathrm{'+unit+'}',{output:'html'}):unit)+'</div></foreignObject>'
   : '';
  const face=ticks+limits+scaleUnit+trace('M77 66V18',c,2.4,'data-needle="" transform="'+needleTransform(val,range,signed)+'"')+dot(77,66,4,lead);
  if(faceOnly)return face;
  return '<div data-meter-kind="'+kind+'" style="color:'+c+'"'+(origin?' title="'+origin+'" data-phase-origin="'+origin+'"':'')+'><b>'+name+'</b><svg data-plain-svg viewBox="'+(projector?'0 -18 154 94':'0 0 154 76')+'">'+face+'</svg><strong>'+ (readout??(text(val)+' '+unit))+'</strong></div>';

 }
 function large(label,val,max,unit,readout){
  const current=unit==='A',ink=current?red:blue;
  const angle=116*val/max-58;
  const point=(a,r)=>[140+r*Math.sin(a*Math.PI/180),122-r*Math.cos(a*Math.PI/180)];
  let face='<g class="scale-labels">'+benchScale(max,point,97)+'</g>';
  face+=caption(140,75,unit,ink,24)+caption(140,92,'~',lead,18)+
   '<path transform="rotate('+angle+' 140 122)" d="M137 124L139 27H141L143 124Z" fill="'+ink+'"/>'+dot(140,122,6,lead);
  return '<div data-meter-kind="'+(current?'current':'voltage')+'"><b>'+label+'</b><svg data-plain-svg viewBox="0 -3 280 137">'+face+'</svg><strong>'+readout+'</strong></div>';

 }
 function totals(power,secondary,origin=''){
  return '<div class="acTotals shortTotals"><span>'+power+'</span><b>'+secondary+'</b>'+origin+'</div>';
 }
 return {dial,large,benchScale,totals,needleTransform};
})();
function measurementDial(name,{value,scale,unit,signed=false},{compact=false,origin='',readout,scaleFactor=1,digits=unit==='A'?2:1,rangeLabel}={}){
 const kind=unit==='V'?'voltage':unit==='A'?'current':'power';
 const ink=unit==='V'?'#265ab0':unit==='A'?'#b64b2e':'#007865';
 const lead='#274e56',angle=(Math.max(0,Math.min(1,signed?.5+.5*value/scale:value/scale))-.5)*110;
 const ticks=Array.from({length:21},(_,i)=>'<path d="M77 18v'+(i%5?4:8)+'" stroke="'+lead+'" stroke-width="1.3" transform="rotate('+(i*5.5-55)+' 77 66)"/>').join('');
 const text=(v,d)=>v.toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d});
 const marks=[[29,31,signed?-scale:0],[77,13,signed?0:scale/2],[125,31,scale]].map(([x,y,v])=>'<text x="'+x+'" y="'+y+'" font-size="10.5" text-anchor="middle" fill="'+lead+'">'+(rangeLabel?.(v/scaleFactor)??text(v/scaleFactor,0))+'</text>').join('');
 const tex=text(value,digits).replace(',','{,}').replace(/[\s\u00a0]/g,'\\,').replace('−','-')+'\\,\\mathrm{'+unit+'}';
 const display=readout??(window.katex?katex.renderToString(tex,{output:'html',throwOnError:false}):text(value,digits)+' '+unit);
 return '<div class="measurement-dial'+(compact?' instrument':'')+'" data-meter-kind="'+kind+'" style="color:'+ink+'"'+(origin?' title="'+origin+'" data-phase-origin="'+origin+'"':'')+'><b>'+name+'</b><svg data-plain-svg viewBox="0 0 154 76" aria-hidden="true">'+ticks+marks+'<path d="M77 66V18" stroke="'+ink+'" stroke-width="2.4" transform="rotate('+angle+' 77 66)"/><circle cx="77" cy="66" r="4" fill="'+lead+'"/></svg><strong>'+display+'</strong></div>';
}
function measurementTotals(power,secondary,origin=''){
 const formula=window.katex?katex.renderToString('P=W_1+W_2',{output:'html'}):'P = W₁ + W₂';
 return '<div class="acTotals"><span>'+formula+'</span><strong>'+power+'</strong>'+
  '<span>'+secondary+'</span>'+(origin?'<span class="phase-origin" title="Původ proudů">'+origin+'</span>':'')+'</div>';
}

// The rack dimensions are in metres. Each insulated lead is a sequence of capsules.
// Solve contacts in world coordinates before making the render mesh.
const measurementLeadRadius=.0048;
function measurementLeadDistance(a,b,c,d,delta,u,v,w){
 u.subVectors(b,a);v.subVectors(d,c);w.subVectors(a,c);
 const A=u.dot(u),B=u.dot(v),C=v.dot(v),D=u.dot(w),E=v.dot(w),den=A*C-B*B;
 const clip=t=>Math.max(0,Math.min(1,t));
 let s=den>1e-18?clip((B*E-C*D)/den):0;
 let t=C?(B*s+E)/C:0;
 if(t<0||t>1||!C){t=clip(t);s=A?clip((B*t-D)/A):0}
 return delta.copy(w).addScaledVector(u,s).addScaledVector(v,-t).length();
}
function measurementLeadShape(T,a,b,from,to,i,extra,outward){
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const span=a.distanceTo(b),ext=Math.abs(a.z-b.z)>.108;
 const high=Math.max(a.y,b.y)+(ext?.081:.046)+.011*(i%4)+extra;
 const off=(i%2?1:-1)*Math.min(span*.12,.036);
 const arch=(t,h)=>a.clone().lerp(b,t).setY(h).add(V(0,0,outward));
 const path=[a,...from,arch(.21,high),arch(.5,high-(ext?.022:.006)).add(V(ext?off:0,0,ext||outward?0:off)),arch(.79,high),...to.slice().reverse(),b];
 const curve=new T.CatmullRomCurve3(path);
 return curve.getSpacedPoints(Math.max(22,Math.ceil(curve.getLength()/.009)));
}
function separateMeasurementLeads(T,leads,fixed,passes){
 const delta=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),segments=[];
 function add(path,radius,locked){
  for(let i=1;i<path.length;i++)segments.push({path,i,a:path[i-1],b:path[i],radius,locked});
 }
 for(const lead of leads)add(lead.points,measurementLeadRadius,false);
 for(const obstacle of fixed)add(obstacle.points,obstacle.radius,true);
 function nudge(edge,amount){
  if(edge.locked)return;
  const {path,i}=edge;
  for(let j=Math.max(1,i-4);j<=Math.min(path.length-2,i+3);j++){
   const k=Math.abs(j-i+.5);
   path[j].addScaledVector(delta,amount*(k===.5?1:k===1.5?.71:k===2.5?.35:.1));
  }
 }
 function pass(move){
  let minimum=Infinity;
  for(const s of segments){
   const {a,b}=s,r=s.radius+.002;
   s.x=Math.min(a.x,b.x)-r;s.X=Math.max(a.x,b.x)+r;
   s.y=Math.min(a.y,b.y)-r;s.Y=Math.max(a.y,b.y)+r;
   s.z=Math.min(a.z,b.z)-r;s.Z=Math.max(a.z,b.z)+r;
  }
  segments.sort((a,b)=>a.x-b.x);
  for(let j=0;j<segments.length;j++){
   const s=segments[j];
   for(let k=j+1;k<segments.length&&segments[k].x<=s.X;k++){
    const t=segments[k];
    if(s.path===t.path||s.locked&&t.locked||t.y>s.Y||t.Y<s.y||t.z>s.Z||t.Z<s.z)continue;
    const dist=measurementLeadDistance(s.a,s.b,t.a,t.b,delta,u,v,w);
    const gap=dist-s.radius-t.radius;
    minimum=Math.min(minimum,gap);
    if(!move||gap>=.0024)continue;
    if(dist<1e-8)delta.set(0,1,0);else delta.multiplyScalar(1/dist);
    const push=Math.min(.005,.00255-gap)*(s.locked||t.locked?1:.53);
    nudge(s,push);nudge(t,-push);
   }
  }
  return minimum;
 }
 for(let step=0;step<passes;step++){
  if(step<26){
   for(const {points:p} of leads)for(let i=1;i<p.length-1;i++){
    delta.copy(p[i-1]).add(p[i+1]).multiplyScalar(.5);
    p[i].lerp(delta,.3);
   }
  }
  const gap=pass(true);
  if(step>=5&&gap>.0016)break;
 }
 return pass(false);
}
function drawMeasurementLeads(T,{wires,colors,posts,bridges=[],freePoint,plug,tube,frontTerminals=[],localBridge}){
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const counts={},totals={},fixed=[],leads=[];
 for(const id of wires.flat())totals[id]=(totals[id]||0)+1;
 for(const [id,p] of Object.entries(posts))if(totals[id]){
  fixed.push({points:[p,p.clone().add(V(0,.025*totals[id],0))],radius:.008});
 }
 const links=bridges.map(points=>({points,radius:.0036}));
 fixed.push(...links);
 for(const [i,edge] of wires.entries()){
  const color=colors[i%colors.length];
  const ends=edge.map(id=>{
   if(freeMeasurementPlug(id)){
    const [x,y]=id.slice(1).split(':').map(Number);
    const point=freePoint(x,y,i);
    while(fixed.some(f=>f.points.some(p=>point.distanceTo(p)<.026)))point.y+=.028;
    const base=point.clone().add(V(0,-.021,0));
    fixed.push({points:[base,point],radius:.009});
    return {start:point,point:point.clone().add(V(0,.017,0)),parts:[plug(point.clone().add(V(0,-.012,0)),.009,.025,color),plug(base,.004,.018,0xc3a157,.7)]};
   }
   const base=posts[id];
   if(!base)throw Error('Chybí souřadnice '+id);
   const count=counts[id]||0;counts[id]=count+1;
   const joint=base.clone().add(V(0,count*.025,0));
   const parts=[plug(joint,.008,.006,0xb99854,.64),plug(joint.clone().add(V(0,.006,0)),.008,.019,color)];
   const start=joint.clone().add(V(0,.016,0)),stacked=count+1<totals[id];
   // Lower stackable plugs have radial outlets. A lead never rises through
   // another plug seated above it.
   const dir=stacked?V(0,0,frontTerminals.includes(id)?1:(count%2?-1:1)*(base.z>0?-1:1)):V(0,1,0);
   const point=start.clone().addScaledVector(dir,stacked?.017:.026);
   return {point,start,parts};
  });
  leads.push({edge,color,ends});
 }
 // Verify the actual tube stations after smoothing, including both plug exits.
 let gap=Infinity;
 for(let attempt=0;attempt<8;attempt++){
  for(const [i,l] of leads.entries()){
   const [a,b]=l.ends;
   const out=e=>[e.point.clone().lerp(e.start,-.5).add(V(0,.009,0))];
   const outward=localBridge?.(...l.edge) ? .031 : 0;
   l.points=measurementLeadShape(T,a.point,b.point,out(a),out(b),i,attempt*.006*((i*7+attempt)%4),outward);
  }
  separateMeasurementLeads(T,leads,fixed,40);
  for(const l of leads){
   const curve=new T.CatmullRomCurve3([l.ends[0].start,...l.points,l.ends[1].start]);
   curve.getPointAt=(t,target)=>curve.getPoint(t,target);
   curve.getTangentAt=(t,target)=>curve.getTangent(t,target);
   l.curve=curve;l.rings=2*(l.points.length+1);
   l.points=curve.getPoints(l.rings);
  }
  gap=separateMeasurementLeads(T,leads,links,0);
  if(gap>.0003)break;
 }
 const cords=leads.map(({edge,color,curve,rings,ends})=>{
  const cord=tube(new T.TubeGeometry(curve,rings,measurementLeadRadius,16,false),color);
  cord.name=edge.join(' ↔ ');
  return [cord,...ends.flatMap(e=>e.parts)];
 });
 return {cords,gap};
}

function drawMeasurementAuxiliary({box,cylinder,textTag,V,rig,posts}){
  const y=.365,z=-.172;
  auxiliaryRails.forEach((rail,i)=>{
   const x=(i-(auxiliaryRails.length-1)/2)*.124;
   box(rig,x,y-.015,z,.097,.03,.067,0x405964);
   textTag(rig,rail,V(x,y+.002,z-.019),.04,.016,'#203743','#ecf1ee');
   for(const [j,end] of auxiliaryContacts.entries()){
    const p=V(x+(j-1)*.025,y,z+.013);
    cylinder(rig,p,.011,.008,0x688492);
    cylinder(rig,p.clone().add(V(0,.008,0)),.005,.003,0x19262c);
    posts[rail+end]=p.clone().add(V(0,.011,0));
   }
  });
}
// Same overload sound and movement as in the synchronous-machine bench.
function measurementOverload(ratio){
 const excess=Math.max(0,ratio-1);
 return Math.min(1,.45*(1-Math.exp(-120*excess))+4*excess);
}
function measurementVibration(assembly,queue,response=ratio=>measurementOverload(Math.max(0,ratio-.2))){
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let target=0,level=0,last=null;
 return {
  set(ratio){
   const next=response(ratio);
   if(next===target)return;
   target=next;
   queue();
  },
  render(now,detail,scale=1){
   const goal=detail||reducedMotion.matches?0:target;
   const dt=last===null?1/60:Math.min(.1,(now-last)/1000);
   last=now;
   level+=(goal-level)*(1-Math.exp(-dt/(goal>level?.12:.28)));
   if(level<.001&&!goal)level=0;
   const amplitude=detail||reducedMotion.matches?0:level*scale;
   const t=now*.001*2*Math.PI;
   assembly.rotation.x=amplitude*(.011*Math.sin(5.2*t)+.004*Math.sin(8.7*t+.6));
   assembly.rotation.z=amplitude*.0028*Math.sin(6.4*t+.9);
   if(goal||level)queue();
  }
 };
}
// The instruments share a mute preference. Only energizing a circuit starts audio.
function measurementAudio(button,kind){
 const dc=kind==='dc',generator=kind==='generator',rotating=dc||kind==='motor'||generator;
 const preference='hifyziko.measurementSound';
 let context,output,voices=[],enabled=true,powered=false,last={},signature='',fanVoice;
 try{enabled=sessionStorage.getItem(preference)!=='off'}catch{}
 function showSound(){
  button.textContent=enabled?'Zvuk zapnutý':'Zvuk vypnutý';
  button.setAttribute('aria-pressed',String(enabled));
 }
 showSound();
 async function startFan(){
  const encoded=document.getElementById('motorFanRecording')?.textContent.trim();
  let buffer;
  if(encoded){
   try{buffer=await context.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);}
   catch{} // Standard WAV decoding is optional in standalone browsers.
  }
  if(context.state==='closed')return;
  if(!buffer){
   const rate=context.sampleRate;
   buffer=context.createBuffer(1,2*rate,rate);
   const data=buffer.getChannelData(0);
   let state=17;
   for(let i=0;i<data.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;data[i]=state/2147483648-1;}
  }
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.Q.value=.15;gain.gain.value=0;
  source.connect(filter).connect(gain).connect(output);source.start();
  fanVoice={source,filter,gain,recorded:!!encoded};
  signature='';apply(last);
 }
 function start(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return false;
  try{
   if(!context){
    context=new Audio();
    output=context.createGain();output.connect(context.destination);
    voices=Array.from({length:5},()=>{
     const osc=context.createOscillator(),gain=context.createGain();
     gain.gain.value=0;osc.connect(gain);gain.connect(output);osc.start();
     return {osc,gain};
    });
    if(rotating)void startFan().catch(()=>{});
   }
   context.resume().catch(()=>{});
   return true;
  }catch{return false}
 }
 function click(strength=1){
  if(!enabled||!context||document.hidden)return;
  const now=context.currentTime;
  for(const [hz,level,decay] of [[810,.035,.043],[1850,.014,.026],[3260,.006,.017]]){
   const osc=context.createOscillator(),gain=context.createGain();
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,now);
   gain.gain.exponentialRampToValueAtTime(level*strength,now+.002);
   gain.gain.exponentialRampToValueAtTime(.0001,now+decay);
   osc.connect(gain);gain.connect(output);osc.start(now);osc.stop(now+decay+.005);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
 }
 // Pružné čelisti a přerušovaný šum stejnosměrného oblouku.
 function knife(closed,arc=0){
  if(!enabled||document.hidden||!start())return;
  resume();
  const rate=context.sampleRate,duration=arc ? .16+.24*arc:.085;
  const buffer=context.createBuffer(1,Math.ceil(rate*duration),rate),data=buffer.getChannelData(0);
  let low=0,burst=0;
  for(let i=0;i<data.length;i++){
   const t=i/rate,noise=2*Math.random()-1;
   low+=(noise-low)*.29;
   const hit=(time,f)=>time<0?0:Math.exp(-time*110)*(.105*Math.sin(2*Math.PI*f*time)
    +.05*Math.sin(2*Math.PI*f*2.37*time)+.1*noise);
   let level=hit(t,closed?920:1310)+.57*hit(t-.018,closed?620:850);
   if(arc){
    burst=Math.random()<165/rate?Math.random():burst*Math.exp(-460/rate);
    const envelope=Math.min(1,t*260)*(1-t/duration)**.8;
    level+=(noise-low)*(.08+.27*arc)*(.33+burst)*envelope;
   }
   data[i]=level;
  }
  const source=context.createBufferSource();
  source.buffer=buffer;source.connect(output);
  source.onended=()=>source.disconnect();
  source.start();
 }
 // Přifázování SG. Doznívající složka brumu a při větší odchylce i vyšší tóny.
 function synchronize(severity){
  if(!enabled||!context||document.hidden)return;
  const now=context.currentTime;
  click(1.15+.4*severity);
  const tones=[[103,.046,.53,10]];
  if(severity>0)tones.push([465,.032*severity,.57+.48*severity,320*severity],[928,.009*severity,.42+.36*severity,590*severity]);
  for(const [hz,level,duration,bend] of tones){
   const osc=context.createOscillator(),gain=context.createGain();
   const high=hz>200;
   for(let j=0;j<=54;j++){
    const t=j/54,at=now+t*duration;
    const swing=high?Math.sin(5.5*t)*Math.exp(-2*t):Math.sin(12*t)*Math.exp(-3*t);
    osc.frequency.linearRampToValueAtTime(hz+bend*swing,at);
    const envelope=Math.min(1,30*t)*(1-t)**2*(high?1:1+.45*Math.sin(12*t));
    gain.gain.linearRampToValueAtTime(level*envelope,at);
   }
   osc.connect(gain);gain.connect(output);osc.start(now);osc.stop(now+duration+.01);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
 }
 function apply({voltage=0,hz=50,rpm=0,stress=0}={}){
  if(!context||!enabled||document.hidden)return;
  const now=context.currentTime,flux=Math.max(0,Math.min(1.2,voltage));
  const shaft=Math.round(Math.max(0,rpm)/5)*5/60,fan=Math.min(1,shaft/25);
  const strain=Math.round(stress*100)/100;
  const key=[flux,hz,shaft,strain].join('/');
  if(key===signature)return;
  signature=key;
  const layers=[];
  if(dc){
   // Hlubší složky sílí s proudem kotvy. Komutátor má 24 lamel.
   const run=Math.min(1,shaft/6),pull=flux*run;
   layers.push([Math.max(20,3*shaft),.012*run+.064*pull+.026*strain*run],
               [Math.max(20,6*shaft),.009*run+.036*pull],
               [Math.max(20,12*shaft),.004*run+.009*pull],
               [Math.max(20,24*shaft),.002*run+.006*pull],
               [Math.max(20,3*shaft+3+4*strain),.034*strain*run]);
  }else if(kind==='scope'){
   const base=flux**2;
   layers.push([2*hz,.025*base],[4*hz,.006*base+.009*strain],
    [6*hz,.013*strain],[8*hz,.007*strain**2],[12*hz,.004*strain**2]);
  }else{
   layers.push([2*hz,.021*flux**2],[4*hz,.004*flux**2]);
   // Dvě blízké složky brumu vytvářejí rázy. S přetížením se přidá vyšší tón.
   layers[0][1]+=.011*strain;
   layers.push([6*hz,.026*strain],[6*hz+3+5*strain,.015*strain],[12*hz+20*strain,.011*strain*strain]);
  }
  voices.forEach(({osc,gain},i)=>{
   const [freq,level]=layers[i];
   osc.frequency.setTargetAtTime(freq,now,.04);
   gain.gain.setTargetAtTime(level,now,i<2 ? .04 : .12);
  });
  if(fanVoice){
   const {source,filter,gain,recorded}=fanVoice;
   source.playbackRate.setTargetAtTime(dc?Math.max(.15,Math.min(3.6,shaft/25)):.72+.28*fan,now,.09);
   filter.frequency.setTargetAtTime(175+1175*(dc?Math.min(3,shaft/25):fan),now,.09);
   gain.gain.setTargetAtTime((recorded?.085:.047)*fan**1.4,now,fan?.11:.025);
  }
 }
 function set(next){
  last=next;
  const audible=!!next.powered;
  if(audible&&!powered&&enabled&&!document.hidden&&!start()){
   enabled=false;showSound();
  }
  resume();
  if(audible!==powered){
   powered=audible;click(audible?1:.75);
   // The brief magnetization sound is separate from the speed-driven fan.
   if(audible&&(rotating||kind==='scope')&&enabled&&context&&!document.hidden){
    const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
    osc.frequency.value=2*(next.hz??50);
    gain.gain.setValueAtTime(0,now);
    const attack=kind==='scope'?.06*Math.min(1,next.inrush||0):.024*Math.min(1,next.voltage??0);
    gain.gain.linearRampToValueAtTime(attack,now+.02);
    gain.gain.setTargetAtTime(0,now+.02,.08);
    osc.connect(gain).connect(output);osc.start(now);osc.stop(now+.35);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
   }
  }
  apply(next);
 }
 function stop(){
  powered=false;last={};signature='';
  if(!context)return;
  const now=context.currentTime;
  output.gain.setValueAtTime(0,now);
  for(const {gain} of voices){gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(0,now)}
  if(fanVoice){fanVoice.gain.gain.cancelScheduledValues(now);fanVoice.gain.gain.setValueAtTime(0,now)}
 }
 function resume(){
  if(enabled&&context&&!document.hidden&&output.gain.value!==1)output.gain.setValueAtTime(1,context.currentTime);
 }
 button.onclick=()=>{
  enabled=!enabled;
  if(enabled&&(powered||last.rpm)&&!start())enabled=false;
  try{sessionStorage.setItem(preference,enabled?'on':'off')}catch{}
  showSound();
  if(enabled){signature='';resume();apply(last)}
  else output?.gain.setValueAtTime(0,context.currentTime);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else resume()});
 window.addEventListener('pagehide',e=>{
  stop();
  if(!e.persisted&&context)context.close().catch(()=>{});
 });
 return {set,click,knife,synchronize,stop,resume};
}

// Stejné světlo a odrazy pro všechna čtyři měření. Rozměry stínové kamery odpovídají měřítku scény.
function measurementLighting(gl,scene,scale=1,reflectors=[]){
 const T=THREE;
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.setClearColor(0xeef4f3);
 gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.97;
 scene.add(new T.HemisphereLight(0xe7f2ff,0x647581,1.15));
 const key=new T.DirectionalLight(0xffefd7,2.7);key.position.set(-2,6,3);key.position.multiplyScalar(scale);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-3.6*scale,right:3.6*scale,top:3.7*scale,bottom:-3.4*scale,near:.1*scale,far:12*scale});key.shadow.normalBias=.018*scale;scene.add(key);
 const fill=new T.DirectionalLight(0xc5ddff,1.35);fill.position.set(1,2,-4);scene.add(fill);
 // Neutral studio reflections give machined steel and cast paint distinct finishes.
 const studio=new T.Scene();studio.background=new T.Color(0x334657);
 for(const [w,h,p,e] of [
  [5,3,[-5,4,3],3.7],[2,5,[4,3,-4],3],[4,2,[0,6,0],4.6],[4,3,[1,1,6],1.4],
  [11,.52,[0,4.2,5.4],11],[10,.72,[0,5,-2.8],10],[9,.4,[0,.15,5.6],5.5],...reflectors
 ]){
  const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(e,e,e),toneMapped:false,side:T.DoubleSide}));
  light.position.fromArray(p);light.lookAt(0,0,0);studio.add(light);
 }
 const pmrem=new T.PMREMGenerator(gl),environment=pmrem.fromScene(studio,.012);pmrem.dispose();scene.environment=environment.texture;
 for(const light of studio.children){light.geometry.dispose();light.material.dispose();}
 return {environment,key};
}

// Každá pohledová vrstva má vlastní materiály. Sdílený lak a kov
// ostatních částí zůstávají neprůhledné. Zachováme i shader plechů.
function measurementLayer(...groups){
 const materials=new Map(),parts=[];
 for(const group of groups)group.traverse(o=>{
  if(!o.isMesh)return;
  const source=o.material;
  if(!materials.has(source)){
   const copy=source.clone();
   copy.onBeforeCompile=source.onBeforeCompile;
   copy.customProgramCacheKey=source.customProgramCacheKey;
   materials.set(source,copy);
  }
  o.material=materials.get(source);parts.push({mesh:o,casts:o.castShadow});
 });
 let previous;
 return value=>{
  if(value===previous)return;
  previous=value;
  for(const group of groups)group.visible=value>0;
  for(const m of materials.values()){
   if(m.transparent!==(value<1)){
    m.transparent=value<1;m.depthWrite=!m.transparent;m.needsUpdate=true;
   }
   m.opacity=value;
  }
  for(const {mesh,casts} of parts)mesh.castShadow=casts&&value===1;
 };
}

// Obě čela a oba boky tvoří jedinou cívku. V řezu skončí každý vodič
// v rovině řezu, včetně těch, jejichž druhý bok leží v odkryté části.
// @gallery winding
function measurementWinding(T,{slots,poles,half,reach,inner,outer,size,offset=0,cut}){
 const tau=2*Math.PI,pitch=tau/slots,span=tau/poles;
 const positions=[],colors=[],indices=[];
 const varnish=[0x9b3917,0xb64c21,0x883319,0xad411b].map(c=>new T.Color(c));
 const end=new T.Color(0xf19a49);
 // Zaoblený obdélník průřezu izolovaného vodiče.
 const profile=[[1,.65],[.65,1],[-.65,1],[-1,.65],[-1,-.65],[-.65,-1],[.65,-1],[1,-.65]];
 const steps=24;
 function bridge(a,b){
  for(let k=0;k<8;k++){
   const j=(k+1)%8;
   indices.push(a+k,a+j,b+k,b+k,a+j,b+j);
  }
 }
 function close(i,reverse){
  const n=positions.length/3;
  for(let j=0;j<8;j++){
   const k=3*(i+(reverse?7-j:j));
   positions.push(positions[k],positions[k+1],positions[k+2]);
   colors.push(end.r,end.g,end.b);
   if(j>1)indices.push(n,n+j-1,n+j);
  }
 }
 for(let slot=0;slot<slots;slot++){
  let a=(slot+offset)*pitch;
  if(cut){
   if(a<cut[0]-span-.5*pitch)a+=tau;
   if(a>cut[1]+.5*pitch)a-=tau;
  }
  if(cut&&(a>cut[1]+pitch/2||a+span<cut[0]-pitch/2))continue;
  for(let row=-1;row<=1;row++)for(let lane=-1;lane<=1;lane++){
   const color=varnish[(slot+row+2*lane+4)%4],path=[];
   for(let j=0;j<=steps;j++){
    const t=j/steps,v=2*t-1;
    // Plynulý přechod z axiálního boku do šikmého čela a do druhé vrstvy.
    const u=t-Math.sin(2*Math.PI*t)/(2*Math.PI);
    const r=inner+(outer-inner)*u+row*size;
    const x=half+reach*(1-Math.sqrt(v*v+.016)/1.008)-size*lane*Math.sin(Math.PI*t);
    const angle=a+span*u+lane*size*Math.cos(Math.PI*t)/r;
    path.push({x,r,angle});
   }
   const lo=cut?Math.max(cut[0],path[0].angle):path[0].angle;
   const hi=cut?Math.min(cut[1],path[steps].angle):path[steps].angle;
   if(hi-lo<1e-6)continue;
   const left=lo>path[0].angle,right=hi<path[steps].angle;
   // Obě čela mají v rovině řezu stejný soubor průsečíků.
   const curve=[];
   for(let j=0;j<steps;j++){
    const p=path[j],q=path[j+1];
    if(q.angle<=lo||p.angle>=hi)continue;
    function point(angle){
     const f=(angle-p.angle)/(q.angle-p.angle);
     curve.push({angle,x:p.x+f*(q.x-p.x),r:p.r+f*(q.r-p.r)});
    }
    if(!curve.length)point(Math.max(p.angle,lo));
    point(Math.min(hi,q.angle));
   }
   const ends=[];
   for(const side of [1,-1]){
    let prev;
    for(let i=0;i<curve.length;i++){
     const {x,r,angle}=curve[i],first=i===0,last=i===curve.length-1;
     const p=curve[first?0:i-1],q=curve[last?i:i+1];
     const slope=first&&!left?0:last&&!right?Math.PI:Math.atan2(r*(q.angle-p.angle),q.x-p.x);
     const cap=first&&left||last&&right;
     const start=positions.length/3;
     for(const [h,w] of profile){
      const radius=r+h*.485*size,width=w*.485*size;
      const theta=cap?angle:angle+width*Math.cos(slope)/r;
      const dx=cap?width/Math.max(.5,Math.sin(slope)):width*Math.sin(slope);
      positions.push(side*(x-dx),radius*Math.cos(theta),radius*Math.sin(theta));
      colors.push(color.r,color.g,color.b);
     }
     if(!first)side===1?bridge(prev,start):bridge(start,prev);
     if(cap)close(start,first===(side===1));
     if(first||last)ends.push(start);
     prev=start;
    }
   }
   if(!left)bridge(ends[2],ends[0]);
   if(!right)bridge(ends[1],ends[3]);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
}
// @endgallery

// Společná 3D měřicí deska, studiové osvětlení, přístroje a vodiče SM13 a DC22.
function measurementStudio(canvas){
 const T=THREE;
 const gl=new T.WebGLRenderer({canvas,antialias:true});
 // Vyšší vzorkování v panelu i ve zvětšeném okně s omezením velikosti bufferu.
 const pixelBudget=matchMedia('(pointer:coarse)').matches?3200000:7200000;
 const maxSide=Math.min(gl.capabilities.maxTextureSize,gl.getContext().getParameter(gl.getContext().MAX_RENDERBUFFER_SIZE));
 const scene=new T.Scene(),perspective=new T.PerspectiveCamera(33,1,.05,60);
 const orthographic=new T.OrthographicCamera(-1,1,1,-1,.05,60);
 const {environment}=measurementLighting(gl,scene);
// @gallery mesh
 const mat=(color,metalness=.1,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 function add(parent,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const box=(p,m,w,h,d,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function cyl(p,m,r1,r2,d,x,y,z,n=112){const o=add(p,new T.CylinderGeometry(r1,r2,d,n),m,x,y,z);o.rotation.z=-Math.PI/2;return o}
 function bolt(p,x,y,z,a=false){const o=add(p,new T.CylinderGeometry(.038,.038,.03,6),steel,x,y,z);if(a)o.rotation.z=Math.PI/2;return o}
 function tube(p,m,points,r=.021){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),72,r,14,false),m)}
// @endgallery
 const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.23,color:0x293f47}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor);
// @gallery materials
 const V=(...args)=>new T.Vector3(...args);
 const enamel=(color,metalness,roughness,clearcoat)=>new T.MeshPhysicalMaterial({
  color,metalness,roughness,clearcoat,clearcoatRoughness:.16
 });
 const steel=mat(0xb7bdc0,.8,.18);
 const black=mat(0x22292c,.1,.31),red=mat(0xb94226,.14,.25);
 const rack=new T.Group(),leads=new T.Group();
 const housing=enamel(0x334856,.26,.26,.55),face=enamel(0xe1e6e2,.07,.29,.35),rim=mat(0x586771,.48,.25);
 const collar=mat(0x363f42,.32),socketMetal=mat(0x91a4ab,.72,.2),socketHole=mat(0x19262c);
 function roundBox(p,m,w,h,d,x,y,z,r=.035){
  r=Math.min(r,w*.23,h*.23,d*.23);
  const a=w/2-r,b=h/2-r,s=new T.Shape();
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
  s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:5});
  g.translate(0,0,-d/2+r);return add(p,g,m,x,y,z);
 }
// @endgallery
 function casing(parent,w,top,d,x,z){
  const body=roundBox(parent,housing,w,d,top,x,top/2,z,.035);
  const lid=roundBox(parent,face,w-.02,d-.02,.046,x,top,z,.01);
  body.rotation.x=lid.rotation.x=-Math.PI/2;
  // Měkký kontaktní stín základny doplňuje směrový stín světla.
  const pad=.19,bitmap=document.createElement('canvas'),density=160;
  bitmap.width=Math.ceil((w+2*pad)*density);bitmap.height=Math.ceil((d+2*pad)*density);
  const ctx=bitmap.getContext('2d');
  ctx.scale(density,density);ctx.fillStyle=ctx.shadowColor='#263c47';
  ctx.shadowBlur=.105*density;
  ctx.beginPath();ctx.roundRect(pad,pad,w,d,.065);ctx.fill();
  const map=new T.CanvasTexture(bitmap);map.colorSpace=T.SRGBColorSpace;
  const shadow=add(parent,new T.PlaneGeometry(w+2*pad,d+2*pad),
   new T.MeshBasicMaterial({map,transparent:true,opacity:.38,depthWrite:false,toneMapped:false}),x+.023,-.003,z+.03);
  shadow.rotation.x=-Math.PI/2;shadow.castShadow=shadow.receiveShadow=false;
 }
// @gallery cables
 const cablePaint=[0x1654c0,0xcd421e,0x008763].map(color=>mat(color,.1,.28));
// @endgallery
 function tag(parent,x,y,z,w,h,caption,bg='#e1e6e2',ink='#294650'){
  const image=document.createElement('canvas');
  image.width=Math.max(256,Math.round(680*w));image.height=Math.round(image.width*h/w);
  const c=image.getContext('2d'),map=new T.CanvasTexture(image);
  const draw=reading=>{paintMeasurementFace(c,image.width,image.height,caption,ink,bg,reading);map.needsUpdate=true};
  draw();map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
  const o=add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z);
  o.rotation.x=-Math.PI/2;o.castShadow=false;return draw;
 }
// @gallery posts
 function post(parent,x,y,z,color,front=false){
  function ring(radius,height,offset,material){
   const part=add(parent,new T.CylinderGeometry(radius,radius,height,32),material,x,y+(front?0:offset),z+(front?offset:0));
   if(front)part.rotation.x=Math.PI/2;
  }
  ring(.082,.036,.004,collar);
  ring(.069,.022,.03,color===black||color===rim?socketMetal:color);
  ring(.045,.012,.042,socketMetal);
  ring(.034,.009,.046,socketHole);
  return [x,y,z];
 }
// @endgallery
 function panel(x,w,caption,parent=rack){
  casing(parent,w,.478,1.52,x,3.04);
  tag(parent,x,.506,3.54,w-.12,.33,caption);
 }
 function cable(a,b,paint,via,front=false,otherFront=false,thickness=.032){
  const parts=[];
  const end=(p,facing)=>{
   const [x,y,z]=p;
   const plug=add(leads,new T.CylinderGeometry(.052,.059,.148,18),paint,x,y+(facing?0:.09),z+(facing?.09:0));
   parts.push(plug);
   if(facing)plug.rotation.x=Math.PI/2;
   return [x,y+(facing?0:.15),z+(facing?.15:0)];
  };
  const points=[end(a,front),...via,end(b,otherFront)];
  parts.push(tube(leads,paint,points,thickness));
  return parts;
 }
 return {T,gl,pixelBudget,maxSide,scene,perspective,orthographic,environment,mat,add,box,cyl,bolt,tube,V,enamel,steel,black,red,rack,leads,housing,face,rim,roundBox,casing,cablePaint,tag,post,panel,cable};
}

// Vnější ventilátor AM06 a pohonu DC23. Osa +x míří ke vstupní mřížce.
// @gallery fans
function measurementCoolingFan(T,add,wheel,finish,bore){
 const hub=bore+.036,path=new T.Shape(),height=.177,radius=.575,count=8;
 function turn(profile){
  const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),96);
  add(wheel,g,finish).rotation.z=-Math.PI/2;
 }
 // Lisovaný ventilátor. Příruba se dvěma protilehlými otvory
 // navazuje na náboj a mělký kužel s obvodovým lemem.
 turn([[bore,.051],[.146,.051],[.164,.06],[.164,.079],
  [.15,.086],[hub,.1],[hub,.139],[hub-.004,.144],[bore,.144],[bore,.051]]);
 const disk=new T.Shape();
 disk.absarc(0,0,.255,0,2*Math.PI,false);
 for(const [x,y,r] of [[0,0,.162],[0,.209,.035],[0,-.209,.035]]){
  const hole=new T.Path();hole.absarc(x,y,r,0,2*Math.PI,true);disk.holes.push(hole);
 }
 const plate=new T.ExtrudeGeometry(disk,{depth:.014,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:48});
 plate.rotateY(Math.PI/2);add(wheel,plate,finish,.062).rotation.x=Math.PI/8;
 turn([[.254,.06],[.451,-.01],[.467,-.012],[.475,-.008],[.478,.001],[.474,.008],
  [.462,.013],[.439,.016],[.352,.04],[.278,.071],[.254,.078],[.254,.06]]);
 path.moveTo(.067,.269);path.lineTo(.126,.269);path.lineTo(height,.399);
 path.lineTo(height,.544);path.quadraticCurveTo(.089,.58,-.008,radius);
 path.lineTo(-.008,.463);path.lineTo(.013,.404);path.lineTo(.036,.349);path.closePath();
 const blade=new T.ExtrudeGeometry(path,{depth:.008,bevelSegments:3,bevelThickness:.002,bevelSize:.002,curveSegments:12});
 blade.translate(0,0,-.004);
 for(let j=0;j<count;j++)add(wheel,blade,finish).rotation.x=j*2*Math.PI/count;
}
function measurementFanGrille(T){
 // Jedna děrovaná čelní deska. Čtvercové otvory jsou skutečné průchody.
 const grille=new T.Shape();
 grille.absarc(0,0,.543,0,Math.PI*2,false);
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  const a=i*.079,b=j*.079,q=.03;
  if((i===0&&j===0)||Math.hypot(Math.abs(a)+q,Math.abs(b)+q)>.52)continue;
  const hole=new T.Path();
  hole.moveTo(a-q,b-q);hole.lineTo(a-q,b+q);hole.lineTo(a+q,b+q);hole.lineTo(a+q,b-q);hole.closePath();
  grille.holes.push(hole);
 }
 const meshGuard=new T.ExtrudeGeometry(grille,{depth:.014,bevelEnabled:false,curveSegments:56});
 meshGuard.rotateY(Math.PI/2);
 return meshGuard;
}
// @endgallery

// Stejný plášť, svorkovnice a patky pohonu Siemens v SM13 i DC23.
// Souřadnice jsou vztažené k ose hřídele, výšku nosníků určuje stolice.
// @gallery drive
function measurementSiemens({box,cyl,bolt,steel,paint,body,feet,rail=.9}){
 const r=.67,w=1.9;
 cyl(body,paint,r,r,w,0,0,0);
 for(const sign of [-1,1]){
  const end=sign*w/2;
  cyl(body,paint,r+.025,r+.025,.07,end,0,0);
  cyl(body,paint,r*.77,r*.88,.09,end+sign*.06,0,0);
  cyl(body,steel,.23,.23,.12,end+sign*.11,0,0);
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5;
   bolt(body,end+sign*.05,r*.94*Math.sin(a),r*.94*Math.cos(a),true);
  }
  box(feet,paint,w*.77,.12,.35,0,.06-rail,sign*.54);
  box(feet,paint,w*.69,.43,.18,0,.31-rail,sign*.47);
  for(const k of [-1,1])bolt(feet,k*w*.31,.13-rail,sign*.65);
 }
 for(let j=0;j<42;j++){
  const a=j*Math.PI/21;
  box(body,paint,w*.9,.12,.018,0,.69*Math.cos(a),.69*Math.sin(a)).rotation.x=a;
 }
 box(body,paint,.72,.35,.58,.25,.8,0);
 box(body,paint,.77,.04,.62,.25,.99,0);
}
// @endgallery

// Dvouvrstvé smyčkové vinutí kotvy. DC23 má dělený paket a tvarované vodiče.
// @gallery armature
function measurementArmature({T,armature,core,slate,brass,iron,mat,add,cyl,V,poles=2,slots=24}){
 const PI=Math.PI;
 const drum=(p,m,x,r,w,y=0,z=0,n=80)=>cyl(p,m,r,r,w,x,y,z,n);
 function bar(p,m,a,b,r,n=20){
  const end=V(...b),start=V(...a),d=end.clone().sub(start),mid=start.lerp(end,.5);
  const rod=add(p,new T.CylinderGeometry(r,r,d.length(),n),m,...mid.toArray());
  rod.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return rod;
 }
 const pitch=2*PI/slots,coilSpan=2*PI/poles,compact=slots===48;
 const winding=compact?mat(0xa34b2b,.54,.27):mat(0xc15d25,.54,.27);
 const contact=compact?mat(0xc2794d,.78,.28):mat(0xe38b55,.74,.23),lamination=mat(0x667277,.68,.39);
 const gap=compact ? .021 : .06;

 // Činnou délku komutátoru DC23 určuje jeden kartáč na každém rameni.
 const commRadius=compact ? .156 : .179,commLength=compact ? .134 : .269;
 const commX=compact ? -1.254-commLength/2 : -1.399;
 if(compact){
  drum(armature,slate,commX,commRadius-.005,commLength+.008);
 }else{
  drum(armature,slate,-1.394,.167,.312,0);
  drum(armature,brass,-1.562,.145,.026,0);
 }
 drum(armature,iron,-.213,.134,.047,0);
 // Jeden paket plechů, u menšího dynama s polouzavřenými drážkami.
 const section=new T.Shape();
 for(let j=0;j<slots;j++){
  const a=j*pitch;
  section.absarc(0,0,.316,a+gap,a+pitch-gap,false);
  if(compact){
   section.lineTo(.303*Math.cos(a+pitch-.039),.303*Math.sin(a+pitch-.039));
   section.absarc(0,0,.248,a+pitch-.039,a+pitch+.039,false);
   section.lineTo(.303*Math.cos(a+pitch+.039),.303*Math.sin(a+pitch+.039));
  }else section.absarc(0,0,.248,a+pitch-gap,a+pitch+gap,false);
 }
 section.closePath();
 const bore=new T.Path();bore.absarc(0,0,.114,0,2*PI,true);section.holes.push(bore);
 const stack=new T.ExtrudeGeometry(section,{depth:.742,bevelEnabled:false,curveSegments:18});
 stack.rotateY(PI/2);
 // Hrany jednotlivých plechů přes celou délku paketu bez další geometrie.
 const stackFinish=compact?mat(0xabb3b4,.7,.32):lamination;
 if(compact){
  const tone=[92,173,229,245,242,235,226,194];
  const tex=new T.DataTexture(new Uint8Array(tone.flatMap(v=>[v,v,v,255])),tone.length,1);
  tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;stackFinish.map=tex;
  const {position,uv}=stack.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)*84/.742,.5);
 }
 add(core,stack,stackFinish,-1.102);
 if(compact){
  drum(core,iron,-.73,.218,.742);
  for(const x of [-1.111,-.349]){
   drum(core,iron,x,.239,.018);
   for(let j=0;j<12;j++){
    const t=j*PI/6;
    drum(core,lamination,x+(x<-.73 ? -.013 : .013),.011,.012,.209*Math.cos(t),.209*Math.sin(t),6);
   }
  }
  const end=commX-commLength/2;
  drum(armature,brass,end-.005,commRadius+.003,.01);
  drum(armature,iron,end-.023,commRadius-.009,.026);
  for(let i=0;i<8;i++){
   const t=i*PI/4;
   drum(armature,lamination,end-.04,.008,.012,.129*Math.cos(t),.129*Math.sin(t),6);
  }
  // Bandáž staženého čela těsně za komutátorem.
  const binding=mat(0x9b7750,.16,.6);
  const collar=new T.CylinderGeometry(.22,.22,.031,96,1,true);
  collar.rotateZ(-PI/2);add(armature,collar,binding,-1.222);
  const seam=new T.TorusGeometry(.22,.0016,5,96);seam.rotateY(PI/2);
  for(let k=0;k<6;k++)add(armature,seam,binding,-1.236+.0055*k);
 }else for(const x of [-1.11,-.352])drum(core,iron,x,.24,.016,0);
 // Boky jedné cívky v sousedních vrstvách dělí jedna pólová rozteč.
 const radial=(x,r,a)=>[x,r*Math.sin(a),-r*Math.cos(a)];
 // Tři tvary čel se na malé kotvě opakují po drážkové rozteči.
 const templates=new Map();
 function conductor(points,r,segments,slot=0,key=''){
  if(!templates.has(key)){
   const path=new T.CatmullRomCurve3(points.map(q=>V(...q)));
   const geometry=new T.TubeGeometry(path,segments,r,8,false);
   if(!compact)return add(armature,geometry,winding);
   templates.set(key,geometry);
  }
  add(armature,templates.get(key),winding).rotation.x=slot*pitch;
 }
 for(let j=0;j<slots;j++){
  const a=j*pitch;
  if(compact){
   // Nízké praporky navazují na konce vinutí pod bandáží.
   const mid=coilSpan/2;
   const key=add(core,new T.BoxGeometry(.74,.012,.007),winding,...radial(-.731,.308,a));
   key.rotation.x=a;
   for(const radius of [.263,.291]){
    const side=add(armature,new T.BoxGeometry(.75,.018,.02),winding,...radial(-.731,radius,a));
    side.rotation.x=a;
   }
   const segment=new T.CylinderGeometry(commRadius,commRadius,commLength,6,1,true,a+mid-PI+.04*pitch,.92*pitch);
   segment.rotateZ(-PI/2);add(armature,segment,contact,commX).name='Lamela komutátoru';
   const riser=add(armature,new T.BoxGeometry(.015,.014,.025),contact,...radial(-1.248,commRadius+.008,a+mid+pitch/2));
   riser.rotation.x=a+mid+pitch/2;
   const back=[radial(-.356,.291,0)],first=[radial(-1.106,.291,0)],second=[radial(-1.106,.263,coilSpan)];
   for(let k=0;k<=24;k++){
    const t=k/24,offset=t*(coilSpan-pitch)/2;
    const taper=Math.sin(Math.min(1,t/.78)*PI/2)**2;
    back.push(radial(-.344+.117*Math.sin(PI*t),.291-.028*t-.083*Math.sin(PI*t),t*coilSpan));
    first.push(radial(-1.118-.111*t,.291-.083*taper,offset));
    second.push(radial(-1.118-.111*t,.263-.079*taper,coilSpan-offset));
   }
   back.push(radial(-.356,.263,coilSpan));
   first.push(radial(-1.244,.166,mid-pitch/2));
   second.push(radial(-1.244,.166,mid+pitch/2));
   conductor(back,.008,48,j,'back');
   conductor(first,.008,32,j,'first');
   conductor(second,.008,32,j,'second');
   continue;
  }
  // Dvouvrstvé smyčkové vinutí se souměrnými vývody (Coyne, obr. 6A).
  // Mezery mezi sousedními lamelami jsou vůči bokům cívky posunuty o půl rozteče pólu.
  const segment=new T.CylinderGeometry(commRadius,commRadius,commLength,8,1,false,a+coilSpan/2-PI+.04*pitch,.92*pitch);
  segment.rotateZ(-PI/2);add(armature,segment,contact,commX).name='Lamela komutátoru';
  const top=radial(-1.106,.291,a),bottom=radial(-1.106,.263,a+coilSpan);
  const backTop=radial(-.356,.291,a),backBottom=radial(-.356,.263,a+coilSpan);
  bar(armature,winding,top,backTop,.013,10);
  bar(armature,winding,bottom,backBottom,.012,10);
  const back=[backTop],first=[top],second=[bottom];
  const halfSpan=coilSpan/2-.32*pitch;
  for(let k=0;k<=14;k++){
   const t=k/14;
   back.push(radial(-.32+.106*Math.sin(PI*t),.291-.028*t-.105*Math.sin(PI*t),a+t*coilSpan));
   const x=-1.131-.117*t;
   first.push(radial(x,.291-.109*t,a+halfSpan*t));
   second.push(radial(x,.263-.109*t,a+coilSpan-halfSpan*t));
  }
  back.push(backBottom);
  first.push(radial(-1.269,.174,a+halfSpan));
  second.push(radial(-1.269,.151,a+coilSpan-halfSpan));
  conductor(back,.012,28);
  conductor(first,.01,20);
  conductor(second,.01,20);
 }
 return {pitch,commX,commRadius,lamination};
}
// @endgallery
