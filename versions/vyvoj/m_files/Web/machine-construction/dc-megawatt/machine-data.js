// Relative dimensions reconstructed from Tracing Science assembly views. Shaft along X.
window.MachineGeometry=T=>{
 const parts=[],tau=2*Math.PI,V=(...a)=>new T.Vector3(...a),cache=new Map();
 const paint=(color,metalness=.31,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const grey=paint(0x666f82,.41,.235),rim=paint(0x949eac,.54,.24),shade=paint(0x434956),steel=paint(0xcbd1d7,.88,.155),
 iron=paint(0x555f6a,.67,.31),black=paint(0x191c24),cu=paint(0xed733b,.73,.205),field=paint(0xa52c1a,.36,.225),
 ins=paint(0x75251d),brass=paint(0xe49849,.79,.19),white=paint(0xf8ce39),red=paint(0xdb3423);
 let batch,frame=new T.Matrix4();
 function part(id,group,cs,en,cz,eng,run){
  batch=new Map();const object=new T.Group();
  run();
  for(const {m,g,list} of batch.values()){
   const mesh=new T.InstancedMesh(g,m,list.length);
   list.forEach((v,i)=>mesh.setMatrixAt(i,v));object.add(mesh)
  }
  const shift={end1:7.6,'end-1':-5.8,shell:-3.35,box:-3.35,brushes:1.8,
    armature:4.15,'armature-bars':4.15,commutator:4.15,shaft:4.15};
  parts.push({id,group,explode:[shift[id]??0,id==='box'?1.25:0,0],rotor:group==='rotor',name:{cs,en},description:{cs:cz,en:eng},object})
 }
 function repeat(n,fn,offset=0){
  const base=frame;
  for(let i=0;i<n;i++){frame=base.clone().multiply(new T.Matrix4().makeRotationX(offset+tau*i/n));fn(i)}
  frame=base
 }
 function put(g,m,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const key=g.id+':'+m.id;
  if(!batch.has(key))batch.set(key,{g,m,list:[]});
  const a=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(V(w,h,d)).setPosition(x,y,z);
  batch.get(key).list.push(new T.Matrix4().multiplyMatrices(frame,a))
 }
 const unit=new T.BoxGeometry();
 function box(m,x,y,z,w,h,d,...rot){put(unit,m,x,y,z,w,h,d,...rot)}
 function geometry(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
 function cyl(m,x,y,z,r,h,axis='x',n=40){
  if(r>.1)n=Math.max(n,96);
  put(geometry('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),m,x,y,z,r,h,r,axis==='z'?tau/4:0,0,axis==='x'?tau/4:0)
 }
 function sleeve(m,x,r,R,w,span=tau,n=96){
  const g=geometry([r,R,w,span,n].join(),()=>{
   if(span===tau){
    // Revolve the profile. Short radii on the lips pick up the studio reflections.
    const b=Math.min(.012,w*.14,(R-r)*.18),h=w/2;
    const profile=[[r,-h+b],[r+b*.3,-h+b*.3],[r+b,-h],[R-b,-h],[R-.3*b,-h+.3*b],[R,-h+b],
     [R,h-b],[R-.3*b,h-.3*b],[R-b,h],[r+b,h],[r+.3*b,h-.3*b],[r,h-b],[r,-h+b]];
    return new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),Math.max(128,n)).rotateZ(-tau/4)
   }
   const path=new T.Shape(),a=-span/2,b=span/2;
   path.absarc(0,0,R,a,b,false);path.absarc(0,0,r,b,a,true);path.closePath();
   return new T.ExtrudeGeometry(path,{depth:w,bevelEnabled:false,curveSegments:n/2}).translate(0,0,-w/2).rotateY(tau/4).rotateX(tau/4)
  });
  put(g,m,x)
 }
 function wire(key,m,pts,r,n=28,sides=6){
  const g=geometry(key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,sides));
  put(g,m)
 }
 const sides=[-1,1];
 part('shell','housing','Kostra a patky','Frame and feet','Ocelová kostra nese póly a uzavírá magnetický obvod.','The steel frame supports the poles and provides a flux return path.',()=>{
  // Embed the barrel ends inside the flanges. Only the rim owns each exposed face.
  const flangeCenter=1.52,flangeWidth=.1;
  sleeve(grey,0,1.345,1.49,2*(flangeCenter-flangeWidth/2+.02),tau,192);
  for(const s of sides){
   sleeve(rim,s*flangeCenter,1.34,1.51,flangeWidth,tau,192);
   repeat(16,()=>cyl(black,s*1.573,1.421,0,.026,.008,'x',12));
   box(grey,0,-1.56,s*.969,3.18,.093,.55);
   box(shade,0,-1.607,s*.969,3.18,.012,.55);
   box(grey,0,-1.304,s*.864,3.07,.445,.11);
   for(const x of [-1.40,-.56,.56,1.40]){
    box(grey,x,-1.302,s*.93,.068,.47,.42,.31*s);
    cyl(black,x+.095,-1.51,s*1.168,.041,.013,'y',16)
   }
   for(const x of [-.86,.86]){
    box(shade,x,1.14,s*.833,.121,.547,.276,-s*.59);
    const eye=geometry('eye',()=>new T.TorusGeometry(.117,.052,8,36).rotateY(tau/4));
    put(eye,grey,x,1.35,s*.98)
   }
  }
  repeat(16,()=>{for(const x of [-.35,.17,.69]){
   cyl(shade,x,1.489,0,.064,.023,'y',20);cyl(steel,x,1.518,0,.048,.045,'y',6)
  }});
  for(const x of [-1.22,1.22]){
   for(const s of sides){
    box(grey,x+.257*s,1.332,0,.052,.56,1.86);
    box(grey,x,1.202,s*.902,.48,.812,.062);
    box(rim,x+s*.288,1.625,0,.108,.031,2.016);
    box(rim,x,1.625,s*.961,.48,.031,.094);
    box(field,x+s*.227,1.493,0,.009,.217,1.79);
    for(let i=-6;i<=6;i++)cyl(steel,x+s*.303,1.648,i*.15,.014,.017,'y',6)
   }
   box(ins,x,1.484,0,.46,.014,1.8);
   for(let j=-5;j<=5;j++)box(black,x,1.495,j*.149,.394,.012,.081)
  }
  for(const s of sides)for(const x of [-1.222,1.19]){
   box(shade,x,0,s*1.435,.626,1.081,.17);
   box(grey,x,0,s*1.537,.58,1.02,.051);
   for(const k of sides)for(const y of [-.43,0,.43])cyl(steel,x+.235*k,y,s*1.573,.021,.022,'z',6)
  }
 });
 part('box','housing','Svorkovnice','Terminal box','Pod krytem jsou přípojné svorky stroje.','The cover protects the machine terminals.',()=>{
  box(shade,-.08,0,1.507,1.05,.509,.25);box(grey,-.08,0,1.806,1.28,.884,.463);
  box(shade,-.08,0,2.05,1.26,.855,.025);box(rim,-.08,0,2.074,1.29,.87,.032);
  for(const s of sides){
   box(shade,-.08+s*.505,0,2.145,.037,.365,.039);
   for(const t of sides){
    box(steel,-.08+s*.505,t*.167,2.117,.038,.045,.077);
    cyl(steel,-.08+s*.579,t*.36,2.1,.023,.02,'z',6)
   }
  }
  const sign=new T.Shape([[-.235,-.157],[.235,-.157],[0,.24]].map(a=>new T.Vector2(...a)));
  const tri=new T.ShapeGeometry(sign);put(tri,black,-.08,0,2.094);put(tri,white,-.08,0,2.097,.9,.9,1);
  const flash=new T.Shape([[.027,.121],[-.062,-.017],[-.011,-.017],[-.045,-.118],[.067,.023],[.007,.023]].map(a=>new T.Vector2(...a)));
  put(new T.ShapeGeometry(flash),black,-.08,0,2.1)
 });
 for(const s of sides)part('end'+s,'housing',s>0?'Přední štít':'Zadní štít',s>0?'Drive end shield':'Rear shield','Štít drží ložisko v ose stroje.','The shield keeps the bearing aligned with the shaft.',()=>{
  sleeve(grey,s*1.619,.274,1.492,.095);sleeve(shade,s*1.677,.253,.464,.03);
  sleeve(rim,s*1.717,.242,.436,.06);sleeve(steel,s*1.77,.218,.314,.058);
  repeat(6,()=>box(grey,s*1.694,.917,0,.056,.787,.061),tau/12);
  repeat(12,()=>cyl(steel,s*1.692,1.39,0,.037,.045,'x',6));
  repeat(8,()=>cyl(steel,s*1.762,.387,0,.027,.039,'x',6));
 });
 part('poles','stator','Hlavní póly','Main poles','Osm pólových nástavců rozvádí tok do vzduchové mezery.','Eight pole shoes distribute the flux across the air gap.',()=>{
  repeat(8,()=>{box(iron,.17,1.214,0,1.47,.263,.335);sleeve(steel,.17,1.015,1.111,1.49,.47,18)})
 });
 function turns(x,len,width,y,count,step,key,material){
  const L=len/2,W=width/2;
  const path=new T.Shape();path.moveTo(-L+.08,-W);path.lineTo(L-.08,-W);path.quadraticCurveTo(L,-W,L,-W+.066);path.lineTo(L,W-.066);path.quadraticCurveTo(L,W,L-.08,W);path.lineTo(-L+.08,W);path.quadraticCurveTo(-L,W,-L,W-.066);path.lineTo(-L,-W+.066);path.quadraticCurveTo(-L,-W,-L+.08,-W);
  const g=geometry(key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(path.getPoints(6).slice(0,-1).map(p=>V(p.x,0,p.y)),true),96,step*.485,6,true));
  for(let i=0;i<count;i++)put(g,material,x,y+i*step,0)
 }
 // Field pack, 11:00–11:05. The layer count is illustrative. Each broad
 // conductor and both insulating flanges have an opening for the pole body.
 function fieldRing(length,width,radius,thickness,bevel){
  const a=length/2-bevel,b=width/2-bevel,r=radius-bevel;
  const shape=new T.Shape();
  shape.moveTo(-a+r,-b);
  shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-tau/4,0,false);
  shape.lineTo(a,b-r);shape.absarc(a-r,b-r,r,0,tau/4,false);
  shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,tau/4,tau/2,false);
  shape.lineTo(-a,-b+r);shape.absarc(-a+r,-b+r,r,tau/2,3*tau/4,false);
  const x=.74+bevel,z=.172+bevel;
  shape.holes.push(new T.Path([[-x,-z],[-x,z],[x,z],[x,-z]].map(p=>new T.Vector2(...p))));
  const depth=thickness-2*bevel;
  return new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,
   bevelSegments:1,curveSegments:5}).translate(0,0,-depth/2).rotateX(-tau/4)
 }
 part('excitation','stator','Budicí vinutí','Field winding','Ploché závity obepínají těleso hlavního pólu mezi dvěma izolačními deskami. Budicí proud vytváří hlavní magnetické pole. Počet závitů je názorný.','Flat turns surround the pole body between insulating plates. Field current establishes the main flux. The turn count is illustrative.',()=>{
  const bottom=1.126,top=1.295,count=20,pitch=(top-bottom)/count;
  const plate=fieldRing(1.775,.604,.055,.013,.0015);
  const strip=fieldRing(1.718,.559,.093,pitch-.00032,.00088);
  const paper=paint(0xbd5633,.14,.42);
  repeat(8,()=>{
   put(plate,paper,.17,bottom-.0065,0);
   put(plate,paper,.17,top+.0065,0);
   for(let j=0;j<count;j++)put(strip,field,.17,bottom+(j+.5)*pitch,0)
  })
 });
 part('interpoles','stator','Pomocné póly','Interpoles','Mezi hlavními póly podporují změnu směru proudu v komutované cívce.','Interpoles assist current reversal in coils undergoing commutation.',()=>{
  repeat(8,()=>{box(steel,.17,1.191,0,1.51,.301,.104);turns(.17,1.605,.146,1.108,7,.03,'small',cu)},tau/16)
 });
 part('shaft','rotor','Hřídel','Shaft','Přenáší moment na poháněné zařízení.','Transfers torque to the load.',()=>{
  cyl(steel,.287,0,0,.215,4.489,'x',64);cyl(iron,.15,0,0,.265,2.81);
  box(steel,2.162,.217,0,.612,.046,.09);cyl(iron,2.534,0,0,.056,.009);cyl(black,2.54,0,0,.036,.012)
 });
 part('armature','rotor','Svazek plechů kotvy','Armature core','Ve 120 drážkách jsou uloženy vodiče vinutí kotvy.','The armature conductors sit in 120 slots.',()=>{
  sleeve(iron,.17,.251,.342,1.544);
  for(let j=0;j<9;j++)sleeve(iron,.17+(j-4)*.151,.719,.883,.144);
  repeat(10,()=>{box(steel,.17,.531,0,1.42,.421,.047);box(iron,.17,.69,0,1.426,.078,.138)});
  repeat(120,()=>{box(steel,.17,.919,0,1.354,.09,.024);box(brass,.17,.964,0,1.352,.007,.023)},0);
  for(const x of [-.535,.875]){
   sleeve(steel,x,.688,.879,.04);repeat(30,()=>cyl(iron,x+(x<0?-.03:.03),.793,0,.024,.044,'x',6))
  }
 });
 part('armature-bars','rotor','Vinutí kotvy','Armature winding','Šikmá čela propojují vodiče v různých drážkách. Konce vedou k lamelám komutátoru.','The end turns link conductors in different slots to the commutator bars.',()=>{
  repeat(120,()=>{
   for(const s of sides){
    const pts=[];
    for(let j=0;j<=12;j++){
     let u=j/12,a=u*tau/8,r=.951-.056*u;
     pts.push([.17+s*(.674+.269*Math.sin(Math.PI*u)),r*Math.cos(a),r*Math.sin(a)])
    }
    wire('end'+s,cu,pts,.014,24,6);
   }
   box(cu,.17,.914,0,1.352,.056,.019);
  },tau/240)
 });
 part('commutator','rotor','Komutátor','Commutator','Na obvodu je 360 vzájemně izolovaných lamel. Spolu s kartáči přepínají proud v cívkách.','360 insulated bars switch coil currents as they move past the brushes.',()=>{
  sleeve(black,-1.218,.265,.577,.522,tau,144);sleeve(steel,-1.495,.263,.538,.054);
  sleeve(ins,-.936,.274,.648,.046);
  repeat(360,()=>{box(brass,-1.212,.586,0,.492,.025,.0092);
   box(cu,-.895,.746,0,.025,.321,.009,.0,0,.23)});
  repeat(12,()=>cyl(iron,-1.534,.436,0,.029,.041,'x',6))
 });
 part('brushes','stator','Kartáče a držáky','Brushes and holders','Pevné uhlíkové kartáče zajišťují kluzný kontakt s rotujícími lamelami.','Stationary carbon brushes maintain sliding contact with the rotating bars.',()=>{
  sleeve(steel,-1.518,.706,.797,.04);
  repeat(8,()=>{
   box(steel,-1.294,.763,0,.489,.05,.083);
   cyl(red,-1.56,.75,0,.046,.056,'x',8);
   for(let j=0;j<5;j++){
    const x=-1.396+j*.088;
    box(black,x,.66,0,.07,.124,.082);
    box(brass,x,.727,0,.077,.055,.107);
    put(geometry('spring',()=>new T.TorusGeometry(.049,.009,6,16).rotateY(tau/4)),cu,x,.783,.064)
   }
  },tau/16)
 });
 return {title:{cs:'Trakční stejnosměrný motor',en:'One-megawatt DC motor'},intro:{cs:'Osmipólový stroj s vinutým statorem.',en:'Eight-pole motor with wound field.'},axis:[1,0,0],up:[0,1,0],parts,
 reveal:[
  {cs:'Celek',en:'Complete',remove:['end1','end-1']},
  {cs:'Bez štítů',en:'Shields off',remove:['shell','box']},
  {cs:'Bez kostry',en:'Open frame',remove:['brushes']},
  {cs:'Bez kartáčů',en:'Brushes off',remove:['poles','interpoles','excitation']},
  {cs:'Kotva',en:'Armature',remove:['armature-bars']},
  {cs:'Bez vinutí',en:'Winding off',remove:['armature','commutator']},
  {cs:'Hřídel',en:'Shaft',remove:[]}
 ],
 lesson:{cs:'Zvolte pohled Bez kostry a roztočte rotor. Sledujte, jak se měděné lamely komutátoru pohybují pod pevnými kartáči. Zvolte Rotor a přibližte čela vinutí. Vodiče uložené v drážkách se na čelech propojují do cívek.\\n\\nVraťte se na Celek. Posouvejte jezdec po značkách. Postupný řez postupně odstraňuje štíty, kostru, kartáče a póly. Součásti zůstávají na svých místech. Zastavte mezi polohami „Kotva“ a „Bez vinutí“ a prohlédněte si drážky pod vinutím. Na statoru najděte osm hlavních pólů a mezi nimi užší pomocné póly. Pole hlavních pólů působí na vodiče kotvy s proudem a vytváří moment. Komutátor mění směr proudu v cívkách tak, aby moment při průchodu pod následujícím pólem působil dál stejným směrem. Pomocné póly usnadňují komutaci.\\n\\nPodle Tracing Science, Inside a Massive 1 Megawatt DC Motor, zejména 05:20–28:20. Počty drážek a lamel odpovídají videu. Rozměry a trasy vodičů jsou přibližné. Model nepopisuje úplné elektrické zapojení.',en:'Choose Without housing and spin the rotor. Watch the commutator bars move under the stationary brushes. Choose Rotor and zoom in on the end turns.\\n\\nMove the slider from Complete to Shaft. Successive sections expose the windings and core without moving the assemblies apart. Find the eight main poles and the narrower interpoles. The field acts on current-carrying armature conductors to produce torque. Commutation reverses coil current as a coil moves between poles to maintain torque direction. Interpoles assist current reversal.\\n\\nBased on Tracing Science, Inside a Massive 1 Megawatt DC Motor, 05:20–28:20. Dimensions and conductor paths are approximate.'}};
};
