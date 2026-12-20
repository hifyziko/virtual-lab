# Magnetismus očima relativity

Přejdi z laboratoře do soustavy elektronu. Jak se změní hustota náboje a síla mezi vodiči?

ID `em25-relativita` · skupina `electromagnetism`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zapni a obrať proud. Porovnej stopu elektronu se středním pohybem a přejdi k podélnému řezu vodičem.
- Zastav animaci a přepni se z laboratoře k elektronu. Porovnej počty nábojů v okně. Obrať rychlost elektronu a sleduj směr síly.

## Princip a omezení podle výkladu

- V symetrické smyčce zůstane při rozběhu elektronů zachována neutralita v laboratoři. Pohybující se pozorovatel naměří odlišné rozestupy iontů a elektronů.
- V soustavě zkušebního elektronu působí elektrická síla. V laboratoři popisuje přitažení nebo odpuzování v tomto modelu magnetická složka Lorentzovy síly.

## Vztah ve výkladu

\lambda'=\gamma_v\left(\lambda-\frac{vI}{c^2}\right)

## Odborný podklad

Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 13, oddíly 13–3 až 13–6.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/relativity/index.html

## Stránka aparatury

- versions/vyvoj/m_files/relativity/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/conductivity/model.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/maxwell/style.css
- versions/vyvoj/m_files/relativity/app.js
- versions/vyvoj/m_files/relativity/scene.js
- versions/vyvoj/m_files/teorie/conductor.js

## Testy odkazující na ID

- tools/test-relativity.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em18-vykon
- em24-maxwell

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `type="range" id="radius" min="0" max="1000" value="0"`
- `type="range" id="u" min="-85" max="85" value="80"`
- `type="range" id="v" min="-85" max="85" value="80"`
- `type="range" id="r" min="2" max="10" value="5"`
- `id="density" type="checkbox"`
- `id="field" type="checkbox"`
- `id="force" type="checkbox"`

## Odkazy stránky

- https://www.feynmanlectures.caltech.edu/II_13.html#Ch13-S6

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/conductivity/model.js — parameters, rng, acceleration, flightStep, flightStart, flightEnded, trajectory, metalLattice, metalDisturbance, metalPhononRate, metalAdvance, wrap, nearest, accumulateForce, plasmaForce, plasmaForces, plasmaStep, plasmaMoments, relaxPlasma, Model

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Feynman, Leighton, Sands, The Feynman Lectures on Physics, II, kap. 13, oddíly 13–3 až 13–6.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
