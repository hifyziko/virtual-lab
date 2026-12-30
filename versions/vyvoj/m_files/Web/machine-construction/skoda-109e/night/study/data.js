// Souřadnice jsou body v herní rekonstrukci, ne odečty z kótovaného výkresu.
// Číslování měničů, TM a názvy uzlů ve hře odvozujeme z přílohy D.
export const layers=[
 ['VN a střecha','#ffb54d'],['Výkonová elektronika','#ed79bb'],
 ['Motory a pojezd','#77baff'],['Pomocné pohony','#9ede71'],
 ['Baterie 24 V','#ffdc5a'],['Řízení','#af96ff'],
 ['Chlazení','#46e4da'],['Pneumatika','#ff866b']
]
const pdf='https://www.vut.cz/www_base/zav_prace_soubor_verejne.php?file_id=84244#page='
export const sources={
 C:['VUT · poloha',pdf+'3'],D:['VUT · obvody',pdf+'4'],E:['VUT · údaje',pdf+'5'],
 S:['Škoda Group','https://www.skodagroup.com/reference/three-system-locomotives-380-381'],
 F:['Herní model',null]
}
export const experiments=[
 ['Asynchronní motor','https://hifyziko.github.io/virtual-lab/pokus-10-asynchronni.html'],
 ['Transformátor','https://hifyziko.github.io/virtual-lab/pokus-11-transformator.html']
]
export const data={}
function item(id,layer,name,at,size,location,fn,param,joins,src,detail=''){
 data[id]={id,layer,name,at,size,location,fn,param,joins:joins.split(' '),src,detail}
}
for(const k of [1,2]){
 const t=k===1?-1:1,roman=k===1?'I':'II'
 item('P'+k,0,'Sběrač '+roman,[0,4.163,t*4.793],[1.68,.22,2.284],'Střecha u stanoviště '+roman,
  'Přenáší proud mezi trolejí a vozidlem. Ve výuce představuje zdroj jediný vybraný sběrač. V depu zůstává mechanicky složený.',
  '3 kV DC • 25 kV / 50 Hz • 15 kV / 16,7 Hz','VAC LDC','CDS')
}
item('VAC',0,'Hlavní vypínač AC',[-.49,4.114,1.35],[.37,.38,.76],'Střed střechy u svodu AC',
 'Spíná střídavou větev. Na obou střídavých soustavách následuje trakční transformátor.',
 '25 kV / 50 Hz • 15 kV / 16,7 Hz','P1 P2 AC TR','CD')
item('LDC',0,'Tlumivka DC',[-.621,4.056,-2.37],[.31,.29,.69],'Na střeše u stejnosměrného svodu',
 'Tlumivka omezuje změny proudu. Při napájení stejnosměrným proudem v modelu odpadá transformace napětí.',
 '3 kV DC','P1 P2 DC','CD')
item('AC',0,'Přístroje AC',[-.965,2.51,-2.548],[.76,1.63,.69],'Strojovna u stanoviště I, vedle M1',
 'Spínání a ochrany střídavé větve. Napětí troleje určuje použitou odbočku transformátoru.',
 'Dvě střídavé soustavy','VAC TR','CD')
item('DC',0,'Přístroje DC',[-.965,2.51,-3.275],[.76,1.63,.694],'Strojovna u stanoviště I',
 'Stejnosměrná větev přivádí energii do meziobvodů měničů. Filtry a přepínače jsou zde sloučeny.',
 '3 kV DC','LDC M1 M2','CD')
item('TR',0,'Trakční transformátor',[0,.802,0],[1.796,.838,4.077],'Pod rámem mezi podvozky',
 'Odděluje primární obvod a mění střídavé napětí pro pulzní usměrňovače. V režimu 3 kV DC se tato funkce nepoužívá.',
 'Vstup 25 kV nebo 15 kV AC','AC M1 M2','CDE','transformer')
