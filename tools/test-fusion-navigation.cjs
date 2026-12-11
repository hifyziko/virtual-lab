'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),listeners=new Map(),timers=new Set();let created=0;
class Element{
 constructor(tag){created++;this.tagName=tag;this.children=[];this.attributes={};this.classes=new Set();this.classList={add:(...names)=>names.forEach(name=>this.classes.add(name)),remove:name=>this.classes.delete(name),contains:name=>this.classes.has(name),toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};if(tag==='iframe')this.contentWindow={};}
 set className(value){this.classes=new Set(value.split(/\s+/).filter(Boolean));}
 get className(){return [...this.classes].join(' ');}
 setAttribute(key,value){this.attributes[key]=value;}
 set innerHTML(value){this.markup=value;this.replaceChildren(new Element('p'),new Element('progress'));}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 querySelector(tag){return this.children.find(node=>node.tagName===tag)||null;}
 remove(){this.removed=true;if(this.parent)this.parent.children=this.parent.children.filter(node=>node!==this);}
}
const Lab={catalog:[{id:'existing',group:'sync'}],modules:new Map(),home(){},route(){},register(module){this.modules.set(module.id,module);}};
const c={Lab,LabProgress:{value:key=>'<html>'+key+'</html>'},document:{readyState:'loading',createElement:tag=>new Element(tag)},location:{hash:''},setTimeout:fn=>{timers.add(fn);return fn;},clearTimeout:fn=>timers.delete(fn),addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}};c.window=c;vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname,'particle-library-navigation.js'),'utf8'),c);
assert.equal(created,0,'The home page must not load fusion frames');assert.equal(Lab.modules.size,25);assert.equal(Lab.catalog[0].id,'existing');assert.equal(Lab.catalog.length,21,'Twenty fusion modules are listed');
assert.deepEqual(Lab.catalog.slice(1).map(e=>e.id),[
 'fu07-plazma','fu17-rozptyl','fu15-vodivost','fu01-reakce','fu12-lawson','fu14-milniky',
 'fu03-drift','fu04-udrzeni','fu09-princip','fu06-divertor','fu19-tvar','fu20-rezonance','fu11-rekonexe','fu18-injektor','fu15-nbi','fu13-ohrev','fu16-eccd','fu10-compass',
 'fu02-galerie','fu21-zareni']);
