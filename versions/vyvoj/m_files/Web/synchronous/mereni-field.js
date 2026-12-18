'use strict';
// SM13. Společný profil pro pohled na stroj z čela i pro tělesa na hřídeli.
const SixPoleSection=(()=>{
 const {N,R,geometry:g,fields}=window.GeneratorFields,rad=Math.PI/180;
// @gallery poleProfile
 const edge=Math.asin(g.shoe/g.radius),root=Math.sqrt(g.hub*g.hub-g.stem*g.stem);
 const shoe=Array.from({length:25},(_,j)=>{
  const a=edge*(j/12-1);
  return [g.radius*Math.cos(a),g.radius*Math.sin(a)];
 });
 const profile=[[root,-g.stem],[g.shoulder,-g.stem],[g.shoulder,-g.shoe],...shoe,[g.shoulder,g.shoe],[g.shoulder,g.stem],[root,g.stem]];
// @endgallery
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
  return MeasurementFlux.trace(values,N,R,levels,compact,direction);
 }
 function fluxArt(angle,values,direction){
  const loops=trace(angle,values,false,direction);
  return MeasurementFlux.svg(loops);
 }
 function art(){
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
  return MeasurementFlux.section(rotor,36,30);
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
   MeasurementFlux.torqueArrow(torque,drive);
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
