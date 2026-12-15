/* The same 52-strip cross-section as the torque module. 3D shapes from that profile, not a CAD copy. */
window.MachineGeometry=T=>{
 const p={"source":"Výukový model rozběhu, ini.m","motor":"Siemens 1LA7163-4AA10","heightMm":26.22,"lengthMm":136.5,"conductivity":34450000,"widthsMm":[1.2,1.2,1.2,1.2,5.24,5.63,5.58,5.5,5.41,5.32,5.23,5.15,5.06,4.64,1.1,1.1,1.1,1.1,3.29,4.21,4.36,4.27,4.18,4.1,4.01,3.92,3.83,3.75,3.66,3.57,3.48,3.4,3.31,3.22,3.13,3.05,2.96,2.87,2.78,2.7,2.61,2.52,2.43,2.35,2.26,2.17,2.08,2,1.91,1.82,1.73,1.52]}, h=p.heightMm/1000,d=p.lengthMm/1000, N=p.widthsMm.length,s=h/N;
 const polygon=(points,material)=>{const a=new T.Shape();points.forEach(([y,z],i)=>(i?a.lineTo:a.moveTo).call(a,y,z));a.closePath();const g=new T.ExtrudeGeometry(a,{depth:d,steps:1,bevelEnabled:false});g.applyMatrix4(new T.Matrix4().set(0,0,1,-d/2,1,0,0,h/2,0,1,0,0,0,0,0,1));return new T.Mesh(g,new T.MeshStandardMaterial(material));};
 const right=[],left=[];
 for(let i=0;i<N;i++){const w=p.widthsMm[i]/2000;right.push([-i*s,w],[-(i+1)*s,w]);left.push([-i*s,-w],[-(i+1)*s,-w]);}
 const bar=polygon([...right,...left.slice().reverse()],{color:'#bac7cc',roughness:.29,metalness:.70});
 const steel=new T.Group();
 steel.add(polygon([...right,[-h-.003,right.at(-1)[1]],[-h-.003,.013],[0,.013]],{color:'#516976',roughness:.44,metalness:.55}));
 steel.add(polygon([...left,[-h-.003,left.at(-1)[1]],[-h-.003,-.013],[0,-.013]],{color:'#516976',roughness:.44,metalness:.55}));
 return {title:{cs:'Hluboká rotorová tyč Siemens 1LA7163',en:'Siemens 1LA7163 deep rotor bar'},intro:{cs:'Stejný 52vrstvý průřez jako v pokusu o rozběhu: výška 26,22 mm, největší šířka 5,63 mm. Nahoře je strana blíže vzduchové mezeře.',en:'Same 52-strip cross-section as the startup lesson: depth 26.22 mm, maximum width 5.63 mm. The top faces the air gap.'},disableSpin:true,axis:[1,0,0],center:[0,0,0],parts:[
  {id:'deep-bar',object:bar,group:'rotor',explode:[.041,0,0],name:{cs:'Hluboká rotorová tyč',en:'Deep rotor bar'},description:{cs:'Radiální výška je mnohem větší než šířka. Při rozběhu se proud soustředí více do horní části, blíž vzduchové mezeře. Profil proudu je v pokusu Momentová charakteristika AM.',en:'The radial depth is much larger than the width. During startup, current crowds towards the top, closest to the air gap. See the induction motor torque lesson for the current profile.'}},
  {id:'slot-wall',object:steel,group:'housing',explode:[0,0,0],name:{cs:'Okolí drážky',en:'Slot surroundings'},description:{cs:'Ocel u tyče ukazuje pouze místní okolí drážky. Její obrys není výrobní řez rotorem Siemens.',en:'Steel next to the bar only indicates the local slot surroundings. It is not a Siemens rotor manufacturing cross-section.'}}
 ]};
};
