'use strict';
const dcWireIndex=(()=>{
 const edges=[['Ua+','A1'],['Ua-','A2'],['Ub+','Ib+'],['Ib-','F1'],['F2','Ub-'],
  ['U','R1'],['V','R2'],['W','R3'],['T+','V+'],['T-','V-']];
 const key=edge=>edge.slice().sort().join('|');
 // Svorky obou vinutí lze zaměnit nezávisle. Při záměně na zdroji
 // buzení se navíc obrátí výchylka sériového ampérmetru.
 const pairs=[['A1','A2'],['F1','F2'],['Ub+','Ub-']];
 function swap(id,bit){
  const pair=pairs[bit];
  return id===pair[0]?pair[1]:id===pair[1]?pair[0]:id;
 }
 const byKey=new Map();
 const variants=Array.from({length:8},(_,mask)=>{
  const pins=id=>pairs.reduce((pin,_,bit)=>mask&(1<<bit)?swap(pin,bit):pin,id);
  const links=edges.map(edge=>edge.map(pins));
  links.forEach((edge,index)=>byKey.set(key(edge),{edge,index}));
  const arm=mask&1?-1:1,coil=mask&2?-1:1,meter=mask&4?-1:1;
  return {links,keys:new Set(links.map(key)),arm,coil,meter,direction:arm*coil*meter};
 });
 function match(wires){
  const keys=new Set(wires.map(key));
  const score=v=>v.links.reduce((count,edge)=>count+Number(keys.has(key(edge))),0);
  const variant=variants.reduce((best,v)=>score(v)>score(best)?v:best);
  const wrong=wires.find(edge=>!variant.keys.has(key(edge)));
  const missing=variant.links.find(edge=>!keys.has(key(edge)));
  return {variant,wrong,missing};
 }
 return {key,match,swap,route:edge=>byKey.get(key(edge)),index:edge=>byKey.get(key(edge))?.index??-1};
})();
// Místní osa y vede od fáze k uzlu hvězdy. Jezdec přemosťuje konec odporu.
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
function mountDcBoard(svg,notify){
 const {match,swap,index}=dcWireIndex,posts={};
 const blue='#174ec2',red='#c33719',ink='#213447',green='#007658';
 const colors=[red,ink,red,red,ink,blue,red,green,red,ink];
 const wireColor=edge=>edge.includes('Ub+')?red:edge.includes('Ub-')?ink:colors[index(edge)]??'#d08712';
 let wires=[],history=[],selected=null,method='guided',powered=false;
 const wiring=()=>match(wires),wrong=()=>wiring().wrong,missing=()=>wiring().missing;
 const trace=measurementTrace,text=measurementCaption;
 let art='';
 function plate(x,y,w,h,title){
  art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>';
  if(title)art+=text(x+w/2,y+28,title,ink,20);
 }
 function jack(id,x,y,dx,mark,up=false,plugSide=0){
  posts[id]={x,y,label:'',up,plugSide};
  art+=text(x+dx,y+(plugSide?-11:7),mark,mark.includes('+')?red:ink,20);
 }
 function meter(id,x,y){
  art+='<svg id="'+id+'" x="'+(x-66)+'" y="'+y+'" width="132" height="65" viewBox="0 0 154 76" pointer-events="none"></svg>';
 }
 function display(x,y,w,id){
  art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="49" rx="5" fill="#213941"/><rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+(w-10)+'" height="39" rx="3" fill="#092c32"/><text id="'+id+'" x="'+(x+w/2)+'" y="'+(y+31)+'" fill="#b9ffd7" font-size="18" font-family="Consolas,monospace" text-anchor="middle">—</text>';
 }
 plate(10,14,192,226,'Zdroj kotvy');
 display(23,61,166,'armVoltage');display(23,117,166,'armCurrent');
 jack('Ua+',46,213,30,'+');jack('Ua-',166,213,-30,'−');
 plate(213,14,192,100,'Zdroj buzení');
 jack('Ub+',249,82,30,'+');jack('Ub-',369,82,-30,'−');
 plate(213,146,117,126);jack('Ib+',249,166,35,'+',true);jack('Ib-',249,251,35,'−');
 meter('fieldFace',272,178);
 plate(416,14,194,226,'Voltmetr');
 meter('tachFace',513,58);display(432,131,162,'tachVolts');
 jack('V+',452,213,30,'+');jack('V-',574,213,-30,'−');
 for(const [x,a,b,title] of [[10,'A1','A2','Kotva'],[213,'F1','F2','Buzení'],[416,'T+','T-','Tachodynamo']]){
  plate(x,317,192,144);
  const mid=x+96;
  jack(a,x+36,343,34,a);jack(b,x+156,343,-34,b);
  art+=trace('M'+(x+36)+' 343V393H'+(x+53)+'M'+(x+156)+' 343V393H'+(x+139));
  if(a==='F1')art+=windingEdge(x+53,393,x+139,393);
  else art+=trace('M'+(x+53)+' 393h18m50 0h18')+'<circle cx="'+mid+'" cy="393" r="25" fill="#edf6f5" stroke="#274e56" stroke-width="3"/>'+text(mid,400,a==='A1'?'M':'TD',ink,18);
  art+=text(mid,446,title,ink,20);
 }
 plate(10,475,265,241,'Generátor 3~ · Y');plate(345,475,265,241,'Odporová zátěž');
 art+=trace('M51 546V678M568 546V678');
 for(let i=0;i<3;i++){
  const y=546+i*66,id='UVW'[i];
  jack(id,244,y,-32,id,false,1);jack('R'+(i+1),377,y,32,'R'+(i+1),false,-1);
  art+=windingEdge(51,y,174,y)+trace('M174 '+y+'H244M377 '+y+'H568');
  art+=dcRheostat('translate(445 '+y+') rotate(-90) scale(-.76 .9)','#274e56');
 }
 for(const x of [51,568])art+='<circle cx="'+x+'" cy="612" r="5" fill="#274e56"/>';
 function state(){
  return {posts,wires,powered,selected,colors:wires.map(wireColor),previewColor:wireColor,
   compactJacks:true,name:id=>freeMeasurementPlug(id)?'Volný konec':id,wrong:wrong(),
   guide:method==='guided'&&!powered?missing():null,
   routeCable:(p,q)=>p.x===q.x?'M'+p.x+' '+p.y+'V'+q.y:p.y===q.y?'M'+p.x+' '+p.y+'H'+q.x:null};
 }
 let sample,setting=0;
 function readings(point,load){
  sample=point;setting=load;
  setDcWipers(svg,load);
  const set=(id,value)=>svg.querySelector('#'+id).textContent=value;
  const fmt=(v,d)=>v.toFixed(d).replace('.',',');
  set('armVoltage',point&&!point.off?fmt(point.ua,1)+' V':'— V');
  set('armCurrent',point&&!point.off?fmt(point.i,3)+' A':'— A');
  set('tachVolts',point?fmt(point.tach,2)+' V':'— V');
  for(const [id,value,scale,unit] of [['fieldFace',point?.ib??0,1,'A'],['tachFace',point?.tach??0,DcEfficiency.tachRange(point?.tach??0),'V']]){
   svg.querySelector('#'+id).innerHTML=measurementPanel.dial('',{value,scale,unit,signed:true,faceOnly:true});
  }
 }
 function render(){
  svg.innerHTML=art+measurementBoardArt(state());readings(sample,setting);
  const bad=wires.indexOf(wrong());
  if(bad>=0){
   const path=svg.querySelector('[data-wire="'+bad+'"] path'),p=path.getPointAtLength(path.getTotalLength()/2);
   svg.insertAdjacentHTML('beforeend','<g pointer-events="none" transform="translate('+p.x+' '+p.y+')"><path d="M0 -20L20 16H-20Z" fill="#b6271e" stroke="white" stroke-width="3"/>'+text(0,10,'!','white',21)+'</g>');
  }
 }
 function edit(callback){
  if(powered)return;
  history.push(wires.map(edge=>edge.slice()));callback();selected=null;notify();
 }
 function pick(id){
  if(!id||powered)return;
  if(selected&&selected!==id){
   if(!wires.some(w=>w.includes(selected)&&w.includes(id)))edit(()=>wires.push([selected,id]));
  }else{selected=selected===id?null:id;render()}
 }
 svg.onclick=e=>{
  const wire=e.target.closest('[data-wire]');
  if(wire)edit(()=>wires.splice(+wire.dataset.wire,1));
  else pick(e.target.closest('[data-jack]')?.dataset.jack);
 };
 svg.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e.target.closest('[data-jack]')?.dataset.jack)}
 };
 bindMeasurementDrag(svg,state,(i,j,a,b)=>edit(()=>{if(i<0)wires.push([a,b]);else wires[i][j]=b}),render);
 return {
  render,pick,readings,links:()=>wires,valid:()=>!wrong()&&!missing(),canUndo:()=>history.length>0,
  status:()=>wrong()?'Oprav označený vodič.':missing()?'Propoj zdířky podle schématu.':'Zapni zdroj.',
  mode(value){method=value;if(method==='auto')this.fill();else notify()},
  power(value){powered=value;selected=null},
  polarity:()=>wiring().variant,
  canSwap:bit=>!powered&&wiring().variant.links.slice(bit?3:0,bit?5:2).every(edge=>wires.some(w=>dcWireIndex.key(w)===dcWireIndex.key(edge))),
  reverse(bit){if(this.canSwap(bit))edit(()=>{wires=wires.map(edge=>edge.map(id=>swap(id,bit)))})},
  fill(){edit(()=>wires=wiring().variant.links.map(edge=>edge.slice()))},
  clear(){edit(()=>wires=[])},
  next(){const err=wrong(),target=missing();if(err)edit(()=>wires.splice(wires.indexOf(err),1));else if(target)edit(()=>wires.push(target.slice()))},
  undo(){if(!powered&&history.length){wires=history.pop();selected=null;notify()}}
 };
}

