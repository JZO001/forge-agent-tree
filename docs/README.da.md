# Agent Tree // Forge

**Se alt. Styr hver eneste agent. Brug færre tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installation)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installation)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installation)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#se-det-i-aktion)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#brug)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#sådan-opfører-det-sig)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#se-det-i-aktion)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#brug)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#vidensbase)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokendiæt)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Din kontrolcentral til Claude Code.*

Observerbarhed i realtid · Interaktiv agentstyring · Indbygget terminalintegration

**Agent Tree // Forge** er en mod (et plugin) til [Claude Code](https://claude.com/claude-code), der tilføjer et levende sidepanel til dets terminal. Panelet viser alt, hvad den aktuelle session kører, som ét træ: hovedsamtalen, hver subagent og workflow-kørsel samt advisorens kald. Hver af dem vises med sin model, sin effort, sin status, sit aktuelle værktøj og sit kontekstforbrug, under en header med sessionens kontekst, forbrugsgrænser og omkostninger.

**Hvad det er godt til**

**Se, hvor dine tokens bliver af. Brug så færre af dem.**

I en lang Claude Code-session betaler hver anmodning igen for alt, hvad den bærer: projektets instruktioner, værktøjslisten og hele samtalen. Agent Tree // Forge viser, hvor pengene bliver af, og skærer det fra, der ikke er brug for.

