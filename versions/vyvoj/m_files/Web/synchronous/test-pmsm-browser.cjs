// Headless regression: no user browser window/profile is opened.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../../../../..'),entry=path.join(root,'versions/aktualni/web/index.html'),out=path.join(root,'tmp/pmsm-review');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});let checks=0;try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 async function verifySmallMtpa(frame){
  await page.setViewportSize({width:900,height:500});
  await frame.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(350);
  const el=id=>frame.locator('#'+id),dots=frame.locator('#manualTrace circle');
  // Use integer pixels on the outer page. The iframe has a much larger
  // drawing coordinate system. Setting input.value would bypass this test.
  async function box(id){
   const r=await el(id).boundingBox();
   assert(r&&r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.x+r.width<=900&&r.y+r.height<=500,id+' must be on screen');
   return r;
  }
  async function click(id){
   const r=await box(id);
   await page.mouse.click(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));
  }
  async function drag(id,value){
   const r=await box(id);
   const [min,max,current,width,thumb]=await el(id).evaluate(e=>[+e.min,+e.max,+e.value,e.getBoundingClientRect().width,
    parseFloat(getComputedStyle(e).getPropertyValue('--thumb'))||16]);
   const travel=r.width*(1-thumb/width),y=Math.round(r.y+r.height/2);
   const x=v=>Math.round(r.x+r.width/2+travel*((v-min)/(max-min)-.5));
   await page.mouse.move(x(current),y);
   await page.mouse.down();
   await page.mouse.move(x(value),y,{steps:6});
   await page.mouse.up();
  }
  async function verifyDrawing(amps,angle,context){
   // Compare three independent drawings in their own SVG coordinates.
   const view=await frame.evaluate(()=>{
    const select=s=>document.querySelector(s);
    const box=select('#upper rect'),dot=select('#upper circle');
    const [left,y,right,x,top,bottom]=select('#pointCrosshair').getAttribute('d').match(/[-.\d]+/g).map(Number);
    if(Math.abs(x-dot.cx.baseVal.value)>.001||Math.abs(y-dot.cy.baseVal.value)>.001||
      x<left||x>right||y<top||y>bottom)throw Error('Crosshair must intersect the operating point within the chart');
    const chart=180*(dot.cx.baseVal.value-box.x.baseVal.value)/box.width.baseVal.value-90;
    const tip=new DOMPoint(53,180).matrixTransform(select('#current').getCTM()).matrixTransform(select('#vector').getCTM().inverse());
    const arc=select('#angleArc path[stroke-width="3.5"]');
    const polar=p=>Math.atan2(180-p.x,180-p.y)*180/Math.PI;
    return {angles:[chart,polar(tip),arc?polar(arc.getPointAtLength(arc.getTotalLength())):0],
     amps:Math.hypot(tip.x-180,tip.y-180)*80/127};
   });
   assert(Math.abs(view.amps-amps)<.001,context+' current magnitude '+view.amps);
   for(const actual of view.angles)assert(Math.abs(actual-angle)<.002,context+' chart, current vector and angle arc '+view.angles);
  }
  async function save(count,amps,angle){
   await click('savePoint');
   const context=amps+' A at '+angle+'°';
   assert.equal(await dots.count(),count,context);
   assert.equal(await el('recordedPoint').getAttribute('visibility'),'visible',context);
   assert((await el('traceCount').textContent()).replace(/\s/g,'').includes('Uloženo'+count+'/8'),context);
   await verifyDrawing(amps,angle,context);
   const b=angle*Math.PI/180,r=127*amps/80;
   for(const [attr,value] of [['cx',180-r*Math.sin(b)],['cy',180-r*Math.cos(b)]]){
    assert(Math.abs(+await el('recordedPoint').getAttribute(attr)-value)<1e-6,context+' '+attr);
    assert(Math.abs(+await dots.first().getAttribute(attr)-value)<1e-6,context+' stored '+attr);
   }
  }
  async function dragPlots(amps,optimum){
   const stored=()=>frame.evaluate(()=>['#manualTrace','#recordedPoint','#traceCount'].map(s=>document.querySelector(s).outerHTML));
   const original=await stored();
   const rect=await frame.locator('#upper rect').first().boundingBox();
   const dot=await frame.locator('#upper circle').first().boundingBox();
   const chart=(angle,level)=>[rect.x+rect.width*(angle+90)/180,rect.y+rect.height*level];
   const r=await box('vector'),radius=Math.min(r.width,r.height)*127/360*amps/80;
   const tip=angle=>[r.x+r.width/2-radius*Math.sin(angle*Math.PI/180),r.y+r.height/2-radius*Math.cos(angle*Math.PI/180)];
   const move=([x,y],steps=1)=>page.mouse.move(Math.round(x),Math.round(y),{steps});
   async function check(name,angle,tolerance,snapped=false){
    const control=+await el('controlB').inputValue(),context=name+' at '+amps+' A';
    assert(Math.abs(angle-control)<=tolerance,context+' expected '+angle+'°, got '+control+'°');
    assert.equal(+await el('amps').inputValue(),amps,context);
    assert.equal(await el('angleOut').getAttribute('data-snapped'),String(snapped),context);
    await verifyDrawing(amps,snapped?optimum:control,context);
    assert.deepEqual(await stored(),original,context+' changed a saved point without Save');
   }
   // Start on the moving dot, then start well away from it. Both gestures
   // are horizontal angle controls regardless of the pointer's height.
   await move([dot.x+dot.width/2,dot.y+dot.height/2]);await page.mouse.down();
   await move(chart(-36,.72),7);await check('Chart dot',-36,1);await page.mouse.up();
   await move(chart(-68,.13));await page.mouse.down();
   await move(chart(64,.81),8);await check('Chart background',64,1);
   await move(chart(optimum,.52),5);await page.mouse.up();
   await check('Chart snap',optimum,.051,true);
   // Move the real arrow tip around a partial-current circle, checking
   // both signs of ε while held and the exact optimum after release.
   await move(tip(optimum));await page.mouse.down();
   await move(tip(-45),7);await check('Vector to +d',-45,3);
   await move(tip(60),8);await check('Vector to -d',60,3);
   await move(tip(optimum),6);await page.mouse.up();
   await check('Vector snap',optimum,.051,true);
   checks+=3;
  }
  for(const type of ['ipm','spm']){
   if(type==='spm'){
    // Choose the last item in the native rotor menu, then move the current
    // thumb all the way back from 10 A to 80 A.
    await click('type');await page.keyboard.press('End');await page.keyboard.press('Enter');
    await drag('amps',80);
   }
   assert.equal(await el('type').inputValue(),type);
   for(let amps=80;amps>=10;amps-=10){
    const count=9-amps/10;
    assert.equal(+await el('amps').inputValue(),amps);
    const firstBox=await box('controlB');
    await drag('controlB',-20);
    assert.equal(await el('angleOut').getAttribute('data-snapped'),'false');
    // Save an off-optimum point first, then overwrite it at the same
    // current. Both its marker and the trace must move without a new dot.
    if(amps===80)await save(1,amps,+await el('controlB').inputValue());
    // dM/dε = 0 for ψ=0.18 Wb and Lq-Ld=3 mH (IPMSM) or 0 (SPMSM).
    const d=.003*amps;
    const angle=type==='spm'?0:Math.asin((Math.hypot(.18,Math.sqrt(8)*d)-.18)/(4*d))*180/Math.PI;
    await drag('controlB',angle);
    const lastBox=await box('controlB');
    assert(Math.abs(firstBox.x-lastBox.x)<1&&Math.abs(firstBox.width-lastBox.width)<1,'Angle slider moved during drag');
    assert.equal(await el('angleOut').getAttribute('data-snapped'),'true',type+' '+amps+' A');
    assert.equal(+await el('controlB').inputValue(),+angle.toFixed(1),type+' '+amps+' A');
    await save(count,amps,angle);
    if(amps===60)await dragPlots(amps,angle);
    assert.equal(await el('nextCurrent').isVisible(),amps>10);
    if(amps>10)await click('nextCurrent');
    checks++;
   }
   await click('clearTrace');
   assert.equal(await dots.count(),0);assert(await el('clearTrace').isDisabled());
   assert.equal(await el('recordedPoint').getAttribute('visibility'),'hidden');
  }
  await drag('amps',80);
 }
 async function verify(frame){const result=await frame.evaluate(()=>{
  const main=document.querySelector('main'),bounds=main.getBoundingClientRect(),bad=[];
  for(const e of document.querySelectorAll('.card,.workarea,.rightplots,#map,#upper,#lower,.mode-options')){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.right>bounds.right+1||r.bottom>bounds.bottom+1||r.left<bounds.left-1)bad.push(e.id||e.className);}
  for(const card of document.querySelectorAll('.workarea .card')){const r=card.getBoundingClientRect();for(const child of card.children){if(!child.getClientRects().length)continue;const b=child.getBoundingClientRect();if(b.right>r.right+1||b.bottom>r.bottom+1)bad.push('card child '+child.id);}}
  const machine=document.querySelector('#machine');if(machine.getClientRects().length){const r=machine.getBoundingClientRect(),h=document.querySelector('#lowerTitle').getBoundingClientRect(),l=document.querySelector('#lowerLegend').getBoundingClientRect();if(r.top<h.bottom||r.bottom>l.top)bad.push('rotor overlaps heading or legend');}
  const hostHeight=parseFloat(getComputedStyle(main).getPropertyValue('--module-host-height'))||1000;
  return {bad,width:document.body.getBoundingClientRect().width,mainWidth:bounds.width,height:bounds.height,hostHeight,math:document.querySelectorAll('.katex-error').length,workHeight:document.querySelector('.workarea').getBoundingClientRect().height};
 });assert.deepEqual(result.bad,[]);assert.equal(result.width,result.mainWidth,'No reserved gutter clips the design canvas');assert.equal(result.height,result.hostHeight);assert.equal(result.math,0);assert.ok(result.workHeight>650,'Diagrams get most of the canvas');
 const host=await page.evaluate(()=>{const f=document.querySelector('iframe').getBoundingClientRect(),h=document.querySelector('.modulehead').getBoundingClientRect();return {left:f.left,right:f.right,bottom:f.bottom,width:innerWidth,height:innerHeight,headLeft:h.left,headRight:h.right};});assert.ok(host.left>=-1&&host.right<=host.width+1&&host.bottom<=host.height+1);assert.ok(Math.abs(host.left-host.headLeft)<1&&Math.abs(host.right-host.headRight)<1);checks++;
 }
 for(const id of ['sm09-pmsm-phasor','sm10-pmsm-drive']){
  await page.setViewportSize({width:1440,height:1000});await page.goto(pathToFileURL(entry).href+'#'+id);await page.locator('iframe').waitFor();const frame=page.frames().find(f=>f!==page.mainFrame());if(id==='sm09-pmsm-phasor'){
   const slider=frame.locator('#controlB'),optimum=frame.locator('#optimum');
   await frame.locator('#upper [data-chart-underlight]').waitFor({state:'attached'});
   assert.equal(await frame.locator('#type').inputValue(),'ipm');
   await verifySmallMtpa(frame);
   for(const width of [1366,2560]){
    await page.setViewportSize({width,height:width===1366?768:1440});
    for(const [rotor,degrees] of [['spm','0'],['ipm','33']]){
     await frame.locator('#type').selectOption(rotor,{force:true});
     await slider.fill('10');await slider.dispatchEvent('input');await optimum.click();
     assert.equal(await slider.inputValue(),'10');
     // KaTeX renders the superscript circle in a separate text box.
     const reading=(await frame.locator('#reading').innerText()).replace(/\s/g,'').replace(/∘/g,'°');
     assert(reading.includes('při'+degrees+'°'),reading);
     await slider.fill('15');await slider.dispatchEvent('input');
     assert.equal(await optimum.getAttribute('aria-pressed'),'false');
     await slider.dispatchEvent('pointerdown');await slider.fill(String(Number(degrees)+0.4));
     assert.equal(+await slider.inputValue(),Number(degrees));
     await slider.press('ArrowRight');assert(+await slider.inputValue()>Number(degrees));
    }
    assert.equal(await frame.locator('input[type=range]').count(),2);
    await frame.locator('#savePoint').click();
    await frame.locator('#nextCurrent').click();
    assert.equal(await frame.locator('#amps').inputValue(),'70');
    assert.equal(await frame.locator('#ampsOut').getAttribute('data-math-tex'),String.raw`70\,\mathrm{A}`);
    await frame.locator('#clearTrace').click();
    await frame.locator('#amps').fill('80');checks++;
   }
   continue;
  }await frame.waitForFunction(()=>typeof pmsmState==='function');await page.waitForTimeout(350);
  for(const [width,height]of [[1440,1000],[1920,1080],[1280,720],[800,900],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(200);await verify(frame);}
  await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(200);
  // Both torque tasks now share the map tab. The drive starts only when
  // the user explicitly presses Play and keeps its state when paused.
  for(const step of [0,1,2,3]){
   if(step===1)await frame.locator('#mapTask').selectOption('1');
   else await frame.locator(`[data-step="${step}"]`).click();
   await page.waitForTimeout(250);await verify(frame);
   assert.equal(await frame.evaluate(()=>pmsmState().step),step);
   if(step===2){
    const play=frame.locator('#play');
    assert(!await frame.evaluate(()=>pmsmState().playing));
    await play.click();await frame.waitForFunction(()=>pmsmState().run.n>200);
    await play.click();const n=await frame.evaluate(()=>pmsmState().run.n);
    await page.waitForTimeout(250);assert.equal(await frame.evaluate(()=>pmsmState().run.n),n);
    await play.click();await frame.waitForFunction(n=>pmsmState().run.n>n,n);await play.click();
   }
   await page.screenshot({path:path.join(out,id+'-'+step+'.png')});
  }
  await frame.locator('[data-step="0"]').click();await frame.locator('#mapTask').selectOption('0');
  await frame.locator('#speed').fill('3000');await frame.locator('#speed').dispatchEvent('input');await verify(frame);
  await frame.locator('#viewOptions').click();await frame.locator('#family').check();
  await frame.locator('#plotSettings [data-close]').click();await verify(frame);
  await page.screenshot({path:path.join(out,'limits-family.png')});
  await page.locator('#import-fullscreen').click();await page.waitForTimeout(200);await verify(frame);await page.locator('#import-fullscreen').click();await page.waitForTimeout(200);await verify(frame);
 }
 assert.deepEqual(errors,[]);console.log(`PASS: ${checks} checks including 900×500 slider, chart and arrow drags, 8 IPMSM and 8 SPMSM currents, saving, overwriting, clearing, all drive modes, fullscreen, start/pause/resume, strict canvas bounds, KaTeX and browser errors.`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
