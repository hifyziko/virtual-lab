'use strict';
const DcEfficiency=(()=>{
 const voltage=80, fieldCurrent=.6, tachConstant=.02;
 // Measured armature current, torque scale in kp·cm and tachogenerator voltage.
 const measured=[
  [.415,1.65,30],[.985,5.75,29],[1.035,5.8,29],[1.080,6,28.5],
  [1.143,6.75,28.5],[1.243,7.1,28],[1.392,8.4,28],[1.602,9.75,27.9],
  [1.980,12.25,27.5],[2.274,13.75,26.5],[2.420,14.6,26.5],[2.790,16.5,26],[3,17.7,25.5]
 ];
 // Převod kp·cm na N·m pouze na vstupu. První odečet je chod naprázdno.
 const original=measured.map(([i,m,tach])=>[i,m*.0980665,tach]);
 // Proložení v souřadnici proudu ponechá oba krajní odečty přesně.
 // K přímce mezi nimi přidáme člen c·x·(1−x) metodou nejmenších čtverců.
 const first=original[0],last=original.at(-1),range=last[0]-first[0];
 function fit(column){
  const line=x=>first[column]+x*(last[column]-first[column]);
  let sum=0,weight=0;
  for(const row of original){
   const x=(row[0]-first[0])/range,b=x*(1-x);
   sum+=b*(row[column]-line(x));weight+=b*b;
  }
  const c=sum/weight;
  return x=>line(x)+c*x*(1-x);
 }
 const scaleAt=fit(1),tachAt=fit(2);
 function fitted(i){
  if(i<=first[0])return first.slice();
  if(i>=last[0])return last.slice();
  const x=(i-first[0])/range;
  return [i,scaleAt(x),tachAt(x)];
 }
 const readings=original.map(([i])=>fitted(i));
 const tachRange=value=>Math.abs(value)<=40?40:Math.abs(value)<=100?100:Math.abs(value)<=200?200:500;
 const tare=readings[0][1];
 function evaluate([i,scale,tach],zero=tare,ua=voltage,ib=fieldCurrent,direction=1){
  scale*=direction;tach*=direction;
  const n=tach/tachConstant,torque=scale-zero;
  const input=ua*i,output=torque*n*Math.PI/30;
  return {ua,ib,direction,i,scale,tach,n,torque,input,output,eta:input?output/input:0,zero};
 }
 function reference(load){
  return fitted(first[0]+range*load/100);
 }
 // Odpor je odhad. Naměřená výkonová bilance dává horní mez Rₐ ≤ (Pp−P)/I².
 // Při 500 W a 3000 min⁻¹ vychází z rovnováhy pro M = 1,592 N·m asi 172 V a 3,28 A.
 const ratedPower=500,ratedRpm=3000,estimatedRatedCurrent=3.3,currentLimit=5;
 const resistance=.75*Math.min(...original.map(row=>{
  const r=evaluate(row);return (r.input-r.output)/r.i**2;
 }));
 // Z každého referenčního bodu určíme E/ω, moment generátoru a zbylý brzdný moment.
 const L=.075,J=.0075,fieldTime=.18;
 function coefficients(load){
  const [i,scale,tach]=reference(load),speed=tach/tachConstant*Math.PI/30;
  const k=(voltage-resistance*i)/speed,shaft=scale-tare,loss=k*i-shaft;
  return {k,speed,loss,conductance:shaft/speed,referenceCurrent:i};
 }
 // Souměrná odporová zátěž PMSM, zanedbaná reaktance. Napětí i proud
 // jsou v poměrných jednotkách, protože napěťová konstanta není změřena.
 // Při doběhu už proud kotvy neurčuje ztráty z příslušného zatěžovacího bodu.
 // Podíl ztrát DC motoru odhadneme z rozdílu k I₀ a výchylky naprázdno.
 const unloaded=coefficients(0),motorShare=1-tare/unloaded.loss;
 const baseSpeed=first[2]/tachConstant*Math.PI/30;
 const minMeasuredSpeed=last[2]/tachConstant*Math.PI/30;
 const baseTorque=(last[1]-tare)*baseSpeed/minMeasuredSpeed;
 function generator(c,w){
  const emfPu=w/baseSpeed;
  const currentPu=emfPu*c.conductance*baseSpeed/baseTorque;
  const brake=-baseTorque*currentPu;
  return {emfPu,currentPu,brake,loadPower:-brake*w};
 }
 // V měřeném pásmu je korekce naprázdno společná všem bodům.
 // Pod tímto pásmem plynule klesá s okamžitou rychlostí až do nuly.
 function idleMoment(w){
  const r=Math.min(1,Math.abs(w)/minMeasuredSpeed);
  return Math.sign(w)*tare*r*(2-r);
 }
 function rotationalLoss(c,f,w){
  const ratio=w/c.speed;
  return c.loss*(ratio*(.24+.25*f*f+.20*Math.abs(ratio))+.31*Math.tanh(45*ratio));
 }
 function drag(c,f,w){
  return rotationalLoss(c,f,w)-generator(c,w).brake;
 }
 // Průsečík charakteristik motoru a generátoru, včetně režimu omezení proudu.
 function equilibrium(c,ua,f){
  if(ua===voltage&&f===1)return {w:c.speed,i:c.referenceCurrent};
  const k=c.k*f;
  const current=w=>Math.max(0,Math.min(currentLimit,(ua-k*w)/resistance));
  if(!k||!ua)return {w:0,i:current(0)};
  let low=0,high=ua/k;
  for(let n=0;n<45;n++){
   const w=(low+high)/2;
   if(k*current(w)>drag(c,f,w))low=w;else high=w;
  }
  return {w:low,i:current(low)};
 }
 function settings(load,ua,ib,direction){
  const c=coefficients(load),f=ib/fieldCurrent;
  const {w,i}=equilibrium(c,ua,f);
  return {c,ua,ib,direction,w:w*direction,i};
 }
 function at(load,zero,ua=voltage,ib=fieldCurrent,direction=1){
  const {c,w,i}=settings(load,ua,ib,direction);
  const output=generator(c,w);
  const scale=idleMoment(w)-output.brake;
  const terminal=i>=currentLimit?resistance*i+c.k*ib/fieldCurrent*Math.abs(w):ua;
  const sample=evaluate([i,direction*scale,Math.abs(w)*30/Math.PI*tachConstant],zero??idleMoment(w),terminal,ib,direction);
  return {...sample,...output};
 }
 // Napětí je v souřadnicích zdroje, rychlost a výchylka jsou orientované.
 // Kotva a výkyvná kostra mají vlastní setrvačnost. Při ztrátě buzení nevzniká dělení tokem.
 function drive(){
  let i=0,ib=0,w=0,angle=0,velocity=0,plan,settled=true,limited=false;
  // Odhad setrvačnosti výkyvné kostry a tlumení závěsu, odděleně od J hřídele.
  const gravity=1.8/Math.sin(1.055),frameInertia=.025,damping=.21;
  function advance(dt,on,load,ua,field,dir,zero){
   const key=[on,load,ua,field,dir].join('/');
   if(plan?.key!==key){
    plan={...settings(load,on?ua:0,on?field:0,dir),key};settled=false;
   }
   const {c}=plan;
   const scaleTarget=idleMoment(plan.w)-generator(c,plan.w).brake;
   const target=Math.asin(Math.max(-1.8,Math.min(1.8,scaleTarget))/gravity);
   const count=Math.max(1,Math.ceil(dt/.002)),h=dt/count;
   for(let j=0;j<count&&!settled;j++){
    ib+=(plan.ib-ib)*(1-Math.exp(-h/fieldTime));
    const f=ib/fieldCurrent,k=c.k*f*dir;
    // Předpoklad volnoběhu přes diodu po vypnutí. Energie indukčnosti
    // se vybije při nulovém napětí zdroje, zpětný proud kotvou neteče.
    const next=i+h*(plan.ua-resistance*i-k*w)/L;
    limited=on&&next>=currentLimit;
    i=Math.max(0,Math.min(on?currentLimit:i,next));
    const brake=generator(c,w).brake;
    const losses=rotationalLoss(on?c:unloaded,f,w);
    const accelerating=k*i+brake-losses;
    // Na kostru působí reakce momentu kotvy po odečtení jejích ztrát.
    // Při doběhu moment PMSM brzdí společný hřídel, jeho stator je na loži.
    const reaction=k*i-(on?losses-idleMoment(w):losses*motorShare);
    w+=h*accelerating/J;
    if(!plan.w&&Math.abs(w)<.3&&Math.abs(k*i)<.001)w=0;
    velocity+=h*(reaction-gravity*Math.sin(angle)-(damping+.05*f)*velocity)/frameInertia;
    angle+=h*velocity;
    if(Math.abs(angle)>1.055){angle=Math.sign(angle)*1.055;velocity*=-.12}
    if(Math.abs(w-plan.w)<.075&&Math.abs(i-plan.i)<.002&&Math.abs(ib-plan.ib)<.0005&&
       Math.abs(angle-target)<.0015&&Math.abs(velocity)<.03){
     settled=true;w=plan.w;i=plan.i;ib=plan.ib;angle=target;velocity=0;
     limited=on&&i>=currentLimit;
    }
   }
   const terminal=limited?Math.max(0,Math.min(ua,resistance*i+c.k*ib/fieldCurrent*dir*w)):plan.ua;
   const scale=gravity*Math.sin(angle);
   const point=evaluate([i,dir*(settled?scaleTarget:scale),dir*w*30/Math.PI*tachConstant],zero??idleMoment(w),terminal,ib,dir);
   return {...point,...generator(c,w),settled,limited,angle,off:!on,overRange:Math.abs(scaleTarget)>1.8};
  }
  return {advance};
 }
 return {voltage,fieldCurrent,tare,tachConstant,tachRange,original,readings,evaluate,at,drive,estimatedRatedCurrent,ratedPower,ratedRpm,currentLimit};
})();
if(typeof module!=='undefined')module.exports=DcEfficiency;
