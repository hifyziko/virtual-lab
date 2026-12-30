import * as T from 'three'

// Vysoký dynamický rozsah pro odrazy pásů světel, tmavého ochozu a podlahy.
export function reflection(){
  const w=512,h=256,data=new Uint16Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let v=y<116?.24:y<137?.06:y<176?.32:.12
    if((y>143&&y<149&&x%64<46)||(y>190&&y<196&&x%128<94))v=8
    if(y>126&&y<170&&x%64<3)v=1.95
    for(let i=0;i<4;i++)data[(y*w+x)*4+i]=T.DataUtils.toHalfFloat(i===3?1:v*(y>162?[.86,.94,1]:[1,.93,.8])[i])
  }
  const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
  return tex
}

