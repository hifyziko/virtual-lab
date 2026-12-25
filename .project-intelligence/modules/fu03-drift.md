# Drift částic v poli

Vlet do magnetického pole, gyrace a E×B drift, grad-B drift i drift zakřivení.

ID `fu03-drift` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Začněte vletem do magnetického pole: nastavte částici, energii a směr a spusťte pokus. Před spuštěním lze částici přetáhnout.
- Přepněte na gyraci nebo jednotlivé drifty. Animaci pozastavíte tlačítkem, restart vrátí částici. Energii a indukci měňte i za běhu.

## Princip a omezení podle výkladu

- Mimo pole se částice pohybuje přímo; v čistě magnetickém poli mění směr, nikoli kinetickou energii.
- E×B drift má pro oba náboje stejný směr. Grad-B drift a drift zakřivení obracejí směr se znaménkem náboje. Pole jsou předepsaná; model nepočítá vlastní pole plazmatu.

## Vztah ve výkladu

\mathbf v_E=\frac{\mathbf E\times\mathbf B}{B^2}

## Odborný podklad

S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.3–7.4, str. 141–148 (gyrace a drifty).

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/drift/index.html
- versions/vyvoj/m_files/fusion/drift/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/drift/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/drift/app.js
- versions/vyvoj/m_files/fusion/drift/layout.js
- versions/vyvoj/m_files/fusion/drift/model.js
- versions/vyvoj/m_files/fusion/drift/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/nuclear-shader.js
- versions/vyvoj/m_files/fusion/particles/nucleus-view.js
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu01-reakce
- fu02-galerie
- em03-silove-ucinky

## Sazba ve zdrojové stránce

- $B$
- $\mathbf v_E=\frac{\mathbf E\times\mathbf B}{B^2}$
- $\mathbf v_{\nabla B}=\frac{m v_\perp^2}{2qB^3}\,\mathbf B\times\nabla B$
- $\mathbf v_{\mathrm{curv}}=\frac{m v_\parallel^2}{qB^2R}\,\widehat{\mathbf R}\times\mathbf B$
- $m\frac{\mathrm d\mathbf v}{\mathrm dt}=q(\mathbf E+\mathbf v\times\mathbf B),\qquad r_L=\frac{m v_\perp}{|q|B}$
- $E$
- $5\mathbf F_E$
- $\mathbf F^{*}=\mathbf F_B+5\mathbf F_E$

## Statická nastavení vstupů

