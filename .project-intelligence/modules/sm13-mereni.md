# Měření na synchronním stroji

Při změně buzení porovnej statorový proud a jalový výkon.

ID `sm13-mereni` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Změř charakteristiky naprázdno a nakrátko a urči reaktance.
- Porovnej sled fází, frekvenci, napětí a fázový rozdíl. Po připojení udržuj výkon měničem.

## Princip a omezení podle výkladu

- Při změně buzení porovnej statorový proud a jalový výkon.
- Najdi minimum každé V-křivky.
- Naprázdno nastav měnič na nulu a zapni zdroj. V pohledu Řez pomalu zvyšuj frekvenci měniče a sleduj hřídel. Vpravo se pod kartáči budiče střídají lamely komutátoru. Uprostřed se každý kartáč dotýká stále stejného hladkého kroužku. Tudy přivádíš stejnosměrný proud do budicího vinutí rotoru generátoru. Posuň Průhlednost ze středu do tří čtvrtin. Koš statorového vinutí stojí. Na konci dráhy uvidíš, jak se s hřídelí otáčejí budicí cívky šesti pólů i vinutí kotvy budiče.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 5.2–5.4.3 a 5.5–5.6, s. 65–73 a 75–79.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/module-guide.css
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/synchronous/mereni.css
- versions/vyvoj/m_files/Web/synchronous/mereni.html

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/mereni.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/Web/magnetic-field/contours.js
- versions/vyvoj/m_files/Web/module-ui.css
- versions/vyvoj/m_files/Web/synchronous/machine-art.js
- versions/vyvoj/m_files/Web/synchronous/mereni-3d.js
- versions/vyvoj/m_files/Web/synchronous/mereni-board.js
- versions/vyvoj/m_files/Web/synchronous/mereni-field-basis.js
- versions/vyvoj/m_files/Web/synchronous/mereni-field.js
- versions/vyvoj/m_files/Web/synchronous/mereni-model.js
- versions/vyvoj/m_files/Web/synchronous/mereni-ui.js
- versions/vyvoj/m_files/Web/synchronous/mereni.css
- versions/vyvoj/m_files/Web/transformator/mereni-flux.js
- versions/vyvoj/m_files/Web/transformator/mereni-rig.js
- versions/vyvoj/m_files/Web/transformator/shared.css

## Testy odkazující na ID

- tools/test-am-coil.cjs
- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm12-synchronizing
- sm11-v-curves

## Sazba ve zdrojové stránce

