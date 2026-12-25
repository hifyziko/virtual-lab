# Princip asynchronního motoru

Proud v rotoru vzniká díky relativnímu pohybu vůči poli.

ID `am01-princip` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnejte stojící rotor s rotorem blízko rychlosti pole.
- Při stejném skluzu změňte odpor klece. Potom nastavte synchronní otáčky a porovnejte magnetická napětí a spřažené toky.

## Princip a omezení podle výkladu

- Proud v rotoru vzniká díky relativnímu pohybu vůči poli.
- Při přesně synchronní rychlosti ideální základní vlna neindukuje rotorový proud, a proto nevytváří asynchronní moment.

## Vztah ve výkladu

s=\frac{n_s-n}{n_s}

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 6.2–6.5 a 6.7 (skluz, moment a odpor rotoru).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/machine-construction-links.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js

## Stránka aparatury

- versions/vyvoj/m_files/Web/induction/princip.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- am02-momentova-charakteristika
- 10-asynchronni

## Sazba ve zdrojové stránce

- $\omega_1$
- $\omega_r$
- $\omega_2$
- $\omega_1=\omega_r+\omega_2$
- $n_s$
- $n$
- $n_s-n$
- $s$
- $f_2$
- $100\,\%$
- $\omega_1=2\pi f_1\quad(p=1)$
- $\omega_2=\omega_1-\omega_r=s\omega_1$
- $f_2=|\omega_2|/(2\pi)$
- $n_s=60f_1/p$
- $s=(n_s-n)/n_s$
- $f_2=|s|f_1$
- $\mathbf F=i\,\mathbf l\times\mathbf B$
- $\mathbf{F}_s$
- $\mathbf{F}_r$
- $s=1-n/n_s$
- $k^2=0{,}9$
- $\delta_{\Psi}$
- $r=0{,}1$
- $50\,\mathrm{Hz}$
- $45^{\circ}$
- $M_z/M_b\approx0{,}275$

## Statická nastavení vstupů

- `id="slipControl" type="range" min="0" max="100" step="0.1" value="20"`
- `id="speed" type="range" min="0" max="100" step="0.1" value="80"`
- `id="frequency" type="range" min="0" max="60" step="1" value="50"`
- `id="resistance" type="range" min="0" max="1" step=".005" value=".5"`
- `type="checkbox" id="currents"`
- `type="checkbox" id="forces"`
- `type="checkbox" id="trackBar"`

## Odkazy stránky

- https://orcid.org/0000-0003-2378-8059

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Asynchronní motor (princip + točivé magnetické pole) https://www.youtube.com/watch?v=7RcME07VY_E

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
