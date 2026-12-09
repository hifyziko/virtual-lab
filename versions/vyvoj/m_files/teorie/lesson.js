'use strict';
(() => {
  const el = id => document.getElementById(id);
  const math = tex => katex.renderToString(tex, {output:'htmlAndMathml'});
  const fmt = (value, digits=2) => value.toLocaleString('cs-CZ',{maximumFractionDigits:digits,useGrouping:false}).replace(',','{,}');
  const quantity = (value,unit,digits) => fmt(value,digits)+'\\,\\mathrm{'+unit+'}';
  const result = (name,tex) => '<div class="value"><small>'+name+'</small>'+math(tex)+'</div>';
  const story = html => {el('story').innerHTML=html.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex));};
  const dialog=document.querySelector('dialog');
  el('guide').onclick=()=>dialog.showModal();
  let raf;
  window.HiFyzikoFusionDispose=()=>cancelAnimationFrame(raf);
  function markRange(input,targets){
    if(!input.ownerDocument||input.type!=='range')return;
    const values=[...new Set(targets.filter(v=>v>=+input.min&&v<=+input.max))].sort((a,b)=>a-b);
    const signature=values.join(',');
    if(input.dataset.stops===signature)return;
    const id='stops-'+(input.id||input.dataset.id);
    let list=el(id);
    if(!list){list=document.createElement('datalist');list.id=id;input.after(list);}
    list.innerHTML=values.map(value=>'<option value="'+value+'"></option>').join('');
    input.setAttribute('list',id);input.dataset.stops=signature;
  }
  const powerStops={field:[-10,-8,-4,0,4,8,10],section:[1,2,4,6],interval:[1,2,4,8,10]};
  function snapRange(input,targets){
    if(!input.matches?.(':active'))return;
    const lo=+input.min,hi=+input.max,value=+input.value;
    const tolerance=Math.min((hi-lo)*.035,8*(hi-lo)/Math.max(80,input.clientWidth));
    const nearest=targets.filter(x=>Number.isFinite(x)&&x>=lo&&x<=hi).sort((a,b)=>Math.abs(a-value)-Math.abs(b-value))[0];
    if(Math.abs(nearest-value)<=tolerance)input.value=nearest;
  }
  if(el('wire')){
    const stages=[
      ['Pohyb','Elektron ve vodiči','Kam se elektron posune bez pole?',String.raw`\langle\mathbf v\rangle=\mathbf 0`],
      ['Jeden elektron','Síla a výkon na jeden elektron','Kolik energie předá pole jednomu elektronu za sekundu?',String.raw`p_1=\langle\mathbf F\!\cdot\!\mathbf v\rangle=qEv_{\mathrm d}`],
      ['Celý úsek','Úsek vodiče mezi A a B','Jak sečteme výkony elektronů mezi A a B?',String.raw`P_{AB}=N p_1\,,\qquad N=nV`],
      ['Napětí','Práce na jednotku náboje','Co určuje práce pole na délce vodiče?',String.raw`U=\frac{qE\ell}{q}=E\ell`],
      ['Proud','Měřicí průřez vodiče','Kolik náboje projde průřezem za sekundu?',String.raw`I=\frac{\Delta Q}{\Delta t}=nqSv_{\mathrm d}`],
      ['Výkon','Výkon úseku vodiče','Kde se v součtu výkonů objeví napětí a proud?',String.raw`P=(E\ell)(nqSv_{\mathrm d})=UI`]
    ];
    story(String.raw`<h3>Pohyb, síla a jeden elektron</h3><p>Začněte u zvýrazněného elektronu. Lomená stopa zachycuje neuspořádaný pohyb mezi rozptylovými událostmi. Bez pole je průměrná rychlost souboru nulová. V dalším kroku změňte pole z $4$ na $8\,\mathrm{V/m}$. Okrová šipka se prodlouží na dvojnásobek. Elektron nese záporný náboj $-q$, takže $\mathbf F=-q\mathbf E$. Ke změnám směru se přidá drift proti poli. Tažením otáčejte prostorem, tlačítkem Výchozí pohled se vraťte k počátečnímu směru.</p>
<h3>Proč sílu násobíme driftovou rychlostí?</h3><p>Práce na malém posunutí je $\mathrm dW=\mathbf F\cdot\mathrm d\mathbf s$. Za jednotku času pole dává okamžitý výkon $\mathrm dW/\mathrm dt=\mathbf F\cdot\mathbf v$. Při stálém poli se neuspořádané složky rychlosti v průměru vyruší. Síla a drift míří stejným směrem, a proto je střední výkon na elektron $p_1=qEv_{\mathrm d}$. Při rozptylu se energie předává mřížce. Zvětšete pole a sledujte současně sílu i driftovou rychlost.</p>
<h3>Od jednoho elektronu k vodiči</h3><p>Zatím znáte střední výkon $p_1$, který pole předává jednomu elektronu. Kolik energie za sekundu předá všem volným elektronům mezi A a B? Právě proto vybereme element vodiče. Jeho průřez $S$ a délka $\ell$ určují objem $V=S\ell$. Známe-li počet volných elektronů v jednom metru krychlovém $n$, pak jich element obsahuje $N=nV$. V homogenním vodiči při stejném poli připadá na každý elektron stejný střední výkon, takže součet je $P_{AB}=Np_1$. Při stejném poli zvětšete průřez na dvojnásobek. Výkon na elektron zůstane stejný, ale v elementu je dvakrát více elektronů a jeho výkon se zdvojnásobí.</p><h3>Napětí mezi A a B a proud průřezem</h3><p> Úsek má pevnou délku $\ell=5\,\mathrm{cm}$. Kladný směr zvolíme od A k B. Na každém centimetru je při stejném poli stejný úbytek potenciálu. Za celou délku se tyto úbytky sečtou podle $U=E\ell$. V kroku Proud stiskněte Zopakovat průchod a sledujte označený elektron. Při překročení růžové roviny jeho značka na okamžik zmizí. V řezu krátce zazáří místo průchodu a tentýž elektron se objeví těsně za ním. Zakrytí značky zvýrazňuje překročení řezu; ve vodiči je pohyb spojitý. Body A a B vymezují celý sledovaný úsek vodiče. Růžová brána je pomyslná měřicí plocha. V kroku Proud chceme spočítat náboj, který za zvolenou dobu překročí bránu. Sledujte elektron při průchodu růžovou rovinou. Natočte ji šikmo, aby byly vidět obě strany. Za čas $\Delta t$ odpovídá čistému přenosu náboj z objemu $Sv_{\mathrm d}\Delta t$, tedy $\Delta Q=nqSv_{\mathrm d}\Delta t$. Po vydělení časem dostanete proud. Nastavte postupně $E=+4$, $0$ a $-4\,\mathrm{V/m}$ a zopakujte průchod. Při nulovém poli zůstává tepelný pohyb, ale proud je nulový. Obrácením pole se obrátí proud i drift elektronů. Elektrony se v obou případech pohybují v průměru proti směru proudu. Ve vztahu pro proud má $v_{\mathrm d}$ znaménko podle směru proudu od A k B.</p>
<h3>Složte obě závorky</h3><p>Dosazením získáte $P=(nS\ell)(qEv_{\mathrm d})=(E\ell)(nqSv_{\mathrm d})=UI$. Při stálém poli zdvojnásobte průřez. Která závorka se změní? Napětí je práce na jednotku náboje a proud je prošlý náboj za sekundu. Součin udává předanou energii za sekundu. Ve střídavém obvodu při spotřebičové orientaci platí $p(t)=u(t)i(t)$.</p>
<p>Počítáme s homogenním vodičem, $\sigma=10^6\,\mathrm{S/m}$, $n=10^{28}\,\mathrm{m^{-3}}$, $q=1{,}602176634\cdot10^{-19}\,\mathrm C$ a $v_{\mathrm d}=\sigma E/(nq)$. Měřítka částic, rychlostí i driftu jsou pro viditelnost zvětšena. Počítadla používají fyzikální rozměry. Zeptowatt je $10^{-21}\,\mathrm W$.</p>`);
    const canvas=el('wire'),ctx=canvas.getContext('2d'),tau=2*Math.PI;
    const inputs={field:['Intenzita pole',-10,10,1,4,'V/m'],section:['Průřez',1,6,.01,2,'mm^2'],interval:['Doba průchodu',1,10,1,4,'s']};
    const lengthCm=5;
    const state={field:4,section:2,interval:4};
    let step=0,elapsed=0,drift=0,last=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag;
    const yaw=Math.PI-.48,pitch=.22;
    const homeBasis=[[Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch)],
      [0,Math.cos(pitch),Math.sin(pitch)],
      [Math.sin(yaw),-Math.cos(yaw)*Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]];
    let basis=homeBasis;
    const crossingFlashSeconds=.16;
    const q=1.602176634e-19;
    function model(){
      const E=step?state.field:0,vd=1e6*E/(1e28*q),N=state.section*lengthCm*1e20;
      return {E,vd,N,force:q*Math.abs(E),p1:q*E*vd,U:E*lengthCm/100,I:E*state.section};
    }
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
    function arrow(a,b,color){
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<2)return;
      ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(dy,dx));const h=Math.min(13,len*.4),s=Math.min(3,h/3);
      path([[0,-s],[len-h,-s],[len-h,-h*.6],[len,0],[len-h,h*.6],[len-h,s],[0,s]],color);ctx.restore();
    }
    // Revolve the shaft and cone about the conductor axis, then project each face.
    function fieldArrow(center,maxLength,field,y,z){
      const halfLength=maxLength*field/(2*inputs.field[2]);
      const start=center-halfLength,end=center+halfLength;
      const direction=Math.sign(end-start),neck=end-direction*Math.min(20,Math.abs(end-start)*.28);
      const faces=[],segments=36,tip=project(end,y,z);
      function rim(x,r){return Array.from({length:segments},(_,k)=>project(x,y+r*Math.cos(k*tau/segments),z+r*Math.sin(k*tau/segments)));}
      function face(points,shade){
        faces.push({points,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length,color:'hsl(34,68%,'+shade+'%)'});
      }
      const radius=Math.min(9,Math.abs(end-neck)*.45);
      const back=rim(start,.4*radius),shaft=rim(neck,.4*radius),cone=rim(neck,radius);
      face(back,38);face(cone,36);
      for(let k=0;k<segments;k++){
        const j=(k+1)%segments,a=(k+.5)*tau/segments;
        const ny=Math.cos(a),nz=Math.sin(a);
        const light=ny*(basis[1][1]*.8-basis[1][0]*.35)+nz*(basis[2][1]*.8-basis[2][0]*.35);
        face([back[k],back[j],shaft[j],shaft[k]],49+18*light);
        face([cone[k],cone[j],tip],50+15*light);
      }
      faces.sort((a,b)=>a.depth-b.depth).forEach(f=>path(f.points,f.color,f.color,.32));
      return {points:faces.flatMap(f=>f.points),anchor:project(center,y,z)};
    }
    const frac=x=>x-Math.floor(x);
    function knot(i,k){return [0,1,2].map(j=>2*frac(Math.sin(i*71.7+k*19.3+j*41.1)*4783.13)-1);}
    function thermal(t,k){const a=Math.floor(t),v=knot(a,k),u=knot(a+1,k);return v.map((x,i)=>x+(u[i]-x)*(t-a));}
    function paint(){
      const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
      const px=Math.min(devicePixelRatio||1,2);
      const W=Math.max(1,Math.round(box.width*px)),H=Math.max(1,Math.round(box.height*px));
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      ctx.clearRect(0,0,W,H);const zoom=Math.min(W/970,H/520);ctx.setTransform(zoom,0,0,zoom,(W-970*zoom)/2,(H-520*zoom)/2);
      ctx.clearRect(-1000,-1000,3000,3000);
      const micro=step<2,m=model(),L=micro?305:120+lengthCm*20,R=micro?120:55*Math.sqrt(state.section),items=[];
      const copperExtension=120;
      const spacing=micro?72:43;
      if(!micro){
        const axis=basis[0],extent=c=>(L+copperExtension)*Math.abs(c)+(R+42)*Math.sqrt(Math.max(0,1-c*c));
        const scale=Math.min(step===4?1.55:1.49,(W/zoom/2-18)/extent(axis[0]),(H/zoom/2-20)/extent(axis[1]));
        ctx.translate(485,261);ctx.scale(scale,scale);ctx.translate(-485,-261);
      }
      function ring(x,r){return Array.from({length:64},(_,i)=>project(x,r*Math.cos(i*tau/64),r*Math.sin(i*tau/64)));}
      function layer(points,fill,stroke,width){items.push({d:points.reduce((a,p)=>a+p[2],0)/points.length,draw:()=>path([...points,points[0]],fill,stroke,width)});}
      const frontCopper=[];
      const cutY=-spacing*7/6-1.8;
      if(!micro){
        const cutAngle=Math.acos(cutY/R),direction=Math.atan2(basis[2][2],basis[1][2]);
        function arc(x,start,end){
          const n=Math.max(1,Math.ceil((end-start)*28));
          return Array.from({length:n+1},(_,i)=>{
            const a=start+(end-start)*i/n;
            return project(x,R*Math.cos(a),R*Math.sin(a));
          });
        }
        const tangent=direction-Math.PI/2;
        const crossStart=project(0,R*Math.cos(tangent),R*Math.sin(tangent));
        const crossEnd=project(0,-R*Math.cos(tangent),-R*Math.sin(tangent));
        const finish=ctx.createLinearGradient(...crossStart.slice(0,2),...crossEnd.slice(0,2));
        for(const [at,color] of [[0,'#714531'],[.14,'#ad7451'],[.31,'#dfad85'],[.42,'#efc29a'],[.65,'#bf8864'],[1,'#8a583e']])finish.addColorStop(at,color);
        // Intersect the wall with the visible half circle and draw each continuous strip once.
        function wall(x0,x1,start,end){
          for(let k=-1;k<=2;k++){
            const a=Math.max(start,tangent+k*tau),b=Math.min(end,tangent+Math.PI+k*tau);
            if(b>a)path([...arc(x0,a,b),...arc(x1,a,b).reverse()],finish);
          }
        }
        function stock(sign){
          const inner=sign*L,outer=sign*(L+copperExtension);
          wall(inner,outer,0,tau);
          const x=basis[0][2]*sign>=0?outer:inner;
          path(ring(x,R),x===outer?'#bc8d6d':'#c39e81');
        }
        const nearSign=basis[0][2]>=0?1:-1;
        stock(-nearSign);
        const lip=Math.sqrt(R*R-cutY*cutY);
        if(basis[1][2]>=0)path([project(-L,cutY,-lip),project(L,cutY,-lip),project(L,cutY,lip),project(-L,cutY,lip)],'#d8b79b');
        frontCopper.push(()=>wall(-L,L,cutAngle,tau-cutAngle),()=>stock(nearSign));
        // Clip particles, including their apparent radii, to the exposed cylindrical segment.
        const points=[...arc(-L,-cutAngle,cutAngle),...arc(L,-cutAngle,cutAngle)].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
        function halfHull(vertices){
          const hull=[];
          for(const p of vertices){
            while(hull.length>=2){
              const a=hull.at(-2),b=hull.at(-1);
              if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
              hull.pop();
            }
            hull.push(p);
          }
          hull.pop();return hull;
        }
        const boundary=[...halfHull(points),...halfHull(points.reverse())];
        ctx.save();ctx.beginPath();boundary.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
        if(step!==4)for(const x of [-L,L])layer(ring(x,R),null,'rgba(37,105,102,.85)',2);
        if(step>=4){
          const gate=-L*.25;
          layer(ring(gate,R),'rgba(207,65,128,.055)','#bd4b82',1.65);
          // Parallel chords clipped to the circular measuring plane, in model coordinates.
          for(let h=-.8;h<1;h+=.24){
            const u=h*R/Math.SQRT2,v=R*Math.sqrt(1-h*h)/Math.SQRT2;
            layer([project(gate,u-v,u+v),project(gate,u+v,u-v)],null,'rgba(181,49,111,.32)',.95);
          }
        }
      }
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
          const p=site(i,j,k),radius=micro?3.4:2.8;
          const link=end=>items.push({d:(p[2]+end[2])/2-.1,draw:()=>path([p,end],null,step>=4?'rgba(143,130,157,.10)':'rgba(143,130,157,.23)',1)});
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
            ctx.save();if(step>=4)ctx.globalAlpha=.40;const eq=project(i*spacing,j*dy,k*spacing);ctx.beginPath();ctx.arc(eq[0],eq[1],1.4,0,tau);ctx.fillStyle="rgba(169,154,185,.28)";ctx.fill();ctx.beginPath();ctx.arc(p[0],p[1],radius+2,0,tau);ctx.strokeStyle='rgba(110,98,133,.32)';ctx.lineWidth=.9;ctx.stroke();
            sphere(p,radius,'ion');ctx.restore();
          }});
        }
      }
      const count=micro?13:Math.max(14,Math.round(state.section*lengthCm*1.55));
      function carrier(t,k,travel){
        const off=thermal(t*1.9,k+1),a=k*2.39996,r=R*.76*Math.sqrt(frac(k*.618+.13));
        return [2*L*(frac(.5+k*.75488-travel/(2*L)+off[0]*(micro?25:5)/(2*L))-.5),r*Math.cos(a)+off[1]*(micro?26:6),r*Math.sin(a)+off[2]*(micro?23:5)];
      }
      for(let k=0;k<count;k++){
        const xyz=carrier(elapsed,k,drift),gate=-L*.25,delta=xyz[0]-gate;
        const portal=step>=4,near=portal?Math.max(0,1-Math.abs(delta)/32):0;
        const sign=delta>=0?1:-1;
        // A flash is temporal. All contact marks lie on the single x=gate plane.
        const prior=portal&&near?carrier(elapsed-crossingFlashSeconds,k,drift-crossingFlashSeconds*m.E*5):xyz;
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
            for(let n=10;n>=0;n--){
              const t=n*.048,old=carrier(elapsed-t,k,drift-t*m.E*5);
              if(Math.abs(old[0]-xyz[0])>L||portal&&(old[0]-gate)*sign<0)continue;
              pts.push(project(...old));
            }
            items.push({d:p[2]-.1,draw:()=>path(pts,null,k===0?'rgba(185,121,57,.72)':'rgba(185,121,57,.18)',k===0?2:1.25)});
          }
          items.push({d:p[2],draw:()=>{
            const size=r*(1-.58*near*near);
            sphere(p,size,'electron');
            if(k===0){ctx.beginPath();ctx.arc(p[0],p[1],size+2.2,0,tau);ctx.strokeStyle='#126bc3';ctx.lineWidth=1;ctx.stroke();}
          }});
        }
        if(k===0&&micro){
          if(step&&m.E){const tip=project(xyz[0]-52*Math.sign(m.E)-6*m.E,xyz[1],xyz[2]);items.push({d:1000,draw:()=>arrow(p,tip,'#286aa4')});}
        }
      }
      items.sort((a,b)=>a.d-b.d).forEach(obj=>obj.draw());
      if(!micro){ctx.restore();frontCopper.forEach(draw=>draw());}
      if(!micro){
        const a=project(-L,0,0),b=project(L,0,0),dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
        const tx=length>.01?dx/length:1,ty=length>.01?dy/length:0;
        const sign=tx>=0?1:-1,nx=-ty*sign,ny=tx*sign;
        const offset=(p,h)=>[p[0]+nx*h,p[1]+ny*h];
        const center=[(a[0]+b[0])/2,(a[1]+b[1])/2],margin=R+18;
        const moveLabel=(id,p)=>{
          const label=el(id),tr=ctx.getTransform();
          const halfW=(label.offsetWidth||0)/(2*(canvas.clientWidth||W)),halfH=(label.offsetHeight||0)/(2*(canvas.clientHeight||H));
          label.style.left=100*Math.max(halfW,Math.min(1-halfW,(tr.a*p[0]+tr.e)/W))+'%';
          label.style.top=100*Math.max(halfH,Math.min(1-halfH,(tr.d*p[1]+tr.f)/H))+'%';
        };
        if(step!==4)for(const [point,id,direction] of [[a,'pointA',-1],[b,'pointB',1]]){
          const mark=offset(point,margin);
          path([offset(point,R-4),mark],null,'#487673',1.5);
          ctx.beginPath();ctx.arc(mark[0],mark[1],3.4,0,tau);ctx.fillStyle='#286463';ctx.fill();
          moveLabel(id,[mark[0]+direction*tx*13,mark[1]+direction*ty*13]);
        }
        if(step!==4)path([offset(a,margin),offset(b,margin)],null,'#487673',1.6);
        let fieldLabel=offset(center,-margin-30);
        if(m.E){
          const y=-margin*(nx*basis[1][0]-ny*basis[1][1]),z=-margin*(nx*basis[2][0]-ny*basis[2][1]);
          const {points,anchor}=fieldArrow(0,2*L,m.E,y,z), tr=ctx.getTransform();
          const tag=el('fieldMark'), sx=Math.abs(tr.a)*(canvas.clientWidth||W)/W, sy=Math.abs(tr.d)*(canvas.clientHeight||H)/H;
          const extent=Math.max(...points.map(p=>(anchor[0]-p[0])*nx+(anchor[1]-p[1])*ny));
          const halfLabel=(Math.abs(nx)*tag.offsetWidth/Math.max(.01,sx)+Math.abs(ny)*tag.offsetHeight/Math.max(.01,sy))/2;
          const gap=8/Math.max(.01,Math.min(sx,sy));
          fieldLabel=offset(anchor,-extent-halfLabel-gap);
        }
        moveLabel('fieldMark',fieldLabel);
        moveLabel('voltageMark',offset(center,margin+23));
      }else if(m.E){fieldArrow(-L*.45,L*.7,m.E,R+40,0);}
    }
    function update(){
      const m=model(),v=(name,tex)=>result(name,tex),Q=(x,u,d)=>quantity(x,u,d);
      el('voltageMarks').hidden=step<2;
      if(!el('voltageMarks').hidden){
        for(const id of ['pointA','pointB','voltageMark'])el(id).hidden=step===4;
        el('pointA').innerHTML=math('A');el('pointB').innerHTML=math('B');
        el('fieldMark').innerHTML=math('E='+Q(m.E,'V/m'));
        el('voltageMark').innerHTML=step===3||step===5?math('U_{AB}=E\\ell='+Q(m.E,'V/m')+'\\cdot '+Q(lengthCm/100,'m')+'='+Q(m.U,'V')):math('\\ell='+Q(lengthCm,'cm')+(step===2?'\\quad V=S\\ell':''));
      }
      const read=[
        [v('Průměrný drift','v_{\\mathrm d}=0')],
        [v('Síla na záporný náboj','\\mathbf F=-q\\mathbf E'),v('Práce pole','\\mathrm dW=\\mathbf F\\cdot\\mathrm d\\mathbf s'),v('Okamžitý výkon','\\mathrm dW/\\mathrm dt=\\mathbf F\\cdot\\mathbf v'),v('Velikost síly','F=q|E|='+Q(m.force*1e18,'aN',3)),v('Velikost driftové rychlosti','|v_{\\mathrm d}|='+Q(Math.abs(m.vd)*1000,'mm/s',3)),v('Výkon na elektron','p_1=F|v_{\\mathrm d}|='+Q(m.p1*1e21,'zW',3))],
        [v('Objem mezi řezy A a B','V=S\\ell='+Q(state.section*lengthCm*10,'mm^3')),v('Volné elektrony v tomto objemu','N=nV='+fmt(m.N/1e20)+'\\cdot10^{20}'),v('Výkon na jeden elektron','p_1='+Q(m.p1*1e21,'zW',3)),v('Součet výkonů v elementu','P_{AB}=Np_1='+Q(m.N*m.p1,'W'))],
        [v('Délka úseku','\\ell='+Q(lengthCm,'cm')),v('Práce na elektron','W=q|E|\\ell='+Q(q*Math.abs(m.U)*1e21,'zJ',2)),v('Práce na náboj','U='+Q(m.U,'V'))],
        [v('Náboj přenesený přes bránu','\\Delta Q='+Q(m.I*state.interval,'C')),v('Proud průřezem','I=\\Delta Q/\\Delta t='+Q(m.I,'A'))],
        [v('První závorka','E\\ell='+Q(m.U,'V')),v('Druhá závorka','nqSv_{\\mathrm d}='+Q(m.I,'A')),v('Výkon','P=UI='+Q(m.U*m.I,'W'))]
      ];el('readouts').innerHTML=read[step].join('');
      for(const id of Object.keys(state)){const out=el('out-'+id);if(out)out.innerHTML=math(Q(state[id],inputs[id][5]));}
      paint();
    }
    const questions=['Sledujte stopu vybraného elektronu.','Zesilte pole a sledujte sílu, driftovou rychlost a výkon na elektron.','Zvětšete průřez a sledujte počet elektronů v úseku.','Zesilte pole v úseku pevné délky.','Prodlužte dobu průchodu při stejném poli.','Při stejném poli zdvojnásobte průřez.'];
    function select(index){
      step=index;const [,title,question,tex]=stages[index];
      el('passage').hidden=step!==4;if(step===4)preparePassage();
      el('sceneTitle').textContent=title;el('question').textContent=question;el('relation').innerHTML=math(tex);
      el('chapters').innerHTML=stages.map(([label],i)=>`<button data-step="${i}" ${i===index?'aria-current="step"':''}>${label}</button>`).join('');
      el('backStep').disabled=!step;el('nextStep').disabled=step===stages.length-1;
      const ids=[[],['field'],['section'],['field'],['field','section','interval'],['field','section']][step];
      el('params').hidden=!ids.length;el('params').innerHTML=ids.map(id=>{const [label,min,max,inc]=inputs[id];return `<label>${label}<output id="out-${id}"></output><input data-id="${id}" type="range" min="${min}" max="${max}" step="${inc}" value="${state[id]}"></label>`;}).join('');
      for(const input of el('params').querySelectorAll?.('input')||[])markRange(input,powerStops[input.dataset.id]);
      const key=step<2?'Modře elektron a jeho stopa · fialově ionty':step===4?'Růžově měřicí průřez · kroužkem sledovaný elektron':step===5?'Růžově měřicí průřez':'Modře elektrony · fialově ionty';
      el('legend').innerHTML=`<span>${key}</span>${step>0?'<span>'+math('\\mathbf E')+' směr pole (okrově)</span>':''}`;
      if(step===1)el('legend').lastElementChild.innerHTML=math('\\mathbf E')+' pole (okrově) · '+math('\\mathbf F')+' síla (modře)';
      el('legend').insertAdjacentHTML('beforeend','<span>Tažením otáčejte</span>');el('sceneTitle').title=questions[step];update();
    }
    function preparePassage(){
      const L=120+lengthCm*20;
      // Place the already highlighted carrier just upstream, retaining its transverse coordinates.
      drift=L*.25-25*Math.sign(state.field)+thermal(elapsed*1.9,1)[0]*5;
    }
    el('passage').onclick=()=>{preparePassage();if(!playing){playing=true;motion();}paint();};
    function tick(t){const dt=last?Math.min(.06,(t-last)/1000):0;last=t;elapsed+=dt;drift+=dt*model().E*5;paint();raf=requestAnimationFrame(tick);}
    function motion(){el('motion').textContent=playing?'Pozastavit':'Spustit pohyb';last=0;cancelAnimationFrame(raf);if(playing)raf=requestAnimationFrame(tick);}
    el('motion').onclick=()=>{playing=!playing;motion();};el('homeView').onclick=()=>{basis=homeBasis;paint();};
    el('chapters').onclick=e=>{if(e.target.dataset.step!==undefined)select(+e.target.dataset.step);};
    el('nextStep').onclick=()=>select(Math.min(stages.length-1,step+1));el('backStep').onclick=()=>select(Math.max(0,step-1));
    el('params').oninput=e=>{const id=e.target.dataset.id;snapRange(e.target,powerStops[id]);state[id]=+e.target.value;update();};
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
    canvas.onpointerdown=e=>{if(drag||e.button!==0)return;drag={id:e.pointerId,start:pointerPoint(e),basis};canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(drag?.id===e.pointerId)orbit(drag.start,pointerPoint(e),drag.basis);};
    canvas.onlostpointercapture=()=>{drag=null;};canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
    canvas.onkeydown=e=>{const move={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(move){e.preventDefault();orbit([0,0,1],trackball(...move),basis);}};
    const resize=new ResizeObserver(paint);resize.observe(canvas);window.HiFyzikoFusionDispose=()=>{resize.disconnect();cancelAnimationFrame(raf);};
    select(0);motion();return;
  }

  const rms=document.body.dataset.fusionPage==='em19-hodnoty';
  const steps=rms?['Rezistor','Energie','Stejný ohřev','Odmocnina','Obdélníky','Příklady']:['Proud','Přenesený náboj','Obdélník se stejnou plochou','Obdélníky','Integrál'];
  const period=.02,R=10,pi=Math.PI;
  const numStep=rms?4:3;
  let stage=0,dcFraction=.5,meanHeight=.25,playing=false;
  const quantities=rms?{sin:325,half:325,pulse:15,thy:28.3}:{positive:28.3,sin:28.3,half:28.3,pulse:15,thy:28.3};
  story(rms?String.raw`<h3>Proč obě půlvlny hřejí?</h3><p>Na ideálním rezistoru platí $i=u/R$. Posuňte čas do záporné půlvlny a odečtěte napětí a proud. Obě veličiny mění znaménko, jejich součin $p=ui=u^2/R=Ri^2$ zůstává kladný.</p>
<h3>Od výkonu k energii</h3><p>Projděte periodu. Za krátký čas $\mathrm dt$ přibude energie $p\,\mathrm dt$. Okrová plocha pod výkonem je jejich součet. Nastavte celou periodu a měňte stejnosměrný zdroj. Výška šrafovaného obdélníku je jeho stálý výkon. Při rovnosti ploch dodají oba zdroje stejnou energii témuž rezistoru.</p>
<h3>Odkud se vzaly tři operace?</h3><p>Z rovnosti energií $TU^2/R=\int_0^T u^2/R\,\mathrm dt$ se odpor vykrátí. Druhá mocnina pochází z výkonu, dělení periodou rozpočítává energii na jednotku času. Kladná odmocnina převádí kvadratický průměr zpět na napětí. Stejně pro proud z rovnosti $TRI^2=\int_0^T Ri^2\,\mathrm dt$.</p>
<h3>Ověřte definici na vzorcích</h3><p>Každý dílek má šířku $\Delta t=T/N$. Uprostřed dílku odečtěte okamžitou hodnotu a umocněte ji. Vynásobte ji šířkou, příspěvky sečtěte, vydělte periodou a odmocněte. Změňte počet obdélníků. U úzkého impulzu nebo poblíž zapálení tyristoru může hrubé dělení část průběhu minout. Jemnější dělení se blíží integrálu, chyba nemusí klesat v každém kroku.</p>
<h3>Sinus, impulz a tyristor</h3><p>Střední hodnota $\sin^2$ za periodu je $\tfrac12$, proto $325\,\mathrm V$ v amplitudě znamená přibližně $230\,\mathrm V$ efektivně. Impulz $15\,\mathrm V$ trvá devítinu periody a dává $5\,\mathrm V$. U jednocestného usměrnění zůstává polovina energie celé sinusovky. Při zapálení v $90^\circ$ zbude z celého sinusového proudu čtvrtina kvadratické plochy a polovina efektivní hodnoty. Pro jiný úhel určete plochu znovu.</p>`:
  String.raw`<h3>Který stálý proud přenese stejný náboj?</h3><p>Zvolte kladnou půlperiodu sinusového proudu. Za krátkou dobu $\mathrm dt$ projde průřezem náboj $\mathrm dQ=i(t)\,\mathrm dt$. Projděte prvních $10\,\mathrm{ms}$ a sledujte náboj v dolním grafu. Stálý proud za tutéž dobu přenese $I_{\text{stř}}\,\Delta t$. Nastavte ho tak, aby oba náboje byly stejné. Odtud plyne $I_{\text{stř}}=\Delta Q/\Delta t$.</p><h3>Co změní délka intervalu?</h3><p>Za kladnou půlperiodu vychází $2I_{\mathrm m}/\pi$. Přepněte na celou periodu: během druhé půlvlny projde stejný náboj opačným směrem. Výsledný přenesený náboj i střední proud za celou periodu jsou nulové. U jednocestně usměrněného proudu je druhá půlvlna nulová. Náboj z první půlvlny tedy dělíme celou periodou a dostáváme $I_{\mathrm m}/\pi$.</p><h3>Jak zjistíme náboj ze vzorků?</h3><p>Výška obdélníku je proud, šířka je doba. Jejich součin udává náboj přenesený během dílku. Rozdělte zvolenou dobu na dílky. Proud uprostřed každého dílku vynásobte jeho délkou. Plochy nad časovou osou přičtěte, plochy pod ní odečtěte. Součet udává výsledný náboj v coulombech. Zvětšujte počet obdélníků a porovnávejte výsledek s integrálem proudu.</p>`);
  el('story').insertAdjacentHTML('beforeend','<p>Tyristor napájí ideální odporovou zátěž. V kladné půlvlně začne vést při úhlu řízení '+math('\\alpha')+' a proud zanikne při průchodu nulou na jejím konci. Perioda je '+math(quantity(20,'ms'))+'.</p>');
  el('story').insertAdjacentHTML('beforeend','<p>Po změně proměnné na '+math('\\theta=2\\pi t/T')+' vede tyristor v intervalu '+math('\\alpha\\leq\\theta\\leq\\pi')+'. Pro '+(rms?'kvadratický průměr se počítá '+math('I^2=\\frac{I_{\\mathrm m}^2}{2\\pi}\\int_\\alpha^\\pi\\sin^2\\theta\\,\\mathrm d\\theta')+' a využije se '+math('\\sin^2\\theta=(1-\\cos 2\\theta)/2'):'střední proud se počítá '+math('I_{\\text{stř}}=\\frac{I_{\\mathrm m}}{2\\pi}\\int_\\alpha^\\pi\\sin\\theta\\,\\mathrm d\\theta')+' s primitivní funkcí '+math('-\\cos\\theta'))+'. Úhel do těchto vztahů dosazujte v radiánech.</p>');
  function model(mode,angle){
    const duration=mode==='positive'?period/2:period,omega=2*pi*duration/period;
    const A=quantities[mode],a=mode==='thy'?angle/360:0,b=mode==='pulse'?1/9:(mode==='sin'||mode==='positive')?1:.5;
    const sine=t=>Math.sin(omega*t);
    function active(t){return mode==='pulse'?A:A*sine(t);}
    function value(t){return t>=a&&t<b?active(t):0;}
    function area(end,square){
      const t=Math.max(a,Math.min(end,b));
      if(mode==='pulse')return duration*(square?A*A:A)*(t-a);
      return square?duration*A*A*((t-a)/2-(Math.sin(2*omega*t)-Math.sin(2*omega*a))/(4*omega)):
        duration*A*(Math.cos(omega*a)-Math.cos(omega*t))/omega;
    }
    return {A,a,b,active,value,area,duration};
  }
  function render(){
    const mode=el('wave').value,angle=+el('alpha').value,m=model(mode,angle),thy=mode==='thy';
    const T=m.duration,span=T/period;
    const unit=thy||!rms?'A':'V',v=thy||!rms?'i':'u',V=v.toUpperCase(),areaUnit='C',sqUnit=unit+'^2';
    const t=+el('cursor').value/100,N=+el('samples').value,bin=Math.min(N,+el('bin').value),dt=T/N,mid=(bin-.5)/N;
    const numeric=stage===numStep,mean=m.area(1,false)/T,ms=Math.max(0,m.area(1,true)/T),eff=Math.sqrt(ms);
    const factor=thy?R:1/R,dc=dcFraction*m.A;
    const symbol=V+'_{\\text{stř}}', average=rms?V:symbol;
    const sampled=Array.from({length:N},(_,k)=>{const y=m.value((k+.5)/N);return rms?y*y:y;});
    const sum=sampled.reduce((a,y)=>a+y*dt,0),approx=rms?Math.sqrt(sum/T):sum/T;
    const conclusion=!rms&&stage===4,compare=!rms&&(numeric||conclusion);
    const prefix=[[0,0]];
    if(compare){
      let accumulated=0;
      for(let k=0;k<N;k++){
        const right=Math.min((k+1)/N,t);
        if(right<=k/N)break;
        accumulated+=sampled[k]*T*(right-k/N);
        prefix.push([right,accumulated]);
      }
    }
    const Q=(x,u,d=3)=>quantity(Math.abs(x)<1e-11?0:x,u,d);
    const exact=rms?eff:mean,msTex='\\frac1T\\int_0^T '+v+'^2(t)\\,\\mathrm dt';
    const forms=rms?[
      [ 'Co se děje v záporné půlvlně?',thy?'p(t)=Ri^2(t)':'p(t)=u(t)i(t)=u^2(t)/R'],
      ['Kolik energie přibylo do kurzoru?','W(t)=\\int_0^t p(\\tau)\\,\\mathrm d\\tau'],
      ['Jak vysoký obdélník má stejnou plochu?',thy?'RI^2T=\\int_0^T Ri^2\\,\\mathrm dt':'\\frac{U^2}{R}T=\\int_0^T\\frac{u^2}{R}\\,\\mathrm dt'],
      ['Jak z energie získáme efektivní hodnotu?',V+'^2='+msTex],
      ['Jak výpočet probíhá po vzorcích?',V+'\\approx\\sqrt{\\frac{1}{T}\\sum_{k=1}^{N}'+v+'_k^2\\Delta t}'],
      ['Jak závisí výsledek na době vedení?',V+'=\\sqrt{'+msTex+'}']
    ]:[
      ['Který stálý proud přenese stejný náboj?', 'I_{\\text{stř}}\\,D=Q(D)'],
      ['Kolik náboje prošlo od začátku?', 'Q(t)=\\int_0^t i(\\tau)\\,\\mathrm d\\tau'],
      ['Jaký stálý proud přenese stejný náboj?',symbol+'D=Q(D)'],
      ['Kolik náboje projde během dílku?', 'Q(D)\\approx\\sum_{k=1}^{N}i_k\\Delta t'],
      ['Jak získáme střední proud?',symbol+'=Q(D)/D']
    ];
    el('question').textContent=forms[stage][0];el('relation').innerHTML=math(forms[stage][1]);
    el('numeric').hidden=!numeric&&!conclusion;el('dcControls').hidden=stage!==2;
    el('sampleCount').innerHTML=math('N='+N);
    if(!rms){
      el('binControl').hidden=!numeric;
      el('dcOut').innerHTML=math(Q(meanHeight*m.A,unit));
      el('meanPanels').dataset.stage=stage;
      const actions=[
        'D je zvolená doba. Posouvejte čas a sledujte, jak proud v horním grafu mění náboj v dolním.',
        'Kladný proud přenáší náboj jedním směrem, záporný opačným. Dolní graf sčítá oba příspěvky.',
        'Nastavte stálý proud tak, aby se na konci intervalu obě křivky náboje setkaly.',
        'Výška obdélníku je proud, šířka je doba. Jejich součin udává náboj přenesený během dílku.',
        t<1?'Projděte interval až do konce. Modrá křivka sčítá náboj po dílcích, okrová ukazuje přesný integrál.':'Náboj na konci intervalu vydělte dobou D. Dostanete stálý proud se stejným přenosem náboje.'
      ];
      el('stageAction').textContent=actions[stage];
    }
    el('alphaControl').hidden=!thy;el('angle').innerHTML=math(angle+'^\\circ');
    el('bin').max=N;el('bin').value=bin;el('binNo').innerHTML=math('k='+bin);el('time').innerHTML=math(Q(t*T*1000,'ms'));if(rms)el('dcOut').innerHTML=math(Q(dc,unit));
    function wavePoints(fn,stop=1){
      const pts=[[0,0]],b=Math.min(stop,m.b);
      if(stop>=m.a&&b>m.a){
        pts.push([m.a,0]);const count=Math.max(1,Math.ceil((b-m.a)*180));
        for(let j=0;j<=count;j++){const x=m.a+(b-m.a)*j/count;pts.push([x,fn(m.active(x))]);}
        if(stop>=m.b)pts.push([m.b,0]);
      }
      if(stop>=m.b||stop<m.a)pts.push([stop,0]);return pts;
    }
    const signal=y=>y,power=y=>y*y*factor,square=y=>y*y;
    function plot(id,settings){
      const {curve,scale,min=0,label,units,fill=false,rects=false,reference,dcBox=false,pin}=settings;
      const bottom=180,tight=document.documentElement.hasAttribute('data-compact-lesson'),compact=rms&&(document.documentElement.hasAttribute('data-compact-lesson')||(Number.isFinite(globalThis.innerWidth)&&(globalThis.innerWidth<=1440||globalThis.innerHeight<=800))),left=compact?136:82,plotWidth=860-left;
      el(id).setAttribute?.('viewBox','0 0 900 '+(bottom+(tight?51:45)));
      const x=t=>left+plotWidth*t*span,y=v=>bottom-(v-min)*(bottom-34)/(scale-min);
      const pts=arr=>arr.map(([t,v])=>`${x(t).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
      const text=(px,py,tex,width=88,tick=false)=>`<foreignObject x="${px}" y="${py}" width="${width}" height="29"><div xmlns="http://www.w3.org/1999/xhtml" class="axis-label${tick&&compact?' rms-y-tick':''}">${math(tex)}</div></foreignObject>`;
      const c=id==='signal'?'#116d86':'#a05b1c';
      const grid=Array.from({length:21},(_,k)=>`<path d="M${x(k/20/span)} 23V${bottom+1}" stroke="${k%5?'#e4ebe7':'#c9d5cf'}"/>`).join('');
      const ticks=[min,(min+scale)/2,scale].map(z=>`<path d="M${left-2} ${y(z)}H860" stroke="#c9d5cf"/>${text(0,y(z)-10,fmt(z,3),compact?left-13:70,true)}`).join('');
      const baseArea=rms?shadeWaveTrace('rms-'+id,c,pts(curve),x(0),x(1),y(0),bottom-21):'<polygon points="'+pts([[0,0],...curve,[1,0]])+'" fill="url(#wash-'+id+')"/>';
      let shapes='';
      if(fill){const until=wavePoints(settings.fn,t),parts=mode==='positive'?[until]:[until.filter(p=>p[0]<=.5),until.filter(p=>p[0]>.5)];if(mode!=='positive'&&t>.5&&m.b>=.5){parts[0].push([.5,0]);parts[1].unshift([.5,0]);}
        for(const [i,part] of parts.entries())if(part.length)shapes+=`<polygon points="${pts([[part[0][0],0],...part,[part.at(-1)[0],0]])}" fill="${id==='signal'&&i?'#a478d0':id==='signal'?'#389bb7':'#bf803c'}" opacity="${rms?.20:.68}"/>`;
      }
      if(dcBox&&reference!==undefined)shapes+=`<rect x="${left}" y="${Math.min(y(0),y(reference))}" width="${plotWidth*span*(rms?t:1)}" height="${Math.abs(y(0)-y(reference))}" fill="url(#hatch-${id})"/>`;
      let selectedSample='';
      if(rects){
        const width=x(1/N)-x(0),edge=Math.min(1.35,width*.28);
        sampled.forEach((value,k)=>{
          const left=x(k/N),level=y(value),top=Math.min(level,y(0)),height=Math.max(1,Math.abs(level-y(0)));
          const fill=k%2?'#abd1ce':'#79b6b5';
          shapes+=`<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="${fill}" fill-opacity=".8" stroke="#326f76" stroke-width="${edge}"/>`;
          if(k===bin-1){
            const mid=left+width/2;
            selectedSample=`<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="#edaa42" fill-opacity=".8" stroke="#78450f" stroke-width="${Math.min(2.2,width*.55)}"/><circle cx="${mid}" cy="${level}" r="4" fill="#78450f" stroke="#fff" stroke-width="1.4"/>`;
          }
        });
      }
      const ghost=thy&&id==='signal'?`<polyline points="${pts(Array.from({length:161},(_,k)=>[k/160,m.A*Math.sin(2*pi*k/160)]))}" fill="none" stroke="#929caa" stroke-dasharray="3 5"/>`:'';
      const trigger=thy?`<path d="M${x(m.a)} 23V${bottom+2}" stroke="#906633" stroke-dasharray="4 4"/>${text(Math.max(144,x(m.a)-33),0,'\\alpha='+angle+'^\\circ',80)}`:'';
      const guide=reference===undefined?'':`<path d="M${left} ${y(reference)}H${x(1)}" stroke="#20735c" stroke-width="2" stroke-dasharray="7 4"/>`;
      el(id).innerHTML=`<defs><linearGradient id="wash-${id}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".30"/><stop offset="1" stop-color="${c}" stop-opacity=".035"/></linearGradient><pattern id="hatch-${id}" width="8" height="8" patternTransform="rotate(38)" patternUnits="userSpaceOnUse"><path d="M0 0v8" stroke="#7ccab4" stroke-width="2"/></pattern></defs><rect x="${left}" y="22" width="${plotWidth}" height="${bottom-21}" fill="#fcfdf9"/>${grid}${ticks}${baseArea}${shapes}${ghost}${trigger}<path d="M${left} 22V${bottom+1}M${left} ${y(0)}H867" fill="none" stroke="#7999ac"/><polyline points="${pts(curve)}" fill="none" stroke="${c}" stroke-width="9" opacity=".12" stroke-linejoin="round"/><polyline points="${pts(curve)}" fill="none" stroke="${c}" stroke-width="3"/>${guide}<path d="M${x(t)} 23V${bottom+2}" stroke="#abc2cc" stroke-dasharray="3 4"/><circle cx="${x(t)}" cy="${y(pin)}" r="4" fill="${c}"/>${selectedSample}${text(10,1,label+'\\,/\\,\\mathrm{'+units+'}',130)}${[0,5,10,15,20].map(ms=>text(x(ms/20/span)-24,bottom+6,fmt(ms),48)).join('')}${text(822,bottom+(tight?29:22),'t\\,/\\,\\mathrm{ms}',76)}`;
    }
    el('signalTitle').textContent=thy?'Proud tyristorem':rms?'Napětí na rezistoru':'Proud procházející průřezem';
    el('signalKey').textContent=thy?'Tečkovaně sinus před řízením':'';
    const signalScale=rms?m.A:quantities.sin;
    const signalMin=rms&&mode==='pulse'?0:-signalScale;
    plot('signal',{curve:wavePoints(signal),scale:signalScale,min:signalMin,label:v,units:unit,fill:!rms&&stage>0&&!numeric,fn:signal,rects:!rms&&numeric,reference:!rms&&stage>=2?(stage===2?meanHeight*m.A:mean):undefined,dcBox:!rms&&stage===2,pin:m.value(t)});
    if(rms){
      const squared=stage>=3,fn=squared?square:power;
      el('lowerTitle').textContent=squared?'Druhá mocnina průběhu':'Okamžitý výkon v rezistoru';
      el('lowerKey').textContent=compare?'Okrově přesná plocha · modře součet do kurzoru':stage===2?'Šrafovaně stejnosměrný výkon':numeric?'Zvýrazněný obdélník obsahuje vybraný vzorek':squared?'Čárkovaně kvadratický průměr':'';
      plot('power',{curve:wavePoints(fn),scale:fn(m.A),label:squared?v+'^2':'p',units:squared?sqUnit:'W',fn,fill:stage>0&&!numeric,rects:numeric,reference:stage===2?dc*dc*factor:squared?ms:undefined,dcBox:stage===2,pin:fn(m.value(t))});
    }else{
      el('lowerTitle').textContent='Výsledný přenesený náboj';
      el('lowerKey').textContent=stage===2?'Čárkovaně náboj přenesený stálým proudem':'';
      const curve=Array.from({length:181},(_,i)=>[i/180,m.area(i/180,false)]);
      const scale=signalScale*period;
      plot('power',{curve,scale,label:'Q',units:areaUnit,pin:m.area(t,false)});
      if(compare){
        const points=prefix.map(([u,a])=>(82+778*span*u).toFixed(2)+','+(180-146*a/scale).toFixed(2)).join(' ');
        const [u,a]=prefix.at(-1);
        el('power').insertAdjacentHTML('beforeend','<polyline points="'+points+'" fill="none" stroke="#216e98" stroke-width="2" stroke-dasharray="5 4"/><circle cx="'+(82+778*span*u)+'" cy="'+(180-146*a/scale)+'" r="4" fill="#216e98"/>');
      }
      if(stage===2)el('power').insertAdjacentHTML('beforeend',`<path d="M82 180L${82+778*span} ${180-meanHeight*m.A*T*146/scale}" stroke="#20735c" stroke-width="2" stroke-dasharray="7 4"/>`);
    }
    const lines=[],add=(name,tex)=>lines.push(result(name,tex));
    if(numeric){
      add('Šířka a střed dílku','\\Delta t='+Q(dt*1000,'ms')+',\\ t_k='+Q(mid*T*1000,'ms'));
      add('Výška vybraného obdélníku', (rms?v+'_k^2':v+'_k')+'='+Q(sampled[bin-1],rms?sqUnit:unit));
      const term=rms?v+'_k^2':v+'_k',areaU=rms?sqUnit+'\\,s':areaUnit;
      add(rms?'Plocha vybraného obdélníku':'Náboj za vybraný dílek',term+'\\Delta t='+Q(sampled[bin-1]*dt,areaU,5));
      add(rms?'Součet ploch pod druhou mocninou':'Součet ploch obdélníků · výsledný náboj',(rms?'':'Q_N=')+'\\sum_{k=1}^{N}'+term+'\\Delta t='+Q(sum,areaU,5));
      add(rms?'Efektivní hodnota ze vzorků':'Střední proud ze vzorků',average+'\\approx'+Q(approx,unit,4));add(rms?'Efektivní hodnota z integrálu':'Střední proud z integrálu',average+'='+Q(exact,unit,4));
    }else if(conclusion){
      add('Doba a počet dílků','D='+Q(T*1000,'ms')+',\\quad N='+N);
      add('Náboj ze vzorků do kurzoru','Q_N(t)='+Q(prefix.at(-1)[1],areaUnit,5));
      add('Přesný náboj do kurzoru','Q(t)='+Q(m.area(t,false),areaUnit,5));
      add('Limita součtu','Q(D)=\\lim_{N\\to\\infty}\\sum i_k\\Delta t');
      if(t===1){
        const evaluation={positive:'2I_{\\mathrm m}/\\pi',sin:'0',half:'I_{\\mathrm m}/\\pi',pulse:'I_{\\mathrm m}/9',thy:'I_{\\mathrm m}(1+\\cos\\alpha)/(2\\pi)'};
        add('Pro zvolený průběh',symbol+'='+evaluation[mode]);
        add('Náboj dělený dobou',symbol+'=\\frac{'+Q(mean*T,areaUnit,4)+'}{'+Q(T,'s')+'}\\approx '+Q(mean,unit,4));
      }
    }else if(!rms&&stage===2){
      const testCharge=meanHeight*m.A*T;
      add('Zvolená doba','D='+Q(T*1000,'ms'));
      add('Náboj proměnného proudu','Q(D)='+Q(mean*T,areaUnit,4));
      add('Náboj stálého proudu','I_0 D='+Q(testCharge,areaUnit,4));
      add('Rozdíl nábojů','I_0 D-Q(D)='+Q(testCharge-mean*T,areaUnit,4));
    }else if(!rms){
      add('Zvolená doba','D='+Q(T*1000,'ms'));
      add('Okamžitý proud','i(t)='+Q(m.value(t),unit));
      add('Náboj do kurzoru','Q(t)='+Q(m.area(t,false),areaUnit,4));
    }else if(stage===0){
      const val=m.value(t);add('Napětí','u='+Q(thy?val*R:val,'V'));add('Proud','i='+Q(thy?val:val/R,'A'));add('Součin','p=ui='+Q(power(val),'W'));
    }else if(stage<=2){
      add('Energie průběhu do kurzoru','W='+Q(factor*m.area(t,true),'J'));
      if(stage===2)add('Energie stejnosměrného zdroje','W_{\\mathrm{DC}}='+Q(dc*dc*factor*T*t,'J'));
      add('Střední výkon za periodu','P=W(T)/T='+Q(ms*factor,'W'));
    }else{
      add('Umocnit a zprůměrovat',V+'^2='+Q(ms,sqUnit));add('Kladná odmocnina',V+'=\\sqrt{'+fmt(ms)+'}\\,\\mathrm{'+unit+'}='+Q(eff,unit));
      if(stage===5){
        const formula={sin:V+'='+V+'_{\\mathrm m}/\\sqrt2',half:V+'='+V+'_{\\mathrm m}/2',pulse:V+'='+V+'_{\\mathrm m}/\\sqrt9',thy:'I=I_{\\mathrm m}\\sqrt{\\frac{\\pi-\\alpha+\\sin(2\\alpha)/2}{4\\pi}}'};
        add(thy?'Úhel ve vztahu v radiánech':'Z průběhu za periodu',formula[mode]);if(thy&&angle===90)add('Čtvrtina kvadratické plochy','I=I_{\\mathrm m}/\\sqrt8');
      }
    }
    el('readouts').toggleAttribute('data-sampled',numeric);
    el('readouts').innerHTML=lines.join('');
    for(const id of ['alpha','cursor','dc','samples','bin'])markRange(el(id),targets(id));
  }
  function stop(){playing=false;cancelAnimationFrame(raf);el('sweep').textContent=rms?'Projít periodu':'Projít interval';}
  function select(i){
    stop();stage=i;if(stage===2)el('cursor').value=100;
    if(!rms&&stage===4){el('cursor').value=0;el('sweep').textContent='Projít integrál';}
    el('chapters').innerHTML=steps.map((s,k)=>`<button data-step="${k}" ${k===stage?'aria-current="step"':''}>${s}</button>`).join('');
    el('backStep').disabled=!i;el('nextStep').disabled=i===steps.length-1;render();
  }
  el('chapters').onclick=e=>{if(e.target.dataset.step!==undefined)select(+e.target.dataset.step);};
  el('backStep').onclick=()=>select(Math.max(0,stage-1));el('nextStep').onclick=()=>select(Math.min(steps.length-1,stage+1));
  el('wave').onchange=()=>{dcFraction=.5;meanHeight=.25;el('dc').value=rms?500:250;render();};
  function targets(id){
    const mode=el('wave').value,m=model(mode,+el('alpha').value),T=m.duration,N=+el('samples').value;
    switch(id){
      case 'alpha':return [0,30,45,60,90,120,135,150,180];
      case 'cursor':return [0,25,50,75,100,m.a*100,m.b*100];
      case 'samples':return [1,4,8,9,12,16,32,64,128,256];
      case 'bin':return [1,N,Math.ceil(N/2),Math.max(1,Math.ceil(N*m.a)),Math.max(1,Math.ceil(N*m.b))];
      case 'dc':return [0,250,500,750,1000,1000*(rms?Math.sqrt(Math.max(0,m.area(1,true))/T):m.area(1,false)/T)/m.A];
    }
  }
  for(const id of ['cursor','dc']){
    const input=el(id);input.step='any';
    input.onkeydown=e=>{
      const sign={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!sign)return;
      e.preventDefault();input.value=Math.max(0,Math.min(+input.max,+input.value+sign));input.oninput();
    };
  }
  for(const id of ['alpha','samples','bin'])el(id).oninput=()=>{if(el(id).type==='range')snapRange(el(id),targets(id));render();};
  el('dc').oninput=()=>{snapRange(el('dc'),targets('dc'));if(rms)dcFraction=+el('dc').value/1000;else meanHeight=+el('dc').value/1000;render();};
  el('match').onclick=()=>{const m=model(el('wave').value,+el('alpha').value),T=m.duration;if(rms){dcFraction=Math.sqrt(Math.max(0,m.area(1,true))/T)/m.A;el('dc').value=dcFraction*1000;}else{meanHeight=m.area(1,false)/(T*m.A);el('dc').value=meanHeight*1000;}render();};
  el('cursor').oninput=()=>{snapRange(el('cursor'),targets('cursor'));stop();render();};el('sweep').onclick=()=>{
    if(playing){stop();return;}playing=true;el('sweep').textContent='Pozastavit';const start=performance.now(),from=+el('cursor').value%100;let last=-1;
    function tick(now){const k=Math.min(100,from+Math.floor((now-start)/65));if(k!==last){el('cursor').value=k;last=k;render();}if(k===100)stop();else raf=requestAnimationFrame(tick);}raf=requestAnimationFrame(tick);
  };
  el('cursor').value=25;select(0);
})();
