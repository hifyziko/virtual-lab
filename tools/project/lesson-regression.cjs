'use strict';
// Reproduce failures that can pass a load-only or model-only test.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {root,path}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');

// Check the projected SVG and typeset boxes, including the stroke of the active phase.
async function machineGraphics(load,mobile){
 const press=async el=>mobile?el.tap():el.click();
 const sm=await load('sm01-princip','#characteristic .moment-curves path:last-child');
 const plot=sm.locator('#characteristic');
 const spans=[];
 for(const enabled of [true,false,true]){
  const toggle=sm.locator('#excitation');
  if(await toggle.isChecked()!==enabled)await press(toggle);
  await sm.waitForFunction(v=>window.syncPrincipState().excitation===v,enabled);
  const fraction=await plot.evaluate(svg=>{
   const range=svg.querySelector('[data-regime="motor"]').getBoundingClientRect();
   const wave=svg.querySelector('.moment-curves path:last-child').getBoundingClientRect();
   const ref=svg.querySelector('[data-reference="shaft-load"]').getBoundingClientRect();
   if(Math.abs(ref.y-range.y-range.height/2)>1||Math.abs(wave.width-2*range.width)>1)return 0;
   return wave.height/range.height;
  });
  assert(fraction>.8&&fraction<.99,'SM01 • využití osy momentu '+fraction);
  spans.push(+fraction.toFixed(3));
 }
 assert.equal(spans[0],spans[2]);
 // Real pointer events catch a collapsed inspector even if all SVG metrics pass.
 await press(sm.locator('#loadStepAbove'));
 assert(await sm.evaluate(()=>syncPrincipState().load>SyncPrinciple.loadLimits(syncPrincipState()).capacity));
 await press(sm.locator('#stop'));
 assert.equal(await sm.evaluate(()=>syncPrincipState().drive),'hand');
 await press(sm.locator('#slow'));
 assert.equal(await sm.evaluate(()=>syncPrincipState().drive),'auto');
 const dc=await load('dc15-bldc','#bc-bridge');
 await press(dc.locator('#bc-play'));
 await dc.waitForFunction(()=>window.dcBLDCState().current>0);
 let gap=Infinity;
 for(let k=0;k<6;k++){
  await press(dc.locator('[data-bc-sector="'+k+'"]'));
  const axis=await dc.locator('#bc-bridge').evaluate(svg=>{
   const labels=[...svg.querySelectorAll('foreignObject .katex')].map(e=>e.getBoundingClientRect());
   const clearances=[];
   for(const wire of svg.querySelectorAll('path')){
    const bends=/^M[\d.]+ ([\d.]+)H([\d.]+)V([\d.]+)H[\d.]+V[\d.]+H/.exec(wire.getAttribute('d'));
    if(!bends)continue;
    const ctm=wire.getScreenCTM(),radius=parseFloat(getComputedStyle(wire).strokeWidth)*ctm.a/2;
    const a=new DOMPoint(+bends[2],+bends[1]).matrixTransform(ctm);
    const b=new DOMPoint(+bends[2],+bends[3]).matrixTransform(ctm);
    const near=labels.filter(l=>l.top<b.y&&l.bottom>a.y);
    clearances.push(Math.min(...near.map(l=>Math.max(l.left-a.x,a.x-l.right)-radius)));
   }
   return {angle:window.dcBLDCState().angle,clearances};
  });
  assert.equal(axis.angle,60*k+30);
  assert.equal(axis.clearances.length,3);
  assert(axis.clearances.every(x=>Number.isFinite(x)&&x>1),'DC15 • průchod mezi popisky '+axis.clearances);
  gap=Math.min(gap,...axis.clearances);
 }
 return {spans,gap:+gap.toFixed(2)};
}

async function run(){
 const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
 try{
  for(const [width,height] of [[1366,620],[1920,1080],[390,844]]){
   const mobile=width===390,errors=[];
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'cs-CZ',deviceScaleFactor:1});
   page.on('pageerror',err=>errors.push(err.message));
   await page.route(/^https?:/,route=>route.abort());
   const url=pathToFileURL(path.join(root,'versions',mobile?'telefon':'aktualni','web/index.html')).href;
   async function load(id,selector){
    await page.goto(url+'#'+id);
    const deadline=Date.now()+30000;
    while(Date.now()<deadline){
     for(const frame of page.frames()){
      if(await frame.locator(selector).first().isVisible().catch(()=>false)){
       await frame.evaluate(async()=>document.fonts.ready);
       return frame;
      }
     }
     await page.waitForTimeout(100);
    }
    throw Error('Chybí '+id+' '+selector);
   }
   const f=await load('em13-jednofazovy','#refHz');
   const range=f.locator('#refHz');
   const trace=[];
   for(const key of ['Home','End','Home','ArrowRight']){
    await range.press(key);
    await f.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))));
    trace.push(+await range.inputValue());
    assert.equal(await f.locator('svg [d*="NaN"],svg [points*="NaN"]').count(),0);
   }
   assert.deepEqual(trace,[1,100,1,2]);
   const rod=await load('em04-pohybove-napeti','#sp-rod-b');
   await rod.locator('#sp-rod-b').scrollIntoViewIfNeeded();
   const left=await rod.locator('#sp-rod-v').boundingBox(),right=await rod.locator('#sp-rod-b').boundingBox();
   assert(left.x>=-1&&right.x+right.width<=width+1);
   assert(left.x+left.width<=right.x+1||left.y+left.height<=right.y+1,'Překryv posuvníků');
   const tunnel=await load('fu01-reakce','#tunnelVideoOpen');
   const open=tunnel.locator('#tunnelVideoOpen');
   if(mobile)await open.tap();else await open.click();
   await tunnel.waitForFunction(()=>document.querySelector('#waveLoading').hidden&&!document.querySelector('#waveTime').disabled,null,{timeout:45000});
   const buttons=tunnel.locator('#tunnelVideoDialog button:visible');
   assert.equal(await buttons.count(),3);
   const contrast=[];
   for(const button of await buttons.all()){
    for(const state of ['normal','focus','hover']){
     if(state==='focus')await button.focus();
     if(state==='hover')await button.hover();
     const ratio=await button.evaluate(el=>{
      const c=getComputedStyle(el);
      function luminance(s){
       const rgb=s.match(/[\d.]+/g).map(Number);
       if(rgb.length>3&&rgb[3]!==1)throw Error('Změř také podklad u průhledné barvy');
       return rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
        .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      }
      const a=luminance(c.color),b=luminance(c.backgroundColor);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
     });
     assert(ratio>=4.5,'FU01 • '+state+' '+ratio);contrast.push(+ratio.toFixed(2));
    }
   }
   await tunnel.locator('#tunnelVideoDialog button:visible').first().click();
   const transformer=await load('tr06-hodinove-cislo','#next');
   const back=transformer.locator('a.back[href*="group-transformer"]');
   assert.equal(await back.evaluate(a=>a.href),url+'#group-transformer');
   // The prototype link is hidden in the embedded lesson. Verify its effective destination too.
   await back.evaluate(a=>a.click());
   await page.waitForURL(url+'#group-transformer');
   await page.locator('#group-transformer').first().waitFor();
   const machines=await machineGraphics(load,mobile);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({width,height,trace,rodRight:right.x+right.width,contrast,machines,errors}));
   await page.close();
  }
 }finally{await browser.close()}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports=run;
