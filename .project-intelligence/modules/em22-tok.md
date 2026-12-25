# Spřažený magnetický tok

Posouvejte a natáčejte tři cívky, měňte jejich proudy a sledujte na mapách snímače, jak se příspěvky ke spřaženému toku sčítají nebo ruší.

ID `em22-tok` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Stiskni Vyrovnaný tok a porovnej mapy jednotlivých zdrojů.
- Obrať proud cívky B a sleduj součet.

## Princip a omezení podle výkladu

- Znaménko určuje směr pole vůči normále snímače.
- Oblasti opačného znaménka se při integraci přes otvor mohou vyrušit.

## Vztah ve výkladu

\Psi_{\mathrm S}=N_{\mathrm S}\int_S\mathbf B\cdot\mathbf n\,\mathrm dS

## Odborný podklad

Bartoš: Teorie elektrických strojů, str. 6–7 (magnetický obvod a tokové vazby); Fitzgerald: Electric Machinery, kap. 1.2–1.4 (materiály a střídavé buzení).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/teorie/style.css
- versions/vyvoj/m_files/teorie/tok.html

## Stránka aparatury

- versions/vyvoj/m_files/teorie/tok.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/style.css
- versions/vyvoj/m_files/teorie/tok.js

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em02-vzajemna-indukcnost
- em01-indukovane-napeti

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="currentA" type="range" min="-5" max="5" step=".1"`
- `id="currentB" type="range" min="-5" max="5" step=".1"`
- `id="currentC" type="range" min="-5" max="5" step=".1"`
- `type="checkbox" id="fieldA"`
- `type="checkbox" id="fieldB"`
- `type="checkbox" id="fieldC"`
- `type="checkbox" id="normal"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Stiskni „Vyrovnaný tok“. Všechny tři cívky vedou proud. Zdroje A a B působí proti sobě. U zdroje C porovnej obě poloviny jeho vlastní mapy. Prohlédni si výslednou mapu. Kterou částí snímače pole vstupuje a kterou vystupuje? Předpověz, co se stane, když obrátíš proud B. Pak to vyzkoušej.
- Kolečkem myši přibliž nebo oddal pole kolem kurzoru. Tažením za bílé pozadí posuň pohled. Tlačítkem „Zobrazit všechny cívky“ vrať celou soustavu do záběru. Nastav proud C vlevo. Tažením za tělo cívku přesuň, tažením za barevný kulatý úchyt ji natoč. Pokus se změnou proudu B vrátit výsledný tok k nule. Zaškrtni zdroje A, B nebo C. V řezu uvidíš siločáry a normálovou složku součtu jejich polí. Čtyři mapy ukazují příspěvky všech napájených cívek a jejich celkový tok.
- Šipka u snímače S určuje kladnou normálu. Pohyblivé hroty sledují směr pole. Vodorovné šipky v otvoru S ukazují normálovou složku magnetické indukce vybraného pole podél průměru snímače. Jejich délka odpovídá velikosti na společné stupnici map. Mapy ukazují otvor z čelního pohledu, přičemž horní strana odpovídá horní straně řezu. Barvy rozlišují oba směry průchodu pole. Všechny čtyři mapy mají společnou stupnici.
- Každý zdroj má 20 soustředných závitů o poloměru 3 cm, snímač 10 závitů o poloměru 4 cm. Počítáme pole tenkých kruhových závitů ve vzduchu podle Biotova–Savartova zákona. Závity jednoho vinutí pokládáme za shodné. Integrací normálové složky magnetické indukce přes otvor získáme tok jedním závitem, vynásobením počtem závitů spřažený tok. Snímačem neprotéká proud.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
