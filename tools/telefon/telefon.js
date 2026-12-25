(()=>{
'use strict';
const app=document.getElementById('app'),frames=new WeakMap();
if(!app)return;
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

/* One always-visible scroll handle for mobile lessons, including iframe lessons.
   The separate touch lane avoids stealing rotor, plot and 3D gestures. */
(()=>{
'use strict';
const app=document.getElementById('app');
// An embedded same-origin theory page is controlled by its host.
// In a file:// isolated frame, the page gets its own rail instead.
if(window!==window.top){try{if(window.parent.document.getElementById('app'))return;}catch{}}
const media=window.phoneMedia||matchMedia('(max-width:700px), (max-width:980px) and (max-height:540px)'+(navigator.maxTouchPoints>0?'':' and (pointer:coarse)'));
const root=document.documentElement;
const style=document.createElement('style');style.textContent=String.raw`
/* Keep a dedicated 18 px mobile gutter, without covering controls or altering PC. */
html.phone-scroll-page body #app#app {width:calc(100% - 18px)!important;max-width:calc(100% - 18px)!important;margin-left:0!important;margin-right:18px!important}
html.phone-scroll-page:not(:has(#app)) body {box-sizing:border-box!important;padding-inline-end:18px!important}
#phone-scroll-rail[hidden]{display:none!important}
#phone-scroll-rail{position:fixed;inset-block:8px;right:0;width:18px;z-index:1000;touch-action:none;user-select:none;-webkit-user-select:none;cursor:ns-resize;box-sizing:border-box}
#phone-scroll-rail::before{content:"";position:absolute;inset:0 6px;border-radius:4px;background:#d1dedb}
#phone-scroll-rail>.phone-scroll-thumb{position:absolute;top:0;left:4px;right:4px;min-height:0;border-radius:8px;background:#407d71;box-shadow:0 0 0 1px #fff9;pointer-events:none}
#phone-scroll-rail:focus-visible{outline:2px solid #007c69;outline-offset:-2px}
html:not(.phone-scroll-page) #phone-scroll-rail{display:none!important}
`;document.head.append(style);
const rail=document.createElement('div'),thumb=document.createElement('div');
rail.id='phone-scroll-rail';rail.hidden=true;
rail.setAttribute('role','scrollbar');rail.setAttribute('aria-label','Svislý posuvník modulu');
rail.setAttribute('aria-orientation','vertical');rail.setAttribute('aria-valuemin','0');rail.tabIndex=0;
if(app)rail.setAttribute('aria-controls','app');
thumb.className='phone-scroll-thumb';rail.append(thumb);document.body.append(rail);
let doc=null,scroller=null,observers=[],pending=0,drag=null;
const schedule=()=>{if(!pending)pending=requestAnimationFrame(refresh)};
function clearBinding(){for(const release of observers)release();observers=[];doc=null;scroller=null}
function bind(next){
 if(doc===next)return;
 clearBinding();doc=next;scroller=next?.scrollingElement||null;
 if(!scroller)return;
 const win=doc.defaultView;
 function listen(el,name){if(!el)return;el.addEventListener(name,schedule,{passive:true});observers.push(()=>el.removeEventListener(name,schedule))}
 listen(win,'scroll');listen(win,'resize');listen(doc,'change');listen(doc,'input');listen(doc,'click');
 const ro=new ResizeObserver(schedule);
 for(const el of [doc.documentElement,doc.body,doc.querySelector('#app,main,#lab')])if(el)ro.observe(el);
 observers.push(()=>ro.disconnect());
}
function target(){
 if(!media.matches)return null;
 if(!app)return root.classList.contains('telefon')?document:null;
 if(!app.matches('.fusion-module-host')&&!app.querySelector(':scope>.workspace,:scope>.modulehead,iframe.fusion-module-frame,iframe.transformer-frame'))return null;
 const frame=app.querySelector('iframe.fusion-module-frame,iframe.transformer-frame');
 if(frame){
  try{const child=frame.contentDocument,s=child?.scrollingElement;
   if(s&&child.body?.firstElementChild)return child;
   if(!child&&frame.getAttribute('src')&&!frame.hasAttribute('srcdoc'))return null;
  }catch{return null}
 }
 return document;
}
function metrics(){const track=rail.clientHeight,view=scroller?.clientHeight||0,total=scroller?.scrollHeight||0;
 const max=Math.max(0,total-view),size=Math.min(track,Math.max(44,track*view/Math.max(1,total)));
 return {max,size,travel:Math.max(0,track-size)};
}
function refresh(){
 pending=0;
 const next=target();
 const active=!!next;
 root.classList.toggle('phone-scroll-page',active);
 // The class reserves a stable lane; read height after the width change.
 bind(target());
 const m=metrics();
 const modal=!!document.querySelector('dialog[open]')||!!doc?.querySelector('dialog[open]');
 rail.hidden=!active||m.max<=2||modal;
 if(rail.hidden){drag=null;return}
 const {max,size,travel}=metrics();
 const y=Math.min(max,Math.max(0,scroller.scrollTop));
 thumb.style.height=size+'px';thumb.style.transform='translateY('+travel*y/max+'px)';
 rail.setAttribute('aria-valuemax',String(Math.round(max)));rail.setAttribute('aria-valuenow',String(Math.round(y)));
}
function move(clientY,offset){
 if(!scroller)return;
 const {max,travel}=metrics(),top=rail.getBoundingClientRect().top;
 if(travel<=0)return;
 scroller.scrollTo({top:Math.max(0,Math.min(max,(clientY-top-offset)/travel*max)),behavior:'instant'});schedule();
}
rail.addEventListener('pointerdown',e=>{
 if(e.button!==0||rail.hidden)return;
 e.preventDefault();e.stopPropagation();
 const box=thumb.getBoundingClientRect(),size=metrics().size;
 const offset=e.clientY>=box.top&&e.clientY<=box.bottom?e.clientY-box.top:size/2;
 drag={id:e.pointerId,offset};
 rail.setPointerCapture(e.pointerId);move(e.clientY,offset);
});
rail.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){e.preventDefault();move(e.clientY,drag.offset)}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null});
rail.addEventListener('keydown',e=>{
 if(!scroller)return;
 const max=metrics().max,now=scroller.scrollTop,page=scroller.clientHeight*.85;
 const positions={Home:0,End:max,ArrowUp:now-50,ArrowDown:now+50,PageUp:now-page,PageDown:now+page};
 if(Object.hasOwn(positions,e.key)){e.preventDefault();scroller.scrollTo({top:Math.max(0,Math.min(max,positions[e.key])),behavior:'instant'});schedule()}
});
const ro=new ResizeObserver(schedule);ro.observe(root);if(app)ro.observe(app);
if(app){new MutationObserver(schedule).observe(app,{childList:true});app.addEventListener('load',schedule,true)}
addEventListener('resize',schedule);addEventListener('hashchange',()=>{clearBinding();schedule()});
addEventListener('load',schedule);media.addEventListener('change',schedule);
window.visualViewport?.addEventListener('resize',schedule);
schedule();
})();
