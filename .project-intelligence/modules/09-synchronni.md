# Dynamická stabilita synchronního generátoru

Skok mechanického výkonu, kývání rotoru, setrvačnost a tlumení. Propojený pokus, časové průběhy a metoda stejných ploch.

ID `09-synchronni` · skupina `sync`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Měňte poruchu a sledujte vývoj úhlu a rychlosti rotoru v čase.
- Porovnejte návrat do synchronismu s trvalým nárůstem úhlu.

## Princip a omezení podle výkladu

- Po poruše rotor nezmění úhel skokem: nejprve zrychluje či zpomaluje podle nerovnováhy momentů.
- Staticky přípustný bod nemusí přežít velkou poruchu. Záleží na délce poruchy, setrvačnosti a tlumení.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).

## Místa s odkazem na ID

- tools/module-guide-data.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/interaktivni-elektricke-stroje.html
- versions/vyvoj/m_files/Web/synchronous/dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/rotor-dq-integration.cjs
- versions/vyvoj/m_files/Web/synchronous/stability-host.cjs
- versions/vyvoj/m_files/Web/unify-module-presentation.cjs
- versions/vyvoj/m_files/Web/winding-window-layout.css

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/stability.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm03-torque
- sm12-synchronizing

## Sazba ve zdrojové stránce

- $P_1/P_{\max}$
- $\Delta P/P_{\max}$
- $H$
- $D$
- $P_{\mathrm e}/P_{\max}=\sin\beta$
- $S_1=\int_{\beta_1}^{\beta_2}(q_2-\sin\beta)\,\mathrm d\beta$
- $E_1=\frac{P_{\max}}{\omega_s}S_1$
- $S_{2,\max}=\int_{\beta_2}^{\beta_u}(\sin\beta-q_2)\,\mathrm d\beta$
- $E_{2,\max}=\frac{P_{\max}}{\omega_s}S_{2,\max}$
- $q_2=P_2/P_{\max}$
- $E_{\mathrm{k,rel}}=\frac12 J(\omega_r-\omega_s)^2=\frac{P_{\max}}{\omega_s}(S_1-S_2)$
- $S_2=S_1$
- $E_{\mathrm{k,rel}}=0$
- $J$
- $S_2$
- $t=1\,\mathrm{s}$
- $f=50\,\mathrm{Hz},\quad p=1$
- $\dot\beta=\omega_s v,\qquad 2H\dot v=P_{\mathrm m}/P_{\max}-\sin\beta-Dv$
- $v=(\omega_r-\omega_s)/\omega_s,\qquad\omega_s=2\pi f,\qquad\beta=p(\theta_r-\theta_s)$

## Statická nastavení vstupů

- `id="p1" type="range" min=".05" max=".9" step=".01" value=".2"`
- `id="dp" type="range" min="0" max=".8" step=".01" value=".35"`
- `id="H" type="range" min="1" max="10" step=".5" value="4"`
- `id="damper" type="checkbox"`
- `id="D" type="range" min="0" max="40" step="1" value="20"`
- `id="slow" type="checkbox"`
- `id="time" type="range" min="0" max="12" step=".01" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Po zvýšení mechanického příkonu vznikne přebytek výkonu, který zrychluje rotor. Roste zátěžný úhel a elektrický výkon. V nové rovnovážné poloze jsou výkony stejné, ale rotor má ještě vyšší rychlost než synchronní pole. Proto pokračuje dál. Brzdný výkon jej teprve postupně zpomalí.
- Výkony jsou vztaženy k maximálnímu přenositelnému výkonu. Setrvačnost je kinetická energie při synchronní rychlosti dělená touto výkonovou základnou; její jednotkou je sekunda. Přepínač Tlumicí klec zapíná tlumič i jeho zobrazení na rotoru. Jeho účinek je v tomto modelu zjednodušeným členem úměrným relativní odchylce rychlosti. Posuvník určuje sílu tlumení; při vypnuté kleci se tlumení neuplatní. Při synchronním chodu je tlumicí účinek nulový. Změna přepínače připraví nový pokus. Model popisuje elektromechanické kývání, nikoli rychlé elektromagnetické přechodné děje ani regulátor turbíny.
- Kladný úhel znamená předbíhání rotoru v generátorovém chodu. Zobrazená zelená osa je synchronní reference modelu, nikoli výsledek výpočtu magnetického pole.
- Bez tlumení se při prvním maximu zrychlující a brzdná plocha rovnají. Stabilní první výkyv neznamená ustálení: bez ztrát rotor dál kývá. S tlumením se část energie odebere a původní kritérium slouží jen jako srovnání pro netlumený stroj.
- Překročení nestabilní rovnovážné polohy směrem ven znamená ztrátu synchronismu. Pokud nový výkon dosáhne maxima charakteristiky nebo jej překročí, neexistuje stabilní rovnováha. Animace pak skončí nejpozději po prokluzu o jednu otáčku; model neurčuje další chod stroje mimo synchronismus.
- Zkuste zvýšit setrvačnost při vypnutém tlumení: kývání se zpomalí, ale velikost prvního výkyvu zůstane stejná. Zpomalení přehrávání mění pouze rychlost zobrazení.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
