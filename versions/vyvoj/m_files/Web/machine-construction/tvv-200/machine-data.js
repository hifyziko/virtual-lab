// TVV-200-2, millimetres. RD 34.45.605, table 2 and figures 1, 2, 4.
// Axis X from turbine to collector. Single-flow end winding variant.
window.MachineGeometry = T => {
const pi=Math.PI,tau=2*pi,pitch=tau/52,R=537.5,L=2175;
const parts=[], steel='#8897a5', copper='#cf713b';
const polar=(a,r,t=0)=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a)];
const xyz=(x,a,r,t=0)=>[x,...polar(a,r,t)];
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const slots=seq(36,i=>pi/2+Math.floor(i/18)*pi+((i%18)-8.5)*pitch);
let buf=[];
function tri(a,b,c){buf.push(...a,...b,...c)}
function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
function join(A,B,close=true){
 for(let j=0;j<A.length-(close?0:1);j++){
  const k=(j+1)%A.length;quad(A[j],A[k],B[k],B[j]);
 }
}
function solid(path,x0,x1,bore=0){
 const points=path.map(p=>new T.Vector2(...p));
 if(T.ShapeUtils.isClockWise(points)){points.reverse();path=path.slice().reverse()}
 const hole=bore?seq(144,i=>polar(-i*tau/144,bore)):[];
 path=path.concat(hole);
 const A=path.map(p=>[x0,...p]),B=path.map(p=>[x1,...p]);
 join(A.slice(0,points.length),B.slice(0,points.length));
 if(bore)join(A.slice(points.length),B.slice(points.length));
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(points,bore?[hole.map(p=>new T.Vector2(...p))]:[])){
  tri(A[k],A[j],A[i]);tri(B[i],B[j],B[k]);
 }
}
function lathe(profile,n=192){
 const rings=profile.map(([x,r])=>seq(n,i=>xyz(x,tau*i/n,r)));
 for(let j=1;j<rings.length;j++){
  const r0=profile[j-1][1],r1=profile[j][1],A=rings[j-1],B=rings[j];
  if(r0&&r1)join(A,B);
  else for(let i=0;i<n;i++){let k=(i+1)%n;if(r0)tri(A[i],A[k],B[i]);else if(r1)tri(A[i],B[k],B[i])}
 }
}
function sleeve(a,b,r,s,c=1,n=192){
 lathe([[a,r],[a,s-c],[a+c,s],[b-c,s],[b,s-c],[b,r],[a,r]],n);
}
function part(id,cs,en,desc,group,color,dx=0,metalness=.6,roughness=.32){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(buf,3));buf=[];g.scale(.001,.001,.001);
 g.computeVertexNormals();
 // Preserve planar shoulders, while interpolating normals only along
 // smooth faces. Group nearby normals at the same vertex by crease angle.
 const positions=g.attributes.position.array,normals=g.attributes.normal.array;
 if(id==='rotor-vents'||id==='gas-coolers'||id==='stator-core'||id==='slot-wedges'){
  // Preserve the sharp recesses in the ducts.
 }else{
 const buckets=new Map(),normalAt=new Array(normals.length/3);
 for(let i=0;i<positions.length;i+=3){
  const key=Math.round(positions[i]*1e5)+','+Math.round(positions[i+1]*1e5)+','+Math.round(positions[i+2]*1e5);
  const x=normals[i],y=normals[i+1],z=normals[i+2];
  let p=buckets.get(key);
  while(p&&p.x*x+p.y*y+p.z*z<.93)p=p.next;
  if(!p){p={x,y,z,sx:0,sy:0,sz:0,next:buckets.get(key)};buckets.set(key,p)}
  p.sx+=x;p.sy+=y;p.sz+=z;normalAt[i/3]=p;
 }
 for(let i=0;i<normalAt.length;i++){
  const p=normalAt[i],length=Math.sqrt(p.sx*p.sx+p.sy*p.sy+p.sz*p.sz)||1;
  normals[i*3]=p.sx/length;normals[i*3+1]=p.sy/length;normals[i*3+2]=p.sz/length;
 }
 }
 const m=new T.MeshStandardMaterial({color,metalness,roughness});
 parts.push({id,group,rotor:group==='rotor',name:{cs,en},description:desc,explode:[dx,0,0],object:new T.Mesh(g,m)});
}
// A single continuous end profile, including distinct planar shoulders.
// Unspecified transitions and centre bores are illustrative.
lathe([[-L,60],[-4702,60],[-4710,68],[-4710,409],[-4704,415],
 [-4604,415],[-4598,409],[-4598,304],[-4594,300],[-4165,300],[-4160,295],
 [-4160,215],[-4145,200],[-3580,200],[-3580,239],[-3576,243],[-3534,243],[-3530,239],
 [-3530,200],[-3260,200],[-3110,250],[-L,250],[-L,60]]);
lathe([[L,60],[L,250],[3130,250],[3260,200],[3530,200],[3530,240],[3534,244],[3576,244],[3580,240],
 [3580,200],[4020,200],[4020,224],[4026,230],[4230,230],[4235,225],[4235,145],[4550,145],[4550,140],[4900,140],
 [4900,138],[4980,138],[4980,260],[4985,265],[5055,265],[5060,260],[5060,68],[5052,60],[L,60]]);
