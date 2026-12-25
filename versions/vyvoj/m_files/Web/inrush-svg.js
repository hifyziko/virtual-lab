/* Both transformer views use exactly the samples and clipping decisions from
   TMath. Map the original construction to the visible SVG, including hit tests. */
(()=>{
 const {label,attach}=HiFyzikoPlot;
 const ink='#294c58';
 const format=v=>String(v).replace(',','{,}').replace(/\s/g,'\\,');
 const quantities={'B [T]':'B\\,/\\,\\mathrm{T}','H [A/m]':'H\\,/\\,\\mathrm{A\\,m^{-1}}','τ/T':'\\tau/T','iμ [A]':'i_\\mu\\,/\\,\\mathrm{A}','B(τ) = Φ(τ)/S':'B(\\tau)=\\Phi(\\tau)/S','B(H)':'B(H)'};
 function chart(svg,xlim,ylim,signal){
   const {width:w,height:h}=svg.getBoundingClientRect();if(w<40||h<40)return null;
   svg.setAttribute('viewBox','0 0 '+w+' '+h);
   attach(svg);
   const l=signal?55:38,r=w-32,t=signal?42:37,b=h-(signal?66:32);
   const X=x=>l+(x-xlim[0])*(r-l)/(xlim[1]-xlim[0]);
   const Y=y=>t+(ylim[1]-y)*(b-t)/(ylim[1]-ylim[0]);
   let axes='',paths='',labels='';
   if(signal){
     svg.dataset.domain=[l/w,r/w].join(',');
     for(let i=0;i<=12;i++){
       const x=X(i/4);
       axes+='<path class="'+(i?'hf-grid':'hf-zero')+'" d="M'+x+' '+t+'V'+b+'"/>';
       if(i%2===0)labels+=label(x,b+15,format(i/4).replace('.', '{,}'));
     }
     for(let i=-4;i<=4;i++){
       const y=Y(i/2);
       axes+='<path class="'+(i?'hf-grid':'hf-zero')+'" d="M'+l+' '+y+'H'+r+'"/>';
       if(i%2===0)labels+=label(l-11,y,String(i/2),'tick','right');
     }
     labels+=label(l,t-20,'u/U_{\\mathrm{m}},\\quad\\Phi/\\Phi_{\\mathrm{m}}','axis','left')+label(r,h-18,'t/T','axis','right');
   }else delete svg.dataset.domain;
   const points=(xs,ys)=>xs.map((x,i)=>X(x).toFixed(2)+','+Y(ys[i]).toFixed(2)).join(' ');
   return {X,Y,
    line(xs,ys,color,width=1.5,dash=[]){
      paths+='<polyline fill="none" stroke="'+color+'" '+(width>=1.8?'class="hf-trace"':'stroke-width="'+width+'"')+(dash.length?' stroke-dasharray="'+dash.join(' ')+'"':'')+' points="'+points(xs,ys)+'"/>';
    },
    area(xs,ys,color){paths+='<polygon points="'+points(xs,ys)+'" fill="'+color+'" opacity=".12"/>'},
    dot(x,y,color,radius){paths+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(radius+1)+'" fill="'+color+'" stroke="white" stroke-width="1.5"/>'},
    arrow(x,y,u,v){
      const x1=X(x),y1=Y(y),x2=X(x+u),y2=Y(y+v),angle=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
      const len=Math.hypot(x2-x1,y2-y1),a=len-8;
      axes+='<path fill="#7d969c" transform="translate('+x1+' '+y1+') rotate('+angle+')" d="M0 -.65H'+a+'V-3.6L'+len+' 0L'+a+' 3.6V.65H0Z"/>';
    },
    caption(x,y,text,color,align,dx,dy,size){
      const quantity=quantities[text];
      if(size===11&&y===1.3&&x>=-.401)dy=x<0?-17:17;
      if(size===11&&y===1.3&&x<-.401)dy=Y(.7)-Y(y);
      if(size===11&&x===0&&y<=.43)dx=X(-.4)-X(0)-52;
      if(text==='τ/T'&&x<0){dx=X(-.89)-X(x);dy=Y(.7)-Y(y)+34}
      if(text==='H [A/m]'){dx=12;dy=0;align='left'}
      if(text==='iμ [A]'){dx=12;dy=0;align='left'}
      labels+=label(X(x)+dx,Y(y)+dy,quantity||format(text),size===11?'tick':'axis',align,color=== '#4e6874'?ink:color);
    },
    finish(){
     // Same wash and radius as the original Canvas chart. Construction view is bare.
     const bounds='x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'"';
     const wash=signal?'<defs><linearGradient id="inrush-wash" x2="0" y2="1"><stop stop-color="#f9fbfc"/><stop offset="1" stop-color="#f0f7f4"/></linearGradient></defs><rect '+bounds+' rx="8" fill="url(#inrush-wash)" stroke="#bacbc6"/>':'';
     svg.innerHTML=wash+'<defs><clipPath id="inrush-area"><rect '+bounds+'/></clipPath></defs>'+axes+'<g clip-path="url(#inrush-area)">'+paths+'</g>'+labels;
    }
   };
 }
 window.HiFyzikoInrushSVG=chart;
})();
