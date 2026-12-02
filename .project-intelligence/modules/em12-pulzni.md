# Stejnosměrné pulzní měniče

Přenos energie tlumivkou ve snižujícím a zvyšujícím měniči.

ID `em12-pulzni` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Vyberte měnič pro snižování napětí.
- Porovnejte proud v době sepnutí a v době vypnutí spínače. Zvětšete poměrnou dobu sepnutí a odečtěte výstupní napětí. Pokus zopakujte u měniče pro zvyšování napětí.

## Princip a omezení podle výkladu

- Při sepnutí spínače přechází energie ze zdroje do zátěže a část se akumuluje v indukčnosti.
- Po vypnutí se energie nahromaděná v indukčnosti uvolní. Proud se uzavírá přes nulovou diodu.

## Vztah ve výkladu

U_{2,\text{sniž}}=D U_1,\qquad U_{2,\text{zvyš}}=U_1/(1-D)

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 5.1–5.2, obr. 5-2 a 5-3.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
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

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, voltageScale, solve, fastPwm, squareBridge, simulate
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Pulzní měniče https://www.youtube.com/watch?v=066aVmquTYc

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
