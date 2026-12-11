# Princip řízení BLDC

Jak poloha rotoru určuje spínání můstku a proudy vinutí?

ID `dc16-bldc-poloha` · skupina `dc`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Otočte rotorem a sledujte Hallovy sondy. Kroužky označí polohy tří sond ve statoru. Vyplněná značka uvnitř kroužku znamená logickou jedničku. Otáčejte rotorem a v grafu odečtěte, která sonda se přepne.
- Při otáčení sledujte sepnuté tranzistory v můstku, proudovou cestu a graf fázových proudů. Podržte dvojici fází a otočte rotorem. Kód sond se dál mění, sepnutá dvojice zůstává stejná.

## Princip a omezení podle výkladu

- Snímač polohy může poskytovat informaci i při stání. Odhad z pohybového indukovaného napětí potřebuje dostatečnou rychlost.
- Průchod napětí nulou a okamžik další komutace nejsou totožné události. Porovnání hvězdy a trojúhelníku vyžaduje rozlišit fázové a napájecí veličiny.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 22, tištěná str. 81 (princip elektronické komutace); vlastní model řízení BLDC projektu.

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/direct-current/lessons.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js

## Stránka aparatury

V evidenci nedoloženo.

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- dc03-schema
- dc15-bldc

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

V evidenci nedoloženo.

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

- versions/vyvoj/m_files/Web/direct-current/lessons.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
