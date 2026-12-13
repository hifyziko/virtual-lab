'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[__dirname,path.join(require('os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const root=path.resolve(__dirname,'../../versions/telefon');
const base=require('node:url').pathToFileURL(path.join(root,'web/index.html')).href;
const width=Number(process.argv[2]||360),height=width===360?800:844;
const dir=path.join(root,'snimky','detail',String(width));
fs.mkdirSync(dir,{recursive:true});
const ids=process.argv.slice(3);
const active=require(path.join(root,'snimky',String(width),'katalog.json')).map(m=>m.id);
if(!ids.length)ids.push(...Object.keys(require('./druhy-pruchod.json')).filter(id=>active.includes(id)));
async function test(browser,id){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'cs-CZ'});
 await p.route(/^https?:/,r=>r.abort());
 p.setDefaultTimeout(8000);
 const result={id,width,height,states:[],errors:[]};
 p.on('pageerror',e=>result.errors.push(e.message.slice(0,150)));
 try{
  const url=id==='cv-fazory'?new URL('cviceni.html#fazory',base).href:base+'#'+id;
  await p.goto(url,{timeout:15000});
  await p.waitForTimeout(950);
  await p.waitForFunction(()=>!document.querySelector('#app .lab-loading,#app .fusion-module-loading'),null,{timeout:14000});
  const f=p.frames()[1]||p.mainFrame(),el=s=>f.locator(s).first();
  await f.evaluate(()=>document.fonts.ready);
  const tap=s=>el(s).tap();
  async function drag(s,x,y,toX,toY){
   const target=el(s);
   await target.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(120);
   const b=await target.boundingBox(),cdp=await p.context().newCDPSession(p);
   for(let i=0;i<=10;i++){
    const point={x:b.x+b.width*(x+(toX-x)*i/10),y:b.y+b.height*(y+(toY-y)*i/10)};
    await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point]});
    await p.waitForTimeout(22);
   }
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await cdp.detach();
  }
  async function slide(s,value){
   const input=el(s),w=await input.evaluate(e=>e.clientWidth);
   await input.tap({position:{x:Math.min(w-2,Math.max(2,Math.round(w*value))),y:10}});
  }
  async function shot(title,selector){
   await p.waitForTimeout(190);
   if(selector)await el(selector).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(130);
   const file=id+'-'+(result.states.length+1)+'.jpg';
   const info=await f.evaluate(()=>{
    const d=document.documentElement;
    const controls=[...document.querySelectorAll('input[type=range],select')].filter(e=>e.clientWidth).map(e=>[e.id,e.value]);
    const v=document.querySelector('video');
    return {extra:d.scrollWidth-d.clientWidth,controls,time:v?.currentTime,ready:v?.readyState};
   });
   await p.screenshot({path:path.join(dir,file),quality:92,timeout:8500});
   result.states.push({title,file,...info});
  }
  switch(id){
   case 'em21-fft':
    await slide('#fold',.85);await el('#component').selectOption({index:2});
    await drag('#scene',.5,.55,.72,.44);await shot('Po otočení scény','#scene');break;
   case 'em08-stridac':
    for(const mode of [0,1,2]){
     await el('#mode').selectOption({index:mode});
     for(const btn of await f.locator('#probes button').all()){
      await btn.tap();await shot(await btn.innerText(),'#circuit');
     }
    }break;
   case 'em11-pwm':
    await slide('#carrier',.98);await slide('#timebase',.95);await shot('Detail pulzů','#plot');break;
   case 'fu14-milniky':
    await tap('#details');await shot('Podrobné popisky','#plant');await tap('#details');await shot('Přehled','#plant');break;
   case 'fu18-injektor':
    await slide('#seek',.45);await shot('Posun děje','#line');break;
   case 'fu16-eccd':await tap('#tune');await shot('Po naladění','#relax-detail');break;
   case 'fu13-ohrev':await tap('#tune-resonance');await shot('Rezonance','#orbit');break;
   case 'fu04-udrzeni':await tap('#side');await slide('#pitch',.75);await shot('Změna úhlu','#scene');break;
   case 'fu10-compass':
    await slide('#seek',.45);await shot('Posun záznamu','video');
    if(await el('video').evaluate(v=>v.paused))await tap('#play');
    await p.waitForTimeout(850);await shot('Přehrávání','video');break;
   case 'em06-vlna':
    await drag('#probe',.35,.5,.75,.5);await shot('Posun sondy','#graph');
    await f.getByText('EM vlna v prostoru',{exact:true}).first().tap();await shot('Prostorová vlna','#scene');break;
   case 'mat-operace':
    for(const name of ['Součin','Podíl','Operátor a']){
     await f.getByRole('button',{name,exact:true}).tap();if(await el('#range-x').isVisible())await slide('#range-x',.91);await shot(name,'#plot');
    }break;
   case 'cv-fazory':
    await tap('#difficulty');await shot('Těžší zadání','.ph-area canvas');
    await drag('.ph-area canvas',.6,.24,.68,.59);await shot('Tah přes rozhraní','.ph-area canvas');break;
   case '01-drazky':
    await slide('#parameter-slider-1',.98);await slide('#parameter-slider-2',.98);
    await f.waitForFunction(()=>!document.body.innerText.includes('Počítám pole'),null,{timeout:45000});
    await shot('Husté vinutí','#winding-field-view');break;
   case 'sm08-rotor-dq':
    await tap('#play');await p.waitForTimeout(5500);await shot('Běh rotoru','#abcChart');
    await p.waitForTimeout(7800);await shot('Po 13 s','#abcChart');break;
   case 'em01-pohybove-napeti':
    await drag('#rod-position',.08,.5,.93,.5);await shot('Pohyb tyče','#rod-waveforms');
    for(let i=0;i<5;i++){
     await p.waitForTimeout(2900);
     await drag('#rod-position',i%2?.1:.9,.5,i%2?.9:.1,.5);
    }
    await shot('Delší stopa','#rod-waveforms');break;
   case 'em18-vykon':
    for(const name of ['Jeden elektron','Celý úsek','Napětí','Proud','Výkon']){
     await f.getByRole('button',{name,exact:true}).tap();await shot(name);
    }break;
  }
 }catch(e){result.errors.push(e.message.slice(0,220))}
 finally{
  fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(result,null,2));
  console.log(id,result.states.length,result.states.map(s=>s.extra).join(','),result.errors);
  await p.close();
 }
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try{async function worker(){while(ids.length)await test(browser,ids.shift())}
 await Promise.all([worker(),worker()])}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

