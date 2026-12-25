/* Desktop comparison of electromechanical workspaces. */
(()=>{
'use strict';
const {label,attach}=HiFyzikoPlot;
const desktop=()=>innerWidth>=851&&!document.documentElement.classList.contains('telefon');
Lab.pairEnergy=function(root){
 if(!desktop())return ()=>{};
 root.classList.add('paired');
 const grid=root.querySelector('.energy-grid'),[left,right]=grid.querySelectorAll('section');
 const by=s=>root.querySelector(s);
 grid.before(by('.learning-stats'));
 const balance=document.createElement('div');balance.className='pair-balance';
 balance.append(by('.learning-equation'),by('#ee-energy'),by('#ee-stop'));
 right.append(by('#ee-note'),balance);
 const scene=by('#ee-scene');
 scene.setAttribute('preserveAspectRatio','xMidYMid meet');
 let active=null;
 const toggle=panel=>{
  if(active){
   active.classList.remove('pair-open');
   const b=active.querySelector('.pair-title button');
   b.setAttribute('aria-expanded','false');b.title=b.ariaLabel='Zvětšit panel';
  }
  active=active===panel?null:panel;
  if(active){
   active.classList.add('pair-open');
   const b=active.querySelector('.pair-title button');
   b.setAttribute('aria-expanded','true');b.title=b.ariaLabel='Zmenšit panel';
  }
 };
 for(const panel of [left,right]){
  const h=panel.querySelector('h2'),row=document.createElement('div');
  row.className='pair-title';h.before(row);
  const btn=document.createElement('button');btn.type='button';btn.title=btn.ariaLabel='Zvětšit panel';
  btn.textContent='⛶';btn.setAttribute('aria-expanded','false');btn.onclick=()=>toggle(panel);
  row.append(h,btn);
 }
 const esc=e=>{if(e.key==='Escape'&&active&&!document.querySelector('dialog[open]'))toggle(null)};
 document.addEventListener('keydown',esc);
 return ()=>document.removeEventListener('keydown',esc);
};
Lab.pairMotor=function(svg,params){
 const {s,d,M,delta,hasRotor}=params;
 const {width:w,height:h}=svg.getBoundingClientRect();
 if(w<40||h<36)return null;
 const view='0 0 '+w+' '+h;
 if(svg.getAttribute('viewBox')!==view)svg.setAttribute('viewBox',view);
 if(!svg.hasAttribute('data-plain-svg'))svg.setAttribute('data-plain-svg','');attach(svg);
 const k=HiFyzikoPlot.scale(innerWidth);
 const phasor=svg.id==='plot2';
 const column=Math.min(w*.49,Math.max(w*.36,(phasor?205:220)*k));
 const radius=Math.min((h-8)/2,(w-column-14)/2);
 const cx=(w-column)*.5,cy=h*.5,tx=w-column*.52;
 const X=x=>cx+x*radius,Y=y=>cy-y*radius;
 const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const path=(d,c,width,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none" stroke-dasharray="'+(dash||'none')+'"/>';
 let body='',art='',readings=[];
 const report=(tex,color)=>readings.push([tex,color]);
 if(phasor){
  const a=M.abs(d.PsiS),b=M.abs(d.PsiR);
  report('\\psi_{\\mathrm s}='+num(a,3)+'\\,\\mathrm{Wb}','#8952ad');
  report('\\psi_{\\mathrm r}='+num(b,3)+'\\,\\mathrm{Wb}','#007c69');
  report('\\delta_{\\psi}='+num(d.angle,2)+'^{\\circ}');
 }else{
  body='<g transform="translate('+cx+' '+cy+') scale('+radius/211+') translate(-320 -260)">'+
   InductionMachineArt.svg(s.rotor,0,false)+circle(320,260,25,'#d6dedb')+circle(320,260,8,'white')+'</g>';
  report(s.representation===1?'\\text{Spřažené toky}':'\\text{Magnetomotorická}');
  report(s.representation===1?'\\psi_{\\mathrm s},\\;\\psi_{\\mathrm r}':'\\text{napětí } F_1,\\;F_2');
  if(s.angleOn){
   report(hasRotor?'\\text{Úhel os }'+num(delta,1)+'^{\\circ}':'\\text{Úhel nedefinován}');
  }
  if(s.skinMode>=3){
    report(s.skinMode===3?'\\text{Povrchová oblast tyče}':'\\text{První proudová větev}');
    report(num(100*d.topShare,0)+'\\,\\%');
  }
 }
 function num(v,n){return v.toFixed(n).replace('.','{,}')}
 const spacing=Math.min(32*k,(h-3)/readings.length);
 queueMicrotask(()=>{
   if(!svg.isConnected)return;
   const text=readings.map(([tex,color],i)=>label(tx,cy+(i-(readings.length-1)/2)*spacing,tex,'tick','center',color)).join('');
   // Static machine, moving vectors and typeset values change independently.
   const layers=svg._pairLayers;
   if(!layers||layers[0].parentNode!==svg){
     svg._pairLayers=['body','vectors','readings'].map(role=>{
       const g=document.createElementNS('http://www.w3.org/2000/svg','g');
       g.dataset.motorLayer=role;return g;
     });
     svg.replaceChildren(...svg._pairLayers);
   }
   [body,art,text].forEach((markup,i)=>{
     const g=svg._pairLayers[i];
     if(g._markup!==markup){g.innerHTML=markup;g._markup=markup}
   });
 });
 let dPath='';
 const c={beginPath(){dPath=''},moveTo(x,y){dPath+='M'+x+' '+y},lineTo(x,y){dPath+='L'+x+' '+y},stroke(){art+=path(dPath,this.strokeStyle,this.lineWidth)}};
 return {c,X,Y,w,h,
  dot(x,y,color,r){art+=circle(X(x),Y(y),r*Math.min(radius/106,1.6),color)},
  line(xs,ys,color,width,dash){art+=path('M'+X(xs[0])+' '+Y(ys[0])+'L'+X(xs[1])+' '+Y(ys[1]),color,width,dash?.join(' '))},
  arrow(x,y,u,v,color,width){
   const len=radius*Math.hypot(u,v);if(len<.2)return;
   const tip=Math.min(len*.7,Math.max(7*k,3*width)),half=Math.min(width/2,tip*.26),base=len-tip;
   art+='<path fill="'+color+'" transform="translate('+X(x)+' '+Y(y)+') rotate('+Math.atan2(-v,u)*180/Math.PI+')" d="M0 '+(-half)+'H'+base+'V'+(-tip*.43)+'L'+len+' 0 '+base+' '+tip*.43+'V'+half+'H0Z"/>';
  }
 };
};
})();
