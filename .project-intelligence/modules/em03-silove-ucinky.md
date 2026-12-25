# Silové účinky mezi vodiči

U rovnoběžných vodičů se stejně orientované proudy přitahují a opačně orientované odpuzují.

ID `em03-silove-ucinky` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Obracejte směr proudu v jednom vodiči a porovnávejte směr sil.
- Měňte vzdálenost vodičů a sledujte sílu i tvar pole.

## Princip a omezení podle výkladu

- U rovnoběžných vodičů se stejně orientované proudy přitahují a opačně orientované odpuzují.
- Síla působí i bez pohybu. Mechanický výkon ale vyžaduje pohyb ve směru její složky.

## Vztah ve výkladu

p_{\mathrm{mech}}=\mathbf F\cdot\mathbf v

## Odborný podklad

Chmelík: kap. 33–34, tištěné str. 110 a 113 (napěťová a pohybová rovnice); Fitzgerald: Electric Machinery, kap. 3 (síla, moment a energetická bilance).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/foundation-window-layout.css
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/cviceni/vodice.js

## Stránka aparatury

- versions/vyvoj/m_files/EM03_silove_ucinky_vodicu.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em04-premena
- dc01-princip

## Sazba ve zdrojové stránce

- $\frac{\mathbf F_i}{l}=I_i\,\mathbf e_z\times\mathbf B_{\mathrm{ext},i}$
- $\frac{F_{ij}}{l}=\frac{\mu_0|I_iI_j|}{2\pi d_{ij}}$
- $B(r)=\frac{\mu_0 I}{2\pi}\begin{cases}r/a^2,&r\le a\\1/r,&r>a\end{cases}$

## Statická nastavení vstupů

- `type="checkbox" id="showMap"`
- `type="checkbox" id="components"`
- `type="checkbox"`
- `id="current${i}" type="range" min="-100" max="100" step="1" value="${w.I}"`
- `id="radius${i}" type="range" min="2" max="7" step=".25" value="${w.r*1000}"`
- `id="xSlider${i}" type="range" step="0.25"`
- `id="ySlider${i}" type="range" step="0.25"`
- `id="${axis}${i}" type="number" step="0.25"`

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
