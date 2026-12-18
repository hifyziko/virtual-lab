// Tracing Science, How Power Transformers work. Relative dimensions from the assembly shots.
function powerTransformer(T){
 const root=new T.Group(), parts={}, pi=Math.PI, V=(...a)=>new T.Vector3(...a);
 let group, parent;
 function layer(name){parent=group=parts[name]=new T.Group();group.name=name;root.add(group)}
 function local(x,y,z,fn){let prev=parent;parent=new T.Group();prev.add(parent);parent.position.set(x,y,z);fn(parent);parent=prev}
 const mat=(color,metalness=.2,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const green=mat(0xa9beb2,.13,.31),light=mat(0xbdd1c6,.14,.29),edge=mat(0x80998d,.18,.32),dark=mat(0x344a46),steel=mat(0x909a9f,.79,.22),black=mat(0x202831),brown=mat(0x371b13,.09,.13),copper=mat(0xd77a45,.62,.27),paper=mat(0xe5a46b,.04,.43),wood=mat(0xb4733c,.13,.4),iron=mat(0x535f70,.57),red=mat(0xbe4830);

 // Separate finishes for enameled panels, profiled fins and unpainted hardware.
 const tank=mat(0x899f93,.2,.39),lid=mat(0xa6b8ad,.24,.29),channel=mat(0x667f73,.29,.35),
 fins=mat(0xbaccc4,.31,.33),seam=mat(0x92a69e,.35,.37),cabinet=mat(0x8fa49c,.2,.42),
 rotor=mat(0x9ca49a,.74,.29),guard=mat(0x697870,.65,.34),enamel=mat(0x889f90,.18,.27);
 rotor.name='Lopatky';
 const cache=new Map();
 function geo(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
 function put(g,m,x,y,z){let a=new T.Mesh(g,m);parent.add(a);a.position.set(x,y,z);return a}
 function box(m,x,y,z,w,h,d){let a=put(geo('box',()=>new T.BoxGeometry()),m,x,y,z);a.scale.set(w,h,d);return a}
 function cyl(m,x,y,z,r,h,axis='y',n=32){
 let a=put(geo('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),m,x,y,z);a.scale.set(r,h,r);if(axis==='x')a.rotation.z=-pi/2;if(axis==='z')a.rotation.x=pi/2;return a}
 function ring(m,x,y,z,r,t,axis='y'){let a=put(geo([r,t].join(),()=>new T.TorusGeometry(r,t,6,48)),m,x,y,z);if(axis==='x')a.rotation.y=pi/2;if(axis==='y')a.rotation.x=pi/2;return a}
 function pipe(m,r,...pts){let path=new T.CurvePath(),p=pts.map(q=>V(...q)),last=p[0];
 for(let i=1;i<p.length-1;i++){let b=p[i],f=Math.min(.09,b.distanceTo(p[i-1])*.35,b.distanceTo(p[i+1])*.35),near=q=>b.clone().lerp(q,f/b.distanceTo(q)),a=near(p[i-1]),c=near(p[i+1]);path.add(new T.LineCurve3(last,a));path.add(new T.QuadraticBezierCurve3(a,b,c));last=c}
 path.add(new T.LineCurve3(last,p.at(-1)));put(new T.TubeGeometry(path,pts.length*10,r,10),m,0,0,0)}
 function around(n,fn){for(let i=0;i<n;i++){let a=2*pi*i/n;fn(Math.cos(a),Math.sin(a),a,i)}}
 function bolts(x,y,z,r,n,axis='y',s=.018){around(n,(u,v)=>cyl(steel,x+(axis==='x'?0:r*u),y+(axis==='y'?0:axis==='x'?r*u:r*v),z+(axis==='z'?0:r*v),s,s*1.6,axis,6))}
 const sides=[-1,1],phases=[-.97,.29,1.55],roof=3.12;
 layer('Nádoba');
 function plate(y,w,d,h,m){
 let a=w/2,b=d/2,k=.18;
 let shape=new T.Shape([[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(p=>new T.Vector2(...p)));
 if(h>2){
 const inner=shape.getPoints().map(p=>new T.Vector2(p.x-Math.sign(p.x)*.04,p.y-Math.sign(p.y)*.04));
 shape.holes.push(new T.Path(inner.reverse()))
}
 put(new T.ExtrudeGeometry(shape,{depth:h,bevelSize:.009,bevelThickness:.008,bevelSegments:2}),m,0,y-h/2,0).rotation.x=-pi/2}
 plate(1.66,4.94,1.84,2.77,tank);layer('Dno');plate(.24,5.22,2.12,.07,light);plate(.295,5.13,2.04,.025,edge);
 for(let s of sides){
 parent=parts["Nádoba"];for(let i=-2;i<=2;i++){let x=i*.92;
 for(let y of [.53,2.85]){cyl(edge,x,y,s*.96,.117,.12,'z');cyl(dark,x,y,s*1.025,.066,.015,'z');bolts(x,y,s*1.029,.09,6,'z',.011)}
 }
 for(let i=0;i<6;i++)box(channel,(i-2.5)*.92,1.68,s*.965,.064,2.75,.11);
 parent=parts["Dno"];for(let i=-16;i<=16;i++)cyl(steel,i*.145,.315,s*1,.026,.035,'y',6);
 for(let i=-5;i<=5;i++)cyl(steel,s*2.53,.315,i*.14,.026,.035,'y',6);
 parent=parts["Nádoba"];for(let z of [-.65,0,.65])box(edge,s*2.5,1.67,z,.12,2.73,.055);
 parent=parts["Dno"];for(let y of [.035,.19])box(edge,0,y,s*.59,4.75,.04,.27);
 box(green,0,.115,s*.59,4.7,.15,.052);
 for(let i=-8;i<=8;i++)box(green,i*.27,.115,s*.59,.033,.15,.24)
 }
 layer('Víko');
 box(lid,0,3.075,0,5.24,.09,2.09);
 for(let s of sides)for(let i=-16;i<=16;i++)cyl(steel,i*.15,3.13,s*.985,.017,.024,'y',6);
 for(let x of [-1.03,0,1.51]){cyl(edge,x,3.18,0,.084,.12);cyl(light,x,3.25,0,.1,.036)}
 layer('Chladiče');
 for(let s of sides){
 for(let i=-2;i<=2;i++)local(.92*i,0,1.47*s,()=>{
 for(let y of [.53,2.85]){
 cyl(edge,0,y,-.235*s,.08,.56,'z');cyl(green,0,y,0,.078,.836,'x');
 cyl(light,0,y,-.345*s,.115,.045,'z')}
 for(let j=-7;j<=7;j++){
 let x=j*.055;
 box(seam,0,1.69,x,.817,2.39,.023);
 for(let k=-3;k<=3;k++)box(fins,k*.106,1.69,x,.08,2.32,.037);
 for(let y of [.49,2.89])cyl(fins,0,y,x,.019,.79,'x',10);
 }
 for(let y of [.81,1.69,2.57])box(edge,0,y,0,.824,.032,.752)
 });
 for(let y of [1.01,2.35])local(-2.31,y,1.47*s,()=>{
 cyl(dark,0,0,0,.394,.055,'x');ring(green,-.08,0,0,.385,.026,'x');ring(light,-.192,0,0,.39,.018,'x');
 for(let j=1;j<=6;j++)ring(guard,-.193,0,0,j*.06,.005,'x');
 around(16,(u,v,a,i)=>{box(guard,-.193,.195*u,.195*v,.012,.39,.01).rotation.x=a;box(seam,-.104,.386*u,.386*v,.17,.028,.156).rotation.x=a});
 around(7,(u,v,a)=>local(-.113,.216*u,.216*v,g=>{g.rotation.x=a;let blade=put(geo('blade',()=>new T.SphereGeometry(1,16,8)),rotor,0,0,0);blade.scale.set(.024,.158,.075);blade.rotation.y=.55;blade.userData.hub=V(-2.31,y,1.47*s);blade.rotation.x=.21}));
 cyl(edge,-.135,0,0,.107,.116,'x');cyl(light,-.207,0,0,.068,.035,'x');bolts(-.212,0,0,.085,6,'x',.01)
 })
 }
 layer('Průchodky');
 function bushing(x,z,large,angle){local(x,roof,z,()=>{
 let r=large?.249:.162,h=large?.61:.36,t=large?1.39:.62;
 cyl(light,0,.026,0,r*1.21,.052);bolts(0,.063,0,r*1.1,14);

 // Lower flange in the plane of the cover. Trim the tilted barrel at that plane.
 local(0,.052,0,g=>{
 g.rotation.z=angle;
 const body=new T.CylinderGeometry(r,r,h,48,1,true).translate(0,h/2,0);
 const pos=body.attributes.position;
 for(let j=0;j<pos.count;j++)if(pos.getY(j)<h/2)pos.setY(j,-pos.getX(j)*Math.tan(angle));
 put(body,enamel,0,0,0).userData.hudPart='Bushings';
 cyl(edge,0,h,0,r*1.06,.044);bolts(0,h+.029,0,r*.94,10,'y',.012);
 cyl(steel,0,h*.64,Math.sign(z)*r,r*.34,.175,'z');cyl(iron,0,h*.64,Math.sign(z)*(r+.09),r*.28,.025,'z');
 cyl(light,0,h+.064,0,r*.72,.101);
 let n=large?18:11,p=t/n,profile=[[0,0],[.49,0]];
 for(let j=0;j<n;j++)for(let [a,b] of [[.5,.15],[.81,.22],[.84,.34],[.81,.43],[.52,.68],[.49,.77]])profile.push([a,j+b]);
 profile.push([.49,n],[0,n]);
 put(geo('porcelain'+n,()=>new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*p)),48)),brown,0,h+.1,0);
 let top=h+.1+t;
 cyl(steel,0,top,0,r*.65,.063);if(large){cyl(green,0,top+.137,0,.154,.26);cyl(edge,0,top+.269,0,.131,.017);cyl(black,0,top+.143,.15,.036,.024,'z');top+=.26}
 // Insulated feedthrough from the winding lead at the lid to the external terminal.
 const bottom=-.036;
 cyl(paper,0,(bottom+top)/2,0,.067,top-bottom);
 cyl(copper,0,(bottom+top+.142)/2,0,.049,top+.142-bottom);box(copper,0,top+.216,0,.036,.174,.098);
 for(let dy of [.18,.253])for(let dz of [-.023,.023])cyl(iron,0,top+dy,dz,.011,.038,'x',12)

 });
 const side=Math.sign(z),dx=-Math.sin(angle)*h*.64;
 {
 let u=.014*(x+1.6);
 pipe(black,.0055,[dx,.052+h*.64,side*(r+.09)],[dx,.052+h*.64,side*(r+.145+u)],[dx,.03,side*(r+.139+u)],[-2.1-x,.011,side*(r+.138+u)],[-2.32-x,.011,side*(r+.139+u)],[-2.32-x,0,side*(r+.139+u)])
 }
 })}
 phases.forEach((x,i)=>bushing(x,.5,true,(1-i)*.152));
 for(let i=0;i<4;i++)bushing(-1.59+i*1.11,-.52,false,0);
 layer('Konzervátor');
 for(let s of sides){
 box(edge,2.56,3.797,s*.623,.168,1.55,.145).rotation.z=-.52;
 box(green,2.54,3.8,s*.623,.186,1.55,.09).rotation.z=-.52;
 box(light,2.23,3.15,s*.623,.47,.07,.29);
 cyl(green,2.92,4.92,s*1.034,.456,.082,'z');bolts(2.92,4.92,s*1.086,.329,16,'z');
 cyl(edge,2.92,4.92,s*1.095,.207,.082,'z');
 pipe(edge,.029,[2.78,5.29,s*.67],[2.78,5.51,s*.67],[3.07,5.51,s*.67],[3.07,5.29,s*.67]);
 cyl(steel,2.92,5.44,s*.68,.081,.083,'z')
 }
 cyl(enamel,2.92,4.92,0,.448,2.055,'z',64);
 cyl(iron,2.92,4.92,1.151,.145,.045,'z');cyl(light,2.92,4.92,1.179,.111,.018,'z');
 around(16,(u,v,a)=>box(black,2.92+.094*u,4.92+.094*v,1.19,.018,.006,.007).rotation.z=a);
 box(red,2.95,4.947,1.196,.107,.012,.008).rotation.z=.73;
 pipe(green,.052,[2.92,4.6,0],[2.92,4.05,0],[-1.42,3.74,0],[-1.42,3.12,0]);
 for(let x of [-1.26,-.97,1.97])cyl(edge,x,3.74+.071*(x+1.42),0,.097,.038,'x');
 box(green,-1.115,3.767,0,.258,.177,.153);
 pipe(edge,.021,[2.91,4.57,.79],[2.91,3.34,.79],[2.16,3.34,.79],[2.16,3.12,.79]);
 pipe(black,.009,[2.92,4.79,1.145],[2.92,4.28,1.13],[2.72,3.52,.91],[2.18,3.13,.91]);
 layer('Výzbroj');
 for(let z of [-.79,-.48])pipe(edge,.021,[-2.45,.39,z],[-2.71,.39,z],[-2.71,2.88,z],[-2.45,2.88,z]);
 for(let j=0;j<12;j++)cyl(light,-2.71,.48+j*.21,-.635,.014,.32,'z',12);
 for(let [z,y,w,h] of [[.481,1.84,.695,1.65],[-.213,1.55,.427,.914],[-.254,.526,.415,.31]]){
 if(w===.427)layer("Pohon přepínače");else parent=parts["Výzbroj"];
 box(green,-2.686,y,z,.348,h,w);box(edge,-2.864,y,z,.019,h-.04,w-.025);
 box(cabinet,-2.882,y,z,.025,h-.059,w-.045);box(light,-2.7,y+h/2,z,.416,.041,w+.052);
 box(dark,-2.9,y+.224*h,z-.206*w,.02,.203*h,.174*w);
  for(let sign of sides){
 box(steel,-2.915,y+sign*.055*h,z+.341*w,.055,.022,.03);
 for(let dz of sides)cyl(steel,-2.9,y+sign*.42*h,z+dz*.401*w,.013,.022,'x',6)}
 cyl(steel,-2.943,y,z+.341*w,.014,.115*h);
 for(let i=0;i<6;i++)box(iron,-2.903,y+.164*h+i*.024*h,z-.206*w,.009,.006,.136*w);
 for(let s of sides)cyl(steel,-2.874,y+s*.357*h,z-w/2,.022,.107);
 parent=parts["Výzbroj"];for(let j=0;j<5;j++)pipe(black,.012,[-2.68,y-h/2,z+j*.032],[-2.68,.321+j*.024,z+j*.032],[-2.42,.321+j*.024,-.1])}
 parent=parts["Výzbroj"];cyl(edge,-2.659,.153,.31,.069,.657,'x');cyl(light,-2.978,.153,.31,.108,.042,'x');bolts(-3.01,.153,.31,.083,8,'x',.012);
 cyl(steel,-2.84,.245,.31,.026,.13);box(red,-2.88,.317,.31,.185,.021,.036);
 layer('Jádro');
 for(let j=-9;j<=9;j++){
 let z=j*.033,w=2*Math.sqrt(.33**2-z*z),m=j%2?steel:iron;
 let joint=.184*Math.sqrt(1-(z/.34)**2);
 for(let x of phases)box(m,x,1.68,z,w,2.246-2*joint,.0326);
 for(let y of [.557,2.803])box(m,.29,y,z,2.52+w,2*joint,.0326)
 }
 layer('Stahovací konstrukce');
 const clampBeam=mat(0x656c76,.54,.39),gusset=mat(0xa2a7ad,.62,.34);
 for(let y of [.557,2.803])for(let s of sides){
 box(clampBeam,.29,y,s*.349,3.54,.404,.051);
 for(let x of [-1.395,1.975])for(let j of [-1,0,1]){
 if(s>0)cyl(steel,x,y+j*.13,0,.026,.855,'z');cyl(iron,x,y+j*.13,s*.398,.048,.045,'z',6)}
 for(let x of phases)for(let k of [-1,1]){
 let a=x+k*.31,b=y+(y<1?.153:-.153);
 box(steel,a,b,s*.48,.193,.046,.265);box(gusset,a,y,s*.45,.032,.24,.188).rotation.x=(y<1?-.7:.7)*s;
 box(gusset,a,y<1?.34:2.99,s*.33,.131,.17,.055);cyl(steel,a,y<1?.34:3,s*.36,.031,.062,'z',6)}
 }
 for(let [name,r,R,n] of [['Vinutí strany nižšího napětí',.35,.451,31],['Vinutí strany vyššího napětí',.473,.585,48]]){
 layer(name);
 const step=1.799/n;
 // Annular discs, chamfered conductor edges and pressboard spacers.
 let profile=[[r,0],[R-.005,0],[R,.004],[R,step*.79],[R-.005,step*.87],[r,step*.87],[r,0]];
 let disc=new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),64);
 disc.computeVertexNormals();
 for(let x of phases){
 for(let j=0;j<n;j++){
 let y=.784+j*step;
 put(disc,paper,x,y,0);
 around(16,(u,v,a)=>box(wood,x+(R-.054)*u,y+.934*step,(R-.054)*v,.106,.142*step,.039).rotation.y=-a);
 }
 for(let y of [.758,2.604])ring(wood,x,y,0,R-.038,.027);
 around(12,(u,v,a)=>box(paper,x+r*u,1.68,r*v,.013,1.848,.04).rotation.y=-a)
 }}
 layer('Vývody');
 pipe(paper,.022,[1.55,.575,-.621],[-1.59,.575,-.621],[-1.59,2.98,-.621],[-1.59,3.139,-.52]);
 for(let [i,x] of phases.entries()){
 let z=.692+i*.055;
 pipe(paper,.024,[x,.79,.55],[x,.79,z],[x,.47,z],[-1.52-i*.06,.47,z],[-1.52-i*.06,.73,z],[-1.52-i*.06,.83,.47+i*.055],[-1.52-i*.06,2.81,.47+i*.055],[-1.33+i*.055,2.81+i*.054,.47+i*.055],[-1.33+i*.055,2.81+i*.054,.375]);
 pipe(paper,.025,[x+.157,2.553,.542],[x+.157,2.88,.581],[x,2.88,.5],[x,3.142,.5]);
 pipe(paper,.024,[x,2.545,-.414],[x,2.91,-.526],[-.48+i*1.11,2.91,-.52],[-.48+i*1.11,3.139,-.52]);
 pipe(paper,.022,[x,.8,-.413],[x,.575,-.621]);
 for(let j=0;j<6;j++){
 let y=.95+i*.48+j*.044;
 pipe(paper,.017,[x,y,.58],[x,y,.703],[x-.134,y,.789],[-1.49-i*.06,y,.789],[-1.82-i*.13,y,.52+j*.028],[-1.966+.208*Math.cos(.63+i*.94),.638+j*.213,.208*Math.sin(.63+i*.94)])
 }
 box(wood,x-.18,1.582,.828,.064,1.285,.038);
 pipe(copper,.019,[x-.181,2.483,.541],[x-.181,2.81,.624],[x-.22,2.81,.374])
 }
 layer('Přepínač odboček');
 local(-1.966,0,0,()=>{
 cyl(steel,0,3.116,0,.361,.139);bolts(0,3.203,0,.317,18);
 cyl(iron,0,3.255,0,.123,.149);cyl(steel,-.312,3.251,0,.036,.649,'x');
 box(iron,-.684,3.254,-.044,.149,.143,.212);cyl(steel,-.684,2.621,-.096,.019,1.28);
 cyl(wood,0,2.612,0,.248,.869);for(let y of [2.41,2.726,2.98])ring(paper,0,y,0,.283,.027);
 cyl(copper,0,1.316,0,.095,1.64);
 for(let y of [.504,2.061,2.172]){cyl(steel,0,y,0,.249,.067);bolts(0,y+.045,0,.208,10,'y',.013)}
 around(10,(u,v,a,i)=>{
 cyl(i%2?paper:steel,.212*u,1.318,.212*v,.014,1.567,'y',10);
 for(let j=0;j<7;j++){
 let y=.638+j*.213;
 box(copper,.161*u,y,.161*v,.149,.038,.049).rotation.y=-a;
 cyl(steel,.217*u,y,.217*v,.025,.052,'y',6)}
 pipe(copper,.009,[.207*u,2.058,.207*v],[.306*u,2.141,.306*v],[.236*u,2.302,.236*v])
 })
 });
 // Batch repeated parts within each removable assembly.
 for(let g of root.children){
 g.updateMatrixWorld(true);let batches=new Map();
 g.traverse(o=>{if(o.isMesh){let key=o.geometry.id+'-'+o.material.id+'-'+(o.userData.hudPart||'');if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)}});
 g.clear();
 for(let list of batches.values()){
 let first=list[0],mesh=new T.InstancedMesh(first.geometry,first.material,list.length);
 if(first.userData.hudPart)mesh.userData.hudPart=first.userData.hudPart;
 list.forEach((o,i)=>mesh.setMatrixAt(i,o.matrixWorld));
 if(first.material===rotor){
  mesh.userData.hubs=list.map(o=>o.userData.hub);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 mesh.castShadow=first.material!==rotor;mesh.receiveShadow=true;g.add(mesh)
 }}
 return root
}
