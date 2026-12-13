# Výkonové měniče a DC motor s cizím buzením

## Místní úpravy 9. 12. 2026

- Výkonové měniče mají sedm položek. Dne 13. 12. 2026 uživatel rozhodl odstranit oba dříve odpojené neschválené pokusy 08 a 09 včetně samostatných stránek. Nevracet je do sestavení ani testovací galerie. Dlaždice skupiny je bez řádku se spoluautorstvím.
- Aktivní pokusy zobrazují dvě počítané periody. U obou napěťových střídačů začíná proud induktivní zátěže na nule. Výchozí hodnoty 5 Ω a 80 mH dávají časovou konstantu 16 ms. Zelené šipky na vodičích ukazují okamžitý směr, pevné šipky u popisků referenční orientaci.
- Střídavý měnič napětí nabízí R, L a RL. Volba L používá interní sériový odpor 1 mΩ a nulový počáteční proud. PWM otevírá skok reference v polovině záznamu. Pevné stupnice pulzních měničů vycházejí z celého vypočteného záznamu při aktuálním nastavení.
- V třífázovém střídači jsou pod Kanály proudy jednotlivými ventily a komutační diagram po fázích. V diodových usměrňovačích legenda nese číslo vybrané diody.
- U DC motoru s cizím buzením se rychlost na osách obou grafů vztahuje ke jmenovité zatížené rychlosti výchozího modelu. Počítá se jako rozdíl jednotkové rychlosti naprázdno a odporového poklesu při jmenovitém proudu. Křivka relativního budicího proudu používá lineární magnetizaci. Pravý graf označuje rovnovážný bod a svislou osu v nule.

## Ověření

Sestavení a kontrola katalogu prošly. Testy modelů měničů a cílená kontrola rozběhu, spojitosti mezi periodami a skoku reference prošly. V Edge prošel průchod katalogem a úpravami při 1280 × 600, 1366 × 620 a 1920 × 1080 CSS px. Samostatná kontrola stejnosměrných modelů skončila v části BLDC kvůli chybějícímu DCBLDCFieldBasis v testovacím prostředí. Upravený DC modul se ověřil samostatně v Edge.

## Ventilátorová zátěž v modulu DC motor s cizím buzením

Výchozí moment ventilátoru roste s druhou mocninou poměru aktuálních a jmenovitých otáček. Posuvník nastavuje moment při jmenovitých otáčkách. V nabídce Typ zátěže je k dispozici také konstantní moment. Výpočet pohybu, křivka zátěže i rovnovážný bod používají stejný odporový moment včetně viskózních ztrát. Rámeček v pravém grafu používá označení omega_eq a velikost písma 17 px v souřadnicích grafu. Rovnováhu znázorňuje bod bez dalšího textového popisku.

Ověřen kvadratický průběh, jmenovitý moment, rovnováha obou typů zátěže a konvergence simulace. V Edge při 1280 × 600, 1366 × 620 a 1920 × 1080 prošly přepnutí zátěže, návrat výchozího nastavení a vykreslení bodu mimo rámeček rovnic. Kontrola výkladů prošla.

## Komutační diagram a skupiny grafů třífázového střídače

Komutační diagram je při otevření nahoře místo grafu spínacích povelů. Šest časových řádků odpovídá číslování dvojic tranzistoru a zpětné diody ve schématu. Vyšší úroveň značí vedení, zelená tranzistor a oranžová diodu. Změny sledují spínací hrany i průchody proudu nulou. Nabídka Grafy přepíná komutaci, modulaci, napětí, fázové proudy a proudy ventilů. V podnabídce Jednotlivé kanály lze vybrat konkrétní křivky.

Zátěž s indukovaným napětím je v aktivním katalogu dostupná u měničů se stejnosměrným výstupem. PWM a oba střídače nabízejí R a RL, střídavý měnič napětí R, L a RL.

