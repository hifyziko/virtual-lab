# Telefonní zobrazení Virtuální laboratoře

Telefonní pravidla, zdroje, příprava a testy jsou součástí společného projektu. Hlavním vstupem je vždy místní sestavení versions/aktualni/web/index.html. Vývoj probíhá ve zdrojích, telefonní kopie versions/telefon/web je obnovitelný výstup. Úpravy telefonního rozložení patří do tools/telefon. Při změně pokusu ověř jeho mobilní podobu i PC. Samostatnou kopii, snímky ani pracovní data neposílej na web.

Výstup GitHub Pages připojuje stejnou telefonní vrstvu pomocí tools/project/prepare-web.cjs. Ověř mobilní rozložení i z této sestavené složky přes HTTP v Chromiu a WebKitu. Široké okno používá původní rozložení. U osciloskopů kontroluj graf po změně vstupu, protože WebKit může HTML popisky uvnitř zmenšeného SVG vykreslit mimo jejich polohu.

U měničů porovnej výřezy stejného zapojení na PC a v obou telefonních prohlížečích. Posuzuj vazbu značky na ventil a odstup od dalších značek, vodičů a šipek. Pro kontrolu kolize porovnej skutečný obdélník vykreslené značky se zdvihy SVG cest a otevři podezřelá místa jako snímek. Těsná hranice podbarvení a překrytí součástky mají odlišný dopad na čitelnost. Polohu značek pro telefon uprav ve vykreslování podle souřadnic schématu. Po překreslení zachovej KaTeX, barvy a přístupný původní text.

## Shoda obsahu 1:1

- Porovnej odkazy všech oblastí skutečného rozcestníku s kopií včetně samostatného odkazu na galerii částic. Varianty uvnitř cvičení zůstávají uvnitř. Nedoplňuj karty podle názvů souborů ani ručně zapsaných seznamů. Při nálezu samostatného odpojeného modulu informuj uživatele a bez jeho rozhodnutí ho nemaž.
- Ověř celý manifest a soubory postupného načítání. Při změně sestavení obnov kopii a přepiš snímky pod stejnými názvy. Nezařazené soubory před předáním prověř. Kontrola přípojných míst sama shodu ani vykreslení nedokládá.
- Ponech schéma, čitelné grafy a nezbytné ovládání. Jestliže něco překáží, uber vedlejší údaje. Nepřejmenovávej veličiny a neměň matematiku. Posouvat se má plynule svisle.

## Co ponechat na telefonu

- V prvním řádku je vlevo návrat, uprostřed název a vpravo Výklad. Návrat i Výklad mají stejnou výšku 40 CSS px. Delší název se zalomí v prostředním sloupci. Volbu režimu, výběr cvičení a ovladače průběhu dej pod hlavičku. Příbuzné volby drž pohromadě.
- Ponechat hlavní ovladače a vedle posuvníku vždy jeho číselnou hodnotu s jednotkou. Vedlejší nastavení lze rozbalit. První je schéma nebo měřená scéna, následují průběhy pod sebou. Nepřidávat výplň, rezervu pro skryté popisky ani pevný pruh přes grafy.
- Souvislý výklad zůstává pod tlačítkem Výklad. Zadání cvičení a odezva, bez níž žák nemůže pokračovat, zůstávají viditelné.
- Mobilní režim se rozhoduje podle šířky do 700 CSS px. Otočený dotykový telefon zůstane v režimu do šířky 980 při výšce nejvýše 540 px. Široké PC používá původní rozložení.
- Měř šířku dokumentu, každého vnořeného dokumentu, přesahy jednotlivých prvků a vnitřní rolování. Nepoužívej skrytí přetečení jako opravu. Kontroluj také skutečnou kresbu. V první zkoušce měly fázory nulovou výšku plátna a u některých jinak správně širokých pláten se překrývaly legendy.
- Při skládání karet pod sebe nech výšku podle obsahu i v obalech vnořených grafů. Zkontroluj zděděné pevné výšky, smršťování flex položek a `container-type: size`. Pokud se jednotky odvozují jen od šířky karty, použij `inline-size`. Měř dolní hranu grafu proti hraně jeho karty a začátku následující karty.
- Svislé přejetí zahájené přímo na interaktivní kresbě má posunout stránku bez změny hodnoty. U ovládání rotoru převezmi dotyk až po jasném vodorovném pohybu, bod grafu vyber klepnutím po uvolnění. Zkoušej skutečnou sekvenci událostí dotyku a porovnej posun i hodnotu před gestem a po něm.
- Pokud WebKit přesune HTML popisek ze SVG `foreignObject`, umísti existující sazbu podle `getScreenCTM()` do vrstvy omezené rozměry konkrétní kresby. Aktualizuj ji po změně velikosti nebo obsahu popisku. Ověř polohu po změně vstupu i po otočení telefonu.
- Na file:// vstupují některé lekce přes srcdoc a jiné přes vlastní HTML. Přímé stránky potřebují vlastní načtení mobilní vrstvy. Přizpůsobuj velikost přes skutečný prostor uvnitř rámce, zachovej matematiku a přepočet souřadnic ukazatele.
- Při hodnocení rozlišuj otevření, automatickou geometrii, dotyk se změnou, vizuální kontrolu snímku a fyzické zařízení. Stejně široké okno na PC bez emulace dotyku nestačí.

