# Stejnosměrné pulzní měniče

Přenos energie tlumivkou ve snižujícím a zvyšujícím měniči.

ID `em12-pulzni` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvolte Step-down se zátěží RL. Porovnejte okamžik překřížení nosné a řídicího napětí s počátkem vedení tranzistoru.
- Přepněte na dvouhodnotové řízení a zúžte hysterezi. Sledujte pracovní bod a změnu spínací frekvence.

## Princip a omezení podle výkladu

- Step-down reguluje proud zátěže, Step-up proud vstupní tlumivky. Pro obě zapojení můžete zvolit R, RL nebo motor M s nastavitelným indukovaným napětím.
- U Step-up s indukční zátěží se proud zátěže po sepnutí uzavírá přes volnoběžnou diodu D₂. Při vypnutí může přebytek proudu tlumivky protékat paralelním odporem.

## Vztah ve výkladu

e=i_x^*-i_x,\quad x=d\;(\text{Step-down}),\;x=L\;(\text{Step-up})

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 5.1–5.2, obr. 5-2 a 5-3.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/menice/pulzni.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/pulzni.html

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
- `id="timebase" type="range" min="0" max="1000" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, driveVoltageRatio, referencePhase, voltageScale, solve, fastPwm, squareBridge, rectifierPwm, regulatedRectifier, compareLinks, chopper, simulate, switchNumber, conductingValve, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Pulzní měniče https://www.youtube.com/watch?v=066aVmquTYc

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