Sestavení a kontroly měničů i výkladů prošly. V Edge při 1280 × 600, 1366 × 620 a 1920 × 1080 ověřeny popisky všech ventilů, soulad kurzoru s vodivými ventily, přepínače skupin, výběr jednotlivých křivek a přechod do PWM. Rozdělení zátěží ověřeno na stránkách všech aktivních měničů.

## Osciloskopy a napětí součástek – 9. prosince 2026

Zamrazit měřítko zachytí rozsahy jednotlivých grafů. Výchozí režim Přizpůsobené sleduje zvolené kanály. Nové kanály napětí součástek jsou volitelné. Referenční šipky a značky odpovídají legendám. U samotných diod a tyristorů je značka V, u dvojice tranzistor–dioda jsou značky V a D. U aktivního usměrňovače hlavní graf zobrazuje střední hodnoty za spínací periodu.

V Edge ověřeno přepínání měřítek v devíti osciloskopech při 1280 × 600 a 1920 × 1080 a změna parametru po zamrazení u diod a třífázového střídače. Při 1366 × 620 prošlo zapínání napěťových kanálů při přechodu mezi zapojeními. Modelové testy ověřily součet napětí na zátěži RL, napětí celé větve můstku a opačná znaménka na antiparalelních součástkách.
Brzdný odpor v blokovém přehledu měniče kmitočtu zůstává podle rozhodnutí autora pouze schematický.
Značení V a D je sjednocené také v obou výukových schématech můstku BLDC, v komutačním diagramu a ve výpisu aktivních tranzistorů.
Napětí jednotlivých polovodičů se ve schématu popisuje přímo u vlastní referenční šipky. Označení součástky patří k její kreslicí značce.
Třífázový napěťový střídač označuje napětí antiparalelní dvojice jedinou šipkou u tranzistoru. V osciloskopu lze z dvojice zvolit napětí tranzistoru, k němuž je nakreslena referenční šipka.
V Edge ověřeny odstupy popisků od referenčních a směrových šipek ve schématu třífázového střídače při 1280 × 600, 1366 × 620 a 1920 × 1080, v obou pohledech a pro R i RL. Nabídka obsahuje šest napěťových kanálů tranzistorů.
Šest napěťových šipek tranzistorů je vlevo od vývodů hradel. Regresní kontrola měří i mezeru ke kresbě tranzistoru a hradla včetně zvýrazněného tahu.
Třífázový střídač má posuvníky fázového odporu a indukčnosti s živým číselným odečtem. Krajní hodnoty, krok a dostupnost indukčnosti při přepnutí zátěže byly ověřeny v Edge na třech rozměrech.
Každá napěťová šipka tranzistoru má dřík přerušený značkou příslušného napětí přímo na ose. Povel je u hradla, číslo tranzistoru u součástky.
Označení V1 až V6 je odsazené vlevo dolů od kresby tranzistoru. Regrese porovnává kresbu s vykreslenými znaky každého označení.
Spínací diagramy vyznačují vedení silnými vodorovnými úsečkami. Společná sazba dvojic V/D určuje výšku řádku i polohu indexu. Napěťové popisky běžných schémat jsou na ose přerušené referenční šipky. Horní posuvníky třífázového střídače sdílejí volnou šířku řádku.
Název v osciloskopu a nabídce je Spínací diagram. Tloušťka úsečky vyznačuje interval vedení, její barva rozlišuje tranzistor a diodu. U 3f střídače je výchozí rozsah dvou period a tlačítko pro návrat z detailu PWM. V Edge ověřeno 1280 × 600, 1366 × 620 a 1920 × 1080: dvanáct označení bez překryvu, tři posuvníky využívají šířku, při 25/50/100 Hz končí výchozí osa na 80/40/20 ms.
Diodové usměrňovače mají souvislé napěťové šipky s popiskem vedle dříku. Ve schématu zůstávají čísla všech diod, napěťová šipka sleduje diodu vybranou v nabídce Kanály. V Edge byly přepnuty všechny diody a vizuálně zkontrolovány snímky uzlového zapojení, trojfázového můstku a jednofázového můstku.
Diodový osciloskop začíná prázdný. Nabídka Kanály má nezávislé napětí a proud pro každou přítomnou diodu a samostatnou volbu spínacího diagramu. Změna zvýrazněné diody nezapíná průběhy. V Edge ověřen výběr, vypínání a popisky ve všech třech zapojeních.
Aktuální rozhodnutí: po otevření se automaticky zobrazují fázová napětí, výstupní napětí, proud zátěže a spínací diagram. Kanály výběr mění. Všechna napětí součástek jsou ve schématu označena trvale, nezávisle na volbě průběhů i zvýrazněné diody. Ověřeno v Edge pro uzlové, trojfázové můstkové a jednofázové můstkové zapojení.
Řízené usměrňovače nyní sdílejí ovládání, napěťové sondy, výchozí kanály a osciloskop s diodovými. Tři topologie jsou trojfázové uzlové, plně řízený trojfázový můstek a plně řízený jednofázový můstek. Úhel 0–165°. Model uchovává vodivý ventil do komutace nebo zániku proudu, v můstku budí dvojici impulzem 1°. Ověřeno proti střednímu napětí při spojitém proudu, jednofázové odporové zátěži a pro blokovaný stav při 165°. Edge 1366 × 620 a 1920 × 1080: zapojení, zátěže, kanály, krajní hodnoty i návrat po simulované chybě výpočtu.
Volba úbytků polovodičů byla z výukového rozhraní všech výkonových měničů odstraněna. Pokusy používají ideální ventily. Referenční šipky a kanály napětí na součástkách zůstávají součástí výuky.
U řízeného usměrňovače je prostor pro značky úhlu vyhrazen od prvního vykreslení. Před opravou se při prvním použití posuvníku horní okraj schématu posunul o 4 px. V nasazené verzi ověřeno v Edge při 1366 × 620 a 1920 × 1080: po změnách úhlu, napětí, zapojení, zátěže, kanálů a spuštění animace zůstala poloha panelů stabilní.
Pulzní měniče: Step-down a Step-up bez výstupního LC filtru. PWM s posuvnou polohou vrcholu nosné nebo dvouhodnotová regulace, piktogram odchylky se synchronní tečkou. Step-down reguluje proud indukční zátěže, Step-up proud vstupní tlumivky s odporovou zátěží. Ověřeno na pěti tvarech nosné a v lokálně sestaveném modulu Edge 1366 × 620 a 1920 × 1080: oba režimy, obě zapojení, změna pásma a pohyb kurzoru.
V pulzních měničích mají napětí odporu, indukčnosti a indukované napětí souvislou šipku s popiskem po straně. Popisek vstupní tlumivky je pod vodorovnou šipkou.
Step-down i Step-up: volitelná R, RL nebo M v obou režimech. Při RL či M má Step-up vstupní indukčnost 5 mH, paralelní odpor 40 Ω a volnoběžnou D₂. Táhlo L nastavuje zátěž, u čistě odporového Step-up vstupní tlumivku. Step-down s R a hysterezí rozhoduje každých 50 µs. Tahy žádaného proudu a celé šířky pásma mají kroky 0,05 A a 0,01 A s přímým číselným vstupem. V Edge zdrojový pokus prošel všemi 12 kombinacemi na obou rozlišeních.
Pulzní měnič: naměřený posun při prvním použití táhla (4 px) a přepnutí PWM/hystereze (dalších přibližně 5 px) odstraněn rezervací místa pro značky a stejnou výškou řádků parametrů. Napěťové šipky jsou v obou zapojeních souvislé a mají popisek mimo dřík.
Rozhodnutí: ve skupině měničů původní zátěž RLuᵢ označit M s nastavitelným indukovaným napětím. Jde o elektrický model R, L, uᵢ. Pulzní měniče mají výchozí PWM 100 Hz a automatický detail na dvě spínací periody; ověřené frekvence 50, 100 a 2000 Hz. V hysterezi automatický detail vychází z přepnutí vypočteného proudu.
Výchozí zátěž měničů 5 Ω a 80 mH (L/R = 16 ms); pulzní Step-up má s indukční zátěží vstupní tlumivku 80 mH. Ve výkonových schématech je pouze zobrazení proudové cesty. Spínací diagram, pohledy meziobvodu a regulace zůstávají dostupné.
Ovládání pulzních měničů: nabídka Řízení podle textu volby; táhla využívají zbývající šířku ve stejném řádku pro PWM i hysterezi. Ověřeno na šířce okna 1366 a 1920 px.
Řízení PWM/Dvouhodnotové má pevnou krátkou šířku, dvojice odpovídajících tahů sdílejí sloupce a číselné odečty mají rezervované místo. Kontrola před sestavením při změnách hodnot i režimu: rozměry tahu stejné ve dvou velikostech okna.
Pulzní měniče: popisky parametrů zabírají přirozenou šířku, pro odečty je rezervováno pouze místo pro číslo a jednotku. Celou zbývající šířku řádku rovnoměrně využívají tři táhla PWM nebo dvě táhla hystereze. V Edge při změně hodnot a tažení myší dráhy drží pozici i délku; po návratu z druhého režimu se vrátí na původní souřadnice.
Výchozí zobrazení pulzního měniče je Celek (40 ms, při 100 Hz čtyři periody PWM). Automatický detail se dvěma periodami je volitelný. Dráha a kruhový jezdec měřicích táhel používají společnou střednici.
Táhla zátěže, vstupního a indukovaného napětí využívají zbývající šířku řádku mezi popiskem a kompaktním odečtem. V Edge ověřeny krajní hodnoty beze změny geometrie a přetékání textu pro diody, tyristory, pulzní měnič a měnič kmitočtu při 1366 a 1920 px. Společný styl značek má symetrický svislý odstup; vlastní jezdce měničů a vodivosti respektují polovinu rozdílu výšky dráhy a jezdce.
Plynulá časová základna s odečtem času na dílek je ve třífázovém střídači, bipolární PWM, pulzním měniči a jednofázovém můstku. Startuje celým záznamem a mění měřítko kolem kurzoru. Při změně R/RL/M mají schémata společný rozsah pro dané zapojení, u Step-up mají zdroj a zátěž stejné souřadnice i při změně počtu větví.
Ve všech výkonových měničích lze kliknutím a tažením v osciloskopu nastavit časový kurzor, včetně rychlého detailu PWM aktivního usměrňovače. Ruční posun zastaví přehrávání, držení myši mimo osu omezí kurzor na okraj viditelného záznamu.
Poměrné sepnutí se ve výuce označuje z, z = T₁/Tₛ. Sjednocené označení v ovládání PWM, třífázového střídače a ve výkladu.
Princip PWM má referenci skokovou, sinusovou nebo trojúhelníkovou. Průběh spínacího povelu je skrytý včetně nabídky kanálů, pás vedení V/D je výchozí pod referencí a nosnou. Komparátor má + a −. Dvě výstupní periody, výchozí 2 Ω a 120 mH. Princip PWM, pulzní měniče a jednofázový můstek kreslí modulaci v poměrné soustavě −1 až +1 stejně jako třífázový střídač a rychlý detail aktivního usměrňovače.
Střídač sdružuje tři napětí sond a tři fázové proudy do dvou grafů. Nabídka Grafy umožňuje přímo zvolit jednotlivé sondy a fáze proudu.
Princip PWM má referenci, úroveň po skoku a kmitočet vedle sebe v jedné řádce.
Princip PWM má souvislé napěťové šipky, u indukčnosti a odporu je popisek nad šipkou. U polovodičů je označení napětí pod příslušnou šipkou.
Volby fází 1–3 mají u napětí i proudů vyhrazený společný řádek přes šířku nabídky.
Step-up upozorňuje na rostoucí proud nad pásmem při vypnutém V₁. Pro 220 V, 5 Ω a paralelní odpor 40 Ω je ustálený vstupní proud při vypnutí 49,5 A. Popisky posuvníků výkonových měničů používají kompaktní písmo ovládání.
Parametr Doba růstu nosné vyjadřuje podíl periody a přichytává se na 0, 50 a 100 %. Parametrická táhla výkonovky mají nativní záchytné body při zachování mezihodnot a přesného zadávání.
Princip PWM, pulzní měniče, jednofázový střídač a aktivní usměrňovač umožňují prodloužit výpočet 4× a 12×. Skok reference zůstává ve stejném fyzickém čase.
Sloupce nabídky Grafy střídače respektují šířku názvů, včetně Proudů tranzistorů a diod.
Jednofázový střídač a Princip PWM používají totéž umístění souvislých napěťových šipek. Povel g je u hradla V1 nad jeho přívodem.
Po vizuální připomínce jsou napětí polovodičů v obou H-můstcích nad samostatnými šipkami, označení V je pod hradlem a mimo vodič.
Střídavý měnič má rozsah úhlu 0–180°. Na koncové mezi zapalovací interval zaniká. Napětí jsou u souvislých šipek a označení tyristorů mimo vodiče.
Označení součástek V a D s indexem se ve schématech vykresluje o pětinu menší, popisky napětí si zachovávají dosavadní velikost.
Vodorovné šipky obou H-můstků a střídavého měniče jsou nad popiskem napětí. Kontrola v Edge na 1366 a 1920 px.
Odečty parametrů zátěže mají v měničích stejnou šířku sloupce i u řídicího úhlu a obou napětí.
Ovladač tvaru nosné se podle uživatele jmenuje Tvar pily.
V modulu DC pohonu se mez otáček i následující oblast označují jako omezení odbuzení.
Jízdní odpory: při změně sklonu se zachovává měřítko šipek, příspěvků a křivek. Výchozí vůz při 90 km/h má odpor vzduchu 193,45 N při sklonu −20, 0 i +20 %. Ověřena délka šipky a meze grafů.
Odpor zátěže výkonových měničů lze nastavit od 1 Ω. Rozsah osy proudu usměrňovačů pokrývá krajní hodnoty parametrů.
Princip PWM má výchozí půlmůstek s ideálním děleným zdrojem a volitelný 1f H-můstek. Při 325 V ověřeny amplitudy 162,5 V a 325 V, dvojnásobný okamžitý proud i průměr napětí pro stejné R a RL. Kolečko přesouvá časový kurzor k ukazateli a nastavuje táhlo časové základny v em08, em11, em12 a em13. Ověřen zoom oběma směry i kolečko mimo graf v sestaveném webu v Edge při 1280 × 720 a 1920 × 1080.
Půlmůstek PWM má dělený zdroj vlevo, větev V1/V4 vpravo a zátěž mezi oběma středy. Kladné u i i jsou orientovány od spínané větve ke středu zdroje, stejně jako úbytky na R a L. Zdrojové šipky Ud/2 míří od plus k minus. Při výuce přesuňte kurzor mezi horním a dolním sepnutím a porovnejte znaménko napětí s přetrvávajícím směrem proudu RL.
V půlmůstku PWM se vodorovná zátěž čte zleva jako R, L. Oblouky cívky směřují nad vodič. Šipky dílčích napětí nad prvky mají shodnou referenci s proudem zprava doleva.
Obě zapojení v Principu PWM sdílejí kresbu pravé větve V1/V4, zátěže, komparátoru a pevný výřez. V H-můstku doplňuje pravou větev vlevo protitaktně řízená větev V3/V2.
Odchylka při dvouhodnotovém řízení se značí i_d^* − i_d pro Step-down a i_L^* − i_L pro Step-up. Hvězdička označuje žádanou hodnotu proudu příslušné větve.
V em12 se při PWM zobrazuje nosná od 0 do 1 a reference odpovídá poměrnému sepnutí. V čase 10 ms se přepne přímo zadávaná hodnota před/po: u PWM poměrné sepnutí, u dvouhodnotového řízení žádaný proud. Při shodných hodnotách zůstane zadání konstantní.
Hystereze má přechod do Zap. na pravé a do Vyp. na levé svislé větvi. V em13 jednofázový H-můstek skrývá kanál spínacího povelu v režimu bipolární PWM; místo něj lze v Kanálech zapnout proud stejnosměrného zdroje.
V jednofázovém můstku lze zapnout průběhy proudů V1–V4 a D1–D4. Jejich vodivé intervaly určuje stejná funkce jako spínací diagram, velikost odpovídá absolutní hodnotě okamžitého proudu zátěže.
Intervaly vedení ve všech spínacích diagramech mají hranatá čela přesně v časových hranicích intervalu. Společný renderer používají výkonové měniče i třífázový střídač.
Jednofázový H-můstek podporuje unipolární PWM se dvěma opačnými sinusovými referencemi a společnou nosnou. Výstupní napětí a proud ze zdroje závisejí na rozdílu stavů obou větví. Ve stavech 00 a 11 může proud RL zátěže volně obíhat.
Třífázový střídač má lineární posuvník výstupní frekvence 0–100 Hz po 0,1 Hz. Pod 25 Hz je délka plného záznamu 80 ms; i při stojící referenci běží nosná PWM a výpočet proudu v čase.
Střídavý měnič napětí označuje napětí celé zátěže ve schématu, osciloskopu a výkladu jako u_z. Efektivní hodnota má stejný index z.
Ve volbě zátěže měničů používat sériové RLuᵢ s nastavitelným zdrojem, zobrazit všechny tři prvky. Interní klíč motor zachovává kompatibilitu.
Kanály osciloskopů měničů jsou v nabídce seskupené podle měřicího místa, součástky nebo regulační smyčky.
Unipolární PWM v H-můstku má komparátor větve a nad zátěží a komparátor větve b pod ní, mimo šipku výstupního napětí.
Skoky zadání v PWM, pulzním měniči a aktivním usměrňovači mají nastavitelný čas v ms od začátku záznamu. Při prodloužení záznamu zůstává čas zachován.
Obvod_A v STR_1f_2f_3f.slx porovnává referenci >= nosná. Přímý povel jde na V1/V2 a negovaný na V3/V4. Obě schémata bipolárního H-můstku zobrazují rozdělení signálu a negaci.
Bipolární PWM nabízí pokus obvodu A se změnou frekvence 50 → 0 Hz, čas 42 ms, modulace 90 %, nosná 1 kHz. Fáze po skoku drží dosažený úhel.
Křivky grafů výkonových měničů jsou o 25 % tenčí, včetně nosné, charakteristiky U/f a detailu PWM. Pruhy spínacích diagramů mají původní rozměry.
Čas skoku je v měničích posuvník přímo u zadání, v regulátoru také v dialogu příslušné osy. Rozsah odpovídá délce záznamu.
Proud před a po skoku i šířka hystereze mají u táhla jen odečet hodnoty s jednotkou.
Unipolární PWM nabízí shodný frekvenční skok jako bipolární. Obě reference i povely vycházejí ze stejné spojité fáze.
U komparátoru bipolární PWM jsou značky povelů nad vodiči a dvojice tranzistorů jako samostatné jednořádkové popisky.
V ovládání a výkladu měničů používat spínací frekvence, výstupní frekvence a frekvence reference.
Samostatné řídicí bloky PWM mají společné měřítko 80 % a světlý modrošedý podklad. Kontrola v Edge při šířce 1280 a 1920 px prošla pro oba bipolární můstky. V podkladu STR_1f_2f_3f.slx vedou na první vstup Osc_A sinusová reference a pila, další vstupy jsou napětí a proud z Obvod_A.
Jednofázový můstek zobrazuje povel přímo u horního hradla ve všech režimech: g pro obdélníkové řízení a bipolární PWM, g_a a g_b pro unipolární větve. Přepnutí pěti režimů ověřeno při šířkách 1280 a 1920 px.
Ovládání skoku v měničích používá pořadí Výchozí veličina, Cílová veličina, Čas skoku. Táhla s jednotkami sdílejí vzhled v hlavním ovládání i v dialogu regulátoru. Přepnutí sedmi režimů a ovládání klávesnicí ověřeno při šířkách 1280 a 1920 px.

