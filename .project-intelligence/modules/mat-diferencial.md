# Totální diferenciál

Na elektromagnetu prozkoumejte citlivost na proud a vzduchovou mezeru a sečtěte jejich diferenciální příspěvky.

ID `mat-diferencial` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Horními táhly zvol proud a celkovou vzduchovou mezeru elektromagnetu.
- Spodními táhly měň vstupní diferenciály a sleduj jejich příspěvky.

## Princip a omezení podle výkladu

- Tečny obou řezů ukazují citlivosti ve společném pracovním bodě.
- Diferenciál magnetické indukce je součtem obou orientovaných příspěvků.

## Vztah ve výkladu

\mathrm dB=S_I\,\mathrm dI+S_\delta\,\mathrm d\delta

## Odborný podklad

Vlastní výukový model projektu a jeho metodika; uvedené knihy elektrických strojů toto téma nepokrývají.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/teorie/diferencial.html
- versions/vyvoj/m_files/teorie/mathematics.css

## Stránka aparatury

- versions/vyvoj/m_files/teorie/diferencial.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/fazor-model.js
- versions/vyvoj/m_files/teorie/fazor.css
- versions/vyvoj/m_files/teorie/mathematics-model.js
- versions/vyvoj/m_files/teorie/mathematics.css
- versions/vyvoj/m_files/teorie/style.css

## Testy odkazující na ID

- tools/test-phasors.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mat-derivace
- mag01-magnetizace

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="current" type="range" min=".25" max="2.5" step=".01"`
- `id="gap" type="range" min=".1" max="2" step=".01"`
- `id="di" type="range" min="-.10" max=".10" step=".001" value="0"`
- `id="dg" type="range" min="-.10" max=".10" step=".001" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/teorie/fazor-model.js — operation, signals, createPhasorDrawing, handleMarker, sizeAxisCaptions, axisCaption, arrow, axes, arc, planeForms, construct, createWaveDrawing, wavePoints, legendItem, shadeWaveTrace
- versions/vyvoj/m_files/teorie/mathematics-model.js — div, pow, roots, sequences, phases, sequenceSets, motion, secant, riemann, distance, magnetic, differential, induced

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Horními táhly zvol pracovní bod . Zelený bod je společný oběma řezům plochy. Fialové tečny ukazují, jak citlivě zde indukce reaguje na proud a na mezeru. Zvětšené trojúhelníky v grafech ukazují směr diferenciálu a sklon tečny. Malé diferenciály mají větší zvětšení. Velikosti příspěvků porovnej na společné stupnici vlevo. Plochu můžeš otočit tažením.
- Ponech pracovní bod na místě. Pod nadpisem Součet příspěvků zvyš . Modrá šipka roste nahoru. Přejeď přes nulu doleva a sleduj změnu směru. Pak nastav  a postupně zvětšuj . Oranžová šipka míří dolů, protože zvětšení mezery pole zeslabuje. Fialová ukazuje součet obou příspěvků.
- Nech mezeru na . Nastav  a horním táhlem zvyš proud od  do . Jak se jádro blíží nasycení, modrá křivka se narovnává do vodorovna a příspěvek stejného proudového podnětu se zmenšuje. Vrať proud na  a nech pracovní bod na místě. Dolním táhlem zvětšuj velikost vzduchové mezery, dokud se oba příspěvky ke změně magnetické indukce téměř nevyruší.
- Tvar siločar vychází z rovinného výpočtu s konstantní permeabilitou. Jejich hustota sleduje indukci nelineárního obvodového modelu. Mezera ve výkresu je zvětšená.
- Model má  závitů, délku železa  a parametry magnetizační křivky  a . Celková mezera je součtem dvou stejně dlouhých mezer. Při oddálení kotvy o vzdálenost  se každá mezera zvětší o  a celková mezera o . Číselný odečet a graf používají obvodový model se stejným průřezem po obvodu. V tomto modelu zanedbáváme rozptyl toku, třepení pole a hysterezi.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
