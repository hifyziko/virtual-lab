'use strict';
const PhasorModel = (() => {
  const tau = 2 * Math.PI;
  const radians = degrees => degrees * Math.PI / 180;
  const polar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
  const size = ([x, y]) => Math.hypot(x, y);
  const arg = v => size(v) === 0 ? null : Math.atan2(v[1], v[0]);
  const scale = ([x, y], k) => [x * k, y * k];
  const add = ([x, y], [a, b]) => [x + a, y + b];
  const multiply = ([x, y], [a, b]) => [x * a - y * b, x * b + y * a];
  const rotate = (v, angle) => multiply(v, polar(1, angle));
  function operation(a, b, op) {
    if (op === '+') return add(a, b);
    if (op === '-') return add(a, scale(b, -1));
    if (op === '*') return multiply(a, b);
    const divisor = size(b);
    if (!divisor) return null;
    const [x, y] = scale(b, 1 / divisor);
    return scale(multiply(a, [x, -y]), 1 / divisor);
  }
  function signals(a, b, degrees) {
    const first = [a, 0];
    const second = polar(b, radians(degrees));
    const sum = a === b && Math.abs(degrees) === 180 ? [0, 0] : add(first, second);
    return [first, second, sum];
  }
  const sample = (v, t) => rotate(v, tau * t)[1];
  return {tau, radians, polar, size, arg, scale, add, rotate, operation, signals, sample};
})();
if (typeof module !== 'undefined') module.exports = PhasorModel;

// Geometry shared by the introductory lesson and the operations experiment.
function createPhasorDrawing(tex){
  const M=PhasorModel;
  const num = (n,k=2) => String(Number(n.toFixed(k))).replace('.','{,}');
  const line = (a,b,cls='axis',color='') => '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="'+cls+'"'+(color?' style="stroke:'+color+'"':'')+'/>';
  const dot = (p,r,attrs) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" '+attrs+'/>';
  const label = (x,y,s,color='#385356') => '<foreignObject x="'+x+'" y="'+y+'" width="95" height="24"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+color+'">'+tex(s)+'</div></foreignObject>';
  function handleMarker(end,color,key){
    return dot(end,7.5,'fill="white" stroke="'+color+'" stroke-width="2"')+dot(end,12,'class="handle" data-handle="'+key+'" fill="transparent"');
  }
  function sizeAxisCaptions(surface){
    if(!surface)return;
    const scale=surface.getScreenCTM()?.a;
    if(scale>0)surface.style.setProperty('--axis-type',Math.min(36,Math.max(19,15+innerWidth*.005))/scale+'px');
  }
  function axisCaption(x,y,s,side,units='') {
    const width=72, height=24, gap=3;
    const left=side==='above'?x-width/2:x+gap;
    const top=side==='above'?y-height-gap:y-height/2;
    return '<foreignObject x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'"><div xmlns="http://www.w3.org/1999/xhtml" class="axis-caption '+side+'"><span class="axis-symbol">'+tex(s)+(units?'<span class="axis-unit">'+tex('\\,[\\mathrm{'+units+'}]')+'</span>':'')+'</span></div></foreignObject>';
  }
  function arrow(a,b,color,opacity=1,maxHead=13,maxShaft=1.7) {
    const d=M.add(b,M.scale(a,-1)), length=M.size(d);
    if(length<.35) return '';
    const u=M.scale(d,1/length), n=[-u[1],u[0]], head=Math.min(maxHead,length*.58);
    const base=M.add(b,M.scale(u,-head)), shaft=Math.min(maxShaft,head*.18);
    const p=(v,w)=>M.add(v,M.scale(n,w)).join(',');
    return '<polygon fill="'+color+'" opacity="'+opacity+'" points="'+[p(a,shaft),p(base,shaft),p(base,head*.4),b.join(','),p(base,-head*.4),p(base,-shaft),p(a,-shaft)].join(' ')+'"/>';
  }
  function axes(o,rx,ry,k,showTicks=true,names=['\\mathrm{Re}','\\mathrm{Im}']) {
    const [x,y]=o;
    let art='';
    const minStep=Math.min(rx,ry)/4.5/k, decade=10**Math.floor(Math.log10(minStep));
    const step=[1,2,5,10].find(n=>n*decade>=minStep)*decade*k;
    for(let d=step;d<rx;d+=step) {
      for(const sign of [-1,1]) art+=line([x+sign*d,y-ry],[x+sign*d,y+ry],'grid');
    }
    for(let d=step;d<ry;d+=step) {
      for(const sign of [-1,1]) art+=line([x-rx,y+sign*d],[x+rx,y+sign*d],'grid');
    }
    if(showTicks) {
      const interval=num(step/k);
      art+=label(x+step-4,y+5,interval)+label(x+5,y-step-10,interval);
    }
    return art+arrow([x,y+ry],[x,y-ry],'#657f83',1,8,.65)+axisCaption(x,y-ry,names[1],'above')
      +arrow([x-rx,y],[x+rx,y],'#657f83',1,8,.65)+axisCaption(x+rx,y,names[0],'right');
  }
  function arc(o,r,start,turn,color) {
    if(!turn||!r)return '';
    const position=angle=>[o[0]+r*Math.cos(angle),o[1]-r*Math.sin(angle)].join(' ');
    const count=Math.ceil(Math.abs(turn)/Math.PI),sweep=turn>0?0:1;
    let d='M '+position(start);
    for(let i=1;i<=count;i++)d+=' A '+r+' '+r+' 0 0 '+sweep+' '+position(start+turn*i/count);
    return '<path class="angle-arc" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round"/>';
  }
  let planeKey;
  function planeForms(v,host,componentDigits=2) {
    const key=v?v.join('/')+'/'+componentDigits:'undefined';
    if(key===planeKey) return;
    planeKey=key;
    if(!v) {
      host.textContent='Dělení nulou není definováno.';
      return;
    }
    const [a,b]=v;
    const r=Math.hypot(a,b), phi=b===0&&a<0?180:Math.atan2(b,a)*180/Math.PI;
    const losesPrecision=(n,digits)=>Math.abs(n-Number(n.toFixed(digits)))>1e-12;
    const rounded=losesPrecision(r,2)||losesPrecision(phi,1);
    const lhs='\\overline{z}', prefix=lhs+(rounded?'\\approx ':'=');
    const phase=num(phi,1)+'^\\circ';
    const imaginary=b===0?'':(b<0?'-':a?'+':'')+'j'+(Math.abs(b)===1?'':num(Math.abs(b),componentDigits));
    const zero=lhs+'=0,\\quad \\theta\\;\\text{neurčen}';
    const rows=[
      ['Složkový tvar',lhs+(losesPrecision(a,componentDigits)||losesPrecision(b,componentDigits)?'\\approx ':'=')+(a||!b?num(a,componentDigits):'')+imaginary],
      ['Polární tvar',r?prefix+num(r)+'\\angle('+phase+')':zero],
      ['Exponenciální tvar',r?prefix+num(r)+'\\,e^{j('+phase+')}':zero]
    ];
    host.innerHTML=rows.map(([name,formula])=>'<div><strong>'+name+'</strong><span class="equation">'+tex('\\vphantom{e^{j(-180^\\circ)}_{m}}'+formula)+'</span></div>').join('');
  }
  function construct(o,xy,points,op,result,progress,colors){
    const ends=points.map(xy);let art='';
      if(result) {
        const end=xy(result);
        if(op==='+'||op==='-') {
          const subtract=op==='-';
          const stage=subtract?Math.max(0,(progress-.35)/.65):progress;
          if(subtract) {
            const opposite=M.rotate(points[1],Math.PI*Math.min(1,progress/.35));
            art+=arrow(o,xy(opposite),colors[1],.5);
            if(progress===1) art+=arrow(ends[1],ends[0],colors[2],.55);
          }
          const joint=[end[0],ends[0][1]];
          const horizontal=[ends[0][0]+(joint[0]-ends[0][0])*Math.min(1,stage*2),joint[1]];
          art+=line(ends[0],horizontal,'axis hint',colors[1]);
          if(stage>.5) {
            const vertical=[joint[0],joint[1]+(end[1]-joint[1])*(stage*2-1)];
            art+=line(joint,vertical,'axis hint',colors[1]);
          }
          if(!subtract||progress>=.35){
            const tail=M.scale(points[0],stage);
            const delta=subtract?M.scale(points[1],-1):points[1];
            art+=arrow(xy(tail),xy(M.add(tail,delta)),colors[1],.75);
          }
          if(progress===1) art+=arrow(o,end,colors[2]);
        } else {
          const base=M.arg(points[0])??0, turn=(op==='/'?-1:1)*(M.arg(points[1])??0);
          const length=M.size(points[0])+(M.size(result)-M.size(points[0]))*Math.min(1,2*progress);
          const rotation=turn*Math.max(0,2*progress-1);
          art+=arrow(o,progress===1?end:xy(M.polar(length,base+rotation)),colors[2]);
          if(length&&progress>.5) art+=arc(o,37,base,rotation,colors[2]);
        }
      }
    return art;
  }
  return {line,dot,label,handleMarker,axisCaption,sizeAxisCaptions,arrow,axes,arc,planeForms,construct};
}

