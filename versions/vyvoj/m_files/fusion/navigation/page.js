/* Also usable when a gallery or experiment is opened directly. */
(()=>{'use strict';
 const textScale=()=>{
  let growth=1;
  try{growth=window.parent.moduleTextGrowth?.()||1;}catch{}
  document.documentElement.style.setProperty('--lesson-screen-growth',String(growth));
 };
 textScale();
 addEventListener('resize',textScale);
 const id=document.body.dataset.fusionPage;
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
