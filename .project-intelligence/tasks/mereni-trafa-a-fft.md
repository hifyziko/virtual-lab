# Měření transformátoru a FFT průběhů

## 17. 12. 2026 · Konstrukce stroje

AM06, TR09, SM13 a DC22 používají measurementLighting ze společného mereni-rig.js. TR09 má menší prostor pro výpočet stínů podle měřítka CAD a doplňkové svislé odrazné plochy pro válcová vinutí. Výpočty se nemění.

TR09 ponechává při pohybu kamery stejné rozlišení jako při stání. Ve webu v Edge při ploše 1540 × 940 a měřítku 1,75 mělo plátno před tažením, během něj i po něm 1408 × 1726 pixelů. Telefonní kopie souhlasí v 537 souborech.

TR09 má pod modelem plný posuvník Průhlednost. Na 30, 55 a 68 % se přichytí u vnějšího vinutí VN, izolace a vnitřního vinutí NN. Na konci zůstane jádro. Zapojování ponechává svorky a vodiče, samostatná prohlídka respektuje volby vrstev. V sestaveném webu v Edge ověřen klik jeden krok vedle každé polohy a jemný posun šipkou. Společný range-stops.js používá data-range-ticks. Rysky jsou pod dráhou v samostatné vrstvě společného stylu z transformator/mereni.html. Nativnímu posuvníku zachovat nulové odsazení, jinak se kolečko v Chromiu vychýlí z osy. Přitažení a uvolnění mají při tažení myší prahy 12 a 19 px, při dotyku 16 a 24 px, omezené roztečí rysek.

## 17. 12. 2026 · Zapojení s 3D modelem

U TNC-10 krokování protokolu nakrátko končí na 23,09 V, ale posuvník umožňuje přetížení do 1,5 Iₙ, tedy do 29,2998 V. Test rozlišuje naměřenou řadu a rozsah zdroje. Samostatná kontrola TNC-10 prošla v sestaveném webu.

Po schválení náhledu sdílejí AM06, SM13, TR09 a DC22 v pohledu Zapojení stejnou mřížku pro 3D model. Pravý panel je o 20 % užší ve prospěch scény. Poměry šířek jsou 34 / 41,2 / 24,8 a v užších oknech 33 / 39,8 / 27,2. V místním sestavení ověřeny všechny čtyři panely při 1480 × 940 bez přetečení a emulace telefonu při šířce 390 px.

## Stabilita pracoviště při přepnutí karet

Zapojení používá stejnou výšku výřezu svorkovnice pro DC a AC a při změně uspořádání přístrojů ukotvuje výřez vůči vývodům vinutí. Název zkoušky a štítek mají každý vlastní řádek. V místním sestavení ověřeno opakované přepnutí Odpory a Naprázdno v Edge od 1024 × 640 do 1920 × 1080. Poloha svorek se měnila nejvýše o půl pixelu v souřadnicích vložené stránky. Kontrola případu 1200 × 850 je součástí testu měření transformátoru.

## Úprava grafů a prohlídky 15. 12. 2026

Přepínač rámu v Prohlídce 3D má název Stahovací konstrukce. Grafy berou rozsah os ze zapsaných bodů, aktuálního odečtu a referenčního měření. Při překročení hranice se měřítko rozšíří i při pohybu jezdce, po zapsání nebo vymazání bodů se přepočte. Osy vycházejí z nuly a používají dosavadní zaokrouhlené kroky.

V místním sestavení v bezokenním Chromu zabírá devět ukázkových bodů MF osu do 4 A. Při zvýšení napětí na 480 V se osa rozšíří na 7 A. Ověřen vstup z Elektrických měření a skrytí stahovací konstrukce. Prošel úplný test měření ze zdrojové stránky pro čtyři transformátory. Samostatný starší test kabelů vyhledává v rendereru již odstraněnou funkci `tube` a končí při inicializaci.

## Aktuální zadání a provedení 13. 12. 2026

Autor požaduje měření posuvem napětí a ruční ukládání bodů na více transformátorech. Grafy ve stejném uspořádání jako Bartoš a Skala, Měření na elektrických strojích, s. 32–38, obr. 3.2 a 3.6. Pokyn se týká jen transformátorů. Školní soubor TES1 bez štítku autor nahradil požadavkem na jiné podklady, jeho čísla nepoužívat. Samostatná dřívější úloha FFT se při úpravě měření nemění.

- tr09-mereni je pátá karta transformátorů. Aktivní zdroje Web/transformator/mereni.html a mereni-data.js, vložení při sestavení Web/integrate-transformers.cjs, výklad tools/module-guide-data.js a společný dialog. Závislost dat na odloženém načtení kontroluje tools/test-progressive.cjs. Odborné předpoklady, rovnice a zdroje v notes/tr09-mereni.md.
- Nabídka MF 250 kVA, ABB 20 MVA, KONČAR 55 MVA, TNC-10 10 kVA. U každého vlastní řady, vracení změn, přehled jednotlivých fází a ztrát, CSV a obnova bodů po obnovení karty. Vlevo při obou zkouškách společný graf napětí a účiníku proti proudu. Vpravo tři složky ztrát proti napětí naprázdno nebo proti proudu nakrátko. Převod ze tří snížených napětí, zatížení ze dvou jmenovitých bodů.
- TNC-10 vychází z měření M. Všetuly na VŠB. Při výuce zkus Bod z protokolu a Zapsat bod. Čtrnáct původních bodů naprázdno a jedenáct nakrátko, obojí při napájení VN. Při změně odhadu odporů se mění pouze rozdělení ztrát. Svorkový převod 2,58, nižší napětí určené z převodu. Výchozí volbou MF jsou přístupná známá napětí na straně NN a výpočet rozdělení ze známých odporů za předpokladu mědi.
- Numerická kontrola 388 102 kombinací stroje, zkoušky a napětí včetně tří nastavení odhadu na TNC-10 prošla pro monotónnost proudu a výkonu, meze účiníku, nulové hodnoty a bilanci nezáporných ztrát. Přímý test tools/test-transformer-measurement.cjs --source prošel pro všechny čtyři stroje. Vyzkoušeno pořadí všech 25 původních bodů TNC-10 i změna odhadu.
- tools/test-converter-fft.cjs porovnává výsledek FFT s přímou transformací a skutečně simulovanými průběhy. Je součástí společných testů. Při předchozí kontrole FFT v Chromiu a WebKitu vyšla při přepnutí PWM na 500 Hz změna z 189,27 V na 0 V.

- Ověřeno místní sestavení, společná kontrola projektu, výklad, odložené načítání, audit 918 souborů a git diff --check. Na sestaveném webu prošel test všech čtyř strojů včetně převodu, ztrát, grafů, exportu CSV a obnovy. Po úpravě řádku odporů je rozložení bez přetečení při šířkách 1024, 1366 a 1920 px.
- Telefonní kopie obnovena, shoda všech 467 souborů a navigace ověřena. Kontroly pro šířky 360, 390 a 844 px prošly. V emulaci Chromium a WebKit zkontrolovány snímky rozložení a protokol, v Chromiu navíc svislý posun přes graf bez změny napětí a nastavení dotykem. Fyzický telefon nebyl použit.

