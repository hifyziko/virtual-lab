/* Short original teaching notes. Source locators and review limits: docs/LITERATURA-MODULY.md. */
(() => {
 'use strict';
 const sources = {
  kep:'Jiří Muška, KEP FEL ZČU: Střídavý harmonický signál, Úvod do fázorových diagramů a Symbolicko-komplexní metoda.',
  fourier:'Jez Swanson, An Interactive Introduction to Fourier Transforms.',
  powerVoice:'Hi! Fyziko, autorský scénář o práci pole a driftu elektronů (AC_2_UI).',
  rmsVoice:'Hi! Fyziko, autorský scénář o tepelném účinku střídavého proudu (RLC_voice_R1).',
  inverter:'Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.4, s. 65–72.',
  magnetic:'Bartoš: Teorie elektrických strojů, str. 6–7 (magnetický obvod a tokové vazby); Fitzgerald: Electric Machinery, kap. 1.2–1.4 (materiály a střídavé buzení).',
  energy:'Chmelík: kap. 33–34, tištěné str. 110 a 113 (napěťová a pohybová rovnice); Fitzgerald: Electric Machinery, kap. 3 (síla, moment a energetická bilance).',
  transformer:'Fitzgerald: Electric Machinery, kap. 2.2–2.5 a 2.7 (transformátor a náhradní schéma).',
  dynamoLoad:'V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 6.1, s. 94–96, obr. 6.1–6.3.',
 dynamometer:'V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 1.4, s. 20–21, obr. 1.20 a vztah (1.38).',
  generatorTests:'V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 5.2–5.4.3 a 5.5–5.6, s. 65–73 a 75–79.',
  inductionTests:'V. Bartoš, B. Skala, Měření na elektrických strojích, kap. 4.1, 4.3 a 4.4, s. 47–53.',
  transformerTests:'V. Bartoš, B. Skala, Měření na elektrických strojích, 2002, kap. 3.1–3.4, s. 32–38, obr. 3.2 a 3.6. A. E. Fitzgerald, C. Kingsley Jr., S. D. Umans, Electric Machinery, 6. vyd., 2003, kap. 2.5, s. 77–80.',
  winding:'Fitzgerald: Electric Machinery, kap. 4.3–4.6 (rozložené vinutí, točivé pole a napětí).',
  induction:'Fitzgerald: Electric Machinery, kap. 6.2–6.5 a 6.7 (skluz, moment a odpor rotoru).',
  synchronous:'Chmelík: kap. 37–38, tištěné str. 120–121 a 125 (transformace a model stroje); Fitzgerald: Electric Machinery, kap. 5.2 a 5.4–5.8 (fázory a výkonový úhel).',
  coordinates:'Chmelík: kap. 37, tištěné str. 120–121 (Parkova transformace); normalizace a směry os podle modelu projektu.',
  skin:'Vlastní analytické jádro HF1/HF2; předpoklady a ověření v hf-core/README.md a hf-core/HLASENI_OVERENI.md.',
  dc:'Chmelík: Stejnosměrné a komutátorové elektrické stroje, teorie obecného elektrického stroje; kap. 4, 6 a 18, tištěné str. 13, 17 a 62.',
  commutation:'Chmelík: týž svazek, kap. 8–10, tištěné str. 25–38 (reakce kotvy, kompenzace a komutace).',
  dcwinding:'Chmelík: kap. 10 a 18, tištěné str. 29–30 a 62 (komutace a proudové větve kotvy).',
  dcdrive:'Chmelík: kap. 33–34, tištěné str. 110 a 113 (napěťová a pohybová rovnice); vlastní model pohonu projektu.',
  bldc:'Chmelík: kap. 22, tištěná str. 81 (princip elektronické komutace); vlastní model řízení BLDC projektu.',
  transient:'Chmelík: kap. 38, tištěná str. 125 (budicí a tlumicí obvody); Fitzgerald: Electric Machinery, dodatek C.2.',
  syncconnect:'Vlastní výukový model fázování generátoru k síti a jeho metodika.',
  stiffness:'Bartoš: Teorie elektrických strojů, str. 124–125 (synchronizační moment); Fitzgerald: Electric Machinery, kap. 5.7.',
  regulation:'Chapman: Instructor’s Manual, příklad 5-4(b–e), tištěné str. 115–116. Jde o příručku řešení, nikoli plnou učebnici.',
  model:'Vlastní výukový model projektu a jeho metodika; uvedené knihy elektrických strojů toto téma nepokrývají.',
  lawson:'S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 1.8, rámeček 1.4, str. 27; kap. 12.2, rámeček 12.1, str. 327; kap. 12.4–12.5, str. 329 a kap. 12.7, str. 333–334.',
  plasma:'S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.1–2.2, str. 30–32; rámečky 2.1 a 2.3.',
  drift:'S. Entler, V. Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.3–7.4, str. 141–148 (gyrace a drifty).'
 };
 const entries = {};
 function add(id, source, controls, points, equation, related) {
  if(entries[id]) throw Error('Duplicate module guide: '+id);
  entries[id]={source,controls,points,equation,related};
 }
 add('mag01-magnetizace','magnetic',
  ['Měňte budicí pole a sledujte současně domény a magnetizační křivku.','Porovnejte začátek magnetizace s oblastí nasycení.'],
  ['Nasycení znamená malý další přírůstek indukce při dalším zesilování pole; neznamená konec magnetického pole.','Doménový obrázek vysvětluje mechanismus, není mikroskopickým výpočtem konkrétního materiálu.'],null,['mag02-hystereze','tr02-magnetizacni']);
 add('mag02-hystereze','magnetic',
  ['Projděte buzením oběma směry a porovnejte stejné buzení při růstu a poklesu.','Sledujte, co zůstává po návratu budicího pole k nule.'],
  ['Stav závisí také na předchozím magnetování. Remanence a koercitivní pole popisují různé průsečíky hysterezní smyčky.','Pohyb doménové stěny je názorná idealizace; skutečný materiál má mnoho domén a mechanismů přepínání.'],null,['mag03-hysterezni-ztraty','11-transformator']);
 add('mag03-hysterezni-ztraty','magnetic',
  ['Měňte rozsah magnetování a porovnávejte plochu uzavřené smyčky.','Sledujte rozdíl mezi energií jednoho cyklu a výkonem ztrát.'],
  ['Plocha smyčky představuje energii rozptýlenou za cyklus a jednotku objemu.','Při stejné smyčce více cyklů za sekundu znamená větší ztrátový výkon. Skutečná smyčka se může s frekvencí také měnit.'],String.raw`w_h=\oint H\,\mathrm dB`,['mag02-hystereze','mag04-virive-proudy']);
 add('mag04-virive-proudy','magnetic',
  ['Porovnejte proudové smyčky v plném a děleném jádře.','Měňte frekvenci a sledujte velikost ztrát.'],
  ['Proměnný tok indukuje uzavřené proudy i v samotném vodivém železe.','Izolované plechy omezují proudové cesty. Neodstraňují hysterezní ztráty; jde o dva různé mechanismy.'],null,['mag03-hysterezni-ztraty','hf-skin-proximity']);
 add('hf-skin-proximity','skin',
  ['Zvyšujte frekvenci a porovnávejte rozložení proudu uvnitř vodičů.','Porovnejte samostatný vodič se soustavou blízkých vodičů.'],
  ['Skin efekt souvisí s vlastním proměnným polem, proximity efekt s polem okolních vodičů.','Nerovnoměrné rozložení proudu zvyšuje střídavý odpor a ztráty. Hloubka vniku je měřítko útlumu, nikoli ostrá hranice vedení.'],String.raw`\delta=\sqrt{\frac{2\rho}{\omega\mu}}`,['mag04-virive-proudy','tr05-rozptylova-reaktance']);
 add('em01-indukovane-napeti','energy',
  ['Natočte snímací cívku posuvníkem nebo tažením ve scéně. Porovnejte souhlasné, kolmé a opačné natočení při stejném buzení.','Zvyšte frekvenci při stejné amplitudě proudu. Porovnejte vrcholy tokové vazby a napětí. Pozastavte animaci a najděte okamžik největšího napětí.'],
  ['Obě cívky stojí. Proud první cívky mění tokovou vazbu druhé. Největší velikost napětí nastává při nejrychlejší změně vazby.','Vzájemná indukčnost je při pevné poloze cívek v tomto lineárním modelu konstantní.'],String.raw`u_i=-M\frac{\mathrm d i_1}{\mathrm dt}`,['em01-pohybove-napeti','em02-vzajemna-indukcnost']);
 add('em01-pohybove-napeti','energy',
  ['Táhněte tyčí v poli a obraťte směr. Sledujte polaritu voltmetru.','Při posuvu pole měňte jeho rychlost. Při otáčení cívky sledujte napětí během jedné otáčky.'],
  ['V homogenním poli závisí napětí tyče na indukci, aktivní délce vodiče a rychlosti kolmé k poli i vodiči.','Ve stojící cívce se při posuvu prostorově proměnného pole mění tok. V otáčející se cívce se mění její orientace vůči poli.'],String.raw`u_i=Blv`,['em01-indukovane-napeti','em02-vzajemna-indukcnost']);
 add('em02-vzajemna-indukcnost','magnetic',
  ['Ponechte budicí proud a oba počty závitů stejné. Postupně zvolte 0°, 90° a 180° a porovnejte modrou levou osu vlastní indukčnosti a červenou pravou osu vzájemné indukčnosti.','Ve scéně porovnejte modrý vektor pole s oranžovou kolmou složkou k ploše druhé cívky. Druhá cívka je rozpojená; mění se její toková vazba, ale neteče jí proud.'],
  ['Vzájemná indukčnost popisuje tokovou vazbu jedné cívky způsobenou proudem druhé.','Lineární superpozice předpokládá stálé parametry magnetického obvodu; při nasycení tento předpoklad obecně neplatí.'],String.raw`\psi_1=L_1 i_1+M i_2`,['tr01-matematicky','tr05-rozptylova-reaktance']);
 add('em03-silove-ucinky','energy',
  ['Obracejte směr proudu v jednom vodiči a porovnávejte směr sil.','Měňte vzdálenost vodičů a sledujte sílu i tvar pole.'],
  ['U rovnoběžných vodičů se stejně orientované proudy přitahují a opačně orientované odpuzují.','Síla působí i bez pohybu. Mechanický výkon ale vyžaduje pohyb ve směru její složky.'],String.raw`p_{\mathrm{mech}}=\mathbf F\cdot\mathbf v`,['em04-premena','dc01-princip']);
 add('em05-reluktance','energy',
  ['Při zapnutém proudu vychylte kotvičku a pusťte ji. Sledujte úhel a moment.','Obraťte proud cívky a porovnejte moment při stejném úhlu. Nastavením tlumení měňte dobu, po kterou kotvička kmitá.'],
  ['Reluktanční moment je úměrný druhé mocnině proudu a závisí na natočení kotvičky.','Souosé natočení kotvičky odpovídá větší indukčnosti a menší reluktanci magnetického obvodu.'],
  String.raw`M=\tfrac12 I^2\frac{\mathrm dL}{\mathrm d\vartheta}`,['em02-vzajemna-indukcnost','em04-premena']);
 add('em04-premena','energy',
  ['Projděte jednotlivé experimenty a vždy porovnejte sílu, pohyb a elektrický výkon.','Zastavte pohyb a odlište nenulovou sílu či moment od mechanického výkonu.'],
  ['Přivedená energie se může rozdělit na energii pole, mechanickou práci a ztráty.','Indukované napětí nelze obecně ztotožnit jen s pohybovým napětím; existuje také transformační složka.'],String.raw`p_{\mathrm{mech}}=M\omega`,['em01-indukovane-napeti','dc03-schema']);
 add('tr01-matematicky','transformer',
  ['Měňte proudy a vazbu vinutí; sledujte vazby toků a napěťové rovnice.','Porovnejte dokonalou vazbu s případem rozptylu.'],
  ['Tok a toková vazba nejsou stejné veličiny: vazba zahrnuje i počet závitů.','Převod napětí ideálního transformátoru plyne ze společného toku, nikoli ze stejnosti proudů obou vinutí.'],String.raw`\psi=N\Phi`,['tr03-schema','tr05-rozptylova-reaktance']);
 add('tr02-magnetizacni','transformer',
  ['Porovnejte časový průběh toku s magnetizačním proudem.','Měňte buzení a sledujte nárůst proudových špiček při vstupu do nasycení.'],
  ['Při téměř sinusovém napětí může být magnetizační proud výrazně nesinusový.','Při daném kmitočtu určuje tok především integrál napětí; zvýšení napětí nebo snížení frekvence přibližuje jádro nasycení.'],String.raw`u_i=N\frac{\mathrm d\Phi}{\mathrm dt}`,['mag01-magnetizace','tr04-pricna-vetev']);
 add('tr03-schema','transformer',
  ['Měňte zátěž a porovnávejte napětí, proudy a úbytky na prvcích schématu.','Sledujte zvlášť příčnou větev a podélné impedance.'],
  ['Příčná větev reprezentuje magnetování a ztráty v železe; podélné prvky odpor vinutí a rozptyl.','Přepočet na jednu stranu zachovává výkonovou bilanci; přepočtený proud není skutečný proud druhého vinutí.'],null,['tr09-mereni','tr04-pricna-vetev','tr05-rozptylova-reaktance']);
 if(window.Lab?.catalog?.some(m=>m.id==='am06-mereni'))add('am06-mereni','inductionTests',
  ['Změř převod motoru při napájení statoru a rotoru.','Naprázdno snižuj napětí a sleduj otáčky a proud. Nakrátko zajisti hřídel a zvyšuj napětí až do jmenovitého proudu statoru.'],
  ['Při poklesu otáček roste skluz. Najdi minimum proudu naprázdno.','Pro rozdělení ztrát vyber část charakteristiky, kde při snižování napětí ještě neroste proud.','V pohledu Řez sleduj při rozběhu tři kroužky u výstupní hřídele. Pevné kartáče je spojují se svorkami K, L a M. Posouvej Průhlednost doprava. Po odkrytí kostry a plechů uvidíš pevný koš statorového vinutí. Uvnitř se s hřídelí a kroužky otáčí vinutí rotoru.'],null,['tr09-mereni','am01-princip']);
 add('dc23-mereni','dynamoLoad',
  ['Zapoj cizí buzení, spusť asynchronní motor a po rozběhu nastav na dynamu 110 V naprázdno.','Sepni vypínač K, zmenšuj odpor zátěže a ukládej body. Rozepni K a sleduj napětí a proud. Po zastavení obrať sériové vinutí. Opakuj s derivačním buzením.'],
  ['Kompaundní vinutí zesiluje hlavní pole. Protikompaundní je zeslabuje.','Při derivačním buzení pokles napětí zeslabuje i buzení. Za ohybem klesá při zmenšování odporu také proud.'],String.raw`\Delta U=U_0-U,\qquad P=UI`,['dc22-mereni','am06-mereni']);
 add('dc22-mereni','dynamometer',
  ['Připoj stabilizovaný zdroj k A1 a A2. Zapoj buzení, tachodynamo a zátěž generátoru. Nastav budicí proud a napětí kotvy. Zapni zdroj a odečti moment naprázdno.','Přepni na pohled Dynamometr, zvyšuj zátěž a ukládej body. Sleduj pohyb kostry a ručičky.'],
  ['Reakční moment natáčí výkyvnou kostru. V ustálené poloze ho vyrovnává moment závaží.','Pro výpočet výkonu na hřídeli odečti od údaje stupnice moment naprázdno. Účinnost vztahuj k příkonu kotvy.'],String.raw`P=M\frac{\pi n}{30},\qquad\eta=\frac{P}{U_a I_a}`,['sm13-mereni','dc19-vinuti-komutace']);
 add('sm13-mereni','generatorTests',
  ['Změř charakteristiky naprázdno a nakrátko a urči reaktance.','Porovnej sled fází, frekvenci, napětí a fázový rozdíl. Po připojení udržuj výkon měničem.'],
  ['Při změně buzení porovnej statorový proud a jalový výkon.','Najdi minimum každé V-křivky.','Naprázdno nastav měnič na nulu a zapni zdroj. V pohledu Řez pomalu zvyšuj frekvenci měniče a sleduj hřídel. Vpravo se pod kartáči budiče střídají lamely komutátoru. Uprostřed se každý kartáč dotýká stále stejného hladkého kroužku. Tudy přivádíš stejnosměrný proud do budicího vinutí rotoru generátoru. Posuň Průhlednost ze středu do tří čtvrtin. Koš statorového vinutí stojí. Na konci dráhy uvidíš, jak se s hřídelí otáčejí budicí cívky šesti pólů i vinutí kotvy budiče.'],null,['sm12-synchronizing','sm11-v-curves']);
 add('tr10-naprazdno','transformer',['Propoj vinutí a sondy. Při stejném úhlu sepnutí obrať znaménko počátečního zmagnetování.','Nech počáteční zmagnetování nulové. Změň remanentní indukci materiálu a zopakuj měření.'],['Porovnej první proudovou špičku a tvar ustáleného magnetizačního proudu.','Odpoj N a porovnej třetí harmonickou proudu a indukovaného napětí.','Otevři a uzavři sekundární trojúhelník.'],null,['11-transformator','tr02-magnetizacni','mag01-magnetizace','mag02-hystereze','mag03-hysterezni-ztraty','tr04-pricna-vetev','tr09-mereni','mat-slozky']);
 add('tr09-mereni','transformerTests',
  ['Změř odpory obou vinutí a převod transformátoru.','Při zkoušce naprázdno nech sekundární vinutí rozpojené. Nakrátko spoj jeho tři svorky a při sníženém napětí nastav jmenovitý proud primáru.'],
  ['Při nasycení porovnej přírůstky napětí a proudu.','V prohlídce transformátoru posouvej Průhlednost doprava. Pod vnějším vinutím VN uvidíš vinutí NN blíže k jádru. Obě vinutí na jednom sloupku spřahuje společný magnetický tok.','Nakrátko přepočti odpor sekundáru na primár a porovnej ztráty při plném a polovičním proudu.'],null,
  ['tr02-magnetizacni','tr03-schema','tr04-pricna-vetev','tr05-rozptylova-reaktance','tr08-zkratovy-proud']);
 add('tr04-pricna-vetev','transformer',
  ['Posuňte ovladač od ideálního ke skutečnému jádru a sledujte, jak konečná permeabilita zvyšuje potřebné magnetické napětí a proud naprázdno.','Přidejte odporovou zátěž a sledujte, jak se v náhradním schématu objeví proud sekundáru.'],
  ['Magnetizační proud vytváří tok. Činná složka proudu naprázdno kryje zejména ztráty v železe.','Lineární náhradní větev je aproximace pracovního bodu; sama nevystihuje hysterezi ani proudové špičky při nasycení.'],null,['tr02-magnetizacni','mag03-hysterezni-ztraty']);
 add('tr05-rozptylova-reaktance','transformer',
  ['Zvětšete rozptylovou indukčnost a sledujte, jak roste sériová reaktance. Připojte odporovou zátěž a porovnejte úbytky napětí po objevení proudu sekundáru.','Porovnejte tok společný oběma vinutím s tokem vázaným pouze na část soustavy.'],
  ['Rozptyl představuje energii pole, která se neúčastní ideální společné vazby obou vinutí.','Rozptylová reaktance způsobuje úbytek napětí a omezuje zkratový proud. Sama ideální reaktance činný výkon nespotřebovává.'],String.raw`X_\sigma=\omega L_\sigma`,['tr03-schema','tr08-zkratovy-proud']);
 add('tr06-hodinove-cislo','transformer',
  ['Přepínejte zapojení vinutí a porovnávejte fázory příslušných sdružených napětí.','Sledujte orientaci vinutí a sled fází; teprve potom odečítejte hodinové číslo.'],
  ['Hodinové číslo vyjadřuje posun sekundárního sdruženého napětí vůči primárnímu ve standardním hodinovém zobrazení.','Nezaměňujte fázové a sdružené napětí. Stejný převod závitů nemusí znamenat stejný převod sdružených napětí.'],null,['tr01-matematicky','sm12-synchronizing']);
 add('tr08-zkratovy-proud','transformer',
  ['Ručním časovým odečtem porovnávejte okamžitý proud s obálkami.','Měňte okamžik vzniku zkratu a odpor s indukčností; sledujte první špičku.'],
  ['Proud po zapnutí tvoří ustálená střídavá složka a doznívající stejnosměrná složka.','Velká první špička není totéž co efektivní ustálený zkratový proud. Odpor určuje rychlost zániku nesymetrie.'],String.raw`\tau=\frac{L}{R}`,['tr09-mereni','tr05-rozptylova-reaktance','11-transformator']);
 add('11-transformator','magnetic',
  ['Porovnejte zapnutí v různých fázích napětí a různé počáteční magnetování.','Sledujte tok a proud společně, zejména první půlperiodu po zapnutí.'],
  ['Zapínací proud je především důsledkem přechodného nárůstu toku a nasycení jádra.','Zapnutí v nule napětí může být pro tok nepříznivé. Výsledek závisí také na remanenci; nelze jej určit jen okamžitou velikostí napětí.'],null,['tr02-magnetizacni','mag02-hystereze']);
 add('01-drazky','winding',
  ['Měňte rozložení proudů v drážkách a porovnávejte je se schody magnetického napětí.','Sledujte změnu znaménka skoku při obrácení proudu vodičem.'],
  ['Skok magnetického napětí odpovídá proudovému obložení v dané drážce.','Nesinusový prostorový průběh lze rozložit na harmonické; každá má vlastní amplitudu a počet pólů.','Nákres siločar používá lineární dvourozměrný model s hladkým rotorem. Měřítko pole je relativní.'],null,['07-vinuti','02-rozloha']);
 add('07-vinuti','winding',
  ['Porovnávejte jednotlivé fáze a jejich výsledný prostorový součet.','Měňte uspořádání vinutí a sledujte základní vlnu i vyšší harmonické.'],
  ['Časový průběh proudu a prostorové rozložení vodičů jsou dvě různé příčiny harmonických.','Symetrická soustava může vytvářet točivé pole i tehdy, když jednotlivé fáze samy vytvářejí pole pulzující.'],null,['tocive-pole','06-casoprostor']);
 add('tocive-pole','winding',
  ['Měňte amplitudy a fáze napájení a sledujte trajektorii výsledného vektoru.','Obraťte sled fází a porovnejte směr otáčení pole.'],
  ['Kruhové pole vyžaduje odpovídající souměrné vinutí a vyvážené napájení. Nesymetrie může vytvořit eliptické pole.','Mechanická rychlost základního pole závisí na frekvenci a počtu pólových dvojic.'],String.raw`n_s=\frac{60f}{p}`,['07-vinuti','am01-princip']);
 add('12-krok','winding',
  ['Zkraťte cívkový krok a porovnávejte skládání obou stran cívky.','Sledujte zvlášť základní a vybranou vyšší harmonickou.'],
  ['Zkrácení kroku může potlačit určitou harmonickou, zároveň obvykle sníží i základní složku.','Fázorový posun mezi stranami cívky je pro různé řády harmonických různý.'],null,['02-rozloha','04-cinitel']);
 add('02-rozloha','winding',
  ['Měňte rozložení cívek v pásmu a porovnejte jednotlivé fázory s jejich součtem.','Změňte prostorový řád ν a porovnejte délku výsledné šipky při stejném počtu drážek na pól a fázi.'],
  ['Rozložením se napětí jednotlivých cívek nesčítají vždy aritmeticky, ale jako fázory.','Činitel rozlohy patří ke konkrétní harmonické; nelze jednu hodnotu použít pro celé nesinusové pole.'],null,['12-krok','04-cinitel']);
 add('04-cinitel','winding',
  ['Měňte krok a rozlohu a porovnávejte jejich samostatný i společný účinek.','Porovnejte základní harmonickou s nežádoucí vyšší složkou.'],
  ['Činitel vinutí spojuje účinek kroku a rozlohy pro daný řád harmonické.','Dobré potlačení vyšší harmonické je kompromis s velikostí užitečné základní složky.'],String.raw`k_{w\nu}=k_{p\nu}k_{d\nu}`,['05-drazkove','08-zesikmeni']);
 add('03-pohyb','winding',
  ['Zvolte jeden pólový pár a řád 5. V prostorovém režimu spočítejte kladné oblasti kolem vzduchové mezery.','Přepněte na časové harmonické. Sledujte jedinou kladnou oblast a spočítejte kmity v pevné sondě během jedné základní periody.'],
  ['Prostorový řád určuje počet opakování vlny na pólový pár. Časový řád určuje počet kmitů v sondě za základní periodu.','Pátá prostorová vlna obíhá pětkrát pomaleji než základní. Pátá časová harmonická na základní prostorové vlně obíhá pětkrát rychleji. Obě postupují zpětně.'],null,['06-casoprostor','10-asynchronni']);
 add('05-drazkove','winding',
  ['Měňte parametry vinutí a porovnávejte činitele základní a drážkových harmonických.','Sledujte, které složky zůstávají výrazné i při potlačení jiných řádů.'],
  ['Diskrétní uložení vodičů do drážek vytváří specifické skupiny prostorových harmonických.','Činitel vinutí sám neurčuje celkový hluk či ztráty; záleží i na geometrii, permeanci a provozním bodu.'],null,['04-cinitel','08-zesikmeni']);
 add('06-casoprostor','winding',
  ['Měňte časové a prostorové harmonické odděleně.','Porovnávejte průběh v pevném místě s obrazem pole po obvodu v jednom okamžiku.'],
  ['Časový řád určuje časový kmitočet, prostorový řád počet pólových dvojic.','Stejný prostorový tvar může mít při jiném časovém kmitočtu jinou rychlost pohybu.'],null,['03-pohyb','tocive-pole']);
 add('08-zesikmeni','winding',
  ['Přesuňte vlny z řezů na společnou osu. Zelená vlna nahoře odpovídá začátku a červená polovině délky. Čárkovaná šedá vlna ukazuje stav bez zešikmení. Zlatá čára sleduje jednu drážku.','Zvolte zešikmení o jednu drážkovou rozteč. Porovnejte potlačení drážkové harmonické s poklesem základní vlny. V režimu Celá tyč A–C sledujte součet místních příspěvků k napětí mezi svorkami.'],
  [String.raw`Vlny jednotlivých řezů zůstávají. Při rozpětí fáze \(360^\circ\) jsou příspěvky ze začátku a poloviny délky opačné. Spodní zelená křivka je průměr příspěvků všech řezů po celé délce.`,'Axiálně posunuté řezy dávají příspěvky s různou fází. Zešikmení zeslabí i základní složku. Úplný výpočet ztrát a momentového zvlnění vyžaduje podrobnější model.', 'Prostorový graf ukazuje dvě periody vybrané složky. Amplitudy v grafu i tabulce odpovídají stejné složce bez zešikmení. Nejde o skutečné spektrum stroje.'],null,['05-drazkove','04-cinitel']);
 add('am01-princip','induction',
  ['Porovnejte stojící rotor s rotorem blízko rychlosti pole.','Při stejném skluzu změňte odpor klece. Potom nastavte synchronní otáčky a porovnejte magnetická napětí a spřažené toky.'],
  ['Proud v rotoru vzniká díky relativnímu pohybu vůči poli.','Při přesně synchronní rychlosti ideální základní vlna neindukuje rotorový proud, a proto nevytváří asynchronní moment.'],String.raw`s=\frac{n_s-n}{n_s}`,['am02-momentova-charakteristika','10-asynchronni']);
 add('am02-momentova-charakteristika','induction',
  ['Měňte pracovní rychlost a sledujte bod na momentové charakteristice.','Porovnejte průsečíky motorové a zátěžové charakteristiky.'],
  ['Rovnost momentů určuje kandidáta ustáleného bodu; jeho stabilita závisí na odezvě při malé změně rychlosti.','Maximum momentu vymezuje přetížitelnost daného ustáleného modelu, ne automaticky dovolený trvalý provoz.'],null,['am05-odpor-rotoru','am04-trakcni']);
 add('am05-odpor-rotoru','induction',
  ['Spusťte otáčení pole nebo nastavte polohu ručně. Ve spodním grafu porovnejte tangenciální složku s velikostí celé síly na tyči a s výslednicí na rotor.','Nastavte nulový odpor a porovnejte okamžitý a střední moment. Zvolte Tok statoru smyčkou a natočte pole do polohy největšího toku.'],
  ['Odpor rotoru umožňuje činný přenos výkonu, ale současně způsobuje ztráty.','Ve zjednodušeném ustáleném schématu zvýšení odporu posouvá maximum k většímu skluzu; nezajišťuje obecně vyšší účinnost.'],String.raw`P_{\mathrm{Cu2}}=sP_\delta`,['am02-momentova-charakteristika','am01-princip']);
 add('am04-trakcni','induction',
  ['Vypněte dynamiku a nastavte nulové otáčky a frekvenci 5,8 Hz. Uložte charakteristiku, vypněte Kompenzaci úbytku a sledujte pokles momentu. Pak přepněte R₁ = 0 a porovnejte všechny stavy podle momentu a napětí motoru.','Kolečkem přibližte oblast kolem synchronních otáček a tažením za pozadí posuňte výřez. Plný pohled obnoví rozsah obou os. Frekvenci měňte svislým tažením značky synchronních otáček vlevo nebo vodorovným tažením značky vpravo. Nastavte zápornou frekvenci a záporné otáčky. Potom zvyšte frekvenci ze 100 na 130 Hz a sledujte zvýrazněnou oblast omezenou momentem zvratu i pokles výkonu.'],
  ['Měnič kompenzuje fázor úbytku R₁I₁. Pro tento pokus je zvolena plná kompenzace do 6 Hz a lineární zeslabení do 20 Hz. Porovnejte záběrný moment při 5,8 Hz s přídavkem a bez něj.','Po dosažení napěťového limitu tok klesá a oblast přibližně konstantního výkonu má klesající dostupný moment.'],null,['am02-momentova-charakteristika','08-vozidla']);
 add('10-asynchronni','induction',
  ['Spusťte rozběh z klidu a sledujte pracovní bod na momentové charakteristice.','Změňte zátěž a sledujte, při kterých otáčkách se hnací a zatěžovací moment vyrovnají.'],
  ['Frekvence rotorového proudu je určena relativním pohybem pole vůči rotoru.','Zvětšené řezy a značky proudů slouží názornosti; jejich geometrie není výrobním výkresem.'],String.raw`f_2=|s|f_1`,['am01-princip','03-pohyb']);
 add('sm01-princip','synchronous',
  ['Zvolte Ustálený chod a nechte rotor ustálit. Pak zvolte Skok pod mez. Model z aktuální polohy a rychlosti rotoru vyhledá největší zvýšení zátěže s krokem 0,01 poměrné jednotky, po kterém se rotor ustálí bez prokluzu. Sledujte čárkovaný moment zátěže, kmitání elektromagnetického momentu a ustálení rotoru v novém úhlu.','Z téhož pokusu zvolte Skok nad mez. Model vypočítá zátěž větší než synchronní maximum. Sledujte, jak pole rotoru utíká. Kladný moment na hřídeli stroj zatěžuje, záporný jej pohání jako generátor.'],
  ['V synchronním ustáleném stavu se rotor a základní pole otáčejí stejnou rychlostí, ale mezi jejich osami zůstává zátěžný úhel.','Znaménko momentu a výkonu čtěte v motorické konvenci projektu; samotné natočení obrázku neurčuje tok energie.'],null,['sm02-schema','sm07-dq']);
 add('sm07-dq','synchronous',
  ['Při stejném proudu táhněte úchyt od osy pólu mezi póly. V grafu na první kartě sledujte, jak u vyniklých pólů základní harmonická zeslábne a u hladkého rotoru zůstane stejně velká. Na druhé kartě porovnejte průběhy v mezeře.','V kartě Rozklad d–q zvolte Šikmo a přepínejte Jen d, Jen q a Součet. Sledujte, jak se obě složky skládají do výsledného pole. Pak při stejném proudu přepněte na hladký rotor a porovnejte fialovou odezvu s šedým odhadem podle odezvy v ose pólu.'],
  ['U vyniklých pólů má příčná magnetická cesta větší reluktanci. Stejná velikost proudu proto vytváří v příčném směru menší tokovou vazbu. U ideálního hladkého rotoru se odezvy v obou směrech shodují.','V ustáleném sinusovém chodu popisují podélná a příčná synchronní reaktance obě tokové vazby. Každá se skládá z příslušné reaktance reakce kotvy a společné rozptylové reaktance.'],String.raw`X_d=X_{ad}+X_{a\sigma},\qquad X_q=X_{aq}+X_{a\sigma}`,['sm02-schema','sm08-rotor-dq','sm03-torque']);
 add('sm08-rotor-dq','coordinates',
  ['Natočte zelený vektor do kladného směru osy první fáze. Její proud dosáhne maxima. Po otočení o čtvrt otáčky klesne její proud na nulu.','Zvolte „Stejná rychlost“. Fázové proudy kmitají, zatímco oba průměty na rotorové osy zůstávají stálé. Pak zvolte „Pomalejší rotor“ a sledujte změnu průmětů.'],
  ['Fázor v předchozím pokusu popisuje jediný harmonický časový průběh. Prostorový vektor statorového proudu skládáme ze tří okamžitých fázových proudů.','Proudy mají společnou referenční hodnotu. Pro vyváženou sinusovou soustavu bez nulové složky použitá transformace zachovává amplitudu. Úhel proudového vektoru měříme od statorové osy první fáze.'],String.raw`i_a(t)=I_m\cos\theta_s(t),\qquad I_m=\lvert\mathbf{i}_s\rvert`,['em23-fazory','sm07-dq']);
 add('sm02-schema','synchronous',
  ['Měňte buzení, zatížení a parametry stroje a sledujte uzavření fázorového obrazce.','Porovnávejte hladký a vyniklý rotor při stejném pracovním bodu.'],
  ['Svorkové napětí, vnitřní napětí výsledného toku a budicí napětí jsou různé veličiny.','Vnější úhel je mezi svorkovým a budicím napětím; vnitřní úhel mezi vnitřním a budicím napětím. Přepnutí označení úhlu nemění stroj.'],String.raw`\overline{U_a},\quad\overline{U_i},\quad\overline{U_{ib}};\qquad\beta,\ \beta'`,['sm03-torque','sm06-torque-origin']);
 add('sm03-torque','stiffness',
  ['Měňte buzení a vyniklost a porovnávejte budicí a reluktanční část momentu.','Přepněte vnější a vnitřní úhlovou osu a sledujte tentýž pracovní bod.'],
  ['Reluktanční moment může existovat i bez buzení díky rozdílu podélné a příčné reaktance.','Statickou stabilitu určuje místní synchronizační tuhost. Hranice hladkého bezeztrátového stroje se nedá bez úprav přenést na každý model.'],String.raw`K_s=-\frac{\mathrm dM}{\mathrm d\beta}`,['sm02-schema','09-synchronni']);
 add('sm06-torque-origin','synchronous',
  ['Měňte pracovní bod a sledujte průmět proudu do směru vnitřního napětí.','Porovnávejte elektromagnetický výkon a moment v motorickém i generátorickém režimu.'],
  ['Výkon elektromagnetické přeměny souvisí se vzájemnou orientací vnitřního napětí a proudu.','Průmět nepatří obecně do osy svorkového napětí. Vztah níže platí pro třífázový výkon při fázových efektivních hodnotách; poměrný model používá vlastní výkonovou základnu.'],String.raw`P_{\mathrm{em}}=3\operatorname{Re}\!\left(\overline{U_i}\,\overline{I_a}^{\,*}\right)`,['sm02-schema','em04-premena']);
 add('sm04-transients','transient',
  ['Zkratky v hlavičce nastaví rázový, přibližný přechodný nebo ustálený bod na časové ose. Při dosažení značky na posuvníku se příslušné tlačítko zvýrazní.','Měňte čas po skoku a sledujte změnové proudy budicího obvodu a klece.'],
  ['Konečné napětí nedovoluje okamžitý skok tokové vazby uzavřeného rotorového obvodu. To není zákaz lokální změny indukce v každém bodě.','Předepsaný skok statorového proudu není úplná simulace zkratu. Číselné reaktance a časy jsou vlastnostmi výukového modelu.'],String.raw`u_r=R_ri_r+\frac{\mathrm d\psi_r}{\mathrm dt}`,['sm12-synchronizing','tr08-zkratovy-proud']);
 add('sm05-isolated','regulation',
  ['Měňte buzení, rychlost a druh zátěže; sledujte svorkové napětí a frekvenci.','Porovnejte zatížený bod s napětím naprázdno při stejném buzení a rychlosti.'],
  ['Samostatný generátor nemá napětí a frekvenci předepsané nekonečnou sítí.','Změna napětí zatížením závisí i na účiníku; kapacitní zátěž může napětí zvýšit. Model drží rychlost pohonem a neobsahuje regulátor ani přechodové děje.'],String.raw`\mathrm{VR}=\frac{U_{a0}-U_a}{U_a}\,100\,\%`,['sm11-v-curves','sm12-synchronizing']);
 add('sm11-v-curves','synchronous',
  ['Při zvoleném činném výkonu měňte buzení a sledujte proud a jalový výkon.','Porovnejte proudové minimum s oběma stranami V-křivky.'],
  ['V-křivka porovnává buzení při stálém činném výkonu a svorkovém napětí.','Minimum proudu odpovídá nejmenší potřebě zdánlivého výkonu při daném činném výkonu. Neexistující stabilní řešení není chybějící kus křivky k domyšlení.'],null,['sm02-schema','sm05-isolated']);
 add('09-synchronni','synchronous',
  ['Zvolte Bod A. Otevřete Výklad ploch a stiskněte Porovnat obě plochy. Kliknutím na oranžovou a zelenou kartu postupně zvýrazněte jejich příspěvky.','Zopakujte skok a sledujte, proč rotor pokračuje vpřed i po vyrovnání výkonů. Co odebere z energie kývání tlumicí klec?'],
  ['Při prvním pohybu vpřed značí oranžová plocha přebytek příkonu a zelená přebytek elektrického výkonu. Bez klece se obě při prvním obratu rovnají.','Modrá křivka se mění s budicím proudem. Po ustálení opět splývá se statickou. Nový pracovní bod leží při větším úhlu.'],null,['sm03-torque','sm12-synchronizing']);
 add('sm12-synchronizing','syncconnect',
  ['Posuvníkem Budicí proud srovnejte napětí generátoru se sítí. Nastavte také frekvenci, sled fází a okamžitý úhel.','Sepněte spínač a porovnejte proud a moment pro dobré a špatné sfázování.'],
  ['Malé rozdílové napětí v jediném okamžiku nenahrazuje kontrolu sledu fází a rozdílu frekvencí.','Klec tlumí relativní pohyb rotoru; neopravuje nesprávný sled fází. Model je výukový, nikoli návod k obsluze skutečné rozvodny.'],null,['sm04-transients','09-synchronni']);
 add('sm09-pmsm-phasor','synchronous',
  ['Zvolte vnořené magnety a proud 80 A. Táhněte za bod v grafu nebo za hrot šipky vpravo. Mění se úhel, velikost proudu zůstává stejná. Bod se u maxima přichytí. Úhel lze doladit šipkami na klávesnici.','Stiskněte Uložit bod. Kroužek označí uloženou polohu. Při stejném proudu ji dalším uložením opravíte. Postupně snižujte proud, ukládejte maxima a nakonec zvolte Ukázat optimum.'],
  ['Úhel proudu ε měříme od osy +q směrem k −d. Zátěžný úhel β se měří od svorkového napětí k budicímu. Nulový úhel proudu tedy neznamená nulový moment.','Pro vnořené magnety je příčná indukčnost větší. Při natočení doleva jsou rozdíl indukčností i podélný proud záporné. Reluktanční moment je proto při kladném příčném proudu kladný. Magnetický moment přitom klesá. MTPA hledá maximum jejich součtu při daném proudu.','Přepněte na povrchové magnety. Obě indukčnosti jsou 3 mH. Reluktanční moment je nulový a maximum leží v ose q.'],String.raw`\begin{gathered}i_d=-I\sin\varepsilon,\quad i_q=I\cos\varepsilon\\ M=\tfrac32 p\left[\Psi_{\mathrm{PM}}i_q+(L_d-L_q)i_di_q\right]\\ \mathrm{IPMSM}\quad L_q=6\,\mathrm{mH}>L_d=3\,\mathrm{mH}\end{gathered}`,['sm03-torque']);
 add('sm10-pmsm-drive','synchronous',
  ['Měňte požadavek pohonu a sledujte současně proudový a napěťový limit.','Porovnejte rozjezd s oblastí vyšších rychlostí.'],
  ['Proudový limit omezuje moment, rostoucí indukované napětí postupně spotřebovává napěťovou rezervu měniče.','Oslabování pole rozšiřuje rychlostní rozsah, ale nezaručuje zachování původního momentu ani neomezený výkon.'],null,['08-vozidla']);
 add('dc18-dve-pole','dc',
  ['Pomalu otáčejte rotorem a sledujte přepínání proudu komutátorem.','Porovnejte osu pole statoru s osou pole kotvy před přepnutím a po něm.'],
  ['Komutátor udržuje vhodnou orientaci pole kotvy vůči budicímu poli, i když se cívky otáčejí.','Mechanická poloha jedné cívky není totéž co prostorová osa výsledného proudového obložení celé kotvy.'],null,['dc01-princip','dc17-rozvinuti']);
 add('dc01-princip','dc',
  ['Spusťte pomalý chod nebo podržte rotor ručním natočením a sledujte proud i síly.','Obraťte proud kotvy nebo buzení a porovnejte směr momentu.'],
  ['Moment určuje součin toku a proudu kotvy; indukované napětí součin toku a rychlosti.','Pauza zastaví čas ukázky, nevypíná proud. Nenulový moment při zastaveném rotoru neznamená nenulový mechanický výkon.'],String.raw`M=k\Phi i_a,\qquad u_i=k\Phi\omega`,['dc18-dve-pole','dc03-schema']);
 add('dc02-kotva','dcwinding',
  ['Postupujte od jedné cívky k více cívkám pomocí ovladačů modulu.','Porovnejte průběh vybrané cívky s výsledkem na kartáčích.'],
  ['Napětí jedné otáčející se cívky mění polaritu; komutátor mění její připojení k vnějším svorkám.','Více prostorově rozmístěných cívek zmenšuje zvlnění, ale jejich sériové a paralelní spojení je nutné rozlišovat.'],null,['dc19-vinuti-komutace','dc06-komutace']);
 add('dc19-vinuti-komutace','dcwinding',
  ['Postupně sestavujte vinutí a sledujte vodivé cesty mezi kartáči.','Krokujte natočení a pozorujte přechod cívek mezi proudovými větvemi.'],
  ['Celkový proud kotvy se dělí do paralelních větví; proud jedné cívky není obecně celý svorkový proud.','Při přechodu pod kartáčem se dočasně mění propojení lamel a cívka komutuje. Počet větví závisí na druhu vinutí.'],null,['dc02-kotva','dc06-komutace']);
 add('dc06-komutace','commutation',
  ['Krokujte průchod kartáče přes dvě lamely a sledujte kontaktní plochy.','Porovnejte proud cívky s proudy obou lamel na začátku a konci komutace.'],
  ['Cívka musí během krátkého zkratování kartáčem obrátit proud, nikoli pouze přerušit jeho přívod.','Indukčnost brání rychlé změně proudu. O kvalitě komutace rozhoduje také kontakt a komutační pole; obrázek jiskry není výpočtem opotřebení kartáče.'],String.raw`u_L=L_\sigma\frac{\mathrm di}{\mathrm dt}`,['dc19-vinuti-komutace','dc17-rozvinuti']);
 add('dc17-rozvinuti','commutation',
  ['Zapínejte buzení, kotvu, kompenzaci a pomocné póly samostatně a společně.','Sledujte působiště polí pod hlavními póly a v oblasti komutace.'],
  ['Kompenzační vinutí omezuje reakci kotvy pod pólovými nástavci; pomocné póly pomáhají komutaci. Tyto funkce nejsou zaměnitelné.','Zobrazený součet polí využívá lineární báze. Při nasycení nelze obecně sečíst samostatné indukce stejným způsobem.'],null,['dc06-komutace','mag01-magnetizace']);
 add('dc03-schema','dcdrive',
  ['Měňte napětí, zatížení a buzení a propojujte pracovní bod se schématem.','Sledujte pořadí změn proudu, momentu a rychlosti po změně zatížení.'],
  ['Zatížení nezvyšuje proud přímo bez vazby na pohyb: pokles rychlosti sníží indukované napětí a změní napěťovou bilanci.','Odbuzení může zvýšit rychlost, ale při stejném proudovém limitu snižuje dostupný moment. Graf budicího proudu používá lineární vztah mezi proudem a tokem.','Moment ventilátoru roste s druhou mocninou otáček. Posuvník nastavuje moment při jmenovitých otáčkách. Křivka zahrnuje i mechanické ztráty. Ustálený pracovní bod leží v průsečíku s charakteristikou motoru.'],String.raw`u_a=R_a i_a+L_a\frac{\mathrm di_a}{\mathrm dt}+u_i`,['dc01-princip','em04-premena']);
 add('dc16-bldc-poloha','bldc',
  ['Otočte rotorem a sledujte Hallovy sondy. Kroužky označí polohy tří sond ve statoru. Vyplněná značka uvnitř kroužku znamená logickou jedničku. Otáčejte rotorem a v grafu odečtěte, která sonda se přepne.','Při otáčení sledujte sepnuté tranzistory v můstku, proudovou cestu a graf fázových proudů. Podržte dvojici fází a otočte rotorem. Kód sond se dál mění, sepnutá dvojice zůstává stejná.'],
  ['Snímač polohy může poskytovat informaci i při stání. Odhad z pohybového indukovaného napětí potřebuje dostatečnou rychlost.','Průchod napětí nulou a okamžik další komutace nejsou totožné události. Porovnání hvězdy a trojúhelníku vyžaduje rozlišit fázové a napájecí veličiny.'],null,['dc03-schema','dc15-bldc']);
 add('dc15-bldc','bldc',
  ['Krokujte šest komutačních stavů a sledujte sepnuté tranzistory a vodivou cestu.','Porovnávejte proudy fází s indukovaným napětím a momentem.'],
  ['Elektronika nahrazuje mechanické přepojování cívek podle polohy rotoru.','Idealizované proudové průběhy nejsou simulací každého spínacího přechodu měniče. PWM uvnitř komutačního intervalu je jiný děj než vlastní změna komutačního stavu.'],null,['dc16-bldc-poloha','dc06-komutace']);
 add('08-vozidla','model',
  ['Měňte rychlost, sklon a parametry vozidla; porovnávejte jednotlivé jízdní odpory.','Porovnejte potřebnou tažnou sílu a výkon při nízké a vysoké rychlosti.'],
  ['Odpor vzduchu roste přibližně s druhou mocninou rychlosti; jeho výkonový příspěvek při bezvětří s třetí.','Výkon na kolech není elektrický příkon baterie. Převod, účinnosti, adheze a zrychlování představují další podmínky pohonu.'],String.raw`P_{\mathrm{kola}}=F_{\mathrm{tah}}v`,['am04-trakcni','sm10-pmsm-drive']);
 add('fu01-reakce','model',
  ['Vyberte dvojici jader a případnou větev reakce; namiřte dělo a stiskněte Vystřelit. Shift s tažením přesouvá jádra.','Rychlost přehrávání lze ručně měnit i obrátit. Ruční volba má přednost před automatickým zpomalením.'],
  ['Teplota určuje vstupní podmínky, nikoli automatický úspěch každé reakce. Tunelová animace je didaktická ilustrace.','Zvětšené kresby nejsou měřítkem skutečných jader. Rychlosti u částic jsou fyzikální hodnoty modelu; posuvník mění rychlost přehrávání, ne tyto hodnoty.'],null,['fu02-galerie','em03-silove-ucinky']);
 add('fu02-galerie','model',
  ['Přepínejte skupiny Vše, částice, jádra a atomy.','Tažením prohlížejte prostorové modely a porovnávejte jejich druhy a popisky.'],
  ['Povrchy jsou názornou reprezentací, nikoli fotografií částic nebo ostrou hranicí elektronového obalu.','Porovnání barev a kreslených velikostí slouží orientaci; z náhledu nelze odečítat skutečné poměry rozměrů částic a atomů.'],null,['fu01-reakce']);
 sources.heating='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.3, s. 187–192, vztah (9.5), obr. 9.6–9.7 a kap. 9.3.2, s. 193.';
 sources.eccd='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.5.1–9.5.3, s. 194–199, obr. 9.8–9.11.';
 add('fu16-eccd','eccd',['Porovnej kolmý vstup se dvěma opačnými náklony svazku.','Časovým posuvníkem najdi okamžik největší proudové hustoty.'],['Při šikmém vstupu vybírá Dopplerův posun elektrony podle podélné rychlosti.','Elektrony po ohřevu ztrácejí původní směr pomaleji. Jejich výsledný tok a elektrický proud mají opačný směr.'],String.raw`J_\parallel=-e n_{\mathrm e}\langle v_\parallel\rangle`,['fu13-ohrev','fu11-rekonexe','fu17-rozptyl']);
 sources.scattering='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.5.2, s. 195–199, zejména s. 198 a obr. 9.11.';
 sources.resonance='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.17.3, s. 169. H. Zohm, MHD-Stabilität des Tokamak, kap. 1.2.3 a 4.1–4.2.1.';
 add('fu20-rezonance','resonance',['Vyber v hlavičce tvar a posuň bod P po fialové siločáře.','V pohledu Porovnání měň pouze bezpečnostní faktor a sleduj výchylku podél siločáry.'],['Na rezonanční ploše je fáze poruchy podél vybrané siločáry konstantní.','V lokálním modelu mizí příspěvek podélného ohybu k energii deformace.'],String.raw`q=m/\nu`,['fu19-tvar','fu11-rekonexe']);
 sources.shaping='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.1, s. 139, obr. 7.3 a kap. 7.17.3, s. 169. ÚFP AV ČR, magnetické cívky COMPASS.';
 add('fu19-tvar','shaping',['Začni kruhovým průřezem. Zvětši elongaci při stejném proudu a odečti počet toroidálních oběhů na jeden poloidální oběh.','Přidávej proud až do překrytí obou čar. Porovnej proud s výchozí hodnotou.'],['Při větší elongaci lze v eliptickém odhadu vést vyšší proud při stejném bezpečnostním faktoru.','Kladná triangularita může změnou zakřivení siločar a magnetického střihu umožnit strmější tlakový profil na okraji. V jádře pak lze dosáhnout vyššího tlaku.'],null,['fu09-princip','fu06-divertor']);
 sources.conductivity='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.1, s. 181. Model kovu a mikroskopické scény jsou vlastní didaktické rozšíření.';
 add('fu15-vodivost','conductivity',
  ['Zapni Oblasti rozptylu. Když se vlevo dole objeví šipka síly, pozastav animaci a odečti úhel mezi silou a rychlostí elektronu.','Posuň Zahřátí z minima na maximum. Porovnej rozsah kružnic a střední drift v kovu a potom oba průlety v plazmatu.'],
  ['Kmity zvětšují oblast kolem uzlu, v níž model vychyluje elektron. Četnější rozptyl odpovídá většímu měrnému odporu kovu.','V plazmatu se rychlejší elektron při podobném setkání vychýlí méně. Vzájemné odpuzování elektronů zachovává jejich celkovou hybnost. Měrný odpor určuje samostatný transportní model.'],
  String.raw`r_m=\frac{0{,}1+T_m/(300\,\mathrm K)}{1{,}1},\qquad r_p=\left(\frac{T_e}{1\,\mathrm{keV}}\right)^{-3/2}`,['fu17-rozptyl','fu07-plazma']);
 add('fu17-rozptyl','scattering',['Posuvníkem změň rychlost druhého elektronu a porovnej oba odklony při průletu.','Přepni na Více setkání a časovým posuvníkem sleduj směry obou skupin.'],['U rychlejšího elektronu síla působí kratší dobu a mění směr větší počáteční hybnosti.','Při mnoha slabých setkáních se náhodné odchylky částečně ruší.'],String.raw`\nu_{\mathrm D}\propto v^{-3}`,['fu16-eccd','fu03-drift']);
 sources.nbi='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.2, s. 181–186.';
 add('fu18-injektor','nbi',['Tlačítkem „Krok na další děj“ projdi očíslované kroky od výboje ve zdroji až po pohyb deuteronu v plazmatu.','Vypni plyn v neutralizátoru a sleduj místo dopadu částice.'],['Záporný iont zrychluje směrem k vyššímu elektrickému potenciálu.','Po ztrátě přidaného elektronu neutrální atom pokračuje z injektoru do tokamaku. Zbylé ionty jsou odkloněny na terče iontové pasti.'],String.raw`\Delta E_{\mathrm k}=eU`,['fu15-nbi','fu07-plazma']);
 add('fu15-nbi','nbi',['Nastav hustotu a teplotu. Po automatickém přepočtu přehraj dráhu.','Sniž hustotu a porovnej průnik svazku.'],['Neutrální atom proniká přímo. Po ionizaci vede magnetické pole rychlý deuteron podél magnetické plochy.','Při coulombovských srážkách předává rychlý iont energii elektronům a iontům.'],null,['fu13-ohrev','fu03-drift']);
 add('fu13-ohrev','heating',
  ['Změň frekvenci vlny a sleduj polohu vrstvy vůči vyznačenému místu.','Porovnej obě kruhové složky a krokuj po čtvrtinách periody gyrace.'],
  ['Souhlasně rotující elektrická síla může urychlovat elektron po několik oběhů.','Změnu kolmé energie jedné částice určuje práce elektrické síly.'],String.raw`P=q\mathbf E_\perp\cdot\mathbf v_\perp`,['fu03-drift','fu04-udrzeni']);
 add('fu12-lawson','lawson',
  ['Spusť chladnutí a porovnej oba průběhy. Pak pro každou hustotu nastav dobu udržení energie tak, aby výkon samoohřevu pokryl ztrátový výkon paliva, a zaznamenej mezní stav.','Opakuj měření při různých teplotách. V grafu najdi nejmenší potřebný trojný součin hustoty paliva, teploty a doby udržení energie.'],
  ['Doba udržení energie je poměr vnitřní energie paliva ke ztrátovému výkonu. Při konstantní době udržení energie zbývá po jedné takové době bez ohřevu přibližně 37 % původní energie.','Model zapálení předpokládá homogenní směs stejného počtu jader deuteria a tritia a úplné předání energie částic alfa plazmatu.'],String.raw`\tau_{\mathrm E}=\frac{U}{P_{\mathrm L}}`,['fu01-reakce','fu04-udrzeni']);
 sources.milestones='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9, s. 181 a násl.; kap. 12.6–12.7 a 12.9–12.11, s. 330–339; kap. 13.9–13.12, s. 366–373.';
 add('fu14-milniky','milestones',
  ['Hustotu nastav před startem; během pokusu i pauzy je zamčená až do resetu. Měň externí ohřev, dobu udržení a účinnosti.','Porovnej okamžitou dodávku elektřiny s ustáleným vyrovnáním. Po vypnutí ohřevu sleduj samostatný výsledek zkoušky zapálení.'],
  ['Zapálení nastává, když výkon částic alfa pokrývá ztráty plazmatu. Okamžité splnění nerovnosti samo nezaručuje dlouhodobý pracovní bod.','Teplota se vyvíjí integrací vnitřní energie. Kladná dodávka při chladnutí může čerpat tuto energii; mezní zesílení pro inženýrské vyrovnání platí pro ustálený stav. Časová zkouška je doplněk modelu, nikoli důkaz stability skutečného tokamaku.'],String.raw`P_{\mathrm{NET}}=P_{\mathrm{GR}}-P_{\mathrm{SC}}^{\mathrm{NH}}-P_{\mathrm{HC}}`,['fu12-lawson','fu13-ohrev']);
 add('fu07-plazma','plasma',
  ['Přidávej atomy a posuvníkem teploty dodávej teplo. Sleduj uvolňování elektronů a pole vzniklých nábojů.','Zapni magnetické pole a porovnej dráhy neutrálních atomů, iontů a elektronů.'],
  ['Plazma může být částečně ionizované. Od samotné ionizace je odlišuje kolektivní chování a kvazineutralita v dostatečně velkém objemu.','Jde o názorný model se zmenšeným poměrem hmotností. Počet zobrazených atomů není hustota skutečného plynu; magnetické pole stáčí i jednotlivý volný náboj.'],String.raw`m\frac{\mathrm d\mathbf v}{\mathrm dt}=q(\mathbf E+\mathbf v\times\mathbf B)`,['fu03-drift','fu02-galerie']);
 add('fu03-drift','drift',
  ['Začněte vletem do magnetického pole: nastavte částici, energii a směr a spusťte pokus. Před spuštěním lze částici přetáhnout.','Přepněte na gyraci nebo jednotlivé drifty. Animaci pozastavíte tlačítkem, restart vrátí částici. Energii a indukci měňte i za běhu.'],
  ['Mimo pole se částice pohybuje přímo; v čistě magnetickém poli mění směr, nikoli kinetickou energii.','E×B drift má pro oba náboje stejný směr. Grad-B drift a drift zakřivení obracejí směr se znaménkem náboje. Pole jsou předepsaná; model nepočítá vlastní pole plazmatu.'],String.raw`\mathbf v_E=\frac{\mathbf E\times\mathbf B}{B^2}`,['fu01-reakce','fu02-galerie','em03-silove-ucinky']);
 // Historical deep links use the same gallery and the same guide.
 sources.confinement='Entler, Kindl: Jaderná fúze a fúzní elektrárny, kap. 2.2, s. 32–35; kap. 7.5–7.6, s. 148–151 (zejména oddíl Banánová trajektorie a obr. 7.12).';
 add('fu04-udrzeni','confinement',
  ['Porovnejte únik ze solenoidu s odrazem ve zrcadle. Měňte zrcadlový poměr a úhel rychlosti deuteronu vůči poli.','Posuvníkem uzavřete solenoid a složte samostatná pole. Zapněte průsvitné magnetické plochy, vypněte siločáry a posouvejte jejich řez.'],
  ['Bez elektrického pole platí: Protože si pohybující částice přibližně zachovává magnetický moment μ, roste při pohybu do oblasti silnějšího magnetického pole kolmá složka její rychlosti. Aby byla zachována celková kinetická energie částice, klesá přitom její podélná rychlost. V bodě odrazu klesne podélná složka rychlosti na nulu a poté změní znaménko. Částice ve ztrátovém kuželu unikají.','Toroid odstraní otevřené konce, samotné toroidální pole však neodstraní drifty. Helicita magnetických siločar označuje lokální sklon; není to globální magnetická helicita.'],String.raw`\mu=\frac{m v_\perp^2}{2B},\qquad \mathbf B=\mathbf B_{\mathrm T}+\mathbf B_{\mathrm P}`,['fu03-drift','fu01-reakce']);
 sources.equilibrium='Entler, Kindl: Jaderná fúze a fúzní elektrárny, kap. 7.9, s. 154–156; kap. 7.11–7.12, s. 158–160. Numerický model: FreeGS 0.8.2.';
 add('fu06-divertor','equilibrium',
  ['Vyberte poloidální cívku a měňte její proud. Ostatní proudy zůstávají pevné. Sledujte změnu osy a separatrix.','Volte Uvnitř, Separatrix a K terčům. Porovnejte tlak, indukci a proudovou hustotu v řezu a prostoru.'],
  ['Poloha plazmatu je výsledkem rovnováhy při zadaných proudech. Nepoužívá se regulátor polohy. Výběr jiné cívky obnoví výchozí stav.','Statické rovnováhy nepopisují vertikální stabilitu ani transport tepla k terčům. Geometrie vychází z ITER; nejde o konkrétní výboj.'],String.raw`-\nabla p_{\mathrm{pl}}+\mathbf J\times\mathbf B=0`,['fu04-udrzeni','fu03-drift']);
 add('fu09-princip','equilibrium',
  ['V připraveném řezu skryjte vybrané součásti pomocí přepínačů nad scénou a prohlédněte si vnitřek.','Vyberte konstantní, sinusový nebo lineárně rostoucí proud solenoidu a sledujte napětí i sklon siločar.'],
  ['Při dosažení meze se proud CS ustálí. Indukované napětí zanikne, proud plazmatem a sklon siločáry postupně klesají.','Poloidální pole proudu plazmatem mění stáčení výsledných siločar. Vnější cívky přidávají vlastní pole.'],null,['fu06-divertor','fu04-udrzeni']);
 sources.emwave='Feynman, Leighton, Sands: The Feynman Lectures on Physics, I, kap. 28; II, kap. 20. Vlastní retardovaný bodový dipólový model; metodika v docs/EM-VLNA.md.';
 add('em06-vlna','emwave',
  ['Začněte před pohybem a zvolte Vznik ohybu. Porovnejte bílé siločáry s původním polem; zelený kruh vyznačuje čelo změny.','Zvolte Vlna odchází. Vpravo sledujte magnetické pole, jeho znaménko a směr. Přepněte na dipólovou anténu nebo prostorový detail.'],
  ['Vzdálené pole odpovídá dřívějšímu pohybu náboje. Změna se šíří konečnou rychlostí světla; siločáry nejsou hmotná vlákna.','Model počítá retardované pole pohybujících se bodových nábojů. Neřeší impedanci ani rezonanci antény; prostorový detail je rovinné přiblížení.'],String.raw`\mathbf S=\frac{1}{\mu_0}\mathbf E\times\mathbf B`,['em01-indukovane-napeti','em03-silove-ucinky']);
 sources.relativity='Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 13, oddíly 13–3 až 13–6.';
 add('em25-relativita','relativity',
  ['Porovnej dráhu světla při odrazu u B a na zrcadle Z. V obou soustavách odečti vzdálenost bodů A a B.','U neutrálního vodiče přepni mezi klidovou soustavou mřížky a elektronů. Porovnej rozestupy obou řad a složky síly na zkušební elektron.'],
  ['V soustavě vodiče má neutrální vodič stejný rozestup iontů a elektronů. V soustavě elektronů jsou ionty blíže u sebe a elektrony dál od sebe.','V klidové soustavě sondy působí elektrická síla. V laboratoři je vodič neutrální a působí magnetická síla.'],
  "\\lambda'=\\gamma_w\\left(\\lambda-\\frac{wI}{c^2}\\right)",['em18-vykon','em24-maxwell']);
 sources.vectorField='Základní pojmy a zákony teorie elektromagnetického pole, s. 6–7, oddíl 1.3.4. J. Kotlan, TEL1, Elektrostatické a proudové pole, s. 9–11, a Magnetické pole proudové, s. 2.'
 add('mat-vektorove-pole','vectorField',
  ['Táhni sondu od osy nabitého válce ven. Na povrchu dosáhne velikost pole maxima.','Přepni na vodič a přesuň kolo za jeho povrch. Které kružnice stále obepínají proud?'],
  ['Tok určuje normálová složka vektoru, křivkový integrál tečná složka.','Divergence měří místní přebytek odtoku nad přítokem. Rotace charakterizuje místní vírovost pole.'],null,['mat-diferencial','em24-maxwell']);
 sources.maxwell='Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 5, 14, 17 a 18.';
 add('em24-maxwell','maxwell',
  ['Porovnej prázdnou kouli s dvojicí opačných nábojů. Potom obklop jen severní pól magnetu.','Zastav magnet u závitu. U kondenzátoru změň plochu a ponech stejnou hraniční křivku. Na kartě nabíjení změň frekvenci a porovnej fáze obou proudů. Pak přepni na stejnosměrné buzení.'],
  ['Elektrický indukční tok uzavřenou plochou je roven algebraickému součtu nábojů uvnitř. Magnetický indukční tok celou uzavřenou plochou je nulový.','Pro pevnou křivku určuje změna magnetického toku cirkulaci intenzity elektrického pole. Cirkulaci intenzity magnetického pole určuje součet vodivého a posuvného proudu.'],null,['em17-naboje','em22-tok','em01-indukovane-napeti']);
 sources.chargeForces='Feynman, Leighton, Sands: The Feynman Lectures on Physics, II, kap. 21.';
 add('mat-operace','model',['Zvol součin a sleduj polohu výsledku v komplexní rovině.','Změň argument druhého činitele a sleduj otočení výsledku.'],['Při násobení se moduly činitelů násobí a jejich argumenty sčítají.','Při dělení nenulovým číslem se moduly dělí a argument dělitele se odečítá.'],String.raw`|zw|=|z|\,|w|`,['em23-fazory','mat-slozky']);
 add('mat-slozky','model',['Nastav tři souměrné fázory se stejnou velikostí a posunem o třetinu periody.','Změň velikost jednoho fázoru a sleduj změnu jednotlivých složek.'],['Souměrná trojice s kladným sledem má pouze souslednou složku.','Po změně jediného fázoru vzniknou také zpětná a netočivá složka.'],String.raw`\overline U_a=\overline U_0+\overline U_1+\overline U_2`,['em23-fazory','mat-operace']);
 add('mat-derivace','model',['Sleduj polohu vagónu a sklon tečny v nastaveném čase.','V grafu rychlosti porovnej plochu pod křivkou s posunutím vagónu.'],['Sklon grafu polohy v daném čase udává okamžitou rychlost.','Orientovaná plocha pod grafem rychlosti udává posunutí za zvolený časový interval.'],String.raw`v=\frac{\mathrm dx}{\mathrm dt}`,['mat-diferencial']);
 add('mat-diferencial','model',['Horními táhly zvol proud a celkovou vzduchovou mezeru elektromagnetu.','Spodními táhly měň vstupní diferenciály a sleduj jejich příspěvky.'],['Tečny obou řezů ukazují citlivosti ve společném pracovním bodě.','Diferenciál magnetické indukce je součtem obou orientovaných příspěvků.'],String.raw`\mathrm dB=S_I\,\mathrm dI+S_\delta\,\mathrm d\delta`,['mat-derivace','mag01-magnetizace']);
 add('em23-fazory','kep',['Porovnej součet sinusovek ve fázi a v protifázi.','V pohledu na fázory sleduj čas a polohu šipek.'],['Stejná frekvence dovoluje odebrat společnou rotaci.','Svislý průmět komplexoru rekonstruuje sinusový průběh.'],null,['em21-fft']);
 add('em22-tok','magnetic',['Stiskni Vyrovnaný tok a porovnej mapy jednotlivých zdrojů.','Obrať proud cívky B a sleduj součet.'],['Znaménko určuje směr pole vůči normále snímače.','Oblasti opačného znaménka se při integraci přes otvor mohou vyrušit.'],String.raw`\Psi_{\mathrm S}=N_{\mathrm S}\int_S\mathbf B\cdot\mathbf n\,\mathrm dS`,['em02-vzajemna-indukcnost','em01-indukovane-napeti']);
 add('em21-fft','fourier',['Posouvejte táhlo rozkladu a sledujte, jak z původního napětí postupně vystupují jednotlivé složky. Omezte nejvyšší řád a prohlédněte si zbývající průběh.','Přepněte na obdélník. Sledujte, jak vyšší liché harmonické dotvářejí hranu.'],['Kmitočet určuje počet kmitů za sekundu. Výška spektrální čáry udává amplitudu harmonické.','Posuňte signál v čase. Amplitudy zůstanou stejné, změní se fáze.'],String.raw`f_{\mu}=\mu f_1`,['em20-stredni','em19-hodnoty']);
 add('em18-vykon','powerVoice',
  ['Změňte intenzitu pole a sledujte výkon předaný jednomu elektronu.','V kroku Celý úsek zdvojnásobte průřez při stejném poli. Porovnejte počet elektronů mezi A a B, výkon jednoho elektronu a výkon celého elementu. V kroku Proud prodlužte dobu průchodu na dvojnásobek. Odečtěte náboj přenesený přes růžový průřez. Za dvojnásobnou dobu projde při stálém proudu dvojnásobný náboj.'],
  ['Pole koná při uspořádaném pohybu elektronů práci. Při srážkách se energie předává mřížce.','Napětí vyjadřuje práci na jednotku náboje a proud prošlý náboj za jednotku času.'], 'P=UI',['em19-hodnoty']);
 add('em20-stredni','rmsVoice',
  ['Projděte kladnou půlperiodu sinusového proudu a odečtěte přenesený náboj. Nastavte stálý proud, který za stejných 10 ms přenese tentýž náboj.','Přepněte na celou periodu. Porovnejte návrat náboje v záporné půlvlně s jednocestným usměrněním. U tyristoru měňte úhel řízení a porovnejte součet vzorků s integrálem.'],
  ['Střední proud přenese za zvolenou dobu stejný výsledný náboj jako proměnný proud.','Součin proudu a doby jednoho dílku udává příspěvek k přenesenému náboji. Jeho znaménko určuje směr přenosu.'],String.raw`I_{\text{stř}}=\frac{\Delta Q}{D}=\frac1D\int_0^D i(t)\,\mathrm dt`,['em19-hodnoty']);
 add('em19-hodnoty','rmsVoice',
  ['Projděte jednu periodu sinusovky a sledujte růst vybarvených ploch.','Měňte stejnosměrný zdroj, dokud nebude energie za periodu v obou případech stejná.'],
  ['U sinusovky se kladná a záporná plocha pod napětím vyruší. Obě půlvlny přitom ohřívají rezistor.','Efektivní hodnota odpovídá stejnosměrnému zdroji, který předá témuž rezistoru za periodu stejnou energii.'],String.raw`U=\sqrt{\frac1T\int_0^T u^2(t)\,\mathrm dt}`,['em18-vykon']);
 add('em17-naboje','chargeForces',
  ['Připrav měření, předpověz pořadí odezvy a krátce posuň levý náboj. Porovnej vzdálenosti se zpožděním při průchodu čela.','Přepni na okamžitý Coulombův režim a zopakuj pohyb.'],
  ['Při konečné rychlosti šíření reaguje vzdálenější náboj později. V okamžitém režimu je odezva současná; odečet má přesnost omezenou krokem výpočtu a prahem detekce.','Při stejné rychlosti šíření je zpoždění přímo úměrné vzdálenosti od místa rozběhu.'],null,['em06-vlna','em03-silove-ucinky']);
 sources.electron='J. J. Thomson, Cathode Rays (1897). E. Rutherford, The Scattering of α and β Particles by Matter and the Structure of the Atom (1911). Další zdroje jsou u jednotlivých etap.';
 sources["kus-diody"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 4.2.3–4.2.5, obr. 4-5 až 4-7.";
 add("em09-diody","kus-diody",["Zvolte trojfázové uzlové spojení.","Posuňte kurzor přes průsečík dvou fázových napětí. Která dioda převzala proud? Porovnejte průběh na zátěži s jednofázovým můstkovým spojením."],["V trojfázovém uzlovém spojení komutuje proud na následující diodu v průsečíku kladných půlvln fázových napětí.","Na zátěži je napětí fáze, jejíž dioda vede proud."],null,[]);
 sources["kus-tyristory"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 4.3.4–4.4, obr. 4-12 a 4-15.";
 add("em10-tyristory","kus-tyristory",["Zvětšujte úhel řízení. Vyberte zátěž s protinapětím, nastavte jeho zápornou hodnotu a zvětšete indukčnost.","Sledujte, zda je proud nepřerušovaný, a porovnejte znaménka středního napětí a proudu."],["Kosinový vztah platí pro ideální uzlový usměrňovač s nepřerušovaným proudem. Při přerušovaném vedení se střední napětí určí integrací celé křivky včetně intervalů s nulovým proudem.","Při nepřerušovaném kladném proudu a záporném středním napětí se energie předává ze stejnosměrné strany na střídavou."],"U_d=U_{d0}\\cos\\alpha",[]);
 sources["kus-pwm"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 5.1 a 5.4, obr. 5-2 a 5-5, a 6.4.2, obr. 6-10.";
 add("em11-pwm","kus-pwm",["Zvolte skokovou, sinusovou nebo trojúhelníkovou referenci.","Najděte průsečík reference s nosnou a pod ním změnu výstupního napětí. Změňte hloubku modulace a sledujte průměr napětí za periodu nosné. Přepněte z odporu na odpor a indukčnost. Při stejném poměrném sepnutí zvyšte spínací frekvenci a porovnejte zvlnění proudu. "],["Řídicí sinusový signál má frekvenci odpovídající požadované výstupní frekvenci střídače.","V komparátoru se porovnává řídicí napětí s trojúhelníkovou nosnou u můstku. Podle výsledku porovnání jsou jednotlivé spínače spínány nebo vypínány."],"z=T_1/T_s,\\qquad \\langle u\\rangle_{T_s}=(2z-1)U_d",[]);
 sources["kus-pulzni"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 5.1–5.2, obr. 5-2 a 5-3.";
 add("em12-pulzni","kus-pulzni",["Zvolte Step-down se zátěží RL. Porovnejte okamžik překřížení nosné a řídicího napětí s počátkem vedení tranzistoru.","Přepněte na dvouhodnotové řízení a zúžte hysterezi. Sledujte pracovní bod a změnu spínací frekvence."],["Step-down reguluje proud zátěže, Step-up proud vstupní tlumivky. U Step-down můžete zvolit R, RL nebo motor M.","U Step-up nastavte napětí výstupního zdroje U₂ nad U₁. Při sepnutí proud tlumivky roste, při vypnutí protéká přes D₁ do zdroje U₂ a klesá."],"e=i_x^*-i_x,\\quad x=d\\;(\\text{Step-down}),\\;x=L\\;(\\text{Step-up})",[]);
 sources["kus-jednofazovy"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 6.2–6.2.2, s. 65, a 6.4.2, obr. 6-10.";
 add("em13-jednofazovy","kus-jednofazovy",["Při obdélníkovém řízení vyhledejte změnu polarity napětí. Porovnejte průchod proudu nulou u zátěže R a RL. Ve schématu sledujte, kdy vedou diody.","Zapněte FFT, zvolte Poslední perioda a potom Nosná. Při přechodu z bipolární na unipolární PWM porovnejte fáze napětí obou větví a velikost stejné složky na zátěži."],["Bipolární PWM střídá obě polarity napětí meziobvodu. Unipolární PWM má navíc nulovou úroveň: oba konce zátěže jsou na stejné sběrnici. Proud zátěží RL přitom může dál téct.","Průběh proudu je následně dán charakterem zátěže. Při zatížení do odporu a indukčnosti převezmou po vypnutí spínačů vedení proudu nulové diody."],null,[]);
 sources["kus-stridavy"]="Václav Kůs, Elektrické pohony a výkonová elektronika, kap. 7, obr. 7-1 a 7-2, s. 77–79.";
 add("em14-stridavy","kus-stridavy",["Zvolte odporovou zátěž. Zvětšujte úhel řízení a odečítejte efektivní hodnotu výstupního napětí.","Pak připojte odpor a indukčnost. Porovnejte okamžik průchodu napětí nulou s okamžikem zániku proudu."],["Střídavé měniče napětí se používají k řízení napětí, proudu a výkonu střídavé zátěže.","U čistého R lze integrovat od zapalovacího úhlu do konce půlvlny. Při RL rozhoduje zánik proudu a odečet vychází z celé svorkové křivky."],"U_{z,\\mathrm{ef}}=\\sqrt{\\langle u_z^2\\rangle},\\quad P_R=R I_{\\mathrm{ef}}^2",[]);
 add('em08-stridac','inverter',
  ['Zpomalte přehrávání obdélníkového řízení a při zastaveném kurzoru přepojte sondy ze středu meziobvodu na uzel zátěže.','Zvolte sinusovou PWM. Při stejné výstupní frekvenci zvyšte spínací frekvenci a porovnejte zvlnění proudu.'],
  ['U napěťového střídače je průběh výstupního napětí vytvářen spínáním spínačů. Průběh proudu je dán charakterem zátěže.','Při zatížení do odporu a indukčnosti mohou po vypnutí spínačů převzít vedení proudu nulové diody.'],null,[]);
 add('em07-elektron','electron',
  ['Vyber etapu na časové ose a otáčej modelem vlevo.','V rozptylu porovnej dva způsoby rozložení kladného náboje. U dvojštěrbiny přidávej jednotlivé zásahy na detektoru.'],
  ['Velké odchylky částic alfa ukazují na soustředěný kladný náboj. Spektrum vodíku ukazuje přechody mezi diskrétními energiemi.','Orbital ukazuje rozložení pravděpodobnosti měření. Na dvojštěrbině se v jednotlivých zásazích postupně projeví interference.'],null,['em06-vlna']);
 sources.reconnection='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 7.18, s. 171–172, rámeček 7.10 a kap. 7.19, s. 172–173. Vlastní názorný model helikálního toku.';
 add('fu11-rekonexe','reconnection',
  ['Nahoře sleduj rovnoběžné siločáry. Značka pod nimi ukazuje proud plazmatu do řezu. Vnes poruchu a porovnej původní a výsledný směr pole v P.','V kroku Přepojení najdi ve výseči vlevo bod A. V horním zvětšení sleduj, kam z A vede průsečnice magnetické plochy před průchodem bodem X a po něm.'],
  ['Před přepojením leží dvě větve stejné hladiny toku na opačných stranách rezonanční plochy. Při průchodu sedlovým bodem se změní jejich návaznost.','Elektrické pole může místně urychlit elektrony podél prstence. Za sekundu pak průřezem projde více náboje a proud zesílí. Pokud změněné magnetické pole pohne plazmatem tak, že se rozdíl v proudu zvětší, porucha může dál růst.'],null,['fu04-udrzeni','fu09-princip']);
 sources.compass='ÚFP AV ČR: Tokamak overview, Main design parameters a Heating power; ověřeno 19. 11. 2026. Montáž: Jan Klíma, CU_DOC_TokamakAssembly, snímky 11–82.';
 add('fu10-compass','compass',
  ['Spusť sestavení celého tokamaku a posuvníkem prohlédni jednotlivé etapy.','Přepni na vnitřní sestavu a sleduj průlet kamerou.'],
  ['Vedle videa jsou plánované návrhové hodnoty zařízení, nikoli výsledky měření.','Přílety dílů a pohyb kamery jsou názorná stylizace; drobné konstrukční detaily jsou zjednodušené.'],null,['fu09-princip','fu06-divertor']);
 const aliases={'fu08-ostrovy':'fu11-rekonexe','fu05-rovnovaha':'fu06-divertor','fu02-jadra':'fu02-galerie','fu03-atomy':'fu02-galerie','fu04-castice':'fu02-galerie'};
 const subpages={
  'em04-pohybove-napeti':{
   title:'Od transformačního k pohybovému napětí',source:'energy',
   controls:['Nastavte výchozí polohu tažením za modrý vodič nebo tlačítky předvoleb. Po zaměření scény lze úhel měnit šipkami. Rotor zůstane v nastavené poloze. Sledujte napětí při nulové rychlosti.','Postrčte rotor v obou směrech. Porovnejte příspěvky v grafu napětí a sledujte směr středního momentu.'],
   points:['Při stojícím rotoru vzniká transformační napětí časovou změnou pole. Pohyb rotoru přidává pohybovou složku napětí.','Graf sil ukazuje okamžité síly na dva vodiče. Pravá osa patří střednímu momentu celého souměrného rotoru.'],
   equation:String.raw`u_i=u_{i,\mathrm{tr}}+u_{i,\mathrm p}`,
   model:{
    title:'Vztahy a fyzikální model',
    equation:String.raw`\psi=\widehat\psi\cos(\omega t)\cos\alpha,\quad u_{i,\mathrm{tr}}=-\left.\frac{\partial\psi}{\partial t}\right|_\alpha,\quad u_{i,\mathrm p}=-\frac{\partial\psi}{\partial\alpha}\dot\alpha`,
    paragraphs:["Napětí patří jednomu sledovanému obvodu a jsou normalizována k amplitudě napětí stojícího obvodu. Mechanika odpovídá souměrnému jednofázovému rotoru: dvě stejná protiběžná pole mají v klidu opačné, stejně velké střední momenty. Druhý rotorový obvod není zakreslen.",
     "Pravý graf zobrazuje vodorovné složky sil (kladně doprava), normalizované k součinu referenčního proudu, délky a indukce; jejich stupnice je vlevo. Střední moment celého rotoru má samostatnou fialovou stupnici vpravo. Síly na dvojici vodičů nelze sečíst a zaměnit za moment. Fialový oblouk kolem středu ukazuje směr výsledného středního momentu celého rotoru; jeho délka je pro názornost zvýrazněna. Nejde o trvalé mechanické postrkování. Růžové a oranžové šipky ukazují okamžité síly na vodiče sledovaného obvodu od idealizovaného vnějšího pole; nejsou to momenty celého rotoru. Nulový výsledný střední moment neznamená nulový průměr každé jednotlivé síly.",
     "Samostatný nesouměrný závit může mít i ustavující moment; nulový rozběhový moment zde platí pro souměrný rotor. Po postrčení se skluzy liší a motor se rozbíhá ve zvoleném směru. Model středního momentu má poměr odporu a reaktance 0,2, ilustrační setrvačnost a malé tření. Elektrické zapínací přechody nejsou zahrnuty.",
     "Siločáry jsou ilustrací Biotova–Savartova pole dlouhých přímých vodičů bez železa; výpočet napětí používá idealizované harmonické vnější pole. Graf zachovává posledních 24 sekund modelového času. Čárka označuje zásah do pohybu."]
   },
   related:['em04-premena','em01-indukovane-napeti']
  }
 };
 sources.bremsstrahlung='S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 8.2, s. 175–176. Prostorový průlet jednotlivého elektronu je vlastní didaktický model.';
 add('fu21-zareni','bremsstrahlung',['Přibliž si deuteron a časovým posuvníkem projdi první průlet elektronu.','Oddal oba pohledy na milimetrové měřítko a sleduj šíření pulzu směrem k detektoru.'],['Plná a přerušovaná dráha začínají se stejnou polohou a rychlostí. Porovnej průlet u deuteronu s volnou gyrací.','Barevná mapa ukazuje svislou složku elektrického pole záření a šipky směr toku jeho energie.'],null,['fu17-rozptyl','fu03-drift']);
 window.ModuleGuideData={sources,entries,aliases,subpages};
})();
