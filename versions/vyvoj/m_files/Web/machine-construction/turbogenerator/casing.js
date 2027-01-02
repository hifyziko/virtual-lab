

export function casing({T,tau,lod,N,put,box,radial,cyl,ring,arc}){
 const pi=Math.PI
 for(const sign of [-1,1]){
  const k=sign>0?'upper':'lower',a=sign>0?-pi/2:pi/2
  arc(k,'shell',0,9.52,2.079,2.146,a+.002,a+pi-.002)
  for(let i=-6;i<=6;i++){
   const x=i*.719
   arc(k,'rib',x,.052,1.816,2.081,a+.026,a+pi-.026)
   arc(k,'lip',x,.074,2.147,2.19,a+.016,a+pi-.016)
   for(let j=0;j<10;j++){
    const t=a+(j+.5)*pi/10
    radial(k,'lip',x,1.873,t,.054,.044,.123)
   }
  }
  for(let j=0;j<9;j++){
   const t=a+(j+.5)*pi/9
   for(let i=0;i<14;i++){
    const x=i===0?-4.547:i===13?4.547:(i-6.5)*.719
    radial(k,'rib',x,2.018,t,i===0||i===13?.415:.665,.135,.041)
   }
  }
  for(const z of [-1,1]){

   const sh=new T.Shape()
   sh.moveTo(-4.76,-.238);sh.lineTo(4.76,-.238);sh.lineTo(4.76,.238);sh.lineTo(-4.76,.238);sh.closePath()
   for(let i=0;i<60;i++){
    const x=(i-29.5)*.157,hole=new T.Path()
    hole.absarc(x,-z*.144,.032,0,tau,false);sh.holes.push(hole)
   }
   const g=new T.ExtrudeGeometry(sh,{depth:.078,bevelEnabled:false,curveSegments:lod?4:7})
   g.rotateX(-pi/2);put(k,'rib',g,0,sign>0?.003:-.081,z*2.35)
   box(k,'shell',0,sign*.494,z*2.426,9.48,.818,.046)
   box(k,'lip',0,sign*.916,z*2.197,9.491,.052,.553)
   for(let i=-19;i<=19;i++){
    box(k,'rib',i*.244,sign*.481,z*2.241,.035,.799,.331)
    if(i%3===0)box(k,'shell',i*.244,sign*.491,z*2.49,.045,.821,.096)
   }
   if(sign<0){
    box(k,'lip',0,-2.208,z*1.651,8.48,.151,.721,0,.012)
    box(k,'shell',0,-1.778,z*1.506,8.38,.714,.115)
    for(let i=-5;i<=5;i++)box(k,'shell',i*.786,-1.878,z*1.724,.087,.51,.464)
   }
  }
 }
 for(const s of [-1,1]){
  const x=s*4.838
  ring('ends','shell',x,.15,1.621,2.165)
  const face=new T.Shape();face.absarc(0,0,1.864,0,tau,false)
  const bore=new T.Path();bore.absarc(0,0,1.564,0,tau,true);face.holes.push(bore)
  ring('ends','gun',s*4.973,.012,1.545,1.625)
  ring('ends','rib',s*4.985,.022,1.539,1.565)
  ring('ends','lip',s*4.672,.179,1.568,1.634)
  for(let j=0;j<60;j++){
   const a=tau*j/60
   const hole=new T.Path();hole.absarc(1.767*Math.cos(a),1.767*Math.sin(a),.027,0,tau,true);face.holes.push(hole)
  }
  const flange=new T.ExtrudeGeometry(face,{depth:.053,bevelEnabled:false,curveSegments:lod?12:24})
  flange.rotateY(Math.PI/2);put('ends','steel',flange,s*4.94-.0265)
  for(const z of [-1,1]){
   box('ends','shell',x,.124,z*2.23,.147,2.666,.628)
   box('ends','lip',x,-.016,z*2.333,.27,.078,.494)
   for(let j=0;j<3;j++)box('ends','rib',s*4.968,-.53,z*(2.144+j*.17),.109,.942,.036)
  }
  for(const x of [1.435,2.874]){
   for(const z of [-1,1]){
    const a=z*1.074
    radial('upper','lip',s*x,2.227,a,.268,.095,.749,.018)
    radial('upper','steel',s*x,2.29,a,.192,.041,.656)
    for(const t of [-1,1]){
     const b=a+t*.109
     cyl('upper','bright',s*x,2.326*Math.cos(b),2.326*Math.sin(b),.059,.061,b,6)
    }
   }
  }
 }
 for(const z of [-1,1])for(let i=-4;i<=4;i+=2){
  const x=i*.719

  box('springs','steel',x,-.372,z*1.791,.246,.632,.051)
  for(const y of [-.792,.042]){
   box('springs','gun',x,y,z*1.784,.272,.219,.108)
   box('springs','steel',x,y,z*1.851,.285,.221,.024)
   for(let j=-1;j<=1;j++)for(const t of [-1,1]){
    cyl('springs','bright',x+.087*j,y+.06*t,z*1.883,.032,.043,pi/2,6)
   }
  }
  box('springs','inner',x,.044,z*1.648,.222,.132,.163)
  for(const t of [-1,1])box('springs','lip',x+t*.154,-.792,z*1.846,.042,.237,.179)
 }
}

