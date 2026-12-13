'use strict';
// Patch only drawing and label coordinates in the verified exercise delivery.
// Each edit is scoped to the lesson closure; fail if a new build no longer matches.
function adapt(html,id,transform){
 const token=html.indexOf("id:'"+id+"'");
 const begin=html.lastIndexOf('\n(()=>{',token),end=html.indexOf('\n})();',token);
 if(begin<0||end<=begin)throw Error('Chybí cvičení '+id);
 let part=html.slice(begin,end);
 const edit=(needle,replacement)=>{
  const i=part.indexOf(needle);
  if(i<0||part.indexOf(needle,i+1)!==-1)throw Error(id+' – nejednoznačná úprava '+needle);
  part=part.replace(needle,()=>replacement);
 };
 // Keep the original desktop branch verbatim.
 const mobile=(from,until,replacement)=>{
  const a=part.indexOf(from),b=part.indexOf(until,a+from.length);
  if(a<0||b<=a)throw Error(id+' – chybí úsek '+from);
  const old=part.slice(a,b);
  edit(old,'if(phone){'+replacement+'}else{'+old+'}\n');
 };
 transform(edit,mobile);
 return html.slice(0,begin)+part+html.slice(end);
}
const flag="const phone=document.documentElement.classList.contains('telefon');";

function motors(edit){
 // Reserve separate lines for the two curve descriptors and the live cursor.
 edit('const left=3.35*f,right=w-2.05*f,top=2.8*f',flag+'const left=3.35*f,right=w-2.05*f,top=(phone?4.65:2.8)*f');
 edit('font=f;layout(w,h,f);',flag+'if(phone)f=14;font=f;layout(w,h,f);');
 edit("canvas.offsetLeft+.46*w+'px';read.style.top=canvas.offsetTop+1.05*f","canvas.offsetLeft+(phone?.50:.46)*w+'px';read.style.top=canvas.offsetTop+(phone?2.75:1.05)*f");
}

function wires(edit,mobile){
 edit('const L=4.3*f,R=w-2.4*f',flag+'if(phone)f=14;const L=(phone?3.5:4.3)*f,R=w-(phone?1.6:2.4)*f');
 edit('T=H+3.4*f,D=h-2.55*f','T=H+(phone?4.25:3.4)*f,D=h-(phone?3.2:2.55)*f');
 edit('const px=cx+sign*(r+f*5.2),py=1.37*f;', 'const px=phone?(j?R:L)+sign*4.54*f:cx+sign*(r+f*5.2),py=phone?1.06*f:1.37*f;');
 edit("v.I+' A','white','center',f,600","v.I+' A','white','center',phone?13:f,600");
 mobile("legend([['Pole vodiče 1'","rect(L,T,R-L,D-T,",`
   for(const [j,color] of [green,gold].entries()){
    const a=7+j*w/2;
    line(a,H+1.08*f,a+1.4*f,H+1.08*f,color,3);
    text(a+1.8*f,H+1.08*f,'Pole '+(j+1)+'   '+fmt(j?other:fresh,3)+' mT',color,'left',f,600);
   }
   text(R,H+2.72*f,'Výsledné pole   '+fmt(delta,3)+' mT',delta<.007?green:pink,'right',f,650);
  `);
 edit('for(let a=-24;a<=24;a+=4)','for(let a=-24;a<=24;a+=phone&&w<500?8:4)');
 edit("text(L-f*.55,T-1.63*f,'B (mT)',ink,'right'","text(phone?4:L-f*.55,T-1.63*f,'B (mT)',ink,phone?'left':'right'");
 edit('label(X(x)-f*4.85','if(!phone)label(X(x)-f*4.85');
 edit('label(X(x)+f*4.85','if(!phone)label(X(x)+f*4.85');
 edit("w-f*.25,D+f*1.1,'x (mm)'","w-f*.25,D+f*(phone?2.48:1.1),'x (mm)'");
}

