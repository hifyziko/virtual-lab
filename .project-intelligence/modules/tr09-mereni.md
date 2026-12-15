# Měření transformátoru naprázdno a nakrátko

Na MF zvol NN. Sleduj, jak se při přechodu z měření naprázdno na měření nakrátko mění zapojení svorek VN. V náhradním schématu vyhledej, které parametry určíš z každé zkoušky.

ID `tr09-mereni` · skupina `neurčeno`

[Ověřený rozbor implementace](../notes/tr09-mereni.md)

## Výukový pokus

- Začni na kartě Odpory. Táhni vodiče mezi zdířkami. Barevné banánky přesuň na další dvojici. Po ustálení stačí jeden odečet na dvojici. Automatický režim připraví vodiče i odečty.
- Pro všechny tři zkoušky ponech stejný primár. Převod změř při třech snížených napětích. Naprázdno zjemni krok v oblasti nasycení. Nakrátko postupuj od jmenovitého proudu k menším. Ulož oba jmenovité body.

## Princip a omezení podle výkladu

- Na MF zvol NN. Sleduj, jak se při přechodu z měření naprázdno na měření nakrátko mění zapojení svorek VN. V náhradním schématu vyhledej, které parametry určíš z každé zkoušky.
- Naprázdno otevři Grafy a protokol a ukládej body při stejných přírůstcích napětí. Rozsah os se přizpůsobí odečtům. Porovnej proud a účiník na začátku a u nasycení. Můžeš také použít tlačítko Doplnit ukázku.
- Nakrátko porovnej ztráty při plném a polovičním proudu. Jakou část příkonu nevysvětlují odpory vinutí?

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

V. Bartoš, B. Skala, Měření na elektrických strojích, ZČU v Plzni, 2002, kap. 3.1–3.4, s. 32–38, obr. 3.2 a 3.6. A. E. Fitzgerald, C. Kingsley Jr., S. D. Umans, Electric Machinery, 6. vyd., 2003, kap. 2.5, s. 77–80. Zkušební protokoly jednotlivých strojů jsou uvedeny u modelu.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/transformator/apply-lesson-frame.cjs
- versions/vyvoj/m_files/Web/transformator/mereni.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/transformator/mereni.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/module-ui.css
- versions/vyvoj/m_files/Web/transformator/mereni-3d.js
- versions/vyvoj/m_files/Web/transformator/mereni-cad.js
- versions/vyvoj/m_files/Web/transformator/mereni-data.js
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/Web/transformator/shared.css

## Testy odkazující na ID

- tools/test-progressive.cjs
- tools/test-transformer-measurement.cjs
- versions/vyvoj/tools/test-navigation.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- tr02-magnetizacni
- tr03-schema
- tr04-pricna-vetev
- tr05-rozptylova-reaktance
- tr08-zkratovy-proud

## Sazba ve zdrojové stránce

