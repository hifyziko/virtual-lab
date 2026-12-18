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
const cream=0xd6b372,rim=0xe3bb75,blue=0x165ca1,cyan=0x42a6c4,gray=0x8292a5,steel=0x4c5868,brass=0xc67b39,ivory=0xdedacc;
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
  if(Math.abs(Math.sin(t))<.7)continue;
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
// Axial sections are traced from the cutaway at 0:02 and 1:57.
// Each profile runs from the outer surface back along the bore.
function revolve(profile,color,placements,start=0,sweep=tau){
 const points=profile.map(([x,r])=>new T.Vector2(r,x));
 const geometry=new T.LatheGeometry(points,Math.ceil(160*sweep/tau),start,sweep);
 mesh(geometry.rotateZ(-pi/2),color,placements);
}
const ends=[matrix(),new T.Matrix4().makeRotationY(pi)];
const paint=0x1879d1,edgeBlue=0x105699;
const jacket=[[-3.72,1.79],[3.72,1.79],[3.72,1.746],[-3.72,1.746],[-3.72,1.79]];
const split=.21;
stage('Odkryto','Open');
begin('shell','Vnější plášť a štíty','Válcový plášť uzavírá chladicí okruh. Odkryj jej pro pohled na výměníky a rotor.','housing',[0,3.8,0]);
revolve(jacket,paint,[matrix()],pi-split,pi+2*split);
for(const s of [-1,1]){
 const at=x=>[matrix(s*x)];
 ring(paint,1.47,1.806,.108,at(3.742));
 ring(edgeBlue,1.49,1.76,.018,at(3.803));
 ring(paint,1.46,1.774,.075,at(3.84));
 cylinder(gray,.027,.039,round(56,3.895*s,1.69),6);
 ring(paint,.46,1.493,.082,at(3.958));
 ring(paint,1.433,1.504,.153,at(3.925));
 ring(paint,.446,.924,.17,at(4.075));
 ring(edgeBlue,.446,.757,.023,at(4.169));
 cylinder(gray,.027,.036,round(24,4.195*s,.688),6);
 const fin=new T.Shape([[3.984,.9],[4.148,.9],[4.148,1.006],[4.036,1.39],[4.012,1.46],[3.984,1.46]].map(([x,y])=>new T.Vector2(s*x,y)));
 mesh(new T.ExtrudeGeometry(fin,{depth:.037,bevelThickness:.004,bevelSize:.004,bevelSegments:2}).translate(0,0,-.0185),paint,round(12));
}
const coolerSeats=[];
for(const s of [-1,1])for(const x of [-2.235,2.235]){
 coolerSeats.push(matrix(x,0,s*1.52));
}
function coolerPlate(width,depth,height,radius,y,color){
 mesh(filletPlate(width,depth,height,radius).rotateX(pi/2).translate(0,y,0),color,coolerSeats);
}
coolerPlate(.79,.826,2.055,.156,.592,paint);
coolerPlate(.84,.88,.056,.146,1.58,edgeBlue);
for(const s of [-1,1]){
 const axial=new T.Matrix4().makeRotationY(pi/2);
 const ports=z=>[-2.235,2.235].map(x=>matrix(x,.19,z*s).multiply(axial));
 ring(paint,.119,.182,.34,ports(1.992));
 ring(paint,.116,.238,.063,ports(2.16));
 cylinder(steel,.116,.015,ports(2.098));
 const fasteners=[];
 for(const x of [-2.235,2.235])for(let i=0;i<12;i++){
  const a=tau*i/12;
  fasteners.push(matrix(x+.202*Math.cos(a),.19+.202*Math.sin(a),s*2.206).multiply(axial));
 }
 cylinder(gray,.016,.029,fasteners,6);
}
begin('bearings','Ložiska ve štítech','Ložiskové pánve nesou hřídel po obou stranách stroje.','housing',[1.2,0,0]);
for(const s of [-1,1]){
 ring(brass,.238,.286,.33,[matrix(s*4.033)]);
 ring(gray,.286,.364,.286,[matrix(s*4.033)]);
 ring(paint,.364,.451,.262,[matrix(s*4.033)]);
 cylinder(steel,.017,.031,round(16,s*4.177,.404),6);
}
stage('Stator','Stator');
begin('frame','Spodní část kostry a patky','Spodní část válcového pláště spojuje podélné nosníky. Příčná žebra přenášejí tíhu stroje do patek.','housing',[0,-2.14,0]);
revolve(jacket,paint,[matrix()],split,pi-2*split);
{
 const rail=casting([[-.39,1.715],[-.39,1.815],[-.79,1.69],[-1.055,1.485],[-1.145,1.347],[-.93,1.445]],7.38,.009);
 mesh(rail,paint,ends);
}
for(const s of [-1,1]){
 mesh(filletPlate(7.5,.183,.059,.046).rotateX(pi/2),paint,[matrix(0,-.377,s*1.76)]);
 for(const x of [-2.235,2.235]){
  const foot=[matrix(x,-.997,s*1.783)];
  mesh(filletPlate(1.994,.55,.061,.036),paint,[matrix(x,-.665,s*1.856)]);
  mesh(filletPlate(2.08,.728,.107,.04).rotateX(pi/2),paint,foot);
  const gusset=casting([[-.94,s*1.52],[-.94,s*2.087],[-.802,s*2.087],[-.363,s*1.918],[-.36,s*1.75],[-.68,s*1.656]],.045,.005);
  mesh(gusset,paint,line(5,x-.966,.483));
  mesh(filletPlate(.935,.755,.558,.095).rotateX(pi/2),paint,[matrix(x,-1.3,s*1.696)]);
  mesh(filletPlate(1.012,.806,.071,.074).rotateX(pi/2),edgeBlue,[matrix(x,-1.589,s*1.696)]);
  for(const sign of [-1,1]){
   const z=s*(1.696+sign*.204);
   for(const dx of [-.26,.26])mesh(new T.CylinderGeometry(.104,.104,.081,32),gray,[matrix(x+dx,-1.66,z)]);
  }
  for(const dx of [-.7245,-.2415,.2415,.7245]){
   mesh(new T.CylinderGeometry(.057,.057,.061,6),steel,[matrix(x+dx,-.906,s*2.003)]);
  }
 }
 mesh(filletPlate(1.33,.389,.297,.036).rotateX(pi/2),paint,[matrix(0,-.341,s*1.818)]);
 for(let j=-2;j<=2;j++)cylinder(edgeBlue,.052,.04,[matrix(j*.25,-.345,s*2.023).multiply(new T.Matrix4().makeRotationY(pi/2))]);
}
// End bays and terminal box. Leave the underside open for the six bushings.
mesh(filletPlate(1.42,1.88,.27,.11).rotateX(pi/2),paint,[matrix(3.175,-1.683,0)]);
for(const side of [-1,1]){
 box(paint,1.19,.86,.065,[matrix(3.175,-2.16,side*.823)]);
 box(blue,1.23,.18,.412,[matrix(3.175,-1.783,side*.939)]);
 box(blue,1.29,.072,.16,[matrix(3.175,-2.61,side*.824)]);
 for(const x of [2.615,3.16,3.735]){
  box(blue,.047,.795,.079,[matrix(x,-2.18,side*.882)]);
  mesh(new T.CylinderGeometry(.026,.026,.032,6),gray,[matrix(x,-2.662,side*.844)]);
 }
}
for(const x of [2.59,3.76]){
 box(paint,.046,.846,1.58,[matrix(x,-2.16,0)]);
 box(blue,.124,.072,1.50,[matrix(x,-2.61,0)]);
}
mesh(filletPlate(1.338,1.854,.069,.056).rotateX(pi/2),paint,[matrix(3.175,-2.617,0)]);
begin('coolers','Chladiče plynu','Chladicí plyn prochází kolem trubek čtyř svislých výměníků. Uvnitř trubek proudí chladicí voda.','housing',[0,0,1.84]);
// Tube bundles, corner posts and crossed braces of the four exchangers.
const tubes=[],posts=[],braces=[],bolts=[],capBolts=[];
for(const seat of coolerSeats){
 const place=(x,y,z)=>seat.clone().multiply(matrix(x,y,z));
 for(let row=0;row<12;row++)for(let col=0;col<12;col++){
  const x=(col-5.5)*.05,z=(row-5.5)*.05;
  if(Math.abs(x)+Math.abs(z)<.53)tubes.push(place(x,.382,z));
 }
 for(const sign of [-1,1]){
  for(const other of [-1,1])posts.push(place(.306*sign,.38,.306*other));
  for(let j=0;j<3;j++){
   const y=-.465+j*.837;
   for(const slope of [-1,1]){
    braces.push(place(0,y,.31*sign).multiply(new T.Matrix4().makeRotationZ(slope*.606)));
    braces.push(place(.31*sign,y,0).multiply(new T.Matrix4().makeRotationX(slope*.606)));
   }
  }
  for(let j=-3;j<=3;j++){
   bolts.push(place(.13*j,1.722,.424*sign));
   if(Math.abs(j)<3)bolts.push(place(.424*sign,1.722,.13*j));
   capBolts.push(place(.087*j,1.852,.306*sign),place(.306*sign,1.852,.087*j));
  }
  mesh(new T.CylinderGeometry(.039,.039,.049,24),edgeBlue,[place(0,1.862,sign*.166)]);
 }
}
mesh(new T.CylinderGeometry(.022,.022,2.56,10),0xb2bcc8,tubes);
box(ivory,.042,2.534,.042,posts);
box(ivory,.018,.99,.018,braces);
for(let j=0;j<4;j++)coolerPlate(.661,.661,.041,.045,-.884+.837*j,ivory);
coolerPlate(.932,.932,.083,.037,1.657,paint);
coolerPlate(.655,.655,.105,.139,1.746,edgeBlue);
coolerPlate(.708,.708,.053,.141,1.814,paint);
mesh(new T.CylinderGeometry(.023,.023,.04,6),gray,bolts);
mesh(new T.CylinderGeometry(.013,.013,.024,6),gray,capBolts);
// The rotor travels as one train. Each wheel moves out ahead of its
// retaining ring, leaving the slot conductors fixed to the forging.
const rotorTravel=10.4,coreHalf=2.36,shaftRadius=.235;
const rotorShift=[rotorTravel,0,0];
const coilAngles=Array.from({length:9},(_,i)=>.45+i*.121);
const slots=coilAngles.flatMap(a=>[a,pi-a,pi+a,tau-a]).sort((a,b)=>a-b);
const halfSlot=.045;
begin('shaft','Výkovek a hřídel','Dvě skupiny podélných drážek oddělují široké pólové zuby. V drážkách leží boky budicích cívek.','rotor',rotorShift);
shaft(shaftRadius,-4.59,4.59,gray);
for(const s of [-1,1]){
 ring(steel,.235,.346,.108,[matrix(4.53*s)]);
 cylinder(gray,.023,.042,round(16,s*4.595,.297),6);
}
// Extrude a toothed cross-section with open slots. The pole faces fill
// the two larger intervals left between the groups of slots.
const forging=new T.Shape();
for(const [i,a] of slots.entries()){
 const start=a+halfSlot,end=(slots[i+1]??slots[0]+tau)-halfSlot;
 const point=(r,t)=>[-r*Math.sin(t),r*Math.cos(t)];
 if(!i)forging.moveTo(...point(.439,start));
 forging.lineTo(...point(.601,start));
 const segments=Math.ceil((end-start)/.018);
 for(let k=1;k<=segments;k++)forging.lineTo(...point(.601,start+(end-start)*k/segments));
 forging.lineTo(...point(.439,end));
}
forging.closePath();

