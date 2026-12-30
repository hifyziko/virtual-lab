const fs=require('node:fs'),path=require('node:path')
const read=fs.readFileSync,write=fs.writeFileSync
module.exports=function build(src,out){
 const scripts={},files={}
 function compile(file){
  if(file in scripts)return
  scripts[file]=''
  const code=read(path.join(src,file),'utf8')
  scripts[file]=code.replace(/(\bfrom\s*|\bimport\s*)['"](three|\.\.?\/[^'"]+?\.js)['"]/g,(s,prefix,name)=>{
   const dest=name==='three'?'assets/vendor/three.module.min.js':path.posix.normalize(path.posix.join(path.posix.dirname(file),name))
   compile(dest)
   return prefix+JSON.stringify('project/'+dest)
  })
 }
 compile('night/viewer.js')
 for(const t of fs.readdirSync(path.join(src,'assets/textures')))files['textures/'+t]='data:image/jpeg;base64,'+read(path.join(src,'assets/textures',t)).toString('base64')
 const html=read(path.join(src,'template.html'),'utf8').replace('/*CODE*/',()=>'window.localFiles='+JSON.stringify(files)+';const scripts='+JSON.stringify(scripts).replaceAll('<','\\u003c')+';')
 fs.mkdirSync(out,{recursive:true})
 write(path.join(out,'index.html'),html)
 fs.copyFileSync(path.join(src,'assets/vendor/THREE-LICENSE.txt'),path.join(out,'THREE-LICENSE.txt'))
}