## Rozšíření úlohy 14. 12. 2026

První karta je měření odporů dle oddílu 3.2. Vedení, poloautomatický přepis a automatický zápis jsou v témže modulu. Poslední karta Schéma vyhodnotí zaznamenané výsledky. U prvního vyzkoušení přepni na S vedením, zvol dvojici VN UV, kliknutím spoj zdířky a vyzkoušej ustálení po zapnutí. Při ukázce celé úlohy lze přepnout na Automaticky, zapsat jeden ustálený bod pro každou z šesti dvojic, zapsat tři převody a oba jmenovité body. Změna podílu rozptylu VN na poslední kartě nesmí měnit výsledné Xk. Podrobnosti viz notes/tr09-mereni.md. Geometrii dál držet odděleně podle pokynu autora.

Kontrola 14. 12. Prošlo sestavení, test progresivního načtení, kontrola výkladů, audit a tools/test-transformer-measurement.cjs na zdroji i místní dodávce. Ověřen chybný spoj, změna pořadí spojů, chybný přepis, dvanáct DC bodů MF, obnova schématu a změna rozptylu. Telefonní kopie 467 souborů ve shodě, navigace a 360/390/844 px prošly. V Chromiu a WebKitu ověřena dotyková obsluha z místní HTTP dodávky, vizuálně zkontrolovány snímky. Fyzický telefon nezkoušen.

## Poslední pokyn 14. 12. 2026

Původních dvanáct DC odečtů zjednodušeno na šest, jeden na každou dvojici. Na svorkovnici viditelně kreslit obě trojice vinutí Y nebo Δ. Vodiče lze táhnout ze zdířek, přepojovat barevnými banánky, odebírat jednotlivě a vracet změny. Při změně dvojice se ruční zapojení zachovává, proto přesuň banánky k novým svorkám. Vedení označuje chybný vodič a umí opravit jeden spoj. DC schéma zvýrazňuje splněné větve. AC schéma rozkresluje vnitřní zapojení měřicího bloku včetně principu Aronova zapojení, výkony jednotlivých wattmetrů se nepočítají.

Po snímku uživatele upravena validace pořadí DC prvků. Prošlo 24 správných kombinací a 48 kombinací s obrácenou polaritou jednoho přístroje. Zdrojový test zahrnuje snímek uživatele, v sestavené úloze ručně simulována oprava A+ a A−. Sestavení, navigace, shoda telefonu i 360/390/844 px prošly, v Chromiu oprava skutečným tahem dotykem a ve WebKitu klepnutím, snímky zkontrolovány.

## Reostat a ručkový ampérmetr 14. 12. 2026

Poslední úprava nahrazuje předchozí odmítnutí obráceného ampérmetru. Na obráceném přístroji se simuluje náraz do dorazu, nikoliv přerušení obvodu. Ověřit lze zopakováním snímku uživatele s vývody R1 a R2. Vypni, prohoď A+ a A−, zapni a pohybuj zeleným jezdcem ve schématu. Svorky reostatu jsou zaměnitelné. Voltmetr musí zůstat správně připojen a orientován. Ověřeno 96 kombinací sériového pořadí a polarit, v Chromiu navíc průběh Web Audio se třemi nárazy (9 oscilátorů) a ztlumení. Prošly zdrojový i sestavený test měření, výklad, CSV, obnova i kontrola obou krajních poloh reostatu.

## 14. 12. 2026 – schéma zapojení a Kabely 3D

Svorkovnice řídí schéma i otočný model, zobrazují se také chyby studentů. Ověřen test měření ze zdroje, sestavení včetně odložených dat, otáčení a šest kabelů na PC. Mobilní kopie 467 souborů ve shodě, emulace Chromium a WebKit včetně dotykového reostatu a modelu. Při bočním pohledu se mohou překrýt popisky, použij Svorky nebo vypni Popisky.

## 14. 12. 2026 – samostatné měřáky

Provedeno porovnání s hotovým tmp/trafo-3d/web. Shoda všech 149 dílů (id, group, positions a indices), souřadnic 12 svorek a materiálů. Žádné závislosti na tmp. Otočný model otevřen při spuštění, Zapojit doplní všechny kabely. Zkouška naprázdno s ručním sestavením 16 vodičů akceptovala oba voltmetry obráceně, V1 na nesprávné fázi zablokoval zdroj. Test měření ze zdroje prošel pro všechny stroje. V sestavení ověřen zápis v každé AC zkoušce a shoda počtu kabelů mezi modelem a schématem 7/16/17 pro převod, naprázdno a nakrátko. Test výkladů a audit prošly.

## 14. 12. 2026 – tabulka, grafitová deska a měřidla DC

Volné banánky zůstávají na svorkovnici, jejich opětovné zasunutí i dvojí Zpět ověřeno. Při ukázání na vodič se zvýrazní oba jeho konce i zapojení v ostatních pohledech. Upravena barva izolační desky na modelu. DC používá dva ručkové přístroje s jedním desetinným místem na číselném odečtu. Posuv reostatu integruje proud průběžně s časovou konstantou 230 ms, bez restartu odezvy. Při 36 změnách hodnoty v 36 snímcích ověřeno 36 odlišných poloh obou ruček. Dvojice odečtů použitá pro výpočet v tabulce odpovídá zobrazené přesnosti. První stroj při 15 % dává 16,8 V a 1,4 A, tedy 18 Ω na fázi VN. Zdrojový test měření prošel včetně přepočtu odporů a obnovy. Staré uložené nezkrácené odečty jsou přijímány.

## 14. 12. 2026 – kontrola, jednotky a plná šířka

I nepřesné odečty lze zapsat. Volitelná Kontrola označí odchylku větší než 2 % nebo půl posledního dílku (větší mez) a dovoluje upravit uložená data. Ověřen ruční zápis 17 V a 1,6 A při referenci 16,8 V a 1,4 A, označen jen proud. Ověřena oprava a obnova. U převodu 119 V a 4000 V vyšlo ze zapsaných hodnot 33,613. Testy všech čtyř strojů ze zdroje, výklad a audit prošly. Automatické předpony a tři platná místa, tabulka při 320, 360 i 390 px bez vodorovného přesahu.
Po zapnutí společné plné šířky se při desktopových rozměrech 1366, 1920 a 2560 využije 1322, 1876 a 2516 px. Ověřeno v sestavení včetně stejného zarovnání hlavičky, regulace a 3D obrazu 3726 × 1726 na monitoru 1920 × 1080 při DPR 2. Zvýrazněny proměnné odlesky, stíny a izolační deska. Model je společný výukový.

