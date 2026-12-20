(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const element = (tag, parent, className) => {
    const child = document.createElement(tag);
    if (className) child.className = className;
    parent.append(child);
    return child;
  };
  function math(el, tex) {
    if (el.dataset.rendered === tex) return;
    el.dataset.rendered = tex;
    katex.render(tex, el);
  }
  function number(value, digits) {
    const rounded = Math.abs(value) < .5 * 10 ** -digits ? 0 : value;
    return rounded.toFixed(digits).replace('.', '{,}');
  }
  const colors = ['#ec1022', '#084bff', '#ec1022'];
  const signedLabel=i=>(i===1?'-':'+')+chargeLabel(i);
  const chargeLabel = i => 'q_' + (i + 1);
  let lastFrame=0;
  // Independent electrostatic slice. Coordinates in metres, charges in nC.
  const scaleLabels=[];
  const gc = $('gaussCanvas'), pen = gc.getContext('2d');
  const background = document.createElement('canvas'), bg = background.getContext('2d');
  background.style.pointerEvents='none';
  background.setAttribute('aria-hidden','true');
  gc.before(background);
  const tau = 2*Math.PI, eps = 8.8541878128e-12, k = 1e-9/(2*tau*eps);

  const checked = id => $(id).checked;
  let points, center, drag, paths, hits, W,H,Z,X,Y,R, phase=0, refresh=true;
  function resetGauss() {
    points = [[-1.35,0,1],[.45,.68,-1],[1.38,-.63,1]];
    center=[0,0];
    $('radius').value=1;
    refresh=true;
  }
  resetGauss();
  $('resetE').onclick=resetGauss;
  $('gaussControls').oninput=()=>{refresh=true};
  const screenG = ([x,y])=>[X+x*Z,Y-y*Z];
  function field(x,y) {
    let a=0,b=0;
    for(const [u,v,q] of points){
      const dx=x-u,dy=y-v,d2=Math.max(1e-14,dx*dx+dy*dy);
      const f=k*q/(d2*Math.sqrt(d2));
      a+=dx*f; b+=dy*f;
    }
    return [a,b,Math.sqrt(a*a+b*b)];
  }

  const gaussLabels=points.map((p,i)=>{
    const label=element('span',gc.parentElement,'gaussLabel');
    math(label,signedLabel(i));
    return label;
  });
  // Precompute the shared colour scales once, including alpha.
  function colorTable(palette){
    const rgba=new Uint8ClampedArray(4097*4);
    for(let i=0;i<=4096;i++){
      for(let j=0;j<3;j++)rgba[i*4+j]=paletteTone(palette,i/4096,j);
      rgba[i*4+3]=255;
    }
    return new Uint32Array(rgba.buffer);
  }
  const ramps=[colorTable(potentialPalette),colorTable(magnitudePalette)];
  let mapKey,data;
  const raster=document.createElement('canvas');
  function mapE(){
    const mode=$('scaleE').selectedIndex;
    bg.fillStyle='#f4f8fc'; bg.fillRect(0,0,W,H);
    for(const el of scaleLabels)el.hidden=true;
    if(mode===3)return;
    const palette=mode===0?potentialPalette:magnitudePalette;
    const step=2;
    const key=JSON.stringify([points,W,H,mode,step]);
    if(key!==mapKey){
      mapKey=key;
      const w=Math.ceil((W-60)/step),h=Math.ceil(H/step);
      const c=raster.getContext('2d');
      if(!data||w!==raster.width||h!==raster.height){
        raster.width=w;raster.height=h;data=c.createImageData(w,h);
      }
      const pixels=new Uint32Array(data.data.buffer),ramp=ramps[mode?1:0];
      for(let row=0;row<h;row++){
        const y=(Y-(row+.5)*H/h)/Z;
        for(let col=0;col<w;col++){
          const x=((col+.5)*(W-60)/w-X)/Z;
          let a=0,b=0;
          for(let j=0;j<points.length;j++){
            const p=points[j],dx=x-p[0],dy=y-p[1];
            const d2=Math.max(1e-14,dx*dx+dy*dy),q=k*p[2]/Math.sqrt(d2);
            if(!mode)a+=q;
            else{a+=q*dx/d2;b+=q*dy/d2}
          }
          const e=mode?Math.sqrt(a*a+b*b):a;
          const t=!mode?.5+e/80:mode===2?e/120:(Math.log10(e)+1)/3;
          pixels[row*w+col]=ramp[Math.round(4096*Math.max(0,Math.min(1,t)))];
        }
      }
      c.putImageData(data,0,0);
    }
    bg.drawImage(raster,0,0,W-60,H);
    const grad=bg.createLinearGradient(0,H-24,0,40);
    palette.forEach((rgb,i)=>grad.addColorStop(i/6,'rgb('+rgb.join(',')+')'));
    bg.fillStyle=grad; bg.fillRect(W-52,40,12,H-64);
    bg.fillStyle='#163a52'; bg.font='bold 12px Segoe UI';bg.textAlign='center';
    function mark(i,tex,x,y){
      let el=scaleLabels[i];
      if(!el){
        el=document.createElement('span');el.className='mxScaleMath';gc.parentElement.append(el);scaleLabels[i]=el;
      }
      el.hidden=false;el.style.left=x+'px';el.style.top=(y-11)+'px';math(el,tex);
    }
    mark(0,mode?'\\mathrm{V/m}':'\\mathrm V',W-45,22);
    bg.textAlign='left';
    const ticks=[['−40','−20','0','+20','+40'],['0,1','1','10','100'],[0,40,80,120]][mode];
    ticks.forEach((v,i)=>mark(i+1,String(v).replace('−','-').replace(',','{,}'),W-36,H-20-i*(H-64)/(ticks.length-1)));
  }
  function outline(c,width=1){
    c.strokeStyle='#071831ae';c.lineWidth=width+2;c.stroke();
    c.strokeStyle='white';c.lineWidth=width;c.stroke();
  }
  function disk(x,y,r,color){
    pen.beginPath();pen.arc(x,y,r,0,tau);pen.fillStyle=color;pen.fill();outline(pen,1.4);
  }
  function tip(x,y,a,shaft=0){
    pen.save();pen.translate(x,y);pen.rotate(a);
    pen.beginPath();pen.moveTo(5,0);pen.lineTo(-4,-4);
    if(shaft){pen.lineTo(-4,-1);pen.lineTo(-shaft,-1);pen.lineTo(-shaft,1);pen.lineTo(-4,1)}
    pen.lineTo(-4,4);pen.closePath();pen.lineWidth=1.2;pen.strokeStyle='#102448';
    pen.stroke();pen.fillStyle='white';pen.fill();pen.restore();
  }
  // Midpoint integration with constant arc steps. Reverse negative seeds only
  // for branches reaching the frame, avoiding duplicate source-to-sink paths.
  function trace(p,a){
    const sign=p[2], ds=3/Z;
    let x=p[0]+ds*Math.cos(a),y=p[1]+ds*Math.sin(a);
    const line=[], crossings=[];
    for(let i=0;i<W+H;i++){
      const [u,v]=screenG([x,y]);
      line.push([u,v]);
      if(u<0||u>2*X||v<0||v>H)break;
      if(i>2 && points.some(q=>Math.hypot(x-q[0],y-q[1])<ds*1.6)){
        if(sign<0)return;
        break;
      }
      const [ex,ey,e]=field(x,y);
      if(e<1e-9)break;
      const [fx,fy,f]=field(x+sign*ex/e*ds/2,y+sign*ey/e*ds/2);
      if(f<1e-9)break;
      const dx=x-center[0],dy=y-center[1];
      const d=Math.hypot(dx,dy)-R;
      x+=sign*fx/f*ds;y+=sign*fy/f*ds;
      const next=Math.hypot(x-center[0],y-center[1])-R;
      if((d<0)!==(next<0)){
        const t=d/(d-next);
        crossings.push([u+3*t*sign*fx/f,v-3*t*sign*fy/f,sign*(next-d)>0]);
      }
    }
    if(sign<0)line.reverse();
    hits.push(...crossings);paths.push(line);
    bg.beginPath();for(const [u,v] of line)bg.lineTo(u,v);
    outline(bg,.95);
  }
  let pixelRatio=1;
  function prepareG(){
    refresh=false;
    W=gc.clientWidth;H=gc.clientHeight;
    const ratio=pixelRatio;
    if(gc.width!==Math.round(W*ratio)||gc.height!==Math.round(H*ratio)){
      gc.width=background.width=Math.round(W*ratio);
      gc.height=background.height=Math.round(H*ratio);
      for(const c of [bg,pen])c.scale(ratio,ratio);
    }
    X=(W-($('scaleE').selectedIndex===3?0:60))/2;Y=H/2;
    Z=Math.min(X,Y)/2.2;R=+$('radius').value;
    for(const p of [...points,center]){
      p[0]=Math.max(-X/Z+18/Z,Math.min((X-18)/Z,p[0]));
      p[1]=Math.max(-Y/Z+18/Z,Math.min((Y-18)/Z,p[1]));
    }
    const n=+$('density').value;
    math($('radiusValue'),number(R,2)+'\\,\\mathrm m');
    math($('densityValue'),String(n));
    math($('speedValue'),number(+$('speedE').value,2)+'\\times');
    const distances=points.map(([x,y])=>Math.hypot(x-center[0],y-center[1])-R);
    const boundary=distances.some(d=>Math.abs(d)<1e-9);
    const inside=points.filter((p,i)=>distances[i]<-1e-9);
    const q=inside.reduce((sum,p)=>sum+p[2],0);
    math($('inside'),boundary?'\\text{náboj na ploše}':inside.map(p=>signedLabel(points.indexOf(p))).join(',\\,')||'\\varnothing');
    math($('totalQ'),'Q_{\\text{uvnitř}}='+(boundary?'\\text{—}':q+'\\,\\mathrm{nC}'));
    math($('totalFlux'),'\\psi='+(boundary?'\\text{—}':q+'\\,\\mathrm{nC}'));
    mapE(); paths=[];hits=[];
    bg.save();bg.beginPath();bg.rect(0,0,2*X,H);bg.clip();
    if(checked('linesE'))for(const p of points)for(let i=0;i<n;i++)trace(p,tau*i/n);
    bg.restore();
  }
  let lastPhase=-1;
  function renderGauss(now){
    if(!gc.clientWidth||!gc.clientHeight)return;
    const density=window.mxPixelRatio(gc);
    const rebuild=refresh||density!==pixelRatio||W!==gc.clientWidth||H!==gc.clientHeight;
    if(checked('animateE'))phase=(phase+Math.min(80,now-lastFrame)*.018*(+$('speedE').value))%33;
    if(!rebuild&&lastPhase===Math.floor(phase))return;
    lastPhase=Math.floor(phase);pixelRatio=density;
    if(rebuild)prepareG();
    pen.clearRect(0,0,W,H);
    pen.save();pen.beginPath();pen.rect(0,0,2*X,H);pen.clip();
    for(const line of paths)for(let i=1+Math.floor(phase);i<line.length;i+=33){
      const [x,y]=line[i], [u,v]=line[i-1];
      tip(x,y,Math.atan2(y-v,x-u));
    }
    if(checked('fieldE'))for(let x=26;x<2*X;x+=56)for(let y=26;y<H;y+=56){
      const [a,b,e]=field((x-X)/Z,(Y-y)/Z);
      if(e>1e-8)tip(x,y,Math.atan2(-b,a),9+Math.min(18,5*Math.log1p(e)));
    }
    if(checked('sphere')){
      const [x,y]=screenG(center),r=R*Z;
      pen.beginPath();pen.arc(x,y,r,0,tau);pen.setLineDash([9,5]);outline(pen,2.4);pen.setLineDash([]);
      if(checked('normals'))for(let i=0;i<12;i++){
        const a=tau*i/12;tip(x+(r+18)*Math.cos(a),y+(r+18)*Math.sin(a),a,18);
      }
      if(checked('crossE'))for(const [u,v,out] of hits)disk(u,v,4.5,out?'#00955f':'#ff7514');
      disk(x,y,11,'#143455');pen.fillStyle='white';pen.fillRect(x-6,y-1,12,2);pen.fillRect(x-1,y-6,2,12);
    }
    points.forEach((p,i)=>{

      const [x,y]=screenG(p);
      const enamel=pen.createRadialGradient(x-6,y-9,1,x,y,18);
      enamel.addColorStop(0,'#ffdeda');enamel.addColorStop(.28,colors[i]);
      enamel.addColorStop(.68,i===1?'#053cbd':'#c41623');enamel.addColorStop(1,i===1?'#062469':'#71111c');
      pen.save();pen.shadowColor='#172b4170';pen.shadowBlur=6;pen.shadowOffsetY=3;
      disk(x,y,17,enamel);pen.restore();
      gaussLabels[i].style.left=x+'px';
      gaussLabels[i].style.top=y+'px';
    });
    pen.restore();

  }
  function pointerG(e){
    const box=gc.getBoundingClientRect();

    return [((e.clientX-box.left)*W/box.width-X)/Z,(Y-(e.clientY-box.top)*H/box.height)/Z];
  }
  gc.onpointerdown=e=>{
    if(!e.isPrimary)return;
    const [x,y]=pointerG(e);
    const dist=p=>Math.hypot(p[0]-x,p[1]-y)*Z;
    const target=points.find(p=>dist(p)<18)||(checked('sphere')&&center);
    if(!target)return;
    drag={target,dx:x-target[0],dy:y-target[1]};
    gc.setPointerCapture(e.pointerId);
  };
  gc.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;

    const [x,y]=pointerG(e),{target,dx,dy}=drag;
    const u=Math.max(-X+18,Math.min(X-18,(x-dx)*Z))/Z;
    const v=Math.max(-Y+18,Math.min(Y-18,(y-dy)*Z))/Z;
    if(target!==center&&points.some(p=>p!==target&&Math.hypot(p[0]-u,p[1]-v)*Z<34))return;
    target[0]=u;target[1]=v;refresh=true;
  };
  gc.onlostpointercapture=()=>{drag=null};

  window.electricFrame=now=>{renderGauss(now);
    if(window.mxProbe){
      const probe=window.mxProbe;
      const project=screenG;
      const [x,y]=probe.point;
      const distance=Math.min(...points.map(([u,v])=>Math.hypot(u-x,v-y)));
      const radius=distance<1e-8?.14:Math.min(.18,distance*.55);
      probe.draw(gc,project,pointerG,(a,b)=>field(x+a*radius,y+b*radius),distance<1e-8,points);

    }
    lastFrame=now};
})();
