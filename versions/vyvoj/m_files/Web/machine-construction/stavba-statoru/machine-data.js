// Generator stator winding, visual reconstruction. Local coordinate +X along shaft, dimensions in metres.
(()=>{
const section=window.createPartSection;
window.createPartSection=(T,o)=>{
 const index=id=>o.parts.findIndex(g=>g.userData.partId===id);
 return section(T,{...o,selected:()=>o.selected()<0?index('winding'):o.selected(),singles:[
 [index('winding'),54,'Jedna cívka','One coil'],[index('pack'),42,'Jeden paket','One packet'],[index('ribs'),11,'Jeden příčný prstenec','One transverse ring']]});
};
window.MachineGeometry=T=>{
const parts=[],reveal=[{cs:'Celek',en:'All',remove:[]}];
const cream=0xc99d54,rim=0xe3bb75,blue=0x165ca1,cyan=0x42a6c4,gray=0x8292a5,steel=0x4c5868,brass=0xc67b39,ivory=0xdedacc;
const tau=Math.PI*2,N=54,step=tau/N,pi=Math.PI;
const v=(...a)=>new T.Vector3(...a),polar=(x,r,a)=>v(x,r*Math.cos(a),r*Math.sin(a));
const matrix=(x=0,y=0,z=0,a=0)=>new T.Matrix4().makeRotationX(a).setPosition(x,y,z);
const round=(n,x=0,r=0,a=0)=>Array.from({length:n},(_,i)=>{const t=a+tau*i/n;return matrix(x,r*Math.cos(t),r*Math.sin(t),t)});
const line=(n,x,p)=>Array.from({length:n},(_,i)=>matrix(x+i*p));
let part;
function stage(cs,en){reveal.push({cs,en,remove:[]})}
function begin(id,cs,desc,group='housing',explode=[0,0,0]){
 part={id,name:{cs},description:{cs:desc},group,rotor:group==='rotor',explode,object:new T.Group()};
 reveal.at(-2).remove.push(id);parts.push(part);
}
function mesh(g,color,ms=[matrix()]){
 const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.43,metalness:color===gray||color===steel?.55:.24}),ms.length);
 ms.forEach((s,i)=>m.setMatrixAt(i,s));part.object.add(m);
}
const box=(c,l,h,w,ms)=>mesh(new T.BoxGeometry(l,h,w),c,ms);
const cylinder=(c,r,l,ms,n=64)=>mesh(new T.CylinderGeometry(r,r,l,n).rotateZ(pi/2),c,ms);
function tube(c,pts,r,ms){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*4,r,10),c,ms)}
function annulus(r,R,l,holes=0){
 const s=new T.Shape();s.absarc(0,0,R,0,tau);
 const bore=new T.Path();bore.absarc(0,0,r,0,tau,true);s.holes.push(bore);
 for(let j=0;j<holes;j++){
  const t=(j+.5)*tau/holes;
  const h=new T.Path();
  for(let i=0;i<24;i++){
   const a=tau*i/24,u=(R+r)/2+.13*Math.cbrt(Math.cos(a)),w=.094*Math.cbrt(Math.sin(a));
   h[i?'lineTo':'moveTo'](u*Math.cos(t)-w*Math.sin(t),u*Math.sin(t)+w*Math.cos(t));
  }
  h.closePath();s.holes.push(h);
 }
 return new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:60}).translate(0,0,-l/2).rotateY(pi/2);
}
// Revolved steel sections: analytic radial normals, independent flat end faces.
function turned(r,R,l){
 const e=Math.min(.008,l*.15,(R-r)*.18),h=l/2,n=192;
 const p=[],norm=[],ix=[];
 function row(radius,x,nr,nx){
  const start=p.length/3;
  for(let i=0;i<n;i++){
   const a=tau*i/n,y=Math.cos(a),z=Math.sin(a);
   p.push(x,radius*y,radius*z);norm.push(nx,nr*y,nr*z);
   if(start){const b=start+i,d=start+(i+1)%n;ix.push(b-n,d-n,b,d-n,d,b)}
  }
 }
 for(const [rad,x,angle] of [[R-e,-h+e,-pi/2],[R-e,h-e,0],[r+e,h-e,pi/2],[r+e,-h+e,pi]]){
  for(let j=0;j<=4;j++){
   const a=angle+j*pi/8,c=Math.cos(a),s=Math.sin(a);
   row(rad+e*c,x+e*s,c,s);
  }
 }
 row(R-e,-h,0,-1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(ix);return g;
}
const ring=(c,r,R,l,ms,holes)=>mesh(holes?annulus(r,R,l,holes):turned(r,R,l),c,ms);
function casting(points,depth,bevel=.012){
 const section=new T.Shape(points.map(([y,z])=>new T.Vector2(-z,y)));
 return new T.ExtrudeGeometry(section,{depth:depth-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4}).translate(0,0,-depth/2+bevel).rotateY(pi/2);
}
function filletPlate(w,h,d,r){
 const s=new T.Shape(),x=w/2-r,y=h/2-r;
 s.absarc(x,y,r,0,pi/2);s.absarc(-x,y,r,pi/2,pi);
 s.absarc(-x,-y,r,pi,1.5*pi);s.absarc(x,-y,r,1.5*pi,tau);s.closePath();
 return new T.ExtrudeGeometry(s,{depth:d-.018,bevelThickness:.009,bevelSize:.009,bevelSegments:3,curveSegments:12}).translate(0,0,-d/2+.009);
}
const shaft=(r,a,b,c)=>cylinder(c,r,b-a,[matrix((a+b)/2)]);
stage('Odkryto','Open');
begin('shell','Vnější plášť a štíty','Válcový plášť uzavírá chladicí okruh. Odkryj jej pro pohled na výměníky a rotor.','housing',[0,3.8,0]);
ring(blue,1.744,1.789,7.36,[matrix()]);
for(const s of [-1,1]){
 ring(blue,1.285,1.84,.13,[matrix(3.75*s)]);
 ring(blue,.472,1.77,.12,[matrix(3.89*s)]);
 ring(blue,.47,.81,.19,[matrix(4.036*s)]);
 ring(steel,.465,.52,.025,[matrix(4.142*s)]);
 cylinder(gray,.029,.035,round(56,3.966*s,1.68),6);
 cylinder(steel,.028,.034,round(18,4.145*s,.715),6);
 ring(blue,1.58,1.62,.056,[matrix(3.968*s)]);
 const rib=new T.Shape([[-.786,.005],[-.786,.145],[-.91,.145],[-1.42,.045],[-1.56,.022],[-1.56,.005]].map(([r,h])=>new T.Vector2(r,s*h)));
 const fin=new T.ExtrudeGeometry(rib,{depth:.034,bevelThickness:.007,bevelSize:.007,bevelSegments:3}).translate(0,0,-.017).rotateZ(-pi/2);
 mesh(fin,blue,round(16,3.951*s));
 for(const x of [-2.21,2.21]){
  mesh(filletPlate(.774,1.02,2.36,.135).rotateX(pi/2),blue,[matrix(x,.29,s*1.36)]);
  mesh(filletPlate(.84,1.12,.092,.13).rotateX(pi/2),blue,[matrix(x,1.49,s*1.37)]);
  mesh(filletPlate(.59,1.7,.035,.086),0x114979,[matrix(x,.34,s*1.879)]);
  mesh(filletPlate(.545,1.655,.028,.074),blue,[matrix(x,.34,s*1.901)]);
  for(const dx of [-.228,.228])for(let j=0;j<5;j++)mesh(new T.CylinderGeometry(.019,.019,.022,6).rotateX(pi/2),gray,[matrix(x+dx,-.39+j*.365,s*1.924)]);
  mesh(new T.CylinderGeometry(.256,.256,.09,48),blue,[matrix(x,1.56,s*1.39)]);
  for(let i=0;i<12;i++)mesh(new T.CylinderGeometry(.017,.017,.05,6),gray,[matrix(x+.21*Math.cos(i*tau/12),1.62,s*1.39+.21*Math.sin(i*tau/12))]);
 }
}
stage('Stator','Stator');
begin('frame','Spodní rám a podpěry','Nosný rám zachycuje tíhu stroje. Vnější plášť lze sejmout.','housing',[0,-2.14,0]);
for(const s of [-1,1]){
 box(blue,7.23,.52,.35,[matrix(0,-1.28,s*1.27)]);
 for(const x of [-2.4,2.4]){
  mesh(filletPlate(1.69,1.01,.17,.082).rotateX(pi/2),blue,[matrix(x,-1.629,s*1.45)]);
  const support=casting([[-1.54,s*1.05],[-1.54,s*1.89],[-1.43,s*1.89],[-.75,s*1.69],[-.66,s*1.61],[-.81,s*1.54],[-1.02,s*1.42],[-1.34,s*1.12]],.064);
  for(let i=0;i<5;i++)mesh(support,blue,[matrix(x-.71+i*.355)]);
  for(let i=0;i<4;i++){
   const m=[matrix(x-.5325+i*.355,-1.524,s*1.822)];
   mesh(new T.CylinderGeometry(.074,.074,.036,32),steel,m);
   mesh(new T.CylinderGeometry(.05,.05,.058,6),gray,[matrix(x-.5325+i*.355,-1.478,s*1.822)]);
  }
 }
}
for(const x of [-2.64,2.64])for(const side of [-1,1]){
 const a=side*.51;
 mesh(new T.TorusGeometry(.098,.026,10,40).rotateX(a),blue,[matrix(x,1.868*Math.cos(a),1.868*Math.sin(a))]);
 mesh(new T.CylinderGeometry(.114,.129,.072,32).rotateX(a),blue,[matrix(x,1.786*Math.cos(a),1.786*Math.sin(a))]);
}
// End bays and terminal box. Leave the underside open for the six bushings.
box(blue,6.36,.16,1.51,[matrix(-.60,-1.81,0)]);
for(const side of [-1,1]){
 box(blue,1.19,.86,.065,[matrix(3.175,-2.16,side*.823)]);
 box(blue,1.23,.18,.412,[matrix(3.175,-1.783,side*.939)]);
 box(blue,1.29,.072,.16,[matrix(3.175,-2.61,side*.824)]);
 for(const x of [2.615,3.16,3.735]){
  box(blue,.047,.795,.079,[matrix(x,-2.18,side*.882)]);
  mesh(new T.CylinderGeometry(.026,.026,.032,6),gray,[matrix(x,-2.662,side*.844)]);
 }
}
for(const x of [2.59,3.76]){
 box(blue,.046,.846,1.58,[matrix(x,-2.16,0)]);
 box(blue,.124,.072,1.50,[matrix(x,-2.61,0)]);
}
box(blue,1.15,.048,1.57,[matrix(3.175,-2.55,0)]);
begin('bearings','Ložiskové stojany','Pánve kluzných ložisek nesou hřídel mimo prostor vinutí. Spodní stojany přenášejí tíhu rotoru do rámu.','housing',[0,-2.14,0]);
for(const side of [-1,1]){
 const x=side*4.033;
 ring(brass,.238,.286,.33,[matrix(x)]);
 ring(gray,.286,.376,.286,[matrix(x)]);
 ring(blue,.376,.452,.262,[matrix(x)]);
 for(const sign of [-1,1]){
  box(blue,.26,.079,.13,[matrix(x,0,sign*.506)]);
  mesh(new T.CylinderGeometry(.032,.032,.049,6),gray,[matrix(x,.058,sign*.494)]);
  box(blue,.591,.161,.169,[matrix(3.866*side,-1.296,sign*.376)]);
  box(blue,.91,.128,.145,[matrix(3.59*side,-1.663,sign*.376)]);
  box(blue,.187,.30,.145,[matrix(3.97*side,-1.482,sign*.376)]);
 }
 const web=new T.Shape([[-.235,-.36],[.235,-.36],[.54,-1.251],[-.54,-1.251]].map(a=>new T.Vector2(...a)));
 mesh(new T.ExtrudeGeometry(web,{depth:.221,bevelEnabled:false}).translate(0,0,-.1105).rotateY(pi/2),blue,[matrix(x)]);
 box(blue,.356,.086,1.145,[matrix(x,-1.264,0)]);
 for(const z of [-.21,0,.21])box(blue,.294,.838,.029,[matrix(x,-.815,z)]);
}
begin('coolers','Chladiče plynu','Chladicí plyn prochází svislými výměníky umístěnými po stranách stroje.','housing',[0,0,1.84]);
for(const x of [-2.21,2.21])for(const s of [-1,1]){
 for(let i=0;i<14;i++)mesh(new T.CylinderGeometry(.019,.019,2.28,8),gray,[matrix(x-.277+i*.042,.29,s*1.59)]);
 for(const y of [-.84,.29,1.42]){
  box(y===.29?ivory:blue,.672,.065,.258,[matrix(x,y,s*1.59)]);
 }
 for(const sign of [-1,1]){
  box(ivory,.047,2.23,.067,[matrix(x+sign*.318,.29,s*1.71)]);
  for(const h of [-.29,.87])tube(ivory,[v(x-sign*.3,h-.545,s*1.71),v(x,h,s*1.71),v(x+sign*.3,h+.545,s*1.71)],.015);
 }
}
begin('shaft','Rotor a hřídel','Zjednodušená obálka rotoru vymezuje vzduchovou mezeru. Zastav pohyb a pak rotor odsuň táhlem Rozebrání.','rotor',[6.83,0,0]);
shaft(.601,-2.36,2.36,steel);shaft(.235,-4.52,4.52,gray);
for(const s of [-1,1]){
 ring(gray,.236,.617,.695,[matrix(2.708*s)]);
 ring(steel,.236,.44,.156,[matrix(3.135*s)]);
 ring(steel,.235,.392,.161,[matrix(4.414*s)]);
 cylinder(gray,.023,.042,round(16,s*4.507,.321),6);
}
begin('fan','Axiální ventilátory','Zakřivené lopatky na náboji pohánějí chladicí plyn. Oba věnce mají opačný sklon.','rotor',[5.3,0,0]);
for(const s of [-1,1]){
 ring(steel,.235,.391,.294,[matrix(s*3.36)]);
 ring(gray,.313,.405,.036,[matrix(s*3.52)]);
 cylinder(steel,.017,.033,round(20,s*3.552,.358),6);
 const pos=[],idx=[];
 for(let j=0;j<=10;j++){
  const u=j/10,r=.386+.266*u;
  for(let k=0;k<32;k++){
   const a=tau*k/32,t=(1-Math.cos(a))/2;
   const thick=.014*Math.sin(a)*(1-.55*t);
   const shift=(t-.5)*(.105+.055*u)+.033*Math.sin(pi*t)+.042*u*u+thick;
   pos.push(s*(3.337+.055*u+(t-.5)*(.195-.078*u)-thick),r*Math.cos(shift/r),r*Math.sin(shift/r));
   if(j){const b=(j-1)*32+k,c=(j-1)*32+(k+1)%32;idx.push(b,c,b+32,b+32,c,c+32)}
  }
 }
 for(let k=1;k<31;k++)idx.push(320,320+k,321+k);
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(pos,3));blade.setIndex(idx);blade.computeVertexNormals();
 mesh(blade,gray,round(20));
}
stage('Kostra','Frame');
begin('flanges','Čelní příruby','Koncové prstence uzavírají nosnou soustavu a vymezují prostor pro čela vinutí.','housing',[1.6,0,0]);
for(const s of [-1,1]){
 ring(rim,1.31,1.73,.064,[matrix(s*3.68)]);
 ring(cream,1.28,1.36,.19,[matrix(s*3.755)]);
 cylinder(gray,.029,.03,round(36,s*3.727,1.525),6);
 ring(cream,1.31,1.68,.026,[matrix(s*3.45)]);
}
begin('ports','Šest vývodů statoru','Tři dvojice vývodů vedou od konců fází k izolovaným průchodkám. Trasy propojení jsou schématické.','stator',[0,-1.7,0]);
for(const x of [2.905,3.403])for(const z of [-.53,0,.53]){
 const gold=0xe3a040,y=x<3?-1.893:-2.009,station=z===0?-.082:z;
 cylinder(gold,.087,.401,[matrix(x,y,station)],40);
 for(const sign of [-1,1])cylinder(brass,.093,.017,[matrix(x+sign*.181,y,station)],40);
 box(gold,.118,.138,.118,[matrix(x,y+.086,station)]);
 tube(brass,[v(x,y,station),v(x,-2.122,station),v(x,-2.733,station)],.045);
 const skirt=[[.060,-2.494],[.078,-2.49]];
 for(let i=0;i<6;i++){
  const h=-2.487+i*.056;
  skirt.push([.129,h+.008],[.131,h+.021],[.079,h+.042],[.079,h+.056]);
 }
 skirt.push([.073,-2.12],[.047,-2.118],[.047,-2.494],[.06,-2.494]);
 mesh(new T.LatheGeometry(skirt.map(a=>new T.Vector2(...a)),36),0x9a3e26,[matrix(x,0,station)]);
 for(const h of [-2.504,-2.59])mesh(new T.CylinderGeometry(.138,.138,.042,32),steel,[matrix(x,h,station)]);
 mesh(new T.CylinderGeometry(.072,.072,.074,6),brass,[matrix(x,-2.687,station)]);
 // Flat phase strap with two right-angle bends around the end bracing.
 const dx=x<3?-.104:.104,from=-1.145,to=y+.149;
 box(blue,.065,from+1.53,.05,[matrix(x+dx,(from-1.53)/2,station)]);
 box(blue,Math.abs(dx)+.064,.063,.05,[matrix(x+dx/2,-1.53,station)]);
 box(blue,.065,-1.53-to,.05,[matrix(x,(to-1.53)/2,station)]);
}
stage('Uložení','Mounts');
begin('ribs','Příčná žebra kostry','Příčné prstence ztužují svařovanou kostru. Otvory propojují prostory mezi žebry.','housing',[0,1.8,0]);
ring(cream,1.21,1.73,.022,line(11,-2.5,.5),16);
begin('rails','Podélné výztuhy','Podélné desky spojují jednotlivá příčná žebra. Pohled ukazuje kostru bez souvislého vnějšího pláště.','housing',[0,1.8,0]);
box(cream,5.02,.512,.023,round(8,0,1.469));
box(rim,7.36,.038,.052,round(16,0,1.713));
for(const s of [-1,1]){
 ring(rim,1.245,1.73,.035,[matrix(2.63*s)]);
 box(cream,1.05,.235,.024,round(8,s*3.15,1.6));
}
stage('Svazek','Core');
begin('keys','Podélné lišty statoru','Lišty přidržují svazek a přenášejí reakční moment ze statoru do kostry.','housing',[0,0,-1.45]);
box(steel,5.22,.13,.076,round(24,0,1.15));
box(gray,5.22,.04,.127,round(24,0,1.101));
for(const s of [-1,1]){
 ring(gray,.776,1.15,.064,[matrix(2.378*s)]);
 cylinder(steel,.035,.15,round(24,2.447*s,1.018),6);
 box(gray,.252,.199,.043,round(24,2.52*s,.997));
}
stage('Voda','Water');
begin('pack','Pakety statorových plechů','Mezi pakety zůstávají radiální kanály pro chladicí plyn. V řezu sleduj zuby a drážky na vnitřním obvodu.','stator',[0,0,1.6]);
// Three teeth per sector. One packet occupies 18 consecutive instances.
// The joints shift by one slot in neighbouring packets; the slots remain aligned.
const packets=[];
for(let k=0;k<42;k++)for(let j=0;j<N/3;j++)
 packets.push(matrix(-2.296+.112*k,0,0,(3*j+k%3)*step));
