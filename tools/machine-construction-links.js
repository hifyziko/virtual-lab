// Keep 3D resources on their own tab, so the active lesson retains its state.
(()=>{
 const families={induction:'induction',sync:'sync',dc:'dc'};
 const detail={
 'dc22-mereni':['Dynamometr ve 3D','konstrukce/dynamometr/index.html'],
 'dc23-mereni':['Dynamo ve 3D','konstrukce/dynamo/index.html'],
 'am01-princip':['Drážky rotoru ve 3D','konstrukce/asynchronni/index.html?model=am2&mode=rotor&view=end&cut=1'],
 'am02-momentova-charakteristika':['Hluboká rotorová tyč ve 3D','konstrukce/hluboka-tyc/index.html?part=deep-bar&explode=100'],
 'am05-odpor-rotoru':['Sběrací kroužky ve 3D','konstrukce/vinuty-rotor/index.html?part=slip-rings&explode=100'],
 'sm09-pmsm-phasor':['Vnořené magnety ve 3D','konstrukce/ipmsm-prius/index.html?mode=rotor&part=magnets-0'],
 'dc15-bldc':['Vnější rotor BLDC ve 3D','konstrukce/bldc-1404/index.html?mode=rotor&explode=100']
 };
 const make=(doc,text,uri,cls)=>{
  const a=doc.createElement('a');a.textContent=text;a.href=new URL(uri,document.baseURI).href;
  a.className=cls;a.target='_blank';a.rel='noopener';return a;
 };
 const forModule=id=>{
  if(id==='am02-momentova-charakteristika'){
   const app=document.getElementById('app');
   const rotor=app?.querySelector('select#rotor')||[...app?.querySelectorAll('iframe')??[]].map(f=>{try{return f.contentDocument.querySelector('select#rotor');}catch{return null;}}).find(Boolean);
   if(rotor?.value==='wound')return detail['am05-odpor-rotoru'];
  }
  return detail[id]??null;
 };
 window.MachineConstructionLinks={forModule};
 const update=()=>{
  for(const name of document.querySelectorAll('#app button[data-machine-field]')){
   const group=families[name.dataset.machineField];
   if(group&&!name.parentElement.querySelector('.machine-construction-field'))name.after(make(document,'Konstrukce ve 3D','konstrukce/index.html#'+group,'field-launch machine-construction-field'));
  }
  const route=location.hash.slice(1),value=forModule(route);if(!value)return;
  const app=document.getElementById('app');if(!app)return;
  const hosts=[document,...Array.from(app.querySelectorAll('iframe'),f=>{try{return f.contentDocument;}catch{return null;}}).filter(Boolean)];
  for(const doc of hosts){
   const header=(doc===document?app:doc).querySelector('.modulehead .actions');
   if(!header)continue;
   const existing=header.querySelector('.machine-construction-detail');
   if(existing){existing.href=new URL(value[1],document.baseURI).href;existing.title=value[0];existing.setAttribute('aria-label',value[0]);continue;}
   const a=make(doc,'Konstrukce 3D',value[1],'machine-construction-detail');
   a.title=value[0];a.setAttribute('aria-label',value[0]);
   Object.assign(a.style,{display:'inline-flex',alignItems:'center',padding:'3px 8px',border:'1px solid #91ada8',borderRadius:'7px',color:'#164e49',font:'inherit',fontSize:'12px',whiteSpace:'nowrap',textDecoration:'none'});
   header.append(a);
  }
  for(const frame of app.querySelectorAll('iframe'))if(!frame.dataset.machineConstructionHook){frame.dataset.machineConstructionHook='1';frame.addEventListener('load',()=>{try{frame.contentDocument?.addEventListener('change',()=>requestAnimationFrame(update));}catch{}update();});}
 };
 window.addEventListener('hashchange',()=>requestAnimationFrame(update));
 if(document.body)new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('change',()=>requestAnimationFrame(update));
 update();
})();
