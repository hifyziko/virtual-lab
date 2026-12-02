const prompts={
 operace:['Kde skončí součet obou posunutí?','Kde skončí opačný druhý vektor po připojení k prvnímu?','O kolik se první číslo otočí a zvětší?','Jak vrátíš změnu měřítka a otočení?','Která souřadnice při zrcadlení změní znaménko?','Kolik otočení uzavře celý oběh?'],
 slozky:['Jak se projeví výpadek fáze A?','Co ukazuje poloha těžiště vůči počátku?','Těžiště po natočení B o 120° a C o 240°','Těžiště po natočení B o 240° a C o 120°','Co vybere každý řádek matice?','Kde se setkají konce dílčích součtů?','Jak tři střídavé proudy vytvoří točivé pole?'],
 derivace:['Jakou rychlost ukáže stále kratší měření?','Co ukáže rychloměr při obrácení směru?','Kde bude vozidlo na konci intervalu?','Jak ovlivní počátek polohu a rychlost?','Jak daleko dojede vozidlo při návratu na začátek?'],
 diferencial:['Co udělá pole při přiblížení kotvy?','Kolik indukce přidá desetina ampéru?','Jaké znaménko má příspěvek při zmenšení mezery?','Jak přesný je součet obou příspěvků?','Jak upravit proud při přiblížení kotvy?','Mohou se obě indukovaná napětí vyrušit?']
};
const readings={
 operace:[['Komplexní čísla · ZČU','https://home.zcu.cz/~lsroubov/UE/UE_7_symbolicko_komplexni_zobrazeni.pdf']],
 slozky:[['Fortescueova transformace · EngineeringKit','https://cpoli.github.io/engineeringkit/api/gallery/electrical_engineering/power/plot_02_fortescue_symmetrical_components.html']],
 derivace:[['OpenStax · aproximace ploch','https://openstax.org/books/calculus-volume-1/pages/5-1-approximating-areas'],['OpenStax · základní věta kalkulu','https://openstax.org/books/calculus-volume-2/pages/1-3-the-fundamental-theorem-of-calculus']],
 diferencial:[['OpenStax · linearizace','https://openstax.org/books/calculus-volume-3/pages/4-4-tangent-planes-and-linear-approximations']]
};
const explanations={
 operace:[
 'Spusť konstrukci a porovnej plnou oranžovou šipku s její čárkovanou kopií u hrotu modré šipky. Jejich délka a směr se shodují. Reálné a imaginární projekce se sčítají odděleně.',
 'Spusť konstrukci. Plná oranžová šipka ukazuje původní druhý vektor. Čárkovaná kopie se otočí o půl otáčky a připojí se k prvnímu vektoru. Po obrácení je oranžový příspěvek $-\\overline{z}_2$. Od počátku až k jeho novému hrotu vede zelený výsledný vektor.',
 'Vyzkoušej násobek $2$, pak $j$. V prvním případě se zdvojnásobí délka, ve druhém přibude čtvrtotáčka. Pro vstupy $2+j$ a $1+2j$ předpověz výsledek. Reálné členy $2$ a $-2$ se zruší díky $j^2=-1$.',
 'Nastav $1+j$ a $1-j$. Čísla mají shodnou velikost a jejich argumenty se liší o $90^\\circ$. Při nulovém děliteli přestane mít podíl hodnotu.',
 'U sdruženého čísla se obrátí jen svislá souřadnice. Násobení $-1$ obrátí obě souřadnice.',
 'Operátor $a$ představuje otočení o $120^\\circ$. Sleduj polohy $1$, $a$ a $a^2$. Třetí otočení vrátí hrot na začátek, takže $a^3=1$. Stejné tři koeficienty najdeš v transformační matici souměrných složek. Z rovnosti $(a-1)(1+a+a^2)=a^3-1$ a z $a\\ne1$ plyne nulový součet.'
 ],
 slozky:[
 'Vyber společný posun a pak deformaci bez posunu. V prvním případě se přemístí těžiště a zachovají se délky stran. Ve druhém zůstane těžiště v počátku.',
 'Přetáhni hrot jedné fáze a sleduj průsečík těžnic G. Šipka od počátku O do bodu G je nulová složka napětí, tedy průměr tří fázorů. Když G leží v počátku, nulová složka je nulová. Zpětná složka přitom může být přítomna.',
 'Vyber čistou souslednou složku. Sleduj otočení B o 120° a C o 240°. Jejich průměr dává fázor fáze A. U obecné trojice bereš průměr i tehdy, když se šipky zcela nepřekryjí.',
 'Vyber zpětnou trojici a hledej otočení B a C. Prohození úhlů použitých v sousledném postupu vybere opačný sled.',
 'Vyber čistou složku a postupně stiskni tři řádky. Buňka ukáže vstup před otočením a po něm. V řádku se sčítají třetinové příspěvky. Nežádoucí složka vytvoří uzavřený trojúhelník.',
 'Přepni na přímé nastavení složek. Pro každou fázi slož za sebe tři příspěvky. Rozklad a rekonstrukce jsou vzájemně inverzní operace.',
 'Začni souměrnými proudy po resetu. Táhni za vrchol proudu A až k časové ose. Pole se změní z kruhového na eliptické. Přepni na skládání ze souměrných složek. Jejich šipky se otáčejí opačně, takže se střídavě zesilují a zeslabují. Nyní ponech jen proud A a amplitudy B i C stáhni na nulu. Obě složky mají stejnou velikost, příčné složky se vyruší a pole pulzuje podél osy A. Vstupy této karty jsou samostatně předepsané efektivní proudy. Ideální vinutí má sinusové prostorové rozložení a osy po 120°. Graf zobrazuje F/K, K je konstanta vinutí. Časové frekvence jsou stejné. Nastav všem třem proudům stejnou velikost a úhel. Zbude jen nulová (netočivá) složka. Sinusovky se překryjí. Tři stejná okamžitá magnetická napětí míří podél os vinutí vzdálených o 120°, takže se jejich prostorové vektory v každém okamžiku vyruší. Hrot výslednice zůstává v počátku. V obvodu vyžaduje taková trojice proudů návratovou cestu.'
 ],
 derivace:[
 'Čas t volí první měřicí bod. Krok h volí druhý bod uvnitř časového okna. Porovnej záporný a kladný krok. V nule dává derivaci limita podílu, samotný podíl má nulový jmenovatel.',
 'Zrychlení je změna rychlosti za jednotku času. U harmonického pohybu je při krajní poloze rychlost nulová a velikost zrychlení největší.',
 'Při zrychleném pohybu nastav čas 4 s a čtyři dílky. Levé okraje dávají 12 m, středy 16 m. Jednotka každé plochy je (m/s)·s=m. Záporná plocha přispívá k posunutí záporně. Znak integrálu vznikl z dlouhého S ve slově summa.',
 'Integrací rychlosti získáš změnu polohy. Ke změně přičti počáteční polohu. Derivace všech takto posunutých průběhů jsou shodné.',
 'U sinusového pohybu je po jedné periodě posunutí nula, zatímco dráha odpovídá čtyřnásobku amplitudy. Stejný princip spojuje proud se změnou náboje, výkon se změnou energie a indukované napětí se zápornou změnou spřaženého toku.'
 ],
 diferencial:[
 'I₀ a g₀ předepisují pracovní bod. Pole je střední normálová indukce v mezeře. Obrázek představuje jedno zařízení s předepsanou polohou kotvy. Obě mezery mají stejný průřez jako železo.',
 'Změň jen proud. Součin citlivosti v T/A a kroku v A je příspěvek v T. V režimu nasycení porovnej stejný krok při malém a velkém pracovním proudu.',
 'Změň jen mezeru. Značka ∂ vyjadřuje změnu jediné proměnné při pevné hodnotě druhé. Hodnota v T/m je číselně shodná s mT/mm.',
 'Půlením měřítka obou změn sleduj zbytek. U hladkého modelu má řád druhé mocniny kroku. Citlivosti se počítají ve společném výchozím bodě. Lineární zobrazení přírůstků umožňuje příspěvky sečíst.',
 'Při stálém B zůstane stejná také intenzita pole v železe. Ampérův zákon tedy dává přímo lineární závislost potřebného proudu na mezeře. V tomto modelu je kompenzace přesná.',
 'Pro konstantní průřez je spřažený tok roven součinu závitů, průřezu a indukce. Záporná časová derivace toku dává indukované napětí. Sleduj znaménka transformačního a pohybového příspěvku.'
 ]
};
function completeGuide(story,formula){
 const el=$('lesson');el.replaceChildren();const para=t=>{
  const p=document.createElement('p');for(const [i,part] of t.split('$').entries()){
   if(i%2){const inline=document.createElement('span');katex.render(part,inline);p.append(inline)}
   else p.append(part)
  }el.append(p)
 };
 if(moduleId==='operace'&&card<5)para('Přetáhni barevnou kružnici u hrotu nebo přímo hrot vstupního čísla. Posuvníky ukazují jeho reálnou a imaginární část.');

 para(story);para(explanations[moduleId][card]);const eq=document.createElement('p');katex.render(formula,eq,{throwOnError:false});el.append(eq);
 if(moduleId==='derivace')para('Uchop bod v levém grafu nebo v pravém grafu rychlosti a posuň jej v čase. Oba grafy a vozidlo ukazují stejný okamžik. Při změně směru sleduj okamžik, kdy rychlost projde nulou.');
 if(moduleId==='diferencial'&&card>0&&card<5)para('Přetáhni pracovní bod po charakteristice. Sleduj, jak se se změnou sklonu tečny mění příspěvek proudu nebo mezery. Na mapě Kompenzace lze bodem měnit obě souřadnice. Tlačítko Uzamknout pracovní bod přidrží výchozí podmínky při porovnávání přírůstků.');
 if(moduleId==='diferencial'&&card===3)para('Stiskni Přehrát a sleduj modrý člen $S_I\\,\\Delta I$, oranžový člen $S_g\\,\\Delta g$ a jejich zelený součet. Zkus zvětšit mezeru. Oranžový příspěvek míří proti modrému, pokud současně roste proud. Porovnej součet s přesnou změnou v grafu. Stiskni Zmenšit obě změny na polovinu a sleduj číselnou chybu linearizace. Všechny čtyři pruhy mají společnou stupnici a záporné příspěvky míří od nuly doleva.');
 if(moduleId==='diferencial')para('Lineární model používá relativní permeabilitu 2000. Vlastní model nasycení používá B(H)=μ₀H+1,6 T·tanh(H/(600 A/m)). Intenzitu H určuje bisekce z rovnice NI=l_c H+gB/μ₀. Citlivost odpovídá tečně materiálové křivky.');
 if(moduleId==='slozky'&&card<=3)para('Uchop hrot fáze A, B nebo C. Tažením po směru šipky změníš velikost a pohybem do strany její úhel. Při překrytí hrotů vyber barevné písmeno u společného konce. Spusť Přehrát průběhy. Za jednu otáčku projde pravým grafem jedna perioda. Barevné body na levém okraji ukazují právě měřená fázová napětí. Na kartách Sousledná a Zpětná se pro konstrukci složky fázory B a C navíc natáčejí, pravý graf přitom ukazuje vybranou složku. Na kartě Fázová napětí uvidíš trojici zadanou posuvníky. Sousledná složka je její část se sledem A–B–C, zpětná má sled A–C–B. U souměrné sousledné trojice jsou vpravo na kartě Sousledná tři sinusovky a na kartě Zpětná nula. Vyber zpětnou trojici a výsledek se obrátí.');
 if(moduleId==='slozky'&&(card===2||card===3))para('Vyber Výpadek A. Vlevo čárkovaný obrys spojuje konce zadaných fázorů. Jeho těžiště G₀ určuje nulovou složku. Posuň Pootočení od začátku do konce: A zůstává na místě, B a C se otočí a průsečík těžnic plného trojúhelníku určí další složku. Na kartě Sousledná je to G₁, na kartě Zpětná G₂. Vpravo čárkované průběhy stále ukazují původní napětí. Sleduj fázi A: její zadané napětí je nulové, přesto má nenulovou souslednou i zpětnou část. Teprve součet všech tří částí vrátí nulu.');
 if(moduleId==='slozky'&&card===5)para('Přetáhni vrchol sinusovky A nahoru a pak doprava. Svislý pohyb změní velikost fázového napětí, vodorovný posune jeho maximum v čase. V diagramu sleduj délku a směr výsledného fázoru A. Přepni na nastavování složek a pokus zopakuj. Změna jediné fáze se promítne do všech tří souměrných složek.');
 if(moduleId==='slozky'&&card===4)para('V levé tabulce vyber souslednou složku. Každá šipka ukazuje, kam se po daném otočení dostane směr doprava. Porovnej úhly ve sloupcích A, B a C s koeficienty zvýrazněného řádku učebnicové matice. Vyber celý řádek a projdi tlačítkem Další člen matice fáze A, B a C. Šedá šipka ukazuje původní fázi, barevná šipka výsledek násobení a oblouk pootočení. Koeficient 1 ponechá směr, a otočí fázi o 120° a jeho druhá mocnina o 240°. Další krok spojí třetinové příspěvky za sebe. Fialový bod je výsledkem řádku. Přetáhni barevné písmeno u hrotu: změníš velikost a úhel odpovídající vstupní fáze. U celého řádku má každý příspěvek třetinovou délku. Následující příspěvky se přesunou s ním.');
 if(moduleId==='slozky'&&card!==6)para('Fázová napětí jsou efektivní hodnoty vůči společné referenci. Časové grafy používají sinusovou konvenci stejně jako předchozí modul. Amplituda je √2krát větší než efektivní hodnota.');
 for(const [caption,url] of readings[moduleId]){const p=document.createElement('p'),a=document.createElement('a');a.textContent=caption;a.href=url;p.append(a);el.append(p)}
}

