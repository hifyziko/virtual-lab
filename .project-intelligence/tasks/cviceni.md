# Cvičení v hlavním rozcestníku

## Vzhled karty 15. prosince 2026

Cvičení a Elektrická měření jsou v jedné mřížce za společnou petrolejovou linkou. Mají sytější výplň, stejnou šířku a stejnou typografii jako karty výukových oblastí. Cvičení mají samostatný textový štítek „Rozpracováno“. V bezokenním Chromu při 1366 × 768 a 1920 × 1080 ověřena šířka linky, sousedství obou karet a navigace přes nový piktogram Aronova zapojení k měření transformátoru.

## Přifázuj generátor, 13. prosince 2026

Dolní graf ve `versions/vyvoj/m_files/cviceni/sit.js` po sepnutí zobrazuje spojitý elektrický úhel rotoru vůči síti ze vzorků `Synchronizing.simulate`. Odečet polohy pod strojem používá úhel v hlavním intervalu. Svislá stupnice grafu zahrnuje nulu a krajní hodnoty právě viditelných záznamů v daném časovém okně. Během přehrávání je pevná a při porovnání klecí je společná. Oba grafy mají společnou časovou osu od sepnutí, v přehledu do konce záznamu a v detailu do konce zvětšeného okna. První prokluz značí čárkovaná svislice. Fyzikální model a dvousekundové trvání záznamu se nemění.

V dialogu Ovládání a výklad zkus při 50 Hz sepnout poblíž −170° a pozoruj obě křivky do konce záznamu. S klecí se rotor blíží k poloze odpovídající −360°, bez klece úhel dál klesá přibližně k −4 900°. Vypni porovnání a sleduj každý záznam na vlastní stupnici. Každý další rozdíl 360° značí jednu elektrickou otáčku rotoru vůči síti.

V sestavení `versions/aktualni/web` prošel test všech 34 zadání v bezokenním Chromu. Ověřil zachycení prokluzu, zúžení stupnice po skrytí druhé křivky a v detailu špičky, návrat k přehledu a společné měřítko po přepnutí klece. Při sepnutí na 50 a 45 Hz přibližně při −170° se odečty a přepínač nepřekrývaly v rozlišeních 1024 × 640, 1080 × 720, 1366 × 768 a 1920 × 1080. Prošla úplná kontrola `node tools/project/check.cjs` i kontrola projektového indexu.

## Stav k 12. prosinci 2026

Rozpracovaná galerie má osm témat a 34 zadání. Registrace v tools/build-exercises.cjs spojuje cvičení s devíti výkladovými moduly. Obě nové karty mají obrázky zachycené z vykreslených grafů. Zpětný odkaz na cvičení z karty synchronního stroje otevírá přímo druhé zadání. Následuje společná korektura s autorem. Návrh PWM nebyl přijat.

Při publikaci chyběl v seznamu veřejných zdrojů výpočet force-core/core.js, který cvičení s vodiči používá přímo. Sestavení cvičení teď při každém čtení ověřuje, že použitý zdroj i obrázek je součástí výběru v config/project-files.json. Zkušební vynechání výpočtu vyvolalo chybu s přesnou cestou. Po jeho zařazení prošlo čisté sestavení z 887 veřejných souborů a všech 470 položek v manifestu webu mělo stejnou délku a SHA-256 jako původní místní sestavení. Při vkládání pořadí synchronních strojů se spolu s původním blokem odstraní jeho oddělovač, aby opakované sestavení neměnilo kontrolní součet rozcestníku.

### Fázový posuv proudu

