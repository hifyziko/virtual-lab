# Trakční charakteristika AM

Měnič kompenzuje fázor úbytku R₁I₁. Pro tento pokus je zvolena plná kompenzace do 6 Hz a lineární zeslabení do 20 Hz. Porovnejte záběrný moment při 5,8 Hz s přídavkem a bez něj.

ID `am04-trakcni` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Vypněte dynamiku a nastavte nulové otáčky a frekvenci 5,8 Hz. Uložte charakteristiku, vypněte Kompenzaci úbytku a sledujte pokles momentu. Pak přepněte R₁ = 0 a porovnejte všechny stavy podle momentu a napětí motoru.
- Kolečkem přibližte oblast kolem synchronních otáček a tažením za pozadí posuňte výřez. Plný pohled obnoví rozsah obou os. Frekvenci měňte svislým tažením značky synchronních otáček vlevo nebo vodorovným tažením značky vpravo. Nastavte zápornou frekvenci a záporné otáčky. Potom zvyšte frekvenci ze 100 na 130 Hz a sledujte zvýrazněnou oblast omezenou momentem zvratu i pokles výkonu.

## Princip a omezení podle výkladu

- Měnič kompenzuje fázor úbytku R₁I₁. Pro tento pokus je zvolena plná kompenzace do 6 Hz a lineární zeslabení do 20 Hz. Porovnejte záběrný moment při 5,8 Hz s přídavkem a bez něj.
- Po dosažení napěťového limitu tok klesá a oblast přibližně konstantního výkonu má klesající dostupný moment.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 6.2–6.5 a 6.7 (skluz, moment a odpor rotoru).

## Místa s odkazem na ID

- tools/em-wave-navigation.js
- tools/module-guide-data.js
- tools/telefon/overit.cjs
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js

## Stránka aparatury

- versions/vyvoj/m_files/Web/induction/traction.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- am02-momentova-charakteristika
- 08-vozidla

## Sazba ve zdrojové stránce

- $R_1=0$
- $U/U_N$
- $P/P_b$
- $M_{\mathrm{dov}}/M_N$
- $n_s=60f_1/p,\quad p=2$
- $\Delta f=f_1-pn/60$
- $f_2=|\Delta f|,\quad X_2=2\pi f_2L_{2\sigma}$
- $\Psi_m=|U_m|/\omega_1,\qquad M=\frac{3p\omega_1\Psi_m^2R_2s}{R_2^2+(s\omega_1 L_{2\sigma})^2}$
- $f_N=50\,\mathrm{Hz},\quad n_b=1500\,\mathrm{min}^{-1}$
- $m_{\mathrm{dov}}=\min\{1/\max(1,x),\ 0{,}8m_k(f_1)\},\quad x=f_1/f_N$
- $P_b=M_N\,2\pi n_b/60$

## Statická nastavení vstupů

- `id="frequency" type="range" min="-130" max="130" step="0.1" value="50"`
- `id="speed" type="range" min="-3900" max="3900" step="1" value="1488"`
- `id="load" type="range" min="-1" max="1" step="0.05" value="0.5"`
- `id="compensation" type="checkbox"`
- `id="reference" type="checkbox"`
- `type="checkbox" id="family"`

## Odkazy stránky

- https://orcid.org/0000-0003-2378-8059

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

- FEL — Asynchronní motor napájený z napěťového střídače https://www.youtube.com/watch?v=V4_7Mdthq10

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