const outline=[];
for(let i=0;i<36;i++){
 const a=slots[i],end=(slots[i+1]??slots[0]+tau),h=Math.asin(14/R),floor=R-35-129.5+16.25;
 const local=(r,t)=>outline.push(polar(a,r,t));
 local(R*Math.cos(h),-14);local(R-12,-14);local(R-19,-23);local(R-35,-23);local(R-35,-16.25);
 for(let j=0;j<=16;j++)local(floor-16.25*Math.sin(pi*j/16),-16.25*Math.cos(pi*j/16));
 local(R-35,16.25);local(R-35,23);local(R-19,23);local(R-12,14);
 const n=Math.ceil((end-a-2*h)*R/6);
 for(let j=0;j<n;j++)outline.push(polar(a+h+(end-a-2*h)*j/n,R));
}
solid(outline,-L,L,60);
part('forged-rotor','Výkovek a hřídel','Rotor forging','36 drážek je rozděleno do dvou skupin po 18. Mezi nimi zůstávají dva široké pólové zuby.','rotor',steel,4.6);
// Rectangular strips swept along a rounded rectangle unrolled from the cylinder.
// x extents from Fig. 4, columns I–IX. End bends are approximated.
function fieldStrip(pole,i,r){
 const X=[4530,4608,4686,4764,4842,4920,4998,5076,5154][i]/2;
 const a=pitch*(4.5+i), bend=53;
 const path=[];
 function add(x,s,t){ // t = direction of tangent on the developed cylinder
  const u=pole+s/r,dx=-Math.sin(t)*13.95,dy=Math.cos(t)*13.95;
  path.push([xyz(x+dx,u,r-3.49,dy),xyz(x-dx,u,r-3.49,-dy),
             xyz(x-dx,u,r+3.49,-dy),xyz(x+dx,u,r+3.49,dy)]);
 }
 for(let q=0;q<4;q++){
  const cx=(q===0||q===3?1:-1)*(X-bend),s=(q<2?1:-1)*(a*r-bend);
  for(let j=0;j<=8;j++){
   const t=(q+j/8)*pi/2;
   add(cx+bend*Math.cos(t),s+bend*Math.sin(t),t+pi/2);
  }
  if(q%2===1){
   const n=Math.ceil((a-bend/r)*22);
   for(let j=1;j<n;j++)add(q===1?-X:X,(q===1?1:-1)*(a*r-bend)*(1-2*j/n),q===1?-pi/2:pi/2);
  }
 }
 for(let k=0;k<path.length;k++)join(path[k],path[(k+1)%path.length]);
}
let coilSize;
for(let p=0;p<2;p++)for(let i=0;i<9;i++){
 for(let j=0;j<7;j++)for(let b=0;b<2;b++)fieldStrip(p*pi,i,393.2+j*14.64+b*7.09);
 if(!i&&!p)coilSize=buf.length/3;
}
part('field-winding','Budicí vinutí','Field winding','Na každém pólu je devět vnořených cívek. Každý ze sedmi závitů tvoří dvojice měděných pásů. Výjimkou jsou čela krajní cívky IX, kde předpis uvádí 8 a 6 závitů. Přechody mezi závity jsou zatím vynechány.','rotor',copper,4.6,.64,.31);
const field=parts.at(-1),single=new T.BufferGeometry();
for(const attr of ['position','normal'])single.setAttribute(attr,new T.BufferAttribute(field.object.geometry.attributes[attr].array.slice(0,coilSize*3),3));
const detail={...field,id:'rotorcoil-isolated',name:{cs:'Rotorová cívka',en:'One rotor coil'},group:'detail',rotor:false,viewOnly:'rotorcoil',explode:[0,0,0],object:new T.Mesh(single,field.object.material)};
// The retaining rings, fans and collectors can be removed separately.
// RD fig. 3b. Nine zones with alternating outlet and inlet.
// The side rails follow the wedge profile; holes cross the centre web.
const zones=[785.5,397,397,397,397,397,397,397,785.5];
const wedgeHoles=[];
let zx=-L;
for(const [i,length] of zones.entries()){
 const count=i===0||i===8?14:11;
 const x0=zx+.5,x1=zx+length-.5;
 for(let j=0;j<count;j++)wedgeHoles.push(x0+(j+.5)*(x1-x0)/count);
 for(const a of slots){
  for(const s of [-1,1]){
   const edge=[[R-34.6,13],[R-34.6,22.6],[R-19.3,22.6],[R-12,13.6],[R-.65,13.6],[R-.65,13]].map(([r,t])=>polar(a,r,t*s));
   solid(edge,x0,x1);
  }
 }
 zx+=length;
}
const ext=[[-L,-13],[L,-13],[L,13],[-L,13]];
const vents=wedgeHoles.map(x=>seq(10,j=>[x+7*Math.cos(j*tau/10),-7*Math.sin(j*tau/10)]));
const vecs=pp=>pp.map(p=>new T.Vector2(...p));
const triangles=T.ShapeUtils.triangulateShape(vecs(ext),vents.map(vecs));
for(const a of slots){
 const faces=ext.concat(...vents),map=r=>faces.map(([x,t])=>xyz(x,a,r,t));
 const lower=map(R-34.6),upper=map(R-.65);
 for(const [i,j,k] of triangles){
  tri(lower[i],lower[j],lower[k]);tri(upper[k],upper[j],upper[i]);
 }
 for(let j=4;j<lower.length;j+=10)join(upper.slice(j,j+10),lower.slice(j,j+10));
 for(const i of [1,3]){const k=(i+1)%4;quad(upper[i],upper[k],lower[k],lower[i])}
}
part('slot-wedges','Drážkové klíny','Slot wedges','Klíny zachycují odstředivou sílu působící na vodiče. Čtyři vstupní a pět výstupních pásem vede plyn k vinutí. Průměr a počet otvorů v pásmu jsou přibližné.','rotor','#546676',4.6);
for(const s of [-1,1]){
 const tube=(a,b,...rs)=>s<0?sleeve(-b,-a,...rs):sleeve(a,b,...rs);
 const band=[[2176,503],[2176,538],[2308,570],[2681,570],[2782,541],[2782,500],[2756,500],[2756,514],[2732,514],[2732,503],[2176,503]].map(([x,r])=>[s*x,r]);
 lathe(s>0?band:band.reverse());
 tube(2605,2731,251,502,4);tube(2732,2755,481,513,2);tube(2756,2782,482,499,2);
 for(let i=0;i<24;i++)pin(s*2743,...polar(tau*i/24,444),17,23,0,6);
 part((s<0?'front':'rear')+'-retaining-ring',s<0?'Bandáž u turbíny':'Bandáž u kroužků',s<0?'Drive end retaining ring':'Collector end retaining ring','Bandážový kruh zajišťuje čela rotorových cívek proti odstředivé síle.','rotor','#9da8ae',4.6+s*1.35);
}
for(const s of [-1,1]){
 sleeve(s*2940-80,s*2940+80,251,343,7);
 for(let i=0;i<24;i++){
  const a=i*tau/24;
  let last;
  for(let k=0;k<=8;k++){
   let f=k/8,r=343+f*312,B=seq(2,j=>seq(7,m=>{
    const t=(j?6-m:m)/6;
    return xyz(s*(2937+130*(t-.5)+32*f),a+.12*f,r,(-1+2*j)*6+(t-.5)*(-54-45*f)+60*t*(1-t));
   })).flat();
   if(s>0)B.reverse();
   if(last)join(last,B);
   if(k===8||k===0)for(let l=0;l<6;l++){
    const v=[B[l],B[l+1],B[12-l],B[13-l]];quad(...(k?v:v.reverse()));
   }
   last=B;
  }
 }
}
part('external-fan','Axiální ventilátory','Axial fans','Lopatky na obou koncích rotoru zajišťují oběh chladicího plynu. Profil a počet lopatek jsou odhady.','rotor','#758592',4.6);
// STO table 7.3. Insulated seats, 290 and 280 mm.
sleeve(4240,4549,145.3,166.5,2);
sleeve(4551,4896,140.3,166.5,2);
part('ring-insulator','Izolace kroužků','Collector insulation','Izolace odděluje sběrací kroužky od hřídele.','rotor','#493d37',5.45,.12);
for(let x of [4264,4664]){
 sleeve(x,x+200,166.88,227.8,4);
 for(let k=0;k<19;k++)sleeve(x+6+10*k,x+13+10*k,227.9,230,.38,96);
}
part('slip-rings','Sběrací kroužky','Slip rings','Přes dvojici kroužků se přivádí stejnosměrný proud do budicího vinutí.','rotor','#af7952',5.8);
// Painted witness lines for tracking rotation in side and end views.
const collector=parts.at(-1).object;
const collectorPaint=new T.MeshBasicMaterial({color:0xffe6a1});
for(const x of [4.264,4.664]){
 const stripe=new T.Mesh(new T.BoxGeometry(.202,.001,.022),collectorPaint);
 stripe.position.set(x+.1,.2305,0);
 collector.add(stripe);
 for(const end of [x-.0005,x+.2005]){
  const mark=new T.Mesh(new T.BoxGeometry(.001,.056,.022),collectorPaint);
  mark.position.set(end,.202,0);
  collector.add(mark);
 }
}

