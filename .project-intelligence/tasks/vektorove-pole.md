# Vektorové pole před Maxwellovými rovnicemi

Místní vývoj v Teoretické elektrotechnice za totálním diferenciálem, odkaz #mat-vektorove-pole. Na GitHub odeslány pouze Maxwellovy rovnice a zdroje relativity mimo nabídku (c3d3545, 15e5b30).

## Ověřené místní podklady TELka

- Uvod+ELMP.pdf, s. 6–7, vztahy (1.12) až (1.16), oddíl 1.3.4. Průchod pole orientovanou plochou, cirkulace, vírovost a zřídlovost.
- J. Kotlan, Elstat. a proudové pole (cv. TEL1, 13. 10. 2020), s. 9–11, obr. 4.23 a 4.24b. V dielektrickém válci s rovnoměrným objemovým nábojem roste D lineárně s poloměrem. Vně klesá nepřímo úměrně vzdálenosti od osy.
- J. Kotlan, Mag. pole proudové – PŘÍKLADY, s. 2, válcový vodič se stálým rovnoměrně rozloženým proudem. Pro H platí obdobný průběh, směr je tečný.
- Zkontrolovány obrazové stránky. Soukromé skeny ponechat mimo Git a web. Nefunkční odkaz na Courseware byl z výkladu odstraněn.

## Pokus

Nejdřív táhnout sondu od osy válce přes povrch, přepnout na vodič a porovnat graf i směr vektoru. V homogenním poli otočit plochu a sledovat zánik pásu. Zvětšit kružnici tak, aby obepnula celý proud, potom ji posunout stranou. Zopakovat s nábojem. Sonda měří místní hodnotu i tam, kde kružnice ještě protíná zdroj. Vně vodiče se kolo zastaví. Na rozhraní jsou různé jednostranné derivace. Model používá jednotkový poloměr a hloubku. Srovnávací pole, pohyblivá měřicí kružnice a kolo jsou názorná rozšíření.

## Kontrola

Sestavení a shoda telefonu prošly. Test tools/test-vector-field.cjs ověřuje projekce, Gaussovu a Stokesovu větu, znaménka, mezní hodnoty a překryv dvou kruhů. Místní výstup prepare-web a kopie telefonu v Chromiu a WebKitu při šířkách 1366 a 390 px. Vyzkoušeno 5 karet × 7 polí, změna polarity, pohyb sondy klávesnicí, myší a dotykem, natočení plochy, průchod rozhraním, výklad a pohyb kola ve snímcích. Při poloměru 0,65 a soustředných kružnicích vychází 42,25 % proudu. Publikace vyžaduje samostatný pokyn.

## Předání zdrojů bez zveřejnění
Na pokyn Vladimíra je v GitHubu jen samostatný zdroj modulu a test. Pro pokračování otevři versions/vyvoj/m_files/vector-field/index.html, ověř node tools/test-vector-field.cjs. Výše popsané zkoušky integrovaného náhledu proběhly v místním vývoji. Při budoucím schváleném napojení doplň webFiles, tools/build-em-wave.cjs, em-wave-navigation.js, build-progressive-web.cjs, module-guide-data.js, telefon/telefon-pokusy.js, test-progressive.cjs a project/check.cjs. Zařazení za mat-diferencial před em24-maxwell vyžaduje posun čísla Maxwellových rovnic na 04 a aktualizaci projektového indexu.
