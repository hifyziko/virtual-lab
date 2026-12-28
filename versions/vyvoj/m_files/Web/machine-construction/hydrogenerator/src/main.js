import * as T from 'three'
import {GLTFLoader} from '../assets/vendor/GLTFLoader.js'
import {study} from './world/viewer.js'
export async function boot(data){
  const canvas=document.getElementById('scene')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  const runner=(await new GLTFLoader().parseAsync(data,'')).scene
  const view=study(runner)
  let prev=0,awake=0
  const wake=()=>{awake=performance.now()+1700}
  for(const name of ['pointermove','pointerdown','input','change','click','keydown','wheel'])window.addEventListener(name,wake,{passive:true})
  function resize(){
    renderer.setPixelRatio(Math.min(window.HiFyzikoGraphics.density(canvas),2,2180/innerWidth,1440/innerHeight))
    renderer.setSize(innerWidth,innerHeight)
    wake();view.invalidate()
  }
  resize()
  window.addEventListener('resize',resize)
  function draw(time){
    const dt=prev?Math.min(.08,(time-prev)/1000):0
    prev=time
    if(time<awake||!view.still)view.render(renderer,dt)
  }
  function resume(){
    wake();prev=0
    renderer.setAnimationLoop(document.hidden?null:draw)
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();renderer.setAnimationLoop(null);window.retryModel()
  })
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('pageshow',resume)
  window.addEventListener('pagehide',e=>{
    renderer.setAnimationLoop(null)
    if(!e.persisted){view.dispose();renderer.dispose()}
  })
  draw(performance.now())
  document.querySelector('#load').hidden=true
  resume()
}
