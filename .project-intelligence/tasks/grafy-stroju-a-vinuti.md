# Výukové grafy strojů a vinutí

Rozhodnutí 12. 12. 2026 pro celou laboratoř. Zachovat původní plynulé slábnutí směrem k nule. Aby nevznikaly viditelné pruhy, používá Web/chart-underlight.js jediný rozostřený tah oříznutý mezi křivkou a osou. V SVG i na plátně je šířka tahu 16 px, směrodatná odchylka 7 px a výchozí krytí 44 %. V SVG se jednotlivé úseky uzavírají samostatně, aby mezera v datech nebyla vyplněna. V trakci a při integraci napětí podél tyče je referenční osa svislá. Záporné hodnoty mají stejný průběh intenzity jako kladné. Plochy zrychlující a brzdné práce, šrafy, vzorky a časové intervaly spínání zůstávají samostatné.

Kontrola 12. 12. 2026 proběhla na místním sestavení. Při měření napříč podsvícením klesalo krytí bez schodů až na nulu. U obou znamének bylo naměřeno 25 různých hodnot krytí na 35 pixelech v SVG vodorovně i svisle a na plátně s filtrem i v náhradním režimu. Kontrolou prošly komutace, napětí celé tyče, oba grafy d–q a šest matematických stránek při třech rozměrech okna. Starší společný test matematiky předpokládá původní ovladače diferenciálu a stejnou výšku grafů ve všech kartách Souměrných složek. Samostatné porovnání sedmi karet s předchozím zdrojem potvrdilo nezměněné rozměry. Úprava staršího testu zůstává samostatnou prací.

## Vývoj a ověření

Místní pilot 10. 12. 2026 používá společný jednostranný pás pod aktivní křivkou. Vykreslení SVG a Canvas sdílí odstupňování intenzity v souboru Web/chart-underlight.js. Výpočet veličin a referenční orientace se nemění.

Pilot zahrnuje momentové charakteristiky AM a synchronního stroje, V-křivku, časový průběh úhlu při dynamické stabilitě, komutaci pod kartáčem, schodovitou MMF, výslednici třífázového vinutí a integraci napětí celé tyče A–C. Student může porovnat například změnu výsledné MMF při změně uspořádání vinutí s jednotlivými fázemi. Další rozšíření závisí na schválení vzhledu.

V modulu d–q jsou ovladače typu rotoru, úhlu a zdroje přímo u pokusu. Samostatný pruh „Zkuste“ byl odstraněn. Ověření v místní dodávce v Edge při šířkách 1280, 1366 a 2560 px zahrnulo všech osm aktivních kreseb a nepřítomnost pruhu. Ovládání v modulu Od drážek k MMF mělo ve všech třech případech právě tři jednořádkové skupiny bez vodorovného přesahu.

Aktualizace 10. 12. 2026. Společný renderer používá jeden Gaussovsky rozostřený tah oříznutý směrem k nule. V d–q se světlo váže na odezvu zvoleného rotoru v prvním kroku a na okamžité průběhy MMF a indukce ve druhém. Ověřeno v Edge včetně přepnutí kroků a typů rotoru. Při výkladu změňte úhel buzení a porovnejte průběh indukce s magnetickým napětím pod pólem a mezi póly.

