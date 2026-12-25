# Dynamická stabilita synchronního generátoru

Při prvním pohybu vpřed značí oranžová plocha přebytek příkonu a zelená přebytek elektrického výkonu. Bez klece se obě při prvním obratu rovnají.

ID `09-synchronni` · skupina `neurčeno`

[Ověřený rozbor implementace](../notes/09-synchronni.md)

## Výukový pokus

- Zvolte Bod A. Otevřete Výklad ploch a stiskněte Porovnat obě plochy. Kliknutím na oranžovou a zelenou kartu postupně zvýrazněte jejich příspěvky.
- Zopakujte skok a sledujte, proč rotor pokračuje vpřed i po vyrovnání výkonů. Co odebere z energie kývání tlumicí klec?

## Princip a omezení podle výkladu

- Při prvním pohybu vpřed značí oranžová plocha přebytek příkonu a zelená přebytek elektrického výkonu. Bez klece se obě při prvním obratu rovnají.
- Modrá křivka se mění s budicím proudem. Po ustálení opět splývá se statickou. Nový pracovní bod leží při větším úhlu.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/stability-host.cjs
- versions/vyvoj/m_files/Web/unify-module-presentation.cjs
- versions/vyvoj/m_files/Web/winding-window-layout.css

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/stability.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm03-torque
- sm12-synchronizing

## Sazba ve zdrojové stránce

