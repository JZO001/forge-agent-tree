# Optimalizace tokenů

Pracujeme na způsobech, jak v Claude Code utratit méně tokenů bez horších odpovědí. Tato stránka otevřeně zaznamenává každou techniku, aby si naše tvrzení mohl ověřit kdokoli:
- co jsme udělali;
- co jsme změřili;
- co to stálo;
- co se pokazilo.

Metody jsou psány pro jakýkoli projekt. Čísla pocházejí z projektů, které jsme měřili, a jsou označena jako příklady.

| Technika | Stav |
|---|---|
| [Optimalizace znalostní báze](#optimalizace-znalostní-báze) | **V modu od 0.2.0.** Čtyři skilly a stránka v panelu zakládají znalostní bázi projektu, kontrolují ji, udržují ji aktuální a optimalizují ji (viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md)). Test chování na skutečných úlohách programování ukázal, že dělení je pro kvalitu bezpečné, zatímco jeho úspora závisela na projektu ([Příklad 4](#příklad-4-testy-chování-na-skutečných-úlohách-programování-listopad-2026)) a týden skutečné práce po dělení tohoto repozitáře ušetřil 20 % své ceny ([Příklad 5](#příklad-5-týden-skutečné-práce-po-dělení-listopad-2026)), takže optimalizátor před dělením odhadne bilanci ([Bilance optimalizátoru](#bilance-optimalizátoru)). Níže uvedená metoda funguje i ručně. Nic, co stojí tokeny, neběží, pokud to nespustíte, nebo nezapnete jednu ze dvou voleb, které jsou ve výchozím stavu vypnuté. |
| [Tokenová dieta](#tokenová-dieta) | **V modu od 0.2.0.** Stránka v panelu měří, co každý požadavek nese a relace projektu nikdy nepoužijí, na stisk nabízí vynechání nepoužívaných nástrojů a serverů MCP a označuje agenta, který stále naráží na stejnou chybu (viz [TOKEN_DIET.md](TOKEN_DIET.cs.md)). Nevolá žádný model a nestojí žádné tokeny. |
| [Zhuštění u prahu](#zhuštění-u-prahu) | **V modu od 0.2.0.** Na konci kola, kde kontext dosáhl prahu (ve výchozím stavu 50 %) a vzrostl o 200k tokenů nad poslední základ, panel zhustí sám (od 0.2.1 ve výchozím stavu zapnuto), nebo, s vypnutým přepínačem, říká, že se zhuštění vyplatí (viz [CONTEXT.md](CONTEXT.cs.md)). Přehrání skutečných přepisů odhadlo úsporu při 50 % na 15–18 % nákladů hlavních konverzací, před tím, co zhuštění ztratí. |
| [Nápovědy k delegování: model a effort pro podúlohy](#nápovědy-k-delegování-model-a-effort-pro-podúlohy) | **Výzkum, uzavřený.** Tři kroky jsou změřeny (listopad 2026). Model nápovědu následuje, když deleguje, ale deleguje zřídka a u úloh o jednom promptu delegování nic neušetřilo. U otázek na vyhledávání se malý model se středním effortem vešel do naší laťky velkého modelu za 3 % ceny. V testu A/B na realistických úlohách model delegoval jednou v 60 relacích a cenu nesnížila ani nápověda, ani směrování modem ([Co ukázal test A/B](#co-ukázal-test-ab)). Nic není postaveno. |

## Optimalizace znalostní báze

### Problém

Claude Code načítá instrukční soubor projektu do **každé** relace: `CLAUDE.md` a přes něj `AGENTS.md`. Každý univerzální subagent i každý agent workflow ho načítá znovu. Takový soubor roste s projektem, až je většina z něj relevantní jen pro pár úkolů. V prvním repozitáři, který jsme měřili, dosáhl 91 KB, asi 30 000 tokenů, načítaných do každé relace a každého agenta.

### Přístup

- **Malé jádro**, které potřebuje každý úkol, zůstává v instrukčním souboru.
- **Soubory témat** (`AI/*.md`) převezmou zbytek, jedno téma na soubor.
- **Mapa** v jádru uvádí pro každý soubor tématu úkoly, před nimiž je jeho čtení povinné.
- **„Vždy“:** několik pravidel, která musí dodržet každý úkol a která procházejí tématy, dostane v jádru jednořádkové shrnutí s odkazem na jejich soubor.

Jak skilly modu toto zakládají a udržují v pořádku, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md). Tato kapitola pokrývá ještě dvě věci:
- metodu, jak stávající instrukční soubor, který se rozrostl, přesunout do tohoto uspořádání bez ztráty čehokoli;
- jak poznat, zda se přesun vyplatil.

### Metoda

1. **Zálohujte.** Každý běh nejdřív zkopíruje soubory, kterých se dotkne. Instrukční soubory jsou často ignorované gitem nebo necommitnuté, takže se na git při jejich obnově nelze spolehnout.
2. **Před tím pořiďte soupis.** Rozeberte znalostní bázi na atomické položky, každá je pravidlo, rozhodnutí, fakt, poučení, postup nebo odkaz. Každá položka má:
   - tvrzení o jedné větě;
   - sílu: musí, měl by nebo informace;
   - přesnou citaci ze zdroje s jejím řádkem;
   - datum, kdo to rozhodl a důvod, pokud je text uvádí.

   Skript ověří, že každá citace existuje doslova ve zdroji a že je pokryt každý nadpis a odstavec.
3. **Fáze 1: přesun doslova.** Sekce se přesunou do souborů témat beze změny. Novým textem je jen mapa jádra, jeho jednořádková shrnutí („Vždy“) a jeho pracovní pravidla. Skript pak ověří, že každý neprázdný řádek starého souboru stále existuje, beze změny, v nových souborech.
4. **Porovnejte po.** Protože je přesun doslovný, citovaný řádek každé položky lze najít strojově. Její podmínka načtení vychází z mapy:
   - **ponechána v jádru:** načítá se vždy;
   - **přesunuta níž:** načítá se jen na svůj spouštěč;
   - **nedosažitelná:** nevede k ní žádný spouštěč;
   - **ztracena.**
5. **Fáze 2: zhustit, pečlivě.**
   - **Co jde:** opakování, zastaralý text, odkazy na sekci jen podle jejího názvu a rozvláčnost.
   - **Co zůstává:**
     - rozhodnutí o návrhu, i když ho kód provádí, protože kód neukazuje, že je to požadavek;
     - každé pravidlo, číslo, podmínka, důvod a datum.
   - **Záznam změn:** každá změna do něj jde, s druhem, starým textem slovo od slova, novým textem a proč.
   - **Kontrola:** skript ověří, že každý řádek starých souborů je buď stále tam, nebo vysvětlen v záznamu. Pak záznam přehraje: každá zaznamenaná změna, použitá na starý text, musí dát přesně nový text.
6. **Proveďte zkoušku znalostí.** Stejné otázky jdou staré i nové znalostní bázi, aby se zjistilo, zda model stále pravidla najde a použije (podrobnosti níže).
   - Po dělení stojí za svou cenu.
   - Po zhuštění ji spouštějte jen na souborech, které se zmenšily nejméně o 10 %.

#### Zkouška znalostí

- **Otázky ze starého soupisu:** několik na jádro a na každý soubor tématu. Naše první zkouška měla 60 otázek, 8 na jádro a 4 na každý soubor tématu.
  - **Scénářové otázky** (44 z 60): realistický malý úkol, jehož správná odpověď závisí na pravidle, aniž by je jmenoval. Například: „přidáte k řádku agenta `started 3m ago`: jakou barvu mají `3m` a `ago`?“
  - **Otázky na vybavení** (16 z 60).
  - Každá otázka má klíč odpovědi a podmínku „špatně, když“.
- **Dvě pískoviště.** Obě jsou místní klony repozitáře bez vzdáleného repozitáře. V jednom je starý instrukční soubor, ve druhém nové jádro a soubory témat.
- **Čerstvé relace bez rozhraní.** Každá otázka běží v nové relaci `claude -p` v každém pískovišti, dvakrát:
  - jsou k dispozici jen nástroje Read, Grep a Glob;
  - žádné servery MCP a žádná uložená relace.

  Log relace ukazuje, které soubory témat model četl.
- **Slepé hodnocení.** Samostatná relace v neutrální složce hodnotí čtyři odpovědi na každou otázku proti klíči. Vidí je pod zamíchanými štítky a nikdy nezjistí, která znalostní báze kterou napsala.
- **Regrese:** stará znalostní báze dosahuje v průměru alespoň o půl bodu lépe, když se prošlo počítá jako 1, částečně jako 0.5 a neprošlo jako 0.

### Odhad úspory

Úsporu lze odhadnout před dělením, z vlastní historie projektu, bez volání modelu. Claude Code uchovává místní přepis každé relace (`~/.claude/projects/<project>/`). Každý požadavek na model v něm zaznamenává své tokeny:
- zapsané do cache promptů;
- čtené z ní;
- vstup mimo cache;
- výstup.

Odhad přehraje tu minulou práci, jako by bylo na místě menší jádro.

- **Rozdíl na načtení (Δ):** o kolik tokenů méně nese vždy načtená část. Velikosti souborů dávají bezplatný odhad; měří ho dva krátké běhy bez rozhraní, jeden na uspořádání.
- **Které požadavky nesou instrukční soubor:**
  - hlavní relace, univerzální subagenti a agenti workflow ho načítají;
  - vestavění vyhledávací agenti (například Explore a Plan) a průvodcovští agenti ne.
- **Zapsáno, nebo čteno:**
  - Při studeném startu se soubor zapisuje do cache. To zahrnuje novou relaci či agenta, první požadavek po zhuštění a vypršelou cache. S jednohodinovou životností stojí zápis dvojnásobek ceny vstupu.
  - Při každém dalším požadavku se čte, za malý zlomek ceny vstupu.
  - Které z toho, ukazuje využití každého požadavku.
- **Advisor** čte předaný přepis mimo cache, takže každá konzultace platí za soubor cenou vstupu modelu advisora.
- **Co se vrací:**
  - Soubory témat, které úkol čte, zůstávají ve zbytku toho kontextu.
  - Jejich čtení může vyžadovat další kola a každé další kolo znovu čte celý kontext.

**Bez historie** (nový projekt nebo instrukční soubor zkopírovaný z jiného projektu) není co přehrát. Kontrola pak ukáže:
- zisk na událost: požadavek z cache, studený start, nový agent, konzultace advisora;
- obecné příkladové relace, označené jako příklady.

Říká také, že zatím neexistují žádná data projektu a že skutečný odhad stojí za spuštění po několika dnech práce.

#### Příklad: první repozitář

Je to projekce, ne měření. Vezme dva dny práce na repozitáři před dělením ($497 za ceny API) a přepočítá je s velikostmi souborů po něm.

| Souborů témat čtených na kontext | Čistá úspora | Zůstává kladná, dokud čtení nepřidají méně než |
|---|---|---|
| žádný (horní mez) | 6.0 % | 12.8 % více kol |
| 2 | 5.0 % | 10.7 % více kol |
| 4 | 4.0 % | 8.6 % více kol |
| všech 13 | −0.2 % | nikdy: prohrává i bez dalších kol |

- **Horní mez v tokenech:**
  - o 18 % méně zapsáno do cache;
  - o 6.5 % méně čteno z ní;
  - o 6.8 % méně vstupu advisora mimo cache.
- **Dlouhé hlavní relace získají málo.** Jejich kontext sahá do stovek tisíc tokenů, takže o 30 000 méně je malý podíl a čtení z cache je levné.
- **Nejvíc získají studené starty:** noví agenti, běhy bez rozhraní, vypršelá cache. V krátkých během zkoušky bez rozhraní stálo nové uspořádání na otázku o 44 % méně.
- **Čtení každého souboru tématu prohrává.** Dělení se vyplatí, jen když jsou spouštěče přesné.
- **Čistý výsledek závisí na dvou věcech, které ještě nebyly změřeny na skutečné práci:**
  - kolik souborů témat kontext čte;
  - kolik kol to přidá.

  Pozdější měření na skutečných relacích s novým uspořádáním tyto předpoklady nahradí. Jako každý odhad zde běží, jen když o něj požádáte. Týden po dělení k tomu došlo: [Příklad 5](#příklad-5-týden-skutečné-práce-po-dělení-listopad-2026).

### Co jsme se naučili (a co musí nástroj dělat)

1. **Nejdřív přesunout doslova, zhušťovat později.** Doslovný přesun lze skriptem prokázat jako bezeztrátový: 502 z 502 řádků v našem prvním dělení. Přeformulování tak prokázat nelze, proto jde druhé, se záznamem změn, po schválení první fáze.
2. **Vždy zálohovat.** V našem prvním projektu byly instrukční soubory ignorované gitem, takže by je git neobnovil.
3. **Dejte hodnotitelům soupisu jednu stupnici.**
   - Našich šest hodnotitelů, každý na svém dílu, označilo „musí“ mezi 12 % a 85 % podobného popisného textu, takže počty nešlo srovnávat.
   - Přehodnocení všeho v jednom průchodu, s jednou stupnicí a sdílenými příklady, to opravilo: 703 musí, 4 měl by, 254 informace.
4. **„0 nedosažitelných“ nic nedokazuje,** když mapa i soubory vycházejí ze stejného seznamu: každý soubor je dosažitelný z definice. Zda spouštěč na skutečný úkol zabere, ukážou jen testy chování.
5. **Kontrolujte souhrnné řádky.** Jednořádková shrnutí jádra jsou nový text. Dvě z našich prvních sedmi byla proti zdroji nepřesná. Pravidla, která zkreslila:
   - názvy modelů a znaky se nepřekládají;
   - tři znaky počasí jsou známou výjimkou z pravidla jedné buňky.
6. **Spouštěč pojmenujte podle tématu, ne jen podle souborů.**
   - Naše zkouška našla dva spouštěče, které jmenovaly soubory, ale ne téma. Otázka o logování oznámení nikdy neotevřela soubor oznámení, takže model neznal pravidlo, které přesně tento hook zakazuje.
   - Rozšíření obou spouštěčů to opravilo.
   - U průřezového pravidla, jehož porušení je drahé, fungovalo jednořádkové shrnutí „Vždy“ v jádru i tam, kde soubor tématu nebyl otevřen.
7. **Jediné skóre může skrýt mezeru ve znalostech.**
   - U jedné otázky selhaly obě verze podle přísného klíče. Ale stará citovala zakazující pravidlo a upozornila na konflikt, zatímco nová pravidlo vůbec neznala.
   - Hodnoťte zvlášť dvě věci: zda odpověď pravidlo **zná** a zda ho **dodržuje**.
   - Když úkol odporuje pravidlu, upozornění na konflikt a dotaz se počítají jako správné.
8. **Zkouška také nachází rozpory mezi znalostní bází a kódem.**
   - V naší zkoušce nová verze otevřela test a ohlásila, co skutečně dělá: testuje 7 šířek. Instrukční soubor říkal „každá šířka od 36 do 120“ a stará verze to opakovala.
   - Vypadalo to jako regrese. Bylo to chybné pravidlo a text jsme opravili.
   - Nástroj musí takové případy hlásit jako vlastní kategorii: znalostní báze a kód si odporují.
9. **Hodnocení je šumivé.** Stejná odpověď byla jednou ohodnocena „prošla“ a jednou „částečně“, podle odpovědí hodnocených vedle ní. Každou otázku opakujte, u každé verze nejméně dvakrát, a regresi počítejte, jen když je trvalá.
10. **Běhový nástroj musí přesně respektovat rozpočet.**
    - Náš první opakovaný běh počítal náklady dřívějších běhů dvakrát a zastavil se po jednom běhu. Opravili jsme to.
    - Spuštění všech prvních pokusů před jakýmkoli druhým znamená, že i zastavení rozpočtem nechá každou otázku zodpovězenou jednou v obou verzích.
11. **Experimentujte v pískovišti.** Použijte místní klony bez vzdáleného repozitáře, bez serverů MCP a s nástroji jen ke čtení, aby žádná zkušební relace nemohla nic odeslat, zveřejnit ani někam zapsat.
12. **Subagenti nemohou nahradit čerstvé relace.**
    - Subagent pracuje ve složce rodiče, dostává instrukce tak jako rodič a zdědí jeho rámování.
    - Jen samostatná relace bez rozhraní ukáže, jak se nová relace s danou znalostní bází chová, a jen ta hlásí své přesné tokeny a cenu.
13. **Buďte k úspoře upřímní.**
    - V hlavní konverzaci se instrukční soubor čte z cache, což stojí zlomek centu na požadavek, takže tam je úspora malá.
    - Je větší tam, kde startuje mnoho agentů nebo cache vychladne, a každá relace získá místo v kontextu.
    - Neslibujeme zisk v kvalitě.
    - U předplatného nemůžeme říct, o kolik pomaleji se limity čerpají.
14. **Velký zisk je dělení. Zhuštění je oprava.**
    - V obou projektech, které jsme měřili, dělení snížilo vždy načtený text o 86 % a 69 %.
    - Pečlivé zhuštění získalo 0.6 % a 2.2 %.
    - Jeho hodnotou je správnost: zastaralý text, rozpory a chybné odkazy zmizí.
15. **Pracujte tedy v tomto pořadí:**
    1. kontrola;
    2. dělení, když je jádro nad limitem velikosti a velká část patří jen k jednomu tématu;
    3. pak úklid, ručně nebo řízeně.
16. **Řádek mapy se platí v každé relaci.** Dejte mu jen soubor a jeho spouštěč. V jednom z našich dělení stál popis v každém řádku 6 KB na sedm řádků.
17. **Přehrajte záznam změn.** Kontrola řádků propásne změnu, která probíhá přes více řádků. Použití každé zaznamenané změny na starý text musí dát přesně nový text.
18. **Dělení neublížilo kvalitě na skutečných úlohách programování.** Ve 22 skutečných úlohách a 44 krátkých otázkách na dvou projektech porušila rozdělená verze nejvýše o 0.25 pravidla na běh víc a nikdy trvale nevynechala pravidlo. Dva její spouštěče nezabraly u úlohy, kterou měly pokrýt; zpřísnili jsme je a opakovaný běh přečetl oba soubory.
19. **Zda dělení šetří peníze, závisí na tom, co úloha čte zpět.** Úspora je to, co opustí jádro; cena je to, co úloha čte zpět, plus kolo za každý přečtený soubor. Kde z jádra odešlo 136 KB, stály skutečné úlohy o 20 % méně. Kde z jádra odešlo 35 KB a dva malé soubory z toho se četly v každém běhu, stály o 15 % víc.
20. **Ponechte v jádru, co potřebuje většina úloh, a malé soubory, které se čtou společně, dejte do jednoho.** Malý soubor, který čte každá úloha, nic neušetří: stejně skončí v kontextu a navíc stojí kolo.

### Příklad 1: první dělení (tento repozitář, listopad 2026)

> Tento repozitář drží své instrukční soubory, soubory témat a pracovní složku optimalizace lokálně (ignorované gitem), takže zde jmenované soubory nejsou na GitHubu. To je neobvyklé: většina projektů sdílí svou znalostní bázi v repozitáři a init modu to dělá ve výchozím stavu.

Všechna čísla pocházejí z jednoho repozitáře, Claude Opus 5.5 podle nastavení uživatele, a z cen API. U předplatného se stejná práce počítá do limitů využití.

| | Před | Po |
|---|---|---|
| Vždy načtený instrukční soubor | 91 340 bajtů | 12 740 bajtů (jádro) a 13 souborů témat po 3–11 KB |
| Tokeny promptu minimálního běhu bez rozhraní | 71 962 | 42 031 (**o 29 931 méně na načtení**) |
| Skóre zkoušky, po opravách z poučení výše | 0.96 | **1.00** |
| Cena zkoušky na otázku (průměr) | $0.214 | **$0.12** (o 44 % méně), s 5.5 kola místo 3.1 |

- **Údaj o tokenech promptu je hrubý strop.** Pochází z jednoho běhu na každé straně. Čistá úspora na načtení je asi 29 900 tokenů minus to, co úloha přečte ze souborů témat.
- **Claude Code zapisuje svou cache promptů s jednohodinovou životností.** Na Opus 5.5 to stojí $8 za milion tokenů, dvojnásobek ceny vstupu. Cena běhu s tím souhlasila na cent. Studený start tak stojí s menším jádrem asi o $0.24 méně.
- **Model přečetl soubor tématu, ke kterému otázka patřila, v 74–76 % běhů.** Kde ne, většinou stejně odpověděl správně z jádra nebo z kódu.
- **60 otázek zkoušky jsou krátké úlohy otázka–odpověď.** Dlouhá pracovní relace může ukázat jiný poměr.

**Co stálo zjistit to:**
- **Soupis:** šest paralelních agentů, celkem asi 796 000 tokenů, víc než náš dřívější odhad na celý běh.
- **Přehodnocení síly v jednom průchodu:** asi 164 000 tokenů.
- **Psaní zkoušky:** asi 203 000 tokenů.
- **Dva měřicí běhy:** $0.62.
- **Zkouška:** asi $45, včetně běhů, hodnocení, zkušebního běhu a vadného opakovaného pokusu, který jsme zahodili.

**Jednorázová cena soupisu a zkoušky je skutečná.** Zda se optimalizace vyplatí, se musí měřit na skutečné práci, ne předpokládat; týden takové práce měří [Příklad 5](#příklad-5-týden-skutečné-práce-po-dělení-listopad-2026).

### Příklad 2: zhuštění téže znalostní báze (listopad 2026)

Dva dny po dělení znalostní báze vyrostla na 115 KB. Spustili jsme na ní fázi 2, pečlivě, jak [metoda](#metoda) popisuje, v kopii v pískovišti: jedno volání modelu na soubor, každé vrací nový text a jeho záznam změn.

Co z toho vzešlo:
- **44 změn:** 16 odkazů nyní jmenuje soubor, 14 opakování se stalo odkazem na soubor, který pravidlo drží, 9 zastaralých pasáží a 5 rozvláčných.
  - Jedna ze zastaralých pasáží byla skutečná chyba v jádru: stále počítala jazyky z doby před přidáním jednoho.
- **Jen o 0.6 % menší** (654 bajtů ze 114 KB). Jádro se vůbec nezkrátilo. Zisk je v kvalitě, ne v tokenech.
- **Kontrola znalostní báze to předpověděla.** Ta kontrola je nyní skill `forge-kb-check` (viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md)). Její verdikt o jádru byl „uklidit ručně“, ne „rozdělit“ ani „zhustit“.
- **U 28 z 1 162 položek soupisu bylo dotčeno znění.** Nezávislý průchod našel 27 z nich v novém textu, přeformulovaných či sloučených. 28. byla věta o historii, odstraněná záměrně a zaznamenaná. Žádné pravidlo nebylo oslabeno.
- **Plnou zkoušku jsme vynechali.** Podle našeho vlastního pravidla běží jen na souborech, které se zmenší nejméně o 10 %, a žádný se nezmenšil.
- **Cena:** $7.90 (soupis toho, co přibylo od dělení $1.45, zhuštění $5.56, nezávislá kontrola $0.89).

**Co jsme se naučili:** zhuštění čerstvě rozdělené, ručně udržované znalostní báze získá málo. Čekali jsme, že se vyplatí u té, která dlouho nekontrolovaně rostla. U druhého, většího projektu se to také nevyplatilo (níže).

### Příklad 3: druhý, větší projekt (listopad 2026)

Zkusili jsme stejné kroky na kopii druhého, většího projektu. Je soukromý, takže se zde uvádějí jen čísla; jeho soubory, soupisy a zprávy zůstávají v pískovišti. Jeho hlavní instrukční soubor vyrostl na 50.8 KB, 3.3násobek výchozího limitu velikosti 15 KB. Jeho soubory témat držely dalších 1.56 MB.
- **Fáze 1 na jádru** (doslovný přesun do nových souborů témat):
  - Mapa dělení vzešla ze dvou běhů kontroly znalostní báze, sloučených a rozhodnutých jedním voláním modelu. Text pak přesunul skript.
  - **Jádro kleslo z 50.8 KB na 15.5 KB (−69 %).** Sedm nových souborů témat převzalo zbytek a kontrola řádků našla všech 368 řádků.
  - Verdikt kontroly se změnil z „rozdělit dál“ na „uklidit“.
- **Chyba na cestě.** V našem prvním pokusu vyšlo jádro na 19.3 KB, protože každý nový řádek mapy nesl dlouhý popis: 6 KB na sedm řádků. Řádek mapy se platí v každé relaci, takže nyní nese jen název a spouštěč.
- **Fáze 2, pečlivá, na jednom 25KB souboru tématu: jen o 2.2 % menší.**
  - 7 změn: 3 opakování a 4 zastaralé pasáže. Jedna z nich byla skutečný rozpor: staré pravidlo proti pozdějšímu rozhodnutí, který kontrola také hlásila. Pozdější rozhodnutí zůstalo a změna byla zaznamenána.
  - Z 216 položek soupisu souboru mělo 9 dotčené znění: 7 tam je a 2 byly záměrně odstraněny.
- **Lepší kontrola.** Naše kontrola řádků označila 3 řádky jako nezaznamenané. Změnil se jen konec každého a zaznamenaná změna probíhala přes několik řádků. Proto nyní také přehráváme záznam. Dal přesně nový text, tady i u všech 14 souborů prvního repozitáře.
- **Cena:** $4.73 (mapa dělení $1.06, kontrola $0.45, fáze 2 $3.22).

**Co ukazují oba projekty:**
- dělení přineslo velký zisk: −69 % vždy načteného textu tady, −86 % v prvním repozitáři;
- pečlivé zhuštění získalo v tokenech v obou případech málo (0.6 % a 2.2 %).

Poučení 14 až 17 výše pocházejí z těchto dvou projektů.

### Příklad 4: testy chování na skutečných úlohách programování (listopad 2026)

Zkouška v Příkladu 1 kladla krátké otázky. Tento test dal obě uspořádání téže znalostní báze skutečným úlohám programování: týž commit, týž prompt, Claude Opus 5.5 s vysokým effortem, každá úloha dvakrát na uspořádání, každý běh v čerstvé relaci bez rozhraní ve vlastním git worktree.

- **Dvě uspořádání:**
  - **jeden soubor:** jádro s každým souborem tématu připojeným doslova; kontrola řádků prokázala, že tam byl každý řádek;
  - **rozdělené:** jádro s mapou a soubory témat vedle něj.
- **Co jsme měřili:**
  - **Funguje to:** vlastní kontroly projektu (tady kontrola typů, validace a 711+ testů; u druhého projektu jeho sestavení a testy).
  - **Dodržel pravidla:** seznam 8 až 12 pravidel na úlohu, napsaný před běhy, hodnocený slepým voláním modelu, které vidělo rozdíly pod náhodnými písmeny.
  - **Co to stálo** a největší kontext běhu.
  - **Které soubory témat četl.**
- **Pravidlo verdiktu bylo stanoveno předem.** Dělení se „vyplatí“, pokud poruší nejvýše o 0.5 pravidla na běh víc, nikdy trvale nevynechá pravidlo (porušené v obou jeho bězích, zatímco verze s jedním souborem ho neporušila v žádném), funguje nehůř a nestojí víc.

| | Tento repozitář | Druhý projekt |
|---|---|---|
| Jádro, jeden soubor / rozdělené | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Odešlo z jádra | 136 KB | 35 KB |
| Krátké otázky (cena) | −44 % (zkouška, Příklad 1) | −18 %; každé uspořádání dalo 1 slabší odpověď z 22 |
| Skutečné úlohy | 3 úlohy × 2 uspořádání × 2 běhy | 2 úlohy × 2 uspořádání × 2 běhy |
| Skutečné úlohy, cena | **−20 %** | **+15 %** |
| Skutečné úlohy, největší kontext | −29 % | +9 % |
| Porušená pravidla na běh, rozdělené minus jeden soubor | +0.17 | +0.25 |
| Trvalá vynechání | žádná | žádná |
| Funguje | všech 12 běhů prošlo každou kontrolou | každý běh ohodnocen „dobrý“ |
| **Verdikt** | **vyplatí se** | **nevyplatí se, jen podle ceny** |

**Proč se cena otočila:**
- V tomto repozitáři úloha četla 4 nebo 5 souborů témat, 27–46 KB, mnohem méně než 136 KB, které dělení z jádra odebralo.
- U druhého projektu odešlo z jádra jen 35 KB. Úloha backendu četla zpět 6 nebo 7 souborů, jeden po druhém, a potřebovala 12 až 22 dalších kol. Každé kolo znovu čte kontext z cache: 1.35 milionu tokenů z cache místo 1.0 milionu.
- Dva malé soubory pravidel, asi 3 KB každý, se četly ve všech čtyřech rozdělených bězích, backendových i frontendových. V praxi je potřebuje každá úloha; v jádru by stály méně.
- U krátkých otázek bylo dělení levnější v obou projektech, protože je málo kol a každé volání nese menší jádro.

**Dva spouštěče selhaly, pak opraveny.** V tomto repozitáři dva soubory témat nebyly přečteny v žádném ze dvou běhů úlohy, ke které patřily: jedna úloha změnila existující hook bez přidání nového, druhá změnila řádek, který kreslí i druhý vzhled panelu. Ani jedno nezpůsobilo víc porušených pravidel než verze s jedním souborem. Oba spouštěče jsme rozšířili, aby tyto případy jmenovaly, a opakovaný běh obou úloh přečetl oba soubory ($4.10).

**Chyby v měření:**
- **Hodnotitel ořezával dlouhé rozdíly.** Rozdíly jedné úlohy měly asi 140 KB, protože slova jazyka leží na jednom dlouhém řádku, a náš hodnotitel ořezával vstup na 60 KB. Zprvu byl každý běh té úlohy ohodnocen 5 porušenými pravidly, protože rozdíl „práci neukazoval“. Běhový nástroj nyní páruje dlouhý změněný řádek s jeho starou verzí podle klíče a ukazuje jen položky, které se změnily (asi 31 KB, nic neořezáno). Ta úloha byla ohodnocena znovu.
- **Strojová kontrola byla příliš přísná.** Očekávala změněný jazykový soubor. Jeden běh místo toho použil existující slovo, což slepý hodnotitel právem přijal.
- **Výsledek zkušebního běhu ležel ve skutečné složce výsledků,** takže skutečné kolo by tu otázku přeskočilo. Zkušební běhy nyní píší do vlastní složky.
- **Procesní přehmat, ne mezera ve znalostech:** v opakovaném běhu jeden běh nespustil kontrolu typů po své poslední úpravě a nechal chybu typu ve vlastním novém testu. Pravidlo, které porušil, je v jádru, v obou uspořádáních.

**Cena:** asi $65 za ceny API: skutečné úlohy a jejich hodnocení $26.0 tady a $19.6 u druhého projektu, krátké otázky $13.7, opakovaný běh spouštěčů $4.10 a příprava asi $1.6.

**Co to znamená pro nástroj:** dělení je pro kvalitu bezpečné, ale jeho úsporu je třeba před dělením odhadnout. Odhad poměřuje, co opustí jádro, s tím, co by úlohy projektu četly zpět. Část, kterou potřebuje většina úloh, zůstává v jádru a malé části, které se čtou společně, jdou do jednoho souboru.

### Příklad 5: týden skutečné práce po dělení (listopad 2026)

Projekce v části [Odhad úspory](#odhad-úspory) musela předpokládat, kolik souborů témat kontext čte a kolik kol to přidá. Týden po dělení v [Příkladu 1](#příklad-1-první-dělení-tento-repozitář-listopad-2026) jsme skutečnou práci toho týdne v tomto repozitáři přehráli z jeho místních přepisů, bez volání modelu. Každá iterace modelu se počítá tak, jak proběhla, s jádrem a dosud přečtenými soubory témat ve svém kontextu. Proti ní stojí jádro v jednom souboru, které nese každý soubor tématu v každé iteraci, za cenu, kterou ta iterace zaplatila za svůj prompt.

| | Týden skutečné práce (2026-11-22 až 2026-11-29) |
|---|---|
| Kontexty, které nesou znalostní bázi | 125: 34 hlavních relací mezi zhuštěními, 82 subagentů, 9 agentů workflow |
| Iterace modelu | 5 339 |
| Jejich skutečná cena, za ceny API | $603.74 a $22.78 za advisora |
| Iterace, které zapsaly prompt do cache | 6.7 % (3.4 % ve dvou dnech, které projekce přehrála) |
| Soubory témat přečtené hlavní relací | v průměru 2.5, medián 1; v polovině z nich žádný |
| Soubory témat přečtené subagentem | nejvýše 1; v 34 z 91 žádný |
| Kola, která jen četla soubory témat | 29, 0.5 % iterací, $3.20 |
| **Čistá úspora dělení** | **$122.61, 20.3 % skutečné ceny** (32.6 % jako horní mez, s každým souborem tématu v dnešní velikosti) |

- **Trojnásobek až pětinásobek projekce,** která dala 4–6 %. Rozdíl tvoří studené starty: noví subagenti a cache vypršelá během dlouhé pauzy zapisovali celý prompt do cache dvakrát častěji než ve dvou dnech, které projekce přehrála. Zápis stojí za stejné tokeny 25–40krát víc než čtení.
- **Čtení zůstala vzácná.** Polovina hlavních relací nečetla žádný soubor tématu a kola, která jen nějaký četla, tvořila 0.5 % práce. Žádné z rizik, která projekce jmenovala, se za celý týden neprojevilo.
- **Podíl se mění s prací.** Po šesti dnech byl 23.8 %. Dlouhá hlavní konverzace posledního dne, s kontextem o několika stech tisíc tokenů, nesla znalostní bázi jako malou část svého promptu a čtrnáct překladatelských agentů přečetlo každý jeden soubor tématu.
- **Meze měření:** soubory témat během týdne rostly a jejich velikost v každém okamžiku je odhadnuta na přímce mezi třemi změřenými body; týden nebyl průměrný (mnoho subagentů, živé kontroly, překlady); a měří cenu, ne kvalitu, kterou měřil Příklad 4.

### Bilance optimalizátoru

Skill `forge-kb-optimize` (0.2.0) má poučení z Příkladu 4 zabudované. Než navrhne dělení, odhadne bilanci pro jednu relaci projektu:
- **Vzorek:** nejnovějších 30 požadavků projektu z jeho místních přepisů. Model řekne, které z plánovaných souborů by každá úloha četla; úloha, jejíž text o jejím předmětu nic neříká, se vynechá. Bez zaznamenané práce model sám napíše 15 typických úloh.
- **Zisk:** každý přesunutý soubor ušetří své tokeny při každém požadavku relace, která ho nečte.
- **Cena:** relace, která ho čte, zaplatí **4 další kola**, každé znovu čte kontext relace; a řádek mapy každého nového souboru se načítá do každé relace.
- **Pravidla:** soubor, který by četla polovina úloh, zůstává v jádru; malé soubory čtené společně se stanou jedním.
- **Verdikt:** dělení se navrhne od čisté úspory 10 % toho, co jádro stojí relaci.

**Kalibrace, zdarma, na bězích Příkladu 4.** Každý běh se počítal jako jedna úloha vzorku, se soubory, které skutečně četl:

| Dalších kol na čtení | Tento repozitář | Druhý projekt |
|---|---|---|
| 1 | +66 % | +27 % |
| 2 | +63 % | +17 % |
| 3 | +60 % | +6 % |
| **4** | **+57 %: rozdělit** | **−4.7 %: ponechat** |
| 6 | +52 % | −26 % |

- 4 je nejmenší celé číslo, které dává oběma projektům jejich změřené znaménko. Samotné běhy měly 1.8 a 2.9 dalšího kola na čtení.
- Po použití pravidel si druhý projekt ponechal své dva vždy čtené soubory pravidel v jádru a nenavrhl žádné dělení. Všechny tři úlohy programování tohoto repozitáře měnily panel, takže se tři soubory témat četly v každém běhu a pravidla by je ponechala v jádru.
- **Vzorek skutečné práce záleží.** V zaznamenaných relacích tohoto repozitáře (24 z nich) nečetlo žádný soubor tématu víc než 21 % relací. Tři úlohy, které se všechny dotýkají téže oblasti, jsou chabý vzorek.

**Validace** (běhy bez rozhraní, $3.23):

| Případ | Výsledek |
|---|---|
| Starý jednosouborový základ tohoto repozitáře (91 KB) | „rozdělit“, +49.6 %: jádro 89.5 → 10.3 KB, 8 nových souborů; zápis přesunul 509 z 509 řádků slovo od slova |
| Původní jádro druhého projektu (50.8 KB) | „ponechat, jak je“, +6.2 %: pravidla, která potřebuje každá úloha, zůstala v jádru; rada je zvýšit limit velikosti |
| Malá, uklizená znalostní báze (2.9 KB) | není co dělit; plný průchod nenašel nic k opravě |
| Rozdělená znalostní báze tohoto repozitáře | úklid opravil 4 zastaralé odkazy z kontroly 2 úpravami; záznam se přehrál přesně |

Opraveny byly čtyři drobné závady, které běhy ukázaly: skript spuštěný přes špatný nástroj shellu, subagent, který zkusil příkaz shellu místo čtení, nejasná zpráva u prázdného seznamu úprav a seznam, který ukazoval prvních 80 znaků dlouhého řádku, takže změna uprostřed nebyla vidět.

**Soubory témat nad svým limitem velikosti (0.2.1).** U druhého projektu bylo jádro po dělení v pořádku, ale jeho soubory témat narostly na 1.7 MB, 14 z nich nad svůj limit velikosti 25 KB, a žádné tlačítko na ně nesáhlo. Optimalizátor teď dělí i je, o jednu úroveň a po sekcích, jak to nejdřív na žádost uživatele ručně udělala jedna relace. Co ukázal projekt a jeho validace a živá kontrola na kopii pořízené před tím ručním dělením:
- **Na místě v jádru záleží.** Na kopii první plán ponechal každý přesun ručního dělení a šel mnohem dál: 62 nových souborů, jejichž věty v mapě by jádro dostaly přes jeho limit velikosti. Zapsány byly čtyři jeho položky. Od té doby se model dozví, kolik místa jádro má, a další plán navrhl 7 nových souborů: jádro vyrostlo z 19.1 na 19.6 KB, pod svým limitem 20 KB. Ze 13 souborů nad limitem jich 5 rozdělil a 8 ponechal celých, každý s důvodem (jedna sekce bez podsekce, nebo ho nečetla žádná zaznamenaná relace).
- **Dělení souboru tématu přinese v tokenech málo.** Soubor tématu se platí, jen když ho úloha čte. Každé z 5 dělení bylo odhadnuto jako malá ztráta, mezi 8k a 128k tokeny za relaci ($0.00–0.03), a bylo navrženo jen kvůli limitu velikosti. Limit velikosti má přesto svůj důvod: nástroj Read v Claude Code vrátí najednou asi 25k tokenů, takže větší soubor se nikdy nepřečte celý.
- **Kontrola se točila v kruhu.** Na projektu po ručním dělení napočítala 67 opakování: z toho 42 nadpisů, které dělení záměrně nechává na místě, 4 hlavičkové řádky nových souborů, 1 ukazatel přesunuté sekce, 19 záznamů stejné podoby, které úklid už dvakrát ponechal, a 1 skutečné opakování ponechané záměrně. Kontrola teď nadpisy a hlavičkové řádky vynechává a nález, který úklid ponechá, se zaznamená a vynechá z verdiktu, dokud se jeho text nezmění. Na kopii se po opravách verdikt ustálil po jednom úklidu.
- **Jedno kolo, ne dvě.** První živý plán po svém dělení nechal 5 souborů nad limitem, takže další kontrola žádala další plán. Dělení, které nechá soubor nad limitem, teď musí buď dělit dál, nebo říct, proč ten soubor zůstává celý, a dělení, které člověk vynechá, se zaznamená jako ponechané celé.
- **Cena:** validace na kopii $11.21 v bězích bez rozhraní; živá kontrola asi $5.

### Meze tohoto experimentu

- **Jeden model.** Zkouška kladla krátké otázky; test chování (Příklad 4) dal skutečné úlohy programování, ale jen 2 nebo 3 úlohy na projekt, každá dvakrát na uspořádání.
- **Zkouška běžela jen na prvním repozitáři.** Druhý projekt byl zkontrolován strojově a nezávislým průchodem modelu a účastnil se testu chování.
- **Fáze 2 proběhla** pečlivě, na rozdělené znalostní bázi prvního repozitáře a na jednom souboru tématu druhého projektu.
- **Odhad úspory je projekce minulé práce,** ne měření práce provedené s novým uspořádáním.
- **Hodnotitel je sám model.**
- **Bilance optimalizátoru je kalibrována na dvou projektech** a hrstce běhů. Po dělení měří skutečná čtení sekce kontroly „Topic file reads“.
- **Dál:** skutečné pracovní relace s novým uspořádáním, měřené z místních přepisů.

### Kam data jdou

- **Všechno běží na vašem počítači,** přes váš vlastní Claude Code. Volání modelu jsou ta, která za vás Claude Code dělá; mod nic neposílá nikam jinam.
- **Odhad úspory** jen čte místní přepisy Claude Code projektu a nevolá žádný model.
- **Zálohy, soupisy, zprávy, odhady a výsledky zkoušek** zůstávají v projektu (`AI/.kb/`).
- **Postup nic nekommituje ani nepushuje.**
- **Totéž platí pro skilly modu** (viz [PRIVACY.md](../PRIVACY.md)).

## Tokenová dieta

### Problém

Každý požadavek nese nástroje relace, nejen konverzaci: popisy vestavěných nástrojů, řádek pro každý nástroj, který lze načíst na požádání (většina nástrojů serverů MCP), instrukce serverů MCP, seznam skillů, vlastní agenty. Cache promptů to dělá po prvním požadavku levným, ne zadarmo: čte se z cache při každém požadavku, znovu se zapisuje vždy, když začne relace nebo agent či když cache vyprší, a každý subagent nese svou vlastní kopii. V daném projektu se mnoho z toho nikdy nepoužije.

### Co jsme změřili nejdřív

Místní přepisy Claude Code vedle konverzace zaznamenávají tvar každého požadavku: jeho systémové bloky, jeho úplný seznam nástrojů a seznamy, které připojuje. Co projekt nese a co používá, lze tedy měřit zdarma, bez požadavku na API.

V repozitáři, který jsme měřili (30 interaktivních relací za deset dní, asi 12 900 požadavků), nesl nejnovější požadavek:

| Co nese každý požadavek | Velikost | Nikdy nepoužito v těchto relacích |
|---|---|---|
| Schémata nástrojů (21) | ~24.2k tokenů | 4 vestavěné nástroje, ~3.6k tokenů |
| Seznam nástrojů načítaných na požádání (366 názvů) | ~3.9k tokenů | 15 celých serverů MCP, asi 110 nástrojů, ~1.2k tokenů |
| Instrukce serverů MCP (5) | ~2.2k tokenů | všechny |
| Seznam skillů (47) | ~6.1k tokenů | 42 z nich |
| Seznam vlastních agentů (7) | ~1.1k tokenů | většina z nich |

Asi 4.8k tokenů na požadavek by šlo bezpečně vynechat (nepoužívané vestavěné nástroje a řádky nepoužívaných serverů), asi 7k s instrukcemi serverů. Při asi 9 000 požadavcích týdně a ceně čtení z cache použitého modelu je to zhruba $9–13 týdně, plus zápis do cache na relaci. Je to dolní mez: subagenti nesou stejné nástroje.

Tytéž přepisy ukazují, jak často se agent zasekl: ve 142 interaktivních relacích ve 24 projektech na stejném počítači přehrání našeho pravidla smyčky vyvolalo **0.28 oken „zdá se zaseknutý“ na 10 relací**. Ze čtyř byla tři skutečná (tentýž časový limit MCP čtyřikrát či pětkrát), jedno hraniční. A skoro nenašlo žádný fakt o prostředí, který by stál za naučení (chybějící program a tvar, který funguje): ani jeden nebyl potvrzen ve třech relacích. Vzorek je práce jednoho pečlivého člověka, většinou na velkém modelu; jiní mohou vidět víc obojího.

Takže před stavbou jsme stanovili rozhodovací čísla: znak smyčky by dostal zvuk a oznámení, jen nad jedno zaseknuté okno na 10 relací, a fakta o prostředí by se stavěla, jen kdyby vznikla v třetině projektů s pěti či více relacemi. Nestalo se ani jedno: postaveno bylo jen počítadlo znaku smyčky a fakta čekají.

### Co vynechání nástroje dělá s cache

Ověřili jsme to běhy bez rozhraní na malém modelu, celkem asi $0.04:

- **Mod může nástroj z relace vyjmout** (jeho hook `tool.list`): další požadavek nese o 3 schémata méně, nebo u serveru MCP řádky jeho nástrojů v seznamu na požádání (92 názvů místo 111). Instrukce serverů zůstávají: lze je jen měřit.
- **Běžící konverzace si ponechá nástroje, které už deklarovala,** do svého dalšího zhuštění a její cache vydrží. Nástroje, které byly jen uvedeny v seznamu, ze seznamu zmizí při dalším kole, s krátkou poznámkou připojenou ke konverzaci, ne přepsáním.
- **Ani obnovená konverzace nepřepisuje svou cache.**
- **Jeden řádek seznamu na požádání stojí 10–11 tokenů** (40–45 znaků).

Nástroje se tedy vynechávají jen na stisk a stránka říká, že se změna projeví od další relace nebo zhuštění.

### Kdy se nástroj navrhne

Nástroj se navrhne, jen když se od jeho posledního použití bez něj obešlo alespoň 10 interaktivních relací po dobu alespoň 14 dnů; vzácný nástroj, jehož chybění by bolelo, žádá trojnásobek. Pracovní plocha, vlastní nástroje člověka a web se nikdy nenavrhují.

**Poučení ze stavby:** měření drží nejnovějších 30 relací a rušný projekt naplní 30 relací asi za týden (deset dní v našem repozitáři, osm v jiném). „14 dnů“ tedy nešlo nikdy splnit a nikdy by se nic nenavrhlo. Celou historii je příliš velké číst znovu a znovu (několik set megabajtů až pár gigabajtů přepisů na projekt). Oprava místo toho vede malou účetní knihu: každou přečtenou relaci podle jejího dne a poslední den použití každého nástroje, po dobu 60 dnů. Plní se stejným přírůstkovým čtením a umožňuje, aby důkaz sahal přes víc dnů než okno. Při čerstvé instalaci přijde první návrh, až se nashromáždí dva týdny historie.

**Co jsme viděli naživo:**

- Měření přečetlo 362 MB přepisů asi za dvě sekundy; další čtení, bez čehokoli nového, bylo okamžité.
- Vynechaný nástroj zmizel ze seznamu nástrojů nové relace: log enginu řekl `6 removed` a počet nástrojů MCP v rozpisu kontextu klesl o pět nástrojů vynechaného serveru.
- Přepínač působí hned: když jsou nástroje vynechány, start či znovunačtení modu požádá engine znovu o nástroje relace; počet se při přepínání přepínače pohyboval tam a zpět mezi dvěma čísly.
- Dvě chování enginu utvářela kód: engine žádá o seznam nástrojů nejvýše jednou za kolo, takže nástroj vrácený hned po vynechání se vrátí až při dalším kole; a vlastní čtení seznamu nástrojů modem přeskakuje vlastní hook modu, takže měření vynechává, co bylo vynecháno, z vlastního záznamu.

### Důkazy pro pravidla znalostní báze

Učení znalostní báze teď může pravidlu o příkazu nebo prostředí dát detektor: vzory na příkazech shellu a jejich výstupu pro to, kdy na pravidle záleží, kdy obstálo a kdy ne. Skript učení detektor přijme, jen kde obstál alespoň ve dvou z relací projektu, a kontrola každý počítá v nejnovějších 30 interaktivních relacích (viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md#důkazy-pro-pravidla)).

Placená validace na malém projektu s pastí ($0.76 celkem, listopad 2026): dvě relace na malém modelu spustily testy příkazem, který tam selhává, a našly tvar, který funguje; učení na velkém modelu napsalo záznam s důkazy a detektorem a skript ho přijal na čtyřech relacích. První znění skillu udělalo z „odporujícího“ vzoru detektoru právě tu chybu, která pravidlo naučila, což ho potvrzuje; znění bylo opraveno a opakovaný běh dal správný detektor. Když relace past nepotkaly, učení nenapsalo nic, jak říká jeho laťka.

### Co nedělá

Nevolá model, nic nemění bez stisku, nikdy se nedotkne nástrojů běžící konverzace, nezapisuje pro ně soubor a nikdy nezastaví agenta. Co čte a uchovává, je v [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Zhuštění u prahu

### Problém

Každý požadavek čte celou konverzaci z cache promptů. Na token je to levné, ale platí se to znovu při každém požadavku, takže dlouhá konverzace stojí s každým kolem víc. Zhuštění nahradí konverzaci shrnutím a každý požadavek po něm nese méně. Claude Code zhušťuje sám jen blízko limitu okna (v našich přepisech při 93–97 %) nebo asi po hodině nečinnosti. V okně 1M může konverzace nést několik set tisíc tokenů dávno předtím.

Zhuštění má i svou cenu: volání shrnutí, nový základ zapsaný do cache, čekání (83 sekund v mediánu) a podrobnosti, které se ztratí, takže Claude možná bude znovu číst soubory. Otázka zněla, zda se dřívější zhuštění vyplatí, a od jakého bodu.

### Co jsme změřili nejdřív

Místní přepisy Claude Code zaznamenávají využití každého požadavku a každé zhuštění s tokeny před ním a po něm. Pravidlo tedy šlo zdarma přehrát, ještě než se cokoli postavilo:

- **Přehrání:** každá hlavní konverzace, požadavek po požadavku, s pravidlem ověřeným na konci každého kola. Vlastní zhuštění Claude Code zůstávají, kde byla, jako skutečná vynulování.
- **Cena vloženého zhuštění:** čtení kontextu za cenu čtení z cache, shrnutí o velikosti mediánu skutečných zhuštění (25k tokenů) za cenu výstupu a zápis nového základu do cache.
- **Základ**, co požadavek nese hned po zhuštění (většinou nástroje a instrukce): medián základů viděných po skutečných zhuštěních, alespoň nejmenší požadavek relace plus shrnutí. To je opatrná volba; počítat jen to druhé změnilo výsledek o méně než jeden procentní bod.
- **Úspora:** každý pozdější požadavek neplatí za tokeny, které zhuštění odebralo, za cenu, kterou za ně skutečně platil (čtení z cache, zápis do cache nebo vstup), a volání advisora stejně, až do výše jejich vlastního vstupu.

**Repozitář, který jsme měřili** (60 dní: 29 hlavních konverzací, 6 362 požadavků, $961 v cenách API s advisorem; 26 skutečných zhuštění):

| Práh | Nová zhuštění | Jejich cena | Úspora (požadavky + advisor) | **Čistě** | Podíl nákladů | Přidané čekání |
|---|---|---|---|---|---|---|
| 20 % (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1 % | 109 min |
| 30 % | 42 | $58 | $241 + $44 | **$227** | 23.6 % | 56 min |
| 40 % | 28 | $39 | $204 + $35 | **$201** | 20.9 % | 37 min |
| **50 %** | **18** | **$25** | **$149 + $22** | **$146** | **15.2 %** | **24 min** |
| 60 % | 11 | $16 | $126 + $17 | **$127** | 13.2 % | 15 min |
| 75 % | 9 | $13 | $76 + $16 | **$79** | 8.2 % | 12 min |

**Všechny projekty na stejném počítači** (131 hlavních konverzací, z toho 80 v okně 1M, 78 778 požadavků, $11 811 v cenách API; 252 skutečných zhuštění, z toho 231 vlastních zhuštění Claude Code), s pojistkou 200k tokenů:

| Práh | Nová zhuštění | **Čistě** | Podíl nákladů | Přidané čekání |
|---|---|---|---|---|
| 30 % | 499 | $2 741 | 23.2 % | 665 min |
| 40 % | 347 | $2 481 | 21.0 % | 463 min |
| **50 %** | **232** | **$2 062** | **17.5 %** | **309 min** |
| 60 % | 176 | $1 762 | 14.9 % | 235 min |
| 75 % | 129 | $1 024 | 8.7 % | 172 min |

Rozhodovací číslo jsme stanovili před přehráním: funkce se postaví, jen pokud práh mezi 30 % a 60 % ušetří víc než 10 % nákladů hlavních konverzací. Splnily to všechny. Pod 40 % úspora skoro neroste, zatímco zhuštění i čekání ano; výchozí hodnotou zůstává 50 %.

**Co přehrání nevidí:** soubory čtené znovu po zhuštění, ztracené podrobnosti a kvalitu odpovědí. Ani čekání na subagenty při práci, které jen snižuje počet zhuštění. Čísla jsou tedy horní mez pro peníze a o kvalitě neříkají nic. Proto panel nejdřív vyšel s tipem jako výchozím stavem (0.2.0); od 0.2.1 ve výchozím stavu zhušťuje sám a jeden přepínač tip vrátí.

### Pravidlo

- **Práh:** podíl kontextového okna, ve výchozím stavu 50 %, od 20 % do 90 % po krocích 5, nebo vypnuto.
- **Pojistka:** kontext musí také vzrůst o 200k tokenů nad poslední základ. Základ v přehrání měl 67–139k tokenů, 7–14 % okna 1M, ale 35–70 % okna 200k, takže bez pojistky by nízký práh zhušťoval okno 200k po každém kole. S ní okno 200k skoro nikdy podmínku nesplní a vlastní zhuštění Claude Code tam stačí. V okně 1M na pojistce nad 30 % záleží zřídka.
- **Nikdy nad 90 %:** tam má přednost vlastní zhuštění Claude Code.
- **Jen na konci kola, změřeno:** ne když pracuje subagent nebo běh workflow (jeho výsledek by přišel do konverzace, která už je shrnutá), ne když zhuštění čeká nebo běží, a ne do 10 minut od posledního.
- **Ve výchozím stavu samo (od 0.2.1):** mod sám spustí `/compact`, bez zvuku a toastu. S vypnutým automatickým přepínačem tip: `▾` v hlavičce pulzuje, stránka kontextu říká, kolik zhuštění teď ušetří na požadavek (tokeny nad základem za cenu čtení z cache), a jednou za cyklus zazní zvuk a přijde toast.
- **Dva profily:** globální volby, nebo vlastní nastavení relace, které od 0.2.1 platí ve výchozím stavu. Relace si při svém startu ponechá kopii obou, takže změna provedená v jiné relaci dorazí jen do nových relací a `/resume` pokračuje s tím, co relace měla.

### Co ukázala živá kontrola

Živá kontrola v okně 1M stála celkem asi $4.70, většinou za naplnění kontextu:

- **Čerstvá relace** začala na 77.8k tokenech (8 %), takže její základ byl 77.8k a žádný tip nemohl přijít pod asi 28 % (základ + 200k), ať byl práh jakýkoli.
- **Naplnění kontextu** čtením tří velkých zdrojových souborů ho dostalo na 452k tokenů za $3.42. Odhadovali jsme asi 220k tokenů a $2–2.50: čtečka souborů čísluje každý řádek a text jazykových souborů je hustý na tokeny, takže to dalo 374k.
- **Tip** přišel na konci dalšího kola, při 45 % s prahem 40 %: toast, že zhuštění ušetří asi $0.07 na požadavek (374k tokenů nad základem za $0.20 za milion), zvuk, pulzující `▾` a žlutý řádek na stránce. Kolo po něm nezopakovalo toast ani zvuk.
- **Zhuštění samo** proběhlo na konci dalšího kola, jakmile byl přepínač zapnutý: 452 567 tokenů dolů na 17 005 za 48 sekund, asi za $0.41. Další požadavek změřil nový základ, 78.1k.

Čtyři věci, které nás naučila, každá opravená před vydáním:

- **Mod rozhoduje jen na konci kola**, kde přijde čerstvé měření a Claude je nečinný. Zapnutí automatického režimu nic neudělalo, dokud neskončila další odpověď, což vypadalo jako chyba. Řádek `Další` na stránce teď říká, co přijde, jakmile kontext překročí bod (`na konci kola: zhuštění`, `na konci kola: tip`, nebo `dosaženo`, když tip přišel), ne jen kde bod leží.
- **Mezi zhuštěním a dalším požadavkem** ještě žádný základ není. Stránka říkala `zatím žádné`, což se četlo jako chyba; teď říká `změří se při dalším požadavku`.
- **`~` kontextu** (odhad, dokud ho požadavek nezměří) se ztratil, když se řádek kontextu přesunul na stránku, takže stránka ukazovala odhad jako měření; je zpět.
- **Zvuk tipu** se řídil globální volbou místo platného profilu, takže ho vlastní profil relace nemohl ztlumit; teď se řídí profilem, jako toast.

### Co nedělá

Nečte žádný soubor a nevolá síť. Bez automatického přepínače nic nespouští: zhuštění potvrzujete vy. S ním spouští `/compact`, jako byste ho napsali, jen na konci kola a nikdy, když pracuje agent.

## Nápovědy k delegování: model a effort pro podúlohy

> **Výzkum, uzavřený.** Nic není postaveno. Tři kroky plánu níže proběhly: test nosiče ([Co ukázal test nosiče](#co-ukázal-test-nosiče)), žebřík modelů a effortu ([Co ukázal žebřík](#co-ukázal-žebřík)) a test A/B na realistických úlohách ([Co ukázal test A/B](#co-ukázal-test-ab)). Test A/B nenašel žádnou úsporu, takže poslední krok neproběhne.

### Myšlenka

Když lze požadavek rozdělit, model by části mohl předat subagentům a každé části dát model a úroveň effortu, které se k ní hodí. Hledání v souborech či databázi nepotřebuje nejschopnější model na nejvyšším effortu.

Nápověda by se k modelu dostala jedním ze tří způsobů (viz níže):
- s požadavkem, jako krátká poznámka, kterou mod přidá;
- v instrukcích projektu;
- nebo ji mod použije sám, podle druhu agenta.

Je to štíhlý opak režimu „všechno paralelně“:
- uplatní se, jen když dělení dává smysl;
- používá málo agentů;
- každý agent dostane nejlevnější nastavení, které svou část ještě dobře zvládne.

### Kam jdou peníze

Čísla pocházejí z místních logů Claude Code tohoto repozitáře, za ceny API, před jakoukoli změnou:
- **Asi 80 % ceny tvořila hlavní konverzace** a asi 20 % subagenti.
- **Více než polovinu veškeré ceny tvořilo opětovné čtení kontextu z cache promptů.** Zápis do cache byl asi čtvrtina. Veškerý výstup, včetně uvažování, byl asi pětina.
- **Uvažování subagentů tvořilo asi 4 % ceny.**
- **Model sám nikdy nezvolil model ani effort pro subagenta.** Každý subagent zdědil hlavní model a effort relace.

Co to znamená pro možné zisky:
- **Snížení effortu subagentů má samo o sobě malý strop.** Větší jen tehdy, když zároveň snižuje kola a čtení, a to zatím nevíme.
- **Levnější model pro subagenty hledání a výzkumu má větší strop.** Tokeny malého modelu stojí zlomek tokenů velkého.
- **Delegování, které drží hlavní kontext malý, míří na největší blok,** ale je to hypotéza, ne zjištění. Delegování také něco stojí: každý subagent začíná za studena, se systémovým promptem a instrukcemi projektu.

### Tři způsoby, jak nápovědu nést

1. **Řádek v instrukčním souboru projektu.**
   - Instrukce nástrojů Claude Code dovolují modelu nastavit effort subagenta, jen když o to požádá uživatel, instrukce projektu nebo skill, takže je to přijatý zdroj.
   - Vidí ji i jiné nástroje, které čtou `AGENTS.md`.
2. **Krátká poznámka, kterou mod připojí k promptu, který člověk napsal.** Nikdy se nepřipojuje ke zprávám samotného enginu a zůstává v konverzaci, takže se měří i její vlastní cena.
3. **Směrování samotným modem, podle druhu agenta, bez promptu:** například agenti hledání na menším modelu. Nezávisí na úsudku modelu.

Workflow se spustí, jen když o něj uživatel požádá vlastními slovy. Nápověda může nanejvýš způsobit, že ho model nabídne.

### Co budeme měřit

**Hypotézy:**
- Úlohy hledání na menším modelu nebo s nižším effortem se zodpovídají stejně správně, za mnohem nižší celkovou cenu.
- Tři nosiče se liší v tom, jak často model nastaví model či effort tam, kde má, a nechá je tam, kde nemá.
- S nápovědou model deleguje úlohy vhodné k dělení a ostatní ne, aniž by zvýšil celkovou cenu.
- Delegování způsobí, že hlavní kontext roste pomaleji.
- Kvalita neklesne.

**Kroky:**
1. **Test nosiče** (hotovo, viz níže): nastaví model či effort, s každým nosičem? Tento krok nepotřebuje hodnocení.
   - Porovnává také nápovědu u každého promptu s nápovědou jednou za relaci.
   - Ověřuje, zda stačí předem daná oprávnění v panelu ke spuštění workflow.
2. **Vliv zhuštění** (vypuštěno po kroku 1): následuje model nápovědu i po zhuštění konverzace? Pokud ne, mod by mohl nápovědu po zhuštění zopakovat.
3. **Žebřík modelů a effortu** (hotovo, viz níže):
   - několik modelů a úrovní effortu proti základu na úlohách hledání;
   - effort hlavní konverzace u jednoduchých úloh.
4. **Test A/B na realistických úlohách** (hotovo, viz níže): vhodných i nevhodných k dělení, s nápovědou i bez ní.
5. **Skutečná práce** se zapnutou volbou (vypuštěno po kroku 4: žádná volba není).

**Pravidla pro každý krok:**
- Počítá se celková cena na úlohu (včetně kol a čtení), ne jen tokeny uvažování.
- Správnost se hodnotí slepě a každý případ běží dvakrát.
- Každý krok má pravidlo zastavení a jeho rozpočet se schvaluje před spuštěním.
- Testy běží v kopii v pískovišti bez vzdáleného repozitáře a bez serverů MCP.

Nic se nevydá, pokud měření neukážou zisk bez ztráty kvality. Pokud se vydá, bude to volba, ve výchozím stavu vypnutá. Pohled na cenu podle modelu k tomu nepatří.

### Co ukázal test nosiče

**Jak běžel.**
- V kopii tohoto repozitáře bez vzdáleného repozitáře a bez serverů MCP, přes příkazovou řádku Claude Code (`claude -p`), na největším modelu s jeho vysokým effortem, s nástroji jen ke čtení.
- Nápověda byla jeden krátký odstavec: nezávislá hledání v několika souborech rozdělit mezi subagenty; prosté hledání a čtení na malém modelu s nízkým effortem; posuzování či změnu kódu na středním modelu se středním effortem; velký model na těžké uvažování; úlohu, která se nedělí, udělat sám.
- Čtyři nastavení:
  - bez nápovědy;
  - nápověda jako řádek v instrukčním souboru projektu;
  - nápověda připojená ke každému promptu, který člověk napsal;
  - nápověda připojená jednou za relaci.
- Dva druhy úloh:
  - malé v relacích o šesti promptech: tři hledání napříč soubory, tři otázky k jednomu souboru;
  - tři velké úlohy, které se dobře dělí podle souborů, každá ve vlastní relaci, s nápovědou i bez ní, dvakrát. Byly to výpis každé exportované funkce ve zdrojové složce, zmapování toho, co pokrývá každý testovací soubor, a kontrola 21 překladových souborů na chybějící klíče.
- Předem daná oprávnění ke spuštění workflow byla vyzkoušena na překladové úloze.
- **34 volání, $12.73 za ceny API.**

| Nastavení | Volání | Volání, která delegovala | Subagenti | Model a effort nastaveny | Cena |
|---|---|---|---|---|---|
| malé úlohy, všechna čtyři nastavení | 20 | 0 | 0 | – | $4.00 |
| velké úlohy, bez nápovědy | 6 | 0 | 0 | – | $3.39 |
| velké úlohy, nápověda u každého promptu | 6 | 2 | 9 | 9 z 9 | $3.15 |
| překladová úloha, workflow předem povoleno | 2 | 2 | 2 | 2 ze 2 | $2.20 |

**Co jsme zjistili.**
- **Když model deleguje, vždy nápovědu následoval.** Všech 11 subagentů bylo spuštěno s malým modelem a nízkým effortem, jak nápověda říkala. V dřívějších lozích ani jedno ze 346 volání subagentů nenastavilo model ani effort.
- **Deleguje zřídka.**
  - U malých úloh nikdy. To je férové rozhodnutí: zodpovědělo je pár hledání.
  - U velkých úloh delegoval 2krát ze 6, a ne u téže úlohy: první běh rozdělil seznam funkcí, druhý kontrolu překladů.
- **Delegování tu stálo víc, ne méně.** Dvě delegovaná volání byla o 4 % a 22 % dražší než táž úloha bez nápovědy (průměr dvou běhů) a pomalejší.
  - Jeden vestavěný vyhledávací agent už běží na malém modelu, takže jeho nastavení nic nezměnilo.
  - Každý subagent začíná za studena a to stálo víc, než ušetřil menší hlavní kontext.
- **Vliv nápovědy na cenu byl v rámci šumu.**
  - První běh velkých úloh byl s nápovědou o 27 % levnější a opakování o 17 % dražší; oba dohromady o 7 % levnější.
  - Totéž nastavení kolísalo o 25–40 % mezi dvěma běhy.
- **Předem povolené workflow nebylo nikdy spuštěno.** Model místo toho spustil jediného subagenta. Výchozí tedy zůstává nabídka: model může workflow navrhnout a člověk ho spustí.
- **Odpovědi se shodovaly** v každé dvojici. Správnost se v tomto kroku nehodnotila.

**Co to znamená.**
- Nápověda skutečně nese model a effort k subagentům, což dříve nic nedělalo.
- U úloh, které se vejdou do jednoho promptu, cenu nesnížila. Menší hlavní kontext se může vyplatit jen v dlouhé relaci.
- To je otázka pro test A/B na realistických úlohách (krok 4). Krok zhuštění (krok 2) byl vypuštěn: při tak vzácném delegování by mizející nápovědu nešlo změřit.

**Chyby.**
- **Počítání ceny.** Náš zkušební nástroj nejdřív počítal cenu každého obnoveného volání tak, jak byla hlášena. Ten údaj je běžící součet relace, takže se rozpočet zdál vyčerpaný při $4 a nástroj se předčasně zastavil. Jedno nastavení spustilo jen dva ze svých šesti malých promptů. Opraveno: každé volání nyní počítá rozdíl.
- **Předčasný závěr.** První běh jsme četli jako trend 27 %; opakování ukázalo, že to byl šum.

### Co ukázal žebřík

**Jak běžel.**
- Ve stejné kopii v pískovišti, každá otázka v čerstvé relaci bez rozhraní s nástroji jen ke čtení, na daném modelu a effortu (`--model`, `--effort`). Modely: Claude Haiku 5.5 (malý), Sonnet 5.5 (střední) a Opus 5.5 (velký).
- 20 otázek na hledání o tomto repozitáři (kde je funkce, jaká je hodnota, co obsahuje seznam), každá s klíčem odpovědi ověřeným proti kódu.
- 10 jednoduchých úloh hlavní konverzace (hodnota funkce pro vstup, shrnutí souboru, malý regulární výraz či funkce).
- Každá otázka dvakrát na každém nastavení; odpovědi hodnoceny slepě, všechny odpovědi na otázku zamíchány dohromady.
- **360 běhů a 32 hodnocení, asi $12.40.**

| Otázky na hledání | Skóre | Cena na běh | Čas |
|---|---|---|---|
| Malý model, nízký effort | 0.90 | $0.002 | 6 s |
| **Malý model, střední effort** | **0.95** | **$0.002** | 6 s |
| Střední model, nízký effort | 0.95 | $0.024 | 6 s |
| Střední model, střední effort | 0.95 | $0.015 | 6 s |
| Velký model, nízký effort | 1.00 | $0.051 | 8 s |
| Velký model, střední effort | 1.00 | $0.043 | 10 s |
| Velký model, extra vysoký effort (základ) | 1.00 | $0.053 | 12 s |

U jednoduchých úloh hlavní konverzace dosáhl velký model 1.00 při nízkém, středním a vysokém effortu a 0.95 při extra vysokém, kde udělal jednu skutečnou chybu. Nejlevnější byl střední, o 27 % pod extra vysokým.

**Co jsme zjistili.**
- **Naše laťka je nejlevnější nastavení do 0.05 od základu.** Pro hledání je to malý model se středním effortem: o 97 % levnější a dvakrát rychlejší.
- **Když se malý model mýlil, mýlil se sebejistě.** Na nepřímou otázku (kde panel spouští příkaz jako napsaný) dvakrát odpověděl, že to nikdy nedělá. Chyby středního modelu byly mezery, ne omyly: chybějící funkce, špatný počet. Kde sebejistá chyba stojí hodně, je bezpečnější střední model, stále o 55–73 % levnější.
- **Effort u velkého modelu na hledání nic nezměnil.** Nízký a střední byly stejně přesné jako extra vysoký, s méně koly a méně času. Rozdíly v ceně mezi nimi (4–18 %) jsou v rámci šumu: které nastavení běží první, platí za zápis cache promptů.
- **U jednoduchých úloh hlavní konverzace extra vysoký effort nepomohl.**

**Co to znamená.** Levnější model pro subagenty hledání a nižší effort zachovaly kvalitu na těchto otázkách. To je důvod pro další krok, test A/B na realistických úlohách. Pokud i ten obstojí, volba směrování modu by z těchto nastavení vycházela. Ve výchozím stavu by byla vypnutá, jako všechno zde. Test A/B nenašel žádnou úsporu: model téměř nikdy nedelegoval ([Co ukázal test A/B](#co-ukázal-test-ab)).

**Chyby.**
- **Dva klíče odpovědí byly příliš přísné.** Trestaly důkladnější odpovědi: jeden jmenoval druhou funkci, která se právem účastní rozhodnutí, druhý uváděl i výchozí hodnotu ponechanou v kódu. V prvním hodnocení to dalo základu 0.93, pod střední model. Oba klíče jsme znovu ověřili proti kódu, opravili je (staré jsou zachovány) a ty dvě otázky jsme znovu ohodnotili asi za $0.20. Klíč by neměl vylučovat jinou správnou odpověď; „špatně, když“ má jmenovat jen skutečnou chybu.

**Meze.** Jeden malý repozitář, krátké otázky, dva běhy na nastavení. Cena spuštění subagenta v těchto číslech není; změřil ji test nosiče.

### Co ukázal test A/B

**Jak běžel.**
- Každá relace v čerstvé kopii tohoto repozitáře s jeho znalostní bází, bez vzdáleného repozitáře a bez serverů MCP, přes `claude -p`, na velkém modelu s extra vysokým effortem: na nastavení, které má tato práce zlevnit. Nástroje: čtení, zápis, shell pro testy a subagenti; bez workflow.
- Tři varianty:
  - **bez nápovědy a bez směrování** (základ);
  - **nápověda u každého promptu, který člověk napsal,** s nastaveními žebříku: hledání a čtení na malém modelu se středním effortem; posuzování či čtení kódu, kde sebejistá chyba stojí hodně, na středním modelu se středním effortem; úloha, která se nedělí, v hlavní konverzaci;
  - **směrování modem, bez nápovědy:** pokud model sám spustí subagenta, testovací mod mu nastaví model a effort podle jeho druhu (agenti hledání: malý model, agenti pro obecné účely: střední model, obojí se středním effortem); ostatní agenti dědí.
- 10 úloh, každá relace o dvou nebo třech promptech, utvořených podle skutečných požadavků v tomto repozitáři:
  - 5, které se dobře dělí, revize napříč kódem: kde mod spouští příkaz či proces a co se stane, když selže; pravidla 24 jazyků; co zapisují nástroje znalostní báze; co pokrývají testy; barvy a pohyb. Jejich odpovědi byly hodnoceny slepě proti klíčům odpovědí.
  - 5, které mění jednu věc: přesunout oddíl README, změnit anglický popisek, interval tickeru, přidat test, změnit maďarský popisek. Po každé relaci skript ověřil změnu, kontrolu typů a všechny testy.
- Každá úloha dvakrát v každé variantě: **60 relací.** Varianty se střídaly, takže cache promptů nezvýhodnila žádnou. Všech šest odpovědí na otázku bylo hodnoceno dohromady, zamíchaných a označených písmenem: klíč mělo 17 otázek.
- **$44.88 za relace a asi $2.67 za hodnocení, celkem asi $47.60,** při pevném stropu $80.

| Varianta | Cena | Na relaci | Proti základu | Levnější úlohy | Skóre | Subagenti | Hlavní kontext na vrcholu |
|---|---|---|---|---|---|---|---|
| Bez nápovědy, bez směrování | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Nápověda u každého promptu | $15.14 | $0.76 | o 4 % dražší | 5 z 10 | 0.97 | 1 | 59k |
| Směrování modem | $15.20 | $0.76 | o 5 % dražší | 4 z 10 | 0.97 | 0 | 59k |

Skóre počítá slepá hodnocení a strojové kontroly dohromady; 1.00 znamená, že je vše správně.

**Co jsme zjistili.**
- **Model delegoval jednou v 60 relacích.** S nápovědou, u třetího promptu revize barev a pohybu, spustil jednoho subagenta na středním modelu se středním effortem, jak nápověda říkala, za $0.18. Bez nápovědy nedelegoval nikdy, takže směrování nemělo co směrovat.
- **Žádná varianta nebyla levnější.** Obě stály o 4–5 % víc než základ a každá byla levnější jen u 4 nebo 5 z 10 úloh. Úloha po úloze sahal rozdíl od zlevnění o 23 % po zdražení o 33 %, oběma směry v obou variantách. To je rozptyl mezi dvěma běhy, který viděl test nosiče (25–40 %), ne vliv varianty.
- **Kvalita vydržela.** Všechny strojové kontroly prošly ve všech 60 relacích. Slepá hodnocení se mezi variantami lišila o jednu či dvě neúplné odpovědi, což je v rámci vlastní nekonzistence hodnotitele (viz Chyby).
- **Hlavní kontext zůstal malý,** 58–59k tokenů na vrcholu v každé variantě. Zda delegování drží kontext dlouhé relace menší, se nedalo zjistit: nebyl tu ani velký kontext, ani delegování.

**Co to znamená.**
- Podle našeho pravidla zastavení (nejméně o 10 % levnější celkem a nejméně u 6 z 10 úloh, skóre nejvýše o 0.05 nižší, žádná porušená strojová kontrola) nevyhrává ani nápověda, ani směrování. **Nic není postaveno** a krok 5, skutečná práce se zapnutou volbou, neproběhne: není žádná volba, kterou by šlo zapnout.
- U tohoto druhu práce se velký model rozhodl dělat práci ve vlastním kontextu a odpovědi ukazují, že správně. Úspora delegováním potřebuje delegování a krátká nápověda ho nepřivodila.
- Zjištění žebříku platí pro každého, kdo deleguje záměrně: subagenti hledání na malém modelu se středním effortem odpovídali téměř stejně dobře za zlomek ceny.

**Chyby.**
- **Formát hodnotitele.** Čtyři ze 17 volání hodnocení nedala použitelné hodnocení: hodnotitel odpověděl prostým textem místo požadované struktury a odpovědi označil „Answer A“ místo „A“. Náš zkušební nástroj nepřečetl ani jedno, takže první zpráva stála na 13 otázkách. Nástroj nyní přijímá obojí a ty čtyři jsme ohodnotili znovu; promarněná volání stála asi $1.
- **Konzistence hodnotitele.** Dvě odpovědi na tutéž otázku, jedna ze základu a jedna s nápovědou, udělaly stejné přehlédnutí: tvrdily, že do `.gitignore` nic nezapisuje, ačkoli založení do něj přidává řádek. Konečné hodnocení jednu označilo za neúplnou a druhou nechalo projít; dřívější pokus, který jsme zahodili, jednu z nich označil za chybnou. Rozdíl jedné či dvou odpovědí mezi variantami je v rámci tohoto šumu.
- **Rozdělení mezi hlavní konverzaci a subagenty.** Zkušební běh ukázal, že subagent pracující v popředí ne vždy zapisuje své zprávy do logu relace, takže samotný log může podíl subagentů podhodnotit. Součet byl správný. Nástroj nyní uchovává i cenu podle modelu, kterou Claude Code hlásí na konci.

**Meze.** Jeden repozitář, deset úloh, dva běhy každé, jeden model s jedním effortem. Relace o dvou nebo třech promptech nejsou dlouhé; dlouhá relace či větší úlohy mohou delegovat častěji (v testu nosiče velké úlohy delegovaly 2krát ze 6). Nápověda šla s každým promptem; nápověda jednou za relaci se nezkoušela, protože už tato nepřinesla téměř žádné delegování.
