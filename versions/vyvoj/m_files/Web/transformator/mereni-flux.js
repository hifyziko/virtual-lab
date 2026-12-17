'use strict';
// Měření SM13 a DC22. Jednotný řez, šipky a prostorové vykreslení siločar.
const MeasurementFlux=(()=>{
 const rad=Math.PI/180;
 function trace(values,N,R,levels,compact,direction=1){
  const loops=[];
  MagneticContours(values,N,R,'',[],levels.flatMap(k=>[-k,k]),{onContour(points,closed){
   if(!closed||points.length<20)return;
   let tip=points[0],distance=Infinity;
   for(const p of points){
    const r=Math.hypot(p.x,p.y);
    if(r<distance){tip=p;distance=r}
   }
   const i=Math.round((tip.x+R)*(N-1)/(2*R)),j=Math.round((tip.y+R)*(N-1)/(2*R)),k=j*N+i;
   const bx=values[k+N]-values[k-N],by=values[k-1]-values[k+1],length=Math.hypot(bx,by);
   const level=Math.abs(values[k]);
   const mark=length>0&&(level>.006&&level<.024||level>.23&&level<.4||compact&&level>.055&&level<.18);
   loops.push({points,arrow:mark?{x:tip.x,y:tip.y,dx:direction*bx/length,dy:direction*by/length}:null});
  }});
  return loops;
 }
 function svg(loops){
  let lines='',heads='';
  const pt=(x,y)=>x.toFixed(2)+' '+(-y).toFixed(2);
  for(const {points,arrow} of loops){
   const first=points[0],last=points.at(-1);
   let path='M'+pt((last.x+first.x)/2,(last.y+first.y)/2);
   for(let j=0;j<points.length;j++){
    const a=points[j],b=points[(j+1)%points.length];
    path+='Q'+pt(a.x,a.y)+' '+pt((a.x+b.x)/2,(a.y+b.y)/2);
   }
   lines+='<path d="'+path+'Z"/>';
   if(!arrow)continue;
   const {x,y,dx,dy}=arrow;
   heads+='<path d="M'+pt(x+6*dx,y+6*dy)+'L'+pt(x-5*dx+4*dy,y-5*dy-4*dx)+'L'+pt(x-5*dx-4*dy,y-5*dy+4*dx)+'Z"/>';
  }
  return '<g stroke="#006457" stroke-width="1.85" fill="none" stroke-linejoin="round">'+lines+'</g><g fill="#00574e">'+heads+'</g>';
 }
 function section(rotor,slots,quadrature,slotArt){
  const theta=Array.from({length:slots},(_,j)=>(j+.5)*2*Math.PI/slots);
  let stator=SlottedWindingArt({Q:theta.length,theta},null,null,null,{statorOnly:true});
  const conductors=slotArt||'<rect x="162" y="-7" width="18" height="14" rx="3" fill="#d89c65" stroke="#91572d"/>';
  for(const a of theta)stator+='<g transform="rotate('+(-a/rad)+')">'+conductors+'</g>';
  return '<g opacity=".60">'+stator+'</g><g data-rotor><g opacity=".58">'+rotor+'</g><g data-flux></g></g>'+
   '<circle r="26" fill="#eff5f5" stroke="#90a5ac" stroke-width="1.5"/>'+
   '<path data-torque fill="#c04421" stroke="#fff9f0" stroke-width="1.5"/>'+
   '<g data-axes>'+['d','q'].map((name,i)=>'<g transform="rotate('+(-quadrature*i)+')"><path d="M214 0H221" stroke="'+(i?'#805391':'#274f93')+'" stroke-width="2.6"/>'+
    '<g transform="translate(232 0)"><circle r="14" fill="white" stroke="'+(i?'#805391':'#274f93')+'" stroke-width="1.8"/>'+
    '<text text-anchor="middle" x="-0.5" y="'+(i?2.6:7.3)+'" style="font:italic 21px KaTeX_Math,serif;fill:'+(i?'#805391':'#274f93')+'">'+name+'</text></g></g>').join('')+'</g>';
 }
 function torqueArrow(torque,drive){
   const length=Math.min(1,Math.abs(drive));
   const a=length*2.7;
   const x=r=>(r*Math.cos(a)).toFixed(3),y=r=>(-r*Math.sin(a)).toFixed(3);
   torque.setAttribute('transform','scale(.4 .4) scale(1 '+(drive<0?-1:1)+')');
   torque.setAttribute('d',length<.001?'':'M49 0A49 49 0 0 0 '+x(49)+' '+y(49)+'L'+x(55)+' '+y(55)+
    'L'+(+x(44)-17*Math.sin(a))+' '+(+y(44)-17*Math.cos(a))+'L'+x(33)+' '+y(33)+'L'+x(39)+' '+y(39)+'A39 39 0 0 1 39 0Z');
 }
 function ribbons(T,flux,scale){
 function ribbon(color,order){
  const m=new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,side:T.DoubleSide,
   depthTest:false,depthWrite:false,forceSinglePass:true});
  const mesh=new T.Mesh(new T.BufferGeometry(),m);
  mesh.renderOrder=order;mesh.frustumCulled=false;flux.add(mesh);
  return mesh;
 }
 const edge=ribbon(0xeaffeb,10),ink=ribbon(0x007464,11);
 function update(loops,fine){
  function draw(mesh,width){
   const positions=[],indices=[];
   function point(u,v){positions.push(0,v*scale,-u*scale)}
   for(const {points:path,arrow} of loops){
    const base=positions.length/3,n=path.length;
    for(let j=0;j<n;j++){
     const a=path[(j+n-1)%n],b=path[(j+1)%n],p=path[j];
     const dx=b.x-a.x,dy=b.y-a.y,k=width/(Math.hypot(dx,dy)||1);
     point(p.x-dy*k,p.y+dx*k);point(p.x+dy*k,p.y-dx*k);
     const start=base+2*j,end=base+2*((j+1)%n);
     indices.push(start,start+1,end,end,start+1,end+1);
    }
    if(!arrow)continue;
    const {dx,dy}=arrow,tip=arrow;
    const head=positions.length/3,l=5+width,w=3+width;
    point(tip.x+dx*l,tip.y+dy*l);
    point(tip.x-dx*l-dy*w,tip.y-dy*l+dx*w);
    point(tip.x-dx*l+dy*w,tip.y-dy*l-dx*w);
    indices.push(head,head+1,head+2);
   }
   const g=mesh.geometry;
   if(!g.attributes.position||g.attributes.position.count<positions.length/3||g.index.count<indices.length){
    g.dispose();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(2*positions.length),3).setUsage(T.DynamicDrawUsage));
    g.setIndex(new T.BufferAttribute(new Uint16Array(2*indices.length),1).setUsage(T.DynamicDrawUsage));
   }
   g.attributes.position.array.set(positions);g.attributes.position.needsUpdate=true;
   g.index.array.set(indices);g.index.needsUpdate=true;
   g.setDrawRange(0,indices.length);
  }
  draw(edge,fine?1.95:3.75);draw(ink,fine?1.08:2.2);
 }
 return {update,opacity(value){edge.material.opacity=ink.material.opacity=value}};
 }
 return {trace,svg,section,torqueArrow,ribbons};
})();
