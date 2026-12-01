# Tokendiæt

> **Nyt i 0.2.0.** En side i panelet, der måler, hvad hver anmodning i et projekt bærer uden at bruge det, tilbyder at udelade de værktøjer, projektet aldrig bruger, og markerer en agent, der bliver ved med at løbe ind i den samme fejl. Den læser kun filer på din maskine, kalder ingen model og koster ingen tokens. Den ændrer kun noget, når du trykker på en knap på dens side. De dele, der ikke er bygget endnu, er opført under [Hvad den ikke kan endnu](#hvad-den-ikke-kan-endnu).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokendiæten, 1 minut 34 sekunder"></a><br>En video på 1:34, fortalt på engelsk.</p>

Hver anmodning, Claude Code sender, bærer mere end din samtale: beskrivelserne af dens værktøjer, listen over de værktøjer, den kan indlæse efter behov, MCP-serverernes instruktioner, listen over skills. Det meste er der, hvis det skulle blive brug for det. I et givet projekt bliver der ofte aldrig brug for en stor del af det.

Tokendiæten ser på, hvad et projekts sessioner faktisk brugte, sammenligner det med, hvad hver anmodning bærer, og viser forskellen, i tokens pr. anmodning og som en uges omkostning. Hvor beviserne er stærke, tilbyder den at udelade et værktøj eller en MCP-server fra det projekts sessioner.

Hvordan vi målte det, og hvilke andre måder at spare tokens på vi prøvede, står på [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#tokendiæt).

## Indhold

- [Hvor tokensene går hen](#hvor-tokensene-går-hen)
- [Kom i gang](#kom-i-gang)
- [Værktøjer](#værktøjer)
  - [Målingen](#målingen)
  - [Hvornår et værktøj foreslås](#hvornår-et-værktøj-foreslås)
  - [Udelad, behold, gendan](#udelad-behold-gendan)
  - [Hvis et udeladt værktøj alligevel er brug for](#hvis-et-udeladt-værktøj-alligevel-er-brug-for)
- [Løkketegnet](#løkketegnet)
- [Indstillingerne](#indstillingerne)
- [Fordele og ulemper](#fordele-og-ulemper)
- [Panelets side](#panelets-side)
- [Regelbelæg](#regelbelæg)
- [Sikkerhed](#sikkerhed)
- [Omkostninger og data](#omkostninger-og-data)
- [Et eksempel](#et-eksempel)
- [Hvad den ikke kan endnu](#hvad-den-ikke-kan-endnu)

## Hvor tokensene går hen

- **Hver anmodning bærer sessionens værktøjer.** Et indbygget værktøjs beskrivelse, eller for et værktøj, der indlæses efter behov, en linje i listen over sådanne værktøjer; det samme for hver MCP-servers værktøjer; MCP-serverernes instruktioner; skillsenes liste; de brugerdefinerede agenters beskrivelser.
- **Prompt-cachen gør det billigt, ikke gratis.** Efter en sessions første anmodning læses disse dele fra cachen til en brøkdel af inputprisen. De betales stadig for ved hver anmodning og skrives til cachen igen, hver gang en session eller en agent starter, eller cachen udløber. Hver subagent bærer sin egen kopi.
- **Panelet rører aldrig en kørende samtales værktøjer.** At ændre værktøjerne midt i en samtale ville bryde dens cache, hvilket koster mere, end det sparer. Et udeladt værktøj forsvinder fra næste session eller fra samtalens næste komprimering, når cachen alligevel genopbygges.
- **En anden, mindre kilde er en fastlåst runde:** en agent, der kører den samme fejlende kommando igen og igen. Panelet markerer den, så du kan gribe ind. Det gør intet ved den på egen hånd.

## Kom i gang

1. Åbn panelets optimeringsside med `t`. Dens række **Tokendiæt** viser den ubrugte del, for eksempel `~2.4k ubrugt pr. kald ▸`.
2. Tryk på rækken for at åbne dens side. Den måler igen, når den åbner; den første måling tager et par sekunder.
3. Det er alt. Siden måler én gang om dagen af sig selv, lidt efter en interaktiv start, og siger til, når noget er et blik værd: et gult `▲ 2 nye` på rækken og et `▲` ved siden af `t` på træet.

Et nyt projekt viser `for få sessioner endnu: 1 af 3`, indtil tre interaktive sessioner er registreret, og det foreslår intet, før beviserne nedenfor er der.

## Værktøjer

### Målingen

- **Hvad sessionen indlæser** kommer fra Claude Code selv: sessionens værktøjsliste og dens kontekstopdeling, begge læst lokalt, uden anmodning til API'et.
- **Hvad projektet brugte** kommer fra Claude Codes egne udskrifter af dette projekt, på denne maskine: hvilke værktøjer der kørte, i hovedsamtalen og i hver subagent, hvilke skills der blev startet, hvilke agenttyper.
- **Ubrugt** er det, sessionen indlæser, og som ingen af de nyeste 30 interaktive sessioner brugte. Siden viser det efter gruppe, værktøjerne og MCP-serverne et for et, de tungeste først:
  - **indbyggede værktøjer** og **MCP-servere** (en server tæller kun, når ingen af dens værktøjer kørte): disse kan udelades;
  - **MCP-instruktioner**, **skills** og **agenttyper**: indtil videre kun målt.
- **Ugens omkostning** er den ubrugte del gange hovedsamtalens anmodninger de seneste syv dage, til cachens læsepris, plus én cacheskrivning pr. session. Den tæller kun hovedsamtalen, så den er en nedre grænse, og siden siger det (`≥ $1.20 om ugen · skøn`).
- En størrelse, Claude Code ikke specificerer, skønnes ud fra værktøjets navn og markeres `~`.

### Hvornår et værktøj foreslås

Et værktøj foreslås kun udeladt på stærke beviser:

- **siden dets sidste brug er mindst 10 interaktive sessioner over mindst 14 dage** gået uden det;
- et værktøj, der er sjældent, men dyrt at undvære, kræver tre gange så meget (`NotebookEdit`: 30 sessioner over 42 dage);
- en MCP-server foreslås som helhed, og kun når ingen af dens værktøjer kørte.

Siden fører en lille optegnelse over hver session, den har læst, og hvert værktøjs sidste brugsdag, i 60 dage. Så beviserne kan række over flere dage end de 30 sessioner, den måler, og ingen udskrift læses to gange. På en frisk installation kommer det første forslag, når 14 dages historik er samlet.

**Foreslås aldrig**, uanset beviserne: arbejdsfladen (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), dine egne værktøjer (`AskUserQuestion`, planlægningstilstand, opgavelisten, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) og nettet (`WebFetch`, `WebSearch`). Et værktøj, der mangler fra disse, ville med det samme gøre en session dårligere.

### Udelad, behold, gendan

Under hvert forslag:

- **`► udelad`** tager værktøjet, eller hvert værktøj på MCP-serveren, ud af dette projekts sessioner. Det gemmes for projektet i panelets eget lager; ingen fil skrives, intet i git ændres.
- **`✕ behold`** beholder det, og siden foreslår det aldrig igen. Dets `► udelad` bliver stående, hvis du skifter mening.
- **`► udelad alle`**, ved siden af en gruppes navn, udelader alle gruppens forslag på én gang.

Det udeladte vises under **Udeladt**, med hvad det sparer pr. anmodning, og et **`↺ gendan`** under hvert; **`↺ gendan alle`** ved siden af dets navn gendanner dem alle. Når et værktøj er gendannet, vender det tilbage og beholdes fra da af.

**Hvornår det træder i kraft:** sessionens værktøjsliste ændres med det samme, et skift på siden også. En kørende samtale beholder de værktøjer, den allerede har erklæret, til sin næste komprimering, så dens cache holder; et værktøj, den kun havde på listen, forlader listen med en kort note til modellen. En ny session starter uden dem.

### Hvis et udeladt værktøj alligevel er brug for

Sessionen tilbyder det ikke længere, og et kald af det afvises med en begrundelse. Åbn siden og tryk `↺ gendan`: den næste session har det igen. At slå **Udelad værktøjer** eller hele Tokendiæten fra giver hvert værktøj tilbage på én gang. Det gør det også at slå moden fra eller fjerne den: det, den udelod, lever kun, mens den kører.

## Løkketegnet

- **Hvad den tæller:** hver agents seneste 40 værktøjskald, også hovedsamtalens. En fejl er et kald, der endte i en fejl, efter dets første talende linje, med stier, tal og adresser maskeret, så den samme fejl genkendes.
- **Hvad der ikke er en fejl:** en tilladelse, du afslog, en afbrydelse (Esc) og en søgning, der intet fandt (`grep`, `rg`, `findstr`, `diff`, `test` uden output).
- **`↻3`**, gult, ved siden af en agents navn: den samme fejl kom igen tre gange i dens seneste kald. Linjen under navnet siger det i ord: `samme fejl 3×`.
- **`ser ud til at sidde fast`**: en strengere læsning, når vinduet er langt, mange filer redigeres igen og igen, fejl er hyppige, og en god del af dem gentages.
- Hovedsamtalens tegn begynder forfra ved din næste prompt.
- **Den holder kun øje.** Den stopper aldrig en runde eller en agent og sender ingen besked. Det er et tegn til, at du ser på agentens udskrift og griber ind.

## Indstillingerne

Alle tre er slået til som standard, og alle tre står øverst på Tokendiæt-siden og i `/config`.

| Indstilling | Standard | Hvad den gør |
|---|---|---|
| Tokendiæt (`tokenDiet`) | til | Hele siden: målingen, forslagene, løkketegnet. Fra: intet læses eller måles. |
| Løkketegn (`dietLoops`) | til | `↻` ved siden af en agent. |
| Udelad værktøjer (`dietTools`) | til | Forslagene og deres knapper og det udeladte. Fra: intet foreslås eller udelades, og det, der var udeladt, kommer tilbage. |

- **Slå løkketegnet fra**, når dit arbejde med vilje gentager en fejlende kommando, såsom en lang fejlsøgningssession, der kører den samme test igen og igen.
- **Slå Udelad værktøjer fra**, når din organisation styrer sessionens værktøjer, eller når du helst slet ikke vil ændre dem. Målingen bliver.
- **Slå Tokendiæten fra**, når du slet ikke vil have, at panelet læser dine udskrifter.

## Fordele og ulemper

| Hvad du vinder | Hvad det kan koste |
|---|---|
| Færre tokens ved hver anmodning, og i hver subagent, for værktøjer, et projekt aldrig bruger | Et udeladt værktøj, som en senere opgave ville have brugt: sessionen afviser dets kald, til du gendanner det |
| Et tal for, hvad sessionen bærer, efter gruppe, fra dit eget arbejde | Udskrifterne læses på din maskine (navne og antal gemmes, aldrig arbejdets tekst) |
| Et tegn, når en agent løber ind i den samme væg igen og igen | Et tegn, hvor du med vilje gentager en fejl (slå det fra) |
| Intet modelkald, ingen tokens, intet ændret uden et tryk | Et første forslag først efter to ugers historik |

## Panelets side

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokendiæten i Forge HUD: fire nye forslag på optimeringssiden, så dens side; en server og et værktøj udelades, og værktøjet gives tilbage"></p>

- **Optimeringssidens række:** `Tokendiæt   ~2.4k ubrugt pr. kald ▸`; mens den måler, en spinner; `▲ 2 nye` i gult for forslag, du ikke har set endnu, og dens `▸` pulserer, når intet andet på siden gør det.
- **Tokendiæt-siden**, fra toppen:
  - de tre kontakter, hver med en linje om den;
  - **Værktøjer:** `Ubrugt her` i tokens pr. anmodning, ugens skøn, grupperne med værktøjerne og serverne et for et, hvert forslag med `► udelad   ✕ behold`, et beholdt med `beholdes`, og `► udelad alle` ved siden af en gruppe med forslag;
  - **Udeladt**, med `↺ gendan alle` ved siden af og `↺ gendan` under hvert;
  - **Målt på:** de sessioner og de dage, den hviler på, og hvornår den målte;
  - en note.
- **På træet:** `↻n` ved siden af en agent og et `▲` ved siden af `t`, mens nye forslag venter.
- **`h` på siden** åbner dens hjælp, som forklarer hver række, hvert tegn og hver knap.

## Regelbelæg

Vidensbasens læring kan nu give en regel om en kommando eller miljøet en **detektor**, og vidensbasetjekket tæller, hvor ofte sådanne regler kom op, holdt eller blev modsagt i dine sessioner. En regel, som sessionerne for nylig har modsagt, markeres med `▲` på vidensbasesiden. Dette er en del af vidensbasens værktøjer: se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md#regelbelæg).

## Sikkerhed

Hvad Tokendiæten aldrig gør:

- **kalder en model** eller bruger et token;
- **ændrer noget uden et tryk:** den udelader aldrig et værktøj på egen hånd;
- **rører en kørende samtales værktøjer**, hvilket ville bryde dens cache;
- **skriver en fil for værktøjerne**, eller rører dine egne tilladelsesregler eller git;
- **stopper en runde eller en agent**, eller sender en besked til en;
- **udelader arbejdsfladen, dine egne værktøjer eller nettet.**

## Omkostninger og data

- **Den er gratis.** Den kalder ingen model.
- **Hvad den læser:** Claude Codes udskrifter af det projekt, du er i, under `~/.claude/projects/` (eller `CLAUDE_CONFIG_DIR`), kun den nye del af hver siden dens sidste læsning; sessionens værktøjsliste og kontekstopdeling, begge lokale.
- **Hvad den gemmer,** i panelets eget lager på denne maskine (`~/.claude/plugins/store/`): for hver af de nyeste 30 sessioner navnene på de værktøjer, skills og agenttyper, den brugte, og dens anmodninger om dagen; optegnelsen over de seneste 60 dage (hver sessions dag, hvert værktøjs sidste brugsdag); den seneste måling; hvad du udelod, beholdt og så. Aldrig dit arbejdes tekst.
- **Intet forlader din maskine.**
- **For at fjerne den:** slå Tokendiæten fra; det, den gemmer, fjernes med modens lager.

## Et eksempel

På den maskine, hvor den blev bygget, målte ét projekt ved sin første live-kørsel:

- ubrugt, pr. anmodning: **~15.6k tokens**: 21 indbyggede værktøjer (~3.6k), 15 MCP-servere (~2.1k), 5 MCP-serveres instruktioner (~2.2k), 46 skills (~7.7k);
- en uges omkostning, til cachens læsepris, for hovedsamtalen alene: **mindst $13**;
- målingen læste 362 MB udskrifter på omkring to sekunder.

Det er én maskines tal, givet som eksempel: dine afhænger af de værktøjer, MCP-servere og skills, du har installeret, og af, hvordan du arbejder. Målingerne bag Tokendiæten står på [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#tokendiæt).

## Hvad den ikke kan endnu

- **At udelade skills, MCP-instruktioner eller agenttyper:** kun målt.
- **En lyd eller en notifikation for løkketegnet**, og en færdig besked til en fastlåst agent: genafspilningen af vores egne sessioner fandt for få fastlåste runder til at begrunde dem, så kun tegnet blev bygget.
- **Miljøfakta lært af fejl** (for eksempel et program, der mangler, og den form, der virker): planlagt, men for sjældent i vores egne sessioner til at bygge for nu.
- **En automatisk tilstand**, der udelader et værktøj uden et tryk: ikke planlagt.
