# Výkonové měniče a DC motor s cizím buzením

## Místní úpravy 9. 12. 2026

- Výkonové měniče mají sedm položek. Z katalogu jsou odpojené pokusy 08 a 09, jejich vývojové zdroje a samostatné stránky jsou dostupné pro další práci. V rozcestníku je jako spoluautor uveden Jiří Fořt.
- Aktivní pokusy zobrazují dvě počítané periody. U obou napěťových střídačů začíná proud induktivní zátěže na nule. Výchozí hodnoty 5 Ω a 80 mH dávají časovou konstantu 16 ms. Zelené šipky na vodičích ukazují okamžitý směr, pevné šipky u popisků referenční orientaci.
- Střídavý měnič napětí nabízí R, L a RL. Volba L používá interní sériový odpor 1 mΩ a nulový počáteční proud. PWM otevírá skok reference v polovině záznamu. Pevné stupnice pulzních měničů vycházejí z celého vypočteného záznamu při aktuálním nastavení.
- V třífázovém střídači jsou pod Kanály proudy jednotlivými ventily a komutační diagram po fázích. V diodových usměrňovačích legenda nese číslo vybrané diody.
- U DC motoru s cizím buzením se rychlost na osách obou grafů vztahuje ke jmenovité zatížené rychlosti výchozího modelu. Počítá se jako rozdíl jednotkové rychlosti naprázdno a odporového poklesu při jmenovitém proudu. Křivka relativního budicího proudu používá lineární magnetizaci. Pravý graf označuje rovnovážný bod a svislou osu v nule.

## Ověření

Sestavení a kontrola katalogu prošly. Testy modelů měničů a cílená kontrola rozběhu, spojitosti mezi periodami a skoku reference prošly. V Edge prošel průchod katalogem a úpravami při 1280 × 600, 1366 × 620 a 1920 × 1080 CSS px. Samostatná kontrola stejnosměrných modelů skončila v části BLDC kvůli chybějícímu DCBLDCFieldBasis v testovacím prostředí. Upravený DC modul se ověřil samostatně v Edge.

## Ventilátorová zátěž v modulu DC motor s cizím buzením

Výchozí moment ventilátoru roste s druhou mocninou poměru aktuálních a jmenovitých otáček. Posuvník nastavuje moment při jmenovitých otáčkách. V nabídce Typ zátěže je k dispozici také konstantní moment. Výpočet pohybu, křivka zátěže i rovnovážný bod používají stejný odporový moment včetně viskózních ztrát. Rámeček v pravém grafu používá označení omega_eq a velikost písma 17 px v souřadnicích grafu. Rovnováhu znázorňuje bod bez dalšího textového popisku.

Ověřen kvadratický průběh, jmenovitý moment, rovnováha obou typů zátěže a konvergence simulace. V Edge při 1280 × 600, 1366 × 620 a 1920 × 1080 prošly přepnutí zátěže, návrat výchozího nastavení a vykreslení bodu mimo rámeček rovnic. Kontrola výkladů prošla.

## Komutační diagram a skupiny grafů třífázového střídače

Komutační diagram je při otevření nahoře místo grafu spínacích povelů. Šest časových řádků odpovídá číslování dvojic tranzistoru a zpětné diody ve schématu. Vyšší úroveň značí vedení, zelená tranzistor a oranžová diodu. Změny sledují spínací hrany i průchody proudu nulou. Nabídka Grafy přepíná komutaci, modulaci, napětí, fázové proudy a proudy ventilů. V podnabídce Jednotlivé kanály lze vybrat konkrétní křivky.

Zátěž s indukovaným napětím je v aktivním katalogu dostupná u měničů se stejnosměrným výstupem. PWM a oba střídače nabízejí R a RL, střídavý měnič napětí R, L a RL.

Sestavení a kontroly měničů i výkladů prošly. V Edge při 1280 × 600, 1366 × 620 a 1920 × 1080 ověřeny popisky všech ventilů, soulad kurzoru s vodivými ventily, přepínače skupin, výběr jednotlivých křivek a přechod do PWM. Rozdělení zátěží ověřeno na stránkách všech aktivních měničů.
