// DOM-contract smoke test without launching a browser. Layout is not measured.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'stability.html'),'utf8'),nodes=new Map();
function node(id){if(!nodes.has(id))nodes.set(id,{id,value:'',dataset:{},style:{setProperty(k,v){this[k]=v;}},innerHTML:'',textContent:'',checked:false,events:{},attributes:{},setAttribute(k,v){this.attributes[k]=v;},classList:{toggle(){}},querySelector(selector){return selector==='.katex'&&this.innerHTML.includes('class="katex"')?{}:null;},querySelectorAll(){return [];},addEventListener(type,fn){this.events[type]=fn;},showModal(){this.open=true;},close(){this.open=false;}});return nodes.get(id);}
for(const m of html.matchAll(/<\w+\b[^>]*\bid="([^"]+)"[^>]*>/g)){const el=node(m[1]);el.value=m[0].match(/\bvalue="([^"]*)"/)?.[1]??'';el.checked=/\bchecked\b/.test(m[0]);}
const staticMath=[...html.matchAll(/data-tex="([^"]*)"/g)].map((m,i)=>{const el=node('math'+i);el.dataset.tex=m[1];return el;});
const presets=['free','caseB','damped','loss'].map(name=>{const el=node(name);el.dataset.preset=name;return el;});let tick;
const context={console,addEventListener(){},NodeFilter:{SHOW_TEXT:4},document:{compatMode:"CSS1Compat",hidden:false,documentElement:{hasAttribute:()=>false},getElementById:node,querySelector:()=>node('main'),querySelectorAll:s=>s==='[data-tex]'?staticMath:s==='[data-preset]'?presets:[],createTreeWalker:()=>({nextNode:()=>null}),addEventListener(){}},requestAnimationFrame:fn=>{tick=fn;}};context.window=context;
vm.createContext(context);for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],context);
function checkMath(){for(const el of nodes.values())assert(!el.innerHTML.includes('katex-error'),'Invalid KaTeX in '+el.id);for(const id of ['machine','power','history']){assert(node(id).innerHTML.includes('<path'));assert(!/NaN|Infinity/.test(node(id).innerHTML));}for(const el of staticMath)assert(el.innerHTML.includes('class="katex"'));}
checkMath();assert.equal(context.syncStabilityState().t,0);assert(node('betaValue').innerHTML.includes('class="katex"'));
const toggleInduction=value=>{node('induction').checked=value;node('induction').onchange({target:node('induction')});checkMath();};
assert(context.syncStabilityState().parameters.induction);
const near=(actual,expected,tol=1e-8)=>assert(Math.abs(actual-expected)<tol,actual+' vs '+expected);
for(const [id,p1,k,dp,beta,peak] of [['free',.5,1,.1,47.24289423,59.26273374],['caseB',1,1.5492021609570212,.02,73.08504501,75.25474103],['free',.5,1,.1,47.24289423,59.26273374]]){
 node(id).onclick();checkMath();
 const initial=context.syncStabilityState();
 near(initial.t,0);near(initial.ut,1);near(initial.ib,k);near(initial.pm,p1);near(initial.parameters.dp,dp);
 near(initial.b*180/Math.PI,beta);near(initial.parameters.H,5);near(initial.parameters.D,0);
 assert(node('terminalVoltage').innerHTML.includes('katex'));
 node('swingPeak').onclick();checkMath();
 near(context.syncStabilityState().b*180/Math.PI,peak,1e-6);
 const atPeak=context.syncStabilityState();
 assert(!node('settled').disabled&&atPeak.settledTime>12);
 assert(node('power').innerHTML.includes('data-curve="current"')&&!node('power').innerHTML.includes('data-curve="flux"'));
 assert(!html.includes('id="showFlux"'));
 assert.equal((node('power').innerHTML.match(/data-curve="/g)||[]).length,1);
 near(context.SyncStability.staticPower(atPeak.ib,atPeak.b),atPeak.pe);
 near(context.SyncStability.staticLimit(atPeak.ib).pe,id==='free'?.804977:1.070385,1e-6);
 near(atPeak.pe,id==='free'?.697438:1.038215,1e-6);
 node('time').value='12';node('time').oninput();checkMath();
 assert(!node('status').textContent.includes('Ustálený'));
 node('settled').onclick();checkMath();
 const end=context.syncStabilityState();
 assert(end.t===end.end&&end.t>=end.settledTime&&end.end<=120);
 near(end.ib,k,.001);
 near(end.b*180/Math.PI,id==='free'?62.2056054:77.6320207,.058);
 assert(node('status').textContent.includes('Ustálený'));
 assert(node('power').innerHTML.includes('data-operating-point="true"'),'Slow drift must be in the detail view');
 assert.equal(node('areaPhase').textContent,'Ustáleno');
 assert(node('gainPicture').innerHTML.includes('data-first-lobe="1"'));
 assert(node('brakePicture').innerHTML.includes('data-first-lobe="2"'));
 assert(node('power').innerHTML.includes('data-chart-underlight="power-window-power"'));
 assert(node('history').innerHTML.includes('data-chart-underlight="rotor-speed"'));
 assert(node('history').innerHTML.includes('data-chart-underlight="field-change"'));
 node('reset').onclick();
}
assert(!node('power').innerHTML.includes('data-area-preview'));
assert(/id="dp"[^>]*step="\.001"/.test(html));
node('time').value='1.18';node('time').oninput();
for(const dp of [.001,.099,.100,.101,.128,.129,.8]){
 node('dp').value=String(dp);node('dp').events.input({target:node('dp')});checkMath();
 const state=context.syncStabilityState();
 near(state.t,1.18);near(state.parameters.dp,dp);near(state.pm,.5+dp);
 assert.equal(node('dp').attributes['aria-valuetext'],dp.toFixed(3).replace('.',','));
}
node('free').onclick();
const areaPaths=()=>[...node('power').innerHTML.matchAll(/data-area-active="(\d)" d="([^"]+)"/g)].map(m=>m[2]);
assert.deepEqual(areaPaths(),[]);
const availablePaths=()=>[...node('power').innerHTML.matchAll(/data-available="(\d)" d="([^"]+)"/g)].map(m=>m[2]);
const referenceAreas=availablePaths();
assert.equal(referenceAreas.length,2);
assert(!html.includes('data-reference="transient"'));
assert(!html.match(/id="liveLegend"[^\n]*Počáteční přechodová/));
assert(html.includes('Která křivka prochází bodem zásahu?'));
// With a large input change, I_b can push the ascending crossing to the
// left of the starting angle. The stored work still has both contributions.
const availableIds=()=>[...node('power').innerHTML.matchAll(/data-available="(\d)"/g)].map(m=>m[1]);
node('dp').value='.40';node('dp').events.input();
assert.deepEqual(availableIds(),['1']);
node('swingPeak').onclick();
assert.deepEqual(availableIds(),['2']);
assert.equal(areaPaths().length,2);
near(context.syncStabilityState().lossTime,7.826);
const timeStep=+html.match(/id="time"[^>]*step="([^"]+)"/)[1];
near(node('time').max/timeStep,Math.round(node('time').max/timeStep));
node('time').value=node('time').max;node('time').oninput();
assert.equal(node('status').textContent,'Ztráta synchronismu');
assert.equal(node('areaPhase').textContent,'Prokluz');
node('free').onclick();
assert.deepEqual(availablePaths(),referenceAreas);
assert(node('power').innerHTML.includes('data-first-turn'));
assert(!html.includes('id="firstPicture"')&&!html.includes('detail-lens'));
assert.equal(node('areaOne').style['--progress'],'0.000%');
assert.equal(node('areaTwo').style['--progress'],'0.000%');
assert.equal(node('areaPhase').textContent,'Před skokem');
assert(/id="detailCurve"[^>]*>Detail<\/button>/.test(html));
node('graphView').onclick();
const fullAreas=areaPaths();
assert.equal(fullAreas.length,2);
assert(!node('power').innerHTML.includes('area-symbol'));
node('graphView').onclick();assert.deepEqual(areaPaths(),[]);
node('time').value='1.12';node('time').oninput();
assert.equal(areaPaths().length,1);
node('time').value='1.32';node('time').oninput();
assert.equal(areaPaths().length,2);
assert.notDeepEqual(areaPaths(),fullAreas);
node('time').value='1.72';node('time').oninput();
assert.deepEqual(areaPaths(),fullAreas);
assert.notDeepEqual(availablePaths(),referenceAreas);
node('reset').onclick();assert.deepEqual(availablePaths(),referenceAreas);
node('time').value='1.72';node('time').oninput();
node('detailCurve').onclick();assert.equal(context.syncStabilityState().t,1.72);
assert.equal(node('detailCurve').attributes['aria-pressed'],'true');
assert.equal((node('power').innerHTML.match(/data-area-active/g)||[]).length,2);
node('graphView').onclick();
for(const [id,n] of [['explainOne',1],['explainTwo',2],['compareAreas',3]]){
 node(id).onclick();checkMath();assert.equal(node(id).attributes['aria-pressed'],'true');
 assert.equal((node('power').innerHTML.match(/data-area-active/g)||[]).length,2);
 assert.equal((node('power').innerHTML.match(/fill-opacity=".19"/g)||[]).length,n===3?0:1);
 assert(!context.syncStabilityState().playing);
}
node('graphView').onclick();
node('reset').onclick();
const inspectTime=value=>{node('time').value=value;node('time').oninput();checkMath();};
node('swingPeak').onclick();
const firstPath=()=>node('power').innerHTML.match(/data-first-path="true"[^>]*><path d="([^"]+)"/)?.[1];
const departure=firstPath();
assert(departure);
const position=tag=>node('power').innerHTML.match(new RegExp(tag+'="true" cx="([^"]+)" cy="([^"]+)"')).slice(1).map(n=>(+n).toFixed(2)).join(' ');
assert(departure.startsWith('M'+position('data-initial-point')+'L'));
assert(departure.endsWith('L'+position('data-operating-point')));
const detailAreas=areaPaths(),amounts=()=>['areaOne','areaTwo'].map(id=>node(id).innerHTML);
const initialAmounts=amounts();
for(const [time,way] of [[.5,''],[1.13,'forward'],[1.40,'forward'],[1.56,'return'],[1.94,'return'],[2.19,'forward'],[1.13,'forward']]){
 inspectTime(time);
 assert.equal(node('areaPhase').dataset.way,way);
 if(time>=1.53){
  assert.deepEqual(areaPaths(),detailAreas);
  assert.deepEqual(amounts(),initialAmounts);
 }else{
  assert.notDeepEqual(areaPaths(),detailAreas);
  assert.notDeepEqual(amounts(),initialAmounts);
  assert.equal(areaPaths().length,time<1?0:time<1.3?1:2);
 }
 if(time<1)assert.equal(firstPath(),undefined);
 else if(time<1.52){
  assert.notEqual(firstPath(),departure);
  assert(firstPath().endsWith('L'+position('data-operating-point')));
 }else assert.equal(firstPath(),departure);
 if(time===2.19)assert(node('power').innerHTML.includes('data-return-trail'));
}
node('swingPeak').onclick();
assert.equal(node('areaOne').style['--progress'],'100.000%');
assert.deepEqual(areaPaths(),detailAreas);
node('reset').onclick();
assert(node('power').innerHTML.includes('data-reference="initial"'));
assert(node('history').innerHTML.includes('data-field-current'));
assert(!node('fieldValues').hidden&&!node('swingPeak').disabled);
node('loss').onclick();node('time').value='1.37';node('time').oninput();checkMath();
const live=context.syncStabilityState();
near(live.ib,1.234622,1e-6);near(live.pe,.729293,1e-6);assert.equal(live.lossTime,null);
assert(node('power').innerHTML.includes('data-field-trail'));
assert(node('fieldDelta').innerHTML.includes('katex'));
node('graphView').onclick();checkMath();
assert(!node('induction').disabled&&!node('fieldValues').hidden);
assert.equal(context.syncStabilityState().t,live.t);
assert(node('power').innerHTML.includes('data-field-trail'));
assert(node('power').innerHTML.includes('data-equality'));
assert(!html.includes('id="halfCurve"')&&!html.includes('id="wholeCurve"'));
function checkRange(active){
 assert.equal(node('detailCurve').textContent,active==='halfCurve'?'Detail':'Přehled');
 assert.equal(node('detailCurve').attributes['aria-pressed'],String(active!=='halfCurve'));
 checkMath();
}
checkRange('detailCurve');
const firstArea=node('areaOne').innerHTML;
// The rendered SVG can be scaled by the lesson host. The focal point is
// specified in client pixels while the plot uses its logical viewBox.
const chart=node('power');
chart.getBoundingClientRect=()=>({left:25,top:40,width:430,height:170});
const atMarker=()=>{
 const dot=chart.innerHTML.match(/data-operating-point="true" cx="([^"]+)" cy="([^"]+)"/);
 return [+dot[1],+dot[2]];
};
const wheel=(x,y,deltaY,extra={})=>{
 let handled=false;
 chart.events.wheel({clientX:25+x/2,clientY:40+y/2,deltaY,deltaMode:0,preventDefault(){handled=true;},...extra});
 return handled;
};
function requestRange(id){
 if(node('detailCurve').textContent!=='Detail')node('detailCurve').onclick();
 if(id==='detailCurve')node('detailCurve').onclick();
 if(id==='wholeCurve')for(let i=0;i<4;i++)assert(wheel(190,92,3,{deltaMode:2}));
 checkRange(id);
}
const beforeZoom=chart.innerHTML,[anchorX,anchorY]=atMarker();
assert(!wheel(3,3,-100));
assert(!wheel(anchorX,anchorY,-100,{ctrlKey:true}));
assert.equal(chart.innerHTML,beforeZoom);
assert(wheel(anchorX,anchorY,-100));
assert.notEqual(chart.innerHTML,beforeZoom);
const [fixedX,fixedY]=atMarker();
assert(Math.hypot(anchorX-fixedX,anchorY-fixedY)<1e-8);
assert.equal(context.syncStabilityState().t,live.t);
assert.equal(node('areaOne').innerHTML,firstArea);
const zoomed=chart.innerHTML;
node('graphView').onclick();node('graphView').onclick();
assert.equal(chart.innerHTML,zoomed);
assert(wheel(anchorX,anchorY,100));
assert(Math.abs(atMarker()[0]-anchorX)<1e-8);
for(let i=0;i<20;i++)wheel(anchorX,anchorY,-3,{deltaMode:2});
checkMath();
for(let i=0;i<30;i++)wheel(anchorX,anchorY,3,{deltaMode:2});
checkRange('wholeCurve');
chart.events.dblclick();
assert.equal(chart.innerHTML,beforeZoom);
checkRange('detailCurve');
for(const id of ['halfCurve','wholeCurve','wholeCurve','detailCurve']){
 requestRange(id);
 assert.equal(context.syncStabilityState().t,live.t);
 assert.equal(node('areaOne').innerHTML,firstArea);
}
node('swingPeak').onclick();checkMath();
assert(Math.abs(context.syncStabilityState().v)<1e-10);
assert.equal(node('areaPhase').textContent,'První obrat');
assert.equal((node('power').innerHTML.match(/data-area-active/g)||[]).length,2);
node('time').value='1.37';node('time').oninput();
assert.equal((node('power').innerHTML.match(/data-area-active/g)||[]).length,2);
node('graphView').onclick();assert(!node('induction').disabled);
assert.equal(context.syncStabilityState().ib,live.ib);
toggleInduction(false);
assert.equal(context.syncStabilityState().t,1.37);assert.equal(context.syncStabilityState().ib,1);
assert(node('fieldDelta').hidden&&node('fieldLinkage').hidden&&!node('fieldCurrent').hidden&&!node('terminalVoltage').hidden);
assert(context.syncStabilityState().lossTime>1.37);
assert(!node('history').innerHTML.includes('data-field-current'));
toggleInduction(true);
assert.equal(context.syncStabilityState().ib,live.ib);
toggleInduction(false);node('free').onclick();
assert(node('settled').disabled);
node('time').value=node('time').max;node('time').oninput();assert.equal(node('status').textContent,'Netlumené kývání');
node('reset').onclick();
assert.equal(areaPaths().length,0,'No first-swing work before the step');
node('power').clientWidth=1440;node('power').clientHeight=430;node('history').clientWidth=890;node('history').clientHeight=310;
node('graphView').onclick();assert.equal(node('power').attributes.viewBox,'0 0 1440 430');assert.equal(node('history').attributes.viewBox,'0 0 890 310');assert(context.syncStabilityState().graphView);assert.equal(node('graphView').attributes['aria-pressed'],'true');checkMath();
node('graphView').onclick();assert(!context.syncStabilityState().graphView);assert.equal(context.syncStabilityState().t,0);
node('damper').checked=true;node('damper').onchange();assert.equal(context.syncStabilityState().parameters.D,20);assert(node('machine').innerHTML.includes('damper-slot'));assert.equal(node('D').disabled,false);checkMath();
node('damper').checked=false;node('damper').onchange();assert.equal(context.syncStabilityState().parameters.D,0);assert(!node('machine').innerHTML.includes('damper-slot'));assert.equal(node('D').disabled,true);
node('start').onclick();assert.equal(context.syncStabilityState().t,0);tick(100);tick(150);
assert(context.syncStabilityState().playing);near(context.syncStabilityState().t,.05);
near(context.syncStabilityState().pm,.5);assert.equal(node('areaPhase').textContent,'Před skokem');
const moving=context.syncStabilityState().t;
node('graphView').onclick();tick(200);tick(250);
assert(context.syncStabilityState().playing&&context.syncStabilityState().t>moving);
node('graphView').onclick();assert(context.syncStabilityState().playing);
node('pause').onclick();assert(!context.syncStabilityState().playing);
node('time').value='1.4';node('time').oninput();assert.equal(context.syncStabilityState().t,1.4);checkMath();
node('damped').onclick();assert.equal(context.syncStabilityState().parameters.D,20);assert.equal(context.syncStabilityState().t,0);
node('time').value='12';node('time').oninput();assert(node('status').textContent.includes('Ustálený'));checkMath();
node('loss').onclick();node('time').value='2.9';node('time').oninput();assert.equal(node('status').textContent,'Ztráta synchronismu');checkMath();
assert.equal(context.syncStabilityState().parameters.k,1);
assert(node('reference').hidden);
const activeFills=()=>[...node('power').innerHTML.matchAll(/data-area-active="([123])"/g)].map(m=>m[1]);
assert.deepEqual(activeFills(),['1','2'],'Comparison ends at the second intersection even after loss of synchronism');
assert(node('areaOne').innerHTML.includes('0256'));
assert(node('areaTwo').innerHTML.includes('0134'));
const setExcitation=k=>{node('k').value=String(k);node('k').events.input({target:node('k')});checkMath();};
setExcitation(1.1982);
assert.equal(node('k').value,'1.2');
const excited=context.syncStabilityState();
assert.equal(excited.t,2.9);
assert.equal(excited.lossTime,null);
assert.deepEqual(activeFills(),['1','2']);
assert(Math.abs(excited.pm-.64)<1e-10);
assert(Math.abs(excited.pe-context.SyncStability.staticPower(1.2,excited.b))<1e-10);
assert(!node('reference').hidden);
assert(node('power').innerHTML.includes('data-reference="100"'));
assert.equal(node('k').attributes['aria-valuetext'],'120 %');
node('graphView').onclick();checkMath();
setExcitation(.9);assert.equal(context.syncStabilityState().peak,null);
assert(!node('power').innerHTML.includes('data-first-turn'));
assert(!node('power').innerHTML.includes('data-available="2"'));
assert.deepEqual(activeFills(),['1']);assert(node('explainTwo').disabled&&node('compareAreas').disabled);
node('p1').value='.2';node('p1').events.input();setExcitation(.5);assert.equal(node('p1').max,'0.33');
node('free').onclick();assert.equal(context.syncStabilityState().parameters.k,1);
assert(node('reference').hidden);assert(!node('power').innerHTML.includes('data-reference="100"'));
node('p1').value='.6';node('p1').events.input();const kMin=+node('k').min;
assert(context.SyncStability.staticLimit(kMin).pe>.6&&context.SyncStability.staticLimit(kMin-.01).pe<=.6);
setExcitation(1.5);node('graphView').onclick();node('damped').onclick();
node('reset').onclick();assert.equal(context.syncStabilityState().t,0);node('dp').value='0';node('dp').events.input();node('time').value='2';node('time').oninput();assert.equal(context.syncStabilityState().v,0);checkMath();
assert(!node('detailCurve').disabled);
requestRange('halfCurve');
assert.deepEqual(availablePaths(),[]);
assert(!node('power').innerHTML.includes('data-first-turn'));
assert(node('detailCurve').disabled&&node('swingPeak').disabled&&node('settled').disabled);
assert(node('explainOne').disabled&&node('explainTwo').disabled&&node('compareAreas').disabled);
requestRange('wholeCurve');
assert(!node('power').innerHTML.includes('data-area-preview'));
// The rotor can pass 360 degrees before completing a slip from its initial angle.
node('loss').onclick();
node('dp').value='.8';node('dp').events.input();
for(const dynamic of [false,true]){
 toggleInduction(dynamic);checkRange('wholeCurve');
 node('time').value=node('time').max;node('time').oninput();checkMath();
 const now=context.syncStabilityState();
 assert(now.b>2*Math.PI);
 const x=+node('power').innerHTML.match(/data-operating-point="true" cx="([^"]+)"/)[1];
 assert(Math.abs(x-(76+(now.b/(2*Math.PI)-1)*(1440-76-72)))<1e-8);
 assert(!node('explanation').textContent.includes('Přepněte'));
 requestRange('halfCurve');
 assert(!node('power').innerHTML.includes('data-operating-point'));
 requestRange('wholeCurve');assert.equal(context.syncStabilityState().b,now.b);
}
// Compare the rendered grid strokes, not just the requested range name.
// In each mode the initial operating point must stay on the same pixel.
node('free').onclick();
const gridLines=id=>[...node(id).innerHTML.matchAll(/<path d="([^"]+)" fill="none" stroke="#(?:e1e9e5|99acb1)"/g)].map(m=>m[1]);
const referenceFrame=()=>[gridLines('power'),gridLines('history'),...atMarker(),node('time').max];
for(const range of ['halfCurve','detailCurve','wholeCurve']){
 requestRange(range);
 const before=referenceFrame();
 assert(before[0].length>4&&before[1].length>4);
 toggleInduction(false);assert.deepEqual(referenceFrame(),before);
 toggleInduction(true);assert.deepEqual(referenceFrame(),before);
}
requestRange('detailCurve');
node('start').onclick();
tick(1000);for(let n=1;n<20;n++)tick(1000+n*50);
near(context.syncStabilityState().t,.95);near(context.syncStabilityState().pm,.5);
tick(2000);tick(2050);
near(context.syncStabilityState().pm,.6);
const instant=context.syncStabilityState().t;
toggleInduction(false);
assert(context.syncStabilityState().playing);near(context.syncStabilityState().t,instant);
toggleInduction(true);
assert(context.syncStabilityState().playing);near(context.syncStabilityState().t,instant);
// All presets and controls keep both plot frames until the user requests a fit.
const currentFrames=()=>[gridLines('power'),gridLines('history')];
const originalFrames=currentFrames();
for(const name of ['free','caseB','loss','damped']){
 node(name).onclick();assert.deepEqual(currentFrames(),originalFrames);
}
for(const [id,value] of [['H',3],['D',16],['dp',.31],['p1',.58],['k',1.95],['dp',0],['dp',.22]]){
 node(id).value=value;node(id).events.input({target:node(id)});assert.deepEqual(currentFrames(),originalFrames);
}
node('fitAxes').onclick();
const fittedFrames=currentFrames();
assert.notDeepEqual(fittedFrames,originalFrames);
const hist=node('history');
hist.getBoundingClientRect=()=>({left:0,top:0,width:890,height:310});
let handledTime=false;
hist.events.wheel({deltaY:-350,deltaMode:0,clientX:351,preventDefault(){handledTime=true;}});
assert(handledTime);
const zoomedTime=currentFrames();
assert.notDeepEqual(fittedFrames[1],zoomedTime[1]);
assert.deepEqual(fittedFrames[0],zoomedTime[0]);
node('free').onclick();assert.deepEqual(currentFrames(),zoomedTime);
hist.events.dblclick();assert.deepEqual(currentFrames(),fittedFrames);
node('help').onclick();assert(node('theory').open);node('closeHelp').onclick();assert(!node('theory').open);
console.log('PASS DOM contract: single graph, detail/overview toggle, available areas follow the blue curve, first-turn marker, underlight, S1 and S2 comparisons, first-swing areas grow then hold, full comparison in explanation, delayed step, locked axes across parameters, explicit fit and time zoom, one current-dependent curve and its amplitude at first reversal, settling, start, pause, timeline, cursor zoom and reset, three angle ranges, pole slip, presets, excitation, field current, reset, zero step, explanation dialog, finite SVG and real KaTeX rendering. No browser or visual layout test performed.');