- $P_1/S_{\mathrm N}$
- $\Delta P/S_{\mathrm N}$
- $H$
- $k$
- $D$
- $100\,\%$
- $S_1$
- $S_2$
- $t=1\,\mathrm{s}$
- $f=60\,\mathrm{Hz},\quad p=1$
- $0{,}50$
- $0{,}60$
- $59{,}26^\circ$
- $80{,}54^\circ$
- $1{,}00$
- $1{,}02$
- $75{,}25^\circ$
- $82{,}87^\circ$
- $\beta_1=47{,}24^\circ$
- $P_1=0{,}50\,S_{\mathrm N}$
- $119{,}7\,\%$
- $62{,}21^\circ$
- $\beta_{\max,1}$
- $0{,}6724$
- $0{,}8050$
- $0{,}6974$
- $1{,}0416$
- $1{,}0704$
- $0{,}001\,S_{\mathrm N}$
- $0{,}64$
- $120\,\%$
- $55{,}56^\circ$
- $63{,}81^\circ$
- $t=0$
- $t=1\,\mathrm s$
- $0{,}40$
- $93^\circ$
- $0{,}672\,S_{\mathrm N}$
- $0{,}90\,S_{\mathrm N}$
- $7{,}83\,\mathrm s$
- $0^\circ$
- $360^\circ$
- $X_{\mathrm e}$
- $1$
- $\beta$
- $U_{\mathrm a}$
- $U_{\mathrm a}/U_{\mathrm N}=1$
- $S_{\mathrm N}$
- $U_{\mathrm N}$
- $p_{\mathrm m}$
- $p_1=P_1/S_{\mathrm N}$
- $p_2=p_1+\Delta P/S_{\mathrm N}$
- $p_{\mathrm e}=P_{\mathrm e}/S_{\mathrm N}$
- $X_d=1{,}60,\quad X_q=1{,}55,\quad X'_d=0{,}32,\quad X_{\mathrm e}=0{,}40$
- $X_{d\Sigma}=X_d+X_{\mathrm e}=2,\quad X_{q\Sigma}=X_q+X_{\mathrm e}=1{,}95,\quad X'_{d\Sigma}=X'_d+X_{\mathrm e}=0{,}72$
- $X_d$
- $X_q$
- $X'_d$
- $\sin 2\beta$
- $u_{\mathrm{ib,A}}=U_{\mathrm{ib,A}}/U_{\mathrm N}\doteq 1{,}34455$
- $154{,}92\,\%$
- $i_{\mathrm b}=\frac{I_{\mathrm b}}{I_{\mathrm{b,A}}},\qquad k=i_{\mathrm b}(0),\qquad \frac{\Delta I_{\mathrm b}}{I_{\mathrm{b,A}}}=i_{\mathrm b}-k$
- $i_{\mathrm b}=k$
- $p_{\text{stat}}(\beta)=\left[\frac{k u_{\mathrm{ib,A}}}{X_{d\Sigma}}+\left(\frac{1}{X_{q\Sigma}}-\frac{1}{X_{d\Sigma}}\right)\cos\beta\right]\sin\beta$
- $e'_q$
- $T'_{d0}=6\,\mathrm s$
- $r=\frac{X'_{d\Sigma}}{X_{d\Sigma}}=0{,}36,\qquad e'_q=r u_{\mathrm{ib,A}}i_{\mathrm b}+(1-r)\cos\beta$
- $T'_{d0}\frac{\mathrm d e'_q}{\mathrm dt}=u_{\mathrm{ib,A}}(k-i_{\mathrm b})$
- $p_{\mathrm e}(\beta,e'_q)=\left[\frac{e'_q}{X'_{d\Sigma}}+\left(\frac{1}{X_{q\Sigma}}-\frac{1}{X'_{d\Sigma}}\right)\cos\beta\right]\sin\beta$
- $i_{\mathrm b}$
- $t$
- $\alpha$
- $p_I(\alpha,t)=p_{\text{stat}}(\alpha)+\frac{u_{\mathrm{ib,A}}}{X_{d\Sigma}}\bigl(i_{\mathrm b}(t)-k\bigr)\sin\alpha$
- $\alpha=\beta(t)$
- $\dot e'_q=0$
- $\omega_r$
- $\omega_s$
- $f=60\,\mathrm{Hz}$
- $n_s=3600\,\mathrm{min}^{-1}$
- $\omega_s=2\pi f,\qquad v=\frac{\omega_r-\omega_s}{\omega_s}=\frac{\Delta n}{n_s},\qquad \dot\beta=\omega_s v$
- $2H\dot v=p_{\mathrm m}-p_{\mathrm e}-Dv,\qquad H=\frac{J\omega_s^2}{2S_{\mathrm N}}$
- $J$
- $Dv$
- $p_{\mathrm e}+Dv\gt p_2$
- $\beta_P$
- $\beta=\pi$
- $(x)_+=\max(x,0)$
- $S_1=\int(p_2-p_{\mathrm e})_+\,\mathrm d\beta,\qquad S_2=\int(p_{\mathrm e}-p_2)_+\,\mathrm d\beta$
- $S_D=\int Dv\,\mathrm d\beta,\qquad S_1-S_2-S_D=H\omega_s v^2$
- $E_{\text{k,rel}}=\frac12 J(\omega_r-\omega_s)^2=\frac{S_{\mathrm N}}{\omega_s}(S_1-S_2-S_D)$
- $S_1=S_2$
- $S_1=S_2+S_D$
- $\beta_2$
- $\beta_u$
- $\beta_1$
- $S_1=\int_{\beta_1}^{\beta_2}(p_2-p_{\text{stat}})\,\mathrm d\beta,\qquad S_{2,\max}=\int_{\beta_2}^{\beta_u}(p_{\text{stat}}-p_2)\,\mathrm d\beta$
- $S_1\lt S_{2,\max}$
- $S_1\doteq 0{,}0256$
- $S_{2,\max}\doteq 0{,}0134$
- $H=5\,\mathrm s$
- $D=0$
- $0{,}9346$
- $0{,}4554$
- $1{,}1060$
- $0{,}2924$
- $D=20$
- $120\,\mathrm s$
- $12\,\mathrm s$
- $|\beta-\beta_2|\lt 0{,}001\,\mathrm{rad}$
- $|v|\lt 0{,}00004$
- $|i_{\mathrm b}-k|\lt 0{,}001$

## Statická nastavení vstupů

- `id="p1" type="range" min=".05" max=".67" step=".01" value=".50"`
- `id="dp" type="range" min="0" max=".8" step=".001" value=".100"`
- `id="H" type="range" min="1" max="10" step=".5" value="5"`
- `id="k" type="range" min=".5" max="2" step="any" value="1"`
- `id="damper" type="checkbox"`
- `id="D" type="range" min="0" max="40" step="1" value="20"`
- `id="induction" type="checkbox"`
- `id="slow" type="checkbox"`
- `id="time" type="range" min="0" max="12" step=".001" value="0"`

## Odkazy stránky

