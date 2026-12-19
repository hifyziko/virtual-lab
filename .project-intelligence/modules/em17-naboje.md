# Silové účinky na náboj

Pohybujte třemi náboji a porovnejte okamžitou Coulombovu sílu se zpožděnou odezvou a vyzařováním.

ID `em17-naboje` · skupina `electrostatics`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Připrav měření, předpověz pořadí odezvy a krátce posuň levý náboj. Porovnej vzdálenosti se zpožděním při průchodu čela.
- Přepni na okamžitý Coulombův režim a zopakuj pohyb.

## Princip a omezení podle výkladu

- Při konečné rychlosti šíření reaguje vzdálenější náboj později. V okamžitém režimu je odezva současná; odečet má přesnost omezenou krokem výpočtu a prahem detekce.
- Při stejné rychlosti šíření je zpoždění přímo úměrné vzdálenosti od místa rozběhu.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 21.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/charge-forces/index.html

## Stránka aparatury

- versions/vyvoj/m_files/charge-forces/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/charge-forces/app.js
- versions/vyvoj/m_files/charge-forces/model.js
- versions/vyvoj/m_files/charge-forces/style.css
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-charge-forces.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em06-vlna
- em03-silove-ucinky

## Sazba ve zdrojové stránce

- $+q_1$
- $-q_2$
- $+q_3$
- $\mathbf S$
- $\Phi_E=\oint_S \mathbf{E}\cdot\mathbf{n}\,\mathrm{d}S=Q_{\text{uvnitř}}/\varepsilon_0$
- $S$
- $\mathbf n$
- $1\,\mathrm{nC}$
- $-1\,\mathrm{nC}$
- $\Delta t=d/c$
- $d$
- $c$
- $c=1$
- $\mathbf S=(\mathbf E\times\mathbf B)/\mu_0$
- $S_\mathrm{ref}$
- $q/R$
- $q/[R(1-\mathbf n\cdot\mathbf v/c)]$
- $R$
- $\mathbf v$
- $t_\mathrm{r}+R(t_\mathrm{r})/c=t$
- $1/R^2$
- $1/R$
- $\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)$

## Statická nastavení vstupů

- `id="radius" type="range" min=".15" max="2" step=".01" value="1"`
- `id="sphere" type="checkbox"`
- `id="linesE" type="checkbox"`
- `id="animateE" type="checkbox"`
- `type="range" id="density" min="6" max="30" step="2" value="14"`
- `type="range" id="speedE" min=".25" max="2" step=".25" value="1"`
- `id="crossE" type="checkbox"`
- `id="normals" type="checkbox"`
- `id="fieldE" type="checkbox"`
- `type="radio" id="finite"`
- `type="radio" id="instant"`
- `type="checkbox" id="vectors"`
- `type="checkbox" id="poynting"`

## Odkazy stránky

- https://www.feynmanlectures.caltech.edu/II_21.html

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/charge-forces/model.js — makeCharge, advance, retarded, field, force, prepareMeasurement, sampleMeasurement, poynting

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Na kartě Gaussův zákon přetáhni všechny náboje mimo kružnici. Přibliž jeden k okraji. Pole na povrchu zesílí, ale celkový tok zůstane nulový. Přesuň dovnitř kladný náboj a potom záporný. Tok se vrátí na nulu, i když pole nezmizí.
- Táhni křížkem ve středu koule nebo změň poloměr. Dokud žádný náboj nepřejde přes povrch, tok se nezmění. Na bodovém náboji je pole singulární. Leží-li na povrchu, tok neuvádíme.
- Kružnice je řez kulovou plochou  $S$  ve vakuu. Do toku přispívá složka intenzity ve směru vnější jednotkové normály  $\mathbf n$  na každém plošném prvku. Tok počítáme ze součtu nábojů uvnitř a permitivity vakua. Počet průsečíků v řezu tok neurčuje.
- Každá poloha představuje nový elektrostatický stav. Šipky ukazují směr pole, jejich pohyb je pouze názorný. Výchozí mapa znázorňuje elektrický potenciál vzhledem k nekonečnu. Modrá označuje záporný potenciál, červená kladný a bílá nulový. Siločáry míří k nižšímu potenciálu. Přepni na velikost intenzity a všimni si, že u obou znamének náboje je pole silné. Mimo rozsah stupnice zůstává krajní barva. Kladné náboje mají každý  $1\,\mathrm{nC}$ , záporný má  $-1\,\mathrm{nC}$ .
- Změnu síly rozpoznáváme podle velikosti rozdílu celého vektoru síly oproti počátečnímu stavu, nikoli pouze podle změny její velikosti. Práh je jedna stotisícina počátečního příspěvku síly od levého náboje; slabý pohyb jej nemusí překročit. Čas odečítáme po krocích simulace, takže výsledek může být mírně větší než teoretická doba průchodu čela.
- Zvol Potenciál a posuň záporný náboj. Modrá označuje záporný potenciál, červená kladný a bílá nulový. Porovnej mapu se šipkami intenzity. I v místě nulového potenciálu může být pole silné. Přepni na velikost intenzity a porovnej logaritmickou a lineární stupnici. Fialová mapa vyzařované složky se objeví při zrychlení zdroje.
- Na kartě Silové účinky jsou i stupnice normalizované. V okamžitém režimu je potenciál součtem příspěvků  $q/R$ . Při konečné rychlosti šíření používáme v Lorenzově kalibraci  $q/[R(1-\mathbf n\cdot\mathbf v/c)]$  v retardovaném čase. Vzdálenost od zdroje je  $R$ , jednotkový vektor ke sledovanému bodu je  $\mathbf n$  a rychlost zdroje je  $\mathbf v$ . V proměnném poli samotný skalární potenciál k určení intenzity nestačí. Krajní barvy označují i hodnoty mimo stupnici.
- V okamžitém režimu se sčítají Coulombova pole z aktuálních poloh. V režimu s konečnou rychlostí se pro každý zdroj hledá retardovaný čas  $t_\mathrm{r}+R(t_\mathrm{r})/c=t$ . Liénardovo–Wiechertovo elektrické pole zahrnuje člen závislý na rychlosti (úměrný  $1/R^2$ ) a vyzařovaný člen závislý na zrychlení (úměrný  $1/R$ ). Mapa vyzařované složky ukazuje velikost součtu těchto zrychlových členů, včetně složky kolmé k řezu.
- Síla  $\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)$  využívá pole ostatních nábojů. Pohyb určuje kurzor nebo souřadnicové posuvníky a průběh má omezenou rychlost a zrychlení. Síly slouží k odečtu, náboje se jimi samovolně nerozbíhají. Výpočet vynechává bezprostřední okolí bodového zdroje. Měřítka délky, času a náboje jsou normalizovaná, v modelu platí  $c=1$ . Několik časových jednotek simulace lze sledovat v řádu sekund.
- Feynman, Leighton, Sands, The Feynman Lectures on Physics II, kap. 21

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
