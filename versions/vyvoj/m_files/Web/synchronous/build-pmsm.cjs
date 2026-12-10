const fs=require('fs'),path=require('path'),dir=__dirname;
const reference=fs.readFileSync(path.join(dir,'../../HiFyziko_TR04_pricna_vetev_v8.html'),'utf8');
const css=reference.match(/<style id="katex-typesetting">([\s\S]*?)<\/style>/)[1];
const lib=[...reference.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].trim().startsWith('!function')&&m[1].includes('ParseError'))[1];
for(const mode of ['phasor','drive']){
 if(mode==='phasor'){
  const lesson=fs.readFileSync(path.join(dir,'pmsm-angle-template.html'),'utf8')
   .replace('<!--KATEX-->',()=>'<style>'+css+'</style><script>'+lib+'</script>')
   .replace('/*MATH*/',()=>fs.readFileSync(path.join(dir,'math-typesetting.js'),'utf8'))
   .replace('/*MODEL*/',()=>fs.readFileSync(path.join(dir,'pmsm-model.js'),'utf8'))
   .replace('/*UNDERLIGHT*/',()=>fs.readFileSync(path.join(dir,'../chart-underlight.js'),'utf8'));
  fs.writeFileSync(path.join(dir,'pmsm-phasor.html'),lesson);
  continue;
 }
 let html=fs.readFileSync(path.join(dir,'pmsm-template.html'),'utf8').replace('/*MODE*/',mode).replace('/*TITLE*/',mode==='phasor'?'PMSM: proud, tok a moment':'PMSM: limity měniče a rozjezd').replace('/*TRANSFER*/',mode==='phasor'?'Ověřit bod v měniči →':'← Bod ve fázorovém diagramu').replace('<!--KATEX-->',()=>'<style>'+css+'</style><script>'+lib+'</script>');
 const layers='<div class="layerbar" id="layers"></div>',load='<select id="loadKind" aria-label="Typ zátěže"><option value="constant">Konstantní zátěž</option><option value="fan">Ventilátorová zátěž</option></select>';
 html=html.replace('/*MTPA_ACTION*/',mode==='phasor'?'<button type="button" class="primary" id="optimum">Použít MTPA</button>':'').replace('/*LAYERS_INLINE*/',mode==='phasor'?layers:'').replace('/*LAYERS_DIALOG*/',mode==='drive'?layers:'').replace('/*RESET_INLINE*/',mode==='phasor'?'<button id="reset">Obnovit</button>':'').replace('/*RESET_SETTINGS*/',mode==='drive'?'<button id="reset">Obnovit výchozí nastavení</button>':'').replace('/*LOAD_KIND_INLINE*/',mode==='phasor'?load:'').replace('/*LOAD_KIND_SETTINGS*/',mode==='drive'?'<label class="load-kind-setting">Typ zátěže '+load+'</label>':'');
 for(const [tag,file]of [['STYLE','pmsm.css'],['PRINCIPLE','princip-model.js'],['GEOMETRY','ipm-geometry.js'],['ART','machine-art.js'],['MATH','math-typesetting.js'],['MODEL','pmsm-model.js'],['UNDERLIGHT','../chart-underlight.js'],['UI','pmsm.js']])html=html.replace('/*'+tag+'*/',()=>fs.readFileSync(path.join(dir,file),'utf8'));
 fs.writeFileSync(path.join(dir,'pmsm-'+mode+'.html'),html);
}
console.log('Built PMSM phasor and drive lessons');