11. 12. 2026 – Řízený třífázový můstek má rozsah indukovaného napětí ±600 V. Step-up uzavírá výstup přes samostatný napěťový zdroj U₂. Při sepnutí je na vstupní tlumivce U₁, při vedení D₁ ideálně U₁ − U₂. Obě PWM jednofázového střídače mění hloubku a frekvenci se spojitou fází. U RL vychází první zobrazené ustálení z pěti časových konstant. Rozběh zůstává v záznamu. Prošel test měničů a ověření přepínání v bezokenním Edge.
V Edge při 1366 × 768 a 1920 × 1080 ověřeno přepnutí obou PWM, hystereze Step-up a tažení grafu zpět ke startu u obou střídačů. Číselný test před a po skoku kontroluje fázi i hloubku modulace.

Výchozí pohled při skoku v modulech PWM, pulzního měniče, 1f střídače a napěťového pulzního usměrňovače nastavuje kurzor na okamžik změny. Šířka okna zohledňuje periodu spínání či reference a dobu odezvy. Běžné režimy střídače dále otevírají ustálený průběh.
V Edge ověřeno osm výchozích pohledů: půlmůstek a H-můstek PWM, Step-down a Step-up, oba jednofázové PWM skoky a obě regulační smyčky aktivního usměrňovače. Kurzor byl ve všech případech uvnitř okna.

