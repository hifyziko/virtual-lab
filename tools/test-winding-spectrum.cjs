'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||'versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html','utf8');
const i=h.indexOf('root.WMath=api'),a=h.indexOf('>',h.lastIndexOf('<script',i))+1,b=h.indexOf('</script>',i),e={};vm.runInNewContext(h.slice(a,b),e);const W=e.WMath;
function independent(levels,m){
 const N=10000*levels.length;let re=0,im=0;
 for(let k=0;k<N;k++){
  const theta=2*Math.PI*(k+.5)/N,v=levels[Math.floor(k*levels.length/N)];
  re+=v*Math.cos(m*theta);im+=v*Math.sin(m*theta);
 }
 return 2*Math.hypot(re,im)/N;
}
let n=0;
for(let q=1;q<=8;q++)for(let p=1;p<=4;p++)for(const layers of [1,2]){
 const steps=W.windingSteps(q,p,layers),Q=6*p*q;
 assert(steps.includes(3*q));
 for(const y of steps){
  const w=W.winding(q,p,y,layers),counts=Array(Q).fill(0),phase=[0,0,0];
  for(const c of w.coils){assert.equal((c.end-c.start+Q)%Q,y);counts[c.start]++;counts[c.end]++;phase[c.ph]++}
  assert(counts.every(k=>k===layers));assert(phase.every(k=>k===Q*layers/6));n++;
 }
}
assert(!W.windingSteps(1,2,1).includes(4));
assert(W.windingSteps(1,2,2).includes(4));
for(const [q,y,layers,hasLower] of [[1,2,1,true],[3,6,1,true],[1,3,1,false],[1,2,2,false]]){
 const d=W.mmf(W.winding(q,2,y,layers),0,1,[1,1,1],25);
 assert.equal(d.orders[0],.5);assert.equal(d.orders[1],1);
 const expected=100*independent(d.levels,1)/independent(d.levels,2);
 assert(Math.abs(d.fullSpectrum[0]-expected)<1e-6);
 assert(Math.abs(d.fullSpectrum[1]-100)<1e-10);
 assert.equal(d.fullSpectrum[0]>1,hasLower);
}
const zero=W.mmf(W.winding(1,2,3,1),0,1,[0,0,0],25);
assert.equal(zero.percent,false);assert(zero.fullSpectrum.every(v=>v===0));
console.log('PASS:',n,'permitted settings, full-circle spectrum, subharmonic and zero reference.');

