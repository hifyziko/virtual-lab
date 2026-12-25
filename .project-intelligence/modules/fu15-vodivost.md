# Teplotní závislost odporu

Zahřej kov i plazma a porovnej kmity mřížky, rozptyl elektronů a měrný elektrický odpor.

ID `fu15-vodivost` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zapni Oblasti rozptylu. Když se vlevo dole objeví šipka síly, pozastav animaci a odečti úhel mezi silou a rychlostí elektronu.
- Posuň Zahřátí z minima na maximum. Porovnej rozsah kružnic a střední drift v kovu a potom oba průlety v plazmatu.

## Princip a omezení podle výkladu

- Kmity zvětšují oblast kolem uzlu, v níž model vychyluje elektron. Četnější rozptyl odpovídá většímu měrnému odporu kovu.
- V plazmatu se rychlejší elektron při podobném setkání vychýlí méně. Vzájemné odpuzování elektronů zachovává jejich celkovou hybnost. Měrný odpor určuje samostatný transportní model.

## Vztah ve výkladu

r_m=\frac{0{,}1+T_m/(300\,\mathrm K)}{1{,}1},\qquad r_p=\left(\frac{T_e}{1\,\mathrm{keV}}\right)^{-3/2}

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.1, s. 181. Model kovu a mikroskopické scény jsou vlastní didaktické rozšíření.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/conductivity/index.html
- versions/vyvoj/m_files/fusion/conductivity/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/conductivity/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/conductivity/app.js
- versions/vyvoj/m_files/fusion/conductivity/model.js
- versions/vyvoj/m_files/fusion/conductivity/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js
- versions/vyvoj/m_files/fusion/plasma/layout.js
- versions/vyvoj/m_files/fusion/plasma/style.css

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs
- tools/test-progressive.cjs
- tools/test-relativity.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu17-rozptyl
- fu07-plazma

## Sazba ve zdrojové stránce

- $\mathbf v$
- $\mathbf F_m$
- $\mathbf E$
- $32$
- $\mathbf F$
- $300\,\mathrm K$
- $90^\circ$
- $700\,\mathrm K$
- $T_m=(300+400s)\,\mathrm K,\qquad T_e=(1+9s)\,\mathrm{keV},\quad s\in[0,1]$
- $s$
- $T_m$
- $T_e$
- $1\,\mathrm{keV}/k_{\mathrm B}\approx11{,}6045\times10^6\,\mathrm K$
- $k_{\mathrm B}$
- $273{,}15$
- $\mathbf J=-n_e e\mathbf v_d,\qquad \frac{\mathrm d\mathbf v_d}{\mathrm dt}=-\frac{e}{m_e}\mathbf E-\frac{\mathbf v_d}{\tau},\qquad \rho=\frac{m_e}{n_e e^2\tau}$
- $\mathbf J$
- $n_e$
- $e$
- $m_e$
- $\mathbf v_d$
- $t$
- $\tau$
- $\rho$
- $+e$
- $-e$
- $8\times4$
- $R_m^*$
- $d_m^*$
- $R_m^*\propto (d_m^*)^2,\qquad U_m^*=U_0^*\left(1-\frac{r^*}{R_m^*}\right)^4\quad (r^*<R_m^*)$
- $r^*$
- $U_0^*$
- $\mathbf F_m=\mathbf 0$
- $\rho_m=\rho_{\mathrm{res}}+aT_m,\qquad r_m=\frac{\rho_m(T_m)}{\rho_m(300\,\mathrm K)}=\frac{0{,}1+T_m/(300\,\mathrm K)}{1{,}1},\quad \tau_m\propto r_m^{-1}$
- $\rho_{\mathrm{res}}$
- $a$
- $r_m$
- $300\text{–}700\,\mathrm K$
- $r_p=\frac{\eta_p(T_e)}{\eta_p(1\,\mathrm{keV})}=\left(\frac{T_e}{1\,\mathrm{keV}}\right)^{-3/2},\qquad \tau_p\propto r_p^{-1},\quad v_{\mathrm{th}}\propto\sqrt{T_e}$
- $\eta_p$
- $r_p$
- $v_{\mathrm{th}}$
- $Z=1$
- $T_i=1\,\mathrm{keV}$
- $m_p/m_e\approx1836$
- $m_p$
- $V^*=s_{ij}C\frac{\exp(-R^*/L^*)}{R^*},\quad R^*=\sqrt{|\mathbf r^*|^2+(a^*)^2},\quad \mathbf F^*=-\nabla V^*$
- $C$
- $s_{ij}$
- $-1$
- $+1$
- $\mathbf r^*$
- $L^*$
- $a^*$
- $\mathbf F=-\frac{e^2}{4\pi\varepsilon_0}\frac{\mathbf r}{|\mathbf r|^3},\qquad m_e\frac{\mathrm d^2\mathbf r}{\mathrm dt^2}=\mathbf F$
- $\mathbf r$
- $\varepsilon_0$
- $|\mathbf v_d|/v_{d0}$
- $v_{d0}$
- $r_m\approx2{,}21$
- $r_p\approx0{,}0316$

