(() => {
  const plans = [
    {a:14,b:30,example:[0,2,3,4,4,2,0]},
    {a:12,b:26,example:[0,2,3,2,3,3,0]},
    {a:16,b:28,example:[0,3,3,4,2,2,0]},
    {a:10,b:24,example:[0,2,2,2,3,3,0]}
  ];
  lesson({
    id:'jizda', source:'mat-derivace', title:'Zastav u nástupiště', variants:plans.length,
    topic:'Derivace a integrál', intro:'Uprav rychlost vagónu na trati.',
    help:String.raw`
      <h3>Postav jízdní profil</h3>
      <p>Klikni v grafu do požadované výšky nebo táhni bod nahoru a dolů. Časy jsou pevné, rychlosti měníš po $0{,}5\,\mathrm{m/s}$. Šipkami vlevo a vpravo vybereš bod, šipkami nahoru a dolů změníš rychlost.</p>
      <p>Čísla v plochách udávají dráhu za jednotlivé dvě sekundy. Najeď na některý úsek grafu a na koleji se zvýrazní odpovídající část trasy. Přehrát můžeš i rozpracovanou jízdu. Čas posouvej táhlem nebo tažením po koleji. Sleduj střed vagónu. Značky pod kolejí ukazují, kde bude v časech $6$ a $12\,\mathrm{s}$ podle tvého grafu.</p>
      <h3>Jak se mění poloha</h3>
      <p>Vagón vyjíždí z klidu z polohy $x=0$. Sklon úsečky určuje zrychlení. Plocha pod grafem rychlosti udává posunutí $x(t)=\int_0^t v(\tau)\,\mathrm{d}\tau$. Rychlost je zde nezáporná, takže posunutí se rovná ujeté dráze.</p>
      <p>Na každém úseku je zrychlení konstantní. Plochu jednoho lichoběžníku spočítáš jako $\Delta x=\frac{v_1+v_2}{2}\,\Delta t$, kde $v_1$ a $v_2$ jsou krajní rychlosti a $\Delta t=2\,\mathrm{s}$.</p>
      <details><summary>Ukázat jedno řešení pro každé zadání</summary>
      <p>Najdi řádek podle cílových poloh A a B. Nastav body zleva doprava v časech $0,2,4,6,8,10,12\,\mathrm{s}$. Rychlosti jsou v $\mathrm{m/s}$.</p>
      ${plans.map(p=>`<p><b>A ${p.a} m · B ${p.b} m</b> &nbsp; ${p.example.join(" → ")}</p>`).join("")}
      <p>Například pro A na $14\,\mathrm{m}$ dají první tři plochy $2+5+7=14\,\mathrm{m}$, zbývající $8+6+2=16\,\mathrm{m}$. Vagón tak ujede celkem $30\,\mathrm{m}$ a zastaví právě v cíli.</p></details>
      <h3>Pokus pro společnou výuku</h3>
      <p>Nejprve přehraj jízdu s nenulovou koncovou rychlostí. Nech studenty odhadnout, zda vagón na konci záznamu opravdu stojí. Stáhni poslední bod na nulu a sleduj, o kolik se zkrátila dráha. Potom zvedni bod v čase $8\,\mathrm{s}$ o $0{,}5\,\mathrm{m/s}$. Oba přilehlé trojúhelníky dohromady přidají právě metr, průjezd bodem A se nezmění.</p>`,
    mount({root,step,feedback,variant}) {
      const {a,b}=plans[(variant||0)%plans.length];
      const ink='#173344',blue='#315eac',green='#007e6c',amber='#a75b08',muted='#5a7281';
      const points=[0,1,2,2,2,1,1], segments=[];
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
      const num=(n,d=1)=>Number(n.toFixed(d)).toString().replace('.',',');
      root.innerHTML=`
        <style>
          .jizda{height:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;color:#173344;font-variant-numeric:tabular-nums;user-select:none}
          .jizda .j-scores{display:flex;align-items:center;justify-content:space-evenly;background:#f6faf9;border-bottom:1px solid #d5e3de;padding:.6em 0;white-space:nowrap}
          .jizda .j-scores>div{flex:1;text-align:center;line-height:1.35}
          .jizda .j-scores>div+div{border-left:1px solid #c9dbd5}
          .jizda .j-scores strong{margin-left:.45em;display:inline-block;min-width:3.4em;text-align:right}
          .jizda .j-scores strong+span{margin-left:.65em;color:#526976;font-size:.94em}
          .jizda .j-scores i{display:inline-block;width:1.3em;font-style:normal;font-weight:700}
          .jizda .j-met i{color:#007e6c}
          .jizda .j-a{color:#315eac}
          .jizda .j-b{color:#007e6c}
          .jizda canvas{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair;outline-offset:-3px}
          .jizda .j-tools{display:flex;align-items:center;gap:.85em;border-top:1px solid #d5e3de;padding:.48em .85em;white-space:nowrap}
          .jizda .j-tools button{width:9em;max-width:22%;white-space:nowrap;text-align:center;justify-content:center}
          .jizda .j-tools input{flex:1;width:0;min-width:0;accent-color:#007e6c;cursor:pointer;margin:0}
          .jizda .j-tools output{display:inline-block;width:5.5em;text-align:right;font-weight:600}
          .jizda .j-tools output:last-child{width:6.4em}
          .jizda .j-tools .j-time{color:#a75b08}
          @media(max-width:1050px){.jizda .j-scores,.jizda .j-tools{font-size:15px}.jizda .j-tools{gap:.45em}}
        </style>
        <div class="jizda">
          <div class="j-scores">
            <div class="j-a">A · poloha v 6 s<strong></strong><span>cíl ${a} m</span><i></i></div>
            <div class="j-b">B · poloha ve 12 s<strong></strong><span>cíl ${b} m</span><i></i></div>
            <div>Rychlost ve 12 s<strong></strong><span>cíl 0 m/s</span><i></i></div>
          </div>
          <canvas tabindex="0" aria-label="Graf rychlosti. Šipkami vlevo a vpravo vybírej bod, nahoru a dolů měň rychlost."></canvas>
          <div class="j-tools">
            <button type="button" class="primary">▶ Přehrát</button>
            <input type="range" min="0" max="12" value="0" step=".01" aria-label="Čas jízdy v sekundách">
            <output class="j-time"></output><output></output><output></output>
          </div>
        </div>`;
      const el=s=>root.querySelector(s), canvas=el('canvas'), c=canvas.getContext('2d');
      const play=el('button'), slider=el('input'), readings=root.querySelectorAll('output');
      const scores=root.querySelectorAll('.j-scores>div');
      let t=0, finish=0, pass=0, currentStep=0, selected=1, hover=-1, hoveredPart=-1, dragging=null;
      let frame=null,startTime=0,disposed=false,W,H,fs,left,right,top,bottom,rail,cartY;
      const X=i=>left+(right-left)*i/6, Y=v=>bottom-(bottom-top)*v/4;
      const track=x=>left+(right-left)*x/44;
      function state(time){
        const i=Math.min(5,Math.floor(time/2)),dt=time-i*2;
        return {x:segments[i].x(dt),v:segments[i].v(dt)};
      }
      function score(i,text,met){
        const box=scores[i];
        box.querySelector('strong').textContent=text;
        box.querySelector('i').textContent=met?'✓':'';
        box.classList.toggle('j-met',met);
      }
      function recalc(){
        let x=0;
        for(let i=0;i<6;i++){
          segments[i]=MathematicsLab.motion('accelerated',{x0:x,v0:points[i],acc:(points[i+1]-points[i])/2});
          x=segments[i].x(2);
        }
        pass=state(6).x;finish=x;
        const through=pass===a&&points[3]>0, parked=points[6]===0;
        const arrived=finish===b&&points[5]>0;
        score(0,num(pass)+' m',through);
        score(1,num(finish)+' m',arrived);
        score(2,num(points[6])+' m/s',parked);
        const phase=!through?1:!parked?2:3;
        if(currentStep!==phase){
          currentStep=phase;
          step(phase,3,[
            'Táhni modré body tak, aby vagón v čase 6 s projel značkou A na '+a+' m.',
            'Stáhni poslední bod na nulu, aby vagón v čase 12 s zastavil.',
            'Uprav rychlosti v 8 a 10 s tak, aby vagón zastavil na '+b+' m přesně ve 12 s.'
          ][phase-1]);
        }
        const delta=(target,pos)=>num(Math.abs(target-pos))+' m '+(pos<target?'chybí':'přebývá');
        if(!through)feedback(false,pass===a?'Na značce A stojíš. Zvedni bod v čase 6 s a uprav předchozí rychlosti.':
          'V první polovině '+delta(a,pass)+'. Plocha pod grafem udává ujetou dráhu.');
        else if(!parked)feedback(false,'Značkou A projedeš včas. Na konci se vagón stále pohybuje rychlostí '+num(points[6])+' m/s.');
        else if(!arrived)feedback(false,finish===b?'Vagón zastavil příliš brzy. Zvedni bod v 10 s a sniž rychlost v 8 s.':
          'V cíli '+delta(b,finish)+'. Posun bodu v 8 nebo 10 s o 0,5 m/s změní dráhu o 1 m.');
        else feedback(true,'V čase 6 s projedeš bodem A a přesně ve 12 s zastavíš na '+b+' m. Přehraj si jízdu.');
      }
      function label(value,x,y,color=ink,size=fs,align='center',weight=500){
        c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
        c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.fillText(value,x,y);
      }
      function line(x1,y1,x2,y2,color,width=1,dash=[]){
        c.beginPath();c.setLineDash(dash);c.moveTo(x1,y1);c.lineTo(x2,y2);
        c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([]);
      }
      function circle(x,y,r,fill,stroke,width=1){
        c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();
        if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
      }
      function box(x,y,w,h,r,color){
        c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
      }
      function plot(from,to,color){
        const trace=new Path2D();
        trace.moveTo(X(from),Y(points[from]));
        for(let i=from+1;i<=to;i++)trace.lineTo(X(i),Y(points[i]));
        const area=new Path2D(trace);
        area.lineTo(X(to),bottom);area.lineTo(X(from),bottom);area.closePath();
        c.fillStyle=color+'16';c.fill(area);
        c.save();c.beginPath();c.rect(left,top,X(t/2)-left,bottom-top);c.clip();
        c.fillStyle=color+'39';c.fill(area);c.restore();
        plotCurves(c,X(from),X(to),bottom,[[trace,color,3.1]]);
      }
      function activePart(i){
        if(frame!==null||dragging==='rail')return i===Math.min(5,Math.floor(t/2));
        if(typeof dragging==='number')return i===dragging||i===dragging-1;
        return hoveredPart===i;
      }
      function distances(){
        for(let i=0;i<6;i++){
          const x0=X(i),x1=X(i+1),y0=Y(points[i]),y1=Y(points[i+1]);
          const color=i<3?blue:green,lit=activePart(i);
          if(lit){
            c.beginPath();c.moveTo(x0,bottom);c.lineTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x1,bottom);
            c.closePath();c.fillStyle=color+'23';c.fill();
            line(x0,y0,x0,bottom,color,1.4,[4,4]);
            line(x1,y1,x1,bottom,color,1.4,[4,4]);
          }
          const distance=segments[i].x(2)-segments[i].x(0);
          const x=(x0+x1)/2,mid=(y0+y1)/2;
          const room=bottom-mid-Math.abs(y1-y0)*fs*1.95/(x1-x0);
          const y=room>=fs*2.15?bottom-room*.5:mid-fs*1.65;
          const width=(distance%1?4.1:3.1)*fs;
          box(x-width/2,y-.77*fs,width,fs*1.54,fs*.45,lit?color:'#ffffffdc');
          label(num(distance)+' m',x,y,lit?'white':color,fs*.97,'center',600);
        }
      }
      function drawRail(position) {
        const y=rail,s=fs/17,step=22*s;
        const topY=cartY-3.1*fs;
        c.fillStyle='#f6faf9';c.fillRect(0,topY,W,H-topY);
        line(0,topY,W,topY,'#d7e5df');
        for(let x=left-2*step;x<=right+step*2;x+=step)box(x-3*s,y+2,6*s,7*s,1.4*s,'#a8bcb9');
        line(left-2*step,y+1,right+2*step,y+1,'#506c75',3*s);
        for(let i=0;i<6;i++)if(activePart(i)){
          const x0=track(segments[i].x(0)),x1=track(segments[i].x(2)),color=i<3?blue:green;
          box(x0,y-9*s,x1-x0,11*s,2,color+'35');
          line(x0,y-2*s,x1,y-2*s,color,4*s);
          for(const xe of [x0,x1])circle(xe,y-2*s,4*s,color,'white',1.5);
        }
        for(const [text,x,color] of [['A',a,blue],['B',b,green]]){
          const xx=track(x);
          line(xx,topY+fs*1.65,xx,y+fs*.75,color,2,[5,3]);
          box(xx-fs*2.7,topY+.19*fs,fs*5.4,fs*1.53,5,color);
          label(text+' · '+x+' m',xx,topY+.94*fs,'white',fs,'center',700);
        }
        for(let i=0;i<=40;i+=5)label(i,track(i),y+fs*1.5,muted,fs*.94);
        label('m',right+fs*1.1,y+fs*1.5,muted);
        for(const [pos,color,sign] of [[pass,blue,-1],[finish,green,1]]){
          const x=track(pos);
          c.beginPath();c.moveTo(x,y);c.lineTo(x+sign*fs*.82,y+.87*fs);c.lineTo(x,y+.87*fs);
          c.closePath();c.fillStyle=color;c.fill();
        }
        const x=track(position);
        c.save();c.translate(x,y);c.scale(s,s);
        box(-35,-31,70,6,3,'#628390');
        box(-40,-29,80,22,4,ink);box(-42,-10,84,3,1,'#526f79');
        for(const i of [-29,-15,15,29])box(i-5.7,-25,11.4,9,2,'#d3eeed');
        for(const i of [-6.5,1.5])box(i,-25,5,14,1,'#8bbac3');
        line(-39,-13,39,-13,'#54c8bc',1.7);
        for(const i of [-24,24]){
          const angle=(x-left)/(6*s),rx=3.6*Math.cos(angle),ry=3.6*Math.sin(angle);
          circle(i,-6,6,'#233c4d','#a1b5b7',1);
          line(i-rx,-6-ry,i+rx,-6+ry,'#9bafb9',1.6);circle(i,-6,1.7,'#e1eff0');
        }
        line(0,-31,0,-1,'#ffb746',3);c.restore();
      }
      function draw(){
        if(!W||!H||disposed)return;
        const now=state(t);
        slider.value=String(t);
        for(const [i,n,u] of [[0,t,'s'],[1,now.x,'m'],[2,now.v,'m/s']]){
          readings[i].textContent=n.toFixed(2).replace('.',',')+' '+u;
        }
        c.clearRect(0,0,W,H);
        label('Rychlost (m/s)',left-fs*.85,fs*1.12,ink,fs*1.13,'left',650);
        for(let j=0;j<=8;j++){
          const y=Y(j/2);
          line(left,y,right,y,j===0?'#91aaa7':j%2?'#eaf1ee':'#d5e3de',j===0?1.6:1);
          if(j%2===0)label(j/2,left-fs*.8,y,muted,fs,'right');
        }
        for(let i=0;i<=6;i++){
          const x=X(i);
          line(x,top,x,bottom,i===3?'#8aaccb':'#d5e3de',i===3?1.6:1,i===3?[6,4]:[]);
          label(2*i,x,bottom+1.23*fs,muted,fs);
        }
        label('Čas (s)',(X(5)+X(6))/2,bottom+1.23*fs,ink,fs,'center',600);
        plot(0,3,blue);plot(3,6,green);
        if(t>0||frame!==null){
          const x=X(t/2),y=Y(now.v);
          line(x,top-fs*.55,x,bottom,'#fff',3.6);
          line(x,top-fs*.55,x,bottom,amber,1.8,[5,4]);
          circle(x,y,7,amber,'#fff',2);
        }
        distances();
        circle(left,bottom,5.4,blue,'white',2);
        for(let i=1;i<=6;i++){
          const x=X(i),y=Y(points[i]),color=i<=3?blue:green;
          const active=dragging===i||hover===i||(canvas.matches(':focus-visible')&&selected===i);
          const r=fs*.59;
          circle(x,y,r*(active?2:1.52),color+(active?'35':'17'));
          circle(x,y,r,'white',color,3);circle(x,y,r*.43,color);
          const text=num(points[i]),tw=fs*(text.length>1?2.45:1.35);
          box(x-tw/2,y-fs*2.42,tw,fs*1.3,4,'#ffffffea');
          label(text,x,y-fs*1.78,color,fs,'center',700);
        }
        drawRail(now.x);
      }
      function resize(){
        W=canvas.clientWidth;H=canvas.clientHeight;
        if(!W||!H){pause();return}
        const d=window.devicePixelRatio||1;
        canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);
        fs=clamp(Math.round(Math.min(W/72,H/26)),16,22);
        left=3.45*fs;right=W-left;top=3.05*fs;bottom=H-9.2*fs;
        rail=H-2.27*fs;cartY=rail-1.13*fs;
        draw();
      }
      function pause(){
        if(frame!==null)cancelAnimationFrame(frame);
        frame=null;play.textContent=t>0&&t<12?'▶ Pokračovat':'▶ Přehrát';
      }
      function tick(time){
        if(disposed||document.hidden||!root.isConnected||!root.getClientRects().length){pause();return}
        t=clamp((time-startTime)/1000,0,12);
        if(t>=12)pause();else frame=requestAnimationFrame(tick);
        draw();
      }
      play.onclick=()=>{
        if(frame!==null){pause();draw();return;}
        if(t>=12)t=0;
        startTime=performance.now()-t*1000;play.textContent='Ⅱ Pauza';frame=requestAnimationFrame(tick);
      };
      function seek(time){t=clamp(time,0,12);pause();draw();}
      slider.oninput=()=>seek(+slider.value);
      function edit(i,v){
        const next=clamp(Math.round(v*2)/2,0,4);
        if(next===points[i])return;
        points[i]=next;t=0;pause();recalc();draw();
      }
      function locate(e){
        const box=canvas.getBoundingClientRect();
        const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
        const rel=(x-left)/(right-left);
        return {x,y,rel,i:y>=cartY-3.1*fs?'rail':clamp(Math.round(6*rel),1,6)};
      }
      function move(e){
        const {y,rel,i}=locate(e);
        if(dragging===null){
          canvas.style.cursor=i==='rail'?'ew-resize':'ns-resize';
          const part=i==='rail'||rel<0||rel>1?-1:Math.min(5,Math.floor(rel*6));
          if(hover!==i||hoveredPart!==part){hover=i;hoveredPart=part;draw();}
        }else if(dragging==='rail'){
          const pos=clamp(rel*44,0,finish);let lo=0,hi=12;
          for(let k=0;k<21;k++){const mid=(lo+hi)/2;if(state(mid).x<pos)lo=mid;else hi=mid;}
          seek(pos===0?0:pos===finish?12:hi);
        }else edit(dragging,4*(bottom-y)/(bottom-top));
      }
      canvas.onpointerdown=e=>{
        if(e.button!==0||dragging!==null)return;
        canvas.setPointerCapture(e.pointerId);dragging=locate(e).i;
        if(dragging!=='rail')selected=dragging;
        canvas.focus({preventScroll:true});move(e);draw();
      };
      canvas.onpointermove=move;
      canvas.onlostpointercapture=canvas.onpointercancel=()=>{dragging=null;hover=hoveredPart=-1;draw();};
      canvas.onpointerleave=()=>{hover=hoveredPart=-1;draw();};
      canvas.onblur=canvas.onfocus=draw;
      canvas.onkeydown=e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')selected=clamp(selected+(e.key==='ArrowLeft'?-1:1),1,6);
        else if(e.key==='ArrowUp'||e.key==='ArrowDown')edit(selected,points[selected]+(e.key==='ArrowUp'?.5:-.5));
        else if(e.code==='Space')play.click();
        else return;
        e.preventDefault();draw();
      };
      const observer=new ResizeObserver(resize);
      const visibility=()=>{if(document.hidden)pause();};
      document.addEventListener('visibilitychange',visibility);
      observer.observe(canvas);recalc();resize();
      return ()=>{disposed=true;pause();observer.disconnect();document.removeEventListener('visibilitychange',visibility);};
    }
  });
})();
