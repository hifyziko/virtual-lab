import {motorReveal} from './motorReveal.js'
import * as T from 'three'
import {assembly,grilleDetail} from './assembly.js'
const pi=Math.PI,clamp=T.MathUtils.clamp
export function inspector(world,dom,close,leave){
 const {scene,camera,engine}=world
 const {root,parts,doors,info,onRoof}=assembly(engine,scene)
 const ui=document.createElement('main')
 dom.append(ui)
 const names={CH:'Střecha',left:'Levá bočnice',right:'Pravá bočnice',floor:'Podlaha',doors:'Kryty skříní'}
 const choices=['M1','M2','TR','B1','TM1','FV','TM2','B2','TM3','TM4','AKU','CH',...onRoof,'cab0','cab1',...Object.keys(doors).filter(k=>!k.startsWith('M'))]
 const button=(id,label)=>'<button data-op="'+id+'">'+label+'</button>'
 ui.id='inspection'
 ui.innerHTML=`<style>
 #inspection header{gap:8px}
 #inspection:not(.drive) [data-op=explode]{display:none}
 @media(min-width:851px) and (min-height:601px){
 #inspection.drive{grid-template-areas:'header header' 'footer footer' 'stage info';grid-template-rows:auto auto 1fr}
 #inspection.drive footer{grid-template-columns: minmax(320px,1fr) auto;align-items:center}
 #inspection.drive footer nav:after{display:none!important}
 }
 #inspection.drive #viewport{background:radial-gradient(ellipse at center,#b4cde22e,transparent 70%)}
 #inspection [data-op=explode]{background:#70e1d5;color:#10212c}#inspection button{font-size:13px;padding:8px 11px}
 #inspection nav{display:flex;flex-wrap:wrap;gap:6px}
 #inspection footer{display:grid;gap:8px}
 #viewport{grid-area:stage;user-select:none;touch-action:none;position:relative;cursor:grab;overflow:hidden}
 #viewport:active{cursor:grabbing}
 #viewport span{position:absolute;bottom:12px;left:18px;color:#b1c6d0;pointer-events:none}
 #inspection .zoom{position:absolute;right:13px;top:14px;display:grid;gap:4px}
 #inspection .zoom button{text-align:center;font-size:19px;width:40px}
 #inspection button[aria-pressed=true]{border-color:#70e1d5;color:#98f7eb;background:#1a3b42}
 #inspection aside nav{margin:12px 0}
 #inspection .major{background:#83e8da;color:#092629;font-weight:650}
 #inspection input{width:100%;accent-color:#70e1d5}
 #inspection aside p{line-height:1.55}
 @media(max-width:850px),(max-height:600px){
 #inspection header,#inspection footer{padding:5px 7px}
 #inspection button{font-size:12px;padding:6px 7px}
 #inspection nav{gap:4px}#viewport span{display:none}
 #inspection .brand,#inspection .spacer{display:none}
 #inspection header{justify-content:space-between}
 #inspection footer{gap:4px}
 #inspection aside{padding:8px 12px}
 #inspection aside select{margin:4px 0}
 }
 @media(max-height:500px) and (orientation:landscape){
 #inspection{grid-template-columns:1fr 225px;grid-template-rows:auto 1fr auto;grid-template-areas:'header header' 'stage info' 'footer info'}
 }
 #inspection.drive footer nav+nav,#inspection.drive footer [data-op=roof],#inspection.drive footer [data-op=below],#inspection.drive footer [data-op=aisle]{display:none}
 #inspection.drive footer nav{align-items:center}
 #inspection.drive footer nav:after{content:"ML 4550 K/6   /   ŠKODA";margin-left:auto;font:12px Consolas;color:#9eb4bf;letter-spacing:1px}
 #inspection.drive aside{background:#10202a}
 #inspection.drive h1{font-size:25px;margin:6px 0}
 #inspection.drive dl{display:grid;grid-template-columns:1fr auto;font-size:13px;margin:14px 0}
 #inspection.drive dt,#inspection.drive dd{margin:0;padding:7px 0;border-bottom:1px solid #2d424d}
 #inspection.drive dd{text-align:right;font:14px Consolas;color:#d9f6f7}
 #inspection.drive p{color:#c6d6dc;font-size:14px;line-height:1.55}
 #inspection.drive .tabs{display:grid;grid-template-columns:1fr 1fr}
 #inspection.drive .tabs button{text-align:center;padding:11px 5px}
 @media(max-width:500px){#inspection.drive footer nav:after{display:none}}
 #spread{display:flex;align-items:center;gap:12px;color:#c5d9de;font-size:13px}
 #spread input{width:auto;flex:1;min-width:60px;margin:0;cursor:ew-resize}
 #spread output{font:13px Consolas;color:#80ebdd;min-width:43px;text-align:right}
 #inspection.drive footer{grid-template-columns:1fr}
 @media(min-width:851px) and (min-height:601px){#inspection.drive footer{grid-template-columns:1fr auto}#inspection.drive footer nav:after{display:none}}
 @media(max-width:700px){#inspection header{flex-wrap:wrap;justify-content:center}#inspection header button{padding:5px}#inspection.drive footer nav:after{display:none}}
 @media(max-width:500px){#spread{font-size:11px}}
 #reveal{min-width:0;display:grid;gap:4px}
 #reveal label{display:flex;align-items:center;gap:9px}
 #reveal div{display:grid;grid-template-columns:repeat(10,minmax(0,1fr))}
 #inspection #reveal button{padding:4px 0;text-align:center;border-color:transparent;background:transparent}
 #inspection #reveal button[aria-pressed=true]{background:#205053;border-color:#70e1d5}
 #inspection.drive footer:has(#reveal:not([hidden])){grid-template-columns:minmax(195px,1fr) minmax(490px,2fr) auto;gap:16px}
 @media(max-width:1110px){
 #inspection.drive footer:has(#reveal:not([hidden])){grid-template-columns:1fr auto;gap:5px}
 #reveal{grid-row:2;grid-column:1/-1}
 }
 @media(max-width:620px){
 #reveal div{grid-template-columns:repeat(5,minmax(0,1fr))}
 #inspection.drive footer:has(#reveal:not([hidden])){grid-template-columns:minmax(0,1fr)}
 #inspection.drive footer:has(#reveal:not([hidden])) nav{display:none}
 }
 </style><header><div class="brand"><b>109 E1</b>Prohlídka</div>
 ${button('explode','Rozebrat')}${button('playRotor','Spustit rotor')}${button('strip','Odkrýt lokomotivu')}${button('reset','Složit vše')}<div class="spacer"></div>
 ${button('diagram','Ovládání a výklad')}${button('exit','← Galerie')}</header>
 <div id="viewport"><span>Tažením otáčej · Kolečkem přibližuj · Klepnutím vyber díl</span>
 <div class="zoom">${button('in','+')}${button('out','−')}</div></div>
 <aside><div class="eyebrow">Vyhledat zařízení</div>
 <select aria-label="Přejít k zařízení"><option value="">Vyber díl…</option>${choices.map(k=>'<option value="'+k+'">'+info[k].name+'</option>').join('')}</select>
 <div id="component"></div></aside>
 <footer><label id="spread"><span>Rozkrytování</span><input type="range" min="0" max="100" step="1" value="0"><output>0 %</output></label><section id="reveal" hidden><label>Odkrývání<input aria-label="Odkrývání" type="range" min="0" step="1" value="0"></label><div></div></section><nav>${button('back','← Zpět')}${button('roof','Střecha shora')}${button('below','Spodek')}${button('aisle','Ulička')}${button('reverse','Druhá strana')}</nav>
 <nav>${Object.entries(names).map(([k,n])=>button(k,n)).join('')}</nav></footer>`
 const stage=ui.querySelector('#viewport'),record=ui.querySelector('#component'),select=ui.querySelector('select')
 const op=k=>ui.querySelector('[data-op="'+k+'"]')
 op('strip').className='major'
 const light= new T.HemisphereLight(0xfff9f0,0xc3dcff,2.1)
 const sun=new T.DirectionalLight(0xfff5e1,2.25)
 for(const l of [light,sun]){l.layers.set(20);root.add(l)}
 const details={barEnds:['rotor'],weave:['weave'],coil:['coil'],turns:['turns'],motor:['motor','shieldL','shieldR','lid','bearings','slots','slotTop','pinion','section','statorTop','coils','rotor'],section:['section','slots','pinion','rotor','caseHalf','halfCoils'],rotor:['rotor','pinion'],stator:['section','statorTop','slots','slotTop','coils']}
 const rimLight=new T.DirectionalLight(0xc9e3ff,3.8)
 const fill=new T.DirectionalLight(0xfff0d7,1.35)
 for(const l of [rimLight,fill]){l.layers.set(20);root.add(l)}
 const history=[],ray=new T.Raycaster(),pointers=new Map()
 ray.layers.set(20)
 let state,drag,gap,dirty=true,lastWidth,lastHeight
 const initial=()=>({turn:true,peel:0,spread:0,hidden:[],id:'',view:'whole',a:1.99,b:.32,zoom:1.08,walk:-4.6})
 const spread=ui.querySelector('#spread'),slider=spread.querySelector('input')
 const origins=new Map(root.children.map(p=>[p,p.position.clone()]))
 const reveal=motorReveal(ui,parts,world.renderer,()=>state,clearGesture,()=>dirty=true)
 let expansion=0
 function moveParts(){
   const level=state.spread||0
   for(const [p,origin] of origins)p.position.copy(origin)
   slider.value=level;spread.querySelector('output').textContent=level+' %'
   parts.weave.children[0].position.z=state.view==='weave'?level*.0028:0
   for(const [key,sign] of [['shieldL',-1],['shieldR',1]]){
     const shield=parts[key],t=state.view==='motor'?expansion:0
     const angle=sign*.59*T.MathUtils.smoothstep(t,.34,1)
     shield.rotation.z=angle
     shield.position.x+=sign*(.36*(1-Math.cos(angle))+(sign<0?1.98:1.55)*t)
     shield.position.y-=sign*.36*Math.sin(angle)
   }
   if(state.view==='motor'){
     parts.motor.position.x-=1.06*expansion
     parts.lid.position.x=parts.motor.position.x
     parts.lid.position.y+=.32*expansion
     parts.rotor.position.x+=1.09*expansion
     parts.pinion.position.x+=2.06*expansion
     parts.bearings.position.x=parts.rotor.position.x
   }else if(state.view==='whole'){
     for(const k of ['CH',...onRoof])parts[k].position.y+=expansion*3.25
     const shift=expansion*3.3
     parts.left.position.x-=shift;parts.right.position.x+=shift
     for(const p of Object.values(doors))p.position.y+=expansion*1.65
   }else if(state.view==='section'){
     parts.caseHalf.visible=level===0
     parts.rotor.position.x+=level*.011
     parts.pinion.position.copy(parts.rotor.position)
   }
   dirty=true
 }
 slider.oninput=()=>{
   const level=+slider.value
   if(state.view==='motor'||state.view==='whole'){state.spread=level;slider.nextElementSibling.textContent=level+' %';return}
   state.spread=level

   apply()
 }
 slider.onpointerdown=()=>{clearGesture();history.push({...state});if(history.length>36)history.shift()}
 function apply(){
   reveal.hide()
   const {hidden,id,view}=state,detail=details[view],truck=state.truck||id
   spread.hidden=!['whole','motor','section','weave'].includes(view)
   spread.querySelector('span').textContent=view==='weave'?'Zvýrazněná cívka':view==='motor'||view==='whole'?'Rozebrání':'Vysunutí rotoru'
   expansion=['motor','whole'].includes(view)?state.spread/100:0
   moveParts()
   for(const [k,p] of Object.entries(parts)){
     p.visible=k==='FV'?view==='solo'&&id==='FV':detail?detail.includes(k):!['pinion','shieldL','shieldR','lid','bearings','slots','slotTop','caseHalf','statorTop','coils','halfCoils'].includes(k)&&!details[k]&&!hidden.includes(k)&&!(hidden.includes('CH')&&onRoof.includes(k))&&
       (view!=='bogie'||k===truck||(truck==='B1'?['TM1','TM2']:['TM3','TM4']).includes(k))&&
       (view!=='solo'||k===id||id==='CH'&&onRoof.includes(k))
   }
   if(view==='motor')reveal.show()
   for(const [k,p] of Object.entries(doors))p.visible=parts[k].visible&&!hidden.includes('doors')&&!hidden.includes('door'+k)
   for(const k of Object.keys(names))op(k).setAttribute('aria-pressed',String(!hidden.includes(k)))
   op('back').disabled=!history.length
   select.value=choices.includes(id)?id:''
   const d=info[id]
   ui.classList.toggle('drive',!!detail)
   op('explode').hidden=view!=='motor'
   op('playRotor').hidden=!['motor','section','rotor'].includes(view)
   op('playRotor').textContent=state.turn?'Zastavit rotor':'Spustit rotor'
   op('strip').hidden=!!detail
   op('reset').hidden=!!detail
   ui.querySelector('.brand').textContent=detail?'ML 4550 K/6':'Škoda 109E'
   if(detail){
     const rows={
       motor:[['Výkon motoru','1 600 kW'],['Aktivní délka','455 mm'],['Průměr statoru','780 mm']],
       section:[['Vrtání statoru','500 mm'],['Průměr rotoru','496 mm'],['Radiální mezera','2 mm']],
       barEnds:[['Tyčí v rotoru','62'],['Zkroucených konců na čele','31']],
       rotor:[['Drážky','62'],['Kanály','2 × 15'],['Průměr kanálu','27 mm'],['Hřídel v paketu','190 mm']],
       weave:[['Drážky','72'],['Vrstvy','2'],['Rozpětí cívky','10 drážek']],
       coil:[['Cívkový krok','10 drážek'],['Pólová rozteč','12 drážek'],['Aktivní délka','455 mm']],
       turns:[['Závity','5'],['Vodiče paralelně','2'],['Průřez vodiče','1,7 × 8 mm']],
       stator:[['Krok vinutí','10 / 12'],['Cívková strana','5 × 2'],['Zapojení','2 × Y'],['Drážky','72'],['Vodiče v drážce','20'],['Kanály','72 × Ø 26 mm']]
     }
     const caption={
       motor:'Pastorek na konci hřídele přenáší moment na nápravový převod. Na horní straně je vidět svorkovnice a vedení po plášti.',
       section:'Odkrytá horní polovina ukazuje rotor uvnitř statoru. Mezi jejich povrchy zůstává po celém obvodu úzká vzduchová mezera.',
       barEnds:'Mezi rovnými konci se střídají tyče natočené vlevo a vpravo. Na každém čele je 31 natočených konců. Místo, kde se sklon opakuje, i úhel natočení jsou odhadnuté.',
       rotor:'Měděné tyče spojují na koncích dva kruhy nakrátko. Mezi hřídelí a tyčemi procházejí dvě řady větracích kanálů.',
       weave:'Zvýrazněná cívka má jednu stranu blíž k rotoru a druhou hlouběji v drážce. Posuvníkem ji můžeš oddělit od ostatních. Propojení skupin není zakreslené.',
       coil:'Dvě přímé strany leží v různých vrstvách drážek. Šikmá ramena je spojují přes ohyb na vrcholu čela. Na levé straně jsou oba vývody.',
       turns:'Dvojice plochých vodičů tvoří pět závitů. V jedné cívkové straně je tedy deset vodičů. Pro lepší viditelnost je zde sejmuta izolace.',
       stator:'Dvouvrstvé vinutí je zapojeno do dvojité hvězdy. Každá cívka má pět závitů po dvou paralelních vodičích. Tvar čel je modelový.'
     }
     record.innerHTML='<div class="eyebrow">'+d.name+'</div><h1>ML 4550 K/6</h1><nav class="tabs">'+
       Object.entries({motor:'Sestava',section:'Řez',rotor:'Rotor',barEnds:'Konce tyčí',stator:'Stator',weave:'Vinutí',coil:'Jedna cívka',turns:'Bez izolace'}).map(([k,n])=>button(k,n)).join('')+
       '</nav><p>'+caption[view]+'</p><dl>'+rows[view].map(([n,v])=>'<dt>'+n+'</dt><dd>'+v+'</dd>').join('')+'</dl><nav>'+button('goFV','Motor cizího chlazení')+button('truck','← Do podvozku')+button('goV'+id.slice(2),'Ventilátor a chlazení')+button(+id.slice(2)<3?'goM1':'goM2','K měniči')+'</nav><section class="small">Výuková rekonstrukce. Tvar čel, vývody a izolace jsou schematické. Rozměry pláště a pastorku jsou přibližné.</section>'
     op(view).setAttribute('aria-pressed','true')
   }else record.innerHTML=(view==='aisle'?'<label>Stanoviště I ↔ II<input aria-label="Poloha v uličce" type="range" min="-4.75" max="4.75" step=".05" value="'+state.walk+'"></label>':'')+
     (d?'<h1>'+d.name+'</h1><nav>'+
       (!detail&&view!=='solo'&&view!=='bogie'?button('focus','Přiblížit díl'):'')+
       (/^V[1-4]$/.test(id)?button('fanView','Oběžné kolo shora')+button('goFV','Motor ventilátoru'):'')+
       (id==='FV'?button('spin',state.spin?'Zastavit ventilátor':'Spustit ventilátor'):'')+
       (doors[id]?button('door',doors[id].visible?'Odkrýt skříň':'Zakrýt skříň'):'')+
       (id.startsWith('TM')?button('motor','Celý motor')+button('section','Řez motorem')+button('rotor','Rotor')+button('stator','Stator')+button('truck','Do podvozku'):'')+
       '</nav><p>'+d.fn+'</p><p class="small">'+d.param+'</p>'+
       '<nav>'+d.joins.filter(k=>choices.includes(k)).map(k=>button('go'+k,info[k].name)).join('')+'</nav>':
       '<h1>Škoda 109 E1</h1><p>Odkryj lokomotivu a vyber zařízení přímo ve strojovně. U každé skříně můžeš skrýt kryt. V podvozku vyber motor a otevři jeho řez.</p><nav>'+button('goM1','Měnič M1')+button('goM2','Měnič M2')+button('goTR','Transformátor')+button('goB1','Podvozek I')+'</nav>')+
       '<section class="small">Výukové schéma. Vedení, armatury a členění dalších skříní jsou orientační.</section>'
   record.querySelector('input')?.addEventListener('input',e=>state.walk=+e.target.value)
   ui.querySelector('aside').scrollTop=0
   dirty=true
 }
 function toggle(k){state.hidden=state.hidden.includes(k)?state.hidden.filter(x=>x!==k):state.hidden.concat(k)}
 function action(k){
   if(!k)return
   if(k==='playRotor'){state.turn=!state.turn;op('playRotor').textContent=state.turn?'Zastavit rotor':'Spustit rotor';return}
   if(k==='spin'){state.spin=!state.spin;op('spin').textContent=state.spin?'Zastavit ventilátor':'Spustit ventilátor';return}
   if(k==='explode'){state.spread=state.spread?0:100;return}
   if(k==='exit')return close()
   if(k==='diagram')return leave()
   if(k==='in'||k==='out'){state.zoom=clamp(state.zoom*(k==='in'?1.3:1/1.3),.35,20);return}
   if(k==='back'){if(history.length)state=history.pop()}
   else if(k==='reset'){history.length=0;state=initial()}
   else{
     history.push({...state});if(history.length>36)history.shift()
     if(k==='reverse')state.a+=pi
     else if(k==='door'){
       if(state.hidden.includes('doors'))state.hidden=state.hidden.filter(h=>h!=='doors').concat(Object.keys(doors).filter(i=>i!==state.id).map(i=>'door'+i))
       else toggle('door'+state.id)
     }else if(names[k]){
       if(!['whole','aisle'].includes(state.view))state={...initial(),hidden:state.hidden}
       if(k==='doors')state.hidden=state.hidden.filter(x=>!x.startsWith('door')||x==='doors')
       state.spread=0;toggle(k)
       if(state.hidden.includes(state.id)||k==='CH'&&onRoof.includes(state.id))state.id=''
     }else if(k.startsWith('pick'))state.id=k.slice(4)
     else if(k==='strip')state={...initial(),spread:100,hidden:['left','right','CH','doors'],a:-2.27,b:.68,zoom:1.08}
     else if(k==='roof')state={...initial(),a:pi/2,b:1.37,id:'CH'}
     else if(k==='below')state={...initial(),a:pi/2,b:-1.32}
     else if(k==='fanView')state={...state,view:'solo',a:1.5,b:1.425,zoom:1.06,fan:true}
     else if(k==='aisle')state={...initial(),view:k,a:pi,b:0}
     else if(k==='weave')state={...state,view:k,spread:0,a:.53,b:.31,zoom:1.04}
     else if(k==='coil'||k==='turns'){
       const same=state.view==='coil'||state.view==='turns'
       state={...state,view:k,spread:0,a:same?state.a:.24,b:same?state.b:.56,zoom:same?state.zoom:1}
     }
     else if(k==='barEnds')state={...state,view:k,spread:0,a:.12,b:.12,zoom:1}
     else if(details[k])state={...state,spread:0,view:k,a:k==='stator'?1.29:k==='motor'?-.33:.97,b:k==='motor'?.192:.44,zoom:k==='motor'||k==='stator'?1:1.19}
     else {
       const id=k==='truck'?(+state.id.slice(2)<3?'B1':'B2'):k.startsWith('go')?k.slice(2):state.id
       const view=id.startsWith('B')?'bogie':id.startsWith('TM')?'motor':'solo'
       state={...state,id,view,turn:view==='motor'?true:state.turn,peel:0,fan:false,spread:0,truck:view==='bogie'?id:null,hidden:state.hidden.filter(k=>k!==id&&!(onRoof.includes(id)&&k==='CH')),
         a:doors[id]?parts[id].rotation.y+.175:id==='CH'?pi/2:view==='motor'?-.33:1.05,b:id==='TR'?.52:view==='bogie'?-.74:id==='CH'?1.35:view==='motor'?.192:.24,zoom:1}
     }
   }
   apply()
 }
 ui.onclick=e=>{const k=e.target.dataset.op;if(k)action(k)}
 select.onchange=()=>{if(select.value)action('go'+select.value)}
 const center=new T.Vector3(),dir=new T.Vector3(),bounds=new T.Box3()
 let radius
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg')
 overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 stage.append(overlay)
 const tags=[['shieldL','Zadní štít',-.36,0,0],['shieldR','Přední štít',.36,0,0],['motor','Kostra',0,.32,0],['section','Statorový svazek',0,-.32,0],['coils','Vinutí',-.27,.27,0],['rotor','Rotorová klec',0,.19,0],['rotor','Hřídel',.37,0,0],['pinion','Pastorek',.53,0,0]]
 overlay.innerHTML=tags.map(([,label])=>'<g><path fill="none" stroke="#b3d5df"/><circle r="4" fill="#70e1d5" stroke="#0a212d" stroke-width="2"/><rect height="26" rx="5" fill="#112735" stroke="#739aa9"/><text fill="white" text-anchor="middle" font-size="12">'+label+'</text></g>').join('')
 const anchor=new T.Vector3()
 function labelParts(r){
   overlay.style.display=state.view==='motor'&&expansion>.3&&r.width>310?'block':'none'
   if(overlay.style.display==='none')return
   const short=r.width<590
   tags.forEach(([key,name,x,y,z],i)=>{
     const g=overlay.children[i], [line,point,box,text]=g.children
     g.style.display=(!parts[key].visible||key==='rotor'&&i===5&&reveal.value>=9)||short&&[0,1,4,6].includes(i)?'none':''
     const v=anchor.set(x,y,z).applyQuaternion(parts[key].quaternion).add(parts[key].position).project(camera)
     const px=(v.x+1)*innerWidth/2-r.left,py=(1-v.y)*innerHeight/2-r.top
     const width=16+name.length*6.8
     const tx=clamp(r.width*([.11,.79,.27,.39,.48,.64,.65,.9][i]),width/2+3,r.width-width/2-3)
     const ty=[0,1,4,6].includes(i)?r.height*.13:r.height*.82
     line.setAttribute('d','M'+px+' '+py+' L'+tx+' '+ty)
     point.setAttribute('cx',px);point.setAttribute('cy',py)
     box.setAttribute('width',width);box.setAttribute('x',tx-width/2);box.setAttribute('y',ty-13)
     text.setAttribute('x',tx);text.setAttribute('y',ty+4)
   })
 }
 const impeller=parts.FV.getObjectByName('impeller')
 let lastSpin=0
 function update(){
   const now=performance.now(),beforeExpansion=expansion
   if(state.turn&&['motor','section','rotor'].includes(state.view)){
     parts.rotor.rotation.x+=Math.min(.06,(now-lastSpin)/1000)*1.6
     parts.pinion.rotation.x=parts.rotor.rotation.x
   }
   if(state.view==='motor'||state.view==='whole'){
     const target=state.spread/100
     op('explode').textContent=target?'Složit':'Rozebrat'
     if(expansion!==target){
       expansion=T.MathUtils.damp(expansion,target,10,Math.min(.06,(now-lastSpin)/1000))
       if(Math.abs(target-expansion)<.001)expansion=target
       moveParts()
     }
   }
   if(parts.FV.visible&&state.spin)impeller.rotation.y+=Math.min(.05,(now-lastSpin)/1000)*2.5
   reveal.frame(Math.min(.06,(now-lastSpin)/1000),beforeExpansion!==expansion)
   lastSpin=now
   const r=stage.getBoundingClientRect(),w=innerWidth,h=innerHeight
   if(!r.width||!r.height)return
   if(dirty||lastWidth!==r.width||lastHeight!==r.height){
     bounds.makeEmpty()
     for(const p of root.children)if(p.visible&&!p.isLight)bounds.expandByObject(p)
     if(state.fan&&state.view==='solo'){
       const p=parts[state.id].position
       bounds.setFromCenterAndSize(center.copy(p).add(new T.Vector3(0,.813,0)),new T.Vector3(.89,.22,.89))
     }
     if(state.view==='barEnds')bounds.setFromCenterAndSize(center.set(.243,0,.231),new T.Vector3(.11,.135,.04))
     bounds.getCenter(center)
     const size=bounds.getSize(new T.Vector3())
     // Fit the projected bounding box including near corners; keep zoom stable during orbit.
     const {a,b}=state
     const f=h/Math.tan(19*pi/180)
     radius=0
     for(const x of [-size.x/2,size.x/2])for(const y of [-size.y/2,size.y/2])for(const z of [-size.z/2,size.z/2]){
       const across=x*Math.cos(a)-z*Math.sin(a),away=x*Math.sin(a)+z*Math.cos(a)
       const vertical=y*Math.cos(b)-away*Math.sin(b),depth=away*Math.cos(b)+y*Math.sin(b)
       radius=Math.max(radius,depth+f*1.085*Math.max(Math.abs(across)/r.width,Math.abs(vertical)/r.height))
     }
     lastWidth=r.width;lastHeight=r.height;dirty=false
   }
   const {a,b,zoom,view}=state
   dir.set(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a))
   camera.fov=view==='aisle'?72:38
   if(view==='aisle'){
     camera.position.set(0,2.96,state.walk)
     camera.lookAt(dir.clone().negate().add(camera.position))
   }else{
     camera.position.copy(center).addScaledVector(dir,radius/zoom)
     camera.lookAt(center)
   }
   const side=new T.Vector3(Math.cos(a),0,-Math.sin(a))
   grilleDetail(!!details[view]&&radius/zoom<2.8)
   sun.position.copy(dir).multiplyScalar(4).addScaledVector(side,-3);sun.position.y+=5
   rimLight.position.copy(dir).multiplyScalar(-4).addScaledVector(side,2);rimLight.position.y+=4
   fill.position.copy(dir).addScaledVector(side,2);fill.position.y-=.62
   light.intensity=details[view]?1.45:1.8
   scene.background.setHex(details[view]?0x203745:0x142632)
   camera.setViewOffset(w,h,(w-r.width)/2-r.x,(h-r.height)/2-r.y,w,h)
   camera.updateMatrixWorld()
   labelParts(r)
 }
 stage.onwheel=e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-.001*e.deltaY),.35,20)}
 let orbit=null
 function clearGesture(){orbit=null;drag=null;gap=0;pointers.clear()}
 function resumeGesture(tap=false){
   const first=pointers.values().next().value
   drag=pointers.size===1?{x:first.x,y:first.y,a:state.a,b:state.b,tap}:null
   gap=pointers.size===2?span():0
 }
 function finishPointer(e){
   if(pointers.delete(e.pointerId))resumeGesture()
 }
 window.addEventListener('blur',clearGesture)
 const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 // Mouse drags belong to the window until release, even over the footer.
 // Keep range capture and multi-touch bookkeeping independent of mouse orbit.
 function startOrbit(e){
   if(e.pointerType!=='mouse'||e.button!==0)return
   clearGesture()
   const path=e.composedPath()
   if(!path.includes(stage)||path.some(o=>o.tagName==='BUTTON'))return
   e.preventDefault()
   slider.blur()
   orbit={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
 }
 function moveOrbit(e){
   if(!orbit||e.pointerId!==orbit.id)return
   if(!(e.buttons&1)){orbit=null;return}
   const dx=e.clientX-orbit.x,dy=e.clientY-orbit.y
   if(!orbit.moved&&Math.hypot(dx,dy)<3)return
   orbit.moved=true
   orbit.x=e.clientX;orbit.y=e.clientY
   state.a-=dx*.007
   state.b=clamp(state.b+dy*.006,-1.565,1.565)
 }
 function endOrbit(e){
   if(!orbit||e.pointerId!==orbit.id)return
   const tap=!orbit.moved&&Math.hypot(e.clientX-orbit.x,e.clientY-orbit.y)<6
   orbit=null
   if(tap&&e.type==='pointerup'&&e.composedPath().includes(stage))pick(e)
 }
 function listen(active){
   const method=active?'addEventListener':'removeEventListener'
   for(const [event,fn] of Object.entries({pointerdown:startOrbit,pointermove:moveOrbit,pointerup:endOrbit,pointercancel:endOrbit}))
     window[method](event,fn,true)
 }
 stage.onpointerdown=e=>{
   if(e.pointerType==='mouse')return
   if(e.target.closest('button'))return
   if(e.isPrimary)clearGesture()
   stage.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,e)
   resumeGesture(true)
 }
 stage.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,e)
   if(pointers.size===2){const next=span();if(gap&&next)state.zoom=clamp(state.zoom*next/gap,.35,20);gap=next}
   if(!drag)return
   state.a=drag.a-(e.x-drag.x)*.007;state.b=clamp(drag.b+(e.y-drag.y)*.006,-1.565,1.565)
 }
 stage.onpointerup=e=>{
   if(!pointers.has(e.pointerId))return
   const tap=drag?.tap&&Math.hypot(e.x-drag.x,e.y-drag.y)<6
   finishPointer(e)
   if(tap)pick(e)
 }
 function pick(e){
   if(!details[state.view]){
     ray.setFromCamera({x:e.x/innerWidth*2-1,y:1-e.y/innerHeight*2},camera)
     let hit=ray.intersectObjects(root.children.filter(o=>o.visible&&!o.isLight),true).find(h=>h.object.material.visible)?.object
     if(hit){while(hit.parent!==root)hit=hit.parent
       if(choices.includes(hit.name))action((state.view==='solo'?'go':'pick')+hit.name)}
   }
 }
 stage.onpointercancel=stage.onlostpointercapture=finishPointer
 return {model:{parts,doors,onRoof,origins},show(strip=false){if(!root.parent)scene.add(root);listen(true);ui.hidden=false;root.visible=true;camera.layers.set(20);action('reset');if(strip)action('strip');update()},
   hide(){reveal.hide();listen(false);ui.hidden=true;root.visible=false;root.removeFromParent();clearGesture()},update}
}
