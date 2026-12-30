import * as T from 'three'
import {paint,plain} from '../engine/materials.js'
import {face,box,cyl,ring} from '../engine/parts.js'

const signs=new Map()
export function ink(text,bg='#efe8d2',fg='#212621',ratio=4,border=false){
  const key=[text,bg,fg,ratio,border].join('|')
  if(signs.has(key))return signs.get(key)
  const map=paint(512,Math.round(512/ratio),(c,w,h)=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
    if(border){c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)}
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    const lines=text.split('|')
    c.font='bold '+Math.floor((bg?.68:.96)*h/lines.length)+'px Arial'
    lines.forEach((s,i)=>c.fillText(s,w*.5,h*(i+.54)/lines.length,w*(border?.88:.95)))
  })
  const mat=plain(0xffffff,.07,.53,{map,transparent:!bg,depthWrite:!!bg})
  signs.set(key,mat)
  return mat
}
export function label(p,x,y,z,w,h,text,bg,fg,border=false){
  return face(p,ink(text,bg,fg,w/h,border),x,y,z,w,h)
}
export function danger(){
  if(signs.has('hazard'))return signs.get('hazard')
  const map=paint(384,340,(c,w,h)=>{
    c.fillStyle='#ffcb22';c.strokeStyle='#171814';c.lineJoin='round';c.lineWidth=18
    c.beginPath();c.moveTo(192,17);c.lineTo(367,322);c.lineTo(17,322);c.closePath();c.fill();c.stroke()
    c.fillStyle=c.strokeStyle;c.beginPath();c.moveTo(210,84)
    for(let [x,y] of [[144,202],[203,189],[169,269],[158,236],[161,295],[213,249],[184,265],[249,155],[185,169],[225,93]])c.lineTo(x,y)
    c.fill()
  })
  const mat=plain(0xffffff,0,.62,{map,alphaTest:.5})
  signs.set('hazard',mat);return mat
}
export function dial(unit,range,fraction,circle=false){
  const key=[unit,range,fraction,circle].join()
  if(signs.has(key))return signs.get(key)
  const map=paint(512,512,(c,w,h)=>{
    c.fillStyle='#eee8ce';c.fillRect(0,0,w,h)
    c.translate(256,circle?256:412)
    c.textAlign='center';c.fillStyle='#171713';c.strokeStyle='#171713'
    const sweep=circle?4.7:1.55,r=circle?199:311
    for(let i=0;i<=50;i++){
      const a=sweep*(i/50-.5),major=i%10===0
      c.save();c.rotate(a)
      c.lineWidth=major?5:2
      c.beginPath();c.moveTo(0,-r);c.lineTo(0,-r+(major?39:19));c.stroke()
      if(major){c.translate(0,-r+(circle?63:-24));c.rotate(-a);c.font='bold 30px Arial';c.fillText(String(range*i/50).replace('.',','),0,8)}
      c.restore()
    }
    c.font='bold '+(circle?33:72)+'px Arial';c.fillText(unit,0,circle?100:-130)
    if(!circle){c.font='20px Arial';c.fillText('1,5   ~   ⊥',154,-34);c.fillText('ČSSR',-162,-34)}
    if(fraction===null)return
    c.rotate((fraction-.5)*sweep);c.lineWidth=5;c.beginPath();c.moveTo(0,34);c.lineTo(0,-r-4);c.stroke()
    c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.fill()
  })
  const mat=plain(0xffffff,0,.37,{map});signs.set(key,mat);return mat
}
export function gauge(p,m,x,y,z,r,reading,unit='MPa',range=1,backlit=false){
  cyl(p,m.iron,x,y,z,r,.082,40,'z')
  cyl(p,m.rim,x,y,z+.045,r*1.04,.018,40,'z')
  const scale=dial(unit,range,reading,true)
  const lens=new T.Mesh(new T.CircleGeometry(r*.92,48),backlit?new T.MeshBasicMaterial({map:scale.map,color:0xdfd5bd}):scale)
  lens.position.set(x,y,z+.056);p.add(lens)
  cyl(p,m.iron,x,y,z+.058,.009,.006,16,'z')
  ring(p,m.black,x,y,z+.057,r*.924,.003,'z')
  for(const s of [-1,1])cyl(p,m.iron,x+s*r*.98,y,z+.056,.004,.004,10,'z')
}
export function dataPlate(p,m,x,y,z,title,desc,w=.54){
  box(p,m.iron,x,y,z,w,w*.49,.02,.005)
  label(p,x,y,z+.0105,w*.98,w*.465,title+'|'+desc+'|ŘADA 380    •    STROJOVNA','#202524','#e0dbc9',true)
  for(let s of [-1,1])for(let t of [-1,1])cyl(p,m.rim,x+s*w*.462,y+t*w*.194,z+.012,.006,.006,8,'z')
}
