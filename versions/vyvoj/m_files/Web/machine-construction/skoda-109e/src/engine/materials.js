import * as T from 'three'
export const asset=path=>window.localFiles?.[path]||'./assets/'+path
export function paint(w,h,draw,linear=false){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d',{willReadFrequently:true}),w,h)
  const t=new T.CanvasTexture(c)
  if(!linear)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
function repeat(tex){
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tex
}
async function loadSet(name,contrast){
  const load=new T.TextureLoader()
  const [col,arm,normalMap]=await Promise.all(['diff','arm','nor_gl'].map(s=>load.loadAsync(asset('textures/'+name+'_'+s+'_1k.jpg')).then(repeat)))
  // Zachovat škrábance, póry a spáry, potlačit původní odstín podkladu.
  const map=repeat(paint(1024,1024,(ctx,w,h)=>{
    ctx.drawImage(col.image,0,0)
    const pixels=ctx.getImageData(0,0,w,h),a=pixels.data
    let mean=0
    for(let i=0;i<a.length;i+=4)mean+=a[i+1]/(w*h)
    for(let i=0;i<a.length;i+=4){
      const v=224+(a[i+1]-mean)*contrast
      a[i]=a[i+1]=a[i+2]=v
    }
    ctx.putImageData(pixels,0,0)
  }))
  col.dispose()
  return {map,normalMap,roughnessMap:arm,aoMap:arm}
}
export function plain(color,metalness=.1,roughness=.51,options={}){
  return new T.MeshStandardMaterial({color,metalness,roughness,...options})
}
export function glow(color,strength){
  return new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(strength)})
}
export async function materials(){
  const [floor,painted,wall]=await Promise.all([loadSet('concrete_floor',.8),loadSet('blue_metal_plate',.9),loadSet('concrete_panels',.62)])
  function textured(set,size,color,metal,rough,bump){
    const a=plain(color,metal,rough,{...set,normalScale:new T.Vector2(bump,bump)})
    a.userData.tile=size
    return a
  }
  const enamel=(color,size=2.3)=>textured(painted,size,color,.26,.88,.36)
  const concrete=(color,size=3.5)=>textured(floor,size,color,0,1,.65)
  const m={
    floor:textured(floor,3.8,0xb6aca1,.1,.4,.32),
    plaster:concrete(0xe4ddca,4),stripe:concrete(0x739788),roof:textured(wall,6,0xa39e91,.05,1,.6),
    concrete:concrete(0xada99c,3),skirt:enamel(0x2b4a45),steel:enamel(0x536064),
    green:enamel(0x377c73),light:enamel(0xe3debd),cabinet:enamel(0x96afa1,1.9),
    red:enamel(0x962e21),orange:enamel(0xe87629),yellow:enamel(0xffb52f),
    black:plain(0x151b1c,.17,.48),dark:plain(0x24302f,.3,.53),rim:plain(0xc9c7bc,.85,.31),
    gold:plain(0xc6914c,.69,.34),iron:plain(0x56595a,.61,.41),rubber:plain(0x242526,0,.81),
    line:concrete(0xffbf41),porcelain:plain(0xdcdac8,.09,.26),white:plain(0xe3e0ce),
    lit:glow(0xfff9e3,5),backup:glow(0xff8c32,2.4),led:glow(0xff990e,3.5),litGreen:glow(0x86ff9a,2.8)
  }
  const map=paint(256,256,(c,w,h)=>{
    const g=c.createRadialGradient(128,128,0,128,128,128)
    g.addColorStop(0,'#000');g.addColorStop(.68,'#000d');g.addColorStop(.85,'#0006');g.addColorStop(1,'#0000')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  m.shade=new T.MeshBasicMaterial({map,transparent:true,opacity:.74,depthWrite:false})
  return m
}

