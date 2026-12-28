import * as T from 'three'
import {group,part,box,cyl,pipe,ring,bake,TAU} from '../engine/parts.js'

const {sin,cos,PI}=Math
const center=.68, poles=16, slotCount=144, pitch=TAU/slotCount, cut=pitch*25.5
const radial=(a,r,y)=>[sin(a)*r,y,cos(a)*r]

// Duplikáty pólů a drážek sdílejí geometrii. Pro řez se vynechá celý přední sektor.
function array(parent,template,angles){
  for(const src of template.children){
    const copies=new T.InstancedMesh(src.geometry,src.material,angles.length)
    const matrix=new T.Matrix4()
    angles.forEach((a,i)=>copies.setMatrixAt(i,matrix.makeRotationY(a)))
    parent.add(copies)
  }
}
function roundedPath(w,h,d){
  const pts=[]
  for(let i=0;i<4;i++){
    const x=i===0||i===3?w:-w,y=i<2?h:-h
    for(let k=0;k<=5;k++){
      const a=(i+k/5)*PI/2
      pts.push(new T.Vector2(x+cos(a)*d,y+sin(a)*d))
    }
  }
  return pts
}
function extrusion(p,m,shape,z,depth,b=.003){
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:9})
  return part(p,m,geo,0,0,z)
}
function shoeShape(){
  const s=new T.Shape()
  s.moveTo(-.45,3.051)
  s.lineTo(-.49,3.10)
  for(let k=-13;k<=13;k++){
    const x=k*.037
    s.lineTo(x,Math.sqrt(3.233**2-x*x)-.012*(k/13)**4)
  }
  s.lineTo(.49,3.10);s.lineTo(.45,3.051);s.closePath()
  return s
}
// Čelní plocha pólu kopíruje vrtání statoru. Měděné tyče jsou zapuštěné
// do nástavce. Z čel vystupují do dvou zkratovacích pásů.
function fieldPole(m){
  const core=new T.Group(),coil=new T.Group(),shoe=new T.Group()
  box(core,m.iron,0,center,2.822,.498,1.48,.46,.02)
  box(core,m.dark,0,center,2.612,.786,1.74,.043,.017)
  for(const s of [-1,1]){
    box(core,m.steel,s*.188,center,2.57,.108,1.49,.109,.01)
    box(core,m.insulator,0,center+s*.742,2.836,.45,.012,.405)
    for(const x of [-.145,.145])cyl(core,m.bright,x,center+s*.76,2.86,.033,.036,6)
  }
  for(const [z,d,mat] of [[2.643,.014,m.insulator],[3.033,.013,m.insulator],...Array.from({length:14},(_,i)=>[2.663+i*.026,.0205,i%2?m.copper:m.wire])]){
    const shape=new T.Shape(roundedPath(.188,.68,.197))
    shape.holes.push(new T.Path(roundedPath(.188,.68,.079).reverse()))
    extrusion(coil,mat,shape,z,d,.0018).position.y=center
  }
  for(const s of [-1,1]){
    const z=s===1?3.008:2.673
    box(coil,m.copper,s*.342,center+.824,z,.239,.074,.035,.01)
    cyl(coil,m.steel,s*.423,center+.824,z,.04,.05,12,'z')
    cyl(coil,m.bright,s*.423,center+.824,z+.031,.028,.027,6,'z')
  }
  const cheek=group(shoe,0,center,0);cheek.rotation.x=PI/2
  extrusion(cheek,m.iron,shoeShape(),-.76,1.52,.005)
  for(const s of [-1,1]){
    extrusion(cheek,m.steel,shoeShape(),s*.788-.019,.038,.004)
    const band=group(shoe,0,center+s*.831,0)
    for(let j=-4;j<=4;j++){
      const a=j*.031
      const bar=group(shoe,0,0,0,a)
      cyl(bar,m.copper,0,center,3.204,.019,1.713,12)
      cyl(bar,m.gold,0,center+s*.861,3.204,.022,.012,10)
      if(s>0)box(bar,m.slot,0,center,3.2322-.012*(j/4.8)**4,.011,1.507,.002)
    }
    const slab=group(band);slab.rotation.x=PI/2
    const arc=new T.Shape()
    arc.absarc(0,0,3.223,PI/2-.138,PI/2+.138,false)
    arc.absarc(0,0,3.15,PI/2+.138,PI/2-.138,true);arc.closePath()
    extrusion(slab,m.copper,arc,-.017,.034,.003)
    for(let j=-2;j<=2;j++){
      cyl(shoe,m.bright,j*.17,center+s*.826,3.107,.024,.038,6)
    }
  }
  return [core,coil,shoe].map(o=>bake(o,false))
}
// Obdélníkový průřez tyče sleduje křivku ve válcových souřadnicích.
// Přímé části jsou ve dvou hloubkách drážky, čela obcházejí sousední tyče.
function conductor(p,m,pts){
  const path=pts.map(([a,r,y])=>new T.Vector3(...radial(a,r,y)))
  const xyz=[],idx=[]
  for(let i=0;i<pts.length;i++){
    const t=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    const n=new T.Vector3(sin(pts[i][0]),0,cos(pts[i][0]))
    const v=n.clone().cross(t).normalize(),u=t.clone().cross(v).normalize()
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const q=path[i].clone().addScaledVector(u,x*.031).addScaledVector(v,y*.0195)
      xyz.push(q.x,q.y,q.z)
    }
    if(i)for(let k=0;k<4;k++){
      const a=i*4+k,b=i*4+(k+1)%4
      idx.push(a-4,b-4,a,a,b-4,b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx)
  const flat=g.toNonIndexed();flat.computeVertexNormals()
  part(p,m,flat,0,0,0)
}
function statorBar(m){
  const q=new T.Group()
  const end=s=>[[0,3.317,.71],[0,3.317,.85],[.003,3.322,.906],[.013,3.329,.949],
    [.074,3.35,1.11],[.145,3.373,1.26],[.161,3.387,1.278],[.171,3.428,1.297],
    [.177,3.482,1.293],[.183,3.517,1.27],[.207,3.526,1.211],[.293,3.48,1.014],
    [.333,3.44,.925],[.345,3.419,.878],[.349066,3.41,.822],[.349066,3.41,.71]]
     .map(([a,r,h])=>[a,r,center+s*h])
  conductor(q,m.wire,[...end(1).reverse(),...end(-1)])
  // Vývody jsou přeloženy přes osm drážek v modelovém statoru.
  for(const s of [-1,1]){
    const tie=group(q,0,0,0,.172)
    box(tie,m.insulator,0,center+s*1.286,3.435,.055,.064,.095,.006)
    box(q,m.tape,0,center+s*.845,3.32,.055,.083,.086)
  }
  return bake(q,false)
}

export function generator(root,m,rim,fasteners){
  const wall=group(root),statorBack=group(wall),statorFront=group(wall),rotor=group(root)
  const shaft=group(root),bearing=group(root),lower=group(root),guide=group(root),upper=group(root)
  const pole=group(root),samples=fieldPole(m),coolers=[],leads=[]
  const spinAngles=Array.from({length:poles},(_,i)=>TAU*i/poles)
  const back=TAU-2*cut
  const head=group(rotor),polesOnRim=group(rotor),windings=group(statorBack)
  const angles=Array.from({length:slotCount},(_,i)=>i*pitch)
  const tooth=new T.Group()
  for(let i=0;i<10;i++){
    const y=center+(i-4.5)*.148
    box(tooth,m.lamination,0,y,3.369,.086,.137,.224)
    box(tooth,m.iron,0,y-.06,3.368,.083,.005,.226)
  }
  box(tooth,m.slot,.071,center,3.27,.051,1.479,.025)
  bake(tooth,false)
  const bars=statorBar(m)
  for(const [mount,start,span,front] of [[statorBack,cut,back,false],[statorFront,-cut,cut*2,true]]){
    const body=group(mount),cooling=group(mount)
    coolers.push(cooling)
    for(let i=0;i<10;i++){
      const y=center+(i-4.5)*.148
      rim(body,m.lamination,3.467,4.044,y,.137,start,span)
      if(!front)for(const a of [-cut,cut]){
        const end=group(body,0,0,0,a)
        box(end,m.section,0,y,3.76,.006,.136,.57)
        for(let l=-2;l<=2;l++)box(end,m.iron,0,y+l*.024,3.76,.007,.0025,.569)
      }
    }
    for(const s of [-1,1]){
      rim(body,m.steel,3.52,4.143,center+s*.795,.11,start,span)
      rim(body,m.green,4.01,4.639,center+s*.915,.116,start,span)
      rim(body,m.brass,3.582,3.608,center+s*1.126,.05,start,span)
      rim(body,m.insulator,3.557,3.571,center+s*1.217,.04,start,span)
    }
    rim(body,m.green,4.078,4.16,center,1.731,start,span)
    rim(body,m.green,4.12,4.51,center,.069,start,span)
    for(let i=0;i<36;i++){
      const a=TAU*i/36
      if((cos(a)>cos(cut))!==front)continue
      const b=group(body,0,0,0,a)
      box(b,m.green,0,center,4.349,.073,1.77,.398)
      box(b,m.green,0,center,4.549,.236,1.786,.063)
      for(const s of [-1,1]){
        box(b,m.green,0,center+s*1.054,4.347,.391,.174,.525,.021)
        box(b,m.iron,0,center+s*.979,3.798,.046,.069,.419)
        box(b,m.insulator,0,center+s*1.12,3.599,.079,.161,.075)
        for(let x of [-.12,.12]){
          cyl(b,m.bright,x,center+s*1.161,4.343,.045,.072,6)
          cyl(b,m.steel,x,center+s*.881,3.865,.045,.061,6)
        }
      }
      if(i%3===0){
        const radiator=group(cooling,0,0,0,a)
        box(radiator,m.dark,0,center,4.805,.735,1.81,.283,.03)
        for(let k=-9;k<=9;k++)box(radiator,m.steel,0,center+k*.084,4.954,.677,.022,.052)
        for(const x of [-.409,.409]){
          cyl(radiator,m.green,x,center,4.846,.068,1.949,16)
          for(const y of [-.21,1.56])cyl(radiator,m.steel,x,y,4.846,.092,.046,16)
        }
      }
    }
    bake(body,false);bake(cooling,false)
    array(mount,tooth,angles.filter(a=>(cos(a)>cos(cut))===front))
    const bundle=front?group(statorFront):windings
    leads.push(bundle)
    array(bundle,bars,angles.filter(a=>(a<cut||a+8*pitch>TAU-cut)===front).map(a=>a+.5*pitch))
  }
  // Nosná hvězdice z profilovaných plechů se skutečnými odlehčovacími otvory.
  const spider=group(head)
  for(let i=0;i<8;i++){
    const q=group(spider,0,0,0,i*PI/4)
    const web=group(q,0,center,0);web.rotation.y=-PI/2
    const side=new T.Shape()
    side.moveTo(.68,-.666);side.lineTo(2.384,-.562);side.lineTo(2.384,.562);side.lineTo(.68,.666);side.closePath()
    for(const [x,r] of [[1.207,.272],[1.916,.22]]){
      const hole=new T.Path();hole.absarc(x,0,r,0,TAU,true);side.holes.push(hole)
      ring(q,m.steel,0,center,x,r,.032,'x',32)
    }
    extrusion(web,m.green,side,-.053,.106,.011)
    for(const s of [-1,1]){
      box(q,m.green,0,center+s*.624,1.5,.436,.082,1.623,.017).rotation.x=.062*s
      box(q,m.steel,0,center+s*.557,2.214,.473,.079,.244,.012)
      for(const x of [-.139,.139])cyl(q,m.bright,x,center+s*.649,2.208,.044,.094,6)
    }
    box(q,m.green,0,center,2.243,.438,1.109,.117,.016)
  }
  rim(spider,m.green,.37,.764,center,1.458)
  for(const s of [-1,1]){
    rim(spider,m.steel,.371,.929,center+s*.75,.132)
    fasteners(spider,m.bright,20,.842,center+s*.825,.048)
    rim(spider,m.steel,2.204,2.615,center+s*.72,.089)
    fasteners(spider,m.bright,48,2.435,center+s*.786,.043)
    rim(spider,m.iron,1.971,2.24,center+s*.81,.046)
    for(let j=0;j<48;j++){
      const q=group(spider,0,0,0,TAU*j/48)
      box(q,m.steel,0,center+s*.885,2.116,.016,.143,.302).rotation.y=.46
    }
    rim(spider,m.steel,1.983,2.225,center+s*.965,.027)
  }
  for(let j=0;j<9;j++)rim(spider,m.iron,2.286,2.606,center+(j-4)*.151,.143)
  for(const a of spinAngles){
    const tie=group(spider,0,0,0,a+PI/16)
    box(tie,m.wire,0,center+.85,2.654,.232,.029,.052,.009)
    box(tie,m.insulator,0,center+.804,2.563,.086,.111,.201,.01)
    for(let j=-1;j<=1;j++)cyl(tie,m.bright,0,center+.439*j,2.619,.037,.046,6,'z')
  }
  bake(spider,false)
  for(let k=0;k<samples.length;k++){
    const piece=group(polesOnRim);piece.userData.lesson=['core','field','damper'][k]
    array(piece,samples[k],spinAngles)
    samples[k].position.z=-2.9
    pole.add(samples[k])
  }

  // Hřídel se dělí ve spojce. Samostatný pohled na turbínu končí u příruby.
  const spindle=group(shaft),turbine=group(shaft)
  for(const [p,base,y,s] of [[spindle,3.151,-2.36,1],[turbine,-4.923,-2.55,-1]]){
    cyl(p,m.bright,0,(base+y)/2,0,.37,Math.abs(base-y),96)
    rim(p,m.steel,.28,.671,y,.184)
    rim(p,m.iron,.356,.428,y+s*.148,.115)
    rim(p,m.bright,.411,.665,y-s*.092,.008)
    for(let i=0;i<16;i++){
      const q=group(p,0,0,0,i*TAU/16)
      cyl(q,m.iron,0,y+s*.105,.552,.065,.028,16)
      cyl(q,m.bright,0,y+s*.151,.552,.056,.078,6)
      cyl(q,m.steel,0,y+s*.2,.552,.035,.033,14)
    }
  }
  for(const [p,y] of [[spindle,2.77],[spindle,-.977],[turbine,-4.062]]){
    rim(p,m.iron,.365,.424,y,.401)
    for(const s of [-1,1])rim(p,m.bright,.366,.438,y+s*.199,.035)
  }
  rim(spindle,m.bright,.366,.941,2.511,.159)
  rim(spindle,m.iron,.367,.599,2.604,.065)
  fasteners(spindle,m.steel,16,.763,2.606,.041)
  // V horní hvězdě je společné axiální a vodicí ložisko.
  for(const [part,y,top] of [[upper,2.77,true],[lower,-.977,false],[guide,-4.062,false]]){
    const R=top?1.084:.755, span=TAU-1.94
    rim(part,m.brass,.428,.534,y,.254,.97,span)
    rim(part,m.iron,.536,.591,y,.306,.97,span)
    rim(part,m.green,.586,R,y,.344,.97,span)
    for(const s of [-1,1]){
      rim(part,m.green,.493,R+.037,y+s*.19,.053,.97,span)
      rim(part,m.steel,.431,.505,y+s*.193,.049,.97,span)
      fasteners(part,m.bright,24,R-.056,y+s*.225,.029,.97)
    }
    for(const a of [-1.25,1.25]){
      const q=group(part,0,0,0,a)
      cyl(q,m.steel,0,y,R+.025,.064,.115,6,'z')
      pipe(q,m.copper,[[0,y,R+.08],[0,y,R+.225],[0,y-.586,R+.225],[0,y-.586,R-.105]],.024,.103)
    }
  }
  rim(guide,m.green,.468,.699,-4.41,.299,.97,TAU-1.94)
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    if(cos(a)>.61)continue
    rim(upper,m.gold,.534,.924,2.376,.093,a-.192,.384)
    cyl(upper,m.steel,...radial(a,.72,2.264),.104,.148,18)
  }
  rim(upper,m.green,.47,1.105,2.128,.168,.97,TAU-1.94)
  rim(upper,m.green,.988,1.07,2.405,.437,.97,TAU-1.94)
  for(const [bracket,y,s] of [[upper,2.211,1],[lower,-.99,-1]]){
    const mat=s>0?m.red:m.green
    for(let i=2;i<=10;i++){
      const q=group(bracket,0,0,0,i===2?7*PI/18:i===10?-7*PI/18:i*PI/6)
      box(q,mat,0,y,2.57,.087,.417,3.283)
      for(const d of [-1,1]){
        box(q,mat,0,y+d*.214,2.582,.37,.056,3.287,.014)
        for(let x of [-.118,.118])for(let z of [1.223,3.965,4.158])
          cyl(q,m.bright,x,y+d*.254,z,.033,.055,6)
      }
      for(const z of [1.315,2.404,3.746,4.149])box(q,mat,0,y,z,.299,.402,.035)
      box(q,mat,0,(y+center+s*1.14)/2,4.286,.453,Math.abs(y-center-s*1.14)+.13,.345,.015)
      box(q,m.iron,0,center+s*1.157,4.291,.611,.074,.474,.01)
    }
    rim(bracket,mat,s>0?1.065:.752,1.155,y,.395,1.02,TAU-2.04)
    for(const d of [-1,1])rim(bracket,mat,1.013,1.285,y+d*.214,.056,1.02,TAU-2.04)
  }
  // Viditelné trubky přívodu a vracení oleje po boku nosníku.
  for(const y of [2.16,-1.035]){
    const q=group(y>0?upper:lower,0,y,0,-PI/2)
    for(let k=0;k<2;k++){
      const x=-.224-.123*k
      pipe(q,k?m.copper:m.steel,[[x,.365,.671],[x,.365,1.362],[x,0,1.54],[x,0,4.805],[x,-.59,4.805],[x,-.59,4.61]],.036,.125)
      cyl(q,m.iron,x,-.59,4.614,.06,.12,6,'z')
      for(const z of [1.622,2.932,3.96]){
        cyl(q,m.steel,x,0,z,.058,.068,8,'z')
        box(q,m.iron,-.212,0,z,.394,.033,.029)
      }
    }
  }
  const manifold=group(lower,0,-1.035,0,-PI/2)
  box(manifold,m.green,-.276,-.589,4.473,.357,.236,.241,.021)
  box(manifold,m.green,-.185,-.321,4.38,.116,.495,.16,.016)
  for(const g of [spindle,turbine,guide,lower,upper])bake(g,false)
  bearing.add(upper,lower,guide)
  const selections=[[wall,'stator'],...coolers.map(c=>[c,'cooler']),...leads.map(o=>[o,'winding']),[rotor,'rotor'],[spider,'spider'],
    ...polesOnRim.children.map(o=>[o,o.userData.lesson]),[shaft,'shaft'],[bearing,'bearing'],[upper,'thrust'],
    ...samples.map((o,i)=>[o,['core','field','damper'][i]])]
  function set(view,mode,lift,spin,top){
    const split=view===1&&mode==='section'?lift:0, main=view===0, gen=view===1
    const pair=main||gen&&mode==='section', bottom=main||view===2||view===4
    wall.visible=pair||gen&&mode==='stator'
    statorFront.visible=gen&&mode==='stator'
    rotor.visible=pair||gen&&mode==='rotor'
    pole.visible=gen&&mode==='pole'
    samples[0].position.z=-2.9-lift*.855
    samples[2].position.z=-2.9+lift*.668
    upper.visible=lower.visible=pair
    guide.visible=bottom&&!top
    spindle.visible=pair||gen&&mode==='rotor'
    turbine.visible=bottom&&!top
    wall.position.y=-1.52*split
    upper.position.y=3.487*split
    lower.position.y=-2.019*split
    rotor.position.y=spindle.position.y=1.52*split
    rotor.rotation.y=shaft.rotation.y=spin
  }
  return {wall,rotor,shaft,bearing,pole,selections,set}
}

