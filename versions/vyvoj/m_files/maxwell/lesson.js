(()=>{
'use strict';
const $=id=>document.getElementById(id),M=MaxwellField,T=2*Math.PI;
const format=(v,n=1)=>(Number(v.toFixed(n))||0).toLocaleString('cs-CZ',{minimumFractionDigits:n,maximumFractionDigits:n});
const rendered=new Map();
const math=s=>{if(rendered.size>1800)rendered.clear();if(!rendered.has(s))rendered.set(s,katex.renderToString(s,{throwOnError:true}));return rendered.get(s)};
const decimal=x=>String(x).replaceAll('−','-').replaceAll(',','{,}').replace(/\s/g,'');
const unitTex=u=>u==='%'?'\\%':'\\mathrm{'+u.replace('µ','\\mu ').replace('²','^2').replace('³','^3')+'}';
const degree=x=>decimal(x).replace('°','')+'^\\circ';
function quantity(str){
 const k=str.lastIndexOf(' ');
 return k<0?decimal(str):decimal(str.slice(0,k))+'\\,'+unitTex(str.slice(k+1));
}
function typeset(el,tex){
 if(el.dataset.mxTex===tex&&el.firstElementChild)return;
 el.innerHTML=math(tex);el.dataset.mxTex=tex;
}
function tickLabel(x,y,tex,right=false){
 return '<foreignObject x="'+(x-(right?42:21))+'" y="'+(y-10)+'" width="42" height="20"><div xmlns="http://www.w3.org/1999/xhtml" class="mxTick" style="text-align:'+(right?'right':'center')+'">'+math(tex)+'</div></foreignObject>';
}
const equation=["\\oint_{S}\\mathbf{D}\\cdot\\mathrm d\\mathbf{S}=Q","\\oint_{S}\\mathbf{B}\\cdot\\mathrm d\\mathbf{S}=0","\\oint_{C}\\mathbf{E}\\cdot\\mathrm d\\mathbf{l}=-\\frac{\\mathrm d\\Phi}{\\mathrm dt}","\\oint_{C}\\mathbf{H}\\cdot\\mathrm d\\mathbf{l}=I_\\mathrm{v}+\\frac{\\mathrm d\\psi}{\\mathrm dt}"];
equation.push("U_{\\mathrm{max}}\\approx N\\,\\omega A B_{\\mathrm{max}}");
const differential=["\\operatorname{div}\\mathbf{D}=\\rho","\\operatorname{div}\\mathbf{B}=0","\\operatorname{rot}\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t}","\\operatorname{rot}\\mathbf{H}=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}"];
const lawNames=["Gaussova věta","Rovnice kontinuity magnetického pole","Faradayův indukční zákon","Ampérův zákon celkového proudu"];
const titles=["1 · Gaussova věta","2 · Kontinuita magnetického pole","3 · Faradayův zákon","4 · Zákon celkového proudu"];
const questions=["Na čem závisí elektrický indukční tok?","Jaký je magnetický indukční tok celou koulí?","Kdy je napětí největší?","Co změní vyklenutí plochy?"];
titles.push("5 · Bezdrátové nabíjení");
questions.push("Jak se s frekvencí mění fáze proudů?");
lawNames.push("Napětí v přijímací cívce");
const application={ac:true,phase:0,run:!matchMedia("(prefers-reduced-motion: reduce)").matches,law:2,model:null,both:false,bothTurns:false};


const trials=[
 ['Co obepíná Gaussova plocha '+math('S')+'?',['První závit','Oba závity']],
 ['Kudy pole vstupuje a kudy vystupuje?',['Otočit směr pole']],
 ['Kdy je indukované napětí největší?',['Stálý proud','Maximum toku','Nulový tok']],
 ['Které proudy obepíná křivka '+math('C')+'?',['Osm závitů','Mimo vinutí']]
];
const currentSign=value=>Math.abs(value)<1e-5?'=0':value>0?'>0':'<0';
const defaults=()=>[{}, {r:2.7,x:3,cut:76,rev:false},{lift:0,actual:0,r:4,f:.5,t:0,run:true,rev:false},{z:2.7,showE:true,volts:1,i:3,r:4.7,cap:true,bend:false}].map(s=>({...s,lines:true,motion:true}));
const states=defaults();
let tab=0,s,frame,bench,clock=0,ended=false,building=false,plotData;
const explanations=[
 "",
 "<p><b>Uzavři jen jeden konec magnetu.</b> Posuň kouli tak, aby v ní byl severní konec. Zvětši průhlednost magnetu, pak magnet přepóluj. Zelené značky označují průchod indukčních čar ven z koule, oranžové dovnitř. Porovnej magnetické indukční toky oběma polokoulemi. Obrátí se jejich znaménka, součet zůstane nulový.</p><p><b>Co znamená nula.</b> Přes uzavřenou plochu <span data-tex=\"S\"></span> je celkový magnetický indukční tok nulový, ne však tok jednotlivými částmi plochy ani magnetická indukce <span data-tex=\"\\mathbf{B}\"></span> v jejích bodech. Vnější normály na obou polokoulích míří ven a tok se udává ve weberech. Indukční čáry tyčového magnetu nemají na jeho koncích začátek ani konec.</p><p><b>Co ukazuje model.</b> Magnet je nahrazen soustavou proudových smyček. Tok každou polokoulí se získá z toku společným středovým diskem s příslušnou orientací; nulový součet není druhým nezávislým měřením.</p>",
 "<p><b>Zastav magnet u závitu.</b> I když je magnetický indukční tok nenulový, při nehybném magnetu i závitu je napětí nulové. Znovu spusť pohyb a porovnej modrý průběh magnetického indukčního toku s napětím. Když tok klesá nejrychleji, je při zvolené orientaci kladné napětí největší. Při stejné poloze a opačné rychlosti se jeho znaménko obrátí.</p><p><b>Pevná křivka.</b> Cirkulace intenzity elektrického pole <span data-tex=\"\\mathbf{E}\"></span> po pevné uzavřené křivce <span data-tex=\"C\"></span> je záporná časová změna magnetického toku <span data-tex=\"\\Phi=\\int_S\\mathbf{B}\\cdot\\mathrm d\\mathbf{S}\"></span> přes jí ohraničenou plochu. Kladná normála míří vzhůru a kladný oběh je při pohledu shora proti směru hodinových ručiček. Znaménko vyjadřuje Lenzův zákon: kdyby se závit uzavřel, indukovaný proud by svým účinkem působil proti změně toku.</p><p><b>Pohyb závitu.</b> Zastav magnet a posuň závit. K elektromotorickému napětí pohybujícího se obvodu přispívá také magnetická síla na náboje pohybující se s vodičem. Vztah pro samotnou cirkulaci <span data-tex=\"\\mathbf{E}\"></span> v rámečku je pro pevnou křivku; nelze do něj bez dalšího dosadit změnu toku pohybujícím se obvodem.</p><p><b>Co ukazuje voltmetr.</b> Závit je mezi svorkami A a B rozpojený. Čárkovaná část uzavírá integrační křivku, ne vodivý obvod. Voltmetr snímá <span data-tex=\"U_{AB}\"></span> naprázdno; v idealizovaném měření závitem neteče proud. Jantarové šipky ukazují indukované elektrické pole od pohybu magnetu, modré vzorky magnetické indukce. Graf zachycuje posledních pět sekund.</p>",
 "<p><b>Stejná hranice, dvě plochy.</b> Ponech vodivostní (kondukční) proud přívodem <span data-tex=\"I=3\\,\\mathrm A\"></span>. Zelená kružnice leží v jedné rovině. Při šikmém pohledu ji vidíš jako elipsu. Přepínačem Rovná a Vyklenutá měníš pouze fialovou plochu uvnitř této hranice. Rovnou plochu nad deskami protíná přívod. Vyklenutou plochu se stejnou hranicí vodič míjí. Porovnej oba posuvné proudy. Platí <span data-tex=\"I_{\\mathrm p,\\text{vyklenutá}}-I_{\\mathrm p,\\text{rovná}}=I\"></span>. Rozdíl odpovídá časové změně náboje na desce mezi plochami. Na obou plochách je stejný součet vodivostního a posuvného proudu.</p><p><b>Co protíná plochu?</b> Vodivostní proud <span data-tex=\"I_\\mathrm{v}=\\int_S\\mathbf J\\cdot\\mathrm d\\mathbf S\"></span> je dán pohybem volných nábojů. Elektrický indukční tok <span data-tex=\"\\psi=\\int_S\\mathbf D\\cdot\\mathrm d\\mathbf S\"></span> měříme v coulombech. Jeho časová změna na pevné ploše je Maxwellův posuvný proud <span data-tex=\"I_\\mathrm{p}=\\frac{\\mathrm d\\psi}{\\mathrm dt}=\\int_S\\frac{\\partial\\mathbf D}{\\partial t}\\cdot\\mathrm d\\mathbf S\"></span>. Hustota posuvného proudu v bodě je <span data-tex=\"\\mathbf J_{\\mathrm p}=\\partial\\mathbf D/\\partial t\"></span> v ampérech na metr čtvereční. Nosiče náboje mezerou mezi deskami nepřecházejí.</p><p><b>Co měříme podél kružnice?</b> Cirkulace intenzity magnetického pole je integrál tečné složky po uzavřené křivce. V tomto osově souměrném pokusu je tečná složka po celé kružnici stejná, takže <span data-tex=\"\\oint_C\\mathbf H\\cdot\\mathrm d\\mathbf l=2\\pi r H_{\\mathrm t}=I_\\mathrm{v}+I_\\mathrm{p}\"></span>. Celkový proud je v ampérech, tečná složka v ampérech na metr. Kladný oběh je při pohledu shora proti směru hodinových ručiček. Obrať proud a sleduj znaménko. U přímého vodiče zvětši poloměr. Intenzita klesne, obvod se prodlouží a integrál zůstane stejný.</p><p><b>Zachyť celý proud.</b> Stiskni Mezi desky a zvětšuj poloměr. Ve střední rovině protíná krajní zobrazená siločára kruh při <span data-tex=\"r=6{,}5\\,\\mathrm{cm}\"></span>. V tomto místě dosáhne posuvný proud proudu přívodem. Dál už se nemění, zatímco tečná složka intenzity klesá.</p><p><b>Meze názorného modelu.</b> Započítáváme rozptylové pole až po krajní vykreslenou siločáru. Tok uvnitř tohoto svazku přepočítáváme na celý tok desky. Skutečné pole za touto hranicí nekončí. Skrytí šipek hranici nemění. Vně desek se siločáry stáčejí zpět, a tak může být posuvný proud rovnou plochou záporný. Při změně výšky se změní i poloměr potřebný k zachycení svazku. Napětí určuje polaritu pole, proud rychlost změny náboje.</p>"
];
function renderTex(root){for(const el of root.querySelectorAll('[data-tex]'))if(!el.firstElementChild)el.innerHTML=math(el.dataset.tex)}
function story(){
 const theory=$('story'), electric=$('electricStory');
 electric.hidden=tab!==0;
 if(tab===4){
  theory.innerHTML=String.raw`<h3>Čtyři zákony na jedné nabíječce</h3>
   <p><b>1 · Gaussova věta</b> Nastav napětí mezi sousedními závity a sleduj jejich přivrácené strany. Na jedné se hromadí kladný náboj, na druhé stejně velký záporný náboj. Šipky elektrické indukce \(\mathbf D\) míří od kladného náboje k zápornému. Otoč polaritu a sleduj, co se stane se směrem šipek a znaménkem toku.</p>
   <p>Zelená čárkovaná čára je řez uzavřenou plochou \(S\). Oba pásky pokračují za hranice výřezu. Když plocha obepíná úsek prvního pásku, je tok \(\psi=Q_1\). Zvol Oba závity. Pole mezi nimi zůstává, ale \(\psi=Q_1+Q_2=0\). Vzájemné ukládání náboje při rozdílu potenciálů se projevuje jako mezizávitová kapacita.</p>
   <p><b>Model krátkého úseku.</b> Uvažujeme dvě rovnoběžné měděné stěny délky \(80\,\mathrm{mm}\) a výšky \(3{,}4\,\mathrm{mm}\) s plochou \(A\), oddělené vzduchem šířky \(d=0{,}5\,\mathrm{mm}\). Zanedbáváme okrajová pole a ostatní závity. Pro zadané napětí \(U_{12}\) platí \(Q_1=C_{12}U_{12}\), kde \(C_{12}\approx\varepsilon_0 A/d\) a \(\varepsilon_0\) je permitivita vakua. Jde o místní elektrostatickou aproximaci. Napětí volíš nezávisle na obvodovém výpočtu nabíječky. Značky udávají polaritu, šířka šipek naznačuje velikost pole.</p>
   <p><b>2 · Kontinuita magnetického pole</b> Obrať směr pole. Na průsvitné uzavřené ploše zelené šipky označují místa, kde normálová složka magnetické indukce míří ven; oranžové dovnitř. Za půl periody se jejich role obrátí. Oba schematické grafy toku mají společné měřítko. Oddělené toky jsou numerické integrály přes kladné a záporné části povrchu. Výpočet z interpolovaných vzorků nemusí dát přesně nulu; nulový výsledný tok předpovídá Maxwellova rovnice.</p>
   <p><b>3 · Faradayův zákon</b> Porovnej schematické průběhy. Každý má vlastní měřítko. Při maximu toku je napětí nulové. Při průchodu toku nulou je velikost napětí největší. První graf je magnetický tok od vysílače sečtený přes závity přijímače podle jejich orientace (\(\Psi_{21}=Mi_1\)). Druhý ukazuje pouze napětí, které tato složka indukuje (\(u_{21}=-\mathrm d\Psi_{21}/\mathrm dt\)), nikoli svorkové napětí pod zátěží. Modré šipky skrz obě části přijímače ukazují orientaci toku od vysílače. Oranžové šipky na obvodu ukazují smysl indukovaného napětí. Tenké siločáry odpovídají součtu polí obou cívek. V ustáleném DC tok zůstává, jeho časová změna i indukované napětí jsou nulové. V AC způsobí indukované napětí proud v uzavřené přijímací větvi.</p>
   <p><b>4 · Zákon celkového proudu</b> Obepni vinutí vysílače. Zelená křivka \(C\) obepíná osm souhlasně orientovaných úseků závitů. Otoč model a podívej se zespodu. Sleduj, kde měděné pásky procházejí průsvitnou plochou uvnitř křivky. Oba grafy proudů mají společné měřítko. Porovnej výšky průběhů při stejné fázi. Každým úsekem prochází stejný vodivostní proud, tedy \(I_\mathrm{v}=8i_1\). Přesuň křivku mimo vinutí. Plochu už neprotíná žádný vodič a cirkulace je přibližně nulová, i když pole v okolí zůstává. V magnetokvazistatickém modelu zanedbáváme posuvný proud. V obecném vztahu značí \(\psi\) elektrický indukční tok pevnou plochou \(S\) ohraničenou křivkou \(C\). Platí \(\mathrm d\psi/\mathrm dt=\int_S(\partial\mathbf D/\partial t)\cdot\mathrm d\mathbf S\).</p>
   <p><b>Grafy.</b> U cívek sleduj znaménka okamžitých proudů \(i_1\) a \(i_2\) vzhledem ke zvoleným kladným směrům. Tažením po grafu zastavíš děj na zvolené fázi. Obě svislice označují tentýž okamžik. Tečna v grafu toku ukazuje rychlost jeho změny. Při ustáleném proudu jsou hodnoty konstantní.</p>
   <p><b>Model LCC–S.</b> Kompenzaci zahrnujeme pouze do výpočtu proudů vinutí. Sekundární větev je uzavřená přes kompenzační kapacitu a odporovou zátěž \(10\,\Omega\). Při \(85\,\mathrm{kHz}\) se proud přijímače v tomto modelu zpožďuje o \(90^\circ\) vůči proudu vysílače. Fázi měříme od kladného maxima napětí zdroje, grafy ukazují jednu periodu. DC znamená ustálený stejnosměrný proud mimo kompenzační obvod, nikoli stejnosměrné napájení celého LCC–S. Prostorové čáry zobrazují magnetickou indukci z pole obou vinutí v magnetokvazistatické aproximaci. Nejde o úplné řešení elektrického pole ani o měření skutečné nabíječky.</p>`.replace(/\\\((.*?)\\\)/g,(_,formula)=>math(formula));
  $('explanation').showModal();return
 }
 theory.innerHTML='<h3>'+lawNames[tab]+'</h3><div class="mxLaw" aria-label="Integrální a diferenciální tvar"><div>'+math(equation[tab])+'</div><div>'+math(differential[tab])+'</div></div>';
 const detail=[
  'Kružnice je řez uzavřenou kulovou plochou. Tok se počítá celou plochou koule. Přetáhni sondu '+math('P')+' přímo na náboj a pak kousek vedle. Všimni si změny směru šipek na malé kouli. Mimo náboje je divergence nulová, i když původní velká koule obsahuje náboj. Hustota volného náboje ρ je u bodového náboje singulární. Podíl náboje a objemu je jen průměr. Podobně vně nabitého válce může být pole nenulové i v místě bez náboje.</p><p>J. Kotlan, Elektrostatické pole, 1. část, s. 6.',
  'Táhni sondu '+math('P')+' od pólu S k pólu J. Sleduj změnu směru pole a pak změň poloměr velké koule. Toky polokoulemi se mění, ale jejich součet zůstává nulový. Ani uvnitř magnetu nemají čáry magnetické indukce začátek ani konec.',
  'Nech magnet kmitat a změň poloměr závitu. Posuň sondu '+math('P')+' z osy stranou. Sleduj, jak se nakloní vektor rotace. Vrať ji na osu a porovnej při stejné fázi napětí s rotací. Napětí závisí na celé ploše, místní změna magnetické indukce na poloměru nezávisí. Kladný směr určuje normála toku. Při ručním posunu závitu se do napětí přidává pohybový příspěvek. Místní derivace sleduje změnu pole v pevném bodě pouze od pohybu magnetu.',
  'U přímého vodiče je na kružnici mimo vodič rotace nulová, přesto křivka obepíná proud. Zvol <b>Kondenzátor</b>. Přetáhni sondu '+math('P')+' ze středu mezery k okraji desek a sleduj, jak se mění rotace '+math('\\mathbf H')+'. V mezeře je hustota vodivostního proudu nulová. Rotaci magnetického pole zde určuje časová změna elektrické indukce. Vyklenutí plochy při stejné křivce odečet nezmění. Model předpokládá, že se rozložení náboje na deskách mění úměrně celkovému náboji.'
 ];
 theory.insertAdjacentHTML('beforeend','<h3>Diferenciální pohled</h3><p>Přepni na Diferenciální. Táhni terč P myší nebo prstem. Šipkami ho jemně posuneš, klávesou Home vrátíš. Souřadnice i složky vektoru čti v pořadí vodorovně doprava a svisle nahoru v čelním řezu. U závitu a kondenzátoru se osový řez natáčí s pohledem. Vodič a desky nemají v tomto modelu rozlišené rozložení proudu. '+(tab<2?'Divergence udává limitu toku uzavřenou plochou děleného objemem, když se plocha stahuje k bodu.':'Složku rotace ve směru normály získáš jako limitu cirkulace po obvodu malé plošky dělené jejím obsahem. Směr oběhu určuje pravidlo pravé ruky.')+'</p><p>'+(tab<2?'Lupa ukazuje osový řez malou koulí. Šipka uprostřed udává směr pole v bodě '+math('P')+'. Zelené šipky míří ven a hnědé dovnitř. Ukazují směr pole, jejich počet neudává tok.':'Přímá šipka ukazuje vektor rotace v osovém řezu. Zakřivené šipky naznačují oběh v kolmé rovině podle pravidla pravé ruky. Jejich velikost je názorná. Nulová rotace připouští nenulové pole.')+'</p><p>'+detail[tab]+'</p>');
 if(tab)theory.insertAdjacentHTML('beforeend',explanations[tab]+'<p><b>Ovládání.</b> Tažením popisku posuneš měřicí objekt. Tažením pozadí scénu otočíš, kolečkem ji přiblížíš.</p>');
 renderTex(theory);$('explanation').showModal();
}
function slider(id,label,min,max,step,unit){
 return '<label>'+label+'<output id="out'+id+'"></output><input id="'+id+'" data-unit="'+unit+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[id]+'"></label>'
}
const check=(id,title)=>'<label><input id="'+id+'" type="checkbox" '+(s[id]?'checked':'')+'> '+title+'</label>';
function position(id,v){
 const el=$(id);if(!el)return;
 el.value=v;s[id]=+el.value;sync()
}
function sync(){
 if(tab===3){
  const gap=s.cap&&Math.abs(s.z)<=1.2;
  const plate=s.cap&&Math.abs(s.z)>1.2&&Math.abs(s.z)<1.6;
  $('r').min=plate?'3.7':'.6';
  if(s.r<+$('r').min)s.r=+$('r').min;
  if(!s.cap||gap||plate||s.r<3.6)s.bend=false;
  $('surface').hidden=!s.cap;
  $('bow').disabled=gap||plate||s.r<3.6;
  $('mxBalance').hidden=!s.cap||$('bow').disabled;
  $('volts').parentElement.hidden=$('showE').parentElement.hidden=!s.cap;
  $('gap').textContent=gap?'Nad desky':'Mezi desky';
  for(const [id,on] of Object.entries({wire:!s.cap,capacitor:s.cap,flat:!s.bend,bow:s.bend}))$(id).setAttribute('aria-pressed',on);
 }
 for(const el of document.querySelectorAll('#settings input[type=range]')){
  el.value=s[el.id];typeset($('out'+el.id),quantity(format(s[el.id],el.id==='cut'?0:1)+' '+el.dataset.unit));
 }
 if(tab===2)$('run').textContent=s.run?'Zastavit magnet':'Rozkmitat magnet';
 $('handle').dataset.axis=tab===1?'x':'z';
 const B='<b class="mag">'+math('\\mathbf B')+' · magnetická indukce</b>';
 const E='<b class="elec">'+math('\\mathbf E')+' · intenzita elektrického pole</b>';
 $('badge').innerHTML=['',B+'<span><i style="color:#008468">●</i> Výstup　<i style="color:#b16b04">●</i> Vstup</span>',B+E,
 '<b class="mag">'+math('\\mathbf H')+' · intenzita magnetického pole</b>'+(s.cap?E:'')][tab];
 $('handle').innerHTML=['','Gaussova koule','Snímací závit','Integrační křivka '+math('C')][tab];
 $('handle').className=tab===2?'copper':'';
 $('region').innerHTML=tab===3?(s.cap?(Math.abs(s.z)<=1.2?'Mezi deskami':Math.abs(s.z)<1.6?'U okraje desky':s.z>0?'Nad deskami':'Pod deskami'):'Přímý vodič'):tab===2?'Voltmetr · napětí naprázdno '+math('U_{AB}'):'Uzavřená plocha';
}
function dimension(spatial){
 $('view2').setAttribute('aria-pressed',!spatial);
 $('view3').setAttribute('aria-pressed',spatial);
 $('front').hidden=!spatial;
}
$('view2').onclick=()=>dimension(false);
$('view3').onclick=()=>dimension(true);

let knownPhase=-999,ddViewer=null;
const setting=(p)=>DDWpt.wrap(p).toLocaleString('cs-CZ',{maximumFractionDigits:0})+'\u00b0';

function appPause(deg){
 application.run=false;application.phase=(deg%360+360)%360;applicationView();
}
function trialButton(label,action){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;$('mxTrialButtons').append(b);return b;
}
function currentTerms(){
 return '<div class="mxFluxDef">'+math('\\psi=\\int_S\\mathbf D\\cdot\\mathrm d\\mathbf S')+'</div><div>Elektrický indukční tok plochou '+math('S')+' '+math('(\\mathrm C)')+'</div><div>'+math('I_{\\mathrm p}=\\mathrm d\\psi/\\mathrm dt')+' – posuvný proud '+math('(\\mathrm A)')+'</div>';
}
const plotSides=['Left','Right'];
function drawSignals(samples,labels){
 const box=$('mxLeftTrace').ownerSVGElement;
 const width=box.clientWidth||417,height=box.clientHeight||222;
 const x0=27,w=width-x0-21,mid=(height-20)/2,amp=Math.max(1,mid-15);
 application.axes={x0,w,mid,amp};
 application.scales=plotSides.map((_,k)=>{
  const peak=Math.max(...samples.map(v=>Math.abs(v[k]||0)));
  if(peak<1e-10)return 1;
  return peak;
 });
 if(application.law===1)application.scales.fill(Math.max(...application.scales));
 // Keep both current axes fixed when the contour moves off the winding.
 if(application.law===3)application.scales.fill(8*application.scales[0]);
 for(const [k,id] of plotSides.entries()){
  const data=samples.map(v=>v[k]),scale=application.scales[k];
  const svg=$('mx'+id+'Trace').ownerSVGElement;
  svg.setAttribute('viewBox','0 0 '+width+' '+height);
  
  const grid=[];
  for(let j=0;j<=4;j++){
   const x=x0+w*j/4,y=mid+amp*(1-j/2);
   if(application.ac)grid.push('<path d="M'+x+' '+(mid-4)+'v8"/>');
   if(j===0||j===4)grid.push('<path opacity=".36" stroke-dasharray="2 5" d="M'+x0+' '+y+'h'+w+'"/>');
   if(application.ac)grid.push(tickLabel(x,height-10,degree(j*90)));
   if(j%2===0)grid.push(tickLabel(x0-8,y,["-","0","+"][j/2],true));
  }
  if(!application.ac)grid.push('<text x="'+(x0+w/2)+'" y="'+(height-5)+'" text-anchor="middle">Ustálený stav</text>');
  svg.innerHTML='<g class="ddGrid">'+grid.join('')+'</g><path class="mxZero" d="M'+x0+' '+mid+'h'+w+'"/><path id="mx'+id+'Trace" class="mxTrace"/>'+(k?'':'<path id="mxTangent" stroke="#a2511c" stroke-width="2.2" fill="none" stroke-dasharray="6 4"/>')+'<line id="mx'+id+'Cursor" y1="6" y2="'+(height-22)+'" class="mxCursor"/><circle id="mx'+id+'Dot" r="5" class="mxDot"/>';
  $('mx'+id+'Name').innerHTML=labels[k];
  $('mx'+id+'Value').textContent='schematicky';
  const d=data.map((a,j)=>(j?'L':'M')+(x0+w*j/(data.length-1)).toFixed(2)+' '+(mid-amp*a/scale).toFixed(2)).join('');
  const trace=$('mx'+id+'Trace');
  trace.setAttribute('d',d);
  trace.insertAdjacentHTML('beforebegin',ChartUnderlight.svg('mxGlow'+id,d,'currentColor',mid));
  function seek(e){
   const b=svg.getBoundingClientRect();
   const value=Math.max(0,Math.min(360,((e.clientX-b.left)*width/b.width-x0)*360/w));
   application.run=false;application.phase=value;
   $('mxPlay').textContent='Spustit';applicationFrame();
  }
  svg.onpointerdown=e=>{if(application.ac){svg.setPointerCapture(e.pointerId);seek(e)}};
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))seek(e)};
 }
}
new ResizeObserver(()=>{
 if(application.model && !$('mxApplication').hidden){drawTrial();applicationFrame()}
}).observe($('mxLeftTrace').ownerSVGElement);
function trackSignals(values,slope){
 const {x0,w,mid,amp}=application.axes;
 const x=x0+w*application.phase/360;
 for(const [k,id] of plotSides.entries()){
  const y=mid-amp*values[k]/application.scales[k];
  const cursor=$('mx'+id+'Cursor'),dot=$('mx'+id+'Dot');
  cursor.style.visibility=dot.style.visibility=application.ac?'visible':'hidden';
  cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  if(!k){
   const t=$('mxTangent'),dy=-amp*slope/application.scales[0]*T/w;
   const left=Math.min(35,x-x0),right=Math.min(35,x0+w-x);
   t.setAttribute('d',slope==null||!application.ac?'':'M'+(x-left)+' '+(y-left*dy)+'L'+(x+right)+' '+(y+right*dy));
  }
 }
}
function lawDetail(n){
 $('ddFormula').innerHTML=math([
  '\\oint_S\\mathbf D\\cdot\\mathrm d\\mathbf S=Q',
  '\\oint_S\\mathbf B\\cdot\\mathrm d\\mathbf S=0',
  'u_{21}=-\\mathrm d\\Psi_{21}/\\mathrm dt',
  '\\oint_C\\mathbf H\\cdot\\mathrm d\\mathbf l\\approx I_{\\mathrm v}'
 ][n]);
 $('ddValue').textContent='';
 $('ddKey').innerHTML=[
  'Vysílač · mezizávitová kapacita',
  '<b style="color:#b45c1f">Vstup</b> · <b style="color:#027358">výstup</b>',
  '<b style="color:#2466a5">Tok od vysílače</b> · <b style="color:#ab4e0b">indukované napětí</b>',
  'Zelená křivka '+math('C')+' · proud ve vinutí'
 ][n];
}
function signalValues(p,i,j){
 const {model:v,ac,law:n,both}=application,W=DDWpt;
 if(n===1){const {into,out}=DDWpt3.fluxSplit(i,j);return [into,out]}
 if(n===2){const [,,lambda,u]=W.lesson(v,ac,p);return [lambda*1e6,u]}
 return [i,both?0:8*i];
}
function updateTrialReadout(p,i,j){
 const n=application.law,values=signalValues(p,i,j);
 if(n===3)typeset($('ddValue'),application.both?'=0':'=8i_1');
 trackSignals(values,n===2?-values[1]*1e6/(T*application.model.f):null);
}
function drawSkin(){
 const both=application.bothTurns,u=Number($('mxTurnVoltage').value);
 const capacitance=8.8541878128e-12*.08*.0034/.0005;
 const q=capacitance*u*1e12,charge=x=>quantity(format(x,1)+' pC');
 $('mxPill').setAttribute('width',both?340:170);
 const shapes=[];
 for(let y=23;y<=295&&u;y+=34){
  for(const x of [112,248]){
   const plus=(x===112)===(u>0);
   shapes.push('<g transform="translate('+x+' '+y+')"><circle r="10" fill="'+(plus?'#b63322':'#175897')+'"/><path stroke="white" stroke-width="2.4" d="M-5 0H5'+(plus?'M0 -5V5':'')+'"/></g>');
  }
  shapes.push('<path fill="#ad510d" transform="translate(180 '+y+') scale('+Math.sign(u)+' '+(.5+.045*Math.abs(u))+')" d="M-52 -2H37V-8L52 0 37 8V2H-52Z"/>');
 }
 $('mxSkinField').innerHTML=shapes.join('');
 typeset($('mxVoltageRead'),'U_{12}='+quantity(u+' V'));
 typeset($('mxQ1'),'Q_1='+charge(q));
 typeset($('mxQ2'),'Q_2='+charge(-q));
 typeset($('mxSkinResult'),'\\psi='+(both?'Q_1+Q_2':'Q_1')+'='+charge(both?0:q));
 typeset($('ddValue'),'='+charge(both?0:q));
 for(const [k,b] of [...$('mxTrialButtons').children].entries())b.setAttribute('aria-pressed',String(k===+both));
}
$('mxTurnVoltage').oninput=drawSkin;
function applicationFrame(){
 if(application.law===0)return;
 const W=DDWpt,p=application.phase*T/360,v=application.model;
 const i=application.ac?W.instant(v.tx,p):1,j=application.ac?W.instant(v.rx,p):0;
 const deg=Math.round(application.phase);
 typeset($('mxPhaseRead'),degree(deg));$('mxPhase').value=deg;
 typeset($('mxTxCurrent'),'i_1'+currentSign(i));
 typeset($('mxRxCurrent'),'i_2'+currentSign(j));
 typeset($('mxInstantB'),quantity(format(W.mag(W.sample(-.205,.09,i,j)),1)+' µT'));
 updateTrialReadout(p,i,j);
 const bucket=Math.round(application.phase/3), key=application.law+':'+(application.ac?v.f+':'+bucket:'dc');
 if(key!==knownPhase){knownPhase=key;ddViewer?.update(i,j,key,W.lesson(v,application.ac,p))}
}

