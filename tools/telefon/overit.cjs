'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../versions/telefon'),base=pathToFileURL(path.join(root,'web/index.html')).href;
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||['playwright',path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')].find(x=>{try{return !!require.resolve(x)}catch{return false}}));
const width=+process.argv[2]||390, height=({360:800,390:844,412:915,844:390})[width],chosen=process.argv.slice(3);
const dir=path.join(root,'snimky',String(width));fs.mkdirSync(dir,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(data,null,2));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const build=()=>Object.fromEntries(['index.html','cviceni.html',...fs.readdirSync(path.join(root,'web')).filter(n=>n.startsWith('telefon'))].map(n=>[n,sha(path.join(root,'web',n)).slice(0,12)]));
function metrics(){
 const d=document.documentElement,b=document.body, w=d.clientWidth;
 const ok=e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&e.getBoundingClientRect().width>0;
 const name=e=>e.localName+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'');
 const visible=[...b.querySelectorAll('main,section,article,.controls,.panel,canvas,svg,header,a,button,input,select,label,output,summary,h1,h2,h3,aside,nav,iframe,table')].filter(e=>!e.closest('svg *,[hidden],dialog:not([open]),.katex,details:not([open])>*:not(summary)')&&ok(e));
 const out=[],scroll=[],tiny=[],draw=[];
 for(const e of visible){let r=e.getBoundingClientRect();
  if(r.right>w+2||r.left< -2)out.push([name(e),Math.round(r.left),Math.round(r.right)]);
  if(e.scrollWidth>e.clientWidth+3&&e.clientWidth>10&&/auto|scroll/.test(getComputedStyle(e).overflowX)&&!e.matches('input,select')) scroll.push([name(e),e.scrollWidth-e.clientWidth]);
  if(e.matches('input[type=range]')&&r.width<39)tiny.push([name(e),Math.round(r.width)]);
  if(e.matches('canvas,svg')&&r.width>w*.4){
   draw.push([name(e),Math.round(r.width),Math.round(r.height)]);
   for(let owner=e.parentElement;owner&&owner!==b;owner=owner.parentElement){
    if(!owner.matches('main,.card,.panel,.plotcard,.wave-panel,.right-inner,.right-result'))continue;
    const box=owner.getBoundingClientRect();
    if(!box.width||getComputedStyle(owner).display==='contents')continue;
    if(r.top<box.top-2||r.bottom>box.bottom+2){
     out.push([name(e),name(owner),Math.round(r.top-box.top),Math.round(r.bottom-box.bottom)]);
     break;
    }
   }
  }
 }
 return {width:w,view:innerWidth,overflow:Math.max(d.scrollWidth,b.scrollWidth)-w,height:Math.round(Math.max(d.scrollHeight,b.scrollHeight)),out:out.slice(0,12),scroll:scroll.slice(0,10),tiny:tiny.slice(0,8),draw:draw.slice(0,16)};
}
async function run(){
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try{
 const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'cs-CZ'});
 await ctx.route(/^https?:/,route=>route.abort());
 const hub=await ctx.newPage();await hub.goto(base);await hub.waitForFunction(()=>window.Lab?.catalog?.length>50);
 const catalog=await hub.evaluate(()=>Lab.catalog.map(({id,title,group})=>({id,title,group})));
 const cv=new URL('cviceni.html',base).href;
 await hub.goto(cv);const ex=await hub.locator('.lessonLink').evaluateAll(a=>a.map(e=>({id:'cv-'+e.hash.slice(1),title:e.innerText,group:'cviceni'})));

 const raw=[{id:'home',title:'Laboratoř',group:'index'},{id:'group-converters',title:'Výkonové měniče',group:'index'},...catalog,{id:'cviceni',title:'Cvičení',group:'index'},...ex];
 const nav=require(path.join(root,'snimky','navigace-'+(width===360?360:390)+'.json'));
 const offered=new Set(nav.areas.flatMap(a=>a.source.map(h=>(a.name==='cviceni'?'cv-':'')+h.split('#').at(-1))));
 if(nav.errors.length||!nav.areas.length||nav.areas.some(a=>JSON.stringify(a.source)!==JSON.stringify(a.copy))||!nav.returned)throw Error('Zkontroluj navigaci');
 const all=raw.filter(m=>m.group==='index'||offered.has(m.id));
 if(all.length!==offered.size+3)throw Error('Neshoda katalogu');
 save('katalog',all);await hub.close();
 const todo=all.filter(m=>!chosen.length||chosen.some(s=>s===m.id||s==='@'+m.group||s.endsWith('*')&&m.id.startsWith(s.slice(0,-1))));
 console.log('Počet',todo.length,width,ex.map(e=>e.id));
 async function one({id,title,group}){
  let p=await ctx.newPage(),error=[],data={id,title,group,build:build(),width,height};
  p.setDefaultTimeout(9500);p.on('pageerror',err=>{if(error.length<3)error.push(err.message.slice(0,210))});
  const link=group==='cviceni'?cv+'#'+id.slice(3):id==='cviceni'?cv:id==='home'?base:base+'#'+id;
  try{
   await p.goto(link,{timeout:16000});await p.waitForTimeout(140);await p.waitForFunction(()=>!document.querySelector('#app .lab-loading,#app .fusion-module-loading'),null,{timeout:16000});
   const box=p.locator('#app iframe').first();if(await box.count())await box.waitFor({state:'visible'});
   await p.waitForTimeout(chosen.length&&todo.length<8?1100:300);
   const f=p.frames().find(f=>f.parentFrame()===p.mainFrame())||p.mainFrame();
   await f.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   const inspect=async()=>Promise.all([...new Set([p.mainFrame(),f])].map(fr=>fr.evaluate(metrics)));
   data.pre=await inspect();const photo=async suffix=>p.screenshot({path:path.join(dir,id+suffix+'.jpg'),quality:92,timeout:8500});
   await photo('');
   if(group!=='index'){
    const ranges=f.locator('input[type=range]:visible:enabled');
    for(let i=0;i<Math.min(5,await ranges.count());i++){
     const a=ranges.nth(i),before=await a.inputValue();
     const attrs=await a.evaluate(e=>({id:e.id||e.getAttribute('aria-label')||e.name||e.parentElement.innerText.slice(0,32),min:+e.min,max:e.max===''?100:+e.max,w:e.clientWidth,h:e.clientHeight}));
     if(attrs.w<32||attrs.h<2||attrs.min===attrs.max)continue;
     const t=(+before-attrs.min)/(attrs.max-attrs.min);
     await a.tap({position:{x:Math.round(attrs.w*(t<.5?.71:.29)),y:Math.floor(attrs.h/2)},timeout:chosen.length?6000:2500}).catch(()=>{});
     const after=await a.inputValue().catch(()=>null);
     if(after!==before&&after!==null){data.touch={id:attrs.id,before,after};break}
    }
    if(!data.touch&&['am04-trakcni','fu02-galerie','cv-motory'].includes(id)){
     const [btn,read]=id==='am04-trakcni'
       ?[f.locator('button:visible').filter({hasText:/Dynamika/i}).first(),e=>e.innerText]
       :id==='fu02-galerie'?[f.locator('#galleryNext'),e=>e.ownerDocument.querySelector('#galleryModel').value]

       :[f.locator('button[data-marker=B]').first(),e=>e.dataset.marker+' '+e.getAttribute('aria-pressed')];
     if(await btn.count()){
      const before=await btn.evaluate(read);await btn.tap({timeout:2600}).catch(()=>{});await p.waitForTimeout(140);const after=await btn.evaluate(read).catch(()=>before);
      if(after!==before)data.action={before,after};
     }
    }
    if(!data.touch&&!data.action){
     const extra={'em07-elektron':['#experimentMode','main'],'em18-vykon':['#motion','#motion'],'cv-posuv':['.rlc-select button:nth-child(2)','.rlc-legend'],'cv-fazory':['.ph-area canvas','.ph-read'],'cv-motory':['.ex-tools button','#statusLine']}[id];
     if(extra){
      const act=f.locator(extra[0]).first(),read=()=>f.locator(extra[1]).first().innerText().then(x=>x.replace(/\s+/g,' ').slice(0,90));
      if(await act.count()){
       const before=await read();await act.tap({timeout:1800,...(id==='cv-fazory'?{position:{x:174,y:79}}:{})}).catch(()=>{});await p.waitForTimeout(120);const after=await read();
       if(after!==before)data.action={before,after};
      }
     }
    }
    if(!data.touch&&!data.action){
     const act=f.locator('input[type=checkbox]:visible:enabled,button[aria-pressed]:visible:enabled,button#play:visible:enabled,#chapters button:visible,#tabs button:visible,.ex-tools button:visible:enabled').first();
     if(await act.count()){
      const get=()=>act.evaluate(e=>[e.id,e.checked,e.getAttribute('aria-pressed'),e.textContent].join(' ').trim().slice(0,70));const before=await get();
      await act.tap({timeout:1800}).catch(()=>{});await p.waitForTimeout(120);const after=await get().catch(()=>before);
      if(before!==after)data.action={before,after};
     }
    }
    await p.waitForTimeout(180);data.post=await inspect();
    const target=await f.evaluate(()=>{
     const visible=[...document.querySelectorAll('canvas,svg')].filter(e=>!e.closest('.katex,svg *,dialog,details:not([open])')&&e.clientWidth>innerWidth*.5&&e.clientHeight>90);
     const last=visible.find(e=>e.matches('#plot,#graph,#spectrum,#power,#drawing,#phaseWaves'))||visible.at(-1);
     if(!last){window.scrollTo(0,document.documentElement.scrollHeight);return 'konec'}
     last.scrollIntoView({block:last.clientHeight>innerHeight?'start':'center',inline:'nearest',behavior:'instant'});return last.id||last.parentElement.className;
    });data.target=target;await p.waitForTimeout(150);await photo('-grafy');
   }
  }catch(e){data.failed=String(e).slice(0,280)}
  finally{data.errors=error;save(id,data);console.log(id,data.failed||'',data.touch?.id||data.action?.after||'-',data.pre?.map(m=>m.overflow),error);await p.close().catch(()=>{})}
 }
 async function worker(){while(todo.length)await one(todo.shift())}
 await Promise.all([worker(),worker(),worker()]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
