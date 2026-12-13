'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url');
const C=require('../project/common.cjs');
const root=path.resolve(__dirname,'../../versions/telefon'),web=path.join(root,'web'),base=pathToFileURL(path.join(web,'index.html')).href;
const fallback=path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[__dirname,fallback]}));
const {PNG}=require(require.resolve('pngjs',{paths:[__dirname,fallback]}));
const manifest=C.json(path.join(root,'puvod.json')),orig=new Map();
for(const f of manifest.files){
 const ref=path.join(root,'zaklad',f.path),copy=fs.existsSync(ref);
 const b=fs.readFileSync(copy?ref:path.join(web,f.path));if(C.sha(b)!==f.sha256)throw Error('Změněný podklad '+f.path);
 if(copy)orig.set(f.path,b);
}
function geo(){
 const elements=[...document.querySelectorAll('header,.panel,.modulehead,section,canvas,svg,iframe,input,select,button,output')].filter(e=>e.clientWidth>0&&!e.closest('.katex,svg *,dialog:not([open])'));
 return elements.map(e=>{const r=e.getBoundingClientRect();return [e.localName,e.id,...['x','y','width','height'].map(k=>Math.round(100*r[k])/100),e.matches('input,select')?e.value:null]});
}
const cases=process.argv.slice(2);
if(!cases.length)cases.push('home','group-converters','01-drazky','03-pohyb','dc01-princip','hf-skin-proximity','sm02-schema','fu04-udrzeni','mat-derivace','em19-hodnoty','em06-vlna','em09-diody','cv-fazory','cv-jizda','cv-krok','cv-sit','cv-vodice','cv-motory','em08-stridac','em11-pwm','em18-vykon','em21-fft','fu13-ohrev','fu14-milniky','fu16-eccd','fu18-injektor');
const dir=path.join(root,'snimky/pc');fs.mkdirSync(dir,{recursive:true});
async function one(ctx,original,id,width,control=false){
 const page=await ctx.browser().newPage({viewport:{width,height:width===1536?864:1440},locale:'cs-CZ'});page.setDefaultTimeout(4500);
 await page.route(/^https?:/,r=>r.abort());
 const route=id==='home'?base:id.startsWith('cv-')?new URL('cviceni.html#'+id.slice(3),base).href:base+'#'+id;
 const errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,200)));
 try{
  await page.route(/^file:/,r=>{
   const name=path.relative(web,fileURLToPath(r.request().url())).split(path.sep).join('/');
   return orig.has(name)?r.fulfill({body:original?orig.get(name):fs.readFileSync(path.join(web,name)),contentType:'text/html; charset=utf-8'}):r.continue();
  });
  await page.addInitScript(()=>{let seed=31;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  const fixed=!!process.env.LAB_CLOCK;
  if(fixed){
   await page.clock.install({time:new Date('2026-12-12T12:00:00Z')});
   await page.clock.pauseAt(new Date('2026-12-12T12:00:02Z'));
  }
  await page.goto(route,{timeout:16000});
  const injected=await page.evaluate(()=>[document.documentElement.classList.contains('telefon'),!!document.querySelector('link[href^="telefon"],script[src*="telefon-pokusy"]')]);
  if(injected[0]||injected[1]===original)throw Error('Neshoda vstupu '+id+' '+original+' '+injected);
  if(fixed){
   for(let i=0;i<5;i++){await page.clock.runFor(64);await page.waitForTimeout(230)}
  }else{
   await page.waitForTimeout(330);await page.waitForFunction(()=>!document.querySelector('#app .lab-loading,#app .fusion-module-loading'),null,{timeout:13000});await page.waitForTimeout(230);
  }
  const target=page.frames()[1]||page.mainFrame();await Promise.all(page.frames().map(f=>f.evaluate(()=>document.fonts.ready)));
  if(!fixed)await page.waitForTimeout(500);
  if(fixed){
   const view=page.viewportSize();
   await page.setViewportSize({...view,width:view.width-2});await page.clock.runFor(160);
   await page.setViewportSize(view);await page.clock.runFor(320);
  }
  const capture=async (suffix)=>{
   const geometry=await Promise.all(page.frames().map(f=>f.evaluate(geo)));
   const pathName=width+'-'+id+(original?'-puvodni':'-kopie')+suffix+'.png';
   const buf=await page.screenshot({...(control?{}:{path:path.join(dir,pathName)}),animations:'disabled',timeout:8500});
   return {geometry,buf,pathName};
  };
  const initial=await capture('');let change=null,after;
  const slider=target.locator('input[type=range]:visible:enabled').first();
  if(await slider.count()){
   const before=await slider.inputValue(),v=await slider.evaluate(e=>({id:e.id,min:+e.min,max:e.max?+e.max:100}));
   const box=await slider.boundingBox();
   if(box&&box.y>0&&box.y+box.height<page.viewportSize().height){
    await page.mouse.click(box.x+box.width*(+before<(v.max+v.min)/2?.69:.31),box.y+box.height/2);
    const value=await slider.inputValue();
    if(before!==value){
     change={id:v.id,before,value};await page.mouse.move(1,1);if(fixed)await page.clock.runFor(420);await page.waitForTimeout(430);after=await capture('-zmena');
    }
   }
  }
  return {initial,change,after,errors};
 }finally{await page.close()}
}
function diff(a,b){
 if(!a||!b)return null;
 let px=0;
 if(!a.buf.equals(b.buf)){
  const da=PNG.sync.read(a.buf).data,db=PNG.sync.read(b.buf).data;
  for(let i=0;i<da.length;i+=4)if(da[i]!==db[i]||da[i+1]!==db[i+1]||da[i+2]!==db[i+2])px++;
 }
 const delta=a.geometry.flat().map((r,i)=>[r,b.geometry.flat()[i]]).filter(([a,b])=>JSON.stringify(a)!==JSON.stringify(b)).slice(0,5);
 return {original:a.pathName,copy:b.pathName,geometry:JSON.stringify(a.geometry)===JSON.stringify(b.geometry),count:a.geometry.flat().length,px,delta};
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true,args:['--disable-gpu']});
 try{
 for(const [width,height] of [[1536,864],[2560,1440]]){
  const ctx=await browser.newContext({viewport:{width,height},locale:'cs-CZ'});await ctx.route(/^https?:/,r=>r.abort());
  for(const id of cases){
   try{
    const ref=process.env.LAB_REPEAT?await one(ctx,true,id,width,true):null;
    const a=await one(ctx,true,id,width),b=await one(ctx,false,id,width);
    const result={id,width,height,browser:browser.version(),clock:!!process.env.LAB_CLOCK,initial:diff(a.initial,b.initial),change:a.change,sameChange:JSON.stringify(a.change)===JSON.stringify(b.change),after:diff(a.after,b.after),errors:[...a.errors,...b.errors]};
    if(ref)result.baseline={initial:diff(ref.initial,a.initial).px,after:diff(ref.after,a.after)?.px};
    fs.writeFileSync(path.join(dir,width+'-'+id+'.json'),JSON.stringify(result,null,2));console.log(width,id,result.initial.geometry,result.initial.px,result.sameChange,result.after?.geometry,result.after?.px,result.errors,result.baseline||'');
   }catch(err){console.error(id,err.message.slice(0,280));process.exitCode=1}
  }
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

