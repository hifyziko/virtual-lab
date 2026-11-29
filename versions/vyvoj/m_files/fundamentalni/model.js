'use strict';
const Physics = (() => {
  const h = 6.62607015e-34, c = 299792458, k = 1.380649e-23, e = 1.602176634e-19;
  const muB = 9.2740101e-24, silver = 107.8682 * 1.66053906892e-27;
  const radians = a => a * Math.PI / 180;
  function spectrum(x,T,frequency,classical=false) {
    const photon = frequency ? h*x : h*c/x;
    const prefactor = frequency ? 2*h*x**3/c**2 : 2*h*c**2/x**5;
    return prefactor / (classical ? photon/(k*T) : Math.expm1(photon/(k*T)));
  }
  function peak(T,freq) { return freq ? 2.821439372122079*k*T/h : h*c/(4.965114231744276*k*T); }
  function bands(ka,t,d) { return Math.hypot(d,2*t*Math.cos(ka/2)); }
  function bandOccupation(t,d,N,T,electrons){
    const thermal=k*T/e,states=[];
    for(let j=0;j<N;j++){
      const x=2*j/N-1,energy=bands(Math.PI*x,t,d);
      states.push({x,E:-energy},{x,E:energy});
    }
    const f=(E,mu)=>1/(1+Math.exp((E-mu)/thermal));
    let mu=0;
    if(electrons!==2){
      let lo=-bands(0,t,d)-40*thermal,hi=-lo;
      for(let i=0;i<60;i++){
        mu=(lo+hi)/2;
        const number=2*states.reduce((sum,s)=>sum+f(s.E,mu),0)/N;
        if(number<electrons)lo=mu;else hi=mu;
      }
    }
    return {mu,states:states.map(s=>({...s,occupation:f(s.E,mu)}))};
  }
  function hall(I,B,sign) {
    const n=1e22, width=.004, thickness=.0002, q=sign*e;
    const v=I/(width*thickness*n*q), field=v*B;
    return {v,field,voltage:-field*width,force:-q*v*B};
  }
  function hallTransient(I,B,sign,time) {
    const steady=hall(I,B,sign), mass=.25*9.1093837139e-31, epsilon=12*8.8541878188e-12;
    const damping=1/(2*.2e-12), omega2=1e22*e*e/(mass*epsilon);
    const omega=Math.sqrt(omega2-damping*damping), envelope=Math.exp(-damping*time);
    const fraction=1-envelope*(Math.cos(omega*time)+damping*Math.sin(omega*time)/omega);
    const slope=omega2/omega*envelope*Math.sin(omega*time);
    return {...steady,field:steady.field*fraction,voltage:steady.voltage*fraction,
      vy:-epsilon*steady.field*slope/(1e22*sign*e)};
  }
  function cycle(ratio,hot,eff) {
    const cold=300, cp=1005, exponent=2/7, a=ratio**exponent;
    const T=[cold,cold*(1+(a-1)/eff),hot,hot*(1-eff*(1-1/a))];
    const p=[1,ratio,ratio,1], entropy=(temp,pressure)=>cp*(Math.log(temp/cold)-exponent*Math.log(pressure));
    const s=T.map((temp,i)=>entropy(temp,p[i]));
    const input=cp*(T[2]-T[1]), compressor=cp*(T[1]-T[0]), turbine=cp*(T[2]-T[3]);
    return {T,p,s,input,compressor,turbine,net:turbine-compressor,eta:(turbine-compressor)/input,entropy};
  }
  function spin(theta,gradient,x,unpolarized=false) {
    // Analyzer eigenbasis in the x-z plane, real components for an incident |+z>.
    const a=radians(theta)/2, amplitudes=[Math.cos(a),-Math.sin(a)];
    const v=450,L=.08,inside=Math.min(x,L);
    const y=muB*gradient/(silver*v*v)*(inside*inside/2+inside*Math.max(0,x-L));
    return {prob:unpolarized?[.5,.5]:amplitudes.map(v=>v*v),y};
  }
  function line(lambda,T,velocity) {
    const center=lambda*(1+velocity/c), sd=lambda*Math.sqrt(k*T/1.6735575e-27)/c;
    return {center,sd,width:2*Math.sqrt(2*Math.log(2))*sd,profile:x=>Math.exp(-.5*((x-center)/sd)**2)};
  }
  function polarization(r,delta,angle,phase) {
    const d=radians(delta), a=radians(angle), co=Math.cos(a),si=Math.sin(a);
    const x=Math.cos(phase),y=r*Math.cos(phase+d);
    return {x,y,projection:x*co+y*si,ratio:((co+r*si*Math.cos(d))**2+(r*si*Math.sin(d))**2)/(1+r*r)};
  }
  return {h,c,k,e,spectrum,peak,bands,bandOccupation,hall,hallTransient,cycle,spin,line,polarization};
})();
if(typeof module!=='undefined') module.exports=Physics;
