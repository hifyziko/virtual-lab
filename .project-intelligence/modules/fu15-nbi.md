# NBI – ohřev plazmatu

Sleduj průnik neutrálního deuteria, dráhu iontu a předávání energie elektronům a iontům.

ID `fu15-nbi` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Nastav hustotu a teplotu. Po automatickém přepočtu přehraj dráhu.
- Sniž hustotu a porovnej průnik svazku.

## Princip a omezení podle výkladu

- Neutrální atom proniká přímo. Po ionizaci vede magnetické pole rychlý deuteron podél magnetické plochy.
- Při coulombovských srážkách předává rychlý iont energii elektronům a iontům.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.2, s. 181–186.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/nbi/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/nbi/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/renderer.js
- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/equilibrium/cad.js
- versions/vyvoj/m_files/fusion/equilibrium/parametric.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/nbi/app.js
- versions/vyvoj/m_files/fusion/nbi/model.js
- versions/vyvoj/m_files/fusion/nbi/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-nbi.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu13-ohrev
- fu03-drift

## Sazba ve zdrojové stránce

- $0$
- $0\,\mathrm m$
- $2\,\mathrm m$
- $\mathrm{MW}$
- $16{,}5\,\mathrm{MW}$
- $1\,\mathrm{MeV}$
- $5{,}31\,\mathrm m$
- $-0{,}131\,\mathrm m$
- $49{,}2\,\mathrm{mrad}$
- $P_0=\exp(-\int n_e\sigma\,\mathrm ds)$
- $s$
- $n_e$
- $\sigma$
- $R_0=6{,}2\,\mathrm m$
- $a=2\,\mathrm m$
- $\kappa=1{,}7$
- $r^2=(R-R_0)^2+(Z/\kappa)^2$
- $R,Z$
- $f=1-(r/a)^2,\quad n_e=n_0(0{,}15+0{,}85f),\quad T_i=T_e=T_0(0{,}1+0{,}9f)$
- $r=2{,}32\,\mathrm m$
- $B_\phi=B_0R_0/R,\ B_0=5{,}3\,\mathrm T$
- $B_R=-\partial_Z\psi/R,\ B_Z=\partial_R\psi/R$
- $\mathrm d\psi/\mathrm dr=5{,}3\kappa r/[1{,}2+2(r/a)^2]$
- $\ln\Lambda=17$
- $b$
- $P_b=4\pi n_e [e^2/(4\pi\epsilon_0)]^2\ln\Lambda\,G_b/(m_b v)$
- $e,\epsilon_0,m_b,v$
- $G_e=\mathrm{erf}(x)-2x\exp(-x^2)/\sqrt\pi,\ x=v/\sqrt{2T_e/m_e}$
- $G_i=1$
- $E=5T_i$
- $V(r)=2\pi^2 R_0\kappa r^2$
- $v_\parallel/v$
- $v=\sqrt{2E_k/m}$
- $+e$
- $\omega_c=eB/m$
- $r_L=v_\perp/\omega_c$
- $q$
- $\omega_c=qB/m$
- $F_e=P_e/v$

## Statická nastavení vstupů

- `id="density" type="range" min="1" max="15" value="8" step=".25"`
- `id="temp" type="range" min="2" max="20" value="10" step=".5"`
- `id="showMicro" type="checkbox"`
- `id="seek" type="range" min="0" max="1" step=".0001" value="0"`
- `type="checkbox" id="trace"`

## Odkazy stránky

- https://www.iter.org/machine/supporting-systems/external-heating-systems
- https://fusionforenergy.europa.eu/downloads/procurements/itercalls/180/TechnicalSpecification.pdf
- https://doi.org/10.1088/1741-4326/adaf41
- https://ascot4fusion.github.io/ascot5/_static/doxygen/suzuki_8c_source.html
- https://ascot4fusion.github.io/ascot5/tutorials/slowingdown.html

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/nbi/model.js — computeNBI, crossing, attenuation, field, derivative, at, scatteringExample, particle, computeBeam

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Ohřev plazmatu https://www.youtube.com/watch?v=4YmiUwEbErg

## Podrobný výklad ze společného dialogu stránky

