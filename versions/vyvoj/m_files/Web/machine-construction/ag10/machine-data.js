// WEG 50042606 pp. 30,49. All profiles in mm, drive end at +X.
// Datum x=500 at coupling disc, SAE 1 flange at 459.9. Rear grille x=-578.
// The shared viewer supplies single-instance choices specific to the eight-pole DC machine.
const agSection=window.createPartSection;
window.createPartSection=(T,options)=>agSection(T,{...options,singles:[
 [options.parts.findIndex(g=>g.userData.partId==='stator-winding'),48,'Jedna statorová cívka','One stator coil'],
 [options.parts.findIndex(g=>g.userData.partId==='field-winding'),4,'Jedna budicí cívka','One field coil']
],selected:()=>{
 const i=options.selected();return i<0?options.parts.findIndex(g=>g.userData.partId==='frame'):i;
}});
window.MachineGeometry=T=>{
const parts=[],reveal=[{cs:'Celek',en:'All',remove:[]}],pi=Math.PI,tau=2*pi;
const iron=0x303943,edge=0x495361,black=0x171e26,steel=0xa7b0bc,lam=0x677381,cu=0xc46928,gold=0xe6ac52,ivory=0xe4d8bb;
let current,batches;
function stage(cs,en){reveal.push({cs,en,remove:[]})}
function part(id,cs,description,group,x=0,y=0,z=0){
 current={id,name:{cs},description:{cs:description},group,rotor:group==='rotor',explode:[x,y,z],object:new T.Group()};
 parts.push(current);reveal.at(-1).remove.push(id);batches=current.batches=new Map();
}
const V=(...v)=>new T.Vector3(...v),repeat=(n,f)=>{for(let i=0;i<n;i++)f(tau*i/n,i)};
function add(g,c,x=0,y=0,z=0,a=0){
 g.translate(x,y,z);if(a)g.rotateX(a);
 if(!batches.has(c))batches.set(c,[]);
 batches.get(c).push(g.index?g.toNonIndexed():g);
}
function box(c,x,y,z,l,h,w,a=0){add(new T.BoxGeometry(l,h,w),c,x,y,z,a)}
function pin(c,x,y,z,r,l,a=0,n=12){add(new T.CylinderGeometry(r,r,l,n).rotateZ(-pi/2),c,x,y,z,a)}
function vertical(c,x,y,z,r,l,n=12){add(new T.CylinderGeometry(r,r,l,n),c,x,y,z)}
function ring(c,x,l,r,R,start=0,arc=tau,n=96){
 const pts=[[r,-l/2],[R,-l/2],[R,l/2],[r,l/2],[r,-l/2]].map(p=>new T.Vector2(...p));
 const g=new T.LatheGeometry(pts,n,start,arc).rotateZ(-pi/2);
 add(g,c,x);
}
function path(c,points,r,n=7){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 add(new T.TubeGeometry(curve,Math.max(14,points.length*2),r,n,false),c);
}
function plate(s,c,x,l){add(new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:28}).rotateY(pi/2),c,x-l/2)}
function disk(c,x,l,r,R,count,pitch,hole,offset=0){
 const s=new T.Shape();s.absarc(0,0,R,0,tau);
 function bore(y,z,d){const h=new T.Path();h.absarc(-z,y,d,0,tau,true);s.holes.push(h)}
 bore(0,0,r);repeat(count,a=>bore(pitch*Math.cos(a+offset),pitch*Math.sin(a+offset),hole));plate(s,c,x,l);
}
function screws(x,R,n,size=7,off=0){repeat(n,a=>{pin(lam,x,R,0,size*1.35,2,a+off,20);pin(steel,x+4,R,0,size,7,a+off,6)})}
stage('Víko','Lid');
part('terminal-lid','Víko svorkovnice','Pod víkem jsou výkonové svorky a regulátor.','housing',0,.76);
box(iron,-228,521,0,375,7,590);box(black,-228,516,0,368,3,584);
for(const z of [-277,277])for(let i=0;i<5;i++)vertical(steel,-395+i*84,527,z,7,6,6);
part('cover','Kryt budiče','Mřížka chrání rotující části a propouští vzduch.','housing',-1.42);
ring(iron,-568,20,211,235);
for(let y=-204;y<=204;y+=12)box(edge,-574,y,0,7,4,2*Math.sqrt(212**2-y*y));
for(let z=-150;z<=150;z+=75)box(iron,-566,0,z,9,2*Math.sqrt(212**2-z*z),6);
stage('Skříň','Box');
part('terminals','Skříň svorkovnice','Boční odnímatelné desky umožňují přístup ke svorkám.','housing',0,.53);
for(const s of [-1,1]){
 box(iron,-228,357,s*285,364,314,6);
 box(black,-228,405,s*289,300,205,3);
 box(edge,-228,405,s*292,290,196,3);
 for(const x of [-362,-228,-94])for(const y of [319,491])add(new T.CylinderGeometry(6,6,4,6).rotateX(pi/2),steel,x,y,s*293);
 box(iron,-228+s*179,374,0,6,282,568);
 box(iron,-228,219,s*204,360,9,156);
}
box(black,-43,414,174,10,198,139);
for(let i=0;i<7;i++)box(edge,-34,330+i*27,174,12,10,127);
part('board','Svorkovnice a regulátor AVR','Regulátor upravuje proud pevného budicího vinutí budiče podle napětí hlavního statoru.','housing',0,.32);
box(black,-228,256,0,320,12,402);
for(let j=0;j<2;j++)for(let i=0;i<3;i++){
 const x=-285+j*128,z=-144+84*i;
 vertical(0xab5a21,x,301,z,23,78);for(let k=0;k<4;k++)vertical(0xe59032,x,278+k*14,z,30,7);
 box(gold,x,343,z,69,6,34);vertical(steel,x,361,z,8,35);vertical(gold,x,353,z,15,12,6);
 path(cu,[[x+22,340,z],[x+42,317,z],[x+44,265,z]],5);
}
box(0x19578a,-230,280,130,243,6,116);
for(let i=0;i<8;i++){box(0x389570,-322+i*26,295,91,22,25,20);vertical(steel,-322+i*26,309,91,5,4)}
for(let i=0;i<4;i++){vertical(black,-307+i*39,306,147,15,46);vertical(steel,-307+i*39,330,147,13,2)}
for(let i=0;i<8;i++)box(lam,-171+i*7,304,148,3,42,58);
stage('Příruba','Flange');
part('front-shield','Příruba SAE 1 a výstup vzduchu','Příruba o průměru 570 mm spojuje kostru se skříní setrvačníku motoru.','housing',.95);
disk(steel,450,20,255.6,285,12,265.1,6.25,pi/12);
ring(iron,436,8,249,285);ring(iron,240,15,231,283);ring(edge,252,9,264,283);
for(const x of [266,421])ring(iron,x,22,268,283);
// One bent perforated sheet. Emit walls only where solid cells meet openings.
{
 const cols=120,rows=10,dx=130/rows,da=tau/cols,positions=[];
 const solid=(i,j)=>j%2===0||i%2===0||i%30===1||i%30===29||i<21||i>=220;
 const vertex=(i,j,r)=>{
  const a=Math.floor(i/2)*da+(i%2)*3/276;
  return [277+Math.floor(j/2)*dx+(j%2)*3,r*Math.cos(a),r*Math.sin(a)];
 };
 function face(a,b,c,d){positions.push(...a,...b,...c,...a,...c,...d)}
 for(let i=0;i<cols*2;i++)for(let j=0;j<=rows*2;j++){
  if(!solid(i,j))continue;
  const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
  const outer=corners.map(v=>vertex(...v,278)),inner=corners.map(v=>vertex(...v,275));
  face(...outer);face(inner[3],inner[2],inner[1],inner[0]);
  const adjacent=[[i,j-1],[(i+1)%(2*cols),j],[i,j+1],[(i+2*cols-1)%(2*cols),j]];
  adjacent.forEach(([u,v],k)=>{
   if(v<0||v>rows*2||solid(u,v))return;
   const next=(k+1)%4;
   face(outer[next],outer[k],inner[k],inner[next]);
  });
 }
 const sheet=new T.BufferGeometry();
 sheet.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 sheet.computeVertexNormals();add(sheet,iron);
}
screws(258,270,12,6,pi/12);
part('coupling','Spojovací kotouč SAE 14 a náboj','Kotouč přenáší moment od setrvačníku. Na straně pohonu zde není druhé ložisko.','rotor',1.45);
disk(steel,497.7,4.6,38,233.35,8,219.1,6.75);
ring(lam,485,20,38,105);ring(steel,436,78,38,66);ring(edge,488,14,106,108);
screws(501,88,12,8);
stage('Kostra','Frame');
part('frame','Litinová kostra a patky','Osová výška 250 mm. Rozteč upevnění je 356 mm podél osy a 406 mm napříč.','housing',0,-.76);
ring(iron,-77,620,225,246.5);
for(const x of [-381,-187,0,227]){ring(edge,x,12,246,254);for(const dx of [-11,11])ring(iron,x+dx,4,246,250)}
for(const s of [-1,1]){
 const shape=new T.Shape();shape.moveTo(-387,-50);shape.lineTo(233,-50);shape.lineTo(233,50);shape.lineTo(-387,50);shape.closePath();
 for(const x of [-260.1,95.9]){
  const h=new T.Path();h.absarc(x,-14,14,pi,0,false);h.lineTo(x+14,14);h.absarc(x,14,14,0,pi,false);h.closePath();shape.holes.push(h);
 }
 add(new T.ExtrudeGeometry(shape,{depth:18,bevelEnabled:false}).rotateX(-pi/2),iron,0,-250,s*203);
 box(iron,-77,-208,s*148,620,48,34);
 for(const x of [-375,-186,0,219]){
  const rib=new T.Shape([[-112,208],[-132,208],[-202,134],[-232,134],[-232,245],[-200,230]].map(([y,z])=>new T.Vector2(-s*z,y)));
  plate(rib,iron,x,16);
 }
 for(const x of [-309,-78]){box(iron,x,225,s*126,42,65,41);vertical(lam,x,261,s*126,14,10,6)}
}
vertical(lam,185,253,0,24,17);add(new T.TorusGeometry(24,7,10,40),steel,185,280,0);
box(black,105,6,248,112,68,4);box(steel,105,6,251,105,62,2);
for(let i=0;i<6;i++)box(iron,105,23-i*7,253,91,2,1);
for(const x of [58,151])for(const y of [-20,32])add(new T.CylinderGeometry(2,2,3,8).rotateX(pi/2),lam,x,y,254);
part('rear-shield','Zadní štít s loukotěmi','Střed štítu nese jediné ložisko. Otvory kolem náboje přivádějí vzduch k budiči.','housing',-1.11);
ring(iron,-399,24,221,270);ring(iron,-485,146,224,233);ring(edge,-549,18,216,239);
ring(iron,-412,52,75,97);
repeat(10,a=>{box(iron,-419,158,0,26,135,22,a);box(edge,-475,231,0,126,17,7,a)});
repeat(12,a=>pin(steel,-417,256,0,9,13,a,6));
vertical(lam,-492,240,0,22,18);add(new T.TorusGeometry(24,7,10,40),steel,-492,269,0);
stage('Uložení','Bearing');
part('bearing','Kuličkové ložisko','Vnitřní kroužek dosedá na hřídel. Vnější kroužek je uložen ve štítu.','hardware',-.89);
ring(steel,-410,34,67,75);
repeat(14,a=>add(new T.SphereGeometry(9,16,12),steel,-410,58,0,a));
ring(gold,-416,2,49,67);
part('bearing-inner','Vnitřní kroužek ložiska','Kroužek je nasazený na hřídeli a otáčí se s ní.','rotor',-.85);
ring(steel,-410,34,40,49);
part('fan','Radiální ventilátor','Otáčí se s hřídelí a vyhání vzduch otvory v přírubě.','rotor',.69);
ring(lam,366,11,45,218);ring(steel,321,7,199,217);ring(lam,364,42,45,79);
repeat(16,a=>{box(lam,340,143,0,42,145,6,a);pin(steel,374,143,0,6,6,a,6)});
stage('Budič','Exciter');
part('exciter-primary','Pevná část budiče','Proud z regulátoru vytváří v pólech budiče magnetické pole.','hardware',-.76);
ring(lam,-499,81,172,198);
repeat(8,a=>{
 box(lam,-499,152,0,80,48,31,a);box(lam,-499,132,0,81,9,68,a);
 for(let i=0;i<6;i++)box(cu,-499,140+i*5,0,99,4.6,51,a);
 box(black,-499,154,0,102,24,16,a);
 box(iron,-449,183,0,20,23,24,a);
});
part('exciter-secondary','Kotva budiče','V rotujícím vinutí budiče se indukuje třífázové napětí.','rotor',-.55);
ring(lam,-499,73,35,113);
repeat(36,a=>box(cu,-499,113,0,92,8,9,a));
for(const x of [-541,-457])ring(gold,x,10,97,121);
part('diode-bridge','Rotační usměrňovač','Šest diod převádí střídavý proud kotvy budiče na stejnosměrný proud pro hlavní póly.','rotor',-.35);
ring(black,-553,9,35,102);
repeat(6,a=>{
 box(steel,-563,73,0,11,52,43,a);pin(ivory,-571,78,0,11,5,a);
 pin(gold,-575,78,0,6,3,a,6);box(cu,-568,55,0,4,36,8,a);
});
stage('Svazek','Core');
part('stator-stack','Plechy hlavního statoru','Drážky na vnitřním obvodu nesou obě vrstvy vinutí. Počet drážek je výuková volba.','stator',-.32,0,-.62);
// Recessed seams in the stack instead of superimposed rings.
const profile=[[202,-200],[225,-200]];
for(let x=-195;x<200;x+=10)profile.push([225,x-.45],[224.5,x],[225,x+.45]);
profile.push([225,200],[202,200],[202,-200]);
add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),144).rotateZ(-pi/2),lam,-60);
const slots=48,step=tau/slots;
repeat(slots,a=>{box(lam,-60,185,0,400,35,11,a);box(lam,-60,169,0,400,4,18,a)});
// Sweep the same conductor profile through the slot, both noses and the return.
// Indexed, shared geometry keeps the 48 coils affordable on the phone.
function copies(count,build){
 const positions=[],indices=[],normals=[];
 // Equal-weight tangents keep long straight sides from biasing the bends.
 function tangent(before,p,after){
  return V(...p).sub(V(...before)).normalize().add(V(...after).sub(V(...p)).normalize()).normalize();
 }
 function sweep(rows){
  const n=rows[0].length,base=positions.length/3;
  rows.forEach((row,i)=>{
   row.forEach((v,j)=>{
    positions.push(...v);
    const across=tangent(row[(j+n-1)%n],v,row[(j+1)%n]);
    const along=tangent(rows[(i+rows.length-1)%rows.length][j],v,rows[(i+1)%rows.length][j]);
    normals.push(...across.cross(along).normalize().toArray());
    const a=base+i*n,b=base+((i+1)%rows.length)*n,k=(j+1)%n;
    indices.push(a+j,a+k,b+j,b+j,a+k,b+k);
   });
  });
 }
 build(sweep);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 g.setIndex(indices);g.scale(.001,.001,.001);
 const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xd77932,roughness:.48,metalness:.48}),count);
 repeat(count,(a,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeRotationX(a)));
 current.object.add(mesh);
}
stage('Izolace','Liners');
part('slot-paper','Drážková izolace a klíny','Izolační vložka odděluje měď od plechů. Mezi vrstvami leží přepážka a ústí drážky uzavírá klín.','stator',0,.67);
repeat(slots,a=>{
 a+=step/2;
 for(const sign of [-1,1])box(ivory,-60,185.8,sign*5.45,412,29,.48,a);
 box(ivory,-60,200,0,412,.6,11,a);
 box(0xc29d69,-60,185,0,410,1,11,a);
 box(0x92673b,-60,170.4,0,400,1.9,10.6,a);
 for(const x of [-270,150]){
  for(const z of [-4.6,4.6])box(ivory,x,185,z,5,26,1.4,a);
  for(const y of [172.5,197.5])box(ivory,x,y,0,5,1.5,10.5,a);
 }
});
stage('Vinutí','Winding');
part('stator-winding','Třífázové vinutí statoru','Vlož do řezu jednu statorovou cívku. Její boky jsou ve dvou různých vrstvách a leží deset drážkových roztečí od sebe.','stator',0,.67);
copies(slots,sweep=>{
 const spine=[];
 for(const side of [1,-1]){
  for(let j=0;j<=48;j++){
   const t=side===1?j/48:1-j/48;
   const d=Math.min(t,1-t), bend=.09;
   const q=10*(d<bend?d*d/(2*bend):d-bend/2)/(1-bend);
   const u=Math.max(0,Math.min(1,.5+(t-.5)*10));
   const a=step*(.5+(t<.5?q:10-q));
   const r=178+14*u*u*(3-2*u)+7*Math.sin(pi*t)**2;
   const nose=Math.hypot(.5-t,.032);
   spine.push(V(-60+side*(214+172*(.501-nose)),r*Math.cos(a),r*Math.sin(a)));
  }
 }
 const frames=spine.map((p,i)=>{
  const t=spine[(i+1)%spine.length].clone().sub(spine[(i+spine.length-1)%spine.length]).normalize();
  const b=V().crossVectors(t,V(0,p.y,p.z)).normalize();
  return [p,V().crossVectors(b,t),b];
 });
 for(let i=-1;i<=1;i++)for(let j=-1.5;j<=1.5;j++){
  sweep(frames.map(([p,r,b])=>Array.from({length:8},(_,k)=>{
   const a=tau*k/8;
   return p.clone().addScaledVector(r,j*2.48+1.13*Math.cos(a)).addScaledVector(b,i*2.48+1.13*Math.sin(a)).toArray();
  })));
 }
});
stage('Póly','Poles');
part('poles','Pólové nástavce a tlumicí tyče','Čtyři nástavce rozvádějí tok do vzduchové mezery. Vodivé tyče tlumí kývání rotoru.','rotor',.33,0,.47);
repeat(4,a=>{
 const shape=new T.Shape();
 const arc=(r,t)=>[-r*Math.sin(a+t),r*Math.cos(a+t)];
 shape.moveTo(...arc(163,-.54));for(let i=1;i<=38;i++)shape.lineTo(...arc(163,-.54+1.08*i/38));
 const seat=z=>[-143*Math.sin(a)-z*Math.cos(a),143*Math.cos(a)-z*Math.sin(a)];
 shape.lineTo(...arc(153,.54));shape.lineTo(...seat(64));shape.lineTo(...seat(-64));shape.lineTo(...arc(153,-.54));shape.closePath();
 for(let j=-3;j<=3;j++){const h=new T.Path();h.absarc(...arc(158.5,j*.13),3.3,0,tau,true);shape.holes.push(h);pin(gold,-60,158.5,0,3.2,410,a+j*.13)}
 plate(shape,lam,-60,400);
 for(const x of [-263,143])ring(gold,x,5,151,161,pi/2-a-.43,.86,30);
});
part('pole-insulation','Izolace a upevnění cívek','Izolace odděluje budicí cívku od jádra pólu. Příčné pásky přidržují dlouhé boky vinutí.','rotor',.36,0,-.46);
repeat(4,a=>{
 for(const s of [-1,1]){
  box(ivory,-60,109,s*38.65,400,64,1.25,a);
  box(ivory,-60,142.25,s*50.7,407,1.35,22.9,a);
  for(let i=0;i<5;i++){
   const x=-211+i*75.5;
   box(ivory,x,109.4,s*63.1,17,64,1.5,a);
   for(const y of [78,140.7])box(ivory,x,y,s*50.8,17,1.25,23.1,a);
  }
 }
 for(const x of [-261,141])box(0xc69e67,x,110,0,2,63,76,a);
});
stage('Cívky','Coils');
part('field-winding','Budicí cívky','Pod nástavci jsou čtyři soustředné svazky. Ploché vodiče se v rozích ohýbají kolem izolovaných jader pólů.','rotor',.36,0,-.46);
copies(4,sweep=>{
 // Rounded rectangular section. Outer layers wrap around the same corner centres.
 for(let j=0;j<14;j++)for(let k=0;k<5;k++){
  const y=80.9+4.38*j, rows=[];
  for(const [x,z,start] of [[135,25,0],[-255,25,pi/2],[-255,-25,pi],[135,-25,3*pi/2]]){
   for(let i=0;i<=7;i++){
    const a=start+i*pi/14;
    const profile=[];
    for(const [dr,dy] of [[-1.6,-2], [1.6,-2],[2.13,-1.47],[2.13,1.47],[1.6,2],[-1.6,2],[-2.13,1.47],[-2.13,-1.47]]){
     const R=17+4.52*k+dr;
     profile.push([x+R*Math.cos(a),y+dy,z+R*Math.sin(a)]);
    }
    rows.push(profile);
   }
  }
  sweep(rows);
 }
});
stage('Rotor','Rotor');
part('rotor-core','Hřídel a jádro rotoru','Čtyři vyniklé póly jsou součástí společného rotoru.','rotor',.18);
// One continuous lamination outline: no coincident end faces at the pole roots.
const core=new T.Shape(),rootAngle=Math.asin(38/77);
repeat(4,(a,i)=>{
 const local=(r,z)=>[-r*Math.sin(a)-z*Math.cos(a),r*Math.cos(a)-z*Math.sin(a)];
 core[i?'lineTo':'moveTo'](...local(143,-38));
 core.lineTo(...local(143,38));
 for(let k=0;k<=20;k++){
  const t=rootAngle+(pi/2-2*rootAngle)*k/20;
  core.lineTo(...local(77*Math.cos(t),77*Math.sin(t)));
 }
});
core.closePath();
const bore=new T.Path();bore.absarc(0,0,52,0,tau,true);core.holes.push(bore);
plate(core,lam,-60,400);
// Turned shaft. Each profile interval has its own normals at the shoulder.
// The small centre holes and machining reliefs are illustrative, in mm.
const spindle=[[0,-537],[5,-540],[5,-553],[8.46,-559],[33.5,-559],[35,-557.5],
 [35,-435],[34.5,-434.5],[34.5,-433],[39,-433],[40,-432],[40,-383],
 [40.5,-382],[51,-382],[52,-381],[52,143],[51,144],[45,144],
 [45,384],[44,385],[37.4,385],[37.4,386.5],[38,387.1],[38,496.5],
 [36.5,498],[9.46,498],[6,492],[6,476],[0,472.5]];
