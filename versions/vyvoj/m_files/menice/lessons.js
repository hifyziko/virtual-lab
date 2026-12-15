const ConverterLessons = (() => {
  const modes = (...items) => ({key:'mode',label:'Zapojení',items});
  const slider = (key,label,min,max,value,unit,step=1) => ({key,label,min,max,value,unit,step});
  const load = {key:'load',label:'Zátěž',items:[['r','R'],['rl','RL'],['motor','RLu_i']],value:'rl'};
  const carrier = slider('carrier','Spínací frekvence',200,2000,500,'\\mathrm{Hz}');
  const duty = slider('duty','Poměrné sepnutí',10,90,50,'\\%');
  const depth = slider('depth','Hloubka modulace',10,100,80,'\\%');
  const bridgeDepth = {...depth,min:0};
  const bridgeFrequency = slider('refHz','Výstupní frekvence',0,100,50,'\\mathrm{Hz}');
  const angle = slider('angle','Řídicí úhel',0,150,45,'{}^\\circ');
  const voltage = '\\mathrm V', current = '\\mathrm A';
  const rectSignals = [['u_a',voltage,0],['u_b',voltage,0],['u_c',voltage,0],['u_d',voltage,1],['i_d',current,2]];
  const pwmSignals = [['u_r^*','1',0],['u_{\\text{nos}}^*','1',0],['g','1',0],['u',voltage,1],['i',current,2]];
  const lessons = {
    diody:{
      title:'Schéma neřízeného usměrňovače',controls:[modes(['star','Trojfázové uzlové spojení'],['three','Trojfázové můstkové spojení'],['single','Jednofázové můstkové spojení']),slider('inputVoltage','Vstupní napětí',.5,230,230,voltage,.5)],signals:rectSignals,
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
      title:'Jednofázový H-můstek',controls:[{key:'mode',label:'Způsob řízení',items:[['six','Obdélníkové'],['pwm','Bipolární PWM'],['pwmStep','Bipolární PWM · skok zadání'],['unipolar','Unipolární PWM'],['unipolarStep','Unipolární PWM · skok zadání']]},bridgeDepth,carrier,load],signals:[...pwmSignals],reading:['U_{\\text{stř}}',voltage],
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
  };
  for(const [id,lesson] of Object.entries(lessons)){
    // Rectifiers and inverters share some initial channel definitions; each
    // lesson needs its own list before adding measurements at different ports.
    if(id!=='stridavy')lesson.signals=[...lesson.signals,['u_i',voltage,1,'emf'],
      ['i_{\\,|\\,u_i=0}',current,2,'comparison']];
    if(id==='pwm')lesson.signals.push(['\\langle u\\rangle_{T_s}',voltage,1,'average']);
    if(id==='diody'||id==='tyristory')lesson.signals.push(['u_{\\mathrm V}',voltage,1,'diode'],['i_{\\mathrm V}',current,2,'diode']);
    lesson.controls=lesson.controls.filter(c=>c.key!=='load'&&c.key!=='amps');
    const hasInducedLoad=!['stridavy','pwm','jednofazovy'].includes(id);
    const loadControl=id==='stridavy'?{...load,items:[['r','R'],['l','L'],['rl','RL']]}:
      hasInducedLoad?load:{...load,items:load.items.filter(([value])=>value!=='motor')};
    lesson.controls.push(loadControl,slider('resistance','Odpor',1,40,id==='pwm'?2:5,'\\Omega'),
      slider('inductance','Indukčnost',2,id==='pwm'?160:100,id==='pwm'?120:80,'\\mathrm{mH}'));
    if(hasInducedLoad)lesson.controls.push(slider('emf','Indukované napětí',-400,400,id==='pulzni'?80:160,'\\mathrm V',id==='pulzni'?1:.1));
  }
  lessons.pwm.controls.push({...bridgeFrequency,min:1});
  lessons.jednofazovy.controls.push(bridgeFrequency,
    {...bridgeFrequency,key:'afterHz',label:bridgeFrequency.label+' (po)',value:25},
    {...bridgeDepth,key:'afterDepth',label:bridgeDepth.label+' (po)',value:60});
  lessons.pulzni.controls.push(slider('outputVoltage','Výstupní napětí',1,800,400,'\\mathrm V'));
  for(const [id,after,initial,max] of [
    ['pwm','levelAfter',20,40],['pulzni','dutyAfter',10,40],
    ['jednofazovy','mode',42,80]
  ]){
    const controls=lessons[id].controls;
    controls.splice(controls.findIndex(c=>c.key===after)+1,0,
      slider('stepMs','Čas změny',0,max,initial,'\\mathrm{ms}',.1));
  }
  return lessons;
})();