for(const k of [1,2]){
 const t=k===1?-1:1,roman=k===1?'I':'II',first=k===1?1:3
 item('M'+k,1,'Trakční měnič M'+k,[.961*t,2.494,0],[.793,1.76,3.575],'Strojovna, podélná skříň uprostřed vozidla',
  'Na AC přizpůsobí napájení pulzní usměrňovač. Z meziobvodu vytvářejí dva střídače třífázové proudy s proměnnou frekvencí. Při brzdění energie teče opačně.',
  'Moduly IGBT • dva motory na skříň','TR DC TM'+first+' TM'+(first+1)+' R'+k+' PP','CDE','inverter')
 item('R'+k,1,'Brzdový odporník '+roman,[-.942*t,2.501,t*2.65],[.784,1.602,.696],'Strojovna pod výfukem ve střeše, strana '+roman,
  'Brzdový měnič připojuje odporník k meziobvodu. Elektrická energie se přemění na teplo a ventilace ji odvede pryč.',
  'Odporová brzda','M'+k+' CH','CD')
 item('B'+k,2,'Podvozek '+roman,[0,.675,t*4.4],[2.632,1.05,3.719],'Pod stanovištěm '+roman+' a krajní částí strojovny',
  'Každou nápravu pohání samostatný asynchronní motor. Převod zpomaluje otáčení a zvětšuje moment na dvojkolí.',
  'Bo′Bo′ • dvojkolí Ø 1 250 mm • převod 1 : 4,06','TM'+first+' TM'+(first+1),'ES','drive')
 for(let j=0;j<2;j++){
   const n=first+j,z=t*4.4+(j?1:-1)*.697
   item('TM'+n,2,'Trakční motor '+n,[0,.648,z],[1.061,.723,.734],'Podvozek '+roman+' • dvojkolí '+n+' od stanoviště I',
    'Magnetické pole statoru indukuje proudy ve vodivé kleci rotoru. Rozdíl otáček pole a rotoru vytváří moment. Při elektrické brzdě se stroj stává generátorem.',
    'ML 4550 K/6 • 1 130 V jmenovitě • max. fázový proud 647 A','M'+k+' B'+k+' V'+n,'DES','motor')
 }
}
item('PP',3,'Pomocné pohony',[.91,2.97,1.025],[.587,.431,.853],'Funkční uzel u měničové skříně',
 'Vlastní větev z meziobvodu napájí pomocné motory. Dvě obdobné větve schématu jsou pro přehlednost spojeny do jedné.',
 'Ventilátory a kompresor • třífázové stroje','M1 M2 K NA CH','DSF')
item('K',3,'Kompresor',[.741,2.315,4.249],[.638,.648,.761],'Strojovna u stanoviště II',
 'Motor pohání kompresor. Stlačený vzduch prochází přes vysoušeč do zásob. Samotná palubní baterie v příběhu hlavní kompresor nerozběhne.',
 'Pomocný pohon • tlak ve výuce je modelový','PP VS','CSF')
item('NA',4,'Nabíječ baterie',[.947,2.426,3.023],[.762,1.344,.656],'Strojovna u stanoviště II',
 'Při napájení z pomocné sítě dobíjí palubní baterii. Zobrazené napojení na společný pomocný uzel je zjednodušené.',
 'Palubní síť 24 V','PP AKU','CF')
item('AKU',4,'Palubní baterie',[1.063,.774,-.356],[.35,.581,1.338],'Skříň pod rámem vedle transformátoru',
 'Udržuje napájení vybraných nízkonapěťových spotřebičů i při odstavení. Energie uložená v baterii tu nezajišťuje trakci.',
 '24 V jmenovitě • model bez umělého rychlého vybití','NA CTRL SV1 SV2 HL1 HL2','CF')
