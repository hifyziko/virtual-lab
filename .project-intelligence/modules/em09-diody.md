# Diodové usměrňovače

Uzlové a můstkové spojení, komutace proudu a usměrněné napětí.

ID `em09-diody` · skupina `converters`

[Ověřený rozbor implementace](../notes/em09-diody.md)

## Výukový pokus

- Zvolte trojfázové uzlové spojení.
- Posuňte kurzor přes průsečík dvou fázových napětí. Která dioda převzala proud? Porovnejte průběh na zátěži s jednofázovým můstkovým spojením.

## Princip a omezení podle výkladu

- V trojfázovém uzlovém spojení komutuje proud na následující diodu v průsečíku kladných půlvln fázových napětí.
- Na zátěži je napětí fáze, jejíž dioda vede proud.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 4.2.3–4.2.5, obr. 4-5 až 4-7.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/kontrola.cjs
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/posuv.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/menice/diody.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/diody.html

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

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, referencePhase, voltageScale, solve, fastPwm, squareFrequency, squareBridge, chopper, simulate, switchNumber, conductingValve, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