V posuv.js se přepíná mezi třemi samostatnými obvody s ideálním prvkem a sinusovým zdrojem o amplitudě 12 V a frekvenci 50 Hz. Pro tuto úlohu autor výslovně zvolil Re doprava a Im nahoru. Napětí je referenční, fáze proudu je kladná proti směru hodinových ručiček. Hodnoty 0°, −90°, +90° pro R, L, C jsou řešením při sinusové konvenci. Reaktance určuje velikost proudu, student mění jen jeho fázi. V čase 20 ms má napětí největší kladnou derivaci. Porovnejte svislý průmět hrotu s proudem na časové značce. U induktoru se mění znaménko derivace proudu ze záporného na kladné. U kapacitoru je proud úměrný derivaci napětí. Každý prvek drží vlastní úhel, dokončení vyžaduje všechna tři správná nastavení najednou.

### Moment motoru

V motory.js je pro kroužkový motor převzat výpočet AMTorque.point ze zdroje Web/induction/torque-model.js. Při zátěži 110 N·m je záběrný moment 69,21 N·m a maximální moment 161,18 N·m. Porovnejte odezvu motoru na malé zpomalení z obou průsečíků při 661,6 a 1382,7 ot/min. Motor se s touto zátěží sám nerozběhne. Synchronní motor s hladkým rotorem při stálém buzení má v použité konvenci M/Mmax = −sin β. Pro zatížení 0,6 Mmax vycházejí úhly −143,13° a −36,87°. Pouze druhý průsečík má kladnou synchronizační tuhost. Nechat jen tři přetahované značky bez plošného výběru a tlačítka pro vychýlení rotoru. Oba motory si v otevřené stránce pamatují značky samostatně, jako splněné se téma započte po zvládnutí obou.

### Kontrola doplněných cvičení

Průběžná odezva v obou nových cvičeních zůstává viditelná už při tažení. Do galerie se splnění ukládá až po uvolnění ukazatele na správném místě. Klávesnice potvrzuje každý samostatný krok. Pouhý průjezd přes vyhovující bod během tahu nemá stačit.

Na sestavené místní stránce prošel tools/test-exercises-browser.cjs v bezokenním Chromu. Ověřil všech 34 řešení, devět spojení oběma směry, výklady, galerii, klávesnici, celou obrazovku, přecházení mezi zadáními, postup a obnovu. Samostatnou kontrolou polohy a výšky grafů při změně úhlů a přesouvání značek v rozlišeních 1024 × 640, 1080 × 720, 1366 × 768 a 1920 × 1080 nebyl naměřen posun. Po doplnění hodnocení při puštění prošel celý průchod znovu včetně záměrného přejetí cíle, kontroly amplitudy a proudu při průchodu napětí nulou i zachování bodů při přechodu mezi motory. Prošla též projektová kontrola tools/project/check.cjs a kontrola mapy pro 103 modulů. Web zůstává místní, bez zveřejnění.

### Dřívější úpravy původní šestice

V každém novém zadání je Porovnat tlumení předem zaškrtnuté. Všechny čtyři varianty Přifázuj generátor prošly v Chromu po změně výchozího nastavení, včetně ověření obou odečtů při prvním sepnutí a ponechání ručního vypnutí po dalším ladění. Po sepnutí se oba průběhy úhlu zobrazí ve stejném měřítku se společným kurzorem. Při návratu k ladění zůstane ruční volba zachována. Stroj a horní graf se řídí volbou Tlumicí klec. Tlačítko Minulý pokus přidá šedé křivky předchozího pokusu a vypne porovnání tlumení. Při 50 Hz a 60° po 370 ms v Chromu odečteno 22,12° s klecí a 55,78° bez ní. Plná oranžová a čárkovaná zelená čára zachovávají význam bez ohledu na aktivní nastavení. Přepnutí v pauze ponechává oba odečty i čas, opětovné ladění vrací samostatný pohled. Na sestaveném webu prošlo všech 29 řešení včetně kontroly obou odečtů, aktivní klece a vzájemného vyloučení s minulým pokusem. Před publikací zůstává společná korektura cvičení.

Autor schválil začlenění šestice z pokusy.html jako jedné oblasti Cvičení. Celá sada má stav Rozpracováno. Jednotlivé úlohy čekají na společnou korekturu. Pokračovat vždy v `versions/vyvoj/m_files/cviceni`, hlavní odkaz je `versions/aktualni/web/cviceni.html`. Starší návrhy níže patří jen k historii.

