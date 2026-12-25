# Energetické milníky fúze

Měň bilanci plazmatu a účinnosti elektrárny. Sleduj, kdy se tok elektřiny v síti obrátí.

ID `fu14-milniky` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Hustotu nastav před startem; během pokusu i pauzy je zamčená až do resetu. Měň externí ohřev, dobu udržení a účinnosti.
- Porovnej okamžitou dodávku elektřiny s ustáleným vyrovnáním. Po vypnutí ohřevu sleduj samostatný výsledek zkoušky zapálení.

## Princip a omezení podle výkladu

- Zapálení nastává, když výkon částic alfa pokrývá ztráty plazmatu. Okamžité splnění nerovnosti samo nezaručuje dlouhodobý pracovní bod.
- Teplota se vyvíjí integrací vnitřní energie. Kladná dodávka při chladnutí může čerpat tuto energii; mezní zesílení pro inženýrské vyrovnání platí pro ustálený stav. Časová zkouška je doplněk modelu, nikoli důkaz stability skutečného tokamaku.

## Vztah ve výkladu

P_{\mathrm{NET}}=P_{\mathrm{GR}}-P_{\mathrm{SC}}^{\mathrm{NH}}-P_{\mathrm{HC}}

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9, s. 181 a násl.; kap. 12.6–12.7 a 12.9–12.11, s. 330–339; kap. 13.9–13.12, s. 366–373.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/milniky/index.html
- versions/vyvoj/m_files/fusion/milniky/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/milniky/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/milniky/model.js
- versions/vyvoj/m_files/fusion/milniky/scene.js
- versions/vyvoj/m_files/fusion/milniky/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-milestones.cjs
- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu12-lawson
- fu13-ohrev

## Sazba ve zdrojové stránce

- $P_{\mathrm F}\ge P_{\mathrm H}$
- $P_{\mathrm F}$
- $P_{\mathrm H}$
- $P_{\mathrm{NET}}\ge 0$
- $P_{\mathrm{NET}}$
- $P_{\mathrm{ch}}\ge P_{\mathrm L}$
- $P_{\mathrm{ch}}$
- $P_{\mathrm L}$
- $U=3nV k_{\mathrm B}T$
- $\dot U=P_{\mathrm H}+0{,}2P_{\mathrm F}-P_{\mathrm L}$
- $P_{\mathrm L}=U/\tau_{\mathrm E}$
- $40\,\mathrm{keV}$
- $3000\,\mathrm{MW}$
- $0{,}2P_{\mathrm F}\ge P_{\mathrm L}$
- $Q=P_{\mathrm F}/P_{\mathrm H}$
- $\infty$
- $Q_{\mathrm B}=(1-\eta_{\mathrm{REC}})/(M_{\mathrm R}\eta_{\mathrm{REC}})$
- $\eta_{\mathrm{REC}}=\eta_{\mathrm{GR}}(1-f_{\mathrm{SC}})\eta_{\mathrm H}$
- $M_{\mathrm R}$
- $\eta_{\mathrm{GR}}$
- $f_{\mathrm{SC}}$
- $\eta_{\mathrm H}$
- $Q\ge Q_{\mathrm B}$
- $3\tau_{\mathrm E}$
- $0{,}1\,\%$
- $1\,\mathrm{MW}$
- $\partial\dot U/\partial U&lt;0$
- $P_\alpha=P_{\mathrm{ch}}\ge P_{\mathrm L}$
- $5\tau_{\mathrm E}$

## Statická nastavení vstupů

- `type="range" id="externalHeating" min="0" max="240" step="1" value="95"`
- `type="checkbox"`
- `type="range" id="density" min="0.55" max="1.2" step="0.01" value="0.85"`
- `type="range" id="confinement" min="0.6" max="3.5" step="0.05" value="1.65"`
- `type="range" id="grossEfficiency" min="20" max="50" step="1" value="40"`
- `type="range" id="beamEfficiency" min="20" max="85" step="1" value="60"`
- `type="range" id="waveEfficiency" min="20" max="85" step="1" value="60"`
- `type="range" id="ownShare" min="5" max="40" step="0.5" value="17.5"`
- `id="details" type="checkbox"`

## Odkazy stránky

- https://doi.org/10.1088/0029-5515/32/4/i07
- https://www.ansaldoenergia.com/fileadmin/Brochure/Review_2023/Steam_turbines_01.pdf
- https://www.ansaldoenergia.com/fileadmin/Brochure/AnsaldoEnergia-AirCooledturbogenerators-20220731.pdf

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/milniky/model.js — solve, reactivity, experiment, createAssessment

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Klíč k jaderné fúzi na Zemi: Lawsonovo kritérium https://www.youtube.com/watch?v=3qf_iuaxSL4

## Podrobný výklad ze společného dialogu stránky