## Stav předání

K místnímu vyzkoušení. Při převzetí otevři tr09-mereni a začni na kartě Odpory. Další změny podle připomínek autora. Bez výslovného pokynu nepublikovat.

### 14. 12. 2026 – volba primáru a přímé měření
- Protokol zachovává původní napájení. Volba VN nebo NN platí pro převod, naprázdno i nakrátko na vybraném stroji. Body a kabely jsou oddělené podle strany. Převod k je vždy VN/NN. Opačný směr je modelový přepočet, naprázdno se zachovávají ztráty v železe, nakrátko celkové ztráty. Náhradní schéma se vztahuje na fázi VN.
- U₁ vede přímo na U a V napájeného vinutí, U₂ na protější U a V. Změna se týká automatického zapojení. Ruční kontrola uznává ekvivalentní uzly. Nad měřáky se přepíná schéma a živý graf. Stupnice mají oddělená čísla, rozložení protokolu je 2 × 2, spoje Δ mají pravoúhlé trasy.
- Prostorové vedení kabelů kontroluje vzdálenosti úseků. Test 252 sestav prošel s minimální vůlí izolací 0,768 mm. V bezokenním Chromu ověřeny oba primáry všech strojů v obou zkouškách, obnova stran i přímé přívody voltmetrů.
- Stojan měřidel posunut o 125 mm dozadu, upraven pohled shora a celek. Dvojice čar jádra ve třech schématech je šedá, tloušťka 1,65. U přímo zapojeného AC ampérmetru ponechány svorky 1 a 2. Kontrola 252 uspořádání znovu prošla. Test přímého připojení voltmetrů v automatickém režimu a přes Zapojit prošel pro oba primáry. Na úzké obrazovce má graf vlastní výšku a budíky dva sloupce.
- Nad pracovištěm je stálý přepínač Zapojení / Grafy a protokol. Při návratu ke stejné zkoušce se zachovává aktivní měření. Předpony jednotek podle rozsahu jsou společné pro stupnici, odečet i zápis. Příklad MF naprázdno z VN při 15 kV má 60,53 mA a na sekundáru 400 V. CSV zůstává v základních jednotkách.
- Nakrátko se sekundár propojuje přímo na svorkách U, V, W. V pracovišti, protokolu a CSV jsou odečty napětí, proudu a výkonu z primáru. Proud sekundáru slouží pouze k výpočtu Jouleových ztrát z napěťového převodu. Primární ampérmetry mají v zapojení, na budících a ve 3D značky A₁, A₂ a A₃ v pořadí U, V, W.
- Karta Zatížení byla odstraněna. Na kartě Schéma lze po odvození ověřit fázový T obvod s příčnou větví a s rozpojením sekundáru nebo odporovou zátěží P = S při jmenovitém napětí. Naprázdno se srovnává se zapsaným jmenovitým bodem, při zátěži se štítkem. Volba strany vychází ze zkoušky naprázdno. MF z NN při 400 V dává naprázdno 2,27 A a 459,59 W proti 2,27 A a 459,70 W, s odporovou zátěží na VN dává 14,84 kV a 9,52 A proti jmenovitým 15 kV a 9,62 A. Regresní test zahrnuje přímý zkrat i otevřený a zatížený fázový obvod.
- Také naprázdno se odečítají pouze primární veličiny. Sekundární voltmetr odstraněn ze schématu, panelu, 3D a protokolu. Obě napětí se měří výhradně v samostatné zkoušce převodu.
- Značky schématu převzaty z tr03-schema. Značka s čárkou znamená přepočet z NN na VN. Schéma používá R₂′, X₂σ′, U₂f′ a u zátěže na straně NN Zz′. Tabulka ověření uvádí skutečné sdružené napětí a síťový proud podle fyzické strany VN nebo NN.
- V přehledovém schématu je kolem wattmetru větší odstup. Vinutí a pravoúhlé propojky Δ používají spojené vektorové cesty s jednotnou tloušťkou. Na místech křížení vykresluje schéma vždy jeden můstek bez překrývání dvou obrysů. Ověřen snímek krátkého zapojení MF.
- Přehledové schéma i simulace používají kruhovou značku střídavého zdroje s kreslenou sinusovkou. V přehledu má zdroj také označení 3~ a samostatnou regulační šipku.
- Symboly V, A a W v měřicím bloku přehledového schématu mají společnou osu x = 177,5, rozteč 73 a shodný odstup 11 od horního a spodního okraje.
- Ve skutečném schématu nakrátko mají propojky sekundáru společnou trasu pod označeními U, V, W. Kresba vychází ze skutečných spojů, takže rozpojené svorky nedostanou odbočku a po odpojení všech vodičů lišta zmizí. Ověřeno při primáru VN i NN.
- Doplnit ukázku naplní chybějící odpory, tři body převodu a křivky naprázdno a nakrátko včetně jmenovitých bodů pro právě vybraný stroj a napájecí stranu. Z karty Odpory rovnou otevře Schéma. Zdroj ukázkových odečtů je vidět v protokolu a CSV. Ukázkový bod lze nahradit a tlačítkem Odebrat ukázku odstranit pouze ukázkové odečty aktivního protokolu. Vlastní body ani ostatní stroje se nepřepisují. Napětí NN TNC-10 pro jmenovitý bod zaokrouhleno na krok ovladače 0,01 V. Ověřeno otevření simulace pro všechny čtyři stroje při VN i NN. Vodiče vinutí v přehledu mají jednotnou tloušťku 3,4, propojky živého schématu a zkratovací lišta sekundáru jsou zvýrazněné.
- Náhradní schéma se orientuje podle napájené strany zkoušky naprázdno. Zdroj je při ověření vždy vlevo a otevřené svorky nebo zátěž vpravo, prvky na straně NN zůstávají čárkované jako přepočtené na VN. Doplnit ukázku je v hlavičce vedle Ovládání a výklad. Samostatný zdroj lekce má tlačítko v liště.
- Samostatný R_d byl ve schématu sloučen do činného odporu sekundáru R₂′ = R_k − R₁. Tento odpor zahrnuje přídavné ztráty zjištěné ze zkoušky nakrátko, které se nadále zobrazují v jejím grafu. V obou orientacích je X₂σ′ zobrazeno před R₂′ při čtení zleva doprava. Součet prvků a simulované odečty zůstávají shodné.
- Dvojice čar jádra ve skutečném schématu je svisle vystředěná mezi hranami propojek obou vinutí. Rozsahy wattmetrů vycházejí z jednotlivých maxim v pracovní oblasti. Popisy krajních hodnot jsou u krajních dílků. Ověřeno pro všechny čtyři stroje VN i NN. MF má při jmenovitém bodu nakrátko účiník 0,235607 na obou napájecích stranách při stejné hodnotě Pk 2521 W.
- Hlavička čeká na skutečný dokument lekce i po prázdném iframe. Na telefonu je tlačítko Ukázka vedle Výkladu. Tabulka ověření má samostatnou šířku pro názvy řádků a nově kreslené matematické značky vstupu, výstupu a zátěže jsou také přeneseny do společné vrstvy SVG štítků.
- Náhradní schéma má pevnou osu x = 310, zrcadlové rozestupy sériových prvků i příčné větve, zdroj vždy vlevo a označené výstupní svorky vpravo. Ověření rovnou připojí jmenovitou odporovou zátěž dimenzovanou z fázového napětí výstupu a štítkového výkonu. Ukazuje Zz, při přepočtu na VN i Zz′, výsledek simulace a procentní odchylku od štítku. Naprázdno zátěž fyzicky zmizí a odchylka proudu a příkonu se počítá vůči zapsanému bodu. Ověřena souměrnost a zdroj vlevo pro VN i NN. MF při napájení z VN vychází pod zátěží 395,62 V a 356,89 A proti 400 V a 360,84 A.
- V navigaci úlohy následuje za tlačítkem Nakrátko pravá šipka a karta Schéma zapojení. Na telefonu tvoří spodní řádek tři navazující prvky se širší kartou pro čitelný název.
- Náhradní T schéma má pevné pořadí R₁, X₁σ, příčná větev, X₂σ′, R₂′ s napájením vlevo. Po změně napájeného vinutí se vymění názvy svorek VN a NN, převod p se vztáhne k nové straně 1 a zkratové impedance z opačné strany se přepočtou čtvercem p. Podíl rozptylu patří k napájenému vinutí. Pravá část karty obsahuje kompletní dosazení pro DC odpory, převod, naprázdno, nakrátko a komplexní výpočet ověřovacího obvodu. Na PC se posouvá jen tento panel. Telefon má svislý tok s přizpůsobením jednotlivých delších rovnic. Ověřeno pro vstup NN i VN, při šířce 360 px bez vodorovného přetékání.
- Úvod odvození používá jediný řádek pro průměrné odpory mezi svorkami VN a NN a jediný řádek pro průměrný fázový převod. Převody odporu na fázi zůstávají u odvození schématu. Zkouška nakrátko odděluje odečtené sdružené U_k od výpočtu U_{k,f}; ve hvězdě je vidět dosazení a dělení odmocninou ze tří, v trojúhelníku přímá rovnost.
- Příčná větev T schématu se identifikuje z vnitřního fázového napětí E₁f = U₀f − I₀f·(R₁+jX₁σ). Z činného a jalového příkonu naprázdno se odečte příspěvek vstupní větve; R_Fe a X_μ se znovu určují při změně podílu rozptylu. Ověření obvodu používá shodné parametry. MF na NN udává X_μ přibližně 106,38 Ω při nulovém rozptylu vstupu, 106,37 Ω při výchozích 50 % a 106,36 Ω při 100 %. Odchylka od zadaného jmenovitého bodu naprázdno je v obou veličinách 0,00 %. Model používá ekvivalentní sinusový proud a zkratové X_k dál určuje přibližně jako součet rozptylů. Odborný základ Fitzgerald, Kingsley a Umans, Electric Machinery, 7. vydání, kap. 2.5 a rovnice 2.34.
- Upřesnění uživatele: rozptyl se na kartě nenastavuje. Předpoklad X₁σ = X₂σ′ = X_k/2 je pevný a viditelný v odvození. Parametry příčné větve se tak určují jednoznačně v rámci tohoto předpokladu a simulace používá stejnou sadu.
- Karta se jmenuje Náhradní schéma. V ní jsou samostatně barevně členěné odpory, převod, naprázdno, nakrátko a ověřovací výpočet. Ukazuje pouze výsledné průměry odporů a převodu. Výsledek tabulky nese popisek Výpočet z náhradního schématu. Podélný rozptyl se dělí pevně napůl.
- Proud naprázdno po fázích používá pro ABB, KONČAR a TNC-10 původní odečty, mimo body interpolované nebo přenesené poměry. MF a napájení z druhé strany s odlišným zapojením používají model třísloupkového jádra s orientační relativní reluktancí krajních sloupků 1,3 vůči střednímu. Model skládá činnou a jalovou složku fázorově, u hvězdy bez N splní nulový součet proudů a v trojúhelníku tvoří síťové proudy rozdílem větví. Průměr I0 a celkový P0 zůstávají z referenční řady; jednofázové T schéma používá tento průměr. Zdroj jednotlivých proudů označen na měřicím panelu, u řádku protokolu a v CSV. MF na NN při 400 V dává modelově 2,314 / 2,094 / 2,402 A, průměr 2,27 A.
- Protokol má kompaktní 28px řádky na PC a 30px na telefonu, přehledné sloupce a nemění rozměry tabulky ani polohu patičky se zápisem řádků. Ověřeno při šířkách 1366, 360 a 320 px.
- Karta Náhradní schéma dává 39 % šířky schématu a zbytek výpočtu. Šipky I₁ a I₂′ jsou nad vodiči, I₀ vedle příčné větve a U₂f′ u výstupní dvojice. Součástky při najetí ukazují příslušné odvození a v případě potřeby posouvají jen panel výpočtu. Výběr se dá připnout kliknutím, dotykem či klávesou Enter. Slovo trafo bylo ve viditelných popiscích modulu nahrazeno slovem transformátor.
- Vnitřní indukované fázové napětí v uzlu příčné větve se ve výkladu, odvození a výpočtu se zátěží značí U_i s pruhem pro fázor. Nahrazuje dřívější E₁f a U_m. Vztah k napájenému vinutí je uveden ve výkladu.
- Ve výpočtu se vztahy a dosazení seskupují a v širokém panelu sdílejí řádky. Kroky mají podnadpisy podle smyslu výpočtu. Dva souhrny se na širokém monitoru zobrazují vedle sebe. Dlouhé výrazy se na úzké obrazovce dělí u rovnítka a přizpůsobí dostupné šířce. Ve zkoušce převodu jsou voltmetry, živé hodnoty, poměr k i značky na 3D stojanu popsány podle skutečného vinutí VN a NN. Popisek skutečného napětí je přímo nad symbolem voltmetru.
- Odečty naprázdno a nakrátko zobrazují v protokolu všech šest přístrojů a dopočtený průměr proudů, součet wattmetrů a účiník. Ruční zápis i kontrola zahrnují jednotlivé přístroje, okamžitý přepočet a záporný wattmetr. CSV doplněno o oba wattmetry. Starší ruční zápisy mají prázdné jednotlivé odečty, pokud byl uložen pouze průměr a součet. U hvězdy v 3D tvoří společný uzel jediná mosazná lišta se třemi odbočkami vedená vedle svorek.
- Kontrola 14. 12. 2026: úplný test tools/test-transformer-measurement.cjs --source prošel pro všechny čtyři stroje a CSV. Ruční kontrola v Chromiu ověřila šest jednotlivých odečtů, součet po zadání záporného W1, obnovu hodnot po načtení a přepočet po opravě. U MF při 400 V naprázdno v poloze NN vykazuje A2 2,094 A při průměru 2,270 A. U KONČARu v Δ na NN vychází nejnižší přívodní proud modelově ve fázi U. V pohledu shora ověřena lišta 2U2–2V2–2W2. Sestavena aktuální dodávka a obnoveno a porovnáno 467 telefonních souborů.
- Na telefonu je široký protokol posuvný vodorovně uvnitř panelu. Emulace Chromium a WebKit při 360 px ověřila všech 11 buněk řádku, dosažitelnost konce tabulky a nulový vodorovný přesah stránky. Snímky zkontrolovány.
- Aktualizace 14. 12. 2026: odečty I1 až I3 odpovídají L1 až L3 a u nakrátko ponecháváme průměr jako I_k. Ruční odečet má samostatné řádky pro napětí, proudy a výkony. Kliknutí na hodnoty v protokolu otevírá detail s odečty a odvozenými hodnotami, číslo řádku dál nastaví uložený bod. Při křížení živých vodičů bez spoje kreslíme oblouček, skutečné odbočky mají plnou tečku. Proudové vývody wattmetrů jsou větší a červené, napěťové menší a modré, označené šipky identifikují začátky cívek. Samostatný vstupní voltmetr nese popisek U1. Tovární propojky obou stran jsou z hranatých mosazných pásků dosedajících na skutečnou výšku kontaktů, podlahový stín byl změkčen. V Chromiu ověřeny řádky odečtů, otevření detailu, obloučky a rozlišení obou typů svorek. Hranaté pásky zkontrolovány v pohledu shora a zešikma. Dialogy zkontrolovány při 360 px v Chromiu a WebKitu.
- Na přání uživatele jsou naprázdno i nakrátko na napájené straně dva voltmetry U1 mezi L1 a L2, U2 mezi L2 a L3. Zapisují se obě napětí a pro grafy, účiník a odvození se používá průměr z dvojice. Starším ručním odečtům bez U2 se nepřidává umělý druhý odečet. Automatické zapojení vede oba voltmetry přímo na svorky transformátoru bez odbočení přes střídavé wattmetry. Ověřeno pro NN i VN v obou zkouškách, také detail bodu a ruční průměr 395 V z 400 V a 390 V.
- Výsledná dodávka se dvěma napětími prošla úplnou kontrolou tools/test-transformer-measurement.cjs --source, kontrolou sestavení a shodou všech 467 telefonních souborů. Emulace Chromium a WebKit ověřila a vykreslila seskupení 2–3–2 i detail bodu při 360 px bez vodorovného přesahu.
- Propojky v trojúhelníku: u Dyn11 a YNd1 je vnější páska ve stávající vnější stopě, vnitřní jsou odsazené stejným směrem, všechny horní pásky ve stejné rovině. U YNd11 jsem jednu kratší pásku vedl opačnou stranou a druhou mezerou mezi V2 a W1. Geometricky ověřena shodná výška a průchodnost u Dyn11, YNd1 a YNd11, v Chromiu prohlédnut pohled shora a zešikma. Úplný test měření prošel.
- Na kartě Náhradní schéma se průměr převodu zobrazuje v rámečku Převod. Druhá mocnina velikosti indukovaného napětí obsahuje dosazení celého fázoru, jednotlivé čtverce a výsledek ve V² nebo kV². Ověření výpočtu má samostatný rámeček v horní části pravého panelu a výrazné tlačítko Ověřit v obvodu. Srovnání uvádí, zda jde o štítkové hodnoty při jmenovité odporové zátěži, nebo o bod naprázdno použitý k určení příčné větve.
- Výstup s nadpisem Převod, ověřením a propojkami v rovině sestaven. Ověřena shoda 467 souborů telefonu a vykreslení výpočtu i 3D při 360 px v Chromiu a WebKitu. Ukázkový výpočet MF v NN dosazuje do obou parametrů příčné větve 53319 V²; porovnání při jmenovité odporové zátěži uvádí u ukázky odchylku −1,10 % napětí i proudu vůči štítku.
- Řídké ukázky naprázdno doplňují modelové body od 20 do 110 procent jmenovitého napětí. MF má v NN devět bodů od 80 V do 440 V včetně 400 V. Při obnově starší úplné krátké ukázky se doplní scházející body bez přepsání vlastních odečtů. V Chromiu ověřeny oba listy protokolu, devět značek grafu i doplnění starší ukázky s vlastním měřením a jeho zachování po odebrání ukázky.
- Z grafů a náhradního schématu lze tlačítkem Transformátor 3D otevřít samostatnou prohlídku modelu dané skupiny se svorkovnicí a továrními propojkami. Přístroje a vodiče patří do pohledu Zapojení. Používá se stejný renderer a obsluha rotace, přiblížení a pohledu shora. Ověřen vstup z obou karet, zavření klávesou Escape a návrat k živému zapojení.
- Grafy používají čitelné kroky 1–2–2,5–5 podle dostupné šířky a výšky, rysky a popisy jsou součástí barevně přiřazených os. Souhrnné budíky mají čísla podél oblouku stupnice přímo u hlavních rysek. V samostatné prohlídce lze nezávisle skrýt jádro, VN a NN vinutí, izolaci, vývody, svorkovnici a rám. Volba neovlivní živé zapojení. V Chromiu ověřeny kulaté dílky, devět bodů, zobrazení samostatného jádra a návrat k plnému zapojení.
- Počet řádků na stránce protokolu určuje dostupná výška pod záhlavím. Široké okno 1600 × 1000 zobrazuje celou devítibodovou ukázku MF na jedné stránce bez ovládání stránek. V okně 1366 × 625 se první stránka zaplní pěti řádky a další body navazují na druhé. Při změně velikosti se zachovává vybraný řádek, je-li na zobrazené stránce.
- Na svorkovnici, v živém schématu, na budících a v 3D jsou střídavé měřáky U1/U2, A1–A3 a W1/W2. Na kartě Převod mají napětí označení U NN a U VN podle strany. Odečtené proudy v protokolu mají značky I1–I3 a souhrnný graf zachovává značky odvozených veličin. Ve WebKitu se při otevření samostatné prohlídky založí nové plátno, protože přemístěné živé plátno se v modálním dialogu nevykreslilo.
- Na kartách Odpory a Převod byly ztlumeny barvy kabelů a rámečků. Proudová a napěťová stupnice používají kulaté kroky; voltmetr 4,5 kV má rysky 0; 1,5; 3; 4,5 kV. Prohlídka 3D je v titulkové řádce s jemným modrošedým zvýrazněním a dostupná ze všech karet. Ze zapojení otevírá samostatný pohled a po zavření vrací původní zapojení i stav zdroje. Přepínač nosné sestavy se jmenuje Kostra.
- Výsledná úprava 14. 12. 2026: značení měřáků používá střídmé tmavé písmo a jemný podklad společný pro všechna čtyři měření. Svorky a vodiče zůstávají rozlišitelné, kabely u odporů a převodu mají tlumenou paletu. Potvrzena funkce titulkového tlačítka se stejnou barvou jako v návrhu, označení Kostra a přístup z obou prvních karet. V Chromiu a WebKitu ověřena telefonní prohlídka a stupnice převodu při 360 px, shoda 467 souborů a úplný test všech čtyř transformátorů.
- Na svorkovnici jsou názvy všech přístrojů samostatným textem nad zdířkami. Zrušeny kruhové odznaky ampérmetrů a wattmetrů i barevné rámečky značek voltmetrů. Technické symboly v obvodovém schématu mají vlastní význam.
- Na přání uživatele používají kabely v odporech a převodu stejnou paletu jako naprázdno a nakrátko. Jedna sada barev se používá pro svorkovnici, schéma a kabely v 3D.
- Na výslovný pokyn byl modul tr09-mereni přeřazen do Elektrická měření / Elektrické stroje jako první úloha. Přímý odkaz tr09-mereni a uložený protokol používají stejné ID.
- Na PC ověřen přímý odkaz, otevření z nové skupiny, návrat Zpět a vyřazení z karet Transformátory. V telefonní kopii ověřeno otevření z Elektrických strojů v Chromiu a WebKitu a shoda všech 467 souborů. Sytost kabelů ověřena na svorkovnici a v předávaných barvách 3D modelu ve všech čtyřech zkouškách.
- Modul se při každém otevření nebo obnovení spouští na kartě Odpory, s výchozím transformátorem a prázdným protokolem. Odečty jsou v paměti pouze po dobu otevření modulu. Export CSV zůstává k dispozici.
- 14. 12. 2026 prošel úplný test zkoušek a CSV i kontrola čistého startu po obnovení stránky a po návratu z rozcestníku. Ověřeno v Chromu na PC a v Chromiu a WebKitu při 360 px, shoda všech 467 souborů telefonní kopie.

