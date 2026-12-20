# Maxwellovy rovnice – kontrola analytických vztahů

Ve webu se pole magnetu počítá superpozicí analytických příspěvků přímých úseků podle Biotova–Savartova zákona. Integrace toku, interpolace pole a vykreslování indukčních čar jsou numerické. Ansys není závislostí pokusu. Následující hodnoty slouží k nezávislé kontrole pro uvedenou geometrii.

## Válcový magnet a závit

Poloměr magnetu je 13,5 mm, délka 60 mm. Plášťový proud v modelu odpovídá magnetizaci 24 × 42 A / 0,06 m = 16 800 A/m. Každá z 24 smyček má 48 přímých úseků. V Ansys Maxwell 2D 2024 R2 je válec homogenní s relativní permeabilitou 1 a koercitivním polem o velikosti 16 800 A/m. Osová souměrnost, vnější hranice ve vzdálenosti 600 mm, nulový vektorový potenciál na vnější hranici. Magnetostatické řešení skončilo po třech adaptivních průchodech.

| Veličina | Model pokusu | Ansys | Relativní odchylka |
|---|---:|---:|---:|
| Axiální indukce ve středu (mT) | 19,2590 | 19,2512 | +0,040 % |
| Axiální indukce ve výšce 40 mm (mT) | 4,06521 | 4,08206 | −0,413 % |
| Tok při výšce 40 mm a poloměru 40 mm (µWb) | 3,72714 | 3,73385 | −0,180 % |
| Tok při výšce 69 mm a poloměru 40 mm (µWb) | 1,33793 | 1,33986 | −0,144 % |

Výška se měří od středu magnetu. Odchylku počítáme jako 100 × (model / FEM − 1). Ve výškách 40, 50, 69, 85 a 100 mm pro poloměry závitu 24, 40 a 50 mm je největší absolutní odchylka z 15 hodnot toku menší než 0,31 %. FEM export vzorkuje řez po 0,2 mm, první bod leží 0,01 mm od osy. Tok z FEM se integruje lichoběžníkovým pravidlem. Hodnoty nevyjadřují mez chyby u povrchu magnetu.

V pokusu s pohybem se používá kvazistatické pole. Napětí vychází z radiální složky indukce na obvodu závitu a rychlosti magnetu. Test porovnává výsledek se zápornou časovou derivací toku. Výpočet FEM byl statický. U uzavřené koule jsou hodnoty na polokoulích odvozeny ze společného disku, nulový součet vyplývá z konstrukce.

## Kondenzátor – původní aproximace a kontrola pole

Dvě vodivé kruhové desky o poloměru 34,5 mm a tloušťce 2,4 mm mají vzdálenost vnitřních ploch 24,6 mm. Dolní deska má +0,5 V a horní −0,5 V. Elektrostatická úloha v Ansys Maxwell 2D má osovou souměrnost, vakuovou mezeru a nulový potenciál na vzdálené hranici. Řešení skončilo po devíti adaptivních průchodech. Následující hodnoty jsou složky pole kolmé k deskám v rovině uprostřed mezery.

| Vzdálenost od osy (mm) | Ideální desky (V/m) | Ansys (V/m) |
|---:|---:|---:|
| 0,01 | 40,6504 | 40,6324 |
| 10 | 40,6504 | 40,5888 |
| 20 | 40,6504 | 40,1199 |
| 30 | 40,6504 | 35,9897 |
| 34,4 | 40,6504 | 30,5718 |
| 40 | 0 | 21,3173 |

Blízko osy má vztah E = U/d odchylku +0,044 %. Ve vzdálenosti 34,4 mm nadhodnocuje pole o 33 %. U konečných desek přesahuje pole za okraj, kde idealizovaný model předpokládá nulu. Původní animace předpokládala rovnoměrnou hustotu posuvného proudu. Aktuální výpočet používá součet Coulombových polí prstenců se zadaným potenciálem desek. Uprostřed mezery dává 40,63 V/m na ose a 21,53 V/m ve vzdálenosti 40 mm. Ověření elektrostatiky popisuje prostorové omezení této aproximace. Časový průběh nabíjení ani magnetické pole přívodů se tímto řešením neověřují.

## Opakování kontroly

Výpočet spouštěj jen na výslovný pokyn. V IronPythonu Ansys Electronics Desktop 2024 R2 spusť soubor `verify.py`. Vytvoří samostatné projekty v nové složce pod `tmp`. Volitelný argument `capacitor` provede jen druhou úlohu. Výsledky vyhodnotí `node compare.cjs cesta-k-výstupu`, případně s druhým adresářem pro samostatný export kondenzátoru. Při prvním pokusu o výpočet kondenzátoru zůstaly obě desky na nule. Tento běh byl vyřazen. Opravený skript kontroluje uložené potenciály před spuštěním řešiče.

Analytické testy z kořene projektu spustí `node tools/test-maxwell.cjs`. Při sestavení se nespouští Ansys a žádný projekt AEDT nebo surový export se do webu nekopíruje.
