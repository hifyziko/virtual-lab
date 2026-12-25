# Hysterezní ztráty

Plocha smyčky představuje energii rozptýlenou za cyklus a jednotku objemu.

ID `mag03-hysterezni-ztraty` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte rozsah magnetování a porovnávejte plochu uzavřené smyčky.
- Sledujte rozdíl mezi energií jednoho cyklu a výkonem ztrát.

## Princip a omezení podle výkladu

- Plocha smyčky představuje energii rozptýlenou za cyklus a jednotku objemu.
- Při stejné smyčce více cyklů za sekundu znamená větší ztrátový výkon. Skutečná smyčka se může s frekvencí také měnit.

## Vztah ve výkladu

w_h=\oint H\,\mathrm dB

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

## Stránka aparatury

- versions/vyvoj/m_files/MAG03_hysterezni_ztraty.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mag02-hystereze
- mag04-virive-proudy

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="hardness" type="range" min="0" max="120" value="40" step="1"`
- `id="bm" type="range" min="0.3" max="1.7" value="1.7" step="0.05"`
- `id="frequency" type="range" min="10" max="400" value="50" step="10"`
- `id="volume" type="range" min="0.1" max="5" value="1" step="0.1"`
- `id="showFamily" type="checkbox"`
- `id="phase" type="range" min="0" max="1000" value="0"`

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
