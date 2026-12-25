const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const dir=__dirname,c={console};c.window=c;c.DCCompactControls=()=>()=>{}; // DOM relocation is exercised by the phone browser suite.
c.document={createElement(){return {}},compatMode:"CSS1Compat",body:{classList:{add(){},remove(){},toggle(){}}},hidden:false};c.Event=class{};c.dispatchEvent=()=>{};c.requestAnimationFrame=()=>1;c.cancelAnimationFrame=()=>{};c.Lab={};vm.createContext(c);
const html=fs.readFileSync(path.join(dir,'../interaktivni-elektricke-stroje.html'),'utf8');vm.runInContext([...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(t=>t.startsWith('!function')&&t.includes('renderToString')),c);
c.DCCompensation=JSON.parse(fs.readFileSync(path.join(dir,'compensation.json'),'utf8'));
for(const file of ['../chart-underlight.js','geometry.js','field-basis.js','bldc-field-basis.js','../magnetic-field/contours.js','../synchronous/machine-art.js','visuals.js','operating.js','drive.js','commutation.js','bldc.js'])vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),c);
// Exercise the installed shared machine renderer as well as the lesson state.

const op=c.DCOperating;
for(const u of [-1,0,1])for(const w of [-1.5,0,.5,1.5])for(const phi of [.35,1]){
 const v=op.balance({u,w,phi});assert(Math.abs(v.pe-v.cu-v.pem)<1e-10);assert(Math.abs(v.pem-v.m*w)<1e-10);assert(Math.abs(v.pe+v.pb-v.shaft-v.cu-v.rot-v.pb)<1e-10);if(v.eta!==null)assert(v.eta>=0&&v.eta<=1);
}
for(const mode of ['regen','resistor','plugging'])for(const w of [-1.8,-.5,0,.5,1.8]){
 const v=op.brake({u:.8,w,phi:1,r:.18,rb:.6,mode});assert(Math.abs(v.pe-v.pem-v.cu-v.external)<1e-10);
 if(mode==='resistor'){assert(Math.abs(v.pe)<1e-12);assert(v.pem<=0);}
 if(mode==='plugging'){assert(v.pem<=0);assert(v.pe>=0);}
}
for(const method of ['voltage','field','resistance'])for(const loadType of ['constant','fan'])for(const load of [0,.4,1.5]){
 const q=op.control({method,loadType,load,u:.8,phi:.5,r:.18,extra:.4,limit:1});assert(q.i<=1+1e-10&&q.i>=0);if(!q.stalled)assert(Math.abs(q.m-q.load(q.w))<1e-10);
 assert(Math.abs(q.actualU-q.phi*q.w-q.r*q.i)<1e-10);
}
for(let w=0;w<=3;w+=.01){const v=op.envelope(w);assert(v.phi>=.35&&v.phi<=1);assert(v.i>=0&&v.i<=1);assert(v.phi*w+.18*v.i<=1+1e-9||v.i===0);}
for(const direction of [-1,1])for(let a=0;a<360;a+=.5){const q=c.DCBLDC.state({angle:a,current:1,direction,speed:.7});assert.equal(q.gates.reduce((x,y)=>x+y),2);assert.equal(q.currents.reduce((x,y)=>x+y),0);for(const [hi,lo] of [[0,3],[2,5],[4,1]])assert(!(q.gates[hi]&&q.gates[lo]));assert(Math.abs(q.torque-2*direction)<1e-10);assert(Math.abs(q.power-q.emfs.reduce((v,e,k)=>v+e*q.currents[k],0))<1e-10);}
console.log('PASS: signed voltage/power balances, braking energy, load intersections, current limits, BLDC gates and torque');
function dom(){const nodes={},groups={};return {nodes,groups,append(){},classList:{add(){}},set innerHTML(h){for(const m of h.matchAll(/id="([^"]+)"/g))nodes[m[1]]={value:0,innerHTML:'',setAttribute(){},addEventListener(){}};for(const attr of ['op-tab','bc-sector','cm-mode','cm-graph','dd-method'])groups[attr]=[...h.matchAll(new RegExp('data-'+attr+'="([^"]+)"','g'))].map(m=>({dataset:{[attr.replace(/-([a-z])/g,(_,v)=>v.toUpperCase())]:m[1]},setAttribute(){}}));},querySelector(sel){return nodes[sel.slice(1)]||null;},querySelectorAll(sel){return groups[sel.match(/data-([^\]]+)/)[1]]||[];}};}
for(const kind of ['schema','rizeni','brzdeni']){
 const app=dom();op.mount(app,{title:kind,num:'05'},kind);for(const [key,value] of Object.entries(app.nodes)){if(key.startsWith('op-plot')||key==='op-scheme')assert(!/NaN|Infinity|undefined|katex-error/.test(value.innerHTML));}
 if(kind==='schema'){app.groups['op-tab'].find(e=>e.dataset.opTab==='power').onclick();assert(app.nodes['op-scheme'].innerHTML.includes('Hřídel'));}
 if(kind==='rizeni')for(const method of ['field','resistance','voltage']){app.nodes['op-method'].value=method;app.nodes['op-method'].onchange();}
 if(kind==='brzdeni')for(const mode of ['resistor','plugging','regen']){app.nodes['op-mode'].value=mode;app.nodes['op-mode'].onchange();assert(!/NaN|undefined/.test(app.nodes['op-scheme'].innerHTML));}
 app.nodes['op-reset'].onclick();c.Lab.dispose();assert.equal(c.dcOperatingState,undefined);
}
const app=dom();c.DCBLDC.mount(app,{num:'15'});
const initialBLDC=c.dcBLDCState();
for(const [button,step] of [['bc-next',1],['bc-prev',-1]]){
 for(let i=0;i<6;i++){
  const before=c.DCBLDC.state(c.dcBLDCState()).sector;
  app.nodes[button].onclick();
  assert.equal(c.DCBLDC.state(c.dcBLDCState()).sector,(before+step+6)%6);
  assert(!/NaN|undefined|katex-error/.test(app.nodes['bc-bridge'].innerHTML));
 }
}
app.groups['bc-sector'][2].onclick();assert.equal(c.dcBLDCState().angle,150);
app.nodes['bc-reset'].onclick();assert.deepEqual(c.dcBLDCState(),initialBLDC);
c.Lab.dispose();assert.equal(c.dcBLDCState,undefined);
console.log('PASS: four module lifecycles, tabs, controls, sector stepping, reset and disposal');

const args={u:1,phi:1,r:.18,reaction:.12};
assert(op.reactionSpeed(args,1)<op.reactionSpeed(args,0),'larger relative resistance outweighs demagnetization');
assert(op.reactionSpeed({...args,r:.04},1)>op.reactionSpeed({...args,r:.04},0),'small resistance leaves speed rise');
for(const i of [0,.5,1,1.5]){assert(Math.abs(op.reactionSpeed({...args,r:.12},i)-1)<1e-12);const w=op.reactionSpeed(args,i),v=op.balance({...args,w,phi:args.phi*(1-args.reaction*i)});assert(Math.abs(v.i-i)<1e-12);}
const schemaApp=dom();op.mount(schemaApp,{title:'Schéma',num:'05'},'schema');assert(schemaApp.nodes['op-scheme'].innerHTML.includes('data-induced-source="left"'));schemaApp.groups['op-tab'].find(e=>e.dataset.opTab==='reaction').onclick();assert.equal(c.dcOperatingState().tab,'reaction');assert(!/NaN|undefined|katex-error/.test(schemaApp.nodes['op-scheme'].innerHTML+schemaApp.nodes['op-insight'].innerHTML+schemaApp.nodes['op-plot-a'].innerHTML));schemaApp.nodes['op-resistance-low'].onclick();assert.equal(c.dcOperatingState().r,.04);schemaApp.nodes['op-resistance-high'].onclick();assert.equal(c.dcOperatingState().r,.18);schemaApp.nodes['op-reset'].onclick();assert.equal(c.dcOperatingState().tab,'voltage');c.Lab.dispose();
console.log('PASS: induced source on left, speed derivation, opposing resistance/reaction trends, comparison controls and reset');

const merged=dom();op.mount(merged,{title:'Společný modul',num:'05'},'schema');
for(const tab of ['control','limits','reaction','power','voltage','control']){
 merged.groups['op-tab'].find(e=>e.dataset.opTab===tab).onclick();
 for(const method of ['voltage','field','resistance']){
  merged.nodes['op-method'].value=method;merged.nodes['op-method'].onchange();
  for(const key of ['op-scheme','op-insight','op-plot-a','op-plot-b','op-cards'])assert(!/NaN|Infinity|undefined|katex-error/.test(merged.nodes[key].innerHTML),tab+' '+method+' '+key);
 }
 assert.equal(merged.nodes['op-wrap-wk'].hidden,tab!=='limits');
}
merged.nodes['op-reset'].onclick();assert.equal(c.dcOperatingState().tab,'voltage');c.Lab.dispose();
for(const wk of [1.2,2,3])for(let w=.1;w<4;w+=.1){const v=op.driveEnvelope(w,wk);assert(Math.abs(v.p-v.m*w)<1e-10);assert(v.i<=1);if(w>1&&w<=wk)assert(Math.abs(v.p-1)<1e-10);if(w>wk){assert(Math.abs(v.i*w-wk)<1e-10);assert(Math.abs(v.m*w*w-wk)<1e-10);}}
console.log('PASS: merged navigation, all control methods and KaTeX, reset, constant-power and commutation-limited envelopes');

for(const mode of ['linear','delayed','assisted'])for(let j=0;j<=100;j++){
 const t=j/100,q=c.DCCommutation.sample(t,mode);
 assert(Math.abs(q.i1+q.i2-2)<1e-12);assert(Math.abs(q.a1+q.a2-1)<1e-12);
 if(j>0&&j<100){assert(Math.abs(q.j1*2*q.a1-q.i1)<1e-12);assert(Math.abs(q.j2*2*q.a2-q.i2)<1e-12);if(mode==='linear'){assert(Math.abs(q.j1-1)<1e-12);assert(Math.abs(q.j2-1)<1e-12);}}
 if(j===0)assert.equal(q.i,1);if(j===100){assert.equal(q.j1,null);if(mode!=='delayed')assert(Math.abs(q.i+1)<1e-12);else assert(q.i1>0);}
}
assert(c.DCCommutation.sample(.5,'delayed').i>0);assert(c.DCCommutation.sample(.9,'assisted').i1<0);
assert(c.DCCommutation.sample(.999,'delayed').j1>c.DCCommutation.sample(.99,'delayed').j1);
const cm=dom();c.DCCommutation.mount(cm,{title:'Komutace pod kartáčem',num:'06'});
assert.deepEqual(cm.groups['cm-mode'].map(e=>e.dataset.cmMode),['linear','delayed','assisted']);
assert.deepEqual(cm.groups['cm-graph'].map(e=>e.dataset.cmGraph),['coil','currents','density']);
for(const mode of cm.groups['cm-mode']){
 mode.onclick();assert.equal(c.dcCommutationState().mode,mode.dataset.cmMode);
 for(const graph of cm.groups['cm-graph']){
  graph.onclick();assert.equal(c.dcCommutationState().graph,graph.dataset.cmGraph);
  for(const time of [0,.5,1]){
   cm.nodes['cm-t'].value=time;cm.nodes['cm-t'].oninput();assert.equal(c.dcCommutationState().t,time);
   for(const part of ['scene','diagram','values','identity','insight']){
    const html=cm.nodes['cm-'+part].innerHTML;
    assert(html&&!/NaN|Infinity|undefined|katex-error/.test(html),part);
   }
  }
 }
}
cm.nodes['cm-reset'].onclick();assert.equal(c.dcCommutationState().mode,'delayed');c.Lab.dispose();assert.equal(c.dcCommutationState,undefined);
console.log('PASS: commutation current conservation, overlap/density identities, three modes and three graphs, endpoint handling, shared renderer and lifecycle');

const drive=c.DCDrive;
for(const method of ['voltage','field','resistance'])for(const u of [.2,1])for(const phi of [.3,1])for(const r of [.02,.4]){
 const s={...drive.initial,method,u,phi,r,extra:.3},a=drive.parameters(s);
 for(const w of [0,.4,1,2.5]){const q=drive.point(s,w);assert(Math.abs(a.u-q.ui-a.r*q.i)<1e-10);assert(Math.abs(a.u*q.i-q.cu-q.p)<1e-9);assert(Math.abs(q.p-q.m*w)<1e-10);}
 const eq=drive.equilibrium(s);if(eq>0)assert(Math.abs(drive.point(s,eq).reserve)<1e-9);
}
const base={...drive.initial,w:drive.equilibrium(drive.initial)};const held=base.w;
const raised={...base,u:base.u+.1};assert.equal(raised.w,held);assert(drive.point(raised).m>drive.point(base).m);drive.advance(raised,.1);assert(raised.w>held);
const lowered={...base,u:.4};assert(drive.point(lowered).m<0);drive.advance(lowered,.1);assert(lowered.w<held);
const light={...base,u:.9,w:.2,inertia:.5},heavy={...light,inertia:3};drive.advance(light,.05);drive.advance(heavy,.05);assert(light.w>heavy.w);
const settles={...drive.initial,w:0};for(let k=0;k<1000;k++)drive.advance(settles,.02);assert(Math.abs(settles.w-drive.equilibrium(settles))<1e-8);
for(const r of [.02,.4])for(const limit of [.5,1.5]){const s={...drive.initial,r,limit};for(let w=0;w<3.2;w+=.01){const e=drive.envelope(s,w);assert(e.u<=1+1e-10);assert(e.i<=limit+1e-10);assert(Math.abs(e.u-e.phi*w-r*e.i)<1e-10);assert(Math.abs(e.p-e.m*w)<1e-10);if(e.region===1)assert(Math.abs(e.p-limit*(1-r*limit))<1e-10);if(e.region===2)assert(Math.abs(e.i*w-limit*s.wk)<1e-10);}}
const driveApp=dom();drive.mount(driveApp,{title:'Řízení',num:'05'});
for(const mode of driveApp.groups['dd-method']){mode.onclick();
 const field=({voltage:'u',field:'phi',resistance:'extra'})[mode.dataset.ddMethod];
 for(const value of (field==='extra'?[.2,.1]:[.8,.7])){
  const slider=driveApp.nodes['dd-'+field];slider.value=value;slider.oninput();
  assert.equal(c.dcDriveState()[field],value);
 }
 for(const id of ['save','fit','standard']){driveApp.nodes['dd-'+id].onclick();for(const el of ['circuit','plot','envelope','readouts'])assert(!/NaN|Infinity|undefined|katex-error/.test(driveApp.nodes['dd-'+el].innerHTML));}}
driveApp.nodes['dd-axis'].value='i';driveApp.nodes['dd-axis'].onchange();assert.equal(c.dcDriveState().axis,'i');
driveApp.nodes['dd-run'].onclick();assert(c.dcDriveState().running);driveApp.nodes['dd-reset'].onclick();assert(!c.dcDriveState().running);assert.equal(c.dcDriveState().method,'voltage');
driveApp.nodes['dd-details'].onclick();assert.equal(c.dcDriveState,undefined);assert.equal(c.dcOperatingState().tab,'reaction');driveApp.nodes['op-drive-back'].onclick();assert(c.dcDriveState);assert.equal(c.dcOperatingState,undefined);c.Lab.dispose();
console.log('PASS: lecture drive voltage/power identities, held-speed control change, braking, inertia, equilibrium, continuous envelope and navigation lifecycle');

for(const [width,height]of [[740,680],[370,680],[1000,340],[590,390]]){const scale=Math.min(width/740,height/530),offset=(height-530*scale)/2,rect={width,height,top:100};for(const w of [0,.8,2,3.2]){const y=100+offset+(440-w/3.2*375)*scale;assert(Math.abs(drive.pointerSpeed(rect,y,3.2)-w)<1e-10);}}
console.log('PASS: graph pointer coordinates preserve speed under width/height fitting and SVG letterboxing');

for(const method of ['voltage','field','resistance']){const s={...drive.initial,method,phi:.6,extra:.3};const braking=drive.applyBrake(s);assert.equal(braking.w,s.w);assert.equal(drive.parameters(braking).phi,drive.parameters(s).phi);assert(drive.point(braking).i<0);assert(drive.point(braking).m<0);assert(drive.point(braking).p<0);assert(!/katex-error/.test(c.DCVisual.tex(drive.controlEquation(braking))));}
const brakeApp=dom();drive.mount(brakeApp,{num:'06'});brakeApp.nodes['dd-brake'].onclick();assert.equal(c.dcDriveState().method,'brake');assert(c.dcDriveState().point.m<0);for(const id of ['plot','equation-values','compact-circuit'])assert(!/NaN|undefined|katex-error/.test(brakeApp.nodes['dd-'+id].innerHTML));c.Lab.dispose();
assert(brakeApp.nodes['dd-plot'].innerHTML.includes('id="dd-active-equation"'));
console.log('PASS: braking preserves speed/flux, reverses current/torque/power, in-graph control equation and circuit');
