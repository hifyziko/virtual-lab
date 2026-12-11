# Střídavý měnič napětí

Fázové řízení a zánik proudu odporové a induktivní zátěže.

ID `em14-stridavy` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvolte odporovou zátěž. Zvětšujte úhel řízení a odečítejte efektivní hodnotu výstupního napětí.
- Pak připojte odpor a indukčnost. Porovnejte okamžik průchodu napětí nulou s okamžikem zániku proudu.

## Princip a omezení podle výkladu

- Střídavé měniče napětí se používají k řízení napětí, proudu a výkonu střídavé zátěže.
- U čistého R lze integrovat od zapalovacího úhlu do konce půlvlny. Při RL rozhoduje zánik proudu a odečet vychází z celé svorkové křivky.

## Vztah ve výkladu

U_{z,\mathrm{ef}}=\sqrt{\langle u_z^2\rangle},\quad P_R=R I_{\mathrm{ef}}^2

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 7, obr. 7-1 a 7-2, s. 77–79.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/menice/stridavy.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/stridavy.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/menice/app.js
- versions/vyvoj/m_files/menice/diagram.js
- versions/vyvoj/m_files/menice/lessons.js
- versions/vyvoj/m_files/menice/model.js
- versions/vyvoj/m_files/menice/style.css
- versions/vyvoj/m_files/stridac/model.js

## Testy odkazující na ID

- tools/test-inverter.cjs
- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

V evidenci nedoloženo.

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="cursor" type="range" min="0" max="2400" value="310"`
- `id="slow" type="range" min="1" max="10" value="3"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, driveVoltageRatio, referencePhase, voltageScale, solve, fastPwm, squareBridge, rectifierPwm, regulatedRectifier, compareLinks, chopper, simulate, switchNumber, conductingValve, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Jednofázový střídavý měnič napětí https://www.youtube.com/watch?v=HXBZv-t9tEI

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
