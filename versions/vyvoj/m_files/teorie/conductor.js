'use strict';
// Shared 3D projection, crystal lattice, electron trajectories and trackball for EM18 and EM25.
window.HiFyzikoConductor=function(canvas,paint,enabled=()=>true){
    const ctx=canvas.getContext?.('2d'),tau=2*Math.PI;
    let drag;
    const yaw=Math.PI-.48,pitch=.22;
    const homeBasis=[[Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch)],
      [0,Math.cos(pitch),Math.sin(pitch)],
      [Math.sin(yaw),-Math.cos(yaw)*Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]];
    let basis=homeBasis;
    const path=(points,fill,stroke,width=1)=>{
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    };
    function project(x,y,z){
      const [a,b,c]=basis;
      return [485+x*a[0]+y*b[0]+z*c[0],261-x*a[1]-y*b[1]-z*c[1],x*a[2]+y*b[2]+z*c[2]];
    }
    const sprites={};
    function sphere(p,r,kind){
      if(!sprites[kind]){
        const tile=document.createElement('canvas');tile.width=tile.height=96;const c=tile.getContext('2d');
        const g=c.createRadialGradient(32,25,2,48,48,44);
        const colors=kind==='electron'?['#fff','#126bc3','#154776']:['#fff','#9d90b7','#6e6285'];
        [0,.3,1].forEach((at,i)=>g.addColorStop(at,colors[i]));c.fillStyle=g;c.beginPath();c.arc(48,48,44,0,tau);c.fill();sprites[kind]=tile;
      }
      ctx.drawImage(sprites[kind],p[0]-r,p[1]-r,2*r,2*r);
    }
    const frac=x=>x-Math.floor(x);
    function knot(i,k){return [0,1,2].map(j=>2*frac(Math.sin(i*71.7+k*19.3+j*41.1)*4783.13)-1);}
    function thermal(t,k){const a=Math.floor(t),v=knot(a,k),u=knot(a+1,k);return v.map((x,i)=>x+(u[i]-x)*(t-a));}
    const microscopicSpread=25;
    const longitudinal=(t,travel)=>travel-microscopicSpread*thermal(t*1.9,1)[0];
    function particles({step,elapsed,drift,L,R,spacing,cutY,items,state,lengthCm,layer,arrow,field,crossingFlashSeconds,detail}){
      const micro=step<2;
      // Extend the resistance lesson's oscillating square net into depth.
      const extent=Math.ceil((L+13)/spacing),radial=Math.ceil(R/spacing);
      const inside=(j,k)=>Math.hypot(j*dy,k*spacing)<=R&&(micro||j*dy>=cutY);
      const limit=micro?L:L+13;
      const metal=window.Conductivity;
      const cell=metal.metalCell,unit=spacing/(cell.width/cell.columns);
      const dy=unit*cell.height/cell.rows;
      const amplitude=metal.parameters(0).amplitude*6;
      const sheets=new Map();
      function sheet(k){
        if(!sheets.has(k))sheets.set(k,metal.metalLattice(elapsed+k*.19,amplitude).nodes);
        return sheets.get(k);
      }
      const periodic=(v,n)=>(v%n+n)%n;
      function site(i,j,k){
        const col=periodic(i,cell.columns),row=periodic(j,cell.rows);
        const xy=sheet(k)[row*cell.columns+col],xz=sheet(j)[periodic(k,cell.rows)*cell.columns+col];
        const x=i*spacing,y=j*dy,z=k*spacing;
        const dx=(xy.x-xy.equilibriumX)*unit,oy=(xy.y-xy.equilibriumY)*unit,oz=(xz.y-xz.equilibriumY)*unit;
        const f=Math.min(1,(limit-Math.abs(x))/Math.max(.01,Math.abs(dx)),(R-Math.hypot(y,z))/Math.max(.01,Math.hypot(oy,oz)));
        return project(x+dx*f,y+oy*f,z+oz*f);
      }
      for(let k=-radial;k<=radial;k++)for(let j=-radial;j<=radial;j++){
        if(!inside(j,k))continue;
        for(let i=-extent;i<=extent;i++){
          if(Math.abs(i)*spacing>limit)continue;
          const p=site(i,j,k),radius=detail?detail.radius(p):micro?3.4:2.8;
          const link=end=>items.push({d:(p[2]+end[2])/2-.1,draw:()=>(detail?.path||path)([p,end],null,detail?detail.link:step>=4?'rgba(143,130,157,.10)':'rgba(143,130,157,.23)',detail?1.35:1)});
          if((i+1)*spacing<=limit)link(site(i+1,j,k));
          else if(!micro)link(project(limit,j*dy,k*spacing));
          if(!micro&&(i-1)*spacing< -limit)link(project(-limit,j*dy,k*spacing));
          if(inside(j+1,k))link(site(i,j+1,k));
          if(inside(j,k+1))link(site(i,j,k+1));
          if(!micro){
            // Terminate partial surface cells at the analytical cylinder,
            // including both negative sides of the transverse cell axes.
            for(const sign of [-1,1]){
              if(Math.hypot((j+sign)*dy,k*spacing)>R)link(project(i*spacing,sign*Math.sqrt(Math.max(0,R*R-(k*spacing)**2)),k*spacing));
              if(!inside(j,k+sign))link(project(i*spacing,j*dy,sign*Math.sqrt(Math.max(0,R*R-(j*dy)**2))));
            }
          }
          items.push({d:p[2],draw:()=>{
            if(detail)return detail.atom(p,radius,false,false);
            ctx.save();if(step>=4)ctx.globalAlpha=.40;const eq=project(i*spacing,j*dy,k*spacing);ctx.beginPath();ctx.arc(eq[0],eq[1],1.4,0,tau);ctx.fillStyle="rgba(169,154,185,.28)";ctx.fill();ctx.beginPath();ctx.arc(p[0],p[1],radius+2,0,tau);ctx.strokeStyle='rgba(110,98,133,.32)';ctx.lineWidth=.9;ctx.stroke();
            sphere(p,radius,'ion');ctx.restore();
          }});
        }
      }
      const count=micro?13:Math.max(14,Math.round(state.section*lengthCm*1.55));
      function carrier(t,k,travel){
        const off=thermal(t*1.9,k+1),a=k*2.39996,r=R*.76*Math.sqrt(frac(k*.618+.13));
        return [2*L*(frac(.5+k*.75488-travel/(2*L)+off[0]*(micro?microscopicSpread:5)/(2*L))-.5),r*Math.cos(a)+off[1]*(micro?26:6),r*Math.sin(a)+off[2]*(micro?23:5)];
      }
      for(let k=0;k<count;k++){
        const xyz=carrier(elapsed,k,drift),gate=-L*.25,delta=xyz[0]-gate;
        const portal=step>=4,near=portal?Math.max(0,1-Math.abs(delta)/32):0;
        const sign=delta>=0?1:-1;
        // A flash is temporal. All contact marks lie on the single x=gate plane.
        const prior=portal&&near?carrier(elapsed-crossingFlashSeconds,k,drift-crossingFlashSeconds*field*5):xyz;
        const crossed=portal&&near&&(prior[0]-gate)*delta<=0&&prior[0]!==xyz[0];
        const visible=!crossed;
        const p=project(...xyz);
        const r=micro?3.4:portal?(k===0?8:5.2):3.2;
        if(near&&(k===0||crossed)){
          const intensity=crossed?1:near**4;
          const contact=Array.from({length:33},(_,n)=>{
            const a=n*tau/32,rad=4+10*intensity;
            return project(gate,xyz[1]+rad*Math.cos(a),xyz[2]+rad*Math.sin(a));
          });
          layer(contact,'rgba(255,224,241,'+intensity*.8+')','rgba(192,44,113,'+intensity+')',2);
        }
        if(visible){
          if(portal||micro){
            const pts=[];
            for(let n=detail?42:10;n>=0;n--){
              const t=n*.048,old=carrier(elapsed-t,k,detail?detail.travel(t):drift-t*field*5);
              if(Math.abs(old[0]-xyz[0])>L||portal&&(old[0]-gate)*sign<0)continue;
              pts.push(project(...old));
            }
            items.push({d:p[2]-.1,draw:()=>detail?detail.trail(pts,k===0):path(pts,null,k===0?'rgba(185,121,57,.72)':'rgba(185,121,57,.18)',k===0?2:1.25)});
          }
          items.push({d:p[2],draw:()=>{
            const size=r*(1-.58*near*near);
            if(detail)return detail.atom(p,detail.radius(p),true,k===0);
            sphere(p,size,'electron');
            if(k===0){ctx.beginPath();ctx.arc(p[0],p[1],size+2.2,0,tau);ctx.strokeStyle='#126bc3';ctx.lineWidth=1;ctx.stroke();}
          }});
        }
        if(k===0&&micro&&!detail){
          if(step&&field){const tip=project(xyz[0]-52*Math.sign(field)-6*field,xyz[1],xyz[2]);items.push({d:1000,draw:()=>arrow(p,tip,'#286aa4')});}
        }
      }
    }
    function trackball(x,y){
      const r2=x*x+y*y,z=r2<.5?Math.sqrt(1-r2):.5/Math.sqrt(r2),n=Math.hypot(x,y,z);
      return [x/n,y/n,z/n];
    }
    function pointerPoint(e){
      const rect=canvas.getBoundingClientRect(),radius=.46*Math.min(rect.width,rect.height);
      return trackball((e.clientX-(rect.left||0)-rect.width/2)/radius,((rect.top||0)+rect.height/2-e.clientY)/radius);
    }
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    function orbit(start,end,initial){
      const axis=cross(start,end),cos=start.reduce((s,v,i)=>s+v*end[i],0);
      basis=initial.map(col=>{
        const first=cross(axis,col),second=cross(axis,first);
        return col.map((v,i)=>v+first[i]+second[i]/Math.max(1e-12,1+cos));
      });
      paint();
    }
    canvas.onpointerdown=e=>{if(!enabled()||drag||e.button!==0)return;drag={id:e.pointerId,start:pointerPoint(e),basis};canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(enabled()&&drag?.id===e.pointerId)orbit(drag.start,pointerPoint(e),drag.basis);};
    canvas.onlostpointercapture=()=>{drag=null;};canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
    canvas.onkeydown=e=>{const move={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(enabled()&&move){e.preventDefault();orbit([0,0,1],trackball(...move),basis);}};
    return {path,project,particles,thermal,longitudinal,get basis(){return basis;},reset(){basis=homeBasis;drag=null;}};
};
