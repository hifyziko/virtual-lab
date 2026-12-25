# V-křivky a PQ diagram

V-křivka porovnává buzení při stálém činném výkonu a svorkovém napětí.

ID `sm11-v-curves` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Při zvoleném činném výkonu měňte buzení a sledujte proud a jalový výkon.
- Porovnejte proudové minimum s oběma stranami V-křivky.

## Princip a omezení podle výkladu

- V-křivka porovnává buzení při stálém činném výkonu a svorkovém napětí.
- Minimum proudu odpovídá nejmenší potřebě zdánlivého výkonu při daném činném výkonu. Neexistující stabilní řešení není chybějící kus křivky k domyšlení.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/module-guide.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/v-curves.css
- versions/vyvoj/m_files/Web/synchronous/v-curves.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/v-curves.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/synchronous/schema-model.js

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm02-schema
- sm05-isolated

## Sazba ve zdrojové stránce

- $R_a$
- $X_q$
- $P$
- $I_k$
- $I_{a,\max}$
- $I_{k,\max}$
- $\overline I_a$
- $\overline I_k$
- $\overline I_\mu$
- $I_a$
- $Q$
- $|\cos\varphi|$
- $\beta$
- $U_{ib}$
- $P_{\rm Cu}$
- $P_{\rm em}=P-R_aI_a^2,\qquad P_{\rm Cu}=R_aI_a^2$
- $\overline U_a=\overline U_{ib}+R_a\overline I_a+\mathrm jX_d\overline I_d+\mathrm jX_q\overline I_q$
- $X_d=1{,}20,\quad X_{a\sigma}=0{,}15,\quad X_{ad}=X_d-X_{a\sigma},\quad X_{aq}=X_q-X_{a\sigma}$
- $U_{ib}=X_{ad}I_k,\quad \overline I_k=\frac{\overline U_{ib}}{\mathrm jX_{ad}},\quad\overline I_\mu=\overline I_a+\overline I_k$
- $\overline U_i=\overline U_a-(R_a+\mathrm jX_{a\sigma})\overline I_a=\mathrm jX_{ad}\overline I_{\mu d}+\mathrm jX_{aq}\overline I_{\mu q}$
- $\beta=\arg\overline U_{ib}-\arg\overline U_a,\qquad K_s=-\frac{\partial P_{\rm em}}{\partial\beta}>0$
- $I_a\le I_{a,\max},\quad I_k\le I_{k,\max},\quad K_s>0$

## Statická nastavení vstupů

- `id="r" type="range" min="0" max=".2" step=".005" value=".03"`
- `id="xq" type="range" min=".4" max="1.2" step=".025" value=".75"`
- `id="p" type="range" min="0" max="1.5" step=".01" value=".6"`
- `id="ik" type="range" min="0" max="3" step=".005" value="1.5"`
- `id="iaMax" type="range" min=".5" max="2" step=".05" value="1"`
- `id="ikMax" type="range" min=".5" max="3" step=".05" value="2.2"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/synchronous/schema-model.js — solve, slope, atPower, fromLoad, atInternalAngle

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Motor odebírá ze sítě činný výkon, generátor jej dodává. Táhlo určuje velikost svorkového výkonu, přepínač jeho znaménko. V-křivky zachovávají svorkový výkon, nikoli mechanický výkon na hřídeli. Při nenulovém odporu se mění měděné ztráty s buzením.
- Kladné činné i jalové výkony znamenají odběr ze sítě. Generátor má záporný činný výkon. Skutečný elektromagnetický režim určuje výkon po odečtení měděných ztrát; malý svorkový odběr může pouze pokrývat ztráty. Při nulovém proudu není účiník definován.
- Pro hladký rotor jsou obě reaktance stejné. U vyniklého rotoru obecně výsledný magnetizační proud není kolmý na vnitřní napětí. Fázory, jejich barvy, natočení rotoru a umístění popisků přebírá modul náhradního schématu. Proudy mají společné měřítko; napětí mají vlastní měřítko. Obě se automaticky přizpůsobují kresbě a jsou uvedena pod diagramem.
- 0">
- Mez stability se počítá z derivace elektromagnetického výkonu při stálém buzení a napětí. Předpokládáme lokálně konstantní mechanický moment. Pouze hladký bezeztrátový stroj má mez při pravém úhlu. Vyniklost přidává reluktanční moment; nenulový odpor mění výkonovou bilanci i hranici stability. Vyniklý stroj může přenášet reluktanční výkon také bez buzení.
- Pro zadaný svorkový výkon vybíráme stabilní řešení nejbližší nezatížené poloze rotoru. Křivky jsou přerušeny tam, kde tato větev neexistuje nebo kde dochází ke skoku mezi řešeními. Silná červená křivka ve V-křivkách označuje vypočtenou mez statické stability. Za mezí zůstává červený mezní referenční bod a zeslabený fázorový diagram. Tyto fázory nepopisují aktuálně požadované buzení; aktuální výsledky jsou nedefinované. U modelu se ztrátami může dosažitelná větev stálého svorkového výkonu skončit i před nulovou synchronizační tuhostí.
- Fialová spojnice spojuje body stejného absolutního účiníku a stejného znaménka jalového výkonu jako aktuální pracovní bod. Pohybuje se s ním, prochází jeho přesnou polohou a vykresluje se jen v dostupných stabilních bodech. Při nulovém proudu není účiník ani spojnice definována.
- 0">
- Statorová proudová mez je při stálém napětí kružnice. Obálky buzení a stability se počítají pro zvolený rotor a odpor; pro vyniklé póly je nenahrazujeme kružnicí ani svislou přímkou. Zelená oblast ukazuje přípustné stabilní body. Tepelné meze lze výukově překročit.
- Zelená značka ve V-křivkách ukazuje nulový jalový výkon, pokud tento bod leží na stabilní větvi. Při stálém svorkovém výkonu tam proud dosahuje minima. Znaménko jalového výkonu ukazuje odběr nebo dodávku jalového výkonu bez ohledu na činný režim.
- Tvrdá síť, lineární magnetický obvod, poměrné jednotky. Nasycení, mechanické a železné ztráty, oteplení čel statoru, regulátory a praktická provozní rezerva stability nejsou zahrnuty.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
