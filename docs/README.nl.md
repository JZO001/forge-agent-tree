# Agent Tree // Forge

**Zie alles. Bestuur elke agent. Verbruik minder tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installeren)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installeren)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installeren)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#zie-het-in-actie)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#gebruik)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#hoe-het-zich-gedraagt)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#zie-het-in-actie)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#gebruik)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#kennisbank)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokendieet)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Je controlecentrum voor Claude Code.*

Realtime observeerbaarheid · Interactief agentbeheer · Native terminalintegratie

**Agent Tree // Forge** is een mod (een plugin) voor [Claude Code](https://claude.com/claude-code) die een live zijpaneel aan de terminal toevoegt. Het paneel toont alles wat de huidige sessie draait als één boom: het hoofdgesprek, elke subagent en workflow-run, en de aanroepen van de advisor. Elk heeft zijn model, effort, status, huidige tool en contextgebruik, onder een header met de context van de sessie, de gebruikslimieten en de kosten.

**Waar het goed voor is**

**Zie waar je tokens heen gaan. Geef er daarna minder uit.**

In een lange sessie van Claude Code betaalt elk verzoek opnieuw voor alles wat het meedraagt: de instructies van het project, de lijst met tools en het hele gesprek. Agent Tree // Forge laat zien waar het geld heen gaat, en schrapt wat niet nodig is.