Odečty sousedící s vodorovným táhlem začínají u konce dráhy. Ve vinutí je prostor pro hodnotu rezervován podle dostupných voleb. Ověření vinutí proběhlo při pěti šířkách od 1280 do 3840 px. Kontrola výchozích obrazovek 97 modulů při 1366 a 2560 px upozornila také na samostatné rozvržení v modulech Odpor rotoru a Totální diferenciál. U činitele vinutí mezi dráhou a odečtem leží tlačítko pro krokování.
V modulu sm06-torque-origin používá výsledná momentová charakteristika stejné jednostranné podsvícení. Pracovní bod se vykreslí nad křivkou.
Další schválené průběhy jsou charakteristika zvolené zátěže samostatného generátoru, celkový moment PMSM, dosažený moment a výkon pohonu PMSM a jeho skutečné otáčky při rozjezdu, a podélná reaktance při přechodových dějích. Spínací pásy mají oblé konce uvnitř časového intervalu.
Ověřeno v sestaveném webu v Edge při 1366 a 2560 px ve čtyřech modulech strojů, diodovém usměrňovači a třífázovém střídači. Samostatný test přechodových stavů prošel. Starší simulace DOM v test-pmsm-ui.cjs končí při přesunu legendy, protože neposkytuje cílový uzel .explain.
Samostatný generátor: spodní pás rovnic přesunut do společného výkladu. V Edge při šířce 1366 px se pravý sloupec v souřadnicích modulu rozšířil z 578 na 694 a při 2560 px z 380 na 456. Ověřeno otevření rovnic v dialogu v obou velikostech.
Samostatný modul sm09-pmsm-phasor: jediným úkolem je najít maximum momentu při pevných 80 A pro povrchové a vnořené magnety. Porovnání zobrazí optimum bez přepsání odhadu. Pro parametry modelu jsou optima 0° a 32,96°. Student sleduje magnetický a reluktanční příspěvek při otáčení proudu.
Ruční trasování MTPA: student pro zvolený proud od 10 do 80 A hledá úhel maxima a ukládá vlastní body v d–q. Každý rotor uchovává samostatnou stopu po dobu otevření pokusu. Vypočtenou stopu a optimum odhalí až tlačítko Ukázat optimum.
Velikost proudu je přímo v horním řádku vedle úhlu. Po uložení bodu nabídne tlačítko další dosud nezměřenou hodnotu proudu pro aktuální rotor.
Při tažení v okolí ±1° kolem MTPA se úhel přichytí k analytickému optimu pro zvolený proud a rotor. Klávesnice dovoluje od optima odjet po 0,1°; ukládá se tentýž bod jako v grafu.
Název v rozcestníku i v pokusu je PMSM – MTPA. Výchozí rotor má vnořené magnety (IPMSM), úkol zůstává uveden nad grafem.
Kontrola v sestaveném rozcestníku na šířkách 1366 a 2560 px: postup všemi osmi proudy, přichycení pro 10, 40 a 80 A u obou rotorů, shoda uložené polohy s optimem a uvolnění klávesnicí na obě strany prošly.
Souřadnice proudové mapy odpovídají modulu pohonu PMSM: +d doprava, +q nahoru. Složky, šipka, průměty, obě stopy a optimum se zobrazují v této orientaci. KaTeX sází osy, hodnoty a jednotky. Ověřeny tři polohy vektoru (−90°, 0°, +90°) u obou rotorů.
Rozcestníky úvod, oblast a skupina sdílejí vystředěný čitelný sloupec. Při okně 3834 × 1908 je panel široký přibližně 1888 px. Ověřeno v Edge přes Elektrostatiku i Výkonové měniče. Samotné měniče využívají dostupnou šířku panelu při zachování měřítka podle výšky. Hustotu displeje ověřila simulace 1×, 1,5× a 2×.
Rozcestníky mají hlavní nadpis nejvýše 48 CSS px, úvodní mezititulek 30 px a nadpisy oborových karet 22 px. V Edge prošlo porovnání šířky pěti pohledů při šesti velikostech okna od 1280 × 720 do 3834 × 1908.
Úvodní dlaždice mají kratší ilustrace podle výšky okna a menší odsazení. Galerie začíná nadpisem Oblasti laboratoře, partnerská loga a odkaz na YouTube sdílejí řádek podle dostupné šířky.
Podsekce rozcestníku sdílejí s úvodem velikost nadpisu, výšku ilustrace a odsazení hlavičky. Karty modulů rostou podle textu, záhlaví tematických skupin podle popisu a ikony.
11. 12. 2026: Spektrum schodovitého magnetického napětí v 07-vinuti se počítá integrací přes interval každé drážky. Ověřeno 5175 amplitud proti analytickému činiteli vinutí, 17313 činitelů proti součtu cívkových stran a 180 případů směru vlny proti součtu tří fází. Testy činitele kroku a UI numerického pole aktualizovány pro současné ovládání.

