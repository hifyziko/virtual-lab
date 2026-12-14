# Zkratový proud transformátoru

Proud po zapnutí tvoří ustálená střídavá složka a doznívající stejnosměrná složka.

ID `tr08-zkratovy-proud` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Ručním časovým odečtem porovnávejte okamžitý proud s obálkami.
- Měňte okamžik vzniku zkratu a odpor s indukčností; sledujte první špičku.

## Princip a omezení podle výkladu

- Proud po zapnutí tvoří ustálená střídavá složka a doznívající stejnosměrná složka.
- Velká první špička není totéž co efektivní ustálený zkratový proud. Odpor určuje rychlost zániku nesymetrie.

## Vztah ve výkladu

\tau=\frac{L}{R}

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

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
- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr09-mereni
- tr05-rozptylova-reaktance
- 11-transformator

## Sazba ve zdrojové stránce

- $S_n$
- $U_{2n}$
- $u_k$
- $X/R$
- $\alpha$
- $R_k=R'_1+R_2$
- $X_k=X'_{1\sigma}+X_{2\sigma}$
- $L_\sigma=X_k/\omega$
- $i(t)=\sqrt2 I_k\sin(\omega t+\alpha_k-\varphi)+i_{\mathrm{DC}}(t)$
- $i_{\mathrm{DC}}(t)=-\sqrt2 I_k\sin(\alpha_k-\varphi)e^{-t/\tau}$
- $i_{\pm}(t)=i_{\mathrm{DC}}(t)\pm\sqrt2 I_k$
- $I_k=\frac{U_{2n}}{\sqrt3\sqrt{R_k^2+X_k^2}},\quad \tau=\frac{L_\sigma}{R_k}$
- $\varphi=\arctan(X_k/R_k),\quad \omega=2\pi f$
- $\alpha_A=\alpha,\quad \alpha_B=\alpha-120^\circ,\quad \alpha_C=\alpha-240^\circ$

## Statická nastavení vstupů

- `id="sn" type="range" min="100" max="2000" step="10" value="630"`
- `id="un" type="range" min="230" max="690" step="10" value="400"`
- `id="uk" type="range" min="3" max="12" step="0.1" value="6"`
- `id="xr" type="range" min="0.5" max="30" step="0.1" value="25"`
- `id="alpha" type="range" min="0" max="360" step="0.1" value="357.7"`
- `type="hidden" id="currentScale" value="0"`
- `type="hidden" id="voltageScale" value="0"`
- `id="timeMs" type="hidden" value="400"`
- `id="showAc" type="checkbox"`
- `id="showDc" type="checkbox"`
- `id="showEnv" type="checkbox"`
- `id="cursor" type="range" min="-20" max="100" step=".1" value="10"`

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
