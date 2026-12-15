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

