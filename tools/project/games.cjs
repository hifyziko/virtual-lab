'use strict'
// Offline builds can use the sibling checkout. No games are published from the lab.
const {fs,path,root,json,sha,writeJSON}=require('./common.cjs')
module.exports=function includeLocalGames(dest){
 const source=path.resolve(root,'../escape-games')
 if(process.env.CI||!fs.existsSync(path.join(source,'index.html')))return
 const files=['index.html','Dabing/Spustit.html','Dabing/Pod-hladinou.html',
  'Dabing/documentation/hra/unikovka/strojovna-tg2.jpg','Dabing/documentation/stola.jpg','Dabing/msg-ponorka.mp3',
  'Dabing/msg-smena.mp3','U995/hra/docs/rozcestnik.jpg','U995/model/THREE-LICENSE.txt','U995/model/U995.html']
 const file=path.join(dest,'manifest.json'), manifest=json(file)
 for(const name of files){
  const rel='hry/'+name, out=path.join(dest,'web',rel)
  let data=fs.readFileSync(path.join(source,name))
  if(name==='index.html'){
   const html=data.toString().replace('href="https://hifyziko.github.io/virtual-lab/"','href="../index.html"')
   if(!html.includes('href="../index.html"'))throw Error('Chybí místní návrat do laboratoře')
   data=Buffer.from(html)
  }
  fs.mkdirSync(path.dirname(out),{recursive:true})
  fs.writeFileSync(out,data,{flag:'wx'})
  manifest.files.push({path:rel,bytes:data.length,sha256:sha(data)})
  manifest.bytes+=data.length
 }
 writeJSON(file,manifest)
}
