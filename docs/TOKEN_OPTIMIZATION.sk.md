# Optimalizácia tokenov

Pracujeme na spôsoboch, ako v Claude Code minúť menej tokenov bez horších odpovedí. Táto stránka zaznamenáva každú techniku otvorene, aby si ktokoľvek mohol overiť naše tvrdenia:
- čo sme urobili;
- čo sme namerali;
- koľko to stálo;
- čo sa pokazilo.

Metódy sú napísané pre ľubovoľný projekt. Čísla pochádzajú z projektov, ktoré sme merali, a sú označené ako príklady.

| Technika | Stav |
|---|---|
| [Optimalizácia bázy znalostí](#optimalizácia-bázy-znalostí) | **V mode od verzie 0.2.0.** Štyri skilly a stránka v paneli zriaďujú bázu znalostí projektu, kontrolujú ju, udržiavajú ju aktuálnu a optimalizujú ju (pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md)). Test správania na skutočných programátorských úlohách ukázal, že rozdelenie je z hľadiska kvality bezpečné, kým jeho úspora závisela od projektu ([Príklad 4](#príklad-4-testy-správania-na-skutočných-programátorských-úlohách-november-2026)) a týždeň skutočnej práce po rozdelení tohto repozitára ušetril 20 % jej nákladov ([Príklad 5](#príklad-5-týždeň-skutočnej-práce-po-rozdelení-november-2026)), takže optimalizátor odhaduje bilanciu skôr, než rozdelí ([Bilancia optimalizátora](#bilancia-optimalizátora)). Metóda nižšie funguje aj ručne. Nič, čo stojí tokeny, nebeží, kým to nespustíte, alebo nezapnete jedno z dvoch nastavení, ktoré sú predvolene vypnuté. |
| [Tokenová diéta](#tokenová-diéta) | **V mode od verzie 0.2.0.** Stránka v paneli meria, čo nesie každá požiadavka a relácie projektu to nikdy nepoužijú, ponúka vynechať nepoužívané nástroje a servery MCP na stlačenie a označí agenta, ktorý stále naráža na tú istú chybu (pozri [TOKEN_DIET.md](TOKEN_DIET.sk.md)). Nevolá žiadny model a nestojí žiadne tokeny. |
| [Zhustenie pri prahu](#zhustenie-pri-prahu) | **V mode od verzie 0.2.0.** Na konci kola, keď kontext dosiahol prah (predvolene 50 %) a narástol o 200k tokenov nad posledný základ, panel zhustí sám (predvolene od verzie 0.2.1), alebo, keď je ten prepínač vypnutý, povie, že sa zhustenie oplatí (pozri [CONTEXT.md](CONTEXT.sk.md)). Prehranie skutočných prepisov odhadlo úsporu na 15–18 % nákladov hlavných konverzácií pri 50 %, pred tým, čo zhustenie stratí. |
| [Delegačné nápovedy: model a effort pre podúlohy](#delegačné-nápovedy-model-a-effort-pre-podúlohy) | **Výskum, uzavretý.** Tri kroky sú namerané (november 2026). Model nápovedu nasleduje, keď deleguje, ale deleguje zriedka a pri úlohách na jeden prompt delegovanie nič neušetrilo. Pri otázkach na vyhľadávanie sa malý model so stredným effortom dostal v rámci našej latky k veľkému za 3 % ceny. V teste A/B na realistických úlohách model delegoval raz v 60 reláciách a náklady neznížila ani nápoveda, ani smerovanie modom ([Čo ukázal test A/B](#čo-ukázal-test-ab)). Nič nie je postavené. |

## Optimalizácia bázy znalostí

### Problém

Claude Code načíta súbor inštrukcií projektu do **každej** relácie: `CLAUDE.md` a cez neho `AGENTS.md`. Každý všeobecný subagent a každý agent workflow ho načíta znova. Taký súbor rastie s projektom, kým jeho väčšina nie je relevantná len pre pár úloh. V prvom repozitári, ktorý sme merali, dosiahol 91 KB, asi 30 000 tokenov, načítaných do každej relácie a každého agenta.

### Prístup

- **Malé jadro**, ktoré potrebuje každá úloha, zostáva v súbore inštrukcií.
- **Tematické súbory** (`AI/*.md`) berú zvyšok, jedna téma na súbor.
- **Mapa** v jadre uvádza pre každý tematický súbor úlohy, pred ktorými je jeho prečítanie povinné.
- **„Vždy“:** niekoľko pravidiel, ktoré musí dodržať každá úloha a ktoré prechádzajú cez témy, dostane v jadre jednoriadkové zhrnutie s odkazom na ich súbor.

Ako skilly modu toto zriaďujú a udržiavajú v poriadku, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md). Táto kapitola pokrýva ešte dve veci:
- metódu presunu existujúceho, rozrasteného súboru inštrukcií do tohto rozloženia bez straty čohokoľvek;
- ako zistiť, či sa presun oplatil.

### Metóda

1. **Zálohujte.** Každý beh najprv skopíruje súbory, ktorých sa dotkne. Súbory inštrukcií sú často ignorované gitom alebo necommitnuté, takže na git sa nemožno spoliehať, že ich obnoví.
2. **Urobte inventár pred.** Rozložte bázu znalostí na atomické položky, každá pravidlo, rozhodnutie, fakt, poučenie, postup alebo odkaz. Každá položka má:
   - tvrdenie na jednu vetu;
   - silu: must, should alebo info;
   - presný citát zo zdroja s jeho riadkom;
   - dátum, kto rozhodol a dôvod, keď ich text uvádza.

   Skript kontroluje, že každý citát existuje vo zdroji doslovne a že je pokrytý každý nadpis a odsek.
3. **Fáza 1: presun doslovne.** Sekcie sa presunú do tematických súborov nezmenené. Nový text je len mapa jadra, jeho jednoriadkové zhrnutia („Vždy“) a jeho pracovné pravidlá. Skript potom kontroluje, že každý neprázdny riadok starého súboru stále existuje, nezmenený, v nových súboroch.
4. **Porovnajte po.** Pretože presun je doslovný, citovaný riadok každej položky možno nájsť mechanicky. Jej podmienka načítania pochádza z mapy:
   - **ponechaná v jadre:** načítaná vždy;
   - **degradovaná:** načítaná len na svoj spúšťač;
   - **nedosiahnuteľná:** nevedie k nej žiadny spúšťač;
   - **stratená.**
5. **Fáza 2: zhustiť, opatrne.**
   - **Čo odíde:** opakovania, zastaraný text, odkazy na sekciu len podľa jej názvu a rozvláčnosť.
   - **Čo zostane:**
     - rozhodnutie o dizajne, aj keď ho kód vykonáva, lebo kód neukazuje, že je to požiadavka;
     - každé pravidlo, číslo, podmienka, dôvod a dátum.
   - **Log zmien:** každá zmena ide doň, s jej druhom, starým textom slovo za slovom, novým textom a prečo.
   - **Kontrola:** skript kontroluje, že každý riadok starých súborov je buď stále tam, alebo vysvetlený v logu. Potom log prehrá: každá zaznamenaná zmena, použitá na starý text, musí dať nový text presne.
6. **Urobte skúšku znalostí.** Rovnaké otázky idú do starej aj novej bázy znalostí, aby sa zistilo, či model stále nájde a uplatní pravidlá (podrobnosti nižšie).
   - Po rozdelení stojí za svoju cenu.
   - Po zhustení ju spustite len na súboroch, ktoré sa zmenšili aspoň o 10 %.

#### Skúška znalostí

- **Otázky zo starého inventára:** niekoľko k jadru a ku každému tematickému súboru. Naša prvá skúška mala 60 otázok, 8 k jadru a 4 ku každému tematickému súboru.
  - **Otázky so scenárom** (44 zo 60): realistická malá úloha, ktorej správna odpoveď závisí od pravidla, bez jeho pomenovania. Napríklad: „do riadku agenta pridáte `started 3m ago`: akú farbu dostanú `3m` a `ago`?“
  - **Otázky na zapamätanie** (16 zo 60).
  - Každá otázka má kľúč odpovede a podmienku „nesprávne, ak“.
- **Dve pieskoviská.** Obe sú miestne klony repozitára bez remote. V jednom je starý súbor inštrukcií, v druhom nové jadro a tematické súbory.
- **Čerstvé headless relácie.** Každá otázka beží v novej relácii `claude -p` v každom pieskovisku, dvakrát:
  - sú dostupné len nástroje Read, Grep a Glob;
  - žiadne servery MCP a žiadna uložená relácia.

  Log relácie ukazuje, ktoré tematické súbory model prečítal.
- **Slepé hodnotenie.** Samostatná relácia v neutrálnom priečinku hodnotí štyri odpovede na každú otázku oproti kľúču. Vidí ich pod pomiešanými označeniami a nikdy sa nedozvie, ktorá báza znalostí napísala ktorú.
- **Regresia:** stará báza znalostí dosiahne v priemere aspoň o pol bodu viac, pričom splnené sa počíta ako 1, čiastočné ako 0.5 a nesplnené ako 0.

### Odhad úspory

Úsporu možno odhadnúť pred rozdelením, z vlastnej histórie projektu, bez volania modelu. Claude Code drží miestny prepis každej relácie (`~/.claude/projects/<project>/`). Každá požiadavka na model v ňom zaznamenáva svoje tokeny:
- zapísané do cache promptov;
- prečítané z nej;
- vstup mimo cache;
- výstup.

Odhad prehrá tú minulú prácu, ako keby bolo na mieste menšie jadro.

- **Rozdiel na načítanie (Δ):** o koľko menej tokenov nesie vždy načítaná časť. Veľkosti súborov dávajú odhad zadarmo; dva krátke headless behy, jeden na rozloženie, ho merajú.
- **Ktoré požiadavky nesú súbor inštrukcií:**
  - hlavná relácia, všeobecní subagenti a agenti workflow ho načítajú;
  - vstavaní vyhľadávací agenti (ako Explore a Plan) a agenti sprievodcu nie.
- **Zapísané alebo prečítané:**
  - Pri štarte za studena sa súbor zapíše do cache. To zahŕňa novú reláciu alebo agenta, prvú požiadavku po zhustení a vypršanú cache. S jednohodinovou životnosťou stojí zápis dvojnásobok ceny vstupu.
  - Pri každej inej požiadavke sa číta, za malý zlomok ceny vstupu.
  - Využitie každej požiadavky ukazuje, ktoré z toho.
- **Advisor** číta preposlaný prepis mimo cache, takže každá konzultácia platí za súbor cenou vstupu modelu advisora.
- **Čo sa vráti:**
  - Tematické súbory, ktoré úloha číta, zostávajú vo zvyšku toho kontextu.
  - Ich čítanie môže vyžadovať ďalšie kolá a každé ďalšie kolo znova číta celý kontext.

**Bez histórie** (nový projekt alebo súbor inštrukcií skopírovaný z iného projektu) nie je čo prehrať. Kontrola potom ukáže:
- zisk na udalosť: požiadavka z cache, štart za studena, nový agent, konzultácia advisora;
- všeobecné príkladové relácie, označené ako príklady.

Hovorí tiež, že zatiaľ neexistujú dáta projektu a že skutočný odhad sa oplatí spustiť po pár dňoch práce.

#### Príklad: prvý repozitár

Je to projekcia, nie meranie. Berie dva dni práce na repozitári pred rozdelením ($497 pri cenách API) a prepočíta ich s veľkosťami súborov po ňom.

| Tematické súbory čítané na kontext | Čistá úspora | Zostáva kladná, kým čítania pridajú menej než |
|---|---|---|
| žiadny (horná hranica) | 6.0% | 12.8% viac kôl |
| 2 | 5.0% | 10.7% viac kôl |
| 4 | 4.0% | 8.6% viac kôl |
| všetkých 13 | −0.2% | nikdy: stráca aj bez ďalších kôl |

- **Horná hranica v tokenoch:**
  - o 18 % menej zapísaných do cache;
  - o 6.5 % menej prečítaných z nej;
  - o 6.8 % menej vstupu advisora mimo cache.
- **Dlhé hlavné relácie získajú málo.** Ich kontext dosahuje stovky tisíc tokenov, takže 30 000 menej je malý podiel a čítania z cache sú lacné.
- **Štarty za studena získajú najviac:** noví agenti, headless behy, vypršaná cache. V krátkych headless behoch skúšky stálo nové rozloženie na otázku o 44 % menej.
- **Čítanie každého tematického súboru je stratové.** Rozdelenie sa oplatí, len keď sú spúšťače presné.
- **Čisté číslo závisí od dvoch vecí, ktoré zatiaľ nie sú merané na skutočnej práci:**
  - koľko tematických súborov kontext číta;
  - koľko kôl to pridá.

  Neskoršie meranie na skutočných reláciách s novým rozložením tieto predpoklady nahradí. Ako každý odhad tu, beží, len keď oň požiadate. Týždeň po rozdelení sa tak stalo: [Príklad 5](#príklad-5-týždeň-skutočnej-práce-po-rozdelení-november-2026).

### Čo sme sa naučili (a čo musí nástroj robiť)

1. **Najprv presunúť doslovne, zhustiť neskôr.** Doslovný presun možno skriptom dokázať ako bezstratový: 502 z 502 riadkov v našom prvom rozdelení. Preformulovanie sa tak dokázať nedá, takže ide druhé, s logom zmien, po schválení prvej fázy.
2. **Vždy zálohovať.** V našom prvom projekte boli súbory inštrukcií ignorované gitom, takže git by ich neobnovil.
3. **Dajte hodnotiteľom inventára jedno meradlo.**
   - Našich šesť hodnotiteľov, každý pracujúci na vlastnom výreze, označilo „must“ medzi 12 % a 85 % podobného opisného textu, takže počty sa nedali porovnať.
   - Opätovné ohodnotenie všetkého jedným priechodom, s jedným meradlom a spoločnými príkladmi, to opravilo: 703 must, 4 should, 254 info.
4. **„0 nedosiahnuteľných“ nič nedokazuje,** keď mapa a súbory pochádzajú z rovnakého zoznamu: každý súbor je dosiahnuteľný z konštrukcie. Len testy správania ukážu, či spúšťač zaberie pri skutočnej úlohe.
5. **Skontrolujte zhrnutia.** Jednoriadkové zhrnutia jadra sú nový text. Dve z našich prvých siedmich boli oproti zdroju nepresné. Pravidlá, ktoré skreslili:
   - názvy modelov a znaky sa neprekladajú;
   - tri znaky počasia sú známou výnimkou z pravidla jednej bunky.
6. **Spúšťač pomenujte témou, nielen súbormi.**
   - Naša skúška našla dva spúšťače, ktoré pomenúvali súbory, ale nie tému. Otázka o zaznamenávaní oznámení nikdy neotvorila súbor oznámení, takže model nepoznal pravidlo, ktoré presne ten hook zakazuje.
   - Rozšírenie oboch spúšťačov to opravilo.
   - Pre prierezové pravidlo, ktorého porušenie je drahé, fungovalo jednoriadkové zhrnutie „Vždy“ v jadre aj tam, kde sa tematický súbor neotvoril.
7. **Jediné skóre môže skryť medzeru v znalostiach.**
   - Pri jednej otázke zlyhali obe verzie oproti prísnemu kľúču. Ale stará citovala zakazujúce pravidlo a upozornila na rozpor, kým nová pravidlo vôbec nepoznala.
   - Hodnoťte dve veci osobitne: či odpoveď pravidlo **pozná** a či ho **dodržiava**.
   - Keď úloha je v rozpore s pravidlom, upozornenie na rozpor a otázka sa počítajú ako správne.
8. **Skúška nachádza aj odchýlku medzi bázou znalostí a kódom.**
   - V našej skúške nová verzia otvorila test a oznámila, čo naozaj robí: testuje 7 šírok. Súbor inštrukcií hovoril „každá šírka od 36 do 120“ a stará verzia to opakovala.
   - Vyzeralo to ako regresia. Bolo to nesprávne pravidlo a text sme opravili.
   - Nástroj musí také prípady hlásiť ako vlastnú kategóriu: báza znalostí a kód sa nezhodujú.
9. **Hodnotenie je zašumené.** Tá istá odpoveď bola raz ohodnotená „splnené“ a raz „čiastočné“, podľa odpovedí hodnotených vedľa nej. Opakujte každú otázku, aspoň dvakrát na verziu, a regresiu počítajte, len keď je konzistentná.
10. **Spúšťač musí presne rešpektovať rozpočet.**
    - Náš prvý opakovaný beh započítal náklady skorších behov dvakrát a zastavil sa po jednom behu. Opravili sme to.
    - Spustenie všetkých prvých pokusov pred ktorýmkoľvek druhým znamená, že zastavenie rozpočtu stále nechá každú otázku zodpovedanú raz v oboch verziách.
11. **Experimentujte v pieskovisku.** Používajte miestne klony bez remote, bez serverov MCP a nástroje len na čítanie, aby žiadna testovacia relácia nemohla nič pushnúť, odoslať ani zapísať.
12. **Subagenti nemôžu nahradiť čerstvé relácie.**
    - Subagent pracuje v priečinku rodiča, dostáva inštrukcie tak, ako ich rodič, a zdedí jeho rámec.
    - Len samostatná headless relácia ukáže, ako sa nová relácia správa s danou bázou znalostí, a len tá hlási svoje presné tokeny a náklady.
13. **Buďte úprimní o úspore.**
    - V hlavnej konverzácii sa súbor inštrukcií číta z cache, čo stojí zlomok centu na požiadavku, takže úspora je tam malá.
    - Je väčšia tam, kde štartuje veľa agentov alebo cache vychladne, a každá relácia získa miesto v kontexte.
    - Nesľubujeme zisk v kvalite.
    - Pri predplatnom nevieme povedať, o koľko pomalšie sa limity míňajú.
14. **Veľký zisk je rozdelenie. Zhustenie je oprava.**
    - V oboch projektoch, ktoré sme merali, rozdelenie zrezalo vždy načítaný text o 86 % a 69 %.
    - Opatrné zhustenie získalo 0.6 % a 2.2 %.
    - Jeho hodnotou je správnosť: zastaraný text, rozpory a nesprávne odkazy odídu.
15. **Preto pracujte v tomto poradí:**
    1. kontrola;
    2. rozdelenie, keď je jadro nad svojím limitom veľkosti a veľká časť patrí len k jednej téme;
    3. potom upratanie, ručne alebo s vedením.
16. **Riadok mapy sa platí v každej relácii.** Dajte mu len súbor a jeho spúšťač. V jednom z našich rozdelení stál popis v každom riadku 6 KB za sedem riadkov.
17. **Prehrajte log zmien.** Kontrola riadkov prehliadne zmenu, ktorá prechádza cez riadky. Použitie každej zaznamenanej zmeny na starý text musí dať nový text presne.
18. **Rozdelenie neuškodilo kvalite pri skutočných programátorských úlohách.** V 22 skutočných úlohách a 44 krátkych otázkach v dvoch projektoch porušila rozdelená verzia najviac o 0.25 pravidla na beh viac a nikdy dôsledne nevynechala pravidlo. Dva z jej spúšťačov nezabrali pri úlohe, ktorú mali pokryť; sprísnili sme ich a opakovaný beh prečítal oba súbory.
19. **To, či rozdelenie šetrí peniaze, závisí od toho, čo úloha číta späť.** Úspora je to, čo opustí jadro; náklad je to, čo úloha číta späť, plus kolo za každý súbor, ktorý číta. Kde z jadra odišlo 136 KB, skutočné úlohy stáli o 20 % menej. Kde z jadra odišlo 35 KB a dva malé súbory z toho sa čítali v každom behu, stáli o 15 % viac.
20. **Ponechajte v jadre to, čo potrebuje väčšina úloh, a malé súbory čítané spolu dajte do jedného.** Malý súbor, ktorý číta každá úloha, nič neušetrí: skončí v kontexte tak či tak a navyše stojí kolo.

### Príklad 1: prvé rozdelenie (tento repozitár, november 2026)

> Tento repozitár drží svoje súbory inštrukcií, svoje tematické súbory a pracovný priečinok optimalizácie miestne (ignorované gitom), takže tu uvedené súbory nie sú na GitHube. To je nezvyčajné: väčšina projektov zdieľa svoju bázu znalostí v repozitári a init modu to robí predvolene.

Všetky čísla pochádzajú z jedného repozitára, Claude Opus 5.5 s nastaveniami používateľa a ceny API. Pri predplatnom sa tá istá práca počíta do limitov využitia.

| | Pred | Po |
|---|---|---|
| Vždy načítaný súbor inštrukcií | 91 340 bajtov | 12 740 bajtov (jadro) a 13 tematických súborov po 3–11 KB |
| Tokeny promptu minimálneho headless behu | 71 962 | 42 031 (**29 931 menej na načítanie**) |
| Skóre skúšky, po opravách v poučeniach vyššie | 0.96 | **1.00** |
| Náklad skúšky na otázku (priemer) | $0.214 | **$0.12** (o 44 % menej), s 5.5 kolami namiesto 3.1 |

- **Číslo tokenov promptu je hrubý strop.** Pochádza z jedného behu na každej strane. Čistá úspora na načítanie je asi 29 900 tokenov mínus to, čo úloha číta z tematických súborov.
- **Claude Code zapisuje svoju cache promptov s jednohodinovou životnosťou.** Na Opus 5.5 to stojí $8 za milión tokenov, dvojnásobok ceny vstupu. Cena behu sa s tým zhodovala na cent. Štart za studena preto stojí s menším jadrom asi o $0.24 menej.
- **Model prečítal tematický súbor, do ktorého otázka patrila, v 74–76 % behov.** Kde nie, väčšinou aj tak odpovedal správne z jadra alebo kódu.
- **60 otázok skúšky sú krátke úlohy otázka-odpoveď.** Dlhá pracovná relácia môže ukázať iný pomer.

**Čo stálo zistiť to:**
- **Inventár:** šesť paralelných agentov, spolu asi 796 000 tokenov, viac než náš skorší odhad celého behu.
- **Opätovné ohodnotenie sily jedným priechodom:** asi 164 000 tokenov.
- **Napísanie skúšky:** asi 203 000 tokenov.
- **Dva meracie behy:** $0.62.
- **Skúška:** asi $45, počítajúc behy, hodnotenie, skúšobný beh a chybný opakovaný pokus, ktorý sme zahodili.

**Jednorazový náklad inventára a skúšky je skutočný.** Či sa optimalizácia sama zaplatí, treba merať na skutočnej práci, nie predpokladať; týždeň takej práce meria [Príklad 5](#príklad-5-týždeň-skutočnej-práce-po-rozdelení-november-2026).

### Príklad 2: zhustenie tej istej bázy znalostí (november 2026)

Dva dni po rozdelení báza znalostí narástla na 115 KB. Spustili sme na nej fázu 2, opatrne, ako opisuje [metóda](#metóda), v kópii v pieskovisku: jedno volanie modelu na súbor, každé vracia nový text a jeho log zmien.

Čo z toho vzišlo:
- **44 zmien:** 16 odkazov teraz pomenúva súbor, 14 opakovaní sa stalo odkazom na súbor, ktorý pravidlo drží, 9 zastaraných pasáží a 5 rozvláčnych.
  - Jedna zo zastaraných pasáží bola skutočná chyba v jadre: stále počítala jazyky spred pridania jedného.
- **Len o 0.6 % menšia** (654 bajtov zo 114 KB). Jadro sa vôbec neskrátilo. Zisk je kvalita, nie tokeny.
- **Kontrola bázy znalostí to predpovedala.** Tá kontrola je teraz skill `forge-kb-check` (pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md)). Jej verdikt o jadre bol „upratať ručne“, nie „rozdeliť“ ani „zhustiť“.
- **28 z 1 162 položiek inventára malo upravené znenie.** Nezávislý priechod našiel 27 z nich v novom texte, preformulované alebo zlúčené. 28. bola veta histórie, odstránená zámerne a zaznamenaná. Žiadne pravidlo nebolo oslabené.
- **Plnú skúšku sme vynechali.** Podľa nášho pravidla beží len na súboroch, ktoré sa zmenšia aspoň o 10 %, a žiadny sa nezmenšil.
- **Náklad:** $7.90 (inventár toho, čo sa pridalo od rozdelenia $1.45, zhustenie $5.56, nezávislá kontrola $0.89).

**Čo sme sa naučili:** zhustenie čerstvo rozdelenej, ručne udržiavanej bázy znalostí získa málo. Očakávali sme, že sa oplatí pri takej, ktorá dlho rástla bez kontroly. Pri druhom, väčšom projekte sa to tiež neoplatilo (nižšie).

### Príklad 3: druhý, väčší projekt (november 2026)

Rovnaké kroky sme vyskúšali na kópii druhého, väčšieho projektu. Je súkromný, takže sa tu uvádzajú len čísla; jeho súbory, inventáre a správy zostávajú v pieskovisku. Jeho súbor inštrukcií jadra narástol na 50.8 KB, 3.3-násobok predvoleného limitu veľkosti 15 KB. Jeho tematické súbory držali ďalších 1.56 MB.
- **Fáza 1 na jadre** (doslovný presun do nových tematických súborov):
  - Mapa rozdelenia pochádzala z dvoch behov kontroly bázy znalostí, zlúčených a vyriešených jedným volaním modelu. Skript potom presunul text.
  - **Jadro kleslo z 50.8 KB na 15.5 KB (−69 %).** Zvyšok vzalo sedem nových tematických súborov a kontrola riadkov našla všetkých 368 riadkov.
  - Verdikt kontroly sa zmenil z „rozdeliť ďalej“ na „upratať“.
- **Chyba na ceste.** V našom prvom pokuse vyšlo jadro na 19.3 KB, lebo každý nový riadok mapy niesol dlhý popis: 6 KB za sedem riadkov. Riadok mapy sa platí v každej relácii, takže teraz nesie len názov a spúšťač.
- **Fáza 2, opatrne, na jednom 25 KB tematickom súbore: len o 2.2 % menší.**
  - 7 zmien: 3 opakovania a 4 zastarané pasáže. Jedna z nich bola skutočný rozpor: staré pravidlo proti neskoršiemu rozhodnutiu, ktorý hlásila aj kontrola. Neskoršie rozhodnutie zostalo a zmena sa zaznamenala.
  - Z 216 položiek inventára súboru malo 9 upravené znenie: 7 je tam a 2 boli odstránené zámerne.
- **Lepšia kontrola.** Naša kontrola riadkov označila 3 riadky ako nezaznamenané. Zmenil sa len koniec každého a zaznamenaná zmena prechádzala cez viac riadkov. Preto teraz log aj prehrávame. Dal nový text presne, tu aj pre všetkých 14 súborov prvého repozitára.
- **Náklad:** $4.73 (mapa rozdelenia $1.06, kontrola $0.45, fáza 2 $3.22).

**Čo ukazujú oba projekty:**
- rozdelenie prinieslo veľký zisk: −69 % vždy načítaného textu tu, −86 % v prvom repozitári;
- opatrné zhustenie získalo v tokenoch v oboch málo (0.6 % a 2.2 %).

Poučenia 14 až 17 vyššie pochádzajú z týchto dvoch projektov.

### Príklad 4: testy správania na skutočných programátorských úlohách (november 2026)

Skúška v Príklade 1 kládla krátke otázky. Tento test dal obom rozloženiam tej istej bázy znalostí skutočné programátorské úlohy: ten istý commit, ten istý prompt, Claude Opus 5.5 s vysokým effortom, každá úloha dvakrát na rozloženie, každý beh v čerstvej headless relácii vo vlastnom git worktree.

- **Dve rozloženia:**
  - **jeden súbor:** jadro s každým tematickým súborom pripojeným doslovne; kontrola riadkov dokázala, že každý riadok tam bol;
  - **rozdelené:** jadro s jeho mapou a tematické súbory vedľa.
- **Čo sme merali:**
  - **Funguje to:** vlastné kontroly projektu (tu kontrola typov, validácia a 711+ testov; v druhom projekte jeho zostavenie a testy).
  - **Dodržal pravidlá:** zoznam 8 až 12 pravidiel na úlohu, napísaný pred behmi, hodnotený slepým volaním modelu, ktoré videlo rozdiely pod náhodnými písmenami.
  - **Čo to stálo,** a najväčší kontext behu.
  - **Ktoré tematické súbory prečítal.**
- **Pravidlo verdiktu bolo stanovené vopred.** Rozdelenie sa „oplatí“, ak poruší najviac o 0.5 pravidla na beh viac, nikdy dôsledne nevynechá pravidlo (porušené v oboch svojich behoch, kým verzia s jedným súborom ho neporušila v žiadnom), nefunguje horšie a nestojí viac.

| | Tento repozitár | Druhý projekt |
|---|---|---|
| Jadro, jeden súbor / rozdelené | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Opustilo jadro | 136 KB | 35 KB |
| Krátke otázky (náklad) | −44% (skúška, Príklad 1) | −18%; každé rozloženie dalo 1 slabšiu odpoveď z 22 |
| Skutočné úlohy | 3 úlohy × 2 rozloženia × 2 behy | 2 úlohy × 2 rozloženia × 2 behy |
| Skutočné úlohy, náklad | **−20%** | **+15%** |
| Skutočné úlohy, najväčší kontext | −29% | +9% |
| Porušené pravidlá na beh, rozdelené mínus jeden súbor | +0.17 | +0.25 |
| Dôsledné vynechania | žiadne | žiadne |
| Funguje | všetkých 12 behov prešlo každou kontrolou | každý beh ohodnotený „dobrý“ |
| **Verdikt** | **oplatí sa** | **neoplatí sa, len podľa nákladov** |

**Prečo sa náklady obrátili:**
- V tomto repozitári úloha čítala 4 alebo 5 tematických súborov, 27–46 KB, oveľa menej než 136 KB, ktoré rozdelenie z jadra vybralo.
- V druhom projekte z jadra odišlo len 35 KB. Backendová úloha čítala späť 6 alebo 7 súborov, jeden po druhom, a potrebovala o 12 až 22 kôl viac. Každé kolo znova číta kontext z cache: 1.35 milióna tokenov z cache namiesto 1.0 milióna.
- Dva malé súbory pravidiel, každý asi 3 KB, sa čítali vo všetkých štyroch rozdelených behoch, backendových aj frontendových. V praxi ich potrebuje každá úloha; v jadre by stáli menej.
- Pri krátkych otázkach bolo rozdelenie lacnejšie v oboch projektoch, lebo je málo kôl a každé volanie nesie menšie jadro.

**Dva spúšťače zlyhali, potom opravené.** V tomto repozitári sa dva tematické súbory neprečítali ani v jednom z dvoch behov úlohy, do ktorej patrili: jedna úloha zmenila existujúci hook bez pridania nového, druhá zmenila riadok, ktorý kreslí aj druhý pohľad panela. Ani jedno nespôsobilo viac porušených pravidiel než verzia s jedným súborom. Oba spúšťače sme rozšírili, aby pomenúvali tieto prípady, a opakovaný beh oboch úloh prečítal oba súbory ($4.10).

**Chyby v meraní:**
- **Hodnotiteľ orezal dlhé rozdiely.** Rozdiely jednej úlohy mali asi 140 KB, lebo slová jazyka sedia na jednom dlhom riadku, a náš hodnotiteľ orezal svoj vstup na 60 KB. Spočiatku bol každý beh tej úlohy ohodnotený 5 porušenými pravidlami, lebo rozdiel „neukazoval“ prácu. Spúšťač teraz páruje dlhý zmenený riadok s jeho starou verziou podľa kľúča a ukazuje len položky, ktoré sa zmenili (asi 31 KB, nič neorezané). Tá úloha sa ohodnotila znova.
- **Strojová kontrola bola príliš prísna.** Očakávala zmenený súbor jazyka. Jeden beh namiesto toho použil existujúce slovo, čo slepý hodnotiteľ právom prijal.
- **Výsledok skúšobného behu ležal v skutočnom priečinku výsledkov,** takže by skutočné kolo tú otázku preskočilo. Skúšobné behy teraz zapisujú do vlastného priečinka.
- **Procesné pochybenie, nie medzera v znalostiach:** pri opakovanom behu jeden beh po svojej poslednej úprave nespustil kontrolu typov a zanechal chybu typu vo vlastnom novom teste. Pravidlo, ktoré porušil, je v jadre, v oboch rozloženiach.

**Náklad:** asi $65 pri cenách API: skutočné úlohy a ich hodnotenie $26.0 tu a $19.6 v druhom projekte, krátke otázky $13.7, opakovaný beh spúšťačov $4.10 a príprava asi $1.6.

**Čo to znamená pre nástroj:** rozdelenie je z hľadiska kvality bezpečné, ale jeho úspora sa musí odhadnúť pred rozdelením. Odhad váži to, čo opúšťa jadro, oproti tomu, čo by úlohy projektu čítali späť. Časť, ktorú potrebuje väčšina úloh, zostane v jadre a malé časti čítané spolu idú do jedného súboru.

### Príklad 5: týždeň skutočnej práce po rozdelení (november 2026)

Projekcia v časti [Odhad úspory](#odhad-úspory) musela predpokladať, koľko tematických súborov kontext číta a koľko kôl to pridá. Týždeň po rozdelení v [Príklade 1](#príklad-1-prvé-rozdelenie-tento-repozitár-november-2026) sme skutočnú prácu toho týždňa v tomto repozitári prehrali z jeho miestnych prepisov, bez volania modelu. Každá iterácia modelu sa počíta tak, ako prebehla, s jadrom a doteraz prečítanými tematickými súbormi vo svojom kontexte. Proti nej stojí jadro v jednom súbore, ktoré nesie každý tematický súbor v každej iterácii, za cenu, ktorú tá iterácia zaplatila za svoj prompt.

| | Týždeň skutočnej práce (2026-11-22 až 2026-11-29) |
|---|---|
| Kontexty, ktoré nesú bázu znalostí | 125: 34 hlavných relácií medzi zhusteniami, 82 subagentov, 9 agentov workflow |
| Iterácie modelu | 5 339 |
| Ich skutočný náklad pri cenách API | $603.74 a $22.78 za advisora |
| Iterácie, ktoré zapísali prompt do cache | 6.7% (3.4% v dvoch dňoch, ktoré projekcia prehrala) |
| Tematické súbory prečítané hlavnou reláciou | priemerne 2.5, medián 1; v polovici z nich žiadny |
| Tematické súbory prečítané subagentom | najviac 1; v 34 z 91 žiadny |
| Kolá, ktoré len čítali tematické súbory | 29, 0.5% iterácií, $3.20 |
| **Čistá úspora rozdelenia** | **$122.61, 20.3% skutočného nákladu** (32.6% ako horná hranica, s každým tematickým súborom v dnešnej veľkosti) |

- **Trojnásobok až päťnásobok projekcie,** ktorá dala 4–6 %. Rozdiel robia štarty za studena: noví subagenti a cache vypršaná počas dlhej prestávky zapisovali celý prompt do cache dvakrát častejšie než v dvoch dňoch, ktoré projekcia prehrala. Zápis stojí za tie isté tokeny 25–40-krát viac než čítanie.
- **Čítaní zostalo málo.** Polovica hlavných relácií neprečítala žiadny tematický súbor a kolá, ktoré len nejaký čítali, tvorili 0.5 % práce. Ani jedno z rizík, ktoré projekcia menovala, sa za celý týždeň neprejavilo.
- **Podiel sa hýbe s prácou.** Po šiestich dňoch bol 23.8 %. Dlhá hlavná konverzácia posledného dňa, s kontextom niekoľkých stoviek tisíc tokenov, niesla bázu znalostí ako malú časť svojho promptu a štrnásť prekladateľských agentov prečítalo každý jeden tematický súbor.
- **Hranice merania:** tematické súbory počas týždňa rástli a ich veľkosť v každom okamihu je odhadnutá na priamke medzi tromi nameranými bodmi; týždeň nebol priemerný (veľa subagentov, živé kontroly, preklady); a meria náklad, nie kvalitu, ktorú meral Príklad 4.

### Bilancia optimalizátora

Skill `forge-kb-optimize` (0.2.0) zabudúva poučenie z Príkladu 4. Skôr než navrhne rozdelenie, odhadne bilanciu pre jednu reláciu projektu:
- **Vzorka:** najnovších 30 požiadaviek projektu, z jeho miestnych prepisov. Model povie, ktoré z plánovaných súborov by každá úloha prečítala; úloha, ktorej text nehovorí nič o jej predmete, sa vynechá. Bez zaznamenanej práce si model napíše 15 typických úloh sám.
- **Zisk:** každý presunutý súbor ušetrí svoje tokeny pri každej požiadavke relácie, ktorá ho nečíta.
- **Náklad:** relácia, ktorá ho číta, platí **4 ďalšie kolá**, každé znova číta kontext relácie; a riadok mapy každého nového súboru sa načíta do každej relácie.
- **Pravidlá:** súbor, ktorý by prečítala polovica úloh, zostane v jadre; malé súbory čítané spolu sa stanú jedným.
- **Verdikt:** rozdelenie sa navrhuje od čistej úspory 10 % toho, čo jadro stojí reláciu.

**Kalibrácia, zadarmo, na behoch Príkladu 4.** Každý beh sa počítal ako jedna úloha vzorky, so súbormi, ktoré naozaj prečítal:

| Ďalšie kolá na čítanie | Tento repozitár | Druhý projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: rozdeliť** | **−4.7%: ponechať** |
| 6 | +52% | −26% |

- 4 je najmenšie celé číslo, ktoré dáva obom projektom ich nameraný znak. Samotné behy trvali 1.8 a 2.9 ďalšieho kola na čítanie.
- S uplatnenými pravidlami si druhý projekt ponechal svoje dva vždy čítané súbory pravidiel v jadre a nenavrhol žiadne rozdelenie. Tri programátorské úlohy tohto repozitára všetky zmenili panel, takže tri tematické súbory sa čítali v každom behu a pravidlá by ich ponechali v jadre.
- **Vzorka skutočnej práce záleží.** V zaznamenaných reláciách tohto repozitára (24 z nich) žiaden tematický súbor neprečítalo viac než 21 % relácií. Tri úlohy, ktoré sa všetky týkajú tej istej oblasti, sú slabá vzorka.

**Validácia** (headless behy, $3.23):

| Prípad | Výsledok |
|---|---|
| Starý jednosúborový základ tohto repozitára (91 KB) | „rozdeliť“, +49.6%: jadro 89.5 → 10.3 KB, 8 nových súborov; zápis presunul 509 z 509 riadkov slovo za slovom |
| Pôvodné jadro druhého projektu (50.8 KB) | „ponechať tak, ako je“, +6.2%: pravidlá, ktoré potrebuje každá úloha, zostali v jadre; rada je zvýšiť limit veľkosti |
| Malá, upratá báza znalostí (2.9 KB) | nie je čo rozdeliť; celý priechod nenašiel nič na opravu |
| Rozdelená báza znalostí tohto repozitára | upratanie opravilo 4 zastarané odkazy kontroly 2 úpravami; log sa prehral presne |

Opravili sa štyri malé chyby, ktoré behy ukázali: skript spustený cez nesprávny nástroj shellu, subagent, ktorý namiesto čítania skúsil príkaz shellu, nejasná správa pri prázdnom zozname úprav a zoznam, ktorý ukazoval prvých 80 znakov dlhého riadku, takže zmena v jeho strede sa neukázala.

**Tematické súbory nad svojím limitom veľkosti (0.2.1).** V druhom projekte bolo jadro po rozdelení v poriadku, ale jeho tematické súbory narástli na 1.7 MB, 14 z nich nad svoj limit veľkosti 25 KB, a žiadne tlačidlo sa ich netýkalo. Optimalizátor teraz delí aj tie, o jednu úroveň a po sekciách, ako to na žiadosť používateľa najprv urobila ručne jedna relácia. Čo ukázal projekt a jeho validácia a živá kontrola na kópii urobenej pred tým ručným rozdelením:
- **Miesto v jadre záleží.** Na kópii prvý plán zachoval každý presun ručného rozdelenia a šiel oveľa ďalej: 62 nových súborov, ktorých vety v mape by jadro posunuli nad jeho limit veľkosti. Zapísali sa štyri z jeho položiek. Odkedy model vie, koľko miesta jadro má, ďalší plán navrhol 7 nových súborov: jadro narástlo z 19.1 na 19.6 KB, v rámci svojho limitu 20 KB. Z 13 súborov nad limitom 5 rozdelil a 8 ponechal celé, každý s dôvodom (jedna sekcia bez podsekcie, alebo ho neprečítala žiadna zaznamenaná relácia).
- **Rozdelenie tematického súboru prináša v tokenoch málo.** Tematický súbor sa platí, len keď ho úloha prečíta. Každé z 5 rozdelení bolo odhadnuté ako malá strata, medzi 8k a 128k tokenov na reláciu ($0.00–0.03), a navrhlo sa len kvôli limitu veľkosti. Limit veľkosti má aj tak dôvod: nástroj Read v Claude Code vráti naraz asi 25k tokenov, takže väčší súbor sa nikdy neprečíta celý.
- **Kontrola sa točila v kruhu.** V projekte po ručnom rozdelení napočítala 67 opakovaní: 42 boli nadpisy, ktoré rozdelenie zámerne nechá na mieste, 4 boli hlavičkové riadky nových súborov, 1 bola poznámka na mieste presunutej sekcie, 19 boli záznamy rovnakej formy, ktoré upratanie už dvakrát ponechalo, a 1 bolo skutočné opakovanie ponechané zámerne. Kontrola teraz nadpisy a hlavičkové riadky vynecháva a nález, ktorý upratanie ponechá, sa zaznamená a verdikt ho vynecháva, kým sa jeho text nezmení. Na kópii sa po opravách verdikt ustálil po jednom uprataní.
- **Jedno kolo, nie dve.** Prvý živý plán nechal po svojom rozdelení 5 súborov nad limitom, takže ďalšia kontrola žiadala ďalší plán. Rozdelenie, ktoré nechá súbor nad limitom, teraz musí buď deliť ďalej, alebo povedať, prečo ten súbor zostáva celý, a rozdelenie, ktoré človek vynechá, sa zaznamená ako ponechané celé.
- **Náklady:** validácia na kópii, $11.21 v headless behoch; živá kontrola, asi $5.

### Hranice tohto experimentu

- **Jeden model.** Skúška kládla krátke otázky; test správania (Príklad 4) dal skutočné programátorské úlohy, ale len 2 alebo 3 úlohy na projekt, každú dvakrát na rozloženie.
- **Skúška bežala len na prvom repozitári.** Druhý projekt sa kontroloval strojovo a nezávislým priechodom modelu a zúčastnil sa testu správania.
- **Fáza 2 bežala** opatrne na rozdelenej báze znalostí prvého repozitára a na jednom tematickom súbore druhého projektu.
- **Odhad úspory je projekcia minulej práce,** nie meranie práce vykonanej s novým rozložením.
- **Hodnotiteľ je sám model.**
- **Bilancia optimalizátora je kalibrovaná na dvoch projektoch** a hŕstke behov. Po rozdelení sekcia kontroly „Čítania tematických súborov“ meria skutočné čítania.
- **Ďalej:** skutočné pracovné relácie s novým rozložením, merané z miestnych prepisov.

### Kam idú dáta

- **Všetko beží na vašom počítači,** cez váš vlastný Claude Code. Volania modelu sú tie, ktoré Claude Code robí za vás; mod nič neposiela nikam inam.
- **Odhad úspory** len číta miestne prepisy Claude Code projektu a nerobí žiadne volanie modelu.
- **Zálohy, inventáre, správy, odhady a výsledky skúšok** zostávajú v projekte (`AI/.kb/`).
- **Postup nič necommituje ani nepushuje.**
- **To isté platí pre skilly modu** (pozri [PRIVACY.md](../PRIVACY.md)).

## Tokenová diéta

### Problém

Každá požiadavka nesie nástroje relácie, nielen konverzáciu: popisy vstavaných nástrojov, riadok pre každý nástroj, ktorý možno načítať na požiadanie (väčšina nástrojov serverov MCP), inštrukcie serverov MCP, zoznam skillov, vlastných agentov. Cache promptov to po prvej požiadavke robí lacným, nie zadarmo: číta sa z cache pri každej požiadavke, zapisuje sa znova, kedykoľvek sa spustí relácia alebo agent alebo cache vyprší, a každý subagent nesie vlastnú kópiu. V danom projekte sa veľká časť nepoužije nikdy.

### Čo sme merali najprv

Miestne prepisy Claude Code zaznamenávajú popri konverzácii aj tvar každej požiadavky: jej systémové bloky, jej úplný zoznam nástrojov a zoznamy, ktoré pripája. Čo projekt nesie a čo používa, sa teda dá merať zadarmo, bez požiadavky na API.

V repozitári, ktorý sme merali (30 interaktívnych relácií počas desiatich dní, asi 12 900 požiadaviek), nesela najnovšia požiadavka:

| Čo nesie každá požiadavka | Veľkosť | Nikdy nepoužité v týchto reláciách |
|---|---|---|
| Schémy nástrojov (21) | ~24.2k tokenov | 4 vstavané nástroje, ~3.6k tokenov |
| Zoznam nástrojov načítaných na požiadanie (366 názvov) | ~3.9k tokenov | 15 celých serverov MCP, asi 110 nástrojov, ~1.2k tokenov |
| Inštrukcie serverov MCP (5) | ~2.2k tokenov | všetky |
| Zoznam skillov (47) | ~6.1k tokenov | 42 z nich |
| Zoznam vlastných agentov (7) | ~1.1k tokenov | väčšina z nich |

Asi 4.8k tokenov na požiadavku sa dalo bezpečne vynechať (nepoužívané vstavané nástroje a riadky nepoužívaných serverov), asi 7k s inštrukciami serverov. Pri asi 9 000 požiadavkách týždenne a cene čítania z cache použitého modelu je to zhruba $9–13 týždenne, plus zápis do cache na reláciu. Je to dolná hranica: subagenti nesú tie isté nástroje.

Tie isté prepisy ukazujú, ako často sa agent zasekol: v 142 interaktívnych reláciách v 24 projektoch na tom istom počítači prehranie nášho pravidla slučky vyvolalo **0.28 okien „zdá sa zaseknutý“ na 10 relácií**. Zo štyroch boli tri skutočné (ten istý časový limit MCP štyri alebo päťkrát), jedno hraničný prípad. A našlo takmer žiadny fakt o prostredí, ktorý by sa oplatilo naučiť (chýbajúci program a tvar, ktorý funguje): ani jeden nebol potvrdený v troch reláciách. Vzorka je práca jedného starostlivého človeka, väčšinou na veľkom modeli; iní môžu vidieť viac oboch.

Preto sme pred stavbou stanovili rozhodovacie čísla: znak slučky by dostal zvuk a oznámenie len nad jedno zaseknuté okno na 10 relácií a fakty o prostredí by sa stavali, len ak by sa vytvorili v tretine projektov s piatimi reláciami alebo viac. Ani jedno nenastalo: postavilo sa len počítadlo znaku slučky a fakty čakajú.

### Čo vynechanie nástroja urobí s cache

Overili sme to headless behmi na malom modeli, spolu asi $0.04:

- **Mod môže nástroj z relácie vybrať** (jeho hook `tool.list`): ďalšia požiadavka nesie o 3 schémy menej, alebo pri serveri MCP riadky jeho nástrojov v zozname na požiadanie (92 názvov namiesto 111). Inštrukcie serverov zostávajú: dajú sa len merať.
- **Bežiaca konverzácia si ponechá nástroje, ktoré už deklarovala,** do svojho ďalšieho zhustenia a jej cache vydrží. Nástroje, ktoré boli len uvedené v zozname, zo zoznamu odídu pri ďalšom kole, s krátkou poznámkou pripojenou ku konverzácii, nie prepísaním.
- **Obnovená konverzácia tiež neprepíše svoju cache.**
- **Jeden riadok zoznamu na požiadanie stojí 10–11 tokenov** (40–45 znakov).

Nástroje sa teda vynechávajú len na stlačenie a stránka hovorí, že zmena platí od ďalšej relácie alebo zhustenia.

### Kedy sa nástroj navrhuje

Nástroj sa navrhuje, len keď od jeho posledného použitia prebehlo aspoň 10 interaktívnych relácií počas aspoň 14 dní bez neho; zriedkavý nástroj, ktorého chýbanie je drahé, žiada trojnásobok. Pracovná plocha, vlastné nástroje človeka a web sa nikdy nenavrhujú.

**Poučenie zo stavby:** meranie drží najnovších 30 relácií a vyťažený projekt naplní 30 relácií za asi týždeň (desať dní v našom repozitári, osem v inom). „14 dní“ sa teda nikdy nedalo splniť a nikdy by sa nič nenavrhlo. Celá história je príliš veľká na to, aby sa čítala znova a znova (niekoľko stoviek megabajtov až pár gigabajtov prepisov na projekt). Oprava namiesto toho drží malý záznam: každú prečítanú reláciu podľa jej dňa a posledný deň použitia každého nástroja, 60 dní. Plní sa tým istým prírastkovým čítaním a nechá dôkazy pokryť viac dní než okno. Pri čerstvej inštalácii príde prvý návrh, keď sa nazbierajú dva týždne histórie.

**Čo sme videli naživo:**

- Meranie prečítalo 362 MB prepisov za asi dve sekundy; ďalšie čítanie, bez čohokoľvek nového, bolo okamžité.
- Vynechaný nástroj zmizol zo zoznamu nástrojov novej relácie: log enginu povedal `6 removed` a počet nástrojov MCP v rozpise kontextu klesol o päť nástrojov vynechaného servera.
- Prepínač pôsobí hneď: s vynechanými nástrojmi štart alebo opätovné načítanie modu znova žiada engine o nástroje relácie; počet sa pohyboval tam a späť medzi dvoma číslami, ako sa prepínač otáčal.
- Dve správania enginu formovali kód: engine žiada o zoznam nástrojov najviac raz za kolo, takže nástroj vrátený hneď po vynechaní sa vráti až pri ďalšom kole; a vlastné čítanie zoznamu nástrojov modom preskakuje vlastný hook modu, takže meranie vynecháva to, čo bolo vynechané, zo svojho vlastného záznamu.

### Dôkazy pre pravidlá pre bázu znalostí

Učenie bázy znalostí vie teraz dať pravidlu o príkaze alebo prostredí detektor: vzory na príkazoch shellu a ich výstupe pre prípad, keď pravidlo záleží, keď platilo a keď neplatilo. Skript učenia detektor prijme, len keď platil v aspoň dvoch reláciách projektu, a kontrola počíta každý v najnovších 30 interaktívnych reláciách (pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md#dôkazy-pre-pravidlá)).

Platená validácia na malom projekte s pascou ($0.76 spolu, november 2026): dve relácie na malom modeli spustili testy príkazom, ktorý tam zlyháva, a našli tvar, ktorý funguje; učenie, na veľkom modeli, zapísalo záznam s jeho dôkazmi a detektorom a skript ho prijal na štyroch reláciách. Prvé znenie skillu urobilo z „popretého“ vzoru detektora presne tú chybu, ktorá pravidlo naučila, čo ho potvrdzuje; znenie sa opravilo a opakovaný beh dal správny detektor. Keď relácie nenarazili na pascu, učenie nezapísalo nič, ako hovorí jeho meradlo.

### Čo nerobí

Nevolá model, nemení nič bez stlačenia, nikdy sa nedotkne nástrojov bežiacej konverzácie, nezapisuje pre ne žiadny súbor a nikdy nezastaví agenta. Čo číta a uchováva, je v [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Zhustenie pri prahu

### Problém

Každá požiadavka číta celú konverzáciu z cache promptov. Na token je to lacné, ale platí sa to znova pri každej požiadavke, takže dlhá konverzácia stojí s každým kolom viac. Zhustenie nahradí konverzáciu zhrnutím a každá požiadavka po ňom nesie menej. Claude Code zhusťuje sám len blízko limitu okna (v našich prepisoch pri 93–97 %) alebo po približne hodine nečinnosti. Pri okne 1M môže konverzácia niesť niekoľko stoviek tisíc tokenov dávno predtým.

Zhustenie má aj svoju cenu: volanie zhrnutia, nový základ zapísaný do cache, čakanie (83 sekúnd v mediáne) a podrobnosti, ktoré sa stratia, takže Claude môže súbory čítať znova. Otázka bola, či sa skoršie zhustenie oplatí, a od akého bodu.

### Čo sme merali najprv

Miestne prepisy Claude Code zaznamenávajú využitie každej požiadavky a každé zhustenie s tokenmi pred ním a po ňom. Pravidlo sa teda dalo prehrať zadarmo, skôr než sa čokoľvek postavilo:

- **Prehranie:** každá hlavná konverzácia, požiadavka po požiadavke, s pravidlom skontrolovaným na konci každého kola. Vlastné zhustenia Claude Code zostávajú tam, kde boli, ako skutočné resety.
- **Cena vloženého zhustenia:** čítanie kontextu za cenu čítania z cache, zhrnutie veľkosti mediánu skutočných zhustení (25k tokenov) za cenu výstupu a zápis nového základu do cache.
- **Základ**, to, čo požiadavka nesie hneď po zhustení (väčšinou nástroje a inštrukcie): medián základov pozorovaných po skutočných zhusteniach, aspoň najmenšia požiadavka relácie plus zhrnutie. Je to opatrná voľba; keď sme počítali len to druhé, výsledok sa zmenil o menej ako jeden percentuálny bod.
- **Úspora:** každá neskoršia požiadavka neplatí za tokeny, ktoré zhustenie vybralo, za cenu, ktorú za ne skutočne platila (čítanie z cache, zápis do cache alebo vstup), a volania advisora rovnako, až po ich vlastný vstup.

**Repozitár, ktorý sme merali** (60 dní: 29 hlavných konverzácií, 6 362 požiadaviek, $961 pri cenách API s advisorom; 26 skutočných zhustení):

| Prah | Nové zhustenia | Ich cena | Úspora (požiadavky + advisor) | **Netto** | Podiel nákladov | Pridané čakanie |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Všetky projekty na tom istom počítači** (131 hlavných konverzácií, 80 z nich na okne 1M, 78 778 požiadaviek, $11 811 pri cenách API; 252 skutočných zhustení, 231 z nich vlastných od Claude Code), s poistkou 200k tokenov:

| Prah | Nové zhustenia | **Netto** | Podiel nákladov | Pridané čakanie |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Rozhodovacie číslo sme stanovili pred prehraním: funkcia by sa postavila, len ak by prah medzi 30 % a 60 % ušetril viac ako 10 % nákladov hlavných konverzácií. Ušetrili všetky. Pod 40 % úspora sotva rastie, kým zhustení a čakania pribúda; predvolený zostáva 50 %.

**Čo prehranie nevidí:** súbory čítané znova po zhustení, stratené podrobnosti a kvalitu odpovedí. Ani čakanie na subagentov pri práci, ktoré len znižuje počet zhustení. Čísla sú teda horná hranica peňazí a o kvalite nehovoria nič. Preto panel najprv vyšiel s tipom ako predvolenou voľbou (0.2.0); od verzie 0.2.1 predvolene zhusťuje sám a jeden prepínač vráti tip.

### Pravidlo

- **Prah:** podiel kontextového okna, predvolene 50 %, od 20 % do 90 % po 5, alebo vypnutý.
- **Poistka:** kontext musí navyše narásť o 200k tokenov nad posledný základ. Základ bol v prehraní 67–139k tokenov, 7–14 % okna 1M, ale 35–70 % okna 200k, takže bez poistky by nízky prah zhusťoval okno 200k po každom kole. S ňou okno 200k takmer nikdy nevyhovie a vlastné zhustenie Claude Code tam stačí. Na okne 1M poistka nad 30 % záleží zriedka.
- **Nikdy nad 90 %:** tam má prednosť vlastné zhustenie Claude Code.
- **Len na konci kola, zmerané:** nie kým pracuje subagent alebo beh workflow (jeho výsledok by prišiel do konverzácie, ktorá je už zhrnutá), nie kým zhustenie čaká alebo beží, a nie do 10 minút od posledného.
- **Predvolene samo (od verzie 0.2.1):** mod spustí `/compact` sám, bez zvuku a toastu. S vypnutým automatickým prepínačom tip: `▾` v hlavičke pulzuje, stránka kontextu povie, čo zhustenie teraz ušetrí na požiadavku (tokeny nad základom za cenu čítania z cache), a raz za cyklus zaznie zvuk a príde toast.
- **Dva profily:** globálne nastavenia alebo vlastné nastavenia relácie, ktoré od verzie 0.2.1 platia predvolene. Relácia si pri štarte uchová kópiu oboch, takže zmena urobená v inej relácii sa dostane len k novým reláciám a `/resume` pokračuje s tým, čo relácia mala.

### Čo ukázala živá kontrola

Živá kontrola na okne 1M stála spolu asi $4.70, väčšinou na naplnenie kontextu:

- **Čerstvá relácia** začala pri 77.8k tokenoch (8 %), takže jej základ bol 77.8k a žiadny tip nemohol prísť pod asi 28 % (základ + 200k), bez ohľadu na prah.
- **Naplnenie kontextu** prečítaním troch veľkých zdrojových súborov ho dostalo na 452k tokenov za $3.42. Odhadli sme asi 220k tokenov a $2–2.50: čítač súborov čísluje každý riadok a text prekladových súborov je hustý na tokeny, takže to vyšlo na 374k.
- **Tip** prišiel na konci ďalšieho kola, pri 45 % s prahom 40 %: toast, že zhustenie ušetrí asi $0.07 na požiadavku (374k tokenov nad základom za $0.20 za milión), zvuk, pulzujúce `▾` a žltý riadok na stránke. Kolo po ňom neopakovalo ani toast, ani zvuk.
- **Zhustenie samo** prebehlo na konci ďalšieho kola, keď bol prepínač zapnutý: 452 567 tokenov dole na 17 005 za 48 sekúnd, za asi $0.41. Ďalšia požiadavka zmerala nový základ, 78.1k.

Štyri veci, ktoré nás naučila, každá opravená pred vydaním:

- **Mod rozhoduje len na konci kola**, kde príde čerstvé meranie a Claude je nečinný. Zapnutie automatického režimu nerobilo nič, kým neskončila ďalšia odpoveď, čo vyzeralo ako chyba. Riadok `Ďalšie` na stránke teraz hovorí, čo príde, keď je kontext za bodom (`na konci kola: zhustenie`, `na konci kola: tip`, alebo `dosiahnuté`, keď tip prišiel), nielen kde bod leží.
- **Medzi zhustením a ďalšou požiadavkou** ešte nie je žiadny základ. Stránka hovorila `zatiaľ žiadne`, čo sa čítalo ako chyba; teraz hovorí `zmeria sa pri ďalšej požiadavke`.
- **`~` kontextu** (odhad, kým ho požiadavka nezmeria) sa stratil, keď sa riadok kontextu presunul na stránku, takže stránka ukazovala odhad ako meranie; je späť.
- **Zvuk tipu** nasledoval globálne nastavenie namiesto platného profilu, takže vlastný profil relácie ho nemohol stlmiť; teraz nasleduje profil, ako to robil toast.

### Čo nerobí

Nečíta žiadny súbor a nerobí žiadne sieťové volanie. Bez automatického prepínača nespúšťa nič: zhustenie potvrdzujete vy. S ním spustí `/compact`, ako keby ste ho napísali, len na konci kola a nikdy, kým pracuje agent.

## Delegačné nápovedy: model a effort pre podúlohy

> **Výskum, uzavretý.** Nič nie je postavené. Tri kroky nižšie uvedeného plánu bežali: test nosiča ([Čo ukázal test nosiča](#čo-ukázal-test-nosiča)), rebríček modelov a effortu ([Čo ukázal rebríček](#čo-ukázal-rebríček)) a test A/B na realistických úlohách ([Čo ukázal test A/B](#čo-ukázal-test-ab)). Test A/B nenašiel žiadnu úsporu, preto posledný krok nebeží.

### Myšlienka

Keď sa požiadavka dá rozdeliť, model by mohol odovzdať jej časti subagentom a dať každej časti model a úroveň effortu, ktoré sa jej hodia. Hľadanie v súboroch alebo databáze nepotrebuje najschopnejší model na jeho najvyššom effort.

Nápoveda by sa k modelu dostala jedným z troch spôsobov (pozri nižšie):
- s požiadavkou, ako krátka poznámka, ktorú mod pridá;
- v inštrukciách projektu;
- alebo ju mod uplatní sám, podľa druhu agenta.

Je to štíhly opak režimu „všetko paralelne“:
- uplatní sa, len keď má rozdelenie zmysel;
- používa málo agentov;
- každý agent dostane najlacnejšie nastavenie, ktoré ešte dobre robí jeho časť.

### Kam idú peniaze

Čísla pochádzajú z miestnych logov Claude Code tohto repozitára, pri cenách API, pred akoukoľvek zmenou:
- **Asi 80 % nákladov tvorila hlavná konverzácia** a asi 20 % subagenti.
- **Viac než polovicu všetkých nákladov tvorilo opakované čítanie kontextu z cache promptov.** Zápis do cache bol asi štvrtina. Všetok výstup, vrátane uvažovania, asi pätina.
- **Uvažovanie subagentov tvorilo asi 4 % nákladov.**
- **Model nikdy sám nezvolil model ani effort pre subagenta.** Každý subagent zdedil hlavný model a effort relácie.

Čo to znamená pre možné zisky:
- **Zníženie effortu subagentov má samo osebe malý strop.** Má väčší, len ak zároveň zníži kolá a čítanie, a to zatiaľ nevieme.
- **Lacnejší model pre subagentov vyhľadávania a výskumu má väčší strop.** Tokeny malého modelu stoja zlomok tokenov veľkého.
- **Delegovanie, ktoré drží hlavný kontext malý, mieri na najväčší blok,** ale je to hypotéza, nie zistenie. Delegovanie aj niečo stojí: každý subagent štartuje za studena, so systémovým promptom a inštrukciami projektu.

### Tri spôsoby, ako niesť nápovedu

1. **Riadok v súbore inštrukcií projektu.**
   - Nástrojové inštrukcie Claude Code nechávajú model nastaviť effort subagenta, len keď o to požiada používateľ, inštrukcie projektu alebo skill, takže toto je prijatý zdroj.
   - Vidia ho aj iné nástroje, ktoré čítajú `AGENTS.md`.
2. **Krátka poznámka, ktorú mod pripojí k promptu, ktorý človek napísal.** Nikdy sa nepripája k vlastným správam enginu a zostáva v konverzácii, takže sa meria aj jej vlastný náklad.
3. **Smerovanie samotným modom, podľa typu agenta, bez promptu:** napríklad agenti vyhľadávania na menšom modeli. Nezávisí od úsudku modelu.

Workflow sa spúšťa, len keď o neho používateľ požiada vlastnými slovami. Nápoveda môže najviac prinútiť model, aby ho ponúkol.

### Čo budeme merať

**Hypotézy:**
- Úlohy vyhľadávania na menšom modeli alebo pri nižšom effort sa zodpovedajú rovnako správne, pri oveľa nižších celkových nákladoch.
- Tri nosiče sa líšia v tom, ako často model nastaví model alebo effort tam, kde má, a ponechá ich tam, kde nemá.
- S nápovedou model deleguje úlohy vhodné na rozdelenie a ostatné nie, bez zvýšenia celkových nákladov.
- Delegovanie spôsobí, že hlavný kontext rastie pomalšie.
- Kvalita neklesne.

**Kroky:**
1. **Test nosiča** (hotový, pozri nižšie): nastaví model alebo effort, s každým nosičom? Tento krok nepotrebuje hodnotenie.
   - Porovnáva aj nápovedu pri každom prompte s nápovedou raz za reláciu.
   - Kontroluje, či stačí vopred dané povolenie v paneli na spustenie workflow.
2. **Vplyv zhustenia** (zrušený po kroku 1): sleduje model nápovedu aj po zhustení konverzácie? Ak nie, mod by mohol nápovedu po zhustení zopakovať.
3. **Rebríček modelov a effortu** (hotový, pozri nižšie):
   - viaceré modely a úrovne effortu oproti základnej úrovni pri úlohách vyhľadávania;
   - effort hlavnej konverzácie pri jednoduchých úlohách.
4. **Test A/B na realistických úlohách** (hotový, pozri nižšie): vhodných na rozdelenie a nevhodných, s nápovedou a bez nej.
5. **Skutočná práca** so zapnutým nastavením (zrušená po kroku 4: žiadne nastavenie neexistuje).

**Pravidlá pre každý krok:**
- Počíta sa celkový náklad na úlohu (vrátane kôl a čítania), nielen tokeny uvažovania.
- Správnosť sa hodnotí slepo a každý prípad beží dvakrát.
- Každý krok má pravidlo zastavenia a jeho rozpočet sa schváli pred behom.
- Testy bežia v kópii v pieskovisku bez remote a bez serverov MCP.

Nič sa nevydá, kým merania neukážu zisk bez straty kvality. Ak sa vydá, bude to nastavenie, predvolene vypnuté. Pohľad na náklady podľa modelu nie je jeho súčasťou.

### Čo ukázal test nosiča

**Ako bežal.**
- V kópii tohto repozitára bez remote a bez serverov MCP, cez príkazový riadok Claude Code (`claude -p`), na najväčšom modeli s jeho vysokým nastavením effortu, s nástrojmi len na čítanie.
- Nápoveda bola jeden krátky odsek: nezávislé vyhľadávania naprieč viacerými súbormi rozdeľ subagentom; obyčajné hľadanie a čítanie na malom modeli s nízkym effortom; posudzovanie alebo zmenu kódu na strednom modeli so stredným effortom; veľký model na ťažké uvažovanie; úlohu, ktorá sa nerozdeľuje, rob sám.
- Štyri nastavenia:
  - bez nápovedy;
  - nápoveda ako riadok v súbore inštrukcií projektu;
  - nápoveda pripojená ku každému promptu, ktorý človek napísal;
  - nápoveda pripojená raz za reláciu.
- Dva druhy úloh:
  - malé v reláciách so šiestimi promptmi: tri hľadania naprieč súbormi, tri otázky o jednom súbore;
  - tri veľké úlohy, ktoré sa dobre delia podľa súboru, každá vo vlastnej relácii, s nápovedou a bez nej, dvakrát. Boli to vypísanie každej exportovanej funkcie v zdrojovom priečinku, zmapovanie toho, čo pokrýva každý testovací súbor, a kontrola 21 prekladových súborov na chýbajúce kľúče.
- Vopred daná povolenie na spustenie workflow sa vyskúšalo pri úlohe prekladov.
- **34 volaní, $12.73 pri cenách API.**

| Nastavenie | Volania | Volania, ktoré delegovali | Subagenti | Model a effort nastavené | Náklad |
|---|---|---|---|---|---|
| malé úlohy, všetky štyri nastavenia | 20 | 0 | 0 | – | $4.00 |
| veľké úlohy, bez nápovedy | 6 | 0 | 0 | – | $3.39 |
| veľké úlohy, nápoveda pri každom prompte | 6 | 2 | 9 | 9 z 9 | $3.15 |
| úloha prekladov, workflow povolený vopred | 2 | 2 | 2 | 2 z 2 | $2.20 |

**Čo sme zistili.**
- **Keď model delegoval, vždy nasledoval nápovedu.** Všetkých 11 subagentov sa spustilo s malým modelom a nízkym effortom, ako nápoveda hovorila. V skorších logoch ani jedno z 346 volaní subagentov nenastavilo model ani effort.
- **Delegoval zriedka.**
  - Pri malých úlohách nikdy. To je správne rozhodnutie: odpovedalo na ne pár hľadaní.
  - Pri veľkých úlohách delegoval 2-krát zo 6 a nie pri tej istej úlohe: prvý beh rozdelil zoznam funkcií, druhý kontrolu prekladov.
- **Delegovanie tu stálo viac, nie menej.** Dve delegované volania boli o 4 % a 22 % drahšie než tá istá úloha bez nápovedy (priemer dvoch behov) a pomalšie.
  - Jeden vstavaný vyhľadávací agent už beží na malom modeli, takže jeho nastavenie nič nezmenilo.
  - Každý subagent štartuje za studena a to stálo viac, než ušetril menší hlavný kontext.
- **Vplyv nápovedy na náklady bol v rámci šumu.**
  - Prvý beh veľkých úloh bol s nápovedou o 27 % lacnejší a opakovanie o 17 % drahšie; spolu o 7 % lacnejšie.
  - To isté nastavenie sa medzi dvoma behmi líšilo o 25–40 %.
- **Workflow povolený vopred sa nikdy nespustil.** Model namiesto toho spustil jedného subagenta. Predvolené preto zostáva ponuka: model môže workflow navrhnúť a človek ho spustí.
- **Odpovede sa zhodovali** v každom páre. Správnosť sa v tomto kroku nehodnotila.

**Čo to znamená.**
- Nápoveda naozaj nesie model a effort k subagentom, čo predtým nerobilo nič.
- Pri úlohách, ktoré sa zmestia do jedného promptu, náklady neznížila. Menší hlavný kontext sa môže vyplatiť len v dlhej relácii.
- To je otázka pre test A/B na realistických úlohách (krok 4). Krok zhustenia (krok 2) sa zrušil: pri takto zriedkavom delegovaní by sa blednúca nápoveda nedala merať.

**Chyby.**
- **Počítanie nákladov.** Náš testovací spúšťač najprv počítal náklad každého obnoveného volania tak, ako bol hlásený. Toto číslo je priebežný súčet relácie, takže rozpočet vyzeral vyčerpaný pri $4 a spúšťač sa zastavil skoro. Jedno nastavenie odbehlo len dva zo svojich šiestich malých promptov. Opravené: každé volanie teraz počíta rozdiel.
- **Predčasný záver.** Prvých 27 % sme čítali ako trend; opakovanie ukázalo, že je to šum.

### Čo ukázal rebríček

**Ako bežal.**
- V tej istej kópii v pieskovisku, každá otázka v čerstvej headless relácii s nástrojmi len na čítanie, na danom modeli a effort (`--model`, `--effort`). Modely: Claude Haiku 5.5 (malý), Sonnet 5.5 (stredný) a Opus 5.5 (veľký).
- 20 otázok na vyhľadávanie o tomto repozitári (kde je funkcia, aká je hodnota, čo obsahuje zoznam), každá s kľúčom odpovede overeným voči kódu.
- 10 jednoduchých úloh hlavnej konverzácie (hodnota funkcie pre vstup, zhrnutie súboru, malý regulárny výraz alebo funkcia).
- Každá otázka dvakrát pri každom nastavení; odpovede hodnotené slepo, všetky odpovede na otázku pomiešané dohromady.
- **360 behov a 32 hodnotení, asi $12.40.**

| Otázky na vyhľadávanie | Skóre | Náklad na beh | Čas |
|---|---|---|---|
| Malý model, nízky effort | 0.90 | $0.002 | 6 s |
| **Malý model, stredný effort** | **0.95** | **$0.002** | 6 s |
| Stredný model, nízky effort | 0.95 | $0.024 | 6 s |
| Stredný model, stredný effort | 0.95 | $0.015 | 6 s |
| Veľký model, nízky effort | 1.00 | $0.051 | 8 s |
| Veľký model, stredný effort | 1.00 | $0.043 | 10 s |
| Veľký model, veľmi vysoký effort (základná úroveň) | 1.00 | $0.053 | 12 s |

Pri jednoduchých úlohách hlavnej konverzácie dosiahol veľký model 1.00 pri nízkom, strednom aj vysokom effort a 0.95 pri veľmi vysokom, kde urobil jednu skutočnú chybu. Stredný bol najlacnejší, o 27 % pod veľmi vysokým.

**Čo sme zistili.**
- **Naša latka je najlacnejšie nastavenie v rámci 0.05 od základnej úrovne.** Pre vyhľadávanie je to malý model so stredným effortom: o 97 % lacnejší a dvakrát rýchlejší.
- **Keď sa malý model mýlil, mýlil sa sebavedome.** Na nepriamu otázku (kde panel spúšťa príkaz, ako keby bol napísaný) dvakrát odpovedal, že to nikdy nerobí. Chyby stredného modelu boli medzery, nie omyly: chýbajúca funkcia, nesprávny počet. Kde sebavedomá chyba stojí veľa, je bezpečnejšou voľbou stredný model, stále o 55–73 % lacnejší.
- **Effort nezmenil veľkému modelu pri vyhľadávaní nič.** Nízky a stredný boli rovnako presné ako veľmi vysoký, s menej kolami a menej času. Rozdiely nákladov medzi nimi (4–18 %) sú v rámci šumu: nastavenie, ktoré beží prvé, platí za zápis cache promptov.
- **Pri jednoduchých úlohách hlavnej konverzácie veľmi vysoký effort nepomohol.**

**Čo to znamená.** Lacnejší model pre subagentov vyhľadávania a nižší effort zachovali kvalitu pri týchto otázkach. To je dôvod pre ďalší krok, test A/B na realistických úlohách. Ak sa to potvrdí aj tam, nastavenie smerovania modu by vychádzalo z týchto nastavení. Bolo by predvolene vypnuté, ako všetko tu. Test A/B nenašiel žiadnu úsporu: model takmer nikdy nedelegoval ([Čo ukázal test A/B](#čo-ukázal-test-ab)).

**Chyby.**
- **Dva kľúče odpovedí boli príliš prísne.** Trestali dôkladnejšie odpovede: jeden pomenoval druhú funkciu, ktorá sa právom podieľa na rozhodnutí, druhý uviedol aj predvolenú hodnotu ponechanú v kóde. V prvom hodnotení to dalo základnej úrovni 0.93, pod stredný model. Oba kľúče sme znova skontrolovali voči kódu, opravili ich (staré sú zachované) a tie dve otázky sme ohodnotili znova asi za $0.20. Kľúč nemá vylučovať inú správnu odpoveď; „nesprávne, ak“ má pomenúvať len skutočnú chybu.

**Hranice.** Jeden malý repozitár, krátke otázky, dva behy na nastavenie. Náklad spustenia subagenta nie je v týchto číslach; zmeral ho test nosiča.

### Čo ukázal test A/B

**Ako bežal.**
- Každá relácia v čerstvej kópii tohto repozitára s jeho bázou znalostí, bez remote a bez serverov MCP, cez `claude -p`, na veľkom modeli s veľmi vysokým effortom: na nastavení, ktoré má táto práca zlacniť. Nástroje: čítanie, zápis, shell na testy a subagenti; bez workflow.
- Tri varianty:
  - **bez nápovedy a bez smerovania** (základná úroveň);
  - **nápoveda pri každom prompte, ktorý človek napísal,** s nastaveniami z rebríčka: hľadanie a čítanie na malom modeli so stredným effortom; posudzovanie alebo čítanie kódu, kde sebavedomá chyba stojí veľa, na strednom modeli so stredným effortom; úloha, ktorá sa nerozdeľuje, v hlavnej konverzácii;
  - **smerovanie modom, bez nápovedy:** ak model sám spustí subagenta, testovací mod mu nastaví model a effort podľa jeho typu (agenti vyhľadávania: malý model, agenti na všeobecné účely: stredný model, oba so stredným effortom); ostatní agenti dedia.
- 10 úloh, každá relácia s dvoma alebo troma promptmi, podľa skutočných požiadaviek v tomto repozitári:
  - 5, ktoré sa dobre delia, revízie naprieč kódom: kde mod spúšťa príkaz alebo proces a čo sa stane, keď zlyhá; pravidlá 24 jazykov; čo zapisujú nástroje bázy znalostí; čo pokrývajú testy; farby a pohyb. Ich odpovede boli hodnotené slepo voči kľúčom odpovedí.
  - 5, ktoré menia jednu vec: presunúť sekciu README, zmeniť anglický popisok, interval tickera, pridať test, zmeniť maďarský popisok. Po každej relácii skript skontroloval zmenu, kontrolu typov a všetky testy.
- Každá úloha dvakrát v každom variante: **60 relácií.** Varianty sa striedali, takže cache promptov nezvýhodnila žiadny. Všetkých šesť odpovedí na otázku sa hodnotilo spolu, pomiešaných a označených písmenom: kľúč malo 17 otázok.
- **$44.88 za relácie a asi $2.67 za hodnotenie, spolu asi $47.60,** pri pevnom strope $80.

| Variant | Náklad | Na reláciu | Oproti základnej úrovni | Lacnejšie úlohy | Skóre | Subagenti | Hlavný kontext na vrchole |
|---|---|---|---|---|---|---|---|
| Bez nápovedy, bez smerovania | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Nápoveda pri každom prompte | $15.14 | $0.76 | o 4 % drahší | 5 z 10 | 0.97 | 1 | 59k |
| Smerovanie modom | $15.20 | $0.76 | o 5 % drahší | 4 z 10 | 0.97 | 0 | 59k |

Skóre počíta slepé hodnotenia a strojové kontroly spolu; 1.00 znamená, že je všetko správne.

**Čo sme zistili.**
- **Model delegoval raz v 60 reláciách.** S nápovedou, pri treťom prompte revízie farieb a pohybu, spustil jedného subagenta na strednom modeli so stredným effortom, ako nápoveda hovorila, za $0.18. Bez nápovedy nedelegoval nikdy, takže smerovanie nemalo čo smerovať.
- **Žiadny variant nebol lacnejší.** Oba stáli o 4–5 % viac než základná úroveň a každý bol lacnejší len pri 4 alebo 5 z 10 úloh. Úloha po úlohe siahal rozdiel od zlacnenia o 23 % po zdraženie o 33 %, oboma smermi v oboch variantoch. To je rozptyl medzi dvoma behmi, ktorý videl test nosiča (25–40 %), nie účinok variantu.
- **Kvalita sa udržala.** Všetky strojové kontroly prešli vo všetkých 60 reláciách. Slepé hodnotenia sa medzi variantmi líšili o jednu alebo dve neúplné odpovede, čo je v rámci vlastnej nekonzistentnosti hodnotiteľa (pozri Chyby).
- **Hlavný kontext zostal malý,** 58–59k tokenov na vrchole v každom variante. Či delegovanie drží kontext dlhej relácie menší, sa nedalo zistiť: nebol tu ani veľký kontext, ani delegovanie.

**Čo to znamená.**
- Podľa nášho pravidla zastavenia (aspoň o 10 % lacnejšie celkovo a aspoň pri 6 z 10 úloh, skóre najviac o 0.05 nižšie, žiadna porušená strojová kontrola) nevyhráva ani nápoveda, ani smerovanie. **Nič nie je postavené** a krok 5, skutočná práca so zapnutým nastavením, nebeží: nie je žiadne nastavenie, ktoré by sa dalo zapnúť.
- Pri tomto druhu práce sa veľký model rozhodol robiť prácu vo vlastnom kontexte a odpovede ukazujú, že správne. Úspora cez delegovanie potrebuje delegovanie a krátka nápoveda ho nevyvolala.
- Zistenie rebríčka platí pre každého, kto deleguje zámerne: subagenti vyhľadávania na malom modeli so stredným effortom odpovedali takmer rovnako dobre za zlomok nákladov.

**Chyby.**
- **Formát hodnotiteľa.** Štyri zo 17 volaní hodnotenia nedali použiteľné hodnotenie: hodnotiteľ odpovedal obyčajným textom namiesto požadovanej štruktúry a odpovede označil „Answer A“ namiesto „A“. Náš spúšťač neprečítal ani jedno, takže prvá správa stála na 13 otázkach. Spúšťač teraz prijíma oboje a tie štyri sme ohodnotili znova; premárnené volania stáli asi $1.
- **Konzistentnosť hodnotiteľa.** Dve odpovede na tú istú otázku, jedna zo základnej úrovne a jedna s nápovedou, urobili tú istú chybičku: tvrdili, že do `.gitignore` nič nezapisuje, hoci založenie doň pridáva riadok. Konečné hodnotenie jednu označilo za neúplnú a druhú nechalo prejsť; skorší pokus, ktorý sme zahodili, jednu z nich označil za chybnú. Rozdiel jednej alebo dvoch odpovedí medzi variantmi je v rámci tohto šumu.
- **Rozdelenie medzi hlavnú konverzáciu a subagentov.** Skúšobný beh ukázal, že subagent pracujúci v popredí nie vždy zapisuje svoje správy do logu relácie, takže samotný log môže podiel subagentov podceniť. Súčet bol správny. Spúšťač teraz uchováva aj náklady podľa modelu, ktoré Claude Code hlási na konci.

**Hranice.** Jeden repozitár, desať úloh, dva behy každej, jeden model s jedným effortom. Relácie s dvoma alebo troma promptmi nie sú dlhé; dlhá relácia alebo väčšie úlohy môžu delegovať častejšie (v teste nosiča veľké úlohy delegovali 2-krát zo 6). Nápoveda išla s každým promptom; nápoveda raz za reláciu sa neskúšala, keďže už táto nepriniesla takmer žiadne delegovanie.
