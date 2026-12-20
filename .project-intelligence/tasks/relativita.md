# Magnetismus očima relativity

em25-relativita v elektromagnetismu. Zdroje versions/vyvoj/m_files/relativity, společná mřížka Conductivity.metalLattice, styl Maxwellových rovnic. Rychlosti ve solve jsou podíly vůči c, osa y nahoru, kladné Bz ven z obrazu. V kovu počítat výslednou hustotu přímo jako L*g*w*u. Rozdíl téměř shodných hustot zaokrouhlení zničí. Dolní vodič v poslední volbě má vlastní drift a síla se vztahuje na délku. Animace jsou schematické.

20. 12. 2026 prošlo node tools/test-relativity.cjs (18 dvojic), build-release včetně test-progressive a indexu, telefonní shoda 602 souborů a navigace 360/390. Snímky osmi kroků přes skutečný odkaz 1366, 800 a 390. Telefonní adaptér má ponechat vlastní hlavičku pokusu. Bez publikace.

## Prostorová mřížka a nová grafika, 20. 12. 2026

Na přání uživatele převzat model pokusu P = UI (em18-vykon). Společný zdroj teorie/conductor.js obsahuje projekci, ovládání kamery, periodickou mřížku, trajektorie i výběr sledovaného elektronu. EM18 používá původní vykreslení. EM25 používá vlastní materiály a řez mědí v relativity/scene.js. Skripty jsou v tools/build-em-wave.cjs a v seznamu webFiles. Telefon naležato má postranní ovládání, přepínač pozorovatele v kroku 5 je ve scéně.

Při obrácení proudu mění směr střední pohyb. Lomená stopa elektronu pokračuje. Graf používá nezabalenou podélnou souřadnici, takže přechod koncem periodického úseku neskáče. Jde o názorné měřítko. Fyzika a omezení modelu jsou v dialogu, zdroj k polím Feynman, Leighton, Sands, The Feynman Lectures on Physics II, 13–3 až 13–6. Ve společném průvodci je em25-relativita propojen s em18-vykon a em24-maxwell.

Ověřeno sestavení a test-progressive, test-module-guide a test-relativity (18 kombinací rychlostí, 20 porovnání grafu s vykresleným elektronem). U šesti snímků EM18 se po rozdělení zdroje nelišil žádný kanál o více než 2 z 255. Vykreslené tažení doprava a dolů ověřeno na předních iontech. Všech osm scén přes rozcestník při 1366, 800 a 390 px, emulace Chrome a WebKit nad lokálním HTTP výstupem prepare-web při 360 a 844 px pro EM18 a EM25. Ověřena shoda 604 souborů telefonní kopie a navigace při 360 a 390 px. Bez publikace.
Závěrečná kontrola node tools/project/check.cjs prošla včetně testu průvodce, fyzikálních modelů a auditu veřejných zdrojů.

## Plynulé přechody, kontrakce a vektorový detail, 20. 12. 2026

Při přechodu z Driftu na Neutralitu se podélný řez stáčí do kruhu. Dvě smyčky se po krátké prodlevě automaticky rozvinou. Návrat i přerušení navazují na aktuální polohu. Při omezení pohybu v systému lze rozvinutí vyvolat tlačítkem. Ohyb znázorňuje přechod mezi modely. Podél každé řady je při ohybu 32 rovnoměrně rozložených značek. Směr proudu a driftu je v ovládání a scéně rozlišený.

Pokus A na kartě Kontrakce drží první částici na místě a porovnává vzdálenost krajních částic téže desítky v obou soustavách. V názorném režimu při 0,8 c vychází L/L₀ = 0,6. Pokus B měří počet středů v pevném polouzavřeném okně. Pro zkrácení v kovu se používá stabilní výraz w²/(1+1/γ), kde w je v kódu podíl rychlosti pozorovatele a c. V kroku Hustoty mají oba detaily stejnou stupnici.

Hlavní výkres i graf posunu v EM25 jsou SVG. Mřížka sdílí projekci, řízení pohybu a souřadnice s EM18 přes teorie/conductor.js. Znaménka mají uzavřené obrysy. Otevřený vodič používá kruhový oblouk a úplná smyčka přesné kružnice bez styku konců. Při kontrole detailu při pětinásobném zvětšení ověřeno 64 vektorových značek bez rastrových obrázků. Původní EM18 má všech šest kontrolních snímků shodných s výchozími.

Prošlo sestavení včetně test-progressive, test-module-guide a test-relativity. Počítadlo testů rychlostí opraveno z pevného údaje 18 na skutečných 24 dvojic ve dvou režimech. Dále 20 porovnání mřížky s grafem bez kontextu Canvas a 96 ověření obou ohybů. Z rozcestníku ověřeno osm karet, přerušení ohybu, návraty a změna pozorovatele při 1366, 800 a 390 px. Ve vykresleném pokusu ověřeno tažení přední části doprava, dolů a posun se Shiftem. Telefonní kopie má shodu 604 souborů, navigace prošla při 360 a 390 px. Místní výstup prepare-web ověřen v Chromiu a WebKitu v dotykové emulaci. Pro EM25 zmenšena výška scény na telefonu naležato o místo hlavičky a karet. Nyní je celá smyčka vidět na 740 × 360 a 844 × 390. Bez publikace.
V dotykové emulaci 390 px odpovídají oba směry otáčení gestu. Dva prsty posunuly model o naměřených 25 a 28 px při stejně velkém gestu. Kontrola proběhla na vykreslených středech předních iontů sledovaných mezi snímky. Při rotaci se mění hloubkové pořadí částic.
Po souběžném sestavení rozcestníku s další závislostí EM24 byla telefonní kopie znovu obnovena a ověřena shoda všech 605 souborů. Zdroj scény EM25 má v sestavení totožný kontrolní součet.

