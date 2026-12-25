# Magnetické udržení

Solenoid, magnetické zrcadlo, uzavření do toroidu a skládání helikálního magnetického pole.

ID `fu04-udrzeni` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte únik ze solenoidu s odrazem ve zrcadle. Měňte zrcadlový poměr a úhel rychlosti deuteronu vůči poli.
- Posuvníkem uzavřete solenoid a složte samostatná pole. Zapněte průsvitné magnetické plochy, vypněte siločáry a posouvejte jejich řez.

## Princip a omezení podle výkladu

- Bez elektrického pole platí: Protože si pohybující částice přibližně zachovává magnetický moment μ, roste při pohybu do oblasti silnějšího magnetického pole kolmá složka její rychlosti. Aby byla zachována celková kinetická energie částice, klesá přitom její podélná rychlost. V bodě odrazu klesne podélná složka rychlosti na nulu a poté změní znaménko. Částice ve ztrátovém kuželu unikají.
- Toroid odstraní otevřené konce, samotné toroidální pole však neodstraní drifty. Helicita magnetických siločar označuje lokální sklon; není to globální magnetická helicita.

## Vztah ve výkladu

\mu=\frac{m v_\perp^2}{2B},\qquad \mathbf B=\mathbf B_{\mathrm T}+\mathbf B_{\mathrm P}

## Odborný podklad

Entler, Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.2, s. 32–35; kap. 7.5–7.6, s. 148–151 (zejména oddíl Banánová trajektorie a obr. 7.12).

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/galerie.cjs
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/confinement/index.html
- versions/vyvoj/m_files/fusion/confinement/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/confinement/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/app.js
- versions/vyvoj/m_files/fusion/confinement/atlas-codec.js
- versions/vyvoj/m_files/fusion/confinement/atlas.js
- versions/vyvoj/m_files/fusion/confinement/helicity-lesson.js
- versions/vyvoj/m_files/fusion/confinement/helicity-model.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/confinement/model.js
- versions/vyvoj/m_files/fusion/confinement/renderer.js
- versions/vyvoj/m_files/fusion/confinement/style.css
- versions/vyvoj/m_files/fusion/confinement/surface-unroll.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-confinement-custom.cjs
- tools/test-confinement.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu03-drift
- fu01-reakce

## Sazba ve zdrojové stránce

