// Shared numerical flux-contour renderer for the induction and synchronous modules.
window.MagneticContours=function(a,N,R,color,extraLevels=[],selectedLevels=null,options={}){const h=2*R/(N-1);let paths='',arrows='';const key=(i,j,vertical)=>(j*N+i)*2+(vertical?1:0);
 const arrowStride=options.arrowStride||1;let pathIndex=0;
 const levels=selectedLevels?[...selectedLevels]:[];if(!selectedLevels)for(let level=-1.54;level<1.55;level+=.14)if(Math.abs(level)>=.04)levels.push(level);levels.push(...extraLevels);for(const level of levels.sort((a,b)=>a-b)){const nodes=new Map();
 const edge=(i,j,v0,v1,vertical)=>{const t=(level-v0)/(v1-v0);return {key:key(i,j,vertical),x:-R+(i+(vertical?0:t))*h,y:-R+(j+(vertical?t:0))*h,neighbors:[]};};
 const connect=(u,v)=>{if(!nodes.has(u.key))nodes.set(u.key,u);if(!nodes.has(v.key))nodes.set(v.key,v);nodes.get(u.key).neighbors.push(v.key);nodes.get(v.key).neighbors.push(u.key);};
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const k=j*N+i,v0=a[k],v1=a[k+1],v2=a[k+N+1],v3=a[k+N];if(level<Math.min(v0,v1,v2,v3)||level>Math.max(v0,v1,v2,v3))continue;const v=[v0,v1,v2,v3];const cross=(x,y)=>(x<level)!==(y<level),edges=[];
 if(cross(v[0],v[1]))edges.push(edge(i,j,v[0],v[1],false));if(cross(v[1],v[2]))edges.push(edge(i+1,j,v[1],v[2],true));if(cross(v[2],v[3]))edges.push(edge(i,j+1,v[3],v[2],false));if(cross(v[3],v[0]))edges.push(edge(i,j,v[0],v[3],true));
 if(edges.length===2)connect(edges[0],edges[1]);else if(edges.length===4){const mid=(v[0]+v[1]+v[2]+v[3])/4;if((v[0]<level)===(mid<level)){connect(edges[0],edges[1]);connect(edges[2],edges[3]);}else{connect(edges[0],edges[3]);connect(edges[1],edges[2]);}}}
 // Open contours must start at an endpoint to traverse their full length.
 const entries=options.traceOpenContoursFromEnds?[...nodes].sort((a,b)=>a[1].neighbors.length-b[1].neighbors.length):nodes;
 const visited=new Set();for(const [id,start] of entries){if(visited.has(id))continue;let current=start,prev=-1,pts=[];while(current&&!visited.has(current.key)){visited.add(current.key);pts.push(current);const next=current.neighbors.find(k=>k!==prev);prev=current.key;current=nodes.get(next);}if(pts.length<8||(options.pathFilter&&!options.pathFilter(pts)))continue;const closed=current&&current.key===id;
 // Sub-cell corner rounding is only visual; contours retain the computed topology.
 const smooth=pts.map((p,i)=>{if(!closed&&(i===0||i===pts.length-1))return p;const before=pts[(i+pts.length-1)%pts.length],after=pts[(i+1)%pts.length];return {x:(before.x+2*p.x+after.x)/4,y:(before.y+2*p.y+after.y)/4};});
 // A spatial renderer can consume the same smoothed contours before SVG projection.
 if(options.onContour){options.onContour(smooth,closed);continue;}
 const first=smooth[0],tail=smooth[smooth.length-1];let path=closed?`M${((first.x+tail.x)/2).toFixed(1)},${(-(first.y+tail.y)/2).toFixed(1)}`:`M${first.x.toFixed(1)},${(-first.y).toFixed(1)}`;
 for(let i=closed?0:1;i<smooth.length;i++){const p=smooth[i],next=smooth[(i+1)%smooth.length];if(!closed&&i===smooth.length-1)path+=`L${p.x.toFixed(1)},${(-p.y).toFixed(1)}`;else path+=`Q${p.x.toFixed(1)},${(-p.y).toFixed(1)} ${((p.x+next.x)/2).toFixed(1)},${(-(p.y+next.y)/2).toFixed(1)}`;}paths+=`<path d="${path}${closed?'Z':''}"/>`;
 // Orient two small arrowheads using B=(dA/dy,-dA/dx).
 if(pathIndex++%arrowStride!==0)continue;
 const arrowPoints=options.arrowFilter?pts.filter(options.arrowFilter):pts;for(const fraction of [.22,.72]){if(!arrowPoints.length)continue;const p=arrowPoints[Math.floor(arrowPoints.length*fraction)],i=Math.max(1,Math.min(N-2,Math.round((p.x+R)/h))),j=Math.max(1,Math.min(N-2,Math.round((p.y+R)/h))),k=j*N+i;let bx=a[k+N]-a[k-N],by=-(a[k+1]-a[k-1]),len=Math.hypot(bx,by);if(len<1e-7)continue;bx/=len;by/=len;const x=p.x,y=-p.y,dx=bx,dy=-by;arrows+=`<path d="M${(x+3*dx).toFixed(1)},${(y+3*dy).toFixed(1)} l${(-7*dx+2.5*dy).toFixed(1)},${(-7*dy-2.5*dx).toFixed(1)} l${(-5*dy).toFixed(1)},${(5*dx).toFixed(1)} Z"/>`;}
 }}return {paths:`<g fill="none" stroke="${color}" stroke-width="1.25" opacity=".73" stroke-linejoin="round">${paths}</g>`,arrows:`<g fill="${color}" opacity=".8">${arrows}</g>`};}
;
