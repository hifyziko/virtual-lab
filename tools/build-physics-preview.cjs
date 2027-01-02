/* Build a preview, or apply the approved design with --activate. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const visual=process.argv.includes('--visual');
const activate=process.argv.includes('--activate');
const root=path.resolve(__dirname,'..'),version=activate?'aktualni':visual?'1.8.0-fyzika-vizual':'1.8.0-fyzika-preview';
const release=require('./project/release-output.cjs');
const source=release.current(),dest=activate?release.current():path.join(root,'versions',version);
if(fs.existsSync(dest)&&!activate&&!process.argv.includes('--update-preview'))throw Error('Preview already exists; pass --update-preview to update this experimental preview only.');
let html=fs.readFileSync(path.join(source,'web/index.html'),'utf8');
html=html.replace(/<style id="physics-(?:preview|visual)-style">[\s\S]*?<\/style>/g,'').replace(/<script id="(?:physics-(?:preview|visual)|iter-card)">[\s\S]*?<\/script>/g,'');
let js=fs.readFileSync(path.join(__dirname,'physics-preview.js'),'utf8');
if(activate)js=js.replace(/footer\.innerHTML = '[^']*';/,"footer.innerHTML = 'Virtuální laboratoř fyziky · Interaktivní výuka v češtině · Dostupná také offline<br>Číselné modely jsou výukové idealizace.';");
new vm.Script(js);
const css=fs.readFileSync(path.join(__dirname,'physics-preview.css'),'utf8');
html=html.replaceAll('Virtuální laboratoř elektrických strojů','Virtuální laboratoř fyziky');
html=html.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Interaktivní principy a technické aplikace. Elektřina a magnetismus, elektrické stroje, elektrická měření, pohony a výkonová elektronika, plazma a fúze.">');
html=html.replace('</head>',()=>'<style id="physics-preview-style">'+css+'</style></head>');
html=html.replace('</body>',()=>'<script id="physics-preview">'+js+'</script></body>');
if(activate){
 // Small inline guide is available offline without downloading lesson data.
 html=html.replace(/<style id="module-guide-style">[\s\S]*?<\/style>/g,'').replace(/<script id="module-guide(?:-data)?">[\s\S]*?<\/script>/g,'');
 html=html.replace('</head>',()=>'<style id="module-guide-style">'+fs.readFileSync(path.join(__dirname,'module-guide.css'),'utf8')+'</style></head>');
 for(const [id,file] of [['module-guide-data','module-guide-data.js'],['module-guide','module-guide.js']]){
  const code=fs.readFileSync(path.join(__dirname,file),'utf8');new vm.Script(code);
  html=html.replace('</body>',()=>'<script id="'+id+'">'+code+'</script></body>');
 }
}
if(visual){
 const exercises=require('./build-exercises.cjs');
 let visualJS=fs.readFileSync(path.join(__dirname,'physics-visual.js'),'utf8')
   .replace('"__EXERCISE_CARD__"',()=>JSON.stringify(exercises.card()))
   .replace('/*EXERCISE_LINKS*/[]',()=>JSON.stringify(exercises.links()));
 let iterJS=fs.readFileSync(path.join(__dirname,'iter-card.js'),'utf8');
 // Embed compact ITER sections and one flux surface. The hub does not load the lesson data.
 const cadContext={window:{}};
 const equilibrium=path.join(root,'versions/vyvoj/m_files/fusion/equilibrium');
 for(const file of ['cad-parameters.js','data.js'])vm.runInNewContext(fs.readFileSync(path.join(equilibrium,file),'utf8'),cadContext);
 const {templates,parts}=cadContext.window.TokamakCADData;
 const {grid,reference}=cadContext.window.TokamakData;
 const model=require(path.join(equilibrium,'model.js'));
 const surface=model.core(reference,grid,.94);
 if(!surface.length)throw Error('Missing the ITER plasma section for the hub');
 const rounded=point=>point.map(value=>Number(value.toFixed(2)));
 const contours=({outer,inner})=>[outer.map(rounded),inner.map(rounded)];
 const pf=parts.filter(part=>part.part==='pf').map(({box})=>rounded(box));
 const [,r1,z0,z1]=templates.csSection.bounds;
 const plasma={axis:rounded(reference.axis.slice(0,2)),profile:model.resample(surface,97).slice(0,-1).map(rounded)};
 const cardGeometry={tf:contours(templates.tf),pf,solenoid:[r1,z0,z1],plasma};
 iterJS=iterJS.replace('const cardGeometry = null;',()=> 'const cardGeometry = '+JSON.stringify(cardGeometry)+';');
 if(activate)visualJS=visualJS.replace("root.querySelector('.homefooter').prepend(comparison);",'');
 new vm.Script(visualJS);new vm.Script(iterJS);
 html=html.replace('</head>',()=>'<style id="physics-visual-style">'+fs.readFileSync(path.join(__dirname,'physics-visual.css'),'utf8')+'</style></head>');
 html=html.replace('</body>',()=>'<script id="physics-visual">'+visualJS+'</script><script id="iter-card">'+iterJS+'</script></body>');
}
fs.mkdirSync(dest,{recursive:true});
if(!activate)fs.cpSync(path.join(source,'web'),path.join(dest,'web'),{recursive:true});
if(visual)fs.writeFileSync(path.join(dest,'web/cviceni.html'),require('./build-exercises.cjs').page());
if(visual){
 const dir=path.join(root,'versions/vyvoj/m_files/Web/machine-construction');
 fs.mkdirSync(path.join(dest,'web/konstrukce'),{recursive:true});
 const catalog=path.join(dest,'web/konstrukce');
 fs.copyFileSync(path.join(dir,'catalog.html'),path.join(catalog,'index.html'));
 fs.copyFileSync(path.join(dir,'galerie.css'),path.join(catalog,'galerie.css'));
 fs.mkdirSync(path.join(catalog,'obrazy'),{recursive:true});
 for(const image of [
  'ml4550.webp', 'skoda-109e.webp', 'lipno-i.webp',
  'hydrogenerator.webp',
  'ag10.webp',
  'stavba-statoru.webp', 'turbogenerator.jpg',
  'tvv-200.webp',
  'prius-iv.webp',
  'dynamometr.webp', 'dynamo.webp', 'dc-megawatt.webp', 'transformator.webp', 'am1.webp', 'am2.webp', 'am3.webp', 'asynchronni.webp', 'bldc-1404.webp', 'bldc-ciag.webp', 'hero.webp', 'ipmsm-prius.webp', 'my1016.webp', 'spmsm.webp', 'vinuty-rotor.webp', 'vynikle-poly.webp'
 ])fs.copyFileSync(path.join(dir,'obrazy',image),path.join(catalog,'obrazy',image));
 for(const asset of ['hud.js','hud.css','callouts.js'])fs.copyFileSync(path.join(dir,asset),path.join(catalog,asset));

 // Independent hydraulic unit with an offline Three.js viewer.
 require(path.join(dir,'skoda-109e/build.cjs'))(path.join(dir,'skoda-109e'),path.join(catalog,'skoda-109e'));
 require(path.join(dir,'lipno-i/build.cjs'))(path.join(dir,'lipno-i'),path.join(catalog,'lipno-i'));
 require(path.join(dir,'hydrogenerator/build.cjs'))(path.join(dir,'hydrogenerator'),path.join(catalog,'hydrogenerator'));
 const links=fs.readFileSync(path.join(__dirname,'machine-construction-links.js'),'utf8');
 new vm.Script(links);
 html=html.replace('</body>',()=>'<script id="machine-construction-links">'+links+'</script></body>');
 // The transformer uses a progressive section instead of the rotating machine viewer.
 const tr=path.join(catalog,'transformator');
 fs.mkdirSync(tr,{recursive:true});
 const section=fs.readFileSync(path.join(dir,'part-section.js'),'utf8')+'\n';
 fs.copyFileSync(path.join(dir,'transformator/model.js'),path.join(tr,'model.js'));
 fs.writeFileSync(path.join(tr,'viewer.js'),section+fs.readFileSync(path.join(dir,'transformator/viewer.js'),'utf8'));
 const transformerPage=fs.readFileSync(path.join(dir,'transformator/index.html'),'utf8')
  .replace('<script src="../part-section.js"></script>','')
  .replace('../../../fusion/particles/vendor/three.js','../../shared/particles/vendor/three.js')
  .replace('<link rel="stylesheet" href="../viewer.css">',()=>'<style>'+fs.readFileSync(path.join(dir,'viewer.css'),'utf8')+'</style>');
 fs.writeFileSync(path.join(tr,'index.html'),transformerPage);
 // Standalone Roebel bar retains its existing public URL.
 const barDir=path.join(catalog,'hladky-rotor');
 fs.mkdirSync(barDir,{recursive:true});
 fs.writeFileSync(path.join(barDir,'roebel.html'),fs.readFileSync(path.join(dir,'hladky-rotor/roebel.html'),'utf8')
  .replace('../../../fusion/particles/vendor/three.js','../../shared/particles/vendor/three.js'));
 fs.copyFileSync(path.join(dir,'hladky-rotor/roebel.js'),path.join(barDir,'roebel.js'));
 const machineModels=[
  {"slug":"dynamometr","folder":"dynamometr/","group":"dc"},
  {"slug":"dynamo","folder":"dynamo/","group":"dc"},
  {"slug":"dc-megawatt","folder":"dc-megawatt/","group":"dc"},
  {"slug":"hluboka-tyc","folder":"hluboka-tyc/","group":"induction"},
  {"slug":"asynchronni","folder":"","group":"induction"},
  {"slug":"vinuty-rotor","folder":"vinuty-rotor/","group":"induction"},
  {"slug":"vynikle-poly","folder":"vynikle-poly/","group":"sync"},
  {"slug":"ag10","folder":"ag10/","group":"sync"},
  {"slug":"stavba-statoru","folder":"stavba-statoru/","group":"sync"},
  {"slug":"tvv-200","folder":"tvv-200/","group":"sync"},
  {"slug":"ipmsm-prius","folder":"ipmsm-prius/","group":"sync","licenses":["Apache-2.0.txt"]},
  {"slug":"prius-iv","folder":"prius-iv/","group":"sync"},
  {"slug":"spmsm","folder":"spmsm/","group":"sync","licenses":["LICENSE"]},
  {"slug":"bldc-1404","folder":"bldc-1404/","group":"dc"},
  {"slug":"bldc-ciag","folder":"bldc-ciag/","group":"dc","licenses":["CERN-OHL-W-2.0.txt"]},
  {"slug":"my1016","folder":"my1016/","group":"dc","licenses":["GPL-3.0.txt","MIT.txt"]}
 ];
 for(const {slug,folder,group,licenses=[]} of machineModels){
  const lab=require('./build-lab-machines.cjs')(dir,slug);
  const place=path.join(dest,'web/konstrukce',slug);
  fs.mkdirSync(place,{recursive:true});
  for(const name of ['index.html','viewer.css','viewer.js','machine-data.js','ZDROJE.html',...licenses]){
   let data=lab&&name==='machine-data.js'?lab:fs.readFileSync(path.join(dir,['index.html','viewer.css','viewer.js'].includes(name)?'':folder,name));
   if(name==='viewer.js'&&slug==='dc-megawatt')data=Buffer.from(section+data.toString('utf8'));
   if(['ag10','stavba-statoru'].includes(slug)&&name==='machine-data.js')data=Buffer.from(section+data.toString('utf8'));
   if(['ag10','tvv-200','stavba-statoru'].includes(slug)&&name==='viewer.css')data=Buffer.concat([data,fs.readFileSync(path.join(dir,folder,'controls.css'))]);
   if(name==='index.html')data=Buffer.from(data.toString('utf8').replace('<script defer src="part-section.js"></script>',''));
   if(name==='index.html')data=Buffer.from(data.toString('utf8')
    .replace('</head>',slug==='dc-megawatt'?'<style>@media(min-width:721px) and (max-height:430px){.machine-studio .machine-workspace{min-height:0;padding:4px;gap:4px}.machine-studio .machine-header,.machine-studio .machine-controls{padding:3px 5px}.machine-guide{display:none}}</style></head>':'</head>')
    .replace('../../fusion/particles/vendor/three.js','../../shared/particles/vendor/three.js')
    .replace('href="../../index.html"','href="../../index.html#group-'+group+'"')
    .replace('</aside>','<p class="mc-source"><a href="ZDROJE.html">Zdroje a licence / Sources and license</a></p></aside>'));
   fs.writeFileSync(path.join(place,name),data);
  }
 }
 require(path.join(dir,'turbogenerator/build.cjs'))(path.join(dir,'turbogenerator'),path.join(catalog,'turbogenerator'));
}
fs.writeFileSync(path.join(dest,'web/index.html'),html);
fs.mkdirSync(path.join(dest,'preview-source'),{recursive:true});
for(const name of ['physics-preview.js','physics-preview.css','build-physics-preview.cjs',...(visual?['physics-visual.js','physics-visual.css','iter-card.js']:[])])fs.copyFileSync(path.join(__dirname,name),path.join(dest,'preview-source',name));
const files=[];
function scan(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())scan(f);else{const data=fs.readFileSync(f);files.push({path:path.relative(path.join(dest,'web'),f).replaceAll('\\','/'),bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});}}}
scan(path.join(dest,'web'));
fs.writeFileSync(path.join(dest,'manifest.json'),JSON.stringify({version:activate?'1.0':version,channel:version,date:'2026-11-12',entry:'web/index.html',bytes:files.reduce((n,f)=>n+f.bytes,0),files},null,2));
if(!activate)fs.copyFileSync(path.join(source,'COPYRIGHT.md'),path.join(dest,'COPYRIGHT.md'));
fs.writeFileSync(path.join(dest,'CTETE.txt'),'Zkušební členění Virtuální laboratoře fyziky. Otevřete web/index.html. Aktuální aplikace zůstává beze změny. Pro přenos použijte celou složku web. Zdroj úprav: tools/physics-preview.*; vytvoření: node tools/build-physics-preview.cjs (z aktuální dodávky, bez přepsání existujícího náhledu).');
console.log(JSON.stringify({version,files:files.length,entry:path.join(dest,'web/index.html')}));
if(activate){
 fs.writeFileSync(path.join(dest,'CTETE.txt'),'Virtuální laboratoř fyziky — verze 1.0. Otevřete web/index.html. Sestavení z kořene projektu: node tools/build-release.cjs. Schválený vizuální rozcestník se přidává automaticky.');
}
