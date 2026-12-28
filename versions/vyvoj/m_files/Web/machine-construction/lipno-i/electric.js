import * as T from 'three'
import {group,part,box,cyl,pipe,ring,bake,TAU} from './parts.js'

// Odvozeno z hifyziko-160m/src/world/generator.js (fieldPole, conductor,
// spider a array). Rozměry jsou v metrech. Všechna opakování sdílejí sítě.
const {sin,cos,PI,hypot}=Math
const vec=(a,r,h)=>new T.Vector3(sin(a)*r,h,cos(a)*r)
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function array(parent,template,angles,name){
  bake(template,false)
  for(const src of template.children){
    const copies=new T.InstancedMesh(src.geometry,src.material,angles.length)
    const matrix=new T.Matrix4()
    angles.forEach((a,i)=>copies.setMatrixAt(i,matrix.makeRotationY(a)))
    copies.name=name
    parent.add(copies)
  }
}
function annulus(q,m,ri,ro,y,h,n=112){
  const u=y-h/2,b=y+h/2,d=Math.min(.007,h*.14,(ro-ri)*.12)
  const pts=n<60?[[ri,u],[ro,u],[ro,b],[ri,b],[ri,u]]:[[ri,u+d],[ri+d,u],[ro-d,u],[ro,u+d],[ro,b-d],[ro-d,b],[ri+d,b],[ri,b-d],[ri,u+d]]
  return part(q,m,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n),0,0,0)
}
function extrusion(q,m,s,z,d){
  return part(q,m,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12}),0,0,z)
}
function hole(shape,x,y,r){
  const h=new T.Path()
  h.absarc(x,y,r,0,TAU,true)
  shape.holes.push(h)
}
// Uzavřený pás se dvěma obdélníkovými čely. Příčný rámec se po lomené
// prostorové křivce přenáší minimální rotací v každém vrcholu.
function conductor(p,m,path,normal,w,d){
  const xyz=[],idx=[]
  let before
  const u=normal.clone()
  for(let i=0;i<path.length;i++){
    const t=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    if(before)u.applyQuaternion(new T.Quaternion().setFromUnitVectors(before,t))
    const v=t.clone().cross(u).normalize()
    u.copy(v).cross(t).normalize()
    before=t
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const q=path[i].clone().addScaledVector(u,x*w/2).addScaledVector(v,y*d/2)
      xyz.push(q.x,q.y,q.z)
    }
    if(i)for(let k=0;k<4;k++){
      const a=i*4+k,b=i*4+(k+1)%4
      idx.push(a-4,b-4,a,a,b-4,b)
    }
  }
  const last=4*(path.length-1)
  idx.push(0,2,1,0,3,2,last,last+1,last+2,last,last+2,last+3)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx)
  const flat=g.toNonIndexed();flat.computeVertexNormals()
  return part(p,m,flat,0,0,0)
}
function fieldPole(G,m,P,lod,angles){
  const R=P.rotorR,H=P.rotorH/2,C=P.genY,root=R-.56
  const core=new T.Group(),coil=new T.Group(),shoe=new T.Group()
  box(core,m.iron,0,C,R-.355,.354,2*H-.256,.414,lod?0:.021)
  box(core,m.steel,0,C,root+.015,.635,2*H-.035,.039,lod?0:.005)
  for(const s of [-1,1]){
    box(core,m.dark,s*.134,C,root-.029,.082,2*H-.09,.079,lod?0:.006)
    box(core,m.insulator,0,C+s*(H-.122),R-.33,.36,.013,.32)
    for(const x of [-.105,.105])cyl(core,m.bright,x,C+s*(H-.102),R-.35,.026,.033,6)
  }
  // Pásková budicí cívka ovinutá kolem radiální osy. Rozteč roste
  // v přechodu na čele místo průniku několika uzavřených závitů.
  const path=[],turns=lod===0?18:lod===1?8:2,steps=lod===0?9:2
  const arc=(z,rad,i,j)=>{
    const a=PI*(i+j/steps)/2
    return new T.Vector3((i===0||i===3 ? .129 : -.129)+rad*cos(a),
      C+(i<2?1:-1)*(H-.177)+rad*sin(a),z)
  }
  const z0=root+.061,z1=R-.185
  for(let k=0;k<turns;k++){
    const z=z0+(z1-z0)*k/(turns-1)
    for(let i=0;i<4;i++)for(let j=0;j<=steps;j++)path.push(arc(z,.124,i,j))
  }
  conductor(coil,m.copper,path,new T.Vector3(0,0,1),.84*(z1-z0)/(turns-1),.108)
  for(const z of [root+.039,R-.168]){
    const shape=new T.Shape()
    for(const rad of [.184,.064]){
      const points=[]
      for(let i=0;i<4;i++)for(let j=0;j<=steps;j++){
        const v=arc(z,rad,i,j)
        points.push(new T.Vector2(v.x,v.y))
      }
      if(rad>.1)shape.setFromPoints(points)
      else shape.holes.push(new T.Path(points.reverse()))
    }
    extrusion(coil,m.insulator,shape,z-.006,.012)
  }
  // Líc nástavce je obloukový s mírným odlehčením u krajů.
  const face=x=>Math.sqrt(R*R-x*x)-.008*(x/.354)**4
  const section=new T.Shape()
  section.moveTo(-.302,R-.153);section.lineTo(-.354,R-.101)
  for(let j=-12;j<=12;j++){const x=.0295*j;section.lineTo(x,face(x))}
  section.lineTo(.354,R-.101);section.lineTo(.302,R-.153);section.closePath()
  const bars=list(9,i=>(i-4)*.073)
  if(lod===0)for(const x of bars)hole(section,x,face(x)-.025,.014)
  const cheek=group(shoe,0,C,0);cheek.rotation.x=PI/2
  const count=lod===0?6:1
  const pack=(2*H-.04)/count
  for(let i=0;i<count;i++){
    const z=-H+.02+i*pack
    extrusion(cheek,m.steel,section,z+.011,pack-.022)
    if(i&&lod===0)box(shoe,m.dark,0,C-z,R-.105,.561,.022,.09)
  }
  if(lod===0)for(const x of bars){
    const z=face(x)-.025
    cyl(shoe,m.copper,x,C,z,.013,2*H+.018,12)
    box(shoe,m.iron,x,C,z+.024,.008,2*H-.06,.001)
    for(const s of [-1,1])cyl(shoe,m.brass,x,C+s*(H+.013),z,.016,.011,10)
  }
  for(const s of [-1,1]){
    for(let k=-2;k<=2;k++)cyl(shoe,m.bright,.123*k,C+s*(H-.012),R-.095,.018,.036,6)
    conductor(shoe,m.copper,list(17,j=>vec((j-8)*.017,R-.031,C+s*(H-.009))),
      new T.Vector3(0,1,0),.032,.051)
  }
  // Vývody jsou na protilehlých koncích dlouhé strany. Obousměrné
  // připojení sousedních pólů zajišťuje střídání jejich polarity.
  for(const [k,v] of [path[0],path.at(-1)].entries()){
    const s=k?-1:1
    box(coil,m.copper,.296,C+s*(H-.177),v.z,.107,.041,.013,.003)
    cyl(coil,m.bright,.347,C+s*(H-.177),v.z,.014,.017,6,'x')
  }
  array(G.poles,core,angles,'Jádro a klíny')
  array(G.poles,shoe,angles,'Nástavec a tlumicí klec')
  array(G.field,coil,angles,'Budicí pás')
  const links=group(G.field)
  links.name='Spojky buzení'
  for(let i=0;i<angles.length;i++){
    const s=i%2?1:-1,z=s>0?z0:z1
    const a=angles[i]+Math.atan2(.329,z),b=a+TAU/P.poles
    const rr=hypot(z,.329),y=C+s*(H-.177)
    const pts=[vec(a,rr,y),vec(a,rr,C+s*(H+.048)),...list(11,j=>vec(a+(b-a)*j/10,rr,C+s*(H+.103))),vec(b,rr,C+s*(H+.048)),vec(b,rr,y)]
    if(i<angles.length-1){
      conductor(links,m.wire,pts,new T.Vector3(cos(a),0,-sin(a)),.03,.024)
      const q=group(links,0,0,0,(a+b)/2)
      box(q,m.tape,0,C+s*(H+.103),rr,.069,.049,.043,.005)
      box(q,m.insulator,0,C+s*(H+.035),rr,.042,.101,.038)
      box(q,m.steel,0,C+s*(H-.012),rr,.058,.019,.127)
      cyl(q,m.bright,0,C+s*H,rr-.042,.014,.026,6)
    }else{
      for(const az of [a,b])conductor(links,m.wire,[vec(az,rr,y),vec(az,rr,C+H+.192),vec(az,.50,C+H+.192),vec(az,P.shaftR,C+H+.19)],vec(az,1,0),.034,.024)
    }
  }
  bake(links,false)
  return {turns,links,stripTriangles:(path.length-1)*8+4}
}
function spider(G,m,P,lod){
  const R=P.rotorR,H=P.rotorH/2,C=P.genY,root=R-.56
  const hub=group(G.rotor)
  annulus(hub,m.lightGreen,P.shaftR,.705,C,2*H-.29)
  const n=lod===0?17:4
  const h=(2*H-.1)/n
  for(let i=0;i<n;i++)annulus(hub,m.iron,root-.391,root,C-H+.05+h*(i+.5),h-.004,lod?64:112)
  const spoke=new T.Group(),web=group(spoke,0,C,0)
  web.rotation.y=-PI/2
  const shape=new T.Shape()
  shape.moveTo(.68,-H+.21);shape.lineTo(root-.366,-H+.27)
  shape.lineTo(root-.366,H-.27);shape.lineTo(.68,H-.21);shape.closePath()
  if(lod<2)for(const y of [-.64,0,.64])hole(shape,1.076,y,.233)
  extrusion(web,m.lightGreen,shape,-.045,.09)
  box(spoke,m.lightGreen,0,C,root-.41,.353,2*H-.42,.063)
  for(const s of [-1,1]){
    box(spoke,m.lightGreen,0,C+s*(H-.24),1.07,.293,.074,.782,.009).rotation.x=.075*s
    annulus(hub,m.steel,P.shaftR,.82,C+s*(H-.087),.116)
    annulus(hub,m.steel,root-.427,root,C+s*(H-.025),.051)
    annulus(hub,m.lightGreen,root-.535,root-.229,C+s*(H+.135),.025)
    annulus(hub,m.lightGreen,root-.535,root-.229,C+s*(H+.012),.029)
    box(spoke,m.lightGreen,0,C+s*.35,1.08,.22,.025,.78)
    for(let k=0;k<2;k++){
      const q=group(spoke,0,0,0,k*PI/8)
      for(const x of [-.11,.11]){
        cyl(q,m.bright,x,C+s*(H-.009),.619,.041,.045,6)
        cyl(q,m.bright,x,C+s*(H+.027),root-.126,.029,.052,6)
      }
    }
    for(let k=0;k<5;k++){
      const q=group(spoke,0,0,0,k*TAU/40)
      box(q,m.steel,0,C+s*(H+.072),root-.38,.012,.109,.288).rotation.y=.49*s
    }
  }
  bake(hub,false)
  array(G.rotor,spoke,list(8,i=>i*PI/4),'Radiální nosník a ventilátor')
}

