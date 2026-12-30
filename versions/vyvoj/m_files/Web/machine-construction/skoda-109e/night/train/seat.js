import * as T from 'three'
import {box,pipe,cyl,ring} from './detail.js'
import {group,face,beam,part,bake} from '../../src/engine/parts.js'
import {label} from '../../src/world/markings.js'
import {shadow,screw,recess,glass} from '../../src/world/kit.js'

import {plain,glow} from '../../src/engine/materials.js'
const pi=Math.PI
export function chair(p,m){
 const o=group(p,0,0,.269,pi)
 shadow(o,m,0,.001,0,1.05,1.05)
 box(o,m.black,0,.021,0,.39,.042,.41,.018)
 for(let s of [-1,1])for(let t of [-1,1])cyl(o,m.rim,s*.145,.047,t*.155,.013,.012,6)
 cyl(o,m.iron,0,.119,0,.124,.175)
 cyl(o,m.black,0,.234,0,.105,.165)
 for(let i=0;i<9;i++)box(o,m.rubber,0,.171+i*.024,0,.302,.017,.278,.008)
 box(o,m.black,0,.385,0,.442,.081,.423,.034)
 box(o,m.fabric,0,.484,.026,.467,.123,.451,.05)
 for(const s of [-1,1]){
    box(o,m.fabric,s*.216,.51,.028,.082,.117,.448,.038).rotation.z=s*.23
    pipe(o,m.grip,[[s*.21,.48,-.197],[s*.21,.48,.231],[s*.172,.48,.252]],.003,.015)
    cyl(o,m.iron,s*.257,.396,-.112,.045,.045,24,'x')
    cyl(o,m.black,s*.278,.396,-.112,.03,.018,24,'x')
    box(o,m.iron,s*.255,.6,-.157,.033,.423,.056,.01).rotation.x=.075
    box(o,m.black,s*.266,.77,.002,.091,.073,.397,.034)
    box(o,m.grip,s*.266,.8,.002,.092,.032,.386,.015)
    cyl(o,m.rim,s*.28,.775,-.166,.021,.075,24,'x')
    cyl(o,m.black,s*.095,1.22,-.273,.014,.235)
    cyl(o,m.rim,s*.095,1.279,-.273,.009,.16)
 }
 const back=group(o,0,.879,-.206)
 back.rotation.x=-.135
 box(back,m.black,0,0,-.045,.425,.706,.103,.05)
 box(back,m.fabric,0,0,.007,.428,.713,.111,.049)
 for(const s of [-1,1]){
   box(back,m.fabric,s*.19,-.025,.051,.098,.61,.119,.044).rotation.y=-s*.27
   pipe(back,m.grip,[[s*.134,-.313,.064],[s*.134,.273,.064],[s*.107,.316,.064]],.003,.02)
 }
 for(let k=0;k<4;k++)box(back,m.fabric,0,-.222+k*.14,.06,.265,.133,.044,.02)
 box(back,m.grip,0,.489,.004,.306,.199,.129,.054)
 box(back,m.fabric,0,.489,.043,.294,.181,.088,.038)
 for(let s of [-1,1])pipe(back,m.iron,[[s*.175,.172,-.074],[s*.175,.172,-.144],[s*.175,-.082,-.144],[s*.175,-.082,-.074]],.014,.028)
}
