// Geometrie sestavená z částí AM06, SM13 a DC22 v tools/build-lab-machines.cjs.
// @gallery common
 const scene=new T.Group(),parts=[];
 const localize=(cs,en)=>({cs,en});
 // Save a range of meshes as it is created, independent of the number of screws or turns.
 function capture(parent){
  const first=parent.children.length;
  return ()=>parent.children.slice(first);
 }
 function part(id,group,cs,en,explode,...objects){
  const object=new T.Group();
  for(const child of objects.flat()){
   object.attach(child);
   child.visible=true;
  }
  if(!object.children.length)throw Error('Empty part '+id);
  const entry={id,group,name:localize(cs,en),object,explode,rotor:group==='rotor'};
  parts.push(entry);
  return entry;
 }
 function section(open,closed){
  for(const o of [open].flat())o.userData.section='open';
  for(const o of [closed].flat())o.userData.section='closed';
 }
 function machine(y,az,title,lesson,revealOrder){
  return {parts,center:[0,y,0],axis:[1,0,0],initialView:[az,.27],fieldOfView:28,
   hasSection:true,initialMode:'all',revealFromWhole:true,stableMobileCanvas:true,title,lesson,intro:localize('',''),revealOrder};
 }
// @endgallery
