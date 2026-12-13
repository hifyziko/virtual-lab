'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[__dirname,path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const root=path.resolve(__dirname,'../../versions/telefon'),dir=path.join(root,'snimky');
const check=(condition,msg)=>{if(!condition)throw Error(msg)};
const stamp=new Map();
function checkBuild(row){
 for(const [name,expected] of Object.entries(row.build)){
  if(!stamp.has(name))stamp.set(name,require('crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'web',name))).digest('hex').slice(0,12));
  check(stamp.get(name)===expected,'Starší měření '+row.width+' / '+row.id+' před změnou '+name);
 }
}
(async()=>{
 require('child_process').execFileSync(process.execPath,[path.join(__dirname,'pripravit.cjs'),'shoda']);
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:360,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(require('url').pathToFileURL(path.join(dir,'prehled.html')).href);
  const links=await page.locator('img').evaluateAll(a=>a.map(e=>e.getAttribute('src')));
  check(links.every(name=>fs.existsSync(path.join(dir,name))),'Odkaz na chybějící snímek');
  const views=await page.locator('#size option').evaluateAll(a=>a.map(e=>e.value));
  for(const size of views){
   await page.selectOption('#size',size);
   const count=await page.locator('article:visible').count();
   check(count>0&&await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth),'Šířka nebo obsah galerie '+size);
   console.log(size,count);
  }
  await page.selectOption('#size','390');await page.fill('#q','em09-diody');
  check(await page.locator('article:visible').count()===1,'Filtr pokusu');
  await page.fill('#q','');await page.check('#review');
  check(await page.locator('article:visible').count()>=require(path.join(dir,'390/katalog.json')).filter(m=>require('./druhy-pruchod.json')[m.id]).length,'Druhý průchod');
  check(!errors.length,errors.join(', '));
  console.log(links.length+' snímků v galerii, odkazy a filtry v pořádku.');
  const report=JSON.parse(fs.readFileSync(path.join(dir,'vysledky.json')));
  const origin=require(path.join(root,'puvod.json'));
  check(report.manifest===origin.manifestSha256,'Galerie je z jiného sestavení');
  for(const name of links)check(fs.statSync(path.join(dir,name)).mtimeMs>=Date.parse(origin.snapshot),'Starý snímek '+name);
  await page.goto(require('url').pathToFileURL(path.join(dir,'opravené.html')).href);
  const chosen=await page.locator('img').evaluateAll(a=>a.map(e=>e.getAttribute('src')));
  check(chosen.length>0&&chosen.every(name=>links.includes(name)),'Neaktuální výběr oprav');
  console.log('Výběr oprav',chosen.length);
  for(const m of report.details){
   check(m.ok,'Nedokončený detail '+m.id);
   for(const w of [360,390]){
    const folder=path.join(dir,'detail',String(w));
    const row=JSON.parse(fs.readFileSync(path.join(folder,m.id+'.json')));
    if(m.id==='fu10-compass')check(row.states[1].time>row.states[0].time&&row.states[1].ready>=2,'Video '+w);
    for(const state of row.states){
     const jpg=fs.readFileSync(path.join(folder,state.file)),i=jpg.indexOf(Buffer.from([0xff,0xc0]));
     check(i>=0&&jpg.readUInt16BE(i+5)===row.height&&jpg.readUInt16BE(i+7)===w,'Rozměry '+state.file);
    }
   }
  }
  for(const w of ['360','390','844']){
   const m=report[w];check(m.total===m.layout&&m.opened===m.total,w+' | '+m.issues.join(', '));
   check(m.interactions===m.total-(w==='844'?0:3),'Chybějící ověření vstupu '+w);
   const folder=path.join(dir,w);
   for(const file of fs.readdirSync(folder).filter(n=>n.endsWith('.json')&&n!=='katalog.json')){
    const row=JSON.parse(fs.readFileSync(path.join(folder,file)));if(!require(path.join(folder,'katalog.json')).some(m=>m.id===row.id))continue;checkBuild(row);
    for(const suffix of row.group==='index'?['']:['','-grafy']){
     const image=fs.readFileSync(path.join(folder,row.id+suffix+'.jpg'));
     const offset=image.indexOf(Buffer.from([0xff,0xc0]));
     check(offset>=0&&image.readUInt16BE(offset+5)===row.height&&image.readUInt16BE(offset+7)===row.width,'Nesprávný rozměr snímku '+row.id+suffix);
    }
   }
  }
  for(const width of [360,390]){
   const nav=JSON.parse(fs.readFileSync(path.join(dir,'navigace-'+width+'.json')));
   const ids=nav.areas.flatMap(a=>a.source.map(h=>(a.name==='cviceni'?'cv-':'')+h.split('#').at(-1))).sort();
   const displayed=require(path.join(dir,String(width),'katalog.json')).filter(m=>m.group!=='index').map(m=>m.id).sort();
   check(JSON.stringify(ids)===JSON.stringify(displayed)&&nav.areas.every(a=>JSON.stringify(a.source)===JSON.stringify(a.copy)),'Rozdíl v nabízených modulech '+width);
   check(nav.returned&&nav.areas.length===6&&nav.areas.every(a=>a.x<=1)&&!nav.errors.length,'Navigace '+width);
  }
  for(const m of report.rotation){
   const t=JSON.parse(fs.readFileSync(path.join(dir,'otoceni',m.id+'.json')));
   check(!t.failed&&!t.errors.length&&m.before!==m.after&&m.kept&&m.changed.length&&m.scrolled!==false,'Dotyk nebo otočení '+m.id);
   check([...t.portrait,...t.sirka.frames,...t.navrat.frames].every(a=>a.x<2),'Přesah po otočení '+m.id);
   check(!m.guide?.some(a=>a[2]>a[1]+1),'Přesah při otevření výkladu '+m.id);
  }
  check(report.desktop.geometry===report.desktop.cases,'Rozdíl geometrie PC nebo ovladačů');
  if(report.desktop.differences.length)console.warn('Pixelové rozdíly k posouzení',report.desktop.differences);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

