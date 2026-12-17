'use strict';
const dynamoKey=edge=>edge.slice().sort().join('|');
function dynamoLinks(k){
 const common=[['A1','I+'],['I-','K1'],['K2','Z+'],['V+','I+'],['V-','Z-']];
 const field=k<3?[['B+','F1'],['B-','F2']]:[['A1','R1'],['R2','F1'],['F2','A2']];
 const series=k%3===0?[['Z-','A2']]:k%3===1?[['Z-','D1'],['D2','A2']]:[['Z-','D2'],['D1','A2']];
 return [...field,...common,...series];
}
function dynamoColor(edge){
 if(edge.some(id=>id.startsWith('V')))return '#2457ad';
 if(edge.some(id=>/^[FBR]/.test(id)))return '#007964';
 return edge.some(id=>/^(Z-|A2|D[12])$/.test(id))?'#3c4755':'#bd431e';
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
 const state=()=>({posts,wires,powered,selected,colors:wires.map(dynamoColor),previewColor:dynamoColor,
  routeCable,compactJacks:true,name:id=>freeMeasurementPlug(id)?'Volný konec':id,wrong:wrong(),
  guide:method==='guided'&&!powered?missing():null});
 function render(){
  for(const key of Object.keys(posts))delete posts[key];
  let art='';
  for(const [x,id,title] of [[10,mode<3?'B':'R',mode<3?'Zdroj buzení':'Budicí reostat'],[213,'I','Ampérmetr'],[416,'V','Voltmetr']]){
   const mid=x+96;
   art+='<rect x="'+x+'" y="12" width="192" height="186" rx="12" fill="white" stroke="#90aaa7" stroke-width="2"/>'+text(mid,44,title,ink,20);
   if(id==='B'||id==='R'){
    if(mode<3)art+='<rect x="34" y="65" width="144" height="60" rx="5" fill="#15373d"/><text id="fieldValue" x="106" y="104" fill="#c6ffdc" text-anchor="middle" font-size="26"></text>';
    else art+=trace('M46 166V104H76M150 104H166V166')+'<g data-rb>'+dcRheostat('translate(67 104) rotate(-90) scale(.8 .75)',ink)+'</g>'+
     '<text id="rbValue" x="106" y="146" text-anchor="middle" fill="#007462" font-size="18"></text>';
   }else art+='<svg id="'+id+'Face" x="'+(mid-77)+'" y="58" width="154" height="76" viewBox="0 0 154 76"></svg>';
   for(const s of [-1,1]){
    const a=mid+s*60;
    const key=id==='R'?(s<0?'R1':'R2'):id+(s<0?'+':'-');
    posts[key]={x:a,y:166,label:''};
    art+=text(a-s*30,173,id==='R'?key:s<0?'+':'−',id!=='R'&&s<0?'#bd431e':ink,19);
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
  for(const [id,value,scale,unit] of [['IFace',p?.i||0,10,'A'],['VFace',p?.u||0,120,'V']]){
   svg.querySelector('#'+id).innerHTML=measurementPanel.dial('',{value,scale,unit,faceOnly:true});
  }
  const b=svg.querySelector('#fieldValue');if(b)b.textContent=(p?.field??0)+' %';
  svg.querySelector('#loadValue').textContent=p?.load?p.r.toFixed(2).replace('.',',')+' Ω':'Rozpojeno';
  svg.querySelector('[data-lever]').setAttribute('transform',p?.closed?'':'rotate(-42 106 666)');
  svg.querySelector('[data-knife]').setAttribute('aria-pressed',String(!!p?.closed));
  setDcWipers(svg,p?.setting??0);
  if(mode>=3){
   const rb=p?.rb??50;
   svg.querySelector('#rbValue').textContent=String(rb).replace('.',',')+' %';
   setDcWipers(svg.querySelector('[data-rb]'),100-rb);
  }
 }
 function configure(k){
  if(powered)return;
  mode=k;history=[];selected=null;
  wires=method==='auto'?required():wires.filter(w=>required().some(e=>same(e,w)));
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
  status:()=>wrong()?'Oprav označený vodič.':missing()?(method==='guided'?'Propoj '+missing().join(' a ')+'.':'Dokonči zapojení.'):'Spusť pohon.',
  power(on){powered=on;if(on)selected=null},
  mode(v){method=v;if(v==='auto')this.fill();else notify()},
  fill(){edit(()=>wires=required())},clear(){edit(()=>wires=[])},
  next(){const err=wrong(),target=missing();if(err)edit(()=>wires.splice(wires.indexOf(err),1));else if(target)edit(()=>wires.push(target))},
  undo(){if(!powered&&history.length){wires=history.pop();selected=null;notify()}}
 };
}
function armatureSymbol(x,y,size){
 return `<g transform="translate(${x} ${y}) scale(${size})" fill="white" stroke="#264953" stroke-width="4">
 <circle r="65"/><path d="M-83 0H-74M74 0H83"/>
 <path fill="#435860" d="M-75 -14H-64Q-61 0-64 14H-75ZM75 -14H64Q61 0 64 14H75Z"/>
 </g>`+measurementCaption(x,y+15*size,'D','#254650',44*size);
}
// Vnější síť je na svorkách zátěže. Derivační vinutí je připojeno přímo ke kotvě.
function dynamoCircuit(k){
 const text=measurementCaption,ink='#2b515b',blue='#225bb4',red='#bc471f',green='#087e68',cu='#ac501f';
 const line=(d,c=ink,w=4)=>measurementTrace(d,c,w);
 const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+ink+'"/>';
 const circle=(x,y,r,s,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="4" fill="white"/>'+text(x,y+14,s,c,41);
 const terminal=(x,y,s,dy)=>'<circle cx="'+x+'" cy="'+y+'" r="6" stroke="'+cu+'" stroke-width="3" fill="white"/>'+text(x,y+dy,s,ink,26);
 const series=k%3,shunt=k>=3;
 let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 705" role="img" aria-label="Pohon a zapojení dynama · '+Dynamo.names[k]+'">';
 a+=text(129,54,'Síť 3~',ink,29)+line('M129 72V105M129 182V253')+
  '<rect x="28" y="105" width="202" height="77" rx="4" fill="white" stroke="'+ink+'" stroke-width="3"/>'+text(129,153,'Softstartér',ink,27);
 a+='<path d="M198 316H333M198 329H333" fill="none" stroke="#71878b" stroke-width="4"/>'+circle(129,322,70,'AM',ink);
 // Svislé kartáče a náběžná hrana v kontaktu s komutátorem.
 a+=line('M402 237V103H805M402 407V590H437M583 590H912V494M912 259V103H888');
 a+='<g transform="translate(402 322)" stroke="'+ink+'" stroke-width="4"><circle r="70" fill="white"/><path fill="#42575d" d="M-16 -84H16V-69Q0 -72-16 -69ZM-16 84H16V69Q0 72-16 69Z"/></g>'+text(402,337,'D',ink,45);
 a+=text(360,226,'A1',ink,28)+text(360,449,'A2',ink,28)+text(431,221,'+',red,30)+text(431,450,'−',ink,30);
 a+=line('M625 103V590',blue,3.8)+dot(625,103)+dot(625,590)+circle(625,323,48,'V',blue)+text(694,333,'U',blue,31);
 a+=circle(741,103,47,'A',red)+text(741,39,'I',red,30);
 a+='<path fill="'+red+'" d="M541 68H580V61L601 70L580 79V72H541Z"/>';
 a+='<g stroke="'+ink+'" stroke-width="4" fill="white"><path data-contact="" d="M805 103L883 61"/><circle cx="805" cy="103" r="6"/><circle cx="888" cy="103" r="6"/></g>'+text(834,48,'K',ink,26);
 a+=dcRheostat('translate(912 230) scale(1.45 2.4)',ink)+text(853,355,'Rz',ink,30);
 if(series){
  a+=line('M437 590H457M563 590H583')+windingEdge(457,590,563,590,cu,5);
  a+=terminal(437,590,series===1?'D2':'D1',-27)+terminal(583,590,series===1?'D1':'D2',-27);
  a+=text(510,659,series===1?'Kompaundní':'Protikompaundní',cu,29);
 }else a+=line('M437 590H583');
 if(shunt){
  a+=line('M402 103H263V169M263 279V310M263 335V425H212M212 550V590H402',green)+dot(402,103)+dot(402,590);
  a+='<g data-rb>'+line('M263 169V181',green)+line('M263 310V335','white',12)+line('M263 310V335',green)+dcRheostat('translate(263 169)',green)+text(220,218,'Rb',green,27)+'</g>';
 }else{
  a+=line('M212 425H78V454M78 519V550H212',green)+
   '<rect x="23" y="454" width="110" height="65" rx="5" stroke="'+green+'" stroke-width="3" fill="white"/>'+
   text(78,497,'⎓',green,36)+text(52,439,'+',red,24)+text(53,548,'−',ink,25);
 }
 a+=windingEdge(212,425,212,550,cu,7)+terminal(212,425,'F1',-18)+terminal(212,550,'',0)+text(174,586,'F2',ink,26);
 a+=text(166,657,shunt?'Derivační buzení':'Cizí buzení',green,29);
 return a+'</svg>';
}
