# Agent Tree // Forge

**Všetko vidíte. Každého agenta riadite. Menej tokenov miniete.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#inštalácia)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#inštalácia)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#inštalácia)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#ukážka-v-akcii)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#použitie)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#ako-sa-správa)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#ukážka-v-akcii)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#použitie)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#báza-znalostí)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokenová-diéta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Vaše riadiace centrum pre Claude Code.*

Pozorovanie v reálnom čase · Interaktívna správa agentov · Natívna integrácia s terminálom

**Agent Tree // Forge** je mod (doplnok) pre [Claude Code](https://claude.com/claude-code), ktorý pridáva do jeho terminálu živý bočný panel. Panel ukazuje všetko, čo aktuálna relácia spúšťa, ako jeden strom: hlavnú konverzáciu, každého subagenta a každý beh workflow a volania advisora. Každý z nich má svoj model, effort, stav, aktuálny nástroj a využitie kontextu, pod hlavičkou s kontextom relácie, limitmi využitia a nákladmi.

**Na čo je dobrý**

**Uvidíte, kam idú vaše tokeny. A miniete ich menej.**

V dlhej relácii Claude Code každá požiadavka znova platí za všetko, čo nesie: inštrukcie projektu, zoznam nástrojov a celú konverzáciu. Agent Tree // Forge ukáže, kam idú peniaze, a odreže, čo nie je potrebné.

