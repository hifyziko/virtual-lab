# Lawsonovo kritérium

Změř dobu chladnutí plazmatu a zjisti, jak hustota a teplota paliva ovlivňují podmínku zapálení.

ID `fu12-lawson` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Spusť chladnutí a porovnej oba průběhy. Pak pro každou hustotu nastav dobu udržení energie tak, aby výkon samoohřevu pokryl ztrátový výkon paliva, a zaznamenej mezní stav.
- Opakuj měření při různých teplotách. V grafu najdi nejmenší potřebný trojný součin hustoty paliva, teploty a doby udržení energie.

## Princip a omezení podle výkladu

- Doba udržení energie je poměr vnitřní energie paliva ke ztrátovému výkonu. Při konstantní době udržení energie zbývá po jedné takové době bez ohřevu přibližně 37 % původní energie.
- Model zapálení předpokládá homogenní směs stejného počtu jader deuteria a tritia a úplné předání energie částic alfa plazmatu.

## Vztah ve výkladu

\tau_{\mathrm E}=\frac{U}{P_{\mathrm L}}

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 1.8, rámeček 1.4, str. 27; kap. 12.2, rámeček 12.1, str. 327; kap. 12.4–12.5, str. 329 a kap. 12.7, str. 333–334.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/module-guide.css
- tools/module-guide.js
- tools/particle-library-navigation.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/lawson/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/lawson/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

- tools/test-fusion-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu01-reakce
- fu04-udrzeni

## Sazba ve zdrojové stránce

- $U\;[\mathrm{MJ}]$
- $P_{\mathrm L}\;[\mathrm{MW}]$
- $n_{\mathrm f}$
- $0{,}6\cdot10^{20}\,\mathrm{m}^{-3}$
- $T$
- $\tau_{\mathrm E}$
- $\tau_{\mathrm E}=\frac{U}{P_{\mathrm L}}$
- $0{,}6\times10^{20}\,\mathrm{m}^{-3}$
- $1{,}8\times10^{20}\,\mathrm{m}^{-3}$
- $6\,D\times6\,T$
- $18\,D\times18\,T$
- $(3n_D)\cdot(3n_T)=9n_Dn_T$
- ${}^2_1\mathrm H+{}^3_1\mathrm H\rightarrow {}^4_2\mathrm{He}+{}^1_0\mathrm n$
- $\propto T^2$
- $n_{\mathrm f}T\tau_{\mathrm E}$
- $T^2$
- $n_{\mathrm f}\tau_{\mathrm E}$
- $n_{\mathrm f}\,\tau_{\mathrm E}\approx\mathrm{konst.}\quad(T=\mathrm{konst.})$
- $n_{\mathrm f}T\tau_{\mathrm E}\;[10^{28}\,\mathrm K\,\mathrm s\,\mathrm m^{-3}]$
- $T\;[10^6\,\mathrm K]$
- $n_{\mathrm f}T\tau_{\mathrm E}\ge h(T)$
- $6$
- $10\,\mathrm{keV}$
- $4{,}45{\times}$
- $2{,}78{\times}$
- $20$
- $30\,\mathrm{keV}$
- $1{,}54{\times}$
- $2{,}25{\times}$
- $13{,}5\,\mathrm{keV}$
- $157\cdot10^6\,\mathrm K$
- $h(T)=\frac{12k_{\mathrm B}T^2}{E_{\alpha}\langle\sigma v\rangle(T)}$
- $k_{\mathrm B}$
- $E_{\alpha}$
- $U$
- $P_{\mathrm{ch}}$
- $P_{\mathrm L}$
- $P_{\mathrm{ch}}\ge P_{\mathrm L}$
- $n_{\mathrm f}=n_{\mathrm D}+n_{\mathrm T}$
- $14\,\mathrm{keV}$
- $T_{\mathrm i}=T_{\mathrm e}$
- $400\,\mathrm{m^3}$
- $U/\tau_{\mathrm E}$
- $k_{\mathrm B}T$
- $n_{\\mathrm f}\\tau_{\\mathrm E}=${fmt(q.n*q.tau/1e20,2)}\\cdot10^{20}\\,\\mathrm{s\\,m^{-3}}$

## Statická nastavení vstupů

- `id="coolP0" type="range" min="10" max="40" step="1" value="30"`
- `id="tau" type="range" min="0" max="1000" step="1" value="420"`

## Odkazy stránky

- https://doi.org/10.1088/0029-5515/32/4/I07
- https://doi.org/10.1063/5.0083990

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Klíč k jaderné fúzi na Zemi: Lawsonovo kritérium https://www.youtube.com/watch?v=3qf_iuaxSL4

## Podrobný výklad ze společného dialogu stránky

- Navazující pokus: Energetické milníky fúze. Sleduj, kdy elektrárna pokryje vlastní spotřebu a kdy plazma pokryje ztráty samoohřevem.
- Chladnutí plazmatu. V první záložce sleduj, jak rychle klesá vnitřní energie paliva  $U$  při dvou různých dobách udržení energie  $\tau_{\mathrm E}$ . V tomto úvodním pokusu je veškerý ohřev včetně samoohřevu nastaven na nulu a doba udržení energie je během každého měření konstantní.
- Mez zapálení. V záložkách „Proč součin?“ a „Teplotní závislost“ hledej nastavení, při kterém výkon samoohřevu částicemi alfa  $P_{\mathrm{ch}}$  právě pokryje ztrátový výkon paliva  $P_{\mathrm L}$ . Při rovnosti obou výkonů ležíš na mezi zapálení. Prodloužením doby udržení energie snížíš ztrátový výkon a splníš podmínku  $P_{\mathrm{ch}}\ge P_{\mathrm L}$  bez vnějšího ohřevu. Hustota paliva  $n_{\mathrm f}=n_{\mathrm D}+n_{\mathrm T}$  udává počet jader deuteria a tritia v jednotce objemu. V tomto pokusu značí  $T$  v grafu teplotu paliva v kelvinech. Kniha uvádí pro kritérium zapálení DT reakce minimum poblíž  $14\,\mathrm{keV}$  (rovnice 12.34–12.37).
- Výukový model. Předpokládáme homogenní DT plazma se stejným podílem deuteria a tritia, stejnou teplotou iontů a elektronů  $T_{\mathrm i}=T_{\mathrm e}$  a stálým objemem  $400\,\mathrm{m^3}$ . Při výpočtu meze zapálení předávají částice alfa plazmatu všechnu svou energii. Ztráty jsou modelovány pouze jako  $U/\tau_{\mathrm E}$ U/τₑ. Nezahrnujeme samostatné radiační ztráty, nečistoty ani provozní omezení tokamaku. Hledáme okamžitou hranici při zvolené teplotě, nikoli simulaci samovolného vývoje. Pokud výkon samoohřevu převyšuje ztráty, plazma by se bez regulace dále ohřívalo; není tím zaručen stabilní pracovní bod. Záblesky, víry a únikové světelné stopy v toru jsou názornou symbolickou vizualizací energetických dějů, nikoli kinetickým modelem nebo obrazem jednotlivých fotonů. Mikroskopický výřez zobrazuje pouze ilustrační počty částic a názorně zvýrazňuje možné kombinace D–T; nejde o skutečné srážkové trajektorie ani deterministickou předpověď reakcí.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
