# Vložené pokusy na telefonu

Mobilní vrstvu pro `iframe.transformer-frame` připojuje `telefon.js` po načtení vnitřního dokumentu. Funkce `window.phoneImported(doc, id, frame)` v `telefon-import.js` upravuje pouze daný dokument. Do zdrojů jednotlivých lekcí v `web/lazy` nezasahuje. Na velkém monitoru zůstává původní přepočet měřítka. Telefon používá dostupnou šířku rámce v CSS pixelech. Při změně rozměrů musí dostat původní vykreslovací funkce událost `resize`.

## Co kontrolovat při změně

- Hlavní scéna nebo schéma patří před grafy. Na telefonu se celý pokus posouvá svisle uvnitř rámce. Nechat běžné ovládání, volbu režimu, legendy a odečty. Výklad otevírá student z hlavičky.
- Ovladače mají stávající posluchače i nastavení modelu. Pro vedlejší parametry používat funkci `secondary` a atribut `data-phone-folded`. Při rozbalení je třeba respektovat i původní `hidden` a stavy povolené modelem.
- Zkontrolovat skutečnou výšku SVG a pláten. Část grafů přepočítává `viewBox` podle výšky rodiče a při automatické výšce se zhroutí. Technické řezy si ponechávají poměr stran. Vliv změn velikosti písma ověřit i u popisků vykreslených přes `foreignObject` a KaTeX.
- Kontrolovat jednotlivé prvky, karty a interní posuvníky vedle šířky celého dokumentu. Například Matice vodičů měla správnou šířku dokumentu, ale překryté vstupy. Záhlaví tabulky matice zůstává skryté pro vidící uživatele, protože jednotlivé buňky zobrazují vlastní popisky.
- Prohlížet viewport po načtení i po skutečné změně hodnoty, rozbalení a otočení na šířku. Během výpočtu vyčkat na dokončení. Kontrola pouze podle CSS nebo rozměrů nerozpozná chybné pořadí ani kolize uvnitř grafu.

## Doporučené příklady

| Pokus | Co vyzkoušet | Co sledovat |
|---|---|---|
| `em03-silove-ucinky` | Zvolit druhý a třetí vodič a pohnout souřadnicemi. | Odečet v mm patří k vybranému vodiči. Mění se jeho poloha a pole v řezu. |
| `hf-skin-proximity` | Přepnout Skin efekt, Proximity efekt a Matici vodičů. Vybrat kruh a obdélník. | Parametry se nesmí překrýt. Pod mapou musí být profil i tabulka proudů a ztrát s dostupným stránkováním. |
| `sm02-schema` a `sm03-torque` | Rozbalit parametry a změnit buzení. | Vedle veličiny je aktuální hodnota, schéma je nad grafem a znaménka na osách zůstávají čitelná. |
| `sm07-dq` a `sm10-pmsm-drive` | Přepnout všechny tři režimy, v rozkladu d–q změnit úhel. | Při změně režimu se neukážou ovladače vypnuté modelem. Zkontrolovat i výběr typu rotoru a úlohy. |
| `tr01-matematicky`, `tr03-schema` a `tr06-hodinove-cislo` | Připojit zátěž, projít čtyři kroky přepočtu a sestavit skupinu Dy11. | Kontrolovat popisky vinutí, polohu ideálního transformátoru a volbu zapojení i po rozbalení parametrů. |

## Zkouška z 12. 12. 2026

Přes místní `versions/telefon/web/index.html` se otevřelo všech 33 modulů s tímto typem rámce. V bezokenním Edge s dotykovou emulací 390 × 844 se v základním stavu žádný z těchto dokumentů nerozšířil mimo dostupný prostor. U 31 pokusů se po dotyku změnila hodnota posuvníku. U `09-synchronni` se odlišná hodnota potvrdila při 360 × 800. U `tr06-hodinove-cislo` se bez posuvníku ověřila volba Dy11 a přechod k dalšímu kroku. Na 360 × 800 se dále otevřelo 15 skupin vedlejšího nastavení ve 14 modulech. Rozšířené režimy se zkoušely výběrově. Jde o emulaci, fyzický telefon se netestoval.

Všech 33 pokusů prošlo také samostatnou kontrolou po otočení z 390 × 844 na 844 × 390. Žádný vnitřní dokument se nerozšířil nad 844 CSS pixelů. Snímky vybraných scén odhalily zbytečně vysoké obrázky. Po úpravě výšky SVG proběhla kontrola znovu. U pomalejšího načítání se osvědčilo počkat na `html[data-telefon]` s odpovídajícím ID pokusu. První kontrolu `tr01-matematicky` přerušil příliš krátký limit 4,5 s.

