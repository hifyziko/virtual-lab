'use strict'
// Regression: replacing the diagram or gauge must not change its apparent type size.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url')
const {root,path}=require('./common.cjs')
const inputIds={am06:'voltage',tr09:'acRange',sm13:'excitation',dc22:'ua',dc23:'ib'}

async function probe(page,id){
 await page.goto(pathToFileURL(path.join(root,'versions/aktualni/web/index.html')).href+'#'+id+'-mereni')
 const frame=page.frameLocator('iframe').first()
 await frame.locator('#lab').waitFor()
 if(id==='tr09')await frame.locator('[data-mode=open]').click()
 const field=frame.locator('#'+inputIds[id])
 await field.waitFor()
 const result=await field.evaluate(async input=>{
  await document.fonts.ready
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  await next()
  await next()
  const panel=document.querySelector('#protocol')
  const live=['voltage','acRange'].includes(input.id)
  if(live){
   document.querySelector('#wireAll').click()
   document.querySelector(input.id==='voltage'?'#power':'#checkWire').click()
   await next()
   if(input.disabled)throw Error('Zdroj se nezapnul')
  }
  const labels=['#stationOverview text,#acMeters text,#diagram text']
  if(panel.querySelector('#acFaces'))labels.push('#acFaces svg text')
  if(input.id==='voltage')labels.push('#acFaces [data-scale-unit] .katex')
  const samples=labels.map(()=>[])
  const metrics=labels.map(()=>new Set())
  function measure(){
   const scale=frameElement.getBoundingClientRect().width/frameElement.offsetWidth
   labels.forEach((selector,i)=>{
    const text=panel.querySelector(selector)
    const style=getComputedStyle(text)
    const m=(text.closest('svg')||text).getScreenCTM()
    samples[i].push(scale*Math.hypot(m.c,m.d)*parseFloat(style.fontSize))
    metrics[i].add([style.fontFamily,style.fontWeight,Math.round(scale*text.getBoundingClientRect().height*10)].join('/'))
   })
  }
  measure()
  if(!live)document.querySelector('#wireAll')?.click()
  for(let n=0;n<20;n++){
   input.value=+input.min+(input.max-input.min)*n/19
   input.dispatchEvent(new Event('input',{bubbles:true}))
   measure()
   await next()
   measure()
   if(live&&n%5===0){
    await new Promise(resolve=>setTimeout(resolve,150))
    measure()
   }
  }
  for(const [i,set] of metrics.entries())if(set.size>1)throw Error(labels[i]+' mění písmo: '+[...set].join(' → '))
  const extra=panel.querySelector('#extra'),controls=panel.querySelector('#controls')
  return {sizes:samples.map(a=>[Math.min(...a),Math.max(...a)]),
    overlap:!!(extra&&controls&&extra.getBoundingClientRect().bottom>controls.getBoundingClientRect().top+1),
    overflow:panel.scrollWidth-panel.clientWidth}
 })
 const label=page.viewportSize().width+' '+id+' '+JSON.stringify(result)
 assert(!result.overlap&&result.overflow<=1,label)
 for(const [low,high] of result.sizes)assert(low>0 && high-low<.25,label)
 console.log('PASS',label)
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  for(const [width,height] of [[1366,620],[1920,1080]]){
   const page=await browser.newPage({viewport:{width,height}})
   await page.route(/^https?:/,route=>route.abort())
   for(const id of Object.keys(inputIds))await probe(page,id)
   await page.close()
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
