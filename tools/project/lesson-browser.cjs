'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const {fs,path}=require('./common.cjs');
const idle=frame=>frame.evaluate(async()=>{
 await document.fonts.ready;
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(1))));
});
async function watch(frame,selectors){
 await frame.evaluate(names=>{
  // All geometry is in CSS pixels of the top window. Compare successive samples only within one route.
  const rect=selector=>{
   const element=document.querySelector(selector);
   const b=element.getBoundingClientRect();
   let [x,y,w,h]=[b.x,b.y,b.width,b.height],win=window;
   while(win!==win.parent){
    const f=win.frameElement,r=f.getBoundingClientRect();
    const sx=r.width/f.offsetWidth,sy=r.height/f.offsetHeight;
    x=r.x+(x+f.clientLeft)*sx;y=r.y+(y+f.clientTop)*sy;w*=sx;h*=sy;win=win.parent;
   }
   if(!w||!h)throw Error(selector);
   return [x,y,w,h];
  };
  const measure=()=>names.flatMap(rect),base=measure();
  let frame,max=0,samples=0;
  function sample(){
   const curr=measure();
   max=Math.max(max,...curr.map((n,i)=>Math.abs(n-base[i])));
   samples++;frame=requestAnimationFrame(sample);
  }
  sample();
  window.finishGeometry=()=>{cancelAnimationFrame(frame);return {max,samples}};
 },selectors);
}
function stable(log){
 assert(log.samples>=5&&log.max<=1,'Posun během ovládání '+JSON.stringify(log));
}
async function drag(page,slider,mobile){
 const box=await slider.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
 const values=[];
 const steps=[-24,2,28];
 if(mobile){
  const cdp=await page.context().newCDPSession(page);
  const event=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]});
  await event('touchStart',0);
  for(const dx of steps){await event('touchMove',dx);await page.waitForTimeout(70);values.push(await slider.inputValue())}
  await event('touchEnd',0);await cdp.detach();
 }else{
  await page.mouse.move(x,y);await page.mouse.down();
  for(const dx of steps){await page.mouse.move(x+dx,y,{steps:4});values.push(await slider.inputValue())}
  await page.mouse.up();
 }
 assert(+values[0]<90&&+values[1]===90&&+values[2]>90,'Přichycení a uvolnění '+values);
 return values;
}
async function check(browser,url,profile,plan,folder){
 const [width,height]=profile,mobile=width===390,trial=!plan;
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
 try{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(url);
  const keys=plan||{slider:'#angle',reset:'#reset',play:'#toggle',anchor:'output',graphic:'#plot',guide:'#guide',view:'main'};
  let f=page.mainFrame();
  if(plan?.iframe){await page.locator(plan.iframe).waitFor();f=await (await page.locator(plan.iframe).elementHandle()).contentFrame()}
  await f.locator(keys.view).waitFor();
  await idle(f);
  const slider=f.locator(keys.slider);
  const click=selector=>mobile?f.locator(selector).tap():f.locator(selector).click();
  assert(await f.evaluate(()=>!!window.HiFyzikoGraphics&&!!window.PowerLabRangeStops));
  assert(await slider.evaluate(e=>!!(e.dataset.lessonDetents||e.dataset.rangeAnchors||e.list)));
  const selectors=['slider','anchor','graphic','play','reset','guide'].map(k=>keys[k]);
  if(trial)selectors.push('#curve');
  const start=await slider.inputValue();
  const expected=await slider.evaluate(e=>[e.min,e.max,e.min]);
  const log={width,height,id:plan?.id||'vzor',changes:[]};
  if(trial){
   await watch(f,selectors);
   await f.locator('#reset').evaluate(el=>el.style.transform='translateY(12px)');
   await idle(f);
   await f.locator('#reset').evaluate(el=>el.style.transform='');
   await idle(f);await idle(f);
   const artificial=await f.evaluate(()=>finishGeometry());
   assert(artificial.max>=11);
   assert.throws(()=>stable(artificial),/Posun/);log.negative=artificial.max;
  }
  await watch(f,selectors);
  for(const target of expected){
   const key=target===expected[0]?'Home':'End';
   await slider.press(key);await idle(f);
   assert.equal(await slider.inputValue(),target);log.changes.push(target);
   if(trial){
    const x=await f.locator('#tip').getAttribute('cx');
    assert(Math.abs(Number(x)-(+target===0?100:-100))<1e-6);
    assert.equal(+await f.locator('#point').getAttribute('cy'),+target===0?21:165);
   }
  }
  await click(keys.reset);await idle(f);assert.equal(await slider.inputValue(),start);
  if(trial){
   log.drag=await drag(page,slider,mobile);
   await click(keys.reset);
   await slider.press('ArrowRight');assert.equal(await slider.inputValue(),'91');
   await click(keys.reset);
  }
  await click(keys.play);await page.waitForTimeout(270);
  await click(keys.play);await idle(f);
  const paused=await slider.inputValue();
  if(trial)assert.notEqual(paused,start);
  await page.waitForTimeout(125);
  assert.equal(await slider.inputValue(),paused);
  await click(keys.reset);await idle(f);
  Object.assign(log,await f.evaluate(()=>finishGeometry()));stable(log);
  if(trial){
   await click(keys.guide);await f.locator('dialog[open] .katex').waitFor();
   await click('dialog button');await idle(f);
   await page.screenshot({path:path.join(folder,'vzor-'+width+'.png')});
   log.life=await f.evaluate(async()=>{
    const active=new Set(),handlers=new Set(),resize=new Set();
    const raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
    const original=window.ResizeObserver;
    window.ResizeObserver=class extends original{
     observe(...args){resize.add(this);return super.observe(...args)}
     disconnect(){resize.delete(this);super.disconnect()}
    };
    const add=EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener=function(type,fn,opts){
     if(opts?.signal){handlers.add(fn);add.call(opts.signal,'abort',()=>handlers.delete(fn),{once:true})}
     return add.apply(this,arguments);
    };
    let maximum=0;
    window.requestAnimationFrame=function(fn){
     const key=raf(t=>{active.delete(key);fn(t)});
     active.add(key);maximum=Math.max(maximum,active.size);return key;
    };
    window.cancelAnimationFrame=key=>{active.delete(key);cancel(key)};
    const residual=()=>[active.size,handlers.size,resize.size,document.querySelector('main').childElementCount];
    const samples=[];
    try{
     dispose();
     for(let i=0;i<8;i++){
      enter();const run=document.querySelector('#toggle');
      run.click();run.click();run.click();
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      if(active.size)throw Error('Skrytá scéna stále běží');
      delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
      if(active.size!==1)throw Error('Obnova hodin');
      dispose();samples.push(residual());
     }
    }finally{
     window.requestAnimationFrame=raf;window.cancelAnimationFrame=cancel;
     window.ResizeObserver=original;EventTarget.prototype.addEventListener=add;
    }
    enter();
    return {maximum,samples};
   });
   assert.equal(log.life.maximum,1);assert(log.life.samples.flat().every(n=>n===0));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(log));
  return log;
 }finally{await page.close()}
}
module.exports=async(specimen,hub,plans,profiles)=>{
 const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
 const folder=path.dirname(specimen),results=[];
 try{
  for(const plan of [null,...plans])for(const size of profiles){
   const url=plan?pathToFileURL(hub).href+'#'+plan.id:pathToFileURL(specimen).href;
   results.push(await check(browser,url,size,plan,folder));
  }
  fs.writeFileSync(path.join(folder,'check.json'),JSON.stringify(results,null,2));
 }finally{await browser.close()}
};

