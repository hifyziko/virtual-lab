/* IEC-style symbols. Coordinates at the ends of every symbol are its terminals.
   Arrows use conventional current, referred to the direction of each branch. */
const ConverterDiagram=(()=>{
  const ink='#344e59', idle='#96a7ad', flow='#13796d', diode='#b36916', command='#1266a0';
  const cache=new Map();
  let acSwitchDiagram=false,inverterDiagram=false,diodeRectifier=false,pulseConverter=false,commandView=false,front='',junctions='';
  const math=(x,y,v,w=64)=>{
    if(!cache.has(v))cache.set(v,katex.renderToString(v,{output:'html',throwOnError:true}));
    return '<foreignObject x="'+(x-w/2)+'" y="'+(y-13)+'" width="'+w+'" height="28"><div class="eq'+(/^[VD]_/.test(v)?' device-name':'')+'">'+cache.get(v)+'</div></foreignObject>';
  };
  const line=(d,color=ink,width=2.4)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const move=(x,y,a,s)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+s+'</g>';
  const dot=(x,y)=>{junctions+='<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="'+ink+'"/>';return '';};
  const route=(d,sign)=>line(d,sign&&!commandView?flow:idle,sign&&!commandView?3:2.1);
  const arrow=(x,y,a,sign)=>sign&&!commandView?move(x,y,a+(sign<0?180:0),'<path d="M-6 -5L6 0 -6 5Z" fill="'+flow+'"/>'):'';
  function part(x,y,a,type,sign){
    const c=sign&&!commandView?flow:ink;
    let s;
    if(type==='R')s='<rect x="-15" y="-5.5" width="30" height="11" fill="white" stroke="'+c+'" stroke-width="2.4"/>';
    if(type==='L')s=line('M-15 0'+('a5 5 0 0 1 10 0').repeat(3),c);
    if(type==='C')s=line('M-15 0H-3M-3 -12V12M3 -12V12M3 0H15',c);
    if(type==='ac'||type==='dc'){
      s='<circle r="15" fill="white" stroke="'+c+'" stroke-width="2.4"/>'+
        (type==='ac'?move(0,0,-a,line('M-10 0q5 -13 10 0t10 0',ink,1.8)):
          line('M-11 0h7m-3.5 -3.5v7 M6 -3.5v7',ink,1.7));
      // Local positive pole is at the left-hand terminal.
    }
    return move(x,y,a,s);
  }
  const firstLoadCenter=p=>p.load==='motor'?29:p.load==='rl'?50.5:72;
  const loadArrowY=(railY,loadY)=>(railY+loadY+35.5)/2;
  function voltageArrow(x,y,endX,endY){
    const length=Math.hypot(endX-x,endY-y), angle=Math.atan2(endY-y,endX-x)*180/Math.PI;
    const color='#315f82';
    return '<g class="output-voltage-arrow" aria-hidden="true">'+move(x,y,angle,
      line('M0 0H'+Math.max(0,length-6),color,1.5)+
      '<path d="M'+(length-6)+' -3.5v7l7 -3.5Z" fill="'+color+'"/>')+'</g>';
  }
  function labeledVoltage(x,y,endX,endY,symbol,w=44){
    const horizontal=y===endY,dx=Math.sign(endX-x),dy=Math.sign(endY-y);
    const cx=(x+endX)/2,cy=(y+endY)/2;
    if(inverterDiagram||acSwitchDiagram){
      if(horizontal)return '<g class="labeled-voltage beside-arrow">'+voltageArrow(x,y-14,endX,endY-14)+math(cx,cy-2,symbol,w)+'</g>';
      const labelX=(symbol==='u'||symbol==='u_z')?cx-18:cx+(symbol==='U_d/2'?w/2+8:18);
      return '<g class="labeled-voltage beside-arrow">'+voltageArrow(x,y,endX,endY)+
        math(labelX,cy,symbol,w)+'</g>';
    }
    if(pulseConverter){
      const labelX=horizontal?cx:cx+(symbol==='u_d'?-21:21);
      return '<g class="labeled-voltage beside-arrow">'+voltageArrow(x,y,endX,endY)+
        math(labelX,horizontal?cy+16:cy,symbol,w)+'</g>';
    }
    if(diodeRectifier){
      const device=symbol.includes('mathrm V');
      const labelX=horizontal||device?cx:symbol==='u_d'?cx-18:cx+17;
      const labelY=horizontal?cy-12:device?cy+31:cy;
      return '<g class="labeled-voltage">'+voltageArrow(x,y,endX,endY)+math(labelX,labelY,symbol,w)+'</g>';
    }
    const gap=horizontal?(symbol.length>7?22:17):15;
    const reach=Math.max(gap+8,Math.hypot(endX-x,endY-y)/2);
    return '<g class="labeled-voltage">'+line('M'+(cx-dx*reach)+' '+(cy-dy*reach)+'L'+(cx-dx*gap)+' '+(cy-dy*gap),'#315f82',1.5)+
      math(cx,cy,symbol,w)+voltageArrow(cx+dx*gap,cy+dy*gap,cx+dx*reach,cy+dy*reach)+'</g>';
  }
  function currentReference(x,y,angle){
    return '<g class="current-reference-arrow" aria-hidden="true">'+move(x,y,angle,
      '<path d="M-11 -.75H4V-3.5L11 0 4 3.5V.75H-11Z" fill="#315f82"/>')+'</g>';
  }
  function outputMeasures(x,top,bottom,arrowY,voltage,current){
    const axis=x-37;
    return labeledVoltage(axis,top+13,axis,bottom-13,voltage)+
      currentReference(x+11,arrowY,90)+math(x+28,arrowY,current,32);
  }
  function horizontalVoltage(left,right,y,voltage){
    return labeledVoltage(left+4,y,right-4,y,voltage);
  }
  function load(x,y,a,p,sign,ac=false,labels=true,inductor='u_L'){
    // The branch always spans 144 units. Positive current enters its first end.
    const elements=p.load==='motor'?['R','L',ac?'ac':'dc']:p.load==='r'?['R']:p.load==='l'?['L']:['R','L'];
    // Keep R to the left of L on the page for both horizontal current references.
    if(a===180)elements.reverse();
    let s='',last=0;
    elements.forEach((type,k)=>{
      const center=firstLoadCenter(p)+k*43;
      // Horizontal coils arch above the wire even when the branch runs right to left.
      const symbolAngle=type==='L'&&a===180?180:0;
      s+=route('M'+last+' 0H'+(center-15),sign)+part(center,0,symbolAngle,type,sign);last=center+15;
    });
    s+=route('M'+last+' 0H144',sign);
    let out=move(x,y,a,s);
    if(labels)elements.forEach((type,k)=>{
      const d=firstLoadCenter(p)+k*43,vertical=a===90;
      const symbol=type==='dc'||type==='ac'?'u_i':type==='L'?inductor:'u_R';
      const direction=a===180?-1:1;
      out+=vertical?labeledVoltage(x+25,y+d-18,x+25,y+d+18,symbol):labeledVoltage(x+direction*(d-19),y-17,x+direction*(d+19),y-17,symbol);
    });
    return out;
  }
  function deviceHit(x,y,key,r=15){
    return '<circle data-valve="'+key+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="transparent" pointer-events="all"/>';
  }
  function bindDeviceHover(diagram){
    const sheet=document.createElement('style');document.head.append(sheet);
    let selected='';
    function select(key){
      if(selected===key)return;
      selected=key;
      sheet.textContent=key?'[data-valve="'+key+'"]{stroke:#743f98;stroke-width:2;fill:rgba(116,63,152,.12)} [data-device-curve="'+key+'"]{filter:drop-shadow(0 0 2px #743f98);stroke-width:3} [data-device-row="'+key+'"]{filter:drop-shadow(0 0 2px #743f98)}':'';
    }
    diagram.addEventListener('pointermove',event=>select(event.target.closest('[data-valve]')?.dataset.valve||''));
    diagram.addEventListener('pointerleave',()=>select(''));
  }
  function valve(x,y,a,type,conducts,gate=false,pwmKey='',key=''){
    if(key)junctions+=deviceHit(x,y,key);
    const color=conducts&&!commandView?(type==='D'?diode:flow):idle;
    let s;
    if(type==='T'){
      // Local anode on left, cathode bar on right; control lead enters on cathode side.
      s=line('M-21 0H-8 M8 0H21',color)+'<path d="M-8 -9V9L8 0Z" fill="white" stroke="'+color+'" stroke-width="2.5"/>'+
        line('M8 -10V10',color,2.8)+line('M8 4l10 11h8',gate?command:ink,2.3);
    }else if(type==='D'){
      s=line('M-21 0H-8 M8 0H21',color)+'<path d="M-8 -8V8L8 0Z" fill="white" stroke="'+color+'" stroke-width="2.4"/>'+line('M8 -9V9',color);
    }else{
      // Same symbol geometry and foreground order as the three-phase inverter.
      const placement='<g transform="translate('+x+' '+y+') rotate('+(a-90)+') scale('+21/29+')">';
      const transistor=c=>line('M0 -29v12l-10 6m0 -8v38m0 -9l10 7v12',c,3)+
        '<path d="M-1 16l-7 -1 4 -5z" fill="'+c+'"/>';
      const gatePath='M-15 -11v22m-11 -11h11';
      front+=(pwmKey?'<g data-pwm-switch="'+pwmKey+'" data-on="'+Number(gate)+'">':'')+placement+transistor(commandView?(gate?command:idle):color)+line(gatePath,gate?command:idle,3)+'</g>'+(pwmKey?'</g>':'');
      return placement+transistor(idle)+line(gatePath,idle,3)+'</g>';
    }
    return move(x,y,a,s);
  }
  function leg(x,mid,upper,lower,transistors=false,gate=null,pwmPhase='',legs=3,controlledPhase=null,rectifierNumbers=null){
    let s='';
    for(const [top,y,sign] of [[true,82,upper],[false,286,lower]]){
      const y0=top?38:mid,y1=top?mid:334;
      s+=route('M'+x+' '+y0+'V'+(y-21)+' M'+x+' '+(y+21)+'V'+y1,sign);
      if(transistors){
        const suffix=ConverterModel.switchNumber('abc'.indexOf(pwmPhase||'a'),top,legs);
        if(inverterDiagram||acSwitchDiagram){
          s+=math(x-15,y+25,'V_'+suffix,29)+math(x+14,y-15,'D_'+suffix,28);
          for(const [axis,dy,name] of [[x-33,1,'V'],[x+46,-1,'D']]){
            s+=voltageArrow(axis,y-16*dy,axis,y+16*dy)+math(axis,y-29,'u_{'+name+suffix+'}',43);
          }
        }else s+=math(x-8,y+28,'V_'+suffix,29)+math(x+45,y-12,'D_'+suffix,28)+labeledVoltage(x-30,y-32,x-30,y+4,'u_{V'+suffix+'}',47)+labeledVoltage(x+47,y+35,x+47,y-1,'u_{D'+suffix+'}',47);
        s+=route('M'+x+' '+(y-28)+'h27v7 M'+(x+27)+' '+(y+21)+'v7h-27',sign<0);
        const conducting=Inverter.conductingDevice(1,sign);
        s+=valve(x+27,y,-90,'D',conducting==='diode',false,'','D'+suffix)+valve(x,y,90,'Q',conducting==='transistor',gate!==null&&(top?gate:!gate),pwmPhase?pwmPhase+(top?'H':'L'):'','V'+suffix);
      }else s+=valve(x,y,-90,controlledPhase?'T':'D',!!sign,controlledPhase?.[top?0:1],'',rectifierNumbers?'V'+rectifierNumbers[top?0:1]:'');
    }
    return s+dot(x,mid);
  }
  function dcSource(x,sign,label='U_d'){
    return route('M'+x+' 38V171 M'+x+' 201V334',sign)+part(x,186,90,'dc',sign)+labeledVoltage(x+29,163,x+29,209,label,49)+arrow(x,112,-90,sign);
  }
  function comparatorPanel(x,y,width,height,contents){
    return '<g class="pwm-comparator" transform="translate('+x+' '+y+') scale(0.8)">'+
      '<rect width="'+width+'" height="'+height+'" rx="5" fill="#f1f6fa" stroke="#cfdee7" stroke-width="0.8"/>'+contents+'</g>';
  }
  function singleComparator(x,y,reference,gate){
    return comparatorPanel(x,y,154,56,move(-158,-53,0,
      line('M216 62v38l42 -19Z M208 70h8 M208 92h8 M258 81h23 M220 71h6m-3 -3v6 M220 91h6',command,1.6)+
      math(186,70,reference,45)+math(187,92,'u_{\\text{nos}}^*',49)+math(295,81,gate,28)));
  }
  function bipolarComparator(x,half=false){
    // One comparison drives both diagonals. The lower output passes through NOT.
    return comparatorPanel(184+x,56,194,88,move(-157,-40,0,
      line('M217 68v36l34 -18Z M209 76h8 M209 96h8 M220 77h6m-3 -3v6 M220 95h6',command,1.6)+
      math(187,76,'u_r^*',40)+math(187,96,'u_{\\text{nos}}^*',49)+
      line('M251 86h9V66h26 M260 86v23h3 M263 103v12l10 -6Z M277 109h9',command,1.5)+
      '<circle cx="260" cy="86" r="2" fill="'+command+'"/><circle cx="275" cy="109" r="2" fill="white" stroke="'+command+'" stroke-width="1.5"/>'+
      math(274,54,'g',24)+math(280,97,'\\bar g',24)+
      math(315,66,half?'V_1':'{V_1,V_2}',58)+math(315,109,half?'V_4':'{V_3,V_4}',58)));
  }
  function pwmInverter([gate,i],p){
    if(p.mode==='bridge')return inverter(false,[gate,i],{...p,mode:'pwm'});
    const high=gate?i:0,low=gate?0:-i;
    let s=leg(385,182,high,low,true,gate,'a',2);
    s+=route('M108 38H55V95 M55 125V182',high)+part(55,110,90,'dc',high);
    s+=route('M108 334H55V273 M55 243V182',low)+part(55,258,90,'dc',low);
    s+=labeledVoltage(82,85,82,135,'U_d/2',50)+labeledVoltage(82,233,82,283,'U_d/2',50);
    s+=route('M55 182H108',i)+dot(55,182);
    s+=route('M108 38H385',high)+route('M108 334H385',low);
    s+=route('M108 182H159 M303 182H385',i)+load(303,182,180,p,i,true);
    s+=arrow(343,182,180,i)+currentReference(343,198,180)+math(364,198,'i',22)+labeledVoltage(299,223,163,223,'u');
    s+=dot(159,182)+dot(303,182);
    return s+bipolarComparator(-5,true);
  }
  function inverter(half,st,p){
    const [g,i,rightGate=1-g]=st, a=half?235:125,b=385;
    let s=dcSource(48,half?g*i:(g-rightGate)*i);
    const sourceI=half?g*i:(g-rightGate)*i;
    s+=route('M48 38H'+a+' M48 334H'+a,sourceI);
    s+=leg(a,182,g?i:0,g?0:-i,true,g,'a',2);
    if(half){
      s+=route('M235 182H341V186 M341 330V334H235',i)+load(341,186,90,p,i,p.mode!=='fixed')+arrow((235+341)/2,182,0,i)+
        outputMeasures(341,202,318,165,'u','i');
      // Complementary gate drive is drawn separately from the power conductors.
      s+=line('M110 60v44l38 -22Z',ink,2)+line('M90 72h20 M90 92h20 M148 82h68.2 M168 82V286h16',command,1.6)+
        line('M115 71h6m-3 -3v6 M115 93h6',ink,1.3)+math(76,70,'u_r^*',32)+math(157,63,'g',26)+math(73,101,'u_{\\text{pila}}',54)+
        line('M184 279v14l12 -7Z',command,1.7)+'<circle cx="199" cy="286" r="3" fill="white" stroke="'+command+'" stroke-width="1.5"/>'+line('M202 286h14.2',command,1.6)+dot(168,82);
    }else{
      s+=route('M125 38H385',rightGate&&i)+route('M125 334H385',!rightGate&&i)+leg(b,182,rightGate?-i:0,rightGate?0:i,true,rightGate,'b',2);
      s+=route('M125 182H183 M327 182H385',i)+load(183,182,0,p,i,true)+arrow(153,182,0,i)+currentReference(150,194,0)+math(171,194,'i',23)+
        horizontalVoltage(183,327,224,'u');
      s+=math(a-18,67,p.mode==='unipolar'?'g_a':'g',26);

      if(p.mode==='pwm')s+=bipolarComparator(0);
      if(p.mode==='unipolar'){
        s+=math(b-18,67,'g_b',26);
        s+=singleComparator(202,66,'u_r^*','g_a')+singleComparator(202,267,'-u_r^*','g_b');
      }
    }
    return s;
  }
  function gridSource(k,y,to,sign,reactor=false){
    let s=route('M24 '+y+'H65 M95 '+y+'H'+(reactor?113:to),sign)+part(80,y,0,'ac',sign)+labeledVoltage(100,y-21,60,y-21,['u_a','u_b','u_c'][k],42);
    if(reactor)s+=part(128,y,0,'L',sign)+route('M143 '+y+'H'+to,sign);
    return s+arrow(reactor?155:114,y,0,sign);
  }
  function diodeLabels(x,y,n,p){
    const symbol='V_'+n;
    const name=n===p.selectedDiode
      ?'<g class="selected-diode">'+math(x+26,y,'\\boldsymbol{'+symbol+'}',32)+'</g>'
      :math(x+26,y,symbol,32);
    // The diodes point upwards, so the anode is below the cathode.
    return name+'<g class="diode-voltage-polarity">'+labeledVoltage(x-24,y+18,x-24,y-18,'u_{\\mathrm V'+n+'}',37)+'</g>';
  }
  function diodeStar(st,p,controlled=false){
    const [hi]=st, dc=hi>=0;
    const xs=[96,204,312], loadX=448, neutral=320;
    const {upper}=ConverterModel.diodeGroups.star;
    let s='';
    xs.forEach((x,k)=>{
      const on=hi===k, next=xs[k+1]??loadX;
      s+=route('M'+x+' 38V61 M'+x+' 103V228 M'+x+' 258V'+neutral,on)+
        route('M'+x+' 38H'+next+' M'+x+' '+neutral+'H'+next,dc&&hi<=k)+
        valve(x,82,-90,controlled?'T':'D',on,controlled&&p.gates?.[0]===k,'','V'+upper[k])+diodeLabels(x,82,upper[k],p)+
        part(x,243,0,'ac',on)+arrow(x,157,-90,on)+
        labeledVoltage(x+25,221,x+25,265,['u_a','u_b','u_c'][k],32);
      if(k)s+=dot(x,38)+dot(x,neutral);
    });
    const y=loadArrowY(38,114);
    return s+math(80,309,'N',20)+route('M448 38V114 M448 258V320',dc)+load(448,114,90,p,dc)+
      arrow(448,y,90,dc)+outputMeasures(448,114,258,y,'u_d','i_d');
  }
  function rectifier(id,st,p){
    const controlled=id==='tyristory';
    if((controlled||id==='diody')&&p.mode==='star')return diodeStar(st,p,controlled);
    const midpoint=p.mode==='star',single=p.mode==='single';
    const ys=single?[142,222]:[128,189,250],xs=single?[178,287]:[184,261,338];
    const end=448;
    const [hi,lo]=st,signs=ys.map((_,k)=>Number(hi===k)-(midpoint?0:Number(lo===k)));
    const dc=Number(hi>=0);
    let s='';
    if(single){
      s+=route('M46 142V167 M46 197V222',dc)+part(46,182,0,'ac',dc)+labeledVoltage(75,159,75,205,'u_a',43);
      ys.forEach((y,k)=>{s+=route('M46 '+y+'H'+xs[k],signs[k])+arrow(110,y,0,signs[k]);});
    }else{
      // A separate branch of the star-connected source is drawn for each phase.
      for(let k=0;k<2;k++)s+=route('M24 '+ys[k]+'V'+ys[k+1],signs.slice(0,k+1).reduce((a,b)=>a+b,0));
      ys.forEach((y,k)=>{s+=gridSource(k,y,midpoint?162:xs[k],signs[k]);});
      s+=dot(24,189)+math(12,189,'N',20);
    }
    if(midpoint){
      for(let k=0;k<3;k++){
        const y=ys[k];s+=valve(183,y,0,id==='tyristory'?'T':'D',hi===k)+route('M204 '+y+'H268',signs[k]);
        if(id==='tyristory')s+=math(230,y+14,'V_'+(k+1),32)+labeledVoltage(160,y-21,206,y-21,'u_{V'+(k+1)+'}',44);
        if(k<2)s+=route('M268 '+y+'V'+ys[k+1],hi>k);
      }
      if(id==='tyristory')s+=math(157,114,'A',20)+math(210,114,'K',20)+math(214,156,'G',20);
      s+=dot(268,189)+route('M268 128V70H400V117 M400 261V308H24V250',dc)+load(400,117,90,p,dc)+arrow(400,loadArrowY(70,117),90,dc);
      return s+outputMeasures(400,117,261,loadArrowY(70,117),'u_d','i_d');
    }
    ys.forEach((y,k)=>{
      const upper=hi===k,lower=lo===k;
      s+=leg(xs[k],y,upper,lower,false,null,'',3,controlled?[p.gates?.[0]===k,p.gates?.[1]===k]:null,[ConverterModel.diodeGroups[single?'single':'three'].upper[k],ConverterModel.diodeGroups[single?'single':'three'].lower[k]]);
      const next=xs[k+1]??end;
      s+=route('M'+xs[k]+' 38H'+next,hi>=0&&hi<=k)+route('M'+xs[k]+' 334H'+next,lo>=0&&lo<=k);
    });
    if(id==='diody'||controlled){
      const {upper,lower}=ConverterModel.diodeGroups[single?'single':'three'];
      xs.forEach((x,k)=>{s+=diodeLabels(x,82,upper[k],p)+diodeLabels(x,286,lower[k],p);});
      s+='<text x="275" y="21" text-anchor="middle">Anodová komutační skupina</text>'+
        '<text x="275" y="358" text-anchor="middle">Katodová komutační skupina</text>';
    }
    return s+route('M'+end+' 38V114 M'+end+' 258V334',dc)+load(end,114,90,p,dc)+arrow(end,loadArrowY(38,114),90,dc)+
      outputMeasures(end,114,258,loadArrowY(38,114),'u_d','i_d');
  }
  function chopper(st,p){
    const [on,il,,i]=st,boost=p.mode==='boost';
    const input=boost?il:on*il, transfer=on?0:il;
    const left=48, pitch=206, middle=left+pitch, end=middle+pitch;
    const midX=(a,b)=>(a+b)/2, top=38,bottom=334,cy=(top+bottom)/2;
    const rail=(a,b,y,sign)=>route('M'+a+' '+y+'H'+b,sign);
    const branch=(x,sign)=>route('M'+x+' '+top+'V'+(cy-21)+' M'+x+' '+(cy+21)+'V'+bottom,sign);
    const upper=midX(left,middle);
    let s=dcSource(left,input,'U_1')+rail(left,middle,bottom,input);
    if(boost){
      const diode=midX(middle,middle+pitch);
      s+=rail(left,upper-15,top,input)+part(upper,top,0,'L',il)+rail(upper+15,middle,top,input)+
        math(upper,17,'L_d')+horizontalVoltage(upper-26,upper+26,65,'u_{L_d}')+
        math(middle-25,12,'i_L',32)+currentReference(middle-25,27,0)+
        rail(middle,diode-21,top,transfer)+valve(diode,top,0,'D',transfer,false,'','D1')+rail(diode+21,middle+pitch,top,transfer)+
        math(diode,16,'D_1')+horizontalVoltage(diode-28,diode+28,65,'u_{D1}')+
        branch(middle,on*il)+valve(middle,cy,90,'Q',on&&il,on,'','V1')+math(middle-28,cy,'V_1',32)+
        labeledVoltage(middle+26,cy-22,middle+26,cy+22,'u_{V1}');
    }else{
      s+=rail(left,upper-21,top,input)+valve(upper,top,0,'Q',on&&il,on,'','V1')+rail(upper+21,middle,top,input)+
        math(upper,16,'V_1')+horizontalVoltage(upper-30,upper+30,65,'u_{V1}')+
        branch(middle,!on&&il)+valve(middle,cy,-90,'D',!on&&il,false,'','D1')+math(middle-29,cy,'D_1',32)+
        labeledVoltage(middle+28,cy+22,middle+28,cy-22,'u_{D1}')+rail(middle,end,top,i);
    }
    s+=dot(middle,top)+dot(middle,bottom)+rail(middle,middle+pitch,bottom,boost?transfer:i);
    if(boost)s+=dcSource(middle+pitch,-transfer,'U_2');
    if(p.controlMode==='hyst'){
      s+='<g transform="translate('+((left+middle)/2-350)+' 138)">'+line('M293 134H387 M340 158V108','#9cacae',1)+
        line('M296 150H362V118H384 M362 118H318V150H362',flow,2)+
        '<path d="M362 129l-4 8h8z M318 139l-4 -8h8z" fill="#176d64"/>'+
        math(340,91,boost?'i_L^*-i_L':'i_d^*-i_d',94)+
        '<text x="390" y="122" font-size="12">Zap.</text><text x="390" y="154" font-size="12">Vyp.</text>'+
        '<circle id="hystDot" cx="340" cy="118" r="4.5" fill="#b4650e" stroke="white"/></g>';
    }
    if(boost)return s;
    s+=route('M'+end+' 38V114 M'+end+' 258V334',i)+load(end,114,90,p,i);
    return s+arrow(end,82,90,i)+outputMeasures(end,114,258,82,'u_d','i_d');

  }
  function acSwitch(st,p){
    const i=st[0];
    return math(239,62,'V_1',32)+math(169,137,'V_2',32)+horizontalVoltage(172,236,48,'u_{V1}')+labeledVoltage(232,188,176,188,'u_{V2}',44)+route('M58 208V113H138 M58 238V333H399V295 M272 113H399V151',i)+part(58,223,90,'ac',i)+labeledVoltage(87,200,87,246,'u_s',43)+
      route('M138 113V76H183 M225 76H272V113',i>0)+valve(204,76,0,'T',i>0,false,'','V1')+
      route('M138 113V150H183 M225 150H272V113',i<0)+valve(204,150,180,'T',i<0,false,'','V2')+dot(138,113)+dot(272,113)+load(399,151,90,p,i,true)+arrow(399,132,90,i)+arrow(95,113,0,i)+outputMeasures(399,151,295,132,'u_z','i');
  }
  function draw(id,st,p){
    diodeRectifier=id==='diody'||id==='tyristory';
    acSwitchDiagram=id==='stridavy';
    inverterDiagram=id==='pwm'||id==='jednofazovy';
    pulseConverter=id==='pulzni';
    commandView=false;front='';junctions='';
    let body;
    if(['diody','tyristory'].includes(id))body=rectifier(id,st,p);
    else if(id==='pwm'&&['half','bridge'].includes(p.mode))body=pwmInverter(st,p);
    else if(id==='pwm'||id==='jednofazovy')body=inverter(id==='pwm'&&p.mode!=='bridge',st,p.mode==='bridge'?{...p,mode:'pwm'}:p);
    else if(id==='pulzni')body=chopper(st,p);
    else if(id==='stridavy')body=acSwitch(st,p);
    if(diodeRectifier&&(p.diodeDrop||p.conductionDrops)){
      const drop=id==='tyristory'?ConverterModel.thyristorForwardDrop:ConverterModel.diodeForwardDrop;
      const volts=value=>String(value).replace('.','{,}')+'\\,\\mathrm V';
      const total=p.mode==='star'?'':'\\quad \\Delta U_{\\text{celkem}}='+volts(2*drop);
      body+='<g class="diode-drop-annotation"><rect x="129" y="-25" width="252" height="27" rx="5" fill="#fff7e9" stroke="#d9b77e"/>'+
        math(255,-11,(id==='tyristory'?'U_T=':'U_{\\mathrm F}=')+volts(drop)+total,244)+'</g>';
    }
    if(p.conductionDrops&&id==='stridavy'){
      const drop=String(ConverterModel.thyristorForwardDrop).replace('.','{,}');
      body+=math(255,id==='stridavy'?47:23,'U_T='+drop+'\\,\\mathrm V',130);
    }
    if(p.conductionDrops&&['pwm','jednofazovy','pulzni'].includes(id)){
      const ohms=String(ConverterModel.switchResistance).replace('.','{,}')+'\\,\\Omega';
      const vf=String(ConverterModel.diodeForwardDrop).replace('.','{,}')+'\\,\\mathrm V';
      const resistance='R_{\\mathrm{on}}='+ohms;
      const diode='U_F='+vf;
      const options={
        pwm:[255,285,resistance],
        jednofazovy:[255,285,resistance],
        pulzni:[134,246,resistance],
      };
      const [x,y,label]=options[id];
      body+=math(x,y,label,132);
      if(id==='pulzni')body+=math(x,y+23,diode,132);
    }
    return body+'<g pointer-events="none">'+front+'</g><g class="junction-layer" pointer-events="none">'+junctions+'</g>';
  }
  // All converter oscilloscopes use the same baseline, index offset and minimum row pitch.
  const switchingRows={
    get pitch(){return typeof document!=="undefined"&&document.documentElement?.classList?.contains("telefon")?32:19;},
    interval(start,end,y){
      if(end<=start)return '';
      return 'M'+start+' '+(y-2.25)+'H'+end+'v4.5H'+start+'Z';
    },
    label(x,center,letter,number,color){
      return '<text class="switching-row-label" x="'+x+'" y="'+(center+3)+'" text-anchor="middle" style="font:italic 13px Georgia,serif;fill:'+color+';stroke:none">'+letter+'<tspan dy="3" style="font-size:9.5px">'+number+'</tspan></text>';
    }
  };
  function addSliderStops(input){
    const percent=[-100,-50,0,25,50,75,100],hz=[50,100,200,500,1000,2000];
    const angles=[-180,-120,-90,-60,-30,0,30,60,90,120,150,180];
    const typical={shape:[0,50,100],level:percent,levelAfter:percent,depth:percent,duty:percent,dutyAfter:percent,
      carrier:hz,fsSlider:hz,angle:angles,lag:angles,phi:angles,freq:[10,25,50],
      resistance:[5,10,20,40],inductance:[10,20,50,80,100,120],band:[1,2,5],
      setpoint:[5,10,20,40,60],setpointAfter:[5,10,20,40,60],inputVoltage:[24,48,110,230],emf:[-220,-80,0,80,220]};
    const list=document.createElement('datalist');
    list.id=input.id+'-stops';
    const values=new Set([+input.min,+input.max,+input.value,...(typical[input.id]||[0])]);
    for(const value of [...values].sort((a,b)=>a-b)){
      if(value>=+input.min&&value<=+input.max)list.append(new Option('',String(value)));
    }
    document.body.append(list);
    input.setAttribute('list',list.id);
  }
  function sampledCurve(svg,start,end,x,y,value){
    const span=end-start;
    let data;
    data='M'+x(start)+' '+y(value(start)).toFixed(3);
    // Preserve the endpoints and extrema in chronological order in every pixel column.
    const columns=Math.max(1,Math.round(svg.clientWidth*740/840*(window.devicePixelRatio||1)));
    for(let col=0;col<Math.min(columns,span);col++){
      const total=Math.min(columns,span);
      const first=start+1+Math.floor(col*span/total),last=start+Math.floor((col+1)*span/total);
      let low=first,high=first;
      for(let i=first+1;i<=last;i++){
        if(value(i)<value(low))low=i;
        if(value(i)>value(high))high=i;
      }
      for(const i of [...new Set([first,low,high,last])].sort((a,b)=>a-b))
        data+='L'+x(i)+' '+y(value(i)).toFixed(3);
    }
    return data;
  }
  function bindWheelTimebase(graph,slider,bounds,anchor){
    graph.addEventListener('wheel',event=>{
      if(event.ctrlKey||event.metaKey||!event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
      const matrix=graph.getScreenCTM();
      if(!matrix)return;
      const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
      const [left,right]=bounds();
      if(point.x<left||point.x>right)return;
      event.preventDefault();
      const unit=event.deltaMode===1?16:event.deltaMode===2?graph.clientHeight:1;
      const delta=Math.sign(event.deltaY)*Math.min(100,Math.max(1,Math.round(Math.abs(event.deltaY)*unit*.5)));
      const next=Math.max(+slider.min,Math.min(+slider.max,+slider.value-delta));
      if(next===+slider.value)return;
      anchor((point.x-left)/(right-left));
      slider.value=String(next);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    },{passive:false});
  }
  function bindTimeCursor(graph,bounds,cursorFraction,seek,beginPan,pause){
    let drag=null;
    function point(event){
      const matrix=graph.getScreenCTM();
      if(!matrix)return null;
      const [left,right]=bounds();
      const origin=new DOMPoint(left,0).matrixTransform(matrix).x;
      const width=new DOMPoint(right,0).matrixTransform(matrix).x-origin;
      return width>0?{fraction:(event.clientX-origin)/width,width}:null;
    }
    graph.onpointerdown=event=>{
      if(!event.isPrimary||event.button!==0)return;
      const at=point(event);
      if(!at||at.fraction<0||at.fraction>1)return;
      const marker=cursorFraction();
      if(!Number.isFinite(marker))return;
      pause();
      const onCursor=Math.abs(at.fraction-marker)*at.width<=12;
      drag={x:event.clientX,width:at.width,onCursor,pan:onCursor?null:beginPan?.(),moved:false};
      event.preventDefault();
      graph.setPointerCapture(event.pointerId);
    };
    function move(event,release){
      const at=point(event);
      if(!at)return;
      if(!drag||!graph.hasPointerCapture(event.pointerId)){
        graph.style.cursor=Math.abs(at.fraction-cursorFraction())*at.width<=12?'ew-resize':'grab';
        return;
      }
      const dx=event.clientX-drag.x;
      if(Math.abs(dx)>3)drag.moved=true;
      if(drag.onCursor||(!drag.moved&&release))seek(Math.max(0,Math.min(1,at.fraction)));
      else if(drag.moved)drag.pan?.(dx/drag.width);
      graph.style.cursor=drag.onCursor?'ew-resize':'grabbing';
    }
    graph.onpointermove=event=>move(event,false);
    graph.onpointerup=event=>move(event,true);
    graph.onlostpointercapture=()=>{drag=null;graph.style.cursor='';};
  }
  let modeTransition;
  function changeMode(update){
    if(!document.startViewTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      update();
      return;
    }
    modeTransition?.skipTransition();
    const root=document.documentElement;
    root.classList.add('converter-mode-transition');
    const transition=document.startViewTransition(update);
    modeTransition=transition;
    transition.finished.finally(()=>{
      if(modeTransition!==transition)return;
      modeTransition=null;
      root.classList.remove('converter-mode-transition');
    });
  }
  return {sampledCurve,draw,deviceHit,bindDeviceHover,switchingRows,addSliderStops,bindWheelTimebase,bindTimeCursor,changeMode};
})();
