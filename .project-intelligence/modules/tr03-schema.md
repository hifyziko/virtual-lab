# Náhradní schéma transformátoru

Příčná větev reprezentuje magnetování a ztráty v železe; podélné prvky odpor vinutí a rozptyl.

ID `tr03-schema` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte zátěž a porovnávejte napětí, proudy a úbytky na prvcích schématu.
- Sledujte zvlášť příčnou větev a podélné impedance.

## Princip a omezení podle výkladu

- Příčná větev reprezentuje magnetování a ztráty v železe; podélné prvky odpor vinutí a rozptyl.
- Přepočet na jednu stranu zachovává výkonovou bilanci; přepočtený proud není skutečný proud druhého vinutí.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/HiFyziko_TR04_pricna_vetev_v8.html
- versions/vyvoj/m_files/TR05_rozptylova_reaktance_navrh.html
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/transformator/TR02_magnetizacni_proud.html
- versions/vyvoj/m_files/Web/transformator/apply-lesson-frame.cjs
- versions/vyvoj/m_files/Web/transformator/hodinove-cislo-navrh.html
- versions/vyvoj/m_files/Web/transformator/index.html
- versions/vyvoj/m_files/Web/transformator/lesson-frame.css
- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html
- versions/vyvoj/m_files/Web/transformator/zkratovy-proud.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/nahradni_schema.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr09-mereni
- tr04-pricna-vetev
- tr05-rozptylova-reaktance

## Sazba ve zdrojové stránce

- $U_1=U_2^{\prime}=pU_2$
- $I_1=I_2^{\prime}=I_2/p$
- $p=\frac{N_1}{N_2}=\frac{U_1}{U_2}$
- $Z^{\prime}=p^2Z$
- $Z=Z^{\prime}/p^2$
- $R_2=0{,}4\,\Omega,\quad X_{2\sigma}=0{,}6\,\Omega$
- $R_{\mathrm{Fe}}=1500\,\Omega,\quad X_\mu=500\,\Omega$
- $Z=\frac{Z^{\prime}}{p^2}$
- $\overline{I}_0=\overline{I}_{\mathrm{Fe}}+\overline{I}_{\mu}$

## Statická nastavení vstupů

- `id="p" type="range" min=".5" max="5" step="0.05" value="2"`
- `id="r" type="range" min="5" max="100" step="0.5" value="20"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Transformátor – náhradní schéma https://www.youtube.com/watch?v=Cm8Dbactib4

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
