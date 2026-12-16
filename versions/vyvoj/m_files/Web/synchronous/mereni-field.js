'use strict';
// SM13. Společný profil pro pohled na stroj z čela i pro tělesa na hřídeli.
const SixPoleSection=(()=>{
 const {N,R,geometry:g,fields}=window.GeneratorFields,rad=Math.PI/180;
 const edge=Math.asin(g.shoe/g.radius),root=Math.sqrt(g.hub*g.hub-g.stem*g.stem);
 const shoe=Array.from({length:25},(_,j)=>{
  const a=edge*(j/12-1);
  return [g.radius*Math.cos(a),g.radius*Math.sin(a)];
 });
 const profile=[[root,-g.stem],[g.shoulder,-g.stem],[g.shoulder,-g.shoe],...shoe,[g.shoulder,g.shoe],[g.shoulder,g.stem],[root,g.stem]];
 // Příčný řez a soustrojí používají stejné pole v souřadnicích rotoru.
 function fieldAt(angle,values){
  const t=-3*angle,c=Math.cos(t),v=Math.sin(t);
  let max=0;
  for(let j=0;j<values.length;j++){
   values[j]=c*fields[0][j]+v*fields[1][j];
   max=Math.max(max,Math.abs(values[j]));
  }
  for(let j=0;j<values.length;j++)values[j]/=max;
 }
 // Slabé pole uvnitř rotoru zachytí dvě nízké hladiny potenciálu.
 // Rozestupy hladin nejsou rovnoměrné. Směr šipek udává lokální gradient.
 function trace(angle,values,compact=false,direction=1){
  fieldAt(angle,values);
  const levels=compact?[.004,.11,.48]:[.0026,.014,.085,.31,.64];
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
 function fluxArt(angle,values,direction){
  const loops=trace(angle,values,false,direction);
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
 function art(){
  const theta=Array.from({length:36},(_,j)=>(j+.5)*Math.PI/18);
  let stator=SlottedWindingArt({Q:theta.length,theta},null,null,null,{statorOnly:true});
  for(const a of theta)stator+='<rect transform="rotate('+(-a/rad)+')" x="162" y="-7" width="18" height="14" rx="3" fill="#d89c65" stroke="#91572d"/>';
  let rotor='<circle r="'+g.hub+'" fill="#f3eddf" stroke="#8f6429" stroke-width="2"/>';
  for(let i=0;i<6;i++){
   rotor+='<g data-pole="'+i+'" transform="rotate('+(i*60)+')">'+
    '<path d="M'+profile.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')+'" fill="#f3eddf" stroke="#94652a" stroke-width="2"/>';
   const {inner,outer,side,width}=g.coil;
   for(const y of [-side-width,side]){
    rotor+='<rect x="'+(inner-1.6)+'" y="'+(y-1.5)+'" width="'+(outer-inner+3.2)+'" height="'+(width+3)+'" rx="2" fill="#623823" stroke="#452f24"/>';
    const pitch=(outer-inner)/9;
    for(let j=0;j<9;j++)for(let row=0;row<2;row++)
     rotor+='<rect x="'+(inner+j*pitch)+'" y="'+(y+row*width/2)+'" width="'+(pitch-.45)+'" height="'+(width/2-.6)+'" rx=".8" fill="#e69a54" stroke="#ffc18a" stroke-width=".28"/>';
   }
   rotor+='</g>';
  }
  return '<g opacity=".60">'+stator+'</g><g data-rotor><g opacity=".58">'+rotor+'</g><g data-flux></g></g>'+
   '<circle r="26" fill="#eff5f5" stroke="#90a5ac" stroke-width="1.5"/>'+
   '<path data-torque fill="#c04421" stroke="#fff9f0" stroke-width="1.5"/>'+
   '<g data-axes>'+['d','q'].map((name,i)=>'<g transform="rotate('+(-30*i)+')"><path d="M214 0H221" stroke="'+(i?'#805391':'#274f93')+'" stroke-width="2.6"/>'+
    '<g transform="translate(232 0)"><circle r="14" fill="white" stroke="'+(i?'#805391':'#274f93')+'" stroke-width="1.8"/>'+
    '<text text-anchor="middle" x="-0.5" y="'+(i?2.6:7.3)+'" style="font:italic 21px KaTeX_Math,serif;fill:'+(i?'#805391':'#274f93')+'">'+name+'</text></g></g>').join('')+'</g>';
 }
 function mount(svg){
  svg.innerHTML=art();
  const part=k=>svg.querySelector('[data-'+k+']');
  const rotor=part('rotor'),flux=part('flux'),torque=part('torque'),axes=part('axes');
  const values=new Float32Array(N*N);
  let lastAngle,lastFlux;
  function paint(s,wave=1){
   const angle=s.angle,drive=GeneratorBench.rotorDrive(s);
   if(lastAngle!==angle){
    lastAngle=angle;
    for(const node of [rotor,axes])node.setAttribute('transform','rotate('+(-angle)+')');
    axes.querySelectorAll('text').forEach((el,i)=>el.setAttribute('transform','rotate('+(angle+30*i)+')'));
   }
   // Stejný směr jako moment v pohybové rovnici. V obou osách je moment nulový.
   const length=Math.min(1,Math.abs(drive));
   const a=length*2.7;
   const x=r=>(r*Math.cos(a)).toFixed(3),y=r=>(-r*Math.sin(a)).toFixed(3);
   torque.setAttribute('transform','scale(.4 .4) scale(1 '+(drive<0?-1:1)+')');
   torque.setAttribute('d',length<.001?'':'M49 0A49 49 0 0 0 '+x(49)+' '+y(49)+'L'+x(55)+' '+y(55)+
    'L'+(+x(44)-17*Math.sin(a))+' '+(+y(44)-17*Math.cos(a))+'L'+x(33)+' '+y(33)+'L'+x(39)+' '+y(39)+'A39 39 0 0 1 39 0Z');
   flux.style.opacity=Math.abs(wave).toFixed(3);
   const direction=wave<0?-1:1;
   const key=s.running?Math.round(angle*10)+'/'+direction:null;
   if(key===lastFlux)return;
   lastFlux=key;
   if(!s.running){flux.replaceChildren();return}
   flux.innerHTML=fluxArt(angle*rad,values,direction);
  }
  return paint;
 }
 return {profile,mount,trace};
})();
