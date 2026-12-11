# Příčná magnetizační větev

Magnetizační proud vytváří tok. Činná složka proudu naprázdno kryje zejména ztráty v železe.

ID `tr04-pricna-vetev` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Posuňte ovladač od ideálního ke skutečnému jádru a sledujte, jak konečná permeabilita zvyšuje potřebné magnetické napětí a proud naprázdno.
- Přidejte odporovou zátěž a sledujte, jak se v náhradním schématu objeví proud sekundáru.

## Princip a omezení podle výkladu

- Magnetizační proud vytváří tok. Činná složka proudu naprázdno kryje zejména ztráty v železe.
- Lineární náhradní větev je aproximace pracovního bodu; sama nevystihuje hysterezi ani proudové špičky při nasycení.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

- tools/module-guide-data.js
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
- versions/vyvoj/m_files/Web/transformator/lesson-frame.js
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/schema-preview.js
- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Stránka aparatury

- versions/vyvoj/m_files/HiFyziko_TR04_pricna_vetev_v8.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr02-magnetizacni
- mag03-hysterezni-ztraty

## Sazba ve zdrojové stránce

- $u_2(t)$
- $R_z$
- $\overline I_2$
- $\overline I_1$
- $\overline U_1$
- $\overline I_2^{\prime}$
- $\overline I_\mu$
- $jX_\mu$
- $\overline U_{i1}$
- $\overline U_2$
- $\omega t$

## Statická nastavení vstupů

- `type="range" min="0" max="100" value="0" step="0.1" id="muSlider"`
- `type="range" min="0" max="100" value="0" step="1" id="loadSlider"`
- `id="phase" type="range" min="0" max="360" step="1" value="60"`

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