Při změně času skoku ve stejném režimu osciloskop zachová ruční výřez, časovou základnu a čas měřicího kurzoru. Výchozí pohled na skok se použije při otevření a změně režimu. V Edge bylo porovnáno pět popisků časové osy před posunem a po posunu skoku v osmi režimech. Největší rozdíl odečtu způsobený výběrem vzorku byl 0,01 ms.
Step-up má v panelu vedle nastavení vstupní tlumivky ovladač Výstupní napětí se značkou U₂.

Při nastavování času skoku se zobrazí dočasná čárkovaná značka oddělená od měřicího kurzoru. Výstupní frekvence je nastavitelná i při obdélníkovém řízení. Ověřena délka půlperiody pro 1, 25, 37, 80 a 100 Hz. V Edge ověřena značka ve čtyřech modulech a geometrie táhel při přechodu mezi jednou a třemi číslicemi u obou střídačů a Step-up na 1366 a 1920 px.
V modulačních grafech je řídicí signál vykreslen nad nosnou, včetně referencí třífázového střídače.
Ovladač, dočasná značka a společný návod používají označení Čas změny.

Párová táhla reference, střídy, žádaného proudu, hloubky modulace a frekvence jsou ve změnových režimech svisle zarovnaná. Výchozí hodnota má modrou, následná purpurovou. V Edge ověřena poloha, délka a barva při šířkách 1366 a 1920 px. Ruční časová základna se zachovává při přepočtu parametrů i u obdélníkového řízení a třífázového střídače. Ověřeno porovnáním popisků osy před změnou a po ní v pěti konfiguracích.

