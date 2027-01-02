const fs=require('node:fs'),path=require('node:path')
module.exports=function(dir,dest){
 const gallery=path.join(dest,'../tvv-200')
 const shared=f=>fs.readFileSync(path.resolve(gallery,f),'utf8')
 const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
 const scripts={}
 function add(f){
  if(f in scripts)return
  scripts[f]=''
  const source=read(f)
  const code=f.startsWith('../')?source:source.replace(/^[ \t]*\/\/[^\r\n]*/gm,'')
  scripts[f]=code.replace(/(\bfrom\s*|\bimport\s*)['"](three|\.\.?\/[^'"]+?\.js)['"]/g,(_,p,id)=>{
   const child=id==='three'?'../lipno-i/vendor/three.module.min.js':path.posix.normalize(path.posix.join(path.posix.dirname(f),id))
   add(child)
   return p+JSON.stringify('turbogenerator/'+child.replace('../lipno-i/',''))
  })
 }
 add('machine-data.js')
 const imports=Object.fromEntries(Object.entries(scripts).map(([k,v])=>['turbogenerator/'+k.replace('../lipno-i/',''),'data:text/javascript;base64,'+Buffer.from(v).toString('base64')]))
 fs.mkdirSync(dest,{recursive:true})
 fs.copyFileSync(path.join(dir,'../lipno-i/vendor/THREE-LICENSE.txt'),path.join(dest,'THREE-LICENSE.txt'))
 fs.copyFileSync(path.join(dir,'ZDROJE.html'),path.join(dest,'ZDROJE.html'))
  // Embed the gallery's released template, renderer, controls and HUD unchanged.
  // Import maps keep the procedural geometry usable directly over file://.
  const source=shared('index.html')
  const back='../../index.html'
  const page=source.replace(/<script defer src="[^"]+"><\/script>/g,'')
   .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+shared(f)+'</style>')
   .replace('<script src="../callouts.js"></script>','')
   .replace('<script src="../hud.js"></script>',()=>'<script>'+shared('../hud.js')+'</script>')
   .replace('../../index.html#group-sync',back+'#group-sync')
   .replace('</head>', '<style>@media(max-width:425px){.machine-studio [data-detail] .machine-panel{max-width:calc(100% - 155px)}}</style></head>')
   .replace('</body>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script>\n'+
    '<script type="module">import "turbogenerator/machine-data.js";\n'+shared('viewer.js')+'\n</script>\n</body>')
  fs.writeFileSync(path.join(dest,'index.html'),page)
}