// Slotted liners and pressure strips, common slot profile as in RD fig. 2.
for(const a of slots){
 const liners=seq(17,k=>polar(a,389.25-16*Math.sin(pi*k/16),-16*Math.cos(pi*k/16)));
 liners.push(polar(a,502,16),polar(a,502,14.2));
 for(let k=16;k>=0;k--)liners.push(polar(a,389.25-14.2*Math.sin(pi*k/16),-14.2*Math.cos(pi*k/16)));
 liners.push(polar(a,502,-14.2),polar(a,502,-16));
 solid(liners,-2200,2200);
}
for(let s of [-1,1]){
 const tube=(a,b,...rs)=>s<0?sleeve(-b,-a,...rs):sleeve(a,b,...rs);
 tube(2176,2604,493,502,1);
 for(let n=0;n<8;n++)tube(2282+39*n,2290+39*n,385,492,1,80);
}
part('slot-lining','Drážková a čelní izolace','Rotor liners and spacers','Vložka ve tvaru U odděluje měď od výkovku. Mezi čely jsou distanční vložky. Pro názornost jsou nakresleny po celém obvodu.','rotor','#a18a5c',4.6,.12);
// RD figs. 12 and 48. Two insulated axial leads with radial take-offs.
for(const s of [-1,1]){
 const x=s>0?4270:4670;
 box(3660,s*24,0,2105,36,60);
 for(let end of [2652,x]){
  const h=end===2652?285:166;
  pin(end,s*(h+25)/2,0,17,h-25,1,24);
  pin(end,s*(h-5),0,23,16,1,6);
 }
 pipe([[2652,s*278,0],[2597,s*291,0],[2310,s*310,0],[2265,s*341,0],[2265,s*393,0]],13,12);
}
part('field-leads','Přívody v hřídeli','Excitation leads','Dva přívody v osovém vrtání jsou propojené s kroužky radiálními šrouby. Délka tyče přívodu je 2 105 mm podle RD, obr. 48. Detaily průchodů jsou schematické.','rotor','#b86536',4.6,.54);
// Abramov, tables on PDF pp. 56 and 68. 30 slots, 12-slot throw.
// Slotted bore; a single profile for all laminations in the web preview.
const bore=617.5,stPitch=tau/30,lip=Math.asin(25/bore);
const statPath=[];
for(let i=0;i<30;i++){
 const a=i*stPitch;
 for(const [r,t] of [[bore*Math.cos(lip),-25],[bore+12,-25],[bore+18,-31],[bore+29,-31],[bore+29,-25],[bore+190,-25],[bore+190,25],[bore+29,25],[bore+29,31],[bore+18,31],[bore+12,25]])statPath.push(polar(a,r,t));
 for(let k=0;k<4;k++)statPath.push(polar(a+lip+(stPitch-2*lip)*k/4,bore));
}
// Reverse the contours to use a circular outer boundary and slotted hole.
function statorPacket(a,b,r){
 const outer=seq(120,i=>polar(tau*i/120,r)),hole=statPath.slice().reverse();
 const A=outer.concat(hole).map(p=>[a,...p]),B=outer.concat(hole).map(p=>[b,...p]);
 join(A.slice(0,120),B.slice(0,120));join(A.slice(120),B.slice(120));
 const vectors=arr=>arr.map(p=>new T.Vector2(...p));
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(vectors(outer),[vectors(hole)])){
  tri(A[k],A[j],A[i]);tri(B[i],B[j],B[k]);
 }
}
const packet=(4300-70*10)/71;
for(let i=0;i<71;i++){
 const x=-2150+i*(packet+10);
 statorPacket(x,x+packet,1250);
}
for(const s of [-1,1]){
 const x=s*2187;sleeve(x-36,x+36,860,1220,7);
}
part('stator-core','Svazek statoru','Stator core','Vrtání má průměr 1 235 mm. Proti rotoru o průměru 1 075 mm zbývá radiální mezera 80 mm. Sedmdesát radiálních kanálů mezi pakety vede vodík k mezeře.','stator','#536575',-2.7,.45);
// STO fig. on PDF page 14. Two inclined layers with straight entry,
// support hoops, insulation ties and a tangential run-out at the nose.
function V(p){return new T.Vector3(...p)}
function pipe(pp,r,n=10,samples=0,closed=false){
 const path=new T.CatmullRomCurve3(pp.map(V),closed);
 const g=new T.TubeGeometry(path,samples||Math.max(8,pp.length*3),r,n,closed);
 const pos=g.attributes.position.array;
 for(const i of g.index.array)buf.push(pos[i*3],pos[i*3+1],pos[i*3+2]);
 g.dispose();
}
const riseAt=x=>{
 const t=Math.abs(x)-2150;
 // Rounded onset and end of the incline; 0.34 gradient on the conical support.
 const ramp=d=>d<=0?0:d<90?d*d/180:d-45;
 return .34*(ramp(t-55)-ramp(t-750));
};
const turn=f=>{
 const b=.14;
 return f<b?f*f/(2*b*(1-b)):f>1-b?1-(1-f)**2/(2*b*(1-b)):(f-b/2)/(1-b);
};
function barStation(i,layer,side,f){
 const x=2150+948*f,r=686+81*layer+riseAt(x);
 const a=stPitch*(i+side*(1-2*layer)*6*turn(f));
 const phi= Math.atan2((1-2*layer)*r*stPitch*6*Math.min(1,f/.14,(1-f)/.14)/.86,948);
 return [side*x,a,r,phi];
}
function sectionAt([x,a,r,p],w=22,d=34){
 return [[-d,w-3],[-d,-w+3],[-d+3,-w],[d-3,-w],[d,-w+3],[d,w-3],[d-3,w],[-d+3,w]]
 .map(([dr,t])=>xyz(x-t*Math.sin(p),a,r+dr,t*Math.cos(p)));
}
function sweep(rings){
 for(let k=1;k<rings.length;k++)join(rings[k-1],rings[k]);
 const A=rings[0],B=rings.at(-1);
 for(let k=1;k<A.length-1;k++){tri(A[0],A[k+1],A[k]);tri(B[0],B[k],B[k+1])}
}
function barStations(i,layer){
 return [-1,1].flatMap(s=>seq(33,k=>barStation(i,layer,s,s<0?1-k/32:k/32)));
}
for(let i=0;i<30;i++)for(let layer=0;layer<=1;layer++)
 {
 const pp=barStations(i,layer);
 const outer=pp.map(p=>sectionAt(p)),inner=pp.map(p=>sectionAt(p,18.9,29.3));
 for(let k=1;k<pp.length;k++){
  join(outer[k-1],outer[k]);join(inner[k],inner[k-1]);
 }
 join(inner[0],outer[0]);join(outer.at(-1),inner.at(-1));
}
part('bar-wrap','Izolace statorových tyčí','Bar groundwall insulation','Třicet drážek, dvě vrstvy a krok dvanáct drážek. Vidíš vnější izolaci tyčí. Čela se rozbíhají na kuželové ploše. Přesná prostorová dráha je rekonstrukce.','stator','#c79562',-.12,.13);
for(let i=0;i<30;i++)for(let layer=0;layer<=1;layer++){
 const pp=barStations(i,layer);
 for(let column=0;column<4;column++){
  const t=(column-1.5)*9.1;
  sweep(pp.map(([x,a,r,p])=>[[-27,4.35],[-27,-4.35],[27,-4.35],[27,4.35]].map(([dr,v])=>xyz(x-(v+t)*Math.sin(p),a,r+dr,(v+t)*Math.cos(p)))));
 }
}
part('stator-bars','Měď pod izolací','Copper under insulation','Čtyři sloupce vodičů pod společnou izolací. Přeložení a dutiny zobrazíš v samostatné Roebelově tyči.','stator','#c66935',-.12,.62);
for(const s of [-1,1])for(let i=0;i<30;i++){
 const a=i*stPitch;
 for(const r of [686,767]){
  const y=r+riseAt(3098);
  const x=s*3143;
  solid([[-35,-21],[-29,-27],[29,-27],[35,-21],[35,21],[29,27],[-29,27],[-35,21]].map(([dr,t])=>polar(a,y+dr,t)),x-45,x+45);
 }
 // Contact head with round bends in axial section.
 const h=686+riseAt(3098);
 const pp=[[3166,h],[3200,h],[3222,h+14],[3222,h+67],[3200,h+81],[3166,h+81]];
 pipe(pp.map(([x,r])=>xyz(s*x,a,r)),21,12,16);
}
part('stator-copper','Hlavice tyčí','Bar heads','Hlavice spojují konce tyčí. Model ukazuje hydraulické větve, elektrické zapojení fází není zakresleno.','stator','#b66b3a',-.12,.62);
const ties=[2360,2500,2640,2780,2920];
for(const s of [-1,1])for(const x of ties){
 const r=767+riseAt(x)+50;
 lathe([[s*x-15,r-11],[s*x-15,r+9],[s*x-11,r+13],[s*x+11,r+13],[s*x+15,r+9],[s*x+15,r-11],[s*x-15,r-11]],96);
}
for(const s of [-1,1])for(let i=0;i<30;i+=2){
 const a=stPitch*i;
 const points=ties.map(x=>{
  const r=767+riseAt(x)+65;
  return [[r,-18],[r+44,-18],[r+44,18],[r,18]].map(([y,t])=>xyz(s*x,a,y,t));
 });
 points.unshift([[864,-18],[977,-18],[977,18],[864,18]].map(([y,t])=>xyz(s*2223,a,y,t)));
 if(s<0)points.reverse();
 sweep(points);
}
part('basket-support','Podpěry a opěrné kruhy','End winding supports','Opěrné kruhy a konzoly přenášejí síly z čel do přítlačné desky. Vycházejí z řezu statorem v STO, opakování po obvodu je odhad.','stator','#735345',-.12,.16);
for(let i=0;i<30;i++)for(const s of [-1,1])for(const x of ties){
 const f=(x-2150)/948;
 for(let l=0;l<2;l++){
  const rings=[-.012,.012].map(t=>sectionAt(barStation(i,l,s,f+t),24.8,36.3));
  sweep(s<0?rings.reverse():rings);
 }
}
part('basket-ties','Bandáže tyčí','Insulating ties','Izolační úvazky zajišťují obě vrstvy proti vzájemnému pohybu.','stator','#e1d3ae',-.12,.05);
// Abramov, pp. 35–37. A pair of headers on the turbine side.
// Alternating inlet and outlet heads and adjacent return links are schematic.
const headR=686+riseAt(3098),hydroR=layer=>headR+81*layer;
const headerR=i=>i%2===0?1195:1340;
const hose=i=>{
 const a=stPitch*i,r=headerR(i),j=i%2===0?0:1;
 return [[-2490,r],[-2800,r],[-3140,r-10],[-3260,r-48],[-3320,hydroR(j)+74],[-3292,hydroR(j)],[-3222,hydroR(j)]].map(([x,y])=>xyz(x,a,y));
};
const link=(i,l)=>seq(9,k=>xyz(3210+93*Math.sin(pi*k/8),stPitch*(i+.5-.5*Math.cos(pi*k/8)),hydroR(l)));
for(let j=0;j<2;j++){
 const r=headerR(j);
 pipe(seq(64,k=>xyz(-2490,k*tau/64,r)),43,14,144,true);
 const a=pi+(.31-j*.62);
 pipe([xyz(-2490,a,r),xyz(-2575,a,r+10),xyz(-2665,a,r+110),xyz(-2670,a,1490),xyz(-2670,a,1840)],33,14);
 for(let i=j;i<30;i+=2){
  const u=stPitch*i;
  pin(-2546,...polar(u,r),25,82,0,12);
  pin(-2586,...polar(u,r),31,24,0,6);
 }
 part(j?'water-out':'water-in',j?'Sběrač ohřáté vody':'Rozdělovač vody',j?'Return manifold':'Supply manifold',j?'Sem se vrací ohřátý destilát.':'Rozdělovač na straně turbíny napájí přes izolační hadice hlavice tyčí.','stator',j?'#bd6541':'#2789ae',-.12,.38);
}
for(let i=0;i<30;i++)pipe(hose(i),15,10,19);
part('water-hose','Izolační hadice','Insulating hoses','Hadice hydraulicky spojují hlavice a kolektory. Délka a zakřivení jsou přibližné.','stator','#e0d9b8',-.12,.09);
for(let i=0;i<30;i+=2)for(let l=0;l<=1;l++)pipe(link(i,l),13,10,16);
part('water-links','Vratné trubky','Water return bends','Na straně kroužků přechází destilát měděnými trubkami do následujících tyčí. Párování je schematické.','stator','#c37948',-.12,.59);
for(let j=0;j<2;j++)for(let i=0;i<6;i++){
 const a=(i+.5)*tau/6,r=headerR(j);
 pin(-2337,...polar(a,r),24,222,0,12);
 for(let k=0;k<4;k++)pin(-2280-38*k,...polar(a,r),39,14,0,16);
 if(j)pipe([xyz(-2242,a,1195),xyz(-2242,a,1340)],22,10,3);
}
part('water-insulators','Podpěrné izolátory','Support insulators','Kruhová potrubí jsou elektricky oddělena od přítlačné desky.','stator','#e8ede7',-.12,.07);
// Four horizontal gas coolers. The number of tubes and fins is reduced
// for the preview. Neither cooling-water circuit mixes with the hydrogen.
const coolerAngles=seq(4,i=>pi/4+i*pi/2);
for(const a of coolerAngles){
 const rect=(dr,dt)=>[[1400-dr,-dt],[1400+dr,-dt],[1400+dr,dt],[1400-dr,dt]].map(p=>polar(a,...p));
 for(let n=0;n<77;n++){
  const x=-2090+55*n;
  solid(rect(102,186),x-2,x+2);
 }
 for(let y of [-66,0,66])for(let t of [-142,-71,0,71,142])
  pin(0,...polar(a,1400+y,t),15,4260,0,10);
 for(let s of [-1,1]){
  const x=2140*s;
  solid(rect(114,198),x-42,x+42);
  for(let t of [-145,145])for(let y of [1330,1470])pin(s*2194,...polar(a,y,t),20,26,0,6);
 }
}
part('gas-coolers','Čtyři chladiče vodíku','Four hydrogen coolers','Ventilátory ženou ohřátý vodík přes žebrované trubky s chladicí vodou. Poloha kolem obvodu, rozměry a hustota žeber jsou názorné.','cooling','#668f99',-3.75,.48);
for(const a of coolerAngles)for(const t of [-80,80]){
 const x=t<0?2700:2850;
 pipe([xyz(2182,a,1400,t),xyz(x-40,a,1400,t),xyz(x,a,1445,t),xyz(x,a,1840,t)],26,12);
 pipe([xyz(x,a,1740,t),xyz(x,a,1770,t)],51,16,2);
}
part('coolant-ports','Voda chladičů','Exchanger water','Voda v trubkách chladičů odvádí teplo z vodíku. Je oddělená od destilátu uvnitř statorových tyčí.','cooling','#578294',-3.75,.42);

