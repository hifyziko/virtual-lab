'use strict';
// node tools/test-tnc-scope.cjs [--csv] [--fit]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../versions/vyvoj/m_files/Web/transformator');
const source=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const {tr,t,id}=new Function(source('mereni-data')+source('naprazdno-scope')+';return {tr:transformerTrace,t:transformerTests.cases.find(t=>t.id==="tnc"),id:identifyTnc}')();
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length,rms=x=>Math.sqrt(mean(x.map(v=>v*v)));
const {R,L}=id(t),X=4*Math.PI*t.hz*L;
const data=[['Zkouška','U sdružené [V]','I U [A]','I V [A]','I W [A]','I průměr [A]','P [W]','I U model [A]','I V model [A]','I W model [A]','I průměr model [A]','P model [W]','Odchylka I [%]','Odchylka P [%]','Rk [ohm]','Xk [ohm]']];
for(const point of t.open){
 const r=tr('Y','y',point.u/380,0,null,6,240,1);
 const a=[0,1,2].map(k=>rms(r.map(x=>x.i[k]/1000)));
 const power=mean(r.map(x=>x.i.reduce((s,v,k)=>s+v*x.p[k]/1000,0)));
 data.push(['Naprázdno',point.u,...point.amps,point.i,point.p,...a,mean(a),power,100*(mean(a)/point.i-1),100*(power/point.p-1),'','']);
}
for(const {u,i,p,amps} of t.short){
 const r=p/(3*i*i),z=u/(Math.sqrt(3)*i),im=u/(Math.sqrt(3)*Math.hypot(2*R,X)),pm=6*R*im*im;
 data.push(['Nakrátko',u,...amps,i,p,im,im,im,im,pm,100*(im/i-1),100*(pm/p-1),r,Math.sqrt(z*z-r*r)]);
}
assert.equal(data.length,26);
for(const rows of [data.slice(1,15),data.slice(15)]){
 const mape=j=>mean(rows.map(r=>Math.abs(r[j])));
 console.log(rows[0][0], 'MAPE I, P [%]',mape(12),mape(13),'max [%]',...[12,13].map(j=>Math.max(...rows.map(r=>Math.abs(r[j])))));
 if(rows.length===14)assert(mape(12)<5&&mape(13)<6);
}
console.log({Rk:2*R,Lk:2*L,X});
if(process.argv.includes('--csv'))fs.writeFileSync('TNC-10-rozbor.csv','\ufeff'+data.map(row=>row.map(x=>typeof x==='number'?String(+x.toFixed(7)).replace('.',','):x).join(';')).join('\r\n'));
let cases=0,maxErr=0;
for(const p of ['Y','YN','D'])for(const s of ['y','d','open']){
 for(const angle of [0,30,90,180,270])for(const initial of [null,0,.6,-.6])for(const core of [0,6]){
  const r=tr(p,s,1.24,angle,initial,core,240,3);
  for(const [k,x] of r.entries()){
   assert(Math.abs(3*mean(x.line)-x.n)<1e-6);
   if(p!=='YN')assert.equal(x.n,0);
   if(s==='d')assert(Math.abs(mean(x.u))<1e-8);
   else assert.equal(x.j,0);
   if(initial===null&&k>=240)assert(Math.abs(x.i[0]-r[k-240].i[0])<.001);
  }
  if(initial!==null&&core===6){
   const peak=y=>Math.max(...y.map(x=>Math.abs(x.i[0])));
   maxErr=Math.max(maxErr,Math.abs(peak(r)/peak(tr(p,s,1.24,angle,initial,core,480,3))-1));
  }
  cases++;
 }
}
console.log(cases,'cases, peak difference 240 vs 480 samples per cycle [%]',100*maxErr);
assert(maxErr<.01);

