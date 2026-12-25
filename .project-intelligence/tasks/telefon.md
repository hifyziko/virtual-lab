# Telefon jako součást projektu

Rozhodnutí 13. 12. 2026 platí pro další vývoj na všech počítačích. Řiď se [pravidly telefonu](../../tools/telefon/README.md). Přenášej celý adresář tools/telefon společně se zdroji projektu. Jediným podkladem je versions/aktualni/web, samostatný výstup je versions/telefon/web. Místní galerii vytvářej v versions/telefon/snimky pod stálými názvy prehled.html a opravené.html.

Nabídka odpovídá odkazům originálu 1:1. Zohledni i samostatný odkaz na galerii částic a rozlišuj varianty cvičení od dalších karet. Nepřipojené moduly hlásit k rozhodnutí, nepřidávat do nabídky nebo galerie. Uživatel schválil odstranění nepřímého měniče kmitočtu a pulzního usměrňovače. Zbývá sedm měničů. V oddělené složce stridac je třífázový napěťový střídač, šest dalších pokusů sdílí menice.

Vykreslení zachovává srozumitelnost, původní názvy, jednotky i reakci na změnu. Nejdříve schéma, potom grafy. Při nedostatku místa ubrat vedlejší údaje. Vysvětlení patří do výkladu. Na telefonu pouze svislé posouvání, hlavička bez překryvu. Ověřit i režimy, které se ukážou až po interakci. Vizuálně zkontrolovat čísla na koncích os a nadpisy uvnitř obrázků. Při opakování přepsat pouze vytvořené snímky. Kontroluj shodu sestavení a odkazy, skutečné změny po dotyku a geometrii PC samostatně.

## Ověřeno 13. 12. 2026

Sestavení z 10.52.24 SEČ má 465 souborů použitých v kopii. Chrome v emulaci 360 × 800 i 390 × 844 ověřil šest oblastí, 97 pokusů, 8 cvičení a tři rozcestníky. Vstup se změnil u 105 interaktivních položek na obou šířkách. U některých modulů bylo třeba po zatížení počítače opakovat dotyk jednotlivě. Na šířku prošlo 21 vstupů a 10 návratů po otočení. Dalších 16 případů má podrobné zkoušky. Galerie má 788 ověřených odkazů, výběr oprav 8 pokusů po dvou snímcích.

Porovnání PC při 1536 × 864 a 2560 × 1440 mělo shodnou geometrii v 52 případech z 52, shodný rastr v 37. Rozdíly viz lokální snimky/vysledky.json. Test scény, výkladu i ovládání sedmi měničů prošel v obou rozlišeních. U PWM při referenci 50 % ověřeno 81,25 V pro půlmůstek a 162,5 V pro H-můstek. Emulace nenahrazuje fyzický přístroj.

## Veřejný web a Safari

13. 12. 2026 měl nasazený web po commitu 120b83d jen původní desktopové styly. Publikační sestavení musí při tvorbě vstupních HTML připojit společnou vrstvu z tools/telefon. Totéž platí pro samostatné matematické vstupy. Nad výstupem tools/project/prepare-web.cjs přes HTTP prošlo ve WebKitu deset vzorků na 390 × 844 i 844 × 390 a pět v Chromiu s emulací Androidu. Ověřen dotyk u diodového usměrňovače, číslo a průběh se změnily. Pro WebKit vykresluj KaTeX osciloskopu nad grafem v souřadnicích SVG. Na PC shoda geometrie čtyř vzorků na 1536 × 864 i 2560 × 1440. Ve WebKitu Windows zůstává varování o nedostupném výpočtu pole u Od drážek k MMF, které se zobrazilo i ve velkém okně. Fyzický telefon nebyl použit.

## Hlavičky a značky ventilů

Společný první řádek návrat, název, Výklad ověřen u dvanácti pokusů a cvičení v emulaci WebKitu i Chromia při šířkách 360, 390 a 844. Volby režimů a transport patří na další řádek. Výklad se otevřel dotykem u vybraných zástupců. Při dotyku režimů Skin a proximity efekt se změnil jejich obsah. U Diodových usměrňovačů ověřen posuvník, sousední odečet a otevření Kanálů. Geometrie čtyř vzorků na PC souhlasila s původním rozložením při 1536 × 864 i 2560 × 1440.

