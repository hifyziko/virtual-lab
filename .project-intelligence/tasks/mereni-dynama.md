# Zatěžování dynama · dc23-mereni

17. 12. 2026. Modul v direct-current/dynamo.html vychází z DC22. Zdrojová měření z 28. 11. 2016, tabulky 2–7, zůstávají místní. Ve webu je pouze 67 dvojic proudu a napětí. Bartoš a Skala, Měření na elektrických strojích, kap. 6.1, s. 94–96. Obr. 6.1 až 6.3. Hlavní vinutí je v derivačním zapojení přímo na kotvě, sériové vinutí je v zátěžné větvi. D1 a D2 určují směr sériového pole.

Štítkové hodnoty dynama jsou 110 V, 10 A a 1400 min⁻¹. Výrobce ani typ nebyly doloženy. Skříň s víky je návrh podle fotografie, nikoliv výrobní CAD. Pohon má za předlohu Siemens SIMOTICS GP 1LE1001, 1,5 kW, čtyři póly. Ustálené otáčky určuje zadání měření. Doba rozběhu, doběh a průběh při jiném nastavení buzení jsou názorné odhady. Nejde o identifikaci dynamiky z průběhu přechodového děje.

Poloha zátěže roste s odmocninou poměrné vodivosti. Rozsah odpovídá u každého zapojení poslednímu odečtu. Parametrické kubické proložení v pořadí poklesu odporu zachovává vratnou větev derivační charakteristiky. Neseřazovat podle proudu. Kontrola je v tools/test-generator-measurement.cjs.

Kontrola 17. 12. 2026. Test modelu prošel ve všech 67 bodech včetně maxim 5,6 A, 7,7 A a 4,1 A. V emulaci PC ověřeno 14 zdířek na desce v každém zapojení, z toho šest přímo na dynamu, 7 až 9 propojovacích vodičů, spuštění, ustálení, zápis dvojice bodů, doplnění ukázky, otevření výpočtu, rozebrání modelu, oba směry otáčení myší a přepólování po doběhu. V emulaci 360 a 390 px souhlasí navigace a není přesah šířky. Přichycení odkrytí na 72 % v Chromium a WebKitu. V místním sestavení je šedá varianta se servisními víky. Přesné označení dynama otevřené, chybí typový kód nebo čitelná fotografie štítku. Varianty B a C jsou jen místní návrhy.

Kontrola přesnosti polohy. Při posunu tlačítkem Další poloha se na dílku odpovídajícím setinám procenta vybere přesně původní dvojice. Testuje se všech 67 poloh. V konečném PC sestavení byl odečet 103,60 V a 2,000 A v derivačním kompaundním zapojení, výkon 207,20 W a odpor 51,80 Ω. Ověřen ruční vodič, vrácení kroku, výpočet kliknutím v grafu, CSV s vlastním měřením a ukázkou, nová úloha a výklad.

## Kostra a póly podle fotografie · 17. 12. 2026

