// Stejný řez i soustava rotující se sítí jako v pokusu Fázování generátoru k síti.
function syncExerciseMachine(root,initial){
  const cx=280,cy=267,deg=180/Math.PI;
  const gridColor='#007e6c',rotorColor='#ca660c',torqueColor='#7445ae';
  const model={
    ...SyncPrinciple.create(),type:initial.type,rotor:Math.PI/2,field:Math.PI/2,
    excitation:true,excitationLevel:initial.voltage/400/(1+initial.df/50),damper:initial.damper
  };
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','sync-exercise-machine');
  svg.setAttribute('viewBox','40 27 480 480');
  svg.setAttribute('data-plain-svg','');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Synchronní generátor v soustavě rotující se sítí. Zelená osa sítě, oranžová osa rotoru a fialový elektromagnetický moment.');
  svg.style.cssText='position:absolute;display:block;pointer-events:none;visibility:hidden';
  let clip=0;
  while(document.getElementById('sync-exercise-iron-'+clip))clip++;
  svg.innerHTML=SyncMachineArt(model,false,{axes:false,forces:false,currentScale:0,driveLabel:'ref.'},'')
    .replaceAll('lab-iron','sync-exercise-iron-'+clip);
  const rotorGroups=[...svg.querySelectorAll('g[transform]')].filter(g=>
    g.getAttribute('transform').startsWith('translate(280 267) rotate('));
  // Pevné popisky původního rendereru nahradí dvě stále vzpřímené značky pólů.
  for(const label of svg.querySelectorAll('text')){
    if(label.textContent==='S'||label.textContent==='J')label.previousElementSibling?.remove();
    label.remove();
  }
  svg.querySelector('.drive-marker')?.remove();
  svg.querySelector('circle[r="232"]')?.remove();
  for(const mark of svg.querySelectorAll('.excitation-current circle[stroke]')){
    mark.setAttribute('stroke','#8f6839');
    mark.setAttribute('stroke-width','.9');
  }
  const shaft=svg.querySelector('path[d="M276 245h8v8h-8Z"]');
  const arrow=(length,w,tip,head)=>'M'+(-w)+' 0V'+(tip-length)+'H'+(-head)+'L0 '+(-length)+'L'+head+' '+(tip-length)+'H'+w+'V0Z';
  const pole=name=>'<g class="sync-pole"><circle r="15" fill="#fffcf5" stroke="#d7bb8e" stroke-width="1.2"/>'+
    '<text text-anchor="middle" y="7" font-size="21" font-family="Segoe UI,sans-serif" font-weight="700" fill="#82490e">'+name+'</text></g>';
  svg.insertAdjacentHTML('beforeend',
    '<g transform="translate(280 267)">'+
    '<path class="sync-angle" fill="#ed9528" fill-opacity=".15"/>'+
    '<path class="sync-arc" fill="none" stroke="'+rotorColor+'" stroke-width="2.5"/>'+
    '<g stroke="#fff" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke fill">'+
    '<path class="sync-grid-axis" d="'+arrow(182,3.8,19,10.5)+'" fill="'+gridColor+'"/>'+
    '<g class="sync-rotor-axis"><path d="'+arrow(103,3.4,17,9.5)+'" fill="'+rotorColor+'"/>'+
    '<circle cy="-150" r="5.6" fill="'+rotorColor+'"/></g></g>'+
    '<circle r="7" fill="#274455" stroke="#fff" stroke-width="2.4"/>'+
    pole('S')+pole('J')+
    '<path class="sync-moment" fill="'+torqueColor+'"/></g>');
  const sector=svg.querySelector('.sync-angle'),arc=svg.querySelector('.sync-arc');
  const axis=svg.querySelector('.sync-rotor-axis'),poles=svg.querySelectorAll('.sync-pole');
  const torque=svg.querySelector('.sync-moment');
  root.appendChild(svg);

  // Stejná úhlová délka a znaménko momentu jako ve výkladu. Dřík a hrot
  // tvoří jednu siluetu, která se při poklesu momentu plynule zmenší k nule.
  function torquePath(moment){
    const span=Math.min(1.7,Math.abs(moment)*.42);
    if(span<.003)return '';
    const r=224,sign=Math.sign(moment),sweep=sign>0?0:1;
    const start=-.5,end=start+sign*span,head=Math.min(18,r*span*.48);
    const base=end-sign*head/r,half=head*.19,wing=head*.54;
    const point=(a,d=0)=>(r+d)*Math.cos(a)+' '+(-(r+d)*Math.sin(a));
    const bend=(d,to,dir)=>'A'+(r+d)+' '+(r+d)+' 0 0 '+dir+' '+point(to,d);
    return 'M'+point(start,half)+bend(half,base,sweep)+'L'+point(base,wing)+
      'L'+point(end)+'L'+point(base,-wing)+'L'+point(base,-half)+bend(-half,start,1-sweep)+'Z';
  }

  let lastX,lastY,lastSize,lastAngle,lastMoment;
  function update(sample,{x,y,size}){
    if(lastX!==x||lastY!==y||lastSize!==size){
      lastX=x;lastY=y;lastSize=size;
      svg.style.left=x+'px';svg.style.top=y+'px';
      svg.style.width=svg.style.height=size+'px';
      svg.style.visibility=size>0?'visible':'hidden';
    }
    if(lastAngle!==sample.delta){
      lastAngle=sample.delta;
      const a=Synchronizing.wrap(lastAngle),sx=-Math.sin(a),sy=-Math.cos(a);
      const angle=-90-lastAngle*deg;
      for(const g of rotorGroups)g.setAttribute('transform','translate(280 267) rotate('+angle+')');
      shaft?.setAttribute('transform','rotate('+(-lastAngle*deg)+' 280 267)');
      axis.setAttribute('transform','rotate('+(-lastAngle*deg)+')');
      poles.forEach((g,i)=>{
        const r=i?-122:122;
        g.setAttribute('transform','translate('+sx*r+' '+sy*r+')');
      });
      const d='M0 -77A77 77 0 0 '+(a>0?0:1)+' '+sx*77+' '+sy*77;
      arc.setAttribute('d',d);sector.setAttribute('d',d+'L0 0Z');
    }
    const moment=sample.moment??0;
    if(lastMoment!==moment){lastMoment=moment;torque.setAttribute('d',torquePath(moment))}
  }
  return {update,remove(){svg.remove()}};
}
