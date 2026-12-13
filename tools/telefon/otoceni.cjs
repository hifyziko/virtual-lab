'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../versions/telefon'),base=pathToFileURL(path.join(root,'web/index.html')).href;
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[__dirname,path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const cases=process.argv.slice(2);
if(!cases.length)cases.push('01-drazky','hf-skin-proximity','em09-diody','em19-hodnoty','em06-vlna','mat-derivace','em21-fft','fu04-udrzeni','cv-fazory','cv-jizda');
const dir=path.join(root,'snimky/otoceni');fs.mkdirSync(dir,{recursive:true});
const hash=async frame=>frame.evaluate(()=>{
 const arr=[...document.querySelectorAll('svg,canvas')].filter(e=>e.clientHeight>85&&e.clientWidth>180&&!e.closest('svg *,.katex,dialog'));
 return arr.map(e=>{
   const name=e.id||e.parentElement.className;
   let d='';try{d=e.localName==='svg'?[...e.querySelectorAll('path,polyline,polygon,line,circle')].map(p=>['d','points','x1','y1','x2','y2','cx','cy'].map(k=>p.getAttribute(k)).join(',')).join(' '):e.toDataURL()}catch{}
   let h=0;for(let i=0;i<d.length;i++)h=Math.imul(31,h)+d.charCodeAt(i)|0;return [name,h,d.length];
 });
});
const measure=async p=>Promise.all(p.frames().map(f=>f.evaluate(()=>({w:innerWidth,h:innerHeight,x:document.documentElement.scrollWidth-document.documentElement.clientWidth,phone:document.documentElement.classList.contains('telefon')}))));
(async()=>{
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try{
 for(const id of cases){
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:412,height:915},deviceScaleFactor:1,locale:'cs-CZ'});
  await ctx.route(/^https?:/,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(7500);
  const data={id,browser:browser.version(),errors:[]};p.on('pageerror',e=>data.errors.push(e.message.slice(0,200)));
  const photo=async s=>p.screenshot({path:path.join(dir,id+'-'+s+'.jpg'),quality:92,timeout:9500});
  try{
   const url=id.startsWith('cv-')?new URL('cviceni.html#'+id.slice(3),base).href:base+'#'+id;
   await p.goto(url,{timeout:16000});await p.waitForTimeout(360);await p.waitForFunction(()=>!document.querySelector('#app .lab-loading,#app .fusion-module-loading'),null,{timeout:16000});await p.waitForTimeout(350);
   const f=p.frames()[1]||p.mainFrame();await f.evaluate(()=>document.fonts.ready);
   const graph=f.locator('#plot:visible,#signal:visible,#spectrum:visible,.ph-area canvas:visible').first();
   async function plot(s){
    if(await graph.count()){
     await graph.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await photo(s);
    }
   }
   data.portrait=await measure(p);await photo('start');
   const scroll=async()=>Promise.all(p.frames().map(fr=>fr.evaluate(()=>({y:scrollY,limit:document.documentElement.scrollHeight-innerHeight}))));
   const startScroll=await scroll();
   if(startScroll.some(s=>s.limit>4)){
    const cdp=await ctx.newCDPSession(p);
    for(let i=0;i<=10;i++){
     await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:3,y:700-38*i}]});await p.waitForTimeout(23);
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(500);
    data.scroll={start:startScroll,after:await scroll()};
    await cdp.detach();
    for(const fr of p.frames())await fr.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   }
   await plot('grafy-pred');data.before=await hash(f);
   const ph=id==='cv-fazory';
   const el=f.locator(ph?'.ph-area canvas':'input[type=range]:visible:enabled').first();
   const value=()=>ph?f.locator('.ph-read').innerText():el.inputValue();
   data.start=await value();
   if(ph)await el.tap({position:{x:214,y:74}});
   else{
    const [x,y]=await el.evaluate(e=>[Math.round(e.clientWidth*(+e.value>(+e.min+Number(e.max||100))/2?.27:.74)),Math.floor(e.clientHeight/2)]);
    await el.tap({position:{x,y}});
   }
   await p.waitForTimeout(440);data.newValue=await value();data.after=await hash(f);
   data.changed=data.after.filter(([name,h],i)=>data.before[i]?.[1]!==h).map(a=>a[0]);
   await photo('zmena');await plot('grafy-po');
   for(const [suffix,width,height] of [['sirka',844,390],['navrat',412,915]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(480);
    data[suffix]={value:await value(),frames:await measure(p)};
    await f.evaluate(()=>scrollTo(0,0));await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);await photo(suffix);
   }
   if(id==='fu04-udrzeni'||id==='em09-diody'||id==='01-drazky'||id==='hf-skin-proximity'){
    const b=p.locator('[data-module-guide]:visible').first();
    const opener=await b.count()?b:f.locator('button.phone-guide:visible,[data-module-guide]:visible,#guide:visible').first();
    if(await opener.count()){
     await opener.tap();await p.waitForTimeout(300);
     data.guide=(await Promise.all(p.frames().map(fr=>fr.evaluate(()=>[...document.querySelectorAll('dialog[open],[role=dialog]')].filter(e=>e.clientWidth).map(e=>[e.id,e.clientWidth,e.scrollWidth,e.getBoundingClientRect().right]))))).flat();await photo('vyklad');
    }
   }
  }catch(e){data.failed=e.message.slice(0,250)}
  finally{fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(data,null,2));await ctx.close();console.log(id,data.start,data.newValue,data.sirka?.value,data.navrat?.value,data.changed,data.guide||'',data.failed||'',data.errors)}
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

