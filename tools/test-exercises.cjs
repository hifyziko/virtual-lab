'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const {fs,path,json,sha,webFiles}=require('./project/common.cjs');
const {current}=require('./project/release-output.cjs');
const {readCatalog}=require('./project/search-pages.cjs');
const build=require('./build-exercises.cjs');
const manifest=json(path.join(current(),'manifest.json'));
const published=new Set(webFiles(manifest));
function read(file){
  assert(published.has(file),'Missing in Pages selection: '+file);
  const bytes=fs.readFileSync(path.join(current(),'web',file));
  assert.equal(sha(bytes),manifest.files.find(f=>f.path===file)?.sha256,file);
  return bytes.toString();
}
const home=read('index.html'),page=read('cviceni.html');
assert(home.includes(JSON.stringify(build.card())) && home.includes("exercises.href = 'cviceni.html'"));
assert.match(build.card(),/Rozpracováno/);
assert.match(page,/<span class="draft">Rozpracováno<\/span>/);
assert.equal(sha(page),sha(build.page()),'Rebuild exercises from the active sources');
assert.equal((page.match(/data:image\/png;base64,/g)||[]).length,8);
assert(!page.includes('versions/aktualni')&&!page.includes('tmp/'));
for(const file of ['shared/particles/vendor/katex.css','shared/particles/vendor/katex.js']){
  assert(page.includes('"'+file+'"'));read(file);
}
const {Lab}=readCatalog(home);
assert.equal(JSON.stringify(Lab.exerciseLinks),JSON.stringify(build.links()),'Missing exercise links in the hub');
const {suite,pitchValue}=vm.runInNewContext(build.definitions()+'\n;({suite,pitchValue})',{},{timeout:2000});
assert.equal(suite.length,8);
assert.equal(new Set(suite.map(s=>s.id)).size,suite.length);
assert.equal(suite.reduce((n,s)=>n+s.variants,0),34);
assert.equal(build.links().length,9);
for(const s of suite){
  if(s.alternate){
    assert.equal(typeof Lab.modules.get(s.alternate.source)?.mount,'function');
    assert.equal(s.alternate.topic,Lab.catalog.find(entry=>entry.id===s.alternate.source)?.title);
    assert(build.links().some(link=>link.id===s.alternate.id&&link.source===s.alternate.source));
  }
  assert.equal(typeof Lab.modules.get(s.source)?.mount,'function','Missing original lesson '+s.source);
  assert.equal(s.topic,Lab.catalog.find(entry=>entry.id===s.source)?.title,'Incorrect lesson title '+s.source);
  assert(s.intro && s.topic && s.title && typeof s.mount==='function',s.id);
  for(let i=0;i<s.variants;i++){
    const guide=typeof s.help==='function'?s.help(i):s.help;
    assert(guide.includes('<details>') && !/undefined|NaN/.test(guide),s.id+' '+i);
  }
}
assert.equal(pitchValue(1,1),1);
const coil=suite.find(s=>s.id==='krok');
const orders=[5,7,11,13];
assert.equal(coil.variants,orders.length);
for(const [variant,order] of orders.entries()){
  assert(coil.help(variant).includes('v drážce $'+(2*order-2)+'$'));
  assert.equal(pitchValue(order,1-1/order),0);
  assert(pitchValue(1,1-1/order)>=.95);
}
console.log('PASS: exercise card, Pages files, 8 topics, 9 source modules, 34 assignments and guides.');
