'use strict';
// Měření z 28. 11. 2016, tab. 2–7. Dvojice (I, U) jsou v pořadí snižování Rz.
const Dynamo=(()=>{
 const curves=[
 [[0,110],[2,107],[2.5,105.6],[2.7,104.9],[3.2,103.9],[4.1,100.8],[4.6,98.8],[5.4,95.9],[6.5,91.7],[8,83.8]],
 [[0,110],[2,105.8],[2.4,104.7],[2.6,104.1],[3.2,102.8],[4,100.2],[4.6,98.3],[5.4,96],[6.5,92.3],[8.1,85.4]],
 [[0,110],[2,103.8],[2.4,102.1],[2.6,101.4],[3.1,99.7],[3.9,96.3],[4.5,93.9],[5.1,90.9],[6.1,86.8],[7.5,79],[9.5,67.7]],
 [[0,110],[1.9,101.2],[2.3,98.9],[2.5,97.7],[3,94.8],[3.6,89.4],[4,85.8],[4.5,80.8],[5.1,73],[5.6,58.1],[5,35],[3.1,11.1]],
 [[0,110],[2,103.6],[2.4,101.7],[2.6,100.8],[3.1,98.4],[3.8,94.2],[4.3,91],[4.9,87.2],[5.6,81.2],[6.8,71.2],[7.7,54.7],[7.1,26.6]],
 [[0,110],[1.9,99],[2.2,96.3],[2.45,94.7],[2.8,91.1],[3.4,83.7],[3.7,78.3],[4,71],[4.1,58.8],[3.6,37.3],[2.5,17.9],[1.7,6.4]]
 ];
 const excitation=['Cizí','Derivační'],series=['Bez sériového vinutí','Kompaundní','Protikompaundní'];
 const names=curves.map((_,k)=>excitation[+(k>=3)]+' · '+['základní','kp','pkp'][k%3]);
 const conductance=([i,u])=>i/u;
 // Parametrický Hermiteův oblouk se zachováním extrémů v obou souřadnicích.
 function curve(points,t){
  const k=Math.min(points.length-2,Math.floor(t)),x=t-k;
  return [0,1].map(j=>{
   const y=a=>points[a][j];
   function slope(a){
    if(a===0)return y(1)-y(0);
    if(a===points.length-1)return y(a)-y(a-1);
    const l=y(a)-y(a-1),r=y(a+1)-y(a);
    return l*r>0?2*l*r/(l+r):0;
   }
   return y(k)+(y(k+1)-y(k))*x*x*(3-2*x)+x*(1-x)*((1-x)*slope(k)-x*slope(k+1));
  });
 }
 // Poloha jezdce je nelineární, aby šlo jemně projet i konec charakteristiky.
 const gMax=k=>conductance(curves[k].at(-1));
 const positions=curves.map((points,k)=>points.map(p=>100*Math.sqrt(conductance(p)/gMax(k))));
 const stops=k=>positions[k];
 // Ovladač zobrazuje setiny procenta. Na odpovídající dílku použij přesný odečet.
 const detent=(k,load)=>stops(k).findIndex(v=>Math.abs(v-load)<.005000001);
 function solve(k,load){
  const points=curves[k],g=gMax(k)*(load/100)**2;
  if(load<=0)return points[0];
  if(load>=100)return points.at(-1);
  let a=0,b=points.length-1;
  for(let i=0;i<52;i++){
   const m=(a+b)/2;
   if(conductance(curve(points,m))<g)a=m;else b=m;
  }
  return curve(points,(a+b)/2);
 }
 // Poloha budicího reostatu je poměrná, odpory vinutí ani reostatu
 // nejsou v protokolu. Při referenční poloze je součet odporů roven 1.
 const nominalRb=5;
 function record(k,i,u,n,u0,field,load,rb=nominalRb){
  const g=gMax(k)*(load/100)**2;
  return {k,i,u,n,u0,field:k<3?field:null,rb,load,r:g?1/g:Infinity,p:u*i,drop:u0-u};
 }
 const examples=()=>curves.flatMap((rows,k)=>rows.map(([i,u],j)=>({...record(k,i,u,1400,110,100,stops(k)[j]),demo:true})));
 // Průsečík magnetizační křivky a odporové přímky. Mimo referenční
 // měření je průběh odhad. Každý bod při dané vodivosti kalibruje
 // činitel a tak, aby U = a E(U/R) reprodukovalo původní napětí.
 function shuntVoltage(ref,n,rb){
  if(!n)return 0;
  if(n===1400&&rb===nominalRb)return ref;
  const residual=2,saturation=167,knee=110*(saturation-110)/(110-residual);
  const a=n/1400*ref/(residual+(saturation-residual)*ref/(ref+knee));
  const b=knee*(1+.03*(rb-nominalRb)),c=a*saturation-b;
  return (c+Math.sqrt(c*c+4*a*residual*b))/2;
 }
 // K odpojí větev zátěže, jezdec přitom zůstane na místě.
 function sample(k,setting,field,n,rb=nominalRb,closed=true){
  return {...operatingPoint(k,closed?setting:0,field,n,rb),setting,closed};
 }
 // Názorná intenzita oblouku podle výkonu před rozpojením.
 function openingArc(before,closed){
  if(closed||!before?.closed||!(before.u*before.i>0))return 0;
  return Math.min(1,Math.sqrt(before.u*before.i/700));
 }
 function operatingPoint(k,load,field,n,rb){
  const j=detent(k,load);
  if(j>=0)load=stops(k)[j];
  const [i,u]=j<0?solve(k,load):curves[k][j];
  if(k>=3){
   const voltage=shuntVoltage(u,n,rb);
   return record(k,i*(voltage/u),voltage,n,shuntVoltage(110,n,rb),null,load,rb);
  }
  // Relativní proud při stejném napětí zdroje, jmenovitý bod při 5 % jezdce.
  const scale=n/1400*field/100*(100+nominalRb)/(100+rb);
  return record(k,i*scale,u*scale,n,110*scale,field,load,rb);
 }
 // Ideální vodiče, ampérmetr, sepnutý K a sériové vinutí tvoří vodivé cesty.
 // Budicí reostat zahrnujeme pouze do vyhodnocení buzení.
 function circuit(k,wires,closed,direction){
  const paths=new Map();
  function connect(a,b,component){
   if(!paths.has(a))paths.set(a,[]);
   if(!paths.has(b))paths.set(b,[]);
   paths.get(a).push([b,component,1]);
   paths.get(b).push([a,component,-1]);
  }
  for(const [a,b] of wires)connect(a,b,'wire');
  connect('I+','I-','meter');
  connect('D1','D2','series');
  if(closed)connect('K1','K2','switch');
  connect('R1','R2','rheostat');
  function route(from,to,field=false){
   const queue=[[from,{}]],seen=new Set([from]);
   for(const [id,parts] of queue){
    if(id===to)return parts;
    for(const [next,part,sign] of paths.get(id)||[]){
     if(seen.has(next)||(!field&&part==='rheostat'))continue;
     seen.add(next);
     queue.push([next,part==='wire'?parts:{...parts,[part]:sign}]);
    }
   }
   return null;
  }
  function polarity(pos,neg,from='A1',to='A2',field=false){
   if(route(from,pos,field)&&route(neg,to,field))return 1;
   if(route(from,neg,field)&&route(pos,to,field))return -1;
   return 0;
  }
  const shunt=k>=3;
  const supply=shunt?['A1','A2']:['B+','B-'];
  const excitation=polarity('F1','F2',...supply,true);
  const usesRb=!!excitation&&!polarity('F1','F2',...supply);
  const load=polarity('Z+','Z-');
  const high=load>0?'Z+':'Z-',low=load>0?'Z-':'Z+';
  const branch=load?{...route('A1',high),...route(low,'A2')}:{};
  const sign=shunt?direction:direction*excitation;
  const series=(branch.series||0)*direction;
  const curveIndex=load?(shunt?3:0)+(series===0?0:series>0?1:2):k;
  return {curveIndex,excitation,usesRb,direction,seriesPath:branch.series||0,load:!!load,polarity:sign,
   meter:branch.meter||0,voltmeter:polarity('V+','V-'),
   short:!!route('A1','A2'),sourceShort:!shunt&&!!route('B+','B-')};
 }
 // Kladný směr toku určuje remanence. Elektromotorické napětí míří od − k +.
 // Pro náhled před sepnutím bereme stejnou síť s uzavřeným K.
 function indications(k,net,point,preview=net){
  const emf=net.polarity;
  const field=k>=3?net.excitation*emf:net.excitation;
  const series=preview.seriesPath*emf;
  return {emf,field,series,emfLive:!!point.u0,
   fieldLive:!!field&&(k>=3?!!point.u:!!point.field&&!net.sourceShort),
   seriesLive:!!series&&!!point.i};
 }
 function connectedPoint(net,setting,field,speed,rb,closed){
  const k=net.curveIndex,shunt=k>=3;
  const point=sample(k,setting,field,speed,net.usesRb?rb:0,net.load);
  point.rb=rb;
  // Při opačné zpětné vazbě zůstane pouze malé remanentní napětí.
  if(shunt&&net.excitation*net.direction!==1){
   const residual=2*speed/1400;
   point.u0=residual;
   point.i=residual/(point.r+2);
   point.u=residual-2*point.i;
  }
  if(net.short||net.sourceShort){
   point.u0=point.u=point.i=0;
  }
  point.u*=net.polarity;point.u0*=net.polarity;point.i*=net.polarity;
  point.n*=net.direction;
  point.p=point.i*point.u;point.drop=point.u0-point.u;
  point.closed=closed;
  point.ammeter=point.i*net.meter;
  point.voltmeter=point.u*net.voltmeter;
  const effort=Math.min(1,point.p/650);
  const excess=Math.max(0,Math.min(1,(effort-.78)/.22));
  point.effort=effort;
  point.stress=excess*excess*(3-2*excess);
  return point;
 }
 // Odhad poklesu otáček z výkonu při referenční rychlosti.
 function drive(){
  let speed=0,ramp=0,drop=0;
  return (dt,running,seconds=4,referencePower=0,fixed=false)=>{
   const target=running&&!fixed ? .08*referencePower : 0;
   if(running){
    const t0=ramp;ramp=Math.min(1,ramp+dt/seconds);
    const integral=seconds*(ramp**3-t0**3)/3+Math.max(0,dt-seconds*(1-t0));
    speed=ramp===1?1:Math.min(1,speed+3*integral/seconds);
    drop+=(target-drop)*(1-Math.exp(-dt/.29));
    if(Math.abs(target-drop)<.05)drop=target;
   }else{
    ramp=0;speed=Math.max(0,speed-dt*.32);
    if(!speed)drop=0;
   }
   return {n:speed*(1400-drop),ramp,settled:running?ramp===1&&drop===target:speed===0};
  };
 }
 // Změna otáček nebo buzení během odečtu nezačíná novou řadu.
 function seriesKey(row){
  return row.k+'|'+(row.demo?'demo':row.run);
 }
 function linearFit(rows){
  if(rows.length<2)return null;
  const meanI=rows.reduce((s,r)=>s+Math.abs(r.i),0)/rows.length;
  const meanU=rows.reduce((s,r)=>s+r.u,0)/rows.length;
  let xx=0,xy=0,min=Infinity,max=-Infinity;
  for(const row of rows){
   const i=Math.abs(row.i),dx=i-meanI;
   xx+=dx*dx;xy+=dx*(row.u-meanU);
   min=Math.min(min,i);max=Math.max(max,i);
  }
  if(max-min<1e-9)return null;
  const slope=xy/xx;
  return {slope,intercept:meanU-slope*meanI,min,max};
 }
 return {indications,seriesKey,linearFit,curves,names,series,excitation,stops,curve,examples,sample,openingArc,drive,circuit,connectedPoint};
})();
if(typeof module!=='undefined')module.exports=Dynamo;
