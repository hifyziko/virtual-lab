# Proč má plazma v tokamaku tvar D?

Zvětši elongaci plazmatu a najdi proud, při kterém siločára znovu vykoná tři toroidální oběhy na jeden poloidální oběh.

ID `fu19-tvar` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Začni kruhovým průřezem. Zvětši elongaci při stejném proudu a odečti počet toroidálních oběhů na jeden poloidální oběh.
- Přidávej proud až do překrytí obou čar. Porovnej proud s výchozí hodnotou.

## Princip a omezení podle výkladu

- Při větší elongaci lze v eliptickém odhadu vést vyšší proud při stejném bezpečnostním faktoru.
- Kladná triangularita může změnou zakřivení siločar a magnetického střihu umožnit strmější tlakový profil na okraji. V jádře pak lze dosáhnout vyššího tlaku.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.1, s. 139, obr. 7.3 a kap. 7.17.3, s. 169. ÚFP AV ČR, magnetické cívky COMPASS.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/shaping/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/shaping/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js
- versions/vyvoj/m_files/fusion/plasma/layout.js
- versions/vyvoj/m_files/fusion/plasma/style.css
- versions/vyvoj/m_files/fusion/shaping/app.js
- versions/vyvoj/m_files/fusion/shaping/model.js
- versions/vyvoj/m_files/fusion/shaping/style.css

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu09-princip
- fu06-divertor

## Sazba ve zdrojové stránce

- $\kappa$
- $I_{\rm p}/I_0$
- $\delta$
- $|I|/I_0$
- $\langle B_{\rm T}\rangle_V/B_0=1$
- $q_0=3$
- $I_0$
- $\kappa=2$
- $R_0$
- $B_0$
- $B_{\rm T}/B_0=3{,}3/(3{,}3+x)$
- $x=(R-R_0)/a$
- $R_0/a=3{,}3$
- $\mathrm dA$
- $\mathrm dV=2\pi R\,\mathrm dA$
- $\langle B_{\rm T}\rangle_V/B_0=R_0\int\mathrm dA/\int R\,\mathrm dA$
- $Z=0$
- $R=R_0+0{,}78a$
- $R=R_0,\ Z=0{,}78a$
- $\kappa=1{,}75$
- $a$
- $b$
- $\kappa=b/a$
- $R_{\rm v}$
- $\delta=(R_0-R_{\rm v})/a$
- $\delta=(c+d)/(2a)$
- $c$
- $d$
- $\delta=d/a$
- $q$
- $q/q_0\approx[(1+\kappa^2)/2]\,I_0/I_{\rm p}$
- $I_{\rm p}, I_0$
- $x=(R-R_0)/a,\ z=Z/a$
- $R$
- $Z$
- $\Psi=\tfrac12(x^2+z^2)+\tfrac Q2(x^2-z^2)+\tfrac H3(x^3-3xz^2-x)$
- $Q,H$
- $R=R_0\pm a$
- $\mathbf B_{\rm pol}=(-\partial_z\Psi,\partial_x\Psi)$

## Statická nastavení vstupů

- `id="elongate" type="range" min="1" max="2" step=".01" value="1"`
- `id="currentRatio" type="range" min="1" max="2.5" step=".00005" value="1"`
- `id="scan" type="range" min="-.6" max=".6" step=".01" value="0"`
- `id="ellipseRef" type="checkbox"`
- `id="k" type="range" min="1" max="2.05" step=".01" value="1.75"`
- `id="d" type="range" min="-.60" max=".60" step=".01" value=".34"`
- `type="checkbox" id="reference"`
- `type="checkbox" id="vectors"`
- `id="showField" type="checkbox"`

## Odkazy stránky

