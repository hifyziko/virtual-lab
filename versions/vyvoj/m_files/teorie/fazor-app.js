'use strict';
(() => {
  const M = PhasorModel, $ = id => document.getElementById(id), svg = $('drawing');
  const colors = ['#286db7', '#bd5d17', '#168052'];
  const names = ['Součet sinusovek','Rotující šipky','Společná rotace','Komplexní rovina','Čtvrtotáčky','Početní operace','Zpět k sinusovkám'];
  const notes = [
    'Odhadni výsledek, potom zobraz součet. Zkus protifázi a vyrušení. Nešlo by to spočítat jednodušeji, bez práce s celými sinusovkami?',
    'Zastav čas a přetáhni jezdec. Sleduj svislou souřadnici hrotu a stejně vysoko položený bod na křivce. Délka komplexoru určuje amplitudu, počáteční natočení fázi a rychlost otáčení frekvenci.',
    'Za běhu zapni pohled na fázory. Pohled postupně přebírá společné natočení všech šipek. Fázory zůstanou v klidu a čas běží. Fázor zachovává amplitudu a počáteční fázi. Frekvenci musíme znát a pro jeden diagram musí být společná. Jak můžeme s těmito šipkami počítat?',
    'Přetáhni hrot doleva a doprava. Přidej druhou osu a navštiv všechny kvadranty i počátek. Imaginární část je reálný koeficient svislé souřadnice. Imaginární člen vznikne jeho vynásobením imaginární jednotkou.',
    'Změň délku a obrať šipku. Existuje číslo, kterým můžeme otočit šipku jen o čtvrt otáčky? Zobraz čtvrtotáčky, vrať výchozí šipku a dvakrát použij kladnou imaginární jednotku. Pak přetáhni hrot a zkus totéž jinde.',
    'Přesouvej oba hroty. U rozdílu porovnej přiloženou opačnou šipku se spojnicí hrotů. U násobení a dělení sleduj nejdřív změnu délky a potom směru.',
    'Sečti fázory a obnov rotaci. Přepínej přímý součet a sleduj překrytí s rekonstruovanou zelenou křivkou. Geometrický vektor vyjadřuje velikost a směr ve svém prostoru. Komplexní číslo lze zobrazit bodem či šipkou v komplexní rovině. Komplexor je rotující reprezentace harmonické veličiny a fázor její stálá reprezentace. Natočení fázoru udává fázi skalárního napětí.'
  ];
  const math = [[],[],['\\overline{U_m}=U_m e^{j\\varphi}=U_m\\angle\\varphi','\\overline{U_m}(t)=\\overline{U_m}e^{j\\omega t}'],['z=a+jb=r\\angle\\theta=re^{j\\theta}','r=\\sqrt{a^2+b^2},\\quad\\theta=\\operatorname{atan2}(b,a)\\ (r>0)','a=r\\cos\\theta,\\quad b=r\\sin\\theta,\\quad\\operatorname{Im}z=b'],['j(a+jb)=-b+ja'],['z_1\\pm z_2=(a_1\\pm a_2)+j(b_1\\pm b_2)','z_1z_2=r_1r_2\\angle(\\theta_1+\\theta_2)','\\frac{z_1}{z_2}=\\frac{r_1}{r_2}\\angle(\\theta_1-\\theta_2)\\quad(z_2\\ne0)','e^{j\\theta}=\\cos\\theta+j\\sin\\theta'],['u_k(t)=\\operatorname{Im}\\{\\overline{U_{mk}}e^{j\\omega t}\\}','u_1(t)+u_2(t)=\\operatorname{Im}\\{(\\overline{U_{m1}}+\\overline{U_{m2}})e^{j\\omega t}\\}']];
  const state = {scene:0,a:5,b:3,phase:70,time:0,run:true,sum:false,view:0,target:0,plane:0,planeTarget:0,form:0,
    point:[2,0],unit:[1,0],quarter:false,history:[],trail:true,chain:0,points:[[1.6,.9],[.8,1.1]],op:'+',final:0,compare:true};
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
  const playingScene = () => state.scene === 1 || state.scene === 2 || state.scene === 6 && state.final === 2;
  const button = (id,name,on) => '<button data-action="'+id+'"'+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+name+'</button>';
  const range = (id,caption,min,max,step) => '<label>'+tex(caption)+' <output id="val-'+id+'"></output><input data-range="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[id]+'"></label>';
  function controls() {
    $('scenes').innerHTML = names.map((name,i)=>'<button data-scene="'+i+'"'+(state.scene===i?' aria-current="step"':'')+'>'+name+'</button>').join('');
    $('sceneTitle').textContent=names[state.scene];
    $('lesson').textContent=notes[state.scene];
    $('math').innerHTML=math[state.scene].map(f=>'<p>'+tex(f)+'</p>').join('') || '<p>Nejprve vyzkoušej pokus přímo ve scéně.</p>';
    let html='';
    const s=state.scene;
    if(s<3 || s===6) html+=range('a','U_{m1}',0,10,.1)+range('b','U_{m2}',0,10,.1)+range('phase','\\Delta\\varphi',-180,180,1);
    if(s===0) html+=button('p0','Ve fázi')+button('p90',tex('90^\\circ'))+button('p180','Protifáze')+button('cancel','Vyrušení');
    if(s<2) html+=button('sum','Zobrazit součet',state.sum);
    if(s===2) html+=button('r0','Komplexory',!state.target)+button('r1','Fázory',!!state.target);
    if(s===3) {
      html+=button('plane',state.planeTarget?'Reálná osa':'Přidat imaginární osu');
      if(state.planeTarget) html+=button('form',['Složkový tvar','Fázorový tvar','Exponenciální tvar'][state.form])+button('zero','Počátek');
    }
    if(s===4) {
      html+=['2','0{,}5','(-1)'].map((v,i)=>button('m'+i,tex('\\times '+v))).join('');
      html+=state.quarter?button('m3',tex('\\times j'))+button('m4',tex('\\times(-j)')):button('quarter','Přidat čtvrtotáčky');
      html+=button('reset','Výchozí šipka')+button('trail','Předchozí polohy',state.trail);
    }
    if(s===5) html+=['Sčítání','Odčítání','Násobení','Dělení'].map((v,i)=>button('o'+i,v,state.op==='+ - * /'.split(' ')[i])).join('')+button('construct','Přehrát konstrukci')+button('zero2','Druhé číslo do počátku');
    if(s===6) {
      html+=['Vstupní fázory','Sečíst fázory','Obnovit rotaci'].map((v,i)=>button('f'+i,v,state.final===i)).join('');
      if(state.final===2) html+=button('compare','Přímý časový součet',state.compare);
    }
    if(playingScene()) html+=button('play',state.run?'Pozastavit':'Přehrát')+range('time','t',0,1,.001);
    $('controls').innerHTML=html;
  }
  const line = (a,b,cls='axis',color='') => '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="'+cls+'"'+(color?' style="stroke:'+color+'"':'')+'/>';
  const dot = (p,r,attrs) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" '+attrs+'/>';
  const label = (x,y,s,color='#385356') => '<foreignObject x="'+x+'" y="'+y+'" width="95" height="24"><div xmlns="http://www.w3.org/1999/xhtml" style="color:'+color+'">'+tex(s)+'</div></foreignObject>';
  function arrow(a,b,color,opacity=1) {
    const d=M.add(b,M.scale(a,-1)), length=M.size(d);
    if(length<.35) return '';
    const u=M.scale(d,1/length), n=[-u[1],u[0]], head=Math.min(13,length*.58);
    const base=M.add(b,M.scale(u,-head)), shaft=Math.min(1.7,head*.18);
    const p=(v,w)=>M.add(v,M.scale(n,w)).join(',');
    return '<polygon fill="'+color+'" opacity="'+opacity+'" points="'+[p(a,shaft),p(base,shaft),p(base,head*.4),b.join(','),p(base,-head*.4),p(base,-shaft),p(a,-shaft)].join(' ')+'"/>';
  }
  function axes(o,r,v=1,voltage=false) {
    const [x,y]=o;
    let art='';
    for(let i=-4;i<=4;i++) {
      if(!i) continue;
      const d=r*i/5;
      art+=line([x-r,y+d],[x+r,y+d],'grid')+line([x+d,y-r],[x+d,y+r],'grid');
    }
    return '<g opacity="'+v+'">'+art+arrow([x,y+r*v],[x,y-r*v],'#8a9fa1')+label(x+7,y-r-15,voltage?'u\\;[\\mathrm V]':'\\mathrm{Im}')+'</g>'
      +arrow([x-r,y],[x+r,y],'#8a9fa1')+label(x+r-20,y+8,!voltage?'\\mathrm{Re}':'');
  }
  function arc(o,r,start,turn,color) {
    const p=Array.from({length:25},(_,i)=>{
      const [x,y]=M.polar(r,start+turn*i/24);
      return [o[0]+x,o[1]-y].join(',');
    });
    return '<polyline points="'+p.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2"/>';
  }
  function path(fn,start,end,y,scale,color,compare=false) {
    const p=Array.from({length:201},(_,i)=>[start+(end-start)*i/200,y-scale*fn(i/200)].join(','));
    return '<polyline points="'+p.join(' ')+'" fill="none" stroke="'+color+'" '+(compare?'stroke-width="1.6" stroke-dasharray="5 6"':'stroke-width="3"')+'/>';
  }
  const screen = (o,k) => ([a,b]) => [o[0]+a*k,o[1]-b*k];
  const direct = t => state.a*Math.sin(M.tau*t)+state.b*Math.sin(M.tau*t+M.radians(state.phase));
  function waves(w,h) {
    const s=state.scene, final=s===6, split=s===1||final, stacked=split&&w<680;
    const o=[split&&!stacked?w*.23:w/2,stacked?h*.25:h*.49];
    const y=stacked?h*.74:o[1];
    const r=Math.min(w*(split&&!stacked?.185:.37),h*(stacked?.18:.36)), maximum=Math.max(2,2*Math.ceil((state.a+state.b)/2)), k=r/maximum;
    const time=state.time%1, initial=M.signals(state.a,state.b,state.phase);
    const cycle=s===2?state.time*(1-state.view):final?state.time*state.view:time;
    const tips=initial.map(v=>screen(o,k)(M.rotate(v,M.tau*cycle)));
    const show=s===2||final&&state.final>0||!final&&state.sum;
    let art='';
    if(s!==0) {
      art+=axes(o,r,1,s===1);
      if(show) art+=line(tips[0],tips[2],'axis hint',colors[1])+line(tips[1],tips[2],'axis hint',colors[0])+arrow(o,tips[2],colors[2]);
      art+=initial.slice(0,2).map((_,i)=>arrow(o,tips[i],colors[i])).join('');
      if(s===2 && state.a && state.b) art+=arc(o,32,M.tau*cycle,M.radians(state.phase),'#547579')+label(o[0]+35,o[1]-28,'\\Delta\\varphi');
    }
    if(s!==2) {
      const start=split&&!stacked?w*.49:43, end=w-24, cursor=start+(end-start)*time;
      art+=label(start+4,y-r-27,'u\\;[\\mathrm V]');
      for(const v of [-maximum,-maximum/2,0,maximum/2,maximum]) {
        art+=line([start,y-k*v],[end,y-k*v],v?'grid':'axis')+label(start-32,y-k*v-10,String(v));
      }
      for(let i=0;i<5;i++) {
        const x=start+(end-start)*i/4;
        art+=line([x,y-r],[x,y+r],i?'grid':'axis')+label(x-9,y+r+5,num(i/4));
      }
      art+=label(end-43,y-r-27,'t\\;[\\mathrm s]');
      if(split) art+=line([cursor,y-r],[cursor,y+r],'axis hint');
      const count=show&&(!final||state.final===2)?3:2;
      for(let i=0;i<count;i++) {
        const color=colors[i], fn=i===2&&s===0?direct:t=>M.sample(initial[i],t);
        art+=path(fn,start,end,y,k,color);
        art+=label(start+80+i*49,y-r-27,['u_1','u_2','u_1+u_2'][i],color);
        if(final&&i===2&&state.compare) art+=path(direct,start,end,y,k,'#134530',true);
        if(!split) continue;
        const point=[cursor,y-k*fn(time)], projection=[o[0],tips[i][1]];
        if(!final||state.final===2&&state.view===1&&i===2) {
          art+=line(tips[i],projection,'axis hint',color)+arrow(o,projection,color,.45);
          if(stacked) {
            const edge=w-9;
            art+=line(tips[i],[edge,tips[i][1]],'axis hint',color)+line([edge,tips[i][1]],[edge,point[1]],'axis hint',color)+line([edge,point[1]],point,'axis hint',color);
          } else art+=line(tips[i],point,'axis hint',color);
        }
        art+=dot(point,4.5,'fill="'+color+'" stroke="white"');
      }
    }
    return [art,show?'U_{m\\Sigma}='+unit(M.size(initial[2]))+'\\quad\\varphi_\\Sigma:\\ '+angle(initial[2]):''];
  }
  function describe(v,form=1) {
    if(!v) return '\\text{Dělení nulou není definováno}';
    if(!M.size(v)) return 'z=0\\quad\\text{(úhel neurčen)}';
    if(form===0) return 'z='+num(v[0])+(v[1]<0?'-j':'+j')+num(Math.abs(v[1]))+'\\quad r='+num(M.size(v))+'\\quad\\theta='+angle(v);
    if(form===2) return 'z='+num(M.size(v))+'e^{j('+num(M.arg(v))+')}';
    return 'z='+num(M.size(v))+'\\angle('+angle(v)+')';
  }
  function numbers(w,h,now) {
    const s=state.scene, o=[w/2,h/2], r=Math.min(w*.39,h*.37);
    const points=s===3?[state.point]:s===4?[state.unit]:state.points;
    const op=state.op, result=s===5?M.operation(...points,op):null;
    const k=r/Math.max(s===3?3.7:s===4?Math.max(3,1.14*Math.max(M.size(state.unit),M.size(change?.end??state.unit))):4.2,result?M.size(result)*1.12:0);
    const xy=screen(o,k), ends=points.map(xy);
    if(capture && (s===4||s===5)) {
      const fixed=coords.k;
      coords={o,k:fixed};
      return numberArt(o,r,fixed,points,points.map(screen(o,fixed)),result,now);
    }
    coords={o,k};
    return numberArt(o,r,k,points,ends,result,now);
  }
  function numberArt(o,r,k,points,ends,result,now) {
    const s=state.scene, xy=screen(o,k), op=state.op;
    let art=axes(o,r,s===3?state.plane:1), value='';
    if(s===3) {
      const a=xy([state.point[0],0]);
      if(state.plane>.98) {
        art+=line(o,a,'axis',colors[0])+line(a,ends[0],'axis hint',colors[1]);
        art+=label((o[0]+a[0])/2,o[1]+10,'a',colors[0])+label(a[0]+8,(a[1]+ends[0][1])/2,'b',colors[1]);
        if(M.arg(state.point)!==null) art+=arc(o,26,0,M.arg(state.point),'#547579');
      }
      value=state.planeTarget?describe(state.point,state.form):'a='+num(state.point[0]);
    }
    if(s===4) {
      art+=dot(o,k,'fill="none" stroke="#79989a" stroke-width="2"');
      art+=label(...xy([1.13,-.13]),'1')+label(...xy([-1.6,-.13]),'-1');
      if(state.quarter) art+=label(...xy([.13,1.58]),'j')+label(...xy([.13,-.97]),'-j');
      if(state.trail) for(const v of state.history) art+=arrow(o,xy(v),colors[0],.25);
      value=state.chain===2&&!change?'1\\to j\\to-1\\qquad j\\cdot j=j^2=-1':describe(state.unit);
    }
    if(s===5) {
      const progress=!construction||reduce?1:Math.min(1,(now-construction)/1350);
      if(progress===1) construction=null;
      value=describe(result,op==='+'||op==='-'?0:1);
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
      art+=arrow(o,ends[i],colors[i])+dot(ends[i],12,'class="handle" data-handle="'+i+'" fill="'+colors[i]+'" fill-opacity=".29" stroke="'+colors[i]+'"');
      if(s===5) art+=label(ends[i][0]+11,ends[i][1]-22,'z_'+(i+1),colors[i]);
    }
    return [art,value];
  }
  function paint(now) {
    const w=svg.clientWidth,h=svg.clientHeight;
    if(!w||!h) return;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const [art,value]=state.scene<3||state.scene===6?waves(w,h):numbers(w,h,now);
    svg.innerHTML=art;
    if(value!==readout) {
      $('result').innerHTML=value?tex(value):'';
      readout=value;
    }
    for(const [id,value] of Object.entries({a:unit(state.a),b:unit(state.b),phase:deg(M.radians(state.phase)),time:num(state.time%1)+'\\,\\mathrm s'})) {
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
      state.time+=dt/4;
      $('controls').querySelector('[data-range="time"]').value=state.time%1;
      dirty=true;
    }
    for(const [key,target] of [['view','target'],['plane','planeTarget']]) {
      const delta=state[target]-state[key];
      if(!delta) continue;
      state[key]+=Math.sign(delta)*Math.min(Math.abs(delta),reduce?1:dt*1.6);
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
    state.time%=1;
    state.view=state.target=0;
    state.final=0;
    construction=null;
    controls();
    $('scenes').querySelector('[aria-current]').focus();
    dirty=true;
  };
  $('controls').oninput=e=>{
    const key=e.target.dataset.range;
    if(!key) return;
    state[key]=Number(e.target.value);
    if(key==='time') {
      if(state.time===1) state.time=1-Number.EPSILON;
      state.run=false;
      $('controls').querySelector('[data-action="play"]').textContent='Přehrát';
    }
    dirty=true;
  };
  $('controls').onclick=e=>{
    const b=e.target.closest('[data-action]');
    if(!b) return;
    const id=b.dataset.action;
    if(/^p\d/.test(id)) state.phase=Number(id.slice(1));
    if(id==='cancel') {state.a=state.a||5;state.b=state.a;state.phase=180;}
    if(id==='sum') state.sum=!state.sum;
    if((id==='r0'||id==='r1') && state.target!==Number(id[1])) {if(state.view===state.target) state.time%=1;state.target=Number(id[1]);}
    if(id==='plane') {state.planeTarget=1-state.planeTarget;if(!state.planeTarget) state.point=[state.point[0],0];}
    if(id==='form') state.form=(state.form+1)%3;
    if(id==='zero') state.point=[0,0];
    if(id==='quarter') state.quarter=true;
    if(id==='trail') state.trail=!state.trail;
    if(id==='reset') {change=null;state.unit=[1,0];state.history=[];state.chain=0;}
    if(/^m\d/.test(id)&&!change) multiplyUnit(Number(id[1]));
    if(/^o\d/.test(id)) {state.op='+-*/'[Number(id[1])];construction=performance.now();}
    if(id==='construct') construction=performance.now();
    if(id==='zero2') state.points[1]=[0,0];
    if(/^f\d/.test(id)) {state.time%=1;state.final=Number(id[1]);state.view=0;state.target=state.final===2?1:0;}
    if(id==='compare') state.compare=!state.compare;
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
    const limit=state.scene===5?2.7:3.3;
    const bound=n=>Math.max(-limit,Math.min(limit,Math.round(n*20)/20));
    const p=[bound((pos.x-coords.o[0])/coords.k),bound((coords.o[1]-pos.y)/coords.k)];
    if(state.scene===3) state.point=[p[0],state.planeTarget?p[1]:0];
    if(state.scene===4&&M.size(p)>.025) {state.unit=p;state.chain=0;}
    if(state.scene===5) state.points[capture.index]=p;
    dirty=true;
  };
  svg.onlostpointercapture=()=>{capture=null;dirty=true;};
  $('guide').onclick=()=>$('explanation').showModal();
  new ResizeObserver(()=>{dirty=true;}).observe(svg);
  controls();
  requestAnimationFrame(tick);
})();
