# Jednofázový napěťový střídač

Napětí H-můstku a přechod proudu mezi tranzistory a diodami.

ID `em13-jednofazovy` · skupina `converters`

[Ověřený rozbor implementace](../notes/em13-jednofazovy.md)

## Výukový pokus

- Při obdélníkovém řízení vyhledejte změnu polarity napětí. Porovnejte průchod proudu nulou u zátěže R a RL. Ve schématu sledujte, kdy vedou diody.
- Zapněte FFT, zvolte Poslední perioda a potom Nosná. Při přechodu z bipolární na unipolární PWM porovnejte fáze napětí obou větví a velikost stejné složky na zátěži.

## Princip a omezení podle výkladu

- Bipolární PWM střídá obě polarity napětí meziobvodu. Unipolární PWM má navíc nulovou úroveň: oba konce zátěže jsou na stejné sběrnici. Proud zátěží RL přitom může dál téct.
- Průběh proudu je následně dán charakterem zátěže. Při zatížení do odporu a indukčnosti převezmou po vypnutí spínačů vedení proudu nulové diody.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.2.2, s. 65, a 6.4.2, obr. 6-10.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/project/lesson-regression.cjs
- tools/telefon/telefon-pokusy.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/menice/jednofazovy.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/jednofazovy.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/menice/app.js
- versions/vyvoj/m_files/menice/diagram.js
- versions/vyvoj/m_files/menice/lessons.js
- versions/vyvoj/m_files/menice/model.js
- versions/vyvoj/m_files/menice/spectrum.js
- versions/vyvoj/m_files/menice/style.css
- versions/vyvoj/m_files/stridac/model.js

## Testy odkazující na ID

- tools/test-inverter.cjs
- tools/test-scene-layout-browser.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

V evidenci nedoloženo.

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="cursor" type="range" min="0" max="2400" value="310"`
- `id="slow" type="range" min="1" max="10" value="3"`
- `id="timebase" type="range" min="0" max="1000" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, referencePhase, voltageScale, solve, fastPwm, squareFrequency, squareBridge, chopper, simulate, switchNumber, conductingValve, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
