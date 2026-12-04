# Nepřímý měnič kmitočtu

Od síťového můstku přes meziobvod k výstupu s proměnným kmitočtem.

ID `em15-kmitocet` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte fázové napětí sítě se základní harmonickou fázového napětí na výstupu. Zvyšte výstupní kmitočet a sledujte obě periody.
- Přepněte z konstantního napětí na konstantní poměr napětí a kmitočtu. Nad jmenovitým kmitočtem sledujte napěťový strop a zmenšování poměru napětí ke kmitočtu.

## Princip a omezení podle výkladu

- V usměrňovači se usměrní napájecí napětí vstupního kmitočtu.
- Střídač vytváří střídavé napětí požadovaného výstupního kmitočtu. Oba střídavé obvody odděluje stejnosměrný meziobvod. Výstupní kmitočet lze řídit nezávisle na vstupním.

## Vztah ve výkladu

U_{a1}/f=\mathrm{konst.}

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 8.2.1, obr. 8-3, a 12.5.5.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/menice/kmitocet.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/kmitocet.html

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

- FEL — Asynchronní motor napájený z frekvenčního měniče https://www.youtube.com/watch?v=GtnIa3wxkds

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
