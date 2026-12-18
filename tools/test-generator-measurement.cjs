'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const file=path.join(__dirname,'../versions/vyvoj/m_files/Web/synchronous/mereni-model.js');
const bench=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nGeneratorBench');
// Pohon před připojením k síti lze zpomalit až do úplného zastavení.
for(const mode of ['no','short','sync']){
 const drive={...bench.create(),running:true};
 for(const hz of [50,0,1,0]){
  drive.hz=hz;
  for(let i=0;i<180;i++)bench.step(drive,.04,mode);
  const point=bench.read(drive,mode);
  assert.ok(Math.abs(point.rpm-20*hz)<.001);
  if(!hz)assert.equal(point.rpm,0);
 }
}
// Obvody buzení musejí být zapojitelné v libovolném pořadí a z obou stran.
{
 const surface={querySelector:()=>null},strip={setAttribute(){}};
 const wiring=vm.createContext({window:{},document:{getElementById:()=>strip}});
 for(const name of ['../transformator/mereni-rig.js','mereni-board.js']){
  vm.runInContext(fs.readFileSync(path.join(path.dirname(file),name),'utf8'),wiring);
 }
 const board=wiring.mountGeneratorBoard(surface,()=>{});
 const click=jack=>surface.onclick({target:{closest:()=>({dataset:{jack}})}});
 const leads=[['AT1','AC1'],['AT2','AC2'],['DC+','BF+'],['DC−','BF−'],['B+','Ab+'],['Ab−','F1'],['F2','B−']];
 board.set({mode:'no',method:'guided',powered:false});
 board.fill();
 const stator=board.physical().links.filter(edge=>edge.some(id=>id.startsWith('X')));
 assert.equal(stator.length,6);
 board.clear();
 for(const [a,b] of stator){click(a);click(b)}
 let orders=0;
 function checkOrder(remaining){
  assert.equal(board.ready(),remaining.length===0);
  assert.equal(board.physical().links.length,13-remaining.length);
  assert.equal(board.hasError(),false);
  if(!remaining.length)orders++;
  for(const pair of remaining){
   const [a,b]=pair;
   if(remaining.length%2){click(b);click(a)}else{click(a);click(b)}
   checkOrder(remaining.filter(p=>p!==pair));
   board.undo();
  }
 }
 checkOrder(leads);
 assert.equal(orders,5040);
 click('DC+');click('B+');
 assert.ok(board.hasError()&&!board.ready());
 board.undo();
 click('AC1');click('AT2');
 for(let i=1;i<leads.length;i++)board.next();
 assert.ok(board.ready());
 for(const [mode,count] of [['short',16],['sync',19],['slip',12],['dual',10]]){
  board.set({mode,method:'auto',powered:false});
  assert.ok(board.ready());
  assert.equal(board.physical().links.length,count);
 }
}
// Obě složky šestipólového pole jsou v souřadnicích rotoru.
const scope={};
scope.window=scope;
vm.createContext(scope);
for(const name of ['../magnetic-field/contours.js','../transformator/mereni-flux.js','mereni-field-basis.js','mereni-field.js']){
 vm.runInContext(fs.readFileSync(path.join(path.dirname(file),name),'utf8'),scope);
}
const {N,R,fields,effective,geometry}=scope.GeneratorFields;
const section=vm.runInContext('SixPoleSection',scope),values=new Float32Array(N*N);
// Obě půlperiody mají stejné siločáry a opačné šipky, i uvnitř rotoru.
for(const degrees of [0,13,30,59]){
 const angle=degrees*Math.PI/180;
 const positive=section.trace(angle,values),negative=section.trace(angle,values,false,-1);
 const radii=positive.flatMap(loop=>loop.points.map(p=>Math.hypot(p.x,p.y)));
 assert.ok(radii.every(r=>r<R)&&Math.min(...radii)<50&&Math.max(...radii)>185);
 assert.ok(positive.some(loop=>loop.arrow));
 assert.equal(positive.length,negative.length);
 positive.forEach(({points,arrow},i)=>{
  assert.deepEqual(points,negative[i].points);
  if(arrow){
   assert.equal(arrow.dx,-negative[i].arrow.dx);
   assert.equal(arrow.dy,-negative[i].arrow.dy);
  }
 });
}
assert.ok(!('bars' in geometry));
assert.ok(geometry.coil.side>geometry.stem&&geometry.coil.outer<geometry.shoulder);
const dualQ=bench.read({...bench.create(),angle:30,running:true,feed:27.7},'dual');
const slipQ=bench.read({...bench.create(),slip:Math.PI/2,running:true},'slip');
assert.ok(Math.abs(Math.abs(dualQ.q)/(2*dualQ.i**2)-slipQ.u/(Math.sqrt(3)*slipQ.i))<1e-8);
assert.ok(effective[0]>0&&effective[1]>effective[0]);
for(const field of fields){
 assert.equal(field.length,N*N);
 assert.ok(field.some(x=>x>1000));
 assert.ok(field.every((x,j)=>Math.abs(x+field[field.length-1-j])<=2));
}
for(const angle of [59,60,61]){
 const torque=bench.rotorDrive({angle,feed:27.7,running:true});
 assert.equal(Math.sign(torque),Math.sign(angle-60));
 assert.equal(bench.rotorDrive({angle,feed:27.7,running:false}),0);
}
const idle=bench.create();
Object.assign(idle,{running:true,hz:50});
for(const [current,expected] of [[.7,99.30],[3.2,367.19],[4.7,441.67],[3.2,376.43]]){
 idle.excitation=(current-.7)/.079;
 for(let j=0;j<250;j++)bench.step(idle,.04,'no');
 assert.ok(Math.abs(bench.read(idle,'no').u-expected)<.01);
}
idle.excitation=0;
for(let j=0;j<250;j++)bench.step(idle,.04,'no');
assert.ok(Math.abs(idle.ib-.75)<.001);
assert.ok(Math.abs(bench.read(idle,'no').u-102.19)<.01);
// Chyba regulace mezi zápisy, vnořená smyčka a návrat na obě hlavní větve.
const sweep=Object.assign(bench.create(),{running:true,hz:50}),samples=[];
function tap(t,minor=false,record=false){
 sweep.excitation=t;
 for(let j=0;j<240;j++){
  bench.step(sweep,.04,'no');
  bench.trackSweep(sweep,samples);
 }
 assert.equal(sweep.sweep.minor,minor,'odbočka '+t);
 const point=bench.read(sweep,'no');
 if(record)samples.push({...point,down:sweep.sweep.down});
 return point.u;
}
for(const t of [0,8,16])tap(t,false,true);
const original=tap(30),back=tap(27);
assert.ok(sweep.sweep.down);
tap(24);
const nested=tap(27,true);
assert.ok(nested<back);
tap(25,true);
assert.ok(Math.abs(tap(27,true)-nested)<.01);
assert.ok(Math.abs(tap(30,false,true)-original)<.01);
tap(44,false,true);
const descending=tap(32,false,true);
assert.ok(sweep.sweep.down);
tap(35,true);tap(33,true);
assert.ok(Math.abs(tap(32)-descending)<.01);
tap(20,false,true);tap(0,false,true);
assert.ok(bench.spansRated(samples));
// První obrat bez předepsaného vrcholu a počtu odečtů, další růst mimo větev.
for(const top of [12,25,55]){
 const s={...bench.create(),running:true,hz:50},rows=[];
 const at=v=>{
  s.excitation=v;
  for(let n=0;n<150;n++){bench.step(s,.05,'no');bench.trackSweep(s,rows)}
  if(!s.sweep.minor)rows.push({...bench.read(s,'no'),down:s.sweep.down});
 };
 at(0);at(top);at(top-6);
 assert.ok(s.sweep.down&&!s.sweep.minor);
 assert.equal(bench.spansRated(rows),top===55);
 at(top-2);assert.ok(s.sweep.minor);
 at(top-5);assert.ok(s.sweep.minor);
 at(top-7);assert.ok(s.sweep.down&&!s.sweep.minor);
}
for(const branch of [0,1]){
 for(let k=71;k<=860;k++)assert.ok(bench.magnet(k/100,branch)>bench.magnet((k-1)/100,branch));
}
// Opakování patří do protokolu, ale nepřidává nový bod na ose buzení.
const log={no:[...samples,{ib:2,excluded:'Dílčí smyčka'}],short:[],dual:[],slip:[],load:[{ib:1},{ib:1},{ib:1.01},{ib:2,excluded:'Mimo hladinu'}]};
const curves=bench.seriesFor(log);
assert.equal(curves.no.length,samples.length);
assert.equal(curves.load.length,4);
assert.equal(bench.distinctExcitations(curves.load,.075),2);
assert.equal(log.load.length,4);
// Čáry stálého účiníku vyžadují dvě skutečně proměřené hladiny.
const measured=[];
for(const target of bench.loadTargets)for(let ib=.75;ib<=8.5;ib+=.25){
 const r=bench.gridPoint(ib,target);
 if(r&&r.i<=bench.rated.current)measured.push({...r,p:target,u:400,target,ib});
}
assert.equal(bench.powerFactorLoci([]).length,0);
const single=measured.filter(r=>r.target===2000);
assert.equal(bench.powerFactorLoci(single).length,0);
assert.equal(bench.powerFactorLoci([...single,...single]).length,0);
assert.equal(bench.powerFactorLoci([...single,...measured.filter(r=>r.target===-2000)]).length,0);
for(const sign of [1,-1]){
 const lines=bench.powerFactorLoci(measured,sign);
 assert.deepEqual(Array.from(lines,r=>r.side*r.pf),[-.6,-.8,-.9,0,.9,.8,.6]);
 for(const {points,pf,side} of lines){
  assert.ok(points.length>=2&&points.length<=5);
  for(const {ib,p,i,q} of points.slice(1)){
   const curve=measured.filter(r=>r.target===p);
   assert.ok(p*sign>0&&ib>=curve[0].ib&&ib<=curve.at(-1).ib);
   assert.ok(Math.abs(Math.abs(p)/(Math.sqrt(3)*400*i)-pf)<1e-8);
   assert.equal(Math.sign(-q),side);
  }
 }
}
const pair=[2000,4000].flatMap(p=>[-20,20].map(q=>({ib:p/1000-q/100,p,target:p,q,u:399})));
const unity=bench.powerFactorLoci(pair,1);
assert.equal(unity.length,1);
assert.equal(unity[0].pf,1);
assert.deepEqual(Array.from(unity[0].points,r=>r.ib),[2,4]);
assert.equal(bench.powerFactorLoci(pair.slice(1),1).length,0);
const raw=[{ib:6,target:-2000,p:-2140},{ib:4,target:-2000,p:-1830}];
assert.equal(bench.constantPowerCurve([]).length,0);
assert.equal(bench.constantPowerCurve([raw[0],raw[0]]).length,0);
const reference=bench.constantPowerCurve(raw);
assert.equal(reference[0].ib,4);
assert.equal(reference.at(-1).ib,6);
assert.ok(reference.every(r=>r.p===-2000&&r.i===bench.gridPoint(r.ib,-2000).i));
assert.equal(raw[0].p,-2140);
for(const mode of ['sync','slip']){
 const hz=mode==='sync'?50.31:49.75;
 const s=Object.assign(bench.create(),{running:true,hz,rpm:20*hz,direction:1,grid:-1});
 bench.reverseDrive(s);
 let turned=false;
 for(let j=0;j<110;j++){
  const rpm=s.rpm;
  bench.step(s,.05,mode);
  if(s.reversal)assert.equal(bench.read(s,mode).canConnect,false);
  if(s.direction<0&&!turned){
   assert.equal(s.rpm,0);assert.equal(rpm,0);assert.equal(s.hz,0);turned=true;
  }
  assert.ok(turned?s.rpm>=rpm:s.rpm<=rpm);
 }
 assert.ok(turned&&!s.reversal);assert.equal(s.hz,hz);assert.equal(s.rpm,20*hz);
 bench.reverseDrive(s);bench.step(s,.1,mode);s.running=false;bench.step(s,.1,mode);
 assert.equal(s.hz,hz);assert.ok(!s.reversal);assert.equal(s.direction,-1);
}
const state=bench.create();
const nominal={u:400,i:14.5,p:8000,rpm:1000};
assert.equal(bench.overload(nominal),0);
assert.equal(bench.overload({...nominal,p:-8000}),0);
for(const key of Object.keys(nominal)){
 const slight=bench.overload({...nominal,[key]:nominal[key]*1.01});
 const large=bench.overload({...nominal,[key]:nominal[key]*1.16});
 assert.ok(slight>0&&slight<large&&large===1);
}
assert.ok(bench.overload({...nominal,p:-9000})>0);
Object.assign(state,{running:true,hz:50,direction:1,grid:-1,excitation:38.4});
function settle(){
 for(let j=0;j<250;j++)bench.step(state,.04);
}
settle();
state.phase=0;
const reverse=bench.read(state,'sync');
assert.ok(reverse.differences[0]<1 && reverse.differences[1]>390);
assert.ok(!reverse.checks.every(Boolean));
assert.equal(reverse.canConnect,false);
state.grid=1;
const ready=bench.read(state,'sync');
assert.ok(ready.checks.every(Boolean));
assert.ok(ready.lamps.every(u=>u<1));
for(const sign of [-1,1])for(const degrees of [0,5,5.1,15,20,20.1,180]){
 state.phase=sign*degrees*Math.PI/180;
 const trial=bench.read(state,'sync');
 assert.equal(trial.checks.every(Boolean),degrees<=20);
 assert.equal(trial.phaseWarning,degrees>5);
 assert.equal(trial.canConnect,true);
 assert.equal(trial.severity>0,degrees>5);
}
for(const rpm of [900,995,998,1000,1002,1005,1100]){
 const trial=bench.read({...state,phase:0,rpm,ib:1},'sync');
 assert.equal(trial.freqWarning,Math.abs(rpm-1000)>2);
 assert.equal(trial.voltageWarning,true);
 assert.equal(trial.canConnect,true);
 assert.ok(trial.severity>0);
}
state.phase=0;
const mixed=bench.read(state,'sync',true);
assert.ok(mixed.lamps[0]<1 && mixed.lamps[1]>390 && mixed.lamps[2]>390);
state.connected=true;
state.hz=50.4;
settle();
const first=bench.read(state,'load');
state.hz=50.7;
settle();
assert.ok(first.p<0&&bench.read(state,'load').p<first.p);
assert.equal(state.rpm,1000);
state.hz=49.5;
settle();
assert.ok(bench.read(state,'load').p>0);
assert.equal(state.rpm,1000);
state.hold=true;
assert.deepEqual([...bench.loadTargets],[0,-2000,-4000,-6000,-8000,2000,4000,6000,8000]);
for(const target of bench.loadTargets){
 state.target=target;
 const samples=[];
 for(let j=0;j<=100;j++){
  const point=bench.gridPoint(bench.exciter(j),target);
  if(point && point.i<=bench.rated.current)samples.push(point);
 }
 assert.ok(samples.some(r=>r.q<-200)&&samples.some(r=>r.q>200));
 const minimum=samples.reduce((a,b)=>a.i<b.i?a:b);
 assert.ok(Math.abs(minimum.q)<100);
 state.excitation=75;
 settle();
 const held=bench.read(state,'load');
 const snapped={...state,hold:false,hz:Number(bench.driveFor(state).toFixed(3)),watts:0};
 for(let k=0;k<60;k++)bench.step(snapped,.1,'load');
 assert.ok(Math.abs(snapped.watts-target)<3);
 assert.ok(Math.abs(held.p-target)<2);
 if(target>0)assert.ok(held.hz<50);
 if(target<0)assert.ok(held.hz>50);
 assert.ok(samples[0].q>0&&samples.at(-1).q<0);
 assert.ok(held.hz>=bench.driveRange.min&&held.hz<=bench.driveRange.max);
 assert.ok(Math.abs(held.pf-Math.abs(held.p)/held.apparent)<1e-8);
 assert.ok(Math.abs(held.apparent-Math.sqrt(3)*held.u*held.i)<1e-6);
}
// Po uvolnění se odchylky po obou stranách d zvětší, u q se utlumí.
for(const [angle,rest] of [[0,30],[59.5,30],[60.5,90],[120,90],[29,30],[91,90]]){
 const rotor={...bench.create(),angle,feed:27.7,running:true,hz:0};
 for(let j=0;j<20;j++)bench.step(rotor,.05,'dual',true);
 assert.equal(rotor.angle,angle);
 rotor.rotorHeld=true;
 for(let j=0;j<20;j++)bench.step(rotor,.05,'dual');
 assert.equal(rotor.angle,angle);
 const start=bench.read(rotor,'dual');
 rotor.rotorHeld=false;
 for(let j=0;j<120;j++)bench.step(rotor,.05,'dual');
 assert.equal(rotor.angle,rest);
 const end=bench.read(rotor,'dual');
 assert.ok(end.i<start.i&&end.rotor<start.rotor);
 assert.ok(rotor.settled>.35);
}
console.log('PASS SM13: remanence, obě větve, šestipólové pole, fázová pásma, vratká poloha d, ustálení v q, sled fází, žárovky, pohon, V-křivky a regulace výkonu.');