- $q=3$
- $q=2$
- $q=3/2$
- $q=1$
- $\mathrm D^+$
- $\mathbf A(\mathbf r)=\frac{\mu_0 I}{4\pi}\oint\frac{\mathrm d\mathbf l'}{|\mathbf r-\mathbf r'|},\qquad\mathbf B=\nabla\times\mathbf A$
- $\mu=\frac{m v_\perp^2}{2B}\approx\mathrm{konst.},\qquad\sin^2\alpha_0>\frac{B_{\min}}{B_{\max}}$
- $B=B_0R_0/R$
- $\mathbf B=\mathbf B_{\mathrm T}+\mathbf B_{\mathrm P}$
- $\frac{\mathrm d\theta}{\mathrm d\varphi}=\frac{R B_\theta}{r B_\varphi},\qquad q=\frac{1}{2\pi}\oint\frac{\mathrm d\varphi}{\mathrm d\theta}\,\mathrm d\theta$
- $R_0=0{,}89\,\mathrm m,\ a=0{,}27\,\mathrm m$
- $R_0=6{,}2\,\mathrm m,\ a=2\,\mathrm m$
- $R_0=2{,}95\,\mathrm m,\ a=1{,}25\,\mathrm m$
- $R_0=1{,}85\,\mathrm m,\ a=0{,}57\,\mathrm m$
- $m\frac{\mathrm d\mathbf v}{\mathrm dt}=e\,\mathbf v\times\mathbf B,\quad r_L=\frac{m v_\perp}{eB},$
- $B_0=0{,}5\,\mathrm T$
- $E_{\mathrm k}=1000\,\mathrm{eV}$
- $30^\circ$
- $q=m/n$
- $m$
- $n$
- $q$
- $I_p$
- $(R-R_0,z)$
- $\mathbf E\times\mathbf B$
- $E_z=-500\,\mathrm{V/m}$
- $e(\mathbf E+\mathbf v\times\mathbf B)$
- $E/B_0=1\,\mathrm{km/s}$
- $2a|E_z|=270\,\mathrm V$
- $\mathbf E\times\mathbf B/B^2$
- $v_\parallel$
- $v_\perp$
- $v_\parallel=0$
- $\mu=\frac{mv_\perp^2}{2B}\approx\mathrm{konst.}$
- $B$
- $\mathrm{J/T}$
- $\mu_0$
- $B_{\text{odraz}}\approx\frac{B_{\text{start}}}{\sin^2\alpha_0}$
- $B_{\text{start}}$
- $\alpha_0$
- $B_{\text{odraz}}=\lambda$
- $\lambda=E_{\mathrm{k}}/\mu$
- $E_{\mathrm{k}}=mv^2/2$
- $B_{\text{odraz}}(z)\approx\frac{E_{\mathrm{k},0}+eE_z z}{\mu_{\text{start}}}.$
- $E_{\mathrm{k},0}$
- $1\,\mathrm{keV}$
- $\mu_{\text{start}}$
- $e$
- $E_z$
- $z$
- $eE_z z$
- $q(r)$
- $B_0=1\,\mathrm T$
- $1000\,\mathrm{eV}$
- $r/a=0{,}64$
- $\alpha_0=70^\circ$
- $r/a\in\{0{,}19;0{,}28;0{,}37;0{,}46;0{,}55;0{,}64;0{,}73;0{,}82;0{,}91;1\}$
- $\alpha_0\in\{35^\circ,40^\circ,45^\circ,50^\circ,55^\circ,60^\circ,65^\circ,70^\circ,75^\circ,80^\circ\}$
- $B_{\text{odraz}}\approx B_{\text{start}}/\sin^2\alpha_0$
- $F_\parallel=-\mu\,\partial B/\partial s$
- $E_{\mathrm{k},\parallel}\approx0$
- $E_{\mathrm{k},\parallel}(R,z)\approx E_{\mathrm{k},0}+eE_z(z-z_0)-\mu_{\text{start}} B(R,z)$
- $z_0=0$
- $\mu_{\text{start}}=m v_{\perp0}^2/(2B_{\mathrm{start}})$
- $B_{\mathrm{odraz}}\approx B_{\mathrm{start}}/\sin^2\alpha_0$
- $E_{\mathrm{k},0}=\tfrac12 m v_0^2=1\,\mathrm{keV}$
- $40^\circ$
- $70^\circ$
- $v_{\parallel0}=v_0\cos\alpha_0$
- $v_{\perp0}=v_0\sin\alpha_0$
- $B_{\mathrm{odraz}}/B_{\mathrm{start}}=1/\sin^2\alpha_0$
- $400\,\mathrm{\mu s}$
- $\mu=m v_\perp^2/(2B)\approx\mathrm{konst.}$
- $F_\parallel\approx-\mu\,\partial B/\partial s$
- $e E_\parallel$
- $q=1,3/2,2,3$
- $q(a)>1$
- $q_{95}$
- $4\,\mathrm{\mu s}$
- $76{,}8\,\mathrm{\mu s}$
- $1-(r/a)^2$
- $B_\varphi=B_0\cos\alpha\,\frac{R_0}{R},\quad B_\theta=B_0\sin\alpha\,\frac{R_0}{R}f(r/a)$
- $f(s)=\begin{cases}2s-s^3,&amp;s\leq1,\\1/s,&amp;s&gt;1.\end{cases}$
- $\alpha$
- $\xi_0=\pi/2-\alpha_0$

## Statická nastavení vstupů

- `id="hScenario" type="hidden" value="drift"`
- `id="hMix" type="range" min="0" max="1" step="any" value="0"`
- `id="hPitch" type="range" min="35" max="80" step="5" value="70"`
- `id="hRadius" type="range" min="0" max="20" step=".05" value="20"`
- `id="hFlow" type="checkbox"`
- `id="hParticle" type="checkbox"`
- `id="hElectric" type="checkbox"`
- `id="bend" type="range" min="0" max="1" step=".001" value="0"`
- `id="mirror" type="range" min="1" max="6" step=".1" value="4"`
- `id="ratio" type="range" min="-.5" max=".5" step=".005" value=".15"`
- `id="radius" type="range" min=".05" max=".15" step=".005" value=".12"`
- `id="turns" type="range" min="1" max="12" step=".25" value="2"`
- `id="seed" type="range" min="0" max="360" step="1" value="0"`
- `id="pitch" type="range" min="5" max="85" step="1" value="55"`
- `id="b" type="range" min=".1" max="2" step=".01" value=".5"`
- `id="energy" type="range" min="100" max="2000" step="50" value="1000"`
- `id="compose" type="range" min="0" max="1" step=".005" value="0"`
- `id="toroidal" type="checkbox"`
- `id="poloidal" type="checkbox"`
- `id="resultant" type="checkbox"`
- `id="coils" type="checkbox"`
- `id="particle" type="checkbox"`
- `id="major" type="range" min=".4" max="8" step=".01" value=".89"`
- `id="minor" type="range" min=".08" max="2.5" step=".01" value=".27"`
- `id="fade" type="range" min="0" max="1" step=".01" value=".65"`
- `id="showLines" type="checkbox"`
- `id="surfaces" type="checkbox"`
- `id="fieldMap" type="checkbox"`
- `id="cut" type="checkbox"`
- `id="cutPosition" type="range" min="-1" max="1" step=".01" value="0"`
- `id="speed" type="range" min=".02" max="4" step=".01" value="1"`

