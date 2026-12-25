# Princip tokamaku

Sestavte tokamak a změnou proudu solenoidem stočte magnetické siločáry.

ID `fu09-princip` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- V připraveném řezu skryjte vybrané součásti pomocí přepínačů nad scénou a prohlédněte si vnitřek.
- Vyberte konstantní, sinusový nebo lineárně rostoucí proud solenoidu a sledujte napětí i sklon siločar.

## Princip a omezení podle výkladu

- Při dosažení meze se proud CS ustálí. Indukované napětí zanikne, proud plazmatem a sklon siločáry postupně klesají.
- Poloidální pole proudu plazmatem mění stáčení výsledných siločar. Vnější cívky přidávají vlastní pole.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Entler, Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.9, s. 154–156; kap. 7.11–7.12, s. 158–160. Numerický model: FreeGS 0.8.2.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/equilibrium/princip.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/equilibrium/princip.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/confinement/style.css
- versions/vyvoj/m_files/fusion/equilibrium/blanket.js
- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/equilibrium/cad.js
- versions/vyvoj/m_files/fusion/equilibrium/model.js
- versions/vyvoj/m_files/fusion/equilibrium/parametric.js
- versions/vyvoj/m_files/fusion/equilibrium/princip.js
- versions/vyvoj/m_files/fusion/equilibrium/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu06-divertor
- fu04-udrzeni

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="cut" type="checkbox"`
- `id="tf" type="range" min="-70" max="70" value="18"`
- `id="cs" type="range" min="-50" max="50" step=".1" value="0"`
- `id="tau" type="range" min="1" max="8" step=".5" value="3"`
- `id="enabled" type="checkbox"`
- `id="pfI" step=".1" type="range" min="-50" max="50" value="0"`
- `type="checkbox" value="total"`
- `type="checkbox" value="tf"`
- `type="checkbox" value="ip"`
- `type="checkbox" value="pf"`
- `id="coils" type="checkbox"`
- `id="csCoils" type="checkbox"`
- `id="tfCoils" type="checkbox"`
- `id="hardware" type="checkbox"`
- `id="blanket" type="checkbox"`
- `id="showDivertor" type="checkbox"`

## Odkazy stránky

- https://www.iter.org/fr/node/20687/make-your-own-tokamak-3d-printing

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/equilibrium/model.js — sample, profile, norm, field, contours, walk, contains, core, smoothSample, separatrix, resample, fieldline, fieldlineDisplay, colour, quantity, horizontalProfile, intersection, targetSegments, baffleSegments, firstWallSegments, nearby, materialKind, materialContact, divertorBranch

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Tokamak: jak ovládnout energii hvězd na Zemi https://www.youtube.com/watch?v=9ZgmyX7rf_Q

## Podrobný výklad ze společného dialogu stránky

- Pokus začíná řezem sestaveného tokamaku. Součásti zobrazíte nebo skryjete přepínači nad scénou. Přepínačem Řez zobrazíte celý tokamak. V pokusu spouštějí tři tlačítka přednastavené průběhy proudu solenoidu. Pohyb táhla CS převezme řízení proudu. Tažením otočíte pohled. Odstíny mědi rozlišují skupiny cívek. Wolframově šedé jsou panely první stěny a terče divertoru, stříbřitá ocel tvoří nádobu, podpěry a pouzdra. Barvy vinutí jsou názorné. V experimentu řez odkrývá fialový prstenec plazmatu. Pohyblivé značky ukazují konvenční směr proudu. Jejich rychlost vyjadřuje schematicky jeho velikost. Vodicí čára spojuje označený bod na okraji plazmatu s vektorovým diagramem. Vodorovný směr odpovídá toroidální složce, svislý vertikální složce a šikmý radiální složce. Výslednice vede od začátku první složky ke konci poslední.
- Lineární pokus začíná na záporné mezi CS s nulovým proudem plazmatu. Konstantní režim ho drží, sinusový jej periodicky obrací a lineární jej zvyšuje až k mezi. Tlačítko Od začátku obnoví počáteční podmínky pokusu. Během lineárního růstu je indukované napětí konstantní. Proud plazmatem se blíží hodnotě . Rampa trvá osm počátečních časových konstant. Na horní mezi už tok neroste a proud plazmatem doznívá. Na magnetickém povrchu sledujete jeden toroidální oběh siločáry. Jeho začátek i konec leží na odvrácené straně. Úhel u značky udává sklon siločáry vůči toroidálnímu směru, kladně vzhůru. Síť ukazuje magnetický povrch při vypnutých vnějších cívkách. Při jejich buzení sledujte volnou siločáru výsledného pole.
- Primárem je solenoid, sekundárním závitem plazma. Kladný proud CS vytváří tok vzhůru. Kladný proud plazmatem obíhá při pohledu shora proti směru hodinových ručiček. Kladný přírůstek toku indukuje napětí v opačném směru.
- Čas měříme od začátku pokusu. Graf ukazuje posledních třicet sekund. Přítomnost je vpravo a střední vodorovná čára označuje nulu. Každá křivka má vlastní pevný svislý rozsah uvedený v legendě. Vzájemná indukčnost spojuje oba obvody. Indukčnost plazmatu omezuje rychlost změny proudu, odpor určuje jeho zánik. Parametry slouží k časově zpomalené demonstraci.
- Vlastní výukový model používá toroidální pole nepřímo úměrné vzdálenosti od osy, kruhový průřez plazmatu s rovnoměrnou proudovou hustotou a lokální aproximaci přímého vodiče. Modrá šipka sleduje směr siločáry, měděná šipka u vnitřní větve značí proud TF a fialová obvodový proud plazmatem. Hodnoty indukce čtete pro hlavní poloměr  a pro okraj proudového kanálu o poloměru . Toroidální soustava používá  závitů. Pole vnějších cívek vychází z Biotova–Savartova zákona pro kruhové závity. Sledujte posun siločar vůči konstrukci. Poloha proudového kanálu je pevná. Hodnoty posunu osy jsou interpolované ze samostatných statických výpočtů FreeGS při proudu plazmatem . Růžový průřez plazmatu se posouvá podle změny osy pro označenou cívku. Čárkovaný kruh označuje výchozí polohu. Posun je v piktogramu osmkrát zvětšený. Mimo rozsah uložených dat je zakreslen posun na nejbližší mezi. Proud označené PF cívky představuje odchylku od referenčního buzení, ostatní mají v tomto srovnání referenční hodnoty. Statické rovnováhy s pohyblivým plazmatem prozkoumáte v modulu Tokamak: pole a plazma.
- Entler–Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.1, s. 137–140, kap. 7.7–7.9, s. 152–156, kap. 10.2, s. 201, kap. 11.1, s. 276–277 a kap. 11.7.5, s. 321. Konstrukce podle modelu ITER, obklady podle M. Meroly, Design of ITER Plasma Facing Components, snímky 78–83 a 89.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
