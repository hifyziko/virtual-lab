import * as T from 'three'
// Depth-aware local shading. Depth reconstruction is in metres for both projections.
export function studioPass(renderer){
 const depth=new T.DepthTexture(2,2,T.UnsignedInt248Type)
 depth.format=T.DepthStencilFormat
 const target=new T.WebGLRenderTarget(2,2,{depthTexture:depth,stencilBuffer:true,samples:4,type:T.HalfFloatType})
 const res=new T.Vector2()
 // Keep the stationary surfaces and their depth in linear space, before AO.
 // Rebuild this layer only when camera, section or machine settings change.
 let fixed,stamp=-1
 const restore=new T.ShaderMaterial({
  uniforms:{base:{value:null},baseDepth:{value:null}},
  depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,blending:T.NoBlending,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D base,baseDepth;void main(){gl_FragColor=texture2D(base,v);gl_FragDepth=texture2D(baseDepth,v).x;}'
 })
 // Při samostatném proudění se nemění povrchy, řezy ani stínování.
 // Uložíme hotové pixely před přidáním částic, pro každé období zvlášť.
 let still=null
 const origin=new T.Vector2()
 const copy=new T.ShaderMaterial({
  uniforms:{image:{value:null}},depthTest:false,depthWrite:false,blending:T.NoBlending,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D image;void main(){gl_FragColor=texture2D(image,v);}'
 })
 const material=new T.ShaderMaterial({
  uniforms:{image:{value:target.texture},zmap:{value:depth},inv:{value:new T.Matrix4()},res:{value:res}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 v;
   uniform sampler2D image,zmap;
   uniform mat4 inv;
   uniform vec2 res;
   vec3 readPos(vec2 p){
    vec4 a=inv*vec4(p*2.-1.,textureLod(zmap,p,0.).x*2.-1.,1.);
    return a.xyz/a.w;
   }
   vec3 shorter(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
   void main(){
    vec4 c=texture2D(image,v);
    if(c.a<.001){gl_FragColor=vec4(0.);return;}
    vec3 p=readPos(v);
    vec2 dx=vec2(1./res.x,0.),dy=vec2(0.,1./res.y);
    vec3 u=shorter(readPos(v+dx)-p,p-readPos(v-dx));
    vec3 d=shorter(readPos(v+dy)-p,p-readPos(v-dy));
    vec3 n=normalize(cross(u,d));
    float pixel=max(.00001,min(length(u),length(d)));
    float occ=0.;
    float a=6.28*fract(dot(floor(v*res),vec2(.25,.5)));
    int taps=res.x*res.y>3100000.?12:20;
    for(int i=0;i<taps;i++){
     float k=(float(i)+1.)/float(taps);
     float radius=2.+k*k*min(48.,.45/pixel);
     a+=2.399963;
     vec3 q=readPos(v+vec2(cos(a),sin(a))*radius/res)-p;
     float l=length(q);
     occ+=max(0.,dot(n,q)/max(.00001,l)-.055)*(1.-smoothstep(0.,pixel*68.,l));
    }
    vec3 rgb=c.rgb/max(.001,c.a);
    rgb*=max(.17,1.-occ*(2.54/float(taps)));
    gl_FragColor=vec4(rgb,c.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb*=c.a;
   }`
 })
 const s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;s.add(quad)
 return {
  depth,res,begin(split){
   renderer.getDrawingBufferSize(res)
   if(split)res.x=Math.floor(res.x/2)
   target.samples=res.x*res.y>3100000?0:4
   target.setSize(res.x,res.y)
   renderer.setRenderTarget(target)
  },
  stationary(version,draw){
   if(!fixed){
    const z=new T.DepthTexture(2,2,T.UnsignedInt248Type)
    z.format=T.DepthStencilFormat
    fixed=new T.WebGLRenderTarget(2,2,{depthTexture:z,stencilBuffer:true,samples:4,type:T.HalfFloatType})
    restore.uniforms.base.value=fixed.texture
    restore.uniforms.baseDepth.value=z
   }
   if(stamp!==version||fixed.width!==res.x||fixed.height!==res.y){
    fixed.samples=target.samples
    fixed.setSize(res.x,res.y)
    renderer.setRenderTarget(fixed);renderer.clear()
    draw()
    renderer.setRenderTarget(target);stamp=version
   }
   quad.material=restore
   renderer.render(s,cam)
  },
  end(camera,flow,reuse,offset){
   renderer.setRenderTarget(null)
   const cached=flow&&reuse&&still
   quad.material=cached?copy:material
   material.uniforms.inv.value.copy(camera.projectionMatrixInverse)
   renderer.render(s,cam)
   if(flow&&!cached){
    if(!still||still.image.width!==res.x||still.image.height!==res.y){
     still?.dispose()
     still=new T.FramebufferTexture(res.x,res.y)
     copy.uniforms.image.value=still
    }
    renderer.copyFramebufferToTexture(still,origin.set(Math.floor(offset*renderer.getPixelRatio()),0))
   }
  }
 }
}
