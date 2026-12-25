# Střední hodnota

Najděte stálý proud, který za zvolenou dobu přenese stejný náboj jako proměnný proud.

ID `em20-stredni` · skupina `obvody`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Projděte kladnou půlperiodu sinusového proudu a odečtěte přenesený náboj. Nastavte stálý proud, který za stejných 10 ms přenese tentýž náboj.
- Přepněte na celou periodu. Porovnejte návrat náboje v záporné půlvlně s jednocestným usměrněním. U tyristoru měňte úhel řízení a porovnejte součet vzorků s integrálem.

## Princip a omezení podle výkladu

- Střední proud přenese za zvolenou dobu stejný výsledný náboj jako proměnný proud.
- Součin proudu a doby jednoho dílku udává příspěvek k přenesenému náboji. Jeho znaménko určuje směr přenosu.

## Vztah ve výkladu

I_{\text{stř}}=\frac{\Delta Q}{D}=\frac1D\int_0^D i(t)\,\mathrm dt

## Odborný podklad

Hi! Fyziko, autorský scénář o tepelném účinku střídavého proudu (RLC_voice_R1).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/teorie/stredni.html
- versions/vyvoj/m_files/teorie/style.css

## Stránka aparatury

- versions/vyvoj/m_files/teorie/stredni.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/lesson.js
- versions/vyvoj/m_files/teorie/style.css

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em19-hodnoty

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="alpha" type="range" min="0" max="180" value="90"`
- `id="cursor" type="range" min="0" max="100" value="100"`
- `id="samples" type="range" min="1" max="256" step="1" value="12"`
- `id="bin" type="range" min="1" max="12" value="3"`
- `id="dc" type="range" min="0" max="1000" value="250"`

## Odkazy stránky

- https://www.youtube.com/watch?v=qg5NEnb1tIY

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- Hi! Fyziko — Efektivní hodnota: Jak ji počítat z hlavy! https://www.youtube.com/watch?v=qg5NEnb1tIY

## Podrobný výklad ze společného dialogu stránky

- Hi! Fyziko – Efektivní hodnota: Jak ji počítat z hlavy!

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
