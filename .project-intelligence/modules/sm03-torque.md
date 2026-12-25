# Momentová charakteristika

Reluktanční moment může existovat i bez buzení díky rozdílu podélné a příčné reaktance.

ID `sm03-torque` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte buzení a vyniklost a porovnávejte budicí a reluktanční část momentu.
- Přepněte vnější a vnitřní úhlovou osu a sledujte tentýž pracovní bod.

## Princip a omezení podle výkladu

- Reluktanční moment může existovat i bez buzení díky rozdílu podélné a příčné reaktance.
- Statickou stabilitu určuje místní synchronizační tuhost. Hranice hladkého bezeztrátového stroje se nedá bez úprav přenést na každý model.

## Vztah ve výkladu

K_s=-\frac{\mathrm dM}{\mathrm d\beta}

## Odborný podklad

Bartoš: Teorie elektrických strojů, str. 124–125 (synchronizační moment); Fitzgerald: Electric Machinery, kap. 5.7.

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
- versions/vyvoj/m_files/Web/synchronous/schema-template.html
- versions/vyvoj/m_files/Web/synchronous/schema.html
- versions/vyvoj/m_files/cviceni/motory.js

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/torque.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/synchronous/schema-model.js

## Testy odkazující na ID

- tools/test-exercises-browser.cjs
- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm02-schema
- 09-synchronni

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="e" type="range" min="0" max="2" step=".01" value="1.15"`
- `id="beta" type="range" min="-175" max="175" step="1" value="35"`
- `id="xd" type="range" min=".4" max="2.5" step=".01" value="1.2"`
- `id="xq" type="range" min=".4" max="2.5" step=".01" value=".75"`
- `id="xsigma" type="range" min="0" max=".35" step=".01" value=".15"`
- `id="r" type="range" min="0" max="1" step=".01" value=".25"`
- `id="rEnabled" type="checkbox"`
- `type="checkbox" id="rotorField"`
- `id="showStability" type="checkbox"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/synchronous/schema-model.js — solve, slope, atPower, fromLoad, atInternalAngle

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Synchronní motor – přehled konstrukčních variant https://www.youtube.com/watch?v=J_Tx_rsNyIM

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
