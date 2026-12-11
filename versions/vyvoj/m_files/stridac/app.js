(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  ConverterDiagram.bindDeviceHover($('circuit'));
  const colors = ['#1266a0','#a34f22','#764784'], green = '#117a63', grey = '#91a4ab';
  const tex = s => katex.renderToString(s,{output:'html',throwOnError:true});
  const num = (x,d=0) => x.toFixed(d).replace('.', '{,}');
  const line = (x,y,X,Y,color='#536c75',w=2) => '<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>';
  const downVoltageArrow = (x,top,bottom,color) => '<g class="reference-arrow">'+line(x,top,x,bottom-6,color,1.4)+
    '<path d="M'+(x-3)+' '+(bottom-6)+'h6l-3 6Z" fill="'+color+'"/></g>';
  const path = (d,color,w=2,fill='none') => '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round"/>';
  const dot = (x,y,r=3,color='#425e67') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const math = (x,y,s,width=68,color='#284651') => '<foreignObject x="'+(x-width/2)+'" y="'+(y-13)+'" width="'+width+'" height="26"><div xmlns="http://www.w3.org/1999/xhtml" class="math'+(/^[VD]_/.test(s)?' device-name':'')+'" style="color:'+color+'">'+tex(s)+'</div></foreignObject>';
  const label = (x,y,s) => '<text x="'+x+'" y="'+y+'" fill="#49626a" font-size="14" font-weight="600">'+s+'</text>';
  let periods=2;
  let manualTimebase=false;
  let p, model, probe='load', span=periods, x=.02, start=0, frame=0, playing=false, last=0;
  let duty=.5, depth=.8, autoCurrentMax=2;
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
        s+=placement+'<g data-transistor-symbol="'+k+j+'" color="'+off+'">'+transistor+gate+'</g>'+flowGroup('di'+k+j,diode)+'</g>';
        junctions+=ConverterDiagram.deviceHit(a-5,y,'V'+n,13)+ConverterDiagram.deviceHit(a+26,y,'D'+n,12);
        foreground+=placement+flowGroup('tr'+k+j,transistor)+flowGroup('gate'+k+j,gate)+'</g>';
        s+=math(a-17,y-28,'s_{'+(k+1)+(j?'-':'+')+'}',35,colors[k])+math(a-23,y+35,'V_'+n,44)+math(a+49,y,'D_'+n,44);
        const tr='transistor'+(j?'Lower':'Upper')+'V';
        const axis=a-42;
        s+='<g class="transistor-voltage">'+line(axis,y-28,axis,y-13,colors[k],1.4)+
          math(axis,y,channelSymbol(tr,k),40,colors[k])+downVoltageArrow(axis,y+14,y+29,colors[k])+'</g>';
        junctions+=dot(a,railY[j],2.8);
      }
      const crossing=k===2?'v20':'v4q10 6 0 12v4';
      let load=trace('M'+a+' 154H'+b+'V260'+crossing+'v32');
      load+='<rect x="'+(b-7)+'" y="312" width="14" height="32" fill="white" stroke="currentColor" stroke-width="2"/>';
      s+=downVoltageArrow(b-13,312,344,colors[k])+math(b-37,328,channelSymbol('resistorV',k),44,colors[k]);
      if(p.loadType==='r')load+=trace('M'+b+' 344V449');
      else{
        load+=trace('M'+b+' 344v13'+('q16 4.5 0 9').repeat(4));
        s+=downVoltageArrow(b-13,357,393,colors[k])+math(b-37,376,channelSymbol('inductorV',k),44,colors[k]);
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
  const componentRows=[
    ['dcHalf','Napětí poloviny meziobvodu'],
    ['resistorV','Napětí na odporu'],['inductorV','Napětí na indukčnosti'],
    ['transistorUpperV','Napětí horního tranzistoru'],
    ['transistorLowerV','Napětí dolního tranzistoru']
  ];
  const componentTypes=componentRows.map(([type])=>type);
  const channelSections=[
    ['Modulace PWM',[['ref','Modulační reference'],['carrier','Trojúhelníková nosná']]],
    ['Meziobvod',[componentRows[0]]],
    ['Zátěž',[['primary','Napětí sond'],['other','Druhá reference napětí'],['line','Sdružené napětí'],['current','Fázový proud'],...componentRows.slice(1,3)]],
    ['Horní větve můstku',[componentRows[3],['transistorUpper','Proud horním tranzistorem'],['diodeUpper','Proud horní diodou']]],
    ['Dolní větve můstku',[componentRows[4],['transistorLower','Proud dolním tranzistorem'],['diodeLower','Proud dolní diodou']]]
  ];
  const phaseIds=[0,1,2];
  const deviceChannels=['transistorUpper','diodeUpper','transistorLower','diodeLower'];
  const deviceColors=['#176c9a','#a35c14','#7051a2','#24766a'];
  const graphGroups=[
    {id:'commutation',title:'Spínací diagram',types:[]},
    {id:'modulation',title:'Modulace',types:['ref','carrier'],defaults:['ref0','carrier0']},
    {id:'voltage',title:'Napětí',types:['primary','other','line'],defaults:['primary0','primary1','primary2']},
    {id:'phaseCurrent',title:'Fázové proudy',types:['current'],defaults:phaseIds.map(k=>'current'+k)},
    {id:'components',title:'Napětí součástek',types:componentTypes,defaults:['resistorV0']},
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
    if(group.id==='voltage'||group.id==='phaseCurrent'){
      const entry=document.createElement('div');
      entry.className='phaseGraphEntry';
      label.replaceWith(entry);
      entry.append(label);
      for(const k of phaseIds){
        const phase=document.createElement('label');
        const toggle=document.createElement('input');
        toggle.type='checkbox';
        toggle.dataset.quickChannel=group.types[0]+k;
        toggle.setAttribute('aria-label',(group.id==='voltage'?'Napětí sondy':'Proud')+' fáze '+(k+1));
        phase.style.color=colors[k];
        phase.append(toggle,String(k+1));
        entry.append(phase);
      }
    }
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
    return (diode?'D_':'V_')+deviceNums[upper?0:1][k];
  }
  const selections=new Map();
  function channelSymbol(type,k){
    const n=k+1;
    if(type==='dcHalf')return 'U_d/2';
    if(type==='resistorV'||type==='inductorV')return 'u_{'+(type==='resistorV'?'R':'L')+n+'}';
    if(componentTypes.includes(type))return 'u_{'+deviceSymbol(type.slice(0,-1),k)+'}';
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
    if(type==='dcHalf')return k===0;
    if(type==='inductorV')return p.loadType!=='r';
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
    const key=e.target.dataset.quickChannel;
    if(key){
      const group=graphGroupByType.get(key.slice(0,-1));
      if(e.target.checked){selection().add(key);visibleGroups.add(group.id);}
      else selection().delete(key);
      channelMenu();plot(true);show();
      return;
    }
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
    for(const input of $('graphGroups').querySelectorAll('[data-quick-channel]')){
      const key=input.dataset.quickChannel;
      input.checked=selection().has(key)&&visibleGroups.has(graphGroupByType.get(key.slice(0,-1)).id);
    }
    const selected=selection();
    $('channelList').innerHTML=channelSections.map(([name,rows])=>'<fieldset class="channelSection"><legend>'+name+'</legend>'+rows.map(([type,title])=>{
      const cells=(['carrier','dcHalf'].includes(type)?[0]:phaseIds).map(k=>{
        const key=type+k;
        return '<label><input type="checkbox" data-channel="'+key+'" '+(available(type,k)?'':'disabled ')+(selected.has(key)?'checked':'')+' aria-label="'+title+(type==='carrier'?'':' '+(k+1))+'">'+tex(channelSymbol(type,k))+'</label>';
      }).join('');
      return '<div class="channelRow"><span>'+title+'</span>'+cells+'</div>';
    }).join('')+'</fieldset>').join('');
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
    channelMenu();plot(true);show();
  };
  function commutationDiagram(segments,end,height){
    const top=19,bottom=height-4,laneHeight=(bottom-top)/6;
    const right=graphRight(),width=right-graphLeft;
    const lanes=deviceNums.flatMap((numbers,side)=>numbers.map((number,k)=>({number,k,side})))
      .sort((a,b)=>a.number-b.number);
    const colors=[activeWire,diodeInk];
    let body='<g id="commutationDiagram"><rect class="graticule" x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'" rx="3" fill="#f7fafb" stroke="#e0e8e9"/>';
    body+='<clipPath id="commutationClip"><rect x="'+graphLeft+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'"/></clipPath>';
    for(let j=0;j<=16;j++){const xx=graphLeft+width*j/16;body+=line(xx,top,xx,bottom,j%4?'#e8edef':'#d4dfe0',.8);}
    let captions='<g class="switching-heading">'+label(7,14,'Spínací diagram')+
      line(right-177,10,right-161,10,colors[0],2.5)+label(right-156,14,'Tranzistor')+
      line(right-67,10,right-51,10,colors[1],2.5)+label(right-46,14,'Dioda')+'</g>';
    let dots='';
    for(const {number,k,side} of lanes){
      const center=top+laneHeight*(number-.5);
      body+=line(graphLeft,center,right,center,'#b4c7c9',1);
      captions+='<g data-device-row="V'+number+'">'+ConverterDiagram.switchingRows.label(19,center,'V',number,colors[0])+'</g><g data-device-row="D'+number+'">'+
        ConverterDiagram.switchingRows.label(52,center,'D',number,colors[1])+'</g>';
      let state=0,from=start;
      const pulses=['',''];
      function transition(at,next){
        if(state===next)return;
        if(state&&at>from){
          const a=X(from).toFixed(2),b=X(at).toFixed(2);
          pulses[state-1]+=ConverterDiagram.switchingRows.interval(+a,+b,center);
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
      body+=pulses.map((d,i)=>d?'<path data-device-row="'+(i?'D':'V')+number+'" d="'+d+'" fill="'+colors[i]+'"/>':'').join('');
      dots+='<circle id="commutationMarker'+number+'" class="commutation-marker" cy="'+center+'" r="4" stroke="white" stroke-width="1.3" clip-path="url(#commutationClip)"/>';
    }
    return {body:body+'</g>',captions,dots,markerPath:'M0 '+top+'v'+(bottom-top)};
  }
  let cursorChannels=[],fixedScope=false;
  const ranges=new Map();
  function plot(){
    cursorChannels=[];
    if(x<start||x>start+span)start=Math.max(0,Math.min(periods-span,x-span/2));
    const end=start+span,segments=model.segments.filter(q=>q.end>start && q.start<end);
    const enabled=(type,k)=>visibleGroups.has(graphGroupByType.get(type).id)&&available(type,k)&&selection().has(type+k);
    const rows=[];
    function addRow(title,types,phases,min,max,unit){
      const signals=[];
      for(const type of types)for(const k of phases)if(enabled(type,k))signals.push({type,k});
      if(signals.length)rows.push({title,signals,min,max,unit});
    }
    addRow('Modulační reference a nosná',['carrier','ref'],phaseIds,-1,1,'');
    addRow('Napětí',['primary','other','line'],phaseIds,-1,1,'\\mathrm V');
    for(const k of phaseIds)addRow('Napětí součástek · fáze '+(k+1),componentTypes,[k],-1,1,'\\mathrm V');
    const limit=autoCurrentMax;
    addRow('Fázové proudy',['current'],phaseIds,-limit,limit,'\\mathrm A');
    for(const k of phaseIds)addRow('Proudy tranzistorů a diod · fáze '+(k+1),deviceChannels,[k],0,limit,'\\mathrm A');
    const lineRange=phaseIds.some(k=>enabled('line',k))?Inverter.dc:2*Inverter.dc/3;
    const voltage=(segment,t,k,type)=>{
      if(type==='dcHalf')return Inverter.dc/2;
      if(type==='resistorV')return p.resistance*model.current(segment,t,k);
      if(type==='inductorV')return model.voltage(segment,t,k,'load')-p.resistance*model.current(segment,t,k)-model.emf(t,k);
      if(componentTypes.includes(type)){
        const pole=model.voltage(segment,t,k,'pole'), upper=type.includes('Upper');
        return Inverter.dc/2+(upper?-pole:pole);
      }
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
    const diagramHeight=showCommutation?(rows.length?23+6*ConverterDiagram.switchingRows.pitch:chartHeight):0;
    let {body,captions,markerPath,dots}=showCommutation?commutationDiagram(segments,end,diagramHeight):
      {body:'',captions:'',markerPath:'',dots:''};
    let axisLabels='',referenceTraces='',deviceTraces='';
    const rowHeight=(chartHeight-diagramHeight)/Math.max(rows.length,1);
    function samples(times,value,Y){
      return times.map((t,i)=>(i?'L':'M')+X(t).toFixed(2)+' '+Y(value(t)).toFixed(2)).join('');
    }
    const styles={other:'6 3',line:'8 3 2 3'};
    for(const [idx,row] of rows.entries()){
      const {signals,unit}=row;
      let min=unit==='\\mathrm V'?-lineRange:row.min,max=unit==='\\mathrm V'?lineRange:row.max;
      const top=diagramHeight+idx*rowHeight+26,bottom=diagramHeight+(idx+1)*rowHeight-5;
      if(componentTypes.includes(signals[0].type)&&!(fixedScope&&ranges.has(row.title))){
        let peak=.05;
        for(const q of segments)for(const {type,k} of signals){
          for(const t of [Math.max(start,q.start),Math.min(end,q.end)])peak=Math.max(peak,Math.abs(voltage(q,t,k,type)));
        }
        const step=10**Math.floor(Math.log10(peak));
        max=Math.ceil(peak/step)*step;min=-max;
      }
      if(fixedScope&&ranges.has(row.title))[min,max]=ranges.get(row.title);
      else ranges.set(row.title,[min,max]);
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
        const color=deviceIndex>=0?deviceColors[deviceIndex]:type==='carrier'?grey:colors[k];
        const dash=deviceIndex>=0?'5 4':styles[type],wrap=d=>'<g'+(dash?' stroke-dasharray="'+dash+'"':'')+'>'+path(d,color,type==='carrier'?1.05:1.5)+'</g>';
        const lx=right-4-(signals.length-j)*Math.min(75,(right-145)/signals.length);
        body+=wrap('M'+lx+' '+(top-12)+'h16');
        captions+=math(lx+41,top-12,channelSymbol(type,k),52,color);
        let d='';
        if(type==='ref'||type==='carrier'){
          const ts=[start];
          if(type==='carrier'){
            const r=p.switching/p.timeScaleHz;
            for(let h=Math.floor(start*r*2)+1;h<end*r*2;h++)ts.push(h/(r*2));
          }else for(let h=1;h<240;h++)ts.push(start+span*h/240);
          ts.push(end);
          const signal=t=>type==='carrier'?Inverter.triangle(t*p.switching/p.timeScaleHz):Inverter.reference(t,k,p);
          d=samples(ts,signal,Y);
        }else{
          for(const q of segments){
            const a=Math.max(start,q.start),b=Math.min(end,q.end);
            if(componentTypes.includes(type)||deviceIndex>=0||type==='current'){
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
        const curve='<g data-device-curve="'+(deviceIndex>=0?deviceSymbol(type,k).replace('_',''):'')+'" clip-path="url(#rowClip'+idx+')">'+wrap(d)+'</g>';
        if(deviceIndex>=0)deviceTraces+=curve;
        else if(type==='ref')referenceTraces+=curve;
        else body+=curve;
        const number=cursorChannels.length;
        cursorChannels.push((q,t)=>{
          if(type==='carrier')return Y(Inverter.triangle(t*p.switching/p.timeScaleHz));
          if(type==='ref')return Y(Inverter.reference(t,k,p));
          if(deviceIndex>=0||type==='current')return Y(currentChannel(type,q,t,k));
          return Y(voltage(q,t,k,type));
        });
        dots+='<circle id="curveMarker'+number+'" class="curve-marker" r="5" fill="'+color+'" stroke="white" stroke-width="1.5" clip-path="url(#rowClip'+idx+')"/>';
      }
    }
    const timeDecimals=span*1000/p.timeScaleHz<.4?3:2;
    for(let j=0;j<=4;j++)axisLabels+=math(graphLeft+j*width/4,scopeBox.height-29,num((start+span*j/4)*1000/p.timeScaleHz,timeDecimals),74);
    axisLabels+=math(right-39,scopeBox.height-14,'t\\,/\\,\\mathrm{ms}',102);
    captions+='<g class="scopeAxes">'+axisLabels+'</g>';
    if(!showCommutation&&!rows.length)captions+=label(250,250,'Vyberte graf v nabídce Grafy.');
    graph.innerHTML=body+referenceTraces+deviceTraces+'<g id="marker"><path d="'+markerPath+'" stroke="#354e57" fill="none" stroke-dasharray="4 4"/></g>'+dots+'<g class="scopeCaptions" pointer-events="none">'+captions+'</g>';
  }
  let previousState='';
  function show(redraw=false) {
    if(redraw || x<start || x>start+span)plot();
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
    $('time').innerHTML=tex(num(x*1000/p.timeScaleHz,2)+'\\,\\mathrm{ms}');
    $('cursor').value=Math.round(x*10000);
  }
  function rebuild() {
    const previousHz=p?.timeScaleHz;
    const mode=$('mode').value;
    for(const id of ['depth','fsSlider','switching'])$(id).disabled=mode==='six';
    $('frequency').parentElement.firstChild.textContent='Výstupní frekvence ';
    $('depthName').innerHTML=mode==='bench'?'Poměrné sepnutí '+tex('z'):'Hloubka modulace';
    $('depth').setAttribute('aria-label',mode==='bench'?'Poměrné sepnutí z':'Hloubka modulace');
    const frequency=Number($('frequency').value);
    const frequencyText=frequency.toLocaleString('cs-CZ');
    $('frequencyOut').innerHTML=tex(frequencyText.replace(',','{,}')+'\\,\\mathrm{Hz}');
    $('frequency').setAttribute('aria-valuetext',frequencyText+' Hz');
    const value=mode==='bench'?duty:depth;
    $('depth').value=Math.round(value*100);
    $('depthOut').innerHTML=tex(num(value*100)+'\\,\\%');
    const loadType=document.querySelector('input[name=loadType]:checked').value;
    $('inductance').disabled=loadType==='r';

    function valueOf(id,previous){
      const field=$(id);
      return field.value && field.validity.valid ? Number(field.value) : previous;
    }
    p={mode,periods,frequency,timeScaleHz:Math.max(25,frequency),switching:valueOf('switching',p?.switching ?? 1200),depth,duty,
       loadType,resistance:+$('resistance').value,
       inductance:+$('inductance').value/1000};
    $('resistanceOut').innerHTML=tex(num(p.resistance)+'\\,\\Omega');
    $('inductanceOut').innerHTML=tex(num(p.inductance*1000)+'\\,\\mathrm{mH}');
    const settle=p.loadType==='r'?0:5*p.inductance/p.resistance*p.timeScaleHz;
    const defaultSpan=p.timeScaleHz/Math.max(10,frequency);
    if(manualTimebase){
      const ratio=p.timeScaleHz/previousHz;
      span*=ratio;start*=ratio;x*=ratio;
    }else{
      span=defaultSpan;start=settle;x=start+span/2;
    }
    periods=Math.max(4,Math.ceil(settle+2*defaultSpan),Math.ceil(start+span-1e-10));p.periods=periods;
    $('cursor').max=Math.round(periods*10000);
    $('timebase').value=1000*Math.log(periods/span)/Math.log(1024);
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
    previousState='';circuit();channelMenu();updateZoom();show(true);
  }
  function stop(){playing=false;cancelAnimationFrame(frame);$('play').textContent='Přehrát';$('play').classList.remove('playing');}
  function tick(now){
    if(!playing)return;
    if(last)x=(x+Math.min(now-last,80)*p.timeScaleHz/(1000*Number($('slowdown').value)))%periods;
    last=now;show();frame=requestAnimationFrame(tick);
  }
  $('play').onclick=()=>{if(playing){stop();return;}playing=true;last=0;$('play').textContent='Pozastavit';$('play').classList.add('playing');frame=requestAnimationFrame(tick);};
  function updateSlowdown(){
    $('slowdownValue').innerHTML=tex($('slowdown').value+'\\times');
  }
  $('slowdown').oninput=updateSlowdown;
  updateSlowdown();
  $('cursor').oninput=()=>{stop();x=Math.min(+$('cursor').value/10000,periods-1e-10);show();};
  ConverterDiagram.bindTimeCursor(graph,()=>[graphLeft,graphRight()],()=>model?(x-start)/span:NaN,fraction=>{
    x=Math.min(periods-1e-10,start+span*fraction);
    show();
  },()=>{
    const left=start,selected=x;
    return delta=>{
      start=Math.max(0,Math.min(periods-span,left-delta*span));
      x=Math.min(periods-1e-10,Math.max(start,Math.min(start+span,selected)));
      show(true);
    };
  },stop);
  $('mode').onchange=()=>ConverterDiagram.changeMode(rebuild);
  $('frequency').oninput=rebuild;
  for(const input of document.querySelectorAll('input[name=loadType]'))input.onchange=rebuild;
  $('resistance').oninput=rebuild;
  $('inductance').oninput=rebuild;
  $('switching').oninput=()=>{
    if(!$('switching').value||!$('switching').validity.valid)return;
    $('fsSlider').value=$('switching').value;
    rebuild();
  };
  $('switching').onchange=()=>{
    if(!$('switching').value||!$('switching').validity.valid)$('switching').value=String(p.switching);
  };
  $('fsSlider').oninput=()=>{$('switching').value=$('fsSlider').value;rebuild();};
  $('depth').oninput=()=>{if(p.mode==='bench')duty=+$('depth').value/100;else depth=+$('depth').value/100;rebuild();};
  function updateZoom(){
    const seconds=span/(4*p.timeScaleHz), micro=seconds<.001;
    $('timebaseOut').innerHTML=tex(num(seconds*(micro?1e6:1000),2)+(micro?'\\,\\mu\\mathrm{s}':'\\,\\mathrm{ms}'))+ '<span> / díl.</span>';
    $('timebase').setAttribute('aria-valuetext',seconds.toLocaleString('cs-CZ',{maximumSignificantDigits:3})+' sekundy na dílek');
  }
  $('timebase').oninput=()=>{
    manualTimebase=true;
    const anchor=Math.max(0,Math.min(1,(x-start)/span));
    span=periods*1024**(-Number($('timebase').value)/1000);
    start=Math.max(0,Math.min(periods-span,x-span*anchor));
    updateZoom();show(true);
  };
  ConverterDiagram.bindWheelTimebase(graph,$('timebase'),()=>[graphLeft,graphRight()],fraction=>{
    if(playing)stop();
    x=Math.min(periods-1e-10,start+span*fraction);
  });
  $('scopeZero').onchange=()=>show(true);
  function setScopeScale(fixed){
    if(!fixed)ranges.clear();
    fixedScope=fixed;
    $('scopeFixed').setAttribute('aria-pressed',String(fixed));
    $('scopeScale').setAttribute('aria-pressed',String(!fixed));
    show(true);
  }
  $('scopeFixed').onclick=()=>setScopeScale(true);
  $('scopeScale').onclick=()=>setScopeScale(false);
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
