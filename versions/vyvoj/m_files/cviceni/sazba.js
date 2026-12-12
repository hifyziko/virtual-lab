// Ovládání i odečty na plátně sdílejí sazbu. Jednotky rozpoznáváme jen
// u hodnot a v popisech os, aby se nesázely české předložky jako veličiny.
(()=>{
 const cache=new Map();
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const number=s=>s.replace(/[−–]/g,'-').replace('±','\\pm ').replace(',','{,}');
 const unit=s=>s==='%'?'\\%':s==='p. u.'?'\\mathrm{p.\\,u.}':'\\mathrm{'+s+'}';
 const token=/(?<![\p{L}\d])([±+−–-]?\d+(?:[.,]\d+)?)\s*(m\/s|mm|ms|mT|Hz|p\. u\.|[mVsA°%])(?![\p{L}\d])|(?<!\p{L})([Bxt])?\s*\((m\/s|ms|mm|mT|p\. u\.|[sV])\)|([νμ])(?:\s*=\s*(\d+))?|([tu])\s*=\s*|^([−–+-]?\d+(?:[.,]\d+)?)$|^m$/gu;
 function render(tex,label){
  if(!cache.has(tex)){
   if(cache.size>=1000)cache.delete(cache.keys().next().value);
   cache.set(tex,katex.renderToString(tex,{output:'html',throwOnError:true}));
  }
  return '<span class="pl-math" role="math" aria-label="'+label+'">'+cache.get(tex)+'</span>';
 }
 window.PowerLabMath.formatLabel=text=>{
  let last=0,out='';
  for(const m of text.matchAll(token)){
   const [label,value,u,axis,axisUnit,harmonic,order,symbol,tick]=m;
   let tex;
   if(value)tex=number(value)+(u==='°'?'^{\\circ}':'\\,'+unit(u));
   else if(axisUnit)tex=(axis||'')+'\\,('+unit(axisUnit)+')';
   else if(harmonic)tex=(harmonic==='ν'?'\\nu':'\\mu')+(order?'='+order:'');
   else if(symbol)tex=symbol+'=\\,';
   else tex=tick?number(tick):unit('m');
   out+=escape(text.slice(last,m.index))+render(tex,label);
   last=m.index+label.length;
  }
  return last?out+escape(text.slice(last)):null;
 };
})();