## 18. 12. 2026 · TR09 · Naprázdno → Průběhy

- Podle zadání slouží původní 3D transformátor pouze jako avatar. Přepínání propojek používá mereni-3d.js v režimu preview. S výběrem štítkového stroje, protokolem ani parametry původního měření není nový pokus svázán.
- Výpočet proběhl v Ansys Twin Builder 2026 R1 na kopiích příkladu Applications/Magnetic Core Model/three_phase_system.aedt. Tři shodné magnetické větve JACore (Jiles–Atherton, LEVEL 3), délka 1,2 m, průřez 0,031415 m², samostatné zpětné cesty, šest ELTOMAG, 3947/100 závitů. Jde o výukovou soustavu, která nepostihuje společnou cestu nulové složky v třísloupkovém jádře. Sekundární zátěž aproximuje rozpojení odporem 100 MΩ.
- 50 Hz, referenční amplituda na vinutí 12 247 V. Y, YN s připojeným N a D, každé s y nebo d, 60/80/90/100/105/110 %. YN s odpojeným N odpovídá Y. Pro D je sdružené napětí zdroje √3krát menší. V každém bodě je 240 rovnoměrných vzorků z intervalu 140 až 160 ms, 3 fáze, přívody a obě vinutí v mA, H v A/m a B v T. N je součet přívodů, spektrum ukazuje efektivní hodnoty vybraných lichých časových harmonických μ.
- Web/transformator/naprazdno-data.js obsahuje pouze výstup 36 výpočtů. Napojení přes integrate-transformers.cjs, grafy a samostatný protokol v naprazdno.js. Soukromé reprodukční skripty v místní složce reference/transformator/twin-builder vyžadují licencovanou instalaci. Pro sekundár y použít sady Q*y, pro d výhradně X*d s opravenými spoji na stránce obvodu. Ověřena shoda opakovaného exportu pack.py po bajtech.
- Ve všech 36 sadách maximální rozdíl posledních period do 0,04 % RMS, po zaokrouhlení chyba součtu bez N a rozdílu větví D do 0,00011 mA, rozdíl proudů uzavřeného sekundáru pod 0,006 mA. Při 100 % vychází YNy 15,34 mA a N 12,66 mA, Yy 13,16 mA, Yd oběh 166,33 mA, Dd třetí harmonická ve vinutí 4,20 mA a v přívodu 0,00 mA.
- Ověřen místní odkaz, výklad, změna fáze, protokol, stažení CSV, ovládání kamery v obou osách a shoda 551 souborů telefonu. Regresní případy jsou v tools/test-transformer-measurement.cjs.
- Prošel test původních čtyř transformátorů včetně geometrie při přepínání zkoušek, protokolů a CSV a nové kontroly přívodu, N a oběhu v d. Prošly také tools/project/check.cjs a kontrola postupného načítání. Při překreslení canvasu je potřeba volat clearRect i po nastavení rozměrů kvůli nulování vrstvy popisků powerlab-math.js. Po přepnutí z YNy na Dd zůstává u každého grafu jediná sada popisků.
- Telefonní styl pro dialogy TR09 v tools/telefon/telefon-import.js obnovuje svislý posun. Na 360 px ověřen posun ke smyčce a spektru, přepínání zapojení a export CSV.