for(let i=1;i<spindle.length;i++){
 const [r0,x0]=spindle[i-1],[r1,x1]=spindle[i];
 const g=new T.LatheGeometry([new T.Vector2(r0,x0),new T.Vector2(r1,x1)],112);
 const dr=r1-r0,dx=x1-x0,len=Math.hypot(dr,dx);
 for(let j=0;j<=112;j++){
  const a=tau*j/112;
  for(const k of [2*j,2*j+1])g.attributes.normal.setXYZ(k,Math.sin(a)*dx/len,-dr/len,Math.cos(a)*dx/len);
 }
 add(g.rotateZ(-pi/2),dx<0?edge:steel);
}
// Batch by material within each independently removable assembly.
for(const p of parts){
 for(const [color,gs] of p.batches){
  const g=new T.BufferGeometry();
  for(const key of ['position','normal']){
   const values=new Float32Array(gs.reduce((n,s)=>n+s.attributes[key].array.length,0));
   let at=0;for(const s of gs){const arr=s.attributes[key].array;values.set(arr,at);at+=arr.length}
   g.setAttribute(key,new T.BufferAttribute(values,3));
  }
  g.scale(.001,.001,.001);
  const paint=[black,edge,iron].includes(color);
  p.object.add(new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:paint?.24:.58,roughness:paint?.51:.33,side:T.DoubleSide})));
 }
 delete p.batches;
}
return {title:{cs:'WEG AG10 · 250M B15T'},intro:{cs:'Čtyřpólový alternátor · SAE 1 / 14'},transparentStage:true,parts,reveal,axis:[1,0,0],initialView:[1.02,.29],
 lesson:{cs:'V nabídce Součást a řez zvol Jedna statorová cívka a Bez řezu. Sleduj, jak čelo propojuje boky v různých drážkách. Pak přepni na boční řez a porovnej průřez svazku s jednou budicí cívkou. Kruhové vodiče statoru vedou ve dvou vrstvách, ploché vodiče rotoru obepínají jeden pól. Model ukazuje dráhy vodičů bez přechodů mezi závity. Počty 12 vodičů ve svazku statoru a 70 průřezů na pól jsou zvolené pro názornost.\n\nSejmi víko a najdi regulátor nad svorkami. Odkryj kostru a roztoč rotor. Příruba zůstává pevná, zatímco kotouč na straně motoru přenáší otáčení na hřídel. Na opačném konci sleduj pevné póly budiče a jeho rotující kotvu. Šest diod na hřídeli napájí čtyři budicí cívky hlavního stroje. Při jedné otáčce projdou kolem zubu statoru dva páry pólů. Napětí proto vykoná dvě periody. Otáčení je zpomalené.\n\nWEG, Synchronous Alternators, 50042606, s. 30 a 49. Vnější kóty a připojení vycházejí z katalogu. Vnitřní rozměry, drážky, cívky, uložení a elektronika jsou názorná rekonstrukce. Model nezobrazuje úplné zapojení ani montážní postup.'}};
};
