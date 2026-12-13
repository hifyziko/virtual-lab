# Nativní pokusy a pět cvičení na telefonu

Stav kontroly 12. 12. 2026. Podkladem je místní kopie uložená v `versions/telefon`. Vývojový strom ani výchozí dodávka PC se kvůli těmto změnám nepřepisují.

## Společná pravidla

- Mobilní úpravy spouští třída `telefon` na kořeni dokumentu. Při otočení je kromě šířky a výšky důležitá přítomnost dotykové obrazovky. V Chrome po opakovaném otočení přestal odpovídat dotaz `pointer: coarse`, zatímco `navigator.maxTouchPoints` zůstalo kladné.
- `telefon-native.js` pracuje jen s přímým potomkem `#app > .workspace` bez třídy `imported-workspace`. Na mobilu se vynechá desktopové přizpůsobení měřítka. Panely mají šířku sloupce a samostatnou kreslicí plochu. V hlavičce zůstává původní navigace. Rozbalená nastavení zabírají vlastní místo v pořadí stránky.
- Vedlejší volby se skrývají jen tam, kde je známa skupina ovládacích prvků a její funkce. Tlačítko Další nastavení obnoví stejné uzly a stav. U sklonu vozovky a plynulého přechodu v zešikmení se k posuvníku doplňuje číselná hodnota. V hustém rastru drážek se vynechávají pouze sousední čísla, kresba a výpočet používají všechny drážky.
- Řezy strojů v DC01, DC02, DC17, DC18 a DC19 mají oddělené pohledy na původní SVG. Dotyková část zůstává v původním výkresu, další pohled používá `use`. Chrome z něj vynechával značky `foreignObject`, proto se zvlášť přenášejí i již vysázené popisky a jejich transformace. Změnu rozměru původního výkresu je třeba zkontrolovat proti tabulce `views`.
- `cviceni-platno.cjs` upravuje části vykreslování v jednotlivých cvičeních při sestavení kopie. Každý hledaný úsek musí být v dané lekci jedinečný. Při změně podkladu nástroj ohlásí chybějící či nejednoznačnou shodu. Hodnoty, rovnice, řízení simulace a vyhodnocení úlohy používají původní model. Změněné rozměry grafů a převod dotykových souřadnic sdílejí stejnou geometrii.

## Skutečné pokrytí

Bezokenní Chrome přes Playwright, emulovaný dotyk, měřítko snímků 1. Nativní pokusy běžely přes místní `web/index.html`. První kontrola zahrnovala prohlédnutí snímků všech 24 pokusů při šířce 390 px. Po úpravách následovaly opakované snímky a kontrola problémových pohledů. Automatické závěrečné měření zahrnovalo všech 24 ID ve všech třech průchodech.

| Rozměr | Průchod | Výsledek |
|---|---|---|
| 390 × 844 | Výchozí zobrazení | 24/24 bez vodorovného přesahu stránky nebo kontrolovaných prvků |
| 360 × 800 | Rozbalení dostupných doplňkových nastavení a dotyk posuvníku | 24/24 se změněnou hodnotou, bez zjištěného přesahu |
| 390 × 844 → 844 × 390 | Dotyk posuvníku a následné otočení | 24/24 se změněnou hodnotou, zachovaným mobilním režimem a bez zjištěného přesahu |

Test prošel `01-drazky`, `02-rozloha`, `03-pohyb`, `04-cinitel`, `05-drazkove`, `06-casoprostor`, `07-vinuti`, `08-vozidla`, `08-zesikmeni`, `10-asynchronni`, `11-transformator`, `12-krok`, `tocive-pole`, `dc01-princip`, `dc02-kotva`, `dc03-schema`, `dc06-komutace`, `dc15-bldc`, `dc16-bldc-poloha`, `dc17-rozvinuti`, `dc18-dve-pole`, `dc19-vinuti-komutace`, `em04-premena` a `em05-reluktance`. Navíc se zkoušelo zvětšení grafu, sestavování vinutí v DC19 a Detail komutace v DC17. U detailu zmizel původní přesah panelu o šířce 660 px.

Pět cvičení se zkoušelo samostatně přes zachycení požadavku v Playwrightu s lokálními daty z `zaklad/cviceni.html`, mobilní transformací a styly. Ve všech pěti při 360 × 800, 390 × 844 a 844 × 390 odpovídala šířka dokumentu viewportu.

- `sit` – zadání 400 V, přechod k doladění, sepnutí a zobrazení proudové špičky. Automatizace zde nastavila rozsah přes vstup a použila kliknutí.
- `krok` – dotyk drážky a přepnutí až na harmonickou řádu 13. Při kroku 4/10 a řádu 5 se výsledné napětí zrušilo.
- `vodice` – dotykem se změnila poloha sondy. Obě hodnoty indukce se čtou v legendě nad grafem, takže nezakrývají stupnici ani průsečík.
- `motory` a `motory-sm` – dotykem se umístila první značka, zobrazený odečet má samostatný řádek.

Pro srovnání pěti cvičení na PC byl v obou případech použit stejný vstup `file://…/web/cviceni.html`, stejný Chrome, omezení animace a po načtení fontů stejná změna šířky o 2 px a zpět. Bez přepočtu kresby se lišily některé snímky i při porovnání původní verze se sebou. Při 1536 × 864 i 2560 × 1440 se po přepočtu shodla geometrie všech pěti a celé PNG u čtyř. U vodičů se v barevné mapě při běžné akceleraci lišilo 129 a 325 pixelů. S vypnutou GPU akcelerací se shodla PNG také u vodičů na obou rozlišeních.

## Co zbývá

Měření obalů nezachytí jednotlivé znaky uvnitř canvasu nebo SVG. U složitých schémat jsou některé sekundární značky stále drobné. Ve druhém průchodu ověřit jemné popisky u hustého vinutí, delší přehrávání, všechny alternativní stavy cvičení a ovládání gesty na skutečném telefonu včetně Safari. Zkoušky výše nezahrnovaly fyzický telefon ani všechny kombinace voleb. Sdílené kontrolní snímky obnovuje `overit.cjs` pod stávajícími názvy.