function pitch(edit,mobile){
 edit('left=f*3.3;dx=',flag+'if(phone)f=14;left=f*(phone?2.8:3.3);dx=');
 edit('Math.max(4.4*f,h*.148)','Math.max((phone?6.25:4.4)*f,h*.148)');
 edit('maxY=h*.515;timeTop=maxY+3.16*f','maxY=h*(phone?.538:.515);timeTop=maxY+(phone?4.08:3.16)*f');
 edit('const y=.86*f;', 'const y=(phone?2.25:.86)*f;');
 edit('rect(x0,1.63*f,x1-x0','rect(x0,(phone?3.05:1.63)*f,x1-x0');
 edit('rect(x0,1.63*f,u*','rect(x0,(phone?3.05:1.63)*f,u*');
 edit('line(p,1.45*f,p,2.18*f','line(p,(phone?2.85:1.45)*f,p,(phone?3.58:2.18)*f');
 edit("text(left,1.08*f,'Krok'","const shortening=pole-s;\n    text(left,1.08*f,'Krok'");
 edit("const shortening=pole-s;\n    text(w*.208","text(w*.208");
 mobile("text(left,1.08*f,'Krok'",'const edge=Math.min',`
     text(5,.72*f,'Krok   '+s+' / '+pole,ink,'left',f,650);
     text(w-5,.72*f,'Zkrácení   '+shortening+' '+(shortening===1?'rozteč':shortening>=2&&shortening<=4?'rozteče':'roztečí'),pink,'right',f,600);
     scale(a,5,w*.485,'Základní',green,long?.95:undefined);
     scale(b,w*.515,w-5,'Řád ν = '+n,pink);
    `);
 edit('const bridge=2.8*f','const bridge=(phone?4.38:2.8)*f');
 edit('text(xc,indexY,j,color', 'if(!phone||active||hover===j||dx>20||j%2===0&&Math.abs(j-s)>1&&Math.abs(j-hover)>1)text(xc,indexY,j,color');
 edit("indexY,j,color,'center',f,", "indexY,j,color,'center',phone&&dx<17?12:f,");
 edit("line(x0,y,x0+1.85*f,y,color",`if(phone){
      const col=color===blue?0:color===pink?1:2,center=(col+.5)*w/3,baseline=maxY+1.07*f;
      line(center-2.65*f,baseline,center-1.15*f,baseline,color,color===sumColor?4:3,dashed?[6,4]:[]);
      text(center-.8*f,baseline,['Levá','Pravá','Cívka'][col],color,'left',f,600);
      text(center,maxY+2.68*f,lab,color,'center',f*1.1,650);
      return;
     }
     line(x0,y,x0+1.85*f,y,color`);
 edit('const eqY=maxY+1.57*f','const eqY=maxY+(phone?2.68:1.57)*f');
 edit('const stride=dx>4.5*f?1:2','const stride=phone?Math.ceil(3.55*f/dx):dx>4.5*f?1:2');
}

