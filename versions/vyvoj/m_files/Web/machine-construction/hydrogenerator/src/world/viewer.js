import * as T from 'three'
import {hydro} from './hydro.js'
import {views,lessons} from './lessons.js'
import {layout,extra,en,t} from './layout.js'
import {styles} from './styles.js'
import {housing} from './housing.js'
import {english} from './english.js'

const {sin,cos,PI}=Math,{clamp,damp}=T.MathUtils
const el=id=>document.getElementById(id)
// Dlouhé studiové panely a tmavé pruhy se odrážejí v leštěných válcových
// plochách a zvýrazní zakřivení obráběných povrchů.
function lightbox(){
  const w=512,h=256,data=new Uint16Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h
    let base=v<.41?.255:v<.57?.055:.175+.38*(v-.57)
    for(const [a,b,width,height,power] of [[.08,.54,.035,.28,2.2],[.367,.63,.094,.17,3.8],[.555,.47,.03,.38,1.43],[.69,.564,.052,.32,2.87],[.798,.536,.01,.28,1.62],[.929,.755,.093,.088,3.12],[.182,.74,.121,.052,3.34]]){
      const r=Math.max(Math.abs((u-a)/width),Math.abs((v-b)/height))
      base+=power*clamp((1.05-r)*13,0,1)
    }
    const p=(y*w+x)*4
    for(let i=0;i<3;i++)data[p+i]=T.DataUtils.toHalfFloat(base*(u<.45?[1,.952,.869]:[.836,.939,1])[i])
    data[p+3]=T.DataUtils.toHalfFloat(1)
  }
  const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
  return tex
}

