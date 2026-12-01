# Agent Tree // Forge

**Uvidíte všechno. Ovládáte každého agenta. Utratíte méně tokenů.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalace)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalace)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalace)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#ukázka-v-akci)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#použití)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#jak-se-chová)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#ukázka-v-akci)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#použití)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#znalostní-báze)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokenová-dieta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Vaše řídicí středisko pro Claude Code.*

Pozorování v reálném čase · Interaktivní správa agentů · Nativní integrace do terminálu

**Agent Tree // Forge** je mod (plugin) pro [Claude Code](https://claude.com/claude-code), který do jeho terminálu přidává živý boční panel. Panel ukazuje vše, co aktuální relace spouští, jako jeden strom: hlavní konverzaci, každého subagenta a každý běh workflow a volání advisora. U každého je jeho model, effort, stav, aktuální nástroj a využití kontextu, a to pod hlavičkou s kontextem relace, limity využití a cenou.

**K čemu je dobrý**

**Zjistěte, kam mizí vaše tokeny. Pak jich utraťte méně.**

V dlouhé relaci Claude Code platí každý požadavek znovu za všechno, co nese: instrukce projektu, seznam nástrojů a celou konverzaci. Agent Tree // Forge ukazuje, kam jdou peníze, a ořeže, co není potřeba.

