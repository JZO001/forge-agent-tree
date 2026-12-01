# Znalostní báze

> **Nové ve 0.2.0.** Čtyři skilly a stránka v panelu zakládají, kontrolují, rozvíjejí a optimalizují instrukce, které Claude Code načítá do každé relace projektu. Běží, jen když je spustíte, nebo když zapnete jednu ze dvou voleb, které jsou ve výchozím stavu vypnuté. Části, které ještě nejsou postavené, jsou uvedeny v [Co zatím neumí](#co-zatím-neumí).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: znalostní báze, 1 minuta 19 sekund"></a><br>Video o délce 1:19 s anglickým komentářem.</p>

Claude Code načítá instrukční soubor projektu do každé relace. Je to `CLAUDE.md` spolu se všemi soubory, které importuje. Každý univerzální subagent i každý agent workflow ho načítá znovu. Takový soubor má sklon růst, až je většina z něj o jiných úkolech, než je ten právě řešený.

Znalostní báze ho udržuje malý. Má dvě části:
- **jádro**, které potřebuje každý úkol;
- **soubory témat**, které úkol čte, jen když je potřebuje.

Jádro obsahuje **mapu**, která jmenuje úkoly, jež musejí každý soubor tématu přečíst.

Metoda za tím, měření a jejich cena jsou v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#optimalizace-znalostní-báze).

## Obsah

- [Uspořádání](#uspořádání)
- [Proč držet jádro malé](#proč-držet-jádro-malé)
- [První kroky](#první-kroky)
- [Skilly](#skilly)
  - [forge-kb-init: založení](#forge-kb-init-založení)
  - [forge-kb-check: je v pořádku?](#forge-kb-check-je-v-pořádku)
  - [forge-kb-learn: udržení při růstu](#forge-kb-learn-udržení-při-růstu)
  - [forge-kb-optimize: rozdělit, kde se to vyplatí, a uklidit](#forge-kb-optimize-rozdělit-kde-se-to-vyplatí-a-uklidit)
- [Důkazy pro pravidla](#důkazy-pro-pravidla)
- [Dvě nastavení zásad](#dvě-nastavení-zásad)
- [Stránka v panelu](#stránka-v-panelu)
- [Bezpečnost](#bezpečnost)
- [Požadavky](#požadavky)
- [Cena a data](#cena-a-data)
- [Co zatím neumí](#co-zatím-neumí)

## Uspořádání

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Jádrem je `AGENTS.md`** a `CLAUDE.md` ho jen importuje, protože `AGENTS.md` čtou i jiné nástroje pro kódování.
- **Mapa je to, co to celé uvádí do chodu.** Každý řádek jmenuje soubor tématu a úkoly, které ho musejí přečíst jako první, například „zásah do platebního toku nebo vratka“. Pojmenujte úkoly a téma, ne jen soubory: v našich zkouškách spouštěč, který jmenoval jen soubory, nezabral u úkolu, který byl o jejich tématu.
- **„Vždy“** obsahuje několik jednořádkových pravidel, která musí dodržet každý úkol, každé s odkazem na soubor s podrobnostmi. Sem patří pravidlo, jehož porušení je drahé a které prochází tématy. Takový řádek zabral, i když soubor tématu nebyl otevřen.
- **Sdílejte ji.** Commitněte `CLAUDE.md`, `AGENTS.md` a `AI/`, aby všichni, kdo na projektu pracují, dostali stejné instrukce. Mimo správu verzí zůstává jen `AI/.kb/`. To init nastaví, pokud nechcete jinak.

## Proč držet jádro malé

- **Každý řádek jádra se platí znovu a znovu.**
  - Když začne relace či agent nebo vyprší cache promptů, jádro se zapíše do cache. Claude Code používá jednohodinovou životnost cache a zápis do ní stojí dvojnásobek ceny vstupu.
  - Při každém dalším požadavku se jádro čte z cache za malý zlomek ceny vstupu.
- **Zisk je největší tam, kde mnoho kontextů začíná za studena:** subagenti, agenti workflow, běhy bez rozhraní, vypršelá cache. V dlouhé konverzaci se jádro čte z cache, což je levné, takže tam je úspora malá. Každá relace přesto získá místo ve svém kontextu.
- **I čtení souborů témat něco stojí.** Soubor tématu, který úkol přečte, zůstává v jeho kontextu a čtení může vyžadovat další kola. Dělení se vyplatí, jen když jsou spouštěče přesné. Když každý úkol čte každý soubor tématu, nic se neušetří.
- **Žádné sliby.**
  - Neslibujeme lepší odpovědi.
  - U předplatného nemůžeme říct, o kolik pomaleji se čerpají limity využití.

## První kroky

1. **Nainstalujte mod** (viz [README](README.cs.md#instalace)). Skilly jsou jeho součástí.
2. **Otevřete stránku.** Ve složce projektu otevřete panel a stiskněte `t` (stránka optimalizací). Dokud není znalostní báze nastavena, její řádek říká `nenastaveno · ← začněte zde ▸`. Stiskněte ho.
   - Nebo napište `/forge-agent-tree:forge-kb-init`: Claude Code uvádí skilly pod názvem pluginu.
3. **Postupujte podle bloku `První kroky`.** Číslují kroky a označí ten, který je na řadě: krok pulzuje a výzva vedle něj to říká (`← začněte zde`). Kontrola, Učení a Optimalizace se otevřou, až Init zapíše rámec: jádro se zásadami. Počítá se i jádro bez pravidla učení; stránka pak říká, že se Claude učí jen na požádání.
4. **Stiskněte `► Init`.**
   - Projde projekt a v jedné zprávě položí pár otázek. Každou lze přeskočit a „výchozí hodnoty“ jsou také odpověď.
   - Pak navrhne soubory: jejich strom, účel a spouštěč každého souboru a koncept jádra. Zatím nic nezapíše.
5. **Schvalte.** Přečtěte si návrh a stiskněte `► zapsat` (pulzuje, `← až Claude navrhne`), nebo spusťte skill znovu se `write`.
   - `► zapsat` se objeví, jakmile skončí kolo initu, i po jeho otázkách: stránka nepozná otázky od návrhu. Stiskněte ho, až Claude soubory navrhne.
   - Pokud `write` nic nezapsal, `► zapsat` se jednou vrátí, pro případ, že Claude místo toho navrhl. Druhý `write`, který nic nezapíše, znamená, že nebylo co zapsat, a tlačítko se už nevrátí.
   - Proč druhý stisk: oprávnění skillu trvají jen po kolo, v němž byl spuštěn.
   - Funguje i prosté „ano“, ale pak se vás Claude Code před každým zápisem ptá na povolení.
6. **Od té chvíle** se ukazuje celá stránka:
   - `► rychlá` pulzuje s `← další: první verdikt` až do první kontroly. Zkontroluje znalostní bázi a vydá verdikt;
   - učení ji udržuje aktuální (viz [níže](#forge-kb-learn-udržení-při-růstu)).

## Skilly

Každý skill běží jako obyčejné kolo vaší relace, na jejím modelu, jako byste ho napsali. Tlačítka panelu ho napíšou za vás. Zatímco je Claude zaneprázdněn, Claude Code běh zařadí do fronty do konce kola.

### forge-kb-init: založení

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Znalostní báze nepřidává shrnutí kódu: kód popisuje sám sebe a kopie se od něj odchyluje. Init zapíše tři věci:
1. **Rámec:**
   - jádro s mapou, pravidla jeho udržování a pravidlo učení;
   - `CLAUDE.md`, který jádro jen importuje;
   - zásady;
   - soubory témat pro oblasti projektu.
2. **Co vědí jen lidé:** k čemu projekt slouží, rozhodnutí a proč, a co nedělat. Pochází z vašich odpovědí, nikdy z odhadu.
3. **Minimální mapa projektu:** jen to, co se zjišťuje pomalu. Tedy jak projekt sestavit, otestovat a spustit, jeho vstupní body a krátká tabulka nejvyšších složek.

**Kroky:**
1. **Průzkum.** Čte, co Claude Code načítá, soubory témat, zásady, instrukční soubory jiných nástrojů, manifesty, CI, dokumenty a složky a velikost a stáří historie.
2. **Rozhovor**, každou otázku lze přeskočit:
   - k čemu projekt slouží a pro koho;
   - jazyk, kterým s vámi mluvit (výchozí je ten, v němž píšete), a jazyk znalostní báze (výchozí je angličtina);
   - dosavadní rozhodnutí, co se nesmí dělat a co se nebude stavět;
   - způsob práce;
   - konvence, které kód neukazuje;
   - zda držet znalostní bázi mimo správu verzí (výchozí je ne);
   - režim učení (výchozí je, že zapisuje sám).
3. **Návrh** a zastavení, dokud ho neschválíte.
4. **Zápis**: nejdřív záloha, pak soubory, pak hlídač (viz [Bezpečnost](#bezpečnost)).

**U projektu, který už instrukce má:**
- **Nikdy nepřepisuje.** Co přidá, jde vedle stávajícího textu a hlídač ověří, že každý řádek, který tam byl, tam stále je. Řádek se také mohl přesunout do jiného souboru.
- **`CLAUDE.md` s obsahem** má svůj text přesunutý doslova do `AGENTS.md` a stane se importem.
- **Stávající `AGENTS.md` nebo zásady zůstanou.** Navrhnou se jen části rámce, které jim chybí, jejich vlastním hlasem.
- **Instrukční soubory jiných nástrojů** (Copilot, Cursor, Gemini) se čtou: jejich pravidla projektu se navrhnou do jádra, s uvedením zdroje. Žádný se nemaže.
- **Nedělí ani neuklízí.** Navrhne kontrolu, která řekne, zda je jedno či druhé potřeba.

**V jiném jazyce** se každý soubor píše v tom jazyce, s jednou výjimkou: řádek zásad s limity velikosti zůstává v angličtině, protože ho nástroje čtou.

### forge-kb-check: je v pořádku?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Zkontroluje jádro a soubory témat a vydá verdikt.

**Co kontroluje:**
- **Počítá skript,** přesně a zdarma:
  - velikosti, podle limitů velikosti projektu;
  - opakování, slovo od slova;
  - mrtvé odkazy na soubory a cesty, které neexistují, a na sekci pouze podle jejího názvu (`see "Sounds"`), když ta sekce stojí v jiném souboru, jak to dělení zanechává;
  - zda je `AI/.kb/` ignorována správou verzí;
  - co se změnilo od zaznamenání znalostní báze, například nová sekce přidaná na konec jádra.
- **Posuzuje model:**
  - opakování jinými slovy;
  - zastaralý text;
  - rozpory;
  - které části jádra patří jen k jednomu tématu: podíl jádra, který by šel rozdělit.
- **S `thorough`** navíc ověří až 10 tvrzení vůči kódu.

**Jen čte.** Zapíše svou zprávu a nic jiného, pod `AI/.kb/`: `check-<time>.md` s `.json` vedle a `check-latest.json` pro panel.

**Verdikty:**

| Verdikt | Kdy | Co dělat |
|---|---|---|
| ▲ **Rozdělit** | Jádro je nad limitem velikosti a polovinu či víc by šlo rozdělit. Tento verdikt předchází ostatním. | Spusťte [optimalizátor](#forge-kb-optimize-rozdělit-kde-se-to-vyplatí-a-uklidit): nejdřív odhadne bilanci a text přesune doslova, jen kde se to vyplatí. |
| ▲ **Rozdělit dál** | Totéž, kde už soubory témat existují. | Totéž. |
| ✓ **Nechat být** | Jádro je v limitu velikosti, s nejvýše 5 nálezy opakování či zastaralosti a bez chyby. | Nic. Zpráva nálezy uvádí, chcete-li je opravit. |
| ✓ **Nechat být, nad limitem** | Totéž, ale jádro je nad limitem. | Zvyšte limit velikosti jádra na hodnotu, kterou zpráva navrhuje: velikost jádra plus desetina, zaokrouhleno nahoru na 5 KB. Použijte řádek stránky `Limit velikosti jádra`, nebo upravte řádek zásad. |
| ▲ **Uklidit ručně** | Více než 5 nálezů, nebo chyba, ale celkem nejvýše 10. | Opravte uvedené nálezy (každý má `file:line`), nebo požádejte Claude, aby je opravil. |
| ▲ **Uklidit** | Celkem více než 10. | Spusťte optimalizátor s `tidy`: ke každému nálezu navrhne úpravu a ty, které ponecháte, použije. |

- **Chyba se počítá bez ohledu na velikost:** mrtvý odkaz, rozpor nebo tvrzení, kterému kód odporuje.
- **Poslední čtyři verdikty platí,** když je jádro v limitu velikosti, nebo nad ním, ale s méně než polovinou k dělení.
- **Prahy** (5, 10 a polovina) jsou odhadnuté hodnoty. Byly nastaveny na hrstce projektů a platí stejně pro každý projekt.

**Co nechává mimo verdikt** (nové ve 0.2.1):
- **Nadpisy a hlavičkový řádek rozděleného souboru** se nepočítají jako opakování: dělení nechává nadpis přesunuté sekce na jejím starém místě záměrně.
- **Nález ponechaný záměrně:** nález, který úklid optimalizátoru ponechal, jak je, i s důvodem, se zaznamená do `AI/.kb/kept.json`. Zpráva ho uvádí pod „Kept on purpose“ a verdikt ho vynechává, dokud se jeho text nezmění. Verdikt se tak ustálí po jednom úklidu.
- **Odkaz přes staré místo přesunuté sekce** tam stále vede díky ukazateli ponechanému na jejím místě. Zpráva ho uvádí pro úklid, který ho může nasměrovat na nový soubor.
- **Soubory témat nad svým limitem velikosti** se uvádějí s krokem, který je rozdělí (`plan` optimalizátoru). Soubor, který plán ponechal celý, se uvádí zvlášť, s důvodem.

**Odhadovaná úspora.** Zpráva také odhaduje, co by dělení ušetřilo. Přehraje zaznamenanou interaktivní práci projektu z místních přepisů Claude Code, jako by část jádra, kterou lze dělit, už byla v souborech témat.
- Je to projekce, ne měření, a verdikt na ní nezávisí.
- Projekt bez historie dostane zisk na událost (požadavek z cache, studený start, nový agent) a příkladový den, označené jako takové.

**Čtení souborů témat.** Kde soubory témat existují, zpráva z týchž místních přepisů také počítá, kolik z nejnovějších interaktivních relací (až 30) přečetlo každý soubor tématu. Soubor přečtený alespoň v polovině z nich, když je relací 10, je jmenován: může patřit do jádra. Je to měření, jen se uvádí a verdikt na něm nezávisí. Počítají se jen čtení hlavního vlákna, ne subagentů.

**Dva způsoby počítání:**
- **`skript`** (výchozí): počítá Node. Je přesný a spotřebuje méně tokenů.
- **`model`**: počítá sám model, Node není potřeba. Stojí více tokenů a je méně přesný.
- Kde Node chybí, skill to řekne a nabídne režim modelu. Nikdy se nepřepne sám.

### forge-kb-learn: udržení při růstu

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Laťka.** Záznam se zapíše, jen pokud by to budoucí relace nemohla zjistit z kódu za pět minut a ušetřilo by jí to hodiny. Příkladem je měření, narazená zeď, zamítnutá alternativa (a proč) nebo past. „Nic, co by stálo za uchování“ je platná a častá odpověď.

**Učení probíhá dvěma způsoby:**
1. **Na konci úkolu, podle pravidla učení v jádru,** které init zapíše. Claude se sám ptá, zda úkol naučil něco, co laťku překoná. Pokud ano, zapíše to tam, kam to patří, s důkazy, zaloguje to a svou odpověď zakončí jedním řádkem, co zapsal. V režimu nejdřív navrhne místo toho vypíše kandidáty. Pokud nic laťku nepřekoná, neřekne nic. K tomu není třeba samostatný běh.
2. **Skill, pro záměrnou sklizeň:**
   - této relace od její poslední sklizně, až do posledního zhuštění (co přišlo potom, je ještě v kontextu Claude);
   - nebo minulé relace projektu (`session <id>`).

**Jak skill funguje:**
- **Čte souhrn přepisu relace:** slova obou stran, jeden řádek na každé volání nástroje, první řádky chyby a odpovědi subagentů. Vynechává uvažování a výsledky nástrojů. Dlouhá relace se čte po částech.
- **Nejdřív opravuje, pak přidává.** Co práce prokázala jako chybné či zastaralé, jde první, každá oprava jako samostatný záznam.
- **Každého kandidáta nasměruje:**
  - do jádra, jen to, co formuje každý úkol;
  - do souboru tématu, tam, kde bude čtenář, až to bude potřebovat;
  - do komentáře v kódu;
  - do osobní paměti asistenta, pro to, jak chce jeden člověk pracovat. Ty jen vypíše, nezapisuje je;
  - nebo nikam.

**Dva režimy,** nastavené v zásadách:
- **Zapisuje sám** (výchozí): záznamy zapíše a každý zaloguje do `AI/.kb/learn-log.md`, nejnovější první. Oprava si ponechá starý text v logu.
- **Nejdřív navrhne:** vypíše kandidáty, očíslované, s důkazy, a zastaví se. `► zapsat`, nebo skill se `write 1 3`, zapíše ty, které ponecháte.
- **`propose`** vypisuje vždy napřed, ať je režim jakýkoli.

**Sleduje, co zapsal** (nové ve 0.2.0):
- **Detektor pro pravidlo o příkazu nebo prostředí** (chybějící program, tvar či přepínač, který příkaz potřebuje, cesta, verze), nikdy pro rozhodnutí o návrhu. Viz [Důkazy pro pravidla](#důkazy-pro-pravidla).
- **Nikdy nepřidá zpět, co jste odstranili.** Když záznam, o kterém log říká, že ho přidal, ze znalostní báze zmizel a optimalizátor ho nepřesunul ani nepřepsal, učení ho bere jako odstraněný vámi a znovu ho nepřidá.

**Co nikdy nedělá:**
- **Nikdy neodstraní ani nezvrátí rozhodnutí člověka,** například pravidlo, které jste stanovili, nebo „nebudeme dělat“. Místo toho rozhodnutí vypíše pro vás.
- **Nikdy nedělá commit.**

### forge-kb-optimize: rozdělit, kde se to vyplatí, a uklidit

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Dělá dvě věci a zapisuje, jen po vašem schválení:
1. **Rozdělení:** přesune z jádra do souborů témat, doslova, co potřebují jen některé úkoly, kde se bilance vyplatí. Rozdělí také soubory témat, které jsou nad svým limitem velikosti.
2. **Úklid:** opraví, co kontrola našla (opakování, zastaralý text, mrtvé odkazy), nebo, na požádání, projde každý řádek.

**Proč nejdřív odhaduje.** Přesun textu z jádra ušetří jeho tokeny při každém požadavku relace, která ho nečte. Relace, která ho čte, zaplatí tokeny souboru zpět a každé čtení si vyžádá další kola, z nichž každé znovu čte celý kontext. V našich zkouškách dělení u jednoho projektu ušetřilo 20 % a u jiného stálo o 15 % víc: tam z jádra odešlo málo a většina úkolů nové soubory četla zpět jeden po druhém. Optimalizátor proto před jakýmkoli návrhem odhadne bilanci a nenavrhne nic, když se nevyplatí.

**`plan`** (výchozí) jen čte:
1. **Vzorek vlastních úloh projektu:** nejnovějších 30 požadavků z místních přepisů Claude Code projektu (první skutečný požadavek relace a každý po `/clear` nebo dlouhé pauze). Když je jich méně než 10, model sám napíše 15 typických úloh a zpráva to říká.
2. **Průchod modelu:** cíl pro každý blok jádra (zůstane, nový soubor tématu, stávající), název a spouštěč každého nového souboru a pro každou úlohu vzorku soubory, které by četla. Úloha, jejíž text neříká, o čem je (souhlas, „pokračuj“), se označí jako nejasná a vyřadí.
3. **Pravidla, skriptem:**
   - soubor, který by četla polovina úloh či víc, zůstane v jádru;
   - dva soubory čtené společně alespoň 70 % úloh, které čtou kterýkoli z nich, přičemž jeden je pod 3 KB, se stanou jedním;
   - soubor pod 2 KB se připojí k souboru, s nímž se čte nejčastěji, nebo zůstane v jádru;
   - započítá se i řádek každého nového souboru v mapě: načítá se do každé relace.
4. **Bilance:** pro každý nový soubor jeho tokeny při každém požadavku relace, která ho nečte, proti 4 dalším kolům kontextu relace tam, kde se čte. Délka relace a kontext jsou mediány projektu z jeho přepisů; při méně než 3 zaznamenaných relacích výchozí hodnoty (40 požadavků, kontext 80k tokenů) a zpráva to říká. 4 kola na čtení byla kalibrována na změřených bězích dvou projektů. Kde soubory témat už existují a je zaznamenáno dost relací, použijí se jejich změřené podíly čtení.
5. **Verdikt:** „rozdělit“, když čistá úspora dosáhne 10 % toho, co jádro stojí relaci; jinak „ponechat, jak je“ a, kde je jádro nad limitem velikosti, rada limit zvýšit.

Zpráva (`AI/.kb/optimize-<time>.md`) uvádí jádro před a po, nové soubory s jejich spouštěči a podíly, co zůstává v jádru a proč, a bilanci. Neukazuje text žádné úlohy, jen počty a podíly.

**Soubory témat nad svým limitem velikosti** (nové ve 0.2.1). `plan` bere také každý soubor tématu, který je nad svým limitem velikosti, pokud ho některý plán neponechal celý:
- **Model pracuje z osnovy souboru:** z jeho sekcí, a sekci nad limitem vidí jako její úvodní část a její podsekce. Část čte jen tam, kde nadpis neřekne dost, nikdy celý soubor.
- **Jedna úroveň, žádný strom.** Nový soubor stojí vedle svého rodiče a mapa jádra ho jmenuje v řádku rodiče, s tím, kdy ho číst: „Před dialogem čtěte také `AI/FRONTEND_DIALOGS.md`.“ Nadpis přesunuté sekce zůstane na starém místě a pod ním „Moved word for word to `FRONTEND_DIALOGS.md` on …“, takže staré odkazy tam stále vedou.
- **O tom, co se navrhne, rozhoduje limit velikosti; odhad jen informuje.** Každá položka říká, kolik tokenů za relaci by dělení ušetřilo nebo stálo, v ceně čtení z cache. Soubor tématu se platí, jen když ho úloha čte, takže u velké znalostní báze dělení často ušetří málo a zpráva to říká: „proposed for the size limit“.
- **Místo v jádru.** Každý nový soubor přidá do mapy jádra větu, při každém požadavku. Model se dozví, kolik místa jádru zbývá, a dá přednost několika širším souborům před mnoha úzkými. Zpráva u každé položky uvádí velikost jádra: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Ponecháno celé:** soubor, který se rozdělit nedá (jedna sekce bez podsekce nebo archiv, který žádná úloha nečte), zůstane celý, s důvodem. Dělení, které by soubor nechalo nad limitem, ho buď rozdělí dál, nebo řekne, proč ten soubor zůstává celý. Soubor, jehož dělení vynecháte z čísel, zůstane celý také, na vaše slovo. Každý se zaznamená do `AI/.kb/kept.json` a znovu se nenavrhne, dokud nevyroste o desetinu. Chcete-li ho naplánovat znovu, jmenujte ho: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Zprávy ten příkaz vypisují vedle každého souboru ponechaného celého.

**`write`** je schválení: spusťte skill znovu se `write`, nebo stiskněte `► zapsat`. Chcete-li ponechat jen některé položky, zadejte jejich čísla: `write 2,4` nebo `write 1-5`. Cokoli, co není číslo ani rozsah, se odmítne a nic se nezapíše. Práci dělá skript, bez modelu:
- nejdřív záloha;
- bloky se přesouvají doslova, pod nadpisy, pod nimiž stály; každý nový soubor začíná svým názvem a řádkem, kdy ho číst; mapa dostane jeden řádek na soubor, jen se souborem a jeho spouštěčem;
- každý soubor si ponechá své konce řádků;
- **kontrola řádků:** každý řádek starého jádra musí být v nových souborech slovo od slova. Při chybě či chybě hlídače se zápis vrátí a záloha se obnoví;
- nezapíše nic, pokud se znalostní báze od plánu změnila;
- po dělení souboru tématu vypíše odkazy, které vedou na přesunutou sekci přes její staré místo (příští úklid nabídne je nasměrovat na nový soubor), a soubory mimo znalostní bázi, které rozdělený soubor jmenují, například příkaz nebo agent, ke kontrole ručně.

**`tidy`** vychází z nálezů poslední kontroly. Pokud je kontrola starší než poslední změna znalostní báze, nejdřív si vyžádá kontrolu.
- Model ke každému nálezu navrhne úpravu: přesný starý text, nový text, druh a proč.
- **Nikdy** nevymyslí pravidlo, neoslabí „musí“ ani neodstraní rozhodnutí člověka či řádek „nebudeme dělat“. Rozhodnutí o návrhu zůstává, i kde ho kód provádí. Rozpor se vypíše pro vás, nikdy se nevyřeší. Kde je jednou jeho stranou řádek učení v zásadách, vyřeší ho řádek `Učení` na stránce jedním stiskem.
- **Nález může ponechat, jak je,** s důvodem: například dva záznamy stejné podoby, které zaznamenávají různé věci. `tidy write` ho zaznamená a kontrola ho vynechává, dokud se jeho text nezmění.
- Dostanete očíslovaný seznam. `tidy write`, s čísly k ponechání (žádné: všechna), nebo `► zapsat`, je použije: záloha, každá úprava jen tam, kde její starý text stojí právě jednou, přehrání logu (úpravy použité na starý text musejí dát přesně nový text), hlídač a záznam změn (`AI/.kb/changes-<time>.md`).

**`tidy full`** je pečlivý průchod každým řádkem každého souboru, jen na požádání: jeden subagent na soubor, se stejnými pravidly a ještě jednou kontrolou, že každý starý řádek je buď zachován, nebo vysvětlen úpravou.
- **Kdy se vyplatí:** jen po velké přestavbě, například sloučení mnoha dokumentů, prvním úklidu starého projektu nebo velkém dělení. U ručně udržované znalostní báze přinese málo: v našem měření jednu zmenšil o 0.6 % a jeho hodnotou bylo pár oprav, z nichž jedna byla skutečná chyba, kterou kontrola neviděla.
- **Co stojí:** asi $3–6 za 115 KB znalostní báze, za větší víc. Nad 200 KB se nejdřív zastaví s odhadem a `tidy full go` (nebo `► spustit` na stránce) ho spustí.
- **Na co si dát pozor:** přečtěte si očíslovaný seznam, než ho schválíte. Přepisuje text a o rozporech rozhodujete vy.

**Co nedělá:** nevytváří strom (každý soubor tématu zůstává o jednu úroveň pod mapou jádra), nedělá commit a neběží sám: nespouští ho žádná volba. Celý průchod jen přeformulovává: nic nedělí.

## Důkazy pro pravidla

Pravidlo o příkazu nebo prostředí lze ověřit proti tomu, co dělají vaše relace. Učení takovému pravidlu dá **detektor** a kontrola v relacích počítá, jak často se pravidlo objevilo, obstálo, nebo mu bylo odporováno.

- **Detektor** jmenuje své pravidlo (soubor a první slova pravidla, jak tam stojí) a tři vzory:
  - `scope`, na příkazy: kdy na pravidle záleží (`pytest`);
  - `confirm`, na takový příkaz a jeho výstup: pravidlo obstálo (`python -m pytest` a jeho testy prošly);
  - `contradict`, nepovinný: pravidlo neobstálo, například cesta, před kterou varuje, fungovala. Chyba, která pravidlo naučila, ho potvrzuje, takže nikdy není tím odporujícím.
- **Přijímá se jen na základě důkazu.** Skript učení si detektor ponechá, jen kde jeho `confirm` obstál alespoň ve dvou z nejnovějších relací projektu, a ty relace sám jmenuje. Vzor se musí zkompilovat, zůstat pod 200 znaky a nesmí obsahovat opakovanou skupinu s opakováním uvnitř (která by mohla běžet donekonečna). Detektor, který tyto podmínky nesplní, se vynechá a pravidlo zůstane, jak je napsáno.
- **Přijatý je pevný.** Později se smí změnit jen jeho `contradict`: oprava může jen vzít pravidlo z důkazu, nikdy ho vymyslet. Nový detektor potřebuje nové id.
- **Kontrola ho počítá** skriptem přes nejnovějších 30 interaktivních relací: sekce **Rule evidence** ve své zprávě, tabulka pravidel s tím, v kolika relacích se každé objevilo, obstálo a bylo mu odporováno, a pravidla, která se nikdy neobjevila. Pravidlo, kterému bylo odporováno později, než naposledy obstálo, je nález, od 10 relací: může být zastaralé. Verdikt na tom nezávisí.
- **Panel** to ukazuje pod `Minulá kontrola`: `pravidla  12 sledovaných · ▲ 1 sporná`.
- **Detektory jsou místní,** v `AI/.kb/detectors.json`, vedle stavu ostatních nástrojů. Režim modelu kontroly (bez Node) žádné nepočítá.

## Dvě nastavení zásad

Zásady (`AI/README.md`) patří projektu. Říkají:
- co stojí za zapsání a kam to patří;
- jakou formu záznam má: pravidlo nebo fakt, proč a jak to víme (změřeno, přečteno, nebo odvozeno);
- opravit dřív, než přidáte;
- jak psát.

Dva z jejích řádků jsou nastavení, která nástroje čtou:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Režim učení** je `zapisuje sám` nebo `nejdřív navrhne`.
- **Limity velikosti:**
  - **Výchozí jsou 15 KB pro jádro a 25 KB pro soubor tématu.** Jsou to odhadnuté hodnoty, ne měření.
  - **Dobře uspořádaný velký projekt může potřebovat větší jádro trvale.** Kontrola pak řekne „nechat být, nad limitem“ a navrhne novou hodnotu.
  - **Bez toho řádku platí výchozí hodnoty.** `► Init` řádek přidá vedle stávajícího textu.
- **Jejich změna:**
  - Stránka mění obě nastavení stiskem a zásady nejdřív zazálohuje.
  - Limity velikosti se mění po krocích 5 KB, v rozsahu 5–100 KB pro jádro a 10–100 KB pro soubor tématu.
  - Nebo upravte řádek ručně.
- **Oba řádky se poznají jen v angličtině, tak jak jsou psány výše.** Ve znalostní bázi psané v jiném jazyce zůstávají tyto dva řádky v angličtině.

## Stránka v panelu

`t` otevře stránku optimalizací, řádek pro každý způsob, jak utratit méně tokenů. Její řádek `Znalostní báze` otevře tuto stránku. `h` ukáže nápovědu stránky.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Stránka znalostní báze ve Forge HUD: rychlá kontrola čeká na kolo, běží a verdikt se změní z uklidit ručně na nechat být"></p>

| Řádek | Co ukazuje |
|---|---|
| `Vždy načteno` | Soubory jádra, jejich velikost a odhad jejich tokenů. Pod tím `▲ nad limitem velikosti 15 KB`, když je jádro nad svým limitem. |
| `Soubory témat` | Kolik jich je, kde a jejich velikost. `▲ 1 nad 25 KB`, když je soubor nad svým limitem; soubor, který plán ponechal celý, se nepočítá, dokud nevyroste o desetinu. |
| `Minulá kontrola` | Verdikt s jeho znakem a kdy proběhla. Pod tím odhadovaná úspora, `samočinně · ≈$0.31`, když kontrolu spustil mod sám, a [důkazy pro pravidla](#důkazy-pro-pravidla) (`pravidla  12 sledovaných · ▲ 1 sporná`), kde učení zapsalo detektory. Rozpor pod ním stojí jako `▲ 1 rozpor · rozhodnutí je na vás`; kde je jednou jeho stranou řádek učení v zásadách, další řádek říká, že ho řádek `Učení` vyřeší jedním stiskem. Dokud rozpor trvá, verdikt se nikdy neoznačí jako hotový. |
| `Mezitím změněno` | Soubory upravené od zaznamenání znalostní báze a nové (`+AI/x.md`). `▲ nová sekce na konci: …`, když jádro vyrostlo na svém konci, což není místo pro nové poznatky. |
| `Kontrola  ► rychlá  ► důkladná` | Spustí kontrolu. |
| `Učení  ► hned  ► navrhnout` | Spustí učení. `► hned` zapisuje nebo vypisuje, jak říká režim projektu. Pod tím je poslední záznam logu učení (`naposled: ✓ 3 záznamy`, nebo `naposled: nic se neuložilo`). |
| `► Init` | Spustí init. Vedle něj `✓ rámec je úplný`, nebo co rámci chybí (`chybí: zásady, …`). Jádro bez pravidla učení to říká modře pod ním: Claude se pak učí jen na požádání a `► Init` pravidlo doplní. |
| `► zapsat` | Objeví se, jakmile v této relaci skončil `► Init` nebo `► navrhnout`, a schvaluje, co navrhl. |
| `Optimalizace  ► plán  ► úklid  ► celé` | Spustí optimalizátor: plán, který rozdělí jádro a soubory témat nad jejich limitem, úklid z poslední kontroly, nebo celý průchod, který jen přeformulovává. Pod tím odhad celého průchodu z velikosti znalostní báze a poslední krok (`naposled: ▲ plán: rozdělit · 89.5 KB → 10.3 KB · ≈ +50%`, `naposled: ▲ plán: rozdělit 5 témat do 7 souborů`, `naposled: ✓ zapsané úpravy: 2`, `naposled: ▲ ponechané nálezy ke schválení: 31`, `naposled: není co opravit · 1 rozpor na vás`). Její tlačítka čekají na první kontrolu. |
| `► zapsat`, `► spustit` (Optimalizace) | Schválení, na které čeká poslední krok optimalizátoru: `► zapsat` po plánu, který říká rozdělit, po seznamu úprav nebo po nálezech ponechaných, jak jsou; `► spustit` pro celý průchod, který se zastavil u odhadu. Pulzuje. |
| `Učení  ● zapisuje sám  ○ nejdřív navrhne` | Režim učení. Stisk mění řádek zásad. Ukazuje se, jakmile má projekt zásady. |
| `Limit velikosti jádra  − 15 KB +` | Limit velikosti jádra. Stisk mění řádek zásad. Ztlumený a není tlačítkem, dokud zásady takový řádek nemají. |
| `Limit tematického souboru  − 25 KB +` | Totéž pro soubor tématu. |

- **Stisk tlačítka skillu:**
  - Zatímco Claude pracuje, řádek ukazuje `‖ ve frontě`.
  - Když běh začne, řádek ukazuje spinner, dokud se neobjeví jeho výsledek.
- **Znaky:**
  - co lze stisknout, je azurové;
  - `●` značí používanou hodnotu a `○` jinou hodnotu;
  - `▲` znamená, že něco potřebuje pohled.
- **Pod každým skillem** řádek říká, co dělá se soubory: `jen čte: …` (Kontrola), `zapisuje do AGENTS.md či AI/; ► navrhnout se nejdřív ptá` (Učení), `rozdělí soubory nad limitem či uklidí; ► zapsat` a `► celé: jen formulace · ≈ $… · vyplatí se zřídka` (Optimalizace), `navrhne, zapíše po ► zapsat; nikdy nepřepisuje` (Init).
- **Co pulzuje**, vždy jen jedno: `► zapsat` či `► spustit` optimalizátoru, dokud jeho poslední krok čeká na vás; jinak `► plán` u verdiktu „rozdělit“, `► úklid` u „uklidit“ (pokud nezbývají jen rozpory, které můžete vyřešit jen vy), pak `► plán`, kde je soubor tématu nad svým limitem velikosti. Jakmile optimalizátor na kontrolu odpověděl, odpočívá až do další kontroly. Zatímco Claude pracuje, nic nepulzuje: stisk by jen čekal ve frontě. `► celé` nikdy nepulzuje: vyplatí se zřídka.
- **Dokud není znalostní báze nastavena** (jádro se zásadami), na místě skillů stojí blok `První kroky`:
  - číslované kroky: `► Init`, pak Kontrola, Učení a Optimalizace, ztlumené a označené `po Init`, bez tlačítka, dokud init nezapsal rámec;
  - krok, který je na řadě, pulzuje a výzva slovy vedle něj to říká: `← začněte zde` vedle `► Init`, pak `← až Claude navrhne` vedle `► zapsat`;
  - pod `► Init`, co rámci chybí (`chybí: …`); projekt bez jakékoli znalostní báze říká nad blokem „Do každé relace se zatím nic nenačítá.“;
  - režim učení a limity velikosti se objeví, jakmile init zapsal zásady.
  - Napsaný ručně, každý skill stále běží: blok jen vede.
  - Jakmile je rámec nastaven, stránka se ukazuje celá a `► rychlá` pulzuje s `← další: první verdikt` až do první kontroly.
  - Při vypnuté volbě Pohyb nic nepulzuje; výzvy zůstávají.

**Její volby** stojí na dně stránky. Jsou také v `/config`, jako „Znalostní báze: …“.

| Volba | Výchozí | |
|---|---|---|
| Kontrola přes | `skript` | Jak kontrola počítá, když ji spustí tlačítko: `skript` (Node; přesně, méně tokenů) nebo `model` (bez Node; více tokenů, méně přesně). `vyp.` neukazuje na stránce živá čísla, jen ta z poslední zprávy, a nespouští žádnou automatiku. |
| Automatika | zap. | Znovu spočítá čísla stránky jednou při startu relace, po kole, které upravilo soubor znalostní báze, a podle časovače. Potíž dá žlutou `▲` vedle `t`. Jen čte soubory a nestojí žádné tokeny. |
| Časovač | 10 minut | Se zapnutou automatikou počítá i každých tolik minut (0, 5, 10 nebo 30), aby se ukázala i úprava v jiném editoru. |
| Autokontrola | vyp. | Se zapnutou automatikou mod, když najde novou potíž, sám spustí `► rychlá`. Dělá to jednou pro každý stav znalostní báze, když je Claude nečinný. **Stojí tokeny**: asi $0.2–0.6 na Claude Opus 5.5 za ceny API. |
| Autoučení | vyp. | Po zhuštění konverzace mod na konci kola spustí učení, jednou za zhuštění. **Stojí tokeny.** Když je vypnuto, `▲` po zhuštění říká, že by učení mohlo stát za spuštění. |

## Bezpečnost

- **Záloha před každým zápisem.** Init, učení, optimalizátor i dvě nastavení stránky nejdřív zazálohují soubory, které změní, do `AI/.kb/backup-<time>/`. Instrukční soubory bývají necommitnuté nebo ignorované, takže na git se při jejich obnově spolehnout nelze. Běh, který nic nezměnil, svou zálohu odstraní.
- **Hlídač po každém zápisu.** Init a učení porovnají řádky souborů před a po.
  - **U initu jsou chybou:**
    - odstraněný nebo nahrazený řádek (řádek přesunutý do jiného souboru je v pořádku);
    - zástupný text ponechaný v textu;
    - soubor tématu chybějící v mapě;
    - rámec s chybějící částí.
  - **U učení jsou chybou:**
    - odstraněné rozhodnutí člověka;
    - soubor tématu bez řádku v mapě.
  - **Oprava je dovolena** a uvede se pro log.
  - **Dělení optimalizátoru** se drží jako init (řádek se smí přesunout, nikdy zmizet) a jeho úklid jako učení. Při chybě zápis sám vrátí.
  - **Co se stane při chybě:** skill ji opraví ze zálohy a spustí hlídač znovu.
- **Úzká oprávnění.** Každý skill smí zapisovat jen tyto soubory:
  - kontrola: `AI/.kb/`;
  - init a učení: `CLAUDE.md`, `AGENTS.md` a `AI/`;
  - a init také `.gitignore`;
  - optimalizátor: `AI/.kb/` (jeho odpovědi); jeho skript mění znalostní bázi jen v kroku `write`, o který jste požádali.
  - Nic jiného není předem schváleno: platí pro to obvyklá pravidla oprávnění Claude Code.
- **Stránka zapisuje jeden soubor:** dva řádky zásad, na stisk, po záloze.
- **Nikdy:** commit, push, změna kódu ani spuštění sestavení či testu.

## Požadavky

- **Claude Code 2.1.328 nebo novější**, s nainstalovaným modem.
- **Node.js 22.18 nebo novější** pro skripty skillů, které spouštějí TypeScript přímo. Bez něj:
  - kontrola nabídne svůj režim modelu;
  - init a učení pokračují bez skriptu. Každý soubor stále nejdřív zazálohují, ale nemají hlídač ani zaznamenaný stav a říkají to.
- Skilly jsou obyčejné skilly agentů. GitHub Copilot CLI je v jedné zkoušce načetl, ale podporován je jen Claude Code.

## Cena a data

- **Běh je obyčejné kolo vaší relace, na jejím modelu.** Stojí tokeny za ceny API, nebo se u předplatného počítá do limitů využití vašeho plánu.
- **Co běhy stály v našich zkouškách.** Jsou to změřené příklady, ne sliby: listopad 2026, Claude Opus 5.5, ceny API, hrstka projektů.
  - init: $0.6–1.0;
  - učení: $0.25–0.8;
  - rychlá kontrola: $0.2–0.6;
  - plán optimalizátoru: $0.6–0.75; úklid: asi $0.25; krok `write`: $0.15–0.45 (kolo; samotný přesun je skript);
  - celý průchod: asi $3–6 za 115 KB.
- **Automatika a její časovač jen čtou soubory a nestojí žádné tokeny.** Běhy sami spouštějí jen Autokontrola a Autoučení a obě jsou ve výchozím stavu vypnuté.
- **Co se čte:**
  - soubory projektu;
  - pro učení a odhadovanou úsporu místní přepisy Claude Code tohoto projektu (`~/.claude/projects/<project>/`);
  - pro plán optimalizátoru text nejnovějších požadavků v těchto přepisech (nejvýše 30, každý zkrácený na 400 znaků) jako jeho vzorek. Jde k modelu vaší relace jako každý soubor, který Claude čte; jeho zpráva obsahuje jen počty.
- **Co opouští váš počítač:** nic nad rámec volání modelu vaší relace Claude Code. Viz [PRIVACY.md](../PRIVACY.md).

## Co zatím neumí

- **Bilance optimalizátoru je odhad.** Jeho 4 kola na čtení byla kalibrována na dvou projektech a jeho vzorek je úsudek modelu, které soubory by každá úloha četla. Po dělení ukazuje skutečná čtení sekce kontroly „Topic file reads“.
- **Soubor tématu se dělí jen u svých nadpisů.** Sekci nad limitem velikosti bez podsekce nelze rozdělit a zůstane celá; když ji ručně seskupíte pod podsekce, pozdější plán ji rozdělit může.
- **Dělení souboru tématu slouží spíš jeho limitu velikosti než tokenům.** Soubor tématu se platí, jen když ho úloha čte, takže jeho odhad je jen vodítkem: u našeho druhého projektu byl odhad každého navrženého dělení malou ztrátou.
- **Prahy a výchozí limity velikosti jsou odhadnuté hodnoty.** Pocházejí z hrstky projektů, od prázdného po ten, jehož jádro vyrostlo přes 50 KB.
- **Část kontroly, kterou dělá model, se může mezi běhy lišit.** Část skriptu je přesná.