- $I_b$
- $1\,000\,\mathrm{min}^{-1}$
- $U_i=f(I_b),\quad n=n_n\qquad (5.1)$
- $U_i=4{,}44\,fNk_v\Phi\qquad (5.2)$
- $N$
- $\Phi$
- $k_v$
- $400\,\mathrm V$
- $I_k=f(I_b)\qquad (5.3)$
- $X_d=X_{ad}+X_\sigma\qquad (5.4)$
- $d$
- $q$
- $X_d$
- $X_q$
- $X_d'$
- $X_q'$
- $X_d''$
- $X_q''$
- $X_d=X_{ad}+X_\sigma\qquad (5.7)$
- $X_q=X_{aq}+X_\sigma\qquad (5.8)$
- $X_{ad}$
- $X_{aq}$
- $X_\sigma$
- $X_{f\sigma}$
- $\displaystyle X_d'=X_\sigma+\frac{1}{\frac{1}{X_{ad}}+\frac{1}{X_{f\sigma}}}\qquad (5.9)$
- $X_q'=X_q\qquad (5.10)$
- $X_{td}$
- $\displaystyle X_d''=X_\sigma+\frac{1}{\frac{1}{X_{ad}}+\frac{1}{X_{f\sigma}}+\frac{1}{X_{td}}}\qquad (5.11)$
- $\overline{U}_{ib}$
- $\overline{I}_k$
- $R$
- $\overline{U}=0=\overline{U}_{ib}+(R+\mathrm{j}X_d)\overline{I}_k\qquad (5.12)$
- $X_d=-\frac{\overline{U}_{ib}}{\mathrm{j}\overline{I}_k}=\mathrm{j}\frac{\overline{U}_{ib}}{\overline{I}_k}\qquad (5.13)$
- $U_{ib}$
- $U_{ib}=U_0/\sqrt{3}$
- $U_n$
- $I_{k0}$
- $U_\delta$
- $X_{d\text{nas}}=\frac{U_n}{\sqrt3\,I_{k0}}\qquad (5.14)$
- $X_d=\frac{U_\delta}{\sqrt3\,I_{k0}}=\frac{U_n}{\sqrt3\,I_\delta}\qquad (5.15)$
- $X_n=\frac{U_n}{\sqrt3\,I_n}\qquad (5.16)$
- $\upsilon_k$
- $k$
- $\upsilon_k=\frac{I_{k0}}{I_n}=\frac{X_n}{X_{d\text{nas}}}\qquad (5.17)$
- $k=\frac{U_\delta}{U_n}=\frac{X_d}{X_{d\text{nas}}}\qquad (5.18)$
- $I_\delta$
- $X_d,\,X_q$
- $1\,\%$
- $U=(10\div25)\,\%\,U_n\qquad (5.19)$
- $X_d=\frac{U_{\max}}{\sqrt3\,I_{\min}},\quad X_q=\frac{U_{\min}}{\sqrt3\,I_{\max}}\qquad (5.20)$
- $X_d'',\,X_q''$
- $I_{\max}=25\,\%\,I_n\qquad (5.21)$
- $X_d''=\frac{U_d}{2I_d}\sin\varphi_d,\quad \cos\varphi_d=\frac{P_d}{U_d I_d}\qquad (5.22)$
- $X_q''=\frac{U_q}{2I_q}\sin\varphi_q,\quad \cos\varphi_q=\frac{P_q}{U_q I_q}\qquad (5.23)$
- $X_q''\simeq X_q'\simeq X_q,\qquad X_d''\simeq X_d'\qquad (5.24)$
- $50\,\mathrm{Hz}$
- $150\times$
- $\overline{U}_s=\overline{U}_g$
- $0{,}10\,\mathrm{Hz}$
- $5\,\mathrm V$
- $5^\circ$
- $\overline U_s=\mathrm{konst.},\quad f_s=\mathrm{konst.}\qquad (5.29)$
- $I_s=f(I_b)\quad\text{pro } P=\mathrm{konst.}\qquad (5.30)$
- $I_s=f(I_b)\quad\text{pro } \lambda=\mathrm{konst.}\qquad (5.31)$
- $|P|=\left(0,\frac14,\frac12,\frac34,1\right)P_n\qquad (5.32)$
- $I=\frac{|P|}{\sqrt3\,U\cos\varphi}\qquad (5.33)$
- $\lambda=0{,}6;\ 0{,}8;\ 0{,}9$
- $\lambda=1$
- $\cos\varphi=\lambda\qquad (5.34)$
- $P&lt;0$
- $P&gt;0$
- $Q&gt;0$
- $Q&lt;0$
- $P=-2\,\mathrm{kW}$
- $\lambda$

## Statická nastavení vstupů

- `type="range" min="0" max="200" step="1" value="0" id="shield"`

## Odkazy stránky

- https://orangefreesounds.com/large-industrial-fan-running-industrial-noise-sound-effect-loop-free-wav/
- https://creativecommons.org/licenses/by/4.0/

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/Web/synchronous/mereni-model.js — smooth, magnet, hysteresis, spansRated, trackSweep, create, load, driveFor, rotorDrive, moveRotor, reverseDrive, cancelReversal, rampDrive, step, gridPoint, constantPowerCurve, powerFactorLoci, read, interpolate, voltageFit, reactances, seriesFor, distinctExcitations, overload

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
