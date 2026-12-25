'use strict';
const VectorLab=(()=>{
 const tau=2*Math.PI;
 // Planar fields extended uniformly along z. All lengths are in model units.
 function field(mode,x,y,g){
  switch(mode){
   // Distance in cylinder radii. At the surface the field magnitude is |g|.
   case 5:
   case 6:{
    const factor=g/Math.max(1,x*x+y*y);
    return mode===5?[factor*x,factor*y]:[-factor*y,factor*x];
   }
   case 0:return [g,0];
   case 1:return [g*x,g*y];
   case 2:return [-g*y,g*x];
   case 3:return [g*x,-g*y];
   case 4:return [g*(.65+x*x/4),g*x*x/4];
  }
 }
 function local(mode,x,g,y=0){
  if(mode===5||mode===6){
   const radius=Math.hypot(x,y);
   const edge=Math.abs(radius-1)<1e-10;
   const density=g && edge?null:radius<1?2*g:0;
   return mode===5?[density,0]:[0,density];
  }
  return [mode===1?2*g:mode===4?g*x/2:0,mode===2?2*g:mode===4?g*x/2:0];
 }
 function sample(s){
  const {tab,mode,x,y,r,g,angle}=s,segments=[],n=mode>=5?720:120;
  let positive=0,negative=0;
  const c=Math.cos(angle),d=Math.sin(angle),gate=tab===1;
  for(let i=0;i<n;i++){
   const a=tau*(i+.5)/n,u=Math.cos(a),v=Math.sin(a),h=r*(2*(i+.5)/n-1);
   const X=x+(gate?-d*h:r*u),Y=y+(gate?c*h:r*v);
   const [fx,fy]=field(mode,X,Y,g);
   const [nx,ny]=gate?[c,d]:tab===3?[u,v]:s.clockwise?[v,-u]:[-v,u];
   const q=fx*nx+fy*ny;
   const contribution=q*r*(gate?2:tau)/n;
   if(q>0)positive+=contribution;else negative+=contribution;
   segments.push({X,Y,nx,ny,q});
  }
  return {segments,positive,negative,sum:positive+negative};
 }
 // Intersection of the unit source disk and the displaced measurement disk.
 function overlap(distance,r){
  if(distance>=1+r)return 0;
  if(distance<=Math.abs(1-r))return Math.PI*Math.min(1,r*r);
  const x=(distance*distance+1-r*r)/(2*distance);
  const h=Math.sqrt(Math.max(0,1-x*x));
  return Math.atan2(h,x)+r*r*Math.atan2(h,distance-x)-distance*h;
 }
 return {field,local,sample,overlap};
})();
if(typeof module!=='undefined')module.exports=VectorLab;