| Funktion | Hvad den sparede os | Prisen |
|---|---|---|
| [Vidensbase](#vidensbase): en lille kerne; resten læses kun af den opgave, der har brug for det | **20% af omkostningen** over en uge med rigtigt arbejde ($123 af $604) | skillsenes kørsler, når du starter dem |
| [Komprimering ved en tærskel](#komprimering-ved-en-tærskel): på et 1M-vindue komprimerer den af sig selv ved 50% | **15–18% af hovedsamtalernes omkostning** i en genafspilning af rigtige udskrifter (en øvre grænse) | et resumékald (for os omkring $0.41, fra 452k tokens til 17k) |
| [Tokendiæt](#tokendiæt): ved et tryk udelader den det, projektet aldrig bruger | **omkring 4.8k tokens fra hver anmodning**, for os omkring $9 om ugen | intet: den kalder ingen model |

De tre skærer i forskellige dele af en anmodning (instruktionerne, samtalen, værktøjslisten), så de virker side om side, men deres andele er af forskellige helheder og kan ikke lægges sammen. Tallene kommer fra vores eget arbejde, og dine kan være anderledes: derfor beregner vidensbasens optimerer først, ud fra dit projekts eget arbejde, om en opdeling betaler sig. Hver måling er offentlig, med sin metode, sin omkostning og sine fejl: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md).

**Se og styr**
- **Hvad Claude gør, i realtid:** hver agent, subagent og workflow-kørsel i ét træ, med sin model, sin effort, sin status og det værktøj, den kører lige nu.
- **Forbruget med ét blik:** kontekstvinduet, 5-timers- og 7-dages-forbrugsgrænserne med deres nulstillingstidspunkter, den anslåede pris og advisorens kald.
- **Styring fra panelet:** skift sessionens model, effort eller advisor, vælg, hvad nye subagenter får, flyt en kørende agent til en anden model, send en agent en besked, eller komprimér med et tryk.
- **En agent, der sidder fast:** `↻3` ved siden af en agent, når den samme fejl er kommet igen tre gange, så du ser det, før den brænder flere tokens af.
- **Projektets instruktioner holdes aktuelle:** skills, der ud fra selve arbejdet sætter op, tjekker og udbygger den vidensbase, som Claude Code indlæser i hver session.

**Hvor og med hvad**
- Claude Code 2.1.328 eller nyere, i dets terminalgrænseflade, på Windows, macOS eller Linux. Det kører på Claude Codes mods-API, som er early access og kan ændre sig mellem udgivelser.
- Panelet dokkes ved siden af samtalen i fuldskærmstilstand, når terminalen er bred nok (omkring 110 kolonner); ellers åbner `/tree` det (se [Vises panelet ikke? Skriv `/tree`](#vises-panelet-ikke-skriv-tree)).
- Dets grænseflade taler 24 sprog. Det findes i et sci-fi-udseende, Forge HUD, eller et klassisk, med valgfrie lyde og notifikationer.

Det holder kun øje og ændrer intet, medmindre du vælger noget i panelet (også et værktøj, som Tokendiæten udelader, kun på dit tryk). Det foretager ingen modelkald på egen hånd: vidensbasens skills og `/compact` kører i din session, når du trykker på dem, når moden komprimerer ved tærsklen (slået til som standard; én kontakt slår det fra), eller, med en af to indstillinger, der er slået fra som standard, når moden starter en skill. Dets eneste netværkskald er et dagligt tjek efter dets egen opdatering, som du kan slå fra (se [Opdateringer](#opdateringer) og [PRIVACY.md](../PRIVACY.md)).

---

## Indholdsfortegnelse

- [Hvad er nyt?](#hvad-er-nyt)
- [Se det i aktion](#se-det-i-aktion)
- [Installation](#installation)
  - [Vises panelet ikke? Skriv `/tree`](#vises-panelet-ikke-skriv-tree)
- [Sådan opfører det sig](#sådan-opfører-det-sig)
- [Udseende og lyd](#udseende-og-lyd)
- [Notifikationer på Windows](#notifikationer-på-windows)
- [Brug](#brug)
- [Indstillinger](#indstillinger)
  - [Globalt eller kun denne session](#globalt-eller-kun-denne-session)
- [Opdateringer](#opdateringer)
- [Vidensbase](#vidensbase)
- [Tokendiæt](#tokendiæt)
- [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)
- [Tokenoptimering](#tokenoptimering)
- [Udvikling](#udvikling)
- [Nøgleord](#nøgleord)
- [Støt projektet](#støt-projektet)
- [Licens](#licens)

---

## Hvad er nyt?

Hvad der ændrede sig i hver version, den nyeste først, står i [RELEASE_NOTES.md](RELEASE_NOTES.da.md). Vejledningerne til vidensbasens skills, Tokendiæten og kontekstsiden ligger også i [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md), [TOKEN_DIET.md](TOKEN_DIET.da.md), [CONTEXT.md](CONTEXT.da.md), og hvordan vi måler, hvad de sparer, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md).

## Se det i aktion

**Video.** En kort video, fortalt på engelsk, viser agenttræet i arbejde. Klik på billedet for at se den på YouTube. Vidensbasen, Tokendiæten og kontekstsiden har hver deres video i deres egne afsnit længere nede.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: agenttræet, 1 minut 24 sekunder"></a></p>

**Træet** (1:24). Hver agent i ét træ, headeren, en agent, der venter på godkendelse eller er kørt fast på en fejl, styring fra panelet, en workflow-kørsel.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD, mens Claude arbejder: headeren med model, kontekst, grænser og advisor; agenttræet med en komet, der løber ned ad dets linjer; loggen, der skriver sin nyeste række"></p>

**Mens Claude arbejder.** Headeren opsummerer sessionen: modellen og effort, kontekstens fyldning, forbrugsgrænserne og advisoren. Under den er hver agent en række med sin model, sit aktuelle værktøj og sit kontekstforbrug, og en komet løber ned ad træets linjer. En agent, der bliver ved med at løbe ind i den samme fejl, får et gult `↻` og tallet (her udforskeren, `↻4 · samme fejl 4×`). Loggen nederst skriver ind, hvad der lige er sket.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Et valgpanel, der folder sig ud under headeren: sessionens model, den i brug lyser"><br><b>Valgpaneler.</b> Et <code>▾</code> åbner et panel under headeren: sessionens model, effort eller advisor, eller hvad nye subagenter får. Et valg kører den samme kommando, som du selv ville skrive (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), og headeren viser det som afventende, til det træder i kraft.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Beskedpanelet nederst i panelet: en effort-linje og en besked, der skrives til en agent"><br><b>En besked til en agent.</b> <code>✎</code> på en agents række åbner et beskedpanel nederst i panelet. En kørende agent læser beskeden ved sit næste skridt, og en færdig genoptages med den, med den effort, der er valgt over feltet.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="En workflow-kørsel som én række med dens agenter under sig og en trupbjælke med deres tilstande"><br><b>Workflow-kørsler.</b> En workflow-kørsel er én række: dens navn, dens agenter talt op efter tilstand, dens tid og en trupbjælke med deres tilstande. Dens agenter i arbejde hænger under den, og et tryk på rækken viser dem alle.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Et tomt træ med en radar, der fejer ved siden af ordene Ingen subagenter endnu"><br><b>Et tomt træ.</b> Indtil den første subagent starter, fejer en radar ved siden af „Ingen subagenter endnu.“ Headeren og loggen virker som altid.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Vidensbasesiden: hvad hver session indlæser, det seneste tjeks dom, skillsenes knapper og indstillingerne; et hurtigt tjek venter på runden, kører og vender dommen til lad den være"><br><b>Vidensbasesiden.</b> <code>t</code>, så <code>Vidensbase</code>: hvad hver session indlæser, det seneste tjeks dom og hvad der er ændret, med en knap til hver skill. Her venter <code>► hurtig</code> på, at Claudes runde slutter, kører, og dens dom vender fra „ryd op manuelt“ til „lad den være“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokendiæten: fire nye forslag på optimeringssiden, så dens side; en server og et værktøj udelades, og værktøjet gives tilbage"><br><b>Tokendiæten.</b> <code>t</code>, så <code>Tokendiæt</code>: hvad hver anmodning bærer, som projektet aldrig bruger. Her viser optimeringssiden <code>▲ 4 nye</code>; på siden udelades en MCP-server og et indbygget værktøj med <code>► udelad</code>, og værktøjet gives tilbage med <code>↺ gendan</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Opstartssekvensen: titlen skrives ind, systemerne melder OK, så tegner panelet sig selv"><br><b>Opstarten.</b> Første gang panelet åbner, starter Forge HUD op: titlen skrives ind, systemerne melder sig, så tegner panelet sig selv. Indstillingen Bevægelse, eller Claude Codes indstilling for reduceret bevægelse, gør denne og alle andre effekter stille.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installation

Fra en terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Inde i en session:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Vises panelet ikke? Skriv `/tree`

Panelet åbner kun af sig selv, når en session starter, i Claude Codes fuldskærmstilstand, i en terminal, der er omkring 110 kolonner bred eller mere. Alle andre steder vises der først intet, og det er forventet:

- **Skriv `/tree` i prompten.** Den åbner panelet: ved siden af samtalen i en bred fuldskærmsterminal, ellers indlejret over prompten. `/tree close` lukker det, og `/tree` henter det tilbage.
- **Lige installeret i en kørende session?** Kør `/reload-plugins` eller genstart Claude Code først, så moden indlæses.
- **Ingen `/tree`-kommando?** Hvis et andet plugin allerede bruger navnet, er modens kommando `/forge-tree`.
- **Åbn ved start** (en indstilling, slået til som standard; `o` i panelet eller `/config`) afgør, om det overhovedet åbner af sig selv.

## Sådan opfører det sig

Moden holder øje. Den ændrer kun noget, når du vælger det i panelet:
- sessionens model, effort eller advisor (den kører `/model`, `/effort` eller `/advisor` for dig, som var det skrevet);
- den model og effort, nye subagenter får, for sessionen;
- en kørende subagents model, fra dens næste anmodning;
- en besked, du sender en agent fra panelet, og den effort, den sendes med;
- modens egne indstillinger, på dens indstillingsside (som `/config` sætter dem);
- en komprimering af samtalen, når du bekræfter den i dens panel (den kører `/compact`, som var det skrevet; en kørende runde holder den tilbage til sin afslutning);
- en komprimering ved den tærskel, du har sat, med dens kontakt `Selv` slået til (slået til som standard; slået fra kommer der et tip i stedet; se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel));
- en vidensbase-skill, fra dens sides `►` (den kører skillen, som var den skrevet);
- de to indstillinger i et projekts vidensbasepolitik (`AI/README.md`): læringstilstanden og størrelsesgrænserne, hver med en backup først.

Kun tre indstillinger lader moden starte noget af sig selv: to en vidensbase-skill, begge slået fra som standard (se [Vidensbase](#vidensbase)), og én en komprimering, slået til som standard (se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)). Alle andre hooks sender deres hændelse videre uændret, og det gør en fejl i moden også.

## Udseende og lyd

Den findes i et sci-fi-udseende, **Forge HUD**: en titellinje med en statuslampe, mærkede skinner mellem grupperne, LED-bjælker, hovedsessionen som en violet kerne i træets rod, paneler i hjørnebeslag, en neonpalet og en marineblå plade på et mørkt tema. Og det bevæger sig: en komet løber ned ad hver linje i træet, kernen banker, mens Claude arbejder, nye logrækker skriver sig selv ind, en ny agents navn materialiserer sig, en færdig blinker, en fejlet glitcher, paneler folder sig ud, en scanlinje passerer, en radar fejer over et tomt træ, og panelet starter op første gang, det åbner. Det klassiske udseende er kun en indstilling væk, og indstillingen Bevægelse gør det hele stille. Den kan også afspille **sci-fi-lyde** for det, der sker: et advisor-kald, en agent, der starter, bliver færdig, fejler eller venter, en rundes afslutning, en rød alarm, konteksten, der når komprimeringens tærskel, panelets opstart. De er slået til som standard, bortset fra advisor-kaldet og en ny agents start; hver har sin egen kontakt.

Den sender også **notifikationer** gennem Claude Codes egen notifikationskanal, så de når dig uden for terminalen også: når en agent venter på dig, en agent eller en workflow-kørsel fejler, en workflow-kørsel bliver færdig, hovedsvaret på din prompt er klar (ikke når du stoppede det med Esc, og ikke for en runde, som en baggrundsopgave vækkede), eller en rød alarm lyder. En slags kommer højst hvert 10. sekund (indstillingen Interval på notifikationssiden: fra, 5, 10, 20, 30 eller 60 sekunder); hvad der kommer imens, samles i den næste. I Claude-skrivebordsappen vises en notifikation kun, hvis du ikke er vendt tilbage til sessionen inden for 20 sekunder (eller intervallet, hvor det er kortere); en terminal viser den med det samme, som dens notifikationskanal tillader. Hvor Claude Code ikke har nogen kanal i terminalen (Windows Terminal, for eksempel), viser moden den på Windows selv som en Windows-notifikation (se [Notifikationer på Windows](#notifikationer-på-windows)). De er slået til som standard, og hver har sin egen kontakt; notifikationssiden viser, hvad der kom ud af den seneste.

## Notifikationer på Windows

Claude Code sender en notifikation gennem den kanal, dets indstillinger nævner (`/config` → Notifikationer). Står den på `auto`, finder den kanal intet i Windows Terminal, så der ville ikke vises nogen notifikation dér af sig selv. I så fald viser moden sine notifikationer selv:

- **Som en Windows-notifikation**, gennem Windows PowerShell, som følger med Windows 10 og 11 (intet modul at installere). Windows viser den under **Windows PowerShell** med titlen `Agent Tree // Forge`.
- **Lydløst**, da modens egne lyde taler for den (med Lyd slået til).
- **Én pr. slags** i notifikationscenteret: en nyere erstatter den ældre, så de hober sig ikke op.
- **Med det samme**: en terminal har ikke noget „kun når du er væk“, så med standardkontakterne giver afslutningen af hvert hovedsvar også en. Enhver hændelse kan slås fra på notifikationssiden (`o`, så `Notifikationshændelser`).
- **Kun hvor Claude Code ikke har nogen kanal**: aldrig når du slog notifikationer fra i Claude Code, og heller ikke når du dér valgte en kanal, såsom terminalklokken.
- **Windows afgør, om banneret vises**: ved Forstyr ikke, eller med notifikationer slået fra for Windows PowerShell, lander den kun i notifikationscenteret.

Notifikationssiden viser, hvad der kom ud af den seneste, under sin overskrift (`seneste: ✓ sendt som Windows-notifikation`, eller hvorfor intet blev vist), og `►` dér sender en test af en vilkårlig hændelse nu.

## Brug

- I fuldskærmstilstand åbner panelet ved siden af samtalen, når en session starter, hvis terminalen er bred nok (omkring 110 kolonner eller mere).
- Ellers, eller efter at du har lukket det, åbner du det med `/tree`. Luk det med `/tree close`.
- Tryk `ctrl+x tab` for at fokusere panelet. Så:
  - `↑` / `↓` flytter mellem panelets knapper (en agents række har to eller tre: rækken, `✎` og en kørende agents model).
  - `Enter` eller et klik åbner en agents udskrift i hovedvisningen.
  - Rækken `main` går tilbage til samtalen.
  - `f` viser eller skjuler færdige agenter.
  - `l` viser eller skjuler loggen. Både `f` og `l` huskes til de næste sessioner.
  - `o` åbner indstillingssiden: hver indstilling i moden, skiftet eller trinvist ændret med et tryk (`til`/`fra`, `− 5 +`), og sproget. Valgene gemmes i Claude Codes indstillinger, som `/config` gemmer dem, for hver session. Dens række `Lydhændelser ▸` åbner lydsiden: hver lyd med `►` for at høre den nu og sin egen kontakt. Dens række `Notifikationshændelser ▸` åbner notifikationssiden: hver notifikation med `►` for at sende en test nu (en toast siger, om den gik ud, og gennem hvilken kanal) og sin egen kontakt.
  - `t` åbner optimeringssiden, en række for hver måde at bruge færre tokens på. `Vidensbase` åbner vidensbasesiden (se [Vidensbase](#vidensbase)), og `Kontekst` kontekstens side: komprimér nu, og tærsklen, hvor panelet siger, at det betaler sig at komprimere (se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)). Et gult `▲` ved siden af `t` siger, at en af dem trænger til et blik.
  - `h` åbner forklaringen; den siger også, hvordan man lukker panelet (`/tree close`) og åbner det igen (`/tree`). På en side (indstillinger, lyde, notifikationer, optimeringer, vidensbase, kontekst) åbner `h` den sides egen hjælp, som forklarer hver af dens rækker og knapper.
  - En hjælp eller en side, der er højere end panelet, bladres: `j` går en side ned, `k` en side op, og rækken `▲  ▼  9–16 / 34` over tasterne gør det samme. Intet udelades.
  - På siderne er det, der kan trykkes på, cyan: `►` kører noget nu, `●` markerer den værdi, der er i brug, og `○` en anden, som et tryk vælger.
- `▾Opus 5.5 · ▾xhigh` i anden række: tryk på modellen eller effort for at vælge en anden i et panel under headeren. Panelet kører `/model` eller `/effort` for dig, så Claude Code også gemmer valget som standard for nye sessioner, som når du selv skriver dem. Indtil det er trådt i kraft, viser rækken det som afventende (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: tryk på den for at vælge advisoren (Fable, Opus, Sonnet) eller slå den fra; panelet kører `/advisor` for dig.
- `▾47%` i kontekstrækken: tryk på den for at komprimere samtalen. Et panel under headeren siger, hvad komprimeringen læser, og beder dig bekræfte (`► komprimér nu`); panelet kører så `/compact` for dig. Mens Claude arbejder, venter den på rundens afslutning (`‖ i kø`), så siger rækken `komprimerer`. Hvor konteksten har nået komprimeringens tærskel, pulserer `▾` (se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)).
- `agenter  model: ▾auto   effort: ▾auto`: hvad nye subagenter får, kun denne session. En model valgt her gælder også dér, hvor Claude beder om en anden (ikke for forks, genoptagne kørsler eller workflow-agenter). En effort valgt her følger med hver anmodning fra de subagenter, der starter bagefter; agenter, der allerede arbejder, beholder deres. Et `/resume` henter sessionens valg tilbage.
- `▾Haiku 5.5 · low` på en kørende subagents række: tryk på modellen for at skifte den agent til en anden fra dens næste anmodning (`auto` giver den dens egen tilbage). En ny model læser agentens kontekst igen til sin egen pris. Resten af rækken åbner stadig agentens udskrift. En kørende agents effort kan ikke skiftes: Claude Code beholder det niveau, dens kørsel startede med.
- `✎` på en agents række: skriv den agent en besked. Et indrammet panel åbner nederst i panelet, med den effort, der skal sendes med (`auto` beholder agentens egen), og under den et felt på tre linjer, der ruller (`↑` / `↓` flytter i det); `Enter` sender, `Shift+Enter` begynder en ny linje, `×` lukker. En kørende agent læser den ved sin næste anmodning; en færdig genoptages med den. Loggen noterer hver sendt besked; en, der ikke blev leveret, holder panelet åbent og siger hvorfor. Det, du skrev, bevares, mens panelet er lukket.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` er en workflow-kørsel: én række for hele kørslen, med dens navn, hvornår den startede (hvor der er plads), hvor mange agenter den startede, og hvor de står, og dens tid. Under den er agenterne i arbejde, ventende eller fejlede; de færdige tælles kun. Tryk på rækken for at vise alle dens agenter, og igen for at folde dem (`f` viser hver kørsels). Workflow-scriptets beskrivelse står på linjen under. Loggen noterer, når en kørsel starter, og hvordan den ender, ikke hver af dens agenter. En kørsels agenter tager ingen besked og intet modelskift: i en test nåede en besked sendt til en ikke workflowet, men startede bagefter en anden kørsel af den agent.
- `+ n mere` nederst i træet, hvor panelet ikke kan rumme hver agent: tryk på det for at bladre gennem hele træet, en række pr. agent, mens headeren og tasterne bliver stående. `▲` og `▼` vender siden (hver side beholder den foregåendes sidste række), `×` går tilbage. Når alt igen er der plads til (et højere panel, agenter, der bliver færdige), går panelet tilbage af sig selv.
- `▾en` for enden af den øverste række er panelets sprog. Tryk på det (et klik, eller `ctrl+x tab`, piletasterne og `Enter`) og vælg et af 24 i panelet, der åbner under headeren: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Valget gemmes for hver session. Indtil du vælger, følger panelet Claude Codes indstilling `language`, så systemets visningssprog, ellers engelsk.

| Tegn | Betydning |
|---|---|
| `⠹` | kører (spinneren tegnes i modellens farve) |
| `✓` | færdig (grøn) |
| `✗` | fejlet |
| `■` | stoppet (gul) |
| `◌` | starter (i modellens farve) |
| `‖` | venter |
| `○` | inaktiv (i modellens farve) |
| `◆` | advisor-kald (et værktøj på serveren; Claude afgør, hvornår den kaldes). Lige under kontekstrækken viser advisorens blok dens model, hvor mange kald hovedsessionen og agenterne foretog, det seneste kald (hvem, hvor længe siden, hvor længe) og kaldenes gennemsnitlige længde |
| `◆2` | ved siden af en agent: den spurgte advisoren to gange |
| `ctx` | andel af kontekstvinduet som vejr, token-weather-skalaen: ☀ <25% gul, ☁ <50% cyan, ☂ <75% blå, ☇ <90% magenta, ↯ 90%+ rød |
| `643.6k / 1M` | kontekstrækken: tokens i brug over vinduet, som token-weather-båndet skriver dem |
| `▾47%` | kontekstens andel; tryk på den for at komprimere samtalen (kører `/compact`, når du bekræfter); den pulserer, hvor det betaler sig at komprimere (komprimeringens tip) |
| `‖ i kø` / `komprimerer` | en komprimering, du bad om, der venter på rundens afslutning, så kører; en vidensbase-skill viser `‖ i kø`, så en spinner, på samme måde |
| `▲ +23.7k` / `▼` | hvordan konteksten voksede eller skrumpede i den seneste hovedrunde (en komprimering skrumper den) |
| `~` | kontekstandelen er et lokalt skøn: lige efter en start, et `/resume`, et `/clear` eller en komprimering, til det første svar måler den |
| `≈$` | prisskøn på klientsiden, ikke regningen |
| `session` / `alle` | planens forbrug, en række pr. vindue (sessionens 5 timer; ugens, som tæller hver models forbrug): en bjælke og den brugte andel (grøn, gul fra 60%, rød fra 90%; begge er indstillinger), så hvornår den nulstilles, det lokale tidspunkt (en anden dag ved sit navn: `fredag 18:12`) og hvor længe til (`nulstilles 16:24 · om 2t12min`). Smalle paneler kalder dem `5t` og `7d`. Rækkerne vises, når et svar har meldt grænserne, og kun på et abonnement; fra en sessions start vises de sidst kendte, markeret `~` (vinduer, der allerede er nulstillet, udeladt), til et svar bekræfter dem. Et /resume eller /clear bevarer dem: de tilhører kontoen, ikke sessionen |
| `▾en` | panelets sprog; tryk på det for at vælge et af 24 |
| `▾Opus 5.5` / `▾xhigh` | sessionens model og effort; tryk for at ændre dem (kører `/model` / `/effort`) |
| `→ Sonnet` | en model eller effort, panelet har bedt om, til den er trådt i kraft |
| `◆ ▾Fable 5.2` | advisoren; tryk for at ændre den eller slå den fra (kører `/advisor`) |
| `agenter ▾auto` | hvad nye subagenter får, denne session: deres model og effort |
| `▾Haiku 5.5` | på en kørende agents række: skift dens model fra dens næste anmodning |
| `▾→Sonnet` | et skift for en kørende agent, til en anmodning er gået afsted med det |
| `✎` | ved siden af en agents model: send den en besked (en færdig genoptages) |
| `▣` | en workflow-kørsel, dens agenter under den, i træets linjefarve (rød, når den fejlede); tryk for at vise alle dens agenter |
| `× 6  4✓ 1⠹ 1✗` | en workflow-kørsels agenter: hvor mange den startede, så hvor mange der er færdige (grøn), arbejder (modellens farve), fejlet (rød); ventende `‖` og stoppede `■` i gul |
| `▲  ▼  9–16 / 34  ×` | hele træet en side ad gangen, efter et tryk på `+ n mere`: vend siden, hvilke rækker der vises af hvor mange, tilbage |
| `▲  ▼  9–16 / 34` | en hjælp eller en side, der er højere end panelet; `j` og `k` vender også siden |
| `►` | på en side: kører noget nu (en skill, en lyd, en testnotifikation, en komprimering) |
| `●` / `○` | på en side: den værdi, der er i brug / en anden, som et tryk vælger |
| `▲` ved siden af `t` | en af optimeringssiderne trænger til et blik: vidensbasen (en størrelsesgrænse overskredet, en dom, der kræver arbejde, en komprimering at lære af), Tokendiæten (nye forslag) eller konteksten (komprimeringens tip) |
| `↻3` ved siden af en agent | den samme fejl kom igen 3 gange i dens seneste kald (Tokendiætens løkketegn; det holder kun øje) |
| `· high` | effort, ved siden af sessionens og hver agents model: low, med, high, xhigh, max (smalt panel: lo, md, hi, xh, mx) |

## Indstillinger

De sættes på panelets indstillingsside (`o`) eller fra `/config`; begge gemmer dem på samme måde. De er **globale**: Claude Code beholder dem i dine brugerindstillinger (`~/.claude/settings.json`, under `pluginConfigs`), for hver session og hvert projekt. En kopi kørt med `--plugin-dir` beholder sine egne (`forge-agent-tree@inline`), adskilt fra en installeret.

| Indstilling | Standard | |
|---|---|---|
| Åbn ved start | til | Åbn panelet, når en interaktiv session starter |
| Forge HUD | til | Sci-fi-udseendet; fra: det klassiske udseende. På et lyst eller ANSI-tema beholder det Claude Codes navngivne farver og tegner ingen plade |
| Bevægelse | til | Spinneren, mens Claude arbejder; et lys, der løber langs bjælker på tre celler eller mere, og en puls ned ad hver linje i træet, også i hvile. Claude Codes indstilling for reduceret bevægelse slår den også fra |
| Bredde | 56 | Kolonner, det dokkede panel beder om; en bredde trukket i hånden vinder |
| Logrækker | 5 | Hvor mange logrækker panelet viser (0 til 20; den smalle visning højst en); 0 skjuler loggen |
| Grænser: gul fra | 60 | Den andel (%), hvorfra session- eller alle-modeller-bjælken bliver gul, og HUD'ens lampe viser CAUTION |
| Grænser: rød fra | 90 | Den andel (%), hvorfra den bliver rød, og lampen viser CRITICAL; over den gule |
| Lyd | til | Hver lyd i panelet på én gang; hver hændelse har sin egen kontakt på lydsiden: agent færdig, agent fejlede, agent venter, runde færdig, rød alarm, komprimering og opstart er slået til, advisor-kald og agent startet er slået fra. macOS afspiller dem selv, Windows gennem PowerShell, Linux gennem `paplay` eller `aplay` |
| Notifikationer | til | Hver notifikation på én gang, gennem Claude Codes notifikationskanal (`/config`); hver hændelse har sin egen kontakt på notifikationssiden, alle slået til: agent venter, fejl, workflow færdig, runde færdig, rød alarm; og Intervallet dér, som standard 10 sekunder, er, hvor ofte en slags højst kommer. Teksten nævner agenten, workflow-kørslen eller begyndelsen af din prompt. På Windows, hvor Claude Code ikke har nogen kanal i terminalen, viser moden den som en Windows-notifikation gennem PowerShell (se [Notifikationer på Windows](#notifikationer-på-windows)) |
| Linje over prompten | til | Mens panelet er lukket, læses en linje over prompten som token-weathers, med panelets egen kontekstbjælke, hvor token-weather tegner sit diagram, og de agenter, der arbejder, efter den: `☁ Skyet  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k sidste runde  ⠹ 2 kører · 1 venter`. Hvor token-weathers egen linje også er der, beholder denne kun de agenter, der arbejder |
| Automatisk opdatering | til | Én gang om dagen tjekker en kopi installeret fra marketplace GitHub for en nyere version og installerer den (se [Opdateringer](#opdateringer)) |
| Vidensbase: tjek med | script | Hvordan vidensbasetjekket tæller, når dets side starter det: `script` (Node; præcist, færre tokens) eller `model` (uden Node; flere tokens, mindre præcist). `fra` viser ingen levende tal på siden, kun den seneste rapports, og ingen automatik (se [Vidensbase](#vidensbase)) |
| Vidensbase: automatik | til | Tæller vidensbasesidens tal om ved en start, efter en runde, der redigerede en vidensbasefil, og på sin timer; problemer sætter et gult `▲` ved siden af `t`. Den læser kun filer og koster ingen tokens |
| Vidensbase: timer | 10 | Med automatikken slået til tæller den også hvert så mange minutter (0, 5, 10 eller 30), så en ændring foretaget i en anden editor også vises |
| Vidensbase: autotjek | fra | Med automatikken slået til starter moden ved nye problemer selv det hurtige tjek, én gang for hver tilstand af vidensbasen, når Claude er inaktiv. Det koster tokens |
| Vidensbase: autolæring | fra | Efter at samtalen er komprimeret, starter moden selv læringen ved rundens afslutning, én gang pr. komprimering. Det koster tokens |
| Tokendiæt | til | Måler, hvad hver anmodning bærer, som dette projekt aldrig bruger, ud fra projektets lokale udskrifter; ingen tokens (se [Tokendiæt](#tokendiæt)) |
| Tokendiæt: løkketegn | til | `↻n` ved siden af en agent, når den samme fejl kom igen n gange i dens seneste 40 kald; det holder kun øje |
| Tokendiæt: udelad værktøjer | til | Foreslår de værktøjer og MCP-servere, projektet aldrig brugte; `► udelad` tager et ud af dette projekts sessioner, `↺ gendan` bringer det tilbage. Fra: intet foreslås eller udelades |
| Komprimering: tærskel | 50 | Ved en rundes slut, fra denne andel (%) af kontekstvinduet, siger panelet, at det betaler sig at komprimere: headerens `▾` pulserer, en lyd og en toast én gang. 20 til 90 i trin på 5, eller fra; aldrig før konteksten er vokset 200k tokens over den seneste bund (se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)) |
| Komprimering: selv | til | Ved tærsklen kører moden selv `/compact` ved rundens slut i stedet for tippet; aldrig mens en subagent eller en workflow-kørsel arbejder. Det koster et resumékald, og detaljer går tabt |
| Komprimering: toast | til | Tippets toast, én gang pr. cyklus; ingen, mens moden komprimerer selv. Dens lyd er på lydsiden (`Komprimering`) |

### Globalt eller kun denne session

Hvad panelet sætter, og hvor længe det varer:

| Gemt | Hvad | Hvor |
|---|---|---|
| **Globalt**, hver session | indstillingerne ovenfor | Claude Codes brugerindstillinger (`pluginConfigs`) |
| | panelets sprog (`▾en`) | modens eget lager |
| | sessionens model (`▾Opus 5.5`), effort (`▾xhigh`) og advisor (`◆ ▾Fable`) | Claude Codes indstillinger: panelet kører `/model`, `/effort` og `/advisor`, som gemmer dem som standard for nye sessioner |
| | om færdige agenter (`f`) og loggen (`l`) vises | modens eget lager |
| | hvornår det seneste opdateringstjek kørte (én gang om dagen, se [Opdateringer](#opdateringer)) | modens eget lager |
| **Dette projekt** | vidensbasens læringstilstand og størrelsesgrænser | projektets politik, `AI/README.md`, som vidensbasesiden ændrer (med en backup under `AI/.kb/`); alle, der arbejder på projektet, deler den, når den er committet |
| | hvilken tilstand af vidensbasen moden selv har tjekket (Vidensbase: autotjek) | modens eget lager, efter projektmappe |
| | Tokendiætens måling, de værktøjer, du udelod eller beholdt | modens eget lager, efter projektmappe |
| **Kun denne session** | den model og effort, nye subagenter får (`agenter  model: ▾auto   effort: ▾auto`) | modens eget lager, efter session: et `/resume` henter dem tilbage, en ny session starter på `auto` |
| | en kørende subagent skiftet til en anden model | den agent, mens den kører |
| | den effort, der sendes med en besked til en subagent | den agents næste anmodninger |
| | komprimeringens indstillinger, hvor `Denne session` gælder på kontekstsiden (standard) | sessionens optegnelse: et `/resume` henter dem tilbage; en ny session starter med en kopi af de globale |
| | de workflow-kørsler, der er åbnet eller foldet, den viste visning (træ, en hjælp, en side) | til sessionen slutter |

## Opdateringer

Claude Code opdaterer plugins fra en marketplace kun, hvor den marketplace har automatisk opdatering slået til, og for andre marketplaces end de officielle er den slået fra. Derfor tjekker moden selv:

- **Hvornår:** én gang om dagen, når en interaktiv session starter; den holder aldrig opstarten tilbage.
- **Hvordan:**
  1. `claude plugin list --json` fortæller den den installerede version, og om den kom fra en marketplace. En kopi kørt fra en mappe (`--plugin-dir`) opdateres aldrig.
  2. Én anmodning læser versionen i repositoriets `plugin.json` på GitHub.
  3. Kun når den er højere, kører den `claude plugin update forge-agent-tree@<marketplace>`.
- **Bagefter:** en meddelelse siger, at den nye version er installeret; `/reload-plugins` eller en genstart indlæser den. Hvis opdateringen mislykkes, giver meddelelsen den kommando, der skal køres i hånden, og den version forsøges ikke igen.
- **Fra:** indstillingen Automatisk opdatering (indstillingssiden eller `/config`), eller en af disse sat: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privatliv:** hvad tjekket sender, og til hvem, står i [PRIVACY.md](../PRIVACY.md).

Claude Codes egen automatiske opdatering kan også slås til for denne marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → aktivér automatisk opdatering.

## Vidensbase

Claude Code indlæser et projekts instruktionsfil (`CLAUDE.md`, og hvad den importerer) i hver session og hver agent, den starter. Moden bringer fire skills, der holder den fil lille og aktuel:

- **`forge-kb-init`** sætter en lille kerne (`AGENTS.md`) op med et kort over emnefiler, som en opgave kun læser, når den har brug for dem, en politik og en læringsregel. Den stiller et par spørgsmål, foreslår filerne og skriver dem først, når du har godkendt. Den overskriver aldrig.
- **`forge-kb-check`** tjekker størrelse, gentagelser, forældet tekst, modsigelser og døde henvisninger og siger, om den skal lades være, ryddes op i eller deles op. Den læser kun.
- **`forge-kb-learn`** gemmer, hvad en session lærte, efter en streng barre og med belæg. Den skriver af sig selv og logger det, eller foreslår først, som projektets politik siger.
- **`forge-kb-optimize`** deler kernen, hvor det betaler sig: den anslår først, ud fra projektets egne seneste opgaver, hvad der forlader kernen, mod hvad opgaverne ville læse tilbage, og flytter teksten ord for ord kun, hvor balancen betaler sig. Den deler også de emnefiler op, der er over deres størrelsesgrænse, ét niveau og efter afsnit, rydder op i det, tjekket fandt, og går efter anmodning hver linje igennem. Den skriver først, når du har godkendt, med en backup.

Tryk på `t`, så `Vidensbase`. Siden viser, hvad hver session indlæser, det seneste tjeks dom og hvad der er ændret siden, med en knap til hver skill, og politikkens læringstilstand og størrelsesgrænser. Indtil vidensbasen er sat op, nummererer en blok `Kom i gang` i dens sted trinnene og markerer det, der skal tages. En kørsel er en almindelig runde i din session og koster tokens. Intet kører af sig selv, medmindre du slår en af to indstillinger til.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: vidensbasen, 1 minut 19 sekunder"></a></p>

**Vidensbasen** (1:19). Init spørger og foreslår, et tjek afgiver sin dom, arbejdet udbygger den, og optimereren planlægger en opdeling.

Alt om den, fra den første opsætning til dommene, står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md).

## Tokendiæt

Hver anmodning bærer sessionens værktøjer, listen over de værktøjer, den kan indlæse efter behov, MCP-serverernes instruktioner og skillsenes liste, uanset om arbejdet bruger dem eller ej. Tokendiæten måler, ud fra projektets egne sessioner på din maskine, hvad hver anmodning bærer, som projektet aldrig bruger, i tokens pr. anmodning og som en uges omkostning.

- **Værktøjer og MCP-servere**, som ingen session brugte i mindst 10 sessioner over to uger, foreslås: `► udelad` tager et ud af dette projekts sessioner, `✕ behold` stopper forslaget, `↺ gendan` bringer et tilbage. En kørende samtale beholder sine værktøjer til sin næste komprimering, så dens cache holder.
- **Løkketegnet:** `↻3` ved siden af en agent, når den samme fejl kom igen tre gange i dens seneste kald. Det holder kun øje.
- **Intet modelkald, ingen tokens, ingen fil skrevet.** Arbejdsfladen, dine egne værktøjer og nettet foreslås aldrig.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokendiæten, 1 minut 34 sekunder"></a></p>

**Tokendiæten** (1:34). Det, som hver anmodning bærer, men projektet aldrig bruger: udelades med et tryk og gives tilbage lige så let.

Tryk på `t`, så `Tokendiæt`. Alt om den står i [TOKEN_DIET.md](TOKEN_DIET.da.md).

## Komprimering ved en tærskel

Hver anmodning læser hele samtalen fra prompt-cachen. På et vindue på 1M kan en samtale vokse til hundredtusinder af tokens, før Claude Code selv komprimerer den (nær vinduets grænse eller efter omkring en times inaktivitet), og hver anmodning betaler for det hele. En komprimering efterlader i stedet et resumé, så anmodningerne efter den bærer mindre.

- **Selv som standard:** ved en rundes slut, hvor konteksten har nået tærsklen (50% som standard), kører moden selv `/compact`, uden lyd eller toast; loggen noterer det.
- **Et tip, med en kontakt:** med `Selv` slået fra pulserer headerens `▾` i stedet, kontekstens side siger, hvad det sparer en anmodning at komprimere nu, og en lyd og en toast kommer én gang. Du bestemmer: sidens række `Kontekst` komprimerer efter en bekræftelse.
- **Kun hvor det betaler sig:** aldrig før konteksten er vokset 200k tokens over den seneste bund (det, en anmodning bar lige efter den seneste komprimering), aldrig over 90% (Claude Codes egen kommer først), ikke mens en subagent eller en workflow-kørsel arbejder, og ikke inden for 10 minutter efter den seneste komprimering. På et vindue på 200k holder det næsten aldrig, og dér er Claude Codes egen komprimering nok.
- **Globalt eller denne session:** indstillingerne er denne sessions egne (standard) eller de globale indstillinger (`/config`). En session starter med begge ens og beholder dem gennem et `/resume`. En ændring foretaget på siden bliver i denne session; for at ændre dem for nye sessioner skal du vælge `Global` først eller sætte dem i `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: kontekstsiden, 1 minut 4 sekunder"></a></p>

**Kontekstsiden** (1:04). Hvor langt samtalen er nået, en komprimering ved tærsklen i slutningen af en runde, eller blot et tip.

En komprimering koster et resumékald, og detaljer går tabt: Claude læser måske filer igen. Tryk på `t`, så `Kontekst`. Alt om den står i [CONTEXT.md](CONTEXT.da.md); hvordan vi prissatte den på rigtige udskrifter, i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#komprimering-ved-en-tærskel).

## Tokenoptimering

Vi arbejder på måder at bruge færre tokens på uden at få dårligere svar.

- **Optimering af vidensbasen** holder det, hver session indlæser, lille: en kerne og emnefiler, der kun læses, når en opgave har brug for dem. Opsætningen, tjekket, læringen og optimereren følger med moden (se [Vidensbase](#vidensbase)); metoden virker også i hånden.
- **Tokendiæt** måler, hvad hver anmodning bærer, som et projekt aldrig bruger, og udelader de ubrugte værktøjer ved et tryk (se [Tokendiæt](#tokendiæt)).
- **Komprimering ved en tærskel** komprimerer samtalen, så snart det betaler sig at komprimere (slået til som standard), eller, med kontakten slået fra, siger, hvornår det betaler sig (se [Komprimering ved en tærskel](#komprimering-ved-en-tærskel)).
- **Delegeringshints** er stadig på forskningsstadiet. Når en opgave kan deles, ville modellen give dele af den videre til subagenter, hver på en model og et effort-niveau, der passer til delen.

Vi dokumenterer det åbent: metoden, målingerne, omkostningerne og fejlene står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md).

## Udvikling

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Filer:
- `hooks/register.tsx`: hooks.
- `hooks/model.ts`: tilstandsændringer som rene funktioner.
- `hooks/layout.ts`: panelet som rækker tilpasset dets kolonner og rækker.
- `hooks/format.ts`: navne, tal og bredder; tider på panelets sprog.
- `hooks/words.ts` og `hooks/langs-*.ts`: panelets ord på hvert af dets 24 sprog.
- `hooks/update.ts`: det daglige opdateringstjek, som rene beslutninger.
- `hooks/kb/`: vidensbasens beslutninger som rene funktioner, delt af skillsenes scripts og panelet.
- `scripts/`: skillsenes Node-indgang (Node 22.18 eller nyere); den læser og skriver kun filer.
- `skills/forge-kb-*/`: vidensbase-skillsene.
- `types/index.d.ts`: `$.state`-kontrakten.

## Nøgleord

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

## Støt projektet

**Agent Tree // Forge** udvikles og vedligeholdes uafhængigt og stilles gratis til rådighed.

Hvis dette plugin sparer dig udviklingstid, hjælper din virksomhed eller gør din hverdag lettere, så overvej at give repositoriet en ⭐ på GitHub.

- ⭐ [Giv repositoriet en stjerne](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Del din feedback og dine erfaringer
- 🐛 [Meld fejl og foreslå forbedringer](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Anbefal pluginet til andre udviklere
- ☕ Overvej at sponsorere dets fortsatte udvikling

Selv en enkel GitHub-stjerne er en meningsfuld måde at sige tak på.

**Open source er gratis at bruge, men det er ikke gratis at skabe og vedligeholde.**

---

## Licens

Apache-2.0