// Fan guide rings. Tip clearance 3 mm (STO 8.2, radial clearance).
for(const s of [-1,1]){
 const profile=[[2830,682],[2885,658],[3017,658],[3060,692],[3060,714],[3017,677],[2885,677],[2830,701],[2830,682]].map(([x,r])=>[s*x,r]);
 lathe(s<0?profile.reverse():profile,128);
}
part('fan-guide','Usměrňovací prstence','Fan shrouds','Prstence kolem špiček lopatek oddělují sací a výtlačný prostor. Radiální vůle 3 mm odpovídá tabulce 8.2 STO.','cooling','#657787',-.12,.45);
// STO fig. 5.1. External envelope and support details are schematic.
const paint='#216988',rim='#4389a3';
function box(x,y,z,l,h,w){
 const rect=[[y-h/2,z-w/2],[y+h/2,z-w/2],[y+h/2,z+w/2],[y-h/2,z+w/2]];
 solid(rect,x-l/2,x+l/2);
}
function pin(x,y,z,r,len,axis=0,n=12){
 const start=buf.length;
 lathe([[-len/2,0],[-len/2,r],[len/2,r],[len/2,0]],n);
 for(let i=start;i<buf.length;i+=3){
  let [u,v,w]=buf.slice(i,i+3);
  if(axis===1)[u,v,w]=[w,u,v];if(axis===2)[u,v,w]=[v,w,u];
  buf[i]=u+x;buf[i+1]=v+y;buf[i+2]=w+z;
 }
}
sleeve(-3400,3400,1550,1730,14);
for(let s of [-1,1]){
 const x=3335*s;
 sleeve(x-65,x+65,1548,1810,7);
 for(let dx of [850,2140,2990])sleeve(s*dx-24,s*dx+24,1731,1757,4);
 for(let t of [-1,1]){
  const X=1470*s,Z=1715*t;
  box(X,-315,Z,1700,78,530);
  box(X,235,Z,1620,48,426);
  for(let offset of [-775,-635,635,775])box(X+offset,-28,Z,44,491,396);
  box(X,0,t*1745,1190,435,84);
  pin(X,0,t*1810,177,49,2,64);
  pin(X,0,t*1842,119,15,2,64);
 }
}
part('frame','Plášť a boční patky','Frame and feet','Tvar skříně a patek vychází z celkového pohledu. Vnitřní chladicí okruh je vynechán.','housing',paint,-5.6,.24,.42);
for(const s of [-1,1]){
 const ring=(x,w,r,R)=>sleeve(s*x-w/2,s*x+w/2,r,R,5);
 ring(3448,94,320,1802);ring(3513,34,1320,1635);ring(3516,40,325,660);ring(3555,38,280,466);
 for(let j=0;j<20;j++){
  const a=tau*j/20;
  solid([[647,-15],[1310,-9],[1310,9],[647,15]].map(p=>polar(a,...p)),s*3523-27,s*3523+27);
 }
 for(const [N,r,x,d] of [[64,1710,3519,30],[20,544,3551,22]]){
  for(let j=0;j<N;j++)pin(s*x,...polar(tau*(j+.5)/N,r),d,2*(x===3519?24:15),0,6);
 }
 part((s<0?'front':'rear')+'-shield',s<0?'Štít u turbíny':'Štít u kroužků',s<0?'Drive end shield':'Collector end shield','Štít uzavírá plášť stroje okolo hřídele. Žebra a spojovací díly jsou schematické.','housing',rim,s<0?-6.65:6.4,.29);
}
for(const s of [-1,1]){
 for(let t of [-1,1])for(let i=-1;i<=1;i++)for(let j of [-1,1])
  pin(1470*t+i*472,j*146,1800*s,23,26,2,6);
}
part('front-holder','Spojovací šrouby','Fasteners','Rozmístění šroubů je ilustrativní.','housing','#b7c1c8',-5.6,.67);
for(let s of [-1,1]){
 sleeve(3770*s-171,3770*s+171,201,383,12);
 sleeve(3770*s-130,3770*s+130,384,420,7);
 box(3770*s,-384,0,405,95,890);
 for(let z of [-348,348])pin(3770*s,-317,z,42,38,1,6);
}
part('bearing','Ložisková tělesa','Bearing housings','Ložiskové pánve obklopují čepy hřídele. Vnitřní rozvod oleje je vynechán.','housing','#4d6877',.3);
// Brush pockets, spring fingers and flexible copper shunts (STO card 21).
function brushEach(fn){
 for(const x of [4364,4764])for(let i=0;i<8;i++)for(const d of [-60,0,60])fn(x+d,tau*i/8);
}
function padAt(x,a,y0,y1,z0,z1,len){
 solid([[y0,z0],[y1,z0],[y1,z1],[y0,z1]].map(p=>polar(a,...p)),x-len/2,x+len/2);
}
brushEach((x,a)=>padAt(x,a,230.1,307,-17,17,45));
part('brushes','Uhlíkové kartáče','Carbon brushes','K pevně uloženým kartáčům se přivádí budicí proud. Čelo kartáče klouže po otáčejícím se kroužku. Uspořádání skupin je názorné.','housing','#2f343b',6.9,.12);
for(const x of [4364,4764]){
 sleeve(x-11,x+11,376,404,3,96);
 for(let i=0;i<8;i++){
  const a=i*tau/8;
  padAt(x,a,302,382,-32,-21,176);
  pin(x+19,...polar(a,390),12,16,0,6);
 }
}
brushEach((x,a)=>{
 padAt(x,a,347,354,-24,24,48);
 for(const z of [-23,19])padAt(x,a,247,302,z,z+4,52);
 for(const d of [-25,25])padAt(x+d,a,247,302,-19,19,4);
});
part('brush-holder','Držáky kartáčů','Brush holders','Každý kartáč je veden v pouzdře. Pružina ho dotlačuje na sběrací kroužek.','housing','#b6965e',6.9);
brushEach((x,a)=>{
 pipe([[305,0],[320,6],[341,6],[358,-12],[348,-27],[327,-22]].map(([r,t])=>xyz(x-8,a,r,t)),3.3,6,12);
 pipe(seq(40,k=>xyz(x+10+9*Math.sin(k*pi/4),a,309+k*1.04,9*Math.cos(k*pi/4))),1.65,5,39);
});
part('brush-shunts','Pružiny a měděné přívody','Springs and shunts','Pružina zajišťuje přítlak. Ohebná měděná spojka vede proud mezi kartáčem a držákem.','housing','#b46732',6.9);
for(let s of [-1,1]){
 const tube=(a,b,...rs)=>s<0?sleeve(-b,-a,...rs):sleeve(a,b,...rs);
 tube(3374,3505,207,253,3);tube(3391,3437,254,318,2);tube(3472,3497,254,318,2);
 for(let i=0;i<4;i++)tube(3510+19*i,3522+19*i,248,277,2);
}
part('seals','Hřídelové ucpávky','Shaft seals','Těsnicí kroužky oddělují vnitřní vodíkovou atmosféru od okolí. Rozvod těsnicího oleje je vynechán.','housing','#958970',.3);

