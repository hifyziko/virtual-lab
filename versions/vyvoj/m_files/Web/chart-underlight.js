// Jediný měkký stín na straně křivky přivrácené k nulové ose.
window.ChartUnderlight=(()=>{
  const strokeWidth=16,blur=7,opacity=.44;
  function svg(id,d,color,zero,vertical=false){
    if(!d)return '';
    const areas=[];
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    // Úseky oddělené příkazem M mají každý vlastní návrat k ose.
    for(const segment of d.trim().split('M')){
      if(!segment.trim())continue;
      const coords=segment.trim().split(/[LC ,\s]+/).map(Number);
      if(coords.length<4)continue;
      for(let i=0;i<coords.length;i+=2){
        xmin=Math.min(xmin,coords[i]);xmax=Math.max(xmax,coords[i]);
        ymin=Math.min(ymin,coords[i+1]);ymax=Math.max(ymax,coords[i+1]);
      }
      const project=i=>vertical?[zero,coords[i+1]]:[coords[i],zero];
      areas.push('M'+segment+'L'+project(coords.length-2)+'L'+project(0)+'Z');
    }
    if(!areas.length)return '';
    const pad=strokeWidth/2+3*blur;
    return `<g data-chart-underlight="${id}" pointer-events="none"><defs><clipPath id="${id}-area"><path d="${areas.join('')}"/></clipPath><filter id="${id}-light" filterUnits="userSpaceOnUse" x="${xmin-pad}" y="${ymin-pad}" width="${xmax-xmin+2*pad}" height="${ymax-ymin+2*pad}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g clip-path="url(#${id}-area)"><path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}-light)"/></g></g>`;
  }
  function canvasArea(c,trace,left,right,zero,color,strength=1){
    if(!strength||right===left)return;
    const area=new Path2D(trace);
    area.lineTo(right,zero);area.lineTo(left,zero);area.closePath();
    c.save();c.clip(area);c.setLineDash([]);c.lineJoin='round';c.lineCap='round';
    c.strokeStyle=color;c.lineWidth=strokeWidth;c.globalAlpha=opacity*strength;
    const scale=c.getTransform().a,sigma=blur*Math.abs(scale);
    if('filter' in c)c.filter='blur('+sigma+'px)';
    else if(scale){
      // Bez podpory filtrů ponechat na plátně jen rozostřený stín tahu.
      const offset=2*c.canvas.width+Math.ceil(4*sigma);
      c.shadowBlur=2*sigma;c.shadowColor=color;c.shadowOffsetX=offset;c.shadowOffsetY=0;
      c.translate(-offset/scale,0);
    }
    c.stroke(trace);c.restore();
  }
  function canvas(plot,xs,ys,color){
    if(xs.length<2)return;
    if(plot.underlight)return plot.underlight(xs,ys,color);
    const {c,X,Y}=plot,line=new Path2D();
    line.moveTo(X(xs[0]),Y(ys[0]));
    for(let i=1;i<xs.length;i++)line.lineTo(X(xs[i]),Y(ys[i]));
    canvasArea(c,line,X(xs[0]),X(xs.at(-1)),Y(0),color);
  }
  return {svg,canvas,canvasArea};
})();