const outline=new T.Shape();
const edge=(r,t)=>outline.lineTo(-r*Math.sin(t),r*Math.cos(t));
const start=-step/2+.001,finish=2.5*step-.001;
outline.moveTo(-.825*Math.sin(start),.825*Math.cos(start));
for(let i=0;i<3;i++){
 for(const [r,a] of [[.825,-.024],[.66,-.024],[.66,-.036],[.644,-.036],[.644,0],
  [.644,.036],[.66,.036],[.66,.024],[.825,.024]])edge(r,i*step+a);
}
edge(.825,finish);
for(let j=0;j<=18;j++)edge(1.088,finish-(finish-start)*j/18);
outline.closePath();
mesh(new T.ExtrudeGeometry(outline,{depth:.102,bevelEnabled:false}).translate(0,0,-.051).rotateY(pi/2),gray,packets);
stage('Čela tyčí','Ends');
begin('cooling','Sběrače chladicí vody','Tyrkysové prstence rozvádějí vodu přes jednotlivé přípojky k dutým vodičům tyčí. Přípojky jsou zobrazeny schematicky.','stator',[.83,0,0]);
for(const s of [-1,1]){
 mesh(new T.TorusGeometry(1.263,.027,12,120).rotateY(pi/2),cyan,[matrix(s*3.48)]);
 tube(cyan,[v(s*3.48,.978,0),v(s*3.48,1.121,0),v(s*3.48,1.26,0)],.0105,round(N,0,0,step*.5));
 box(gray,.042,.054,.03,round(N,s*3.48,.99,step*.5));
}
stage('Izolace','Insulation');
begin('connectors','Spojky tyčí a fázové přívody','Horní a dolní tyč se na čele statoru propojují spojkou. Prstencové přívody vedou k vývodům fází.','stator',[.4,.74,0]);
for(const s of [-1,1]){
 const m=round(N,0,0,step*.5);
 box(0xc97537,.047,.098,.041,round(N,s*3.455,.944,step*.5));
 box(0xc97537,.102,.056,.043,round(N,s*3.419,.972,step*.5));
 for(let j=0;j<3;j++){
  const x=s*(2.945+j*.144);
  mesh(new T.TorusGeometry(1.159,.033,10,120,5.92).rotateY(pi/2).rotateX(.18),0xc97537,[matrix(x)]);
  for(const sign of [-1,1]){
   tube(0xc97537,[v(x,1.139,sign*.207),v(x+.04*s,1.047,sign*.20),v(3.393*s,1.053,sign*.17),v(3.45*s,.968,sign*.17)],.024);
  }
 }
}
for(const x of [2.801,3.507])for(const z of [-.53,-.082,.53]){
 tube(0xc97537,[v(x,-1.145,z),v(x,-1.032,z),v(x+.06,-.974,z*.85),v(3.455,-.921,z*.56)],.028);
}
stage('Vinutí','Winding');
begin('liners','Drážková izolace a klíny','Světlé vložky oddělují dvě vrstvy vinutí od zubů statoru. Klíny uzavírají ústí drážek.','stator',[0,0,.86]);
for(const z of [-.0195,.0195]){
 mesh(new T.BoxGeometry(4.79,.154,.002).translate(0,.742,z),ivory,round(N,0,0,step*.5));
}
box(brass,4.7,.012,.042,round(N,0,.661,step*.5));
box(ivory,4.748,.004,.036,round(N,0,.744,step*.5));
// The final stop retains the bare winding.
reveal.push({remove:[]});
begin('winding','Tyčové vinutí statoru','Vyber jednu cívku a nastav Bez řezu. Sleduj její boky ve dvou drážkách a stoupání obou čel. V modelu má cívka krok 22 drážek.','stator');
reveal.pop();
const pitch=22;
// Each bar has a straight section and two opposite involute-like end arms.
function bar(upper){
 const path=[];
 for(const sign of [-1,1]){
  for(let i=0;i<=36;i++){
   const t=sign===1?i/36:1-i/36;
   const end=t<.08?t*t/.16:t>.92?.92-(1-t)*(1-t)/.16:t-.04;
   const angle=step*(.5+(upper?pitch-pitch/2*end/.92:pitch/2*end/.92));
   const radius=(upper?.781:.707)+.079*t*t*(3-2*t);
   const length=2.416+1.045*t;
   path.push(polar(sign*length,radius,angle));
  }
 }
 const frames=path.map((p,i)=>{
  const t=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(i-1,0)]).normalize();
  const b=v().crossVectors(t,v(0,p.y,p.z)).normalize(),r=v().crossVectors(b,t);
  return [p,r,b];
 });
 const P=[],I=[];
 const profile=[[-.031,-.012],[-.028,-.015],[.028,-.015],[.031,-.012],[.031,.012],[.028,.015],[-.028,.015],[-.031,.012]];
 frames.forEach(([p,r,b],i)=>{
  profile.forEach(([y,z],k)=>{
   P.push(...p.clone().addScaledVector(r,y).addScaledVector(b,z).toArray());
   if(i){const a=(i-1)*8+k,c=(i-1)*8+(k+1)%8;I.push(a,c,a+8,a+8,c,c+8)}
  });
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 mesh(g,upper?0xda8640:0xc56a2c,round(N));
}
bar(true);bar(false);
box(0xc97537,.051,.14,.037,round(N,3.45,.825,step*11.5));
box(0xc97537,.051,.14,.037,round(N,-3.45,.825,step*11.5));
return {parts,reveal,axis:[1,0,0],initialView:[.76,.18],transparentStage:true,stableReveal:true,
 title:{cs:'Turbogenerátor · stavba statoru',en:'Turbogenerator · stator assembly'},
 intro:{cs:'Vodou chlazené tyčové vinutí'},
 lesson:{cs:'Začni krokem Celek a odkrývej plášť. Na rotoru najdi dva ventilátory s opačným sklonem lopatek. Měděná barva ukazuje vedení tyčí pod izolací. Potom zvol Stator. Pozoruj, jak příčné prstence přenášejí zatížení do podélných výztuh. Odkrývej vrstvy až ke svazku. Všimni si průchodů mezi pakety plechů pro proudění plynu. Tyrkysové prstence patří k jinému chladicímu okruhu. Voda odvádí teplo přímo z vodičů. V nabídce Součást a řez vyber Jedna cívka a Bez řezu. Sleduj její dva boky v různých drážkách. Při průchodu severního a jižního pólu se mění magnetický tok spřažený s cívkou a indukuje se v ní napětí.\n\nPodle videa generator stator winding, Toàn Nguyễn Ngọc. Rozměry jsou odhady podle proporcí. Počty paketů, drážek a vedení spojů jsou výukové volby. Model ukazuje geometrii bez úplného zapojení, proudění a výrobních tolerancí.'}};
};
})();
