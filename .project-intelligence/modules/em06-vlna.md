# Anténa a elektromagnetická vlna

Od střídavého proudu v anténě k vyzařování a prostorové elektromagnetické vlně.

ID `em06-vlna` · skupina `electromagnetism`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Začněte před pohybem a zvolte Vznik ohybu. Porovnejte bílé siločáry s původním polem; zelený kruh vyznačuje čelo změny.
- Zvolte Vlna odchází. Vpravo sledujte magnetické pole, jeho znaménko a směr. Přepněte na dipólovou anténu nebo prostorový detail.

## Princip a omezení podle výkladu

- Vzdálené pole odpovídá dřívějšímu pohybu náboje. Změna se šíří konečnou rychlostí světla; siločáry nejsou hmotná vlákna.
- Model počítá retardované pole pohybujících se bodových nábojů. Neřeší impedanci ani rezonanci antény; prostorový detail je rovinné přiblížení.

## Vztah ve výkladu

\mathbf S=\frac{1}{\mu_0}\mathbf E\times\mathbf B

## Odborný podklad

Feynman, Leighton, Sands: The Feynman Lectures on Physics, I, kap. 28; II, kap. 20. Vlastní retardovaný bodový dipólový model; metodika v docs/EM-VLNA.md.

## Místa s odkazem na ID

- tools/build-visual-proposal.cjs
- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/druhy.cjs
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/electromagnetic-wave/index.html
- versions/vyvoj/m_files/electromagnetic-wave/style.css

## Stránka aparatury

- versions/vyvoj/m_files/electromagnetic-wave/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/electromagnetic-wave/app.js
- versions/vyvoj/m_files/electromagnetic-wave/field-gpu.js
- versions/vyvoj/m_files/electromagnetic-wave/field-renderer.js
- versions/vyvoj/m_files/electromagnetic-wave/lw-model.js
- versions/vyvoj/m_files/electromagnetic-wave/lw-renderer.js
- versions/vyvoj/m_files/electromagnetic-wave/model.js
- versions/vyvoj/m_files/electromagnetic-wave/style.css
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-module-guide.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em01-indukovane-napeti
- em03-silove-ucinky

## Sazba ve zdrojové stránce

- $\mathbf E$
- $\mathbf B$
- $\mathbf S$
- $t_{\mathrm r}+\frac{R(t_{\mathrm r})}{c}=t,\qquad c=299\,792\,458\,\mathrm{m\,s^{-1}}$
- $t$
- $t_{\mathrm r}$
- $R$
- $c$
- $c(t-t_0)$
- $\mathbf E=\frac{q}{4\pi\varepsilon_0}\left[\frac{(1-\beta^2)(\mathbf n-\mathbf{\beta})}{\kappa^3R^2}+\frac{\mathbf n\times[(\mathbf n-\mathbf{\beta})\times\dot{\mathbf{\beta}}]}{c\kappa^3R}\right]_{t_{\mathrm r}}$
- $\mathbf{\beta}=\mathbf v/c,\quad\kappa=1-\mathbf n\cdot\mathbf{\beta},\quad\mathbf B=\frac{1}{c}\mathbf n\times\mathbf E,\quad\mathbf S=\frac{1}{\mu_0}\mathbf E\times\mathbf B$
- $q$
- $\mathbf n$
- $\mathbf v$
- $\beta$
- $\varepsilon_0,\mu_0$
- $1/R$
- $t_0=4\,\mathrm{ns}$
- $14\,\mathrm{ns}$
- $0{,}32\lambda_0$
- $0{,}065\lambda_0$
- $|\mathbf E(t)-\mathbf E(0)|$
- $-B_y$
- $\lambda_0=c/f_0,\ f_0=100\,\mathrm{MHz}$
- $T_0=1/f_0$
- $\lambda_0$
- $E_*=|q|/(4\pi\varepsilon_0\lambda_0^2)$
- $2\cdot0{,}065\cdot(2\pi)^2$
- $B_*=E_*/c$
- $\ln(1+20|u|)$
- $-a_q/a_*$
- $a_*=c f_0$
- $a_*=0{,}065\lambda_0(2\pi f)^2$
- $\mathbf E/E_0$
- $c\mathbf B/E_0$
- $\mathbf E\times\mathbf B$

## Statická nastavení vstupů

- `id="frequency" type="range" min="60" max="140" step="5" value="100"`
- `type="checkbox" id="showE"`
- `type="checkbox" id="showB"`
- `type="checkbox" id="showS"`
- `id="baseline" type="checkbox"`
- `id="probe" type="range" min=".3" max="2.7" step=".01" value=".9"`
- `id="time" type="range" min="0" max="20" step=".01" value="2.4"`

## Odkazy stránky

- https://www.feynmanlectures.caltech.edu/II_21.html
- https://www.feynmanlectures.caltech.edu/II_20.html
- https://www.youtube.com/watch?v=zmusHqMUzTs

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/electromagnetic-wave/lw-model.js — smooth, motion, charges, retarded, section, field, reference
- versions/vyvoj/m_files/electromagnetic-wave/model.js — ramp, source, field, cross, wave, section

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Jak se k nám dostane energie ze Slunce? https://www.youtube.com/watch?v=zmusHqMUzTs

