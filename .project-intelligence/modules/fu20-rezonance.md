# Bezpečnostní faktor a ohyb siločar

Vyber tvar deformace a změnou bezpečnostního faktoru najdi siločáru, podél které výchylka zůstává stejná.

ID `fu20-rezonance` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Vyber v hlavičce tvar a posuň bod P po fialové siločáře.
- V pohledu Porovnání měň pouze bezpečnostní faktor a sleduj výchylku podél siločáry.

## Princip a omezení podle výkladu

- Na rezonanční ploše je fáze poruchy podél vybrané siločáry konstantní.
- V lokálním modelu mizí příspěvek podélného ohybu k energii deformace.

## Vztah ve výkladu

q=m/\nu

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.17.3, s. 169. H. Zohm, MHD-Stabilität des Tokamak, kap. 1.2.3 a 4.1–4.2.1.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/resonance/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/resonance/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/plasma/layout.js
- versions/vyvoj/m_files/fusion/plasma/style.css
- versions/vyvoj/m_files/fusion/resonance/app.js
- versions/vyvoj/m_files/fusion/resonance/drawings.js
- versions/vyvoj/m_files/fusion/resonance/style.css
- versions/vyvoj/m_files/fusion/resonance/surface.js

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu19-tvar
- fu11-rekonexe

## Sazba ve zdrojové stránce

- $1/1$
- $2/1$
- $4/1$
- $q$
- $q=2$
- $\theta$
- $\varphi$
- $m/\nu$
- $n$
- $\xi_r=A_{\max}a\cos(m\theta-\nu\varphi)$
- $a$
- $A_{\max}$
- $\xi_r/A_{\max}$
- $\theta=\varphi/q$
- $q=m/\nu$
- $\widehat W=a^2(m/q-\nu)^2$
- $|m/q-\nu|=1$
- $\mathbf T_1$
- $\mathbf T_2$
- $T$
- $\mathbf F=\mathbf T_1+\mathbf T_2$
- $F$
- $F/T$
- $|\hat f_{\mathrm v}|=a(m/q-\nu)^2$

## Statická nastavení vstupů

- `id="transparency" type="range" min="0" max="100" value="30"`
- `id="amp" type="range" min="0" max="100" step="1" value="65"`
- `id="q" type="range" min=".8" max="4.8" step=".01" value="1.44"`
- `id="probe" type="range" min="0" max="100" value="0"`

## Odkazy stránky

