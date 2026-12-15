'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[__dirname,path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const root=path.resolve(__dirname,'../../versions/telefon'),base=pathToFileURL(path.join(root,'web/index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try{
 for(const [width,height] of [[360,800],[390,844]]){
  const dir=path.join(root,'snimky',String(width));
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'cs-CZ'});
  page.setDefaultTimeout(7500);await page.route(/^https?:/,r=>r.abort());
  const log={width,height,areas:[],errors:[]};page.on('pageerror',e=>log.errors.push(e.message));
  try{
   const original=pathToFileURL(path.resolve(root,'../aktualni/web/index.html')).href;
   const links=async()=>page.locator('a.card,.lessonLink,a.fusion-gallery-link').evaluateAll(a=>a.map(e=>e.getAttribute('href')).filter(Boolean).sort());
   const areaLinks=()=>page.locator('.physics-areas > a.physics-area-link').evaluateAll(cards=>cards.map(card=>({href:card.getAttribute('href'), title:card.querySelector('h2').textContent})));
   await page.goto(original);
   const areas=await areaLinks();
   await page.goto(base);
   if(JSON.stringify(areas)!==JSON.stringify(await areaLinks()))log.errors.push('Odlišné oblasti hlavního rozcestníku');
   await page.screenshot({path:path.join(dir,'rozcestnik.jpg'),quality:92,fullPage:true});
   for(const {href,title} of areas){
    const name=href.startsWith('#group-area-')?href.slice('#group-area-'.length):href.replace(/\/index\.html$/,'').replace(/\.html$/,'').replaceAll('/','-');
    const card=page.locator(`.physics-area-link[href="${href}"]`);
    await page.goto(original);await card.click();await page.waitForTimeout(360);
    const source=await links();
    await page.goto(base);await card.tap();await page.waitForTimeout(360);
    const copy=await links();
    if(JSON.stringify(source)!==JSON.stringify(copy))log.errors.push('Odlišné odkazy '+name);
    const rec=await page.evaluate(()=>({url:location.pathname.split('/').pop()+location.hash,x:document.documentElement.scrollWidth-innerWidth,heading:document.querySelector('.physics-breadcrumb,h1')?.innerText,items:document.querySelectorAll('a.card,.lessonLink,summary.group-banner').length}));
    log.areas.push({name,title,...rec,source,copy});await page.screenshot({path:path.join(dir,'oblast-'+name+'.jpg'),quality:92});
   }
   await page.goto(base+'#group-area-drives');
   const link=page.locator('a[href="#em09-diody"]').first();
   if(!await link.isVisible())await page.locator('summary.group-banner').filter({hasText:'Výkonové měniče'}).first().tap();
   await link.tap();await page.waitForTimeout(560);
   const main=page.frameLocator('#app iframe').first();
   await main.locator('#plot:visible').waitFor();
   log.lesson=await main.locator('h1').first().innerText();
   await main.locator('a.back').first().tap();await page.waitForTimeout(440);
   log.back=page.url().split('/').pop();log.returned=await page.locator('a[href="#em09-diody"]').first().isVisible();
  }catch(e){log.errors.push(e.message.slice(0,350))}
  finally{await page.close();console.log(width,log.areas.map(a=>[a.name,a.x,a.items]),log.lesson,log.back,log.returned,log.errors);fs.writeFileSync(path.join(root,'snimky','navigace-'+width+'.json'),JSON.stringify(log,null,2));if(log.errors.length)process.exitCode=1;}
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