## Rozhodnutí po prvním měření

- Uživatel chce přednostně najít bezpečná pravidla. Jednotlivé nepodařené pohledy patří do [druhého průchodu](druhy-pruchod.json). Přidej pozorování i odkaz na reprodukovatelný stav. Platí jen pro samostatnou kopii telefonu.
- Převzaté rozložení se občas snaží stejnou plochu přizpůsobit dvakrát. V telefonu nechat výšku obsahu plynout, zabránit dodatečnému desktopovému zmenšování. Na otočeném zařízení kontrolovat také počet dotyků navigator.maxTouchPoints. Samotné pravidlo pointer: coarse po změně viewportu při zkoušce přestalo platit.
- Skryté prvky nesmějí při změně gridu na flex ožít. Respektuj hidden, stav režimu i původní display a visibility. Osa SVG může sahat přesně ke kraji, její poslední číslo potřebuje rezervu odpovídající polovině šířky čísla. Posuň text, neposouvej datovou křivku.
- U dvou map antény em06 se osvědčil svislý výpočet dvou kreslicích čtverců a nezávislé popisy os. V portrétu 390 px se strana jednoho čtverce změnila přibližně ze 78 na 273 px.
- U cvičení Od fázoru k sinusovce jsou dvě části jednoho plátna pod sebou. Zpětný přepočet polohy dotyku musí proběhnout i pro druhou část. Při tahu zachovej počáteční část až do uvolnění. Obdobnou změnu nepoužívej bez kontroly vazby mezi ukazatelem a původním výpočtem.
- Výkres se může změnit i samovolně. U statických grafů ukládej hodnotu vstupu i tvar křivky před a po dotyku. U animací je změna pixelů sama o sobě nedostatečná. Při porovnávání PC použij shodný čas, výchozí stav, prohlížeč, měřítko, fonty a vstup. Zvlášť měř geometrii ovladačů, hodnoty a přesnou pixelovou shodu. I při shodě obdélníků může být popisek vytištěný mimo své místo.
- Podrobněji viz [nativní pokusy a cvičení](nativni.md), [vložené pokusy](vlozene.md) a [jaderná fúze](fuze.md).

- Nejdřív určit, kterou změnu má student vyvolat a z čeho ji odečte. Zachovat původní názvy, jednotky a vazbu mezi schématem a grafem. Když je málo místa, ubrat opakované údaje. Nepřepisovat model ani neměnit rozsah kvůli kolizi popisků.
- U FFT vynechávat čísla podle skutečných rozměrů sazby po projekci, včetně místa pro jednotky. Při výběru složky zachovat přesný odečet. U hustého vinutí ředit čísla a před kontrolou počkat na dokončení výpočtu pole.
- U injektoru ukázat název aktivní části. U elektrárny ponechat tři orientační názvy, ostatní ve volitelné vrstvě. U gyrace vykreslit neprůhledný detail až po šipkách. U ECCD zachovat porovnání směrů a příspěvků, vynechat opakovaný nadpis.
- Ověřit i skryté režimy. Při přepínání se musí uvolnit plocha skrytého grafu a po návratu musí fungovat všechny původní ovladače.
- Při výuce posuňte čas injektoru od zdroje k urychlovači. Sledujte polohu částice a energii pod řezem. Elektrické pole koná práci na nabité částici, proto její kinetická energie v urychlovači roste. U indukce změňte směr pohybu tyče. Opačná rychlost v témže poli obrátí polaritu napětí, což ukáže delší stopa grafu.

## Příprava a ověření

