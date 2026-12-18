'use strict';
const dynamoKey=edge=>edge.slice().sort().join('|');
function dynamoLinks(k){
 const common=[['A1','I+'],['I-','K1'],['K2','Z+'],['V+','I+'],['V-','Z-']];
 const field=k<3?[['B+','R1'],['R2','F1'],['B-','F2']]:[['A1','R1'],['R2','F1'],['F2','A2']];
 const series=k%3===0?[['Z-','A2']]:k%3===1?[['Z-','D1'],['D2','A2']]:[['Z-','D2'],['D1','A2']];
 return [...field,...common,...series];
}
function dynamoColor(edge){
 if(edge.some(id=>id.startsWith('V')))return '#2457ad';
 if(edge.some(id=>/^[FBR]/.test(id)))return '#007964';
 return edge.some(id=>/^(Z-|A2|D[12])$/.test(id))?'#3c4755':'#bd431e';
}
// Od R1 po jezdec je zařazená část odporu, zbytek vinutí je volný.
function setDynamoRb(root,rb){
 const part=root.querySelector('[data-rb]');
 const body=part.querySelector('rect');
 let active=part.querySelector('[data-active-rb]');
 if(!active){
  active=body.cloneNode(false);
  active.setAttribute('data-active-rb','');
  active.setAttribute('fill','#69c7b1');
  active.setAttribute('stroke','none');
  active.setAttribute('x','-11');active.setAttribute('width','22');
  body.after(active);
 }
 active.setAttribute('height',80*rb/100);
 // Souřadnice jezdce odpovídá celé délce značky odporu (12 až 92).
 const y=12+80*rb/100;
 part.querySelector('[data-wiper]').setAttribute('d','M0 108H36V'+(y+2)+'H26V'+(y+7)+'L13 '+y+'L26 '+(y-7)+'V'+(y-2)+'H40V112H0Z');
}
function mountDynamoBoard(svg,notify,toggleKnife){
 const posts={},ink='#254650',text=measurementCaption,trace=measurementTrace;
 let mode=0,method='guided',powered=false,selected=null,wires=[],history=[],sample=null;
 const required=()=>dynamoLinks(mode);
 const same=(a,b)=>dynamoKey(a)===dynamoKey(b);
 const wrong=()=>wires.find((w,i)=>!required().some(e=>same(w,e))||wires.slice(0,i).some(e=>same(w,e)));
 const missing=()=>required().find(e=>!wires.some(w=>same(e,w)));
 // Vodiče k zátěži vedeme v mezerách mezi dvojicemi svorek.
 function routeCable(p,q,index){
  if(p.loose||q.loose)return;
  const [a,b]=p.y<q.y?[p,q]:[q,p];
  // Vývody zdroje obcházejí zdířky reostatu po vnější straně.
  if(a.y===116&&b.y>=200){
   const lane=a.x<106?16:196;
   return 'M'+a.x+' 116C'+a.x+' 132 '+lane+' 117 '+lane+' 145V'+(b.y-30)+
    'C'+lane+' '+b.y+' '+b.x+' '+(b.y-32)+' '+b.x+' '+b.y;
  }
  if(a.y===200&&b.y===200){
   return 'M'+a.x+' 200C'+a.x+' 245 '+b.x+' 245 '+b.x+' 200';
  }
  if(b.y!==568)return;
  if(a.y===568)return 'M'+a.x+' 568C'+a.x+' 517 '+b.x+' 517 '+b.x+' 568';
  const edge=wires[index];
  const lane=edge.includes('V-')?613:edge.includes('K1')?207.5:410.5;
  const top=a.y===302?247:282;
  return 'M'+a.x+' '+a.y+' C'+a.x+' '+top+' '+lane+' '+top+' '+lane+' 331 V466 C'+lane+' 529 '+b.x+' 509 '+b.x+' 568';
 }
 const state=()=>({posts,wires,powered:false,selected,colors:wires.map(dynamoColor),previewColor:dynamoColor,
  routeCable,compactJacks:true,name:id=>freeMeasurementPlug(id)?'Volný konec':id,
  guide:method==='guided'&&!powered?missing():null});
 function render(){
  for(const key of Object.keys(posts))delete posts[key];
  let art='';
  for(const [x,id,title] of [[10,mode<3?'B':'R',mode<3?'Zdroj a reostat':'Budicí reostat'],[213,'I','Ampérmetr'],[416,'V','Voltmetr']]){
   const mid=x+96;
   art+='<rect x="'+x+'" y="12" width="192" height="186" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>'+text(mid,44,title,ink,20);
   if(id==='B'||id==='R'){
    if(mode<3){
     posts['B+']={x:46,y:82,label:''};posts['B-']={x:166,y:82,label:''};
     art+=text(46,65,'+',ink,17)+text(166,65,'−',ink,17)+
      '<rect x="68" y="65" width="76" height="32" rx="4" fill="#15373d"/><text id="fieldValue" x="106" y="88" fill="#c6ffdc" text-anchor="middle" font-size="17"></text>'+
      trace('M46 166V140H76M150 140H166V166')+'<g data-rb>'+dcRheostat('translate(67 140) rotate(-90) scale(.8 .75)',ink)+'</g>';
    }
    else art+=trace('M46 166V104H76M150 104H166V166')+'<g data-rb>'+dcRheostat('translate(67 104) rotate(-90) scale(.8 .75)',ink)+'</g>'+
     '<text id="rbValue" x="106" y="146" text-anchor="middle" fill="#007462" font-size="18"></text>';
   }else art+='<svg id="'+id+'Face" x="'+(mid-77)+'" y="58" width="154" height="76" viewBox="0 0 154 76"></svg>';
   for(const s of [-1,1]){
    const a=mid+s*60;
    const key=id==='R'||id==='B'?(s<0?'R1':'R2'):id+(s<0?'+':'-');
    posts[key]={x:a,y:166,label:''};
    art+=text(a-s*30,173,(id==='R'||id==='B')?key:s<0?'+':'−',(id==='I'||id==='V')&&s<0?'#bd431e':ink,19);
   }
  }
  for(const [x,id,title] of [[10,'F','Hlavní buzení'],[213,'A','Kotva dynama'],[416,'D','Sériové buzení']]){
   const mid=x+96;
   art+='<rect x="'+x+'" y="308" width="192" height="177" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>';
   for(const s of [-1,1]){
    const a=mid+s*60,key=id+(s<0?'1':'2');posts[key]={x:a,y:336,label:''};
    art+=text(a-s*32,342,key,ink,19)+trace('M'+a+' 336V403h'+(-s*19));
   }
   if(id==='A')art+=armatureSymbol(mid,403,.49);
   else art+=windingEdge(mid-41,403,mid+41,403,'#ab5325',id==='D'?4:6);
   art+=text(mid,465,title,ink,19);
  }
  posts.K1={x:46,y:602,label:''};posts.K2={x:166,y:602,label:''};
  art+='<rect x="10" y="575" width="192" height="136" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>'+
   text(78,609,'K1',ink,18)+text(134,609,'K2',ink,18)+
   `<g data-knife role="button" aria-label="Vypínač K" tabindex="0" style="cursor:pointer">
    <rect x="20" y="618" width="170" height="86" fill="transparent"/>
    <rect x="33" y="676" width="143" height="11" rx="5" fill="#22282f"/>
    <path d="M58 677v-15h8v15m35 0v-15h10v15m31 0v-15h8v15" fill="#d2b077" stroke="#705632" stroke-width="2"/>
    <g data-lever><path d="M106 666h51" stroke="#707d86" stroke-width="7"/><path d="M153 666h14" stroke="#171e24" stroke-linecap="round" stroke-width="12"/></g>
    <circle cx="106" cy="666" r="4" fill="silver" stroke="#37454c"/>
    <path data-spark d="M146 662l-6 -9 3 -3 -7 -5 -1 -5" stroke="#ff9c14" fill="none" stroke-width="4" opacity="0"/>
   </g>`+text(106,705,'Vypínač K',ink,17);
  art+='<rect x="213" y="575" width="397" height="136" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>';
  posts['Z+']={x:248,y:602,label:''};posts['Z-']={x:572,y:602,label:''};
  art+=text(410,609,'Odporová zátěž',ink,19)+text(280,609,'Z+',ink,18)+text(538,609,'Z−',ink,18)+
   trace('M248 602V666H373M481 666H572V602')+dcRheostat('translate(358 666) rotate(-90) scale(1 1.12)',ink)+
   '<text id="loadValue" x="410" y="701" text-anchor="middle" fill="#007462" font-size="18"></text>';
  svg.innerHTML=art+measurementBoardArt(state());readings(sample);
 }
 function readings(p){
  sample=p;
  for(const [id,value,scale,unit] of [['IFace',p?.ammeter||0,10,'A'],['VFace',p?.voltmeter||0,120,'V']]){
   svg.querySelector('#'+id).innerHTML=measurementPanel.dial('',{value,scale,unit,signed:true,faceOnly:true});
  }
  const b=svg.querySelector('#fieldValue');if(b)b.textContent=(p?.field??0)+' %';
  svg.querySelector('#loadValue').textContent=p?.load?p.r.toFixed(2).replace('.',',')+' Ω':'Rozpojeno';
  svg.querySelector('[data-lever]').setAttribute('transform',p?.closed?'':'rotate(-42 106 666)');
  svg.querySelector('[data-knife]').setAttribute('aria-pressed',String(!!p?.closed));
  setDcWipers(svg,p?.setting??0);
  {
   const rb=p?.rb??5;
   const label=svg.querySelector('#rbValue');if(label)label.textContent=String(rb).replace('.',',')+' %';
   setDynamoRb(svg,rb);
  }
 }
 function configure(k){
  const previous=mode;
  mode=k;history=[];selected=null;
  const absent=k<3?[]:['B+','B-'];
  if(method==='auto')wires=required();
  else if(previous%3!==k%3&&method==='guided'){
   wires=wires.filter(edge=>required().some(target=>same(edge,target)));
  }else wires=wires.filter(edge=>!edge.some(id=>absent.includes(id)));
 }
 function edit(callback){
  history.push(wires.map(edge=>edge.slice()));callback();selected=null;notify();
 }
 function pick(id){
  if(!id)return;
  if(selected&&selected!==id){
   if(!wires.some(w=>w.includes(selected)&&w.includes(id)))edit(()=>wires.push([selected,id]));
  }else{selected=selected===id?null:id;notify()}
 }
 svg.onclick=e=>{
  if(e.target.closest('[data-knife]'))return toggleKnife();
  const wire=e.target.closest('[data-wire]');
  if(wire)edit(()=>wires.splice(+wire.dataset.wire,1));
  else pick(e.target.closest('[data-jack]')?.dataset.jack);
 };
 svg.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.target.closest('[data-knife]'))return toggleKnife();pick(e.target.closest('[data-jack]')?.dataset.jack)}
 };
 bindMeasurementDrag(svg,state,(i,j,a,b)=>edit(()=>{if(i<0)wires.push([a,b]);else wires[i][j]=b}),render);
 return {render,readings,pick,configure,
  spark(q){svg.querySelector('[data-spark]').animate?.([{opacity:1},{opacity:.6},{opacity:1},{opacity:0}],160+240*q)},
  links:()=>wires,canUndo:()=>history.length>0,valid:()=>!wrong()&&!missing(),
  selection:()=>selected,
  swap(prefix){
   const a=prefix+'1',b=prefix+'2';
   edit(()=>wires=wires.map(edge=>edge.map(id=>id===a?b:id===b?a:id)));
  },
  remove(i){edit(()=>wires.splice(i,1))},
  status:()=>method==='guided'&&missing()?'Propoj '+missing().join(' a ')+'.':'',
  power(on){if(on!==powered)selected=null;powered=on},
  mode(v){method=v;if(v==='auto')this.fill();else notify()},
  fill(){edit(()=>wires=required())},clear(){edit(()=>wires=[])},
  next(){const err=wrong(),target=missing();if(err)edit(()=>wires.splice(wires.indexOf(err),1));else if(target)edit(()=>wires.push(target))},
  undo(){if(history.length){wires=history.pop();selected=null;notify()}}
 };
}
function armatureSymbol(x,y,size){
 return `<g transform="translate(${x} ${y}) scale(${size})" fill="white" stroke="#264953" stroke-width="4">
 <circle r="65"/><path d="M-83 0H-74M74 0H83"/>
 <path fill="#435860" d="M-75 -14H-64Q-61 0-64 14H-75ZM75 -14H64Q61 0 64 14H75Z"/>
 </g>`+measurementCaption(x,y+15*size,'D','#254650',44*size);
}
// Jeden seznam vodičů pro desku, 3D i obě velikosti schématu.
function dynamoCircuit(k,wires,method,selected,direction){
 const text=measurementCaption,ink='#2b515b',green='#087e68',cu='#ac501f';
 const line=d=>measurementTrace(d,ink,4);
 const circle=(x,y,r,s)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white" stroke="'+ink+'" stroke-width="4"/>'+text(x,y+12,s,ink,37);
 const shunt=k>=3;
 const series=k%3!==0||wires.some(edge=>edge.some(id=>id==='D1'||id==='D2'));
 const reversed=k%3===2;
 const leftD=reversed?'D1':'D2',rightD=reversed?'D2':'D1';
 const ports={A1:[395,105],A2:[395,580],'I+':[624,105],'I-':[754,105],K1:[831,105],K2:[933,105],
  'V+':[560,244],'V-':[560,426],'Z+':[933,238],'Z-':[933,493],
  F1:[219,401],F2:[219,580]};
 if(series){
  ports[leftD]=[474,580];
  ports[rightD]=[627,580];
 }
 Object.assign(ports,shunt?{R1:[219,105],R2:[219,253]}:{'B+':[58,409],'B-':[58,580],R1:[119,409],R2:[234,409],F1:[295,409],F2:[295,580]});
 let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 705" role="group" aria-label="Zapojení dynama">';
 art+=text(98,43,direction>0?'L1 L2 L3':'L1 L3 L2',ink,26)+line('M98 53V81M98 139V245M154 296H329M154 305H329')+
  '<rect x="10" y="81" width="176" height="58" rx="8" fill="white" stroke="'+ink+'" stroke-width="3"/>'+text(98,119,'Softstartér',ink,26)+circle(98,301,56,'AM');
 art+=line('M395 105V224M395 378V580')+circle(395,301,68,'D')+
  '<path d="M383 223h24v10h-24ZM383 369h24v10h-24Z" fill="'+ink+'"/>';
 art+=line('M624 105H643M735 105H754M560 244V289M560 381V426')+circle(689,105,46,'A')+circle(560,335,46,'V');
 art+='<g data-contact-toggle="" style="cursor:pointer"><rect x="815" y="22" width="133" height="114" fill="transparent"/>'+
  text(883,41,'K',ink,28)+'<path data-contact="" stroke="'+ink+'" stroke-width="6" fill="none"/></g>';
 art+=line('M933 238V292M933 464V493')+dcRheostat('translate(933 270) scale(1.25 1.78)',ink);
 const fx=shunt?219:295;
 art+=line('M'+fx+' '+ports.F1[1]+'V432M'+fx+' 535V580')+windingEdge(fx,432,fx,535,cu,7);
 if(shunt)art+='<g data-rb>'+line('M219 105V137M219 241V253')+dcRheostat('translate(219 123) scale(1 1.09)',ink)+'</g>';
 else art+='<g data-rb>'+line('M119 409H137M225 409H234')+dcRheostat('translate(126 409) rotate(-90) scale(-.84 .9)',ink)+'</g>'+
  line('M58 409V451M58 519V580')+'<rect x="4" y="451" width="108" height="68" rx="5" fill="white" stroke="'+green+'" stroke-width="3"/>'+text(58,495,'⎓',green,35);
 if(series)art+=windingEdge(474,580,627,580,cu,5);
 art+=text(165,672,shunt?'Derivační buzení':'Cizí buzení',green,29);
 if(series)art+=text(559,672,'Sériové buzení',cu,29);
 function drawWire(edge,index){
  const [a,b]=edge;
  if(!ports[a]||!ports[b])return '';
  const [x,y]=ports[a],[u,v]=ports[b];
  const color=edge.some(id=>id.startsWith('V'))?'#225bb4':edge.some(id=>/^[FBR]/.test(id))?green:ink;
  let d='M'+x+' '+y;
  if(edge.includes('V-')&&edge.includes('Z-'))d='M560 426V493H933';
  else if(edge.includes('V+')&&edge.includes('I+'))d='M560 244V105H624';
  else if(edge.includes('R2')&&edge.includes('F2'))d=shunt?'M219 253L293 282V561L219 580':'M234 409L185 476L295 580';
  else if(edge.includes('F1')&&edge.includes('A2'))d='M'+fx+' '+ports.F1[1]+'V375H336V552L395 580';
  else if(edge.includes('A1')&&edge.includes('A2'))d='M395 105H479V580H395';
  else if(edge.includes(rightD)&&edge.includes('A2'))d='M395 580V635H627V580';
  else if(edge.includes('Z-')&&edge.includes(leftD))d='M933 493V538H474V580';
  else if(edge.includes('Z-')&&edge.includes('A2'))d=series?'M933 493V635H395V580':'M933 493V580H395';
  else if(edge.includes('Z-')&&edge.includes(rightD))d='M933 493V580H627';
  else if(edge.includes('F1')&&edge.includes('B-'))d='M58 580L295 409';
  else if(edge.includes('F2')&&edge.includes('B+'))d='M58 409L295 580';
  else if(x===u&&Math.abs(y-v)>155)d+='C'+(x+112)+' '+y+' '+(x+112)+' '+v+' '+u+' '+v;
  else if(x===u||y===v)d+='L'+u+' '+v;
  else d+='C'+x+' '+((y+v)/2)+' '+u+' '+((y+v)/2)+' '+u+' '+v;
  const attrs=index<0?'stroke-dasharray="12 10" opacity=".42" pointer-events="none"':'data-link="'+index+'" style="cursor:pointer"';
  const bridge=shunt&&edge.includes('R2')?'<path d="'+d+'" stroke="#f8fbfb" stroke-width="14"/>':'';
  return '<g '+attrs+' fill="none">'+bridge+'<path d="'+d+'" stroke="'+color+'" stroke-width="'+(index<0?4:5)+'"/>'+
   (index<0?'':'<path d="'+d+'" stroke="transparent" stroke-width="19"/>')+'</g>';
 }
 const targets=dynamoLinks(k);
 if(method==='guided')for(const edge of targets){
  if(!wires.some(w=>dynamoKey(w)===dynamoKey(edge)))art+=drawWire(edge,-1);
 }
 art+=wires.map(drawWire).join('');
 if(wires.some(e=>e.includes('V+')&&e.includes('I+'))&&wires.some(e=>e.includes('I+')&&e.includes('A1'))){
  art+='<circle cx="560" cy="105" r="7" fill="'+ink+'"/>';
 }
 for(const [id,[x,y]] of Object.entries(ports)){
  const side=id==='Z+'||id==='Z-'||id.startsWith('V');
  const beside=side||(shunt&&(id==='R2'||id==='F1'))||id==='K2';
  const dx=id==='K2'||(shunt&&id==='F1')?39:beside?-41:id==='A2'?-25:0;
  const dy=id==='Z-'?-18:beside?9:y===580?36:-21;
  art+='<g data-terminal="'+id+'" tabindex="0" role="button" aria-label="'+id+'" style="cursor:pointer">'+
   '<circle cx="'+x+'" cy="'+y+'" r="26" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="10" stroke="'+ink+'" stroke-width="3" fill="'+(selected===id?'#ffbf52':'white')+'"/>'+
   text(x+dx,y+dy,id,ink,27)+'</g>';
 }
 return art+'<g data-indications="'+(series?'series':'basic')+'" pointer-events="none"></g></svg>';
}
function setDynamoIndications(root,state){
 const g=root.querySelector('[data-indications]');
 const hasSeries=g.dataset.indications==='series';
 const {emf,field,series,emfLive,fieldLive,seriesLive}=state;
 const key=[emf,field,series,emfLive,fieldLive,seriesLive].join('|');
 if(g.dataset.state===key)return;
 g.dataset.state=key;
 const ink='#294d57',blue='#285ab4',green='#007960',cu='#ac501f',text=measurementCaption;
 const phi=id=>'Φ<tspan baseline-shift="sub" font-size="21">'+id+'</tspan>';
 function arrow(x,y,sign,color,live,label){
  const shape=live?'M0 -52L16 -23H5V52H-5V-23H-16Z':
   'M0 -52L16 -23H-16Z M-4 -23H4V-10H-4Z M-4 -1H4V12H-4Z M-4 21H4V34H-4Z M-4 43H4V52H-4Z';
  return '<g transform="translate('+x+' '+y+')"><title>'+label+'</title>'+
   (sign?'<path transform="scale(1 '+sign+')" d="'+shape+'" fill="'+color+'" opacity="'+(live?1:.49)+'"/>':text(0,9,'–','#819594',34))+'</g>';
 }
 let art=text(485,190,'U<tspan baseline-shift="sub" font-size="22">i</tspan>',blue,34);
 art+=arrow(485,301,emf,blue,emfLive,'Indukované napětí od záporného ke kladnému kartáči');
 if(emf)art+=text(485,235,emf>0?'+':'−',blue,34)+text(485,393,emf>0?'−':'+',blue,34);
 const items=[['r',1,ink,true,'Remanentní tok'],['b',field,green,fieldLive,'Hlavní budicí tok']];
 if(hasSeries)items.push(['s',series,cu,seriesLive,'Tok sériového vinutí']);
 items.forEach(([id,sign,color,live,label],i)=>{
  const x=760+(i-(items.length-1)/2)*93;
  art+=text(x,249,phi(id),color,35)+arrow(x,327,sign,color,live,label);
 });
 g.innerHTML=art;
}
