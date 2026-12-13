# Magnetické přepojení a vznik ostrova

Od poruchy proudu přes přepojení magnetických ploch až k prostorovému ostrovu.

ID `fu08-ostrovy` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Nahoře sleduj rovnoběžné siločáry. Značka pod nimi ukazuje proud plazmatu do řezu. Vnes poruchu a porovnej původní a výsledný směr pole v P.
- V kroku Přepojení najdi ve výseči vlevo bod A. V horním zvětšení sleduj, kam z A vede průsečnice magnetické plochy před průchodem bodem X a po něm.

## Princip a omezení podle výkladu

- Před přepojením leží dvě větve stejné hladiny toku na opačných stranách rezonanční plochy. Při průchodu sedlovým bodem se změní jejich návaznost.
- Elektrické pole může místně urychlit elektrony podél prstence. Za sekundu pak průřezem projde více náboje a proud zesílí. Pokud změněné magnetické pole pohne plazmatem tak, že se rozdíl v proudu zvětší, porucha může dál růst.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.18, s. 171–172, rámeček 7.10 a kap. 7.19, s. 172–173. Vlastní názorný model helikálního toku.

## Místa s odkazem na ID

- tools/build-progressive-web.cjs
- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/fusion/islands/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/islands/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/islands/app.js
- versions/vyvoj/m_files/fusion/islands/context.js
- versions/vyvoj/m_files/fusion/islands/data.js
- versions/vyvoj/m_files/fusion/islands/layout.js
- versions/vyvoj/m_files/fusion/islands/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu04-udrzeni
- fu09-princip

## Sazba ve zdrojové stránce

- $4\,\times$
- $J_{z,0}^{*}$
- $x^{*}$
- $1{,}5$
- $\widetilde\psi(t)/\widetilde\psi(0)$
- $t^{*}$
- $x/a$
- $ky$
- $-\pi$
- $\pi$
- $3\pi$
- $m/n=2/1$
- $\xi=2\theta-\varphi$
- $\theta$
- $\varphi$
- $H=x^2/(2a)+p(0,t)\cos\xi$
- $H=|p(0,t)|$
- $\mathbf B=B_g\mathbf e_z+\mathbf e_z\times\nabla\psi,\qquad \mathbf v=\mathbf e_z\times\nabla\phi$
- $\psi_0=a\ln\cosh(x/a),\quad B_{y,0}=\tanh(x/a),\quad J_{z,0}^{*}=a^{-1}\operatorname{sech}^{2}(x/a)$
- $x$
- $y$
- $z$
- $B_g$
- $a$
- $\psi$
- $\phi$
- $\mathbf e_z$
- $\psi=\psi_0+p(x,t)\cos(ky),\quad\phi=f(x,t)\sin(ky),\quad L=\partial_x^2-k^2,\quad\omega=Lf$
- $\partial_t p=kB_{y,0}f+\eta Lp,\qquad\partial_t\omega=-k(B_{y,0}Lp-B_{y,0}''p)+\nu L\omega$
- $p$
- $f$
- $\omega$
- $k$
- $\eta$
- $\nu$
- $\Delta'a=2[(ka)^{-1}-ka],\qquad W\simeq4\sqrt{a|p(0,t)|}$
- $\Delta'\!>0$
- $W$
- $a=0{,}7$
- $a=2$
- $k=0{,}7,\ \eta=0{,}02,\ \nu=0{,}01$
- $W/a=0{,}12$

## Statická nastavení vstupů

- `id="time" type="range" min="0" max="1" value="0" step="0.001"`
- `id="speed" type="range" min="0.25" max="4" step="0.25" value="1"`
- `id="slice" type="range" min="0" max="360" value="35" step="1"`
- `id="surfaces" type="checkbox"`
- `id="island" type="checkbox"`
- `id="marks" type="checkbox"`
- `id="zoom" type="range" min="0.02" max="0.5" step="0.01" value="0.07"`
- `id="baseline" type="checkbox"`

## Odkazy stránky

