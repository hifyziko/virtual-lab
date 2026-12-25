/* V mobilní kopii se mění jen rozložení vložených pokusů, fyzikální modely a jejich řízení zůstávají společné. */
(() => {
  const css = String.raw`
    :root:root { --fusion-fit:1!important; --compass-fit:1!important; --fit:1!important; --lesson-screen-growth:1!important;
      width:100%!important; height:auto!important; min-width:0!important; overflow:auto!important; position:static!important;
      -webkit-text-size-adjust:100%; text-size-adjust:100%; scroll-padding-block:6px; }
    html body[data-fusion-page] { --module-scene-scale:1!important; --lesson-ui-scale:1!important;
      --lesson-text:14px!important; --lesson-heading:16px!important; --lesson-detail:12px!important; --lesson-equation:17px!important;
      display:block!important; transform:none!important; zoom:1!important; position:relative!important; inset:auto!important; width:100%!important;
      height:auto!important; min-height:0!important; min-width:0!important; overflow:visible!important; margin:0!important; padding:0!important;
      font:14px/1.35 "Segoe UI",system-ui,sans-serif!important; }
    html body[data-fusion-page]>main { box-sizing:border-box!important; position:relative!important; inset:auto!important; transform:none!important; zoom:1!important;
      display:flex!important; flex-direction:column!important; align-items:stretch!important; gap:6px!important; width:100%!important; max-width:none!important;
      height:auto!important; min-width:0!important; min-height:0!important; max-height:none!important; overflow:visible!important; margin:0!important;
      padding:5px max(5px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(5px,env(safe-area-inset-left))!important; }
    html body[data-fusion-page]>main>* {min-width:0; max-width:100%; flex:none!important}
    html body[data-fusion-page]>main>[data-fusion-heading]{
      display:flex!important; align-items:center!important; flex-flow:row wrap!important; height:auto!important; min-height:0!important; width:100%!important;
      position:relative!important; inset:auto!important; margin:0!important; padding:2px 0 5px!important; gap:5px!important; border:0!important; background:none!important;
      overflow:visible!important; }
    html body[data-fusion-page]>main>[data-fusion-heading]>.back{order:-5!important;width:40px!important;min-width:40px!important;height:40px!important;flex:none!important;margin:0!important;padding:0!important;font-size:0!important;display:grid!important;place-items:center!important;box-sizing:border-box!important}
    html body[data-fusion-page]>main>[data-fusion-heading]>.back>span{display:none!important}
    html body[data-fusion-page]>main>[data-fusion-heading]>.back::before{content:'←'!important;font:600 21px/1 system-ui!important}
    html body[data-fusion-page]>main>[data-fusion-heading]>h1::before{display:none!important}
    html.telefon body[data-fusion-page]>main>header[data-fusion-heading]>h1[data-module-number]{order:-4!important; width:auto!important; margin:0!important; padding:0!important;
      min-width:0!important; flex:1 1 calc(100% - 114px)!important; font:700 clamp(17px,4.4vw,20px)/1.16 system-ui!important;
      white-space:normal!important; overflow:visible!important; text-align:left!important }
    html body[data-fusion-page]>main>[data-fusion-heading]>:is(#help,#theory,#import-guide,[data-fusion-full],#full){order:-2!important; margin:0!important; flex:none!important;}
    html body[data-fusion-page]>main>[data-fusion-heading] :is(button,summary){position:relative; inset:auto; min-width:0; margin:0; font-size:13px!important; min-height:32px!important; padding:5px 7px!important;}
    html body[data-fusion-page]>main :is(section,article,aside,fieldset,nav,form,div:not(.katex *),label,select,button,output){min-width:0; box-sizing:border-box}
    html body[data-fusion-page]>main :is(select,button,summary){max-width:100%; min-height:32px; height:auto; white-space:normal; line-height:1.22; padding:5px 7px}
    html body[data-fusion-page]>main input[type=range]{min-width:0; max-width:100%; min-height:24px; margin-block:0; touch-action:pan-y}
    html body[data-fusion-page]>main input:is([type=checkbox],[type=radio]){width:16px;height:16px;flex-shrink:0}
    html body[data-fusion-page]>main :is(h2,h3){white-space:normal; text-wrap:balance; max-width:100%; line-height:1.2}
    html body[data-fusion-page]>main :is(.legend,.actions,.checks,.buttons,.scene-heading,.panel-head,.transport,.toolbar,.wave-readout,.panel>header){flex-wrap:wrap; gap:5px; height:auto; white-space:normal}
    html body[data-fusion-page]>main :is(.legend,.actions,.checks,.buttons,.transport,.toolbar,.wave-readout,.panel>header)>*{min-width:0}
    html body[data-fusion-page]>main :is(.desk,.labLayout,.layout,.experiment,.workspace,.instruments,.panels,.trajectories,.analysis,.comparison:not(table),.lower){
      grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;grid-auto-rows:auto!important; min-width:0!important; height:auto!important;min-height:0!important; gap:6px!important; overflow:visible!important;
    }
    html body[data-fusion-page]>main :is(.desk,.labLayout,.layout,.experiment,.workspace,.instruments,.panels,.trajectories,.analysis,.comparison:not(table),.lower)>*{grid-row:auto!important;grid-column:auto!important;min-width:0!important;}
    html body[data-fusion-page]>main>.desk>aside{width:100%!important;min-height:0!important;height:auto!important;max-height:none!important;overflow:visible!important; padding:8px!important;gap:7px!important;}
    html body[data-fusion-page]>main>.desk>:is(.sceneWrap,.scene){order:-1;position:relative!important;min-height:0!important; height:clamp(335px,105vw,480px)!important;}
    html body[data-fusion-page]>main .desk :is(.sceneTitle p,.modelNote,.eqHint,.scenehead #hint,.scenefoot .small,.sceneReadout #modelLabel){display:none!important}
    html body[data-fusion-page]>main .desk :is(.graphbox,.miniPlot,.measurement){flex:auto!important;height:260px!important;min-height:260px!important;}
    html body[data-fusion-page]>main .desk .controls{gap:7px}
    html body[data-fusion-page]>main :is(.viewTools,.statePresets,.presets){flex-wrap:wrap;gap:4px;}
    html body[data-fusion-page]>main :is(.viewTools,.statePresets,.presets) button{padding-inline:6px!important;min-height:32px!important;white-space:normal!important;}
    html body[data-fusion-page]>main :is(.sceneTitle,.scenehead) h2{line-height:1.2!important; font-size:15px!important}
    html body[data-fusion-page]>main>footer:not(.playback),html body[data-fusion-page]>main>p.source{display:none!important}
    html body[data-fusion-page] dialog {max-width:calc(100vw - 12px)!important;max-height:calc(100dvh - 16px)!important;padding:12px!important;box-sizing:border-box;overflow-wrap:anywhere;white-space:normal}
    html body[data-fusion-page] dialog .katex-display{white-space:normal}

    /* Stejná hlavička jako v hlavním katalogu. Další ovladače vždy začínají pod ní. */
    html body[data-fusion-page]>main>[data-fusion-heading]>:is([data-fusion-full],#full){display:none!important}
    html body[data-fusion-page]>main>[data-fusion-heading]>[data-module-guide]{order:-3!important;flex:0 0 64px!important;width:64px!important;font-size:0!important;margin:0!important;box-sizing:border-box!important;min-height:40px!important}
    html body[data-fusion-page]>main>[data-fusion-heading]>[data-module-guide]::before{content:'Výklad';font:600 13px/1.2 system-ui}
    html body[data-fusion-page]>main>.controls{flex-wrap:wrap;min-height:0;height:auto;gap:6px}
    html body[data-fusion-page]>main .desk :is(aside .controls,aside .control){height:auto;min-width:0}
    html body[data-fusion-page]>main .desk .controls output{white-space:nowrap}
    html body[data-fusion-page]>main .componentBlocks{position:relative!important;inset:auto!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px 8px!important;width:100%!important;margin:0!important;align-self:stretch!important;padding:5px!important}
    html body[data-fusion-page]>main .componentBlocks label{white-space:normal!important;line-height:1.2!important}
    html body[data-fusion-page]>main .componentBlocks input{margin:0 3px 0 0}
    html body[data-fusion-page]>main .componentBlocks legend{font-size:12px!important}
    html body[data-fusion-page]>main .sceneFooter .legend {font-size:12px!important;line-height:1.22!important}
    html body[data-fusion-page]>main .desk .sceneTitle{inset:8px 10px auto}
    html body[data-fusion-page]>main .desk .control select{width:100%;height:auto}
    html body[data-fusion-page]>main .desk .graphbox{width:100%!important}
    /* Připravená reakce, pohyb částice a příslušný průběh. */
    html body[data-fusion-page="fu01-reakce"] main {
      .labLayout{display:flex!important;flex-direction:column;gap:5px}
      .labLayout>.workspace{order:-1;flex:none!important;display:block!important}
      .scene{height:clamp(425px,119vw,540px)!important;min-height:425px}
      .sceneTitle,.graphNote,#lesson,.sceneBottom>span:not(#distance){display:none!important}
      .sceneBottom{bottom:4px;left:8px;font-size:12px}
      .settings{position:static!important}
      .settingsPanel{left:0;right:auto;top:100%;width:100%;max-height:68dvh;overflow-y:auto;z-index:3}
      .controlRail{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:6px;padding:7px;min-height:0}
      .controlRail .controls{display:grid;grid-template-columns:minmax(0,1fr);padding:0}
      .controlRail .controls label:has(select):not([hidden]){display:flex!important;flex-direction:column;gap:3px;align-items:stretch}
      #pairPreset,#reactionBranch{width:100%!important;min-width:0!important;flex:none!important}
      .controlRail .actions{border:0;padding:0;gap:5px}
      .controlRail .actions .countControl,.statusRow{grid-column:1/-1}
      .controlRail .actions .countChoices{grid-template-columns:repeat(5,minmax(0,1fr))}
      .analysisRail{grid-template-rows:auto auto}
      .graphCard{min-height:265px;padding:8px 0}
      .legend{font-size:12px!important}
    }
    html body.fusion-gallery>main { 
      .gallery{height:clamp(420px,68dvh,670px);flex:none}
      .fusion-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
      .fusion-tabs a{grid-column:1/-1;min-height:32px;padding:4px}
      .view h2{inset:6px 5px auto;font-size:14px}
      .view .composition{font-size:13px;bottom:7px}
    }
    html body.fusion-gallery[data-mode=all]>main{
      .gallery{height:clamp(942px,295vw,1230px)}
      .views{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(7,minmax(0,1fr))}
    }
    html body[data-fusion-page="fu03-drift"] main{
      .sceneHead{top:8px;left:8px;right:8px;flex-wrap:wrap;gap:3px}
      .sceneHead p,.sceneFoot>span:not([id]){display:none}
      #sceneMath [data-key=outside]{left:14%!important}
      .sceneFoot{left:6px;bottom:6px;right:6px}
      #lorentzPanel{width:calc(100% - 12px);bottom:6px;right:6px;max-height:calc(100% - 12px);overflow-y:auto}
      #lorentzPanel:not([open]){width:max-content}
      .lorentzDiagram{height:215px}
      .playback{height:auto;min-height:0;max-height:none;grid-template-columns:minmax(0,1fr);grid-template-rows:auto;gap:4px;padding:7px}
      .playback>span:first-child{grid-template-columns:auto minmax(0,1fr)}
      .playback>label{width:100%;height:auto}
      .rail .measurement{height:auto!important;min-height:0!important}
      .measurement .plot{min-height:210px!important}
      #graphMath [data-key=time]{top:auto!important;bottom:0!important;transform:translateX(-50%)!important}
      #graphMath [data-key=xtick2]{display:none}
      .controls :is(#magneticRow,#electricRow,#pitchRow,label:has(#energy)){display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:2px 6px;align-items:baseline;line-height:1.15}
      .controls input[type=range]{grid-column:1/-1}
      #readouts,#companionReadouts{height:auto}
    }
    html body[data-fusion-page="fu04-udrzeni"] main>.desk>.sceneWrap {
      height:clamp(718px,calc(167vw + 86px),851px)!important;
      #scene,#math{top:0!important;bottom:auto!important;height:calc(100% - 141px)!important}
      .viewTools{top:38px;left:6px;right:6px;gap:3px 6px}
      .viewTools label{font-size:12px!important}
      .legend{bottom:55px;left:7px;right:7px;flex-wrap:wrap;gap:7px;font-size:12px!important;}
      .sceneReadout{bottom:8px;right:8px;left:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px}
      .sceneSpeed{display:flex;align-items:center;gap:4px}
      .sceneSpeed input{width:72px}
      #colorScale{width:calc(100% - 24px);left:12px;bottom:79px!important}
      
      
      .unrollPanel{max-width:calc(100% - 12px);right:6px}
    }
    html body:is([data-fusion-page="fu06-divertor"],[data-fusion-page="fu05-rovnovaha"]) main>.desk>.eqScene {
      display:flex!important;flex-direction:column;gap:5px;padding:6px;height:auto!important;
      >:is(.sceneTitle,.componentBlocks,.viewTools,.views,.sceneFooter){position:relative!important;inset:auto!important;min-width:0!important;flex:none!important}
      .views{display:grid;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto;gap:6px}
      .sectionView{height:clamp(390px,120vw,510px);border:0}
      #sectionMath .sectionCallout{font-size:10px!important;padding-inline:0}
      .spaceView{height:clamp(460px,135vw,590px);grid-template-rows:minmax(0,1fr) 150px!important}
      .views[data-view=space] .spaceView{grid-template-rows:minmax(0,1fr)!important;height:clamp(345px,105vw,480px)}
      .sceneFooter .spaceCaption{display:none}
      .coilPanel h2{flex-wrap:wrap;gap:3px;}
      .coilPanel canvas,#coilMath{inset:52px 7px 8px;width:calc(100% - 14px);height:calc(100% - 60px)}
    }
    html body[data-fusion-page="fu07-plazma"] main{
      .scenehead,.scenefoot{flex-wrap:wrap;gap:6px}
      .scenefoot .legend{gap:4px 8px;font-size:12px!important}
      .statePresets{grid-template-columns:1fr 1.6fr 1.15fr}
      .statePresets button{line-height:1.18}
    }
    html body[data-fusion-page="fu09-princip"] main{
      .principDesk>.principScene {height:auto!important;padding:6px!important}
      .principViewport{flex:none!important;height:clamp(340px,100vw,455px)!important}
      .plotLegend,#fieldLegend{flex-wrap:wrap;gap:4px 7px;font-size:12px!important;height:auto}
      #plots{height:208px;flex:none}
      #actionHint{display:none}
    }
    html body[data-fusion-page="fu10-compass"] main{
      .clipbar,.transport{flex-wrap:wrap;gap:4px}
      .clipbar #clipTitle,.subtle,.source{display:none}
      .transport .timeline{flex:1 1 36%}
      .transport .speed{margin-left:auto}
      .chapters{flex-wrap:wrap}
    }
    html body[data-fusion-page="fu11-rekonexe"] main .panel #detailTitle{min-block-size:2lh!important}
    html body[data-fusion-page="fu11-rekonexe"] main .panel .legend:has(#fluxStatus){min-block-size:62px!important;box-sizing:border-box!important;align-content:start!important}
    html body:is([data-fusion-page="fu11-rekonexe"],[data-fusion-page="fu08-ostrovy"]) main{
      .story{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));height:auto;gap:4px}
      .story button{width:100%;min-width:0;white-space:normal;flex:none;min-height:34px}
      .story button:last-child{grid-column:1/-1}
      .transport:has(#timeline){display:flex!important;flex-direction:column;align-items:stretch;grid-template-columns:minmax(0,1fr)!important;height:auto!important}
      .transport .buttons{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px}
      .transport .buttons button{min-inline-size:0!important;white-space:normal!important}
      #stepName{min-inline-size:0;white-space:normal}
      .panel>#cutHint{display:none!important}
      .transport .timeline{width:100%;flex:none}
      .transport .timeline input{width:100%}
      .panel .legend:not(:has(span)){display:none}
      .panel>header>span{display:flex;flex-wrap:wrap;gap:4px}
    }
    html body[data-fusion-page="fu12-lawson"] main{
      .hero{display:flex;flex-direction:column;gap:5px;align-items:stretch;height:auto}
      .modes{display:grid;grid-template-columns:minmax(0,1fr);gap:4px}
      .mode{white-space:normal;min-width:0;height:auto;text-align:left;justify-content:start;padding:5px 8px}
      .hero #nextAction{min-width:0;width:100%;margin:0}
      .stage{height:clamp(230px,65vw,390px);min-height:230px}
      .canvas-note>span:not([id]),.cool-physics-note,.cool-unit,.cool-sliderbox p,.micro-footnote,.temp-footnote,.results .subtitle{display:none}
      .stage .canvas-note{left:5px;top:6px}
      .stage .leak-readout{right:5px;top:6px}
      .cool-energy-head,.cool-results,.factor-line,.micro-scenes,.temps{gap:4px}
      .cool-energy-head>div,.factor-box,.cool-result{min-width:0;padding:6px}
      .panel,.results{padding:9px}
      .cool-times,.cool-note{flex-wrap:wrap}
      .results .results-head{flex-wrap:wrap}
    }
    html body[data-fusion-page="fu13-ohrev"] main{
      >.controls{margin:0}
      >section{grid-template-columns:minmax(0,1fr);gap:6px}
      >section article{grid-column:1!important;grid-row:auto!important}
      >section article>h2{padding:0!important;margin:8px}
      >section article>#polarization{position:static;inset:auto;width:100%;flex:none;height:95px}
      >section article>#orbit{flex:none;min-height:0;height:auto;aspect-ratio:1.7}
      .section-views{display:flex;flex-direction:column;width:100%;height:auto;flex:none}
      .section-views #vessel,.section-views #field-profile{height:auto;width:100%;flex:none}
      #vessel{min-height:225px}
      #field-profile{min-height:78px}
      .wave-readout,article footer{display:flex;flex-wrap:wrap;gap:5px;height:auto!important;min-width:0;padding:5px 8px;white-space:normal}
      .history{margin:0}
      .history #plot{height:auto;width:100%}
      .history #plot text{font-size:20px!important}
      #orbit>text{font-size:29px!important}
      #orbit g[transform="translate(20 300)"]{transform:translate(20px,300px) scale(2)}
      #plot foreignObject span.katex{font-size:21px!important}
    }
    html body[data-fusion-page="fu14-milniky"] main{
      .experiment{display:flex;flex-direction:column}
      .main-scene{display:contents}
      .main-scene figure{order:-2;flex:none;min-height:0;overflow-x:auto;max-width:100%}
      #plant{flex:none;height:auto;max-width:none!important}
      figure:has(#plant) figcaption{position:sticky;left:0;flex-wrap:wrap} figure:has(#plant) button{background:white;border:1px solid #c8d6d5;border-radius:6px;min-width:6em;color:inherit}
      .plant-detail{overflow:auto;width:100%;aspect-ratio:2.8}
      .plant-detail.large #plant{min-width:980px!important}
      #plant.phone-overview text{display:none}
      #plant.phone-overview text.phone-stage{display:block;font-size:45px!important;transform:translateY(25px)}
      #plant.phone-overview text.phone-stage[x="1240"]{transform:translate(-87px,25px)}
      #power-reading{grid-template-columns:minmax(0,1fr)}
      #power-reading dl{grid-template-columns:repeat(2,minmax(0,1fr))}
      #power-reading dl>div{grid-column:auto!important}
      #controls{overflow:visible}
      .milestones{grid-template-columns:minmax(0,1fr)}
      .milestone-source,.experiment-guidance #next-step{display:none}
    }
    html body[data-fusion-page="fu15-nbi"] main{
      .toolbar label:not(:has(#showMicro)){width:100%;grid-template-columns:minmax(0,1fr) auto}
      .toolbar input[type=range]{width:100%}
      .scene #scene{height:clamp(318px,82vw,420px);flex:none}
      #lens{position:absolute;inset:auto 0 4px;height:315px;width:100%;z-index:2;padding:6px;gap:3px}
      #lens .lens-heading,#lens .encounter-caption{flex-wrap:wrap;white-space:normal;height:auto;flex-basis:auto}
      .balance #plot{flex:none;height:210px}
      .balance #phase{min-height:3em!important}
      #mapScale{display:block!important;min-height:1.55em!important}
      #mapScale[hidden]{visibility:hidden}
      .beam-results{grid-template-columns:minmax(0,1fr);height:auto;min-height:0}
      .beam-results dl,.beam-results>div{min-width:0}
      .power-summary{gap:4px}
      .transport{order:-1}
      .transport #seek{order:3;flex:1 1 100%!important;width:100%}
      header[data-fusion-heading]{order:-3}
      .toolbar{order:-2}
    }
    html body[data-fusion-page="fu15-vodivost"] main{
      .experiment-controls{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px}
      .experiment-controls input[type=range]{width:100%}
      .experiment-controls #play{grid-column:1/3}
      .medium>.micro{flex:none;height:clamp(188px,53vw,360px)}
      .medium .micro .selected-caption,.medium .micro .field{font-size:11px!important;top:5px!important}
      .medium .micro>svg{top:26px!important;height:calc(100% - 26px)!important;bottom:0!important}
      .medium .temperature{height:auto}
      .medium .legend,.probe-legend,.detail-heading{display:flex;flex-wrap:wrap;gap:5px;height:auto;justify-content:flex-start}
      .probe-legend,#flightLabel{margin:0 0 5px 12px}
      .detail{height:212px;flex:none}
      .detail-heading h2{margin:6px 12px}
      .probe-readout{font-size:12px}
    }
    html body[data-fusion-page="fu16-eccd"] main{
      .controls{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px}
      .controls input{width:100%}
      .controls label{margin:0}
      .controls button{white-space:normal;margin:0}
      .controls :is(#tune,#doppler-help,#reset){min-height:44px!important;height:auto!important;line-height:1.15!important;white-space:normal!important}
      .legend{flex-wrap:wrap;height:auto;gap:5px;padding:6px 9px;white-space:normal}
      .torus-legend{display:flex!important;flex-wrap:wrap;gap:4px 10px}
      #cloud-state{margin-left:0;flex-basis:100%}
      .panels article>svg{flex:none!important;height:clamp(182px,48vw,325px)!important;width:100%;min-height:0!important}
      .panels article :is(#relax-detail,#ensemble){height:auto!important}
      #relax-detail text{font-size:20px!important}
      #relax-detail text[x="15"][y="19"]{display:none}
      #relax-key{display:none}
      #relax-detail foreignObject .katex{font-size:21px!important}
      .panels article h2 small{display:none}
    }
    html body[data-fusion-page="fu17-rozptyl"] main{
      .canvas-stage{height:clamp(160px,54vw,295px);flex:none}
      .encounters-grid .canvas-stage{height:150px}
      .comparison{font-size:12px}
      .comparison :is(td,th){padding-inline:3px;white-space:normal}
      .readings,.relationship{flex-wrap:wrap}
      .controls .setting{width:100%}
      .controls .setting input{flex:1}
    }
    html body[data-fusion-page="fu18-injektor"] main{
      .toolbar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:5px}
      .toolbar input[type=range]{width:100%}
      .toolbar .gas{grid-column:1/-1;border:0;padding:0}
      .detail{grid-template-columns:minmax(0,1fr)}
      .overview .drawing{flex:none;height:clamp(130px,35vw,230px)}
      .graph .drawing{flex:none;height:205px}
      .graph h2 .katex span{margin-inline:0!important}
      .detail .lens{height:318px}
      .detail #action-caption{font-size:14px;line-height:1.2;padding:4px 7px}
      .detail #explanation{display:none}
      .transport{order:-1}
      header[data-fusion-heading]{order:-3}
      .toolbar{order:-2}
      .transport #seek{flex-basis:100%;order:3}
    }
    html body[data-fusion-page="fu19-tvar"] main{
      .modebar{width:100%;flex-wrap:wrap;gap:4px}
      .modebar button{white-space:normal;flex:1 1 30%}
      .current-controls,.guided-action,.toolbar{height:auto;flex-wrap:wrap;gap:5px;padding:7px}
      .current-controls label,.guided-action label{width:41%}
      .current-controls input,.guided-action input[type=range]{width:32%}
      .current-controls output,.guided-action output{margin-left:auto;text-align:right}
      #currentTask,.section-view .scene-heading>span,.pressure-result ol,.field-note{display:none}
      .toolbar{grid-template-columns:minmax(0,1fr)}
      .toolbar #presets{display:flex;flex-wrap:wrap}
      .drawing{height:clamp(245px,70vw,430px);flex:none}
      .section-view .drawing{height:clamp(330px,96vw,450px)}
      .current-views,.results{grid-template-rows:auto;gap:6px}
      .geometry-bar,.geometry{height:auto;flex-wrap:wrap;gap:6px}
      .geometry{justify-content:space-between;width:100%}
    }
    html body[data-fusion-page="fu20-rezonance"] main{
      .tools,.tools nav,.key,.values,.closure,.slice-head{flex-wrap:wrap;height:auto;gap:5px}
      .tools nav{display:grid;width:100%;grid-template-columns:repeat(2,minmax(0,1fr))}
      .tools{align-content:flex-start}
      .tools #qControl,.tools #probeControl{flex:1 1 44%}
      .tools .amplitude{flex:0 0 calc(50% - 3px)}
      .panel-stage .panels{position:relative;inset:auto}
      article .rotatable{max-height:none;flex:none;width:100%;height:clamp(210px,68vw,400px)}
      article>svg,article .slice svg{height:clamp(174px,52vw,340px)!important;min-height:0;flex:none!important}
      .slice{flex:none}
      article .slice-head{font-size:13px}
      .panels article{padding:8px}
    }
    html body[data-fusion-page="fu21-zareni"] main{
      .controls .timeline{flex-basis:100%}
      .panel{height:clamp(320px,calc(100dvh - 219px),610px)!important;min-height:320px}
      #field-caption{left:5px!important;font-size:12px!important}
    }
    @media(min-width:700px) and (orientation:landscape) {
      html body[data-fusion-page] main .desk>.scene{height:clamp(300px,85dvh,445px)!important}
      html body[data-fusion-page="fu13-ohrev"] main{
        .section-views{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
        .section-views #vessel,.section-views #field-profile{height:clamp(315px,88dvh,475px)}
        >section article>#orbit{height:clamp(250px,73dvh,400px)}
      }
      html body[data-fusion-page="fu15-nbi"] main{
        .toolbar label:not(:has(#showMicro)){width:calc(50% - 5px)}
        .transport #seek{order:0;flex:1 1 36%!important}
        .scene #scene{height:clamp(270px,81dvh,410px)}
      }
      html body[data-fusion-page="fu11-rekonexe"] main .story{grid-template-columns:repeat(4,minmax(0,1fr))}
      html body[data-fusion-page="fu11-rekonexe"] main .story button:last-child{grid-column:span 2}
    }
    html body[data-fusion-page]>main [hidden]{display:none!important}
  `;
  // Původní skupiny zůstávají živé. Stejné uzly aktualizuje pokus i po změně frekvence.
  function stackHeatingCharts(plot){
    if(!plot)return;
    const labels=plot.querySelectorAll(':scope > text');
    if(labels.length!==2)return;
    const dx=Number(labels[1].getAttribute('x'))-Number(labels[0].getAttribute('x'));
    if(!(dx>0))return;
    const row=plot.ownerDocument.createElementNS(plot.namespaceURI,'g');
    let node=labels[1];
    while(node){const next=node.nextSibling;row.append(node);node=next;}
    plot.append(row);
    const wide=plot.ownerDocument.defaultView.matchMedia('(min-width:700px) and (orientation:landscape)');
    function arrange(){
      row.setAttribute('transform',wide.matches?'translate(0 0)':'translate('+(-dx)+' 222)');
      plot.setAttribute('viewBox',wide.matches?'0 0 1260 214':'0 0 624 440');
    }
    arrange();
    wide.addEventListener('change',arrange);
  }
  // Tyto popisky vznikají přímo v kresbě. Úprava se týká jen jejího kontextu.
  function radiationCaptions(canvas){
    const ctx=canvas?.getContext('2d');
    if(!ctx)return;
    const paint=ctx.fillText.bind(ctx);
    const captions=new Map([
      ['Průlet elektronu · boční pohled','Boční pohled'],['Průlet elektronu · čelní pohled','Čelní pohled'],
      ['Natáčení do poloidálního řezu','Natáčení řezu'],['Poloidální průřez plazmatu','Poloidální řez'],
      ['Výkon záření · rel. j.','Výkon [rel. j.]'],['Místo prvního průletu','První průlet'],
      ['Plná čára – dráha elektronu u deuteronu','Plně · s deuteronem'],
      ['Přerušovaná čára – dráha pouze v magnetickém poli','Čárkovaně · jen pole B'],
      ['Oblouky znázorňují šíření záření z jednotlivých průletů.','Oblouky · šíření záření'],
      ['Pohled kolmo k poli','Kolmo k poli'],['Pohled podél pole','Podél pole'],
      ['Dráha s deuteronem','S D⁺'],['Dráha pouze v magnetickém poli','Jen pole B']
    ]);
    ctx.fillText=function(text,x,y,...opt){
      if(canvas.clientWidth>=580||typeof text!=='string')return paint(text,x,y,...opt);
      if(text==='D⁺')return paint(text,x-5,y+11,...opt);
      if(text==='t [ps]')return paint(text,x-13,y-25,...opt);
      const short=captions.get(text)||text.replace('Vychýlení oproti pohybu bez deuteronu: ','Odchylka ');
      if(short===text)return paint(text,x,y,...opt);
      ctx.save();
      ctx.font=ctx.font.replace(/[\d.]+px/,'12px');
      paint(short,x,y,...opt);
      ctx.restore();
    };
  }
  // Výpočet NBI i počáteční měřítko jader potřebují reálnou velikost ještě před událostí load.
  window.phoneFusionSource=(source,id)=>{
    if(id==='fu04-udrzeni'&&source.includes('x=W-106,y=H-112,r=43')){
      if(source.includes("if(c.mode!=='bend'&&(c.mode!=='helix'||c.compose>.98)&&$('particle').checked){const d=M.diagnostic(c,s),inside=")&&source.includes('if(inside)detail(d);')&&source.includes('ctx.restore();graph();readouts();updateScale();')){
        source=source.replace('if(inside)detail(d);','if(inside)drawDetail=()=>detail(d);')
          .replace("if(c.mode!=='bend'&&(c.mode!=='helix'||c.compose>.98)&&$('particle').checked){const d=M.diagnostic(c,s),inside=", "let drawDetail=null;if(c.mode!=='bend'&&(c.mode!=='helix'||c.compose>.98)&&$('particle').checked){const d=M.diagnostic(c,s),inside=")
          .replace('ctx.restore();graph();readouts();updateScale();','ctx.restore();if(drawDetail)drawDetail();graph();readouts();updateScale();');
      }
      source=source.replace('viewOrigin=[W*.49,H*.49]',"viewOrigin=[W*.49,['solenoid','mirror'].includes(c.mode)?(H-95)/2:H*.49]")
        .replace('x=W-106,y=H-112,r=43','x=W<520?W/2:W-106,y=H-91,r=43')
        .replace("ctx.fillStyle='#ffffffed';ctx.fillRect(...box)","ctx.fillStyle='#fff';ctx.fillRect(...box)");
    }
    if(id==='fu18-injektor'&&source.includes('const size=Math.min(13,w/61);')){
      source=source.replace('const size=Math.min(13,w/61);','const size=13;')
        .replace('const px=Math.max(w/2+(x-view.x)*scale,edge+widths[i]/2+8);',
          'if(i!==active)return;const px=Math.min(w-widths[i]/2-6,Math.max(widths[i]/2+6,w/2+(x-view.x)*scale));');
    }
    let seed='';
    if(id==='fu15-nbi'){
      seed='min-height:265px!important';
      // Detail se na telefonu otevírá níže, proto kamera nemusí uvolňovat pravou část plátna.
      source=source.replace('const width=w*(1-.62*focus);','const width=w;');
    }
    if(id==='fu01-reakce')seed='min-height:425px!important;min-width:min(300px,92vw)!important';
    return seed ? source.replace(/<\/head>/i,'<style>.scene canvas#scene{'+seed+'}</style></head>') : source;
  };
  window.phoneFusion=(doc,id,frame)=>{
    const name=doc.body?.dataset.fusionPage||id;
    if(!/^fu[0-9]+-/.test(name)||!doc.head||!doc.body||doc.getElementById('phone-fusion-styles'))return;
    const style=doc.createElement('style');style.id='phone-fusion-styles';style.textContent=css;doc.head.append(style);
    const win=doc.defaultView;
    if(name==='fu14-milniky'){
      const plant=doc.getElementById('plant'),details=doc.getElementById('details');
      const stages=['Tokamak','Parogenerátor','Elektrická síť'];
      for(const text of plant.querySelectorAll('text')){
        if(stages.includes(text.textContent.trim()))text.classList.add('phone-stage');
      }
      const box=doc.createElement('div'),button=doc.createElement('button');
      box.className='plant-detail';plant.before(box);box.append(plant);
      button.type='button';button.textContent='Zvětšit';button.setAttribute('aria-pressed','false');
      plant.closest('figure').querySelector('figcaption').append(button);
      button.onclick=()=>{const large=box.classList.toggle('large');button.textContent=large?'Celek':'Zvětšit';button.setAttribute('aria-pressed',String(large));};
      const compact=()=>plant.classList.toggle('phone-overview',!details.checked&&plant.parentElement.clientWidth<600);
      details.addEventListener('change',compact);
      new win.ResizeObserver(compact).observe(plant);
      compact();
    }
    if(name==='fu16-eccd'){
      const chart=doc.getElementById('relax-detail');
      // Leave space for the first percentage while preserving population names.
      for(const text of chart.querySelectorAll('text[x="17"]')){
        text.setAttribute('textLength',Math.min(177,text.textContent.length*10));
        text.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
    }
    if(name==='fu13-ohrev')stackHeatingCharts(doc.getElementById('plot'));
    if(name==='fu21-zareni')radiationCaptions(doc.getElementById('scene'));
    if(name==='fu03-drift'){
      // Po přepočtu hustoty stupnice odstranit dvě staré značky pod novou stupnicí.
      doc.querySelectorAll('#graphMath [data-key="y3"],#graphMath [data-key="y4"]').forEach(el=>el.remove());
    }
    const forceDetail=doc.getElementById('lorentzPanel');
    if(forceDetail)forceDetail.open=false;
    win.requestAnimationFrame(()=>{if(win.document===doc)win.dispatchEvent(new win.Event('resize'));});
  };
})();
