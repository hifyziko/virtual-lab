// Sample visible surfaces in a small depth-tested ID buffer. No extra pass while disabled.
window.attachMachineHUD = function(renderer,scene,camera,parts,slug) {
 const T=window.THREE, canvas=renderer.domElement, host=canvas.parentElement;
 const {terms,models}=window.MachineCallouts;
 const bindings=models[slug];
 if(!bindings)return null;
 const layer=document.createElement('div');
 layer.className='part-hud';
 layer.innerHTML='<label>Popisky <select aria-label="Popisky"><option>Vypnuto</option><option>Body</option><option selected>Názvy</option></select></label><div class="hud-items"></div>';
 host.append(layer);
 const control=layer.querySelector('select'),items=layer.lastElementChild;
 const lesson=document.querySelector('#mc-lesson, #guide, dialog');
 const tip=document.createElement('p');
 tip.textContent='V nabídce Popisky můžeš názvy s čarami přepnout na samotné body nebo značky vypnout. Klepni na značku a pak postupně odkrývej další části. Sleduj, které součásti se objeví pod krytem. Výklad zavřeš křížkem nebo klávesou Esc.';
 if(slug==='roebel')tip.textContent='Odkryj izolaci. Klepni na bod u vodiče a porovnej plný a dutý vodič v příčném řezu. Dutina slouží k průtoku chladicí vody.';
 if(slug==='transformator')tip.textContent='Postupně odkrývej nádobu a vinutí. Porovnej umístění obou vinutí. Blíže k jádru leží vinutí nižšího napětí.';
 if(lesson)lesson.append(tip);
 if(slug==='roebel')layer.classList.add('hud-bar');
 // Only tagged surfaces anchor a label in a composite assembly. Other meshes still occlude it.
 const targets=[];
 for(const [key,obj] of parts){
  if(!obj)continue;
  const tagged=[];
  obj.traverse(o=>{if(o.userData.hudPart)tagged.push([o.userData.hudPart,o])});
  if(tagged.length)targets.push([null,obj],...tagged);
  else targets.push([key,obj]);
 }
 const screen=new T.WebGLRenderTarget(1,1), cache=new Map();
 let pixels,active=null,last=-Infinity,timer,enabled=true,focusPart=null;
 const mode=()=>control.selectedIndex;
 function flat(m,id,endFace){
  const key=id+':'+endFace+':'+m.side+':'+(m.clippingPlanes?.length?m.id:'');
  if(!cache.has(key)){
   const mat=new T.MeshBasicMaterial({side:m.side,toneMapped:false,fog:false});
   mat.color.setRGB(id/255,0,0);
   if(endFace){
    // The shaft axis is world X for these rotors. Keep the depth of the sides
    // but admit only the axial end faces to the label mask, even on smooth meshes.
    mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 hudWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n hudWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
     shader.fragmentShader='varying vec3 hudWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      '#include <opaque_fragment>\n vec3 faceNormal=normalize(cross(dFdx(hudWorld),dFdy(hudWorld))); if(abs(faceNormal.x)<0.85)gl_FragColor.rgb=vec3(0.0);');
    };
    mat.customProgramCacheKey=()=> 'hud-magnet-end';
   }
   cache.set(key,mat);
  }
  const mat=cache.get(key);
  mat.clippingPlanes=m.clippingPlanes;
  mat.clipIntersection=m.clipIntersection;
  return mat;
 }
 function sample(w,h){
  const scale=Math.min(1,240/Math.max(w,h)),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
  if(!pixels||W!==screen.width||H!==screen.height){
   screen.setSize(W,H);pixels=new Uint8Array(W*H*4);
  }
  const ids=new Map(),groups=[null];
  for(const [key,obj] of targets){
   if(!obj)continue;
   const values=bindings[key]||[];
   let index=groups.findIndex(g=>g&&g.values===values);
   if(index<0)index=groups.push({key,values,n:0,x:0,y:0,best:Infinity})-1;
   ids.set(obj,index);
  }
  const old=renderer.getRenderTarget(),bg=scene.background,shadows=renderer.shadowMap.enabled;
  const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),saved=[];
  try{
   scene.background=null;renderer.shadowMap.enabled=false;
   scene.traverseVisible(o=>{
    if(!o.material)return;
    let owner=o;
    while(owner&&!ids.has(owner))owner=owner.parent;
    saved.push([o,o.material,o.visible]);
    if(!o.isMesh||!owner){o.visible=false;return}
    const id=ids.get(owner);
    const endFace=groups[id].values[0]==='permanentni-magnety';
    const paint=m=>flat(m,m.visible&&m.opacity>.12?id:0,endFace);
    if(!Array.isArray(o.material)&&(!o.material.visible||o.material.opacity<=.12)){o.visible=false;return}
    o.material=Array.isArray(o.material)?o.material.map(paint):paint(o.material);
   });
   renderer.setClearColor(0,0);renderer.setRenderTarget(screen);
   renderer.clear();renderer.render(scene,camera);
   renderer.readRenderTargetPixels(screen,0,0,W,H,pixels);
  }finally{
   for(const [o,m,v] of saved){o.material=m;o.visible=v}
   renderer.setRenderTarget(old);renderer.setClearColor(color,alpha);
   renderer.shadowMap.enabled=shadows;scene.background=bg;
  }
  for(let i=0;i<W*H;i++){
   const g=groups[pixels[4*i]];
   if(g){g.n++;g.x+=i%W;g.y+=Math.floor(i/W)}
  }
  // Prefer a point inside the silhouette, including on annular or disjoint parts.
  for(let i=0;i<W*H;i++){
   const id=pixels[i*4],g=groups[id];if(!g||!g.values.length)continue;
   const x=i%W,y=Math.floor(i/W);
   let score=(g.x/g.n-x)**2+(g.y/g.n-y)**2;
   for(const step of [1,W,-1,-W])if(pixels[(i+step)*4]!==id)score+=160;
   if(score<g.best){g.best=score;g.left=(x+.5)*w/W;g.top=h-(y+.5)*h/H}
  }
  return groups.filter(g=>g&&g.n>=4&&g.values.length);
 }
 function layout(){
  clearTimeout(timer);
  if(!enabled||!mode())return;
  last=performance.now();
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const small=w<600,edge=10,top=52,bottom=h-48;
  const limit=Math.max(1,Math.min(small?2:4,Math.floor((bottom-top)/66)));
  const found=sample(w,h);
  const rank=g=>g.key===active?1e9:g.key===focusPart?1e8:g.n;
  found.sort((a,b)=>rank(b)-rank(a));
  const shown=[],used=new Set();
  for(const g of found){
   if(used.has(g.values[0])||g.top<12||g.top>h-12||g.left<12||g.left>w-12)continue;
   if(g.top<49&&(g.left<195||g.left>w-165)||g.top>h-54&&g.left>w-105)continue;
   if(shown.some(x=>Math.hypot(g.left-x.left,g.top-x.top)<(small?29:22)))continue;
   shown.push(g);used.add(g.values[0]);
   if(shown.length>=limit*2)break;
  }
  if(!shown.some(g=>g.key===active))active=null;
  const still=new Set();
  shown.sort((a,b)=>a.left-b.left);
  const split=Math.ceil(shown.length/2);
  for(const side of [0,1]){
   const batch=(side?shown.slice(split):shown.slice(0,split)).sort((a,b)=>a.top-b.top);
   batch.forEach((g,i)=>{
    const open=g.key===active, name=terms[g.values[0]][0];
    const label=mode()===2&&(!active||!small)||open;
    const slot=(bottom-top)/batch.length;
    const cy=top+slot*(i+.5);
    let node=[...items.children].find(n=>n.dataset.key===g.key);
    if(!node){
     node=document.createElement('div');node.dataset.key=g.key;
     node.innerHTML='<i></i><button type="button" class="hud-dot"></button><button type="button" class="hud-label"></button>';
     const [,dot,box]=node.children;
     dot.setAttribute('aria-label',name);box.textContent=name;
     for(const b of [box,dot])b.onclick=e=>{
      e.stopPropagation();active=active===g.key?null:g.key;layout();
     };
     items.append(node);
    }
    still.add(node);
    const [line,dot,box]=node.children;
    node.className=open?'hud-open':'';
    dot.style.left=g.left+'px';dot.style.top=g.top+'px';
    dot.setAttribute('aria-expanded',open);box.setAttribute('aria-expanded',open);
    box.hidden=line.hidden=!label;
    dot.tabIndex=label?-1:0;
    if(!label)return;
    const width=Math.min(open?300:218,small?w*.41:w*.29);
    box.style.maxWidth=width+'px';
    box.style.left=box.style.right='auto';
    box.style[side?'right':'left']=edge+'px';
    const bh=box.offsetHeight,bw=box.offsetWidth;
    let y=Math.max(top,Math.min(bottom-bh,cy-bh/2));
    const x=side?w-edge-bw:edge+bw;
    if((side?g.left>x-8:g.left<x+8)&&Math.abs(g.top-y-bh/2)<bh/2+12){
     y=g.top>h/2?g.top-bh-19:g.top+19;
    }
    box.style.top=y+'px';
    const dy=g.top-(y+bh/2),dx=g.left-x;
    line.style.cssText='left:'+x+'px;top:'+(y+bh/2)+'px;width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';
   });
  }
  for(const n of [...items.children])if(!still.has(n))n.remove();
  const prev=layer.querySelector('.hud-info');
  if(prev?.dataset.key!==active)prev?.remove();
  if(active&&!layer.querySelector('.hud-info')){
   const g=shown.find(p=>p.key===active),card=document.createElement('div');
   card.className='hud-info';card.dataset.key=active;card.setAttribute('role','status');

   const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Zavřít popisek');
   close.onclick=()=>{active=null;layout()};card.append(close);
   const extras=slug==='roebel'&&g.key!=='jacket'?[...bindings.wire,...bindings.transpose]:[];
   for(const key of [...g.values,...extras]){
    const [title,desc]=terms[key],b=document.createElement('strong'),p=document.createElement('p');
    b.textContent=title;p.textContent=desc;card.append(b,p);
   }
   layer.append(card);
  }
  if(active){
   const card=layer.querySelector('.hud-info');
   const parent=[...still].find(n=>n.dataset.key===active);
   const button=parent.lastElementChild;
   const point=shown.find(p=>p.key===active);
   const right=button.style.right==='10px';
   card.style.left=right&&!small?'auto':'10px';
   card.style.right=right&&!small?'10px':'auto';
   card.style.bottom='auto';
   const labelY=button.offsetTop,height=card.offsetHeight;
   const below=labelY+button.offsetHeight+5,above=labelY-height-5;
   let y=below+height<=bottom?below:above;
   if(small)y=point.top>h/2?top:bottom-height;
   else if(point.top>=y-12&&point.top<=y+height+12&&(right?w-point.left:point.left)<card.offsetWidth+20){
    if(above>top&&point.top>labelY)y=above;
    else if(below+height<bottom&&point.top<labelY)y=below;
   }
   card.style.top=Math.max(top,y)+'px';
   for(const node of still){
    const box=node.lastElementChild;
    if(box.hidden)continue;
    const overlaps=box.offsetLeft<card.offsetLeft+card.offsetWidth+4&&box.offsetLeft+box.offsetWidth>card.offsetLeft-4&&box.offsetTop<card.offsetTop+height+4&&box.offsetTop+box.offsetHeight>card.offsetTop-4;
    if(overlaps){
     node.firstElementChild.hidden=box.hidden=true;
     node.children[1].tabIndex=0;
    }
   }
  }
 }
 function update(cs=true,focus=null){
  if(focus!==focusPart&&focus&&mode()&&bindings[focus])active=focus;
  enabled=cs;layer.hidden=!cs;tip.hidden=!cs;focusPart=focus;
  if(!enabled||!mode())return;
  // A thin rotating magnet can move past its own width in one sampling interval.
  const delay=items.querySelector('[data-key^="magnet"]')?0:110-(performance.now()-last);
  clearTimeout(timer);
  if(delay<=0)layout();else timer=setTimeout(layout,delay);
 }
 control.onchange=()=>{active=null;items.replaceChildren();layer.querySelector('.hud-info')?.remove();layout()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){active=null;layout()}});
 return {update,get visible(){return enabled&&mode()!==0}};
};
