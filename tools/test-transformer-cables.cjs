'use strict';
// Reconstruct the actual Three.js paths without a browser. Compare every pair
// of tube centreline segments at the mesh rings, including winding bridges.
const assert=require('node:assert/strict');
const fs=require('fs'),p=require('path').resolve(__dirname,'../versions/vyvoj/m_files/Web/transformator')+'/',src=fs.readFileSync(p+'mereni-3d.js','utf8');
const T=new Function(fs.readFileSync(p+'../../fusion/particles/vendor/three.js','utf8')+';return THREE')();
global.window=global;require(p+'mereni-cad.js');
const D=TrafoLabCAD,renderer={shadowMap:{}},canvas={dataset:{}},scene=new T.Scene();
function extract(a,b){return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))}
const api=new Function('T','D','scene','renderer','canvas',extract('const rig=new','for(const part of D.parts)')+extract('function clear(group)','function textTag(')+'function textTag(){}\n'+extract('function tube(group','let az=.16')+';return {configureBench,connect,cords,rig,cableDistance}') (T,D,scene,renderer,canvas);
const {configureBench,connect,cords,rig,cableDistance}=api;
let smallest=Infinity,cases=0;
function assess(test,group,edges,verbose=false){
 const state={test,group,delta:[group.startsWith('D'),group.includes('d')],wires:edges,colors:[0x005500]};
 configureBench(state);
 const t=performance.now();connect(state);
 const dt=performance.now()-t;
 const meshes=cords.map(a=>a[0]).concat(rig.children.filter(o=>o.geometry.type==='TubeGeometry'));
 let worst=99,pair='',dupes=0;
 const paths=meshes.map(m=>{
  const {path,tubularSegments}=m.geometry.parameters;
  return Array.from({length:tubularSegments+1},(_,i)=>path.getPointAt(i/tubularSegments));
 });
 const v=new T.Vector3();
 for(let i=0;i<cords.length;i++)for(let j=i+1;j<paths.length;j++){
  const a=paths[i],b=paths[j],sum=.0048+meshes[j].geometry.parameters.radius;
  for(let l=1;l<a.length;l++)for(let r=1;r<b.length;r++){
   if(a[l].distanceToSquared(b[r])>.0016)continue;
   const gap=cableDistance(a[l-1],a[l],b[r-1],b[r],v)-sum;
   if(gap<0)dupes++;
   if(gap<worst){worst=gap;pair=meshes[i].name+' vs '+meshes[j].name+' '+l+'/'+a.length+' '+r+'/'+b.length}
  }
 }
 if(verbose||dupes)console.log(test,group,'ms',dt.toFixed(1),'min mm',(worst*1000).toFixed(2),pair,'clashes',dupes);
 smallest=Math.min(smallest,worst);cases++;
 assert.equal(dupes,0,pair);assert.ok(+canvas.dataset.clearanceMm>=0);
 return dupes;
}
const wiring=(test,high=false)=>{
 const f=high?'VN':'NN',o=f==='VN'?'NN':'VN';
 const nets=test==='dc'?[['B+','R1'],['R2','A+'],['A−',f+'U','V1'],['B−',f+'V','V2']]:test==='ratio'?[['L1',f+'U','H1'],['L2',f+'V','H2'],['L3',f+'W']]:
 [['L1','AU1'],['L2','AV1'],['L3','AW1'],['AU2','W1I'],['AW2','W2I'],['W1O',f+'U','W1U','H1'],['AV2',f+'V','W1N','W2N','H2'],['W2O',f+'W','W2U']];
 if(test==='short')nets.push([o+'U',o+'V',o+'W']);else if(test==='ratio')nets.push(['V1',o+'U'],['V2',o+'V']);
 return nets.flatMap(g=>g.slice(1).map((v,i)=>{
  // Voltage leads land on the two transformer posts, independently of wattmeter wiring.
  if(/^H[12]$/.test(v))return [g[1],v];
  return [i>1?g[i]:g[0],v];
 }));
}
for(const g of ['Dyn11','YNd1','YNd11','Yy0'])for(const test of ['dc','ratio','open','short']){assess(test,g,wiring(test));assess(test,g,wiring(test,true))}
let seed=123456;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}

for(let i=0;i<120;i++){let test=i%2?'short':'open';let edges=wiring(test,i%4<2).map(e=>rnd()<.5?e.reverse():e);for(let n=edges.length-1;n>0;n--){let j=Math.floor(rnd()*(n+1));[edges[n],edges[j]]=[edges[j],edges[n]]}assess(test,'Dyn11',edges)}
for(let i=0;i<100;i++){const test=i%2?'short':'open';const wires=wiring(test);const list=wires.flat();for(let n=list.length-1;n>0;n--){let j=Math.floor(rnd()*(n+1));[list[n],list[j]]=[list[j],list[n]]}let e=wires.map((_,j)=>[list[2*j],list[2*j+1]]).filter(([a,b])=>a!==b);if(i%3===0)e[i%e.length][0]='~'+Math.round(620*rnd())+':'+Math.round(400*rnd());assess(test,'Dyn11',e)}
console.log('PASS',cases,'cable layouts, minimum insulation clearance', (smallest*1000).toFixed(3),'mm');
