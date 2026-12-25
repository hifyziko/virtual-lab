function initializeMotionalRod(){if(!window.katex){setTimeout(initializeMotionalRod,50);return;}(()=>{'use strict';const panel=document.getElementById('motional-rod-panel');if(!panel)return;const $=id=>document.getElementById(id),slider=$('rod-position');let x=.5,v=0,u=0,qL=0,qR=0,meterRange=1.2,time=0,last=0,lastDraw=0;let B=.5,fieldPhase=0;const L=.3;const fmt=(value,d=2)=>(Math.abs(value)<.5*Math.pow(10,-d)?0:value).toLocaleString('cs-CZ',{maximumFractionDigits:d}).replace(/\s/g,'').replace(',','{,}');function math(id,tex){const el=$(id);if(el.dataset.math===tex)return;el.dataset.math=tex;if(['rod-speed','rod-emf','rod-voltage'].includes(id)){if(!el.querySelector('.rod-value-number'))el.innerHTML='<span class="rod-value-sign" aria-hidden="true"></span><span class="rod-value-number"></span>';const negative=tex.startsWith('-');el.querySelector('.rod-value-sign').textContent=negative?'−':'';katex.render(negative?tex.slice(1):tex,el.querySelector('.rod-value-number'),{throwOnError:false});el.setAttribute('aria-label',tex.replaceAll('{,}',','));return}katex.render(tex,el,{throwOnError:false})}const button=document.querySelector('[data-mode="motion"]');
const picker=document.querySelector('.motion-picker');
if(picker){
  const options=[...picker.querySelectorAll('button')];
  function selectExperiment(selected){
    const experiment=selected.dataset.experiment;
    const rod=experiment!=='rotation';
    panel.hidden=!rod;
    document.body.classList.toggle('rod-view-active',rod);
    options.forEach(option=>option.setAttribute('aria-pressed',String(option===selected)));
    if(rod && $('rod-motion-mode').value!==experiment){
      $('rod-motion-mode').value=experiment;
      $('rod-motion-mode').onchange?.();
    }
  }
  options.forEach(option=>option.onclick=()=>selectExperiment(option));
  selectExperiment(options[0]);
}else{
const switcher=document.createElement('div');switcher.className='rod-view-switch';switcher.hidden=true;switcher.innerHTML='<span>Pohybové napětí:</span><button type="button" data-rod-view="coil" aria-pressed="false">Otáčení cívky</button><button type="button" data-rod-view="rod" aria-pressed="true">Cívka a vodič</button>';document.querySelector('main > .layout').before(switcher);let rodView=true;function visible(){const motion=!!document.querySelector('[data-mode="motion"]')?.classList.contains('active');switcher.hidden=!motion;const show=motion&&rodView;panel.hidden=!show;document.body.classList.toggle('rod-view-active',show);return show}switcher.querySelectorAll('button').forEach(b=>b.onclick=()=>{rodView=b.dataset.rodView==='rod';switcher.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));visible()});if(button)new MutationObserver(visible).observe(button,{attributes:true,attributeFilter:['class']});visible();}
document.querySelectorAll('[data-rod-tex]').forEach(el=>katex.render(el.dataset.rodTex,el,{throwOnError:false}));
const arrow=(x,y,dx,dy,color)=>{const len=Math.hypot(dx,dy);if(len<1)return '';const nx=dx/len,ny=dy/len,ex=x+dx,ey=y+dy,h=Math.min(10,len*.4);return `<path d="M${x} ${y}L${ex-h*nx} ${ey-h*ny}" stroke="${color}" stroke-width="${Math.min(3,h*.75)}" stroke-linecap="butt"/><path d="M${ex} ${ey}L${ex-h*nx+h*.5*ny} ${ey-h*ny-h*.5*nx}L${ex-h*nx-h*.5*ny} ${ey-h*ny+h*.5*nx}Z" fill="${color}"/>`};

// Positive B points into the page; U is the right terminal relative to the left.
const field=px=>B*Math.cos(2*Math.PI*(px-100)/640);
const details=document.createElement('aside');details.className='rod-details';panel.querySelector('.rod-readings').before(details);['.rod-readings','.rod-status','p.rod-note'].forEach(q=>details.append(panel.querySelector(q)));
details.append(panel.querySelector('.rod-graph'));const note=details.querySelector('p.rod-note');const extra=document.createElement('details');extra.className='rod-explanation';extra.innerHTML='<summary>Podrobnosti pokusu</summary>';const copy=document.createElement('p');copy.textContent=note.textContent.replace(note.querySelector('#rod-force-note').textContent,'').trim();extra.append(copy);while(note.childNodes.length>1)note.lastChild.remove();note.append(document.createTextNode(' '+copy.textContent));
const statusMessages=['Cívka i pole stojí. Indukované napětí zaniká.','Obě strany jsou blízko uzlů pole. I za pohybu je výsledné napětí malé.','Cívka stojí, pole se posouvá. Měnící se tok vytváří elektrické pole, které přerozděluje náboje. Magnetická síla od pohybu vodiče je nulová.','Vodič se pohybuje v homogenním poli. Magnetická síla přemisťuje elektrony; mezi konci vzniká napětí uᵢ = Blv.'];const status=$('rod-status');status.replaceChildren();statusMessages.forEach(text=>{const ghost=document.createElement('span');ghost.className='rod-status-reserve';ghost.setAttribute('aria-hidden','true');ghost.textContent=text;status.append(ghost)});const statusText=document.createElement('span');statusText.id='rod-status-text';status.append(statusText);
const movingField=()=>$('rod-motion-mode').value==='field';
// Map pointer coordinates through the SVG matrix, including host scaling.
const dragScene=$('rod-scene');let drag=null;
function pointerPoint(e){const matrix=dragScene.getScreenCTM();return matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()):null}
dragScene.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;const p=pointerPoint(e);if(!p)return;const fieldMode=movingField();if(!fieldMode&&(Math.abs(p.x-(240+420*x))>35||p.y<90||p.y>380))return;drag={id:e.pointerId,start:p.x,value:fieldMode?+$('rod-field-speed').value:+slider.value,fieldMode};dragScene.setPointerCapture(e.pointerId);dragScene.dataset.dragging='';e.preventDefault()});
dragScene.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=pointerPoint(e);if(!p)return;const control=drag.fieldMode?$('rod-field-speed'):slider;const value=drag.value+(p.x-drag.start)/420*(drag.fieldMode?.4:100);const step=+control.step;control.value=String(Math.max(+control.min,Math.min(+control.max,Math.round(value/step)*step)));control.dispatchEvent(new Event('input',{bubbles:true}));draw()});
function endDrag(e){if(!drag||drag.id!==e.pointerId)return;drag=null;delete dragScene.dataset.dragging;if(dragScene.hasPointerCapture(e.pointerId))dragScene.releasePointerCapture(e.pointerId)}
for(const type of ['pointerup','pointercancel','lostpointercapture'])dragScene.addEventListener(type,endDrag);
// The scene redraws its children; keep the instruction on the stable SVG itself.
dragScene.setAttribute('aria-label','Táhněte vodič pro změnu polohy; v režimu pohyblivého pole táhněte vodorovně pro změnu jeho rychlosti.');
function sample(){const shift=movingField()?fieldPhase:0,left=movingField()?280:240+420*x,right=movingField()?left+320:left;return {left,right,bL:movingField()?field(left-shift):B,bR:movingField()?field(right-shift):0,shift}}
function relativeSpeed(){return movingField()?-v:v}
function draw(){const uniform=panel.closest('main').classList.contains('uniform-module-layout'),parentOffset=uniform?0:window.frameElement?window.frameElement.getBoundingClientRect().top+parent.scrollY:0,viewport=uniform?(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--module-host-height'))||1000):window.frameElement?parent.innerHeight:innerHeight,top=panel.getBoundingClientRect().top+scrollY;panel.style.setProperty('--rod-available',Math.max(400,viewport-parentOffset-top-90)+'px');meterRange=movingField()?.115:.12;B=+$('rod-induction').value;math('rod-induction-out',fmt(B)+'\\,\\mathrm T');math('rod-field-speed-out',fmt(+$('rod-field-speed').value)+'\\,\\mathrm{m/s}');const {left,right,bL,bR,shift:fieldShift}=sample(),cx=(left+right)/2,mx=movingField()?cx:cx+140,emf=L*relativeSpeed()*(bL-bR);u=qL-qR;const blend=0;
const scene=$('rod-scene'),bounds=scene.getBoundingClientRect(),sceneWidth=Math.max(900,490*bounds.width/Math.max(1,bounds.height)),fieldLeft=450-sceneWidth/2+10,fieldRight=450+sceneWidth/2-10;scene.setAttribute('viewBox',(450-sceneWidth/2)+' 0 '+sceneWidth+' 490');let h='<rect x="'+fieldLeft+'" y="140" width="'+(fieldRight-fieldLeft)+'" height="190" rx="12" fill="#f5f9f8" stroke="#dbe6e0"/>';
for(let px=Math.ceil((fieldLeft+14)/30)*30+(movingField()?((fieldPhase%30)+30)%30:0);px<fieldRight-10;px+=30)for(let py=158;py<325;py+=38){const f=movingField()?field(px-fieldShift):B,col=f>=0?'#298d94':'#8654af';h+=MotionalRodArt.fieldMark(px,py,f)}
if(movingField())h+='<text x="40" y="30" font-size="16" fill="#298d94">⊗ do nákresny</text><text x="215" y="30" font-size="16" fill="#8654af">⊙ z nákresny</text><text x="480" y="30" font-size="14" fill="#60747b">Sytost značek odpovídá velikosti pole</text>';
else h+='<text x="40" y="30" font-size="18" fill="#298d94">Homogenní pole · ⊗ do nákresny</text>';
h+=MotionalRodArt.defs();
// Formed coil: slim insulated end winding, open cutaway in the active sides.
if(movingField()){const winding='M'+left+' 124V96L'+cx+' 42L'+right+' 96V124';
h+='<path d="'+winding+'" fill="none" stroke="#a9987c" stroke-width="13" stroke-linejoin="round"/><path d="'+winding+'" fill="none" stroke="#f1e8d7" stroke-width="10" stroke-linejoin="round"/><path d="'+winding+'" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linejoin="round"/>';
const leads='M'+left+' 345V374L'+(left+35)+' 395L'+(cx-53)+' 405M'+right+' 345V374L'+(right-35)+' 395L'+(cx+53)+' 405';
h+='<path d="'+leads+'" fill="none" stroke="#a9987c" stroke-width="9" stroke-linejoin="round"/><path d="'+leads+'" fill="none" stroke="#f1e8d7" stroke-width="6" stroke-linejoin="round"/><path d="'+leads+'" fill="none" stroke="#fffaf0" stroke-width="2"/><circle cx="'+cx+'" cy="405" r="53" fill="white" stroke="#36505b" stroke-width="2"/>';
}else h+='<path d="M'+(cx+12)+' 104H'+(mx+75)+'V383H'+(mx+49)+'M'+(cx+12)+' 366H'+(mx-75)+'V427H'+(mx-49)+'" fill="none" stroke="#819894" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="'+mx+'" cy="405" r="53" fill="white" stroke="#36505b" stroke-width="2"/>';
if(!movingField())h+='<g transform="translate(0 -23.5) scale(1 1.1)">';
for(const px of (movingField()?[left,right]:[left]))h+=MotionalRodArt.conductor(px);
if(movingField())h+='<path d="M'+(left+20)+' 126H'+(right-20)+'m-'+(right-left-40)+' -5v10m'+(right-left-40)+' -10v10" fill="none" stroke="#849894"/><text x="'+cx+'" y="121" text-anchor="middle" font-size="11" fill="#506a70">plný krok · jedna pólová rozteč</text>';
for(const [px,q,bb,name] of (movingField()?[[left,qL,bL,'1'],[right,qR,bR,'2']]:[[left,qL,bL,'1']])){const shift=Math.max(-22,Math.min(22,q/.12*22)),fade=0;h+='<g opacity="'+(1-fade*.65)+'">';h+=MotionalRodArt.charges(px,shift);h+='</g>';h+='<text x="'+(name==='2'?px+25:px-23)+'" y="132" text-anchor="middle" font-size="16" fill="#6d532e">'+name+'</text>';if(Math.abs(q)>.0005)h+='<g text-anchor="middle" font-size="22" font-weight="700" opacity="'+Math.min(1,Math.abs(q)/.008)+'"><text x="'+px+'" y="137" fill="'+(q>0?'#b87420':'#316fcb')+'">'+(q>0?'+':'−')+'</text><text x="'+px+'" y="342" fill="'+(q>0?'#316fcb':'#b87420')+'">'+(q>0?'−':'+')+'</text></g>';h+=arrow(px+29,235,0,Math.max(-55,Math.min(55,bb*relativeSpeed()*110)),movingField()?'#316fcb':'#ad365d');}
if(!movingField())h+=arrow(cx,22,Math.max(-85,Math.min(85,v*85)),0,'#007e6c');
if(!movingField())h+='</g>';
h+=MotionalRodArt.meter(mx,u,meterRange,{caption:movingField()?'pravá svorka vůči levé':'horní − dolní konec'});
$('rod-scene').innerHTML=h;math('rod-speed',fmt(relativeSpeed()));math('rod-emf',fmt(emf*1000,1));math('rod-voltage',fmt(u*1000,1));
$('rod-status-text').textContent=movingField()?'Cívka stojí. Pohyb pole mění tok cívkou a vytváří indukované elektrické pole, které přerozděluje náboje.':'Pohyb vodiče v homogenním poli odděluje náboje magnetickou silou. Napětí mezi horním a dolním koncem je uᵢ = Blv.';
const snapshot={x,v,u,emf,meterRange,needleFraction:Math.min(1,Math.abs(u)/meterRange),B,fieldPhase,bL,bR,qL,qR,relativeV:relativeSpeed(),movingField:movingField(),target:+slider.value/100,fade:blend,offset:qL,field,sample};window.motionalRodState=()=>snapshot;}

const history=[];let graphTime=0,graphLast=0;window.motionalRodHistory=()=>history.map(q=>({...q}));
function recordGraph(){const now=performance.now()/1000;if(!graphLast)graphLast=now;graphTime+=Math.min(.1,now-graphLast);graphLast=now;const f=sample(),k=2*Math.PI/640,psi=L*B/(k*420)*(Math.sin(k*(f.right-f.shift-100))-Math.sin(k*(f.left-f.shift-100)));history.push({t:graphTime,b:f.bL,psi,e:L*relativeSpeed()*(f.bL-f.bR)});while(history.length&&history[0].t<graphTime-24)history.shift();drawGraph()}
function drawGraph(){
let canvas=$('rod-waveforms');
if(window.HiFyzikoPlot&&innerWidth>=851&&canvas.localName==='canvas'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const a of canvas.attributes)svg.setAttribute(a.name,a.value);
 canvas.replaceWith(svg);canvas=svg;
}
const w=canvas.clientWidth,h=canvas.clientHeight;
if(!w||!h)return;
const duration=16,points=history.filter(q=>q.t>=graphTime-duration);
$('rod-graph-caption').textContent='Skutečný záznam · posledních 16 s';
const voltagePeak=points.reduce((peak,q)=>Math.max(peak,Math.abs(q.e)),0),voltageScale=movingField()?.15:(voltagePeak>1e-6?voltagePeak:.12);$('rod-waveforms').dataset.voltageScale=voltageScale;const scales=movingField()?[['b',1,'#188c99',[]],['psi',.16,'#8055b0',[]],['e',voltageScale,'#df5519',[]]]:[['e',voltageScale,'#df5519',[]]];
const vector=canvas.localName==='svg',k=vector?1/(parseFloat(getComputedStyle(canvas).getPropertyValue('--module-scene-scale'))||1):1;
const em=vector?k*Math.min(1.22,Math.max(.80,innerWidth/k/1920)):1;
const left=vector?41*em:32,right=w-12,top=vector?12*em:10,bottom=h-(vector?33*em:26),mid=(top+bottom)/2,amp=(bottom-top)*.43,span=right-left;
if(vector){
 const view='0 0 '+w+' '+h;
 if(canvas.getAttribute('viewBox')!==view)canvas.setAttribute('viewBox',view);
 const {attach,label}=HiFyzikoPlot;attach(canvas,true);
 const line=(d,cls)=>'<path d="'+d+'" class="'+cls+'"/>';
 let markup='<defs><clipPath id="rod-trace"><rect x="'+left+'" y="'+top+'" width="'+span+'" height="'+Math.max(1,bottom-top)+'"/></clipPath></defs>';
 for(let j=0;j<=4;j++)markup+=line('M'+(left+span*j/4)+' '+top+'V'+bottom,'hf-grid');
 for(const v of [-1,0,1]){
  const y=mid-v*amp;
  markup+=line('M'+left+' '+y+'H'+right,v?'hf-grid':'hf-zero')+label(left-7*em,y,v>0?'+1':String(v),'tick','right');
 }
 for(const [key,max,color] of scales){
  const d=points.map((q,i)=>(i?'L':'M')+(right-(graphTime-q.t)/duration*span).toFixed(2)+' '+(mid-q[key]/max*amp).toFixed(2)).join('');
  if(d)markup+='<path clip-path="url(#rod-trace)" d="'+d+'" class="hf-trace" stroke="'+color+'"/>';
 }
 canvas.innerHTML=markup+label(left,h-15*em,'-'+duration+'\\,\\mathrm{s}','tick','left')+'<text x="'+right+'" y="'+(h-10*em)+'" fill="#294c58" text-anchor="end" style="font:var(--hf-ticks) system-ui">nyní</text>';
}else{
const dpr=devicePixelRatio||1;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
for(let j=0;j<=4;j++){const xx=left+span*j/4;c.strokeStyle='#e0eae5';c.beginPath();c.moveTo(xx,top);c.lineTo(xx,bottom);c.stroke()}
for(const val of [-1,0,1]){const yy=mid-val*amp;c.strokeStyle=val?'#e0eae5':'#a9bfb5';c.beginPath();c.moveTo(left,yy);c.lineTo(right,yy);c.stroke();c.fillStyle='#71877d';c.font='14px system-ui';c.fillText(val>0?'+1':String(val),5,yy+4)}
for(const [key,max,color,dash] of scales){c.save();c.beginPath();c.rect(left,top,span,bottom-top);c.clip();c.strokeStyle=color;c.lineWidth=2;c.setLineDash(dash);c.beginPath();points.forEach((q,j)=>{const xx=right-(graphTime-q.t)/duration*span,yy=mid-q[key]/max*amp;j?c.lineTo(xx,yy):c.moveTo(xx,yy)});c.stroke();c.restore()}
c.fillStyle='#71877d';c.font='11px system-ui';c.fillText('−'+duration.toLocaleString('cs-CZ',{maximumFractionDigits:1})+' s',left,h-4);c.fillText('nyní',right-30,h-4);
}
math('rod-legend-b','B_1/(1\\,\\mathrm T)');math('rod-legend-psi','\\Psi/(0{,}16\\,\\mathrm{Wb})');math('rod-legend-u','u/('+fmt(voltageScale,3)+'\\,\\mathrm V)');}

