# Pulzní usměrňovač

Regulace proudů v osách d a q a odezva napětí meziobvodu na změnu požadované hodnoty.

ID `em16-aktivni` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvyšte požadované napětí meziobvodu a sledujte všechny tři síťové proudy.
- Přepněte na vnitřní regulaci a změňte žádaný proud v ose q.

## Princip a omezení podle výkladu

- Regulátor napětí zadává činnou složku proudu. Při nabíjení kondenzátoru přechodně vzroste amplituda síťových proudů.
- Pokus používá průměrovaný model můstku.

## Vztah ve výkladu

W_C=C U_{dc}^2/2

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 4.9, s. 52–53, a 9, s. 86–93.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/menice/aktivni.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/aktivni.html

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

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

V evidenci nedoloženo.

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="showSwitching" type="checkbox"`
- `id="cursor" type="range" min="0" max="2400" value="310"`
- `id="slow" type="range" min="1" max="10" value="3"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, driveVoltageRatio, voltageScale, solve, fastPwm, squareBridge, rectifierPwm, regulatedRectifier, compareLinks, simulate
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Napěťový pulzní usměrňovač https://www.youtube.com/watch?v=R8O4yQL7RK4

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
