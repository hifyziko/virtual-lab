'use strict';
// Bartoš, Skala, Měření na elektrických strojích, s. 69–70, obr. 5.6–5.9.
// Jedna barva spojuje spřažený tok v řezu s větví náhradního schématu.
const ink='#203e4d',main='#006d60',leak='#265ba4',field='#ac4716',damper='#78428b';
const line=(d,color=ink,w=2)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>';
const circle=(x,y,r,fill='white',stroke=ink,w=1.6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
function label(x,y,tex,color=ink){
 return '<foreignObject x="'+(x-32)+'" y="'+(y-19)+'" width="64" height="38">'+
  '<div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:center;height:100%;font-size:20px;color:'+color+'"><span data-tex="'+tex+'"></span></div></foreignObject>';
}
function drawing(title,body){
 return '<svg viewBox="0 0 320 218" role="img" aria-label="'+title+'" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
}
function conductor(x,y,cross){
 return circle(x,y,5)+(cross?line('M'+(x-2.5)+' '+(y-2.5)+'l5 5m0 -5l-5 5',ink,1.4):circle(x,y,1.8,ink,ink,0));
}
function magnetic(axis,branches){
 const q=axis==='q',transient=branches>1,surge=branches===3;
 let art=circle(135,109,96,'#e3ecec')+circle(135,109,70)+
  '<g transform="rotate('+(q?-90:0)+' 135 109)">'+
  '<path d="M114 65V153H98V164Q135 184 172 164V153H156V65H172V54Q135 34 98 54V65Z" fill="#e3ecec" stroke="'+ink+'" stroke-width="1.8"/>'+
  conductor(105,109,false)+conductor(165,109,true);
 if(surge)for(const y of [57,161])art+=conductor(108,y,false)+conductor(162,y,true);
 art+='</g><path d="M135 6V212M32 109H238" stroke="#69808d" stroke-dasharray="6 4" stroke-width="1"/>'+
  conductor(52,109,true)+conductor(218,109,false);
 // V příčné poloze prochází tok větší vzduchovou mezerou.
 art+=line('M140 26C239 31 239 187 140 192Z',main,2.4)+
  line('M159 30L241 11',main,1.3)+label(263,13,'\\Psi_{a'+axis+'}',main)+
  circle(218,109,9,'none',leak,2.1)+line('M226 105L263 92',leak,1.3)+label(281,88,'\\Psi_\\sigma',leak);
 if(transient){
  art+=line('M145 34C233 42 233 176 145 184V126Q145 120 165 118A9 9 0 1 0 165 100Q145 99 145 92Z', field,2.2)+
   line('M159 116L68 177',field,1.3)+label(46,189,'\\Psi_{f\\sigma}',field)+
   line('M188 50L254 38',field,1.3)+label(275,36,"\\Psi_d'",field);
 }
 if(surge){
  art+=line('M150 40C228 57 228 161 150 178V173L162 170A9 9 0 1 0 162 152H150V131L165 123A14 14 0 1 0 165 95L150 87V66H162A9 9 0 1 0 162 48L150 45Z',damper,2.1)+
   line('M156 51L61 29',damper,1.3)+label(40,24,'\\Psi_{td}',damper)+
   line('M203 78L256 64',damper,1.3)+label(278,62,"\\Psi_d''",damper);
 }
 return drawing('Dráhy magnetického toku v '+(q?'příčné':'podélné')+' poloze',art);
}
function circuit(axis,branches){
 const name='X_'+axis+"'".repeat(branches-1),first=branches===1?184:116;
 const nodes=branches===3?[first,191,266]:branches===2?[first,219]:[first];
 const last=nodes.at(-1),start=branches===1?32:12;
 let art=line('M'+start+' 57H'+(start+14)+'M'+(start+80)+' 57H'+last+'M'+start+' 169H'+last)+
  line('M'+(start+14)+' 57'+' a11 11 0 0 1 22 0'.repeat(3),leak,2.6)+
  circle(start,57,4)+circle(start,169,4)+label(start+47,25,'X_\\sigma',leak)+label(start+33,113,name);
 nodes.forEach((x,i)=>{
  const color=[main,field,damper][i],tex=['X_{a'+axis+'}','X_{f\\sigma}','X_{td}'][i];
  art+=line('M'+x+' 57V80M'+x+' 146V169')+
   line('M'+x+' 80'+' a11 11 0 0 1 0 22'.repeat(3),color,2.6)+label(x+36,113,tex,color);
  if(x!==last)art+=circle(x,57,3.3,ink,ink,0)+circle(x,169,3.3,ink,ink,0);
 });
 return drawing('Náhradní schéma, '+['jedna větev','dvě paralelní větve','tři paralelní větve'][branches-1]+' za rozptylovou reaktancí statoru',art);
}
module.exports=source=>{
 const figures=[
  ['d',1,'Podélná synchronní reaktance'],['q',1,'Příčná synchronní reaktance'],
  ['d',2,'Přechodná podélná reaktance'],['d',3,'Rázová podélná reaktance stroje s tlumičem']
 ];
 for(const [index,[axis,n,title]] of figures.entries()){
  const number='5.'+(index+6),tag='<!-- sm13-obr-'+number+' -->';
  if(!source.includes(tag))throw Error('Chybí obrázek '+number+' v SM13.');
  source=source.replace(tag,()=>'<figure class="module-guide-sm13">'+magnetic(axis,n)+circuit(axis,n)+
   '<figcaption>Obr. '+number+' · '+title+'</figcaption></figure>');
 }
 return source;
};
