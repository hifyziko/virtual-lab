'use strict';
// Štítek soustrojí a zvlášť volené parametry simulace. Hodnoty reaktancí
// ani časové konstanty nejsou identifikací konkrétního laboratorního kusu.
const GeneratorBench = (() => {
 const rated = {voltage:400,current:14.5,power:8000,speed:1000,frequency:50};
 const root3 = Math.sqrt(3), turn = Math.PI*2;
 const clamp = (x,min,max)=>Math.min(max,Math.max(min,x));
 const wrap = x=>Math.atan2(Math.sin(x),Math.cos(x));
 const mean = values=>values.reduce((s,x)=>s+x,0)/values.length;
 const freqBand={smooth:.1,limit:.25},voltageBand={smooth:5,limit:30};
 const phaseBand={smooth:5,limit:20}; // Stupně na synchroskopu výukové úlohy.
 const targets = [0,2000,4000,6000,8000];
 const loadTargets = [0,...targets.slice(1).map(p=>-p),...targets.slice(1)];
 const driveRange = {min:rated.frequency-2,max:rated.frequency+2};
 // Stroj bez tlumiče, Bartoš a Skala (5.24). X''q ≈ X'q ≈ Xq, X''d ≈ X'd.
 const xd=22, xq=11, transientD=3.6;
 const slope=125, shortSlope=slope/(root3*xd);
 // Protokol naprázdno, tab. 1. Ib a tři fázová napětí v pořadí měření.
 const branches=[
  [[.7,59,57,56],[1,74,73,73],[1.2,94,92,92],[1.6,115,117,118],[1.8,135,134,133],
   [2.1,154,150,151],[2.5,177,177,177],[2.9,195,195,196],[3.2,214,211,211],[3.8,233,232,234],[4.7,256,255,254]],
  [[4.7,256,255,254],[3.75,236,237,237],[3.2,217,217,218],[2.7,194,194,193],[2.3,177,174,174],
   [2,154,154,154],[1.85,139,139,138],[1.5,117,116,117],[1.25,99,98,98],[.95,73,74,73],[.75,59,59,59]]
 ].map(rows=>rows.map(([ib,...voltages])=>({ib,voltages,u:mean(voltages)*root3})));
 // Odhad převodu budiče. Poloha odbočky u prvního odečtu není doložena.
 const exciter=(tap,branch=0)=>.7+.079*tap+.05*branch*clamp(1-tap/10,0,1);
 // Hermitova interpolace s omezenými směrnicemi zachová monotónnost úseků.
 function smooth(points){
  const slopes=points.slice(1).map(([x,y],j)=>(y-points[j][1])/(x-points[j][0]));
  const m=points.map((_,j)=>{
   if(!j)return slopes[0];
   if(j===slopes.length)return slopes[j-1];
   const a=slopes[j-1],b=slopes[j];
   return a*b>0?2*a*b/(a+b):0;
  });
  return x=>{
   const j=points.findIndex(p=>p[0]>=x);
   if(j<=0)return points[j===0?0:points.length-1][1];
   const [x0,y0]=points[j-1],[x1,y1]=points[j],h=x1-x0,t=(x-x0)/h;
   return y0+(y1-y0)*t*t*(3-2*t)+h*t*(1-t)*((1-t)*m[j-1]-t*m[j]);
  };
 }
 // Vyhlazené obálky vycházejí z tab. 1. Původní odečty jsou v branches.
 const up=smooth([[0,6],[.7,99.30],[.75,102.19],[1,127.02],[1.6,202.07],[2.5,306.57],
  [3.2,367.19],[3.7336,400],[3.8,403.57],[4.7,441.67],[8.6,593.77]]);
 const gap=smooth([[.75,0],[1,5],[1.6,9],[2.5,11],[3.2,9.24],[3.8,8],[4.7,0]]);
 function magnet(i,mix=0){
  return up(i)+39*Math.max(0,i-8.6)+mix*gap(i);
 }
 // Paralelní hysterezní členy s různou šířkou uchovají i vnořené obraty.
 // Při návratu k předchozímu extrému se uzavře příslušná dílčí smyčka.
 const widths=[.10,.21,.42,.9,1.5];
 function hysteresis(s,delta){
  let total=0;
  for(let j=0;j<widths.length;j++){
   s.memory[j]=clamp(s.memory[j]-delta/widths[j],0,1);
   total+=s.memory[j];
  }
  s.branch=total/widths.length;
 }
 // Pro výpočet při jmenovitém napětí musí toto napětí ležet v rozsahu
 // vzestupné větve. Rozsah nijak neomezuje zápis ani začátek sestupu.
 function spansRated(rows){
  const up=rows.filter(r=>!r.down&&!r.excluded);
  return up.some(r=>r.u<=rated.voltage)&&up.some(r=>r.u>=rated.voltage);
 }
 // První obrat je vrchol. Teprve růst po zahájení sestupu je dílčí smyčka.
 // Směr vyhodnocujeme i mezi zápisy, mimo šum v okolí ustálené hodnoty.
 function trackSweep(s,rows){
  if(!s.running){s.sweep=null;return}
  const a=s.sweep??={down:false,edge:s.ib,minor:false,trace:[]};
  if(!a.down){
   a.edge=Math.max(a.edge,s.ib);
   if(a.edge-s.ib<.002)return;
   a.peak=a.edge;a.down=true;a.edge=s.ib;
   return;
  }
  if(s.ib<=a.edge+.002){
   a.edge=Math.min(a.edge,s.ib);a.minor=false;a.trace=[];return;
  }
  // Bez uloženého sestupu lze po uzavření smyčky pokračovat ve vzestupu.
  if(s.ib>=a.peak-.002&&!rows.some(r=>r.down)){
   a.edge=s.ib;a.down=false;a.minor=false;a.trace=[];return;
  }
  if(!a.minor)a.trace=[[a.edge,magnet(a.edge,1)*s.rpm/1000]];
  a.minor=true;
  const point=[s.ib,magnet(s.ib,s.branch)*s.rpm/1000];
  if(Math.abs(a.trace.at(-1)[0]-s.ib)>.004)a.trace.push(point);
  if(a.trace.length>500)a.trace=a.trace.filter((_,j)=>!(j%2));
 }
 function create(){
  return {hz:49.6,excitation:0,feed:60,angle:0,angularSpeed:0,rotorHeld:false,direction:1,
   grid:Math.random()<.5?1:-1,phase:Math.random()*turn-Math.PI,
   rpm:0,field:0,ib:0,branch:0,memory:widths.map(()=>0),sweep:null,down:false,slip:0,watts:0,connected:false,
   running:false,hold:false,target:0,loadSign:-1,settled:0,lost:false};
 }
 // Stálá charakteristika měniče s AM v okolí synchronismu, výkon na hřídeli.
 // Jmenovitý skluz 40 ot/min při 11 kW a 960 ot/min.
 function load(s){
  const shaft=11000*(20*s.hz-rated.speed)/40*rated.speed/960;
  const losses=305+3.4*s.ib*s.ib+.000004*shaft*shaft;
  // Spotřebičová konvence na svorkách SG. Dodávka do sítě je záporná.
  return losses-shaft;
 }
 // Frekvence pro ruční dorovnání výkonu při právě odečteném buzení.
 function driveFor(s){
  let lo=driveRange.min,hi=driveRange.max;
  for(let n=0;n<16;n++){
   const hz=(lo+hi)/2;
   if(load({hz,ib:s.ib})>s.target)lo=hz;else hi=hz;
  }
  return (lo+hi)/2;
 }
 // Dvojfázové napájení. Úhel ve stupních mechanických, tři pólové dvojice.
 // Zjednodušený tlumený pohyb mezi vratkou osou d a stabilní osou q.
 function rotorDrive(s){
  const turn=Math.sin(s.angle*Math.PI/30);
  return s.running&&Math.abs(turn)>1e-10?(s.feed/27.7)**2*turn:0;
 }
 function moveRotor(s,dt,gripped){
  if(!s.running||s.rotorHeld||gripped){s.angularSpeed=0;return}
  const voltage=s.feed/27.7;
  // Nepatrné vychýlení při uvolnění přesně v maximu proudu.
  if(s.angle%60===0&&s.angularSpeed===0)s.angularSpeed=(s.angle===120?-1:1)*.7*voltage;
  const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
  for(let j=0;j<n;j++){
   const drive=245*rotorDrive(s);
   s.angularSpeed+=(drive-5.2*s.angularSpeed)*h;
   s.angle=clamp(s.angle+h*s.angularSpeed,0,120);
  }
  const q=s.angle<60?30:90;
  if(Math.abs(s.angle-q)<.03&&Math.abs(s.angularSpeed)<.15){
   s.angle=q;s.angularSpeed=0;
  }
 }
 // Plynulá rampa měniče. Znaménko otáček se změní během prodlevy v klidu.
 function reverseDrive(s){
  if(s.connected||s.reversal)return;
  if(!s.running){if(!s.rpm)s.direction*=-1;return}
  s.reversal={elapsed:0,hz:s.hz,rpm:s.rpm,from:s.direction};
  s.settled=0;
 }
 function cancelReversal(s){
  if(!s.reversal)return;
  s.hz=s.reversal.hz;s.reversal=null;s.settled=0;
 }
 function rampDrive(s,dt){
  const r=s.reversal,ramp=2.2,pause=.3;
  r.elapsed+=dt;
  const up=r.elapsed>ramp+pause;
  const x=clamp(up?(r.elapsed-ramp-pause)/ramp:1-r.elapsed/ramp,0,1);
  const fraction=x*x*(3-2*x);
  s.hz=r.hz*fraction;
  s.rpm=(up?20*r.hz:r.rpm)*fraction;
  if(r.elapsed>=ramp+pause/2)s.direction=-r.from;
  if(up&&x===1)cancelReversal(s);
 }
 function step(s,dt,mode,gripped=false){
  if(mode==='dual')moveRotor(s,dt,gripped);
  const approach=(v,t,time)=>t+(v-t)*Math.exp(-dt/time);
  const old=s.rpm, previous=s.ib;
  if(!s.running)cancelReversal(s);
  if(s.reversal)rampDrive(s,dt);
  else s.rpm=s.connected?1000:approach(s.rpm,s.running?20*s.hz:0,.38);
  // Při nulovém povelu dokončíme doběh bez zbytkového otáčení.
  if(!s.connected&&!s.reversal&&(!s.running||s.hz===0)&&s.rpm<.01)s.rpm=0;
  s.phase=s.connected?0:wrap(s.phase+turn*((old+s.rpm)/40-50)*dt);
  s.slip=wrap(s.slip+turn*(50-(old+s.rpm)/40)*dt);
  s.field=approach(s.field,s.running?s.excitation:0,.16);
  s.ib=approach(s.ib,exciter(s.field,s.branch)*s.rpm/1000,.24);
  if(Math.abs(s.ib-previous)>.00001)s.down=s.ib<previous;
  if(mode==='no')hysteresis(s,s.ib-previous);
  else s.branch=clamp(s.branch+(previous-s.ib)/.35,0,1);
  if(s.connected){
   s.watts=approach(s.watts,load(s),.35);
   if(s.hold)s.hz=clamp(s.hz+(s.watts-s.target)*dt/5300,driveRange.min,driveRange.max);
  }
  const steady=!s.reversal&&(mode!=='dual'||Math.abs(s.angularSpeed)<.15)&&Math.abs(s.rpm-(s.connected?1000:s.hz*20))<.25 &&
   Math.abs(s.ib-exciter(s.excitation,s.branch)*s.rpm/1000)<.012 &&
   (!s.connected||Math.abs(load(s)-s.watts)<12);
  s.settled=steady?s.settled+dt:0;
 }
 function gridPoint(ib,p){
  // Modelové rozšíření pro živé řízení. Stabilní větev výkonové
  // charakteristiky se dvěma osami. Sycení je zahrnuto v napětí naprázdno.
  const e=magnet(ib)/root3, v=rated.voltage/root3;
  const a=3*v*e/xd, b=1.5*v*v*(1/xq-1/xd);
  const limit=Math.acos((-a+Math.sqrt(a*a+32*b*b))/(8*b));
  const power=t=>a*Math.sin(t)+b*Math.sin(2*t);
  if(Math.abs(p)>power(limit))return null;
  let lo=-limit, hi=limit;
  for(let k=0;k<30;k++){
   const mid=(lo+hi)/2;
   if(power(mid)<-p)lo=mid;else hi=mid;
  }
  const c=Math.cos(hi), t=Math.sin(hi);
  const q=3*v*((v*c-e)*c/xd+v*t*t/xq);
  return {q,i:Math.hypot(p,q)/(3*v)};
 }
 // Srovnání při stálém výkonu jen mezi krajními odečty stejné hladiny.
 function constantPowerCurve(rows){
  if(rows.length<2)return [];
  const p=rows[0].target;
  const currents=rows.map(r=>r.ib),lo=Math.min(...currents),hi=Math.max(...currents);
  if(!(hi>lo))return [];
  const curve=[];
  for(let k=0;k<=120;k++){
   const ib=lo+(hi-lo)*k/120,point=gridPoint(ib,p);
   if(point)curve.push({ib,p,i:point.i});
  }
  return curve;
 }
 // Regulační charakteristiky podle (5.33) pouze v proměřeném rozsahu.
 function powerFactorLoci(rows=[],sign=-1){
  const curves=targets.map(level=>rows.filter(r=>r.target===sign*level&&r.u>0)
   .sort((a,b)=>a.ib-b.ib));
  return [-.6,-.8,-.9,0,.9,.8,.6].map(signed=>{
   const side=Math.sign(signed),pf=Math.abs(signed)||1,points=[];
   const ratio=side*Math.sqrt(1/(pf*pf)-1);
   // Používáme skutečně odečtený výkon i při odchylce od cíle.
   const residual=r=>-r.q-ratio*Math.abs(r.p);
   for(const curve of curves){
    for(let j=1;j<curve.length;j++){
     const a=curve[j-1],b=curve[j],lo=residual(a),hi=residual(b);
     if(!(b.ib>a.ib&&lo<=0&&hi>=0&&hi>lo))continue;
     const t=-lo/(hi-lo),at=k=>a[k]+t*(b[k]-a[k]);
     const p=at('p'),u=at('u');
     points.push({ib:at('ib'),i:Math.abs(p)/(root3*u*pf),p,q:-ratio*Math.abs(p)});
     break;
    }
   }
   return {pf,side,points};
  }).filter(line=>line.points.length>=2);
 }
 function read(s,mode,mixed=false){
  const speed=s.rpm/1000;
  let u=magnet(s.ib,s.branch)*speed,i=0,p=0,q=0,rotor=s.ib,f=s.rpm/20;
  const dual=mode==='dual',slip=mode==='slip';
  if(mode==='short'){u=0;i=shortSlope*s.ib*clamp(speed*15,0,1)}
  if(slip){
   const x=xq+(xd-xq)*Math.cos(s.slip)**2;
   i=s.running?s.feed/(root3*(x+1)):0;
   u=i*x*root3;q=root3*u*i;rotor=0;f=s.running?50:0;
  }
  if(dual){
   const k=Math.cos(3*s.angle*Math.PI/180)**2;
   const x=xq+(transientD-xq)*k;
   u=s.running?s.feed:0;
   i=u/(2*Math.hypot(x,1.3));p=2*1.3*i*i;q=2*x*i*i;
   rotor=i*Math.sqrt(k)*.55;f=s.running?50:0;
  }
  if(s.connected){
   const point=gridPoint(s.ib,s.watts);
   if(!point)return null;
   u=400;i=point.i;p=s.watts;q=point.q;f=50;
  }
  const order=[0,1,2],balanced=x=>[x,x,x];
  const phase=order.map(k=>wrap(s.phase-k*s.direction*turn/3));
  const diff=(k,j)=>Math.hypot(u*Math.cos(phase[k])-400*Math.cos(j*s.grid*turn/3),
     u*Math.sin(phase[k])+400*Math.sin(j*s.grid*turn/3))/root3;
  const differences=order.map(k=>diff(k,k));
  const lamps=order.map(k=>diff(k,mixed?(3-k)%3:k));
  const apparent=Math.hypot(p,q);
  const df=Math.abs(f-rated.frequency),degrees=Math.abs(s.phase)*180/Math.PI;
  const du=Math.abs(u-rated.voltage);
  const impact=Math.max((du-voltageBand.smooth)/(voltageBand.limit-voltageBand.smooth),(df-freqBand.smooth)/(freqBand.limit-freqBand.smooth),
   (degrees-phaseBand.smooth)/(phaseBand.limit-phaseBand.smooth));
  return {u,i,p,q,f,rotor,ib:s.ib,rpm:s.rpm,down:s.down,angle:s.angle,
   hz:s.hz,excitation:s.excitation,target:s.target,apparent,pf:apparent?Math.abs(p)/apparent:0,
   currents:dual?[i,i,0]:balanced(i),voltages:dual?[u/2,u/2,null]:balanced(u/root3),
   lines:dual?[u,null,null]:balanced(u),differences,lamps,
   canConnect:s.running&&!s.reversal&&s.direction===s.grid,
   phaseWarning:degrees>phaseBand.smooth+1e-8,
   freqWarning:df>freqBand.smooth+1e-8,
   voltageWarning:du>voltageBand.smooth,
   severity:impact>1e-7 ? .35+.65*clamp(impact,0,1):0,
   checks:[s.direction===s.grid,df<=freqBand.limit+1e-8,du<=voltageBand.limit,degrees<=phaseBand.limit+1e-8]};
 }
 function interpolate(rows,x,y,target){
  const sorted=rows.slice().sort((a,b)=>a[x]-b[x]);
  const right=sorted.findIndex(r=>r[x]>=target);
  if(right<0)return null;
  const b=sorted[right],a=sorted[right-1];
  if(b[x]===target)return b[y];
  return a?a[y]+(b[y]-a[y])*(target-a[x])/(b[x]-a[x]):null;
 }
 function voltageFit(rows,reverse,example){
  if(example)return ib=>magnet(ib,+reverse);
  const points=rows.map(r=>[r.ib,r.u]).sort((a,b)=>a[0]-b[0]);
  return smooth(points.filter(([x],j)=>!j||x!==points[j-1][0]));
 }
 function reactances(log,gradient,example=false){
  const up=log.no.filter(r=>!r.down),gap=400/gradient;
  let ib=up.find(r=>r.u===rated.voltage)?.ib??null;
  if(ib===null&&up.length>=2){
   const voltage=voltageFit(up,false,example);
   let lo=up[0].ib,hi=up.at(-1).ib;
   if(voltage(lo)<=400&&voltage(hi)>=400){
    for(let n=0;n<32;n++){
     const mid=(lo+hi)/2;
     if(voltage(mid)<400)lo=mid;else hi=mid;
    }
    ib=hi;
   }
  }
  const ik=ib===null?null:interpolate(log.short,'ib','i',ib);
  const id=interpolate(log.short,'ib','i',gap);
  return {ib,gap,ik,id,saturated:ik?400/(root3*ik):null,unsaturated:id?400/(root3*id):null};
 }
 // Protokol uchovává každý odečet. Do charakteristik a kontroly počtu bodů
 // vstupují jen příslušné větve a různé hodnoty budicího proudu.
 function seriesFor(log){
  const valid=rows=>rows.filter(r=>!r.excluded);
  return {no:valid(log.no),short:log.short,dual:valid(log.dual),load:log.load,slip:log.slip};
 }
 function distinctExcitations(rows,step=.002){
  let count=0,last=-Infinity;
  for(const x of rows.map(r=>r.ib).sort((a,b)=>a-b)){
   if(x-last>=step){count++;last=x}
  }
  return count;
 }
 // Intenzita výukové odezvy, nikoli odhad skutečných vibrací nebo hluku.
 function overload(r){
  if(!r)return 0;
  const ratio=Math.max(r.u/rated.voltage,r.i/rated.current,Math.abs(r.p)/rated.power,r.rpm/rated.speed);
  const excess=Math.max(0,ratio-1);
  return Math.min(1,.45*(1-Math.exp(-120*excess))+4*excess);
 }
 return {rated,overload,seriesFor,distinctExcitations,constantPowerCurve,powerFactorLoci,interpolate,magnet,voltageFit,trackSweep,spansRated,branches,exciter,phaseBand,targets,loadTargets,driveRange,driveFor,create,reverseDrive,cancelReversal,step,rotorDrive,read,mean,clamp,reactances,gridPoint};
})();