Porovnání značek ventilů obsahuje 19 dostupných nastavení sedmi měničů v šesti zobrazeních. V telefonních náhledech šířek 360 a 390 v obou prohlížečích po opravě kontrola nezjistila ořez značek ventilů, překryvy jmen ani průnik s hranami výkresu. Na PC dosahují obdélníky spodních popisů třífázového střídače k hranici podbarvení. U ostatních měničů takový případ zjištěn nebyl. Nejhustší pomocné odečty napětí nejsou součástí tohoto měření. Snímky jsou v místní galerii porovnani-ventilu.html.

## Překryvy grafů a svislý dotyk

U Ztrát vířivými proudy měl vnořený obal průběhu výšku 15 px, přestože graf potřeboval 107 px. Po úpravě má obal 167 px a další karta začíná s odstupem. Stejnou závadu s výškou kontejneru pokryla společná úprava také u Hystereze, Ztrát hysterezí, Transformačního indukovaného napětí a PMSM. Geometrická kontrola otevřela všech 97 pokusů ve WebKitu při 390 px a v Chromu při 360 px. Vizuální ověření popisků proběhlo na vybraných snímcích. Geometrie šesti dotčených pokusů na PC souhlasila v obou rozlišeních 1536 × 864 a 2560 × 1440.

V testu s dotykem v Chromu se posun stránky ověřil nad kotvou, scénou BLDC, grafem náhradního schématu stejnosměrného motoru a dvěma osciloskopy měničů. Při svislém tahu zůstal odečet stejný. Vodorovný tah otočil kotvu a klepnutí do grafu náhradního schématu změnilo pracovní bod. Ve WebKitu i Chromu změnil dotyk počet plechů z 8 na 13 a měrné ztráty z 0,066 na 0,025 W/kg. Fyzický telefon k ověření nebyl použit.


## Společný svislý posuvník (25. 12. 2026)

Uživatel hlásí, že na telefonu nemůže posouvat moduly a chybí posuvník. U sm01-princip se svislé gesto na interaktivním SVG skutečně nepohnulo (touch-action:none); některé vložené dokumenty navíc skrývaly nativní posuvník. Oprava v tools/telefon/telefon.js a připojení v pripravit.cjs: společný 18px pruh, viditelný úchyt se skutečnou polohou, vlastní dotyková obsluha, bez potlačení 3D gest. Původní zdroje modulů a modely zůstaly beze změny. Pokus sm01-princip: dotykovým tahem dosaženo 995/995 px; po otočení 844×390 a návratu na 390×844 se posuvník obnovil. U diodového usměrňovače byly po změně posuvníku nadále funkční vstupy v Chromiu i WebKitu. Lokální soubor mat-derivace má jediný posuvník ve vnořené izolované stránce; dosaženo 199/199 px (Chromium), 202/202 px (WebKit). Čtyři vzorky na 1366×620 a 1920×1080 měly shodnou geometrii před a po změně. Veřejný web nebyl změněn.


Výsledek: 120/120 vstupů (106 modulů, 9 cvičení, rozcestník cvičení a 4 samostatné teorie) na 390×844 v Chromium i WebKitu; dalších 9/9 na 360×800 v Chromium, 9/9 na 844×390 ve WebKitu. Všechny měřené dokumenty bez horizontálního přesahu, bez posuvníku tam, kde celý obsah skutečně vejde. Ojedinělé varování ResizeObserver ve WebKitu u matematických scén a Lawsonova kritéria, nebrání posuvu. Standardní kontrola projektu node tools/project/check.cjs --lesson-browser s PLAYWRIGHT_CHANNEL=msedge prošla.

Uživatel doplnil závadu SM12 (Fázování). Na aktuálním veřejném webu při prvním načtení naměřen --ink-dense 46,294 px, při skutečném gain=1; po opětovném překreslení se velikost vrací na 11 px. Telefonní adaptace zafixovala skutečnou velikost legend a os, projektuje KaTeX ve WebKitu v CSS souřadnicích. Nuceně chybná hodnota 80 px: v obou prohlížečích 11 px, ve WebKitu zobrazená výška přibližně 14 px, správné tři průběhy po posunu na 0,120 s na 360×640, 390×700 i 844×390. Značky S/J při natočení na 90° sledují zdrojové souřadnice s odchylkou pod 0,01 px. Fyzický iPhone nebyl přímo k dispozici. Bez push.