// Šest fázových pásů na elektrickou periodu, krok 8 z 9.
// Kladné pásy se procházejí zevnitř ven, záporné opačně.
function connectionTable(P){
  const q=P.slots/(3*P.poles)
  const belts=['U+','W−','V+','U−','W+','V−']
  const winding=list(P.slots,i=>{
    const belt=belts[Math.floor(i/q)%6]
    return {inner:i,outer:(i+P.pitch)%P.slots,phase:belt[0],sign:belt[1]==='+'?1:-1,star:Math.floor(2*i/P.slots)}
  })
  const branches=[]
  for(let star=0;star<2;star++)for(const phase of 'UVW'){
    const order=[]
    for(let i=star*P.slots/2;i<(star+1)*P.slots/2;i+=q){
      if(winding[i].phase!==phase)continue
      const group=winding.slice(i,i+q)
      order.push(...(group[0].sign>0?group:group.reverse()))
    }
    branches.push({star,phase,order})
  }
  return {winding,branches}
}
function windingAndCore(G,m,P,lod,branches){
  const C=P.genY,H=P.rotorH/2,r=P.rotorR+P.gap,step=TAU/P.slots
  const p=step*P.pitch,angles=list(P.slots,i=>i*step)
  const stack=group(G.stator),tooth=new T.Group()
  const pieces=lod===0?18:lod===1?7:2
  const pack=2*H/pieces
  const inner=r+.063,outer=r+.14
  const toothWidth=2*r*Math.tan(step/2)-.049
  for(let i=0;i<pieces;i++){
    const y=C-H+pack*(i+.5)
    annulus(stack,m.lamination,r+.187,2.978,y,pack-.01,lod?72:144)
    box(tooth,m.lamination,0,y,r+.094,toothWidth,pack-.01,.188)
    if(!lod)box(tooth,m.dark,0,y+.016,r+.001,toothWidth,.002,.002)
  }
  const slot=group(tooth,0,0,0,step/2)
  box(slot,m.slot,0,C,r+.011,.048,H*2,.013)
  if(!lod){
    for(const x of [-.022,.022])box(slot,m.tape,x,C,r+.103,.003,2*H+.096,.166)
    box(slot,m.insulator,0,C,r+.1015,.044,2*H+.096,.012)
  }
  for(const s of [-1,1]){
    annulus(stack,m.steel,r+.191,3.051,C+s*(H+.047),.093)
    annulus(stack,m.insulator,r+.205,r+.224,C+s*(H+.253),.037)
    annulus(stack,m.lightGreen,r+.225,r+.263,C+s*(H+.253),.047)
    box(tooth,m.steel,0,C+s*(H+.021),r+.109,.031,.042,.163)
  }
  bake(stack,false)
  array(G.stator,tooth,angles.map(a=>a-step/2),'Zub a izolace drážky')
  // Stejná délka zakřivených půlcívek, přeložení mezi dvěma
  // radiálními hladinami pouze na vrcholu čela.
  const ends=(s,k)=>{
    const end=[[0,.015],[0,.102],[.011,.146],[.037,.186],[.119,.247],[.39,.443],[.441,.482],[.476,.5],[.50,.505]]
    return end.map(([f,h])=>vec((k?1-f:f)*p,k?outer:inner,C+s*(H+h)))
  }
  const path=[...ends(1,0).reverse(),...ends(-1,0).slice(0,-2),
    ...list(9,j=>{
      const a=j*PI/8
      return vec(p*(.5-.038*cos(a)),(outer+inner)/2-(outer-inner)*cos(a)*(1+.5*sin(a)**2)/2,C-H-.493-.049*sin(a))
    }),...ends(-1,1).reverse().slice(2),...ends(1,1)]
  const bar=new T.Group()
  conductor(bar,m.wire,path,vec(p/2,1,0),.032,.032)
  for(const s of [-1,1]){
    box(bar,m.tape,0,C+s*(H+.057),inner,.042,.052,.045,lod?0:.003)
    const b=group(bar,0,0,0,p)
    box(b,m.tape,0,C+s*(H+.057),outer,.042,.052,.045,lod?0:.003)
  }
  const splice=group(bar,0,0,0,p/2)
  box(splice,m.tape,0,C-H-.538,(inner+outer)/2,.048,.052,.048,lod?0:.004)
  for(const rad of [inner,outer])box(splice,m.copper,0,C+H+.519,rad,.036,.041,.039,lod?0:.004)
  array(G.winding,bar,angles,'Dvouvrstvá cívka')
  const ties=new T.Group()
  for(const s of [-1,1]){
    box(ties,m.tape,0,C+s*(H+.253),r+.19,.04,.063,.036,lod?0:.003)
    box(ties,m.steel,0,C+s*(H+.184),r+.255,.044,.18,.04)
    cyl(ties,m.bright,0,C+s*(H+.29),r+.247,.025,.031,6)
  }
  array(G.winding,ties,list(48,i=>i*TAU/48),'Vyvázání čel')
  const connectors=group(G.winding)
  // Na každé větvi se střídají třícívkové skupiny. Krátké můstky
  // přecházejí mezi vrstvami, spojky pólových skupin mají šest drah.
  const cy=C+H+.548,top=cy+.071
  const terminal=(c,start)=>{
    const b=(c.sign>0)===start
    return {a:(c.inner+P.pitch/2)*step,r:b?inner:outer,inside:b}
  }
  const ins=[m.orange,m.white,m.red]
  for(const {order,phase,star} of branches){
    const phi='UVW'.indexOf(phase)
    for(let i=1;i<order.length;i++){
      const u=terminal(order[i-1],false),v=terminal(order[i],true)
      const short=u.inside!==v.inside
      if(short)conductor(connectors,m.copper,[vec(u.a,u.r,cy-.025),vec(u.a,u.r,cy),vec(v.a,v.r,cy),vec(v.a,v.r,cy-.025)],new T.Vector3(1,0,0).applyAxisAngle(new T.Vector3(0,1,0),u.a),.019,.021)
      else{
        const track=u.inside?inner-.055-phi*.037:outer+.055+phi*.037
        const bridge=[vec(u.a,u.r,cy-.024),vec(u.a,u.r,cy+.014),vec(u.a,track,cy+.014),
          ...list(lod?7:19,j=>vec(u.a+(v.a-u.a)*j/(lod?6:18),track,top)),
          vec(v.a,track,cy+.014),vec(v.a,v.r,cy+.014),vec(v.a,v.r,cy-.024)]
        conductor(connectors,m.wire,bridge,vec(u.a,1,0),.021,.021)
        const support=group(connectors,0,0,0,(u.a+v.a)/2)
        box(support,ins[phi],0,top,track,.048,.032,.031)
      }
    }
    for(const first of [true,false]){
      const u=terminal(first?order[0]:order.at(-1),first)
      const rail=first?phi:3+star,h=C+H+.228+rail*.061
      const rOut=2.774
      // Tři společné fázové přípojnice a dva samostatné uzly.
      conductor(connectors,first?ins[phi]:m.dark,[vec(u.a,u.r,cy-.024),vec(u.a,u.r,cy+.014),vec(u.a,rOut,cy+.014),vec(u.a,rOut,h),vec(u.a,2.85,h)],vec(u.a,1,0),.024,.024)
    }
  }
  for(let k=0;k<5;k++)annulus(connectors,k<3?ins[k]:m.dark,2.839,2.861,C+H+.228+k*.061,.031)
  for(let i=0;i<12;i++){
    const support=group(connectors,0,0,0,(i+.5)*TAU/12)
    box(support,m.steel,0,C+H+.135,2.921,.083,.061,.215)
    box(support,m.insulator,0,C+H+.331,2.903,.063,.361,.071,.006)
    for(let j=0;j<5;j++)box(support,m.insulator,0,C+H+.207+j*.061,2.866,.056,.011,.067)
    cyl(support,m.bright,0,C+H+.175,2.991,.022,.038,6)
  }
  bake(connectors,false)
  return {inner,outer,path,toothWidth}
}
function terminalsAndCooling(G,m,P,lod){
  const C=P.genY,H=P.rotorH/2
  const rails=group(G.cooling)
  // Vratná a přívodní větev. Polohu děličů a přepážek volíme pro
  // ukázku toku, nikoliv jako potrubní dokumentaci Lipna.
  const manifoldY=1.915
  for(const s of [-1,1])ring(rails,m.orange,0,C+s*manifoldY,0,3.713,.054,'y',lod?72:128)
  box(rails,m.green,0,C+H-.246,-4.11,1.016,.076,.181,.009)
  for(const s of [-1,1]){
    box(rails,m.green,s*.459,C+H-.246,-3.753,.059,.074,.714)
    box(rails,m.green,s*.459,C+H-.113,-3.389,.059,.337,.073)
    box(rails,m.green,s*.459,C+H+.046,-3.317,.059,.051,.186)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.365,h=C+H+.228+i*.061
    const contact=group(rails,x,h,0)
    const z=-Math.sqrt(2.85**2-x*x)
    box(contact,m.orange,0,0,(z-4.9)/2,.032,.105,4.9+z,.006)
    cyl(contact,m.red,0,0,-3.56,.096,.211,32,'z')
    cyl(contact,m.red,0,0,-3.706,.09,.19,32,'z')
    box(contact,m.dark,0,0,-4.59,.041,.108,.216,.005)
    for(const dy of [-.032,.032])for(const dz of [-.073,.073])cyl(contact,m.bright,0,dy,-4.59+dz,.014,.056,6,'x')
    cyl(contact,m.white,0,-.196,-4.11,.049,.294)
    for(let k=0;k<4;k++)cyl(contact,m.white,0,-.119-k*.053,-4.11,.071,.021)
    box(contact,m.steel,0,-.058,-4.11,.1,.041,.116,.01)
    box(contact,m.green,0,-.384-.0305*i,-4.11,.151,.191+.061*i,.175)
    for(let k=0;k<=i;k++)box(contact,m.black,0,0,-4.27+k*.036,.036,.107,.016)
  }
  const shield=new T.Shape()
  shield.moveTo(-.583,C+H+.11);shield.lineTo(.583,C+H+.11)
  shield.lineTo(.583,C+H+.568);shield.lineTo(-.583,C+H+.568);shield.closePath()
  for(let i=0;i<3;i++){
    const x=(i-1)*.365,h=C+H+.228+i*.061
    hole(shield,x,h,.103)
    cyl(rails,m.red,x,h,-3.589,.126,.024,28,'z')
    for(let k=0;k<6;k++)cyl(rails,m.bright,x+.113*sin(k*PI/3),h+.113*cos(k*PI/3),-3.609,.011,.021,6,'z')
  }
  extrusion(rails,m.green,shield,-3.564,.034)
  for(const s of [-1,1]){
    box(rails,m.green,.554*s,C+H+.548,-3.426,.055,.04,.274)
    box(rails,m.green,.554*s,C+H+.171,-3.411,.055,.039,.306)
  }
  bake(rails,false)
  const cooler=new T.Group()
  box(cooler,m.dark,0,C,3.469,.73,2.45,.205,.018)
  for(const x of [-.389,0,.389])box(cooler,m.blue,x,C,3.543,.062,2.53,.139,.009)
  for(const s of [-1,0,1]){
    box(cooler,m.blue,0,C+1.246*s,3.535,.84,.069,.153,.009)
    if(!lod)for(const x of [-.35,-.044,.044,.35])cyl(cooler,m.bright,x,C+1.244*s,3.619,.014,.022,6,'z')
  }
  if(lod<2)for(let k=-15;k<=15;k++)box(cooler,m.steel,.023*k,C,3.577,.007,2.397,.037)
  for(const x of [-.497,.497]){
    cyl(cooler,m.orange,x,C,3.467,.061,3.384)
    const s=Math.sign(x)
    pipe(cooler,m.orange,[[x,C+s*1.692,3.467],[x,C+s*manifoldY,3.467],[x,C+s*manifoldY,3.683]],.058,.096)
    cyl(cooler,m.orange,x,C-s*1.691,3.467,.082,.041,16)
    for(const dy of [-1.17,1.17])box(cooler,m.blue,x*.686,C+dy,3.334,.049,.166,.197)
    for(const s of [-1,1]){
      cyl(cooler,m.orange,x,C+s*1.352,3.467,.104,.072)
      cyl(cooler,m.orange,x*.88,C+s*1.047,3.467,.049,.18,24,'x')
      if(!lod)for(let i=0;i<8;i++)cyl(cooler,m.bright,x+.082*sin(i*PI/4),C+s*1.352,3.467+.082*cos(i*PI/4),.011,.1,6)
    }
  }
  array(G.cooling,cooler,list(8,i=>(i+.5)*PI/4),'Vzduchový chladič a vodní potrubí')
}