Na žádost autora je karta odlišena od světle podbarveného výkladu. Petrolejové pozadí a kresba kalkulačky, listu a tužky jsou jen pro Cvičení. Při omezení pohybu je kresba statická. V každé kartě zadání i v dolní liště otevřené úlohy je odkaz s knihou a přesným názvem výkladového modulu. Otevírá se v nové kartě, aby se dalo pokračovat v rozdělané úloze. U původních modulů v rozcestníku vede samostatný odkaz Cvičení rovnou na odpovídající téma. Mapu obou směrů generuje `links()` z registrací, opačné odkazy přidává `tools/em-wave-navigation.js` do hotových karet. Rozložení a obsah samotných modulů se nemění.

Při návratu k fázorům z dříve otevřené skupiny prohlížeč sbalil skupinu obvodů kvůli stejnému názvu prvků details. Otevření tématu obvodů nyní následuje až po oddělení ostatních oblastí v `tools/physics-preview.js`. V bezokenním Chromu ověřeny přechody z elektromagnetismu, vinutí i synchronních strojů.

Kartu s animovaným SVG a samostatnou stránku sestavuje `tools/build-exercises.cjs` ve fázi `tools/build-physics-preview.cjs` před výpočtem manifestu. Nová oblast a nabídka Moduly na ni odkazují přímo. Počet registrovaných pokusů zůstává 103. První šestice obsahovala 29 zadání s odkazy na původní pokusy. Obrázky karet témat jsou místní snímky grafů ze cvičení. Zdrojová složka ani sestavení nezávisí na tmp. Pro Pages musí být `cviceni.html` v části webFiles.

Každé téma deklaruje vlastní název, popis, počet variant, odkaz a výklad. Sazba textů patří do sazba.js, společná vrstva PowerLabMath ji používá jen na stránce cvičení. Selektory grafiky nesmějí ovlivnit vnořené značky KaTeXu. Při kontrole byla opravena šířka lišty u jízdy a sazba legendy fázorů.

## Korektura šesti témat

Na přání autora se uvnitř Cvičení používají menší karty a na grafech podsvícení od křivky směrem k nule. Od 12. prosince 2026 používají plotCurves na plátně i fázový posuv v SVG společné vykreslení z Web/chart-underlight.js. Podsvícení plynule slábne od křivky směrem k nule. Každý průběh má jediný rozostřený stín bez viditelných pásů. V náhledu prošlo 48 tahů myší ve čtyřech šířkách. Na sestaveném webu prošlo po úpravě všech 34 zadání včetně kontroly jednoho stínu u napětí i proudu, devíti obousměrných odkazů, klávesnice, celé obrazovky a obnovy stavu. Horní graf kroku má vlastní souvislou výplň podle polarity a graf jízdy nad ní odlišuje dráhu již ujetou do zvoleného času. Náhledy v kartách jsou skutečné snímky grafů. Změny mají platit v rámci Cvičení.

