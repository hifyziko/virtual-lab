# Komplexní čísla a fázory

Součet sinusových napětí v časovém grafu, pomocí komplexorů a ve fázorovém diagramu.

ID `em23-fazory` · skupina `obvody`

[Ověřený rozbor implementace](../notes/em23-fazory.md)

## Výukový pokus

- Porovnej součet sinusovek ve fázi a v protifázi.
- V pohledu na fázory sleduj čas a polohu šipek.

## Princip a omezení podle výkladu

- Stejná frekvence dovoluje odebrat společnou rotaci.
- Svislý průmět komplexoru rekonstruuje sinusový průběh.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Jiří Muška, KEP FEL ZČU: Střídavý harmonický signál, Úvod do fázorových diagramů a Symbolicko-komplexní metoda.

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/cviceni/fazory.js
- versions/vyvoj/m_files/teorie/fazor.css
- versions/vyvoj/m_files/teorie/fazor.html

## Stránka aparatury

- versions/vyvoj/m_files/teorie/fazor.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/confinement/layout.js
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/teorie/fazor-app.js
- versions/vyvoj/m_files/teorie/fazor-model.js
- versions/vyvoj/m_files/teorie/fazor.css
- versions/vyvoj/m_files/teorie/style.css

## Testy odkazující na ID

- tools/test-mathematics-browser.cjs
- tools/test-module-guide.cjs
- tools/test-phasors.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- em21-fft

## Sazba ve zdrojové stránce

- $u_k(t)$
- $U_{km}$
- $\varphi_k$
- $t$
- $f$
- $\varphi_1=0^\circ$
- $\varphi_2=\Delta\varphi$
- $U_{1m}=8\,\mathrm V$
- $U_{2m}=6\,\mathrm V$
- $14\,\mathrm V$
- $8\,\mathrm V$
- $-6\,\mathrm V$
- $2\,\mathrm V$
- $u_k(t)=U_{km}\sin(\omega t+\varphi_k)$
- $\omega=2\pi f,\qquad T=1/f$
- $u_\Sigma(t)=u_1(t)+u_2(t)$
- $\overline{u}(t)$
- $U_m$
- $\omega t+\varphi$
- $\varphi$
- $\omega$
- $t=0$
- $t=T/4$
- $f=1\,\mathrm{Hz}$
- $T=1\,\mathrm s$
- $8\,\mathrm s$
- $\overline{u}(t)=U_m e^{j(\omega t+\varphi)}$
- $u(t)=\operatorname{Im}\{\overline{u}(t)\}=U_m\sin(\omega t+\varphi)$
- $\overline U_m$
- $e^{j\omega t}$
- $10\,\mathrm V$
- $30^\circ$
- $50\,\mathrm{Hz}$
- $\overline U_{0m}=10\,e^{j30^\circ}\,\mathrm V$
- $10/\sqrt{2}\,\mathrm V\approx7{,}071\,\mathrm V$
- $\Delta\varphi=30^\circ$
- $120^\circ$
- $1\,\mathrm{Hz}$
- $\overline U_m=U_m e^{j\varphi}$
- $\overline U=\frac{\overline U_m}{\sqrt 2},\qquad \overline u(t)=\overline U_m e^{j\omega t}$
- $\overline z=a+jb$
- $a$
- $b$
- $j$
- $r$
- $\theta$
- $90^\circ$
- $r=0$
- $\overline z=a+jb=r\angle\theta=r e^{j\theta}$
- $r=\sqrt{a^2+b^2},\quad \theta=\operatorname{atan2}(b,a)\quad(r&gt;0)$
- $a=r\cos\theta,\qquad b=r\sin\theta$
- $(a,b)$
- $(-b,a)$
- $-j$
- $\times j$
- $1$
- $-1$
- $j^2=-1$
- $j=e^{j\pi/2},\qquad j^2=-1$
- $j(a+jb)=-b+ja$
- $(-j)(a+jb)=b-ja$
- $U_{1m}=4\,\mathrm V$
- $U_{2m}=3\,\mathrm V$
- $\Delta\varphi=90^\circ$
- $5\,\mathrm V$
- $3\,\mathrm V$
- $4\,\mathrm V$
- $\overline U_{\Sigma m}=\overline U_{1m}+\overline U_{2m}$
- $u_\Sigma(t)=\operatorname{Im}\{\overline U_{\Sigma m}e^{j\omega t}\}$
- $u_\Sigma(t)=U_{\Sigma m}\sin(\omega t+\varphi_\Sigma)$

## Statická nastavení vstupů

V evidenci nedoloženo.

## Odkazy stránky

- https://www.youtube.com/watch?v=xUMZ6EC1RX4
- https://home.zcu.cz/~lsroubov/UE/UE_7_symbolicko_komplexni_zobrazeni.pdf#page=1
- https://www.youtube.com/watch?v=XDmAG5MFk0I&amp;t=45s
- https://www.youtube.com/watch?v=lKpecnEIqlA&amp;t=52s
- https://portal.zcu.cz/portal/studium/courseware/kep/ue/cviceni/index.html
- https://portal.zcu.cz/CoursewarePortlets2/DownloadDokumentu?id=27190#page=1
- https://home.zcu.cz/~lsroubov/UE/UE_7_symbolicko_komplexni_zobrazeni.pdf#page=2

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/teorie/fazor-model.js — operation, signals, createPhasorDrawing, handleMarker, sizeAxisCaptions, axisCaption, arrow, axes, arc, planeForms, construct, createWaveDrawing, wavePoints, legendItem, shadeWaveTrace

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
