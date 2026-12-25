# Pravidla pro další ladění výukových modulů

Od 13. 12. 2026 se pro telefon používají také [pravidla mobilního zobrazení](../tools/telefon/README.md). Telefon má stejnou nabídku jako aktuální web. V samostatné kopii upravuj rozložení, zachovej význam, značky, jednotky i odečty a ověř dotyk v emulaci. PC musí zůstat beze změny. Nepřipojené soubory nenabízej jako pokusy. Před jejich odstraněním vyžádej rozhodnutí uživatele.

Závazné zadání vycházející z odsouhlasených úprav projektu. Platí pro nové moduly i opravy stávajících. Konkrétní novější pokyn uživatele má přednost. Technické konvence doplňuje `vyvoj/AGENTS.md`.

## 1. Stabilní rozměry a automatické škálování

- Moduly mají jednotnou vnější šířku, styl a přiměřený poměr stran. Vycházet ze společného rámce projektu, nepřidávat vlastní nezávislé rozměrové systémy.
- Celý modul se automaticky zvětšuje i zmenšuje podle dostupné šířky **i výšky** okna. Započítat navigaci a autorství. Obsah nesmí přesahovat monitor ani být oříznutý zprava či dole.
- Přepínání záložek, zapnutí zátěže, změny parametrů ani průchod proudu nulou nesmějí měnit vnější rozměry či způsobovat poskakování.
- Měřítko počítat ze stabilních neškálovaných rozměrů. Výstup předchozího škálování nesmí být vstupem dalšího měření.
- Při měření vloženého modulu odhadnout skutečné měřítko textu pro dané okno. Pevné zkušební měřítko nesmí nafouknout měřenou výšku a po přepočtu ponechat prázdný prostor pod obsahem. Kontrolovat i využitou plochu uvnitř iframe, nejen jeho vnější hranice.
- V hlavním výukovém pohledu nevytvářet vodorovné ani svislé posuvníky, včetně posuvníků uvnitř rovnic. Přetékání neopravovat pouhým skrytím obsahu. V prohlížeči kontrolovat scrollHeight a clientHeight dokumentu, každého vloženého dokumentu a viditelných rolovatelných panelů. Po zalomení textu znovu změřit obsah při konečné šířce. Do výšky rámu zahrnout i prostor zabraný případnou lištou prohlížeče.
- Při nedostatku prostoru nejprve přeuspořádat a zhutnit obsah nebo přesunout doplňující výklad do detailu. Neřešit to nečitelně malým písmem.

## 2. Rozložení a využití prostoru

