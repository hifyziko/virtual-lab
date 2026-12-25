# Vznik momentu z fázorového diagramu

Výkon elektromagnetické přeměny souvisí se vzájemnou orientací vnitřního napětí a proudu.

ID `sm06-torque-origin` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte pracovní bod a sledujte průmět proudu do směru vnitřního napětí.
- Porovnávejte elektromagnetický výkon a moment v motorickém i generátorickém režimu.

## Princip a omezení podle výkladu

- Výkon elektromagnetické přeměny souvisí se vzájemnou orientací vnitřního napětí a proudu.
- Průmět nepatří obecně do osy svorkového napětí. Vztah níže platí pro třífázový výkon při fázových efektivních hodnotách; poměrný model používá vlastní výkonovou základnu.

## Vztah ve výkladu

P_{\mathrm{em}}=3\operatorname{Re}\!\left(\overline{U_i}\,\overline{I_a}^{\,*}\right)

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/torque-origin.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/synchronous/schema-model.js

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm02-schema
- em04-premena

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="e" type="range" min="0" max="2" step="0.01" value="1.15"`
- `id="beta" type="range" min="-175" max="175" step="1" value="25"`
- `id="xd" type="range" min="0.4" max="2.5" step="0.01" value="1.2"`
- `id="xq" type="range" min="0.4" max="2.5" step="0.01" value="0.75"`
- `id="r" type="range" min="0" max="0.6" step="0.01" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/synchronous/schema-model.js — solve, slope, atPower, fromLoad, atInternalAngle

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Jak generátor mění mechanickou práci na elektřinu https://www.youtube.com/watch?v=wZnj-o6T_IM

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
