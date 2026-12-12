# Dynamická stabilita synchronního generátoru

## Parametry a rozsah modelu

Dne 12. prosince 2026 autor schválil převod pokusu na oba pracovní body z [K. R. Padiyar, Power System Dynamics, 2. vyd., příklad 7.1, s. 235–236](https://docente.ifsc.edu.br/klunger.beck/energia/extra/livros/%5BPadiyar%2C_K._R.%5D_Power_System_Dynamics_Stability_%28BookZZ.org%29.pdf#page=249). Model 1.0 zahrnuje budicí vinutí a vnější reaktanci vedení. Učebnice uvádí parametry stroje, dva výchozí stavy a linearizaci. Maxima křivek, průběhy a meze skoku uvedené dále jsou dopočtené. Skoky příkonu, volitelné tlumení a jeden pólový pár pro převod rychlosti a kresbu jsou oddělené výukové volby.

Na společné výkonové základně $S_{\mathrm N}$ platí $X_d=1{,}6$, $X_q=1{,}55$, $X'_d=0{,}32$, $X_{\mathrm e}=0{,}4$, $T'_{d0}=6\,\mathrm s$, $H=5\,\mathrm s$, $D=0$, $f=60\,\mathrm{Hz}$. Napětí tvrdé sítě je jednotkové, jeho fáze je referencí pro zátěžný úhel $\beta$. Svorkové napětí $U_{\mathrm a}/U_{\mathrm N}$ je jednotkové v obou výchozích bodech, během děje se mění. Rozsah parametrů pro ruční pokusy je širší než dva referenční body. Model zanedbává odpor vedení a statoru, sycení, statorové přechody, samostatné tlumicí obvody, omezení budiče, automatickou regulaci napětí a turbíny. Tlumicí klec je lineární člen $Dv$ s výukovou předvolbou $D=20$. Model nelze používat pro dimenzování ani pro určení mezí konkrétního stroje.

Skok výkonu je od 12. 12. 2026 nastavitelný po 0,001 jmenovitého zdánlivého výkonu v nezměněném rozsahu od 0 do 0,800. Šipky u táhla umožní rozlišit i skoky 0,128 a 0,129 po obou stranách meze dynamické stability v bodě A při stálém proudu bez klece. Ověřeno v modelu pro skok 0,128 s obratem při 105,44° a 0,129 s prokluzem v čase 2,648 s. Test rozhraní ověřuje přesnost příkonu a zachování času při změně skoku. V sestaveném webu ověřeny hodnoty 0,099, 0,100 a 0,101 při čase 1,18 s i přechod přes mez jedním stiskem šipky při čase 2,58468 s.

## Výkon v bodě zásahu při skoku příkonu

Při čistě mechanickém zásahu se síť nemění. Počáteční přechodová charakteristika při zachované tokové vazbě i statická charakteristika mají v původním úhlu stejný výkon. Pro kresbu fialové dráhy používáme skutečné dvojice úhel a výkon z integrace. Dráha začne v bodě zásahu s přechodovým sklonem. Po prvním obratu zůstane první větev na hranici výplní a pozdější stopy postupně blednou. Modrá charakteristika při právě platném budicím proudu je pomocná a prochází aktuálním bodem. Vynucení jejího průchodu původním bodem po změně proudu by porušilo rovnici výkonu.

Z prvních dvou sečen mezi okamžikem zásahu a časem o 1 a 2 ms později extrapolace dává 0,934602 pro A a 1,106015 pro B. [K. R. Padiyar, příklad 7.1, s. 235–236](https://uomustansiriyah.edu.iq/media/lectures/5/5_2020_03_27%2111_14_22_PM.pdf#page=16) uvádí 0,9346 a 1,1060. Srovnání charakteristik popisují [Fischer, Benmouyal a Samineni, oddíl III, obr. 21](https://wprcarchives.org/wp-content/uploads/2024/07/Normann-Fischer_Tutorial_NF-GB-SS_20080911.pdf#page=7). Modelový test ověřil zvlášť časový průběh po skoku, svorkový výkon ze složek v osách d a q a výkon podle přechodového napětí. Test rozhraní ověřil polohu konců první větve, zachování po obratu a vracení před skok. Dynamické rovnice a parametry zůstaly stejné. Shoda s příkladem sama nepotvrzuje parametry konkrétního stroje.

## Kontrola výchozího stavu

Pro zvolený výkon $p_1$ a obě jednotková napětí vychází $\theta=\arcsin(p_1X_{\mathrm e})$, $\overline u_{\mathrm a}=\exp(j\theta)$ a $\overline i=(\overline u_{\mathrm a}-1)/(jX_{\mathrm e})$. Úhel $\beta_1$ je argument $\overline u_{\mathrm a}+jX_q\overline i$. Velikost tohoto fázoru odpovídá učebnicovému $E_{q0}$ za $X_q$. Napětí úměrné budicímu proudu je $u_{\mathrm{ib}}=u_q-X_di_d$ a přechodové napětí $e'_q=u_q-X'_di_d$.

| Stav | $p_1$ | $\beta_1$ | $u_{\mathrm{ib}}$ | $e'_q$ | $K_1$ | $K_1-K_2K_3K_4$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 0,50 | 47,24289° | 1,344548 | 0,918528 | 0,9346 | 0,4554 |
| B | 1,00 | 73,08505° | 2,082977 | 0,936081 | 1,1060 | 0,2924 |

Poslední dva sloupce jsou derivace výkonu podle úhlu v radiánech při stálé tokové vazbě a při stálém proudu. Všechny čtyři výsledky souhlasí na publikovaná desetinná místa. Učebnice uvádí v B úhel 73,08°, program používá hodnotu vypočtenou z napětí a výkonu bez mezizaokrouhlení.

## Budicí vinutí a charakteristiky

Přepínač **Přechodová charakteristika** ponechává stálé napětí budiče. Vypnutím se proud ideálně udržuje na počáteční hodnotě. Základ proudu je proud v bodě A. Při ručním nastavení se buzení mění po procentech, bod B používá přesný poměr budicích proudů $k=1{,}5492021609570212$. Oba režimy vycházejí ze stejného ustáleného stavu.

$X_{d\Sigma}=2$, $X_{q\Sigma}=1{,}95$, $X'_{d\Sigma}=0{,}72$, $r=X'_{d\Sigma}/X_{d\Sigma}=0{,}36$. Pro $i_{\mathrm b}=I_{\mathrm b}/I_{\mathrm{b,A}}$ platí $e'_q=r u_{\mathrm{ib,A}}i_{\mathrm b}+(1-r)\cos\beta$ a $T'_{d0}\dot e'_q=u_{\mathrm{ib,A}}(k-i_{\mathrm b})$. Složky proudu jsou $i_d=(\cos\beta-e'_q)/X'_{d\Sigma}$ a $i_q=\sin\beta/X_{q\Sigma}$. Svorkové napětí určí $u_d=-\sin\beta+X_{\mathrm e}i_q$ a $u_q=\cos\beta-X_{\mathrm e}i_d$.

Pro právě dosaženou tokovou vazbu platí $p_{\mathrm e}=[e'_q/X'_{d\Sigma}+(1/X_{q\Sigma}-1/X'_{d\Sigma})\cos\beta]\sin\beta$. Ve statické charakteristice nahradíme $e'_q$ hodnotou $k u_{\mathrm{ib,A}}$ a $X'_{d\Sigma}$ hodnotou $X_{d\Sigma}$. Druhý člen zůstává i ve statické charakteristice. Viz M. Ghandhari, [Stability of Power Systems](https://intra.kth.se/polopoly_fs/1.1283027.1696246838%21/Power%20System%20Stability%20-%20Compendium.pdf#page=40), KTH, vztahy (3.69) a (3.77). K názvosloví viz SYNCHRONNI_1_new, snímky 77–80, a Fitzgerald, Electric Machinery, dodatek C.2, s. 661–663.

| Bod | Maximum statické křivky | Maximum při výchozím $e'_q$ | Úhel vrcholu přechodové křivky | Poměr maxim |
| --- | ---: | ---: | ---: | ---: |
| A | 0,6723963 | 1,4918756 | 115,5481° | 2,218745 |
| B | 1,0415673 | 1,5138927 | 115,3103° | 1,453476 |

Maxima patří různým úhlům. Jejich poměr neudává násobek výkonu při přechodu. Při Velkém skoku dosáhne pracovní bod během prvního výkyvu výkonu 0,777704 v čase 1,504546 s. Obrat nastane až v 1,518457 s při výkonu 0,777159.

## Plochy a kontrolní pokus

Pro klasickou konstrukci viz [Power System Analysis and Design](https://web.ecs.baylor.edu/faculty/lee/ELC4340/Lecture%20note/Chapter%2011_GSO%206th%20Edition.pdf#page=30), 6. vyd., oddíl 11.3, obr. 11.6 a rovnice (11.3.1) až (11.3.5). Udržujeme $\dot\beta=\omega_s v$ a $2H\dot v=p_{\mathrm m}-p_{\mathrm e}-Dv$. Při skutečném prvním pohybu vpřed integrujeme po úhlu v radiánech do prvního obratu, nejvýše do $\pi$. Platí $S_1-S_2+S_3-S_D=H\omega_s v^2$. Kladnou práci rozdělujeme v druhém průsečíku na počáteční $S_1$ a případný další přebytek $S_3$. Účinek budicího vinutí je obsažen v elektrickém výkonu. Pouze člen $Dv$ dává samostatnou práci $S_D$. Tato bilance sama o sobě nezaručuje stabilní další chod.

Zvolte Bod A, nechte zapnutou dynamiku buzení a vyhledejte První maximum. Vypněte dynamiku buzení, čas se zachová. Vyhledejte První maximum znovu. Změna toku při pohybu rotoru vyvolá v prvním režimu zvětšení budicího proudu. Stroj dříve brzdí. Porovnejte s bodem B a s předvolbou Velký skok.

| Bez klece | První obrat při stálém napětí budiče | První obrat při stálém budicím proudu |
| --- | ---: | ---: |
| A, 0,50 → 0,60 | 59,26273° v 1,52359 s | 80,53836° v 1,96623 s |
| B, 1,00 → 1,02 | 75,25474° v 1,50525 s | 82,86599° v 2,13413 s |
| A, 0,50 → 0,64 | 63,81345° v 1,51846 s | prokluz o celou otáčku v 2,97653 s |

U Velkého skoku s dynamikou buzení je $\beta_P=55{,}556^\circ$, při obratu je $S_1=S_2=0{,}010269$. Při stálém proudu a vypnuté kleci je $S_1=0{,}025564$ a $S_{2,\max}=0{,}013434$. Po překročení nestabilní rovnováhy do 180° přibude $S_3=0{,}345561$. Oba průsečíky hledáme samostatně. Přesné kritérium rovnosti ploch patří ke statické charakteristice bez klece. Při proměnném proudu je kritériem ztráty synchronismu v pokusu prokluz vůči výchozí poloze o celou otáčku. Záznam končí nejpozději při tomto prokluzu nebo v čase 120 s. Při stálém proudu v pokusu pomůže zvětšení buzení ze 100 na 120 % nebo zapnutí klece s $D=20$.

## Vývoj křivky a ustálení po změně příkonu

Dne 12. prosince 2026 jsme na podnět autora ověřili pozdní návrat pracovního bodu. V původním záznamu do 12 s ještě nebyla ustálena žádná ze čtyř předvoleb se zapnutou dynamikou buzení. Dřívější detail navíc nezachytil při pomalé změně tokové vazby novou rovnováhu. První místní maximum úhlu může být menší než konečný úhel.

Při stálém napětí budiče v modelu 1.0 platí v rovnováze $i_{\mathrm b}=k$. Výchozí modrá čára je rodina výkonových charakteristik pro okamžitý proud, tedy $p_I(\alpha,t)=p_{\text{stat}}(\alpha)+u_{\mathrm{ib,A}}(i_{\mathrm b}(t)-k)\sin\alpha/X_{d\Sigma}$. Šedá je statická při počátečním proudu. Rozdíl křivek může při kývání měnit znaménko. Postupně zaniká pro všechny úhly. Ve výukovém pokusu je jediná volba **Dynamika buzení**. Zaškrtnutím necháme budicí proud reagovat na pohyb při stálém napětí budiče, po vypnutí proud držíme na výchozí hodnotě. Dřívější druhá projekce s pevným okamžitým $e'_q$ byla odstraněna. Její vrchol by nebyl výkonem dosaženým při výkyvu. Změnu vazby počítáme podle KTH, kap. 3.4.2, rovnice (3.73) až (3.77). Proudový i tokový výpočet dávají pro $\alpha=\beta(t)$ stejný výkon. Fialová dráha vykresluje řešení spřažených rovnic. Plochy se vztahují k právě sledovanému úseku od skoku či posledního obratu.

Časová konstanta $T'_{d0}r=2{,}16\,\mathrm s$ popisuje změnu toku při úhlu drženém po skokové změně. Při volném pohybu rotoru po změně mechanického příkonu je v rovnici proudu navíc člen úměrný rychlosti změny úhlu,
$\dot i_{\mathrm b}=-(i_{\mathrm b}-k)/(rT'_{d0})+(1-r)\sin(\beta)\dot\beta/(r u_{\mathrm{ib,A}})$.
Celou křivku nelze během volného výkyvu prostě posouvat podle exponenciály z času po zásahu.

### Srovnání s jinými simulacemi dne 12. prosince 2026

[Mehrdad Ghandhari, KTH, oddíl 3.4.2, rovnice (3.73) až (3.78)](https://www.kth.se/polopoly_fs/1.1283027.1696246838%21/Power%20System%20Stability%20-%20Compendium.pdf#page=41) popisuje přechod od pevné tokové vazby k modelu s časově proměnným $E'_q$. Pro výkon používáme obecnější vztah (3.69) v poměrných jednotkách, včetně druhého členu a vnější reaktance. [Joan Russiñol Mussons, kap. 3.5.2](https://sites.ecse.rpi.edu/~vanfrl/documents/mscthesis/2013_Joan_MSc_Thesis.pdf#page=29) a [implementace OpenIPSL Order3](https://github.com/OpenIPSL/OpenIPSL/blob/master/OpenIPSL/Electrical/Machines/PSAT/Order3.mo) mají kromě dvojice mechanických stavů jeden stav budicího vinutí. Pro daný úhel z něj lze dopočíst proud. Tato formulace neurčuje, jak vykreslit celou charakteristiku. Výběr modré křivky při okamžitém proudu je naše výuková volba. [Pavella, Ernst a Ruiz-Vega, Transient Stability of Power Systems, kap. 2, oddíly 2.2–2.3](https://people.montefiore.uliege.be/ernst/uploads/papers/transient-stability-book.pdf) u metody SIME používají pro energetickou bilanci závislost výkonu na úhlu sestavenou z časové simulace. V našem pokusu s jediným strojem má tutéž úlohu skutečná dráha bodu.

| Bez klece | Vrchol modré před skokem | Nejvyšší vrchol při prvním výkyvu | Vrchol při prvním obratu | Výkon v pracovním bodě při obratu |
| --- | ---: | ---: | ---: | ---: |
| A | 0,672396 | 0,805652 | 0,804977 | 0,697438 |
| B | 1,041567 | 1,070536 | 1,070385 | 1,038215 |

Vrchol modré křivky je nejvyšší v čase 1,50165 s pro A a 1,48263 s pro B, přibližně 22 ms před příslušným prvním obratem. Rozdíl výkonů spočítaných v provozním úhlu z proudu a tokové vazby na všech uložených vzorcích obou předvoleb nepřekročil $4{,}45\cdot10^{-16}$. Jde o výpočet pro uvedený model a zvolené skoky. Zdroje neuvádějí tyto číselné výsledky.

Po odstranění druhé projekce prošly testy modelu, rozhraní včetně obou hodnot výšky křivky při prvním obratu, výkladu, navigace, rozměrů a audit zdrojů. V sestaveném webu jsme ověřili jedinou volbu Dynamika buzení, jedinou proměnnou křivku, aktualizovaný výklad a přehrávání od ustáleného chodu. Na třech rozlišeních prošlo všech 12 porovnání os při změně režimu včetně ustálení, detailu, ručního přiblížení a výkladu ploch.

### Mez pro označení ustálení

Na intervalu po skoku má model potenciál $U=-p_2\beta-ku_{\mathrm{ib,A}}\cos\beta/X_{d\Sigma}-(1/X_{q\Sigma}-1/X_{d\Sigma})\cos^2\beta/2$. Zbylá energie v měřítku ploch je
$W=U(\beta)-U(\beta_2)+H\omega_s v^2+r u_{\mathrm{ib,A}}^2(i_{\mathrm b}-k)^2/[2(X_d-X'_d)]$.
Její derivace je $-D\omega_s v^2-u_{\mathrm{ib,A}}^2(i_{\mathrm b}-k)^2/[(X_d-X'_d)T'_{d0}]$. V režimu stálého proudu je člen změny proudu nulový.

Meze pro výukový odečet jsou $|\beta-\beta_2|<0{,}001\,\mathrm{rad}$, $|v|<0{,}00004$ a $|i_{\mathrm b}-k|<0{,}001$. Ustálení označíme, až je poloha uvnitř úhlového okolí a energie menší než energie potřebná k dosažení kterékoliv z hranic. Na vzestupné straně úhlu se hlídá i případné bližší sedlo $\beta_u$. Pouhé splnění tří tolerancí v jednom okamžiku v A předčasně hlásilo ustálení v čase 34,42 s. Výpočet končí po další přinejmenším jedné sekundě na celých sekundách, nejdříve ve 12 s, při prokluzu dříve. Při nulovém skoku stačí 12 s, stejně jako při trvalém konzervativním kývání. Při vyčerpání 120 s bez průkazu se ustálení nehlásí. Časy představují numerické kritérium pro graf.

| Předvolba s dynamikou buzení | Úhel ve 12 s | Úhel rovnováhy | Průkaz ustálení | Konec záznamu |
| --- | ---: | ---: | ---: | ---: |
| Bod A | 60,485° | 62,206° | 38,36 s | 40 s |
| Bod B | 76,376° | 77,632° | 45,66 s | 47 s |
| S klecí | 60,427° | 62,206° | 37,74 s | 39 s |
| Velký skok | 65,983° | 71,112° | 57,46 s | 59 s |

V MATLABu R2024a prošlo šest dalších průběhů do 120 s. Rozdíl výkonu podle okamžitého proudu a výkonu ze složek na svorkách nepřesáhl $6{,}66\cdot10^{-16}$. Po 120 s byla největší odchylka celé proudové křivky od statické u těchto šesti průběhů pod $10^{-6}$. Při změně v A o 0,18 nastává prokluz až v 98,157 s, při změně v B o 0,05 v 67,711 s. V A při změně o 0,17 se do konce 120 s návrat do tolerance ještě nepotvrdí. Tyto případy ověřují testy modelu. Ve výsledném webu na třech velikostech monitoru byla navíc ověřena shoda křivek na začátku i po ustálení, správné rozlišení při obratu, tlačítko Ustálení, viditelnost bodu v Detailu, vypnutí dynamiky buzení, zachování času při přepnutí a výklad. Prošly také testy rozměrů, navigace, výkladu, cvičení a audit zdrojů.

## Postupný první výkyv a pevné osy

Po připomínce z 12. prosince 2026 má přehrávání odkrýt výsledek až pohybem rotoru. Tlačítka Provést skok a Opakovat skok spouštějí jednu sekundu ustáleného chodu. Volba Zpomaleně působí od skoku. Výpočet probíhá předem kvůli návratu při pohybu časovým táhlem. Funkce firstAtCursor při přehrávání používá pouze dosaženou část prvního výkyvu včetně přesného konce úseku pod kurzorem. Hlavní graf, oba odečty a práce tlumení mají shodnou mez. Před skokem jsou obě práce nulové a jsou vidět jen šrafované plochy a případná značka prvního obratu. Po obratu zůstávají jejich dokončené tvary vidět včetně obou hodnot, v bodě A po 1,52359 s každá 0,005291. Při posunu času zpět se odpovídající část skryje. Úplný rozbor je kdykoli dostupný přes Výklad ploch. Pozdější pohyb má samostatnou fialovou stopu.

Plochy při proměnném buzení vyjadřují práci podél skutečné dráhy v časové simulaci. Nelze z nich před začátkem simulace předpovídat obrat pouze podle okamžité modré charakteristiky. V klasickém případě při stálém proudu bez klece lze ze známých charakteristik určit maximální brzdnou plochu, která se může lišit od skutečně využité.

Při prokluzu končí porovnání na druhém průsečíku s přímkou příkonu, pokud existuje. Pozdější kladná práce $S_3$ zůstává v modelu mimo zobrazené dvě plochy. Bez průsečíku je vidět pouze první plocha. Při nulovém skoku není vybarvena žádná. Výpočet motionAt pro každý směr pohybu zůstává kvůli skutečné dráze, směru a blednoucí stopě. Testy modelu pokrývají také práci při návratu a bilanci dalších úseků.

Osy jsou ve výchozím stavu pevné i mezi předvolbami a při změnách parametrů. Rozsah výkonu první půlvlny je 0 až 1,2, časový graf má rozsah 0 až 60 s. Přizpůsobit osy nastaví měřítko jednorázově a pak je opět ponechá pevné. Kolečko mění výřez charakteristiky nebo časový rozsah podle polohy myši. Dvojklik zruší ruční přiblížení příslušného grafu. Každá časová řada se ořízne v samostatném poli. Přesah zvýrazní tlačítko pro přizpůsobení os.

Pro stejné mechanické zadání, buzení a tlumení se připravují oba průběhy. Mají společné stupnice výkonu, úhlu, rychlosti a času včetně detailu. Simulace může prodloužit kratší stabilní záznam na délku druhého. Prokluz o celou otáčku ukončí příslušný průběh vždy. V takovém případě se čas omezí koncem dostupného záznamu. Textové tlačítko Detail zvětší okolí prvního výkyvu a zachová čas i stav přehrávání. Plovoucí piktogram a lupu jsme po připomínce autora odstranili. Kolečko mění ruční výřez a dvojklik obnoví zvolený rozsah.

Po změně na pevné osy a textový Detail prošla kontrola modelu, rozhraní, sestavení, načítání, výkladů, navigace i výběru souborů. Sestavený web prošel v Chromu na 1280 × 720, 1366 × 768 a 1920 × 1080. Mřížky zůstaly shodné přes všech pět táhel, čtyři předvolby i dvanáct porovnání zapnuté a vypnuté dynamiky. Ověřeno ruční přiblížení obou grafů, dvojklik, jednorázová změna měřítka, Výklad ploch i návrat k přehrávání. Při 0 s nebyla vidět žádná plná výplň, při 1,18 s první a při 1,31 s obě. Po obratu již jejich obrysy zůstaly shodné s výsledkem v obratu.

V hlavním modulu se šrafování řídí stejnou modrou charakteristikou jako pracovní bod. Po připomínce autora byla odstraněna čerchovaná charakteristika při zachované počáteční tokové vazbě. Její prodloužení po druhý průsečík budilo mylný dojem velké trvalé brzdné rezervy. Při zapnuté dynamice se šrafování v každém snímku přepočítá z okamžitého budicího proudu. Při vypnuté dynamice je stálé. Funkce `availableAngles` hledá oba průsečíky nezávisle na prvním obratu. Pro bod A před skokem jsou na 62,206° a 115,845°. Po změně proudu by se tyto mezní úhly uplatnily jen tehdy, kdyby si stroj okamžitý proud udržel. Výsledek časové simulace ukazuje plná výplň a fialová stopa. Svislá fialová čárkovaná čára označuje předem vypočtený první obrat, pokud nastane. Přepínač Detail / Přehled zachovává čas, kolečkem lze oddálit až na celou periodu.

Pro ukázku pozdější ztráty synchronismu nastavte Bod A, dynamiku buzení, vypnutou klec a skok 0,40. První obrat nastane v čase 1,518606 s při 92,9854°. Výchozí statické maximum 0,6724 nestačí na příkon 0,90. Při časově proměnném proudu se rotor nejdříve obrátí a v čase 7,826 s dokončí prokluz. Při skoku 0,18 nastane prokluz až v čase 98,157 s. Při skoku 0,75 prokluz nastane v čase 1,871 s bez prvního obratu.

Při kontrole 12. 12. 2026 vyšlo pro 882 kombinací proudů a příkonů 501 dvojic průsečíků. Při dalších 12 112 uložených stavech pěti časových simulací byla u nalezených průsečíků maximální odchylka výkonu od přímky příkonu pod 7 × 10⁻¹⁶. Testy modelu a rozhraní ověřily i prokluz, průsečíky při proměnném proudu, návrat časovým táhlem a nulový skok. Při skoku 0,40 je před pohybem dostupná jen oranžová plocha. Při prvním obratu je vzestupný průsečík už vlevo od výchozího úhlu. Tehdy je šrafovaná jen zelená plocha, přitom zůstávají obě plné výplně vykonané práce. V Chromu na 1280 × 720, 1366 × 768 a 1920 × 1080 zůstaly osy i rozložení při přepínání dynamiky beze změny. Krok časového táhla 0,01 s končil při prokluzu o 6 ms dřív než výpočet. Po sjednocení na 0,001 s ověřeno ručně vyvolané dosažení 7,826 s a stavu Ztráta synchronismu v prohlížeči.

V dřívějším sestavení s volitelnou projekcí proběhlo v bezokenním Chromu 12 porovnání obou režimů v rozlišeních 1280 × 720, 1366 × 768 a 1920 × 1080. Před přepnutím, po něm i po návratu byly rozměry a poloha grafů i souřadnice mřížky beze změny. Ověřená nastavení zahrnují lupu, ruční zoom, oba úhlové rozsahy, projekci při pevné tokové vazbě, klec, bod B, velký skok i graf s kartami. Při přehrávání zůstaly v 48 vzorcích vidět dvě plochy, včetně ustáleného chodu před skokem a zpětného pohybu. Porovnání obrysů před skokem, v pohybu a po návratu ukázalo stejnou geometrii. Test rozhraní navíc ověřuje čas a stav přehrávání při přepnutí za běhu. Při vypnuté přechodové charakteristice a skoku 0,50 → 0,70 se ukázala pouze první plocha.

## Ovládání a ověření

Detail ukazuje dráhu prvního výkyvu i pozdější přiblížení k rovnováze při stabilním chodu. Nulový skok přepne na první půlvlnu 0–180°. Při rozsahu 0–360° je výkonová stupnice souměrná podle nuly a platí $p_{\mathrm e}(2\pi-\beta)=-p_{\mathrm e}(\beta)$. Časový graf ukazuje celkový úhel i při prokluzu. Pro lepší rozlišení malého výkyvu v B lze zvolit Přizpůsobit osy.

Kolečko uvnitř plochy grafu mění obě osy vůči bodu pod kurzorem až po hranice periody. Výřez je uložen v souřadnicích úhlu a výkonu a zůstane při změně parametrů, pohybu v čase a zvětšení Výkladu ploch. Dvojklik obnoví poslední zvolený rozsah. Změna měřítka nemění bilanci ploch ani numerický krok modelu.

[Nezávislý výpočet v MATLABu R2024a](../../versions/vyvoj/m_files/reference/synchronous/overeni_charakteristiky.m) prošel pro 12 běhů. Řeší přímo budicí proud metodou ode113 a počítá výkon jako $u_di_d+u_qi_q$. Web integruje $e'_q$ a poměrnou rychlost metodou RK4 s krokem 1 ms. [Test modelu](../../versions/vyvoj/m_files/Web/synchronous/test-stability.cjs) porovnává sedm prvních obratů, maxima výkonu a čas úplného prokluzu. U obratů je tolerance úhlu $10^{-7}$ stupně a času $10^{-8}$ s. Při doplňkové kontrole 1 440 kombinací parametrů byla největší odchylka výkonu od součtu složek v osách d a q pod $2\cdot 10^{-15}$ a odchylka bilance prvního výkyvu pod $3\cdot 10^{-9}$.

[Test rozhraní](../../versions/vyvoj/m_files/Web/synchronous/test-stability-ui.cjs) ověřil předvolby, oba režimy buzení, změny měřítka, plochy, průchod přes 360°, nulový skok i vzorce. Dne 12. prosince 2026 proběhla kontrola sestaveného webu v bezokenním Chromu při rozlišeních 1280 × 720, 1366 × 768 a 1920 × 1080. Ověřen přechod A → B → A i návrat po ruční změně mezí, první obraty, zachování času při zavření výkladu, sazba KaTeX, jednořádková lišta a prostor pro odečty. Maxima vzorků původního zobrazení při pevné tokové vazbě v rozsahu 0–180° byla 1,491857 a 1,513856. Rozdíl od analytického vrcholu odpovídá kroku kresby 0,75° a zaokrouhlení souřadnic.

Prošly také úplné sestavení, souhrnná kontrola `node tools/project/check.cjs` včetně auditu veřejných souborů a aktualizace s kontrolou mapy projektu. K 12. prosinci 2026 je evidováno 103 modulů.