- Hlavní prostor patří grafům a technickým schématům. Ovládání má být kompaktní, se sjednocenými rozměry a čitelnými hodnotami.
- Respektovat stejné mezery mezi panely; panely, popisky, rovnice ani číselná políčka se nesmějí dotýkat či překrývat.
- Pod hlavičkou všech modulů držet základní odstup 8 px před škálováním. Mezi hlavními panely a řadami ovládání používat 5 px. Odstup skládat jen jednou, ze společné mezery a případného doplnění v hlavičce.
- Ovladače pokusu pohromadě tvoří viditelný kompaktní panel, i když jsou v jediné řadě. Horní panel má jemný rámeček, vodorovný vnitřní okraj 7 px, svislý 4 px a mezery mezi ovladači 6 px. Rychlé kroky a tlačítka v této řadě mají základní výšku 30 px. Při zalomení smí řada vyrůst podle obsahu.
- Hlavičky používají společnou typografii s výchozím názvem 24 px. Ve všech skupinách mají nadpisy panelů základ 16 px a ovládání 14 px. Na velkém okně tyto vnitřní role rostou společným měřítkem referenčního prostoru strojů 1600 × 1000, nikoli různým měřítkem jednotlivých scén. Hlavička zůstává na společné obrazovkové velikosti. Popisky uvnitř grafů a technických výkresů se řídí čitelností daného grafu.
- Písmo uživatelského rozhraní nastavovat podle role ve společném [module-ui.css](vyvoj/m_files/Web/module-ui.css). Modul určuje roli textu, například popisek, hodnotu, nadpis nebo doplněk. Velikost, řez a převod na měřítko okna přebírá ze společného stylu. Při úpravě odstranit místní přepisy pro stejnou roli, které společné pravidlo přebíjejí.
- Místní výjimku používat jen při doložené potřebě čitelnosti nebo funkce. Uvést u ní důvod a rozsah a ověřit ji v malém i velkém okně. Sjednocení podle pokynu uživatele 30. 11. 2026: společné role ovládání, nadpisů a běžného textu platí v celém projektu. Referencí pro hlavičky a rozhraní jsou točivé stroje. Ve stejném okně mají ostatní moduly používat shodnou skutečně zobrazenou velikost stejné textové role. Samotná shoda hodnot v CSS před transformací nestačí. Nezavádět pro sousední texty stejné role rozdílné přepočty. Pokud se čitelný text nevejde, nejdřív jej přirozeně zalomit. Zmenšení použít až při skutečném nedostatku místa.
- Odstupy a rámec ovládání udržovat ve společných stylech. Při změně rozložení zkontrolovat hlavičku, ovládání a první graf v běžném okně i na celé obrazovce.
- Nativní pracovní plochy a vložené stroje mají společné vnější okraje přes `--module-frame-pad-top` a `--module-frame-pad-x`. Nenastavovat jim odlišné horní okraje, které při přepnutí mění měřítko a polohu stejně velkého modulu.
- Hlavička musí přirozeně zalomit ovladače i po prodloužení nápisu na „Ukončit celou obrazovku“. Žádné tlačítko nesmí vyjet mimo okno ani být překryté průhledným sazbovým boxem matematiky. Nestačí ověřit samotný rámeček tlačítka; musí jít skutečně kliknout.
- Nechat pouze informace potřebné k danému vysvětlení. Nevracet odstraněné duplicitní karty nebo ovladače bez důvodu.
- Využívat volný prostor pro větší grafiku a čitelnost. Nezvětšovat samoúčelně výplně a prázdné mezery.
- Související moduly mají mít srovnatelně velká fyzická a náhradní schémata; přidání prvku nesmí zmenšit celé schéma.
- Výsledky je vhodné podávat kompaktní tabulkou, nikoli množstvím velkých karet s jednotlivými čísly.
- Výchozí standard pro všechny moduly: obsah je vodorovně vystředěný od prvního vykreslení. Odkaz zpět do rozcestníku/skupiny i celá hlavička jsou od začátku zarovnané s levou hranou zobrazeného modulu a sledují ji při změně měřítka, velikosti okna i celé obrazovky. Nesmí nejprve vzniknout zarovnání vlevo a následný skok doprostřed. Zachovat automatické zvětšování i zmenšování podle dostupné šířky a výšky.
- Hlavičku držet podle společného aktuálního vzoru, nevracet staré samostatné bannery HiFyziko. Konečné statické styly a pracovní šířku připravit před vykreslením obsahu; centrování a zarovnání hlavičky nesmějí čekat na dodatečný přepočet.
- Výklad otevírat bez změny rozměrů základního modulu. Změna parametrů má ihned přepočítat a zobrazit výsledky.

- Výjimka pro Točivé pole: nastavení je v levém bočním panelu, čtyři hlavní grafy mají stabilní plochu vpravo. Fázové ovladače přibývají svisle; při překročení dostupné výšky se posouvá pouze panel nastavení, nikoli celá stránka. Ostatní moduly Vinutí zachovávají horní ovládání.

### Společný styl čtyř matematických modulů

V sekci Teoretická elektrotechnika jsou pro Geometrii komplexních operací, Derivaci a integrál a Totální diferenciál závazným vzorem Souměrné složky. Všechny čtyři moduly používají společné styly a vykreslovací funkce v adresáři `teorie`. Úpravu společného prvku provést jednou ve společném zdroji.

