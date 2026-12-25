# Fázování generátoru k síti

Malé rozdílové napětí v jediném okamžiku nenahrazuje kontrolu sledu fází a rozdílu frekvencí.

ID `sm12-synchronizing` · skupina `neurčeno`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Posuvníkem Budicí proud srovnejte napětí generátoru se sítí. Nastavte také frekvenci, sled fází a okamžitý úhel.
- Sepněte spínač a porovnejte proud a moment pro dobré a špatné sfázování.

## Princip a omezení podle výkladu

- Malé rozdílové napětí v jediném okamžiku nenahrazuje kontrolu sledu fází a rozdílu frekvencí.
- Klec tlumí relativní pohyb rotoru; neopravuje nesprávný sled fází. Model je výukový, nikoli návod k obsluze skutečné rozvodny.

## Vztah ve výkladu

Průvodce neuvádí samostatný vztah.

## Odborný podklad

Vlastní výukový model fázování generátoru k síti a jeho metodika.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/telefon/posuv.cjs
- tools/telefon/telefon-import.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/Web/integrate-transformers.cjs
- versions/vyvoj/m_files/Web/lab-shell.html
- versions/vyvoj/m_files/Web/machine-window-layout.css
- versions/vyvoj/m_files/Web/module-window-fit.js
- versions/vyvoj/m_files/cviceni/sit.js

## Stránka aparatury

- versions/vyvoj/m_files/Web/synchronous/synchronizing.html

## Lokální závislosti přidružených stránek

V evidenci nedoloženo.

## Testy odkazující na ID

- versions/vyvoj/m_files/Web/test-sync-window-fit.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- sm04-transients
- 09-synchronni

## Sazba ve zdrojové stránce

- $400\,\mathrm{V},\;50\,\mathrm{Hz}$
- $n_r=60(50+\Delta f)\,\mathrm{min}^{-1}$
- $120\,\mathrm{ms}$
- $\overline U_{ib}$
- $I=\sqrt{\frac{1}{3T}\int_{t-T}^{t}(i_A^2+i_B^2+i_C^2)\,\mathrm d\tau},\qquad T=20\,\mathrm{ms}$
- $U_g/U_N=(I_b/I_{bN})(f_g/f_N)$
- $U_N=400\,\mathrm V$
- $f_N=50\,\mathrm{Hz}$
- $L_{g,k}$
- $X=\omega L_g$
- $L\frac{\mathrm di_k}{\mathrm dt}=u_{ib,k}-u_{s,k}-Ri_k,\qquad \dot\delta=2\pi\Delta f$
- $2H\dot\omega_{\rm pu}=P_m-P_{\rm out}-(D_0+D_k)(\omega_{\rm pu}-1)$
- $R=0{,}025\;\mathrm{p.j.},\quad X=0{,}25\;\mathrm{p.j.},\quad H=2\,\mathrm{s},\quad D_0=2,\quad P_m=0$
- $5\%,\;0{,}1\,\mathrm{Hz},\;5^\circ$

## Statická nastavení vstupů

- `id="voltage" type="range" min="0.75" max="1.25" step="0.001" value="1"`
- `id="frequency" type="range" min="49" max="51" step=".01" value="50.1"`
- `id="angle" type="range" min="-180" max="180" step="1" value="-30"`
- `id="fieldVisible" type="checkbox"`
- `id="damper" type="checkbox"`
- `id="damping" type="range" min="0" max="40" step="1" value="20"`
- `id="slow" type="checkbox"`
- `id="time" type="range" min="0" max="4" step=".0005" value="0"`

## Odkazy stránky

V evidenci nedoloženo.

## Implementační symboly připojených modelů

