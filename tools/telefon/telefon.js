(()=>{
'use strict';
const app=document.getElementById('app'),frames=new WeakMap();
function prepare(frame){
 if(!phoneMedia.matches||!frame?.isConnected)return;
 let doc;try{doc=frame.contentDocument}catch{return}
 if(!doc?.body?.firstElementChild||doc.readyState==='loading')return;
 const id=location.hash.slice(1);
 if(frames.get(frame)===doc)return;
 frames.set(frame,doc);
 doc.documentElement.classList.add('telefon');
 if(frame.matches('.transformer-frame'))window.phoneImported?.(doc,id,frame);
 else if(/^fu\d/.test(id))window.phoneFusion?.(doc,id,frame);
 else window.phoneLesson?.(doc,id,frame);
 frame.contentWindow?.dispatchEvent(new frame.contentWindow.Event('resize'));
}
function update(){if(phoneMedia.matches)for(const frame of app.querySelectorAll('iframe'))prepare(frame)}
app.addEventListener('load',e=>{if(e.target instanceof HTMLIFrameElement)prepare(e.target)},true);
new MutationObserver(update).observe(app,{childList:true});
phoneMedia.addEventListener('change',()=>{document.documentElement.classList.toggle('telefon',phoneMedia.matches);if(app.querySelector('iframe'))Lab.route();else window.fitWindingModule?.()});
addEventListener('hashchange',()=>{if(phoneMedia.matches&&Lab.modules.has(location.hash.slice(1)))scrollTo(0,0)});
addEventListener('load',update);requestAnimationFrame(update);
})();