- https://www-pub.iaea.org/MTCD/publications/PDF/csp_008c/pdf/ex2_3.pdf
- https://arxiv.org/abs/2204.12625
- https://www.ipp.cas.cz/vedecka_struktura_ufp/tokamak/COMPASS/systemy/magneticke-civky.html
- https://www.epfl.ch/research/domains/swiss-plasma-center/tcv-plasma-shapes/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/shaping/model.js — shapingModel, contour, shapingCoilCurrents, solvePair, shapingGeometry, innerAreaFraction

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Proč se vracíme ke stejnému bezpečnostnímu faktoru? „Co kdybychom nejdřív přidali proud v kruhovém průřezu?“ Vyzkoušej to. Silnější poloidální pole stáčí siločáru víc kolem průřezu a bezpečnostní faktor klesá. Stiskni Od začátku a zopakuj pokus s elongací. Při překrytí čar má siločára v obou tvarech stejný počet toroidálních oběhů na jeden poloidální oběh. Teď můžeš porovnat, jaký proud této podmínce odpovídá. Trojku jsme zvolili jako výchozí hodnotu. Pro stabilitu skutečného plazmatu záleží i na tom, jak se bezpečnostní faktor a tlak mění od magnetické osy k okraji.
- Proč o vyšší proud stojíme? V experimentech s tokamaky v H-módu se s vyšším proudem při srovnatelných ostatních parametrech obvykle prodlužuje doba udržení energie. To je jeden z důvodů pro volbu elongovaného průřezu. Po tomto pokusu přepni na Tvar D v toroidálním poli. Tam zůstává elongace pevná a zkoušíš samostatný účinek triangularity.
- Při tažení se táhla v blízkosti referenční hodnoty lehce přichytí. U triangularity je to nula, u elongace také výchozí kruh a předvolené srovnávací hodnoty. V pokusu s proudem se poloha pro překrytí čar mění podle druhého táhla. Dalším tažením přejdeš přes přichycenou polohu. Šipky na klávesnici umožňují jemné nastavení.
- Tyrkysově prosvětlená plocha v prstenci označuje poloidální řez zobrazený vlevo. Sleduj jedinou modrou siločáru i za přední částí prstence. Zobrazený úsek odpovídá jednomu poloidálnímu oběhu. Světlá značka ukazuje směr postupu po siločáře. Myší nebo šipkami otočíš pohled. Dolní graf rozvíjí tytéž úhlové souřadnice do roviny. Vodorovně počítáš toroidální oběhy, svisle poloidální oběhy. Přímka vyjadřuje průměrné stáčení na sledované magnetické ploše. Poměr proudů se vztahuje k výchozímu proudu  $I_0$ . Při  $\kappa=2$  dává eliptický odhad uvedený níže tvarový faktor roven dvěma a půl. Hodnota  $q_0=3$  je zvolená reference. Skutečný limit stability závisí také na profilech proudu a tlaku.
- Začni u elipsy. V poloze  $R_0$  má toroidální magnetická indukce velikost  $B_0$ . Vnitřní strana je blíž hlavní ose a pole je tam silnější. Zapni referenční elipsu a posouvej střední triangularitu z nuly doprava. Šířka i výška zůstávají stejné. Vrcholy se však přesunou k hlavní ose. Změň znaménko a ověř, kam se posunou nyní.
- Platí  $B_{\rm T}/B_0=3{,}3/(3{,}3+x)$ , kde  $x=(R-R_0)/a$  a  $R_0/a=3{,}3$ . Každá část průřezu o ploše  $\mathrm dA$  vytváří při otočení objem  $\mathrm dV=2\pi R\,\mathrm dA$ . Proto  $\langle B_{\rm T}\rangle_V/B_0=R_0\int\mathrm dA/\int R\,\mathrm dA$ . Číslo vyjadřuje geometrický účinek tvarování. Výpočet stability by navíc vyžadoval rovnováhu plazmatu s profily proudu a tlaku. Modrá siločára na prstenci schematicky ukazuje toroidální a poloidální směr.
- Entler, Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.1, s. 138–140.
- Jak tvar vytvoříme v tokamaku? Obsluha mění proud ve vnějších cívkách. Jejich pole se sčítá s polem od proudu plazmatem. Výsledné pole určuje směr tečny k magnetické ploše v každém místě, a tím i její tvar. Tady řešíš obrácenou úlohu: vybereš požadovaný průřez a zjistíš, jak musí být cívky napájené. Dvě sondy ukazují, kde jejich pole přidává a kde ubírá.
- Pokus. „Odkud se vezme elipsa, kterou jsme před chvílí nastavili posuvníkem? Podívejme se, které cívky musí přispět k poli plazmatu a jak poznáme jejich účinek ve dvou pevných bodech.“ Zvol podmínku Stejný proud plazmatem.
- Křivky uvnitř nádoby jsou průsečnice magnetických ploch s rovinou řezu. Skutečná siločára obíhá také kolem hlavní osy tokamaku.
- Vodorovně roste vzdálenost od hlavní osy tokamaku, svisle výška. Malý poloměr  $a$  je polovina šířky průřezu,  $b$  je polovina jeho výšky. Elongace plazmatu je  $\kappa=b/a$ . Je-li  $R_0$  poloměr středu šířky a  $R_{\rm v}$  radiální souřadnice nejvyššího bodu průřezu, platí  $\delta=(R_0-R_{\rm v})/a$ . Svislá kóta ukazuje celkovou výšku průřezu a krátká vodorovná kóta vyosení horního okraje plazmatu. Kroužek s tečkou označuje směr proudu plazmatem z roviny řezu k pozorovateli. Model je souměrný nad a pod střední rovinou, takže horní a dolní triangularita jsou stejné. Pro divertorovaný průřez kniha uvádí střední triangularitu  $\delta=(c+d)/(2a)$ . Délka  $c$  vyjadřuje vodorovné vyosení x-bodu a  $d$  vyosení horního okraje plazmatu. V souměrném modelu bez x-bodu mají oba krajní body stejné vyosení a používáme  $\delta=d/a$ .
- Bezpečnostní faktor  $q$  udává počet toroidálních oběhů siločáry na jeden poloidální oběh. Při stejném malém i velkém poloměru a toroidálním poli používáme pro eliptický průřez odhad  $q/q_0\approx[(1+\kappa^2)/2]\,I_0/I_{\rm p}$ . Značky  $I_{\rm p}, I_0$  označují proud plazmatem a proud kruhové reference,  $q_0=3$  je její zvolený bezpečnostní faktor. Tabulka izoluje účinek elongace. Stabilitu konkrétního výboje ovlivňují také proudový a tlakový profil a řízení polohy plazmatu.
- Vlastní výukový model pro velký poměr hlavního a malého poloměru používá normalizované souřadnice  $x=(R-R_0)/a,\ z=Z/a$ . Vodorovnou vzdálenost od hlavní osy označuje  $R$  a výšku  $Z$ . Vnořené křivky spojují body stejného normalizovaného poloidálního toku.
- První člen odpovídá rovnoměrné proudové hustotě. Koeficienty  $Q,H$  nastavují kvadrupól a hexapól s vyrovnávacím členem tak, aby v rovině  $Z=0$  procházel okraj body  $R=R_0\pm a$  a v bodě největší výšky měl vodorovnou tečnu. Pole v řezu je v normalizaci  $\mathbf B_{\rm pol}=(-\partial_z\Psi,\partial_x\Psi)$ . Sondy zobrazují příspěvek prvního členu, příspěvek zbývajících členů a jejich součet. Tečka označuje nulový vektor. Srovnávací elipsa má stejnou elongaci jako zvolený průřez. Objem vzniká otočením plochy kolem hlavní osy při  $R_0/a=3{,}3$ . Poměr objemů tedy ovlivňuje i vzdálenost těžiště od osy.
- ÚFP AV ČR rozlišuje v soustavě poloidálních cívek COMPASS vinutí pro magnetizaci, rovnováhu, tvarování a rychlou zpětnovazební stabilizaci polohy. Silný obrys znázorňuje nádobu, měděné kroužky označují řezy modelovými vodiči. Pohybující se bod sleduje poloidální průmět siločáry. Jeho rychlost slouží pouze k vyznačení směru. Vlastní výukový model nahrazuje každou z osmi cívek jedním přímým vodičem v její zakreslené poloze. Číslo vedle každého vodiče udává velikost ekvivalentního proudu v násobcích výchozího proudu plazmatem  $I_0$ . Vodiče zrcadlově souměrné podle roviny  $Z=0$  mají stejný proud. Čtyři proudy volíme tak, aby první tři řády rozvoje toku vodičů kolem středu průřezu reprodukovaly vnější členy použitého modelu a čtvrtý řád byl nulový. Vyšší řády zanedbáváme. Převod na ampéry ve skutečném vinutí vyžaduje jeho geometrii, počet závitů a výpočet rovnováhy.
- ITER Shaping and Elongation Experiments on JET · elongace, dosažitelný proud a doba udržení energie
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.1, s. 138–139, obr. 7.3 a vztahy (7.1)–(7.3) pro geometrii průřezu. Kap. 7.17.3, s. 169, vztah (7.62) pro bezpečnostní faktor. Kap. 7.13.1–7.13.2, s. 160–161, obr. 7.20, vysvětluje transportní bariéru a okrajové nestability. Multipólový pokus a eliptický odhad v tabulce jsou vlastní didaktické rozšíření.
- Nelson, Paz-Soldan a Saarelma · magnetický střih a stabilita okraje
- ÚFP AV ČR · Soustava magnetických cívek COMPASSSwiss Plasma Center · Tvary plazmatu v tokamaku TCV

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
