'use strict';
const assert=require('node:assert/strict');
const {sample,local}=require('../versions/vyvoj/m_files/vector-field/model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
for(const g of [-1,0,1.5])for(const x of [-1.4,0,1.5])for(const r of [.25,1.5,2.1]){
 for(let mode=0;mode<5;mode++){
  const p={mode,g,r,x,y:.67,angle:0};
  const [div,curl]=local(mode,x,g);
  near(sample({...p,tab:3}).sum,Math.PI*r*r*div);
  near(sample({...p,tab:2}).sum,Math.PI*r*r*curl);
 }
 for(const angle of [0,.5,Math.PI/2,Math.PI])near(sample({tab:1,g,r,x,y:0,angle,mode:0}).sum,2*r*g*Math.cos(angle));
}
console.log('PASS: Gauss, Stokes and normal projections');

// Independent geometry check for a displaced circular contour and a unit source.
function overlap(d,r){
 if(d>=1+r)return 0;
 if(d<=Math.abs(1-r))return Math.PI*Math.min(1,r*r);
 const x=(d*d+1-r*r)/(2*d);
 return Math.acos(x)+r*r*Math.acos((d-x)/r)-d*Math.sqrt(1-x*x);
}
const {field}=require('../versions/vyvoj/m_files/vector-field/model.js');
for(const mode of [5,6]){
 const tab=mode===5?3:2;
 for(const g of [-1.5,0,1]){
  for(const distance of [0,.5,1,1.2,2,3.8]){
   const [u,v]=field(mode,distance,0,g);
   near(mode===5?u:v,g*Math.min(distance,1/distance));
   near(mode===5?v:u,0);
   const deriv=local(mode,0,g,distance);
   const density=deriv[mode===5?0:1];
   if(g&&distance===1)assert.equal(density,null);
   else near(density,distance<1?2*g:0);
   for(const r of [.25,.65,1,1.55,2.1]){
    const state={mode,tab,g,r,x:distance*.6,y:distance*.8,angle:0};
    const expected=2*g*overlap(distance,r);
    const result=sample(state);
    assert(Math.abs(result.sum-expected)<.00025,JSON.stringify(state));
    near(result.positive+result.negative,result.sum);
    assert(Math.abs(sample({...state,tab:5-tab}).sum)<.00025);
   }
  }
 }
}
console.log('PASS: cylindrical fields, both polarities, boundary limits and partial overlap');

const model=require('../versions/vyvoj/m_files/vector-field/model.js');
for(const x of [0,.45,1.15,2.4,3]){
 for(const r of [.25,1,1.55,2]){
  near(model.overlap(x,r),overlap(x,r));
  const state={tab:2,mode:6,g:1,x,y:0,r,angle:0};
  near(sample({...state,clockwise:true}).sum,-sample(state).sum);
 }
}
