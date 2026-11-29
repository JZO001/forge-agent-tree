# Kontext

> **Nytt i 0.2.0.** Kontextsidan i panelen: konversationens kontext i en överblick, en komprimering med ett tryck, och ett tips när kontexten har vuxit dit där det lönar sig att komprimera, eller, med en brytare, själva komprimeringen. Den läser vad Claude Code rapporterar om sessionen. Den kör inget som kostar tokens om du inte bekräftar en komprimering eller slår på dess automatiska läge, som är avstängt som standard.

Varje anrop som Claude Code skickar bär hela konversationen. Promptcachen gör varje token billig, men konversationen läses på nytt vid varje anrop, så en lång konversation kostar mer för varje varv. En komprimering ersätter konversationen med en sammanfattning, och varje anrop efter den bär mindre. Claude Code komprimerar själv bara nära kontextfönstrets gräns, eller efter ungefär en timmes inaktivitet. På ett fönster på 1M lämnar det en lång sträcka där varje anrop betalar för flera hundra tusen tokens.

Kontextsidan visar var konversationen står, och säger när en komprimering skulle spara mer än den kostar. Hur vi prissatte den på verkliga utskrifter står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#komprimering-vid-en-tröskel).

## Innehåll

- [Vad en komprimering gör](#vad-en-komprimering-gör)
- [Kom igång](#kom-igång)
- [Hur det fungerar](#hur-det-fungerar)
  - [Tröskeln och botten](#tröskeln-och-botten)
  - [När den väntar](#när-den-väntar)
  - [Tipset](#tipset)
  - [Själv](#själv)
- [Inställningarna](#inställningarna)
  - [Globalt eller den här sessionen](#globalt-eller-den-här-sessionen)
- [Vad du vinner, och när](#vad-du-vinner-och-när)
- [Panelens sida](#panelens-sida)
- [Risker](#risker)
- [Vad den inte gör](#vad-den-inte-gör)
- [Kostnad och data](#kostnad-och-data)

## Vad en komprimering gör

- **Varje anrop läser hela konversationen** från promptcachen. På Claude Opus 5.5 kostar en cacheläsning $0.20 per miljon tokens, så en konversation på 450k tokens kostar ungefär $0.09 per anrop bara för att läsas, före något arbete.
- **`/compact` skickar konversationen till modellen en gång och ber om en sammanfattning.** Konversationen fortsätter från sammanfattningen. I vår livekontroll blev 452 567 tokens 17 005 på 48 sekunder, för ungefär $0.41.
- **Vad ett anrop bär direkt efter den är botten:** verktygen, instruktionerna och sammanfattningen. I våra utskrifter var den 67–139k tokens.
- **En komprimering har sitt pris:** sammanfattningsanropet, den nya botten skriven till cachen, en väntan (83 sekunder i median i våra utskrifter), och detaljer som går förlorade, så Claude kan läsa filer på nytt.
- **Claude Code komprimerar själv** nära fönstrets gräns (vid 93–97% i våra utskrifter), och efter ungefär en timmes inaktivitet, strax innan cachen löper ut.

## Kom igång

Tryck `t` i panelen, sedan `Kontext`. Det finns inget att ställa in: som standard ger panelen bara ett tips, vid 50%.

1. Sidans första rad, `Kontext`, visar andelen och antalet tokens. Tryck på den för att komprimera nu: en panel ber dig bekräfta (`► komprimera nu`).
2. När tipset kommer (en toast, ett fallande klockspel, rubrikens `▾` som pulserar), öppna sidan och bestäm.
3. För att låta panelen komprimera själv, slå på `Själv`.

`▾` före kontextandelen i rubriken öppnar samma bekräftelse från trädet.

## Hur det fungerar

### Tröskeln och botten

Vid slutet av varje huvudvarv läser panelen den kontext som Claude Code mätte för det varvet, och jämför den med en punkt:

- **Punkten** är den större av två: tröskelns andel av fönstret (50% som standard), och den senaste botten plus 200k tokens.
- **Aldrig över 90%:** där kommer Claude Codes egen komprimering först, så panelen lämnar den åt den.

Tre exempel, med en botten på 78k tokens:

| Fönster | Tröskel | Punkten |
|---|---|---|
| 1M | 50% | 500k tokens (tröskeln) |
| 1M | 20% | 278k tokens (botten + 200k) |
| 200k | vilken som helst | ingen: botten + 200k ligger över 90%, så Claude Codes egen komprimering räcker |

**Botten** är det första mätta anropet efter en komprimering. Tills en komprimering har setts är den sessionens första mätning, högst 100k tokens (en återupptagen eller omladdad session mäter hela konversationen först). Mellan en komprimering och nästa anrop finns ingen än: sidan säger `mäts vid nästa begäran`.

### När den väntar

Panelen beslutar bara vid ett varvs slut, och bara när allt detta gäller:

- kontexten är mätt, inte uppskattningen `~` som Claude Code ger före ett svar;
- ingen subagent eller workflow-körning arbetar: dess resultat skulle komma in i en konversation som redan sammanfattats;
- ingen komprimering väntar eller körs;
- den senaste komprimeringen var för minst 10 minuter sedan.

Så att slå på `Själv` startar ingenting i sig: slutet av nästa svar avgör. När kontexten är förbi punkten säger sidans rad `Nästa` vad som kommer: `vid varvets slut: komprimering`, `vid varvets slut: tips`, eller `nådd` när tipset redan har kommit.

### Tipset

En gång per cykel, det vill säga fram till nästa komprimering, säger panelen att det lönar sig att komprimera:

- **en toast:** `Kontext 52%: att komprimera nu sparar ~$0.08 per begäran · ▾ i rubriken`;
- **ett fallande klockspel** (`Komprimering` på ljudsidan);
- **rubrikens `▾`** före kontextandelen pulserar, fram till en komprimering;
- **kontextsidan** visar andelen på raden `Kontext` i gult med `▲`, och under den `▲ lönar sig att komprimera: ~$0.08 mindre per begäran`; optimeringssidans rad `Kontext`, och `t` i tangentraden, visar också en `▲`.

Besparingen är de tokens som ligger över botten, till modellens pris för cacheläsning. Den är en uppskattning, före det som komprimeringen förlorar.

### Själv

Med `Själv` på kör panelen `/compact` själv vid punkten, vid varvets slut, som om du hade skrivit det. Ingen toast och inget ljud kommer; loggen noterar det (`komprimerad (auto · 45%)`). Om kommandot inte körs säger en toast varför.

## Inställningarna

På kontextsidan, under dess tillstånd:

| Inställning | Standard | |
|---|---|---|
| `Tröskel` | 50% | Den andel av fönstret från vilken det lönar sig att komprimera: 20% till 90% i steg om 5, eller av. |
| `Själv` | av | Vid punkten kör panelen `/compact` själv vid varvets slut, i stället för tipset. Det kostar ett sammanfattningsanrop. |
| `Ljud` | på | Tipsets klockspel, en gång per cykel. Ljudsidan växlar det också (`Komprimering`). |
| `Toast` | på | Tipsets toast, en gång per cykel. |

Med tröskeln av väntar de andra tre: de är nedtonade och behåller sina värden. Med `Själv` på väntar ljudet och toasten. I `/config` heter alternativen `compactAt`, `compactAuto`, `soundCompact` och `compactToast`.

### Globalt eller den här sessionen

Raden ovanför dem, `Inställningar  ● Global  ○ Denna session`, väljer vilka inställningar som gäller för den här sessionen:

- **Global:** alternativen ovan, desamma i varje session, som `/config` sparar dem. En ändring här går in i `/config`.
- **Denna session:** sessionens egna, skilda från `/config`.
- **En session startar med båda lika**, tagna från de globala alternativen som de ser ut då, och behåller dem i sitt register: ett `/resume` fortsätter med dem. En ändring gjord i en annan session når bara nya sessioner.

## Vad du vinner, och när

En omspelning av våra egna lokala utskrifter prissatte regeln innan den byggdes (metoden och tabellerna står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#komprimering-vid-en-tröskel)):

- **Vid 50%** sparade den 15.2% av huvudkonversationernas kostnad i arkivet vi mätte, och lade till 18 komprimeringar och 24 minuters väntan över 60 dagar; över varje projekt på samma dator 17.5%.
- **Vid 40%** sparade den ungefär fem procentenheter mer, men med ungefär hälften fler komprimeringar och hälften mer väntan (28 komprimeringar i stället för 18). Under 40% växer besparingen knappt.
- **En komprimering betalar sig snabbt i en lång konversation.** I vår livekontroll kostade ett anrop på 452k tokens ungefär $0.09 att läsa, och ett på den nya botten på 78k ungefär $0.016. Komprimeringen, ungefär $0.41, hade betalat sig efter ungefär sex anrop.

Den lönar sig mest i långa konversationer på ett fönster på 1M som fortsätter efter komprimeringen. Den lönar sig lite eller inget i en kort konversation, i en session som snart tar slut, eller på ett fönster på 200k, där spärren håller den borta. Och den kan kosta mer än den sparar där arbetet behöver detaljerna som just diskuterats: en lång felsökningstråd, en halvfärdig ändring i många filer.

Omspelningens siffror är en övre gräns för pengarna: den ser inte de filer som läses på nytt efter en komprimering, de detaljer som går förlorade eller svarens kvalitet. Därför ger panelen som standard bara ett tips.

## Panelens sida

Tryck `t`, sedan `Kontext`. Sidan, uppifrån:

| Rad | Vad den visar |
|---|---|
| `Kontext` | Andelen och antalet tokens av fönstret (`~` medan det är uppskattat), `▲` och en gul andel från 75% eller med tipset. Tryck på den för att komprimera, efter en bekräftelse. Medan en komprimering väntar eller körs: `‖ i kö`, sedan `komprimerar`. |
| `▲ lönar sig att komprimera` | Med tipset: vad en komprimering nu sparar per anrop. |
| `Botten` | Vad ett anrop bar direkt efter den senaste komprimeringen, eller `mäts vid nästa begäran`. |
| `Nästa` | Var punkten ligger (`från ~500.0k`); när kontexten är förbi den, vad som kommer vid varvets slut; `Claude Codes egen, nära gränsen` där punkten ligger över 90%. |
| `Senaste komprimering` | Hur länge sedan, vem som än startade den. |
| `Inställningar` | Vilka inställningar som gäller: `Global` eller `Denna session`. |
| `Tröskel`, `Själv`, `Ljud`, `Toast` | De gällande inställningarna, var och en med en rad om sig. |

`h` öppnar sidans hjälp, som förklarar varje rad; `t` går tillbaka till optimeringssidan.

## Risker

- **En komprimering tar bort detaljer.** Modellen kan läsa filer på nytt, fråga igen och ibland göra ett misstag. Därför ger panelen som standard bara ett tips, och dess hjälp säger det.
- **Väntan.** En komprimering tar ungefär 80 sekunder. Den startar vid ett varvs slut, och ett meddelande du skriver under tiden väntar i kö.
- **Tipset kunde tjata** om det kom ofta. Spärren över botten och uppehållet på 10 minuter glesar ut det, och det kommer en gång per cykel.
- **Claude Code kan ändra sin egen komprimering.** Taket på 90% och mätningen av botten beror inte på hur den komprimerar.

## Vad den inte gör

- **Flera fasta nivåer.** Spärren över den senaste botten ersätter dem, på vilket fönster som helst.
- **Komprimera subagenter.** Bara huvudkonversationen.
- **Komprimera under ett varv.** Bara vid ett varvs slut.
- **Ändra Claude Codes inställningar eller miljövariabler.** Dess egna alternativ är modens, i `/config`.
- **Komprimera vid inaktivitet.** Det gör Claude Code själv, efter ungefär en timme.

## Kostnad och data

- **Sidan kostar ingenting.** Den läser den förbrukning som Claude Code rapporterar för sessionen; inget modellanrop, inget nätverksanrop.
- **En komprimering kostar ett sammanfattningsanrop**, kört i din session som om det skrivits: ungefär $0.41 vid 452k tokens på Claude Opus 5.5 i vår livekontroll (till API-priser).
- **Vad den sparar:** de globala alternativen i Claude Codes användarinställningar (`/config`), och den här sessionens två uppsättningar inställningar i sessionens register i modens egen lagring. Ingen text ur konversationen.