- U vodičů se barevná mapa počítá pro rozlišení plátna s využitím superpozice příspěvků z ForceCore. Indukční čáry jsou hladiny součtu proudů násobených logaritmy vzdáleností od os vodičů. V měděném řezu značí tečka proud k pozorovateli. Při 48 A a 96 A odečti v −8 mm dva protisměrné příspěvky po 0,6 mT.
- Přifázuj generátor. Po srovnání amplitud na 400 V a puštění vrcholu se automaticky spustí ladění 45 až 55 Hz po 0,01 Hz. Fázový rozdíl se mění spojitě s integrálem rozdílu frekvencí. Ručka se dá uchopit a zastavit na zvoleném úhlu. Tlačítko Sepnout i mezerník fungují kdykoli během ladění. Úspěch ověřuje Synchronizing.conditions.
- Tlumicí klec je podle pokynu autora ve cvičení přepínatelná od ladění frekvence i po sepnutí. Výchozí volba je zapnuto. Synchronizing.simulate při stejném sepnutí počítá obě varianty až na dvě sekundy. Volba platí pro celý záznam. Čas a pozastavení se zachovávají, měřítka obou os se určují pro dvojici. Po nahlášeném zastavování bez klece cvičení používá v Synchronizing.simulate volbu continueAfterSlip. Prokluz o první celou elektrickou otáčku uloží čas firstSlip a zvýrazní jej svislá čárkovaná čára. Pokračuje se ze stejného stavu bez nulování proudů, úhlu a průměrů. Po prokluzu je výsledek názorný. Ponechána mez odchylky frekvence 20 Hz. Výkladové sm12-synchronizing zůstává u výchozího ukončení prvním prokluzem. SyncMachineArt ukazuje v zapnutém stavu i tyče klece. Vypnutí vyřadí Dk, základní D0 a odpor zůstávají. Při 50 Hz a úhlu 60° porovnej v čase 370 ms výchylku 22,1° s klecí a 55,8° bez ní.
- Přifázování po sepnutí. Výchozí přehled má pevnou společnou časovou osu od sepnutí a stálé pětinásobné zpomalení. Dřívější posuvné okno fázových proudů odnášelo začátek a skokové přepnutí z 20× na 3× opticky měnilo rychlost i útlum kývání. Nahoře je efektivní proud a střední moment z posledních 20 ms, dole úhel. Špička zobrazí detail tří fází s pevným počátkem, společnou osou a zpomalením 20×. Vybere přímo maximum z vykreslovaných vzorků po 0,5 ms. Přehled zachová okamžik. Spíná se polohou ručky při stisku, bez čekání na uvolnění myši. Řez stroje v sit-stroj.js používá SyncMachineArt a SyncPrinciple z výkladu sm12-synchronizing. Pro kresbu úhlu, momentu i proudů se použije jediný vzorek Synchronizing.at. Pohled se sítí, zelená osa sítě, oranžová osa rotoru, fialový moment. Zastavení ukáže obě celá časová okna. Čas přehrávání je nezávislý na fázi sítě při dalším pokusu. Zkus sepnout při 50 Hz a 0°, potom při 50 Hz a 60°. V prvním případě jsou proudy nulové, ve druhém rozdíl napětí vyvolá proud a rotor se tlumeně rozkývá. Pro výchozí Dk = 20, D0 = 2 a H = 2 s vycházejí při 60° a 50 Hz po 187 ms, 371,5 ms a 552 ms úvrati −36,97°, +22,11° a −13,79°. Výchylky malého kývání mají periodu asi 360 ms, za jednu periodu poklesnou na 38 % původní hodnoty. Vzorec se záměrně shoduje s původním výukovým modelem blízko synchronním otáčkám, ve kterém se při kývání amplituda vnitřního napětí považuje za konstantní. Při větších odchylkách chodu jde pouze o ilustraci. Rotor, křivka i odečet používají stejný úhel modulo 360° s přerušením křivky při průchodu ±180°. Ověření při −170° a 50 Hz ukazuje po 2 s správných +0,89° místo −359,11°.
- Za pěti původními fázory jsou tři těžší varianty dostupné tlačítkem Těžší zadání. Z napětí na začátku a po čtvrtině periody určete složky součtu. Všech osm zadání ukazuje dvě periody. V těžších jsou vidět oranžová a modrá dílčí vlna, zelený součet a růžová předloha. Osy v těžších úlohách mají kvůli možné velikosti druhého fázoru stálý rozsah ±30 V. Po doplnění druhého fázoru vyberte první vzestupný průchod nulou.
- Zkrať krok cívky na přání autora využívá 5., 7., 11. a 13. prostorovou harmonickou. Výběr odpovídá řádům 6k ± 1 v modelu souměrného třífázového vinutí s půlvlnovou symetrií (Web/harmonic-motion.js). Devátá se do zadání nevrací. V pokusu sleduj při plném kroku v čase 5 ms součet 1 V + 1 V. Po přesunutí do drážky 4 je 1 V + (−1 V) = 0 V a přehrání potvrdí vyrušení v celé periodě. Jde o napětí jediné prostorové harmonické. Pro názornost má jedna strana amplitudu 1 V a časová perioda je 20 ms. V obou krocích se začíná s plným krokem. První úkol žádá nejkratší krok a druhý co nejmenší zkrácení s potlačením vybrané harmonické. Pro pátou harmonickou nejprve zvol 4/10, potom z plného kroku 10/10 zkrať na 8/10. Zůstane 95,1 % základní harmonické. Zkrácení se měří od plného kroku. Společná zlatá značka v horním grafu sleduje vzestupný průchod pole nulou a ve spodním čas. Za 5 ms urazí jednu drážkovou rozteč. Při změně kroku se čas zastaví.
- V FFT lze v Rozdílu měřit periodu mezi vrcholy. U jízdy odpovídají plochám pod rychlostí barevné úseky koleje.

