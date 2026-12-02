# Komplexní čísla a fázory

Model je v teorie/fazor-model.js. Vstupy jsou maximální hodnoty napětí ve voltech a vzájemná fáze ve stupních. Pro výpočet používá radiány a společnou frekvenci 1 Hz. Rozhodnutí autora pro celý matematický modul platí i ve fázorových diagramech. Kladná reálná osa míří doprava, kladná imaginární osa nahoru. Výška hrotu komplexoru přímo odpovídá okamžitému napětí. Strojní moduly mají vlastní orientaci.

Rozlišení komplexoru a fázoru vychází z videí Jiřího Mušky, KEP FEL ZČU. Příklad Lenky Šroubové v Úvodu do elektrotechniky používá index m za číslem veličiny a rozlišuje fázor maximální a efektivní hodnoty. Projekt používá pro komplexní veličiny horní pruh. Karta „Komplexory a fázory“ zobrazuje souběžně rotující komplexory a stálé fázory maximálních hodnot včetně všech šesti rovnic. Společný časový faktor lze vytknout pro signály téže frekvence.

Časové grafy mají pevný rozsah od −20 do 20 V a od 0 do 1 s. Obě vstupní napětí jsou plná, zelený součet čárkovaný. Je vidět hned po otevření pokusu. Podbarvení směrem k nule slábne se vzdáleností od každé křivky. Diagramy napětí používají tenké šipky a značky veličin na prodloužených osách. Jedna sekunda modelu trvá při přehrávání osm sekund. Při uchopení času se přehrávání pozastaví. Táhla využívají nativní záchytné body pro amplitudy po 2,5 V, běžné úhly a čtvrtiny periody. Šipky klávesnice zachovávají nejmenší krok. Rovnice komplexorů a fázorů mají dvě pevné řady po třech. Komplexní rovina, Čtvrtotáčky a Početní operace používají obdélníkovou mřížku se shodným měřítkem obou os a kompaktní sloupec se třemi tvary zvoleného čísla nebo výsledku. Viditelný kruhový marker má větší průhlednou úchopovou plochu. V rozcestníku předchází tento pokus modulu FFT.

Node tools/test-phasors.cjs ověřuje 64 250 časových vzorků, úplné vyrušení, nulový dělitel a všechny kvadranty.

Desktopový rámec a typografické role přebírá z modulu FFT ve stejné skupině. V Edge byly rozměry, poloha a velikosti písma shodné při 1024 × 640, 1280 × 720 a 1920 × 1080. Ověřená animace zachová polohu fázorů při běžícím časovém jezdci. Poslední karta ihned vykreslí sinusovku z výsledného komplexoru a její rovnici. Přímý součet vstupních napětí odpovídá témuž průběhu. Shodu průběžně ověřuje numerický test.

V sestavené dodávce prošlo všech sedm karet. Při šířkách okna 390, 1024, 1280 a 1920 px byly před uchopením časového táhla, po tažení a při opětovném spuštění rozměry a polohy grafu i ovládání shodné. Přichycení myší umožnilo nastavit amplitudu, fázi a čtvrtiny periody, následující stisk šipky změnil hodnotu o jemný krok. Při nulové počáteční fázi směřoval komplexor v čase nula doprava a po čtvrtině periody nahoru. Odpovídající fázor v obou okamžicích směřoval doprava.

- [Střídavý harmonický signál](https://www.youtube.com/watch?v=xUMZ6EC1RX4)
- [Úvod do fázorových diagramů](https://www.youtube.com/watch?v=XDmAG5MFk0I)
- [Symbolicko-komplexní metoda](https://www.youtube.com/watch?v=lKpecnEIqlA)
- [KEP/UE, názvosloví ve cvičení](https://portal.zcu.cz/portal/studium/courseware/kep/ue/cviceni/index.html) používá termín „komplexor“. V pokusu má karta název „Komplexory“. Otáčení při harmonickém průběhu popisuje časový faktor ve výkladu.
- [Lenka Šroubová, Úvod do elektrotechniky, příklad symbolicko-komplexního zobrazení, s. 1–2](https://home.zcu.cz/~lsroubov/UE/UE_7_symbolicko_komplexni_zobrazeni.pdf)

Na s. 1 stojí jednotka V až za velikostí a fázovým faktorem. Modul stejně sází jednotku na konec celého výrazu. Nenulový fázor na kladné reálné ose nese explicitní úhel 0°. Při nulové velikosti se zobrazuje 0 V a neurčená fáze.

Dialog „Ovládání a výklad“ obsahuje pro každou kartu vlastní pokus, vztahy a odkazy. Příklad Lenky Šroubové na s. 1 používá 10 V, 30° a 50 Hz. Při zopakování v animaci zůstává kmitočet modelu 1 Hz. Na s. 2 je analogický převod výsledných proudů na sinusové průběhy. Matematické karty navazují na 6. cvičení KEP/UE a odkazují na pravidla výpočtu v materiálu ZČU „Komplexní čísla“, s. 1–2.

Obě čtvrtotáčky jsou dostupné hned vedle násobení reálnými čísly. Tři tvary čísla mají ve výpisu shodný prostor pro znaménko vztahu a pevnou výšku řádku, aby při zaokrouhlení zůstaly hodnoty na místě. Viditelný marker má poloměr 7,5 a úchopový kruh 12 souřadnicových jednotek SVG. Ve srovnávací kartě leží název diagramu a Im na ose, jednotka je uvedena u stupnice.

Popisky posuvníků mají šířku podle vysázené veličiny a hodnoty. Zbývající šířku řádku využívají dráhy posuvníků. Ověřeno v sestaveném modulu na všech čtyřech kartách s posuvníky v oknech 960 × 600, 1536 × 864, 2560 × 1440 a 3840 × 2160. Mezera mezi hodnotou a dráhou byla 4–5 px, písmo 14–18 px a panel se vešel v každém okně.

Skupiny sousedních posuvníků mají navíc odstup 0,65 em. Akcent amplitud vychází přímo z barev obou křivek, fáze a čas jsou šedé. Čas má tři desetinná místa, vlastní pevnou šířku odečtu a pevnou šířku tlačítka přehrávání. Ve všech třech časových kartách se při ruční změně, spuštění a přehrávání v oknech 960 × 600 až 3840 × 2160 ani jeden okraj dráhy neposunul. Celá obrazovka, karta Komplexory: při 2560 × 1440 CSS px měla časová dráha 404 px a písmo 18 px, při 1536 × 864 CSS px dráha 209 px a písmo 14 px. Ovládání v obou případech zabírá jeden řádek.
Aktuální uspořádání z 2. prosince 2026 má šest kroků. Po komplexní rovině následuje násobení jednotkami j a −j a návrat k sinusovkám. Původní animované konstrukce aritmetických operací a reálné násobky jsou v Geometrii komplexních operací. Obě stránky sdílejí vykreslování komplexní roviny, šipek a tří tvarů čísla.