## 11. 12. 2026: Realizovatelné zapojení v sekci Vinutí

- Třífázové vinutí a MMF: krok se vybírá z úplně spárovatelných konstrukcí se shodným počtem cívek na fázi. Při změně vrstev nepřípustný krok nahradí plný krok. Hvězda má vyvedený neutrál N, který dává cestu předepsaným nesouměrným a soufázovým proudům.
- Spektrum integruje MMF po celém mechanickém obvodu a zahrne i necelé relativní řády m/p. Normalizace zůstává k pracovní složce. Ověřovací příklad: q = 1, p = 2, jedna vrstva, krok 2 a základní buzení dávají ν = 0,5 s amplitudou 81,65 % pracovní složky. Při plném kroku 3 tato složka zmizí, krok 4 se pro jednu vrstvu nenabízí.
- Činitel vinutí volí celé kroky v drážkách; samotný Činitel kroku výslovně zůstává modelem cívky bez drážek. Od drážek k MMF v jednofázovém uspořádání nenabízí F1 + F2.
- Regrese: node tools/test-winding-spectrum.cjs prověřuje 1 411 přípustných kombinací a porovnává spektrum s nezávislou numerickou integrací.
V pokusu 07-vinuti ukazatel myši propojuje stejnou drážku v rozvinutém zapojení, výsledný skok MMF a proudy cívkových stran. První drážka má v grafu MMF společný výběr na 0° a 360°.
Zvýraznění v rozvinutém vinutí je omezené na tělo drážky. V grafu MMF čitelný štítek uvádí číslo drážky a mechanický úhel.
Popisky fázových svorek jsou pod svorkami s odstupem 6 px. Značka N je vedle konce vývodu společného uzlu.
Vybraná drážka ve vinutí má kontrastní číslo přímo v řadě drážek, vodicí čáru a dvoubarevný obrys vodičů.
Číslo a mechanický úhel vybrané drážky patří v grafu MMF do legendy s fialovou značkou.
V grafu MMF vyznačuje fialový pás polohu drážky a tmavě oranžový tah s bílým lemem samotný vybraný skok.
Schváleno všech 11 vazeb z galerie. Výběr v řezu statoru sleduje skutečný prostorový elektrický úhel drážky. U činitele rozlohy se páruje příspěvek podle fáze a pořadí drážky ve skupině, u činitele vinutí podle prostorového řádu. Činitel kroku označuje obě strany zvolené cívky; zešikmení používá axiální souřadnici řezu. Komutace a vinutí spojují vodiče, lamely a odpovídající proudy.
V místní sestavě ověřeny myší všechny návrhy v 17 modulech v Edge. U transformátoru má detail odporu nebo reaktance samostatný obrázek relativní fáze úbytku vůči proudu prvkem. Kontroly činitelů vinutí, kroku, spektra, komutace a základních funkcí měničů prošly.
Činitel rozlohy používá u vybrané drážky a jejího fázoru tmavě modrý tah s bílým lemem kvůli čitelnosti na červené fázi.
V Činiteli rozlohy lze řád prostorové harmonické vybrat nabídkou i kliknutím na čáru nebo bod ve spektru. Nabídka a graf používají stejný seznam lichých řádů harmonických jedné fáze do ν = 49, včetně lichých násobků tří. Spodní grafy tohoto modulu odvozují levý okraj od šířky údajů na ose Y.
Činitel kroku používá „Řád prostorové harmonické ν“ na ovladači i na ose spektra. Kompaktní umístění svislých názvů os Y bylo schváleno plošně.
Činitel zešikmení – polohu řezu určuje táhlo z/L, přejetí nad scénou ji nemění. Předvolby sousedních drážkových harmonických zobrazují číselné řády Q/p − 1 a Q/p + 1 pro aktuální stroj.
Prostřední předvolba v Činiteli zešikmení vybírá řád drážkové periodicity ν = Q/p. Všechny tři předvolby řádu zachovávají nastavené zešikmení.
Činitel zešikmení má stálé svislé odsazení táhla i před inicializací značek rozteče. Spodní odkazy Další moduly vinutí a Elektromechanická přeměna byly na žádost odstraněny.
Smyčkové vinutí: čísla stran jsou výškově zarovnána s kroužky obou vrstev, čísla lamel jsou uprostřed segmentů. V obou schématech má výběr cívky širší průhlednou oblast a při křížení přednost právě sledovaná cívka. Kontrola modelu ověřila 1601 poloh.
TR03: nadpis náhledu má vlastní řádek, kresba prvku a fázory vlastní plochy, úhel je pod fázory a rovnice pod obrázky.
SM02: součástku lze vybrat uvnitř obrysu nebo v okolí 15 pixelů od značky či matematického popisku. V mezeře rozhoduje vzdálenost k nejbližšímu prvku.

