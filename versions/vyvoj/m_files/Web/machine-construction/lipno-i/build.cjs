const fs=require('node:fs'),path=require('node:path')
module.exports=function build(dir,dest){
 const read=name=>fs.readFileSync(path.join(dir,name),'utf8')
 const scripts={}
 function include(file){
  if(file in scripts)return
  scripts[file]=''
  scripts[file]=read(file).replace(/(\bfrom\s*|\bimport\s*)['"](three|\.\.?\/[^'"]+?\.js)['"]/g,(_,p,id)=>{
   const child=id==='three'?'vendor/three.module.min.js':path.posix.normalize(path.posix.join(path.posix.dirname(file),id))
   include(child)
   return p+JSON.stringify('lipno/'+child)
  })
 }
 include('viewer.js')
 const start='<script>const scripts='+JSON.stringify(scripts).replaceAll('<','\\u003c')+`;
 const imports={}
 for(const [key,src] of Object.entries(scripts))imports['lipno/'+key]=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
 const map=document.createElement('script')
 map.type='importmap';map.textContent=JSON.stringify({imports});document.head.appendChild(map)
 </script><script type="module">import 'lipno/viewer.js'</script>`
 const graphics=['graphics-tokens.js','graphics-standard.js'].map(name=>'<script>'+read('../../'+name)+'</script>').join('\n')
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(path.join(dest,'index.html'),read('index.html').replace('<!--lab-graphics-->',()=>graphics).replace('<!-- JS -->',()=>start))
 fs.copyFileSync(path.join(dir,'lab.js'),path.join(dest,'lab.js'))
 fs.copyFileSync(path.join(dir,'vendor/THREE-LICENSE.txt'),path.join(dest,'THREE-LICENSE.txt'))
}
