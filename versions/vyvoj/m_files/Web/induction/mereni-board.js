/* Zapojovací deska: stejný postup jako měření transformátoru, vlastní seznam uzlů motoru. */
'use strict';
function mountMotorBoard(svg,notify){
 const label={};
 const history=[],books=new Map(),button=document.getElementById('auxiliaryStrip');
 let posts={},auxiliary=true;
 let mode='no',side='stator',method='guided',wires=[],selected=null,modeKey='',armed=false,renderedState='';
 const phases=['U','V','W'],rotor=['K','L','M'],colors=measurementWireColors;
 const terminals=[...phases,...rotor];
 const wiring=()=>{
  const left=side==='rotor'?rotor:phases,right=side==='rotor'?phases:rotor;
  if(mode==='ratio')return [['L1','A11'],['A12',left[0]],['L2',left[1]],['L3',left[2]],['V11',left[0]],['V12',left[1]],['V21',right[0]],['V22',right[1]]];
  return [['L1','A11'],['L2','A21'],['L3','A31'],['A12','W1I'],['A22','V'],['A32','W2I'],['W1O','U'],['W2O','W'],['W1+','U'],['W1−','V'],['W2+','W'],['W2−','V'],['V11','U'],['V12','V'],['V21','W'],['V22','V'],['K','L'],['L','M']];
 };
 const example=()=>auxiliary?measurementAuxiliaryWiring(wiring(),terminals,side==='stator'):wiring();
 const hasLoose=()=>wires.some(edge=>edge.some(freeMeasurementPlug));
 const name=id=>freeMeasurementPlug(id)?'Volný konec':label[id]??id;
 function connectivity(edges){
  const roots=new Map();
  function find(x){if(!roots.has(x))roots.set(x,x);const p=roots.get(x);if(p===x)return x;const root=find(p);roots.set(x,root);return root}
  for(const [a,b] of edges){const x=find(a),y=find(b);if(x!==y)roots.set(x,y);}
  return (a,b)=>a!==b&&find(a)===find(b);
 }
 function schematicLinks(){
  const {edges}=projectAuxiliaryWiring(wires),same=connectivity(edges),links=[],branches=new Set();
  for(const [a,b] of edges){
   const anchors=terminals.filter(id=>id===a||same(a,id));
   if(anchors.length!==1){links.push([a,b]);continue}
   // A phase is drawn as a common junction for every socket on the same electrical node.
   const [phase]=anchors;
   for(const socket of [a,b])if(socket!==phase&&!branches.has(socket)){
    branches.add(socket);links.push([socket,phase]);
   }
  }
  return links;
 }
 function invalid(){
  const valid=connectivity(wiring()),feeds=new Set();
  for(const edge of wires){
   if(edge.some(freeMeasurementPlug))return edge;
   const machines=edge.filter(id=>terminals.includes(id));
   if(auxiliary&&machines.length===1){
    if(!edge.some(auxiliaryTerminal)||feeds.has(machines[0]))return edge;
    feeds.add(machines[0]);
   }
   if(edge.every(auxiliaryTerminal))return edge;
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
  const machine=target.filter(id=>terminals.includes(id));
  if(machine.length!==1)return target;
  const terminal=machine[0],meter=target.find(id=>id!==terminal);
  const railFor=id=>auxiliaryRails.find(x=>actual(id,x));
  const used=new Set(wires.flat().filter(auxiliaryTerminal).map(common));
  const preferred=transformerRail(transformerTerminals[terminals.indexOf(terminal)],side==='stator');
  const rail=railFor(terminal)??railFor(meter)??(!used.has(preferred)?preferred:auxiliaryRails.find(x=>!used.has(x)));
  if(!rail)return target;
  const outlet=phases.includes(terminal)?'a':'c';
  if(!actual(terminal,rail))return [terminal,rail+outlet];
  return [meter,rail+(wires.flat().includes(rail+'b')?(outlet==='a'?'c':'a'):'b')];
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
 const boardState=()=>({wires,posts,colors,powered:armed,selected,terminals,
  guide:method==='guided'&&!armed?missing():null,wrong:invalid(),name});
 function paint(){
  posts={};
  const attached=wires.some(edge=>edge.some(auxiliaryTerminal));
  if(attached)auxiliary=true;
  button.disabled=armed||attached;
  button.title=attached?'Před skrytím odpoj vodiče z pomocné svorkovnice.':'Zobrazit nebo skrýt pomocnou svorkovnici.';
  button.setAttribute('aria-pressed',String(auxiliary));
  let art='';
  function unit(title,ids,x,y,w,names=ids){
   art+=plate(x,y-83,w,112,title);
   ids.forEach((id,j)=>pad(id,x+w*(j+.5)/ids.length,y,names[j],title));
  }
  unit('Zdroj 3~',['L1','L2','L3'],10,-100,160);
  for(let i=1;i<=3;i++)unit(['','A₁','A₂','A₃'][i],['A'+i+'1','A'+i+'2'],180+(i-1)*144,-100,138,['1','2']);
  for(let i=1;i<=2;i++){
   const suffix=i===1?'₁':'₂',keys=['I','O','+','−'];
   unit('W'+suffix,keys.map(a=>'W'+i+a),8+(i-1)*201,91,195,keys.map(a=>measurementWattLabels[a]));
   unit('U'+suffix,['V'+i+'1','V'+i+'2'],410+(i-1)*104,91,98,['1','2']);
  }
  for(const [x,which,names] of [[10,'Stator',phases],[318,'Vinutý rotor',rotor]]){
   art+=plate(x,300,292,230,'')+caption(x+146,520,which+' · Y',20);
   for(let i=0;i<3;i++){
    const xx=x+50+i*96;pad(names[i],xx,325,names[i],which);
    art+=measurementTrace('M'+xx+' 325V363')+windingEdge(xx,363,xx,491);
   }
   art+=measurementTrace('M'+(x+50)+' 491h192')+'<circle cx="'+(x+146)+'" cy="491" r="5" fill="#274e56"/>';
  }
  if(auxiliary)art+=measurementAuxiliaryArt(posts,214);
  svg.innerHTML=art+measurementBoardArt(boardState());
 }
 button.onclick=()=>{if(button.disabled)return;snapshot();auxiliary=!auxiliary;selected=null;save()};
 function set(next){
  const k=[next.mode,next.side,next.method].join(':');
  if(k!==modeKey){mode=next.mode;side=next.side;method=next.method;modeKey=k;selected=null;history.length=0;wires=books.get(k)?.map(e=>e.slice())||[];if(method==='auto')wires=example();}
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
 return {set,fill,undo,clear,next,hasLoose,schematicLinks,physical:()=>({links:wires,auxiliary}),ready:()=>!missing()&&!invalid(),status:()=>{
  if(hasLoose())return 'Zasuň volný banánek.';
  const w=invalid();if(w&&auxiliary&&w.some(id=>terminals.includes(id))&&!w.some(auxiliaryTerminal)&&w.filter(id=>terminals.includes(id)).length===1)return 'Použij pomocnou svorkovnici.';
  if(w)return 'Zkontroluj vodič '+w.map(name).join(' → ')+'.';
  if(selected)return 'Vyber druhou zdířku pro '+name(selected)+'.';
  const n=missing();if(!n)return 'Zapojení je připravené.';
  if(method==='guided')return 'Propoj '+n.map(name).join(' → ')+'.';
  return 'Zapoj desku podle schématu měření.';
 }};
}