## Indukce a lokální rovnoběžnost, 20. 12. 2026

Na kartě Neutralita má uzavřený vodič vektorový řez magnetickým polem, tečnou siločáru indukovaného pole a samostatné ukazatele směru proudu a driftu. Průběhy toku, indukovaného napětí a proudu mají společný časový kurzor a poměrné stupnice. V idealizaci předepisujeme celkový magnetický tok, zanedbáváme odpor a zachováváme setrvačnost elektronů. Nejde o výpočet vnějšího zdroje, vlastní indukčnosti či rozložení pole skutečné cívky. Kladné znaménko proudu zvoleno proti směru hodinových ručiček, tok kladně z roviny. Půlkosinusová změna toku v čase animace 3,8 s má nulovou derivaci v obou koncích, při změně povelu se vychází z dosažené hodnoty. V poměrných veličinách je tok roven zápornému proudu. Změnu znaménka proudu při obrácení je potřeba oddělit od okamžitého směru indukovaného pole.

Na přání uživatele druhá smyčka přichází 3,8 s, přehled setrvá 2,8 s a následuje přiblížení 3,35 s. Přibližuje se výřez šířky 2r při zachování R = 2r. Po 1,1 s se v pevném měřítku během 5 s zvětšuje R až na 100r. Smyčky se fyzicky nerozpojují. Ve výřezu se zachovává podélná rozteč značek podél střednice. Posuvníkem lze automatický růst převzít. Kóty zobrazují nejmenší odstup os r a odstup na kraji ve vzdálenosti r od středu výřezu. Relativní přírůstek je 2 / (k + √(k² − 1)), kde k = R/r. Pro k = 2 vychází 53,6 %, pro k = 100 přibližně 1 %. Čárkované tečny ukazují, kde je náhrada přímkami použitelná. Výklad a postup jsou v dialogu.

Prošlo sestavení s test-progressive, test-module-guide a test-relativity včetně osmi změn toku, 40 kontrol Faradayova zákona, 101 měřítek přiblížení a sedmi poloměrů. Po sestavení ověřeny přechody, přerušení, pauza, návrat, ruční volba poloměru a kontrakce přes rozcestník při 1366, 800 a 390 px. Navigace při 360 a 390 px, shoda 605 souborů telefonní kopie. Lokální výstup prepare-web v dotykové emulaci Chromium a WebKit při 360 × 800 a 844 × 390 včetně obrácení proudu, přiblížení, pozastavení a návratu. Bez publikace.

## Vzhled měděného vodiče, 20. 12. 2026

Uživatel upozornil na podobnost kruhové scény s ložiskem. EM25 nyní kreslí užší svazek měděných drátků s vektorovými šroubovicemi podél průběžné střednice. Při stočení se po dvou otáčkách spojí protilehlé konce každé promítnuté stopy. Zakončení odlesků u okraje válcového povrchu přechází do hladké mědi. Splétání je pouze výtvarné. Ve fyzikálním modelu je stále jediný homogenní vodič. V modulu P = UI se nic neměnilo.

Na kartě Neutralita je výchozí průhled v horní čtvrtině vodiče s plochými znaménky. Volbou v panelu lze průhled zavřít nebo rozšířit na celý obvod. Volba mění pouze viditelnost. Rozložení 32 kladných a 32 záporných značek, fáze driftu ani průběh indukce se nerestartují. Pole je vyznačené tečkami či křížky v otevřené ploše mezi dráty, bez středového disku. Dvě smyčky používají tutéž kresbu a místní průhledy v sousedních obloucích.

Ověřeno test-relativity včetně kontroly 54 spojů vykreslených šroubovic, test-module-guide a sestavení s test-progressive. V prohlížeči byl prověřen pětinásobný detail, režimy zobrazení, změna směru proudu, zastavení a opakování přechodů při šířkách 1366, 800 a 390 px. Místní výstup prepare-web v dotykové emulaci Chromia a WebKitu při 360 × 800 a 844 × 390, kontrola nulového a plného počtu viditelných značek i výchozího průhledu, navigace 360/390 a shoda telefonní kopie. Bez publikace.

## Hladký drát a názvy sil, 20. 12. 2026