- https://www.iter.org/sites/default/files/education/lecture_olivier_agullo.pdf
- https://doi.org/10.1017/S0022377822001088

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Horní schéma ukazuje neporušenou proudovou vrstvu. Kroužky s křížkem značí proud od pozorovatele. V hlavním detailu lze vypnout poruchu a porovnat pole při zachování času a měřítka. Šedé čárkované větve odpovídají téže pevné hodnotě tokové funkce v rovnováze; nejde o trajektorie částic. Záznam začíná malou nenulovou poruchou, tedy již malým ostrovem. Vznik počáteční poruchy tento výpočet neřeší.
- Vlevo je průsvitný plazmatický prstenec. Fialová oblast představuje magnetický ostrov, který se vine kolem celého toru. Tažením scénu otáčej, kolečkem přibližuj a posuvníkem měň polohu řezné roviny. Vpravo vidíš průnik stejné struktury s touto rovinou a pod ním místní detail přepojení. Všechny pohledy používají stejnou aktuální amplitudu vypočtené poruchy.
- Prostorový tvar je vlastní analytické zasazení místního modelu do toru pro ilustrativní mód  $m/n=2/1$ . Fáze je  $\xi=2\theta-\varphi$ , kde  $\theta$  je poloidální a  $\varphi$  toroidální úhel. Používáme přiblížení malého ostrova  $H=x^2/(2a)+p(0,t)\cos\xi$ ; jeho hranice má  $H=|p(0,t)|$ . Není to vypočtená toroidální rovnováha ani globální MHD simulace. Radiální šířka v prostoru a jeho řezu je zvětšená čtyřikrát; místní detail má samostatně popsané příčné zvětšení.
- Silná modrá kontura v detailu sleduje pevnou hodnotu tokové funkce: zpočátku má oddělené větve, později obepíná střed ostrova. Jde o konturu toku, nikoli totožnost hmotného vlákna. Zelené šipky vycházejí z vypočtené rychlosti; jejich délka se normalizuje pro každý snímek. V místním pohledu sledujeme příčnou složku vůči rezonanční šroubovici, nikoli celé pole.
- Proud plazmatem vytváří magnetické pole. V této ukázce má pole podél vrstvy na jejích protilehlých stranách opačný směr. Ve středu je proudová hustota nejvyšší. Malá porucha vychýlí siločáry a vyvolá proudění. U nestabilního rozložení se porucha a proudění vzájemně zesilují a čerpají volnou energii výchozí magnetické konfigurace.
- Elektrický odpor dovolí v úzké oblasti změnit propojení magnetického pole. Vzniká ostrov: kolem O-bodu obíhají uzavřené kontury, jeho hranice — separatrix — prochází X-body. Zobrazené opačné směry se týkají složky pole v řezu. Celkové pole obsahuje také silnou vodicí složku kolmo k obrazovce a v X-bodu nemusí být nulové. Siločáry nejsou hmotná vlákna.
- Samotný odpor ani nerovnoměrný proud nezaručují nestabilitu. V našem modelu rozhoduje také poměr tloušťky vrstvy a vlnové délky poruchy. V tokamaku se obdobný mechanismus odehrává u rezonančních magnetických ploch; tento místní rovinný výpočet není globální simulací tokamaku.
- $x$  je souřadnice napříč vrstvou,  $y$  podél ní a  $z$  podél vodicího pole  $B_g$ .  $a$  udává tloušťkové měřítko vrstvy.  $\psi$  je toková funkce,  $\phi$  proudová funkce rychlosti;  $\mathbf e_z$  je jednotkový vektor. Značka  $J_{z,0}^{*}$  označuje normalizovanou rovnovážnou proudovou hustotu. Základní rovnováha má vyrovnaný gradient magnetického a plazmatického tlaku.
- $p$  zde označuje amplitudu poruchy tokové funkce, nikoli tlak.  $f$  je amplituda proudové funkce rychlosti,  $\omega$  amplituda vířivosti,  $k$  vlnové číslo a čárky znamenají derivace podle  $x$ .  $\eta$  je normalizovaná magnetická difuzivita a  $\nu$  normalizovaná kinematická viskozita. První rovnice propojuje změnu pole s prouděním a difuzí; druhá popisuje odezvu proudění na magnetické síly a viskozitu.
- Pro neomezenou Harrisovu vrstvu značí  $\Delta'\!>0$  klasicky nestabilní tearing větev.  $W$  je přibližná plná šířka malého ostrova. Zde řešíme konečný interval s nulovými poruchami na hranicích; znaménko růstu je ověřené přímo integrací. Úzká vrstva má  $a=0{,}7$ , široká  $a=2$ , v obou případech  $k=0{,}7,\ \eta=0{,}02,\ \nu=0{,}01$ .
- Jde o vlastní didaktické zpracování linearizované nestlačitelné rezistivní redukované MHD. Počítáme vývoj poruchy a proudění, z nich kreslíme pole. Čas, délky a proud jsou normalizované, nikoli sekundy, metry a ampéry konkrétního tokamaku. Rovnováha je udržovaná; její pomalou rezistivní difuzi nepočítáme. Záznam růstu končí při  $W/a=0{,}12$ , aby neznázorňoval nelineární růst a saturaci, které tento model neřeší. Ani tento praktický limit není univerzální mez linearity; rozhoduje také tloušťka rezistivní vrstvy. Graf šířky je aproximace malého ostrova.
- Neoklasická ostrůvková nestabilita je další mechanismus: uvnitř existujícího ostrova se může vyhladit tlakový profil, oslabit bootstrap proud a ostrov dále růst. Tento výpočet neobsahuje transport tepla, bootstrap proud, ECCD ani disrupci. Vznik jednoho ostrova automaticky neznamená zánik plazmatu.
- S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.18, s. 171–172, rámeček 7.10; kap. 7.19, s. 172–173. Výpočetní doplněk: O. Agullo, Resistive MHD Stability Theory, ITER School 2017, snímky 16 a 20–28; H. Betar a kol., Microscopic scales of linear tearing modes, J. Plasma Phys. 88 (2022), rovinný model a lineární teorie.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