| Funkce | Co nám ušetřila | Její cena |
|---|---|---|
| [Znalostní báze](#znalostní-báze): malé jádro; zbytek čte jen úkol, který ho potřebuje | **20 % nákladů** za týden skutečné práce ($123 z $604) | běhy skillů, když je spustíte |
| [Zhuštění u prahu](#zhuštění-u-prahu): v okně 1M zhustí samo při 50 % | **15–18 % nákladů hlavních konverzací** při přehrání skutečných přepisů (horní mez) | volání shrnutí (u nás asi $0.41, z 452k tokenů na 17k) |
| [Tokenová dieta](#tokenová-dieta): na stisk vynechá, co projekt nikdy nepoužije | **asi 4.8k tokenů z každého požadavku**, u nás asi $9 týdně | nic: nevolá žádný model |

Všechny tři ořezávají jinou část požadavku (instrukce, konverzaci, seznam nástrojů), takže fungují vedle sebe, ale jejich podíly jsou z různých celků a nesčítají se. Čísla pocházejí z naší vlastní práce a u vás se mohou lišit: proto optimalizátor znalostní báze nejdřív z vlastní práce vašeho projektu spočítá, zda se dělení vyplatí. Každé měření je veřejné, se svou metodou, náklady i chybami: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md).

**Vidět a řídit**
- **Co Claude dělá, živě:** každý agent, subagent a běh workflow v jednom stromu: jeho model, effort, stav a nástroj, který právě spouští.
- **Využití na první pohled:** kontextové okno, 5hodinové a 7denní limity využití s časy obnovy, odhadovaná cena a volání advisora.
- **Řízení z panelu:** přepnout model, effort či advisora relace, zvolit, co dostanou noví subagenti, přesunout běžícího agenta na jiný model, poslat agentovi zprávu nebo na stisk zhustit konverzaci.
- **Zaseknutý agent:** `↻3` vedle agenta, když se stejná chyba vrátila třikrát, takže to uvidíte dřív, než spálí další tokeny.
- **Instrukce projektu stále aktuální:** skilly, které z práce samotné zakládají, kontrolují a rozvíjejí znalostní bázi, již Claude Code načítá do každé relace.

**Kde a s čím**
- Claude Code 2.1.328 nebo novější, v jeho terminálovém rozhraní, na Windows, macOS nebo Linuxu. Běží na API modů Claude Code, které je v předběžném přístupu a může se mezi verzemi měnit.
- Panel se připojí vedle chatu v režimu celé obrazovky, když je terminál dost široký (asi 110 sloupců); jinak ho otevře `/tree` (viz [Panel se nezobrazuje? Napište `/tree`](#panel-se-nezobrazuje-napište-tree)).
- Rozhraní mluví 24 jazyky. Je ve sci-fi vzhledu, Forge HUD, nebo v klasickém, s volitelnými zvuky a oznámeními.

Pozoruje a nic nemění, dokud v panelu nic nevyberete (ani nástroj, který Tokenová dieta vynechá, se nevynechá bez vašeho stisku). Sám nevolá žádné modely: skilly znalostní báze a `/compact` běží ve vaší relaci, když je stisknete, když mod u prahu zhustí konverzaci (ve výchozím stavu zapnuté; vypne to jeden přepínač), nebo, s jednou ze dvou voleb, které jsou ve výchozím stavu vypnuté, když mod sám spustí skill. Jediné síťové volání je denní kontrola vlastní aktualizace, kterou lze vypnout (viz [Aktualizace](#aktualizace) a [PRIVACY.md](../PRIVACY.md)).

---

## Obsah

- [Co je nového?](#co-je-nového)
- [Ukázka v akci](#ukázka-v-akci)
- [Instalace](#instalace)
  - [Panel se nezobrazuje? Napište `/tree`](#panel-se-nezobrazuje-napište-tree)
- [Jak se chová](#jak-se-chová)
- [Vzhled a zvuk](#vzhled-a-zvuk)
- [Oznámení ve Windows](#oznámení-ve-windows)
- [Použití](#použití)
- [Nastavení](#nastavení)
  - [Globálně, nebo jen pro tuto relaci](#globálně-nebo-jen-pro-tuto-relaci)
- [Aktualizace](#aktualizace)
- [Znalostní báze](#znalostní-báze)
- [Tokenová dieta](#tokenová-dieta)
- [Zhuštění u prahu](#zhuštění-u-prahu)
- [Optimalizace tokenů](#optimalizace-tokenů)
- [Vývoj](#vývoj)
- [Klíčová slova](#klíčová-slova)
- [Podpořte projekt](#podpořte-projekt)
- [Licence](#licence)

---

## Co je nového?

Co se změnilo v každé verzi, od nejnovější, je v [RELEASE_NOTES.md](RELEASE_NOTES.cs.md). Průvodci skilly znalostní báze, Tokenovou dietou a stránkou kontextu jsou také v [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md), [TOKEN_DIET.md](TOKEN_DIET.cs.md), [CONTEXT.md](CONTEXT.cs.md) a jak měříme, co ušetří, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md).

## Ukázka v akci

**Video.** Krátké video s anglickým komentářem ukazuje strom agentů při práci. Kliknutím na obrázek se video otevře na YouTube. Znalostní báze, Tokenová dieta a stránka kontextu mají každá své video ve vlastní sekci níže.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: strom agentů, 1 minuta 24 sekund"></a></p>

**Strom** (1:24). Všichni agenti v jednom stromu, hlavička, agent čekající na schválení nebo uvízlý na chybě, ovládání z panelu, běh workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD, zatímco Claude pracuje: hlavička s modelem, kontextem, limity a advisorem; strom agentů s kometou, která běží po jeho liniích; log, do něhož se píše nejnovější řádek"></p>

**Zatímco Claude pracuje.** Hlavička shrnuje relaci: model a effort, zaplnění kontextu, limity využití a advisora. Pod ní je každý agent jeden řádek s modelem, aktuálním nástrojem a využitím kontextu a po liniích stromu běží kometa. Agent, který stále naráží na stejnou chybu, dostane žluté `↻` a počet (tady průzkumník, `↻4 · stejná chyba 4×`). Log dole vypisuje, co se právě stalo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Panel s výběrem, který se rozbaluje pod hlavičkou: model relace, používaný model zvýrazněn"><br><b>Panely s výběrem.</b> <code>▾</code> otevře pod hlavičkou panel: model, effort či advisor relace, nebo to, co dostanou noví subagenti. Volba spustí stejný příkaz, jaký byste napsali (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), a hlavička ji ukazuje jako čekající, dokud se neprojeví.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panel zprávy na dně panelu: řádek s effortem a zpráva psaná agentovi"><br><b>Zpráva agentovi.</b> <code>✎</code> na řádku agenta otevře panel zprávy na dně panelu. Běžící agent ji přečte při dalším kroku a dokončený se s ní znovu spustí, s effortem zvoleným nad polem.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Běh workflow jako jeden řádek s agenty pod ním a pruhem čety s jejich stavy"><br><b>Běhy workflow.</b> Běh workflow je jeden řádek: jeho název, agenti spočtení podle stavu, jeho čas a pruh čety s jejich stavy. Agenti při práci visí pod ním a stisk řádku ukáže všechny.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Prázdný strom s radarem, který krouží vedle slov Zatím žádní subagenti"><br><b>Prázdný strom.</b> Dokud nenastartuje první subagent, vedle „Zatím žádní subagenti.“ krouží radar. Hlavička i log fungují jako vždy.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Stránka znalostní báze: co načítá každá relace, verdikt poslední kontroly, tlačítka skillů a volby; rychlá kontrola čeká na kolo, běží a verdikt se změní na nechat být"><br><b>Stránka znalostní báze.</b> <code>t</code>, pak <code>Znalostní báze</code>: co načítá každá relace, verdikt poslední kontroly a co se změnilo, s tlačítkem pro každý skill. Tady <code>► rychlá</code> počká na konec kola Claude, spustí se a její verdikt se změní z „uklidit ručně“ na „nechat být“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokenová dieta: čtyři nové návrhy na stránce optimalizací, pak její stránka; server a nástroj se vynechají a nástroj se vrátí"><br><b>Tokenová dieta.</b> <code>t</code>, pak <code>Tokenová dieta</code>: co nese každý požadavek, ale projekt to nikdy nepoužije. Tady stránka optimalizací ukazuje <code>▲ 4 nové</code>; na stránce se server MCP a vestavěný nástroj vynechají tlačítkem <code>► vynechat</code> a nástroj se vrátí tlačítkem <code>↺ vrátit</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Startovací sekvence: píše se název, systémy hlásí OK, pak se panel vykreslí"><br><b>Start.</b> Když se panel otevře poprvé, Forge HUD nastartuje: píše se název, systémy hlásí stav a pak se panel vykreslí. Volba Pohyb nebo nastavení omezeného pohybu v Claude Code tento i každý jiný efekt zastaví.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalace

Z terminálu:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Uvnitř relace:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Panel se nezobrazuje? Napište `/tree`

Panel se sám otevře, jen když relace začíná, v režimu celé obrazovky Claude Code, v terminálu širokém asi 110 sloupců či víc. Jinde se zprvu nic neukáže, a to je v pořádku:

- **Napište do promptu `/tree`.** Otevře panel: vedle chatu v širokém terminálu na celou obrazovku, jinak vložený nad prompt. `/tree close` ho zavře a `/tree` ho vrátí.
- **Právě jste ho nainstalovali v běžící relaci?** Nejdřív spusťte `/reload-plugins` nebo restartujte Claude Code, aby se mod načetl.
- **Žádný příkaz `/tree`?** Pokud název už používá jiný plugin, příkaz modu je `/forge-tree`.
- **Otevřít při startu** (volba, ve výchozím stavu zapnutá; `o` v panelu, nebo `/config`) rozhoduje, zda se vůbec otevře sám.

## Jak se chová

Mod pozoruje. Něco mění, jen když to v panelu vyberete:
- model, effort či advisora relace (spustí za vás `/model`, `/effort` nebo `/advisor`, jako byste je napsali);
- model a effort, které dostanou noví subagenti, pro relaci;
- model běžícího subagenta, od jeho dalšího požadavku;
- zprávu, kterou z panelu pošlete agentovi, a effort, s nímž jde;
- vlastní volby modu na jeho stránce nastavení (jako je nastavuje `/config`);
- zhuštění konverzace, jakmile ho potvrdíte v jeho panelu (spustí `/compact`, jako byste ho napsali; běžící kolo ho podrží do svého konce);
- zhuštění u prahu, který nastavíte, se zapnutým přepínačem `Samo` (ve výchozím stavu zapnutý; vypnutý dá místo toho tip; viz [Zhuštění u prahu](#zhuštění-u-prahu));
- skill znalostní báze z `►` na její stránce (spustí skill, jako byste ho napsali);
- dvě nastavení zásad znalostní báze projektu (`AI/README.md`): režim učení a limity velikosti, každé nejdřív se zálohou.

Jen tři volby nechají mod něco spustit samotný: dvě skill znalostní báze, obě ve výchozím stavu vypnuté (viz [Znalostní báze](#znalostní-báze)), a jedna zhuštění, ve výchozím stavu zapnutá (viz [Zhuštění u prahu](#zhuštění-u-prahu)). Každý další hook předá svou událost beze změny, stejně tak chyba v modu.

## Vzhled a zvuk

Je ve sci-fi vzhledu, **Forge HUD**: titulní lišta se stavovou kontrolkou, popsané lišty mezi skupinami, LED pruhy, hlavní relace jako fialové jádro v kořeni stromu, panely v rohových závorkách, neonová paleta a námořnická deska na tmavém motivu. A hýbe se: kometa běží po každé linii stromu, jádro tluče, zatímco Claude pracuje, nové řádky logu se samy vypisují, jméno nového agenta se zhmotní, dokončený bliká, selhaný se zadrhne, panely se rozbalují, projede skenovací linka, radar krouží nad prázdným stromem a panel při prvním otevření nastartuje. Klasický vzhled je na jedno nastavení daleko a volba Pohyb zastaví všechno. Může také přehrávat **sci-fi zvuky** pro to, co se děje: volání advisora, start, dokončení, selhání či čekání agenta, konec kola, červený poplach, kontext, který dosáhl prahu zhuštění, zapnutí panelu. Jsou ve výchozím stavu zapnuté, kromě volání advisora a startu nového agenta; každý má svůj vlastní přepínač.

Posílá také **oznámení** vlastním kanálem oznámení Claude Code, takže vás zasáhnou i mimo terminál: když na vás agent čeká, agent nebo běh workflow selže, běh workflow skončí, hlavní odpověď na váš prompt je hotová (ne když jste ji zastavili Esc, ani u kola, které probudila úloha na pozadí), nebo se zvedne červený poplach. Jeden druh přijde nejvýše jednou za 10 sekund (nastavení Odstup na stránce oznámení: vyp., 5, 10, 20, 30 nebo 60 sekund); co přijde mezitím, se sloučí do dalšího. V aplikaci Claude pro počítače se oznámení ukáže, jen když jste se do relace nevrátili do 20 sekund (nebo do odstupu, je-li kratší); terminál ho ukáže hned, jak jeho kanál oznámení dovolí. Kde Claude Code nemá v terminálu kanál (například Windows Terminal), mod ve Windows oznámení ukáže sám jako oznámení Windows (viz [Oznámení ve Windows](#oznámení-ve-windows)). Jsou ve výchozím stavu zapnutá a každé má svůj přepínač; stránka oznámení ukazuje, jak dopadlo to poslední.

## Oznámení ve Windows

Claude Code posílá oznámení kanálem, který uvádí jeho nastavení (`/config` → Notifications). Při hodnotě `auto` ten kanál ve Windows Terminal nic nenajde, takže by se tam samo žádné oznámení neukázalo. V tom případě mod své oznámení ukazuje sám:

- **Jako oznámení Windows**, přes Windows PowerShell, který je součástí Windows 10 a 11 (není co instalovat). Windows ho uvádí pod **Windows PowerShell**, s titulkem `Agent Tree // Forge`.
- **Tiché**, protože za ně mluví vlastní zvuky modu (se zapnutým Zvukem).
- **Jedno na druh** v centru oznámení: novější nahradí starší, takže se nehromadí.
- **Hned**: terminál nemá „jen když jste pryč“, takže se s výchozími přepínači ozve i konec každé hlavní odpovědi. Každou událost lze vypnout na stránce oznámení (`o`, pak `Události oznámení`).
- **Jen tam, kde Claude Code nemá kanál**: nikdy ne, když jste oznámení v Claude Code vypnuli, ani když jste tam zvolili kanál, například zvonek terminálu.
- **O zobrazení bannerů rozhoduje Windows**: v režimu Nerušit nebo s vypnutými oznámeními pro Windows PowerShell oznámení jen dopadne do centra oznámení.

Stránka oznámení ukazuje pod nadpisem, jak dopadlo poslední (`naposled: ✓ odesláno jako oznámení Windows`, nebo proč se nic nezobrazilo), a `►` tam hned pošle zkoušku kterékoli události.

## Použití

- V režimu celé obrazovky se panel při startu relace otevře vedle chatu, je-li terminál dost široký (asi 110 sloupců či víc).
- Jinak, nebo po zavření, ho otevřete `/tree`. Zavřete ho `/tree close`.
- Stiskem `ctrl+x tab` panel zaměříte. Pak:
  - `↑` / `↓` přesouvají mezi tlačítky panelu (řádek agenta má dvě nebo tři: řádek, `✎` a model běžícího agenta).
  - `Enter` nebo klik otevře přepis agenta v hlavním zobrazení.
  - Řádek `main` vrací ke konverzaci.
  - `f` ukáže či skryje dokončené agenty.
  - `l` ukáže či skryje log. `f` i `l` se pamatují pro další relace.
  - `o` otevře stránku nastavení: každou volbu modu, přepínanou či posouvanou stiskem (`zap.`/`vyp.`, `− 5 +`) a jazyk. Volby se ukládají do nastavení Claude Code, jako je ukládá `/config`, pro každou relaci. Její řádek `Zvukové události ▸` otevře stránku zvuků: každý zvuk s `►` pro okamžité přehrání a vlastním přepínačem. Její řádek `Události oznámení ▸` otevře stránku oznámení: každé oznámení s `►` pro okamžité odeslání zkoušky (toast říká, zda odešla a kterým kanálem) a vlastním přepínačem.
  - `t` otevře stránku optimalizací, řádek pro každý způsob, jak utratit méně tokenů. `Znalostní báze` otevře stránku znalostní báze (viz [Znalostní báze](#znalostní-báze)) a `Kontext` stránku kontextu: zhustit teď a práh, od kterého panel říká, že se zhuštění vyplatí (viz [Zhuštění u prahu](#zhuštění-u-prahu)). Žlutá `▲` vedle `t` říká, že jedna z nich potřebuje pohled.
  - `h` otevře legendu; říká také, jak panel zavřít (`/tree close`) a znovu otevřít (`/tree`). Na stránce (nastavení, zvuky, oznámení, optimalizace, znalostní báze, kontext) otevře `h` nápovědu té stránky, která vysvětluje každý její řádek a tlačítko.
  - Nápověda či stránka vyšší než panel se listuje: `j` o stránku dolů, `k` o stránku nahoru a totéž dělá řádek `▲  ▼  9–16 / 34` nad klávesami. Nic se nevynechá.
  - Na stránkách je to, co lze stisknout, azurové: `►` hned něco spustí, `●` značí používanou hodnotu a `○` jinou, kterou stisk zvolí.
- `▾Opus 5.5 · ▾xhigh` ve druhém řádku: stiskem modelu či effortu zvolíte jiný v panelu pod hlavičkou. Panel za vás spustí `/model` nebo `/effort`, takže Claude Code uloží volbu i jako výchozí pro nové relace, jako když je napíšete. Dokud se neprojeví, řádek ji ukazuje jako čekající (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: stiskem zvolíte advisora (Fable, Opus, Sonnet) nebo ho vypnete; panel za vás spustí `/advisor`.
- `▾47%` v řádku kontextu: stiskem konverzaci zhustíte. Panel pod hlavičkou říká, co zhuštění čte, a žádá o potvrzení (`► zhustit teď`); panel pak za vás spustí `/compact`. Zatímco Claude pracuje, počká na konec kola (`‖ ve frontě`), pak řádek říká `zhušťuje se`. Kde kontext dosáhl prahu zhuštění, `▾` pulzuje (viz [Zhuštění u prahu](#zhuštění-u-prahu)).
- `agenti  model: ▾auto   effort: ▾auto`: co dostanou noví subagenti, jen pro tuto relaci. Zde zvolený model platí i tam, kde Claude žádá jiný (ne pro forky, obnovené běhy ani agenty workflow). Zde zvolený effort jde s každým požadavkem subagentů, kteří nastartují potom; agenti už při práci si nechají svůj. `/resume` vrátí volbu relace.
- `▾Haiku 5.5 · low` na řádku běžícího subagenta: stiskem modelu přepnete toho agenta na jiný od jeho dalšího požadavku (`auto` mu vrátí jeho vlastní). Nový model čte kontext agenta znovu za svou cenu. Zbytek řádku dál otevírá přepis agenta. Effort běžícího agenta přepnout nelze: Claude Code drží úroveň, s níž jeho běh začal.
- `✎` na řádku agenta: napíšete tomu agentovi zprávu. Na dně panelu se otevře orámovaný panel s effortem, s nímž ji poslat (`auto` ponechá agentův vlastní), a pod ním pole o třech řádcích, které se posouvá (`↑` / `↓` se v něm pohybují); `Enter` odešle, `Shift+Enter` začne nový řádek, `×` zavře. Běžící agent ji přečte při dalším požadavku; dokončený se s ní znovu spustí. Log zaznamená každou odeslanou zprávu; nedoručená nechá panel otevřený a řekne proč. Co jste napsali, se při zavřeném panelu zachová.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` je běh workflow: jeden řádek pro celý běh, s jeho názvem, kdy začal (kde je místo), kolik agentů spustil a v jakém jsou stavu, a jeho časem. Pod ním jsou agenti při práci, čekající nebo selhaní; dokončení se jen počítají. Stiskem řádku ukážete všechny jeho agenty a dalším stiskem je složíte (`f` ukáže agenty všech běhů). Popis skriptu workflow je na řádku pod tím. Log zaznamená, kdy běh začne a jak skončí, ne každého jeho agenta. Agenti běhu nepřijímají zprávu ani přepnutí modelu: při zkoušce zpráva poslaná jednomu z nich nedošla do workflow, ale poté spustila druhý běh toho agenta.
- `+ n další` na dně stromu, kde panel nemůže pojmout každého agenta: stiskem listujete celým stromem, řádek je agent, hlavička a klávesy zůstávají na místě. `▲` a `▼` otáčejí stránky (každá si ponechá poslední řádek té před ní), `×` vrací zpět. Jakmile se všechno znovu vejde (vyšší panel, agenti končí), panel se vrátí sám.
- `▾en` na konci horního řádku je jazyk panelu. Stiskněte ho (klik, nebo `ctrl+x tab`, šipky a `Enter`) a vyberte jeden z 24 v panelu, který se otevře pod hlavičkou: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Volba se pamatuje pro každou relaci. Dokud nezvolíte, panel se řídí nastavením `language` v Claude Code, pak zobrazovacím jazykem systému, jinak angličtinou.

| Znak | Význam |
|---|---|
| `⠹` | běží (spinner je v barvě modelu) |
| `✓` | hotovo (zelená) |
| `✗` | selhal |
| `■` | zastaveno (žlutá) |
| `◌` | spouští se (v barvě modelu) |
| `‖` | čeká |
| `○` | nečinný (v barvě modelu) |
| `◆` | volání advisora (nástroj na serveru; Claude rozhoduje, kdy ho zavolá). Hned pod řádkem kontextu blok advisora ukazuje jeho model, kolik volání provedla hlavní relace a agenti, poslední volání (kdo, před jak dlouhou dobou, jak dlouho trvalo) a průměrnou délku volání |
| `◆2` | vedle agenta: dvakrát se zeptal advisora |
| `ctx` | podíl kontextového okna jako počasí, škála token-weather: ☀ <25 % žlutá, ☁ <50 % azurová, ☂ <75 % modrá, ☇ <90 % purpurová, ↯ 90 %+ červená |
| `643.6k / 1M` | řádek kontextu: tokeny v použití nad oknem, jak je píše pás token-weather |
| `▾47%` | podíl kontextu; stiskem konverzaci zhustíte (po potvrzení spustí `/compact`); pulzuje, kde se zhuštění vyplatí (tip zhuštění) |
| `‖ ve frontě` / `zhušťuje se` | zhuštění, o které jste požádali, čeká na konec kola, pak běží; skill znalostní báze ukazuje `‖ ve frontě`, pak spinner, stejným způsobem |
| `▲ +23.7k` / `▼` | jak kontext během posledního hlavního kola vzrostl či se zmenšil (zhuštění ho zmenší) |
| `~` | podíl kontextu je místní odhad: hned po startu, `/resume`, `/clear` nebo zhuštění, dokud ho první odpověď nezměří |
| `≈$` | odhad ceny na straně klienta, ne účet |
| `relace` / `vše` | využití plánu, řádek na okno (5 hodin relace; týdenní, které počítá využití všech modelů): pruh a využitý podíl (zelená, žlutá od 60 %, červená od 90 %; obojí jsou volby), pak kdy se obnoví, místní čas (jiný den jeho názvem: `pátek 18:12`) a za jak dlouho (`obnova 16:24 · za 2h12min`). Úzké panely je nazývají `5h` a `7d`. Řádky se objeví, až odpověď ohlásí limity, a jen u předplatného; od startu relace se ukazují poslední známé, označené `~` (okna, která se už obnovila, vynechána), dokud je odpověď nepotvrdí. `/resume` ani `/clear` je nezmění: patří účtu, ne relaci |
| `▾en` | jazyk panelu; stiskem zvolíte jeden z 24 |
| `▾Opus 5.5` / `▾xhigh` | model a effort relace; stiskem je změníte (spustí `/model` / `/effort`) |
| `→ Sonnet` | model či effort, který panel vyžádal, dokud se neprojeví |
| `◆ ▾Fable 5.2` | advisor; stiskem ho změníte nebo vypnete (spustí `/advisor`) |
| `agenti ▾auto` | co dostanou noví subagenti v této relaci: jejich model a effort |
| `▾Haiku 5.5` | na řádku běžícího agenta: přepne jeho model od jeho dalšího požadavku |
| `▾→Sonnet` | přepnutí pro běžícího agenta, dokud s ním nešel požadavek |
| `✎` | vedle modelu agenta: pošle mu zprávu (dokončený se znovu spustí) |
| `▣` | běh workflow, jeho agenti pod ním, v barvě linií stromu (červená, když selhal); stiskem ukážete všechny jeho agenty |
| `× 6  4✓ 1⠹ 1✗` | agenti běhu workflow: kolik jich spustil, pak kolik je hotových (zelená), pracujících (barva modelu), selhaných (červená); čekající `‖` a zastavení `■` žlutě |
| `▲  ▼  9–16 / 34  ×` | celý strom po stránkách, po stisku `+ n další`: otočit stránku, které řádky se ukazují z kolika, zpět |
| `▲  ▼  9–16 / 34` | nápověda či stránka vyšší než panel; stránky otáčejí i `j` a `k` |
| `►` | na stránce: hned něco spustí (skill, zvuk, zkušební oznámení, zhuštění) |
| `●` / `○` | na stránce: používaná hodnota / jiná, kterou stisk zvolí |
| `▲` vedle `t` | jedna ze stránek optimalizací potřebuje pohled: znalostní báze (překročený limit velikosti, verdikt žádající práci, zhuštění, z něhož se lze učit), Tokenová dieta (nové návrhy) nebo kontext (tip zhuštění) |
| `↻3` vedle agenta | stejná chyba se vrátila 3krát v jeho posledních voláních (znak smyčky Tokenové diety; jen sleduje) |
| `· high` | effort, vedle modelu relace a každého agenta: low, med, high, xhigh, max (úzký panel: lo, md, hi, xh, mx) |

## Nastavení

Nastavují se na stránce nastavení panelu (`o`) nebo z `/config`; obojí je ukládá stejně. Jsou **globální**: Claude Code je drží v uživatelském nastavení (`~/.claude/settings.json`, pod `pluginConfigs`), pro každou relaci a každý projekt. Kopie spuštěná s `--plugin-dir` si drží vlastní (`forge-agent-tree@inline`), odděleně od nainstalované.

| Volba | Výchozí | |
|---|---|---|
| Otevřít při startu | zap. | Otevře panel při startu interaktivní relace |
| Forge HUD | zap. | Sci-fi vzhled; vyp.: klasický vzhled. Na světlém či ANSI motivu si ponechá pojmenované barvy Claude Code a nekreslí desku |
| Pohyb | zap. | Spinner, zatímco Claude pracuje; světlo běžící po pruzích o třech buňkách či více a puls po každé linii stromu, i při nečinnosti. Vypne ho i nastavení omezeného pohybu v Claude Code |
| Šířka | 56 | Sloupce, které si ukotvený panel žádá; ručně tažená šířka vyhrává |
| Řádky logu | 5 | Kolik řádků logu panel ukazuje (0 až 20; úzké zobrazení nejvýše jeden); 0 log skryje |
| Limity: žlutá od | 60 | Podíl (%), od něhož pruh relace či všech modelů zežloutne a lampa HUD ukáže POZOR |
| Limity: červená od | 90 | Podíl (%), od něhož zčervená a lampa ukáže KRITICKÉ; nad žlutou |
| Zvuk | zap. | Každý zvuk panelu najednou; každá událost má na stránce zvuků vlastní přepínač: agent hotov, chyba agenta, agent čeká, konec kola, červený poplach, zhuštění a zapnutí jsou zapnuté, volání advisora a nasazení agenta jsou vypnuté. macOS je přehrává samo, Windows přes PowerShell, Linux přes `paplay` nebo `aplay` |
| Oznámení | zap. | Každé oznámení najednou, kanálem oznámení Claude Code (`/config`); každá událost má na stránce oznámení vlastní přepínač, všechny zapnuté: agent čeká, selhání, workflow dokončen, konec kola, červený poplach; a Odstup tam, ve výchozím stavu 10 sekund, říká, jak často nejvýše přijde jeden druh. Text jmenuje agenta, běh workflow nebo začátek vašeho promptu. Ve Windows, kde Claude Code nemá v terminálu kanál, mod oznámení ukáže jako oznámení Windows přes PowerShell (viz [Oznámení ve Windows](#oznámení-ve-windows)) |
| Řádek nad promptem | zap. | Při zavřeném panelu se řádek nad promptem čte jako ten z token-weather, s vlastním pruhem kontextu panelu tam, kde token-weather kreslí svůj graf, a agenty při práci za ním: `☁ Oblačno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k minulé kolo  ⠹ 2 běží · 1 čeká`. Kde je i vlastní řádek token-weather, tento si ponechá jen agenty při práci |
| Automatická aktualizace | zap. | Jednou denně kopie nainstalovaná z marketplace zkontroluje na GitHubu novější verzi a nainstaluje ji (viz [Aktualizace](#aktualizace)) |
| Znalostní báze: Kontrola přes | skript | Jak kontrola znalostní báze počítá, když ji spustí její stránka: `skript` (Node; přesně, méně tokenů) nebo `model` (bez Node; více tokenů, méně přesně). `vyp.` neukazuje na stránce živá čísla, jen ta z poslední zprávy, a žádnou automatiku (viz [Znalostní báze](#znalostní-báze)) |
| Znalostní báze: Automatika | zap. | Znovu spočítá čísla stránky znalostní báze při startu, po kole, které upravilo soubor znalostní báze, a podle jejího časovače; potíž dá žlutou `▲` vedle `t`. Jen čte soubory a nestojí žádné tokeny |
| Znalostní báze: Časovač | 10 | Se zapnutou automatikou počítá i každých tolik minut (0, 5, 10 nebo 30), aby se ukázala i úprava v jiném editoru |
| Znalostní báze: Autokontrola | vyp. | Se zapnutou automatikou mod při nové potíži sám spustí rychlou kontrolu, jednou pro každý stav znalostní báze, když je Claude nečinný. Stojí tokeny |
| Znalostní báze: Autoučení | vyp. | Po zhuštění konverzace mod na konci kola sám spustí učení, jednou za zhuštění. Stojí tokeny |
| Tokenová dieta | zap. | Z místních přepisů projektu měří, co každý požadavek nese a tento projekt nikdy nepoužije; žádné tokeny (viz [Tokenová dieta](#tokenová-dieta)) |
| Tokenová dieta: Znak smyčky | zap. | `↻n` vedle agenta, když se stejná chyba vrátila n-krát v jeho posledních 40 voláních; jen sleduje |
| Tokenová dieta: Vynechat nástroje | zap. | Navrhuje nástroje a servery MCP, které projekt nikdy nepoužil; `► vynechat` jeden vyjme z relací tohoto projektu, `↺ vrátit` ho vrátí. Vypnuto: nic se nenavrhuje ani nevynechává |
| Zhuštění: Práh | 50 | Na konci kola od tohoto podílu (%) kontextového okna panel říká, že se zhuštění vyplatí: `▾` v hlavičce pulzuje, jednou zazní zvuk a přijde toast. 20 až 90 po krocích 5, nebo vypnuto; nikdy dřív, než kontext vzroste o 200k tokenů nad poslední základ (viz [Zhuštění u prahu](#zhuštění-u-prahu)) |
| Zhuštění: Samo | zap. | U prahu mod na konci kola sám spustí `/compact` místo tipu; nikdy, když pracuje subagent nebo běh workflow. Stojí to volání shrnutí a podrobnosti se ztratí |
| Zhuštění: Toast | zap. | Toast tipu, jednou za cyklus; žádný, když mod zhušťuje sám. Jeho zvuk je na stránce zvuků (`Zhuštění`) |

### Globálně, nebo jen pro tuto relaci

Co panel nastavuje a jak dlouho to vydrží:

| Uloženo | Co | Kde |
|---|---|---|
| **Globálně**, každá relace | výše uvedené volby | uživatelské nastavení Claude Code (`pluginConfigs`) |
| | jazyk panelu (`▾en`) | vlastní úložiště modu |
| | model (`▾Opus 5.5`), effort (`▾xhigh`) a advisor (`◆ ▾Fable`) relace | nastavení Claude Code: panel spouští `/model`, `/effort` a `/advisor`, které je ukládají jako výchozí pro nové relace |
| | zda se ukazují dokončení agenti (`f`) a log (`l`) | vlastní úložiště modu |
| | kdy proběhla poslední kontrola aktualizace (jednou denně, viz [Aktualizace](#aktualizace)) | vlastní úložiště modu |
| **Tento projekt** | režim učení a limity velikosti znalostní báze | zásady projektu, `AI/README.md`, které mění stránka znalostní báze (se zálohou pod `AI/.kb/`); po commitu je sdílí každý, kdo na projektu pracuje |
| | který stav znalostní báze mod sám zkontroloval (Znalostní báze: Autokontrola) | vlastní úložiště modu, podle složky projektu |
| | měření Tokenové diety, nástroje, které jste vynechali či ponechali | vlastní úložiště modu, podle složky projektu |
| **Jen tato relace** | model a effort, které dostanou noví subagenti (`agenti  model: ▾auto   effort: ▾auto`) | vlastní úložiště modu, podle relace: `/resume` je vrátí, nová relace začíná na `auto` |
| | běžící subagent přepnutý na jiný model | ten agent, dokud běží |
| | effort poslaný se zprávou subagentovi | další požadavky toho agenta |
| | nastavení zhuštění, kde na stránce kontextu platí `Tato relace` (výchozí stav) | záznam relace: `/resume` je vrátí; nová relace začíná s kopií globálních |
| | otevřené či složené běhy workflow, zobrazený pohled (strom, nápověda, stránka) | do konce relace |

## Aktualizace

Claude Code aktualizuje pluginy z marketplace, jen kde má ten marketplace zapnutou automatickou aktualizaci, a u jiných než oficiálních marketplaců je vypnutá. Mod se proto kontroluje sám:

- **Kdy:** jednou denně, při startu interaktivní relace; start nikdy nezdržuje.
- **Jak:**
  1. `claude plugin list --json` mu řekne nainstalovanou verzi a zda pochází z marketplace. Kopie spuštěná ze složky (`--plugin-dir`) se nikdy neaktualizuje.
  2. Jeden požadavek přečte verzi v `plugin.json` repozitáře na GitHubu.
  3. Jen když je ta vyšší, spustí `claude plugin update forge-agent-tree@<marketplace>`.
- **Potom:** oznámení řekne, že je nová verze nainstalována; načte ji `/reload-plugins` nebo restart. Pokud aktualizace selže, oznámení uvede příkaz, který spustit ručně, a ta verze se znovu nezkouší.
- **Vypnutí:** volba Automatická aktualizace (stránka nastavení, nebo `/config`), nebo kterákoli z těchto proměnných: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Soukromí:** co kontrola posílá a komu, je v [PRIVACY.md](../PRIVACY.md).

Automatickou aktualizaci Claude Code lze zapnout i pro tento marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Znalostní báze

Claude Code načítá instrukční soubor projektu (`CLAUDE.md` a to, co importuje) do každé relace a každého agenta, kterého spustí. Mod přináší čtyři skilly, které ten soubor udržují malý a aktuální:

- **`forge-kb-init`** založí malé jádro (`AGENTS.md`) s mapou souborů témat, které úkol čte, jen když je potřebuje, se zásadami a pravidlem učení. Položí pár otázek, navrhne soubory a zapíše je až po vašem schválení. Nikdy nepřepisuje.
- **`forge-kb-check`** kontroluje velikost, opakování, zastaralý text, rozpory a mrtvé odkazy a říká, zda to nechat být, uklidit, nebo rozdělit. Jen čte.
- **`forge-kb-learn`** uchovává, co relace naučila, podle přísné laťky a s důkazy. Zapisuje sám a loguje, nebo nejdřív navrhne, jak říkají zásady projektu.
- **`forge-kb-optimize`** rozdělí jádro tam, kde se to vyplatí: nejdřív z vlastních nedávných úloh projektu odhadne, co z jádra odejde oproti tomu, co by úlohy četly zpět, a text přesune doslova, jen kde se to vyplatí. Také rozdělí soubory témat, které jsou nad svým limitem velikosti, o jednu úroveň a po sekcích, uklidí, co našla kontrola, a na požádání projde každý řádek. Zapisuje jen po vašem schválení, se zálohou.

Stiskněte `t`, pak `Znalostní báze`. Stránka ukazuje, co načítá každá relace, verdikt poslední kontroly a co se od ní změnilo, s tlačítkem pro každý skill, a režim učení a limity velikosti ze zásad. Dokud znalostní báze není nastavena, místo ní blok `První kroky` očísluje kroky a označí ten, který je na řadě. Běh je obyčejné kolo vaší relace a stojí tokeny. Nic neběží samo, pokud nezapnete jednu ze dvou voleb.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: znalostní báze, 1 minuta 19 sekund"></a></p>

**Znalostní báze** (1:19). Init se ptá a navrhuje, kontrola vynese verdikt, práce ji doplňuje a optimalizátor naplánuje rozdělení.

Vše o ní, od prvního nastavení po verdikty, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md).

## Tokenová dieta

Každý požadavek nese nástroje relace, seznam nástrojů, které lze načíst na požádání, instrukce serverů MCP a seznam skillů, ať je práce používá, nebo ne. Tokenová dieta z vlastních relací projektu na vašem počítači měří, co každý požadavek nese a projekt nikdy nepoužije, v tokenech na požadavek a jako týdenní cenu.

- **Nástroje a servery MCP**, které žádná relace nepoužila alespoň v 10 relacích za dva týdny, se navrhují: `► vynechat` jeden vyjme z relací tohoto projektu, `✕ ponechat` návrh zastaví, `↺ vrátit` jeden vrátí. Běžící konverzace si nástroje ponechá do svého dalšího zhuštění, takže její cache vydrží.
- **Znak smyčky:** `↻3` vedle agenta, když se stejná chyba vrátila třikrát v jeho posledních voláních. Jen sleduje.
- **Žádné volání modelu, žádné tokeny, žádný zapsaný soubor.** Pracovní plocha, vaše vlastní nástroje a web se nikdy nenavrhují.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokenová dieta, 1 minuta 34 sekund"></a></p>

**Tokenová dieta** (1:34). Co nese každý požadavek, ale projekt to nikdy nepoužije: vynechá se jedním stiskem a stejně snadno se vrátí.

Stiskněte `t`, pak `Tokenová dieta`. Vše o ní je v [TOKEN_DIET.md](TOKEN_DIET.cs.md).

## Zhuštění u prahu

Každý požadavek čte celou konverzaci z cache promptů. V okně 1M může konverzace narůst na stovky tisíc tokenů, než ji Claude Code zhustí sám (blízko limitu okna nebo asi po hodině nečinnosti), a každý požadavek platí za celou. Zhuštění místo ní nechá shrnutí, takže požadavky po něm nesou méně.

- **Ve výchozím stavu samo:** na konci kola, kde kontext dosáhl prahu (ve výchozím stavu 50 %), mod sám spustí `/compact`, bez zvuku a toastu; log to zaznamená.
- **Tip, po vypnutí přepínače:** s vypnutým `Samo` místo toho pulzuje `▾` v hlavičce, stránka kontextu říká, kolik zhuštění teď ušetří na požadavek, a jednou zazní zvuk a přijde toast. Rozhodujete vy: řádek `Kontext` na stránce po potvrzení konverzaci zhustí.
- **Jen kde se to vyplatí:** nikdy dřív, než kontext vzroste o 200k tokenů nad poslední základ (co požadavek nesl hned po posledním zhuštění), nikdy nad 90 % (přednost má vlastní zhuštění Claude Code), ne když pracuje subagent nebo běh workflow, a ne do 10 minut od posledního zhuštění. V okně 200k to skoro nikdy nenastane a vlastní zhuštění Claude Code tam stačí.
- **Globálně, nebo pro tuto relaci:** nastavení jsou vlastní nastavení této relace (výchozí stav), nebo globální volby (`/config`). Relace začíná s oběma stejnými a ponechá si je i po `/resume`. Změna provedená na stránce zůstane v této relaci; chcete-li je změnit pro nové relace, vyberte nejdřív `Globální`, nebo je nastavte v `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: stránka kontextu, 1 minuta 4 sekundy"></a></p>

**Stránka kontextu** (1:04). Kde konverzace stojí, zhuštění u prahu na konci kola, nebo jen tip.

Zhuštění stojí volání shrnutí a podrobnosti se ztratí: Claude možná bude znovu číst soubory. Stiskněte `t`, pak `Kontext`. Vše o něm je v [CONTEXT.md](CONTEXT.cs.md); jak jsme ho ocenili na skutečných přepisech, v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#zhuštění-u-prahu).

## Optimalizace tokenů

Pracujeme na způsobech, jak utratit méně tokenů bez horších odpovědí.

- **Optimalizace znalostní báze** udržuje malé, co načítá každá relace: jádro a soubory témat, které se čtou, jen když je úkol potřebuje. Nastavení, kontrola, učení i optimalizátor jsou součástí modu (viz [Znalostní báze](#znalostní-báze)); metoda funguje i ručně.
- **Tokenová dieta** měří, co každý požadavek nese a projekt nikdy nepoužije, a nepoužívané nástroje na stisk vynechá (viz [Tokenová dieta](#tokenová-dieta)).
- **Zhuštění u prahu** zhustí konverzaci, jakmile se zhuštění vyplatí (ve výchozím stavu zapnuto), nebo, když ten přepínač vypnete, říká, kdy se vyplatí (viz [Zhuštění u prahu](#zhuštění-u-prahu)).
- **Nápovědy k delegování** jsou zatím ve fázi výzkumu. Když lze úlohu rozdělit, model by části předal subagentům, každému na modelu a úrovni effortu, které k té části sedí.

Dokumentujeme to otevřeně: metoda, měření, náklady i chyby jsou v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md).

## Vývoj

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Soubory:
- `hooks/register.tsx`: hooky.
- `hooks/model.ts`: změny stavu jako čisté funkce.
- `hooks/layout.ts`: panel jako řádky přizpůsobené jeho sloupcům a řádkům.
- `hooks/format.ts`: názvy, čísla a šířky; časy v jazyce panelu.
- `hooks/words.ts` a `hooks/langs-*.ts`: slova panelu v každém z jeho 24 jazyků.
- `hooks/update.ts`: denní kontrola aktualizace, jako čistá rozhodnutí.
- `hooks/kb/`: rozhodnutí znalostní báze jako čisté funkce, sdílené skripty skillů a panelem.
- `scripts/`: vstup skillů v Node (Node 22.18 nebo novější); jen čte a zapisuje soubory.
- `skills/forge-kb-*/`: skilly znalostní báze.
- `types/index.d.ts`: kontrakt `$.state`.

## Klíčová slova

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

## Podpořte projekt

**Agent Tree // Forge** vyvíjí a udržuje nezávisle a poskytuje zdarma.

Pokud vám tento plugin šetří čas při vývoji, pomáhá vašemu podnikání nebo usnadňuje každodenní práci, zvažte prosím hvězdičku ⭐ pro repozitář na GitHubu.

- ⭐ [Dejte repozitáři hvězdičku](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Sdílejte svou zpětnou vazbu a zkušenosti
- 🐛 [Hlaste chyby a navrhujte vylepšení](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Doporučte plugin dalším vývojářům
- ☕ Zvažte podporu jeho dalšího vývoje

I obyčejná hvězdička na GitHubu je významný způsob, jak poděkovat.

**Open source je zdarma k použití, ale vytvářet a udržovat ho zdarma není.**

---

## Licence

Apache-2.0
