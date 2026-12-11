'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const cp=require('node:child_process');
process.chdir(path.join(__dirname,'../..'));
const folder='.project-intelligence',db=JSON.parse(fs.readFileSync(folder+'/INDEX.json'));
const run=(...args)=>cp.execFileSync(process.execPath,['tools/project_intelligence/lab.cjs',...args],{encoding:'utf8'});
assert.match(run('find','skin effect'),/hf-skin-proximity/);
assert.match(run('symbol','reconstructMatrix'),/HF1_HF2/);
assert.match(run('impact','versions/vyvoj/m_files/fusion/heating/wave-art.js'),/fu16-eccd/);
assert.match(run('module','fu12-lawson'),/youtube/);
assert.match(run('status'),/Stav znalostní mapy/);
for(const m of db.modules){
 assert(fs.existsSync(folder+'/modules/'+m.id+'.md'));
 for(const f of m.dependencies)assert(fs.existsSync(f),f);
}
const policy=JSON.parse(fs.readFileSync('config/project-files.json'));
assert(!policy.webFiles.some(f=>f.includes('project-intelligence')||f.includes('project_intelligence')));
const comparison=JSON.parse(run('check'));assert.equal(comparison.differences,0);
console.log('PASS',db.modules.length,'karet, hledání, model, video, dopad, cesty, předání, aktuálnost a izolace od Pages.');
// Isolated miniature repository for a real stale/update/unchanged cycle.
const sandbox=fs.mkdtempSync(path.resolve('tmp/hifyziko-memory-'));
try{
 const put=(name,data)=>{const target=path.join(sandbox,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);};
 const tool='tools/project_intelligence/lab.cjs',src='versions/vyvoj/m_files/Web/';
 put(tool,fs.readFileSync(tool));put(folder+'/modules/.fixture','');
 put(folder+'/catalog-routes.json','[{"id":"demo","title":"Demo","group":"test"}]');
 put('tools/module-guide-data.js','window.ModuleGuideData={entries:{demo:{points:["Pokus"]}},sources:{}}');
 put(src+'interaktivni-elektricke-stroje.html','Lab.catalog=[];');
 put(src+'integrate-transformers.cjs','');
 put('tools/em-wave-navigation.js','const entries=[];const videos={};const related={};Lab.lessonVideos=()=>[];');
 put('tools/particle-library-navigation.js','const entries=[];');
 put('config/project-files.json','{"sourceFiles":["model.js"]}');
 put('model.js','function first(){}');
 const invoke=cmd=>cp.spawnSync(process.execPath,[tool,cmd],{cwd:sandbox,encoding:'utf8'});
 {const result=invoke('update');assert.equal(result.status,0,result.stderr);}
 put('tools/particle-library-navigation.js',"const entries=[];Lab.register({id:'new-route',title:'New route'});");
 assert.equal(invoke('check').status,1);
 {const result=invoke('update');assert.equal(result.status,0,result.stderr);}
 assert(fs.existsSync(path.join(sandbox,folder,'modules/new-route.md')));
 put('model.js','function second(){}');
 assert.equal(invoke('check').status,1);
 assert.equal(JSON.parse(invoke('update').stdout).reindexed,1);
 assert.equal(JSON.parse(invoke('check').stdout).reindexed,0);
 put(folder+'/modules/demo.md','zastaralá karta');
 assert.equal(invoke('check').status,1);
 {const result=invoke('update');assert.equal(result.status,0,result.stderr);}
 assert.equal(invoke('check').status,0);
 console.log('PASS izolovaný test změny modelu, poškozené karty, opravy a opakovaného startu.');
}finally{fs.rmSync(sandbox,{recursive:true,force:true});}

// Reproduce a dropped local-only route, even when the remaining catalog is valid.
const staged=fs.mkdtempSync(path.resolve('tmp/map-gate-'));

try{
 const web=path.join(staged,'current/web');
 fs.mkdirSync(web,{recursive:true});
 const html=fs.readFileSync('versions/aktualni/web/index.html','utf8');
 const manifest=JSON.parse(fs.readFileSync('versions/aktualni/manifest.json','utf8'));
 const verify=()=>cp.spawnSync(process.execPath,['tools/project_intelligence/lab.cjs','check'],{
  encoding:'utf8',env:{...process.env,HIFYZIKO_RELEASE_STAGE:staged}
 });
 const broken=html.replace('</body>', "<script>Lab.catalog=Lab.catalog.filter(item=>item.id!=='mat-slozky');</script></body>");
 assert.notEqual(broken,html);
 fs.writeFileSync(path.join(web,'index.html'),broken);
 fs.writeFileSync(path.join(staged,'current/manifest.json'),JSON.stringify(manifest));
 let result=verify();
 assert.equal(result.status,1);
 assert.match(result.stderr,/Chybí položka v místním rozcestníku: mat-/);
 fs.writeFileSync(path.join(web,'index.html'),html);
 manifest.files=manifest.files.filter(item=>item.path!=='teorie/slozky.html');
 fs.writeFileSync(path.join(staged,'current/manifest.json'),JSON.stringify(manifest));
 result=verify();
 assert.equal(result.status,1);
 assert.match(result.stderr,/Chybí stránka modulu: mat-slozky/);
 console.log('PASS: missing local catalog entry and missing direct lesson page rejected.');
}finally{fs.rmSync(staged,{recursive:true,force:true});}