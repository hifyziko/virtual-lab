# Plyn, ionizovaný plyn a plazma

Od jediného atomu k souboru částic: teplota, ionizace, vlastní elektrické pole a odezva na magnetické pole.

ID `fu07-plazma` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Přidávej atomy a posuvníkem teploty dodávej teplo. Sleduj uvolňování elektronů a pole vzniklých nábojů.
- Zapni magnetické pole a porovnej dráhy neutrálních atomů, iontů a elektronů.

## Princip a omezení podle výkladu

- Plazma může být částečně ionizované. Od samotné ionizace je odlišuje kolektivní chování a kvazineutralita v dostatečně velkém objemu.
- Jde o názorný model se zmenšeným poměrem hmotností. Počet zobrazených atomů není hustota skutečného plynu; magnetické pole stáčí i jednotlivý volný náboj.

## Vztah ve výkladu

m\frac{\mathrm d\mathbf v}{\mathrm dt}=q(\mathbf E+\mathbf v\times\mathbf B)

## Odborný podklad

S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.1–2.2, str. 30–32; rámečky 2.1 a 2.3.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/plasma/index.html
- versions/vyvoj/m_files/fusion/plasma/layout.js
- versions/vyvoj/m_files/fusion/plasma/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/plasma/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js
- versions/vyvoj/m_files/fusion/plasma/app.js
- versions/vyvoj/m_files/fusion/plasma/field-view.js
- versions/vyvoj/m_files/fusion/plasma/layout.js
- versions/vyvoj/m_files/fusion/plasma/model.js
- versions/vyvoj/m_files/fusion/plasma/style.css

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu03-drift
- fu02-galerie

## Sazba ve zdrojové stránce

- $\mathbf{E}$
- $\mathbf{B}$
- $\frac{n_i^2}{n-n_i}=3{,}02\cdot10^{27}T^{3/2}\exp(-13{,}6/T),\qquad \alpha=\frac{n_i}{n}$
- $\alpha$
- $n_i$
- $n$
- $T$
- $\mathrm{m^{-3}}$
- $n=10^{20}\,\mathrm{m^{-3}}$
- $T_{\mathrm K}\approx11605\,T$
- $\mathrm{eV}$
- $m\frac{\mathrm d\mathbf{v}}{\mathrm dt}=q(\mathbf{E}+\mathbf{v}\times\mathbf{B})$
- $m$
- $q$
- $\mathbf{v}$
- $t$
- $25:1$

## Statická nastavení vstupů

- `id="playback" type="range" min="0.25" max="4" value="1" step="0.25"`
- `id="count" type="range" min="1" max="100" value="1" step="1"`
- `id="temperature" type="range" min="0.15" max="1.2" value="0.2" step="0.001"`
- `id="magnet" type="checkbox"`
- `id="b" type="range" min="1" max="12" value="6" step="0.1"`
- `id="fields" type="checkbox"`
- `id="lines" type="checkbox"`
- `id="lineDensity" type="range" min="0.5" max="4" step="0.5" value="1"`
- `id="mutual" type="checkbox"`
- `id="collisions" type="checkbox"`
- `id="centers" type="checkbox"`
- `id="trails" type="checkbox"`

## Odkazy stránky

