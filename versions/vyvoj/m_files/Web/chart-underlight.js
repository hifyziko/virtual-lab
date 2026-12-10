// Paint a narrow band on the side of the trace facing the zero axis.
window.ChartUnderlight=(()=>{
  const strokeWidth=16,blur=7,opacity=.44;
  function svg(id,d,color,zero,vertical=false){
    if(!d)return '';
    const areas=[];
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    for(const segment of d.trim().split('M')){
      if(!segment.trim())continue;
      const vertices=segment.trim().split(/[LC]/);
      for(const vertex of vertices){
        const coords=vertex.trim().split(/[ ,]+/).map(Number);
        for(let i=0;i<coords.length;i+=2){
          xmin=Math.min(xmin,coords[i]);xmax=Math.max(xmax,coords[i]);
          ymin=Math.min(ymin,coords[i+1]);ymax=Math.max(ymax,coords[i+1]);
        }
      }
      const first=vertices[0].trim().split(/[ ,]+/);
      const last=vertices.at(-1).trim().split(/[ ,]+/).slice(-2);
      const project=point=>vertical?[zero,point[1]]:[point[0],zero];
      areas.push('M'+segment+'L'+project(last)+'L'+project(first)+'Z');
    }
    const pad=strokeWidth/2+3*blur;
    return `<g data-chart-underlight="${id}" pointer-events="none"><defs><clipPath id="${id}-area"><path d="${areas.join('')}"/></clipPath><filter id="${id}-light" filterUnits="userSpaceOnUse" x="${xmin-pad}" y="${ymin-pad}" width="${xmax-xmin+2*pad}" height="${ymax-ymin+2*pad}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g clip-path="url(#${id}-area)"><path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}-light)"/></g></g>`;
  }
  function canvas(plot,xs,ys,color){
    if(xs.length<2)return;
    const {c,X,Y}=plot,line=new Path2D();
    line.moveTo(X(xs[0]),Y(ys[0]));
    for(let i=1;i<xs.length;i++)line.lineTo(X(xs[i]),Y(ys[i]));
    const area=new Path2D(line);
    area.lineTo(X(xs.at(-1)),Y(0));area.lineTo(X(xs[0]),Y(0));area.closePath();
    c.save();c.clip(area);c.lineCap='round';c.strokeStyle=color;c.lineJoin='round';c.setLineDash([]);
    c.lineWidth=strokeWidth;c.globalAlpha=opacity;
    c.filter='blur('+(blur*Math.abs(c.getTransform().a))+'px)';
    c.stroke(line);
    c.restore();
  }
  return {svg,canvas};
})();
