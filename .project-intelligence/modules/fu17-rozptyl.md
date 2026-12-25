# Coulombovský rozptyl a kolizní relaxace

Porovnej průlety elektronů kolem deuteronu a sleduj jejich odklon, brzdné záření a vyzářenou energii.

ID `fu17-rozptyl` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Posuvníkem změň rychlost druhého elektronu a porovnej oba odklony při průletu.
- Přepni na Více setkání a časovým posuvníkem sleduj směry obou skupin.

## Princip a omezení podle výkladu

- U rychlejšího elektronu síla působí kratší dobu a mění směr větší počáteční hybnosti.
- Při mnoha slabých setkáních se náhodné odchylky částečně ruší.

## Vztah ve výkladu

\nu_{\mathrm D}\propto v^{-3}

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.5.2, s. 195–199, zejména s. 198 a obr. 9.11.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/scattering/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/scattering/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/nuclear-shader.js
- versions/vyvoj/m_files/fusion/particles/nucleus-view.js
- versions/vyvoj/m_files/fusion/particles/style.js
- versions/vyvoj/m_files/fusion/plasma/field-view.js
- versions/vyvoj/m_files/fusion/scattering/app.js
- versions/vyvoj/m_files/fusion/scattering/model.js
- versions/vyvoj/m_files/fusion/scattering/style.css

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu16-eccd
- fu03-drift

## Sazba ve zdrojové stránce

- $v_0$
- $|\mathbf S_{\mathrm{rad}}|$
- $\mathrm e^-$
- $\mathrm D^+$
- $\mathbf F$
- $\mathbf p$
- $|\Delta p_\perp|$
- $\mathbf p_{\text{vst}}$
- $\Delta\mathbf p_\perp$
- $\mathbf p_{\text{výsl}}$
- $|\Delta p_\perp|\propto v^{-1}$
- $\Delta\theta\approx|\Delta p_\perp|/p\propto v^{-2}$
- $\nu_{\mathrm D}\propto v^{-3}$
- $100\,\%$
- $t_{\mathrm e}=t-R/c$
- $R$
- $c=8v_0$
- $c$
- $\mathbf r$
- $r=|\mathbf r|$
- $\mathbf v$
- $\mathbf p=m_{\mathrm e}\mathbf v$
- $\mathbf F=m_{\mathrm e}\mathrm d\mathbf v/\mathrm dt=-\kappa\mathbf r/r^3$
- $m_{\mathrm e}$
- $\kappa=|q_{\mathrm i}q_{\mathrm e}|/(4\pi\varepsilon_0)$
- $v_0,\ t_0=\ell_0/v_0,\ p_0=m_{\mathrm e}v_0$
- $\ell_0$
- $b=1{,}45\,\ell_0$
- $|x|\le2\,\ell_0$
- $x$
- $v^{-1}$
- $\Delta p_\perp$
- $p=m_{\mathrm e}v$
- $t$
- $N\propto vt$
- $\theta_{\text{typ}}\sim\sqrt N\,\Delta\theta\propto\sqrt t\,v^{-3/2}$
- $t_{\text{rel}}\propto v^3$
- $\nu_{\mathrm D}\sim1/t_{\text{rel}}\propto v^{-3}$

## Statická nastavení vstupů

