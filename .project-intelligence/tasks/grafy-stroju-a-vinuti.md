# Výukové grafy strojů a vinutí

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