Terminologie podle autora je „základní harmonická“ v názvu ukazatele, zadání i ve výkladu. Tlačítko zní „Ulož zkrácení kroku“.

## Ověření a pokračování

Při nahlášeném zastavení bez klece modelový test potvrdil shodu všech vzorků do prvního prokluzu s výkladovým modulem a spojité pokračování bez resetu. Zkoušeny i opačný sled, nulová odchylka, útlum a zachování meze rychlosti. Grafy v sit.js připraví po změně záznamu nebo měřítka vrstvu průběhů včetně stínů a odkrývají ji kurzorem. Sazba s data-batch-labels je zapnuta pouze u Přifázuj generátor, rozměry plátna načítá jednou za snímek. V místním bezokenním Chromu při 1920 × 1080, 60° a 50 Hz bez klece bylo před optimalizací průměrně kolem 29 přepočtů rozložení za snímek, po ní kolem 3. Ve výsledném sestavení proběhlo bez zásahu celé přehrání −170°, 50 Hz bez klece až do 2000 ms. Regresní test zahrnuje přehrání přes 347 ms i přepnutí v koncovém čase. Všech 80 kombinací osmi úhlů, pěti rozdílů frekvencí a obou nastavení klece dalo 4001 konečných vzorků na pokus, v 19 případech nastal prokluz. Prošlo všech 29 řešení přes rozcestník, kontrola modelu, navigace, výkladů, výběru pro Pages i audit zdrojů.

Po doplnění Tlumicí klece znovu prošlo všech 29 zadání a šest vazeb mezi pokusy a cvičeními na místním sestavení. V Chromu ověřeno přepnutí před sepnutím, při přehrávání i v pauze, zachování času v detailu a návratu k ladění, vymizení a obnovení tyčí v řezu stroje a stálá poloha táhla na šířkách 1024 až 1920 px. Původní ukončení při −170° a 50 Hz bez klece ve 347 ms nově vystřídalo souvislé přehrávání až do 2000 ms. Přepnutí klece při 1850 ms už čas nevrací zpět. Proběhly i kontroly synchronizačního modelu, navigace, sestavených souborů a veřejného výběru.

Po změně časové osy v Chromu na výsledném sestavení znovu prošlo všech 29 zadání. Opakované klikání ve stejné vodorovné poloze v obou grafech vrací shodný čas pro rozsah 0 až 2000 ms i 0 až 120 ms v detailu. Ověřen průchod přes ±180°, sepnutí při stisku, úvrati při 60°, zastavení na špičce, pauza při otevřeném výkladu, přehrání obou sekund až do konce a restart. Kontroly navigace, záznamu Synchronizing, mapy 103 modulů, 115 stránek a veřejného výběru prošly.