Použij Node.js, Playwright, Chrome a pngjs. Prohlížeč běží bez okna. Při prvním vytvoření místo režimu obnovit použij vytvorit. Příprava nikdy nemá přebírat obsah z archivů ani měnit původní web. Uložení zásahu do vygenerovaných HTML je dočasné.

```powershell
node tools/telefon/pripravit.cjs kontrola
node tools/telefon/pripravit.cjs obnovit
node tools/telefon/pripravit.cjs shoda
node tools/telefon/navigace.cjs
node tools/telefon/overit.cjs 360
node tools/telefon/overit.cjs 390
node tools/telefon/overit.cjs 844 "mat-*" "em1*" "em2*" em06-vlna em07-elektron em08-stridac em09-diody sm08-rotor-dq
node tools/telefon/otoceni.cjs
node tools/telefon/porovnani.cjs
node tools/telefon/druhy.cjs 360
node tools/telefon/druhy.cjs 390
node tools/telefon/galerie.cjs
node tools/telefon/kontrola.cjs
```

Porovnání vyžaduje také pngjs v prostředí Node.js. Do původní stránky se při měření ze stejné adresy file:// v Chromu vrací původních šest ověřených HTML zachovaných v zaklad. U všech ostatních dat se kontroluje SHA-256. Samostatná telefonní kopie prochází stejným načítáním a stejným kliknutím. U běžících scén lze před porovnáním nastavit v PowerShellu `$env:LAB_CLOCK="1"` pro stejné kroky času, přepočet po načtení fontů a návrat na cílovou šířku. Parametr `$env:LAB_REPEAT="1"` přidá dvě načtení původního vstupu. Výsledný rozdíl obou originálů je v položce baseline. Na drobné rozdíly v rastru upozorní kontrola i při stejné geometrii.

Složka `tools/telefon` je zahrnuta do soukromého předávacího balíčku pravidly v `tools/project/handoff.cjs` pro nástroje JS, CJS, CSS, MD a JSON. Změny nebyly odeslány do veřejného Gitu. Samotné snímky v `versions/telefon/snimky` a místní kopie webu jsou obnovitelné výstupy mimo tuto předávku. Přenos pravidel a nástrojů neznamená automatický přenos přesného stavu webu z konkrétní minuty.



## Svislý posuvník modulu (25. 12. 2026)

Společný skript telefon.js zobrazuje v mobilním režimu stále viditelný svislý posuvník s 18 CSS px širokým samostatným dotykovým pruhem (úchyt má vizuálně 10 px). Pruh má stabilní šířku ve všech kartách lekce, nepřekrývá ovladače a nezasahuje do dotyku nad grafem nebo 3D modelem. Posuvník sleduje skutečnou výšku a polohu právě zobrazené lekce, včetně vloženého dokumentu, a neukazuje se bez svislého přesahu nebo při otevřeném dialogu. Kliknutí a tažení reagují okamžitě i při původním plynulém rolování; fungují i klávesy Home/End a PageUp/PageDown. U samostatné teorie a cvičení se používá stejný skript; v rámci HTTP ho obsluhuje nadřazený rozcestník, izolovaný soubor file:// má vlastní posuvník. PC zůstává bez posuvníku a beze změny geometrie.

Regresní zkouška nad místním sestavením Pages (spustit z kořene projektu):
  node tools/telefon/posuv.cjs tmp/cesta-k-sestaveni-pages
Zkouška otevírá katalog, měří skutečný přesah po načtení scény a dotykem nastavuje konec a začátek. Využívá Edge/Chromium a WebKit, případně je třeba nastavit PLAYWRIGHT_BROWSERS_PATH. Výsledky tmp/scroll-complete-*.json. Nepovažovat za náhradu zkoušky na fyzickém iPhonu.


### Fázování generátoru k síti (SM12)

Časový graf history má viewBox shodný s rozměry plátna v CSS px. Na mobilu se proto značky a popisy nepřepočítávají podruhé podle dříve uloženého --ink-dense; 11 px pro matematické popisy, 12 px pro prázdný graf. Ve WebKitu se matematická sazba promítá do skutečných souřadnic SVG pomocí existující společné funkce phoneSvgLabels (omezená velikost na obrazovce). Sleduje i změnu x/y pohyblivých značek pólů. Elektrický obvod má na otočeném telefonu omezenou šířku, aby se značky nezvětšovaly spolu s celou kresbou. Regresní test posuv.cjs u SM12 uměle nastaví chybný --ink-dense na 80 px, zkontroluje skutečnou velikost a odezvu tří časových průběhů po sepnutí.