- https://www.ipp.mpg.de/2155275/mhd.pdf
- https://scientific-publications.ukaea.uk/wp-content/uploads/Brunetti_MHD_report_Distributed.pdf
- https://www.epfl.ch/research/domains/swiss-plasma-center/wp-content/uploads/2018/10/mhdcourse_JG_2012.pdf
- https://magnetohydrodynamics.physics.wisc.edu/lecture23.html

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Na rozvinuté ploše sleduj fialovou siločáru. Oranžová označuje výchylku ven a modrá dovnitř. Posuň bod P nebo spusť jeho sledování. V grafu odečti výchylku stejného bodu.
- Ponech výchylku i tvar a měň pouze bezpečnostní faktor. Při tažení se posuvník v blízkosti rezonance přichytí k její přesné hodnotě. Klávesovými šipkami můžeš prozkoumat i těsné okolí. V pohledu „Porovnání“ má pravá strana stále rezonanční sklon. Sleduj, kdy vlevo přestane fialová čára křížit hřebeny, graf se narovná a červená výslednice tahu zmizí.
- Toroidální oběh vede kolem hlavní osy toru a poloidální oběh kolem jeho příčného řezu. Když je bezpečnostní faktor poměrem dvou celých čísel, siločára se po odpovídajícím počtu oběhů vrátí do výchozího bodu. Pokus porovnává začátek s koncem zobrazeného úseku. Siločára se může uzavřít i mimo tento úsek.
- Vyber mód  $2/1$  a posuň bezpečnostní faktor k rysce  $q=2$ . Siločára pak vykoná dva toroidální oběhy a jeden poloidální oběh. Sleduj na toru návrat bodu P a na rozvinuté mapě stálou polohu čáry vůči hřebeni deformace.
- V ideální magnetohydrodynamice se magnetické pole pohybuje s plazmatem. Když se výchylka podél siločáry mění, siločára se dodatečně ohne a magnetický tah působí proti deformaci. V rezonanci se všechny body téže siločáry posunou stejně a tento ohyb zmizí. O stabilitě dál rozhoduje například tlakový a proudový profil, magnetický střih a geometrie plazmatu.
- Bezpečnostní faktor  $q$  udává počet toroidálních oběhů siločáry na jeden poloidální oběh. Poloidální úhel označujeme  $\theta$ , toroidální  $\varphi$ . Dvojice  $m/\nu$  udává počty prostorových period v poloidálním a toroidálním směru. IPP označuje toroidální číslo písmenem  $n$ .
- Model předepisuje radiální výchylku  $\xi_r=A_{\max}a\cos(m\theta-\nu\varphi)$ . Relativní amplitudu  $a$  nastavuje posuvník výchylky,  $A_{\max}$  je zvolená maximální amplituda. Poměr  $\xi_r/A_{\max}$  ukazuje, jakou část maximální amplitudy tvoří místní výchylka. Kladná hodnota znamená posun ven z původní magnetické plochy, záporná dovnitř. Na sledované siločáře platí  $\theta=\varphi/q$ . Při  $q=m/\nu$  je fáze podél siločáry konstantní. Bod P je místo odečtu.
- Ukazatel  $\widehat W=a^2(m/q-\nu)^2$  je bezrozměrná míra energie podélného ohybu. Hodnota jedna odpovídá plné amplitudě při  $|m/q-\nu|=1$ . V detailu u hřebene působí na levý konec úseku tah  $\mathbf T_1$  a na pravý tah  $\mathbf T_2$ . Oba mají velikost  $T$  a míří po místní tečně ven z vybraného úseku. Jejich součet  $\mathbf F=\mathbf T_1+\mathbf T_2$  vrací ohnutý úsek k rovnováze. Červená výslednice má velikost  $F$ . Poměr  $F/T$  patří celému vybranému úseku. Normalizovaná místní vratná síla na jednotku objemu má u hřebene velikost  $|\hat f_{\mathrm v}|=a(m/q-\nu)^2$ . Červené šipky ukazují směr vratné síly. V poloidálním řezu sleduj šipku u bodu P. Číselný údaj u řezu udává velikost vratné síly v bodě P. Příčné zvětšení v obou silových diagramech je stejné.
- V pohledu „Ohyb pole“ zmenši výchylku na nulu a opět ji přidávej. Vlevo se sousední body téže siločáry posunou různě a siločára se ohne. Vpravo se posunou společně. Zde normalizujeme energii i velikost vratné síly v hřebeni k jejich hodnotám při maximální amplitudě levého výřezu. Model používá kruhový průřez a lokální přiblížení ideální MHD. Nulový příspěvek podélného ohybu sám o sobě neurčuje stabilitu plazmatu.
- Na rezonanční ploše sledujeme siločáru, podél níž se fáze poruchy nemění. V navazujícím pokusu uvidíš, jak v okolí takové plochy umožní konečný elektrický odpor přepojení siločar a vznik magnetického ostrova. Magnetické přepojení a vznik ostrova
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.17.3, s. 169, vztah (7.62) pro bezpečnostní faktor.
- Model předepsané výchylky a srovnání tahů rozšiřují tento výklad podle H. Zohma, MHD-Stabilität des Tokamak, kap. 1.2.3, rov. (1.45), kap. 4.1–4.2.1, s. 51–54. Tvar  $1/1$  ilustruje teoretický příklad, tvary  $2/1$  a  $4/1$  odpovídají módovým číslům z pozorování na ASDEX (obr. 4.1). Animace předepisuje pouze harmonickou výchylku okraje.
- Další literatura k ohybu pole a stabilitě plazmatu.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
