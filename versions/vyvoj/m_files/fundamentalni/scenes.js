'use strict';
const scenes={
 black({T,axis,rj}){
  const freq=!!axis,scale=freq?1e12:1e-6,unit=freq?'\\nu\\;(\\mathrm{THz})':'\\lambda\\;(\\mu\\mathrm m)';
  const top=P.peak(T,freq)/scale, end=freq?850:5, power=P.spectrum(top*scale,T,freq)*scale/1e6;
  const a=axes(0,end,0,1.2*power,unit,'B\\;(\\mathrm{MW\\,m^{-2}\\,sr^{-1}\\,'+(freq?'THz':'\\mu m')+'^{-1}})');
  const fn=(x,classical)=>P.spectrum(x*scale,T,freq,classical)*scale/1e6;
  const visible=freq?[P.c/780e-9/scale,P.c/380e-9/scale]:[.38,.78];
  let body=rect(a.X(visible[0]),58,a.X(visible[1])-a.X(visible[0]),190,'#f5efd9')+a.curve(x=>fn(x,false),teal,end/2000)+dot(a.X(top),a.Y(power),5,teal);
  if(rj)body+=a.curve(x=>fn(x,true),red,end/2000);
  const b=axes(0,6500,0,105,'T\\;(\\mathrm K)','M\\;(\\mathrm{MW/m^2})'),M=t=>5.670374419e-14*t**4;
  return [a.draw(body)+label(690,27,rj?'Viditelné pásmo · okrově     Klasická mez · cihlově':'Viditelné pásmo · okrově'),b.draw(b.curve(M,blue)+dot(b.X(T),b.Y(M(T)),6,blue)),[['Maximum spektra',quantity(top,freq?'THz':'\\mu m')],['Vyzařování povrchu',quantity(M(T),'MW/m^2')]]];
 },
 bands({t,d,N,T,filling}){
  const a=axes(0,2,-4.6,4.6,'t\\;(\\mathrm{eV})','E\\;(\\mathrm{eV})');
  const b=axes(-1,1,-4.6,4.6,'ka/\\pi','E\\;(\\mathrm{eV})');
  const E=x=>P.bands(x*Math.PI,t,d);
  let discrete='';
  for(let j=0;j<=N/2;j++){
   const x=2*j/N-1;
   for(const sign of [-1,1]){
    const color=sign<0?blue:red;
    discrete+=poly(sample(0,2,65,hop=>[a.X(hop),a.Y(sign*P.bands(x*Math.PI,hop,d))]),color,1.1);
    discrete+=dot(a.X(t),a.Y(sign*E(x)),3.5,color);
   }
  }
  discrete+=line(a.X(t),58,a.X(t),248,gray,1,'3 5');
  const gap=rect(92,b.Y(d),810,b.Y(-d)-b.Y(d),'#f7eddb');
  const {mu,states}=P.bandOccupation(t,d,N,T,filling?1:2);
  let levels=gap+b.curve(E,red)+b.curve(x=>-E(x),blue)+line(92,b.Y(mu),902,b.Y(mu),teal,2,'6 4');
  for(const s of states)levels+=dot(b.X(s.x),b.Y(s.E),4.4,gray)+dot(b.X(s.x),b.Y(s.E),3.2,'white')+dot(b.X(s.x),b.Y(s.E),3.2*Math.sqrt(s.occupation),teal);
  return [a.draw(discrete),b.draw(levels)+label(730,27,'Přerušovaně · chemický potenciál'),[['Zakázaný pás',quantity(2*d,'eV')],['Šířka jednoho pásu',quantity(E(0)-d,'eV')],['Chemický potenciál',quantity(mu,'eV')],['Počet stavů včetně spinu',fmt(4*N)]]];
 },
 hall({I,B,sign,mode}){
  const charge=sign?1:-1,at=b=>P.hall(I*.001,b,charge),trans=t=>P.hallTransient(I*.001,B,charge,t*1e-12);
  const v=mode?trans(hallTime):at(B);
  const upper=v.voltage>0?'+':v.voltage<0?'−':'';
  const lower=v.voltage<0?'+':v.voltage>0?'−':'';
  let plate=rect(140,75,680,152,'#e6eff1',10);
  for(let i=0;i<12;i++){
   plate+=label(175+55*i,100,upper)+label(175+55*i,215,lower);
  }
  plate+=rect(440,64,80,10,gray,3)+rect(440,228,80,10,gray,3)+label(480,54,'Horní kontakt')+label(480,267,'Dolní kontakt');
  for(let i=0;i<15;i++){
    const phase=((i/15+hallOffset/.018)%1+1)%1;
    plate+=dot(148+phase*664,122,4,charge<0?blue:red);
  }
  if(v.v)plate+=arrow(480,150,480+Math.sign(v.v)*110,150,teal);
  if(v.field)plate+=arrow(720,150,720,150-Math.sign(v.field)*32,amber);
  plate+=texAt(752,152,'\\mathbf E_y',42);
  plate+=texAt(480,175,'\\mathbf v_{\\text{d}}');
  if(I)plate+=arrow(155,44,155+Math.sign(I)*70,44,red);
  plate+=texAt(155,21,'I');
  plate+=texAt(840,145,B>0?'\\odot':B<0?'\\otimes':'0')+texAt(838,182,'B_z');
  const range=mode?Math.max(.1,1.15*Math.abs(at(B).voltage)*1000):16;
  const a=axes(mode?0:-1,mode?5:1,-range,range,mode?'t\\;(\\mathrm{ps})':'B_z\\;(\\mathrm T)','U_{\\mathrm H}\\;(\\mathrm{mV})');
  $('secondTitle').textContent=mode?'Náběh Hallova napětí po zapnutí pole':'Převodní charakteristika · horní kontakt vůči dolnímu';
  const curve=mode?a.curve(x=>1000*trans(x).voltage,blue,0,hallTime):a.curve(x=>1000*at(x).voltage,blue);
  const rows=[['Horní vůči dolnímu kontaktu',quantity(v.voltage*1000,'mV')],['Drift nosičů',quantity(v.v,'m/s')],['Příčné elektrické pole',quantity(v.field,'V/m')]];
  if(mode)rows.push(['Čas od zapnutí pole',quantity(hallTime,'ps')]);
  return [plate,a.draw(curve+dot(a.X(mode?hallTime:B),a.Y(v.voltage*1000),6,red)),rows];
 },
 cycle({r,hot,eff,own,diagram}){
  const v=P.cycle(r,hot,eff/100),names=['Kompresor','Ohřívač','Turbína','Chladič'];
  let scheme='';
  const point=[[180,210],[180,74],[765,74],[765,210]];
  for(let i=0;i<4;i++){
    const [x,y]=point[i],[X,Y]=point[(i+1)%4],dx=Math.sign(X-x),dy=Math.sign(Y-y);
    scheme+=arrow(x+dx*50,y+dy*20,X-dx*52,Y-dy*22,i===1?red:i===3?blue:teal);
    scheme+=label((x+X)/2+(dy?70:0),(y+Y)/2-12,names[i]);
  }
  // Standard schematic symbols, separate from the quantitative state diagram.
  scheme+='<path d="M155 172 L205 172 L194 134 L166 134 Z" fill="#bfcece" stroke="#56717b"/><path d="M753 122 L777 122 L791 162 L739 162 Z" fill="#bfcece" stroke="#56717b"/>';
  for(const y of [74,210])scheme+=rect(415,y-10,116,20,'white',3)+poly(sample(415,531,12,(x)=>[x,y+(Math.round((x-415)*12/116)%2?7:-7)]),y===74?red:blue,3);
  point.forEach(([x,y],i)=>{scheme+=rect(x-49,y-19,98,38,i===cycleState?'#eed5a9':'#e6eff1',8)+texAt(x,y,'T_'+(i+1))+texAt(x,y+(y<100?-34:34),quantity(v.T[i],'K'));});
  const b=diagram?axes(0,4.6,0,1.3,'v\\;(\\mathrm{m^3/kg})','p\\;(\\mathrm{MPa})'):axes(-.05,1.8,200,1650,'s-s_1\\;(\\mathrm{kJ\\,kg^{-1}K^{-1}})','T\\;(\\mathrm K)');
  $('secondTitle').textContent=diagram?'Tlak a měrný objem pracovní látky':'Teplotně-entropický diagram · stavy uzavřeného okruhu';
  const pos=(t,p)=>diagram?[b.X(1005*(2/7)*t/(p*1e5)),b.Y(p*.1)]:[b.X(v.entropy(t,p)/1000),b.Y(t)];
  let curves='';
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   const [x,y]=pos(v.T[i],v.p[i]),[X,Y]=pos(v.T[j],v.p[j]);
   if(i%2)curves+=poly(sample(v.T[i],v.T[j],100,t=>pos(t,v.p[i])),i===1?red:blue);
   else if(eff===100)curves+=poly(sample(v.p[i],v.p[j],100,p=>pos(v.T[i]*(p/v.p[i])**(2/7),p)),teal);
   else curves+=line(x,y,X,Y,teal,3,'6 4');
   curves+=dot(x,y,i===cycleState?8:4,i===cycleState?amber:gray)+texAt(x+14,y-11,String(i+1),28);
  }
  return [scheme,b.draw(curves),[['Tepelná účinnost',quantity(100*v.eta,'\\%')],['Práce turbíny',quantity(v.turbine/1000,'kJ/kg')],['Práce kompresoru',quantity(v.compressor/1000,'kJ/kg')],['Čistý výkon elektrárny',quantity(1000*v.eta-own,'MW')]]];
 },
 spin({theta,g,beam}){
  const a=axes(0,.4,-.4,.4,'x\\;(\\mathrm m)','y\\;(\\mathrm{mm})');
  const b=axes(0,180,0,1,'\\theta\\;(^\\circ)','P');
  const s=P.spin(theta,g,.4,beam);let rays=rect(a.X(0),58,a.X(.08)-a.X(0),190,'#e7eef4'),curves='';
  const left=a.X(0),right=a.X(.08),middle=(left+right)/2;
  rays+='<path fill="#a8becb" d="M '+left+' 92 H '+right+' V 111 L '+middle+' 129 L '+left+' 111 Z"/>';
  rays+=rect(left,184,right-left,22,'#a8becb',3)+line(a.X(.4)-2,64,a.X(.4)-2,245,gray,3);
  for(let i=0;i<2;i++){
   const sign=i?-1:1,color=i?red:blue;
   if(s.prob[i]>1e-12)rays+=poly(sample(0,.4,100,x=>[a.X(x),a.Y(sign*1000*P.spin(theta,g,x).y)]),color,1+5*s.prob[i]);
   curves+=b.curve(x=>P.spin(x,g,0,beam).prob[i],color)+dot(b.X(theta),b.Y(s.prob[i]),5,color);
   if(s.prob[i]>1e-12)rays+=dot(a.X(.4)-3,a.Y(sign*1000*s.y),3+3*s.prob[i],color);
  }
  return [a.draw(rays)+label(180,80,'Magnet'),b.draw(curves)+label(735,28,'Kladný moment · modře     Záporný · cihlově'),[['Kladný průmět momentu',quantity(100*s.prob[0],'\\%')],['Záporný průmět momentu',quantity(100*s.prob[1],'\\%')],['Vzdálenost možných dopadů',quantity(2000*s.y,'mm')]]];
 },
 lines({line:which,T,v}){
  const rest=which?486.12786:656.27110,s=P.line(rest,T,v*1000),th=Math.sqrt(P.k*T/1.6735575e-27)/1000;
  const a=axes(-110,110,0,1.05,'v_\\parallel\\;(\\mathrm{km/s})','f/f_{\\max}');
  const b=axes(-.23,.23,0,1.05,'\\lambda-\\lambda_0\\;(\\mathrm{nm})','I/I_{\\max}');
  const half=s.width/2,shift=s.center-rest;
  return [a.draw(a.curve(x=>Math.exp(-.5*((x-v)/th)**2),teal)),b.draw(line(b.X(0),58,b.X(0),248,gray,1,'4 4')+b.curve(x=>s.profile(x+rest),red)+line(b.X(shift-half),b.Y(.5),b.X(shift+half),b.Y(.5),blue,4)),[['Referenční vlnová délka',quantity(rest,'nm')],['Posun středu',quantity(1000*shift,'pm')],['Šířka v polovině maxima',quantity(1000*s.width,'pm')],['Tepelná energie atomů',quantity(P.k*T/P.e,'eV')]]];
 },
 polar({r,delta,angle,phase}){
  const f=t=>P.polarization(r,delta,angle,t),s=f(phase*Math.PI/180),a=angle*Math.PI/180;
  const cx=420,cy=145,k=114,X=x=>cx+k*x,Y=y=>cy-k*y;
  let fig=line(cx-160,cy,cx+160,cy)+line(cx,cy-132,cx,cy+132)+texAt(cx+178,cy,'x')+texAt(cx+19,cy-130,'y');
  fig+=line(X(-1.2*Math.cos(a)),Y(-1.2*Math.sin(a)),X(1.2*Math.cos(a)),Y(1.2*Math.sin(a)),teal,2,'7 4');
  fig+=poly(sample(0,2*Math.PI,180,t=>[X(f(t).x),Y(f(t).y)]),amber,2)+arrow(cx,cy,X(s.x),Y(s.y),amber);
  fig+=dot(X(s.projection*Math.cos(a)),Y(s.projection*Math.sin(a)),6,teal)+label(765,105,'Elektrické pole · jantarově')+label(765,136,'Projekce na osu · zeleně');
  const b=axes(0,180,0,1,'a\\;(^\\circ)','I/I_0');
  return [fig,b.draw(b.curve(x=>P.polarization(r,delta,x,0).ratio,teal)+dot(b.X(angle),b.Y(s.ratio),6,red)),[['Propustnost analyzátoru',quantity(100*s.ratio,'\\%')],['Okamžitá projekce',fmt(s.projection)+'\\,E_0']]];
 },
 gas({energy}){
  const vt=Math.sqrt(energy*P.e/3.34358378e-27)/1000,bin=.15,bins=Array(36).fill(0),speeds=gasSim.velocities;
  const X=w=>276+30*w,Y=w=>147-30*w,moments=[0,0,0];
  let cloud=line(X(-4.5),Y(0),X(4.5),Y(0))+line(X(0),Y(-4),X(0),Y(4));
  cloud+=texAt(440,Y(0),'v_z/v_T',70)+texAt(284,12,'v_x/v_T');
  for(const w of [-4,-2,2,4])cloud+=texAt(X(w),Y(0)+14,fmt(w),30)+texAt(X(0)-14,Y(w),fmt(w),30);
  for(const [i,v] of speeds.entries()){
    const j=Math.floor(Math.hypot(...v)/bin);if(j<bins.length)bins[j]++;
    for(let j=0;j<3;j++)moments[j]+=v[j]**2;
    if(i<650)cloud+=dot(X(v[2]),Y(v[0]),2.3,teal);
  }
  cloud+=label(703,57,'Podíl kinetické energie podle směru');
  moments.forEach((m,j)=>{
   const y=93+50*j,fraction=m/(3*speeds.length);
   cloud+=texAt(542,y+5,['x','y','z'][j],40)+rect(574,y,250,11,'#e5ecee',4)+rect(574,y,250*fraction,11,teal,4)+texAt(864,y+5,quantity(100*fraction,'\\%'),90);
  });
  cloud+=line(574+250/3,84,574+250/3,220,red,2,'4 4')+label(698,253,'Přerušovaně · rovnovážný podíl');
  const density=bins.map(n=>n/(speeds.length*bin*vt)),ymax=Math.max(.68/vt,...density)*1.08;
  const b=axes(0,5.4*vt,0,ymax,'v\\;(\\mathrm{km/s})','f(v)\\;(\\mathrm{s/km})');
  const bars=density.map((d,i)=>rect(b.X(i*bin*vt),b.Y(d),b.X(bin*vt)-b.X(0)-1,b.Y(0)-b.Y(d),'#87b9b8')).join('');
  return [cloud,b.draw(bars+b.curve(v=>Math.sqrt(2/Math.PI)*(v/vt)**2*Math.exp(-.5*(v/vt)**2)/vt,red)),[['Rovnovážná teplota',quantity(energy*P.e/P.k,'K')],['Čas od přípravy svazků',fmt(gasSteps*.04)+'\\,\\tau'],['Tepelná rychlost',quantity(vt,'km/s')],['Počet modelových iontů',fmt(speeds.length,5)]]];
 }
};
init();
