# Efektivní hodnota

Od okamžitého výkonu přes energii za periodu ke stejnému ohřevu.

ID `em19-hodnoty` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Projděte jednu periodu sinusovky a sledujte růst vybarvených ploch.
- Měňte stejnosměrný zdroj, dokud nebude energie za periodu v obou případech stejná.

## Princip a omezení podle výkladu

- U sinusovky se kladná a záporná plocha pod napětím vyruší. Obě půlvlny přitom ohřívají rezistor.
- Efektivní hodnota odpovídá stejnosměrnému zdroji, který předá témuž rezistoru za periodu stejnou energii.

## Vztah ve výkladu

U=\sqrt{\frac1T\int_0^T u^2(t)\,\mathrm dt}

## Odborný podklad

Hi! Fyziko, autorský scénář o tepelném účinku střídavého proudu (RLC_voice_R1).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/relativity/index.html
- versions/vyvoj/m_files/teorie/hodnoty.html
- versions/vyvoj/m_files/teorie/lesson.js
- versions/vyvoj/m_files/teorie/style.css

## Stránka aparatury

- versions/vyvoj/m_files/teorie/hodnoty.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/fazor-model.js
- versions/vyvoj/m_files/teorie/lesson.js
- versions/vyvoj/m_files/teorie/style.css

## Testy odkazující na ID

- tools/test-mathematics-browser.cjs
- tools/test-phasors.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em18-vykon

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="alpha" type="range" min="0" max="180" value="90"`
- `id="cursor" type="range" min="0" max="100" value="100"`
- `id="samples" type="range" min="1" max="256" step="1" value="12"`
- `id="bin" type="range" min="1" max="12" value="3"`
- `id="dc" type="range" min="0" max="1000" value="500"`

## Odkazy stránky

- https://www.youtube.com/watch?v=qg5NEnb1tIY

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/teorie/fazor-model.js — operation, signals, createPhasorDrawing, handleMarker, sizeAxisCaptions, axisCaption, arrow, axes, arc, planeForms, construct, createWaveDrawing, wavePoints, legendItem, shadeWaveTrace

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Efektivní hodnota: Jak ji počítat z hlavy! https://www.youtube.com/watch?v=qg5NEnb1tIY

## Podrobný výklad ze společného dialogu stránky

- Hi! Fyziko – Efektivní hodnota: Jak ji počítat z hlavy!

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
