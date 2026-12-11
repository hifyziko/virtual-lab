(() => {
 const entry={id:'08-zesikmeni',group:'common',num:'10',title:'Činitel zešikmení drážek',description:'Axiální posun drážek, skládání fázorů a potlačení drážkových harmonických. Co se stane se základní vlnou?'};
 Lab.catalog=Lab.catalog.filter(x=>x.id!==entry.id);Lab.catalog.push(entry);
 Lab.register({...entry,mount(app){
  app.innerHTML=`<div class="learning-workspace"><div class="modulehead"><a class="back" href="#group-common">← Vinutí a společné principy</a><span class="num">10</span><h1>${entry.title}</h1></div><p class="learning-lead">Každý řez po délce stroje přispívá trochu jinou fází. Zešikmení proto nemění jen tvar drážky — mění součet jejích elektromagnetických účinků.</p><div class="learning-controls"><label>Počet drážek Q<select id="sk-slots"><option>24</option><option selected>36</option><option>48</option><option>60</option></select></label><label>Počet pólových dvojic p<select id="sk-pairs"><option>1</option><option selected>2</option><option>3</option></select></label><label>Zešikmení v drážkových roztečích <output id="sk-pitch-value"></output><input id="sk-pitch" aria-label="Zešikmení v drážkových roztečích" type="range" min="0" max="2" step=".01" value="1"></label><label>Řád prostorové harmonické ν<input id="sk-order" type="number" min="1" max="120" step="1" value="18"></label><button id="sk-reset">Reset</button></div><div class="learning-presets"><button data-sk-preset="zero">Bez zešikmení</button><button data-sk-preset="fundamental">Základní vlna</button><button data-sk-preset="lower">Harmonická Q/p − 1</button><button data-sk-preset="slot">Drážková periodicita Q/p</button><button data-sk-preset="upper">Harmonická Q/p + 1</button></div><div class="learning-grid"><section class="learning-panel"><h2>Drážky statoru a vybraná prostorová harmonická</h2><p>Sinusovka přímo na povrchu ukazuje vybranou harmonickou v označeném řezu. Posuňte řez po délce: drážka i fáze vlny se posunou po obvodu.</p><label class="sk-slice-control">Poloha vybraného řezu z/L <output id="sk-slice-value"></output><input id="sk-slice" type="range" min="0" max="1" step=".01" value=".5" aria-label="Poloha axiálního řezu"></label><svg data-plain-svg id="sk-geometry" viewBox="0 0 680 720" role="img" aria-label="Čelní pohled na stator, rozvinuté zuby a drážky, harmonická ve vybraném řezu a její axiální průměr"></svg><div class="learning-legend sk-slice-legend"><span><i style="background:hsl(190,55%,43%)"></i>A · začátek</span><span><i id="sk-slice-color"></i>Vybraný řez</span><span><i style="background:hsl(340,55%,43%)"></i>C · konec</span><span><i style="background:#163e32"></i>Průměr celé délky</span></div><p class="sk-scene-note">Zlatá přerušovaná čára sleduje jednu drážku. Křivky znázorňují normalizovanou prostorovou složku pole, nikoli tvar drážek. Průměr zahrnuje celou délku, nejen tři zobrazené řezy.</p><div class="learning-stats"><div class="learning-stat"><span>Mechanické zešikmení</span><strong id="sk-mechanical"></strong></div><div class="learning-stat"><span>Elektrické zešikmení β</span><strong id="sk-electrical"></strong></div><div class="learning-stat"><span>Rozpětí fáze νβ</span><strong id="sk-phase"></strong></div></div><div class="learning-equation" id="sk-formula"></div></section><section class="learning-panel"><h2>Součet příspěvků po délce</h2><p>24 stejně dlouhých úseků. Barevné šipky se skládají za sebe; tmavá šipka je výslednice.</p><svg id="sk-phasors" data-plain-svg viewBox="0 0 480 350" role="img" aria-label="Fázorový součet axiálních příspěvků"></svg><div class="learning-stats"><div class="learning-stat"><span>Amplituda vybrané harmonické</span><strong id="sk-selected"></strong></div><div class="learning-stat"><span>Amplituda základní vlny</span><strong id="sk-basic"></strong></div><div class="learning-stat"><span>Podepsaný činitel</span><strong id="sk-signed"></strong></div></div><p id="sk-result" class="learning-note" aria-live="polite"></p></section><section class="learning-panel"><h2>Prostorová vlna před a po zešikmení</h2><svg data-plain-svg id="sk-wave" preserveAspectRatio="none" viewBox="0 0 560 140" role="img" aria-label="Původní a výsledná prostorová harmonická"></svg><div class="learning-legend"><span><i style="background:#a7b5ba"></i>Bez zešikmení</span><span><i style="background:#007c69"></i>Po zprůměrování délky</span></div></section><section class="learning-panel"><h2>Co se potlačí současně?</h2><table class="learning-table"><thead><tr><th>Složka</th><th>Řád ν</th><th>Zbývající amplituda</th></tr></thead><tbody id="sk-spectrum"></tbody></table><p>Amplitudy jsou vztažené ke stejné složce bez zešikmení. Nejde o skutečné spektrum konkrétního stroje.</p></section></div><details class="learning-explanation"><summary>Proč jedna drážková rozteč nevyruší úplně všechny drážkové harmonické?</summary><p>Drážková periodicita má mechanický řád Q, tedy elektrický řád Q/p. Zešikmení o jednu drážkovou rozteč jí rozprostře fázi právě přes 360° a v ideálním rovnoměrném modelu ji vyruší. Typické sousední prostorové harmonické vinutí mají řády Q/p − 1 a Q/p + 1: jejich fázové rozpětí je trochu jiné, takže se silně zeslabí, ale obecně nezaniknou přesně. Skutečné momentové zvlnění závisí také na kombinaci statorových a rotorových drážek, vinutí a zatížení.</p><p>Činitel je průměr komplexních příspěvků po délce. Úhel β je celkové elektrické zešikmení, ν je řád vztažený k základní prostorové vlně. Záporný činitel znamená obrácení fáze o 180°; amplituda je jeho absolutní hodnota. Při β = 0 je činitel 1. Model předpokládá rovnoměrné zešikmení, stejné buzení po délce a zanedbává čelní a mezityčové efekty.</p></details></div>`;
  const panels=app.querySelectorAll('.learning-panel');
  const comparison=document.createElement('div');comparison.className='sk-linked-comparison';
  comparison.append(...panels[2].childNodes);panels[1].append(comparison);panels[2].remove();panels[3].classList.add('sk-spectrum-panel');
  const $=id=>app.querySelector('#'+id),M=LearningModels,fmt=(n,d=1)=>n.toLocaleString('cs-CZ',{maximumFractionDigits:d,minimumFractionDigits:d});
  const color=t=>`hsl(${190+150*t},55%,48%)`;
  let cancellation=null;
  function line(x1,y1,x2,y2,c,w=2){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;}
  function arrow(x1,y1,x2,y2,c,w=2){const a=Math.atan2(y2-y1,x2-x1),l=Math.min(7,Math.hypot(x2-x1,y2-y1)*.4);return line(x1,y1,x2,y2,c,w)+`<path d="M${x2-l*Math.cos(a-.5)},${y2-l*Math.sin(a-.5)} L${x2},${y2} L${x2-l*Math.cos(a+.5)},${y2-l*Math.sin(a+.5)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;}
  const slotOrders=[['lower',-1],['slot',0],['upper',1]].map(([key,offset])=>({
    button:app.querySelector('[data-sk-preset="'+key+'"]'),offset
  }));
  function update(){
    const Q=+$('sk-slots').value,p=+$('sk-pairs').value,a=+$('sk-pitch').value;
    for(const {button,offset} of slotOrders){
      const order=Q/p+offset;
      if(button.dataset.order===String(order))continue;
      button.dataset.order=String(order);
      const term=offset<0?'-1':offset>0?'+1':'';
      katex.render('\\nu=Q/p'+term+'='+order,button,{throwOnError:true});
      button.setAttribute('aria-label',(offset===0?'Řád drážkové periodicity':'Řád prostorové harmonické')+' ν = Q/p'+(offset<0?' − 1':offset>0?' + 1':'')+' = '+order);
    }
    let nu=+$('sk-order').value;if(!Number.isFinite(nu)||nu<1||nu>120||!Number.isInteger(nu))return;
    const beta=2*Math.PI*p*a/Q,k=M.skew(nu,Q,p,a),k1=M.skew(1,Q,p,a);
    $('sk-pitch-value').textContent=fmt(a,2)+' × τd';$('sk-mechanical').textContent=fmt(360*a/Q)+'°';$('sk-electrical').textContent=fmt(beta*180/Math.PI)+'°';$('sk-phase').textContent=fmt(nu*beta*180/Math.PI)+'°';
    $('sk-selected').textContent=fmt(Math.abs(k)*100)+' %';$('sk-basic').textContent=fmt(Math.abs(k1)*100)+' %';$('sk-signed').textContent=fmt(Math.abs(k)<1e-12?0:k,3);
    katex.render(String.raw`k_{\mathrm{sk},\nu}=\frac{\sin(\nu\beta/2)}{\nu\beta/2},\quad\beta=p\,\frac{2\pi}{Q}\,a`,$('sk-formula'),{throwOnError:false});
    $('sk-result').textContent=Math.abs(k)<1e-8?'Příspěvky uzavírají mnohoúhelník. Vybraná harmonická v tomto ideálním modelu zaniká.':a===0?'Všechny příspěvky mají stejnou fázi a plně se sečtou.':`Vybraná harmonická si zachová ${fmt(Math.abs(k)*100)} % amplitudy.`+(k<0?' Záporný činitel navíc obrací její fázi.':'');
    const t=+$('sk-slice').value;
    $('sk-slice-value').textContent=fmt(t,2)+' · fáze '+fmt(nu*beta*(t-.5)*180/Math.PI)+'° vůči středu';
    $('sk-slice-color').style.background='hsl('+(190+150*t)+',55%,43%)';
    $('sk-geometry').innerHTML=SkewStator.render({Q,p,a,nu,t,k,compact:document.documentElement.clientWidth<600});
    const N=24,step=M.sinc(nu*beta/(2*N))/N,points=[[0,0]];let x=0,y=0;
    for(let j=0;j<N;j++){const phase=nu*beta*((j+.5)/N-.5);x+=step*Math.cos(phase);y+=step*Math.sin(phase);points.push([x,y]);}
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,scale=Math.min(420/Math.max(.01,Math.max(...xs)-Math.min(...xs)),270/Math.max(.01,Math.max(...ys)-Math.min(...ys)));
    const X=v=>240+(v-cx)*scale,Y=v=>150-(v-cy)*scale;let ph='';for(let j=0;j<N;j++)ph+=arrow(X(points[j][0]),Y(points[j][1]),X(points[j+1][0]),Y(points[j+1][1]),color(j/(N-1)),j===Math.min(N-1,Math.floor(t*N))?5:2);
    if(Math.abs(k)>1e-8)ph+=arrow(X(0),Y(0),X(x),Y(y),'#172f39',4);
    ph+=`<circle cx="${X(0)}" cy="${Y(0)}" r="4" fill="#172f39"/><text x="240" y="335" text-anchor="middle">${Math.abs(k)<1e-8?'Uzavřený součet · výslednice je nulová':'Tmavá výslednice = součet všech úseků'}</text>`;$('sk-phasors').innerHTML=ph;
    let wave=line(40,65,530,65,'#c8d6d0',1);for(const [amp,c]of [[1,'#a7b5ba'],[k,'#007c69']]){let d='';for(let i=0;i<=300;i++){const X=40+i/300*490,Y=65-45*amp*Math.cos(i/300*4*Math.PI);d+=(i?' L':'M')+X+','+Y;}wave+=`<path d="${d}" stroke="${c}" stroke-width="3" fill="none"/>`;}
    $('sk-wave').innerHTML=wave;
    $('sk-spectrum').innerHTML=[['Základní vlna',1],['Harmonická Q/p − 1',Q/p-1],['Drážková periodicita',Q/p],['Harmonická Q/p + 1',Q/p+1]].map(([label,n])=>`<tr><td>${label}</td><td>${n}</td><td>${fmt(Math.abs(M.skew(n,Q,p,a))*100)} %</td></tr>`).join('');
    cancellation?.update();
  }
  app.querySelectorAll('.learning-controls input,.learning-controls select').forEach(el=>el.addEventListener('input',update));
  $('sk-slice').addEventListener('input',update);
  for(const id of ['sk-slots','sk-pairs'])$(id).addEventListener('change',()=>{$('sk-order').value=+$('sk-slots').value/+$('sk-pairs').value;update();});
  app.querySelectorAll('[data-sk-preset]').forEach(b=>b.onclick=()=>{const preset=b.dataset.skPreset,n=+$('sk-slots').value/+$('sk-pairs').value;if(preset==='zero')$('sk-pitch').value=0;else $('sk-order').value=preset==='fundamental'?1:preset==='slot'?n:preset==='lower'?n-1:n+1;update();});
  $('sk-reset').onclick=()=>{$('sk-slots').value=36;$('sk-pairs').value=2;$('sk-pitch').value=1;$('sk-order').value=18;$('sk-slice').value=.5;update();};
  window.addEventListener('resize',update);update();
  cancellation=SkewCancellation.mount(app,()=>({Q:+$('sk-slots').value,p:+$('sk-pairs').value,a:+$('sk-pitch').value,nu:+$('sk-order').value}),state=>{if(state==='zero')$('sk-pitch').value=0;else{$('sk-pitch').value=1;$('sk-order').value=+$('sk-slots').value/+$('sk-pairs').value;}update();});
  SkewCompactLayout(app);
  cancellation.relayout();
  Lab.dispose=()=>{window.removeEventListener('resize',update);cancellation.dispose();};
 }});
})();

