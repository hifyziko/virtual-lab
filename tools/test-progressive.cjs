'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),web=path.resolve(root,process.argv[2]||'versions/aktualni/web');
const manifest=JSON.parse(fs.readFileSync(path.join(web,'../manifest.json'),'utf8')),p=manifest.progressive;
assert(p,'Build the progressive delivery before testing');
const html=fs.readFileSync(path.join(web,'index.html'),'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(Buffer.byteLength(html),p.shellBytes);assert(p.shellBytes<p.originalBytes*.1,'Initial shell must exclude the large lesson data');
const visibleVersion=/>\s*Verze\s+1\.0\b/i;
for(const entry of manifest.files.filter(item=>item.path.endsWith('.html'))){
 assert(!visibleVersion.test(fs.readFileSync(path.join(web,entry.path),'utf8')),'Visible release version in '+entry.path);
}
const chunks=new Map();
for(const [key,asset] of Object.entries(p.assets)){
 assert.match(asset.path,/^lazy\/[a-z0-9-]+-[a-f0-9]{16}\.js$/);
 const bytes=fs.readFileSync(path.join(web,asset.path));assert.equal(bytes.length,asset.bytes);assert.equal(sha(bytes),asset.sha256);
 assert(manifest.progressiveFiles.includes(asset.path));new vm.Script(bytes.toString());chunks.set(key,bytes.toString());
}
const fusionStyle=fs.readFileSync(path.join(web,'shared/fusion/style.css'),'utf8');
const commonStyle=fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web/module-ui.css'),'utf8');
const machineStyle=html.match(/<style id="uniform-module-shell">([\s\S]*?)<\/style>/)[1];
assert(machineStyle.includes(commonStyle),'Shared typography missing in machine shell');
assert(fusionStyle.includes(commonStyle),'Shared typography missing in fusion stylesheet');
assert.match(fusionStyle,/zoom:calc\(1 \/ var\(--lesson-ui-scale\)\)/);
assert.match(fusionStyle,/main > header\[data-fusion-heading\]\s*\{[^}]*padding-block-end:calc\(var\(--lesson-header-gap\) - var\(--lesson-gap\)\)/);
assert.match(fusionStyle,/main > :is\(\.controls,\.story,\.toolbar,\.tools,\.current-controls\)\s*\{[^}]*border:1px solid/);
for(const record of p.preserved){
 if(record.kind==='html'){
  let source;vm.runInNewContext(chunks.get(record.key),{LabProgress:{accept(key,value){assert.equal(key,record.key);source=value;}}});
  assert(!visibleVersion.test(source),'Visible release version in '+record.key);
  if(record.key==='lesson-tr09-mereni'){
   assert.match(source,/<main\b[^>]*data-transformer-lesson="tr09-mereni"/);
   assert.doesNotMatch(source,/<(?:link\b[^>]*\bhref|script\b[^>]*\bsrc)\s*=/i,'The measurement iframe must work offline');
   for(const file of ['Web/transformator/mereni-data.js','Web/transformator/mereni-cad.js','Web/transformator/mereni-3d.js','fusion/particles/vendor/three.js','Web/transformator/shared.css','Web/transformator/lesson-frame.css','fusion/particles/vendor/katex.css','fusion/particles/vendor/katex.js']){
    const asset=fs.readFileSync(path.join(root,'versions/vyvoj/m_files',file),'utf8');
    assert.equal(source.split(asset).length,2,'Expected one inline copy of '+file);
   }
  }
  if(record.key==='lesson-sm01-princip'){
   const layout=source.match(/<style id="machine-window-layout">([\s\S]*?)<\/style>/)[1];
   assert.match(layout,/main\.uniform-module-layout\[data-machine-viewport="sm01-princip"\]\s*>\s*\.workspace\s*\{[^}]*flex:1 1 0;[^}]*height:auto;/);
  }
  if(record.key==='fusion-em07-elektron'){
   for(const id of ['atomCanvas0','atomCanvas1','modelCanvas','canvas','graph'])assert(source.includes('<svg id="'+id+'"'),'Missing vector scene: '+id);
   assert(!/<canvas\b|drawImage\(|data-fusion-source="pribeh-elektronu\/atom-renderer\.js"/.test(source),'Electron scenes must use the common vector renderer');
   assert.match(source,/#ticks > span, #axes > span \{ position: absolute/);
   assert.doesNotMatch(source,/#(?:ticks|axes) span\s*\{/,'Chart positioning must leave nested KaTeX spans in the text flow');
  }
  const lessonStyle=source.match(/<style id="uniform-module-layout">([\s\S]*?)<\/style>/);
  if(lessonStyle)assert(lessonStyle[1].includes(commonStyle),'Shared typography missing in '+record.key);
  if(record.key.startsWith('fusion-')){
   const embeddedStyle=source.match(/<style data-fusion-source="shared\/fusion\/style\.css">([\s\S]*?)<\/style>/);
   assert.equal(embeddedStyle?.[1],fusionStyle,'Shared layout CSS missing or stale: '+record.key);
  }
  assert.equal(sha(Buffer.from(source)),record.sha256,'Embedded lesson changed: '+record.key);
 }else{
  const original=fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web',record.file),'utf8');
  assert.equal(sha(Buffer.from(original)),record.sha256);assert(chunks.get(record.key).includes(original),'Numerical data or renderer changed');
  assert(!html.includes(original),'Numerical data remains in startup HTML');
 }
}
assert.deepEqual(p.dependencies['dc18-dve-pole'],['dc-simple-fields']);
assert.deepEqual(p.dependencies['em05-reluktance'],['armature-fields']);
assert.deepEqual(p.dependencies['em07-elektron'],['fusion-em07-elektron']);
assert.deepEqual(p.dependencies['mat-vektorove-pole'],['fusion-mat-vektorove-pole']);
assert.deepEqual(p.dependencies['fu15-vodivost'],['fusion-fu15-vodivost']);
assert.deepEqual(p.dependencies['tr09-mereni'],['lesson-tr09-mereni']);
assert(!html.includes('function relaxPlasma('),'Plasma trajectories load only on opening the lesson');
assert(p.assets['dialog-transformer-field'],'Transformer field document must load on demand');
assert.equal(p.preserved.find(item=>item.key==='dialog-transformer-field').sha256,
 sha(fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web/transformator/pole-transformatoru-live.html'))),
 'The transformer field animation must be identical to its source');
const fieldDialog=html.match(/<!-- fem-field:start -->([\s\S]*?)<!-- fem-field:end -->/)[1];
assert(!fieldDialog.includes('const source='),'Transformer FEM document remains in startup HTML');
assert(fieldDialog.includes('LabProgress.mountFrame('));assert(fieldDialog.includes('LabProgress.clearFrame('));
// Registering DC lessons must work before any field payload is available.
const startup={console,Lab:{catalog:[],groupArt:{},register(){},route(){}}};startup.window=startup;
vm.runInNewContext(html.match(/<!-- direct-current:start --><script>([\s\S]*?)<\/script>/)[1],startup);
assert.equal(startup.DCFieldBasis,undefined);assert.equal(startup.DCLessons.length,9);
// Open electronic commutation in a fresh session, without visiting another
// DC lesson first. A missing dependency used to abort before motor rendering
// and before the host could finish fitting the module to the viewport.
const bldc={console,Lab:{catalog:[],groupArt:{},register(){},route(){}},
 requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
bldc.window=bldc;vm.createContext(bldc);
vm.runInContext([...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.startsWith('!function')&&s.includes('renderToString')),bldc);
for(const rel of ['magnetic-field/contours.js','synchronous/machine-art.js'])vm.runInContext(fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web',rel),'utf8'),bldc);
vm.runInContext(html.match(/<!-- direct-current:start --><script>([\s\S]*?)<\/script>/)[1],bldc);
bldc.document={body:{classList:{remove(){}}}};
bldc.MachineSound=undefined; // Audio UI is independent of the field dependency.
bldc.LabProgress={accept(){}};
for(const key of p.dependencies['dc15-bldc']||[])vm.runInContext(chunks.get(key),bldc);
const bldcNodes=new Map(),bldcApp={classList:{add(){}},querySelector(selector){
 if(!bldcNodes.has(selector))bldcNodes.set(selector,{innerHTML:'',setAttribute(){}});
 return bldcNodes.get(selector);
},querySelectorAll:()=>[]};
bldc.DCBLDC.mount(bldcApp,{num:'15'});
for(const id of ['machine','bridge','diagram','wave']){
 const svg=bldcNodes.get('#bc-'+id).innerHTML;
 assert(svg.includes('<path'),'Cold BLDC mount must draw '+id);
 assert(!/NaN|undefined|Infinity|katex-error/.test(svg));
}
assert.equal(typeof bldc.Lab.dispose,'function','Mount must finish and install cleanup');
for(let step=1;step<=6;step++){
 bldcNodes.get('#bc-next').onclick();
 assert(bldcNodes.get('#bc-machine').innerHTML.includes('Aktivní stav '+(step%6+1)+' ze 6'));
}
bldc.Lab.dispose();
const runtime=fs.readFileSync(path.join(__dirname,'progressive-loader.js'),'utf8');
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.hidden=false;this.style={display:''};}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 contains(node){return this.children.includes(node)||this.children.some(child=>child.contains(node));}
 setAttribute(key,value){this.attributes[key]=String(value);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(node=>node!==this);}
 before(node){node.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,node);}
}
function fixture(protocol='https:',sampleCode='LabProgress.accept("shared",{answer:42});'){
 const app=new Element('main'),head=new Element('head'),requests=[],mounted=[],warnings=[],context={};
 const bytes=Buffer.from(sampleCode);
 const definitions={shared:{path:'lazy/shared.js',bytes:bytes.length,sha256:sha(bytes)}};
 let fail=false,gate=null,corrupt=false,streamCount=0;
 Object.assign(context,{console:{warn:(...args)=>warnings.push(args)},Uint8Array,TextDecoder,AbortController,crypto:crypto.webcrypto,
  setTimeout,clearTimeout,requestAnimationFrame:fn=>setImmediate(fn),location:{protocol,hash:''},
  document:{head,createElement:tag=>new Element(tag)},
  fetch:async rel=>{
   requests.push(rel);if(gate)await gate.promise;
   if(fail){fail=false;return {ok:false,status:503};}
   const actual=corrupt?Buffer.from(sampleCode.replace('42','43')):bytes;
   let i=0;const pieces=[actual.subarray(0,7),actual.subarray(7)];
   return {ok:true,body:{getReader:()=>({read:async()=>{streamCount++;return i<pieces.length?{done:false,value:pieces[i++]}:{done:true};}})}};
  }});
 context.window=context;vm.createContext(context);
 head.append=node=>{
  if(node.src){requests.push(node.src);setImmediate(()=>{try{if(fail){fail=false;node.onerror();}else{vm.runInContext(sampleCode,context);node.onload();}}catch{node.onerror();}});}
  else vm.runInContext(node.textContent,context);
 };
 context.Lab={modules:new Map(),catalog:[{id:'first',title:'První modul',group:'dc'},{id:'second',title:'Druhý modul',group:'sync'}],dispose:null,
  route(){if(this.dispose){this.dispose();this.dispose=null;}const module=this.modules.get(context.location.hash.slice(1));if(module)module.mount(app);else app.replaceChildren(new Element('home'));}};
 for(const entry of context.Lab.catalog)context.Lab.modules.set(entry.id,{...entry,mount(){mounted.push(entry.id);app.replaceChildren(new Element('lesson'));}});
 vm.runInContext(runtime,context);context.LabProgress.install(definitions,{first:['shared'],second:['shared']});
 return {context,app,requests,mounted,warnings,get streamCount(){return streamCount;},navigate(hash){context.location.hash=hash;context.Lab.route();},fail(){fail=true;},corrupt(){corrupt=true;},
  hold(){let resolve;const promise=new Promise(r=>resolve=r);gate={promise,resolve};},release(){gate.resolve();gate=null;}};
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,5));
async function until(fn){for(let i=0;i<200;i++){if(fn())return;await tick();}assert.fail('Timed out waiting for lazy loader');}
async function run(){
 const f=fixture();assert.equal(f.requests.length,0,'Home must not download lesson payloads');
 f.hold();f.navigate('#first');assert.equal(f.app.children[0].className,'lab-loading');assert.equal(f.requests.length,0,'Loading feedback precedes network work');
 await until(()=>f.requests.length===1);
 f.navigate('#group-dc');f.release();await until(()=>f.context.LabProgress.ready('shared'));
 assert.equal(f.mounted.length,0,'Completed background download must not reopen a module after leaving');
 f.navigate('#second');assert.deepEqual(f.mounted,['second']);assert.equal(f.requests.length,1,'Shared data must be cached');assert(f.streamCount>=3);
 const direct=fixture();direct.navigate('#first');await until(()=>direct.mounted.length===1);assert.equal(direct.context.LabProgress.value('shared').answer,42);
 const retry=fixture();retry.fail();retry.navigate('#first');await until(()=>retry.warnings.length===1);
 const button=retry.app.children[0].children.find(node=>node.tagName==='button');assert.equal(button.hidden,false);button.onclick();
 await until(()=>retry.mounted.length===1);assert.equal(retry.requests.length,2,'A failed request must be retryable');
 const damaged=fixture();damaged.corrupt();damaged.navigate('#first');await until(()=>damaged.warnings.length===1);
 assert.equal(damaged.context.LabProgress.ready('shared'),false,'Corrupt payload must not execute');assert.equal(damaged.mounted.length,0);
 const shared=fixture();shared.hold();shared.navigate('#first');await until(()=>shared.requests.length===1);shared.navigate('#second');await tick();shared.release();
 await until(()=>shared.mounted.length===1);assert.deepEqual(shared.mounted,['second']);assert.equal(shared.requests.length,1,'Concurrent routes must share the download');
 const offline=fixture('file:');offline.navigate('#first');await until(()=>offline.mounted.length===1);assert.equal(offline.context.LabProgress.value('shared').answer,42);
 // Optional field dialog: no initial download, close/reopen, retry and both transports.
 for(const protocol of ['https:','file:']){
  const source='<html><body>Original field animation</body></html>';
  const d=fixture(protocol,'LabProgress.accept("shared",'+JSON.stringify(source)+');'),frame=new Element('iframe');d.app.append(frame);
  const api=d.context.LabProgress;assert.equal(d.requests.length,0);
  api.mountFrame(frame,'shared');assert.equal(d.requests.length,0);assert.equal(frame.style.display,'none');
  api.clearFrame(frame);await tick();await tick();assert.equal(d.requests.length,0,'Closing before paint must cancel the download');
  assert.equal(frame.srcdoc,'');assert.equal(frame.style.display,'');assert.equal(d.app.children.length,1);
  d.fail();api.mountFrame(frame,'shared');await until(()=>d.warnings.length===1);
  const retry=d.app.children[0].children.find(node=>node.tagName==='button');assert.equal(retry.hidden,false);retry.onclick();
  await until(()=>frame.srcdoc===source);assert.equal(frame.style.display,'');assert.equal(d.app.children.length,1);
  api.clearFrame(frame);assert.equal(frame.srcdoc,'');api.mountFrame(frame,'shared');assert.equal(frame.srcdoc,source);
  assert.equal(d.requests.length,2,'Reopening a loaded dialog must reuse its document');
 }
 const closing=fixture(),frame=new Element('iframe');closing.app.append(frame);closing.hold();
 closing.context.LabProgress.mountFrame(frame,'shared');await until(()=>closing.requests.length===1);
 closing.context.LabProgress.clearFrame(frame);closing.release();await until(()=>closing.context.LabProgress.ready('shared'));
 assert.equal(frame.srcdoc,'','A closed dialog must never start its iframe after download');
 assert.equal(closing.app.children.length,1);
 // Execute every actual payload, including the field renderer that captures its basis at initialization.
 const c={console,setTimeout,clearTimeout,location:{protocol:'file:'},Lab:{modules:new Map(Object.keys(p.dependencies).map(id=>[id,{id,mount(){}}]))}};
 c.window=c;vm.createContext(c);
 c.DCCompensation=JSON.parse(fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web/direct-current/compensation.json'),'utf8'));
 for(const rel of ['direct-current/geometry.js','direct-current/visuals.js'])vm.runInContext(fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web',rel),'utf8'),c);
 c.document={createElement:()=>({remove(){}}),head:{append(script){try{vm.runInContext(fs.readFileSync(path.join(web,script.src),'utf8'),c);script.onload();}catch(error){script.onerror();throw error;}}}};
 vm.runInContext(runtime,c);c.LabProgress.install(p.assets,p.dependencies);
 for(const key of Object.keys(p.assets))await c.LabProgress.load(key);
 assert.equal(typeof c.ArmatureFieldLines,'function');
 assert.equal(Object.keys(p.assets).length,manifest.progressiveFiles.length);
 const retentionRoot=fs.mkdtempSync(path.join(root,'tmp/progressive-retention-'));
 try{
  const live=path.join(retentionRoot,'live'),isolated=path.join(retentionRoot,'isolated');
  const old='lesson-old-1111111111111111.js',current='lesson-current-2222222222222222.js';
  for(const dir of [live,isolated]){
   fs.mkdirSync(path.join(dir,'lazy'),{recursive:true});
   for(const name of [old,current])fs.writeFileSync(path.join(dir,'lazy',name),'/* retained lesson */');
  }
  const prune=require('./build-progressive-web.cjs').pruneObsoleteChunks,keep=new Set(['lazy/'+current]);
  prune(live,keep,live);prune(isolated,keep,live);
  assert(fs.existsSync(path.join(live,'lazy',old)),'An already open hub must retain its earlier lazy lesson');
  assert(!fs.existsSync(path.join(isolated,'lazy',old)),'An isolated delivery can remove obsolete lazy lessons');
  assert(fs.existsSync(path.join(isolated,'lazy',current)),'The current delivery payload must remain');
 }finally{
  assert.equal(path.dirname(path.resolve(retentionRoot)),path.join(root,'tmp'));
  fs.rmSync(retentionRoot,{recursive:true,force:true});
 }
 console.log('PASS: live rebuilds retain lessons requested by open hubs; isolated deliveries remove obsolete payloads.');
 console.log('PASS: all original lesson/data hashes, all lazy payloads, startup without downloads, direct links, streaming, route cancellation, shared cache, retry, checksum rejection and file:// loading.');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
