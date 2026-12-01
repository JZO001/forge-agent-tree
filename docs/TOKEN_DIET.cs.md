# Tokenová dieta

> **Nové ve 0.2.0.** Stránka v panelu, která měří, co s sebou každý požadavek projektu nese, aniž to používá, nabízí vynechání nástrojů, které projekt nikdy nepoužívá, a označuje agenta, který stále naráží na stejnou chybu. Čte jen soubory na vašem počítači, nevolá žádný model a nestojí žádné tokeny. Něco mění, jen když na její stránce stisknete tlačítko. Části, které ještě nejsou postavené, jsou uvedeny v [Co zatím neumí](#co-zatím-neumí).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokenová dieta, 1 minuta 34 sekund"></a><br>Video o délce 1:34 s anglickým komentářem.</p>

Každý požadavek, který Claude Code posílá, nese víc než vaši konverzaci: popisy svých nástrojů, seznam nástrojů, které lze načíst na požádání, instrukce serverů MCP a seznam skillů. Většina z toho tam je pro případ, že se to bude hodit. V daném projektu se mnoho z toho nikdy nehodí.

Tokenová dieta se podívá, co relace projektu skutečně použily, porovná to s tím, co nese každý požadavek, a ukáže rozdíl, v tokenech na požadavek a jako týdenní cenu. Kde je důkaz silný, nabídne, že nástroj nebo server MCP z relací toho projektu vynechá.

Jak jsme to měřili a jaké jiné způsoby šetření tokeny jsme zkoušeli, je v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#tokenová-dieta).

## Obsah

- [Kam tokeny jdou](#kam-tokeny-jdou)
- [První kroky](#první-kroky)
- [Nástroje](#nástroje)
  - [Měření](#měření)
  - [Kdy se nástroj navrhne](#kdy-se-nástroj-navrhne)
  - [Vynechat, ponechat, vrátit](#vynechat-ponechat-vrátit)
  - [Když se vynechaný nástroj přece jen potřebuje](#když-se-vynechaný-nástroj-přece-jen-potřebuje)
- [Znak smyčky](#znak-smyčky)
- [Nastavení](#nastavení)
- [Výhody a nevýhody](#výhody-a-nevýhody)
- [Stránka v panelu](#stránka-v-panelu)
- [Důkazy pro pravidla](#důkazy-pro-pravidla)
- [Bezpečnost](#bezpečnost)
- [Cena a data](#cena-a-data)
- [Příklad](#příklad)
- [Co zatím neumí](#co-zatím-neumí)

## Kam tokeny jdou

- **Každý požadavek nese nástroje relace.** Popis vestavěného nástroje, nebo u nástroje načítaného na požádání řádek v seznamu takových nástrojů; totéž pro nástroje každého serveru MCP; instrukce serverů MCP; seznam skillů; popisy vlastních agentů.
- **Cache promptů to dělá levným, ne zadarmo.** Po prvním požadavku relace se tyto části čtou z cache za zlomek ceny vstupu. Platí se za ně přesto při každém požadavku a znovu se zapisují do cache vždy, když začne relace nebo agent či když cache vyprší. Každý subagent nese svou vlastní kopii.
- **Panel se nástrojů běžící konverzace nikdy nedotkne.** Změna nástrojů uprostřed konverzace by rozbila její cache, což stojí víc, než ušetří. Vynechaný nástroj zmizí od další relace nebo od dalšího zhuštění konverzace, kdy se cache stejně obnovuje.
- **Druhým, menším zdrojem je zaseknuté kolo:** agent, který znovu a znovu spouští stejný selhávající příkaz. Panel ho označí, abyste mohli zasáhnout. Sám s tím nic nedělá.

## První kroky

1. Stránku optimalizací v panelu otevřete klávesou `t`. Její řádek **Tokenová dieta** ukazuje nevyužitou část, například `~2.4k nevyužitých na požadavek ▸`.
2. Stiskem řádku otevřete jeho stránku. Při otevření znovu měří; první měření trvá pár sekund.
3. To je vše. Stránka měří jednou denně sama, krátce po interaktivním startu, a řekne, když stojí za pohled: žlutá `▲ 2 nové` na řádku a `▲` vedle `t` na stromu.

Nový projekt ukazuje `zatím málo relací: 1 z 3`, dokud nejsou zaznamenány tři interaktivní relace, a nenavrhuje nic, dokud nejsou níže uvedené důkazy.

## Nástroje

### Měření

- **Co relace načítá** pochází od samotného Claude Code: seznam nástrojů relace a rozpis jejího kontextu, obojí čtené místně, bez požadavku na API.
- **Co projekt použil** pochází z vlastních přepisů Claude Code tohoto projektu na tomto počítači: které nástroje běžely, v hlavní konverzaci i v každém subagentovi, které skilly byly spuštěny, které typy agentů.
- **Nevyužité** je to, co relace načítá a žádná z nejnovějších 30 interaktivních relací nepoužila. Stránka to ukazuje po skupinách, nástroje a servery MCP jeden po druhém, od nejtěžšího:
  - **vestavěné nástroje** a **servery MCP** (server se počítá, jen když neběžel žádný z jeho nástrojů): ty lze vynechat;
  - **instrukce MCP**, **skilly** a **typy agentů**: zatím jen změřeno.
- **Týdenní cena** je nevyužitá část krát požadavky hlavní konverzace za posledních sedm dní, za cenu čtení z cache, plus jeden zápis do cache na relaci. Počítá jen hlavní konverzaci, takže je to dolní mez, a stránka to říká (`≥ $1.20 týdně · odhad`).
- Velikost, kterou Claude Code nerozepisuje, se odhadne podle názvu nástroje a označí `~`.

### Kdy se nástroj navrhne

Nástroj se k vynechání navrhne jen při silném důkazu:

- **od jeho posledního použití se bez něj obešlo alespoň 10 interaktivních relací po dobu alespoň 14 dnů**;
- nástroj, který je vzácný, ale jeho chybění by bolelo, žádá trojnásobek (`NotebookEdit`: 30 relací za 42 dnů);
- server MCP se navrhuje celý, a jen když neběžel žádný z jeho nástrojů.

Stránka si na 60 dní uchovává malý záznam o každé přečtené relaci a o posledním dni použití každého nástroje. Důkaz tak může zahrnovat víc dnů než 30 relací, které měří, a žádný přepis se nečte dvakrát. Při čerstvé instalaci přijde první návrh, až se nashromáždí 14 dnů historie.

**Nikdy se nenavrhují**, ať je důkaz jakýkoli: pracovní plocha (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), vaše vlastní nástroje (`AskUserQuestion`, plánovací režim, seznam úkolů, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) a web (`WebFetch`, `WebSearch`). Nástroj, který by z tohoto seznamu chyběl, by relaci okamžitě zhoršil.

### Vynechat, ponechat, vrátit

Pod každým návrhem:

- **`► vynechat`** vyjme nástroj, nebo každý nástroj serveru MCP, z relací tohoto projektu. Uchová se pro projekt ve vlastním úložišti panelu; nezapisuje se žádný soubor a v gitu se nic nemění.
- **`✕ ponechat`** ho ponechá a stránka ho už nikdy nenavrhne. Jeho `► vynechat` zůstane, kdybyste si to rozmysleli.
- **`► vynechat vše`**, vedle názvu skupiny, vynechá všechny návrhy skupiny najednou.

Co je vynecháno, se ukazuje pod **Vynecháno**, s tím, kolik to ušetří na požadavek, a **`↺ vrátit`** pod každým; **`↺ vrátit vše`** vedle tohoto názvu vrátí všechny zpět. Vrácený nástroj se vrátí a od té chvíle je ponechán.

**Kdy se to projeví:** seznam nástrojů relace se změní hned, přepínač na stránce také. Běžící konverzace si ponechá nástroje, které už deklarovala, do svého dalšího zhuštění, takže její cache vydrží; nástroj, který jen uvedla v seznamu, ze seznamu zmizí s krátkou poznámkou pro model. Nová relace začíná bez nich.

### Když se vynechaný nástroj přece jen potřebuje

Relace ho už nenabízí a jeho volání se odmítne s důvodem. Otevřete stránku a stiskněte `↺ vrátit`: další relace ho má znovu. Vypnutí **Vynechat nástroje**, nebo celé Tokenové diety, vrátí všechny nástroje najednou. Stejně tak vypnutí modu nebo jeho odebrání: co mod vynechal, žije jen po dobu, kdy běží.

## Znak smyčky

- **Co počítá:** posledních 40 volání nástrojů každého agenta, i hlavní konverzace. Chyba je volání, které skončilo chybou, podle jejího prvního výmluvného řádku, s maskovanými cestami, čísly a adresami, aby se stejná chyba poznala.
- **Co chyba není:** povolení, které jste odmítli, přerušení (Esc) a hledání, které nic nenašlo (`grep`, `rg`, `findstr`, `diff`, `test` bez výstupu).
- **`↻3`**, žlutě, vedle jména agenta: stejná chyba se vrátila třikrát v jeho posledních voláních. Řádek pod jménem to říká slovy: `stejná chyba 3×`.
- **`zdá se zaseknutý`**: přísnější čtení, když je okno dlouhé, mnoho souborů se upravuje znovu a znovu, chyby jsou časté a jejich slušný podíl se opakuje.
- Znak hlavní konverzace začíná znovu při vašem dalším promptu.
- **Jen sleduje.** Nikdy nezastaví kolo ani agenta a neposílá žádnou zprávu. Je to znamení, abyste se podívali do přepisu agenta a zasáhli.

## Nastavení

Všechna tři jsou ve výchozím stavu zapnutá a všechna tři jsou nahoře na stránce Tokenové diety a v `/config`.

| Nastavení | Výchozí | Co dělá |
|---|---|---|
| Tokenová dieta (`tokenDiet`) | zap. | Celá stránka: měření, návrhy, znak smyčky. Vyp.: nic se nečte ani neměří. |
| Znak smyčky (`dietLoops`) | zap. | `↻` vedle agenta. |
| Vynechat nástroje (`dietTools`) | zap. | Návrhy a jejich tlačítka a to, co je vynecháno. Vyp.: nic se nenavrhuje ani nevynechává a co bylo vynecháno, se vrátí. |

- **Vypněte znak smyčky**, když vaše práce záměrně opakuje selhávající příkaz, například dlouhá ladicí relace, která znovu a znovu spouští stejný test.
- **Vypněte Vynechat nástroje**, když nástroje relace spravuje vaše organizace, nebo když je raději vůbec neměníte. Měření zůstane.
- **Vypněte Tokenovou dietu**, když nechcete, aby panel vaše přepisy vůbec četl.

## Výhody a nevýhody

| Co získáte | Co to může stát |
|---|---|
| Méně tokenů v každém požadavku a v každém subagentovi, za nástroje, které projekt nikdy nepoužívá | Vynechaný nástroj, který by pozdější úkol použil: relace jeho volání odmítne, dokud ho nevrátíte |
| Číslo pro to, co relace nese, po skupinách, z vaší vlastní práce | Přepisy se čtou na vašem počítači (uchovávají se názvy a počty, nikdy text práce) |
| Znamení, když agent znovu a znovu naráží na stejnou zeď | Znamení tam, kde chybu opakujete záměrně (vypněte ho) |
| Žádné volání modelu, žádné tokeny, nic se nezmění bez stisku | První návrh až po dvou týdnech historie |

## Stránka v panelu

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokenová dieta ve Forge HUD: čtyři nové návrhy na stránce optimalizací, pak její stránka; server a nástroj se vynechají a nástroj se vrátí"></p>

- **Řádek stránky optimalizací:** `Tokenová dieta   ~2.4k nevyužitých na požadavek ▸`; při měření spinner; `▲ 2 nové` žlutě pro návrhy, které jste ještě neviděli, a jeho `▸` pulzuje, když nic jiného na stránce nepulzuje.
- **Stránka Tokenové diety**, odshora:
  - tři přepínače, každý s řádkem o něm;
  - **Nástroje:** `Zde nevyužito` v tokenech na požadavek, týdenní odhad, skupiny s nástroji a servery jeden po druhém, každý návrh s `► vynechat   ✕ ponechat`, ponechaný s `ponecháno` a `► vynechat vše` vedle skupiny s návrhy;
  - **Vynecháno**, s `↺ vrátit vše` vedle něj a `↺ vrátit` pod každým;
  - **Změřeno:** relace a dny, na nichž spočívá, a kdy se měřilo;
  - poznámka.
- **Na stromu:** `↻n` vedle agenta a `▲` vedle `t`, dokud čekají nové návrhy.
- **`h` na stránce** otevře její nápovědu, která vysvětluje každý řádek, znak a tlačítko.

## Důkazy pro pravidla

Učení znalostní báze teď může pravidlu o příkazu nebo prostředí dát **detektor** a kontrola znalostní báze počítá, jak často se taková pravidla v relacích objevila, obstála, nebo jim bylo odporováno. Pravidlo, kterému relace v poslední době odporovaly, je na stránce znalostní báze označeno `▲`. Je to součást nástrojů znalostní báze: viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md#důkazy-pro-pravidla).

## Bezpečnost

Co Tokenová dieta nikdy nedělá:

- **nevolá model** ani neutratí token;
- **nemění nic bez stisku:** nikdy sama nevynechá nástroj;
- **nedotýká se nástrojů běžící konverzace**, což by rozbilo její cache;
- **nezapisuje soubor pro nástroje**, nesahá na vaše vlastní pravidla oprávnění ani na git;
- **nezastavuje kolo ani agenta** a neposílá jim zprávu;
- **nevynechává pracovní plochu, vaše vlastní nástroje ani web.**

## Cena a data

- **Je zdarma.** Nevolá žádný model.
- **Co čte:** přepisy Claude Code projektu, ve kterém jste, pod `~/.claude/projects/` (nebo `CLAUDE_CONFIG_DIR`), jen novou část každého od jeho posledního čtení; seznam nástrojů relace a rozpis kontextu, obojí místní.
- **Co uchovává,** ve vlastním úložišti panelu na tomto počítači (`~/.claude/plugins/store/`): pro každou z nejnovějších 30 relací názvy nástrojů, skillů a typů agentů, které použila, a její požadavky za den; záznam posledních 60 dnů (den každé relace, poslední den použití každého nástroje); poslední měření; co jste vynechali, ponechali a viděli. Nikdy text vaší práce.
- **Nic neopouští váš počítač.**
- **Jak ji odstranit:** vypněte Tokenovou dietu; co uchovává, se odstraní s úložištěm modu.

## Příklad

Na počítači, kde vznikla, naměřil jeden projekt při prvním živém běhu:

- nevyužito na požadavek: **~15.6k tokenů**: 21 vestavěných nástrojů (~3.6k), 15 serverů MCP (~2.1k), instrukce 5 serverů MCP (~2.2k), 46 skillů (~7.7k);
- týdenní cena, za cenu čtení z cache, jen hlavní konverzace: **nejméně $13**;
- měření přečetlo 362 MB přepisů asi za dvě sekundy.

Jsou to čísla jednoho počítače, uvedená jako příklad: ta vaše závisejí na nástrojích, serverech MCP a skillech, které máte nainstalované, a na tom, jak pracujete. Měření za Tokenovou dietou jsou v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#tokenová-dieta).

## Co zatím neumí

- **Vynechání skillů, instrukcí MCP nebo typů agentů:** zatím jen měření.
- **Zvuk nebo oznámení pro znak smyčky** a hotová zpráva zaseknutému agentovi: přehrání našich vlastních relací našlo příliš málo zaseknutých kol, než aby to ospravedlnilo, takže byl postaven jen znak.
- **Fakta o prostředí, naučená z chyb** (například chybějící program a tvar, který funguje): plánováno, ale v našich vlastních relacích zatím příliš vzácné na to, aby se pro ně stavělo.
- **Automatický režim**, který vynechá nástroj bez stisku: neplánováno.