- $15\,\%$
- $20\,\%$
- $I_{\infty}=\frac{U_\mathrm{zdroj}}{R+R_\mathrm{sv}},\qquad U=U_\mathrm{zdroj}-RI$
- $R_\mathrm{sv}=\frac13\sum_{j=1}^3\frac{U_j}{I_j},\qquad R_\mathrm{f,Y}=\frac{R_\mathrm{sv}}{2},\qquad R_{\mathrm{f},\Delta}=\frac32 R_\mathrm{sv}$
- $80\,\mathrm V$
- $400\,\mathrm V$
- $20\,\mathrm V$
- $480\,\mathrm V$
- $I_0$
- $U_0$
- $\lambda$
- $S_\mathrm n=\sqrt3\,U_\mathrm n I_\mathrm n,\qquad \lambda=\frac{\Delta P_0}{\sqrt3\,U_0 I_0}$
- $\Delta P_0$
- $\Delta P_{j0}=\tfrac32 R_\mathrm{NN}I_0^2,\qquad \Delta P_\mathrm{Fe}=\Delta P_0-\Delta P_{j0}$
- $\Delta P_{j0}$
- $10\,\%,\,20\,\%,\,30\,\%$
- $k=\frac{U_\mathrm{VN}}{U_\mathrm{NN}}$
- $\frac{N_\mathrm{VN}}{N_\mathrm{NN}}\simeq \begin{cases}\sqrt3\,k&amp;\mathrm{Dy}\\ k/\sqrt3&amp;\mathrm{Yd}\end{cases}$
- $U_{k,\mathrm f}$
- $U_k/\sqrt3$
- $U_{k,\mathrm f}=U_k$
- $I_k$
- $\lambda=\frac{\Delta P_k}{\sqrt3\,U_k I_k},\qquad u_k=\frac{U_k(I_\mathrm n)}{U_{1,\mathrm n}}$
- $\Delta P_{jk}=\tfrac32\left(R_\mathrm{VN}I_\mathrm{VN}^2+R_\mathrm{NN}I_\mathrm{NN}^2\right)$
- $\Delta P_d=\Delta P_k-\Delta P_{jk}$
- $c=1$
- $c=3$
- $R_k$
- $Z_k=\frac{c\,U_k}{\sqrt3\, I_k},\quad R_k=\frac{c\,\Delta P_k}{3I_k^2},\quad X_k=\sqrt{Z_k^2-R_k^2}$
- $p$
- $R_1$
- $R_2^{\prime}$
- $R_k=\frac{\Delta P_k}{3I_{1\mathrm f}^2},\quad Z_k=\frac{U_{k\mathrm f}}{I_{1\mathrm f}},\quad X_k=\sqrt{Z_k^2-R_k^2},\quad X_{1\sigma}+X'_{2\sigma}=X_k$
- $\overline{U}_{\mathrm{i}}$
- $\overline{U}_{\mathrm{i}}=U_{0\mathrm f}-\overline{I}_{0\mathrm f}\left(R_1+\mathrm j X_{1\sigma}\right)$
- $Q_0\simeq\sqrt{3U_0^2 I_0^2-\Delta P_0^2},\qquad Q_\mu=Q_0-3I_{0\mathrm f}^2 X_{1\sigma}$
- $R_{\mathrm{Fe}}=\frac{3|\overline{U}_{\mathrm{i}}|^2}{\Delta P_0-3I_{0\mathrm f}^2R_1},\qquad X_\mu=\frac{3|\overline{U}_{\mathrm{i}}|^2}{Q_\mu}$
- $380\,\mathrm V$
- $R_\mathrm{VN}$
- $1{,}2\,U_\mathrm n$
- $R_\mathrm{VN}+k^2R_\mathrm{NN}\leq\frac{2}{3}\min_{I_k&gt;0}\frac{\Delta P_k}{I_k^2}.$
- $90\,\%$
- $k\simeq2{,}58$
- $15{,}19\,\mathrm A$
- $\Delta P_k/I_k^2$
- $440\,\mathrm V$
- $24{,}4\,^\circ\mathrm C$
- $75\,^\circ\mathrm C$
- $310/259{,}4$
- $20\,\mathrm{MVA}$
- $60\,\mathrm{Hz}$
- $24\,^\circ\mathrm C$
- $U_k$

## Statická nastavení vstupů

- `id="setting" type="range"`
- `type="range" min="10" max="100" step="1" id="shareR"`
- `value="'+Number(val.toPrecision(10)).toString().replace('.',',')+'"`
- `id="tagTerminals" type="checkbox"`
- `type="checkbox" value="'+key+'"`
- `id="acRange" type="range" min="0" max="'+d.max+'" step="'+d.step+'" value="0"`
- `type="range" min="0" max="900" step="0.1" id="dcSet" value="'+sliderR+'"`
- `id="voltEntry"`
- `id="ampEntry"`

## Odkazy stránky

- https://fileserver-az.core.ac.uk/download/84396176.pdf#page=29
- https://www.mftrasformatori.it/word/wp-content/uploads/2015/11/tenuta-al-corto-250-o-290932_1-ita.pdf#page=9
- https://cdn.www.gob.pe/uploads/document/file/5581617/4959274-pgapcb.pdf#page=122
- https://epubl.ktu.edu/object/elaba%3A168762682/168762682.pdf#page=63
- https://studylib.net/doc/27632739/electric-machines-steady-state--transients-and-design-wit...

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Tolerance je 2 % nebo polovina posledního dílku, podle toho, co je větší. Odchylku můžeš ponechat.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
