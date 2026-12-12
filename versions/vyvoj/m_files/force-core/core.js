/* Infinite parallel, nonmagnetic round conductors; uniform DC current density. SI units. */
(function(root){
const K=2e-7;
function field(wires,x,y,exclude=-1){let bx=0,by=0;wires.forEach((w,i)=>{if(i===exclude||!w.on)return;const dx=x-w.x,dy=y-w.y,q=Math.max(dx*dx+dy*dy,w.r*w.r),s=K*w.I/q;bx-=s*dy;by+=s*dx});return {x:bx,y:by}}
function forces(wires){return wires.map((w,i)=>{const parts=wires.map((v,j)=>{if(i===j||!w.on||!v.on)return {x:0,y:0};const dx=v.x-w.x,dy=v.y-w.y,s=K*w.I*v.I/(dx*dx+dy*dy);return {x:s*dx,y:s*dy}});return {x:parts.reduce((s,p)=>s+p.x,0),y:parts.reduce((s,p)=>s+p.y,0),parts}})}
function valid(wires,index,x,y,r=wires[index].r){return wires.every((w,j)=>j===index||Math.hypot(x-w.x,y-w.y)>=r+w.r+.0005-1e-12)}
const api={field,forces,valid};if(typeof module!=='undefined')module.exports=api;else root.ForceCore=api;
})(globalThis);