| Functie | Wat het ons bespaarde | De prijs |
|---|---|---|
| [Kennisbank](#kennisbank): een kleine kern; de rest leest alleen de taak die het nodig heeft | **20% van de kosten** over een week echt werk ($123 van $604) | de runs van de skills, als je ze start |
| [Compressie vanaf een drempel](#compressie-vanaf-een-drempel): bij een venster van 1M komt de compressie vanzelf bij 50% | **15–18% van de kosten van de hoofdgesprekken** in een replay van echte transcripten (een bovengrens) | een samenvattingsaanroep (bij ons ongeveer $0.41, van 452k tokens naar 17k) |
| [Tokendieet](#tokendieet): laat met een druk op de knop weg wat het project nooit gebruikt | **ongeveer 4.8k tokens minder in elk verzoek**, bij ons ongeveer $9 per week | niets: het roept geen model aan |

De drie snijden in verschillende delen van een verzoek (de instructies, het gesprek, de lijst met tools), dus ze werken naast elkaar, maar hun aandelen gaan over verschillende totalen en tellen niet op. De cijfers komen uit ons eigen werk, en die van jou kunnen afwijken: daarom berekent de optimalisator van de kennisbank eerst, uit het eigen werk van je project, of een splitsing loont. Elke meting is openbaar, met haar methode, haar kosten en haar fouten: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md).

**Zien en sturen**
- **Wat Claude doet, live:** elke agent, subagent en workflow-run in één boom, met zijn model, effort, status en de tool die hij nu draait.
- **Het verbruik in één oogopslag:** het contextvenster, de gebruikslimieten van 5 uur en 7 dagen met hun resettijden, de geschatte kosten, en de aanroepen van de advisor.
- **Sturen vanuit het paneel:** het model, de effort of de advisor van de sessie wisselen, kiezen wat nieuwe subagents krijgen, een draaiende agent naar een ander model zetten, een agent een bericht sturen, of met een druk op de knop comprimeren.
- **Een vastgelopen agent:** `↻3` naast een agent als dezelfde fout drie keer terugkwam, zodat je het ziet voordat hij meer tokens verbrandt.
- **Projectinstructies, actueel gehouden:** skills die de kennisbank die Claude Code in elke sessie laadt opzetten, controleren en vanuit het werk zelf laten groeien.

**Waar en waarmee**
- Claude Code 2.1.328 of nieuwer, in zijn terminalinterface, op Windows, macOS of Linux. Het draait op de mods-API van Claude Code, die in early access is en tussen releases kan veranderen.
- Het paneel dockt naast de chat in de volledig-schermmodus als de terminal breed genoeg is (ongeveer 110 kolommen); anders opent `/tree` het (zie [Het paneel verschijnt niet?](#verschijnt-het-paneel-niet-typ-tree)).
- De interface spreekt 24 talen. Er is een sci-fi-look, de Forge HUD, of een klassieke, met optionele geluiden en meldingen.

Het kijkt alleen en verandert niets, tenzij je in het paneel iets kiest (ook een tool die het Tokendieet weglaat, alleen op jouw druk). Het doet geen eigen modelaanroepen: de kennisbank-skills en `/compact` draaien in je sessie als je erop drukt, als de mod bij de drempel comprimeert (standaard aan; één schakelaar zet het uit), of, met een van twee opties die standaard uit staan, als de mod een skill start. De enige netwerkaanroep is een dagelijkse controle op zijn eigen update, die je kunt uitschakelen (zie [Updates](#updates) en [PRIVACY.md](../PRIVACY.md)).

---

## Inhoud

- [Wat is er nieuw?](#wat-is-er-nieuw)
- [Zie het in actie](#zie-het-in-actie)
- [Installeren](#installeren)
  - [Verschijnt het paneel niet? Typ `/tree`](#verschijnt-het-paneel-niet-typ-tree)
- [Hoe het zich gedraagt](#hoe-het-zich-gedraagt)
- [Uiterlijk en geluid](#uiterlijk-en-geluid)
- [Meldingen op Windows](#meldingen-op-windows)
- [Gebruik](#gebruik)
- [Opties](#opties)
  - [Globaal of alleen deze sessie](#globaal-of-alleen-deze-sessie)
- [Updates](#updates)
- [Kennisbank](#kennisbank)
- [Tokendieet](#tokendieet)
- [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)
- [Tokenoptimalisatie](#tokenoptimalisatie)
- [Ontwikkelen](#ontwikkelen)
- [Trefwoorden](#trefwoorden)
- [Steun het project](#steun-het-project)
- [Licentie](#licentie)

---

## Wat is er nieuw?

Wat er per versie veranderde, de nieuwste eerst, staat in [RELEASE_NOTES.md](RELEASE_NOTES.nl.md). De gidsen voor de kennisbank-skills, het Tokendieet en de contextpagina staan ook in [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md), [TOKEN_DIET.md](TOKEN_DIET.nl.md), [CONTEXT.md](CONTEXT.nl.md), en hoe we meten wat ze besparen, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md).

## Zie het in actie

**Video.** Een korte video met Engelse uitleg laat de agentboom aan het werk zien. Klik op het plaatje om de video op YouTube te bekijken. De kennisbank, het Tokendieet en de contextpagina hebben elk een video in hun eigen sectie verderop.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: de agentboom, 1 minuut 24 seconden"></a></p>

**De boom** (1:24). Elke agent in één boom, de header, een agent die op goedkeuring wacht of vastzit op een fout, sturen vanuit het paneel, een workflow-run.

<p align="center"><img src="hud-working.gif" width="588" alt="De Forge HUD terwijl Claude werkt: de header met model, context, limieten en advisor; de agentboom met een komeet die langs zijn lijnen loopt; het log dat zijn nieuwste regel typt"></p>

**Terwijl Claude werkt.** De header vat de sessie samen: het model en de effort, de vulling van de context, de gebruikslimieten en de advisor. Daaronder is elke agent een rij met zijn model, zijn huidige tool en zijn contextgebruik, en een komeet loopt langs de lijnen van de boom. Een agent die steeds tegen dezelfde fout aanloopt, krijgt een gele `↻` en het aantal (hier de explorer, `↻4 · zelfde fout 4×`). Het log onderaan typt wat er net gebeurde.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Een keuzepaneel dat onder de header openklapt: het model van de sessie, het gebruikte model oplichtend"><br><b>Keuzepanelen.</b> Een <code>▾</code> opent een paneel onder de header: het model, de effort of de advisor van de sessie, of wat nieuwe subagents krijgen. Een keuze voert hetzelfde commando uit dat je zou typen (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), en de header toont het als in afwachting tot het van kracht is.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Het berichtpaneel onderaan het paneel: een effort-regel en een bericht dat aan een agent wordt getypt"><br><b>Een bericht aan een agent.</b> De <code>✎</code> op de rij van een agent opent een berichtpaneel onderaan het paneel. Een draaiende agent leest het bericht bij zijn volgende stap, en een klare wordt ermee hervat, met de effort die boven het veld is gekozen.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Een workflow-run als één rij met zijn agents eronder en een squadbalk van hun toestanden"><br><b>Workflow-runs.</b> Een workflow-run is één rij: zijn naam, zijn agents geteld per toestand, zijn tijd en een squadbalk van hun toestanden. De agents die bezig zijn hangen eronder, en een druk op de rij toont ze allemaal.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Een lege boom met een radar die veegt naast de woorden Nog geen subagents"><br><b>Een lege boom.</b> Tot de eerste subagent start, veegt een radar naast „Nog geen subagents.” De header en het log werken als altijd.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="De kennisbankpagina: wat elke sessie laadt, het oordeel van de laatste controle, de knoppen van de skills en de opties; een snelle controle wacht op de beurt, draait, en het oordeel springt naar zo laten"><br><b>De kennisbankpagina.</b> <code>t</code>, dan <code>Kennisbank</code>: wat elke sessie laadt, het oordeel van de laatste controle en wat er veranderde, met een knop voor elke skill. Hier wacht <code>► snel</code> tot de beurt van Claude eindigt, draait, en zijn oordeel springt van „met de hand opruimen” naar „zo laten”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Het Tokendieet: vier nieuwe voorstellen op de optimalisatiepagina, dan zijn pagina; een server en een tool worden weggelaten, en de tool wordt teruggezet"><br><b>Het Tokendieet.</b> <code>t</code>, dan <code>Tokendieet</code>: wat elk verzoek meedraagt en het project nooit gebruikt. Hier toont de optimalisatiepagina <code>▲ 4 nieuw</code>; op de pagina worden een MCP-server en een ingebouwde tool weggelaten met <code>► weglaten</code>, en de tool wordt teruggezet met <code>↺ terugzetten</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="De opstartsequentie: de titel typt zich in, de systemen melden OK, dan tekent het paneel zichzelf"><br><b>Het opstarten.</b> De eerste keer dat het paneel opent, start de Forge HUD op: de titel typt zich in, de systemen melden zich, dan tekent het paneel zichzelf. De optie Beweging, of de instelling voor verminderde beweging van Claude Code, zet dit en elk ander effect stil.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installeren

Vanuit een terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

In een sessie:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Verschijnt het paneel niet? Typ `/tree`

Het paneel opent alleen vanzelf als een sessie start, in de volledig-schermmodus van Claude Code, in een terminal van ongeveer 110 kolommen breed of meer. Overal elders verschijnt in het begin niets, en dat is zoals bedoeld:

- **Typ `/tree` in de prompt.** Het opent het paneel: naast de chat in een brede volledig-scherm-terminal, anders inline boven de prompt. `/tree close` sluit het, en `/tree` brengt het terug.
- **Net geïnstalleerd in een lopende sessie?** Voer eerst `/reload-plugins` uit of herstart Claude Code, zodat de mod laadt.
- **Geen `/tree`-commando?** Als een andere plugin de naam al gebruikt, is het commando van de mod `/forge-tree`.
- **Openen bij start** (een optie, standaard aan; `o` in het paneel, of `/config`) bepaalt of het überhaupt vanzelf opent.

## Hoe het zich gedraagt

De mod kijkt alleen. Hij verandert pas iets als je het in het paneel kiest:
- het model, de effort of de advisor van de sessie (hij voert `/model`, `/effort` of `/advisor` voor je uit, alsof getypt);
- het model en de effort die nieuwe subagents krijgen, voor de sessie;
- het model van een draaiende subagent, vanaf zijn volgende verzoek;
- een bericht dat je vanuit het paneel naar een agent stuurt, en de effort waarmee het gaat;
- de eigen opties van de mod, op zijn optiepagina (zoals `/config` ze instelt);
- een compressie van het gesprek, zodra je die in zijn paneel bevestigt (hij voert `/compact` uit, alsof getypt; een lopende beurt houdt hem vast tot zijn einde);
- een compressie bij de drempel die je instelt, met zijn schakelaar `Zelf` aan (standaard aan; uitgeschakeld komt er in plaats daarvan een tip; zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel));
- een kennisbank-skill, met de `►` van zijn pagina (hij voert de skill uit, alsof getypt);
- de twee instellingen van het kennisbankbeleid van een project (`AI/README.md`): de leermodus en de groottelimieten, elk met eerst een back-up.

Slechts drie opties laten de mod zelf iets starten: twee een kennisbank-skill, beide standaard uit (zie [Kennisbank](#kennisbank)), en één een compressie, standaard aan (zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)). Elke andere hook geeft zijn event ongewijzigd door, en een fout in de mod ook.

## Uiterlijk en geluid

Het komt in een sci-fi-look, de **Forge HUD**: een titelbalk met een statuslamp, gelabelde rails tussen de groepen, LED-balken, de hoofdsessie als een violette kern aan de wortel van de boom, panelen in hoekhaken, een neonpalet en een marineblauwe plaat op een donker thema. En het beweegt: een komeet loopt langs elke lijn van de boom, de kern klopt terwijl Claude werkt, nieuwe logregels typen zichzelf in, de naam van een nieuwe agent materialiseert, een klare agent flitst, een mislukte glitcht, panelen klappen open, een scanlijn trekt voorbij, een radar veegt over een lege boom, en het paneel start op de eerste keer dat het opent. De klassieke look is één optie verderop, en de optie Beweging zet alles stil. Het kan ook **sci-fi-geluiden** spelen bij wat er gebeurt: een advisor-aanroep, een agent die start, klaar is, mislukt of wacht, het einde van een beurt, een rood alarm, de context die de compressiedrempel bereikt, het paneel dat opstart. Ze staan standaard aan, behalve voor de aanroep van de advisor en de start van een nieuwe agent; elk heeft zijn eigen schakelaar.

Het stuurt ook **meldingen** via het eigen meldingskanaal van Claude Code, zodat ze je ook buiten de terminal bereiken: als een agent op je wacht, een agent of een workflow-run mislukt, een workflow-run klaar is, het hoofdantwoord op je prompt klaar is (niet als je het met Esc stopte, en niet voor een beurt die een achtergrondtaak wekte), of een rood alarm opkomt. Een soort komt hoogstens elke 10 seconden (de instelling Interval op de meldingenpagina: uit, 5, 10, 20, 30 of 60 seconden); wat er intussen komt, wordt in de volgende samengevoegd. In de Claude-desktopapp verschijnt een melding alleen als je binnen 20 seconden niet naar de sessie bent teruggekeerd (of het interval, waar dat korter is); een terminal toont hem direct, zoals zijn meldingskanaal toestaat. Waar Claude Code in de terminal geen kanaal heeft (Windows Terminal, bijvoorbeeld), toont de mod hem op Windows zelf als Windows-melding (zie [Meldingen op Windows](#meldingen-op-windows)). Ze staan standaard aan, en elk heeft zijn eigen schakelaar; de meldingenpagina toont wat er van de laatste werd.

## Meldingen op Windows

Claude Code stuurt een melding via het kanaal dat zijn instellingen noemen (`/config` → Notifications). Op `auto` vindt dat kanaal niets in Windows Terminal, dus uit zichzelf zou daar geen melding verschijnen. In dat geval toont de mod zijn meldingen zelf:

- **Als Windows-melding**, via Windows PowerShell, dat met Windows 10 en 11 meekomt (geen module te installeren). Windows toont hem onder **Windows PowerShell**, met de titel `Agent Tree // Forge`.
- **Stil**, want de eigen geluiden van de mod spreken voor hem (met Geluid aan).
- **Eén per soort** in het meldingencentrum: een nieuwere vervangt de oudere, zodat ze zich niet opstapelen.
- **Direct**: een terminal kent geen „alleen als je weg bent”, dus met de standaardschakelaars brengt het einde van elk hoofdantwoord er ook een. Elke gebeurtenis kan op de meldingenpagina worden uitgezet (`o`, dan `Meldingsgebeurtenissen`).
- **Alleen waar Claude Code geen kanaal heeft**: nooit als je meldingen in Claude Code uitzette, en ook niet als je daar een kanaal koos, zoals de terminalbel.
- **Windows beslist of de banner verschijnt**: bij Niet storen, of met meldingen uitgezet voor Windows PowerShell, komt hij alleen in het meldingencentrum terecht.

De meldingenpagina toont onder zijn kop wat er van de laatste werd (`laatst: ✓ verstuurd als Windows-melding`, of waarom er niets verscheen), en de `►` daar stuurt nu een test van elke gebeurtenis.

## Gebruik

- In de volledig-schermmodus opent het paneel naast de chat als een sessie start, als de terminal breed genoeg is (ongeveer 110 kolommen of meer).
- Anders, of na het sluiten, open je het met `/tree`. Sluit het met `/tree close`.
- Druk op `ctrl+x tab` om het paneel te focussen. Dan:
  - `↑` / `↓` bewegen tussen de knoppen van het paneel (een agentrij heeft er twee of drie: de rij, `✎`, en het model van een draaiende agent).
  - `Enter` of een klik opent het transcript van een agent in de hoofdweergave.
  - De `main`-rij gaat terug naar het gesprek.
  - `f` toont of verbergt klare agents.
  - `l` toont of verbergt het log. Zowel `f` als `l` worden onthouden voor de volgende sessies.
  - `o` opent de optiepagina: elke optie van de mod, omgezet of gestapt met een druk (`aan`/`uit`, `− 5 +`), en de taal. De keuzes gaan in de instellingen van Claude Code, zoals `/config` ze bewaart, voor elke sessie. Zijn rij `Geluidsgebeurtenissen ▸` opent de geluidenpagina: elk geluid met `►` om het nu te horen en zijn eigen schakelaar. Zijn rij `Meldingsgebeurtenissen ▸` opent de meldingenpagina: elke melding met `►` om nu een test te sturen (een toast zegt of het is verstuurd, en via welk kanaal) en zijn eigen schakelaar.
  - `t` opent de optimalisatiepagina, een rij voor elke manier om minder tokens te verbruiken. `Kennisbank` opent de kennisbankpagina (zie [Kennisbank](#kennisbank)), en `Context` de pagina van de context: nu comprimeren, en de drempel waarop het paneel zegt dat comprimeren loont (zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)). Een gele `▲` naast `t` zegt dat een van beide aandacht nodig heeft.
  - `h` opent de legenda; die zegt ook hoe je het paneel sluit (`/tree close`) en weer opent (`/tree`). Op een pagina (opties, geluiden, meldingen, optimalisaties, kennisbank, context) opent `h` de eigen help van die pagina, die elke rij en knop uitlegt.
  - Een help of een pagina die hoger is dan het paneel bladert: `j` gaat een pagina omlaag, `k` een pagina omhoog, en de rij `▲  ▼  9–16 / 34` boven de toetsen doet hetzelfde. Er wordt niets weggelaten.
  - Op de pagina's is wat je kunt indrukken cyaan: `►` voert nu iets uit, `●` markeert de waarde in gebruik, en `○` een andere die een druk kiest.
- `▾Opus 5.5 · ▾xhigh` in de tweede rij: druk op het model of de effort om een ander te kiezen in een paneel onder de header. Het paneel voert `/model` of `/effort` voor je uit, zodat Claude Code de keuze ook bewaart als standaard voor nieuwe sessies, zoals bij typen. Tot het van kracht is, toont de rij het als in afwachting (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: druk erop om de advisor te kiezen (Fable, Opus, Sonnet) of uit te zetten; het paneel voert `/advisor` voor je uit.
- `▾47%` in de contextrij: druk erop om het gesprek te comprimeren. Een paneel onder de header zegt wat de compressie leest en vraagt je te bevestigen (`► nu comprimeren`); het paneel voert dan `/compact` voor je uit. Terwijl Claude werkt, wacht het op het einde van de beurt (`‖ in wachtrij`), daarna zegt de rij `comprimeert`. Waar de context de compressiedrempel heeft bereikt, pulseert de `▾` (zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)).
- `agents  model: ▾auto   effort: ▾auto`: wat nieuwe subagents krijgen, alleen deze sessie. Een model dat hier is gekozen geldt ook waar Claude om een ander vraagt (niet voor forks, hervatte runs of workflow-agents). Een effort die hier is gekozen gaat mee met elk verzoek van de subagents die daarna starten; agents die al werken houden de hunne. Een `/resume` brengt de keuze van de sessie terug.
- `▾Haiku 5.5 · low` op de rij van een draaiende subagent: druk op het model om die agent vanaf zijn volgende verzoek naar een ander te zetten (`auto` geeft hem zijn eigen terug). Een nieuw model leest de context van de agent opnieuw, tegen zijn eigen prijs. De rest van de rij opent nog steeds het transcript van de agent. De effort van een draaiende agent kan niet worden gewisseld: Claude Code houdt het niveau waarmee zijn run startte.
- `✎` op de rij van een agent: schrijf die agent een bericht. Een omkaderd paneel opent onderaan het paneel, met de effort om het mee te sturen (`auto` houdt die van de agent zelf), en daaronder een veld van drie regels dat scrolt (`↑` / `↓` bewegen erin); `Enter` verstuurt, `Shift+Enter` begint een nieuwe regel, `×` sluit. Een draaiende agent leest het bij zijn volgende verzoek; een klare wordt ermee hervat. Het log noteert elk verstuurd bericht; een bericht dat niet werd bezorgd houdt het paneel open en zegt waarom. Wat je typte blijft bewaard terwijl het paneel gesloten is.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` is een workflow-run: één rij voor de hele run, met zijn naam, wanneer hij startte (waar ruimte is), hoeveel agents hij startte en hoe het met ze staat, en zijn tijd. Eronder staan de agents die bezig zijn, wachten of mislukt zijn; de klare worden alleen geteld. Druk op de rij om al zijn agents te tonen, en nogmaals om ze in te klappen (`f` toont die van elke run). De beschrijving van het workflowscript staat op de regel eronder. Het log noteert wanneer een run start en hoe hij eindigt, niet elk van zijn agents. De agents van een run nemen geen bericht en geen modelwissel aan: in een test bereikte een bericht aan een van hen de workflow niet, maar startte daarna een tweede run van die agent.
- `+ n meer` onderaan de boom, waar het paneel niet elke agent kan bevatten: druk erop om door de hele boom te bladeren, een rij een agent, terwijl de header en de toetsen op hun plaats blijven. `▲` en `▼` slaan de pagina om (elke pagina houdt de laatste rij van de vorige), `×` gaat terug. Zodra alles weer past (een hoger paneel, agents die klaar raken), gaat het paneel vanzelf terug.
- `▾en` aan het eind van de bovenste rij is de taal van het paneel. Druk erop (een klik, of `ctrl+x tab`, de pijlen en `Enter`) en kies een van de 24 in het paneel dat onder de header opent: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. De keuze wordt voor elke sessie bewaard. Tot je kiest, volgt het paneel de instelling `language` van Claude Code, dan de weergavetaal van het systeem, anders Engels.

| Teken | Betekenis |
|---|---|
| `⠹` | bezig (de spinner is getekend in de kleur van het model) |
| `✓` | klaar (groen) |
| `✗` | mislukt |
| `■` | gestopt (geel) |
| `◌` | start (in de kleur van het model) |
| `‖` | wacht |
| `○` | inactief (in de kleur van het model) |
| `◆` | advisor-aanroep (een tool op de server; Claude beslist wanneer hij hem aanroept). Direct onder de contextrij toont het blok van de advisor zijn model, hoeveel aanroepen de hoofdsessie en de agents deden, de laatste aanroep (wie, hoe lang geleden, hoe lang) en de gemiddelde duur van de aanroepen |
| `◆2` | naast een agent: hij vroeg de advisor twee keer |
| `ctx` | aandeel van het contextvenster als weer, de schaal van token-weather: ☀ <25% geel, ☁ <50% cyaan, ☂ <75% blauw, ☇ <90% magenta, ↯ 90%+ rood |
| `643.6k / 1M` | de contextrij: tokens in gebruik over het venster, zoals de token-weather-band ze schrijft |
| `▾47%` | het aandeel van de context; druk erop om het gesprek te comprimeren (voert `/compact` uit zodra je bevestigt); hij pulseert waar comprimeren loont (de tip van de compressie) |
| `‖ in wachtrij` / `comprimeert` | een compressie waarom je vroeg, wachtend op het einde van de beurt, dan lopend; een kennisbank-skill toont `‖ in wachtrij`, dan een spinner, op dezelfde manier |
| `▲ +23.7k` / `▼` | hoe de context groeide of kromp in de laatste hoofdbeurt (een compressie laat hem krimpen) |
| `~` | het contextaandeel is een lokale schatting: direct na een start, een `/resume`, een `/clear` of een compressie, tot het eerste antwoord hem meet |
| `≈$` | kostenschatting aan de clientzijde, niet de rekening |
| `session` / `all` | het gebruik van het abonnement, een rij per venster (de 5 uur van de sessie; die van de week, waarin het gebruik van elk model telt): een balk en het gebruikte aandeel (groen, geel vanaf 60%, rood vanaf 90%; beide zijn opties), dan wanneer het reset, de lokale tijd (een andere dag met zijn naam: `vrijdag 18:12`) en hoe lang nog (`reset 16:24 · over 2u12min`). Smalle panelen noemen ze `5u` en `7d`. De rijen verschijnen zodra een antwoord de limieten heeft gemeld, en alleen bij een abonnement; vanaf de start van een sessie tonen de laatst bekende, gemarkeerd met `~` (vensters die al zijn gereset weggelaten), tot een antwoord ze bevestigt. Een /resume of /clear behoudt ze: ze zijn van het account, niet van de sessie |
| `▾en` | de taal van het paneel; druk erop om een van de 24 te kiezen |
| `▾Opus 5.5` / `▾xhigh` | het model en de effort van de sessie; druk om ze te wijzigen (voert `/model` / `/effort` uit) |
| `→ Sonnet` | een model of effort waar het paneel om vroeg, tot het van kracht is |
| `◆ ▾Fable 5.2` | de advisor; druk om hem te wijzigen of uit te zetten (voert `/advisor` uit) |
| `agents ▾auto` | wat nieuwe subagents krijgen, in deze sessie: hun model en effort |
| `▾Haiku 5.5` | op de rij van een draaiende agent: wissel zijn model vanaf zijn volgende verzoek |
| `▾→Sonnet` | een wissel voor een draaiende agent, tot er een verzoek mee is gegaan |
| `✎` | naast het model van een agent: stuur hem een bericht (een klare wordt hervat) |
| `▣` | een workflow-run, zijn agents eronder, in de lijnkleur van de boom (rood als hij mislukte); druk om al zijn agents te tonen |
| `× 6  4✓ 1⠹ 1✗` | de agents van een workflow-run: hoeveel hij er startte, dan hoeveel klaar zijn (groen), bezig (de kleur van het model), mislukt (rood); wachtend `‖` en gestopt `■` in geel |
| `▲  ▼  9–16 / 34  ×` | de hele boom een pagina tegelijk, na een druk op `+ n meer`: sla de pagina om, welke rijen van hoeveel te zien zijn, terug |
| `▲  ▼  9–16 / 34` | een help of een pagina die hoger is dan het paneel; `j` en `k` slaan ook de pagina om |
| `►` | op een pagina: voert nu iets uit (een skill, een geluid, een testmelding, een compressie) |
| `●` / `○` | op een pagina: de waarde in gebruik / een andere, die een druk kiest |
| `▲` naast `t` | een van de optimalisatiepagina's heeft aandacht nodig: de kennisbank (een groottelimiet overschreden, een oordeel dat werk vraagt, een compressie om van te leren), het Tokendieet (nieuwe voorstellen) of de context (de tip van de compressie) |
| `↻3` naast een agent | dezelfde fout kwam 3 keer terug in zijn laatste aanroepen (het lusteken van het Tokendieet; het kijkt alleen) |
| `· high` | effort, naast het model van de sessie en van elke agent: low, med, high, xhigh, max (smal paneel: lo, md, hi, xh, mx) |

## Opties

Deze stel je in op de optiepagina van het paneel (`o`) of vanuit `/config`; beide bewaren ze op dezelfde manier. Ze zijn **globaal**: Claude Code bewaart ze in je gebruikersinstellingen (`~/.claude/settings.json`, onder `pluginConfigs`), voor elke sessie en elk project. Een kopie die met `--plugin-dir` draait, houdt zijn eigen (`forge-agent-tree@inline`), los van een geïnstalleerde.

| Optie | Standaard | |
|---|---|---|
| Openen bij start | aan | Open het paneel als een interactieve sessie start |
| Forge HUD | aan | De sci-fi-look; uit: de klassieke look. Op een licht of ANSI-thema houdt hij de benoemde kleuren van Claude Code en tekent geen plaat |
| Beweging | aan | De spinner terwijl Claude werkt; een licht dat langs balken van drie cellen of meer loopt, en een puls langs elke lijn van de boom, ook in rust. De instelling voor verminderde beweging van Claude Code zet het ook uit |
| Breedte | 56 | Kolommen die het gedockte paneel vraagt; een met de hand gesleepte breedte wint |
| Logregels | 5 | Hoeveel logregels het paneel toont (0 tot 20; de smalle weergave hoogstens één); 0 verbergt het log |
| Limieten: geel vanaf | 60 | Het aandeel (%) waarvanaf de balk van de sessie of van alle modellen geel wordt, en de lamp van de HUD LET OP toont |
| Limieten: rood vanaf | 90 | Het aandeel (%) waarvanaf hij rood wordt, en de lamp KRITIEK toont; boven de gele |
| Geluid | aan | Elk geluid van het paneel tegelijk; elke gebeurtenis heeft zijn eigen schakelaar op de geluidenpagina: agent klaar, agent mislukt, agent wacht, beurt klaar, rood alarm, compressie en opstarten staan aan, advisor-oproep en agent gestart staan uit. macOS speelt ze zelf, Windows via PowerShell, Linux via `paplay` of `aplay` |
| Meldingen | aan | Elke melding tegelijk, via het meldingskanaal van Claude Code (`/config`); elke gebeurtenis heeft zijn eigen schakelaar op de meldingenpagina, allemaal aan: agent wacht, mislukt, workflow klaar, beurt klaar, rood alarm; en het Interval daar, standaard 10 seconden, is hoe vaak een soort hoogstens komt. De tekst noemt de agent, de workflow-run of het begin van je prompt. Op Windows, waar Claude Code in de terminal geen kanaal heeft, toont de mod hem via PowerShell als Windows-melding (zie [Meldingen op Windows](#meldingen-op-windows)) |
| Regel boven de prompt | aan | Terwijl het paneel gesloten is, leest een regel boven de prompt zoals die van token-weather, met de eigen contextbalk van het paneel waar token-weather zijn grafiek tekent, en daarna de agents die bezig zijn: `☁ Bewolkt  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k vorige beurt  ⠹ 2 bezig · 1 wachten`. Waar ook de eigen regel van token-weather staat, houdt deze alleen de agents die bezig zijn |
| Automatisch bijwerken | aan | Eén keer per dag controleert een uit de marketplace geïnstalleerde kopie GitHub op een nieuwere versie en installeert die (zie [Updates](#updates)) |
| Kennisbank: Controle met | script | Hoe de kennisbankcontrole telt als zijn pagina hem start: `script` (Node; exact, minder tokens) of `model` (geen Node; meer tokens, minder exact). `off` toont geen live cijfers op de pagina, alleen die van het laatste rapport, en geen automatisering (zie [Kennisbank](#kennisbank)) |
| Kennisbank: Automatisering | aan | Telt de cijfers van de kennisbankpagina opnieuw bij een start, na een beurt die een kennisbankbestand wijzigde, en op zijn timer; problemen zetten een gele `▲` naast `t`. Het leest alleen bestanden en kost geen tokens |
| Kennisbank: Timer | 10 | Met de automatisering aan telt hij ook elke zoveel minuten (0, 5, 10 of 30), zodat een wijziging in een andere editor ook verschijnt |
| Kennisbank: Auto-controle | uit | Met de automatisering aan start de mod bij een nieuw probleem zelf de snelle controle, één keer per toestand van de kennisbank, als Claude inactief is. Het kost tokens |
| Kennisbank: Auto-leren | uit | Nadat het gesprek is gecomprimeerd, start de mod aan het eind van de beurt zelf het leren, één keer per compressie. Het kost tokens |
| Tokendieet | aan | Meet wat elk verzoek meedraagt en dit project nooit gebruikt, uit de lokale transcripten van het project; geen tokens (zie [Tokendieet](#tokendieet)) |
| Tokendieet: lusteken | aan | `↻n` naast een agent als dezelfde fout n keer terugkwam in zijn laatste 40 aanroepen; het kijkt alleen |
| Tokendieet: tools weglaten | aan | Stelt de tools en MCP-servers voor die het project nooit gebruikte; `► weglaten` haalt er een uit de sessies van dit project, `↺ terugzetten` brengt hem terug. Uit: niets voorgesteld of weggelaten |
| Compressie: Drempel | 50 | Aan het eind van een beurt, vanaf dit aandeel (%) van het contextvenster, zegt het paneel dat comprimeren loont: de `▾` van de header pulseert, een geluid en een toast één keer. 20 tot 90 in stappen van 5, of uit; nooit voordat de context 200k tokens boven de laatste basis is gegroeid (zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)) |
| Compressie: Zelf | aan | Bij de drempel voert de mod aan het eind van de beurt zelf `/compact` uit, in plaats van de tip; nooit terwijl een subagent of een workflow-run bezig is. Het kost een samenvattingsaanroep, en details gaan verloren |
| Compressie: Toast | aan | De toast van de tip, één keer per cyclus; geen terwijl de mod zelf comprimeert. Het geluid ervan staat op de geluidenpagina (`Compressie`) |

### Globaal of alleen deze sessie

Wat het paneel instelt, en hoe lang het duurt:

| Bewaard | Wat | Waar |
|---|---|---|
| **Globaal**, elke sessie | de opties hierboven | de gebruikersinstellingen van Claude Code (`pluginConfigs`) |
| | de taal van het paneel (`▾en`) | de eigen opslag van de mod |
| | het model (`▾Opus 5.5`), de effort (`▾xhigh`) en de advisor (`◆ ▾Fable`) van de sessie | de instellingen van Claude Code: het paneel voert `/model`, `/effort` en `/advisor` uit, die ze bewaren als standaard voor nieuwe sessies |
| | of klare agents (`f`) en het log (`l`) worden getoond | de eigen opslag van de mod |
| | wanneer de laatste updatecontrole liep (één keer per dag, zie [Updates](#updates)) | de eigen opslag van de mod |
| **Dit project** | de leermodus en de groottelimieten van de kennisbank | het beleid van het project, `AI/README.md`, dat de kennisbankpagina wijzigt (met een back-up onder `AI/.kb/`); iedereen die aan het project werkt deelt het zodra het is gecommit |
| | welke toestand van de kennisbank de mod zelf heeft gecontroleerd (Kennisbank: Auto-controle) | de eigen opslag van de mod, per projectmap |
| | de meting van het Tokendieet, de tools die je wegliet of hield | de eigen opslag van de mod, per projectmap |
| **Alleen deze sessie** | het model en de effort die nieuwe subagents krijgen (`agents  model: ▾auto   effort: ▾auto`) | de eigen opslag van de mod, per sessie: een `/resume` brengt ze terug, een nieuwe sessie start op `auto` |
| | een draaiende subagent die naar een ander model is gezet | die agent, zolang hij draait |
| | de effort die met een bericht aan een subagent meegaat | de volgende verzoeken van die agent |
| | de instellingen van de compressie, waar `Deze sessie` geldt op de contextpagina (de standaard) | de gegevens van de sessie: een `/resume` brengt ze terug; een nieuwe sessie start met een kopie van de globale |
| | de geopende of ingeklapte workflow-runs, de getoonde weergave (boom, een help, een pagina) | tot de sessie eindigt |

## Updates

Claude Code werkt plugins uit een marketplace alleen bij waar die marketplace automatisch bijwerken aan heeft, en voor andere marketplaces dan de officiële staat dat uit. Daarom controleert de mod zelf:

- **Wanneer:** één keer per dag, als een interactieve sessie start; hij houdt de start nooit op.
- **Hoe:**
  1. `claude plugin list --json` vertelt hem de geïnstalleerde versie, en of die uit een marketplace kwam. Een kopie die uit een map draait (`--plugin-dir`) wordt nooit bijgewerkt.
  2. Eén verzoek leest de versie in de `plugin.json` van de repository op GitHub.
  3. Alleen als die hoger is, voert hij `claude plugin update forge-agent-tree@<marketplace>` uit.
- **Daarna:** een bericht zegt dat de nieuwe versie is geïnstalleerd; `/reload-plugins` of een herstart laadt hem. Als de update mislukt, geeft het bericht het commando dat je met de hand uitvoert, en die versie wordt niet opnieuw geprobeerd.
- **Uit:** de optie Automatisch bijwerken (de optiepagina, of `/config`), of een van deze ingesteld: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privacy:** wat de controle verstuurt en naar wie, staat in [PRIVACY.md](../PRIVACY.md).

Het eigen automatisch bijwerken van Claude Code kan ook voor deze marketplace worden aangezet: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Kennisbank

Claude Code laadt het instructiebestand van een project (`CLAUDE.md`, en wat het importeert) in elke sessie en in elke agent die het start. De mod brengt vier skills mee die dat bestand klein en actueel houden:

- **`forge-kb-init`** zet een kleine kern (`AGENTS.md`) op met een kaart van themabestanden, die een taak alleen leest als ze nodig zijn, een beleid en een leerregel. Het stelt een paar vragen, stelt de bestanden voor en schrijft ze pas nadat je ze goedkeurt. Het overschrijft nooit.
- **`forge-kb-check`** controleert de grootte, herhalingen, verouderde tekst, tegenstrijdigheden en dode verwijzingen, en zegt of je het zo laat, opruimt of opsplitst. Het leest alleen.
- **`forge-kb-learn`** bewaart wat een sessie leerde, langs een strenge lat en met bewijs. Het schrijft zelf en logt het, of stelt eerst voor, zoals het beleid van het project zegt.
- **`forge-kb-optimize`** splitst de kern waar het loont: het schat eerst, uit de eigen recente taken van het project, wat de kern verlaat tegenover wat de taken zouden teruglezen, en verplaatst de tekst woord voor woord alleen waar de balans loont. Het splitst ook de themabestanden die boven hun groottelimiet zitten, op één niveau en per sectie, ruimt op wat de controle vond, en gaat op verzoek elke regel door. Het schrijft pas nadat je goedkeurt, met een back-up.

Druk op `t`, dan op `Kennisbank`. De pagina toont wat elke sessie laadt, het oordeel van de laatste controle en wat sindsdien veranderde, met een knop voor elke skill, en de leermodus en groottelimieten van het beleid. Tot de kennisbank is opgezet, nummert een blok `Aan de slag` op zijn plaats de stappen en markeert de stap die aan de beurt is. Een run is een gewone beurt van je sessie en kost tokens. Niets draait vanzelf, tenzij je een van twee opties aanzet.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: de kennisbank, 1 minuut 19 seconden"></a></p>

**De kennisbank** (1:19). Init vraagt en stelt voor, een controle geeft haar oordeel, het werk vult haar aan en de optimalisator plant een splitsing.

Alles erover, van de eerste opzet tot de oordelen, staat in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md).

## Tokendieet

Elk verzoek draagt de tools van de sessie mee, de lijst van de tools die het op aanvraag kan laden, de instructies van de MCP-servers en de lijst van de skills, of het werk ze nu gebruikt of niet. Het Tokendieet meet, uit de eigen sessies van het project op je machine, wat elk verzoek meedraagt dat het project nooit gebruikt, in tokens per verzoek en als kosten per week.

- **Tools en MCP-servers** die in minstens 10 sessies over twee weken door geen enkele sessie werden gebruikt, worden voorgesteld: `► weglaten` haalt er een uit de sessies van dit project, `✕ houden` stopt het voorstel, `↺ terugzetten` brengt er een terug. Een lopend gesprek houdt zijn tools tot zijn volgende compressie, zodat zijn cache blijft staan.
- **Het lusteken:** `↻3` naast een agent als dezelfde fout drie keer terugkwam in zijn laatste aanroepen. Het kijkt alleen.
- **Geen modelaanroep, geen tokens, geen bestand geschreven.** Het werkoppervlak, je eigen tools en het web worden nooit voorgesteld.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: het Tokendieet, 1 minuut 34 seconden"></a></p>

**Het Tokendieet** (1:34). Wat elk verzoek meedraagt maar het project nooit gebruikt: met één druk weggelaten en even makkelijk teruggezet.

Druk op `t`, dan op `Tokendieet`. Alles erover staat in [TOKEN_DIET.md](TOKEN_DIET.nl.md).

## Compressie vanaf een drempel

Elk verzoek leest het hele gesprek uit de promptcache. Bij een venster van 1M kan een gesprek groeien tot honderdduizenden tokens voordat Claude Code het zelf comprimeert (vlak bij de limiet van het venster, of na ongeveer een uur inactiviteit), en elk verzoek betaalt voor alles. Een compressie laat in plaats daarvan een samenvatting achter, zodat de verzoeken erna minder meedragen.

- **Standaard zelf:** aan het eind van een beurt, waar de context de drempel heeft bereikt (standaard 50%), voert de mod zelf `/compact` uit, zonder geluid of toast; het log noteert het.
- **Een tip, met een schakelaar:** met `Zelf` uit pulseert in plaats daarvan de `▾` van de header, zegt de contextpagina wat nu comprimeren per verzoek bespaart, en komen een geluid en een toast één keer. Jij beslist: de rij `Context` van de pagina comprimeert na een bevestiging.
- **Alleen waar het loont:** nooit voordat de context 200k tokens boven de laatste basis is gegroeid (wat een verzoek direct na de laatste compressie meedroeg), nooit boven 90% (die van Claude Code komt eerst), niet terwijl een subagent of een workflow-run bezig is, en niet binnen 10 minuten na de laatste compressie. Bij een venster van 200k gebeurt dit bijna nooit, en daar volstaat de eigen compressie van Claude Code.
- **Globaal of deze sessie:** de instellingen zijn de eigen instellingen van deze sessie (de standaard), of de globale opties (`/config`). Een sessie start met beide gelijk en houdt ze over een `/resume` heen. Een wijziging op de pagina blijft in deze sessie; om ze voor nieuwe sessies te wijzigen, kies je eerst `Globaal`, of stel je ze in via `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: de contextpagina, 1 minuut 4 seconden"></a></p>

**De contextpagina** (1:04). Waar het gesprek staat, een compressie bij de drempel aan het eind van een beurt, of alleen een tip.

Een compressie kost een samenvattingsaanroep, en details gaan verloren: Claude leest misschien bestanden opnieuw. Druk op `t`, dan op `Context`. Alles erover staat in [CONTEXT.md](CONTEXT.nl.md); hoe we het op echte transcripten hebben doorgerekend, in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#compressie-vanaf-een-drempel).

## Tokenoptimalisatie

We werken aan manieren om minder tokens te verbruiken zonder slechtere antwoorden te krijgen.

- **Kennisbankoptimalisatie** houdt klein wat elke sessie laadt: een kern, en themabestanden die alleen worden gelezen als een taak ze nodig heeft. De opzet, de controle, het leren en de optimalisator komen met de mod mee (zie [Kennisbank](#kennisbank)); de methode werkt ook met de hand.
- **Tokendieet** meet wat elk verzoek meedraagt dat een project nooit gebruikt, en laat de ongebruikte tools met een druk op de knop weg (zie [Tokendieet](#tokendieet)).
- **Compressie vanaf een drempel** comprimeert het gesprek zodra comprimeren loont (standaard aan), of zegt, met die schakelaar uit, wanneer het loont (zie [Compressie vanaf een drempel](#compressie-vanaf-een-drempel)).
- **Delegatiehints** zijn nog in het onderzoeksstadium. Als een taak kan worden gesplitst, zou het model delen ervan aan subagents geven, elk op een model en een effortniveau dat bij het deel past.

We documenteren het openlijk: de methode, de metingen, de kosten en de fouten staan in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md).

## Ontwikkelen

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Bestanden:
- `hooks/register.tsx`: de hooks.
- `hooks/model.ts`: toestandswijzigingen als pure functies.
- `hooks/layout.ts`: het paneel als rijen op maat van zijn kolommen en rijen.
- `hooks/format.ts`: namen, getallen en breedtes; tijden in de taal van het paneel.
- `hooks/words.ts` en `hooks/langs-*.ts`: de woorden van het paneel in elk van zijn 24 talen.
- `hooks/update.ts`: de dagelijkse updatecontrole, als pure beslissingen.
- `hooks/kb/`: de beslissingen van de kennisbank als pure functies, gedeeld door de scripts van de skills en het paneel.
- `scripts/`: de Node-ingang van de skills (Node 22.18 of nieuwer); hij leest en schrijft alleen bestanden.
- `skills/forge-kb-*/`: de kennisbank-skills.
- `types/index.d.ts`: het `$.state`-contract.

## Trefwoorden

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

## Steun het project

**Agent Tree // Forge** wordt onafhankelijk ontwikkeld en onderhouden en gratis aangeboden.

Als deze plugin je ontwikkeltijd bespaart, je bedrijf helpt of je dagelijks werk makkelijker maakt, overweeg dan de repository een ⭐ op GitHub te geven.

- ⭐ [Geef de repository een ster](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Deel je feedback en ervaringen
- 🐛 [Meld bugs en stel verbeteringen voor](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Beveel de plugin aan bij andere ontwikkelaars
- ☕ Overweeg de verdere ontwikkeling te sponsoren

Zelfs een simpele GitHub-ster is een betekenisvolle manier om dank te zeggen.

**Open source is gratis te gebruiken, maar niet gratis te maken en te onderhouden.**

---

## Licentie

Apache-2.0
