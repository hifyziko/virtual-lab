'use strict';
// DC22. SPM, čtyři póly jako pracovní předpoklad pro řez generátoru.
const PmsmSection=(()=>{
 const {N,R,geometry:g,fields}=window.PmsmBenchFields,rad=Math.PI/180;
 const poles=2*g.pairs,quadrature=90/g.pairs;
 const colors=['#cf5d4c','#527fb8'];
 const magnets=Array.from({length:poles},(_,i)=>({a:i*360/poles,color:colors[i%2],name:i%2?'S':'N'}));
 // Zdroj PM zůstává i v klidu. Velikost reakce je názorná, v relativních jednotkách.
 function trace(reaction,compact){
  const values=new Float32Array(N*N);
  let max=0;
  for(let i=0;i<values.length;i++){
   values[i]=fields[0][i]+reaction*fields[1][i];
   max=Math.max(max,Math.abs(values[i]));
  }
  for(let i=0;i<values.length;i++)values[i]/=max;
  return MeasurementFlux.trace(values,N,R,compact?[.11,.42,.76]:[.06,.16,.31,.52,.73,.9],compact);
 }
 function art(){
  const c=Math.cos(rad*g.halfArc),s=Math.sin(rad*g.halfArc);
  const x=g.outer*c,y=g.outer*s,u=g.inner*c,v=g.inner*s;
  const path='M'+x+' '+(-y)+'A'+g.outer+' '+g.outer+' 0 0 1 '+x+' '+y+'L'+u+' '+v+'A'+g.inner+' '+g.inner+' 0 0 0 '+u+' '+(-v)+'Z';
  let rotor='<circle r="'+g.inner+'" fill="#d2dfdf" stroke="#718a91" stroke-width="2"/>';
  for(const {a,color} of magnets)rotor+='<path data-pole transform="rotate('+(-a)+')" d="'+path+'" stroke="#57636b" stroke-width="1" fill="'+color+'"/>';
  let copper='';
  for(const x of [164,168,174,178])for(const y of [-6.4,-3.2,0,3.2,6.4])
   copper+='<circle cx="'+x+'" cy="'+y+'" r="1.45" fill="#e69a54" stroke="#894924" stroke-width=".5"/>';
  return MeasurementFlux.section(rotor,g.slots,quadrature,copper);
 }
 function mount(svg){
  svg.innerHTML=art();
  const part=k=>svg.querySelector('[data-'+k+']');
  const rotor=part('rotor'),flux=part('flux'),axes=part('axes'),torque=part('torque');
  const labels=magnets.map(({a,name,color})=>{
   const label=document.createElementNS(svg.namespaceURI,'text');
   label.textContent=name;label.setAttribute('dy','5');label.setAttribute('text-anchor','middle');
   label.setAttribute('style','font:bold 17px sans-serif;fill:'+color+';stroke:white;stroke-width:4;paint-order:stroke');
   rotor.append(label);return {label,a};
  });
  let previous;
  return (angle,drive,level)=>{
   const degrees=angle/rad%360;
   for(const node of [rotor,axes])node.setAttribute('transform','rotate('+(-degrees)+')');
   axes.querySelectorAll('text').forEach((el,i)=>el.setAttribute('transform','rotate('+(degrees+quadrature*i)+')'));
   for(const {label,a} of labels)label.setAttribute('transform','rotate('+(-a)+') translate(107 0) rotate('+(degrees+a)+')');
   MeasurementFlux.torqueArrow(torque,drive);
   if(previous===level)return;
   previous=level;flux.innerHTML=MeasurementFlux.svg(trace(level,false));
  };
 }
 return {geometry:g,magnets,trace,mount};
})();
