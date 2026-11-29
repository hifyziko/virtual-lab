'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const base='http://127.0.0.1:'+(process.env.REVIEW_TEST_PORT||9393);
const entry=pathToFileURL(path.resolve('versions/aktualni/web/fundamentalni/index.html')).href;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
 const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let serial=0;const pending=new Map(),errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
 if(m.method==='Log.entryAdded' && m.params.entry.level==='error')errors.push(m.params.entry.text);
 if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error')errors.push(JSON.stringify(m.params.args));
 if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};
 const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++serial,{resolve,reject});ws.send(JSON.stringify({id:serial,method,params}));});
 const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const shot=async name=>{const f=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join('tmp','fundamentalni-'+name+'.png'),Buffer.from(f.data,'base64'));};
 async function open(url){await call('Page.navigate',{url});for(let i=0;i<80;i++){if(await ev('location.href==='+JSON.stringify(url)+' && document.readyState==="complete"'))return;await sleep(50);}throw Error(url);}
 try{
 await call('Page.enable');await call('Runtime.enable');await call('Log.enable');
 for(const [width,height] of [[1366,768],[820,620],[1920,1080],[390,844]]){
 await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 await open(entry);const urls=await ev('[...document.querySelectorAll("#catalog a")].map(a=>a.href)');assert.equal(urls.length,10);
 for(const url of urls.slice(0,8)){
 await open(url);const id=new URL(url).searchParams.get('pokus');
 assert.equal(errors.length,0,errors.join('\n'));assert(await ev('document.querySelectorAll("#readings .katex").length>=2'));
 for(const href of await ev('[...document.querySelectorAll("dialog a")].map(a=>a.href).filter(s=>s.startsWith("file:"))'))assert(fs.existsSync(require('node:url').fileURLToPath(href)),href);
 if(width===1366||width===390)await shot(width===390?id+"-mobil":id);
 assert(await ev('[...document.querySelectorAll("main > header,#bench,footer,#first,#second")].every(el=>{const r=el.getBoundingClientRect();return r.left>=-1 && r.top>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1})'));
 const modelBefore=await ev('JSON.stringify(state)');
 await ev('document.getElementById("guide").click()');assert(await ev('document.querySelector("dialog").open && !!document.querySelector("dialog .katex")'));
 assert(await ev('document.querySelector("dialog").scrollWidth <= document.querySelector("dialog").clientWidth+1'),id+' guide overflow at '+width);
 await ev('document.getElementById("close").click()');assert.equal(await ev('JSON.stringify(state)'),modelBefore);
 const ms=await ev('(()=>{const t=performance.now();for(const el of document.querySelectorAll("#controls input,#controls select")){for(const v of el.options?[0,el.options.length-1]:[el.min,el.max]){el.value=v;el.dispatchEvent(new Event("input"));}}return performance.now()-t})()');
 assert(await ev('![...document.querySelectorAll("svg *")].some(el=>[...el.attributes].some(a=>/NaN|Infinity/.test(a.value)))'));
 if(await ev('!!document.getElementById("step")')){
 const before=await ev('document.getElementById("first").innerHTML');await ev('document.getElementById("step").click()');assert.notEqual(await ev('document.getElementById("first").innerHTML'),before);
 await ev('document.getElementById("play").click()');await sleep(280);await ev('document.getElementById("play").click();document.getElementById("reset").click()');}
 assert.equal(errors.length,0,errors.join('\n'));console.log(width,id,Math.round(ms)+' ms for endpoints');
 await ev('document.getElementById("back").click()');await sleep(60);assert.equal(await ev('document.querySelectorAll("#catalog a").length'),10);
 }
 }
 }finally{ws.close();await fetch(base+'/json/close/'+tab.id);}
})().catch(e=>{console.error(e);process.exitCode=1;});