export function study(asset){
  const style=document.createElement('style');style.textContent=styles+extra;document.head.append(style)
  const ui=el('sectionView');ui.innerHTML=layout
  if(en){
    views.forEach((v,i)=>v.label=['Unit','Generator','Turbine','Runner','Draft tube'][i])
    for(const [key,[name,title,body,hint]] of Object.entries(english)){
      lessons[key][0]=name;lessons[key].splice(3,3,title,body,hint)
    }
  }
  const math=(node,expression)=>{
    if(node.dataset.expr===expression)return
    window.katex.render(expression,node,{throwOnError:false})
    node.dataset.expr=expression
  }
  const percent=(selector,v)=>math($(selector),v+String.raw`\,\%`)
  const $=s=>ui.querySelector(s),btn=id=>$('[data-id="'+id+'"]'),area=$('.viewport')
  const cut=$('.skin input'),valve=$('.valve input'),side=$('aside')
  $('nav').innerHTML=views.map((v,i)=>'<button data-view="'+i+'"><em>'+(i+1)+'</em>'+v.label+'</button>').join('')
  const press=(button,flag)=>button.setAttribute('aria-pressed',String(!!flag))
  const state={view:0,opening:.85,opacity:0,visual:0,mode:'section',lift:0,running:true,water:true,paused:false,}
  let model,studio,caseCopy,labels=true,pins=[],selected
  let az=0,elv=0,zoom=1,center=0,rotation=0,height=0,actualZoom=1,size=0
  let shadowLamp,shadowAge=0,lastLayout=''
  let intended=.85,previousOpacity=100,coverTransparency=100,bandTransparency=0,drag,rect,invalid=true
  const perspective=new T.PerspectiveCamera(31,1,.04,130)
  const parallel=new T.OrthographicCamera(-1,1,1,-1,.04,130)
  let lens=perspective
  const projection=$('.projection')
  const directions={front:[0,0],right:[PI/2,0],above:[0,PI/2-.00001],below:[0,-PI/2+.00001]}
  projection.onchange=()=>{
    const preset=directions[projection.value]
    lens=projection.value==='persp'?perspective:parallel
    if(preset){
      az=preset[0];elv=preset[1]
      panX=panY=0;zoom=1
    }
    projection.blur()
  }
  function freeOrbit(){
    if(lens===parallel)projection.value='ortho'
  }
  math($('.rpm'),String.raw`375\;\mathrm{min}^{-1}`)
  math($('.freq'),String.raw`50\;\mathrm{Hz}`)
  math($('.equation'),String.raw`\frac{60\cdot50}{8}=375\;\mathrm{min}^{-1}`)
  const help=$('dialog')
  btn('guide').onclick=()=>help.showModal()
  btn('in').setAttribute('aria-label',t('Přiblížit','Zoom in'))
  btn('out').setAttribute('aria-label',t('Oddálit','Zoom out'))
  function ensure(){
    if(model)return
    model=hydro(asset)
    studio=new T.Scene()
    studio.environment=lightbox();studio.environmentIntensity=.405
    studio.add(new T.HemisphereLight(0xebf8ff,0x82919c,.84))
    for(const [x,y,z,tint,power] of [[6,13,9,0xffeee0,1.79],[-7,1,1,0xc0e1ff,.79],[3,4,-9,0xb7e6ff,1.18],[-3,-4,9,0xe9f9ff,.627]]){
      const lamp=new T.DirectionalLight(tint,power)
      lamp.position.set(x,y,z);studio.add(lamp)
      if(y===13){
        lamp.target.position.y=-4.5;studio.add(lamp.target)
        shadowLamp=lamp;lamp.castShadow=true
        lamp.shadow.mapSize.set(2048,2048)
        Object.assign(lamp.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:38})
        lamp.shadow.bias=-.00015;lamp.shadow.normalBias=.014
      }
    }
    const key=new T.PointLight(0xffddb4,4.7,7)
    key.position.set(.4,-4.26,3.8);studio.add(key)
  }
  function fade(value){
    caseCopy.visible=value>.002
    for(const o of caseCopy.children)if(o.material){
      o.material.opacity=value*value
      o.material.depthWrite=value>.993
    }
  }
  function controls(){
    $('.status').textContent=state.paused?t('Animace zastavena','Paused'):t('Synchronní chod · zpomaleno','Synchronous operation · slow motion')
    btn('pause').textContent=state.paused?t('Spustit animaci','Resume'):t('Zastavit animaci','Pause')
    press(btn('flow'),state.water)
    press(btn('labels'),labels)
    $('.plan').hidden=state.view!==2
    btn('top').textContent=state.top?t('Zpět k řezu turbínou','Back to section'):t('Pohled shora na rozvod','View linkage from above')
    press(btn('top'),state.top)
    const gen=state.view===1
    $('.genparts').hidden=!gen
    for(const o of ui.querySelectorAll('[data-part]'))press(o,state.mode===o.dataset.part)
    $('.spread').hidden=!gen||!['pole','section'].includes(state.mode)
    $('.spread input').value=targetLift*100
    $('.spread').firstChild.textContent=state.mode==='pole'?t('Rozložit pól ','Explode pole '):t('Rozložit generátor ','Explode generator ')
    $('.valve').hidden=gen
    btn('pause').parentElement.hidden=gen&&['stator','pole'].includes(state.mode)
    btn('flow').hidden=gen
    $('.skin').hidden=state.top||gen&&state.mode!=='section'
    $('.skin').firstChild.textContent=state.view===3?t('Průhlednost věnce ','Band transparency '):t('Průhlednost pláště ','Casing transparency ')
    cut.value=state.view===3?bandTransparency:coverTransparency
    readout()
  }
  // Omezení délky kroku zabrání přeskočení řezu při první kompilaci shaderů.
  // Při změně směru je počátkem právě vykreslená hodnota.
  let elapsed=0,initial=0,duration=0,targetLift=0
  function readout(speed=440){
    if(state.view===3)bandTransparency=+cut.value
    else coverTransparency=+cut.value
    const target=1-Number(cut.value)/100
    if(target!==state.opacity){
      state.opacity=target
      initial=state.visual;elapsed=0;duration=speed
    }
    percent('.skin output',+cut.value)
    percent('.valve output',Math.round(intended*100))
    percent('.spread output',Math.round(100*targetLift))
  }
  function transition(dt){
    elapsed=Math.min(duration,elapsed+Math.min(dt,.048)*1000)
    const t=duration?elapsed/duration:1
    state.visual=t>=1?state.opacity:T.MathUtils.lerp(initial,state.opacity,t*t*(3-2*t))
    if(t<1||duration){
      percent('.skin output',Math.round(100*(1-state.visual)))
      if(t>=1)duration=0
    }
    state.lift=damp(state.lift,targetLift,12,dt)
    if(Math.abs(state.lift-targetLift)<.001)state.lift=targetLift
    fade(state.view===0||state.view===1&&state.mode==='section'?state.visual*Math.max(0,1-state.lift*4):0)
  }
  function select(key){
    selected=key
    const [,,,title,body,note]=lessons[key]
    $('.kicker').textContent='0'+(state.view+1)+'   /   '+views[state.view].label
    $('h2').textContent=title;$('aside p').textContent=body;$('.law').textContent=note
    side.scrollTop=0
    for(const pin of pins)press(pin.tag,pin.key===key)
  }
  const plan={y:-5.21,h:7.65,w:9.61,az:0,el:PI/2-.00001}
  const modes={
    section:{...views[1],pins:['winding','stator','thrust','rotor','shaft']},
    rotor:{y:.418,h:7.25,w:9.55,az:-.48,el:.55,focus:'spider',pins:['spider','field','damper','shaft']},
    stator:{y:.56,h:10.49,w:13.72,az:-.37,el:.751,focus:'winding',pins:['winding','stator','cooler']},
    pole:{y:.54,h:3.26,w:4.31,az:-.99,el:.301,focus:'field',pins:['core','field','damper']}
  }
  function cameraView(){return state.top?plan:state.view===1?modes[state.mode]:views[state.view]}
  let panX=0,panY=0
  function reset(){
    panX=panY=0
    lens=state.top?parallel:perspective
    projection.value=state.top?'above':'persp'
    const view=cameraView()
    az=view.az;elv=view.el;zoom=1
  }
  function choose(i,instant=false,top=false,mode='section'){
    state.mode=mode;targetLift=mode==='pole'?.8:0;state.lift=0
    state.top=top
    state.view=i
    reset()
    if(instant){center=views[i].y;rotation=az;height=elv;actualZoom=1;size=0}
    ui.querySelectorAll('[data-view]').forEach(o=>press(o,+o.dataset.view===i))
    $('.markers').replaceChildren();$('.leader').replaceChildren()
    const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag)
    pins=(top?['guide','servo','wheel']:cameraView().pins).map(key=>{
      const tag=document.createElement('button')
      tag.textContent=lessons[key][0];tag.className='caption';tag.onclick=()=>select(key)
      $('.markers').append(tag)
      const line=svg('path'),point=svg('circle')
      line.setAttribute('fill','none')
      point.setAttribute('r',4);point.setAttribute('stroke','#0d2631');point.setAttribute('stroke-width',window.HiFyzikoTokens.curve('guide'))
      $('.leader').append(line,point)
      const pos=lessons[key][2].slice()
      if(key==='shaft'&&i===1)pos[1]=mode==='rotor'?2.98:-2.339
      if(key==='shaft'&&i===2)pos[1]=-4.416
      if(key==='wheel'&&i===4)pos[1]=-5.833
      return {key,tag,line,point,pos:new T.Vector3(...pos),v:new T.Vector3(),side:lessons[key][1]}
    })
    invalid=true
    select(top?'servo':cameraView().focus);controls()
  }
  const raycaster=new T.Raycaster()
  function pick(e){
    const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
    raycaster.setFromCamera({x:2*u-1,y:1-2*v},lens)
    const hit=raycaster.intersectObjects(model.selectable,false).find(({object})=>{
      if(!object.material.visible||object.material.opacity<.25)return false
      for(let o=object;o;o=o.parent)if(!o.visible)return false
      return true
    })
    if(!hit)return
    let which=hit.object.userData.lesson
    if(which==='draft')which=hit.point.x>3.5?'tunnel':hit.point.y< -8.67?'bend':'draft'
    if(which==='wheel'&&state.view===3)which=hit.object.parent===model.runner.userData.band?'band':hit.object.material.name==='runner-blade'?'blade':'crown'
    select(which)
  }
  function layoutPins(){
    const w=area.clientWidth,h=area.clientHeight
    const narrow=w<460
    const gap=h<350?30:37
    for(const o of pins){
            o.v.copy(o.pos)
      if(state.view===1){
        const lift=state.lift
        if(state.mode==='section')o.v.y+=lift*({thrust:3.487,stator:-1.52,winding:-1.52,rotor:1.52,shaft:1.52}[o.key]||0)
        if(state.mode==='pole')o.v.z+=lift*({core:-.855,damper:.668}[o.key]||0)
        if(state.mode==='rotor'&&o.key==='field')o.v.set(-2.26,1.481,1.86)
        if(state.mode==='rotor'&&o.key==='damper')o.v.set(.591,.59,3.126)
      }
      o.v.project(lens)
      o.x=w*(o.v.x+1)/2;o.y=h*(1-o.v.y)/2
      const hide=!labels||o.x<2||o.y<2||o.x>w-2||o.y>h-3||o.v.z>1||o.v.z< -1
      if(o.tag.hidden!==hide){
        o.tag.hidden=hide;o.line.style.display=o.point.style.display=hide?'none':''
      }
    }
    for(const s of [-1,1]){
      const group=pins.filter(o=>!o.tag.hidden&&o.side===s).sort((a,b)=>a.y-b.y)
      let y=25
      for(const [j,o] of group.entries()){
        const nextY=h-54-(group.length-j-1)*gap
        const tagY=o.top=clamp(o.y,Math.min(nextY,y+gap),nextY)
        const edge=narrow?6:20,x=s===1?w-o.w-edge:edge
        const end=s===1?x:x+o.w,color=selected===o.key?'#ffbf6a':'#93e4eb'
        o.tag.style.left=x+'px';o.tag.style.top=tagY+'px'
        o.point.setAttribute('cx',o.x);o.point.setAttribute('cy',o.y)
        o.point.setAttribute('fill',color)
        o.line.setAttribute('stroke',color);o.line.setAttribute('opacity',selected===o.key?.99:.67)
        o.line.setAttribute('d','M'+o.x+' '+o.y+' L'+(end-s*18)+' '+tagY+' H'+end)
        y=tagY
      }
    }
  }
  function render(renderer,dt){
    if(invalid){
      rect=area.getBoundingClientRect()
      // Only the viewport needs a 3D buffer. Keep the controls in DOM pixels.
      const canvas=renderer.domElement,w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height))
      Object.assign(canvas.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',width:w+'px',height:h+'px'})
      const ratio=Math.min(window.HiFyzikoGraphics.density(canvas),4096/w,4096/h,Math.sqrt(8847360/(w*h)))
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)||renderer.getPixelRatio()!==ratio)
        renderer.setDrawingBufferSize(w,h,ratio)
      for(const pin of pins)pin.tag.hidden=false
      for(const pin of pins)pin.w=pin.tag.offsetWidth
      lastLayout='';shadowAge=1
      invalid=false
    }
    transition(dt)
    const view=cameraView()
    const w=rect.width,h=rect.height
    const rise=state.view===1&&state.mode==='section'?state.lift:0
    const framing=Math.max(view.h+rise*5.15,view.w*h/Math.max(1,w))
    const speed=16
    center=damp(center,view.y+rise*.62,speed,dt);rotation=damp(rotation,az,speed,dt)
    height=damp(height,elv,speed,dt);actualZoom=damp(actualZoom,zoom,speed,dt)
    size=size?damp(size,framing,speed,dt):framing
    const dist=lens===parallel?35:size/(2*Math.tan(PI*perspective.fov/360))
    perspective.aspect=w/h
    parallel.top=size/2;parallel.bottom=-size/2
    parallel.right=size/2*w/h;parallel.left=-parallel.right
    lens.zoom=actualZoom
    lens.position.set(dist*cos(height)*sin(rotation),center+dist*sin(height),dist*cos(height)*cos(rotation))
    lens.lookAt(0,center,0)
    lens.translateX(panX);lens.translateY(panY)
    lens.updateProjectionMatrix();lens.updateMatrixWorld()
    state.opening=damp(state.opening,state.running?intended:0,8,dt)
    model.update(dt,state)
    shadowLamp.castShadow=innerWidth>680
    shadowLamp.shadow.autoUpdate=false
    shadowAge+=dt
    if(shadowAge>=1/25||state.paused){shadowLamp.shadow.needsUpdate=true;shadowAge=0}
    renderer.info.reset()
    renderer.setRenderTarget(null)
    renderer.render(studio,lens)
    const layoutKey=[center,rotation,height,actualZoom,size,panX,panY,state.lift,selected,labels,state.top,lens.id].join('|')
    if(layoutKey!==lastLayout){layoutPins();lastLayout=layoutKey}
  }
  const observer=new ResizeObserver(()=>invalid=true)
  observer.observe(area)
  function changeZoom(k){zoom=clamp(zoom*k,.63,8)}
  function key(code){
    if(code==='Escape')return reset()
    if(/^Digit[1-5]$/.test(code))return choose(+code.slice(-1)-1)
    if(code==='KeyP'&&state.view===2)return choose(2,false,!state.top)
    if(code==='KeyX'&&!$('.skin').hidden){
      if(+cut.value>50){previousOpacity=+cut.value;cut.value=0}else cut.value=previousOpacity>50?previousOpacity:100
      if(+cut.value===0&&targetLift){targetLift=0;$('.spread input').value=0}
      readout(670)
    }
    if(code==='Space'&&!btn('pause').parentElement.hidden)btn('pause').click()
    if(code==='KeyL')btn('labels').click()
    if(code==='KeyF')btn('flow').click()
    if(code==='KeyR')reset()
    if(code==='Minus')changeZoom(.82)
    if(code==='Equal')changeZoom(1.22)
    if(code.startsWith('Arrow'))freeOrbit()
    if(code==='ArrowRight')az-=.135
    if(code==='ArrowLeft')az+=.135
    if(code==='ArrowUp')elv=clamp(elv+.094,-1.47,1.47)
    if(code==='ArrowDown')elv=clamp(elv-.094,-1.47,1.47)
  }
  area.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.target.closest('button,select'))return
    area.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,travel:0}
  })
  area.addEventListener('pointerup',e=>{if(drag&&drag.travel<5)pick(e)})
  area.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary||pinching)return
    if(e.shiftKey){
      panX-=(e.clientX-drag.x)*size/zoom/rect.height
      panY+=(e.clientY-drag.y)*size/zoom/rect.height
    }else{
      freeOrbit()
      az-=(e.clientX-drag.x)*.007/Math.sqrt(zoom)
      elv=clamp(elv+(e.clientY-drag.y)*.007/Math.sqrt(zoom),-1.47,1.47)
    }
    drag={x:e.clientX,y:e.clientY,travel:drag.travel+Math.hypot(e.clientX-drag.x,e.clientY-drag.y)}
  })
  area.addEventListener('lostpointercapture',()=>drag=null)
  area.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0012))},{passive:false})
  ui.addEventListener('click',e=>{
    const item=e.target.closest('button')
    if(!item)return
    const {id,view}=item.dataset
    if(view!==undefined)return choose(+view)
    if(item.dataset.part)return choose(1,false,false,item.dataset.part)
    if(id==='top')return choose(2,false,!state.top)
    if(id==='labels')labels=!labels
    if(id==='pause')state.paused=!state.paused
    if(id==='flow')state.water=!state.water
    if(id==='in')changeZoom(1.23)
    if(id==='out')changeZoom(1/1.23)
    if(id==='reset')reset()
    controls()
  })
  $('.spread input').oninput=e=>{
    targetLift=+e.target.value/100
    if(targetLift&&state.mode==='section')cut.value=100
    readout()
  }
  cut.oninput=()=>{if(+cut.value<100&&targetLift){targetLift=0;$('.spread input').value=0}readout(186)}
  valve.oninput=()=>{intended=+valve.value/100;readout()}
  window.addEventListener('keydown',e=>{
    if(help.open||e.target.closest('a,select')||e.target.tagName==='BUTTON'&&e.code==='Space')return
    if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return
    e.stopImmediatePropagation()
    if(e.target.tagName==='SELECT')return
    if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow'))return
    if(e.target.tagName==='BUTTON'&&e.code==='Enter')return
    e.preventDefault()
    if(!e.repeat||e.code.startsWith('Arrow'))key(e.code)
  },true)
  let distance=0,pinching=false
  const touchGap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
  area.addEventListener('touchstart',e=>{if(e.touches.length===2){pinching=true;drag=null;distance=touchGap(e)}},{passive:true})
  area.addEventListener('touchmove',e=>{if(pinching&&e.touches.length===2){
    const value=touchGap(e)
    changeZoom(value/Math.max(1,distance));distance=value
  }},{passive:true})
  for(const name of ['touchend','touchcancel'])area.addEventListener(name,()=>pinching=false)
  for(const input of ui.querySelectorAll('input[type=range]')){
    let pointer=false
    input.addEventListener('pointerdown',()=>pointer=true)
    for(const type of ['pointerup','pointercancel','lostpointercapture','keydown'])input.addEventListener(type,()=>pointer=false)
    input.addEventListener('input',()=>{
      if(!pointer)return
      const mark=[0,25,50,75,85,100].find(n=>Math.abs(n-input.value)<=2)
      if(mark!==undefined)input.value=mark
    },true)
  }
  ensure()
  caseCopy=housing()
  studio.add(model.root,caseCopy)
  const params=new URLSearchParams(location.search)
  const first=Math.max(0,['unit','generator','turbine','runner','draft'].indexOf(params.get('view')))
  choose(first,true)
  if(first<=1){initial=state.visual=1;elapsed=0;duration=1020}
  if(params.get('labels')==='off'){labels=false;controls()}
  return {render,invalidate:()=>invalid=true,
    get still(){return !invalid&&!duration&&(state.paused||state.view===1&&['pole','stator'].includes(state.mode))},
    dispose(){
      observer.disconnect()
      studio.environment.dispose();shadowLamp.shadow.dispose()
      studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose()}})
    }
  }
}