## 13. 12. 2026: Točivé pole a značení harmonických

Nová kresba Točivého pole přebírá z cvičení souvislé podsvícení a barevné odlišení průběhů. Vektor používá plnou siluetu se světlým lemem, značka fáze leží vedle hrotu. Mechanickou rotaci a elektrické složky rozlišují samostatné kruhové stupnice. Počet fází má vlastní táhlo s rozsahem od 1 do 1000. Při větším počtu fází boční panel roste svisle a velikost grafů zůstává stejná.

V sekci Vinutí je časový řád μ a prostorový ν. V Od drážek k MMF mají složka napájení a přídavná složka značky μ₁ a μ₂ v ovládání, poměru amplitud, posunu i rovnici ve výkladu. V Prostorových a časových harmonických magnetického napětí značka u vstupu řádů sleduje přepnutí režimu a reset.

Ve výkladu Točivého pole srovnejte základní třífázový stav se zeslabenou fází. Sledujte vznik zpětné složky a změnu dráhy výslednice. U pěti fází přepněte na souběh první a třetí časové harmonické. Porovnejte mechanické směry a výsledný průběh po obvodu.

V sestaveném rozcestníku otevřeno všech deset pokusů sekce Vinutí při 1366 a 2560 px. Ověřeno značení μ₁ a μ₂ v MMF, přepnutí ν a μ a reset v Prostorových a časových harmonických magnetického napětí. U Točivého pole prošly jednofázový a vícefázové příklady, zeslabení, přehrávání, reset i stabilní rozměry čtyř grafů při 1366, 1536 a 2560 px. V telefonní emulaci 390 × 844 v Chromu a WebKitu změnil dotyk počet fází a všechny čtyři grafy zůstaly ve svislé sestavě bez vodorovného přesahu.

Kóta δ ve Skin efektu se kreslí jako skupina s pevnou mezerou mezi popiskem a čarou. Její konce odpovídají povrchu a hranici hloubky vniku. Střed i odstup ověřeny v Chromu a WebKitu při šířkách 1366 a 2560 px. V režimu dvou vodičů se kóta nezobrazuje.

Úchyty vlastních posuvníků mají rozměr včetně rámečku a posun odvozený z rozdílu výšky dráhy a úchytu. Z rastru v Chromu a WebKitu ověřeny PMSM – MTPA, Cvičení a Teplotní závislost odporu. Největší rozdíl mezi osou dráhy a středem úchytu byl 0,5 px.

V Točivém poli jsou číselné vstupy řádu, amplitudy a posunu v jedné výšce. Táhlo amplitudy je pod jejím vstupem. Počet fází má táhlo a prostý odečet. Běžné počty mají na táhlu hustší volby a klávesové šipky nastaví po jedné fázi i vyšší počty. Osy fázorů končí na kružnici. Časové táhlo ukazuje úsek jedné základní periody, ale výpočet používá souvislý čas i u neceločíselného časového řádu.