function drawTrial(){
 if(application.law===0){drawSkin();return}
 const {law:n,model:v,ac}=application,W=DDWpt;
 const samples=Array.from({length:145},(_,k)=>{
  const p=T*k/144;
  return signalValues(p,ac?W.instant(v.tx,p):1,ac?W.instant(v.rx,p):0);
 });
 const labels=[
  null,
  ['Tok dovnitř plochy','Tok ven z plochy'],
  ['Spřažený tok · '+math('\\Psi_{21}'),'Indukované napětí · '+math('u_{21}')],
  ['Proud závitem · '+math('i_1'),'Vodivostní proud · '+math('I_{\\mathrm v}')]
 ];
 drawSignals(samples,labels[n]);
 if(n===3)for(const [k,b] of [...$('mxTrialButtons').children].entries())b.setAttribute('aria-pressed',String(+(application.both)===k));
}
function selectApplicationLaw(i){
 application.law=i;lawDetail(i);
 $('mxAppControls').classList.toggle('mxSkinMode',i===0);
 $('question').hidden=i!==3;$('question').classList.remove('local');
 if(i===3)$('question').innerHTML=currentTerms();
 $('lawName').textContent=lawNames[i];$('equation').innerHTML=math(equation[i]);
 $('mxTrialTitle').innerHTML=trials[i][0];$('mxTrialButtons').replaceChildren();
 $('mxApplication').dataset.law=String(i);
 const V=()=>application.model||DDWpt.solve(+$('mxFreq').value*1000);
 if(i===0){
  trials[0][1].forEach((label,k)=>trialButton(label,()=>{application.bothTurns=!!k;drawSkin()}));
 }else if(i===3){
  for(const [k,label] of trials[i][1].entries())trialButton(label,()=>{
   application.both=!!k;
   ddViewer?.select(i,application.both);drawTrial();applicationFrame();
  });
 }else if(i===1){
  trialButton(trials[i][1][0],()=>{const wasAc=application.ac;application.ac=true;appPause(wasAc?application.phase+180:-DDWpt.angle(V().tx)+180)});
 }else{
  trialButton(trials[i][1][0],()=>{application.ac=false;appPause(0)});
  trialButton(trials[i][1][1],()=>{application.ac=true;appPause(-DDWpt.angle(V().tx))});
  trialButton(trials[i][1][2],()=>{application.ac=true;appPause(-DDWpt.angle(V().tx)+90)});
 }
 ddViewer?.select(i,application.both);
 for(const b of $('mxLaws').children)b.setAttribute('aria-pressed',String(+b.dataset.mxLaw===i));
 if(application.model){drawTrial();applicationFrame()}
}
function applicationView(){
 const W=DDWpt,f=+$('mxFreq').value,v=W.solve(f*1000);
 if(!ddViewer&&$('mxDdError').hidden){
  try{
   ddViewer=DDWpt3.make($('mxDdCanvas'),$('mxZones'));
   $('mxDdHome').onclick=ddViewer.home;$('mxDdFront').onclick=ddViewer.front;$('mxDdBottom').onclick=ddViewer.below;
   $('mxDdZoomOut').onclick=()=>ddViewer.zoom(.84);$('mxDdZoomIn').onclick=()=>ddViewer.zoom(1.19);
  }catch(err){console.error(err);$('mxDdError').hidden=false}
 }
 ddViewer?.select(application.law,application.both);
 application.model=v;
 typeset($('mxFreqRead'),quantity(f+' kHz'));$('mxFreq').disabled=!application.ac;
 $('mxInput').innerHTML=application.ac?'LCC–S · '+math(quantity(f+' kHz')):'Ustálený stejnosměrný proud';
 $('mxOutput').innerHTML=application.ac?math(degree(setting(v.diff))):'—';
 $('mxPhaseSource').innerHTML=application.ac?math(degree(setting(v.pTx))+' / '+degree(setting(v.pRx))):'—';
 $('mxAc').setAttribute('aria-pressed',application.ac);$('mxDc').setAttribute('aria-pressed',!application.ac);
 $('mxPlay').disabled=$('mxPhase').disabled=!application.ac;
 $('mxPlay').textContent=application.run?'Pozastavit':'Spustit';
 drawTrial();applicationFrame();
}
// Magnified meridional section or local rotational part viewed from +normal.
// CSS fit transforms do not change clientWidth. Sample the displayed size instead.
window.mxPixelRatio=canvas=>{
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const scale=canvas.getBoundingClientRect().width/w;
 // Supersample narrow tubes even on standard-density monitors. Cap GPU memory.
 const display=scale*(window.devicePixelRatio||1);
 const density=Math.max(2,Math.ceil(display*1.35*4)/4);
 return Math.min(4,Math.sqrt(6000000/(w*h)),4096/Math.max(w,h),density);
};
const svgNS='http://www.w3.org/2000/svg';
const lens=document.createElementNS(svgNS,'svg'),pin=document.createElement('button');
lens.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
lens.id='mxProbeLens';lens.setAttribute('aria-hidden','true');
pin.id='mxProbePin';
pin.title='Sonda P · táhni nebo použij šipky · Home vrátí sondu';
pin.setAttribute('aria-label',pin.title);
pin.innerHTML='<svg width="44" height="44" viewBox="0 0 44 44"><g stroke="#fff" stroke-width="5" fill="none"><circle cx="22" cy="22" r="12"/><path d="M22 4v11m0 14v11M4 22h11m14 0h11"/></g><g stroke="#00645e" stroke-width="2.4" fill="none"><circle cx="22" cy="22" r="12"/><path d="M22 4v11m0 14v11M4 22h11m14 0h11"/></g><circle cx="22" cy="22" r="4" fill="#00645e" stroke="white" stroke-width="1.5"/></svg>';
const probeDefaults=[[-.45,.3],[3.6,.6],[0,-4.35],[1.5,0]];
const positions=probeDefaults.map(p=>p.slice());
let drag,rotation=[0,0],onRight=false;
const sensor={draw:drawProbe,get point(){return positions[tab]}};
function moveProbe(u,v,snap=false){
 const limit=tab===0?2.16:9;
 const point=[u,v].map(a=>Math.max(-limit,Math.min(limit,a)));
 if(!point.every(Number.isFinite))return;
 const [x,y]=sensor.project(point);
 if(x<10||y<10||x>sensor.width-10||y>sensor.height-10)return;
 if(snap&&tab===0)for(const charge of sensor.charges){
  const [a,b]=sensor.project(charge);
  if(Math.hypot(x-a,y-b)<9){positions[tab]=charge.slice(0,2);return}
 }
 positions[tab]=point;
}
pin.onpointerdown=e=>{
 e.preventDefault();e.stopPropagation();pin.focus({preventScroll:true});
 pin.setPointerCapture(e.pointerId);
 const [x,y]=sensor.inverse(e);
 drag=[sensor.point[0]-x,sensor.point[1]-y];
};
pin.onpointermove=e=>{
 if(!drag||!pin.hasPointerCapture(e.pointerId))return;
 const [x,y]=sensor.inverse(e);
 moveProbe(x+drag[0],y+drag[1],true);
};
pin.onlostpointercapture=()=>{drag=null};
pin.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
 if(e.key==='Home')positions[tab]=probeDefaults[tab].slice();
 else if(delta){
  const step=(tab ? .1 : .01)*(e.shiftKey?5:1);
  moveProbe(sensor.point[0]+delta[0]*step,sensor.point[1]+delta[1]*step);
 }else return;
 e.preventDefault();e.stopPropagation();
};
function drawProbe(canvas,project,inverse,sample,singular=false,charges=[]){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 Object.assign(sensor,{project,inverse,width:w,height:h,charges});
 const [u,v]=sensor.point,[x,y]=project(sensor.point);
 if(lens.parentNode!==canvas.parentNode)canvas.parentNode.append(lens,pin);
 pin.style.left=Math.max(20,Math.min(w-20,x))+'px';
 pin.style.top=Math.max(20,Math.min(h-20,y))+'px';
 const scale=Math.min(1.12,w/490,h/430),r=85*scale;
 const ink='#133e50',teal='#00645e',paper='#fbfefe',color=tab===2?'#b56513':'#205eaa';
 const cy=tab===2&&w<600?r+63:h-r-(tab?48:12);
 if(y>cy-r-26&&y<cy+r+26){
  if(x<2*r+38)onRight=true;
  if(x>w-2*r-38)onRight=false;
 }
 const cx=onRight?w-r-13:r+13;
 // Keep SVG nodes across animation frames. Only changed attributes are written.
 const viewBox='0 0 '+w+' '+h;
 if(lens.getAttribute('viewBox')!==viewBox)lens.setAttribute('viewBox',viewBox);
 if(!lens.firstChild)lens.innerHTML='<defs><radialGradient id="mxGlass" fx="32%" fy="26%"><stop stop-color="white"/><stop offset=".7" stop-color="#e0f3f5"/><stop offset="1" stop-color="#b9dae3"/></radialGradient><linearGradient id="mxWash" x2="0" y2="1"><stop stop-color="white" stop-opacity=".04"/><stop offset="1" stop-color="#6296ab" stop-opacity=".24"/></linearGradient></defs>';
 let parent=lens,index=1;
 function shape(tag,attrs){
  let node=parent.children[index++];
  if(node?.localName!==tag){
   const next=document.createElementNS(svgNS,tag);
   if(node)node.replaceWith(next);else parent.append(next);
   node=next;
  }
  for(const key in attrs){
   const v=String(attrs[key]);
   if(node.getAttribute(key)!==v)node.setAttribute(key,v);
  }
  return node;
 }
 function trim(){while(parent.children.length>index)parent.lastElementChild.remove()}
 function group(transform){
  const outer=parent;
  parent=shape('g',{transform});
  const resume=index;index=0;
  return ()=>{trim();parent=outer;index=resume};
 }
 function line(x1,y1,x2,y2,stroke,width=1){
  shape('line',{x1,y1,x2,y2,stroke,'stroke-width':width});
 }
 function circle(cx,cy,r,fill,stroke,width=1){
  shape('circle',{cx,cy,r,fill,stroke,'stroke-width':width});
 }
 function label(t,x,y,size,fill=ink){
  if(t==='P'||t.startsWith('div ')||t.startsWith('rot ')){
   const tex=t==='P'?t:differential[tab].split('=')[0];
   const node=shape('foreignObject',{x:x-52,y:y-size,width:104,height:size*1.6});
   if(!node.firstChild)node.append(document.createElement('div'));
   node.firstChild.style.cssText='text-align:center;color:'+fill+';font-size:'+size*.85+'px';
   typeset(node.firstChild,tex);return;
  }
  const node=shape('text',{x,y,fill,'font-size':size,'font-weight':600,'text-anchor':'middle','font-family':'Segoe UI, sans-serif'});
  if(node.textContent!==t)node.textContent=t;
 }
 function arrow(x,y,theta,len,fill){
  shape('path',{transform:'translate('+x+' '+y+') rotate('+(theta*360/T)+') scale('+len/20+')',d:'M-10 -1.45H2V-4.6L10 0 2 4.6V1.45H-10Z',fill,stroke:'none'});
 }
 line(cx,cy,x,y,'#ffffffcd',4);line(cx,cy,x,y,teal,1.5);
 const offset=x>w-58?-28:28;
 circle(x+offset,y-17,11,teal,'white',1.8);label('P',x+offset,y-12,14,'white');
 const endLens=group('translate('+cx+' '+cy+') scale('+scale+')');
 circle(0,2,86,'#133e501a','none');
 circle(0,0,84,paper,'#fff',3);
 circle(0,0,83,'transparent','#628a98',1.4);
 label(['div D','div B','rot E','rot H'][tab],0,-58,17);
 const coords='P\\,('+decimal(format(u,2))+';\\,'+decimal(format(v,2))+')\\,'+unitTex(tab?'cm':'m');
 let value;
 if(tab<2){
  circle(0,0,41,'url(#mxGlass)','#6497a8',1.2);
  for(const [rx,ry] of [[16,41],[41,14]])shape('ellipse',{rx,ry,fill:'none',stroke:'#6997a8','stroke-width':.85,'stroke-dasharray':rx===41?'3 3':'none'});
  const vectors=[];
  for(let i=0;i<8;i++){
   const a=(i+.5)*T/8,dx=Math.cos(a),dy=Math.sin(a),[vx,vy]=sample(dx,dy);
   vectors.push([dx,dy,vx,vy,Math.hypot(vx,vy)]);
  }
  const max=Math.max(...vectors.map(p=>p[4]));
  for(const [dx,dy,vx,vy,length] of vectors)if(length>1e-14)
   arrow(41*dx,-41*dy,Math.atan2(-vy,vx),10+13*Math.sqrt(length/max),vx*dx+vy*dy>0?'#007751':'#bf540d');
  if(!singular){
   const [dx,dy]=sample(0,0);
   if(Math.hypot(dx,dy)>1e-14)arrow(0,0,Math.atan2(-dy,dx),27,tab?'#185897':'#945115');
   else circle(0,0,3,ink,'white');
  }else{
   const sign=charges.find(([a,b])=>Math.hypot(a-u,b-v)<1e-8)?.[2];
   circle(0,0,11,sign>0?'#b62019':'#1752a2','white',2);label(sign>0?'+':'−',0,6,18,'white');
  }
  label('ven',-28,64,15,'#007751');label('dovnitř',18,64,15,'#ac490a');
  value=singular?'\\text{Bodový náboj · singularita}':differential[tab].split('=')[0]+'='+quantity(tab?'0 T/m':'0 C/m³');
 }else if(!rotation){
  label('Vodič',0,-2,18);label('mimo model',0,20,15);
  value='\\text{Uvnitř vodiče bez odečtu}';
 }else{
  const [a,b]=rotation,mag=Math.hypot(a,b);
  // Section through the rotation axis. The near half of the orbit is drawn last.
  const endRotation=group('rotate('+Math.atan2(a,b)*360/T+')');
  const strength=Math.tanh(mag*(tab===2?180:.02));
  for(const rx of [47,16,31])shape('ellipse',{rx,ry:rx*19/47,fill:rx===47?'url(#mxWash)':'none',stroke:rx===47?'none':color+'50','stroke-width':1,'stroke-dasharray':'none'});
  function arc(start,paint){
   shape('path',{transform:'none',d:start?'M-47 0A47 19 0 0 1 47 0':'M47 0A47 19 0 0 1 -47 0',fill:'none',stroke:paint,'stroke-width':start?2.2:3.5});
   if(mag>1e-12){
    const t=start+.88;
    arrow(47*Math.cos(t),19*Math.sin(t),Math.atan2(-19*Math.cos(t),47*Math.sin(t)),25,paint);
   }
  }
  arc(Math.PI,mag>1e-12?color+'99':'#b3c9cf');
  if(mag>1e-12){
   line(0,38,0,0,'#83a4ae',1.6);
   const length=23+28*strength;
   shape('path',{d:'M-2.6 0V'+(11-length)+'H-8L0 '+(-length)+' 8 '+(11-length)+'H2.6V0Z',fill:color,stroke:'white','stroke-width':1.5,transform:'none'});
  }
  arc(0,mag>1e-12?color:'#b3c9cf');endRotation();
  circle(0,0,4,ink,'white',1.4);
  label(mag>1e-12?'směr rotace':'bez rotace',0,65,14,color);
  const factor=tab===2?1000:1;
  value='('+decimal(format(a*factor,2))+';\\,'+decimal(format(b*factor,2))+')\\,'+unitTex(tab===2?'mV/m²':'A/m²');
 }
 endLens();trim();
 const text=coords+'\n'+value;
 const panel=$('question');
 if(panel.dataset.probe!==text||panel.children.length!==2){
  panel.innerHTML='<div>'+math(coords)+'</div><div>'+math(value)+'</div>';panel.dataset.probe=text;
 }
}
let local=false;
function showForm(){
 window.mxProbe=local&&tab<4?sensor:null;
 if(!window.mxProbe){lens.remove();pin.remove()}
 onRight=false;
 const panel=$('question');
 $('forms').hidden=tab===4;
 if(tab===4)return;
 [...$('forms').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(local)));
 $('equation').innerHTML=math((local?differential:equation)[tab]);
 panel.classList.toggle('local',local);
 if(tab===3&&!local)panel.innerHTML=currentTerms();
 else panel.textContent=local?'Sonda P':questions[tab];
}
[...$('forms').children].forEach((b,i)=>b.onclick=()=>{local=Boolean(i);showForm()});
function select(i){
 tab=i;s=states[i];$('mxBalance').hidden=true;$('mxSurfaceTag').hidden=i!==3;
 if(i===3)$('mxSurfaceTag').innerHTML='Plocha '+math('S');
 document.body.dataset.maxwellTab=String(i);
 const applicationOn=i===4;
 $('mxApplication').hidden=$('mxAppControls').hidden=!applicationOn;
 for(const [j,b] of [...$('chapters').children].entries())b.setAttribute('aria-pressed',i===j);
 $('question').hidden=applicationOn;$('question').textContent=questions[i];$('lawName').textContent=lawNames[i];$('equation').innerHTML=math(equation[i]);
 showForm();
 $('electric').hidden=$('gaussControls').hidden=i!==0;
 for(const id of ['stage','settings','meter','layers'])$(id).hidden=i===0||applicationOn;
 $('plot').hidden=i!==2;
 if(applicationOn){selectApplicationLaw(application.law);applicationView();return}
 if(!i)return;
 $('settings').innerHTML=[
  '',slider('x','Střed koule',-4.5,4.5,.1,'cm')+slider('r','Poloměr koule',.7,4,.1,'cm')+slider('cut','Průhlednost',0,100,1,'%')+'<button id="rev">Přepólovat magnet</button>',
  slider('lift','Zdvih závitu',0,3,.1,'cm')+slider('r','Poloměr závitu',2.4,5,.1,'cm')+slider('f','Frekvence',.1,1.5,.1,'Hz')+'<button id="run"></button><button id="rev">Přepólovat magnet</button>',
  '<div class="pair"><button id="wire">Vodič</button><button id="capacitor">Kondenzátor</button></div>'+slider('i','Proud '+math('I'),-5,5,.1,'A')+slider('volts','Napětí '+math('U'),-2,2,.1,'V')+slider('r','Poloměr',.6,7.5,.1,'cm')+slider('z','Výška',-4.4,4.4,.1,'cm')+'<div id="surfaceBar"><button id="gap">Mezi desky</button><div id="surface" role="group" aria-label="Integrační plocha"><div class="pair"><button id="flat">Rovná</button><button id="bow">Vyklenutá</button></div></div></div>'
 ][i];
 $('layers').innerHTML=check('lines',i===3?'Pole '+math('\\mathbf H'):'Indukční čáry')+(i===3?check('showE','Pole '+math('\\mathbf E')):'')+check('motion','Pohyb šipek')+'<button id="restart">Od začátku</button>';
 $('meter').replaceChildren();
 // The first 3D frame can arrive after the student has changed the probe.
 if(tab===1)readHemispheres();
 for(const el of document.querySelectorAll('#settings input,#layers input'))el.oninput=()=>{s[el.id]=el.type==='checkbox'?el.checked:+el.value;sync()};
 if(i<3)$('rev').onclick=()=>s.rev=!s.rev;
 if(i===2)$('run').onclick=()=>{s.run=!s.run;sync()};
 if(i===3)$('gap').onclick=()=>{s.z=s.cap&&Math.abs(s.z)<=1.2?2.7:0;s.cap=true;s.bend=false;sync()};
 if(i===3)for(const id of ['wire','capacitor','flat','bow'])$(id).onclick=()=>{if(id==='wire'||id==='capacitor')s.cap=id==='capacitor';else s.bend=id==='bow';sync()};
 $('restart').onclick=()=>{states[i]=defaults()[i];select(i);bench?.home()};
 sync();if(!bench&&!building)start()
}
function readHemispheres(){
    const phi=(s.rev?-1:1)*M.disk(s.r,s.x);
    read([['Levá polokoule',format(-phi,2)+' µWb'],['Pravá polokoule',format(phi,2)+' µWb'],['Magnetický tok celkem','0 µWb']])
}
function read(rows){
 while($('meter').children.length>rows.length)$('meter').lastElementChild.remove();
 for(let j=0;j<rows.length;j++){
  const [label,value]=rows[j];
  let el=$('meter').children[j];
  if(!el){el=document.createElement('div');el.innerHTML='<span>'+label+'</span><strong></strong>';$('meter').append(el)}
  typeset(el.lastChild,quantity(value));
 }
}
const plotLabels=[];
function graph(v,dt){
 const cv=$('plot'),c=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight;
 const duration=5;
 if(!s.samples){s.samples=[];s.time=0}
 s.time+=dt;
 s.samples.push({t:s.time,flux:v.flux,voltage:v.voltage});
 while(s.samples.length>1&&s.samples[1].t<s.time-duration)s.samples.shift();
 const key=[s.r,s.f,s.rev,s.lift].join();
 if(plotData?.key!==key)plotData={key,points:Array.from({length:121},(_,j)=>M.oscillation(T*j/120,s.r,s.f,s.rev?-1:1,s.lift))};
 const range=x=>[2,5,10,20,50,100,200,500].find(y=>y>=x)||1000;
 const modelPeak=Math.max(...plotData.points.map(p=>Math.abs(p.voltage)));
 v.range=range(Math.max(modelPeak,Math.abs(v.voltage)));
 if(!w||!h)return;
 if(cv.width!==w*2||cv.height!==h*2){cv.width=w*2;cv.height=h*2}
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);
 let used=0;
 function plotLabel(tex,x,y,align=50,color='#305365'){
  let el=plotLabels[used++];
  if(!el){
   el=document.createElement('span');el.className='mxPlotMath';
   cv.parentElement.append(el);plotLabels.push(el);
  }
  el.style.left=x+'px';el.style.bottom=(h-y)+'px';
  el.style.transform='translateX(-'+align+'%)';el.style.color=color;
  typeset(el,tex);
 }
 const a=w<550?104:155,b=w-22,H=(h-24)/2,origin=Math.max(0,s.time-duration);
 const x=t=>a+(b-a)*(t-origin)/duration;
 c.font='600 13px Segoe UI';
 for(const [j,name] of ['flux','voltage'].entries()){
  const max=range(Math.max(...s.samples.map(p=>Math.abs(p[name])),j?modelPeak:0)),col=j?'#ae6806':'#225ca5',mid=(j+.5)*H;
  c.fillStyle=col;c.textAlign='left';c.fillText(j?(w<550?'Napětí':'Napětí naprázdno'):'Magnetický tok',6,mid-6);plotLabel(quantity(format(v[name],2)+(j?' µV':' µWb')),6,mid+16,0,col);
  const y=value=>mid-.39*H*value/max;
  c.fillStyle='#496572';c.textAlign='right';plotLabel('+'+decimal(max),a-4,y(max)+6,100);plotLabel('-'+decimal(max),a-4,y(-max)+5,100);
  c.beginPath();c.strokeStyle='#d5e0e5';c.lineWidth=1;
  for(let n=0;n<=5;n++){let px=a+(b-a)*n/5;c.moveTo(px,mid-H*.4);c.lineTo(px,mid+H*.4)}
  for(const z of [-max,0,max]){c.moveTo(a,y(z));c.lineTo(b,y(z))}
  c.stroke();c.save();c.beginPath();c.rect(a-1,mid-H/2,b-a+6,H);c.clip();
  const trace=new Path2D();
  for(const sample of s.samples)trace.lineTo(x(sample.t),y(sample[name]));
  ChartUnderlight.canvasArea(c,trace,x(s.samples[0].t),x(s.time),mid,col);
  c.strokeStyle=col;c.lineWidth=2.6;c.stroke(trace);
  c.fillStyle=col;c.beginPath();c.arc(x(s.time),y(v[name]),4,0,T);c.fill();c.restore()
 }
 plotLabel(decimal(format(origin)),a,h-4);plotLabel('t\\,(\\mathrm s)',(a+b)/2,h-4);plotLabel(decimal(format(origin+5)),b,h-4);
}
async function start(){
 building=true;
 const layer=$('loading');layer.hidden=false;layer.innerHTML='<progress></progress>';
 try{
  for(let j=12;j<M.h+12;j+=12){
   await new Promise(requestAnimationFrame);if(ended)return;
   layer.firstChild.value=M.prepare(j)
  }
  layer.firstChild.removeAttribute('value');
  await new Promise(requestAnimationFrame);if(ended)return;
  bench=maxwellBench($('world'),position);layer.hidden=true
 }catch(err){
  console.error(err);layer.innerHTML='<button>3D scénu se nepodařilo načíst. Zkusit znovu</button>';layer.firstChild.onclick=start
 }finally{building=false}
}
let lastCircuitKey;
function frameAt(now){
 const dt=Math.min(.08,(now-clock)/1000);clock=now;
 if(!$('explanation').open){
  if(!tab)window.electricFrame(now);
  else if(tab===4){
   if(application.law!==0&&application.ac&&application.run&&application.model){application.phase=(application.phase+dt*360/3.2)%360;applicationFrame()}
  }else if(bench){
   let v={};
   if(tab===1){
    readHemispheres();
   }else if(tab===2){
    if(s.run)s.t=(s.t+dt*s.f*T)%T;
    const move=Math.max(-4*dt,Math.min(4*dt,s.lift-s.actual));
    s.actual+=move;
    v=M.oscillation(s.t,s.r,s.f,s.rev?-1:1,s.actual);
    v.induced=s.run?v.voltage:0;
    v.voltage=v.induced-(s.rev?-1:1)*100*T*s.r*M.field(s.r,v.y)[0]*(dt?move/dt:0);
    read([['Vzdálenost středů',format(v.y)+' cm'],['Magnetický tok '+math('\\Phi'),format(v.flux,2)+' µWb'],['Napětí naprázdno '+math('U_{AB}'),format(v.voltage,2)+' µV'],['Proud závitem','0 A']]);
    if(local){
     const speed=s.run?-3.1*T*s.f*Math.sin(s.t):0;
     const [x,y]=sensor.point;
     rotation=M.rotationE(x,y-(v.y+s.actual-4.35),speed,s.rev?-1:1);
    }
    graph(v,dt)
   }else{
    const circuitKey=[s.i,s.r,s.cap,s.bend,s.z,s.volts].join('/');
    if(circuitKey!==lastCircuitKey||!$('meter').children.length){
    lastCircuitKey=circuitKey;
    const q=M.circuit(s.i,s.r,s.cap,s.bend,s.z,true);
    if(!$('mxBalance').hidden){
     const flat=s.bend?M.circuit(s.i,s.r,true,false,s.z,true):q;
     const bowed=s.bend?q:M.circuit(s.i,s.r,true,true,s.z,true);
     for(const [id,value] of [['mxFlat',flat.displacement],['mxBowed',bowed.displacement],['mxDifference',bowed.displacement-flat.displacement]]){
      const str=format(value,2)+' A';
      typeset($(id),quantity(str));
     }
    }
    const parts=[
     ['Vodivostní '+math('I_\\mathrm{v}'),format(q.conduction,2)+' A'],
     ['Posuvný '+math('I_\\mathrm{p}'),format(q.displacement,2)+' A'],
     ['Celkem '+math('2\\pi rH_{\\mathrm t}'),format(q.circulation,2)+' A'],
     [math('H_{\\mathrm t}')+' na '+math('C'),format(q.Ht,2)+' A/m']
    ];
    if(s.cap)parts.push([math('E')+' na '+math('C'),format(Math.hypot(...M.capacitorField(s.r,s.z,s.volts)),2)+' V/m']);
    read(parts);
    }
    if(local)rotation=M.rotationH(...sensor.point,s.i,s.cap,true);
   }
   bench.update(tab,tab===2?{...s,lift:s.actual}:s,v,now)
  }
 }
 frame=requestAnimationFrame(frameAt)
}
titles.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);$('chapters').append(b)});
$('front').onclick=()=>bench?.front();
$('home').onclick=()=>bench?.home();
$('help').onclick=story;
$('mxAc').onclick=()=>{if(!application.ac){application.ac=true;application.phase=0;applicationView()}};
$('mxDc').onclick=()=>{if(application.ac){application.ac=false;application.phase=0;applicationView()}};
$('mxFreq').oninput=()=>{application.run=false;applicationView()};
$('mxPlay').onclick=()=>{application.run=!application.run;applicationView()};
$('mxPhase').oninput=()=>{application.run=false;application.phase=+$('mxPhase').value;applicationView()};
for(const b of $('mxLaws').children){
 const law=Number(b.dataset.mxLaw);
 b.textContent=titles[law];
 b.onclick=()=>selectApplicationLaw(law);
}
document.querySelectorAll('[data-tex]').forEach(el=>{el.innerHTML=math(el.dataset.tex)});
window.HiFyzikoFusionDispose=()=>{ended=true;cancelAnimationFrame(frame);bench?.dispose();ddViewer?.dispose()};
select(0);frame=requestAnimationFrame(frameAt)
})();

