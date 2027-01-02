import * as T from 'three'
import {group,box,bake,cyl,beam,pipe,face} from '../src/engine/parts.js'
import {glow} from '../src/engine/materials.js'
import {lenses,skin,stairs,windshield} from './train/body.js'
import {cabInterior,outerDoor,laptop} from './train/cab.js'
import {consoleDesk} from './train/console.js'
import {hall} from './train/hall.js'
import {chassis} from './train/chassis.js'
import {boardingRail} from './train/profile.js'
import {roof} from './train/roof.js'
const pi=Math.PI
const ends=[-1,1]
export function train(scene,m,camera){
 const root=group(scene), cover=group(root), cuts=new Map(),paint=new Map()
 root.name='Škoda 109 E1'
 m=Object.assign({},m,{inkBlue:m.enamel(0x0d62b4,.12),al:m.enamel(0xc9d2d7,.1),ivory:m.enamel(0xeadfb9,.093),lid:m.enamel(0xe4ddca,.11),door:m.enamel(0xe8ecf1,.08),frame:m.enamel(0x343b3c,.3)})
 const lamp=glow(0xfeedd0,3.8), flood=glow(0xffefc7,.08)
 const bodies=group(cover),gear=group(root),track=group(root)
 skin(bodies,m)
 chassis(track,m)
 roof(bodies,gear,m)
 bake(bodies);bake(track);bake(gear)
 const room=hall(root,cover,m,lamp)
 const cabins=ends.map((end,j)=>{
   const key=j?'b':'a',door=j?'j':'i',dir=-end,z=6.85*end,ang=j?pi:0
   const c=group(cover,0,1.52,z,ang),shell=group(c),seat=group(root,0,1.52,z,ang)
   const slide=group(c,0,0,1.65),moving=group(c,1.454*dir,0,.11)
   const wipe=windshield(shell,c,m,key)
   cabInterior(shell,seat,slide,m,lamp,j+1)
   outerDoor(moving,m,dir,true,key)
   const latch=group(c,1.365*dir,.853,-.122)
   cyl(latch,m.iron,0,0,0,.033,.019,12,'x')
   box(latch,m.burgundy,-.016*dir,.029,0,.032,.089,.025,.009)
   box(latch,m.chalk,-.034*dir,.051,0,.004,.024,.004)
   bake(latch)
   const other=group(c,-1.454*dir,0,.11),left=j?'leftB':'leftA'
   outerDoor(other,m,-dir,true,left)
   bake(other)
   stairs(shell,m)
   lenses(shell,m,flood)
   bake(slide);bake(moving);bake(shell);bake(seat)
   if(!j)group(c,boardingRail.x,.54,.11-boardingRail.z).name='cab1ForwardRail' 
   const controls=group(seat,0,0,-.196);controls.scale.set(.914,1,.896)
   const desk=consoleDesk(controls,m,j+1)
   return {end,j,key,door,dir,slide,moving,other,left,latch,desk,wipe,shell,seat,z}
 })
 const pc=group(root)
 const service=laptop(pc,m)
 // Mount lights under the diffusers in train/hall.js, independent of the eye.
 function ceilingLight(z,range){
   const source=new T.PointLight(0xffefd7,0,range,2)
   source.position.set(0,3.52,z)
   root.add(source)
   return source
 }
 const aisleLights=Array.from({length:7},(_,i)=>ceilingLight((i-3)*1.526,2.95))
 const cabLights=ends.map(end=>ceilingLight(end*6.32,3.4))
 const glare=new T.PointLight(0x5bcaff,.23,1.6,2);glare.position.set(-.86,2.60,-5.81)
 const lamps=ends.map(end=>{
   const l=new T.SpotLight(0xe8f7ff,0,57,.365,.54,1.65)
   l.position.set(0,2.22,end*8.46);l.target.position.set(.22,.24,27*end);root.add(l,l.target)
   return l
 })
 root.add(glare)
 let prev=false
 function cut(enabled){
   if(prev===enabled)return
   prev=enabled
   cover.traverse(o=>{
     if(!o.isMesh)return
     if(!enabled){if(cuts.has(o))o.material=cuts.get(o);return}
     if(!paint.has(o.material)){
        const q=new T.MeshBasicMaterial({color:o.material.color||0x829baa,transparent:true,opacity:o.material.transparent?.018:.049,depthWrite:false,side:T.FrontSide})
        paint.set(o.material,q)
     }
     cuts.set(o,o.material);o.material=paint.get(o.material)
   })
 }
 function blocks(s){
   const b=[[-1.54,-.48,-5.12,5.12],[.48,1.54,-5.12,5.12]]
   for(const {end,key,door,dir,left} of cabins){
     function add(x0,x1,z0,z1){
       b.push([x0,x1,end<0?-z1:z0,end<0?-z0:z1])
     }
     add(-1.54,-1.386,5.12,6.33);add(-1.54,-1.386,7.15,7.68)
     if((s[left]||0)<.995)add(-1.54,-1.375,6.317-.853*(s[left]||0),7.163-.853*(s[left]||0))
     add(1.386,1.54,5.12,6.33);add(1.386,1.54,7.15,7.68)
     if(s[key]<.995)add(1.375,1.54,6.317-.853*s[key],7.163-.853*s[key])
     // Reserve the same projecting handholds for movement as for rendering.
     const {x:axis,radius:r,z:offset}=boardingRail
     for(const sign of ends)for(const edge of ends){
       const post=6.74+edge*offset
       add(sign>0?1.52:-axis-r,sign>0?axis+r:-1.52,post-r,post+r)
     }
     add(-1.49,1.49,7.67,8.35)
     add(-1.25,1.25,8.35,8.97)
     add(-.319,.319,6.245,6.85)
     add(-1.397,-.925,5.431,6.321)
     for(const side of ends){
       const pair=(a,t,r,q)=>add(side<0?-t:a,side<0?-a:t,r,q)
       pair(.417,1.432,5.124,5.268)
       pair(.42,1.39,7.075,7.75)
       pair(0,.42,7.052,7.75)
     }
     const x=-dir*s[door]*.896
     if(s[door]<.995)add(x-.429,x+.429,5.159,5.24)
   }
   return b.concat(room.blocks(s))
 }
 function targets(s){
   const t=[{id:'laptop',x:-1.21,y:2.519,z:-5.81,label:'Servisní notebook'}]
   for(const {end,j,key,door,dir,z,left} of cabins){
     const n=j?'II':'I'
     function at(id,x,y,offset,label,r){t.push({id,x:r?x*.914:x,y,z:z+(r?offset*.896-.196:offset)*dir,label,r})}
     // The handle travels into a pocket, but the jamb stays reachable.
     // Use the exposed face of each door from the player's side.
     for(const side of ends){
       const id=side>0?key:left,q=s[id]||0
       const x=side*(s.inside?1.408:1.49),y=s.inside?2.417:1.93
       const grip=Math.min(.56,(s.inside?.287:-.106)+.853*q)
       t.push({id,x,y,z:z+dir*grip,doorway:{axis:'x',middle:end*6.74,top:3.32},
         label:(q>.5?'Zavřít':'Otevřít')+(side>0?' dveře · ':' protější dveře · ')+n})
     }
     t.push({id:door,x:dir*Math.max(-.46,.298-.896*s[door]),y:2.595,z:end*5.2,
       doorway:{axis:'z',middle:0,top:3.56},label:(s[door]>.5?'Zavřít':'Otevřít')+' průchod · '+n})
     t.push({id:'guide'+(j+1),x:.81,y:2.42,z:z+dir*1.50,label:'Návod k obsluze · 109 E1',r:.184})
     at('seat'+(j+1),0,2.45,.269,'Sedadlo · '+n)
     at('radio',dir*.89,2.52,.038,'Radiostanice',.196)
     at('bright',dir*-.734,2.408,-.398,'Jas displejů',.065)
     at('horn',dir*-.567,2.399,-.342,'Houkačka',.065)
     at('head',dir*-.608,2.408,-.446,'Čelní osvětlení',.065)
     at('light',dir*-.481,2.408,-.495,'Osvětlení kabin',.065)
     at('wiper',dir*-.44,2.408,-.391,'Stěrač',.065)
   }
   return t.concat(room.targets(s))
 }
 function update(s,dt){
   const cp=camera?.position||{x:0,y:2.9,z:-6.4},near=Math.abs(cp.z)
   const within=near<7.7&&Math.abs(cp.x)<1.279&&cp.y>1.91&&cp.y<3.795
   const outsideDistance=Math.hypot(cp.x,Math.max(0,near-8.3))
   // The solid sliding door cuts off the machine aisle when fully closed.
   const closedCab=s.inside&&!s.cut&&!s.prologue&&within&&near>5.32&&
     (cp.z<0?s.i:s.j)===0
   room.interior.visible=!closedCab
   track.visible=gear.visible=!within||!!s.cut
   pc.visible=cp.z<1||s.cut||(!within&&near<12)
   cut(!!s.cut)
   for(const {end,dir,key,door,slide,moving,other,left,latch,desk,wipe,seat,shell} of cabins){
     slide.position.x=-.896*s[door]
     other.position.z=.11+.853*(s[left]||0)
     other.position.x=-dir*(1.454-.025*Math.sin(Math.min(1,(s[left]||0)*7)*pi/2))
     moving.position.z=.11+.853*s[key]
     moving.position.x=dir*(1.454-.025*Math.sin(Math.min(1,s[key]*7)*pi/2))
     latch.position.set(moving.position.x-.076*dir,.853,moving.position.z-.232)
     latch.rotation.x=key==='a'&&s.secured&&s[key]<.01?pi/2:0
     const facing=cp.z*end
     const hasView=!!s.cut||s.prologue&&key==='a'||facing>-3.6&&facing<17.5||!within&&Math.abs(cp.x)>1.65&&facing>-7.1&&facing<31.5
     seat.visible=hasView
     if(hasView){
       const d={...s,cab:s.cabin,panel:s.bright!==false,speed:s.speed||0,door:s[door]}
       desk(d);wipe(d)
     }
   }
   room.update(s,dt);service(s)
   glare.intensity=!s.damage.laptop&&outsideDistance<15?.23:0
   for(const light of aisleLights)light.intensity=(s.machineLight??s.cabin)?2.05:.065
   for(const light of cabLights)light.intensity=s.cabin?1.55:.04
   lamp.color.set(0xfff6df).multiplyScalar(s.cabin?3.5:.04)
   flood.color.set(0xfff5dc).multiplyScalar(s.head?9:.04)
   for(const l of lamps)l.intensity=s.head?229:0
 }
 return {root,update,targets,blocks,cabSeats:cabins.map(c=>c.seat),
   inspection:{m,cloneCabins(){
     return cabins.map(c=>[c.shell.parent,c.seat].map(src=>{
       const copy=src.clone(),nodes=[]
       src.traverse(o=>nodes.push(o))
       let i=0
       copy.traverse(o=>{
         const original=nodes[i++]
         if(cuts.has(original))o.material=cuts.get(original)
       })
       copy.visible=true
       return copy
     }))
   }}}
}
