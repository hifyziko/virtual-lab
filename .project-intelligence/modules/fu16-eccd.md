# ECCD – neindukční vlečení proudu

Obrať náklon mikrovlnného svazku a sleduj, které elektrony získají energii a kam poteče proud.

ID `fu16-eccd` · skupina `fusion`

[Ověřený rozbor implementace](../notes/fu16-eccd.md)

## Výukový pokus

- Porovnej kolmý vstup se dvěma opačnými náklony svazku.
- Časovým posuvníkem najdi okamžik největší proudové hustoty.

## Princip a omezení podle výkladu

- Při šikmém vstupu vybírá Dopplerův posun elektrony podle podélné rychlosti.
- Elektrony po ohřevu ztrácejí původní směr pomaleji. Jejich výsledný tok a elektrický proud mají opačný směr.

## Vztah ve výkladu

J_\parallel=-e n_{\mathrm e}\langle v_\parallel\rangle

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.5.1–9.5.3, s. 194–199, obr. 9.8–9.11.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/galerie.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/eccd/index.html
- versions/vyvoj/m_files/fusion/navigation/style.css

## Stránka aparatury

- versions/vyvoj/m_files/fusion/eccd/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/eccd/app.js
- versions/vyvoj/m_files/fusion/eccd/model.js
- versions/vyvoj/m_files/fusion/eccd/style.css
- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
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

- fu13-ohrev
- fu11-rekonexe
- fu17-rozptyl

## Sazba ve zdrojové stránce

- $0$
- $f'$
- $v_\parallel$
- $\psi=\omega t-k_\parallel z$
- $z=v_\parallel t$
- $w=(v_x+\mathrm i v_y)\exp(-\mathrm i\Omega_{\mathrm e}t)/v_{\mathrm{th}}$
- $\mathrm i^2=-1$
- $\mathrm dw/\mathrm ds=a\exp(\mathrm i\delta s)$
- $s=\Omega_{\mathrm e}t$
- $\delta=(\omega-k_\parallel v_\parallel-\Omega_{\mathrm e})/\Omega_{\mathrm e}$
- $a=eE_0/(m_{\mathrm e}\Omega_{\mathrm e}v_{\mathrm{th}})=0{,}006$
- $E_0\approx0{,}45\,\mathrm{MV/m}$
- $20T_{\mathrm{ce}}\approx179\,\mathrm{ps}$
- $T_{\mathrm{ce}}=1/f_{\mathrm{ce},0}$
- $r_{\mathrm L}=v_\perp/\Omega_{\mathrm e}$
- $W=m_{\mathrm e}(v_\parallel^2+v_\perp^2)/2$
- $\mathrm dW/\mathrm dt=-e\mathbf E\cdot\mathbf v$
- $\chi$
- $\mathbf{k}$
- $\mathbf{B}$
- $k_\parallel=k\cos\chi$
- $k=|\mathbf{k}|$
- $\omega-k_\parallel v_\parallel$
- $\omega-k_\parallel v_\parallel=\Omega_{\mathrm e}$
- $\omega=2\pi f$
- $\Omega_{\mathrm e}=eB/m_{\mathrm e}=2\pi f_{\mathrm{ce}}$
- $e$
- $m_{\mathrm e}$
- $B$
- $k_\parallel=0$
- $f_\parallel$
- $n_{\mathrm e}$
- $J_\parallel=-e\int v_\parallel f_\parallel\,\mathrm{d}v_\parallel=-e n_{\mathrm e}\langle v_\parallel\rangle$
- $k=\omega/c$
- $c$
- $T_{\mathrm e}=1\,\mathrm{keV}$
- $v_{\mathrm{th}}=\sqrt{2T_{\mathrm e}/m_{\mathrm e}}$
- $u=v_\parallel/v_{\mathrm{th}}$
- $F=f_\parallel v_{\mathrm{th}}/n_{\mathrm e}$
- $F$
- $M(u)=\exp(-u^2)/\sqrt{\pi}$
- $g(u)=0{,}6\exp[-(\Delta f/\sigma_f)^2/2]$
- $\Delta f=f-f_{\mathrm{ce},0}-k_\parallel v_\parallel/(2\pi)$
- $\sigma_f=1{,}5\,\mathrm{GHz}$
- $M g$
- $2T_{\mathrm e}$
- $+u$
- $-u$
- $\nu_{\mathrm c}=\nu_0(1+u^2)^{-3/2}$
- $\nu_{\mathrm h}=\nu_0(3+u^2)^{-3/2}$
- $\tau_0=1/\nu_0$
- $\nu_0$
- $t$
- $\delta F(u,t)=\tfrac12 M(u)[g(u)-g(-u)]\,[\exp(-\nu_{\mathrm h}t)-\exp(-\nu_{\mathrm c}t)].$
- $F=M+\delta F$
- $J_\parallel/J_0=-\int u F\,\mathrm du$
- $J_0=e n_{\mathrm e}v_{\mathrm{th}}$

