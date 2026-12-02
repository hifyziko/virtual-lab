let pinned=false,differentialStage=3;
function magnetControls(replay){
 if(moduleId!=='diferencial')return;
 const halve=$('halve-increments');
 halve.hidden=card!==3;
 halve.onclick=()=>{stop();s.eps/=2;differentialStage=3;draw()};
 const lock=button(pinned?'Uvolnit pracovní bod':'Uzamknout pracovní bod',()=>{pinned=!pinned;setup()});
 lock.setAttribute('aria-pressed',String(pinned));
 for(const k of ['I','g'])document.querySelector('[data-key="'+k+'"]').disabled=pinned;
 if(card!==3)return;
 $('range-eps').step='any';
 differentialStage=3;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const play=button('Přehrát',()=>{
  if(frame){stop();return}
  if(reduced){differentialStage=3;draw();return}
  differentialStage=0;
  const began=performance.now();
  play.textContent='Pozastavit';play.setAttribute('aria-pressed','true');
  draw();
  function tick(now){
   const next=Math.min(3,Math.floor((now-began)/750));
   if(next!==differentialStage){differentialStage=next;draw()}
   if(next<3)frame=requestAnimationFrame(tick);else stop()
  }
  frame=requestAnimationFrame(tick)
 });
 play.id='play';
 if(replay&&!reduced)play.click()
}
function drawDifferentialEquation(d){
 const terms=[
  ['S_I\\,\\Delta I',d.current,palette[0]],
  ['S_g\\,\\Delta g',d.gap,palette[1]],
  ['\\Delta B_{\\mathrm{lin}}',d.linear,palette[2]]
 ];
 const total='\\mathrm{d}B={\\color{'+palette[0]+'}{\\frac{\\partial B}{\\partial I}\\,\\mathrm{d}I}}+{\\color{'+palette[1]+'}{\\frac{\\partial B}{\\partial g}\\,\\mathrm{d}g}}';
 const equation='<div class="total-differential">'+typesetPlot(total)+'</div>'+
  '<div class="differential-equation" aria-label="Lineární odhad pro konečné přírůstky">'+terms.map(([tex,result,color],index)=>
  '<div class="differential-term" '+(index>=differentialStage?'data-pending aria-hidden="true" ':'')+'style="--term-color:'+color+'">'+
  typesetPlot((index===1?'+\\,':index===2?'=\\,':'')+tex)+
  typesetPlot(texDecimal(result*1000,3)+'\\,\\mathrm{mT}')+'</div>'
 ).join('')+'</div>';
 if($('formula').innerHTML!==equation)$('formula').innerHTML=equation
}
function drawMagneticCircuit(B){
 const plot=$('plot');
 plot.setAttribute('viewBox','0 0 820 470');
 const left=225,right=570,yoke=103,pole=273,face=pole+12+9*s.g,returnY=face+26;
 const steel='#647f88', copper='#bd5d17',field=palette[0];
 svg('defs',{},'<pattern id="magnetic-steel" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#90a5ab" stroke-width="2"/></pattern>');
 svg('path',{d:`M173 ${pole}V109Q173 65 217 65H578Q622 65 622 109V${pole}H518V143H277V${pole}Z`,fill:'#dbe5e7',stroke:steel,'stroke-width':2});
 const armature={x:173,y:face,width:449,height:52,rx:4,stroke:steel,'stroke-width':2};
 svg('rect',{...armature,fill:'#cbdadc'});
 svg('rect',{...armature,fill:'url(#magnetic-steel)'});
 for(const x of [left,right])svg('rect',{x:x-52,y:pole,width:104,height:face-pole,fill:'#eaf4fa'});
 for(const x of [150,277]){
  svg('rect',{x,y:153,width:23,height:95,rx:5,fill:'#f5dfcc',stroke:copper,'stroke-width':2});
  for(let i=0;i<7;i++)svg('circle',{cx:x+11.5,cy:164+12*i,r:4.5,fill:'white',stroke:copper,'stroke-width':1.4});
  for(let i=0;i<7;i++){
   const y=164+12*i,cx=x+11.5;
   if(x===150)svg('circle',{cx,cy:y,r:1.55,fill:copper});
   else svg('path',{d:`M${cx-2} ${y-2}l4 4m0 -4l-4 4`,stroke:copper,'stroke-width':1.2})
  }
 }
 if(B>0){
  const opacity=.25+.7*B/(B+.35);
  for(const offset of [-28,-14,0,14,28]){
   const x1=left+offset,x2=right-offset,top=yoke+offset,bottom=returnY-offset*.65,r=14;
   svg('path',{d:`M${x1} ${top+r}Q${x1} ${top} ${x1+r} ${top}H${x2-r}Q${x2} ${top} ${x2} ${top+r}V${bottom-r}Q${x2} ${bottom} ${x2-r} ${bottom}H${x1+r}Q${x1} ${bottom} ${x1} ${bottom-r}Z`,fill:'none',stroke:field,opacity,'stroke-width':1.65});
  }
  const middle=(pole+face)/2;
  for(const [x,sign] of [[left,-1],[right,1]])for(const offset of [-14,14]){
   parts.push(ink.arrow([x+offset,middle-sign*5],[x+offset,middle+sign*5],field,opacity,6,1))
  }
  parts.push(ink.label(650,242,'\\mathbf{B}',field))
 }
 line(630,pole,653,pole,steel,{'stroke-width':1});
 line(630,face,653,face,steel,{'stroke-width':1});
 line(642,pole,642,face,steel,{'stroke-width':1});
 parts.push(ink.label(650,(pole+face)/2-12,'g_0/2',steel));
 label(73,186,'Vinutí',copper);line(119,181,149,181,copper,{'stroke-width':1});
 label(322,51,'Feromagnetické jádro',steel);
 label(376,face+78,'Kotva',steel)
}
function magneticMap(base,di,dg){
 // Equal increments of I and g are used for every cell of the parameter map.
 const {ox,oy,sx,sy}=transform;
 const cols=48,rows=30;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const I=(i+.5)*8/cols,g=.2+(j+.5)*4.8/rows;
 const B=M.magnetic(I,g*.001,s.mode).B;
 svg('rect',{x:ox+i*8*sx/cols,y:oy-(.2+(j+1)*4.8/rows)*sy,width:8*sx/cols+.2,height:4.8*sy/rows+.2,fill:'hsl(208 55% '+(97-60*Math.min(1,B/2))+'%)'})
 }
 const current=g=>s.I-base.Sg/base.SI*(g-s.g)*.001;
 const samples=Array.from({length:161},(_,i)=>.2+i*.03).map(g=>point(current(g),g)).filter(v=>v.re>=0&&v.re<=8);
 path(samples,palette[1]);const [ex,ey]=xy(point(s.I+di,s.g+dg*1000));svg('circle',{cx:ex,cy:ey,r:5,fill:palette[2]});
 const [cx,cy]=xy(point(s.I,s.g));graphHandle(cx,cy,palette[1],'working-point')
 value('Stupnice mapy','0 až 2 T');value('Vrstevnice B (T)',fmt(base.B))
}
function timeTrace(){
 // Follow the prescribed rates only up to the boundary of the model domain.
 const limit=(v,rate,min,max)=>rate>0?(max-v)/rate:rate<0?(min-v)/rate:Infinity;
 const end=Math.max(0,Math.min(1,limit(s.I,s.di,0,8),limit(s.g,s.dg,.2,5)));
 if(end<1e-10){drawMagneticCircuit(M.magnetic(s.I,s.g/1000,s.mode).B);value('Časový interval','Na mezi rozsahu');return}
 const sample=t=>M.induced(s.I+s.di*t,(s.g+s.dg*t)/1000,s.di,s.dg/1000,s.mode);
 const data=Array.from({length:81},(_,i)=>{const t=end*i/80;return {t,...sample(t)}});
 const peak=Math.max(.001,...data.flatMap(v=>[Math.abs(v.total),Math.abs(v.current),Math.abs(v.gap)]));
 parts=[];axes(0,end,-peak*1.1,peak*1.1,'t (s)','u (V)');
 ['current','gap','total'].forEach((key,i)=>path(data.map(v=>point(v.t,v[key])),palette[i]));
 const span=transform.right-transform.left;['Proud','Pohyb kotvy','Součet'].forEach((name,i)=>label(transform.left+span*(.19+i*.29),18,name,palette[i]))
}
