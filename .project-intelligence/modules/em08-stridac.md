# Třífázový napěťový střídač

Spínání můstku, měření fázových napětí a proudu při obdélníkovém řízení a sinusové PWM.

ID `em08-stridac` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zpomalte přehrávání obdélníkového řízení a při zastaveném kurzoru přepojte sondy ze středu meziobvodu na uzel zátěže.
- Zvolte sinusovou PWM. Při stejné výstupní frekvenci zvyšte spínací frekvenci a porovnejte zvlnění proudu.

## Princip a omezení podle výkladu

- U napěťového střídače je průběh výstupního napětí vytvářen spínáním spínačů. Průběh proudu je dán charakterem zátěže.
- Při zatížení do odporu a indukčnosti mohou po vypnutí spínačů převzít vedení proudu nulové diody.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.4, s. 65–72.

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/druhy.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/relativity/index.html
- versions/vyvoj/m_files/stridac/index.html
- versions/vyvoj/m_files/stridac/style.css

## Stránka aparatury

- versions/vyvoj/m_files/stridac/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/menice/diagram.js
- versions/vyvoj/m_files/stridac/app.js
- versions/vyvoj/m_files/stridac/model.js
- versions/vyvoj/m_files/stridac/style.css

## Testy odkazující na ID

- tools/test-inverter.cjs
- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

V evidenci nedoloženo.

## Sazba ve zdrojové stránce

- $\mathrm{Hz}$
- $R$
- $RL$
- $L$
- $+U_d/3,+U_d/3,-2U_d/3$
- $\langle u_{1O}\rangle=(z-1/2)U_d$
- $z=T_1/T_s$
- $120^\circ$
- $U_d=30\,\mathrm V$
- $k$
- $s_k=1$
- $s_k=0$
- $u_{kO}=(s_k-1/2)U_d,\qquad u_{NO}=(u_{1O}+u_{2O}+u_{3O})/3,\qquad u_{kN}=u_{kO}-u_{NO}$
- $u_{12}=u_{1N}-u_{2N}=(s_1-s_2)U_d$
- $\hat U_{1,\mathrm f}=m U_d/2$
- $m$
- $i_k=u_{kN}/R$
- $L\,\frac{\mathrm di_k}{\mathrm dt}=u_{kN}-Ri_k$
- $R,L$
- $1\,\mathrm{Hz}$
- $L/R$

## Statická nastavení vstupů

- `id="frequency" type="range" min="0" max="100" step="0.1" value="50"`
- `id="fsSlider" type="range" min="200" max="3000" value="1200" step="1"`
- `id="switching" type="number" min="200" max="3000" step="1" value="1200"`
- `id="depth" type="range" min="5" max="95" step="5" value="80"`
- `type="radio" value="r"`
- `type="radio" value="rl"`
- `id="resistance" type="range" min="1" max="30" step="1" value="5"`
- `id="inductance" type="range" min="5" max="80" step="1" value="80"`
- `id="slowdown" type="range" min="50" max="3000" step="25" value="550"`
- `id="cursor" type="range" min="0" max="20000" value="200"`
- `id="timebase" type="range" min="0" max="1000" value="0"`

## Odkazy stránky

- https://arl.ujep.cz/arl-ujep-repo/cs/detail-ujep_us_cat-0275266-Elektricke-pohony-a-vykonova-elektronika/?disprec=4&amp;iset=1

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Asynchronní motor napájený z napěťového střídače https://www.youtube.com/watch?v=V4_7Mdthq10

## Podrobný výklad ze společného dialogu stránky

