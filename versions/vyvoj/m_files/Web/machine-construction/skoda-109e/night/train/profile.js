// Souřadnice v metrech od středu stroje a od temene kolejnice.
// Kótovaná délka skříně 16,70 m. Mezilehlé řezy jsou odečty a interpolace
// z bokorysu a fotografií. Nejde o data ze strojírenského CAD.
export const belt=2.588
export const width=1.529
// Game dimensions. X is the centre of the tube, measured from the track
// centreline. The mounting feet are on the outside of the door jamb.
export const boardingRail=Object.freeze({x:1.607,z:.45,radius:.021})
export const radius=.296
export const shoulder=width-radius
export const crownStart=3.454
export const depth=y=>8.35-(y-1.42)*.247
export function corner(x){
 const t=Math.max(0,Math.min(1,(Math.abs(x)-shoulder)/radius))
 return 1-Math.sqrt(Math.max(0,1-t*t))
}
export const curve=x=>.036*x*x+.347*corner(x)
export const top=x=>crownStart-.066*x*x-.046*corner(x)
export function front(x,y,lift=0){
 return [x,y,-depth(y)+curve(x)-lift]
}
export function sideTop(t){
 const a=t*Math.PI/2
 return [width-.317*(1-Math.cos(a))-.102*t**1.67,top(width)+(3.761-top(width))*Math.sin(a)]
}
// Odhad podle bokorysu 109E. Plynulý přechod k vaně sběrače.
export const cabLift=t=>.058*Math.sin(t*Math.PI/2)
export function cabBlend(z){
 const t=Math.max(0,Math.min(1,(Math.abs(z)-5.83)/.51))
 return t*t*(3-2*t)
}
export function cap(x,t,lift=0){
 const a=t*Math.PI/2,[w,h]=sideTop(t)
 const u=x*width/w,y0=top(u)
 const edge=top(width)
 const y=h+(y0-edge)*(1-Math.sin(a))+cabLift(t)+.054*(1-(x/w)**2)*Math.sin(a)
 const z=depth(y0)-curve(u)-.092*Math.sin(a)-.323*(1-Math.cos(a))
 return [x,y+lift*Math.sin(a),-z-lift*Math.cos(a)]
}
export function halfPane(v){
 const t=Math.min(1,v/.204)
 return .764+.168*Math.sqrt(1-(1-t)**2)+.184*v
}
export function pane(x,v,lift=0){
 return front(x,belt+v*(top(x)-belt),lift)
}


