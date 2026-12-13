# Jaderná fúze a tokamaky na telefonu

První průchod 12. 12. 2026 vychází z místního sestavení a týká se samostatné kopie `versions/telefon/web`. Zkoušky probíhaly přes její `index.html` s adresou modulu za znakem #. V hlavním katalogu je 20 fúzních modulů. Vedle nich existuje pět starších adres pro stejné pokusy.

## Společná pravidla

- Hlavní stránka rozhoduje o režimu prostřednictvím `phoneMedia`. Pouze při splnění podmínky zavolá `phoneFusionSource` při vytváření vloženého dokumentu a `phoneFusion` po jeho načtení. Na PC se používá původní dokument. V telefonní větvi do každého fúzního rámce vstupují styly jen jednou.
- Výšku obsahu určuje scéna a počet ovladačů. Posouvá se dokument uvnitř rámce svisle. Hlavička obsahuje šipku zpět, název a tlačítko Výklad. Režimy a další akce přecházejí na další řádek. Hlavní informace zůstávají u ukazatelů a grafů. Výklad lze otevřít odděleně.
- Vícesloupcové panely se na úzkém displeji řadí pod sebe. Tam, kde byl graf v bočním panelu, dostane vlastní výšku a místo na osy. Rozměry plátna pro kresbu a ukazatel zůstávají vzájemně svázané. Po vložení stylů se vyvolá původní přepočet rozměrů. Přebytečná šířka se neřeší plošným skrytím přetečení.
- Používat původní hodnoty, výpočty a KaTeX. Po otočení mají zůstat poloha ovladače a volba režimu zachované. Prověřit také přechod zpět. U interaktivních prostorových kreslicích ploch zůstává tažení vyhrazeno pohybu kamery, stránku lze posouvat mimo kresbu.

## Výjimky, které je třeba prověřit při dalších sestaveních

- `fu01-reakce` a `fu15-nbi` měří prvotní velikost scény ještě před dokončením načítání. Bez předběžného rozměru někdy vyšlo nulové zvětšení jader nebo skončil první výpočet NBI chybou volání drawImage. V NBI se detail zobrazuje níže, proto má kamera ponechanou celou šířku plátna. Specifické přizpůsobení hledá v sestaveném dokumentu výraz pro šířku kamery. Při změně zdroje ověřit, že kamera nezmenší scénu na levou část.
- `fu13-ohrev` obsahuje dva časové grafy v jediném SVG. Telefon uspořádá původní živé uzly do dvou řad podle pozic nadpisů. Při změně struktury tohoto SVG zkontrolovat dělení křivek, os a popisků a změnit frekvenci záření.
- `fu21-zareni` vykresluje text přímo do plátna. Kratší varianty používá výhradně původní kontext tohoto jednoho plátna na malé šířce. Ověřit české řetězce při změně zdroje a přepnutí z ukázky na pole.
- Udržení, drift a divertor mají pohyblivé popisky. Vyzkoušet mapu pole, detail Lorentzovy síly, celý poloidální řez a přepínání zobrazení. U `fu11-rekonexe` trvá animace mezi dvěma fázemi déle než jednu sekundu. Hodnotit vybranou fázi až po doběhnutí.

## Rozsah zkoušek

Místní průchody v bezokenním Chromu s emulací dotyku a měřítkem snímků 1 proběhly přes Playwright. Šířka dokumentu rámce se porovnávala s jeho skutečnou šířkou. U viditelných prvků se kontrolovaly hranice, vnitřní přesahy a rozměry pláten. Snímky výřezu ukázaly i chyby, které samotná šířka nezachytí, například překrytí legend nebo nulové zvětšení. Vývojové testy používají `versions/telefon/prace/fuze/shots.cjs`. Hlavní galerie se vytváří centrálně podle zdejšího README.

| Rozměr v CSS px | Pokrytí | Výsledek dosavadních zkoušek |
|---|---|---|
| 360 × 800 a 390 × 844 | 20 karet a 5 alternativních adres | V hlavním zobrazení žádné vodorovné přetečení dokumentu. Na 20 kartách se emulovaným dotykem změnilo 18 posuvníků, režim galerie a fáze rekonekce. |
| 412 × 915 | 20 karet a 5 alternativních adres | Otevření hlavní obrazovky i Výkladu. Hlavní dokumenty bez přesahů. U výkladu Magnetické udržení původně naměřeno 458 px obsahu na 398 px šířky dialogu. Ve společných stylech poté doplněno zalamování výčtů. |
| 844 × 390 | 20 karet a 5 alternativních adres | Samostatné otevření na šířku bez přesahu dokumentu. |
| 390 × 844 → 844 × 390 → 390 × 844 | 6 karet | Změněný stav se udržel u reakce, galerie, divertoru, rekonekce, vlnového ohřevu a ohřevu NBI. |

Ověřené katalogové adresy jsou `fu07-plazma`, `fu17-rozptyl`, `fu15-vodivost`, `fu01-reakce`, `fu12-lawson`, `fu14-milniky`, `fu03-drift`, `fu04-udrzeni`, `fu09-princip`, `fu06-divertor`, `fu19-tvar`, `fu20-rezonance`, `fu11-rekonexe`, `fu18-injektor`, `fu15-nbi`, `fu13-ohrev`, `fu16-eccd`, `fu10-compass`, `fu02-galerie` a `fu21-zareni`. Alternativní adresy jsou `fu08-ostrovy`, `fu05-rovnovaha`, `fu02-jadra`, `fu03-atomy` a `fu04-castice`.

## Druhý průchod

1. Oba výčty u `fu04-udrzeni` byly po rozšíření pravidla na dva druhy oddělovačů ověřeny v dialogu při 412 × 915. Šířka obsahu i prostoru je 398 px. Při dalších úpravách tento odstavec znovu vyzkoušejte i na nejmenší šířce.
2. Navrhnout čitelnější detaily pro schéma celé elektrárny `fu14-milniky`, popisky injektoru `fu18-injektor`, souhrn elektronových skupin `fu16-eccd` a legendu vlny `fu13-ohrev`. Při zachování celistvosti technického obrázku jsou některé nápisy v portrétu stále drobné.
3. Samostatně vyzkoušet pokročilé režimy Lawsonova kritéria, všechny úlohy tvarování, dynamické stavy rekonekce, doplňková nastavení a více kombinací ovladačů. Ve videu COMPASS-U neposuzovat vykreslení podle prvního časového okamžiku, který může být černý. Ověřit po posunu přehrávání.
4. Zopakovat na reálném telefonu, především otáčení prostorových scén, ovládání videa a možnosti zařízení s omezeným výkonem WebGL. První průchod zahrnul emulaci, nikoli fyzický hardware.
