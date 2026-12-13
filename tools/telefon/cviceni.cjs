'use strict';
// Preserve all coordinates of the original lesson. The two halves of its
// backing canvas are stacked in the visible canvas, including inverse mapping.
module.exports=function phoneExercises(html){
 const phone="document.documentElement.classList.contains('telefon')";
 const change=(from,to)=>{
  if(html.split(from).length!==2)throw Error('Změna rozhraní cvičení: '+from);
  html=html.replace(from,()=>to);
 };
 change('fs=clamp(Math.round(Math.min(W/72,H/26)),16,22);','fs='+phone+'?13:clamp(Math.round(Math.min(W/72,H/26)),16,22);');
 change("label('Čas (s)',(X(5)+X(6))/2,bottom+1.23*fs,","label('Čas (s)',(X(5)+X(6))/2,bottom+("+phone+"?2.45:1.23)*fs,");
 change('const size=Math.max(16,Math.min(22,Math.round(w/80)));','const size='+phone+'?13:Math.max(16,Math.min(22,Math.round(w/80)));');
 change('const top=size*.8,bottom=h-1.85*size;','const top=size*.8,bottom=h-('+phone+'?3:1.85)*size;');
 change("label('t (ms)',X(19),bottom+size);","label('t (ms)',X(19),bottom+("+phone+"?2.22:1)*size);");
 change("const cv=pane.querySelector('canvas'), c=cv.getContext('2d');",
   "const stackPhone="+phone+",cv=pane.querySelector('canvas'),phSheet=stackPhone?document.createElement('canvas'):cv,c=phSheet.getContext('2d');");
 change('const w=pane.clientWidth,h=pane.clientHeight;','const w=pane.clientWidth*(stackPhone?2:1),h=pane.clientHeight/(stackPhone?2:1);');
 change('cv.width=Math.round(w*d);cv.height=Math.round(h*d);','phSheet.width=Math.round(w*d);phSheet.height=Math.round(h*d);if(stackPhone){cv.width=phSheet.width/2;cv.height=phSheet.height*2}');
 change('c.setTransform(cv.width/w,0,0,cv.height/h,0,0);','c.setTransform(phSheet.width/w,0,0,phSheet.height/h,0,0);');
 change('const fs=clamp(Math.round(w/80),16,21), split=Math.round(clamp(h+.5*fs,w*.36,w*.425));',
    'const fs=stackPhone?13:clamp(Math.round(w/80),16,21),split=stackPhone?w/2:Math.round(clamp(h+.5*fs,w*.36,w*.425));');
 change("axes[i].style.left=x+'px';axes[i].style.top=y+'px';","axes[i].style.left=(x-(stackPhone&&i>1?split:0))+'px';axes[i].style.top=(y+(stackPhone&&i>1?h:0))+'px';");
 change("marker(cx,cy,ink);","marker(cx,cy,ink);if(stackPhone){const ctx=cv.getContext('2d'),width=cv.width,height=phSheet.height;ctx.clearRect(0,0,width,cv.height);for(let i=0;i<2;i++)ctx.drawImage(phSheet,width*i,0,width,height,0,i*height,width,height)}");
 change("return {x:(e.clientX-b.left)*g.w/b.width,y:(e.clientY-b.top)*g.h/b.height};",
  "if(stackPhone){const y=(e.clientY-b.top)*g.h*2/b.height,second=drag?!drag.left:y>=g.h;return {x:(e.clientX-b.left)*g.split/b.width+(second?g.split:0),y:y-(second?g.h:0)}}return {x:(e.clientX-b.left)*g.w/b.width,y:(e.clientY-b.top)*g.h/b.height};");
 return html;
};
