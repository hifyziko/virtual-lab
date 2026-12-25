/* Zapojovací deska: stejný postup jako měření transformátoru, vlastní seznam uzlů alternátoru. */
'use strict';
function mountGeneratorBoard(svg,notify){
 const label={};
 const history=[],books=new Map(),button=document.getElementById('auxiliaryStrip');
 let posts={},auxiliary=true;
 let mode='no',method='guided',wires=[],selected=null,modeKey='',armed=false,renderedState='';
 const phases=['U','V','W'],rotor=['F1','F2'],colors=measurementWireColors;
 const terminals=[...phases,...rotor];
 function wiring(){
  // Oba střídavé vstupy můstku jsou rovnocenné. První kabel určí druhý.
  const first=wires.find(edge=>edge.some(id=>/^AT[12]$/.test(id))&&edge.some(id=>/^AC[12]$/.test(id)));
  const crossed=first&&first[0].at(-1)!==first[1].at(-1);
  const links=mode==='slip'?[]:mode==='dual'?[['F1','Ab+'],['F2','Ab−']]:
   [['AT1',crossed?'AC2':'AC1'],['AT2',crossed?'AC1':'AC2'],['DC+','BF+'],['DC−','BF−'],['B+','Ab+'],['Ab−','F1'],['F2','B−']];
  phases.forEach((phase,i)=>{
   if(mode==='dual'&&i===2)return;
   const n=i+1;
   if(mode!=='short')links.push([phase,'U'+n]);
   if(mode==='no')return;
   const load=mode==='short'?'K'+n:'L'+n;
   const [start,end]=mode==='dual'||mode==='slip'?[load,phase]:[phase,load];
   links.push([start,'I'+n+'+'],['I'+n+'−',end]);
  });
  return links;
 }
 const rails=()=>auxiliaryRails.slice(0,mode==='dual'?2:3);
 const example=()=>auxiliary?measurementAuxiliaryWiring(wiring(),phases,true):wiring();
 const hasLoose=()=>wires.some(edge=>edge.some(freeMeasurementPlug));
 const name=id=>freeMeasurementPlug(id)?'Volný konec':label[id]??id;
 function connectivity(edges){
  const roots=new Map();
  function find(x){if(!roots.has(x))roots.set(x,x);const p=roots.get(x);if(p===x)return x;const root=find(p);roots.set(x,root);return root}
  for(const [a,b] of edges){const x=find(a),y=find(b);if(x!==y)roots.set(x,y);}
  return (a,b)=>a!==b&&find(a)===find(b);
 }
 function invalid(){
  const valid=connectivity(wiring()),feeds=new Set();
  for(const edge of wires){
   if(edge.some(freeMeasurementPlug))return edge;
   const machines=edge.filter(id=>phases.includes(id));
   if(auxiliary&&machines.length===1){
    if(!edge.some(auxiliaryTerminal)||feeds.has(machines[0]))return edge;
    feeds.add(machines[0]);
   }
   if(edge.every(auxiliaryTerminal)||edge.some(auxiliaryTerminal)&&edge.some(isFieldTerminal))return edge;
  }
  const {edges,origin}=projectAuxiliaryWiring(wires);
  const wrong=edges.find(([a,b])=>!valid(a,b));
  return origin.get(wrong)??wrong;
 }
 function missing(){
  const common=id=>auxiliaryTerminal(id)?id.slice(0,-1):id;
  const actual=connectivity(wires.map(edge=>edge.map(common)));
  const target=wiring().find(([a,b])=>!actual(a,b));
  if(!target||!auxiliary)return target;
  const machine=target.filter(id=>phases.includes(id));
  if(machine.length!==1)return target;
  const terminal=machine[0],meter=target.find(id=>id!==terminal);
  const railFor=id=>rails().find(x=>actual(id,x));
  const used=new Set(wires.flat().filter(auxiliaryTerminal).map(common));
  const preferred=rails()[phases.indexOf(terminal)];
  const rail=railFor(terminal)??railFor(meter)??(!used.has(preferred)?preferred:rails().find(x=>!used.has(x)));
  if(!rail)return target;
  const outlet='a';
  if(!actual(terminal,rail))return [terminal,rail+outlet];
  return [meter,rail+(wires.flat().includes(rail+'b')?'c':'b')];
 }
 function snapshot(){history.push({wires:wires.map(p=>p.slice()),auxiliary});if(history.length>100)history.shift()}
 function save(){books.set(modeKey,wires.map(p=>p.slice()));paint();notify()}
 function next(){if(armed||hasLoose())return;const err=invalid(),target=missing();if(!err&&!target)return;snapshot();if(err)wires=wires.filter(e=>e!==err);else wires.push(target);selected=null;save();}
 function fill(){if(armed)return;snapshot();wires=example();selected=null;save()}
 function clear(){if(armed)return;snapshot();wires=[];selected=null;save()}
 function undo(){if(armed||!history.length)return;({wires,auxiliary}=history.pop());selected=null;save()}
 function caption(x,y,value,size=18,fill='#193e4a'){return '<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'">'+value+'</text>'}
 function plate(x,y,w,h,t){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>'+caption(x+w/2,y+26,t,20)}
 function pad(id,x,y,short,desc){posts[id]={x,y,label:short};label[id]=desc+' '+short}
 const isFieldTerminal=id=>rotor.includes(id)||/^A[TC][12]$/.test(id)||/^(Ab|B|BF|DC)[+−]$/.test(id);
 // Číslo ani barva dráhy nesmí být odvozeny od pořadí ve wires.
 function cableLane(a,b){
  const pair=[a,b].sort().join(':');
  let lane=0;
  for(const c of pair)lane=(31*lane+c.charCodeAt(0))%12;
  return lane;
 }
 // Při odebrání sousedního banánku zůstane druhý na svém místě.
 let plugSlots=new Map();
 function placePlugs(){
  const next=new Map(),pending=[];
  for(const [a,b] of wires)for(const [id,other] of [[a,b],[b,a]]){
   if(freeMeasurementPlug(id))continue;
   if(!next.has(id))next.set(id,new Map());
   const previous=plugSlots.get(id)?.get(other);
   if(previous!=null)next.get(id).set(other,previous);
   else pending.push([id,other]);
  }
  for(const [id,other] of pending){
   const slots=next.get(id),used=[...slots.values()];
   const split=phases.includes(id)&&!auxiliary&&!['no','short'].includes(mode);
   let pos=split?(other.startsWith('U')?-.5:.5):0;
   while(used.some(x=>Math.abs(pos-x)<1))pos=pos>0?-pos:1-pos;
   slots.set(other,pos);
  }
  plugSlots=next;
 }
 function wireColor(edge){
  const ac=edge.find(id=>/^AT[12]$/.test(id))??edge.find(id=>/^AC[12]$/.test(id));
  if(ac)return ac.endsWith('1')?'#8a5025':'#2057a6';
  if(edge.some(isFieldTerminal)){
   if(edge.includes('F2')||edge.some(id=>/^(B|BF|DC)−$/.test(id)))return '#293949';
   if(edge.includes('F1')||edge.some(id=>/^(B|BF|DC)\+$/.test(id)))return '#bf3826';
   return edge.includes('Ab+')?'#bf3826':mode==='dual'?'#293949':'#bf3826';
  }
  const phase=edge.find(id=>phases.includes(id));
  if(phase)return colors[phases.indexOf(phase)];
  const channel=edge.find(id=>/^[IULK][123]/.test(id));
  if(channel)return colors[+channel[1]-1];
  return colors[cableLane(...edge)%colors.length];
 }
 const boardState=()=>({compactJacks:true,routeCable,cableLane,plugSlots,previewColor:wireColor,wires,posts,colors:wires.map(wireColor),powered:armed,selected,terminals,
  guide:method==='guided'&&!armed?missing():null,wrong:invalid(),name});
 // Přívody od zdroje a ke stroji vycházejí na opačných stranách panelu.
 // Horní banánky směřují vzhůru. Kabely buzení míjejí přístroj zprava.
 function routeCable(p,q,i){
  const [a,b]=p.y<q.y?[p,q]:[q,p];
  if(a.loose||b.loose)return;
  if(a.y===b.y&&a.y>=450)return 'M'+a.x+' '+a.y+'H'+b.x;
  if(a.x===b.x&&(a.x>364||b.y<0))return 'M'+a.x+' '+a.y+'V'+b.y;
  if(a.y>=-26)return;
  if(b.y<0){
   const y=a.y===b.y?-36:(a.y+b.y)/2;
   return 'M'+a.x+' '+a.y+'C'+a.x+' '+y+' '+b.x+' '+y+' '+b.x+' '+b.y;
  }
  if(b.y<160)return;
  const lane=(a.x<450?397:548)+(i%3)*10;
  return 'M'+a.x+' '+a.y+'C'+a.x+' -32 '+lane+' -44 '+lane+' 0V124Q'+lane+' 157 '+b.x+' '+b.y;
 }
 function analyzer(dual,slip,short){
  const voltage=!short,current=mode!=='no';
  const blue='#215e94',rust='#a7472b',muted='#859799';
  const panel=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  let art=panel(18,-26,346,175,10,'#2d454c')+panel(22,-22,338,167,7,'#dde6e5');
  function socket(id,x,y,top,active){
   const c=!active?muted:id[0]==='U'?blue:rust;
   art+=caption(x+(top?36:0),y+(top?6:-23),id,16,c);
   if(active){
    pad(id,x,y,id,'Analyzátor');posts[id].up=top;posts[id].label='';
   }else art+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="#c6d1d1" stroke="#adbfbe" stroke-width="3"/>';
  }
  const input=dual||slip?'−':'+',output=dual||slip?'+':'−';
  for(let i=0;i<3;i++){
   const n=i+1,used=!dual||i<2;
   socket('I'+n+output,58+110*i,-2,true,current&&used);
   socket('U'+n,54+110*i,122,false,voltage&&used);
   socket('I'+n+input,108+110*i,122,false,current&&used);
  }
  art+=panel(27,20,328,61,5,'#213941')+panel(32,25,216,51,3,'#092c32');
  art+=caption(301,45,'Analyzátor',16,'#f1f8f6')+caption(300,68,'3~',16,'#abd4d2');
  art+='<circle cx="335" cy="63" r="5" fill="'+(armed?'#77f1a9':'#748887')+'"/>';
  for(const [j,unit] of ['V','A','kW'].entries()){
   const x=68+72*j;
   art+=caption(x,42,unit,14,'#9cc7c3')+'<text id="rackValue'+j+'" x="'+x+'" y="66" font-family="Consolas,monospace" font-size="18" fill="#b9ffd7">—</text>';
  }
  return art;
 }
 // Svorky v osách F1 a F2. Ampérmetr je přímo v levé větvi buzení.
 function fieldInstruments(dual){
  const red='#a13020',black='#233b47';
  const w=dual?232:150,cx=378+w/2;
  let art='';
  function jack(id,x,y,mark,description,up=false){
   pad(id,x,y,mark,description);
   posts[id].label='';posts[id].up=up;
   art+=caption(x+(x===412?43:-43),y+7,mark,22,mark.includes('+')?red:black);
  }
  if(!dual){
   art+=plate(378,-183,232,99,'Výstup budiče');
   jack('B+',412,-115,'B+','Budič');
   jack('B−',558,-115,'B−','Budič');
  }
  art+=plate(378,-26,w,175,'');
  if(dual)art+=caption(cx,-2,'Ampérmetr rotoru',19);
  else art+=caption(494,6,'A',21);
  const y=dual?1:18,h=dual?98:80;
  // Nativní SVG uchová index i odečet v souřadnicích desky také ve WebKitu.
  art+='<svg id="fieldFace" x="383" y="'+y+'" width="'+(w-10)+'" height="'+(h-24)+'" viewBox="0 0 154 76" pointer-events="none"></svg>'+
   '<text id="fieldReading" x="'+cx+'" y="'+(y+h-6)+'" text-anchor="middle" fill="#873723" font-family="KaTeX_Main,serif" font-size="19" font-weight="400" pointer-events="none">'+
   '<tspan font-family="KaTeX_Math,serif" font-style="italic">I</tspan><tspan dy="4" font-size="14" font-style="'+(dual?'normal':'italic')+'">'+(dual?'rot':'b')+'</tspan>'+
   '<tspan dy="-4"> = </tspan><tspan id="fieldNumber"></tspan><tspan> A</tspan></text>';
  const name=dual?'Ampérmetr rotoru':'Ampérmetr buzení';
  jack('Ab+',412,dual?122:-2,'+',name,!dual);
  jack('Ab−',dual?558:412,122,'−',name);
  return art;
 }
 // Buzení budiče je samostatný obvod, oddělený od jeho výstupu B+ a B−.
 function exciterSupply(){
  let art=plate(10,446,136,84,'')+plate(196,446,228,84,'')+plate(474,446,136,84,'');
  art+=caption(57,494,'Autotrafo',17)+caption(310,494,'Usměrňovač',17)+caption(560,494,'Vinutí bud.',17);
  for(const [j,y] of [467,509].entries()){
   const sign=j?'−':'+',n=j+1;
   for(const [id,x,side,text,desc] of [
    ['AT'+n,120,1,'∼','Autotrafo'],['AC'+n,227,-1,'∼','Usměrňovač'],
    ['DC'+sign,393,1,sign,'Usměrňovač'],['BF'+sign,500,-1,sign,'Budicí vinutí budiče']
   ]){
    pad(id,x,y,text,desc);posts[id].label='';posts[id].plugSide=side;
    label[id]=desc+' '+text+(text==='∼'?' '+n:'');
    art+=caption(x-side*37,y+7,text,22,text==='∼'?'#215e94':j?'#233b47':'#a13020');
   }
  }
  return art;
 }
 function paint(){
  posts={};
  const attached=wires.some(edge=>edge.some(auxiliaryTerminal));
  if(attached)auxiliary=true;
  button.disabled=armed||attached;
  button.title=attached?'Před skrytím odpoj vodiče z pomocné svorkovnice.':'Zobrazit nebo skrýt pomocnou svorkovnici.';
  button.setAttribute('aria-pressed',String(auxiliary));
  let art='';
  function unit(title,ids,x,y,w,names=ids,description=title){
   art+=plate(x,y-83,w,112,title);
   ids.forEach((id,j)=>id&&pad(id,x+w*(j+.5)/ids.length,y,names[j],description));
  }
  const dual=mode==='dual',slip=mode==='slip',short=mode==='short';
  if(short){
   // Měděná spojka leží pod zdířkami, nad banánky přívodů z analyzátoru.
   art+=plate(18,-183,346,99,'Spojka nakrátko');
   art+='<g data-short-link=""><title>Společná spojka K1, K2 a K3 za analyzátorem</title>'+
    '<rect x="36" y="-129" width="264" height="28" rx="6" fill="#b96631" stroke="#743a1e" stroke-width="2"/>'+
    measurementTrace('M40 -125H296','#ffca90',3)+measurementTrace('M40 -105H296','#914320',3)+'</g>';
   for(let j=0;j<3;j++){
    const id='K'+(j+1);
    pad(id,58+110*j,-115,id,'Spojka nakrátko');
   }
  }else if(mode!=='no'){
   unit(slip||dual?'Autotrafo 3~':'Síť · spínač Q',dual?['L1','L2',null]:['L1','L2','L3'],10,-100,225);
   if(dual)art+=caption(197.5,-120,'L3',16,'#87421f')+'<g stroke="#97431c" stroke-width="3"><title>L3 odpojena</title><circle cx="197.5" cy="-100" r="11" fill="#e1e9e9"/><path d="M185 -87l25 -26"/></g>';
  }else art+=caption(116,-117,'Stator bez zátěže');
  if(!slip)art+=fieldInstruments(dual);
  else art+=caption(434,-120,'Budicí vinutí SG otevřeno');
  art+=analyzer(dual,slip,short);
  const field=!dual&&!slip,base=field?411:490,bottom=field?440:530;
  art+=plate(10,300,335,bottom-300,'')+caption(177,bottom-7,'Stator · Y',20);
  phases.forEach((id,i)=>{
   const x=65+i*112;
   pad(id,x,325,id,'Stator');
   // Závity začínají až pod prstencem zdířky.
   art+=measurementTrace('M'+x+' 325V342')+windingEdge(x,342,x,base,undefined,field?4:5);
  });
  art+=measurementTrace('M65 '+base+'H289')+'<circle cx="177" cy="'+base+'" r="5" fill="#274e56"/>';
  art+=plate(360,300,250,bottom-300,'')+caption(485,bottom-7,'Budicí vinutí SG',20);
  pad('F1',412,325,'F1','Rotor');pad('F2',558,325,'F2','Rotor');
  const coil=field?393:458;
  art+=measurementTrace('M412 325V'+coil+'M558 325V'+coil)+windingEdge(412,coil,558,coil);
  if(field)art+=exciterSupply();
  if(auxiliary)art+=measurementAuxiliaryArt(posts,214,rails());
  placePlugs();
  const state=boardState();
  svg.innerHTML=art+measurementBoardArt(state);
  if(state.wrong)markWrongWire(state);
 }
 function markWrongWire(state){
  const index=wires.indexOf(state.wrong);
  const wire=svg.querySelector('[data-wire="'+index+'"]');
  const path=wire?.querySelector('path');
  if(!path)return;
  // Polohu na skutečné dráze kabelu vybíráme mimo zdířky i banánky.
  const length=path.getTotalLength(),obstacles=Object.values(posts);
  for(let i=0;i<wires.length;i++)for(let end=0;end<2;end++)obstacles.push(measurementPlugPosition(state,i,end));
  let best=-Infinity,at;
  for(const t of [.5,.4,.6,.3,.7,.2,.8]){
   const p=path.getPointAtLength(length*t);
   const free=Math.min(48,p.x,620-p.x,p.y+190,538-p.y,...obstacles.map(o=>Math.hypot(p.x-o.x,p.y-o.y)));
   const score=free-10*Math.abs(t-.5);
   if(score>best){best=score;at=p}
  }
  const scale=Math.max(.65,Math.min(1,(best-15)/25));
  const x=Math.max(24,Math.min(596,at.x)),y=Math.max(-165,Math.min(516,at.y));
  svg.insertAdjacentHTML('beforeend','<g data-wiring-alert="'+index+'" role="img" aria-label="Chybný spoj" pointer-events="none" transform="translate('+x+' '+y+') scale('+scale+')">'+
   '<path d="M0 -23 L23 17 H-23 Z" fill="#b6271e" stroke="white" stroke-width="4" stroke-linejoin="round"/>'+
   '<path d="M0 -9V3" stroke="white" stroke-width="4.5" stroke-linecap="round"/><circle cy="10" r="2.6" fill="white"/></g>');
 }
 button.onclick=()=>{if(button.disabled)return;snapshot();auxiliary=!auxiliary;selected=null;save()};
 function set(next){
  const k=[next.mode,next.side,next.method].join(':');
  if(k!==modeKey){
   mode=next.mode;method=next.method;modeKey=k;plugSlots.clear();selected=null;history.length=0;
   wires=books.get(k)?.map(e=>e.slice())||[];
   if(method==='auto')wires=example();
  }
  armed=next.powered;
  const key=k+':'+armed;
  if(renderedState!==key){renderedState=key;paint()}
 }
 bindMeasurementDrag(svg,boardState,(i,end,from,id)=>{
  snapshot();
  if(i>=0)wires[i][end]=id;
  else wires.push([from,id]);
  selected=null;save();
 },()=>{selected=null;paint();notify()});
 function activate(el){
  if(!el||armed)return;
  const id=el.dataset.jack;
  if(!id){snapshot();wires.splice(+el.dataset.wire,1);selected=null;save();return}
  if(selected&&selected!==id){
   if(!wires.some(edge=>edge.includes(id)&&edge.includes(selected))){snapshot();wires.push([selected,id]);}
   selected=null;save();
  }else{selected=selected===id?null:id;paint();notify()}
  svg.querySelector('[data-jack="'+id+'"]')?.focus({preventScroll:true});
 }
 svg.onclick=e=>activate(e.target.closest('[data-jack],[data-wire]'));
 svg.onkeydown=e=>{
  const jack=e.target.closest('[data-jack]');
  if(jack&&(e.key==='Enter'||e.key===' ')){e.preventDefault();activate(jack)}
 };
 return {reset(){books.clear();modeKey=renderedState=""},set,fill,undo,clear,next,hasLoose,physical:()=>({links:wires,auxiliary}),ready:()=>!missing()&&!invalid(),hasError:()=>!!invalid(),status:()=>{
  if(hasLoose())return 'Zasuň volný banánek.';
  const w=invalid();if(w&&auxiliary&&w.some(id=>phases.includes(id))&&!w.some(auxiliaryTerminal)&&w.filter(id=>phases.includes(id)).length===1)return 'Použij pomocnou svorkovnici.';
  if(w)return 'Chybný spoj · '+w.map(name).join(' → ');
  if(selected)return 'Vyber druhou zdířku pro '+name(selected)+'.';
  const n=missing();if(!n)return 'Zapojení je připravené.';
  if(method==='guided')return 'Propoj '+n.map(name).join(' → ')+'.';
  return 'Zapoj desku podle schématu měření.';
 }};
}

// Stálá geometrie soustrojí. Tři proudové cesty procházejí analyzátorem
// ještě před zkratovací lištou nebo fázovací soupravou.
function stationCircuit(mode,mixed,auxiliary){
 const grid=mode==='sync'||mode==='load',closed=mode==='load';
 const dual=mode==='dual',slip=mode==='slip',short=mode==='short',field=!dual&&!slip;
 const ink='#203e4a',ac='#22558a',dc='#a24920',green='#006957';
 let svg='<svg class="station-circuit" viewBox="0 0 1000 640" role="img" aria-label="Zapojení soustrojí a analyzátoru" shape-rendering="geometricPrecision">';
 const path=(d,c=ink,w=4)=>svg+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
 const text=(x,y,t,c=ink,size=26,role='')=>{
  const label=measurementCaption(x,y,t,c,size);
  svg+=role?label.replace('<text ','<text data-terminal="'+role+'" '):label;
 };
 const circle=(x,y,r,fill='white',stroke=ink)=>svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="3"/>';
 // Uzly kreslit nad všemi vodiči, včetně odboček žárovek. Zachovat stav větve.
 const junctions=[];
 let inactive=false;
 const dot=(x,y,c=ac)=>junctions.push('<circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+c+'"'+(inactive?' class="inactive"':'')+'/>');
 const begin=(on,name)=>{inactive=!on;svg+='<g data-branch="'+name+'"'+(on?'':' class="inactive"')+'>'};
 const end=()=>{inactive=false;svg+='</g>'};
 const box=(x,y,w,h,fill='#f5faf9')=>svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+fill+'" stroke="'+ink+'" stroke-width="3"/>';
 function meter(x,y,t,c=ac){circle(x,y,20);text(x,y+9,t,c)}
 const sine=(x,y)=>path('M'+x+' '+y+'q8 -16 16 0t16 0',ac,3.5);
 const lines=[120,200,280];
 // Síť a mechanické spojení.
 path('M32 44H964',ac,5);text(180,31,'Síť 3~ · 400 V · 50 Hz',ac);
 begin(!dual,'drive');
 dot(100,44);path('M100 44V390',ac);
 box(44,144,112,112);path('M48 252L152 148');
 sine(60,178);sine(108,218);sine(108,236);
 text(164,112,'Měnič',green);
 path('M84 292l32 -16M84 306l32 -16M84 320l32 -16',ac,3);
 text(150,310,'3~',ac);
 path('M156 200H192');meter(192,200,'n');
 path('M156 386H264M156 394H264','#627e85',5);
 text(210,369,'M, n');
 end();
 begin(field,'exciter-shaft');
 path('M376 386H484M376 394H484','#627e85',5);
 end();
 // Vývody statoru, tři rovnoběžné dráhy, společný měřicí blok.
 const channels=dual?2:3;
 lines.forEach((y,i)=>{
  const x=280+i*40,labelX=x-20;
  begin(i<channels,'stator-'+i);
  path('M'+x+' 390V'+y+'H408',ac);
  text(labelX,329,'UVW'[i],ac,22,'phase');
  if(auxiliary&&i<channels){
   circle(x,297,6,'white',ac);
   text(labelX+3,274,'X'+(i+1),green,18,'strip');
  }
  end();
 });
 // Čelní panel analyzátoru. Svorky patří na hranici přístroje.
 const voltageOnly=mode==='no';
 text(480,76,'Analyzátor',green,24);
 box(408,88,144,224,'#dbe7e7');
 box(420,139,120,42,'#0b3039');
 const displayUnit=voltageOnly||mode==='sync'?'V':'A';
 svg+='<text x="480" y="169" fill="#b9ffd7" text-anchor="middle" font-family="Consolas,monospace" font-size="26" font-weight="bold"><tspan data-analyzer-value="'+displayUnit+'">—</tspan> '+displayUnit+'</text>';
 for(const x of [432,464,496,528]){
  svg+='<rect x="'+(x-12)+'" y="229" width="24" height="22" rx="5" fill="'+(x===528?green:ink)+'"/>';
 }
 path('M427 237h10m-10 6h10M467 235l-6 5 6 5M493 235l6 5-6 5M522 240l4 4 8-9','white',2.4);
 const symbols=voltageOnly?['U₁','U₂','U₃']:['I₁','I₂','I₃'];
 lines.forEach((y,i)=>{
  begin(i<channels,'channel-'+i);
  if(voltageOnly)text(441,y+8,symbols[i],ink,24);
  else{
   path('M408 '+y+'H552',ac,3);
   circle(480,y,15,'white',ac);
   text(480,y+7,symbols[i],ink,20);
  }
  end();
 });
 // Odpojené obvody zůstávají na stejných místech.
 if(field){
 begin(grid,'sync');
 // GS a K13 jsou zobrazeny po jednotlivých pólech. Síť končí na L1, L2, L3.
 text(639,82,'GS',ink,22,'aux');text(719,82,'Žárovky',ink,21);
 text(864,82,'K13',ink,22,'aux');text(930,82,'Síť',ac,22,'aux');
 for(const x of [586,815])path('M'+x+' 120V280',ac);
 for(const x of [639,719,864]){
  svg+='<path d="M'+x+' 120V280" stroke="#71878e" stroke-dasharray="7 7" stroke-width="2.5"/>';
 }
 lines.forEach((y,i)=>{
  path('M'+(grid?552:568)+' '+y+'H622M656 '+y+'H700M738 '+y+'H847M881 '+y+'H904',ac);
  path('M622 '+y+'h34M700 '+y+'l38 '+(closed?0:-20)+'M847 '+y+'h34');
  for(const x of [622,656,700,738,847,881])circle(x,y,4);
  circle(904,y,4,'white',ac);text(932,y+7,['L₁','L₂','L₃'][i],ac,22,'aux');
  for(const x of [586,675,815])dot(x,y);
  const target=mixed&&i?lines[3-i]:y;
  const right=mixed&&i===1?783:771;
  path('M675 '+y+'v39H'+right+'V'+target,'#946423',3.5);
  dot(right,target);
 });
 // Překřížení druhé a třetí větve bez elektrického spoje.
 if(mixed){
  for(const y of [239,280]){
   path('M771 '+(y-7)+'v14','#f8fbfb',9);
   path('M771 '+(y-9)+'v18','#946423',3.5);
  }
 }
 for(const y of lines)for(const x of [700,738]){
  circle(x,y+39,14,'#fff2bf');
  path('M'+(x-10)+' '+(y+29)+'l20 20m0 -20l-20 20',ink,2.7);
 }
 for(const x of [586,815]){
  meter(x,160,'V');meter(x,240,'f');
 }
 end();
 }
 // Při zkoušce nakrátko jsou spojené výhradně výstupy analyzátoru.
 if(short){
  path('M584 120V280',ink,7);
  lines.forEach((y,i)=>{
   path('M552 '+y+'H584',ac);dot(584,y,ink);
   text(620,y-10,['K₁','K₂','K₃'][i],ink,22,'aux');
  });
 }else if(slip||dual){
  begin(true,'supply');
  dot(850,44);path('M850 44V96',ac);
  path('M838 64l24 -10M838 75l24 -10M838 86l24 -10',ac,3);
  box(742,96,194,208,'#eef7fc');
  text(759,82,'Autotrafo 3~',green,23);
  path('M850 96V140'+('a10 10 0 0 1 0 20').repeat(6)+'V280H936',ac);
  circle(936,280,6,'white',ac);text(912,268,'N',ac,22,'aux');
  svg+='<path data-contact="" d="M804 200h24" fill="none" stroke="'+ac+'" stroke-width="4"/><g data-tap=""><path d="M826 198H834V192L848 200L834 208V202H826Z" fill="'+ac+'"/></g>';
  path('M742 200H804',ac);
  svg+='<text x="795" y="288" text-anchor="middle" fill="'+green+'" font-size="23" font-family="Arial" data-percent=""></text><rect data-autotrafo="" x="760" y="130" width="124" height="134" rx="8" fill="transparent"><title>Tažením nebo kolečkem nastav napětí statoru</title></rect>';
  lines.forEach((y,i)=>{
   text(709,y-12,'L'+(i+1),ac,22,'aux');
   if(dual&&i===2){
    path('M552 280H600','#899ba5');
    path('M742 280H674L615 245',ac);
    for(const x of [600,674])circle(x,280,6,'white',ac);
    text(636,323,'L3 odpojena',dc,22,'aux');
   }else path('M552 '+y+'H742',ac);
   circle(742,y,4,'white',ac);
  });
  end();
 }
 // Kroužky až nad přívody, aby vodič nekřížil vnitřek svorky.
 lines.forEach((y,i)=>{
  begin(i<channels,'analyzer-terminals-'+i);
  circle(408,y,6,'white',ac);
  if(!voltageOnly)circle(552,y,6,'white',ac);
  end();
 });
 // Stroje se stejnou roztečí os a dvojicí souosých spojek.
 for(const [x,name,on] of [[100,'AM',!dual],[320,'SG',true],[540,'B',field]]){
  begin(on,name);circle(x,390,56,'#eef5f4');text(x,402,name,ink,35);end();
 }
 begin(!dual,'motor-label');text(100,488,'Siemens',ink,24);text(100,520,'11 kW',ink,24);end();
 // Budicí obvod SG. F1, F2 jsou při skluzové zkoušce volné.
 // Jediný tah mezi svorkami. Pět závitů a na obou koncích 15 jednotek přímého vývodu.
 path('M360 480H320v15'+'a10 7 0 0 1 0 14'.repeat(5)+'v15H360',dc);
 text(250,524,'Budicí',dc,23);text(250,552,'vinutí SG',dc,23);
 begin(!slip,'field-current');
 path('M360 480H516M360 580H'+(dual?516:564),dc);
 meter(440,480,'A',dc);text(440,525,dual?'I<tspan dy="6" font-size="17">rot</tspan>':'I<tspan dy="6" font-size="18">b</tspan>',dc);
 if(dual)path('M516 480V580',dc);
 end();
 for(const [y,t,baseline] of [[480,'F1',466],[580,'F2',610]]){
  circle(360,y,5,'white',dc);text(360,baseline,t,dc,22,'field');
 }
 begin(field,'exciter');
 path('M516 440V480M564 440V580',dc);
 text(493,461,'+',dc);text(588,461,'−',dc);
 // Samostatné vinutí rotačního budiče, usměrňovač a regulovatelný odběr.
 path('M644 556H616V390H636'+'a10 10 0 0 1 20 0'.repeat(5)+'H768V462H630V496H644',dc);
 text(692,425,'Budicí',dc,23);text(692,451,'vinutí bud.',dc,23);
 box(644,476,100,100);path('M648 572L740 480');
 path('M658 497H688M658 508H688',dc,3.5);sine(698,546);
 text(692,616,'Usměrňovač',green,23);
 box(800,476,100,100);
 path('M744 556H900M744 496H816M840 484H876V496H900',ac);
 path('M840 484V488'+('a8 8 0 0 1 0 16').repeat(4)+'V556',ac);
 dot(840,556);
 path('M964 44V400M944 440V496H900M976 440V556H900',ac);
 box(928,400,64,40,'white');sine(944,420);
 text(894,430,'1~',ac);
 text(850,616,'Autotrafo',green,23);
 if(field)svg+='<text x="850" y="458" text-anchor="middle" fill="'+green+'" font-size="24" font-family="Arial" data-percent=""></text>';
 svg+='<path data-contact="" d="M816 496V556" fill="none" stroke="'+ac+'" stroke-width="4"/><g data-tap=""><path d="M814 494H822V488L838 496L822 504V498H814Z" fill="'+ac+'"/></g>';
 if(field)svg+='<rect data-autotrafo="" x="794" y="470" width="112" height="112" rx="8" fill="transparent"><title>Táhni odbočku nebo otáčej kolečkem myši</title></rect>';
 end();
 return svg+'<g data-junctions="">'+junctions.join('')+'</g></svg>';
}