Původní návrh se čtyřmi víky nahrazuje válcová kostra podle poslední fotografie, s plným pásem a přezkou přes komutátor a kartáče na straně spojky. Na volném konci hřídele je ventilátor s větraným krytem. Osm přímých lopatek je názorná volba. Na požadavek vyučujícího vede každá řada tří velkých šroubů k hlavnímu pólu a řada tří malých k pomocnému. Pro zobrazení zvoleny čtyři hlavní póly, čtyři pomocné, čtyři kartáče a 24 drážek. V measurementArmature je krok cívky šest drážek, v DC22 a SM13 zůstává dvanáct. Odkaz SIMO (http://cz.motor-simo.com/electric-motor/dc-motor/simo-dc-motor.html) popisuje řadu Z2. Výrobce, rozměry ani počet pólů konkrétního laboratorního dynama nejsou doložené. Ze Z2 se nepřebírají žádné hodnoty do modelu měření. Horní šestice zdířek na plášti zůstává pro zapojování dostupná.

Po změně prošla kontrola SM13, DC22 a všech 67 bodů DC23. Vykreslené modely ověřeny v obou osách tažení. Vysunutí krytu patří jen k servisu. Při měření i při průhledu zůstávají oba kryty v provozní poloze. Při 15 % je částečně průhledný, při 28 % jsou vidět kartáče, při 58 % upevnění hlavních i pomocných pólů. Test geometrie ověřil 24 lamel a kroky cívek 6 a 12 drážkových roztečí. Telefon 390 px a shoda zdrojů prošly.

## Vlastní chlazení DC23 · 17. 12. 2026

Konstrukční předloha pro vnitřní ventilátor je stejnosměrný motor П-41 pro ЭР2, [obr. 72 a popis](https://scbist.com/scb/uploaded/elektropoezda/er2r_23.html), [řez](https://scbist.com/scb/uploaded/elektropoezda/er2r_75.png). Čtyři hlavní póly (7), čtyři pomocné (9), ventilátor (12) na hřídeli mezi vinutím kotvy (11) a štítem (13), ložisko (14) ve štítu. Výstup hřídele a provozní údaje zůstávají podle našeho soustrojí. Přesný typ laboratorního stroje není doložen. Do webu přidán jen odkaz na zdroj.

Tato úprava nahrazuje předchozí plný pás nad kartáči děrovaným pásem se stejnou přezkou. Předpokládaná cesta vzduchu od komutátoru mezi póly k oku odstředivého ventilátoru a ven po obvodu vychází z [odsávacího uspořádání, kap. 1.3, obr. 1.12a](https://libr.aues.kz/facultet/eef/kaf_e_i_apu/37/umm/eiapu_2.pdf#page=19). Šipka A na obr. 72 určuje směr pohledu. Vlastní průtok se nepočítá. Jho je duté, mezikruží odděluje sací stranu, lopatky směřují otevřenou stranou k vinutí. Výdechové štěrbiny leží mezi žebry. Při průhledu 28 % se skryjí plechové kryty, štít s ložiskem zůstává.

Po sestavení DC23 lokálně ověřeny v Three.js čtyři lomené dráhy po sedmi úsecích od štěrbiny u kartáčů přes mezipólové prostory a ventilátor k výdechu, v klidové poloze bez zásahu geometrie. Nejde o výpočet proudění. Zkontrolovány pohledy při 0, 28 a 58 %, změna snímku za chodu při 1 400 min⁻¹, tažení v obou osách, telefon 390 px a shoda všech 538 souborů. Prošly testy SM13, DC22, DC23 (67 odečtů, šest charakteristik), vinutí, sestavení včetně odloženého načítání a audit zdrojů.

## Provedení vnitřku podle videa a společný Siemens · 17. 12. 2026

Poslední volba pro DC23 jsou čtyři hlavní a čtyři pomocné póly. Šestipólový návrh byl v průběhu práce opuštěn. Ze svorkových 110 V, 10 A a 1 400 min⁻¹ se nedá určit počet pólů dynama. Vztah pro indukované napětí závisí i na toku na pól, počtu vodičů a paralelních větví. Pro pohon při 50 Hz odpovídají 1 400 min⁻¹ asynchronnímu motoru se čtyřmi póly (1 500 min⁻¹ synchronně). Siemens má v SM13 a DC23 přímo společnou funkci measurementSiemens v transformator/mereni-rig.js. Zachovány původní parametry jednotlivých měření, v DC23 softstartér.

Konstrukční podklad od vyučujícího je video Tracing Science, Inside a Massive 1 Megawatt DC Motor – Detailed 3D Animation. Záběry cívek a pólů 11:22 až 14:11 ukazují osm hlavních pólů a kompenzační vinutí. Vrstvy a čela kotvy, lamely a praporky 23:38 až 25:59. Kartáče, pružiny, ramena a měděné přívody 27:27 až 28:14. Video zůstává místním podkladem. Geometrie je parametrická. Záběry se nepublikují. Malé dynamo má jinou velikost, větrání a počet pólů. Rozměry a počty drážek, sekcí, lamel, kartáčů a vodičů jsou konstrukční volbou pro názornost. Sériové zapojení v měření se nemění. Do vyhodnocení se kompenzační vinutí nepřidává jako samostatný měřený obvod.

V 3D modelu DC23 je 48 drážek, devět paketů, dvě sekce na drážku, 96 lamel, krok cívky 12 drážek a čtyři ramena po třech kartáčích. Podélné části a čela vinutí využívají dvě radiální vrstvy, vývody navazují na sousední lamely. V 28 % se ukážou kartáče, v 58 % póly, v 82 % kotva a při plném odkrytí vinutí bez plechů a klínů. Kód pro budič SM13 a DC22 zůstává u 24 drážek a jedné sekce na drážku.

Kontrola po dokončení. V místním sestavení ověřen detail kartáčů při 42 % se zvětšením a posunem, čelní pohled při 58 %, kotva při 82 a 100 %, vizuální změna při 1 400 min⁻¹, tažení v obou osách v DC23 i SM13. Kontrola průchodnosti čtyř lomených drah v klidu opět bez kolize. Telefon na 390 px v obou modulech, shoda 538 souborů. Sestavení, testy měření včetně všech 67 bodů, rozteče 12/24, 6/24 a 12/48 a počtu lamel, audit a kontrola indexu prošly. Bez publikace.

## Oprava vinutí a měřítka malého dynama · 17. 12. 2026

Rozhodnutí vyučujícího nahrazuje předchozí převzetí kompenzačního vinutí a paralelních uhlíků ze stroje o výkonu 1 MW. Laboratorní dynamo nemá kompenzační vinutí. Čtyři hlavní nástavce jsou hladké. Každý hlavní pól nese budicí cívku F1–F2 a samostatnou nízkozávitovou sériovou cívku ze silnějšího vodiče D1–D2. Na čtyřech pomocných pólech zůstává jejich vlastní vinutí. Při základním zapojení jsou D1 a D2 rozpojené. Při zařazení do větve zátěže určuje záměna D1 a D2 souhlasné nebo nesouhlasné působení obou budicích polí. Smysl zapojení a naměřená data jsou zachované.

Proporce podle fotografií řezů [EDIBON EMT4-S](https://www.edibon.com/en/cutaway-dc-compound-excitation-motor-generator) a [EMT5-S](https://www.edibon.com/en/cutaway-dc-shunt-series-compound-excitation-motor-generator). U DC23 jeden radiální držák s jedním uhlíkem, tlačnou pružinou a ohebným přívodem na každém ze čtyř ramen. Kratší a užší komutátor, čela s bandáží a nízkými vývody, jeden paket s polouzavřenými drážkami. Jedna sekce na drážku, 48 lamel, 48 drážek, krok 12 drážek. Jiskření vychází z polohy hrany skutečně vykresleného uhlíku. Počet závitů a rozměry jsou názorné odhady, konkrétní typ laboratorního stroje a přesné provedení nejsou doložené.

V sestavení ověřeny počty 4 hlavních pólů, 4 cívek D1–D2, 4 cívek F1–F2, 4 uhlíků a 48 lamel. Ověřen pohled na komutátor, čelo stroje a obnaženou kotvu, přepínání D1/D2 oběma směry, změna snímku za chodu na 1 400 min⁻¹, tažení v obou osách, průchodnost ve čtyřech kvadrantech a všech 67 bodů. Prošly SM13 a DC22, test kroků vinutí a rozměrů komutátoru, kontrola telefonu 390 px, shoda 538 souborů a audit. Bez publikace.

### Vizuální doplnění podle snímků Nikity Babkina

Uživatel doplnil devět pohledů z modelu [Electric motor DC real-time model](https://www.turbosquid.com/3d-models/3d-dc-electric-motor-model-1784924), viz též [ukázka rozebrání](https://www.youtube.com/watch?v=XPhSqgCGfjA&t=33s). Štítek na devátém snímku uvádí 37 kW a 91,1 A. Zachován malý laboratorní stroj 110 V, 10 A s jedním uhlíkem na každém rameni, krátkým komutátorem, vlastním pláštěm a šesti přístupnými zdířkami. Podle předlohy zvýrazněné vrstvení plechů kotvy, izolace hlavních pólů, traverza a osazení hřídele. Ventilátor má šest přímých lopatek a tvarovaný kovový kotouč. Geometrie je vytvořena lokálně v Three.js, žádné obrázky, textury ani soubory cizího modelu se nepřebírají.

Po doplnění detailů zkontrolovány rozměry oběžného kola a náboje vůči pevným dílům, čtyři průchozí dráhy, počty hlavních a sériových cívek, uhlíků a lamel, detail držáků, čelní pohled a kotva. Přepnutí D1/D2 tam i zpět, otáčení při 1 400 min⁻¹, tažení v obou osách a telefon 390 px ověřeny v aktuálním sestavení. Testy všech 67 bodů a sdílené kotvy, shoda telefonu a audit prošly.

### Pohon a budicí reostat · 17. 12. 2026

Siemens označuje pouze čtyřpólový pohon. Softstartér má vlastní stupnici bez výrobce. Drážkovaný stator v průhledu i příčný řez v pohledu Pole AM sdílejí 36 drážek, cívky mají krok 9 drážek, tři drážky na pól a fázi. Příklad dvouvrstvého vinutí podle Bharat Skills, Electrician SEM 3, Trade Theory, s. 175. Volba drážek a 28 tyčí klece je modelová. Siločáry znázorňují dvě pólové dvojice, geometrie je analytická. Pole se při 50 Hz otáčí rychlostí 1 500 min⁻¹, klec sleduje rozběh soustrojí na 1 400 min⁻¹. V řezu je obojí zpomaleno stokrát. Po vypnutí pole zmizí a po doběhu se vrátí ukázka. Ověřeno na snímcích za chodu a při doběhu, kontrola otáčení myší v obou osách, test 36 zubů a obou vrstev.

Uživatel chce vedle zátěže samostatný budicí reostat. V derivačním režimu zdroj vystřídá R1–R2 mezi A1 a F1, F2 je spojeno s A2. Dvě nezávislá táhla. Uživatel potvrdil dva samostatné grafy podle buzení. Křivky rozlišují i nastavení reostatu. Protokol z roku 2016 neuvádí rozsah reostatu. Poloha 5 % je zvolena pro 110 V naprázdno při 1 400 min⁻¹. Mimo referenční body používá dynamo-model.js poměrný odpor 0,85 + 0,03 krát poloha v procentech a kladný průsečík magnetizační charakteristiky s odporovou přímkou. Remanence 2 V a asymptota 167 V jsou odhady. Princip podle NJIT, ECE 342, Load Test of DC Generator, obr. 8.2. Model každou polohu zátěže kalibruje na daný odečet. Hodnoty odporu v ohmech neuvádět bez dalšího měření.

Ověření. Prošlo všech 67 bodů i test nezávislosti obou ovladačů ve všech šesti zapojeních. V aktuálním webu ověřen tah zeleným jezdcem, naprázdno 110 V, první zatížený bod 101,2 V a 1,9 A. Změna Rb z 5 na 80 % ponechala Rz na 53,263158 Ω, napětí kleslo na 9,04 V. Ověřeno uložení tří bodů včetně oddělení nesouvisejících bodů v grafu, výpočet a CSV, návrat k předešlému nastavení po změně zapojení, snímky v telefonu 390 px, shoda 542 souborů a audit. Rozsah Rb v ohmech a magnetizační charakteristika zůstávají nedoložené.

### Korekce po kontrole soustrojí · 17. 12. 2026

Pohled Pole AM a jeho popis byly na přání uživatele odstraněny. Uživatel měl na mysli pole stejnosměrného stroje, nakonec rozhodl výpočet a zobrazení pole vynechat. V DC23 zůstávají pohledy Celek, Dynamo, Kotva, Čelně a Pohon. U pohonu Siemens se zachovává čtyřpólová topologie, tři barevně rozlišené fáze a 36 drážek. Vsypávané vinutí je tvořené uzavřenými kulatými vodiči v odstupňovaných řadách a svázanými čely. Počet zobrazených vodičů je názorný.

Na dynamu byla odstraněna červená značka i barevný povlak jha, zachována struktura litiny a štítek. Rozměry radiálních šroubů a podložek mají opravený poměr v ose hřídele. U vnitřního ventilátoru je podle fotografie řezu EDIBON EMT4-S otevřená strana lopatek u kotvy, nosný kotouč u ložiskového štítu. Pro malý stroj zvolen kompaktní tvar, dvanáct přímých lopatek se zaobleným náběhem a zesílenou patou. Tato volba nahrazuje předchozí model šesti lopatek velkého stroje z obrazové předlohy. Skutečný počet lopatek ani přesná konstrukce měřeného stroje nejsou doložené.

Ověření konečné úpravy. V DC23 prošlo všech 67 referenčních bodů, kontrola polohy obou vrstev vodičů vůči zubům i vůle čel vůči ventilátoru pohonu. U dynama byly bez průniku čtyři kontrolní dráhy po sedmi úsecích od štěrbin u kartáčů přes mezipólové prostory ke kolu a výdechu. Nejde o výpočet průtoku. Ověřen detail pláště, čela kotvy, kolo i tažení v obou osách, nepřítomnost volby pole a 548 souborů telefonní kopie. Lokální výstup prepare-web v Chromiu i WebKitu při 390 px bez přesahu. V bezokenním WebKitu pro Windows byla plocha WebGL na snímku celé stránky bílá i ve starší verzi. Přímý odečet plátna hned po renderování zobrazil správně ventilátor i vinutí. Skutečné Safari na telefonu nebylo testováno. Index, audit a postupné načítání prošly.

### Vnější ventilátor pohonu Siemens · 17. 12. 2026

Podle fotografie uživatele má pohon v DC23 na volném konci hřídele černý ventilátor se dvěma otvory v přírubě, nábojem, mělkým kuželem, lemem a osmi rovnými lopatkami. Kolo je na straně za štítem, oddělené od vinutí. V pohledu Pohon se na 28 % odkryje pod pevnou mřížkou. Kolo a čelní deska používají původní geometrii z AM06 přenesenou do sdílených funkcí measurementCoolingFan a measurementFanGrille. AM06 má zachovány původní rozměry. Profil krytu a rozměry u Siemensu jsou přizpůsobené modelu. Ventilátor dynama beze změny. Přenos dokončeného snímku do dotykového WebKitu jako v AM06 vyřešil prázdnou plochu v náhledu DC23.

Kontroly po sestavení prošly. Naměřené hodnoty DC23 v 67 bodech, geometrie osmi lopatek, dvou otvorů a vůle k pevným dílům, zavřený kryt, průhlednost 28, 58 a 72 %, pohyb kamery oběma směry a otáčení při chodu. Zkontrolován řez AM06, shoda 548 souborů telefonu a zobrazení DC23 přes HTTP z prepare-web při šířce 390 px v Chromiu i WebKitu včetně snímků celé stránky. Fyzický telefon nebyl použit. Audit a index bez chyb.

### Vypínač zátěže K · 17. 12. 2026

Podle druhé fotografie je na bakelitové základně středový pohyblivý nůž a dvě čelisti. V úloze se používá pravá čelist. K1 a K2 jsou mezi výstupem ampérmetru a Z+, voltmetr zůstává na dynamu. Rozepnutí ponechá polohu jezdce. Výchozí K je rozepnutý, jezdec na prvním nenulovém měřeném bodu dané řady. CSV rozlišuje stav K a polohu jezdce. V panelu, schématu, 3D a protokolu je jediný stav K.

Výboj je názorná animace řízená výkonem těsně před rozpojením, nikoli výpočet plazmatu. Zvuk je syntéza v measurementAudio se společným vypínáním. Ověřeno šest zapojení, 67 odečtů, nezměněný jezdec, kliknutí přímo na 3D páku oběma směry a snímky rozepnutí pod proudem. Příklad při 85 % a plném cizím buzení přechází z 92,27 V a 6,364 A na 110 V a 0 A. Web Audio v emulaci vydalo jen mechanické cvaknutí 85 ms při nulovém proudu, se zátěží 25 a 90 % celkem 236 a 386 ms. Kontrola emulovaného telefonu v Chromiu a WebKitu při 390 px bez vodorovného přesahu. Žádné externí nahrávky pro vypínač.

Přepínání ve 3D, na desce a z grafů, vypnutí zvuku z hlavičky a obě osy tažení ověřeny v Edge. Tlačítka protokolu uspořádána po dvou. Zvuk ověřen z parametrů a amplitudy vytvořených bufferů, ne poslechem na školních reproduktorech.

### Soustrojí podle videa stanoviště · 18. 12. 2026

Autor potvrdil čtyři hlavní póly stejnosměrného stroje a vyloučil Siemens jako výrobce asynchronního pohonu. Tato informace nahrazuje starší identifikaci pohonu. Soukromá předloha IMG_0260.mov ve složce stejnosmerne_motory_podklady zachycuje plášť, přezky a svorkovnici dynama (0–14 s), šedý žebrovaný pohon, jeho mřížku a boční skříňku (17–32 s), upínky, lože a kryt spojky (41–60 s). Do webu vstupuje geometrie Three.js. Podle polohy přezek je komutátor v modelu na volném konci. Vnitřní konstrukce, počet drážek, poměry rozměrů a provedení svorek jsou aproximace. Měřicí deska a ovladače zachovávají výukové uspořádání. Červená značka zůstává podle předchozího rozhodnutí vynechaná.

V Chromu ověřeny oba směry tažení, detail dynama a pohonu, kotva a čelní pohled při průhlednosti 58 % se čtyřmi hlavními a čtyřmi pomocnými póly. Zapojení, rozběh, plné cizí buzení a zátěž 85 % při 1400 ot/min daly 92,27 V a 6,364 A, po rozepnutí K 110 V a 0 A. Prošlo 67 bodů DC23, shoda 548 souborů telefonu a navigace při 360 a 390 px. V emulaci Chrome zkontrolovány snímky dynama na obou šířkách. Fyzické rozměry a výrobce pohonu zůstávají neurčené.

### Poloha pólů a provedení pohonu · 18. 12. 2026

Podle autora a záběrů v časech 2 a 15 s mají být vidět dvojice ocelových šroubů pouze nad hlavními póly. Hlavní póly do X a pomocné do + jsou odvozené z polohy dvojic vůči oku. Řady se opakují po 90°, rozteč uvnitř dvojice je souměrná vůči středu paketu. Uchycení pomocných pólů není doložené. Vnější tvar pohonu podle 19–29 s má rovnoběžná žebra, zaoblený kryt, svorkovou skříň vlevo při pohledu od ventilátoru a mřížku bez visačky.

Provedení čel klece, čtyř lopatek, výstupků a stupňů hřídele vychází z místních předloh MODELY/AM3, electric-motor-3d-model-58af59544b.webp a electric-motor-3d-model-cbb9b8aa5d.webp. Počet 28 tyčí a zešikmení jsou předpoklady modelu. Pohon se otevře se zavřeným krytem. Při průhlednosti 88 % lze prohlédnout paket, při 100 % tyče se zkratovacími kruhy. V Chromu ověřen vzhled těchto stavů, čelní pohled při 58 %, tažení v obou osách, zapojení, rozběh a odečty při vypínání K (92,27 V a 6,364 A před rozepnutím, 110 V a 0 A po něm).

### Přívod pohonu · 18. 12. 2026

Na přání autora je smotaný světlý kabel z videa vynechaný. Černý přívod spojuje boční vývodku svorkové skříně s konektorem softstartéru. V pohledu Pohon se softstartér zobrazuje s přívodem až do odkrytí vinutí. V Chromu ověřen detail vývodky po otočení, celkový pohled, rozběh a odečty při sepnutí a rozepnutí K.

### Živé schéma, pohon a profil b · 18. 12. 2026

Schéma vychází ze skutečných propojení. Vedení doplňuje chybějící vodiče čárkovaně, pokročilý režim bez předlohy. Sériové vinutí leží ve spodní větvi kotvy, bez použití je skryté. K má dvě stálé polohy. Spuštění nevyžaduje vzorové zapojení. Sled fází mění směr, obrácené derivační buzení při původním směru ponechá zbytkové napětí. Výrazné varování patří havárii. Model rozpoznává cesty v této úloze, není obecným řešičem sítí. Pokles otáček, zvuk a vibrace při velkém zatížení jsou výuková aproximace. Černý kabel má plynulý oblouk.

Na přání autora jsou drážky rotoru AM a 28 zešikmených tyčí podle obrázku b. Dva kruhové oblouky spojují společné tečny, úzké ústí zůstává volné. Poměry jsou odhadnuté z předlohy. Pohon při průhlednosti 88 % odkryje průřezy, při 100 % vrátí čelní kruh. V Chromu ověřen detail čela, celá klec, pohyb myší v obou osách, všech šest schémat, K v obou kartách, změna směru, 2 V při opačném buzení a odpojení při zkratu kotvy. Ověřen konvexní obrys tyče, test-generator-measurement a přepínač na telefonu 360 a 390 px.

### Budicí reostat · 18. 12. 2026

Podle autora je reostat vždy součástí stanoviště. Cizí buzení používá B+ → R1, R2 → F1, F2 → B−. Derivační zapojení vede z A1 přes reostat a vinutí do A2. Nezávislý regulátor zdroje u cizího buzení zůstává. Zelená část ve značce udává zařazený odpor od R1, při 0 % je vyřazen celý reostat. Při přemostění R1–R2 poloha jezdce buzení neovlivní. Pro cizí buzení je proud odhadnutý z poměru odporů s referencí při 5 %, přesné odpory nejsou známé. Výpočtový test prošel pro všech šest zapojení s rozepnutým i sepnutým K, pokles zařazeného odporu vede při pevných otáčkách a správné polaritě k růstu napětí.

### Vedení kabelů 3D

Propojky voltmetru vedou za přístroji, vodiče vypínače kolem okrajů přístrojů a zelené přívody kolem zdroje. Přístrojové svorky jsou v různých řadách. U společných svorek se pořadí zástrček řídí druhem vodiče. Na všech šesti vzorových zapojeních prošla vzorkovaná kontrola vzdálenosti os kabelů vůči průměru 0,054 v modelových jednotkách i při opačném pořadí montáže. Libovolné chybné spoje ani všechny projekce tím nejsou pokryty.
V Chromu ověřen pokles zařazeného odporu ze 100 přes 50 a 5 na 0 % pro všech šest zapojení, při rozepnutém i sepnutém K a stálých otáčkách. Naprázdno s cizím buzením postupně 57,75 / 77 / 110 / 115,5 V, s derivačním 7,03 / 37,79 / 110 / 118,49 V.

### Samostatné měřicí řady

Nová řada v liště na obou kartách oddělí následující body i při stejném zapojení. Nemění zapojení, chod, polohu K ani nastavení. Tlačítko se zpřístupní po prvním vlastním bodu řady, počitadlo u Uložit patří aktuální řadě. Číslo je v protokolu, detailu i CSV, čtyři tvary značek se střídají. Ukázkové body jsou oddělené. Vymazat a Nová úloha vrátí číslování na 1. V Chromu ověřeny dvě oddělené křivky při stejném nastavení, další řada při jiném buzení, zachování sepnutého K, CSV, vrácení bodu a vymazání.

### Křivky při proměnných otáčkách a lineární proložení

Řadu už nedělí neustálené otáčky, poloha reostatu ani zdroj. Seskupení vychází z čísla řady a zapojení, ukázka zůstává samostatná. Křivka i spojnice sledují zatížení kvůli návratu charakteristiky. Přímka je regrese napětí na absolutní hodnotě proudu metodou nejmenších čtverců, jen mezi krajními naměřenými proudy. Při shodných proudech není určena. Test modelu i Chrome prošly s pěti body měřenými při změně otáček a druhou řadou s proměnným odporem. Ověřena jedna souvislá křivka, čtyři úsečky a samostatná přímka pro každou řadu i rovnice v detailu.

### Směry napětí a toků

Všech šest zapojení v malém i velkém schématu ukazuje směr indukovaného napětí od záporného ke kladnému kartáči a směry toků vůči remanenci. Tok hlavního vinutí u derivačního buzení závisí na směru otáčení i zapojení F1 a F2. Tok sériového vinutí závisí na skutečné cestě proudu přes D1 a D2. Šipky ukazují pouze směr. Při nulovém proudu či napětí se zobrazí čárkovaná předpověď, při chybějícím propojení pomlčka. V Chromu ověřeno všech šest schémat. Při opačném F1/F2 s rozepnutým K zůstaly při 1400 ot/min 2 V. Po zastavení a obrácení sledu fází při −1400 ot/min se buzení obnovilo na −110 V. Prošel test-generator-measurement včetně směrů po záměně svorek a změně sledu fází.

U šipek jsou pouze značky veličin. Odstraněny slovní vztahy „proti“ a „ve směru“, skupina šipek vycentrovaná mezi vodiči. Výklad vzájemného působení toků zůstává v návodu.
