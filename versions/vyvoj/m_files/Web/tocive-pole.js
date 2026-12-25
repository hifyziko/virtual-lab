/* Ideal multipole phase-space model. Unit modal coupling; not a winding-geometry solver. */
(function(root){
const T=2*Math.PI;
function axes(m){if(!Number.isSafeInteger(m)||m<1||m>1000)throw Error('Fázeusí být celé číslo 1 až 1000.');return Array.from({length:m},(_,k)=>k*(m===2?Math.PI/2:T/m))}
function compute(s,theta){const nu=s.nu??1,alpha=axes(s.m),curr=alpha.map(()=>0),parts=alpha.map(()=>[0,0]);let plus=[0,0],minus=[0,0];const offsets=s.offsets?JSON.parse(s.offsets):null;const gains=s.gains?JSON.parse(s.gains):null;const harmonics=s.harmonics?JSON.parse(s.harmonics):(s.mix?[[1,1,0],[5,.25,0],[7,.15,0]]:[[s.mu,1,s.phi]]);
for(const [mu,amp,phi=0] of harmonics)alpha.forEach((a,k)=>{const gain=gains?(gains[k]??1):(k===s.phase-1?s.gain:1),delta=(offsets?(offsets[k]??0):(k===s.phase-1?s.delta:0))*Math.PI/180,psi=mu*(theta-a)+phi*Math.PI/180+delta,A=amp*gain;curr[k]+=A*Math.cos(psi);plus[0]+=.5*A*Math.cos(nu*a+psi);plus[1]+=.5*A*Math.sin(nu*a+psi);minus[0]+=.5*A*Math.cos(nu*a-psi);minus[1]+=.5*A*Math.sin(nu*a-psi)});
alpha.forEach((a,k)=>{parts[k]=[curr[k]*Math.cos(nu*a),curr[k]*Math.sin(nu*a)]});return {alpha,curr,parts,plus,minus,total:parts.reduce((r,v)=>[r[0]+v[0],r[1]+v[1]],[0,0])}}

// Independent real DFT planes. Odd m: odd pole representatives (1,3,...,m-2).
// Even m: canonical 1..m/2-1 planes plus the one-dimensional Nyquist mode.
function orders(m){axes(m);if(m<=2)return [1];return m%2?Array.from({length:(m-1)/2},(_,k)=>2*k+1):Array.from({length:m/2},(_,k)=>k+1)}
function preferred(m,mu){const list=orders(m),r=((Math.round(mu)%m)+m)%m;return list.find(q=>q%m===r||q%m===(m-r)%m)||1}
function field(s,theta){const base=compute({...s,nu:1},theta),planes=orders(s.m).map(nu=>{let re=0,im=0;base.curr.forEach((i,k)=>{re+=i*Math.cos(nu*base.alpha[k]);im+=i*Math.sin(nu*base.alpha[k])});return {nu,total:[re,im],degenerate:s.m>2&&s.m%2===0&&nu===s.m/2}});const common=base.curr.reduce((a,b)=>a+b,0)/s.m;return {planes,common,curr:base.curr}}
function poleVectors(q){const r=Math.hypot(...q.total),angle=Math.atan2(q.total[1],q.total[0])/q.nu;return Array.from({length:q.nu},(_,k)=>{const a=angle+2*Math.PI*k/q.nu;return [r*Math.cos(a),r*Math.sin(a)]})}
function phaseShape(m,x){if(m<=2)return Math.cos(x);const L=Math.floor(m/2);if(m%2){const d=Math.sin(x);return Math.abs(d)<1e-10?L*Math.cos(x):Math.sin(2*L*x)/(2*d)}const d=Math.sin(x/2);return Math.abs(d)<1e-10?L:Math.sin(L*x/2)*Math.cos((L+1)*x/2)/d}
function wave(field,x){return field.planes.reduce((v,p)=>v+p.total[0]*Math.cos(p.nu*x)+p.total[1]*Math.sin(p.nu*x),0)}
root.RotatingField={axes,compute,orders,preferred,field,wave,phaseShape,poleVectors};if(typeof module!=='undefined')module.exports=root.RotatingField;
})(globalThis);
if(typeof Lab!=='undefined')Lab.register({id:'tocive-pole',title:'Točivé pole',mount(app){
const C=Lab,M=RotatingField;
const phaseColors=['#b64430','#007965','#315eac','#943d76','#8c510e','#41723d'];
const colors=k=>phaseColors[k]||`hsl(${(k*137.508+5)%360} 65% 36%)`;
const ink='#173344',muted='#496672',grid='#d5e5e0',forward='#007965',backward='#bd482e';
const defaults={m:3,nu:1,autoPlane:true,mechanical:true,showPhases:true,mu:1,phi:0,phase:2,gain:1,delta:0,mix:false,harmonics:'[[1,1,0]]',selected:0,gains:'{}',offsets:'{}',t:0,periods:0};
// Reserve most of the track for counts where individual phase traces can be followed.
const phaseCountAt=position=>position<=36?position:Math.round(36*Math.pow(1000/36,(position-36)/24));
const phasePositionFor=count=>count<=36?count:Math.round(36+24*Math.log(count/36)/Math.log(1000/36));
function syncPhaseCount(ctx){
 const range=ctx.$('phase-count-range'),count=ctx.state.m;
 range.value=phasePositionFor(count);
 range.setAttribute('aria-valuetext',String(count));
 ctx.$('phase-count-value').textContent=count;
}
function setPhaseCount(ctx,count){
 const s=ctx.state;
 if(s.m===count)return;
 s.m=count;s.phase=Math.min(s.phase,count);
 sync(ctx);ctx.$('example').value=0;ctx.dirty();
}
const controls=s=>'<div class="rf-primary">'+C.control('Počet fází','phase-count-range','<div class="rf-phase-count"><input type="range" id="phase-count-range" min="1" max="60" step="1" value="'+phasePositionFor(s.m)+'"><output id="phase-count-value" for="phase-count-range">'+s.m+'</output></div>')+C.control('Pólový řád','nu',C.select('nu',M.orders(s.m).map(q=>[q,'p = '+q+' ('+2*q+' pólů)']),s.nu))+C.check('autoPlane','Detail dle harmonické',s.autoPlane)+C.check('showPhases','Příspěvky fází',s.showPhases)+C.control('Příklad','example',C.select('example',[[0,'Vlastní / základní'],[1,'Jednofázové pole'],[2,'Dvoufázové pole'],[3,'Třífázové pole'],[4,'Zeslabená fáze'],[5,'5. harmonická (3 fáze)'],[6,'Součet 1 + 5 + 7 (3 fáze)'],[7,'5 fází · 3. harmonická'],[8,'5 fází · současně 1 + 3'],[9,'9 fází · současně 1 + 3 + 5']],0))+'</div><div class="rf-editors"><section class="rf-harmonics"><div class="rf-editor-heading"><h2>Složení harmonických</h2><select id="rf-harm-page" class="rf-page" aria-label="Skupina harmonických" hidden></select></div><div id="harmonic-editor">'+table(s)+'</div><div class="rf-editor-buttons"><button type="button" id="add-harmonic">+ Přidat harmonickou</button> <button type="button" id="remove-harmonic">− Odebrat vybranou</button></div></section><section class="rf-phases"><div class="rf-editor-heading"><h2>Nastavení fází</h2><select id="rf-phase-page" class="rf-page" aria-label="Skupina fází" hidden></select></div><div id="phase-amplitudes">'+phaseControls(s)+'</div><button type="button" id="equalize-phases">Srovnat fáze — A = 1, δ = 0°</button></section></div>';
function phaseControls(s,start=0,size=3){const gains=JSON.parse(s.gains),offsets=JSON.parse(s.offsets);return Array.from({length:Math.min(size,s.m-start)},(_,i)=>start+i).map(k=>'<div class="rf-phase" style="color:'+colors(k)+';accent-color:'+colors(k)+'"><strong style="grid-row:span 2">Fáze '+(k+1)+'</strong><span>A</span><input type="range" data-range-stops="0.5 1" id="phase-amp-'+k+'" aria-label="Amplituda MMF fáze '+(k+1)+'" min="0" max="2" step="0.001" value="'+(gains[k]??1)+'" style="width:100%;min-width:0"><output id="phase-value-'+k+'" style="min-width:3em">'+(gains[k]??1).toFixed(2)+'</output><span>δ</span><input type="range" data-range-stops="-90 0 90" id="phase-shift-'+k+'" aria-label="Fázový posun fáze '+(k+1)+'" min="-180" max="180" step="0.1" value="'+(offsets[k]??0)+'"><output id="shift-value-'+k+'">'+(offsets[k]??0)+'°</output></div>').join('')}
const harmonicSettings=[
 {label:'Řád',slider:'order-slider',min:0,max:100,sliderMax:20,step:.1,stops:'1 3 5 7 11 13'},
 {label:'Amplituda',slider:'amp-slider',min:0,max:10,step:.001,stops:'0.25 0.5 1'},
 {label:'Posun',slider:'shift-slider',min:-360,max:360,step:1,stops:'-270 -180 -90 0 90 180 270'}
];
function table(s){
 const rows=JSON.parse(s.harmonics).map((harmonic,i)=>{
  const cells=harmonic.map((value,k)=>{
   const {label,slider:id,min,max,sliderMax=max,step,stops}=harmonicSettings[k];
   const field=`data-harmonic-row="${i}" data-harmonic-column="${k}" aria-label="${label} harmonické ${i+1}" min="${min}" step="${step}"`;
   const number=`<input type="number" id="harm-${i}-${k}" max="${max}" value="${value}" ${field}>`;
   const slider=`<input type="range" id="${id}-${i}" max="${sliderMax}" value="${Math.min(value,sliderMax)}" data-range-stops="${stops}" ${field}>`;
   return '<td>'+number+slider+'</td>';
  }).join('');
  return `<tr><td><input type="radio" name="harmonic-row" id="hselect-${i}" aria-label="Vybrat harmonickou ${i+1}" ${i===s.selected?'checked':''}></td>${cells}</tr>`;
 }).join('');
 return '<table><thead><tr><th scope="col">Vybrat</th><th scope="col">Řád μ</th><th scope="col" title="Relativní amplituda magnetomotorického napětí">Amplituda</th><th scope="col">Posun [°]</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
// The model keeps every phase. Only mount the current page of sliders.
function refreshPages(ctx,selectLast=false){
 const size=document.documentElement.classList.contains('telefon')?1:3;
 const harmonics=[...ctx.$('harmonic-editor').querySelectorAll('tbody>tr')];
 for(const [id,length] of [['rf-phase-page',ctx.state.m],['rf-harm-page',harmonics.length]]){
  const select=ctx.$(id),phases=id==='rf-phase-page',count=Math.max(1,Math.ceil(length/size));
  const first=selectLast&&!phases?ctx.state.selected:(Number(select.value)||0)*Number(select.dataset.size||size);
  const page=Math.min(count-1,Math.floor(first/size));
  select.dataset.size=size;
  select.hidden=false;
  select.disabled=count===1;
  select.replaceChildren(...Array.from({length:count},(_,i)=>{
   const a=i*size+1,b=Math.min((i+1)*size,length);
   return new Option(a===b?(phases?'Fáze ':'Řádek ')+a:a+'–'+b,i);
  }));
  select.value=page;
  const show=()=>{
   const start=Number(select.value)*size;
   if(phases)ctx.$('phase-amplitudes').innerHTML=phaseControls(ctx.state,start,size);
   else harmonics.forEach((row,i)=>row.toggleAttribute('data-rf-offpage',i<start||i>=start+size));
  };
  select.onchange=show;show();
 }
}
function syncPlane(ctx){
 const s=ctx.state,h=JSON.parse(s.harmonics)[s.selected],orders=M.orders(s.m);
 s.mu=h[0];s.phi=h[2];
 if(s.autoPlane)s.nu=M.preferred(s.m,s.mu);
 if(!orders.includes(s.nu))s.nu=1;
 ctx.$('nu').value=s.nu;
}
function sync(ctx){const s=ctx.state;ctx.$('nu').innerHTML=M.orders(s.m).map(q=>'<option value="'+q+'">p = '+q+' ('+2*q+' pólů)</option>').join('');syncPlane(ctx);ctx.$('autoPlane').checked=s.autoPlane;ctx.$('showPhases').checked=s.showPhases;syncPhaseCount(ctx);ctx.$('harmonic-editor').innerHTML=table(s);ctx.$('remove-harmonic').disabled=JSON.parse(s.harmonics).length===1;refreshPages(ctx)}
function changeHarmonic(ctx,el,harmonics){
 const row=+el.dataset.harmonicRow,column=+el.dataset.harmonicColumn;
 harmonics[row][column]=+el.value;
 ctx.state.harmonics=JSON.stringify(harmonics);
 const partner=el.type==='range'?'harm-'+row+'-'+column:harmonicSettings[column].slider+'-'+row;
 ctx.$(partner).value=el.value;
 syncPlane(ctx);
 ctx.$('example').value=0;
}
function layout(ctx){
 const w=ctx.app.querySelector('.workspace'),bar=w.querySelector('.controls'),transport=document.createElement('div');
 w.classList.add('rf-workspace');transport.className='rf-transport';ctx.$('time').dataset.rangeStops='90 180 270';
 transport.append(ctx.$('play'),ctx.$('time').closest('.control'),ctx.$('tempo').closest('.control'),ctx.$('reset'));bar.prepend(transport);
 ctx.$('phase-count-range').addEventListener('keydown',e=>{
  const offset={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
  if(!offset)return;
  e.preventDefault();
  setPhaseCount(ctx,Math.max(1,Math.min(1000,ctx.state.m+offset)));
 });
}
function drawnVector(p,x,y,u,v,color,width){
 const {c,X,Y}=p,startX=X(x),startY=Y(y),dx=X(x+u)-startX,dy=Y(y+v)-startY;
 const length=Math.hypot(dx,dy);
 if(length<1)return;
 const head=Math.min(length*.48,8+width*1.6),shoulder=head*.43,shaft=Math.min(width/2,shoulder*.65);
 // Draw the shaft and tip as one filled path, with the tip at the true endpoint.
 c.save();c.translate(startX,startY);c.rotate(Math.atan2(dy,dx));c.beginPath();
 c.moveTo(0,-shaft);c.lineTo(length-head,-shaft);c.lineTo(length-head,-shoulder);
 c.lineTo(length,0);c.lineTo(length-head,shoulder);c.lineTo(length-head,shaft);
 c.lineTo(0,shaft);c.closePath();
 c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.fillStyle=color;c.fill();c.restore();
}
function diagramLabel(p,x,y,label,color,badge=false){
 const {c,X,Y}=p;
 c.save();c.font=(globalThis.HiFyzikoTokens?.font('body','medium','strong','system')??'600 15px system-ui');c.textAlign='center';c.textBaseline='middle';
 let px=X(x),py=Y(y);
 if(badge){
  const width=Math.max(29,c.measureText(label).width+14);
  px=Math.max(width/2+3,Math.min(p.w-width/2-3,px));py=Math.max(14,Math.min(p.h-14,py));
  c.beginPath();c.roundRect(px-width/2,py-11,width,22,6);
  c.fillStyle='#fff';c.fill();c.strokeStyle=grid;c.lineWidth=1;c.stroke();
 }
 c.fillStyle=color;c.fillText(label,px,py);c.restore();
}
function phaseAxisLabel(p,angle,k,value){
 const ux=-Math.sin(angle),uy=Math.cos(angle),sign=value<0?-1:1;
 const gap=18/(p.X(1)-p.X(0));
 // Move sideways from the shaft so the phase label can be read under the resultant.
 diagramLabel(p,ux*(value+gap*sign)+uy*gap,uy*(value+gap*sign)-ux*gap,'F'+(k+1),colors(k),true);
}
function dial(p,x,y,radius,fill,ticks=false){
 const {c,X,Y}=p,R=Math.abs(X(x+radius)-X(x));
 c.save();c.translate(X(x),Y(y));
 c.beginPath();c.arc(0,0,R,0,2*Math.PI);c.fillStyle=fill;c.fill();
 c.strokeStyle='#bed2cf';c.lineWidth=1;c.stroke();
 if(ticks){
  c.beginPath();
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,depth=k%3===0?8:4;
   c.moveTo((R-depth)*Math.cos(a),(R-depth)*Math.sin(a));
   c.lineTo(R*Math.cos(a),R*Math.sin(a));
  }
  c.stroke();
 }
 c.restore();
}
function referenceAxes(p,radius){
 const px=1/(p.X(1)-p.X(0)),py=1/(p.Y(0)-p.Y(1));
 p.line([-radius,radius],[0,0],grid,1);
 p.line([0,0],[-radius,radius],grid,1);
 diagramLabel(p,19*px,radius-15*py,'Re',muted);
 diagramLabel(p,-radius+16*px,15*py,'Im',muted);
}
function vectorPlot(ctx,index,xlim,ylim){
 const canvas=ctx.canvases[index],r=canvas.getBoundingClientRect(),logical=!!canvas.closest?.('[data-winding-viewport]'),w=logical?canvas.clientWidth:r.width,h=logical?canvas.clientHeight:r.height,ratio=Math.max(1,w-32)/Math.max(1,h-32),dx=xlim[1]-xlim[0],dy=ylim[1]-ylim[0];
 if(dx/dy<ratio){const mid=(xlim[0]+xlim[1])/2;xlim=[mid-dy*ratio/2,mid+dy*ratio/2]}else{const mid=(ylim[0]+ylim[1])/2;ylim=[mid-dx/ratio/2,mid+dx/ratio/2]}
 return C.chart(canvas,xlim,ylim,'','',{bare:true});
}
C.mount(app,{init(ctx){layout(ctx);ctx.$('equalize-phases').onclick=()=>{ctx.state.gains='{}';ctx.state.offsets='{}';refreshPages(ctx);ctx.$('example').value=0;ctx.dirty()};ctx.$('add-harmonic').onclick=()=>{const s=ctx.state,h=JSON.parse(s.harmonics);h.push([Math.max(...h.map(v=>v[0]))+2,.2,0]);s.selected=h.length-1;s.harmonics=JSON.stringify(h);ctx.$('example').value=0;sync(ctx);refreshPages(ctx,true);ctx.dirty()};ctx.$('remove-harmonic').onclick=()=>{const s=ctx.state,h=JSON.parse(s.harmonics);if(h.length<2)return;h.splice(s.selected,1);s.selected=Math.min(s.selected,h.length-1);s.harmonics=JSON.stringify(h);ctx.$('example').value=0;sync(ctx);ctx.dirty()};sync(ctx)},num:'01',title:'Točivé pole',defaults,controls,rate:25,timeLabel:'Čas v periodě',timeFormat:s=>(s.t/360).toFixed(2).replace('.',',')+' T₁',advance(ctx,dt,rate){
 const s=ctx.state,next=s.t+dt*rate;
 s.periods+=Math.floor(next/360);
 s.t=next%360;
},
help:'<div><h3>Obecný počet fází a více pólových složek</h3><p>Každý okamžitý proud se rozkládá do všech nezávislých rovin soustavy. V jedné rovině počítáme Zₚ = Σ iₖ exp(jpαₖ). Nulový výsledek v jedné rovině neznamená nulové pole v ostatních. Výsledné pole skládáme až po obvodu: F(x,t) = Σₚ Re[Zₚ(t) exp(−jpx)]. Vektory různých pólových složek se přímo nesčítají.</p><p>Pro liché m používáme nezávislé liché pólové představitele p = 1, 3, …, m−2. Například pět fází má roviny p=1 a p=3; devět fází p=1,3,5,7. Pro sudé m používáme kanonické řády 1 až m/2; poslední je jednorozměrná pulzující složka. Jedna fáze pulzuje, dvě mají osy po 90°. Nulová složka je hlášena odděleně.</p><p>Volba detailu mění pouze vektorové grafy. Prostorový graf vždy obsahuje všechny pólové složky. Automatický detail sleduje vybraný řádek harmonických.</p></div><div><h3>Rychlost a význam amplitud</h3><p>Barvy proudových průběhů označují jednotlivé fáze a graf pokrývá poslední základní periodu. Nula na časové ose označuje okamžik odečtu. Vlevo nahoře jsou elektrické fázové vektory a jejich výslednice v rovině vybraného p. Elektrický úhel je p-krát větší než mechanický. Dole vlevo jsou dlouhé mechanické pólové osy vedené ze středu. V grafu Rotace a souměrné složky jsou mechanické póly vlevo, elektrická sousledná a zpětná složka vpravo. Fázové barvy jsou stejné ve všech grafech; u více než čtyř fází je jejich klíč nad fázory. Jejich rozdílná rychlost je dána převodem úhlu přes p. Ukazuje p současných kladných pólových os pro každou složku. Pro pět fází a μ=3 má pole p=3, takže mechanický pohyb je stejně rychlý jako pro μ=1, p=1. Elektrická vektorová rovina má p-krát větší úhel. Prostorový graf ukazuje tenké příspěvky fází, čárkované pólové složky a tmavý součet. U jediné aktivní složky se její křivka se součtem překrývá.</p><p>Časový řád μ a pólový řád p nejsou totéž. Jedna kruhová složka má mechanickou rychlost ±μ/p v násobcích základní rychlosti. Při pěti fázích vytváří μ=3 šestipólovou složku p=3: její elektrický vektor běží třikrát rychleji, ale prostorová vlna základní rychlostí. Současné μ=1 a μ=3 proto zůstávají obě viditelné.</p><p>Jde o ideální modální demonstraci s jednotkovou vazbou každé roviny, ne výpočet konkrétního drážkového vinutí. Skutečné amplitudy vyžadují geometrii vinutí, činitele vinutí a magnetický obvod. Model nepředpovídá moment. Pro sudé počty fází jde o kanonický matematický rozklad, nikoli automatické určení pólů libovolně zapojeného vinutí.</p><p>Přidejte harmonické s vlastní amplitudou a posunem, nebo nezávisle měňte amplitudy fází. Srovnat fáze vrací amplitudy na 1 a posuny na 0° a zachovává harmonické i čas. Neceločíselný μ se promítá do více rovin podle explicitního předpisu cos[μ(ω₁t−αₖ)+φ+δₖ].</p><p>Souvislost: <a href="https://doi.org/10.1109/TEC.2022.3183262" target="_blank" rel="noopener">Kalaj a kol.: Multi-Pole Winding Behavior…</a>. Tato demonstrace není úplnou reprodukcí modelu článku.</p></div>',
panels:[{title:'Fázory a výslednice',legend:C.legend('Výslednice',ink)+'<span id="rf-vector-key"></span>'},{title:'Časové průběhy proudů',legend:''},{title:'Rotace a souměrné složky',legend:'<span id="rotation-legend">Šipky = osy kladných pólů · každý kruh = jiný počet pólových párů</span>'},{title:'Výsledné pole po obvodu',legend:C.legend('Součet',ink)+'<span id="pole-legend"></span>'}],extraHTML:'<p id="pole-info" style="margin:8px 0;line-height:1.5" aria-live="polite"></p>',note:'Ideální modální model · jednotkové vazby pólových složek · bez modelu momentu',
change(ctx,id,el){const s=ctx.state;let h=JSON.parse(s.harmonics);if(id==='rf-phase-page'||id==='rf-harm-page')return;if(id==='phase-count-range'){setPhaseCount(ctx,phaseCountAt(+el.value));return}if(id==='showPhases'){s.showPhases=el.checked;return}if(id==='mechanical'){s.mechanical=el.checked;return}if(id==='autoPlane'){s.autoPlane=el.checked;sync(ctx);return}if(id==='nu'){s.nu=+el.value;s.autoPlane=false;ctx.$('autoPlane').checked=false;return}if(el.dataset.harmonicRow!==undefined){changeHarmonic(ctx,el,h);return}if(id.startsWith('phase-shift-')){const k=+id.slice(12),offsets=JSON.parse(s.offsets);offsets[k]=+el.value;s.offsets=JSON.stringify(offsets);ctx.$('shift-value-'+k).textContent=el.value+'°';ctx.$('example').value=0;return}if(id.startsWith('phase-amp-')){const k=+id.slice(10),gains=JSON.parse(s.gains);gains[k]=+el.value;s.gains=JSON.stringify(gains);ctx.$('phase-value-'+k).textContent=(+el.value).toFixed(2);ctx.$('example').value=0;return}if(id==='example'){Object.assign(s,defaults);const v=+el.value;if(v===1){s.m=1;s.phase=1}if(v===2)s.m=2;if(v===4)s.gains='{"1":0.3}';if(v===5)s.harmonics='[[5,1,0]]';if(v===6)s.harmonics='[[1,1,0],[5,0.25,0],[7,0.15,0]]';if(v===7){s.m=5;s.harmonics='[[3,1,0]]'}if(v===8){s.m=5;s.harmonics='[[1,1,0],[3,0.4,0]]'}if(v===9){s.m=9;s.harmonics='[[1,1,0],[3,0.4,0],[5,0.2,0]]'}sync(ctx);return}if(id.startsWith('hselect-')){s.selected=+id.split('-')[1];sync(ctx);return}if(id==='mu'||id==='phi'){h[s.selected][id==='mu'?0:2]=+el.value;s.harmonics=JSON.stringify(h);sync(ctx)}else s[id]=+el.value;ctx.$('example').value=0},reset(ctx){sync(ctx);ctx.$('example').value=0},
draw(ctx){
 const s=ctx.state,theta=(360*s.periods+s.t)*Math.PI/180,d=M.compute(s,theta),all=M.field(s,theta);
 const harmonics=JSON.parse(s.harmonics),visible=Math.min(s.m,12);
 const amplitude=harmonics.reduce((a,h)=>a+Math.abs(h[1]),0)*Math.max(1,...Object.values(JSON.parse(s.gains)));
 const hist=C.linspace(theta-2*Math.PI,theta,Math.max(181,Math.ceil(Math.max(...harmonics.map(h=>h[0]))*24)+1));
 const samples=hist.map(t=>M.compute(s,t));
 const angles=C.linspace(0,360,Math.max(361,Math.max(...M.orders(s.m))*24+1));
 const peak=Math.max(amplitude,...samples.map(v=>Math.hypot(...v.total)),.1),lim=peak*1.22;
 const dialLimit=peak*1.04;
 let p=vectorPlot(ctx,0,[-dialLimit,dialLimit],[-dialLimit,dialLimit]);
 if(p){
  dial(p,0,0,peak,'#f3f8f6',true);
  referenceAxes(p,peak);
  p.line(samples.map(v=>-v.total[1]),samples.map(v=>v.total[0]),'#86aaa2',1.4,[4,3]);
  for(let k=0;k<visible;k++){
   const angle=s.nu*d.alpha[k],x=amplitude*Math.sin(angle),y=amplitude*Math.cos(angle);
   p.line([x,-x],[-y,y],grid,1);
  }
  for(let k=0;k<visible;k++)drawnVector(p,0,0,-d.parts[k][1],d.parts[k][0],colors(k),visible>4?2:2.8);
  drawnVector(p,0,0,-d.total[1],d.total[0],ink,4.2);
  p.dot(0,0,ink,2.4);
  if(visible<=4)for(let k=0;k<visible;k++){
   if(Math.abs(d.curr[k])>1e-8)p.dot(-d.parts[k][1],d.parts[k][0],colors(k),3);
   phaseAxisLabel(p,s.nu*d.alpha[k],k,d.curr[k]);
  }
 }
 ctx.$('rf-vector-key').innerHTML=visible>4?Array.from({length:visible},(_,k)=>C.legend('F'+(k+1),colors(k))).join(''):'';
 const currentLimit=Math.max(1.2,amplitude*1.2);
 p=ctx.chart(1,[-1,0],[-currentLimit,currentLimit],'Čas [T₁]','i / Iref');
 if(p){
  const times=hist.map(t=>(t-theta)/(2*Math.PI));
  const currents=Array.from({length:visible},(_,k)=>samples.map(v=>v.curr[k]));
  if(visible<=4)currents.forEach((ys,k)=>ChartUnderlight.canvas(p,times,ys,colors(k)));
  currents.forEach((ys,k)=>p.line(times,ys,colors(k),visible<=4?2.3:1.55));
 }

 const compact=!!ctx.canvases[2].closest?.('[data-compact-frame]');
 p=vectorPlot(ctx,2,[-3.1,3.1],compact?[-1.13,1.13]:[-1.55,1.55]);
 if(p){
  const moving=all.planes.filter(q=>Math.hypot(...q.total)>1e-8).slice(0,6),cx=-1.65,ox=1.4;
  const circle=C.linspace(0,2*Math.PI,121);
  for(const x of [cx,ox]){
   dial(p,x,0,1.05,'#f3f8f6',true);
   p.line([x-1.05,x+1.05],[0,0],grid,1);
   p.line([x,x],[-1.05,1.05],grid,1);
  }
  moving.forEach((q,index)=>{
   const R=.9-index*.1;
   p.line(circle.map(t=>cx+R*Math.cos(t)),circle.map(t=>R*Math.sin(t)),'#9fb5b0',1,[3,4]);
  });
  moving.forEach((q,index)=>{
   const R=.9-index*.1,angle=Math.atan2(q.total[1],q.total[0])/q.nu;
   for(let k=0;k<q.nu;k++){
    const t=angle+2*Math.PI*k/q.nu;
    drawnVector(p,cx,0,(R+.08)*Math.cos(t),(R+.08)*Math.sin(t),colors(q.nu),3);
   }
  });
  const plus=[-d.plus[1],d.plus[0]],minus=[-d.minus[1],d.minus[0]],total=[-d.total[1],d.total[0]];
  const scale=.82/Math.max(1,Math.hypot(...plus),Math.hypot(...minus),Math.hypot(...total));
  for(const [v,color,dir] of [[plus,forward,1],[minus,backward,-1]]){
   const r=Math.hypot(...v)*scale;
   if(r<1e-6)continue;
   const arc=C.linspace(.35,.35+dir*2*Math.PI,100);
   p.line(arc.map(a=>ox+r*Math.cos(a)),arc.map(a=>r*Math.sin(a)),color,1.3,[4,4]);
   const a=.35+dir*.65;
   drawnVector(p,ox+r*Math.cos(a),r*Math.sin(a),-dir*.12*Math.sin(a),dir*.12*Math.cos(a),color,2);
  }
  p.line([ox+plus[0]*scale,ox+total[0]*scale],[plus[1]*scale,total[1]*scale],backward,1,[3,3]);
  drawnVector(p,ox,0,plus[0]*scale,plus[1]*scale,forward,3);
  drawnVector(p,ox,0,minus[0]*scale,minus[1]*scale,backward,3);
  drawnVector(p,ox,0,total[0]*scale,total[1]*scale,ink,3.8);
  p.dot(cx,0,ink,2.3);p.dot(ox,0,ink,2.3);
  if(!compact){
   diagramLabel(p,cx,1.25,'Mechanická rotace',ink);
   diagramLabel(p,ox,1.25,'Elektrické složky',ink);
   diagramLabel(p,cx,-1.25,'Úhel = elektrický úhel / p',muted);
   diagramLabel(p,ox,-1.25,'F+ '+Math.hypot(...plus).toFixed(2)+' · F− '+Math.hypot(...minus).toFixed(2),muted);
  }
 }
 ctx.$('rotation-legend').innerHTML=C.legend('Sousledná F+',forward)+C.legend('Zpětná F−',backward)+C.legend('Výslednice',ink)+'<span class="rf-pole-order">p = '+s.nu+'</span>';
 const active=all.planes.filter(q=>Math.hypot(...q.total)>1e-8);
 const sumLimit=Math.max(lim,active.reduce((v,q)=>v+Math.hypot(...q.total),0)*1.1);
 p=ctx.chart(3,[0,360],[-sumLimit,sumLimit],'Mechanický úhel po obvodu [°]','F [rel.]');
 if(p){
  const result=angles.map(a=>M.wave(all,a*Math.PI/180));
  ChartUnderlight.canvas(p,angles,result,ink);
  if(s.showPhases)for(let k=0;k<visible;k++){
   p.line(angles,angles.map(a=>d.curr[k]*M.phaseShape(s.m,a*Math.PI/180-d.alpha[k])),colors(k),1.25);
  }
  active.forEach(q=>p.line(angles,angles.map(a=>q.total[0]*Math.cos(q.nu*a*Math.PI/180)+q.total[1]*Math.sin(q.nu*a*Math.PI/180)),colors(q.nu),2,[6,4]));
  p.line(angles,result,ink,2.8);
 }
 ctx.$('pole-legend').innerHTML=(s.showPhases&&!compact&&visible<=4?Array.from({length:visible},(_,k)=>C.legend('F'+(k+1),colors(k))).join(''):'')+active.slice(0,12).map(q=>C.legend(2*q.nu+' pólů',colors(q.nu))).join('');
 ctx.$('pole-info').textContent='Elektrický detail: '+2*s.nu+(compact?' pólů. ':' pólů. Prostorový graf: součet všech nezávislých pólových složek. ')+(active.length?active.slice(0,12).map(q=>2*q.nu+' pólů: |F| = '+Math.hypot(...q.total).toFixed(3)).join(' · '):'V tomto okamžiku je součet nulový.')+(Math.abs(all.common)>1e-8&&s.m>2?' · Přítomna nulová složka proudů (nezobrazuje se jako točivé pole).':'');
 ctx.$('status').textContent=`m = ${s.m} · detail p = ${s.nu} · osy po ${s.m===1?'—':(s.m===2?90:360/s.m).toFixed(2)+'°'} · |F detailu| = ${Math.hypot(...d.total).toFixed(3)} · |F+| = ${Math.hypot(...d.plus).toFixed(3)} · |F−| = ${Math.hypot(...d.minus).toFixed(3)}${s.m>12?' · zobrazeno 12 fází, součet ze všech '+s.m:''} · μ = ${harmonics.map(h=>h[0]).join(' + ')}`;
}});
}});
