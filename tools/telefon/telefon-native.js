/* Telefonní rozložení přímo vykreslovaných pokusů. Původní uzly, události a modely zůstávají živé. */
(() => {
  'use strict';
  const root=document.documentElement;
  const css=document.createElement('style');
  css.id='telefon-native-style';
  css.textContent=String.raw`
@media(max-width:600px){
 html.telefon #app#app .sp-transition .learning-controls>#sp-pause{inline-size:6.25em!important;flex:none!important}
 html.telefon #app#app .sp-transition .sp-scene-header{min-block-size:44px!important;align-content:start!important}
 html.telefon #app#app .sp-transition #sp-note{min-block-size:58px!important}
 html.telefon #app#app .sp-transition .learning-controls>label{flex:0 0 auto!important;width:auto!important;white-space:nowrap!important}
 html.telefon #app#app .sp-transition .sp-layout,
 html.telefon #app#app .sp-transition .sp-graphs{grid-template-columns:minmax(0,1fr);height:auto}
 html.telefon #app#app .sp-transition .sp-positions{display:flex;flex-wrap:wrap;margin-left:0}
 html.telefon #app#app .sp-transition :is(.sp-positions,.learning-controls){gap:5px}
 html.telefon #app#app .sp-transition .sp-scene{flex:none;height:62vw}
 html.telefon #app#app .sp-transition .sp-rod-open{height:220px;flex:none}
 html.telefon #app#app .sp-transition .sp-graphs svg{flex:none;height:160px}
 html.telefon #winding-field-view:has(.winding-slot-number:nth-child(33 of .winding-slot-number))
 .winding-slot-number:not(:nth-child(5n of .winding-slot-number),:nth-child(1 of .winding-slot-number)){display:none!important}
}
html.telefon #app#app:has(>.workspace:not(.imported-workspace)){
  grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important;
  height:auto!important;min-height:0!important;align-content:start!important;
}
html.telefon #app#app>.workspace:not(.imported-workspace){
  --lesson-screen-growth:1!important;--module-scene-scale:1!important;
  --native-viewport-height:auto!important;--native-height:auto!important;
  width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important;
  height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;
  padding:0!important;zoom:1!important;transform:none!important;overflow:visible!important;
  display:flex!important;flex-direction:column!important;gap:6px!important;align-items:stretch!important;
  font-size:14px!important;
  & > * {min-width:0!important;max-width:100%!important;box-sizing:border-box;flex:0 0 auto!important;grid-area:auto!important}
  & [hidden],& :is(.learning-lead,.learning-note,.energy-caption,.dc-intro,.dc-bottom,.dc-controls-note,.compose-note,.sk-phasor-panel>p,.sk-wave-panel p,#pole-info,.cm-cause,.cm-story,.dd-feedback,.dd-support,.op-insight,.statusline){display:none!important}
  & :is(button,select,summary,input[type=number],input[type=text]){font-size:14px!important;min-height:34px!important;line-height:1.24!important;white-space:normal!important;min-width:0;max-width:100%;padding:5px 8px!important;box-sizing:border-box}
  & select{flex:1 1 36%;min-width:0!important;max-width:100%!important}
  & :is(label,.control,.check,.dc-field-control) {font-size:14px!important;line-height:1.25!important;white-space:normal!important;min-width:0!important}
  & input[type=range]{margin:0!important;min-width:0!important;max-width:100%!important;min-height:28px!important;touch-action:pan-y;flex:1 1 0;accent-color:#007e6c}
  /* The same surface offers horizontal rotor gestures and vertical page scroll. */
  & :is(.dc-rotor-hit,#simple-scene,#arm-scene,#dc-scene,#dd-plot){touch-action:pan-y!important}
  & input[type=checkbox]{flex:none;width:17px!important;height:17px!important;margin:3px;accent-color:#007e6c}
  & :is(.check,.dc-field-control){display:flex;align-items:center;min-height:31px;gap:4px!important}
  & output{font-size:14px!important;min-width:0!important;max-width:100%;height:auto!important;font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1.35!important;color:#006e60;font-weight:600;flex:0 0 auto!important}
  & :is(.controls,.dc-controls,.cm-controls,.bc-controls,.wc-controls,.learning-controls,.learning-presets,.compose-toolbar,.compose-controls,.dd-controls,.rf-transport,.rf-primary,.motor-control-row,.lesson-control-group,.beta-control,.sk-cancel-tools,.dc-transport,.learning-tabs,.arm-presets,.dc-panel-heading,.dd-methods,.cm-tabs,.cm-legend,.cm-modes,.dc-chart-legend,.dd-legend,.bc-state-readout,.metric-checks,.energy-graph-legend,.treegrid){
    display:flex!important;flex-wrap:wrap!important;gap:4px 8px!important;height:auto!important;min-height:0!important;max-height:none!important;min-width:0!important;width:100%!important;max-width:100%!important;
    align-items:center!important;justify-content:flex-start!important;box-sizing:border-box;overflow:visible!important;position:relative!important;grid-area:auto!important;margin:0!important;
  }
  & :is(.controls,.dc-controls,.cm-controls,.bc-controls,.wc-controls,.learning-controls,.learning-presets,.compose-toolbar,.compose-controls,.metric-picker){padding:6px 8px!important;border-radius:10px!important;background:#fff;border:1px solid #d6e4de}
  & :is(.lesson-control-group,.motor-control-row,.rf-transport,.rf-primary){padding:0!important;flex-basis:100%!important}
  & .control{display:flex!important;flex:1 1 100%!important;gap:6px!important;align-items:center!important;margin:0!important;padding:0!important;max-width:100%!important;min-height:32px!important;height:auto!important}
  & .control>label{flex:0 1 auto!important;max-width:58%}
  & .control>:is(input[type=range],.parameter-slider,.motor-number-slider){display:flex;align-items:center;gap:6px!important;flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:100%!important;margin:0!important}
  & .control input[type=range]{width:100%!important}
  & .rf-primary .control:has(.rf-phase-count){flex-direction:row!important;width:100%!important}
  & .rf-primary .control>label[for=phase-count-range]{flex:0 0 auto!important;white-space:nowrap!important}
  & .rf-primary .rf-phase-count{flex:1 1 0;width:auto}
  & .parameter-slider>output{inline-size:3.4ch;text-align:end}
  & .control:has(>input[type=range])>output{inline-size:6.5ch;text-align:end}
  & .control:has(:is(#harmonicShift,#harmonicAmp,#grade))>output{inline-size:8ch}
  & #pitchReadout{min-inline-size:13em!important}
  & #pitchSigned{inline-size:13em!important;flex:none!important}
  & :is(#play,#bc-play,#ee-pause){min-inline-size:7.4em!important}
  & #phase-count-value{inline-size:4.7ch;text-align:end}
  &.rf-workspace .rf-primary .control:has(#nu){width:100%!important;flex-direction:row!important}
  &.rf-workspace .rf-primary #nu{flex:1;min-width:0}
  &.rf-workspace .rf-editor-heading{height:34px!important}
  &.rf-workspace .rf-page:not([hidden]){display:block!important;flex:0 0 8.6em!important;inline-size:8.6em!important;min-height:32px!important}
  &.rf-workspace .rf-phase{grid-template-columns:5.4em 1.2em minmax(0,1fr) 4.2em!important}
  &.rf-workspace .rf-editors [data-rf-offpage]{display:none!important}
  &[data-module="04-cinitel"] #timeValue{inline-size:13ch!important}
  &[data-module="01-drazky"] .plotlegend:has(.phase-legend){height:5.1em!important;min-height:5.1em!important;gap:1px 5px!important;align-content:center!important}
  &[data-module="01-drazky"] .phase-legend{display:contents!important}
  & .control:has(#pitch){display:grid!important;grid-template-columns:minmax(0,1fr) max-content!important}
  & .control:has(#pitch)>label{max-width:100%!important}
  & .control #pitch{grid-area:2/1/3/-1}
  & .control #pitchValue{grid-area:1/2;width:auto!important;text-align:right}
  & .control:has(>#tempo){flex:1 1 155px!important}
  & :is(.beta-control,.beta-fine){width:100%!important;flex-wrap:wrap;min-width:0!important}
  & .beta-fine{display:flex;gap:5px;align-items:center}
  & :is(.tree,.metric-picker){flex:1 0 100%;height:auto!important;max-width:100%;min-width:0;box-sizing:border-box}
  & .tree>div{display:flex;flex-wrap:wrap}
  & .metric-picker{margin:0!important}
  & .gridplots:not(.maximized),& :is(.learning-grid,.energy-grid,.dc-visual-grid,.dc-charts,.dd-layout,.wc-main,.cm-main,.bc-layout,.bc-right,.bc-wave-row,.dc-layer-controls,.arm-options,.compose-current-card,.rf-editors,.rf-phases,.rf-harmonics,.sk-scene-footer,.wc-readouts){
    display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:none!important;grid-auto-rows:auto!important;
    gap:6px!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;box-sizing:border-box!important;min-width:0!important;overflow:visible!important;align-items:stretch!important;
    margin:0!important;position:relative!important;inset:auto!important;flex:none!important;
  }
  & :is(.gridplots,.learning-grid,.energy-grid,.dc-visual-grid,.dc-charts,.dd-layout,.wc-main,.cm-main,.bc-layout,.bc-right,.bc-wave-row,.sk-scene-footer,.wc-readouts)>*{grid-area:auto!important;min-width:0!important;max-width:100%!important}
  & :is(.learning-panel,.plotcard){display:flex;flex-direction:column;min-width:0!important;min-height:0!important;max-height:none!important;max-width:100%!important;height:auto!important;padding:6px!important;box-sizing:border-box;gap:4px!important}
  & :is(.learning-panel,.plotcard) h2{margin:0!important;white-space:normal!important;line-height:1.25!important;font-size:15px!important;min-width:0}
  & .plothead{flex-wrap:wrap!important;align-items:center;min-height:28px!important;height:auto!important;padding:0!important;gap:3px 6px!important}
  & .plothead h2{flex:1 1 65%}
  & .plothead button{font-size:13px!important;min-height:30px!important;min-width:30px;height:auto!important}
  & :is(.plotlegend,.plotlegend>span:not(.pl-typeset),.dc-chart-legend,.dc-chart-legend>span,.dd-legend>span){font-size:13px!important;flex-wrap:wrap!important;line-height:1.25!important;min-height:0!important;height:auto!important;max-height:none!important;padding:0!important;gap:4px 9px!important;white-space:normal!important;box-sizing:border-box}
  & .plotlegend{display:flex!important;overflow:visible!important}
  & .plotlegend:empty{display:none!important}
  & .plotlegend>span:has(>b){display:contents!important}
  & .plotlegend b{font-size:13px!important;white-space:normal!important}
  & .canvaswrap,& .energy-chart{position:relative!important;width:100%!important;height:clamp(236px,72vw,375px)!important;min-height:0!important;flex:none!important;min-width:0!important;margin:0!important}
  & :is(.winding-overview,.harmonic-motion,.induction-faithful)>.plotcard:first-child .canvaswrap,&.rf-workspace .plotcard:first-child .canvaswrap{height:clamp(304px,94vw,480px)!important}
  /* Shared strip stays above the plot. Additional settings follow it in reading order. */
  &:has(>.gridplots.transformer){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)!important;grid-template-rows:auto auto auto!important;gap:6px!important;align-items:center!important}
  & .lesson-control-strip:has(#conversionControls){display:contents!important}
  & .lesson-control-strip:has(#conversionControls) button:is(#tab1,#tab2){grid-row:1!important;width:100%!important}
  & .lesson-control-strip:has(#conversionControls)>.control{grid-area:2/1/3/-1!important;padding-inline:7px!important}
  &>.gridplots.transformer{grid-area:3/1/4/-1!important}
  & #conversionControls:not([hidden]){grid-area:4/1/5/-1!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:auto!important;gap:6px!important;padding:8px!important;align-items:center!important;background:var(--panel,#fff)!important;border:1px solid #d5e4df!important;border-radius:10px!important}
  & #conversionControls>.control:first-child,#conversionControls>.control:last-child{grid-column:1/-1!important}
  & #conversionControls>.control:has(input[type=range]){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:2px!important;height:auto!important}
  & #conversionControls>.control>input[type=range]{width:100%!important;flex:auto!important}
  & .gridplots.transformer .plothead{display:grid!important;grid-template-columns:1fr max-content!important;grid-template-rows:23px 31px!important;gap:0 6px!important}
  & .gridplots.transformer .plothead>button{grid-area:1/2/3/3!important}
  & .gridplots.transformer .plothead>#plot0-title{grid-area:1/1!important}
  & .gridplots.transformer .plothead>.inrush-current-fit{grid-area:2/1!important}
  & .gridplots.transformer .canvaswrap{height:clamp(456px,128vw,568px)!important}
  & :is(.canvaswrap,.energy-chart)>canvas{display:block;position:absolute!important;inset:0!important;height:100%!important;min-width:0!important;min-height:0!important;width:100%!important;max-width:100%!important}
  & :is(.dc-controls,.wc-controls,.cm-controls,.bc-controls,.dd-controls,.learning-controls,.compose-toolbar)>label:has(input[type=range]),& .sk-live-pitch{
    display:grid!important;grid-template-columns:minmax(0,1fr) max-content!important;flex:1 1 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;margin:0!important;gap:0 8px!important;align-items:center!important;
  }
  & label>input[type=range]{width:100%!important;grid-column:1/-1!important}
  & .dd-controls>label>span{display:flex;justify-content:space-between;align-items:center;gap:6px;grid-column:1/-1;min-width:0}
  & :is(.dd-controls,.dc-controls,.cm-controls,.wc-controls,.bc-controls,.learning-controls)>label>output{grid-column:2;grid-row:1}
  & :is(.dc-layer-controls,.arm-options,.learning-stats,.compose-series-toggles){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;max-width:100%!important}
  & :is(.dc-layer-controls,.arm-options){flex:1 1 100%}
  & :is(.dc-workspace,.learning-workspace) :is(.learning-panel>svg,.sk-wave-panel>svg),&.learning-workspace :is(.learning-panel>svg,.sk-wave-panel>svg){
    width:100%!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;flex:none!important;display:block;box-sizing:border-box!important;
  }
  & .dc-chart-panel{display:flex!important;flex-direction:column!important;align-items:stretch!important}
  & .dc-chart-panel svg{height:auto!important;min-height:0!important;max-width:100%!important;width:100%!important;flex:none!important}
  &.dc-bldc-position .dc-charts{order:-1}
  &.dc-bldc-position .dc-chart-panel svg{height:clamp(204px,56vw,260px)!important}
  & .learning-stat{min-width:0;box-sizing:border-box;padding:5px!important}
  & .learning-stat>span{font-size:13px!important;white-space:normal!important}
  & .learning-stat>strong{font-size:15px!important;white-space:nowrap}
  & .sk-settings{width:100%;max-width:100%}
  & .sk-settings[open]>*:not(summary){position:static!important;width:100%!important;max-width:100%!important;box-sizing:border-box}
  & .sk-cancel-bottom>label{display:flex;gap:6px;align-items:center;text-align:center;white-space:normal}
  & .sk-cancel-bottom input{flex:1 1 30%!important;min-width:64px!important}
  & .sk-cancel-tools>*,& .sk-cancel{min-width:0!important;height:auto!important}
  & :is(.sk-wave-panel,.sk-vector-results,.dc-panel-heading,.wc-explain,.cm-equations,.compose-series-toggles){width:100%;max-width:100%;min-width:0!important;min-height:0!important;height:auto!important;box-sizing:border-box}
  & [data-phone-options]{appearance:none;background:#eef7f4;color:#006956;border:1px solid #b9d8cf;font-weight:600;font-size:13px!important;min-height:33px!important;border-radius:7px;flex:1 0 100%;width:100%}
  & .control{flex-direction:row!important;justify-content:flex-start!important}
  & .control::after{display:none!important}
  & .motor-number-slider input[type=number]{flex:0 0 64px!important;width:64px!important;padding-inline:4px!important}
  & .motor-secondary>.control:has(#n){flex:1 1 58%!important}
  & #speedReadout{width:auto!important;margin:0!important}
  & #cm-overlap,& .cm-equations{flex-wrap:wrap!important;gap:3px 8px!important;white-space:normal!important;max-width:100%!important}
  & .cm-amount-help{position:static!important;width:100%!important;max-width:100%!important}
  & .cm-graph-tabs>button{flex:1 1 0!important;min-width:0!important;padding-inline:3px!important;font-size:13px!important}
  &[data-module="06-casoprostor"] .branches button[id^="branch-"]{min-block-size:3.6em!important}
  &.rf-workspace .plotcard .plotlegend:has(#pole-legend){height:60px!important;min-height:60px!important;align-content:center!important;row-gap:0!important}
  &[data-module="12-krok"] .plotcard .plotlegend:has(#pitchLegend2){min-height:145px!important;align-content:start!important}
  &[data-module="12-krok"] #pitchLegend2>b{order:5!important}
  &.rf-workspace .plotcard:has(#plot2) .canvaswrap{height:clamp(170px,48vw,290px)!important}
  & .sk-settings{inset:auto!important;position:static!important;box-sizing:border-box!important;width:100%!important;height:auto!important;max-height:none!important;margin:0!important}
  & .sk-settings>.learning-controls{flex-wrap:wrap!important}
  & #sk-demo-blend{flex:1 1 70px!important;min-width:55px!important}
  & .sk-cancel-bottom>label{font-size:13px!important;gap:4px!important}
  & [data-phone-value]{flex-shrink:0;white-space:nowrap;font-size:14px!important;font-variant-numeric:tabular-nums}
  & .learning-table~p{display:none!important}
  & .plotcard>.plotlegend>span:not([id]):not([class]):not(:has(*)){display:none!important}
  & #dd-envelope foreignObject>div,& #dd-plot foreignObject>div{font-size:21px!important}
  & #compose-scene foreignObject>div{font-size:23px!important}
  & #compose-scene foreignObject[width="65"]>div{font-size:26px!important}
  & .compose-detail-panel{position:static!important;width:100%!important;max-width:100%;padding:6px;box-shadow:none;box-sizing:border-box}
  & .compose-detail-panel>svg{height:auto!important;max-width:100%}
  & #compose-detail-scene foreignObject[width="67"]{transform:translate(6px,-33px)}
  & .wc-parameters{font-size:13px!important}
  & .dc-chart-legend{min-height:0!important;flex-wrap:wrap!important;gap:4px 10px!important}
  &.dc-drive .dd-chart-heading{display:flex;flex-wrap:wrap}
  & [data-phone-split]{display:flex;gap:4px;align-items:center;width:100%;margin:auto}
  & [data-phone-split]>svg{display:block;width:100%;min-width:0;max-width:100%;height:auto;flex:1 1 0;overflow:hidden}
  & [data-phone-split="before"]{order:-1}
}
html.telefon #app#app#app>.workspace:not(.imported-workspace) [hidden],
html.telefon #app#app#app>.workspace:not(.imported-workspace):not([data-phone-open]) [data-phone-extra]{display:none!important}
html.telefon #app#app details.dc-compact-options:not([open]) .dc-compact-options-body{display:none!important}
html.telefon #app#app details.dc-compact-options[open]{display:block!important;position:static!important;inset:auto!important;flex:1 1 100%!important;width:100%!important;min-width:0!important;max-height:none!important;height:auto!important;box-sizing:border-box}
html.telefon #app#app details.dc-compact-options[open] .dc-compact-options-body{position:static!important;display:flex!important;flex-wrap:wrap!important;gap:6px;max-width:100%!important;width:100%!important;box-sizing:border-box;padding:6px!important;box-shadow:none!important}
html.telefon #app#app details.dc-compact-options :is(.dd-advanced-controls,.compose-options,.dd-toolbar){display:flex!important;flex-wrap:wrap!important;gap:5px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;padding:0!important;box-sizing:border-box}
html.telefon #app#app details.dc-compact-options :is(label,button,select){min-width:0!important;max-width:100%!important;box-sizing:border-box;font-size:14px!important;white-space:normal!important;}
html.telefon #app#app details.dc-compact-options .dd-advanced-controls>label{flex:1 0 100%!important;display:flex!important;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px}
html.telefon #app#app details.dc-compact-options .dd-advanced-controls>label>span{display:flex;justify-content:space-between;width:100%}
html.telefon #app#app details.dc-compact-options .dd-advanced-controls input[type=range]{width:100%!important;min-width:0;min-height:28px}
html.telefon #app#app details.dc-compact-options .compose-options label{display:flex!important;align-items:center;gap:3px;min-height:30px}
html:not(.telefon) :is([data-phone-options],[data-phone-split],[data-phone-value]){display:none!important}
`;
  document.head.append(css);
  // Keep compact settings in the document flow. The desktop handler otherwise
  // creates an absolute overlay as tall as every stacked graph combined.
  document.addEventListener('click',event=>{
    if(root.classList.contains('telefon')&&event.target.closest?.('#app :is(details.sk-settings,details.dc-compact-options)>summary'))event.stopPropagation();
  },true);

  // The main task remains available even when extra controls are collapsed.
  const extras={
    '01-drazky':'.lesson-control-group:nth-child(2),.lesson-control-group:nth-child(3)>.control:not(.time)',
    '03-pohyb':'.controls>.control:has(#orders),.controls>.check',
    '06-casoprostor':'.treegrid,.controls>.check:has(#camera),.control:has(#pair,#stage,#mix),.check:has(#on)',
    '07-vinuti':'.controls>.check,.controls>.control:has(#max,#h,#layers),#fullPitch',
    '08-vozidla':'.control:has(#cr,#area,#cd,#temp,#metric)',
    '10-asynchronni':'.motor-primary>.control:not(:has(#load,#representation,#f)),.motor-secondary>button,.metric-picker',
    '12-krok':'.control:has(#orders),#pitch45,#pitch56,#pitch67,#cancelOrder,#viewPitch',
    'tocive-pole':'.rf-editors,.rf-primary>.check,.rf-primary>.control:has(#nu)',
    'dc01-princip':'.dc-layer-controls,.dc-controls>label:has(#dc-inertia)',
    'dc02-kotva':'.arm-options,.arm-controls>label:has(#arm-selected,#arm-flux)',
    'dc18-dve-pole':'.dc-layer-controls'
  };
  // Extra views reuse the original drawing so animations and values stay in sync.
  // The draggable part keeps its own SVG, coordinate system and event handlers.
  const views={
    'dc01-princip':['dc-scene','0 0 900 570','0 0 585 568',['590 19 310 242','590 269 310 302']],
    'dc02-kotva':['arm-scene','0 0 900 615','0 0 585 615',['596 20 304 245','596 268 304 265']],
    'dc18-dve-pole':['simple-scene','0 0 990 585','25 0 605 575',['625 30 365 305','625 340 365 212']],
    'dc19-vinuti-komutace':['wc-scene','0 0 1000 580','0 0 520 580',['530 0 470 552']],
    'dc17-rozvinuti':['compose-scene','0 0 1460 680','541 0 919 680',['0 0 541 680'],'before']
  };
  const ns='http://www.w3.org/2000/svg';
  const splits=new WeakMap();
  function splitScene(ws,id){
    if(!views[id])return;
    const [name,base,focus,parts,order='after']=views[id],svg=ws.querySelector('#'+name);
    if(!svg||splits.has(svg))return;
    const strip=document.createElement('div'),target='phone-view-'+name;
    strip.dataset.phoneSplit=order;
    for(const box of parts){
      const view=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
      view.setAttribute('viewBox',box);
      view.setAttribute('aria-hidden','true');
      use.setAttribute('href','#'+target);
      view.append(use);strip.append(view);
    }
    svg.after(strip);
    const layout=()=>{
      const current=svg.getAttribute('viewBox');
      if(!root.classList.contains('telefon')||current!==base&&current!==focus){
        if(current===focus)svg.setAttribute('viewBox',base);
        strip.hidden=true;
        return;
      }
      if(!svg.firstElementChild)return;
      if(svg.firstElementChild.id===target){
        if(current!==focus)svg.setAttribute('viewBox',focus);
        strip.hidden=false;
        return;
      }
      const group=document.createElementNS(ns,'g');
      group.id=target;
      while(svg.firstChild)group.append(svg.firstChild);
      svg.append(group);
      // The SVG use shadow tree omits foreignObject. Reuse its live KaTeX
      // annotations explicitly, retaining rotating and translated coordinates.
      for(const view of strip.children){
        const box=view.viewBox.baseVal;
        const labels=document.createElementNS(ns,'g');
        for(const node of group.querySelectorAll('foreignObject')){
          let placement='';
          for(let parent=node.parentElement;parent!==group;parent=parent.parentElement){
            if(parent.hasAttribute('transform'))placement=parent.getAttribute('transform')+' '+placement;
          }
          const x=node.x.baseVal.value+node.width.baseVal.value/2,y=node.y.baseVal.value+node.height.baseVal.value/2;
          if(!placement&&(x<box.x||x>box.x+box.width||y<box.y||y>box.y+box.height))continue;
          const label=node.cloneNode(true);
          if(placement)label.setAttribute('transform',placement);
          labels.append(label);
        }
        if(view.lastElementChild.localName==='g')view.lastElementChild.remove();
        view.append(labels);
      }
      svg.setAttribute('viewBox',focus);
      strip.hidden=false;
    };
    const observer=new MutationObserver(layout);
    observer.observe(svg,{childList:true});
    splits.set(svg,layout);layout();
  }
  function allowVerticalSwipe(ws){
    for(const surface of ws.querySelectorAll('#simple-scene,#arm-scene,#dc-scene,#dd-plot')){
      if(!surface.onpointerdown)continue;
      let touchStart=null;
      const mobileTouch=e=>root.classList.contains('telefon')&&e.pointerType==='touch';
      surface.addEventListener('pointerdown',e=>{
        if(!mobileTouch(e)||!e.isPrimary)return;
        touchStart=e;
        e.stopImmediatePropagation();
      },true);
      surface.addEventListener('pointermove',e=>{
        if(!touchStart||e.pointerId!==touchStart.pointerId)return;
        const dx=Math.abs(e.clientX-touchStart.clientX),dy=Math.abs(e.clientY-touchStart.clientY);
        if(surface.id!=='dd-plot'&&dx>=8&&dx>1.3*dy){
          const start=touchStart;touchStart=null;
          surface.onpointerdown?.(start);
        }else if(dy>=8&&dy>dx){
          touchStart=null;
        }
      },true);
      surface.addEventListener('pointerup',e=>{
        if(!touchStart||e.pointerId!==touchStart.pointerId)return;
        const start=touchStart;touchStart=null;
        if(surface.id==='dd-plot'&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<8)surface.onpointerdown?.(e);
      },true);
      surface.addEventListener('pointercancel',()=>{touchStart=null},true);
    }
  }
  // Keep the entire winding, but do not print adjacent slot numbers on top
  // of one another. Coordinates here are in CSS pixels, independent of DPR.
  const lastSlot=new WeakMap();
  const canvasText=Lab.text;
  function phoneText(p,x,y,text,color,align,font){
    const id=location.hash;
    if(id==='#08-vozidla'&&typeof text==='string'&&text.includes('měřítko šipek je při změně sklonu'))text=text.split(' · ')[0];
    if(Number.isInteger(text)&&((id==='#05-drazkove'&&p.c.canvas.id==='plot0'&&font===9)||(id==='#07-vinuti'&&p.c.canvas.id==='plot1'&&font===8))){
      const current=p.X(x),last=lastSlot.get(p);
      if(current>last&&current-last<21)return;
      lastSlot.set(p,current);
      font=10;
      y+=6/(p.Y(1)-p.Y(0));
    }
    return canvasText(p,x,y,text,color,align,font);
  }
  function updateText(){
    if(root.classList.contains('telefon')&&Lab.text===canvasText)Lab.text=phoneText;
    if(!root.classList.contains('telefon')&&Lab.text===phoneText)Lab.text=canvasText;
  }
  updateText();
  // Two controls are rendered without a number by their desktop lessons.
  function addReading(ws,id){
    const e=ws.querySelector('#grade,#sk-demo-blend');
    if(!e)return;
    const out=document.createElement('output'),fraction=e.id==='sk-demo-blend';
    out.setAttribute('for',e.id);out.setAttribute('data-phone-value','');e.after(out);
    let last;
    function update(){
      const v=fraction?Math.round(+e.value*100):+e.value;
      if(v===last)return;
      last=v;const val=v.toLocaleString('cs-CZ',{maximumFractionDigits:2});
      if(window.katex)window.katex.render(val.replace(',','{,}')+'\\,\\%',out,{throwOnError:false,displayMode:false});
      else out.textContent=val+' %';
      e.setAttribute('aria-valuetext',val+' %');
    }
    update();
    e.addEventListener('input',update);ws.addEventListener('click',()=>requestAnimationFrame(update));
    if(fraction)new MutationObserver(update).observe(ws.querySelector('#sk-geometry'),{childList:true});
  }
  window.telefonNativeFit=ws=>{
    if(!root.classList.contains('telefon')||!ws?.matches('.workspace:not(.imported-workspace)'))return false;
    const id=location.hash.slice(1);
    for(const key of ['zoom','width','min-width','max-width','height','--native-compact-width','--native-viewport-height'])ws.style.removeProperty(key);
    if(ws.dataset.phoneLayout===id)return true;
    ws.dataset.phoneLayout=id;
    splitScene(ws,id);
    if(/^dc\d/.test(id)){
      allowVerticalSwipe(ws);
      requestAnimationFrame(()=>{
        for(const svg of ws.querySelectorAll('svg:has(foreignObject)')){
          if(!svg.ownerSVGElement)window.phoneSvgLabels?.(svg,0);
        }
      });
    }
    addReading(ws,id);
    if(id==='tocive-pole')ws.querySelector('.plotcard:has(#plot2)')?.setAttribute('data-compact-frame','true');
    if(id==='dc17-rozvinuti'){
      const detail=ws.querySelector('#compose-detail-panel');
      document.getElementById('compose-detail')?.addEventListener('click',()=>requestAnimationFrame(()=>{
        if(root.classList.contains('telefon')&&detail&&!detail.hidden)detail.scrollIntoView({block:'center'});
      }));
    }
    const controls=ws.querySelector(':scope > .controls,:scope > .dc-controls');
    if(controls&&extras[id]){
      const nodes=ws.querySelectorAll(extras[id]);
      if(nodes.length){
        for(const el of nodes)el.setAttribute('data-phone-extra','');
        const toggle=document.createElement('button');toggle.type='button';toggle.dataset.phoneOptions='';
        function update(){const opened=ws.hasAttribute('data-phone-open');toggle.setAttribute('aria-expanded',String(opened));toggle.textContent=opened?'Méně nastavení  ▴':'Další nastavení  ▾';}
        update();
        toggle.addEventListener('click',()=>{ws.toggleAttribute('data-phone-open');update();requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));});
        controls.append(toggle);
      }
    }
    requestAnimationFrame(()=>{if(ws.isConnected)window.dispatchEvent(new Event('resize'));});
    return true;
  };
  new MutationObserver(()=>{
    updateText();
    const ws=document.querySelector('#app>.workspace[data-phone-layout]');
    if(!ws)return;
    const svg=ws.querySelector('#simple-scene,#arm-scene,#dc-scene,#wc-scene,#compose-scene');
    if(svg)splits.get(svg)?.();
    const compact=ws.querySelector('.rf-workspace .plotcard:has(#plot2)');
    if(compact)compact.toggleAttribute('data-compact-frame',root.classList.contains('telefon'));
  }).observe(root,{attributes:true,attributeFilter:['class']});
  if(root.classList.contains('telefon'))window.fitWindingModule?.();
})();

