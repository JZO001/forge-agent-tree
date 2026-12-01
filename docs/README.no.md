# Agent Tree // Forge

**Se alt. Styr hver agent. Bruk færre tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installer)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installer)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installer)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#se-den-i-bruk)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#bruk)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#slik-oppfører-den-seg)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#se-den-i-bruk)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#bruk)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#kunnskapsbase)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokendiett)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Din kontrollsentral for Claude Code.*

Sanntidsovervåking · Interaktiv agentstyring · Innebygd i terminalen

**Agent Tree // Forge** er en mod (en plugin) for [Claude Code](https://claude.com/claude-code) som legger et levende sidepanel til terminalen. Panelet viser alt den gjeldende økten kjører som ett tre: hovedsamtalen, hver subagent og hver workflow-kjøring, og advisorens kall. Hver av dem kommer med modell, effort, status, verktøyet den bruker nå og kontekstbruk, under en topp som viser øktens kontekst, bruksgrenser og kostnad.

**Dette er det bra til**

**Se hvor tokenene dine blir av. Bruk så færre av dem.**

I en lang Claude Code-økt betaler hver forespørsel på nytt for alt den bærer: prosjektets instruksjoner, verktøylisten og hele samtalen. Agent Tree // Forge viser hvor pengene blir av, og kutter det som ikke trengs.