- V řádcích s táhly přidělit volnou šířku drahám posuvníků. Na užším notebooku zkracovat dráhy, zachovat počet řádků a výšku ovládání. Popisek a odečet se při pohybu táhla neposouvají.
- Karty, nadpisy panelů, popisky, posuvníky, tlačítka a číselné odečty přebírají velikost písma a škálování podle své role. Matematický výraz vedle slovního popisku má stejnou základní velikost jako popisek. Indexy a exponenty mají vlastní matematickou sazbu.
- Lišta karet sdílí písmo, řádkování, výšku a vzhled aktivní volby. Dvě řady ovládání sdílejí rozestupy a rozměry tlačítek. Sloupce se přizpůsobují veličinám pokusu. Při přepnutí karty nebo spuštění animace zůstávají grafy na místě.
- Ovladač, křivka, vektor a jeho značka používají stejnou barvu. Pro stejnou interakci používat stejný způsob tažení, označení u hrotu a zvýraznění přehrávání. Pomocnou konstrukci zobrazit v okamžiku, kdy vysvětluje daný krok.
- Při úpravě společného prvku porovnat vykreslené rozměry všech čtyř modulů se Souměrnými složkami na notebooku a na velkém monitoru. Shodu karet a ovladačů kontroluje `tools/test-mathematics-browser.cjs`.

## 3. KaTeX — povinné pravidlo

- **Veškerou matematiku vždy sázet přes KaTeX:** vztahy, veličiny, řecká písmena, indexy, výsledky, čísla s jednotkami, tabulky, ovladače, popisky os, schémata i dynamické hlášky.
- Nepoužívat prostý text ani Unicode indexy jako výslednou matematickou sazbu. Použít existující matematickou vrstvu pro HTML, SVG a canvas; nevytvářet další konkurenční renderer.
- Běžný vysvětlující text zůstává běžným textem. Zachovat českou desetinnou čárku, mezeru před jednotkou a stojaté jednotky.
- Dynamicky změněné hodnoty znovu správně vysázet. KaTeX nesmí vyvolat smyčku překreslování, změnu velikosti panelu ani posuvník.
- Komplexní veličiny a fázory mají pruh nahoře, skalární velikosti nikoli. Okamžitá napětí, proudy a výkony mají malá písmena. Indukované napětí značit u_i, u fázorů U_i; ne e.
- Sjednotit velikost písma podle role. Hlavní rovnice mají být dobře čitelné, ale musí se vejít společně s výsledky. Neprosazovat jednu velikost za cenu ořezu.

## 4. Technická grafika a grafy

- Podsvícení grafu tvoří hladká barevná plocha, nejsilnější těsně u křivky. Směrem k nulové ose plynule mizí do průhledna. Použít jeden rozostřený tah oříznutý na straně osy podle `Web/chart-underlight.js`. Neskládat viditelné pásy různé šířky. Šrafy, vzorky, spínací intervaly a pracovní oblasti mají vlastní význam.

- Používat čistou technickou kresbu, konzistentní tloušťky a barvy. Osy a konstrukční čáry jemnější než zobrazované průběhy; vyhnout se hrubé nebo deformované kresbě.
- Zachovat rozumný poměr stran konstrukce. Široký monitor není důvod graf vodorovně roztáhnout.
- Názvy os centrovat k hrotům šipek s jednotným odstupem. Číselné popisky umístit čitelně; značky průběhů blízko příslušnému signálu.
- Svislý název osy Y umístit těsně vedle nejširšího odečtu stupnice s malou čitelnou mezerou. Uvolněnou šířku využít pro kresbu grafu.
- Související osy zarovnat geometricky. V převodním grafu zapínacího proudu je časová osa proudu přesně pod osou B.
- Napěťové šipky v náhradních schématech vázat ke svorkám. Popisky držet v jednotné vzdálenosti; odpor a další prvky nesmějí kolidovat s popisy ani přívody.
- Magnetický tok kreslit siločarami. Směrové značky jsou samotné trojúhelníčky bez dříků, na každé druhé siločáře podle schváleného vzoru.
- Pro společné typy strojů a vinutí používat existující schválené renderery. Nezaměňovat směr požadované inspirace mezi moduly.
- U matice vodičů zachovat princip vykreslování a interpolace jako u proximity efektu, jemnou síť a jemné barevné rozlišení vodičů v grafu.
- Výpočtový model a fyzikální význam se nesmějí změnit jen kvůli vzhledu. Odlišovat elektrický a mechanický úhel, časové a prostorové harmonické; obecné modely mají platit pro n fází.

## 5. Ovládání a oznámení

- **Přichycení táhel:** U každého táhla posoudit didakticky významné body: typické pracovní hodnoty, nulu, čtvrtiny periody, hranici nebo geometricky významný řez. Pokud mají smysl, na stupnici je vyznačit a při tažení jemně přichytit pouze v těsné blízkosti. Zachovat mezilehlé hodnoty i jemný krok šipkami; u logaritmického táhla počítat vzdálenost v poloze na stupnici, ne v jednotkách veličiny. Když stejnou volbu pokryje táhlo, neduplikovat ji sadou tlačítek.

