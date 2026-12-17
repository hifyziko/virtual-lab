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
 return {x:p.x+offset,y:p.y+(outgoing?44:p.auxiliary?-30:p.up||p.y>=267?-34:34)};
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
  const label=p.auxiliary?'':p.y>=267?measurementCaption(30,6,p.label):measurementCaption(0,-24,p.label,c,p.label.startsWith('OUT')?12:16);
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
 const y=value=>bottom-value/yTicks.at(-1)*(bottom-top);
 const y2=value=>bottom-value/second.ticks.at(-1)*(bottom-top);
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
  if(v)grid+=line(`M${left} ${y(v)}H${right}`,'#dce7e5',1);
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
  const {wires,powered}=state(),jack=e.target.closest('[data-jack]'),plug=e.target.closest('[data-plug]');
  if(powered||(!jack&&!plug)||!e.isPrimary||e.button!==0)return;
  const i=plug?+plug.dataset.plug:-1,end=plug?+plug.dataset.end:0;
  drag={id:e.pointerId,i,end,from:plug?wires[i][1-end]:jack.dataset.jack,origin:point(e),moving:false};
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
  const {powered,wires}=state(),p=point(e),bounds=svg.viewBox.baseVal;
  let id=e.type==='pointerup'?nearest(p):'';
  if(e.type==='pointerup'&&i>=0&&!id){
   const clamp=(n,min,max)=>Math.round(Math.max(min,Math.min(max,n)));
   id='~'+clamp(p.x,17,603)+':'+clamp(p.y,bounds.y+28,bounds.y+bounds.height-18);
  }
  if(!powered&&id&&id!==from&&!wires.some((edge,index)=>index!==i&&edge.includes(id)&&edge.includes(from))){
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
window.drawMeasurementRig=function(instruments,{box,cylinder,textTag,V,rig,marks,posts}){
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
  const face=textTag(rig,title,V(x,.429,z-.041),width*.83,.036,ink,'#e1e6e2');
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
   textTag(marks,id.startsWith('W')?measurementWattLabels[id.at(-1)]:id.startsWith('L')?id:id.at(-1),V(px,.429,z-.007),.033,.021,'#203743','#e1e6e2');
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
 function dial(name,{value:val,scale:range,unit,signed=false,showScaleUnit=false,faceOnly=false},readout,origin=''){
  const kind=unit==='V'?'voltage':unit==='A'?'current':'power';
  const c=unit==='V'?blue:unit==='A'?red:green;
  const scale=range>=1e6?1e6:range>=1000?1000:range<1?.001:1;
  val/=scale;range/=scale;
  unit=(scale===1e6?'M':scale===1000?'k':scale===.001?'m':'')+unit;
  const text=n=>Number(n.toPrecision(4)).toLocaleString('cs-CZ',{maximumSignificantDigits:4}).replace('-','−');
  let ticks='';
  for(let i=0;i<=20;i++)ticks+=trace('M77 18v'+(i%5?4:8),lead,1.3,'transform="rotate('+(i*5.5-55)+' 77 66)"');
  const limits=caption(29,31,text(signed?-range:0),lead,10.5)+caption(77,13,text(signed?0:range/2),lead,10.5)+caption(125,31,text(range),lead,10.5);
  const scaleUnit=showScaleUnit
   ? '<foreignObject data-scale-unit="'+unit+'" x="108" y="46" width="38" height="22"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+c+';font-size:14px;text-align:center">'+
    (window.katex?katex.renderToString('\\mathrm{'+unit+'}',{output:'html'}):unit)+'</div></foreignObject>'
   : '';
  const face=ticks+limits+scaleUnit+trace('M77 66V18',c,2.4,'data-needle="" transform="'+needleTransform(val,range,signed)+'"')+dot(77,66,4,lead);
  if(faceOnly)return face;
  return '<div data-meter-kind="'+kind+'" style="color:'+c+'"'+(origin?' title="'+origin+'" data-phase-origin="'+origin+'"':'')+'><b>'+name+'</b><svg data-plain-svg viewBox="0 0 154 76">'+face+'</svg><strong>'+ (readout??(text(val)+' '+unit))+'</strong></div>';

 }
 function large(label,val,max,unit,readout){
  const current=unit==='A',ink=current?red:blue;
  const angle=116*val/max-58;
  const point=(a,r)=>[140+r*Math.sin(a*Math.PI/180),122-r*Math.cos(a*Math.PI/180)];
  let face=benchScale(max,point,97);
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
function measurementVibration(assembly,queue){
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let target=0,level=0,last=null;
 return {
  set(ratio){
   const next=measurementOverload(Math.max(0,ratio-.2));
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
 const generator=kind==='generator',rotating=kind==='motor'||generator;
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
  const layers=[[2*hz,.021*flux**2],[4*hz,.004*flux**2]];
  // Dvě blízké složky brumu vytvářejí rázy. S přetížením se přidá vyšší tón.
  layers[0][1]+=.011*strain;
  layers.push([6*hz,.026*strain],[6*hz+3+5*strain,.015*strain],[12*hz+20*strain,.011*strain*strain]);
  voices.forEach(({osc,gain},i)=>{
   const [freq,level]=layers[i];
   osc.frequency.setTargetAtTime(freq,now,.04);
   gain.gain.setTargetAtTime(level,now,i<2 ? .04 : .12);
  });
  if(fanVoice){
   const {source,filter,gain,recorded}=fanVoice;
   source.playbackRate.setTargetAtTime(.72+.28*fan,now,.09);
   filter.frequency.setTargetAtTime(175+1175*fan,now,.09);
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
   if(audible&&rotating&&enabled&&context&&!document.hidden){
    const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
    osc.frequency.value=2*(next.hz??50);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.024*Math.min(1,next.voltage??0),now+.02);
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
 return {set,click,synchronize,stop,resume};
}
