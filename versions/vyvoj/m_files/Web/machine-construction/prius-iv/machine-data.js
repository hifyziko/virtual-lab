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
 const pts=[],bore=70.85,lip=Math.sqrt(bore*bore-1.15*1.15),opening=Math.asin(1.15/bore);
 for(let i=0;i<48;i++){
  const a=i*pitch,corner=(r,z)=>new T.Vector2(r,z).rotateAround(new T.Vector2(),a);
  pts.push(corner(lip,-1.15),corner(72.6,-1.15),corner(73.3,-2.53),corner(94.8,-2.53),
           corner(94.8,2.53),corner(73.3,2.53),corner(72.6,1.15),corner(lip,1.15));
  for(let j=1;j<12;j++)pts.push(polar(bore,a+opening+(pitch-2*opening)*j/12));
 }
 const sh=new T.Shape();sh.absarc(0,0,107.5,0,2*pi,false);
 const inside=new T.Path(pts);inside.closePath();sh.holes.push(inside);
 const g=new T.ExtrudeGeometry(sh,{depth:59.7,curveSegments:160,bevelEnabled:false});
 g.translate(0,0,-29.85);g.rotateZ(pi/2);g.rotateY(pi/2);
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
 // Rotor pole from Gierczynski et al., Energies 17 (2024), 4796, file S3.
 // Section in mm, circular arcs sampled and rounded to 1 micron. CC BY 4.0.
 const pole={"rim":[[64.856,-26.864],[65.187,-26.051],[65.508,-25.234],[65.818,-24.413],[66.118,-23.589],[66.408,-22.76],[66.687,-21.928],[66.956,-21.093],[67.215,-20.254],[67.463,-19.412],[67.253,-19.126],[67.098,-18.807],[67.001,-18.466],[66.966,-18.113],[66.994,-17.759],[67.084,-17.416],[67.233,-17.094],[67.437,-16.804],[67.689,-16.554],[67.981,-16.352],[68.304,-16.206],[68.51,-15.312],[68.704,-14.415],[68.887,-13.515],[69.057,-12.614],[69.216,-11.71],[69.364,-10.804],[69.499,-9.896],[69.622,-8.987],[69.734,-8.076],[69.834,-7.164],[69.723,-7.119],[69.623,-7.056],[69.534,-6.977],[69.46,-6.884],[69.402,-6.78],[69.364,-6.667],[69.344,-6.55],[69.345,-6.431],[69.366,-6.314],[69.407,-6.202],[69.466,-6.099],[69.541,-6.007],[69.631,-5.929],[69.733,-5.868],[69.843,-5.824],[69.96,-5.801],[70.033,-4.835],[70.093,-3.869],[70.14,-2.903],[70.173,-1.935],[70.193,-0.968],[70.2,0],[70.193,0.968],[70.173,1.935],[70.14,2.903],[70.093,3.869],[70.033,4.835],[69.96,5.801],[69.843,5.824],[69.733,5.868],[69.631,5.929],[69.541,6.007],[69.466,6.099],[69.407,6.202],[69.366,6.314],[69.345,6.431],[69.344,6.55],[69.364,6.667],[69.402,6.78],[69.46,6.884],[69.534,6.977],[69.623,7.056],[69.723,7.119],[69.834,7.164],[69.734,8.076],[69.622,8.987],[69.499,9.896],[69.364,10.804],[69.216,11.71],[69.057,12.614],[68.887,13.515],[68.704,14.415],[68.51,15.312],[68.304,16.206],[67.981,16.352],[67.689,16.554],[67.437,16.804],[67.233,17.094],[67.084,17.416],[66.994,17.759],[66.966,18.113],[67.001,18.466],[67.098,18.807],[67.253,19.126],[67.463,19.412],[67.215,20.254],[66.956,21.093],[66.687,21.928],[66.408,22.76],[66.118,23.589],[65.818,24.413],[65.508,25.234],[65.187,26.051]],"side":[[61.448,-17.123],[62.353,-17.422],[62.41,-17.446],[62.462,-17.478],[62.509,-17.518],[62.55,-17.565],[62.582,-17.617],[62.606,-17.674],[62.792,-18.227],[62.819,-18.289],[62.855,-18.345],[62.901,-18.394],[62.954,-18.435],[63.013,-18.467],[63.076,-18.488],[63.142,-18.499],[63.209,-18.498],[63.275,-18.486],[63.338,-18.464],[63.396,-18.431],[63.448,-18.389],[63.493,-18.338],[63.51,-18.315],[63.521,-18.303],[63.533,-18.292],[63.547,-18.284],[63.562,-18.279],[63.578,-18.275],[63.594,-18.275],[63.61,-18.276],[63.626,-18.281],[63.641,-18.288],[65.937,-19.614],[66.008,-19.663],[66.069,-19.724],[66.119,-19.794],[66.156,-19.872],[66.179,-19.955],[66.187,-20.041],[66.181,-20.127],[66.16,-20.21],[65.346,-22.562],[65.287,-22.692],[65.206,-22.811],[65.105,-22.912],[64.987,-22.994],[64.857,-23.054],[64.718,-23.09],[64.575,-23.1],[64.432,-23.084],[64.295,-23.044],[64.167,-22.979],[64.052,-22.892],[63.955,-22.787],[63.146,-21.733],[63.112,-21.693],[63.072,-21.659],[63.029,-21.63],[61.315,-20.64],[61.236,-20.603],[61.152,-20.581],[61.065,-20.573],[60.978,-20.581],[60.894,-20.603],[60.815,-20.64],[60.744,-20.69],[60.682,-20.752],[60.632,-20.823],[60.588,-20.899],[60.508,-21.013],[60.41,-21.112],[60.295,-21.192],[60.169,-21.251],[60.034,-21.287],[59.895,-21.299],[59.757,-21.287],[59.622,-21.251],[59.495,-21.192],[59.381,-21.112],[59.283,-21.013],[59.203,-20.899],[58.463,-19.619],[58.423,-19.562],[58.374,-19.512],[58.317,-19.472],[50.374,-14.886],[50.313,-14.858],[50.249,-14.84],[50.182,-14.833],[48.62,-14.799],[48.483,-14.784],[48.35,-14.746],[48.226,-14.685],[48.114,-14.604],[48.018,-14.506],[47.94,-14.392],[47.883,-14.266],[47.848,-14.132],[47.837,-13.995],[47.85,-13.857],[47.886,-13.724],[47.944,-13.599],[48.216,-13.128],[48.245,-13.068],[48.263,-13.004],[48.27,-12.938],[48.266,-12.871],[48.251,-12.807],[48.226,-12.745],[48.191,-12.689],[48.147,-12.639],[48.095,-12.597],[48.037,-12.564],[47.974,-12.542],[47.909,-12.53],[45.505,-12.293],[45.406,-12.277],[45.31,-12.249],[42.53,-11.241],[42.45,-11.205],[42.379,-11.155],[42.317,-11.093],[42.267,-11.021],[42.23,-10.942],[42.208,-10.858],[42.2,-10.771],[42.2,-9],[42.227,-8.687],[42.309,-8.384],[42.441,-8.1],[42.621,-7.843],[42.843,-7.621],[43.1,-7.441],[43.384,-7.309],[43.687,-7.227],[44,-7.2],[49.354,-7.2],[49.786,-7.31],[50.208,-7.457],[50.321,-7.494],[50.427,-7.55],[50.523,-7.622],[50.605,-7.709],[50.672,-7.809],[50.721,-7.918],[50.752,-8.034],[50.763,-8.153],[50.763,-8.926],[50.757,-8.995],[50.739,-9.063],[50.709,-9.126],[50.669,-9.183],[50.62,-9.232],[50.562,-9.272],[50.499,-9.302],[49.307,-9.734],[49.275,-9.749],[49.247,-9.769],[49.222,-9.793],[49.202,-9.822],[49.187,-9.853],[49.178,-9.887],[49.175,-9.922],[49.178,-9.957],[49.187,-9.99],[49.202,-10.022],[49.222,-10.05],[49.247,-10.075],[49.275,-10.095]],"centre":[[65.7,5.5],[65.865,7.381],[65.865,7.451],[65.852,7.52],[65.828,7.586],[65.793,7.647],[65.523,8.03],[65.492,8.082],[65.469,8.139],[65.455,8.199],[65.45,8.26],[65.45,8.475],[65.444,8.544],[65.426,8.611],[65.396,8.675],[65.356,8.732],[64.466,9.793],[64.343,9.916],[64.2,10.016],[64.042,10.09],[63.874,10.135],[63.7,10.15],[63.526,10.135],[63.358,10.09],[63.2,10.016],[63.057,9.916],[62.934,9.793],[62.834,9.65],[62.76,9.492],[62.715,9.324],[62.7,9.15],[62.7,7.5],[62.697,7.465],[62.688,7.432],[62.673,7.4],[62.653,7.371],[62.629,7.347],[62.6,7.327],[62.568,7.312],[62.535,7.303],[62.5,7.3],[62.047,7.3],[61.943,7.291],[61.842,7.264],[61.747,7.22],[61.661,7.16],[61.587,7.086],[61.527,7],[61.483,6.905],[61.456,6.804],[61.447,6.7],[61.456,6.596],[61.483,6.495],[62.076,4.866],[62.094,4.799],[62.1,4.729],[62.1,0],[62.1,-4.729],[62.094,-4.799],[62.076,-4.866],[61.483,-6.495],[61.456,-6.596],[61.447,-6.7],[61.456,-6.804],[61.483,-6.905],[61.527,-7],[61.587,-7.086],[61.661,-7.16],[61.747,-7.22],[61.842,-7.264],[61.943,-7.291],[62.047,-7.3],[62.5,-7.3],[62.535,-7.303],[62.568,-7.312],[62.6,-7.327],[62.629,-7.347],[62.653,-7.371],[62.673,-7.4],[62.688,-7.432],[62.697,-7.465],[62.7,-7.5],[62.7,-9.15],[62.715,-9.324],[62.76,-9.492],[62.834,-9.65],[62.934,-9.793],[63.057,-9.916],[63.2,-10.016],[63.358,-10.09],[63.526,-10.135],[63.7,-10.15],[63.874,-10.135],[64.042,-10.09],[64.2,-10.016],[64.343,-9.916],[64.466,-9.793],[65.356,-8.732],[65.396,-8.675],[65.426,-8.611],[65.444,-8.544],[65.45,-8.475],[65.45,-8.26],[65.455,-8.199],[65.469,-8.139],[65.492,-8.082],[65.523,-8.03],[65.793,-7.647],[65.828,-7.586],[65.852,-7.52],[65.865,-7.451],[65.865,-7.381],[65.7,-5.5]],"slot":[[65.05,-10.108],[66.132,-8.819],[66.213,-8.737],[66.307,-8.669],[66.411,-8.618],[66.522,-8.584],[66.637,-8.569],[66.752,-8.574],[68.342,-8.766],[68.464,-8.792],[68.579,-8.839],[68.684,-8.906],[68.776,-8.991],[68.851,-9.09],[68.908,-9.201],[68.943,-9.321],[68.957,-9.445],[68.949,-9.569],[68.532,-12.238],[68.503,-12.358],[68.452,-12.471],[68.383,-12.573],[68.297,-12.661],[68.197,-12.733],[68.086,-12.786],[67.967,-12.819],[67.844,-12.83],[67.722,-12.82],[67.602,-12.788],[67.491,-12.737],[66.748,-12.308],[66.72,-12.294],[66.691,-12.286],[66.661,-12.281],[66.63,-12.282],[66.6,-12.287],[66.571,-12.296],[66.531,-12.309],[66.49,-12.315],[66.448,-12.314],[66.407,-12.307],[66.368,-12.292],[66.332,-12.271],[66.299,-12.245],[66.272,-12.213],[66.25,-12.177],[66.235,-12.138],[66.226,-12.098],[66.22,-12.068],[66.209,-12.039],[66.194,-12.012],[66.176,-11.988],[66.153,-11.967],[66.128,-11.95],[65.29,-11.466],[65.161,-11.376],[65.05,-11.265],[64.96,-11.136],[64.894,-10.994],[64.853,-10.843],[64.84,-10.686],[64.853,-10.53],[64.894,-10.379],[64.96,-10.236]],"inner":[[44.2,5.7],[48.9,5.7],[49.49,5.648],[50.063,5.495],[50.6,5.244],[51.085,4.905],[51.505,4.485],[51.844,4],[52.095,3.463],[52.248,2.89],[52.3,2.3],[52.3,1.1],[52.5,0.7],[52.5,0],[52.5,-0.7],[52.3,-1.1],[52.3,-2.3],[52.248,-2.89],[52.095,-3.463],[51.844,-4],[51.505,-4.485],[51.085,-4.905],[50.6,-5.244],[50.063,-5.495],[49.49,-5.648],[48.9,-5.7],[44.2,-5.7],[43.853,-5.67],[43.516,-5.579],[43.2,-5.432],[42.914,-5.232],[42.668,-4.986],[42.468,-4.7],[42.321,-4.384],[42.23,-4.047],[42.2,-3.7],[42.2,0],[42.2,3.7],[42.23,4.047],[42.321,4.384],[42.468,4.7],[42.668,4.986],[42.914,5.232],[43.2,5.432],[43.516,5.579],[43.853,5.67]]};
 const turn=pi/4;
 const rotorPart=(id,name,desc,dx)=>{
  const o=part(id,name,desc,dx);
  Object.assign(parts.at(-1),{group:'rotor',rotor:true});
  return o;
 };
 const rotor=rotorPart('rotor-core','Svazek rotoru','Osm pólů. Vnější průměr je 140,4 mm, vrtání 47 mm a aktivní délka 60 mm. Mezi kapsami zůstávají tenké ocelové můstky.',.145);
 const north=rotorPart('magnet-n','Magnety severních pólů','Modře jsou zvýrazněné skupiny magnetů tvořící severní póly. V každém pólu jsou dvě šikmé skupiny a jedna blíže k povrchu.',.228);
 const south=rotorPart('magnet-s','Magnety jižních pólů','Červeně jsou zvýrazněné skupiny opačné polarity. Při jedné mechanické otáčce se před drážkou vystřídají čtyři dvojice pólů.',.228);
 const shaft=rotorPart('shaft','Hřídel','Průměr uložení ve svazku vychází z vrtání rotoru. Konce hřídele a drážkování jsou schematické.',.327);
 const rotate=([y,z],a)=>new T.Vector2(y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a));
 const mirror=path=>path.map(([y,z])=>[y,-z]).reverse();
 const ring=[];
 for(let n=0;n<8;n++)for(const p of pole.rim)ring.push(rotate(p,turn*n));
 const stack=new T.Shape(ring);stack.closePath();
 const shaftHole=new T.Path();shaftHole.absarc(0,0,23.5,0,2*pi,true);stack.holes.push(shaftHole);
 function axial(profile,len){
  const geom=new T.ExtrudeGeometry(profile,{depth:len,curveSegments:128,bevelEnabled:false});
  geom.translate(0,0,-len/2);geom.rotateZ(pi/2);geom.rotateY(pi/2);
  return geom;
 }
 const poles=[mat(0x538ecd,.48),mat(0xcc5345,.48)];
 for(let n=0;n<8;n++){
  const a=turn*n;
  for(const shape of [pole.centre,pole.side,mirror(pole.side),pole.slot,mirror(pole.slot),pole.inner]){
   const hole=new T.Path(shape.map(p=>rotate(p,a)));hole.closePath();stack.holes.push(hole);
  }
  for(const [x,y,b] of [[64,0,pi/2],[55.8,14.2,-pi/6],[55.8,-14.2,pi/6]]){
   // Two blocks per group. b is the long direction in the local pole frame.
   const centre=rotate([x,y],b===pi/2?0:b);
   const point=(u,v)=>rotate([centre.x+u*Math.cos(b)-v*Math.sin(b),centre.y+u*Math.sin(b)+v*Math.cos(b)],a);
   for(const sign of [-1,1]){
    const ends=[sign*.025,sign*7.08],h=1.67;
    const profile=new T.Shape([point(ends[0],-h),point(ends[1],-h),point(ends[1],h),point(ends[0],h)]);
    profile.closePath();
    (n%2?south:north).add(new T.Mesh(axial(profile,59.94),poles[n%2]));
   }
  }
 }
 rotor.add(new T.Mesh(axial(stack,60),mat(0x657785,.66)));
 // A stepped hollow shaft with small chamfers and a splined output end.
 const steel=mat(0xb8c4cc,.78,.26);
 const shaftSection=[[11,-70],[15.4,-70],[16,-69.4],[16,-47],[18,-47],[18,-35],[21,-35],[21,-30],[23.5,-30],[23.5,30],[21,30],[21,35],[18,35],[18,49],[15,49],[15,78],[14.4,78.6],[11,78.6],[10.5,78.1],[10.5,-69.5],[11,-70]];
 for(let j=1;j<shaftSection.length;j++){
  const seg=new T.LatheGeometry(shaftSection.slice(j-1,j+1).map(q=>new T.Vector2(...q)),96);
  seg.rotateZ(-pi/2);shaft.add(new T.Mesh(seg,steel));
 }
 const spline=new T.BoxGeometry(25,1.15,1.35).translate(63.5,15.46,0);
 for(let j=0;j<28;j++){const tooth=new T.Mesh(spline,steel);tooth.rotation.x=2*pi*j/28;shaft.add(tooth)}
 for(const p of parts){
  const b=new T.Box3().setFromObject(p.object);
  if(p.viewOnly){p.fitPoints=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])p.fitPoints.push(V(x,y,z))}
  else{p.fitPoints=[];for(const x of [b.min.x,b.max.x])for(let i=0;i<64;i++){const a=i*pi/32,r=Math.max(b.max.y,b.max.z);p.fitPoints.push(V(x,r*Math.cos(a),r*Math.sin(a)))}}
 }
 return {parts,fitToParts:true,axis:[1,0,0],center:[0,0,0],studioFinish:true,initialView:[.79,.32],fieldOfView:20,stableMobileCanvas:true,
 title:{cs:'Toyota Prius IV · trakční motor s vinutím hairpin',en:'Toyota Prius IV · IPM traction motor'},
 modeLabels:{coil:{cs:'Jeden segment',en:'One hairpin'}},
 revealOrder:[['Svary','Welds','welds'],['Svazek','Core','stator-core'],['Izolace','Insulation','slot-wall'],['Vinutí','Windings','windings'],['Rotor','Rotor','rotor-core'],['Magnety','Magnets','magnet-n magnet-s'],['Hřídel','Shaft','shaft']],
 detailView:[1.23,.35],
 intro:'',lesson:'Zvol Rotor, zastav otáčení a podívej se čelně na osm pólů. Každý pól má tři skupiny magnetů. Při jedné mechanické otáčce se před jednou drážkou vystřídají čtyři dvojice pólů. Elektrická frekvence je proto čtyřnásobkem mechanické frekvence otáčení. Rychlost animace je názorná.\n\nPřepni na Jeden segment a sleduj dva rovné boky. Patří do drážek 1 a 7. Na jednom čele je spojuje ohyb ve tvaru U. Na druhém konci se po zasunutí do svazku vyhnou a svaří s dalšími segmenty. Vrať se na Stator a otoč ho k sobě druhým čelem. Všimni si pravidelných řad spojů.\n\nObdélníkové vodiče dobře vyplňují drážku. Na každou fázi a pól osmipólového stroje se 48 drážkami připadají dvě drážky.\n\nRotor vychází z profilu jednoho pólu podle Gierczynského a kol. Konce hřídele jsou názorné. Čela, izolace a svary jsou přibližné. Přechody mezi skupinami, fázové vývody a zapojení hvězdy nejsou zakreslené. Rozměry podle ORNL, 2017, snímek 18. Uspořádání podle Energies 17 (2024), 4796, oddíly 2.2–2.3.'};
};
