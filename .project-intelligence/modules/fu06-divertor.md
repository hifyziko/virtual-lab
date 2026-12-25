# Tokamak: pole a plazma

Cívky a konstrukce tokamaku, rovnováha plazmatu, magnetické povrchy a divertor.

ID `fu06-divertor` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Vyberte poloidální cívku a měňte její proud. Ostatní proudy zůstávají pevné. Sledujte změnu osy a separatrix.
- Volte Uvnitř, Separatrix a K terčům. Porovnejte tlak, indukci a proudovou hustotu v řezu a prostoru.

## Princip a omezení podle výkladu

- Poloha plazmatu je výsledkem rovnováhy při zadaných proudech. Nepoužívá se regulátor polohy. Výběr jiné cívky obnoví výchozí stav.
- Statické rovnováhy nepopisují vertikální stabilitu ani transport tepla k terčům. Geometrie vychází z ITER; nejde o konkrétní výboj.

## Vztah ve výkladu

-\nabla p_{\mathrm{pl}}+\mathbf J\times\mathbf B=0

## Odborný podklad

Entler, Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.9, s. 154–156; kap. 7.11–7.12, s. 158–160. Numerický model: FreeGS 0.8.2.

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/module-guide-data.js
- tools/module-guide.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/equilibrium/divertor.html
- versions/vyvoj/m_files/fusion/equilibrium/style.css

## Stránka aparatury

- tools/test-fusion-navigation.cjs
- versions/vyvoj/m_files/fusion/equilibrium/divertor.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/confinement/renderer.js
- versions/vyvoj/m_files/fusion/confinement/style.css
- versions/vyvoj/m_files/fusion/equilibrium/app.js
- versions/vyvoj/m_files/fusion/equilibrium/blanket.js
- versions/vyvoj/m_files/fusion/equilibrium/cad-loading.js
- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/equilibrium/cad.js
- versions/vyvoj/m_files/fusion/equilibrium/data.js
- versions/vyvoj/m_files/fusion/equilibrium/model.js
- versions/vyvoj/m_files/fusion/equilibrium/parametric.js
- versions/vyvoj/m_files/fusion/equilibrium/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu04-udrzeni
- fu03-drift

## Sazba ve zdrojové stránce

- $[\mathrm{kA}]$
- $-\nabla p_{\mathrm{pl}}+\mathbf J\times\mathbf B=0$
- $p_{\mathrm{pl}}$
- $\mathbf J$
- $\mathbf B$
- $\Phi_{\mathrm B}=\int_S\mathbf B\cdot\mathrm d\mathbf S,\qquad[\Phi_{\mathrm B}]=\mathrm{Wb}$
- $S$
- $\mathrm d\mathbf S$
- $\psi$
- $\psi(r_{\mathrm c},z)=\mathrm{konst.},\qquad\mathbf B\cdot\nabla p_{\mathrm{pl}}=0$
- $r_{\mathrm c}$
- $z$
- $\psi_{\mathrm N}=(\psi-\psi_{\text{osa}})/(\psi_{\text{sep}}-\psi_{\text{osa}})$
- $B$
- $\mathrm T$
- $\psi_{\mathrm N}=1$
- $\psi_{\mathrm N}=0{,}999$
- $\psi_{\mathrm N}=1{,}008$
- $1{,}016$
- $1{,}025$
- $\Delta^*\psi+\mu_0 r_{\mathrm c}^2\frac{\partial p_{\mathrm{pl}}}{\partial\psi}+\frac{\mu_0^2}{8\pi^2}\frac{\partial I_\psi^2}{\partial\psi}=0$
- $\mu_0$
- $I_\psi$
- $B_{\mathrm T}=\mu_0I_\psi/(2\pi r_{\mathrm c})$
- $I_{\mathrm p}$
- $R_0=6{,}2\,\mathrm m$
- $a=2\,\mathrm m$
- $B_{\mathrm T0}=5{,}3\,\mathrm T$
- $I_{\mathrm p}=15\,\mathrm{MA}$
- $NI$
- $q$
- $q_{95}$
- $J_\varphi$
- $\beta$
- $B_{\mathrm P}$
- $B_{\mathrm T}$
- $p_{\mathrm B}=B^2/(2\mu_0)$
- $\beta=2\mu_0p_{\mathrm{pl}}/B^2$
- $R$