// Six water-cooled terminals on a common plate, two rows (Abramov fig. 2.39b).
box(2770,-1700,0,939,120,1280);
for(let x of [2550,2990])for(let z of [-416,0,416]){
 pin(x,-1776,z,155,32,1,32);
 for(let i=0;i<8;i++){
  const t=i*tau/8;
  pin(x+131*Math.cos(t),-1801,z+131*Math.sin(t),12,18,1,6);
 }
}
part('terminals','Deska průchodek','Terminal plate','Na společné desce jsou dvě řady po třech průchodkách. Rozteče jsou přibližné.','housing',paint,-5.6,.25);
for(let x of [2550,2990])for(let z of [-416,0,416]){
 pin(x,-1684,z,81,698,1,32);
 for(let j=0;j<5;j++)pin(x,-1812-j*46,z,109,17,1,32);
 for(let j=0;j<3;j++)pin(x,-1412-j*48,z,98,17,1,32);
}
part('bushings','Porcelánové průchodky','Porcelain bushings','Izolátory oddělují vývody vinutí od kovové desky skříně.','housing','#d6d8d1',-5.6,.03);
for(let x of [2550,2990])for(let z of [-416,0,416]){
 pin(x,-1685,z,51,890,1,32);pin(x,-2059,z,72,48,1,24);
 box(x,-2166,z,110,93,76);
 for(let dir of [-1,1])pin(x+dir*23,-1214,z,12,54,1,12);
}
part('leads','Šest vývodů statoru','Six terminals','Začátky a konce tří fází. Nahoře jsou dvě přípojky pro chlazení každého vývodu. Vnitřní sběrnice a trasy jejich hadic nejsou doložené.','housing','#b97a4e',-5.6,.58);
for(let i=0;i<12;i++){
 const a=tau*i/12;
 solid([[1251,-30],[1310,-30],[1310,30],[1251,30]].map(p=>polar(a,...p)),-2140,2140);
 for(let x of [-1920,-640,640,1920])padAt(x,a,1310,1551,-19,19,88);
}
part('stator-mount','Podélná žebra a závěsy','Stator supports','Žebra přenášejí síly mezi svazkem a pláštěm. Profil a rozložení jsou odhadem z celkového řezu.','housing','#476675',-2.7,.34);
// Selected hydraulic paths. Samples are positions, not measured flow rates.
const studies={
 water:{cs:'Voda',en:'Water',flow:true},
 gas:{cs:'Vodík',en:'Hydrogen',flow:true},
 vent:{cs:'Drážka',en:'Slot',flow:true},
 excitation:{cs:'Buzení',en:'Excitation'}
};
const revealOrder=[
 ['Štíty','Shields','front-shield rear-shield front-holder'],
 ['Kostra','Frame','frame bushings terminals'],
 ['Chlazení','Cooling','coolant-ports gas-coolers fan-guide'],
 ['Uložení','Supports','external-fan bearing brush-holder brushes brush-shunts seals leads stator-mount'],
 ['Stator','Stator','stator-core'],
 ['Rozvod','Pipes','basket-support basket-ties water-in water-out water-hose water-links water-insulators'],
 ['Izolace','Insulation','bar-wrap'],
 ['Měď','Copper','stator-bars stator-copper'],
 ['Bandáž','Retainers','slip-rings ring-insulator rear-retaining-ring front-retaining-ring slot-wedges slot-lining field-leads'],
 ['Cívky','Coils','field-winding'],
 ['Rotor','Rotor','forged-rotor']
];
const study=[],tracks={};
function panel(id,cs,en,description){
 const object=new T.Group();
 study.push({id:'show-'+id,viewOnly:id,group:'detail',name:{cs,en},description,explode:[0,0,0],object});
 tracks[id]=[];
 return object;
}
function borrow(panel,keys,alpha=1){
 for(const id of keys){
  const m=parts.find(p=>p.id===id).object.clone();
  m.material=m.material.clone();
  if(alpha<1){m.material.transparent=true;m.material.opacity=alpha;m.material.depthWrite=false}
  panel.add(m);
 }
}
function attach(panel,color,opacity=1){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(buf,3));buf=[];g.scale(.001,.001,.001);g.computeVertexNormals();
 panel.add(new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.36,metalness:.3,transparent:opacity<1,opacity,depthWrite:opacity>=1})));
}
const cold='#00cbff',hot='#ff8239';
function route(id,path,color,w,n){
 const panel=study.find(p=>p.viewOnly===id).object;
 const curve=new T.CatmullRomCurve3(path.map(v=>V(v).multiplyScalar(.001)));
 const tube=new T.Mesh(new T.TubeGeometry(curve,Math.max(40,path.length*3),w*.001,8,false),
   new T.MeshBasicMaterial({color,toneMapped:false,depthTest:false,transparent:true,opacity:.84,depthWrite:false}));
 tube.renderOrder=12;panel.add(tube);
 const geo=new T.ConeGeometry(w*.00265,w*.007,14);
 const material=new T.MeshBasicMaterial({color:color===cold?'#aff7ff':'#ffe6a5',toneMapped:false,depthTest:false,transparent:true,depthWrite:false});
 const marks=new T.InstancedMesh(geo,material,n);marks.renderOrder=13;marks.frustumCulled=false;panel.add(marks);
 const up=new T.Vector3(0,1,0),o=new T.Object3D();
 const run=t=>{
  for(let k=0;k<n;k++){
   const u=(k+.5+t*.38)%n/n;
   o.position.copy(curve.getPointAt(u));o.quaternion.setFromUnitVectors(up,curve.getTangentAt(u));
   o.updateMatrix();marks.setMatrixAt(k,o.matrix);
  }
  marks.instanceMatrix.needsUpdate=true;
 };
 tracks[id].push(run);run(0);
}
const water=panel('water','Vodní větev statoru','Stator water path','Od rozdělovače vede izolační hadice do hlavice. Průtok se rozdělí do dvou tyčí. Měděné trubky převádějí vodu na opačné straně do další dvojice. Zobrazená dvojice vratných spojů je názorná.');
borrow(water,['water-in','water-out','water-insulators']);
const barPoints=(i,l)=>barStations(i,l).flatMap(([x,a,r],k)=>{
 const p=xyz(x,a,r);
 return k===32?[p,xyz(-2000,a,r),xyz(0,a,r),xyz(2000,a,r)]:[p];
});
const inlet=6;
for(const i of [inlet,inlet+1])pipe(hose(i),23,12,24);
attach(water,'#ded2b1');
for(let l=0;l<=1;l++){
 const start=inlet+6*(1-2*l);
 const toRing=barPoints(start,l),back=barPoints(start+1,l).reverse();
 const u=inlet+12*(1-2*l),y=hydroR(l);
 const bend=link(u,l);
 for(const i of [start,start+1])sweep(barStations(i,l).map(p=>sectionAt(p)));
 for(const i of [inlet,inlet+1]){
  const a=i*stPitch;
  pipe([xyz(-3098,a,y),xyz(-3190,a,y),xyz(-3222,a,headR+40)],29);
 }
 pipe([toRing.at(-1),...bend,back[0]],24);
 route('water',[xyz(-3222,inlet*stPitch,headR+40),xyz(-3160,inlet*stPitch,y),...toRing,...bend.slice(0,5)],cold,10,7);
 route('water',[...bend.slice(4),...back,xyz(-3160,(inlet+1)*stPitch,y),xyz(-3222,(inlet+1)*stPitch,headR+40)],hot,10,7);
}
attach(water,'#dc9c62');
route('water',[...hose(inlet),xyz(-3222,inlet*stPitch,headR+40)],cold,10,2);
route('water',[xyz(-3222,(inlet+1)*stPitch,headR+40),...hose(inlet+1).reverse()],hot,10,2);
const gas=panel('gas','Oběh vodíku','Hydrogen circulation','Ventilátory odsávají ohřátý vodík z mezery. Po ochlazení ve čtyřech výměnících proudí zpět radiálními kanály svazku. Šipky ukazují příklady cest plynu, nikoli výpočet proudového pole.');
borrow(gas,['gas-coolers','coolant-ports','fan-guide']);
const gasRotor=new T.Group();
gas.add(gasRotor);
study.at(-1).spinTarget=gasRotor;
borrow(gasRotor,['external-fan','forged-rotor','slot-wedges','rear-retaining-ring','front-retaining-ring']);
borrow(gas,['stator-core'],.095);
for(const s of [-1,1]){
 const a=s===1?pi/4:3*pi/4;
 const duct=2150-packet-5-19*(packet+10);
 const pts=pp=>pp.map(([x,r])=>xyz(s*x,a,r));
 route('gas',pts([[duct,578],[1900,578],[2530,583],[2900,530],[3145,530],[3180,914],[2940,1480],[2350,1500],[1580,1500],[duct,1400]]),hot,15,7);
 route('gas',pts([[duct,1400],[duct,1260],[duct,780],[duct,578]]),cold,15,2);
}