// DC22 používá shodné vykreslení a samostatný zdroj pole PM i při nulových otáčkách.
{
 const root=path.join(path.dirname(file),'../direct-current');
 for(const name of ['mereni-field-basis.js','mereni-field.js']){
  vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),scope);
 }
 const pm=vm.runInContext('PmsmSection',scope),dc=require(path.join(root,'mereni-model.js'));
 assert.equal(pm.magnets.length,4);
 assert.equal(pm.geometry.slots/(pm.magnets.length*3),2);
 assert.equal(pm.geometry.coilSpan,5);
 const {N,fields}=scope.PmsmBenchFields,c=(N-1)/2;
 const at=(x,y)=>fields[0][(c+y)*N+c+x];
 // Radiální složka B na osách sousedních pólů musí změnit znaménko.
 assert(at(52,1)>at(52,-1)&&at(-1,52)<at(1,52));
 for(const reaction of [-.4,0,.4]){
  const curves=pm.trace(reaction,false);
  assert.equal(curves.length,24);
  assert.ok(curves.some(loop=>loop.arrow));
  assert.ok(curves.every(loop=>loop.points.every(p=>Number.isFinite(p.x+p.y))));
 }
 assert.equal(dc.readings.length,13);
 for(const [j,row] of dc.readings.entries()){
  const original=dc.original[j];
  assert.equal(row[0],original[0]);
  assert(Math.abs(row[1]-original[1])<.028&&Math.abs(row[2]-original[2])<.42);
  if(!j||j===dc.readings.length-1)assert.deepEqual(row,original);
  const p=dc.at(100*(row[0]-.415)/2.585);
  assert(Math.abs(p.scale-row[1])<1e-10&&Math.abs(p.tach-row[2])<1e-10);
 }
 let prior=dc.at(0),peaks=0,rising=true;
 for(let j=1;j<=1000;j++){
  const p=dc.at(j/10);
  assert(p.n<prior.n&&p.torque>prior.torque&&p.eta>=0&&p.eta<1);
  if(rising&&p.eta<prior.eta)peaks++;
  rising=p.eta>prior.eta;prior=p;
 }
 assert.equal(peaks,1);
 for(const sign of [-1,1]){
  const drive=dc.drive();
  const stopped=drive.advance(3,true,0,0,.8,sign,null);
  assert.equal(Math.abs(stopped.n),0);
  assert.equal(Math.abs(stopped.brake),0);
  const loaded=drive.advance(5,true,100,80,.6,sign,null);
  assert.ok(loaded.settled&&loaded.brake*loaded.n<0);
  assert.equal(loaded.n,sign*1275);
  assert.ok(Math.abs(loaded.brake+loaded.torque)<1e-8);
  const close=(a,b)=>assert(Math.abs(a-b)<1e-8);
  for(const u of [60,40,20,0]){
   const p=dc.at(100,null,u,.6,sign),ratio=p.n/loaded.n;
   close(p.emfPu,loaded.emfPu*ratio);
   close(p.currentPu,loaded.currentPu*ratio);
   close(p.brake,loaded.brake*ratio);
   close(p.loadPower,loaded.loadPower*ratio**2);
   assert(Math.abs(p.scale)<Math.abs(loaded.scale));
  }
  const opening=drive.advance(.001,false,100,80,.6,sign,null);
  assert(opening.i>0&&opening.i<loaded.i&&opening.ua===0);
  const coasting=drive.advance(.119,false,100,80,.6,sign,null);
  assert(coasting.i===0&&coasting.scale*sign>0);
  assert(coasting.off&&Math.abs(coasting.n)<1275&&coasting.brake*coasting.n<0);
  close(coasting.brake,loaded.brake*coasting.n/loaded.n);
  const overshoot=drive.advance(.3,false,100,80,.6,sign,null);
  assert(overshoot.scale*sign<0&&Math.abs(overshoot.scale)<.3*Math.abs(loaded.scale));
  assert(overshoot.n*sign>0&&Math.abs(overshoot.n)<Math.abs(coasting.n));
  const rest=drive.advance(8,false,100,80,.6,sign,null);
  assert(rest.settled&&rest.n===0&&rest.brake===0&&rest.loadPower===0);
  const free=dc.at(0,null,80,.6,sign);
  assert(free.emfPu!==0&&free.brake===0);
 }
}
console.log('PASS DC22 – pole PM, nulové otáčky a brzdný moment v obou směrech.');