Jednofázový střídač používá úvodní pohled jen při otevření režimu. Při tažení výstupní frekvence nebo indukčnosti nyní drží časový výřez a čas kurzoru i bez předchozího ručního přiblížení. Ověřeno skutečným tažením v Edge ve všech pěti režimech včetně samostatného ovládání časové základny. Táhlo času změny má také využitelný rozsah při dlouhém ustálení.

Pulzní měnič používá pro Step-down i Step-up shodnou polohu vstupní a výstupní větve i napájecích sběrnic, společný viewBox a zarovnání k dolní hraně. V Edge shodná transformace schématu v PWM i hysterezi při 1366 × 768 a 1920 × 1080. U jednofázového střídače během tažení frekvence myší zůstává vykreslený graf na místě a číselný odečet se mění průběžně. Nový výpočet proběhne po uvolnění. Ověřeno všech pět režimů v obou rozlišeních.

Při prvním otevření jednofázového střídače bylo frequencyStep neurčené. classList.toggle tak při přepočtu střídal rozložení místo jednoznačného nastavení. Inicializováno na false; běžné režimy ponechávají frekvenci vlevo i při živém překreslování. Ověřen první skutečný tah bez předchozího výběru režimu v Edge při šířkách 1366, 1920 a 3840 px. Párová nastavení vyhrazují oběma popiskům jen šířku delšího názvu; zbytek mezi popiskem a pevným odečtem dostává táhlo. Ověřeno odsazení a zarovnání dvojic.

