import * as T from 'three'

// Each stop names what remains after peeling away preceding layers.
export function motorReveal(ui,parts,renderer,current,clearGesture,invalidate){
 const stages=[
  ['Celek','lid'],['Štíty','shieldL shieldR'],['Kostra','motor'],
  ['Ložiska','bearings pinion'],['Stator','section statorTop'],
  ['Vinutí','slots slotTop coils'],['Kruhy','rings'],['Rotor','core'],
  ['Tyče','bars'],['Hřídel','shaft']
 ]
 const panel=ui.querySelector('#reveal'),slider=panel.querySelector('input'),labels=panel.querySelector('div')
 const max=stages.length-1
 slider.max=100*max
 const cuts=[]
 let value=0,enabled=false,previous=false
 function mark(){
   const target=current().peel||0
   slider.value=Math.round(target*100)
   const i=Math.floor(target)
   slider.setAttribute('aria-valuetext',stages[i][0]+(i===target?'':' → '+stages[i+1][0]))
   for(const [j,b] of [...labels.children].entries())b.setAttribute('aria-pressed',j===target)
 }
 function move(next,instant){
   const state=current()
   state.peel=T.MathUtils.clamp(next,0,max)
   mark()
   if(instant)paint(state.peel)
 }
 for(const [i,[name,ids]] of stages.entries()){
   const button=document.createElement('button')
   button.textContent=name;button.type='button';button.onclick=()=>move(i,false)
   labels.append(button)
   if(i===max)continue
   for(const key of ids.split(' ')){
     const part=parts[key]||parts.rotor.getObjectByName(key)
     const box=new T.Box3().setFromObject(part)
     const plane=new T.Plane(new T.Vector3(0,-1,0),10)
     const paints=new Map()
     part.traverse(o=>{
       if(!o.isMesh)return
       const src=o.material
       if(!paints.has(src)){
         const m=src.clone()
         m.onBeforeCompile=src.onBeforeCompile
         m.clippingPlanes=[plane]
         paints.set(src,m)
       }
       o.material=paints.get(src)
     })
     cuts.push({i,key,part,plane,lo:box.min.y-.006,hi:box.max.y+.006})
   }
 }
 function paint(next){
   value=next
   for(const c of cuts){
     const t=T.MathUtils.clamp(next-c.i,0,1)
     c.part.visible=t<1
     c.plane.constant=t===0?10:T.MathUtils.lerp(c.hi,c.lo,t)+c.part.position.y
   }
   invalidate()
 }
 slider.onpointerdown=clearGesture
 slider.oninput=()=>{
   const v=slider.value/100,n=Math.round(v)
   move(Math.abs(v-n)<.06?n:v,true)
 }
 slider.onchange=()=>{
   const v=slider.value/100,n=Math.round(v)
   if(Math.abs(v-n)<.15)move(n,true)
 }
 slider.onkeydown=e=>{
   const d=['ArrowRight','ArrowUp'].includes(e.key)?1:['ArrowLeft','ArrowDown'].includes(e.key)?-1:0
   if(!d)return
   e.preventDefault();e.stopPropagation()
   move(d>0?Math.floor(current().peel)+1:Math.ceil(current().peel)-1,false)
 }
 function hide(){
   if(enabled){paint(0);renderer.localClippingEnabled=previous;enabled=false}
   panel.hidden=true
 }
 return {hide,show(){
   if(!enabled)previous=renderer.localClippingEnabled
   enabled=true;renderer.localClippingEnabled=true;panel.hidden=false
   current().peel??=0;mark();paint(current().peel)
 },frame(dt,moved){
   if(!enabled)return
   const goal=current().peel
   if(value===goal&&!moved)return
   const step=matchMedia('(prefers-reduced-motion: reduce)').matches?max:3.6*dt
   paint(value+T.MathUtils.clamp(goal-value,-step,step))
 },get value(){return value}}
}