const vent=panel('vent','Kanál rotoru','Rotor duct','Vodík vstupuje klínem, prochází šikmým kanálem po boku měděných pásů, obrací se u zaobleného dna a vrací se druhou stranou. Zobrazen je princip jedné větve podle RD, obr. 3b.');
for(let k=0;k<14;k++)box(0,393.2+Math.floor(k/2)*14.64+k%2*7.09,0,562,6.98,27.9);
attach(vent,'#c47442',.68);
for(const s of [-1,1])box(0,520,s*18,562,34,8);
attach(vent,'#8997a5');
for(let j=-1;j<=1;j++){
 const x=j*46;
 route('vent',[[x-198.5,554,10],[x-198.5,528,10],[x-176,500,14],[x-93,443,14],[x-13,389,14],[x,380,10],[x,377,0]],cold,1.9,3);
 route('vent',[[x,377,0],[x,380,-10],[x+13,389,-14],[x+93,443,-14],[x+176,500,-14],[x+198.5,528,-10],[x+198.5,554,-10]],hot,1.9,3);
}
const excitation=panel('excitation','Přívod buzení','Excitation circuit','Prohlédni si pevné uhlíky a pružiny nad kroužky. Proud prochází přes kroužky a radiální šrouby do dvojice tyčí uvnitř hřídele. Výkovek je zde skrytý.');
borrow(excitation,['brushes','brush-holder','brush-shunts']);
const collectorRotor=new T.Group();
excitation.add(collectorRotor);
study.at(-1).spinTarget=collectorRotor;
borrow(collectorRotor,['field-leads']);
borrow(collectorRotor,['slip-rings','ring-insulator'],.43);
parts.push(...study);
// Fit each component independently. A single shared box overestimates
// the width of the machine near the ends of the long narrow shaft.
parts.push(detail);
for(const p of parts){
 const box=new T.Box3().setFromObject(p.object),lo=box.min,hi=box.max;
 p.fitPoints=[];
 if(p.id==='forged-rotor'||p.id==='external-fan'||p.id==='frame'||p.id.includes('shield')){
  const bins=new Map(),a=p.object.geometry.attributes.position.array;
  for(let i=0;i<a.length;i+=3){
   const key=Math.floor(a[i]*20),r=a[i+1]**2+a[i+2]**2;
   bins.set(key,Math.max(bins.get(key)||0,r));
  }
  for(const [key,r2] of bins)for(const x of [key/20,(key+1)/20])
   for(let j=0;j<20;j++)p.fitPoints.push(new T.Vector3(...xyz(x,tau*j/20,Math.sqrt(r2))));
 }else{
  for(const x of [lo.x,hi.x])for(const y of [lo.y,hi.y])for(const z of [lo.z,hi.z])
   p.fitPoints.push(new T.Vector3(x,y,z));
 }
}
return {studies,revealOrder,stableMobileCanvas:true,barLink:'../hladky-rotor/roebel.html?stroj=tvv-200',animateFlow:(id,t)=>{for(const draw of tracks[id]||[])draw(t)},title:{cs:'Turbogenerátor TVV‑200‑2',en:'TVV‑200‑2 generator'},intro:'Výuková rekonstrukce podle RD 34.45.605, STO 015‑2009 a Abramova. Modrá označuje chladnější médium, oranžová ohřáté.',lesson:'V nabídce Zobrazit zvol Voda. Sleduj rozdělení proudu do dvou tyčí a návrat přes měděné trubky do další dvojice. V pohledu Vodík zastav tok a sleduj, jak se oba ventilátory otáčejí s rotorem. Spusť tok a zastav rotor. Šipky dál ukazují cestu vodíku, protože obě animace lze pozastavit nezávisle. Ventilátory odvádějí ohřátý plyn z mezery k chladičům. Ochlazený plyn se radiálními kanály svazku vrací do mezery. V pohledu Drážka sleduj, jak se plyn dostane až pod měděné pásy. Směry jsou názorné, rychlosti a teploty se nepočítají.\n\nZvol Buzení a sleduj světlé značky na kroužcích. Kroužky a přívody se otáčejí s hřídelí. Pevné kartáče po kroužcích kloužou a udržují elektrické spojení s budicím vinutím. Zvol Bez kostry a sleduj pohyb rotoru. Tlačítkem Zastavit rotor si pohyb pozastav a následně ho znovu spusť. Sleduj, že se spolu s hřídelí otáčejí oba kroužky, zatímco statorové tyče zůstávají na místě. Vrať se k celku a posouvej Odkrývání až na Cívky. Stejnosměrný proud v budicím vinutí vytváří dva magnetické póly. Při jedné mechanické otáčce projde kolem statorové tyče severní i jižní pól. Při 3 000 ot/min se tak indukované napětí opakuje 50krát za sekundu. Animace je zpomalená. Odkrýváním přejdi od izolace k mědi. Tlačítkem Roebelova tyč otevři detail vodičů. Tvar čel a skříně je přibližný. Model ukazuje vybrané větve chlazení. Nezobrazuje úplné zapojení fází ani všechny rozvody chladiva.',parts,center:[0,0,0],axis:[1,0,0],fitToParts:true,studioFinish:true,initialView:[2.24,.29],fieldOfView:29};
};

