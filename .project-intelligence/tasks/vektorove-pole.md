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

## Lokální revize výuky
Šest karet s předpovědí a ověřením měřením. Pojem cirkulace je doložen v Úvodu na s. 7, v nabídce je použit popis Křivkový integrál. Zřídlovost a vírovost podle oddílu 1.3.4. Doplněny podklady FEL ČVUT MG/18 a FS ČVUT Zákony pro řešení proudění tekutin s. 4. Zadání a odezvy jsou vlastní didaktická úprava. U Stokesovy a Gaussovy věty porovnat numerickou integraci na hranici s analytickým obsahem průniku průřezů. Ověřeno otočení orientace křivky při nezměněném poli, test-vector-field a předpovědi obou výsledků na všech šesti kartách v Chromiu a WebKitu při 390 a 1366 px. Bez nového pokynu neposílat na GitHub.
První úloha specifikuje dlouhý plný dielektrický válec s rovnoměrným objemovým nábojem (Kotlan, s. 10–11, varianta b). Materiálová třída je dielektrikum, konkrétní látku model nevyžaduje. Ve výkladu odlišit vodivý válec v elektrostatické rovnováze.
Šipky se kotví patou ve vzorkovacím bodě, také na integrační křivce a ploše. Výběr ze tří odpovědí se vyhodnotí až po provedení pokusu. Poloměr zdroje a je jednotkový, vzdálenost sondy r a poloměr integrační oblasti R mají různý význam. Měří se magnetický indukční tok orientovanou plochou bez vinutí.
Čitelnost zadání: zarovnání vlevo, širší panel a dvě řady volby pole na PC. Všechny úlohy včetně odpovědí a výkladu ověřeny na sestavení Pages, Chromium a WebKit, 1366 a 390 px, bez přesahu panelu.
Poslední úprava nahrazuje dvoukrokové vyhodnocení. Volba odpovědi provede pokus rovnou. Přichytávání všech tří posuvníků, šipkové jemné kroky a panel šířky 490 px ověřeny v Chromiu a WebKitu včetně emulace telefonu a všech úloh.

Rozdělení výkladu a cvičení schváleno. index.html#mat-vektorove-pole slouží volnému pokusu, cviceni.html otevírá index.html?cviceni=1#mat-vektorove-pole přes stejný vložený modul. Sedm úloh má předvolená pole a polohy, volba ukáže výpočet a vysvětlení. Výsledky se ukládají do místního úložiště, je-li dostupné. Cvičení je samostatná karta mimo původních osm témat suite. Ověřeno sestavení, test-vector-field, test-exercises (původní sada), shoda telefonní kopie a zvlášť přechod z galerie, všech sedm zadání a obě odpovědní větve i přichytávání ve výkladu v Chromium/WebKit 1366 a 390 px. Na telefonu delší zadání vyžaduje odrolování. Bez push.
Obě části označené Rozpracováno. Odkazy Výklad a Cvičení přenášejí téma (tema=1 až 7), nikoli jednotlivá nastavení. Před odpovědí dostupné přesuny, posuvníky a odečty, vyhodnocení obnoví parametry zadání. Ověřeno tažení, šipky, obousměrné přechody včetně Stokese, odpovědi v Chromiu a WebKitu na 1366 a 390 px, po zkrácení Zpět také snímky mobilní hlavičky, sestavení, telefonní shoda a testy modelu a cvičení.
Dielektrický válec používá pouze objemovou hustotu volného náboje ρ. Pro a=1 je odečet ρ=2g, odpovídá divergenci uvnitř. Ověřen test modelu, sestavení, cvičení, telefonní shoda, popisek a výklad v Chromium/WebKit při 390 a 1366 px.
