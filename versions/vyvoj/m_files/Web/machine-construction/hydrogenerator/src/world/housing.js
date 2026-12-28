import * as T from 'three'
import {group,box,cyl,ring,bake,TAU} from '../engine/parts.js'
import {plain} from '../engine/materials.js'

// Dělený vnější kryt. Nosná hvězda a ložiska patří do vnitřní sestavy.
export function housing(){
  const shell=new T.Group()
  const paint=(color,metal=.38,rough=.39)=>plain(color,metal,rough,{transparent:true,opacity:1})
  const teal=paint(0x235c58),gray=paint(0xd0cec2),iron=paint(0x384343),steel=paint(0xabb4b3,.79,.27),red=paint(0x8c3328)
  for(const [y,r,h,m] of [[-.015,5.28,.13,iron],[.108,5.323,.144,teal],[2.493,5.348,.147,teal],[2.608,5.281,.083,gray],[2.716,1.655,.194,iron],[2.83,1.41,.138,red],[3.064,1.234,.423,red],[3.298,1.261,.084,iron],[3.348,1.17,.063,red],[3.391,.871,.032,steel]]){
    cyl(shell,m,0,y,0,r,h,128)
  }
  for(const h of [.235,.935,2.426,2.585])ring(shell,iron,0,h,0,5.291,.036,'y',128)
  for(let i=0;i<32;i++){
    const q=group(shell,0,0,0,TAU*i/32)
    box(q,teal,0,.526,5.209,1.021,.798,.142,.014)
    box(q,gray,0,1.688,5.209,1.021,1.497,.142,.015)
    box(q,iron,0,2.041,5.284,.773,.446,.016)
    for(let n=0;n<8;n++)box(q,steel,0,1.852+n*.054,5.302,.744,.019,.04).rotation.x=.34
    for(const x of [-.429,.429])for(const y of [.244,1.045,2.339])cyl(q,steel,x,y,5.286,.022,.023,6,'z')
    box(q,steel,0,2.655,3.396,.011,.013,3.636)
    cyl(q,steel,0,3.393,1.059,.034,.045,6)
    if(i%2===0){
      cyl(q,red,0,3.181,5.131,.031,1.072,12)
      cyl(q,iron,0,2.669,5.131,.083,.061,12)
    }
  }
  for(const y of [3.166,3.699])ring(shell,red,0,y,0,5.131,.037,'y',112)
  return bake(shell,false)
}
