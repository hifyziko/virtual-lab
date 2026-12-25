# Náhradní schéma a fázory synchronního stroje

Svorkové napětí, vnitřní napětí výsledného toku a budicí napětí jsou různé veličiny.

ID `sm02-schema` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte buzení, zatížení a parametry stroje a sledujte uzavření fázorového obrazce.
- Porovnávejte hladký a vyniklý rotor při stejném pracovním bodu.

## Princip a omezení podle výkladu

- Svorkové napětí, vnitřní napětí výsledného toku a budicí napětí jsou různé veličiny.
- Vnější úhel je mezi svorkovým a budicím napětím; vnitřní úhel mezi vnitřním a budicím napětím. Přepnutí označení úhlu nemění stroj.

## Vztah ve výkladu

\overline{U_a},\quad\overline{U_i},\quad\overline{U_{ib}};\qquad\beta,\ \beta'

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/schema.css
- versions/vyvoj/m_files/Web/synchronous/schema.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/schema.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/synchronous/torque.html

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm03-torque
- sm06-torque-origin

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="rEnabled" type="checkbox"`
- `id="lock" type="checkbox"`
- `id="loadMode" type="checkbox"`
- `id="e" type="range" min="0" max="2.2" step=".001" value="1.15"`
- `id="beta" type="range" min="-150" max="150" step=".01" value="25"`
- `id="loadP" type="range" min=".05" max="1.4" step=".01" value=".6"`
- `id="loadPhi" type="range" min="-70" max="70" step="1" value="25"`
- `id="xd" type="range" min=".6" max="2" step=".01" value="1.2"`
- `id="xq" type="range" min=".3" max="2" step=".01" value=".75"`
- `id="xsigma" type="range" min="0" max=".3" step=".01" value=".15"`
- `id="r" type="range" min="0" max="1" step=".01" value=".25"`
- `type="checkbox" id="mmf"`
- `type="checkbox" id="axes"`

## Odkazy stránky

- https://people.ece.umn.edu/users/riaz/animations/syncmotB.html
- https://aitskadapa.ac.in/img/pdf/AC-MACHINES.pdf

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Synchronní generátor – náhradní schéma a fázorový diagram https://www.youtube.com/watch?v=U7X45Q6DkUI
- Hi! Fyziko — Kde se bere střídavé napětí? https://www.youtube.com/watch?v=iYRDAGwQ7xw

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
