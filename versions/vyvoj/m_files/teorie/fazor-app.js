'use strict';
(() => {
  const M = PhasorModel, $ = id => document.getElementById(id), svg = $('drawing');
  if(location.protocol==='file:'||new URLSearchParams(location.search).has('vyvoj')){
    const next=document.createElement('a');
    next.href='operace.html';
    next.textContent='Navazující pokus · Geometrie komplexních operací';
    $('lesson-4').content.append(next);
  }
  const colors = ['#286db7', '#bd5d17', '#168052'];
  $('controls').style.setProperty('--first-wave',colors[0]);
  $('controls').style.setProperty('--second-wave',colors[1]);
  const names = ['Součet sinusovek','Komplexory','Komplexory a fázory','Komplexní rovina','Čtvrtotáčky','Zpět k sinusovkám'];
  const state = {scene:0,a:8,b:6,phase:60,time:0,run:true,sum:true,
    point:[2,1],unit:[1,0],history:[],trail:true,chain:0};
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
  let dirty = true, elapsed, change, capture, coords, readout;
  const playingScene = () => state.scene === 1 || state.scene === 2 || state.scene === 5;
  const button = (id,name,on) => '<button data-action="'+id+'"'+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+name+'</button>';
  const stops={a:'amplitude',b:'amplitude',phase:'phase',time:'time'};
  const range = (id,caption,min,max,step) => '<label>'+tex(caption)+' <output id="val-'+id+'"></output><input data-range="'+id+'" type="range" list="stops-'+stops[id]+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[id]+'"></label>';
  function controls() {
    $('scenes').innerHTML = names.map((name,i)=>'<button data-scene="'+i+'"'+(state.scene===i?' aria-current="step"':'')+'>'+name+'</button>').join('');
    $('sceneTitle').textContent=names[state.scene];
    const s=state.scene;
    const lesson=$('lesson');
    if(lesson.dataset.guideScene!==String(s)) {
      const content=$('lesson-'+s).content.cloneNode(true);
      for(const field of content.querySelectorAll('[data-tex]')) field.innerHTML=tex(field.dataset.tex);
      lesson.replaceChildren(content);
      lesson.dataset.guideScene=String(s);
    }
    let html='';
    $('pairEquations').hidden=s!==2;
    $('planeEquations').hidden=s<3||s>4;
    $('controls').hidden=s===3;
    $('planeReset').hidden=s!==3;
    if(s<3 || s===5) html+=range('a','U_{1m}',0,10,.1)+range('b','U_{2m}',0,10,.1)+range('phase','\\Delta\\varphi',-180,180,1);
    if(s===0) html+=button('p0','Ve fázi')+button('p90',tex('90^\\circ'))+button('p180','Protifáze')+button('cancel','Vyrušení');
    if(s===1) html+=button('sum','Zobrazit součet',state.sum);
    if(s===4) {
      html+='<span class="quarter-turns" role="group" aria-label="Čtvrtotáčky">'+button('m3',tex('\\times j'))+button('m4',tex('\\times(-j)'))+'</span>';
      html+=button('reset','Výchozí šipka')+button('trail','Předchozí polohy',state.trail);
    }
    if(playingScene()) html+=button('play',state.run?'Pozastavit':'Přehrát')+range('time','t',0,1,.001);
    $('controls').innerHTML=html;
  }
  const {line,dot,label,handleMarker,axisCaption,sizeAxisCaptions,arrow,axes,arc,planeForms}=createPhasorDrawing(tex);
  const {wavePoints,waveStyles,legendItem,waveShading}=createWaveDrawing(colors,label);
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
    const s=state.scene, final=s===5, split=s===1||final, stacked=split&&w<680;
    const o=[split&&!stacked?w*.23:w/2,stacked?h*.25:h*.49];
    const y=s===0?h/2:stacked?h*.74:o[1];
    const r=s===0?Math.max(1,h/2-52):Math.min(w*(split&&!stacked?.185:.37),h*(stacked?.18:.36));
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
  function numbers(w,h,now) {
    const s=state.scene, o=[(w-24)/2,(h+20)/2], rx=Math.max(1,o[0]-17), ry=Math.max(1,(h-68)/2);
    const points=[s===3?state.point:state.unit];
    const extent=s===3?3.5:Math.max(1.7,1.14*M.size(state.unit),1.14*M.size(change?.end??state.unit));
    const k=capture&&coords?coords.k:Math.min(rx,ry)/extent;
    const xy=screen(o,k), ends=points.map(xy);
    coords={o,k,rx,ry};
    planeForms(points[0],$('planeEquations'));
    let art=axes(o,rx,ry,k,s!==4), value='';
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
    for(let i=0;i<points.length;i++) {
      art+=arrow(o,ends[i],colors[i])+handleMarker(ends[i],colors[i],i);
    }
    return [art,value];
  }
  function paint(now) {
    const mobile=matchMedia('(max-width:600px) and (orientation:portrait)').matches;
    const rect=mobile?svg.getBoundingClientRect():null;
    const w=mobile?rect.width:svg.clientWidth, h=mobile?rect.height:svg.clientHeight;
    if(!w||!h) return;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const [art,value]=state.scene===2?compareRotation(w,h):state.scene<2||state.scene===5?waves(w,h):numbers(w,h,now);
    svg.innerHTML=art;
    sizeAxisCaptions(svg);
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
    if(dirty) paint(now);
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
      const limit=Math.min(edge,state.scene===4?3.3:Infinity);
      return Math.max(-limit,Math.min(limit,Math.round(n*20)/20));
    };
    const p=[bound((pos.x-coords.o[0])/coords.k,coords.rx),bound((coords.o[1]-pos.y)/coords.k,coords.ry)];
    if(state.scene===3) state.point=p;
    if(state.scene===4&&M.size(p)>.025) {state.unit=p;state.chain=0;}
    dirty=true;
  };
  svg.onlostpointercapture=()=>{capture=null;dirty=true;};
  $('planeReset').onclick=()=>{state.point=[0,0];dirty=true;};
  $('guide').onclick=()=>$('explanation').showModal();
  new ResizeObserver(()=>{dirty=true;}).observe(svg);
  controls();
  requestAnimationFrame(tick);
})();
