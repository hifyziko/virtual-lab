# Zatěžování dynama

Kompaundní vinutí zesiluje hlavní pole. Protikompaundní je zeslabuje.

ID `dc23-mereni` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zapoj cizí buzení, spusť asynchronní motor a po rozběhu nastav na dynamu 110 V naprázdno.
- Sepni vypínač K, zmenšuj odpor zátěže a ukládej body. Rozepni K a sleduj napětí a proud. Po zastavení obrať sériové vinutí. Opakuj s derivačním buzením.

## Princip a omezení podle výkladu

- Kompaundní vinutí zesiluje hlavní pole. Protikompaundní je zeslabuje.
- Při derivačním buzení pokles napětí zeslabuje i buzení. Za ohybem klesá při zmenšování odporu také proud.

## Vztah ve výkladu

\Delta U=U_0-U,\qquad P=UI

## Odborný podklad

V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 6.1, s. 94–96, obr. 6.1–6.3.

## Místa s odkazem na ID

- tools/machine-construction-links.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/direct-current/dynamo.html
- versions/vyvoj/m_files/Web/direct-current/mereni.css
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/direct-current/dynamo.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/direct-current/dynamo-3d.js
- versions/vyvoj/m_files/Web/direct-current/dynamo-board.js
- versions/vyvoj/m_files/Web/direct-current/dynamo-model.js
- versions/vyvoj/m_files/Web/direct-current/dynamo-ui.js
- versions/vyvoj/m_files/Web/direct-current/mereni.css
- versions/vyvoj/m_files/Web/module-ui.css
- versions/vyvoj/m_files/Web/synchronous/mereni.css
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/Web/transformator/shared.css

## Testy odkazující na ID

- tools/test-generator-measurement.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- dc22-mereni
- am06-mereni

## Sazba ve zdrojové stránce

- $U$
- $I$
- $n=1\,400\,\mathrm{min}^{-1}$
- $U_0=110\,\mathrm V$
- $R_z$
- $R_b$
- $0\,\%$
- $110\,\mathrm V$
- $1\,400\,\mathrm{min}^{-1}$
- $U_i$
- $\Phi_\mathrm{r}$
- $\Phi_\mathrm{b}$
- $58\,\%$
- $88\,\%$
- $100\,\%$
- $\Phi_\mathrm{s}$
- $\Delta U=U_0-U,\qquad P=UI,\qquad R_z=U/I\quad (I&gt;0)$

## Statická nastavení vstupů

- `type="range" min="0" max="100" step="1" value="0" id="shield"`
- `type="checkbox" id="fixedSpeed"`
- `id="startTime" type="range" min="1" max="10" step="0.5" value="4"`
- `id="startTimeNumber" type="number" min="1" max="10" step="0.5" value="4"`
- `id="ib" type="range" min="0" max="100" step="0.1" value="0"`
- `id="ibNumber" type="number" min="0" max="100" step="0.1" value="0"`
- `id="rb" type="range" min="0" max="100" step="0.1" value="5"`
- `id="rbNumber" type="number" min="0" max="100" step="0.1" value="5"`
- `id="load" type="range" min="0" max="100" step="0.01" value="0"`
- `id="loadNumber" type="number" min="0" max="100" step="0.01" value="0"`

## Odkazy stránky

- https://scbist.com/scb/uploaded/elektropoezda/er2r_23.html
- https://bharatskills.gov.in/pdf/E_Books/Electrician_SEM3_TT.pdf#page=175
- https://ecelabs.njit.edu/ece342/lab8.php
- https://www.edibon.com/en/cutaway-dc-compound-excitation-motor-generator
- https://orangefreesounds.com/large-industrial-fan-running-industrial-noise-sound-effect-loop-free-wav/
- https://creativecommons.org/licenses/by/4.0/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/direct-current/dynamo-model.js — curve, slope, solve, record, shuntVoltage, sample, openingArc, operatingPoint, circuit, connect, route, polarity, indications, connectedPoint, drive, seriesKey, linearFit

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