## 18. 12. 2026 · Oddělení TR10 od TR09 a pořadí rozcestníku

Rozhodnutí uživatele nahrazuje výše popsané vložení pod tlačítko Průběhy. TR09 (#tr09-mereni) zůstává původní zkouškou se startem na kartě Odpory. Jeho soubor mereni.html odpovídá původnímu zdroji. TR10 (#tr10-naprazdno) má vlastní kartu 06 v Elektrická měření → Elektrické stroje, vlastní stránku naprazdno.html, samostatný protokol a společný dialog Ovládání a výklad. Sdílí zobrazení CAD, osvětlení a vykreslení propojek. Výpočet i nadále používá výhradně sady Twin Builderu popsané výše. Na rozcestníku tools/physics-visual.js jsou první Elektrická měření, Cvičení a 3D prohlídky, za oddělovačem výukové oblasti. Odkazy zachovány.

Ověřeno otevření z rozcestníku i přímou adresou, TR09 bez jaLab a TR10 bez dcTab, výklad v hlavičce TR10, protokol, CSV a přepínání YN, Y, D, y, d. Na PC v rozměrech 1280 × 720, 1440 × 900 a 1920 × 1080 jsou zobrazeny všechny grafy. V telefonní kopii ověřena shoda 572 souborů, navigace v šířkách 360 a 390 px a snímky samotného měření při 360 px. Prošla kontrola společných výkladů i postupného načítání. Změny výšky hlavního okna TR10 musí vycházet z --module-host-height, jinak může při přepočtu rozměrů pláten postupně růst rám stránky.

Po souběžných sestaveních znovu ověřeny oba odkazy, pořadí rozcestníku a shoda všech 566 souborů aktuální telefonní kopie. Prošly tools/test-transformer-measurement.cjs i tools/project/check.cjs.

## 18. 12. 2026 · TR10 odpojeno na žádost uživatele

Pokus zatím nevyhovuje. Ponechat jeho stránku, obvodová data, skripty, styly a zdrojové testy v projektu. Bez nové žádosti nevracet do nabídky nebo do TR09. Zdrojová zkouška je dostupná přes node tools/test-transformer-measurement.cjs --source --tr10. Původní TR09 i pořadí rozcestníku zůstávají beze změny.

Pro případ pozdějšího návratu jsou zde odložené položky z Web/integrate-transformers.cjs a tools/module-guide-data.js.

```js
 {id:'tr10-naprazdno',group:'measurement-machines',num:'06',title:'Proud transformátoru naprázdno',file:'naprazdno.html',draft:false,description:'Porovnej průběh proudu, hysterezní smyčku a harmonické při zapojení Y, YN a D. Sleduj vliv připojení středu a uzavření sekundáru do trojúhelníku.'},
 add('tr10-naprazdno','transformer',
  ['Vyber zapojení obou vinutí, buzení a fázi.','V legendě můžeš skrýt jednotlivé proudy. Tlačítkem Zapsat ulož odečet do protokolu.'],
  ['Porovnej třetí harmonickou v přívodu a ve vinutí při stejném buzení.','Při zapojení YN odpoj a znovu připoj N. Sleduj, jak se změní tvar proudu.'],null,['tr02-magnetizacni','tr09-mereni']);
```
Ověřeno po odpojení na PC a telefonu. TR10 chybí v katalogu, registraci, indexu i manifestu, TR09 začíná na Odporech. Prošla shoda 565 souborů telefonu, navigace 360 a 390 px, test výkladů i tools/project/check.cjs.

Při přenosu projektu zachovat zdroje TR10 v Git repozitáři i v soukromé předávce. Současný publikační výběr TR10 nezahrnuje.

### TR10 · společné jádro, sepnutí a netočivá složka v ustáleném stavu

- Nahrazen živý výpočet tří oddělených cest redukovaným polem podle transformer-fem/TR10.md. Výpočet FEM s 18 režimy a 144 body, vektorová hystereze, 240 kroků za periodu a rozdělení kroku při sepnutí. Generátor tr10_projection.cjs po train reprodukoval vloženou projekci. Původní JA pouze pro regresi. Paměť jádra místo přímého předpisu toku, 4 s s prodloužením na 8 a 12 s. Při 100 %, 0° bez zpoždění a paměti se všech 6 skupin ustálilo do 4 s.
- Vedle FFT tlačítko Sepnutí s 5 ms předstihem zdroje, okamžiky sepnutí a přiloženými kleštěmi. FFT měří sondu a tabulka současně počítá netočivou složku ze všech tří fází. Výklad dle TES1 kap. 2.7, 2.12 a Fitzgerald s. 62 a 85–86. Číselné výsledky v TR10.md. Maximální odchylka normy přívodních proudů od plného řešení při 80 krocích 0,531 % pro 960 případů, kontrola kroku 240 proti 960 na osmi procesech pro všech 960 vstupů do 1,702 %.
- Obrázek tmp/TR10-netociva.png, analýza tmp/zero.cjs, tmp/fit.cjs a tmp/report.cjs. Webové parametry ponechány podle plného FEM. Změřené Yyn0 z Grazu má jiný obsah netočivých harmonických než školní stroj na sinusové síti. Zvlášť zkoušena citlivost na materiál, odpor a harmonické napětí Grazu. Chybí nezávislá data pro validaci kalibrace a ustálené Yy bez N.
- Prošly testy test-tnc-scope.cjs, test-transformer-measurement.cjs --tr10, test-module-guide.cjs, build-release, files audit a shoda telefonu 587 souborů. Zkontrolováno v Chromium 1366 a 390 a WebKit 393.

### TR10 · odporová zátěž a živý náhled sepnutí

- Před zapnutím jsou na místě grafů sinusovky s pohyblivými body jednotlivých pólů. Za chodu zůstávají v záznamu značky sepnutí, detail zachovává společnou časovou osu s proudem.
- Tři stejné odpory 470 Ω, 1 kΩ nebo 10 kΩ na sekundáru, hvězda s izolovaným středem. Výchozí stav naprázdno. Kleště rozlišují zelený přívod odporu, svorku cívky a propojku. Výpočet řeší každý proud vinutí zvlášť.
- Plný FEM tr10_load.py a porovnání tr10_load_check.cjs v transformer-fem, devět ustálených stavů, podrobnosti a reprodukce v TR10.md. Největší relativní odchylka normy průběhu proudů sekundárních vinutí 0,826 %. Pro Yd s 1 kΩ činí netočivá třetí harmonická v d 10,509 mA v plném FEM a 10,471 mA ve webu. Ověřeny i fáze otevřeného d, rozdíly napětí na odporech, výkonová bilance, test-tnc-scope, --tr10 a sestavení.

### TR10 – zapojení zátěže na panelu

- Odstraněna kvadratura. Pro dvě fáze zůstává odběr z běžné třífázové sítě s posunem 120°.
- V režimu s vedením se po výběru odporu objeví samostatný přístroj RU, RV, RW. Připojení kabely k začátkům sekundáru, případně tlačítkem Zapojit. Jeden vodič nechává obvod otevřený, dva uzavírají dvojici odporů v sérii, tři tvoří zátěž Y bez N.
- Ověřeno 27 kombinací vodičů pro y, d a otevřené d kontrolou součtu proudů a rozdílů napětí. Test --tr10 prošel, stejně jako ruční zapojení a nasazení sondy v emulaci Chromium 390 px a WebKit 393 px. Shoda telefonní kopie potvrzena.

### TR10 – odečty a kleště

- Na zátěži jsou větší značky odporů a popisky vedle nich. 3D kleště se posunují po zvoleném vodiči podle odstupu čelistí i rukojeti od sousedních vodičů. Jde o geometrický výběr z konečného počtu poloh. V kontrolním zapojení Yd s odpory 1 kΩ vyšel odhad volného místa 59,64 mm na přívodu zdroje a 14,59 mm u RU.
- V TR10 je tmavý pouze displej osciloskopu. Osm časových dílků, čtyři nebo osm svislých dílků podle výšky pásma, číslované kanály s citlivostí a okamžitou hodnotou. Téměř symetrický rozsah se vystředí. Numerické vzorky ani FFT se nemění. Ověřen snímek 1366 px, hotové sestavení a shoda telefonní kopie.

### TR10 – osciloskop na pracovišti

- Schéma i 3D panel sdílejí displej odvozený z měřených kanálů I a U. Každý se normalizuje samostatně pro náhled. Při zhuštění se zachová časové pořadí obou extrémů v každém sloupci. Kliknutí na displej otevře velký přístroj, knoflíky jsou pouze součást vzhledu.
- Ověřeno zapnutí, přecvaknutí na RU a otevření z displeje včetně 3D na PC. Mobilní náhled ověřen v Chromium a WebKit, shoda po obnovení 597 souborů. Sestavení dokončeno, test-tnc-scope včetně dvou sousedních extrémů ve 48 000 vzorcích prošel.

### TR10 – napájení, brum a paměť osciloskopu

- Nad displejem je samostatný název, vedle něj kontrolka. Vstupy mají řádek pod displejem. Zmenšená stopa zachovává oba extrémy sloupce.
- Napětí 25 až 124 % lze měnit i za chodu. Obálka přes dvě periody má spojitý průběh, mění se amplituda vstupu do stejného FEM jádra. Původní vzorky i okamžik sepnutí zůstávají v záznamu. Numericky ověřena návaznost toku, integrál napětí při změně amplitudy, návrat k dřívějším hodnotám a změna zadání uvnitř rampy. Zvuk je syntéza podle maxima toku a budicích ampérzávitů, nikoli akustické měření.
- Ustálený výpočet Yy naprázdno při 90°, po 4 s. Pro 50 / 75 / 100 / 124 % byl efektivní proud L1 v mA 213,85 / 310,10 / 432,59 / 829,68 a indukované napětí 2U ve V 18,00 / 27,01 / 36,02 / 44,70. Pátá harmonická proudu proti základní 1,22 / 1,02 / 2,60 / 15,18 %.
- Po vypnutí zůstává jedna dokončená část měření v paměti až do nového zapnutí. Při přepojení se nemění dřívější kanály. CSV obsahuje průběh nastavení zdroje, RMS u kurzoru používá stejné okno jako FFT.

### TR10 – Remanence

- Posuvník Remanence dočasně zobrazí smyčku toku sloupku U v závislosti na proudu a detail okolí nuly. Jde o nezávislou kvazistatickou úlohu stejného redukovaného pole při opačných proudech ve vinutích U a V, sekundár otevřený. Referenční cyklus ±1,2 A, k němu vzestupná větev ze zvoleného počátečního stavu. Procenta nastavují počáteční stav hysterezních proměnných. Výsledný tok pro ±100 % je ±93,51 µWb ve sloupku U.
- Zkontrolovány snímky při změně znaménka na PC a v mobilních emulacích Chromium 390 px a WebKit 393 px. Ověřen návrat na náhled sepnutí i zapnutí přímo z grafu. Telefonní kopie souhlasí. Při zkoušce zvuku měl Chromium při 124 % vyšší efektivní hodnotu zvukového signálu než při 50 %, po vypnutí ticho. Emulátor WebKit nemá AudioContext, tam ověřen provoz bez zvuku.

### TR10 – první cyklus při dvou amplitudách a označení 3D přístrojů

- Nahrazuje pevnou referenci. Dvě samostatné kopie jádra startují z téhož předepsaného zmagnetování. V obou proběhne první cyklus 0, kladné maximum, záporné maximum, 0. Při ±60 mA a ±1,2 A se sleduje tok sloupku U. Neuzavírat křivky uměle. Remanence je zde počáteční podmínka zvolené historie. Sama obecně neurčuje celou magnetickou historii. Viz Review of Hysteresis Models for Magnetic Materials, Energies 16 (2023), 3908, https://doi.org/10.3390/en16093908.
- Při nastavení −100 % a +100 % vyšly první kladné vrcholy toku 126 a 202 µWb při 60 mA a 1888 a 1880 µWb při 1,2 A. Test modelu ověřil spojitost větví, rozdíl sestupných větví a výchozí tok pro pět poloh.
- TR10 má vlastní čelní panely s popisy nad displejem, držák nekříží název přístroje. Ověřen pohled shora a celek při Yd s odpory i bez nich, obě krajní polohy v mobilním náhledu, klikání na displeje, test --tr10 a test-tnc-scope.

### TR10 – Zapínací a magnetizační proud transformátoru

- Název změněn v katalogu i dokumentu, tr10-naprazdno zachováno. Ve výkladu je osm návazných pokusů včetně 11-transformator, tr02-magnetizacni, mag02-hystereze a tr09-mereni. Ověřen přímý přechod na mag02-hystereze.
- Dva nezávislé vstupy před zapnutím. Počáteční zmagnetování určuje podepsaný stav vnitřních proměnných. Materiál Br nastavuje průsečík sestupné větve s osou B v mT. Hysterezní příspěvky 22 a 16 A/m jsou společně násobeny Hrev(Br)/38, Hrev(B)=B/(μ0·2000)+180·B·(B/1,5)^12. Zároveň se mění Hc. Výchozí model zachován, Br cca 95,5 mT. Není identifikace konkrétní oceli.
- Plný model tr10_fem.py Field(hyst=Hrev(Br)/38).run(Yy,angle=90,steps=240,cycles=1,steady=True) proti poslední periodě webu po 4 s při 100 % napětí, všech pólech současně, bez počátečního zmagnetování. Pro Br 30 / 95,50 / 180 mT efektivní L1 plný model 420,99 / 432,52 / 448,95 mA, web 421,06 / 432,59 / 449,03 mA. Největší relativní odchylka v normě celé periody přes všechny tři fáze 0,06004 %.
- Prošly test-tnc-scope včetně obou průsečíků Br a test-module-guide. Ověřen náhled na PC a v mobilních emulacích Chromium 390 px a WebKit 393 px, telefonní kopie souhlasí.

### TR10 · propojení odporové zátěže

Společný uzel zátěže Y má jedinou souvislou cestu se zaoblenými rohy a středovou odbočkou. Ověřeno zapojení Yd se zátěží 1 kΩ na PC a v emulaci Chromium 390 px a WebKit 393 px. Prošel test měření TR10 pro 1f, 2f a 3f i kontrola shody telefonní kopie.

### TR10 · nové zapojení a začátek měření

Změna zapojení vinutí, napájení nebo zátěže odpojí vodiče i sondy, vyčistí historii a zobrazí náhled sepnutí. V automatickém režimu další Zapojit připojí sestavu a zapne zdroj. Poslední záznam je dostupný do nového měření. Nové měření spustí zobrazení prvních tří period s automatickým měřítkem, kurzorem na prvním vzorku a zavřenou FFT připravenou na proud. Ověřen přechod z ustáleného stavu s FFT napětí a pevným měřítkem přes odpojení a paměť do nového měření v Chromiu 1366 a 390 px a ve WebKitu 393 px. Shoda telefonní kopie 597 souborů.
