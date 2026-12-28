import * as T from 'three'
import {generator} from './generator.js'
import {plain} from '../engine/materials.js'
import {group,part,box,cyl,beam,ring,pipe,bake,TAU} from '../engine/parts.js'

// Metrické schéma hlavních strojů. Rozměry neověřené výkresem jsou ilustrativní.
// Y = 0 je vztažná rovina, osa hřídele leží v X=Z=0. Přední sektor odkrývá vnitřek.
const {sin,cos,PI,pow}=Math, V=T.Vector3,lerp=T.MathUtils.lerp
const Y=-5.4, gates=20, blades=17
function lathe(p,m,points,angle=0,sweep=TAU){
  const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),Math.max(14,Math.ceil(Math.min(96,42+points[0][0]*18)*sweep/TAU)),angle,sweep)
  return part(p,m,g,0,0,0)
}
function rim(p,m,ri,ro,y,h,angle=0,sweep=TAU){
  const a=y-h/2,b=y+h/2,d=Math.min(.019,h*.23,(ro-ri)*.28)
  return lathe(p,m,[[ri,a+d],[ri+d,a],[ro-d,a],[ro,a+d],[ro,b-d],[ro-d,b],[ri+d,b],[ri,b-d],[ri,a+d]],angle,sweep)
}
// Plocha s proměnným průřezem, včetně normál pro kovové odlesky.
function surface(p,m,nu,nv,at){
  const xyz=[],uv=[],idx=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=i/nu,v=j/nv
    xyz.push(...at(u,v));uv.push(u,v)
    if(i<nu&&j<nv){
      const a=i*(nv+1)+j,b=a+nv+1
      idx.push(a,b,a+1,b,b+1,a+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals()
  return part(p,m,geo,0,0,0)
}
function polar(a,r,y){return [r*sin(a),y,r*cos(a)]}
function fasteners(p,m,n,r,y,size=.036,skip=0){
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    if(a<skip||a>TAU-skip)continue
    cyl(p,m,...polar(a,r,y),size,.052,6)
  }
}
function bladeSection(u,v,offset=0){
  // Náběh je převážně radiální, odtok se stáčí dolů. Koruna a věnec
  // mají odlišné meridiány a rozdílné zkroucení lopatky.
  const crown=1.09-.945*u,band=1.09-.309*sin(u*PI/2)
  const r=lerp(crown,band,v)
  const y=lerp(.274-.934*pow(u,2.38),-.228-.52*pow(u,1.58),v)
  return polar(.064*v+.195*u+.75*u*u-.55*v*u+(.185*u*u-.04)*sin(PI*v)+offset,r,y)
}
function francis(root,asset){
  const runner=group(root,0,Y,0),core=group(runner),band=group(runner)
  const profiles=new Map()
  // GLB sdílí síť pro všech 17 lopatek. Věnec se kreslí odděleně,
  // takže můžeme odkrýt kanály bez změny polohy koruny i lopatek.
  asset.updateMatrixWorld(true)
  let count=0
  asset.traverse(o=>{
    if(!o.isMesh)return
    if(o.material.name==='runner-blade')count++
    const isBand=o.name.startsWith('Věnec')||o.material.name==='runner-band'
    const k=o.material.name+(isBand?'-band':'')
    if(!profiles.has(k)){
      const mat=o.material.clone()
      mat.side=T.DoubleSide
      if(isBand)mat.transparent=true
      profiles.set(k,mat)
    }
    const mesh=new T.Mesh(o.geometry,profiles.get(k))
    mesh.applyMatrix4(o.matrixWorld)
    ;(isBand?band:core).add(mesh)
  })
  if(count!==blades)throw Error('Chybí lopatky Francisova kola')
  bake(core,false);bake(band,false)
  runner.userData={band,blades:count}
  return runner
}
// Za obvodem předrozvaděče se průřez spirály ve směru toku zmenšuje.
function scroll(u,v,rim=1){
  const a=u*TAU,b=v*TAU,r=1.09*Math.sqrt(1-.978*u)
  return [sin(a)*(1.865+r+rim*r*cos(b)),Y+rim*r*sin(b),-cos(a)*(1.865+r+rim*r*cos(b))]
}
// Otevřený vnitřní obvod spirály. Okraje ústí nad a pod předrozvaděčem.
// Poloměr průřezu klesá s odběrem vody po obvodu, výška hrdla zůstává stejná.
function volute(u,v,thickness=1){
  const a=u*TAU,r=1.09*Math.sqrt(1-.978*u)
  const lift=Math.max(.348,r),mouth=Math.asin(.322/lift)
  const b=(v-.5)*2*(PI-mouth)
  const center=1.865+r*cos(mouth)
  return [sin(a)*(center+r*thickness*cos(b)),Y+lift*thickness*sin(b),-cos(a)*(center+r*thickness*cos(b))]
}
function duct(u,v,rel=1){
  const d=u*10,phi=T.MathUtils.clamp((d-2)/2.19,0,PI/2),tail=Math.max(0,d-2-2.19*PI/2)
  const r=(.863+.69*u)*rel,b=v*TAU
  return [2.19*(1-cos(phi))+tail+r*cos(phi)*cos(b),
    Y-.784-Math.min(2,d)-2.19*sin(phi)+r*sin(phi)*cos(b),r*sin(b)]
}
function casing(root,m){
  const shell=group(root),lip=group(root),pipework=group(root),front=group(root)
  const throat=group(root),elbow=group(root)
  const left=.322,right=.617
  for(const [a,b] of [[0,left],[right,1]]){
    surface(shell,m.vermilion,58,50,(u,v)=>volute(lerp(a,b,u),v))
    surface(shell,m.lining,58,50,(u,v)=>volute(lerp(a,b,u),v,.949))
    for(const j of [a,b]){
      surface(shell,m.cut,1,58,(u,v)=>volute(j,v,.949+.051*u))
    }
    for(const v of [0,1])surface(shell,m.darkred,56,1,(u,t)=>volute(lerp(a,b,u),v,.949+.051*t))
  }
  surface(front,m.skin,76,48,(u,v)=>volute(lerp(left,right,u),v))
  // Segmentové svary a zesílené okraje skříně.
  for(let i=0;i<32;i++){
    const u=i/32
    if(u>left&&u<right)continue
    surface(shell,m.darkred,4,50,(w,v)=>volute(u+.002*w,v,1+.012*sin(w*PI)))
    if(i%4===0)surface(shell,m.vermilion,6,50,(w,v)=>volute(u+.003+.004*w,v,1+.062*Math.min(1,6*w,6*(1-w))))
  }
  for(const sign of [-1,1]){
    for(const [a,b] of [[0,left],[right,1]]){
      surface(shell,m.vermilion,52,4,(w,v)=>volute(lerp(a,b,w),.5+sign*(.09+.004*v),1+.021*sin(v*PI)))
    }
  }
  const inlet=group(pipework,0,Y,-2.906,PI/2)
  const inletTube=group(inlet);inletTube.rotation.x=PI/2;inletTube.rotateY(-PI/2)
  // Řez přivaděčem umožňuje sledovat tok až do spirály.
  const gap=.803
  for(let side of [-1,1]){
    const q=group(inletTube,0,0,0,side*gap)
    box(q,m.cut,0,-3.18,1.057,.008,6.36,.055)
  }
  rim(inletTube,m.vermilion,1.027,1.09,-3.18,6.36,gap,TAU-2*gap)
  const lid=group(front,0,Y,-2.906,PI/2)
  const plate=group(lid);plate.rotation.x=PI/2;plate.rotateY(-PI/2)
  rim(plate,m.skin,1.027,1.09,-3.18,6.36,-gap,2*gap)
  for(const z of [-6.301,-4.76,-4.59,-1.34,-1.17,-.057]){
    rim(inletTube,m.vermilion,1.026,1.226,z,.115,gap,TAU-2*gap)
    rim(plate,m.skin,1.026,1.226,z,.115,-gap,2*gap)
    fasteners(inletTube,m.bright,32,1.154,z-.071,.037,gap)
    fasteners(inletTube,m.iron,32,1.154,z+.069,.043,gap)
  }
  for(const z of [-5.47,-3.38,-2.24])rim(inletTube,m.darkred,1.082,1.108,z,.032,gap,TAU-2*gap)
  // Věnce předrozvaděče a výstelka, průchod do savky pod spodním víkem.
  for(const s of [-1,1]){
    const h=Y+s*.344
    rim(lip,m.green,1.132,1.934,h,.125,1.18,TAU-2.36)
    rim(lip,m.iron,1.11,1.866,h-s*.065,.028,1.18,TAU-2.36)
    rim(lip,m.steel,1.11,1.21,h,.11,1.18,TAU-2.36)
    fasteners(lip,m.bright,40,1.807,h+s*.078,.031,1.18)
    rim(front,m.coverSkin,1.11,1.93,h,.127,-1.18,2.36)
    const cap=group(lip,0,h,0,s*1.18)
    box(cap,m.cut,0,0,1.527,.009,.118,.794)
  }
  for(let i=0;i<gates;i++){
    const a=TAU*(i+.5)/gates
    if(cos(a)>.38)continue
    const stay=group(lip,0,0,0,a)
    box(stay,m.green,0,Y,1.776,.084,.625,.334,.026).rotation.y=-.64
  }
  const skirt=[[.854,-.786],[.904,-.798],[.944,-.645],[1.125,-.458],[1.82,-.445],[1.82,-.394],[1.109,-.394],[.886,-.616],[.854,-.786]]
  lathe(lip,m.green,skirt.map(([r,y])=>[r,Y+y]),1.18,TAU-2.36)
  lathe(front,m.coverSkin,skirt.map(([r,y])=>[r,Y+y]),-1.18,2.36)
  for(const [off,h,r] of [[.458,.098,1.325],[.533,.09,1.207],[.649,.175,.84],[.762,.051,.937],[.842,.111,.612]]){
    rim(lip,m.green,.38,r,Y+off,h,1.18,TAU-2.36)
    rim(front,m.coverSkin,.38,r,Y+off,h,-1.18,2.36)
    fasteners(lip,m.bright,24,r-.084,Y+off+h/2,.031,1.18)
  }
  for(const y of [-.783,-.881,-.911,-1.192]){
    rim(lip,m.steel,.86,.992,Y+y,.045,1.18,TAU-2.36)
    if(y===-.783)fasteners(lip,m.iron,32,.947,Y+y+.03,.031,1.18)
  }
  // Nosná žebra mezi víkem a tělesem vodicího ložiska.
  for(let i=0;i<20;i++){
    const a=TAU*i/20
    if(cos(a)>.38)continue
    const q=group(lip,0,Y,0,a)
    const web=new T.Shape()
    web.moveTo(.681,.592);web.lineTo(1.165,.517);web.lineTo(1.165,.604)
    web.lineTo(.732,.966);web.lineTo(.681,.966);web.closePath()
    part(q,m.green,new T.ExtrudeGeometry(web,{depth:.042,bevelEnabled:false}),.021,0,0).rotation.y=-PI/2
    cyl(q,m.green,0,-.489,1.412,.104,.188,20)
    cyl(q,m.steel,0,-.593,1.412,.114,.044,20)
    cyl(q,m.bright,0,-.634,1.412,.052,.049,6)
  }
  // Rozšiřující se kužel s výtokovým kolenem. Přední čtvrtina je průhledná.
  surface(throat,m.slate,88,54,(u,v)=>duct(u,.368+.764*v))
  surface(throat,m.lining,88,54,(u,v)=>duct(u,.368+.764*v,.956))
  surface(elbow,m.suctionSkin,88,26,(u,v)=>duct(u,.132+.236*v))
  for(let v of [.132,.368])surface(throat,m.cut,88,1,(u,t)=>duct(u,v,.956+.044*t))
  for(let u of [0,.063,.193,.446,.706,.865,.991]){
    surface(throat,m.steel,6,56,(t,v)=>duct(u+.009*t,.368+.764*v,1+.028*sin(PI*t)))
    if(u===0||u>.99)surface(throat,m.bright,1,64,(t,v)=>duct(u,v,.958+.043*t))
  }
  for(const g of [shell,pipework,lip,front,throat,elbow])bake(g,false)
  return {shell,pipework,lip,front,throat,elbow}
}
function distributor(root,m){
  const stat=group(root),moving=group(root),wheel=group(root),parts=[],actuators=[]
  const R=1.412,ry=Y+.656
  for(let i=0;i<gates;i++){
    const a=i*TAU/gates
    const pivot=group(moving,...polar(a,R,Y))
    // Asymetrický profil na svislém čepu, se samostatnou pákou a táhlem.
    const gate=new T.Shape()
    gate.moveTo(-.245,0);gate.bezierCurveTo(-.255,.062,-.08,.087,.25,0)
    gate.bezierCurveTo(.091,-.007,-.222,-.086,-.245,0)
    const solid=new T.ExtrudeGeometry(gate,{depth:.53,bevelSegments:2,bevelSize:.008,bevelThickness:.008,curveSegments:10})
    const fin=part(pivot,m.brass,solid,0,.265,0);fin.rotation.x=PI/2
    for(const s of [-1,1])cyl(pivot,m.steel,0,s*.276,0,.048,.045,12)
    const arm=group(pivot)
    {
      cyl(arm,m.steel,0,.45,0,.045,.36,20)
      box(arm,m.gold,.135,.605,0,.348,.056,.073,.019)
      cyl(arm,m.dark,0,.642,0,.049,.043,6)
      cyl(arm,m.bright,.27,.647,0,.04,.083,12)
      cyl(arm,m.green,0,.467,0,.094,.109,24)
      bake(arm,false)
    }
    const link=box(moving,m.steel,0,ry,0,.48,.046,.071,.011)
    const pin=cyl(moving,m.bright,0,ry,0,.047,.118,16)
    parts.push({pivot,link,pin,arm,a})
  }
  rim(wheel,m.gold,1.695,1.902,ry,.101,1.025,TAU-2.05)
  const front=group(root)
  rim(front,m.gold,1.695,1.902,ry,.101,-1.025,2.05)
  // Kloubové servomotory se mohou pootočit kolem zadního uložení.
  // Pístnice končí přesně ve vidlici na pohyblivém kruhu.
  for(const s of [-1,1]){
    const x=s===1?1.904:-2.25,z=s===1?-2.004:1.55,h=Y+1.395
    const base=group(stat,x,h,z)
    // Konzola na koruně spirály. Stojiny podepírají uložení čepu.
    const support=group(base,0,0,0,Math.atan2(x,z))
    const depth=s===1?.438:.891
    for(const k of [-1,1]){
      box(support,m.green,k*.145,(-.337-depth)*.5,0,.044,depth-.337,.342)
    }
    box(support,m.green,0,-depth,0,.425,.078,.571,.01)
    box(base,m.green,0,-.335,0,.548,.105,.597,.028)
    for(const k of [-1,1]){
      box(base,m.green,k*.209,-.181,0,.096,.289,.461,.012)
      for(const f of [-1,1])cyl(base,m.steel,k*.209,-.247,f*.216,.036,.076,6)
    }
    const mount=group(moving,x,h,z),eye=group(moving)
    cyl(mount,m.red,0,0,.647,.183,1.202,40,'z')
    for(let d of [.054,1.184,1.275]){
      cyl(mount,m.iron,0,0,d,.222,.082,28,'z')
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        cyl(mount,m.bright,.192*sin(a),.192*cos(a),d+.051,.024,.044,6,'z')
      }
    }
    for(const k of [-1,1]){
      if(k===1)cyl(mount,m.steel,0,0,0,.077,.562,24,'x')
      for(const d of [.157,1.048])cyl(mount,m.brass,k*.192,0,d,.052,.109,6,'x')
      cyl(mount,m.bright,k*.145,.145,.631,.018,1.243,10,'z')
      cyl(mount,m.bright,k*.145,-.145,.631,.018,1.243,10,'z')
    }
    cyl(mount,m.brass,0,0,1.352,.126,.112,32,'z')
    pipe(mount,m.copper,[[.228,0,1.048],[.291,0,1.048],[.291,0,.426],[.291,-.296,.426],[.226,-.296,.236]],.021,.067)
    pipe(mount,m.steel,[[.228,0,.157],[.278,0,.157],[.278,-.32,.157],[.184,-.32,.1]],.021,.061)
    box(eye,m.green,0,-.358,0,.181,.615,.169,.02)
    cyl(eye,m.green,0,-.667,0,.134,.072,28)
    cyl(eye,m.iron,0,0,0,.123,.212,28,'x')
    cyl(eye,m.bright,0,0,0,.059,.245,6,'x')
    bake(mount,false);bake(eye,false)
    const rod=cyl(mount,m.bright,0,0,1.5,.072,1,24,'z')
    actuators.push({rod,mount,eye,s})
  }
  bake(stat,false);bake(wheel,false)
  const from=new V(),to=new V()
  // Na odnímatelném sektoru jsou čepy, lopatky i táhla. Jejich materiály
  // se zeslabují spolu s víkem. Na opačné straně zůstávají pevně vidět.
  const fades=new Map()
  function segment(obj){
    obj.traverse(o=>{
      if(!o.isMesh)return
      if(!fades.has(o.material)){
        const layer=o.material.clone()
        layer.transparent=true
        fades.set(o.material,layer)
      }
      o.material=fades.get(o.material)
    })
  }
  segment(front)
  for(const {a,pivot,pin,link} of parts)if(cos(a)>.38){
    segment(pivot);segment(pin);segment(link)
  }
  let prev=-1,previousTop=false
  function set(open,top,alpha){
    for(const mat of fades.values()){
      mat.opacity=top?1:alpha
      mat.visible=mat.opacity>.002
      mat.depthWrite=mat.opacity>.993
    }
    if(open===prev&&top===previousTop)return
    prev=open;previousTop=top
    const beta=.105+.954*open
    // Čep na kruhu leží v průsečíku kružnic. Délka každého táhla je stálá.
    const tipR=Math.hypot(R+.27*sin(beta),.27*cos(beta))
    const angle=Math.atan2(.27*cos(beta),R+.27*sin(beta))-Math.acos((tipR*tipR+1.806**2-.48**2)/(2*tipR*1.806))
    wheel.rotation.y=front.rotation.y=angle
    for(const {a,pivot,link,arm,pin} of parts){
      pivot.rotation.y=a-beta
      from.set(.27,0,0).applyQuaternion(pivot.quaternion).add(pivot.position);from.y=ry
      to.set(...polar(a+angle,1.806,ry))
      pin.position.copy(to)
      link.position.lerpVectors(from,to,.5)
      link.rotation.y=-Math.atan2(to.z-from.z,to.x-from.x)
    }
    for(const {rod,mount,eye,s} of actuators){
      const theta=angle+s*PI/2-(s<0?.161:0)
      eye.position.set(...polar(theta,1.81,mount.position.y))
      const x=eye.position.x-mount.position.x,z=eye.position.z-mount.position.z
      mount.rotation.y=eye.rotation.y=Math.atan2(x,z)
      const length=Math.hypot(x,z)-1.356
      rod.scale.y=length
      rod.position.z=1.356+length/2
    }
  }
  return {wheel,front,stat,moving,set,actuators,parts}
}