## Statická nastavení vstupů

- `id="parameter" type="range" min="0" max="16" step="1" value="8"`
- `id="surface" type="range" min=".05" max="1.10" step=".005" value=".7"`
- `id="cut" type="checkbox"`
- `id="reference" type="checkbox"`
- `id="flow" type="checkbox"`
- `id="forces" type="checkbox"`
- `id="profileHeight" type="range" min="-5" max="5" step=".05" value="0"`
- `id="coils" type="checkbox"`
- `id="csCoils" type="checkbox"`
- `id="tfCoils" type="checkbox"`
- `id="hardware" type="checkbox"`
- `id="blanket" type="checkbox"`
- `id="showDivertor" type="checkbox"`
- `id="showPFC" type="checkbox"`
- `id="component" type="hidden" value="all"`
- `id="fullMachine" type="checkbox"`

## Odkazy stránky

- https://www.iter.org/fusion-glossary?field_alphabets_value=S
- https://scipub.euro-fusion.org/wp-content/uploads/2014/11/EFDP11061.pdf
- https://fusionindustry.jp/en/technology/3d/tokamak
- https://www.iter.org/sites/default/files/education/190121-Reiter-ITER-School-basic-boundary-physics_n.pdf
- https://www.iter.org/machine/vacuum-vessel
- https://www.iter.org/machine/blanket
- https://www.iter.org/sites/default/files/education/Pinches_lec.pdf
- https://www.iter.org/machine/magnets
- https://github.com/iterorganization/JOREK/blob/develop/reg_tests/testcases/freebound_equil_iter_starwallcoils/EXTRA_FILES/polcoils_iter.nml
- https://www.iter.org/sites/default/files/education/Merola_compressed.pdf
- https://www.iter.org/fr/node/20687/make-your-own-tokamak-3d-printing
- https://www.iter.org/machine/divertor
- https://docs.freegsnke.com/notebooks/example02%20-%20static_forward_solve_mastu
- https://freegs.readthedocs.io/en/stable/creating_equilibria.html
- https://docs.freegsnke.com/notebooks/example11%20-%20pulse_design_tool.html
- https://news.epfl.ch/news/epfl-and-deepmind-use-ai-to-control-plasmas-for-nu/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/equilibrium/model.js — sample, profile, norm, field, contours, walk, contains, core, smoothSample, separatrix, resample, fieldline, fieldlineDisplay, colour, quantity, horizontalProfile, intersection, targetSegments, baffleSegments, firstWallSegments, nearby, materialKind, materialContact, divertorBranch

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Zaškrtávací bloky vpravo nahoře zapínají jednotlivé konstrukční součásti. TF cívky obepínají průřez plazmatu; modrá kružnice ukáže směr toroidální složky pole. PF cívky jsou vodorovné prstence, jejich proudy mění polohu a tvar plazmatu. Centrální solenoid funguje jako primární vinutí transformátoru: změnou magnetického toku indukuje toroidální elektrické pole a proud v plazmatu. Jeho časový náběh tato statická ukázka nepočítá. Komora udržuje vakuum; divertor přijímá částice a teplo podél otevřených siločar. Tepelný transport zde není vypočten. Zapnutí součásti mění jen zobrazení, nikoli pole nebo proudy.
- Začněte pokusem Nahoru / dolů: posuvník mění společně proudy PF2 a PF5. Pro Dovnitř / ven pracuje dvojice PF3 a PF4. Sledujte posun osy v centimetrech a sloupce změn proudů. Ovládané cívky mají v řezu výrazný měděný rámeček a název. Pokud jsou mimo záběr, ukáže se jejich název se šipkou; skutečnou polohu uvidíte po zapnutí Celého řezu. Čárkovaný obrys je výchozí poloha. Volba Proud jedné cívky ukáže samostatný účinek každé cívky.
- Tažením otáčíte prostorový pohled, kolečkem jej přibližujete nebo oddalujete, dvojklik přímo do prostorového pohledu obnoví výchozí natočení a přiblížení. Zapínání a vypínání součástí nemění měřítko ani natočení. Volba Celý řez mění pouze rozsah levého poloidálního řezu. Tlačítko Rozpohybovat značky zapíná pouze pohyb směrových značek podél siločar magnetického pole; jejich rychlost není rychlost částic. Reset obnoví výchozí pokus. Zobrazení ani otevření výkladu nemění výpočet.
- Magnetický tok popisuje průchod magnetického pole zvolenou plochou. Jeho jednotkou je weber. Nejde o tepelný tok ani neutronový tok. Tepelný tok souvisí s přenosem energie, neutronový tok s pohybem neutronů; tato ukázka je z magnetického pole nepočítá.
- Značka  $S$  označuje zvolenou plochu a  $\mathrm d\mathbf S$  její malý orientovaný plošný prvek. V modulu funkce  $\psi$  rozlišuje magnetické plochy poloidálního pole.
- Funkce  $\psi$  popisuje poloidální magnetický tok. Souřadnice  $r_{\mathrm c}$  je vzdálenost od hlavní osy toroidu,  $z$  je výška. V řezu vidíte průsečnice ploch; jejich otáčením kolem hlavní osy vznikají toroidální povrchy.
- Posuvník používá normalizovaný poloidální magnetický tok  $\psi_{\mathrm N}=(\psi-\psi_{\text{osa}})/(\psi_{\text{sep}}-\psi_{\text{osa}})$ . Na ose je nulový, na separatrix jednotkový. Je bezrozměrný a označuje vybraný magnetický povrch. Neudává velikost magnetické indukce ani poměr geometrických poloměrů. Magnetická indukce  $B$  se naopak měří v teslech  $\mathrm T$ .
- Fialová obálka v prostoru znázorňuje oblast uzavřených magnetických povrchů až k separatrix, kde platí  $\psi_{\mathrm N}=1$ . Posuvník vybírá magnetický povrch, na němž se kreslí siločára; nemění vnější hranici plazmatu. Ta se mění až s vypočtenou rovnováhou při změně proudů nebo tlaku.
- V řezu je uzavřená oblast fialová. Těsně uvnitř separatrix do ní postupně přechází žluté schematické zvýraznění okrajové vrstvy. Mezi fialovou a žlutou není nakreslena ostrá vnitřní hranice. Její fyzikální polohu ani šířku tento model nepočítá; z magnetické rovnováhy samotné je určit nelze. Hranici uzavřených magnetických povrchů označuje samostatná křivka separatrix procházející X-bodem. Výplň uzavřené oblasti a prostorová obálka používají blízkou vnitřní hladinu  $\psi_{\mathrm N}=0{,}999$ .
- Okrajová vrstva leží na vnitřní straně separatrix. V základním pohledu ji připomíná žluté přechodové zbarvení bez ostré vnitřní meze. Separatrix je poslední uzavřený magnetický povrch; odděluje oblast uzavřených povrchů od vrstvy SOL s otevřenými siločárami. Vrstva SOL leží vně separatrix a její siločáry jsou odkloněny k divertorovým terčům. První stěna je povrch vystavený plazmatu. Je součástí odvozených blanketových modulů před vakuovou nádobou.
- Žluté zvýraznění je pouze schematické, stejně jako rozlišení oblastí v obr. 7.18. Neznázorňuje vypočtenou transportní bariéru ani naměřenou šířku okrajové vrstvy. Jejich určení vyžaduje profily plazmatu a transportní model. V H-módu se zde může vytvořit transportní bariéra; samotná existence separatrix H-mód nezaručuje. U zapnuté kvantitativní mapy se žluté zvýraznění nevykresluje.
- SOL (Scrape-off Layer) označuje odškrabávanou vrstvu plazmatu za separatrix. Má otevřené siločáry napojené na materiálové povrchy. Není to ostrá vnější hranice plazmatu ani libovolně široký pás vakua. Modrý pás těsně vně separatrix schematicky připomíná vrstvu SOL a pokračuje podél odkloněných větví k terčům. Směrem k první stěně zůstává nevybarvená mezera, jako na obr. 7.18. Šířka a útlum modrého pásu jsou zvoleny pro názornost; model nepočítá hustotu, transportní šířku SOL ani tepelný tok. Nevybarvená mezera proto neznamená přesně nulovou hustotu částic. Modré křivky na hladinách  $\psi_{\mathrm N}=1{,}008$ ,  $1{,}016$  a  $1{,}025$  jsou příklady otevřených siločar, nikoli vypočtená vnější hranice SOL. Také ve vrstvě SOL je plazma. Separatrix proto není hranicí nulové hustoty částic.
- Separatrix je hladina toku procházející X-bodem. V poloidálním řezu se v něm setkávají čtyři větve: dvě ohraničují uzavřenou oblast a dvě pokračují k divertorovým terčům. Kresba používá hladkou interpolaci uloženého toku, lokálně navázanou na polohu a hodnotu toku ve vypočteném X-bodě. Jde o rekonstrukci kontury z konečné numerické sítě, nikoli přesnou siločáru nově vypočtenou pro každý bod kresby. Prostorová siločára sama sebe nekříží: v X-bodě zaniká pouze poloidální složka pole, toroidální zůstává. V prostoru siločára nepřeskakuje přes x-bod. Konec křivky na okraji datové sítě se neoznačuje jako dopad; další průběh zde model neurčuje. Dopadová místa jsou průsečíky s prvním materiálovým povrchem; pokud siločára dříve zasáhne první stěnu, nepokračuje skrz ni k terči.
- ITER má jeden prstencový divertor dole. Jeho vnitřní a vnější terč jsou dvě dopadové plochy téže sestavy, nikoli dva divertory.
- Prostorový model je mírně idealizovaná sestava podle referenční modeláže ITER. Základní D-cívka, sektor nádoby a kazeta divertoru se opakují ve správných úhlových polohách. Obrysy a rozměry vycházejí z CAD; drobné šrouby, malé otvory a vnitřní konstrukční detaily jsou vynechány. Celkem je zde 18 TF cívek, 9 sektorů nádoby a 54 kazet divertoru. Zachované poloidální řezy slouží jako podrobnější referenční ilustrace; prostorový model ukazuje přehlednou konstrukci se stejným měřítkem os. Ocelová pouzdra a vinutí jsou barevně odlišená pouze pro orientaci. Řez odkrývá konstrukci; vybraná prostorová siločára zůstává zobrazená celá. Změna zobrazení nepřepočítává ani neposouvá plazma.
- Samostatný blanket ve zdrojové sadě chybí. Zobrazené obklady jsou vlastní rekonstrukcí podle Merolových obrázků: 18 lomených poloidálních řad, oddělená první stěna a stínicí bloky. Zadní rohy jsou ukotveny k vnitřnímu povrchu CAD nádoby. Toroidální opakování, mezery a výřezy u portů jsou názorné; nejde o rozložení 440 výrobních modulů ani výrobní rozměry. Podklad z roku 2009 popisuje tehdejší návrh. Blanket lze samostatně skrýt a porovnat s referenčním obrysem nádoby. ITER má testovací množivé moduly v portech; celý jeho blanket není množivým blanketem elektrárny.
- Kazety divertoru používají zjednodušené společné profily odvozené z CAD. Otevřená siločára se zastaví při prvním průsečíku s materiálem v řezu. Konec datové sítě se jako dopad neoznačuje. Poloidální pohled skládá reprezentativní řezy jednotlivými součástmi; odlišnosti portových sektorů uvidíte v prostorovém pohledu. Tepelný transport, transport částic ani chlazení se nepočítají.
- Připravené stavy řeší Gradovu–Šafranovovu rovnici s volnou hranicí plazmatu a polem kruhových cívek. Tlak a proudová funkce závisejí na magnetické ploše. Řez, siločáry, barevná mapa i prostorový povrch vycházejí ze stejné funkce toku.
- $\mu_0$  je permeabilita vakua, proudová funkce  $I_\psi$  určuje toroidální pole vztahem  $B_{\mathrm T}=\mu_0I_\psi/(2\pi r_{\mathrm c})$ . Není totožná s celkovým proudem plazmatem  $I_{\mathrm p}$ .
- Výchozí uspořádání má hlavní poloměr  $R_0=6{,}2\,\mathrm m$ , přibližný vedlejší poloměr  $a=2\,\mathrm m$ , toroidální magnetickou indukci  $B_{\mathrm T0}=5{,}3\,\mathrm T$  a proud plazmatu  $I_{\mathrm p}=15\,\mathrm{MA}$ . Výpočet používá uložený osově souměrný výukový model cívek. Při výměně konstrukce za CAD nebyla pole ani rovnováhy přepočítána. Nejde o rekonstrukci konkrétního výboje ITER a geometrie se nepřizpůsobuje vypočtenému plazmatu.
- Jen výchozí stav byl připraven nalezením proudů pro D-tvar s dolním x-bodem. Při pohybu posuvníku se mění přímo proud vybrané cívky nebo pevně určená kombinace proudů dvojice cívek. Poměr změn dvojice byl zvolen jednou podle odezvy u výchozího stavu; není průběžně opravován podle polohy. Ukázaná poloha je výsledkem výpočtu pole, ne předepsaným posunutím obrázku. Nové rovnováhy jsou vypočtené s pevnými proudy ostatních cívek, bez regulátoru polohy. Změna zvolené cívky obnoví výchozí proudy. Směrové pokusy obsahují sedmnáct vypočtených stavů, ostatní devět; obrazový přechod není časovým řešením pohybu plazmatu.
- Kruhové cívky jsou ve výpočtu nahrazené tenkými závity ve středu průřezu. Zobrazený proud je ekvivalentní proud jednoho vodiče podle efektivního počtu závitů zveřejněné geometrie; magnetické pole určuje součin  $NI$ . Číselný řešič hledá statickou rovnováhu, neřídí cívky. Protáhlé plazma může být vertikálně nestabilní; skutečný tokamak potřebuje aktivní stabilizaci. Tato ukázka neřeší časový vývoj, indukovaná napětí ani stabilitu.
- Bezpečnostní faktor  $q$  udává počet toroidálních oběhů siločáry na jeden poloidální oběh. Závisí na magnetické ploše. Hodnota  $q_{95}$  se vyhodnocuje na ploše s normalizovaným poloidálním tokem 0,95. Ukázka ji počítá integrací z vlastního pole. Výchozí hodnota je přibližně 2,48, zatímco základní scénář ITERu při proudu 15 MA má přibližně 3. Profil proudu této ukázky nebyl nastaven podle referenčního scénáře ITERu; shodné hlavní rozměry a celkový proud shodu profilu nezaručují.
- Rovnováha sama neurčuje teplotu, hustotu částic, tepelné toky, záření ani zatížení terčů. K tomu je potřeba další transportní model. Směrové značky na siločarách nejsou částice. Siločára se u x-bodu ukončí při velmi slabém poloidálním poli; nepřeskakuje přes něj.
- Posuvníkem Výška řezu posouvejte vodorovnou zelenou úsečku v poloidálním řezu. Graf ukazuje zvolenou veličinu podél této úsečky v závislosti na vzdálenosti  $R$  od osy tokamaku. Zobrazená veličina odpovídá barevné mapě; bez barevné mapy se kreslí tlak plazmatu. Čárkované značky ukazují průchody separatrix, tečkované první stěnou.
- Začněte řezem přes magnetickou osu a zapněte mapu tlaku. Posouvejte řez k X-bodu a porovnejte šířku tlakové oblasti. Potom zvolte poloidální magnetickou indukci a sledujte její zeslabení u X-bodu. Poloha řezu nemění rovnováhu ani vybraný magnetický povrch.
- Jde o vzorkování výukového modelu, nikoli o simulaci konkrétního měřicího přístroje. Tlak, proudová hustota a lokální beta se kreslí pouze v uzavřené oblasti plazmatu. V SOL pro ně není určen profil. V materiálu a mimo výpočetní oblast je křivka přerušená. Magnetické veličiny lze zobrazit i ve vakuové oblasti komory.
- Model ITER používá statickou výukovou rovnováhu. Posun plazmatu vytvářejí proudy cívek.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
