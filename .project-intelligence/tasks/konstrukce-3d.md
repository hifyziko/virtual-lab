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

