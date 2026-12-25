# Magnetické přepojení a vznik ostrova

Od poruchy proudu přes přepojení magnetických ploch až k prostorovému ostrovu.

ID `fu11-rekonexe` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Nahoře sleduj rovnoběžné siločáry. Značka pod nimi ukazuje proud plazmatu do řezu. Vnes poruchu a porovnej původní a výsledný směr pole v P.
- V kroku Přepojení najdi ve výseči vlevo bod A. V horním zvětšení sleduj, kam z A vede průsečnice magnetické plochy před průchodem bodem X a po něm.

## Princip a omezení podle výkladu

- Před přepojením leží dvě větve stejné hladiny toku na opačných stranách rezonanční plochy. Při průchodu sedlovým bodem se změní jejich návaznost.
- Elektrické pole může místně urychlit elektrony podél prstence. Za sekundu pak průřezem projde více náboje a proud zesílí. Pokud změněné magnetické pole pohne plazmatem tak, že se rozdíl v proudu zvětší, porucha může dál růst.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.18, s. 171–172, rámeček 7.10 a kap. 7.19, s. 172–173. Vlastní názorný model helikálního toku.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/islands/vznik.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/islands/vznik.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/islands/layout.js
- versions/vyvoj/m_files/fusion/islands/vznik.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs
- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu04-udrzeni
- fu09-princip

## Sazba ve zdrojové stránce

- $H=H_*$
- $u=(r/r_s)^2$
- $\Delta J_\perp=-J_1 u\exp(1-u)\cos\xi$
- $r$
- $r_s$
- $J_1$
- $\delta$
- $H=\tfrac12(x-b\cos\xi)^2-\varepsilon\cos\xi$
- $x$
- $\xi=2\theta-\varphi$
- $\theta$
- $\varphi$
- $b$
- $\varepsilon$
- $\xi=\pi$
- $x_\pm=-b\pm\sqrt{2(H_*-\varepsilon)}$
- $\varepsilon=H_*$
- $H_1=-\varepsilon\cos\xi$
- $\Delta J_\perp\propto-\varepsilon\cos\xi$
- $2/1$
- $q=2$

## Statická nastavení vstupů

- `type="range" id="timeline" min="0" max="1000" value="0" step="0.1"`

## Odkazy stránky