- Ovladače seskupit přehledně, případně jemně barevně odlišit. Skrýt parametry, které pro zvolenou geometrii nedávají smysl.
- Kulatý úchyt posuvníku má střed na ose dráhy. U vlastní dráhy v Chromu a Safari odvozuj svislý posun z poloviny rozdílu výšky dráhy a skutečné výšky úchytu včetně rámečku. Výplň dráhy má sahat ke středu úchytu i blízko konců. Při kontrole porovnej vykreslené pixely, protože samotné rozměry vstupu odchylku neodhalí.
- Reset či „Srovnat“ musí srovnat všechny příslušné parametry skupiny, včetně amplitud i fázových posunů, pokud je skupina obsahuje.
- Nenabízet přehrávání tam, kde nepomáhá vysvětlení. U zkratového proudu ponechat ruční časový odečet bez tlačítka Přehrát.
- Automatické vyskakovací oznámení zobrazit jen při blokaci, kterou student musí znát pro pokračování. Běžné informace patří pouze do existujícího místa v levém panelu, pokud se tam celé vejdou. Jinak se vůbec nezobrazí; bez posuvníku, zkrácené náhrady, překrytí grafu nebo změny rozložení. To platí i pro oznámení o změně rozsahu.
- Číslovat moduly od 01 samostatně v každé sekci a řadit je podle návaznosti výkladu.

## 6. Aktuální uspořádání zkratového proudu

- Vlevo oba velké grafy, vpravo postupně **schéma → tabulka výsledků → všechny vztahy pro proud a obálky**.
- Tři samostatné karty pro ustálený proud, maximum a časovou konstantu se nezobrazují.
- Zachovat všechny vztahy; jejich písmo a mezery přizpůsobit tak, aby se vešly bez posuvníků. Tabulku nevytěsňovat do výkladu.

## 7. Postup a kontrola změn

1. Najít skutečný zdroj, společné styly a způsob vložení do aktuální aplikace. Zkontrolovat, že se upravuje verze, kterou uživatel používá.
2. Opravu omezit na potřebný modul či společné pravidlo. Nepřepisovat fyziku, nesouvisející moduly ani původní podklady kvůli kosmetické úpravě.
3. Pokud by změna ohrozila čitelnost, úplnost vysvětlení nebo konzistenci jiných modulů, oznámit konkrétní problém uživateli.
4. Ověřit syntaxi, matematickou sazbu, zachování funkce ovladačů a stabilitu rozměrů při přepínání a opakovaném škálování. Přiměřeně ověřit různé velikosti okna.
5. Pokud je dostupný prohlížeč, osobně zkontrolovat ořez, překryvy a popisky. Bez vizuální kontroly netvrdit, že vzhled byl ověřen.
6. Aktualizovat zdroje v `versions/vyvoj/m_files` a z kořene projektu sestavit výuku příkazem `node tools/build-release.cjs`. Jediný místní vstup je [aktuální rozcestník](aktualni/web/index.html). Starší vstupní adresy na něj mohou přesměrovat.
7. Prohlížeč automaticky nespouštět. Stručně oznámit výsledek, provedené kontroly a případná omezení.

Po úpravě společných hlaviček použít kromě statických snímků samostatný test `node tools/test-header-layout-browser.cjs` nad aktuálním sestavením. Vyžaduje Playwright (případně cesta v `PLAYWRIGHT_MODULE`) a standardně headless Edge; jiný kanál lze zvolit přes `HIFYZIKO_BROWSER_CHANNEL`. Test otevírá každý modul, skutečně přepne celou obrazovku, projde pět stavů velikosti okna a ověří hranice, dosažitelnost tlačítek a návrat. Důkazy ukládá pouze do `tmp/header-audit/`. Volba `--ids=...` slouží k cílenému ladění; závěrečná kontrola společné změny má projít celý katalog.

## Výkonové měniče a referenční osciloskop