assert(Math.abs(2*R-.682965)<1e-6&&Math.abs(X-.338192)<1e-6);
if(process.argv.includes('--fit')){
// Reproduce the original coarse identification run, with balanced initial
// flux and two discarded periods. Final checks above use periodic shooting.
const trace=new Function(source('mereni-data')+source('naprazdno-scope').replace(':[initial,-initial,0],prev', ':[0,1,2].map(k=>-level*Math.cos(angle*Math.PI/180-k*2*Math.PI/3)),prev')+';return transformerTrace')();
function errors(c,show=false){
 let err=[];
 for(const point of t.open){
 const s=trace('Y','y',point.u/380,90,0,6,96,3,c,t).slice(-96);
 const rms=[0,1,2].map(k=>Math.sqrt(s.reduce((a,r)=>a+r.i[k]**2,0)/96)/1000);
 // Start near periodic steady state, not the switched state.
 const p=s.reduce((a,r)=>a+r.p.reduce((b,v,k)=>b+v*r.i[k]/1000,0),0)/96;
 if(show)console.log(point.u,...rms.map(x=>+x.toFixed(3)),point.i,+(p.toFixed(2)),point.p)
 err.push(...rms.map((x,k)=>(x-point.amps[k])/(point.i+.04)))
 }
 return err;
}
const sq=a=>a.reduce((s,x)=>s+x*x,0),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
let c=[.25,.25,.13,12,12,6,.79,2],lambda=.01;
for(let it=0;it<24;it++){
 const err=errors(c), J=c.map((x,i)=>errors(c.map((v,k)=>v+(k===i?.00001:0))).map((y,k)=>(y-err[k])/.00001));
 const A=J.map((r,j)=>[...J.map((b,k)=>dot(r,b)*(j===k?1+lambda:1)), -dot(r,err)]);
 for(let j=0;j<c.length;j++){
 const u=A[j][j];A[j]=A[j].map(v=>v/u);
 A.forEach((r,k)=>{if(j!==k)A[k]=r.map((v,i)=>v-A[j][i]*r[j])})}
 const n=c.map((x,i)=>x+A[i].at(-1));
 if(n.every(v=>v>0)&&n[7]>1.1&&sq(errors(n))<sq(err)){c=n;lambda*=.4}else lambda*=5
}
console.log(c);errors(c,true);

}
if(process.argv.includes('--csv')){
 const rows=[['Simulace TNC-10, 100 %, počáteční tok 0, tři sloupky','Sepnutí [°]','Perioda','Od [ms]','Špička 1U [A]','Špička L1 [A]','I3 1U [A]','I3 L1 [A]','I3 N [A]','I3 2U [A]','I3 netočivá primární vinutí [A]','Ui3 2U [V]','Ui3 netočivá sekundár [V]','U3 mezera [V]']];
 for(const p of ['Y','YN','D'])for(const s of ['y','d','open'])for(let a=0;a<360;a+=5){
  const samples=tr(p,s,1,a,0,6);
  for(let n=0;n<16;n++){
   const r=samples.slice(n*240,(n+1)*240);
   const peak=f=>Math.max(...r.map(x=>Math.abs(f(x))))/1000;
   function third(f){
    let c=0,b=0;
    for(let k=0;k<240;k++){
     const v=f(r[k]),angle=6*Math.PI*k/240;
     c+=v*Math.cos(angle);b+=v*Math.sin(angle);
    }
    return Math.SQRT2*Math.hypot(c,b)/240;
   }
   const i=x=>x.i[0],line=x=>x.line[0];
   rows.push([p+(s==='open'?' otevřený d':s),a,n+1,n*20,peak(i),peak(line),... [i,line,x=>x.n,x=>x.j,x=>mean(x.i)].map(f=>third(f)/1000),third(x=>x.e[0]),third(x=>mean(x.e)),s==='open'?third(x=>3*mean(x.u)):'']);
  }
 }
 fs.writeFileSync('TNC-10-sepnuti-simulace.csv','\ufeff'+rows.map(row=>row.map(x=>typeof x==='number'?String(+x.toFixed(7)).replace('.',','):x).join(';')).join('\r\n'));
}