{
 const D=require('../versions/vyvoj/m_files/Web/direct-current/dynamo-model.js');
 const board=fs.readFileSync(require.resolve('../versions/vyvoj/m_files/Web/direct-current/dynamo-board.js'),'utf8');
 const links=vm.runInNewContext(board+';dynamoLinks');
 const sweep=[0,1,2].map(i=>({i,u:[110,109,104][i],k:0,run:1,n:1400-12*i,rb:5+i,settled:false}));
 assert.equal(new Set(sweep.map(D.seriesKey)).size,1);
 for(const change of [{run:2},{k:1},{demo:true}])assert.notEqual(D.seriesKey(sweep[0]),D.seriesKey({...sweep[0],...change}));
 const fit=D.linearFit(sweep);
 assert.equal(fit.slope,-3);
 assert(Math.abs(fit.intercept-110-2/3)<1e-9);
 assert.equal(D.linearFit([sweep[0],sweep[0]]),null);
 for(let k=0;k<6;k++){
  const route=links(k).map(pair=>pair.join(':'));
  assert(route.includes('I-:K1')&&route.includes('K2:Z+')&&!route.includes('I-:Z+'));
  const loaded=D.sample(k,66,100,1400,5,true);
  const open=D.sample(k,66,100,1400,5,false);
  assert.equal(open.i,0);assert.equal(open.u,110);assert.equal(open.setting,66);
  assert.equal(open.r,Infinity);
  assert.deepEqual(D.sample(k,open.setting,100,1400,5,true),loaded);
  assert(D.openingArc(loaded,false)>0);
  assert.equal(D.openingArc(loaded,true),0);
  assert.equal(D.openingArc(open,false),0);
  assert.equal(D.openingArc(D.sample(k,0,100,1400),false),0);
  assert.equal(D.openingArc(D.sample(k,66,100,0),false),0);
 }
 assert(D.openingArc(D.sample(0,90,100,1400),false)>D.openingArc(D.sample(0,25,100,1400),false));
 // DC23 rozlišuje sled fází pohonu, orientaci buzení a připojení měřidel.
 const swap=(edges,a,b)=>edges.map(edge=>edge.map(id=>id===a?b:id===b?a:id));
 const read=(k,wires,dir=1,closed=true)=>D.connectedPoint(D.circuit(k,wires,closed,dir),100,100,1400,5,closed);
 for(let k=0;k<6;k++){
  const wires=links(k),normal=read(k,wires);
  assert.equal(normal.k,k);
  assert(D.circuit(k,wires,true,1).usesRb);
  for(const closed of [false,true]){
   const net=D.circuit(k,wires,closed,1);
   const voltage=rb=>D.connectedPoint(net,50,100,1400,rb,closed).u;
   for(const rb of [1,5,50,100])assert(voltage(rb-1)>voltage(rb));
  }
  const bypass=D.circuit(k,[...wires,['R1','R2']],true,1);
  assert(!bypass.usesRb);
  assert.equal(D.connectedPoint(bypass,50,80,1400,0,true).u,D.connectedPoint(bypass,50,80,1400,100,true).u);
  assert.equal(normal.ammeter,normal.i);
  assert.equal(normal.voltmeter,normal.u);
  assert.equal(read(k,swap(wires,'I+','I-')).ammeter,-normal.i);
  assert.equal(read(k,swap(wires,'V+','V-')).voltmeter,-normal.u);
  assert.equal(read(k,wires,1,false).i,0);
  assert.equal(read(k,wires.filter(edge=>!edge.includes('K1'))).i,0);
  assert.equal(read(k,wires.slice().reverse().map(edge=>edge.slice().reverse())).u,normal.u);
  assert(D.circuit(k,[...wires,['A1','A2']],false,1).short);
 }
 for(let k=0;k<6;k++){
  const signals=(wires,dir=1,closed=true)=>D.indications(k,D.circuit(k,wires,closed,dir),read(k,wires,dir,closed),D.circuit(k,wires,true,dir));
  const wires=links(k),normal=signals(wires),opposite=signals(swap(wires,'F1','F2'));
  assert.equal(normal.field,1);assert.equal(normal.emf,1);
  assert.equal(normal.series,[0,1,-1][k%3]);
  assert.equal(opposite.field,-1);assert.equal(opposite.emf,k>=3?1:-1);
  assert.equal(signals(wires,-1).emf,-1);
  assert.equal(signals(wires,-1).field,k>=3?-1:1);
  assert.equal(signals(wires,1,false).seriesLive,false);
  if(k%3){
   assert(normal.seriesLive);
   assert.equal(signals(wires,1,false).series,normal.series);
   assert.equal(signals(swap(wires,'D1','D2')).series,-normal.series);
  }
 }
 const reversed=swap(links(3),'F1','F2');
 assert.equal(read(3,reversed,1,false).u,2);
 assert.equal(read(3,reversed,-1,false).u,-110);
 assert.equal(read(0,[],1).n,1400);
 assert.equal(read(0,[],1).u,0);
 assert.equal(read(0,links(0),-1,false).u,-110);
 assert.equal(read(1,swap(links(1),'D1','D2')).k,2);
 const running=D.drive(),full=read(0,links(0));
 assert.equal(running(4,true).n,1400);
 const transient=running(.1,true,4,full.p);
 const loadedSpeed=running(3,true,4,full.p);
 assert(transient.n<1400&&transient.n>loadedSpeed.n&&loadedSpeed.settled);
 assert.equal(running(3,true,4,full.p,true).n,1400);
 assert(full.stress>0&&read(0,links(0),1,false).stress===0);
 const rows=D.examples();
 assert.equal(rows.length,67);
 for(const [k,series] of D.curves.entries()){
  const stops=D.stops(k);
  assert(stops.every((x,j)=>!j||x>stops[j-1]));
  for(const [j,[i,u]] of series.entries()){
   const p=D.sample(k,stops[j],100,1400);
   assert(Math.abs(p.i-i)<1e-6&&Math.abs(p.u-u)<1e-6);
   const dial=D.sample(k,+stops[j].toFixed(2),100,1400);
   assert.equal(dial.i,i);assert.equal(dial.u,u);
   assert(Math.abs(p.p-u*i)<1e-5&&Math.abs(p.drop+u-110)<1e-6);
   assert(j?Math.abs(p.r*i-u)<1e-6:p.r===Infinity);
  }
  for(let step=1;step<=500;step++){
   const p=D.sample(k,step/5,100,1400);
   assert(Math.abs(p.i*p.r-p.u)<.001);
  }
  if(k>=3){
   const peak=Math.max(...series.map(([i])=>i));
   assert.equal(peak,[5.6,7.7,4.1][k-3]);
   assert(series.at(-1)[0]<peak);
   const shunt=(rb,load=0,n=1400)=>D.sample(k,load,0,n,rb);
   assert.equal(shunt(5).u,110);
   assert.equal(shunt(0,0,0).u,0);
   assert(shunt(0).u>110&&shunt(100).u<10);
   for(const load of stops){
    const strong=shunt(5,load),weak=shunt(50,load);
    assert.equal(weak.r,strong.r);
    assert(weak.u<strong.u);
    assert.deepEqual(weak,D.sample(k,load,100,1400,50));
    assert.equal(weak.u0,shunt(50).u);
    if(load)assert(Math.abs(weak.i*weak.r-weak.u)<1e-8);
   }
  }else{
   assert(D.sample(k,50,80,1400,0).u>D.sample(k,50,80,1400,100).u);
  }
 }
 for(const duration of [1,4,10]){
  const drive=D.drive();
  assert.equal(drive(0,true,duration).n,0);
  const mid=drive(duration/2,true,duration);
  assert(!mid.settled&&mid.n>0&&mid.n<700&&mid.ramp===.5);
  assert.equal(drive(duration/2,true,duration).n,1400);
  const coast=drive(.5,false);
  assert(coast.n>0&&coast.n<1400&&!coast.settled);
  assert.equal(drive(4,false).n,0);
 }
}
console.log('PASS DC23 – 67 odečtů, šest charakteristik, návrat za maximem, rozběh a doběh.');

