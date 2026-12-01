# Tokenová diéta

> **Nové vo verzii 0.2.0.** Stránka v paneli, ktorá meria, čo každá požiadavka projektu nesie bez toho, aby to používala, ponúka vynechať nástroje, ktoré projekt nikdy nepoužíva, a označí agenta, ktorý stále naráža na tú istú chybu. Číta len súbory na vašom počítači, nevolá žiadny model a nestojí žiadne tokeny. Niečo zmení, len keď stlačíte tlačidlo na jej stránke. Časti, ktoré ešte nie sú postavené, sú uvedené v časti [Čo zatiaľ nie je](#čo-zatiaľ-nie-je).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokenová diéta, 1 minúta 34 sekúnd"></a><br>Video dĺžky 1:34 s anglickým komentárom.</p>

Každá požiadavka, ktorú Claude Code posiela, nesie viac než vašu konverzáciu: popisy svojich nástrojov, zoznam nástrojov, ktoré vie načítať na požiadanie, inštrukcie serverov MCP, zoznam skillov. Väčšina z toho je tam pre prípad, že to bude treba. V danom projekte sa veľká časť nepoužije nikdy.

Tokenová diéta sa pozrie, čo relácie projektu skutočne použili, porovná to s tým, čo nesie každá požiadavka, a ukáže rozdiel v tokenoch na požiadavku a ako týždenné náklady. Kde sú dôkazy silné, ponúkne vynechať nástroj alebo server MCP z relácií toho projektu.

Ako sme to merali a aké iné spôsoby šetrenia tokenov sme skúsili, je na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#tokenová-diéta).

## Obsah

- [Kam idú tokeny](#kam-idú-tokeny)
- [Prvé kroky](#prvé-kroky)
- [Nástroje](#nástroje)
  - [Meranie](#meranie)
  - [Kedy sa nástroj navrhuje](#kedy-sa-nástroj-navrhuje)
  - [Vynechať, ponechať, vrátiť](#vynechať-ponechať-vrátiť)
  - [Ak sa vynechaný nástroj predsa len potrebuje](#ak-sa-vynechaný-nástroj-predsa-len-potrebuje)
- [Znak slučky](#znak-slučky)
- [Nastavenia](#nastavenia)
- [Výhody a nevýhody](#výhody-a-nevýhody)
- [Stránka v paneli](#stránka-v-paneli)
- [Dôkazy pre pravidlá](#dôkazy-pre-pravidlá)
- [Bezpečnosť](#bezpečnosť)
- [Náklady a dáta](#náklady-a-dáta)
- [Príklad](#príklad)
- [Čo zatiaľ nie je](#čo-zatiaľ-nie-je)

## Kam idú tokeny

- **Každá požiadavka nesie nástroje relácie.** Popis vstavaného nástroja, alebo pri nástroji načítanom na požiadanie riadok v zozname takých nástrojov; to isté pre nástroje každého servera MCP; inštrukcie serverov MCP; zoznam skillov; popisy vlastných agentov.
- **Cache promptov to robí lacným, nie zadarmo.** Po prvej požiadavke relácie sa tieto časti čítajú z cache za zlomok ceny vstupu. Stále sa platia pri každej požiadavke a do cache sa zapisujú znova, kedykoľvek sa spustí relácia alebo agent, alebo cache vyprší. Každý subagent nesie vlastnú kópiu.
- **Panel sa nikdy nedotkne nástrojov bežiacej konverzácie.** Zmena nástrojov uprostred konverzácie by rozbila jej cache, čo stojí viac, než ušetrí. Vynechaný nástroj zmizne od ďalšej relácie alebo od ďalšieho zhustenia konverzácie, keď sa cache aj tak buduje znova.
- **Druhým, menším zdrojom je zaseknuté kolo:** agent, ktorý stále znova spúšťa ten istý zlyhávajúci príkaz. Panel ho označí, aby ste mohli zasiahnuť. Sám s tým nerobí nič.

## Prvé kroky

1. Otvorte stránku optimalizácií panela klávesom `t`. Jej riadok **Tokenová diéta** ukazuje nevyužitú časť, napríklad `~2.4k nevyužitých na požiadavku ▸`.
2. Stlačením riadku otvoríte jeho stránku. Pri otvorení meria znova; prvé meranie trvá niekoľko sekúnd.
3. To je všetko. Stránka meria raz denne sama, chvíľu po interaktívnom štarte, a povie, keď sa niečo oplatí pozrieť: žltá `▲ 2 nové` na riadku a `▲` vedľa `t` na strome.

Nový projekt ukazuje `zatiaľ málo relácií: 1 z 3`, kým sa nezaznamenajú tri interaktívne relácie, a nenavrhuje nič, kým nie sú dôkazy uvedené nižšie.

## Nástroje

### Meranie

- **Čo relácia načíta** pochádza z Claude Code samotného: zo zoznamu nástrojov relácie a z rozpisu jej kontextu, oboje čítané miestne, bez požiadavky na API.
- **Čo projekt použil** pochádza z vlastných prepisov Claude Code tohto projektu na tomto počítači: ktoré nástroje bežali, v hlavnej konverzácii aj v každom subagentovi, ktoré skilly sa spustili, ktoré typy agentov.
- **Nevyužité** je to, čo relácia načíta a nepoužila to žiadna z najnovších 30 interaktívnych relácií. Stránka to ukazuje po skupinách, nástroje a servery MCP jednotlivo, od najťažších:
  - **vstavané nástroje** a **servery MCP** (server sa počíta, len keď nebežal žiadny jeho nástroj): tie možno vynechať;
  - **inštrukcie MCP**, **skilly** a **typy agentov**: zatiaľ len namerané.
- **Týždenné náklady** sú nevyužitá časť krát požiadavky hlavnej konverzácie za posledných sedem dní, za cenu čítania z cache, plus jeden zápis do cache na reláciu. Počíta sa len hlavná konverzácia, takže je to dolná hranica, a stránka to hovorí (`≥ $1.20 týždenne · odhad`).
- Veľkosť, ktorú Claude Code nerozpisuje, sa odhadne z názvu nástroja a označí `~`.

### Kedy sa nástroj navrhuje

Nástroj sa navrhuje na vynechanie len pri silných dôkazoch:

- **od jeho posledného použitia prebehlo aspoň 10 interaktívnych relácií počas aspoň 14 dní** bez neho;
- nástroj, ktorý je zriedkavý, ale jeho chýbanie by bolo drahé, žiada trojnásobok (`NotebookEdit`: 30 relácií počas 42 dní);
- server MCP sa navrhuje celý, a len keď nebežal žiadny jeho nástroj.

Stránka drží malý záznam o každej prečítanej relácii a o poslednom dni použitia každého nástroja, 60 dní. Dôkazy teda môžu pokrývať viac dní než 30 relácií, ktoré meria, a žiadny prepis sa nečíta dvakrát. Pri čerstvej inštalácii príde prvý návrh, keď sa nazbiera 14 dní histórie.

**Nikdy sa nenavrhujú**, nech sú dôkazy akékoľvek: pracovná plocha (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), vaše vlastné nástroje (`AskUserQuestion`, plánovací režim, zoznam úloh, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) a web (`WebFetch`, `WebSearch`). Nástroj chýbajúci z tohto zoznamu by reláciu okamžite zhoršil.

### Vynechať, ponechať, vrátiť

Pod každým návrhom:

- **`► vynechať`** vyberie nástroj, alebo každý nástroj servera MCP, z relácií tohto projektu. Uchová sa pre projekt vo vlastnom úložisku panela; nezapíše sa žiadny súbor, v gite sa nič nezmení.
- **`✕ ponechať`** ho ponechá a stránka ho už nikdy nenavrhne. Jeho `► vynechať` zostane, keby ste si to rozmysleli.
- **`► vynechať všetky`**, vedľa názvu skupiny, vynechá všetky návrhy skupiny naraz.

To, čo je vynechané, sa ukazuje pod **Vynechané**, s tým, čo to ušetrí na požiadavku, a pod každým je **`↺ vrátiť`**; **`↺ vrátiť všetky`** vedľa tohto názvu ich vráti všetky. Vrátený nástroj sa vráti a odvtedy sa ponecháva.

**Kedy sa prejaví:** zoznam nástrojov relácie sa zmení hneď, aj prepínač na stránke. Bežiaca konverzácia si ponechá nástroje, ktoré už deklarovala, do svojho ďalšieho zhustenia, takže jej cache vydrží; nástroj, ktorý len uviedla v zozname, zo zoznamu odíde s krátkou poznámkou pre model. Nová relácia začne bez nich.

### Ak sa vynechaný nástroj predsa len potrebuje

Relácia ho už neponúka a jeho volanie sa odmietne s dôvodom. Otvorte stránku a stlačte `↺ vrátiť`: ďalšia relácia ho má znova. Vypnutie **Vynechať nástroje**, alebo celej Tokenovej diéty, vráti všetky nástroje naraz. Rovnako aj vypnutie modu alebo jeho odstránenie: to, čo vynechal, žije, len kým beží.

## Znak slučky

- **Čo počíta:** posledných 40 volaní nástrojov každého agenta, aj hlavnej konverzácie. Chyba je volanie, ktoré skončilo chybou, podľa jeho prvého výpovedného riadku, s maskovanými cestami, číslami a adresami, aby sa tá istá chyba rozpoznala.
- **Čo nie je chyba:** povolenie, ktoré ste odmietli, prerušenie (Esc) a hľadanie, ktoré nič nenašlo (`grep`, `rg`, `findstr`, `diff`, `test` bez výstupu).
- **`↻3`**, žltý, vedľa mena agenta: tá istá chyba sa vrátila trikrát v jeho posledných volaniach. Riadok pod menom to povie slovami: `rovnaká chyba 3×`.
- **`zdá sa zaseknutý`**: prísnejšie čítanie, keď je okno dlhé, mnohé súbory sa upravujú znova a znova, chyby sú časté a podstatná časť z nich sa opakuje.
- Znak hlavnej konverzácie sa začne odznova pri vašom ďalšom prompte.
- **Len sleduje.** Nikdy nezastaví kolo ani agenta a neposiela žiadnu správu. Je to znak, aby ste sa pozreli do prepisu agenta a zasiahli.

## Nastavenia

Všetky tri sú predvolene zapnuté a všetky tri sú na vrchu stránky Tokenovej diéty a v `/config`.

| Nastavenie | Predvolené | Čo robí |
|---|---|---|
| Tokenová diéta (`tokenDiet`) | zap. | Celá stránka: meranie, návrhy, znak slučky. Vypnuté: nič sa nečíta ani nemeria. |
| Znak slučky (`dietLoops`) | zap. | `↻` vedľa agenta. |
| Vynechať nástroje (`dietTools`) | zap. | Návrhy a ich tlačidlá a to, čo je vynechané. Vypnuté: nič sa nenavrhuje ani nevynecháva a to, čo bolo vynechané, sa vráti. |

- **Vypnite znak slučky**, keď vaša práca opakuje zlyhávajúci príkaz zámerne, napríklad dlhá ladiaca relácia, ktorá stále znova spúšťa ten istý test.
- **Vypnite Vynechať nástroje**, keď nástroje relácie spravuje vaša organizácia, alebo keď ich nechcete meniť vôbec. Meranie zostane.
- **Vypnite Tokenovú diétu**, keď nechcete, aby panel čítal vaše prepisy vôbec.

## Výhody a nevýhody

| Čo získate | Čo to môže stáť |
|---|---|
| Menej tokenov v každej požiadavke a v každom subagentovi, za nástroje, ktoré projekt nikdy nepoužíva | Vynechaný nástroj, ktorý by neskoršia úloha použila: relácia jeho volanie odmietne, kým ho nevrátite |
| Číslo pre to, čo relácia nesie, po skupinách, z vašej vlastnej práce | Prepisy sa čítajú na vašom počítači (uchovávajú sa názvy a počty, nikdy text práce) |
| Znak, keď agent stále naráža na tú istú stenu | Znak tam, kde chybu opakujete zámerne (vypnite ho) |
| Žiadne volanie modelu, žiadne tokeny, nič nezmenené bez stlačenia | Prvý návrh až po dvoch týždňoch histórie |

## Stránka v paneli

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokenová diéta vo Forge HUD: štyri nové návrhy na stránke optimalizácií, potom jej stránka; server a nástroj sa vynechajú a nástroj sa vráti"></p>

- **Riadok stránky optimalizácií:** `Tokenová diéta   ~2.4k nevyužitých na požiadavku ▸`; kým meria, spinner; `▲ 2 nové` žltou pre návrhy, ktoré ste ešte nevideli, a jeho `▸` pulzuje, keď nič iné na stránke nepulzuje.
- **Stránka Tokenovej diéty**, od vrchu:
  - tri prepínače, každý s riadkom o ňom;
  - **Nástroje:** `Tu nevyužité` v tokenoch na požiadavku, týždenný odhad, skupiny s nástrojmi a servermi jednotlivo, každý návrh s `► vynechať   ✕ ponechať`, ponechaný s `ponechané`, a `► vynechať všetky` vedľa skupiny s návrhmi;
  - **Vynechané**, s `↺ vrátiť všetky` vedľa neho a s `↺ vrátiť` pod každým;
  - **Namerané:** relácie a dni, na ktorých spočíva, a kedy sa merala;
  - poznámka.
- **Na strome:** `↻n` vedľa agenta a `▲` vedľa `t`, kým čakajú nové návrhy.
- **`h` na stránke** otvorí jej pomocníka, ktorý vysvetľuje každý riadok, znak a tlačidlo.

## Dôkazy pre pravidlá

Učenie bázy znalostí vie teraz dať pravidlu o príkaze alebo prostredí **detektor** a kontrola bázy znalostí počíta, ako často také pravidlá vo vašich reláciách nastali, platili alebo boli popreté. Pravidlo, ktoré relácie nedávno poprely, je na stránke bázy znalostí označené `▲`. Je to súčasť nástrojov bázy znalostí: pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md#dôkazy-pre-pravidlá).

## Bezpečnosť

Čo Tokenová diéta nikdy nerobí:

- **nevolá model** ani neminie token;
- **nemení nič bez stlačenia:** nikdy sama nevynechá nástroj;
- **nedotkne sa nástrojov bežiacej konverzácie**, čo by rozbilo jej cache;
- **nezapisuje súbor pre nástroje**, nedotkne sa vašich vlastných pravidiel povolení ani gitu;
- **nezastaví kolo ani agenta** a nepošle mu správu;
- **nevynechá pracovnú plochu, vaše vlastné nástroje ani web.**

## Náklady a dáta

- **Je zadarmo.** Nevolá žiadny model.
- **Čo číta:** prepisy Claude Code projektu, v ktorom ste, pod `~/.claude/projects/` (alebo `CLAUDE_CONFIG_DIR`), len novú časť každého od jeho posledného čítania; zoznam nástrojov relácie a rozpis kontextu, oboje miestne.
- **Čo uchováva,** vo vlastnom úložisku panela na tomto počítači (`~/.claude/plugins/store/`): pre každú z najnovších 30 relácií názvy nástrojov, skillov a typov agentov, ktoré použila, a jej požiadavky za deň; záznam posledných 60 dní (deň každej relácie, posledný deň použitia každého nástroja); posledné meranie; čo ste vynechali, ponechali a videli. Nikdy text vašej práce.
- **Nič neopustí váš počítač.**
- **Odstránenie:** vypnite Tokenovú diétu; to, čo uchováva, sa odstráni s úložiskom modu.

## Príklad

Na počítači, kde bola postavená, jeden projekt pri prvom živom behu nameral:

- nevyužité, na požiadavku: **~15.6k tokenov**: 21 vstavaných nástrojov (~3.6k), 15 serverov MCP (~2.1k), inštrukcie 5 serverov MCP (~2.2k), 46 skillov (~7.7k);
- týždenné náklady, za cenu čítania z cache, samotnej hlavnej konverzácie: **aspoň $13**;
- meranie prečítalo 362 MB prepisov za asi dve sekundy.

Sú to čísla jedného počítača, uvedené ako príklad: vaše závisia od nástrojov, serverov MCP a skillov, ktoré máte nainštalované, a od toho, ako pracujete. Merania za Tokenovou diétou sú na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#tokenová-diéta).

## Čo zatiaľ nie je

- **Vynechanie skillov, inštrukcií MCP alebo typov agentov:** zatiaľ len namerané.
- **Zvuk alebo oznámenie pre znak slučky** a hotová správa zaseknutému agentovi: opätovné prehranie našich vlastných relácií našlo primálo zaseknutých kôl, aby to odôvodnilo, takže sa postavil len znak.
- **Fakty o prostredí naučené z chýb** (napríklad chýbajúci program a tvar, ktorý funguje): plánované, ale v našich vlastných reláciách príliš zriedkavé, aby sa teraz stavali.
- **Automatický režim**, ktorý vynechá nástroj bez stlačenia: neplánovaný.
