# Hi!Fyziko Virtual Lab

Laboratoř pro studenty elektrotechniky a fyziky propojuje pozorování, předpověď a měření. Model musí vycházet z odborného podkladu. Odlišujte výpočty, jejich aproximace a názorné kresby. Při předání pokusu má student vědět, co změnit, co měřit a proč změna vyvolala pozorovaný jev.

## První minuta nového úkolu

Z kořene projektu spusťte node tools/project_intelligence/lab.cjs find "skin effect". Karta nalezeného pokusu ve složce modules popisuje ovládání, předpoklady, rovnice ve výkladu, související moduly a zdroje. Otevírejte jen relevantní nadpis. Nástroj nabízí také module ID, dependencies ID, symbol název a impact relativní/cesta. Pro dohledání řádku symbolu použijte rg -n v nalezeném souboru. Příkaz status zobrazí předání. Novému chatu stačí běžné zadání ve složce projektu.

## Zdroje a rozhodnutí

Aktivní strom je versions/vyvoj/m_files. Některé pokusy mají samostatnou stránku, jiné se registrují do Lab nebo vkládají při sestavení. V kartě odlišujte zmínku ID od programové závislosti. Výchozí rozměry scén, pravidla rozestupů a matematické sazby popisuje versions/PRAVIDLA_LADENI_MODULU.md. Souvislá vysvětlení patří do Ovládání a výklad. Terminologii, vektorové značení a dlouhodobá autorská rozhodnutí shrnuje AGENTS.md. Odborné podklady dohledávejte od docs/LITERATURA-MODULY.md a docs/fuze/. Knihy zůstávají v soukromých podkladech.

## Údržba

Pro změnu modelu vyberte analytický nebo referenční případ. Ověřte jednotky, znaménka a meze platnosti. Změnu vzhledu zkontrolujte na vykreslené scéně. Sestavení zajišťuje node tools/build-release.cjs a společné kontroly node tools/project/check.cjs. Výstup je versions/aktualni/web. Publikovat lze jen výběr prepare-web a push vyžaduje výslovný pokyn autora.

Karty jsou generované. Trvalý odborný doplněk ukládejte do samostatné poznámky a přidejte ji vědomě do výběru souborů. Stav rozpracovaného úkolu průběžně zapisujte podle tasks/SABLONA.md. Automatickou aktualizaci indexů spustí příkaz update, kontrolu bez zápisu check. Přenos přes Git nebo soukromý balíček popisuje PREDANI_PROJEKTU.md.

## Zdroj rozcestníku

Šablona `versions/vyvoj/m_files/Web/lab-shell.html` obsahuje společný rozcestník a nativní části pokusů. `integrate-transformers.cjs` z ní založí pracovní HTML a doplní samostatné lekce a data. Výsledek `Web/interaktivni-elektricke-stroje.html` je odvozený soubor pro integrační nástroje a testy. Do Gitu a soukromého balíčku patří šablona, skripty a samostatné zdroje potřebné pro sestavení. Závěrečný krok připraví rozcestník a odložené soubory v `versions/aktualni/web`.

Odkazy na pole a konstrukci strojů sdílejí řádek `.topic-tools` v `versions/vyvoj/m_files/Web/home-discovery.css`. Řádek má mezery 6 px a při nedostatku šířky se zalamuje. V Chromu ověřeny dvojice pro asynchronní, synchronní a stejnosměrné stroje při šířkách 1024, 1366 a 1920 px a rozestupy odkazů na konstrukci v pěti hlavičkách pokusů.

## Elektrická měření

Elektrická měření a Cvičení jsou ve stejné mřížce jako výukové oblasti. `tools/physics-visual.js` je řadí vedle sebe za společnou petrolejovou linku. V `tools/physics-visual.css` mají sytější výplň. Stav Cvičení sděluje text „Rozpracováno“.

Měření transformátoru `tr09-mereni` patří do oblasti Elektrická měření `#group-area-measurements`, podsekce Elektrické stroje `#group-measurement-machines`. Strom a piktogram Aronova zapojení jsou v `tools/physics-preview.js`. V piktogramu jsou wattmetry v krajních fázích a napěťové větve mají společný uzel na prostřední fázi. Analogový měřák je v `tools/physics-visual.js`, pohybuje se pouze jeho ručka a při nastaveném omezení pohybu stojí.

Ověřeno 14. 12. 2026. Sestavení a kontrola postupného načítání prošly. Telefonní kopie souhlasila ve všech 467 souborech a v odkazech všech oblastí. V Chromu na PC a v Chromu a WebKitu při 360, 390 a 844 px prošlo ověření navigace, pohybu ručky i jeho vypnutí. Telefonní snímky byly vizuálně zkontrolovány.

## Povinná přejímka budoucích modulů

Před založením pokusu nebo rozšířením karet otevři [standard modulu](../versions/STANDARD_MODULU.md). Dodrž společné grafické role, ovládání, přesnost modelu, životní cyklus podle 2B.1 a výkon podle 2B.2. Začni vzorem rodiny nebo příkazem `node tools/project/lesson-check.cjs create muj-pokus` mimo katalog. Nové ID vyžaduje měřicí plán a vlastní test v `config/lesson-standards.json`. Nepřidávej je mezi výchozích 106. Ověř v každém rozlišení skutečnou změnu hodnoty, stabilitu v průběhu i po návratu, model, odezvu, pauzu a uvolnění zdrojů. Po sestavení obnov telefon, ověř shodu a spusť `node tools/project/check.cjs --lesson-browser`. Zapiš výsledky včetně neověřených stavů, aktualizuj a zkontroluj projektovou paměť. Bez dokladů neoznačuj modul za ověřený.
