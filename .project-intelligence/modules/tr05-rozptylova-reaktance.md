# Rozptylová reaktance

Rozptyl představuje energii pole, která se neúčastní ideální společné vazby obou vinutí.

ID `tr05-rozptylova-reaktance` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvětšete rozptylovou indukčnost a sledujte, jak roste sériová reaktance. Připojte odporovou zátěž a porovnejte úbytky napětí po objevení proudu sekundáru.
- Porovnejte tok společný oběma vinutím s tokem vázaným pouze na část soustavy.

## Princip a omezení podle výkladu

- Rozptyl představuje energii pole, která se neúčastní ideální společné vazby obou vinutí.
- Rozptylová reaktance způsobuje úbytek napětí a omezuje zkratový proud. Sama ideální reaktance činný výkon nespotřebovává.

## Vztah ve výkladu

X_\sigma=\omega L_\sigma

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

- versions/vyvoj/m_files/TR05_rozptylova_reaktance_navrh.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr03-schema
- tr08-zkratovy-proud

## Sazba ve zdrojové stránce

- $u_2(t)$
- $jX_{\sigma1}$
- $\overline U_{\sigma1}$
- $jX_{\sigma2}$
- $\overline U_{\sigma2}$
- $R_z$
- $\overline I_2$
- $\overline I_1$
- $\overline U_1$
- $\overline I_2^{\prime}$
- $\overline I_\mu$
- $jX_\mu$
- $\overline U_{i1}$
- $\overline U_2$

## Statická nastavení vstupů

- `type="range" min="0" max="100" value="25" step="1" id="muSlider"`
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
