'use strict';
const assert = require('node:assert/strict');
const M = require('../versions/vyvoj/m_files/teorie/fazor-model.js');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-10, a+' != '+b);
let checks=0;
for(const a of [0,.1,3,5,10]) for(const b of [0,.1,3,5,10]) {
  for(const phase of [-180,-135,-90,-45,0,45,70,90,135,180]) {
    const [first,second,sum]=M.signals(a,b,phase);
    for(let i=0;i<257;i++) {
      const t=i/256;
      const direct=a*Math.sin(M.tau*t)+b*Math.sin(M.tau*t+M.radians(phase));
      const rebuilt=M.sample(sum,t);
      near(rebuilt,direct);
      near(rebuilt,M.size(sum)*Math.sin(M.tau*t+(M.arg(sum)??0)));
      const tip=M.rotate(first,M.tau*t);
      near(tip[1]+M.rotate(second,M.tau*t)[1],rebuilt);
      assert.ok(Math.abs(rebuilt)<=20+1e-10);
      checks++;
    }
  }
}
assert.deepEqual(M.signals(5,5,180)[2],[0,0]);
assert.equal(M.arg([0,0]),null);
assert.equal(M.operation([1,0],[0,0],'/'),null);
assert.deepEqual(M.operation([0,1],[0,1],'*'),[-1,0]);
for(const [v,a] of [[[1,1],45],[[-1,1],135],[[-1,-1],-135],[[1,-1],-45]]) {
  near(M.arg(v),M.radians(a));
  const recovered=M.operation(M.operation([2,3],v,'*'),v,'/');
  near(recovered[0],2); near(recovered[1],3);
}
near(M.rotate([1,0],Math.PI/2)[1],1);
console.log(checks+' časových vzorků a mezní případy: OK');
