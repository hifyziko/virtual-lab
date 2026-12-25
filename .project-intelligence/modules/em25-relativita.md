# Elektromagnetismus očima relativity

Jak se při změně pozorovatele změní rozestupy částic a síla na elektron pod vodičem?

ID `em25-relativita` · skupina `electromagnetism`

[Ověřený rozbor implementace](../notes/em25-relativita.md)

## Výukový pokus

- Porovnej dráhu světla při odrazu u B a na zrcadle Z. V obou soustavách odečti vzdálenost bodů A a B.
- U neutrálního vodiče přepni mezi klidovou soustavou mřížky a elektronů. Porovnej rozestupy obou řad a složky síly na zkušební elektron.

## Princip a omezení podle výkladu

- V soustavě vodiče má neutrální vodič stejný rozestup iontů a elektronů. V soustavě elektronů jsou ionty blíže u sebe a elektrony dál od sebe.
- V klidové soustavě sondy působí elektrická síla. V laboratoři je vodič neutrální a působí magnetická síla.

## Vztah ve výkladu

\lambda'=\gamma_w\left(\lambda-\frac{wI}{c^2}\right)

## Odborný podklad

Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 13, oddíly 13–3 až 13–6.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/relativity/index.html

## Stránka aparatury

- versions/vyvoj/m_files/relativity/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/navigation/style.css

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em18-vykon
- em24-maxwell

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `type="range" min="0" max="10000" value="0" id="proofTime"`
- `id="link" type="checkbox"`
- `type="radio" value="e"`
- `type="radio" value="i"`
- `type="range" min="0" max="60" step="1" value="60" id="tickSpeed"`
- `type="radio" value="lab"`
- `type="radio" value="obs"`
- `type="range" id="'+id+'"`

## Odkazy stránky

