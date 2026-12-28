import * as T from 'three'

// High dynamic range studio. Dark flags alongside the strip lights keep
// the edge of a polished vane visible against its neighbour.
export function lightRig(scene,r){
 const w=768,h=w/2,data=new Uint16Array(w*h*4)
 const panels=[
  [.08,.54,.017,.24,4.2,0],[.15,.66,.058,.135,3.8,1],
  [.27,.565,.016,.255,6.1,1],[.39,.72,.076,.064,2.4,1],
  [.555,.565,.046,.255,5.3,0],[.62,.56,.008,.22,4.2,0],
  [.762,.71,.108,.083,5.5,1],[.925,.57,.018,.26,6.2,1],
  [.06,.26,.115,.031,1.3,1],[.59,.23,.093,.042,1.75,0]
 ]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h
   let base=v<.4?.055+.16*(.4-v):.024+.37*Math.max(0,v-.59)
   let warm=0,cold=0
   for(const [a,b,s,t,p,side] of panels){
     const d=Math.max(Math.abs((u-a)/s),Math.abs((v-b)/t))
     const value=p*T.MathUtils.clamp((1.06-d)*9,0,1)
     if(side)warm+=value;else cold+=value
   }
   const i=(y*w+x)*4
   data[i]=T.DataUtils.toHalfFloat(base+warm+cold*.69)
   data[i+1]=T.DataUtils.toHalfFloat(base+warm*.92+cold*.85)
   data[i+2]=T.DataUtils.toHalfFloat(base*1.1+warm*.82+cold)
   data[i+3]=T.DataUtils.toHalfFloat(1)
 }
 const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const pm=new T.PMREMGenerator(r)
 scene.environment=pm.fromEquirectangular(env).texture
 scene.environmentIntensity=.84;env.dispose();pm.dispose()
 const lamp=(x,y,z,c,p)=>{
  const light=new T.DirectionalLight(c,p)
  light.position.set(x,y,z);scene.add(light);return light
 }
 const key=lamp(-6,10,5,0xffebd5,2.05)
 lamp(5,2,3,0xc3deff,.48);lamp(1,5,-4,0xd7e9ff,1.66);lamp(-1,-5,2,0xe6f4ff,.24)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 r.shadowMap.autoUpdate=false
 scene.add(key.target)
 key.castShadow=true
 key.shadow.mapSize.set(2048,2048)
 key.shadow.bias=-.00015;key.shadow.radius=2
 return (center,span)=>{
   const d=Math.min(19,Math.max(1.7,span*.7))
   key.target.position.copy(center)
   key.position.set(-6,10,5).normalize().multiplyScalar(36).add(center)
   Object.assign(key.shadow.camera,{left:-d,right:d,bottom:-d,top:d,near:1,far:74})
   key.shadow.normalBias=d*.0013
   key.shadow.camera.updateProjectionMatrix()
   r.shadowMap.needsUpdate=true
 }
}

// Periodic multi-scale grain. Separate channels for machining, scuffing and casting.
function makeFinishMap(){
 const w=512,a=new Uint8Array(4*w*w)
 let seed=287
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const noise=(n,m)=>{
   const grid=Float32Array.from({length:n*m},()=>rnd()-.5)
   const at=(x,y)=>grid[x%n+(y%m)*n],mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t)
   return (x,y)=>{
    x*=n/w;y*=m/w
    const u=x|0,v=y|0
    return mix(mix(at(u,v),at(u+1,v),x-u),mix(at(u,v+1),at(u+1,v+1),x-u),y-v)
   }
 }
 const stain=noise(5,6),wear=noise(27,29),grain=noise(124,130),line=noise(4,512),scrap=noise(14,290)
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4
  a[i]=128+stain(x,y)*112+wear(x,y)*79+grain(x,y)*53
  a[i+1]=128+line(x,y)*155+scrap(x,y)*62+36*(rnd()-.5)
  a[i+2]=128+grain(x,y)*102+(rnd()-.5)*140
  a[i+3]=255
 }
 const map=new T.DataTexture(a,w,w)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 return map
}
const surfaces={
 diffuser:[0x66757c,.65,.48],steel:[0x92999b,.83,.33],bright:[0xc2c5c4,.91,.22],stainless:[0xacb4b8,.91,.255],
 'Rozváděcí profil':[0xb19c79,.84,.295],iron:[0x434a4b,.63,.47],dark:[0x24292c,.56,.39],
 copper:[0xd5804b,.84,.3],wire:[0xb45129,.71,.32],lamination:[0x596263,.72,.43],
 brass:[0xb78a48,.79,.31],gold:[0xcb9842,.8,.31],insulator:[0xd0b890,.06,.47],
 green:[0x1d6651,.13,.36],lightGreen:[0x729282,.14,.4],white:[0xdad7ca,.09,.43],
 red:[0x8e2821,.16,.32],yellow:[0xd39119,.19,.34],concrete:[0x908c80,.02,.84]
}
let noise
export function finish(material,old=false,section=false){
 const name=material.name
 if(!section&&surfaces[name]){
  const [hex,metal,rough]=surfaces[name]
  material.color.setHex(old&&name==='green'?0x365e49:hex)
  material.metalness=metal;material.roughness=rough
 }
 const lathed=['steel','bright','stainless','brass','gold','Rozváděcí profil'].includes(name)
 const enamel=material.metalness<.37
 const params=section?[.22,.19,.042,0]:lathed?[.135,.19,.052,0]:
   name==='lamination'?[.22,.21,.03,1]:enamel?[.17,.155,.048,0]:[.22,.22,.059,0]
 noise??=makeFinishMap()
 material.customProgramCacheKey=()=>section?'sawn-v2':'finish-v2'
 material.onBeforeCompile=s=>{
   s.uniforms.grainMap={value:noise}
   s.uniforms.surface={value:new T.Vector4(...params)}
   s.uniforms.brush={value:lathed||section?1:0}
   // Object coordinates lock the finish to the part as the shaft revolves.
   s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localP=position;
    #ifdef USE_INSTANCING
     localP=(instanceMatrix*vec4(position,1.)).xyz;
    #endif
   `)
   s.fragmentShader='varying vec3 localP; uniform mat4 modelMatrix; uniform sampler2D grainMap; uniform vec4 surface; uniform float brush;\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 uvGrain=vec2(localP.x+.61*localP.z,localP.y+.37*localP.z);
      vec3 pat=texture2D(grainMap,uvGrain*1.27).rgb-.5;
      float radial=length(localP.xz);
      vec2 machining=vec2(localP.x-localP.z*.71,localP.y+.42*radial);
      float marks=texture2D(grainMap,machining*vec2(.79,2.7)).g-.5;
      float lines=localP.y*292.;
      float plates=surface.w*(1.-smoothstep(.1,.45,fwidth(lines)))*cos(lines*6.283185);
      float fine=mix(pat.b,marks,brush);
      diffuseColor.rgb*=1.+surface.x*(pat.r+fine*.66)+.14*plates;
      roughnessFactor=clamp(roughnessFactor+surface.y*(.78*pat.r+fine)+plates*.05,.12,.98);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 detail=vec3(fine,pat.b,pat.g)*surface.z;
      normal=normalize(normal+mat3(viewMatrix)*mat3(modelMatrix)*detail);
    `)
 }
}
