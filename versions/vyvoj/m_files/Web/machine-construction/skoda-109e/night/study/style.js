export const styles=`
:host{position:fixed;inset:0;z-index:21000;display:block;font:14px/1.43 "Segoe UI",Arial,sans-serif;color:#f1f5f5;--dim:#a4b9c3;--line:#354956;--base:#13232d;--ink:#70e1d5;--tone:#6fe5ce;text-align:left;letter-spacing:normal;pointer-events:auto}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
button,select{font:inherit;color:inherit;cursor:pointer;background:#152733;border:1px solid var(--line);border-radius:5px;padding:8px 11px;text-align:left;line-height:1.28}
button:hover,select:hover{border-color:#9bbdc9;background:#213845}
button:focus-visible,select:focus-visible,a:focus-visible{outline:2px solid #f4df9b;outline-offset:2px}
button.on{color:#15252a;border-color:var(--ink);background:var(--ink)}
button:disabled{opacity:.42;pointer-events:none}
a{color:#91d9e8;text-decoration:none}
a:hover{text-decoration:underline}
section,div,header,aside,nav{min-width:0}
main{width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr) clamp(293px,25vw,364px);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:'header header' 'stage info' 'footer info';background:radial-gradient(ellipse at 38% 40%,transparent 35%,#050d1177 100%)}
header{grid-area:header;display:flex;align-items:center;gap:15px;padding:14px 19px;border-bottom:1px solid var(--line);background:#101f29}
.brand{font-size:15px;letter-spacing:.04em;font-weight:650;white-space:nowrap;display:flex;align-items:center;gap:9px}
.brand b,.eyebrow{font:700 11px/1.3 "Consolas",monospace;letter-spacing:.095em;text-transform:uppercase;color:var(--ink)}
.brand b{border:1px solid #497975;border-radius:4px;padding:5px 8px;letter-spacing:.06em}
header .spacer{flex:1}
aside{grid-area:info;background:#111f29f5;border-left:1px solid var(--line);overflow:auto;padding:21px 19px;scrollbar-color:#50687a #13232d}
aside select{width:100%;font-size:13px;margin:9px 0 18px}
h1,h2,p{margin:0}h1{font-size:22px;font-weight:590;line-height:1.18;letter-spacing:-.03em;margin:8px 0}
h2{font-size:15px;font-weight:640;margin:6px 0}
p{margin:9px 0 12px}.muted{color:var(--dim)}.small{font-size:12px;line-height:1.4;color:var(--dim)}.small a{color:#b6d6df}
.tag{color:var(--tone);font:700 12px/1.35 "Consolas",monospace;letter-spacing:.055em;text-transform:uppercase}
.current{color:var(--tone);font-weight:600;line-height:1.34;padding:10px 0;border-block:1px solid var(--line);margin:14px 0}
.views{display:flex;gap:6px;flex-wrap:wrap;margin:15px 0}.views button{font-size:13px;padding:7px 10px}
.views button:first-child{color:#081c1d;background:var(--ink);font-weight:600}
section{margin:16px 0 0;padding-top:13px;border-top:1px solid var(--line)}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:6px}.row button{padding:5px 8px;font-size:12px}
#lab{display:flex;align-items:center;flex-wrap:wrap;gap:7px}#lab label{font-size:12px;color:#c4d6db;cursor:pointer;white-space:nowrap}
#lab input{accent-color:var(--ink);vertical-align:middle}
#lab select{font-size:13px}
#stage{grid-area:stage;position:relative;cursor:grab;touch-action:none;user-select:none;overflow:hidden}
#stage:active{cursor:grabbing}
#pin{position:absolute;top:0;left:0;pointer-events:none}
#pin span{position:absolute;bottom:15px;left:6px;background:#0b1521ee;color:var(--tone);padding:3px 8px;font:bold 13px "Consolas",monospace;border-radius:4px;border:1px solid var(--tone)}
#pin:before{content:'';position:absolute;top:-7px;left:-7px;width:12px;height:12px;border:1px solid white;border-radius:50%}
.hint{position:absolute;left:21px;bottom:17px;color:#98b0bc;font-size:12px;pointer-events:none}
#hud{position:absolute;left:21px;top:20px;right:13px;pointer-events:none}
#summary{font-size:17px;color:#eff8f7;margin:4px 0 10px}
#meters{display:flex;flex-wrap:wrap;gap:7px 21px;color:#c7e2ea;font-size:12px}
#meters b{color:#fff;font:600 16px/1.23 "Consolas",monospace;display:inline-block;margin-right:4px}
#all{position:absolute;right:17px;bottom:13px;cursor:pointer}
footer{grid-area:footer;background:#0e1e28cc;border-top:1px solid var(--line);padding:12px 19px 16px}
#layers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:9px 0}
#layers button{display:flex;align-items:center;font-size:13px;gap:9px;background:#182e3a;text-align:left;padding:9px;min-height:36px}
#layers button:before{flex:none;content:'✓';font:bold 12px 'Segoe UI';text-align:center;line-height:16px;color:#081d21;border-radius:3px;background:var(--mark);width:16px;height:16px}
#layers button[aria-pressed=false]{background:#12202b;color:#a6bbc4}
#layers button[aria-pressed=false]:before{color:transparent;border:1px solid var(--mark);background:none;width:14px;height:14px}
.legend{display:flex;align-items:center;gap:8px;justify-content:space-between}
.legend button{font-size:12px;padding:3px 8px}
#airHold{touch-action:none;user-select:none}
@media(min-width:1350px){#layers button{padding:11px 13px;font-size:14px}}
@media(max-height:736px){header{padding:9px 14px}aside{padding:12px 15px}aside select{margin:7px 0 11px}aside p{font-size:13px;margin:7px 0}section{margin-top:11px;padding-top:10px}footer{padding:7px 15px 9px}#layers{margin:5px 0;gap:5px}#layers button{padding:6px;min-height:28px;font-size:12px}#hud{top:12px;left:14px}.hint{left:15px;bottom:10px}}
@media(max-width:1050px){.brand span{display:none}.hint{font-size:11px}#layers{gap:4px}#layers button{font-size:12px;padding:6px;gap:5px}#lab{gap:5px}header{gap:8px}.hint{max-width:60%}}
@media(max-width:788px){main{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1.35fr) auto minmax(0,.92fr);grid-template-areas:'header' 'stage' 'footer' 'info'}aside{border-left:0;border-top:1px solid var(--line);padding:10px 15px}header{padding:8px}.brand{display:none}header .spacer{display:none}#close{margin-left:auto}#lab select{padding:5px 7px;font-size:12px}.hint{display:none}#meters{gap:5px 13px}#hud{top:8px;left:12px}#summary{font-size:14px;margin:2px 0 4px}#meters b{font-size:13px}#layers button{font-size:11px;gap:4px;padding:4px 6px}#layers{margin:5px 0}footer{padding:6px 10px}footer .small{font-size:11px}#layers button:before{display:none}#layers button[aria-pressed=true]{border-color:var(--mark)}#all{font-size:12px;padding:5px 9px;bottom:6px;right:8px}}
`