- https://kdf.mff.cuni.cz/lide/dvorak/clanky/dalsi/LehkeNahlednutiDoSTR.pdf
- https://www.mff.cuni.cz/data/nodes/22571/P%C5%99edn%C3%A1%C5%A1ka/Mechanika_07_ZakladniPojmyaVztahySTR_ver_0ba.pdf#page=5
- https://physics.mff.cuni.cz/kfnt/vyuka/fyzika2/doplnky.pdf#page=2
- https://www.phys.uconn.edu/~rcote/Courses/PHY1202/Spring2018/lec04-pdf.pdf#page=23

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Pokusy můžeš procházet pomocí šipek nebo zvolit přímo některou ze tří karet. I po zastavení animace lze měnit rychlosti. Tlačítkem ↺ obnovíš výchozí nastavení pokusu.
- Jak měříme vzdálenost? Polohy obou částic musíme určit současně v té vztažné soustavě, v níž vzdálenost měříme. V horním řádku je vztažná soustava $S$ spojená s mřížkou vodiče. Elektrony A a B se v ní pohybují stejnou rychlostí $u$ ve směru své spojnice. Dole je jejich klidová soustava $S'$. Vzdálenost mezi nimi označujeme v $S$ jako $\ell$ a v $S'$ jako $\ell_0$.
- Rychlost světla ve vakuu je ve všech inerciálních vztažných soustavách stejná. Označujeme ji $c$. V obou řádcích animace proto světlo za stejný časový interval urazí stejnou dráhu. Doba mezi vysláním a návratem záblesku však může být v každé soustavě jiná.
- Proč tak vysoké rychlosti? Rychlost $0{,}6c$ je pro drift elektronů v měděném vodiči nereálná. Volíme ji proto, aby byla kontrakce délek vidět. Výpočet kontrakce odpovídá zadané rychlosti. Vzdálenost ve směru pohybu je při této rychlosti o $20\,\%$ kratší než v klidové soustavě. Při $0{,}6\,\mathrm{mm/s}$ je poměrné zkrácení jen asi $2\cdot10^{-24}$. V měřítku obrázku tak malý rozdíl nerozeznáš.
- Jak může tak pomalý drift vytvořit velký proud? V $1\,\mathrm{mm^3}$ mědi je přibližně $8{,}5\cdot10^{19}$ vodivostních elektronů. To je asi 85 trilionů. Při průřezu $1\,\mathrm{mm^2}$ a driftu $0{,}6\,\mathrm{mm/s}$ projde za sekundu průřezem v jednom směru zhruba o $51$ trilionů elektronů více než v opačném. To odpovídá proudu o velikosti $8{,}16\,\mathrm A$. Velký počet elektronů vysvětluje, proč i pomalý drift stačí k takovému proudu. Poměrné zkrácení rozestupu závisí jen na rychlosti řady vůči pozorovateli.
- Klidová délka. Zvol Zadáno $\ell_0$ a nastav $u=0{,}6c$. V soustavě $S$ naměříš ve směru pohybu menší vzdálenost. Tento jev nazýváme kontrakcí délek. Pro poměr obou délek platí $k=\ell/\ell_0=\sqrt{1-u^2/c^2}=0{,}8$.
- Neutrální vodič. Nyní známe vzdálenost v soustavě $S$. V našem modelu připadá na každý kladný iont s nábojem $+e$ jeden vodivostní elektron s nábojem $-e$. Má-li být vodič v soustavě $S$ elektricky neutrální, musí mít obě pravidelné řady stejný rozestup. Ionty jsou od sebe vzdáleny $250\,\mathrm{pm}$. Stejnou vzdálenost tedy naměříme i mezi pohybujícími se elektrony.
- Ponech $u=0{,}6c$ a zvol Neutrální vodič. Jak daleko od sebe jsou nyní elektrony ve své klidové soustavě?
- V prvním zadání je $250\,\mathrm{pm}$ klidová délka, ve druhém je to délka naměřená v soustavě $S$. Jde o dvě různé dvojice elektronů. Přepnutím zadání nesledujeme rozběh částic.
- Jeden záblesk, dvě dráhy. Ve spodním řádku jsou A a B v klidu. Nad A umístíme zrcadlo Z tak, aby $AZ=AB=\ell_0$ a obě úsečky byly navzájem kolmé. V bodě A rozdělíme záblesk na dva paprsky. Oranžový se odrazí v bodě B, fialový na zrcadle Z. Každý urazí dráhu $2\ell_0$ za dobu $2\ell_0/c$. Oba se tedy vrátí do A současně.
- V soustavě $S$ se A, B i Z pohybují společně. Oranžový paprsek musí na cestě tam dostihnout B, na zpáteční cestě se k němu A přibližuje. Fialový paprsek se pohybuje šikmo. Porovnej okamžiky Odraz u Z a Odraz u B. Pro $u\ne 0$ se časy odrazů v soustavě $S$ liší. Návrat obou paprsků do A je však jediná událost v obou soustavách.
- Jak číst údaje v animaci? V každém řádku udávají $s_B$ a $s_Z$ dráhy od vyslání záblesku. V soustavě $S$ platí $s_B=s_Z=ct$, v soustavě $S'$ platí $s'_B=s'_Z=ct'$. Tlačítka odrazů se řídí časem v soustavě $S$. Oba řádky používají stejné měřítko a každý se zastaví při návratu světla do A. Současně zobrazené snímky proto obecně nezachycují tutéž událost.
- Jde o myšlenkový pokus se světlem ve vakuu. Body A a B vyznačují polohy elektronů. Odraz v B zajišťuje pomyslné zrcadlo. Rozměry značek jsou schematické. Platí $1\,\mathrm{pm}=10^{-12}\,\mathrm{m}$ a $1\,\mathrm{as}=10^{-18}\,\mathrm{s}$.
- Pro $\ell=250\,\mathrm{pm}$ a $u=0{,}6c$ v soustavě $S$ označíme dráhu světla z A do B písmenem $p$ a dráhu zpět písmenem $q$. Z pohybu obou bodů vychází
- Paprsky byly vyslány společně a společně se vrátí. V soustavě $S$ tedy každý urazí $p+q=781{,}25\,\mathrm{pm}$. Obě šikmé části dráhy jsou souměrné. Každá má délku $r=(p+q)/2=390{,}625\,\mathrm{pm}$. Do odrazu na Z se bod A posune o $x=ur/c=234{,}375\,\mathrm{pm}$. Z pravoúhlého trojúhelníku určíme vzdálenost zrcadla od A.
- Úsečka AZ je kolmá ke směru pohybu. Při Lorentzově transformaci ve směru osy $x$ se příčná souřadnice nemění, $y^{\prime}=y$. Výška trojúhelníku je tedy v obou soustavách rovna klidové délce $\ell_0$.
- Označ $\beta=u/c$, dráhu světla tam $p$ a zpět $q$. Při dohánění platí $p=\ell+\beta p$, při návratu $q=\ell-\beta q$. Proto $p=\ell/(1-\beta)$ a $q=\ell/(1+\beta)$. Šikmá dráha $r=(p+q)/2$ a posun $x=\beta r=(p-q)/2$ dávají
- Proto $\ell=\ell_0\sqrt{1-\beta^2}$. Při $u=0$ jsou obě délky stejné. Pro $0\lt u\lt c$ je $\ell\lt \ell_0$.
- V soustavě vodiče $S$ je dlouhý přímý vodič s ustáleným proudem elektricky neutrální. Ionty krystalové mřížky jsou v klidu. Usměrněný pohyb vodivostních elektronů popisujeme driftovou rychlostí $u$. V modelu nahrazujeme částice dvěma pravidelnými řadami s náboji $+e$ a $-e$. Obě řady mají v soustavě $S$ stejný rozestup $d=250\,\mathrm{pm}$. Měříme vzdálenost mezi středy značek. Jejich velikost, tvar i vzájemné odsazení řad jsou schematické.
- Proč se klidové vzdálenosti liší? U iontů měříme v soustavě $S$ přímo klidovou vzdálenost. U elektronů je už v rozestupu měřeném v $S$ zahrnuta kontrakce délek. V klidové soustavě elektronů proto musí být jejich rozestup větší než $d$.
- Vyzkoušej si. Pro názornost používáme rychlost mnohem větší než skutečný drift v kovu. Nastav $u=0{,}6c$ a přepni z volby Mřížka v klidu na Elektrony bez driftu. Soustava pozorovatele $S'$ se nyní vůči soustavě vodiče $S$ pohybuje rychlostí $w=u$. V $S'$ je střední rychlost elektronů nulová a ionty se pohybují doleva. Čárkou označujeme veličiny měřené v $S'$. Pro $k=0{,}8$ dostaneme následující rozestupy.
- Ionty mají menší rozestup $d'_+=kd=200\,\mathrm{pm}$.
- Elektrony mají větší rozestup $d'_-=d/k=312{,}5\,\mathrm{pm}$.
- Změna soustavy a změna proudu. Ponech $u$ beze změny a měň jen $w$. Sleduješ stále tentýž proud v různých vztažných soustavách. Změnou $u$ naopak volíš jiný ustálený proud při zachování neutrality v soustavě $S$. Tlačítkem ⇄ obrátíš směr pohybu elektronů. Tlačítka soustav nastaví $w$ jednorázově. Na této kartě se zkušební elektron pohybuje spolu s vodivostními elektrony.
- Kolik náboje připadá na jednotku délky? Zvol Měřit 5 nm. Náboj $Q$ zjistíš spočtením částic v úseku. Střed na levé hranici započítáme, na pravé už ne. Počet se mění po jedné částici. Střední lineární hustotu náboje $\lambda'$ naproti tomu určíme z rozestupů obou řad. Označíme-li $\lambda_0=e/d$ lineární hustotu kladného náboje v soustavě $S$ a $\gamma_w=1/\sqrt{1-w^2/c^2}$ Lorentzův faktor, platí
- Pro $u=0{,}6c$ napočítáš v soustavě $S$ na délce $5\,\mathrm{nm}$ celkem 20 iontů a 20 elektronů. Při $w=u$ připadá na stejnou délku 25 iontů a 16 elektronů. V tomto úseku je tedy $Q=+9e$ a $\lambda'=+1{,}8\,e/\mathrm{nm}$. Náboj každé částice se zachovává. V každé soustavě však vybíráme částice ležící v daném úseku současně podle hodin této soustavy.
- V tomto samostatném pokusu je $u=0{,}6c$. V každé soustavě jsou rozmístěny hodiny synchronizované v rámci této soustavy. Při průchodu částice A společným počátkem platí $t=t'=0$. U částice B odečítáme polohu a čas z místních hodin a měřítka. Dobu šíření světla k pozorovateli do odečtu nezahrnujeme.
- Nastav $w=0{,}6c$. Vyber nejprve dvojici událostí současných v soustavě $S$ a porovnej údaje hodin ve druhé soustavě. Pak zvol dvojici současnou v soustavě pozorovatele. Který údaj u B se změnil? Zopakuj pokus s ionty.
- Rozestup v soustavě vodiče $S$ označme $d$, rychlost příslušné řady $a$ a rychlost pozorovatele $w$. Rychlost světla je $c$. Čárka značí hodnotu v soustavě pozorovatele. Pro A zvolíme $x=t=0$. Sousední B má v soustavě $S$ polohu $x=d+at$. Současnost u pozorovatele znamená
- Podmínku současnosti $t=wx/c^2$ dosadíme do rovnice pohybu B. Vyjde $x=d/(1-aw/c^2)$. Z transformace $x'=\gamma_w(x-wt)$ a ze vztahu pro skládání rychlostí pak dostaneme
- Pro ionty dosaď $a=0$, pro elektrony $a=u$. Vlastní rozestup řady je $d_{\text{vlastní}}=\gamma_a d$. V dané soustavě proto platí $d'=d_{\text{vlastní}}/\gamma_{a'}$.
- Při $u=w=0{,}6c$ je s průchodem A počátkem v soustavě elektronů současná událost u B, které v soustavě $S$ odpovídá $t\approx0{,}782\,\mathrm{as}$ a $x=390{,}625\,\mathrm{pm}$. Po transformaci vyjde $x'=312{,}5\,\mathrm{pm}$. U iontů je druhý odečet v soustavě $S$ v čase $t\approx0{,}500\,\mathrm{as}$ na stále stejné souřadnici $250\,\mathrm{pm}$. V soustavě pozorovatele vyjde $x'=200\,\mathrm{pm}$.
- Vztažné soustavy. V soustavě vodiče $S$ je mřížka v klidu. Rychlost $w$ určuje pohyb soustavy pozorovatele $S'$ vůči $S$. Při $w=0$ obě soustavy splývají. Při $w=u$ je v $S'$ nulový střední drift elektronů ve vodiči. Při $w=v$ je v $S'$ v klidu zkušební elektron. Změnou $w$ měníš pouze vztažnou soustavu. Žádnou částici tím neurychluješ. Čárkou označujeme veličiny měřené v $S'$.
- Jak se síla rozdělí? V režimu Řady částic používáme vysoké rychlosti pro názornost. Rychlost $0{,}6c$ je pro drift v kovu nereálná. Nastav $u=v=0{,}6c$ a $w=0{,}3c$. Soustava $S'$ se vůči soustavě vodiče $S$ pohybuje poloviční rychlostí zkušebního elektronu. Přesto elektrická a magnetická složka nejsou stejné. Rozhoduje rychlost elektronu $v'$ naměřená pozorovatelem.
- Vodič je ve své klidové soustavě $S$ neutrální a $E_y=0$. Označme $B_z$ magnetickou indukci v místě elektronu a $F_y=evB_z$ sílu na elektron v soustavě $S$. Při přechodu do soustavy pohybující se podél vodiče rychlostí $w$ se pole pod vodičem transformují podle vztahů
- Zkušební elektron má náboj $-e$. Kladný směr osy $y$ míří k vodiči. Elektrickou složku síly značíme $\mathbf F'_{\mathrm{el.}}$ a magnetickou $\mathbf F'_{\mathrm{mag.}}$. Po dosazení do vztahu pro Lorentzovu sílu mají oba příspěvky společný činitel $e\gamma_w B_z$.
- Pro nenulovou výslednici vyděl obě složky součtem. Společný činitel se vykrátí. Při pevných rychlostech $v$ a $w$ tedy podíly nezávisí na vzdálenosti od vodiče ani na velikosti proudu.
- Pro zvolené rychlosti je $v'=15c/41$. Elektrický podíl je $41/91\approx45{,}05\,\%$ a magnetický $50/91\approx54{,}95\,\%$. Oba příspěvky jsou stejné, když $w=v'$. Pro $v=0{,}6c$ by to nastalo při $w=c/3$.
- Co znamená záporný podíl? Zvyš $w$ na $0{,}8c$. Elektron se vůči pozorovateli pohybuje v opačném směru. Magnetická složka teď působí proti výslednici. Proto elektrický podíl přesáhne $100\,\%$. Oba podíly se znaménky dávají dohromady $100\,\%$. Při $F'_y=0$ nelze podíly určit.
- Mřížka v klidu. Nastav $u=v=0{,}6c$ a zvol $w=0$. Soustava pozorovatele splývá se soustavou vodiče $S$. Zkušební elektron se pohybuje rovnoběžně s vodičem ve směru driftové rychlosti elektronů, tedy proti směru proudu. Vně ideálního neutrálního vodiče je v našem modelu elektrické pole nulové. Magnetická složka Lorentzovy síly přitahuje elektron k vodiči.
- Zkušební elektron v klidu. Přepni na $w=v$. V této soustavě je $v'=0$. Magnetické pole vodiče zůstává nenulové, ale magnetická složka síly je nulová. Z předchozího pokusu víme, že při tomto nastavení připadá na jednotku délky více iontů než elektronů. Vodič má kladnou lineární hustotu náboje a přitahuje elektron elektrickou silou.
- Porovnej obě soustavy. Měň jen rychlost $w$ soustavy pozorovatele $S'$ vůči $S$. Rychlosti $u$ a $v$ vůči vodiči ponech stejné. Zelená šipka znázorňuje výslednici. Při výchozích rychlostech míří v obou soustavách k vodiči, její velikost se však změní. Porovnej číselné hodnoty v newtonech. Kladné znaménko označuje směr vzhůru k vodiči. Všechny šipky mají v daném okamžiku společné měřítko, které se může při změně nastavení přizpůsobit.
- Porovnej s mědí. Zvol Měděný vodič a nastav $u=0{,}6\,\mathrm{mm/s}$. V $1\,\mathrm{mm^3}$ mědi je přibližně $85$ trilionů vodivostních elektronů. I při tak malém driftu proto vodičem o průřezu $1\,\mathrm{mm^2}$ prochází proud o velikosti $8{,}16\,\mathrm A$. Měň $w$ a sleduj číselné hodnoty poměrných změn rozestupů nad vodičem. Výpočet zachytí i kontrakci, která je v obrázku neviditelná. Šipky sil mají vlastní společné měřítko. Velikosti sil mezi oběma režimy porovnávej podle údajů v newtonech.
- Co se stane, když elektron vůči vodiči stojí? Nastav $v=0$ a měň $w$. V soustavě $S$ jsou obě složky síly nulové. V pohybující se soustavě se při nenulovém proudu objeví dvě stejně velké síly opačných směrů. Výslednice zůstává nulová.
- Závěr. Elektrické a magnetické pole jsou dvě složky elektromagnetického pole. Na volbě vztažné soustavy závisí, jak velkou část Lorentzovy síly připíšeme elektrickému a jak velkou magnetickému působení. V prvním příkladu tak přitažlivé působení vodiče vysvětlíme v soustavě $S$ magnetickou silou a v klidové soustavě elektronu silou elektrickou.
- Driftovou rychlost $u$, rychlost zkušebního elektronu $v$ a rychlost pozorovatele $w$ zadáváš vzhledem k soustavě vodiče $S$. Tlačítka soustav nastaví $w$ jednorázově. Je-li $u=v$, pro $w=u=v$ se zvýrazní obě volby elektronů. Volba Propojit $v=u$ sváže obě rychlosti elektronů. Ruční změna $v$ propojení zruší. Vzdálenost $r$ od osy vodiče změníš posuvníkem nebo tažením zlatého kroužku. Po opuštění obrázku se průchod elektronu opakuje.
- Osa $x$ míří doprava, osa $y$ vzhůru a osa $z$ z roviny obrázku k pozorovateli. Uvažujeme nekonečně dlouhý tenký vodič ve vakuu. Zanedbáváme elektrické pole udržující proud i zpětné působení zkušebního elektronu. Zobrazujeme okamžitou sílu při předepsaném pohybu. Pro bod pod vodičem ve vzdálenosti $r$ od jeho osy platí $\lambda'=-\gamma_w wI/c^2$. Z Gaussovy věty a ze vztahu pro magnetickou indukci přímého vodiče dostaneme
- Pro elektron s nábojem $q=-e$ má Lorentzova síla tvar $\mathbf F'=q(\mathbf E'+\mathbf v'\times\mathbf B')$. V soustavě pozorovatele je rychlost elektronu $v'=(v-w)/(1-vw/c^2)$. Příčné složky a výslednice jsou
- Zde $F_y=evB_z$ a $B_z=-\mu_0 I/(2\pi r)$. V soustavě zkušebního elektronu $w=v=0{,}6c$ dostaneš $F'_y=1{,}25F_y$. Kladné znaménko síly znamená směr k vodiči. Konstanty $\varepsilon_0$ a $\mu_0$ jsou permitivita a permeabilita vakua.
- Počítáme s jedním vodivostním elektronem na atom mědi. Elektrony mají různé rychlosti. Při $w=u$ je v soustavě pozorovatele nulová jen jejich střední usměrněná rychlost. Pro průřez $1\,\mathrm{mm^2}$ bereme $\lambda_0=13\,600\,\mathrm{C/m}$. Elektrony mají záporný náboj, proto míří proud proti směru jejich driftu. Při $u=+0{,}6\,\mathrm{mm/s}$ odečteš $I=-8{,}16\,\mathrm A$. Při $u=0{,}8\,\mathrm{mm/s}$ je $I=-10{,}88\,\mathrm A$. Rozdíly rozestupů jsou zde nepatrné. Nad vodičem proto odečítáš poměrnou změnu $\Delta d_\pm/d=(d'_\pm-d)/d$. Číselný výpočet zachovává i změny příliš malé na vykreslení. V režimu mědi značky představují skupiny nábojů. Vzdálenost $r$ je tu v centimetrech. V ostatních pokusech je v nanometrech a pro výpočet používáme jednu řadu iontů a jednu řadu elektronů s rozestupem $250\,\mathrm{pm}$ v soustavě vodiče. Vzdálenost $r$ se měří od osy, průměr vodiče i velikost symbolů jsou schematické.
- MFF UK · Lehké nahlédnutí do STR — měření času a délek, současnost.
- MFF UK · Mechanika, NFUF101 — Lorentzova transformace, skládání rychlostí a kontrakce délek.
- M. Rotter, MFF UK · Fakultativní doplňky, NFUF103-10, s. 2–5
- University of Connecticut · Drift speed in a copper wire — počet vodivostních elektronů v mědi a driftová rychlost.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
