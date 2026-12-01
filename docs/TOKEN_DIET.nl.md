# Tokendieet

> **Nieuw in 0.2.0.** Een pagina in het paneel die meet wat elk verzoek van een project meedraagt zonder het te gebruiken, aanbiedt de tools weg te laten die het project nooit gebruikt, en een agent markeert die steeds tegen dezelfde fout aanloopt. Het leest alleen bestanden op je machine, roept geen model aan en kost geen tokens. Het verandert alleen iets als je op een knop op zijn pagina drukt. De onderdelen die nog niet gebouwd zijn, staan onder [Wat het nog niet is](#wat-het-nog-niet-is).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: het Tokendieet, 1 minuut 34 seconden"></a><br>Een video van 1:34 met Engelse uitleg.</p>

Elk verzoek dat Claude Code verstuurt draagt meer mee dan je gesprek: de beschrijvingen van zijn tools, de lijst van de tools die het op aanvraag kan laden, de instructies van de MCP-servers, de lijst van skills. Het meeste is er voor het geval het nodig is. In een bepaald project is veel ervan dat nooit.

Het Tokendieet kijkt naar wat de sessies van een project echt gebruikten, vergelijkt het met wat elk verzoek meedraagt, en toont het verschil, in tokens per verzoek en als kosten per week. Waar het bewijs sterk is, biedt het aan een tool of een MCP-server uit de sessies van dat project weg te laten.

Hoe we het maten, en welke andere manieren om tokens te besparen we probeerden, staat op [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#tokendieet).

## Inhoud

- [Waar de tokens heen gaan](#waar-de-tokens-heen-gaan)
- [Aan de slag](#aan-de-slag)
- [Tools](#tools)
  - [De meting](#de-meting)
  - [Wanneer een tool wordt voorgesteld](#wanneer-een-tool-wordt-voorgesteld)
  - [Weglaten, houden, terugzetten](#weglaten-houden-terugzetten)
  - [Als een weggelaten tool toch nodig is](#als-een-weggelaten-tool-toch-nodig-is)
- [Het lusteken](#het-lusteken)
- [De instellingen](#de-instellingen)
- [Voor- en nadelen](#voor--en-nadelen)
- [De pagina van het paneel](#de-pagina-van-het-paneel)
- [Bewijs voor regels](#bewijs-voor-regels)
- [Veiligheid](#veiligheid)
- [Kosten en gegevens](#kosten-en-gegevens)
- [Een voorbeeld](#een-voorbeeld)
- [Wat het nog niet is](#wat-het-nog-niet-is)

## Waar de tokens heen gaan

- **Elk verzoek draagt de tools van de sessie mee.** De beschrijving van een ingebouwde tool, of voor een tool die op aanvraag wordt geladen een regel in de lijst van zulke tools; hetzelfde voor de tools van elke MCP-server; de instructies van de MCP-servers; de lijst van skills; de beschrijvingen van de eigen agents.
- **De promptcache maakt dit goedkoop, niet gratis.** Na het eerste verzoek van een sessie worden deze delen uit de cache gelezen tegen een fractie van de invoerprijs. Ze worden nog steeds bij elk verzoek betaald, en opnieuw naar de cache geschreven telkens als een sessie of een agent start, of de cache verloopt. Elke subagent draagt zijn eigen kopie.
- **Het paneel raakt de tools van een lopend gesprek nooit aan.** De tools midden in een gesprek wijzigen zou zijn cache breken, wat meer kost dan het bespaart. Een weggelaten tool gaat weg vanaf de volgende sessie, of vanaf de volgende compressie van het gesprek, als de cache toch wordt opgebouwd.
- **Een tweede, kleinere bron is een vastgelopen beurt:** een agent die steeds hetzelfde mislukkende commando uitvoert. Het paneel markeert hem, zodat jij kunt ingrijpen. Het doet er zelf niets aan.

## Aan de slag

1. Open de optimalisatiepagina van het paneel met `t`. De rij **Tokendieet** toont het ongebruikte deel, bijvoorbeeld `~2.4k ongebruikt per verzoek ▸`.
2. Druk op de rij om zijn pagina te openen. Hij meet opnieuw terwijl hij opent; de eerste meting duurt een paar seconden.
3. Dat is alles. De pagina meet één keer per dag zelf, kort na een interactieve start, en zegt wanneer iets een blik waard is: een gele `▲ 2 nieuw` op de rij, en een `▲` naast `t` in de boom.

Een nieuw project toont `nog te weinig sessies: 1 van 3` tot er drie interactieve sessies zijn vastgelegd, en stelt niets voor tot het bewijs hieronder er is.

## Tools

### De meting

- **Wat de sessie laadt** komt van Claude Code zelf: de toollijst van de sessie en zijn contextverdeling, beide lokaal gelezen, zonder verzoek aan de API.
- **Wat het project gebruikte** komt uit de eigen transcripten van Claude Code van dit project, op deze machine: welke tools draaiden, in het hoofdgesprek en in elke subagent, welke skills werden gestart, welke agenttypen.
- **Ongebruikt** is wat de sessie laadt en geen van de nieuwste 30 interactieve sessies gebruikte. De pagina toont het per groep, de tools en de MCP-servers een voor een, de zwaarste eerst:
  - **ingebouwde tools** en **MCP-servers** (een server telt alleen als geen van zijn tools draaide): die kunnen worden weggelaten;
  - **MCP-instructies**, **skills** en **agenttypen**: voorlopig alleen gemeten.
- **De kosten per week** zijn het ongebruikte deel maal de verzoeken van het hoofdgesprek van de laatste zeven dagen, tegen de leesprijs van de cache, plus één cache-schrijfactie per sessie. Het telt alleen het hoofdgesprek, dus het is een ondergrens, en de pagina zegt dat (`≥ $1.20 per week · schatting`).
- Een grootte die Claude Code niet uitsplitst, wordt geschat op basis van de naam van de tool en gemarkeerd met `~`.

### Wanneer een tool wordt voorgesteld

Een tool wordt alleen op sterk bewijs voorgesteld om weg te laten:

- **sinds zijn laatste gebruik gingen minstens 10 interactieve sessies over minstens 14 dagen** zonder hem voorbij;
- een tool die zeldzaam is maar duur om te missen vraagt het drievoudige (`NotebookEdit`: 30 sessies over 42 dagen);
- een MCP-server wordt als geheel voorgesteld, en alleen als geen van zijn tools draaide.

De pagina houdt 60 dagen lang een klein overzicht bij van elke sessie die hij las en van de laatste gebruiksdag van elke tool. Het bewijs kan dus meer dagen beslaan dan de 30 sessies die hij meet, en geen transcript wordt twee keer gelezen. Bij een verse installatie komt het eerste voorstel als 14 dagen geschiedenis zijn verzameld.

**Nooit voorgesteld**, wat het bewijs ook zegt: het werkoppervlak (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), je eigen tools (`AskUserQuestion`, de planmodus, de takenlijst, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) en het web (`WebFetch`, `WebSearch`). Een tool die uit deze lijst ontbreekt, zou een sessie meteen slechter maken.

### Weglaten, houden, terugzetten

Onder elk voorstel:

- **`► weglaten`** haalt de tool, of elke tool van de MCP-server, uit de sessies van dit project. Het wordt voor het project bewaard in de eigen opslag van het paneel; er wordt geen bestand geschreven, in git verandert niets.
- **`✕ houden`** houdt hem, en de pagina stelt hem nooit meer voor. Zijn `► weglaten` blijft, voor als je van gedachten verandert.
- **`► alle weglaten`**, naast de naam van een groep, laat alle voorstellen van de groep in één keer weg.

Wat is weggelaten staat onder **Weggelaten**, met wat het per verzoek bespaart, en een **`↺ terugzetten`** onder elk; **`↺ alle terugzetten`** naast die naam zet ze allemaal terug. Eenmaal teruggezet komt een tool terug en wordt hij vanaf dan gehouden.

**Wanneer het ingaat:** de toollijst van de sessie verandert meteen, een schakelaar op de pagina ook. Een lopend gesprek houdt de tools die het al heeft gedeclareerd tot zijn volgende compressie, zodat zijn cache blijft staan; een tool die het alleen vermeldde, verdwijnt uit de lijst met een korte notitie aan het model. Een nieuwe sessie start zonder ze.

### Als een weggelaten tool toch nodig is

De sessie biedt hem niet meer aan, en een aanroep ervan wordt met een reden geweigerd. Open de pagina en druk op `↺ terugzetten`: de volgende sessie heeft hem weer. Het uitschakelen van **Tools weglaten**, of van het hele Tokendieet, zet elke tool in één keer terug. Dat doet ook het uitzetten of verwijderen van de mod: wat hij wegliet, bestaat alleen zolang hij draait.

## Het lusteken

- **Wat het telt:** de laatste 40 toolaanroepen van elke agent, ook die van het hoofdgesprek. Een fout is een aanroep die met een fout eindigde, herkend aan zijn eerste veelzeggende regel, met paden, getallen en adressen gemaskeerd, zodat dezelfde fout wordt herkend.
- **Wat geen fout is:** een toestemming die je weigerde, een onderbreking (Esc) en een zoekopdracht die niets vond (`grep`, `rg`, `findstr`, `diff`, `test` zonder uitvoer).
- **`↻3`**, geel, naast de naam van een agent: dezelfde fout kwam drie keer terug in zijn laatste aanroepen. De regel onder de naam zegt het in woorden: `zelfde fout 3×`.
- **`lijkt vast te zitten`**: een strengere lezing, als het venster lang is, veel bestanden steeds opnieuw worden bewerkt, fouten frequent zijn en een goed deel ervan zich herhaalt.
- Het teken van het hoofdgesprek begint opnieuw bij je volgende prompt.
- **Het kijkt alleen.** Het stopt nooit een beurt of een agent, en stuurt geen bericht. Het is een teken om naar het transcript van de agent te kijken en in te grijpen.

## De instellingen

Alle drie staan standaard aan, en alle drie staan bovenaan de pagina van het Tokendieet, en in `/config`.

| Instelling | Standaard | Wat het doet |
|---|---|---|
| Tokendieet (`tokenDiet`) | aan | De hele pagina: de meting, de voorstellen, het lusteken. Uit: er wordt niets gelezen of gemeten. |
| Lusteken (`dietLoops`) | aan | De `↻` naast een agent. |
| Tools weglaten (`dietTools`) | aan | De voorstellen en hun knoppen, en wat is weggelaten. Uit: er wordt niets voorgesteld of weggelaten, en wat was weggelaten komt terug. |

- **Zet het lusteken uit** als je werk met opzet een mislukkend commando herhaalt, zoals een lange debugsessie die steeds dezelfde test draait.
- **Zet Tools weglaten uit** als je organisatie de tools van de sessie beheert, of als je ze liever helemaal niet wijzigt. De meting blijft.
- **Zet het Tokendieet uit** als je niet wilt dat het paneel je transcripten leest.

## Voor- en nadelen

| Wat je wint | Wat het kan kosten |
|---|---|
| Minder tokens bij elk verzoek, en in elke subagent, voor tools die een project nooit gebruikt | Een weggelaten tool die een latere taak had gebruikt: de sessie weigert zijn aanroep tot je hem terugzet |
| Een getal voor wat de sessie meedraagt, per groep, uit je eigen werk | De transcripten worden op je machine gelezen (namen en aantallen worden bewaard, nooit de tekst van het werk) |
| Een teken als een agent steeds tegen dezelfde muur loopt | Een teken waar je een fout met opzet herhaalt (zet het uit) |
| Geen modelaanroep, geen tokens, niets veranderd zonder een druk | Een eerste voorstel pas na twee weken geschiedenis |

## De pagina van het paneel

<p align="center"><img src="hud-diet.gif" width="440" alt="Het Tokendieet in de Forge HUD: vier nieuwe voorstellen op de optimalisatiepagina, dan zijn pagina; een server en een tool worden weggelaten, en de tool wordt teruggezet"></p>

- **De rij op de optimalisatiepagina:** `Tokendieet   ~2.4k ongebruikt per verzoek ▸`; terwijl hij meet een spinner; `▲ 2 nieuw` in geel voor voorstellen die je nog niet hebt gezien, en zijn `▸` pulseert als niets anders op de pagina dat doet.
- **De pagina van het Tokendieet**, van boven af:
  - de drie schakelaars, elk met een regel erover;
  - **Tools:** `Hier ongebruikt` in tokens per verzoek, de schatting per week, de groepen met de tools en servers een voor een, elk voorstel met `► weglaten   ✕ houden`, een gehouden voorstel met `gehouden`, en `► alle weglaten` naast een groep met voorstellen;
  - **Weggelaten**, met `↺ alle terugzetten` ernaast en `↺ terugzetten` onder elk;
  - **Gemeten over:** de sessies en de dagen waarop het berust, en wanneer hij mat;
  - een notitie.
- **In de boom:** `↻n` naast een agent, en een `▲` naast `t` zolang nieuwe voorstellen wachten.
- **`h` op de pagina** opent zijn help, die elke rij, elk teken en elke knop uitlegt.

## Bewijs voor regels

Het leren van de kennisbank kan nu aan een regel over een commando of de omgeving een **detector** geven, en de kennisbankcontrole telt hoe vaak zulke regels in je sessies opkwamen, standhielden of werden weersproken. Een regel die de sessies onlangs weersproken, wordt op de kennisbankpagina met `▲` gemarkeerd. Dit is onderdeel van de kennisbanktools: zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md#bewijs-voor-regels).

## Veiligheid

Wat het Tokendieet nooit doet:

- **een model aanroepen** of een token uitgeven;
- **iets veranderen zonder een druk:** het laat nooit uit zichzelf een tool weg;
- **de tools van een lopend gesprek aanraken**, wat zijn cache zou breken;
- **een bestand schrijven voor de tools**, of je eigen toestemmingsregels aanraken, of git;
- **een beurt of een agent stoppen**, of er een bericht naartoe sturen;
- **het werkoppervlak, je eigen tools of het web weglaten.**

## Kosten en gegevens

- **Het is gratis.** Het roept geen model aan.
- **Wat het leest:** de transcripten van Claude Code van het project waarin je zit, onder `~/.claude/projects/` (of `CLAUDE_CONFIG_DIR`), alleen het nieuwe deel van elk sinds zijn laatste lezing; de toollijst en de contextverdeling van de sessie, beide lokaal.
- **Wat het bewaart,** in de eigen opslag van het paneel op deze machine (`~/.claude/plugins/store/`): van elk van de nieuwste 30 sessies de namen van de tools, skills en agenttypen die het gebruikte en zijn verzoeken per dag; het overzicht van de laatste 60 dagen (de dag van elke sessie, de laatste gebruiksdag van elke tool); de laatste meting; wat je wegliet, hield en zag. Nooit de tekst van je werk.
- **Er verlaat niets je machine.**
- **Om het te verwijderen:** zet het Tokendieet uit; wat het bewaart, wordt met de opslag van de mod verwijderd.

## Een voorbeeld

Op de machine waar het werd gebouwd mat één project bij zijn eerste live run:

- ongebruikt, per verzoek: **~15.6k tokens**: 21 ingebouwde tools (~3.6k), 15 MCP-servers (~2.1k), de instructies van 5 MCP-servers (~2.2k), 46 skills (~7.7k);
- de kosten per week, tegen de leesprijs van de cache, van alleen het hoofdgesprek: **minstens $13**;
- de meting las 362 MB aan transcripten in ongeveer twee seconden.

Dit zijn de cijfers van één machine, als voorbeeld gegeven: de jouwe hangen af van de tools, MCP-servers en skills die je hebt geïnstalleerd, en van hoe je werkt. De metingen achter het Tokendieet staan op [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#tokendieet).

## Wat het nog niet is

- **Skills, MCP-instructies of agenttypen weglaten:** alleen gemeten.
- **Een geluid of een melding voor het lusteken**, en een kant-en-klaar bericht aan een vastgelopen agent: de replay van onze eigen sessies vond te weinig vastgelopen beurten om ze te rechtvaardigen, dus alleen het teken werd gebouwd.
- **Omgevingsfeiten die uit fouten worden geleerd** (bijvoorbeeld een programma dat ontbreekt en de vorm die werkt): gepland, maar in onze eigen sessies te zeldzaam om er nu voor te bouwen.
- **Een automatische modus** die een tool zonder een druk weglaat: niet gepland.