Časový kurzor jednofázového střídače lze uchopit v toleranci 12 obrazových pixelů. O druhu tažení rozhoduje místo stisku: kurzor se pohybuje po stejné ose, pozadí posouvá výřez. Ruční časové táhlo zastaví přehrávání. V Edge ověřeno sledování myši, stejná osa po tažení čáry, posun pozadí a ruční odečet během přehrávání při šířkách 1366 a 3840 px.

Gesto osciloskopů sdílí všech devět modulů výkonových měničů. Uchopení do 12 obrazových pixelů od časové čáry mění odečet. Tažení pozadí posouvá přiblíženou osu a prosté kliknutí volí nový okamžik. Stejné rozpoznání čáry používá rychlý PWM detail. V Edge ověřen pohyb kurzoru při nezměněné ose v devíti modulech a posun okna v sedmi přiblížených grafech.
Čas změny dovoluje ruční nastavení od 0 ms. Automatická výchozí hodnota nadále zohledňuje ustálení; explicitní nula se při přepočtu zachovává.
V Edge ověřen kladný výchozí čas, přesun na 0 ms klávesou Home a zachování nuly po změně délky záznamu u všech osmi skokových režimů.
Diskrétní přepnutí zapojení, řízení nebo modulačního signálu u měničů používá přechod panelů 160 ms; hlavička a zbytek okna zůstávají na místě. Omezení pohybu v systému přechod vypíná.
V Edge ověřen přechod 160 ms v obou směrech mezi obdélníkovým řízením a PWM pro oba střídače a okamžité přepnutí při systémové volbě omezit pohyb.