- Křivky osciloskopů měničů používají o čtvrtinu tenčí tah oproti původnímu provedení. Spínací diagramy si ponechávají původní tloušťku. Časové průběhy proudů polovodičových součástek kreslit čárkovaně nad ostatními průběhy, se stejnou čárkovanou značkou v legendě. Intervaly vedení ve spínacích diagramech mají hranatá čela přesně v časových hranicích intervalu.
- Vzorem je schválený první modul Diodové usměrňovače (em09-diody). Platí při vzniku i při úpravě pokusu. Hlavičky, názvy panelů, legendy, osy, živé odečty, tlačítka a volby mají při stejném okně odpovídat stejné textové roli ve vzoru. Používat společné module-ui.css a menice/style.css. Zavřený seznam má typografii sousedního tlačítka. Položky otevřených nabídek a nabídka kanálů přebírají čitelnou velikost vzoru s korekcí měřítka.
- Osciloskop sdílí vykreslení z menice/app.js. Čárkovaný kurzor má pro každou kreslicí plochu samostatný svislý úsek. Končí u hrany grafu. Legendám, popiskům os, názvům a mezerám mezi grafy zůstává volný prostor.
- Každá zobrazená křivka má v čase kurzoru barevný bod shodný s barvou průběhu, se světlým obrysem a před čárou kurzoru. Změna času, přehrávání i přiblížení posouvají body společně. Vypnutí kanálu nebo nedefinovaná hodnota bod skryje. Bod se ořezává na příslušnou kreslicí oblast.
- Pro stejnou interakci použít společné ovládání kanálů, polohy nuly a pevného či přizpůsobeného měřítka. Jednotky, rozsahy a časovou či úhlovou osu volit podle veličin daného pokusu.
- V hotovém webu ověřit na notebooku a stolním monitoru velikost písma otevřené i zavřené nabídky proti vzoru, polohu čáry vůči legendám, barvu a pohyb bodů při tažení i přehrávání a vypnutí jednoho kanálu. Společný regresní test je v tools/test-scene-layout-browser.cjs.

Ve výkonové elektronice vykreslit spojovací uzly schématu v poslední vrstvě nad vodiči, proudovými cestami, šipkami i zvýrazněnými ventily. Platí také po přepnutí režimu a při animaci.

Ve všech modulech výkonové elektroniky používat pro otevřené rozbalovací nabídky společný styl s písmem 20 px. Kontrolovat otevřené položky i při zvětšení modulu. Referenční směr napětí vyznačuje šipka se značkou veličiny, bez přidaných znamének plus a minus na jejích koncích.

Při úpravě schématu podle výuky KEV porovnat každý pohled se skutečným snímkem přednášky. Zkontrolovat větvení, připojení akumulačních prvků, pořadí převodů souřadnic a zpětné vazby. V části Ovládání a výklad uvést autory, název a čas v záznamu. Původní měření odlišit od vypočtených průběhů. Při změně parametru, režimu regulace a času zachovat polohu společných bloků.

Při změně číselného odečtu musí dráha táhla zachovat polohu i délku. Odečtu vyhraďte stabilní šířku pro celý rozsah včetně jednotky a znaménka.

V časových grafech s měřicím kurzorem určuje gesto místo prvního stisku. Tažením ukazatele se volí okamžik odečtu při pevné ose. Tažením pozadí se posouvá přiblížený časový výřez. Kliknutím bez tažení lze přímo vybrat okamžik.

## Povinná přejímka budoucích modulů

Před založením pokusu nebo rozšířením karet otevři [standard modulu](STANDARD_MODULU.md). Dodrž společné grafické role, ovládání, přesnost modelu, životní cyklus podle 2B.1 a výkon podle 2B.2. Začni vzorem rodiny nebo příkazem `node tools/project/lesson-check.cjs create muj-pokus` mimo katalog. Nové ID vyžaduje měřicí plán a vlastní test v `config/lesson-standards.json`. Nepřidávej je mezi výchozích 106. Ověř v každém rozlišení skutečnou změnu hodnoty, stabilitu v průběhu i po návratu, model, odezvu, pauzu a uvolnění zdrojů. Po sestavení obnov telefon, ověř shodu a spusť `node tools/project/check.cjs --lesson-browser`. Zapiš výsledky včetně neověřených stavů, aktualizuj a zkontroluj projektovou paměť. Bez dokladů neoznačuj modul za ověřený.
