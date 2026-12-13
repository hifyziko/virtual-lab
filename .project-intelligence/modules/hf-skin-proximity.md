# Skin a proximity efekt

Skin efekt souvisí s vlastním proměnným polem, proximity efekt s polem okolních vodičů.

ID `hf-skin-proximity` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvyšujte frekvenci a porovnávejte rozložení proudu uvnitř vodičů.
- Porovnejte samostatný vodič se soustavou blízkých vodičů.

## Princip a omezení podle výkladu

- Skin efekt souvisí s vlastním proměnným polem, proximity efekt s polem okolních vodičů.
- Nerovnoměrné rozložení proudu zvyšuje střídavý odpor a ztráty. Hloubka vniku je měřítko útlumu, nikoli ostrá hranice vedení.

## Vztah ve výkladu

\delta=\sqrt{\frac{2\rho}{\omega\mu}}

## Odborný podklad

Vlastní analytické jádro HF1/HF2; předpoklady a ověření v hf-core/README.md a hf-core/HLASENI_OVERENI.md.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/foundation-window-layout.css
- versions/vyvoj/m_files/Web/induction/momentova-charakteristika.html
- versions/vyvoj/m_files/Web/induction/torque-skin-preview.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/range-stops.js
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/schema-preview.js

## Stránka aparatury

- versions/vyvoj/m_files/HF1_HF2_skinefekt a proximitiefekt.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-module-guide.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mag04-virive-proudy
- tr05-rozptylova-reaktance

## Sazba ve zdrojové stránce

- $\delta=\sqrt{\frac{2}{\omega\mu\sigma}}$
- $J=J_0+J_{\mathrm{ind}},\qquad J_0=\frac{I}{S}$
- $\nabla\times\mathbf E=-\frac{\partial\mathbf B}{\partial t}$
- $\nabla\times\mathbf H=\mathbf J$
- $\mathbf J=\sigma\mathbf E$
- $\mathbf B=\mu\mathbf H$
- $\nabla\times\mathbf J=-\sigma\frac{\partial\mathbf B}{\partial t}$
- $\nabla^2\mathbf J=j\omega\mu\sigma\mathbf J$
- $\omega=2\pi f,\quad\mu=\mu_0\mu_r$
- $J(d)\approx J_s\,e^{-d/\delta}\,e^{-j d/\delta}$
- $P'=\int_S\frac{|J|^2}{\sigma}\,\mathrm dS,\qquad R'_{AC}=\frac{P'}{I_{RMS}^{\,2}}$
- $\mathbf J=\gamma\mathbf E$

## Statická nastavení vstupů

- `type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"`
- `id="instantCtl" type="checkbox"`
- `id="decomposeCtl" type="checkbox"`
- `id="phaseCtl" type="range" min="0" max="360" step="1" value="0"`
- `id="mx-phase" type="range" min="0" max="360" step="1" value="0"`
- `id="mx-rows" type="number" min="1" max="6" step="1" value="3"`
- `id="mx-cols" type="number" min="1" max="6" step="1" value="3"`
- `id="mx-radius" type="number" min="0.05" step="any" value="1"`
- `id="mx-width" type="number" min="0.05" step="any" value="2"`
- `id="mx-height" type="number" min="0.05" step="any" value="1"`
- `id="mx-gap-x" type="number" min="0.01" step="any" value="1"`
- `id="mx-gap-y" type="number" min="0.01" step="any" value="1"`
- `id="mx-frequency-slider" type="range" min="0" max="1000" step="1" value="500"`
- `id="mx-frequency" type="number" min="0" max="1000000" step="any" value="1000"`
- `id="mx-cut" type="range" min="-5" max="5" step="0.01" value="0"`
- `id="mx-decompose" type="checkbox"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Skin efekt: Co se děje uvnitř vodiče? https://www.youtube.com/watch?v=Ih4qNOzUVRg

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
