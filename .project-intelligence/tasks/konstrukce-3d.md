# Konstrukce elektrických strojů ve 3D

Schváleno 15. 12. 2026: samostatná karta **3D prohlídky** v hlavním rozcestníku. Galerie obsahuje sedm strojů, filtry, zkratky Roebelova tyč a Čela rotoru a vlastní snímky vytvořené z vykreslených modelů. Odkazy z již napojených pokusů míří přímo na součást v nové kartě, v AM Momentové charakteristice podle právě zvoleného rotoru. Galerie, obrázky, prohlížeč a modely se kopírují z Web/machine-construction při standardním sestavení. Při přípravě pro GitHub Pages ověřeno 52 souborů galerie včetně licencí.

## Čela vinutí

- AM s kotvou nakrátko: fotografie statoru CREATOR, Winding_scheme.pdf a tabulka TU Graz ([DOI](https://doi.org/10.3217/kh3v7-dhn98)). Zachován dvouvrstvý rozklad, 36 cívek a krok sedm drážek. Svazky s kulatým průřezem jednotlivých vykreslených drátů se v prostoru překládají v oblých čelech. V datech předlohy je 18 závitů na vrstvu, dva vodiče Ø 0,75 mm; počet znázorněných drátů ve svazku je nižší a nemá význam počtu závitů.
- AM s vinutým rotorem: proudová cesta není předmětem modelu. Drážkové polohy zůstávají, stroj má samostatně tvarovaný statorový oblouk a nižší čela rotorových cívek. Bez podrobného výkresu je poloha jednotlivých drátů názorná.
- IPMSM Prius II: rozložené čelo a přibližný přesah podle snímků demontáže ORNL/TM-2004/137, obr. 7–8; drážková data podle Pyleecan. Poloha drátů, izolace a napojení nejsou výrobní dokumentace.
- Stroj s vyniklými póly: statorová čela jsou z jemnějších přeložených svazků, nikoli z hranolů; obdélníkové budicí cívky zůstávají obepnuté kolem rotorových pólů. Odkaz a omezení viz Chalmers § 5.3.3/5.4.1.
- SPMSM s vnějším rotorem: krátká samostatná čela kolem každého zubu; BLDC 1404: ponechána skutečně převzatá geometrie zubových cívek CC0. Turbogenerátor: oddělené evolventní statorové svazky, vnořené konce budicího vinutí a detail Roebelovy tyče. Zkratovací kruhy klece nejsou cívková čela.
- Ukázka pro výuku: u AM přepnout Stator → Od hřídele → Jedna cívka. Porovnat přeložené svazky v oddělených drážkách a krátké čelo jediné zubové cívky u SPMSM. Neodvozovat počet závitů z počtu viditelných drátů.

Čela jsou výukové rekonstrukce, nikoli kontrola výrobních tolerancí, nekřížení všech drátů ani fázového propojení. Kontrolní režimy: Edge 1366 × 620 a dotyková emulace 390 × 844; prostorový pohled, pohled od hřídele, jedna cívka a rozklad. Fyzický telefon a Safari zatím neověřeny.

## MY1016 a CIAG 125

Uživatel schválil přidání obou prohlídek. Nové stránky jsou v galerii pod filtrem „Stejnosměrné a BLDC“. Používají stávající Three.js prohlížeč pro rozklad, výběr dílů, řízení viditelnosti a otočení rotoru. Výklad k jednotlivým modelům je v dialogu „Ovládání a výklad“ a jeho otevření zachovává stav prohlídky.

- MY1016 vychází z demontáže od José Luize Mendonçy. Kotva, vinutí, hřídel a komutátor se pohybují společně. Čtyři kartáče, držáky a jejich nosič zůstávají pevné. Síť vinutí, ložisek a hřídele je pro web odlehčená. Statorové magnety nemají samostatně rozebíratelnou geometrii. U zdroje jsou uvedeny oznámení GPL v3 i MIT.
- eMotres CIAG 125 vychází z výrobního STEP `CIAG_2_28 125_25.step`. Stator má 24 zubů, vnitřní rotor 28 magnetů. Odlehčená síť zachovává polohu a členění sestavy. Podklady eMotres jsou pod CERN-OHL-W-2.0.
- Původní CAD a kontrolní podklady zůstávají v soukromé složce `TES_asynchro_nakratko/3D_podklady/Realnejsi`. Ve webu jsou sítě, náhledy, popis úprav, odkazy na autorské zdroje a licenční texty. Před případným veřejným vydáním ověřit, že budou dostupné také odpovídající editovatelné zdroje úprav.
- V pracovním výstupu otestovány obě nové prohlídky v Edge (Chromium) a WebKitu při 1366 × 760, 390 × 844 a 844 × 390. Ověřen filtr, otevření z karty, rozklad, stálá poloha kartáčů při otáčení, přepnutí jazyka a zachování rozkladu při otevření výkladu. Na PC v obou osách ověřen směr pohybu přivráceného bodu na vykresleném modelu. V Edge vyzkoušeno i tažení dotykem.
- Sestavení `node tools/build-release.cjs` prošlo včetně progresivních souborů. Telefonní kopie obnovená ze sestavení má ověřenou shodu 535 souborů. Místní výstup pro Pages otevřen přes HTTP v Edge a WebKitu při 390 × 844. Ve filtru jsou tři karty, obě nové prohlídky a výklad se načetly. Snímky sestavených prohlídek a galerie byly zkontrolovány. Souhrnný `tools/project/check.cjs` se zastavil u požadavku na délku výkladu souběžně upravovaného modulu `am06-mereni`. Audit souborů prošel.

CIAG 125 byl po připomínce uživatele převeden znovu přímo z triangulace STEP v OpenCascade. Původní celoplošné vyhlazení a silná decimace vytvářely zvlněné odlesky a deformovaly drobné tvary. Nová síť má 441 288 nenulových trojúhelníků, zachovává normály ploch i ostré hrany a je bez decimace. Ve složeném i rozloženém pohledu jsou ověřená zejména žebra, čela, límec a otvor předního ložiska. Převodní skripty jsou u soukromého původního STEP.


## Výkonový transformátor • 17. 12. 2026

Na pokyn uživatele zařazen do 3D prohlídek s filtrem #transformer. Aktivní zdroje nyní Web/machine-construction/transformator, sestavení v tools/build-physics-preview.cjs používá projektový Three.js, náhled je snímek modelu v obrazy/transformator.webp. Soukromé video Tracing Science a kontrolní GLB zůstávají mimo web. Rekonstrukce podle montáže ve videu, bez skutečných kót a zaručených skrytých tras. Příruby jsou vodorovné, krajní průchodky nakloněné. Schválené názvy poloh jsou „Vinutí strany vyššího napětí“ a „Vinutí strany nižšího napětí“. U tohoto stroje leží vinutí strany nižšího napětí blíž k jádru. Táhlo má sedm poloh s plynulými řezy. Čtyři ventilátory se otáčejí názorně zpomaleně, pevné mřížky, volitelné zastavení a respektování omezení pohybu. Povrchy rozlišují smalt, lak, ocel, měď a izolaci.

Ověřeno otevření z filtru, náhled, pohyb a zastavení lopatek, přechod na vinutí, zachování řezu po výkladu a návrat do galerie. Chrome na PC a telefonu, telefonní kopie a místní výstup prepare-web přes HTTP v Chromiu a WebKitu včetně šířky 844 px. Snímky prohlédnuty. Shoda 542 souborů telefonní kopie, navigace v šířkách 360 a 390 px i test postupného načítání prošly. Bez publikace.
Na přání uživatele jsou nosníky stahovací konstrukce transformátoru ocelově šedé, výztuhy světlejší. Vnější nátěr zůstal zachován. Ověřeno sestavení a 542 souborů telefonní kopie, materiály v Chromiu a WebKitu včetně mobilního rozložení.

## 3D prohlídky transformátoru a megawattového motoru • 17. 12. 2026

Transformátor v galerii používá společný viewer.css, panel součástí s výběrem a viditelností, české a anglické rozhraní a vlastní plynulé odkrývání. Původní samostatná pracovní ukázka ve složce transformer není zdroj galerie. V aktivní galerii je třeba upravovat Web/machine-construction/transformator.

Nový model v dc-megawatt/machine-data.js používá přímo společný prohlížeč. Předloha Tracing Science, Inside a Massive 1 Megawatt DC Motor, především 05:20–08:47, 09:22–14:32, 15:07–23:44 a 24:19–28:20. Počty ověřené v geometrii jsou 8 hlavních pólů, 120 drážek a 360 lamel. Vinutí je schematické, rozměry a počet kartáčů v držáku jsou odhady. Video a snímky z předlohy zůstávají soukromé. Studenti mohou v pohledu Bez kostry roztočit rotor a sledovat pevné kartáče nad rotujícími lamelami, pak v pohledu Stator odlišit hlavní a pomocné póly.

Při testu vykreslených modelů šel přivrácený bod s pohybem doprava a dolů. Shodné natočení hřídele, kotvy, vinutí a komutátoru, držáky kartáčů zůstaly pevné. Ověřen filtr se čtyřmi kartami DC a BLDC, obě nové karty, změna jazyka, ovládání součástí, výklad, rozebrání a návrat. Testy v Chromu na PC i telefonu, místní balíček pro Pages přes HTTP v Chromiu a WebKitu. Telefonní kopie 548 souborů. Snímky prohlédnuty. Audit výběru zdrojů prošel. Veřejná publikace neproběhla.
Na přání uživatele mezera 5 px mezi jezdcem a tlačítky u transformátoru. U dc-megawatt nahrazen volný rozpad postupným řezem v původních souřadnicích. Polohy Celek, Bez štítů, Bez kostry, Bez kartáčů, Kotva, Bez vinutí a Hřídel. Profil válců má zaoblené okraje, povrchy odlišný lesk. Ověřeno v samostatných HTML i sestavení, viditelnost 12/10/8/7/4/3/1 sestav, návrat na celek, plynulý řez v Chromiu a WebKitu, shoda telefonu 548 souborů. MY1016, asynchronní motor a turbogenerátor zachovaly procentní rozebrání.

17. 12. 2026 – V dc-megawatt upraveny všechny hlavní budicí cívky podle záběrů 11:00–11:05. Dvacet plochých vrstev mezi izolačními deskami je názorná volba, přesný počet závitů nelze z podkladu určit. Ověřen odstup od kostry a pomocných pólů. Pomocné póly mají samostatné menší cívky.
Na žádost uživatele pro dc-megawatt a transformator společný režim Součást a řez (part-section.js). Bez řezu, čelní, boční a vodorovný řez, průběžná poloha s přichycením k polovině, návrat do původního pohledu. Jde o ořez povrchů bez výplně řezných ploch. Při změnách geometrie zachovat souvislé pořadí instancí každé opakované cívky a pólu. Ve zdrojích ověřeno 15 a 16 voleb v Chromu, změna jazyka, ovládání v obou osách, obnova rozsahu všech pěti variant jedné součásti. Audit výběru zdrojů prošel.
Sestavení i samostatné HTML ověřeny, telefon 548 souborů ve shodě. Emulace Chromium 360/390/844 a WebKit 390 včetně vizuální kontroly. WebKit 844×390 má na snímcích prázdné plátno v obou modulech, přestože readPixels v řezu i celku prokázal barvy modelu. Zbývá ověřit zobrazení v Safari na skutečném telefonu na šířku.
