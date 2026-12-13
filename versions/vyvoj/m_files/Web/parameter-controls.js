/* Quantitative menus become discrete sliders; original controls remain the model API. */
(()=>{
 const documents=new WeakSet(),pairs=new Set();let sequence=0;
 function numericOptions(select){const options=[...select.options];if(options.length<3||options.length>1000||options.some(o=>!/^[-+]?\d+(?:[.,]\d+)?$/.test(o.textContent.trim())||!Number.isFinite(+o.value)))return null;return options.map(o=>({value:o.value,label:o.textContent.trim(),number:+o.value})).sort((a,b)=>a.number-b.number);}
 function refresh(pair){const {original,slider,output}=pair;if(!original.isConnected||(original.ownerDocument!==document&&!original.ownerDocument.defaultView?.frameElement?.isConnected)){pairs.delete(pair);return;}const options=numericOptions(original);if(!options){pair.wrapper.hidden=true;if(pair.label)pair.label.htmlFor=original.id;original.classList.remove('parameter-select-original');return;}pair.wrapper.hidden=false;if(pair.label)pair.label.htmlFor=slider.id;original.classList.add('parameter-select-original');slider.max=options.length-1;slider.value=Math.max(0,options.findIndex(o=>o.value===original.value));slider.disabled=original.disabled;const digits=Math.max(...options.map(option=>option.label.length));const slot=(digits+1)+'ch';if(pair.wrapper.style.getPropertyValue('--readout-width')!==slot)pair.wrapper.style.setProperty('--readout-width',slot);const label=options[+slider.value]?.label||'';if(output.textContent!==label)output.textContent=label;slider.setAttribute('aria-valuetext',label);}
 function enhance(doc){
  for(const original of doc.querySelectorAll('.controls select,.learning-controls select,.control-panel select')){
   if(original.dataset.parameterSlider||!original.id||!numericOptions(original))continue;
   const wrapper=doc.createElement('span'),slider=doc.createElement('input'),output=doc.createElement('output');wrapper.className='parameter-slider';slider.type='range';slider.id='parameter-slider-'+(++sequence);slider.min=0;slider.step=1;output.htmlFor=slider.id;
   const label=doc.querySelector('label[for="'+original.id+'"]');slider.setAttribute('aria-label',label?.textContent.trim()||original.getAttribute('aria-label')||original.id);if(label)label.htmlFor=slider.id;
   original.dataset.parameterSlider=slider.id;original.after(wrapper);wrapper.append(slider,output);const pair={original,slider,wrapper,output,label};pairs.add(pair);refresh(pair);
   const apply=e=>{
    e.stopPropagation();
    const options=numericOptions(original);
    if(!options){refresh(pair);return;}
    original.value=options[Math.min(+slider.value,options.length-1)].value;
    original.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));
    // Other ranges can acquire new options in this change handler.
    for(const related of pairs)if(related.original.ownerDocument===doc)refresh(related);
   };
   slider.addEventListener('input',apply);slider.addEventListener('change',e=>e.stopPropagation());original.addEventListener('change',()=>refresh(pair));
  }
 }
 // One readout policy for the host, embedded lessons and dynamically added controls.
 // Reserve the entire numeric slot but start the glyphs at the end of the track.
 const rangeReadoutStyle=`
 :is(label,div,section,fieldset,span):has(>input[type=range]):has(>output){
   column-gap:4px!important;
 }
 input[type=range]:has(~output){margin-inline-end:0!important}
 input[type=range] ~ output{
   text-align:start!important;justify-content:flex-start!important;
   justify-self:start;margin-inline-start:0!important;white-space:nowrap;
   font-variant-numeric:tabular-nums;
 }
 input[type=range] ~ output .pl-typeset{justify-content:flex-start!important}
 .control:has(>input[type=range])>output,
 label:has(>input[type=range])>output{font-variant-numeric:tabular-nums}
 `;
 function watch(doc){if(!doc||!doc.head||!doc.body||documents.has(doc))return;documents.add(doc);window.PowerLabRangeStops?.watch(doc);const style=doc.createElement('style');style.textContent='.parameter-slider{display:inline-flex;align-items:center;gap:8px;width:145px;max-width:100%;min-width:0}.parameter-slider input[type=range]{width:100%;min-width:36px;flex:1;accent-color:#007c69}.parameter-slider output{flex:0 0 34px;text-align:right;font-size:13px;font-variant-numeric:tabular-nums}.parameter-select-original,.parameter-slider[hidden]{display:none!important}';style.textContent+=rangeReadoutStyle;doc.head.append(style);let pending=false;const scan=()=>{pending=false;enhance(doc);for(const frame of doc.querySelectorAll('iframe')){if(!frame.dataset.parameterWatch){frame.dataset.parameterWatch='1';frame.addEventListener('load',()=>{try{watch(frame.contentDocument);}catch{}});}try{watch(frame.contentDocument);}catch{}}};new MutationObserver(records=>{if(!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('select,iframe')||n.querySelector('select,iframe')))))return;if(!pending){pending=true;requestAnimationFrame(scan);}}).observe(doc.body,{childList:true,subtree:true});scan();}
 watch(document);setInterval(()=>{for(const pair of pairs)refresh(pair);},160);
})();
