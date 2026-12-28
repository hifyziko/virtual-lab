/* Screen roles for the lesson shell and its same-origin lesson frames.
   Coordinates, material colours and animation time are owned by the renderer. */
(()=>{
 'use strict';
 if(window.HiFyzikoGraphics)return;
 const tokens=window.HiFyzikoTokens,{spec,scale,screen}=tokens;
 // Return actual pixel gain through the parent iframe(s), including CSS zoom.
 function frameScale(win){
  let z=1;
  try{while(win&&win!==win.parent){
   const f=win.frameElement;if(!f||!f.offsetWidth)break;
   z*=f.getBoundingClientRect().width/f.offsetWidth;win=win.parent;
  }}catch{}
  return z||1;
 }
 function density(el){
  const b=el.getBoundingClientRect(),win=el.ownerDocument.defaultView;
  const gain=Math.max(b.width/(el.clientWidth||1),b.height/(el.clientHeight||1),1);
  return Math.min(spec.maxDpr,Math.max(1,gain*frameScale(win))*(win.devicePixelRatio||1));
 }
 const chart=/chart|plot|history|wave|scope|spectrum|trace|curve|characteristic|graph|crossPlot|envelope|profile|^map$|^signal$|^power$/i;
 const uiCSS=String.raw`
 :where(.workspace,main) :where(output,.values,.readout,.results,.legend,.plotlegend,.scope-label-layer,td,th,svg text){
  font-variant-numeric:tabular-nums;
 }
 :where(.workspace,main) :where(button,select,input,output,summary){box-sizing:border-box}
 :where(.workspace,main) :where(button,select,summary):focus-visible{outline:2px solid currentColor;outline-offset:2px}
 :where(.workspace,main) :where(.controls,.actions,.machine-controls,.learning-controls,.experiment-controls) :is(button,select){
  font-family:var(--hf-family);font-variant-numeric:tabular-nums;
 }
 :where(.workspace,main) :is(.legend,.plotlegend,.graph-legend,.chart-legend,.plot-legend,.scope-legend){
  font-family:var(--hf-family);align-items:center;row-gap:var(--hf-legendGap);
 }
`;
 const css=uiCSS+String.raw`
 svg[data-lab-ink] text:not(.switching-row-label){font-family:var(--hf-family)}
 svg[data-lab-ink] :where(.trace,.curve,.wave,.signal,.waveform,.plot-line,.series,.vector,.phasor){stroke-linejoin:round}
 svg[data-lab-ink=plot]:not([data-hf-plot]) :is(path,polyline):is(.curve,.waveform,.trace,.plot-line,.series){stroke-width:var(--ink-curve);stroke-linecap:round}
 svg[data-lab-ink=plot] :is(line,path).grid:not(.zero-line){stroke-width:var(--ink-grid)}
 svg[data-lab-ink=plot] :is(line,path):is(.axis,.zero-line){stroke-width:var(--ink-zero)}
 svg[data-lab-ink=plot] :is(.ticks,.grid,.tick,.scale) text,
 svg[data-lab-ink=plot] text:is(.tick,.scope-tick,.tick-label,.axis-tick){font-size:var(--ink-tick)!important}
 svg[data-lab-ink=plot] text:is(.axis-title,.axis-label){font-size:var(--ink-axis)!important}
 svg#plot[data-lab-ink] #ticklabels text{font-size:var(--ink-tick)!important}
 main[data-foundation-module="mag02-hystereze"] svg#plot[data-lab-ink] .pl-svg-math>div{font-size:var(--ink-axis)!important}
 html:not([data-laptop-frame]) main[data-foundation-module="mag02-hystereze"] svg#plot #ticklabels text[data-horizontal-tick]{transform:translateY(9px)}
 svg[data-lab-ink] .switching-row-label{font-size:var(--ink-row)!important}
 svg[data-lab-ink] .switching-row-label tspan{font-size:.73em!important}
 svg[data-lab-ink] .winding-slot-number{font-size:var(--ink-slot)!important;font-variant-numeric:tabular-nums}
 svg[data-lab-ink] .drive-marker text{font-size:clamp(11px,var(--ink-dense),16px)!important}
 svg[data-lab-ink] .drive-marker circle{r:clamp(14px,calc(var(--ink-dense) * 1.16),19px)}
 svg#bc-machine[data-lab-ink]>text,svg#bc-bridge[data-lab-ink]>text{font-size:var(--ink-bldc)!important}
 svg#bc-wave[data-lab-ink]>text{font-size:var(--ink-dense)!important}
 svg#bc-diagram[data-lab-ink] foreignObject .katex{font-size:var(--ink-gate)!important}
 svg[data-lab-ink] .domainState{font-size:var(--ink-dense)!important}
 svg[data-lab-ink] .domainState .katex{font-size:1em!important}
 svg[data-lab-ink]:is(#chartI,#chartU,#currentPlot,#voltagePlot) .pl-svg-math>div,
 svg[data-lab-ink]:is(#history,#plot,#current,#pqPlot,#waveform,#field,#coolCurve,#characteristic,#timeTrace,#power,#sample,#zoom,#bc-wave):not([data-hf-plot])>text,
 svg[data-lab-ink]:is(#history,#plot,#current,#pqPlot,#chart,#waveform,#coolCurve,#characteristic,#timeTrace,#power):not([data-hf-plot]) .math-label .katex,
 svg[data-lab-ink] .chart-empty text{font-size:var(--ink-chart)!important}
 svg[data-lab-ink]:is(#phasors,#history):not([data-hf-plot]) foreignObject>div>.katex{font-size:var(--ink-dense)!important}
 svg[data-lab-ink=plot] :is(.axis-label,.chart-label,.tick-label,.scope-tick){font-variant-numeric:tabular-nums}
/* Sizes are CSS pixels on screen, converted once per scene resize. */
 svg[data-lab-ink] [data-ink="body"],svg[data-lab-ink] [data-ink="body"] .katex,
 svg[data-lab-ink] #domainState,svg[data-lab-ink] #domainState .katex,
 #coilPhasorAngle .katex,
 .tr05-results #modelReadouts>div>div:first-child,.schema-summary .card>.small,
 main[data-transformer-lesson^=tr06] :is(.small,.rowhead output,#hvState,#lvState),
 .sk-settings .learning-stat :is(span,strong):not(.katex *),
 #harmonic-editor th .pl-typeset,.wow-scene .wow-scene-caption,.physics-area-link .eyebrow{
  font-size:var(--ink-body)!important;
 }
 #mechanism #domainState{line-height:1.15}
 #harmonic-editor th .katex,main[data-transformer-lesson^=tr06] .small .katex{font-size:1em!important}
 svg[data-lab-ink] [data-ink="gauge"],svg[data-lab-ink] .auxiliary-label,
 #protocol .meterBox svg[data-lab-ink] text,
 #protocol svg[id$=Face] text{
  font-size:clamp(10px,var(--ink-gauge),22px)!important;
 }
 #board svg[id$=Face] text{font-size:19px!important}
 svg[data-lab-ink] .drive-marker text{font-size:clamp(12px,var(--ink-gauge),25px)!important;dominant-baseline:central;transform:translateY(-4px)}
 svg[data-lab-ink] .drive-marker circle{r:clamp(14px,calc(var(--ink-gauge) * 1.08),26px)}
 svg[data-lab-ink] text[data-ink="rotor-caption"]{font-size:clamp(11px,var(--ink-body),24px)!important}
 svg[data-lab-ink] :is(.drive-marker+text, text[data-ink="rotor-caption"]){font-weight:var(--hf-action)}
 svg[data-lab-ink] svg.rotor-inset text[font-weight="800"]{font-size:clamp(26px,calc(var(--ink-gauge)*4.08),54px)!important}
 svg[data-lab-ink] svg.rotor-inset circle[fill="#ffffff"]{r:clamp(18px,calc(var(--ink-gauge)*2.5),32px)}
 svg[data-lab-ink] text[style*="fill:#976318"][font-weight="600"],
 svg[data-lab-ink] foreignObject:is([aria-label="S"],[aria-label="J"],[aria-label="Bₛ"]) .katex{
  font-size:clamp(12px,var(--ink-gauge),22px)!important;
 }
 svg[data-lab-ink] circle[fill="#fffaf0"][r="10"]{r:clamp(10px,calc(var(--ink-gauge)*.8),18px)}
 svg[data-lab-ink] .realistic-machine text[style*="fill:white"],
 svg[data-lab-ink] .realistic-machine text[data-ink="relative-field"],
 #machine:has(.realistic-machine) foreignObject .katex,#relativeMachine:has(.realistic-machine) foreignObject .katex,
 #torquePlot .plot-math .katex,#poleResponse>text,#poleResponse foreignObject .katex,
 #concept #skinScene text,#circuit foreignObject .math-foreign .katex,#section .math-foreign .katex,
 #singleTorusSlice foreignObject .katex,#micro :is(#localProbe,#microPlane) text,#ensemble text{
  font-size:clamp(13px,var(--ink-body),24px)!important;
 }
 #cm-scene svg text[fill=white]{fill:white!important;font-size:var(--ink-body)!important}
 #field text[font-size="0.9"]{font-size:1.26px!important}
 #chartU text+foreignObject.pl-svg-math:last-of-type,#chartI text+foreignObject.pl-svg-math:last-of-type{transform:translateY(4px)}
 #sliceI foreignObject[data-ink="origin-tick"]{transform:translateY(-6px)}
 @media(max-width:${spec.desktop-1}px){
  #graphTicks text[data-ink="horizontal-tick"]{transform:translateY(-6px)}
  svg#rod-scene>text[font-size="18"],#rod-scene>text[font-size="17"]{font-size:var(--ink-body)!important}
  svg#rod-scene :is(g text,text[font-size="11"],text[font-size="13"]){font-size:22px!important}
  #paths>text[font-size="11"],#paths foreignObject .katex{font-size:var(--ink-gauge)!important}
  #forcePlot foreignObject[data-ink-role="angle-axis"]{transform:translate(-24px,-2px)}
  #tractionPlot .ns-label .katex{font-size:var(--ink-gauge)!important}
  #scenePhi+foreignObject.pl-svg-math{transform:translateY(-7px)}
  #sceneB+foreignObject.pl-svg-math{transform:translateY(7px)}
  main[data-transformer-lesson^=tr05] #schema text[data-ink="ideal-top"],
  main[data-transformer-lesson^=tr05] #schema text[data-ink="ideal-bottom"]{font-size:25px!important;font-weight:var(--hf-emphasis);scale:.85 1;transform-box:fill-box;transform-origin:center top}
  main[data-transformer-lesson^=tr05] #schema text[data-ink="ideal-top"]{transform:translateY(-8px)}
  #crossPlot .cross-math .katex,main[data-transformer-lesson^=tr03] #diagram .katex{font-size:var(--ink-gauge)!important}
  :is(#simple-scene,#dc-scene,#arm-scene,#compose-scene,#dd-envelope,#dd-plot) text{font-size:var(--ink-gauge)!important}
  :is(#singleMap,#singleTrace) :is(.axis,foreignObject>div,foreignObject .katex),
  #graph .scopeCaptions text{font-size:var(--ink-gauge)!important}
  .pitch .pl-canvas-math .pl-math>.katex{font-size:1.1em!important}
 }
 /* Constrained instruments and insets. Keep values separate from the scale. */
 /* The protocol replaces SVGs during live measurements. Use their fixed drawing
    coordinates from the first paint, independent of the next ink observer pass. */
 #protocol :is(#diagram,#stationOverview,#acFaces,#acMeters,#meterDiagram,.meterBox) text{font-family:var(--hf-family)}
 #protocol #acFaces [data-scale-unit] .katex{font-size:var(--hf-ui-major)!important}
 #protocol #stationOverview svg text{font-size:calc(2 * var(--hf-ui-title))!important}
 #protocol .motor-diagram svg text,#protocol :is(#acMeters,#meterDiagram) text{font-size:calc(2 * var(--hf-ui-note))!important}
 #protocol:not(.ratioPanel) #acFaces svg text{font-size:var(--hf-ui-section)!important}
 #protocol.ratioPanel #acFaces svg .scale-labels text{font-size:var(--hf-ui-display)!important}
 #history #chart-empty text{font-size:var(--ink-body)!important}
 #machine #poles .katex,#machine .delta-b-marker .katex{font-size:var(--ink-gauge)!important}
 #paths g text[data-ink="rotor-caption"]{font-size:12px!important;transform:translateY(-3px)}
 #envelopePlot foreignObject[data-ink-role="envelope-tick"]{transform:translateY(-8px)}
 @media(min-width:${spec.desktop}px){
  main[data-transformer-lesson^=tr05]>.duo{grid-template-rows:minmax(0,1fr) 276px!important}
  #rmsOverview.tr05-results table tr{height:25px!important}
  #rmsOverview.tr05-results #modelReadouts>div>div:first-child{line-height:1.1}
 }
 @media(max-width:${spec.desktop-1}px){
  #station #board>.auxiliary-label,#station #board>text[font-size="14"]{font-size:var(--ink-gauge)!important}
  svg#rod-scene>text[font-size="11"]{font-size:24px!important}
  #concept #skinScene text{font-size:var(--ink-body)!important}
  #paths .drive-marker text{font-size:28px!important}
  #paths .drive-marker circle{r:30px}
  #coilPhasorDiagram foreignObject .katex{font-size:19px!important}
  #compose-scene #phone-view-compose-scene>text{font-size:16px!important}
  #compose-scene #phone-view-compose-scene>text[data-ink="pair-title"]{font-size:25px!important}
  #compose-scene #phone-view-compose-scene>text[data-ink="section-title"]{font-size:19px!important}
  svg#bc-diagram[data-lab-ink] foreignObject .katex{font-size:21px!important}
  #surface g.axes foreignObject .katex{font-size:15px!important}
 }
 @layer labInstruments { @media(max-width:${spec.desktop-1}px){
  svg#tractionPlot[data-lab-ink]>text,svg#envelopePlot[data-lab-ink]>text{font-size:var(--ink-gauge)!important}
  #diagram .pwm-comparator .eq .katex{font-size:17px!important}
  #graph .scopeCaptions .math .katex{font-size:20px!important}
  #bridge .math .katex{font-size:19px!important}
 }}

/* Both small pole-path sections repeat the rotor name already printed
    directly above the comparison. Reserve their last row for the gap label. */
 #paths g.pole-path-detail text[data-ink="rotor-caption"]{display:none}
 #paths g.pole-path-detail .drive-marker text{font-size:clamp(16px,calc(2 * var(--ink-gauge)),30px)!important}
 #paths g.pole-path-detail .drive-marker circle{r:clamp(17px,calc(2.1 * var(--ink-gauge)),30px)}
 /* A full-size diagram is available from the schematic preview button. */
 #lab[data-machine-viewport="sm13-mereni"] #stationOverview svg.station-circuit text{font-size:calc(2 * var(--hf-ui-medium))!important}
 #lab[data-machine-viewport="sm13-mereni"] #stationOverview svg.station-circuit text:is([data-terminal=phase],[data-terminal=field]){font-size:calc(2 * var(--hf-ui-large))!important}
 #lab[data-machine-viewport="sm13-mereni"] #stationOverview svg.station-circuit text[data-terminal=strip]{font-size:calc(2 * var(--hf-ui-note))!important}
 @layer labInstruments {
  @media(max-width:${spec.desktop-1}px){
   #rod-scene>text[font-size="13"]{font-size:24px!important}
   #phasor .diagram-label .katex{font-size:max(16px,var(--ink-gauge))!important}
   svg[data-lab-ink] svg.rotor-inset text[font-weight="800"]{font-size:clamp(36px,calc(var(--ink-gauge)*4.08),66px)!important}
   svg[data-lab-ink] svg.rotor-inset circle[fill="#ffffff"]{r:clamp(23px,calc(var(--ink-gauge)*2.5),39px)}
   svg .realistic-machine text[data-ink="cage-caption"],#cm-scene svg text[data-ink="commutator-motion"]{font-size:var(--ink-body)!important}
   #board #fieldFace text{font-size:21px!important}
   .pitch .pl-canvas-math .pl-math>.katex{font-size:1.4em!important}
   #surface .axes foreignObject .katex{font-size:15px!important}
  }
 }

 @media(min-width:${spec.desktop}px){
  :where(.machine-controls,.learning-controls,.experiment-controls,.parameter-controls) :is(button,select):not([class*=icon]){
    font-size:var(--ink-ui,var(--hf-ui-normal));line-height:1.2;
  }
  :where(main,.workspace) :is(.plotlegend,.graph-legend,.chart-legend,.plot-legend):not(:empty){font-size:var(--ink-legend,var(--hf-legend-normal))}
 }
 `;
 const api={density,frameScale,scale,screen,tokens,font:tokens.font,head:tokens.head};

// Sizing shared by markup and role, including accessible labels of 3D views.
function components(phone){
 const label=(selector,longest)=>selector+'::after{content:"'+longest+'";display:block!important;visibility:hidden!important;block-size:0!important;line-height:0!important;overflow:hidden!important;white-space:nowrap!important;pointer-events:none!important}';
 return label('.transport:has(#seek) #clock','0:00 / 0:00')+
 label('#modelPanel .srow #modelExpand','Zvětšit 3D')+
 label('#modelPanel .srow #inlineModelToggle','Skrýt 3D')+
 label(':is(#experimentDesk #play,dialog #wavePlay)','Pozastavit')+
 label('#lab .srow:has(#auxiliaryStrip) #power','Vypnout zdroj')+
 label('#modelPanel .srow #mechanical','Hřídel zajištěna')+
 label('#actions #resolutionFlight','Spustit průlet k jádru')+
 '#modelPanel #rotorTools{min-block-size:'+(phone?'36px':'1lh')+'!important}'+
 '.mxDesk aside:has(#forms:not([hidden])) #question{min-block-size:'+(phone?'2.7lh':'max(3lh,42px)')+'!important}'+
 '.mxDesk aside:has(#arrows) #profile{order:10!important;margin-block:0!important}'+
 '.mxDesk aside:has(#arrows)>button,.mxDesk aside:has(#arrows)>.pair,.mxDesk aside:has(#arrows)>label:has(#gain){flex-shrink:0!important}'+
 (phone?'':label('.sk-cancel-tools #sk-demo-inspect','Prohlédnout jeden řez'))+
 '#app .learning-grid .sk-main-scene:has(#sk-demo-inspect){display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto '+(phone?'auto 78px 48px':'minmax(0,1fr) 2.85em 1.65em')+'!important;align-content:stretch!important}'+
 '#app .sk-main-scene #sk-geometry{grid-row:3!important;min-height:0!important;'+(phone?'':'height:100%!important;')+'}'+
 '#app .sk-main-scene>.sk-slice-control{grid-row:4!important;grid-column:1!important;box-sizing:border-box!important;min-height:0!important;align-self:stretch!important;align-content:center!important;margin:0!important;padding:3px 6px!important;gap:1px 5px!important;'+(phone?'grid-template-rows:20px 20px 28px!important':'grid-template-columns:auto minmax(0,1fr) 13em!important;grid-template-rows:auto!important')+'}'+
 (phone?'':'#app .sk-main-scene #sk-slice{grid-area:1/2!important;width:100%!important}#app .sk-main-scene #sk-slice-value{grid-area:1/3!important}')+
 '#app .sk-main-scene>.learning-legend{grid-row:5!important;grid-column:1!important;align-self:center!important;margin:0!important}'+
 '#app .sk-main-scene>.sk-scene-footer{grid-area:4/1/6/2!important;align-self:center!important;align-content:center!important;margin:0!important}'+
 (phone?'#tiles figure>output,#tiles+#scale{min-block-size:1lh!important}':'');
}

 // Shared sizing rules use the actual text for interchangeable button labels.
 // Number columns use ch, prose uses em or lh. Use a minimum, so text can grow.
 // Only controls already hidden by the lesson can retain a place in a group.
 // Profiles describe the existing controls and rows, never measured screen positions.
 function panelCSS(id,phone){
  if(!id)return '';
  let css=components(phone);
  const style=(selector,body)=>{css+=selector+'{'+body+'}'};
  const inline=(selector,size)=>style(selector,'min-inline-size:'+size+'!important');
  const block=(selector,size)=>style(selector,'min-block-size:'+size+'!important');
  const reserve=(selector,display)=>style(selector,'display:'+display+'!important;visibility:hidden!important;pointer-events:none!important');

  // Shared instrument groups, transport controls and readouts.
  if(["dc01-princip","dc02-kotva","dc18-dve-pole"].includes(id)){
    inline(":is(#arm-play,#dc-play,#simple-play,#cm-play,#wc-play)", "9.6em");
  }
  if(phone && ["10-asynchronni","fu10-compass","sm10-pmsm-drive"].includes(id)){
   inline("#play", "7.1em");
  }
  if(phone && ["11-transformator","12-krok"].includes(id)){
   block(".plotlegend", "40px");
  }
  if(phone && ["am01-princip","mag03-hysterezni-ztraty"].includes(id)){
   inline("#play", "8.5em");
  }
  if(!phone && ["dc06-komutace","dc19-vinuti-komutace"].includes(id)){
   inline(":is(#arm-play,#dc-play,#simple-play,#cm-play,#wc-play)", "10.25em");
  }
  if(["dc23-mereni","tr09-mereni","tr10-naprazdno"].includes(id)){
   reserve(".srow>:is(#wireAll,#wireHelp,#trPark)[hidden]", "inline-block");
  }
  if(phone && ["em01-pohybove-napeti","mag03-hysterezni-ztraty","mag04-virive-proudy","tr02-magnetizacni"].includes(id)){
   style("#phaseOut", "min-inline-size:6ch!important;text-align:end");
  }
  if(phone && ["em08-stridac","em09-diody","em10-tyristory","em11-pwm","em12-pulzni","em13-jednofazovy","em14-stridavy"].includes(id)){
   style(".scopeHeader #scopeZero", "inline-size:11.2em!important;min-inline-size:11.2em!important;white-space:nowrap!important");
  }
  if(!phone && ["em09-diody","em10-tyristory"].includes(id)){
   inline("#selectedDiode", "4.7em");
  }
  if(["em19-hodnoty","em20-stredni"].includes(id)){
   reserve("#alphaControl[hidden]", "flex");
   style("#sampleCount", "min-inline-size:7ch!important;display:inline-block");
  }
  if(!phone && ["em19-hodnoty","em20-stredni"].includes(id)){
   style("#time", "min-inline-size:6.4ch!important;display:inline-block");
  }
  if(phone && ["em19-hodnoty","em20-stredni"].includes(id)){
   block(".graph .plothead", "44px");
   block(".controls.wave-timing", "109px");
   inline("#alphaControl output,#time", "6ch");
   style("#time", "display:inline-block");
   style(".wave-timing #alphaControl", "flex:1 0 100%!important;width:100%!important;min-width:100%!important;height:24px!important");
   style(".wave-timing>label:has(#wave)", "flex:1 0 100%!important");
   inline("#angle", "6ch");
   style("#time", "min-inline-size:8ch!important;flex:none!important");
   style("#alphaControl#alphaControl", "display:grid!important;align-items:center!important");
   style("#alphaControl #alpha", "width:100%!important");
   style("#alphaControl #angle,#sampleCount#sampleCount", "min-width:8ch!important;justify-content:end!important");
   style("#alphaControl#alphaControl", "gap:4px!important;grid-template-columns:7em minmax(0,1fr) 4.5em!important");
   style("#sampleCount#sampleCount", "min-width:8ch!important;flex:none!important");
  }

  // Selector bindings for lesson-specific markup and available panel space.
  switch(id){
   case "01-drazky":
    inline("#play", "7.15em");
    if(!phone){
     block(".plotcard:has(#stator,#mmf) .plotlegend", "79px");
     inline("#harmonicAmpValue", "7ch");
     inline("#harmonicShiftValue", "6ch");
    }
    if(phone){
     block(".plotcard .plotlegend", "87px");
     inline("#winding-field-toggle", "10em");
    }
    break;
   case "03-pohyb":
    if(!phone){
     inline(".controls>.control:has(>label:only-child)", "10em");
     inline("#app .controls .control>label[for=orders]", "3.2em");
     inline("#app .controls .control:has(#orders)>label", "3.2em");
    }
    break;
   case "05-drazkove":
    if(phone) inline("#play", "8em");
    break;
   case "06-casoprostor":
    if(!phone){
     style("button[id^=branch-]", "flex:0 0 7.5em!important;inline-size:7.5em!important");
     inline("#pair", "9em");
    }
    if(phone) style(".branches button[id^=branch-]", "flex:0 0 7.5em!important;inline-size:7.5em!important");
    break;
   case "07-vinuti":
    if(!phone) style(".parameter-slider>output", "min-inline-size:3.4ch!important;text-align:end");
    break;
   case "08-zesikmeni":
    style("#sk-demo-blend", "width:100%!important");
    if(!phone){
     inline("#sk-demo-play", "9em");
     style(".sk-cancel-bottom>label:has(#sk-demo-blend)", "display:grid!important;grid-template-columns:9em minmax(0,1fr) 6.4em!important");
    }
    if(phone){
     block(".sk-vector-results .learning-stat", "68px");
     block(".sk-cancel-tools", "74px");
     inline(":is(label,div):has(>#sk-demo-blend)>output", "6ch");
     style(".sk-cancel-tools", "display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:47px auto!important;align-content:start!important;gap:4px 8px!important");
     style(".sk-cancel-tools>label", "grid-column:1/-1!important");
     style(".sk-cancel-tools>button", "width:100%!important");
     style(".sk-cancel-bottom>label:has(#sk-demo-blend)", "display:grid!important;grid-template-columns:110px minmax(0,1fr) 8.9em!important");
    }
    break;
   case "09-synchronni":
    if(!phone){
     inline("#start", "8.1em");
     inline("#pause", "6.8em");
    }
    if(phone){
     block(".work-key", "39px");
     block("#fieldValues", "48px");
     style(".power-card :is(#staticLegend,#liveLegend):not([hidden])", "height:auto!important;min-height:52px!important;flex:0 0 auto!important;align-content:center!important;flex-wrap:wrap!important");
     inline("#start", "8.3em");
     inline("#pause", "6.7em");
     inline("#timeOut", "6ch");
     inline("#detailCurve", "5.2em");
    }
    break;
   case "10-asynchronni":
    if(!phone) block(".gridplots.induction-faithful .plotcard:has(#plot1) .plotlegend", "max(36px,1.71em)");
    if(phone){
     block(".gridplots.induction-faithful .plotcard .plotlegend", "19px");
     style("#speedReadout", "min-inline-size:5.1em!important;text-align:end");
    }
    break;
   case "11-transformator":
    if(!phone){
     block(".lesson-control-strip", "134px");
     style(".lesson-control-strip", "grid-template-rows:2em 2.45em!important;align-content:center!important");
    }
    if(phone){
     block(".lesson-control-strip", "152px");
     block(".plothead", "54px");
     inline("#angle+output", "6ch");
    }
    break;
   case "12-krok":
    if(!phone) inline("#pitchReadout", "12.45em");
    if(phone){
     block(".plotcard.expanded:has(#plot2) .plotlegend", "148px");
     style(".plotlegend:has(#pitchProbe) .pitch-probe", "flex:1 0 100%!important");
     style("#pitchProbe", "flex:1 1 auto!important");
     style(".plotlegend:has(#pitchProbe)", "min-height:145px!important;align-content:start!important");
     style(".plotlegend:has(#pitchProbe) #pitchLegend2>b", "order:5!important");
     style(".pitch-probe", "order:1!important;flex-basis:100%!important");
     style("#pitchReadout", "order:2!important");
     style("#pitchSigned", "order:3!important");
     style("#pitchLegend2", "order:5!important");
     style("#pitchLegend2>b", "order:5!important");
    }
    break;
   case "am01-princip":
    if(!phone) inline("#play", "8.6em");
    if(phone){
     block("#rotorFrequency", "52px");
     style("#speedOut", "display:inline-block!important;min-height:1.55em!important");
    }
    break;
   case "am02-momentova-charakteristika":
    style("#timeGainOut", "min-inline-size:6ch!important;text-align:end");
    style("#spaceGainOut", "min-inline-size:6ch!important;text-align:end");
    if(!phone){
     block(".harmonics .card", "57px");
     block("#componentsLegend", "44px");
     reserve("#componentsLegend[hidden],#gainNotice:empty", "flex");
     block("#gainNotice", "1.6em");
     style(".harmonics", "justify-items:stretch!important");
     block(".schema-pane #schemaInfo", "max(6.7em,105px)");
    }
    if(phone){
     style(".chart-card #componentsLegend", "min-block-size:1.5em!important;display:flex!important;margin-block:4px!important");
     style(".chart-card #componentsLegend[hidden]", "visibility:hidden!important");
     block(".schema-scroll", "183px");
     style("#schema", "block-size:183px!important");
    }
    break;
   case "am04-trakcni":
    if(!phone) style(".point-tables #equilibriumRead", "height:1.68em!important");
    if(phone){
     block(".traction-layout .legend", "37px");
     block(".point-panel", "348px");
    }
    break;
   case "am05-odpor-rotoru":
    if(!phone){
     block("aside.card #angle", "32px");
     inline("#phaseOut", "6.2em");
    }
    if(phone) block("aside.card #angle", "21px");
    break;
   case "am06-mereni":
    inline("#cut", "7em");
    if(!phone){
     inline("#lock", "8.45em");
     inline("#labCurves", "8.25em");
     block("#charts .chart #result", "1.2em");
     reserve("#charts .chart #result:is(:empty,[hidden])", "block");
    }
    if(phone){
     block(".srow.machine-plate", "48px");
     block("#ledger .motor-table", "93px");
     block("#charts>.chart:last-child", "323px");
     inline("#graphVoltage+output", "6ch");
     style("#voltageValue", "min-inline-size:6.5ch!important;text-align:end");
     inline("#lock", "8.1em");
     style("#station .srow:has(#power)", "display:grid!important;grid-template-columns:1.44fr 1.12fr 1fr!important");
     style("#station #power", "grid-column:3!important");
     style("#station :is(#auxiliaryStrip,#lock,#power)", "inline-size:100%!important;min-inline-size:0!important;white-space:normal!important;height:auto!important;padding-inline:1px!important");
    }
    break;
   case "dc03-schema":
    if(!phone){
     block(".dd-feedback .dd-feedback-message", "3.2em");
     inline("#app .dd-toolbar #dd-run", "9.6em");
     inline("#app .actions #dd-run", "8.75em");
    }
    if(phone){
     block(".dd-envelope", "402px");
     inline("#app .actions #dd-run,#app .dd-toolbar #dd-run", "119px");
    }
    break;
   case "dc06-komutace":
    if(!phone) style("#cm-amount-label", "display:inline-block!important;min-inline-size:10.1em!important");
    if(phone){
     block("#cm-diagram", "197px");
     inline(":is(#arm-play,#dc-play,#simple-play,#cm-play,#wc-play)", "9.6em");
     inline("#cm-amount-label", "140px");
     style("#cm-amount-label", "display:inline-block!important");
    }
    break;
   case "dc15-bldc":
    if(phone) inline("#bc-play", "8em");
    break;
   case "dc16-bldc-poloha":
    if(!phone){
     inline(".dc-transport #dc-hold-phase", "13.6em");
     inline(".dc-transport #dc-play", "8.6em");
    }
    if(phone){
     style(".dc-transport:has(#dc-hold-phase)", "display:grid!important;grid-template-columns:1.55fr 1fr 1fr;gap:4px!important;width:100%");
     style(".dc-transport:has(#dc-hold-phase) button", "padding-inline:3px!important;min-width:0!important;white-space:normal!important;min-height:49px!important");
    }
    break;
   case "dc19-vinuti-komutace":
    if(!phone) reserve("#wc-spatial-heading[hidden]", "flex");
    if(phone) inline(":is(#arm-play,#dc-play,#simple-play,#cm-play,#wc-play)", "9.6em");
    break;
   case "dc22-mereni":
    if(phone) block("#settings #actions", "45px");
    break;
   case "dc23-mereni":
    reserve("#wireAll[hidden]", "inline-block");
    reserve("#lab #station #wireAll[hidden]", "inline-block");
    style("#lab #station .srow:has(#wireUndo)", "justify-content:flex-start!important;gap:.45em!important");
    style("#controls:has(#startTime):has(#rb)", "grid-template-rows:repeat(4,minmax(min-content,1fr))!important");
    style("#controls>.adjust:has(#rb)", "grid-row:3!important");
    style("#controls>.adjust:has(#load)", "grid-row:4!important");
    if(!phone){
     block("#settings #controls", "10em");
     block("#protocol #controls", "7.5em");
    }
    if(phone){
     block("#settings #controls", "209px");
     block("#protocol #controls", "126px");
     inline("#power", "8.4em");
    }
    break;
   case "em01-indukovane-napeti":
    if(phone) inline("#phaseOut", "6ch");
    break;
   case "em01-pohybove-napeti":
    if(!phone){
     inline("#play", "9em");
     block(".rod-details .rod-note", "60px");
     inline("#rod-reset", "7.6em");
    }
    if(phone) inline("#play", "8em");
    break;
   case "em03-silove-ucinky":
    if(!phone) block(".mapPanel #message", "max(1.35em,21px)");
    if(phone){
     block(".mapPanel #message", "34px");
     block(".mapFoot", "42px");
    }
    break;
   case "em04-premena":
    inline("#sp-pause", "6.55em");
    inline("#ee-circuit", "7.7em");
    break;
   case "em05-reluktance":
    if(phone) inline("#ee-pause", "7em");
    break;
   case "em06-vlna":
    if(!phone){
     style("aside .controls:has(#fieldOptions[hidden])", "min-height:388px!important;align-content:start");
     style("aside .controls:has(#fieldOptions:not([hidden]))", "min-height:clamp(516px,calc(1029px - 26vw),665px)!important;align-content:start");
     style(".sceneBox .sceneHeading", "display:flex!important;align-items:baseline;gap:12px;flex-wrap:wrap");
    }
    if(phone){
     block("main .desk aside .controls", "451px");
     style("#frequencyValue", "min-inline-size:6em!important;text-align:end");
    }
    break;
   case "em07-elektron":
    block("#bohrTarget", "1.65em");
    style("#experimentDesk:has(#knob-gap) #reading", "display:grid!important;min-height:calc(6em + 24px)!important;align-content:start!important");
    reserve("#actions:has(#resolutionFlight) #protonMotion[hidden]", "block");
    style("#experimentDesk:has(#knob-gap) #reading", "margin-top:4px!important");
    reserve("#orbitalSection[hidden]", "grid");
    inline("#orbitalRotate", "9.1em");
    if(!phone){
     style("#controls label:has(>#knob-E,>#knob-b,>#knob-zoom,>#knob-q):not([hidden])", "display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:1.25em 1.25em auto!important");
     style("#controls label:has(>#knob-E,>#knob-b,>#knob-zoom,>#knob-q) output", "justify-self:end!important");
     style("#controls .photon-control", "grid-template-rows:2.5em auto!important");
     block("#experimentDesk:has(#knob-gap) .chart-heading", "max(2.2em,1.55lh)");
     style("#experimentDesk:has(#knob-target) #reading", "min-height:127px!important;align-content:start!important");
     inline("#atomExperiment", "17em");
    }
    if(phone){
     style("#experimentDesk:has(#bohrStart) #reading", "min-height:176px!important;align-content:start!important");
     style("#experimentDesk:has(#orbitalOptions) #reading", "min-height:78px!important;align-content:start!important");
     style("#experimentDesk:has(#knob-N,#knob-U) #reading", "min-height:78px!important;align-content:start!important");
     style("#experimentDesk:has(#bohrStart,#orbitalOptions,#knob-U) .chart-heading", "min-height:38px!important;align-content:center!important");
     block("#experimentDesk:has(#knob-U) .chart-heading", "56px");
     style("#experimentDesk:has(#knob-zoom) .work", "grid-template-rows:minmax(0,1fr) auto!important;block-size:clamp(980px,345vw,1480px)!important");
     style("#experimentDesk:has(#knob-zoom) .chart", "min-height:300px!important;grid-template-rows:auto minmax(0,1fr)!important");
     style("#experimentDesk:has(#hydrogenLevel1) #reading", "min-height:152px!important;align-content:start!important");
     style("#experimentDesk:has(#knob-target) #reading", "align-content:start!important");
     block("#experimentDesk:has(#knob-target) #reading", "152px");
     inline("#atomExperiment", "216px");
     block("#atomLegend0", "51px");
     block("#experimentDesk:has(#knob-gap) .chart-heading", "39px");
     block("#atomLegend1", "51px");
    }
    break;
   case "em08-stridac":
    inline("#play", "7.5em");
    inline("#depthName", "9.4em");
    if(phone){
     style("main .workspace .scope svg#graph", "height:clamp(650px,182vw,800px)!important");
     style("#scopeZero", "min-width:11.2em!important;white-space:nowrap!important");
     style(".scopeHead #scopeZero", "flex:0 0 10.1em!important;min-width:10.1em!important");
    }
    break;
   case "em11-pwm":
    if(!phone) block("#settings", "60px");
    break;
   case "em12-pulzni":
    if(!phone) block("#loadSetup", "96px");
    if(phone){
     block("main .workspace .circuit #loadSetup:not([hidden])", "140px");
     block("main #settings:not([hidden]):not(:empty)", "208px");
    }
    break;
   case "em13-jednofazovy":
    if(!phone) block("#settings", "max(59px,3.85vw)");
    if(phone){
     block("#fftPanel .fftResults", "55px");
     inline("#fftSpan", "9.9em");
     inline("#play", "6em");
     style(".fftResults", "align-content:start!important;align-items:start!important");
     style("#fftResults :is(#fftPrev,#fftNext)", "align-self:start!important");
    }
    break;
   case "em14-stridavy":
    if(!phone) inline(".transport #play", "7.5em");
    if(phone) style("#loadSetup>.control:has(#inductance)", "order:-1!important");
    break;
   case "em17-naboje":
    if(!phone){
     style(".legend:has(.map-legend)", "width:calc(100% - 20px)!important;box-sizing:border-box!important;align-content:center!important");
     style(".legend .map-legend", "margin-inline-start:auto!important;min-height:4.2em!important");
     inline("#coordinates output", "8ch");
     reserve(".legend .map-legend[hidden]", "grid");
    }
    if(phone){
     style(".legend:has(.map-legend)", "width:calc(100% - 20px)!important;box-sizing:border-box!important");
     block(".legend .map-legend", "4.2em");
     style(".legend .map-legend", "margin-inline-start:calc(100% - 90px)!important");
     inline("#coordinates output", "7ch");
     style(".legend:has(.map-legend)", "display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 90px!important;grid-auto-rows:minmax(40px,auto)!important;align-items:center!important;align-content:center!important;min-height:108px!important");
     style(".legend>.map-legend", "grid-area:1/3/3/4!important;min-width:0!important;width:100%!important;align-self:center!important");
     style(".legend>#frontKey", "grid-column:1!important;grid-row:2!important");
    }
    break;
   case "em18-vykon":
    if(!phone){
     block("#legend", "1.45em");
     inline("#motion", "8.85em");
     block(".lesson-panel #relation", "3.52em");
    }
    if(phone){
     block("#legend", "36px");
     block(".lesson-panel #readouts", "86px");
     inline("#motion", "101px");
    }
    break;
   case "em19-hodnoty":
    if(!phone) inline("#sweep", "8.1em");
    if(phone){
     block(".lesson-panel #readouts", "112px");
     block(".lesson-panel #readouts[data-sampled]", "210px");
     inline("#sweep", "7.8em");
    }
    break;
   case "em20-stredni":
    style(".lesson-panel:has(#readouts[data-sampled]) #stageAction", "display:block!important;visibility:hidden!important");
    block(".lesson-panel #stageAction", "44px");
    inline("#sweep", "7.8em");
    style("#binNo", "display:inline-block!important;min-width:7ch!important;text-align:end");
    if(!phone){
     block("#numeric", "80px");
     style(".lesson-panel #stageAction[hidden]", "display:block!important;visibility:hidden");
     inline("#samples+output", "4ch");
     style("#numeric", "align-content:start!important");
     style("#numeric label:has(#samples)", "align-self:start!important;flex:0 0 32px!important");
     block("#relation", "3.26em");
    }
    if(phone){
     block(".lesson-panel #readouts", "160px");
     block(".lesson-panel #numeric", "64px");
     block(".lesson-panel #readouts[data-sampled]", "211px");
    }
    break;
   case "em21-fft":
    if(phone){
     inline("#controls output", "5ch");
     inline("#amount", "6ch");
     inline("#limit+output", "6ch");
     inline("label:has(#delay) output", "6ch");
    }
    break;
   case "em22-tok":
    if(!phone){
     style("#tiles figure", "grid-template-columns:minmax(0,1fr) 7.3em!important");
     inline("#tiles output", "7.3em");
    }
    if(phone){
     inline("#ampsA", "4ch");
     inline("#ampsB", "4ch");
     inline("#ampsC", "4ch");
    }
    break;
   case "em23-fazory":
    if(phone){
     block("#controls", "146px");
     block(".stage .read", "34px");
     inline("#controls output", "5.8ch");
    }
    break;
   case "em24-maxwell":
    inline("#mxPlay", "6.6em");
    style("#mxAppControls #mxLaws", "order:-1!important");
    style("aside:has(#mxAppControls:not([hidden])) #question", "order:10!important");
    style("#mxApplication #ddKey", "box-sizing:border-box!important;inline-size:min(18.6em,96%)!important;align-items:center!important;justify-content:center!important;column-gap:.22em!important;white-space:normal!important;text-align:center!important;flex-wrap:wrap!important");
    block("#mxApplication :is(#mxTrialTitle,#mxLeftName,#mxRightName)", "1.55em");
    style("#mxApplication #ddKey", "display:block!important;line-height:1.45!important;min-height:calc(1.45em + 9px)!important");
    if(!phone){
     style("#settings>label:has(#volts)>output", "display:block!important;float:none!important");
     style("#meter>div", "min-height:1.55em");
     reserve("#mxBalance[hidden]:is(body[data-maxwell-tab=\"3\"] *)", "block");
     block("#gaussControls .measurement", "7.4em");
     block("#gaussControls>label:has(#radius)", "3.74em");
     block("aside:has(#mxAppControls:not([hidden])) #lawName", "2.61em");
    }
    if(phone){
     style("#settings>label:has(#volts)>output", "float:none!important;display:block!important");
     reserve("#mxBalance[hidden]:is(body[data-maxwell-tab='3'] *)", "block");
     block("#mxAppControls .measurement", "114px");
     block("aside:has(#mxAppControls:not([hidden])) #equation", "38px");
     style(".mxDesk:has(#mxAppControls:not([hidden]))", "position:relative!important;padding-top:119px!important");
     style(".mxDesk:has(#mxAppControls:not([hidden])) :is(aside,#mxAppControls)", "position:static!important");
     style(".mxDesk #mxLaws", "position:absolute!important;inset:23px 0 auto!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:repeat(2,44px)!important;gap:4px!important");
     style(".mxDesk #mxLaws button", "white-space:normal!important;height:100%!important;padding-block:0!important");
     style(".mxDesk:has(#mxAppControls:not([hidden]))::before", "content:'Rovnice v nabíječce';position:absolute;inset:0 0 auto;text-align:center;line-height:21px");
    }
    break;
   case "em25-relativita":
    if(!phone){
     block("#knobs", "72px");
     inline("#frameTitle", "9.3em");
     inline("#tail #next", "11.85em");
    }
    if(phone){
     block("main:has(#stage:not([data-page=\"1\"])) #knobs", "187px");
     style("main:has(#stage:not([data-page=\"1\"])) #pilot", "height:110px!important;min-height:110px!important");
     block("main:has(#stage:not([data-page=\"1\"])) #stage", "390px");
     block("#journey #modelRange", "67px");
    }
    break;
   case "fu01-reakce":
    if(!phone){
     style(".controlRail .actions", "grid-template-rows:minmax(3.8em,auto) auto auto minmax(0,1fr)!important;align-items:start!important");
     style(".controlRail .controls", "align-content:start!important");
     style(".controlRail .controls #branchControl", "order:10!important");
    }
    if(phone){
     block(".controlRail .actions", "154px");
     block(".controlRail>.controls", "201px");
     reserve(".controlRail #branchControl[hidden]", "block");
     style(".controlRail .actions", "grid-template-rows:40px 32px minmax(0,1fr) auto!important;align-items:start!important");
     style(".controlRail .actions #ppActions", "align-self:center!important");
     style("#branchControl", "line-height:20px!important;min-block-size:52px!important");
     style("#branchControl #reactionBranch", "display:block!important;margin:0!important");
     style("#branchControl", "display:grid!important;grid-template-rows:21px 26px!important;gap:2px!important;align-content:start!important");
     style("#branchControl#branchControl[hidden]", "display:grid!important");
     style("#branchControl #reactionBranch", "height:26px!important;align-self:start!important");
    }
    break;
   case "fu03-drift":
    style(".rail>.controls", "align-content:start!important;grid-template-columns:repeat(2,minmax(0,1fr))!important");
    style(".rail>.controls #reverse", "grid-area:2/2!important;align-self:start!important");
    style(".rail>.controls #speciesRow", "grid-area:2/1!important");
    style(".rail>.controls #magneticRow", "grid-area:3/1!important");
    style(".rail>.controls label:has(#energy)", "grid-area:3/2!important");
    style(".rail>.controls :is(#compareRow,#pairRow,#electricRow)", "grid-column:1/-1!important");
    style(".rail>.controls #angleRow", "grid-area:4/1!important");
    style(".rail>.controls #radiusRow", "grid-area:4/2!important");
    style(".rail>.controls #pitchRow", "grid-area:4/1!important");
    style(".rail>.controls:has(#compareRow:not([hidden])) #pitchRow", "grid-area:2/1!important");
    style(".rail>.controls #pairRow", "grid-row:4!important");
    style(".rail>.controls #massRow", "grid-area:5/1/6/-1!important");
    style(".rail>.controls #gradientRow", "grid-area:4/1!important");
    style(".rail>.controls:has(#pairRow:not([hidden])) #gradientRow", "grid-area:2/1!important");
    style(".rail>.controls:has(#pairRow:not([hidden])) #electricRow", "grid-row:6!important");
    style(".rail>.controls:has(#pairRow:not([hidden])) #massRow", "margin-bottom:5px!important");
    block(".measurement #graphLegend", "1.36em");
    reserve(".measurement:has(#plotArea:not([hidden])) #graphLegend[hidden]", "flex");
    reserve(".rail:has(#pairRow:not([hidden])) .measurement #companionReadoutGroup[hidden]", "block");
    style(".rail .measurement:has(#plotArea:not([hidden])) #readoutsTitle[hidden]", "display:block!important;visibility:hidden!important;min-height:1.5em!important");
    block("#readoutsTitle", "1.5em");
    if(!phone){
     block(".rail>.controls", "272px");
     style(".rail>.controls:not(:has(#pairRow:not([hidden])))", "grid-template-rows:auto 3.9em 3.55em 3.9em auto!important");
     style(".rail>.controls:has(#pairRow:not([hidden]))", "grid-template-rows:auto 3.9em 3.55em auto auto auto auto!important");
    }
    if(phone){
     block(".rail>.measurement", "362px");
     block(".rail>.controls", "255px");
     block(".sceneWrap .sceneHead", "42px");
     style("#gradientRow", "display:grid!important;grid-template-columns:1fr!important;grid-template-rows:20px 20px 24px!important;align-items:center!important");
     style("#gradientRow[hidden]", "display:none!important");
     style("#gradientValue", "justify-self:end!important");
     style("#gradient", "grid-column:1!important");
     style(".rail>.controls:not(:has(#pairRow:not([hidden])))", "grid-template-rows:30px 68px 48px 68px auto!important");
     style(".rail>.controls:has(#pairRow:not([hidden]))", "grid-template-rows:auto 68px 48px auto auto auto auto!important");
     block(".rail>.measurement:has(#plotArea:not([hidden]))", "390px");
    }
    break;
   case "fu04-udrzeni":
    style("aside>.controls", "align-content:start!important");
    style("aside>.controls #mirrorRow", "order:1!important");
    style("aside>.controls :is(.checks,.actions)", "order:2!important");
    reserve("aside>.controls #mirrorRow[hidden]", "block");
    style("aside>.controls .actions", "align-self:end!important");
    block(".viewTools", "60px");
    style("aside>.controls:has(#helixControls:not([hidden])) #mirrorRow[hidden]", "display:none!important");
    style("aside>.controls", "order:-2!important");
    style("aside>#fadeRow", "order:-1!important");
    style("aside>.controls>label:has(#mode)", "order:-3!important");
    style("aside>.controls>#bRow", "order:-2!important");
    style("aside>.controls>.checks", "min-block-size:2.7em!important;align-content:start!important");
    if(!phone){
     style("#helixControls", "min-width:0!important;grid-template-columns:minmax(0,1fr)!important");
     style("#hMixRow", "grid-template-columns:minmax(0,1fr) max-content!important");
     inline("#hMixValue", "7.5em");
     block("aside>.controls", "338px");
    }
    if(phone){
     block("aside>.controls", "342px");
     style("#speedValue", "min-width:6ch!important;text-align:end");
    }
    break;
   case "fu06-divertor":
    style(".eqDesk aside>.controls #coilSelector[hidden]", "display:grid!important");
    if(!phone){
     block(".eqDesk aside>.controls", "max(334px,19.5vw)");
     style(".eqDesk aside>.controls #coilSelector[hidden]", "visibility:hidden!important;pointer-events:none");
    }
    if(phone){
     block(".eqDesk aside>.controls", "383px");
     reserve("#coilSelector[hidden]", "flex");
    }
    break;
   case "fu07-plazma":
    if(phone){
     block(".scenefoot .legend", "38px");
     block(".scene .scenehead", "78px");
    }
    break;
   case "fu09-princip":
    if(!phone) block("#experiment #actionHint", "3lh");
    if(phone) block(".plotLegend", "39px");
    break;
   case "fu10-compass":
    if(!phone) inline("#play", "8em");
    break;
   case "fu11-rekonexe":
    style("header>span:has(>#inject)", "display:contents!important");
    style("#sectionToggle", "width:100%!important");
    style("#inject", "width:100%!important");
    if(!phone){
     block("#cutHint", "5.2em");
     style("header:has(#inject)", "display:grid!important;align-items:center!important;min-height:4.15em!important");
     style("#sectionTitle", "grid-column:1!important;line-height:1.15!important;white-space:normal!important");
     style("#sectionToggle", "grid-column:2!important");
     style("#inject", "grid-column:3!important;grid-row:1!important");
     style("#sectionToggle", "grid-row:1!important");
     style("header:has(#inject)", "grid-template-columns:minmax(0,1fr) 28% 32%!important");
     style("#sectionTitle", "overflow-wrap:anywhere");
     block("header:has(#inject) :is(#inject,#sectionToggle)", "3.85em");
    }
    if(phone){
     style("header:has(#expandDetail)", "display:grid!important;grid-template-columns:minmax(0,1fr) max-content!important;align-items:center!important");
     style("#detailTitle", "white-space:normal!important;line-height:1.2!important");
     block("#fluxStatus", "2lh");
     style("header:has(#inject)", "display:grid!important;grid-template-columns:1fr 1fr!important;gap:3px!important");
     style("#sectionTitle", "grid-column:1/-1!important");
     style("#sectionToggle", "grid-column:1!important;grid-row:2!important");
     style("#inject", "grid-column:2!important;grid-row:2!important;min-width:0!important");
     block("#sectionTitle", "1.35em");
     inline("#expandDetail", "9.4em");
    }
    break;
   case "fu12-lawson":
    if(phone){
     block("#coolResults>div", "56px");
     block("#coolResults :is(#coolResultFast,#coolResultSlow)", "56px");
     reserve("#phase0>#otherCooling[hidden]", "block");
    }
    break;
   case "fu13-ohrev":
    if(!phone){
     inline("#reading", "6.5em");
     inline("#play", "7.8em");
    }
    if(phone) inline("#play", "6.55em");
    break;
   case "fu14-milniky":
    if(!phone) block(".milestones>div", "8.4em");
    if(phone){
     block(".milestones>div", "120px");
     block("#controls .experiment-guidance", "32px");
     style("#controls .experiment-guidance[hidden]", "display:block!important;visibility:hidden");
    }
    break;
   case "fu15-nbi":
    if(!phone){
     block(".balance #phase", "2.5em");
     style("#tv", "min-inline-size:4em!important;text-align:end");
     block(".particle-results dd", "1.65em");
     block("#transfer", "2.25em");
     block("#lens .encounter-caption", "1.68em");
    }
    if(phone){
     block(".particle-results dd", "1.6em");
     block(".beam-results>div:last-child", "91px");
     block("#lens .lens-heading", "54px");
     block("#lens .micro-stage+div", "46px");
    }
    break;
   case "fu16-eccd":
    if(!phone) inline("#tune", "10em");
    if(phone){
     block("#energy-key", "51px");
     inline("label:has(#angle) output", "7ch");
     inline("#tune", "9.65em");
     block(".panels>article:nth-of-type(2)", "283px");
    }
    break;
   case "fu17-rozptyl":
    if(!phone) inline("#shoot", "8.6em");
    if(phone){
     inline("#shoot", "8.8em");
     style(".controls:has(#shoot)>label", "flex:0 0 100%!important");
    }
    break;
   case "fu18-injektor":
    if(!phone) inline("#play", "7.7em");
    if(phone) block(".readout #reaction", "21px");
    break;
   case "fu19-tvar":
    if(!phone){
     block(".section-view>.scene-heading", "81px");
     block(".section-view .legend", "38px");
     style("main[data-mode=pressure] .section-view .legend,main[data-mode=current] .section-view .legend", "display:flex!important;visibility:hidden");
     style(".section-view #shapeName", "min-inline-size:12em!important;text-align:end");
     style(".section-view .scene-heading", "justify-content:flex-start!important;column-gap:1.2em!important");
     style(".scene-heading .map-toggle", "order:0!important");
     style(".scene-heading .coil-key", "order:1!important");
     style("#shapeName", "order:2!important;margin-left:auto!important");
    }
    if(phone){
     block(".section-view .scene-heading", "110px");
     style(".section-view .scene-heading", "display:grid!important;grid-template-columns:1fr max-content!important");
     style(".section-view #shapeName", "grid-column:1/-1!important");
    }
    break;
   case "fu20-rezonance":
    if(!phone){
     // The heading, amplitude and navigation keep the same slots when field controls are omitted.
     inline("#scan", "8.8em");
     style("header[data-fusion-heading]:has(#shapes)", "display:grid!important;grid-template-columns:max-content minmax(0,1fr) repeat(4,max-content)!important;min-block-size:35px!important;align-content:start!important;grid-template-rows:max-content!important;align-items:center!important;flex-wrap:nowrap!important");
     style("header[data-fusion-heading]:has(#shapes)>:is(h1,#shapes,#transparencyControl,#help,[data-fusion-full])", "grid-area:auto!important;order:0!important;margin-block:0!important");
     style("header[data-fusion-heading]:has(#shapes)>h1", "min-width:0!important;white-space:nowrap!important");
     reserve(".tools:has(#amp) :is(#qControl,#probeControl)[hidden]", "grid");
     reserve(".tools:has(#amp) #scan[hidden]", "block");
    }
    if(phone){
     block(".tools", "182px");
     inline("#scan", "116px");
    }
    break;
   case "fu21-zareni":
    if(!phone) inline("#detail", "7.6em");
    if(phone){
     inline("#time+output", "5ch");
     inline("label:has(#time) output", "7ch");
     inline("#detail", "107px");
     style(".controls>.timeline", "order:1!important");
     style(".controls>label:has(#zoom,#opacity)", "order:2!important");
     inline("#timeline-label", "6.5em");
    }
    break;
   case "hf-skin-proximity":
    block("#fieldCaption", "1lh");
    block("#legend", "calc(1lh + 7px)");
    style(":is(#m1label,#m2label)", "display:block!important;min-block-size:max(1.075lh,22px)!important");
    if(!phone){
     block("#depthNote", "max(78px,3.8em)");
     style("#ctrlGrid .ctrl:has(#frequency)", "flex:0 0 29%!important");
     inline("#ctrlGrid .ctrl:has(#widthCtl,#heightCtl)", "0");
     block("#periodNote", "1lh");
    }
    if(phone){
     block(".periodToolbar", "162px");
     inline("#playPhase", "11em");
     inline("#phaseValue", "5ch");
     block("#periodNote", "2lh");
     style("#ctrlGrid:has(#radius,#widthCtl)", "display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important");
     style("#ctrlGrid:has(#radius,#widthCtl)>.ctrl:is(:nth-child(-n+2),:has(#radius))", "grid-column:1/-1!important");
     style("#ctrlGrid:has(#radius,#widthCtl)>.ctrl", "width:100%!important;min-width:0!important");
     style("#ctrlGrid#ctrlGrid>.ctrl:has(#widthCtl,#heightCtl)", "grid-column:auto!important");
    }
    break;
   case "mag01-magnetizace":
    if(!phone){
     block(".induction-breakdown", "166px");
     block(".induction-breakdown .induction-label output", "1.4em");
    }
    if(phone){
     block("#graphScaleNote", "40px");
     block(".induction-label output", "19px");
    }
    break;
   case "mag02-hystereze":
    if(!phone){
     inline("#play", "11em");
     block("#play", "2.2em");
    }
    if(phone) inline("#play", "10.8em");
    break;
   case "mag03-hysterezni-ztraty":
    if(!phone){
     block("#insight", "4.7em");
     block("#mechanismCaption", "2lh");
    }
    break;
   case "mag04-virive-proudy":
    if(!phone){
     block("#physicalExplanation", "max(134px,calc(3lh + 18px))");
     block(".wave-legend", "1.4em");
     block(".card:has(#circuit) .signal", "6.14em");
    }
    if(phone) inline("#play", "9.4em");
    break;
   case "mat-derivace":
    if(!phone) block(".side .math-readout", "4.62em");
    if(phone){
     style(".side #values", "min-block-size:97px!important;align-content:space-evenly!important");
     style("#controls#controls:has(#range-time)", "display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:33px 34px minmax(114px,auto)!important");
     style("#controls #play", "grid-area:1/1/2/3!important");
     style("#controls .fit-axes", "grid-area:1/3/2/5!important");
     style("#controls #reset-experiment", "grid-area:1/5/2/7!important");
     style("#controls>select", "width:100%!important");
     style("#controls>select:first-of-type", "grid-area:2/1/3/4!important");
     style("#controls>select:nth-of-type(2)", "grid-area:2/4/3/7!important");
     style("#controls>section.phase-sliders", "grid-area:3/1/4/4!important;min-width:0!important;width:100%!important");
     style("#controls>section.phase-sliders:nth-of-type(2)", "grid-area:3/4/4/7!important");
     style("#controls>section.phase-sliders label", "grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:19px 24px!important;gap:0 3px!important");
     style("#controls>section.phase-sliders label input[type=range]", "grid-area:2/1/3/-1!important;width:100%!important");
    }
    break;
   case "mat-diferencial":
    if(phone){
     inline("#controls label output", "6.8ch");
     inline("label:has(>#di)>output", "9ch");
     inline("label:has(>#dg)>output", "10ch");
    }
    break;
   case "mat-operace":
    if(!phone){
     // The first operand and the construction buttons are also used by conjugation.
     style("body[data-fusion-page] main #controls:has(#range-x)", "grid-template-columns:repeat(2,var(--operand)) minmax(7.5em,.35fr) minmax(11.5em,.52fr) var(--actions)!important");
     style("#controls:has(#range-x) .construction-tools", "display:contents!important");
     style("#controls:has(#range-x) .construction-tools label", "grid-area:1/3/2/5!important");
     style("#controls:has(#range-x) #play", "grid-area:2/3!important");
     block("#complexForms>div", "2.7em");
     block("#complexForms+.math-readout #values>.value", "1.7em");
     style(".side:has(.operand-readout) #complexForms:not([hidden])", "min-block-size:7.56em!important;align-content:center!important");
     block(".side #operatorResult:not([hidden])", "3.08em");
     block(".side:has(#operatorResult:not([hidden])) #complexForms>div", "3.02em");
     style(".operand-readout #values:not(:empty)", "grid-template-columns:1fr!important");
     style(".operand-readout #values>.value", "min-height:1.48em!important;padding-block:0!important");
     block(".side:has(.operand-readout) #complexForms>div", "2.51em");
     style(".side .operand-readout #values", "display:grid!important;min-height:1.72em!important;grid-template-columns:1fr!important");
     block(".side:not(:has(.operand-readout)) #complexForms>div", "3.02em");
    }
    if(phone){
     block("#operationWork", "90px");
     block("main .side .operand-readout", "9.65em");
     block("main .side #operationWork", "5.85em");
     style("main #controls .construction-tools button", "flex:1 1 43%!important;width:auto!important;min-inline-size:0!important");
     style("main #controls .construction-tools #play:only-of-type", "flex-basis:100%!important");
     style(".side:has(.operand-readout) #complexForms:not([hidden])", "min-block-size:146px!important;align-content:center!important");
     block(".side:not(:has(.operand-readout)) #values:not(:empty)", "23px");
    }
    break;
   case "mat-slozky":
    if(!phone){
     style("#controls .phase-sliders label:has(:is(#range-A,#range-B,#range-C))", "grid-template-columns:4.55em 3em minmax(0,1fr)!important");
     block(".sequence-readings .math-readout #formula:not(:has(.matrix-panel))", "6.35em");
    }
    if(phone){
     block(".sequence-measurements #values>.value:nth-child(-n+2)", "46px");
     style("#formula .matrix-work", "min-height:44px!important;align-content:start!important");
     style("main #controls:has(#range-A)>:is(select,.phase-sliders,#fieldComposition)", "flex:0 0 100%!important;width:100%!important");
     style("main #controls #fieldComposition", "order:-1!important;min-height:34px!important;height:34px!important");
     style("main #controls:has(#range-A)>:is(button,label):where(:not(#fieldComposition))", "flex:0 0 36%!important;width:auto!important;min-width:0!important;height:44px!important");
     style("main #controls:has(#range-A)>#reset-experiment", "flex:0 0 18%!important;margin-left:auto!important");
     style("main #controls:has(#range-A)>label", "display:flex!important;flex-direction:column!important;gap:0!important;align-items:stretch!important");
     style("main #controls:has(#range-A)>label input", "flex:1!important;width:100%!important");
     block("#values>.value:nth-child(-n+2)", "46px");
     block("#formula", "23px");
    }
    break;
   case "mat-vektorove-pole":
    if(!phone){
     block("aside label:has(#gain)", "2.8em");
     block("#meter>div", "1.5em");
     style("aside label:has(#gain)", "display:grid!important;grid-template-rows:minmax(1.55em,auto) auto!important;align-content:start!important");
     style("aside label:has(#gain)>#gain", "grid-column:1/-1!important;grid-row:2!important;width:100%!important");
    }
    if(phone){
     style("label:has(>#gain)", "display:grid!important;grid-template-columns:1fr auto!important;grid-template-rows:minmax(19px,auto) 24px!important");
     style("label>#gain", "grid-column:1/-1!important;width:100%!important");
     block("aside #meter>div", "22px");
    }
    break;
   case "sm01-princip":
    inline("#fieldSource", "15.8em");
    if(!phone){
     block(".inspector .status", "2lh");
     block(".inspector .energy-flow", "2lh");
     style("#excitationName", "min-inline-size:10.1em!important;display:inline-block");
     block("#energyFlow", "3lh");
    }
    if(phone) style("#excitationName", "min-inline-size:9.9em!important;display:inline-block");
    break;
   case "sm02-schema":
    style(".phasor-card #focusNote", "display:block!important;min-height:68px!important");
    if(!phone) block(".phasor-card .phasor-footer .legend", "3.3em");
    break;
   case "sm03-torque":
    if(!phone){
     block(".graph-panel .equations", "270px");
     inline("#rotorExampleTitle", "10em");
     inline("#rotorRelation", "4.7em");
    }
    if(phone){
     block(".graph-panel .equations", "301px");
     inline("#rotorExampleTitle", "9.6em");
    }
    break;
   case "sm04-transients":
    if(!phone) inline("#play", "11.5em");
    if(phone) inline("#play", "11.25em");
    break;
   case "sm05-isolated":
    if(!phone) block("#status", "3.1em");
    break;
   case "sm06-torque-origin":
    if(phone) block("#eq2", "68px");
    break;
   case "sm07-dq":
    if(phone) block(".machine-card .card-head", "74px");
    break;
   case "sm09-pmsm-phasor":
    if(phone) style(".trace-legend", "min-height:2lh!important;align-content:start!important");
    break;
   case "sm10-pmsm-drive":
    if(!phone){
     style(".parameter-panel", "min-height:170px!important;grid-template-rows:105px 45px!important");
     block(".parameter-panel>.controls", "105px");
     block(".parameter-panel .mode-options", "45px");
     block("#lowerLegend", "62px");
     style("#mapLegend", "min-block-size:3em!important;align-content:start!important");
     block("#mapHint", "2.6em");
    }
    if(phone){
     block(".parameter-panel", "302px");
     block("#lowerLegend,#upperLegend", "38px");
     block(".parameter-panel .controls", "242px");
     block("main[data-pmsm=drive]>.topline", "32px");
     block(".parameter-panel .mode-options", "60px");
     style("#simulation", "min-height:60px!important;align-content:start!important");
     style("#runState", "flex-basis:100%!important");
     style("#mapLegend", "min-block-size:60px!important;align-content:start!important");
     style(".parameter-panel .controls", "align-content:start!important");
     style(".parameter-panel .control", "flex-grow:0!important");
     style("#mapLegend#mapLegend", "min-block-size:6.15em!important;align-content:start!important");
    }
    break;
   case "sm11-v-curves":
    if(!phone){
     inline("#plotTitle", "12em");
     inline("#sweep", "8.5em");
    }
    if(phone){
     block(".results .readouts", "92px");
     block(".results #status", "36px");
     inline("#plotTitle", "11.5em");
     style("#sweep", "flex:0 0 130px!important;min-inline-size:130px!important");
    }
    break;
   case "sm12-synchronizing":
    style("#dampingOut", "min-inline-size:7ch!important;display:inline-block;text-align:end");
    inline("#close", "8.6em");
    if(!phone){
     block(".connection-card #status", "84px");
     block("#phasorNote", "4.5em");
    }
    if(phone){
     block(".connection-card #switch", "120px");
     block(".connection-card #status", "45px");
     block(".connection-card", "325px");
     inline("#pause", "8em");
     inline("#timeOut", "6ch");
    }
    break;
   case "sm13-mereni":
    if(!phone){
     inline("#quantity", "9.1em");
     inline("#series", "11.2em");
    }
    break;
   case "tocive-pole":
    if(phone) block(".plotlegend", "42px");
    break;
   case "tr01-matematicky":
    if(!phone) block(".chapter", "69px");
    break;
   case "tr02-magnetizacni":
    if(phone){
     inline("#play", "8em");
     style("#outPhase", "min-inline-size:6ch!important;text-align:end");
    }
    break;
   case "tr03-schema":
    if(phone) block("#change", "29px");
    break;
   case "tr04-pricna-vetev":
    if(!phone) block(".tr04-circuit #blueCircuitNote", "2lh");
    if(phone) block(".tr04-readings .mmf", "63px");
    break;
   case "tr05-rozptylova-reaktance":
    if(!phone){
     style("#rmsOverview.tr05-results :is(th,td,.katex)", "font-size:var(--lesson-text,16px)!important;line-height:1.15!important");
     style("main[data-transformer-lesson]>.duo", "grid-template-rows:minmax(0,1fr) 294px!important;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr)!important");
     inline(".duo>.panel", "0");
     block(".tr05-circuit .circuit-links", "119px");
    }
    break;
   case "tr06-hodinove-cislo":
    if(!phone){
     inline("#next", "10.4em");
     style(".guide:has(#warning:not([hidden]))", "grid-template-columns:auto minmax(0,1.1fr) minmax(0,1fr) auto!important");
     style(".guide #warning", "margin:0!important;padding:.3em .6em!important;line-height:1.28!important");
    }
    if(phone){
     block(".formula #formula", "27px");
     block(".panel .result", "55px");
     style(".guide #warning", "grid-column:1/-1!important;margin:0!important;padding:.2em .5em!important;line-height:1.25!important");
     style(".guide #warning[hidden]+.same-sequence", "display:block!important;grid-column:1/-1!important;padding:.2em .5em!important;line-height:1.25!important;color:var(--muted)");
     style(".guide>.nav", "grid-row:2!important");
    }
    break;
   case "tr08-zkratovy-proud":
    inline("#cursorOut", "9ch");
    style("#mainLegend", "min-inline-size:9.85em!important;display:inline-block!important");
    if(!phone){
     style(".side .schema-body", "grid-template-columns:minmax(0,1fr) 35%!important");
     block(".side #detailCard", "172px");
     reserve(".side #detailCard[hidden]", "block");
     inline(".side .schema-parameters", "0");
     block(".side .envelope-results", "174px");
     inline("#currentScaleOut", "6.6ch");
     inline("#phaseView", "3.8em");
    }
    if(phone){
     block(".graph-card .legend", "51px");
     block(".layout .side", "606px");
     style("#timeMode", "flex:none!important;inline-size:7.3em!important");
    }
    break;
   case "tr09-mereni":
    style("#voltUnit", "display:inline-block!important;min-inline-size:1.55em!important");
    style("#acValue", "min-inline-size:6em!important;text-align:end");
    style("#lab #station #choices:has(#feed)", "display:grid!important;grid-template-columns:1fr minmax(8.7em,auto) 1fr!important;align-items:center!important");
    style("#lab #station #choices #feed", "width:9em!important");
    style("#choices:has(#feed)>span", "text-align:end");
    if(!phone){
     style("#lab #station #liveCurve .panel-head", "min-block-size:3.18em!important;align-items:center!important");
     reserve("#protocol .srow:has(#acNominal) #acNominal[hidden]", "inline-block");
     style("#protocol .srow:has(#acNominal)", "display:grid!important;grid-template-columns:1fr 1fr 1fr!important");
     style("#protocol .srow:has(#acNominal)>button", "min-width:0!important;width:100%!important;white-space:normal!important;padding-inline:1px!important;align-self:stretch!important");
     style("#protocol .srow:has(#acNominal)", "grid-template-rows:1.78em!important");
     style("#protocol .srow:has(#acNominal)>button", "min-height:0!important;height:100%!important");
     style("#protocol:has(#acNominal)", "row-gap:5px!important");
    }
    break;
   case "tr10-naprazdno":
    inline("#trDeg", "4ch");
    inline("#play", "7em");
    inline("#trLength", "5ch");
    reserve("#trLonger[hidden]", "inline-block");
    inline("#trNow", "11ch");
    inline("#timebaseOut", "12ch");
    inline("#trLeft #trPower", "7.6em");
    style("#slowFactor", "min-inline-size:6ch!important;text-align:end");
    if(!phone){
     block("#channelMenu:has(#trProbeMode) label:has(#trProbeMode)", "2lh");
     style("#trDesk #trLength", "min-width:8.8em!important;flex:none!important");
     inline("#trDesk #slowFactor", "3.1em");
     inline("#trDesk #trNow", "8em");
     reserve("#trDesk #trLonger[hidden]", "inline-block");
     inline("#trDesk #play", "8.6em");
     inline("#lab #trRun,#lab #trPower", "8.2em");
    }
    if(phone){
     style("#chooseMode", "min-height:86px!important;align-content:start!important");
     style("#trLeft>.srow:has(#trTools)", "flex-wrap:nowrap!important");
     style("#trTools button", "padding-inline:4px!important");
     style("#trLeft #trPower", "padding-inline:5px!important");
     style("#trLeft>.srow:has(#wireAll)", "min-height:68px!important;align-content:start");
     style("#trJumps", "flex:1 0 100%!important");
    }
    break;
  }
  return css;
 }
 function installPanelSpace(doc,win){
  let host=win;try{if(win.top.location.hash)host=win.top}catch{}
  const style=doc.createElement('style');style.dataset.panelSpace='';doc.head.append(style);
  function sync(){
   const id=host.location.hash.slice(1).split(/[?&]/)[0];
   const desktop=panelCSS(id,false),phone=panelCSS(id,true);
   const css='@media(min-width:851px){'+desktop+'}@media(max-width:600px){'+phone.replace(/(^|})([^{}]+){/g,'$1:is(html,#tel#tel#tel) body $2{')+'}';
   if(style.textContent!==css)style.textContent=css;
  }
  sync();if(host===win)win.addEventListener('hashchange',sync);
 }
 function install(doc){
  if(!doc||doc.__hfInstalled||!doc.defaultView||!doc.head||!doc.body)return;
  const win=doc.defaultView;
  if(!doc.querySelector("style[data-panel-space]"))installPanelSpace(doc,win);
  if(doc.body.dataset.fusionPage==='em25-relativita'||doc.querySelector('#chapterName+#steps'))return;
  doc.__hfInstalled=true;win.HiFyzikoGraphics=api;win.HiFyzikoTokens=tokens;
  const style=doc.createElement('style');style.dataset.labGraphics='';
  // FU15 has no text inside its rapidly replaced particle paths and cells.
  // Keep the shared controls, measurement API and screen roles. Avoid matching
  // selectors for other lessons against every instance of the repeated lattice.
  const particlesOnly=doc.body.dataset.fusionPage==='fu15-vodivost'||
   (doc.getElementById('metalDetail')&&doc.getElementById('plasmaDrift'));
  style.textContent=tokens.stylesheet+(particlesOnly?uiCSS:css);doc.head.append(style);
  const scope=doc.getElementById('app')||doc.querySelector('main')||doc.body;
  let frame=0,timer=0,current=new Set;
  const set=(el,key,v)=>{
   const name='--ink-'+key,val=v.toFixed(3)+'px';
   if(el.style.getPropertyValue(name)!==val)el.style.setProperty(name,val);
  };
  const later=()=>{if(!frame)frame=win.requestAnimationFrame(update)};
  const resize=new win.ResizeObserver(later);
  const watched=new win.MutationObserver(ms=>{if(ms.some(m=>m.oldValue!==m.target.getAttribute('viewBox')))later()});
  const discover=()=>{
   later();win.clearTimeout(timer);timer=win.setTimeout(later,260);
  };
  function nested(f){try{install(f.contentDocument)}catch{}}
  function update(){
   frame=0;
   const w=innerWidth,roles=screen(w),outer=frameScale(win);
   const area=scope.querySelector('.workspace:not(.imported-workspace)')||scope;
   const z=outer*(area.getBoundingClientRect().width/area.offsetWidth||1);
   const found=new Set, batch=[];
   for(const svg of scope.querySelectorAll('svg:not(.katex svg)')){
    if(svg.ownerSVGElement||svg.clientWidth<85||svg.clientHeight<35||svg.closest('button:not(#stationOverview),.katex,defs,[hidden]'))continue;
    const m=svg.getScreenCTM();if(!m)continue;
    const unit=Math.hypot(m.c,m.d)*outer;
    if(unit<.01)continue;
    const id=svg.id, kind=svg.dataset.graphicRole||(chart.test(id)?'plot':'scene');
    found.add(svg);batch.push({svg,unit,kind,id});
   }
   if(current.size!==found.size||[...current].some(s=>!found.has(s))){
    resize.disconnect();watched.disconnect();
    for(const v of found){resize.observe(v);watched.observe(v,{attributes:true,attributeOldValue:true,attributeFilter:['viewBox']})}
    current=found;
   }
   set(scope,'body',roles.body/z);set(area,'body',roles.body/z);set(area,'ui',roles.ui/z);set(area,'legend',Math.min(roles.legend,spec.legendLimit)/z);
   for(const {svg,unit,kind,id} of batch){
    if(svg.dataset.labInk!==kind)svg.dataset.labInk=kind;
    for(const key of ['body','gauge','tick','axis','grid','curve','zero','dense'])set(svg,key,roles[key]/unit);
    set(svg,'chart',Math.min(roles.tick/unit,22));
    set(svg,'row',Math.min(w<spec.desktop?25:15,roles.dense/unit));
    set(svg,'slot',Math.min(id==='bc-machine'?38:24,roles.dense/(unit*(id==='bc-machine'?.66:1))));
    set(svg,'gate',Math.min(17,roles.dense/unit));
    set(svg,'bldc',Math.min(id==='bc-machine'?30:32,roles.dense/unit));
   }
   scope.querySelectorAll('iframe').forEach(nested);
  }
  doc.addEventListener('load',e=>{if(e.target.localName==='iframe')nested(e.target)},true);
  win.addEventListener('resize',discover);
  win.addEventListener('hashchange',discover);
  doc.addEventListener('fullscreenchange',discover);
  doc.addEventListener('change',discover,true);
  new win.MutationObserver(discover).observe(scope,{childList:true});
  discover();
 }
 window.HiFyzikoGraphics=api;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>install(document),{once:true});
 else install(document);
})();