- Změň hustotu a po automatickém přepočtu spusť přehrávání. Sleduj, jak hluboko atom pronikne. Pak změň teplotu a porovnej energii předanou elektronům a iontům. Tažením scénu otočíš, kolečkem přiblížíš. Po ionizaci sleduj pokles rychlosti a růst obou křivek předané energie. V okolí ionizace se přehrávání pozvolna zpomalí, aby byl vidět odlet elektronu. Pak se fyzikální čas opět posouvá rovnoměrně. Oběhy i gyraci pozoruješ ve zpomaleném měřítku. Volbou Zobrazit ohřev vybereš, kterou skupinu uvidíš v řezu tokamaku a v grafu radiálního profilu ohřevu.
- Deuterium vstupuje s energií  $1\,\mathrm{MeV}$ . Výkon jednoho injektoru  $16{,}5\,\mathrm{MW}$  charakterizuje celý svazek. Těleso injektoru znázorňuje vakuovou skříň a výstupní kanál. Jeho tvar a rozměry jsou schematické. Referenční osa má poloměr tečnosti  $5{,}31\,\mathrm m$ , výšku v bodě tečnosti  $-0{,}131\,\mathrm m$  a sklon dolů  $49{,}2\,\mathrm{mrad}$ .
- Pravděpodobnost přežití neutrálu je  $P_0=\exp(-\int n_e\sigma\,\mathrm ds)$ . Podél dráhy délky  $s$  rozhoduje místní hustota elektronů  $n_e$  a účinný průřez zastavení  $\sigma$  podle Suzukiho, vztah 28 pro deuterium. Tentýž náhodný výběr při každém pokusu umožní porovnat podmínky.
- Vlastní model používá osově symetrické eliptické plochy. Pro velký poloměr  $R_0=6{,}2\,\mathrm m$ , malý poloměr  $a=2\,\mathrm m$  a elongaci plazmatu  $\kappa=1{,}7$  platí  $r^2=(R-R_0)^2+(Z/\kappa)^2$ . Souřadnice  $R,Z$  udávají vzdálenost od osy a výšku. Uvnitř plazmatu je  $f=1-(r/a)^2,\quad n_e=n_0(0{,}15+0{,}85f),\quad T_i=T_e=T_0(0{,}1+0{,}9f)$ . Centrální hodnoty nastavuješ ovladači. Vně plazmatu jsou srážkové ztráty nulové. Stěna leží na  $r=2{,}32\,\mathrm m$ .
- Pole má toroidální složku  $B_\phi=B_0R_0/R,\ B_0=5{,}3\,\mathrm T$ . Poloidální složky  $B_R=-\partial_Z\psi/R,\ B_Z=\partial_R\psi/R$  vycházejí z toku s derivací  $\mathrm d\psi/\mathrm dr=5{,}3\kappa r/[1{,}2+2(r/a)^2]$  v SI. Toto pole má nulovou divergenci. Gyrační střed sleduje siločáru včetně zrcadlové síly. Pro dráhu gyračního středu zanedbáváme příčné drifty a kolizní rozptyl směru. Iont proto zůstává na ploše svého vzniku. Průlet neutrálu končí na protější stěně.
- Pro rychlý iont v čistém deuteriovém plazmatu počítáme klasické zpomalování coulombovskými srážkami s  $\ln\Lambda=17$ . Výkon předaný druhu částic  $b$  je  $P_b=4\pi n_e [e^2/(4\pi\epsilon_0)]^2\ln\Lambda\,G_b/(m_b v)$ . Zde  $e,\epsilon_0,m_b,v$  označují elementární náboj, permitivitu vakua, hmotnost cílové částice a rychlost deuteronu. Pro elektrony  $G_e=\mathrm{erf}(x)-2x\exp(-x^2)/\sqrt\pi,\ x=v/\sqrt{2T_e/m_e}$ , pro pomalé ionty pokládáme  $G_i=1$ . Teplota je v energetických jednotkách. Při  $E=5T_i$  výpočet končí se zbytkovou kinetickou energií. Časový průběh energie získáme integrací obou výkonů. Geometrie se opakuje po poloidální periodě s vypočteným toroidálním posunem. Rychlost určuje, jakou část této dráhy iont urazí. V přehledu kreslíme reprezentativní část oběhu. Posun podél vypočtené dráhy je po ionizaci zpomalen stálým faktorem 100 000 vůči času energetické bilance. Barevný bod ukazuje částici, krátká stopa skutečně vypočtenou dráhu. Po výstřelu konstrukce ITERu zprůhlední. Světlé vlákno vyznačuje paprsek, růžovofialový objem oblast modelového plazmatu. Jemné modré siločáry ukazují šroubovicový směr magnetického pole na různých plochách plazmatu. Světelný pohyb podél nich slouží k rozlišení jejich průběhu. Krátký světelný pulz označuje okamžik ionizace. V detailu sleduj uvolněný elektron. Jeho odlet je názorná animace. Kroužek v přehledu označuje místo ionizace. Čísla za úsek letu jsou přírůstky vypočtené bilance celých skupin elektronů a iontů. Podle kap. 9.2, s. 185–186, při vyšší energii převažuje přenos na elektrony a při zpomalování roste význam iontů. Svazek zastupuje 128 stejně vážených atomů na jednom paprsku. Pro každý interval pravděpodobnosti používáme stejný reprodukovatelný los při každém nastavení. Předanou energii sčítáme do 16 vrstev šířky 0,125 m podle magnetické plochy vzniku. Barevný řez ukazuje přiřazení celé vrstvě, s předpokladem rozprostření po ploše. Výkonový ekvivalent v MW na vrstvu je kumulativní podíl vstupní energie krát 16,5 MW. Sloupce udávají integrál přes vrstvu. V barevném řezu dělíme výkon objemem vrstvy a zobrazujeme jeho prostorový průměr v kW/m³. Pro eliptický torus je objem uvnitř plochy  $V(r)=2\pi^2 R_0\kappa r^2$ . Objem vrstvy je rozdíl objemů na jejích hranicích. Jas roste s odmocninou objemové hustoty výkonu, aby byly patrné i slabě zasažené vrstvy. Obě složky používají stejnou škálu jako součet. Výpočet nezahrnuje příčný transport ani vývoj teploty. Zbytková energie při dosažení prahu zůstává v rychlých iontech. Ve zvětšeném detailu je osa gyrace deuteronu uprostřed. Částice plazmatu postupně vstupují do obrazu, jak atom proniká od okraje k místu ionizace. Na magnetické pole se díváš šikmo. Zobrazení zkracuje posun podél pole, aby byly vidět obě příčné složky gyrace. Ze směru gyračního středu bereme poměr  $v_\parallel/v$  a z energie  $v=\sqrt{2E_k/m}$ . Pro deuteron s nábojem  $+e$  určují  $\omega_c=eB/m$  a  $r_L=v_\perp/\omega_c$  úhlovou rychlost a poloměr gyrace. Během zpomalování proběhne v detailu 320 ns místního pohybu na celý časový rozsah svazku. Stejné stálé časové měřítko používáme pro gyraci i posun podél pole. Ve zvětšeném detailu sleduj bílou dráhu vstříknutého deuteronu. V pozadí rozlišíš elektrony podle tyrkysového obrysu a plné stopy, deuterony podle oranžového obrysu a čárkované stopy, tritony podle fialového obrysu a čerchované stopy a jádra helia podle žlutého obrysu a tečkované stopy. Alfa částice jsou jádra vznikající při fúzi deuteria a tritia. Zde je vidíš jako součást plazmatu po zpomalení. Bilance ohřevu používá deuteriovou aproximaci popsanou výše. Tepelné rychlosti vzorkujeme z místního Maxwellova rozdělení. Znaménko náboje  $q$  určuje směr gyrace podle  $\omega_c=qB/m$ . Elektrony gyrují opačně než kladné ionty. V animaci elektronovou gyraci dodatečně zpomalujeme, příčné odchylky zvětšujeme a posun podél pole zkracujeme, aby byly vidět směr a tvar šroubovic. V detailu sleduj okamžitý podíl výkonu v procentech i v barevných pulzech. Červené šipky ukazují síly mezi dvojicí. Tyrkysová šipka odpovídá elektronovému tření o velikosti  $F_e=P_e/v$ . Ukázková setkání s elektrony a ionty mají různé směry, nárazové vzdálenosti a nepravidelné rozestupy. Výběr ukázek je reprodukovatelný a nezávislý na podílech ohřevu. Šedá přerušovaná čára u vybraného iontu ukazuje přímý průlet bez Coulombovy síly. Při stejné nárazové vzdálenosti roste odklon s klesající relativní rychlostí. Relativní dráha se promítá do roviny rozptylu. Částice sleduj od vstupu přes okraj záběru až po odlet. Každý průlet má po celé dráze stejné zvětšení a zpomalení. Rychlost na dráze určuje Coulombova síla. Změna kinetické energie terče může mít obě znaménka. Pochází z klasické Coulombovy hyperboly. Do bilance svazku vstupuje jen statistické tření. Fabien Jaulmes, Introduction to Neutral Beam Injection in Tokamaks: NBI Modelling (2023), snímky 26–33.
- Entler–Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.2, s. 181–186. ITER · Specifikace F4E, s. 3 · Geometrie vstřiku · Suzukiho koeficienty · Zpomalování rychlých iontů

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
