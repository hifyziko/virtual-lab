# NBI – injektor neutrálního svazku

Sleduj vznik záporného iontu, jeho urychlení a neutralizaci. Porovnej dráhy svazku s plynem a bez něj.

ID `fu18-injektor` · skupina `fusion`

Odborná kontrola implementace v samostatné poznámce zatím neevidována.

## Výukový pokus

- Tlačítkem „Krok na další děj“ projdi očíslované kroky od výboje ve zdroji až po pohyb deuteronu v plazmatu.
- Vypni plyn v neutralizátoru a sleduj místo dopadu částice.

## Princip a omezení podle výkladu

- Záporný iont zrychluje směrem k vyššímu elektrickému potenciálu.
- Po ztrátě přidaného elektronu neutrální atom pokračuje z injektoru do tokamaku. Zbylé ionty jsou odkloněny na terče iontové pasti.

## Vztah ve výkladu

\Delta E_{\mathrm k}=eU

## Odborný podklad

S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.2, s. 181–186.

## Místa s odkazem na ID

- tools/module-guide-data.js
- tools/particle-library-navigation.js
- tools/telefon/druhy.cjs
- tools/telefon/galerie.cjs
- tools/telefon/porovnani.cjs
- tools/telefon/telefon-fuze.js
- versions/vyvoj/m_files/Web/graphics-standard.js
- versions/vyvoj/m_files/fusion/injector/index.html

## Stránka aparatury

- versions/vyvoj/m_files/fusion/injector/index.html

## Lokální závislosti přidružených stránek

- versions/vyvoj/m_files/fusion/equilibrium/cad-parameters.js
- versions/vyvoj/m_files/fusion/equilibrium/cad.js
- versions/vyvoj/m_files/fusion/injector/app.js
- versions/vyvoj/m_files/fusion/injector/model.js
- versions/vyvoj/m_files/fusion/injector/scene.js
- versions/vyvoj/m_files/fusion/injector/source-detail.js
- versions/vyvoj/m_files/fusion/injector/style.css
- versions/vyvoj/m_files/fusion/navigation/page.js
- versions/vyvoj/m_files/fusion/navigation/style.css
- versions/vyvoj/m_files/fusion/particles/style.js

## Testy odkazující na ID

- tools/test-conductivity.cjs
- tools/test-fusion-navigation.cjs
- tools/test-plasma.cjs

Přítomnost testu nedokládá výsledek jeho posledního běhu.

## Návaznosti

- fu15-nbi
- fu07-plazma

## Sazba ve zdrojové stránce

- $\mathrm D_2$
- $\mathrm D^-$
- $\mathrm D^0$
- $\mathrm D^+$
- $E_{\mathrm k}\;(\mathrm{keV})$
- $E_\varphi$
- $\mathbf B$
- $q=-e$
- $\Delta\varphi=U$
- $\Delta E_{\mathrm k}=-q\Delta\varphi=eU$
- $e$
- $U$
- $\mathbf E$
- $v=\sqrt{2E_{\mathrm k}/m_{\mathrm D}}$
- $m_{\mathrm D}$
- $1\,\mathrm{MV}$
- $1\,\mathrm{MeV}$
- $\mathrm D^-+\mathrm D_2\rightarrow\mathrm D^0+\mathrm D_2+\mathrm e^-$
- $\mathbf F$
- $\mathbf v$

## Statická nastavení vstupů

- `id="voltage" type="range" min="200" max="1000" step="50" value="1000"`
- `id="gas" type="checkbox"`
- `id="cameraZoom" type="range" min="0.26" max="3" step="0.01" value="1"`
- `id="cameraAuto" type="checkbox"`
- `id="seek" type="range" min="0" max="1" step="0.0001" value="0"`
- `id="sound" type="checkbox"`

## Odkazy stránky