- Ke každé vypínatelné součástce je antiparalelně připojena dioda. Spínáním spínačů je vytvářen průběh výstupního napětí. Průběh proudu je dán charakterem zátěže. Při zatížení do odporu a indukčnosti mohou po vypnutí spínačů převzít vedení proudu nulové diody.
- Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.3.1, s. 65–68.
- Zvolte obdélníkové řízení a připojte sondy vůči středu O. Spusťte přehrávání a posuňte Zpomalení doprava. Šest stavů můstku pak můžete sledovat pomaleji. Kliknutím vyberte okamžik odečtu. Tažením časové čáry odečet posunete, tažením pozadí posunete přiblížený časový výřez. Stejný čas ukazuje i spodní táhlo. Modře je vyznačen povel na hradle IGBT. Zelená cesta se šipkou ukazuje okamžitý proud. Oranžová větev ukazuje zpětnou diodu ve vedení. V každé větvi je povel pro dolní spínač opačný k povelu pro horní. Proud je kladný od vývodu do zátěže. Je-li vývod připojen k horní sběrnici, kladný proud vede horní tranzistor a záporný horní dioda. Na dolní sběrnici vede při kladném proudu dolní dioda a při záporném dolní tranzistor. Při nulovém proudu zůstane větev šedá.
- Ponechte kurzor na místě a přepojte sondy vůči uzlu N. Uzel souměrné hvězdy není spojen se středem meziobvodu O. Když jsou dva vývody na kladné sběrnici a jeden na záporné, napětí na jejich zátěžích jsou  $+U_d/3,+U_d/3,-2U_d/3$ . Při stejném spínacím stavu všech tří větví je v ideálním režimu napětí všech zátěží nulové.
- Ve spínacím diagramu najděte začátek oranžové čáry a posuňte kurzor těsně za jeho hranu. Porovnejte vodivou diodu s povelem na hradle. Proud v indukčnosti pokračuje původním směrem, takže jej může převzít zpětná dioda. Sledujte ji až do průchodu proudu nulou. Pak zaškrtněte R a porovnejte stejný okamžik. Při nulovém napětí na všech třech fázích může induktivní proud obíhat mezi větvemi po jedné sběrnici.
- Napětí sond jsou ve společném grafu, pod nimi jsou proudy ve stejných barvách. V nabídce Grafy ponechte u obou veličin fázi 1 a porovnejte jejich průběhy. Přidejte fáze 2 a 3 a sledujte jejich časový posun. Pro porovnání napětí na témže vývodu zaškrtněte Napětí sond i Druhou referenci napětí. V tomto ideálním modelu se horní a dolní spínací povel překlápějí současně. Mrtvý čas, při němž jsou oba tranzistory krátce vypnuté, model neuvažuje.
- V režimu Poměrné sepnutí jedné větve měřte vůči O. Měňte poměrné sepnutí. Tam, kde je modrá reference nad šedou trojúhelníkovou nosnou, dostává horní spínač první větve povel. Delší kladný pulz zvýší střední napětí větve podle  $\langle u_{1O}\rangle=(z-1/2)U_d$ . Poměrné sepnutí  $z=T_1/T_s$  je podíl doby sepnutí horního spínače na periodě nosné. V tomto samostatném pokusu jsou ostatní dvě větve připojené k záporné sběrnici.
- Přepněte na sinusovou PWM. Od 25 Hz ukazuje plný časový rozsah dvě výstupní periody. Pod 25 Hz má záznam délku 80 ms. Při 0 Hz se poloha reference nemění a nosná PWM běží dál. Tři sinusové reference mají stejnou amplitudu a jsou vzájemně posunuté o  $120^\circ$ . Změnou hloubky modulace měníte amplitudu reference vůči amplitudě nosné. Sledujte šířku pulzů a amplitudu proudu. Zvyšte pouze spínací frekvenci. Během téže periody přibudou pulzy a u induktivní zátěže se zmenší zvlnění proudu. Změňte pouze výstupní frekvenci a odečtěte novou periodu z časové osy. Pro srovnání se vraťte k obdélníkovému řízení.
- $U_d=30\,\mathrm V$  je napětí mezi sběrnicemi. Pro fázi  $k$  značí  $s_k=1$  sepnutí horního spínače a  $s_k=0$  sepnutí dolního. O je střed stejnosměrného meziobvodu, N je plovoucí uzel tří shodných fázových zátěží. Následující vztahy platí pro ideální spínače. Posunutí N se při odečtení dvou napětí vyruší.
- Sdružené napětí mezi prvními dvěma vývody získáte odečtením jejich fázových napětí. Při shodném stavu obou větví je nulové. Při opačném stavu má velikost napětí meziobvodu.
- Při sinusové PWM v lineární oblasti je amplituda žádané základní harmonické fázového napětí  $\hat U_{1,\mathrm f}=m U_d/2$ . Hloubka  $m$  je údaj v procentech dělený 100. Při 80 % a 30 V tedy vychází 12 V. Okamžitá hodnota sondy může být na jiné hladině podle sepnutí větví. KEV/PVE2, Napěťový střídač, str. 18, 23 a 25–28.
- V nabídce Grafy zapínejte spínací diagram, modulaci, napětí a proudy po skupinách. V spínacím diagramu mají dvojice tranzistoru a zpětné diody vlastní řádky podle čísel ve schématu. Silná vodorovná čára vyznačuje interval vedení. Barva rozlišuje tranzistor a diodu. V části Jednotlivé kanály lze vybrat proud konkrétním tranzistorem nebo diodou.
- Zvolte sinusovou PWM a sondy vůči N. U odporové zátěže sleduje proud každý napěťový skok podle  $i_k=u_{kN}/R$ . Přepněte na odpor a indukčnost. Napěťové pulzy se zachovají, proud je však spojitý. Zvětšete indukčnost a porovnejte zvlnění ve stejném časovém detailu.
- Šipka u tranzistoru určuje kladnou polaritu napětí od kolektoru k emitoru. V nabídce Grafy zapněte napětí horního a dolního tranzistoru téže fáze. Posuňte kurzor přes spínací hranu a sledujte, který tranzistor přebírá napětí meziobvodu.
- Pevná šipka vedle vodiče označuje kladný směr proudu od vývodu k uzlu N. Zelená šipka na vodiči ukazuje okamžitý směr proudu. Parametry  $R,L$  platí pro jednu fázi. Model předpokládá ideální spínače bez ochranných prodlev.
- Zastavte kurzor na hraně napěťového pulzu a přibližte ji táhlem Časová základna. Odečet udává čas na hlavní dílek. Levá krajní poloha zobrazí celý záznam. Automěřítko zvětší i malý proud. Zvolte Zamrazit měřítko a změňte odpor. Výšku proudu pak porovnáte na stejné stupnici. Volba Přizpůsobené obnoví automatický rozsah. První index napětí označuje kladnou referenční svorku a druhý zápornou. Přesnou spínací frekvenci lze zadat po  $1\,\mathrm{Hz}$ . Kolečkem nad grafem přiblížíte nebo oddálíte průběh kolem času pod ukazatelem. Stejné měřítko nastavíte táhlem Časová základna. Přehrávání opakuje zobrazený časový záznam. Při neceločíselném poměru frekvencí leží spínací hrany ve druhé periodě jinde než v první. Při zapnutí je proud induktivní zátěže nulový. Sledujte, jak se během první periody mění. Rychlost změny určuje časová konstanta zátěže  $L/R$ .
- Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2.2 a 6.3–6.3.1, str. 65–68, obr. 6-3 až 6-7 (můstek, zpětné diody a zátěž motoru). Řízení výstupního napětí a PWM popisuje kap. 6.4, str. 69–72. Číslování součástek v pokusu odpovídá laboratornímu videu. Katalogový záznam
- Tomáš Komrska, Luboš Streit a Bedřich Bednář. 3-fázový napěťový střídač. Západočeská univerzita v Plzni, Fakulta elektrotechnická, Katedra výkonové elektroniky a strojů. Hodnoty součástek zde slouží pro výpočtový pokus.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
