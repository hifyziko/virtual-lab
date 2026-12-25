/* Coordinates in centimetres. Same studio and material model as motor measurements. */
function maxwellBench(canvas,onPosition){
 'use strict';
 const T=THREE,M=MaxwellField,V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi;
 const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false});

 const scene=new T.Scene(),perspective=new T.PerspectiveCamera(32,1,.1,400);
 const planar=new T.OrthographicCamera(-1,1,1,-1,.1,400);
 const view2=document.getElementById('view2');
 let camera=perspective;
 const {environment,key}=measurementLighting(gl,scene,4,[[8,.42,[0,-1.7,4.6],3.7],[.52,4,[-4,.7,1.8],4.7]]);
 key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.018;
 const makeGroup=(p=scene)=>{const a=new T.Group();p.add(a);return a};
 const lab=makeGroup(),model=makeGroup(lab),field=makeGroup(model),instrument=makeGroup(lab);
 const mat=(color,metalness=.1,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const flat=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const glass=(color,opacity)=>new T.MeshPhysicalMaterial({color,transparent:true,opacity,roughness:.27,depthWrite:false,side:T.DoubleSide});
 const copper=mat(0xc36528,.58,.235),steel=mat(0x8e979e,.86,.265),brass=mat(0xffbb4e,.77,.24),
 dark=mat(0x263e48,.45,.32),paint=mat(0x224569,.38,.28),rubber=mat(0x11232a,0,.7),ivory=mat(0xe4ebe6,.12,.3);
 const pole=color=>new T.MeshPhysicalMaterial({color,metalness:.27,roughness:.29,clearcoat:.6});
 const north=pole(0xe02721),south=pole(0x0d51c8);
 const teal=flat(0x008468),amber=flat(0xe58a0e),blue=flat(0x2369bb),tip=flat(0x0a417e),white=flat(0xffffff);
 const integration=glass(0x9466c8,.26);
 const film=glass(0x38baa3,.22),shell=glass(0x46abb4,.13);
 const mesh=(p,g,m,x=0,y=0,z=0)=>{
  const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);
  a.castShadow=a.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial;return a
 };
 const cyl=(p,m,r,h,x,y,z,n=96)=>mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z);
 const ring=(p,m,r,w,y=0)=>{const a=mesh(p,new T.TorusGeometry(r,w,16,192),m,0,y,0);a.rotation.x=pi/2;return a};
 function block(p,m,w,h,d,x,y,z,b=.08){
  const s=new T.Shape(),u=w/2-b,v=h/2-b,k=Math.min(u*.5,v*.5,b*2);
  s.moveTo(-u+k,-v);s.lineTo(u-k,-v);s.quadraticCurveTo(u,-v,u,-v+k);s.lineTo(u,v-k);
  s.quadraticCurveTo(u,v,u-k,v);s.lineTo(-u+k,v);s.quadraticCurveTo(-u,v,-u,v-k);
  s.lineTo(-u,-v+k);s.quadraticCurveTo(-u,-v,-u+k,-v);
  return mesh(p,new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:10}),m,x,y,z-d/2+b)
 }
 function tube(p,m,points,w,closed=false){
  // The last sample of a closed streamline repeats its first point.
  const knots=closed&&points[0].equals(points.at(-1))?points.slice(0,-1):points;
  const path=new T.CatmullRomCurve3(knots,closed);
  path.arcLengthDivisions=Math.max(256,knots.length*2);
  return mesh(p,new T.TubeGeometry(path,Math.max(80,knots.length),w,10,closed),m)
 }
 function stamp(p,str,w,h,x,y,z,bg='#213e49',fg='#ffffff'){
  const img=document.createElement('canvas');img.width=512;img.height=Math.round(512*h/w);
  const c=img.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,img.width,img.height);
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+img.height*.68+'px Segoe UI';c.fillStyle=fg;c.fillText(str,256,img.height*.49,484);
  const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const m=new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false});
  return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
 }
 const floor=mesh(lab,new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.22,color:0x193744}));
 floor.rotation.x=-pi/2;floor.receiveShadow=true;
 const edges=[],sensors=[],arrows=[],lines=[],rings=[],surfaces=[],slots=[];
 const up=V(0,1,0),bound=(v,a,b)=>Math.max(a,Math.min(v,b));
 function cone(p,m,size=.15){
  const o=mesh(p,new T.ConeGeometry(size,size*2.7,24),m);o.castShadow=false;return o
 }
 function vector(p,m,y0,y1,x,z){
  const sign=Math.sign(y1-y0),h=.44;
  cyl(p,m,.044,Math.abs(y1-y0)-h,x,(y0+y1-sign*h)/2,z,12);
  const o=cone(p,m,h/2.7);o.position.set(x,y1-sign*h/2,z);o.rotation.z=sign<0?pi:0
 }
 function bolt(p,x,y,z){
  cyl(p,steel,.17,.045,x,y,z);cyl(p,dark,.124,.105,x,y+.055,z,6);
  cyl(p,rubber,.062,.007,x,y+.11,z,6)
 }
 function plinth(y,w,d,title){
  floor.position.y=y-.71;
  for(const x of [-1,1])for(const z of [-1,1]){
   cyl(instrument,rubber,.38,.26,x*(w/2-.75),y-.58,z*(d/2-.57));
   bolt(instrument,x*(w/2-.5),y+.025,z*(d/2-.46))
  }
  block(instrument,paint,w,.5,d,0,y-.25,0,.1);
  block(instrument,steel,w-.24,.075,d-.24,0,y,0,.024);
  block(instrument,dark,5.6,.41,.08,0,y-.25,d/2,.025);
  stamp(instrument,title,5.35,.34,0,y-.245,d/2+.043);
  for(const x of [-1,1])for(let i=0;i<5;i++)block(instrument,rubber,.055,.21,.03,x*(w/2-.5-i*.17),y-.25,d/2,.009)
 }
 let magnet,bodyA,bodyB,ball,mark,coil,fluxDisk,wireArrow,induction,drive,zone,cradle;
 function makeMagnet(){
  magnet=makeGroup(model);
  bodyA=cyl(magnet,north,M.radius,2.95,0,1.5,0);
  bodyB=cyl(magnet,south,M.radius,2.95,0,-1.5,0);
  cyl(magnet,brass,1.36,.064,0,0,0);
  for(const side of [-1,1]){
   cyl(magnet,steel,1.35,.07,0,side*2.98,0);
   ring(magnet,steel,1.32,.04,side*2.94);
   for(const a of [2.78,2.84])ring(magnet,dark,1.35,.015,side*a);
   const name=stamp(magnet,side>0?'S':'J',1.08,1.08,0,side*1.78,1.36,side>0?'#ab1916':'#104197');
   name.renderOrder=8;
   if(tab===1)name.rotation.z=pi/2;
   slots.push(name)
  }
  for(const radius of [2.65,3.8,5.2,6.65]){
   const path=M.streamline(radius);
   for(let j=0;j<4;j++){
    const a=pi*j/2,points=path.map(([r,y])=>V(r*Math.cos(a),y,r*Math.sin(a)));
    const o=tube(field,blue,points,.022,true);lines.push({o,points});
    for(let i=0;i<3;i++)arrows.push({o:cone(field,tip,.11),points,offset:i/3})
   }
  }
 }
 function orbital(parent,r,y,color,count=9){
  const part=makeGroup(parent);part.position.y=y;
  const rail=ring(part,color,r,.026);
  const heads=Array.from({length:count},()=>cone(part,color,.145));
  rings.push({part,rail,heads,r});return part
 }
 function magnetic(){
  model.rotation.z=-pi/2;
  makeMagnet();plinth(-4.65,11.8,4.8,'B    /    MAGNET');
  for(const x of [-1.04,1.04]){
   cyl(instrument,paint,.43,.38,x,-4.42,0);
   cyl(instrument,steel,.2,2.85,x,-2.92,0);
   cyl(instrument,brass,.3,.38,x,-1.65,0);
   const hoop=ring(instrument,dark,1.39,.068);hoop.rotation.set(0,pi/2,0);hoop.position.x=x
  }
  for(const part of magnet.children){
   if(part.material===steel||part.material===brass||part.material===dark){
    part.material=part.material.clone();part.userData.cutaway=true;
   }
  }
  ball=makeGroup(model);mesh(ball,new T.SphereGeometry(1,96,64),shell);
  ring(ball,teal,1,.008);
  for(let i=0;i<3;i++){const o=ring(ball,teal,1,.004);o.rotation.set(0,i*pi/3,0)}
  mark=makeGroup(model);
  mark.userData.paints=[0xe58a0e,0x008468].map(color=>new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  for(let i=0;i<80;i++)cone(mark,mark.userData.paints[0],.106).renderOrder=12;
 }
 let instrumentNeedle,dialFace,span,leadKey,leads,terminals;
 // Preserve KaTeX glyph positions and font sizes on the rotating dial texture.
 const dialGlyphs=new Map();
 function dialMath(c,tex,y,size){
  if(!dialGlyphs.has(tex)){
   const box=document.createElement('span');
   box.style.cssText='position:fixed;left:0;top:0;visibility:hidden;font-size:100px;white-space:nowrap';
   katex.render(tex,box,{output:'html'});
   document.body.append(box);
   const root=box.querySelector('.katex'),em=parseFloat(getComputedStyle(root).fontSize);
   const leaves=[...root.querySelectorAll('span')].filter(e=>!e.children.length&&e.textContent);
   for(const e of leaves){
    const baseline=document.createElement('i');
    baseline.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
    e.prepend(baseline);
   }
   const rect=root.getBoundingClientRect();
   dialGlyphs.set(tex,leaves.map(e=>{
    const style=getComputedStyle(e),p=e.firstChild.getBoundingClientRect();
    return {text:e.textContent,font:style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily,
     x:p.left-rect.left-rect.width/2,y:p.top-rect.top-rect.height/2,em};
   }));
   box.remove();
  }
  c.save();c.translate(0,y);c.textAlign='left';c.textBaseline='alphabetic';
  for(const glyph of dialGlyphs.get(tex)){
   c.save();c.scale(size/glyph.em,size/glyph.em);c.font=glyph.font;
   c.fillText(glyph.text,glyph.x,glyph.y);c.restore();
  }
  c.restore();
 }
 function voltmeter(){
  const housing=makeGroup(instrument);
  housing.position.set(10,-2.62,.35);
  block(housing,dark,7.8,6.35,3.8,0,0,0,.22);
  block(housing,ivory,7.54,6.02,.52,0,.05,1.82,.13);
  block(housing,rubber,7.12,4.52,.25,0,.54,2.095,.09);
  for(const x of [-2.9,2.9])for(const z of [-1.22,1.22])cyl(housing,rubber,.43,.3,x,-3.22,z);
  for(const x of [-3.23,3.23])for(const y of [-2.52,2.67]){
   const screw=cyl(housing,steel,.108,.13,x,y,2.19,8);screw.rotation.x=pi/2;
   block(housing,dark,.14,.024,.024,x,y,2.26,.004)
  }
  const image=document.createElement('canvas');image.width=1088;image.height=672;
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
  mesh(housing,new T.PlaneGeometry(6.8,4.2),new T.MeshBasicMaterial({map,toneMapped:false}),0,.54,2.23);
  document.fonts.ready.then(()=>{dialGlyphs.clear();span=undefined});
  dialFace=limit=>{
   const c=image.getContext('2d');c.save();c.scale(160,160);
   const g=c.createLinearGradient(0,0,0,4.2);
   g.addColorStop(0,'#e1e4dc');g.addColorStop(.26,'#fffef3');g.addColorStop(1,'#e6e9df');
   c.fillStyle=g;c.fillRect(0,0,6.8,4.2);c.translate(3.4,3.65);
   c.textAlign='center';c.textBaseline='middle';
   for(let j=-20;j<=20;j++){
    const a=j*.05,b=j%5===0;
    c.save();c.rotate(a);c.fillStyle=j===0?'#ab3125':'#1e2f39';
    c.fillRect(-.015,-2.94,b?.045:.028,b?.32:.14);
    if(j%10===0){
     c.translate(0,-3.21);c.rotate(-a);c.font='bold .415px Arial';
     dialMath(c,(j>0?'+':'')+String(limit*j/20).replace('.','{,}'),0,.44)
    }
    c.restore()
   }
   c.strokeStyle='#132937';c.lineWidth=.032;c.beginPath();c.arc(0,0,2.94,-pi/2-1,-pi/2+1);c.stroke();
   c.fillStyle='#213845';dialMath(c,'\\mu\\mathrm V',-1.62,.59);
   dialMath(c,'U_{AB}',-1.07,.34);
   c.restore();map.needsUpdate=true
  };
  instrumentNeedle=makeGroup(housing);instrumentNeedle.position.set(0,-1.01,2.255);
  block(instrumentNeedle,flat(0xce3026),.055,3.29,.025,0,1.34,0,.008);
  const pivot=cyl(housing,dark,.225,.1,0,-1.01,2.31);pivot.rotation.x=pi/2;
  terminals=[];leads=makeGroup(instrument);span=0;leadKey='';
  for(const side of [-1,1]){
   const base=makeGroup(housing);base.position.set(side*1.83,-2.31,2.07);base.rotation.x=pi/2;
   cyl(base,side<0?north:rubber,.33,.41,0,.23,0);
   cyl(base,brass,.21,.24,0,.49,0);terminals.push(base);
   stamp(housing,side<0?'A  +':'B  −',1,.43,side*.9,-2.31,2.105,'transparent','#173343')
  }
 }
 function updateMeter(s,v){
  if(v.range!==span){span=v.range;dialFace(span)}
  instrumentNeedle.rotation.z=-Math.max(-1,Math.min(1,v.voltage/span));
  const k=s.r+'-'+s.lift;if(k===leadKey)return;
  leadKey=k;disposeObjects(leads);leads.clear();
  slots.slice(2).forEach((label,i)=>{
   const a=label.parent.localToWorld(V(0,.35,0));
   const b=terminals[i].localToWorld(V(0,.63,0)),side=i?1:-1;
   const low=V(5.55,-5.84,6.65-side*.17);
   const tangent=V(1.7,-.2,-.12);
   const cable=new T.CurvePath();
   cable.add(new T.CubicBezierCurve3(a,a.clone().add(V(0,1.9,0)),low.clone().sub(tangent),low));
   cable.add(new T.CubicBezierCurve3(low,low.clone().add(tangent),b.clone().add(V(0,0,2.4)),b));
   mesh(leads,new T.TubeGeometry(cable,192,.072,16,false),i?rubber:north)
  })
 }
 function faraday(){
  voltmeter();
  makeMagnet();plinth(-6,13,10.8,'U    /    INDUKCE');
  // A is reached when tracing the copper from B in the positive sense (+y normal).
  const center=pi/2-.48,halfGap=.245;
  coil=mesh(instrument,new T.TorusGeometry(4,.145,24,240,tau-2*halfGap),copper,0,-4.35,0);
  coil.rotation.order='XYZ';coil.rotation.x=pi/2;coil.rotation.z=center+halfGap;
  for(const [angle,name,m] of [[0,'A',north],[-2*halfGap,'B',rubber]]){
   const pin=makeGroup(coil);pin.position.set(4*Math.cos(angle),4*Math.sin(angle),0);
   pin.rotation.x=-pi/2;
   cyl(pin,brass,.235,.43,0,0,0);
   cyl(pin,m,.258,.25,0,.19,0);
   cyl(pin,brass,.196,.055,0,.34,0);
   cyl(pin,rubber,.114,.06,0,.346,0);
   const id=stamp(pin,name,.44,.44,0,-.49,0,'#1a3842');
   slots.push(id)
  }
  for(let n=0;n<6;n++){
   const a=-2*halfGap*(n+.24)/6;
   const dash=mesh(coil,new T.TorusGeometry(4,.031,6,6,.042),teal);
   dash.rotation.z=a-.042
  }
  fluxDisk=cyl(instrument,film,4,.015,0,-4.35,0);
  induction=orbital(instrument,4.42,-4.35,amber,12);
  induction.children[0].visible=false;
  cradle=makeGroup(instrument);
  // Probe the same Biot–Savart field that sets the flux through the aperture.
  for(const fraction of [-.78,-.4,0,.4,.78]){
   const g=makeGroup(instrument);
   const stem=cyl(g,blue,.032,1,0,-.5,0,10),head=cone(g,tip,.11);
   sensors.push({g,stem,head,fraction})
  }
  for(const a of [.15,2.24,4.1]){
   const p=makeGroup(cradle);p.rotation.y=a;
   cyl(p,paint,.37,.22,4,-5.85,0);cyl(p,ivory,.24,1.27,4,-5.15,0);
   cyl(p,brass,.28,.14,4,-4.55,0)
  }
  for(const x of [-4.95,4.95]){
   cyl(instrument,steel,.14,14.4,x,1.2,-3.15);
   for(const y of [-5.72,8.35])cyl(instrument,dark,.32,.38,x,y,-3.15)
  }
  block(instrument,paint,10.6,.45,1.1,0,8.35,-3.15);
  for(const x of [-4.95,4.95])bolt(instrument,x,8.59,-3.15);
  drive=makeGroup(instrument);
  block(drive,paint,10.42,.67,.95,0,0,-3.15);
  for(const x of [-4.95,4.95])cyl(drive,brass,.34,.92,x,0,-3.15);
  block(drive,steel,1,.48,2.1,0,0,-1.93);
  ring(drive,dark,1.39,.085);

 }
 function ampere(cap){
  plinth(-5.65,12.7,10,'I    /    CELKOVÝ PROUD');
  for(const side of [-1,1]){
   const y=cap?3.4:2.7;
   cyl(instrument,copper,.21,cap?4:5.4,0,side*y,0);
   cyl(instrument,dark,.42,.42,0,side*5.25,0);
   cyl(instrument,brass,.325,.28,0,side*4.92,0);
   if(cap){
    cyl(instrument,copper,M.plateRadius*100,.24,0,side*1.35,0,112);
    ring(instrument,brass,3.405,.058,side*1.44);
    cyl(instrument,brass,.66,.2,0,side*1.54,0)
   }
  }
  // Insulating feedthroughs and threaded contacts.
  for(const side of [-1,1]){
   const end=side*5.45;
   cyl(instrument,ivory,.52,.24,0,end,0);
   ring(instrument,steel,.48,.052,end);
   cyl(instrument,brass,.24,.31,0,side*5.7,0);
   cyl(instrument,dark,.31,.16,0,side*5.79,0,6);
   for(let j=0;j<3;j++)ring(instrument,brass,.3,.025,side*(4.84+.07*j));
  }
  for(const x of [-1,1]){
   cyl(instrument,steel,.13,11.35,x*3.9,.05,-3.6);
   cyl(instrument,paint,.43,.33,x*3.9,-5.43,-3.6);
   cyl(instrument,brass,.24,.44,x*3.9,5.47,-3.6);
   bolt(instrument,x*3.9,5.8,-3.6);
  }
  block(instrument,paint,8.55,.38,1.05,0,5.55,-3.6);
  block(instrument,ivory,.65,.31,3.3,0,5.48,-1.9);
  wireArrow=makeGroup(instrument);vector(wireArrow,tip,-.69,.69,0,.28);
  wireArrow.position.y=4;
  zone=makeGroup(model);
  if(cap)for(const r of M.seeds){
   const path=M.electricLine(r);
   for(let j=0;j<6;j++){
    const a=j*pi/3;
    const points=path.map(([x,y])=>V(x*Math.cos(a),y,x*Math.sin(a)));
    tube(zone,amber,points,.022);
    edges.push({points,o:cone(zone,amber,.125)});

   }
  }
  for(const [r,z] of [[1.45,3.25],[3,3.25],[5.3,3.25],[1.45,-3.25],[3,-3.25],[5.3,-3.25],[1.65,0],[3.1,0],[5.5,0]])orbital(model,r,z,blue,8);
  const rim=orbital(model,4.6,2.72,teal,11);
  for(const x of [-4.6,4.6])mesh(rim,new T.SphereGeometry(.18,24,16),teal,x,0,0);
  surfaces.push(cyl(model,integration,1,.015,0,2.72,0),cyl(model,integration,1,.015,0,0,0),
   mesh(model,new T.CylinderGeometry(1,1,2.72,192,1,true),integration,0,1.36,0));
 }
 let tab=-1,capMode,az,el,zoom,panX,panY,clock=0,previous=0;
 function home(){if(camera===planar&&az!==undefined){zoom=1;panX=panY=0;return}az=tab===1?.26:tab===2?.27:.48;el=tab===3?.18:.22;zoom=1;panX=panY=0}
 function disposeObjects(root,all=false){
  root.traverse(a=>{
   a.geometry?.dispose();
   if(a.material?.map){a.material.map.dispose();a.material.dispose()}
   else if(all||a.material?.isShadowMaterial)a.material?.dispose()
  })
 }
 function build(i,cap){
  if(tab===i&&capMode===cap)return;

  tab=i;capMode=cap;
  for(const g of [field,instrument,model]){
   disposeObjects(g);g.clear();g.position.set(0,0,0);g.rotation.set(0,0,0)
  }
  model.add(field);
  for(const a of [edges,sensors,arrows,lines,rings,surfaces,slots])a.length=0;
  if(i===1)magnetic();else if(i===2)faraday();else ampere(cap);
  camera=perspective;home()
 }
 function animateField(s){
  const sign=s.rev?-1:1;
  bodyA.material=s.rev?south:north;bodyB.material=s.rev?north:south;
  slots[0].position.y=-1.78*sign;slots[1].position.y=1.78*sign;
  field.visible=s.lines;
  if(!s.lines)return;
  for(const {o,points,offset} of arrows){
   const f=((offset+sign*clock*1.35/points.length*10)%1+1)%1;
   const a=f*(points.length-1),j=Math.floor(a);
   o.position.lerpVectors(points[j],points[j+1],a-j);
   o.quaternion.setFromUnitVectors(up,points[j+1].clone().sub(points[j]).normalize().multiplyScalar(sign))
  }
 }
 function update(i,s,v,now){
  build(i,s.cap);state=s;
  if(s.motion)clock+=Math.min(.08,(now-previous)/1000);
  previous=now;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const density=window.mxPixelRatio(canvas);
  if(gl.getPixelRatio()!==density)gl.setPixelRatio(density);
  if(canvas.width!==Math.floor(w*gl.getPixelRatio())||canvas.height!==Math.floor(h*gl.getPixelRatio()))gl.setSize(w,h,false);
  const flatView=view2.getAttribute('aria-pressed')==='true';
  camera=flatView?planar:perspective;
  const angle=flatView?0:az,elevation=flatView?0:el;
  camera.aspect=w/h;
  const baseSize=([0,15.5,19.5,17.8][i])*Math.max(1,(i===2?1.32:1.14)/camera.aspect);
  // Keep the entire enlarged contour visible before manual zoom and pan.
  const contourSize=i===3?Math.max(2.56*s.r/camera.aspect,2.45*s.r*Math.abs(Math.sin(elevation))+11):0;
  const size=Math.max(baseSize,contourSize)/zoom;
  planar.right=size*camera.aspect/2;planar.left=-planar.right;
  planar.top=size/2;planar.bottom=-planar.top;
  const d=flatView?40:size/(2*Math.tan(perspective.fov*pi/360));
  const target=V(i===2?3.7:0,i===2?.35:i===3?-1.35:0,0),dir=V(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation));
  const right=V(Math.cos(angle),0,-Math.sin(angle)),vertical=dir.clone().cross(right);
  target.addScaledVector(right,panX*size).addScaledVector(vertical,panY*size);
  camera.position.copy(target).addScaledVector(dir,d);camera.lookAt(target);camera.updateProjectionMatrix();
  if(i<3)animateField(s);
  if(i===1){
   ball.scale.setScalar(s.r);ball.position.y=s.x;
   const opacity=1-s.cut/100;
   magnet.visible=s.cut<100;
   for(const a of [north,south]){a.transparent=true;a.opacity=opacity;a.depthWrite=!s.cut}
   for(const part of magnet.children)if(part.userData.cutaway){
    part.material.transparent=true;part.material.opacity=opacity**1.43;part.material.depthWrite=!s.cut;
   }
   let count=0;
   if(s.lines)for(const {points} of lines){
    const dist=p=>p.distanceTo(ball.position)-s.r;
    let prev=dist(points[0]);
    for(let j=1;j<points.length;j++){
     const next=dist(points[j]);
     if((prev<0)!==(next<0)&&count<mark.children.length){
      const o=mark.children[count++];o.visible=true;
      o.position.lerpVectors(points[j-1],points[j],prev/(prev-next));
      o.material=mark.userData.paints[Number((next>prev)!==s.rev)];
      o.quaternion.setFromUnitVectors(up,points[j].clone().sub(points[j-1]).normalize().multiplyScalar(s.rev?-1:1))
     }
     prev=next
    }
   }
   for(let j=count;j<mark.children.length;j++)mark.children[j].visible=false
  }
  if(i===2){
   for(const a of [north,south]){a.transparent=false;a.opacity=1;a.depthWrite=true}
   drive.position.y=magnet.position.y=field.position.y=v.y+s.lift-4.35;
   for(const {g,stem,head,fraction} of sensors){
    const x=s.r*fraction,[bx,by]=M.field(x,-v.y),len=Math.hypot(bx,by);
    g.visible=s.lines;
    const h=.55+1.55*Math.tanh(len*1500);
    g.quaternion.setFromUnitVectors(up,V(bx,by,0).normalize().multiplyScalar(s.rev?-1:1));
    g.position.set(x,s.lift-4.35,0);
    stem.scale.y=h-.297;stem.position.y=-.1485;
    head.position.y=h/2-.1485
   }
   coil.position.y=fluxDisk.position.y=s.lift-4.35;
   induction.position.y=s.lift-4.35;
   cradle.children.forEach(p=>{
    p.children[1].scale.y=1+s.lift/1.27;
    p.children[1].position.y=-5.15+s.lift/2;
    p.children[2].position.y=-4.55+s.lift
   });
   coil.scale.set(s.r/4,s.r/4,1);fluxDisk.scale.set(s.r/4,1,s.r/4);
   induction.scale.set((s.r+.42)/4.42,1,(s.r+.42)/4.42);
   cradle.children.forEach(p=>p.position.set((s.r-4)*Math.cos(p.rotation.y),0,-(s.r-4)*Math.sin(p.rotation.y)))
  }
  if(i===3){
   const bend=s.cap&&s.bend&&Math.abs(s.z)>1.5;
   surfaces[0].position.y=s.z;
   surfaces[2].position.y=s.z/2;
   rings.at(-1).part.position.y=s.z;
   surfaces.forEach((o,j)=>{o.visible=j===0?!bend:bend;o.scale.set(s.r,j===2?Math.abs(s.z)/2.72:1,s.r)});
   wireArrow.visible=!!s.i;
   wireArrow.rotation.z=s.i<0?pi:0;
   zone.visible=s.cap&&s.showE&&!!s.volts;
   for(const {points,o} of edges){
    if(!o.parent.visible)continue;
    // A reversed field still advances along the same finite polyline.
    const phase=Math.sign(s.volts)*(clock*.35+.5);
    const t=.1+.8*(phase-Math.floor(phase));
    const a=t*(points.length-1),k=Math.floor(a);
    o.position.lerpVectors(points[k],points[k+1],a-k);
    o.quaternion.setFromUnitVectors(up,points[k+1].clone().sub(points[k]).normalize().multiplyScalar(Math.sign(s.volts)))
   }
   const rim=rings.at(-1);
   // Change the path radius, keeping the rotating arrowheads in an isotropic frame.
   if(rim.r!==s.r||!rim.grips){
    rim.grips??=rim.part.children.slice(-2);
    rim.r=s.r;
    rim.rail.geometry.dispose();
    rim.rail.geometry=new T.TorusGeometry(s.r,Math.min(.039,s.r*.04),12,192);
    rim.grips.forEach((o,j)=>o.position.x=j?s.r:-s.r);
   }
   const markerScale=Math.min(Math.max(1,size/baseSize),.48+.38*s.r);
   for(const o of rim.grips)o.scale.setScalar(markerScale*.55);
   for(const o of rim.heads)o.scale.setScalar(markerScale);
  }
  if(i===2)updateMeter(s,v);
  for(const {part,heads,r} of rings){
   const sign=i===2?Math.sign(v.induced):Math.sign(s.i);
   const contour=i===3&&part===rings.at(-1).part;
   part.visible=contour||(i===2?Math.abs(v.induced)>1e-6:s.lines&&!!sign&&(Math.abs(part.position.y-s.z)>.25||Math.abs(r-s.r)>.25));
   const count=contour?Math.min(heads.length,Math.max(4,Math.round(4*r))):heads.length;
   heads.forEach((o,j)=>{
    if(j>=count){o.visible=false;return}
    const a=sign*clock*.62+tau*j/count;
    o.visible=!!sign;o.position.set(r*Math.cos(a),0,-r*Math.sin(a));
    o.quaternion.setFromUnitVectors(up,V(-Math.sin(a)*sign,0,-Math.cos(a)*sign))
   })
  }
  gl.render(scene,camera);
  if(i===2)for(const id of slots.slice(2))id.quaternion.copy(id.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.quaternion));
  if(window.mxProbe){
   const probe=window.mxProbe;
   // Vertical axial section follows the viewing azimuth for axisymmetric sources.
   const basis=i===1?V(1,0,0):right;
   const project=([u,v])=>{
    const point=basis.clone().multiplyScalar(u).add(V(0,v,0)).project(camera);
    return [(point.x+1)*w/2,(1-point.y)*h/2];
   };
   const inverse=e=>{
    const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    const hit=ray.ray.intersectPlane(new T.Plane(basis.clone().cross(V(0,1,0)),0),V(0,0,0));
    return hit?[hit.dot(basis),hit.y]:probe.point;
   };
   const [u,z]=probe.point;
   probe.draw(canvas,project,inverse,(a,b)=>{
    const [br,bz]=M.field(z+.28*b,u+.28*a),sign=s.rev?-1:1;
    return [sign*bz,sign*br];
   });
  }
  const anchor=i===1?V(s.x,s.r,0):V(-s.r*Math.cos(angle),i===2?s.lift-4.35:s.z,s.r*Math.sin(angle));
  if(i===3){
   const label=document.getElementById('mxSurfaceTag');
   const point=V(.74*s.r*Math.cos(angle),s.bend?0:s.z,-.74*s.r*Math.sin(angle)).project(camera);
   const clearance=s.r<1.6?label.offsetWidth/2+10:0;
   label.style.left=bound((point.x+1)*w/2+clearance,36,w-36)+'px';
   label.style.top=bound((1-point.y)*h/2+13,60,h-42)+'px';
  }
  const p=anchor.project(camera),handle=document.getElementById('handle');
  const x=(p.x+1)*w/2,y=(1-p.y)*h/2;
  handle.style.left=Math.max(4,Math.min(w-handle.offsetWidth-5,x-handle.offsetWidth-10))+'px';
  handle.style.top=Math.max(54,Math.min(h-handle.offsetHeight-44,y-handle.offsetHeight/2))+'px';
 }
 const points=new Map();
 function gesture(){
  const p=[...points.values()];
  if(p.length===1)return {...p[0],distance:0};
  const [a,b]=p;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 let held=null,state;
 function pick(e){
  if(!state||e.shiftKey)return null;
  const b=canvas.getBoundingClientRect(),project=p=>{
   const a=p.clone().project(camera);
   return {x:b.left+(1+a.x)*b.width/2,y:b.top+(1-a.y)*b.height/2}
  };
  const axis=tab===1?V(1,0,0):V(0,1,0);
  const id=tab===1?'x':tab===2?'lift':'z';
  let best=e.target.closest?.('#handle')?Infinity:e.pointerType==='touch'?23:14,hit=null;
  function candidate(p){
   const a=project(p),d=Math.hypot(a.x-e.clientX,a.y-e.clientY);
   if(d>=best)return;
   best=d;
   const dest=project(p.clone().add(axis));
   hit={id,start:state[id],x:e.clientX,y:e.clientY,dx:dest.x-a.x,dy:dest.y-a.y}
  }
  for(let j=0;j<128;j++){
   const a=tau*j/128,r=state.r;
   if(tab===1){
    candidate(V(state.x,r*Math.cos(a),r*Math.sin(a)));
    for(let k=0;k<3;k++)candidate(V(state.x+r*Math.sin(a),r*Math.cos(a)*Math.cos(k*pi/3),r*Math.cos(a)*Math.sin(k*pi/3)))
   }else candidate(V(r*Math.cos(a),tab===2?state.lift-4.35:state.z,r*Math.sin(a)))
  }
  return hit
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  held=points.size?null:pick(e);
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 };
 document.getElementById('handle').onpointerdown=canvas.onpointerdown;
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId)){
   if(!points.size&&e.pointerType==='mouse')canvas.style.cursor=pick(e)?(tab===1?'ew-resize':'ns-resize'):camera===planar?'default':'grab';
   return
  }
  if(held&&points.size===1){
   const {dx,dy,x,y,id,start}=held;
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   onPosition(id,start+((e.clientX-x)*dx+(e.clientY-y)*dy)/Math.max(1,dx*dx+dy*dy));
   return
  }
  const before=gesture();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const after=gesture(),h=canvas.getBoundingClientRect().height,dx=(after.x-before.x)/h,dy=(after.y-before.y)/h;
  if(e.shiftKey||points.size>1){
   panX-=dx;panY+=dy;
   if(before.distance>0)zoom=Math.max(.65,Math.min(3,zoom*after.distance/before.distance))
  }else if(camera===perspective){az-=dx*3;el=Math.max(-1.36,Math.min(1.36,el+dy*3))}
 };
 canvas.onlostpointercapture=e=>{held=null;points.delete(e.pointerId)};
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.65,Math.min(3,zoom*Math.exp(-e.deltaY*.001)))};
 canvas.ondblclick=home;
 return {update,home,front(){az=el=panX=panY=0;zoom=1},dispose(){disposeObjects(scene,true);key.shadow.dispose?.();environment.dispose();gl.dispose();gl.forceContextLoss?.()}}
}

