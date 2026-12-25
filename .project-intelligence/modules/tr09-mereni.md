# Měření transformátoru naprázdno a nakrátko

Při nasycení porovnej přírůstky napětí a proudu.

ID `tr09-mereni` · skupina `neurčeno`

[Ověřený rozbor implementace](../notes/tr09-mereni.md)

## Výukový pokus

- Změř odpory obou vinutí a převod transformátoru.
- Při zkoušce naprázdno nech sekundární vinutí rozpojené. Nakrátko spoj jeho tři svorky a při sníženém napětí nastav jmenovitý proud primáru.

## Princip a omezení podle výkladu

- Při nasycení porovnej přírůstky napětí a proudu.
- V prohlídce transformátoru posouvej Průhlednost doprava. Pod vnějším vinutím VN uvidíš vinutí NN blíže k jádru. Obě vinutí na jednom sloupku spřahuje společný magnetický tok.
- Nakrátko přepočti odpor sekundáru na primár a porovnej ztráty při plném a polovičním proudu.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

V. Bartoš, B. Skala, Měření na elektrických strojích, 2002, kap. 3.1–3.4, s. 32–38, obr. 3.2 a 3.6. A. E. Fitzgerald, C. Kingsley Jr., S. D. Umans, Electric Machinery, 6. vyd., 2003, kap. 2.5, s. 77–80.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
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
- $R$
- $R_{\mathrm{sv}}$
- $R_\mathrm{sv}=\frac13\sum_{j=1}^3\frac{U_j}{I_j},\qquad R_\mathrm{f,Y}=\frac{R_\mathrm{sv}}{2},\qquad R_{\mathrm{f},\Delta}=\frac32 R_\mathrm{sv}$
- $P=W_1+W_2$
- $90^\circ$
- $10\,\%,\ 20\,\%$
- $30\,\%$
- $U_{\mathrm{VN}}$
- $U_{\mathrm{NN}}$
- $p_U=\frac{U_\mathrm{VN}}{U_\mathrm{NN}}$
- $\frac{N_\mathrm{VN}}{N_\mathrm{NN}}\simeq \begin{cases}\sqrt3\,p_U&amp;\mathrm{Dy}\\ p_U/\sqrt3&amp;\mathrm{Yd}\\ p_U&amp;\mathrm{Yy}\end{cases}$
- $80\,\mathrm V$
- $400\,\mathrm V$
- $20\,\mathrm V$
- $480\,\mathrm V$
- $U_0$
- $I_0$
- $\Delta P_0$
- $S_\mathrm n=\sqrt3\,U_\mathrm n I_\mathrm n,\qquad \lambda=\frac{\Delta P_0}{\sqrt3\,U_0 I_0}$
- $\Delta P_{j0}=\tfrac32 R_{\mathrm{sv},1}I_0^2=3R_1 I_{0,\mathrm f}^2,\qquad \Delta P_\mathrm{Fe}=\Delta P_0-\Delta P_{j0}$
- $U_{k,\mathrm f}$
- $U_k/\sqrt3$
- $U_{k,\mathrm f}=U_k$
- $I_k$
- $\lambda=\frac{\Delta P_k}{\sqrt3\,U_k I_k},\qquad u_k=\frac{U_k(I_\mathrm n)}{U_{1,\mathrm n}}$
- $p=N_1/N_2,\qquad R_{2,\mathrm{DC}}^\prime=p^2R_{2,\mathrm{DC}}$
- $I_{k,\mathrm f}=I_k$
- $I_{k,\mathrm f}=I_k/\sqrt3$
- $\Delta P_{jk}=3I_{k,\mathrm f}^2(R_{1,\mathrm{DC}}+R_{2,\mathrm{DC}}^\prime)$
- $\Delta P_d=\Delta P_k-\Delta P_{jk}$
- $c=1$
- $c=3$
- $R_k$
- $Z_k=\frac{c\,U_k}{\sqrt3\, I_k},\quad R_k=\frac{c\,\Delta P_k}{3I_k^2},\quad X_k=\sqrt{Z_k^2-R_k^2}$
- $p=N_{\mathrm{VN}}/N_{\mathrm{NN}}$
- $R_k-R_1$
- $R_2^\prime$
- $R_k=\frac{\Delta P_k}{3I_{k,\mathrm f}^2},\quad Z_k=\frac{U_{k,\mathrm f}}{I_{k,\mathrm f}},\quad X_k=\sqrt{Z_k^2-R_k^2},\quad X_{1\sigma}+X'_{2\sigma}=X_k$
- $\overline{U}_{\mathrm{i}}$
- $\overline{U}_{\mathrm{i}}=U_{0\mathrm f}-\overline{I}_{0\mathrm f}\left(R_1+\mathrm j X_{1\sigma}\right)$
- $Q_0\simeq\sqrt{3U_0^2 I_0^2-\Delta P_0^2},\qquad Q_\mu=Q_0-3I_{0\mathrm f}^2 X_{1\sigma}$
- $R_{\mathrm{Fe}}=\frac{3|\overline{U}_{\mathrm{i}}|^2}{\Delta P_0-3I_{0\mathrm f}^2R_1},\qquad X_\mu=\frac{3|\overline{U}_{\mathrm{i}}|^2}{Q_\mu}$
- $380\,\mathrm V$
- $R_{\mathrm{VN}}$
- $p_U\simeq2{,}58$
- $R_\mathrm{VN}+p_U^2R_\mathrm{NN}\leq\frac{2}{3}\min_{I_k&gt;0}\frac{\Delta P_k}{I_k^2}.$

## Statická nastavení vstupů

- `id="setting" type="range"`
- `type="range" min="10" max="100" step="1" id="shareR"`
- `value="'+Number(val.toPrecision(10)).toString().replace('.',',')+'"`
- `id="tagTerminals" type="checkbox"`
- `type="range" min="0" max="100" step="1" value="0" id="shield"`
- `type="checkbox" value="'+key+'"`
- `id="acRange" type="range" min="0" max="'+d.max+'" step="'+d.step+'" value="0"`
- `type="range" min="0" max="900" step="0.1" id="dcSet" value="'+sliderR+'"`
- `id="voltEntry"`
- `id="ampEntry"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Tolerance je 2 % nebo polovina posledního dílku, podle toho, co je větší. Odchylku můžeš ponechat.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
