# Řízený tyristorový usměrňovač

Vliv úhlu řízení na střední hodnotu usměrněného napětí v trojfázovém uzlovém spojení.

ID `em10-tyristory` · skupina `converters`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zvětšujte úhel řízení. Vyberte zátěž s protinapětím, nastavte jeho zápornou hodnotu a zvětšete indukčnost.
- Sledujte, zda je proud nepřerušovaný, a porovnejte znaménka středního napětí a proudu.

## Princip a omezení podle výkladu

- Kosinový vztah platí pro ideální uzlový usměrňovač s nepřerušovaným proudem. Při přerušovaném vedení se střední napětí určí integrací celé křivky včetně intervalů s nulovým proudem.
- Při nepřerušovaném kladném proudu a záporném středním napětí se energie předává ze stejnosměrné strany na střídavou.

## Vztah ve výkladu

U_d=U_{d0}\cos\alpha

## Odborný podklad

Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 4.3.4–4.4, obr. 4-12 a 4-15.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/menice/tyristory.html

## Stránka aparatury

- versions/vyvoj/m_files/menice/tyristory.html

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
- `id="slow" type="range" min="1" max="10" value="3"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/menice/model.js — bridge, diodeReading, driveVoltageRatio, referencePhase, voltageScale, solve, fastPwm, squareBridge, rectifierPwm, regulatedRectifier, compareLinks, chopper, simulate, switchNumber, conductingValve, componentVoltages
- versions/vyvoj/m_files/stridac/model.js — reference, intervals, build, advance, at, conductingDevice

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Třífázový řízený usměrňovač https://www.youtube.com/watch?v=iMyYb7KfW2g

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
