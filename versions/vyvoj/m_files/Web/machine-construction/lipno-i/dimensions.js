// Podélný řez v metrech, svislá osa +Y, X=Z=0, azimut od +Z k +X.
// Hodnota, třída, opora odhadu. Absolutní měřítko generátoru je odhad.
export const dimensions={
 poles:[16,'A','ČEZ A a VUT D16, 8 párů'], slots:[144,'D','3 fáze × 16 pólů × q=3'], pitch:[8,'D','zkrácení 8/9, dvě vrstvy'],
 rotorR:[2.4,'C','odhad měřítka dle montáže C, ±0,35 m'], rotorH:[2.88,'C','odhad H/D ≈ 0,60 ± 0,09 z čelní výšky a šířky rotoru C, kontrola D16, perspektiva a zákryt čel'],gap:[.022,'C','radiální mezera ±0,010 m'],
 genY:[6.5,'B','ČKD obr. 12, 218 px × 8/265 m, ±0,4 m'],seatR:[3.35,'C','uložení hvězdy ±0,4 m'],seatTop:[8.62,'C','dosedací plocha nahoře ±1 m'],seatBottom:[4.38,'C','dosedací plocha dole ±1 m'],
 shaftR:[.36,'C','podle poměru k průměru rotoru v C, ±0,08 m'], guideY:[1.55,'C','vodicí ložisko turbíny ±0,3 m'], lowerY:[4.05,'C','spodní generátorové ±0,7 m'], thrustY:[9.12,'C','závěsné ±1 m'],
 runnerD:[2.15,'A','A, H, kolo TG2 2013'],runnerN:[17,'A','ČKD 2016, s. 3, TG2 obě období'],runnerY:[0,'D','počátek ve vstupu oběžného kola'],flangeY:[.62,'C','styk hřídele s kolem ±0,1 m'],gateN:[20,'A','ČKD 2016, s. 3, po opravě TG2'],oldGates:[24,'A','ČKD 2016, s. 3, před opravou TG2, též D14'],gateR:[1.38,'C','roztečná kružnice ±0,1 m'],gateH:[.50,'C','světlá výška ±0,1 m'],stayN:[20,'B','19 profilů a jazyk, ČKD obr. 5, nejistota ±1'],seatHydro:[1.20,'C','horní osazení víka ±0,2 m'],inletD:[4.5,'A','D13, přívodní šachta před redukcí'],outletY:[-7.55,'B','ČKD obr. 12, 8 m na 265 px, od vstupu cca 250 px, ±0,8 m']}
export const P=Object.fromEntries(Object.entries(dimensions).map(([k,[v]])=>[k,v]))