- https://wprcarchives.org/wp-content/uploads/2024/07/Normann-Fischer_Tutorial_NF-GB-SS_20080911.pdf#page=7
- https://docente.ifsc.edu.br/klunger.beck/energia/extra/livros/%5BPadiyar%2C_K._R.%5D_Power_System_Dynamics_Stability_%28BookZZ.org%29.pdf#page=249
- https://intra.kth.se/polopoly_fs/1.1283027.1696246838%21/Power%20System%20Stability%20-%20Compendium.pdf#page=40
- https://sites.ecse.rpi.edu/~vanfrl/documents/mscthesis/2013_Joan_MSc_Thesis.pdf#page=29
- https://web.ecs.baylor.edu/faculty/lee/ELC4340/Lecture%20note/Chapter%2011_GSO%206th%20Edition.pdf#page=30

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Zvolte Bod A a podívejte se na šrafování ještě před spuštěním. Oranžová část sahá od výchozího bodu k prvnímu průsečíku s novou přímkou příkonu. Zelená část ukazuje prostor pro brzdění až ke druhému průsečíku. Přerušovaná svislice s trojúhelníkem naznačuje, kde se rotor v simulaci poprvé obrátí. Při prokluzu bez prvního obratu svislice chybí.
- Šrafování vymezuje plochy mezi modrou křivkou a novým příkonem při právě odečteném budicím proudu. Se zapnutou Dynamikou buzení se proud mění a s ním se posouvají i průsečíky. Zelené šrafování tak ukazuje, kde by stroj mohl brzdit, kdyby si tento proud udržel. Skutečně získanou a odevzdanou energii sledujte podle plné výplně podél fialové dráhy. Příspěvek klece se počítá samostatně.
- Stiskněte Provést skok. První sekundu běží stroj ustáleně. Potom se zvýší mechanický příkon. Sledujte, jak za bodem přibývá oranžová plocha. Kdy začne přibývat zelená? Porovnejte plně vybarvenou část při obratu s celou šrafovanou plochou. Všímejte si také modré křivky, která se mění s budicím proudem.
- V rozsahu 0–180° vidíte celou kladnou půlvlnu. Tlačítkem Detail zvětšíte okolí prvního výkyvu bez změny času. Tlačítko Přehled vás vrátí zpět. Přepněte Dynamiku buzení. Měřítko zůstává stejné, takže můžete přímo porovnat polohu bodu i velikost obou ploch.
- Při přehrávání se obě plochy po prvním obratu zachovají. Chcete-li si celý první výkyv prohlédnout předem, otevřete Výklad ploch. Klikněte na oranžovou a potom na zelenou kartu. Tlačítko Porovnat obě plochy zvýrazní obě současně. Čísla a proužky pod legendou ve výkladu porovnávají celkové velikosti ploch. Po návratu k rotoru opět odpovídají právě přehrané části prvního výkyvu.
- Oranžová plocha  $S_1$  vzniká od skoku příkonu do prvního vyrovnání výkonů. Hřídel dodává více energie, než generátor předává síti. Rotor předbíhá synchronní pole. V místě, kde se výkony vyrovnají, má rotor bez tlumicí klece největší odchylku otáček. Setrvačností pokračuje dál.
- Zelená plocha  $S_2$  odpovídá úseku, na kterém generátor předává do sítě větší výkon, než přijímá na hřídeli. Rozdíl kryje z energie kývání. Při prvním obratu bez klece se obě plochy rovnají a rotor má znovu synchronní otáčky. S klecí část energie odebere tlumení. Jestliže elektrický výkon příkon vůbec nepřevýší, zelená plocha nevznikne.
- Stiskněte Opakovat skok. Svislá úsečka od pracovního bodu k červené přímce udává rozdíl výkonů. Sledujte, jak se zkracuje, při průchodu mezi oběma plochami zmizí a pak se objeví na druhé straně přímky.
- Tlačítkem První maximum zastavte přesně v obratu. Stiskněte Pokračovat. Bod se vrací doleva. Při proměnném budicím proudu může mít při stejném úhlu jiný výkon než cestou vpřed. Porovnejte jeho fialovou stopu s hranicí barevných ploch. Časovým táhlem projděte obrat pomalu v obou směrech.
- Zvolte Bod A, zapněte Dynamiku buzení a stiskněte Detail. Tlačítkem Provést skok zvyšte mechanický příkon z  $0{,}50$  na  $0{,}60$  jmenovitého zdánlivého výkonu stroje. Sledujte odchylku otáček a budicí proud. Jakmile elektrický výkon převýší příkon, rotor brzdí. Ještě však běží rychleji než synchronní pole, takže zátěžný úhel dál roste.
- Stiskněte První maximum. Při úhlu  $59{,}26^\circ$  má rotor opět synchronní otáčky a začne se vůči poli vracet. Vypněte Dynamiku buzení. Čas se zachová. Stiskněte znovu První maximum. Při stálém budicím proudu se rotor obrátí až při  $80{,}54^\circ$ . Porovnejte oba pokusy i pro Bod B. Zde skok z  $1{,}00$  na  $1{,}02$  vede k prvnímu maximu  $75{,}25^\circ$  a  $82{,}87^\circ$ .
- Při změně úhlu se mění proud kotvy a tím i tok spřažený s budicím vinutím. Ve vinutí se indukuje napětí. Změna budicího proudu brání rychlé změně tohoto toku. Při prvním pohybu vpřed proud v těchto pokusech vzroste, generátor odevzdá větší výkon a rotor začne dříve brzdit. Odpor budicího vinutí přispívá k tlumení kývání i při vypnuté kleci.
- Zvolte Bod A se zapnutou Dynamikou buzení. Stiskněte Detail a Provést skok. V okamžiku zásahu se zvýší mechanický příkon. Úhel rotoru, toková vazba budicího vinutí a elektrický výkon zůstávají spojité. Bílý kroužek označuje původní pracovní bod při  $\beta_1=47{,}24^\circ$  a  $P_1=0{,}50\,S_{\mathrm N}$ .
- Počáteční přechodová charakteristika při zachované tokové vazbě prochází tímto bodem a určuje počáteční sklon fialové dráhy. Sledujte, jak fialová stopa vychází z bílého kroužku strměji než šedá statická charakteristika. Jakmile se toková vazba mění, další průběh určuje řešení rovnic pohybu a budicího obvodu. Dráha prvního výkyvu zůstane vidět i po obratu.
- Stiskněte První maximum a pomalu posouvejte čas zpět. Modrá křivka odpovídá budicímu proudu v odečteném okamžiku. Prochází právě sledovaným bodem. Při návratu k okamžiku zásahu opět protne i bílý kroužek.
- Zvolte Bod A, zapněte Dynamiku buzení a sledujte celou kladnou půlvlnu. Před skokem se modrá křivka překrývá se šedou čárkovanou. Stiskněte První maximum. Budicí proud se zvětšil na  $119{,}7\,\%$  výchozí hodnoty. Modrá křivka se zvedla. Nyní posouvejte čas doprava a sledujte, jak při kývání rotoru klesá a opět stoupá.
- Stiskněte Ustálení. Při stálém napětí budiče se proud vrací k původní hodnotě a modrá křivka postupně splývá se statickou. Mechanický příkon však zůstal vyšší. Pracovní bod se proto ustálí na téže křivce při větším úhlu, přibližně  $62{,}21^\circ$ . První místní maximum  $\beta_{\max,1}$  může být menší než konečný úhel.
- V detailu sledujte fialovou dráhu skutečného pracovního bodu. Když rotor při návratu projde stejným úhlem, může mít jiný budicí proud a tím i jiný výkon. V dolním grafu odečtěte vlevo modrou odchylku otáček a vpravo fialovou změnu budicího proudu od začátku pokusu. Zelená čárkovaná přímka v grafu úhlu ukazuje novou stabilní rovnováhu, pokud existuje.
- Zastavte děj tlačítkem První maximum. Hnědý bod ukazuje výkon při skutečném úhlu rotoru. Každý jiný bod modré křivky odpovídá otázce, jaký výkon by stroj při tomto úhlu dával se stejným budicím proudem. Při dalším pohybu se proud může změnit, a s ním i celá modrá křivka.
- V bodě A má modrá křivka před skokem maximum  $0{,}6724$ . Při prvním obratu je její maximum  $0{,}8050$ , zatímco skutečný elektrický výkon je  $0{,}6974$ . V bodě B se při menším skoku zvýší maximum z  $1{,}0416$  na  $1{,}0704$ . Všechny hodnoty vztahujeme ke jmenovitému zdánlivému výkonu stroje.
- Pro jemné nastavení klikněte na táhlo Skok výkonu a použijte šipky. Každý stisk změní příkon po skoku o  $0{,}001\,S_{\mathrm N}$ . Čas zůstane na zvoleném místě, pokud nový průběh neskončí dříve.
- Zvolte Velký skok a vypněte Dynamiku buzení. Klec je vypnutá. Ve Výkladu ploch sledujte oba průsečíky v přehledu. Příkon se zvýší z  $0{,}50$  na  $0{,}64$ . Přestože nová přímka příkonu protíná statickou křivku dvakrát, rotor druhý průsečík přejede a ztratí synchronismus. Zvyšte Buzení ze  $100\,\%$  na  $120\,\%$ . Při stejných výkonech se zmenší počáteční úhel a zvětší brzdná rezerva. Šedá křivka připomíná původní buzení.
- Vraťte Velký skok, zapněte Dynamiku buzení a vyberte První maximum. Výkony se poprvé vyrovnají při  $55{,}56^\circ$ . Rotor se obrátí při  $63{,}81^\circ$ . Nyní brzdění stačí i s původním nastavením budiče.
- Tlačítko Provést skok zahájí přehrávání v čase  $t=0$ . Skok nastane v čase  $t=1\,\mathrm s$ . Tlačítkem Na začátek nebo časovým táhlem se můžete vrátit i do ustáleného chodu před skokem. Přepnutí klece nebo dynamiky buzení a změna buzení či tlumení přepočítají pokus od ustáleného chodu a zachovají čas, pokud jej nový záznam obsahuje. Volba Zpomaleně zpomalí přehrávání od okamžiku skoku.
- Dokáže se stroj vytrhnout ze synchronismu i po prvním obratu? Zvolte Bod A, zapněte Dynamiku buzení a nechte klec vypnutou. Nastavte Skok výkonu na  $0{,}40$ . Stiskněte Přizpůsobit osy a Provést skok. Sledujte úhel v časovém grafu. Přechodné zvýšení budicího proudu umožní první obrat kolem  $93^\circ$ . Při návratu proudu k původní hodnotě by stroj mohl přenést nejvýše  $0{,}672\,S_{\mathrm N}$ . Příkon však zůstává  $0{,}90\,S_{\mathrm N}$ . Stroj se nemůže ustálit a v čase přibližně  $7{,}83\,\mathrm s$  dokončí prokluz o celou otáčku vůči výchozí poloze.
- Pohněte táhlem nebo změňte předvolbu. Osy obou grafů zůstanou na místě. Kolečko nad výkonovou charakteristikou přiblíží okolí kurzoru, nad průběhy v čase změní časové měřítko. Dvojklik zruší ruční přiblížení daného grafu.
- Pokud se část průběhu do grafu nevejde, zvýrazní se tlačítko Přizpůsobit osy. Stisknutím nastavíte rozsah obou grafů podle nového pokusu. Zůstane pevný i při další změně parametrů. Oddálením kolečkem lze zobrazit celou periodu od  $0^\circ$  do  $360^\circ$ . Při překročení celé otáčky se značka vrací vlevo, časový graf dál ukazuje celkový úhel.
- Generátor je připojen přes reaktanci vedení  $X_{\mathrm e}$  k tvrdé síti. Její napětí má stálou velikost  $1$  v poměrných jednotkách a určuje fázovou referenci. Úhel  $\beta$  vyjadřuje předstih osy vnitřního elektromotorického napětí rotoru vůči napětí této sítě. Svorkové napětí generátoru  $U_{\mathrm a}$  se kvůli úbytku na vedení může měnit. V obou výchozích bodech je  $U_{\mathrm a}/U_{\mathrm N}=1$ .
- Všechny výkony dělíme jmenovitým zdánlivým výkonem stroje  $S_{\mathrm N}$ , napětí jmenovitým napětím  $U_{\mathrm N}$ . V čase  $t=1\,\mathrm s$  se mechanický příkon  $p_{\mathrm m}$  změní z  $p_1=P_1/S_{\mathrm N}$  na  $p_2=p_1+\Delta P/S_{\mathrm N}$ . Elektrický výkon je  $p_{\mathrm e}=P_{\mathrm e}/S_{\mathrm N}$ .
- Podélná a příčná synchronní reaktance jsou  $X_d$  a  $X_q$ . Při rychlé změně se v podélné ose uplatní přechodová reaktance  $X'_d$ . Vedení vstupuje do všech tří součtů. Rozdíl reaktancí obou os dává v charakteristice člen úměrný  $\sin 2\beta$ .
- Za základ budicího proudu volíme proud v bodě A. V nenasyceném stroji je mu úměrné napětí naprázdno při synchronních otáčkách. V bodě A vychází  $u_{\mathrm{ib,A}}=U_{\mathrm{ib,A}}/U_{\mathrm N}\doteq 1{,}34455$ . Táhlo Buzení nastavuje počáteční proud. Bod A odpovídá  $100\,\%$ , bod B přibližně  $154{,}92\,\%$ .
- Po vypnutí dynamiky buzení udržuje ideální zdroj stálý proud  $i_{\mathrm b}=k$ . Statická charakteristika pak určuje výkon při každém úhlu.
- Při zapnuté dynamice buzení je stálé napětí budiče. V tomto jednoosém modelu má budicí vinutí jednu nezávislou stavovou veličinu. Přechodové napětí  $e'_q$  je úměrné tokové vazbě budicího vinutí. Jeho vývoj určuje časová konstanta naprázdno  $T'_{d0}=6\,\mathrm s$ .
- Pro aktuální úhel rotoru a známé  $e'_q$  určíme z uvedeného vztahu budicí proud  $i_{\mathrm b}$ . Při rychlé změně úhlu se toková vazba budicího vinutí mění pomalu, zatímco proud se může změnit výrazně. V průběhu kývání se vyvíjejí obě veličiny.
- Modrá křivka vznikne dosazením budicího proudu v čase  $t$  do výkonového vztahu. Písmeno  $\alpha$  zde označuje libovolný úhel na vodorovné ose grafu.
- V pracovním bodě  $\alpha=\beta(t)$  vyjde z obou vztahů stejný elektrický výkon. V rovnováze je  $\dot e'_q=0$ , takže  $i_{\mathrm b}=k$  a rozdíl mezi modrou a statickou křivkou zaniká pro všechny úhly. Táhla dovolí začít pouze na vzestupné části statické křivky.
- Rychlost rotoru  $\omega_r$  porovnáváme se synchronní rychlostí  $\omega_s$ . Pro zobrazení volíme jeden pólový pár, takže při  $f=60\,\mathrm{Hz}$  jsou synchronní otáčky  $n_s=3600\,\mathrm{min}^{-1}$ . Zelená osa znázorňuje synchronní referenci. Stroj se při nulové odchylce otáček vůči ní nehýbe.
- Setrvačnost  $H$  udává kinetickou energii při synchronních otáčkách vztaženou k výkonové základně. Moment setrvačnosti je  $J$ . Zvolte Bod A, vypněte dynamiku buzení i klec a zvětšete  $H$ . Kývání se zpomalí, úhel prvního obratu zůstane stejný.
- Porovnejte Bod A s předvolbou S klecí. Tlumicí klec zastupuje člen  $Dv$  úměrný odchylce rychlosti. Při pohybu vpřed rotor začne brzdit, jakmile  $p_{\mathrm e}+Dv\gt p_2$ . Při synchronních otáčkách příspěvek klece zanikne.
- Obě plochy se počítají po skutečné dráze prvního pohybu vpřed. Rozhoduje rozdíl mezi přímkou příkonu a elektrickým výkonem v každém navštíveném bodě. Modrá křivka platí jen pro okamžitý budicí proud. Během výkyvu se může posunout i přes barevné plochy. Při návratu zůstávají plochy prvního výkyvu v grafu pro porovnání.
- Ve Výkladu ploch označuje červený bod první vyrovnání výkonů při úhlu  $\beta_P$ . Bilanci sledujeme od skoku po první obrat. Když rotor přejde i přes druhý průsečík, porovnání končí v něm. Pokud k vyrovnání vůbec nedojde, počítáme do  $\beta=\pi$  nebo do konce záznamu.
- Úhel v integrálech je v radiánech. Zápis  $(x)_+=\max(x,0)$  vybírá kladnou část. Pro celý porovnávaný úsek platí
- Rychlost v této bilanci odečítáme na konci úseku. Při obratu je energie relativního pohybu nulová. Bez klece platí  $S_1=S_2$  a s klecí  $S_1=S_2+S_D$ . Vliv budicího proudu už zahrnuje elektrický výkon. První obrat sám o sobě nezaručuje stabilitu dalších výkyvů.
- Vypněte dynamiku buzení i klec. Pokud přímka nového příkonu protíná statickou křivku dvakrát, určí vzestupná větev stabilní rovnováhu  $\beta_2$  a sestupná nestabilní rovnováhu  $\beta_u$ . Oba úhly se počítají z průsečíků. Počáteční úhel je  $\beta_1$ .
- Při  $S_1\lt S_{2,\max}$  se rotor obrátí před nestabilní rovnováhou. Celé zelené šrafování odpovídá dostupné brzdné ploše. Po obratu je zbytek za svislicí nevyužitý. Pro Velký skok vychází  $S_1\doteq 0{,}0256$  a  $S_{2,\max}\doteq 0{,}0134$ . Po překročení úhlu  $\beta_u$  se rotor znovu zrychluje. Při proměnném proudu nebo s tlumením rozhoduje průběh pohybu a bilance po skutečné dráze.
- N. Fischer, G. Benmouyal a S. Samineni v Tutorial on the Impact of the Synchronous Generator Model on Protection Studies, oddíl III.B, rovnice (24) a (25), obr. 21, rozlišují ustálenou a přechodovou charakteristiku. V pokusu se při skoku příkonu zapojení sítě nemění. Obě počáteční charakteristiky se proto protínají v bodě zásahu.
- K. R. Padiyar, Power System Dynamics, 2. vydání, příklad 7.1, s. 235–236 uvádí parametry stroje a vedení,  $H=5\,\mathrm s$ ,  $D=0$  a pracovní body A a B. Výpočet lze zkontrolovat ze sklonů výkonu při stálé tokové vazbě a při stálém proudu ve výchozím bodě. Pro A vycházejí  $0{,}9346$  a  $0{,}4554$ , pro B  $1{,}1060$  a  $0{,}2924$  na radián.
- Velikosti skoků příkonu, jeden pólový pár pro zobrazení a volitelné tlumení  $D=20$  jsme zvolili pro pokus. Uvedená maxima a průběhy jsou výsledky výpočtu. Model jednoho budicího obvodu zanedbává nasycení, odpor statoru a vedení, rychlé přechodné děje statoru i samostatnou dynamiku klece. Neobsahuje automatickou regulaci napětí ani regulátor turbíny. Záznam končí po úplném prokluzu nebo krátce po potvrzení ustálení, nejpozději za  $120\,\mathrm s$ . Při nulovém skoku nebo netlumeném periodickém kývání stačí  $12\,\mathrm s$ .
- Tlačítko Ustálení přeskočí na závěr záznamu, pokud je po skoku prokázán návrat do rovnováhy. Samotná nulová odchylka otáček při obratu nestačí. Zbylá energie kývání a budicího obvodu už nesmí stačit k opuštění mezí  $|\beta-\beta_2|\lt 0{,}001\,\mathrm{rad}$ ,  $|v|\lt 0{,}00004$  a  $|i_{\mathrm b}-k|\lt 0{,}001$ . Jde o výpočetní přesnost zvolenou pro pokus.
- Rovnice stroje popisuje M. Ghandhari, Stability of Power Systems, KTH, kap. 3.4, vztahy (3.69) a (3.77). Obdobný jednoosý model používá J. Russiñol Mussons v Modelica-Driven Power System Modeling, kap. 3.5.2, rovnice (3.7) až (3.9). Metodu stejných ploch odvozuje Power System Analysis and Design, 6. vydání, oddíl 11.3, obr. 11.6 a rovnice (11.3.1) až (11.3.5).

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