| Funksjon | Hva den sparte oss | Prisen |
|---|---|---|
| [Kunnskapsbase](#kunnskapsbase): en liten kjerne; resten leses bare av oppgaven som trenger det | **20% av kostnaden** over en uke med virkelig arbeid ($123 av $604) | skillenes kjøringer, når du starter dem |
| [Komprimering ved en terskel](#komprimering-ved-en-terskel): på et 1M-vindu komprimerer den av seg selv ved 50% | **15–18% av hovedsamtalenes kostnad** i en avspilling av virkelige utskrifter (en øvre grense) | et sammendragskall (for oss omtrent $0.41, fra 452k tokens til 17k) |
| [Tokendiett](#tokendiett): med et trykk utelater den det prosjektet aldri bruker | **omtrent 4.8k tokens fra hver forespørsel**, for oss omtrent $9 i uken | ingenting: den kaller ingen modell |

De tre kutter ulike deler av en forespørsel (instruksjonene, samtalen, verktøylisten), så de virker side om side, men andelene deres gjelder ulike helheter og kan ikke legges sammen. Tallene kommer fra vårt eget arbeid, og dine kan være annerledes: derfor regner kunnskapsbasens optimaliserer først ut, fra arbeidet i ditt eget prosjekt, om en oppdeling lønner seg. Hver måling er offentlig, med metode, kostnad og feil: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md).

**Se og styr**
- **Hva Claude gjør, i sanntid:** hver agent, subagent og workflow-kjøring i ett tre, med modell, effort, status og verktøyet den kjører nå.
- **Bruken med ett blikk:** kontekstvinduet, bruksgrensene på 5 timer og 7 dager med tidspunktene de nullstilles, den anslåtte kostnaden og advisorens kall.
- **Styring fra panelet:** bytt øktens modell, effort eller advisor, velg hva nye subagenter får, flytt en agent som kjører over på en annen modell, send en agent en melding, eller komprimer med et trykk.
- **En agent som står fast:** `↻3` ved siden av en agent når den samme feilen har kommet tilbake tre ganger, så du ser det før den brenner flere tokens.
- **Prosjektets instruksjoner holdes oppdatert:** skills som, ut fra selve arbeidet, setter opp, sjekker og utvider kunnskapsbasen Claude Code laster inn i hver økt.

**Hvor og med hva**
- Claude Code 2.1.328 eller nyere, i terminalgrensesnittet, på Windows, macOS eller Linux. Den bygger på Claude Codes mods-API, som er i tidlig tilgang og kan endre seg mellom utgivelser.
- Panelet legger seg ved siden av samtalen i fullskjermmodus når terminalen er bred nok (omtrent 110 kolonner); ellers åpner `/tree` det (se [Vises ikke panelet?](#vises-ikke-panelet-skriv-tree)).
- Grensesnittet snakker 24 språk. Det kommer i et sci-fi-utseende, Forge HUD, eller et klassisk, med valgfrie lyder og varsler.

Den følger med, og endrer ingenting med mindre du velger noe i panelet (heller ikke et verktøy som Tokendiett utelater, bare på ditt trykk). Den gjør ingen egne modellkall: skillene for kunnskapsbasen og `/compact` kjører i økten din når du trykker på dem, når modden komprimerer ved terskelen (på som standard; én bryter slår det av), eller, med en av to innstillinger som er av som standard, når modden starter en skill. Det eneste nettverkskallet er en daglig sjekk etter egen oppdatering, som du kan slå av (se [Oppdateringer](#oppdateringer) og [PRIVACY.md](../PRIVACY.md)).

---

## Innholdsfortegnelse

- [Hva er nytt?](#hva-er-nytt)
- [Se den i bruk](#se-den-i-bruk)
- [Installer](#installer)
  - [Vises ikke panelet? Skriv `/tree`](#vises-ikke-panelet-skriv-tree)
- [Slik oppfører den seg](#slik-oppfører-den-seg)
- [Utseende og lyd](#utseende-og-lyd)
- [Varsler på Windows](#varsler-på-windows)
- [Bruk](#bruk)
- [Innstillinger](#innstillinger)
  - [Globalt eller bare denne økten](#globalt-eller-bare-denne-økten)
- [Oppdateringer](#oppdateringer)
- [Kunnskapsbase](#kunnskapsbase)
- [Tokendiett](#tokendiett)
- [Komprimering ved en terskel](#komprimering-ved-en-terskel)
- [Tokenoptimalisering](#tokenoptimalisering)
- [Utvikle](#utvikle)
- [Nøkkelord](#nøkkelord)
- [Støtt prosjektet](#støtt-prosjektet)
- [Lisens](#lisens)

---

## Hva er nytt?

Hva som endret seg i hver versjon, den nyeste først, står i [RELEASE_NOTES.md](RELEASE_NOTES.no.md). Veiledningene til skillene for kunnskapsbasen, til Tokendiett og til kontekstsiden ligger også i [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md), [TOKEN_DIET.md](TOKEN_DIET.no.md), [CONTEXT.md](CONTEXT.no.md), og hvordan vi måler hva de sparer, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md).

## Se den i bruk

**Video.** En kort video, fortalt på engelsk, viser agenttreet i arbeid. Klikk på bildet for å se den på YouTube. Kunnskapsbasen, Tokendiett og kontekstsiden har hver sin video i sine egne avsnitt lenger ned.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: agenttreet, 1 minutt 24 sekunder"></a></p>

**Treet** (1:24). Hver agent i ett tre, overskriften, en agent som venter på godkjenning eller har kjørt seg fast på en feil, styring fra panelet, en workflow-kjøring.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD mens Claude jobber: toppen med modell, kontekst, grenser og advisor; agenttreet med en komet som løper ned linjene; loggen som skriver inn den nyeste raden"></p>

**Mens Claude jobber.** Toppen oppsummerer økten: modell og effort, hvor full konteksten er, bruksgrensene og advisoren. Under den er hver agent en rad med modell, verktøyet den bruker nå og kontekstbruk, og en komet løper ned treets linjer. En agent som stadig løper inn i samme feil får en gul `↻` og antallet (her utforskeren, `↻4 · samme feil 4×`). Loggen nederst skriver inn det som nettopp skjedde.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Et valgpanel som folder seg ut under toppen: øktens modell, den som brukes er lyst opp"><br><b>Valgpaneler.</b> En <code>▾</code> åpner et panel under toppen: øktens modell, effort eller advisor, eller hva nye subagenter får. Når du velger, kjøres den samme kommandoen som du ville skrevet (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), og toppen viser valget som ventende til det har trådt i kraft.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Meldingspanelet nederst i panelet: en effort-linje og en melding som skrives til en agent"><br><b>En melding til en agent.</b> <code>✎</code> på en agents rad åpner et meldingspanel nederst i panelet. En agent som kjører leser meldingen i sitt neste steg, og en som er ferdig gjenopptas med den, på den effort som er valgt over feltet.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="En workflow-kjøring som én rad med agentene under seg og en mannskapsstolpe over tilstandene deres"><br><b>Workflow-kjøringer.</b> En workflow-kjøring er én rad: navnet, agentene talt etter tilstand, tiden, og en mannskapsstolpe over tilstandene deres. Agentene som jobber, henger under den, og et trykk på raden viser dem alle.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Et tomt tre med en radar som sveiper ved siden av ordene Ingen subagenter ennå"><br><b>Et tomt tre.</b> Til den første subagenten starter, sveiper en radar ved siden av «Ingen subagenter ennå.» Toppen og loggen virker som vanlig.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Kunnskapsbase-siden: hva hver økt laster inn, siste sjekks dom, knappene til skillene og innstillingene; en rask sjekk venter på runden, kjører, og dommen går over til la den være"><br><b>Kunnskapsbase-siden.</b> <code>t</code>, deretter <code>Kunnskapsbase</code>: hva hver økt laster inn, siste sjekks dom og hva som er endret, med en knapp for hver skill. Her venter <code>► rask</code> til Claudes runde er slutt, kjører, og dommen går fra «rydd opp for hånd» til «la den være».</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokendiett: fire nye forslag på optimeringssiden, så siden dens; en server og et verktøy utelates, og verktøyet gjenopprettes"><br><b>Tokendiett.</b> <code>t</code>, deretter <code>Tokendiett</code>: hva hver forespørsel bærer som prosjektet aldri bruker. Her viser optimeringssiden <code>▲ 4 nye</code>; på siden utelates en MCP-server og et innebygd verktøy med <code>► utelat</code>, og verktøyet gjenopprettes med <code>↺ gjenopprett</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Oppstartsforløpet: tittelen skrives inn, systemene melder OK, så tegner panelet seg selv"><br><b>Oppstarten.</b> Første gang panelet åpnes, starter Forge HUD opp: tittelen skrives inn, systemene melder seg, så tegner panelet seg selv. Innstillingen Bevegelse, eller Claude Codes innstilling for redusert bevegelse, stanser dette og alle andre effekter.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installer

Fra en terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Inne i en økt:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Vises ikke panelet? Skriv `/tree`

Panelet åpner seg av seg selv bare når en økt starter, i Claude Codes fullskjermmodus, i en terminal som er omtrent 110 kolonner bred eller mer. Andre steder vises ingenting først, og det er som forventet:

- **Skriv `/tree` i ledeteksten.** Den åpner panelet: ved siden av samtalen i en bred fullskjermterminal, ellers innebygd over ledeteksten. `/tree close` lukker det, og `/tree` henter det tilbake.
- **Nettopp installert i en økt som kjører?** Kjør `/reload-plugins` eller start Claude Code på nytt først, så modden lastes.
- **Ingen `/tree`-kommando?** Hvis en annen plugin allerede bruker navnet, er moddens kommando `/forge-tree`.
- **Åpne ved start** (en innstilling, på som standard; `o` i panelet, eller `/config`) avgjør om det åpner seg av seg selv i det hele tatt.

## Slik oppfører den seg

Modden følger med. Den endrer noe bare når du velger det i panelet:
- øktens modell, effort eller advisor (den kjører `/model`, `/effort` eller `/advisor` for deg, som om du skrev dem);
- modellen og effort som nye subagenter får, for økten;
- en subagents modell mens den kjører, fra dens neste forespørsel;
- en melding du sender en agent fra panelet, og effort den sendes med;
- moddens egne innstillinger, på innstillingssiden (slik `/config` setter dem);
- en komprimering av samtalen, når du bekrefter den i panelet sitt (den kjører `/compact`, som om du skrev den; en runde som pågår, holder den tilbake til runden er slutt);
- en komprimering ved terskelen du har satt, med bryteren `Selv` på (på som standard; slått av kommer et tips i stedet; se [Komprimering ved en terskel](#komprimering-ved-en-terskel));
- en skill for kunnskapsbasen, fra `►` på siden dens (den kjører skillen, som om du skrev den);
- de to innstillingene i et prosjekts policy for kunnskapsbasen (`AI/README.md`): læringsmodusen og størrelsesgrensene, hver med en sikkerhetskopi først.

Bare tre innstillinger lar modden starte noe av seg selv: to en skill for kunnskapsbasen, begge av som standard (se [Kunnskapsbase](#kunnskapsbase)), og én en komprimering, på som standard (se [Komprimering ved en terskel](#komprimering-ved-en-terskel)). Alle andre hooks sender hendelsen sin videre uendret, og det gjør en feil i modden også.

## Utseende og lyd

Den kommer i et sci-fi-utseende, **Forge HUD**: en tittellinje med en statuslampe, merkede skinner mellom gruppene, LED-stolper, hovedøkten som en fiolett kjerne i treets rot, paneler i hjørneparenteser, en neonpalett og en marineblå plate på et mørkt tema. Og det beveger seg: en komet løper ned hver linje i treet, kjernen slår mens Claude jobber, nye loggrader skriver seg selv inn, en ny agents navn materialiserer seg, en som blir ferdig, blinker, en som feiler, glitcher, paneler folder seg ut, en skannelinje passerer, en radar sveiper et tomt tre, og panelet starter opp første gang det åpnes. Det klassiske utseendet er én innstilling unna, og innstillingen Bevegelse stanser alt sammen. Den kan også spille **sci-fi-lyder** for det som skjer: et advisor-kall, en agent som starter, blir ferdig, feiler eller venter, slutten på en runde, en rød alarm, konteksten som når komprimeringens terskel, panelet som starter opp. De er på som standard, bortsett fra advisor-kallet og en ny agents start; hver har sin egen bryter.

Den sender også **varsler** gjennom Claude Codes egen varslingskanal, så de når deg også borte fra terminalen: når en agent venter på deg, en agent eller en workflow-kjøring feiler, en workflow-kjøring blir ferdig, hovedsvaret på ledeteksten din er klart (ikke når du stoppet det med Esc, og ikke for en runde en bakgrunnsoppgave vekket), eller en rød alarm går. En type kommer høyst hvert 10. sekund (innstillingen Intervall på varslingssiden: av, 5, 10, 20, 30 eller 60 sekunder); det som kommer i mellomtiden, slås sammen i det neste. I Claude-skrivebordsappen vises et varsel bare hvis du ikke har kommet tilbake til økten innen 20 sekunder (eller intervallet, der det er kortere); en terminal viser det med en gang, slik varslingskanalen dens tillater. Der Claude Code ikke har noen kanal i terminalen (Windows Terminal, for eksempel), viser modden det selv som et Windows-varsel på Windows (se [Varsler på Windows](#varsler-på-windows)). De er på som standard, og hver har sin egen bryter; varslingssiden viser hva som ble av det siste.

## Varsler på Windows

Claude Code sender et varsel gjennom kanalen innstillingene dens nevner (`/config` → Notifications). Står den på `auto`, finner den kanalen ingenting i Windows Terminal, så av seg selv ville ingen varsler vises der. I så fall viser modden varslene selv:

- **Som et Windows-varsel**, gjennom Windows PowerShell, som følger med Windows 10 og 11 (ingen modul å installere). Windows lister det under **Windows PowerShell**, med tittelen `Agent Tree // Forge`.
- **Lydløst**, siden moddens egne lyder taler for det (med Lyd på).
- **Ett per type** i varslingssenteret: et nyere erstatter det eldre, så de hoper seg ikke opp.
- **Med en gang**: en terminal har ingen «bare når du er borte», så med standardbryterne gir slutten på hvert hovedsvar også ett. Hver hendelse kan slås av på varslingssiden (`o`, deretter `Varslingshendelser`).
- **Bare der Claude Code ikke har noen kanal**: aldri når du har slått av varsler i Claude Code, og heller ikke når du har valgt en kanal der, for eksempel terminalklokken.
- **Windows avgjør om banneret vises**: i Ikke forstyrr, eller med varsler slått av for Windows PowerShell, havner det bare i varslingssenteret.

Varslingssiden viser hva som ble av det siste under overskriften sin (`sist: ✓ sendt som Windows-varsel`, eller hvorfor ingenting ble vist), og `►` der sender en test av en hvilken som helst hendelse nå.

## Bruk

- I fullskjermmodus åpner panelet seg ved siden av samtalen når en økt starter, hvis terminalen er bred nok (omtrent 110 kolonner eller mer).
- Ellers, eller etter at du har lukket det, åpner du det med `/tree`. Lukk det med `/tree close`.
- Trykk `ctrl+x tab` for å fokusere panelet. Deretter:
  - `↑` / `↓` flytter mellom panelets knapper (en agents rad har to eller tre: raden, `✎`, og modellen til en agent som kjører).
  - `Enter` eller et klikk åpner en agents utskrift i hovedvisningen.
  - Raden `main` går tilbake til samtalen.
  - `f` viser eller skjuler ferdige agenter.
  - `l` viser eller skjuler loggen. Både `f` og `l` huskes til neste økter.
  - `o` åpner innstillingssiden: hver innstilling i modden, slått av og på eller steppet med et trykk (`på`/`av`, `− 5 +`), og språket. Valgene går inn i Claude Codes innstillinger, slik `/config` lagrer dem, for hver økt. Raden `Lydhendelser ▸` åpner lydsiden: hver lyd med `►` for å høre den nå og sin egen bryter. Raden `Varslingshendelser ▸` åpner varslingssiden: hvert varsel med `►` for å sende en test nå (en toast sier om den gikk ut, og gjennom hvilken kanal) og sin egen bryter.
  - `t` åpner optimeringssiden, en rad for hver måte å bruke færre tokens på. `Kunnskapsbase` åpner kunnskapsbase-siden (se [Kunnskapsbase](#kunnskapsbase)), og `Kontekst` kontekstens side: komprimer nå, og terskelen der panelet sier at det lønner seg å komprimere (se [Komprimering ved en terskel](#komprimering-ved-en-terskel)). En gul `▲` ved siden av `t` sier at en av dem trenger et blikk.
  - `h` åpner forklaringen; den sier også hvordan du lukker panelet (`/tree close`) og åpner det igjen (`/tree`). På en side (innstillinger, lyder, varsler, optimeringer, kunnskapsbase, kontekst) åpner `h` sidens egen hjelp, som forklarer hver rad og knapp.
  - En hjelp eller en side som er høyere enn panelet, blas i: `j` går en side ned, `k` en side opp, og raden `▲  ▼  9–16 / 34` over tasteraden gjør det samme. Ingenting utelates.
  - På sidene er det som kan trykkes, cyan: `►` kjører noe nå, `●` markerer verdien som brukes, og `○` en annen som et trykk velger.
- `▾Opus 5.5 · ▾xhigh` i andre rad: trykk på modellen eller effort for å velge en annen i et panel under toppen. Panelet kjører `/model` eller `/effort` for deg, så Claude Code lagrer også valget som standard for nye økter, slik det gjør når du skriver dem. Til det har trådt i kraft, viser raden det som ventende (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: trykk på den for å velge advisor (Fable, Opus, Sonnet) eller slå den av; panelet kjører `/advisor` for deg.
- `▾47%` i kontekstraden: trykk på den for å komprimere samtalen. Et panel under toppen sier hva komprimeringen leser og ber deg bekrefte (`► komprimer nå`); panelet kjører så `/compact` for deg. Mens Claude jobber, venter den til runden er slutt (`‖ i kø`), deretter står det `komprimerer` i raden. Der konteksten har nådd komprimeringens terskel, pulserer `▾` (se [Komprimering ved en terskel](#komprimering-ved-en-terskel)).
- `agenter  modell: ▾auto   effort: ▾auto`: hva nye subagenter får, bare denne økten. En modell som velges her, gjelder også der Claude ber om en annen (ikke for forks, gjenopptatte kjøringer eller workflow-agenter). En effort som velges her, følger med hver forespørsel fra subagentene som starter etterpå; agenter som allerede jobber, beholder sin. En `/resume` henter økens valg tilbake.
- `▾Haiku 5.5 · low` på raden til en subagent som kjører: trykk på modellen for å bytte den agenten til en annen fra dens neste forespørsel (`auto` gir den sin egen tilbake). En ny modell leser agentens kontekst på nytt til sin egen pris. Resten av raden åpner fortsatt agentens utskrift. Effort for en agent som kjører, kan ikke byttes: Claude Code beholder nivået kjøringen startet med.
- `✎` på en agents rad: skriv en melding til den agenten. Et innrammet panel åpnes nederst i panelet, med effort å sende den med (`auto` beholder agentens egen), og under det et felt på tre linjer som ruller (`↑` / `↓` flytter i det); `Enter` sender, `Shift+Enter` begynner en ny linje, `×` lukker. En agent som kjører, leser den i sin neste forespørsel; en som er ferdig, gjenopptas med den. Loggen noterer hver melding som er sendt; en som ikke ble levert, holder panelet åpent og sier hvorfor. Det du skrev, beholdes mens panelet er lukket.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` er en workflow-kjøring: én rad for hele kjøringen, med navnet, når den startet (der det er plass), hvor mange agenter den startet og hvordan de står, og tiden dens. Under den er agentene som jobber, venter eller har feilet; de ferdige telles bare. Trykk på raden for å vise alle agentene dens, og igjen for å folde dem sammen (`f` viser hver kjørings). Workflow-skriptets beskrivelse står på linjen under. Loggen noterer når en kjøring starter og hvordan den ender, ikke hver av agentene dens. En kjørings agenter tar ingen melding og ingen modellbytte: i en test nådde en melding til en av dem ikke workflowen, men startet en ny kjøring av den agenten etterpå.
- `+ n til` nederst i treet, der panelet ikke kan romme hver agent: trykk på det for å bla gjennom hele treet, en rad per agent, mens toppen og tastene blir stående. `▲` og `▼` blar en side (hver side beholder den siste raden fra den forrige), `×` går tilbake. Når alt passer igjen (et høyere panel, agenter som blir ferdige), går panelet tilbake av seg selv.
- `▾en` på slutten av øverste rad er panelets språk. Trykk på det (et klikk, eller `ctrl+x tab`, pilene og `Enter`) og velg ett av 24 i panelet som åpnes under toppen: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Valget huskes for hver økt. Til du velger, følger panelet Claude Codes `language`-innstilling, deretter systemets visningsspråk, ellers engelsk.

| Tegn | Betydning |
|---|---|
| `⠹` | kjører (spinneren tegnes i modellens farge) |
| `✓` | ferdig (grønn) |
| `✗` | feilet |
| `■` | stoppet (gul) |
| `◌` | starter (i modellens farge) |
| `‖` | venter |
| `○` | inaktiv (i modellens farge) |
| `◆` | advisor-kall (et verktøy på serveren; Claude avgjør når den kalles). Rett under kontekstraden viser advisorens blokk modellen, hvor mange kall hovedøkten og agentene gjorde, det siste kallet (hvem, hvor lenge siden, hvor lenge det varte) og kallenes gjennomsnittlige lengde |
| `◆2` | ved siden av en agent: den spurte advisoren to ganger |
| `ctx` | andel av kontekstvinduet som vær, token-weathers skala: ☀ <25 % gul, ☁ <50 % cyan, ☂ <75 % blå, ☇ <90 % magenta, ↯ 90 %+ rød |
| `643.6k / 1M` | kontekstraden: tokens i bruk over vinduet, slik token-weather-båndet skriver dem |
| `▾47%` | kontekstens andel; trykk på den for å komprimere samtalen (kjører `/compact` når du bekrefter); den pulserer der det lønner seg å komprimere (komprimeringens tips) |
| `‖ i kø` / `komprimerer` | en komprimering du ba om, som venter til runden er slutt, så kjører; en skill for kunnskapsbasen viser `‖ i kø`, deretter en spinner, på samme måte |
| `▲ +23.7k` / `▼` | hvordan konteksten vokste eller krympet i den siste hovedrunden (en komprimering krymper den) |
| `~` | kontekstandelen er et lokalt anslag: rett etter en start, en `/resume`, en `/clear` eller en komprimering, til det første svaret måler den |
| `≈$` | anslått kostnad på klientsiden, ikke regningen |
| `økt` / `alle` | planens bruk, en rad per vindu (øktens 5 timer; ukens, som teller bruken av hver modell): en stolpe og andelen brukt (grønn, gul fra 60 %, rød fra 90 %; begge er innstillinger), så når den nullstilles, lokal tid (en annen dag med navnet sitt: `fredag 18:12`) og hvor lenge til (`nullstilles 16:24 · om 2t12min`). Smale paneler kaller dem `5t` og `7d`. Radene vises når et svar har rapportert grensene, og bare på et abonnement; fra en øktstart vises de sist kjente, merket `~` (vinduer som allerede er nullstilt, utelatt), til et svar bekrefter dem. En /resume eller /clear beholder dem: de tilhører kontoen, ikke økten |
| `▾en` | panelets språk; trykk på det for å velge ett av 24 |
| `▾Opus 5.5` / `▾xhigh` | øktens modell og effort; trykk for å endre dem (kjører `/model` / `/effort`) |
| `→ Sonnet` | en modell eller effort panelet ba om, til den har trådt i kraft |
| `◆ ▾Fable 5.2` | advisoren; trykk for å endre den eller slå den av (kjører `/advisor`) |
| `agenter ▾auto` | hva nye subagenter får, denne økten: modell og effort |
| `▾Haiku 5.5` | på raden til en agent som kjører: bytt modellen dens fra dens neste forespørsel |
| `▾→Sonnet` | et bytte for en agent som kjører, til en forespørsel har gått med det |
| `✎` | ved siden av en agents modell: send den en melding (en som er ferdig, gjenopptas) |
| `▣` | en workflow-kjøring, agentene dens under den, i treets linjefarge (rød når den feilet); trykk for å vise alle agentene dens |
| `× 6  4✓ 1⠹ 1✗` | en workflow-kjørings agenter: hvor mange den startet, så hvor mange som er ferdige (grønn), jobber (modellens farge), feilet (rød); ventende `‖` og stoppede `■` i gult |
| `▲  ▼  9–16 / 34  ×` | hele treet en side om gangen, etter et trykk på `+ n til`: bla, hvilke rader som vises av hvor mange, tilbake |
| `▲  ▼  9–16 / 34` | en hjelp eller en side som er høyere enn panelet; `j` og `k` blar også |
| `►` | på en side: kjører noe nå (en skill, en lyd, et testvarsel, en komprimering) |
| `●` / `○` | på en side: verdien som brukes / en annen, som et trykk velger |
| `▲` ved siden av `t` | en av optimeringssidene trenger et blikk: kunnskapsbasen (en størrelsesgrense overskredet, en dom som krever arbeid, en komprimering å lære av), Tokendiett (nye forslag) eller konteksten (komprimeringens tips) |
| `↻3` ved siden av en agent | den samme feilen kom tilbake 3 ganger i de siste kallene dens (Tokendietts løkketegn; det følger bare med) |
| `· high` | effort, ved siden av øktens og hver agents modell: low, med, high, xhigh, max (smalt panel: lo, md, hi, xh, mx) |

## Innstillinger

De settes på panelets innstillingsside (`o`) eller fra `/config`; begge lagrer dem på samme måte. De er **globale**: Claude Code beholder dem i brukerinnstillingene dine (`~/.claude/settings.json`, under `pluginConfigs`), for hver økt og hvert prosjekt. En kopi som kjøres med `--plugin-dir`, har sine egne (`forge-agent-tree@inline`), atskilt fra en installert.

| Innstilling | Standard | |
|---|---|---|
| Åpne ved start | på | Åpne panelet når en interaktiv økt starter |
| Forge HUD | på | Sci-fi-utseendet; av: det klassiske utseendet. På et lyst eller ANSI-tema beholder det Claude Codes navngitte farger og tegner ingen plate |
| Bevegelse | på | Spinneren mens Claude jobber; et lys som løper langs stolper på tre celler eller mer, og en puls ned hver linje i treet, også i hvile. Claude Codes innstilling for redusert bevegelse slår den også av |
| Bredde | 56 | Kolonner det forankrede panelet ber om; en bredde dratt for hånd vinner |
| Loggrader | 5 | Hvor mange loggrader panelet viser (0 til 20; den smale visningen høyst én); 0 skjuler loggen |
| Grenser: gul fra | 60 | Andelen (%) fra der øktstolpen eller stolpen for alle modeller blir gul, og HUDens lampe viser OBS |
| Grenser: rød fra | 90 | Andelen (%) fra der den blir rød, og lampen viser KRITISK; over den gule |
| Lyd | på | Hver lyd i panelet samtidig; hver hendelse har sin egen bryter på lydsiden: agent ferdig, agent feilet, agent venter, runde ferdig, rød alarm, komprimering og oppstart er på, advisor-kall og agent startet er av. macOS spiller dem selv, Windows gjennom PowerShell, Linux gjennom `paplay` eller `aplay` |
| Varsler | på | Hvert varsel samtidig, gjennom Claude Codes varslingskanal (`/config`); hver hendelse har sin egen bryter på varslingssiden, alle på: agent venter, feil, workflow ferdig, runde ferdig, rød alarm; og Intervall der, 10 sekunder som standard, er hvor ofte en type høyst kommer. Teksten nevner agenten, workflow-kjøringen eller begynnelsen av ledeteksten din. På Windows, der Claude Code ikke har noen kanal i terminalen, viser modden det som et Windows-varsel gjennom PowerShell (se [Varsler på Windows](#varsler-på-windows)) |
| Linje over ledeteksten | på | Mens panelet er lukket, leses en linje over ledeteksten som token-weathers, med panelets egen kontekststolpe der token-weather tegner diagrammet sitt, og agentene som jobber etter den: `☁ Skyet  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k forrige runde  ⠹ 2 kjører · 1 venter`. Der token-weathers egen linje også er der, beholder denne bare agentene som jobber |
| Automatisk oppdatering | på | En gang om dagen sjekker en kopi installert fra marketplace GitHub for en nyere versjon og installerer den (se [Oppdateringer](#oppdateringer)) |
| Kunnskapsbase: sjekk med | script | Hvordan sjekken av kunnskapsbasen teller når siden dens starter den: `script` (Node; nøyaktig, færre tokens) eller `model` (uten Node; flere tokens, mindre nøyaktig). `off` viser ingen levende tall på siden, bare den siste rapportens, og ingen automatikk (se [Kunnskapsbase](#kunnskapsbase)) |
| Kunnskapsbase: automatikk | på | Teller tallene på kunnskapsbase-siden på nytt ved en start, etter en runde som endret en fil i kunnskapsbasen, og på tidtakeren sin; problemer setter en gul `▲` ved siden av `t`. Den leser bare filer og koster ingen tokens |
| Kunnskapsbase: tidtaker | 10 | Med automatikken på teller den også hvert så mange minutter (0, 5, 10 eller 30), så en endring gjort i en annen editor også vises |
| Kunnskapsbase: sjekk av seg selv | av | Med automatikken på starter modden ved nye problemer den raske sjekken av seg selv, en gang for hver tilstand i kunnskapsbasen, når Claude er ledig. Det koster tokens |
| Kunnskapsbase: lær etter en komprimering | av | Etter at samtalen er komprimert, starter modden læringen av seg selv ved slutten av runden, en gang per komprimering. Det koster tokens |
| Tokendiett | på | Måler hva hver forespørsel bærer som dette prosjektet aldri bruker, fra prosjektets lokale utskrifter; ingen tokens (se [Tokendiett](#tokendiett)) |
| Tokendiett: løkketegn | på | `↻n` ved siden av en agent når den samme feilen kom tilbake n ganger i de siste 40 kallene dens; det følger bare med |
| Tokendiett: utelat verktøy | på | Foreslår verktøyene og MCP-serverne prosjektet aldri har brukt; `► utelat` tar ett ut av dette prosjektets økter, `↺ gjenopprett` henter det tilbake. Av: ingenting foreslås eller utelates |
| Komprimering: terskel | 50 | Ved slutten av en runde, fra denne andelen (%) av kontekstvinduet, sier panelet at det lønner seg å komprimere: `▾` i toppen pulserer, en lyd og en toast én gang. 20 til 90 i trinn på 5, eller av; aldri før konteksten har vokst 200k tokens over den siste bunnen (se [Komprimering ved en terskel](#komprimering-ved-en-terskel)) |
| Komprimering: selv | på | Ved terskelen kjører modden `/compact` selv ved slutten av runden, i stedet for tipset; aldri mens en subagent eller en workflow-kjøring jobber. Det koster et sammendragskall, og detaljer går tapt |
| Komprimering: toast | på | Tipsets toast, én gang per syklus; ingen mens modden komprimerer selv. Lyden står på lydsiden (`Komprimering`) |

### Globalt eller bare denne økten

Hva panelet setter, og hvor lenge det varer:

| Beholdes | Hva | Hvor |
|---|---|---|
| **Globalt**, hver økt | innstillingene ovenfor | Claude Codes brukerinnstillinger (`pluginConfigs`) |
| | panelets språk (`▾en`) | moddens eget lager |
| | øktens modell (`▾Opus 5.5`), effort (`▾xhigh`) og advisor (`◆ ▾Fable`) | Claude Codes innstillinger: panelet kjører `/model`, `/effort` og `/advisor`, som lagrer dem som standard for nye økter |
| | om ferdige agenter (`f`) og loggen (`l`) vises | moddens eget lager |
| | når den siste oppdateringssjekken kjørte (en gang om dagen, se [Oppdateringer](#oppdateringer)) | moddens eget lager |
| **Dette prosjektet** | kunnskapsbasens læringsmodus og størrelsesgrenser | prosjektets policy, `AI/README.md`, som kunnskapsbase-siden endrer (med en sikkerhetskopi under `AI/.kb/`); alle som jobber på prosjektet deler den når den er committet |
| | hvilken tilstand i kunnskapsbasen modden har sjekket av seg selv (Kunnskapsbase: sjekk av seg selv) | moddens eget lager, per prosjektmappe |
| | Tokendietts måling, verktøyene du utelot eller beholdt | moddens eget lager, per prosjektmappe |
| **Bare denne økten** | modellen og effort nye subagenter får (`agenter  modell: ▾auto   effort: ▾auto`) | moddens eget lager, per økt: en `/resume` henter dem tilbake, en ny økt starter på `auto` |
| | en subagent som kjører, byttet til en annen modell | den agenten, mens den kjører |
| | effort som sendes med en melding til en subagent | den agentens neste forespørsler |
| | komprimeringens innstillinger, der `Denne økten` gjelder på kontekstsiden (standard) | øktens registrering: en `/resume` henter dem tilbake; en ny økt starter med en kopi av de globale |
| | workflow-kjøringene som er åpnet eller foldet, visningen som vises (tre, en hjelp, en side) | til økten er slutt |

## Oppdateringer

Claude Code oppdaterer plugins fra en marketplace bare der den marketplacen har automatisk oppdatering på, og for andre marketplaces enn de offisielle er den av. Derfor sjekker modden selv:

- **Når:** en gang om dagen, når en interaktiv økt starter; den holder aldri opp starten.
- **Hvordan:**
  1. `claude plugin list --json` forteller den den installerte versjonen, og om den kom fra en marketplace. En kopi som kjøres fra en mappe (`--plugin-dir`), oppdateres aldri.
  2. En forespørsel leser versjonen i repositoriets `plugin.json` på GitHub.
  3. Bare når den er høyere, kjører den `claude plugin update forge-agent-tree@<marketplace>`.
- **Etterpå:** et varsel sier at den nye versjonen er installert; `/reload-plugins` eller en omstart laster den. Hvis oppdateringen feiler, oppgir varselet kommandoen å kjøre for hånd, og den versjonen prøves ikke igjen.
- **Av:** innstillingen Automatisk oppdatering (innstillingssiden, eller `/config`), eller at noen av disse er satt: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Personvern:** hva sjekken sender og til hvem, står i [PRIVACY.md](../PRIVACY.md).

Claude Codes egen automatiske oppdatering kan også slås på for denne marketplacen: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Kunnskapsbase

Claude Code laster et prosjekts instruksjonsfil (`CLAUDE.md`, og det den importerer) inn i hver økt og hver agent den starter. Modden har fire skills som holder den filen liten og oppdatert:

- **`forge-kb-init`** setter opp en liten kjerne (`AGENTS.md`) med et kart over emnefiler, som en oppgave leser bare når den trenger dem, en policy og en læringsregel. Den stiller noen spørsmål, foreslår filene og skriver dem først etter at du godkjenner. Den overskriver aldri.
- **`forge-kb-check`** sjekker størrelse, gjentakelser, utdatert tekst, motsigelser og døde henvisninger, og sier om du bør la den være, rydde opp i den eller dele den opp. Den leser bare.
- **`forge-kb-learn`** beholder det en økt lærte, etter en streng terskel og med belegg. Den skriver av seg selv og logger det, eller foreslår først, slik prosjektets policy sier.
- **`forge-kb-optimize`** deler kjernen der det lønner seg: den anslår først, ut fra prosjektets egne nylige oppgaver, hva som forlater kjernen mot hva oppgavene ville lest tilbake, og flytter teksten ord for ord bare der balansen lønner seg. Den deler også opp emnefilene som er over sin størrelsesgrense, ett nivå og etter avsnitt, rydder i det sjekken fant, og går på forespørsel gjennom hver linje. Den skriver først etter at du godkjenner, med en sikkerhetskopi.

Trykk `t`, deretter `Kunnskapsbase`. Siden viser hva hver økt laster inn, siste sjekks dom og hva som er endret siden, med en knapp for hver skill, og policyens læringsmodus og størrelsesgrenser. Til kunnskapsbasen er satt opp, nummererer en blokk `Kom i gang` i stedet trinnene og markerer det du skal ta. En kjøring er en vanlig runde i økten din og koster tokens. Ingenting kjører av seg selv med mindre du slår på en av to innstillinger.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: kunnskapsbasen, 1 minutt 19 sekunder"></a></p>

**Kunnskapsbasen** (1:19). Init spør og foreslår, en sjekk gir sin dom, arbeidet bygger den ut, og optimalisereren planlegger en oppdeling.

Alt om den, fra første oppsett til dommene, står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md).

## Tokendiett

Hver forespørsel bærer øktens verktøy, lista over verktøyene den kan laste ved behov, MCP-serverenes instruksjoner og lista over skills, enten arbeidet bruker dem eller ikke. Tokendiett måler, fra prosjektets egne økter på maskinen din, hva hver forespørsel bærer som prosjektet aldri bruker, i tokens per forespørsel og som en ukes kostnad.

- **Verktøy og MCP-servere** som ingen økt har brukt i minst 10 økter over to uker, foreslås: `► utelat` tar ett ut av dette prosjektets økter, `✕ behold` stopper forslaget, `↺ gjenopprett` henter ett tilbake. En samtale som pågår, beholder verktøyene sine til neste komprimering, så cachen holder.
- **Løkketegnet:** `↻3` ved siden av en agent når den samme feilen kom tilbake tre ganger i de siste kallene dens. Det følger bare med.
- **Ingen modellkall, ingen tokens, ingen fil skrevet.** Arbeidsflaten, dine egne verktøy og nettet foreslås aldri.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokendietten, 1 minutt 34 sekunder"></a></p>

**Tokendietten** (1:34). Det hver forespørsel bærer, men prosjektet aldri bruker: utelates med ett trykk og gis tilbake like enkelt.

Trykk `t`, deretter `Tokendiett`. Alt om den står i [TOKEN_DIET.md](TOKEN_DIET.no.md).

## Komprimering ved en terskel

Hver forespørsel leser hele samtalen fra prompt-cachen. På et vindu på 1M kan en samtale vokse til hundretusenvis av tokens før Claude Code komprimerer den selv (nær vinduets grense, eller etter omtrent en time uten aktivitet), og hver forespørsel betaler for alt sammen. En komprimering etterlater et sammendrag i stedet, så forespørslene etter den bærer mindre.

- **Selv som standard:** ved slutten av en runde, der konteksten har nådd terskelen (50% som standard), kjører modden `/compact` selv, uten lyd eller toast; loggen noterer det.
- **Et tips, med en bryter:** med `Selv` av pulserer `▾` i toppen i stedet, kontekstens side sier hva det sparer en forespørsel å komprimere nå, og en lyd og en toast kommer én gang. Du bestemmer: sidens rad `Kontekst` komprimerer etter en bekreftelse.
- **Bare der det lønner seg:** aldri før konteksten har vokst 200k tokens over den siste bunnen (det en forespørsel bar rett etter den siste komprimeringen), aldri over 90% (Claude Codes egen kommer først), ikke mens en subagent eller en workflow-kjøring jobber, og ikke innen 10 minutter etter den siste komprimeringen. På et vindu på 200k holder dette nesten aldri, og der er Claude Codes egen komprimering nok.
- **Globalt eller denne økten:** innstillingene er denne øktens egne (standard), eller de globale innstillingene (`/config`). En økt starter med begge like og beholder dem gjennom en `/resume`. En endring gjort på siden blir i denne økten; for å endre dem for nye økter, velg `Global` først, eller still dem inn i `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: kontekstsiden, 1 minutt 4 sekunder"></a></p>

**Kontekstsiden** (1:04). Hvor langt samtalen har kommet, en komprimering ved terskelen på slutten av en runde, eller bare et tips.

En komprimering koster et sammendragskall, og detaljer går tapt: Claude kan lese filer på nytt. Trykk `t`, deretter `Kontekst`. Alt om den står i [CONTEXT.md](CONTEXT.no.md); hvordan vi priset den på virkelige utskrifter, i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#komprimering-ved-en-terskel).

## Tokenoptimalisering

Vi arbeider med måter å bruke færre tokens på uten å få dårligere svar.

- **Optimalisering av kunnskapsbasen** holder det hver økt laster inn, lite: en kjerne, og emnefiler som leses bare når en oppgave trenger dem. Oppsettet, sjekken, læringen og optimalisereren følger med modden (se [Kunnskapsbase](#kunnskapsbase)); metoden virker også for hånd.
- **Tokendiett** måler hva hver forespørsel bærer som et prosjekt aldri bruker, og utelater de ubrukte verktøyene med et trykk (se [Tokendiett](#tokendiett)).
- **Komprimering ved en terskel** komprimerer samtalen så snart det lønner seg å komprimere (på som standard), eller, med den bryteren av, sier når det lønner seg (se [Komprimering ved en terskel](#komprimering-ved-en-terskel)).
- **Delegeringshint** er fortsatt på forskningsstadiet. Når en oppgave kan deles opp, ville modellen gi deler av den til subagenter, hver på en modell og et effort-nivå som passer delen.

Vi dokumenterer det åpent: metoden, målingene, kostnadene og feilene står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md).

## Utvikle

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Filer:
- `hooks/register.tsx`: hookene.
- `hooks/model.ts`: tilstandsendringer som rene funksjoner.
- `hooks/layout.ts`: panelet som rader tilpasset kolonnene og radene.
- `hooks/format.ts`: navn, tall og bredder; tider i panelets språk.
- `hooks/words.ts` og `hooks/langs-*.ts`: panelets ord på hvert av de 24 språkene.
- `hooks/update.ts`: den daglige oppdateringssjekken, som rene beslutninger.
- `hooks/kb/`: kunnskapsbasens beslutninger som rene funksjoner, delt av skillenes skript og panelet.
- `scripts/`: skillenes Node-inngang (Node 22.18 eller nyere); den leser og skriver bare filer.
- `skills/forge-kb-*/`: skillene for kunnskapsbasen.
- `types/index.d.ts`: `$.state`-kontrakten.

## Nøkkelord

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

## Støtt prosjektet

**Agent Tree // Forge** utvikles og vedlikeholdes uavhengig og tilbys gratis.

Hvis denne pluginen sparer deg for utviklingstid, hjelper virksomheten din eller gjør hverdagsarbeidet ditt lettere, kan du vurdere å gi repositoriet en ⭐ på GitHub.

- ⭐ [Gi repositoriet en stjerne](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Del tilbakemeldinger og erfaringer
- 🐛 [Meld fra om feil og foreslå forbedringer](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Anbefal pluginen til andre utviklere
- ☕ Vurder å sponse den videre utviklingen

Selv en enkel GitHub-stjerne er en meningsfull måte å si takk på.

**Åpen kildekode er gratis å bruke, men ikke gratis å lage og vedlikeholde.**

---

## Lisens

Apache-2.0