const formulaNodes=[...panel.querySelectorAll('.rod-relations [data-rod-tex]')],originalFormula=formulaNodes.map(n=>n.dataset.rodTex);
function configureMode(){const fieldMode=movingField();panel.querySelectorAll('[data-rod-experiment]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.rodExperiment==='field')===fieldMode)));while(note.childNodes.length>1)note.lastChild.remove();note.append(document.createTextNode(fieldMode?' Ionty drží v mřížce. Ideální voltmetr neodebírá proud. Posuny nábojů jsou zvětšené a odezva zpomalená.':' Ionty drží v mřížce. Po zastavení napětí zaniká. Odezva je zpomalená; připojení voltmetru je schematické.'));panel.querySelector('.rod-heading h2').textContent=fieldMode?'Cívka v prostorově sinusovém poli':'Jedna cívková strana v homogenním poli';panel.querySelector('.rod-heading .rod-note').textContent=fieldMode?'Plný krok · čela mimo pole':'Pohyb vodiče · oddělení nábojů';slider.closest('label').querySelector('span').textContent='Poloha vodiče · pole stojí';$('rod-legend-b').hidden=$('rod-legend-psi').hidden=!fieldMode;const formulas=fieldMode?originalFormula:['u_i=Blv','\\mathbf F_m=-e(\\mathbf v\\times\\mathbf B)','l=0{,}30\\,\\mathrm m'];formulaNodes.forEach((n,i)=>{n.toggleAttribute('data-primary-law',i===(fieldMode?1:0));n.hidden=i>=formulas.length;if(formulas[i])katex.render(formulas[i],n,{throwOnError:false})});const title=panel.querySelector('.rod-graph-title');title.firstChild.textContent=fieldMode?'Indukce · tok · napětí ':'Napětí vodiče ';}
$('rod-induction').oninput=()=>{B=+$('rod-induction').value;draw()};$('rod-field-speed').oninput=draw;$('rod-motion-mode').onchange=()=>{$('rod-reset').click();$('rod-position').closest('label').hidden=movingField();$('rod-field-speed').closest('label').hidden=!movingField();$('rod-reset').textContent=movingField()?'Výchozí fáze':'Vycentrovat';configureMode();$('rod-force-note').textContent=movingField()?'Modré šipky: elektrická síla na elektrony; cívka stojí.':'Růžová šipka: magnetická síla přesouvá elektrony k jednomu konci vodiče.';draw()};$('rod-reset').onclick=()=>{slider.value=50;x=.5;fieldPhase=0;v=u=qL=qR=time=0;history.length=0;graphTime=0;graphLast=0;meterRange=1.2;draw()};function tick(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;if(!panel.hidden){const steps=Math.max(1,Math.ceil(dt/.008));for(let k=0;k<steps;k++){const h=dt/steps,target=+slider.value/100;if(movingField()){v=+$('rod-field-speed').value;fieldPhase=(fieldPhase+h*v*420+1920)%1920}else{v+=h*(36*(target-x)-10*v);x+=h*v;if(x<0||x>1){x=Math.max(0,Math.min(1,x));v=0}}const f=sample(),relax=1-Math.exp(-h/.3);qL+=(f.bL*L*relativeSpeed()-qL)*relax;qR+=(f.bR*L*relativeSpeed()-qR)*relax;u=qL-qR}if(Math.abs(v)>.015||Math.abs(u)>.003)time+=dt;else time=0;draw();if(t-lastDraw>33){recordGraph(dt+(t-lastDraw)/1000);lastDraw=t}}requestAnimationFrame(tick)}panel.querySelectorAll('[data-rod-experiment]').forEach(b=>b.onclick=()=>{if($('rod-motion-mode').value===b.dataset.rodExperiment)return;$('rod-motion-mode').value=b.dataset.rodExperiment;$('rod-motion-mode').onchange()});button?.click();$('rod-motion-mode').onchange();draw();requestAnimationFrame(tick);
})();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeMotionalRod,{once:true});else initializeMotionalRod();
