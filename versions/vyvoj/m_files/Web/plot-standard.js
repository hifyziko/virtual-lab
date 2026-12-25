/* Shared screen typography for Cartesian teaching plots. All coordinates remain
   in each lesson's viewBox. A machine iframe is additionally scaled by its host. */
(()=>{
 'use strict';
 const cache=new Map();
 function math(tex){
   if(!cache.has(tex)){
     if(cache.size>=256)cache.clear();
     cache.set(tex,katex.renderToString(tex,{throwOnError:true,output:'html',strict:'ignore'}));
   }
   return cache.get(tex);
 }
 function label(x,y,tex,role='tick',align='center',color='#294c58'){
   const width=220,left=x-(align==='right'?width:align==='left'?0:width/2);
   return '<foreignObject data-ink="'+role+'" x="'+left+'" y="'+(y-20)+'" width="'+width+'" height="40" style="overflow:visible;pointer-events:none"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:flex;align-items:center;justify-content:'+({left:'flex-start',right:'flex-end',center:'center'})[align]+';white-space:nowrap;color:'+color+'">'+math(tex)+'</div></foreignObject>';
 }
 const {scale,screen}=window.HiFyzikoTokens;
 const tickSize=(width=innerWidth)=>screen(width,true).tick;
 function attach(svg,embedded=false){
   if(svg.hasAttribute('data-hf-plot'))return;
   svg.setAttribute('data-hf-plot','');
   if(!document.getElementById('hf-plot-style')){
     const style=document.createElement('style');style.id='hf-plot-style';
     style.textContent=[
      'svg[data-hf-plot] [data-caption] .katex{font-size:1em!important}',
      'svg[data-hf-plot] [data-ink] .katex{font-size:var(--hf-ticks)!important;font-weight:var(--hf-regular,400)!important;line-height:1.15}',
      'svg[data-hf-plot] [data-ink=axis] .katex{font-size:var(--hf-axis)!important}',
      'svg[data-hf-plot] :is(path,polyline)[stroke]{stroke-linejoin:round;stroke-linecap:round}',
      'svg[data-hf-plot] .hf-trace{fill:none;stroke-width:var(--hf-curve);stroke-linejoin:round}',
      'svg[data-hf-plot] .hf-grid{fill:none;stroke:#dbe5e4;stroke-width:var(--hf-grid)}',
      'svg[data-hf-plot] .hf-zero{fill:none;stroke:#7d969c;stroke-width:var(--hf-zero)}',
      'svg[data-hf-plot] [data-cursor],svg[data-hf-plot] [data-force-cursor],svg[data-hf-plot] .hf-cursor{stroke:#496571;stroke-dasharray:5 4;stroke-width:var(--hf-zero)}'
     ].join('\n');document.head.append(style);
   }
   const sync=()=>{
     const matrix=svg.getScreenCTM();if(!matrix)return;
     const frame=embedded?parseFloat(getComputedStyle(svg).getPropertyValue('--module-scene-scale'))||1:1;
     const unit=Math.hypot(matrix.c,matrix.d)*frame;if(!(unit>0))return;
     const {tick:ticks,axis,curve,grid,zero}=screen(innerWidth*frame,true);
     const values={ticks,axis,curve,grid,zero};
     for(const [key,val] of Object.entries(values))svg.style.setProperty('--hf-'+key,(val/unit).toFixed(4)+'px');
   };
   sync();
   const resize=new ResizeObserver(sync);resize.observe(svg);
   // Observe this lesson only. Disconnect automatically when its root is removed.
   const root=svg.closest('main,.workspace,.energy-workspace')||svg.parentElement;
   const mutation=new MutationObserver(()=>{
     if(!svg.isConnected){resize.disconnect();mutation.disconnect();return}
     sync();
   });
   mutation.observe(root,{attributes:true,attributeFilter:['style']});
   mutation.observe(svg,{attributes:true,attributeFilter:['viewBox']});
   mutation.observe(document.documentElement,{attributes:true,attributeFilter:['style','data-compact-frame']});
   if(root.parentNode)mutation.observe(root.parentNode,{childList:true});
 }
 window.HiFyzikoPlot={math,label,attach,scale,tickSize};
})();