| Funkcia | Čo nám ušetrila | Jej cena |
|---|---|---|
| [Báza znalostí](#báza-znalostí): malé jadro; zvyšok číta len úloha, ktorá ho potrebuje | **20 % nákladov** za týždeň skutočnej práce ($123 z $604) | behy skillov, keď ich spustíte |
| [Zhustenie pri prahu](#zhustenie-pri-prahu): pri okne 1M zhustí samočinne pri 50 % | **15–18 % nákladov hlavných konverzácií** v prehraní skutočných prepisov (horná hranica) | jedno volanie zhrnutia (u nás asi $0.41, z 452k tokenov na 17k) |
| [Tokenová diéta](#tokenová-diéta): na stlačenie vynechá, čo projekt nikdy nepoužije | **asi 4.8k tokenov z každej požiadavky**, u nás asi $9 za týždeň | nič: nevolá žiadny model |

Všetky tri krátia rôzne časti požiadavky (inštrukcie, konverzáciu, zoznam nástrojov), takže fungujú vedľa seba, ale ich podiely sú z rôznych celkov a nesčítavajú sa. Čísla pochádzajú z našej vlastnej práce a vaše sa môžu líšiť: preto optimalizátor bázy znalostí najprv z vlastnej práce vášho projektu vypočíta, či sa rozdelenie oplatí. Každé meranie je verejné, s metódou, nákladmi a chybami: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md).

**Sledujte a riaďte**
- **Čo Claude robí, naživo:** každý agent, subagent a beh workflow v jednom strome, s modelom, effortom, stavom a nástrojom, ktorý práve spúšťa.
- **Využitie na prvý pohľad:** kontextové okno, 5-hodinové a 7-dňové limity využitia s časmi ich obnovenia, odhadované náklady a volania advisora.
- **Riadenie z panela:** prepnúť model, effort alebo advisora relácie, zvoliť, čo dostanú noví subagenti, presunúť bežiaceho agenta na iný model, poslať agentovi správu alebo zhustiť na stlačenie.
- **Zaseknutý agent:** `↻3` vedľa agenta, keď sa tá istá chyba vrátila trikrát, takže ho uvidíte skôr, než spáli ďalšie tokeny.
- **Inštrukcie projektu stále aktuálne:** skilly, ktoré zriaďujú, kontrolujú a z práce samotnej rozširujú bázu znalostí, ktorú Claude Code načíta do každej relácie.

**Kde a s čím**
- Claude Code 2.1.328 alebo novší, v jeho terminálovom rozhraní, na Windows, macOS alebo Linuxe. Beží na API modov Claude Code, ktoré je v skorom prístupe a môže sa medzi vydaniami meniť.
- Panel sa ukotví vedľa konverzácie v režime celej obrazovky, keď je terminál dosť široký (asi 110 stĺpcov); inak ho otvorí `/tree` (pozri [Panel sa nezobrazuje?](#panel-sa-nezobrazuje-napíšte-tree)).
- Jeho rozhranie hovorí 24 jazykmi. Je v sci-fi vzhľade, Forge HUD, alebo v klasickom, s voliteľnými zvukmi a oznámeniami.

Sleduje a nič nemení, kým v paneli niečo nezvolíte (aj nástroj, ktorý Tokenová diéta vynechá, len na vaše stlačenie). Sám nevolá žiadny model: skilly bázy znalostí a `/compact` bežia vo vašej relácii, keď ich stlačíte, keď mod zhustí konverzáciu pri prahu (predvolene zapnuté; vypne to jeden prepínač), alebo, pri jednom z dvoch nastavení, ktoré sú predvolene vypnuté, keď mod spustí skill. Jediné sieťové volanie je denná kontrola jeho vlastnej aktualizácie, ktorú môžete vypnúť (pozri [Aktualizácie](#aktualizácie) a [PRIVACY.md](../PRIVACY.md)).

---

## Obsah

- [Čo je nové?](#čo-je-nové)
- [Ukážka v akcii](#ukážka-v-akcii)
- [Inštalácia](#inštalácia)
  - [Panel sa nezobrazuje? Napíšte `/tree`](#panel-sa-nezobrazuje-napíšte-tree)
- [Ako sa správa](#ako-sa-správa)
- [Vzhľad a zvuk](#vzhľad-a-zvuk)
- [Oznámenia vo Windows](#oznámenia-vo-windows)
- [Použitie](#použitie)
- [Nastavenia](#nastavenia)
  - [Globálne alebo len táto relácia](#globálne-alebo-len-táto-relácia)
- [Aktualizácie](#aktualizácie)
- [Báza znalostí](#báza-znalostí)
- [Tokenová diéta](#tokenová-diéta)
- [Zhustenie pri prahu](#zhustenie-pri-prahu)
- [Optimalizácia tokenov](#optimalizácia-tokenov)
- [Vývoj](#vývoj)
- [Kľúčové slová](#kľúčové-slová)
- [Podporte projekt](#podporte-projekt)
- [Licencia](#licencia)

---

## Čo je nové?

Čo sa zmenilo v ktorej verzii, od najnovšej, je v [RELEASE_NOTES.md](RELEASE_NOTES.sk.md). Sprievodcovia skillmi bázy znalostí, Tokenovou diétou a stránkou kontextu sú tiež v [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md), [TOKEN_DIET.md](TOKEN_DIET.sk.md), [CONTEXT.md](CONTEXT.sk.md) a to, ako meriame, čo ušetria, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md).

## Ukážka v akcii

**Video.** Krátke video s anglickým komentárom ukazuje strom agentov pri práci. Kliknutím na obrázok sa video otvorí na YouTube. Báza znalostí, Tokenová diéta a stránka kontextu majú každá svoje video vo vlastnej sekcii nižšie.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: strom agentov, 1 minúta 24 sekúnd"></a></p>

**Strom** (1:24). Každý agent v jednom strome, hlavička, agent čakajúci na schválenie alebo uviaznutý na chybe, riadenie z panela, beh workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD, kým Claude pracuje: hlavička s modelom, kontextom, limitmi a advisorom; strom agentov s kométou bežiacou po jeho čiarach; log píšuci svoj najnovší riadok"></p>

**Kým Claude pracuje.** Hlavička zhrnie reláciu: model a effort, naplnenie kontextu, limity využitia a advisora. Pod ňou je každý agent riadkom so svojím modelom, aktuálnym nástrojom a využitím kontextu a po čiarach stromu beží kométa. Agent, ktorý stále naráža na tú istú chybu, dostane žltý `↻` a počet (tu prieskumník, `↻4 · rovnaká chyba 4×`). Log na spodku vypisuje, čo sa práve stalo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Panel výberu rozbaľujúci sa pod hlavičkou: model relácie, použitý je rozsvietený"><br><b>Panely výberu.</b> Znak <code>▾</code> otvorí pod hlavičkou panel: model, effort alebo advisor relácie, alebo to, čo dostanú noví subagenti. Voľba spustí rovnaký príkaz, aký by ste napísali (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), a hlavička ju ukazuje ako čakajúcu, kým sa neprejaví.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panel správy na spodku panela: riadok effortu a správa, ktorá sa píše agentovi"><br><b>Správa agentovi.</b> Znak <code>✎</code> v riadku agenta otvorí na spodku panela panel správy. Bežiaci agent správu prečíta pri svojom ďalšom kroku a dokončený sa s ňou znova spustí, na effort zvolený nad poľom.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Beh workflow ako jeden riadok s agentmi pod ním a pruhom čaty ich stavov"><br><b>Behy workflow.</b> Beh workflow je jeden riadok: jeho názov, jeho agenti spočítaní podľa stavu, jeho čas a pruh čaty ich stavov. Jeho agenti pri práci visia pod ním a stlačenie riadku ukáže všetkých.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Prázdny strom s radarom, ktorý krúži vedľa slov Zatiaľ žiadni subagenti"><br><b>Prázdny strom.</b> Kým nezačne prvý subagent, vedľa „Zatiaľ žiadni subagenti.“ krúži radar. Hlavička a log fungujú ako vždy.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Stránka bázy znalostí: čo načíta každá relácia, verdikt poslednej kontroly, tlačidlá skillov a nastavenia; rýchla kontrola počká na kolo, beží a verdikt sa zmení na nechať tak"><br><b>Stránka bázy znalostí.</b> <code>t</code>, potom <code>Báza znalostí</code>: čo načíta každá relácia, verdikt poslednej kontroly a čo sa zmenilo, s tlačidlom pre každý skill. Tu <code>► rýchla</code> počká na koniec kola Claude, beží a jej verdikt sa zmení z „upratať ručne“ na „nechať tak“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokenová diéta: štyri nové návrhy na stránke optimalizácií, potom jej stránka; server a nástroj sa vynechajú a nástroj sa vráti"><br><b>Tokenová diéta.</b> <code>t</code>, potom <code>Tokenová diéta</code>: čo nesie každá požiadavka a projekt to nikdy nepoužije. Tu stránka optimalizácií ukazuje <code>▲ 4 nové</code>; na stránke sa server MCP a vstavaný nástroj vynechajú pomocou <code>► vynechať</code> a nástroj sa vráti pomocou <code>↺ vrátiť</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Štartovacia sekvencia: názov sa vypíše, systémy hlásia OK, potom sa panel vykreslí"><br><b>Štart.</b> Pri prvom otvorení panela sa Forge HUD naštartuje: názov sa vypíše, systémy podajú hlásenie a panel sa vykreslí. Nastavenie Pohyb alebo nastavenie zníženého pohybu v Claude Code tlmí tento aj každý iný efekt.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Inštalácia

Z terminálu:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Vnútri relácie:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Panel sa nezobrazuje? Napíšte `/tree`

Panel sa otvorí sám, len keď sa relácia spustí, v režime celej obrazovky Claude Code, v terminále širokom asi 110 stĺpcov alebo viac. Inde sa spočiatku nezobrazí nič a je to v poriadku:

- **Napíšte `/tree` do promptu.** Otvorí panel: vedľa konverzácie v širokom terminále na celú obrazovku, inak priamo nad promptom. `/tree close` ho zatvorí a `/tree` ho vráti.
- **Práve ste ho nainštalovali vnútri bežiacej relácie?** Najprv spustite `/reload-plugins` alebo reštartujte Claude Code, aby sa mod načítal.
- **Žiadny príkaz `/tree`?** Ak už rovnaký názov používa iný doplnok, príkaz modu je `/forge-tree`.
- **Otvoriť pri štarte** (nastavenie, predvolene zapnuté; `o` v paneli alebo `/config`) rozhoduje, či sa panel vôbec otvorí sám.

## Ako sa správa

Mod sleduje. Niečo zmení, len keď to v paneli zvolíte:
- model, effort alebo advisor relácie (spustí za vás `/model`, `/effort` alebo `/advisor`, ako keby ste ich napísali);
- model a effort, ktoré dostanú noví subagenti, pre reláciu;
- model bežiaceho subagenta, od jeho ďalšej požiadavky;
- správa, ktorú z panela pošlete agentovi, a effort, s ktorým ide;
- vlastné nastavenia modu na jeho stránke nastavení (tak, ako ich nastaví `/config`);
- zhustenie konverzácie, keď ho potvrdíte v jeho paneli (spustí `/compact`, ako keby ste ho napísali; bežiace kolo ho podrží do svojho konca);
- zhustenie pri prahu, ktorý nastavíte, so zapnutým prepínačom `Samo` (predvolene zapnutým; keď je vypnutý, príde namiesto toho tip; pozri [Zhustenie pri prahu](#zhustenie-pri-prahu));
- skill bázy znalostí z `►` na jeho stránke (spustí skill, ako keby ste ho napísali);
- dve nastavenia zásad bázy znalostí projektu (`AI/README.md`): režim učenia a limity veľkosti, každé najprv so zálohou.

Len tri nastavenia nechajú mod niečo spustiť samočinne: dve skill bázy znalostí, obe predvolene vypnuté (pozri [Báza znalostí](#báza-znalostí)), a jedno zhustenie, predvolene zapnuté (pozri [Zhustenie pri prahu](#zhustenie-pri-prahu)). Každý iný hook odovzdáva svoju udalosť ďalej nezmenenú, rovnako aj chyba modu.

## Vzhľad a zvuk

Je v sci-fi vzhľade, **Forge HUD**: titulný pruh so stavovou kontrolkou, popísané lišty medzi skupinami, LED pruhy, hlavná relácia ako fialové jadro v koreni stromu, panely v rohových zátvorkách, neónová paleta a námornícka doska na tmavej téme. A hýbe sa: po každej čiare stromu beží kométa, jadro bije, kým Claude pracuje, nové riadky logu sa samy vypisujú, názov nového agenta sa zhmotní, dokončený blikne, zlyhaný sa rozpadne v šume, panely sa rozbaľujú, prejde skenovací lúč, radar krúži nad prázdnym stromom a panel sa pri prvom otvorení naštartuje. Klasický vzhľad je o jedno nastavenie ďalej a nastavenie Pohyb všetko stlmí. Vie tiež prehrať **sci-fi zvuky** pri tom, čo sa deje: volanie advisora, štart, dokončenie, zlyhanie alebo čakanie agenta, koniec kola, červený poplach, kontext, ktorý dosiahne prah zhustenia, rozbeh panela. Sú predvolene zapnuté, okrem volania advisora a štartu nového agenta; každý má vlastný prepínač.

Posiela aj **oznámenia** vlastným kanálom oznámení Claude Code, takže vás zastihnú aj mimo terminálu: keď na vás agent čaká, agent alebo beh workflow zlyhá, beh workflow skončí, hlavná odpoveď na váš prompt je hotová (nie keď ste ju zastavili klávesom Esc, ani pri kole, ktoré prebudila úloha na pozadí), alebo stúpne červený poplach. Jeden druh príde najviac raz za 10 sekúnd (nastavenie Odstup na stránke oznámení: vyp., 5, 10, 20, 30 alebo 60 sekúnd); čo príde medzitým, zlúči sa do ďalšieho. V desktopovej aplikácii Claude sa oznámenie zobrazí, len ak ste sa do relácie nevrátili do 20 sekúnd (alebo do odstupu, ak je kratší); terminál ho zobrazí hneď, ako to jeho kanál oznámení dovoľuje. Kde Claude Code v terminále kanál nemá (napríklad Windows Terminal), ho mod vo Windows zobrazí sám ako oznámenie Windows (pozri [Oznámenia vo Windows](#oznámenia-vo-windows)). Sú predvolene zapnuté a každé má vlastný prepínač; stránka oznámení ukazuje, ako dopadlo posledné.

## Oznámenia vo Windows

Claude Code posiela oznámenie kanálom, ktorý uvádzajú jeho nastavenia (`/config` → Notifications). Pri hodnote `auto` ten kanál vo Windows Terminal nenájde nič, takže by sa tam sám od seba nezobrazilo žiadne oznámenie. V tom prípade ich mod zobrazuje sám:

- **Ako oznámenie Windows**, cez Windows PowerShell, ktorý je súčasťou Windows 10 a 11 (netreba inštalovať žiadny modul). Windows ho uvádza pod **Windows PowerShell** s názvom `Agent Tree // Forge`.
- **Tiché**, lebo za ne hovoria vlastné zvuky modu (so zapnutým Zvukom).
- **Jedno na druh** v centre oznámení: novšie nahradí staršie, takže sa nehromadia.
- **Hneď**: terminál nemá „len keď ste preč“, takže pri predvolených prepínačoch prinesie oznámenie aj koniec každej hlavnej odpovede. Každú udalosť možno vypnúť na stránke oznámení (`o`, potom `Udalosti oznámení`).
- **Len tam, kde Claude Code kanál nemá**: nikdy, keď ste oznámenia v Claude Code vypli, ani keď ste tam zvolili kanál, napríklad zvonček terminálu.
- **Či sa banner zobrazí, rozhoduje Windows**: v režime Nerušiť, alebo s vypnutými oznámeniami pre Windows PowerShell, len pristane v centre oznámení.

Stránka oznámení ukazuje, ako dopadlo posledné, pod svojím nadpisom (`posledné: ✓ odoslané ako oznámenie Windows`, alebo prečo sa nič nezobrazilo), a `►` tam hneď pošle skúšku ktorejkoľvek udalosti.

## Použitie

- V režime celej obrazovky sa panel otvorí vedľa konverzácie pri štarte relácie, ak je terminál dosť široký (asi 110 stĺpcov alebo viac).
- Inak, alebo po jeho zatvorení, ho otvorte pomocou `/tree`. Zatvorte ho pomocou `/tree close`.
- Stlačením `ctrl+x tab` zameriate panel. Potom:
  - `↑` / `↓` presúvajú medzi tlačidlami panela (riadok agenta má dve alebo tri: riadok, `✎` a model bežiaceho agenta).
  - `Enter` alebo klik otvorí prepis agenta v hlavnom zobrazení.
  - Riadok `main` vráti ku konverzácii.
  - `f` zobrazí alebo skryje dokončených agentov.
  - `l` zobrazí alebo skryje log. `f` aj `l` sa pamätajú pre ďalšie relácie.
  - `o` otvorí stránku nastavení: každé nastavenie modu, prepnuté alebo posunuté stlačením (`zap.`/`vyp.`, `− 5 +`) a jazyk. Voľby idú do nastavení Claude Code, tak ako ich ukladá `/config`, pre každú reláciu. Jej riadok `Zvukové udalosti ▸` otvorí stránku zvukov: každý zvuk s `►` na hneď prehranie a vlastným prepínačom. Jej riadok `Udalosti oznámení ▸` otvorí stránku oznámení: každé oznámenie s `►` na hneď odoslanie skúšky (toast povie, či odišla, a ktorým kanálom) a vlastným prepínačom.
  - `t` otvorí stránku optimalizácií, riadok pre každý spôsob, ako minúť menej tokenov. `Báza znalostí` otvorí stránku bázy znalostí (pozri [Báza znalostí](#báza-znalostí)) a `Kontext` stránku kontextu: zhustiť teraz a prah, od ktorého panel hovorí, že sa zhustenie oplatí (pozri [Zhustenie pri prahu](#zhustenie-pri-prahu)). Žltá `▲` vedľa `t` hovorí, že jedna z nich potrebuje pohľad.
  - `h` otvorí legendu; hovorí aj, ako panel zatvoriť (`/tree close`) a znova otvoriť (`/tree`). Na stránke (nastavenia, zvuky, oznámenia, optimalizácie, báza znalostí, kontext) otvorí `h` pomocníka tej stránky, ktorý vysvetľuje každý jej riadok a tlačidlo.
  - Pomocník alebo stránka vyššia ako panel sa listuje: `j` ide o stranu nižšie, `k` o stranu vyššie a riadok `▲  ▼  9–16 / 34` nad riadkom klávesov robí to isté. Nič sa nevynecháva.
  - Na stránkach je to, čo možno stlačiť, azúrové: `►` spustí niečo hneď, `●` označuje používanú hodnotu a `○` inú, ktorú stlačenie zvolí.
- `▾Opus 5.5 · ▾xhigh` v druhom riadku: stlačením modelu alebo effortu vyberiete iný v paneli pod hlavičkou. Panel za vás spustí `/model` alebo `/effort`, takže Claude Code uloží voľbu aj ako predvolenú pre nové relácie, ako keď ich napíšete. Kým sa neprejaví, riadok ju ukazuje ako čakajúcu (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: stlačením vyberiete advisora (Fable, Opus, Sonnet) alebo ho vypnete; panel za vás spustí `/advisor`.
- `▾47%` v riadku kontextu: stlačením zhustíte konverzáciu. Panel pod hlavičkou povie, čo zhustenie číta, a požiada o potvrdenie (`► zhustiť teraz`); panel potom za vás spustí `/compact`. Kým Claude pracuje, počká na koniec kola (`‖ v rade`), potom riadok hovorí `zhusťuje sa`. Kde kontext dosiahol prah zhustenia, `▾` pulzuje (pozri [Zhustenie pri prahu](#zhustenie-pri-prahu)).
- `agents  model: ▾auto   effort: ▾auto`: čo dostanú noví subagenti, len táto relácia. Tu zvolený model platí aj tam, kde Claude žiada iný (nie pre forky, obnovené behy ani agentov workflow). Tu zvolený effort ide s každou požiadavkou subagentov, ktorí sa spustia potom; agenti už pri práci si ponechajú svoj. `/resume` vráti voľbu relácie.
- `▾Haiku 5.5 · low` v riadku bežiaceho subagenta: stlačením modelu prepnete toho agenta od jeho ďalšej požiadavky na iný (`auto` mu vráti jeho vlastný). Nový model načíta kontext agenta znova za svoju cenu. Zvyšok riadku stále otvára prepis agenta. Effort bežiaceho agenta sa prepnúť nedá: Claude Code drží úroveň, s ktorou jeho beh začal.
- `✎` v riadku agenta: napíšte tomu agentovi správu. Na spodku panela sa otvorí orámovaný panel s effortom, s ktorým sa pošle (`auto` ponechá agentov vlastný), a pod ním trojriadkové pole, ktoré sa posúva (`↑` / `↓` sa v ňom pohybujú); `Enter` odošle, `Shift+Enter` začne nový riadok, `×` zatvorí. Bežiaci agent ju prečíta pri svojej ďalšej požiadavke; dokončený sa s ňou znova spustí. Log zaznamená každú odoslanú správu; neodoslaná nechá panel otvorený a povie prečo. To, čo ste napísali, sa pri zatvorenom paneli uchová.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` je beh workflow: jeden riadok pre celý beh s jeho názvom, časom štartu (kde je miesto), počtom agentov, ktorých spustil, a ich stavom, a jeho časom. Pod ním sú agenti pri práci, čakajúci alebo zlyhaní; dokončení sa len počítajú. Stlačením riadku zobrazíte všetkých jeho agentov a ďalším stlačením ich zložíte (`f` zobrazí všetky behy). Popis skriptu workflow je na riadku pod ním. Log zaznamená, kedy beh začne a ako skončí, nie každého jeho agenta. Agenti behu neberú správu ani prepnutie modelu: v teste správa poslaná jednému z nich workflow nedosiahla, ale potom spustila druhý beh toho agenta.
- `+ n ďalšie` na spodku stromu, kde panel nemôže pojať každého agenta: stlačením listujete celým stromom, riadok je agent, hlavička a klávesy ostávajú na mieste. `▲` a `▼` otáčajú stranu (každá strana si ponechá posledný riadok predchádzajúcej), `×` ide späť. Keď sa všetko znova zmestí (vyšší panel, agenti končia), panel sa vráti sám.
- `▾en` na konci horného riadku je jazyk panela. Stlačte ho (klik alebo `ctrl+x tab`, šípky a `Enter`) a vyberte jeden z 24 v paneli, ktorý sa otvorí pod hlavičkou: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Voľba sa pamätá pre každú reláciu. Kým nezvolíte, panel sleduje nastavenie `language` v Claude Code, potom jazyk zobrazenia systému, inak angličtinu.

| Znak | Význam |
|---|---|
| `⠹` | beží (spinner je v farbe modelu) |
| `✓` | hotovo (zelená) |
| `✗` | zlyhalo |
| `■` | zastavené (žltá) |
| `◌` | spúšťa sa (vo farbe modelu) |
| `‖` | čaká |
| `○` | nečinný (vo farbe modelu) |
| `◆` | volanie advisora (nástroj na strane servera; Claude rozhoduje, kedy ho zavolá). Hneď pod riadkom kontextu ukazuje blok advisora jeho model, koľko volaní urobila hlavná relácia a agenti, posledné volanie (kto, pred akým časom, ako dlho) a priemernú dĺžku volaní |
| `◆2` | vedľa agenta: dvakrát sa opýtal advisora |
| `ctx` | podiel kontextového okna ako počasie, stupnica token-weather: ☀ <25 % žltá, ☁ <50 % azúrová, ☂ <75 % modrá, ☇ <90 % purpurová, ↯ 90 %+ červená |
| `643.6k / 1M` | riadok kontextu: použité tokeny z okna, ako ich píše pás token-weather |
| `▾47%` | podiel kontextu; stlačením zhustíte konverzáciu (spustí `/compact` po potvrdení); pulzuje, kde sa zhustenie oplatí (tip zhustenia) |
| `‖ v rade` / `zhusťuje sa` | zhustenie, o ktoré ste požiadali, čakajúce na koniec kola, potom bežiace; skill bázy znalostí ukazuje `‖ v rade`, potom spinner, rovnako |
| `▲ +23.7k` / `▼` | ako kontext za posledné hlavné kolo narástol alebo klesol (zhustenie ho zmenší) |
| `~` | podiel kontextu je miestny odhad: hneď po štarte, po `/resume`, `/clear` alebo zhustení, kým ho prvá odpoveď nezmeria |
| `≈$` | odhad nákladov na strane klienta, nie faktúra |
| `relácia` / `všetko` | využitie plánu, riadok na okno (5 hodín relácie; týždenné, ktoré počíta využitie každého modelu): pruh a využitý podiel (zelená, žltá od 60 %, červená od 90 %; obe sú nastavenia), potom kedy sa obnoví, miestny čas (iný deň jeho názvom: `piatok 18:12`) a ako dlho zostáva (`obnova 16:24 · o 2h12min`). Úzke panely ich nazývajú `5h` a `7d`. Riadky sa zobrazia, keď odpoveď nahlási limity, a len pri predplatnom; od štartu relácie sa ukazujú naposledy známe, označené `~` (už obnovené okná vynechané), kým ich odpoveď nepotvrdí. `/resume` alebo `/clear` ich zachová: sú účtu, nie relácie |
| `▾en` | jazyk panela; stlačením vyberiete jeden z 24 |
| `▾Opus 5.5` / `▾xhigh` | model a effort relácie; stlačením ich zmeníte (spustí `/model` / `/effort`) |
| `→ Sonnet` | model alebo effort, o ktorý panel požiadal, kým sa neprejaví |
| `◆ ▾Fable 5.2` | advisor; stlačením ho zmeníte alebo vypnete (spustí `/advisor`) |
| `agents ▾auto` | čo dostanú noví subagenti, táto relácia: ich model a effort |
| `▾Haiku 5.5` | v riadku bežiaceho agenta: prepne jeho model od jeho ďalšej požiadavky |
| `▾→Sonnet` | prepnutie pre bežiaceho agenta, kým s ním nešla požiadavka |
| `✎` | vedľa modelu agenta: pošle mu správu (dokončený sa znova spustí) |
| `▣` | beh workflow, jeho agenti pod ním, vo farbe čiary stromu (červená, keď zlyhal); stlačením zobrazíte všetkých jeho agentov |
| `× 6  4✓ 1⠹ 1✗` | agenti behu workflow: koľko ich spustil, potom koľko je hotových (zelená), pracuje (farba modelu), zlyhalo (červená); čakajúci `‖` a zastavení `■` žltou |
| `▲  ▼  9–16 / 34  ×` | celý strom po stranách, po stlačení `+ n ďalšie`: otáčanie strán, ktoré riadky sa zobrazujú z koľkých, späť |
| `▲  ▼  9–16 / 34` | pomocník alebo stránka vyššia ako panel; `j` a `k` tiež otáčajú stranu |
| `►` | na stránke: spustí niečo hneď (skill, zvuk, skúšobné oznámenie, zhustenie) |
| `●` / `○` | na stránke: používaná hodnota / iná, ktorú stlačenie zvolí |
| `▲` vedľa `t` | jedna zo stránok optimalizácií potrebuje pohľad: báza znalostí (prekročený limit veľkosti, verdikt, ktorý žiada prácu, zhustenie, z ktorého sa dá učiť), Tokenová diéta (nové návrhy) alebo kontext (tip zhustenia) |
| `↻3` vedľa agenta | tá istá chyba sa vrátila 3-krát v jeho posledných volaniach (znak slučky Tokenovej diéty; len sleduje) |
| `· high` | effort, vedľa modelu relácie a každého agenta: low, med, high, xhigh, max (úzky panel: lo, md, hi, xh, mx) |

## Nastavenia

Nastavujú sa na stránke nastavení panela (`o`) alebo z `/config`; obe ich ukladajú rovnako. Sú **globálne**: Claude Code ich drží v používateľských nastaveniach (`~/.claude/settings.json`, pod `pluginConfigs`), pre každú reláciu a každý projekt. Kópia spustená s `--plugin-dir` si drží vlastné (`forge-agent-tree@inline`), oddelene od nainštalovanej.

| Nastavenie | Predvolené | |
|---|---|---|
| Otvoriť pri štarte | zap. | Otvorí panel pri štarte interaktívnej relácie |
| Forge HUD | zap. | Sci-fi vzhľad; vypnuté: klasický vzhľad. Na svetlej alebo ANSI téme si ponechá pomenované farby Claude Code a nekreslí dosku |
| Pohyb | zap. | Spinner, kým Claude pracuje; svetlo bežiace po pruhoch s tromi bunkami alebo viac a pulz po každej čiare stromu, aj nečinnej. Aj nastavenie zníženého pohybu v Claude Code ho vypína |
| Šírka | 56 | Stĺpce, ktoré si ukotvený panel pýta; ručne potiahnutá šírka vyhráva |
| Riadky logu | 5 | Koľko riadkov logu panel ukazuje (0 až 20; úzke zobrazenie najviac jeden); 0 log skryje |
| Limity: žltá od | 60 | Podiel (%), od ktorého pruh relácie alebo všetkých modelov zožltne a kontrolka HUD ukáže CAUTION |
| Limity: červená od | 90 | Podiel (%), od ktorého sčervenie a kontrolka ukáže CRITICAL; nad žltým |
| Zvuk | zap. | Každý zvuk panela naraz; každá udalosť má vlastný prepínač na stránke zvukov: agent hotový, agent zlyhal, agent čaká, koniec kola, červený poplach, zhustenie a rozbeh sú zapnuté, volanie advisora a nasadenie agenta sú vypnuté. macOS ich prehráva sám, Windows cez PowerShell, Linux cez `paplay` alebo `aplay` |
| Oznámenia | zap. | Každé oznámenie naraz, cez kanál oznámení Claude Code (`/config`); každá udalosť má vlastný prepínač na stránke oznámení, všetky zapnuté: agent čaká, zlyhanie, workflow dokončený, koniec kola, červený poplach; a Odstup tam, predvolene 10 sekúnd, je to, ako často môže prísť jeden druh najviac. Text uvádza agenta, beh workflow alebo začiatok vášho promptu. Vo Windows, kde Claude Code v terminále kanál nemá, mod zobrazí oznámenie ako oznámenie Windows cez PowerShell (pozri [Oznámenia vo Windows](#oznámenia-vo-windows)) |
| Riadok nad promptom | zap. | Kým je panel zatvorený, riadok nad promptom sa číta ako ten z token-weather, s vlastným pruhom kontextu panela tam, kde token-weather kreslí svoj graf, a agentmi pri práci za ním: `☁ Oblačno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k minulé kolo  ⠹ 2 beží · 1 čaká`. Kde je aj vlastný riadok token-weather, tento si ponechá len agentov pri práci |
| Automatická aktualizácia | zap. | Raz denne kópia nainštalovaná z marketplace skontroluje na GitHube novšiu verziu a nainštaluje ju (pozri [Aktualizácie](#aktualizácie)) |
| Báza znalostí: kontrola cez | skript | Ako počíta kontrola bázy znalostí, keď ju spustí jej stránka: `skript` (Node; presne, menej tokenov) alebo `model` (bez Node; viac tokenov, menej presne). `vyp.` neukazuje na stránke živé čísla, len tie z poslednej správy, a žiadnu automatiku (pozri [Báza znalostí](#báza-znalostí)) |
| Báza znalostí: automatika | zap. | Prepočíta čísla stránky bázy znalostí pri štarte, po kole, ktoré upravilo súbor bázy znalostí, a podľa jej časovača; problém dá žltú `▲` vedľa `t`. Len číta súbory a nestojí žiadne tokeny |
| Báza znalostí: časovač | 10 | So zapnutou automatikou počíta aj každých toľko minút (0, 5, 10 alebo 30), aby sa ukázala aj úprava v inom editore |
| Báza znalostí: samočinná kontrola | vyp. | So zapnutou automatikou pri novom probléme mod sám spustí rýchlu kontrolu, raz pre každý stav bázy znalostí, keď je Claude nečinný. Stojí tokeny |
| Báza znalostí: učenie po zhustení | vyp. | Po zhustení konverzácie mod sám spustí učenie na konci kola, raz za zhustenie. Stojí tokeny |
| Tokenová diéta | zap. | Meria, čo nesie každá požiadavka a tento projekt to nikdy nepoužije, z miestnych prepisov projektu; bez tokenov (pozri [Tokenová diéta](#tokenová-diéta)) |
| Tokenová diéta: znak slučky | zap. | `↻n` vedľa agenta, keď sa tá istá chyba vrátila n-krát v jeho posledných 40 volaniach; len sleduje |
| Tokenová diéta: vynechať nástroje | zap. | Navrhuje nástroje a servery MCP, ktoré projekt nikdy nepoužil; `► vynechať` jeden vyberie z relácií tohto projektu, `↺ vrátiť` ho vráti. Vypnuté: nič sa nenavrhuje ani nevynecháva |
| Zhustenie: prah | 50 | Na konci kola, od tohto podielu (%) kontextového okna, panel hovorí, že sa zhustenie oplatí: `▾` v hlavičke pulzuje, raz zaznie zvuk a príde toast. 20 až 90 po 5, alebo vypnuté; nikdy skôr, než kontext narastie o 200k tokenov nad posledný základ (pozri [Zhustenie pri prahu](#zhustenie-pri-prahu)) |
| Zhustenie: samo | zap. | Pri prahu mod na konci kola spustí `/compact` sám, namiesto tipu; nikdy, kým pracuje subagent alebo beh workflow. Stojí jedno volanie zhrnutia a podrobnosti sa stratia |
| Zhustenie: toast | zap. | Toast tipu, raz za cyklus; žiadny, keď mod zhusťuje sám. Jeho zvuk je na stránke zvukov (`Zhustenie`) |

### Globálne alebo len táto relácia

Čo panel nastavuje a ako dlho to platí:

| Uchované | Čo | Kde |
|---|---|---|
| **Globálne**, každá relácia | nastavenia vyššie | používateľské nastavenia Claude Code (`pluginConfigs`) |
| | jazyk panela (`▾en`) | vlastné úložisko modu |
| | model (`▾Opus 5.5`), effort (`▾xhigh`) a advisor (`◆ ▾Fable`) relácie | nastavenia Claude Code: panel spúšťa `/model`, `/effort` a `/advisor`, ktoré ich ukladajú ako predvolené pre nové relácie |
| | či sa zobrazujú dokončení agenti (`f`) a log (`l`) | vlastné úložisko modu |
| | kedy bežala posledná kontrola aktualizácie (raz denne, pozri [Aktualizácie](#aktualizácie)) | vlastné úložisko modu |
| **Tento projekt** | režim učenia a limity veľkosti bázy znalostí | zásady projektu, `AI/README.md`, ktoré mení stránka bázy znalostí (so zálohou v `AI/.kb/`); zdieľa ich každý, kto na projekte pracuje, po jeho commite |
| | ktorý stav bázy znalostí mod skontroloval sám (Báza znalostí: samočinná kontrola) | vlastné úložisko modu, podľa priečinka projektu |
| | meranie Tokenovej diéty, nástroje, ktoré ste vynechali alebo ponechali | vlastné úložisko modu, podľa priečinka projektu |
| **Len táto relácia** | model a effort, ktoré dostanú noví subagenti (`agents  model: ▾auto   effort: ▾auto`) | vlastné úložisko modu, podľa relácie: `/resume` ich vráti, nová relácia začne na `auto` |
| | bežiaci subagent prepnutý na iný model | ten agent, kým beží |
| | effort poslaný so správou subagentovi | ďalšie požiadavky toho agenta |
| | nastavenia zhustenia, kde na stránke kontextu platí `Táto relácia` (predvolené) | záznam relácie: `/resume` ich vráti; nová relácia začne s kópiou globálnych |
| | otvorené alebo zložené behy workflow, zobrazený pohľad (strom, pomocník, stránka) | kým relácia neskončí |

## Aktualizácie

Claude Code aktualizuje doplnky z marketplace, len kde má ten marketplace zapnutú automatickú aktualizáciu, a pre iné marketplace ako oficiálne je vypnutá. Mod si preto kontroluje sám:

- **Kedy:** raz denne, keď sa spustí interaktívna relácia; štart nikdy nezdržuje.
- **Ako:**
  1. `claude plugin list --json` mu povie nainštalovanú verziu a či prišla z marketplace. Kópia spustená z priečinka (`--plugin-dir`) sa nikdy neaktualizuje.
  2. Jedna požiadavka prečíta verziu v `plugin.json` repozitára na GitHube.
  3. Len keď je vyššia, spustí `claude plugin update forge-agent-tree@<marketplace>`.
- **Potom:** oznámenie povie, že nová verzia je nainštalovaná; načíta ju `/reload-plugins` alebo reštart. Ak aktualizácia zlyhá, oznámenie uvedie príkaz na ručné spustenie a tá verzia sa už nepokúša.
- **Vypnutie:** nastavenie Automatická aktualizácia (stránka nastavení alebo `/config`), alebo ktorákoľvek z týchto premenných: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Súkromie:** čo kontrola posiela a komu, je v [PRIVACY.md](../PRIVACY.md).

Automatickú aktualizáciu samotného Claude Code možno zapnúť aj pre tento marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Báza znalostí

Claude Code načíta súbor inštrukcií projektu (`CLAUDE.md` a to, čo importuje) do každej relácie a každého agenta, ktorého spustí. Mod prináša štyri skilly, ktoré ho udržiavajú malý a aktuálny:

- **`forge-kb-init`** zriadi malé jadro (`AGENTS.md`) s mapou tematických súborov, ktoré úloha číta, len keď ich potrebuje, so zásadami a pravidlom učenia. Položí pár otázok, navrhne súbory a zapíše ich až po vašom schválení. Nikdy neprepisuje.
- **`forge-kb-check`** kontroluje veľkosť, opakovania, zastaraný text, rozpory a mŕtve odkazy a povie, či to nechať tak, upratať alebo rozdeliť. Len číta.
- **`forge-kb-learn`** uchová, čo relácia naučila, podľa prísneho meradla a s dôkazmi. Zapisuje sám a zaznamená to, alebo najprv navrhne, ako hovoria zásady projektu.
- **`forge-kb-optimize`** rozdelí jadro tam, kde sa to oplatí: najprv odhadne z vlastných nedávnych úloh projektu, čo jadro opustí oproti tomu, čo by úlohy čítali späť, a text presunie slovo za slovom, len kde sa bilancia oplatí. Rozdelí aj tematické súbory, ktoré prekročili svoj limit veľkosti, o jednu úroveň a po sekciách, upratuje to, čo našla kontrola, a na požiadanie prejde každý riadok. Zapisuje až po vašom schválení, so zálohou.

Stlačte `t`, potom `Báza znalostí`. Stránka ukazuje, čo načíta každá relácia, verdikt poslednej kontroly a čo sa odvtedy zmenilo, s tlačidlom pre každý skill, a režim učenia a limity veľkosti zásad. Kým báza znalostí nie je zriadená, namiesto toho blok `Prvé kroky` očísluje kroky a označí ten, ktorý treba urobiť. Beh je bežné kolo vašej relácie a stojí tokeny. Nič nebeží samo, kým nezapnete jedno z dvoch nastavení.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: báza znalostí, 1 minúta 19 sekúnd"></a></p>

**Báza znalostí** (1:19). Init sa pýta a navrhuje, kontrola dá verdikt, práca ju dopĺňa a optimalizátor naplánuje rozdelenie.

Všetko o nej, od prvého zriadenia po verdikty, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md).

## Tokenová diéta

Každá požiadavka nesie nástroje relácie, zoznam nástrojov, ktoré vie načítať na požiadanie, inštrukcie serverov MCP a zoznam skillov, či ich práca používa, alebo nie. Tokenová diéta meria z vlastných relácií projektu na vašom počítači, čo každá požiadavka nesie a projekt to nikdy nepoužije, v tokenoch na požiadavku a ako týždenné náklady.

- **Nástroje a servery MCP**, ktoré nepoužila žiadna relácia za aspoň 10 relácií počas dvoch týždňov, sa navrhujú: `► vynechať` jeden vyberie z relácií tohto projektu, `✕ ponechať` zastaví návrh, `↺ vrátiť` jeden vráti. Bežiaca konverzácia si nástroje drží do svojho ďalšieho zhustenia, takže jej cache vydrží.
- **Znak slučky:** `↻3` vedľa agenta, keď sa tá istá chyba vrátila trikrát v jeho posledných volaniach. Len sleduje.
- **Žiadne volanie modelu, žiadne tokeny, žiadny zapísaný súbor.** Pracovná plocha, vaše vlastné nástroje a web sa nikdy nenavrhujú.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokenová diéta, 1 minúta 34 sekúnd"></a></p>

**Tokenová diéta** (1:34). Čo nesie každá požiadavka, hoci to projekt nikdy nepoužije: vynechá sa jedným stlačením a rovnako ľahko sa vráti.

Stlačte `t`, potom `Tokenová diéta`. Všetko o nej je v [TOKEN_DIET.md](TOKEN_DIET.sk.md).

## Zhustenie pri prahu

Každá požiadavka číta celú konverzáciu z cache promptov. Pri okne 1M môže konverzácia narásť na stovky tisíc tokenov, kým ju Claude Code zhustí sám (blízko limitu okna alebo po približne hodine nečinnosti), a každá požiadavka platí za všetko. Zhustenie namiesto nej nechá zhrnutie, takže požiadavky po ňom nesú menej.

- **Predvolene samo:** na konci kola, keď kontext dosiahol prah (predvolene 50 %), mod spustí `/compact` sám, bez zvuku a toastu; log to zaznamená.
- **Tip, po vypnutí prepínača:** s vypnutým `Samo` namiesto toho pulzuje `▾` v hlavičke, stránka kontextu povie, čo zhustenie teraz ušetrí na požiadavku, a raz zaznie zvuk a príde toast. Rozhodujete vy: riadok `Kontext` na tej stránke zhustí po potvrdení.
- **Len kde sa to oplatí:** nikdy skôr, než kontext narastie o 200k tokenov nad posledný základ (to, čo požiadavka niesla hneď po poslednom zhustení), nikdy nad 90 % (prvé príde vlastné zhustenie Claude Code), nie kým pracuje subagent alebo beh workflow, a nie do 10 minút od posledného zhustenia. Pri okne 200k to takmer nikdy neplatí a vlastné zhustenie Claude Code tam stačí.
- **Globálne alebo táto relácia:** platia vlastné nastavenia tejto relácie (predvolene) alebo globálne nastavenia (`/config`). Relácia začne s oboma rovnakými a ponechá si ich cez `/resume`. Zmena urobená na stránke zostane v tejto relácii; ak ich chcete zmeniť pre nové relácie, najprv zvoľte `Globálne`, alebo ich nastavte v `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: stránka kontextu, 1 minúta 4 sekundy"></a></p>

**Stránka kontextu** (1:04). Kde konverzácia stojí, zhustenie pri prahu na konci kola, alebo len tip.

Zhustenie stojí jedno volanie zhrnutia a podrobnosti sa stratia: Claude môže súbory čítať znova. Stlačte `t`, potom `Kontext`. Všetko o ňom je v [CONTEXT.md](CONTEXT.sk.md); ako sme ho ocenili na skutočných prepisoch, v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#zhustenie-pri-prahu).

## Optimalizácia tokenov

Pracujeme na spôsoboch, ako minúť menej tokenov bez horších odpovedí.

- **Optimalizácia bázy znalostí** drží malé to, čo načíta každá relácia: jadro a tematické súbory čítané, len keď ich úloha potrebuje. Zriadenie, kontrola, učenie a optimalizátor sú súčasťou modu (pozri [Báza znalostí](#báza-znalostí)); metóda funguje aj ručne.
- **Tokenová diéta** meria, čo nesie každá požiadavka a projekt to nikdy nepoužije, a nepoužívané nástroje vynechá na stlačenie (pozri [Tokenová diéta](#tokenová-diéta)).
- **Zhustenie pri prahu** zhustí konverzáciu, keď sa zhustenie oplatí (predvolene zapnuté), alebo, keď je ten prepínač vypnutý, povie, kedy sa oplatí (pozri [Zhustenie pri prahu](#zhustenie-pri-prahu)).
- **Delegačné nápovedy** sú zatiaľ vo fáze výskumu. Keď sa úloha dá rozdeliť, model by jej časti odovzdal subagentom, každému na model a úroveň effortu, ktoré sa k časti hodia.

Dokumentujeme to otvorene: metóda, merania, náklady a chyby sú v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md).

## Vývoj

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Súbory:
- `hooks/register.tsx`: hooky.
- `hooks/model.ts`: zmeny stavu ako čisté funkcie.
- `hooks/layout.ts`: panel ako riadky prispôsobené jeho stĺpcom a riadkom.
- `hooks/format.ts`: názvy, čísla a šírky; časy v jazyku panela.
- `hooks/words.ts` a `hooks/langs-*.ts`: slová panela v každom z jeho 24 jazykov.
- `hooks/update.ts`: denná kontrola aktualizácie, ako čisté rozhodnutia.
- `hooks/kb/`: rozhodnutia bázy znalostí ako čisté funkcie, zdieľané skriptami skillov a panelom.
- `scripts/`: vstup Node skillov (Node 22.18 alebo novší); len číta a zapisuje súbory.
- `skills/forge-kb-*/`: skilly bázy znalostí.
- `types/index.d.ts`: zmluva `$.state`.

## Kľúčové slová

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Podporte projekt

**Agent Tree // Forge** vyvíja a udržiava nezávisle a poskytuje zadarmo.

Ak vám tento doplnok šetrí čas pri vývoji, pomáha vášmu podnikaniu alebo uľahčuje každodennú prácu, zvážte, prosím, hviezdičku ⭐ pre repozitár na GitHube.

- ⭐ [Označte repozitár hviezdičkou](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Podeľte sa o svoju spätnú väzbu a skúsenosti
- 🐛 [Nahláste chyby a navrhnite vylepšenia](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Odporučte doplnok iným vývojárom
- ☕ Zvážte sponzorovanie jeho ďalšieho vývoja

Aj obyčajná hviezdička na GitHube je významný spôsob, ako povedať ďakujem.

**Open source je zadarmo na používanie, ale nie je zadarmo na vytvorenie a údržbu.**

---

## Licencia

Apache-2.0
