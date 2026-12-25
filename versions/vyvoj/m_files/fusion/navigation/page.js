/* Also usable when a gallery or experiment is opened directly. */
(()=>{'use strict';
 const shortLesson=()=>innerHeight<=800;
 const textScale=()=>{
  document.documentElement.toggleAttribute('data-compact-lesson',innerWidth<=1440 || shortLesson());
  let growth=1;
  try{growth=window.parent.moduleTextGrowth?.()||1;}catch{}
  document.documentElement.style.setProperty('--lesson-screen-growth',String(growth));
 };
 textScale();
 addEventListener('resize',textScale);
 const id=document.body.dataset.fusionPage;
 // These responsive pages share a host, even when a local renderer supplies
 // its own drawing scale (fusion, mathematics and power electronics).
 const main=document.querySelector('body[data-fusion-page] > main');
 const compactProperties=['width','max-width','min-width'];
 let savedFrame,hostFrameWidth=null;
 const fitLaptopFrame=()=>{
  const root=document.documentElement;
  let profile;
  try{if(parent!==window)profile=parent.compactModuleFrame?.();}catch{
   if(hostFrameWidth!==null)profile={pixels:hostFrameWidth};
  }
  // A diagnostic below a fixed control strip needs the existing compact
  // arrangement on short desktops even when the host still fits at full width.
  const shortStrip=main?.hasAttribute('data-compact-on-short-screen')&&innerWidth>=851&&shortLesson();
  root.toggleAttribute('data-compact-frame',!!profile||!!shortStrip);
  // Match the inverter workspace while keeping each renderer's own scale.
  if(!profile&&innerWidth>=851&&!document.body.dataset.lesson&&id!=='em08-stridac'){
   profile={pixels:innerWidth-20};
  }
  if(!profile||!main){
   root.style.removeProperty('--compact-frame-width');
   if(savedFrame){for(const [key,value,priority] of savedFrame){if(value)main.style.setProperty(key,value,priority);else main.style.removeProperty(key);}savedFrame=null;}
   return;
  }
  root.style.setProperty('--compact-frame-width',profile.pixels+'px');
  // Older pages set their own complete shell width in late, important rules.
  // Own only these three properties while the common compact host is active.
  savedFrame??=compactProperties.map(key=>[key,main.style.getPropertyValue(key),main.style.getPropertyPriority(key)]);
  main.style.setProperty('width','calc(var(--compact-frame-width) / var(--module-scene-scale,1))','important');
  main.style.setProperty('max-width','none','important');
  main.style.setProperty('min-width','0','important');
 };
 // Standalone file lessons may be isolated from their file host. Accept
 // only a bounded frame width from the actual parent, never a command.
 addEventListener('message',e=>{
  if(parent===window||e.source!==parent||e.data?.type!=='virtual-lab:compact-frame')return;
  const width=e.data.width;
  if(width!==null&&(!Number.isFinite(width)||width<100||width>Math.min(innerWidth,1440)))return;
  if(hostFrameWidth===width)return;
  hostFrameWidth=width;fitLaptopFrame();dispatchEvent(new Event('resize'));
 });
 fitLaptopFrame();
 addEventListener('resize',fitLaptopFrame);
 addEventListener('load',fitLaptopFrame);
 // Fusion lessons share one outer drawing frame. Local layout scripts may
 // still set their own fit variables; they must not move the section frame.
 if(id?.startsWith('fu')){
  const fitSection=()=>{
   const scale=Math.max(.01,Math.min((innerWidth-16)/1360,(innerHeight-16)/820));
   document.documentElement.style.setProperty('--fusion-section-fit',String(scale));
   document.documentElement.style.setProperty('--fusion-fit',String(scale));
  };
  fitSection();addEventListener('resize',fitSection);addEventListener('load',fitSection);
 }
 for(const link of document.querySelectorAll('[data-lab-route]')){
  if(link.dataset.labRoute===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 }
 // A standalone lesson returns through a fresh directory document.
 const back=document.querySelector('a.back[href$="#group-area-plasma"]');
 if(back){
  const url=new URL(back.href);url.searchParams.set('fromFusion',id);back.href=url.href;
  if(window.parent!==window)try{
   const home=new URL(window.parent.location.href);home.hash='group-area-plasma';back.href=home.href;
  }catch{}
 }
 const button=document.querySelector('[data-fusion-full]');
 if(button){
  button.onclick=async()=>{if(window.parent!==window){try{if(window.parent.toggleModuleFullscreen){await window.parent.toggleModuleFullscreen();button.textContent=window.parent.document.fullscreenElement||window.parent.document.body.classList.contains('fullscreen')?'Zmenšit okno':'Celá obrazovka';return;}}catch(e){}}const active=document.fullscreenElement||document.body.classList.contains('fullscreen');document.body.classList.toggle('fullscreen',!active);try{if(active){if(document.fullscreenElement)await document.exitFullscreen?.();}else await document.documentElement.requestFullscreen?.();}catch(e){}button.textContent=active?'Celá obrazovka':'Zmenšit okno';window.dispatchEvent(new Event('resize'));};
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){document.body.classList.remove('fullscreen');button.textContent='Celá obrazovka';window.dispatchEvent(new Event('resize'));}});
  document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('fullscreen',!!document.fullscreenElement);button.textContent=document.fullscreenElement?'Zmenšit okno':'Celá obrazovka';});
 }
 const ready=()=>{if(window.parent!==window)window.parent.postMessage({type:'virtual-lab:fusion-ready',id},'*');};
 if(document.readyState==='complete')ready();else document.addEventListener('DOMContentLoaded',ready,{once:true});
})();
