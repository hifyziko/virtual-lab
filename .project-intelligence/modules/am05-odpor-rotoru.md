# Proč rotor potřebuje odpor?

Odpor rotoru umožňuje činný přenos výkonu, ale současně způsobuje ztráty.

ID `am05-odpor-rotoru` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Spusťte otáčení pole nebo nastavte polohu ručně. Ve spodním grafu porovnejte tangenciální složku s velikostí celé síly na tyči a s výslednicí na rotor.
- Nastavte nulový odpor a porovnejte okamžitý a střední moment. Zvolte Tok statoru smyčkou a natočte pole do polohy největšího toku.

## Princip a omezení podle výkladu

- Odpor rotoru umožňuje činný přenos výkonu, ale současně způsobuje ztráty.
- Ve zjednodušeném ustáleném schématu zvýšení odporu posouvá maximum k většímu skluzu; nezajišťuje obecně vyšší účinnost.

## Vztah ve výkladu

P_{\mathrm{Cu2}}=sP_\delta

## Odborný podklad

Fitzgerald: Electric Machinery, kap. 6.2–6.5 a 6.7 (skluz, moment a odpor rotoru).

## Místa s odkazem na ID

- tools/machine-construction-links.js
- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/induction/resistance-template.html
- versions/vyvoj/m_files/Web/induction/resistance.html
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/machine-window-layout.css

## Stránka aparatury

- versions/vyvoj/m_files/Web/induction/resistance.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

V evidenci nedoloženo.

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- am02-momentova-charakteristika
- am01-princip

## Sazba ve zdrojové stránce

- $u_i=\hat U_i\cos\beta$
- $\beta=\theta-\theta_r$
- $\overline{I_2}$
- $\varphi_2$
- $\beta=\theta-\theta_r,\quad i/I_{\mathrm{ref}}=\frac{1}{\sqrt{r^2+1}}\cos(\beta-\varphi_2)$
- $M(t)/M_b=2(i/I_{\mathrm{ref}})\cos\beta,\quad \langle M\rangle/M_b=r/(r^2+1)$
- $\mathbf{F}_k=i_k\,\mathbf l\times\mathbf{B}$
- $i_k$
- $\mathbf l$
- $F_b=I_{\mathrm{ref}}\ell B_s$
- $\ell$
- $\beta$
- $L^\prime=\mu_0[\ln(d/a)+1/4]/\pi$
- $d$
- $a$
- $I_{\mathrm{ref}}=dB_s/L^\prime$
- $d/a=15$
- $\mathbf{B}_s$
- $\mathbf{n}$
- $\Phi_s=-\hat\Phi_s\sin\beta$
- $u_i=-\mathrm d\Phi/\mathrm dt$
- $r=R_2/(\omega_1L_2)$

## Statická nastavení vstupů

- `id="resistance" type="range" min="0" max="1" value="0.5" step="0.005"`
- `id="phase" type="range" min="0" max="360" value="0" step="0.1"`

## Odkazy stránky

- https://orcid.org/0000-0003-2378-8059

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

V evidenci nedoloženo.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
