/* Canvas presentation shared by the original modules; no model parameters. */
Lab.chart=function(canvas,xlim,ylim,xlabel='',ylabel='',options={}){
 const r=canvas.getBoundingClientRect(),logical=!!canvas.closest?.('[data-winding-viewport],[data-native-viewport]');
 const w=logical?canvas.clientWidth:r.width,h=logical?canvas.clientHeight:r.height;
 const d=Math.min((devicePixelRatio||1)*r.width/(w||1),Math.sqrt(8000000/(w*h)));
 if(!w||!h)return null;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 // Native drawing commands use unscaled coordinates; target the font as seen.
 const compact=canvas.ownerDocument?.documentElement?.hasAttribute('data-compact-lesson');
 const screenScale=logical?r.width/w:1;
 const k=compact?Math.max(1,Math.min(2.4,1/Math.max(.01,screenScale))):1;
 if(compact&&!options.bare&&ylabel)c.font=(13*k)+'px system-ui';
 const topLabel=compact&&!options.bare&&!!ylabel&&c.measureText(ylabel).width>h-57*k;
 const pad=options.bare?{l:16,r:16,t:16,b:16}:{l:compact?Math.min(w*.28,Math.max(w<400?57:68,57*k)):(w<400?57:68),r:compact?Math.max(options.rightPad||(options.rightAxis?58:24),options.textRight?79*k:options.rightAxis?53*k:18*k):(options.rightPad||(options.rightAxis?58:24)),t:Math.max(18,(topLabel?18:9)*k),b:Math.max(48,36*k)};
 const ph=Math.max(1,h-pad.t-pad.b);
 const ticks=(lo,hi,count)=>{const raw=(hi-lo)/count,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].find(k=>k*p>=raw)*p,out=[];for(let v=Math.ceil((lo-1e-10)/step)*step;v<=hi+step*1e-8;v+=step)out.push(Math.abs(v)<step*1e-8?0:v);return out};
 const fmt=v=>Number(v.toPrecision(7)).toLocaleString('cs-CZ',{maximumFractionDigits:4});
 let yTicks=options.bare?[]:ticks(...ylim,Math.max(compact?3:4,Math.floor(ph/(70*k))));
 if(!options.bare&&compact&&yTicks.length<3&&ylim[0]<0&&ylim[1]>0)yTicks=ticks(...ylim,5);
 if(!options.bare&&(ylabel||options.externalYLabel)){
   c.font=(12*k)+'px system-ui';
   const tickWidth=Math.max(0,...yTicks.map(v=>c.measureText(fmt(v)).width));
   pad.l=Math.ceil(9+tickWidth+(topLabel?5:23)*k);
 }
 const pw=Math.max(1,w-pad.l-pad.r);
 const X=v=>pad.l+(v-xlim[0])/(xlim[1]-xlim[0])*pw,Y=v=>pad.t+(ylim[1]-v)/(ylim[1]-ylim[0])*ph;
 if(!options.bare){
 const wash=c.createLinearGradient(0,pad.t,0,h-pad.b);wash.addColorStop(0,'#f9fbfc');wash.addColorStop(1,'#f0f7f4');
 c.beginPath();c.roundRect(pad.l,pad.t,pw,ph,8);c.fillStyle=wash;c.fill();c.strokeStyle='#bacbc6';c.lineWidth=1;c.stroke();
 c.font=(12*k)+'px system-ui';c.fillStyle='#607780';c.lineWidth=1;
 const degreeAxis=xlabel.includes('°')&&xlim[1]-xlim[0]>=180&&xlim[1]-xlim[0]<=360;
 const xticks=degreeAxis?Array.from({length:9},(_,i)=>xlim[0]+i*(xlim[1]-xlim[0])/8).filter((_,i)=>pw>900||i%2===0):ticks(...xlim,Math.max(2,Math.floor(pw/(100*k))));
 for(const x of xticks){c.strokeStyle=x===0?'#849a94':'#e1e9e5';c.beginPath();c.moveTo(X(x),pad.t);c.lineTo(X(x),h-pad.b);c.stroke();c.textAlign='center';c.fillText(fmt(x),X(x),h-pad.b+(compact?15*k:19))}
 for(const y of yTicks){c.strokeStyle=y===0?'#849a94':'#e1e9e5';c.beginPath();c.moveTo(pad.l,Y(y));c.lineTo(w-pad.r,Y(y));c.stroke();c.textAlign='right';c.fillText(fmt(y),pad.l-9,Y(y)+4*k)}
 if(options.rightAxis){const [lo,hi]=options.rightAxis;for(const v of ticks(lo,hi,4)){const yy=Y(ylim[0]+(v-lo)/(hi-lo)*(ylim[1]-ylim[0]));c.strokeStyle='#849a94';c.beginPath();c.moveTo(w-pad.r,yy);c.lineTo(w-pad.r+4,yy);c.stroke();c.textAlign='left';c.fillStyle=options.rightColor||'#607780';c.fillText(fmt(v),w-pad.r+8,yy+4*k);}}
 c.font=(13*k)+'px system-ui';c.fillStyle='#294c58';c.textAlign='center';c.fillText(xlabel,pad.l+pw/2,h-7*k);
 if(topLabel){c.textAlign='left';c.fillText(ylabel,pad.l,pad.t-4*k);}
 else{c.save();c.translate(16*k,pad.t+ph/2);c.rotate(-Math.PI/2);c.fillText(ylabel,0,0);c.restore();}
 }
 const clip=()=>{c.beginPath();c.rect(pad.l,pad.t,pw,ph);c.clip()};
 return {c,w,h,X,Y,pad,textScale:k,lineRight(xs,ys,color,width=1.5,dash=[]){const [lo,hi]=options.rightAxis;this.line(xs,ys.map(v=>ylim[0]+(v-lo)/(hi-lo)*(ylim[1]-ylim[0])),color,width,dash);},line(xs,ys,color,width=1.5,dash=[]){c.save();clip();c.beginPath();c.strokeStyle=color;c.lineWidth=width>=2?width*1.12:width;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);let started=false;xs.forEach((v,i)=>{if(!Number.isFinite(v)||!Number.isFinite(ys[i])){started=false;return}if(started)c.lineTo(X(v),Y(ys[i]));else c.moveTo(X(v),Y(ys[i]));started=true});c.stroke();c.restore()},dot(x,y,color,r=3){c.save();clip();c.beginPath();c.arc(X(x),Y(y),r+1,0,2*Math.PI);c.fillStyle='white';c.fill();c.beginPath();c.arc(X(x),Y(y),r,0,2*Math.PI);c.fillStyle=color;c.fill();c.restore()}};
};
