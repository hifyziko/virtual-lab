# PMSM: proud, tok a moment

Proud v příčné ose přímo spolupracuje s tokem magnetů; podélná složka mění tokovou a napěťovou bilanci.

ID `sm09-pmsm-phasor` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte složky proudového vektoru a porovnejte tok, napětí a moment.
- Sledujte zvlášť magnetový a reluktanční příspěvek u různých rotorů.

## Princip a omezení podle výkladu

- Proud v příčné ose přímo spolupracuje s tokem magnetů; podélná složka mění tokovou a napěťovou bilanci.
- Reluktanční příspěvek závisí na rozdílu indukčností. Stejný směr proudu nemusí být optimální pro každý rotor a rychlost.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/pmsm-drive.html
- versions/vyvoj/m_files/Web/synchronous/pmsm-phasor.html
- versions/vyvoj/m_files/Web/synchronous/pmsm.js
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/pmsm-phasor.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm08-rotor-dq
- sm10-pmsm-drive

## Sazba ve zdrojové stránce

- $d$
- $q$
- $j$
- $i_d=-I\sin\varepsilon,\qquad i_q=I\cos\varepsilon$
- $\psi_d=\Psi_{\mathrm{PM}}+L_di_d,\qquad\psi_q=L_qi_q$
- $u_d=R_ai_d-\omega_e L_qi_q,\qquad u_q=R_ai_q+\omega_e(\Psi_{\mathrm{PM}}+L_di_d)$
- $M=\frac32p\left[\Psi_{\mathrm{PM}}i_q+(L_d-L_q)i_di_q\right],\qquad\omega_e=p\omega_m$
- $i_d^2+i_q^2\le I_{\max}^2,\qquad u_d^2+u_q^2\le U_{\max}^2,\qquad U_{\max}=U_{\mathrm{DC}}/\sqrt3$
- $J\frac{\mathrm d\omega_m}{\mathrm dt}=M-M_z-B\omega_m,\qquad P=M\omega_m$
- $i_d$
- $i_q$
- $60\,\mathrm{s}$
- $J\frac{\mathrm d\omega_m}{\mathrm dt}=M-M_z-B\omega_m$
- $e_\omega=\omega^*-\omega_m,\quad M_{\mathrm{PI}}=K_p e_\omega+x$
- $\dot x=K_i e_\omega+K_{\mathrm{aw}}(M-M_{\mathrm{PI}})$
- $i_d\to-\Psi_{\mathrm{PM}}/L_d,\quad i_q\to0,\quad\psi_d\to0,\quad\psi_q\to0$
- $M\to0,\quad P=M\omega_m\to\frac32I_c(U_{\max}-R_aI_c),\quad I_c=\Psi_{\mathrm{PM}}/L_d$
- $9000\,\mathrm{min}^{-1}$
- $5\,\mathrm{N\,m}$
- $J=0{,}5\,\mathrm{kg\,m^2}$
- $3000\,\mathrm{min}^{-1}$
- $B=0{,}002\,\mathrm{N\,m\,s}$

## Statická nastavení vstupů

- `id="controlA" type="range"`
- `id="controlB" type="range"`
- `id="runLimit" type="range"`
- `id="speed" type="range" min="0" max="9000" step="10" value="1000"`
- `id="runRamp" type="range"`
- `id="family" type="checkbox"`
- `id="iso" type="checkbox"`
- `id="optimal" type="checkbox"`
- `id="overview" type="checkbox"`
- `id="lock" type="checkbox"`
- `id="flux" type="checkbox"`
- `id="voltage" type="checkbox"`
- `id="param-${key}" type="range" min="${min}" max="${max}" step="${inc}" value="${key==='J'?J:key==='ramp'?ramp:s[key]}"`

## Odkazy stránky

