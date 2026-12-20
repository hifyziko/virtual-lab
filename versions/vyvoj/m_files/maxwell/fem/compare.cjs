'use strict';
// node compare.cjs <private output folder of verify.py>
const fs=require('node:fs'),path=require('node:path'),M=require('../field.js');
const dir=process.argv[2];
function load(prefix){
 const folder=prefix==='CircularCapacitor'&&process.argv[3]||dir;
 const file=fs.readdirSync(folder).find(s=>s.startsWith(prefix)&&s.endsWith('.fld'));
 const rows=fs.readFileSync(path.join(folder,file),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.trim().split(/\s+/).map(Number));
 if(rows.some(a=>a.length!==6||!a.every(Number.isFinite)))throw Error('Invalid vector export');
 return rows;
}
const B=load('AxialMagnet'),E=load('CircularCapacitor');
if(B.length!==2406||E.length!==1203||E[0][5]<1)throw Error('Unexpected mesh or excitation');
function report(label,model,fem){
 if(!fem)throw Error('Zero reference field: verify excitations');
 const percent=100*(model/fem-1);
 console.log(label,model.toPrecision(6),fem.toPrecision(6),percent.toFixed(3)+' %');
}
for(let j=0;j<6;j++){
 const y=[0,4,5,6.9,8.5,10][j],row=B.slice(j*401,(j+1)*401);
 report('Bz [mT] at '+y+' cm',M.field(0,y)[1]*1000,row[0][5]*1000);
 if(j)for(const r of [2.4,4,5]){
  let flux=0;
  for(let n=1;n<=Math.round(50*r);n++){
   const a=row[n-1],b=row[n];
   flux+=Math.PI*(b[0]-a[0])*(a[0]*a[5]+b[0]*b[5])*1e6;
  }
  report('Phi [uWb] at r='+r+' cm',M.disk(r,y),flux);
  if(r===4)report('Br [mT] at r=4 cm',1000*M.field(r,y)[0],1000*row[200][3]);
 }
}
for(const i of [0,50,100,150,172,200,250,300])report('Ez [V/m] at '+(i*.2).toFixed(1)+' mm',M.electric(i===0?.001:i*.02,0)[1],E[i][5]);