- https://farside.ph.utexas.edu/teaching/plasma/lectures/node6.html
- https://farside.ph.utexas.edu/teaching/plasma/lectures/node7.html

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/plasma/model.js — saha, rotate, Model

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Co ukázka představuje: názorný model ionizace a působení nábojů. Cílovou rovnovážnou míru ionizace určuje Sahova rovnice z knihy. Pohyb je vlastní zjednodušený model v rovině, se změněnými hmotnostmi, měřítkem elektrických sil a ideálními pružnými kontakty. Z animace neurčuj skutečné doby ionizace, četnosti srážek, Debyeovu délku ani hranici vzniku plazmatu.
- Tlačítka Plyn, Částečná ionizace a Plná ionizace nastaví teplotu pro rychlé porovnání. Pokud máš méně než dvanáct atomů, připraví soubor čtyřiadvaceti atomů. Pole, kamera i pauza zůstávají podle tvého nastavení. Změna ionizace tlačítkem je okamžitá příprava stavu, nikoli výpočet rychlosti ohřevu. Jemnějším posuvníkem můžeš procházet přechod průběžně.
- Neutrální atom obsahuje kladné jádro a záporný elektronový obal. Obíhající modrá značka je vlastní didaktické znázornění vázaného elektronu, nikoli skutečná klasická trajektorie elektronu v atomu. Poloměr obalu a rychlost obíhání slouží pouze názornosti; obíhání nevstupuje do výpočtu sil ani energie. Ionizací se elektron uvolní. Ionizovaný plyn obsahuje ionty, elektrony a případně neutrální atomy. Plazma vykazuje kolektivní chování: částice reagují také na pole vytvářené ostatními částicemi. V dostatečně velkém objemu je přibližně elektricky neutrální. Kolektivní elektrickou odezvu vytváří soubor volných iontů a elektronů; neutrální atomy se mohou účastnit prostřednictvím srážek. Rychlé volby rozlišují pouze míru ionizace, nikoli tři ostře oddělená skupenství. Plazma může být i jen částečně ionizované; neexistuje univerzální procento ionizace, při kterém začíná.
- Jedna ionizovaná částice není plazma. Magnetické pole však působí i na jediný pohybující se náboj. Samotné stáčení trajektorie tedy není testem, zda už jde o plazma. Zde pozoruješ příčný pohyb; v prostoru se přidává volný pohyb podél pole.
- Sahova rovnice z rámečku 2.1 určuje cílový stupeň ionizace  $\alpha$ .  $n_i$  je hustota iontů,  $n$  hustota jader v neutrálních atomech i iontech a  $T$  teplota vyjádřená v elektronvoltech; hustoty dosazujeme v  $\mathrm{m^{-3}}$ . Používáme vodík při pevné hustotě  $n=10^{20}\,\mathrm{m^{-3}}$ . Teplota v kelvinech splňuje  $T_{\mathrm K}\approx11605\,T$ , dosazuje-li se číselná hodnota  $T$  v  $\mathrm{eV}$ .
- Rovnice předpokládá termodynamickou rovnováhu, není modelem zapalování výboje ani rychlosti ionizace. Při přípravě ionizace dodá tepelný rezervoár také energii k překonání vzájemné vazby nově vzniklé dvojice. Elektron začíná pohybem od iontu, iont dostane odpovídající zpětný ráz. Jde o názornou přípravu volných nábojů, nikoli výpočet ionizační srážky. Ostatní náboje, magnetické pole a stěny mohou následný pohyb změnit. Přechody částic jsou rozloženy v animačním čase a zaokrouhleny na celé dvojice. Při ochlazení se elektronový obal obnoví názorně, bez výpočtu rekombinační srážky a záření. Posuvník mění cílovou teplotu; kinetická energie může dále kolísat elektrickým působením. Jediný atom nemá termodynamickou teplotu: v tomto detailu posuvník představuje okolní tepelný rezervoár.
- Přepínač Srážky částic zapíná pružná setkání atomů, iontů i elektronů. Dvojice si vymění hybnost při zachování celkové kinetické energie. Vypnutí srážek zachovává nastavení vzájemného elektrického působení. Částice mají názorné kontaktní poloměry: jde o klasický model disků v rovině, nikoli o skutečné účinné průřezy vodíku nebo mikroskopický popis Coulombových srážek. Srážky zde samy neionizují ani nerekombinují částice.
- Zaškrtávátko Siločáry elektrického pole skryje pouze čáry a jejich šipky. Barevná záře nábojů zůstává zapnutá. Elektrické i magnetické pole pokračuje za hranici hřiště. Vykreslení plynule mizí ve vnějším lemu; fyzikální magnetické pole je homogenní a elektrické síly se počítají ze všech volných nábojů bez ořezu. Na hranici hřiště se částice pružně odrážejí: obrátí se kolmá složka rychlosti, tečná složka i kinetická energie zůstávají zachovány. Jde o ideální model stěny, nikoli o sílu magnetického udržení. Výchozí pohled i dvojklik zobrazují celé hřiště včetně ochranného lemu, ve kterém pole měkce mizí do pozadí.
- $m$  je hmotnost,  $q$  náboj,  $\mathbf{v}$  rychlost,  $t$  čas,  $\mathbf{E}$  elektrická intenzita a  $\mathbf{B}$  magnetická indukce. Elektrické pole může měnit rychlost i její směr; samotné magnetické pole mění jen směr. Tečky značí pole k pozorovateli, křížky od něj. Šipky na siločarách ukazují výsledné elektrické pole, nikoli směr síly na elektron. Záře pouze rozlišuje znaménko náboje, není kvantitativní mapou velikosti pole ani Debyeovým stíněním. Její vyhasínání je grafické. Pole ze všech nábojů se sčítá a působí i mimo záři. Zdrojem zobrazeného elektrického pole jsou pouze volné ionty a elektrony. Kolečkem přibližuješ kolem kurzoru, tažením posouváš pohled a dvojklikem vrátíš celý prostor. Fyzikální stav se při změně pohledu nemění.
- Vlastní didaktické rozšíření: pohyb v rovině s měkkou Coulombovou interakcí a ideálními pružnými stěnami. Vzájemná síla je počítána pro všechny volné náboje, bez vlastní síly částice. Stejné náboje se odpuzují, opačné přitahují; neutrální atomy reagují jen při zapnutých srážkách. Elektrické působení má názorně zesílené měřítko, aby bylo vedle tepelného pohybu zřetelné. Nejde o převod sil a času na skutečné vodíkové plazma. Poměr hmotností iontu a elektronu je zmenšen na  $25:1$ , aby byly oba pohyby viditelné. Rozměry, čas a síla magnetického pole jsou názorné; hvězdička označuje bezrozměrnou veličinu. Nejde o kvantitativní simulaci skutečného vodíkového plazmatu, Debyeova stínění ani srážkové kinetiky. Nezahrnujeme polarizaci neutrálních atomů, indukované pole při přepnutí magnetu ani vlastní magnetické pole souboru.
- Pauza zastaví pohyb i ionizaci. Od začátku vrací jeden chladný atom a vypnuté magnetické pole.
- S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.1, s. 30–31, obr. 2.1 a rámeček 2.1; kap. 2.2, s. 31–32, rámeček 2.3. Doplňující výklad kolektivních měřítek: R. Fitzpatrick, Plasma Frequency a Debye Shielding, University of Texas at Austin.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