## Statická nastavení vstupů

- `id="heating" type="range" min="0" max="100" value="0" step="1"`
- `id="metalZones" type="checkbox"`

## Odkazy stránky

- https://arxiv.org/abs/1109.2708
- https://www.ipp.mpg.de/1766097/spitzer
- https://farside.ph.utexas.edu/teaching/plasma/lectures/node55.html

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/conductivity/model.js — parameters, rng, acceleration, flightStep, flightStart, flightEnded, trajectory, metalLattice, metalDisturbance, metalPhononRate, metalAdvance, wrap, nearest, accumulateForce, plasmaForce, plasmaForces, plasmaStep, plasmaMoments, relaxPlasma, Model

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Při  $300\,\mathrm K$  zapni Oblasti rozptylu. Vlevo dole sleduj, jak se při průletu mění směr zelené šipky rychlosti. Když se objeví jantarová šipka síly, pozastav animaci a odečti úhel mezi šipkami. Při úhlu blízkém  $90^\circ$  síla stáčí pohyb, zatímco velikost rychlosti se v daném okamžiku mění jen málo. Posuň Zahřátí na  $700\,\mathrm K$  a porovnej kmitání uzlů a rozsah kružnic. Sleduj několik po sobě jdoucích vychýlení. Kružnice ukazují dosah modelové síly kolem právě vychýleného uzlu. S teplotou roste měrný odpor kovu a šipky středního driftu zpomalují. V plazmatu naopak porovnej rychlost elektronů a odklon při průletu kolem protonu. Tlačítko Od začátku obnoví výchozí teploty i průběh pokusu.
- Zahříváš dvě různá prostředí v jejich vlastních rozsazích, nikoli na tutéž teplotu:
- $s$  je poloha ovladače,  $T_m$  teplota kovu a  $T_e$  elektronová teplota plazmatu vyjádřená jako energie. Platí  $1\,\mathrm{keV}/k_{\mathrm B}\approx11{,}6045\times10^6\,\mathrm K$ , kde  $k_{\mathrm B}$  je Boltzmannova konstanta. Teplota ve stupních Celsia je o  $273{,}15$  nižší než číselná hodnota v kelvinech.
- Náhodné směry rychlého pohybu se ve velkém souboru průměrují. Proud vytváří malá uspořádaná složka rychlosti – drift. Pole směřuje doprava, elektrony driftují doleva a elektrický proud doprava. Zahřívání samo neurčuje velikost proudu: záleží také na tom, jak rychle rozptyl drift potlačuje. Údaje proudu ukazují ustálenou odpověď modelu, nikoli měření několika kuliček.
- $\mathbf J$  je hustota proudu,  $n_e$  hustota elektronů,  $e$  kladná velikost elementárního náboje,  $m_e$  hmotnost elektronu,  $\mathbf v_d$  driftová rychlost,  $\mathbf E$  konstantní slabé elektrické pole,  $t$  čas,  $\tau$  relaxační doba a  $\rho$  měrný elektrický odpor. Měrná elektrická vodivost je jeho převrácená hodnota. Při stejné geometrii je odpor vzorku úměrný měrnému odporu.
- V jednovalentním kovu připadá na každý iontový zbytek o náboji  $+e$  jeden vodivostní elektron s nábojem  $-e$ . Opakovaná buňka má  $8\times4$  uzlů a stejný počet volných elektronů. Mřížka pokračuje za okraji výřezu. Jemné spojnice ukazují sousedství iontů. Při přechodu mezi buňkami elektron dál působí s nejbližšími opakovanými obrazy uzlů. V plazmatu jsou stejným způsobem vyvážené počty protonů a elektronů. Počty vyjadřují schematickou neutralitu obou prostředí.
- Tečka označuje rovnovážnou polohu uzlu, fialový bod jeho okamžitou polohu a jantarová kružnice dosah  $R_m^*$  účinného odpudivého potenciálu. Dosah roste s druhou mocninou velikosti výchylky uzlu  $d_m^*$ . Rozrušení pravidelnosti mřížky vede k plynulému vychýlení podél vypočtené dráhy.
- $r^*$  je odstup od okamžité polohy uzlu a  $U_0^*$  měřítko potenciálu v názorných jednotkách. Mimo kružnici je tento příspěvek nulový. Jantarová šipka  $\mathbf F_m$  ukazuje modelovou sílu od poruch mřížky, u středu numericky změkčenou. Malé statistické změny směru znázorňují nezobrazené fononové módy. Jejich četnost závisí na místních kmitech a samotný posuvník rychlosti vodivostních elektronů nepřenásobuje. Model odpovídá didaktickému přiblížení elektron-fononového rozptylu. V dolním detailu je elektron uprostřed a šipky sledují skutečné vypočtené směry. Délky šipek jsou zvolené pro čitelnost. Směry průběžně sledují elektron i při přechodu k další buňce. Pokud je síla nulová, odečet ukazuje  $\mathbf F_m=\mathbf 0$ . Úhel v takovém okamžiku nemá definovanou hodnotu. Složka síly kolmá na rychlost stáčí pohyb a rovnoběžná složka mění velikost rychlosti.
- $\rho_{\mathrm{res}}$  představuje zbytkový příspěvek,  $a$  sklon teplotního příspěvku a  $r_m$  poměrný měrný odpor. Používáme jen poměry, bez přiřazení konkrétnímu kovu. Linearizace platí zde v rozsahu  $300\text{–}700\,\mathrm K$ . Charakteristickou rychlost elektronů v kovu držíme konstantní: u degenerovaného elektronového plynu ji určuje převážně Fermiho energie, nikoli klasická odmocnina teploty mřížky.
- $\eta_p$  je měrný elektrický odpor plazmatu,  $r_p$  její poměr k výchozí hodnotě a  $v_{\mathrm{th}}$  charakteristická tepelná rychlost. Uvažujeme plně ionizovaný, kvazineutrální vodík s  $Z=1$ , stálou hustotou, přibližně stálým Coulombovým logaritmem a slabým polem. V horní scéně protony elektrony přitahují a elektrony se navzájem odpuzují. Vnější elektrické pole míří doprava a na elektron působí doleva. Jantarová šipka ukazuje směr součtu těchto sil. Při srovnatelném průletu se rychlejší elektron vychýlí méně. Dvojice elektronů dostává stejně velké opačné impulzy. Mění se jejich jednotlivé rychlosti, zatímco jejich celková hybnost zůstává stejná. Vzájemný rozptyl elektronů proto sám o sobě přímo nerelaxuje jejich společnou hybnost vůči iontům.
- Protony se pohybují předepsanými rychlostmi odpovídajícími pevné iontové teplotě  $T_i=1\,\mathrm{keV}$ . Ty vycházejí z poměru hmotností  $m_p/m_e\approx1836$  a pro názornost jsou šestkrát zvětšené.  $m_p$  je hmotnost protonu. Zpětný ráz protonů zanedbáváme. Změna elektronové teploty přeškáluje tepelné rychlosti odmocninou poměru teplot. Pak tepelná lázeň pomalu vrací jejich rozptyl k nastavené hodnotě a tlumí společný pohyb vůči pozadí. Dráhy se vyvíjejí spojitě bez náhodného přesměrování.
- Spitzerův vztah pro měrný odpor určuje samostatný model proudu a driftu v pásu šipek. Mikroskopická scéna ukazuje, jak dochází k rozptylu a má vlastní měřítko i tepelnou lázeň.
- V horním souboru používáme názorný stíněný potenciál s konečným jádrem:
- Hvězdička značí bezrozměrné názorné veličiny,  $C$  názornou intenzitu a  $s_{ij}$  znaménko interakce ( $-1$  pro dvojici elektron–proton a  $+1$  pro dvojici elektron–elektron).  $\mathbf r^*$  je vektor mezi částicemi s nejbližší periodickou kopií.  $L^*$  dosah stínění a  $a^*$  velikost konečného jádra potenciálu. Tyto pevné parametry nejsou měřenými parametry konkrétního plazmatu. Konečné jádro odstraňuje singularitu při těsném průletu. Jeho velikost určuje parametr potenciálu. Při blízkých setkáních krok zkracujeme podle rychlosti a lokální dynamické doby. Všechny elektrony postupují společným krokem. Kuličky jsou zvětšené značky, nikoli mechanické povrchy. Při blízkém průletu sleduj zakřivení stopy a směr jantarové šipky. Kresba používá přímo polohy a rychlosti z integrace. Obrys kolem protonu pouze zvýrazňuje jeho polohu. Při velmi blízkém průletu se malé značky mohou v nákresu překrýt. Elektrické pole působí stále doprava, tedy síla na elektron doleva. Používáme velocity Verlet a periodický výřez; srážková četnost se nevymýšlí náhodným zalamováním drah.
- V dolním detailu integrujeme tuto přitažlivou sílu metodou velocity Verlet.  $\mathbf F$  je síla na elektron,  $\mathbf r$  poloha od pevného protonu k elektronu a  $\varepsilon_0$  permitivita vakua. Vstupní příčný odstup od iontu zůstává stejný. Šedá stopa je numerická reference při výchozí teplotě, jantarová stopa patří probíhajícímu průletu. Rozběhnutý průlet zachová vstupní rychlost; další převezme aktuální teplotu. Síla míří k iontu, i když elektron kolem něj pokračuje dál. Slabé vnější pole v tomto krátkém detailu zanedbáváme.
- Délka i čas jsou normalizované. Klasický izolovaný průlet bez stínění názorně vysvětluje pokles vychýlení; není kvantovým výpočtem účinného průřezu při energiích v keV. Úhel jediného průletu není srážková frekvence celého plazmatu. Neřešíme zpětný ráz iontu, relativistické korekce, magnetické pole ani turbulentní transport.
- Obě scény používají vlastní názorné jednotky prostoru a času. Částice jsou zvětšené a čas je zpomalený. V proužcích měrného odporu ryska označuje výchozí stav na společné stupnici. Rozměry kuliček nepředstavují účinné průřezy. Částice při opuštění výřezu navazují na protější hraně; stopa se tam přeruší. Kmity mřížky jsou zvětšené šestinásobně proti názorným souřadnicím modelu. Stopy spojují vypočtené polohy a směrem k nejstaršímu bodu slábnou. V kovu mají vedlejší elektrony kratší a slabší stopy, aby byl čitelný sledovaný elektron. Mřížka pokračuje za okraje výřezu. Zelená šipka u sledovaného elektronu trvale ukazuje směr rychlosti. V plazmatu jantarová šipka trvale ukazuje směr výsledné síly od protonů, ostatních elektronů a vnějšího elektrického pole; při přesně nulové síle nemá směr a nekreslí se. Délky těchto směrových šipek jsou pevné, nevyjadřují velikost veličin. V kovu jde o názorné kvazielastické vychylování nositelů rozptylem na časově proměnných odchylkách mřížky. Zobrazovaný modelový účinek není doslovná síla na kvantový Blochův elektron. Pás šipek pod každou scénou ukazuje samostatně střední drift elektronů, ve stejném zvětšeném měřítku pro obě prostředí. Jeho posun se integruje ze skutečné driftové rychlosti modelu, nikoli z tepelné rychlosti. Údaj  $|\mathbf v_d|/v_{d0}$  porovnává okamžitý drift s jeho výchozí ustálenou velikostí  $v_{d0}$ ; při změně zahřátí se vyvíjí postupně. Transportní model je statistická aproximace s analytickou rovnicí driftu, nikoli odvození vodivosti z animovaných částic. Při maximálním zahřátí vychází  $r_m\approx2{,}21$  a  $r_p\approx0{,}0316$ ; výchozí proud každého prostředí je normalizovaný zvlášť. Přímé porovnání skutečných proudů kovu a plazmatu z těchto poměrů není možné.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.1, s. 181: pokles odporu plazmatu a omezení ohmického ohřevu. Model kovu, parametrizace mikroskopické scény a izolovaný průlet jsou vlastní didaktická rozšíření. F. Lee, T. Yuge a A. Shimizu, J. Phys. Soc. Jpn. 81, 064710 (2012) popisují vliv výchylky uzlu na rozptyl v modelu dopovaného polovodiče. Max-Planck-Institut für Plasmaphysik: Spitzer Conductivity; R. Fitzpatrick: Unmagnetized Limit – relaxace uspořádaného pohybu.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
