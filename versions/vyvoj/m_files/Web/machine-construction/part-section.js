// Shared by the two sequential cutaway viewers.
window.createPartSection=function(T,{parts,name,selected,enter,leave,display,redraw,singles}){
 const bar=document.querySelector('.machine-controls');
 const button=document.createElement('button'),tools=document.createElement('div');
 button.id='mc-isolate';button.type='button';tools.className='mc-slice';
 tools.innerHTML='<select id="mc-single"></select><select id="mc-plane"></select><label><span></span><input id="mc-depth" type="range" min="0" max="98" value="50"><output></output></label>';
 bar.append(button,tools);
 const [list,direction]=tools.querySelectorAll('select'),depth=tools.querySelector('input');
 const plane=new T.Plane(),saved=new Map();
 const counts=new Map();
 let index=-1,box,en=false;
 function cut(){
  const axis=direction.value,t=Number(depth.value)/100;
  depth.disabled=!axis;
  tools.querySelector('output').textContent=axis?depth.value+' %':'—';
  plane.normal.set(0,0,0);plane.normal[axis||'z']=-1;
  const key=axis||'z';
  plane.constant=T.MathUtils.lerp(box.max[key],box.min[key],axis?t:0)+((!axis||!t) ? .001 : 0);
  redraw()
 }
 function restore(){
  for(const [mesh,count] of counts){mesh.count=count;mesh.computeBoundingBox();mesh.boundingSphere=null}
  counts.clear();
  for(const [m,props] of saved){Object.assign(m,props);m.needsUpdate=true}
  saved.clear()
 }
 function choose(i){
  if(i<0||i>=parts.length+singles.length)return;
  if(index<0)enter();
  restore();index=i;list.selectedIndex=i;
  const single=singles[i-parts.length],part=single?single[0]:i,group=parts[part];
  // Each batch contains consecutive copies of the same coil or pole.
  if(single)group.traverse(mesh=>{
   if(!mesh.isInstancedMesh)return;
   counts.set(mesh,mesh.count);mesh.count/=single[1];
   mesh.computeBoundingBox();mesh.boundingSphere=null
  });
  box=new T.Box3().setFromObject(group);
  group.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of [].concat(o.material)){
    if(saved.has(m))continue;
    saved.set(m,{clippingPlanes:m.clippingPlanes,clipShadows:m.clipShadows,side:m.side});
    m.clippingPlanes=[plane];m.clipShadows=true;m.side=T.DoubleSide;m.needsUpdate=true
   }
  });
  display(part,box);cut()
 }
 function labels(english=en){
  en=english;
  const open=index>=0,axis=direction.value||(!direction.length?'z':'');
  bar.classList.toggle('mc-isolated',open);
  button.textContent=open?(en?'← Assembly':'← Sestava'):(en?'Part & section':'Součást a řez');
  button.setAttribute('aria-expanded',String(open));
  list.setAttribute('aria-label',en?'Part':'Součást');
  list.replaceChildren(...parts.map((_,i)=>new Option(name(i),i)),...singles.map((s,i)=>new Option(s[en?3:2],parts.length+i)));
  list.selectedIndex=index;
  direction.setAttribute('aria-label',en?'Section plane':'Rovina řezu');
  direction.replaceChildren(...(en?['No section','Front section','Side section','Horizontal section']:['Bez řezu','Čelní řez','Boční řez','Vodorovný řez']).map((s,i)=>new Option(s,['','z','x','y'][i])));
  direction.value=axis;
  tools.querySelector('span').textContent=en?'Depth':'Hloubka'
  depth.setAttribute('aria-label',en?'Section depth':'Hloubka řezu')
 }
 function close(){
  if(index<0)return;
  restore();index=-1;labels();leave()
 }
 button.onclick=()=>{
  if(index>=0)return close();
  const i=selected();choose(i<0?parts.length:i);labels()
 };
 list.onchange=()=>choose(list.selectedIndex);
 direction.onchange=cut;depth.oninput=cut;
 depth.onchange=()=>{if(Math.abs(Number(depth.value)-50)<=2){depth.value=50;cut()}};
 document.addEventListener('keydown',e=>{
  if(index>=0&&e.key==='Escape'&&!document.querySelector('dialog[open]')&&!document.fullscreenElement)close()
 });
 labels();
 return {get open(){return index>=0},choose,close,labels}
};
