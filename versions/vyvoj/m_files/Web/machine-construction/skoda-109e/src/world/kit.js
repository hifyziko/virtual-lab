import * as T from 'three'
import {paint,plain,glow} from '../engine/materials.js'
import {part,cyl,face,group,TAU} from '../engine/parts.js'
export function random(seed=17){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function palette(m){
  const rand=random()
  function weave(scale,color,mode){
    const map=paint(512,512,c=>{
      c.fillStyle='#dedede';c.fillRect(0,0,512,512)
      for(let j=0;j<512;j+=4){
        c.fillStyle='#0002';c.fillRect(0,j,512,1)
        if(mode===1)c.fillRect(j,0,1,512)
      }
      if(mode===1)for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=32){
        c.fillStyle=rand()<.25?'#97c2cd':'#52648a'
        c.fillRect(x+(y%64?16:0),y,6,8)
      }
      if(mode===2)for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=32){
        c.beginPath();c.arc(x+16,y+16,12,0,TAU);c.strokeStyle='#888';c.lineWidth=2;c.stroke()
        c.beginPath();c.arc(x+16,y+16,11,0,Math.PI);c.strokeStyle='#fff';c.stroke()
      }
      const d=c.getImageData(0,0,512,512)
      for(let k=0;k<d.data.length;k+=4){const n=rand()*36-18;for(let i=0;i<3;i++)d.data[k+i]+=n}
      c.putImageData(d,0,0)
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    const a=plain(color,.02,.78,{map,bumpMap:map,bumpScale:.0015})
    a.userData.tile=scale;return a
  }
  const enamel=(color,t=.46)=>{const a=m.steel.clone();a.color.set(color);a.roughness=.7;a.metalness=.16;a.normalScale.setScalar(t);a.userData.tile=1.6;return a}
  return Object.assign(m,{enamel,body:enamel(0xb6c4c6,.18),trim:enamel(0x596a73,.23),liner:enamel(0xcfd4ca,.12),top:enamel(0x66b7b2,.11),
    graphite:enamel(0x2d353b,.17),panel:enamel(0x434850,.23),grip:weave(.18,0x1b2227,0),fabric:weave(.28,0x344c74,1),mat:weave(.42,0x485156,2),
    chalk:plain(0xf0f0d7,.12,.43),copper:plain(0xc26c37,.7,.35),burgundy:enamel(0x931c23),
    blue:enamel(0x245d97),cold:glow(0xa6e1ff,3.8),alarm:glow(0xff2913,3),aqua:glow(0x46cffa,2.4)})
}
// Specifikace hran v řezu. Osa oblouku je v místě kolen strojvedoucího.
export function arc(p,m,r1,r2,y1,y2,a,b,center=.94){
  const s=new T.Shape()
  s.absarc(0,0,r2,Math.PI/2-a,Math.PI/2-b,true)
  s.absarc(0,0,r1,Math.PI/2-b,Math.PI/2-a,false);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:y2-y1,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:36})
  g.rotateX(-Math.PI/2)
  return part(p,m,g,0,y1,center)
}
export function radial(p,angle,r,h,bank=0){
  const g=group(p,r*Math.sin(angle),h,.94-r*Math.cos(angle),-angle)
  g.rotation.order='YXZ';g.rotation.x=bank
  return g
}
export function screw(p,m,x,y,z,r=.005){
  cyl(p,m.iron,x,y,z,r,.003,8,'z')
  cyl(p,m.black,x,y,z+.0017,r*.47,.001,6,'z')
}
export function shadow(p,m,x,y,z,w,h,ang=0){
  const mesh=face(p,m.shade,x,y,z,w,h,ang,-Math.PI/2)
  mesh.renderOrder=1;return mesh
}
export function tile(c,x,y,w,h,txt,col='#cfe3e1',bg='#121f23',size=21){
 c.fillStyle=bg;c.fillRect(x,y,w,h);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+size+'px Arial';c.fillText(txt,x+w/2,y+h*.54,w*.96)
}
export function lens(p,x,y,z,w,h,draw,res=512){
  const tex=paint(res,Math.round(res*h/w),draw)
  const surface=face(p,new T.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z,w,h)
  return {surface,tex}
}
export function recess(p,m,w,h,y,z,x=0,r=.038){
  // Kotevní rovina z. Tvar okna zůstává průchozí i pro paprsky světla.
  const contour=(w,h,r)=>{const a=new T.Shape(),u=w/2,v=h/2
    a.moveTo(-u+r,-v);a.lineTo(u-r,-v);a.quadraticCurveTo(u,-v,u,-v+r);a.lineTo(u,v-r);a.quadraticCurveTo(u,v,u-r,v)
    a.lineTo(-u+r,v);a.quadraticCurveTo(-u,v,-u,v-r);a.lineTo(-u,-v+r);a.quadraticCurveTo(-u,-v,-u+r,-v)
    return a}
  const outline=contour(w,h,r)
  outline.holes.push(contour(w-.042,h-.042,Math.max(.004,r-.02)))
  return part(p,m,new T.ExtrudeGeometry(outline,{depth:.021,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.004}),x,y,z)
}
export function glass(p,x,y,z,w,h,front=false){
 const rand=random(front?23:9)
 const map=paint(1024,512,(c,W,H)=>{
    c.fillStyle='#8faeb00e';c.fillRect(0,0,W,H)
    let gradient=c.createLinearGradient(0,0,W,H)
    for(const [a,b] of [[0,'#a1cac820'],[.12,'#91ced419'],[.13,'#6facad0a'],[.65,'#08101f04'],[.86,'#e2f0f00b'],[1,'#282e3010']])gradient.addColorStop(a,b)
    c.fillStyle=gradient;c.fillRect(0,0,W,H)
    for(let i=0;i<3300;i++){
      const x=rand()*W,y=rand()*H,t=rand(),r=.25+rand()**7*2.35
      const wiped=front&&Math.hypot(x-492,y-540)<477&&y>20
      if(wiped&&rand()>.21)continue
      c.fillStyle='rgba(12,26,26,'+t*.35+')';c.beginPath();c.ellipse(x,y,r,r*1.35,0,0,TAU);c.fill()
      c.fillStyle='rgba(195,229,235,'+t*.67+')';c.fillRect(x-r*.5,y+r*.49,r*1.2,.65)
      if(i%27===0)c.fillRect(x,y,.5,rand()*42)
    }
    if(front)for(let j=0;j<58;j++){c.beginPath();c.arc(492,540,130+rand()*380,3.41,6);c.strokeStyle='rgba(175,213,220,'+rand()*.067+')';c.stroke()}
 })
 const mat=new T.MeshPhysicalMaterial({map,color:0xbadadf,metalness:.28,roughness:.22,transparent:true,side:T.DoubleSide,depthWrite:false,envMapIntensity:.35})
 const glass=face(p,mat,x,y,z,w,h);glass.renderOrder=5
 return glass
}