- https://www.iter.org/sites/default/files/education/Talk_RGanesh.pdf

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Vyber krok nebo spusť přehrávání. Posuvníkem projdi přepojení pomalu. Porovnej fialové větve v obou řezech. Na konci můžeš prostorovým pohledem otáčet tažením myší.
- Proud plazmatem vytváří poloidální složku pole; ta se skládá se silným toroidálním polem cívek. Magnetické plochy jsou vnořené a hladké.
- Proud říká, kolik náboje projde průřezem za sekundu. V plazmatu ho nesou hlavně elektrony. Stačí, aby elektrické pole v jedné oblasti na chvíli zesílilo jejich pohyb podél prstence. Za stejnou dobu tam projde víc náboje. Jinde se jejich pohyb může zpomalit. Celkový proud tak může zůstat stejný, i když se jeho rozložení změní.
- Takový rozdíl může zase zaniknout. Proč někdy roste? Změna proudu pozmění magnetické pole a to může pohnout okolním plazmatem. Pokud tento pohyb původní nerovnoměrnost ještě zvětší, změna se sama zesiluje. Energii přitom čerpá z magnetického pole. Tlačítkem „Vnést poruchu proudu“ si vyzkoušíš jeden takový vývoj. Počáteční rozložení barev a jeho další růst jsou v tomto pokusu zadané.
- Modré čáry vlevo ukazují poloidální pole. V horním panelu je okolí levého okraje vrstvy rozvinuté naplocho. Bez poruchy jsou zde siločáry rovnoběžné. Křížek v kroužku pod nimi značí toroidální proud směrem od pozorovatele. Fialová čára je průsečnice plochy vybraného helikálního toku s rovinou řezu. Prostorová siločára se po magnetické ploše stáčí podél prstence. V X se kříží větve této průsečnice. Celkové magnetické pole má i zde toroidální složku a určuje jediný místní směr. Rovnoměrný toroidální proud plazmatu míří do řezu. Proudovou poruchu předepisujeme po celém průřezu. Pro  $u=(r/r_s)^2$  má odchylka směrem k pozorovateli průběh  $\Delta J_\perp=-J_1 u\exp(1-u)\cos\xi$ . Zde  $r$  je vzdálenost od osy,  $r_s$  poloměr rezonanční plochy a  $J_1$  amplituda poruchy. V řezu se střídají dvě zeslabení a dvě zesílení proudu. V každém prstenci je celková proudová odchylka nulová. Stejné rozložení určuje modré siločáry i vektor pole v P. V bodě P míří přídavné pole doprava. Původní pole zde míří nahoru. Úhel  $\delta$  měří odklon výsledného pole od původního směru. V pokusu se postupně odkrývají jednotlivé příspěvky. Obě fialové větve začínají přesně na dvou zobrazených rovnovážných kružnicích. Další vývoj popisuje názorný model helikálního toku  $H=\tfrac12(x-b\cos\xi)^2-\varepsilon\cos\xi$ . Souřadnice  $x$  udává normalizovanou radiální vzdálenost od rezonanční plochy. Fázi  $\xi=2\theta-\varphi$  určují poloidální úhel  $\theta$  a toroidální úhel  $\varphi$ .
- Parametr  $b$  deformuje plochy, parametr  $\varepsilon$  řídí rozevírání ostrova. V označeném místě  $\xi=\pi$  mají obě větve polohy  $x_\pm=-b\pm\sqrt{2(H_*-\varepsilon)}$ . Deformace  $b$  posune obě o stejnou vzdálenost. Když roste rekonexní složka  $\varepsilon$ , odmocnina se zmenšuje. Vnější větev se proto posouvá k vnitřní a vnitřní k vnější. Na opačné straně periody se mezera současně otevírá. Při  $\varepsilon=H_*$  prochází vybraná hladina toku sedlovým bodem. Sleduješ tutéž hodnotu toku v postupných stavech. Ve spodním řezu sleduj také střídání znaménka proudové poruchy podél vrstvy. V místním rovinném modelu volíme kolmý proud úměrný zápornému laplaciánu toku. Pro rekonexní část  $H_1=-\varepsilon\cos\xi$  proto vychází příspěvek  $\Delta J_\perp\propto-\varepsilon\cos\xi$ . Znaménka v rozvinuté vrstvě označují stále stejné fáze proudové poruchy. Spojka měří vzdálenost větví jedné hladiny toku. Růst rekonexní složky je předepsaný, stejně jako závěrečná rotace. Silné toroidální vodicí pole zůstává při přepojení přítomné.
- V pokusu Bezpečnostní faktor a ohyb siločar nastav mód  $2/1$  a bezpečnostní faktor  $q=2$ . V kroku Mimo rezonanci sleduj, jak fialová siločára kříží hřebeny. Přepni na Rezonance a porovnej stejnou mapu a stejný graf. Za dva toroidální oběhy vykoná jeden poloidální oběh a její konce se na toru spojí. Prstenec vlevo vyznačuje okolí této plochy. Od kroku Proudová porucha dolní panel rozvinuje vrstvu napříč její tloušťkou. Dvě fialové větve představují průsečnice jedné zvolené hladiny helikálního toku. Stiskni „Vnést poruchu proudu“ a sleduj jejich spojení v kroku Přepojení. Změnu spojení zde umožňuje konečný odpor v proudové vrstvě.
- V dobře vodivém plazmatu se magnetický tok pohybuje s plazmatem. Je-li proudová vrstva nestabilní, může porucha růst na úkor magnetické energie. V tenké oblasti kolem sedlového bodu umožní konečný elektrický odpor změnu toku procházejícího s plazmatem. Tím se změní i spojení oblastí na obou stranách vrstvy. Silná toroidální složka pole přitom zůstává přítomná.
- V kroku Přepojení se horní panel přepne na rozvinutí čárkované výseče z levého řezu. Stejnou oblast vyznačuje rámeček ve spodním grafu. A a D jsou na levé hraně výřezu, B a C na pravé. Sleduj tmavou větev od plného bodu A. Před průchodem spojuje horní větev A s B a dolní D s C. Po průchodu se vlevo spojí A s D a vpravo B s C. Okamžik dotyku je při přehrávání krátce pozdržený. Animace předepisuje průběh rekonexního toku.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.18, s. 171–172, rámeček 7.10 a kap. 7.19, s. 172–173. Toková funkce a průběh animace jsou názorným rozšířením pro tento pokus. ITER School, R. Ganesh, odporová nestabilita proudové vrstvy.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
