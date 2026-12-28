import * as T from 'three'
import {electric} from './electric.js'
import {hydraulic} from './hydraulic.js'
import {mechanics} from './mechanics.js'
import {P} from './dimensions.js'
export const names={
 hood:'Protihlukový kryt',aux:'Pomocný generátor',bracket:'Horní závěsná hvězda',upper:'Závěsné a horní vodicí ložisko',collar:'Nákružek a čepy hřídele',shaft:'Hřídel turbíny',
 frame:'Kostra statoru',cooling:'Vodní chladiče a vývody',stator:'Stator generátoru',winding:'Vinutí statoru',rotor:'Rotor generátoru',poles:'Póly rotoru',field:'Budicí vinutí',
 lower:'Spodní vodicí ložisko generátoru',foundation:'Základový prstenec',supply:'Potrubí mazání a chlazení',guide:'Turbínové vodicí ložisko',cover:'Víko spirály turbíny',control:'Regulační kruh a táhla',spiral:'Spirála turbíny',stay:'Výztužné lopatky',gates:'Rozváděcí lopaty',runner:'Oběžné kolo turbíny',band:'Spodní věnec oběžného kola',draft:'Savka'}
export const moving=['shaft','collar','rotor','poles','field','runner','band']
const offsets={hood:8.1,aux:5.5,bracket:3.3,upper:4,collar:0,shaft:0,frame:1.75,cooling:1.75,stator:1.25,winding:1.25,rotor:0,poles:0,field:0,lower:-1.1,foundation:-1.1,supply:1.7,guide:-1.3,cover:-1.75,control:-2.7,gates:-2.7,stay:-3.75,runner:-5,band:-6.45,spiral:-3.75,draft:-7.05}
export function assembly({lod=0,historical=false,gateN=P.gateN,runnerN=P.runnerN}={}){
 const root=new T.Group(),G={},m={}
 for(const [k,[c,metal=.28,rough=.39]] of Object.entries({
  steel:[0x929fa9,.79,.32],bright:[0xc3ced4,.86,.23],stainless:[0xb6bbc1,.89,.26],dark:[0x26303a,.53],iron:[0x4c5a62,.62,.44],lamination:[0x65727b,.66,.42],brass:[0xd2a156,.66],gold:[0xe6b857,.57],
  copper:[0xe38343,.69,.32],wire:[0xbc4d1f,.52,.33],insulator:[0xf2dda4,.05,.56],tape:[0xc1aa85,.05,.63],slot:[0x282c30],oil:[0x8c6029],
  green:[historical?0x387652:0x078a42],lightGreen:[0x81b486],red:[0xa7312b],yellow:[0xf4bf1b],black:[0x181b1e,.07,.61],white:[0xf3ebd8,.18,.36],orange:[0xc96a25],blue:[0x415879],concrete:[0xaaa79a,0,.92]
 })){
  m[k]=new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough})
  m[k].name=k
 }
 for(let [k,label] of Object.entries(names)){let p=G[k]=new T.Group();p.name=label;root.add(p)}
 const params={...P,gateN,runnerN}
 const H=hydraulic(G,m,params,lod,historical),E=electric(G,m,params,lod,historical)
 mechanics(G,m,params,lod,historical)
 root.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;o.frustumCulled=true}})
 function spin(a){for(let k of moving)G[k].rotation.y=a}
 function explode(f){for(let k in G)G[k].position.y=f*offsets[k]}
 function dispose(){const geo=new Set(),mats=new Set();root.traverse(o=>{if(o.isMesh){geo.add(o.geometry);mats.add(o.material);if(o.isInstancedMesh)o.dispose()}});for(let o of [...geo,...mats])o.dispose()}
 return {G,m,H,E,root,params,spin,explode,dispose}
}