- https://www.mathworks.com/help/mcb/ug/pmsm-characteristics-constraint-curves.html
- https://www.mathworks.com/help/mcb/gs/field-weakening-control-mtpa-pmsm.html
- https://help.plc.abb.com/Libraries/AB291/ABB%20-%20AC500/Use%20Cases/Motion/ABB_MachineryDriveInterface_AC500_Library/Drive-Control-Function-Blocks/MDI_TorqueControl.html

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Ilustrační parametry. Proudové a napěťové limity jsou amplitudy fázových veličin.
- Změna parametrů motoru připraví nový rozjezd. Žádaný moment, zátěž a mez otáček lze měnit i za běhu. Moment i napětí se ihned přepočítají.
- Volby zobrazení zůstávají zachované při přepínání pohledů.
- Osa rotoru  $d$  míří podél toku magnetů, osa  $q$  ji předbíhá. V rotorové komplexní rovině je kladná reálná osa nahoru a kladná imaginární doleva. Násobení  $j$  otáčí vektor proti směru hodinových ručiček. Zde není svislou referencí svorkové napětí.
- Používáme amplitudově invariantní Parkovu transformaci. Souřadnice jsou okamžité hodnoty prostorových vektorů; v ustáleném synchronním režimu jsou konstantní. Faktor momentu je proto tři poloviny počtu pólových dvojic. Pruhy patří komplexním vektorům, nikoli jejich skalárním souřadnicím. Napěťový polygon používá amplitudy, nikoli efektivní hodnoty.
- Proudová mapa pohonu používá souřadnice:  $i_d$  vodorovně doprava,  $i_q$  svisle nahoru. Jde o graf skalárních souřadnic, nikoli o orientaci komplexní roviny ve fázorovém modulu. Výchozí motorický výřez má při změně otáček pevné měřítko; volba Celé elipsy ukáže celé křivky s automatickým přizpůsobením. Zelený bod je aktuální proud. V rozjezdu čárkovaná čára zobrazuje pouze skutečně projeté body; v obou statických režimech ukazuje vypočtenou trajektorii při růstu otáček.
- MTPA: nejmenší proud pro požadovaný moment. Odbuzování: záporná podélná složka zmenšuje výsledný tok; při zachování momentu může celkový proud růst. MTPV: maximum momentu při napěťové mezi, pokud proudová mez již není aktivní. Křivka zobrazená v mapě je dosažitelná větev maxima pro zvolený měnič, včetně odporu.
- Režim „Požadovaný moment“ hledá nejmenší přípustný proud. Režim „Maximum pohonu“ hledá největší přípustný moment. Tyto trajektorie jsou různé. Při nepřípustném požadavku se moment omezí, nikoli proudový vektor prostě zkrátí.
- Náhled rozjezdu: graf momentu podle otáček zobrazuje maximum motoru, zátěž a čárkovaně zátěž včetně tření. Modrá čárkovaná dráha se po změně nastavení dopočítá stejným modelem jako rozjezd, ze současného stavu a s nezměněným nastavením. Modrý bod označuje ustálení; zelená stopa ukazuje skutečný průběh. Náhled zahrnuje rampy, regulátor a omezení a počítá nejvýše  $60\,\mathrm{s}$  dopředu. Konec časového horizontu ani pozastavení ukázky maxima nejsou označeny jako ustálený bod.
- Momentové řízení: zadáváte žádaný moment motoru, odděleně od momentu zátěže. Momentová rampa omezuje rychlost změny požadavku. Otáčky vyplývají z pohybové rovnice. Proudové a napěťové meze mohou omezit skutečný moment pod požadavek. Omezovač otáček při dosažení nastavené meze sníží moment; bod pak může opustit MTPV.
- Otáčkové řízení: otáčková rampa vytváří referenci pro PI regulátor. Jeho výstupem je momentový požadavek omezený nastaveným momentovým limitem i možnostmi měniče. Integrátor používá zpětné sledování skutečně dosaženého momentu proti zahlcení při omezení. Zátěž není automaticky přičítána k požadavku; působí na mechanickou část a regulátor reaguje na odchylku otáček.
- V momentovém režimu stejný PI regulátor tvoří horní omezovač otáček: dovolí nejvýše požadovaný moment a před mezí otáček jej sníží. Optimální proudové reference vznikají pro výsledný momentový požadavek. MTPV není volba obsluhy; je to dosažitelné maximum v části napěťově omezené oblasti. Při menším požadavku nemusí proud ležet na MTPV.
- Maximální obálka · ukázka: pouze tento výukový režim žádá vždy dostupné maximum a při dosažení cíle pozastaví animaci přímo na obálce. Nenahrazuje běžné momentové ani otáčkové řízení. Tlačítko Načíst ukázku MTPV připravuje tento režim.
- Model zachycuje motorický chod v kladném směru s ideálním sledováním proudových referencí. Nepočítá záporný brzdný moment ani reverzaci: při snížení otáček zpomaluje zátěž a tření. Neřeší elektrické přechodové děje proudových regulátorů, PWM, senzorless start, nasycení, teplotu ani demagnetizaci. PI regulátor je pro výuku naladěn podle nastavené setrvačnosti. Napěťová mez odpovídá lineární SVPWM.
- Mez odbuzení: při neomezeném růstu otáček a konečném napětí musí výsledná toková vazba směřovat k nule. Platí  $i_d\to-\Psi_{\mathrm{PM}}/L_d,\quad i_q\to0,\quad\psi_d\to0,\quad\psi_q\to0$ . Nezanikají magnety ani indukčnost; podélný statorový proud kompenzuje jejich tokovou vazbu. Kompenzační proud musí vyhovět proudové mezi a jeho odporový úbytek napěťové mezi. Samostatná záložka ukazuje tuto elektrickou limitu, nikoli fyzicky uskutečněný rozjezd do nekonečna.
- Podél obálky maximálního motorického momentu platí  $M\to0,\quad P=M\omega_m\to\frac32I_c(U_{\max}-R_aI_c),\quad I_c=\Psi_{\mathrm{PM}}/L_d$ , pokud je mez přípustná. Z nulové limity momentu tedy neplyne nulová limita výkonu. Reálné mechanické ztráty a zatížení ukončí rozjezd při konečných otáčkách.
- Tlačítko Načíst ukázku MTPV připraví výchozí IPMSM, režim Maximální obálka · ukázka k  $9000\,\mathrm{min}^{-1}$  a konstantní zátěž  $5\,\mathrm{N\,m}$ , setrvačnost  $J=0{,}5\,\mathrm{kg\,m^2}$ . Ukázku pak spusťte tlačítkem Spustit. Jde o skutečně spočítaný průchod oblastí MTPV, nikoli vynucené přesunutí proudu na křivku.
- Pro zjednodušenou napěťovou elipsu lze nastavit nulový odpor. Graf výkonu se vždy počítá z momentu a otáček, nemá předepsanou oblast konstantního výkonu. Zátěž ventilátoru je vztažena k  $3000\,\mathrm{min}^{-1}$ ; viskózní tření používá  $B=0{,}002\,\mathrm{N\,m\,s}$ .
- Odborné srovnání oblastí MTPA, odbuzování a MTPV.
- Řídicí struktura: FOC s MTPA a odbuzováním, momentový požadavek, rampa a mez rychlosti pohonu ABB.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
