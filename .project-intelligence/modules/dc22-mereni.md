# Měření účinnosti stejnosměrného motoru

Reakční moment natáčí výkyvnou kostru. V ustálené poloze ho vyrovnává moment závaží.

ID `dc22-mereni` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Připoj stabilizovaný zdroj k A1 a A2. Zapoj buzení, tachodynamo a zátěž generátoru. Nastav budicí proud a napětí kotvy. Zapni zdroj a odečti moment naprázdno.
- Přepni na pohled Dynamometr, zvyšuj zátěž a ukládej body. Sleduj pohyb kostry a ručičky.

## Princip a omezení podle výkladu

- Reakční moment natáčí výkyvnou kostru. V ustálené poloze ho vyrovnává moment závaží.
- Pro výpočet výkonu na hřídeli odečti od údaje stupnice moment naprázdno. Účinnost vztahuj k příkonu kotvy.

## Vztah ve výkladu

P=M\frac{\pi n}{30},\qquad\eta=\frac{P}{U_a I_a}

## Odborný podklad

V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 1.4, s. 20–21, obr. 1.20 a vztah (1.38).

## Místa s odkazem na ID

- tools/machine-construction-links.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/direct-current/mereni.html
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/direct-current/mereni.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/direct-current/mereni-3d.js
- versions/vyvoj/m_files/Web/direct-current/mereni-board.js
- versions/vyvoj/m_files/Web/direct-current/mereni-field-basis.js
- versions/vyvoj/m_files/Web/direct-current/mereni-field.js
- versions/vyvoj/m_files/Web/direct-current/mereni-model.js
- versions/vyvoj/m_files/Web/direct-current/mereni-ui.js
- versions/vyvoj/m_files/Web/direct-current/mereni.css
- versions/vyvoj/m_files/Web/magnetic-field/contours.js
- versions/vyvoj/m_files/Web/module-ui.css
- versions/vyvoj/m_files/Web/synchronous/machine-art.js
- versions/vyvoj/m_files/Web/synchronous/mereni.css
- versions/vyvoj/m_files/Web/transformator/mereni-flux.js
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/Web/transformator/shared.css

## Testy odkazující na ID

- tools/test-am-coil.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm13-mereni
- dc19-vinuti-komutace

## Sazba ve zdrojové stránce

- $I_b=0{,}6\,\mathrm A$
- $U_a=80\,\mathrm V$
- $I_a$
- $M_s$
- $U_t$
- $M_k$
- $M$
- $M=M_s-M_k,\qquad n=U_t/k_t,\qquad k_t=0{,}02\,\mathrm{V/(min^{-1})}$
- $P_p=U_a I_a,\qquad P=M\pi n/30,\qquad \eta=P/P_p$

## Statická nastavení vstupů

- `type="range" min="0" max="100" step="1" value="0" id="shield"`
- `id="ua" type="range" min="0" max="200" step="1" value="0"`
- `id="uaNumber" type="number" min="0" max="200" step="1" value="0"`
- `id="ib" type="range" min="0" max="0.8" step="0.01" value="0"`
- `id="ibNumber" type="number" min="0" max="0.8" step="0.01" value="0"`
- `id="load" type="range" min="0" max="100" step="0.1" value="0"`
- `id="loadNumber" type="number" min="0" max="100" step="0.1" value="0"`

## Odkazy stránky

- https://www.worldradiohistory.com/Archive-Courses/Coyne-Applied-Practical-Electricity-1946/Coyne-Vol-5-Armatures.pdf#page=75
- https://www.electricalpartmanuals.com/part_manuals/pdf/motorControl/Westinghouse/Motors/IB5207.pdf#page=19
- https://www.ew.tu-darmstadt.de/media/ew/rd/ew_alte_lv/lv_emd/EMD_10.pdf#page=12
- https://orangefreesounds.com/large-industrial-fan-running-industrial-noise-sound-effect-loop-free-wav/
- https://creativecommons.org/licenses/by/4.0/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/direct-current/mereni-model.js — fit, fitted, evaluate, reference, coefficients, generator, idleMoment, rotationalLoss, drag, equilibrium, settings, at, drive, advance

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
