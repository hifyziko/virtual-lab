# Fúzní reakce a coulombovská bariéra

Přibližování jader, průchod bariérou a názorné ukázky jaderných reakcí.

ID `fu01-reakce` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Vyberte dvojici jader a případnou větev reakce; namiřte dělo a stiskněte Vystřelit. Shift s tažením přesouvá jádra.
- Rychlost přehrávání lze ručně měnit i obrátit. Ruční volba má přednost před automatickým zpomalením.

## Princip a omezení podle výkladu

- Teplota určuje vstupní podmínky, nikoli automatický úspěch každé reakce. Tunelová animace je didaktická ilustrace.
- Zvětšené kresby nejsou měřítkem skutečných jader. Rychlosti u částic jsou fyzikální hodnoty modelu; posuvník mění rychlost přehrávání, ne tyto hodnoty.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Vlastní výukový model projektu a jeho metodika; uvedené knihy elektrických strojů toto téma nepokrývají.

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/project/lesson-regression.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/barrier/index.html
- versions/vyvoj/m_files/fusion/barrier/style.css
- versions/vyvoj/m_files/fusion/particle-list/atomy.html
- versions/vyvoj/m_files/fusion/particle-list/index.html
- versions/vyvoj/m_files/fusion/particle-list/jadra.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/barrier/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/barrier/app.js
- versions/vyvoj/m_files/fusion/barrier/fusion.js
- versions/vyvoj/m_files/fusion/barrier/layout.js
- versions/vyvoj/m_files/fusion/barrier/model.js
- versions/vyvoj/m_files/fusion/barrier/reactions.js
- versions/vyvoj/m_files/fusion/barrier/style.css
- versions/vyvoj/m_files/fusion/barrier/wave-packet.js
- versions/vyvoj/m_files/fusion/barrier/wave-preview.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/nuclear-shader.js
- versions/vyvoj/m_files/fusion/particles/nucleus-view.js
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-coulomb-mobile.cjs
- tools/test-coulomb-quantum.cjs
- tools/test-coulomb.cjs
- tools/test-fusion-dt.cjs
- tools/test-fusion-navigation.cjs
- tools/test-fusion-reactions.cjs
- tools/test-fusion-visual-contract.cjs
- tools/test-plasma.cjs
- tools/test-tunneling-wave.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu02-galerie
- em03-silove-ucinky

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="field" type="checkbox"`
- `id="arrows" type="checkbox"`
- `id="angle" type="range" min="-180" max="180" value="0" step="0.001"`
- `id="fusionEnabled" type="checkbox"`
- `type="radio" value="drag"`
- `type="radio" value="gun"`
- `type="hidden" id="interaction" value="drag"`
- `type="hidden" id="targetCount" value="3"`
- `id="temperature" type="range" min="10" max="500" value="100" step="1"`
- `id="quantum" type="checkbox"`
- `type="radio" value="1"`
- `type="radio" value="2"`
- `type="radio" value="3"`
- `type="radio" value="4"`
- `type="radio" value="5"`
- `id="playbackSpeed" type="range" min="-1" max="1" step="0.001" value="0.316227766"`
- `id="waveTime" type="range" min="0" max="1" step="0.0001" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/barrier/model.js — pair, potential, force, turning, thermalMean, sampleEnergy, shot, effective, penetration, advance, trajectory, targets, multiPotential, multiForce, nearest, multiAdvance, multiShot, multiTrajectory, manualResistancePoint, dragTowards, cellField, makeCell, surfaceField, mobileAdvance, mobileTrajectory, limitSeparation, aimPreview, closestAimTarget

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Obdélníková bariéra · ℏ = m = 1 · 3D: reálná a imaginární část ψ, obal |ψ| · pevný graf: |ψ|². Křivka není dráha částice.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
