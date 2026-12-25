# Princip synchronního stroje

V synchronním ustáleném stavu se rotor a základní pole otáčejí stejnou rychlostí, ale mezi jejich osami zůstává zátěžný úhel.

ID `sm01-princip` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvolte Ustálený chod a nechte rotor ustálit. Pak zvolte Skok pod mez. Model z aktuální polohy a rychlosti rotoru vyhledá největší zvýšení zátěže s krokem 0,01 poměrné jednotky, po kterém se rotor ustálí bez prokluzu. Sledujte čárkovaný moment zátěže, kmitání elektromagnetického momentu a ustálení rotoru v novém úhlu.
- Z téhož pokusu zvolte Skok nad mez. Model vypočítá zátěž větší než synchronní maximum. Sledujte, jak pole rotoru utíká. Kladný moment na hřídeli stroj zatěžuje, záporný jej pohání jako generátor.

## Princip a omezení podle výkladu

- V synchronním ustáleném stavu se rotor a základní pole otáčejí stejnou rychlostí, ale mezi jejich osami zůstává zátěžný úhel.
- Znaménko momentu a výkonu čtěte v motorické konvenci projektu; samotné natočení obrázku neurčuje tok energie.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/project/lesson-regression.cjs
- tools/telefon/posuv.cjs
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/princip.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-progressive.cjs
- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm02-schema
- sm07-dq

## Sazba ve zdrojové stránce

- $J\frac{d\omega_r}{dt}=M_{\rm bud}+M_{\rm rel}+M_k-M_{\rm tlum}-M_z$
- $M_{\rm tlum}=\frac{D\Delta\omega}{1+(\Delta\omega/\omega_0)^2},\quad\Delta\omega=\omega_r-\omega_s$
- $M(\beta)=-A\sin\beta-B\sin 2\beta$
- $B=\tfrac34(L_d-L_q)I_s^2&lt;0$
- $-\nabla\cdot(\nu\nabla A_z)=J_z,\quad\nu=1/\mu$
- $A_z$

## Statická nastavení vstupů

- `id="angle" type="range" min="-360" max="360" step=".5" value="30"`
- `id="excitation" type="checkbox"`
- `id="damper" type="checkbox"`
- `id="load" type="range" min="-6" max="6" step=".01" value="0"`
- `id="excitationLevel" type="range" min="0" max="2" step=".02" value="1"`
- `id="inertia" type="range" min=".4" max="4" step=".1" value="1.8"`
- `id="axes" type="checkbox"`
- `id="forces" type="checkbox"`

## Odkazy stránky

- https://www.mathworks.com/help/autoblks/ref/interiorpmcontroller.html
- https://www.femm.info/doku/doku.php?id=Documentation
- https://ocw.mit.edu/courses/res-6-002-electromagnetic-field-theory-a-problem-solving-approach-spring-2008/5593ac29fd1ee82866dac7a3c5715f89_MITRES_6_002S08_Part2.pdf

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Synchronní motor – základní princip (a moment setrvačnosti) https://www.youtube.com/watch?v=5Yt2YNfT5i0
- Hi! Fyziko — Kde se bere střídavé napětí? https://www.youtube.com/watch?v=iYRDAGwQ7xw

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
