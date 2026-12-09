'use strict';
// A separate real-browser gate for the small desktop frame. It verifies the
// outer contract (not axes or the appearance inside the cards).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const web=path.resolve(process.env.VL_REVIEW_WEB||'versions/aktualni/web');
const entry=path.join(web,'index.html');
const digest=()=>crypto.createHash('sha256').update(fs.readFileSync(entry)).digest('hex');
const url=pathToFileURL(entry).href;
const initial=digest(),sizes=[[1366,620],[1280,600]],out=[];
function measure(){
 const app=document.getElementById('app'),frame=app?.querySelector('iframe');
 const pack=(e,s=1,x=0)=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width>0?[x+r.left*s,r.width*s]:null;};
 let work,top=pack(app?.querySelector('.modulehead'));
 if(frame?.contentDocument&&frame.clientWidth){
  const r=frame.getBoundingClientRect(),s=r.width/frame.clientWidth,doc=frame.contentDocument;
  work=pack(doc.querySelector('main'),s,r.x);
  top??=pack(doc.querySelector('header[data-fusion-heading],.modulehead'),s,r.x);
 }else work=pack(app?.querySelector(':scope > .uniform-module-layout'));
 return {work,top,w:innerWidth,expected:window.compactModuleFrame?.()?.pixels};
}
async function ready(page){
 await page.waitForFunction(()=>!document.querySelector('#app :is(.lab-loading,.fusion-module-loading)')&&!!document.querySelector('#app :is(.uniform-module-layout,.modulehead,iframe)'),null,{timeout:20000});
 let before='',last,consecutive=0;
 for(let k=0;k<60;k++){
  last=await page.evaluate(measure);
  // file:// may isolate a real child document even when it renders normally.
  // Measure it directly without disabling browser origin boundaries.
  if(!last.work){for(const f of page.frames().slice(1)){
   const outer=await (await f.frameElement()).boundingBox().catch(()=>null);
   if(!outer||outer.width<1)continue;
   const m=await f.evaluate(()=>{
    const rect=e=>{const r=e?.getBoundingClientRect();return r&&r.width>0?[r.x,r.width]:null;};
    return {work:rect(document.querySelector('main')),top:rect(document.querySelector('header[data-fusion-heading],.modulehead')),width:innerWidth};
   }).catch(()=>null);
   if(!m?.work||!m.width)continue;
   const scale=outer.width/m.width, project=b=>[outer.x+b[0]*scale,b[1]*scale];
   last.work=project(m.work);if(!last.top&&m.top)last.top=project(m.top);break;
  }}
  const key=JSON.stringify(last);
  const good=last.work&&last.top&&last.expected&&Math.abs(last.work[1]-last.expected)<=1&&Math.abs(last.top[1]-last.expected)<=1;
  consecutive=before===key?consecutive+1:0;
  if(good&&consecutive>=2)return last;
  before=key;
  await page.waitForTimeout(100);
 }
 if(last.work&&last.top&&last.expected)return last;
 throw Error('Frame did not settle: '+JSON.stringify(last));
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.HIFYZIKO_BROWSER_CHANNEL||'msedge',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:620},reducedMotion:'reduce'});
  await page.goto(url);
  const ids=await page.evaluate(()=>[...new Set([...Lab.catalog.map(m=>m.id),...Lab.modules.keys()])]);
  const filter=process.argv.find(s=>s.startsWith('--ids='))?.slice(6).split(',');
  for(const [w,h] of sizes){
   await page.setViewportSize({width:w,height:h});
   for(const id of ids.filter(id=>!filter||filter.includes(id))){
    const row={id,w,h};try {
     await page.goto(url+'?frame-audit='+w+'#'+encodeURIComponent(id));
     const b=await ready(page),[x,a]=b.work,[hx,ha]=b.top;
     const near=(p,q)=>Math.abs(p-q)<=1;
     Object.assign(row,b);
     if(!near(x,(w-a)/2)||!near(x,hx)||!near(a,ha)||!near(a,b.expected))row.error='Frame does not match the common width and heading edges';
    }catch(error){row.error=String(error).slice(0,280);}
    if(digest()!==initial)throw Error('Build changed while running the frame audit');
    out.push(row);
   }
  }
  fs.mkdirSync('tmp',{recursive:true});
  fs.writeFileSync('tmp/compact-frame-audit.json',JSON.stringify({digest:initial,rows:out},null,2));
  const failures=out.filter(r=>r.error);
  console.log(JSON.stringify({checked:out.length,failures}));
  if(failures.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