mesh(new T.ExtrudeGeometry(forging,{depth:2*coreHalf,bevelEnabled:false,curveSegments:84}).translate(0,0,-coreHalf).rotateY(pi/2),steel);

begin('field-winding','Budicí vinutí rotoru','Na každém pólu je devět soustředných cívek. Jejich dlouhé boky leží pod klíny a čela pod bandážovými kruhy. Stejnosměrný proud ve vinutí vytváří magnetické pole rotoru.','rotor',rotorShift);
// As in the TVV-200 model, sweep a rectangular strip around a rounded
// rectangle on the developed cylinder. Only the two ends curve across slots.
function fieldCoil(angle,extent){
 const positions=[],indices=[];
 for(let layer=0;layer<6;layer++){
  const radius=.452+.0155*layer,bend=.053;
  const first=positions.length/3;
  function sectionAt(x,arc,tangent){
   for(const [width,height] of [[-.016,-.0068],[.016,-.0068],[.016,.0068],[-.016,.0068]]){
    const t=(arc+width*Math.cos(tangent))/radius;
    const r=radius+height;
    positions.push(x-width*Math.sin(tangent),r*Math.cos(t),r*Math.sin(t));
   }
  }
  for(let corner=0;corner<4;corner++){
   const sign=corner===0||corner===3?1:-1;
   const arc=angle*radius-bend;
   for(let j=0;j<=8;j++){
    const t=(corner+j/8)*pi/2;
    sectionAt(sign*(extent-bend)+bend*Math.cos(t),(corner<2?arc:-arc)+bend*Math.sin(t),t+pi/2);
   }
   if(corner%2===1){
    const steps=Math.ceil(2*arc/.022);
    for(let j=1;j<steps;j++)sectionAt(sign*extent,-sign*arc*(1-2*j/steps),sign*pi/2);
   }
  }
  const last=positions.length/3;
  for(let row=first;row<last;row+=4){
   const next=row+4===last?first:row+4;
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    indices.push(row+i,row+j,next+i,next+i,row+j,next+j);
   }
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 return geometry;
}
coilAngles.forEach((angle,i)=>mesh(fieldCoil(angle,2.447+i*.066),0xe18039,round(2)));
begin('slot-wedges','Drážkové klíny rotoru','Klíny zachycují odstředivou sílu působící na vodiče v drážkách. Skryj je v seznamu součástí a sleduj měděné pásy od jednoho čela ke druhému.','rotor',rotorShift);
mesh(new T.BoxGeometry(2*coreHalf,.047,.043),0x637787,slots.map(a=>matrix(0,.569*Math.cos(a),.569*Math.sin(a),a)));
for(const s of [-1,1]){
 const side=s<0?'levý':'pravý';
 begin((s<0?'front':'rear')+'-retaining-ring','Bandážový kruh – '+side,'Bandážový kruh zajišťuje čela budicích cívek proti odstředivé síle. Při rozebrání se stáhne směrem ke konci hřídele.','rotor',[rotorTravel+s*.81,0,0]);
 ring(gray,.55,.617,.695,[matrix(2.708*s)]);
 ring(steel,.61,.622,.031,[matrix(3.022*s)]);
}
// Closed airfoil sections with a round leading edge and a thin trailing edge.
function vane(root,span,profile){
 const positions=[],indices=[],samples=40,rows=12;
 for(let j=0;j<=rows;j++){
  const u=j/rows,r=root+u*span;
  for(let k=0;k<samples;k++){
   const a=tau*k/samples,t=(1-Math.cos(a))/2;
   const [x,offset]=profile(u,t,Math.sin(a)*(1-.68*t));
   positions.push(x,r*Math.cos(offset/r),r*Math.sin(offset/r));
   if(j){
    const b=(j-1)*samples+k,c=(j-1)*samples+(k+1)%samples;
    indices.push(b,c,b+samples,b+samples,c,c+samples);
   }
  }
 }
 const tip=rows*samples;
 indices.push(tip,tip+samples-1,tip+1);
 for(let k=1;k<samples/2;k++){
  const a=tip+k,b=tip+samples-k;
  indices.push(a,b,a+1);
  if(k>1)indices.push(a,b,b+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
for(const s of [-1,1]){
 begin(s<0?'front-fan':'rear-fan',s<0?'Levý axiální ventilátor':'Pravý axiální ventilátor','Oběžné kolo se otáčí s hřídelí. Při rozebrání se posune k jejímu konci a uvolní místo pro stažení bandážového kruhu.','rotor',[rotorTravel+s*.86,0,0]);
 revolve([[3.205,.39],[3.23,.441],[3.44,.441],[3.478,.423],[3.504,.386],[3.51,.236],[3.205,.236],[3.205,.39]],steel,[ends[s<0?1:0]]);
 ring(gray,.236,.367,.043,[matrix(s*3.53)]);
 cylinder(steel,.017,.024,round(16,s*3.561,.324),6);
 const blade=vane(.433,.186,(u,t,h)=>{
  const chord=.188-.068*u;
  const camber=.034*Math.sin(pi*t)+.014*h;
  return [s*(3.337+chord*(t-.5)+.043*u-camber),(.08+.092*u)*(t-.5)+camber+.024*u*u];
 });
 mesh(blade,0x9caabb,round(20));
}
begin('guide','Vstupní hrdla a pevné lopatky','Zaoblené hrdlo vede plyn k oběžnému kolu. Vnější věnec lopatek je upevněný na čele statoru a při otáčení hřídele stojí.','housing',[0,0,0]);
// Rolled inlet lip, annular end baffle and stationary vanes, visible at 0:05.
const lip=[[3.46,.635],[3.58,.635]];
for(let j=0;j<=32;j++){
 const a=j*pi/32;
 lip.push([3.62+.205*Math.sin(a),.778-.143*Math.cos(a)]);
}
lip.push([3.51,.921],[3.51,.895]);
for(let j=32;j>=0;j--){
 const a=j*pi/32;
 lip.push([3.62+.18*Math.sin(a),.778-.117*Math.cos(a)]);
}
lip.push([3.46,.661],[3.46,.635]);
revolve(lip,0x7794af,ends);
revolve([[3.55,.91],[3.55,1.04],[3.582,1.157],[3.637,1.285],[3.655,1.48],[3.697,1.48],[3.681,1.27],[3.616,1.14],[3.592,1.035],[3.592,.91],[3.55,.91]],0xeee7d4,ends);
for(const s of [-1,1]){
 ring(gray,1.421,1.517,.025,[matrix(s*3.711)]);
 cylinder(steel,.012,.018,round(48,s*3.731,1.467),6);
 ring(0xb3bdc6,1.076,1.094,.181,[matrix(s*3.684)]);
 const fixed=vane(.898,.183,(u,t,h)=>[s*(3.61+.181*t-.01*h),.107*(t-.5)+.023*Math.sin(pi*t)+.012*h+.028*u]);
 mesh(fixed,0xb7bdc3,round(32));
 const web=new T.Shape([[3.587,1.093],[3.781,1.093],[3.761,1.16],[3.698,1.419],[3.643,1.419]].map(([x,y])=>new T.Vector2(s*x,y)));
 mesh(new T.ExtrudeGeometry(web,{depth:.021,bevelEnabled:false}).translate(0,0,-.0105),ivory,round(8));
}
stage('Kostra','Frame');
begin('flanges','Čelní příruby','Koncové prstence uzavírají nosnou soustavu a vymezují prostor pro čela vinutí.','housing',[1.6,0,0]);
for(const s of [-1,1]){
 ring(rim,1.514,1.73,.064,[matrix(s*3.68)]);
 ring(cream,1.516,1.566,.105,[matrix(s*3.726)]);
 cylinder(gray,.029,.03,round(36,s*3.727,1.636),6);
 ring(cream,1.31,1.68,.026,[matrix(s*3.45)]);
}
begin('ports','Šest vývodů statoru','Tři dvojice vývodů vedou od konců fází k izolovaným průchodkám. Trasy propojení jsou schématické.','stator',[0,-1.7,0]);
for(const x of [2.905,3.403])for(const z of [-.53,0,.53]){
 const gold=0xe3a040,y=x<3?-1.893:-2.009,station=z===0?-.082:z;
 cylinder(gold,.087,.401,[matrix(x,y,station)],40);
 for(const sign of [-1,1])cylinder(brass,.093,.017,[matrix(x+sign*.181,y,station)],40);
 box(gold,.118,.138,.118,[matrix(x,y+.086,station)]);
 tube(brass,[v(x,y,station),v(x,-2.122,station),v(x,-2.85,station)],.045);
 const skirt=[[.060,-2.494],[.078,-2.49]];
 for(let i=0;i<6;i++){
  const h=-2.487+i*.056;
  skirt.push([.129,h+.008],[.131,h+.021],[.079,h+.042],[.079,h+.056]);
 }
 skirt.push([.073,-2.12],[.047,-2.118],[.047,-2.494],[.06,-2.494]);
 mesh(new T.LatheGeometry(skirt.map(a=>new T.Vector2(...a)),36),0x9a3e26,[matrix(x,0,station)]);
 for(const h of [-2.504,-2.59])mesh(new T.CylinderGeometry(.138,.138,.042,32),steel,[matrix(x,h,station)]);
 mesh(new T.CylinderGeometry(.072,.072,.074,6),brass,[matrix(x,-2.794,station)]);
 // Flat phase strap with two right-angle bends around the end bracing.
 const dx=x<3?-.104:.104,from=-1.145,to=y+.149;
 box(blue,.065,from+1.53,.05,[matrix(x+dx,(from-1.53)/2,station)]);
 box(blue,Math.abs(dx)+.064,.063,.05,[matrix(x+dx/2,-1.53,station)]);
 box(blue,.065,-1.53-to,.05,[matrix(x,(to-1.53)/2,station)]);
}
stage('Uložení','Mounts');
begin('ribs','Příčná žebra kostry','Příčné prstence ztužují svařovanou kostru. Otvory propojují prostory mezi žebry.','housing',[0,1.8,0]);
ring(cream,1.21,1.73,.022,line(11,-1.79,.358),16);
begin('rails','Podélné výztuhy','Podélné desky spojují jednotlivá příčná žebra. Pohled ukazuje kostru bez souvislého vnějšího pláště.','housing',[0,1.8,0]);
box(cream,3.6,.512,.023,round(8,0,1.469));
box(rim,7.36,.034,.04,round(8,0,1.713));
for(const side of [-1,1])box(rim,1.197,.069,.021,round(16,side*3.206,1.696));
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
return {parts,reveal,axis:[1,0,0],initialView:[.98,.205],transparentStage:true,stableReveal:true,
 barLink:'../hladky-rotor/roebel.html?stroj=stavba-statoru',
 title:{cs:'Turbogenerátor · stavba statoru',en:'Turbogenerator · stator assembly'},
 intro:{cs:'Vodou chlazené tyčové vinutí'},
 lesson:{cs:'Začni krokem Celek a odkrývej plášť. Přejdi na Odkryto a zvol pohled Od hřídele. Roztoč rotor. Sleduj úzký věnec lopatek mezi nábojem a zaobleným hrdlem. Otáčí se s hřídelí a předává energii chladicímu plynu. Vnější lopatky stojí a usměrňují proudění. Zastav rotor a vrať se do prostorového pohledu. Zvol Zobrazit → Rotor. Posouvej Rozebrání doprava. Obě oběžná kola ustoupí ke koncům hřídele a bandážové kruhy odkryjí čela budicích cívek. Skryj Drážkové klíny rotoru a sleduj, jak pásy procházejí podél výkovku a na čelech se vracejí do druhého boku cívky. Při otáčení drží klíny vodiče v drážkách a bandážové kruhy zachycují odstředivou sílu působící na čela. Obnov výchozí pohled a přejdi na Odkryto. U čtyř chladičů si všimni svazků trubek. Plyn předává teplo přes jejich stěny chladicí vodě. Měděná barva ukazuje vedení tyčí pod izolací. Potom zvol Stator. Pozoruj, jak příčné prstence přenášejí zatížení do podélných výztuh. Odkrývej vrstvy až ke svazku. Všimni si průchodů mezi pakety plechů pro proudění plynu. Tyrkysové prstence patří k jinému chladicímu okruhu. Voda odvádí teplo přímo z vodičů. V nabídce Součást a řez vyber Jedna cívka a Bez řezu. Sleduj její dva boky v různých drážkách. Při průchodu severního a jižního pólu se mění magnetický tok spřažený s cívkou a indukuje se v ní napětí.\n\nPodle videa generator stator winding, Toàn Nguyễn Ngọc (0:02–0:05, 0:14 a 1:39–1:57). Rozměry jsou odhady podle proporcí. Uspořádání budicích cívek je převzato z výukového modelu TVV‑200‑2 a přizpůsobeno rozměrům této prohlídky. Počty lopatek, paketů, drážek a vedení spojů jsou výukové volby. Model ukazuje geometrii bez úplného zapojení, proudění a výrobních tolerancí.'}};
};
})();
