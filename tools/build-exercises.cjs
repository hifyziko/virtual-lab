'use strict';
// Cvičení mají vlastní adresu pro file:// i Pages. Do rozcestníku patří jen kresba.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=path.resolve(__dirname,'../versions/vyvoj/m_files');
const folder=path.join(source,'cviceni');
// I lokálně musí jít všechna cvičení sestavit jen z veřejných zdrojů.
const sources=new Set(require('../config/project-files.json').sourceFiles);
function asset(file){
  const rel=path.relative(path.resolve(__dirname,'..'),file).split(path.sep).join('/');
  if(!sources.has(rel))throw Error('Zdroj cvičení chybí ve veřejném výběru: '+rel);
  return fs.readFileSync(file);
}
const read=file=>asset(file).toString('utf8').replace(/^\uFEFF/,'');
const shared=file=>read(path.join(source,file));
const local=file=>read(path.join(folder,file));
const topics=['jizda','fft','sit','vodice','fazory','krok','posuv','motory'];

function card(){
  return '<div class="wow-card-art">'+local('ilustrace.svg').trim()+'</div>'+
    '<span class="eyebrow">Rozpracováno</span><h2>Cvičení</h2>'+
    '<p>Zastavte u nástupiště, odrušte signál nebo přifázujte generátor. Každý pokus má několik zadání i postup řešení.</p>'+
    '<strong>Vybrat cvičení <span aria-hidden="true">↗</span></strong>';
}

function definitions(){
  // Činitel kroku je lokální funkce uvnitř registrace původní lekce.
  const pitch=shared('Web/pitch-module.js').match(/kp=(\(n,b\)=>\{[^}]+\});/);
  if(!pitch)throw Error('Chybí výpočet činitele kroku v Web/pitch-module.js.');
  return [
    "'use strict';const suite=[];function lesson(spec){suite.push(spec)}",
    shared('teorie/mathematics-model.js'),shared('teorie/fazor-model.js'),
    shared('Web/synchronous/synchronizing-model.js'),shared('force-core/core.js'),
    shared('Web/induction/torque-model.js'),
    'const pi=Math.PI,pitchValue='+pitch[1]+';',
    local('platno.js'),...topics.map(id=>local(id+'.js'))
  ].join('\n;\n');
}

// Rozcestník i galerie odvozují vzájemné odkazy z téže registrace.
function links(lessons=definitions()){
  const items=vm.runInNewContext(lessons+'\n;suite.flatMap(({id,source,title,alternate})=>alternate?[{id,source,title},{id:alternate.id,source:alternate.source,title}]:[{id,source,title}])',{},{timeout:2000});
  if(items.filter(s=>topics.includes(s.id)).map(s=>s.id).join()!==topics.join()||new Set(items.map(s=>s.id)).size!==items.length)throw Error('Neúplná nebo duplicitní registrace cvičení.');
  return items;
}

function page(){
  const lessons=definitions();
  const pictures={};
  links(lessons);
  for(const id of topics){
    const data=asset(path.join(folder,'karta-'+id+'.png'));
    if(data.readUInt32BE(0)!==0x89504e47)throw Error('Chybný náhled cvičení '+id);
    pictures[id]='data:image/png;base64,'+data.toString('base64');
  }
  const code=[shared('Web/chart-underlight.js'),shared('Web/powerlab-math.js'),shared('Web/range-stops.js'),local('sazba.js'),
    shared('Web/synchronous/princip-model.js'),shared('Web/synchronous/machine-art.js'),
    local('sit-stroj.js'),lessons,
    'const pictures='+JSON.stringify(pictures)+';',local('ovladani.js')].join('\n;\n');
  new vm.Script(code,{filename:'cviceni.html'});
  return local('obal.html')
    .replace('/*COMMON*/',()=>shared('Web/module-ui.css'))
    .replace('<!--EXERCISES-->',()=>'<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>');
}
module.exports={card,page,definitions,links};
