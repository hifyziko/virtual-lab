import * as T from 'three'
export function plain(color,metalness=.1,roughness=.51,options={}){
  return new T.MeshStandardMaterial({color,metalness,roughness,...options})
}