'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
process.chdir(root);
const dir='.project-intelligence',index=dir+'/INDEX.json',src='versions/vyvoj/m_files/';
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f));
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const [cmd='help',...args]=process.argv.slice(2);
function search(){
 const at=args.indexOf('--limit');
 let limit=12;
 if(at>=0){limit=Number(args[at+1]);if(!Number.isInteger(limit)||limit<1||limit>100)throw Error('Limit 1–100');args.splice(at,2);}
 const db=json(index),query=args.join(' '),q=norm(query).replace('skin effect','skin').replace('eddy current','viriv').replace('induction motor','asynchron');
 if(cmd==='status'){console.log(read(dir+'/PROJECT_STATE.md'));return;}
 if(cmd==='module'||cmd==='dependencies'){
  const m=db.modules.find(m=>m.id===query);if(!m)throw Error('Neznámý modul');
  console.log(cmd==='module'?m:m.dependencies);return;
 }
 if(!q)throw Error('Zadejte hledaný výraz nebo cestu.');
 if(cmd==='impact'){
  const found=Object.entries(db.files).filter(([,v])=>v.deps.includes(args.join(' ')));
  const reached=new Set([query]);
  for(const p of reached)for(const [file,data] of Object.entries(db.files))if(data.deps.includes(p))reached.add(file);
  console.log({imports:found.map(([p])=>p).slice(0,limit),modules:db.modules.filter(m=>m.dependencies.some(f=>reached.has(f))).map(m=>m.id).slice(0,limit)});return;
 }
 const rows=[];
 for(const m of db.modules){
  const title=norm(m.title+' '+m.id);
  if(cmd!=='symbol'&&(title.includes(q)||norm(JSON.stringify(m)).includes(q)))rows.push([title.includes(q)?0:1,m.title+' → '+dir+'/modules/'+m.id+'.md']);
 }
 for(const [p,v] of Object.entries(db.files)){
  if(cmd!=='symbol'&&norm(p).includes(q))rows.push([2,p]);
  for(const sym of v.symbols)if(norm(sym).includes(q))rows.push([2,p+' # '+sym]);
 }
 console.log(rows.sort((a,b)=>a[0]-b[0]).slice(0,limit).map(r=>r[1]).join('\n')||'Bez shody.');
}
function build(){
 const shell=src+'Web/lab-shell.html',guide='tools/module-guide-data.js';
 const ctx={window:{}};vm.runInNewContext(read(guide),ctx,{timeout:2000});
 const {entries,sources,aliases={},subpages={}}=ctx.window.ModuleGuideData;
 const html=read(shell),meta=new Map();
 const observed=json(dir+'/catalog-routes.json');
 for(const item of observed)meta.set(item.id,item);

 for(const re of [/Lab\.catalog=(\[[\s\S]*?\]);/,/const entries=(\[.*?\]);\s*for\(const entry of entries\)/s]){
  const m=html.match(re);if(m)for(const item of JSON.parse(m[1]))meta.set(item.id,item);
 }
 const Lab={modules:new Map(),catalog:[...meta.values()],groupArt:{},register(item){meta.set(item.id,item);},route(){},home(){}};
 const navigation={Lab,location:new URL('http://localhost/'),EnergyExperiments:{},document:{readyState:'loading'}};
 navigation.window=navigation;
 for(const f of [src+'Web/direct-current/lessons.js',src+'Web/energy-experiments/ui.js','tools/particle-library-navigation.js','tools/em-wave-navigation.js']){
  if(fs.existsSync(f))vm.runInNewContext(read(f),{...navigation},{timeout:2000});
 }
 for(const item of Lab.catalog)meta.set(item.id,item);
 for(const match of html.matchAll(/const entry=\{id:'([^']+)',group:'([^']+)'[^;]*?title:'([^']+)'/g)){if(!meta.has(match[1]))meta.set(match[1],{id:match[1],group:match[2],title:match[3]});}
 // The staged hub is the same entry point students will open after publication.
 // Source registrations supply the independent baseline for detecting omissions.
 const releaseDir=process.env.HIFYZIKO_RELEASE_STAGE?path.join(process.env.HIFYZIKO_RELEASE_STAGE,'current'):path.join(root,'versions/aktualni');
 const hub=path.join(releaseDir,'web/index.html');
 let actualRoutes;

 if(fs.existsSync(hub)||process.env.HIFYZIKO_RELEASE_STAGE){
  const built=read(hub);
  const {Lab:runtime}=require('../project/search-pages.cjs').readCatalog(built,'http://localhost/');
  const runtimeCatalog=new Set(runtime.catalog.map(item=>item.id));
  actualRoutes=Array.from(runtime.catalog,({id,title,group})=>({id,title,group}));
  require('../project/lesson-check.cjs').registrations(actualRoutes.map(m=>m.id));
  const expectedCatalog=new Set([...Lab.catalog.map(item=>item.id),...Object.keys(entries).filter(id=>!meta.get(id)?.unlisted)]);
  for(const id of expectedCatalog)if(!runtimeCatalog.has(id))throw Error('Chybí položka v místním rozcestníku: '+id);
  for(const id of new Set([...meta.keys(),...Object.keys(aliases),...Object.keys(subpages),...runtimeCatalog])){
   if(typeof runtime.modules.get(id)?.mount!=='function')throw Error('Chybí spustitelná registrace: '+id);
  }
  const manifest=json(path.join(releaseDir,'manifest.json'));
  const listed=new Map(manifest.files.map(item=>[item.path,item]));
  const install=built.match(/<script id="progressive-web-install">([\s\S]*?)<\/script>/);
  if(!install)throw Error('Chybí registrace načítaných dat');
  const same=require('node:util').isDeepStrictEqual;
  const assets=manifest.progressive.assets;
  let installed=false;
  vm.runInNewContext(install[1],{LabProgress:{install(actual,deps){
   installed=true;
   if(!same(JSON.parse(JSON.stringify(actual)),assets)||!same(JSON.parse(JSON.stringify(deps)),manifest.progressive.dependencies))throw Error('Rozpor mezi rozcestníkem a manifestem dat');
  }}},{timeout:2000});
  if(!installed)throw Error('Rozcestník neregistruje data modulů');
  for(const [id,keys] of Object.entries(manifest.progressive.dependencies)){
   if(!runtime.modules.has(id)||keys.some(key=>!assets[key]))throw Error('Neúplná datová závislost: '+id);
  }
  for(const asset of Object.values(assets)){
   const record=listed.get(asset.path);
   if(!manifest.progressiveFiles.includes(asset.path)||record?.sha256!==asset.sha256||record?.bytes!==asset.bytes)throw Error('Neúplný manifest dat: '+asset.path);
  }
  for(const [id,item] of runtime.modules){
   if(item.directPage&&!listed.has(item.page))throw Error('Chybí stránka modulu: '+id);
   meta.set(id,item);
  }
 }
 const planned=json('config/project-files.json').sourceFiles.filter(f=>!f.startsWith(dir+'/')&&!f.startsWith('tools/project_intelligence/')&&/\.(js|cjs|html|m|py|md|css)$/.test(f)&&!/(\/vendor\/|\.min\.|\/reference\/)/.test(f)).sort();
 const known=new Set(planned),files={},old=fs.existsSync(index)?json(index).files:{};
 const registered=new Map();
 const nav=read('tools/em-wave-navigation.js');
 const videoData=vm.runInNewContext(nav.slice(nav.indexOf('const videos='),nav.indexOf('Lab.lessonVideos='))+';({videos,related})',{}, {timeout:1000});
 for(const m of read(src+'Web/integrate-transformers.cjs').matchAll(/\{id:'([^']+)'[^{}\n]*?\bfile:'([^']+)'/g)){
  registered.set(m[1],path.posix.normalize(path.posix.join(src,'Web/transformator',m[2])));
 }
 const ids=[...new Set([...meta.keys(),...Object.keys(entries),...Object.keys(aliases),...Object.keys(subpages)])].sort();
 const fingerprint=crypto.createHash('sha256').update(JSON.stringify([ids,planned])).digest('hex');
 const prior=fs.existsSync(index)?json(index):{};
 let changed=0;
 for(const f of planned){
  const bytes=fs.readFileSync(f),hash=crypto.createHash('sha256').update(bytes).digest('hex');
  if(prior.version===3&&prior.fingerprint===fingerprint&&old[f]?.hash===hash){files[f]=old[f];continue;}
  const s=bytes.toString().split(/\r?\n/).filter(line=>line.length<300000).join('\n');
  const symbols=[...new Set(Array.from(s.matchAll(/(?:\bfunction\s+|\bclass\s+)([A-Za-z_$][\w$]*)/g),m=>m[1]))];
  const deps=new Set();
  for(const m of s.matchAll(/(?:\b(?:src|href)=["']|\brequire\(["'])([^"'?#<>\s]+)["']/g)){
   const target=path.posix.normalize(path.posix.join(path.posix.dirname(f),m[1]));
   if(known.has(target))deps.add(target);
  }
  files[f]={hash,symbols,deps:[...deps].sort(),page:s.match(/<body[^>]*data-fusion-page="([^"]+)"/i)?.[1],ids:ids.filter(id=>s.includes("'"+id+"'")||s.includes('"'+id+'"'))};changed++;
 }
 const outputs=new Map(),modules=[];
 for(const id of ids){
  const e=subpages[id]||entries[id]||entries[aliases[id]]||{},m=meta.get(id)||{},summary=m.description||e.points?.[0]||id;
  const found=planned.filter(f=>files[f].ids.includes(id));
  const pageFiles=planned.filter(f=>f===registered.get(id)||files[f].page===id||m.page&&f===src+m.page);
  const native=pageFiles.length?[]:found.filter(f=>f===shell||f.startsWith(src+'Web/')&&/\.(js|cjs)$/.test(f)&&!f.includes('/test'));
  const direct=[...new Set(pageFiles.flatMap(f=>files[f].deps))];
  const tests=planned.filter(f=>/\/test[-/]/.test(f)&&(found.includes(f)||files[f].deps.some(p=>direct.includes(p))));
  const lines=a=>(a||[]).map(s=>'- '+s).join('\n')||'V evidenci nedoloženo.';
  const live=meta.get(id);
  const route=live?.group||m.group||'neurčeno',title=m.title||e.title||live?.title||id;
  const details=pageFiles.map(read).join('\n');
  const formulas=[...new Set(Array.from(details.matchAll(/data-tex="([^"]{1,650})"/g),m=>m[1]))];
  const inputs=Array.from(details.matchAll(/<input\b[^>]{1,600}>/gi),m=>m[0].match(/\b(?:id|type|min|max|step|value)="[^"]*"/g)?.join(' ')).filter(Boolean);
  const notes=Array.from(details.matchAll(/<dialog\b[^>]*>([\s\S]*?)<\/dialog>/gi),m=>m[1]).flatMap(section=>Array.from(section.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi),m=>m[1].replace(/<[^>]*data-tex="([^"]*)"[^>]*>/g,' $$$1$$ ').replace(/<[^>]+>/g,'').trim())).filter(Boolean);
  const links=[...new Set(Array.from(details.matchAll(/href="(https?:\/\/[^"<> ]+)"/g),m=>m[1]))];
  const videos=(videoData.related[id]||[]).map(k=>videoData.videos[k]).map(([author,key,name])=>author+' — '+name+' https://www.youtube.com/watch?v='+key);
  modules.push({id,title,kind:aliases[id]?'alias':subpages[id]?'subpage':'module',aliasOf:aliases[id],group:route,summary,equation:e.equation,related:e.related,dependencies:[...pageFiles,...direct],registration:native,source:sources[e.source],links,videos});
  outputs.set(dir+'/modules/'+id+'.md',[
   '# '+title,summary,'ID \x60'+id+'\x60 · skupina \x60'+route+'\x60',
   fs.existsSync(dir+'/notes/'+id+'.md')?'[Ověřený rozbor implementace](../notes/'+id+'.md)':'Odborná kontrola implementace v samostatné poznámce zatím neevidována.',
   '## Výukový pokus',lines(e.controls),'## Princip a omezení podle výkladu',lines(e.points),
   '## Vztah ve výkladu',e.equation||'Průvodce neuvádí samostatný vztah.',
   '## Odborný podklad',sources[e.source]||'Zdroj v průvodci neurčen.',
   '## Místa s odkazem na ID',lines(found.filter(f=>!tests.includes(f))),
   '## Stránka aparatury',lines(pageFiles),'## Lokální závislosti přidružených stránek',lines(direct),
   '## Testy odkazující na ID',lines(tests),'Přítomnost testu nedokládá výsledek jeho posledního běhu.',
   '## Návaznosti',lines(e.related),'## Sazba ve zdrojové stránce',lines(formulas.map(x=>'$'+x+'$')),
   '## Statická nastavení vstupů',lines(inputs.map(x=>'\x60'+x+'\x60')),
   '## Odkazy stránky',lines(links),'## Implementační symboly připojených modelů',lines(direct.filter(p=>/model.*\.js$/.test(p)).map(p=>p+' — '+files[p].symbols.join(', '))),
   '## Registrace a integrace nativního pokusu',lines(native),'## Výuková videa',lines(videos),'## Podrobný výklad ze společného dialogu stránky',lines(notes),
   'Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.'].join('\n\n')+'\n');
 }
 outputs.set(index,JSON.stringify({version:3,fingerprint,modules,files})+'\n');
 if(actualRoutes)outputs.set(dir+'/catalog-routes.json',JSON.stringify(actualRoutes,null,2)+'\n');
 const stale=[];
 for(const [f,s] of outputs)if(!fs.existsSync(f)||read(f)!==s){stale.push(f);if(cmd==='update'){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.tmp',s);fs.renameSync(f+'.tmp',f);}}
 const obsolete=fs.readdirSync(dir+'/modules').filter(f=>f.endsWith('.md')&&!outputs.has(dir+'/modules/'+f));
 for(const name of obsolete){
  const file=dir+'/modules/'+name;
  if(cmd==='update'&&prior.modules?.some(m=>m.id+'.md'===name)&&read(file).includes('## Místa s odkazem na ID'))fs.unlinkSync(file);
  else stale.push(file);
 }
 console.log(JSON.stringify({modules:modules.length,files:planned.length,reindexed:changed,differences:stale.length}));
 if(cmd==='check'&&stale.length)process.exitCode=1;
}
if(['update','check'].includes(cmd))build();
else if(['find','search','symbol','module','dependencies','status','impact'].includes(cmd))search();
else console.log('node tools/project_intelligence/lab.cjs update | check | find výraz | impact cesta');
