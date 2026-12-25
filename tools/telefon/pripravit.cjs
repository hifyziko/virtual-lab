'use strict';
// A separate unpacked delivery. Only the selected assets from the local build enter it.
const C=require('../project/common.cjs'),{fs,path,root}=C;
const base=path.join(root,'versions/aktualni'),dest=path.join(root,'versions/telefon'),web=path.join(dest,'web');
const names=['telefon.css','telefon.js','telefon-native.js','telefon-import.js','telefon-fuze.js','telefon-pokusy.js','telefon-cviceni.css'];
function edit(html,needle,replacement){
 if(html.split(needle).length!==2)throw Error('Změna rozhraní sestavení: '+needle);
 return html.replace(needle,()=>replacement);
}
function inject(html,exercise){
 const entry=exercise?'telefon-cviceni.css':'telefon.css';
 const setup='<script>window.phoneMedia=matchMedia("(max-width: 700px), (max-width: 980px) and (max-height: 540px)"+(navigator.maxTouchPoints>0?"":" and (pointer: coarse)"));document.documentElement.classList.toggle("telefon",phoneMedia.matches);</script><link rel="stylesheet" href="'+entry+'">';
 html=edit(html,'</head>',setup+'</head>');
 if(exercise){
   html=require('./cviceni.cjs')(html);
   html=fs.existsSync(path.join(__dirname,'cviceni-platno.cjs'))?require('./cviceni-platno.cjs')(html):html;
   return edit(html,'</body>','<script src="telefon.js"></script></body>');
 }
 html=edit(html,"  frame.srcdoc=source;\n  Lab.dispose","  frame.srcdoc=phoneMedia.matches&&window.phoneFusionSource?window.phoneFusionSource(source,entry.id):source;\n  Lab.dispose");
 const isPhone="document.documentElement.classList.contains('telefon')";
 html=edit(html,"frame.srcdoc=LabProgress.value('fusion-'+entry.id);","frame.srcdoc=phoneMedia.matches&&window.phoneSource?window.phoneSource(LabProgress.value('fusion-'+entry.id),entry.id):LabProgress.value('fusion-'+entry.id);");
 for(const [a,insert] of [
  ['// Keep native chart viewport units independent of the fitted CSS zoom.',"if("+isPhone+" && window.telefonNativeFit?.(native)) return;\n"],
  ['const standard=main?.classList?.contains(\'uniform-module-layout\');',"if("+isPhone+")return;\n"],
  ['window.fitImportedModule=(frame,content,naturalHeight)=>{',"if("+isPhone+")return;"]
 ])html=edit(html,a,a.startsWith('window')?a+insert:insert+a);
 return edit(html,'</body></html>',names.filter(f=>f.endsWith('.js')).map(f=>'<script src="'+f+'"></script>').join('\n')+'</body></html>');
}
const entries=['index.html','cviceni.html','teorie/derivace.html','teorie/diferencial.html','teorie/operace.html','teorie/slozky.html'];
const adapt=(file,data)=>file.includes('/')?edit(data.toString(),'</body>','<script src="../telefon-pokusy.js"></script><script src="../telefon.js"></script></body>'):inject(data.toString(),file==='cviceni.html');
module.exports={names,entries,adapt};
if(require.main!==module)return;
const requested=process.argv[2]||'vytvorit';
const mode=requested==='zapojit'?'obnovit':requested;
if(['kontrola','vytvorit','obnovit','shoda'].includes(mode)){
 const m=C.json(path.join(base,'manifest.json'));
 for(const name of names)fs.accessSync(path.join(__dirname,name));
 for(const file of entries){
  const data=fs.readFileSync(path.join(base,'web',file));
  if(C.sha(data)!==m.files.find(x=>x.path===file)?.sha256)throw Error('Změněný soubor '+file);
  adapt(file,data);
 }
 console.log('Ověřeno napojení na '+entries.length+' místních vstupů.');
 if(mode==='kontrola')process.exit(0);
}
if(mode==='obnovit'||mode==='shoda'){
 const current=path.join(base,'manifest.json'),digest=()=>C.sha(fs.readFileSync(current)),start=digest();
 const m=C.json(current),known=new Map(m.files.map(f=>[f.path,f]));
 const paths=new Set([...C.webFiles(m),...m.files.map(f=>f.path).filter(x=>x.startsWith('teorie/'))]);
 const previous=C.json(path.join(dest,'puvod.json')),old=new Map(previous.files.map(f=>[f.path,f.sha256]));
 const changes=[];
 for(const rel of paths){
  const expected=known.get(rel),data=fs.readFileSync(C.inside(path.join(base,'web'),rel));
  if(C.sha(data)!==expected.sha256)throw Error('Podklad nesouhlasí '+rel);
  const target=C.inside(web,rel),ref=entries.includes(rel)?C.inside(path.join(dest,'zaklad'),rel):target;
  const prior=fs.existsSync(ref)?fs.readFileSync(ref):null;
  if(prior&&C.sha(prior)!==old.get(rel))throw Error('Lokální změna '+rel);
  if(mode==='shoda'&&ref!==target&&prior&&!fs.readFileSync(target).equals(Buffer.from(adapt(rel,prior))))throw Error('Lokální úprava '+rel);
  if(!prior||old.get(rel)!==expected.sha256)changes.push({rel,ref,data});
 }
 if(start!==digest())throw Error('Probíhá sestavení');
 // Retire only generated, content-addressed payloads that belonged to this copy.
 // Unknown files and standalone module sources require a separate decision.
 if(mode==='obnovit'){
  for(const [rel,hash] of old){
   if(paths.has(rel)||!/^lazy\/[a-z0-9-]+-[a-f0-9]{16}\.js$/.test(rel))continue;
   const file=C.inside(web,rel);
   if(!fs.existsSync(file))continue;
   if(!hash.startsWith(rel.slice(-19,-3))||C.sha(fs.readFileSync(file))!==hash)throw Error('Změněná data '+rel);
   fs.unlinkSync(file);
  }
 }
 if(mode==='shoda'){
  for(const name of names)if(!fs.readFileSync(path.join(__dirname,name)).equals(fs.readFileSync(path.join(web,name))))throw Error('Starší mobilní vrstva '+name);
  const extra=C.walk(web).map(file=>path.relative(web,file).split(path.sep).join('/')).filter(k=>!paths.has(k)&&!names.includes(k));
  if(extra.length)throw Error('Nezařazené soubory v kopii, prověř před dalším použitím: '+extra.join(', '));
  if(changes.length||old.size!==paths.size||previous.manifestSha256!==start)throw Error('Neaktuální telefonní kopie. Spusť připravení v režimu obnovit.');
  console.log('Shoda s aktuálním sestavením',paths.size,start);
  process.exit(0);
 }
 for(const {ref,data} of changes){fs.mkdirSync(path.dirname(ref),{recursive:true});fs.writeFileSync(ref,data)}
 C.writeJSON(path.join(dest,'puvod.json'),{input:'versions/aktualni/web/index.html',snapshot:fs.statSync(path.join(base,'web/index.html')).mtime,manifestSha256:start,files:[...paths].map(k=>known.get(k)),progressiveFiles:m.progressiveFiles});
 console.log('Obnoveno',changes.length,'z',paths.size);
}
if(mode==='vytvorit'){
 const m=C.json(path.join(base,'manifest.json')),known=new Map(m.files.map(f=>[f.path,f]));
 const paths=new Set([...C.webFiles(m),...m.files.map(f=>f.path).filter(x=>x.startsWith('teorie/'))]);
 if(fs.existsSync(dest))throw Error('Kopie už existuje, nebude přepsána.');
 fs.mkdirSync(dest);
 for(const rel of paths){const f=known.get(rel),buf=fs.readFileSync(C.inside(path.join(base,'web'),rel));if(!f||buf.length!==f.bytes||C.sha(buf)!==f.sha256)throw Error('Neshoda '+rel);
 const file=C.inside(web,rel);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,buf,{flag:'wx'});}
 C.writeJSON(path.join(dest,'puvod.json'),{input:'versions/aktualni/web/index.html',snapshot:fs.statSync(path.join(base,'web/index.html')).mtime,manifestSha256:C.sha(fs.readFileSync(path.join(base,'manifest.json'))),files:[...paths].map(k=>known.get(k)),progressiveFiles:m.progressiveFiles});
}else if(!['zapojit','obnovit'].includes(mode))throw Error('vytvorit | zapojit | obnovit | shoda');
const manifest=C.json(path.join(dest,'puvod.json'));
for(const n of names)if(fs.existsSync(path.join(__dirname,n)))fs.copyFileSync(path.join(__dirname,n),path.join(web,n));
for(const file of entries){
 const f=path.join(web,file),ref=path.join(dest,'zaklad',file);
 if(mode==='vytvorit'){fs.mkdirSync(path.dirname(ref),{recursive:true});fs.copyFileSync(f,ref,fs.constants.COPYFILE_EXCL)}
 const data=fs.readFileSync(ref);
 if(C.sha(data)!==manifest.files.find(x=>x.path===file).sha256)throw Error('Jiná podoba '+file);
 fs.writeFileSync(f,adapt(file,data));
}