- Posuvník nastavuje celkový výkon předaný plazmatu. V tomto modelu připadá 60 % na NBI a 40 % na vlnový ohřev. Elektrický příkon každého systému se získá dělením jeho výkonu příslušnou účinností. Symboly ⊙ a ⊗ označují toroidální proud. Ohmický ohřev je v řezu znázorněný samostatně a do této bilance se nezapočítává.
- Teplota je společná pro ionty a elektrony. V homogenním objemu 830 m³ je stejný počet iontů deuteria a tritia a stejná hustota elektronů jako celková hustota iontů. Vnitřní energie  $U=3nV k_{\mathrm B}T$  se mění podle  $\dot U=P_{\mathrm H}+0{,}2P_{\mathrm F}-P_{\mathrm L}$ , kde  $P_{\mathrm L}=U/\tau_{\mathrm E}$ . Vyšší hustotu znázorňuje více světlých bodů v levém řezu spolu s vnějším ohřevem. Pravý řez téhož plazmatu ukazuje samoohřev částicemi alfa a přenos energie neutrony do blanketu. Hustotu nastav před startem. Po startu zůstává zamčená i při pauze; odemkne ji Reset. Změna před startem přepočítá počáteční energii ze zvolené výchozí teploty a hustoty. Vývoj paliva, popela a prostorových profilů je zjednodušen.
- Fúzní výkon je součin objemu, hustot obou palivových složek, fúzní reaktivity pro Maxwellovo rozdělení rychlostí a energie 17,6 MeV na reakci. Aproximace Bosch–Hale platí od 0,2 do 100 keV. Pod dolní mezí je v modelu reaktivita nulová a na horní mezi se pokus zastaví. Bosch a Hale, Nuclear Fusion 32 (1992), rovnice (12) a tabulka VII.
- Upozornění na extrémní stav se zobrazí od  $40\,\mathrm{keV}$  nebo fúzního výkonu  $3000\,\mathrm{MW}$ . Jde pouze o didaktické prahy upozornění, nikoli fyzikální meze. Idealizovaný 0D model neřeší vyčerpávání paliva, hromadění helia ani úplný transport a stabilitu; vysoké výkony nejsou předpovědí reálného provozu.
- Oběh dostává neutronový výkon, přírůstek tepla v blanketu podle součinitele multiplikace 1,1 a ztráty plazmatu. Předpokládáme jejich úplné využití v tepelném okruhu bez prodlevy. Energie právě akumulovaná v plazmatu se do tepelného výkonu nepočítá. Čistý výkon sítě je hrubý výkon generátoru po odečtení příkonu ohřevu a ostatní vlastní spotřeby. V ustáleném stavu je změna vnitřní energie přibližně nulová. Otáčení soustrojí je názorně zpomalené.
- Vědecké vyrovnání nastává při  $P_{\mathrm F}\ge P_{\mathrm H}$ , inženýrské při  $P_{\mathrm{NET}}\ge 0$  a zapálení při  $0{,}2P_{\mathrm F}\ge P_{\mathrm L}$ . Kontrolky se vyhodnocují samostatně od fúzního výkonu 1 MW. Faktor  $Q=P_{\mathrm F}/P_{\mathrm H}$  není při nulovém jmenovateli definován. Údaj  $\infty$  je pouze formální limitou pro kladný fúzní výkon a externí ohřev blížící se k nule. Při vypnutém ohřevu matematická nerovnost vědeckého vyrovnání nadále platí, ale didakticky tento milník nehodnotíme.
- Pro ustálený stav platí  $Q_{\mathrm B}=(1-\eta_{\mathrm{REC}})/(M_{\mathrm R}\eta_{\mathrm{REC}})$ , kde  $\eta_{\mathrm{REC}}=\eta_{\mathrm{GR}}(1-f_{\mathrm{SC}})\eta_{\mathrm H}$ . Zde  $M_{\mathrm R}$  je faktor multiplikace výkonu reaktoru,  $\eta_{\mathrm{GR}}$  elektrická konverze,  $f_{\mathrm{SC}}$  podíl ostatní vlastní spotřeby a  $\eta_{\mathrm H}$  poměr tepla dodaného ohřevem k jeho elektrickému příkonu. Kladná dodávka při chladnutí může čerpat vnitřní energii a sama nedokazuje udržitelné vyrovnání.
- Časové ověření je doplněk tohoto modelu: „Ustálené vyrovnání“ vyžaduje nezáporný čistý výkon,  $Q\ge Q_{\mathrm B}$  a po dobu  $3\tau_{\mathrm E}$  odchylku tepelné bilance nejvýše  $0{,}1\,\%$  většího z výkonů ohřevu se samoohřevem a ztrát (nejméně  $1\,\mathrm{MW}$ ). Malá změna energie musí vyvolávat návrat k rovnováze:  $\partial\dot U/\partial U&lt;0$ . Jde o lokální tepelnou stabilitu při pevných parametrech, nikoli důkaz stability skutečného tokamaku.
- Zapálení stále znamená  $P_\alpha=P_{\mathrm{ch}}\ge P_{\mathrm L}$ . Po vypnutí ohřevu sleduj samostatnou zkoušku: podmínka musí nepřetržitě platit po  $5\tau_{\mathrm E}$ . „Udrženo po dobu zkoušky“ neznamená ustálení ani neomezenou udržitelnost. Pokles pod mez znamená neudržení; dosažení horní meze modelu nedovoluje závěr. Změna parametrů spouští nové časové ověření; pauza nepřidává čas.
- S. Entler a V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9, s. 181 a násl., kap. 12.6–12.7 a 12.9–12.11, s. 330–339, kap. 13.9–13.12, s. 366–373.
- Obrazové podklady pro podélné řezy soustrojí: Ansaldo Energia, Steam Turbines, řez MT10 a Air Cooled Turbogenerators. Proporce a počet zobrazených stupňů jsou výukové.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