function synchronizing(edit,mobile){
 // The dial and readouts share the top row. Plot hit testing reads the same
 // L,R,T,B,cx,cy,r as the drawing, including after a turn of the phone.
 edit('if(run){film(w,h,f);return}',flag+'if(phone)f=14;if(run){film(w,h,f);return}');
 edit('const cx=w*.179,cy=h*.47,r=Math.min(w*.148,h*.335)', 'const cx=w*(phone?.25:.179),cy=h*(phone?.158:.47),r=phone?Math.min(w*.22,h*.14):Math.min(w*.148,h*.335)');
 edit("text(cx,1.3*f,'Synchroskop'","text(phone?w*.745:cx,phone?cy-2.1*f:1.3*f,'Synchroskop'");
 edit('if(n&&n%45===0)text(x(.711,b),y(.711,b)', 'if(n&&n%45===0&&(!phone||r>=88||n%90===0))text(x(phone?.59:.711,b),y(phone?.59:.711,b)');
 mobile("text(cx,h-f*2.7,'Fázový rozdíl", 'const L=w*.36+4.4*f',`
   text(.745*w,cy-.2*f,'Fázový rozdíl',muted,'center',f);
   text(.745*w,cy+1.35*f,fmt(z,1)+'°',tone,'center',1.22*f,650);
   if(part)text(.745*w,cy+3.16*f,'Δf   '+(d>0?'+':'')+fmt(d/100,2)+' Hz',muted,'center',f);
  `);
 edit('const L=w*.36+4.4*f,R=w-2.45*f,T=f*4.8','const L=phone?3.5*f:w*.36+4.4*f,R=w-(phone?1.45:2.45)*f,T=phone?.32*h+4.19*f:f*4.8');
 edit("legend([['Síť',blue,[8,5]],['Generátor',gold]],L,f*1.35);","legend([['Síť',blue,[8,5]],['Generátor',gold]],phone?6:L,phone?T-3.18*f:f*1.35);");
 edit("text(R,f*1.35,part?'Ladění frekvence':'Amplituda'","if(!phone)text(R,f*1.35,part?'Ladění frekvence':'Amplituda'");
 edit("text(L-3,Y(scale)-f*1.45","text(phone?6:L-3,Y(scale)-f*1.45");
 edit("text(R,T-f*1.45,'Perioda generátoru   '+","text(R,T-f*1.45,(phone?'Perioda   ':'Perioda generátoru   ')+");
 edit('const ticks=spanMs===100?10:4;', 'const ticks=spanMs===100?(phone&&w<420?5:10):4;');
 // After closing, reflow the machine and both charts while keeping their common
 // recording, sampling, cursor, and vertical scale limits intact.
 edit('const q=M.at(run,t),other=compare?prev:null,cx=w*.179;',flag+'const q=M.at(run,t),other=compare?prev:null,cx=w*(phone?.24:.179);');
 edit('const size=Math.max(0,Math.min(w*.342,h-7.9*f));','const size=phone?Math.min(w*.45,h*.246):Math.max(0,Math.min(w*.342,h-7.9*f));');
 mobile('line(w*.355,4,w*.355,h-4,grid,1.4);','const L=w*.36+4*f',`
   machine.update(q,{x:canvas.offsetLeft+cx-size/2,y:canvas.offsetTop+(h*.255-size)/2,size});
   const x=w*.735,y=h*.128;
   text(x,y-3.7*f,'Rotor vůči síti',ink,'center',1.1*f,650);
   text(x,y-1.83*f,'Síť',green,'center',f,600);
   text(x,y-.47*f,'Rotor', '#ca660c','center',f,600);
   text(x,y+.89*f,'Moment',torque,'center',f,600);
   text(x,y+2.58*f,'Úhel   '+fmt(q.angle,2)+'°',gold,'center',f,650);
   text(x,y+4.09*f,'Δf   '+(q.df>=.0005?'+':'')+fmt(q.df,3)+' Hz',muted,'center',f);
  `);
 edit('const L=w*.36+4*f,R=w-2.25*f,duration=span()','const L=phone?3.94*f:w*.36+4*f,R=w-(phone?2.75:2.25)*f,duration=span()');
 edit('const ticks=zoom?6:5;', 'const ticks=phone&&w<440?4:zoom?6:5;');
 edit('const header=1.05*f;', 'const header=phone?.283*h:1.05*f;');
 mobile("text(L,header,'Proudy (p. u.)'",'curves=color.map',`
    text(5,header,'Proudy (p. u.)',ink,'left',f,650);
    text(w-5,header,'Špička   '+fmt(playing?q.recordedPeak:run.peak,3)+' p. u.',ink,'right',f,600);
    color.forEach((c,k)=>text((k+.5)*w/3,header+1.4*f,'ABC'[k]+'   '+fmt(q.i[k],3),c,'center',f,600));
   `);
 mobile("text(L,header,'Efektivní proud'",'curves=[[s=>s.current',`
    text(.25*w,header,'Efektivní proud',blue,'center',f,650);
    text(.25*w,header+1.4*f,fmt(q.current,3)+' p. u.',blue,'center',f,600);
    text(.75*w,header,'Střední moment',torque,'center',f,650);
    text(.75*w,header+1.4*f,fmt(q.moment,3)+' p. u.',torque,'center',f,600);
   `);
 edit("if(zoom)text(R,header,'Špička","if(zoom&&!phone)text(R,header,'Špička");
 edit('graph(2.55*f,h/2-2*f,','graph(phone?header+2.9*f:2.55*f,phone?.603*h:h/2-2*f,');
 edit('const row=h/2+1.08*f;', 'const row=phone?.603*h+2.9*f:h/2+1.08*f;');
 mobile("if(paired){\n   text(L,row,'Úhel'",'graph(h/2+2.55*f',`
   text(7,row,'Úhel rotoru (°)',ink,'left',f,650);
   if(paired){
    paired.forEach(([record,c,dash,label],i)=>{
     const x=6+w*i/2,y=row+1.59*f;
     line(x,y,x+1.35*f,y,c,2.8,dash);
     text(x+1.62*f,y,label+'  '+(t>record.end?'—':fmt(M.at(record,t).angle,2)+'°'),c,'left',.92*f,600);
    });
   }else{
    if(other)legend([['Minule','#72848d',[6,5]]],7,row+1.59*f);
    text(w-7,row+1.59*f,playing?'Zpomaleno '+slowdown()+'×':q.t===end()?'Konec záznamu':'Pozastaveno',muted,'right',f,600);
   }
  `);
 edit('graph(h/2+2.55*f,h-2*f,','graph(phone?row+3.12*f:h/2+2.55*f,h-2*f,');
 edit('line(w*.355,4,w*.355,h-4,grid,1.4);\n  const ring=', 'if(!phone)line(w*.355,4,w*.355,h-4,grid,1.4);\n  const ring=');
}

module.exports=html=>{
 for(const [id,fn] of Object.entries({motory:motors,vodice:wires,krok:pitch,sit:synchronizing}))html=adapt(html,id,fn);
 return html;
};
