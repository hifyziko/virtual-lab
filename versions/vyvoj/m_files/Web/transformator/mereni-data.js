/* Three-phase tests. All numbers are SI, line voltages, line currents,
   total active power and terminal-to-terminal DC resistances (not per phase).
   Source references and assumptions are in the lesson and its project note. */
const transformerTests=(()=>{
 const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const root3=Math.sqrt(3);
 const mfCorrection=(235+75)/(235+24.4); // Cu assumed, CESI reports cold resistances.
 const sample=(u,i,p,amps=[i,i,i],volts=[u,u,u])=>({u,i,p,amps,volts});
 const cases=[
  {id:'mf',label:'MF 290932/1',source:'CESI MP-93/020879',group:'Dyn11',s:250000,hv:15000,lv:400,hz:50,
   r0:.003304,rLow:.003304*mfCorrection,rHigh:9.724*mfCorrection,temp:75,
   open:[sample(400,2.27,459.7),sample(440,3.94,579.5)],uk:642,pk:2521},
  {id:'abb',label:'ABB 201554',source:'ABB 2017-046',group:'YNd1',s:20e6,hv:66000,lv:6600,hz:60,
   r0:avg([.005991,.005992,.006010]),rLow:2*.01071/3,rHigh:2*.4420,temp:75,
   // RMS voltages and uncorrected 3-phase powers. Only the short-circuit test is at 75 °C.
   open:[[6042,1.323,.994,.939,10170],[6354,1.486,1.156,1.038,11510],
    [6661,1.739,1.417,1.246,13030],[7030,2.333,2.003,1.789,15270],[7481,4.215,3.859,3.589,19180]]
    .map(([u,a,b,c,p])=>sample(u,avg([a,b,c]),p,[a,b,c])),
   uk:5834.4,pk:81216},
  {id:'koncar',label:'KONČAR 464908',source:'KONČAR ET1412',group:'YNd11',s:55e6,hv:115000,lv:20000,hz:50,
   r0:.0162,rLow:.0162,rHigh:.774,temp:24,
   // Reported rounded means. Raw line-to-line voltages ordered AB, BC, CA.
   open:[sample(18019,.666,19963,[.537,.641,.819],[18009,18007,18042]),
    sample(20019,.820,25986,[.699,.745,1.015],[20004,20006,20047]),
    sample(21949,1.566,36586,[1.459,1.392,1.848],[21931,21927,21988])],
   uk:14234.8,pk:167711},
  // Všetula, VŠB-TUO, tables 1 and 2. Published line voltage, mean current
  // and total active power, plus the three individual phase currents.
  {id:'tnc',label:'TNC-10',source:'TNC-10 · 2016',group:'Yy0',s:10000,hv:380,lv:380/2.58,hz:50,
   openHV:true,share:90,
   open:[
    [94.10,.06,7.25,.08,.07,.04],[117.86,.07,10.85,.09,.08,.05],
    [158.68,.10,18.52,.11,.11,.07],[190.43,.11,25.68,.13,.13,.08],
    [234.10,.14,37.43,.16,.16,.10],[260.32,.17,45.65,.19,.19,.12],
    [296.31,.21,58.57,.24,.24,.15],[328.65,.29,72.84,.32,.33,.21],
    [366.55,.46,95.82,.51,.52,.34],[380,.57,108.46,.63,.64,.43],
    [400,.73,126.95,.81,.83,.55],[403.62,.75,129.35,.83,.85,.57],
    [434.29,1.08,166.69,1.19,1.22,.82],[472.17,1.61,230.45,1.79,1.82,1.24]
   ].map(([u,i,p,...amps])=>sample(u,i,p,amps)),
   short:[
    [4.56,2.56,16.22,2.37,3.27,2.03],[6.62,4.32,41.51,3.69,5.07,3.93],
    [8,5.35,64.98,4.88,6.18,5],[10.62,7.54,122.98,7.28,8.28,7.05],
    [13.11,9.60,195.30,9.04,10.62,9.15],[15.01,11.20,261,10.84,12.16,10.59],
    [17.08,13.02,348.52,12.9,13.91,12.25],[19.49,14.88,450.89,14.58,15.43,14.64],
    [19.85,15.19,469.41,14.9,15.77,14.92],[21.19,16.33,537.51,16.07,17.01,15.93],
    [23.09,17.96,645.32,17.48,18.78,17.61]
   ].map(([u,i,p,...amps])=>({...sample(u,i,p,amps),lossPerI2:p/i**2})),
   uk:19.85,pk:469.41}
 ];
 function setShare(t,percent){
  // The protocol reports no DC measurements. A non-negative residual
  // bounds the referred resistance. Split equal I²R shares between windings.
  t.share=percent;
  const bound=Math.min(...t.short.map(p=>p.lossPerI2));
  t.rHigh=t.r0=bound*percent/300;
  t.rLow=t.rHigh/t.k**2;
 }
 for(const t of cases){
  t.k=t.hv/t.lv;
  t.current=t.s/(root3*t.hv);
  if(t.short)setShare(t,t.share);
 }
 // Monotone cubic interpolation, harmonic tangent at interior samples.
 function interpolate(points,u,key){
  const n=points.length;
  const delta=i=>(points[i+1][key]-points[i][key])/(points[i+1].u-points[i].u);
  function slope(i){
   if(i===0||i===n-1)return delta(i===0?0:n-2);
   const a=delta(i-1),b=delta(i);
   return a*b>0?2*a*b/(a+b):0;
  }
  const i=points.findIndex(p=>p.u>u)-1;
  const a=points[i],b=points[i+1],h=b.u-a.u,x=(u-a.u)/h;
  return a[key]+(b[key]-a[key])*x*x*(3-2*x)+h*x*(1-x)*((1-x)*slope(i)-x*slope(i+1));
 }
 function excitation(t,u){
  const arr=t.open,a=arr[0],b=arr.at(-1),prev=arr.at(-2);
  if(u<a.u){
   const r=u/a.u,active=a.p/(root3*a.u);
   const nonactive=Math.sqrt(a.i*a.i-active*active);
   // Unsaturated shunt branch with a rising nonlinear magnetizing component.
   const slope=(arr[1].i-a.i)/(arr[1].u-a.u);
   const weight=Math.min(.85,Math.max(0,(a.u*slope-a.i)*a.i/(8*nonactive**2)));
   return sample(u,Math.hypot(active*r,nonactive*r*(1-weight+weight*r**8)),a.p*r*r);
  }
  if(u>b.u){
   const grow=key=>b[key]*(u/b.u)**(Math.log(b[key]/prev[key])/Math.log(b.u/prev.u));
   return sample(u,grow('i'),grow('p'));
  }
  return sample(u,interpolate(arr,u,'i'),interpolate(arr,u,'p'));
 }
 function shortCircuit(t,u){
  const r=u/t.uk;
  if(!t.short)return sample(u,r*t.current,t.pk*r*r);
  const a=t.short[0],last=t.short.at(-1);
  if(u>last.u){
   const scale=u/last.u;
   return sample(u,last.i*scale,last.p*scale**2,last.amps.map(i=>i*scale));
  }
  const i=u<a.u?a.i*u/a.u:interpolate(t.short,u,'i');
  const lossPerI2=u<a.u?a.lossPerI2:interpolate(t.short,u,'lossPerI2');
  return sample(u,i,lossPerI2*i*i);
 }
 // Reduced three-limb magnetic circuit under balanced sinusoidal excitation.
 // Relative outer-leg reluctance is illustrative when there are no phase data.
 function modelOpenCurrents(t,high,u,i,p){
  if(!(u>0&&i>0))return [0,0,0];
  const delta=high?t.group.startsWith('D'):t.group.includes('d');
  const step=t.group==='YNd11'?2:1;
  const phase=[0,-2*Math.PI/3,2*Math.PI/3].map(angle=>[Math.cos(angle),Math.sin(angle)]);
  const subtract=([x,y],[a,b])=>[x-a,y-b];
  const windingVoltage=delta?phase.map((v,j)=>subtract(v,phase[(j+step)%3])):phase;
  const fluxCurrent=windingVoltage.map(([real,imag],j)=>{
   const reluctance=j===1?1:1.3;
   return [reluctance*imag,-reluctance*real];
  });
  const center=fluxCurrent[0].map((_,k)=>avg(fluxCurrent.map(v=>v[k])));
  const reactive=delta?fluxCurrent.map((v,j)=>subtract(v,fluxCurrent[(j+3-step)%3]))
   :fluxCurrent.map(v=>subtract(v,center));
  const active=Math.min(i,p/(root3*u));
  const at=scale=>phase.map(([real,imag],j)=>Math.hypot(active*real+scale*reactive[j][0],active*imag+scale*reactive[j][1]));
  let lower=0,upper=2*i;
  for(let it=0;it<26;it++){
   const middle=(lower+upper)/2;
   if(avg(at(middle))<i)lower=middle;
   else upper=middle;
  }
  return at((lower+upper)/2);
 }
 function measure(t,test,u){
  const first=points[0],last=points.at(-1);
  const a=u<=first.u?first:u>=last.u?last:points.findLast(row=>row.u<=u);
  const b=u<=first.u||u>=last.u?a:points.find(row=>row.u>u);
  const f=a===b?0:(u-a.u)/(b.u-a.u);
  const groups=a.amps.map((v,j)=>v+(b.amps[j]-v)*f);
  const mean=avg(groups);
  return groups.map(v=>v*i/mean);
 }
 // Phase quantities referred to the supplied winding. t.k is the line-voltage ratio VN/NN.
 function primaryCopper(t,high,lineCurrent,pU=t.k){
  const cH=t.group.startsWith('D')?3:1,cL=t.group.includes('d')?3:1;
  const c=high?cH:cL,c2=high?cL:cH;
  const p=(high?pU:1/pU)*Math.sqrt(c/c2);
  const i=lineCurrent/Math.sqrt(c);
  const r1=(high?t.rHigh:t.rLow)*c/2,r2=(high?t.rLow:t.rHigh)*c2/2;
  const referred=p*p*r2;
  return {c,c2,p,i,r1,r2,referred,joule:3*i*i*(r1+referred)};
 }
 function measure(t,test,u){
  const rawPoint=t[test]?.find(a=>a.u===u);
  const origin=rawPoint?'Protokol':test==='short'&&u===t.uk?'Přepočet':'Model';
  const base={u1:u,origin};
  if(test==='ratio'){
   const high=Array(3).fill(u*t.k);
   return {...base,volts:[u,u,u],high,u2:avg(high),ratio:u?avg(high)/u:null};
  }
  const open=test==='open';
  const data=rawPoint||(open?excitation(t,u):shortCircuit(t,u));
  const {i:i1,p:p1,amps,volts}=data;
  const factor=i1?p1/(root3*u*i1):null;
  if(open){
   const joule=1.5*t.r0*i1**2;
   // External protocols do not establish which channel belongs to which core limb.
   // Preserve the measured mean and power, but model currents at the virtual terminals.
   const phaseCurrents=modelOpenCurrents(t,!!t.openHV,u,i1,p1);
   return {...base,i1,p1,u2:t.openHV?u/t.k:u*t.k,factor,ratio:u?t.k:null,joule,iron:p1-joule,amps:phaseCurrents,phaseOrigin:'Model jádra',volts};
  }
  const {joule}=primaryCopper(t,true,i1);
  return {...base,i1,p1,factor,ratio:i1?t.k:null,joule,extra:Math.max(0,p1-joule),amps,volts};
 }
 return {cases,measure,primaryCopper,setShare,modelOpenCurrents};
})();