function notation(formula){
 if(moduleId==='operace')return formula.replace(/(?<![A-Za-z{])z(?![A-Za-z}])/g,'\\overline{z}');
 if(moduleId!=='slozky')return formula;
 return formula.replace(/([UI])_([012ABC])/g,'\\overline{$1}_$2')
}
function guideEquations(){
 const formulas={
 operace:[
 ['(x+jy)+(u+jv)=(x+u)+j(y+v)'],['(x+jy)-(u+jv)=(x-u)+j(y-v)'],
 ['(x+jy)(u+jv)=(xu-yv)+j(xv+yu)','j^2=-1'],
 ['z_2\\ne0,\\quad \\arg(z_1/z_2)=\\varphi_1-\\varphi_2\\pmod{2\\pi}'],
 ['z=x+jy,\\quad z^*=x-jy'],
 ['a=e^{j2\\pi/3},\\quad a^2=e^{j4\\pi/3}']],
 slozky:[
 ['u_k(t)=\\sqrt2\\operatorname{Im}\\{\\overline U_k e^{j\\omega t}\\}'],
 ['U_0=(U_A+U_B+U_C)/3'],['U_1=(U_A+a U_B+a^2 U_C)/3'],['U_2=(U_A+a^2 U_B+a U_C)/3'],
 ['A^{-1}=A^{\\mathrm H}/3,\\quad A^{\\mathrm H}A=3I'],
 ['U_A=U_0+U_1+U_2','U_B=U_0+a^2U_1+aU_2','U_C=U_0+aU_1+a^2U_2'],
 ['\\omega=2\\pi f,\\quad f=1\\,\\mathrm{Hz}']],
 derivace:[
 ['v(t)=\\lim_{h\\to0}\\frac{x(t+h)-x(t)}{h}'],['a=\\mathrm dv/\\mathrm dt'],
 ['\\Delta x=\\lim_{N\\to\\infty}\\sum_{i=1}^{N}v(t_i)\\Delta t=\\int_{t_1}^{t_2}v(t)\\,\\mathrm dt'],
 ['x(t)=x_0+\\int_0^t v(\\tau)\\,\\mathrm d\\tau'],
 ['i=\\mathrm dq/\\mathrm dt,\\quad p=\\mathrm dE/\\mathrm dt','u_{\\mathrm{ind}}=-\\mathrm d\\psi/\\mathrm dt']],
 diferencial:[
 ['g=2\\delta,\\quad D=g+l_c/\\mu_r,\\quad B=\\mu_0NI/D'],
 ['S_I=\\left.\\frac{\\partial B}{\\partial I}\\right|_g=\\frac{\\mu_0N}{D}\\quad(\\text{lineární model})'],
 ['S_g=\\left.\\frac{\\partial B}{\\partial g}\\right|_I=-B/D\\quad(\\text{lineární model})'],
 ['\\mathrm dB=S_I\\,\\mathrm dI+S_g\\,\\mathrm dg','R=B(I_0+\\Delta I,g_0+\\Delta g)-B_0-\\Delta B_{\\mathrm{lin}}'],
 ['\\Delta I=-S_g\\Delta g/S_I'],['\\psi=NSB,\\quad u_{\\mathrm{ind}}=-NS\\,\\mathrm dB/\\mathrm dt']]
 };
 const list=formulas[moduleId][card].slice();
 if(moduleId==='diferencial')list.push('B_H^\\prime=\\mu_0+(B_s/H_s)\\operatorname{sech}^2(H/H_s)','D_H=l_c+gB_H^\\prime/\\mu_0','S_I=NB_H^\\prime/D_H,\\quad S_g=-BB_H^\\prime/(\\mu_0D_H)');
 for(const formula of list){const p=document.createElement('p');katex.render(notation(formula),p,{throwOnError:false});$('lesson').append(p)}
}
