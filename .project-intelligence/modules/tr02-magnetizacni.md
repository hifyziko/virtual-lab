# Magnetizační proud

Při téměř sinusovém napětí může být magnetizační proud výrazně nesinusový.

ID `tr02-magnetizacni` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte časový průběh toku s magnetizačním proudem.
- Měňte buzení a sledujte nárůst proudových špiček při vstupu do nasycení.

## Princip a omezení podle výkladu

- Při téměř sinusovém napětí může být magnetizační proud výrazně nesinusový.
- Při daném kmitočtu určuje tok především integrál napětí; zvýšení napětí nebo snížení frekvence přibližuje jádro nasycení.

## Vztah ve výkladu

u_i=N\frac{\mathrm d\Phi}{\mathrm dt}

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/HiFyziko_TR04_pricna_vetev_v8.html
- versions/vyvoj/m_files/TR05_rozptylova_reaktance_navrh.html
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/transformator/TR02_magnetizacni_proud.html
- versions/vyvoj/m_files/Web/transformator/apply-lesson-frame.cjs
- versions/vyvoj/m_files/Web/transformator/hodinove-cislo-navrh.html
- versions/vyvoj/m_files/Web/transformator/index.html
- versions/vyvoj/m_files/Web/transformator/lesson-frame.css
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/schema-preview.js
- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/TR02_magnetizacni_proud.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mag01-magnetizace
- tr04-pricna-vetev

## Sazba ve zdrojové stránce

- $\mathcal{F}_{\mathrm{Fe}}=H_{\mathrm{Fe}}\,\ell_{\mathrm{Fe}}$
- $\mathcal{F}_g=\dfrac{B\,g}{\mu_0}$
- $B(t)\;\longrightarrow\;B(H_{\mathrm{Fe}})\;\longrightarrow\;i_\mu(t)$
- $B(t)$
- $B(H_{\mathrm{Fe}})$
- $i_\mu(t)$
- $-e(t)$

## Statická nastavení vstupů

- `id="u" type="range" min="150" max="280" step="1" value="230"`
- `id="freq" type="range" min="35" max="80" step="0.5" value="50"`
- `id="turns" type="range" min="400" max="650" step="1" value="500"`
- `id="area" type="range" min="12" max="25" step="0.1" value="15"`
- `id="gap" type="range" min="0" max="1.5" step="0.005" value=".15"`
- `id="phase" type="range" min="0" max="360" step="0.1" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Transformátor – magnetizační proud a magnetizace jádra https://www.youtube.com/watch?v=qMwq9txX_P0

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
