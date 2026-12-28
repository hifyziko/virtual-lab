export const en=new URLSearchParams(location.search).get('lang')==='en'
export const t=(cz,english)=>en?english:cz
const name=t('Hydrogenerátor s Francisovou turbínou','Hydrogenerator with a Francis turbine')
document.documentElement.lang=en?'en':'cs'
document.title=name+' | Virtual Lab'
const option=(key,cz,english)=>'<option value="'+key+'">'+t(cz,english)+'</option>'
const button=(id,cz,english)=>'<button data-id="'+id+'">'+t(cz,english)+'</button>'
const part=(key,cz,english)=>'<button data-part="'+key+'">'+t(cz,english)+'</button>'
const slider=(key,cz,english,v,min=0)=>'<label class="'+key+'">'+t(cz,english)+' <output></output><input type="range" min="'+min+'" max="100" step="1" value="'+v+'" aria-label="'+t(cz,english)+'"></label>'
const langURL=new URL(location.href)
langURL.searchParams.set('lang',en?'cs':'en')
export const layout=`
<header>
  <a class="gallery" href="../index.html#sync">← ${t('Elektrické stroje','Machines')}</a>
  <h1>${name}</h1>
  <div class="actions">
    ${button('guide','Ovládání a výklad','Controls and guide')}
    <a class="lang" href="${langURL.href}">${en?'CZ':'EN'}</a>
  </div>
</header>
<div class="viewport">
  <div class="status"></div>
  <svg class="leader" xmlns="http://www.w3.org/2000/svg"></svg>
  <div class="markers"></div>
  <div class="tool">
    <span>${t('Tažením otáčej · Shift + tažení posouvá','Drag to orbit · Shift + drag to pan')}</span>
    <div class="toolset">
      <select aria-label="${t('Promítání','Projection')}" class="projection">
      ${option('persp','Perspektiva','Perspective')}${option('ortho','Kolmé promítání','Orthographic')}
      ${option('front','Nárys','Front')}${option('right','Bokorys zprava','Right side')}
      ${option('above','Půdorys','Top')}${option('below','Pohled zdola','Bottom')}
      </select>
      ${button('out','−','−')}${button('in','+','+')}${button('reset','Výchozí pohled','Reset view')}${button('labels','Popisky','Labels')}
    </div>
  </div>
</div>
<aside>
  <div class="intro"><div class="kicker"></div><h2></h2><p></p><div class="law"></div></div>
  <div class="pair plan">${button('top','Pohled na rozvod','View linkage')}</div>
  <div class="genparts" hidden>
    ${part('section','Řez sestavou','Section')}${part('rotor','Rotor','Rotor')}
    ${part('stator','Stator','Stator')}${part('pole','Detail pólu','Field pole')}
  </div>
  <div class="stats"><span>${t('Otáčky hřídele','Shaft speed')}<b class="rpm"></b></span><span>${t('Frekvence sítě','Grid frequency')}<b class="freq"></b></span></div>
  <div class="sliders">
    ${slider('spread','Rozložení','Explode',0)}
    ${slider('skin','Průhlednost','Transparency',100)}
    ${slider('valve','Otevření rozvodu','Gate opening',85,25)}
  </div>
  <div class="pair playback">${button('pause','Zastavit','Pause')}${button('flow','Proudění','Flow paths')}</div>
  <div class="foot"><a href="ZDROJE.html" target="_blank" rel="noopener">${t('Zdroje a licence','Sources and licences')} ↗</a></div>
</aside>
<nav aria-label="${t('Pohledy','Views')}"></nav>
<dialog>
  <form method="dialog"><button aria-label="${t('Zavřít','Close')}">×</button></form>
  <h2>${t('Ovládání a výklad','Controls and guide')}</h2>
  ${en?`
  <p>Drag to rotate, use the wheel or pinch to zoom, and hold Shift while dragging to pan. Select a part in the model or use a label to identify it. Switch between views with keys 1–5. X fades the casing, L toggles labels and R restores the camera.</p>
  <h3>Follow the power</h3>
  <p>Start with the complete unit. Water enters the spiral case and turns down through the runner. Follow the common shaft upwards. The rotating field induces a three-phase voltage in the stationary winding.</p>
  <p>Choose Generator, separate the parts, and switch to Front. Count the poles in Rotor view. Eight pole pairs pass a stator coil in one turn. At the grid frequency shown, the synchronous speed follows from the pole pair count.</p>
  <div class="equation"></div>
  <h3>Change the water supply</h3>
  <p>Open Turbine and view the linkage from above. Reduce the gate opening to half. The hydraulic actuators turn the ring and the links rotate each gate. In steady operation on the grid, changing the water supply changes torque and active power while shaft speed remains synchronised.</p>
  <p>This generic teaching model uses illustrative dimensions. Rotation is slowed down. The blue paths show flow direction, not measured speed or pressure. In Runner view they are relative to the moving blades. Separating the parts illustrates their arrangement.</p>`:`
  <p>Tažením otáčej, kolečkem nebo dvěma prsty přibližuj. Shift s tažením posouvá záběr. Klikni na díl nebo jeho popisek. Klávesy 1 až 5 mění pohled, X odkrývá plášť, L přepíná popisky a R vrátí kameru.</p>
  <h3>Od vody k elektřině</h3>
  <p>Začni celkem. Sleduj vodu od přívodu do spirály. V oběžném kole se proud stáčí dolů. Po společném hřídeli teď postupuj nahoru až k rotoru generátoru. Jeho otáčivé magnetické pole indukuje třífázové napětí v pevném vinutí statoru.</p>
  <p>V pohledu Generátor rozlož soustrojí a zvol Nárys. Potom si zobraz jen rotor a spočítej jeho póly. Při jedné otáčce projde kolem cívky osm pólových dvojic. Z frekvence sítě a počtu pólových dvojic vypočítáš synchronní otáčky.</p>
  <div class="equation"></div>
  <h3>Co změní přívod vody</h3>
  <p>V pohledu Turbína zobraz rozvod shora. Zmenši otevření na polovinu. Pístnice pootočí kruhem a táhla natočí každou rozváděcí lopatku. Při ustáleném chodu do sítě se změnou přívodu vody mění moment a činný výkon, zatímco otáčky zůstávají synchronní.</p>
  <p>Jde o obecný výukový model s názornými rozměry a zpomalenou rotací. Modré stopy ukazují směr proudění. V detailu kola jsou vztažené k pohyblivým lopatkám. Nelze z nich odečítat rychlost ani tlak. Rozložení slouží k prohlídce vzájemné polohy dílů.</p>`}
</dialog>`
export const extra=`
#sectionView{--gold:#95ecd6;--cyan:#8ce5db;grid-template-rows:55px 1fr 59px;grid-template-columns:1fr clamp(295px,24vw,355px)}
#sectionView header{padding:0 16px;gap:14px;background:#102330}
#sectionView h1{flex:1;font-size:clamp(16px,1.42vw,24px);line-height:1.13}
#sectionView .actions{display:flex;align-items:center;gap:13px}
#sectionView .lang,#sectionView .gallery{white-space:nowrap;font-size:var(--hf-ui-normal);font-weight:var(--hf-strong)}
#sectionView button[aria-pressed=true]{background:#1b4848;color:#adf7db;border-color:#629784}
#sectionView .actions button{border-color:var(--line)}
#sectionView .stats b{font-size:var(--hf-ui-lead)}
#sectionView aside h2{color:#f3f6f7}
#sectionView .law{color:#aad9db}
#sectionView nav{background:#102330}
#sectionView .intro{min-width:0}
#sectionView dialog{background:#142c39;border:1px solid #47707f;color:white;max-width:min(660px,94vw);max-height:88dvh;border-radius:10px;padding:20px 24px;user-select:text}
#sectionView dialog::backdrop{background:#030b11b9}
#sectionView dialog{max-height:calc(88dvh / var(--model-ui,1))}
#sectionView dialog form{float:right}#sectionView dialog button{font-size:var(--hf-ui-section);padding:1px 9px}
#sectionView dialog p{margin:12px 0}
#sectionView h3{margin-top:16px;color:#99ead5;font-size:var(--hf-ui-lead)}
#sectionView .equation{text-align:center;overflow:auto;padding:9px 0;font-size:var(--hf-ui-medium)}
@media(max-height:700px){#sectionView{grid-template-rows:47px 1fr 48px}#sectionView aside{gap:9px;padding:12px 14px}#sectionView p,#sectionView .law{font-size:var(--hf-ui-note)}#sectionView .stats{padding:5px 0}}
@media(max-width:850px){#sectionView h1{display:none}#sectionView header{padding:0 9px}#sectionView .actions{gap:6px}#sectionView .actions button,#sectionView .gallery,#sectionView .lang{font-size:var(--hf-ui-small)}#sectionView .actions button{padding:4px}}
@media(max-width:820px) and (orientation:portrait){#sectionView{grid-template-columns:100%;grid-template-rows:46px minmax(0,1fr) 44px 38dvh}#sectionView aside{padding:12px;gap:9px}#sectionView .intro{order:2}#sectionView .foot{order:3}#sectionView .stats{order:1}#sectionView .genparts{grid-template-columns:repeat(4,1fr)}#sectionView .genparts button{font-size:var(--hf-ui-tiny);padding:4px 1px}#sectionView .toolset{flex-wrap:wrap}#sectionView nav{gap:2px;justify-content:space-evenly}#sectionView nav button{font-size:var(--hf-ui-tiny);padding:5px 3px}#sectionView .caption{font-size:var(--hf-ui-micro);padding:3px;min-height:23px}#sectionView .status{font-size:var(--hf-ui-micro)}}
@media(max-height:508px) and (orientation:landscape){#sectionView{grid-template-rows:39px 1fr 42px;grid-template-columns:1fr 238px}#sectionView .intro{order:2}#sectionView .foot{order:3}#sectionView nav{gap:1px;justify-content:start}#sectionView nav button{padding:4px;font-size:var(--hf-ui-tiny)}#sectionView .toolset{flex-wrap:wrap}}
`

