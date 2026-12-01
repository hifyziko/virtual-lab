# Komplexní čísla a fázory

Model je v teorie/fazor-model.js. Vstupy jsou amplitudy ve voltech a vzájemná fáze ve stupních. Pro výpočet používá radiány a společnou frekvenci 1 Hz. V teorie/fazor-app.js převádí kladnou imaginární složku na menší obrazovkovou souřadnici y. Amplitudové fázory jsou časově stálé. Rotace a svislý průmět vytvářejí okamžité napětí.

Konvence vycházejí z videí Jiřího Mušky, KEP FEL ZČU. Didaktická animace odebírá společné natočení všech šipek. Podmínkou je stejná frekvence obou signálů.

Node tools/test-phasors.cjs ověřuje 64 250 časových vzorků, úplné vyrušení, nulový dělitel a všechny kvadranty.

Desktopový rámec a typografické role přebírá z modulu FFT ve stejné skupině. V Edge byly rozměry, poloha a velikosti písma shodné při 1024 × 640, 1280 × 720 a 1920 × 1080. Ověřená animace zachová polohu fázorů při běžícím časovém jezdci. Přímý a rekonstruovaný součet lze porovnat v poslední scéně.

- [Střídavý harmonický signál](https://www.youtube.com/watch?v=xUMZ6EC1RX4)
- [Úvod do fázorových diagramů](https://www.youtube.com/watch?v=XDmAG5MFk0I)
- [Symbolicko-komplexní metoda](https://www.youtube.com/watch?v=lKpecnEIqlA)