## Podrobný výklad ze společného dialogu stránky

- V bodě pozorování vidíte pole odpovídající dřívějšímu stavu náboje.  $t$  je čas pozorování,  $t_{\mathrm r}$  retardovaný čas,  $R$  vzdálenost bodu od náboje v tomto dřívějším čase a  $c$  rychlost světla. Zelené čelo rozběhu má poloměr  $c(t-t_0)$  a střed v počáteční poloze náboje. Po zastavení se obdobně šíří poslední změna z koncové polohy.
- Jde o Liénardovo–Wiechertovo pole každého předepsaného bodového náboje; příspěvky se sčítají až po výpočtu jejich vlastních retardovaných časů.  $q$  je náboj,  $\mathbf n$  jednotkový vektor od jeho retardované polohy k pozorovateli,  $\mathbf v$  rychlost,  $\beta$  její velikost dělená rychlostí světla a tečka časová derivace.  $\varepsilon_0,\mu_0$  jsou permitivita a permeabilita vakua. Druhý člen elektrického pole závisí na zrychlení a klesá jako  $1/R$ . Pole  $\mathbf B$  se počítá celé, včetně části od rovnoměrného pohybu; není nahrazeno pouhou značkou.
- Rozběh začíná v čase  $t_0=4\,\mathrm{ns}$ . Náboj se plynule přesune za  $14\,\mathrm{ns}$  a poté zůstane stát. Posun činí  $0{,}32\lambda_0$ . Kvintický průběh má na obou koncích nulovou rychlost i zrychlení. Rychlosti jsou záměrně vysoké pro názorný obraz, vždy menší než  $c$ . Nejde o typickou driftovou rychlost elektronů v kovové anténě.
- Krátký vlnový balík má buzení omezené na dvě periody: první periodu plynule nabíhá a druhou dobíhá. Již vyslané pole se poté šíří dál.
- Ve druhém pokusu dva efektivní balíky s opačnými náboji kmitají proti sobě; maximální výchylka jednoho je  $0{,}065\lambda_0$ . Nejde o proton a elektron prolétávající skutečným vodičem. V kovu se přesouvají elektrony a kladná mřížka zůstává na místě. Model znázorňuje proměnný dipólový moment; neřeší rozložení proudu v reálné anténě, její impedanci, rezonanci, ztráty ani napájecí vedení. Pohyb je předepsán a pole na něj zpětně nepůsobí. Bezprostřední okolí nábojů je vynechané.
- Výchozí levá mapa ukazuje velikost změny proti původnímu poli  $|\mathbf E(t)-\mathbf E(0)|$ . Bílé siločáry vždy sledují celé zvolené elektrické pole, nikoli jen tuto změnu. Lze zobrazit také velikost pole nebo podepsanou svislou složku. Vpravo je magnetická složka kolmá k řezu  $-B_y$ ; kladné znaménko zde znamená směr k pozorovateli. Výběr Jen vyzařovaná složka platí pro obě pole.
- Referenční délka je  $\lambda_0=c/f_0,\ f_0=100\,\mathrm{MHz}$ , časové měřítko  $T_0=1/f_0$ . U jednorázového pohybu není  $\lambda_0$  vlnovou délkou monochromatické vlny. Pole jsou normalizovaná: pro rozběh  $E_*=|q|/(4\pi\varepsilon_0\lambda_0^2)$ , pro dipól tato hodnota násobená  $2\cdot0{,}065\cdot(2\pi)^2$ ; v obou případech  $B_*=E_*/c$ . Absolutní náboj není zadaný v SI.
- Logaritmická stupnice používá  $\ln(1+20|u|)$  se zachováním znaménka podepsaných veličin; legenda uvádí původní normalizované hodnoty. Rozsah měníte ručně, nepřizpůsobuje se jednotlivým snímkům. Siločáry jsou okamžité tečné křivky; jejich hustota zde neměří tok a jejich sledování v čase není trajektorií částic. Graf porovnává normalizované pole sondy a zdrojový průběh  $-a_q/a_*$ ;  $a_*=c f_0$  pro rozběh a  $a_*=0{,}065\lambda_0(2\pi f)^2$  pro dipól.
- Jde o místní rovinné přiblížení vyzařovaného pulzu nebo vlny daleko od zdroje, se zanedbaným geometrickým zeslabováním. Křivky vyjadřují pole v různých místech v témže čase, ne dráhu částice. Elektrické a magnetické pole jsou kolmá; pro srovnatelnou délku vektorů se zobrazuje  $\mathbf E/E_0$  a  $c\mathbf B/E_0$ . Směr přenosu energie je dán  $\mathbf E\times\mathbf B$ . Počátek času a souřadnic je posunutý oproti skutečné vzdálené oblasti.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
