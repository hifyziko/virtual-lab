# Ztráty vířivými proudy

Proměnný tok indukuje uzavřené proudy i v samotném vodivém železe.

ID `mag04-virive-proudy` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte proudové smyčky v plném a děleném jádře.
- Měňte frekvenci a sledujte velikost ztrát.

## Princip a omezení podle výkladu

- Proměnný tok indukuje uzavřené proudy i v samotném vodivém železe.
- Izolované plechy omezují proudové cesty. Neodstraňují hysterezní ztráty; jde o dva různé mechanismy.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Bartoš: Teorie elektrických strojů, str. 6–7 (magnetický obvod a tokové vazby); Fitzgerald: Electric Machinery, kap. 1.2–1.4 (materiály a střídavé buzení).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/foundation-window-layout.css
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/schema-preview.js
- versions/vyvoj/m_files/Web/unify-module-presentation.cjs

## Stránka aparatury

- versions/vyvoj/m_files/H7_virive_proudy_3D_popisky_BE.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mag03-hysterezni-ztraty
- hf-skin-proximity

## Sazba ve zdrojové stránce

- $N$
- $f$
- $\hat B$
- $B(t)$
- $\Phi(t)$
- $i(t)$
- $\mathrm dB/\mathrm dt$
- $\color{#254fe1}{\Phi(t)}$
- $\color{#c34d32}{i_{\mathrm v}(t)}$
- $D=1{,}6\,\mathrm{mm}$
- $\rho_e=4{,}7\times10^{-7}\,\Omega\,\mathrm m$
- $\mathbf B$
- $\mathbf E$
- $\displaystyle \oint_\Gamma\mathbf E\cdot\mathrm d\mathbf l=-\frac{\mathrm d\Phi}{\mathrm dt}$
- $\displaystyle p_v=\frac{\pi^2}{6\rho_e}\,f^2\hat B^{\,2}d^2$
- $p_v$
- $d=D/N$
- $d^2$
- $\displaystyle \frac{p_{v,N}}{p_{v,1}}=\frac{1}{N^2}$

## Statická nastavení vstupů

- `type="range" id="sheets" min="1" max="16" step="1" value="8"`
- `type="range" id="frequency" min="10" max="400" step="10" value="50"`
- `type="range" id="amplitude" min="0.2" max="1.8" step="0.1" value="1.2"`

## Odkazy stránky

- https://uu.diva-portal.org/smash/get/diva2%3A1742620/FULLTEXT01.pdf

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