function createWaveDrawing(colors,label,dashed=2){
  function wavePoints(fn,start,end,y,scale) {
    return Array.from({length:201},(_,i)=>[start+(end-start)*i/200,y-scale*fn(i/200)].join(',')).join(' ');
  }
  const waveStyles = colors.map((color,i)=>'stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'+(i===dashed?' stroke-dasharray="7 5"':''));
  function legendItem(x,y,symbol,color,style) {
    return '<line x1="'+x+'" y1="'+y+'" x2="'+(x+26)+'" y2="'+y+'" '+style+'/>'+label(x+31,y-11,symbol,color);
  }
  const waveShading=(i,points,start,end,y,r)=>shadeWaveTrace('wave-'+i,colors[i],points,start,end,y,r);
  return {wavePoints,waveStyles,legendItem,waveShading};
}

  function shadeWaveTrace(id,color,points,start,end,y,r) {
    // Clip the soft edge to the area between the trace and the zero axis.
    const x=start-1, top=y-r-1;
    return '<defs><polyline id="'+id+'" points="'+points+'"/>'+
      '<clipPath id="'+id+'-area"><polygon points="'+start+','+y+' '+points+' '+end+','+y+'"/></clipPath>'+
      '<filter id="'+id+'-fade" filterUnits="userSpaceOnUse" x="'+x+'" y="'+top+'" width="'+(end-start+2)+'" height="'+(2*r+2)+'" color-interpolation-filters="sRGB">'+
      '<feGaussianBlur stdDeviation="7"/></filter></defs>'+
      '<g clip-path="url(#'+id+'-area)"><use href="#'+id+'" fill="none" stroke="'+color+'" stroke-width="16" stroke-opacity=".44" filter="url(#'+id+'-fade)"/></g>';
  }
