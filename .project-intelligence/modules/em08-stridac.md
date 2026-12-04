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
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/stridac/index.html

## Stránka aparatury

- versions/vyvoj/m_files/stridac/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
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
- $RLu_i$
- $\Omega$
- $L$
- $\mathrm{mH}$
- $\hat U_i$
- $\mathrm V$
- $\varphi_i$
- ${}^\circ$
- $u_i$
- $+U_d/3,+U_d/3,-2U_d/3$
- $t=0{,}40\,\mathrm{ms}$
- $i_1\approx-0{,}36\,\mathrm A$
- $s_{1+}=1$
- $V_1$
- $V_{\mathrm R1}$
- $3\,\mathrm{ms}$
- $\langle u_{1O}\rangle=(D-1/2)U_d$
- $D$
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
- $L\,\frac{\mathrm di_k}{\mathrm dt}=u_{kN}-Ri_k-u_{ik},\qquad u_{ik}=\hat U_i\sin\!\left(2\pi f t-(k-1)\frac{2\pi}{3}-\varphi_i\right)$
- $R,L$
- $50\,\mathrm{Hz}$
- $20^\circ$
- $1{,}11\,\mathrm{ms}$
- $1\,\mathrm{Hz}$

## Statická nastavení vstupů

- `id="fsSlider" type="range" min="200" max="3000" value="1200" step="1"`
- `id="switching" type="number" min="200" max="3000" step="1" value="1200"`
- `id="depth" type="range" min="5" max="95" step="5" value="80"`
- `type="radio" value="r"`
- `type="radio" value="rl"`
- `type="radio" value="motor"`
- `id="resistance" type="number" min="5" max="30" step="1" value="10"`
- `id="inductance" type="number" min="5" max="80" step="1" value="10"`
- `id="emf" type="number" min="0" max="15" step="0.5" value="8"`
- `id="lag" type="number" min="-180" max="180" step="1" value="20"`
- `id="slowdown" type="range" min="50" max="3000" step="25" value="550"`
- `id="cursor" type="range" min="0" max="10000" value="200"`

## Odkazy stránky

- https://arl.ujep.cz/arl-ujep-repo/cs/detail-ujep_us_cat-0275266-Elektricke-pohony-a-vykonova-elektronika/?disprec=4&amp;iset=1

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Asynchronní motor napájený z napěťového střídače https://www.youtube.com/watch?v=V4_7Mdthq10

## Podrobný výklad ze společného dialogu stránky

