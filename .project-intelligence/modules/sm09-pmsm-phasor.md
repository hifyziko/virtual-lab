# PMSM – MTPA

Úhel proudu ε měříme od osy +q směrem k −d. Zátěžný úhel β se měří od svorkového napětí k budicímu. Nulový úhel proudu tedy neznamená nulový moment.

ID `sm09-pmsm-phasor` · skupina `neurčeno`

[Ověřený rozbor implementace](../notes/sm09-pmsm-phasor.md)

## Výukový pokus

- Zvolte vnořené magnety a proud 80 A. Táhněte za bod v grafu nebo za hrot šipky vpravo. Mění se úhel, velikost proudu zůstává stejná. Bod se u maxima přichytí. Úhel lze doladit šipkami na klávesnici.
- Stiskněte Uložit bod. Kroužek označí uloženou polohu. Při stejném proudu ji dalším uložením opravíte. Postupně snižujte proud, ukládejte maxima a nakonec zvolte Ukázat optimum.

## Princip a omezení podle výkladu

- Úhel proudu ε měříme od osy +q směrem k −d. Zátěžný úhel β se měří od svorkového napětí k budicímu. Nulový úhel proudu tedy neznamená nulový moment.
- Pro vnořené magnety je příčná indukčnost větší. Při natočení doleva jsou rozdíl indukčností i podélný proud záporné. Reluktanční moment je proto při kladném příčném proudu kladný. Magnetický moment přitom klesá. MTPA hledá maximum jejich součtu při daném proudu.
- Přepněte na povrchové magnety. Obě indukčnosti jsou 3 mH. Reluktanční moment je nulový a maximum leží v ose q.

## Vztah ve výkladu

\begin{gathered}i_d=-I\sin\varepsilon,\quad i_q=I\cos\varepsilon\\ M=\tfrac32 p\left[\Psi_{\mathrm{PM}}i_q+(L_d-L_q)i_di_q\right]\\ \mathrm{IPMSM}\quad L_q=6\,\mathrm{mH}>L_d=3\,\mathrm{mH}\end{gathered}

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/machine-construction-links.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/pmsm-phasor.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/synchronous/test-pmsm-browser.cjs
- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm03-torque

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
