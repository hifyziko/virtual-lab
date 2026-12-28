export const styles=`#sectionView,#sectionView *{box-sizing:border-box}
#sectionView{position:fixed;inset:0;z-index:40;color:#e9f1f3;display:grid;grid-template-rows:68px 1fr 72px;grid-template-columns:1fr clamp(298px,23vw,358px);font:var(--hf-ui-medium)/1.4 var(--hf-family);text-align:left;--cyan:#76dfeb;--gold:#ffbf78;--line:#b8dcec30;--muted:#a8bec8;user-select:none;pointer-events:auto}
#sectionView[hidden],#sectionView [hidden]{display:none!important}
#sectionView{zoom:var(--model-ui,1)}
#sectionView :is(h2,h3,p,aside,nav,header,section,footer){padding:0;margin:0;text-shadow:none;font-family:var(--hf-family);position:static;width:auto;max-width:none;transform:none;letter-spacing:normal}
#sectionView button{background:transparent;cursor:pointer;color:#c3d6dd;border:1px solid transparent;letter-spacing:0;font:var(--hf-strong) var(--hf-ui-normal)/1.3 var(--hf-family);margin:0;min-height:36px;border-radius:5px;padding:7px 12px;transition:background .16s;white-space:nowrap;box-shadow:none}
#sectionView button:hover{background:#234451;color:white}
#sectionView button[aria-pressed=true]{color:var(--gold);background:#47392b;border-color:#bf905b77}
#sectionView button:focus-visible,#sectionView input:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
#sectionView header{grid-column:span 2;display:flex;justify-content:space-between;align-items:center;padding:0 24px;border-bottom:1px solid var(--line);background:#08151df5}
#sectionView .identity{display:flex;align-items:center;gap:14px;font-weight:var(--hf-emphasis);font-size:var(--hf-ui-major)}
#sectionView .identity i{height:28px;width:3px;background:var(--gold)}
#sectionView .unitTabs{display:flex;gap:6px;margin-left:10px}
#sectionView .unitTabs button,#sectionView .back{border-color:var(--line)}
#sectionView .back{color:white}
#sectionView .viewport{position:relative;overflow:hidden;touch-action:none;cursor:grab;min-width:0}
#sectionView .viewport:active{cursor:grabbing}
#sectionView .leader{width:100%;height:100%;position:absolute;inset:0;overflow:hidden;pointer-events:none;margin:0}
#sectionView .caption{position:absolute;background:#0b202bec;border:1px solid #98d7e565;color:#d9edf1;transform:translateY(-50%);padding:5px 10px;min-height:29px;font-size:var(--hf-ui-note);border-radius:4px}
#sectionView .caption[aria-pressed=true]{background:#35291d;color:#ffce90}
#sectionView aside{grid-area:2/2/4/3;min-height:0;overflow:auto;background:linear-gradient(145deg,#102731,#0a1a22);border-left:1px solid var(--line);padding:clamp(15px,2.4vh,30px) 22px;display:flex;flex-direction:column;gap:16px}
#sectionView .kicker{color:var(--cyan);font-size:var(--hf-ui-tiny);line-height:1.55;letter-spacing:.13em;text-transform:uppercase;font-weight:var(--hf-bold)}
#sectionView aside h2{color:#ffcb8d;font-size:clamp(22px,1.79vw,29px);font-weight:var(--hf-emphasis);line-height:1.1;margin:7px 0 11px}
#sectionView p{font-size:var(--hf-ui-medium);line-height:1.48;color:#dae6ea}
#sectionView .law{color:#c0e8ec;font-size:var(--hf-ui-normal);line-height:1.5;padding:10px 0 0;margin-top:8px;border-top:1px solid var(--line)}
#sectionView .plan button{color:#8feaf7;border-color:#76dfeb80}
#sectionView .genparts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#sectionView .genparts button{border:1px solid var(--line);font-size:var(--hf-ui-note);padding:6px;min-height:32px}
#sectionView .stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:14px 0;border-block:1px solid var(--line)}
#sectionView .stats>span{color:var(--muted);font-size:var(--hf-ui-small)}
#sectionView .stats b{font-size:var(--hf-ui-major);display:block;color:white;font-variant-numeric:tabular-nums;font-weight:var(--hf-strong);margin-top:3px}
#sectionView .sliders{display:flex;flex-direction:column;gap:12px}
#sectionView label{display:block;color:#dcebef;margin:0;font-size:var(--hf-ui-normal)}
#sectionView output{float:right;color:var(--gold);font-variant-numeric:tabular-nums}
#sectionView input{display:block;width:100%;height:17px;margin:6px 0 0;accent-color:var(--gold);cursor:pointer}
#sectionView .pair{display:flex;gap:6px}
#sectionView .pair button{flex:1;background:#0d222c;border:1px solid var(--line);font-size:var(--hf-ui-note);padding:7px}
#sectionView button:disabled{opacity:.42;cursor:default}
#sectionView .pair button[aria-pressed=true]{background:#134351;color:#a6f6ff;border-color:#408296}
#sectionView .foot summary{color:#bbdfe7;cursor:pointer;margin:8px 0 5px}#sectionView .foot a{color:var(--cyan);text-decoration:underline}#sectionView .foot{font-size:var(--hf-ui-small);color:#99b2bc;margin-top:auto;line-height:1.45}
#sectionView .tool{position:absolute;bottom:13px;left:16px;right:16px;display:flex;align-items:center;justify-content:space-between;gap:6px;color:#b1c6cd;font-size:var(--hf-ui-small);pointer-events:none}
#sectionView .tool button{pointer-events:auto;font-size:var(--hf-ui-note);padding:4px 10px;background:#0b1b25b3;border-color:var(--line);min-height:31px}
#sectionView .tool .toolset{display:flex;gap:5px}
#sectionView .tool select{pointer-events:auto;font:var(--hf-strong) var(--hf-ui-note) var(--hf-family);color:#d4e5e9;background:#102633;border:1px solid #49717e;border-radius:4px;padding:4px 8px;cursor:pointer;min-height:31px;max-width:145px;margin:0}
#sectionView .tool select:focus-visible{outline:2px solid var(--gold)}
@media(max-width:1210px){#sectionView .tool>span{display:none}}
@media(max-width:755px){#sectionView .tool{left:6px;right:6px}#sectionView .tool .toolset{gap:3px}#sectionView .tool button{font-size:var(--hf-ui-tiny);padding:4px 6px}#sectionView .tool select{font-size:var(--hf-ui-tiny);max-width:103px;padding:0 3px}}
#sectionView .status{position:absolute;background:#0a1a22c9;padding:5px 9px;border-radius:4px;top:17px;left:22px;font-size:var(--hf-ui-note);letter-spacing:.035em;color:#aac0ca;pointer-events:none}
#sectionView .status strong{color:var(--cyan);margin-right:8px}
#sectionView nav{display:flex;align-items:center;justify-content:center;gap:5px;border-top:1px solid var(--line);background:#091820ec}
#sectionView nav em{font-size:var(--hf-ui-tiny);font-style:normal;color:var(--gold);margin-right:8px}
#sectionView nav button{padding:10px 13px}
@media(max-height:805px){#sectionView{grid-template-rows:55px 1fr 58px}#sectionView aside{gap:10px;padding:14px 18px}#sectionView .stats{padding:8px 0}#sectionView .sliders{gap:6px}#sectionView p{font-size:var(--hf-ui-normal)}#sectionView .foot{font-size:var(--hf-ui-small)}}
@media(max-width:1030px){#sectionView nav button{padding:8px 7px;font-size:var(--hf-ui-note)}#sectionView nav em{display:none}#sectionView .identity{font-size:var(--hf-ui-lead)}#sectionView .tool>span{display:none}#sectionView .caption{font-size:var(--hf-ui-tiny);padding:4px 5px}}
@media(max-width:820px) and (orientation:portrait){#sectionView{grid-template-columns:100%;grid-template-rows:50px 1fr 50px 32dvh}#sectionView aside{grid-area:4/1/5/2;border-top:1px solid var(--line)}#sectionView header{grid-column:1;padding:0 8px}#sectionView .identity i,#sectionView .identity>span{display:none}#sectionView .unitTabs{margin:0}#sectionView nav{justify-content:start;padding:0 7px;overflow-x:auto}#sectionView .status{top:6px;left:10px;font-size:var(--hf-ui-tiny)}}
@media(max-height:510px){#sectionView{grid-template-rows:46px 1fr 46px;grid-template-columns:1fr 245px}#sectionView aside{padding:10px}#sectionView nav{justify-content:start;overflow-x:auto}#sectionView .identity>span{display:none}#sectionView .status{top:5px;font-size:var(--hf-ui-tiny)}#sectionView .tool{bottom:4px}}`
