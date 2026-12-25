# Vektorové pole

Rozpracováno · Porovnejte pole nabitého válce a vodiče s proudem. Pohybujte sondou, měřte tok a sledujte otáčení kola.

ID `mat-vektorove-pole` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Táhni sondu od osy nabitého válce ven. Na povrchu dosáhne velikost pole maxima.
- Přepni na vodič a přesuň kolo za jeho povrch. Které kružnice stále obepínají proud?

## Princip a omezení podle výkladu

- Tok určuje normálová složka vektoru, křivkový integrál tečná složka.
- Divergence měří místní přebytek odtoku nad přítokem. Rotace charakterizuje místní vírovost pole.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Základní pojmy a zákony teorie elektromagnetického pole, s. 6–7, oddíl 1.3.4. J. Kotlan, TEL1, Elektrostatické a proudové pole, s. 9–11, a Magnetické pole proudové, s. 2.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/cviceni/ovladani.js
- versions/vyvoj/m_files/vector-field/index.html
- versions/vyvoj/m_files/vector-field/style.css

## Stránka aparatury

- versions/vyvoj/m_files/vector-field/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/maxwell/style.css
- versions/vyvoj/m_files/vector-field/app.js
- versions/vyvoj/m_files/vector-field/model.js
- versions/vyvoj/m_files/vector-field/style.css

## Testy odkazující na ID

- tools/test-progressive.cjs
- tools/test-vector-field.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- mat-diferencial
- em24-maxwell

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="gain" type="range" min="0" max="1.5" step=".01" value="1"`
- `id="size" type="range" min=".25" max="2.1" step=".01"`
- `id="angle" type="range" min="-180" max="180" step="1"`
- `id="arrows" type="checkbox"`
- `id="lines" type="checkbox"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/vector-field/model.js — field, local, sample, overlap

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
