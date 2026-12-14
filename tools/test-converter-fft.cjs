'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dir=path.resolve(__dirname,'../versions/vyvoj/m_files/menice');
const model=require(path.join(dir,'model.js'));
const {transform}=vm.runInNewContext(fs.readFileSync(path.join(dir,'spectrum.js'),'utf8')+';ConverterSpectrum');
const tau=2*Math.PI;
const near=(value,target,epsilon=1e-8)=>assert.ok(
  Math.abs(value-target)<epsilon,'Measured '+value+', expected '+target+' ± '+epsilon);

// Independent DFT using the same real sinusoid convention as the time overlay.
for(const n of [16,17,31,32,63,64,1000,1024,2399,2400]){
  const data=Array.from({length:n},(_,j)=>-2+3*Math.sin(tau*3*j/n)+4*Math.cos(tau*5*j/n)
    +(n%2?0:1.75*(-1)**j)+.25*Math.cos(.123*j));
  const {re,im,rms,last,total}=transform(data);
  assert.equal(last,Math.floor(n/2));
  near(total,Math.sqrt(data.reduce((s,x)=>s+x*x,0)/n));
  for(let k=0;k<=last;k++){
    const paired=k!==0&&k*2!==n;
    let a=0,b=0;
    for(let j=0;j<n;j++){
      a+=data[j]*Math.cos(tau*k*j/n);
      b-=data[j]*Math.sin(tau*k*j/n);
    }
    const gain=(paired?2:1)/n;
    near(re[k],gain*a);near(im[k],gain*b);
    near(rms[k],Math.hypot(a,b)*(paired?Math.SQRT2:1)/n);
  }
  for(const j of [0,1,7,n-1]){
    let sum=0;
    for(let k=0;k<=last;k++)sum+=re[k]*Math.cos(tau*k*j/n)-im[k]*Math.sin(tau*k*j/n);
    near(sum,data[j]);
  }
}

// Model, channel and pole values all come from the last cycle, excluding
// the duplicate end sample. A fixed synthetic PWM table would miss this test.
const probes=model.componentVoltages('jednofazovy');
const probe=key=>probes.find(p=>p.symbol===key);
const params={periods:2,recordFactor:4,refHz:50,depth:80,carrier:500,supply:'drive',
  load:'rl',inductance:80,resistance:5,startup:true};
const thd=fft=>100*Math.sqrt(fft.rms.slice(2).reduce((s,x)=>s+x*x,0))/fft.rms[1];
function measure(mode,options={}){
  const p={...params,mode,...options};
  const {samples,period}=model.simulate('jednofazovy',p);
  const n=Math.round((samples.length-1)/(p.refHz*period));
  const interval=samples.slice(-n-1,-1);
  const u=transform(interval.map(s=>s.values[3])),i=transform(interval.map(s=>s.values[4]));
  const a=transform(interval.map(s=>probe('u_{V4}').read(s,p)));
  const b=transform(interval.map(s=>probe('u_{V2}').read(s,p)));
  for(let k=0;k<=u.last;k++){
    near(a.re[k]-b.re[k],u.re[k]);
    near(a.im[k]-b.im[k],u.im[k]);
  }
  return {u,i,a,b};
}
const square=measure('six');
near(square.u.rms[1],325*2*Math.SQRT2/Math.PI,1e-4);
near(square.u.rms[2],0);
near(square.u.rms[3]/square.u.rms[1],1/3,1e-6);
const bipolar=measure('pwm'),unipolar=measure('unipolar');
near(bipolar.u.total,325);
near(bipolar.u.rms[1],unipolar.u.rms[1]);
near(bipolar.u.rms[10],189.268,.001);
near(unipolar.u.rms[10],0);
for(const m of [bipolar,unipolar]){
  near(m.a.rms[10],94.634,.001);
  near(m.b.rms[10],94.634,.001);
  near(m.u.rms[19],72.507,.002);
  near(m.u.rms[21],74.021,.002);
}
near(thd(bipolar.u),147.31,.01);
near(thd(unipolar.u),78.12,.01);
near(thd(bipolar.i),11.96,.01);
near(thd(unipolar.i),3.32,.01);
const resistive=measure('unipolar',{load:'r'});
near(thd(resistive.u),thd(resistive.i));
const shifted=measure('pwm',{carrier:1000});
// The old carrier bin still contains finite-resolution switching artifacts.
assert.ok(shifted.u.rms[20]>180&&shifted.u.rms[20]>100*shifted.u.rms[10]);
console.log('FFT verified against direct DFT, Parseval, reconstruction, bridge voltages, cancellation, sidebands, load and carrier changes.');
