'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../../versions/telefon/snimky'),backlog=require('./druhy-pruchod.json');
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
const records=folder=>fs.readdirSync(path.join(dir,folder)).filter(f=>f.endsWith('.json')&&f!=='katalog.json').map(f=>read(folder+'/'+f));
const source=read('../puvod.json');
const stamp=new Date(source.snapshot).toLocaleString('cs-CZ',{timeZone:'Europe/Prague'});
const offered=new Set(read('navigace-390.json').areas.flatMap(a=>a.source.map(h=>(a.name==='cviceni'?'cv-':'')+h.split('#').at(-1))));
const cat=read('390/katalog.json').filter(m=>m.group==='index'||offered.has(m.id)),widths=[390,360,844],current=m=>cat.some(c=>c.id===m.id),pc=records('pc').filter(current),turn=records('otoceni').filter(current);
if(cat.length!==offered.size+3)throw Error('Neshoda s rozcestníkem');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const valid=m=>!m.failed&&!m.errors.length&&m.pre?.length&&[...m.pre,...(m.post||[])].every(d=>d.overflow<2&&!d.scroll.length&&!d.out.length&&!d.tiny.length&&d.draw.every(x=>x[2]>29));
const sections={index:'Rozcestníky',electromagnetism:'Elektromagnetismus',sync:'Synchronní stroje',induction:'Asynchronní stroje',transformer:'Transformátory',common:'Vinutí a pole',drive:'Pohony',dc:'Stejnosměrné stroje',fusion:'Fúze',obvody:'Obvody a matematika',electrostatics:'Elektrostatika',converters:'Výkonové měniče',cviceni:'Cvičení'};

