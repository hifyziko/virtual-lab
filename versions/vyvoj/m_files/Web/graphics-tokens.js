/* Hi!Fyziko • role-based screen measurements in CSS pixels. No model units here. */
((host)=>{
 'use strict';
 if(host.HiFyzikoTokens)return;
 try{if(host.parent!==host&&host.parent.HiFyzikoTokens){
  host.HiFyzikoTokens=host.parent.HiFyzikoTokens;return;
 }}catch{}
 const spec=Object.freeze({
  family:'system-ui,"Segoe UI",sans-serif',
  body:12,gauge:10,tick:19,axis:21,legend:19,ui:14,output:14,heading:16,equation:20,
  phoneTick:12,phoneAxis:13,phoneLegend:13,phoneUI:13,dense:15.5,maxDense:17,phoneDense:11,
  curve:2.35,grid:.95,zero:1.25,legendGap:3,legendLimit:16,
  regular:400,action:500,strong:600,emphasis:650,bold:700,
  marker:4,head:8,headRatio:.4,headWidth:.45,shaft:2,
  reference:1920,low:.80,high:1.22,desktop:851,maxDpr:3
 });
 const p=spec;
 const stack=p.family.split(',');
 const fonts={system:stack[0],caption:stack.length===3?stack.slice(1).join(','):p.family,segoe:stack.length===3?stack[1]:p.family};
 const scale=w=>Math.max(p.low,Math.min(p.high,w/p.reference));
 function screen(w,cartesian=false){
  const k=scale(w),phone=!cartesian&&w<p.desktop;
  return {body:p.body,gauge:p.gauge,tick:phone?p.phoneTick:p.tick*k,axis:phone?p.phoneAxis:p.axis*k,
   legend:phone?p.phoneLegend:p.legend*k,dense:phone?p.phoneDense:Math.min(p.maxDense,p.dense*k),
   ui:phone?p.phoneUI:p.ui,curve:p.curve*Math.sqrt(k),zero:p.zero,grid:p.grid};
 }
 // Fixed technical drawings use named type steps. Only the role changes its own series.
 const steps=Object.freeze({micro:10,tiny:11,small:12,note:13,normal:14,medium:15,lead:16,large:17,title:18,major:19,display:20,axis:21,hero:22,panel:23,section:24});
 const ratios={tick:p.tick/steps.major,legend:p.legend/steps.major,axis:p.axis/steps.axis,ui:p.ui/steps.normal,output:p.output/steps.normal,body:p.body/steps.small};
 const size=(role,step)=>steps[step]*ratios[role];
 const css=['--hf-family:'+p.family,'--hf-system:'+fonts.system,'--hf-caption:'+fonts.caption];
 for(const role of Object.keys(ratios)){
  css.push('--hf-'+role+'-ratio:'+ratios[role]);
  for(const step of Object.keys(steps))css.push('--hf-'+role+'-'+step+':'+size(role,step)+'px');
 }
 for(const key of ['regular','action','strong','emphasis','bold'])css.push('--hf-'+key+':'+p[key]);
 for(const key of ['heading','equation','marker','legendGap','shaft','head'])css.push('--hf-'+key+':'+p[key]+'px');
 const stylesheet=':root{'+css.join(';')+'}';
 const curve=style=>p.curve*({standard:1,profile:40/47,axial:36/47,thin:32/47,beam:54/47,guide:28/47}[style]??1);
 function font(role,step,weight='regular',family='system'){
  return p[weight]+' '+(typeof step==='number'?step*ratios[role]:size(role,step))+'px '+(fonts[family]||p.family);
 }
 function head(length){return Math.min(p.head,length*p.headRatio)}
 host.HiFyzikoTokens=Object.freeze({spec,scale,screen,steps,size,stylesheet,font,curve,head});
})(window);