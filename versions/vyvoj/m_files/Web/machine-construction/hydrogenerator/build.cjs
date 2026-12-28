// The only dependencies of the tour are local. Inline the GLB and create a
// module map at runtime for browsers which disallow module imports via file:.
const fs=require('node:fs'),path=require('node:path')
module.exports=function build(dir,dest){
  const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
  const sources={}
  function include(file){
    if(file in sources)return
    sources[file]=''
    sources[file]=read(file).replace(/(\bfrom\s*|\bimport\s*)['"](three|\.\.?\/[^'"]+?\.js)['"]/g,(_,prefix,id)=>{
      const child=id==='three'?'assets/vendor/three.module.min.js':path.posix.normalize(path.posix.join(path.posix.dirname(file),id))
      include(child)
      return prefix+JSON.stringify('lab/'+child)
    })
  }
  include('src/main.js')
  const run=String.raw`
const imports={}
for(const [file,code] of Object.entries(sources)){
  imports['lab/'+file]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
}
const map=document.createElement('script')
map.type='importmap'
map.textContent=JSON.stringify({imports})
document.head.append(map)
import('lab/src/main.js').then(app=>app.boot(Uint8Array.from(atob(runner),c=>c.charCodeAt(0)).buffer))
.catch(error=>{console.error(error);window.retryModel()})
.finally(()=>Object.values(imports).forEach(url=>URL.revokeObjectURL(url)))
`
  fs.mkdirSync(dest,{recursive:true})
  const bin=fs.readFileSync(path.join(dir,'assets/models/francis.glb')).toString('base64')
  fs.writeFileSync(path.join(dest,'model.js'),'(()=>{const runner="'+bin+'",sources='+JSON.stringify(sources)+';\n'+run+'})();')
  const graphics=['graphics-tokens.js','graphics-standard.js'].map(name=>'<script>'+read('../../'+name)+'</script>').join('\n')
  for(const name of ['index.html','ZDROJE.html'])fs.writeFileSync(path.join(dest,name),read(name).replace('<!--lab-graphics-->',()=>graphics))
  fs.copyFileSync(path.join(dir,'assets/vendor/THREE-LICENSE.txt'),path.join(dest,'THREE-LICENSE.txt'))
}

