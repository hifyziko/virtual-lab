const byId=id=>document.getElementById(id)
const full=byId('full')
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Zmenšit':'Celá obrazovka')
function math(el,tex){katex.render(tex,el,{throwOnError:false,output:'htmlAndMathml'})}
for(const el of document.querySelectorAll('[data-math]'))math(el,el.dataset.math)
const units={'m':'m','MVA':'MVA','min⁻¹':'min^{-1}','%':'\\%'}
for(const id of ['sliceVal','openingVal','explVal','rpmVal','rating']){
 const el=byId(id)
 const observer=new MutationObserver(()=>{
  const text=el.textContent,m=text.match(/(-?\d+(?:,\d+)?)\s*(m\b|MVA|min⁻¹|%)/)
  if(!m)return
  observer.disconnect()
  const span=document.createElement('span')
  math(span,m[1].replace(',','{,}')+'\\,\\mathrm{'+units[m[2]]+'}')
  el.replaceChildren(text.slice(0,m.index),span,text.slice(m.index+m[0].length))
  observer.observe(el,{childList:true})
 })
 observer.observe(el,{childList:true})
}
window.addEventListener('error',()=>{
 const box=byId('load')
 box.hidden=false
 box.innerHTML='Model nelze načíst. <button type="button">Zkusit znovu</button>'
 box.querySelector('button').onclick=()=>location.reload()
})