V evidenci nedoloženo.

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Srovnejte napětí, frekvenci a sled fází, potom počkejte na souhlas fázorů. Tlačítko i nakreslený spínač sepnou vždy: nesprávný okamžik je součástí pokusu. Zelené podmínky označují vhodný okamžik, nejsou blokováním.
- Obrázek sledujeme ze soustavy rotující se sítí. Obíhání rotoru v tomto pohledu znamená rozdíl rychlostí, nikoli samo o sobě rozběh nebo obrácení skutečného otáčení. Skutečné mechanické otáčky dvoupólového stroje jsou uvedeny pod obrázkem jako  $n_r=60(50+\Delta f)\,\mathrm{min}^{-1}$ .
- Při opačném sledu zobrazujeme pouze prvních  $120\,\mathrm{ms}$  po sepnutí. Jde o názornou ukázku proudového rázu, nikoli předpověď dalšího chodu: model se stejnou konstantní reaktancí neobsahuje zvláštní impedanci zpětné složky ani její rotorové obvody. Konec ukázky pouze pozastaví záznam, nepředstavuje zásah ochrany.
- Při opačném sledu nestačí překrytí fáze A. Přehozené vodiče neobracejí mechanické otáčení rotoru; vyvolají velké proudy a pulzující moment. Při stejné frekvenci se nesprávný úhel sám nezmění.
- Černá rozdílová šipka vede od konce fázoru sítě ke konci příslušného fázoru generátoru. Při přesném souhlasu má nulovou délku a nekreslí se. Popisky mají vlastní místo po stranách diagramu a ke koncům fázorů vedou tenké spojnice.
- Po sepnutí určuje svorkové napětí tvrdá síť. Čárkované fázory potom ukazují vnitřní budicí napětí  $\overline U_{ib}$ . Pohled na stroj rotuje se sítí; viditelné kývání je skutečná změna úhlu rotoru vůči této referenci, nikoli zastavení stroje. Fialová šipka znázorňuje směr a relativní velikost elektromagnetického momentu, nikoli lokální rozložení sil.
- Hlavní graf ukazuje souhrnnou efektivní hodnotu proudu a střední moment za poslední síťovou periodu. Záporný moment brzdí generátor. Detail prvních period ukazuje všechny tři okamžité proudy. Časovým posuvníkem se lze vrátit k libovolnému okamžiku téhož pokusu.
- Posuvník Budicí proud nastavuje proud relativně ke jmenovitému buzení. V tomto lineárním modelu bez saturace platí  $U_g/U_N=(I_b/I_{bN})(f_g/f_N)$ , kde  $U_N=400\,\mathrm V$  a  $f_N=50\,\mathrm{Hz}$ . Přibuzení zvyšuje napětí naprázdno, odbuzení je snižuje. Absolutní budicí proud v ampérech není určen. Po sepnutí zůstává buzení během zaznamenaného pokusu stálé. Zobrazená napětí jsou sdružené efektivní hodnoty. Proud a moment používají poměrné jednotky; proud má základnu efektivního fázového proudu. Moment používá motorickou konvenci a základnu odpovídající synchronní rychlosti.
- Tlumicí klec působí proti odchylce rychlosti rotoru od synchronní rychlosti a odebírá energii kývání. Při synchronní rychlosti je její tlumicí účinek nulový. Zde je nahrazena jednoduchým členem s nastavitelnou silou tlumení, nikoli samostatným elektrickým obvodem. I při vypnuté kleci zůstávají ztráty v modelu. U hladkého rotoru může v reálném stroji tlumit i vodivé masivní těleso.
- Volba rotoru mění kresbu stroje a magnetické siločáry. Pro přímé srovnání tlumení zůstává stejná modelová reaktance a setrvačnost; reluktanční moment vyniklých pólů zde není zahrnut. Siločáry ukazují budicí pole rotoru, nikoli součet s reakcí kotvy či pole proudů v kleci. Přepnutí rotoru nebo tlumení připraví nový pokus se stejnými počátečními podmínkami.
- Cívky ve třech přívodech označují ekvivalentní vnitřní indukčnosti generátoru  $L_{g,k}$ , pro které platí  $X=\omega L_g$ . Model obsahuje i sériový odpor, který zde pro přehlednost není nakreslen. Při opačném sledu je na straně generátoru prohozeno označení a barva druhé a třetí fáze; síť zůstává A → B → C.
- Výukový model: sinusové zdroje za konstantním odporem a reaktancí, stálé buzení, setrvačnost a tlumení. Zahrnuje spojitý náběh proudů i kývání, nikoli saturaci, regulátory ani oddělené přechodové obvody rotoru. Při prokluzu o celou elektrickou otáčku se záznam zastaví.
- Spínač je ideální, bez zpoždění. Výukové tolerance souhlasu jsou  $5\%,\;0{,}1\,\mathrm{Hz},\;5^\circ$ ; nejde o nastavení reálné ochrany.

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
