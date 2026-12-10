# Princip pulzně šířkové modulace

Porovnání řídicího a nosného signálu, poměrná doba sepnutí a proud zátěže.

ID `em11-pwm` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvolte skokovou, sinusovou nebo trojúhelníkovou referenci. Sledujte průsečíky s nosnou a změny polarity napětí na stejném můstku.
- Na horním průběhu najděte okamžik rovnosti obou napětí a pod ním změnu výstupního napětí. Změňte hloubku modulace a sledujte průměr napětí za periodu nosné. Přepněte z odporu na odpor a indukčnost. Při stejném poměrném sepnutí zvyšte kmitočet spínání a porovnejte zvlnění proudu. 

## Princip a omezení podle výkladu

- Řídicí sinusový signál má frekvenci odpovídající požadované výstupní frekvenci střídače.
- V komparátoru se porovnává řídicí napětí s trojúhelníkovou nosnou u můstku. Podle výsledku porovnání jsou jednotlivé spínače spínány nebo vypínány.

## Vztah ve výkladu

z=T_1/T_s,\qquad \langle u\rangle_{T_s}=(2z-1)U_d

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 5.1 a 5.4, obr. 5-2 a 5-5, a 6.4.2, obr. 6-10.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/menice/pwm.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/pwm.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/menice/app.js
- versions/vyvoj/m_files/menice/diagram.js
- versions/vyvoj/m_files/menice/lessons.js
- versions/vyvoj/m_files/menice/model.js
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
- `id="slow" type="range" min="1" max="28" value="3"`
- `id="timebase" type="range" min="0" max="1000" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, driveVoltageRatio, voltageScale, solve, fastPwm, squareBridge, rectifierPwm, regulatedRectifier, compareLinks, chopper, simulate, switchNumber, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
