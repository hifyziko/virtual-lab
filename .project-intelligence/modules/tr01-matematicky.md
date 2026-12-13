# Matematický transformátor

Tok a toková vazba nejsou stejné veličiny: vazba zahrnuje i počet závitů.

ID `tr01-matematicky` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte proudy a vazbu vinutí; sledujte vazby toků a napěťové rovnice.
- Porovnejte dokonalou vazbu s případem rozptylu.

## Princip a omezení podle výkladu

- Tok a toková vazba nejsou stejné veličiny: vazba zahrnuje i počet závitů.
- Převod napětí ideálního transformátoru plyne ze společného toku, nikoli ze stejnosti proudů obou vinutí.

## Vztah ve výkladu

\psi=N\Phi

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/HiFyziko_TR04_pricna_vetev_v8.html
- versions/vyvoj/m_files/TR05_rozptylova_reaktance_navrh.html
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/Web/transformator/TR02_magnetizacni_proud.html
- versions/vyvoj/m_files/Web/transformator/apply-lesson-frame.cjs
- versions/vyvoj/m_files/Web/transformator/hodinove-cislo-navrh.html
- versions/vyvoj/m_files/Web/transformator/index.html
- versions/vyvoj/m_files/Web/transformator/lesson-frame.css
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/schema-preview.js
- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/index.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr03-schema
- tr05-rozptylova-reaktance

## Sazba ve zdrojové stránce

- $u_1(t)=N_1\frac{\mathrm d\Phi(t)}{\mathrm dt}$
- $u_2(t)=N_2\frac{\mathrm d\Phi(t)}{\mathrm dt}$
- $N_1i_1(t)-N_2i_2(t)=0$
- $i_1$
- $i_2$
- $u_2$
- $N_1i_1-N_2i_2=0$

## Statická nastavení vstupů

- `id="u1" type="range" min="60" max="300" step="0.1" value="230"`
- `id="f" type="range" min="20" max="100" step="0.1" value="50"`
- `id="n1" type="range" min="80" max="500" step="1" value="200"`
- `id="n2" type="range" min="40" max="400" step="1" value="100"`
- `id="r" type="range" min="10" max="150" step="0.1" value="40"`
- `id="phase" type="range" min="0" max="360" step="0.1" value="0"`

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