// Inverse Jiles-Atherton. Check individual coils, not just the largest peak.
// Twin Builder 2024 R2. Three independent 1.2 m branches, zero initial state.
// Angles refer to L1-N. Maxima of absolute samples on the 12 kHz midpoint grid.
{
 const ja=Function(source('naprazdno-scope')+';return jaTrace')();
 const refs={Yy:[11.24831,2.2148],YNy:[18.95727,.03039],Dy:[16.75746,8.88929],
             Yd:[11.70569,3.9428],YNd:[17.98727,1.85886],Dd:[15.97098,7.12105]};
 for(const [name,peaks] of Object.entries(refs))for(const [index,peak] of peaks.entries()){
  const run=ja(name.slice(0,-1),name.at(-1),1,90*index,0,12,8);
  assert(Math.abs(Math.max(...run.map(r=>Math.abs(r.i[0])))/1000-peak)<peak*.001);
 }
 for(const secondary of ['y','d','open'])for(const [p,n,ll] of [
  ['YN',1,0],['YN',1,2],['Y',2,0],['YN',2,0],['D',2,0],
  ['Y',3,0],['YN',3,0],['D',3,0]
 ])for(const angle of [0,37,90,221]){
  const feed={mask:[true,n>1,n>2],ll,delays:[0,3,7]};
  const run=ja(p,secondary,1.24,angle,.1,12,4,feed);
  for(const [k,r] of run.entries()){
   assert(Math.abs(3*mean(r.line)-r.n)<1e-5);
   assert(r.b.every(x=>Number.isFinite(x)&&Math.abs(x)<.75));
   assert(r.e.every(Number.isFinite));
   for(let j=0;j<3;j++)if((j>=n&&j!==ll-1)||k<feed.delays[j]*12)assert(Math.abs(r.line[j])<1e-5);
   if(secondary==='d')assert(Math.abs(mean(r.u))<1e-7);
   else assert.equal(r.j,0);
  }
 }
 console.log('PASS JA: 12 Ansys peaks, 96 switching sequences, current and voltage constraints.');
}

