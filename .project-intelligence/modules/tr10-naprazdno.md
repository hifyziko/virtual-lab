# Zapínací a magnetizační proud transformátoru

Porovnej první proudovou špičku a tvar ustáleného magnetizačního proudu.

ID `tr10-naprazdno` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Propoj vinutí a sondy. Při stejném úhlu sepnutí obrať znaménko počátečního zmagnetování.
- Nech počáteční zmagnetování nulové. Změň remanentní indukci materiálu a zopakuj měření.

## Princip a omezení podle výkladu

- Porovnej první proudovou špičku a tvar ustáleného magnetizačního proudu.
- Odpoj N a porovnej třetí harmonickou proudu a indukovaného napětí.
- Otevři a uzavři sekundární trojúhelník.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/transformator/naprazdno.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/naprazdno.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/module-ui.css
- versions/vyvoj/m_files/Web/transformator/mereni-3d.js
- versions/vyvoj/m_files/Web/transformator/mereni-cad.js
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/Web/transformator/naprazdno-scope.js
- versions/vyvoj/m_files/Web/transformator/naprazdno.js
- versions/vyvoj/m_files/Web/transformator/shared.css
- versions/vyvoj/m_files/menice/diagram.js

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- 11-transformator
- tr02-magnetizacni
- mag01-magnetizace
- mag02-hystereze
- mag03-hysterezni-ztraty
- tr04-pricna-vetev
- tr09-mereni
- mat-slozky

## Sazba ve zdrojové stránce

- $B_r$
- $H=0$
- $95{,}5\,\mathrm{mT}$
- $\pm1{,}2\,\mathrm{A}$
- $\pm60\,\mathrm{mA}$
- $90^\circ$
- $0,3,7\,\mathrm{ms}$
- $120^\circ$
- $5\,\mathrm{ms}$
- $3$
- $7\,\mathrm{ms}$
- $18$
- $144$
- $20\times60\,\mathrm{mm^2}$
- $200$
- $100$
- $2\,\Omega$
- $0{,}5\,\Omega$
- $100\,\%$
- $101{,}8\,\mathrm V$
- $50\,\mathrm{Hz}$
- $u_i=N_w\,\mathrm d\Phi/\mathrm dt$
- $N_w$
- $\Phi$
- $4\,\mathrm{s}$
- $40\,\mathrm{ms}$
- $0{,}1\,\%$
- $1\,\mathrm{\mu A}$
- $1\,\mathrm{mV}$
- $12\,\mathrm{s}$
- $20\,\mathrm{ms}$
- $1\,\mathrm{k\Omega}$
- $i_0=(i_\mathrm{U}+i_\mathrm{V}+i_\mathrm{W})/3$
- $\mu=3,9,15,\ldots$
- $\mu=3,9,\ldots$

## Statická nastavení vstupů

- `type="checkbox" id="tagTerminals"`
- `type="range" min="0" max="100" value="0" id="shield"`
- `id="showI" type="checkbox"`
- `id="showU" type="checkbox"`
- `id="showS" type="checkbox"`
- `id="showF" type="checkbox"`
- `type="range" id="cursor" min="0" max="3839" value="0"`
- `type="range" id="slow" min="1" max="28" value="3"`
- `id="timebase" type="range" min="0" max="1000" value="500"`
- `id="trScale" type="range" min="25" max="124" step="1" value="100"`
- `id="trAngle" type="range" min="0" max="360" step="1" value="0"`
- `type="range" id="trFlux" min="-100" max="100" step="1" value="0"`
- `type="range" id="trBr" min="0" max="200" step="any"`
- `id="trPole1" type="number" value="0" min="0" max="40" step="0.1"`
- `id="trPole2" type="number" value="0" min="0" max="40" step="0.1"`
- `id="trPole3" type="number" value="0" min="0" max="40" step="0.1"`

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
