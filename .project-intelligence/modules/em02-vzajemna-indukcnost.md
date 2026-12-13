# Vlastní a vzájemná indukčnost

Vzájemná indukčnost popisuje tokovou vazbu jedné cívky způsobenou proudem druhé.

ID `em02-vzajemna-indukcnost` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Ponechte budicí proud a oba počty závitů stejné. Postupně zvolte 0°, 90° a 180° a porovnejte modrou levou osu vlastní indukčnosti a červenou pravou osu vzájemné indukčnosti.
- Ve scéně porovnejte modrý vektor pole s oranžovou kolmou složkou k ploše druhé cívky. Druhá cívka je rozpojená; mění se její toková vazba, ale neteče jí proud.

## Princip a omezení podle výkladu

- Vzájemná indukčnost popisuje tokovou vazbu jedné cívky způsobenou proudem druhé.
- Lineární superpozice předpokládá stálé parametry magnetického obvodu; při nasycení tento předpoklad obecně neplatí.

## Vztah ve výkladu

\psi_1=L_1 i_1+M i_2

## Odborný podklad

Bartoš: Teorie elektrických strojů, str. 6–7 (magnetický obvod a tokové vazby); Fitzgerald: Electric Machinery, kap. 1.2–1.4 (materiály a střídavé buzení).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/foundation-window-layout.css
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js

## Stránka aparatury

- versions/vyvoj/m_files/EM02_vlastni_vzajemna_indukcnost.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr01-matematicky
- tr05-rozptylova-reaktance

## Sazba ve zdrojové stránce

- $\displaystyle \Psi_{21}=N_2\int_{S_2}\mathbf B_1\cdot\mathbf n_2\,\mathrm dS$
- $\displaystyle L_1=\frac{\Psi_{11}}{i_1}$
- $\displaystyle M=\frac{\Psi_{21}}{i_1}$

## Statická nastavení vstupů

- `id="I" type="range" min="-30" max="30" value="20" step="1"`
- `id="N1" type="range" min="2" max="250" step="1" value="150"`
- `id="N2" type="range" min="2" max="180" step="1" value="100"`
- `id="angle" type="range" min="0" max="180" step="1" value="0"`
- `id="fieldVisibility" type="checkbox"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
