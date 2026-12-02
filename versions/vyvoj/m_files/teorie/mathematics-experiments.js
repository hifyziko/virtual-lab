let selectedRow=1,selectedColumn=-1,phaseMode='phases',sequencePreset='',construction=1;
function presets(){
 const sel=document.createElement('select');sel.setAttribute('aria-label','Výchozí trojice');
 for(const [v,t] of [['','Nastavení fází'],['positive','Sousledná'],['negative','Zpětná'],['zero','Nulová (netočivá)'],['loss','Výpadek A'],['shift','Společný posun'],['mixed','Deformace bez posunu']])sel.add(new Option(t,v));
 sel.value=sequencePreset;
 sel.onchange=()=>{sequencePreset=sel.value;const zero=M.z(),one=M.z(1),choices={positive:[zero,one,zero],negative:[zero,zero,one],zero:[one,zero,zero],shift:[M.z(.5),one,zero],mixed:[zero,one,M.z(.45)],loss:[zero,one,zero]};
 if(!choices[sel.value])return;const abc=M.phases(choices[sel.value]);if(sel.value==='loss')abc[0]=zero;
 abc.forEach((v,i)=>{s['ABC'[i]]=M.abs(v);s[['p','q','r'][i]]=(M.arg(v)||0)*180/Math.PI});setup()};$('controls').prepend(sel)
}
function experimentControls(){
 if(moduleId==='operace'&&card===2){
  const presets=document.createElement('div');presets.className='factor-presets';document.getElementById('controls').append(presets);
  for(const [caption,re] of [['× 2',2],['× 0,5',.5],['× (−1)',-1]]){const factor=button(caption,()=>{s.u=re;s.v=0;construction=1;draw()});factor.setAttribute('aria-label',caption);factor.innerHTML=typesetPlot('\\times '+(re<0?'(-1)':texDecimal(re)));presets.append(factor)}
 }
 if(moduleId==='operace'&&card<5){
 const el=document.createElement('label');el.textContent='Konstrukce';const r=document.createElement('input');Object.assign(r,{type:'range',min:0,max:1,step:.01,value:construction});r.className='construction';r.oninput=()=>{stop();construction=Number(r.value);draw()};el.append(r);$('controls').append(el)
 }
 if(moduleId==='slozky'){
 if(card!==6)presets();
 if(card===6){
  const caption=()=>s.fieldView==='phases'?'Složit ze souměrných složek':'Složit z polí tří fází';
  const toggle=button(caption(),()=>{
   s.fieldView=s.fieldView==='phases'?'sequences':'phases';
   toggle.textContent=caption();draw()
  });
  toggle.id='fieldComposition';
  enableWaveEditing()
 }
 if(card===2||card===3){const el=document.createElement('label');el.textContent='Pootočení';const r=document.createElement('input');Object.assign(r,{type:'range',min:0,max:1,step:.01,value:construction});r.className='construction';r.oninput=()=>{stop();construction=Number(r.value);draw()};el.append(r);$('controls').append(el)}
 if(card===4)button('Další člen matice',()=>{
  if(selectedColumn===2)selectedColumn=-1;
  else if(selectedColumn<0){selectedColumn=0}
  else selectedColumn++;
  draw()
 }).id='matrix-next';
 if(card===4)button('Přizpůsobit osy',()=>{matrixViewport=null;draw()}).id='matrix-fit';
 if(card===5){
  const caption=()=>phaseMode==='phases'?'Nastavovat složky':'Nastavovat fáze';
  const toggle=button(caption(),()=>{
   phaseMode=phaseMode==='phases'?'components':'phases';
   configureReconstruction();toggle.textContent=caption();draw()
  });
  toggle.id='reconstruction-mode';configureReconstruction();enableWaveEditing()
 }
 }
}
function constructionPlayback(replay){
 if(moduleId==='slozky')return;
 const control=document.querySelector('input.construction');if(!control)return;
 function advance(v){construction=Math.min(1,v);control.value=construction;draw()}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=moduleId==='operace'&&card<4?2100:moduleId==='slozky'?5000:1800;
 function play(){
  if(construction>=1)advance(0);
  last=performance.now();playButton.textContent='Pozastavit';playButton.setAttribute('aria-pressed','true');
  function tick(t){
   advance(construction+(t-last)/duration);last=t;
   if(construction<1)frame=requestAnimationFrame(tick);else stop()
  }
  frame=requestAnimationFrame(tick)
 }
 const playButton=button('Přehrát',()=>{
  if(frame)return stop();
  stop();
  if(reduced){advance(construction>=1?0:construction+.1);return}
  play()
 });
 playButton.id='play';
 if(replay&&moduleId==='operace'){
  advance(reduced?1:0);
  if(!reduced)play()
 } if(moduleId==='operace'){
  const group=document.createElement('section');group.className='construction-tools';
  group.append(control.parentElement,playButton);
  if(card===3){
   const resetDivisor=button('Do počátku',()=>{stop();s.u=0;s.v=0;draw()});
   resetDivisor.title='Přesunout druhý vektor do počátku';
   group.append(resetDivisor)
  }
  $('controls').append(group);
 }
}
function matrixControls(){
 const host=$('formula'),state=selectedRow+'/'+selectedColumn;
 let panel=host.querySelector('.matrix-panel');
 if(!panel){
  host.replaceChildren();panel=document.createElement('section');panel.className='matrix-panel';
  panel.setAttribute('aria-label','Transformační matice');
  const entry=(row,col,symbol)=>'\\htmlClass{matrix-entry mx-'+row+'-'+(col+1)+'}{'+symbol+'}';
  const column=rows=>'\\begin{pmatrix}'+rows.join('\\\\')+'\\end{pmatrix}';
  const outputs=column(matrixPowers.map((_,r)=>entry(r,-1,'\\overline U_'+r)));
  const coefficients=column(matrixPowers.map((powers,r)=>powers.map((p,c)=>entry(r,c,['1','a','a^2'][p])).join('&')));
  const inputs=column([...('ABC')].map((letter,i)=>'{\\color{'+palette[i]+'}{\\overline U_'+letter+'}}'));
  katex.render(outputs+'=\\dfrac{1}{3}'+coefficients+'\\,'+inputs,panel,{trust:ctx=>ctx.command==='\\htmlClass',strict:'ignore'});
  panel.querySelector('.katex-html').removeAttribute('aria-hidden');
  const grid=document.createElement('section');grid.className='matrix-selection';
  grid.setAttribute('aria-label','Výběr řádku a fáze');
  for(const [i,title] of ['Složka','A','B','C'].entries()){
   const header=document.createElement('strong');header.textContent=title;
   if(i)header.style.color=palette[i-1];grid.append(header)
  }
  matrixPowers.forEach((powers,row)=>{
   [-1,0,1,2].forEach(col=>{
    const cell=panel.querySelector('.katex-html .mx-'+row+'-'+(col+1)),button=document.createElement('button');
    const label=col<0?'U'+'₀₁₂'[row]:'ABC'[col]+' · '+['1','a','a²'][powers[col]];
    button.type='button';button.setAttribute('aria-label',label);button.title=label;
    button.dataset.row=row;button.dataset.col=col;
    button.style.setProperty('--term-color',col<0?palette[3]:palette[col]);
    button.onclick=()=>{selectedRow=row;selectedColumn=col;draw()};
    button.append(...cell.childNodes);cell.append(button);
    const tile=button.cloneNode(false),name=['Nulová','Sousledná','Zpětná'][row];
    if(col<0)tile.textContent=row===0?'Nulová (netočivá)':name;
    else{
     const power=powers[col],degrees=power*120;
     // Each miniature starts on the positive real axis; positive rotation is counterclockwise.
     const arc=['','M22 14 A9 9 0 0 0 8.5 6.21','M22 14 A9 9 0 1 0 8.5 21.79'][power];
     tile.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28"><path d="M13 14h10" stroke="currentColor" opacity=".35"/>'+
      '<path d="'+arc+'" fill="none" stroke="currentColor"/><g transform="rotate('+(-degrees)+' 13 14)"><path d="M13 14h8" stroke="currentColor" stroke-width="1.8"/><path d="m25 14-6-3v6z" fill="currentColor"/></g></svg><span>'+(degrees?'+'+degrees:'0')+'°</span>'
    }
    const description=col<0?(row===0?'Nulová (netočivá)':name)+' složka':name+' složka, fáze '+'ABC'[col]+', otočení o '+(powers[col]*120)+'°';
    tile.setAttribute('aria-label',description);tile.title=description;
    tile.onclick=button.onclick;grid.append(tile)
   })
  });
  const result=document.createElement('div');result.className='matrix-work';
  result.innerHTML='<div class="matrix-equation"></div><div class="matrix-action"></div>';
  host.append(grid,panel,result)
 }
 if(panel.dataset.state===state)return;
 panel.dataset.state=state;
 for(const button of host.querySelectorAll('button[data-row]')){
  const row=Number(button.dataset.row),col=Number(button.dataset.col),active=row===selectedRow;
  button.setAttribute('aria-pressed',String(active&&col===selectedColumn));
  button.classList.toggle('contributing',active&&(col<0||selectedColumn<0||col===selectedColumn))
 }
 const terms=matrixPowers[selectedRow].map((n,i)=>{
  const t=(n?['','a','a^2'][n]+'\\,':'')+'\\overline U_{'+'ABC'[i]+'}';
  return '{\\color{'+(selectedColumn<0||selectedColumn===i?palette[i]:'#627779')+'}{'+t+'}}'
 });
 katex.render('\\overline U_'+selectedRow+'=\\tfrac13\\left('+terms.join('+')+'\\right)',host.querySelector('.matrix-equation'));
 const action=host.querySelector('.matrix-action');
 if(selectedColumn<0){action.textContent='Součet tří příspěvků dělený třemi.';action.style.color=palette[3]}
 else{
  const power=matrixPowers[selectedRow][selectedColumn],phase='Fáze '+'ABC'[selectedColumn];
  action.textContent=power?phase+' se otočí o +'+power*120+'°.':phase+' zachová směr.';
  action.style.color=palette[selectedColumn]
 }
}
function drawWindingField(abc,seq){
 const angle=2*Math.PI,t=s.fieldTime-.25,o=xy(origin);
 const component=(i,t)=>i===1?M.field(seq[1],origin,angle,t):M.field(origin,seq[2],angle,t);
 const forward=component(1,t),backward=component(2,t),field=M.add(forward,backward);
 const axisLength=1.12*Math.max(1,M.abs(seq[1])+M.abs(seq[2]));
 const phaseAxes=[0,1,2].map(i=>M.polar(1,i*angle/3));
 phaseAxes.forEach((axis,i)=>{
  const end=M.scale(axis,axisLength);
  path([M.scale(end,-1),end],palette[i],{'stroke-width':1,'stroke-dasharray':'3 6',opacity:.45});

 });
 path(Array.from({length:121},(_,i)=>M.field(seq[1],seq[2],angle,i/120-.25)),'#869698',{class:'field-locus','stroke-width':1.7});
 const segments=[[o,xy(field)]];
 if(s.fieldView==='phases'){
  let tail=origin;
  abc.forEach((v,i)=>{
   const current=M.instant(v,angle,t),tip=M.scale(phaseAxes[i],2*current/(3*Math.SQRT2));
   const end=M.add(tail,tip),startPx=xy(tail),endPx=xy(end);
   parts.push(ink.arrow(startPx,endPx,palette[i],.95,10,1.4));
   segments.push([startPx,endPx]);
   tail=end
  });
  segments.slice(1).forEach(([start,end],i)=>{
   if(Math.hypot(end[0]-start[0],end[1]-start[1])>3*captionSize().px)operationLabel(start,end,'ABC'[i],palette[i],1.65,-1,segments)
  })
 }else{
  const joint=xy(forward),end=xy(field);
  parts.push(ink.arrow(o,joint,palette[0]),ink.arrow(joint,end,palette[1]));
  if(M.abs(forward)>1e-6)operationLabel(o,joint,'F_1',palette[0]);
  if(M.abs(backward)>1e-6)operationLabel(joint,end,'F_2',palette[1])
 }
 const tip=xy(field);
 parts.push(ink.arrow(o,tip,palette[3],.95,13,2),ink.dot(tip,4,'class="field-tip" fill="'+palette[3]+'" stroke="white"'));
 if(M.abs(field)>1e-5)operationLabel(o,tip,'\\mathbf{F}',palette[3],1.65,-1,segments);
 const major=M.abs(seq[1])+M.abs(seq[2]),minor=Math.abs(M.abs(seq[1])-M.abs(seq[2]));
 value('Dráha hrotu',major<1e-6?'Bod':minor<1e-6?'Úsečka':major-minor<1e-6?'Kružnice':'Elipsa');
 value('Velikost pole |F| / K (A)',fmt(M.abs(field)));
 value('Netočivá složka proudu |I₀| (A)',fmt(M.abs(seq[0])));
 value('Sousledné pole / K (A)',fmt(M.abs(seq[1])));
 value('Zpětné pole / K (A)',fmt(M.abs(seq[2])));
 teach('','Nastav efektivní proud a úhel každé fáze posuvníky. Stejné hodnoty můžeš upravit i přímo v pravém grafu: uchop proudovou křivku nebo její písmeno. Svislým tažením změň amplitudu a vodorovným posuň průběh v čase. Tři dílčí magnetická napětí se vlevo sčítají za sebou. Fialová šipka spojuje začátek a konec součtu. Spusť přehrávání nebo kliknutím do volné plochy grafu vyber okamžik v periodě.',
  '(F_{\\alpha}+jF_{\\beta})/K=-j I_1 e^{j\\omega t}+j I_2^* e^{-j\\omega t}')
}
function drawCentroid(abc,g){
 const size=captionSize(),centre=xy(g),o=xy(origin);
 path([...abc,abc[0]],'#809d9e',{'stroke-width':1.3,'vector-effect':'non-scaling-stroke'});
 abc.forEach((v,i)=>{
  const midpoint=M.scale(M.add(abc[(i+1)%3],abc[(i+2)%3]),.5);
  path([v,midpoint],'#a2b7b7',{'stroke-width':1,'stroke-dasharray':'3 5','vector-effect':'non-scaling-stroke'})
 });
 abc.forEach((v,i)=>parts.push(ink.arrow(o,xy(v),palette[i],1,10,1.15)));
 const length=Math.hypot(centre[0]-o[0],centre[1]-o[1]);
 if(length>.35){
  parts.push('<g class="zero-sequence-vector">'+ink.arrow(o,centre,palette[3],1,11*size.px,1.45*size.px)+'</g>');
  if(length>2*size.w)operationLabel(o,centre,'\\overline{U}_0',palette[3]);
  if(length>size.font*size.px)operationLabel(o,o,'O','#385356')
 }
 parts.push(ink.dot(centre,4*size.px,'class="centroid" fill="'+palette[3]+'" stroke="white" stroke-width="1"'));
 operationLabel(centre,centre,M.abs(g)<1e-10?'O=G':'G',palette[3],2.7)
}
function drawSequenceCentroid(abc,index){
 const o=xy(origin),g0=xy(M.centroid(abc)),size=captionSize();
 const rotated=abc.map((v,i)=>M.mul(v,M.polar(1,rad(120*matrixPowers[index][i]*construction))));
 const g=M.centroid(rotated),tip=xy(g);
 path([...abc,abc[0]],'#789194',{class:'input-triangle','stroke-width':1.4,'stroke-dasharray':'5 5'});
 abc.forEach((v,i)=>parts.push(ink.dot(xy(v),3.2*size.px,'fill="white" stroke="'+palette[i]+'" stroke-width="1.5"')));
 path([...rotated,rotated[0]],'#849d9d',{'stroke-width':1.35});
 rotated.forEach((v,i)=>{
  const midpoint=M.scale(M.add(rotated[(i+1)%3],rotated[(i+2)%3]),.5);
  path([v,midpoint],'#a0b4b1',{class:'sequence-median','stroke-width':1,'stroke-dasharray':'2 5'});
  arrow(origin,v,palette[i],'')
 });
 parts.push(ink.dot(g0,4*size.px,'class="input-centroid" fill="white" stroke="#667e80" stroke-width="1.5"'));
 parts.push(ink.arrow(o,tip,palette[3]),ink.dot(tip,3.8*size.px,'class="rotated-centroid" fill="'+palette[3]+'" stroke="white"'));
 const adjacent=Math.hypot(tip[0]-g0[0],tip[1]-g0[1])<8*size.px;
 const symbol=construction===1?'G_'+index:construction===0?'G_0':'G';
 if(!adjacent)operationLabel(g0,g0,'G_0','#50696b');
 operationLabel(o,tip,adjacent&&construction===1&&M.abs(M.sub(M.centroid(abc),g))<1e-8?'G_0=G_'+index:symbol,palette[3],adjacent?3.5:2);
 return rotated
}
const matrixPowers=[[0,0,0],[0,1,2],[0,2,1]];
let matrixViewport=null;
function matrixTerms(abc){return abc.map((v,i)=>M.mul(v,M.polar(1,rad(120*matrixPowers[selectedRow][i]))))}
function matrixRange(abc){
 if(matrixViewport===null){
  // Rotations preserve length and each partial sum contains at most three thirds.
  const extent=Math.max(...abc.map(M.abs));
  matrixViewport=extent>.001?Math.max(.05,extent*1.22):1
 }
 return matrixViewport
}
function sequenceGeometry(abc,seq,arrowStarts){
 if(card!==4)return [];
 const handles=[];
 const powers=matrixPowers[selectedRow],coefficient=['1','a','a^2'];
 const terms=matrixTerms(abc);
 const phaseTex=i=>'\\overline{U}_{'+'ABC'[i]+'}';
 const termTex=i=>(powers[i]?coefficient[powers[i]]+'\\,':'')+phaseTex(i);
 if(selectedColumn>=0){
  const i=selectedColumn,v=abc[i],angle=rad(120*powers[i]),o=xy(origin);
  const target=xy(terms[i]),initial=xy(v);
  const lines=[[o,initial],[o,target],[[o[0]-transform.rx,o[1]],[o[0]+transform.rx,o[1]]],[[o[0],o[1]-transform.ry],[o[0],o[1]+transform.ry]]];
  parts.push(ink.arrow(o,initial,'#9badae'));
  if(angle&&M.abs(v)>.001){
   parts.push(ink.arc(o,transform.sx*M.abs(v)*.72,M.arg(v),angle,palette[i]));
   const radius=transform.sx*M.abs(v)*.72;
   let last=xy(M.polar(radius/transform.sx,M.arg(v)));
   for(let j=1;j<=24;j++){
    const next=xy(M.polar(radius/transform.sx,M.arg(v)+angle*j/24));
    lines.push([last,next]);last=next
   }
   operationLabel(o,initial,phaseTex(i),'#637779',1.65,-1,lines)
  }
  parts.push(ink.arrow(o,target,palette[i]));
  handles[i]=terms[i];
  operationLabel(o,target,termTex(i),palette[i],1.65,-1,lines);
  value('Pootočení '+ 'ABC'[i],(120*powers[i])+'°')
 }else{
  const result=xy(seq[selectedRow]),start=xy(origin);
  value('Velikost složky U'+['₀','₁','₂'][selectedRow]+' (V)',fmt(M.abs(seq[selectedRow])));
  parts.push(ink.arrow(start,result,palette[3],.48,15,3.8));
  const segments=[];
  let tail=origin;
  terms.forEach((v,i)=>{
   const end=M.add(tail,M.scale(v,1/3)),a=xy(tail),b=xy(end);
   parts.push(ink.arrow(a,b,palette[i],1,10,1.35));
   segments.push([a,b]);
   arrowStarts[i]=tail;
   tail=end;
   handles[i]=end
  });
  const obstacles=[...segments,[start,result],
   [[start[0]-transform.rx,start[1]],[start[0]+transform.rx,start[1]]],
   [[start[0],start[1]-transform.ry],[start[0],start[1]+transform.ry]]];
  segments.forEach(([a,b],i)=>{
   if(M.abs(terms[i])>.001)operationLabel(a,b,'\\tfrac13'+termTex(i),palette[i],1,-1,obstacles,segments)
  });
  parts.push(ink.dot(result,4,'fill="'+palette[3]+'" stroke="white"'));
 }
 return handles
}
let operatorSum=false,operatorProgress=1;
function operatorControls(replay){
 const mode=button(operatorSum?'Ukázat otáčení':'Skládat šipky za sebe',()=>{
  operatorSum=!operatorSum;s.turn=0;operatorProgress=1;setup()
 });
 mode.setAttribute('aria-pressed',String(operatorSum));
 const advance=button(operatorSum?'Přidat další šipku':'Otočit o 120°',()=>{
  stop();s.turn=operatorSum?s.turn%3+1:s.turn+1;
  operatorProgress=1;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw();return}
  const began=performance.now();
  function animate(t){
   operatorProgress=Math.min(1,(t-began)/850);draw();
   if(operatorProgress<1)frame=requestAnimationFrame(animate);else stop()
  }
  animate(began)
 });
 if(replay&&!matchMedia('(prefers-reduced-motion: reduce)').matches)advance.click()
}
function drawOperator(){
 axes(-2,2,-1.28,1.28,'Re','Im',true);
 const unit=[point(1,0),M.a,M.a2],symbols=['1','a','a^2'],angle=2*Math.PI/3;
 const forms=$('complexForms');forms.hidden=false;
 const progress=s.turn?operatorProgress:1;
 if(operatorSum){
  let tail=origin;
  for(let i=0;i<s.turn;i++){
   const end=M.add(tail,M.scale(unit[i],i===s.turn-1?progress:1));
   arrow(tail,end,palette[i],'');
   operationLabel(xy(tail),xy(end),symbols[i],palette[i]);tail=end
  }
  if(s.turn===0)parts.push(ink.dot(xy(origin),4,'fill="#29444a"'));
  ink.planeForms([tail.re,tail.im],forms);
  value('Počet šipek',s.turn);value('Součet',complex(tail));
  teach('','Přidávej postupně jednotkové šipky 1, a a a². Každá začíná na konci předchozí. Třetí končí v počátku.', ['0','1','1+a','1+a+a^2=0'][s.turn]);
  $('heading').textContent=['Začni v počátku','První šipka má délku 1','Druhá šipka navazuje na první','Tři jednotkové šipky uzavírají trojúhelník'][s.turn];
 }else{
  const prev=Math.max(0,s.turn-1)%3,phi=s.turn?(prev+progress)*angle:0;
  path(Array.from({length:121},(_,i)=>M.polar(1,i*Math.PI/60)),'#9cb4b4',{'stroke-dasharray':'4 5'});
  const size=captionSize(),gap=5*size.px;
  unit.forEach((v,i)=>{
   const [x,y]=xy(v);
   parts.push(ink.dot([x,y],4,'fill="#738b8e"'));
   // Keep the entire caption outside the circle swept by the rotating tip.
   vectorCaption(v.re>0?x+gap:x-gap-size.w,v.im<0?y+gap:y-gap-size.h,size,symbols[i],'#385356')
  });
  if(s.turn){parts.push(ink.arrow(xy(origin),xy(unit[prev]),'#9eb2b4',.8));parts.push(ink.arc(xy(origin),transform.sx*.43,prev*angle,progress*angle,palette[1]))}
  const tip=progress===1?unit[s.turn%3]:M.polar(1,phi);
  arrow(origin,tip,palette[0],'');ink.planeForms([tip.re,tip.im],forms);
  const formula=s.turn?symbols[prev]+'\\cdot a='+['1','a','a^2'][s.turn%3]:'a=e^{j120^\\circ}';
  teach('','Otoč šipku třikrát. Šedá označuje výchozí polohu posledního kroku, modrá ukazuje novou polohu. Oblouk měří pootočení.',formula);
  $('heading').textContent=s.turn?'Násobení číslem a · pootočení o +120°':'Začni číslem 1 na reálné ose';
 }
 $('plot').setAttribute('aria-label',$('heading').textContent);
 const result=$('operatorResult')||document.createElement('div');result.id='operatorResult';
 result.innerHTML=$('formula').innerHTML;forms.before(result)
}

