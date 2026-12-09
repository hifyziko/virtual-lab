# DC motor s cizím buzením

Od napěťové bilance k otáčkové charakteristice, řízení napětím a odbuzováním. Ztráty, účinnost a meze řízení.

ID `dc03-schema` · skupina `dc`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte napětí, zatížení a buzení a propojujte pracovní bod se schématem.
- Sledujte pořadí změn proudu, momentu a rychlosti po změně zatížení.

## Princip a omezení podle výkladu

- Zatížení nezvyšuje proud přímo bez vazby na pohyb: pokles rychlosti sníží indukované napětí a změní napěťovou bilanci.
- Odbuzení může zvýšit rychlost, ale při stejném proudovém limitu snižuje dostupný moment. Graf budicího proudu používá lineární vztah mezi proudem a tokem.
- Moment ventilátoru roste s druhou mocninou otáček. Posuvník nastavuje moment při jmenovitých otáčkách. Křivka zahrnuje i mechanické ztráty. Ustálený pracovní bod leží v průsečíku s charakteristikou motoru.

## Vztah ve výkladu

u_a=R_a i_a+L_a\frac{\mathrm di_a}{\mathrm dt}+u_i

## Odborný podklad

Chmelík: kap. 33–34, tištěné str. 110 a 113 (napěťová a pohybová rovnice); vlastní model pohonu projektu.

## Místa s odkazem na ID

- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/direct-current/lessons.js
- versions/vyvoj/m_files/Web/direct-current/ui.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html

## Stránka aparatury

V evidenci nedoloženo.

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- dc01-princip
- em04-premena

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

V evidenci nedoloženo.

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

- versions/vyvoj/m_files/Web/direct-current/lessons.js
- versions/vyvoj/m_files/Web/direct-current/ui.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
