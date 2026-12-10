const fs=require('node:fs'),path=require('node:path');
const root=__dirname,dir=path.join(root,'induction');
const {slotOrders,winding}=require('./induction/torque-model.js');
const {motor}=require('./induction/siemens-profile.json');
const motorFamily=motor.split('-')[0];
const lab=fs.readFileSync(path.join(root,'interaktivni-elektricke-stroje.html'),'utf8');
const windingFactors=lab.match(/^const kd=.+\r?\nconst kw=.+$/m)?.[0];
if(!windingFactors)throw Error('Výpočet z modulu Činitel vinutí nebyl nalezen.');
const ref=fs.readFileSync(path.join(root,'../HiFyziko_TR04_pricna_vetev_v8.html'),'utf8');
const css=ref.match(/<style id="katex-typesetting">([\s\S]*?)<\/style>/)[1],lib=[...ref.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].trim().startsWith('!function')&&m[1].includes('ParseError'))[1];
const tex=s=>`<span data-tex="${s}"></span>`;
const range=(id,label,min,max,step,value)=>`<label class="control" for="${id}"><span>${label}<output id="${id}Out"></output></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const harmonicOrders=(kind,orders)=>`<div class="harm-picks">${orders.map(order=>{
 const pick=`<label><input class="${kind}-pick" type="checkbox" value="${order}" aria-label="${order}. harmonická">${order}.</label>`;
 const group=kind==='time'?'časovou':'prostorovou';
 const label=`Započítat ${order}. ${group} harmonickou do celkového momentu`;
 const include=`<button type="button" class="harm-include" hidden aria-pressed="false" title="${label}" aria-label="${label}">+</button>`;
 return `<span class="harm-order">${pick}${include}</span>`;
}).join('')}</div>`;
const guideControls=String.raw`<template id="lesson-guide-controls"><section><h3>Ovládání</h3><ul>
<li><b>Rotor:</b> zvolte vinutou kotvu nebo kotvu nakrátko. U vinuté kotvy nastavujete přídavný odpor; u klece rezistivitu, tvar a rozměry tyče.</li>
<li><b>Napětí a odpor statoru:</b> mění vypočtenou charakteristiku. Přepínač přirozené charakteristiky zobrazí referenční křivku při <span data-tex="400\,\mathrm{V}"></span>.</li>
<li><b>Odečet skluzu:</b> posuvníkem vyberte pracovní bod. Vpravo se zobrazí jeho moment, skluz, frekvence a parametry rotoru. Nejde o přehrávání rozběhu.</li>
<li><b>Harmonické:</b> zaškrtnutí zobrazí příspěvek; sousední tlačítko <b>+</b> jej zahrne do celkového momentu. Samotné zobrazení součet nemění.</li>
<li><b>Zesílení zobrazení:</b> zvětšuje zobrazené harmonické příspěvky. Teprve volba <b>× i do součtu</b> použije zesílení také při jejich započtení.</li>
<li><b>Náhradní schéma:</b> přepínejte základní, časové a prostorové harmonické. U klece sledujte i proudovou hustotu po hloubce tyče; její náhled nabízí přechod ke skin efektu.</li>
<li><b>Obnovit parametry:</b> kruhová šipka vrátí výchozí nastavení. Pokud je nabídnuta <b>Osa Y</b>, přizpůsobí rozsah momentu aktuálním křivkám.</li>
</ul></section><section><h3>Co vyzkoušet</h3><ol><li>U vinuté kotvy zvětšujte přídavný odpor. Sledujte posun zvratu k většímu skluzu a porovnejte jeho výšku.</li><li>Přepněte na klec a porovnejte proud v tyči při malém skluzu a při záběru. Všímejte si změny účinného odporu.</li><li>Zobrazte jednu harmonickou a potom ji přidejte do součtu. Odlište její názorné zesílení od změny celkového momentu.</li></ol></section></template>`;
const barGuide=String.raw`<section>
<h3>Proudová hustota a impedance tyče</h3>
<div class="bar-equations">${tex(String.raw`J_i=\frac{|\overline{I}_i|}{b_i\,\Delta y}`)}${tex(String.raw`R_{\text{tyč}}=\sum_i R_i\left|\frac{\overline{I}_i}{\overline{I}_{\text{tyč}}}\right|^2`)}</div>
<p>Každá vrstva má šířku ${tex('b_i')}, tloušťku ${tex(String.raw`\Delta y`)} a odpor ${tex('R_i')}. Fázor ${tex(String.raw`\overline{I}_i`)} označuje proud vrstvou a ${tex(String.raw`\overline{I}_{\text{tyč}}`)} celkový proud tyčí.</p>
<div class="cage" id="bar-guide-results" hidden>
<h4>Vybraný bod</h4>
<p>Při ${tex(String.raw`1\,\mathrm{A}`)} v tyči vychází maximum <span data-bar-value="density"></span> v hloubce <span data-bar-value="depth"></span> od vzduchové mezery.</p>
<p>Při <span data-bar-value="frequency"></span> má tyč odpor <span data-bar-value="resistance"></span> a reaktanci <span data-bar-value="reactance"></span>. Odpor je <span data-bar-value="ratio"></span> oproti hodnotě při stejnosměrném proudu.</p>
</div>
</section>`;
const html=String.raw`<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Momentová charakteristika AM · Hi!Fyziko</title><style>${css}</style><style>${fs.readFileSync(path.join(dir,'torque.css'),'utf8')}
${fs.readFileSync(path.join(dir,'torque-skin-preview.css'),'utf8')}</style><script>${lib}</script></head><body>
<header><strong><b>Hi!</b> Fyziko</strong><span>ASYNCHRONNÍ STROJE</span></header><main>
<div class="hero"><h1>Momentová charakteristika AM</h1><div class="rotor-choices">
<label>Rotor<select id="rotor"><option value="cage">Kotva nakrátko</option><option value="wound" selected>Vinutá kotva</option></select></label>
<label class="cage" hidden>Tvar tyče<select id="shape"><option value="siemens">${motorFamily}</option><option value="trapezoid">Lichoběžník · širší dno</option><option value="rect">Obdélník</option></select></label>
</div></div>
<section class="card machine-controls"><div class="controls">
${range('voltage','Sdružené napětí '+tex(String.raw`U_1`),80,480,5,400)}
<div class="cage" hidden>${range('rscale','Rezistivita klece '+tex(String.raw`\rho/\rho_0`),.9,1.1,.01,1)}</div><div class="wound">${range('rext','Přídavný odpor '+tex(String.raw`R'_{\mathrm{ext}}`),0,3,.02,0)}</div>
<div class="cage" hidden>${range('width','Šířka tyče',3,18,.01,5.63)}</div><div class="cage" hidden>${range('depth','Výška tyče',5,60,.01,26.22)}</div>
<div class="buttons"><label class="check"><input id="statorResistance" type="checkbox" checked>${tex(String.raw`R_1=0{,}35\,\Omega`)}</label><button id="reset" title="Obnovit parametry" aria-label="Obnovit parametry">↺</button><button id="fit" title="Přizpůsobit osu momentu">Osa Y</button></div></div></section>
<div class="harmonics" title="Zaškrtnutí zobrazí harmonickou; tlačítko + ji započítá do celkového momentu.">
<section class="card"><h2>Časové harmonické</h2>
<div class="harm-row">${harmonicOrders('time',[5,7,11,13])}</div>
<div class="time-gain">${range('timeGain','Zesílení zobrazení',0,3,.01,2)}<button class="sum-gain" id="timeSumGain" type="button" aria-pressed="false" title="Použít zesílení také na započtené momentové příspěvky">× i do součtu</button></div>
</section>
<section class="card"><h2>Prostorové harmonické</h2>
<div class="harm-row"><span class="harm-label">Pásmové <small>(phase belt)</small></span>${harmonicOrders('space',[5,7,11,13,17,19])}</div>
<div class="harm-row"><span class="harm-label" title="${winding.statorSlots} drážek statoru, plný krok">Drážkové</span>${harmonicOrders('space',slotOrders)}</div><div class="time-gain space-gain">${range('spaceGain','Zesílení zobrazení',0,3,.01,1)}<button class="sum-gain" id="spaceSumGain" type="button" aria-pressed="false" title="Použít zesílení také na započtené momentové příspěvky">× i do součtu</button></div>