// Compare the 240-point mixed-radix transform to known peak amplitudes
// and check the cut of each conductor against Kirchhoff's current law.
{
 const scope=source('naprazdno'),board=source('naprazdno-scope');
 const transform=Function(scope.match(/ function transform\(a\)\{[\s\S]*?\n \}/)[0]+';return transform')();
 const bins=transform(Array.from({length:240},(_,k)=>2+5*Math.sin(Math.PI*k/120)+3*Math.cos(Math.PI*k/40)));
 for(let k=0;k<120;k++)assert(Math.abs(Math.hypot(...bins[k])/240-({0:2,1:2.5,3:1.5}[k]||0))<1e-10);
 const read=Function('wires','edge','r',`
  const sensor=id=>['I','U+','U−'].includes(id),phases='UVW';
  ${board.slice(board.indexOf(' function tailNodes'),board.indexOf(' function locateClip'))}
  ${board.slice(board.indexOf(' function current(r)'),board.indexOf(' function voltage(r)'))}
  const probe=edge.join(),branch=tailNodes(edge,wires);
  return branch&&current(r);
 `);
 const ja=Function(board+';return jaTrace')();
 for(const group of ['Y','YN','D']){
  const wires=[['L1','1U1'],['L2','1V1'],['L3','1W1']];
  if(group==='D')wires.push(['1U2','1V1'],['1V2','1W1'],['1W2','1U1']);
  else wires.push(['1U2','1V2'],['1V2','1W2']);
  if(group==='YN')wires.push(['1W2','N']);
  wires.push(['2U2','2V1'],['2V2','2W1'],['2W2','2U1'],['U+','2U1']);
  for(const r of ja(group,'d',1,27,0,12,2).filter((_,k)=>k%13===0)){
   const expected=[...r.line,r.i[0],group==='D'?r.i[1]:r.i[0]+r.i[1]];
   if(group==='D')expected.push(r.i[2]);
   if(group==='YN')expected.push(r.n);
   expected.push(r.j,r.j,r.j);
   for(const [k,v] of expected.entries())assert(Math.abs(read(wires,wires[k],r)-v)<1e-6);
  }
 }
 console.log('PASS clamp: Y/YN/D lines, neutral, jumpers, secondary loop and 240-point FFT.');
}
{
 const transformerRecord=Function(source('naprazdno-scope')+';return transformerRecord')();
 for(const [primary,secondary,mask,ll] of [
  ['YN','y',[true,true,true],0],['Y','d',[true,true,true],0],
  ['D','y',[true,true,false],0],['YN','y',[true,false,false],2]
 ]){
  const config=Object.assign([primary,secondary],{mask,ll}),delays=[0,3,7];
  const refRun=transformerRecord(config,.85,37,.1,delays),direct=[];
  refRun.advance(8);refRun.forEach(row=>direct.push(structuredClone(row)));
  const record=transformerRecord(config,.85,37,.1,delays);
  record.advance(6);
  record.advance(2);
  assert.equal(record.length,direct.length);
  record.forEach((row,k)=>{
   row.flux.forEach((value,m)=>assert(Math.abs(value-direct[k].flux[m])<1e-12));
   assert(Math.abs(row.line.reduce((a,b)=>a+b,0)-row.n)<1e-6);
   if(secondary==='d')assert(Math.abs(mean(row.u))<1e-6);
   for(const key of ['i','line','n','j','p','e','ep','u']){
    const ref=[].concat(direct[k][key]);
    [].concat(row[key]).forEach((value,m)=>assert(Math.abs(value-ref[m])<1e-8,key));
   }
  });
 }
 const record=transformerRecord(['YN','y'],1,0,0,[0,0,0]);
 record.advance(16);
 assert.equal(record.settled(),false);
 record.advance(1000);
 assert.equal(record.settled(),true);
 assert.equal(record.length,48000);
 const last=[];
 record.forEach((row,k)=>{
  const sourceV=(.324*100*Math.PI)*Math.sin(Math.PI/240)/(Math.PI/240)*Math.sin(100*Math.PI*(k+.5)/12000);
  assert(Math.abs(sourceV-row.drive[0])<1e-6);
  assert(Math.abs(row.drive[0]-.002*row.i[0]-row.ep[0])<1e-8);
  if(k>=record.length-240)last.push(row.i[0]);
 });
 assert(Math.abs(Math.max(...last)+Math.min(...last))<.1 && Math.max(...last)>600);
 console.log('PASS TR10: continuous integration, source voltage, winding balance and 4 s tail.');
}
{
 const board=source('naprazdno-scope'),scope=source('naprazdno');
 const voltage=Function('config','tips','type','r',`
  const phases='UVW',$=()=>({value:type});
  ${board.slice(board.indexOf(' function voltage(r)'),board.indexOf(' const instrument=createScope('))}
  return voltage(r);
 `);
 const make=Function(board+';return transformerRecord')();
 for(const config of [['YN','y'],['D','d'],['Y','d']]){
  const rec=make(config,1,0,0,[0,0,0]);
  rec.advance(3);
  rec.forEach(row=>{
   for(const side of ['1','2']){
    const u=side==='1'?row.p:row.u;
    const delta=config[+side-1].toLowerCase()==='d';
    for(let i=0;i<3;i++){
     const a=side+'UVW'[i],j=(i+1)%3,b=side+'UVW'[j];
     assert.equal(voltage(config,[a+'1',a+'2'],'P',row),u[i]);
     assert(Math.abs(voltage(config,[a+'1',b+'1'],'L',row)-(delta?u[i]:u[i]-u[j]))<1e-6);
    }
   }
  });
 }
 const path=Function('data',`
  const start=0,end=data.length-1,right=()=>500,left=0;
  ${scope.slice(scope.indexOf(' function tracePath('),scope.indexOf(' const phosphor='))}
  return tracePath(i=>500*i/end,y=>y,data);
 `);
 const samples=[0,1,3,-4,-4,-1,0,2,1];
 const segments=path(samples).split('C').slice(1);
 assert.equal(segments.length,samples.length-1);
 segments.forEach((s,i)=>{
  const a=samples[i],b=samples[i+1],values=s.split(' ').map(Number);
  assert.equal(values[5],b);
  for(const k of [1,3])assert(values[k]>=Math.min(a,b)&&values[k]<=Math.max(a,b));
 });
 console.log('PASS TR10: phase and line voltages on both sides, interpolated extrema.');
}
{
 const board=source('naprazdno-scope'),make=Function(board+';return transformerRecord')();
 const config=Object.assign(['Y','y'],{mask:[true,true,true]});
 const rec=make(config,1,0,0,[0,0,0]);
 const read=Function('config','trace','tips','r',`
  const phases='UVW',$=()=>({value:''});
  ${board.slice(board.indexOf(' function voltage(r)'),board.indexOf(' const instrument=createScope('))}
  return voltage(r);
 `);
 rec.advance(3);
 assert(!rec.settled());
 rec.advance(1000);
 assert(rec.settled());
 const waves=[[],[],[]];
 rec.forEach((r,k)=>{
  const u=(a,b)=>read(config,rec,[a,b],r);
  assert(Math.abs(u('1U1','1U2')+u('1U2','N')-u('L1','N'))<1e-7);
  assert(Math.abs(u('L1','L2')-u('1U1','1V1'))<1e-7);
  assert(Number.isNaN(u('1U2','2U2')) && Number.isNaN(u('','N')));
  assert(Math.abs(r.line.reduce((s,v)=>s+v,0))<1e-7);
  r.line.forEach((v,j)=>waves[j].push(v));
 },rec.length-240);
 // Full 2D periodic FEM, steady_validation.csv, RMS in mA.
 waves.forEach((wave,j)=>{
  const third=Math.SQRT2*Math.hypot(...[Math.sin,Math.cos].map(fn=>mean(wave.map((v,k)=>v*fn(Math.PI*k/40)))));
  assert(Math.abs(third-[7.866,14.410,6.881][j])<.08);
 });
 console.log('PASS Yy: KCL, floating star potential, isolated leads and third harmonics vs full FEM.');
}

