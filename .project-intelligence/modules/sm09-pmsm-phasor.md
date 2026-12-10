# PMSM – MTPA

U povrchových magnetů jsou obě indukčnosti v modelu stejné. Reluktanční moment je nulový a největší moment vzniká při proudu v ose q.

ID `sm09-pmsm-phasor` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- U vnořených magnetů posouvejte úhel proudu a zkuste najít největší celkový moment. Začněte při 80 A. Během hledání maxima udržujte velikost proudu stálou. Těsně u maxima se táhlo úhlu přichytí k vypočtenému optimu. Šipkami můžete úhel jemně doladit. Úhel se měří od kladné příčné osy q směrem k záporné podélné ose d.
- Pro ruční trasování zvolte menší proud, najděte maximum a stiskněte Uložit bod. Po uložení zvolte Další proud nebo přesuňte táhlo Velikost proudu. Pro nový proud znovu najděte maximum. Pro každou velikost proudu můžete svůj bod novým uložením opravit. Nakonec stiskněte Ukázat optimum. Kroužek označí optimum pro zvolený proud v obou grafech. Přerušovaná stopa MTPA v diagramu d–q spojuje konce optimálních proudových vektorů pro proudy od 0 do 80 A. Přepněte na povrchové magnety a pokus opakujte.

## Princip a omezení podle výkladu

- U povrchových magnetů jsou obě indukčnosti v modelu stejné. Reluktanční moment je nulový a největší moment vzniká při proudu v ose q.
- U vnořených magnetů je příčná indukčnost větší. Natočením proudu k záporné ose d získáte reluktanční moment. Maximum celkového momentu při daném proudu se označuje MTPA.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/pmsm-phasor.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

V evidenci nedoloženo.

## Sazba ve zdrojové stránce

- $\varepsilon$

## Statická nastavení vstupů

- `id="amps" type="range" min="10" max="80" step="10" value="80"`
- `id="controlB" type="range" min="-90" max="90" value="25" step="0.1"`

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
