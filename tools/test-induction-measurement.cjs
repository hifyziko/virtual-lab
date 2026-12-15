'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../versions/vyvoj/m_files/Web/induction/mereni-model');
const shared=fs.readFileSync('versions/vyvoj/m_files/Web/transformator/mereni-rig.js','utf8');
const {measurementTableWiring:tableWiring,projectAuxiliaryWiring:auxiliaryWiring,transformerAuxiliaryWiring}=
 new Function('window',shared+';return {measurementTableWiring,projectAuxiliaryWiring,transformerAuxiliaryWiring}')({});
const slots=['U','V','W','K','L','M'];
const connected=tableWiring([['A12','U'],['V11','U'],['K','L'],['V12','V'],['L2','V'],['V21','K']],slots);
assert.deepEqual(connected.leads.filter(l=>!l.internal).map(l=>l.ends),[
 ['K','L'],['table:U','U'],['table:V','V'],['table:K','K']
]);
assert.deepEqual(connected.junctions.get('U').sources,[0,1]);
assert.deepEqual(connected.junctions.get('K').sources,[5]);
assert.equal(tableWiring([['~15:120','W']],slots).junctions.size,0);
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
const low=advance(85,10),rebound=advance(65,10);
assert(rebound.rpm<low.rpm&&rebound.live.i>low.live.i+.1);
const stalled=advance(58,65);
assert(stalled.rpm===0&&stalled.live.i>rebound.live.i);
advance(400,10);
const coast=advance(0,.15);
assert(coast.rpm>0&&coast.rpm<running.rpm&&coast.live.i===0);
assert.equal(advance(0,0,false).rpm,0);
assert.equal(advance(65,8).rpm,0);
assert.equal(advance(58,15).rpm,0);
const sweep=M.lowVoltageSweep(),minimum=sweep.findIndex(([i])=>i===Math.min(...sweep.map(([a])=>a)));
assert(minimum>0&&minimum<sweep.length-1);
assert(sweep.slice(minimum).some(([i])=>i>sweep[minimum][0]+.2));
assert(sweep.every(([i,u],j)=>i>0&&u>=50&&(!j||u<sweep[j-1][1])));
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
  const factors=i.map(([u,amps],j)=>p[j][1]/(Math.sqrt(3)*u*amps));
  assert(factors.every(factor=>factor>0&&factor<1));
  console.log('LAB '+k+' P/(√3UI): '+Math.min(...factors).toFixed(3)+'–'+Math.max(...factors).toFixed(3));
 }
}
if(process.argv.includes('--numeric'))process.exit(0);
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[require('node:os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
const mode=process.argv[2]||'release',out=path.resolve('tmp/mereni-asynchronni');fs.mkdirSync(out,{recursive:true});
const baseURL=pathToFileURL(path.resolve(mode==='phone'?'versions/telefon/web/index.html':'versions/aktualni/web/index.html')).href;
const watch=process.env.QA_WEBKIT==='1';
(async()=>{
const sizes=mode==='phone'?[[390,844],[844,390]]:[[1366,620],[1280,600],[1920,1080]];
for(const [w,h] of sizes.filter(([width])=>!process.env.QA_WIDTH||width===+process.env.QA_WIDTH)){
 const b=watch?await webkit.launch():await chromium.launch({channel:'msedge',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1,acceptDownloads:true});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());
 const f=p.frameLocator('#transformer-frame'),sel=s=>f.locator(s);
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
 await sel('#voltage').fill('400');await sel('#power').click();assert.match(await sel('#mechanical').innerText(),/Volný chod/);
 if(w===1366){
  await sel('#shaftSpeed .katex').waitFor();
  assert.match(await sel('#wireHint').innerText(),/13,63 A/);
  assert(await sel('#save').isDisabled());
  await snap('motor-rozbeh');
  await sel('#save:enabled').waitFor();
  assert.match(await sel('#wireHint').innerText(),/13,63 A.*5,22 A/);
  await snap('motor-ustaleno');
  await sel('#schemaMode').selectOption('aron');
  assert.equal(await sel('#diagram [data-watt-current]').count(),2);
  assert.equal(await sel('#diagram [data-watt-voltage]').count(),2);
  assert.match(await sel('#diagram').textContent(),/[−-]\d+[,.]\d W/);
  await snap('motor-aron-naprazdno');
  await sel('#schemaMode').selectOption('base');
  await sel('#modelExpand').click();await sel('#modelPreview[open]').waitFor();
  await sel('#cut').click();await snap('motor-prohlidka-odkryto');
  await sel('#cut').click();await sel('#modelPreview form button').click();
 }
 await sel('#save').click();await sel('#copyForm[open]').waitFor();const r0=M.noLoad(400),w0=M.aron(r0.u,r0.i,r0.cos);
 for(const [k,v] of Object.entries({u1:r0.u,u2:r0.u,n:Math.round(r0.n),i1:r0.i,i2:r0.i,i3:r0.i,w1:w0[0],w2:w0[1]}))await sel('#copyFields input[data-key='+k+']').fill(String(v));
 await sel('#copyInputs button.strong').click();await sel('#voltage').fill('120');assert(await sel('#save').isDisabled());
 await sel('#power').click();await sel('#method').selectOption('auto');await sel('#voltage').fill('520');await sel('#power').click();await sel('#save').click();
 await sel('#acGraphs').click();assert(await sel('#station').isHidden());assert.equal(await sel('#tbody tr').count(),2);assert.match(await sel('#result').innerText(),/88,0 W/);
 if(w===1366)await snap('motor-grafy');
 const nm=await sel('#tbody tr').count();
 await sel('#labCurves').click();assert.match(await sel('#result').innerText(),/měřeném rozsahu/);
 assert.match(await sel('#chartTitle').innerText(),/^ZČU/);
 assert.match(await sel('#chartSecond').innerText(),/^ZČU/);
 assert.match(await sel('#ledger h2').innerText(),/Protokol simulace/);
 assert.equal(await sel('#chartA [data-low-voltage=true][stroke-dasharray]').count(),1);
 assert.equal(await sel('#charts polyline[data-lab-fit=true]').count(),2);assert.equal(await sel('#charts svg circle').count(),0);
 if(w===1366||w===390)await snap('motor-lab-naprazdno');
 if(w===390)await sel('#charts').screenshot({path:path.join(out,'phone-390-motor-lab-naprazdno-grafy.png')});
 await sel('[data-mode=short]').click();assert.equal(await sel('#charts polyline[data-lab-fit=true]').count(),2);assert.equal(await sel('#charts svg circle').count(),0);
 assert.equal(await sel('#charts [data-low-voltage=true]').count(),0);
 if(w===1366)await snap('motor-lab-nakratko');
 await sel('[data-mode=ratio]').click();assert.equal(await sel('#charts polyline[data-lab-fit=true]').count(),4);assert.match(await sel('#result').innerText(),/převod neurčen/);assert.equal(await sel('#charts svg circle').count(),0);
 if(w===1366||w===390)await snap('motor-lab-prevod');
 await sel('[data-mode=no]').click();await sel('#labCurves').click();assert.equal(await sel('#tbody tr').count(),nm);
 assert(await sel('#charts svg circle').count()>0);
 await sel('#ledgerView [data-view=phases]').click();assert.match(await sel('#thead').innerText(),/W₁/);
 await sel('#ledgerView [data-view=parts]').click();assert.match(await sel('#chartB svg').textContent(),/U₁²/);
 const [download]=await Promise.all([p.waitForEvent('download'),sel('#export').click()]);assert.equal(download.suggestedFilename(),'asynchronni-motor-no.csv');
 await sel('#connectTab').click();await sel('[data-mode=short]').click();await sel('#wireAll').click();assert(await sel('#power').isDisabled());
 await sel('#lock').click();assert.match(await sel('#mechanical').innerText(),/zajištěna/);
 await sel('#voltage').fill(String(M.lockMax));
 const power=sel('#power');
 try{if(w<900)await power.tap();else await power.click()}
 catch(error){
  console.log('Power control on failure',await power.evaluate(b=>{
   const r=b.getBoundingClientRect();
   return {disabled:b.disabled,rect:r.toJSON(),hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id,scrollY:window.scrollY,outerScroll:parent.scrollY,status:document.querySelector('#status').textContent};
  }));
  throw error;
 }
 assert(await sel('#lock').isDisabled());assert(await sel('#voltage').isDisabled());
 const span=await sel('#status').elementHandle();await span.ownerFrame().then(a=>a.waitForFunction(e=>e.textContent.includes('HOLD'),span,{timeout:5500}));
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
 await sel('[data-mode=ratio]').click();await sel('#wireAll').click();await sel('#voltage').fill('400');await sel('#power').click();assert(await sel('#feed').isDisabled());await sel('#save').click();await sel('#power').click();
 await sel('#feed').selectOption('rotor');await sel('#wireAll').click();assert.match(await sel('#diagram').innerText(),/Stator otevřený/);
 for(const u of [160,200,225,250,280]){await sel('#voltage').fill(String(u));if(u===160)await sel('#power').click();await sel('#save').click();}
 if(w===1366||w===390)await snap('motor-prevod-rotor-zapojeni');
 await sel('#acGraphs').click();assert.match(await sel('#result').innerText(),/Převod k = 1,79/);
 for(const id of ['#chartA svg','#chartB svg'])assert(await sel(id).evaluate(x=>x.getBoundingClientRect().height>70));
 if(w===1366||w===390)await snap('motor-prevod');
 assert(await sel('#lab').evaluate(x=>x.scrollWidth<=x.clientWidth+2));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(mode!=='phone'&&w===1366){
  await p.getByRole('button',{name:'Ovládání a výklad'}).click();await p.locator('#module-guide-dialog').waitFor();assert.match(await p.locator('#module-guide-content').innerText(),/vzájemnou reaktancí/);await p.locator('[data-guide-close]').click();
  await p.locator('#import-fullscreen').click();assert(await p.locator('body').evaluate(e=>e.classList.contains('fullscreen')));await p.locator('#import-fullscreen').click();assert.match(await sel('#result').innerText(),/Převod k/);
  await p.locator('[data-child-action=modelToggle]').click();await sel('#modelPreview[open]').waitFor();await sel('#modelPreview form button').click();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS '+mode+' '+w+'×'+h+': trafo první, zapojování, přístroje, tři zkoušky a protokol.');
 }finally{await b.close()}
}
})().catch(err=>{console.error(err);process.exitCode=1;});
