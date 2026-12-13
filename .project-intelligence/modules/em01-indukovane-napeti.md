# Transformační indukované napětí

Obě cívky stojí. Proud první cívky mění tokovou vazbu druhé. Největší velikost napětí nastává při nejrychlejší změně vazby.

ID `em01-indukovane-napeti` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Natočte snímací cívku posuvníkem nebo tažením ve scéně. Porovnejte souhlasné, kolmé a opačné natočení při stejném buzení.
- Zvyšte frekvenci při stejné amplitudě proudu. Porovnejte vrcholy tokové vazby a napětí. Pozastavte animaci a najděte okamžik největšího napětí.

## Princip a omezení podle výkladu

- Obě cívky stojí. Proud první cívky mění tokovou vazbu druhé. Největší velikost napětí nastává při nejrychlejší změně vazby.
- Vzájemná indukčnost je při pevné poloze cívek v tomto lineárním modelu konstantní.

## Vztah ve výkladu

u_i=-M\frac{\mathrm d i_1}{\mathrm dt}

## Odborný podklad

Chmelík: kap. 33–34, tištěné str. 110 a 113 (napěťová a pohybová rovnice); Fitzgerald: Electric Machinery, kap. 3 (síla, moment a energetická bilance).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/foundation-window-layout.css
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js

## Stránka aparatury

- versions/vyvoj/m_files/EM01_indukovane_napeti.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em01-pohybove-napeti
- em02-vzajemna-indukcnost

## Sazba ve zdrojové stránce

- $\mathbf B$
- $\mathbf B\cdot\mathbf n_2$
- $\mathbf n_2$
- $\Psi_{21}$
- $u_i$
- $i_1$
- $\alpha$
- $u_i=-\frac{\mathrm d\Psi_{21}}{\mathrm dt}$
- $\begin{aligned}u_i=-&\frac{\partial\Psi_{21}}{\partial i_1}\frac{\mathrm di_1}{\mathrm dt}\\-&\frac{\partial\Psi_{21}}{\partial\alpha}\frac{\mathrm d\alpha}{\mathrm dt}\end{aligned}$
- $-M(\alpha)\,\frac{\mathrm di_1}{\mathrm dt}$
- $-i_1\,\frac{\mathrm dM}{\mathrm d\alpha}\frac{\mathrm d\alpha}{\mathrm dt}$

## Statická nastavení vstupů

- `id="amp" type="range" min="0" max="30" value="20"`
- `id="freq" type="range" min="0" max="1000" value="458"`
- `id="omega" type="range" min="0" max="360" value="90" step="5"`
- `id="offset" type="range" min="0" max="180" value="0" step="1"`
- `id="N1" type="range" min="2" max="250" step="1" value="150"`
- `id="N2" type="range" min="2" max="180" step="1" value="100"`
- `id="fieldVisibility" type="checkbox"`
- `id="phase" type="range" min="0" max="1000" value="150"`
- `id="rod-position" type="range" min="0" max="100" step="0.1" value="50"`
- `id="rod-field-speed" type="range" min="-0.2" max="0.2" step="0.01" value="0.2"`
- `id="rod-induction" type="range" min="0" max="1" step="0.01" value="1"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Kde se bere střídavé napětí? https://www.youtube.com/watch?v=iYRDAGwQ7xw

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
