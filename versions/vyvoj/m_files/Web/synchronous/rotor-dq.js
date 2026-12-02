(()=>{'use strict';const $=id=>document.getElementById(id),state=Object.assign(RotorDQ.create(),{step:2}),rad=Math.PI/180;
 const C={current:'#007e6c',d:'#a76914',q:'#346fc0',muted:'#748a89',a:'#bf5849',b:'#527fb8',c:'#9e9237'};
 const fmt=(v,n=2)=>(Math.abs(v)<.0001?0:v).toFixed(n).replace('.',','),cache=new Map();
 const tex=t=>{if(!cache.has(t)){if(cache.size>1500)cache.clear();cache.set(t,katex.renderToString(t,{throwOnError:false}));}return cache.get(t);};
 for(const el of document.querySelectorAll('[data-math]'))el.innerHTML=tex(el.dataset.math.replaceAll('&amp;','&'));
 const number=(v,n=2)=>fmt(v,n).replace(',','{,}');
 const degrees=v=>number(v,0)+'^\\circ';
 const math=(x,y,t,color,size=15,centered=false)=>`<foreignObject x="${x-35}" y="${y-(centered?17:14)}" width="70" height="34" style="overflow:visible;pointer-events:none"><div xmlns="http://www.w3.org/1999/xhtml" style="${centered?'display:flex;align-items:center;justify-content:center;height:100%;':''}text-align:center;color:${color};font-size:${size}px">${tex(t)}</div></foreignObject>`;
 function arrow(x,y,dx,dy,color,width=3){const len=Math.hypot(dx,dy);if(len<.6)return '';const ux=dx/len,uy=dy/len,head=Math.min(10,len*.6),endx=x+dx,endy=y+dy;return `<path d="M${x} ${y}L${endx-head*ux} ${endy-head*uy}" fill="none" stroke="${color}" stroke-width="${Math.min(width,len*.2)}"/><path d="M${endx} ${endy}L${endx-head*ux+head*.45*uy} ${endy-head*uy-head*.45*ux}L${endx-head*ux-head*.45*uy} ${endy-head*uy+head*.45*ux}Z" fill="${color}"/>`;}
 function scene(relative,a){
  const s=SyncPrinciple.create();Object.assign(s,{type:'salient',rotor:state.rho,field:state.theta,excitation:false,excitationLevel:0});
  let h=SyncMachineArt(s,relative,{axes:false,forces:false,currentScale:state.amp,driveLabel:'i',salientPath:SyncRotorGeometry.salientPath},'');
  h='<g class="machine-backdrop">'+h+'</g>';
  const rho=relative?0:state.rho,theta=relative?a.relative:state.theta,scale=100,d=[Math.cos(rho),-Math.sin(rho)],q=[-Math.sin(rho),-Math.cos(rho)];
  const gx=280+178*d[0],gy=267+178*d[1];
  const occupied=[[280+232*Math.cos(theta),267-232*Math.sin(theta)]];
  if(!relative)occupied.push([gx,gy]);
  const rotorAxes=relative?[[d,'d',C.d],[q,'q',C.q]]:[];
  // Axis names stay on the positive ray. Other labels move around these fixed positions.
  const axisLabelRadius=183;
  for(const [v] of rotorAxes)occupied.push([280+axisLabelRadius*v[0],267+axisLabelRadius*v[1]]);
  // Choose the closest clear label position around the tip in scene coordinates.
  function tipLabel(x,y,v,symbol,color,offsets,allowed=()=>true){
   const positions=offsets.map(([along,side])=>[x+along*v[0]-side*v[1],y+along*v[1]+side*v[0]]);
   const clear=([cx,cy])=>allowed(cx,cy)&&occupied.every(([px,py])=>Math.abs(cx-px)>38||Math.abs(cy-py)>48);
   let position=positions.find(clear);
   for(let radius=40;!position;radius+=10){
    for(let i=0;i<12;i++){
     const angle=i*Math.PI/6,candidate=[x+radius*Math.cos(angle),y+radius*Math.sin(angle)];
     if(clear(candidate)){position=candidate;break}
    }
   }
   occupied.push(position);
   return math(position[0],position[1],symbol,color,29,true);
  }
  function componentLabel(value,axis,outside,symbol,color){
   const tipX=280+scale*value*axis[0],tipY=267+scale*value*axis[1];
   const sign=value < -1e-10 ? -1 : 1;
   // Leave the entire glyph outside the projection rectangle and clear of both axes.
   const allowed=(cx,cy)=>outside*((cy-267)*axis[0]-(cx-280)*axis[1])>=28 &&
     sign*((cx-280)*axis[0]+(cy-267)*axis[1])>=24;
   const nearTip=[[0,28*outside],[26*sign,28*outside],[-26*sign,28*outside],[0,42*outside]];
   return tipLabel(tipX,tipY,axis,symbol,color,nearTip,allowed);
  }
  function phaseLabel(axis,symbol,color){
   const x=280+195*axis[0],y=267+195*axis[1];
   // Stay beyond this phase axis, moving sideways when a rotating grip approaches.
   const beyondTip=(cx,cy)=>(cx-280)*axis[0]+(cy-267)*axis[1]>=184;
   return tipLabel(x,y,axis,symbol,color,[[0,0],[0,-30],[0,30],[0,-50],[0,50],[24,-38],[24,38]],beyondTip);
  }
  const beside=[[0,-21],[0,21],[25,0],[-24,-24],[-24,24],[28,22],[28,-22]];
  // Spatial stator axes remain fixed on the left and turn past the observer on the right.
  const stator=-relative*state.rho,sa=[Math.cos(stator),-Math.sin(stator)],sb=[-Math.sin(stator),-Math.cos(stator)];
  for(const [v,t] of [[sa,'\\alpha'],[sb,'\\beta']]){h+=`<path d="M${280-165*v[0]} ${267-165*v[1]}L${280+165*v[0]} ${267+165*v[1]}" stroke="#a9bcb7" stroke-dasharray="4 6"/>`+(state.step===4?tipLabel(280+205*v[0],267+205*v[1],v,t,C.muted,[[12,0],[12,-24],[12,24]]):'');}
  for(const [v,name,color] of rotorAxes){h+=`<path d="M${280-160*v[0]} ${267-160*v[1]}L280 267" stroke="${color}" stroke-width="1.4" opacity=".8"/>`+arrow(280,267,160*v[0],160*v[1],color,1.5)+math(280+axisLabelRadius*v[0],267+axisLabelRadius*v[1],name,color,29,true);}
  if(relative){const px=280+scale*state.amp*Math.cos(theta),py=267-scale*state.amp*Math.sin(theta),dx=scale*a.d*d[0],dy=scale*a.d*d[1],qx=scale*a.q*q[0],qy=scale*a.q*q[1];h+=`<path d="M${280+dx} ${267+dy}L${px} ${py}L${280+qx} ${267+qy}" fill="none" stroke="${C.d}" stroke-width="2" stroke-dasharray="6 4"/>`+`<path d="M${px} ${py}L${280+qx} ${267+qy}" fill="none" stroke="${C.q}" stroke-width="2" stroke-dasharray="6 4"/>`;h+=arrow(280,267,dx,dy,C.d,4)+arrow(280,267,qx,qy,C.q,4);h+=componentLabel(a.d,d,a.q < -1e-10 ? -1 : 1,'i_d',C.d)+componentLabel(a.q,q,a.d < -1e-10 ? 1 : -1,'i_q',C.q);}
  if(!relative){const tip=[280+scale*state.amp*Math.cos(theta),267-scale*state.amp*Math.sin(theta)];for(let k=0;k<3;k++){const ang=k*2*Math.PI/3,v=[Math.cos(ang),-Math.sin(ang)],color=[C.a,C.b,C.c][k],x=280+scale*a.abc[k]*v[0],y=267+scale*a.abc[k]*v[1];h+='<path d="M'+(280-160*v[0])+' '+(267-160*v[1])+'L'+(280+160*v[0])+' '+(267+160*v[1])+'" stroke="'+color+'" stroke-width="1.2"/>';h+='<path class="phase-projection" d="M'+tip[0]+' '+tip[1]+'L'+x+' '+y+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-dasharray="6 4"/>';h+=arrow(280,267,x-280,y-267,color,3)+phaseLabel(v,'i_'+['a','b','c'][k],color);}}
  h+=arrow(280,267,scale*state.amp*Math.cos(theta),-scale*state.amp*Math.sin(theta),C.current,4.3);
  if(!relative)h+=`<g class="rotor-grip"><circle cx="${gx}" cy="${gy}" r="15" fill="${C.d}" stroke="white" stroke-width="2"/>${math(gx,gy,'d','white',23,true)}</g>`;
  h+=tipLabel(280+scale*state.amp*Math.cos(theta),267-scale*state.amp*Math.sin(theta),[Math.cos(theta),-Math.sin(theta)],'\\mathbf i_s',C.current,[[25,0],...beside,[0,45],[0,-45],[42,32],[42,-32]]);
  return h;
 }
 function graph(id,keys,colors){
  const svg=$(id),W=Math.max(320,svg.clientWidth),H=Math.max(100,svg.clientHeight),left=58,right=W-24,center=(H-40+18)/2,half=(H-62)/2,limit=1.6,start=Math.max(0,state.time-12),end=Math.max(12,state.time);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  let h=`<rect x="${left}" y="14" width="${right-left}" height="${H-54}" fill="#f6faf9"/>`;const cursor=left+(right-left)*(state.time-start)/(end-start);h+=`<path d="M${cursor} 14V${H-40}" stroke="#748a89" stroke-dasharray="4 4"/>`;for(const v of [-1,0,1]){const y=center-v*half/limit;h+=`<path d="M${left} ${y}H${right}" stroke="${v===0?'#afc2ba':'#e3eae6'}"/>`+math(left-24,y+2,String(v),C.muted,17,true);}h+=math((left+right)/2,H-17,'t',C.muted,16,true)+math(left,H-17,fmt(start,0)+'\\,\\mathrm{s}',C.muted,16,true)+math(right-10,H-17,fmt(end,0)+'\\,\\mathrm{s}',C.muted,16,true);
  for(let n=0;n<keys.length;n++){const key=keys[n],rows=state.history.length?state.history:[{t:state.time,...RotorDQ.at(state.theta,state.rho,state.amp)}];let d='';for(const [j,row] of rows.entries()){const v=typeof key==='number'?row.abc[key]:row[key];d+=(j?'L':'M')+(left+(right-left)*(row.t-start)/(end-start)).toFixed(2)+' '+(center-v*half/limit).toFixed(2);}h+=`<path class="park-trace" color="${colors[n]}" d="${d}" fill="none" stroke="${colors[n]}" stroke-width="2.2" stroke-linejoin="round"/>`;const row=rows[rows.length-1],v=typeof key==='number'?row.abc[key]:row[key];h+=`<circle cx="${left+(right-left)*(row.t-start)/(end-start)}" cy="${center-v*half/limit}" r="3.6" fill="white" stroke="${colors[n]}" stroke-width="1.7"/>`;}
  $(id).innerHTML=h;
 }
 let dirty=true,lastTime=0,lastPaint=0,raf=0,fitFrame=0;
 function render(){
  dirty=false;const a=RotorDQ.at(state.theta,state.rho,state.amp);
  $('statorView').innerHTML=scene(false,a);$('rotorView').innerHTML=scene(true,a);
  $('theta').value=RotorDQ.wrap(state.theta)/rad;$('rho').value=RotorDQ.wrap(state.rho)/rad;$('amp').value=state.amp;
  $('thetaOut').innerHTML=tex(degrees(RotorDQ.wrap(state.theta)/rad));
  $('rhoOut').innerHTML=tex(degrees(RotorDQ.wrap(state.rho)/rad));
  $('ampOut').innerHTML=tex(number(state.amp));$('speedOut').innerHTML=tex(String(state.speed)+'^\\circ/\\mathrm{s}');
  $('play').textContent=state.playing?'Ⅱ Pozastavit':'▶ Animovat';$('play').setAttribute('aria-pressed',state.playing);
  for(const b of document.querySelectorAll('[data-drive]'))b.setAttribute('aria-pressed',+b.dataset.drive===state.ratio);
  for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',+b.dataset.step===state.step);
  $('dValue').innerHTML=tex(number(a.d));$('qValue').innerHTML=tex(number(a.q));$('normValue').innerHTML=tex(number(a.norm));
  $('relativeNote').innerHTML='Úhel vůči rotoru '+tex('\\theta_s-\\theta_r='+degrees(a.relative/rad));
  const explanations={2:['Jeden proudový vektor, dva souřadnicové systémy.',state.playing?(state.ratio===1?'Rotor a proudový vektor se otáčejí stejně rychle. Rotorové průměty jsou konstantní; porovnejte oba časové grafy. Zkuste nyní Pomalejší rotor.':'Proudový vektor se vůči rotoru pohybuje, proto jeho rotorové průměty kmitají. Přepněte na Stejnou rychlost a porovnejte grafy.'):'Otočte pouze zlatými osami: proud ve statoru se nezmění, ale jeho průměty ano. Pak spusťte Stejnou rychlost a porovnejte oba grafy.'],4:['Z fázových proudů do rotorových souřadnic.','Výpočet dole nejprve složí tři fázové proudy do prostorového vektoru a pak jej promítne na osy rotoru. Změňte proud nebo natočení rotoru a sledujte číselný převod.']};
  if(state.step===2)explanations[2]=['Průměty a okamžité hodnoty','Barva bodu na křivce odpovídá průmětu prostorového vektoru na stejnobarevnou osu.'];const info=explanations[state.step];$('insightTitle').textContent=info[0];$('insightText').textContent=info[1];
  for(const [key,value] of [['a',a.abc[0]],['b',a.abc[1]],['c',a.abc[2]],['d',a.d],['q',a.q]]){
   const cell=$('live-'+key),formatted=number(value);
   if(cell.dataset.value===formatted)continue;
   cell.innerHTML=tex('i_'+key+'='+(formatted.startsWith('-')?'':'\\phantom{-}')+formatted);
   cell.dataset.value=formatted;
  }
  $('recipe').hidden=false;document.querySelector('.charts').hidden=false;
  $('traceNote').textContent=state.ratio===1?'Zlatý a modrý průmět → stejně barevné průběhy':state.ratio===0?'Rotor stojí → průměty kmitají':'Rozdílné rychlosti → průměty pomalu kmitají';
  graph('abcChart',[0,1,2],[C.a,C.b,C.c]);graph('dqChart',['d','q'],[C.d,C.q]);
 }
 function mark(){dirty=true;}
 function clearTrace(){state.history=[];state.time=0;mark();}
 for(const id of ['theta','rho','amp'])$(id).addEventListener('input',()=>{if(id!=='amp')state.playing=false;state[id==='theta'?'theta':id==='rho'?'rho':'amp']=+$(id).value*(id==='amp'?1:rad);clearTrace();});
 $('speed').addEventListener('input',()=>{state.speed=+$('speed').value;mark();});
 $('play').onclick=()=>{state.playing=!state.playing;lastTime=0;mark();};
 $('reset').onclick=()=>{Object.assign(state,RotorDQ.create(),{step:2});$('speed').value=30;lastTime=0;mark();};
 for(const b of document.querySelectorAll('[data-drive]'))b.onclick=()=>{state.ratio=+b.dataset.drive;if(state.ratio===1&&Math.abs(RotorDQ.wrap(state.theta-state.rho))<.1)state.rho=state.theta-Math.PI/6;state.playing=true;lastTime=0;clearTrace();};
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{state.step=+b.dataset.step;mark();fitSoon();};
 let pointer=null,dragKind='rotor';const view=$('statorView');
 function move(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(view.getScreenCTM().inverse()),angle=Math.atan2(267-p.y,p.x-280);if(dragKind==='rotor')state.rho=angle;else state.theta=angle;clearTrace();}
 view.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(view.getScreenCTM().inverse()),gx=280+178*Math.cos(state.rho),gy=267-178*Math.sin(state.rho),ix=280+232*Math.cos(state.theta),iy=267-232*Math.sin(state.theta);dragKind=Math.hypot(p.x-gx,p.y-gy)<Math.hypot(p.x-ix,p.y-iy)?'rotor':'current';state.playing=false;pointer=e.pointerId;view.setPointerCapture(pointer);view.classList.add('dragging');move(e);e.preventDefault();});view.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e);});const release=()=>{pointer=null;view.classList.remove('dragging');};for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,release);
 function fitSoon(){if(fitFrame)return;fitFrame=requestAnimationFrame(()=>{fitFrame=0;if(parent!==window)return;const main=document.querySelector('main');if(innerWidth<=850){main.style.removeProperty('zoom');main.style.removeProperty('width');return;}main.style.width=Math.min(1180,innerWidth)+'px';const scale=Math.min(innerWidth/main.offsetWidth,(innerHeight-8)/main.offsetHeight);main.style.zoom=String(Math.round(scale*10000)/10000);});}
 addEventListener('resize',()=>{mark();fitSoon();});document.fonts.ready.then(fitSoon);document.querySelector('details').addEventListener('toggle',fitSoon);
 function tick(now){if(!document.hidden){if(state.playing){RotorDQ.advance(state,lastTime?(now-lastTime)/1000:0);dirty=true;}if(dirty&&now-lastPaint>40){render();fitSoon();lastPaint=now;}}lastTime=now;raf=requestAnimationFrame(tick);}
 document.addEventListener('visibilitychange',()=>{lastTime=0;});addEventListener('pagehide',()=>cancelAnimationFrame(raf));
 window.rotorDQState=()=>({...state,...RotorDQ.at(state.theta,state.rho,state.amp)});
 render();fitSoon();raf=requestAnimationFrame(tick);
})();