function frame(G,m,P,lod,historical){
  const C=P.genY,H=(P.seatTop-P.seatBottom)/2
  // ČEZ A, demontáž dvou polovin statoru. Tvar polí podle snímku
  // modernizace. Polohu dělicí roviny volíme mimo vývody.
  const body=group(G.frame),rib=new T.Group(),panel=new T.Group()
  const color=historical?m.green:m.lightGreen
  const n=48,a=TAU/n,w=2*2.997*Math.tan(a/2)
  const rows=lod===2?3:7
  const span=2.984/rows
  const shape=new T.Shape()
  shape.moveTo(-w/2,-1.492);shape.lineTo(w/2,-1.492)
  shape.lineTo(w/2,1.492);shape.lineTo(-w/2,1.492);shape.closePath()
  if(lod===0)for(let k=0;k<rows;k++)hole(shape,0,-1.492+(k+.5)*span,.088)
  extrusion(panel,color,shape,2.992,.025).position.y=C
  array(G.frame,panel,list(n,k=>(k+.5)*a),'Pole pláště s průduchy')
  for(let i=0;i<=rows;i++)annulus(body,color,2.995,3.319,C-1.492+i*span,.021,lod?64:144)
  box(rib,color,0,C,3.164,.025,2*H-.144,.308)
  for(const s of [-1,1]){
    annulus(body,color,2.943,3.586,C+s*(H-.042),.084)
    annulus(body,color,2.92,3.318,C+s*1.562,.067)
    const end=C+s*(H-.247)
    box(rib,color,0,end,3.016,.115,.326,.065)
    box(rib,color,0,end,3.295,.096,.326,.049)
    cyl(rib,m.steel,0,C+s*(H-.095),3.19,.041,.045,12)
    cyl(rib,m.bright,0,C+s*(H-.128),3.19,.028,.034,6)
    if(lod===0&&s===1)for(const y of [1.01,0,-1.01])cyl(rib,m.bright,.021,C+y,3.205,.019,.081,6,'x')
  }
  array(G.frame,rib,list(n,k=>k*a).filter(t=>Math.abs(sin(t-PI/2))>.001&&Math.abs(t-PI)>.19),'Žebra statoru')
  // Zkrácená žebra v poli průchodek.
  for(let j=-1;j<=1;j++){
    const q=group(body,0,0,0,PI+j*a)
    box(q,color,0,C-.263,3.164,.025,2*H-.671,.308)
  }
  const pier=new T.Group()
  for(const s of [-1,1]){
    for(const x of [-.192,.192]){
      box(pier,color,x,C+s*(H-.293),3.326,.048,.419,.44)
      for(const z of [3.18,3.474]){
        cyl(pier,m.iron,x,C+s*(H-.074),z,.052,.109,16)
        cyl(pier,m.bright,x,C+s*(H-.127),z,.036,.053,6)
      }
    }
    box(pier,color,0,C+s*(H-.454),3.379,.45,.055,.155,.007)
  }
  array(G.frame,pier,list(8,i=>PI*i/4).filter(t=>t!==PI),'Kotvení kříže')
  for(const s of [-1,1]){
    const q=group(body,0,0,0,s*PI/2)
    for(const x of [-.025,.025])box(q,color,x,C,3.18,.047,2*H-.17,.329)
    for(let i=-5;i<=5;i++){
      cyl(q,m.steel,0,C+i*.352,3.201,.031,.173,14,'x')
      for(const side of [-1,1])cyl(q,m.bright,side*.063,C+i*.352,3.201,.048,.031,6,'x')
    }
  }
  bake(body,false)
}
// Siluety pro pohled přes strojovnu. Vrtání, ložné plochy a poloha
// svazků zůstávají stejné. Detailní propojení se vrátí při přepnutí LOD.
function distant(G,m,P,angles,historical){
  const C=P.genY,H=P.rotorH/2,R=P.rotorR,r=R+P.gap,n=48
  const p=new T.Group(),field=new T.Group(),links=group(G.field)
  const section=new T.Shape()
  section.moveTo(-.315,R-.147)
  for(let i=-3;i<=3;i++){
    const x=.115*i
    section.lineTo(x,Math.sqrt(R*R-x*x))
  }
  section.lineTo(.315,R-.147);section.closePath()
  const cheek=group(p,0,C,0)
  cheek.rotation.x=PI/2
  extrusion(cheek,m.steel,section,-H,2*H)
  box(p,m.iron,0,C,R-.35,.373,2*H-.25,.42)
  for(const s of [-1,1]){
    box(field,m.copper,s*.241,C,R-.35,.113,2*H-.181,.352)
    box(field,m.copper,0,C+s*(H-.09),R-.35,.54,.093,.352)
  }
  array(G.poles,p,angles,'Nástavce')
  array(G.field,field,angles,'Budicí pás')
  const color=historical?m.green:m.lightGreen
  const toothWidth=2*r*Math.tan(PI/P.slots)-.049,teeth=new T.Group()
  box(teeth,m.lamination,0,C,r+.094,toothWidth,2*H,.188)
  const wedge=group(teeth,0,0,0,PI/P.slots)
  box(wedge,m.slot,0,C,r+.013,.046,2*H,.02)
  array(G.stator,teeth,list(P.slots,i=>TAU*(i-.5)/P.slots),'Zuby')
  const yoke=group(G.stator)
  annulus(yoke,m.lamination,r+.187,2.978,C,2*H,n)
  bake(yoke,false)
  const body=group(G.frame),rotor=group(G.rotor),winding=group(G.winding)
  annulus(rotor,m.lightGreen,P.shaftR,.73,C,2*H-.055,n)
  annulus(rotor,m.iron,R-.97,R-.56,C,2*H,n)
  annulus(body,color,2.978,3.102,C,P.seatTop-P.seatBottom,n)
  annulus(winding,m.wire,r+.049,r+.166,C,2*H+.04,n)
  for(const s of [-1,1]){
    annulus(winding,m.wire,r+.045,r+.18,C+s*(H+.25),.496,n)
    annulus(winding,m.insulator,r+.178,r+.22,C+s*(H+.254),.044,n)
    annulus(body,color,2.945,3.592,(s>0?P.seatTop:P.seatBottom)-s*.042,.084,n)
    annulus(rotor,m.lightGreen,R-1.09,R-.64,C+s*(H+.052),.1,n)
  }
  for(const k of [-1,0,1])annulus(body,color,3.102,3.321,C+k*1.49,.033,n)
  for(const g of [body,winding,rotor])bake(g,false)
  const supports=new T.Group(),cooler=new T.Group(),web=new T.Group()
  box(supports,color,0,C,3.207,.048,P.seatTop-P.seatBottom-.16,.216)
  box(cooler,m.blue,0,C,3.445,.824,2.56,.228)
  box(cooler,m.dark,0,C,3.565,.691,2.427,.024)
  for(const s of [-1,1])cyl(cooler,m.orange,s*.495,C,3.467,.061,3.384,8)
  box(web,m.lightGreen,0,C,1.08,.256,2*H-.417,.752)
  array(G.frame,supports,list(24,i=>TAU*i/24),'Žebra')
  array(G.cooling,cooler,list(8,i=>(i+.5)*PI/4),'Chladiče')
  array(G.rotor,web,list(8,i=>PI*i/4),'Nosníky')
  return {links,turns:null,bars:{toothWidth}}
}
function radialBounds(root){
  let min=Infinity,max=0
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    const a=o.geometry.getAttribute('position'),v=new T.Vector3(),w=new T.Vector3()
    // Všechny instance jsou pouze pootočené kolem Y.
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
      const r=hypot(v.x,v.z)
      max=Math.max(max,r)
      // Nejbližší bod břitu zubu je zpravidla mezi vrcholy.
      if(r<min+.025){
        w.fromBufferAttribute(a,i%3===2?i-2:i+1).applyMatrix4(o.matrixWorld).sub(v)
        const f=T.MathUtils.clamp(-(v.x*w.x+v.z*w.z)/(w.x*w.x+w.z*w.z||1),0,1)
        min=Math.min(min,hypot(v.x+f*w.x,v.z+f*w.z))
      }
    }
  })
  return {min,max}
}
// Test protínání trojúhelníků izolovaných vodičů. Díky rotační symetrii
// stačí jedna cívka proti všem sousedům, kteří zasahují do jejího rozpětí.
// Kontakty na pájených spojích jsou součástí jiných sítí.
function conductorIntersections(mesh,step,neighbours,limit=Infinity){
  const pos=mesh.geometry.attributes.position
  const triangles=a=>list(Math.min(pos.count/3,limit),i=>{
    const v=list(3,j=>new T.Vector3().fromBufferAttribute(pos,i*3+j).applyAxisAngle(new T.Vector3(0,1,0),a))
    return {v,b:new T.Box3().setFromPoints(v),i}
  })
  const hit=new T.Vector3(),ray=new T.Ray()
  function pierces(s,t){
    for(let i=0;i<3;i++){
      const a=s.v[i],b=s.v[(i+1)%3]
      ray.set(a,b.clone().sub(a).normalize())
      if(ray.intersectTriangle(...t.v,false,hit)&&a.distanceTo(hit)>1e-6&&a.distanceTo(hit)<a.distanceTo(b)-1e-6)return true
    }
    return false
  }
  const first=triangles(0)
  let count=0
  for(let i=0;i<=neighbours;i++){
    const other=i?triangles(i*step):first
    for(const a of first)for(const b of other){
      if(i===0&&a.i>=b.i)continue
      if(!a.b.intersectsBox(b.b))continue
      if(a.v.some(x=>b.v.some(y=>x.distanceToSquared(y)<1e-12)))continue
      if(pierces(a,b)||pierces(b,a))count++
    }
  }
  return count
}
export function electric(G,m,P,lod=0,historical=false){
  const angles=list(P.poles,i=>TAU*i/P.poles)
  const {winding,branches}=connectionTable(P)
  let turns,links,bars,stripTriangles
  if(lod===2){
    ;({turns,links,bars}=distant(G,m,P,angles,historical))
  }else{
    ;({turns,links,stripTriangles}=fieldPole(G,m,P,lod,angles))
    spider(G,m,P,lod)
    bars=windingAndCore(G,m,P,lod,branches)
    frame(G,m,P,lod,historical)
    terminalsAndCooling(G,m,P,lod)
  }
  G.poles.userData.poles=angles.map((a,i)=>({name:'Pól '+(i+1),angle:a,polarity:i%2?'S':'N'}))
  G.winding.userData.winding=winding
  const poleSize=radialBounds(G.poles),statorSize=radialBounds(G.stator),coilSize=radialBounds(G.field)
  function singlePole(on){
    links.visible=!on
    for(const g of [G.field,G.poles])for(const mesh of g.children){
      if(mesh.isInstancedMesh)mesh.count=on?1:angles.length
    }
  }
  let collisionReport
  function collisions(){
    if(lod===2)return null
    if(!collisionReport){
      const bar=G.winding.children.find(o=>o.isInstancedMesh&&o.material===m.wire)
      const strip=G.field.children.find(o=>o.isInstancedMesh&&o.material===m.copper)
      collisionReport={
        stator:conductorIntersections(bar,TAU/P.slots,P.pitch+1),
        field:conductorIntersections(strip,TAU/P.poles,1,stripTriangles)
      }
    }
    return collisionReport
  }
  function check(){
    const slotStep=TAU/P.slots
    const slotClearance=2*(P.rotorR+P.gap)*Math.tan(slotStep/2)-bars.toothWidth-.044
    const emfs=branches.map(({order})=>order.reduce(([x,y],{sign,inner,outer})=>{
      const a=inner*slotStep*P.poles/2,b=outer*slotStep*P.poles/2
      return [x+sign*(cos(a)-cos(b)),y+sign*(sin(a)-sin(b))]
    },[0,0]))
    const residual=hypot(...emfs.reduce(([x,y],[a,b])=>[x+a,y+b],[0,0]))
    const symmetry=Math.max(...emfs.map(([x,y],i)=>hypot(x-emfs[(i+3)%6][0],y-emfs[(i+3)%6][1])))
    const gap=statorSize.min-Math.max(poleSize.max,coilSize.max)
    const matrices=G.poles.children[0]
    const positions=list(matrices.instanceMatrix.count,i=>{
      const matrix=new T.Matrix4();matrices.getMatrixAt(i,matrix)
      return Math.atan2(matrix.elements[8],matrix.elements[10])
    })
    const maxPitchError=Math.max(...positions.map((a,i)=>Math.abs(Math.atan2(sin(a-angles[i]),cos(a-angles[i])))))
    const uniqueLayer=['inner','outer'].every(k=>new Set(winding.map(c=>c[k])).size===P.slots)
    const intersections=collisions()
    const ok=!(intersections?.field||intersections?.stator)&&gap>.001&&Math.abs(gap-P.gap)<.001&&matrices.instanceMatrix.count===16&&maxPitchError<1e-6&&
      winding.every(c=>(P.slots+c.outer-c.inner)%P.slots===P.pitch)&&uniqueLayer&&
      slotClearance>0&&symmetry<1e-7&&residual<1e-7&&branches.every(b=>b.order.length===P.slots/6)
    return {ok,poles:positions.length,slots:winding.length,pitch:P.pitch,layers:2,turns,gap,slotClearance,
      maxPitchError,uniqueLayer,intersections,branchLengths:branches.map(b=>b.order.length),residual,symmetry}
  }
  return {angles,winding,branches,singlePole,check}
}
