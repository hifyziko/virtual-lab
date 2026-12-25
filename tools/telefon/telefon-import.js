/* Telefonní sazba vložených experimentů. Výpočty i vykreslování zůstávají v lekci. */
(() => {
  'use strict';
  const base = String.raw`
html[data-telefon] {
  --lesson-screen-growth:1!important;--module-scene-scale:1!important;
  --lesson-ui-scale:1!important;--lesson-text:14px!important;--lesson-heading:16px!important;
  --lesson-equation:16px!important;--lesson-detail:13px!important;--lesson-control-size:14px!important;
  width:100%!important;min-width:0!important;height:auto!important;min-height:100%!important;
  overflow:auto!important;overscroll-behavior-x:none;scrollbar-width:none;scroll-padding-block:6px;
  -webkit-text-size-adjust:100%;text-size-adjust:100%;zoom:1!important;
}
html[data-telefon] body,html[data-telefon] body main.uniform-module-layout{
  --lesson-screen-growth:1!important;--module-scene-scale:1!important;--lesson-ui-scale:1!important;
  --lesson-text:14px!important;--lesson-heading:16px!important;--lesson-equation:16px!important;
  --lesson-detail:13px!important;--lesson-control-size:14px!important;
  box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;
  height:auto!important;min-height:0!important;max-height:none!important;
  display:flex!important;flex-flow:column nowrap!important;align-items:stretch!important;
  margin:0!important;padding:0!important;gap:6px!important;zoom:1!important;
  position:relative!important;inset:auto!important;transform:none!important;overflow:visible!important;
  font-size:14px!important;line-height:1.28!important;
}
html[data-telefon] body main.uniform-module-layout{padding-bottom:8px!important}
/* Desktop foundation layouts can set the main height with a more specific
   important rule. Keep the mobile document as tall as the stacked panels. */
:is(html[data-telefon],#tel#tel#tel) body main.uniform-module-layout{
  height:auto!important;min-height:0!important;max-height:none!important;flex:0 0 auto!important;
}
/* Size containment keeps the desktop column steady but discards the height
   of the two stacked cards. Width-based typography still needs its container. */
main.angle-lab.uniform-module-layout{container-type:inline-size!important}
main :where(section,article,aside,header,footer,nav,div,p,h2,h3,label,button,select,input,output,table,details,summary):not(.katex *):not(svg *){
  box-sizing:border-box;min-width:0!important;max-width:100%!important;
}
main :is(h2,h3,button,select,label,summary,.legend,.note,.status,.toolbar,.card-head,.scene-head) {
  white-space:normal!important;line-height:1.22!important;
}
main :is(h2,h3){font-size:15px!important;min-height:0!important;height:auto!important;margin-block:0 3px!important;flex-wrap:wrap!important}
main h2 small{font-size:12px!important;font-weight:400!important}
main :is(button,select,summary){min-height:32px!important;height:auto!important;font-size:13px!important;padding:5px 8px!important;touch-action:manipulation}
main :is(input[type=range]){min-width:0!important;max-width:100%!important;margin-inline:0!important;min-height:24px!important;touch-action:pan-y}
main :is(input[type=checkbox],input[type=radio]){width:17px!important;height:17px!important;flex:0 0 auto!important;vertical-align:middle}
main :is(label,.legend,.readings,.metrics,.control,.toolbar,output,.readouts,.chart-head,.scene-head){font-size:13px!important}
main output{font-variant-numeric:tabular-nums;white-space:nowrap!important;color:#085e54}
main :is(.layout,.workspace,.lab,.duo,.workarea,.angle-panels,.traction-layout,.experiment:not(details),.graphs,.plots,.charts,.views,.diagrams,.rightplots,.schema-summary,.plotrow,.harmonics,.transform-guide,.parameter-panel,.rotor-graphs,.circuit-column,.control-panel-grid,.graph-panel:has(.origin-curve),.fieldControls,.rod-details,.rod-controls,.rod-readings,.labLayout,.transient-controls,.theory-grid,.theory:not(details),.schema-reference,.schema-parameters,.equationpanel,.footerrow,.footer-row,.details-body,.operating-content,.vertical-stack),
main[data-foundation-module="mag01-magnetizace"] > .stage,
main[data-foundation-module="em01-pohybove-napeti"] > .motional-rod-panel,
main[data-foundation-module="mag03-hysterezni-ztraty"] > .equations,
main .layout > aside,main .traction-layout>aside{
  grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;grid-auto-rows:auto!important;
  grid-template-areas:none!important;grid-auto-flow:row!important;
  flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;justify-content:start!important;
  padding-inline:0!important;gap:6px!important;margin:0!important;
}
main > *,main :is(.layout,.workspace,.lab,.duo,.workarea,.angle-panels,.traction-layout,.experiment:not(details),.graphs,.plots,.charts,.views,.diagrams,.rightplots,.schema-summary,.plotrow,.harmonics,.transform-guide,.parameter-panel,.rotor-graphs,.circuit-column,.control-panel-grid,.graph-panel:has(.origin-curve),.fieldControls,.rod-details,.rod-controls,.operating-content,.theory-grid,.schema-reference,.schema-parameters,.theory:not(details),.equationpanel,.footerrow,.footer-row,.details-body,.vertical-stack) > *,
main[data-foundation-module="mag01-magnetizace"] > .stage > *,
main[data-foundation-module="mag03-hysterezni-ztraty"] > .equations > *,
main .layout > aside > *,main .traction-layout>aside>*,
main :is(.card,.panel,.layout,.workspace,.chartBox,.sceneBox,.machine-view,.figurebox,.plot,.mapPanel,.rod-graph,.cardBottom,.bars,.plotrow,.operating-mini,.circuit-card,.circuit-links,.angle-card,.plot-card,.stage-panel,.side-metrics,.diagram,.analysis-card,.chart-shell,.cross-plot,.body,.control-panel-grid,.connection,.diagram-header,.guide,.theory-grid,.traction-layout,.currentPreviewBox,.graph-panel,.parameter-panel,.origin-phasor,.origin-curve,.rod-details,.motional-rod-panel,.field-panel,.machine-angle-wrap,.scene-footer,.operating-content,.timebar,.mini-controls,.controlpanel,.controls,.angle-bar,.machine-settings,.phase-row,.tools,.scale,.transport,.toolbar,.ctrlgrid,.controlbox,.rod-controls,.periodToolbar,.phaseControls):not(svg):not(svg *){
  min-height:0!important;height:auto!important;max-height:none!important;max-width:100%!important;
  grid-area:auto!important;flex:0 0 auto!important;width:100%!important;
  align-self:stretch!important;overflow:visible!important;
}
main :is(.card,.panel,.angle-card,.circuit-column,.mapPanel,.wireControls,.controlbox,.timebar,.controls.card,.rod-details,.motional-rod-panel,.operating-mini,.controlpanel,.parameter-panel,.angle-bar,.machine-settings){
  padding:7px!important;gap:5px!important;border-radius:10px!important;
}
main :is(.controls,.toolbar,.buttons,.machine-settings,.operating-controls,.machine-controls,.drive-row,.sliders,.select-time,.control-panel-grid,.tools,.ctrlgrid,.controlpanel,.angle-bar,.phase-row,.scales,.angle-bar,.trace-tools,.controlbox,.rotor-controls,.field-toolbar,.timebar,.mini-controls,.rod-controls,.wireControls,.view-controls,.connection-picker,.motion-picker,.presets,.parameter-panel>.mode-options,.phaseControls,.periodToolbar,.diagram-options,.field-actions,.fieldControls,.graph-head,.short-circuit-plot-settings,.stability-transport,.view-tools,.role-controls,.preset-row,.load-types,.simulation,.axis-tools,.compact-actions,.scene-head,.card-head,.card-title,.chart-head,.scene-footer,.viewControls,.select-mode,.angle-key,.phasor-footer,.phasor-toolbar,.power-heading,.plot-heading,.trace-legend,.legend,.readings,.seriesLegend,.value-row,.chart-tabs,.operating-title,.full-controls,.switches,.phaselegend,.step-buttons,.steps,.transport,.row,.topline,.nav,.tabs,.connection-picker,.workflow,.pairbar,.panelhead,.scales,.status-row,.phasecontrols,.switches,.result,.mapOptions,.panelHead,.machine-readings,.work-key,.angle-readout,.curve-heading,.load-values,.mapFoot,.mode,.harm-row,.wound,.circuit-links,.angle-effect,.trace-tools,.harm-controls,.field-controls,.field-options,#areaReadings,#fieldValues,.chart-tabs,.cursor,.voltage-law,.eq,.angle-bar>label,.axis-row,.harmonic-controls,.view-tools,.power-heading,.trace-tools,.readouts:not(.operating-readouts),.view-toggle,.checks,.operating-mini .buttons) {
  flex-wrap:wrap!important;gap:4px 7px!important;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))!important;
  grid-template-rows:auto!important;grid-auto-rows:auto!important;grid-template-areas:none!important;
  align-items:center!important;justify-content:flex-start!important;
  min-height:0!important;height:auto!important;max-height:none!important;
}
main :is(.controls,.tools,.sliders,.ctrlgrid,.angle-bar,.phase-row,.toolbar,.controlpanel,.wireControls,.machine-settings,.rod-controls,.rotor-controls,.trace-tools,.harm-row,.field-toolbar,.view-controls,.machine-controls,.timebar,.fieldControls,.presets,.legend,.connection-picker,.steps,.compact-actions,.machine-readings,.omega-strip,.control-panel-grid,.simulation,.equationpanel,.load-values) > *{
  min-width:0!important;grid-area:auto!important;max-width:100%!important;white-space:normal!important;
}
main :is(.controls,.tools,.sliders,.ctrlgrid,.controlpanel,.machine-settings,.angle-bar,.wireControls,.rotor-controls,.rod-controls,.fieldControls,.phase-row) > :is(label,div):has(input[type=range]),
main :is(.ctrl,.controlunit,.slidergroup,.wireControl,.control,.inertia-control,.angle-control){
  flex:1 1 155px!important;max-width:100%!important;margin:0!important;height:auto!important;min-height:0!important;gap:2px 6px!important;
}
main :is(.controls,.tools,.sliders,.ctrlgrid,.controlpanel,.machine-settings,.angle-bar,.wireControls,.rotor-controls,.rod-controls,.phase-row) > :is(label,div):has(input[type=range]){grid-column:1/-1!important}
main :is(.control,.controlunit,.ctrl,.slidergroup,.machine-settings,.angle-control,.rod-controls,.sliders,.wireControl,.parameters,.tools,.rotor-controls,.controls,.phase-row) :is(input[type=range]){width:100%!important;grid-column:1/-1!important;flex:1 0 100%!important}
main :is(label,.control) :is(span,output):not(.katex *):not(svg *){white-space:normal}
main :is(.metrics,.readouts,.metricRow,.side-metrics,.angle-readout,.number-grid,.operating-readouts,.induction-values,.machine-readings,.result-grid,.load-values,.conditions,.insight,.values,.wire-results,#modelReadouts,#sceneInstantValues,.recipe-row,.readings,.bars-container,.omega-strip,.readout-grid,.rod-readings,.angle-readout){
  grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr))!important;grid-template-rows:auto!important;grid-auto-rows:auto!important;gap:4px!important;
  margin:0!important;height:auto!important;min-height:0!important;max-height:none!important;
}
main :is(.metrics,.readouts,.metricRow,.side-metrics,.number-grid,.operating-readouts,.conditions,.load-values,.insight,.values,.wire-results,#modelReadouts,#sceneInstantValues,.recipe-row,.readings,.omega-strip,.rod-readings,.angle-readout)>*{grid-area:auto!important;min-width:0!important;min-height:0!important;height:auto!important;overflow-wrap:anywhere;white-space:normal!important}
main :is(.note,.mathnote,.foot,.footnote,.footer,.lead,.modelNote,.modelNotes,.button-note,.main-explain,.small-note,.drag-hint,.plot-note,.sub,.rod-note,.sources,.descline,.depthNote,.referenceInfo,.mini-insight,.hint.note-height,#explanation,#chartNote,#guideText,#formulaNote,#motionNote,#constructionNote,#chapterHint,#relativeText,#axisNote,#currentSubtitle,#plotSubtitle,#pqSubtitle,#physicalExplanation,#eddy-model-notes,.muted,.source-note,.mapPanel .help,.intro:not(#status),.caption,.relative-note,.modelnote,.graphnote,.construction-note,.legend-note,.miniNote,.machine-card>p,.card>p.explain):not(details):not(details *):not(:has(input,button,select)){display:none!important}
main :is(table,th,td){max-width:100%!important;font-size:12px!important;white-space:normal!important;overflow-wrap:anywhere;padding:3px!important}
main :is(svg,canvas):not(svg *):not(.katex *):not(button *){max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
main :where(svg[id],svg.graphic,.stage>svg,.figurebox>svg,.chartBox>svg):not(:where(svg *,.katex *,button *,#coilPhasorDiagram,#rotor,#gainPicture,#brakePicture)){
  display:block;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;position:relative!important;inset:auto!important;
  margin-inline:auto!important;flex:0 0 auto!important;align-self:center!important;
}
main :is(.machine-view,.machine-angle-wrap,.machine-wrap,.plot-wrap,.stage-panel .stage,.stage-panel .plot,.chartBox,.sceneBox,.figurebox,.cross-plot,.angle-card,.phasor-stage,.chart-shell,.diagram,.power-frames,.plotrow,.rod-graph,.connection,.analysis-card #mechanism,.machine-card .scene,.operating-content,.graph-panel>.row,.magnetic-figure,.schema-body,.schema-plot){
  width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;max-height:none!important;flex:0 0 auto!important;
  grid-template-rows:auto!important;grid-auto-rows:auto!important;overflow:visible!important;
}
main :is(.card,.panel,.angle-card,.operating-mini,.circuit-column,.circuit-card,.mapPanel,.control-panel,.schema-pane,.graph-panel,.plot-card,.axis-box,.rod-details,.parameter-panel,.angle-card,.traction-layout,.machine-view,.stage,.plot,.operating-content,.chart-shell,.figurebox,.phasor-stage,.plots-panel,.operating-mini,.cross-plot,.cardBottom,.voltage-box,.operating-panel,.controlpanel,.trace-tools,.angle-bar,.rod-controls,.wireControls,.cross-plot,.schema-body,.timebar,.source-row):not(svg):not(svg *){
  grid-template-rows:auto!important;grid-auto-rows:auto!important;
}
main .graph-panel:has(.origin-curve),main .layout > aside:has(.schema-pane),main .layout > aside:has(.schema-body),main .layout > aside.pictures,
main .lab>.card.left{order:-1!important}
main .layout > aside:has(.schema-body){display:flex!important;flex-direction:column!important;gap:6px!important}
main[data-machine-viewport="sm05-isolated"] .layout>.settings{order:-2!important}
main[data-machine-viewport="sm06-torque-origin"] .layout>.settings{order:-2!important}
main[data-machine-viewport="sm04-transients"] .field-panel{order:-1!important}
main[data-machine-viewport="sm02-schema"] .phasor-readouts{position:static!important;width:100%!important}
main[data-machine-viewport="sm02-schema"] .phasor-stage{display:flex!important;flex-direction:column-reverse!important}
main[data-machine-viewport="sm07-dq"] .steps, main[data-machine-viewport="sm08-rotor-dq"] .toolbar, main[data-machine-viewport="sm10-pmsm-drive"] .tabs{display:flex!important}
main[data-machine-viewport="sm10-pmsm-drive"] .insight>div:has(#statusTitle){display:none!important}
main[data-machine-viewport="sm12-synchronizing"] #switch{height:auto!important;min-height:100px!important}
main[data-machine-viewport="sm12-synchronizing"] #circuit{width:100%!important;height:auto!important}
/* This history renderer sets its viewBox to clientWidth/clientHeight, so its
   labels are already expressed in displayed CSS px. Do not scale them twice
   using a temporarily stale shared SVG ink gain. */
main[data-machine-viewport="sm12-synchronizing"] #history foreignObject>div>.katex{font-size:var(--hf-body-tiny)!important}
main[data-machine-viewport="sm12-synchronizing"] #history #chart-empty text{font-size:var(--hf-body-small)!important}
main[data-machine-viewport="sm12-synchronizing"] #circuit{max-width:440px!important;margin-inline:auto!important}

main[data-machine-viewport="sm-stability"] #power, main[data-machine-viewport="sm-stability"] #history,main #torquePlot,main #tractionPlot,main #map,main #chartU,main #chartI,main #currentPlot,main #voltagePlot,main #momentCurve,main #abcChart,main #dqChart,main #timeTrace,main :is(svg,canvas)#characteristic,main #envelopePlot,main #wavePlot,main #forcePlot,main #lower,main #upper,main #barPlot,main #profile,main #crossPlot,main #history,main #plot.plot,main #power:not(button),main #phasors.diagram{height:clamp(210px,67vw,355px)!important}
main #voltagePlot,main #forcePlot,main #wavePlot{height:clamp(155px,47vw,240px)!important}
main #torquePlot,main #tractionPlot,main #map,main.angle-lab #upper,main #plot.plot{height:clamp(280px,86vw,440px)!important}
main .machine-view>.machine,main .angle-card #vector,main #circuit,main #machine,main #rotorView,main #statorView,main #res,main #phasor,main #relativeMachine {max-height:420px!important}
main .field-toolbar>label,main .controls>label,main .controls>.control,.controlunit>label,main .tools>label,main .ctrl>label{flex-wrap:wrap!important}
main[data-foundation-module="hf-skin-proximity"] #ctrlGrid {display:flex!important;align-items:flex-start!important}
/* On phones each card takes the height of its contents. The desktop rules
   give these wrappers only the spare height left inside a fixed-height card. */
main[data-foundation-module="mag04-virive-proudy"] :is(.wave-panel,.right-inner,.right-result){
 flex:0 0 auto!important;height:auto!important;min-height:0!important;
}
main[data-foundation-module="mag04-virive-proudy"] :is(#waveform,#compChart,#section){
 flex:0 0 auto!important;height:auto!important;min-height:0!important;
}
main[data-foundation-module="mag04-virive-proudy"] :is(.wave-heading,.wave-legend,.diagram-header,.core-legend){
 flex-wrap:wrap!important;gap:4px 8px;white-space:normal!important;
}
main[data-foundation-module="mag04-virive-proudy"] .wave-heading>span{white-space:normal!important}
/* The note below the lamination repeats information in the legend and guide. */
main[data-foundation-module="mag04-virive-proudy"] #layerAnnotation{display:none!important}
main[data-foundation-module="mag04-virive-proudy"] #lossValue+.sub{display:inline!important}
main[data-foundation-module="em01-indukovane-napeti"] #chartGrid text[fill="#c64d35"][text-anchor="start"]{font-size:18px!important}
main[data-foundation-module="hf-skin-proximity"]>.tabs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;align-items:stretch!important}
main[data-foundation-module="hf-skin-proximity"]>.tabs>button{width:100%;min-height:40px!important;white-space:normal!important}
main[data-foundation-module="hf-skin-proximity"] .ctrl:has(.selector){flex:1 0 auto!important}
main[data-foundation-module="hf-skin-proximity"] .ctrl:has(input[type=range]){flex:1 1 100%!important}
main[data-foundation-module="hf-skin-proximity"] .fieldControls{grid-template-columns:minmax(0,1fr)!important;gap:3px!important}
main[data-foundation-module="hf-skin-proximity"] .periodToolbar{order:0}
main[data-foundation-module="hf-skin-proximity"] .cardBottom{grid-template-columns:minmax(0,1fr)!important}
main[data-foundation-module="hf-skin-proximity"] .dataInfo{grid-template-columns:1fr!important}
main[data-foundation-module="hf-skin-proximity"] h2 small{display:none!important}
main[data-foundation-module="hf-skin-proximity"] #field{height:clamp(270px,81vw,420px)!important}
main[data-foundation-module="mag01-magnetizace"] .stage>.card:has(#field),
main[data-foundation-module="mag02-hystereze"] .layout>.card:has(#sample),
main[data-foundation-module="mag03-hysterezni-ztraty"] .layout>.card:has(#mechanism){order:-1!important}
main[data-foundation-module^="em01"] .rod-graph>canvas{display:block;width:100%!important;height:230px!important}
main[data-transformer-lesson] .stage,main[data-transformer-lesson] .stage>svg,main[data-transformer-lesson] .schema-body>svg{height:auto!important;min-height:0!important;flex:0 0 auto!important}
main[data-transformer-lesson] .stage>svg{width:100%!important}
main[data-transformer-lesson] .paneltitle small{display:none!important}
main[data-transformer-lesson] .controlpanel{grid-template-columns:minmax(0,1fr)!important}
main[data-transformer-lesson="tr06-hodinove-cislo"] .guide{grid-template-columns:max-content minmax(0,1fr)!important}
main[data-transformer-lesson="tr06-hodinove-cislo"] .guide .nav{grid-column:1/-1!important;justify-content:center!important}
main[data-transformer-lesson="tr06-hodinove-cislo"] .steps{grid-template-columns:repeat(2,minmax(0,1fr))!important}
main[data-transformer-lesson="tr08-zkratovy-proud"] .schema-body{grid-template-columns:minmax(0,1fr)!important}
main[data-transformer-lesson="tr08-zkratovy-proud"] .schema-parameters{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
/* SM13 má ve stejném panelu přepínatelný řez a ve druhém grafu vlastní souřadnice odečtů. */
html[data-telefon] main#lab #station #modelPanel #rotorSection{position:absolute!important;inset:0!important;height:100%!important}
html[data-telefon] main#lab #charts #secondary #plot2{height:clamp(260px,86vw,410px)!important;flex:none!important;position:relative!important}
html[data-telefon] main#lab #charts #secondary #plot2>svg{width:100%;height:100%;display:block}
/* Keep the meter scales legible and match each reading to its needle. */
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice .setting-bar{
  grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.75fr)!important;
}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice #practiceMachine{grid-column:1;grid-row:2;min-height:42px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice #method{grid-column:2;grid-row:2;min-height:42px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice span#practiceMachine{
  display:grid!important;align-content:center;white-space:normal!important;padding-block:2px!important;line-height:1.15!important;
}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice :is(select#practiceMachine,#method){
  white-space:nowrap!important;padding-inline:5px!important;font-size:12px!important;
}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice #viewSwitch{grid-column:3;grid-row:2}
html[data-telefon] body main[data-machine-viewport="sm09-pmsm-phasor"] .trace-legend #traceCount{min-height:42px!important;align-content:start!important}
html[data-telefon] main#lab[data-transformer-lesson="tr10-naprazdno"] #station #trDesk #plot{height:390px!important;min-height:390px!important;flex:none!important;width:100%!important}
html[data-telefon] main#lab[data-transformer-lesson="tr10-naprazdno"] #station #trControls{display:grid!important;grid-template-columns:100%!important;gap:4px!important;width:100%!important;height:auto!important}
html[data-telefon] main#lab[data-transformer-lesson="tr10-naprazdno"] #station #trControls label.scopeDrive{display:grid!important;grid-template-columns:auto minmax(0,1fr) 4em!important;width:100%!important;min-width:0!important}
main#lab[data-transformer-lesson="tr09-mereni"] #station #acFaces{flex:none;grid-auto-rows:auto}
main#lab[data-transformer-lesson="tr09-mereni"]:not(.practice) .graph-controls{
  grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;
}
main#lab[data-transformer-lesson="tr09-mereni"] .graph-controls #sourceStep{grid-column:1}
main#lab[data-transformer-lesson="tr09-mereni"] .graph-controls #rated{grid-column:2}
main#lab[data-transformer-lesson="tr09-mereni"] .graph-controls button{
  min-width:0!important;white-space:normal!important;padding-inline:2px!important;min-height:44px!important;
}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]).practice #viewSwitch button{min-height:40px!important;padding-inline:5px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #meters svg{height:auto!important;max-height:116px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #meters output{color:inherit}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"],[data-transformer-lesson="dc22-mereni"],[data-transformer-lesson="dc23-mereni"]) #charts .plot{height:250px!important;flex:none!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #results :is(button,td){min-height:28px!important;padding:1px!important}
main[data-transformer-lesson="sm13-mereni"] #records button[data-pick]{white-space:nowrap!important;padding-inline:2px!important;min-width:1.75em!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #results tr{height:30px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) .action-set button{padding-inline:6px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #ledger table.all-readings{min-width:760px!important;max-width:none!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #ledger :is(th,td){padding-inline:4px!important}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #ledger :is(th,td):is(:first-child,:last-child){padding-inline:1px!important}
main#lab:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #station #liveCurve .plot{position:relative!important;height:245px!important;min-height:245px!important;flex:none!important}
main#lab[data-transformer-lesson="tr09-mereni"] #station #acWindowSpace #liveCurve{
  position:absolute!important;inset:0!important;height:100%!important;min-height:0!important;overflow:hidden!important;
}
main#lab[data-transformer-lesson="tr09-mereni"] #station #acWindowSpace :is(#acMeters,#meterDiagram){
  position:absolute!important;inset:0!important;height:100%!important;min-height:0!important;max-height:100%!important;
}
main#lab[data-transformer-lesson="tr09-mereni"] #station #acWindowSpace #liveCurve .plot{
  height:auto!important;min-height:0!important;flex:1 1 0!important;
}
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) .chart output{color:var(--ink-series)}
@media (min-width:620px){
main:is([data-transformer-lesson="tr09-mereni"],[data-transformer-lesson="am06-mereni"]) #meters{grid-template-columns:repeat(4,minmax(0,1fr))!important}
}
html[data-telefon] #lab #copyForm[open],html[data-telefon] #lab:is([data-transformer-lesson=am06-mereni],[data-transformer-lesson=tr09-mereni],[data-transformer-lesson=sm13-mereni],[data-transformer-lesson=dc22-mereni],[data-transformer-lesson=dc23-mereni]) #pointDetail[open]{
  position:fixed!important;inset:var(--reading-dialog-top,8px) auto auto 50%!important;
  transform:translateX(-50%)!important;margin:0!important;
  max-height:var(--reading-dialog-height,310px)!important;max-width:calc(100% - 14px)!important;
  box-sizing:border-box;overflow:auto;overscroll-behavior:contain;
}
html[data-telefon] #lab #copyForm .srow{position:sticky;bottom:0;background:#fff;padding-top:5px}
main.uniform-module-layout,main :is(.angle-card,.plot-wrap,.plot,.chart-shell,.power-frames,.phasor-stage,.machine-wrap,.operating-mini,.schema-scroll,.graph-panel,.angle-panels,.machine-card,.chart-card){contain:none!important}
main .rotor-graphs,main .torque-mini,main .schema-scroll,main .harmonics .card,main .harm-row,main .harm-picks,main .harmonics .harm-row .harm-picks,main .operating-content .characteristic-pictogram,main .load-controls{
  min-height:0!important;height:auto!important;flex:0 0 auto!important;max-height:none!important;
  grid-template-rows:auto!important;grid-auto-rows:auto!important;flex-wrap:wrap!important;gap:4px!important;
}
main .harmonics .card,main .harmonics .harm-row{display:flex!important;flex-direction:column!important;align-items:flex-start!important}
main .harmonics .harm-picks{display:flex!important;flex-wrap:wrap!important}
main[data-machine-viewport="sm03-torque"] .graph-panel .equations{grid-template-rows:132px 82px 82px!important}
main .harmonics .harm-order .harm-include{width:26px!important;min-width:26px!important;min-height:28px!important;padding:0!important}
main[data-machine-viewport="am02-momentova-charakteristika"] .spatial-harmonics .space-gain{position:static!important;margin-block:0!important}
main .harmonics .harm-picks label{min-height:26px!important}
main .harmonics .card:has(.harm-order) .harm-row{flex-direction:row!important;align-items:center!important}
main .operating-panel>.wound:not(:has(input,select,button)),main .rod-status,main .machine-foot .explanation,main .angle-effect:not(:has(input,select,button)),main .scene-head>p{display:none!important}
main .operating-panel,main .angle-panels,main .control-panel-grid,main .circuit-column,main .schema-scroll,main .rotor-graphs{grid-template-columns:1fr!important}
main .tools>label:has(input[type=range]),main .sliders>label:has(input[type=range]),main .parameters>label:has(input[type=range]),main .angle-bar>label:has(input[type=range]),main .damping-control,main .toolbar>label:has(input[type=range]){
  flex:1 0 100%!important;display:grid!important;grid-template-columns:auto minmax(0,1fr) max-content!important;grid-template-rows:auto auto!important;gap:2px 6px!important;
}
main :is(.tools,.parameters,.sliders,.toolbar,.angle-bar,.rotor-controls) label>input[type=range]{grid-column:1/-1!important;grid-row:2!important;width:100%!important;min-width:0!important}
main :is(.tools,.parameters,.sliders,.toolbar,.angle-bar,.rotor-controls) label>output{grid-column:3!important;grid-row:1!important;justify-self:end!important}
main .controls .buttons,main .controls .button-control,main .controls .toolbar,main .controls .compact-actions,main .phase-row .presets,main .ctrlgrid .selector,main .controls .presets{grid-column:1/-1!important;flex-wrap:wrap!important}
main .controls .buttons button,main .controls .button-control button,main .controls .presets button,main .toolbar button,main .presets button{flex:0 1 auto!important;min-width:max-content!important}
main .controls .buttons,main .controls .button-control .buttons {display:flex!important;flex-wrap:wrap!important}
main .control-panel-grid .select-mode, main .control-panel-grid .select-time{grid-column:1/-1!important;width:100%!important}
main .wireControl>input[type=range]{grid-column:2!important}
main .wireControl .positionSliders{grid-template-columns:repeat(2,minmax(0,1fr))!important}
main .rod-controls,main .rod-details{flex-direction:column!important;align-items:stretch!important}
main .rod-controls>label:has(input[type=range]),main .rod-controls>button{flex:0 0 auto!important}
main :is(.rod-readings,.readout-grid,.insight .numbers,.recipe-live){grid-template-columns:repeat(2,minmax(0,1fr))!important}
main .rod-readings>div{padding:5px!important}
main #rod-scene{height:clamp(170px,48vw,330px)!important}
main #phasor,main.angle-lab #vector,main #voltage.voltage,main #plot.plot,main #voltage.voltage:not(.graph){height:clamp(260px,86vw,410px)!important}
main #field:not(.field-svg){height:clamp(270px,81vw,420px)!important}
main .operating-mini #power{height:clamp(205px,54vw,270px)!important}
main #upper,main #lower,main #power:not(button),main #history,main #momentCurve,main :is(svg,canvas)#characteristic,main #timeTrace,main #abcChart,main #dqChart,main #envelopePlot{height:clamp(190px,57vw,340px)!important}
main.angle-lab #upper{height:clamp(295px,89vw,430px)!important}
main .torque-mini-legend{display:flex!important;flex-wrap:wrap!important;gap:4px!important}
main .transform-guide .recipe-live,main .transform-guide .numbers,main .transform-guide .insight,main .transform-guide .recipe-row{display:flex!important;flex-wrap:wrap!important;height:auto!important}
main .transform-guide .numbers>*{max-width:100%!important;white-space:normal!important}
main[data-transformer-lesson] .control-panel-grid .select-mode,main[data-transformer-lesson] .control-panel-grid .select-time,main[data-transformer-lesson] .control-panel-grid>div{grid-column:1/-1!important}
main[data-transformer-lesson] .control-panel-grid .control{flex:1 1 100%!important}
main[data-transformer-lesson] .connection-picker .controls label{width:100%!important}
main[data-transformer-lesson] #steps.steps:has(button){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
main[data-transformer-lesson] #steps.steps button{width:100%!important}
main[data-transformer-lesson] .chapter,main[data-transformer-lesson] .control-panel-grid .select-time>.actions:has([hidden]){height:auto!important}
main .controlpanel #muSlider,main .controlpanel #loadSlider{width:100%!important}
main .phone-options,main .phone-wires{grid-column:1/-1!important;width:100%!important;flex:0 0 auto!important}
main .phone-options{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;padding:6px 9px!important;background:#f2f8f6!important;border:1px solid #c9ded8!important;color:#12534a!important;font-weight:600!important;border-radius:7px!important}
html[data-telefon] .phone-options::after{content:'+';font-size:16px;line-height:1}
html[data-telefon] .phone-options[aria-expanded=true]::after{content:'−'}
main .phone-wires{display:flex!important;gap:5px!important}
main .phone-wires button{flex:1 1 0!important;min-width:0!important}
main .phone-wires [aria-pressed=true]{color:white!important;background:#007e6c!important}
main .wireControls .wireControl{width:100%!important;grid-column:1/-1!important}
main .positionSliders label{display:flex!important;gap:6px;justify-content:space-between}
main .positionSliders label > output, main label[for="rod-position"] output{float:right;font-weight:500;white-space:nowrap!important;color:#085e54}
main .wireControl .positionSliders>label:nth-child(1){grid-column:1!important;grid-row:1!important}
main .wireControl .positionSliders>input:nth-child(2){grid-column:1!important;grid-row:2!important}
main .wireControl .positionSliders>label:nth-child(3){grid-column:2!important;grid-row:1!important}
main .wireControl .positionSliders>input:nth-child(4){grid-column:2!important;grid-row:2!important}
main .machine-settings>.compact-actions,main .machine-settings>.mode,main .sweep-options,main .load-types,main .angle-bar>label:has(select){grid-column:1/-1!important;display:flex!important;gap:5px!important;flex-wrap:wrap!important}
main .load-types button{flex:1 1 auto!important;min-width:41px!important}
main .machine-settings>.compact-actions>button{flex:auto!important}
main .compact-actions button,main .torque-plot-actions button,main .graph-head button{padding-inline:6px!important;font-size:12px!important}
main .torque-plot-actions,main .torque-plot-actions>*{flex-wrap:wrap!important}
main .transform-guide .recipe-row,main .transform-guide #insightText,main .transform-guide #insightTitle,main .transform-guide #recipe h2,main .scene-head>span:not(.legend),main #mechanismCaption,main #heatCaption,main .mechanism-steps,main .eyebrow,main #speedHint,main #phasorNote,main #reaction,main #directionHint,main #scaleWarning:empty{display:none!important}
main .transform-guide .insight,main .transform-guide .numbers,main .transform-guide .numbers>*{grid-column:1/-1!important;justify-content:space-evenly!important}
main #components.angle-readout,main #components.angle-readout .katex{font-size:14px!important}
main .angle-key,main .angle-bar .angle-control,main .control-panel-grid .select-mode {justify-content:start!important}
main #mechanism text[x="432"][y="66"]{font-size:16px!important}
main #mechanism text[x="432"][y="283"]{display:none!important}
main #sceneLoadState{font-size:17px!important;text-anchor:end!important;transform:translateX(151px)}
main #diagram .annotation{font-size:34px!important}
main #diagram text.annotation[y="329"]{text-anchor:end!important;transform:translateX(88px)}
main #diagram .math-label{font-size:30px!important}
main #diagram .schema-value .math-label{font-size:22px!important}
main #diagram foreignObject{overflow:visible!important}
main #diagram path{stroke-width:2.6px}
main .circuit-column .sliders label>small,main #mapActions>.hint{display:none!important}
main .circuit-column .sliders label>span{display:flex!important;align-items:center!important;gap:4px!important;grid-column:1/-1!important}
main .circuit-column .sliders label>span>output{margin-left:auto!important}
main #mapActions,main #mapActions>label,main .parameter-panel .control:has(#type){width:100%!important;grid-column:1/-1!important}
main #mapActions select,main .parameter-panel #type{width:auto!important;flex:1 1 160px!important;min-width:0!important}
main #hfMatrix .matrix-input{display:block!important;height:auto!important;min-height:0!important;max-height:none!important}
main #hfMatrix .matrix-controls{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px 8px!important;grid-auto-rows:auto!important;grid-template-rows:auto!important}
main #hfMatrix .matrix-controls>label{grid-area:auto!important;grid-template-rows:auto auto!important;gap:3px!important;align-self:end!important}
main #hfMatrix .matrix-controls input:not([type=range]),main #hfMatrix .matrix-controls select{width:100%!important;font-size:14px!important;min-height:32px!important}
main #hfMatrix .matrix-controls label.matrix-frequency{grid-column:1/-1!important;grid-template-columns:minmax(0,1fr) 92px!important;order:-1!important}
main #hfMatrix .matrix-controls .mx-gap-short{display:inline!important}
main #hfMatrix .matrix-controls .mx-gap-long,main #hfMatrix>.matrix-note{display:none!important}
main #hfMatrix :is(.matrix-layout,.matrix-maps,.matrix-results,.matrix-results p,.matrix-table,.fieldControls,.fieldControls label,.fieldControls output,.matrix-pages){min-height:0!important;height:auto!important;max-height:none!important;align-content:start!important;gap:5px!important;flex-wrap:wrap!important}
main #hfMatrix .matrix-results{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;grid-auto-rows:auto!important}
main #hfMatrix .matrix-results>*{grid-area:auto!important}
main #hfMatrix .fieldControls label:has(#mx-cut){display:grid!important;grid-template-columns:1fr max-content!important}
main #hfMatrix .fieldControls label:has(#mx-cut) input{grid-area:2/1/3/-1!important;min-height:24px!important;width:100%!important}
main #hfMatrix .fieldControls label:has(#mx-cut) output{grid-area:1/2!important}
main #hfMatrix .matrix-table td{flex-wrap:wrap!important;gap:2px!important}
main #hfMatrix .matrix-results .matrix-table,main #hfMatrix .fieldControls label:has(#mx-cut){flex:0 0 auto!important;overflow:visible!important}
main #hfMatrix .matrix-maps .fieldControls{grid-template-rows:auto!important;grid-auto-rows:auto!important;align-items:start!important}
main #hfMatrix .matrix-table table,main #hfMatrix .matrix-table tbody{height:auto!important;min-height:0!important;overflow:visible!important}
main #hfMatrix .matrix-results textarea{width:100%!important;max-width:100%!important;height:80px!important;min-height:0!important}
main #u1Label,main #u1Label+foreignObject,main #u2Label,main #u2Label+foreignObject{transform-box:fill-box;transform-origin:left center;transform:translateX(-14px) scale(.84)}
main[data-machine-viewport="sm03-torque"] #plot text,main[data-machine-viewport="sm06-torque-origin"] #momentCurve text,main[data-machine-viewport="sm02-schema"] #power text{font-size:13px!important}
main[data-machine-viewport="sm03-torque"] #plot foreignObject>div,main[data-machine-viewport="sm06-torque-origin"] #momentCurve foreignObject>div{font-size:13px!important}
main[data-machine-viewport="sm03-torque"] #plot .katex,main[data-machine-viewport="sm06-torque-origin"] #momentCurve .katex{font-size:1em!important}
main .controls:has(#amp) .ticks,main .controls:has(#freq) .ticks,main .controls:has(#hardness) .ticks{display:none!important}
main .controls:has(#amp) .control,main .controls:has(#freq) .control{flex-basis:100%!important}
main .controls .control>label,main .controls .control>span{gap:4px!important;justify-content:flex-start!important}
main .controls .control>label>output,main .controls .control>span>output{margin-left:auto!important}
main .controls .control>input[type=range]{margin-block:0!important}
main .operating-controls label{grid-template-columns:1fr max-content!important}
main .operating-controls label>output{grid-area:1/2!important}
main .operating-controls label>input[type=range]{grid-area:2/1/3/-1!important}
main .rod-readings{display:flex!important;flex-flow:row wrap!important}
main .rod-readings>div{flex:1 1 135px!important}
main .rod-readings>div>strong,main .rod-readings>div>output{line-height:1.2!important;min-height:0!important;margin:0!important}
main .ctrlgrid .selector{gap:5px!important}
main .tr04-cause,main .tr04-results,main .tr05-results,main .schema-body,main .envelope-results,main .readouts,main .bars{min-height:0!important}
main[data-foundation-module^="em01"] #scaleWarning,main .currentPreviewBox>p{display:none!important}
main[data-foundation-module^="mag0"] .stats{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))!important;gap:4px!important}
main[data-foundation-module^="mag0"] .stats>.stat{grid-area:auto!important;min-height:0!important}
main[data-foundation-module="mag02-hystereze"] #ticklabels>text[data-horizontal-tick]{transform:translateY(215px)!important}
main [hidden],main [data-phone-folded]{display:none!important}
/* The transformer renderer measures clientWidth and reserves 104 units for each y-axis. */
@media (max-width:520px) {
main[data-transformer-lesson="tr01-matematicky"] :is(#chartU,#chartI){zoom:.76!important;height:clamp(290px,86vw,410px)!important}
}
/* A landscape phone has a wide but short iframe. Limit the figure, not the scrollable lesson. */
@media (min-width:560px) and (max-height:520px) {
main :where(svg[id],.stage>svg):not(:where(svg *,.katex *,button *)){max-height:clamp(280px,94dvh,395px)!important}
main[data-foundation-module="mag02-hystereze"] #sample{max-height:400px!important}
}
`;
  // Keep the original controls in place: the model binds to them and changes their availability.
  function secondary(doc,id) {
    const groups = {
      '09-synchronni':[['Setrvačnost a tlumení','.controls>label:has(#H),.controls>.damper-control']],
      'am02-momentova-charakteristika':[['Časové a prostorové harmonické','.harmonics']],
      'em01-indukovane-napeti':[['Natočení a závity','.controls>.control:has(#offset,#N1,#N2)']],
      'em02-vzajemna-indukcnost':[['Závity cívek','.controls>.control:has(#N1,#N2)']],
      'sm01-princip':[['Buzení a setrvačnost','.operating-controls']],
      'sm02-schema':[['Parametry stroje','.circuit-column>.parameters']],
      'sm03-torque':[['Reaktance a odpor','.controls>.control:has(#xd,#xq,#xsigma,#r)']],
      'sm05-isolated':[['Parametry stroje','.settings>h3:has(+label #x),.settings>label:has(#x,#r)']],
      'sm06-torque-origin':[['Reaktance a odpor','.controls>.control:has(#xd,#xq,#r)']],
      'sm11-v-curves':[['Odpor a reaktance','.machine-settings>label:has(#r,#xq)'],['Mezní proudy','.controls>label:has(#iaMax,#ikMax)']],
      'sm12-synchronizing':[['Rotor a tlumení','.rotor-controls']],
      'tr01-matematicky':[['Závity vinutí','.select-params .control:has(#n1,#n2)']],
      'tr02-magnetizacni':[['Závity a průřez jádra','.controls>.control:has(#turns,#area)']],
      'tr08-zkratovy-proud':[['Jmenovité údaje transformátoru','.controls>.control:has(#sn,#un,#freq)']],
    };
    for (const [label,selector] of groups[id]||[]) {
      const nodes=Array.from(doc.querySelectorAll(selector));
      if(!nodes.length)continue;
      const button=doc.createElement('button');
      button.type='button';button.className='phone-options';button.textContent=label;
      nodes[0].before(button);
      function show(open){
        button.setAttribute('aria-expanded',String(open));
        for(const node of nodes)node.toggleAttribute('data-phone-folded',!open);
      }
      show(false);
      button.addEventListener('click',()=>show(button.getAttribute('aria-expanded')!=='true'));
    }
  }
  function reading(doc,out,range,unit) {
    const number=Number(range.value).toLocaleString('cs-CZ',{maximumFractionDigits:2});
    if(out.dataset.value===number)return;
    out.dataset.value=number;
    if(doc.defaultView.katex){
      doc.defaultView.katex.render(number.replace(',','{,}')+'\\,'+(unit==='%'?'\\%':'\\mathrm{mm}'),out,{throwOnError:false});
    }else out.textContent=number+' '+unit;
  }
  function liveReading(doc,update){
    let task=0;
    const queue=()=>{if(!task)task=doc.defaultView.requestAnimationFrame(()=>{task=0;update()})};
    for (const event of ['input','change','click','pointerup']) doc.addEventListener(event,queue);
    doc.addEventListener('pointermove',ev=>{if(ev.buttons)queue()},{passive:true});
    update();
  }
  function wireSettings(doc) {
    const settings=doc.querySelector('#controls.wireControls');
    if(!settings)return;
    const panel=doc.createElement('div');panel.className='phone-wires';
    const choices=['Vodič 1','Vodič 2','Vodič 3'].map((name,i)=>{
      const b=doc.createElement('button');b.type='button';b.textContent=name;panel.append(b);
      b.addEventListener('click',()=>select(i));return b;
    });
    settings.before(panel);
    let active=0;
    function select(index){
      const wires=Array.from(settings.querySelectorAll('.wireControl'));
      active=Math.min(index,Math.max(0,wires.length-1));
      choices.forEach((b,i)=>{b.hidden=i>=wires.length;b.setAttribute('aria-pressed',String(i===active))});
      wires.forEach((w,i)=>w.toggleAttribute('data-phone-folded',i!==active));
      update();
    }
    function update(){
      for(const field of settings.querySelectorAll('.positionSliders input[type=range]')){
        const label=field.previousElementSibling;
        if(!label?.matches('label'))continue;
        const out=label.querySelector('output')||label.appendChild(doc.createElement('output'));
        if(field.id)out.htmlFor.add(field.id);
        reading(doc,out,field,'mm');
      }
    }
    select(0);
    new doc.defaultView.MutationObserver(()=>select(active)).observe(settings,{childList:true});
    liveReading(doc,update);
  }
  function pinReadingDialog(doc,frame,id='copyForm'){
    const dialog=doc.getElementById(id),win=doc.defaultView;
    if(!dialog||!frame||!win)return;
    const viewport=window.visualViewport,header=frame.closest('.workspace')?.querySelector('.modulehead');
    let live=false,tick=0;
    function fit(){
      tick=0;if(!dialog.open||!frame.isConnected)return;
      const r=frame.getBoundingClientRect(),hr=header?.getBoundingClientRect();
      const scale=r.height/Math.max(1,frame.offsetHeight)||1;
      const viewTop=viewport?.offsetTop||0,viewBottom=viewTop+(viewport?.height||window.innerHeight);
      const top=Math.max(viewTop+8,hr&&hr.bottom>viewTop&&hr.bottom<viewBottom?hr.bottom+4:0,r.top+4);
      const bottom=Math.min(viewBottom-7,r.bottom-4);
      dialog.style.setProperty('--reading-dialog-top',Math.max(4,(top-r.top)/scale)+'px');
      dialog.style.setProperty('--reading-dialog-height',Math.max(130,(bottom-top)/scale)+'px');
    }
    function queue(){if(!tick)tick=win.requestAnimationFrame(fit);}
    function sync(){
      if(live===dialog.open)return;live=dialog.open;
      for(const [target,event,capture] of [[window,'resize',false],[window,'scroll',true],[viewport,'resize',false],[viewport,'scroll',false]]){
        if(!target)continue;
        if(live)target.addEventListener(event,queue,{passive:true,capture});else target.removeEventListener(event,queue,capture);
      }
      if(live){fit();queue();}
    }
    new win.MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
    win.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();sync()},{once:true});
    sync();
  }
  window.phoneImported = (doc,id,frame) => {
    if(!doc?.head || !doc.body || !doc.querySelector('main.uniform-module-layout'))return;
    if(doc.getElementById('telefon-import-style'))return;
    doc.documentElement.dataset.telefon=id;
    const style=doc.createElement('style');style.id='telefon-import-style';
    // Added after the lessons' individual desktop styles and their fixed grid dimensions.
    style.textContent=base.replace(/(^|\n)(main[^{]+)\{/g,'$1:is(html[data-telefon],#tel#tel#tel) body :where($2){');
    // Reserve room for wrapped captions and group each reading with its unit.
    const fixes={
      'tr03-schema':`
        main:has(#diagram) .diagram{overflow-x:auto!important;display:block!important;height:auto!important}
        main .diagram svg#diagram{width:100%!important;height:auto!important;max-width:none!important} main .diagram #diagram .schema-value .math-label{font-size:calc(var(--lesson-equation,16px) * 1.8)!important}
        main:has(#diagram) table{table-layout:auto!important}
        main:has(#diagram) table th{word-break:normal!important;overflow-wrap:normal!important;padding-inline:1px!important}
        main:has(#diagram) table th:first-child{width:16%!important}
        main:has(#diagram) table th:nth-child(5){white-space:nowrap!important;width:26%!important}`,
      'sm10-pmsm-drive':'main #values.readouts{column-gap:24px!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}',
      'sm11-v-curves':'main .results:has(#currentEquation){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important} main .results .readouts{width:100%!important} main .results #status{min-height:32px!important}',
      'sm13-mereni':'main #chooseMode.pair{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important} main #chooseMode.pair button{grid-area:auto!important;min-width:0!important;width:100%!important;padding-inline:1px!important} main #stationOverview{padding:1px!important}'
    };
    const branch='main .circuit-links .circuit-link{display:grid!important;grid-template-rows:minmax(3.6em,auto) minmax(52px,auto) minmax(4.5em,auto)!important;height:auto!important;align-items:center!important} main .circuit-links .link-heading{line-height:1.2!important;height:auto!important;white-space:normal!important}';
    style.textContent+='\n'+(fixes[id]||(/^tr0[45]-/.test(id)?branch:'')).replace(/main/g,':is(html[data-telefon],#tel#tel#tel) body main');
    doc.head.append(style);
    if(id==='tr03-schema'){
      const svg=doc.getElementById('diagram'),box=svg.parentElement,button=doc.createElement('button');
      button.type='button';button.textContent='Zvětšit schéma';button.setAttribute('aria-pressed','false');
      box.after(button);
      button.onclick=()=>{
        const zoom=button.getAttribute('aria-pressed')!=='true';
        box.style.setProperty('height',box.clientHeight+'px','important');
        box.style.setProperty('overflow','auto','important');
        svg.style.setProperty('min-width',zoom?'190%':'100%','important');
        button.textContent=zoom?'Celé schéma':'Zvětšit schéma';button.setAttribute('aria-pressed',String(zoom));
      };
    }
    if(id==='tr09-mereni'||id==='am06-mereni')pinReadingDialog(doc,frame);
    if(['tr09-mereni','am06-mereni','sm13-mereni','dc22-mereni','dc23-mereni'].includes(id))pinReadingDialog(doc,frame,'pointDetail');
    if(id==='sm12-synchronizing'){
      // Project KaTeX into the graph's true CSS coordinates on WebKit.
      const history=doc.getElementById('history'),phasors=doc.getElementById('phasors'),circuit=doc.getElementById('circuit'),machine=doc.getElementById('machine');
      if(history)window.phoneSvgLabels?.(history,11,true,false,12);
      if(phasors)window.phoneSvgLabels?.(phasors,10,true,true,13);
      if(circuit)window.phoneSvgLabels?.(circuit,10,true,false,13);
      if(machine)window.phoneSvgLabels?.(machine,10,true,false,13,true);
    }
    if(id==='sm01-princip'){
      for(const chart of doc.querySelectorAll('#characteristic,#timeTrace'))window.phoneSvgLabels?.(chart,0);
      const machine=doc.getElementById('machine');
      if(machine)window.phoneSvgLabels?.(machine,0,true,true);
    }
    if(['mag02-hystereze','mag03-hysterezni-ztraty','mag04-virive-proudy','em01-indukovane-napeti','sm09-pmsm-phasor'].includes(id)){
      for(const svg of doc.querySelectorAll('main svg:has(foreignObject)')){
        window.phoneSvgLabels?.(svg,id==='mag04-virive-proudy'&&svg.id==='section'?10:0);
      }
    }
    secondary(doc,id);
    if(id==='mag02-hystereze'){
      const count=doc.getElementById('contactCount');
      if(count?.parentElement?.classList.contains('pinreadout'))count.parentElement.replaceChildren('Počet poruch v blízkosti stěny ',count);
    }
    if(id==='em03-silove-ucinky')wireSettings(doc);
    if(id==='em01-pohybove-napeti'){
      const range=doc.getElementById('rod-position'),label=doc.getElementById('rod-position-label');
      if(range&&label){
        const out=doc.createElement('output');out.htmlFor.add(range.id);label.after(out);
        liveReading(doc,()=>reading(doc,out,range,'%'));
      }
    }
    const win=doc.defaultView;
    win.requestAnimationFrame(()=>win.dispatchEvent(new win.Event('resize')));
  };
})();

