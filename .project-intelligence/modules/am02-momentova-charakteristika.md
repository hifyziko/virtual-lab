# Momentová charakteristika AM

Rovnost momentů určuje kandidáta ustáleného bodu; jeho stabilita závisí na odezvě při malé změně rychlosti.

ID `am02-momentova-charakteristika` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte pracovní rychlost a sledujte bod na momentové charakteristice.
- Porovnejte průsečíky motorové a zátěžové charakteristiky.

## Princip a omezení podle výkladu

- Rovnost momentů určuje kandidáta ustáleného bodu; jeho stabilita závisí na odezvě při malé změně rychlosti.
- Maximum momentu vymezuje přetížitelnost daného ustáleného modelu, ne automaticky dovolený trvalý provoz.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 6.2–6.5 a 6.7 (skluz, moment a odpor rotoru).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/machine-construction-links.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/unify-module-presentation.cjs
- versions/vyvoj/m_files/cviceni/motory.js

## Stránka aparatury

- versions/vyvoj/m_files/Web/induction/momentova-charakteristika.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-exercises-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- am05-odpor-rotoru
- am04-trakcni

## Sazba ve zdrojové stránce

- $U_1$
- $\rho/\rho_0$
- $R'_{\mathrm{ext}}$
- $R_1=0{,}35\,\Omega$
- $R'_2(s)$
- $X'_{2\sigma}$
- $M_{\mathrm{z}}$
- $M_{\mathrm{k}}$
- $n_s=60f_1/p,\quad s=1-n/n_s$
- $M=\frac{3|I'_2|^2R'_2}{s\,\omega_s},\quad \omega_s=2\pi n_s/60$
- $R'_2=R'_{20}+R'_{\mathrm{ext}}\quad\text{(vinutá kotva)}$
- $R'_2(s)=R'_{\mathrm{kruh}}+K R_{\mathrm{tyč}}(|s|f_1)$
- $X'_{2\sigma}(s)=2\pi f_1[K L_{\mathrm{tyč}}(|s|f_1)+L'_{\mathrm{ostatní}}]$
- $R_i=\rho l/(b_i\Delta y),\quad \Delta L_i=\mu_0l\Delta y/b_i$
- $Z_i=R_i\parallel(j\omega_2\Delta L_{i+1}+Z_{i+1})$
- $X_{1\sigma}(I_1)=0{,}555+\frac{0{,}9865}{1+(|I_1|/78{,}923)^4}\;\Omega$
- $J_i=\frac{|\overline{I}_i|}{b_i\,\Delta y}$
- $R_{\text{tyč}}=\sum_i R_i\left|\frac{\overline{I}_i}{\overline{I}_{\text{tyč}}}\right|^2$
- $b_i$
- $\Delta y$
- $R_i$
- $\overline{I}_i$
- $\overline{I}_{\text{tyč}}$
- $1\,\mathrm{A}$
- $400\,\mathrm{V}$

## Statická nastavení vstupů

- `id="voltage" type="range" min="80" max="480" step="5" value="400"`
- `id="rscale" type="range" min="0.9" max="1.1" step="0.01" value="1"`
- `id="rext" type="range" min="0" max="3" step="0.02" value="0"`
- `id="width" type="range" min="3" max="18" step="0.01" value="5.63"`
- `id="depth" type="range" min="5" max="60" step="0.01" value="26.22"`
- `id="statorResistance" type="checkbox"`
- `type="checkbox" value="5"`
- `type="checkbox" value="7"`
- `type="checkbox" value="11"`
- `type="checkbox" value="13"`
- `id="timeGain" type="range" min="0" max="3" step="0.01" value="2"`
- `type="checkbox" value="5"`
- `type="checkbox" value="7"`
- `type="checkbox" value="11"`
- `type="checkbox" value="13"`
- `type="checkbox" value="17"`
- `type="checkbox" value="19"`
- `type="checkbox" value="23"`
- `type="checkbox" value="25"`
- `type="checkbox" value="47"`
- `type="checkbox" value="49"`
- `id="spaceGain" type="range" min="0" max="3" step="0.01" value="1"`
- `id="reference" type="checkbox"`
- `id="speed" type="range" min="-1" max="1" step="0.005" value="0.2"`

## Odkazy stránky

- https://www.elektromotory-soucek.cz/file.php?nid=2960&amp;oid=330734
- https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/b37ca24c5573d1a3945497519b107eb3_MIT6_685F13_ps08ans.pdf
- https://archive.nptel.ac.in/content/storage2/courses/108106072/pdf/1_9.pdf
- https://www.mdpi.com/1996-1073/14/22/7562

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Asynchronní motor (princip + točivé magnetické pole) https://www.youtube.com/watch?v=7RcME07VY_E
- FEL — Samobuzený asynchronní generátor v ostrovním režimu https://www.youtube.com/watch?v=hmNyh2oTFVs

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