{
 const make=Function(source('naprazdno-scope')+';return transformerRecord')();
 const spectrum=Function(source('naprazdno').split('function createTransformerScope')[0]+';return commonSpectrum')();
 for(const group of ['Yy','YNy','Yd','YNd','Dy','Dd']){
  const rec=make([group.slice(0,-1),group.at(-1)],1,17,0,[0,3.1,7.2]);
  rec.advance(4);
  const a=spectrum(rec,720,true),v=spectrum(rec,720,false);
  for(let j=1;j<=3;j++){
   assert(v[2][j]<1e-8);
   if(!group.includes('N'))assert(a[0][j]<1e-8);
   if(group[1]==='y'||group.at(-1)!=='d')assert(a[2][j]<1e-8);
  }
  if(group.startsWith('Yy'))assert(a[1][1]<1e-8);
  if(group[0]==='D')assert(a[1][1]>.01);
  if(group.endsWith('d'))assert(a[2][1]>.01);
  if(group.includes('N'))assert(a[0][1]>.01);
 }
 console.log('PASS TR10 common components in lines and coils, neutral and delta paths.');
}
{
 const [read,make]=Function(source('naprazdno-scope')+';return [readTransformerBoard,transformerRecord]')();
 const phases=[...'UVW'],primary=phases.map((p,i)=>['L'+(i+1),'1'+p+'1']).concat([['1U2','1V2'],['1V2','1W2']]);
 const delta=phases.map((p,i)=>['2'+p+'2','2'+phases[(i+1)%3]+'1']);
 for(const secondary of [[['2U2','2V2'],['2V2','2W2']],delta,delta.slice(1)]){
  for(let k=0;k<3;k++){
   const j=(k+1)%3,h=(k+2)%3;
   const leads=[k,j,h].map((p,i)=>['2'+phases[p]+'1','R'+phases[i]]);
   for(const count of [1,2,3]){
    const config=read([...primary,...secondary,...leads.slice(0,count)],true,1000);
    assert.deepEqual(config.loadMap,[k,count>1?j:-1,count>2?h:-1]);
    const rec=make(config,1,17,0,[0,0,0]);
    rec.advance(1);
    let peak=0;
    rec.forEach(({load,u})=>{
     peak=Math.max(peak,Math.abs(load[k]));
     assert(Math.abs(load[k]+load[j]+load[h])<1e-6);
     if(count<3)assert(Math.abs(load[h])<1e-6);
     if(count===1)return;
     const v=config[1]==='y'?u[k]-u[j]:config[2]===k?-u[j]-u[h]:u[k];
     assert(Math.abs(v-(load[k]-load[j]))<.001,config[1]+' '+count+' '+k+' '+v+' '+(load[k]-load[j]));
    });
    assert(count===1?peak===0:peak>1);
   }
  }
 }
 console.log('PASS TR10 floating resistor star, 27 lead combinations, KCL and line voltages.');
}
{
 const scope=source('naprazdno');
 const preview=Function('channels','start','end','record',
  scope.slice(scope.indexOf(' const phosphor='),scope.indexOf(' const ink='))+
  scope.slice(scope.indexOf(' function panelTraces()'),scope.indexOf(' function render(){'))+';return panelTraces()');
 const data=new Float64Array(48000);
 data[101]=5;data[102]=-10;
 const inputs=[{data,key:'I',show:true,valid:true,first:0}];
 const [trace]=preview(inputs,0,data.length-1,true);
 const peaks=trace.points.filter(([,v])=>v!==.5);
 assert.deepEqual(peaks.map(([x])=>Math.round(x*47999)),[101,102]);
 assert(peaks[0][1]<.5&&peaks[1][1]>.5);
 assert.deepEqual(preview(inputs,0,47999,false),[]);
 console.log('PASS TR10 miniature scope retains consecutive extrema in a single column.');
}
{
 const make=Function(source('naprazdno-scope')+';return transformerRecord')();
 const r=make(['Y','y'],.5,31,0,[0,0,0]);
 r.advance(4);
 const first=r.source(81,1),start=r.length;
 let before;
 r.forEach(row=>before=row.flux.slice(),start-1);
 r.setLevel(1.24);
 r.advance(3);
 assert.equal(r.source(81,1),first);
 assert.equal(r.levelAt(start),.5);
 assert.equal(r.levelAt(start+480),1.24);
 const sums=[0,0,0];
 r.forEach((row,k)=>{
  if(k===start)assert(row.flux.every((v,i)=>Math.abs(v-before[i])<.00005));
  for(let m=0;m<3;m++)sums[m]+=r.sampleSource(k,m);
  assert(r.levelAt(k+1)>=r.levelAt(k));
 },start,start+480);
 // Integral U dt must change the amplitude of the periodic flux linkage
 // without a spurious DC offset at the original phase angle.
 assert(sums.every((v,m)=>Math.abs(v/12000+.324*(1.24-.5)*Math.cos((31-120*m)*Math.PI/180))<1e-10));
 r.setLevel(.65);r.advance(.5);
 const old=r.levelAt(r.length);
 r.setLevel(.9);assert.equal(r.levelAt(r.length),old);
 console.log('PASS TR10 live ramp, continuous flux, volt-second balance, previous source preserved.');
}
{
 const [loop,record]=Function(source('naprazdno-scope')+';return [transformerLoop,transformerRecord]')();
 const zero=loop(0),plus=loop(1),minus=loop(-1);
 assert.equal(zero.remanence,0);
 assert.notDeepEqual(plus.minor[1],minus.minor[1]);
 for(const path of [plus.minor,minus.minor,zero.major]){
  assert.deepEqual(path[0].at(-1),path[1][0]);
  assert.deepEqual(path[1].at(-1),path[2][0]);
  assert.equal(path[2].at(-1)[0],0);
 }
 assert(Math.abs(plus.remanence+minus.remanence)<1e-10);
 assert(plus.remanence>.09&&plus.remanence<.10);
 for(const setting of [-1,-.5,0,.5,1]){
  const expected=loop(setting),r=record(['Y','y'],1,0,setting,[5,5,5]);
  r.advance(.25);
  r.forEach(row=>assert(Math.abs(1000*row.flux[0]-expected.remanence)<1e-7));
 }
 console.log('PASS TR10 remanence plot matches the pre-contact FEM flux at five settings.');
}
{
 const [material,loop,record]=Function(source('naprazdno-scope')+';return [materialLoop,transformerLoop,transformerRecord]')();
 const currents=[];
 for(const br of [0,.03,.0955,.18,.2]){
  const {ascending,descending}=material(br);
  for(const [path,sign] of [[ascending,-1],[descending,1]]){
   const k=path.findIndex(([h])=>sign*h<=0);
   const [x,y]=path[k-1],[u,v]=path[k];
   assert(Math.abs(y-x*(v-y)/(u-x)-sign*br)<1e-8);
  }
  const r=record(['Y','y'],1,90,0,[0,0,0],br);
  r.advance(2);
  const a=[];
  r.forEach(row=>a.push(row.line[0]));
  currents.push(a);
 }
 assert.equal(loop(1,0).remanence,0);
 assert(loop(1,.18).remanence>loop(1,.03).remanence);
 assert(rms(currents[3].map((x,i)=>x-currents[1][i]))>10);
 console.log('PASS TR10 material Br on both branches, independent initial state and effect on waveform.');
}