let html='<!doctype html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Telefon · Virtuální laboratoř</title><style>'+
'*{box-sizing:border-box}body{font:15px/1.45 system-ui;color:#122f39;background:#eef5f2;margin:0}main{max-width:1460px;margin:auto;padding:16px}h1{font-size:clamp(23px,3vw,32px);line-height:1.15;margin:6px 0}h2{font-size:18px;margin:0}a{color:#006f63}strong,b{color:#115a53}p{margin:5px 0 12px}.bar{position:sticky;top:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#eef5f2;padding:8px 0;border-bottom:1px solid #c8dcd4;z-index:2}select,input{font:inherit;padding:8px;border:1px solid #bacfc9;border-radius:6px;min-width:0;max-width:100%;background:white;color:inherit}input{flex:1 1 11em}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:10px;margin-top:12px}article{width:100%;padding:12px;background:white;border-radius:12px;border:1px solid #d5e0dc;min-width:0;overflow-wrap:anywhere;align-self:start}article small{color:#4b6a73}figure{padding:0;margin:0}figure a{display:block}figure img{display:block;width:100%;max-width:100%;height:auto}.pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pics:has(figure:only-child){grid-template-columns:1fr}.pics:has(figure:only-child) img{max-width:390px}figcaption{font-size:13px;font-weight:600;margin-bottom:5px}.note{background:#fff5df;color:#754619;border-left:3px solid #da9222;padding:6px 8px}.pc{grid-template-columns:1fr}.pc img{width:100%}.pc article{max-width:1440px}article[hidden]{display:none}summary{cursor:pointer}details{margin-top:8px}.wide{width:100%;display:block} @media(max-width:540px){main{padding:7px}.pics{grid-template-columns:100%}.bar{position:static}article{padding:6px}}</style><main><h1>Virtuální laboratoř na telefonu</h1>'+
'<p>Podle versions/aktualni/web · '+stamp+' · Chrome s emulací dotyku. Kliknutím na snímek zobrazíte celý výřez v původním rozlišení. Samostatnou kopii otevře <a href="../web/index.html">rozcestník</a>.</p>'+
'<div class="bar"><select id="size" aria-label="Zobrazení"><option value="390">390 × 844</option><option value="360">360 × 800</option><option value="844">844 × 390</option><option value="turn">Otočení a dotyk</option><option value="areas">Oblasti</option><option value="1536">PC 1536 × 864</option><option value="2560">PC 2560 × 1440</option></select><select id="group" aria-label="Oblast"><option value="">Všechny oblasti</option>'+Object.entries(sections).map(([v,t])=>'<option value="'+v+'">'+esc(t)+'</option>').join('')+'</select><input id="q" placeholder="Název nebo kód" aria-label="Hledat"><label><input id="review" type="checkbox"> Druhý průchod</label><b id="num"></b></div><p id="legend"></p><div id="grid" class="grid">';
const report={snapshot:source.snapshot,manifest:source.manifestSha256};
function pic(url,txt,w,h){return '<figure><figcaption>'+esc(txt)+'</figcaption><a href="'+url+'"><img loading="lazy" decoding="async" src="'+url+'" alt="'+esc(txt)+'" width="'+w+'" height="'+h+'"></a></figure>'}
function item(m,view,content,bad=false){
 const meta=cat.find(c=>c.id===m.id),title=meta?.title||m.id,note=backlog[m.id];
 html+='<article hidden data-s="'+view+'" data-g="'+meta?.group+'" data-id="'+esc(m.id)+'" data-review="'+(bad||!!note)+'"><small>'+esc(sections[meta?.group])+' · '+esc(m.id)+'</small><h2>'+esc(title)+'</h2>'+content+(note?'<p class="note">'+esc(note)+'</p>':'')+'</article>';
}
for(const width of widths){
 const rows=cat.filter(m=>width!==844||fs.existsSync(path.join(dir,width+'/'+m.id+'.json'))).map(m=>read(width+'/'+m.id+'.json'));
 report[width]={total:rows.length,opened:rows.filter(m=>!m.failed&&!m.errors.length).length,layout:rows.filter(valid).length,interactions:rows.filter(m=>m.touch||m.action).length,issues:rows.filter(m=>!valid(m)).map(m=>m.id)};
 for(const m of rows){
  const prefix=width+'/'+m.id;
  const desc=m.touch?'Posuvník '+m.touch.before+' → '+m.touch.after:m.action?'Dotyk změnil volbu':m.group==='index'?'Rozcestník':'Změna vstupu nedoložena';
  const shot=m.failed?'':pic(prefix+'.jpg','Při otevření',width,m.height)+(m.group!=='index'?pic(prefix+'-grafy.jpg','Po posunu k výsledku',width,m.height):'');
  item(m,width,'<p>'+esc(desc)+' · <a href="'+prefix+'.json">Měření</a></p>'+(valid(m)?'':'<p class="note">Zkontrolovat chybu nebo přesah v měření.</p>')+'<div class="pics">'+shot+'</div>',!valid(m));
 }
}
html=html.replace('<option value="390">','<option value="detail">Podrobné zkoušky</option><option value="390">');
report.details=[];
const selection=new Set(['em21-fft','em11-pwm','01-drazky','fu04-udrzeni','fu13-ohrev','fu16-eccd','fu18-injektor','em18-vykon']);
const panels=[];
for(const id of Object.keys(backlog).filter(id=>current({id}))){
 const rows=[360,390].map(w=>read('detail/'+w+'/'+id+'.json'));
 const ok=rows.every(m=>!m.errors.length&&m.states.length>0&&m.states.every(s=>s.extra<2))&&rows[0].states.length===rows[1].states.length;
 const shots=rows.map(m=>m.states.map(s=>pic('detail/'+m.width+'/'+s.file,s.title+' · '+m.width,m.width,m.height)));
 const links=rows.map(m=>'<a href="detail/'+m.width+'/'+id+'.json">Měření '+m.width+'</a>').join(' · ');
 item(rows[0],'detail','<p>'+links+'</p><div class="pics">'+Array.from({length:Math.max(...shots.map(a=>a.length))},(_,i)=>shots.map(a=>a[i]||'').join('')).join('')+'</div>',!ok);
 report.details.push({id,ok,states:rows.map(m=>m.states.length)});
 if(selection.has(id)&&ok){
  const i=id==='em18-vykon'?4:0;
  panels.push('<article><h2>'+esc(cat.find(m=>m.id===id).title)+'</h2><p>'+esc(backlog[id])+'</p><div class="pics">'+shots.map(a=>a[i]).join('')+'</div></article>');
 }
}
if(panels.length===selection.size){
 const top=html.split('<div class="bar">')[0].split('<h1>')[0].replace('max-width:1460px','max-width:820px');
 fs.writeFileSync(path.join(dir,'opravené.html'),top+'<h1>'+panels.length+' opravených pokusů</h1><p>Podle rozcestníku versions/aktualni/web · '+stamp+' · Chrome s emulací telefonu</p>'+panels.join('')+'</main></html>');
}
for(const m of turn){
 const ok=!m.failed&&!m.errors.length&&m.start!==m.newValue&&m.newValue===m.sirka?.value&&m.newValue===m.navrat?.value&&[...m.portrait,...m.sirka.frames,...m.navrat.frames].every(x=>x.x<2)&&!m.guide?.some(a=>a[2]>a[1]+1);
 const p='otoceni/'+m.id+'-';
 const img=(s,name,w=412,h=915)=>fs.existsSync(path.join(dir,p+s+'.jpg'))?pic(p+s+'.jpg',name,w,h):'';
 item(m,'turn','<p>'+esc(m.start)+' → '+esc(m.newValue)+' · '+(ok?'Hodnota po otočení zachována':'Prověřit změnu a rozměry')+' · <a href="otoceni/'+m.id+'.json">Měření</a></p><div class="pics">'+img('start','412 × 915')+img('zmena','Po dotyku')+'</div>'+img('sirka','844 × 390',844,390)+'<div class="pics">'+img('grafy-pred','Graf před dotykem')+img('grafy-po','Graf po dotyku')+img('navrat','Po návratu do portrétu')+img('vyklad','Výklad')+'</div>',!ok);
}
for(const m of pc){
 const prefix='pc/'+m.width+'-'+m.id;
 const pair=r=>'<div class="pics">'+pic('pc/'+r.original,'Výchozí sestavení',m.width,m.height)+pic('pc/'+r.copy,'Samostatná kopie na PC',m.width,m.height)+'</div>';
 const ok=m.initial.geometry&&m.sameChange&&(!m.after||m.after.geometry)&&!m.errors.length;
 item(m,m.width,'<p>'+(ok?'Rozměry souhlasí':'Zkontrolovat rozměry')+' · Rozdíl při otevření '+m.initial.px+ ' px'+(m.baseline?' · Dvě načtení originálu '+m.baseline.initial+' px':'')+' · <a href="'+prefix+'.json">Měření</a></p>'+pair(m.initial)+(m.after?'<details><summary>Po změně '+esc(m.change.before)+' → '+esc(m.change.value)+' · Rozdíl '+m.after.px+' px</summary>'+pair(m.after)+'</details>':''),!ok||m.initial.px>0||!!m.after?.px);
}
for(const area of read('navigace-390.json').areas){
 const names={theory:'Teoretická elektrotechnika',electricity:'Elektřina a magnetismus',machines:'Elektrické stroje',drives:'Pohony a výkonová elektronika',plasma:'Jaderná fúze a tokamaky',cviceni:'Cvičení'};
 const id='oblast-'+area.name;
 html+='<article hidden data-s="areas" data-g="index" data-review="false"><h2>'+esc(names[area.name])+'</h2><p>'+esc(area.url)+'</p><div class="pics">'+pic('360/'+id+'.jpg','360 × 800',360,800)+pic('390/'+id+'.jpg','390 × 844',390,844)+'</div></article>';
}
html+='</div></main><script>const get=id=>document.getElementById(id);function show(){const s=get("size").value,g=get("group").value,q=get("q").value.toLocaleLowerCase("cs"),pc=+s>1000;let count=0;get("grid").classList.toggle("pc",pc);get("legend").textContent=pc?"Srovnání stejného lokálního vstupu a stavu. Geometrie a rozdíl pixelů jsou vyhodnocené samostatně.":"Měření šířky neodhalí překrytí textu uvnitř obrázku. Oranžové poznámky označují místa pro další kontrolu.";for(const e of document.querySelectorAll("article")){e.hidden=e.dataset.s!==s||g&&e.dataset.g!==g||get("review").checked&&e.dataset.review!=="true"||!e.textContent.toLocaleLowerCase("cs").includes(q);if(!e.hidden)count++}get("num").textContent="Zobrazeno "+count}document.querySelector(".bar").addEventListener("input",show);show()</script></html>';
fs.writeFileSync(path.join(dir,'prehled.html'),html);
report.desktop={cases:pc.length,geometry:pc.filter(m=>m.initial.geometry&&(!m.after||m.after.geometry)&&m.sameChange&&!m.errors.length).length,actions:pc.filter(m=>m.change&&m.sameChange).length,pixels:pc.filter(m=>!m.initial.px&&!m.after?.px).length,differences:pc.filter(m=>m.initial.px||m.after?.px).map(m=>[m.width,m.id,m.initial.px,m.after?.px||0])};
report.rotation=turn.map(m=>({id:m.id,before:m.start,after:m.newValue,kept:m.newValue===m.sirka?.value&&m.newValue===m.navrat?.value,changed:m.changed,errors:m.errors,guide:m.guide,scrolled:m.scroll?m.scroll.after.some(x=>x.y>0):null}));
fs.writeFileSync(path.join(dir,'vysledky.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,rotation:turn.length}));
