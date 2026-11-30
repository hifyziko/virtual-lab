# Ověření vyhledávání a přenosu
Z kořene spusťte node tools/project_intelligence/test.cjs. Kontrola porovnává ID průvodce s dříve pozorovaným katalogem, ověřuje karty, cesty, konkrétní symbol, dopad změny sdíleného vykreslování vln a oddělení indexů od dodávky Pages. Příkaz check lze přidat jako samostatnou kontrolu CI po checkoutu s Git LFS. Běžná publikace je oddělená.

Index je odvozený z místního obsahu povolených zdrojů včetně rozpracovaných úprav. Při přenosu přes Git musí být související zdroje i paměť ve stejném předaném stavu. Při rozdílu spusťte update a prohlédněte změny. Výsledky vyhledávání ukazují soubory evidované statickou analýzou, nikoli kompletní běhový graf.

Pro porovnání objemu výstupu lze spustit rg -il reconstructMatrix versions/vyvoj/m_files a dotaz symbol reconstructMatrix. První postup čte kandidátní soubory na disku, druhý čte lokální index. Počet znaků výstupu není počet tokenů modelu. Vstupní kontext byl při kontrole dlouhý 2 266 bajtů UTF-8; pravidla AGENTS.md a vnořené instrukce se počítají zvlášť.

Ve srovnávacím běhu 30. listopadu 2026 našel rg -il --fixed-strings reconstructMatrix ve vývojovém stromu dva soubory za 242 ms. Dotaz symbol vybral jednu deklaraci ve zdrojové stránce za 159 ms. Jde o jednorázové časy včetně spuštění procesu. Vyhledávání textu a vyhledání deklarace mají různé cíle. Spotřeba tokenů nebyla měřena. Bezprostředně opakovaný check vrátil nula přepočítaných položek a nula rozdílů. Samostatný numerický a prezentační test ECCD prošel. Ruční rozbor je připojen na kartě fu16-eccd.
