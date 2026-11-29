'use strict';
// Velocities in units sqrt(kT/m). Time in units v_th^3 / A, where
// A = n q^4 ln Lambda / (8 pi eps0^2 m_red^2) for identical particles.
function collisionExperiment(count=2048, seed=73481) {
  function uniform() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return (seed+.5)/4294967296;
  }
  const velocities=[],order=[];
  for(let i=0;i<count;i+=2){
    const phi=2*Math.PI*uniform(), z=.9+.1*uniform(), xy=Math.sqrt(1-z*z);
    const p=[xy*Math.cos(phi),xy*Math.sin(phi),z].map(n=>Math.sqrt(3)*n);
    velocities.push(p,p.map(n=>-n));order.push(i,i+1);
  }
  function step(dt=.04){
    for(let i=count-1;i>0;i--){
      const j=Math.floor(uniform()*(i+1));[order[i],order[j]]=[order[j],order[i]];
    }
    for(let pair=0;pair<count;pair+=2){
      const a=velocities[order[pair]], b=velocities[order[pair+1]];
      const g=a.map((v,i)=>v-b[i]), u=Math.hypot(...g);
      if(u===0)continue;
      const [x,y,z]=g.map(v=>v/u), xy=Math.hypot(x,y);
      const ex=xy?-y/xy:1,ey=xy?x/xy:0;
      const gaussian=Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
      const theta=2*Math.atan(gaussian*Math.sqrt(dt/u**3)), phi=2*Math.PI*uniform();
      const sine=Math.sin(theta), l=sine*Math.cos(phi), m=sine*Math.sin(phi);
      const transverse=[l*ex-m*z*ey,l*ey+m*z*ex,m*(x*ey-y*ex)];
      for(let i=0;i<3;i++){
        const dv=.5*((Math.cos(theta)-1)*g[i]+u*transverse[i]);
        a[i]+=dv;b[i]-=dv;
      }
    }
  }
  return {velocities,step};
}
if(typeof module!=='undefined')module.exports=collisionExperiment;