Společná implementace značených poloh používá vlastní referenční body pokusu před obecnými body. U ostatních standardních spojitých táhel použije vhodnou výchozí hodnotu, nulu u oboustranných rozsahů a významné úhly. Přichycení se uplatní v těsném okolí značky při skutečném tahu. Klávesnice zachovává jemné kroky. Diskrétní nebo specializované posuvníky mají vlastní chování. V režimu Skin efekt způsobovalo odsazení kvůli značkám v Chromu odchylku 2,5 px při šířce okna 2560 px. Značky už nemění vnitřní odsazení ani osu dráhy.

V Točivém poli mají řád, amplituda i posun harmonické vlastní táhlo pod zarovnaným číslem. Tažení aktualizuje hodnotu a graf bez přestavění právě použitého ovladače. Složení harmonických je před Nastavením fází, aby počet fází neposouval harmonické dolů. Počet fází využívá dostupnou šířku až k odečtu. V Chromu při 1536 a 2560 px a ve WebKitu při 1536 px přejetí myší nepohnulo ovladači, nezměnilo jejich hodnoty a nepřerušilo přehrávání. V Od drážek k MMF poznámka o lineárním 2D poli patří do výkladu. V řezu s 40 drážkami už nekryje čísla.

Skin a Proximity během držení počítají jen řídkou mapu o šířce 65 vzorků. Při rychlém tahu zpracují poslední dosud nevyřízenou polohu. Po uvolnění spustí jemnou mapu o šířce 201 vzorků a poslední kresba zůstává viditelná do nahrazení. Ověřeno tahem myší u jednoho a dvou vodičů pro kruh i obdélník v Chromu a WebKitu. Řídký výpočet v těchto měřeních vrátil výsledek přibližně za 60–120 ms. Oddělené fáze potvrzeny také tahem v emulaci Androidu. Matice vodičů prošla samostatnou zkouškou výpočtu, střídavých směrů a změny řezu přímo v prohlížeči.

Automatická kontrola otevřela všech 97 pokusů v Chromu při 1536 a 360 px a ve WebKitu při 390 px. Ve výchozím stavu nebyl zjištěn graf vyčnívající z karty ani vodorovný přesah stránky. Ve WebKitu kontrola zaznamenala dříve pozorované varování ResizeObserver u Totálního diferenciálu a drobný přesah popisku osy ve Vzájemných silových účincích. Audit neověřuje vzhled každé varianty ručně. Test Cvičení ověřil všech 34 zadání.

Čísla a název vodorovné osy pod barevnou mapou Skin a Proximity mají stejnou vykreslenou velikost jako pod profilem. Přepočet používá skutečné měřítko každého SVG. Zkontrolováno v Chromu i WebKitu při 1366, 2560 a 390 px. Táhlo řádu μ v Točivém poli má horní mez 20, číselné pole zachovává mez 100.

V Točivém poli se vodorovná osa proudových průběhů jmenuje „Čas [T₁]“ a táhlo „Čas v periodě“. Graf ukazuje poslední základní periodu. Nulu jako okamžik odečtu vysvětluje Výklad.

Skin a Proximity spouštějí animaci po vykreslení střídavého pole. Ruční zastavení nebo odečet fáze se pamatují samostatně pro každou kartu po dobu otevření pokusu. Stejnosměrné napájení má stálé pole. Mapa efektivních hodnot používá původní vícebarevnou stupnici. Okamžitá proudová hustota používá modrou a oranžovou pro opačná znaménka se světlým středem v nule. Obě barevné lišty se odvozují přímo z palety odpovídající mapy.

Automatický start, zastavení, přepnutí AC/DC a shoda obou barevných stupnic s mapou byly ověřeny v sestaveném webu v Chromu a WebKitu při 1536 px a ve WebKitu v emulaci telefonu při 390 px. Test účinků ovladačů vinutí ověřuje i přepnutí popisku řádů na μ v režimu časových harmonických.