- `id="showPair" type="checkbox"`
- `id="massBlend" type="range" min="0" max="100" step="1" value="0"`
- `id="b" type="range" min="0" max="6000" value="500" step="10"`
- `id="energy" type="range" min="50" max="1000" value="500" step="10"`
- `id="pitch" type="range" min="-90" max="90" value="0" step="1"`
- `id="electric" type="range" min="-10000" max="10000" value="4000" step="10"`
- `id="gradient" type="range" min="-60" max="60" value="-18" step="1"`
- `id="radius" type="range" min="4" max="12" value="6" step=".5"`
- `id="angle" type="range" min="-65" max="65" value="0" step="1"`
- `id="showProton" type="checkbox"`
- `id="showDeuteron" type="checkbox"`
- `id="showAlpha" type="checkbox"`
- `id="showElectron" type="checkbox"`
- `type="checkbox" id="vectors"`
- `type="checkbox" id="centers"`
- `id="rate" type="range" min="-1" max="4" value="0" step=".01"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/drift/model.js — setup, magneticProfile, fields, step, diagnostics, simulate, advance

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Vyber pokus a částici, nastav pole a energii a stiskni Spustit. Animace běží až do pozastavení. Při opuštění viditelné scény se částice automaticky vrátí do připravené polohy a čeká na tlačítko Spustit. Graf uchovává historii; návrat není spojen čarou. Restart vrátí částici do připravené polohy a spustí ji znovu. Energii a magnetickou indukci lze měnit za běhu. Změna energie představuje vnější zásah do rychlosti částice; změna předepsaného magnetického pole zde nezahrnuje indukované elektrické pole. Ostatní parametry připraví nový pokus. Ve vletu lze před spuštěním táhnout částici na obou stranách hranice pole a koncem šipky měnit směr rychlosti. Stejné nastavení je dostupné posuvníkem. V zakřiveném poli lze tažením otáčet pohled.
- Vlet: vlevo od vyznačené hranice není pole. Vpravo působí homogenní magnetické pole kolmé k ploše. Částice přejde z přímočarého pohybu na kruhový oblouk; po návratu přes hranici pokračuje po tečně. Částici lze před spuštěním umístit i dovnitř pole: uzavřenou kružnici vykonává pouze tehdy, pokud celá dráha leží v poli. Při překročení hranice vyletí po tečně. Vložení myší je příprava počátečního stavu, nikoli fyzikální zachycení částice. Měřítko scény zůstává při nastavování pevné. Ostrá hranice je ideální model bez okrajového rozptylového pole. Magnetické pole nemění kinetickou energii. Výchozí indukce je půl tesla; rozsah odpovídá řádu toroidálního pole tokamaků.
- Gyrace: při podélné složce rychlosti vzniká šroubovice. Hlavní rovinný pohled ukazuje její příčný průmět; podélná rychlost se zachovává. Gyrační střed není druhá částice.
- E×B drift: kladná poloha ovladače směřuje elektrické pole dolů, záporná nahoru; nula je vypíná. Rozsah intenzity se přizpůsobuje částici, energii a magnetickému poli tak, aby drift nepřevýšil osm procent zvolené rychlosti částice. Ve společném pokusu je limit přísnější a vychází z pomalejšího protonu. Pohled udržuje částici v záběru; graf ukazuje její skutečný posun. Rychlost zůstává kolmá k B; odklon je v tomto pokusu skrytý. Graf sleduje vodorovný posun. Oba náboje driftují stejně, přestože se směr gyrace obrací. Ve vztažné soustavě driftu je kruhový pohyb rovnoměrný. V laboratorní soustavě elektrické pole během oběhu střídavě koná kladnou a zápornou práci.
- Grad-B drift: velikost magnetické indukce se plynule mění ve vodorovném směru, její směr zůstává kolmý k ploše. Částice se ve větším poli více stáčí. Odklon je skrytý a rychlost zůstává kolmá k magnetickému poli. Ve výchozím nastavení je pole silnější vlevo a doprava slábne; znaménkem gradientu lze směr obrátit. Elektrony a ionty driftují opačně. Rozsah gradientu se přizpůsobuje poloměru gyrace, aby pole nebylo příliš prudké. Model velikosti pole plynule přechází mezi polovinou a dvojnásobkem centrální hodnoty; místní gradient směrem ke krajům slábne. Zobrazený gyrační střed a vztah pro drift jsou adiabatické aproximace.
- E×B + grad-B drift: obě pole lze nastavovat nezávisle. Nulové E izoluje Grad-B drift, nulový gradient izoluje E×B drift. Volba Oba náboje přidá částici opačného znaménka do stejného pole. Posuvník hmotností logaritmicky přechází od kladné a záporné částice se stejnou hmotností protonu až ke skutečnému protonu a elektronu; mezilehlé záporné částice mají modelovou hmotnost. Obě mají stejnou počáteční kinetickou energii a společný fyzikální čas, každá vlastní integrační krok. Pohyb se řídí Lorentzovou rovnicí; nejde o sčítání dvou předkreslených drah. Separaci sledujte přímo ve scéně a pomocí značek gyračních středů. Pohled hlídá celé oběhy a volné místo mimo překryvné karty. Měřítko se rozšíří až při nedostatku místa. Po velmi velkém rozestupu pokračuje pokus novou dvojicí ve výchozím místě, se zachováním běhu a fyzikálního času; jde o opakované vypuštění částic. Šipky rychlosti a síly ve společném pokusu se zmenšují s Larmorovým poloměrem; pod hranicí čitelnosti zmizí i jejich popisky. Délky těchto šipek jsou názorné, ne společným měřítkem různých veličin. E×B posun je společný; Grad-B je rozděluje opačně. Ovladače zachovávají běh i fyzikální čas animace. Při změně modelové hmotnosti se zachová poloha a kinetická energie; jde o vnější změnu modelu, nikoli samovolný fyzikální děj. Nově přidaný druhý náboj začíná v aktuální poloze hlavní částice se zvolenou počáteční energií. Částice se navzájem neovlivňují a vlastní elektrické pole vzniklé separací model nepočítá.
- Drift zakřivení: siločáry jsou kružnice, velikost pole je konstantní. Jde o idealizované pole pro oddělení křivostního driftu; skutečné toroidální pole má navíc gradient velikosti. Podélný pohyb vyvolává drift kolmo k rovině kružnic. Základní scéna ukazuje jedinou siločáru. Hnědá šipka označuje podélnou rychlost, zelená směr driftu gyračního středu; přerušovaná spojnice ukazuje posun mimo původní rovinu. Zelená stopa patří gyračnímu středu, hnědá částici. Graf sleduje skutečný posun ve směru osy z. Zkuste obrátit B nebo změnit znaménko náboje: podélný pohyb zůstává, drift se obrátí. Větší poloměr zakřivení při stejném B a energii drift zeslabuje. Indukce je omezena podle poloměru a energie tak, aby oběh zůstával přehledný a částice sledovala siločáru. Po velkém posunu pokračuje animace novým vypuštěním částice; čas i přehrávání pokračují. Pohled lze otáčet. Odstředivou sílu nepřičítáme k Lorentzově síle v laboratorní soustavě.
- Širší stopa za částicí ukazuje poslední pohyb a směrem do minulosti slábne. Jemná čárkovaná kružnice ukazuje okamžitou gyraci; její střed se při změně indukce či energie může posunout, protože se mění poloměr při zachované poloze částice. Obrácení pole přesune střed na opačnou stranu. Graf uchovává historii i při těchto změnách a zobrazuje poslední pevné časové okno. Historii maže restart nebo příprava nového pokusu.
- V gyraci přímo zaškrtněte druhy částic, které chcete porovnat. Při pauze lze každou částici samostatně přetáhnout myší. Restart zachová jejich rozmístění. Všechny mají společnou kinetickou energii, úhel rychlosti, magnetické pole a fyzikální čas; navzájem se neovlivňují. Každá má vlastní hmotnost a náboj. Graf a číselné údaje patří hlavní částici uvedené v názvu grafu. Malá elektronová kružnice v hlavní scéně odpovídá skutečnému poměru rozměrů. Elektron má zvýrazněnou značku a samostatný zvětšený detail oběhu s fyzikálním poloměrem; detail používá stejný čas jako ostatní částice. Logaritmický posuvník rychlosti dovoluje i se zapnutým elektronem sledovat pohyb iontů. Při vysoké rychlosti už jednotlivé oběhy elektronu nejsou obrazově rozlišené; mohou se zdánlivě zpomalit nebo obrátit vlivem vzorkování obrazu.
- Numerická integrace Lorentzovy rovnice v předepsaných statických polích; skutečné hmotnosti a náboje, nerelativistické rychlosti. Bez srážek, vlastního pole plazmatu, záření a fúzních reakcí. Měřítko pohledu se přizpůsobí pouze při výběru druhu částice; při nastavování ostatních parametrů zůstává pevné. Graf má pevnou délku časového okna. Při překročení polohového rozsahu se osa rozšíří na čitelné dílky; krátký oranžový panel změnu oznámí. Rozsah se automaticky nezmenšuje. Údaje jsou v SI. Časové zpomalení mění pouze přehrávání. Tečky označují pole k pozorovateli, křížky od pozorovatele.
- Velikost magnetické indukce nastavuje posuvník. Nulu lze nastavit pouze u vletu do pole, kde částice bez pole pokračuje přímo; gyrace a drifty používají nenulové pole. Tlačítko Obrátit B pole mění její směr bez změny velikosti, polohy částice, rychlosti nebo času. Pole k pozorovateli má modré značky, opačný směr červené. Silnější pole má sytější a zřetelně větší značky. Kolem jednotlivých značek je jemná záře stejného odstínu plynule vytrácející do průhledna; v prostorovém pohledu jsou výraznější siločáry a šipky. V pokusu Grad-B drift odstín a velikost značek vycházejí z místní velikosti pole. Značky jsou názorné. Dostupný rozsah  $E$  se přizpůsobuje velikosti  $B$ . Délka šipky  $E$  odpovídá poloze jejího ovladače.
- Karta Lorentzova síla v rohu ukazuje směry vektorů pro hlavní vybranou částici. Při nenulovém elektrickém poli zahrnuje i elektrickou složku. Šipky odpovídají znaménku náboje a jejich délky reagují na velikosti veličin. Pole a rychlost mají vlastní názorná měřítka; sílové šipky mají společné měřítko. Pro čitelnost je pouze v kartě elektrický příspěvek pětinásobný: legenda označuje zobrazené vektory  $5\mathbf F_E$  a  $\mathbf F^{*}=\mathbf F_B+5\mathbf F_E$ . Hvězdička označuje názornou výslednici; skutečná síla a pohyb částice zůstávají beze změny. Přerušované spojnice ukazují příspěvek elektrické a magnetické složky k výslednici. Všechny vektory vycházejí ze společného počátku. Před vstupem částice do pole karta označená „v poli“ ukazuje sílu, která by na ni působila v nastaveném poli. Fyzikální pohyb tím není ovlivněn. Kliknutí na záhlaví kartu sbalí nebo rozbalí bez změny pohybu.
- Kolečkem lze ve všech pokusech přibližovat a oddalovat kolem kurzoru. Dvojklik vrací výchozí pohled; čas ani fyzikální stav se nemění.
- Podklad: S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.3–7.4, s. 141–148. Gravitační a polarizační drift ani samokonzistentní separaci náboje tato první verze nepočítá.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
