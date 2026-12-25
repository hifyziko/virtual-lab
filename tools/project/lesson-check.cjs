'use strict';
const {fs,path,root,inside,assertPublic,policy,json,cp}=require('./common.cjs');
const assert=require('node:assert/strict');
const template=path.join(__dirname,'lesson-template.html');
const contract=()=>json(path.join(root,'config/lesson-standards.json'));
const read=file=>fs.readFileSync(file,'utf8');
const profiles=[[1366,620],[1920,1080],[390,844]];

function checkSource(text){
 for(const token of ['graphics-tokens.js','graphics-standard.js','range-stops.js','data-range-stops','katex.render','Ovládání a výklad','Celá obrazovka','function dispose','owner.abort()','observer.disconnect()','visibilitychange','cancelAnimationFrame','pagehide','input.defaultValue'])
  assert(text.includes(token),'Šablona postrádá '+token);
 assert.equal(text.match(/\brequestAnimationFrame\s*\(/g)?.length,1,'Jedny hodiny pro scénu');
 assert(!/\bsetInterval\s*\(/.test(text),'Šablona má skrytý časovač');
}
function registrations(ids,registry=contract()){
 const old=new Set(registry.existing),live=new Set(ids);
 assert.equal(ids.length,live.size,'Duplicitní modul v katalogu');
 assert.equal(old.size,106,'Výchozí soubor modulů se automaticky nerozšiřuje');
 const publicFiles=new Set(policy().sourceFiles);
 const plans=[];
 for(const id of live){
  if(old.has(id))continue;
  const entry=registry.lessons[id];
  assert(entry,'Nový modul bez ověření podle versions/STANDARD_MODULU.md — '+id);
  for(const key of ['source','test']){
   const file=entry[key];
   assertPublic(file);
   assert(publicFiles.has(file)&&fs.statSync(inside(root,file)).isFile(),id+' • '+key);
  }
  assert(entry.source.startsWith('versions/vyvoj/m_files/')&&entry.test.startsWith('tools/')&&entry.test.endsWith('.cjs'));
  for(const key of ['view','slider','reset','anchor','graphic','guide','play'])
   assert(typeof entry[key]==='string'&&entry[key].trim(),id+' • '+key);
  assert(/^[a-z][a-z0-9-]*$/.test(id));
  plans.push({...entry,id});
 }
 for(const id of Object.keys(registry.lessons))assert(live.has(id)&&!old.has(id),'Neplatný záznam '+id);
 return plans;
}
function create(id){
 assert(/^[a-z][a-z0-9-]*$/i.test(id),'Použij krátké ID bez cesty');
 assert(!contract().existing.includes(id)&&!Object.hasOwn(contract().lessons,id),'Zvol samostatné ID');
 const dest=inside(root,'tmp/'+id+'/index.html');
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 checkSource(read(template));
 fs.writeFileSync(dest,read(template),{flag:'wx'});
 console.log(dest);
 return dest;
}
async function main(){
 if(process.argv[2]==='create')return create(process.argv[3]||'vzor-prumet');
 checkSource(read(template));
 assert.throws(()=>checkSource(read(template).replace('observer.disconnect()','')),/observer.disconnect/);
 const file=path.join(root,'versions/aktualni/web/index.html');
 const {Lab}=require('./search-pages.cjs').readCatalog(read(file),'http://localhost/');
 const ids=Array.from(Lab.catalog,m=>m.id),plans=registrations(ids);
 assert.throws(()=>registrations([...ids,'missing-check-fixture']),/Nový modul bez ověření/);
 const published=json(path.join(root,'.project-intelligence/catalog-routes.json'));
 assert.deepEqual(published,Array.from(Lab.catalog,({id,title,group})=>({id,title,group})));
 console.log('PASS • katalog',ids.length,'• šablona, negativní zkoušky a registrace');
 if(plans.length||process.argv.includes('--browser')){
  const browserTest=require('./lesson-browser.cjs');
  fs.mkdirSync(path.join(root,'tmp'),{recursive:true});
  const folder=fs.mkdtempSync(path.join(root,'tmp','vzor-'));
  const specimen=create(path.basename(folder));
  await browserTest(specimen,file,plans,profiles);
  await require('./lesson-regression.cjs')();
  for(const {id,test} of plans){
   cp.execFileSync(process.execPath,[inside(root,test),id,file,path.join(folder,id+'.json')],{cwd:root,stdio:'inherit'});
   const proof=json(path.join(folder,id+'.json'));
   for(const [w,h] of profiles){
    const row=proof.find(t=>t.width===w&&t.height===h);
    assert(row&&row.controls>0&&row.returns>=3&&row.pauseFrames===0&&row.retained===0&&row.model===true&&row.firstPaintMs>0&&row.inputMs>0&&row.runMs>0,id+' • chybí důkaz '+w);
   }
  }
  console.log('PASS • '+folder);
 }
}
module.exports={registrations};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});

