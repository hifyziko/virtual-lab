# Vlnový ohřev plazmatu

Nalaď mikrovlnný svazek na rezonanci a sleduj přenos energie do gyrace elektronu.

ID `fu13-ohrev` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Změň frekvenci vlny a sleduj polohu vrstvy vůči vyznačenému místu.
- Porovnej obě kruhové složky a krokuj po čtvrtinách periody gyrace.

## Princip a omezení podle výkladu

- Souhlasně rotující elektrická síla může urychlovat elektron po několik oběhů.
- Změnu kolmé energie jedné částice určuje práce elektrické síly.

## Vztah ve výkladu

P=q\mathbf E_\perp\cdot\mathbf v_\perp

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.3, s. 187–192, vztah (9.5), obr. 9.6–9.7 a kap. 9.3.2, s. 193.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/galerie.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/heating/index.html
- versions/vyvoj/m_files/fusion/navigation/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/heating/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/heating/app.js
- versions/vyvoj/m_files/fusion/heating/style.css
- versions/vyvoj/m_files/fusion/heating/wave-art.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu03-drift
- fu04-udrzeni

## Sazba ve zdrojové stránce

- $112\,\mathrm{GHz}$
- $v_{\mathrm f}=c$
- $\mathbf E_\perp$
- $q\mathbf E_\perp$
- $\mathbf v_\perp$
- $B=B_0 R_0/R$
- $R$
- $B_0$
- $R_0$
- $f=f_{\mathrm{ce}}=|q|B/(2\pi m_{\mathrm e})$
- $f_{\mathrm{ce}}=112\,\mathrm{GHz}$
- $q$
- $P=q\mathbf E_\perp\cdot\mathbf v_\perp$
- $W_\perp=m_{\mathrm e}v_\perp^2/2$
- $m_{\mathrm e}$
- $10^6\,\mathrm{m/s}$
- $\lambda=c/f$
- $c$
- $92\text{–}148\,\mathrm{GHz}$
- $170\,\mathrm{GHz}$

## Statická nastavení vstupů

- `id="freq" type="range" min="92" max="148" value="112"`

## Odkazy stránky

- https://www.iter.org/machine/supporting-systems/external-heating-systems

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Ohřev plazmatu https://www.youtube.com/watch?v=4YmiUwEbErg

## Podrobný výklad ze společného dialogu stránky

- Tlačítko Naladit rezonanci nastaví frekvenci zářiče přesně na frekvenci gyrace. Při puštění posuvníku těsně u značky se hodnota přichytí k rezonanci. Šipkami na klávesnici můžeš ladit po jednotlivých krocích. V hlavní scéně sleduj vlnu procházející středem gyrace jako na obr. 9.6. Šipky podél vlny ukazují svislou složku elektrického pole. V detailu polarizace sleduj hrot zlaté šipky. Při lineární polarizaci kmitá po přímce, při kruhové obíhá po kružnici. Vedle jsou fialová elektrická síla a zelená rychlost elektronu. Při rezonanci zkus postupně obě kruhové polarizace. Při otáčení po směru gyrace síla může zůstat ve směru rychlosti. Při otáčení proti směru gyrace se jejich vzájemný směr mění a urychlování se střídá s brzděním. U elektronu vidíš místní pole, elektrickou sílu a rychlost. Gyrační dráha je zvětšená. Pro výpočet síly používáme pole ve středu gyrace, které je na skutečném rozměru dráhy přibližně homogenní. Zvol velmi pomalý chod nebo postupuj po šestnáctinách periody gyrace. Na horní a dolní části oběhu sleduj zelenou rychlost a fialovou elektrickou sílu. Kdy míří elektrická síla ve směru rychlosti? Porovnej obě kruhové složky a opakuj pokus při rozladění. Změnou nastavení začíná nový záznam osmi period. Svislé osy se nastaví podle celého záznamu a při přehrávání zůstávají pevné. Při porovnávání různých nastavení odečítej hodnoty na osách.
- Vnější strana tokamaku je vpravo. Modré symboly v řezu ukazují směr toroidálního pole. Směrem ven pole slábne, proto klesá i místní cyklotronní frekvence. Obě veličiny mají po normalizaci stejný radiální profil. Fialová značka ukazuje, kde se frekvence gyrace shoduje s frekvencí zářiče. Toroidální magnetické pole směrem ven slábne podle  $B=B_0 R_0/R$ , kde  $R$  je vzdálenost od osy symetrie a  $B_0$  je pole ve sledovaném místě o poloměru  $R_0$ . Rezonance nastane při  $f=f_{\mathrm{ce}}=|q|B/(2\pi m_{\mathrm e})$ . Ve sledovaném místě je  $f_{\mathrm{ce}}=112\,\mathrm{GHz}$ .
- V detailu míří magnetické pole k pozorovateli. Záporný náboj elektronu  $q$  obrací směr elektrické síly vůči poli. Okamžitý výkon  $P=q\mathbf E_\perp\cdot\mathbf v_\perp$  určuje změnu kolmé energie  $W_\perp=m_{\mathrm e}v_\perp^2/2$ . Zde je  $m_{\mathrm e}$  hmotnost elektronu a  $\mathbf v_\perp$  jeho rychlost kolmá k poli. Kruhová · po směru gyrace může působit ve směru rychlosti po více oběhů.
- Vlastní model řeší nerelativistický pohyb jediného elektronu v místně homogenním poli. Grafy používají počáteční energii a její součin s cyklotronní úhlovou frekvencí jako vztažné jednotky. Pohyb elektronu počítáme bez tření a srážek. Když zelená křivka energie klesá, elektron v té části oběhu vrací energii vlně. V plazmatu srážky přerozdělují energii mezi částicemi. Svazek má v pokusu předepsanou amplitudu. K výpočtu jeho útlumu v plazmatu by byl potřeba model souboru částic. Počáteční rychlost elektronu je  $10^6\,\mathrm{m/s}$ . Fázová rychlost vlny je v tomto modelu rovna rychlosti světla. Pro rezonanci porovnej frekvenci kmitání elektrického pole s frekvencí gyrace. Vlna přichází zprava. Její příčná stopa ukazuje jednu složku elektrického pole. V názorném svazku platí vakuová délka vlny  $\lambda=c/f$ , kde  $c$  je rychlost světla ve vakuu. Vlnová délka je ve scéně zvětšená, čas je zpomalený. Šířka vrstvy a rozměry částice jsou názorné.
- Profily řezu podle modelu ITER Organization / Centre for Energy Research, 3D printable ITER v2.0. Ústí je schematicky zakreslené těsně uvnitř nádoby v rovině portu. Rezonanční vrstva je výukové znázornění. ITER má pro tento ohřev ekvatoriální i horní vstupní zařízení. Posuvník mění frekvenci v rozsahu  $92\text{–}148\,\mathrm{GHz}$  kolem modelové rezonance. Systém elektronového cyklotronního ohřevu ITER je navržen na  $170\,\mathrm{GHz}$ . ITER Organization, External heating systems.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.3, s. 187–192, vztah (9.5), obr. 9.6–9.7 a kap. 9.3.2, s. 193.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
