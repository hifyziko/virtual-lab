'use strict';
const C=require('./common.cjs'),{fs,path,root}=C;
const {createSearchPages}=require('./search-pages.cjs');
const {compactPagesSamples}=require('./pages-samples.cjs');
const mobile=require('../telefon/pripravit.cjs');
const dest=path.resolve(root,process.argv[2]||'dist/pages');
if(!dest.startsWith(root+path.sep))throw Error('Publication must stay inside workspace');
if(fs.existsSync(dest))throw Error('Output already exists; choose a new empty directory: '+dest);
const base=path.join(root,'versions/aktualni/web');
const manifest=C.json(path.join(root,'versions/aktualni/manifest.json'));
const known=new Map(manifest.files.map(f=>[f.path,f]));
const selected=C.webFiles(manifest);
function verified(rel){
 const bytes=fs.readFileSync(C.inside(base,rel)),expected=known.get(rel);
 if(!expected||expected.bytes!==bytes.length||expected.sha256!==C.sha(bytes))throw Error('Delivery manifest mismatch: '+rel);
 return bytes;
}
// Search Console checks this public value on every deployment.
const verification=process.env.GOOGLE_SITE_VERIFICATION||'jI8KQPFr-01C7eLgTpfKvWrWcyAHbhzB0YOrGKkKUK4';
const searchPages=createSearchPages(verified('index.html').toString('utf8'),verification);
if([...searchPages.keys()].some(rel=>rel!=='index.html'&&selected.includes(rel)))throw Error('Generated search page collides with existing web content');
for(const rel of mobile.entries)if(!selected.includes(rel))throw Error('Chybí vstup pro telefon '+rel);
for(const rel of mobile.names)if(selected.includes(rel)||searchPages.has(rel))throw Error('Duplicitní soubor telefonu '+rel);
const report=[];
function write(rel,bytes){
 const to=C.inside(dest,rel);
 fs.mkdirSync(path.dirname(to),{recursive:true});
 fs.writeFileSync(to,bytes,{flag:'wx'});
 report.push({path:rel,bytes:bytes.length,sha256:C.sha(bytes)});
}
for(const rel of selected){
 if(/\.(pdf|zip|npz|dat|tif)$/i.test(rel)||/TEs knizka|CTETE|README/.test(rel))throw Error('Non-presentation file in web list: '+rel);
 if(rel!=='index.html'){
  const contents=compactPagesSamples(rel,verified(rel));
  write(rel,mobile.entries.includes(rel)?Buffer.from(mobile.adapt(rel,contents)):contents);
 }
}
for(const [rel,contents] of searchPages)write(rel,Buffer.from(rel==='index.html'?mobile.adapt(rel,contents):contents));
for(const rel of mobile.names)write(rel,fs.readFileSync(path.join(__dirname,'../telefon',rel)));
fs.writeFileSync(path.join(dest,'.nojekyll'),'');
C.writeJSON(dest+'.manifest.json',{entry:'index.html',files:report,bytes:report.reduce((s,f)=>s+f.bytes,0)});
console.log(JSON.stringify({pages:dest,files:report.length,MiB:Math.round(report.reduce((s,f)=>s+f.bytes,0)/1024**2)}));
