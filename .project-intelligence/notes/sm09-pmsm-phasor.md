# PMSM – MTPA

## Úhel proudu a znaménka

- Vodorovná osa je úhel proudu $\varepsilon$ od kladné příčné osy $q$ k záporné podélné ose $d$. Pro proud velikosti $I$ platí $i_d=-I\sin\varepsilon$ a $i_q=I\cos\varepsilon$. V diagramu vpravo směřuje $+q$ nahoru a $+d$ doprava. Průsečík čárkovaného odečítacího kříže leží na celkovém momentu. Svislice udává úhel, který současně vyznačuje oblouk od $+q$ k proudové šipce. Vodorovná přímka udává moment na svislé stupnici.
- Zátěžný úhel $\beta$ od svorkového napětí k budicímu je jiná veličina. V idealizované momentové charakteristice synchronního stroje platí záporný úhel pro motor a kladný pro generátor. Dělení v nule nelze přenášet na graf MTPA.
- Lineární model má $p=2$, $\Psi_\mathrm{PM}=0{,}18\,\mathrm{Wb}$, $L_d=3\,\mathrm{mH}$ a $L_q=6\,\mathrm{mH}$ pro IPMSM, u SPMSM obě indukčnosti $3\,\mathrm{mH}$. Reluktanční člen $\tfrac32 p (L_d-L_q)i_di_q$ je pro IPMSM při záporném podélném a kladném příčném proudu kladný. Parametry a výpočet v souboru pmsm-model.js zůstávají beze změny.

## Ukázka pro výuku

Při 80 A začněte v ose q. Pro oba rotory je moment 43,2 N·m. U vnořených magnetů zvětšujte úhel a sledujte, jak příspěvek magnetů klesá a reluktanční moment roste. Při 32,959° vychází nejvyšší součet 62,54 N·m, složky proudu jsou −43,52 a 67,12 A. Uložte bod, postupně snižujte proud a stopu porovnejte s optimem. U povrchových magnetů vychází pro všechny proudy úhel 0°.

## Ovládání 12. 12. 2026

Při 900 × 500 původní jezdec u 80 A přeskočil z 30,8° na 34,1°. Citlivost přichycení nyní vychází z dráhy jezdce ve viditelných pixelech včetně zmenšení rámu, s hranicemi 1° a 5°. Klávesnice dovoluje opustit optimum krokem 0,1°. Opětovné uložení pro stejný rotor a proud aktualizuje jeden bod. Poloha je vyznačená kroužkem nad šipkou, potvrzení obsahuje proud, úhel i počet bodů. Výpadek kliknutí po načtení se při testování nepodařilo reprodukovat.

Přímé tažení od 12. prosince funguje i v grafu momentu a v diagramu proudu. V grafu se úhel odečítá z vodorovné polohy, v diagramu ze směru vůči ose +q. V obou případech zůstává velikost proudu daná táhlem a dříve uložené body se změní až dalším uložením. Převod souřadnic využívá inverzní matici zobrazení SVG a přichycení bere v úvahu zmenšení celého rámu. V Edge prošlo 37 kontrol včetně obou ploch pro tažení a klávesnice.

Kontrola v bezokenním Edge na 900 × 500 ověřuje pro oba typy rotoru a všech osm proudů skutečné tažení, uložení, opravu a smazání. Porovnává vodorovnou souřadnici bodu v grafu s koncem oblouku a transformovaným hrotem šipky, včetně záporného úhlu a nuly. Test je v souboru test-pmsm-browser.cjs vedle zdroje pokusu. V Chromu prošlo všech 56 tažení pro osm proudů v sedmi rozměrech okna a 90 kliknutí na různé části tlačítka v deseti rozměrech. Model prošel 7 469 kontrolami.