- `id="speed" type="range" min="1.2" max="2.4" step="0.1" value="1.8"`
- `id="coulomb-layer" type="checkbox"`
- `id="time" type="range" min="0" step="0.025" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/scattering/model.js — acceleration, derivative, advance, integrate, at, encounters, radiationAt, radiationHistory

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Zapni tlačítko Brzdné záření a vystřel oba elektrony. Sleduj mapu za elektronem i před ním. Výraznější část impulsu se šíří od místa, kde se dráha stáčí nejsilněji. V obou scénách má stejná barva stejný význam. Posuvníkem vrať čas k průletu kolem iontu.
- Jantarová mapa ukazuje velikost Poyntingova vektoru radiačního pole  $|\mathbf S_{\mathrm{rad}}|$  v rovině průletu. Tato velikost je úměrná druhé mocnině radiačního pole. Tmavší barva znamená více energie procházející jednotkovou plochou za jednotku času. Obě scény mají společnou logaritmickou barevnou stupnici. Číselné značky udávají relativní jednotky modelu. Od poslední značky zůstává barva sytá. Vpravo sleduješ výkon a energii vyzářenou do všech směrů.
- Výpočet používá radiační člen Liénardova–Wiechertova pole záporného náboje na vypočtené dráze. Každý bod mapy ukazuje účinek zrychlení v čase emise  $t_{\mathrm e}=t-R/c$ , kde  $R$  je vzdálenost od tehdejší polohy elektronu. Pro názornost je rychlost šíření  $c=8v_0$ . Sledujeme záření během zobrazeného průletu. Elektrické pole nehybného iontu určuje dráhu elektronu. Zpětný účinek záření na pohyb zanedbáváme.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 8.2, s. 175–176. Prostorová mapa je rozšířením výukového modelu.
- Elektrostatické pole ukazují siločáry se směrovými šipkami. Vycházejí z kladného deuteronu a míří k zápornému elektronu podle okamžitých poloh obou částic. Jde o kvazistatickou Coulombovu složku pro srovnání s šířícím se zářením.
- Dolní graf sčítá vyzářenou energii od výstřelu. Údaje pod grafem porovnávají energii vyzářenou do všech směrů za jeden celý průlet. Horní graf vyjadřuje výkon vzhledem k maximu pomalejšího elektronu. U energie je celý průlet pomalejšího elektronu reference  $100\,\%$ . Energie je časový integrál výkonu. Při malé rychlosti je výkon úměrný druhé mocnině zrychlení. Rovnoměrný přímočarý pohyb záření nevyvolá. Při stejném dopadovém parametru mění rychlost dobu působení síly i dráhu elektronu. Pro energii na zobrazené dráze počítáme Liénardův výkon s týmž  $c$  jako v mapě.
- Poloha elektronu vůči iontu je  $\mathbf r$ , vzdálenost  $r=|\mathbf r|$ , rychlost  $\mathbf v$  a hybnost  $\mathbf p=m_{\mathrm e}\mathbf v$ . Sílu určuje  $\mathbf F=m_{\mathrm e}\mathrm d\mathbf v/\mathrm dt=-\kappa\mathbf r/r^3$ . Hmotnost elektronu je  $m_{\mathrm e}$  a kladná konstanta  $\kappa=|q_{\mathrm i}q_{\mathrm e}|/(4\pi\varepsilon_0)$  závisí na nábojích iontu a elektronu a permitivitě vakua.
- Rychlost, čas a hybnost jsou v jednotkách  $v_0,\ t_0=\ell_0/v_0,\ p_0=m_{\mathrm e}v_0$ , kde  $\ell_0$  je zvolená jednotka délky. Počáteční dopadový parametr je  $b=1{,}45\,\ell_0$  a čas u iontu měříme v pásmu  $|x|\le2\,\ell_0$ , kde  $x$  je podélná poloha. Odklon je okamžitý úhel vůči vstupnímu směru. Výsledná hodnota se odečítá v konečné vzdálenosti. Vlastní názorný model počítá dráhu u nehybného iontu v rovině, bez pohybu iontu, magnetického pole a stínění.
- Při malém odklonu je síla podél téměř stejné dráhy podobná, ale působí po dobu úměrnou  $v^{-1}$ . Proto  $|\Delta p_\perp|\propto v^{-1}$ , kde  $\Delta p_\perp$  je změna hybnosti kolmo ke vstupnímu směru. Zároveň je počáteční dopředná hybnost  $p=m_{\mathrm e}v$  větší. Dohromady dostaneš  $\Delta\theta\approx|\Delta p_\perp|/p\propto v^{-2}$ . V grafu skládání se oběma vektorům přičítá stejný příčný impuls z pomalejšího průletu.
- Za čas  $t$  míjí elektron  $N\propto vt$  iontů. Nezávislé malé odchylky se střídají na obě strany, proto typický výsledný odklon roste jako  $\theta_{\text{typ}}\sim\sqrt N\,\Delta\theta\propto\sqrt t\,v^{-3/2}$ . Pro stejný typický odklon tedy potřebuješ dobu  $t_{\text{rel}}\propto v^3$ . Frekvence rozptylu směru  $\nu_{\mathrm D}\sim1/t_{\text{rel}}\propto v^{-3}$  udává rychlost ztráty původního směru. V názorném statistickém modelu mají rychlé testovací elektrony stejné rozmezí dopadových parametrů. Přesné koeficienty závisejí také na Coulombově logaritmu a na rozdělení rychlostí pozadí.
- Při ECCD zvýší mikrovlny hlavně kolmou složku rychlosti vybraných elektronů. Rychlejší elektrony si déle zachovávají původní směr a přispívají ke vzniku proudu Fischovým–Boozerovým mechanizmem.
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.5.2, s. 195–199, zejména s. 198 a obr. 9.11.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
