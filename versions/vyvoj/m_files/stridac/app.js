(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const colors = ['#1266a0','#a34f22','#764784'], green = '#117a63', grey = '#91a4ab';
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const num = (x,d=0) => x.toFixed(d).replace('.', '{,}');
  const line = (x,y,X,Y,color='#536c75',w=2) => '<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>';
  const downVoltageArrow = (x,top,bottom,color) => line(x,top,x,bottom-6,color,1.4)+
    '<path d="M'+(x-3)+' '+(bottom-6)+'h6l-3 6Z" fill="'+color+'"/>';
  const path = (d,color,w=2,fill='none') => '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round"/>';
  const dot = (x,y,r=3,color='#425e67') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const math = (x,y,s,width=68,color='#284651') => '<foreignObject x="'+(x-width/2)+'" y="'+(y-13)+'" width="'+width+'" height="26"><div xmlns="http://www.w3.org/1999/xhtml" class="math" style="color:'+color+'">'+tex(s)+'</div></foreignObject>';
  const label = (x,y,s) => '<text x="'+x+'" y="'+y+'" fill="#49626a" font-size="14" font-weight="600">'+s+'</text>';
  const periods=2;
  let p, model, probe='load', span=periods, x=.02, start=0, frame=0, playing=false, last=0;
  let duty=.5, depth=.8, pulseZoom=false, autoCurrentMax=2;
  document.querySelectorAll('[data-tex]').forEach(el => el.innerHTML=tex(el.dataset.tex));

  const sourceX=58, legX=[139,287,435], railY=[38,270], off='#a5b3b8';
  const activeWire='#13796d', diodeInk='#b36916';
  const deviceNums=[[1,3,5],[4,6,2]];
  function flowGroup(id,body){return '<g class="flow" id="'+id+'">'+body+'</g>';}
  const trace=d=>'<path class="trace" d="'+d+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  function circuit(){
    // Backgrounds group components independently of their switching state.
    let s='';
    s+='<g aria-hidden="true" pointer-events="none">';
    for(const a of legX){
      s+='<rect x="'+(a-58)+'" y="51" width="128" height="203" rx="8" fill="#f3f7f8" stroke="#dae4e6"/>';
    }
    s+='</g>';
    let foreground='',junctions='';
    for(let j=0;j<2;j++){
      const y=railY[j],cy=j?211:97;
      let bus='';
      for(let k=0;k<3;k++){
        const left=k?legX[k-1]:sourceX;
        bus+=flowGroup('rail'+j+k,trace('M'+left+' '+y+'H'+legX[k]));
      }
      s+=bus;
      const from=j?154:38,to=j?270:154;
      s+=flowGroup('source'+j,'<g transform="translate('+sourceX+' '+cy+')">'+
        trace('M0 '+(from-cy)+'V-17M0 17V'+(to-cy))+
        '<circle r="17" stroke="currentColor" stroke-width="2" fill="white"/>'+
        trace('M-5 -6h10m-5 -5v10M-5 8h10')+'</g>');
      s+=math(sourceX-38,cy,'U_d/2',40);
    }
    junctions+=dot(sourceX,154);
    s+=math(sourceX-21,154,'O',30)+math(sourceX-19,175,'-',20);
    for(let k=0;k<3;k++){
      const a=legX[k],b=a+64;
      for(let j=0;j<2;j++){
        const top=j?154:38,y=top+58,n=deviceNums[j][k];
        s+=flowGroup('leads'+k+j,trace('M'+a+' '+top+'v29m0 58v29'));
        const transistor=trace('M0 -29v12l-10 6m0 -8v38m0 -9l10 7v12')+
          '<path d="M-1 16l-7 -1 4 -5z" fill="currentColor"/>';
        const diode=trace('M0 -29h26v23m0 15v20H0M19 -6h14')+
          '<path d="M19 9h14l-7 -15z" fill="white" stroke="currentColor" stroke-width="2"/>';
        const gate=trace('M-15 -11v22m-11 -11h11');
        const placement='<g transform="translate('+a+' '+y+')">';
        s+=placement+'<g color="'+off+'">'+transistor+gate+'</g>'+flowGroup('di'+k+j,diode)+'</g>';
        foreground+=placement+flowGroup('tr'+k+j,transistor)+flowGroup('gate'+k+j,gate)+'</g>';
        s+=math(a-36,y-11,'s_{'+(k+1)+(j?'-':'+')+'}',35,colors[k])+math(a-35,y+21,'V_'+n,44)+math(a+49,y+2,'V_{\\mathrm R'+n+'}',44);
        junctions+=dot(a,railY[j],2.8);
      }
      const crossing=k===2?'v20':'v4q10 6 0 12v4';
      let load=trace('M'+a+' 154H'+b+'V260'+crossing+'v32');
      load+='<rect x="'+(b-7)+'" y="312" width="14" height="32" fill="white" stroke="currentColor" stroke-width="2"/>';
      if(k===0)s+=math(b-26,328,'R',28);
      if(p.loadType==='r')load+=trace('M'+b+' 344V449');
      else{
        load+=trace('M'+b+' 344v13'+('q16 4.5 0 9').repeat(4));
        if(k===0)s+=math(b-25,376,'L',28);
        load+=trace('M'+b+' 393V449');
      }
      junctions+=dot(a,154,3.6);
      s+=flowGroup('load'+k,load)+math(b+16,152,String(k+1),23,colors[k]);
      const axis=b+29, voltageColor=colors[k];
      s+='<g class="current-reference-arrow" aria-hidden="true">'+downVoltageArrow(b+12,287,309,voltageColor)+'</g>'+
        math(b+30,298,'i_'+(k+1),28,voltageColor)+math(b-26,137,'u_{'+(k+1)+'O}',50,voltageColor)+
        math(a+13,145,'+',15,voltageColor)+
        line(axis,324,axis,354,voltageColor,1.4)+math(axis,367,'u_{'+(k+1)+'N}',40,voltageColor)+
        downVoltageArrow(axis,381,432,voltageColor);
      s+='<g id="direction'+k+'" transform="translate('+b+' 297)"><path d="M-5 -5L0 5L5 -5Z" fill="'+activeWire+'"/></g>';
      if(k<2)s+=flowGroup('star'+k,trace('M'+b+' 449h148'));
    }
    junctions+=dot(351,449);
    s+=math(351,465,'N');
    for(const [j,pair] of ['12','23','31'].entries()){
      s+=math(legX[j],17,'u_{'+pair+'}=u_{'+pair[0]+'O}-u_{'+pair[1]+'O}',134,colors[j]);
    }
    if(p.mode!=='six')s+=math(101,405,(p.mode==='bench'?'r_1':'r_k')+'>c\\;\\Rightarrow\\;s_{'+(p.mode==='bench'?'1':'k')+'+}=1',163);
    if(p.conductionDrops)s+=math(95,356,'R_{\\mathrm{on}}='+num(Inverter.switchResistance,1)+'\\,\\Omega',143);

    s+='<circle id="probeRing" r="8" fill="none" stroke="#285984" stroke-width="2"/>';
    $('circuit').innerHTML=s+'<g class="transistorHighlights" pointer-events="none" aria-hidden="true">'+foreground+'</g><g class="junction-layer" pointer-events="none">'+junctions+'</g>';
  }
  function showConduction(q,currents){
    const mark=(id,color)=>$(id).setAttribute('color',color);
    for(let k=0;k<3;k++){
      const i=currents[k],device=Inverter.conductingDevice(q.bits[k],i);
      const b=legX[k]+64;
      $('direction'+k).setAttribute('transform','translate('+b+' 297) scale('+(device==='off'?0:1)+' '+(i<0?-1:1)+')');
      mark('load'+k,device==='off'?off:activeWire);
      if(k<2)mark('star'+k,Math.abs(currents.slice(0,k+1).reduce((a,v)=>a+v,0))>1e-9?activeWire:off);
      for(let j=0;j<2;j++){
        const selected=q.bits[k]===1-j;
        $('tr'+k+j).dataset.command=selected?'on':'off';
        mark('gate'+k+j,selected?'#4169a0':off);
        mark('leads'+k+j,selected && device!=='off'?activeWire:off);
        mark('tr'+k+j,selected && device==='transistor'?activeWire:off);
        mark('di'+k+j,selected && device==='diode'?diodeInk:off);
        let railCurrent=0;
        for(let m=k;m<3;m++)if(q.bits[m]===1-j)railCurrent+=currents[m];
        const ink=Math.abs(railCurrent)>1e-9?activeWire:off;
        mark('rail'+j+k,ink);
        if(!k)mark('source'+j,ink);
      }
    }
  }
  const graph=$('graph'),scopeBox=graph.viewBox.baseVal;
  const graphLeft=77,graphRight=()=>scopeBox.width-21;
  const X=t=>graphLeft+(t-start)/span*(graphRight()-graphLeft);
  function fitScopeView(){
    const {clientWidth,clientHeight}=graph;
    if(!clientWidth||!clientHeight)return false;
    const scale=Math.min(clientWidth/790,clientHeight/574);
    const width=Math.round(clientWidth/scale),height=Math.round(clientHeight/scale);
    if(width===scopeBox.width&&height===scopeBox.height)return false;
    graph.setAttribute('viewBox','0 0 '+width+' '+height);
    return true;
  }
  const channelRows=[
    ['ref','Modulační reference'],['carrier','Trojúhelníková nosná'],
    ['primary','Napětí sond'],['other','Druhá reference napětí'],
    ['line','Sdružené napětí'],['current','Fázový proud'],
    ['transistorUpper','Proud horním tranzistorem'],['diodeUpper','Proud horní diodou'],
    ['transistorLower','Proud dolním tranzistorem'],['diodeLower','Proud dolní diodou']
  ];
  const phaseIds=[0,1,2];
  const deviceChannels=['transistorUpper','diodeUpper','transistorLower','diodeLower'];
  const deviceColors=['#176c9a','#a35c14','#7051a2','#24766a'];
  const graphGroups=[
    {id:'commutation',title:'Komutační diagram',types:[]},
    {id:'modulation',title:'Modulace',types:['ref','carrier'],defaults:['ref0','carrier0']},
    {id:'voltage',title:'Napětí',types:['primary','other','line'],defaults:['primary0','primary1','primary2']},
    {id:'phaseCurrent',title:'Fázové proudy',types:['current'],defaults:['current0']},
    {id:'deviceCurrent',title:'Proudy tranzistorů a diod',types:deviceChannels,defaults:deviceChannels.map(type=>type+'0')}
  ];
  const visibleGroups=new Set(graphGroups.slice(0,4).map(group=>group.id));
  const graphGroupByType=new Map(graphGroups.flatMap(group=>group.types.map(type=>[type,group])));
  const groupInputs=new Map(graphGroups.map(group=>{
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='checkbox';
    input.dataset.graphGroup=group.id;
    label.append(input,group.title);
    $('graphGroups').append(label);
    return [group.id,input];
  }));
  function conductingChannel(q,t,k){
    const current=model.current(q,t,k);
    const device=Inverter.conductingDevice(q.bits[k],current);
    if(device==='off')return 0;
    return (q.bits[k]?0:2)+(device==='diode'?2:1);
  }
  function deviceSymbol(channel,k){
    const upper=channel.endsWith('Upper'), diode=channel.startsWith('diode');
    return 'V_{'+(diode?'\\mathrm R':'')+deviceNums[upper?0:1][k]+'}';
  }
  const selections=new Map();
  function channelSymbol(type,k){
    const n=k+1;
    if(deviceChannels.includes(type))return 'i_{'+deviceSymbol(type,k)+'}';
    switch(type){
      case 'ref':return 'r_'+n;
      case 'carrier':return 'c';
      case 'line':return 'u_{'+n+((k+1)%3+1)+'}';
      case 'current':return 'i_'+n;
      default:return 'u_{'+n+((type==='primary')===(probe==='load')?'N':'O')+'}';
    }
  }
  function available(type,k){
    if(type==='carrier')return k===0 && p.mode!=='six';
    if(type==='ref')return p.mode==='pwm' || p.mode==='bench' && k===0;
    return true;
  }
  function selection(){
    if(!selections.has(p.mode))selections.set(p.mode,new Set(graphGroups.flatMap(group=>group.defaults||[])));
    return selections.get(p.mode);
  }
  function hasSelectedCurve(group){
    return group.types.some(type=>phaseIds.some(k=>available(type,k)&&selection().has(type+k)));
  }
  function updateGraphGroups(){
    for(const group of graphGroups){
      const input=groupInputs.get(group.id);
      input.disabled=group.types.length>0&&!group.types.some(type=>phaseIds.some(k=>available(type,k)));
      input.checked=!input.disabled&&visibleGroups.has(group.id)&&(!group.types.length||hasSelectedCurve(group));
    }
  }
  $('graphGroups').onchange=e=>{
    const group=graphGroups.find(group=>group.id===e.target.dataset.graphGroup);
    if(!group)return;
    if(e.target.checked){
      visibleGroups.add(group.id);
      if(group.types.length&&!hasSelectedCurve(group))
        for(const key of group.defaults)selection().add(key);
    }else visibleGroups.delete(group.id);
    channelMenu();plot(true);show();
  };
  function channelMenu(){
    updateGraphGroups();
    const selected=selection();
    $('channelList').innerHTML=channelRows.map(([type,title])=>{
      const cells=(type==='carrier'?[0]:phaseIds).map(k=>{
        const key=type+k;
        return '<label><input type="checkbox" data-channel="'+key+'" '+(available(type,k)?'':'disabled ')+(selected.has(key)?'checked':'')+' aria-label="'+title+(type==='carrier'?'':' '+(k+1))+'">'+tex(channelSymbol(type,k))+'</label>';
      }).join('');
      return '<div class="channelRow"><span>'+title+'</span>'+cells+'</div>';
    }).join('');
  }
  function closeChannels(){
    $('channels').open=false;
    $('channels').querySelector('summary').focus();
  }
  $('closeChannels').onclick=closeChannels;
  $('channels').onkeydown=e=>{if(e.key==='Escape')closeChannels();};
  $('channelList').onchange=e=>{
    const key=e.target.dataset.channel;
    if(!key)return;
    if(e.target.checked){
      selection().add(key);
      visibleGroups.add(graphGroupByType.get(key.slice(0,-1)).id);
    }else selection().delete(key);
    updateGraphGroups();plot(true);show();
  };
  function commutationDiagram(segments,end,height){
    const top=25,bottom=height-6,laneHeight=(bottom-top)/6;
    const right=graphRight(),width=right-graphLeft;
    const pulseHeight=Math.min(23,laneHeight*.55);
    const lanes=deviceNums.flatMap((numbers,side)=>numbers.map((number,k)=>({number,k,side})))
      .sort((a,b)=>a.number-b.number);
    const colors=[activeWire,diodeInk];
    let body='<g id="commutationDiagram"><rect class="graticule" x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'" rx="3" fill="#f7fafb" stroke="#e0e8e9"/>';
    body+='<clipPath id="commutationClip"><rect x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'"/></clipPath>';
    for(let j=0;j<=16;j++){const xx=graphLeft+width*j/16;body+=line(xx,top,xx,bottom,j%4?'#e8edef':'#d4dfe0',.8);}
    let captions=label(7,17,'Komutační diagram')+
      line(right-279,12,right-259,12,colors[0],2.5)+label(right-252,17,'Tranzistor')+
      line(right-119,12,right-99,12,colors[1],2.5)+label(right-92,17,'Dioda');
    let dots='';
    for(const {number,k,side} of lanes){
      const base=top+laneHeight*(number-.2),high=base-pulseHeight;
      body+=line(graphLeft,base,right,base,'#b4c7c9',1);
      captions+=math(19,base-pulseHeight/2,'V_'+number,34,colors[0])+
        math(52,base-pulseHeight/2,'V_{\\mathrm R'+number+'}',38,colors[1]);
      let state=0,from=start;
      const pulses=['',''];
      function transition(at,next){
        if(state===next)return;
        if(state&&at>from){
          const a=X(from).toFixed(2),b=X(at).toFixed(2);
          pulses[state-1]+='M'+a+' '+base+'V'+high+'H'+b+'V'+base;
        }
        from=at;state=next;
      }
      for(const q of segments){
        const a=Math.max(start,q.start),b=Math.min(end,q.end);
        if(q.bits[k]!==1-side){transition(a,0);continue;}
        const conduction=t=>{
          const channel=conductingChannel(q,t,k);
          return channel?channel-2*side:0;
        };
        let left=a,previous=conduction(a);
        transition(a,previous);
        const steps=Math.max(1,Math.ceil((b-a)*96));
        for(let j=1;j<=steps;j++){
          const right=a+(b-a)*j/steps,next=conduction(right);
          if(next!==previous){
            // Locate a current zero crossing inside this switching interval.
            let lo=left,hi=right;
            for(let i=0;i<24;i++){
              const mid=(lo+hi)/2;
              if(conduction(mid)===previous)lo=mid;else hi=mid;
            }
            transition(hi,next);
          }
          left=right;previous=next;
        }
      }
      transition(end,0);
      body+=pulses.map((d,i)=>d?path(d,colors[i],2.2):'').join('');
      dots+='<circle id="commutationMarker'+number+'" class="commutation-marker" cy="'+high+'" r="4" stroke="white" stroke-width="1.3" clip-path="url(#commutationClip)"/>';
    }
    return {body:body+'</g>',captions,dots,markerPath:'M0 '+top+'v'+(bottom-top)};
  }
  let cursorChannels=[],fixedScope=false;
  function plot(keepWindow=false){
    cursorChannels=[];
    if(!keepWindow)start=Math.max(0,Math.min(periods-span,x-span/2));
    const end=start+span,segments=model.segments.filter(q=>q.end>start && q.start<end);
    const enabled=(type,k)=>visibleGroups.has(graphGroupByType.get(type).id)&&available(type,k)&&selection().has(type+k);
    const rows=[];
    function addRow(title,types,phases,min,max,unit){
      const signals=[];
      for(const type of types)for(const k of phases)if(enabled(type,k))signals.push({type,k});
      if(signals.length)rows.push({title,signals,min,max,unit});
    }
    addRow('Modulační reference a nosná',['carrier','ref'],phaseIds,-1,1,'');
    for(const k of phaseIds)addRow('Napětí · fáze '+(k+1),['primary','other','line'],[k],-1,1,'\\mathrm V');
    const limit=fixedScope?Math.ceil(35/p.resistance):autoCurrentMax;
    addRow('Fázové proudy',['current'],phaseIds,-limit,limit,'\\mathrm A');
    for(const k of phaseIds)addRow('Proudy tranzistorů a diod · fáze '+(k+1),deviceChannels,[k],0,limit,'\\mathrm A');
    const lineRange=fixedScope?Inverter.dc:phaseIds.some(k=>enabled('line',k))?Inverter.dc:2*Inverter.dc/3;
    const voltage=(segment,t,k,type)=>{
      if(type==='line')return model.voltage(segment,t,k,'pole')-model.voltage(segment,t,(k+1)%3,'pole');
      return model.voltage(segment,t,k,type==='primary'?probe:(probe==='load'?'pole':'load'));
    };
    const currentChannel=(type,q,t,k)=>{
      if(type==='current')return model.current(q,t,k);
      const conducting=conductingChannel(q,t,k);
      return deviceChannels[conducting-1]===type?Math.abs(model.current(q,t,k)):0;
    };
    const showCommutation=visibleGroups.has('commutation');
    const right=graphRight(),width=right-graphLeft,chartHeight=scopeBox.height-47;
    const diagramHeight=showCommutation?(rows.length?Math.round(chartHeight*166/520):chartHeight):0;
    let {body,captions,markerPath,dots}=showCommutation?commutationDiagram(segments,end,diagramHeight):
      {body:'',captions:'',markerPath:'',dots:''};
    let axisLabels='';
    const rowHeight=(chartHeight-diagramHeight)/Math.max(rows.length,1);
    function samples(times,value,Y){
      return times.map((t,i)=>(i?'L':'M')+X(t).toFixed(2)+' '+Y(value(t)).toFixed(2)).join('');
    }
    const styles={other:'6 3',line:'8 3 2 3'};
    for(const [idx,row] of rows.entries()){
      const {signals,unit}=row;
      let min=unit==='\\mathrm V'?-lineRange:row.min,max=unit==='\\mathrm V'?lineRange:row.max;
      const top=diagramHeight+idx*rowHeight+26,bottom=diagramHeight+(idx+1)*rowHeight-5;
      if($('scopeZero').value==='center')min=-max;
      markerPath+='M0 '+top+'v'+(bottom-top);
      body+='<clipPath id="rowClip'+idx+'"><rect x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'"/></clipPath>';
      const Y=v=>bottom-6-(v-min)/(max-min)*(bottom-top-12);
      body+='<rect class="graticule" x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'" rx="3" fill="#f7fafb" stroke="#e0e8e9"/>';
      for(let j=0;j<=16;j++){const xx=graphLeft+width*j/16;body+=line(xx,top,xx,bottom,j%4?'#e8edef':'#d4dfe0',.8);}
      for(let j=0;j<=4;j++){
        const yy=Y(min+(max-min)*j/4);
        body+=line(graphLeft,yy,right,yy,'#e2eaeb',.8);
      }
      body+=line(graphLeft,Y(0),right,Y(0),'#b4c7c9',1);
      captions+=label(7,top-9,row.title);
      axisLabels+=math(48,Y(max),String(max).replace('.','{,}'),54)+math(48,Y(min),String(min).replace('.','{,}'),54);
      if(unit)axisLabels+=math(34,(top+bottom)/2,unit,50);
      for(const [j,{type,k}] of signals.entries()){
        const deviceIndex=deviceChannels.indexOf(type);
        const color=deviceIndex>=0?deviceColors[deviceIndex]:type==='carrier'?grey:type==='current'?[green,colors[1],colors[2]][k]:colors[k];
        const dash=styles[type],wrap=d=>'<g'+(dash?' stroke-dasharray="'+dash+'"':'')+'>'+path(d,color,type==='carrier'?1.4:2)+'</g>';
        const lx=right-4-(signals.length-j)*75;
        body+=wrap('M'+lx+' '+(top-12)+'h16');
        captions+=math(lx+41,top-12,channelSymbol(type,k),52,color);
        let d='';
        if(type==='ref'||type==='carrier'){
          const ts=[start];
          if(type==='carrier'){
            const r=p.switching/p.frequency;
            for(let h=Math.floor(start*r*2)+1;h<end*r*2;h++)ts.push(h/(r*2));
          }else for(let h=1;h<240;h++)ts.push(start+span*h/240);
          ts.push(end);
          const signal=t=>type==='carrier'?Inverter.triangle(t*p.switching/p.frequency):Inverter.reference(t,k,p);
          d=samples(ts,signal,Y);
        }else{
          for(const q of segments){
            const a=Math.max(start,q.start),b=Math.min(end,q.end);
            if(deviceIndex>=0||type==='current'||p.conductionDrops&&p.loadType!=='r'&&['primary','other','line'].includes(type)){
              const signal=deviceIndex>=0||type==='current'?t=>currentChannel(type,q,t,k):t=>voltage(q,t,k,type);
              const count=Math.max(1,Math.ceil((b-a)*220/span));
              for(let h=0;h<=count;h++){
                const t=a+(b-a)*h/count;
                const xCoord=X(t).toFixed(2),yCoord=Y(signal(t)).toFixed(2);
                d+=(d?'L':'M')+xCoord+' '+yCoord;
              }
            }else{
              const v=voltage(q,a,k,type);
              d+=d?'V'+Y(v).toFixed(2):'M'+X(a)+' '+Y(v).toFixed(2);
              d+='H'+X(b).toFixed(2);
            }
          }
        }
        body+='<g clip-path="url(#rowClip'+idx+')">'+wrap(d)+'</g>';
        const number=cursorChannels.length;
        cursorChannels.push((q,t)=>{
          if(type==='carrier')return Y(Inverter.triangle(t*p.switching/p.frequency));
          if(type==='ref')return Y(Inverter.reference(t,k,p));
          if(deviceIndex>=0||type==='current')return Y(currentChannel(type,q,t,k));
          return Y(voltage(q,t,k,type));
        });
        dots+='<circle id="curveMarker'+number+'" class="curve-marker" r="5" fill="'+color+'" stroke="white" stroke-width="1.5" clip-path="url(#rowClip'+idx+')"/>';
      }
    }
    for(let j=0;j<=4;j++)axisLabels+=math(graphLeft+j*width/4,scopeBox.height-29,num((start+span*j/4)*1000/p.frequency,2),74);
    axisLabels+=math(right-39,scopeBox.height-14,'t\\,/\\,\\mathrm{ms}',102);
    captions+='<g class="scopeAxes">'+axisLabels+'</g>';
    if(!showCommutation&&!rows.length)captions+=label(250,250,'Vyberte graf v nabídce Grafy.');
    graph.innerHTML=body+'<g id="marker"><path d="'+markerPath+'" stroke="#354e57" fill="none" stroke-dasharray="4 4"/></g>'+dots+'<g class="scopeCaptions" pointer-events="none">'+captions+'</g>';
  }
  let previousState='';
  function show(redraw=false) {
    if(redraw || x<start || x>=start+span && start+span<periods-1e-10)plot();
    const q=model.at(x);
    const currents=[0,1,2].map(k=>model.current(q,x,k));
    showConduction(q,currents);
    const key=q.bits.join('')+probe;
    if(previousState!==key){
      previousState=key;
      $('probeRing').setAttribute('transform',probe==='pole'?'translate('+sourceX+' 154)':'translate(351 449)');
      $('readouts').innerHTML=phaseIds.map(k=>'<span style="color:'+colors[k]+'"><span id="vRead'+k+'"></span><small id="iRead'+k+'"></small></span>').join('');
    }
    currents.forEach((i,k)=>{
      const volts=$('vRead'+k), valueV=num(model.voltage(q,x,k,probe),2);
      if(volts.dataset.value!==valueV){
        volts.dataset.value=valueV;
        volts.innerHTML=tex('u_{'+(k+1)+(probe==='load'?'N':'O')+'}='+valueV+'\\,\\mathrm V');
      }
      const el=$('iRead'+k);
      const value=num(Math.abs(i)<.005?0:i,2);
      if(el.dataset.value!==value){
        el.dataset.value=value;
        el.innerHTML=tex('i_'+(k+1)+'='+value+'\\,\\mathrm A');
      }
    });
    $('marker').setAttribute('transform','translate('+X(x)+' 0)');
    if(visibleGroups.has('commutation'))for(const [side,numbers] of deviceNums.entries()){
      numbers.forEach((number,k)=>{
        const marker=$('commutationMarker'+number);
        const device=Inverter.conductingDevice(q.bits[k],currents[k]);
        const active=q.bits[k]===1-side&&device!=='off';
        marker.setAttribute('visibility',active?'visible':'hidden');
        marker.setAttribute('cx',X(x));
        marker.setAttribute('fill',device==='diode'?diodeInk:activeWire);
      });
    }
    cursorChannels.forEach((value,k)=>{const dot=$('curveMarker'+k);dot.setAttribute('cx',X(x));dot.setAttribute('cy',value(q,x));});
    $('time').innerHTML=tex(num(x*1000/p.frequency,2)+'\\,\\mathrm{ms}');
    $('cursor').value=Math.round(x*10000);
  }
  function rebuild() {
    const mode=$('mode').value;
    for(const id of ['depth','fsSlider','switching','pulses'])$(id).disabled=mode==='six';
    $('frequency').parentElement.firstChild.textContent=mode==='bench'?'Časová základna ':'Výstupní frekvence ';
    $('depthName').textContent=mode==='bench'?'Střída':'Hloubka modulace';
    const value=mode==='bench'?duty:depth;
    $('depth').value=Math.round(value*100);
    $('depthOut').innerHTML=tex(num(value*100)+'\\,\\%');
    const loadType=document.querySelector('input[name=loadType]:checked').value;
    $('inductance').disabled=loadType==='r';

    if(mode==='six' && pulseZoom){span=periods;pulseZoom=false;}
    function valueOf(id,previous){
      const field=$(id);
      return field.value && field.validity.valid ? Number(field.value) : previous;
    }
    p={mode,periods,conductionDrops:$('conductionDrops').getAttribute('aria-pressed')==='true',frequency:+$('frequency').value,switching:valueOf('switching',p?.switching ?? 1200),depth,duty,
       loadType,resistance:valueOf('resistance',p?.resistance ?? 5),
       inductance:valueOf('inductance',(p?.inductance ?? .08)*1000)/1000};
    model=Inverter.build(p);
    let peak=0;
    for(const s of model.segments){
      for(let j=0;j<=8;j++){
        const t=s.start+(s.end-s.start)*j/8;
        for(const k of phaseIds)peak=Math.max(peak,Math.abs(model.current(s,t,k)));
      }
    }
    const tick=10**Math.floor(Math.log10(Math.max(.001,peak)))/2;
    autoCurrentMax=Number((Math.max(1,Math.ceil(peak/tick))*tick).toPrecision(4));
    if(pulseZoom)span=Math.min(periods,2*p.frequency/p.switching);
    previousState='';circuit();channelMenu();updateZoom();show(true);
  }
  function stop(){playing=false;cancelAnimationFrame(frame);$('play').textContent='Přehrát';$('play').classList.remove('playing');}
  function tick(now){
    if(!playing)return;
    if(last)x=(x+Math.min(now-last,80)*p.frequency/(1000*Number($('slowdown').value)))%periods;
    last=now;show();frame=requestAnimationFrame(tick);
  }
  $('play').onclick=()=>{if(playing){stop();return;}playing=true;last=0;$('play').textContent='Pozastavit';$('play').classList.add('playing');frame=requestAnimationFrame(tick);};
  function updateSlowdown(){
    $('slowdownValue').innerHTML=tex($('slowdown').value+'\\times');
  }
  $('slowdown').oninput=updateSlowdown;
  updateSlowdown();
  $('cursor').oninput=()=>{stop();x=Math.min(+$('cursor').value/10000,periods-1e-10);show();};
  graph.onpointerdown=e=>{
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
    const right=graphRight();
    if(pt.x<graphLeft||pt.x>right)return;
    stop();x=Math.min(periods-1e-10,start+span*(pt.x-graphLeft)/(right-graphLeft));show();
  };
  for(const id of ['mode','frequency'])$(id).onchange=rebuild;
  for(const input of document.querySelectorAll('input[name=loadType]'))input.onchange=rebuild;
  for(const id of ['resistance','inductance','switching']){
    const field=$(id);
    field.oninput=()=>{
      if(!field.value || !field.validity.valid)return;
      if(id==='switching')$('fsSlider').value=field.value;
      rebuild();
    };
    field.onchange=()=>{
      if(!field.validity.valid || !field.value){
        field.value=String(id==='inductance'?Math.round(p.inductance*1000):p[id]);
      }
    };
  }
  $('fsSlider').oninput=()=>{$('switching').value=$('fsSlider').value;rebuild();};
  $('depth').oninput=()=>{if(p.mode==='bench')duty=+$('depth').value/100;else depth=+$('depth').value/100;rebuild();};
  function updateZoom(){
    $('zoomValue').innerHTML=tex(num(periods/span,Number.isInteger(periods/span)?0:1)+'\\times');
    $('zoomIn').disabled=span<=1/128;
    $('zoomOut').disabled=span>=periods;
  }
  function zoom(width,byCarrier=false){
    pulseZoom=byCarrier;span=Math.max(1/128,Math.min(periods,width));updateZoom();show(true);
  }
  $('conductionDrops').onclick=()=>{
    const button=$('conductionDrops');
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
    rebuild();
  };
  const dropsNote=document.createElement('p');
  dropsNote.innerHTML='Přepínač Úbytky polovodičů přidá do vodivé cesty každé fáze ekvivalentní odpor '+tex('R_{\\mathrm{on}}='+num(Inverter.switchResistance,1)+'\\,\\Omega')+'. Úbytek roste s proudem.';
  $('guide').append(dropsNote);
  $('bridgeView').onchange=()=>{$('bridge').dataset.view=$('bridgeView').value;};
  $('scopeZero').onchange=()=>show(true);
  function setScopeScale(fixed){
    fixedScope=fixed;
    $('scopeFixed').setAttribute('aria-pressed',String(fixed));
    $('scopeScale').setAttribute('aria-pressed',String(!fixed));
    show(true);
  }
  $('scopeFixed').onclick=()=>setScopeScale(true);
  $('scopeScale').onclick=()=>setScopeScale(false);
  $('zoomIn').onclick=()=>zoom(span/2);
  $('zoomOut').onclick=()=>zoom(span*2);
  $('whole').onclick=()=>zoom(periods);
  $('pulses').onclick=()=>zoom(2*p.frequency/p.switching,true);
  for(const button of document.querySelectorAll('#probes button'))button.onclick=()=>{
    for(const sibling of button.parentElement.children)sibling.setAttribute('aria-pressed',sibling===button);
    probe=button.dataset.probe;channelMenu();
    show(true);
  };
  $('help').onclick=()=>{const resume=playing;stop();$('guide').showModal();$('guide').onclose=()=>{if(resume)$('play').click();};};
  const scopeObserver=new ResizeObserver(()=>{if(fitScopeView())show(true);});
  window.HiFyzikoFusionDispose=()=>{scopeObserver.disconnect();stop();};
  fitScopeView();
  rebuild();
  scopeObserver.observe(graph);
})();
