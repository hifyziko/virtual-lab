import * as T from 'three'
// Kinematic tracers, sampled in the local frames of the volute, distributor,
// rotating passage and elbow. No velocities or pressures from CFD are implied.
const {PI,sin,cos,atan2,hypot,floor,max,min}=Math,tau=PI*2
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t)
const lerp=(a,b,t)=>a.map((v,k)=>mix(v,b[k],t))
const diff=a=>atan2(sin(a),cos(a)),angle=p=>atan2(p[0],p[2])
const polar=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const rotate=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
export function tracers({H,params:P,G}){
 const scene=new T.Scene(),container=new T.Group()
 scene.add(container)
 const count=850,tail=10,verts=count*tail
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(verts*3),3)
 positions.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',positions)
 const color=[]
 for(let i=0;i<verts;i++){
  const t=1-i%tail/tail
  color.push(.003+.23*t**9,.12+.76*t*t,.57+.85*t,t*.84)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(color,4))
 const dots=new T.Points(geo,new T.PointsMaterial({vertexColors:true,transparent:true,size:3.35,sizeAttenuation:false,depthWrite:false,blending:T.NormalBlending}))
 dots.frustumCulled=false;container.add(dots)
 const g=new T.BufferGeometry(),idx=[]
 for(let i=0;i<verts;i++)if(i%tail!==tail-1)idx.push(i,i+1)
 g.setIndex(idx);g.setAttribute('position',positions);g.setAttribute('color',geo.getAttribute('color'))
 const trails=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.NormalBlending}))
 trails.frustumCulled=false;container.add(trails)
 const step=tau/P.gateN,rStep=tau/P.runnerN
 const random=i=>{const x=sin(i*13.787+.46)*56234.682;return x-floor(x)}
 const seeds=Array.from({length:count},(_,i)=>{
  const v=.12+.76*random(21*i+3),exit=.027+.936*random(i*43+1)
  const scroll=H.scrollPoint(exit,0,0)
  const stayStep=tau/P.stayN
  const offset=PI+.216+stayStep/2
  const gap=offset+Math.round((angle(scroll)-.49-offset)/stayStep)*stayStep
  const gate=(Math.floor((gap-.23)/step)+.5)*step
  const turn=1.85+exit*5.3
  return {v,exit,inlet:angle(H.runner.mid(0,v)),outlet:H.runner.mid(1,v),phase:random(i+1),phi:random(i*53+7),radius:.2+.60*random(i*3+9),gap,gate,turn,total:turn+6.6}
 })
 let time=0
 function trace(seed,t,rotation,open){
  const {v,exit,phi,radius,gap,gate,turn}=seed
  const y=P.gateH*(.5-v)
  if(t<turn){
   if(!G.spiral.visible)return
   const u=t<1.85?t/1.85-1:exit*(t-1.85)/(turn-1.85)
   return H.scrollPoint(u,phi+.036*t,radius)
  }
  t-=turn
  if(t<.65){
   if(!G.spiral.visible)return
   const b=H.scrollPoint(exit,phi+.036*turn,radius),f=t/.65
   return polar(angle(b)+diff(gap+.12-angle(b))*f,mix(hypot(b[0],b[2]),1.935,smooth(f)),mix(b[1],y,f))
  }
  if(t<1.36){
   if(!G.gates.visible&&!G.stay.visible)return
   const u=(t-.65)/.71
   if(u<.5)return polar(gap+.12-.245*u*2,mix(1.935,1.565,u*2),y)
   const f=(u-.5)*2,slope=.19-.071*open
   const a=f<.36?gap-.125+diff(gate+slope*.37-gap+.125)*f/.36:gate+slope*(.92-1.53*f)
   return polar(a,mix(1.565,1.185,f),y)
  }
  const pitch0=seed.inlet
  const k=seed.k
  const phi0=rotation+k*rStep
  if(t<1.6){
   if(!G.gates.visible)return
   const u=(t-1.36)/.24,a=gate-(.19-.071*open)*.61
   return polar(a+diff(phi0+pitch0-a)*u,mix(1.185,1.066,u),y)
  }
  if(t<2.36){
   if(!G.runner.visible)return
   return rotate(H.runner.mid((t-1.6)/.76,v),phi0)
  }
  if(!G.draft.visible)return
  const f=(t-2.36)/4.24
  const end=rotate(seed.outlet,seed.departure??phi0)
  const a=PI/2-angle(end)+.7*f
  const u=max(0,(f-.04)/.96)
  const d=lerp(H.draft.center(u),H.draft.pt(u,a/tau,0),min(.96,hypot(end[0],end[2])/.777))
  return f<.04?lerp(end,d,f/.04):d
 }
 function update(dt,rotation,open){
  if(open<=0){container.visible=false;return}
  container.visible=true
  time+=dt*(.47+.83*open)
  const detail=!G.spiral.visible&&G.gates.visible&&!G.draft.visible
  // V detailu řešíme pouze průchod lopatkami. Zachováme rychlost i časové rozestupy.
  const active=Math.round((detail?260:count)*(.12+.88*open))
  for(let i=0;i<active;i++){
   const seed=seeds[i]
   const age=detail?seed.turn+.65+(time+seed.phase*1.72)%1.72:(time+seed.phase*seed.total)%seed.total
   if(age<seed.turn+1.36||seed.k==null){
    seed.k=Math.round((seed.gate-.16-rotation-seed.inlet)/rStep)
    seed.departure=null
   }
   if(age>seed.turn+2.36&&seed.departure==null)seed.departure=rotation+seed.k*rStep
   let last=null
   for(let j=0;j<tail;j++){
    const t=max(0,age-(detail?.0065:.014)*j)
    let p=trace(seed,t,rotation,open)
    if(!p)p=last||[0,0,300]
    if(last&&last[2]===300)p=last
    positions.setXYZ(i*tail+j,...p)
    last=p
   }
  }
  geo.setDrawRange(0,active*tail);g.setDrawRange(0,active*(tail-1)*2)
  positions.needsUpdate=true
 }
 // Depth-test against the resolved model to reuse a static section between frames.
 function composite(depth,offset,width,height,occluded=0){
  for(const mat of [dots.material,trails.material]){
   mat.depthTest=false
   if(!mat.userData.viewport){
    const viewport=mat.userData.viewport=new T.Vector4()
    const particle=mat===dots.material
    mat.onBeforeCompile=shader=>{
     shader.uniforms.solidDepth={value:depth}
     shader.uniforms.viewport={value:viewport}
     shader.fragmentShader='uniform sampler2D solidDepth; uniform vec4 viewport;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      vec2 uvDepth=(gl_FragCoord.xy-vec2(viewport.x,0.))/viewport.yz;
      if(gl_FragCoord.z>texture2D(solidDepth,uvDepth).r+.00000025){
        if(viewport.w<=0.)discard;
        diffuseColor.a*=viewport.w;
      }
      ${particle?'float q=length(gl_PointCoord-.5);diffuseColor.a*=1.-smoothstep(.18,.5,q);':''}`)
    }
   }
   mat.userData.viewport.set(offset,width,height,occluded)
  }
 }
 return {scene,update,composite,dispose(){geo.dispose();g.dispose();trails.material.dispose();dots.material.dispose()}}
}
