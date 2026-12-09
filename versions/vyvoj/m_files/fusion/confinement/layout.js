(()=>{
 const fit=()=>{
  const scale=Math.min((innerWidth-16)/1360,(innerHeight-16)/820);
  const style=document.documentElement.style;
  style.setProperty('--fusion-fit',scale);
  const converter=!!document.body?.dataset.lesson||document.body?.dataset.fusionPage==='em08-stridac';
  if(converter&&innerWidth>=1000&&(innerWidth<=1440||innerHeight<=800)){
   style.setProperty('--converter-width',Math.max(1360,Math.floor((innerWidth-20)/Math.max(.01,scale)))+'px');
  }else if(converter)style.removeProperty('--converter-width');
  const equilibrium=/^fu0[56]-/.test(document.body?.dataset.fusionPage||'');
  if(equilibrium&&innerWidth>=1000&&(innerWidth<=1440||innerHeight<=800)){
   style.setProperty('--equilibrium-width',Math.max(1360,Math.floor((innerWidth-20)/Math.max(.01,scale)))+'px');
  }else if(equilibrium)style.removeProperty('--equilibrium-width');
  const theory=['em19-hodnoty','em21-fft'].includes(document.body?.dataset.fusionPage);
  if(theory&&innerWidth>=1000&&(innerWidth<=1440||innerHeight<=800)){
   style.setProperty('--theory-compact-width',Math.max(1360,Math.floor((innerWidth-20)/Math.max(.01,scale)))+'px');
  }else if(theory)style.removeProperty('--theory-compact-width');
 };
 fit();addEventListener('DOMContentLoaded',fit,{once:true});addEventListener('resize',fit);
})();
