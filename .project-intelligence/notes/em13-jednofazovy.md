# Jednofázový napěťový střídač a spektrum průběhů

## Regresní kontrola 21. 12. 2026

NUM-01. Autor zvolil variantu 2. Obdélníkové řízení ukazuje periodický provoz v rozsahu 1–100 Hz. Stejnosměrný přechodný děj do tohoto režimu nepatří. Původní nula způsobila dělení nulovým počtem intervalů. Nyní se před výpočtem periody i při návratu z PWM použije nejbližší přípustná mez. Pro chybějící nebo nečíselnou frekvenci model použije výchozích 50 Hz. Nula v obou PWM včetně skoku zůstává platná. Společný osciloskop čeká na prostor pro legendu i průběh.

Test `node tools/test-converter-basics.cjs` před opravou selhal pro obdélníkové řízení s odporem při 0 Hz. Po opravě prošlo všech 36 kombinací včetně původních nul. Při 1 Hz je v celé sekundě 2 400 intervalů a polarita se obrací po 0,5 s. Pro odpor, RL i motor vyšel v ideálním můstku průměr napětí za periodu nulový. Další doklady jsou v místním audit/stage-01. MEM-01 zůstává otevřené bez zásahu do architektury.

Chrome 159 a WebKit 26.5 při 1366 × 768 a 390 × 844 ověřily nové meze, mezilehlou hodnotu, krok klávesnicí, návrat na 50 Hz a otevření výkladu. Při změně frekvence se zachovává výřez. Pro ukázku celé periody při 1 Hz posuňte Časovou základnu doleva. V záznamu 0–1 080 ms jsou změny polarity v 500 a 1 000 ms. Zkouška v Chromu navíc ověřila návrat z nulové reference obou PWM včetně skoků a simulovanou obnovu formuláře.

## Volba řízení a skok zadání

Nabídka Způsob řízení přepíná obdélníkové řízení a bipolární či unipolární PWM. U skoku zadání vycházejí obě táhla výstupní frekvence ze společného rozsahu 0–100 Hz po 1 Hz, obě táhla hloubky modulace ze společného rozsahu 0–100 % po 1 procentním bodu. Při nulové frekvenci fáze stojí a osciloskop používá konečné časové okno i při nulové frekvenci na obou stranách skoku.

V místním sestavení ověřeny oba režimy skoku v Edge při 1366 × 768 a 1920 × 1080, včetně krajních hodnot, posunu časového kurzoru a konečných souřadnic grafu. Prošly modelové testy měničů, střídače a spektrální analýzy.

Výklad zapojení navazuje na V. Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.2.2 a 6.4.2, obr. 6-10. Spektrální analýza v menice/spectrum.js je rozšířením stávajícího osciloskopu. Vybraný kanál i obě pólová napětí vycházejí ze vzorků modelu střídače v zobrazeném okně. Pravý kraj se podruhé nezapočítává. Při změně časové základny se tedy mění také rozlišení Δf = 1/T.

Výpočet používá FFT o základu dvě, při libovolném počtu vzorků Bluesteinovu konvoluci. Jednostranné efektivní hodnoty respektují samostatnou stejnosměrnou složku a u sudého počtu vzorků i Nyquistovu frekvenci. Zvolená složka se v čase obnovuje včetně fáze vůči začátku okna. Časové harmonické mají řád μ. THD se vyhodnocuje z vyšších harmonických až po mez vzorkování při celém počtu výstupních period, nenulové základní a u PWM při celočíselném poměru spínací a výstupní frekvence. Výřez přes změnu frekvence nemá jedinou základní frekvenci. Pro porovnání ustáleného stavu je třeba vynechat rozběh.

Při 50 Hz, 500 Hz, hloubce 80 %, 5 Ω a 80 mH má každá větev vůči záporné sběrnici na 500 Hz přibližně 94,63 V. Při bipolární PWM se protifázové složky v rozdílu sečtou na 189,27 V. Při unipolární PWM jsou ve fázi a na zátěži se vyruší. Základní harmonická zůstává prakticky stejná. Vyšší složky v okolí dvojnásobku spínací frekvence zůstávají i při nulové čáře na nosné.

Numerickou kontrolu přímou diskrétní Fourierovou transformací, Parsevalovou rovností a porovnáním skutečných simulovaných průběhů zajišťuje tools/test-converter-fft.cjs.