// Obr. 1 – měření účinnosti přímou metodou. Buzení má samostatný zdroj.
function dcCircuit({arm,coil:field,meter}){
 const ink='#203e4a',ac='#22558a',dc='#a24920',green='#006957';
 let svg='<svg class="station-circuit" viewBox="0 0 1000 712" role="img" aria-label="Zapojení kotvy, buzení, generátoru a tachodynama" shape-rendering="geometricPrecision">';
 const path=(d,c=ink,w=4)=>svg+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
 const text=(x,y,t,c=ink,size=26)=>svg+=measurementCaption(x,y,t,c,size);
 const circle=(x,y,r,fill='white',stroke=ink)=>svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="3"/>';
 const arrow=(x,y,a,l,c)=>svg+='<path transform="translate('+x+' '+y+') rotate('+a+')" fill="'+c+'" d="M0 -2H'+(l-16)+'V-8L'+l+' 0L'+(l-16)+' 8V2H0Z"/>';
 const coil=(x,y,c)=>path('M'+x+' '+y+'v8'+'a10 10 0 0 1 0 20'.repeat(4)+'v8',c);
 // Hřídel a oddělené kartáče obou komutátorových strojů.
 path('M359 193H785M359 203H785',ink);
 path('M72 198V57H359V128M72 198V357H359V268',ac);
 path('M785 128V99H933V296H785V268',ac);
 for(const [x,name] of [[359,'M'],[572,'SG'],[785,'TD']]){
  // Obrys kotvy vymezí obloukovou styčnou plochu obou uhlíků.
  if(name!=='SG')svg+='<path transform="translate('+x+' 198)" fill="'+ink+'" d="M-15 -70h30v18h-30ZM-15 70h30v-18h-30Z"/>';
  circle(x,198,56,'#eef5f5');if(name==='SG'){text(x,193,name,ink,33);text(x,228,'3~',ink,28)}else text(x,210,name,ink,35);
 }
 circle(72,198,38);arrow(37,254,-58,132,ac);text(40,140,'+',ac,31);text(40,274,'−',ac,31);
 svg+='<g fill="'+ac+'" font-size="26" text-anchor="middle"><text data-ua="" x="187" y="40"></text></g>';
 text(319,107,arm>0?'A₁':'A₂',ac);text(322,325,arm>0?'A₂':'A₁',ac);text(128,188,'Uₐ',ac);text(128,226,'Iₐ',ac);
 text(853,76,'Tachodynamo',ac);circle(933,198,31);text(933,208,'V',ac,30);text(864,207,'Uₜ',ac);
 path('M385 125Q420 136 433 174',green,3);arrow(415,144,-45,128,green);text(533,54,'Mₛ',green,30);
 // Křížení s návratem kotvy je bez uzlu.
 path('M175 198V547H275V198','#f8fbfb',15);
 path('M175 547V149H275V163M275 259V547H175',dc);coil(275,163,dc);
 text(276,125,field>0?'F₁':'F₂',dc);text(305,288,field>0?'F₂':'F₁',dc);circle(175,445,31);text(175,455,'A',dc,30);
 text(103,454,'I<tspan dy="6" font-size="20">b</tspan>',dc,29);circle(225,547,36);text(204,556,meter>0?'+':'−',dc);text(245,556,meter>0?'−':'+',dc);
 arrow(192,598,-58,121,dc);
 svg+='<text data-ib="" x="225" y="635" fill="'+dc+'" text-anchor="middle" font-size="26"></text>';
 // Tři oddělené větve, společný uzel vinutí a uzel zátěže.
 path('M486 305H658M486 624H658',ac);
 for(const [j,x] of [486,572,658].entries()){
  path('M'+x+' 305v24m0 96V624',ac);coil(x,329,dc);
  circle(x,459,10,'white',ac);text(x+26,467,'UVW'[j],ac,23);
  svg+=dcRheostat('translate('+x+' 487)',ac);
 }
 for(const y of [305,624])circle(572,y,5.5,ac,ac);
 text(573,680,'Odporová zátěž',ac);
 return svg+'</svg>';
}