// Částice se pohybují po křivkách v soustavě stroje. V samostatném detailu
// je vztažnou soustavou samotné kolo. Rychlost stop je výuková.
function currents(root){
  const water=group(root),fixed=group(water),channels=group(water)
  const speed={value:0},load={value:1},minY={value:-20}
  function stream(parent,curves,width,spacing){
    const material=new T.ShaderMaterial({
      uniforms:{speed,load,minY,spacing:{value:spacing}},
      transparent:true,depthWrite:false,side:T.FrontSide,
      vertexShader:`
        attribute vec2 lane;
        varying vec2 uvTrack;
        varying float height;
        void main(){
          uvTrack=lane;
          height=position.y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float speed,load,spacing,minY;
        varying vec2 uvTrack;
        varying float height;
        void main(){
          if(height<minY)discard;
          float p=fract(uvTrack.x/spacing-speed-uvTrack.y*3.);
          float gain=1.-smoothstep(load,load+.06,uvTrack.y);
          float comet=smoothstep(.57,.98,p)*(1.-smoothstep(.97,1.,p));
          vec3 line=mix(vec3(.026,.413,.63),vec3(.46,.93,1.),comet);
          gl_FragColor=vec4(line,(.28+.72*comet)*gain);
          #include <colorspace_fragment>
        }`
    })
    for(let i=0;i<curves.length;i++){
      const path=new T.CatmullRomCurve3(curves[i].map(q=>new V(...q)))
      const geo=new T.TubeGeometry(path,parent===fixed?244:65,width,5,false)
      const lane=[]
      for(let j=0;j<geo.attributes.uv.count;j++)lane.push(geo.attributes.uv.getX(j)*path.getLength(),((i*7)%curves.length)/curves.length)
      geo.setAttribute('lane',new T.Float32BufferAttribute(lane,2))
      part(parent,material,geo,0,0,0)
    }
    bake(parent,false)
    for(const o of parent.children)o.renderOrder=6
  }
  const lines=[]
  for(let i=0;i<15;i++){
    const end=(i+.45)/15,turn=PI-end*TAU,f=.24+.52*(i%3)/2
    const points=[]
    for(let j=0;j<=4;j++)points.push([-6.3+j*1.575,Y+.52*sin(i*2.4),-2.906+.52*cos(i*2.4)])
    for(let j=1;j<=48;j++){
      const u=end*j/48
      const p=scroll(u,.5-i*2.4/TAU,.486)
      const feed=polar(PI-end*TAU,1.929,Y+(f-.5)*.49)
      const t=Math.max(0,1-(end-u)*17)**2
      points.push(p.map((v,k)=>lerp(v,feed[k],t)))
    }
    points.push(polar(turn-.19,1.55,Y+(f-.5)*.49),polar(turn-.31,1.17,Y+(f-.5)*.42))
    for(let j=0;j<=10;j++){
      const u=j/10,point=bladeSection(u,f,turn-.35-1.08*u)
      point[1]+=Y
      points.push(point)
    }
    // Navázání na tangentu výstupu, plynulé rozšíření proudu v savce.
    const [x,,z]=points.at(-1),angle=Math.atan2(z,x)/TAU
    for(let j=1;j<=32;j++)points.push(duct(j/32,angle-.132*(1-Math.exp(-j*.167)),.38+f*.42))
    lines.push(points)
  }
  stream(fixed,lines,.013,1.51)
  const passages=[]
  for(let i=0;i<blades;i++){
    const pts=[]
    for(let j=0;j<=36;j++){
      const u=j/36,p=bladeSection(u,.55,(i+.5)*TAU/blades)
      p[1]+=Y
      pts.push(p)
    }
    const p=pts.at(-1)
    pts.push([p[0],p[1]-.156,p[2]])
    passages.push(pts)
  }
  stream(channels,passages,.0065,.527)
  function move(dt,opening,view,spin,top){
    minY.value=top?Y-.61:-20
    speed.value=(speed.value+dt*(.636+.925*opening))%1
    load.value=opening
    fixed.visible=view!==3
    channels.visible=view===3
    channels.rotation.y=spin
  }
  return {water,move}
}
export function hydro(asset){
  const root=new T.Group()
  const metal=(color,factor=.65,rough=.34)=>plain(color,factor,rough,{side:T.DoubleSide})
  const m={
    dark:metal(0x263037,.47),charcoal:metal(0x17232c,.4),slate:metal(0x526d7c,.47,.38),
    green:metal(0x336863,.4,.405),steel:metal(0x889197,.78,.34),bright:metal(0xc9cdcf,.84,.231),
    iron:metal(0x444c50,.72,.345),lamination:metal(0x777e81,.76,.44),wire:metal(0xb9653a,.7,.312),
    insulator:metal(0x422924,.17,.48),tape:metal(0xcca473,.1,.56),slot:metal(0x1d2123,.48),
    copper:metal(0xd67a46,.75,.299),gold:metal(0xcea368,.62),section:metal(0xa6a198,.59),
    brass:metal(0xc69b59,.67,.316),cut:metal(0xe4aa74,.53),red:metal(0x943d32,.42),
    vermilion:metal(0x873930,.45,.372),darkred:metal(0x582724,.48),lining:metal(0x32424a,.45,.4),
    skin:plain(0x873930,.23,.27,{transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide})
  }
  m.suctionSkin=m.slate.clone();m.coverSkin=m.green.clone()
  const covers=[m.suctionSkin,m.coverSkin,m.skin]
  for(const mat of covers){mat.transparent=true;mat.depthWrite=false}
  const a=generator(root,m,rim,fasteners),b=casing(root,m),runner=francis(root,asset),d=distributor(root,m),flow=currents(root)
  const selection=new Map()
  for(const [object,key] of [...a.selections,[runner,'wheel'],[d.moving,'guide'],[d.wheel,'servo'],[d.front,'servo'],[d.stat,'servo'],...d.actuators.flatMap(({mount,eye})=>[[mount,'servo'],[eye,'servo']]),[b.shell,'scroll'],[b.lip,'guide'],[b.pipework,'scroll'],[b.throat,'draft']]){
    object.traverse(o=>{if(o.isMesh){o.userData.lesson=key;selection.set(o,key);o.receiveShadow=true}})
  }
  const selectable=[...selection.keys()]
  let spin=0
  for(const o of selectable)o.castShadow=true
  function update(dt,{view,opening,running,paused,opacity,water,top=false,mode='section',lift=0,visual=opacity}){
    const all=view!==3
    opacity=visual
    runner.visible=view!==1
    const alpha=view===3?opacity:1
    runner.userData.band.visible=alpha>.002
    for(const o of runner.userData.band.children){
      o.material.opacity=alpha
      o.castShadow=alpha>.58
      o.material.depthWrite=alpha>.84
    }
    d.wheel.visible=d.stat.visible=d.moving.visible=b.lip.visible=b.shell.visible=b.front.visible=b.pipework.visible=all&&runner.visible
    b.elbow.visible=b.throat.visible=all&&runner.visible&&!top
    d.front.visible=all&&runner.visible
    if(top){b.lip.visible=false;b.front.visible=false}
    for(const mat of covers){
      mat.opacity=opacity;mat.visible=opacity>.001
      mat.depthWrite=opacity>.995
    }
    d.set(opening,top,opacity)
    // 375 ot/min ÷ 50 = 7,5 ot/min ve studijní animaci.
    if(running&&!paused)spin=(spin-dt*TAU*375/60/50)%TAU
    runner.rotation.y=spin
    a.set(view,mode,lift,spin,top)
    flow.water.visible=water&&running&&runner.visible
    if(flow.water.visible)flow.move(paused?0:dt,opening,view,spin,top)
  }
  return {root,update,runner,generator:a,selectable,rotor:a.rotor,shaft:a.shaft,distributor:d}
}