Při přepnutí jednofázového střídače do skokové PWM se rozsah a hodnota Času změny nastavují před společným vykreslením výplně a odečtu. V Edge u obou PWM ověřeno 80 ms ze 160 ms = 50 %, změna zátěže s novým maximem a ruční nula.
Dvojice frekvenčních táhel jednofázového střídače má krátké popisky f₂ před změnou a f₂ po změně. Index sw označuje spínací frekvenci. Plný význam zůstává v nápovědě a přístupném názvu.

U třífázového střídače tvoří číslo a Hz jeden matematický odečet. Při šířkách 1280, 1366 a 1920 px v Edge ověřeny hodnoty 0, 60,4, 99,9 a 100 Hz bez změny délky táhla.

Párová táhla používají plné slovní názvy veličin s krátkým „před“ a „po“. Čas změny je vypsán celý.
Osciloskop výkonových měničů rozděluje dostupnou výšku mezi pásma se zapnutými kanály. Při vypnutí všech křivek může celou výšku využít samotný spínací diagram. V Edge u šesti modulů ověřen přechod 3 → 2 → 1 → 0 grafů a obnovení původních výšek při šířkách 1366 a 1920 px.
Výběr ventilu ve schématu dočasně zvýrazní dostupný řádek spínacího diagramu a zapnutou křivku jeho proudu. Při výběru cívky nebo lamely pod kartáčem se zobrazí odpovídající proud; opuštěním schématu se vrací ruční volba.
Výkonové měniče používají původní fialové zvýraznění ventilu, řádku a křivky. Spoluautory této skupiny jsou Jiří Fořt a Martin Pittermann.
Čas změny se podle ustálení inicializuje jednou při prvním použití režimu. Další změny indukčnosti, odporu a frekvence zachovají nastavený okamžik i rozsah jeho táhla.