## Statická nastavení vstupů

- `id="angle" type="range" min="50" max="130" value="65"`
- `id="frequency" type="range" min="100" max="124" step="0.5" value="115"`

## Odkazy stránky

- https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.45.720
- https://eprints.whiterose.ac.uk/id/eprint/197121/1/Brookman_2023_Nucl._Fusion_63_044001.pdf
- https://doi.org/10.1088/1741-4326/acaedc
- https://doi.org/10.1088/0029-5515/21/12/004
- https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.85.1242

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/eccd/model.js — experiment, current, distribution, populations, displacement, pulseState

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Pro průběžné buzení průměrujeme odezvu jednotlivého impulzu přes skupiny s exponenciálně rozděleným časem od ohřevu se střední hodnotou pěti srážkových časů. Grafy zobrazují ustálený stav pro aktuální nastavení. Dvacet gyračních period představuje dobu jednoho průchodu polem. Růžová stopa znázorňuje typické rozšíření tepla za uvedený střední čas.
- Zkus při šikmém svazku měnit frekvenci. Čárka v grafu energie sleduje rezonanční podélnou rychlost. V ocasu rozdělení je málo elektronů, u nulové rychlosti se zase žádný směr nezvýhodní. Tlačítko Naladit zvolí nejbližší dostupnou frekvenci pro rychlost o velikosti tepelné rychlosti ve směru podélné složky svazku. Jde o názorný pracovní bod. Při kolmém vstupu nastaví cyklotronní frekvenci; ohřev je pak směrově symetrický.
- V zobrazení Dopplerův posun letí elektrony v každém řádku za sebou stejnou podélnou rychlostí. Porovnej, jak často se u elektronů v různých řádcích objeví kroužek při průchodu vlnoplochy. Sloupec  $f'$  uvádí frekvenci vnímanou elektronem. Táhni za zářič a sleduj, jak se posouvá barevný pás. Jeho barva i výplň elektronů ukazují střední přírůstek kolmé energie po jednom průchodu svazkem. Značka na okraji pásu vyznačuje rezonanční rychlost, pokud leží v zobrazeném rozsahu. Při kolmém a naladěném svazku získávají v tomto modelu všechny zobrazené rychlosti stejně energie.
- V homogenním poli se složka  $v_\parallel$  zachovává. Uvažujeme kruhovou rezonanční složku pole s fází  $\psi=\omega t-k_\parallel z$ , kde  $z=v_\parallel t$ . Zanedbáváme magnetické pole vlny, změnu fáze přes gyrační kružnici a srážky během impulzu. Oba elektrony začínají v témže místě, elektrická síla je zpočátku rovnoběžná s jejich kolmou rychlostí.
- V soustavě rotující s gyrací rychlost zapíšeme jejími dvěma kolmými složkami jako  $w=(v_x+\mathrm i v_y)\exp(-\mathrm i\Omega_{\mathrm e}t)/v_{\mathrm{th}}$ , kde  $\mathrm i^2=-1$ . Lorentzova rovnice pak dává  $\mathrm dw/\mathrm ds=a\exp(\mathrm i\delta s)$ . Bezrozměrný čas je  $s=\Omega_{\mathrm e}t$  a rozladění  $\delta=(\omega-k_\parallel v_\parallel-\Omega_{\mathrm e})/\Omega_{\mathrm e}$ . Obdélníkový impulz trvá dvacet period, amplituda  $a=eE_0/(m_{\mathrm e}\Omega_{\mathrm e}v_{\mathrm{th}})=0{,}006$  je společná pro všechny elektrony. Zde odpovídá intenzitě pole  $E_0\approx0{,}45\,\mathrm{MV/m}$  a délce impulzu  $20T_{\mathrm{ce}}\approx179\,\mathrm{ps}$ , kde  $T_{\mathrm{ce}}=1/f_{\mathrm{ce},0}$ . Integrací síly získáme rychlost a z ní okamžitý Larmorův poloměr  $r_{\mathrm L}=v_\perp/\Omega_{\mathrm e}$  a kinetickou energii  $W=m_{\mathrm e}(v_\parallel^2+v_\perp^2)/2$ . Tečkovaná kružnice vyznačuje okamžitý poloměr. Práci koná elektrické pole podle  $\mathrm dW/\mathrm dt=-e\mathbf E\cdot\mathbf v$ .
- Graf vpravo nahoře průměruje přírůstek energie při jednom průchodu přes počáteční fáze gyrace. Proto závisí na kvadrátu změny kolmé rychlosti vyvolané vlnou.
- Spodní panely ukazují statistický Fischův–Boozerův model. Oba výpočty sdílejí Dopplerovu rezonanční podmínku. Pro soubor na prstenci používáme statistickou pravděpodobnost zásahu a předepsaný přírůstek kolmé energie. Značky vybraných elektronů patří stejným částicím i po opuštění svazku.
- ECCD (Electron Cyclotron Current Drive) využívá elektronovou cyklotronní rezonanci. Úhel  $\chi$  svírá vlnový vektor  $\mathbf{k}$  s magnetickým polem  $\mathbf{B}$ . Jeho podélná složka je  $k_\parallel=k\cos\chi$ , kde  $k=|\mathbf{k}|$ . Elektron s podélnou rychlostí  $v_\parallel$  vnímá vlivem Dopplerova posunu úhlovou frekvenci  $\omega-k_\parallel v_\parallel$ .
- Pro základní cyklotronní rezonanci v nerelativistickém přiblížení platí  $\omega-k_\parallel v_\parallel=\Omega_{\mathrm e}$ . Zde  $\omega=2\pi f$  a  $\Omega_{\mathrm e}=eB/m_{\mathrm e}=2\pi f_{\mathrm{ce}}$ . Veličiny  $e$  a  $m_{\mathrm e}$  jsou velikost náboje a hmotnost elektronu,  $B$  je velikost magnetické indukce. Při kolmém šíření je  $k_\parallel=0$  a Dopplerův výběr směru zaniká.
- Fischův-Boozerův mechanizmus využívá závislosti kolizní frekvence na rychlosti. Vlna zvětší hlavně kolmou energii vybraných elektronů. Tyto elektrony pak při coulombovských srážkách pomaleji ztrácejí původní směr. V rozdělení průchozích elektronů vzniká během relaxace směrová asymetrie. Při podélné distribuční funkci  $f_\parallel$  a hustotě elektronů  $n_{\mathrm e}$  platí  $J_\parallel=-e\int v_\parallel f_\parallel\,\mathrm{d}v_\parallel=-e n_{\mathrm e}\langle v_\parallel\rangle$ . Závorky značí střední rychlost elektronů.
- Místním vlečením proudu lze cíleně změnit proud v magnetickém ostrovu. Na tokamaku ASDEX Upgrade se tak podařilo potlačit neoklasickou trhací nestabilitu. Při záchytu části původně průchozích elektronů na banánové trajektorie může vzniknout i opačný příspěvek k proudu, který popisuje Ohkawův mechanizmus.
- Používáme  $k=\omega/c$ , kde  $c$  je rychlost světla ve vakuu. Teplota elektronů v energetických jednotkách je  $T_{\mathrm e}=1\,\mathrm{keV}$ . Pro porovnání zavádíme  $v_{\mathrm{th}}=\sqrt{2T_{\mathrm e}/m_{\mathrm e}}$ ,  $u=v_\parallel/v_{\mathrm{th}}$  a  $F=f_\parallel v_{\mathrm{th}}/n_{\mathrm e}$ . Plocha pod křivkou  $F$  je jedna. Rovnovážné rozdělení je  $M(u)=\exp(-u^2)/\sqrt{\pi}$ .
- Impulz zasáhne podíl  $g(u)=0{,}6\exp[-(\Delta f/\sigma_f)^2/2]$  elektronů v každé rychlostní skupině. Rozladění je  $\Delta f=f-f_{\mathrm{ce},0}-k_\parallel v_\parallel/(2\pi)$ . Zvolená šířka  $\sigma_f=1{,}5\,\mathrm{GHz}$  představuje konečnou šířku rezonanční oblasti. Plocha pod křivkou  $M g$  udává podíl zasažených elektronů. Každý z nich získá stejný přírůstek kolmé energie  $2T_{\mathrm e}$ .
- Úhlový rozptyl nahradíme výměnou mezi skupinami  $+u$  a  $-u$ . Jejich rozdíl klesá exponenciálně. Bez ohřevu použijeme rychlost relaxace  $\nu_{\mathrm c}=\nu_0(1+u^2)^{-3/2}$ , po ohřevu  $\nu_{\mathrm h}=\nu_0(3+u^2)^{-3/2}$ . Jednotkou času je  $\tau_0=1/\nu_0$ , kde  $\nu_0$  je vztažná kolizní frekvence. V čase  $t$  po impulzu pak platí
- Po impulzu platí  $F=M+\delta F$ . Z prvního momentu určíme  $J_\parallel/J_0=-\int u F\,\mathrm du$ , kde  $J_0=e n_{\mathrm e}v_{\mathrm{th}}$ . Bezprostředně po impulzu obě skupiny dohromady zachovávají původní podélné rozdělení. Během relaxace vznikne proud a po odeznění poruchy postupně zaniká. Trvalé vlečení vyžaduje opakované nebo souvislé působení vlny.
- Výpočet popisuje místní odezvu průchozích elektronů při pevném poli. Zanedbává lom a útlum svazku, relativistický posuv rezonance, přímý přenos podélné hybnosti vlny a záchyt elektronů. Absolutní proud celým plazmatem a účinnost vlečení by vyžadovaly prostorový a kinetický výpočet.
- Vpravo od prstence sleduj zásah. Náklon zářiče určuje, kde osa svazku protne okraj plazmatu. Od tohoto místa roste rozšíření způsobené rozptylem s uraženou vzdáleností. Počáteční šířka, přirozená rozbíhavost a koeficient rozptylu jsou pevně zvolené. Model počítá obálku svazku v hladkém prstenci a jednotlivé fluktuace hustoty neřeší.
- Barva elektronů zachycuje jejich původní směr při ohřevu. Během impulzu roste kolmá energie a celkový podélný proud zůstává nulový. Po impulzu porovnej, jak rychle se vyrovnávají směry ohřáté skupiny a zbytku plazmatu. Vyzkoušej kolmý svazek při cyklotronní frekvenci. Oba směry pak získají stejný ohřev a proud zůstane nulový i při srážkách.
- V prstenci označuje růžová stopa zvýšení elektronové teploty. Při průběžném ohřevu zobrazuje typickou stopu rozšířenou podél magnetických ploch a pomaleji napříč nimi. Jde o názornou lokální aproximaci difuze s pevně zvolenými koeficienty. Barva vyjadřuje relativní oteplení. Rychlost šíření není kalibrována pro konkrétní tokamak. Výpočet proudu probíhá samostatně.
- Graf profilů navazuje na obr. 9.11 v kap. 9.5.2, s. 198–199. Obě rozdělení jsou vztažena k maximu rovnovážné křivky. Tvar červené křivky určuje místní model krátkého impulzu.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
