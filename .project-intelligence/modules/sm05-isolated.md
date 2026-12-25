# Samostatně pracující generátor

Samostatný generátor nemá napětí a frekvenci předepsané nekonečnou sítí.

ID `sm05-isolated` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte buzení, rychlost a druh zátěže; sledujte svorkové napětí a frekvenci.
- Porovnejte zatížený bod s napětím naprázdno při stejném buzení a rychlosti.

## Princip a omezení podle výkladu

- Samostatný generátor nemá napětí a frekvenci předepsané nekonečnou sítí.
- Změna napětí zatížením závisí i na účiníku; kapacitní zátěž může napětí zvýšit. Model drží rychlost pohonem a neobsahuje regulátor ani přechodové děje.

## Vztah ve výkladu

\mathrm{VR}=\frac{U_{a0}-U_a}{U_a}\,100\,\%

## Odborný podklad

Chapman: Instructor’s Manual, příklad 5-4(b–e), tištěné str. 115–116. Jde o příručku řešení, nikoli plnou učebnici.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/isolated.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm11-v-curves
- sm12-synchronizing

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="phi" type="range" min="0" max="90" value="30" step="1"`
- `id="load" type="range" min="0" max="1" value=".5" step=".005"`
- `id="e" type="range" min=".4" max="1.8" step=".01" value="1.15"`
- `id="speed" type="range" min=".7" max="1.3" step=".01" value="1"`
- `id="x" type="range" min=".4" max="2" step=".01" value="1"`
- `id="r" type="range" min="0" max=".4" step=".01" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Kde se bere střídavé napětí? https://www.youtube.com/watch?v=iYRDAGwQ7xw
- Hi! Fyziko — Jak generátor mění mechanickou práci na elektřinu https://www.youtube.com/watch?v=wZnj-o6T_IM

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
