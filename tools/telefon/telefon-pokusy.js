(()=>{
'use strict';
window.phoneSource=(source,id)=>{
 if(/^fu\d/.test(id))return window.phoneFusionSource?.(source,id)??source;
 if(id==='em11-pwm'||id==='em13-jednofazovy'){
  // Keep the diode name to the right of the branch, below its voltage arrow.
  return source.replace("math(x+14,y-15,'D_'+suffix,28)","math(x+42,y+29,'D_'+suffix,28)");
 }
 if(id==='em18-vykon')return source.replace('if(!micro){\n        const axis=basis', 'if(micro){ctx.translate(485,261);ctx.scale(1.34,1.34);ctx.translate(-485,-261);}if(!micro){\n        const axis=basis');
 if(id==='em08-stridac')return source
  .replace('const top=19,bottom=height-4','const top=39,bottom=height-4')
  .replace("line(right-177,10,right-161,10,colors[0],2.5)+label(right-156,14,'Tranzistor')","line(200,24,222,24,colors[0],3)+label(230,31,'Tranzistor')")
  .replace("line(right-67,10,right-51,10,colors[1],2.5)+label(right-46,14,'Dioda')","line(468,24,490,24,colors[1],3)+label(498,31,'Dioda')")
  .replace("math(a+49,y,'D_'+n,44)","math(a+61,y,'D_'+n,44)")
  .replace("math(a-23,y+35,'V_'+n,44)","math(a-(j?16:23),y+35,'V_'+n,44)");
 if(id==='em12-pulzni')return source.replace("math(diode,16,'D_1')","math(diode+4,12,'D_1')")
  .replace("math(middle-28,cy,'V_1',32)","math(middle-34,cy,'V_1',32)");
 if(id==='em14-stridavy')return source.replace("math(239,62,'V_1',32)","math(239,58,'V_1',32)")
  .replace("math(169,137,'V_2',32)","math(166,131,'V_2',32)");
 if(id==='em09-diody'){
  // Keep the source formulae. Put each scope of validity above its equation.
  const narrow=(value,tex)=>{
   const rows=value.replace('\\begin{aligned}','').replace('\\end{aligned}','').split('\\\\');
   if(!rows.every(row=>row.includes('&&\\text{')))return tex(value);
   return rows.map(row=>{
    const [formula,caption]=row.split('&&');
    return tex(caption.trim())+'<br>'+tex(formula.trim().replace('&=','='));
   }).join('<br><br>');
  };
  return source.replace('tex(lesson.derivation)',()=> '('+narrow.toString()+')(lesson.derivation,tex)');
 }
 if(id!=='em06-vlna')return source;
 return source
  .replace("const left=42,top=opt.compact?96:79,bottom=64,gap=20,panel=(w-left-(opt.compact?30:20)-gap)/2,size=Math.min(panel-70,h-top-bottom),y=top+(h-top-bottom-size)/2,plots=[];", "const top=74,bottom=65,gap=80,size=Math.min(w-105,(h-top-bottom-gap)/2),plots=[];")
  .replace("const px=left+n*(panel+gap),signed=","const px=(w-size-28)/2,y=top+n*(size+gap),signed=")
  .replace("px+size/2,opt.compact?72:57,", "px+size/2,y-26,")
  .replace("if(n===0){line(c,b,[b[0]-4", "{line(c,b,[b[0]-4")
  .replace("'tickz'+k","'tickz'+n+'_'+k")
  .replace("if(n===0)label(L,'zaxis',","label(L,'zaxis'+n,")
  .replace("w*.73,h-12","w*.5,h-12");
};
const common=`
html.telefon,html.telefon body{--fusion-fit:1;--lesson-screen-growth:1;--electron-portrait-fit:1;--module-scene-scale:1;--lesson-ui-scale:1;--lesson-text:14px;--lesson-heading:16px;--lesson-equation:16px;--lesson-detail:13px;width:100%;margin:0;padding:0;min-width:0;height:auto;min-height:100%;overflow:visible;zoom:1;transform:none;text-size-adjust:100%;-webkit-text-size-adjust:100%;font-size:14px}
body>main{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:6px;min-width:0;width:100%;max-width:100%;margin:0 auto;padding:5px;height:auto;min-height:0;max-height:none;overflow:visible;zoom:1;transform:none;position:relative;inset:auto}
main>*,main :is(section,nav,aside,fieldset,label,button,select,output){min-width:0;box-sizing:border-box;max-width:100%}
main>*{flex:none;height:auto;margin:0;min-height:0}
main :is(button,select,summary){font:550 13px/1.2 system-ui;min-height:33px;height:auto;white-space:normal;padding:5px 7px;touch-action:manipulation}
main input[type=range]{min-width:46px;max-width:100%;height:24px;flex:1 1 60px;touch-action:pan-y;margin:0}
main :is(label,.control,.key,output,fieldset){font:400 13px/1.25 system-ui}
main :is(input[type=checkbox],input[type=radio]){width:17px;height:17px;margin:0 3px 0 0;flex:none}
main :is(h2,h3){font:700 15px/1.24 system-ui;white-space:normal;min-width:0;max-width:100%;margin:0}
main>header{display:flex;align-items:center;flex-flow:row wrap;gap:5px;padding:2px 0 4px;position:relative;width:100%;overflow:visible}
main>header a.back{display:grid;place-items:center;min-height:40px;width:40px;min-width:40px;flex:none;padding:0;font-size:0}
main>header a.back::before{content:'←';font:600 21px/1 system-ui}
main>header a.back::after,main>header a.back>span,main>header h1::before,main>header button.phone-full{display:none}
main>header h1{order:0;flex:1 1 0%;margin:0;padding:0;font:700 clamp(17px,4.4vw,20px)/1.16 system-ui;min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}
main>header button.phone-guide{margin:0 0 0 auto;width:64px;min-width:64px;min-height:40px;flex:none;font-size:13px;line-height:1.2}
main>header>:is(div,label,select):not([hidden]){order:2;display:flex;flex:1 1 290px;align-items:center;justify-content:space-between;gap:6px;min-width:0;max-width:100%;margin:0;padding:0}
main>header select{flex:1 1 0;max-width:100%;width:0}
main>header [data-header-control]:not([hidden]),main>header>label:not([hidden]){flex:1 1 100%}
.plothead>div:has(#homeView) #passage{order:10}
.power-stage .lesson-panel #relation{min-height:41px}
main :is(.plothead,.bridgeHead,.field-heading,.scene-heading,.probe,.scopeScale){flex-wrap:wrap;gap:5px;min-width:0;max-width:100%;height:auto}
main :is(.plothead,.bridgeHead,.scopeTitle){align-items:center}
main .katex{font-size:1.04em}
main :is(canvas,svg):not(svg *, .katex *){max-width:100%;min-width:0}
main :is(.controls,.toolbar,.transport,.timeline):not([hidden]){display:flex;align-items:center;flex-flow:row wrap;gap:5px;padding:6px;min-width:0;height:auto;max-height:none;overflow:visible}
main :is(.controls,.transport,.toolbar)>label:not([hidden]){display:flex;align-items:center;flex:1 1 245px;gap:5px;min-width:0;white-space:normal;max-width:100%}
main label>output{margin-left:auto;white-space:nowrap;min-width:max-content;font-variant-numeric:tabular-nums}
main label>select{min-width:0;max-width:100%;flex:1 1 auto}
dialog[open]{box-sizing:border-box;width:min(96vw,640px);max-width:96vw;max-height:92dvh;padding:14px;overflow:auto;overflow-wrap:anywhere;font:14px/1.45 system-ui}
dialog :is(p,li,div,section){min-width:0;max-width:100%}
dialog .katex-display{white-space:normal}
dialog .katex,dialog .katex-html{white-space:normal;max-width:100%}
dialog .katex-html>.base{max-width:100%}
dialog #story{min-width:0;max-width:100%;overflow-wrap:anywhere}
`;
const converters=`
main :is(.workspace,.panel):not([hidden]){display:flex;flex-direction:column;align-items:stretch;min-height:0;min-width:0;width:100%;gap:6px;overflow:visible;flex:none;height:auto;max-height:none}
main .panel{padding:7px}
main :is(#settings,.loadSetup,#loadSetup):not([hidden]):not(:empty){display:flex;flex-flow:row wrap;gap:3px 6px;padding:4px;min-width:0;min-height:0;width:100%;height:auto;max-height:none;overflow:visible}
main :is(#settings,#loadSetup,.loadSetup)>:is(label,div.control):not([hidden]){display:flex;align-items:center;gap:6px;flex:1 1 286px;min-width:0;min-height:30px;max-width:100%;height:auto;padding:0 2px;white-space:normal}
main :is(#settings,#loadSetup,.loadSetup) :is(span,label,output):not(.katex *){font-size:13px;line-height:1.25}
main :is(#settings,#loadSetup,.loadSetup) output{min-width:max-content;margin-left:auto;text-align:right}
main :is(#settings,#loadSetup,.loadSetup) input[type=range]{flex:1 1 58px;width:65px;min-width:45px}
main :is(#loadOptions,.loadChoices,.scopeTitle,.flowLegend,.key,#key,#readings,#diodeTact,#probes,.probe,.loadChoices,#fsLabel):not([hidden]){display:flex;align-items:center;flex-flow:row wrap;justify-content:flex-start;gap:5px 9px;width:100%;max-width:100%;height:auto;min-height:0;flex:none;white-space:normal;margin:0;font-size:13px}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) main #settings:not(:empty){
 display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:30px;align-content:start
}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) main #settings>.control{grid-column:1;min-width:0}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) #settings>.control:has(:is(#level,#refHz)){grid-row:1}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) #settings>.control:has(:is(#levelAfter,#depth)){grid-row:2}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) #settings>.control:has(#carrier){grid-row:3}
body:is([data-lesson=jednofazovy],[data-lesson=pwm]) #settings>.control:has(#stepMs){grid-row:4}
body[data-lesson=jednofazovy] #settings>.control:has(#afterHz){grid-row:5}
body[data-lesson=jednofazovy] #settings>.control:has(#afterDepth){grid-row:6}
body[data-lesson=jednofazovy] #settings>.control:has(:is(#depth,#refHz,#afterDepth,#afterHz))>span{width:12em;flex:none;white-space:nowrap}
body[data-lesson=pwm] main #settings:not(:empty){min-height:139px}
body[data-lesson=pulzni] main #settings:has(#stepMs){display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:repeat(6,30px);align-content:start}
body[data-lesson=pulzni] main #settings>.control:has(#shape){grid-area:2/1}
body[data-lesson=pulzni] main #settings>.control:has(#duty){grid-area:3/1}
body[data-lesson=pulzni] main #settings>.control:has(#dutyAfter){grid-area:4/1}
body[data-lesson=pulzni] main #settings>.control:has(#stepMs){grid-area:5/1}
body[data-lesson=pulzni] main #settings>.control:has(#carrier){grid-area:6/1}
body[data-lesson=pulzni] main #settings>.control:has(#band){grid-area:6/1}
body[data-lesson=pulzni] main #settings>.control:has(#controlMode){grid-area:1/1}
body[data-lesson=pulzni] main #settings>.control:has(#setpoint){grid-area:3/1}
body[data-lesson=pulzni] main #settings>.control:has(#setpointAfter){grid-area:4/1}
body[data-lesson=pulzni] main #loadSetup:not(:empty){display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:30px;align-content:start}
body[data-lesson=pulzni] #loadSetup>.control:has(#inductance){grid-row:1;grid-column:1}
body[data-lesson=pulzni] #loadSetup>.control:has(#inductance)>span{inline-size:10.2em;flex:none}
body[data-lesson] main .scopeHeader #scopeZero{width:9.6em;min-width:9.6em;flex:none}
body[data-lesson] main #fftSpan{min-width:9.9em}
body[data-lesson] main .transport #play{min-width:6.5em}
main :is(#key,.flowLegend){font-size:12px;gap:4px}
main :is(.bridgeHead,#readings,#diodeTact,.key):empty{display:none}
main :is(.bridgeHead,.probe){flex:none;height:auto;min-height:0}
main :is(#circuit,#diagram){display:block;width:100%;height:clamp(204px,67vw,355px);flex:none;margin:0;min-width:0;min-height:0;max-height:none}
main :is(#scopeZero,#scopeFixed,#scopeScale){padding:4px 5px;font:550 12px/1.16 system-ui;min-width:0;width:auto;flex:1 0 auto}
main :is(.scopeHeader,.scopeHead){display:grid;grid-template-columns: minmax(0,1fr) max-content;gap:4px;align-items:center;min-height:0;height:auto;flex:none;position:relative;overflow:visible;z-index:2}
main .scopeTitle{grid-column:1/-1;justify-content:space-between}
main .scopeScale{display:flex;gap:0;flex-wrap:nowrap;min-width:0;max-width:100%}
main .scopeScale>button{flex:1 0 auto;white-space:nowrap}
main .scopeScale #scopeFixed{min-width:62px}
main .scopeScale #scopeScale{min-width:94px}
main :is(#channelMenu,#channels){position:static;min-width:0;margin:0}
main :is(#channelMenu,#channels) summary{display:flex;align-items:center;justify-content:center;cursor:pointer}
main :is(#channelMenu,#channels) .channelPanel{position:absolute;inset:38px 0 auto auto;width:100%;min-width:0;max-width:100%;max-height:65dvh;overflow:auto;box-sizing:border-box;background:#fff;z-index:8}
main .channelPanel :is(#signals,.choices,.channel-grid){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;min-width:0;max-width:100%}
main .scope :is(#plot,#graph){width:100%;height:var(--phone-scope-height,550px);min-height:235px;max-height:none;flex:none;touch-action:pan-y}
main .scope :is(#plot,#graph) :is(.axisLabel,.axis-label,.plotLegend,.plot-label,.plotNumber,.axis,.tickLabel,.axisText,.scope-legend){font-size:var(--phone-ink,25px);line-height:1.02}
main .scope :is(#plot,#graph) .plotLegend{gap:9px;min-height:0;height:100%}
main .scope :is(#plot,#graph) .plotLegend span:not(.katex *){font-size:inherit}
main .scope :is(#plot,#graph) .trace{stroke-width:3}
main .toolbar{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content}
main .toolbar :is(.timebase,#play){grid-column:1/-1}
main .toolbar .timebase{width:100%}
main .transport label{width:auto;min-height:30px;flex:1 1 230px;max-width:100%;gap:6px}
main .transport input[type=range]{width:70px;min-width:42px}
main #fsLabel{flex:1 1 268px}
main #fsLabel label:first-child{display:flex;align-items:center;flex:1 1 0}
main #diagram .device-name{transform:none;font-size:20px}
main #circuit .math{font-size:16px}
main #circuit .math.device-name{font-size:19px;transform:none}
main>header [data-header-control]:has(#mode:disabled){display:none}
main #readouts{width:100%;min-width:0;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;font-size:12px}
`;
const theory=`
main :is(.bench,.instruments,.power-stage,.stage,.lesson-panel,.side,.scene,.graph,.scope,.specimen,#lab,.sequence-readings):not([hidden]){display:flex;flex-flow:column nowrap;justify-content:flex-start;align-items:stretch;flex:none;gap:6px;min-width:0;width:100%;height:auto;max-height:none;min-height:0;overflow:visible}
main :is(.scene,.graph,.side,.lesson-panel,#lab>section,.stage.graph){padding:6px;box-sizing:border-box}
main :is(.controls,.journey,#tabs,#chapters,#scenes):not([hidden]){display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:4px;padding:4px;max-width:100%;width:100%;height:auto;min-width:0;overflow:visible}
main :is(#backStep,#nextStep){display:none}
main :is(#tabs,#chapters,#scenes) button{flex:1 1 28%;font-size:12px;padding:5px 3px;white-space:normal;min-width:0;min-height:36px;width:auto;height:auto}
main #controls>section:not([hidden]){width:100%;max-width:100%;display:flex;flex-direction:column;align-items:stretch;min-height:0;height:auto;gap:1px;padding:3px 4px;min-width:0}
main #controls>section.phase-sliders strong{font:650 13px/1.1 system-ui}
main #controls>section.phase-sliders label{flex:none}
main #controls>section.phase-sliders{flex:1 1 300px}
main .stage>section.scene svg#plot{height:clamp(210px,58vw,370px)}
main .bench .sum-panel>svg{height:clamp(230px,70vw,370px)}
main .bench .slice>svg{height:clamp(185px,57vw,350px)}
main #lab #tiles figcaption,main #lab #tiles output{position:static;transform:none;padding:0;display:block;margin:0;text-align:center}
main #controls>section.phase-sliders label{display:grid;grid-template-columns:minmax(74px,34%) minmax(50px,auto) minmax(0,1fr);grid-template-rows:auto;gap:5px;align-items:center;min-height:27px;height:auto;margin:0;padding:0}
main #controls>section.phase-sliders label output{grid-area:1/2;width:auto;margin:0;justify-content:flex-end}
main #controls>section.phase-sliders label input[type=range]{grid-area:1/3;min-width:0;width:100%}
main #controls :is(.construction-tools,.construction-tools label){flex-direction:row;align-items:center;flex-wrap:wrap}
main #controls>button{flex:1 1 80px}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto 34px 26px 34px;align-items:center}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .phase-sliders{grid-column:auto;grid-row:1;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .phase-sliders label{grid-template-columns:2em 3em 1fr;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x)>section.construction-tools:not([hidden]){display:contents}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .construction-tools>label{grid-area:3/1/4/3;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .construction-tools>#play{grid-area:4/1;width:100%;margin:0}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x)>#reset-experiment{grid-area:4/2;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .construction-tools>button:not(#play){grid-area:2/2;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x)>.fit-axes{grid-area:2/1;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x) .factor-presets{display:flex;gap:3px;grid-area:2/2;width:100%}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x)>.phase-sliders:has(#range-x){grid-area:1/1}
body[data-fusion-page="mat-operace"] main #controls:has(#range-x)>.phase-sliders:has(#range-u){grid-area:1/2}
body[data-fusion-page="mat-operace"] main .scene #heading{min-height:2lh}
body[data-fusion-page="mat-operace"] main #operationWork{min-height:5.85em}
body[data-fusion-page="mat-operace"] main .operand-readout{min-height:9.65em}
main #controls:has(#range-x) .factor-presets button{min-width:0;width:auto;padding-inline:3px;flex:1 1 auto;white-space:nowrap}
body[data-fusion-page="mat-operace"] main:has(#operatorResult) #controls>button:first-of-type{min-height:43px}
body[data-fusion-page="mat-operace"] main:has(#operatorResult) .side .math-readout{min-height:145px}
body[data-fusion-page="mat-operace"] main #operatorResult{min-height:31px}
main #controls>select{flex:1 1 240px;min-height:34px}
main .graph>svg,main .scene>svg,main .stage>svg, main #phaseWaves {width:100%;height:auto;flex:none;min-height:0;max-height:none;--axis-type:25px}
main .graph>svg:is(#signal,#power){height:clamp(168px,48vw,267px)}
main .graph>svg:is(#scene,#drawing){height:clamp(195px,58vw,390px)}
main .graph>svg#drawing{height:clamp(300px,89vw,470px)}
main #graph .switching-heading text{font-size:calc(var(--hf-ui-note,13px) * 1.8)}
main #graph [data-device-row] .katex{font-size:calc(var(--hf-ui-note,13px) * 1.7)}
main .graph>svg#spectrum{height:clamp(134px,39vw,196px)}
main #readouts>.value{flex-basis:100%}
main :is(.plothead,.sum-heading,.field-heading,.slice-values){display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between;min-height:0;height:auto;white-space:normal}
main .plothead>h2{flex:1 1 190px}
main :is(.plothead,.legend) :is(span,output):not(.katex *){font-size:12px;white-space:normal}
main .plothead>div{display:flex;flex-wrap:wrap;gap:4px}
main .wire-view{height:clamp(242px,68vw,420px);flex:none}
main #legend.legend{height:auto;flex-wrap:wrap}
main #question{display:none}
body[data-fusion-page="mat-vektorove-pole"] main #question{display:block;font-size:15px}
body[data-fusion-page="mat-vektorove-pole"] main #meter{flex-direction:column;align-items:stretch}
main #readouts,main #values,main #complexForms,main #meter {display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;min-width:0;height:auto}
main #values>.value,main #readouts>.value {display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;flex:1 1 145px;gap:3px;min-width:0;width:auto;font-size:14px}
main :is(#readouts,#values) .value *:not(.katex *){white-space:normal;min-width:0}
main :is(#relation,#formula,#auxiliary,#operationWork,.math-readout):not([hidden]){height:auto;max-height:none;max-width:100%;min-width:0;overflow:visible;font-size:15px}
main #lab>section{min-width:0;width:100%;height:auto;flex:none;gap:4px}
main #lab>section.controls {display:grid;grid-template-columns:1fr;gap:4px}
main #lab #fieldWrap{width:100%;height:auto;aspect-ratio:1.4;flex:none}
main #lab #tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto;gap:4px;min-width:0}
main #lab #tiles figure{display:flex;flex-direction:column;align-items:center;width:100%;min-width:0;height:auto;padding:3px;margin:0}
main #lab #tiles svg{width:100%;height:auto;min-height:84px}
main .bench>.magnet-panel{order:-2}
main .bench>.surface-panel{order:-1}
main :is(.delta-controls,#knobs){display:flex;flex-flow:row wrap;gap:4px;min-width:0;height:auto}
main :is(.delta-controls,#knobs)>label{display:flex;align-items:center;min-width:0;width:100%;gap:5px}
main .bench #results{height:auto;min-height:0;gap:5px}
main .bench #results .result{padding:5px;height:auto;font-size:15px}
main :is(#plot,#drawing,#phaseWaves,#signal,#power,#spectrum) foreignObject .axis-label{font-size:25px}
main :is(#plot,#drawing,#phaseWaves,#signal,#power,#spectrum) foreignObject{overflow:visible}
`;
const physics=`
main :is(.workspace,.desk,.controlRail,.desk>aside,.atom-views,.atom-desk,.experiment-desk,.experiment-views):not([hidden]){display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:6px;width:100%;min-width:0;min-height:0;max-height:none;height:auto;flex:none;overflow:visible}
main .desk>.scene{order:-1;height:clamp(395px,110vw,560px);min-height:0;width:100%;flex:none}
main .desk>.scene .legend{flex-wrap:wrap;width:auto;left:4px;right:4px;gap:6px;bottom:4px;font-size:11px}
main .desk .controls {width:100%;min-width:0;min-height:0;height:auto;max-height:none;display:flex;gap:6px;flex-wrap:wrap}
main .desk>aside .controls>*,main .desk #fieldOptions,main .desk .controlRail:not(:has(#chargeList))>* {min-width:0;max-width:100%;flex:1 1 255px}
main .desk .buttons{display:flex;gap:5px}
main .desk>.workspace{order:-1}
main .desk .antenna{height:240px;max-height:none;flex:none}
main .desk .sceneBox{height:clamp(330px,83vw,510px);flex:none}
main .desk .sceneBox .mathlabel{font-size:11px}
main .desk .sceneBox:not([data-mode="wave"]){height:clamp(650px,200vw,1000px)}
main .desk .sceneBox [data-key^="title"]{font-size:13px}
main .desk .sceneBox [data-key="magneticLegend"]{left:50%}
main .desk .sceneBox [data-key^="tickx"]{font-size:10px}
main .desk .sceneBox :is(p,.caption,.sub,.hint,.note){display:none}
main .desk .graphBox{height:242px;flex:none}
main .desk .tabs,.toolbar-group{display:flex;flex-flow:row wrap;align-items:center;justify-content:center;max-width:100%;min-width:0;height:auto;gap:4px;padding:2px}
main .desk .tabs button,.toolbar-group button{flex:1 1 95px;min-width:0;width:auto;font-size:12px}
main .desk :is(fieldset,.optionPair,.measurement){width:100%;min-width:0;max-width:100%;height:auto}
main .desk .measurement table{width:100%;font-size:13px}
main .timeline>#timeValue+span{display:none}
main .atom-views .atom-scene{display:flex;flex-direction:column;flex:none;gap:4px;min-height:0;height:auto}
main .atom-views .atom-scene>svg{width:100%;height:clamp(205px,55vw,350px);flex:none}
main .atom-legend{min-height:0;height:auto;flex-wrap:wrap;padding:6px;font-size:12px}
main .camera{display:flex;gap:4px;flex-wrap:wrap;min-width:0;max-width:100%;height:auto}
main .camera button{padding:4px;font-size:12px;min-width:24px}
main .mode-bar .toolbar-group:not([hidden]){flex:1 1 100%;display:flex}
main .mode-bar .toolbar-group[hidden]{display:none}
main .phone-options{width:100%;min-width:0;box-sizing:border-box}
main .phone-options>summary{display:flex;align-items:center;justify-content:space-between;color:#106554;font-weight:650;border:1px solid #c8dcd7;background:white;border-radius:8px}
main .phone-options>summary:after{content:'＋'}
main .phone-options[open]>summary:after{content:'−'}
`;
function alignSvgLabels(graph,minimumFontSize,webKitOnly=true,followGroups=false,maximumFontSize=Infinity,followBoxes=false){
 const doc=graph.ownerDocument,win=doc.defaultView;
 const userAgent=win.navigator.userAgent;
 if(webKitOnly&&(!/AppleWebKit/.test(userAgent)||/Chrome|Chromium|Edg\//.test(userAgent)))return;
 if(!graph.parentElement||graph.dataset.phoneLabels)return;
 graph.dataset.phoneLabels='true';
 // WebKit can paint HTML in a scaled foreignObject outside its SVG position.
 // Position the same KaTeX markup in the coordinate system of the SVG.
 const parent=graph.parentElement,layer=doc.createElement('div');
 if(win.getComputedStyle(parent).position==='static')parent.dataset.phoneLabelParent='';
 layer.setAttribute('aria-hidden','true');
 layer.dataset.phoneLabelLayer='';
 // A translating label group can move at animation speed without replacing its
 // KaTeX subtree. Move only the existing projected copy in that case.
 const moving=followGroups?new Map():null;
 if(moving){
  new win.MutationObserver(changes=>{
   const changed=new Set(changes.map(m=>m.target).filter(g=>moving.has(g)));
   if(!changed.size)return;
   const offsets=[];
   for(const group of changed){
    const {copy,initial}=moving.get(group),matrix=group.getCTM();
    if(group.getAttribute('display')==='none'){copy.style.setProperty('display','none','important');continue;}
    if(!initial||!matrix||copy.style.display==='none'){draw();continue;}
    offsets.push([copy,matrix.e-initial.e,matrix.f-initial.f]);
   }
   for(const [copy,x,y] of offsets)copy.style.translate=x+'px '+y+'px';
  }).observe(graph,{subtree:true,attributeFilter:['transform','display']});
 }

 // Some moving pole labels update the foreignObject x/y rather than a group transform.
 const boxPositions=followBoxes?new Map():null;
 if(boxPositions){
  new win.MutationObserver(changes=>{
   const boxes=new Set(changes.map(m=>m.target).filter(box=>boxPositions.has(box)));
   for(const box of boxes){
    const {copy,initial}=boxPositions.get(box),m=box.getScreenCTM();
    if(!m)continue;
    const point=new win.DOMPoint(box.x.baseVal.value,box.y.baseVal.value).matrixTransform(m);
    copy.style.translate=(point.x-initial.x)+'px '+(point.y-initial.y)+'px';
   }
  }).observe(graph,{subtree:true,attributeFilter:['x','y']});
 }
 layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
 if(!doc.getElementById('phone-svg-label-style')){
  const styles=doc.createElement('style');styles.id='phone-svg-label-style';
  styles.textContent='html.telefon [data-phone-label-parent]{position:relative}html.telefon [data-phone-label-source]{visibility:hidden!important}html:not(.telefon) [data-phone-label-layer]{display:none!important}';
  doc.head.append(styles);
 }
 parent.append(layer);
 let pending=false;
 const draw=()=>{
  if(pending)return;
  pending=true;
  win.requestAnimationFrame(()=>{
   pending=false;
   if(!graph.isConnected||!doc.documentElement.classList.contains('telefon'))return;
   const fragment=doc.createDocumentFragment(),origin=layer.getBoundingClientRect();
   const viewport=graph.getBoundingClientRect();
   layer.style.clipPath='inset('+[viewport.top-origin.top,origin.right-viewport.right,origin.bottom-viewport.bottom,viewport.left-origin.left].map(value=>Math.max(0,value)+'px').join(' ')+')';
   moving?.clear();boxPositions?.clear();
   for(const box of graph.querySelectorAll('foreignObject')){
    const label=box.firstElementChild, matrix=box.getScreenCTM();
    const interactive='input,select,button,a[href],[tabindex]';
    if(!label||!matrix||label.matches(interactive)||label.querySelector(interactive))continue;
    const scale=Math.hypot(matrix.a,matrix.b);
    if(scale<=0)continue;
    const point=new win.DOMPoint(box.x.baseVal.value,box.y.baseVal.value).matrixTransform(matrix);
    const style=win.getComputedStyle(label),copy=label.cloneNode(true);
    copy.removeAttribute('id');
    for(const child of copy.querySelectorAll('[id]'))child.removeAttribute('id');
    copy.style.cssText+=';position:absolute;transform-origin:top left;margin:0';
    Object.assign(copy.style,{
     left:(point.x-origin.left)+'px',top:(point.y-origin.top)+'px',
     width:box.width.baseVal.value+'px',height:box.height.baseVal.value+'px',
     transform:'matrix('+[matrix.a,matrix.b,matrix.c,matrix.d,0,0].join(',')+')',
     fontFamily:style.fontFamily,fontWeight:style.fontWeight,lineHeight:style.lineHeight,
     textAlign:style.textAlign,gap:style.gap,color:style.color
    });
    copy.style.setProperty('font-size',Math.min(maximumFontSize/scale,Math.max(parseFloat(style.fontSize),minimumFontSize/scale))+'px','important');
    if(Number.isFinite(maximumFontSize))for(const math of copy.querySelectorAll('.katex'))math.style.setProperty('font-size','1em','important');
    copy.removeAttribute('data-phone-label-source');
    label.dataset.phoneLabelSource='';
    if(moving){
     const group=box.parentElement;
     if(group.getAttribute('display')==='none')copy.style.setProperty('display','none','important');
     moving.set(group,{copy,initial:group.getCTM()});
    }
    boxPositions?.set(box,{copy,initial:point});
    fragment.append(copy);
   }
   layer.replaceChildren(fragment);
  });
 };
 new win.MutationObserver(changes=>{
  const includesLabel=n=>n.nodeType===1&&(n.matches('foreignObject')||n.querySelector('foreignObject'));
  if(changes.some(change=>change.target.closest?.('foreignObject')
    ||[...change.addedNodes,...change.removedNodes].some(includesLabel)))draw();
 }).observe(graph,{childList:true,subtree:true});
 new win.ResizeObserver(draw).observe(graph);
 doc.fonts.ready.then(draw);
 draw();
}
window.phoneSvgLabels=alignSvgLabels;
function mount(doc,id,frame){

 const root=doc.documentElement;
 if(doc.querySelector('#phone-lesson'))return;
 const converter=/^em(0[89]|1[0-4])-/.test(id),physical=/^em(06|07|17)-/.test(id);
 root.classList.add('telefon');
 const style=doc.createElement('style');style.id='phone-lesson';
 const maxwell=`
body[data-maxwell-tab="3"] main #handle,body[data-maxwell-tab="3"] main #mxSurfaceTag{font-size:0;padding:2px 6px}
body[data-maxwell-tab="3"] main #handle .katex,body[data-maxwell-tab="3"] main #mxSurfaceTag .katex{font-size:15px}
main #mxProbePin{touch-action:none;width:44px;height:44px;padding:0;line-height:0}
main #mxProbePin svg{pointer-events:none}
main #chapters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
main #chapters button{height:42px;width:100%;padding:3px}
main #chapters button:last-child{grid-column:1/-1}
main #equation .katex{font-size:26px}
main #question{display:block;font-size:16px}
main #meter:not([hidden]){display:grid;gap:6px}
main #meter>div{display:flex;justify-content:space-between;gap:8px}
main .mxDesk aside input[type=range]{display:block;width:100%;flex:none}
`;
 const raw=common+(id==='em24-maxwell'?maxwell:converter?converters:physical?physics:theory);
const prefix=':is(html,#phoneSpecific):is(.telefon,#phoneRule):is(.telefon,#phonePriority)';
 style.textContent=raw.replace(/([^{}]+)\{([^{}]*)\}/g,(_,selectors,rules)=>{
  const selector=selectors.trim().startsWith('html.telefon')?prefix+', '+prefix+' body':prefix+' :is('+selectors.trim()+')';
  return selector+'{'+rules.split(';').filter(Boolean).map(r=>r+' !important').join(';')+'}';
 }).replace(/:is\((main>header [^{}]+?)(::(?:after|before))\)\{/g,':is($1)$2{');
 // Stable space for changing input counts and typeset measurements.
 const stableReadouts={
  'em13-jednofazovy':['#settings:not([hidden]):not(:empty)',206],
  'em14-stridavy':['#loadSetup:not([hidden]):not(:empty)',107],
  'mat-derivace':['.side #values',97],
  'em24-maxwell':['#gaussControls .measurement',95]
 }[id];
 if(stableReadouts)style.textContent+=prefix+' body main '+stableReadouts[0]+'{min-height:'+stableReadouts[1]+'px!important;align-content:start!important}';
 if(id==='em25-relativita')style.textContent='html.telefon body[data-fusion-page] main{--module-scene-scale:1;--compact-frame-width:100%}';
 if(id==='em17-naboje')style.textContent+=`
 ${prefix} body[data-fusion-page] main aside.controlRail{display:flex!important;flex-flow:column nowrap!important;align-items:stretch!important;gap:6px!important}
 ${prefix} body[data-fusion-page] main aside.controlRail>*{height:auto!important;min-height:0!important;flex:0 0 auto!important}
 ${prefix} main .controlRail #chargeList{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
 ${prefix} main .controlRail #chargeList button{height:36px!important;min-height:34px!important}
 `;
 if(id==='mat-diferencial')style.textContent+=`
 ${prefix} body main .bench :is(.sum-panel,.slice){min-height:0!important;height:auto!important;display:flex!important;flex-direction:column!important;flex:none!important}
 ${prefix} body main .bench:has(#sliceI) svg.construction{flex:none!important;min-height:0!important;max-height:430px!important;height:clamp(280px,98vw,430px)!important}
 ${prefix} body main .bench :is(#sliceI,#sliceGap){flex:none!important;min-height:0!important;max-height:340px!important;height:clamp(210px,67vw,330px)!important}
 `;
 // The general phone rules precede the shared panel layout in either load order.
 // A late phone script must not turn a two-row control back into three columns.
 doc.head.insertBefore(style,doc.head.querySelector(':scope > style[data-panel-space]'));
 if(id==='em18-vykon'){
  const legend=doc.getElementById('legend');
  const omitHint=()=>{
   const hint=legend?.lastElementChild;
   if(hint?.textContent==='Tažením otáčejte')hint.hidden=true;
  };
  if(legend)new MutationObserver(omitHint).observe(legend,{childList:true});
  omitHint();
 }
 const h=doc.querySelector('main>header');
 for(const b of h?.querySelectorAll('button')||[]){
  if(/celá obrazovka|ukončit celou/i.test(b.textContent))b.classList.add('phone-full');
  if(/ovládání a výklad/i.test(b.textContent)){b.classList.add('phone-guide');b.setAttribute('aria-label','Ovládání a výklad');b.textContent='Výklad'}
 }
 const back=h?.querySelector('a.back');if(back)back.setAttribute('aria-label','Zpět');
 if(converter){
  const dialog=doc.querySelector('#story')?.closest('dialog');
  if(dialog)new MutationObserver(()=>{
   if(dialog.open)doc.defaultView.requestAnimationFrame(()=>dialog.scrollTo(0,0));
  }).observe(dialog,{attributes:true,attributeFilter:['open']});
  const fixed=doc.getElementById('scopeFixed');if(fixed){fixed.title=fixed.textContent;fixed.textContent='Pevné'}
  const graph=doc.querySelector('.scope #plot,.scope #graph');
  if(graph){
   // The three oscilloscope bands share one viewport, including when a channel group is off.
   const fit=()=>{
    // Keep edge readings inside the viewport, without moving any trace or grid line.
    const vb=graph.viewBox.baseVal;
    if(vb.width&&graph.clientWidth){
     const px=vb.width/graph.clientWidth;
     for(const label of graph.querySelectorAll('foreignObject>.axis')){
      const box=label.parentElement,center=box.x.baseVal.value+box.width.baseVal.value/2;
      const unit=label.querySelector('.katex-html')||label,half=unit.getBoundingClientRect().width*px/2+3;
      const fitX=Math.max(vb.x+half+8,Math.min(vb.x+vb.width-half-12,center));
      box.style.overflow='visible';
      box.setAttribute('transform','translate('+(fitX-center)+' 0)');
     }
    }
    const height=3*158+78;
    if(graph.style.getPropertyValue('--phone-scope-height')!==height+'px')graph.style.setProperty('--phone-scope-height',height+'px');
    const size=Math.max(17,Math.min(29,9300/Math.max(300,graph.clientWidth)))+'px';
    if(graph.style.getPropertyValue('--phone-ink')!==size)graph.style.setProperty('--phone-ink',size);
   };fit();new MutationObserver(fit).observe(graph,{childList:true});
   alignSvgLabels(graph,11);
  }
  const diagram=doc.querySelector('svg#diagram,svg#circuit');
  if(diagram)alignSvgLabels(diagram,8,id!=='em08-stridac');
 }
 for(const svg of doc.querySelectorAll('#signal,#power,#spectrum,svg#scene')){
  if(!svg.matches('svg')||!/^em(19|20|21)-/.test(id))continue;
  const spectrum=svg.id==='spectrum',fft=spectrum||svg.id==='scene';
  svg.setAttribute('preserveAspectRatio','none');
  function adjust(){
   const vb=svg.viewBox.baseVal,sx=svg.clientWidth/vb.width,sy=svg.clientHeight/vb.height;
   if(!(sx>0&&sy>0))return;
   const font=Math.min(fft?41:30,11.8/sx);
   for(const fo of svg.querySelectorAll('foreignObject')){
    const x=fo.x.baseVal.value+fo.width.baseVal.value/2,y=fo.y.baseVal.value+fo.height.baseVal.value/2;
    fo.setAttribute('transform','translate('+x+' '+y+') scale(1 '+(sx/sy)+') translate('+(-x)+' '+(-y)+')');
    fo.style.overflow='visible';
    const label=fo.firstElementChild;if(!label)continue;
    label.style.cssText='font-size:'+font+'px!important;display:flex!important;align-items:center!important;justify-content:center!important;line-height:1!important;white-space:nowrap!important;width:100%!important;height:100%!important;overflow:visible!important';
   }
   if(fft){
    // Keep unit labels and avoid collisions when the frequency axis turns.
    const ticks=[],occupied=[];
    for(const box of svg.querySelectorAll('foreignObject')){
     box.style.visibility='';
     const value=Number(box.querySelector('annotation')?.textContent);
     const rect=box.querySelector('.katex-html')?.getBoundingClientRect();
     if(!rect)continue;
     if(value>=100)ticks.push({box,value,rect});
     else occupied.push(rect);
    }
    const step=svg.clientWidth<500?(spectrum?400:200):100;
    for(const {box,value,rect} of ticks){
     const overlap=occupied.some(r=>rect.right+5>r.left&&rect.left<r.right+5&&rect.bottom+2>r.top&&rect.top<r.bottom+2);
     if(value%step||overlap)box.style.visibility='hidden';
     else occupied.push(rect);
    }
   }
  }
  new MutationObserver(adjust).observe(svg,{childList:true});
  new ResizeObserver(adjust).observe(svg);adjust();
 }
 if(id==='em06-vlna'){
  const opt=doc.querySelector('#fieldOptions');
  if(opt){const d=doc.createElement('details');d.className='phone-options';d.innerHTML='<summary>Možnosti zobrazení pole</summary>';opt.before(d);d.append(opt)}
 }
}
window.phoneLesson=mount;
if(document.body?.dataset.fusionPage&&matchMedia('(max-width:700px),(max-width:980px) and (max-height:540px)'+(navigator.maxTouchPoints>0?'':' and (pointer:coarse)')).matches){
 const run=()=>{mount(document,document.body.dataset.fusionPage);dispatchEvent(new Event('resize'))};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',run,{once:true});else run();
}
})();
