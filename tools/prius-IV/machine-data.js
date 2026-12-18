window.MachineGeometry=T=>{
 const pi=Math.PI,pitch=2*pi/48,parts=[],V=(...v)=>new T.Vector3(...v);
 const mat=(color,metalness=.7,roughness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
 const copper=mat(0xd67135,.72,.28), silver=mat(0xe4c3a2,.79), iron=mat(0x687785,.68),liner=mat(0xefdbbd,.09);
 function part(id,name,description,dx=0){
  const object=new T.Group();object.scale.setScalar(.001);
  parts.push({id,group:'stator',object,name,description,explode:[dx,0,0]});
  return object;
 }
 const core=part('stator-core','Svazek plechů','Ve 48 drážkách leží ploché vodiče. Na jeden pól a jednu fázi připadají dvě drážky.',-.105);
 const sheets=part('slot-wall','Drážková izolace','Odděluje izolované měděné vodiče od plechů statoru.',-.048);
 const welds=part('welds','Svařované konce','Volné konce sousedních segmentů se na této straně spojí. Znázorněné dvojice ukazují princip spoje.');
 const pins=part('windings','Měděné segmenty','Každý segment spojuje dva boky vzdálené o šest drážkových roztečí. Na jedné straně je souvislý ohyb, na druhé dva volné konce.');
 const one=part('single','Jeden segment','Boky segmentu leží v drážkách 1 a 7 v sousedních radiálních vrstvách. Oba konce jsou připravené ke svaření.');
 parts.at(-1).viewOnly='coil';
 function repeat(parent,g,m,offset=0){
  const set=new T.InstancedMesh(g,m,48);
  for(let i=0;i<48;i++)set.setMatrixAt(i,new T.Matrix4().makeRotationX(i*pitch+offset));
  parent.add(set);
 }
 // Closed yoke with 48 open slot mouths
 const polar=(r,a)=>new T.Vector2(r*Math.cos(a),r*Math.sin(a));
 const pts=[];
 for(let i=0;i<48;i++){
  const a=i*pitch,corner=(r,z)=>new T.Vector2(r,z).rotateAround(new T.Vector2(),a);
  pts.push(corner(70.9,-1.15),corner(72.6,-1.15),corner(73.3,-2.53),corner(94.8,-2.53),
           corner(94.8,2.53),corner(73.3,2.53),corner(72.6,1.15),corner(70.9,1.15));
  for(let j=1;j<5;j++)pts.push(polar(70.91,a+.0162+(pitch-.0324)*j/5));
 }
 const sh=new T.Shape();sh.absarc(0,0,107.57,0,2*pi,false);
 const inside=new T.Path(pts);inside.closePath();sh.holes.push(inside);
 const g=new T.ExtrudeGeometry(sh,{depth:59.69,curveSegments:160,bevelEnabled:false});
 g.translate(0,0,-29.845);g.rotateZ(pi/2);g.rotateY(pi/2);
 core.add(new T.Mesh(g,iron));
 for(const side of [-1,1])repeat(sheets,new T.BoxGeometry(63,21.3,.24).translate(0,84,side*2.35),liner);
 for(const r of [73.55,94.45])repeat(sheets,new T.BoxGeometry(63,.36,4.52).translate(0,r,0),liner);
 const xyz=(x,r,t)=>V(x,r*Math.cos(t*pitch),r*Math.sin(t*pitch));
 const smooth=t=>t*t*(3-2*t);
 function pin(r){
  const path=[];
  // Each leg bends toward the crown. The radial transition joins the two levels.
  for(const leg of [0,1]){
   const side=[],R=r+leg*2.56,slot=6*leg,sign=1-2*leg;
   side.push(xyz(-57,R,slot-sign*3),xyz(-53,R,slot-sign*3));
   for(let i=12;i>=0;i--){
    const t=i/12, u=t<.18?t*t/.36:t>.82?.91-(1-t)*(1-t)/.36:t-.09;
    side.push(xyz(-32-20*t,R,slot-sign*3*u/.91));
   }
   side.push(xyz(-30,R,slot),xyz(30,R,slot),xyz(32,R,slot));
   for(let i=1;i<=26;i++){
    const t=i/26, f=t<.18?t*t/.36:t-.09, bend=Math.max(0,(t-.79)/.21);
    side.push(xyz(32+26*(t-.105*bend*bend),R+sign*1.28*smooth(bend),slot+sign*3*f/.91));
   }
   if(leg)path.push(...side.reverse().slice(1));else path.push(...side);
  }
  const pos=[],idx=[],N=16;
  path.forEach((p,i)=>{
   const tangent=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
   const radial=V(0,p.y,p.z).normalize(),wide=V().crossVectors(tangent,radial).normalize(),thin=V().crossVectors(wide,tangent);
   for(let j=0;j<N;j++){
    const q=Math.floor(j/4),a=q*pi/2+j%4*pi/6;
    const v=p.clone().addScaledVector(thin,(q===0||q===3?1:-1)*.86+.25*Math.cos(a)).addScaledVector(wide,(q<2?1:-1)*1.64+.25*Math.sin(a));
    pos.push(v.x,v.y,v.z);
    const k=i*N+j,l=i*N+(j+1)%N;
    if(i)idx.push(k-N,l-N,l,k-N,l,k);
   }
  });
  const ends=N*(path.length-1);
  for(let j=1;j<N-1;j++)idx.push(0,j+1,j,ends,ends+j,ends+j+1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  return geo;
 }
 for(let pair=0;pair<4;pair++){
  const r=75.04+pair*5.12,geo=pin(r);
  repeat(pins,geo,copper);
  const bead=new T.SphereGeometry(1,14,10);bead.scale(1.75,2.47,1.91);bead.translate(-57,r+1.28,0);
  repeat(welds,bead,silver);
  if(!pair){const pinMesh=new T.Mesh(geo,copper);pinMesh.rotation.x=pi/2-3*pitch;one.add(pinMesh)}
 }
 for(const p of parts){
  const b=new T.Box3().setFromObject(p.object);
  if(p.viewOnly){p.fitPoints=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])p.fitPoints.push(V(x,y,z))}
  else{p.fitPoints=[];for(const x of [b.min.x,b.max.x])for(let i=0;i<64;i++){const a=i*pi/32,r=Math.max(b.max.y,b.max.z);p.fitPoints.push(V(x,r*Math.cos(a),r*Math.sin(a)))}}
 }
 return {parts,fitToParts:true,axis:[1,0,0],center:[0,0,0],studioFinish:true,initialView:[.79,.32],fieldOfView:20,disableSpin:true,stableMobileCanvas:true,
 title:'Toyota Prius IV · stator s vinutím hairpin · návrh',
 intro:'',lesson:'Přepni na Jeden segment a sleduj dva rovné boky. Patří do drážek 1 a 7. Na jednom čele je spojuje ohyb ve tvaru U. Na druhém konci se po zasunutí do svazku vyhnou a svaří s dalšími segmenty. Vrať se na Stator a otoč ho k sobě druhým čelem. Všimni si pravidelných řad spojů.\n\nObdélníkové vodiče dobře vyplňují drážku. Na každou fázi a pól osmipólového stroje se 48 drážkami připadají dvě drážky.\n\nNávrh ukazuje geometrii vinutí. Čela, izolace a svary jsou přibližné. Přechody mezi skupinami, fázové vývody a zapojení hvězdy nejsou zakreslené. Rozměry podle ORNL, 2017, snímek 18. Uspořádání podle Energies 17 (2024), 4796, oddíly 2.2–2.3.'};
};
