# FFT · Rozklad a skládání signálu

Rozložte napětí na harmonické složky a složte z nich původní průběh.

ID `em21-fft` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Posouvejte táhlo rozkladu a sledujte, jak z původního napětí postupně vystupují jednotlivé složky. Omezte nejvyšší řád a prohlédněte si zbývající průběh.
- Přepněte na obdélník. Sledujte, jak vyšší liché harmonické dotvářejí hranu.

## Princip a omezení podle výkladu

- Kmitočet určuje počet kmitů za sekundu. Výška spektrální čáry udává amplitudu harmonické.
- Posuňte signál v čase. Amplitudy zůstanou stejné, změní se fáze.

## Vztah ve výkladu

f_{\mu}=\mu f_1

## Odborný podklad

Jez Swanson, An Interactive Introduction to Fourier Transforms.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/druhy.cjs
- tools/telefon/galerie.cjs
- tools/telefon/otoceni.cjs
- tools/telefon/porovnani.cjs
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/cviceni/fft.js
- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/relativity/index.html
- versions/vyvoj/m_files/teorie/fft.html
- versions/vyvoj/m_files/teorie/style.css

## Stránka aparatury

- versions/vyvoj/m_files/teorie/fft.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/fft.js
- versions/vyvoj/m_files/teorie/style.css

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em20-stredni
- em19-hodnoty

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="fold" type="range" min="0" max="1000" value="0"`
- `id="limit" type="range" min="1" max="16" step="1" value="16"`
- `id="delay" type="range" min="0" max="64" step="1" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
