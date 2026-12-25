'use strict'
// Graphics regression guard. This tool deliberately has no 'accept all' mode.
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const root=path.join(__dirname,'..'),prefix='versions/vyvoj/m_files/'
const registry=path.join(root,'config/graphics-exceptions.json')
const reasons={
 type:'Převzatá typografie starší samostatné lekce, lokální měřítko nebo matematická sazba. Nové hodnoty vyžadují kontrolu.',
 chart:'Dosavadní sazba stupnice nebo legendy odpovídá rozměrům konkrétního panelu.',
 drawing:'Původní renderer používá vlastní jednotky kresby, textury nebo technické šířky čar.',
 geometry:'Převzatá vazba na konkrétní výkres mimo společnou vrstvu. Při změně kresby nahradit rolí.',
 token:'Převzaté parametry dílčího rendereru se samostatným souřadnicovým systémem.',
 canvas:'Existující správa bufferu plátna či WebGL má vlastní omezení rozlišení.'
}
const patterns=[
 ['geometry',/\[\s*(?:x|y|x1|x2|y1|y2|cx|cy|viewBox|transform)\s*[*^$~|]?=(?!>)\s*['"]?[^{}\]\n]{1,90}\]/gi],
 ['chart',/(?:axis|legend|tick|grid|curve|scale|trace)[\w.#-]{0,30}[^{};\n]{0,112}\{[^{}]{0,340}?(?:font(?:-size|-family|-weight)?|stroke-width|line-height)\s*:\s*(?!\s*(?:var|calc)\()[^;}\n]{1,88}/gi],
 ['type',/(?:\bfont(?:-family|-size|-weight)?\s*:\s*(?!\s*(?:var|calc|clamp)\()(?:"[^"\n]{1,80}"|[^;{}\n]{1,90})|\bfont-(?:size|family|weight)\s*=\s*["'][^"'<>]{1,85}["']|\b(?:fontSize|fontFamily|fontWeight|font)\s*[:=]\s*['"\x60][^'"\x60\n]{1,85}['"\x60])/gi],
 ['drawing',/\.(?:lineWidth|font|lineCap|lineJoin)\s*=\s*[^;\n]{1,96}|(?:\.setAttribute\(\s*['"](?:font-size|font-weight|font-family|stroke-width)['"]\s*,\s*[^)\n]{1,72}\)|\bstroke-width\s*[:=]\s*['"]?\d+(?:\.\d+)?)/g],
 ['token',/\b(?:tickSize|axisSize|legendSize|fontSize|curveWidth|gridWidth|axisWidth|headSize|arrowSize|markerSize|fontFamily|fontWeight|tick|curve|axis|grid|legend|zero|maxDpr|tickFont|axisFont|legendFont|plotScale|arrowHead|headWidth|uiFont|font)\s*[:=]\s*(?:\d+(?:\.\d+)?|\.\d+)|\bMath\.(?:min|max)\(\s*(?:\.80?|1\.22)\s*,[^;\n]{0,85}1920/gi],
 ['canvas',/\b(?:window\.)?devicePixelRatio\b|\.getContext\(\s*['"](?:2d|webgl2?)['"][^)\n]{0,68}\)|\.(?:fillText|strokeText)\s*\([^)\n]{1,90}\)/g]
]
const hash=str=>crypto.createHash('sha256').update(str).digest('hex').slice(0,20)
function scan(file,text){
 const out=[]
 // Ignore data URLs and bundled KaTeX, never ship source excerpts in the exception ledger.
 text=text.replace(/data:[\w.+/-]+;base64,[A-Za-z0-9+/=]+/g,'data:')
 for(const [kind,re] of patterns){
  re.lastIndex=0
  for(const match of text.matchAll(re)){
   if(/HiFyziko(?:Tokens|Graphics)|var\(--hf-/.test(match[0]))continue
   const value=match[0].replace(/\s+/g,' ').trim()
   const key=kind+'-'+hash(value)
   out.push({file,kind,key,index:match.index,value})
  }
 }
 return out
}
function files(){
 const config=require('../config/project-files.json').sourceFiles
 const selected=new Set(config.filter(f=>f.startsWith(prefix)||/^tools\/(?:telefon\/|physics-visual\.css$)/.test(f)))
 // Include newly created, as yet unregistered modules. Raw datasets and external libraries are outside this policy.
 const walk=(rel)=>{for(const entry of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){
  if(entry.isSymbolicLink()||/^(?:vendor|node_modules|\.git|reference|tmp|machines-fem|machines|backup|cache|nahled-usporna-vyuka|math-preview)$/i.test(entry.name))continue
  if(rel===prefix&&/_(?:v\d+|v\d+_offline)\.html$/i.test(entry.name)&&!selected.has(rel+entry.name))continue
  if(entry.isDirectory())walk(rel+entry.name+'/')
  else if(/\.(?:html?|js|mjs|css)$/.test(entry.name))selected.add(rel+entry.name)
 }}
 walk(prefix)
 return [...selected].sort().filter(f=>/\.(?:html?|js|mjs|css)$/.test(f)&&!/(?:\/vendor\/|\/machines\/|\/reference\/|\/machines-fem\/|\.min\.js$|\/(?:three|katex|mathjax)(?:\.|\/)|\/(?:[^/]+-field-basis|machine-data|interaktivni-elektricke-stroje|graphics-tokens)\.(?:js|html)$|\/(?:test|check|verify)-)/i.test(f))
}
function audit(){
 let map={},counts={},items=0
 for(const file of files()){
  let data=fs.readFileSync(path.join(root,file),'utf8')
  let entries=scan(file,data)
  if(!entries.length)continue
  let group=map[file]={}
  for(const {key,kind} of entries){
   group[key]=(group[key]||0)+1
   counts[kind]=(counts[kind]||0)+1;items++
  }
 }
 return {map,counts,items}
}
function check(){
 const baseline=JSON.parse(fs.readFileSync(registry,'utf8'))
 const {map,counts,items}=audit()
 const issues=[]
 for(const [file,row] of Object.entries(map))for(const [key,n] of Object.entries(row)){
  const kind=key.split('-')[0],allowed=baseline.files[file]?.[key]||0
  if(n<=allowed&&baseline.reasons[kind])continue
  const data=fs.readFileSync(path.join(root,file),'utf8')
  for(const hit of scan(file,data).filter(x=>x.key===key).slice(allowed)){
   issues.push(file+':'+data.slice(0,hit.index).split('\n').length+' '+key+' '+hit.value.slice(0,90))
  }
 }
 console.log('Graphics',JSON.stringify({files:Object.keys(map).length,items,counts,new:issues.length}))
 if(issues.length)throw Error('Nové místní definice grafiky. Použijte společnou roli nebo doložte a zaevidujte konkrétní výjimku.\n'+issues.slice(0,25).join('\n'))
}
module.exports={audit,check,scan,reasons}
if(require.main===module)check()
