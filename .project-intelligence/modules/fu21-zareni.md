# Brzdné záření elektronu u deuteronu

Porovnej dráhu elektronu u deuteronu s volnou gyrací a sleduj brzdné záření.

ID `fu21-zareni` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Přibliž si deuteron a časovým posuvníkem projdi první průlet elektronu.
- Oddal oba pohledy na milimetrové měřítko a sleduj šíření pulzu směrem k detektoru.

## Princip a omezení podle výkladu

- Plná a přerušovaná dráha začínají se stejnou polohou a rychlostí. Porovnej průlet u deuteronu s volnou gyrací.
- Barevná mapa ukazuje svislou složku elektrického pole záření a šipky směr toku jeho energie.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 8.2, s. 175–176. Prostorový průlet jednotlivého elektronu je vlastní didaktický model.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/bremsstrahlung/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/bremsstrahlung/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/bremsstrahlung/app.js
- versions/vyvoj/m_files/fusion/bremsstrahlung/model.js
- versions/vyvoj/m_files/fusion/bremsstrahlung/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/nuclear-shader.js
- versions/vyvoj/m_files/fusion/particles/nucleus-view.js
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu17-rozptyl
- fu03-drift

## Sazba ve zdrojové stránce

- $|\mathbf S_{\mathrm{rad}}|$
- $5\,\mathrm{T}$
- $180\,\mathrm{km/s}$
- $13{,}75\,\mathrm{km/s}$
- $7{,}14\,\mathrm{ps}$
- $0{,}098\,\mathrm{\mu m}$
- $\mathbf{S}$

## Statická nastavení vstupů

- `id="zoom" type="range" min="-1" max="4.1" step=".01" value="3.05"`
- `id="opacity" type="range" min="0" max="100" step="1" value="15"`
- `id="time" type="range" min="-4" max="4" step=".001" value="-4"`

## Odkazy stránky

- https://arxiv.org/abs/0812.4192

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/bremsstrahlung/model.js — derivative, advance, orbit, reference

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Sleduj modrou dráhu elektronu při průletu kolem deuteronu. Z boku vidíš také posun elektronu podél magnetického pole. Po první otáčce se pohyb zastaví a pohled se plynule natočí do poloidálního řezu. Při pohledu zepředu roste hlavní poloměr R doprava a výška Z vzhůru. V modelu uvažujeme pouze toroidální magnetické pole. Nyní míří k pozorovateli a vidíš obě složky gyrace. Teprve potom se pohled oddálí. Modrý kroužek v poloidálním řezu označuje místo, které jsi před chvílí pozoroval zblízka. Také jinde v plazmatu prolétají elektrony kolem iontů a přitom vyzařují. Záření, které unikne z plazmatu, odnáší část jeho energie.
- Oblouky schematicky ukazují, odkud se záření šíří. Počet událostí, jejich rozložení a rychlost šíření jsou v přehledu zvoleny pro názornost. Čas průletu je uveden v pikosekundách, posuvník udává sekundy přehrávání. Ukázku můžeš pozastavit nebo se posuvníkem vrátit. Výpočet pole jednotlivého elektronu otevřeš tlačítkem „Zobrazit pole“.
- V homogenním magnetickém poli se elektron pohybuje po šroubovici. Otáčí se kolem magnetické siločáry a současně postupuje v jejím směru. Když prolétá kolem deuteronu, kladně nabitý deuteron jej přitahuje. Elektrická síla mění rychlost elektronu. Při tomto vychýlení elektron vyzařuje brzdné záření.
- Přerušovaná čára ukazuje, kudy by elektron letěl pouze v magnetickém poli. Plná čára ukazuje jeho dráhu v přítomnosti deuteronu. V obou případech elektron vychází ze stejného místa se stejnou rychlostí.
- V pravém pohledu sleduj první otáčku elektronu podél směru magnetického pole. Kolečkem myši nebo posuvníkem přibliž scénu u deuteronu a porovnej obě dráhy. Porovnej ji s levým pohledem kolmo k poli. Uvidíš také posun elektronu podél siločáry. Číselný údaj udává vzdálenost mezi polohami na obou drahách v témže okamžiku. Proto se při změně pohledu nemění.
- V tomto příkladu má magnetická indukce velikost  $5\,\mathrm{T}$ . Počáteční rychlost elektronu kolmo k poli je  $180\,\mathrm{km/s}$ , ve směru pole  $13{,}75\,\mathrm{km/s}$ . V samotném magnetickém poli trvá jedna otáčka  $7{,}14\,\mathrm{ps}$ . Za tuto dobu elektron podél siločáry urazí přibližně  $0{,}098\,\mathrm{\mu m}$ . Díky tak malému posunu může kolem deuteronu proletět několikrát.
- Šipky v barevné mapě ukazují směr šíření energie. Určuje jej Poyntingův vektor  $\mathbf{S}$ . Jeho velikost udává, jaký výkon záření prochází jednotkovou plochou kolmou ke směru šíření. Barva v obou řezech vyjadřuje svislou složku elektrického pole záření. Červená označuje směr vzhůru, modrá dolů a téměř bílá hodnoty blízké nule. Pulz se po vychýlení elektronu šíří od místa průletu rychlostí světla. Oba řezy jsou pevně spojené s laboratorní soustavou. Změna pohybu elektronu se ve vzdáleném místě projeví až po době, kterou světlo potřebuje k překonání této vzdálenosti. Mapa pokrývá celé zorné pole. Ke vzdálenějším místům už na začátku ukázky dorazilo záření z dřívější části dráhy. Barevná stupnice zvýrazňuje i slabé pole a je v obou pohledech po celou dobu stejná. S rostoucí vzdáleností od elektronu amplituda vyzařovaného pole klesá a barva přechází do bílé. V každém bodě se vyzařované pole počítá z polohy a zrychlení elektronu v okamžiku vyzáření. V detailu u částice zobrazujeme jen složku pole související se zrychlením; celkové elektrické pole zde zahrnuje také silné pole samotného náboje. Částice, jejich dráhy i pole mají stejné délkové měřítko. Při oddálení obě částice splynou do společné značky. Velikost značek je zvětšená. Při přiblížení se citlivost barevné stupnice snižuje. Červená a modrá rozlišují znaménko svislé složky vyzařovaného pole. V blízkosti elektronu převládá pole jeho náboje; to v této mapě nekreslíme. Dobu průchodu světla přes jeden mikrometr (přibližně 0,0033 ps) porovnej s dobou jedné otáčky (7,14 ps). Postup pulzu sleduj po oddálení na milimetrové měřítko.
- Graf ukazuje záření dopadající na vzdálený detektor ve směru kolmém k magnetickému poli. Hodnota 1 na svislé ose odpovídá největší intenzitě, kterou bychom při tomto průletu zaznamenali ve stejné vzdálenosti při pozorování kolmo ke zrychlení elektronu. Výpočet zahrnuje dobu šíření světla. V grafu je čas posunut o dobu, za kterou světlo doletí od deuteronu k detektoru.
- Deuteron během krátkého průletu považujeme za nehybný. Dráhu elektronu počítáme z působení magnetického pole a elektrického pole deuteronu. Při výpočtu brzdného záření bereme v úvahu zrychlení způsobené elektrickou silou. Stínění ostatními částicemi plazmatu zanedbáváme.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 8.2, s. 175–176. Kniha zde uvádí výkon brzdného záření celého objemu plazmatu. Animace sleduje jednotlivý průlet s vlastními počátečními podmínkami. Rozptyl dvojice nabitých částic v magnetickém poli podrobně rozebírají H. B. Nersisyan a G. Zwicknagel (2009).

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