- Ke každé vypínatelné součástce je antiparalelně připojena dioda. Spínáním spínačů je vytvářen průběh výstupního napětí. Průběh proudu je dán charakterem zátěže. Při zatížení do odporu a indukčnosti mohou po vypnutí spínačů převzít vedení proudu nulové diody. V náhradním zapojení motoru představuje zdroj  $u_i$  vnitřní indukované napětí. Podle směru přenosu energie pracuje střídač v motorickém nebo generátorickém chodu.
- Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.3.1, s. 65–68.
- Zvolte obdélníkové řízení a připojte sondy vůči středu O. Spusťte přehrávání a posuňte Zpomalení doprava. Šest stavů můstku pak můžete sledovat pomaleji. Časovým kurzorem vyberte přesný okamžik. Modře je vyznačen povel na hradle IGBT. Zelená cesta se šipkou ukazuje okamžitý proud. Oranžová větev ukazuje zpětnou diodu ve vedení. V každé větvi je povel pro dolní spínač opačný k povelu pro horní. Proud je kladný od vývodu do zátěže. Je-li vývod připojen k horní sběrnici, kladný proud vede horní tranzistor a záporný horní dioda. Na dolní sběrnici vede při kladném proudu dolní dioda a při záporném dolní tranzistor. Při nulovém proudu zůstane větev šedá.
- Ponechte kurzor na místě a přepojte sondy vůči uzlu N. Uzel souměrné hvězdy není spojen se středem meziobvodu O. Při vypnutých úbytcích, když jsou dva vývody na kladné sběrnici a jeden na záporné, napětí na jejich zátěžích jsou  $+U_d/3,+U_d/3,-2U_d/3$ . Při stejném spínacím stavu všech tří větví je v ideálním režimu napětí všech zátěží nulové. Se zapnutými úbytky se projeví fázové proudy procházející propustnými odpory.
- Při zastaveném kurzoru přepínejte mezi pohledy Stav tranzistorů a Proudová cesta. V prvním pohledu modrá zvýrazní tranzistory s povelem zapnout. Ve druhém sledujte, která součástka skutečně vede proud. Ve výchozím pokusu s RL zastavte kurzor na  $t=0{,}40\,\mathrm{ms}$ . První fází teče  $i_1\approx-0{,}36\,\mathrm A$ . Povel  $s_{1+}=1$  je přiveden na hradlo horního tranzistoru  $V_1$ , ale proud se vrací jeho diodou  $V_{\mathrm R1}$  do kladné sběrnice. Posuňte kurzor na  $3\,\mathrm{ms}$ . Povel je stejný, proud už je kladný a vede tranzistor. V grafu vyhledejte změnu povelu a posuňte kurzor těsně za spínací hranu. Proud v indukčnosti pokračuje původním směrem, takže jej může převzít zpětná dioda. Sledujte ji až do průchodu proudu nulou. Pak zaškrtněte R a porovnejte stejný okamžik. Při nulovém napětí na všech třech fázích může induktivní proud obíhat mezi větvemi po jedné sběrnici.
- Zaškrtněte proudy všech tří fází. Mají společnou svislou stupnici a stejný časový kurzor. Pro porovnání napětí na témže vývodu zaškrtněte Napětí sond i Druhou referenci napětí. Dolní a horní spínací povel můžete zobrazit společně. V tomto ideálním modelu se povely překlápějí současně. Mrtvý čas, při němž jsou oba tranzistory krátce vypnuté, model neuvažuje.
- V režimu Střída jedné větve zvolte Dva pulzy a měřte vůči O. Pohybujte střídou. Tam, kde je modrá reference nad šedou trojúhelníkovou nosnou, dostává horní spínač první větve povel. Delší kladný pulz zvýší střední napětí větve podle  $\langle u_{1O}\rangle=(D-1/2)U_d$ .  $D$  je podíl doby sepnutí horního spínače na periodě nosné. V tomto samostatném pokusu jsou ostatní dvě větve připojené k záporné sběrnici.
- Přepněte na sinusovou PWM a zobrazte celou periodu. Tři sinusové reference mají stejnou amplitudu a jsou vzájemně posunuté o  $120^\circ$ . Změnou hloubky modulace měníte amplitudu reference vůči amplitudě nosné. Sledujte šířku pulzů a amplitudu proudu. Zvyšte pouze spínací frekvenci. Během téže periody přibudou pulzy a u induktivní zátěže se zmenší zvlnění proudu. Změňte pouze výstupní frekvenci a odečtěte novou periodu z časové osy. Pro srovnání se vraťte k obdélníkovému řízení.
- $U_d=30\,\mathrm V$  je napětí mezi sběrnicemi. Pro fázi  $k$  značí  $s_k=1$  sepnutí horního spínače a  $s_k=0$  sepnutí dolního. O je střed stejnosměrného meziobvodu, N je plovoucí uzel tří shodných fázových zátěží. Následující spínací vztahy platí při vypnutých úbytcích. Posunutí N se při odečtení dvou napětí vyruší.
- Sdružené napětí mezi prvními dvěma vývody získáte odečtením jejich fázových napětí. Při shodném stavu obou větví je nulové. Při opačném stavu má velikost napětí meziobvodu.
- Při sinusové PWM v lineární oblasti je amplituda žádané základní harmonické fázového napětí  $\hat U_{1,\mathrm f}=m U_d/2$ . Hloubka  $m$  je údaj v procentech dělený 100. Při 80 % a 30 V tedy vychází 12 V. Okamžitá hodnota sondy může být na jiné hladině podle sepnutí větví. KEV/PVE2, Napěťový střídač, str. 18, 23 a 25–28.
- Zvolte sinusovou PWM a sondy vůči N. U odporové zátěže sleduje proud každý napěťový skok podle  $i_k=u_{kN}/R$ . Přepněte na odpor a indukčnost. Napěťové pulzy se zachovají, proud je však spojitý. Zvětšete indukčnost a porovnejte zvlnění ve stejném časovém detailu.
- Vyberte vinutí s vnitřním indukovaným napětím. Nastavte amplitudu nejprve na nulu a potom ji zvyšujte. Čárkovaná křivka v první napěťové stopě ukazuje indukované napětí první fáze. Napětí pro změnu proudu získáte odečtením indukovaného napětí a úbytku na odporu od napětí zátěže.
- Proud je kladný od vývodu k uzlu N. Napětí zdroje má kladnou svorku směrem k vinutí. Parametry  $R,L$  platí pro jednu fázi,  $\hat U_i$  je špičková hodnota indukovaného napětí a kladné  $\varphi_i$  znamená, že indukované napětí dosáhne maxima později než sinusová reference téže fáze. Při výstupní frekvenci  $50\,\mathrm{Hz}$  odpovídá fázovému posuvu  $20^\circ$  časový posun přibližně  $1{,}11\,\mathrm{ms}$ . U samostatného pokusu s jednou větví se sinusový zdroj řídí frekvencí časové základny. Rychlost a buzení stroje zastupuje předepsané indukované napětí. Model předpokládá ideální spínače bez ochranných prodlev.
- Zastavte kurzor na hraně napěťového pulzu a zvolte Dva pulzy. Zobrazí se dvě periody nosné. Tlačítky plus a minus nastavíte vlastní časové měřítko. Automěřítko zvětší i malý proud. Pro přímé srovnání různých zátěží při stejném odporu zvolte pevnou proudovou stupnici. Přesnou spínací frekvenci lze zadat po  $1\,\mathrm{Hz}$ . Přehrávání opakuje vybraný záznam jedné výstupní periody. Při neceločíselném poměru frekvencí by v další periodě ležely spínací hrany jinde. Výpočet počátečního proudu zohledňuje předchozí průběh nosné.
- Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2.2 a 6.3–6.3.1, str. 65–68, obr. 6-3 až 6-7 (můstek, zpětné diody a zátěž motoru). Řízení výstupního napětí a PWM popisuje kap. 6.4, str. 69–72. Číslování součástek v pokusu odpovídá laboratornímu videu. Katalogový záznam
- Tomáš Komrska, Luboš Streit a Bedřich Bednář. 3-fázový napěťový střídač. Západočeská univerzita v Plzni, Fakulta elektrotechnická, Katedra výkonové elektroniky a strojů. Hodnoty součástek zde slouží pro výpočtový pokus.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