assert.deepEqual(Lab.catalog.slice(1).map(e=>e.num),Array.from({length:20},(_,i)=>String(i+1).padStart(2,'0')));
assert.equal(Lab.catalog.find(e=>e.id==='fu06-divertor').title,'Tokamak: pole a plazma');
{
 const create=c.document.createElement;let injected;const tiles=[new Element('a'),new Element('a')];const area={querySelector:selector=>selector==='.physics-area-heading'?{after(group){injected=group;}}:null};
 c.document.createElement=tag=>tag==='template'?{content:{querySelector:selector=>selector==='#group-area-plasma'?area:null,querySelectorAll(selector){assert.ok(selector.includes('#group-area-plasma'));assert.ok(selector.includes('#group-area-drives'));return tiles;}},set innerHTML(value){},get innerHTML(){return injected?.markup||'';}}:new Element(tag);
 c.location.hash='#group-area-plasma';let markup;
 try{
  markup=Lab.home();
  for(const tile of tiles)assert(!tile.children.some(child=>child.classList.contains('fusion-review-notice')),'Published areas have no draft notice');
  for(const id of ['fu15-nbi','fu15-vodivost','fu07-plazma','fu08-ostrovy']){
   const entry=Lab.modules.get(id);entry.mount(new Element('main'));Lab.dispose();
   const opened=[...Lab.home().matchAll(/<details\b[^>]*data-fusion-subgroup="([^"]+)"[^>]*\sopen\b[^>]*>/g)];
   assert.deepEqual(opened.map(match=>match[1]),[entry.topic],'Return opens only the originating topic');
  }
 }finally{c.document.createElement=create;c.location.hash='';}
 assert.equal(injected.id,'group-fusion','Keep historical group links');assert.equal(injected.tagName,'section');
 const topics=[...markup.matchAll(/<details\b([^>]+)>([\s\S]*?)<\/details>/g)];assert.equal(topics.length,2);
 for(const [attributes,body]of topics.map(m=>[m[1],m[2]])){const topic=attributes.match(/data-fusion-subgroup="([^"]+)"/)[1],items=Lab.catalog.filter(e=>e.topic===topic);assert(attributes.includes('name=\u0022fusion-directory-topic\u0022') && !/\bopen\b/.test(attributes),'Fusion topics start collapsed and share one exclusive details group');assert.equal((body.match(/class="card ready fusion-card"/g)||[]).length,items.length);for(const entry of items)assert(body.includes('href="#'+entry.id+'"'));assert(body.includes(topic==='basics'?'Základy plazmatu a fúze':'Magnetické udržení a tokamak'));assert(body.includes('fusion-theme-label'));}
 assert(markup.endsWith('<a class="fusion-gallery-link" href="#fu02-galerie">Galerie částic, jader a atomů</a>'));
 for(const entry of Lab.catalog.filter(e=>e.group==='fusion'))assert.equal(markup.split('href="#'+entry.id+'"').length-1,1,'Each module has one tile');
}
assert(!Lab.catalog.some(e=>e.id==='fu08-ostrovy'));assert.equal(Lab.modules.get('fu08-ostrovy').sourceId,'fu11-rekonexe');assert(!Lab.catalog.some(e=>e.id==='fu05-rovnovaha'));assert.equal(Lab.modules.get('fu05-rovnovaha').sourceId,'fu06-divertor');
for(const alias of ['fu02-jadra','fu03-atomy','fu04-castice'])assert.equal(Lab.modules.get(alias).sourceId,'fu02-galerie','Historical aliases keep the gallery');
const ids=new Set(Lab.modules.keys()),expectedPages=new Set(['fuze-rezonance/index.html','fuze-tvar/index.html','fuze-vodivost/index.html','fuze-injektor/index.html','fuze-rozptyl/index.html','fuze-eccd/index.html','fuze-nbi/index.html','fuze-milniky/index.html','fuze-ohrev/index.html','fuze-lawson/index.html','fuze-ostrovy/vznik.html','compass-u/index.html','fuze-plazma/index.html','fuze-bariera/index.html','fuze-seznam/index.html','fuze-drift/index.html','fuze-udrzeni/index.html','fuze-rovnovaha/divertor.html','fuze-rovnovaha/princip.html','fuze-zareni/index.html']);
let guideRoot,guideHeading;
c.ModuleGuide={collect(root){guideRoot=root;},prepareHeading(heading,full){guideHeading=heading;assert.equal(full.parentElement,heading);}};
const windowFit=fs.readFileSync(path.join(root,'versions/vyvoj/m_files/Web/module-window-fit.js'),'utf8');
function checkViewport(app,shell,id){
 const noop=()=>{},f={Lab,location:{hash:'#'+id},document:{body:{},getElementById:name=>name==='app'?app:null,addEventListener:noop},
  matchMedia:()=>({matches:true}),requestAnimationFrame:()=>0,addEventListener:noop,
  ResizeObserver:class{observe(node){assert.notEqual(node,shell,'A responsive iframe host must not enter native lesson fitting');}disconnect(){}},
  MutationObserver:class{observe(){}disconnect(){}}};
 f.window=f;vm.createContext(f);vm.runInContext(windowFit,f);
 for(let i=0;i<3;i++)f.fitWindingModule();
 assert(!shell.classList.contains('uniform-module-layout'));assert(!app.classList.contains('module-window-host'));
}
for(const entry of Lab.modules.values()){
 if(!entry.sourceId)assert(expectedPages.delete(entry.page));assert.equal(entry.group,'fusion');
 const app=new Element('main');entry.mount(app);const shell=app.children[0],frame=shell.children[1],loading=shell.children[0];
 const header={},full={parentElement:header},body={};frame.contentDocument={body,querySelector:selector=>selector==='[data-fusion-full]'?full:null};
 checkViewport(app,shell,entry.id);
 assert.equal(frame.src,undefined,'Embedded fusion must not navigate to a local file');assert.equal(frame.srcdoc,c.LabProgress.value('fusion-'+(entry.sourceId||entry.id)));assert.equal(frame.title,entry.title);assert.equal(frame.attributes.allow,'fullscreen');
 assert.equal(frame.onload,undefined,'An empty frame load must not hide the loading indicator');
 listeners.get('message')({source:{},data:{type:'virtual-lab:fusion-ready',id:entry.id}});assert(!loading.removed,'Unrelated frame must not mark the lesson ready');
 listeners.get('message')({source:frame.contentWindow,data:{type:'virtual-lab:fusion-ready',id:entry.id}});assert(loading.removed);assert(frame.classList.contains('is-ready'));
 assert.equal(guideRoot,body);assert.equal(guideHeading,header,'guide is installed in every fusion header, including aliases');
 let released=false;frame.contentWindow.HiFyzikoFusionDispose=()=>released=true;
 Lab.dispose();assert(released,'Release the child GPU resources before detaching it');assert(frame.removed);assert.equal(listeners.size,0);assert.equal(timers.size,0);assert(!app.classList.contains('fusion-module-host'));
 entry.mount(app);const lateMessage=listeners.get('message'),lateFrame=app.children[0].children[1];Lab.dispose();lateMessage({source:lateFrame.contentWindow,data:{type:'virtual-lab:fusion-ready',id:entry.id}});assert.equal(timers.size,0);
}
assert.equal(expectedPages.size,0);
{
 const original=c.LabProgress.value;
 try{
  c.LabProgress.value=()=>'<html><head><style>body[data-fusion-page="fu06-divertor"] main{min-width:0}</style></head><body data-fusion-page="fu06-divertor"><main></main></body></html>';
  const app=new Element('main');Lab.modules.get('fu05-rovnovaha').mount(app);
  const html=app.children[0].children[1].srcdoc;
  assert.match(html,/<style>body\[data-fusion-page="fu06-divertor"\]/,'Alias must not rewrite CSS');
  assert.match(html,/<body data-fusion-page="fu05-rovnovaha">/,'Alias readiness ID belongs to the actual body');
  Lab.dispose();
 }finally{c.LabProgress.value=original;}
}
{ const folder='versions/aktualni';
 const web=path.join(root,folder,'web'),manifest=JSON.parse(fs.readFileSync(path.join(root,folder,'manifest.json'),'utf8'));
 const hub=fs.readFileSync(path.join(web,'index.html'),'utf8'),navigationOffset=hub.indexOf('<!-- particle-library:start -->');
 assert(navigationOffset>=0,'Delivered hub includes the fusion navigation, not only its data files');
 assert(navigationOffset>hub.indexOf('<script id="physics-visual">'),'Fusion home extension is installed after the base physics hub');
 assert(manifest.progressive&&hub.includes('id="progressive-web-install"'),'Delivered hub is complete before it becomes current');
 assert(hub.includes('Základy plazmatu a fúze')&&hub.includes('Magnetické udržení a tokamak'),'Delivered hub contains both fusion topics');
 assert(hub.includes('fusion-card-fill:#fbf7ed')&&hub.includes('fusion-card-fill:#f0f5fa'),'Both quiet topic palettes are included');
 for(const entry of Lab.catalog.filter(e=>e.group==='fusion'))assert(hub.includes("id:'"+entry.id+"'"),'Delivered hub registers '+entry.id);
 assert(hub.includes('Tepelný oběh fúzní elektrárny') && !hub.includes('Od pohybu podél siločar k principu tokamaku.'),'Planned topics describe work still to come');
 assert(hub.includes("id === 'plasma' ? tokamakCardArt()") && !hub.includes('id="wow-plasma-glow"'),'The fusion heading uses the directory tokamak');
 const published=new Set(require('./project/common.cjs').webFiles(manifest));
 for(const entry of Lab.modules.values()){
  if(entry.sourceId){assert.deepEqual(manifest.progressive.dependencies[entry.id],['fusion-'+entry.sourceId]);assert(!manifest.progressive.assets['fusion-'+entry.id],'Aliases must share the gallery payload');continue;}
  const file=path.join(web,entry.page),html=fs.readFileSync(file,'utf8');assert(html.includes('data-fusion-page="'+entry.id+'"'));assert(html.includes('aria-label="Zpět do skupiny Jaderná fúze a tokamaky"><span aria-hidden="true">←</span> Zpět</a>'));assert(html.includes('<header data-fusion-heading'));assert(html.includes('<h1 data-module-number="'+entry.num+'">'));
  if(entry.id==='fu06-divertor')assert(html.includes('<h1 data-module-number="10">Tokamak: pole a plazma</h1>'),'The renamed lesson heading is delivered under its existing route');
  if(entry.id==='fu11-rekonexe'){
   assert.match(html,/<main class="shell">\s*<header data-fusion-heading\b/);
   const cutHeader=html.match(/<article class="panel main">\s*<header>([^]*?)<\/header>/)?.[1];
   for(const id of ['sectionTitle','sectionToggle','inject'])assert.ok(cutHeader?.includes('id="'+id+'"'),'Missing cut control: '+id);
  }
  for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   const url=new URL(ref,'https://lab.invalid/'+entry.page),rel=decodeURIComponent(url.pathname.slice(1));
   if(url.origin!=='https://lab.invalid'){assert.equal(url.protocol,'https:','External references must use HTTPS');continue;}
   assert(published.has(rel),'Runtime dependency missing from public list: '+rel);assert(fs.existsSync(path.join(web,rel)),rel);
   if(url.hash)assert(url.hash==='#group-area-plasma'||ids.has(url.hash.slice(1)),'Unknown parent route: '+url.hash);
  }
  const item=manifest.files.find(item=>item.path===entry.page);assert.equal(item.sha256,crypto.createHash('sha256').update(html).digest('hex'));
  const key='fusion-'+entry.id,asset=manifest.progressive.assets[key];assert(asset);assert.deepEqual(manifest.progressive.dependencies[entry.id],[key]);
  let embedded;vm.runInNewContext(fs.readFileSync(path.join(web,asset.path),'utf8'),{LabProgress:{accept(received,value){assert.equal(received,key);embedded=value;}}});
  assert(!/<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=|href="\.\.\/index.html#/i.test(embedded),'Embedded gallery must need no additional file loads and must link to its parent index');
  for(const [,attribute,ref] of html.matchAll(/(data-(?:video-src|video-poster))="([^"]+)"/g)){const rel=new URL(ref,'https://lab.invalid/'+entry.page).pathname.slice(1);assert(embedded.includes(attribute+'="'+rel+'"'),'Media path must resolve from the hub in srcdoc');assert(!/<video[^>]*\ssrc=/.test(embedded),'Do not load video before opening it');const media=manifest.files.find(item=>item.path===rel);assert(media);assert.equal(media.sha256,crypto.createHash('sha256').update(fs.readFileSync(path.join(web,rel))).digest('hex'));}
  const originalScripts=[...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>\s*<\/script>/g)].map(m=>new URL(m[1],'https://lab.invalid/'+entry.page).pathname.slice(1));
  const embeddedScripts=[...embedded.matchAll(/<script data-fusion-source="([^"]+)">([\s\S]*?)<\/script>/g)];
  assert.deepEqual(embeddedScripts.map(m=>m[1]),originalScripts,'Preserve deferred script order');
  for(const [,rel,code] of embeddedScripts){assert.equal(code.replace(/<\\\/script/gi,'</script'),fs.readFileSync(path.join(web,rel),'utf8'),'Renderer or model changed: '+rel);new vm.Script(code);}
  assert(embedded.indexOf('<script data-fusion-source=')>embedded.indexOf('<footer>'),'Run scripts after the complete page body');
  for(const [,rel,css] of embedded.matchAll(/<style data-fusion-source="([^"]+)">([\s\S]*?)<\/style>/g))assert.equal(css,fs.readFileSync(path.join(web,rel),'utf8'),'Styles changed: '+rel);
 }
 for(const rel of ['shared/fusion/page.js','shared/fusion/style.css'])assert(manifest.files.some(item=>item.path===rel)&&published.has(rel));
}
console.log('PASS: fusion routes, deferred self-contained documents, unchanged script/style assets and order, readiness source checks, disposal/late events, return links and delivery hashes.');