Na sestavení z aktivního stromu 12. prosince prošlo všech 29 řešení přes rozcestník v bezokenním Chromu, šest obousměrných vazeb na výklad, nápovědy, přepnutí velikostí, postup i reset. V Přifázuj generátor ověřeny čtyři varianty včetně obou znamének odchylky, neúspěšné sepnutí při rozdílu 0,11 Hz, automatický start ladění po přetažení i klávesnicí, sepnutí mezerníkem, zastavení při výkladu, čas v obou grafech, posun na špičku, porovnání a přehrání do konce i od začátku. Při shodě fáze a frekvence se rotor vůči síti nepohybuje. Při shodě fáze a rozdílu +0,05 Hz byl úhel po 80 ms +0,823°, po 260 ms byl menší v absolutní hodnotě a záporný. Při 60° patrné tlumené kývání i na řezu stroje. Rozložení ověřeno na 1080, 1280, 1366 a 1920 px. U třinácté harmonické byl na 1024 a 1366 px ověřen konečný krok 24/26, zachování 99,3 % základní harmonické a nulový součet po celou periodu. Názvy a počet variant v sestavené galerii i rozcestníku odpovídají zdrojům.

Po úpravě měřítek a zadání znovu prošlo všech 29 řešení v Chromu na sestavení `versions/aktualni/web`. Ověřen návrat k prvnímu uloženému kroku, shoda obou zlatých svislic při pohybu v obou grafech na čtyřech rozlišeních, zastavení pole při přesunu cívky a neplatnost jediné okamžité nuly. Kontrola všech délek cívky po 1° potvrdila amplitudy podle činitele kroku pro řády 5, 7, 11 a 13. Při zkrácení o dvě rozteče zůstává postupně 95,1 %, 97,5 %, 99,0 % a 99,3 % základní harmonické. Test fázorů ověřil tažení ve druhé periodě i odmítnutí druhého průchodu nulou. Test přifázování zahrnuje nulovou odchylku, špatnou frekvenci i při shodě fáze a opačný směr pohybu. Dřívější samostatná volba okamžiku shody byla v rámci korektury odstraněna.

Po korektuře prošla v místním sestavení kontrola všech 29 řešení přes `tools/test-exercises-browser.cjs`, šesti dvojic odkazů, klávesnice, celé obrazovky, obnovení i přepínání obtížnosti. Rozložení karet bylo navíc ověřeno na osmi velikostech 1024 až 2560 px. U cívky na všech čtyřech variantách ověřena napětí v 5 i 15 ms, nezávislé nastavení kurzoru a kroku i přehrávání. U vodičů ověřen pohyb sondy a změna proudu při dvojnásobném rozlišení. Kontrola shody sestaveného souboru se zdroji, výběru pro Pages, navigace a testy fázorů, činitele kroku i synchronizace prošly. Oblast zůstává rozpracovaná pro další společnou korekturu.

Dokončeno `node tools/build-release.cjs`, `node tools/project/check.cjs` včetně kontroly načítání a auditu 874 veřejných souborů. Mapa je po aktualizaci bez rozdílů, obsahuje 103 původních registrací. Novou oblast evidují odkazy na cvičení v šesti kartách příslušných zdrojových pokusů. Při dalších úpravách sestavit a ověřit ze zdrojů.

Při prvním začlenění prošlo v Chromu přes `node tools/test-exercises-browser.cjs` všech 26 řešení v místní dodávce i v kontrolním výstupu `prepare-web.cjs`, včetně otevírání výkladů, obnovení výsledků, celé obrazovky a řešení fázoru klávesnicí. Bez přetečení při 1080 × 720, 1366 × 768 a 1920 × 1080. Dočasný výstup pro kontrolu Pages není určený k nasazení.

Příště vycházet z tématu, které autor zvolí ke korektuře, a z jeho výkladu v dialogu. Štítek Rozpracováno je v obalu a v kartě. Neodstraňovat ho před schválením. Úpravy do hlavních pokusů nepřenášet plošně bez odsouhlasení. Push nebyl vyžádán.

## Historie místní ukázky

12. prosince 2026