Předchozí grafiku svazku s průhledem uživatel vnímal jako zkroucený vodič s drážkou. Nahradilo ji souvislé stínování kulatého měděného drátu pomocí SVG přechodů v celé animaci od ohybu k rozvinutí obou smyček. Kladné a záporné značky leží přímo v kresbě vodiče. Na kartě Neutralita lze zobrazit horní oblouk, celý obvod nebo samotnou měď. Viditelnost značek nemění počty nábojů ani drift. Vektorové šipky a kóty nemají bílou podkresbu. Krajní kóta má vynášecí čáry od os vodičů na hranici výřezu, aby se hroty nekryly se znaménky iontů.

Poslední karty i jejich oddíly v Ovládání a výklad se jmenují Elektrická síla a Magnetická síla. Na sedmé kartě obrať rychlost zkušebního elektronu a pak ji nastav na nulu. Na osmé zvol nenulovou rychlost a přepni soustavu. V laboratoři vysvětluje sílu magnetická složka, v soustavě zkušebního elektronu elektrická. Magnetické pole v soustavě elektronu zůstává, jeho magnetická síla je zde nulová.

Prošly test-relativity (24 dvojic rychlostí, 20 kontrol stopy, 96 kontrol ohybu vodiče, 8 průběhů indukce a 40 kontrol Faradayova zákona, 101 měřítek, 7 poměrů poloměru a odstupu, 5 délek kót), test-module-guide, build-release s test-progressive a audit souborů. V sestavení zkontrolovány všechny karty při šířkách 1366, 800 a 390 px, opačné i nulové rychlosti, změna soustavy, zastavení, přerušení a návrat přechodů. Pětinásobný detail SVG bez rastrových prvků. Telefonní kopie souhlasila v 605 souborech, navigace prošla při šířce 360 a 390 px. Místní výstup prepare-web otestován přes HTTP v Chromiu a WebKitu při 360 × 800 a 844 × 390 včetně přepínače nábojů, změny směru proudu, míry zakřivení a obou názvů sil. Bez publikace.

## Reálné rychlosti a viditelná kontrakce, 20. 12. 2026

Na výslovný pokyn uživatele zůstaly pouze reálné rychlosti v mm/s. Původní volba relativistických rychlostí je z rozhraní i výkladu odstraněna. Model odpovídá měděnému vodiči průřezu 1 mm² s kladnou lineární hustotou přibližně 13 600 C/m. Pro u = 0,8 mm/s teče při kladném směru doprava proud −10,88 A.

V solve jsou u, v, w vyjádřeny jako podíly vůči c. Při malých rychlostech se 1/γ zaokrouhluje na 1. Proto přímo počítáme relativní zkrácení D = w²/(1 + √(1 − w²)), změnu iontového rozestupu −D a elektronového (uw − D)/(1 − uw). Opravy podepsaných hustot dělených λ₀ jsou γD a γ(uw − D). Zobrazují se samostatně vedle laboratorních hodnot ±1, aby se malé členy neztratily. Čistou hustotu dál počítat přímo ze součinu.

V pokusu 5 se zvětšuje pouze změna délky a rozestupu v kresbě 10²³krát. Při 0,8 mm/s je skutečné zkrácení 3,56 · 10⁻²² %, v kresbě asi 35,6 %. Pro karty 6–8 se zvětšují změny obou rozestupů 5 · 10²²krát kvůli výraznějšímu zkrácení elektronového rozestupu při opačných rychlostech. Velikost částic je pevná. Počty značek ilustrují zvětšenou změnu, fyzikální výpočty a odečty od kresby nezávisí. Čárkované vodítko d₀ končí v mezeře nad značkami obou nábojů. V animaci řad udržujeme fázi uprostřed výřezu, aby se změnou rozestupů neposkočily po delším běhu.

V pokusu 5 obrať směr rychlosti a nastav nulu. Při změně směru zůstane zkrácení stejné, při nule zmizí. V pokusu 6 sleduj při výchozím nastavení automatický přechod od laboratorních rozestupů do soustavy elektronu. Ionty se přiblíží, elektrony vzdálí. Obrať rychlost zkušebního elektronu, při nezměněném driftu přejde převaha náboje z kladné do záporné.

Ověřeno test-relativity včetně všech 29 241 kombinací posuvníků v kovu, test-module-guide, build-release s test-progressive a audit. V dodaném SVG při šířkách 1366, 800 a 390 px délka 708 jednotek při nule a 455,92 při obou znaménkách 0,8 mm/s. Ověřeno přepnutí soustavy, směr síly, pozastavení, opakování a návrat přechodů. Telefonní shoda 605 souborů a navigace 360/390. Přes místní HTTP v Chromiu a WebKitu při 360 × 800 a 844 × 390 byla zkontrolována mezera od čárkování k částicím a délky úseček pro shodný drift 224,40 a 321,60, pro opačný 224,40 a 127,20 v jednotkách SVG proti laboratorním 273. Zkontrolovány snímky. Bez publikace.
Magnetismus očima relativity v Elektromagnetismu za Silovými účinky mezi vodiči, 07. Ověřeno pořadí a návrat v Chromium a WebKit 390/1366.
Aktuálně odpojeno od rozcestníku na žádost autora. Pro pokračování otevři #em25-relativita. Příznak unlisted v tools/em-wave-navigation.js ponechává přímý odkaz.
