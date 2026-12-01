# Tokendiett

> **Nytt i 0.2.0.** En side i panelet som måler hva hver forespørsel i et prosjekt bærer uten å bruke det, tilbyr å utelate verktøyene prosjektet aldri bruker, og markerer en agent som stadig løper inn i samme feil. Den leser bare filer på maskinen din, kaller ingen modell og koster ingen tokens. Den endrer noe bare når du trykker på en knapp på siden dens. Delene som ikke er bygd ennå, står oppført under [Hva den ikke gjør ennå](#hva-den-ikke-gjør-ennå).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokendietten, 1 minutt 34 sekunder"></a><br>En video på 1:34, fortalt på engelsk.</p>

Hver forespørsel Claude Code sender, bærer mer enn samtalen din: beskrivelsene av verktøyene, lista over verktøyene den kan laste ved behov, MCP-serverenes instruksjoner, lista over skills. Mesteparten er der i tilfelle den trengs. I et gitt prosjekt trengs mye av den aldri.

Tokendiett ser på hva et prosjekts økter faktisk brukte, sammenligner det med det hver forespørsel bærer, og viser forskjellen, i tokens per forespørsel og som en ukes kostnad. Der belegget er sterkt, tilbyr den å utelate et verktøy eller en MCP-server fra prosjektets økter.

Hvordan vi målte det, og hvilke andre måter å spare tokens på vi prøvde, står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#tokendiett).

## Innhold

- [Hvor tokenene går](#hvor-tokenene-går)
- [Kom i gang](#kom-i-gang)
- [Verktøy](#verktøy)
  - [Målingen](#målingen)
  - [Når et verktøy foreslås](#når-et-verktøy-foreslås)
  - [Utelat, behold, gjenopprett](#utelat-behold-gjenopprett)
  - [Hvis et utelatt verktøy likevel trengs](#hvis-et-utelatt-verktøy-likevel-trengs)
- [Løkketegnet](#løkketegnet)
- [Innstillingene](#innstillingene)
- [Fordeler og ulemper](#fordeler-og-ulemper)
- [Panelets side](#panelets-side)
- [Regelbelegg](#regelbelegg)
- [Sikkerhet](#sikkerhet)
- [Kostnad og data](#kostnad-og-data)
- [Et eksempel](#et-eksempel)
- [Hva den ikke gjør ennå](#hva-den-ikke-gjør-ennå)

## Hvor tokenene går

- **Hver forespørsel bærer øktens verktøy.** Et innebygd verktøys beskrivelse, eller for et verktøy som lastes ved behov, en linje i lista over slike verktøy; det samme for hver MCP-servers verktøy; MCP-serverenes instruksjoner; lista over skills; beskrivelsene av de egendefinerte agentene.
- **Prompt-cachen gjør dette billig, ikke gratis.** Etter økens første forespørsel leses disse delene fra cachen til en brøkdel av inngangsprisen. De betales likevel for i hver forespørsel, og skrives til cachen på nytt hver gang en økt eller en agent starter, eller cachen utløper. Hver subagent bærer sin egen kopi.
- **Panelet rører aldri verktøyene til en samtale som pågår.** Å endre verktøyene midt i en samtale ville ødelegge cachen dens, noe som koster mer enn det sparer. Et utelatt verktøy forsvinner fra neste økt, eller fra samtalens neste komprimering, når cachen uansett bygges opp på nytt.
- **En andre, mindre kilde er en fastlåst runde:** en agent som kjører den samme kommandoen som feiler, om og om igjen. Panelet markerer den, så du kan gripe inn. Det gjør ingenting med den av seg selv.

## Kom i gang

1. Åpne panelets optimeringsside med `t`. Raden **Tokendiett** der viser den ubrukte delen, for eksempel `~2.4k ubrukt per kall ▸`.
2. Trykk på raden for å åpne siden dens. Den måler på nytt når den åpnes; den første målingen tar noen sekunder.
3. Det var alt. Siden måler en gang om dagen av seg selv, litt etter en interaktiv start, og sier fra når noe er verdt et blikk: en gul `▲ 2 nye` på raden, og en `▲` ved siden av `t` på treet.

Et nytt prosjekt viser `for få økter ennå: 1 av 3` til tre interaktive økter er registrert, og foreslår ingenting før belegget nedenfor er der.

## Verktøy

### Målingen

- **Hva økten laster inn** kommer fra Claude Code selv: øktens verktøyliste og kontekstfordelingen dens, begge lest lokalt, uten forespørsel til API-et.
- **Hva prosjektet brukte** kommer fra Claude Codes egne utskrifter av dette prosjektet, på denne maskinen: hvilke verktøy som kjørte, i hovedsamtalen og i hver subagent, hvilke skills som ble startet, hvilke agenttyper.
- **Ubrukt** er det økten laster inn og ingen av de nyeste 30 interaktive øktene brukte. Siden viser det etter gruppe, verktøyene og MCP-serverne én etter én, de tyngste først:
  - **innebygde verktøy** og **MCP-servere** (en server teller bare når ingen av verktøyene dens kjørte): disse kan utelates;
  - **MCP-instruksjoner**, **skills** og **agenttyper**: foreløpig bare målt.
- **Ukens kostnad** er den ubrukte delen ganger hovedsamtalens forespørsler de siste sju dagene, til cachens lesepris, pluss én cache-skriving per økt. Den teller bare hovedsamtalen, så den er en nedre grense, og siden sier det (`≥ $1.20 i uken · anslag`).
- En størrelse Claude Code ikke spesifiserer, anslås ut fra verktøyets navn og merkes `~`.

### Når et verktøy foreslås

Et verktøy foreslås utelatt bare på sterkt belegg:

- **siden siste bruk har minst 10 interaktive økter over minst 14 dager** vært uten det;
- et verktøy som er sjeldent, men dyrt å savne, krever tre ganger så mye (`NotebookEdit`: 30 økter over 42 dager);
- en MCP-server foreslås hel, og bare når ingen av verktøyene dens kjørte.

Siden fører en liten oversikt over hver økt den leste og hvert verktøys siste bruksdag, i 60 dager. Så belegget kan spenne over flere dager enn de 30 øktene den måler, og ingen utskrift leses to ganger. På en ny installasjon kommer det første forslaget når 14 dagers historikk har samlet seg.

**Foreslås aldri**, uansett belegg: arbeidsflaten (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), dine egne verktøy (`AskUserQuestion`, planmodus, oppgavelista, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) og nettet (`WebFetch`, `WebSearch`). Et verktøy som mangler fra disse, ville gjort en økt dårligere med en gang.

### Utelat, behold, gjenopprett

Under hvert forslag:

- **`► utelat`** tar verktøyet, eller hvert verktøy på MCP-serveren, ut av dette prosjektets økter. Det beholdes for prosjektet i panelets eget lager; ingen fil skrives, ingenting i git endres.
- **`✕ behold`** beholder det, og siden foreslår det aldri igjen. Dets `► utelat` blir stående, i tilfelle du ombestemmer deg.
- **`► utelat alle`**, ved siden av navnet på en gruppe, utelater alle gruppens forslag på én gang.

Det som er utelatt, vises under **Utelatt**, med hva det sparer per forespørsel, og en **`↺ gjenopprett`** under hvert; **`↺ gjenopprett alle`** ved siden av navnet gjenoppretter alle sammen. Når et verktøy gjenopprettes, kommer det tilbake og beholdes fra da av.

**Når det trer i kraft:** øktens verktøyliste endres med en gang, en bryter på siden også. En samtale som pågår, beholder verktøyene den allerede har deklarert til neste komprimering, så cachen dens holder; et verktøy den bare listet, forsvinner fra lista med en kort merknad til modellen. En ny økt starter uten dem.

### Hvis et utelatt verktøy likevel trengs

Økten tilbyr det ikke lenger, og et kall til det avvises med en begrunnelse. Åpne siden og trykk `↺ gjenopprett`: neste økt har det igjen. Å slå av **Utelat verktøy**, eller hele Tokendiett, gjenoppretter hvert verktøy på én gang. Det gjør også å slå av modden eller fjerne den: det modden utelot, lever bare mens den kjører.

## Løkketegnet

- **Hva den teller:** hver agents siste 40 verktøykall, hovedsamtalens også. En feil er et kall som endte i en feil, etter sin første sigende linje, med stier, tall og adresser maskert, slik at den samme feilen gjenkjennes.
- **Hva som ikke er en feil:** en tillatelse du avslo, et avbrudd (Esc), og et søk som ikke fant noe (`grep`, `rg`, `findstr`, `diff`, `test` uten utdata).
- **`↻3`**, gul, ved siden av en agents navn: den samme feilen kom tilbake tre ganger i de siste kallene dens. Linjen under navnet sier det i ord: `samme feil 3×`.
- **`ser ut til å sitte fast`**: en strengere lesning, når vinduet er langt, mange filer redigeres om og om igjen, feil er hyppige, og en god del av dem gjentas.
- Hovedsamtalens tegn begynner på nytt ved din neste ledetekst.
- **Den følger bare med.** Den stopper aldri en runde eller en agent, og den sender ingen melding. Det er et tegn for deg til å se på agentens utskrift og gripe inn.

## Innstillingene

Alle tre er på som standard, og alle tre står øverst på Tokendiett-siden og i `/config`.

| Innstilling | Standard | Hva den gjør |
|---|---|---|
| Tokendiett (`tokenDiet`) | på | Hele siden: målingen, forslagene, løkketegnet. Av: ingenting leses eller måles. |
| Løkketegn (`dietLoops`) | på | `↻` ved siden av en agent. |
| Utelat verktøy (`dietTools`) | på | Forslagene og knappene deres, og det som er utelatt. Av: ingenting foreslås eller utelates, og det som var utelatt, kommer tilbake. |

- **Slå av løkketegnet** når arbeidet ditt gjentar en kommando som feiler med vilje, for eksempel en lang feilsøkingsøkt som kjører den samme testen om og om igjen.
- **Slå av Utelat verktøy** når organisasjonen din styrer øktens verktøy, eller når du heller ikke vil endre dem i det hele tatt. Målingen blir stående.
- **Slå av Tokendiett** når du ikke vil at panelet skal lese utskriftene dine i det hele tatt.

## Fordeler og ulemper

| Hva du vinner | Hva det kan koste |
|---|---|
| Færre tokens i hver forespørsel, og i hver subagent, for verktøy et prosjekt aldri bruker | Et utelatt verktøy som en senere oppgave ville ha brukt: økten avviser kallet til du gjenoppretter det |
| Et tall for hva økten bærer, etter gruppe, fra ditt eget arbeid | Utskriftene leses på maskinen din (navn og antall beholdes, aldri arbeidets tekst) |
| Et tegn når en agent løper inn i den samme veggen om og om igjen | Et tegn der du gjentar en feil med vilje (slå det av) |
| Ingen modellkall, ingen tokens, ingenting endret uten et trykk | Et første forslag først etter to ukers historikk |

## Panelets side

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokendiett i Forge HUD: fire nye forslag på optimeringssiden, så siden dens; en server og et verktøy utelates, og verktøyet gjenopprettes"></p>

- **Raden på optimeringssiden:** `Tokendiett   ~2.4k ubrukt per kall ▸`; mens den måler, en spinner; `▲ 2 nye` i gult for forslag du ikke har sett ennå, og dens `▸` pulserer når ingenting annet på siden gjør det.
- **Tokendiett-siden**, fra toppen:
  - de tre bryterne, hver med en linje om seg;
  - **Verktøy:** `Ubrukt her` i tokens per forespørsel, ukeanslaget, gruppene med verktøyene og serverne én etter én, hvert forslag med `► utelat   ✕ behold`, et beholdt med `beholdes`, og `► utelat alle` ved siden av en gruppe med forslag;
  - **Utelatt**, med `↺ gjenopprett alle` ved siden av og `↺ gjenopprett` under hvert;
  - **Målt på:** øktene og dagene den hviler på, og når den målte;
  - en merknad.
- **På treet:** `↻n` ved siden av en agent, og en `▲` ved siden av `t` mens nye forslag venter.
- **`h` på siden** åpner hjelpen dens, som forklarer hver rad, hvert tegn og hver knapp.

## Regelbelegg

Kunnskapsbasens læring kan nå gi en regel om en kommando eller miljøet en **detektor**, og sjekken av kunnskapsbasen teller hvor ofte slike regler kom opp, holdt eller ble motsagt i øktene dine. En regel som øktene nylig har motsagt, markeres med `▲` på kunnskapsbase-siden. Dette er en del av verktøyene for kunnskapsbasen: se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md#regelbelegg).

## Sikkerhet

Hva Tokendiett aldri gjør:

- **kalle en modell** eller bruke en token;
- **endre noe uten et trykk:** den utelater aldri et verktøy av seg selv;
- **røre verktøyene til en samtale som pågår**, noe som ville ødelagt cachen dens;
- **skrive en fil for verktøyene**, eller røre dine egne tillatelsesregler, eller git;
- **stoppe en runde eller en agent**, eller sende en melding til en;
- **utelate arbeidsflaten, dine egne verktøy eller nettet.**

## Kostnad og data

- **Den er gratis.** Den kaller ingen modell.
- **Hva den leser:** Claude Codes utskrifter av prosjektet du er i, under `~/.claude/projects/` (eller `CLAUDE_CONFIG_DIR`), bare den nye delen av hver siden siste lesing; øktens verktøyliste og kontekstfordeling, begge lokale.
- **Hva den beholder,** i panelets eget lager på denne maskinen (`~/.claude/plugins/store/`): for hver av de nyeste 30 øktene, navnene på verktøyene, skills og agenttypene den brukte og forespørslene den hadde per dag; oversikten over de siste 60 dagene (hver øktens dag, hvert verktøys siste bruksdag); den siste målingen; hva du utelot, beholdt og så. Aldri arbeidets tekst.
- **Ingenting forlater maskinen din.**
- **For å fjerne den:** slå av Tokendiett; det den beholder, fjernes med moddens lager.

## Et eksempel

På maskinen der den ble bygd, målte ett prosjekt dette ved sin første live-kjøring:

- ubrukt, per forespørsel: **~15.6k tokens**: 21 innebygde verktøy (~3.6k), 15 MCP-servere (~2.1k), instruksjonene til 5 MCP-servere (~2.2k), 46 skills (~7.7k);
- en ukes kostnad, til cachens lesepris, for hovedsamtalen alene: **minst $13**;
- målingen leste 362 MB utskrifter på omtrent to sekunder.

Dette er én maskins tall, gitt som et eksempel: dine avhenger av verktøyene, MCP-serverne og skillene du har installert, og av hvordan du jobber. Målingene bak Tokendiett står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#tokendiett).

## Hva den ikke gjør ennå

- **Å utelate skills, MCP-instruksjoner eller agenttyper:** bare målt.
- **En lyd eller et varsel for løkketegnet**, og en ferdig melding til en agent som sitter fast: avspillingen av våre egne økter fant for få fastlåste runder til å rettferdiggjøre dem, så bare tegnet ble bygd.
- **Miljøfakta lært av feil** (for eksempel et program som mangler, og formen som virker): planlagt, men for sjeldne i våre egne økter til å bygge for nå.
- **En automatisk modus** som utelater et verktøy uten et trykk: ikke planlagt.