Samostatné cvičení uvnitř modulu s vodiči nevyhovovalo. Uživatel uvedl obtížné ovládání, malou srozumitelnost, malé grafy a jediné téma. Aktuální místní ukázka pro posouzení je tmp/dilna-pokusu/pokusy.html. Dřívější ukázky uvedené níže jsou historie návrhů. V původní laboratoři se nic nemění.

## Podoba a obsah

Galerie obsahuje šest témat a 26 variant. Nad pracovní plochou je vždy jedna konkrétní akce. Pod ní je odezva, odkaz na zdrojový pokus a další téma. Pro zadání jiných hodnot slouží Jiné zadání. Znovu zachovává sadu hodnot. Stav scény při přechodu mezi pokusy zůstává v paměti otevřené stránky. V místním úložišti je splnění celých témat, bez identifikace osob.

Jízda a její přehrávání vychází z mat-derivace. FFT používá předvolby em21-fft a přepíná harmonické v celých sloupcích. Přifázování zkouší podmínky a proudy po sepnutí přes model sm12-synchronizing. Vodiče spojují mapu a graf společnou osou a počítají obě pole pomocí ForceCore z em03-silove-ucinky. Fázory vycházejí z em23-fazory. Cívka používá přímo výpočet činitele kroku z 12-krok. Barevné plochy jsou kladné a záporné příspěvky k toku.

## Učitelský příběh

U generátoru nastavte napětí a frekvenci, zkuste předčasné sepnutí a poté zopakujte pokus v zelené výseči. Porovnejte okamžitý fázový rozdíl, špičku vyrovnávacího proudu a oba záznamy ve stejném měřítku. Shoda amplitud sama o sobě nezaručuje stejná okamžitá napětí. U jízdy vagónu zvedněte bod rychlosti o 0,5 m/s při dvousekundové rozteči sousedních bodů. Dvě sousední trojúhelníkové plochy dohromady přidají metr dráhy. Ve všech ukázkách je samostatný výklad.

## Soubory a kontrola

Sestavení náhledu příkazem node tmp/dilna-pokusu/lab-sestavit.cjs čte lab-obal.html, lab-ovladani.js, lab-platno.js a lab-{jizda,fft,sit,vodice,fazory,krok}.js, společné styly a modely aktivních zdrojů. Potřebuje KaTeX z místního versions/aktualni/web. Snímky pro nabídku aktualizuje lab-ukazky.cjs, následně znovu sestavit. Tři rozlišení 1080 × 720, 1366 × 768 a 1920 × 1080 prošla v Chromu. Testy test-lab-jizda.cjs, test-lab-fft.cjs a test-lab-fazory.cjs pokrývají varianty těchto tří témat. Integrační lab-test.cjs ověřuje všechny čtyři sady u zbývajících témat, výchozí sady prvních tří, přechody, celou obrazovku a obnovení stavu.

## Další postup

Jde o místní návrh mimo veřejný Git. Po uživatelově posouzení teprve řešit případné začlenění do sestavení a rozcestníku. Původní pokusy zůstávají samostatné. Energetika se zatím nepřipravuje.

---

# Silové účinky mezi vodiči v režimu cvičení

12. prosince 2026

První soubor 24 příkladů se uživateli nelíbil kvůli odlišnému vzhledu a nízké interaktivitě. Aktuální místní ukázka je tmp/dilna-pokusu/vodice-cviceni.html. Před případným rozšířením na další témata počkat na posouzení ukázky. Zdrojové moduly a web zůstávají stejné.

## Sestavení a výukový postup

Příkaz node tmp/dilna-pokusu/sonda.cjs použije stávající lokální index a při načtení em03-silove-ucinky připojí sonda.js a sonda.css v rámci původního pokusu. Náhled vyžaduje místní versions/aktualni/web včetně lazy. Přímé napojení na render, move, wires a ForceCore je jen pro místní ověření nápadu. Před případnou integrací připravit podporovanou cestu mezi pokusem a cvičením.

