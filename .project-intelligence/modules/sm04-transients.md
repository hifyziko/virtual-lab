# Přechodové a rázové reaktance

Konečné napětí nedovoluje okamžitý skok tokové vazby uzavřeného rotorového obvodu. To není zákaz lokální změny indukce v každém bodě.

ID `sm04-transients` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Zkratky v hlavičce nastaví rázový, přibližný přechodný nebo ustálený bod na časové ose. Při dosažení značky na posuvníku se příslušné tlačítko zvýrazní.
- Měňte čas po skoku a sledujte změnové proudy budicího obvodu a klece.

## Princip a omezení podle výkladu

- Konečné napětí nedovoluje okamžitý skok tokové vazby uzavřeného rotorového obvodu. To není zákaz lokální změny indukce v každém bodě.
- Předepsaný skok statorového proudu není úplná simulace zkratu. Číselné reaktance a časy jsou vlastnostmi výukového modelu.

## Vztah ve výkladu

u_r=R_ri_r+\frac{\mathrm d\psi_r}{\mathrm dt}

## Odborný podklad

Chmelík: kap. 38, tištěná str. 125 (budicí a tlumicí obvody); Fitzgerald: Electric Machinery, dodatek C.2.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/transients.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm12-synchronizing
- tr08-zkratovy-proud

## Sazba ve zdrojové stránce

V evidenci nedoloženo.

## Statická nastavení vstupů

- `id="time" type="range" min="0" max="100" step=".2" value="0"`
- `type="checkbox" id="damper"`
- `id="angle" type="range" min="0" max="90" step="1" value="0"`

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