- https://indico.triumf.ca/event/405/contributions/4702/attachments/3396/4455/icis2023_emanuele_sartori_cleaned_.pdf#page=27
- https://www.ipp.mpg.de/4115526/elise
- https://www.igi.cnr.it/en/discover-mitica-in-detail/
- https://www.igi.cnr.it/en/research/negative-ion-neutral-beam-injection/mitica/components-of-mitica/
- https://www.iter.org/machine/supporting-systems/external-heating-systems

## Implementační symboly připojených modelů

- versions/vyvoj/m_files/fusion/injector/model.js — cueIndex, advance, energy, deflection, sample

## Registrace a integrace nativního pokusu

V evidenci nedoloženo.

## Výuková videa

V evidenci nedoloženo.

## Podrobný výklad ze společného dialogu stránky

- Spusť přehrávání nebo použij tlačítko „Krok na další děj“. Výchozí obraz odpovídá prvnímu bodu a každé stisknutí posune pokus o jeden bod dál. Posuvníkem se můžeš vrátit před srážku. Kroužek v řezu a bod v grafu označují tutéž částici.
- Na začátku uvidíš schematický prostorový model injektoru na podpěrách. Horní pohled ukazuje celé zařízení, v dolním pohledu přiletíš od celku přímo k čelu RF zdroje. Jantarové smyčky ukazují prostorový tvar elektrického pole už během přiblížení. Po přiblížení se díváš podél osy cívky. Elektrony opisují oblouky, slábnoucí konec stopy ukazuje starší polohy. Po uvolnění elektronu krátce uvidíš šipky místního pole a elektrické síly. Pak se kamera plynule otočí přímo do bočního pohledu. Srážku i další let částice sleduj v podélném řezu. Na RF zdroji opět vystoupí celé šroubovicové vinutí solenoidu. Kolečkem nebo posuvníkem změníš přiblížení, tažením posuneš pohled. Při přehrávání se automatická kamera plynule vrátí ke sledování, když částice míří k okraji záběru. Při pauze a krokování zůstává ruční pohled na místě. Sledování můžeš kdykoli obnovit volbou „Automatická kamera“.
- Střídavý proud v cívce mění magnetický tok průřezem driveru. Indukované elektrické pole má obvodovou složku  $E_\varphi$ . V čelním pohledu vidíš čárkované siločáry jako kružnice kolem osy cívky. Jantarové trojúhelníky ukazují okamžitý směr pole. U sledovaného elektronu porovnej místní pole E s modrou značkou elektrické síly Fₑ. Tyto směry jsou opačné. Trojúhelníky mění směr každou půlperiodu. Na vnější čárkované kružnici sleduj světlemodrý elektron. Po obratu pole ještě pokračuje původním směrem, zpomaluje a teprve po zastavení se vrací po oblouku.
- Modrá stopa ukazuje, kudy elektron proletěl. Pole ho podle směru letu střídavě urychluje a brzdí. Elektrony se při srážkách rozptylují a prolétají různě silným polem. V průměru přijímají energii, kterou mohou při nepružné srážce předat plynu. Zakřivení stop je pro názornost zvýrazněné. Se zapnutou volbou „Zvuk“ uslyšíš při interakcích částic krátké ruchy.
- Vypni plyn a sleduj místo dopadu. Potom plyn zapni a porovnej energii a dráhy částic v iontové pasti. Nakonec sniž napětí na polovinu. Jak se změní konečná energie a rychlost?
- První volné elektrony může v plynu uvolnit například přirozené ionizující záření. V hořícím výboji další elektrony uvolňují srážky s dostatečně rychlými elektrony.
- Proč cívkou protéká střídavý proud? Mění magnetický tok, a tím v plynu indukuje elektrické pole. Při stálém proudu by se tok neměnil. Síla na záporný elektron míří proti poli. Má-li síla směr pohybu elektronu, elektron zrychluje. Míří-li proti pohybu, zpomaluje. Během periody může elektron získanou energii poli zase vrátit. Srážky mění směr jeho pohybu a přerušují pravidelné kmitání. Elektrony tak mohou v průměru čerpat energii z pole. Při nepružné srážce elektron předá část energie plynu. V animaci jedna srážka rozštěpí molekulu a další ionizuje jeden ze vzniklých atomů.
- Atom na povrchu plazmové mřížky s cesiem získá další elektron. Slabá vazba tohoto elektronu umožní účinnou neutralizaci i u rychlého svazku. Volné elektrony při extrakci odklání místní magnetické pole  $\mathbf B$ .
- Pro náboj  $q=-e$  a vzestup potenciálu o  $\Delta\varphi=U$  platí  $\Delta E_{\mathrm k}=-q\Delta\varphi=eU$ . Zde  $e$  je elementární náboj a  $U$  je nastavené napětí mezi zdrojem a uzemněným výstupem. Elektrické pole  $\mathbf E$  směřuje k nižšímu potenciálu, síla na záporný iont proti němu. Rychlost určuje  $v=\sqrt{2E_{\mathrm k}/m_{\mathrm D}}$ , kde  $m_{\mathrm D}$  je hmotnost deuteronu. Pro jmenovité napětí  $1\,\mathrm{MV}$  získá částice přibližně  $1\,\mathrm{MeV}$ .
- V plynu může proběhnout  $\mathrm D^-+\mathrm D_2\rightarrow\mathrm D^0+\mathrm D_2+\mathrm e^-$ . Rychlý atom si zachová téměř všechnu kinetickou energii. Část svazku zůstává záporná a část ztratí oba elektrony. Příčné elektrické pole před terči iontové pasti rozdělí ionty podle znaménka. Do tokamaku pokračují neutrální atomy. Po další ionizaci v plazmatu vzniká rychlý deuteron. Jeho pohyb napříč magnetickým polem se stáčí a složka rychlosti podél pole zůstává zachována v místním přiblížení homogenního pole.
- Graf ukazuje kinetickou energii získanou při urychlení. Pohyblivé body v elektronových oblacích pomáhají spočítat elektrony. Plynulé přemístění značky z kovu znázorňuje kvantový přenos elektronu do vázaného stavu atomu. Uvolnění elektronu fotonem a rozptyl dvou elektronů jsou názorné příklady v tomto modelu. Dráhy ve výřezu znázorňují směry pohybu a změny náboje. Časy, dráhy a rozměry v tomto výřezu mají názorné měřítko. Počáteční tepelný pohyb, malé změny energie při odtržení elektronů a ztráty při vedení svazku zanedbáváme. Pro názornost připadá jedno procento napětí na extrakční mezeru a zbytek na pět stejných urychlovacích stupňů. Po dopadu graf ukazuje nulovou zbývající energii částice. Vypnutí plynu představuje ideálně vyčerpanou komoru. Vedlejší dráhy znázorňují možné nábojové stavy, jejich počet neudává výtěžnost. Délky úseků, rozměry částic, gyrace a časy jednotlivých dějů jsou pro výuku zvětšené nebo zkrácené. Ve vztazích značí  $\mathbf F$  sílu,  $\mathbf v$  rychlost a index „kov“ elektron pocházející z povrchu. Síla na volný elektron je opačná ke směru elektrického pole. Po ionizaci v plazmatu působí na deuteron magnetická část Lorentzovy síly kolmo k rychlosti i k magnetickému poli. Místo ionizace v tokamaku je zvoleno pro názorný průlet. V navazujícím výpočtu ohřevu začíná nový pokus s referenční energií  $1\,\mathrm{MeV}$ .
- E. Sartori a kol., ICIS 2023, snímek 27 – směr indukovaného pole v RF driveru
- S. Entler, V. Kindl, Jaderná fúze a fúzní elektrárny, kap. 9.2, s. 181–186, zejména obr. 9.2, 9.4 a 9.5.
- IPP – zdroj ELISE · Consorzio RFX – vysokofrekvenční zdroj MITICA · Consorzio RFX – součásti MITICA · ITER – ohřev neutrálními svazky

Další zásady a stav odborného ověření viz docs/LITERATURA-MODULY.md.