</section></div>
<p class="note harmonic-action" id="harmonicAction" hidden>Zaškrtnutí zobrazí · + započítá</p>
<div class="layout"><section class="card chart-card"><div class="chart-head"><h2>Moment v závislosti na skluzu</h2><label class="check"><input id="reference" type="checkbox" checked>Přirozená · 400 V</label></div><div class="legend"><span class="total">Celkový moment</span><span class="note" id="normalization"></span></div><p class="note" id="gainNotice"></p><div id="componentsLegend" class="legend" hidden></div><svg id="torquePlot" role="img" aria-label="Momentová charakteristika"></svg><div class="cursor">${range('speed','Odečet skluzu',-1,1,.005,.2)}</div><p class="note" id="axisNote"></p></section>
<aside><section class="card schema-pane"><h2>T článek · základní harmonická</h2><div class="schema-tabs" role="group" aria-label="Typ náhradního schématu"><button data-schema="base" aria-pressed="true">Základní</button><button data-schema="time" aria-pressed="false">Časové μ</button><button data-schema="space" aria-pressed="false">Prostorové ν</button></div><div class="schema-scroll"><svg id="schema" role="img" aria-label="Náhradní schéma použité při výpočtu"></svg></div><p id="schemaInfo" class="note"></p></section><section class="card operating-panel" aria-label="Provozní hodnoty a rotor"><section class="readings"><h2>Vybraný bod</h2><div><span>Moment</span><strong id="torqueRead"></strong></div><div><span>Skluz</span><b id="slipRead"></b></div><div><span>Frekvence rotoru · základní pole</span><b id="freqRead"></b></div><div><span data-tex="R'_2(s)"></span><b id="resRead"></b></div><div><span data-tex="X'_{2\sigma}"></span><b id="reactRead"></b></div><div><span class="marker-key">Záběr <span data-tex="M_{\mathrm{z}}"></span></span><b id="startRead"></b></div><div><span class="marker-key breakdown">Zvrat <span data-tex="M_{\mathrm{k}}"></span></span><b id="maxRead"></b></div></section>
<section class="cage bar-pane" hidden><h2>Proud v rotorové tyči</h2>
<svg id="barPlot" role="img" aria-label="Průřez rotorové tyče a profil relativní proudové hustoty po hloubce"></svg>
</section><section class="wound"><h2>Vnější rotorový odpor</h2><p>Vyšší odpor posouvá maximum momentu k většímu skluzu. Moment zvratu při stálém napětí zůstává přibližně stejný.</p></section></section></aside></div>
<details class="equations"><summary>Výpočet momentu</summary><div class="equation-content">${tex(String.raw`n_s=60f_1/p,\quad s=1-n/n_s`)}${tex(String.raw`M=\frac{3|I'_2|^2R'_2}{s\,\omega_s},\quad \omega_s=2\pi n_s/60`)}${tex(String.raw`R'_2=R'_{20}+R'_{\mathrm{ext}}\quad\text{(vinutá kotva)}`)}${tex(String.raw`R'_2(s)=R'_{\mathrm{kruh}}+K R_{\mathrm{tyč}}(|s|f_1)`)}${tex(String.raw`X'_{2\sigma}(s)=2\pi f_1[K L_{\mathrm{tyč}}(|s|f_1)+L'_{\mathrm{ostatní}}]`)}</div></details>
<details><summary>Vrstvený model rotorové tyče</summary><div class="detail-grid"><div><h2>Tyč v drážce</h2><p>Model používá 384 nebo 416 odporových vrstev se společnými rozptylovými indukčnostmi. Změna rozměrů mění odpor i reaktanci, nikoli jen obrázek. Tvarovaná tyč ${motorFamily}: 52 šířek profilu, každá je při výpočtu rozdělená na osm vrstev, délka 136,5 mm, výchozí výška 26,22 mm a maximální šířka 5,63 mm. Obdélník a lichoběžník mají délku 250 mm. Šířka lichoběžníku je střední.</p>${tex(String.raw`R_i=\rho l/(b_i\Delta y),\quad \Delta L_i=\mu_0l\Delta y/b_i`)}${tex(String.raw`Z_i=R_i\parallel(j\omega_2\Delta L_{i+1}+Z_{i+1})`)}<p>Siemens používá členění R–L, ostatní profily středové členění vrstev. Impedance tyče se řeší pro každý skluz znovu. Odpor a indukčnost tyče mají společný přepočet na stator. V kleci se přičítá soustředěný odpor kruhů a zbývající rozptyl. Pro 1LA7 163‑4AA, 11 kW, jsou tyto členy a proudová závislost rozptylu statoru identifikovány z katalogových bodů. Katalogové body neurčují parametry jednoznačně.</p>${tex(String.raw`X_{1\sigma}(I_1)=0{,}555+\frac{0{,}9865}{1+(|I_1|/78{,}923)^4}\;\Omega`)}<p>Rozptylová reaktance klecového motoru na straně statoru se určí společně s proudem základní harmonické. Pro časové harmonické se použije stejný stav rozptylu a reaktance se přepočte na jejich frekvenci. Vinutá kotva používá původní lineární T článek.</p></div>${barGuide}</div><p class="sources">Podklady: <a href="https://www.elektromotory-soucek.cz/file.php?nid=2960&amp;oid=330734">Siemens 1LA7, katalogové body</a> · <a href="https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/b37ca24c5573d1a3945497519b107eb3_MIT6_685F13_ps08ans.pdf">MIT · modální náhradní obvod</a> · <a href="https://archive.nptel.ac.in/content/storage2/courses/108106072/pdf/1_9.pdf">IIT Madras · harmonické AM</a> · <a href="https://www.mdpi.com/1996-1073/14/22/7562">Vrstvené rotorové obvody</a></p></details>
${guideControls}
</main><script>(()=>{${windingFactors}
window.torqueWindingFactor=kw;})();</script><script>${fs.readFileSync(path.join(dir,'torque-model.js'),'utf8')}</script><script>${fs.readFileSync(path.join(root,'chart-underlight.js'),'utf8')}</script><script>${fs.readFileSync(path.join(dir,'torque-ui.js'),'utf8')}</script><script>${fs.readFileSync(path.join(dir,'torque-skin-preview.js'),'utf8')}</script></body></html>`;
fs.writeFileSync(path.join(dir,'momentova-charakteristika.html'),html);console.log('Built AM torque module',Buffer.byteLength(html),'bytes');
