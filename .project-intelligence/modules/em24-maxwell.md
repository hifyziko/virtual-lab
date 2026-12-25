# Maxwellovy rovnice

Čtyři zákony elektromagnetického pole: náboj, magnet, závit a kondenzátor. Pak si vyzkoušej princip bezdrátového nabíjení.

ID `em24-maxwell` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Porovnej prázdnou kouli s dvojicí opačných nábojů. Potom obklop jen severní pól magnetu.
- Zastav magnet u závitu. U kondenzátoru změň plochu a ponech stejnou hraniční křivku. Na kartě nabíjení změň frekvenci a porovnej fáze obou proudů. Pak přepni na stejnosměrné buzení.

## Princip a omezení podle výkladu

- Elektrický indukční tok uzavřenou plochou je roven algebraickému součtu nábojů uvnitř. Magnetický indukční tok celou uzavřenou plochou je nulový.
- Pro pevnou křivku určuje změna magnetického toku cirkulaci intenzity elektrického pole. Cirkulaci intenzity magnetického pole určuje součet vodivého a posuvného proudu.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 5, 14, 17 a 18.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/maxwell/index.html
- versions/vyvoj/m_files/maxwell/style.css
- versions/vyvoj/m_files/relativity/index.html

## Stránka aparatury

- versions/vyvoj/m_files/maxwell/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/chart-underlight.js
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/charge-forces/palette.js
- versions/vyvoj/m_files/em-core/biot-savart.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/maxwell/bench.js
- versions/vyvoj/m_files/maxwell/dd-viewer.js
- versions/vyvoj/m_files/maxwell/dd-wpt.js
- versions/vyvoj/m_files/maxwell/electric.js
- versions/vyvoj/m_files/maxwell/field.js
- versions/vyvoj/m_files/maxwell/lesson.js
- versions/vyvoj/m_files/maxwell/style.css

## Testy odkazující na ID

- tools/test-maxwell.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em17-naboje
- em22-tok
- em01-indukovane-napeti

## Sazba ve zdrojové stránce

- $i_2$
- $i_1$
- $S$
- $\Psi_{21}$
- $C$
- $\mathbf D$
- $\mathbf{D}$
- $\psi$
- $Q$
- $\rho$
- $\mathbf{D}=\varepsilon_0\mathbf{E}$
- $\mathbf{E}$

## Statická nastavení vstupů

- `id="radius" type="range" min=".15" max="2" step=".01" value="1"`
- `id="sphere" type="checkbox"`
- `id="linesE" type="checkbox"`
- `id="animateE" type="checkbox"`
- `type="range" id="density" min="6" max="30" step="2" value="14"`
- `type="range" id="speedE" min=".25" max="2" step=".25" value="1"`
- `id="crossE" type="checkbox"`
- `id="normals" type="checkbox"`
- `id="fieldE" type="checkbox"`
- `id="mxFreq" type="range" min="76" max="94" step="1" value="85"`
- `id="mxPhase" type="range" min="0" max="360" step="1" value="0"`
- `type="range" id="mxTurnVoltage" min="-20" max="20" step="1" value="10"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Přesuň náboj přes povrch koule. Sleduj součet nábojů uvnitř a elektrický indukční tok. Přibliž náboj zvenku: pole u povrchu se změní, ale příspěvek tohoto náboje k celkovému elektrickému indukčnímu toku zůstane nulový. Prázdná koule i koule s dvojicí opačných stejně velkých nábojů mohou mít stejný nulový elektrický indukční tok, přestože pole na jejich povrchu může být různé.
- Co se sčítá. Gaussova věta sčítá složku elektrické indukce  $\mathbf{D}$  ve směru vnější normály přes celou uzavřenou plochu. Směr ven dává kladný příspěvek, dovnitř záporný. Výsledný elektrický indukční tok  $\psi$  v coulombech se rovná algebraickému součtu volných nábojů  $Q$  uvnitř.  $\rho$  je objemová hustota náboje.
- Co ukazuje model. Ve vakuu platí  $\mathbf{D}=\varepsilon_0\mathbf{E}$ . Odečet v coulombech patří elektrickému indukčnímu toku  $\psi$ . Šipky ukazují intenzitu elektrického pole  $\mathbf{E}$ . Barevná mapa ukazuje elektrický potenciál nebo velikost intenzity elektrického pole podle zvolené stupnice. Značky průchodů patří jen do roviny řezu a jejich počet elektrický indukční tok neurčuje. Je-li bodový náboj přímo na povrchu, odečet se nezobrazuje.
- Ovládání. Přetahuj náboje nebo střed koule a měň její poloměr. Základní mapa zobrazuje elektrický potenciál vzhledem k nekonečnu; přepnout lze na velikost intenzity. Siločáry ukazují směr intenzity, nikoli pohyb nábojů. V čelním pohledu vidíš řez koulí.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
