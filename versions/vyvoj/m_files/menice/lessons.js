const ConverterLessons = (() => {
  const modes = (...items) => ({key:'mode',label:'Zapojení a řízení',items});
  const slider = (key,label,min,max,value,unit,step=1) => ({key,label,min,max,value,unit,step});
  const load = {key:'load',label:'Zátěž',items:[['r','R'],['rl','RL'],['motor','RLu_i']],value:'rl'};
  const carrier = slider('carrier','Spínací frekvence',200,2000,500,'\\mathrm{Hz}');
  const duty = slider('duty','Poměrné sepnutí',10,90,50,'\\%');
  const depth = slider('depth','Hloubka modulace',10,100,80,'\\%');
  const angle = slider('angle','Řídicí úhel',0,150,45,'{}^\\circ');
  const voltage = '\\mathrm V', current = '\\mathrm A';
  const rectSignals = [['u_a',voltage,0],['u_b',voltage,0],['u_c',voltage,0],['u_d',voltage,1],['i_d',current,2]];
  const pwmSignals = [['u_r^*','1',0],['u_{\\text{nos}}^*','1',0],['g','1',0],['u',voltage,1],['i',current,2]];
  const lessons = {
    diody:{
      title:'Schéma neřízeného usměrňovače',controls:[{...modes(['star','Trojfázové uzlové spojení'],['three','Trojfázové můstkové spojení'],['single','Jednofázové můstkové spojení']),label:'Zapojení'},slider('inputVoltage','Vstupní napětí',.5,230,230,voltage,.5)],signals:rectSignals,
      // Include maximum phase voltage, diode reverse voltage and motor-mode current.
      axisLimits:[[-350,350],[-750,750],[0,1000]],
      theory:'Usměrňovač napájí stejnosměrnou zátěž ze střídavého zdroje. Proud zátěží teče jedním směrem nebo je nulový. Ideální dioda se otevírá při přechodu do propustného směru. Při vedení má nulové napětí a zavírá se při zániku proudu. Převzetí proudu další diodou se nazývá komutace.',
      meaning:'Pulznost je počet výstupních pulzů za jednu periodu vstupního napětí. Jednofázové můstkové, trojfázové uzlové a trojfázové můstkové spojení má postupně dva, tři a šest pulzů. V ustáleném stavu se stejnými pulzy lze střední hodnotu určit i za dobu jednoho pulzu.',
      task:'Zvolte trojfázové uzlové spojení s odporovou zátěží. Posuňte kurzor přes průsečík kladných půlvln. Sledujte, která dioda přebírá proud a jak se mění vztah pod schématem. V nabídce Kanály zapněte napětí a proud vybrané diody. Před komutací a po ní porovnejte její proud a polaritu napětí. Přepněte postupně na obě můstková spojení a spočítejte pulzy za jednu periodu vstupu. Nakonec snižte vstupní napětí. Sledujte změnu středního výstupního napětí i proudu.',
      assumptions:'Zdroj je souměrný a bez vnitřní indukčnosti, proto komutace probíhá okamžitě. Při úplném zablokování můstku model určuje rozdíl potenciálů výstupních svorek. Napětí na jednotlivé diodě v tomto intervalu graf vynechá.',
      formula:"U_d=\\frac1T\\int_0^T u_d(t)\\,\\mathrm dt,\\qquad I_d=\\frac1T\\int_0^T i_d(t)\\,\\mathrm dt",
      derivation:"\\begin{aligned}u_d&=\\max(u_a,u_b,u_c) &&\\text{trojfázové uzlové spojení}\\\\ u_d&=\\max(u_a,u_b,u_c)-\\min(u_a,u_b,u_c) &&\\text{trojfázové můstkové spojení}\\\\ u_d&=|u_a| &&\\text{jednofázové můstkové spojení}\\end{aligned}",
      interpretation:'V uzlovém spojení přebírá proud dioda fáze s nejvyšším napětím. U trojfázového můstku komutuje anodová skupina (anody ke zdroji) v průsečících kladných půlvln a katodová skupina v průsečících záporných půlvln. Zátěž dostává sdružené napětí mezi vedoucími fázemi. V jednofázovém můstku přebírá druhá dvojice diod proud při změně polarity vstupu.',
      source:'4.2.3–4.2.5, s. 35–37, obr. 4-4 až 4-7, a 14.4.4, pozn. 103'},
    tyristory:{
      title:'Řízený tyristorový usměrňovač',axisLimits:[[-350,350],[-750,750],[0,1000]],controls:[modes(['star','Trojfázové uzlové spojení'],['three','Trojfázové můstkové spojení'],['single','Jednofázové můstkové spojení']),{...angle,max:165},slider('inputVoltage','Vstupní napětí',.5,230,230,voltage,.5)],signals:rectSignals,reading:['U_d',voltage],
      theory:'Řídicí úhel se měří od okamžiku přirozené komutace do přivedení řídicího impulzu. Při nepřerušovaném proudu převezme nově sepnutý tyristor proud předchozí fáze. Na zátěži je pak napětí nově připojené fáze. U odporové zátěže může proud zaniknout již při průchodu tohoto napětí nulou. Do sepnutí dalšího tyristoru je pak proud nulový. Při nepřerušovaném kladném proudu a záporném středním napětí se energie předává ze stejnosměrné strany na střídavou.',
      meaning:'Referenční střední napětí odpovídá nulovému úhlu řízení. Při nepřerušovaném proudu je střední napětí při pravém úhlu nulové. Při přerušovaném proudu určete střední hodnotu z napěťového průběhu.',
      task:'Porovnejte tři zapojení při nulovém řídicím úhlu. Pak zvyšujte úhel až na 165° a sledujte mezery ve vedení při odporové zátěži. Vyberte zátěž s protinapětím, nastavte jeho zápornou hodnotu a zvětšete indukčnost. Sledujte, zda je proud nepřerušovaný, a porovnejte znaménka středního napětí a proudu.',
      assumptions:'Komutace je okamžitá. Řídicí impulz trvá jeden elektrický stupeň. V můstku se budí oba ventily příslušné dvojice. Z blokovaného stavu začne proud téct pouze při dostatečném napětí pro danou zátěž. Uvedený vztah pro střední napětí platí při nepřerušovaném proudu. Pro střídačový chod se předpokládá zdroj na stejnosměrné straně.',formula:'U_d=U_{d0}\\cos\\alpha\\quad (i_d>0\\text{ po celou periodu; ideální ventily})',
      derivation:"U_{d0}=\\frac{3\\sqrt3}{2\\pi}\\hat U_{\\mathrm f},\\qquad \\alpha=\\omega(t_{\\mathrm z}-t_{\\mathrm k}),\\qquad U_d=\\frac1T\\int_0^T u_d(t)\\,\\mathrm dt",
      interpretation:"První rovnice udává referenční napětí trojfázového uzlového zapojení. V trojfázovém můstku je dvojnásobné, v jednofázovém můstku je to dvojnásobek amplitudy vstupního napětí dělený číslem π. Řídicí úhel udává zpoždění mezi přirozenou komutací a zapálením tyristoru. Změna úhlu posouvá úsek sinusovky, který přispívá ke střední hodnotě. Úhlová frekvence převádí časové zpoždění na radiány. Při přerušovaném vedení proud klesne na nulu a svorkové napětí odpovídá vnitřnímu napětí zátěže (u R a RL nule). Odečet ve voltech je vždy číselný průměr skutečného svorkového napětí za periodu. Model předepisuje pořadí fází podle zpožděné komutace. KEV, Erasmus_PE, str. 19–20.",
      source:'4.3.4–4.4, obr. 4-10, 4-12 a 4-15'},
    pwm:{
      title:'Střídač s bipolární PWM',axisLimits:[[-1,1],[-350,350],[-160,160]],controls:[modes(['half','Půlmůstek'],['bridge','1f H-můstek']),{key:'wave',label:'Modulační signál',items:[['step','Skokový'],['sine','Sinusový'],['triangle','Trojúhelníkový']]},slider('level','Reference (před)',-100,100,-50,'\\%'),slider('levelAfter','Reference (po)',-100,100,50,'\\%'),depth,{...carrier,step:50},load],signals:pwmSignals,reading:['U_{\\text{stř}}',voltage],
      theory:'Zvolený modulační signál určuje požadovaný průběh středního napětí na výstupu můstku. V komparátoru se porovnává řídicí napětí s trojúhelníkovou nosnou. Při konstantní spínací frekvenci zůstává perioda stejná. Změnou doby sepnutí se mění šířka napěťového pulzu, a tím střední hodnota výstupního napětí.',
      meaning:'V můstku se střídají obě polarity napětí zdroje. Při stejné délce kladného a záporného pulzu je jejich průměr nulový. Poměrné sepnutí udává podíl spínací periody s kladnou polaritou napětí.',
      task:'Začněte s půlmůstkem. Sledujte napětí zátěže vůči středu děleného zdroje. Přepněte na 1f H-můstek a ponechte stejnou referenci. Šířka pulzů zůstane stejná, ale druhá větev přepíná opačně, takže amplituda výstupního napětí je dvojnásobná. U skokové reference porovnejte šířku napěťových pulzů před změnou úrovně a po ní. Posuňte kurzor přes střed záznamu a sledujte odečet středního napětí. Zastavte průběh při průsečíku reference a nosné. Ve spínacím diagramu najděte, které tranzistory nebo diody vedou, a porovnejte je s polaritou napětí mezi svorkami zátěže. Zvětšete hloubku modulace a porovnejte šířky kladných a záporných pulzů. Přepněte na trojúhelníkovou referenci a sledujte tvar místního průměru. Při nulové úrovni jsou obě polarity stejně dlouhé. Při stejné hloubce modulace zvyšte frekvenci nosné a porovnejte zvlnění proudu v zátěži s indukčností.',
      assumptions:'Řídicí a nosný signál jsou vyjádřeny poměrně. Dělený zdroj půlmůstku má dvě stejné ideální poloviny. U H-můstku se napětí měří mezi středy obou spínaných větví. Odečet ukazuje průměr za spínací periodu označenou kurzorem. Rovnice výstupního napětí platí pro ideální spínače.',
      formula:"z=T_1/T_s,\\qquad f_s=1/T_s,\\qquad \\langle u\\rangle_{T_s}=(2z-1)U_p,\\qquad U_p=U_d/2\\;(\\text{půlmůstek}),\\quad U_p=U_d\\;(\\text{H-můstek})",
      derivation:"g=\\begin{cases}1 & u_r^*>u_{\\text{nos}}^*\\\\0 & u_r^*\\le u_{\\text{nos}}^*\\end{cases}\\qquad u=(2g-1)U_p",
      interpretation:"Poměrná řídicí a nosná napětí se porovnávají v každém okamžiku. Když zvýšíte frekvenci nosné při stejném poměrném sepnutí, indukčnost má v každém pulzu méně času na změnu proudu.",
      source:'5.1 a 5.4, obr. 5-2 a 5-5, a 6.4.2, obr. 6-10'},
    pulzni:{
      title:'Pulzní měnič',controls:[modes(['buck','Step-down'],['boost','Step-up']),
        {key:'controlMode',label:'Řízení',items:[['pwm','PWM'],['hyst','Dvouhodnotové']]},
        slider('shape','Tvar pily',0,100,50,'\\%'),{...duty,label:'Střída (před)'},{...duty,key:'dutyAfter',label:'Střída (po)',value:75},{...carrier,min:50,value:100},
        slider('setpoint','Žádaný proud (před)',1,80,10,current,.05),
        slider('setpointAfter','Žádaný proud (po)',1,80,15,current,.05),slider('band','Šířka hystereze',.5,10,2,current,.01)],
      signals:[[...pwmSignals[0]],[...pwmSignals[1]],['u_d',voltage,1],['i_d',current,2]],reading:['U_d',voltage],
      theory:'V režimu PWM se tranzistor zapne, když řídicí napětí převýší nosnou. Nosná probíhá mezi 0 a 1. Nastavte poměrné sepnutí před skokem na 25 % a po skoku na 75 %. V okamžiku skoku reference vzroste z 0,25 na 0,75. Sledujte prodloužení intervalů sepnutí. Poměrné sepnutí je podíl doby sepnutí tranzistoru a spínací periody. Ovladačem Tvar pily nastavíte, jakou část periody nosná stoupá. Nastavte postupně 0 %, 50 % a 100 % a porovnejte tvary nosné. Klesající pila přejde přes nesymetrický a symetrický trojúhelník až v rostoucí pilu.',
      meaning:'Při dvouhodnotovém řízení sledujte odchylku žádaného a měřeného proudu. Nastavte proud před skokem na 10 A a po skoku na 15 A. V okamžiku skoku se obě meze hystereze posunou nahoru. Sledujte, jak proud tlumivky postupně dosáhne nového pásma. Horní větev charakteristiky znamená zapnuto. Rostoucí proud posouvá pracovní bod doleva. Na horní mezi proudu tranzistor vypne, na dolní opět sepne.',
      formula:'z=T_1/T_s,\\qquad e=i_x^*-i_x,\\quad x=d\\;(\\text{Step-down}),\\;x=L\\;(\\text{Step-up}),\\qquad i_{\\min}=i_x^*-\\Delta i/2,\\quad i_{\\max}=i_x^*+\\Delta i/2',
      derivation:'u_d=Ri_d+L\\,\\mathrm di_d/\\mathrm dt+u_i\\quad(\\text{Step-down},\\,RLu_i)',
      task:'Při výchozích 80 mH a 5 Ω má zátěž časovou konstantu 16 ms. Zastavte kurzor na konci prvního sepnutí a sledujte, kam až proud za jeden pulz naroste. Časovým táhlem se můžete vrátit na začátek záznamu. Táhlem Časová základna přibližte spínací hranu. Změňte frekvenci a polohu vrcholu nosné. Ve Step-down zvolte zátěž RL. Při PWM porovnejte průsečíky nosné s řídicím napětím a čáry vedení V₁ a D₁. Přepněte na dvouhodnotové řízení, spusťte čas a zúžte pásmo. Proud méně kolísá a tranzistor spíná častěji. Zvyšte žádaný proud nad dosažitelnou hodnotu a sledujte, na které větvi pracovní bod zůstane.',
      assumptions:'Step-down reguluje proud zátěže. U samotného odporu se proud mění skokem. Regulátor proto vyhodnocuje odchylku každých 50 µs a proud může překračovat obě meze. Step-up reguluje proud vstupní tlumivky. Při sepnutí se vstupní tlumivka nabíjí ze zdroje U₁. Po vypnutí předává proud přes D₁ do zdroje U₂.',
      interpretation:'U Step-up je zpětnovazební veličinou proud vstupní tlumivky. Při U₁ = 220 V nastavte U₂ na 400 V. Po vypnutí proud klesá. Snižte U₂ pod U₁ a sledujte, proč už regulátor nedokáže proud snížit. Proud zátěže sledujte v posledním časovém grafu. Šířka pásma určuje rozdíl obou spínacích mezí. Spínací frekvence v tomto režimu vychází z průběhu proudu. Princip dvouhodnotového řízení odpovídá obr. 5.13 v kapitole Stejnosměrné spínače a pulsní měniče.',source:'5.1–5.2, obr. 5-2 a 5-3'},
    jednofazovy:{
      title:'Jednofázový H-můstek',controls:[modes(['six','Obdélníkové'],['pwm','Bipolární PWM'],['pwmStep','Bipolární PWM · skok zadání'],['unipolar','Unipolární PWM'],['unipolarStep','Unipolární PWM · skok zadání']),depth,carrier,load],signals:[...pwmSignals],reading:['U_{\\text{stř}}',voltage],
      theory:'Napětí na zátěži je rozdíl pólových napětí obou větví můstku. Při bipolární PWM se střídají obě polarity napětí meziobvodu. Při unipolární PWM přibývá nulová úroveň, když jsou oba konce zátěže připojené ke stejné sběrnici. Průběh proudu závisí na zátěži. Při zatížení do odporu a indukčnosti převezmou po vypnutí spínačů vedení proudu nulové diody.',
      meaning:'Dvojice spínačů na úhlopříčkách můstku připojují napětí stejnosměrného zdroje k zátěži s opačnou polaritou. Při zatížení do odporu a indukčnosti může mít proud po přepnutí ještě původní směr. Po dobu vedení nulových diod se část energie z indukčnosti vrací do zdroje.',
      task:'Výstupní frekvence určuje periodu základní harmonické výstupního napětí. Při PWM ponechte výstupní frekvenci stejnou a zvyšte spínací frekvenci nosné. V jedné výstupní periodě pak uvidíte více pulzů. Při změně výstupní frekvence porovnejte periodu napětí a průběh proudu. Sledujte nárůst proudu z nuly v první výstupní periodě. Změňte indukčnost a porovnejte, jak rychle proud narůstá. Při obdélníkovém řízení vyhledejte změnu polarity napětí. Porovnejte průchod proudu nulou při ohmické zátěži a při zatížení do odporu a indukčnosti. Při bipolární PWM sledujte výstup komparátoru. Dosáhne-li reference nosné nebo ji překročí, dostanou povel tranzistory V₁ a V₂. Při nižší referenci dostanou opačný povel V₃ a V₄. Na zátěži se tak střídají obě polarity napětí zdroje. Zvolte skok zadání. Změňte výstupní frekvenci a hloubku modulace po skoku. Uchopte svislou čárkovanou čáru a posuňte kurzor na okamžik, který chcete odečíst. Tažením pozadí grafu doprava se vraťte ke změně zadání a potom k rozběhu. Fáze řídicí sinusovky při skoku navazuje a proud indukčností je spojitý. Vyzkoušejte také unipolární PWM. Když obě větve připojí oba konce zátěže ke stejné sběrnici, výstupní napětí je nulové. Proud indukčností přitom může dál protékat. V režimu bipolární PWM zapněte v nabídce Kanály proud zdroje a porovnejte ho s proudem zátěže. Záporný proud zdroje při kladném napětí meziobvodu znamená návrat energie. V témže okamžiku sledujte ve schématu vedení diod.',
      assumptions:'Ideální spínače a diody, konstantní napětí zdroje.',formula:"u=(g_a-g_b)U_d,\\qquad g_a,g_b\\in\\{0,1\\}",
      derivation:"\\langle u\\rangle_{T_s}=D U_d-(1-D)U_d=(2z-1)U_d,\\qquad p=ui",
      interpretation:"Při bipolární PWM je střední napětí za periodu nosné dáno podílem kladného pulzu. Při unipolární PWM je výstupní napětí rozdílem pólových napětí levé a pravé větve. Hodnota 1 značí sepnutí horního spínače dané větve. Hned po změně polarity může proud ještě téct původním směrem. Záporný okamžitý výkon na svorkách pak ukazuje návrat energie přes diody. D je podíl kladné polarity během jedné periody nosné. Při obdélníkovém řízení udává spodní odečet průměr napětí za první výstupní periodu, při PWM za prvních 20 ms. Není to průměr celého záznamu ani průměr po zastavení reference. Při obdélníkovém řízení se obě polarity za periodu vyruší. KEV/PVE2, Napěťový střídač, str. 6–8.",
      source:'6.2–6.2.2, s. 65, a 6.4.2, obr. 6-10'},
    stridavy:{
      title:'Antiparalelní tyristory',controls:[{...angle,max:180},load],signals:[['u_s',voltage,0],['u_z',voltage,1],['i',current,2]],reading:['U_{z,\\mathrm{ef}}',voltage],
      theory:'Střídavé měniče napětí se používají k řízení napětí, proudu a výkonu střídavé zátěže. Základním zapojením jsou dva antiparalelně spojené tyristory.',
      meaning:'Efektivní hodnota se určuje z okamžitého napětí za celou síťovou periodu, včetně intervalů bez vedení. Při odporové zátěži určuje tato hodnota činný výkon. Při zatížení do odporu a indukčnosti určuje konec vedení tyristoru zánik proudu.',
      task:'Zvolte odporovou zátěž. Zvětšujte úhel řízení a odečítejte efektivní hodnotu výstupního napětí. Při 180° zapalovací interval zanikne a proud zůstane nulový. Pak připojte odpor a indukčnost. Porovnejte okamžik průchodu napětí nulou s okamžikem zániku proudu.',
      assumptions:'Zapalovací povel trvá od nastaveného úhlu do konce příslušné půlperiody. U volby L začíná proud při zapnutí na nule a model používá nepatrný sériový odpor.',formula:"U_{z,\\mathrm{ef}}=\\sqrt{\\frac1T\\int_0^T u_z^2(t)\\,\\mathrm dt},\\qquad P_R=R I_{\\mathrm{ef}}^2",
      derivation:"U_{z,\\mathrm{ef},R}=U_{s,\\mathrm{ef}}\\sqrt{1-\\frac{\\alpha}{\\pi}+\\frac{\\sin(2\\alpha)}{2\\pi}}\\qquad (0\\le\\alpha\\le\\pi)",
      interpretation:"P_R ve wattech je tepelný výkon odporu, I_ef je efektivní proud v ampérech. Pouze pro samotný odpor lze do P_R dosadit druhou mocninu svorkového efektivního napětí dělenou odporem. Úhlový vztah pro efektivní napětí je odvozen pro čistý odpor. S čistým odporem vede každý tyristor od zapálení do konce příslušné půlvlny. Vztah vznikne integrací druhé mocniny síťového napětí přes tyto úseky. Úhel do vztahu dosaďte v radiánech. S indukčností určuje konec vedení pokles proudu na nulu. Efektivní napětí vychází z časových vzorků přes celou periodu, včetně vedení přes průchod síťového napětí nulou. KEV, Erasmus_PE, str. 34.",
      source:'7, obr. 7-1 a 7-2, s. 77–79'},
    kmitocet:{
      title:'Nepřímý měnič',controls:[modes(['vf','Skalární řízení U/f'],['boosted','U/f s přídavným napětím'],['fixed','Konstantní napětí']),slider('freq','Výstupní frekvence',2,80,25,'\\mathrm{Hz}'),slider('boost','Přídavek při nízké frekvenci',0,30,12,'\\%'),slider('ceiling','Napěťový strop',40,100,100,'\\%'),slider('linkL','Tlumivka',2,60,15,'\\mathrm{mH}'),slider('linkC','Kapacita',100,2200,1000,'\\mu\\mathrm F',50),slider('linkR','Zátěž DC',1,100,20,'\\Omega')],signals:[['u_{\\text{usm}}',voltage,0],['U_d',voltage,0],['u_{a1}',voltage,1],['u_{b1}',voltage,1],['u_{c1}',voltage,1],['i_a',current,2]],
      theory:'V usměrňovači se usměrní napájecí napětí o vstupní frekvenci. Střídač vytváří střídavé napětí o požadované výstupní frekvenci. Oba střídavé obvody odděluje stejnosměrný meziobvod. Výstupní frekvenci lze řídit nezávisle na vstupní frekvenci.',
      meaning:'Pod základní frekvencí roste napětí základní harmonické úměrně frekvenci. Po dosažení napěťového stropu další zvýšení frekvence zmenšuje poměr napětí k frekvenci.',
      task:'Začněte pohledem Meziobvody. Nahoře najděte sériovou tlumivku proudového meziobvodu. Ve druhém a třetím řádku porovnejte dvě napěťová zapojení: u obou je kondenzátor paralelně k přívodu střídače, ve třetím řádku mu předchází sériová tlumivka. Posuňte časový kurzor a porovnejte odečty u prvků s průběhy. Tlačítko R DC na vstupu střídače nastavuje jeho náhradní odpor pro všechny tři obvody. Zvětšete kapacitu: při stejném odběru se napětí mezi dobíjením méně propadá. Zvětšete indukčnost a sledujte zvlnění proudu. Proudovému meziobvodu odpovídá proudový střídač, napěťovému napěťový střídač. Pro napěťovou variantu přepněte na Skalární řízení. Sledujte dvě větve od výstupu bloku F: jedna zadává frekvenci, druhá přes zesílení, přídavek napětí a omezení zadává velikost napětí. Obě vstupují do modulátoru. Při nízké frekvenci porovnejte řízení U/f a U/f s přídavným napětím. Přídavek kompenzuje úbytek na odporu statoru. V pohledu Tok výkonu a U/f postupně zvyšujte frekvenci: po dosažení napěťového stropu už napětí neroste, poměr U/f klesá a motor přechází do oblasti odbuzování.',
      assumptions:'Přídavek a strop jsou procenta jmenovité amplitudy. Při řízení s přídavkem drží model zadané napětí do 5 Hz a poté je lineárně zvyšuje ke jmenovité hodnotě při 50 Hz. Strop omezuje napětí ve všech třech režimech. V pohledu Meziobvody jsou tři oddělené pokusy se stejnou šestipulzní napájecí křivkou, sériovým odporem zdroje 1 Ω a stejným náhradním odporem na stejnosměrném vstupu střídače. Tlumivku určuje napětí podle L di/dt, kondenzátor rozdíl přítoku a odběru podle C du/dt. Vstupní můstek blokuje zpětný proud. V pohledech řízení a toku výkonu osciloskop počítá samostatný model napěťového měniče s konstantním napětím meziobvodu a základní harmonickou na výstupu. Při generátorickém chodu přebírá výkon brzdný odpor v meziobvodu. Přehled toku výkonu a hodnoty zátěže jsou výukovým rozšířením.',formula:"U_1=U_N\\min(f/f_N,1)\\quad(\\text{bez přídavku})",
      derivation:"T=\\frac1f,\\qquad X_L=2\\pi fL,\\qquad \\overline{I}_a=\\frac{\\overline{U}_{a1}-\\overline{U}_{ia}}{R+\\mathrm jX_L}",
      interpretation:"Periodu výstupu určuje nastavená frekvence. Fázory popisují základní harmonickou. Proud určuje rozdíl svorkového a indukovaného fázového napětí i impedance vinutí. Při snižování frekvence proto sledujte vedle napětí také změnu proudu.",
      recording:'Asynchronní motor napájený z frekvenčního měniče – Teorie (KEV FEL ZČU), Jaroslav Dragoun a Luboš Streit. Meziobvody ve 4:20, vstupní a výstupní měniče ve 4:40, charakteristika U/f v 10:20, oblast konstantního výkonu v 11:20 a blokové schéma skalárního řízení ve 14:20.'},
    aktivni:{
      title:'Regulace napětí meziobvodu',
      controls:[modes(['dq','Vnitřní regulace proudů d a q'],['voltage','Nadřazená regulace napětí']),slider('busC','Kapacita meziobvodu',2200,8200,4700,'\\mu\\mathrm F',100),slider('gridL','Tlumivka každé fáze',0.5,6,1,'\\mathrm{mH}',0.5),slider('loadPower','Činný příkon DC zátěže',600,3000,1800,'\\mathrm W',100),slider('voltageStep','Změna žádaného napětí',-40,80,50,'\\mathrm V'),slider('dStep','Změna žádaného proudu v ose d',-2,2,0,'\\mathrm A',0.25),slider('qStep','Žádaný proud v ose q',-12,12,6,'\\mathrm A'),slider('loopMs','Čas smyčky při L = 1 mH',1,12,3,'\\mathrm{ms}')],
      signals:[['U_{dcw}',voltage,0],['U_{dc}',voltage,0],['i_a',current,1],['i_b',current,1],['i_c',current,1],['i_{dw}',current,2],['i_d',current,2],['i_{qw}',current,2],['i_q',current,2]],
      theory:'Napěťový pulzní usměrňovač je přes vstupní tlumivky připojen k trojfázové síti. Regulace napětí meziobvodu zadává činnou složku proudu. Vnitřní regulace sleduje žádané proudy v souřadnicích d a q.',
      meaning:'Osa d míří ve směru vektoru síťového napětí. Kladná složka proudu v této ose přivádí ze sítě činný výkon. Složka v ose q mění jalový proud. Index w označuje žádanou hodnotu.',
      task:'V silovém zapojení sledujte každou fázi od zdroje přes vstupní tlumivku do středu příslušného půlmůstku. Všechny tři půlmůstky jsou připojené na společný kondenzátor. V přednášce následuje měření síťových napětí, převod do souřadnic α, β a určení úhlu síťového napětí. Tento úhel určuje natočení soustavy d, q. Otevřete pohled Regulace d a q. V režimu vnitřních smyček je nadřazený regulátor přeškrtnutý. Klikněte postupně na regulátory d a q, měňte vždy jen jednu žádanou složku a porovnejte ji se skutečným proudem. Výstupy regulátorů se po transformaci zpět do fází přivedou do PWM můstku. Nakonec klikněte na regulátor napětí a zvyšte žádané napětí. Regulátor nyní sám zvýší požadavek na proud d. Sledujte, jak obálka tří síťových proudů nejprve vzroste a s dobitím kondenzátoru opět klesá. Porovnejte průběhy s měřením na snímku 26 níže.',
      assumptions:'Výukový model používá souměrnou síť, stálý činný příkon zátěže, bezeztrátový můstek a střední hodnoty za spínací periodu. Vnitřní proudová smyčka je aproximována soustavou prvního řádu. Nastavením P DC měníte stálý činný odběr a výchozí proud d. Změna L upravuje potřebné napětí můstku a energii uloženou v tlumivkách. Zisk proudového regulátoru se nastavuje časovou konstantou při 1 mH. Při stejném zisku je skutečná časová konstanta přímo úměrná indukčnosti. Změna C ovlivňuje napětí dosažené při stejném přebytku energie. Z hodnot požadovaných fázových napětí se počítá rozdíl nejvyššího a nejnižšího napětí. Překročí-li napětí meziobvodu, dvouúrovňový můstek požadavek nedokáže splnit. Od prvního překročení graf ukazuje jen matematické pokračování ideální smyčky bez napěťové saturace. Hodnoty součástí ani parametry regulátoru nebyly určeny z laboratorního měření KEV. Při samostatné regulaci proudů zadáváte složky d a q přímo. Časová konstanta a hodnoty součástí jsou výukové parametry; spínací zvlnění záznamu KEV tento model nerozlišuje.',
      formula:'W_C=\\tfrac12 C U_{dc}^2,\\qquad P_s=\\tfrac32\\hat U_s i_d',
      derivation:'\\mathrm dW_C/\\mathrm dt=P_s-P_{\\text{zát}}-\\mathrm dW_L/\\mathrm dt',
      interpretation:'Energie kondenzátoru roste o výkon přivedený ze sítě po odečtení výkonu zátěže a změny energie vstupních tlumivek. Síťové napětí ve vztahu pro výkon je amplituda fáze.',
      recording:'Tomáš Komrska a Štěpán Janouš, KEV FEL ZČU, Napěťový pulzní usměrňovač. Silové zapojení je na snímku 2 v čase 0:40. Snímek 16 v čase 10:50 ukazuje regulaci proudů d a q. Snímek 26 v čase 17:20 ukazuje napětí meziobvodu a všechny tři síťové proudy při zvýšení žádaného napětí.'}
  };
  for(const [id,lesson] of Object.entries(lessons)){
    // Rectifiers and inverters share some initial channel definitions; each
    // lesson needs its own list before adding measurements at different ports.
    if(id==='aktivni')continue;
    if(id!=='stridavy')lesson.signals=[...lesson.signals,['u_i',voltage,id==='aktivni'?0:1,'emf'],
      [id==='aktivni'?'i_{a\\,|\\,u_i=0}':'i_{\\,|\\,u_i=0}',current,id==='aktivni'?1:2,'comparison']];
    if(id==='kmitocet')lesson.signals.push(['u_{a,\\text{síť}}',voltage,0]);
    if(id==='pwm')lesson.signals.push(['\\langle u\\rangle_{T_s}',voltage,1,'average']);
    if(id==='diody'||id==='tyristory')lesson.signals.push(['u_{\\mathrm V}',voltage,1,'diode'],['i_{\\mathrm V}',current,2,'diode']);
    lesson.controls=lesson.controls.filter(c=>c.key!=='load'&&c.key!=='amps');
    const hasInducedLoad=!['stridavy','pwm','jednofazovy'].includes(id);
    const loadControl=id==='stridavy'?{...load,items:[['r','R'],['l','L'],['rl','RL']]}:
      hasInducedLoad?load:{...load,items:load.items.filter(([value])=>value!=='motor')};
    lesson.controls.push(loadControl,slider('resistance','Odpor',1,40,id==='pwm'?2:5,'\\Omega'),
      slider('inductance','Indukčnost',2,id==='pwm'?160:100,id==='pwm'?120:80,'\\mathrm{mH}'));
    if(hasInducedLoad)lesson.controls.push(slider('emf','Indukované napětí',-400,400,id==='pulzni'?80:160,'\\mathrm V',id==='pulzni'?1:.1));
    if(id==='kmitocet')
      lesson.controls.push(slider('lag','Fázový posuv',-180,180,0,'{}^\\circ'));
  }
  for(const id of ['pwm','jednofazovy'])lessons[id].controls.push(slider('refHz','Výstupní frekvence',1,100,50,'\\mathrm{Hz}'));
  lessons.jednofazovy.controls.push(slider('afterHz','Výstupní frekvence (po)',0,100,25,'\\mathrm{Hz}'),slider('afterDepth','Hloubka modulace (po)',0,100,60,'\\%'));
  lessons.pulzni.controls.push(slider('outputVoltage','Výstupní napětí',1,800,400,'\\mathrm V'));
  for(const [id,after,initial,max] of [
    ['pwm','levelAfter',20,40],['pulzni','dutyAfter',10,40],
    ['jednofazovy','mode',42,80],['aktivni','qStep',80,500]
  ]){
    const controls=lessons[id].controls;
    controls.splice(controls.findIndex(c=>c.key===after)+1,0,
      slider('stepMs','Čas změny',0,max,initial,'\\mathrm{ms}',.1));
  }
  lessons.kmitocet.theorySections = [
    [
      "Meziobvody L, C a LC",
      "Přednáška Frekvenční měniče (KEV/PVE2, str. 10–12, 23, 26 a 33) rozlišuje napěťový meziobvod a proudový měnič s řízeným vstupem a proudovou smyčkou. Zde porovnáváte pouze účinek filtrů L, C a LC: všem třem dáváme shodný šestipulzní zdroj a odporový odběr. Regulaci skutečného proudového měniče tento pokus vynechává. Pro prvkové rovnice viz Úvod, modely a transformace, str. 23–24, pro fázory str. 29–31 a integraci str. 34. Všechny tři větve mají stejnou třífázovou síť 230 V efektivních na fázi a 50 Hz. Napětí jsou ve voltech, proudy v ampérech a čas v sekundách. Kladný proud míří ze sítě do meziobvodu. Odpor zdroje Rₛ je 1 Ω. R DC zastupuje odběr střídače v ohmech. L a C zadáváte v mH a µF, výpočet používá H a F.",
      {
        "equation": "u_s=\\max(u_a,u_b,u_c)-\\min(u_a,u_b,u_c)"
      },
      "Každá fáze je sinusovka s amplitudou √2 · 230 V a posunem 120°."
    ],
    [
      "Proudový meziobvod",
      "V prvním zapojení protéká stejný proud tlumivkou i zátěží. Graf i údaj pod L ukazují tento proud. Větší L zpomaluje jeho změnu.",
      {
        "equation": "L\\,\\dot i_L=u_s-(R_s+R)i_L"
      }
    ],
    [
      "Napěťové meziobvody",
      "Ve druhé větvi se můstek otevře, když zdrojové napětí převýší napětí kondenzátoru. Při blokování je přítok nulový. Kladný proud kondenzátor nabíjí. Zvlnění se počítá jako maximum minus minimum přes celou vykreslenou periodu.",
      {
        "equation": "i_s=\\max(0,(u_s-u_C)/R_s),\\quad C\\dot u_C=i_s-u_C/R"
      },
      "Ve třetí větvi proud do kondenzátoru a zátěže přivádí tlumivka. Integrátor nepovolí záporný proud můstkem. Když proud dosáhne nuly a napětí zdroje nestačí k vedení, zátěž vybíjí kondenzátor.",
      {
        "equation": "L\\dot i_L=u_s-R_s i_L-u_C,\\quad C\\dot u_C=i_L-u_C/R"
      },
      "Výpočet používá zpětný Eulerův krok 20 ms / 2400 po 0,4 s předběhu. Značka u prvku a marker křivky odečítají stejný časový vzorek."
    ],
    [
      "Samostatný pokus se skalárním řízením",
      "Podklad Řízení pohonu s ASM, část 1 (KEV/PVE2, str. 17–22) vysvětluje U/f, kompenzaci odporového úbytku, omezení napětí a odbuzování. Blok F v našem statickém pokusu předává nastavenou frekvenci ihned; náběhová rampa se nepočítá. Pohledy Skalární řízení a Tok výkonu používají vlastní konstantní napětí meziobvodu U𝒹. Vstupní můstek je zde nahrazen středním šestipulzním napětím. Změny L, C a R DC z porovnání filtrů se sem nepřenášejí.",
      {
        "equation": "U_d=3\\sqrt3\\,\\hat U_s/\\pi,\\quad \\hat U_1=(U_d/2)\\min(h,g)"
      },
      "Napěťový strop h a přídavek b jsou podíly jmenovité amplitudy, v ovladačích uvedené v procentech. Pro f v Hz dává základní U/f poměr g=f/50 a konstantní napětí g=1. Režim s přídavkem drží b do 5 Hz, pak lineárně roste. Omezení h působí ve všech režimech.",
      {
        "equation": "g_b=b+(1-b)\\max(0,(f-5)/45)"
      },
      "Fázory níže mají amplitudovou konvenci a sinusovou časovou referenci. E je amplituda indukovaného fázového napětí zátěže, φ jeho zpoždění vůči povelu. Pro R a RL je E nulové. Rₒ zahrnuje odpor zátěže a případný modelový odpor spínače Rₜ. Pro odporovou zátěž je Lₒ nulové.",
      {
        "equation": "\\underline I_a=\\frac{\\hat U_1-\\hat E\\,e^{-\\mathrm j\\varphi}}{R_o+\\mathrm j\\,2\\pi f L_o}"
      },
      {
        "equation": "u_{a1}=\\hat U_1\\sin(2\\pi f t)-R_T i_a"
      },
      "Graf ukazuje základní harmonickou a modelový proud. Spínání nosné ani dynamika motoru se v tomto pokusu nepočítají."
    ]
  ];
  lessons.aktivni.theorySections = [
    [
      "Energie a výkon",
      "Přednáška Napěťové pulzní usměrňovače a jejich řízení (KEV/PVE2) uvádí topologii na str. 23, model s odporem na str. 25, vazby d/q a dopřednou kompenzaci na str. 27–30 a nadřazenou regulaci na str. 33. V simulaci nahrazujeme PI regulátory energetickou zpětnou vazbou a proudovou smyčkou prvního řádu. Pro amplitudově invariantní transformaci a výkon viz Úvod, modely a transformace, str. 39–41, pro rotaci souřadnic str. 43–45. Kladné proudy tečou ze sítě do můstku. Osa d leží ve směru síťového napětí. Používáme amplitudově invariantní souřadnice d/q v ampérech. Síť má 230 V efektivních na fázi, amplitudu Ûₛ = √2 · 230 V a frekvenci 50 Hz.",
      {
        "equation": "P_s=\\tfrac32\\hat U_s i_d,\\quad W_C=\\tfrac12 C U_{dc}^2"
      },
      {
        "equation": "W_L=\\tfrac34 L(i_d^2+i_q^2),\\quad \\dot W_C=P_s-P_{\\rm DC}-\\dot W_L"
      },
      "W je energie v joulech, P výkon ve wattech, čas v sekundách. Wʟ zahrnuje všechny tři stejné tlumivky. P DC je konstantní příkon. Změna C mění napětí pro tutéž uloženou energii. Energie tlumivek se odečítá i při změně q. Ztráty v nakreslených vstupních odporech jsou v bilanci zanedbány.",
      {
        "equation": "U_{dc}=\\sqrt{2W_C/C}"
      }
    ],
    [
      "Žádané hodnoty a proudová smyčka",
      "Na začátku je Udc = 700 V, q = 0 a i₀ zásobuje zátěž. Ve zvoleném čase skoku (výchozí hodnota 80 ms) se změní zvolený požadavek. Při přímém zadání d/q je i_dw = i₀ + Δi_d a i_qw určuje ovladač q. Při regulaci napětí je i_qw nulový a energetická odchylka mění proudový požadavek podle následujícího vztahu.",
      {
        "equation": "i_0=P_{\\rm DC}/(\\tfrac32\\hat U_s),\\quad W_w=\\tfrac12 C U_{dcw}^2"
      },
      {
        "equation": "i_{dw}=i_0+\\frac{W_w-W_C}{0{,}075\\,\\mathrm s\\;\\tfrac32\\hat U_s}"
      },
      "Písmeno w označuje požadavek, x je d nebo q. Ovladač času udává nominální čas při L = 1 mH. Při stejném zisku prodlouží větší L skutečnou časovou konstantu τ. S krokem 0,1 ms se proud aktualizuje přesným exponenciálním krokem pro požadavek držený po dobu kroku. Bilance energie používá střední činný výkon mezi oběma konci kroku.",
      {
        "equation": "\\tau=\\tau_{\\rm nom}L/(1\\,\\mathrm{mH}),\\qquad \\dot i_x=(i_{xw}-i_x)/\\tau"
      }
    ],
    [
      "Převod do fází a dosažitelnost napětí",
      "Pro fáze a, b, c je k = 0, 1, 2. Úhel θₖ je v radiánech a ω = 2π · 50 rad/s. Znaménko q odpovídá zápornému sinusovému členu. Tyto proudy v grafu určují šipky a odečty silového zapojení.",
      {
        "equation": "\\theta_k=\\omega t-2\\pi k/3,\\quad i_k=i_d\\cos\\theta_k-i_q\\sin\\theta_k"
      },
      {
        "equation": "v_d=\\hat U_s-L(\\dot i_d-\\omega i_q),\\quad v_q=-L(\\dot i_q+\\omega i_d)"
      },
      "Požadovaná napětí můstku v osách d a q se zobrazují v regulačním schématu. Po převodu na fáze stejným vztahem jako u proudu se jejich rozpětí ve voltech porovná s okamžitým napětím kondenzátoru.",
      {
        "equation": "\\max_k v_k-\\min_k v_k\\le U_{dc}"
      },
      "Při prvním porušení ukáže osciloskop čas překročení. Od tohoto okamžiku jsou proudy a napětí pouze pokračováním ideální nesaturované smyčky. Jedná se o model středních hodnot bez spínacího zvlnění. Parametry součástí, smyčky i energetického regulátoru jsou výukové volby a nebyly identifikovány z oscilogramu KEV."
    ]
  ];
  lessons.kmitocet.relatedReading=[
    ['Zeman a Cibulka, Elektrické pohony, § 3.3.1','https://courseware.zcu.cz/CoursewarePortlets2/DownloadDokumentu?id=182364#page=16'],
    ['Příklad skalárního řízení MathWorks','https://www.mathworks.com/help/simscape-electrical/ug/asynchronous-machine-scalar-control.html'],
    ['Vztahy V/f v bloku MathWorks','https://www.mathworks.com/help/simscape-electrical/ref/inductionmachinescalarcontrol.html']
  ];
  lessons.aktivni.theorySections.push(['Spínání PWM v jednom vzorku regulace',
    'Blok PWM následuje po transformaci do fází (KEV/PVE2, Napěťové pulzní usměrňovače, str. 27–30). Pro detail držíme tři požadovaná napětí, proudy a Udc v čase hlavního kurzoru. Vlastní volbou modelu je centrování společné složky z. Posune všechny reference stejně, takže se sdružená napětí nezmění.',
    {equation:'z=-(\\max_k v_k+\\min_k v_k)/2,\\quad r_k=2(v_k+z)/U_{dc}'},
    'V okně 1 ms začíná trojúhelníková nosná na −1 a kmitá mezi −1 a +1. Horní tranzistor dostane povel při referenci nad nosnou, dolní má doplněk. O je střed DC meziobvodu. Proud je kladný ze sítě do můstku. Podle jeho znaménka lze určit, zda ve zvolené větvi vede tranzistor nebo jeho antiparalelní dioda.',
    {equation:'g_k=[r_k>c],\\quad g_{kL}=1-g_k,\\quad u_{kO}=(g_k-1/2)U_{dc}'},
    'Překročí-li absolutní reference jedničku, komparátor nemůže vytvořit požadovaný průměr. Detail počítá ideální povely a pulzní napětí. Rychlé zvlnění proudu, mrtvou dobu a spínací přechody neřeší.']);
  lessons.aktivni.relatedReading=[
    ['Příklad kaskádní PI regulace MathWorks','https://www.mathworks.com/help/simscape-electrical/ug/grid-connected-rectifier.html'],
    ['Popis regulátoru PFC MathWorks','https://www.mathworks.com/help/simscape-electrical/ref/pfcrectifiercontrollerthreephase.html']
  ];
  return lessons;
})();