for(const k of [1,2]){
 const t=k===1?-1:1,roman=k===1?'I':'II'
 item('SV'+k,4,'Světlo kabiny '+roman,[.36,3.562,6.53*t],[1.692,.094,1.324],'Strop stanoviště '+roman,
  'Svítidla ukazují modelovaný odběr z palubní sítě po zapnutí osvětlení kabin.',
  '24 V • didaktická vazba','AKU','F')
 item('HL'+k,4,'Čelní osvětlení '+roman,[0,2.17,t*8.179],[2.197,.311,.182],'Světelná skupina na čele '+roman,
  'Přepnutím v herním modelu se rozsvítí čelní světla. Skutečné jištění a vnitřní napájecí měniče zde nejsou doloženy.',
  '24 V • didaktická vazba','AKU','F')
}
item('CTRL',5,'Řízení a diagnostika',[-.937,2.535,-4.032],[.762,1.409,.502],'Schematicky u skříní zabezpečení',
 'Řízení předává žádaný moment měničům a přijímá provozní údaje. Ve hře samostatný kanál TM3 neposkytuje spolehlivou rychlost.',
 'Mikroprocesorové řízení • poloha uzlu odhadnuta','AKU M1 M2','SCF')
item('CB',5,'Stanoviště I',[0,2.47,-7.45],[2.452,.359,.834],'Pult strojvedoucího',
 'Přístroje a obrazovky zprostředkují informace o vozidle. Diagnostické rozhraní je v této rekonstrukci oddělené od ovládání trakce.',
 'Obě stanoviště zobrazena ve stejné geometrii','CTRL','CF')
item('CH',6,'Chlazení výkonové části',[1.262,3.573,.201],[.193,.523,3.116],'Filtry sání v horní části bočnice',
 'Proudění vzduchu odvádí ztrátové teplo měničů a transformátoru. Při odporovém brzdění je samostatný výfuk nad odporníkem.',
 'Nucené chlazení • společné schématické znázornění','PP TR M1 M2 R1 R2','CF')
for(const [id,x,z] of [[1,-.971,-4.69],[2,.971,-3.372],[3,-.971,3.431],[4,.971,4.809]]){
 item('V'+id,6,'Chladicí sloup '+id,[x,2.539,z],[.654,1.649,.474],'Krajní oddíl strojovny u kabiny '+(id<3?'I':'II'),
  'Ventilátor přivádí chladicí vzduch k trakčnímu motoru. Přiřazení konkrétního sloupu k číslu motoru je ilustrační.',
  'Větrání trakčních motorů','PP TM'+id,'CSF')
}
item('VS',7,'Vysoušeč vzduchu',[-.92,2.44,4.152],[.432,.966,.494],'U kompresoru na konci strojovny',
 'Odstraňuje vlhkost ze stlačeného vzduchu před uložením do tlakové soustavy.',
 'Pneumatika • modelová větev','K Z','CF')
item('Z',7,'Zásoba vzduchu',[.979,2.412,-3.667],[.681,1.142,.537],'U pneumatické desky u stanoviště I',
 'Zobrazené pomocné vzduchojemy zastupují společnou zásobu herního modelu. Přesná cesta vzduchu k houkačce není doložena.',
 'Tlak v barech • soustředěný model','VS PD','CF')
item('PD',7,'Pneumatická deska',[.814,2.546,-4.353],[.392,1.393,.433],'Strojovna u stanoviště I',
 'Ventily a rozvody vedou vzduch ke spotřebičům. Poloha a složení přístupného osazení jsou rekonstruované.',
 'Rozvod vzduchu','Z H','CF')
item('H',7,'Houkačka',[0,3.591,-7.175],[.694,.237,.37],'Modelový uzel u stanoviště I',
 'Proudění vzduchu vybudí zvuk. S klesajícím tlakem zvuk slábne. Doba stisku určuje spotřebu vzduchu.',
 'Zjednodušený spotřebič • poloha odhadnuta','PD','F')
export const ids=Object.keys(data)
export const systems=['25 kV • 50 Hz','15 kV • 16,7 Hz','3 kV DC']
export const phases=['Odstavení','Rozjezd','Jízda','Rekuperace','Odporová brzda','Pomocné pohony']
