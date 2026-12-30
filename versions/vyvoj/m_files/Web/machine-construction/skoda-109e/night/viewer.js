import * as T from 'three'
import {train} from './train.js'
import {inspector} from './study/inspect.js'
import {styles} from './study/style.js'
import {reflection} from '../src/lighting/reflection.js'
import {materials} from '../src/engine/materials.js'
import {palette} from '../src/world/kit.js'
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,logarithmicDepthBuffer:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.028,145)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.1
scene.environment=reflection()
scene.background=new T.Color(0x142632)
const engine=train(scene,palette(await materials()),camera)
scene.remove(engine.root)
const dom=document.querySelector('#study').attachShadow({mode:'open'})
dom.innerHTML='<style>'+styles+'</style>'
const help=document.querySelector('dialog')
const view=inspector({scene,camera,engine,renderer},dom,()=>location.href='../index.html#'+(new URLSearchParams(location.search).get('model')==='motor'?'induction':'traction'),()=>help.showModal())
function size(){
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
}
size()
addEventListener('resize',size)
view.show()
if(new URLSearchParams(location.search).get('model')==='motor'){
 document.title='Asynchronní trakční motor ML 4550 K/6'
 const select=dom.querySelector('select')
 select.value='TM1'
 select.dispatchEvent(new Event('change'))
 view.update()
}
document.querySelector('#loading').remove()
renderer.setAnimationLoop(()=>{view.update();renderer.render(scene,camera)})
