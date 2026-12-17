'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../versions/vyvoj/m_files/Web/induction/mereni-model');
const shared=fs.readFileSync('versions/vyvoj/m_files/Web/transformator/mereni-rig.js','utf8');
const {projectAuxiliaryWiring:auxiliaryWiring,transformerAuxiliaryWiring}=
 new Function('window',shared+';return {projectAuxiliaryWiring,transformerAuxiliaryWiring}')({});
const directWires=[['L1','AU1'],['L2','AV1']];
assert.equal(auxiliaryWiring(directWires).edges,directWires);
const viaRails=[['L1','X1a'],['X1b','AU1'],['L2','X2a'],['X2b','AV1']];
assert.deepEqual(auxiliaryWiring(viaRails).edges,directWires);
const cross=['X1c','X2c'],projected=auxiliaryWiring([...viaRails,cross]);
const shorted=projected.edges.find(edge=>edge.includes('L1')&&edge.includes('L2'));
assert(shorted&&projected.origin.has(shorted));
assert.deepEqual(auxiliaryWiring([['X1a','X2a'],['X2b','X3a']]).edges,[]);
const directTransformer=[['W1O','VNU'],['H1','VNU'],['VNU','W1U'],['NNU','NNV']];
const withStrip=transformerAuxiliaryWiring(directTransformer);
assert.deepEqual(withStrip.filter(edge=>edge.includes('VNU')),[['X1a','VNU']]);
assert(withStrip.includes(directTransformer[3]));
for(const high of [true,false]){
 const primary=high?'VN':'NN',secondary=high?'NN':'VN';
 const direct=[['L1',primary+'U'],['L2',primary+'V'],['L3',primary+'W'],['V1',secondary+'U'],['V2',secondary+'V']];
 const via=transformerAuxiliaryWiring(direct,high);
 assert.deepEqual([...new Set(via.flat().filter(id=>id.startsWith('X')).map(id=>id.slice(0,2)))].sort(),['X1','X2','X3','X4','X5']);
 assert.deepEqual(auxiliaryWiring(via).edges,direct);
}
for(let u=120;u<=520;u++){
 const v=M.noLoad(u);
 assert(Math.abs(v.p-v.cu-v.iron-v.mech)<1e-8);
 assert(v.cos>0&&v.cos<1&&v.allowed===(v.slip<=.01));
}
assert.equal(M.noLoad(120).allowed,false);assert.equal(M.noLoad(400).allowed,true);
assert.equal(M.noLoad(0).n,0);
for(const u of [400,520]){
 const start=M.rotorMotion();
 start.setSupply(u,true);
 start.step(0);
 let state;
 for(let t=10;t<=10000;t+=10){
  const previous=state||{rpm:0,turn:0};
  state=start.step(t,M.startingTimeScale);
  const angle=(previous.turn+2*Math.PI*.16*(previous.rpm+state.rpm)/2/60*.01)%(2*Math.PI);
  assert(Math.abs(angle-state.turn)<1e-10);
  if(t===500)assert(state.rpm>100&&state.rpm<.6*M.ns);
 }
 assert(Math.abs(state.rpm-M.noLoad(u).n)<.1);
}
const copper=M.shortCopper(10,1.8);
assert(Math.abs(copper.referred-1.2636)<1e-10);
assert(Math.abs(copper.cu-625.08)<1e-9);
assert(Math.abs(M.locked(102.4).cu-M.shortCopper(M.locked(102.4).i).cu)<1e-9);
const motion=M.rotorMotion();let motionTime=0;
const advance=(u,seconds,free=true)=>{
 motion.setSupply(u,free);
 let state=motion.step(motionTime);
 for(let i=0;i<seconds*100;i++)state=motion.step(motionTime+=10);
 return state;
};
const running=advance(400,10),lower=advance(220,10);
assert(Math.abs(running.rpm-M.noLoad(400).n)<.1);
assert(Math.abs(lower.rpm-M.noLoad(220).n)<.1&&lower.rpm<running.rpm);
const low=advance(74,40),rebound=advance(40,100);
assert(rebound.rpm<low.rpm&&rebound.live.i>low.live.i+.1);
assert(rebound.live.inducedRotor>low.live.inducedRotor);
assert.equal(rebound.live.inducedRotor,40*(1-rebound.rpm/M.ns)/Math.sqrt(3));
const stalled=advance(28,220);
assert(stalled.rpm===0&&stalled.live.i>rebound.live.i);
advance(400,10);
const coast=advance(0,.15);
assert(coast.rpm>0&&coast.rpm<running.rpm&&coast.live.i===0);
assert.equal(advance(0,0,false).rpm,0);
assert.equal(advance(32,8).rpm,0);
assert.equal(advance(28,15).rpm,0);
const branch=M.descendingBranch();
assert(branch[74].i<branch[50].i&&branch[50].i<branch[40].i&&branch[32].n>0);
assert(branch[31].n===0&&branch[31].i>branch[32].i&&branch[28].i<branch[31].i);
for(const v of branch){
 assert(v.allowed&&v.cu>=0&&v.mech===null&&v.iron===null);
}
const descent=[...branch,M.noLoad(300),M.noLoad(400)];
const cut=M.intercept(descent);
assert(cut.minU>=65&&cut.minU<=85&&cut.b>80&&cut.b<90);
assert.deepEqual(M.fitRows([{u:30,i:1,p:10},{u:100,i:2,p:120},{u:80,i:2,p:100},{u:60,i:3,p:80},{u:400,i:5,p:200}]).map(v=>v.u),[80,100,400]);
assert.equal(M.intercept([{u:80,i:2,p:100},{u:60,i:3,p:80}]),null);
assert(M.noLoad(520).i-M.noLoad(460).i>M.noLoad(460).i-M.noLoad(400).i);
// An electrical protocol must work even when no speed or slip is available.
const fitted=[300,400].map(u=>{const {i,p}=M.noLoad(u);return {u,i,p:p+2}});
fitted.push({u:45,i:4,p:120});
M.evaluateLosses(fitted);
assert(Math.abs(fitted[0].mech-90)<1e-8&&fitted[0].extrapolated);
assert(Math.abs(fitted[1].iron-142)<1e-8);
assert.equal(fitted[2].mech,null);
assert.equal(fitted[2].iron,null);
assert.equal(fitted[2].cu,3*M.r1*16);
const noisy=fitted.map(v=>({...v,n:0,slip:1,extended:true,allowed:false,cu:999}));
M.evaluateLosses(noisy);
assert.deepEqual(noisy.map(v=>[v.cu,v.mech,v.iron]),fitted.map(v=>[v.cu,v.mech,v.iron]));
fitted.splice(1,1);
M.evaluateLosses(fitted);
assert.equal(fitted[0].mech,null);
assert.equal(fitted[0].iron,null);
const sweep=M.lowVoltageSweep(),minimum=sweep.findIndex(([i])=>i===Math.min(...sweep.map(([a])=>a)));
assert(minimum>0&&minimum<sweep.length-1);
// Relative shape only, different motor and voltage reference. Approximate
// readings from M. Skalka, VUT Brno 2010, Fig. 4.6, normalized to the minimum.
const [imin,umin]=sweep[minimum];
for(const [u,i] of [[40,.89],[52,.64],[63,.51],[82,.49],[115,.51]]){
 const point=branch[Math.round(umin*u/93)];
 assert(point.n>0&&Math.abs(point.i/imin-i/.48)<.11);
}
assert(sweep.slice(minimum).some(([i])=>i>sweep[minimum][0]+.2));
assert(sweep.every(([i,u],j)=>i>0&&branch[u].n>0&&(!j||u<sweep[j-1][1])));
for(let u=0;u<=M.lockMax;u++){
 const v=M.locked(u);assert(v.allowed&&v.slip===1&&v.n===0);
 assert(Math.abs(v.p-v.cu-v.add)<1e-8);
 if(u)assert(v.i>M.locked(u-1).i);
}
assert(M.locked(M.lockMax+1).i>1.5*M.ratedI);
assert(Math.abs(M.intercept([215,300,400,520].map(M.noLoad)).b-88)<1e-8);
const base=M.ratio('stator',400), same=M.fromCurrent('rotor',M.k*base.i);
assert(Math.abs(base.ind/base.i-same.ind/same.i)<1e-10);
const ratio=M.evaluate([base],[M.fromCurrent('rotor',.99*same.i),same,M.fromCurrent('rotor',1.01*same.i)]);
assert(Math.abs(ratio.k-M.k)<1e-10);assert(ratio.sigma>0&&ratio.sigma<1);
assert(Math.abs(base.u/base.ind-ratio.k)>.05);
assert.equal(M.evaluate([base],[M.ratio('rotor',35),M.ratio('rotor',70)]),null);
console.log('PASS numerika: výkonová bilance, skluz, omezení proudu, mechanické ztráty, oboustranný převod.');
const lab=fs.readFileSync('versions/vyvoj/m_files/Web/induction/mereni.html','utf8');
const guideText=lab.split('<template id="lesson-guide-content">')[1].split('</template>')[0];
assert.doesNotMatch(guideText,/data-lab-series|<table|MEZ Brumov|ZČU|\.xlsx/);
assert.match(guideText,/Literatura[\s\S]*Zvuk ventilátoru – Alexander[\s\S]*CC BY 4\.0/);
const runs=[...lab.matchAll(/data-lab-series="(\w+)"[^]*?<tbody>([^]*?)<\/tbody>/g)].map(([,key,body])=>[key,[...body.matchAll(/<tr>([^]*?)<\/tr>/g)].map(([,row])=>[...row.matchAll(/<td>([^<]+)<\/td>/g)].map(([,v])=>+v.replace(',','.')))]);
assert.deepEqual(runs.map(([k,a])=>[k,a.length]),[['no',19],['short',7],['stator',7],['rotor',9]]);
for(const [k,a] of runs){
 const samples=k==='no'?[[0,1,6],[0,2,5]]:k==='short'?[[0,1,2],[0,2,2]]:[[1,0,4],[1,2,4]];
 for(const [x,y,d] of samples){
  const pp=a.map(p=>[p[x],p[y]]),r=M.labFit(pp,d);
  assert.equal(r.length,161);assert.equal(r[0][0],Math.min(...pp.map(p=>p[0])));assert.equal(r.at(-1)[0],Math.max(...pp.map(p=>p[0])));
  assert(r.every(([x,y],j)=>Number.isFinite(y)&&y>0&&(!j||x>r[j-1][0]&&y>=r[j-1][1]-1e-10)));
  const residual=pp.map(([x,y])=>{let j=r.findIndex(p=>p[0]>=x);if(j<1)return r[0][1]-y;const a=r[j-1],b=r[j];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])-y});
  const rmse=Math.hypot(...residual)/Math.sqrt(pp.length),range=Math.max(...pp.map(p=>p[1]))-Math.min(...pp.map(p=>p[1]));
  assert(rmse/range<.035,k+' '+y+' normalized RMSE: '+rmse/range);
  console.log('LAB '+k+'/'+y+' RMSE='+(100*rmse/range).toFixed(2)+' % of y range');
 }
 if(k==='no'||k==='short'){
  const i=M.labFit(a.map(row=>[row[0],row[1]]),k==='no'?6:2);
  const p=M.labFit(a.map(row=>[row[0],row[2]]),k==='no'?5:2);
  if(k==='no'){
   for(const [fit,curvature] of [[i,.00045],[p,.045]]){
    const tail=M.saturationTail(fit,curvature);
    assert.deepEqual(tail[0],fit.at(-1));
    assert.equal(tail.at(-1)[0],480);
    assert(tail[40][1]-tail[20][1]>tail[20][1]-tail[0][1]);
   }
  }
  const factors=i.map(([u,amps],j)=>p[j][1]/(Math.sqrt(3)*u*amps));
  assert(factors.every(factor=>factor>0&&factor<1));
  console.log('LAB '+k+' P/(√3UI): '+Math.min(...factors).toFixed(3)+'–'+Math.max(...factors).toFixed(3));
 }
}
if(process.argv.includes('--numeric'))process.exit(0);
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[require('node:os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
const mode=process.argv[2]||'release',out=path.resolve('tmp/mereni-asynchronni');fs.mkdirSync(out,{recursive:true});
const baseURL=pathToFileURL(path.resolve(mode==='phone'?'versions/telefon/web/index.html':mode==='preview'?'tmp/mereni-asynchronni/nahled/web/index.html':'versions/aktualni/web/index.html')).href;
const watch=process.env.QA_WEBKIT==='1';
(async()=>{
const sizes=mode==='phone'?[[390,844],[844,390]]:[[1366,620],[1280,600],[1920,1080]];
for(const [w,h] of sizes.filter(([width])=>!process.env.QA_WIDTH||width===+process.env.QA_WIDTH)){
 const b=watch?await webkit.launch():await chromium.launch({channel:'msedge',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1,acceptDownloads:true});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());
 const f=p.frameLocator('#transformer-frame'),sel=s=>f.locator(s);
 const assertRenderedLeads=async()=>{
  if(!(await sel('#motorFallback').isHidden()))return;
  const count=await sel('#board [data-wire]').count();
  assert(count>0);
  assert.equal(await sel('#modelCanvas').getAttribute('data-cables'),String(count));
 };
 await p.goto(baseURL+'#group-measurement-machines');
 const ordered=await p.locator('#group-measurement-machines a[href="#tr09-mereni"],#group-measurement-machines a[href="#am06-mereni"]').evaluateAll(els=>els.map(e=>e.hash));
 assert.deepEqual(ordered,['#tr09-mereni','#am06-mereni']);
 const snap=(name)=>p.screenshot({path:path.join(out,mode+'-'+w+'-'+name+'.png'),fullPage:true});
 if(w===1366){
  await p.locator('#group-measurement-machines a[href="#tr09-mereni"]').click();
  await sel('button[data-mode="open"]').click();await sel('#board').waitFor();
  await snap('trafo-zapojeni');
  await sel('#wireAll').click();await sel('#checkWire').click();await sel('#acNominal').click();await snap('trafo-pod-napetim');
  await p.locator('[data-child-action=exampleData]').click();await sel('#acGraphs').click();await sel('#charts').waitFor();await snap('trafo-grafy');
  await p.goto(baseURL+'#group-measurement-machines');
 }
 await p.locator('#group-measurement-machines a[href="#am06-mereni"]').click();assert.match(p.url(),/#am06-mereni$/);
 await sel('#board').waitFor();assert(await sel('#bench').isHidden());
 assert(await sel('#modelCanvas').isVisible());assert(await sel('#protocol').isVisible());
 for(const w of [1,2]){
  assert.deepEqual(await Promise.all(['I','O','+','−'].map(id=>sel('#board [data-jack="W'+w+id+'"] text').textContent())),['I→','I','U→','U']);
 }
 if(!watch)assert(await sel('#motorFallback').isHidden(),'Unexpected 3D fallback');
 if(w===1366||w===390)await snap('motor-zapojeni');
 if(mode==='phone')assert(await sel('#power').evaluate(button=>button.getBoundingClientRect().height<60));
 await sel('#power').click();assert.match(await sel('#wireHint').innerText(),/Zdroj nezapnut/);
 await sel('#board [data-jack=L1]').click();await sel('#board [data-jack=A11]').click();
 assert.match(await sel('#wireHint').innerText(),/L2/);
 await sel('#wireHelp').click();assert.match(await sel('#wireHint').innerText(),/L3/);
 await sel('#wireUndo').click();assert.match(await sel('#wireHint').innerText(),/L2/);
 if(w===1366||w===390){
  const center=async id=>{const b=await sel(id).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}};
  const boardBox=await sel('#board').boundingBox();
  // The middle of the former free space now belongs to X3.
  const open={x:boardBox.x+boardBox.width/2,y:boardBox.y+boardBox.height*.24};
  const plug='#board [data-plug="0"][data-end="1"] rect:nth-of-type(2)';
  const cdp=w===390?await p.context().newCDPSession(p):null;
  const drag=async(from,to)=>{
   if(cdp){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
    for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*i/5,y:from.y+(to.y-from.y)*i/5}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
    await p.mouse.move(from.x,from.y);await p.mouse.down();await p.mouse.move(to.x,to.y,{steps:5});await p.mouse.up();
   }
  };
  await drag(await center(plug),open);await sel('#board [data-loose=true]').waitFor();await snap('motor-volny-banank');
  await drag(await center(plug),await center('#board [data-jack=A11] circle:first-child'));
  assert.equal(await sel('#board [data-loose=true]').count(),0);
 }
 assert.equal(await sel('#board [data-jack^=X]').count(),15);
 await sel('#board [data-jack=X1b] circle:first-child').click();
 await sel('#board [data-jack=X2b] circle:first-child').click();
 assert.match(await sel('#wireHint').innerText(),/Zkontroluj vodič/);
 await sel('#wireUndo').click();
 await sel('#wireAll').click();assert.match(await sel('#wireHint').innerText(),/připravené/);
 await assertRenderedLeads();
 assert.equal(await sel('#diagram [data-schematic-link]').count(),18);
 for(const [a,b] of [['U','W1+'],['V','W1−'],['W','W2+'],['V','W2−'],['K','L'],['L','M']]){
  assert.equal(await sel('#diagram [data-schematic-link="'+[a,b].sort().join(' ')+'"]').count(),1);
 }
 assert.equal(await sel('#acFaces [data-scale-unit=kW] .katex').count(),2);
 for(const watt of await sel('#acFaces [data-meter-kind=power] strong').all()){
  assert.match(await watt.innerText(),/W/);
  assert.doesNotMatch(await watt.innerText(),/kW/);
 }
 await sel('#voltage').fill('400');await sel('#power').click();assert.match(await sel('#mechanical').innerText(),/Volný chod/);
 if(w===1366){
  await sel('#shaftSpeed .katex').waitFor();
  assert.match(await sel('#wireHint').innerText(),/29,32 A/);
  assert(await sel('#save').isDisabled());
  await snap('motor-rozbeh');
 }
 // Při softwarovém vykreslení se rozběh může protáhnout. Vyčkej na ustálení měřidel.
 await sel('#save:enabled').waitFor({timeout:90000});
 assert.equal(await sel('#schemaMode').count(),0);
 assert.equal(await sel('#acFaces [data-meter-kind=power]').count(),2);
 if(w===1366){
  assert.match(await sel('#wireHint').innerText(),/29,32 A.*5,22 A/);
  await snap('motor-ustaleno');
  const cablesBefore=await sel('#modelCanvas').getAttribute('data-cables');
  await sel('#sectionView').click();
  assert.equal(await sel('#shield').inputValue(),'100');
  await sel('#shield').fill('150');
  assert.match(await sel('#caseLabel').innerText(),/Statorové vinutí/);
  await sel('#shield').fill('200');
  assert.match(await sel('#caseLabel').innerText(),/Vinutí rotoru/);
  await sel('#sectionView').click();
  await sel('#homeView').click();
  assert.equal(await sel('#modelCanvas').getAttribute('data-cables'),cablesBefore);
  await sel('#shield').fill('55');
  assert.equal(await sel('#cut').getAttribute('aria-pressed'),'false');
  await sel('#modelExpand').click();await sel('#modelPreview[open]').waitFor();
  await sel('#cut').click();await snap('motor-prohlidka-odkryto');
  await sel('#cut').click();await sel('#modelPreview form button').click();
 }
 await sel('#save').click();await sel('#copyForm[open]').waitFor();const r0=M.noLoad(400),w0=M.aron(r0.u,r0.i,r0.cos);
 assert.equal(await sel("#copyFields input[data-key=n]").count(),0);
 for(const [k,v] of Object.entries({u1:r0.u,u2:r0.u,i1:r0.i,i2:r0.i,i3:r0.i,w1:w0[0],w2:w0[1]}))await sel('#copyFields input[data-key='+k+']').fill(String(v));
 await sel('#copyInputs button.strong').click();await sel('#voltage').fill('120');assert(await sel('#save').isDisabled());
 await sel('#power').click();await sel('#method').selectOption('auto');await sel('#voltage').fill('320');await sel('#power').click();
 await sel('#save:enabled').waitFor({timeout:90000});await sel('#save').click();
 await sel('#acGraphs').click();assert(await sel('#station').isHidden());assert.equal(await sel('#tbody tr').count(),2);assert.match(await sel('#result').innerText(),/88,0 W/);
 if(w===1366)await snap('motor-grafy');
 for(const name of ['Jouleovy','Mechanické','V železe'])assert((await sel('#charts').innerText()).includes(name));
 await sel('#curveDetail').click();assert.match(await sel('#chartA').textContent(),/120/);await sel('#curveDetail').click();
 assert.equal(await sel('#chartA circle[data-factor=true]').count(),2);
 assert.equal(await sel('#chartB [data-factor=true]').count(),0);
 const setpoint=await sel('#graphVoltage').inputValue();
 await sel('#tbody tr:first-child td:nth-child(3)').click();
 await sel('#pointDetail[open]').waitFor();
 assert.match(await sel('#pointCalculations').innerText(),/Účiník/);
 assert.match(await sel('#pointCalculations').innerText(),/Jouleovy ztráty statoru/);
 assert.match(await sel('#pointCalculations').innerText(),/Ztráty v železe/);
 assert.equal(await sel('#pointCalculations .katex-error').count(),0);
 await sel('#pointDetail [autofocus]').click();
 assert.equal(await sel('#graphVoltage').inputValue(),setpoint);
 await sel('#chartA svg circle').nth(1).click({force:true});
 await sel('#pointDetail[open]').waitFor();
 assert.match(await sel('#pointTitle').innerText(),/bod 2/);
 await sel('#pointDetail [autofocus]').click();
 const nm=await sel('#tbody tr').count();
 await sel('#labCurves').click();assert.match(await sel('#result').innerText(),/Čárkovaně odhad/);
 assert.match(await sel('#chartTitle').innerText(),/^Měření/);
 assert.match(await sel('#chartSecond').innerText(),/^Měření/);
 assert.match(await sel('#ledger h2').innerText(),/Protokol simulace/);
 assert.equal(await sel('#chartA [data-low-voltage=true]').count(),0);
 assert.equal(await sel('#chartA path[stroke-dasharray="5 3"]').count(),1);
 assert.equal(await sel('#charts path[data-lab-fit=true]').count(),3);assert.equal(await sel('#chartA path[data-factor=true][data-lab-fit=true]').count(),1);assert.equal(await sel('#charts svg circle').count(),0);
 if(w===1366||w===390)await snap('motor-lab-naprazdno');
 if(w===390)await sel('#charts').screenshot({path:path.join(out,'phone-390-motor-lab-naprazdno-grafy.png')});
 await sel('[data-mode=short]').click();assert.equal(await sel('#charts path[data-lab-fit=true]').count(),3);assert.equal(await sel('#chartA path[data-factor=true][data-lab-fit=true]').count(),1);assert.equal(await sel('#charts svg circle').count(),0);
 assert.equal(await sel('#charts [data-low-voltage=true]').count(),0);
 if(w===1366)await snap('motor-lab-nakratko');
 await sel('[data-mode=ratio]').click();assert.equal(await sel('#charts path[data-lab-fit=true]').count(),4);assert.equal(await sel('#result').innerText(),'');assert.equal(await sel('#charts svg circle').count(),0);
 if(w===1366||w===390)await snap('motor-lab-prevod');
 await sel('[data-mode=no]').click();await sel('#labCurves').click();assert.equal(await sel('#tbody tr').count(),nm);
 assert(await sel('#charts svg circle').count()>0);
 await sel('#ledgerView [data-view=phases]').click();assert.match(await sel('#thead').innerText(),/W₁/);
 await sel('#ledgerView [data-view=parts]').click();assert.match(await sel('#chartB .plot-label').allTextContents().then(labels=>labels.join('')),/U12/);
 for(const loss of ['mechanical','iron'])assert.equal(await sel('#chartB polygon[data-loss='+loss+']').count(),1);
 assert.match(await sel('#result').innerText(),/88,0 W/);
 assert.equal(await sel('#chartB circle[data-u]').count(),2);
 const [download]=await Promise.all([p.waitForEvent('download'),sel('#export').click()]);assert.equal(download.suggestedFilename(),'asynchronni-motor-no.csv');
 await sel('#connectTab').click();await sel('[data-mode=short]').click();await sel('#wireAll').click();assert(await sel('#power').isDisabled());
 await sel('#lock').click();assert.match(await sel('#mechanical').innerText(),/zajištěna/);
 await sel('#voltage').fill('0');
 const power=sel('#power');
 try{if(w<900)await power.tap();else await power.click()}
 catch(error){
  console.log('Power control on failure',await power.evaluate(b=>{
   const r=b.getBoundingClientRect();
   return {disabled:b.disabled,rect:r.toJSON(),hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id,scrollY:window.scrollY,outerScroll:parent.scrollY,status:document.querySelector('#status').textContent};
  }));
  throw error;
 }
 assert(await sel('#lock').isDisabled());assert(await sel('#voltage').isEnabled());
 await sel('#voltage').fill(String(M.lockMax));
 await p.waitForTimeout(2600);
 assert.match(await power.innerText(),/Vypnout zdroj/);
 await sel('#voltage').fill('102.3');await sel('#voltage').press('ArrowRight');
 assert.equal(+(await sel('#voltage').inputValue()),M.lockRated);
 assert.equal(M.locked(M.lockRated).i.toFixed(2),'10.00');
 await sel('#acGraphs').click();await sel('#graphVoltage').fill('90');
 await sel('#rated').click();assert.match(await sel('#result').innerText(),/10,00 A/);
 await sel('#record').click();assert.match(await sel('#tbody').innerText(),/102,4/);
 await sel('#connectTab').click();await power.click();
 assert.match(await sel('#status').innerText(),/HOLD/);
 await sel('#save').click();await sel('#cut').click();assert.match(await sel('#caseLabel').innerText(),/sběrací kroužky/);
 if(w===1366){
  await snap('motor-nakratko-odkryto');
  await sel('#modelExpand').click();await sel('#modelPreview[open]').waitFor();
  await snap('motor-prohlidka-zabrzdeno');
  const box=await sel('#modelCanvas').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.47;
  for(const [dx,dy,name] of [[74,0,'vpravo'],[0,50,'dolu']]){
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up();
   await snap('motor-prohlidka-'+name);await sel('#homeView').click();
  }
  await sel('#modelPreview form button').click();
 }
 await sel('#cut').click();
 await sel('[data-mode=ratio]').click();await sel('#wireAll').click();await sel('#voltage').fill('400');await sel('#power').click();assert(await sel('#feed [data-feed=rotor]').isDisabled());await sel('#save').click();await sel('#power').click();
 await assertRenderedLeads();
 assert.equal(await sel('#feed [aria-pressed=true]').getAttribute('data-feed'),'stator');
 await sel('#feed [data-feed=rotor]').click();
 for(const id of ['feed','graphFeed'])assert.equal(await sel('#'+id+' [aria-pressed=true]').getAttribute('data-feed'),'rotor');
 await sel('#wireAll').click();assert.match(await sel('#diagram').innerText(),/Stator rozpojený/);
 await assertRenderedLeads();
 for(const u of [160,200,225,250,280]){await sel('#voltage').fill(String(u));if(u===160)await sel('#power').click();await sel('#save').click();}
 if(w===1366||w===390)await snap('motor-prevod-rotor-zapojeni');
 await sel('#acGraphs').click();assert.match(await sel('#result').innerText(),/Převod p = 1,79/);
 for(const id of ['#chartA svg','#chartB svg'])assert(await sel(id).evaluate(x=>x.getBoundingClientRect().height>70));
 if(w===1366||w===390)await snap('motor-prevod');
 assert(await sel('#lab').evaluate(x=>x.scrollWidth<=x.clientWidth+2));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(mode!=='phone'&&w===1366){
  await p.getByRole('button',{name:'Ovládání a výklad'}).click();await p.locator('#module-guide-dialog').waitFor();assert.match(await p.locator('#module-guide-content').innerText(),/vzájemnou reaktancí/);await p.locator('[data-guide-close]').click();
  await p.locator('#import-fullscreen').click();assert(await p.locator('body').evaluate(e=>e.classList.contains('fullscreen')));await p.locator('#import-fullscreen').click();assert.match(await sel('#result').innerText(),/Převod p/);
  await p.locator('[data-child-action=modelToggle]').click();await sel('#modelPreview[open]').waitFor();await sel('#modelPreview form button').click();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS '+mode+' '+w+'×'+h+': trafo první, zapojování, přístroje, tři zkoušky a protokol.');
 }finally{await b.close()}
}
})().catch(err=>{console.error(err);process.exitCode=1;});
