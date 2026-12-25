# COMPASS-U

Sestavení celého tokamaku, průlet vnitřní sestavou a plánované parametry pražského zařízení.

ID `fu10-compass` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Spusť sestavení celého tokamaku a posuvníkem prohlédni jednotlivé etapy.
- Přepni na vnitřní sestavu a sleduj průlet kamerou.

## Princip a omezení podle výkladu

- Vedle videa jsou plánované návrhové hodnoty zařízení, nikoli výsledky měření.
- Přílety dílů a pohyb kamery jsou názorná stylizace; drobné konstrukční detaily jsou zjednodušené.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

ÚFP AV ČR: Tokamak overview, Main design parameters a Heating power; ověřeno 19. 11. 2026. Montáž: Jan Klíma, CU_DOC_TokamakAssembly, snímky 11–82.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/kontrola.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/compass-u/index.html
- versions/vyvoj/m_files/fusion/compass-u/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/compass-u/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/compass-u/app.js
- versions/vyvoj/m_files/fusion/compass-u/data.js
- versions/vyvoj/m_files/fusion/compass-u/layout.js
- versions/vyvoj/m_files/fusion/compass-u/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu09-princip
- fu06-divertor

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="seek" type="range" min="0" max="1000" value="0" step="1"`

## Odkazy stránky

- https://www.ipp.cas.cz/Compass_U/overview/

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Po otevření modulu se sestavení celého tokamaku začne přehrávat automaticky. Sleduj základnu, nosné konstrukce, cívky, vnitřní sestavu a vnější plášť. Tlačítkem „Pozastavit“ pohyb zastavíš. Posuvníkem vybereš okamžik a tlačítky pod videem přejdeš na vybranou část montáže.
- V animaci „Vnitřek a průlet“ uvidíš vakuovou nádobu, ochranné prvky první stěny a divertor zblízka. Kamera je předem vedená; myší se přesouvá čas, nikoli pohled.
- Tabulka uvádí plánované návrhové hodnoty.  je velikost toroidálního magnetického pole,  proud plazmatem,  hlavní poloměr a  vedlejší poloměr. Prodloužení  a triangularita  popisují tvar průřezu plazmatu. Uvedená doba je délka ustálené části výboje; delší pulzy vyžadují nižší parametry.
- NBI znamená ohřev vstřikováním neutrálního svazku. ECRH je elektronový cyklotronní rezonanční ohřev. Přepínač ukazuje počáteční fázi a plánované pozdější rozšíření; jejich výkony nejsou současně dosaženým provozním stavem.
- Animace slouží k názornému představení sestavy. Přílety dílů a oblet kamery jsou režijní stylizace. Vnitřní sestava se usazuje před odkrytím již umístěné nádoby, aby byla viditelná. Kovové odstíny a odlesky jsou výtvarná úprava, nikoli přesná specifikace slitin.
- ÚFP AV ČR: Tokamak overview, oddíly Main design parameters, Heating power a Plasma facing components; ověřeno 19. 11. 2026. Rozhodující je tento aktuální přehled; starší prezentace uvádějí jiné etapy rozšíření ohřevu.
- Pořadí montáže: Jan Klíma, CU_DOC_TokamakAssembly, snímky 11–82; předmontáž a doprava vnitřní sestavy na snímcích 45–50. Konstrukční podklady COMPASS-U jsou použity pro zjednodušenou vizualizaci.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