function showOperationWork(p,q,result){
 const panel=$('operationWork'),key=[card,p.re,p.im,q.re,q.im].join('/');
 if(panel.dataset.key===key)return;
 panel.dataset.key=key;
 const cartesian=card<2,op=['+','−','×','÷'][card];
 const texNumber=v=>fmt(v).replace(',', '{,}');
 const term=(v,color,second,unit='')=>{
  if(v===null)return '\\text{neurčen}';
  const n=texNumber(v)+unit;
  return '{\\color{'+color+'}{'+(second&&v<0?'('+n+')':n)+'}}';
 };
 const angle=z=>M.abs(z)>1e-12?M.arg(z)*180/Math.PI:null;
 const row=(caption,a,b,sign,r,unit='')=>{
  const expression=r===undefined?'\\text{nedefinováno}':r===null?'\\text{úhel neurčen}':
   term(a,palette[0],false,unit)+sign+term(b,palette[1],true,unit)+(cartesian?'=':'\\approx')+term(r,palette[2],false,unit);
  return '<div><span>'+caption+'</span>'+katex.renderToString(expression,{throwOnError:false})+'</div>';
 };
 const header=katex.renderToString('{\\color{'+palette[0]+'}{\\overline z_1}}'+['+','-','\\cdot','/'][card]+'{\\color{'+palette[1]+'}{\\overline z_2}}={\\color{'+palette[2]+'}{\\overline z}}');
 let rows;
 if(cartesian)rows=row(typesetPlot('\\mathrm{Re}')+' · vodorovně',p.re,q.re,op,result.re)+row(typesetPlot('\\mathrm{Im}')+' · svisle',p.im,q.im,op,result.im);
 else{
  const a=angle(p),b=angle(q),sign=card===2?'+':'-';
  rows=row('Velikost',M.abs(p),M.abs(q),card===2?'\\cdot':'/',result&&M.abs(result))+
   row('Pootočení',a,b,sign,result&&(a===null||b===null?null:a+(card===2?b:-b)),'^\\circ');
 }
 panel.innerHTML='<h2>'+header+'</h2>'+rows;
}
