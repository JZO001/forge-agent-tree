# Báza znalostí

> **Nové vo verzii 0.2.0.** Štyri skilly a stránka v paneli zriaďujú, kontrolujú, rozširujú a optimalizujú inštrukcie, ktoré Claude Code načíta do každej relácie projektu. Bežia, len keď ich spustíte, alebo keď zapnete jedno z dvoch nastavení, ktoré sú predvolene vypnuté. Časti, ktoré ešte nie sú postavené, sú uvedené v časti [Čo zatiaľ nie je](#čo-zatiaľ-nie-je).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: báza znalostí, 1 minúta 19 sekúnd"></a><br>Video dĺžky 1:19 s anglickým komentárom.</p>

Claude Code načíta súbor inštrukcií projektu do každej relácie. Je to `CLAUDE.md` spolu s každým súborom, ktorý importuje. Každý všeobecný subagent a každý agent workflow ho načíta znova. Taký súbor má sklon rásť, kým jeho väčšina nie je o iných úlohách, než je tá, ktorá je práve na rade.

Báza znalostí ho drží malý. Má dve časti:
- **jadro**, ktoré potrebuje každá úloha;
- **tematické súbory**, ktoré úloha číta, len keď ich potrebuje.

Jadro obsahuje **mapu**, ktorá uvádza úlohy, ktoré musia každý tematický súbor prečítať.

Metóda za tým, merania a to, koľko stoja, sú na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#optimalizácia-bázy-znalostí).

## Obsah

- [Rozloženie](#rozloženie)
- [Prečo držať jadro malé](#prečo-držať-jadro-malé)
- [Prvé kroky](#prvé-kroky)
- [Skilly](#skilly)
  - [forge-kb-init: zriadenie](#forge-kb-init-zriadenie)
  - [forge-kb-check: je v poriadku?](#forge-kb-check-je-v-poriadku)
  - [forge-kb-learn: nech rastie](#forge-kb-learn-nech-rastie)
  - [forge-kb-optimize: rozdeliť, kde sa to oplatí, upratať](#forge-kb-optimize-rozdeliť-kde-sa-to-oplatí-upratať)
- [Dôkazy pre pravidlá](#dôkazy-pre-pravidlá)
- [Dve nastavenia zásad](#dve-nastavenia-zásad)
- [Stránka v paneli](#stránka-v-paneli)
- [Bezpečnosť](#bezpečnosť)
- [Požiadavky](#požiadavky)
- [Náklady a dáta](#náklady-a-dáta)
- [Čo zatiaľ nie je](#čo-zatiaľ-nie-je)

## Rozloženie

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

- **Jadrom je `AGENTS.md`** a `CLAUDE.md` ho len importuje, lebo `AGENTS.md` čítajú aj iné nástroje na písanie kódu.
- **Mapa je to, čo to rozbieha.** Každý riadok uvádza tematický súbor a úlohy, ktoré ho musia prečítať ako prvé, napríklad „zásah do platobného toku alebo vrátenie peňazí“. Uvádzajte úlohy a tému, nielen súbory: v našich testoch spúšťač, ktorý uvádzal len súbory, nezabral pri úlohe, ktorá bola o jeho téme.
- **„Vždy“** obsahuje niekoľko jednoriadkových pravidiel, ktoré musí dodržať každá úloha, každé s odkazom na súbor s podrobnosťami. Pravidlo, ktorého porušenie je drahé a ktoré prechádza cez témy, patrí sem. Taký riadok zabral, aj keď sa tematický súbor neotvoril.
- **Zdieľajte ho.** Commitnite `CLAUDE.md`, `AGENTS.md` a `AI/`, aby každý, kto na projekte pracuje, dostal rovnaké inštrukcie. Mimo správy verzií zostáva len `AI/.kb/`. Toto init zriadi, pokiaľ nepožiadate inak.

## Prečo držať jadro malé

- **Každý riadok jadra sa platí znova a znova.**
  - Keď sa spustí relácia alebo agent, alebo vyprší cache promptov, jadro sa zapíše do cache. Claude Code používa jednohodinovú životnosť cache a zápis do nej stojí dvojnásobok ceny vstupu.
  - Pri každej inej požiadavke sa jadro číta z cache za malý zlomok ceny vstupu.
- **Zisk je najväčší tam, kde veľa kontextov začína za studena:** subagenti, agenti workflow, headless behy, vypršaná cache. V dlhej konverzácii sa jadro číta z cache, čo je lacné, takže úspora je tam malá. Každá relácia však stále získa miesto vo svojom kontexte.
- **Aj čítanie tematických súborov stojí.** Tematický súbor, ktorý úloha prečíta, zostáva v jej kontexte a čítanie môže vyžadovať ďalšie kolá. Rozdelenie sa oplatí, len keď sú spúšťače presné. Ak každá úloha číta každý tematický súbor, nič sa neušetrí.
- **Žiadne sľuby.**
  - Nesľubujeme lepšie odpovede.
  - Pri predplatnom nevieme povedať, o koľko pomalšie sa míňajú limity využitia.

## Prvé kroky

1. **Nainštalujte mod** (pozri [README](README.sk.md#inštalácia)). Skilly prídu s ním.
2. **Otvorte stránku.** V priečinku projektu otvorte panel a stlačte `t` (stránka optimalizácií). Kým báza znalostí nie je zriadená, jej riadok hovorí `nenastavená · ← začnite tu ▸`. Stlačte ho.
   - Alebo napíšte `/forge-agent-tree:forge-kb-init`: Claude Code uvádza skilly pod názvom doplnku.
3. **Postupujte podľa bloku `Prvé kroky`.** Očísluje kroky a označí ten, ktorý treba urobiť: krok pulzuje a nápoveda vedľa neho to hovorí (`← začnite tu`). Kontrola, Učenie a Optimalizácia sa otvoria, keď Init zapíše rámec: jadro so zásadami. Počíta sa aj jadro bez pravidla učenia; stránka potom hovorí, že Claude sa učí len na požiadanie.
4. **Stlačte `► Init`.**
   - Preskúma projekt a v jednej správe položí pár otázok. Každú otázku možno preskočiť a „predvolené hodnoty“ je tiež odpoveď.
   - Potom navrhne súbory: ich strom, účel a spúšťač každého súboru a návrh jadra. Zatiaľ nič nezapíše.
5. **Schváľte ho.** Prečítajte si návrh a stlačte `► zapísať` (pulzuje, `← keď Claude navrhne`), alebo spustite skill znova s `write`.
   - `► zapísať` sa objaví hneď, ako skončí kolo initu, aj po jeho otázkach: stránka nevie rozlíšiť otázky od návrhu. Stlačte ho, keď Claude navrhne súbory.
   - Ak `write` nič nezapísal, `► zapísať` sa raz vráti, pre prípad, že Claude namiesto toho navrhol. Druhý `write`, ktorý nič nezapíše, znamená, že nebolo čo zapísať, a tlačidlo sa už nevráti.
   - Prečo druhé stlačenie: povolenia skillu trvajú len po kolo, v ktorom sa spustil.
   - Funguje aj obyčajné „áno“, ale potom vás Claude Code požiada o povolenie pred každým zápisom.
6. **Odvtedy** sa zobrazuje celá stránka:
   - `► rýchla` pulzuje, s `← ďalej: prvý verdikt`, až do prvej kontroly. Skontroluje bázu znalostí a dá verdikt;
   - učenie ju udržiava aktuálnu (pozri [nižšie](#forge-kb-learn-nech-rastie)).

## Skilly

Každý skill beží ako bežné kolo vašej relácie, na jej modeli, ako keby ste ho napísali. Tlačidlá panela ho napíšu za vás. Kým je Claude zaneprázdnený, Claude Code zaradí beh do fronty do konca kola.

### forge-kb-init: zriadenie

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

To, čo báza znalostí pridáva, nie je zhrnutie kódu: kód opisuje sám seba a kópia sa od neho odchyľuje. Init zapíše tri veci:
1. **Rámec:**
   - jadro s mapou, pravidlá jeho udržiavania a pravidlo učenia;
   - `CLAUDE.md`, ktorý len importuje jadro;
   - zásady;
   - tematické súbory pre oblasti projektu.
2. **Čo vedia len ľudia:** na čo projekt slúži, rozhodnutia a prečo, a čo nerobiť. Pochádza z vašich odpovedí, nikdy z hádania.
3. **Minimálna mapa projektu:** len to, čo sa dlho zisťuje. To znamená, ako projekt zostaviť, otestovať a spustiť, jeho vstupné body a krátka tabuľka hlavných priečinkov.

**Kroky:**
1. **Prieskum.** Číta, čo Claude Code načíta, tematické súbory, zásady, súbory inštrukcií iných nástrojov, manifesty, CI, dokumenty a priečinky a veľkosť a vek histórie.
2. **Rozhovor**, každá otázka sa dá preskočiť:
   - na čo projekt slúži a pre koho;
   - jazyk, v ktorom sa s vami hovorí (predvolene ten, v ktorom píšete), a jazyk bázy znalostí (predvolene angličtina);
   - doterajšie rozhodnutia, čo sa nesmie robiť a čo sa nebude stavať;
   - spôsob práce;
   - konvencie, ktoré kód neukazuje;
   - či držať bázu znalostí mimo správy verzií (predvolene nie);
   - režim učenia (predvolene zapisuje samo).
3. **Návrh** a zastavenie, kým ho neschválite.
4. **Zápis**: najprv záloha, potom súbory, potom stráž (pozri [Bezpečnosť](#bezpečnosť)).

**V projekte, ktorý už má inštrukcie:**
- **Nikdy neprepisuje.** To, čo pridá, ide vedľa existujúceho textu a stráž kontroluje, že každý riadok, ktorý tam bol, tam stále je. Riadok sa mohol aj presunúť do iného súboru.
- **`CLAUDE.md` s obsahom** má svoj text presunutý slovo za slovom do `AGENTS.md` a stane sa importom.
- **Existujúci `AGENTS.md` alebo zásady ostávajú.** Navrhujú sa len časti rámca, ktoré im chýbajú, ich vlastným hlasom.
- **Súbory inštrukcií iných nástrojov** (Copilot, Cursor, Gemini) sa čítajú: ich pravidlá projektu sa navrhujú do jadra, s uvedením zdroja. Žiadny sa neodstráni.
- **Nerozdeľuje ani neupratuje.** Navrhne kontrolu, ktorá povie, či je jedno alebo druhé treba.

**V inom jazyku** sa každý súbor píše v tom jazyku, s jednou výnimkou: riadok limitov veľkosti v zásadách zostáva v angličtine, lebo ho čítajú nástroje.

### forge-kb-check: je v poriadku?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Skontroluje jadro a tematické súbory a dá verdikt.

**Čo kontroluje:**
- **Počíta skript,** presne a zadarmo:
  - veľkosti oproti limitom veľkosti projektu;
  - opakovania, slovo za slovom;
  - mŕtve odkazy na súbory a cesty, ktoré neexistujú, a na sekciu len podľa jej názvu (`see "Sounds"`), keď tá sekcia stojí v inom súbore, ako ich nechá rozdelenie;
  - či je `AI/.kb/` ignorované správou verzií;
  - čo sa zmenilo, odkedy sa báza znalostí zaznamenala, napríklad nová sekcia pridaná na koniec jadra.
- **Posudzuje model:**
  - opakovania inými slovami;
  - zastaraný text;
  - rozpory;
  - ktoré časti jadra patria len k jednej téme: podiel jadra, ktorý by sa dal rozdeliť.
- **S `thorough`** kontroluje aj až 10 tvrdení oproti kódu.

**Len číta.** Zapíše svoju správu a nič iné, pod `AI/.kb/`: `check-<time>.md` s `.json` vedľa a `check-latest.json` pre panel.

**Verdikty:**

| Verdikt | Kedy | Čo robiť |
|---|---|---|
| ▲ **Rozdeliť** | Jadro je nad svojím limitom veľkosti a polovicu alebo viac by sa dalo rozdeliť. Tento verdikt má prednosť pred ostatnými. | Spustite [optimalizátor](#forge-kb-optimize-rozdeliť-kde-sa-to-oplatí-upratať): najprv odhadne bilanciu a text presunie slovo za slovom, len kde sa to oplatí. |
| ▲ **Rozdeliť ďalej** | To isté, kde tematické súbory už existujú. | To isté. |
| ✓ **Nechať tak** | Jadro je v rámci limitu veľkosti, najviac s 5 nálezmi opakovaní alebo zastaraného textu a bez chyby. | Nič. Správa uvádza nálezy, ak ich chcete opraviť. |
| ✓ **Nechať tak, nad limitom** | To isté, ale jadro je nad svojím limitom. | Zvýšte limit veľkosti jadra na hodnotu, ktorú správa navrhuje: veľkosť jadra plus desatina, zaokrúhlené nahor na 5 KB. Použite riadok `Limit veľkosti jadra` na stránke alebo upravte riadok zásad. |
| ▲ **Upratať ručne** | Viac než 5 nálezov, alebo chyba, ale najviac 10 spolu. | Opravte uvedené nálezy (každý má `file:line`), alebo požiadajte Claude, aby ich opravil. |
| ▲ **Upratať** | Viac než 10 spolu. | Spustite optimalizátor s `tidy`: ku každému nálezu navrhne úpravu a použije tie, ktoré ponecháte. |

- **Chyba sa počíta nech je veľkosť akákoľvek:** mŕtvy odkaz, rozpor alebo tvrdenie, ktoré kód popiera.
- **Posledné štyri verdikty platia,** keď je jadro v rámci limitu veľkosti, alebo nad ním s menej než polovicou, ktorú by sa dalo rozdeliť.
- **Prahy** (5, 10 a polovica) sú hodnoty úsudku. Boli nastavené na hŕstke projektov a sú rovnaké pre každý projekt.

**Čo verdikt vynecháva** (novinka v 0.2.1):
- **Nadpisy a hlavičkový riadok rozdeleného súboru** sa nepočítajú ako opakovania: rozdelenie zámerne nechá nadpis presunutej sekcie na jej starom mieste.
- **Nález ponechaný zámerne:** nález, ktorý upratanie optimalizátora ponechalo bez zmeny, s dôvodom, sa zaznamená v `AI/.kb/kept.json`. Správa ho uvádza pod „Kept on purpose“ a verdikt ho vynecháva, kým sa jeho text nezmení. Verdikt sa tak ustáli po jednom uprataní.
- **Odkaz cez staré miesto presunutej sekcie** tam stále vedie, vďaka poznámke, ktorá na tom mieste zostala. Správa ho uvádza pre upratanie, ktoré ho môže presmerovať na nový súbor.
- **Tematické súbory nad svojím limitom veľkosti** sa uvádzajú s krokom, ktorý ich rozdelí (`plan` optimalizátora). Súbor, ktorý plán ponechal celý, sa uvádza zvlášť, s dôvodom.

**Odhadovaná úspora.** Správa odhaduje aj to, čo by rozdelenie ušetrilo. Prehrá zaznamenanú interaktívnu prácu projektu z miestnych prepisov Claude Code, ako keby časť jadra, ktorú by sa dalo rozdeliť, už bola v tematických súboroch.
- Je to projekcia, nie meranie, a verdikt od nej nezávisí.
- Projekt bez histórie dostane zisk na udalosť (požiadavka z cache, štart za studena, nový agent) a príkladový deň, označené ako také.

**Čítania tematických súborov.** Kde tematické súbory existujú, správa z tých istých miestnych prepisov počíta aj to, koľko z najnovších interaktívnych relácií (až 30) prečítalo každý tematický súbor. Súbor prečítaný v aspoň polovici z nich, keď je relácií 10, sa uvedie: mohol by patriť do jadra. Je to meranie, len sa uvádza a verdikt od neho nezávisí. Počítajú sa len čítania hlavného vlákna, nie subagenta.

**Dva spôsoby počítania:**
- **`script`** (predvolený): počíta Node. Je presný a používa menej tokenov.
- **`model`**: počíta sám model, bez potreby Node. Stojí viac tokenov a je menej presný.
- Kde Node chýba, skill to povie a ponúkne režim modelu. Sám sa nikdy neprepne.

### forge-kb-learn: nech rastie

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Meradlo.** Záznam sa zapíše, len ak by to budúca relácia nezistila z kódu za päť minút a ušetrilo by jej to hodiny. Príkladom je meranie, múr, na ktorý sa narazilo, zamietnutá alternatíva (a prečo) alebo pasca. „Nič, čo by sa oplatilo uchovať“ je platná a častá odpoveď.

**Učenie prebieha dvoma spôsobmi:**
1. **Na konci úlohy, podľa pravidla učenia jadra**, ktoré zapíše init. Claude sa spýta sám seba, či úloha naučila niečo, čo spĺňa meradlo. Ak áno, Claude to zapíše tam, kam patrí, s dôkazmi, zaznamená to a svoju odpoveď ukončí jedným riadkom, ktorý povie, čo zapísal. V režime najprv navrhne namiesto toho vypíše kandidátov. Ak nič meradlo nespĺňa, nepovie nič. Toto nepotrebuje samostatný beh.
2. **Skill, pre zámernú žatvu:**
   - z tejto relácie od jej poslednej žatvy, po posledné zhustenie (čo prišlo potom, je ešte v kontexte Claude);
   - alebo z minulej relácie projektu (`session <id>`).

**Ako skill funguje:**
- **Číta výťah z prepisu relácie:** slová oboch strán, jeden riadok pre každé volanie nástroja, prvé riadky chyby a odpovede subagentov. Vynecháva uvažovanie a výsledky nástrojov. Dlhá relácia sa číta po častiach.
- **Najprv opraví, potom pridá.** To, čo práca dokázala ako nesprávne alebo zastarané, je na prvom mieste, každá oprava ako vlastný záznam.
- **Každého kandidáta nasmeruje:**
  - do jadra, len pre to, čo formuje každú úlohu;
  - do tematického súboru, kde bude čitateľ, keď to bude potrebovať;
  - do komentára v kóde;
  - do osobnej pamäte asistenta, pre to, ako rád pracuje jeden človek. Tieto len uvedie, nezapisuje ich;
  - alebo nikam.

**Dva režimy,** nastavené v zásadách:
- **Zapisuje samo** (predvolený): zapíše záznamy a každý zaznamená do `AI/.kb/learn-log.md`, najnovší prvý. Oprava si v logu ponechá starý text.
- **Najprv navrhne:** vypíše kandidátov, očíslovaných, s ich dôkazmi, a zastaví sa. `► zapísať`, alebo skill s `write 1 3`, zapíše tie, ktoré ponecháte.
- **`propose`** vždy najprv vypíše, nech je režim akýkoľvek.

**Sleduje, čo zapísalo** (nové vo verzii 0.2.0):
- **Detektor pre pravidlo o príkaze alebo prostredí** (chýbajúci program, tvar alebo prepínač, ktorý príkaz potrebuje, cesta, verzia), nikdy pre rozhodnutie o dizajne. Pozri [Dôkazy pre pravidlá](#dôkazy-pre-pravidlá).
- **Nikdy nepridá späť, čo ste odstránili.** Keď záznam, o ktorom log hovorí, že ho pridalo, z bázy znalostí zmizol a optimalizátor ho nepresunul ani nepreformuloval, učenie to berie ako odstránené vami a nepridá ho znova.

**Čo nerobí nikdy:**
- **Nikdy neodstráni ani nezvráti rozhodnutie človeka**, napríklad pravidlo, ktoré ste nastavili, alebo „nebude sa robiť“. Namiesto toho vám rozhodnutie uvedie.
- **Nikdy nerobí commit.**

### forge-kb-optimize: rozdeliť, kde sa to oplatí, upratať

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Robí dve veci a zapisuje len po vašom schválení:
1. **Rozdelenie:** presunie z jadra do tematických súborov slovo za slovom to, čo potrebujú len niektoré úlohy, kde sa bilancia oplatí. Rozdelí aj tematické súbory, ktoré sú nad svojím limitom veľkosti.
2. **Upratanie:** opraví, čo našla kontrola (opakovania, zastaraný text, mŕtve odkazy), alebo na požiadanie prejde každý riadok.

**Prečo najprv odhaduje.** Presunutie textu z jadra ušetrí jeho tokeny pri každej požiadavke relácie, ktorá ho nečíta. Relácia, ktorá ho číta, tokeny súboru splatí späť a každé čítanie vyžaduje ďalšie kolá, z ktorých každé znova číta celý kontext. V našich testoch rozdelenie ušetrilo 20 % v jednom projekte a stálo o 15 % viac v inom: tam z jadra odišlo málo a väčšina úloh čítala nové súbory späť jeden po druhom. Optimalizátor preto odhadne bilanciu skôr, než čokoľvek navrhne, a nenavrhne nič, keď sa to neoplatí.

**`plan`** (predvolený) len číta:
1. **Vzorka vlastných úloh projektu:** najnovších 30 požiadaviek z miestnych prepisov Claude Code projektu (prvá skutočná požiadavka relácie a každá po `/clear` alebo dlhej pauze). Pri menej než 10 si model napíše 15 typických úloh sám a správa to hovorí.
2. **Priechod modelu:** cieľ pre každý blok jadra (zostane, nový tematický súbor, existujúci), názov a spúšťač každého nového súboru a pre každú úlohu vzorky súbory, ktoré by prečítala. Úloha, ktorej text nehovorí, o čom je (súhlas, „pokračuj“), sa označí ako nejasná a vynechá.
3. **Pravidlá, skriptom:**
   - súbor, ktorý by prečítala polovica úloh alebo viac, zostane v jadre;
   - dva súbory čítané spolu aspoň 70 % úloh, ktoré čítajú ktorýkoľvek, z nich jeden pod 3 KB, sa stanú jedným;
   - súbor pod 2 KB sa pripojí k súboru, s ktorým sa číta najčastejšie, alebo zostane v jadre;
   - počíta sa aj riadok každého nového súboru v mape: načíta sa do každej relácie.
4. **Bilancia:** pre každý nový súbor jeho tokeny pri každej požiadavke relácie, ktorá ho nečíta, oproti 4 ďalším kolám kontextu relácie, kde sa číta. Dĺžka a kontext relácie sú vlastné mediány projektu z jeho prepisov; pri menej než 3 zaznamenaných reláciách predvolené hodnoty (40 požiadaviek, kontext 80k tokenov) a správa to hovorí. 4 kolá na čítanie boli kalibrované na nameraných behoch dvoch projektov. Kde tematické súbory už existujú a je zaznamenaných dosť relácií, použijú sa ich namerané podiely čítania.
5. **Verdikt:** „rozdeliť“, keď čistá úspora dosiahne 10 % toho, čo jadro stojí reláciu; inak „ponechať tak, ako je“ a, kde je jadro nad svojím limitom veľkosti, rada zvýšiť limit.

Správa (`AI/.kb/optimize-<time>.md`) udáva jadro pred a po, nové súbory s ich spúšťačmi a podielmi, čo zostáva v jadre a prečo, a bilanciu. Neukazuje text žiadnej úlohy, len počty a podiely.

**Tematické súbory nad svojím limitom veľkosti** (novinka v 0.2.1). `plan` vezme aj každý tematický súbor, ktorý je nad svojím limitom veľkosti, ak ho plán neponechal celý:
- **Model pracuje z osnovy súboru:** z jeho sekcií, pričom sekciu nad limitom vidí ako jej úvodnú časť a jej podsekcie. Časť prečíta, len kde nadpis nepovie dosť, nikdy nie celý súbor.
- **Jedna úroveň, žiadny strom.** Nový súbor stojí vedľa svojho rodiča a mapa jadra ho uvedie v riadku rodiča, s tým, kedy ho čítať: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.“ Nadpis presunutej sekcie zostane na starom mieste a pod ním „Moved word for word to `FRONTEND_DIALOGS.md` on …“, takže staré odkazy tam stále vedú.
- **O tom, čo sa navrhne, rozhoduje limit veľkosti; odhad len informuje.** Každá položka hovorí, čo by rozdelenie ušetrilo alebo stálo v tokenoch na reláciu, v cene čítania z cache. Tematický súbor sa platí, len keď ho úloha prečíta, takže pri veľkej báze znalostí rozdelenie často ušetrí málo a správa to povie: „proposed for the size limit“.
- **Miesto v jadre.** Každý nový súbor pridá do mapy jadra vetu, pri každej požiadavke. Model sa dozvie, koľko miesta jadru zostáva, a uprednostní niekoľko širších súborov pred mnohými úzkymi. Správa pri každej položke uvádza veľkosť jadra: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Ponechané celé:** súbor, ktorý sa nedá rozdeliť (jedna sekcia bez podsekcie alebo archív, ktorý nečíta žiadna úloha), zostane celý, s dôvodom. Rozdelenie, ktoré by nechalo súbor nad limitom, ho buď rozdelí ďalej, alebo povie, prečo tento súbor zostáva celý. Aj rozdelenie, ktoré vynecháte z čísel, sa ponechá celé, na vaše slovo. Každé sa zaznamená v `AI/.kb/kept.json` a znova sa nenavrhne, kým súbor nenarastie o desatinu. Ak ho chcete naplánovať znova, pomenujte ho: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Správy vypíšu tento príkaz pri každom súbore ponechanom celom.

**`write`** je schválenie: spustite skill znova s `write`, alebo stlačte `► zapísať`. Ak chcete ponechať len niektoré položky, uveďte ich čísla: `write 2,4` alebo `write 1-5`. Čokoľvek, čo nie je číslo ani rozsah, sa odmietne a nič sa nezapíše. Prácu robí skript, bez modelu:
- najprv záloha;
- bloky sa presunú slovo za slovom, pod nadpismi, pod ktorými stáli; každý nový súbor sa otvára svojím názvom a riadkom, ktorý hovorí, kedy ho čítať; mapa dostane jeden riadok na súbor, len so súborom a jeho spúšťačom;
- každý súbor si ponechá svoje konce riadkov;
- **kontrola riadkov:** každý riadok starého jadra musí byť v nových súboroch slovo za slovom. Pri chýbajúcom alebo chybe stráže sa zápis vráti späť a záloha sa obnoví;
- nezapíše nič, ak sa báza znalostí od plánu zmenila;
- po rozdelení tematického súboru uvedie odkazy, ktoré vedú k presunutej sekcii cez jej staré miesto (ďalšie upratanie ponúkne ich presmerovanie na nový súbor), a súbory mimo bázy znalostí, ktoré menujú rozdelený súbor, napríklad príkaz alebo agenta, na ručnú kontrolu.

**`tidy`** vychádza z nálezov poslednej kontroly. Ak je kontrola staršia než posledná zmena bázy znalostí, najprv požiada o kontrolu.
- Model navrhne úpravu ku každému nálezu: presný starý text, nový text, druh a prečo.
- **Nikdy** nevymyslí pravidlo, neoslabí „musí“ ani neodstráni rozhodnutie človeka alebo riadok „nebude sa robiť“. Rozhodnutie o dizajne zostáva, aj keď ho kód vykonáva. Rozpor sa vám uvedie, nikdy sa nerozhodne. Kde je jednou jeho stranou riadok učenia v zásadách, riadok `Učenie` na stránke ho rozhodne jedným stlačením.
- **Nález môže ponechať bez zmeny,** s dôvodom: napríklad dva záznamy rovnakej formy, ktoré zaznamenávajú rôzne veci. `tidy write` ho zaznamená a kontrola ho vynecháva, kým sa jeho text nezmení.
- Dostanete číslovaný zoznam. `tidy write` s číslami, ktoré ponechať (žiadne: všetky), alebo `► zapísať` ich použije: záloha, každá úprava len tam, kde jej starý text stojí presne raz, prehratie logu (úpravy použité na starý text musia dať nový text presne), stráž a log zmien (`AI/.kb/changes-<time>.md`).

**`tidy full`** je dôkladný priechod každým riadkom každého súboru, len na požiadanie: subagent na súbor, s rovnakými pravidlami a ešte jednou kontrolou, že každý starý riadok je buď ponechaný, alebo vysvetlený úpravou.
- **Kedy sa oplatí:** len po veľkej prestavbe, napríklad zlúčení mnohých dokumentov, prvom upratovaní starého projektu alebo veľkom delení. Pri ručne udržiavanej báze znalostí získa málo: v našom meraní ju zmenšil o 0.6 % a jeho hodnotou bolo niekoľko opráv, jedna z nich skutočná chyba, ktorú kontrola nevidela.
- **Čo stojí:** asi $3–6 za 115 KB bázu znalostí, za väčšiu viac. Nad 200 KB sa najprv zastaví s odhadom a `tidy full go` (alebo `► spustiť` na stránke) ho spustí.
- **Na čo si dať pozor:** prečítajte si číslovaný zoznam, skôr než ho schválite. Prepisuje text a o rozporoch rozhodujete vy.

**Čo nerobí:** nevytvára strom (každý tematický súbor zostáva o jednu úroveň pod mapou jadra), nerobí commit a nebeží sám: nezapína ho žiadne nastavenie. Celý priechod len preformuluje: nič nerozdelí.

## Dôkazy pre pravidlá

Pravidlo o príkaze alebo prostredí možno skontrolovať oproti tomu, čo robia vaše relácie. Učenie dá takému pravidlu **detektor** a kontrola počíta vo vašich reláciách, ako často pravidlo nastalo, platilo alebo bolo popreté.

- **Detektor** pomenúva svoje pravidlo (súbor a prvé slová pravidla tak, ako tam stoja) a tri vzory:
  - `scope`, na príkazy: kedy pravidlo záleží (`pytest`);
  - `confirm`, na taký príkaz a jeho výstup: pravidlo platilo (`python -m pytest` a jeho testy prešli);
  - `contradict`, voliteľný: pravidlo neplatilo, napríklad spôsob, pred ktorým varuje, fungoval. Chyba, ktorá pravidlo naučila, ho potvrdzuje, takže nikdy nie je tým popretím.
- **Berie sa len na základe dôkazov.** Skript učenia drží detektor, len keď jeho `confirm` platil v aspoň dvoch z najnovších relácií projektu, a tie relácie pomenúva sám. Vzor sa musí skompilovať, zostať pod 200 znakmi a nemať opakovanú skupinu s opakovaním vnútri (čo by mohlo bežať donekonečna). Detektor, ktorý to nespĺňa, sa vynechá a pravidlo zostane tak, ako je napísané.
- **Prijatý je pevný.** Neskôr sa môže zmeniť len jeho `contradict`: oprava môže pravidlo z dôkazov len vybrať, nikdy ho nevymyslieť. Nový detektor potrebuje nové id.
- **Kontrola ho počíta**, skriptom, nad najnovšími 30 interaktívnymi reláciami: sekcia **Dôkazy pre pravidlá** v jej správe, tabuľka pravidiel s tým, v koľkých reláciách každé nastalo, platilo a bolo popreté, a pravidlá, ktoré nikdy nenastali. Pravidlo popreté nedávnejšie, než naposledy platilo, je nález, od 10 relácií: môže byť zastarané. Verdikt od neho nezávisí.
- **Panel** to ukazuje pod `Ostatná kontrola`: `pravidlá  12 sledovaných · ▲ 1 sporné`.
- **Detektory sú miestne,** v `AI/.kb/detectors.json`, vedľa stavu ostatných nástrojov. Režim modelu kontroly (bez Node) nepočíta žiadne.

## Dve nastavenia zásad

Zásady (`AI/README.md`) patria projektu. Hovoria:
- čo sa oplatí zapísať a kam to ide;
- akú formu má záznam: pravidlo alebo fakt, prečo a ako to vieme (namerané, prečítané alebo odvodené);
- najprv opraviť, potom pridať;
- ako písať.

Dva z jeho riadkov sú nastavenia, ktoré nástroje čítajú:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Režim učenia** je `zapisuje samo` alebo `najprv navrhne`.
- **Limity veľkosti:**
  - **Predvolené sú 15 KB pre jadro a 25 KB pre tematický súbor.** Sú to hodnoty úsudku, nie merania.
  - **Dobre organizovaný veľký projekt môže navždy potrebovať väčšie jadro.** Kontrola potom povie „nechať tak, nad limitom“ a navrhne novú hodnotu.
  - **Bez riadku platia predvolené hodnoty.** `► Init` pridá riadok vedľa existujúceho textu.
- **Ich zmena:**
  - Stránka zmení obe nastavenia stlačením a najprv zálohuje zásady.
  - Limity veľkosti sa menia po 5 KB, v rozsahu 5–100 KB pre jadro a 10–100 KB pre tematický súbor.
  - Alebo upravte riadok ručne.
- **Oba riadky sa rozpoznávajú len po anglicky, tak ako sú napísané vyššie.** V báze znalostí písanej v inom jazyku tieto dva riadky zostávajú v angličtine.

## Stránka v paneli

`t` otvorí stránku optimalizácií, riadok pre každý spôsob, ako minúť menej tokenov. Jej riadok `Báza znalostí` otvorí túto stránku. `h` ukáže pomocníka stránky.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Stránka bázy znalostí vo Forge HUD: rýchla kontrola počká na kolo, beží a verdikt sa zmení z upratať ručne na nechať tak"></p>

| Riadok | Čo ukazuje |
|---|---|
| `Vždy načítané` | Súbory jadra, ich veľkosť a odhad ich tokenov. Pod nimi `▲ nad limitom veľkosti 15 KB`, keď je jadro nad svojím limitom. |
| `Tematické súbory` | Koľko ich je, kde a ich veľkosť. `▲ 1 nad 25 KB`, keď je súbor nad svojím limitom; súbor, ktorý plán ponechal celý, sa nepočíta, kým nenarastie o desatinu. |
| `Ostatná kontrola` | Verdikt s jeho znakom a kedy bežala. Pod ňou odhadovaná úspora, `samočinne · ≈$0.31`, keď kontrolu spustil sám mod, a [dôkazy pre pravidlá](#dôkazy-pre-pravidlá) (`pravidlá  12 sledovaných · ▲ 1 sporné`), kde učenie zapísalo detektory. Rozpor stojí pod ňou ako `▲ 1 rozpor · rozhodnete vy`; kde je jednou jeho stranou riadok učenia v zásadách, riadok hovorí, že ho riadok `Učenie` rozhodne jedným stlačením. Kým rozpor trvá, verdikt sa nikdy neoznačí ako hotový. |
| `Odvtedy zmenené` | Súbory upravené, odkedy sa báza znalostí zaznamenala, a nové (`+AI/x.md`). `▲ nová sekcia na konci: …`, keď jadro narástlo na konci, čo nie je miesto pre nové poznatky. |
| `Kontrola  ► rýchla  ► dôkladná` | Spustí kontrolu. |
| `Učenie  ► teraz  ► navrhnúť` | Spustí učenie. `► teraz` zapíše alebo vypíše, ako hovorí režim projektu. Pod ním je posledný záznam logu učenia (`naposledy: ✓ 3 záznamy`, alebo `naposledy: nič sa neuchovalo`). |
| `► Init` | Spustí init. Vedľa neho `✓ rámec je úplný`, alebo čo rámcu chýba (`chýba: zásady, …`). Jadro bez pravidla učenia to pod ním povie modrou: Claude sa potom učí len na požiadanie a `► Init` pravidlo pridá. |
| `► zapísať` | Objaví sa, keď `► Init` alebo `► navrhnúť` v tejto relácii skončili, a schváli, čo navrhli. |
| `Optimalizácia  ► plán  ► upratať  ► celé` | Spustí optimalizátor: plán, ktorý rozdelí jadro a tematické súbory nad limitom, upratanie z poslednej kontroly alebo celý priechod, ktorý len preformuluje. Pod ním odhad celého priechodu z veľkosti bázy znalostí a posledný krok (`naposledy: ▲ plán: rozdeliť · 89.5 KB → 10.3 KB · ≈ +50%`, `naposledy: ▲ plán: rozdeliť 5 súborov · 7 nových`, `naposledy: ✓ zapísané úpravy: 2`, `naposledy: ▲ nálezy bez zmeny na schválenie: 31`, `naposledy: nie je čo opraviť · 1 rozpor pre vás`). Jeho tlačidlá čakajú na prvú kontrolu. |
| `► zapísať`, `► spustiť` (Optimalizácia) | Schválenie, na ktoré čaká posledný krok optimalizátora: `► zapísať` po pláne, ktorý hovorí rozdeliť, po zozname úprav alebo po nálezoch ponechaných bez zmeny; `► spustiť` pre celý priechod, ktorý sa zastavil pri odhade. Pulzuje. |
| `Učenie  ● zapisuje samo  ○ najprv navrhne` | Režim učenia. Stlačenie zmení riadok zásad. Zobrazuje sa, keď má projekt zásady. |
| `Limit veľkosti jadra  − 15 KB +` | Limit veľkosti jadra. Stlačenie zmení riadok zásad. Tlmený a nie tlačidlo, kým zásady takýto riadok nemajú. |
| `Limit tematického súboru  − 25 KB +` | To isté pre tematický súbor. |

- **Stlačenie tlačidla skillu:**
  - Kým Claude pracuje, riadok ukazuje `‖ v rade`.
  - Keď sa beh spustí, riadok ukazuje spinner, kým sa neobjaví výsledok.
- **Znaky:**
  - čo možno stlačiť, je azúrové;
  - `●` označuje používanú hodnotu a `○` inú hodnotu;
  - `▲` znamená, že niečo potrebuje pohľad.
- **Pod každým skillom** riadok hovorí, čo robí so súbormi: `len číta: …` (Kontrola), `zapisuje do AGENTS.md/AI/; ► navrhnúť sa najprv pýta` (Učenie), `delí súbory nad limitom alebo uprace; ► zapísať` a `► celé: len štylizuje · ≈ $… · oplatí sa zriedka` (Optimalizácia), `navrhne, zapíše po ► zapísať; nikdy neprepisuje` (Init).
- **Čo pulzuje**, vždy len jedno: `► zapísať` alebo `► spustiť` optimalizátora, kým jeho posledný krok čaká na vás; inak `► plán` pri verdikte „rozdeliť“, `► upratať` pri „upratať“ (ak nezostali len rozpory, ktoré môžete rozhodnúť len vy), potom `► plán`, kde je tematický súbor nad svojím limitom veľkosti. Keď optimalizátor na kontrolu odpovedal, odpočíva až do ďalšej kontroly. Kým beží kolo Clauda, nič nepulzuje: stlačenie by len čakalo v rade. `► celé` nikdy nepulzuje: málokedy sa oplatí.
- **Kým báza znalostí nie je zriadená** (jadro so zásadami), namiesto skillov stojí blok `Prvé kroky`:
  - očíslované kroky: `► Init`, potom Kontrola, Učenie a Optimalizácia, tlmené a označené `po Init`, bez tlačidla, kým init nezapíše rámec;
  - krok, ktorý treba urobiť, pulzuje a nápoveda slovami vedľa neho to hovorí: `← začnite tu` vedľa `► Init`, potom `← keď Claude navrhne` vedľa `► zapísať`;
  - pod `► Init` to, čo rámcu chýba (`chýba: …`); projekt bez bázy znalostí vôbec hovorí „Do každej relácie sa zatiaľ nič nenačítava.“ nad blokom;
  - režim učenia a limity veľkosti sa objavia, keď init zapíše zásady.
  - Napísaný, každý skill stále beží: blok len vedie.
  - Keď je rámec zriadený, stránka sa zobrazuje celá a `► rýchla` pulzuje s `← ďalej: prvý verdikt` až do prvej kontroly.
  - S vypnutým nastavením Pohyb nič nepulzuje; nápovedy zostávajú.

**Jej nastavenia** stoja na spodku stránky. Sú aj v `/config`, ako „Báza znalostí: …“.

| Nastavenie | Predvolené | |
|---|---|---|
| Kontrola cez | `skript` | Ako počíta kontrola, keď ju spustí tlačidlo: `skript` (Node; presne, menej tokenov) alebo `model` (bez Node; viac tokenov, menej presne). `vyp.` neukazuje na stránke živé čísla, len tie z poslednej správy, a nespúšťa žiadnu automatiku. |
| Automatika | zap. | Prepočíta čísla stránky raz pri štarte relácie, po kole, ktoré upravilo súbor bázy znalostí, a podľa jej časovača. Problém dá žltú `▲` vedľa `t`. Len číta súbory a nestojí žiadne tokeny. |
| Časovač | 10 minút | So zapnutou automatikou počíta aj každých toľko minút (0, 5, 10 alebo 30), aby sa ukázala aj úprava v inom editore. |
| Auto kontrola | vyp. | So zapnutou automatikou, keď nájde nový problém, mod sám spustí `► rýchla`. Robí to raz pre každý stav bázy znalostí, keď je Claude nečinný. **Stojí tokeny**: asi $0.2–0.6 na Claude Opus 5.5 pri cenách API. |
| Auto učenie | vyp. | Po zhustení konverzácie mod spustí učenie na konci kola, raz za zhustenie. **Stojí tokeny.** Kým je vypnuté, `▲` po zhustení hovorí, že by sa mohlo oplatiť spustiť učenie. |

## Bezpečnosť

- **Záloha pred každým zápisom.** Init, učenie, optimalizátor a obe nastavenia stránky najprv zálohujú súbory, ktoré zmenia, do `AI/.kb/backup-<time>/`. Súbory inštrukcií sú často necommitnuté alebo ignorované, takže na git sa nemožno spoliehať, že ich vráti. Beh, ktorý nič nezmenil, svoju zálohu odstráni.
- **Stráž po každom zápise.** Init a učenie porovnávajú riadky súborov pred a po.
  - **Pre init sú chybami:**
    - odstránený alebo nahradený riadok (riadok presunutý do iného súboru je v poriadku);
    - zástupný text ponechaný v texte;
    - tematický súbor chýbajúci v mape;
    - rámec s chýbajúcou časťou.
  - **Pre učenie sú chybami:**
    - odstránené rozhodnutie človeka;
    - tematický súbor bez riadku v mape.
  - **Oprava je povolená** a uvedená pre log.
  - **Rozdelenie optimalizátora** sa drží ako init (riadok sa môže presunúť, nikdy zmiznúť) a jeho upratanie ako učenie. Pri chybe zápis vráti sám.
  - **Čo sa deje s chybou:** skill ju opraví zo zálohy a stráž spustí znova.
- **Úzke povolenia.** Každý skill smie zapisovať len tieto súbory:
  - kontrola: `AI/.kb/`;
  - init a učenie: `CLAUDE.md`, `AGENTS.md` a `AI/`;
  - a init aj `.gitignore`;
  - optimalizátor: `AI/.kb/` (jeho odpovede); jeho skript mení bázu znalostí len v kroku `write`, o ktorý ste požiadali.
  - Nič iné nie je vopred schválené: platia pre to obvyklé pravidlá povolení Claude Code.
- **Stránka zapisuje jeden súbor:** dva riadky zásad, na stlačenie, po zálohe.
- **Nikdy:** commit, push, zmenu kódu ani beh zostavenia alebo testu.

## Požiadavky

- **Claude Code 2.1.328 alebo novší**, s nainštalovaným modom.
- **Node.js 22.18 alebo novší** pre skripty skillov, ktoré spúšťajú TypeScript priamo. Bez neho:
  - kontrola ponúka svoj režim modelu;
  - init a učenie pokračujú bez skriptu. Stále najprv zálohujú každý súbor, ale nie je tam stráž ani zaznamenaný stav a hovoria to.
- Skilly sú obyčajné skilly agentov. GitHub Copilot CLI ich v jednom teste načítalo, ale podporovaný je len Claude Code.

## Náklady a dáta

- **Beh je bežné kolo vašej relácie, na jej modeli.** Stojí tokeny pri cenách API, alebo sa pri predplatnom počíta do limitov využitia vášho plánu.
- **Čo behy stáli v našich testoch.** Sú to namerané príklady, nie sľuby: november 2026, Claude Opus 5.5, ceny API, hŕstka projektov.
  - init: $0.6–1.0;
  - učenie: $0.25–0.8;
  - rýchla kontrola: $0.2–0.6;
  - plán optimalizátora: $0.6–0.75; upratanie: asi $0.25; krok `write`: $0.15–0.45 (kolo; samotný presun je skript);
  - celý priechod: asi $3–6 za 115 KB.
- **Automatika a jej časovač len čítajú súbory a nestoja žiadne tokeny.** Behy spúšťajú sami len Auto kontrola a Auto učenie a obe sú predvolene vypnuté.
- **Čo sa číta:**
  - súbory projektu;
  - pre učenie a odhadovanú úsporu miestne prepisy Claude Code tohto projektu (`~/.claude/projects/<project>/`);
  - pre plán optimalizátora text najnovších požiadaviek v týchto prepisoch (najviac 30, každá skrátená na 400 znakov), ako jeho vzorka. Ide k modelu vašej relácie ako každý súbor, ktorý Claude číta; jeho správa obsahuje len počty.
- **Čo opúšťa váš počítač:** nič okrem vlastných volaní modelu vašej relácie Claude Code. Pozri [PRIVACY.md](../PRIVACY.md).

## Čo zatiaľ nie je

- **Bilancia optimalizátora je odhad.** Jeho 4 kolá na čítanie boli kalibrované na dvoch projektoch a jeho vzorka je úsudok modelu o tom, ktoré súbory by každá úloha prečítala. Po rozdelení ukazuje sekcia kontroly „Čítania tematických súborov“ skutočné čítania.
- **Tematický súbor sa delí len pri svojich nadpisoch.** Sekcia nad limitom veľkosti bez podsekcie sa rozdeliť nedá a zostane celá; keď ju ručne zoskupíte pod podsekcie, neskorší plán ju môže rozdeliť.
- **Rozdelenie tematického súboru je viac kvôli jeho limitu veľkosti než kvôli tokenom.** Tematický súbor sa platí, len keď ho úloha prečíta, takže jeho odhad je len vodidlom: v našom druhom projekte bol odhad pre každé navrhnuté rozdelenie malou stratou.
- **Prahy a predvolené limity veľkosti sú hodnoty úsudku.** Pochádzajú z hŕstky projektov, od prázdneho po taký, ktorého jadro vyrástlo nad 50 KB.
- **Časť kontroly, ktorú robí model, sa môže medzi behmi líšiť.** Časť skriptu je presná.