// Společná geometrie kotvy. DC22 a budič SM13 si ponechávají dvoupólové vinutí.
{
 const root=path.join(__dirname,'../versions/vyvoj/m_files/');
 const T=vm.runInNewContext(fs.readFileSync(root+'fusion/particles/vendor/three.js','utf8')+'; THREE',{console});
 const rigSource=fs.readFileSync(root+'Web/transformator/mereni-rig.js','utf8');
 const make=vm.runInNewContext(rigSource.slice(rigSource.indexOf('function measurementArmature('))+'; measurementArmature');
 function verify(poles,slots=24){
  const armature=new T.Group(),core=new T.Group(),V=(...v)=>new T.Vector3(...v);
  const mat=c=>new T.MeshBasicMaterial({color:c});
  const add=(parent,g,m,x=0,y=0,z=0)=>{const mesh=new T.Mesh(g,m);parent.add(mesh);mesh.position.set(x,y,z);return mesh};
  const cyl=(p,m,r1,r2,d,x,y,z,n)=>add(p,new T.CylinderGeometry(r1,r2,d,n),m,x,y,z);
  const {pitch,commX,commRadius}=make({T,armature,core,V,add,cyl,mat,poles,slots});
  const segments=armature.children.filter(o=>o.name==='Lamela komutátoru');
  assert.equal(segments.length,slots);
  assert(segments.every(o=>o.position.x===commX&&o.geometry.parameters.radiusTop===commRadius));
  if(slots===48)assert(segments[0].geometry.parameters.height<.16);
  const coils=armature.children.map(o=>o.geometry.parameters).map(p=>p.path||p.options?.extrudePath).filter(Boolean);
  assert.equal(coils.length,slots*3);
  const step=slots/(poles||2);
  for(let j=0;j<slots;j++){
   const path=coils[j*3];
   const angle=p=>Math.atan2(p.y,-p.z);
   const a=angle(path.getPoint(0)),b=angle(path.getPoint(1));
   assert(Math.abs(Math.cos(b-a-step*pitch)-1)<1e-10);
  }
  console.log('PASS vinutí kotvy, pólů',poles||2,'– krok v drážkách',step);
 }
 verify();verify(4);verify(4,48);

 // DC23 – všechny boky cívek musí procházet drážkou a protilehlý bok
 // musí mít po posunutí o pólovou rozteč tutéž fázi.
 const src=fs.readFileSync(root+'Web/direct-current/dynamo-3d.js','utf8');
 const driveGeometry=src.slice(0,src.indexOf('function mountDynamoStand('));
 const layout=vm.runInNewContext(driveGeometry+';dynamoDriveLayout')(T);
 const winding=vm.runInNewContext(driveGeometry+';dynamoDriveWinding')(T,layout);
 const points=winding.attributes.position;
 // Obě čela vinutí zůstávají uvnitř pláště a mimo prostor rotoru.
 for(let i=0;i<points.count;i++){
  const r=Math.hypot(points.getY(i),points.getZ(i)),x=Math.abs(points.getX(i));
  assert(x<.95&&r<.65&&r>.424);
 }
 // Kolo je za štítem, jeho obálka se při otáčení vejde pod nepohyblivý kryt.
 const makeWheel=vm.runInNewContext(rigSource.slice(rigSource.indexOf('function measurementCoolingFan('),rigSource.indexOf('function measurementFanGrille('))+';measurementCoolingFan');
 const addWheelPart=(parent,g,m,x=0)=>{const mesh=new T.Mesh(g,m);mesh.position.x=x;parent.add(mesh);return mesh};
 for(const bore of [.09,.098]){
  const wheel=new T.Group();
  makeWheel(T,addWheelPart,wheel,new T.MeshBasicMaterial(),bore);
  const blade=wheel.children.at(-1).geometry;
  assert.equal(wheel.children.filter(part=>part.geometry===blade).length,8);
  const plate=wheel.children.find(o=>o.geometry.type==='ExtrudeGeometry'&&o.geometry!==blade);
  assert.equal(plate.geometry.parameters.shapes.holes.length,3);
  wheel.updateMatrixWorld(true);
  const p=new T.Vector3();
  for(const part of wheel.children){
   const points=part.geometry.attributes.position;
   for(let i=0;i<points.count;i++){
    p.fromBufferAttribute(points,i).applyMatrix4(part.matrixWorld);
    const r=Math.hypot(p.y,p.z);
    assert(r<.70&&p.x<.278);
    if(r<.23)assert(p.x>.005);
    else assert(p.x>-.06);
   }
  }
 }
 const {pitch,slots,poles,stack,slotColors,coilParams}=layout;
 const step=slots/poles,section=new T.Mesh(stack,new T.MeshBasicMaterial({side:T.DoubleSide}));
 assert.equal(poles,4);assert.equal(step,9);
 assert.equal(new Set(slotColors).size,3);
 const throughIron=(angle,r)=>new T.Raycaster(new T.Vector3(-1,r*Math.cos(angle),r*Math.sin(angle)),new T.Vector3(1,0,0)).intersectObject(section).length>0;
 for(let j=0;j<slots;j++){
  assert.equal(slotColors[j],slotColors[(j+step)%slots]);
  assert.equal(slotColors[j]===slotColors[(j+1)%slots],j%3!==2);
  for(const r of [coilParams.inner,coilParams.outer]){
   assert(!throughIron(j*pitch,r));
   assert(throughIron((j+.5)*pitch,r));
  }
 }
 console.log('PASS DC23 – 4 póly, 36 drážek, 3 fáze, krok 9, dvě vrstvy bez průniku do zubů.');
}
