(()=>{
const sets=[[48,96,8],[42,21,-8],[60,90,6],[48,80,0]];
lesson({id:'vodice',source:'em03-silove-ucinky',title:'Najdi nulové pole',variants:sets.length,
 topic:'Silové účinky mezi vodiči',intro:'Posuň sondu do průsečíku křivek.',help(variant){
 const [a,b,x]=sets[variant%sets.length],num=n=>Number(n.toFixed(2)).toLocaleString('cs-CZ');
 return '<p>Posouvej sondu tažením v mapě nebo v grafu. Ve druhém kroku táhni oranžový bod nahoru a dolů nebo změň proud táhlem. Šipky na klávesnici slouží k jemnému nastavení.</p>'+
        '<h3>Jak číst mapu</h3>'+
        '<p>Tečka v měděném průřezu značí proud směřující z obrazovky k tobě. Bílé křivky jsou indukční čáry výsledného magnetického pole. Jejich tečna určuje místní směr pole. V místě, kde se obě pole vyruší, není směr výsledného pole určen.</p>'+
        '<p>Barva ukazuje velikost výsledné magnetické indukce od tmavě modré po červenou. Rozestupy vybraných čar neslouží jako stupnice. Přesné hodnoty čti v grafu.</p>'+
        '<h3>Proč se pole vyruší?</h3>'+
        '<p>Mezi dvěma dlouhými přímými vodiči se souhlasnými proudy míří jejich pole proti sobě. Vně každého vodiče platí $B=\\mu_0 I/(2\\pi r)$, kde $I$ je proud, $r$ je vzdálenost od osy vodiče a $\\mu_0$ je permeabilita vakua. Křivky udávají velikosti obou příspěvků. V průsečíku jsou stejně velké a výsledná magnetická indukce je nulová. Sonda měří pole a nepřidává vlastní proud.</p>'+
        '<details><summary>Postup řešení</summary><p>Osy vodičů leží na souřadnicích −24 mm a +24 mm. V prvním kroku hledej průsečík na '+num(24*(a-b)/(a+b))+' mm. Pak při poloze sondy '+x+' mm vyrovnej oba příspěvky proudem '+num(a*(24-x)/(24+x))+' A.</p></details>'+
        '<h3>Při výuce</h3><p>Nech studenty nejdřív odhadnout, ke kterému vodiči bude průsečík blíž. Poté zvyšuj proud vpravo a sleduj, kam se posouvá průsečík i tmavě modrá oblast. Nulový bod se přibližuje ke slabšímu vodiči, protože slabší proud potřebuje menší vzdálenost pro stejnou indukci.</p>';
},mount({root,variant,step,feedback}){
 const {ctx,canvas,bar,start,button,range,tag,draw,green,blue,pink,gold,ink,muted,grid,fmt,clamp,tau,text,rect,line,path,handle,dot,label,legend}=experiment(root,'Sonda mezi vodiči. Tažením po grafu nastav polohu a ve druhém kroku proud.');
 const [I1,initial,target]=sets[variant%sets.length],x0=24*(I1-initial)/(I1+initial),i0=I1*(24-target)/(24+target);
 const sources=[{x:-.024,y:0,I:I1,r:.00155,on:true},{x:.024,y:0,I:initial,r:.00155,on:true}];
 const B=(x,i)=>Math.abs(ForceCore.field(sources,x/1000,0,1-i).y)*1000;
 let x=0,second=false,geometry,success=false,cache='',offset=0;
 const heat=document.createElement('canvas'),mc=heat.getContext('2d');
 const colors=[[24,55,125],[28,108,184],[15,176,185],[128,210,120],[254,202,73],[227,88,44]];
 const scale=new Uint8ClampedArray(4096*4);
 for(let i=0;i<4096;i++){
  const t=5*i/4095,n=Math.min(4,Math.floor(t));
  for(let k=0;k<3;k++)scale[4*i+k]=colors[n][k]+(colors[n+1][k]-colors[n][k])*(t-n);
  scale[4*i+3]=255;
 }
 // B = B1 + I2 B2(1 A). Only the colour lookup changes during a current drag.
 let components,pixels,fieldLines;
 function sampleGrid(w,h,m){
  heat.width=w;heat.height=h;
  pixels=mc.createImageData(w,h);
  const mid=Math.ceil(h/2);
  components=new Float32Array(3*mid*w);
  const unit=[sources[0],{...sources[1],I:1}];
  for(let row=0,p=0;row<mid;row++){
   const y=(h/2-row-.5)/m/1000;
   for(let col=0;col<w;col++){
    const u=((col+.5)/w-.5)*.0568;
    const a=ForceCore.field(unit,u,y,1),b=ForceCore.field(unit,u,y,0);
    components[p++]=a.x*a.x+a.y*a.y;
    components[p++]=2*(a.x*b.x+a.y*b.y);
    components[p++]=b.x*b.x+b.y*b.y;
   }
  }
 }
 // Outside the copper, field lines are contours of sum(Ij ln(rj)).
 // The potential increases with |y|, so each column has at most one root
 // per half-plane. Interpolate boundary crossings instead of ending in mid-air.
 function contours(m,height){
  const half=height/(2*m),h2=half*half,I=sources[1].I;
  const saddle=24*(I1-I)/(I1+I),lines=new Path2D();
  const level=(u,y2)=>I1*Math.log((u+24)**2+y2)+I*Math.log((u-24)**2+y2);
  function columns(from,to){
   const count=Math.ceil((to-from)*m);
   return Array.from({length:count+1},(_,i)=>{
    const u=from+i*(to-from)/count;
    return {u,base:level(u,0),edge:level(u,h2)};
   });
  }
  function trace(cols,target){
   let prev,inside=false,lastY=0;
   for(const col of cols){
    const visible=target>=col.base&&target<=col.edge;
    let startX;
    if(prev&&inside!==visible){
     const key=(visible?prev:col).base>target?'base':'edge';
     const x=prev.u+(col.u-prev.u)*(target-prev[key])/(col[key]-prev[key]);
     const y=key==='base'?0:half;
     if(visible){
      lines.moveTo(x*m,y*m);if(!y)startX=x*m;
     }else if(!y)lines.quadraticCurveTo(x*m,lastY*.5,x*m,0);
     else lines.lineTo(x*m,y*m);
    }
    if(visible){
     let lo=0,hi=half;
     for(let i=0;i<13;i++){
      const y=(lo+hi)*.5;
      if(level(col.u,y*y)<target)lo=y;else hi=y;
     }
     const x=col.u*m,y=(lo+hi)*m*.5;
     // At the horizontal symmetry axis the contour has a vertical tangent.
     if(startX!==undefined)lines.quadraticCurveTo(startX,y*.5,x,y);
     else if(prev)lines.lineTo(x,y);
     else lines.moveTo(x,y);
     lastY=y;
    }
    prev=col;inside=visible;
   }
  }
  for(const sign of [-1,1]){
   const cols=sign<0?columns(-28.4,saddle):columns(saddle,28.4);
   const limit=24-sign*saddle;
   for(let r=2.06;r<limit-.8;r+=Math.min(1.7,.45+.085*r)){
    trace(cols,level(sign*(24-r),0));
   }
  }
  const both=columns(-28.4,28.4);
  for(const ratio of [.34,.78])trace(both,level(saddle,h2*ratio*ratio));
  return lines;
 }
 function backdrop(m,height){
  const dpr=ctx.getTransform().a;
  const w=Math.round(56.8*m*dpr),h=Math.round(height*dpr);
  const token=[w,h,m,sources[1].I].join('/');
  if(cache===token)return;
  if(!pixels||heat.width!==w||heat.height!==h)sampleGrid(w,h,w/56.8);
  const I=sources[1].I,data=pixels.data;
  for(let j=0,p=0;j<components.length;j+=3,p+=4){
   const value=Math.max(0,components[j]+I*(components[j+1]+I*components[j+2]));
   const k=4*Math.min(4095,Math.round(4095*Math.sqrt(Math.sqrt(value)/.013)));
   data[p]=scale[k];data[p+1]=scale[k+1];data[p+2]=scale[k+2];data[p+3]=255;
  }
  for(let row=0;row<Math.floor(h/2);row++)data.copyWithin((h-row-1)*w*4,row*w*4,(row+1)*w*4);
  mc.putImageData(pixels,0,0);
  fieldLines=contours(m,height);
  cache=token;
 }
 function copper(cx,cy,r){
  ctx.save();ctx.translate(cx,cy);
  function metal(radius,stops){
   const g=ctx.createLinearGradient(-radius*.74,-radius*.68,radius*.74,radius*.68);
   for(const [pos,c] of stops)g.addColorStop(pos,c);
   dot(0,0,g,radius,'',0);
  }
  ctx.shadowColor='#081f3470';ctx.shadowBlur=r*.22;ctx.shadowOffsetY=r*.06;
  metal(r,[[0,'#fff0c8'],[.25,'#ffc586'],[.53,'#98431e'],[.8,'#682708'],[1,'#ffb174']]);
  ctx.shadowColor='transparent';
  metal(.91*r,[[0,'#ae5428'],[.29,'#e28b50'],[.54,'#ffc68b'],[.72,'#e6985f'],[1,'#b55c32']]);
  ctx.save();ctx.beginPath();ctx.arc(0,0,.9*r,0,tau);ctx.clip();
  ctx.rotate(-.63);ctx.lineWidth=.65;
  for(let i=-r;i<r;i+=1.3){
   ctx.strokeStyle=Math.sin(i*9)>0?'#75290924':'#fff9e42e';
   ctx.beginPath();ctx.moveTo(-r,i);ctx.lineTo(r,i);ctx.stroke();
  }
  ctx.restore();
  dot(0,0,'#242327',r*.204,'#ffe9c2',Math.max(1.25,r*.043));
  ctx.restore();
 }
 function edit(v){
  if(second){sources[1].I=clamp(Math.round(v),10,105);param.set(sources[1].I)}
  else{x=Math.round(clamp(v,-19,19)*10)/10;param.set(x)}
 }
 let param;
 tag('Vodič 1 · '+I1+' A',green);
 const next=button('Ověřit polohu',()=>{
  if(success&&!second){second=true;x=target;success=false;setBar()}
  else if(second){second=false;x=0;sources[1].I=initial;setBar()}
 },true);
 function setBar(){
  param?.group.remove();
  param=second?range('Proud vodiče 2',10,105,1,initial,v=>v+' A',edit,gold):range('Poloha sondy',-19,19,.1,x,v=>fmt(v,1)+' mm',edit,pink);
  bar.insertBefore(param.group,next);
  step(second?2:1,2,second?'Sonda je teď na '+fmt(target)+' mm. Změň proud vodiče 2 tak, aby se pole znovu vyrušila.':'Táhni sondou na místo, kde se obě křivky protínají. Tam je výsledné pole nulové.');
  next.textContent=second?'Zpět k sondě':'Potvrdit polohu';
 }
 setBar();
 function paint(w,h,f){
  const L=4.3*f,R=w-2.4*f,m=(R-L)/56.8,X=u=>L+(u+28.4)*m;
  const H=Math.round(.274*h),cy=H/2,T=H+3.4*f,D=h-2.55*f,max=1.6;
  const Y=v=>D-v/max*(D-T),fresh=B(x,0),other=B(x,1),delta=Math.abs(fresh-other);
  geometry={m,L,R,X,H,T,D,Y,max};
  backdrop(m,H);
  ctx.save();ctx.beginPath();ctx.roundRect(L,0,R-L,H,9);ctx.clip();
  ctx.drawImage(heat,L,0,R-L,H);
  ctx.translate(X(0),cy);
  for(let i=0;i<2;i++){
   ctx.lineWidth=2.1;ctx.strokeStyle='#03244330';ctx.stroke(fieldLines);
   ctx.lineWidth=1.15;ctx.strokeStyle='#ffffffe0';ctx.stroke(fieldLines);
   ctx.scale(1,-1);
  }
  ctx.restore();
  line(X(-21),cy,X(21),cy,'#ffffffb0',1.7,[5,6]);
  sources.forEach((v,j)=>{
   const cx=X(v.x*1000),r=v.r*1000*m,sign=j?-1:1;
   copper(cx,cy,r);
   const px=cx+sign*(r+f*5.2),py=1.37*f;
   rect(px-f*4.5,py-.89*f,9*f,1.78*f,'#102e42df',6);
   dot(px-3.68*f,py,j?'#ffbd67':'#61e4c4',.28*f,'',0);
   text(px+.4*f,py,'Vodič '+(j+1)+' · '+v.I+' A','white','center',f,600);
  });
  line(X(x),cy,X(x),H,'white',2,[5,4]);handle(X(x),cy,pink,second?'●':'↔');
  label(X(x),cy+Math.min(H*.333,f*2.15),fmt(x,1)+' mm',ink);
  legend([['Pole vodiče 1',green],['Pole vodiče 2',gold]],L,H+f*1.38);
  text(R,H+f*1.38,'Výsledné pole v sondě   '+fmt(delta,3)+' mT',delta<.007?green:pink,'right',f*1.1,650);
  rect(L,T,R-L,D-T,'#f8fbfa',6);
  for(let i=0;i<=4;i++){const v=.4*i;line(L,Y(v),R,Y(v),grid);text(L-.6*f,Y(v),fmt(v,1),muted,'right',f)}
  text(L-f*.55,T-1.63*f,'B (mT)',ink,'right',f,600);
  for(let a=-24;a<=24;a+=4){line(X(a),T,X(a),D,grid);text(X(a),D+f*1.1,fmt(a),muted)}
  text(w-f*.25,D+f*1.1,'x (mm)',ink,'right',f,600);
  ctx.save();ctx.beginPath();ctx.rect(L,T,R-L,D-T);ctx.clip();
  plotCurves(ctx,X(-22),X(22),Y(0),[green,gold].map((color,j)=>[
   Array.from({length:501},(_,n)=>{const a=-22+n*44/500;return [X(a),Y(B(a,j))]}),color,2.9
  ]));
  line(X(x),T,X(x),D,pink,2.4,[7,4]);
  ctx.restore();
  const py1=Y(fresh),py2=Y(other);
  dot(X(x),Math.max(T,py1),green,f*.56);if(second)handle(X(x),py2,gold,'↕');else dot(X(x),Math.max(T,py2),gold,f*.5);
  label(X(x)-f*4.85,clamp(py1-f*1.4,T+f,D-f),fmt(fresh,3)+' mT',green);
  label(X(x)+f*4.85,clamp(py2-f*1.4,T+f,D-f),fmt(other,3)+' mT',gold);
  success=second?Math.abs(sources[1].I-i0)<.51:Math.abs(x-x0)<.31;
  next.disabled=!second&&!success;
  feedback(second&&success,success?second?'Pole mají stejnou velikost a opačný směr. V sondě je výsledné pole nulové.':'Průsečík je v toleranci. Potvrď polohu a zkus opačnou úlohu.':second?'Táhni oranžovým bodem svisle k zelenému bodu nebo použij táhlo nahoře.':fresh>other?'Převažuje pole vodiče 1. Posuň sondu doprava.':'Převažuje pole vodiče 2. Posuň sondu doleva.');
 }
 canvas.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];if(d){e.preventDefault();edit(second?sources[1].I+d:x+.1*d);draw()}};
 return start(paint,(px,py)=>{
  const {m,L,T,D,max}=geometry;
  if(!second){
   const initial=(px-L)/m-28.4;offset=Math.abs(initial-x)*m<20?x-initial:0;
   return u=>{let v=(u-L)/m-28.4+offset;edit(Math.abs(v-x0)<.45?x0:v)}
  }
  const val=y=>(D-y)/(D-T)*max*(24-target)/.2;
  const diff=val(py)-sources[1].I;
  const shift=Math.abs(diff)<8||py<T?diff:0;
  return (_,y)=>{const value=val(y)-shift;edit(Math.abs(value-i0)<1.6?i0:value)};
 },(_,py)=>canvas.style.cursor=second?'ns-resize':'ew-resize')
}});
})();
