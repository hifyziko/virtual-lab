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
