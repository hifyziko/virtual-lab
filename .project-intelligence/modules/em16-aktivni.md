# Pulzní usměrňovač a síť

Síťový proud neřízeného a pulzního usměrňovače při stejné zátěži.

ID `em16-aktivni` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte proud téže fáze u neřízeného a pulzního usměrňovače.
- Přepněte zapojení a odečtěte střední činný výkon fáze. Změňte odpor zátěže a porovnejte oba průběhy znovu.

## Princip a omezení podle výkladu

- U pulzního usměrňovače se vhodným spínáním tranzistorů dosahuje přibližně sinusového průběhu odebíraného proudu.
- Současně se požaduje odběr proudu první harmonické s dobrým účiníkem.

## Vztah ve výkladu

p_a=u_a i_a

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

- FEL — Napěťový pulzní usměrňovač https://www.youtube.com/watch?v=R8O4yQL7RK4

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
