const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
// Load the same screen roles and route-specific layout used by the built hub.
async function openLesson(page,name){
 const src=path.resolve('versions/vyvoj/m_files')
 const url=pathToFileURL(path.resolve(process.env.MATH_LAB_PAGES||path.join(src,'teorie'),name+'.html'))
 const routes={fazor:'em23-fazory',hodnoty:'em19-hodnoty'}
 url.hash=routes[name]||'mat-'+name
 await page.goto(url.href)
 for(const file of ['graphics-tokens.js','graphics-standard.js'])await page.addScriptTag({path:path.join(src,'Web',file)})
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))})
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const output=path.resolve('tmp/mathematics-preview');fs.mkdirSync(output,{recursive:true});
 try {
 const stylePage=await browser.newPage({reducedMotion:'reduce'});
 for(const [width,height] of [[1024,768],[1366,768],[1920,1080],[3840,2160]]){
  await stylePage.setViewportSize({width,height});
  let reference,optionReference;
  for(const name of ['slozky','operace','derivace','diferencial']){
   await openLesson(stylePage,name);
   await stylePage.evaluate(()=>document.fonts.ready);
   if(name==='diferencial'){
    await stylePage.waitForSelector('#knobs output .katex')
    assert.equal(await stylePage.locator('#knobs input,.delta-controls input').count(),4)
    for(const q of ['#current','#gap','#di','#dg']){
     const b=await stylePage.locator(q).boundingBox()
     assert.ok(b&&b.width>40&&b.height>0,'Nedostupný vstup '+q)
    }
    continue
   }
   const options=await stylePage.locator('#controls select option').evaluateAll(elements=>elements.map(el=>{
    const css=getComputedStyle(el);
    return [css.fontFamily,parseFloat(css.fontSize),css.fontWeight];
   }));
   if(options.length){
    optionReference??=options[0];
    for(const style of options)assert.deepEqual(style,optionReference);
    assert.ok(optionReference[1]>=18);
   }
   if(name==='slozky'){
    assert.equal(await stylePage.locator('h1').innerText(),'Souměrné složky');
    assert.equal(await stylePage.locator('#wavePlay').innerText(),'Přehrát průběhy');
   }
   const style=await stylePage.evaluate(()=>['#tabs button','#reset-experiment','#controls label','#controls output'].map(selector=>{
    const el=document.querySelector(selector),css=getComputedStyle(el);
    return [css.fontFamily,css.fontSize,css.lineHeight,...(el.matches('button')?[css.fontWeight,Math.round(el.getBoundingClientRect().height)]:[])];
   }));
   reference??=style;
   assert.deepEqual(style,reference,'Společné karty a ovládání: '+name+' při '+width+' px');
   async function checkActionType(){
    for(const button of await stylePage.locator('#play,#wavePlay,.fit-axes,#matrix-fit').all()){
    const type=await button.evaluate(el=>{
     const css=getComputedStyle(el);
     return [css.fontFamily,css.fontSize,css.lineHeight,css.fontWeight];
    });
    assert.deepEqual(type,style[0].slice(0,4),'Písmo tlačítka '+await button.innerText()+' v '+name+' při '+width+' px');
    }
   }
   await checkActionType();
   if(name==='slozky'){
    await stylePage.getByRole('button',{name:'Transformace',exact:true}).click();
    await checkActionType();
   }
  }
 }
 await stylePage.close();
 for(const [size,width,height] of [['compact-notebook',1366,620],['desktop',1366,820],['full-hd',1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 for(const name of ['hodnoty','fazor','operace','slozky','derivace','diferencial']){
 await openLesson(page,name);
 if(name==='hodnoty'){
 for(const wave of ['sin','half','pulse','thy']){
 await page.locator('#wave').selectOption(wave);
 for(const id of ['signal','power'])assert.equal(await page.locator('#'+id+' clipPath').count(),1);
 }
 continue}
 if(name==='fazor'){
 const steps=page.locator('#scenes button');assert.equal(await steps.count(),6);
 for(const step of await steps.all()){await step.click();await page.waitForFunction(()=>document.querySelector('#drawing polygon'))}
 assert.equal(await page.locator('#sceneTitle').innerText(),'Zpět k sinusovkám');
 await steps.nth(4).click();await page.locator('[data-action=m3]').click();
 await page.screenshot({path:path.join(output,size+'-'+name+'.png')});continue}
 if(name==='diferencial'){
  const charts=['surface','plot','sliceI','sliceGap'];
  await page.waitForFunction(ids=>ids.every(id=>document.getElementById(id).querySelector('path,rect,polygon,polyline,line')),charts);
  await page.evaluate(()=>document.fonts.ready);
  const read=id=>page.evaluate(({id,charts})=>{
   const e=document.getElementById(id),label=document.querySelector('output[for="'+id+'"]');
   const boxes=charts.flatMap(n=>{const b=document.getElementById(n).getBoundingClientRect();return [b.x,b.y,b.width,b.height]})
   return {min:e.min,max:e.max,v:e.value,label:label.innerText,math:!!label.querySelector('.katex'),boxes,
     ok:charts.every(n=>document.getElementById(n).childElementCount>0)&&!document.querySelector('.katex-error')&&!/NaN|Infinity/.test(document.body.innerText)}
  },{id,charts});
  for(const id of ['current','gap','di','dg']){
   const slider=page.locator('#'+id),initial=await read(id)
   let before=initial
   for(const expected of [initial.min,initial.max,initial.v]){
    if(expected===initial.min)await slider.press('Home')
    else if(expected===initial.max)await slider.press('End')
    else await slider.fill(expected)
    await page.waitForTimeout(140)
    const result=await read(id)
    assert.equal(Number(result.v),Number(expected),id)
    assert.ok(result.ok&&result.math,id)
    if(+before.v!==+expected)assert.notEqual(result.label,before.label,id)
    assert.ok(result.boxes.every((n,i)=>Math.abs(n-initial.boxes[i])<=.5),id+' posun grafu')
    before=result
   }
  }
  await page.screenshot({path:path.join(output,size+'-'+name+'.png')})
  await page.locator('#guide').click();assert.ok(await page.locator('#help').isVisible())
  continue
 }
 const tabs=page.locator('#tabs button');assert.ok(await tabs.count()>=5);
 let sequenceLayout,experimentLayout;
 for(let i=0;i<await tabs.count();i++){
 await tabs.nth(i).click();assert.ok(await page.locator('#plot>*').count()>0);
 assert.doesNotMatch(await page.locator('#plot').innerHTML()+await page.locator('#values').innerText(),/NaN|Infinity/);
 if(i===2)await page.screenshot({path:path.join(output,size+'-'+name+'.png'),fullPage:true});
 for(const end of ['Home','End']){
 for(const slider of await page.locator('#controls input[type=range]').all())await slider.press(end);
 assert.doesNotMatch(await page.locator('#plot').innerHTML()+await page.locator('#values').innerText(),/NaN|Infinity/);
 }
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 if(name==='operace'){
  const overlap=await page.locator('#controls button').evaluateAll(buttons=>{
   const boxes=buttons.map(button=>button.getBoundingClientRect());
   return boxes.some((a,i)=>boxes.slice(0,i).some(b=>
    Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
  });
  assert.equal(overlap,false,'Překryv ovládacích tlačítek na kartě '+i);
  assert.deepEqual(await tabs.allTextContents(),['Součet','Rozdíl','Součin','Podíl','Sdružení','Operátor a']);
  assert.equal(await page.getByRole('button',{name:'Krok',exact:true}).count(),0);
  if(i<4){
   const sizes=await page.locator('#operationWork>div:first-of-type>span,.input-summary').evaluateAll(nodes=>
    nodes.map(node=>getComputedStyle(node).fontSize));
   assert.equal(new Set(sizes).size,1,'Popis výpočtu, rovnice a tabulka mají stejnou základní velikost písma');
  }
 }
 if(['operace','derivace'].includes(name)){
  const layout=await page.evaluate(()=>['#controls','#plot','#reset-experiment'].flatMap(id=>{
   const r=document.querySelector(id).getBoundingClientRect();
   return [r.x,r.y,r.width,r.height].map(Math.round)
  }));
  experimentLayout??=layout;assert.deepEqual(layout,experimentLayout);
  if(name==='derivace'&&i===0){
   const range=page.locator('#range-time');
   for(const selector of ['[data-graph-key]','[data-time-grip]']){
    const box=await page.locator(selector).boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    const before=await range.inputValue();
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+18,y-5,{steps:4});await page.mouse.up();
    assert.notEqual(await range.inputValue(),before)
   }
   await page.getByRole('button',{name:'Reset',exact:true}).click()
  }
 }
 if(name==='slozky'){
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(()=>['#controls','#plot','#phaseWaves','.math-readout','#reset-experiment'].flatMap(id=>{
   const r=document.querySelector(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)
  }));
  sequenceLayout??=layout;
  if(i===4||i===6){
   // Matice a průřez vinutí mají vlastní scénu. Vstupy i reset musí zůstat na místě.
   if(i===6)assert.equal(await page.locator('#phaseWaves').getAttribute('aria-label'),'Proudy ve vinutích');
   else assert.ok(await page.locator('.matrix-panel').isVisible())
   assert.deepEqual([...layout.slice(0,4),...layout.slice(-4)],[...sequenceLayout.slice(0,4),...sequenceLayout.slice(-4)])
   assert.ok(layout[6]>0&&layout[7]>0&&layout[10]>0&&layout[11]>0)
  }else assert.deepEqual(layout,sequenceLayout,'Souměrné složky '+size+' karta '+i);
  if(i===1)assert.equal(await page.locator('#controls .construction').count(),0);
  if(i===2){
   const play=await page.locator('#wavePlay').boundingBox(),reset=await page.locator('#reset-experiment').boundingBox();
   assert.ok(reset.y-play.y-play.height>=3)
  }
 }
 if(name==='operace'&&i===0){
 const handle=page.locator('#plot [data-handle=p]');const box=await handle.boundingBox();
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-24,y+12,{steps:5});await page.mouse.up();
 assert.ok(Number(await page.locator('[data-key=x]').inputValue())<2);
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 }
 if(name==='operace'&&i<2){
  const vectors=page.locator('#plot polygon:is([fill="#286db7"],[fill="#bd5d17"],[fill="#168052"])');
  const secondVector=page.locator('#plot polygon[fill="#bd5d17"]');
  const original=await secondVector.getAttribute('points');
  for(const progress of ['0','0.25','0.65','1']){
   await page.locator('.construction').fill(progress);
   assert.equal(await vectors.count(),progress==='1'?3:2);
   assert.equal(await secondVector.getAttribute('points'),original);
   assert.equal(await page.locator('#plot .operand-trace').count(),progress==='0'?0:1);
  }
  const badge=await page.locator('[data-handle=q]').boundingBox();
  const x=badge.x+badge.width/2,y=badge.y+badge.height/2;
  const before=Number(await page.locator('#range-u').inputValue());
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+18,y);await page.mouse.up();
  const after=Number(await page.locator('#range-u').inputValue());
  assert.ok(after>before);
  await page.getByRole('button',{name:'Reset',exact:true}).click();
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow '+size+' '+name);
 if(name==='derivace'&&size==='compact-notebook'){
  const bounds=await page.evaluate(()=>{
   const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
   return {side:rect('.stage>.side'),auxiliary:rect('#auxiliary'),road:rect('.motion-road'),speed:rect('.motion-speed')}
  });
  const [left,top,right,bottom]=bounds.side,[auxLeft,auxTop,auxRight,auxBottom]=bounds.auxiliary;
  const [roadLeft,roadTop,roadRight,roadBottom]=bounds.road,[speedLeft,speedTop,speedRight,speedBottom]=bounds.speed;
  assert.ok(roadLeft>=left-1&&roadRight<=right+1&&roadTop>=auxTop-1&&roadBottom<=auxBottom+1,'Rail scene stays inside the readout panel at compact notebook size');
  assert.ok(speedLeft>=auxLeft-1&&speedRight<=auxRight+1&&speedTop>=roadBottom-1&&speedBottom<=auxBottom+1,'Speed graph stays below the rail scene at compact notebook size');
  assert.equal(await page.locator('.motion-road[aria-label="Poloha vagónu"] path[fill="#994e40"]').count(),1,'Vagón is present in the rail scene');
 }
 if(name==='slozky'&&i===1){
 assert.equal(await page.locator('.side .math-readout').count(),1);
 assert.equal(await page.locator('#plot .centroid').count(),1);
 const phase=page.locator('[data-handle=A]'),dot=page.locator('.wave-sample').first();
 const before=await dot.getAttribute('cy'),reading=await page.locator('#values').innerText();
 await page.locator('#wavePlay').click();
 await page.waitForFunction(()=>Number(document.querySelector('[data-handle=A]').dataset.angle)>12);
 await page.locator('#wavePlay').click();
 const stopped=await phase.getAttribute('data-angle');await page.waitForTimeout(100);
 assert.equal(await phase.getAttribute('data-angle'),stopped);assert.notEqual(await dot.getAttribute('cy'),before);
 assert.equal(await page.locator('#values').innerText(),reading);
 }
 if(name==='slozky'&&i===4){
 const current=page.locator('.matrix-panel [aria-pressed=true]');
 const waveBox=await page.locator('#phaseWaves').boundingBox();
 const dragPhase=async key=>{
  const grip=await page.locator('[data-handle='+key+']').boundingBox();
  const x=grip.x+grip.width/2,y=grip.y+grip.height/2;
  const before=await page.locator('[data-key='+key+']').inputValue();
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+18,y-5,{steps:4});await page.mouse.up();
  assert.notEqual(await page.locator('[data-key='+key+']').inputValue(),before)
 };
 await page.locator('.matrix-selection [data-row="1"][data-col="1"]').click();
 assert.equal(await current.getAttribute('aria-label'),'B · a');
 assert.match(await page.locator('#values').innerText(),/120°/);
 assert.ok(await page.locator('#plot path.angle-arc').count());await dragPhase('B');
 await page.getByRole('button',{name:'Další člen matice'}).click();
 assert.equal(await current.getAttribute('aria-label'),'C · a²');
 assert.equal(await page.locator('.matrix-selection [aria-pressed=true]').getAttribute('data-col'),'2');
 assert.match(await page.locator('#values').innerText(),/240°/);
 await page.locator('#range-r').evaluate(input=>{input.value=-155;input.dispatchEvent(new Event('input'))});
 const captionClear=await page.locator('#plot').evaluate(plot=>{
  const label=[...plot.querySelectorAll('.vector-caption')].find(el=>el.querySelector('annotation').textContent.includes('a^2'));
  const box=label.querySelector('.katex').getBoundingClientRect();
  const arrow=plot.querySelector('polygon[fill="#168052"]');
  const points=[...arrow.points].map(p=>new DOMPoint(p.x,p.y).matrixTransform(arrow.getScreenCTM()));
  return points.every((p,i)=>{
   const next=points[(i+1)%points.length];
   for(let j=0;j<=60;j++){
    const x=p.x+(next.x-p.x)*j/60,y=p.y+(next.y-p.y)*j/60;
    if(x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom)return false
   }
   return true
  })
 });assert.ok(captionClear,'The C arrow must clear its typeset coefficient and subscript');
 await page.getByRole('button',{name:'Další člen matice'}).click();
 assert.equal(await current.getAttribute('aria-label'),'U₁');
 await dragPhase('C');
 assert.deepEqual(await page.locator('#phaseWaves').boundingBox(),waveBox);
 assert.ok((await page.locator('.matrix-equation annotation').textContent()).includes('a^2'));
 }
 if(name==='slozky'&&i===5){
  const mode=page.locator('#reconstruction-mode');
  for(const components of [false,true]){
   if(components)await mode.click();
   const marker=await page.locator('#phaseWaves .current-grip[data-current="0"]').boundingBox();
   const x=marker.x+marker.width/2,y=marker.y+marker.height/2;
   const wave=page.locator('.wave-trace').first(),initial=await wave.getAttribute('points');
   const angle=page.locator(components?'[data-key=angle1]':'[data-key=p]'),previous=await angle.inputValue();
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+22,y-9,{steps:5});await page.mouse.up();
   assert.ok(await wave.getAttribute('points')!==initial);
   assert.notEqual(await angle.inputValue(),previous);
  }
  await mode.click();
  await page.getByLabel('Výchozí trojice').selectOption('loss');
  const toggle=page.locator('#reconstruction-mode'),trace=page.locator('.wave-trace').first();
  const before=await trace.getAttribute('points'),bounds=await page.locator('#plot').boundingBox();
  await toggle.click();
  assert.equal(await trace.getAttribute('points'),before);
  await page.locator('[data-key=component1]').press('ArrowRight');
  const after=await trace.getAttribute('points');assert.notEqual(after,before);
  await toggle.click();assert.equal(await trace.getAttribute('points'),after);
  assert.deepEqual(await page.locator('#plot').boundingBox(),bounds);
 }
 if(name==='slozky'&&i===6){
  const values=page.locator('#values'),scope=page.locator('#phaseWaves');
  assert.match(await values.innerText(),/Kružnice/);
  assert.equal(await page.locator('#controls input[type=range]').count(),6);
  const fieldLabels=page.locator('#plot .vector-caption annotation');
  assert.ok(!(await fieldLabels.allTextContents()).includes('A'));
  assert.ok((await fieldLabels.allTextContents()).includes('B'));
  const amplitude=page.locator('#range-A'),phase=page.locator('#range-p'),wave=scope.locator('.wave-trace').first();
  const original=await wave.getAttribute('points');
  await amplitude.press('ArrowLeft');assert.notEqual(await wave.getAttribute('points'),original);
  const magBefore=await amplitude.inputValue(),angleBefore=await phase.inputValue();
  assert.equal(await scope.locator('.current-grip').count(),3);
  const a=await scope.locator('.current-grip[data-current="0"]').boundingBox();
  const x=a.x+a.width/2,y=a.y+a.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+18,y+22,{steps:5});await page.mouse.up();
  assert.match(await values.innerText(),/Elipsa/);
  assert.notEqual(await amplitude.inputValue(),magBefore);assert.notEqual(await phase.inputValue(),angleBefore);
  // Popisek krátkého vektoru je záměrně vypnutý. Nastav měřitelný vrchol fáze A.
  await amplitude.press('End');
  await phase.press('Home');
  await phase.evaluate(el=>{el.value='90';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
  assert.equal(Number(await phase.inputValue()),90);
  assert.ok((await fieldLabels.allTextContents()).includes('A'));
  const tip=page.locator('.field-tip'),cx=await tip.getAttribute('cx');
  await page.locator('#fieldComposition').click();assert.equal(await tip.getAttribute('cx'),cx);
  assert.ok(!(await fieldLabels.allTextContents()).some(label=>['A','B','C'].includes(label)));
  await page.locator('#wavePlay').click();await page.waitForTimeout(250);await page.locator('#wavePlay').click();
  assert.notEqual(await tip.getAttribute('cx'),cx);
 }
 if(name==='slozky'&&[0,2,3].includes(i)){
 const scope=page.locator('#phaseWaves'),traces=scope.locator('.wave-trace');
 if(i>=2){
  assert.equal(await page.locator('#controls select').count(),1);
  assert.equal(await scope.locator('.input-wave').count(),3);assert.equal(await page.locator('#plot .sequence-median').count(),3);
  assert.equal(await page.locator('#controls #play').count(),0);
  assert.equal(await page.locator('#controls').getByRole('button',{name:'Krok',exact:true}).count(),0);
  await page.getByLabel('Výchozí trojice').selectOption('positive');
  const span=await traces.first().evaluate(el=>{const y=[...el.points].map(p=>p.y);return Math.max(...y)-Math.min(...y)});
  assert.ok(i===2?span>10:span<.001);
 }
 assert.equal(await traces.count(),3);
 const chart=await scope.boundingBox();assert.ok(chart.width>280&&chart.height>100);
 const grip=await page.locator('#plot [data-handle=B]').boundingBox(),x=grip.x+grip.width/2,y=grip.y+grip.height/2;
 const before=await traces.nth(1).getAttribute('points');
 await page.mouse.move(x,y);await page.mouse.down();const phi=(Number(await page.locator('[data-key=q]').inputValue())+Number(await page.locator('[data-handle=B]').getAttribute('data-angle')))*Math.PI/180;await page.mouse.move(x+36*Math.cos(phi),y-36*Math.sin(phi),{steps:5});await page.mouse.up();
 assert.notEqual(await traces.nth(1).getAttribute('points'),before);
 assert.notEqual(await page.locator('[data-key=B]').inputValue(),'1');
 }
 if(name==='operace'&&i===5){
 const outside=await page.locator('#plot').evaluate(plot=>{
  const [one,a]=[...plot.querySelectorAll('circle')];
  const radius=(one.cx.baseVal.value-a.cx.baseVal.value)/1.5;
  const cx=one.cx.baseVal.value-radius,cy=one.cy.baseVal.value;
  return [...plot.querySelectorAll('.vector-caption')].every(label=>{
   const b=label.getBBox();
   return Math.hypot(Math.max(b.x-cx,cx-b.x-b.width,0),Math.max(b.y-cy,cy-b.y-b.height,0))>radius
  })
 });
 assert.ok(outside,'Operator captions clear the complete rotation');
 for(let n=0;n<3;n++)await page.getByRole('button',{name:'Otočit o 120°'}).click();
 assert.match(await page.locator('#operatorResult annotation').textContent(),/a\^2.*=1/);
 await page.screenshot({path:path.join(output,size+'-operator-a.png')});
 await page.getByRole('button',{name:'Skládat šipky za sebe'}).click();
 for(let n=0;n<3;n++)await page.getByRole('button',{name:'Přidat další šipku'}).click();
 assert.match(await page.locator('#operatorResult annotation').textContent(),/=0/);
 }
 assert.equal(await page.locator('.katex-error').count(),0,'Math typesetting '+name+' '+i);
 if(name==='slozky'&&i===0){await page.getByLabel('Výchozí trojice').selectOption('loss');assert.match(await page.locator('#values').innerText(),/0,66667/)}
 if(name==='operace'&&i===3){for(const k of ['u','v'])await page.locator('[data-key='+k+']').evaluate(el=>{el.value=0;el.dispatchEvent(new Event('input'))});assert.match(await page.locator('#complexForms').innerText(),/Dělení nulou není definováno/)}
 if(name==='derivace'&&i===2){await page.locator('[data-key=time]').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('input'))});assert.match(await page.locator('#values .value').first().innerText(),/12/);await page.getByLabel('Výběr bodu').selectOption('midpoint');assert.match(await page.locator('#values .value').first().innerText(),/16/)}
 assert.equal(await page.locator('#prediction').count(),0);
 }
 if(name==='operace'){
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const i of [0,2,1,3,4,2]){
 await tabs.nth(i).click();
 await page.waitForFunction(()=>{const v=document.querySelector('.construction').valueAsNumber;return v>0&&v<.5});
 const before=await page.locator('#plot').innerHTML();
 await page.waitForTimeout(100);
 assert.notEqual(await page.locator('#plot').innerHTML(),before);
 }
 await page.waitForFunction(()=>document.querySelector('.construction').valueAsNumber===1);
 const grid=()=>page.locator('#plot line.grid').evaluateAll(nodes=>nodes.map(node=>node.outerHTML));
 const initial=await grid();await page.locator('[data-key=x]').press('End');assert.deepEqual(await grid(),initial);
 await page.emulateMedia({reducedMotion:'reduce'});
 }
 await page.locator('#guide').click();assert.ok(await page.locator('dialog').isVisible());
 assert.ok(await page.locator('dialog p').first().evaluate(p=>parseFloat(getComputedStyle(p).fontSize)>=18));
 }
 assert.deepEqual(errors,[]);await page.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
