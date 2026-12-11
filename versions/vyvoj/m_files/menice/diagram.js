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
    const midpoint=p.mode==='star',single=p.mode==='single',active=id==='aktivni'&&p.mode==='active';
    const ys=single?[142,222]:[128,189,250],xs=single?[178,287]:[184,261,338];
    const end=id==='aktivni'?506:448;
    const [hi,lo]=st,signs=active?st.slice(0,3):ys.map((_,k)=>Number(hi===k)-(midpoint?0:Number(lo===k)));
    const dc=active?st[3]:Number(hi>=0);
    let s='';
    if(single){
      s+=route('M46 142V167 M46 197V222',dc)+part(46,182,0,'ac',dc)+labeledVoltage(75,159,75,205,'u_a',43);
      ys.forEach((y,k)=>{s+=route('M46 '+y+'H'+xs[k],signs[k])+arrow(110,y,0,signs[k]);});
    }else{
      // A separate branch of the star-connected source is drawn for each phase.
      for(let k=0;k<2;k++)s+=route('M24 '+ys[k]+'V'+ys[k+1],signs.slice(0,k+1).reduce((a,b)=>a+b,0));
      ys.forEach((y,k)=>{s+=gridSource(k,y,midpoint?162:xs[k],signs[k],active);});
      s+=dot(24,189)+math(12,189,'N',20);
    }
    if(id==='aktivni'){
      s+=currentReference(active?133:89,146,0)+math(active?162:118,146,active?'i_{a,\\mathrm{PWM}}':'i_{a,\\mathrm d}',55)+
        math(91,72,'p_a=u_a i_a',115);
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
      const upper=!active&&hi===k,lower=!active&&lo===k;
      s+=leg(xs[k],y,upper,lower,active,null,active?'abc'[k]:'',3,controlled?[p.gates?.[0]===k,p.gates?.[1]===k]:null,active?null:[ConverterModel.diodeGroups[single?'single':'three'].upper[k],ConverterModel.diodeGroups[single?'single':'three'].lower[k]]);
      const next=xs[k+1]??end;
      s+=route('M'+xs[k]+' 38H'+next,active?k===xs.length-1&&dc:hi>=0&&hi<=k)+route('M'+xs[k]+' 334H'+next,active?k===xs.length-1&&dc:lo>=0&&lo<=k);
    });
    if(id==='diody'||controlled){
      const {upper,lower}=ConverterModel.diodeGroups[single?'single':'three'];
      xs.forEach((x,k)=>{s+=diodeLabels(x,82,upper[k],p)+diodeLabels(x,286,lower[k],p);});
      s+='<text x="275" y="21" text-anchor="middle">Anodová komutační skupina</text>'+
        '<text x="275" y="358" text-anchor="middle">Katodová komutační skupina</text>';
    }
    if(active){
      s+=line('M427 38V171 M427 201V334')+part(427,186,90,'C',0)+dot(427,38)+dot(427,334);
    }
    return s+route('M'+end+' 38V114 M'+end+' 258V334',dc)+load(end,114,90,p,dc)+arrow(end,loadArrowY(38,114),90,dc)+
      outputMeasures(end,114,258,loadArrowY(38,114),active?'U_d':'u_d','i_d');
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
  const caption=(x,y,text)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" class="native-label">'+text+'</text>';
  const reading=(x,y,key,unit)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" class="native-reading" data-value="'+key+'" data-unit="'+unit+'"></text>';
  function stage(x,y,w,h,rectifying){
    const symbol=(dx,dy,ac)=>line('M'+(x+dx)+' '+(y+dy)+(ac?'q5 -9 10 0t10 0':'h19m-19 5h19'));
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="white" stroke="'+ink+'" stroke-width="2"/>'+
      line('M'+x+' '+(y+h)+'l'+w+' -'+h)+symbol(7,18,rectifying)+symbol(w-26,h-18,!rectifying);
  }
  function setting(x,y,key,label){
    const w=Math.max(38,label.length*9+12);
    const symbol={boost:'\\Delta U',ceiling:'U_{\\max}',loadPower:'P_{\\mathrm{DC}}'}[key]??label;
    const centeredLabel=math(x,y-6.5,symbol,w);
    return '<g data-edit="'+key+'" role="button" tabindex="0" class="component-input" aria-label="Nastavit '+label+'"><rect x="'+(x-w/2)+'" y="'+(y-17)+'" width="'+w+'" height="23" rx="4"/>'+centeredLabel+'</g>';
  }
  function linkSchemes(){
    let body='';
    for(const [k,name] of ['Proudový meziobvod','Napěťový meziobvod','Napěťový meziobvod s tlumivkou'].entries()){
      const y=41+138*k,top=y+12,bottom=y+54;
      body+=functionalGroup(185,y-3,362,75)+caption(372,y-12,name)+stage(78,y,74,68,true)+'<g data-edit="linkR" class="inverter-load" role="button" tabindex="0" aria-label="Nastavit náhradní odpor střídače">'+stage(594,y,74,68,false)+math(631,y+85,'R_{\\mathrm{DC}}')+'</g>'+line('M152 '+bottom+'H594');
      if(k===1)body+=line('M152 '+top+'H594');
      else body+=line('M152 '+top+'H248 M278 '+top+'H594')+part(263,top,0,'L',0)+setting(263,top+28,'linkL','L');
      if(k>0)body+=line('M430 '+top+'v6 M430 '+(bottom-6)+'v6')+part(430,(top+bottom)/2,90,'C',0)+setting(470,top+27,'linkC','C')+dot(430,top)+dot(430,bottom);

      body+=labeledVoltage(167,top+3,167,bottom-3,'u_{\\mathrm{usm}}',44);
      if(k>0)body+=labeledVoltage(411,top+4,411,bottom-4,k===1?'u_C':'u_{C,LC}',52);
      if(k!==1)body+=labeledVoltage(246,top-9,280,top-9,k===0?'u_{L,I}':'u_{L,LC}',58);
      if(k===0)body+=labeledVoltage(571,top+3,571,bottom-3,'u_{R,I}',48);
      if(k!==1)body+=arrow(332,top,0,1)+reading(290,y+90,k===0?'5':'7','A');
      if(k>0)body+='<g transform="translate(395 '+(top+21)+')"><path data-cap-flow="'+k+'" d="M-2 -10H2V3H6L0 11 -6 3H-2Z" fill="'+flow+'"/></g>'+reading(453,y+90,k===1?'1':'2','V');
    }
    return body+'<g class="junction-layer" pointer-events="none">'+junctions+'</g>';
  }
  function signal(x,y,x2,y2){
    return voltageArrow(x,y,x2,y2);
  }
  function block(x,y,w,h,name){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="white" stroke="'+ink+'" stroke-width="2"/>'+caption(x+w/2,y+h/2+6,name);
  }
  function scalarControl(p){
    return setting(41,331,'freq','f')+signal(65,326,113,326)+block(114,300,62,52,'F')+
      line('M176 326H254V245')+signal(254,326,440,326)+dot(254,326)+math(335,302,'f_s')+
      reading(332,356,'freq','Hz')+block(221,194,66,50,'Kᵤ')+signal(254,194,254,158)+
      setting(108,145,'boost','ΔU')+signal(142,140,231,140)+block(231,122,46,36,'+')+
      signal(278,140,310,140)+block(311,109,91,62,'Omezení')+signal(402,140,440,140)+
      setting(354,82,'ceiling','U max')+reading(361,199,'amplitude','V')+
      block(441,102,83,247,'PWM')+signal(524,230,571,230)+
      stage(573,46,69,62,true)+stage(573,205,69,62,false)+
      line('M573 77H553V235H573 M642 77H662V235H642 M553 155H592 M622 155H662')+part(607,155,0,'C',0)+
      line('M608 16V46 M608 267V314')+block(577,314,62,54,p.load==='motor'?'RLuᵢ':p.load==='r'?'R':'RL')+
      voltageArrow(648,308,648,373)+math(692,319,'u_{a1}',56)+math(692,340,'u_{b1}',56)+math(692,361,'u_{c1}',56)+reading(735,319,'2','V')+'<g class="junction-layer">'+junctions+'</g>';
  }
  function functionalGroup(x,y,w,h){
    return '<rect class="functional-group" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="#f5f9fa" stroke="#a6bbc2" stroke-dasharray="4 4" pointer-events="none"/>';
  }
  function rectifierPower(gates,signs,feasible){
    const ys=[120,192,264],xs=[204,300,396];
    let s=functionalGroup(115,97,39,182);
    for(const x of xs)s+=functionalGroup(x-24,51,63,271);
    s+=line('M24 120V264 M184 38H576 M184 334H576')+dot(24,192);
    ys.forEach((y,k)=>{
      const x=xs[k];
      s+=line('M24 '+y+'H39 M69 '+y+'H78 M108 '+y+'H120 M150 '+y+'H'+x)+part(54,y,0,'ac',0)+part(93,y,0,'R',0)+part(135,y,0,'L',0);
      s+=labeledVoltage(77,y-21,109,y-21,'u_{R'+'abc'[k]+'}',40)+labeledVoltage(119,y-21,151,y-21,'u_{L'+'abc'[k]+'}',44)+labeledVoltage(71,y-21,37,y-21,['u_{sa}','u_{sb}','u_{sc}'][k],48)+reading(102,y+25,String(2+k),'A');
      s+='<g transform="translate(161 '+y+')"><path data-current-arrow="'+(2+k)+'" d="M-6 -4L5 0 -6 4Z" fill="'+flow+'"/></g>';
      s+=leg(x,y,0,0,true,gates?gates[k]:null,'abc'[k]);
      if(k)s+=dot(x,38)+dot(x,334);
      if(gates){
        const high=!!gates[k], sign=signs[k], cy=high?82:286, rail=high?38:334;
        const viaDiode=high?sign>0:sign<0, dx=viaDiode?27:0, dir=high?-1:1;
        s+=caption(x,12,'ABC'[k]);
        front+='<rect x="'+(x-21)+'" y="'+(cy-4)+'" width="8" height="8" fill="'+command+'"/>';
        if(sign){
          const contact=cy-dir*28, end=cy+dir*28;
          const direct='M'+x+' '+y+'V'+(cy-21*dir)+' M'+x+' '+(cy+21*dir)+'V'+rail;
          const bypass='M'+x+' '+y+'V'+contact+'h27V'+(cy-21*dir)+' M'+(x+27)+' '+(cy+21*dir)+'V'+end+'h-27V'+rail;
          const symbol=viaDiode?move(x+dx,cy,-90,line('M-21 0H-8 M8 0H21 M8 -9V9',diode)+'<path d="M-8 -8V8L8 0Z" fill="white" stroke="'+diode+'"/>'):
            '<g transform="translate('+x+' '+cy+') scale('+21/29+')">'+line('M0 -29v12l-10 6m0 -8v38m0 -9l10 7v12',flow,3)+'</g>';
          front+='<g data-current-path="'+'abc'[k]+'" data-device="'+(high?'upper-':'lower-')+(viaDiode?'diode':'transistor')+'">'+
            line('M69 '+y+'H78 M108 '+y+'H120 M120 '+y+('a5 5 0 0 1 10 0').repeat(3)+'H'+x,flow)+
            '<rect x="78" y="'+(y-5.5)+'" width="30" height="11" fill="none" stroke="'+flow+'"/>'+line(viaDiode?bypass:direct,flow)+symbol+
            move(159,y,sign>0?0:180,'<path d="M-6 -4L5 0 -6 4Z" fill="'+flow+'"/>')+
            move(x,(rail+cy+dir*28)/2,dir*sign*90,'<path d="M-5 -4L5 0 -5 4Z" fill="'+flow+'"/>')+'</g>';
        }
      }
    });
    if(gates)s+='<g pointer-events="none"><rect x="30" y="351" width="8" height="8" fill="'+command+'"/><text x="44" y="360">Povel hradla</text><path d="M186 355h23m-5 -4 6 4 -6 4" fill="none" stroke="'+flow+'"/><text x="217" y="360">'+(feasible?'Vedení podle znaménka proudu':'Mimo dosah · názorná rekonstrukce vedení')+'</text></g>';
    s+=setting(135,91,'gridL','L')+line('M474 38V170 M474 200V334')+part(474,185,90,'C',0)+dot(474,38)+dot(474,334);
    s+=setting(456,221,'busC','C')+labeledVoltage(510,94,510,276,'U_{dc}',52)+reading(536,218,'1','V');
    s+=line('M576 38V173 M576 196V334')+setting(576,190,'loadPower','P DC');
    return s+'<g pointer-events="none">'+front+'</g><g class="junction-layer" pointer-events="none">'+junctions+'</g>';
  }
  function driveOverview(state,p){
    const power=state[5];
    const blocks=['Síť','Usměrňovač','Meziobvod','Střídač','Zátěž'];
    const symbols=['3\\sim','3\\sim\\,/\\,=', 'C', '=\\,/\\,3\\sim',p.load==='r'?'R':p.load==='motor'?'RLu_i':'RL'];
    let body='';
    blocks.forEach((name,k)=>{
      const x=12+150*k;
      body+='<rect x="'+x+'" y="120" width="124" height="82" rx="4" fill="white" stroke="'+ink+'" stroke-width="2"/>'+
        '<text x="'+(x+62)+'" y="146" text-anchor="middle">'+name+'</text>'+math(x+62,178,symbols[k],90);
      if(k<4){
        const sign=k<2?Math.max(power,0):power;
        body+=route('M'+(x+124)+' 161h26',sign)+arrow(x+138,161,0,sign);
      }
    });
    return body+route('M374 202v45',power<0)+arrow(374,229,90,power<0)+part(374,263,90,'R',power<0)+math(411,263,'R_b')+math(64,231,'u_{a,\\text{síť}}',110)+math(219,232,'u_{\\text{usm}}')+math(374,99,'U_d')+math(679,225,'u_{a1},u_{b1},u_{c1}',130)+math(679,248,p.load==='r'?'u_R':'u_R, u_L',100)+(p.load==='motor'?math(679,272,'u_i',44):'');
  }
  function rectifierControl(p){
    const regulator=(key,x,y,w,name)=>'<g role="button" class="regulator-control" tabindex="0" aria-label="Nastavit '+name+'" data-regulator="'+key+'">'+block(x,y,w,46,name)+'</g>';
    const sum=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="11" fill="white" stroke="'+ink+'" stroke-width="1.5"/>'+caption(x,y+5,'Σ');
    let s=functionalGroup(349,56,136,221)+math(38,71,'U_{dcw}')+signal(18,96,66,96)+sum(78,96)+signal(90,96,123,96)+regulator('voltage',124,73,107,'Regulace U');
    s+=line('M78 169V111')+math(46,161,'-U_{dc}')+reading(174,145,'0','V');
    if(p.mode!=='voltage')s+='<g pointer-events="none">'+line('M124 73l107 46 M124 119l107 -46','#9b6b32',1.5)+'</g>';
    for(const [key,y,ref,act] of [['d',96,'5','6'],['q',245,'7','8']]){
      s+=signal(231,y,310,y)+math(269,y-34,'i_{'+key+'w}')+reading(267,y+28,ref,'A')+sum(323,y);
      s+=signal(335,y,362,y)+regulator(key,363,y-23,109,'Regulace '+key)+signal(473,y,525,y);
      s+=signal(323,y+68,323,y+13)+math(359,y+68,'-i_'+key)+reading(443,y+68,act,'A');
      s+=math(493,y-52,'v_'+key)+reading(492,y-26,key==='d'?'vd':'vq','V');
    }
    s+=block(526,69,65,202,'dq/αβ')+block(615,69,67,202,'αβ/abc')+block(705,69,59,202,'PWM');
    for(const y of [96,245])s+=signal(591,y,614,y);
    for(const y of [96,171,245])s+=signal(682,y,704,y);
    s+=signal(764,171,788,171)+block(789,148,65,46,'Můstek')+math(819,87,'U_{dc}')+reading(818,117,'1','V');
    s+=signal(558,311,558,272)+math(588,305,'\\vartheta');
    s+=caption(144,361,'Vektor proudu')+line('M138 392v117 M70 458h144 M178 454v8')+caption(181,486,'10 A')+
      '<line data-vector="current" x1="138" y1="458" x2="138" y2="458" stroke="'+flow+'" stroke-width="2"/><circle data-vector-tip="current" r="4" fill="'+flow+'"/>'+
      math(225,458,'\\alpha')+math(112,395,'\\beta')+caption(559,361,'Okamžité fázové proudy');
    for(let k=0;k<3;k++)s+=math(437+k*122,407,'i_'+['a','b','c'][k])+reading(437+k*122,444,String(2+k),'A');
    return s;
  }
  function driveCharacteristic(p){
    const x=94,y=336,w=450,h=88;
    const px=f=>x+w*f/80, py=f=>y-h*ConverterModel.driveVoltageRatio(p.mode,f,p);
    return line('M'+x+' 235V'+y+'H568')+
      '<g class="drive-characteristic">'+line(Array.from({length:81},(_,f)=>(f?'L':'M')+px(f)+' '+py(f)).join(' '),command,3)+'</g>'+
      '<circle cx="'+px(p.freq)+'" cy="'+py(p.freq)+'" r="6" fill="'+flow+'"/>'+
      math(47,251,'U_1/U_N',85)+math(px(50),357,'50',52)+math(619,336,'f\\,/\\,\\mathrm{Hz}',108);
  }
  function draw(id,st,p){
    diodeRectifier=id==='diody'||id==='tyristory';
    acSwitchDiagram=id==='stridavy';
    inverterDiagram=id==='pwm'||id==='jednofazovy';
    pulseConverter=id==='pulzni';
    if(id==='aktivni'&&(p.mode==='voltage'||p.mode==='dq')){
      commandView=p.showSwitching;front='';junctions='';
      return p.view!=='control'?'<g transform="translate(10 24) scale(1.36)">'+rectifierPower(commandView?p.fastGates:null,p.fastSigns,p.fastFeasible)+'</g>':rectifierControl(p);
    }
    commandView=false;front='';junctions='';
    if(id==='kmitocet'&&p.view==='overview')return driveOverview(st,p)+'<g transform="translate(0 63)">'+driveCharacteristic(p)+'</g>';
    let body;
    if(['diody','tyristory','aktivni'].includes(id))body=rectifier(id,st,p);
    else if(id==='pwm'&&['half','bridge'].includes(p.mode))body=pwmInverter(st,p);
    else if(id==='pwm'||id==='jednofazovy')body=inverter(id==='pwm'&&p.mode!=='bridge',st,p.mode==='bridge'?{...p,mode:'pwm'}:p);
    else if(id==='pulzni')body=chopper(st,p);
    else if(id==='stridavy')body=acSwitch(st,p);
    else if(id==='kmitocet')return p.view==='scalar'?scalarControl(p):linkSchemes();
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
    if(p.conductionDrops&&['pwm','jednofazovy','pulzni','aktivni'].includes(id)){
      const ohms=String(ConverterModel.switchResistance).replace('.','{,}')+'\\,\\Omega';
      const vf=String(ConverterModel.diodeForwardDrop).replace('.','{,}')+'\\,\\mathrm V';
      const resistance='R_{\\mathrm{on}}='+ohms;
      const diode='U_F='+vf;
      const options={
        pwm:[255,285,resistance],
        jednofazovy:[255,285,resistance],
        pulzni:[134,246,resistance],
        kmitocet:[590,46,resistance],
        aktivni:[385,23,p.mode==='active'?resistance:diode]
      };
      const [x,y,label]=options[id];
      body+=math(x,y,label,132);
      if(id==='pulzni'||id==='kmitocet')body+=math(x,y+23,diode,132);
    }
    return body+'<g pointer-events="none">'+front+'</g><g class="junction-layer" pointer-events="none">'+junctions+'</g>';
  }
  // All converter oscilloscopes use the same baseline, index offset and minimum row pitch.
  const switchingRows={
    pitch:17,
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
  return {draw,deviceHit,bindDeviceHover,switchingRows,addSliderStops,bindWheelTimebase,bindTimeCursor,changeMode};
})();
