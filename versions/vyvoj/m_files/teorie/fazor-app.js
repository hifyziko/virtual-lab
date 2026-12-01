'use strict';
(() => {
  const M = PhasorModel, $ = id => document.getElementById(id), svg = $('drawing');
  const colors = ['#286db7', '#bd5d17', '#168052'];
  $('controls').style.setProperty('--first-wave',colors[0]);
  $('controls').style.setProperty('--second-wave',colors[1]);
  const names = ['Součet sinusovek','Komplexory','Komplexory a fázory','Komplexní rovina','Čtvrtotáčky','Početní operace','Zpět k sinusovkám'];
  const state = {scene:0,a:8,b:6,phase:60,time:0,run:true,sum:true,
    point:[2,1],unit:[1,0],history:[],trail:true,chain:0,points:[[1.6,.9],[.8,1.1]],op:'+'};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) state.run = false;
  const memo = new Map();
  function tex(s) {
    if (!memo.has(s)) {
      if (memo.size > 2000) memo.clear();
      memo.set(s,katex.renderToString(s,{throwOnError:false}));
    }
    return memo.get(s);
  }
  const num = (n,k=2) => String(Number(n.toFixed(k))).replace('.','{,}');
  const deg = a => num(a * 180 / Math.PI,1)+'^\\circ';
  const unit = n => num(n)+'\\,\\mathrm V';
  const angle = v => M.arg(v) === null ? '\\text{úhel neurčen}' : deg(M.arg(v));
  let dirty = true, elapsed, change, construction, capture, coords, readout;
  const playingScene = () => state.scene === 1 || state.scene === 2 || state.scene === 6;
  const button = (id,name,on) => '<button data-action="'+id+'"'+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+name+'</button>';
  const stops={a:'amplitude',b:'amplitude',phase:'phase',time:'time'};
  const range = (id,caption,min,max,step) => '<label>'+tex(caption)+' <output id="val-'+id+'"></output><input data-range="'+id+'" type="range" list="stops-'+stops[id]+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[id]+'"></label>';
  function controls() {
    $('scenes').innerHTML = names.map((name,i)=>'<button data-scene="'+i+'"'+(state.scene===i?' aria-current="step"':'')+'>'+name+'</button>').join('');
    $('sceneTitle').textContent=names[state.scene];
    const s=state.scene;
    $('result').classList.toggle('operation-equation',s===5);
    const lesson=$('lesson');
    if(lesson.dataset.guideScene!==String(s)) {
      const content=$('lesson-'+s).content.cloneNode(true);
      for(const field of content.querySelectorAll('[data-tex]')) field.innerHTML=tex(field.dataset.tex);
      lesson.replaceChildren(content);
      lesson.dataset.guideScene=String(s);
    }
    let html='';
    $('pairEquations').hidden=s!==2;
    $('planeEquations').hidden=s<3||s>5;
    $('controls').hidden=s===3;
    $('planeReset').hidden=s!==3;
    if(s<3 || s===6) html+=range('a','U_{1m}',0,10,.1)+range('b','U_{2m}',0,10,.1)+range('phase','\\Delta\\varphi',-180,180,1);
    if(s===0) html+=button('p0','Ve fázi')+button('p90',tex('90^\\circ'))+button('p180','Protifáze')+button('cancel','Vyrušení');
    if(s===1) html+=button('sum','Zobrazit součet',state.sum);
    if(s===4) {
      html+=['2','0{,}5','(-1)'].map((v,i)=>button('m'+i,tex('\\times '+v))).join('');
      html+='<span class="quarter-turns" role="group" aria-label="Čtvrtotáčky">'+button('m3',tex('\\times j'))+button('m4',tex('\\times(-j)'))+'</span>';
      html+=button('reset','Výchozí šipka')+button('trail','Předchozí polohy',state.trail);
    }
    if(s===5) html+=['Sčítání','Odčítání','Násobení','Dělení'].map((v,i)=>button('o'+i,v,state.op==='+ - * /'.split(' ')[i])).join('')+button('construct','Přehrát konstrukci')+button('zero2','Druhé číslo do počátku');
    if(playingScene()) html+=button('play',state.run?'Pozastavit':'Přehrát')+range('time','t',0,1,.001);
    $('controls').innerHTML=html;
  }
  const line = (a,b,cls='axis',color='') => '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="'+cls+'"'+(color?' style="stroke:'+color+'"':'')+'/>';
  const dot = (p,r,attrs) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" '+attrs+'/>';
  const label = (x,y,s,color='#385356') => '<foreignObject x="'+x+'" y="'+y+'" width="95" height="24"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+color+'">'+tex(s)+'</div></foreignObject>';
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
  function axes(o,rx,ry,k) {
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
    if(state.scene!==4) {
      const interval=num(step/k);
      art+=label(x+step-4,y+5,interval)+label(x+5,y-step-10,interval);
    }
    return art+arrow([x,y+ry],[x,y-ry],'#657f83',1,8,.65)+axisCaption(x,y-ry,'\\mathrm{Im}','above')
      +arrow([x-rx,y],[x+rx,y],'#657f83',1,8,.65)+axisCaption(x+rx,y,'\\mathrm{Re}','right');
  }
  function arc(o,r,start,turn,color) {
    const p=Array.from({length:25},(_,i)=>{
      const [x,y]=M.polar(r,start+turn*i/24);
      return [o[0]+x,o[1]-y].join(',');
    });
    return '<polyline points="'+p.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2"/>';
  }
  function wavePoints(fn,start,end,y,scale) {
    return Array.from({length:201},(_,i)=>[start+(end-start)*i/200,y-scale*fn(i/200)].join(',')).join(' ');
  }
  const waveStyles = colors.map((color,i)=>'stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'+(i===2?' stroke-dasharray="7 5"':''));
  function legendItem(x,y,symbol,color,style) {
    return '<line x1="'+x+'" y1="'+y+'" x2="'+(x+26)+'" y2="'+y+'" '+style+'/>'+label(x+31,y-11,symbol,color);
  }
  function waveShading(i,points,start,end,y,r) {
    // Clip the soft edge to the area between the trace and the zero axis.
    const id='wave-'+i, x=start-1, top=y-r-1;
    return '<defs><polyline id="'+id+'" points="'+points+'"/>'+
      '<clipPath id="'+id+'-area"><polygon points="'+start+','+y+' '+points+' '+end+','+y+'"/></clipPath>'+
      '<filter id="'+id+'-fade" filterUnits="userSpaceOnUse" x="'+x+'" y="'+top+'" width="'+(end-start+2)+'" height="'+(2*r+2)+'" color-interpolation-filters="sRGB">'+
      '<feGaussianBlur stdDeviation="7"/></filter></defs>'+
      '<g clip-path="url(#'+id+'-area)"><use href="#'+id+'" fill="none" stroke="'+colors[i]+'" stroke-width="16" stroke-opacity=".44" filter="url(#'+id+'-fade)"/></g>';
  }
  function phasorAxes(o,r,paired=false) {
    const [x,y]=o;
    let art=dot(o,r/2,'class="magnitude-ring"')+dot(o,r,'class="magnitude-ring"');
    for(let i=-4;i<=4;i++) {
      if(!i) continue;
      const d=r*i/4, tick=i%2===0?4:2.5;
      art+=line([x+d,y-tick],[x+d,y+tick],'scale-tick')+line([x-tick,y+d],[x+tick,y+d],'scale-tick');
      if(i>0&&i%2===0) {
        art+=paired?label(x+7,y-d-10,unit(5*i),'#63777a'):
          '<text x="'+(x+7)+'" y="'+(y-d+4)+'" class="scale-value">'+(5*i)+'</text>';
      }
    }
    const units=paired?'':'V';
    return art+arrow([x,y+r],[x,y-r-9],'#526b72',1,8,.65)+axisCaption(x,y-r-9,'\\mathrm{Im}','above',units)+
      arrow([x-r,y],[x+r+9,y],'#526b72',1,8,.65)+axisCaption(x+r+9,y,'\\mathrm{Re}','right',units);
  }
  const screen = (o,k) => ([a,b]) => [o[0]+a*k,o[1]-b*k];
  const direct = t => state.a*Math.sin(M.tau*t)+state.b*Math.sin(M.tau*t+M.radians(state.phase));
  let equationKey='';
  function compareRotation(w,h) {
    const signals=M.signals(state.a,state.b,state.phase);
    const key=[state.a,state.b,state.phase].join('/');
    if(key!==equationKey) {
      $('pairEquations').innerHTML=[true,false].map(rotating=>'<div><strong>'+(rotating?'Komplexory':'Fázory')+'</strong>'+signals.map((v,i)=>{
        const index=['1','2','\\Sigma'][i], phase=M.arg(v);
        const symbol=rotating?'\\overline{u}_{'+index+'}(t)':'\\overline{U}_{'+index+' m}';
        const rotation=rotating?'\\,e^{j\\omega t}':'';
        const value=phase===null?'0\\,\\mathrm{V},\\;\\varphi\\;\\text{neurčena}':
          num(M.size(v))+'\\,e^{'+(phase<0?'-j':'j')+deg(Math.abs(phase))+'}'+rotation+'\\,\\mathrm{V}';
        return '<span class="equation" style="color:'+colors[i]+'">'+tex(symbol+'='+value)+'</span>';
      }).join('')+'</div>').join('');
      equationKey=key;
    }
    const stacked=w<580, panelWidth=stacked?w:w/2, panelHeight=stacked?h/2:h;
    const r=Math.max(1,Math.min(panelWidth/2-66,(panelHeight-88)/2));
    let art=stacked?line([0,panelHeight],[w,panelHeight],'grid'):line([w/2,4],[w/2,h-4],'grid');
    for(let panel=0;panel<2;panel++) {
      const top=stacked?panel*panelHeight:0, x=stacked?w/2:(panel+.5)*panelWidth, o=[x,top+(panelHeight+36)/2];
      art+='<text x="'+x+'" y="'+(top+19)+'" class="pair-title">'+(panel===0?'Komplexory':'Fázory')+'</text>';
      art+=phasorAxes(o,r,true);
      const tips=signals.map(v=>screen(o,r/20)(panel===0?M.rotate(v,M.tau*state.time):v));
      art+=line(tips[0],tips[2],'axis hint',colors[1])+line(tips[1],tips[2],'axis hint',colors[0]);
      for(const i of [2,0,1]) art+=arrow(o,tips[i],colors[i]);
    }
    return [art,''];
  }
  function waves(w,h) {
    const s=state.scene, final=s===6, split=s===1||final, stacked=split&&w<680;
    const o=[split&&!stacked?w*.23:w/2,stacked?h*.25:h*.49];
    const y=s===0?h/2:stacked?h*.74:o[1];
    const r=s===0?Math.max(1,h/2-36):Math.min(w*(split&&!stacked?.185:.37),h*(stacked?.18:.36));
    const maximum=20, k=r/maximum;
    const time=state.time, initial=M.signals(state.a,state.b,state.phase);
    const tips=initial.map(v=>screen(o,k)(M.rotate(v,M.tau*time)));
    const show=s===0||final||state.sum;
    let art='';
    if(s!==0) {
      art+=phasorAxes(o,r);
      if(show) art+=line(tips[0],tips[2],'axis hint',colors[1])+line(tips[1],tips[2],'axis hint',colors[0])+arrow(o,tips[2],colors[2]);
      art+=initial.slice(0,2).map((_,i)=>arrow(o,tips[i],colors[i])).join('');
    }
    const start=split&&!stacked?w*.49:43, end=w-60, cursor=start+(end-start)*time;
    art+='<rect x="'+start+'" y="'+(y-r)+'" width="'+(end-start)+'" height="'+(2*r)+'" fill="#f6fafb"/>';
    art+=axisCaption(start,y-r-7,'u','above','V');
    if(s===0) {
      for(const v of [-15,-5,5,15]) art+=line([start,y-k*v],[end,y-k*v],'grid');
      for(let i=1;i<8;i+=2) {
        const x=start+(end-start)*i/8;
        art+=line([x,y-r],[x,y+r],'grid');
      }
    }
    for(const v of [-maximum,-maximum/2,0,maximum/2,maximum]) {
      if(v) art+=line([start,y-k*v],[end,y-k*v],'grid');
      art+='<foreignObject x="'+(start-42)+'" y="'+(y-k*v-10)+'" width="36" height="24"><div xmlns="http://www.w3.org/1999/xhtml" style="text-align:right">'+tex(String(v))+'</div></foreignObject>';
    }
    for(let i=0;i<5;i++) {
      const x=start+(end-start)*i/4;
      if(i) art+=line([x,y-r],[x,y+r],'grid');
      art+=label(x-9,y+r+5,num(i/4));
    }
    if(split) art+=line([cursor,y-r],[cursor,y+r],'axis hint');
    const count=show?3:2;
    let outlines='',projections='';
    for(let i=0;i<count;i++) {
      const color=colors[i], fn=i===2&&s===0?direct:t=>M.sample(initial[i],t);
      const points=wavePoints(fn,start,end,y,k);
      if(M.size(initial[i])>0) art+=waveShading(i,points,start,end,y,r);
      outlines+='<polyline class="wave-trace" points="'+points+'" fill="none" '+waveStyles[i]+'/>';
      art+=legendItem(start+69+i*64,y-r-16,['u_1','u_2','u_1+u_2'][i],color,waveStyles[i]);
      if(!split) continue;
      const point=[cursor,y-k*fn(time)], projection=[o[0],tips[i][1]];
      if(!final||i===2) {
        projections+=line(tips[i],projection,'axis hint',color)+arrow(o,projection,color,.45);
        if(stacked) {
          const edge=w-9;
          projections+=line(tips[i],[edge,tips[i][1]],'axis hint',color)+line([edge,tips[i][1]],[edge,point[1]],'axis hint',color)+line([edge,point[1]],point,'axis hint',color);
        } else projections+=line(tips[i],point,'axis hint',color);
      }
      projections+=dot(point,3.8,'fill="white" stroke="'+color+'" stroke-width="1.6"');
    }
    art+=arrow([start,y+r],[start,y-r-7],'#657f83',1,9,.8);
    art+=arrow([start,y],[end+9,y],'#657f83',1,9,.8);
    art+=axisCaption(end+9,y,'t','right','s');
    art+=outlines+projections;
    if(final) {
      const phase=M.arg(initial[2]);
      const expression=phase===null?'0':num(M.size(initial[2]))+'\\sin(\\omega t'+(phase<0?'-':'+')+deg(Math.abs(phase))+')';
      return [art,'u_{\\Sigma}(t)='+expression+'\\,\\mathrm{V}'];
    }
    return [art,show?'U_{\\Sigma m}='+unit(M.size(initial[2]))+'\\quad\\varphi_\\Sigma:\\ '+angle(initial[2]):''];
  }
  let planeKey;
  function planeForms(v) {
    const key=v?v.join('/'):'undefined';
    if(key===planeKey) return;
    planeKey=key;
    if(!v) {
      $('planeEquations').textContent='Dělení nulou není definováno.';
      return;
    }
    const [a,b]=v;
    const r=Math.hypot(a,b), phi=b===0&&a<0?180:Math.atan2(b,a)*180/Math.PI;
    const losesPrecision=(n,digits)=>Math.abs(n-Number(n.toFixed(digits)))>1e-12;
    const rounded=losesPrecision(r,2)||losesPrecision(phi,1);
    const lhs='\\overline{z}', prefix=lhs+(rounded?'\\approx ':'=');
    const phase=num(phi,1)+'^\\circ';
    const imaginary=b===0?'':(b<0?'-':a?'+':'')+'j'+(Math.abs(b)===1?'':num(Math.abs(b)));
    const zero=lhs+'=0,\\quad \\theta\\;\\text{neurčen}';
    const rows=[
      ['Složkový tvar',lhs+(losesPrecision(a,2)||losesPrecision(b,2)?'\\approx ':'=')+(a||!b?num(a):'')+imaginary],
      ['Polární tvar',r?prefix+num(r)+'\\angle('+phase+')':zero],
      ['Exponenciální tvar',r?prefix+num(r)+'\\,e^{j('+phase+')}':zero]
    ];
    $('planeEquations').innerHTML=rows.map(([name,formula])=>'<div><strong>'+name+'</strong><span class="equation">'+tex('\\vphantom{e^{j(-180^\\circ)}_{m}}'+formula)+'</span></div>').join('');
  }
  function numbers(w,h,now) {
    const s=state.scene, o=[(w-24)/2,(h+20)/2], rx=Math.max(1,o[0]-10), ry=Math.max(1,(h-42)/2);
    const points=s===3?[state.point]:s===4?[state.unit]:state.points;
    const op=state.op, result=s===5?M.operation(...points,op):null;
    const extent=s===3?3.5:s===4?Math.max(1.7,1.14*M.size(state.unit),1.14*M.size(change?.end??state.unit)):Math.max(3,...points.map(M.size),result?1.12*M.size(result):0);
    const k=capture&&coords?coords.k:Math.min(rx,ry)/extent;
    const xy=screen(o,k), ends=points.map(xy);
    coords={o,k,rx,ry};
    planeForms(s===5?result:points[0]);
    let art=axes(o,rx,ry,k), value='';
    if(s===3) {
      const a=xy([state.point[0],0]);
      art+=line(o,a,'axis',colors[0])+line(a,ends[0],'axis hint',colors[1]);
      if(state.point[0]) art+=label((o[0]+a[0])/2,o[1]+10,'a',colors[0]);
      if(state.point[1]) art+=label(a[0]+8,(a[1]+ends[0][1])/2,'b',colors[1]);
      if(M.arg(state.point)!==null) art+=arc(o,26,0,M.arg(state.point),'#547579');
    }
    if(s===4) {
      art+=dot(o,k,'fill="none" stroke="#79989a" stroke-width="2"');
      art+=label(o[0]+k+4,o[1]+6,'1')+label(o[0]-k-18,o[1]+6,'-1');
      art+=label(o[0]+6,o[1]-k-17,'j')+label(o[0]+6,o[1]+k,'-j');
      if(state.trail) for(const v of state.history) art+=arrow(o,xy(v),colors[0],.25);
      if(state.chain===2&&!change) value='1\\to j\\to-1\\qquad j\\cdot j=j^2=-1';
    }
    if(s===5) {
      const progress=!construction||reduce?1:Math.min(1,(now-construction)/1350);
      if(progress===1) construction=null;
      value='\\overline{z}=\\overline{z}_1'+({'+':'+','-':'-','*':'\\,\\cdot\\,','/':'/'}[op])+'\\overline{z}_2';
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
          if(progress===1) art+=arrow(ends[0],end,colors[1],.75);
          if(progress===1) art+=arrow(o,end,colors[2]);
        } else {
          const base=M.arg(points[0])??0, turn=(op==='/'?-1:1)*(M.arg(points[1])??0);
          const length=M.size(points[0])+(M.size(result)-M.size(points[0]))*Math.min(1,2*progress);
          const rotation=turn*Math.max(0,2*progress-1);
          art+=arrow(o,progress===1?end:xy(M.polar(length,base+rotation)),colors[2]);
          if(length&&progress>.5) art+=arc(o,37,base,rotation,colors[2]);
        }
      }
    }
    for(let i=0;i<points.length;i++) {
      art+=arrow(o,ends[i],colors[i])+dot(ends[i],7.5,'fill="white" stroke="'+colors[i]+'" stroke-width="2"');
      art+=dot(ends[i],12,'class="handle" data-handle="'+i+'" fill="transparent"');
      if(s===5) art+=label(ends[i][0]+11,ends[i][1]-22,'\\overline{z}_'+(i+1),colors[i]);
    }
    return [art,value];
  }
  function paint(now) {
    const mobile=matchMedia('(max-width:600px) and (orientation:portrait)').matches;
    const rect=mobile?svg.getBoundingClientRect():null;
    const w=mobile?rect.width:svg.clientWidth, h=mobile?rect.height:svg.clientHeight;
    if(!w||!h) return;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const [art,value]=state.scene===2?compareRotation(w,h):state.scene<2||state.scene===6?waves(w,h):numbers(w,h,now);
    svg.innerHTML=art;
    if(value!==readout) {
      $('result').innerHTML=value?value.split(/\\q?quad\s*/).map(part=>'<span>'+tex(part)+'</span>').join(''):'';
      readout=value;
    }
    const timeValue=state.time.toFixed(3).replace('.','{,}')+'\\,\\mathrm s';
    for(const [id,value] of Object.entries({a:unit(state.a),b:unit(state.b),phase:deg(M.radians(state.phase)),time:timeValue})) {
      const out=$('val-'+id);
      if(out&&out.dataset.tex!==value) {
        out.innerHTML=tex(value);
        out.dataset.tex=value;
      }
    }
    dirty=false;
  }
  function tick(now) {
    const dt=elapsed===undefined?0:(now-elapsed)/1000;
    elapsed=now;
    if(playingScene()&&state.run) {
      state.time=(state.time+Math.min(dt,.1)/8)%1;
      $('controls').querySelector('[data-range="time"]').value=state.time;
      dirty=true;
    }
    if(change) {
      const p=reduce?1:Math.min(1,(now-change.start)/460), q=p*p*(3-2*p);
      state.unit=p===1?change.end:M.scale(M.rotate(change.from,change.turn*q),1+(change.factor-1)*q);
      if(p===1) change=null;
      dirty=true;
    }
    if(dirty||construction) paint(now);
    requestAnimationFrame(tick);
  }
  function multiplyUnit(i) {
    const from=state.unit, [x,y]=from, end=[[2*x,2*y],[x/2,y/2],[-x,-y],[-y,x],[y,-x]][i];
    if(M.size(end)<.025 || M.size(end)>128) return;
    state.history=[...state.history.slice(-5),from];
    state.chain=i===3&&x===1&&y===0?1:i===3&&state.chain===1?2:0;
    change={from,end,start:performance.now(),factor:[2,.5,1,1,1][i],turn:[0,0,Math.PI,Math.PI/2,-Math.PI/2][i]};
  }
  $('scenes').onclick=e=>{
    const b=e.target.closest('[data-scene]');
    if(!b) return;
    state.scene=Number(b.dataset.scene);
    construction=null;
    controls();
    $('scenes').querySelector('[aria-current]').focus();
    dirty=true;
  };
  function pauseTime() {
    state.run=false;
    $('controls').querySelector('[data-action="play"]').textContent='Přehrát';
  }
  $('controls').onpointerdown=e=>{
    if(e.target.dataset.range==='time'&&e.button===0) pauseTime();
  };
  $('controls').oninput=e=>{
    const key=e.target.dataset.range;
    if(!key) return;
    state[key]=Number(e.target.value);
    if(key==='time') pauseTime();
    dirty=true;
  };
  $('controls').onclick=e=>{
    const b=e.target.closest('[data-action]');
    if(!b) return;
    const id=b.dataset.action;
    if(/^p\d/.test(id)) state.phase=Number(id.slice(1));
    if(id==='cancel') {state.a=state.a||5;state.b=state.a;state.phase=180;}
    if(id==='sum') state.sum=!state.sum;
    if(id==='trail') state.trail=!state.trail;
    if(id==='reset') {change=null;state.unit=[1,0];state.history=[];state.chain=0;}
    if(/^m\d/.test(id)&&!change) multiplyUnit(Number(id[1]));
    if(/^o\d/.test(id)) {state.op='+-*/'[Number(id[1])];construction=performance.now();}
    if(id==='construct') construction=performance.now();
    if(id==='zero2') state.points[1]=[0,0];
    if(id==='play') state.run=!state.run;
    controls();
    $('controls').querySelector('[data-action="'+id+'"]')?.focus();
    dirty=true;
  };
  svg.onpointerdown=e=>{
    const handle=e.target.closest('[data-handle]');
    if(!handle) return;
    capture={index:Number(handle.dataset.handle)};
    change=null;
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove=e=>{
    if(!capture) return;
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const bound=(n,radius)=>{
      const edge=Math.floor(Math.max(0,radius-12)/coords.k*20)/20;
      const limit=Math.min(edge,state.scene===5?2.7:state.scene===4?3.3:Infinity);
      return Math.max(-limit,Math.min(limit,Math.round(n*20)/20));
    };
    const p=[bound((pos.x-coords.o[0])/coords.k,coords.rx),bound((coords.o[1]-pos.y)/coords.k,coords.ry)];
    if(state.scene===3) state.point=p;
    if(state.scene===4&&M.size(p)>.025) {state.unit=p;state.chain=0;}
    if(state.scene===5) state.points[capture.index]=p;
    dirty=true;
  };
  svg.onlostpointercapture=()=>{capture=null;dirty=true;};
  $('planeReset').onclick=()=>{state.point=[0,0];dirty=true;};
  $('guide').onclick=()=>$('explanation').showModal();
  new ResizeObserver(()=>{dirty=true;}).observe(svg);
  controls();
  requestAnimationFrame(tick);
})();