V první úloze střídavě vypínejte proudy. Odečtěte příspěvky magnetické indukce a nechte studenty odhadnout, kde bude součet nulový. Při proudech 30 a 90 A a souřadnicích −28 a +28 mm leží rovnováha ve vzdálenosti 14 mm od slabšího vodiče. Po zapnutí proudu ve třetím vodiči jej posuňte o 4 mm doprava. Při obrácení jeho proudu se obrátí síla při stejné velikosti. Vratná síla v daném uspořádání se vztahuje pouze na vychýlení podél spojnice.

Další úlohy obsahují konstrukci výslednice a její ověření rovnoběžníkem, dvě měření při změně vzdálenosti a proudu a zásah terče pomocí dílčích sil. Každé ze čtyř zadání má čtyři sady hodnot. Výsledky nejsou uloženy mimo právě otevřenou ukázku.

## Kontrola

Skript node tmp/dilna-pokusu/test-sonda.cjs prošel v Chromu. Ověřil všechny čtyři postupy se čtyřmi sadami vstupních hodnot, obousměrné tažení v grafu a scéně, obrácení proudu, odhalení pomocné konstrukce a rozměry na 1080 × 720, 1366 × 768 a 1920 × 1080.

---

# Samostatná interaktivní cvičení

12. prosince 2026

## Cíl a stav

Místní náhled samostatné sekce Cvičení pro existující moduly. Student mění přímo scénu nebo průběh a dostává zpětnou vazbu z výpočtu. Původní pokusy zůstávají beze změny. Nové moduly energetiky nejsou součástí tohoto úkolu.

## Soubory a modely

Místní soubory v tmp/dilna-pokusu jsou mimo Git a veřejný web. Příkaz node tmp/dilna-pokusu/cviceni-interaktivni.cjs sestaví cviceni.html z cviceni-start.html, cviceni-app.js, cviceni-scena.js a šesti souborů uloha-*.js. KaTeX a odkazy do pokusů vyžadují stávající místní versions/aktualni/web. Původní cviceni-build.cjs patří předchozí ukázce tří příkladů a ukládá ji zvlášť.

Ve skupinách em03-silove-ucinky, mat-derivace, 12-krok, em13-jednofazovy a 09-synchronni sestavení přebírá výpočet ze zdroje příslušného pokusu. Skupina em21-fft počítá součet harmonických a spektrum 64 vzorků podle předvoleb teorie/fft.js. Každé téma obsahuje čtyři úlohy. Změny v rozpracovaných scénách se uchovávají v paměti stránky. Dokončené úlohy používají místní úložiště prohlížeče.

## Učitelský příběh

V úloze Tam a zpět posuňte A a B souměrně kolem obratu a spusťte přehrávání. Nechte studenty porovnat dráhu a posunutí. Při návratu dráha roste, ale přírůstek polohy je záporný. V úloze Návrat energie vymezte pomocí kurzorů celý interval záporného výkonu. Při přepnutí napětí v 10 ms a indukčnosti 40 mH se proud obrátí až přibližně ve 12,457 ms. V úloze Na hranici stability je při stejném výchozím stavu a nulovém tlumení skok 58 % maxima stabilní a při 59 % dojde ke ztrátě synchronismu.

## Ověření

V místním Chromu prošel test-interaktivni.cjs včetně všech 24 řešení, nápověd, výkladů, navigace, obnovení výsledků a resetu. Skript test-rozmery.cjs ověřil rozložení 1080 × 720, 1280 × 720 a 1920 × 1080, tažení vodičů i přímou změnu indukčnosti a frekvence v grafu. Kontrola odkazů na původní pokusy potvrdila všech šest názvů. Výchozí test pro 1366 × 768 pořizuje i náhled celé nabídky seznam-cviceni.png.

## Původní postup před hodnocením návrhu

Před případným začleněním do rozcestníku vyčkat na posouzení místního návrhu. V případě schválení zařadit zdrojové soubory a testy do spravovaného výběru a do sestavení bez změn původních modulů. Publikace vyžaduje samostatný výslovný pokyn.
