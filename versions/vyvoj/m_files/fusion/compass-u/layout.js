(()=>{
 const fit=()=>{
  const scale=Math.max(.1,Math.min((innerWidth-16)/1360,(innerHeight-16)/820)),style=document.documentElement.style;
  style.setProperty('--compass-fit',scale);
  if(innerWidth>=1000&&(innerWidth<=1440||innerHeight<=800)){
   style.setProperty('--compass-compact-width',Math.max(1360,Math.floor((innerWidth-20)/scale))+'px');
  }else style.removeProperty('--compass-compact-width');
 };
 fit();addEventListener('resize',fit);
})();