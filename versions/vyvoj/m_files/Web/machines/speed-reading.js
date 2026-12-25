// Field viewers share the typeset units and change just the digits per frame.
// The two text runs come from an inert, constant formula (no trusted user HTML).
(function(){
 'use strict';
 let last,slots;
 window.HiFyzikoSpeedReading=function(el,ms,rpm){
  const time=ms.toFixed(1).replace('.',','),speed=rpm.toFixed(0).replace('-','−');
  if(el!==last){
   katex.render('\\text{0,0}\\,\\mathrm{ms}\\;\\cdot\\;\\text{0}\\,\\mathrm{min}^{-1}',el,{throwOnError:true,output:'html'});
   slots=el.querySelectorAll('.mord.text > .mord');
   if(slots.length!==2){
    // A future math renderer can change its wrappers. Keep the two units readable.
    el.textContent=time+' ms · '+speed+' min⁻¹';
    return;
   }
   el.style.minInlineSize='11.5em';
   el.style.textAlign='end';
   last=el;
  }
  if(slots[0].textContent!==time)slots[0].textContent=time;
  if(slots[1].textContent!==speed)slots[1].textContent=speed;
  const label=time+' ms, '+speed+' min⁻¹';
  if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
 };
})();

