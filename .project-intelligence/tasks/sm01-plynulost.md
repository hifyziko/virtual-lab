# Princip synchronního stroje — plynulost vykreslování

- Hlášení 2. 12. 2026: pomalá animace a problikávání značek Bₛ, S a J. Popisky se dříve střídaly mezi prostým SVG textem a KaTeXem, protože scéna vznikala i v mezisnímcích bez sazby.
- Značky v `princip.js` mají vlastní trvalé skupiny v SVG a mění polohu. Sdílený `machine-art.js` poskytuje vrstvy statoru, rotoru a siločar a souřadnice značek. Původní volání rendereru vracejí stejnou kresbu. V `charts.js` jsou osy a charakteristika oddělené od živých křivek a odečtů.
- Vykreslení stroje sleduje obnovu prohlížeče. Numerické siločáry a grafy se za běhu obnovují nejvýše jednou za 65 ms, změny nastavení se promítají hned. Smyčka při zpoždění dohání nejvýše 120 ms po krocích modelu do 60 ms. Vzorce stroje a nastavené úhlové rychlosti zůstaly stejné.
- Prošly `test-model.cjs`, `test-princip-sound.cjs` a `test-sync-window-fit.cjs`. Cílená kontrola v Node s náhradou rozhraní DOM ověřila zachování uzlů Bₛ, S a J při otáčení, změnu počtu pólů, vypnutí buzení, pauzu, opakované použití os grafu a jednu sekundu modelového času při 50ms intervalech mezi snímky. V prohlížeči nebyla měřena snímková frekvence.
- Sestavení `node tools/build-release.cjs` a úplná kontrola `node tools/project/check.cjs` prošly. Aktuální výukový balíček pro `sm01-princip` obsahuje všechny čtyři upravené skripty a prošel kontrolou postupného načítání.