## Odkazy stránky

- https://irfm.cea.fr/en/physics-of-fusion/magnetic-confinement/
- https://www.mdpi.com/1996-1073/3/11/1741
- https://ocw.mit.edu/courses/22-611j-introduction-to-plasma-physics-i-fall-2006/resources/chap2/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/confinement/helicity-model.js — q, snap, field, potential, line, trajectory, states
- versions/vyvoj/m_files/fusion/confinement/model.js — confinementModel, elliptic, loop, axial, config, bendField, coils, coilSum, potential, field, initial, step, diagnostic, escaped, torus, line, safety, fluxRadius, bent, trace, bendTrace, bendData, installBendWorker

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Magnety místo gravitace https://www.youtube.com/watch?v=JJ2EdQtTvV0

## Podrobný výklad ze společného dialogu stránky

- V solenoidu spusťte částici a sledujte únik koncem. Ve zrcadle ponechte stejnou energii, zvyšte úhel rychlosti vůči poli a sledujte odrazy. Potom posuvníkem spojte konce solenoidu. Ve šroubovicovém poli začněte nulovou poloidální složkou a postupně ji přidávejte. Poloidální průmět ukazuje drift částice vůči magnetické ploše.
- Změna zrcadlového poměru zachová polohu, rychlost i čas částice. Jde o změnu předepsaného statického pole bez indukovaného elektrického pole. Energie a úhel v otevřených geometriích připraví nový výstřel. V helikálním pokusu jsou energie a úhel pevné; změna pole nebo vybrané plochy připraví nový předpočítaný záznam. Kamera a viditelnost fyzikální pohyb nemění. Vypnutí částice ji pouze skryje. Reset obnoví počáteční podmínky, po úniku lze pokus zopakovat. V solenoidu a zrcadle částice pokračuje i za koncovými cívkami a mimo záběr; automaticky se nevrací ani nezastavuje. Výklad nepřeruší běh ani nezmění rozměry modulu.
- Pole se nyní počítá z vektorového potenciálu konečných kruhových proudových závitů. Základ tvoří dlouhá sada závitů, zrcadlo navíc dvě koncové cívky se stejným směrem proudu. Proud v koncových cívkách určuje požadovaný poměr pole na ose u konců a uprostřed; centrální indukce zůstává stejná. Siločáry vně cívek ukazují skutečné rozptylové a vratné pole tohoto modelu.
- Kruhový integrál se vyhodnocuje úplnými eliptickými integrály. Pole používá analytickou rotaci téhož potenciálu, nikoli numerické diference v každém kroku částice. Závity jsou ideálně tenké; jejich bezprostřední okolí se při trasování vynechává. Model neřeší materiál vodiče, železo ani proudovou hustotu průřezu. Boční pohled zobrazuje proudové závity v řezu, tažením lze přejít do prostorového pohledu.
- Odraz vzniká integrací Lorentzovy síly, rychlost se neobrací umělou podmínkou. Malý úhel vede k úniku ztrátovým kuželem. Prahový úhel je adiabatický odhad pro start v minimu pole; mimo osu a při konečné gyraci může být výsledek odlišný.
- Ideální pole představuje spojité vinutí bez zvlnění jednotlivých cívek. Při uzavření platí  $B=B_0R_0/R$ . Při ohýbání jde o lokální idealizaci uvnitř zakřivené trubice; nezobrazuje rozptylové pole otevřených konců. Režim Pole cívek zachovává numerický součet konečných závitů. V tomto pokusu zapnutí cívek současně volí jejich skutečné pole; vypnutí cívek vrací ideální pole. Přepínač modelu a zobrazení cívek jsou propojené. Profil i mapa vždy odpovídají zvolenému modelu. Po siločarách se pohybují směrové trojúhelníčky stejně jako v otevřených geometriích, během ohýbání. Po úplném uzavření plynule zmizí; při opětovném rozpojování se plynule objeví. Ukazují směr pole, jejich rychlost není fyzikální rychlostí částic. Pole cívek má připravenou celou animaci včetně siločar, profilů a koncové mapy ve 201 polohách. Předvolby načítají hotová data; vlastní rozměry vyžadují jednorázový výpočet s průběhem. Během přípravy je posuvník uzavření dočasně neaktivní. Potom už jeho posun žádný výpočet pole nespouští. Změna indukce hodnoty pouze přenásobí.
- Při ohýbání se zachovává délka osy. Pole se v každé poloze počítá ze všech natočených kruhových závitů: jejich potenciály i indukce se transformují do společných souřadnic a sčítají. Jde o sled magnetostatických stavů, bez indukovaného elektrického pole; částice v tomto pokusu neběží. Uzavření odstraní otevřené konce, samotné toroidální pole však neodstraní drifty. Ve skutečném tokamaku toroidální pole vytvářejí vnější cívky, poloidální složka souvisí především s proudem plazmatu; externí poloidální cívky zajišťují také rovnováhu a tvarování.
- Používáme kruhové magnetické plochy s nulovou divergencí pole. Poměr složek nastavuje skutečnou tečnu trasovaných siločar. Vnitřní strana toroidu má silnější pole. V helikálním pokusu výběr magnetické plochy pouze mění pozorovaný poloměr; profil proudu a samotné pole se tím nemění.
- Číselný údaj uvádí velikost bezpečnostního faktoru: počet toroidálních oběhů na jeden poloidální. Při nulové poloidální složce je tento počet nekonečný. Lokální úhel sklonu není totéž co počet oběhů. Helicitu magnetických siločar (lokální sklon) nezaměňujeme s globální magnetickou helicitou.
- Tlačítko Rozvinout plochu ukazuje stejnou modrou siločáru jako prostorový pohled. Vodorovně je toroidální úhel, svisle poloidální úhel. Protilehlé hrany se spojují: čára za pravým okrajem pokračuje zleva a za horním okrajem zdola. Jde o úhlovou mapu, nikoli délkově nezkreslené rozvinutí toru. Celistvý obraz tvoří konečný zobrazený úsek siločáry. Změna vybrané plochy nebo pole okamžitě změní i tento náhled.
- Zapněte magnetické plochy a vypněte siločáry: zůstane samotná geometrie magnetických tokových ploch. Ve zrcadle vznikají rotací vypočtených siločar kolem osy. Řez je k dispozici pouze v toroidálním pokusu. V toroidu jsou plochy kruhové a poloidální řez se otáčí kolem hlavní osy. Růžová průsvitnost pouze znázorňuje plazmatický objem, není mapou velikosti pole. Vybranou hranici plochy označuje čárkovaná antracitová čára; modrá patří siločarám. Při zapnutí řezu se pro přehlednost odstraní polovina zobrazené plochy; fyzika částice se nemění.
- Metodika kruhových závitů: NASA, Simple Analytic Expressions for the Magnetic Field of a Circular Current Loop (Simpson a kol.). Model helikálního pole je popsán níže.
- Předvolby nastavují hlavní poloměr a vodorovný vedlejší poloměr plazmatu podle knihy: COMPASS-U (kap. 2.3.5, s. 48), ITER (tab. 2.3, s. 45), JET (tab. 2.1, s. 41) a SPARC (tab. 2.5, s. 48). Průměr toroidu a šířku plazmatu dělíme dvěma. Model má kruhový průřez: neznázorňuje skutečné elongaci plazmatu, D-tvar ani konstrukci konkrétního zařízení. Rozměry v kruhové aproximaci: COMPASS-U  $R_0=0{,}89\,\mathrm m,\ a=0{,}27\,\mathrm m$ ; ITER  $R_0=6{,}2\,\mathrm m,\ a=2\,\mathrm m$ ; JET  $R_0=2{,}95\,\mathrm m,\ a=1{,}25\,\mathrm m$ ; SPARC  $R_0=1{,}85\,\mathrm m,\ a=0{,}57\,\mathrm m$ . Předvolby nemění indukci. Kamera se přizpůsobí velikosti, fyzikální délky i pole se skutečně přepočítají. Změna rozměrů připraví nový výstřel.
- Při ohýbání graf sleduje skutečnou velikost pole dvaceti závitů napříč průřezem uprostřed délky zařízení. Záporná souřadnice míří k budoucí vnitřní straně toroidu, nula je osa plazmatu, kladná souřadnice k vnější straně. Rozsah odpovídá celému vedlejšímu průměru. Změna geometrie i rozměrů přepočítá profil. Barevná škála Rainbow podle ANSYS vede od modré přes azurovou, zelenou a žlutou po červenou; hodnoty v teslech se zobrazují vedle škály.
- Vodorovná osa ukazuje polohu z v metrech, svislá velikost indukce na ose v teslech. Křivka zahrnuje i vnější oblast za koncovými cívkami. Čárkované svislice označují koncové cívky; oranžový bod je hodnota pole na ose v podélné poloze částice, nikoli její skutečná mimoo­sová indukce. Po odletu mimo rozsah grafu bod zmizí. Kresba používá souřadnice skutečné velikosti panelu, tloušťka čar ani kruhová značka se nenatahují. Siločáry uvnitř zařízení jsou nasazeny po stejných přírůstcích magnetického toku.
- Referenční indukce nastavuje pole ve středu zrcadla nebo na hlavní kružnici toroidu. Změna zachová polohu, rychlost a čas částice. U zrcadla se současně zachová zvolený zrcadlový poměr. Ovladač animace mění pouze rychlost přehrávání; při základním nastavení jedné sekundě přehrávání odpovídají dvě mikrosekundy fyzikálního času. Integrační krok se nezávisle přizpůsobuje místní cyklotronní frekvenci.
- Kresba cívek má měděný povrch a lesk; tloušťka kresleného vinutí je názorná. Výpočet nadále používá kruhové proudové závity. V bočním pohledu je vinutí podélně odříznuté, aby nezakrývalo částici. Magnetické plochy solenoidu a zrcadla jsou jemné matné průsvitné vrstvy, aby nerušily siločáry a trajektorii částice. Toroidální plášť zachovává prostorové nasvícení.
- Mapa B používá skutečnou velikost pole modelu v teslech a vlastní barevnou škálu. Počet nakreslených siločar není kvantitativním měřítkem hustoty toku. V režimu Pole cívek siločáry vycházejí z pole skutečných poloh a orientací dvaceti kruhových závitů. Šedý poloprůhledný plášť ukazuje pouze geometrii; pole se na něm nevyhodnocuje. Mapa velikosti magnetické indukce se vykreslí až po úplném uzavření. Zahrnují otevřené konce, rozptyl a zvlnění pole mezi jednotlivými závity. Nejde o FEM výpočet materiálů; proudové závity jsou ideálně tenké. Referenční indukce se udržuje ve středu délky osy přizpůsobením společného proudu. Po uzavření zůstává toroid bez mapy jemně růžový. Pohybující se trojúhelníčky označují směr magnetického pole; jejich rychlost není rychlostí částic ani proudění plazmatu. Lesk je vizuální vrstva a nepřidává fyzikální struktury pole.
- Deuteron má skutečný náboj a hmotnost; Borisova integrace používá malý lokální cyklotronní krok. Zelený gyrační střed je okamžitá aproximace. Detail gyrace má vlastní zvětšené měřítko. U solenoidu a zrcadla je jeho úhlový pohyb názorně zpomalený tak, aby byl oběh čitelný; násobek zpomalení je uveden přímo v detailu. Jeho tečka proto neukazuje okamžitou fázi částice v hlavní scéně. Poloměr odpovídá aktuálnímu fyzikálnímu stavu. Pauza zastaví také detail. Hlavní trajektorie, fyzikální čas a integrační krok se tím nemění. Magnetické pole nekoná práci. Model nepočítá srážky, vlastní elektrické pole plazmatu, indukci při změně parametrů ani MHD rovnováhu a nestability. Udržení jedné částice není důkazem stabilního udržení celého plazmatu.
- Podklady: S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.2, s. 32–35; kap. 7.5–7.6 a rámeček 7.6, s. 148–151. Vztah pro zrcadlení a odlišení lokální šroubovitosti od globální helicity. Kniha se do veřejné dodávky nekopíruje.
- Geometrie je pevná: COMPASS-U,  $R_0=0{,}89\,\mathrm m,\ a=0{,}27\,\mathrm m$ . Jde o kruhovou výukovou aproximaci, nikoli rovnováhu skutečného výboje COMPASS-U. Referenční velikost pole je  $B_0=0{,}5\,\mathrm T$ , kinetická energie deuteronu  $E_{\mathrm k}=1000\,\mathrm{eV}$  a počáteční úhel vůči poli  $30^\circ$ . Parametry jsou pevné pro srovnatelné ukázky.
- V čistě toroidálním poli sledujte drift gyračního středu a odlet  $\mathrm D^+$  mimo vyznačený objem. Helikální oběh nastaví uzavřenou siločáru s  $q=2$ . Táhněte posuvníkem vybrané magnetické plochy a sledujte, jak se mění čárkovaný poloidální obrys, modrá siločára a bezpečnostní faktor. Po uvolnění se vybere nejbližší plocha s připravenou trajektorií. Spusťte deuteron a porovnejte jeho dráhu s plochou, u níž startoval. Volba pokusu plynule přesune oba ovladače přibližně za sekundu; částice během změny konfigurace neběží. Ruční pohyb ovladače přejezd přeruší. Jde o změnu připraveného pokusu, ne simulaci indukovaného elektrického pole.
- Posuvník pole přechází od čistě toroidálního po čistě poloidální pole. Přichycuje se k vybraným nízkým racionálním hodnotám bezpečnostního faktoru; tlačítka je nastaví přesně pro vybranou plochu. Pro  $q=m/n$  se siločára vrátí po  $m$  toroidálních a  $n$  poloidálních obězích. Po změně poloměru se pole nezmění, takže se může změnit  $q$  a siločára se už nemusí uzavřít. Nové přichycení vyžaduje změnu poměru pole. Trojúhelníčky pouze ukazují směr siločáry; nejsou to částice. Kroužek označuje počátek uzavřeného oběhu. Šipka  $I_p$  označuje konvenční toroidální proud vytvářející poloidální pole. Velikost šipky roste s velikostí proudu (názorně podle odmocniny); číselnou hodnotu uvádí levý panel. Ve scéně je pouze značka proudu. Při nulovém proudu šipka zmizí.
- Výchozí výběr je vnější plocha plazmatického objemu. Zobrazuje se vybraná barevná plocha. Jediný šrafovaný poloidální průřez na jedné straně ukazuje ostatní vnořené plochy; čárkovaný antracitový obrys označuje vybranou plochu. Při řezu se průřez otáčí s hranou řezu. Řez odstraňuje polovinu kreslené plochy, nikoli skutečné pole. Vybraná siločára zůstává celá viditelná i přes průsvitný povrch a v řezu. U předvoleb uzavření je nakreslen celý uzavřený oběh; mezi nimi je zobrazen konečný úsek siločáry, který se nemusí uzavírat. Trajektorie částice zůstává celá. Graf vlevo je poloidální průmět celé trajektorie do souřadnic  $(R-R_0,z)$ , nikoli Poincarého mapa průchodů jedinou rovinou. Skutečný  $\mathrm D^+$  má konečný Larmorův poloměr a drifty, není přilepený k vybrané ploše.
- Integrace Lorentzovy rovnice v prostorově nehomogenním statickém magnetickém poli zahrnuje gyraci, gradientový drift, drift zakřivení a magnetické zrcadlení. Drifty se nepřičítají uměle k dráze. Ve výchozím pokusu je elektrické pole nulové, proto zde není drift  $\mathbf E\times\mathbf B$  ani polarizační drift při změně elektrického pole. Model nepočítá srážky, turbulenci ani kolektivní transport. V čistě toroidálním poli mají gradientový drift a drift zakřivení deuteronu stejný svislý směr, napříč siločarami. Start na vnější ploše znamená, že konečná gyrace a drift mohou velmi brzy překročit vyznačený okraj; nejde o okamžitou ztrátu částice na materiálové stěně. Připravený pokus driftu startuje uvnitř objemu. Odvození: R. Fitzpatrick, UT Austin — Magnetic Drifts.
- Elektrické pole lze nezávisle zapnout pro všechny poměry magnetických složek i pro banánovou trajektorii. Zapnutí nemění magnetické pole ani vybranou plochu. Jde o předepsané svislé pole  $E_z=-500\,\mathrm{V/m}$ . Jediná jantarová šipka v otvoru toroidu a vedle poloidálního průmětu označuje směr homogenního předepsaného pole; nejde o omezení jeho působení na místo šipky. Délka šipky je názorná, hodnotu udává panel. Výpočet používá celou Lorentzovu sílu  $e(\mathbf E+\mathbf v\times\mathbf B)$ ; poloha se neposouvá uměle. Jde o názornou aproximaci účinku separace náboje, nikoli její samokonzistentní výpočet. Velikost není odvozena z hustoty, teploty ani nábojové bilance plazmatu a nepředstavuje změřený režim COMPASS-U. Při referenčním poli  $B_0=0{,}5\,\mathrm T$  odpovídá driftu  $E/B_0=1\,\mathrm{km/s}$ ; napříč vedlejším průměrem jde o rozdíl potenciálů  $2a|E_z|=270\,\mathrm V$ . Zobrazené pole je homogenní a statické, takže neukazuje indukci při přepínání ani časový vznik polarizace. Změna nastavení resetuje částici. Gyrační střed odečítá lokální rychlost driftu  $\mathbf E\times\mathbf B/B^2$ . Při změně poměru magnetických složek zůstává elektrické pole zapnuté. Jeho rovnoběžná složka může měnit rychlost podél magnetického pole; počítá se celá elektrická síla.
- Magnetický moment gyrace se přibližně zachovává, pokud se pole během jedné gyrace mění jen málo. Značka  $m$  označuje hmotnost deuteronu a  $B$  velikost magnetické indukce. Jednotkou momentu je  $\mathrm{J/T}$ ; nejde o permeabilitu vakua  $\mu_0$ .
- Stejnou podmínku vyjadřuje  $B_{\text{odraz}}=\lambda$ , kde  $\lambda=E_{\mathrm{k}}/\mu$  a  $E_{\mathrm{k}}=mv^2/2$  je kinetická energie. Mez odrazu tedy určuje poměr energie a magnetického momentu.
- Elektrické pole může částici předávat energii nebo ji odebírat. Proto se změní i podmínka odrazu:
- Samostatná předvolba používá stejnou geometrii COMPASS-U, ale  $B_0=1\,\mathrm T$  a volitelný počáteční úhel rychlosti vůči poli při energii  $1000\,\mathrm{eV}$ . Výchozí start je na vnější straně plochy  $r/a=0{,}64$ , s  $q=2$  a  $\alpha_0=70^\circ$ . Počáteční plochu lze volit mezi  $r/a\in\{0{,}19;0{,}28;0{,}37;0{,}46;0{,}55;0{,}64;0{,}73;0{,}82;0{,}91;1\}$ , úhel mezi  $\alpha_0\in\{35^\circ,40^\circ,45^\circ,50^\circ,55^\circ,60^\circ,65^\circ,70^\circ,75^\circ,80^\circ\}$ . Magnetické pole při změně plochy zůstává stejné, mění se místní bezpečnostní faktor a počáteční podmínky. Plocha označuje start, nikoli vazbu částice na povrch. Na okrajové ploše může částice vlivem gyrace hned opustit objem. Částice se magneticky odráží před silnějším polem na vnitřní straně. Zelená stopa gyračního středu v poloidálním průmětu ukazuje banán. Podklad průřezu ukazuje velikost  $B$  v teslech na stejné barevné škále jako ostatní mapy modulu (modrá, azurová, zelená, žlutá, oranžová, červená). Krajní hodnoty jsou u barevné legendy a zůstávají pevné při změně plochy i úhlu. Vztah pro odraz je stále viditelný v rámečku vedle hodnot indukce a rychlosti. Sdílí jejich výšku a grafu neubírá místo. Bez elektrického pole ukazuje  $B_{\text{odraz}}\approx B_{\text{start}}/\sin^2\alpha_0$ , s elektrickým polem obecnou energetickou podmínku. Růst pole podél siločáry vyvolává zrcadlovou sílu  $F_\parallel=-\mu\,\partial B/\partial s$ , ale barva nyní značí pole, nikoli gradient. Šrafa vyznačuje oblast adiabaticky nepřístupnou pro aktuální počáteční podmínky. Tmavá mez odpovídá  $E_{\mathrm{k},\parallel}\approx0$ ; nejde o stěnu. Platí  $E_{\mathrm{k},\parallel}(R,z)\approx E_{\mathrm{k},0}+eE_z(z-z_0)-\mu_{\text{start}} B(R,z)$ , kde  $z_0=0$  a  $\mu_{\text{start}}=m v_{\perp0}^2/(2B_{\mathrm{start}})$ . Bez elektrického pole se podmínka zjednoduší na  $B_{\mathrm{odraz}}\approx B_{\mathrm{start}}/\sin^2\alpha_0$ . Značka  $E_{\mathrm{k},0}=\tfrac12 m v_0^2=1\,\mathrm{keV}$  označuje počáteční kinetickou energii deuteronu. Značka  $\mu_{\text{start}}$  označuje počáteční magnetický moment částice, nikoli permeabilitu vakua. S elektrickým polem se mez posune podle práce elektrické síly. Odraz nastává při dosažení této meze podél dráhy gyračního středu; mapa sama neurčuje celou trajektorii. Konečná gyrace, drifty a přibližná platnost magnetického momentu vysvětlují odchylku skutečných bodů odrazu od meze. Mapa je připravena při načtení, při animaci se pouze vykresluje. Odvození podmínky: Fitzpatrick — Magnetic Mirrors. Kroužky ve scéně vyznačují první dva body odrazu a při průchodu se zvýrazní. Černá šipka u deuteronu ukazuje složku rychlosti podél pole: zkracuje se, v odrazu zaniká a obrací směr. Panel místo geometrických údajů průběžně ukazuje místní indukci a obě složky rychlosti. Oranžová dráha navíc obsahuje gyraci. Nejprve bez elektrického pole porovnejte na výchozí ploše úhly  $40^\circ$  a  $70^\circ$ : první částice probíhá, druhá se odráží. Potom měňte počáteční plochu. Úhel mění poměr  $v_{\parallel0}=v_0\cos\alpha_0$  a  $v_{\perp0}=v_0\sin\alpha_0$ . Samotné zvětšení rychlosti při stejném úhlu bez elektrického pole nezmění adiabatickou podmínku  $B_{\mathrm{odraz}}/B_{\mathrm{start}}=1/\sin^2\alpha_0$ , ale mění časové měřítko, gyraci a šířku trajektorie. Proto se zde ovládá úhel a energie zůstává pevná. Všechny kombinace včetně zapnutého elektrického pole jsou předpočítané. Délka záznamu je určena návratem gyračního středu do počáteční poloidální fáze se stejným směrem pohybu. U zachycené částice to zahrnuje oba odrazy; u průběžné celý poloidální oběh. Při úniku se ponechá skutečný odlet. Nejde o vynucené uzavření prostorové trajektorie deuteronu: gyrace, konečný Larmorův poloměr a toroidální precese mohou způsobit rozdíl koncových poloh. Maximální délka přípravy je  $400\,\mathrm{\mu s}$ ; nedosažení návratu se nevydává za uzavřenou dráhu. Bez elektrického pole platí přibližně  $\mu=m v_\perp^2/(2B)\approx\mathrm{konst.}$  a zachovává se celková kinetická energie. Při postupu do silnějšího pole proto roste kolmá složka energie a klesá rovnoběžná až k odrazu. Gyrační střed má zrcadlovou sílu  $F_\parallel\approx-\mu\,\partial B/\partial s$ . Při zapnutém elektrickém poli přistupuje  $e E_\parallel$  a kinetická energie už nemusí být konstantní. Nejde o náraz do stěny. Elektrické pole není ke vzniku banánové trajektorie nutné; po jeho zapnutí se trajektorie může změnit. Podklad: Fitzpatrick — Trapped and Passing Particles.
- Uzavření siločáry není důkaz stability. Čistě toroidální pole zde ukazuje driftové ztráty, helikální konfigurace možnost omezení driftového odchodu jedné částice. Rezonanční plochy  $q=1,3/2,2,3$  nejsou automaticky ani stabilní, ani nestabilní. MHD stabilita závisí také na profilu tlaku, proudu a magnetickém střihu; tento pokus ji nepočítá. Podmínka  $q(a)>1$  v knize není postačující zárukou stability. Rozlišujeme  $q(r)$ , hodnotu na ose a okraji i  $q_{95}$ . Čistě poloidální krajní stav je názorná mez, nikoli doporučený provozní režim tokamaku.
- Siločáry a Borisovy trajektorie všech nastavitelných stavů jsou připravené předem. Gyrace se vykresluje hladkou interpolací všech uložených vzorků, bez vynechávání starších bodů. Jedné sekundě přehrávání odpovídají  $4\,\mathrm{\mu s}$  fyzikálního času. Po opuštění vyznačeného plazmatického objemu se přehrávání plynule zrychlí až osmkrát; časový údaj odpovídá skutečně přehrávanému fyzikálnímu času. Dráha se nemění a na konci záznamu zůstane poslední poloha. Posuvníky volí z uložených stavů; nepřepočítávají pole po puštění myši. Celý záznam trvá  $76{,}8\,\mathrm{\mu s}$ , pak zůstane poslední stav bez automatického návratu. Záznam se ukládá s prostorovou kvantizací jemnější než desetina milimetru. Poloidální složka používá pevný radiální profil odpovídající v přiblížení dlouhého válce proudové hustotě úměrné  $1-(r/a)^2$ ; jeho amplituda se mění s poloidální složkou. Poloidální pole je plynule prodloužené i vně plazmatického tubusu.
- Úhel  $\alpha$  zde řídí amplitudy dvou složek. V kruhovém modelu se bezpečnostní faktor počítá z celého poloidálního oběhu, nikoli z jediného místního sklonu. Model zachovává nulovou divergenci pole, ale neřeší silovou MHD rovnováhu ani nestability. Rozměry COMPASS-U vycházejí z knihy Entler–Kindl, kap. 2.3.5, s. 48; helicita a bezpečnostní faktor z rámečku 7.6, s. 149–150. Interpretace rezonancí a driftů ověřena také podle CEA/IRFM a Kikuchi, JAEA, Energies 2010.
- Hlavní podklad: ENTLER, Slavomír; KINDL, Vladimír. Jaderná fúze a fúzní elektrárny. Kap. 2.2, s. 32–35 (magnetické udržení); kap. 2.3.5, s. 48 (COMPASS-U); kap. 7.2–7.6, s. 140–151 (gyrace, drifty, helicita a banánová trajektorie); zvláště rámečky 7.6 a 7.7, s. 149–151.
- Doplňující zdroje:
- Fitzpatrickovy poznámky citujeme bibliograficky; odkaz na server University of Texas je kvůli hlášené chybě certifikátu vynechán. Dostupný doplňující výklad nabízí výše uvedený MIT OpenCourseWare.
- Konkrétní kruhový profil pole, předepsané elektrické pole, volba startovních stavů a délka přehrávání jsou konstrukcí této výukové animace; nepředstavují změřenou rovnováhu ani provozní režim COMPASS-U.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
