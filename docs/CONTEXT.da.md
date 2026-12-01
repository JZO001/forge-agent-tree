# Kontekst

> **Nyt i 0.2.0.** Kontekstsiden i panelet: samtalens kontekst med ét blik, en komprimering ved et tryk og, når konteksten er vokset dertil, hvor det betaler sig at komprimere, selve komprimeringen, eller, med en kontakt, kun et tip. Den læser, hvad Claude Code rapporterer om sessionen. Siden 0.2.1 er dens automatiske tilstand slået til som standard: den kører `/compact`, et resumékald, der koster tokens. Slået fra kører siden intet, der koster tokens, medmindre du bekræfter en komprimering.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: kontekstsiden, 1 minut 4 sekunder"></a><br>En video på 1:04, fortalt på engelsk.</p>

Hver anmodning, Claude Code sender, bærer hele samtalen. Prompt-cachen gør hver token billig, men samtalen læses igen ved hver anmodning, så en lang samtale koster mere for hver runde. En komprimering erstatter samtalen med et resumé, og hver anmodning efter den bærer mindre. Claude Code komprimerer kun selv nær kontekstvinduets grænse eller efter omkring en times inaktivitet. På et vindue på 1M efterlader det en lang strækning, hvor hver anmodning betaler for flere hundredtusinde tokens.

Kontekstsiden viser, hvor samtalen står, og siger, hvornår en komprimering ville spare mere, end den koster. Hvordan vi prissatte den på rigtige udskrifter, står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#komprimering-ved-en-tærskel).

## Indhold

- [Hvad en komprimering gør](#hvad-en-komprimering-gør)
- [Kom i gang](#kom-i-gang)
- [Sådan virker det](#sådan-virker-det)
  - [Tærsklen og bunden](#tærsklen-og-bunden)
  - [Hvornår den venter](#hvornår-den-venter)
  - [Tippet](#tippet)
  - [Selv](#selv)
- [Indstillingerne](#indstillingerne)
  - [Globalt eller denne session](#globalt-eller-denne-session)
- [Hvad du vinder, og hvornår](#hvad-du-vinder-og-hvornår)
- [Panelets side](#panelets-side)
- [Risici](#risici)
- [Hvad den ikke gør](#hvad-den-ikke-gør)
- [Omkostninger og data](#omkostninger-og-data)

## Hvad en komprimering gør

- **Hver anmodning læser hele samtalen** fra prompt-cachen. På Claude Opus 5.5 koster en cachelæsning $0.20 pr. million tokens, så en samtale på 450k tokens koster omkring $0.09 pr. anmodning bare for at blive læst, før noget arbejde.
- **`/compact` sender samtalen til modellen én gang og beder om et resumé.** Samtalen fortsætter fra resuméet. I vores live-tjek blev 452 567 tokens til 17 005 på 48 sekunder, for omkring $0.41.
- **Det, en anmodning bærer lige efter den, er bunden:** værktøjerne, instruktionerne og resuméet. I vores udskrifter var den 67–139k tokens.
- **En komprimering har sin pris:** resumékaldet, den nye bund skrevet til cachen, en ventetid (83 sekunder i medianen af vores udskrifter) og detaljer, der går tabt, så Claude måske læser filer igen.
- **Claude Code komprimerer selv** nær vinduets grænse (ved 93–97% i vores udskrifter) og efter omkring en times inaktivitet, lige før cachen udløber.

## Kom i gang

Tryk på `t` i panelet, så `Kontekst`. Der er intet at sætte op: som standard komprimerer panelet selv ved 50%, med denne sessions egne indstillinger.

1. Sidens første række, `Kontekst`, viser andelen og antallet af tokens. Tryk på den for at komprimere nu: et panel beder dig bekræfte (`► komprimér nu`).
2. Ved tærsklen kører panelet `/compact` ved rundens slut; loggen noterer det.
3. For at bestemme selv skal du slå `Selv` fra: så kommer der et tip i stedet (en toast, et faldende klokkespil, headerens `▾`, der pulserer), og du åbner siden og beslutter dig.

`▾` foran kontekstandelen i headeren åbner den samme bekræftelse fra træet.

## Sådan virker det

### Tærsklen og bunden

Ved slutningen af hver hovedrunde læser panelet den kontekst, Claude Code målte for den runde, og sammenligner den med et punkt:

- **Punktet** er det største af to: tærsklens andel af vinduet (50% som standard) og den seneste bund plus 200k tokens.
- **Aldrig over 90%:** dér kommer Claude Codes egen komprimering først, så panelet overlader det til den.

Tre eksempler, med en bund på 78k tokens:

| Vindue | Tærskel | Punktet |
|---|---|---|
| 1M | 50% | 500k tokens (tærsklen) |
| 1M | 20% | 278k tokens (bunden + 200k) |
| 200k | enhver | intet: bunden + 200k ligger over 90%, så Claude Codes egen komprimering er nok |

**Bunden** er den første målte anmodning efter en komprimering. Indtil en komprimering er set, er den sessionens første måling, højst 100k tokens (en genoptaget eller genindlæst session måler hele samtalen først). Mellem en komprimering og den næste anmodning er der endnu ingen: siden siger `måles ved næste forespørgsel`.

### Hvornår den venter

Panelet beslutter kun ved en rundes slut, og kun når alt dette holder:

- konteksten er målt, ikke overslaget `~`, som Claude Code giver før et svar;
- ingen subagent eller workflow-kørsel er i arbejde: dens resultat ville komme ind i en samtale, der allerede er opsummeret;
- ingen komprimering venter eller kører;
- den seneste komprimering var for mindst 10 minutter siden.

Så at slå `Selv` til starter ikke noget i sig selv: slutningen af det næste svar afgør det. Når konteksten er forbi punktet, siger sidens række `Næste`, hvad der kommer: `ved rundens slut: komprimering`, `ved rundens slut: tip` eller `nået`, når tippet allerede er kommet.

### Tippet

Med `Selv` slået fra siger panelet én gang pr. cyklus, det vil sige indtil den næste komprimering, at det betaler sig at komprimere:

- **en toast:** `Kontekst 52%: at komprimere nu sparer ~$0.08 pr. forespørgsel · ▾ i overskriften`;
- **et faldende klokkespil** (`Komprimering` på lydsiden);
- **headerens `▾`** foran kontekstandelen pulserer, indtil en komprimering;
- **kontekstsiden** viser andelen i rækken `Kontekst` med gult og `▲`, og under den `▲ det kan betale sig at komprimere: ~$0.08 mindre pr. forespørgsel`; optimeringssidens række `Kontekst` og `t` i tasterækken viser også en `▲`.

Besparelsen er de tokens, der ligger over bunden, til modellens pris for cachelæsning. Den er et overslag, før det, komprimeringen mister.

### Selv

Med `Selv` slået til (standard) kører panelet selv `/compact` ved punktet, ved rundens slut, som om du havde skrevet det. Ingen toast og ingen lyd kommer; loggen noterer det (`komprimeret (auto · 45%)`). Hvis kommandoen ikke kører, siger en toast hvorfor.

## Indstillingerne

På kontekstsiden, under dens tilstand:

| Indstilling | Standard | |
|---|---|---|
| `Tærskel` | 50% | Den andel af vinduet, hvorfra det betaler sig at komprimere: 20% til 90% i trin på 5, eller fra. |
| `Selv` | til | Ved punktet kører panelet selv `/compact` ved rundens slut i stedet for tippet. Det koster et resumékald. |
| `Lyd` | til | Tippets klokkespil, én gang pr. cyklus. Lydsiden slår det også til og fra (`Komprimering`). |
| `Toast` | til | Tippets toast, én gang pr. cyklus. |

Med tærsklen slået fra venter de andre tre: de er dæmpede og beholder deres værdier. Med `Selv` slået til venter lyden og toasten. I `/config` hedder indstillingerne `compactAt`, `compactAuto`, `soundCompact` og `compactToast`.

### Globalt eller denne session

Rækken over dem, `Indstillinger  ○ Global  ● Denne session`, vælger, hvilke indstillinger der gælder for denne session:

- **Global:** indstillingerne ovenfor, de samme i hver session, som `/config` gemmer dem. En ændring her går ind i `/config`.
- **Denne session:** sessionens egne, adskilt fra `/config`. Den gælder som standard (siden 0.2.1), så en ændring her bliver i denne session.
- **En session starter med begge ens**, taget fra de globale indstillinger, som de står da, med sessionens egne som de gældende, og beholder dem i sin optegnelse: et `/resume` fortsætter med dem. En ændring foretaget i en anden session når nye sessioner kun, hvis den gik ind i de globale.

## Hvad du vinder, og hvornår

En genafspilning af vores egne lokale udskrifter prissatte reglen, før den blev bygget (metoden og tabellerne står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#komprimering-ved-en-tærskel)):

- **Ved 50%** sparede den 15.2% af hovedsamtalernes omkostning i det repositorium, vi målte, og tilføjede 18 komprimeringer og 24 minutters ventetid over 60 dage; på tværs af alle projekter på den samme maskine 17.5%.
- **Ved 40%** sparede den omkring fem procentpoint mere, men med omkring halvdelen flere komprimeringer og halvdelen mere ventetid (28 komprimeringer i stedet for 18). Under 40% vokser besparelsen knap nok.
- **Én komprimering tjener sig hurtigt hjem i en lang samtale.** I vores live-tjek kostede en anmodning på 452k tokens omkring $0.09 at læse, og en på den nye bund på 78k omkring $0.016. Komprimeringen, omkring $0.41, var tjent hjem efter omkring seks anmodninger.

Den betaler sig mest i lange samtaler på et vindue på 1M, der fortsætter efter komprimeringen. Den betaler sig lidt eller intet i en kort samtale, i en session, der snart slutter, eller på et vindue på 200k, hvor spærren holder den væk. Og den kan koste mere, end den sparer, hvor arbejdet har brug for de detaljer, der lige er drøftet: en lang fejlsøgningstråd, en halvfærdig ændring på tværs af mange filer.

Genafspilningens tal er en øvre grænse for pengene: den ser ikke de filer, der læses igen efter en komprimering, de detaljer, der går tabt, eller svarenes kvalitet. Hvor de betyder mere, så slå `Selv` fra: panelet giver da kun et tip.

## Panelets side

Tryk på `t`, så `Kontekst`. Siden, oppefra:

| Række | Hvad den viser |
|---|---|
| `Kontekst` | Andelen og antallet af tokens af vinduet (`~` mens det er anslået), `▲` og en gul andel fra 75% eller med tippet. Tryk på den for at komprimere, efter en bekræftelse. Mens en komprimering venter eller kører: `‖ i kø`, så `komprimerer`. |
| `▲ det kan betale sig at komprimere` | Med tippet: hvad det sparer en anmodning at komprimere nu. |
| `Bund` | Det, en anmodning bar lige efter den seneste komprimering, eller `måles ved næste forespørgsel`. |
| `Næste` | Hvor punktet ligger (`fra ~500.0k`); når konteksten er forbi det, hvad der kommer ved rundens slut; `Claude Codes egen, nær grænsen`, hvor punktet ligger over 90%. |
| `Seneste komprimering` | Hvor længe siden, uanset hvem der startede den. |
| `Indstillinger` | Hvilke indstillinger der gælder: `Global` eller `Denne session`. |
| `Tærskel`, `Selv`, `Lyd`, `Toast` | De gældende indstillinger, hver med en linje om sig. |

`h` åbner sidens hjælp, som forklarer hver række; `t` går tilbage til optimeringssiden.

## Risici

- **En komprimering fjerner detaljer.** Modellen læser måske filer igen, spørger igen og laver nogle gange en fejl. Panelet komprimerer selv som standard, og sidens hjælp siger, hvad det koster; hvor arbejdet har brug for detaljerne, så slå `Selv` fra for et tip i stedet.
- **Ventetiden.** En komprimering tager omkring 80 sekunder. Den starter ved en rundes slut, og en besked, du skriver imens, venter i kø.
- **Tippet kunne blive irriterende**, hvis det kom ofte. Spærren over bunden og pausen på 10 minutter tynder det ud, og det kommer én gang pr. cyklus.
- **Claude Code kan ændre sin egen komprimering.** Loftet på 90% og målingen af bunden afhænger ikke af, hvordan den komprimerer.

## Hvad den ikke gør

- **Flere faste niveauer.** Spærren over den seneste bund erstatter dem, på ethvert vindue.
- **Komprimere subagenter.** Kun hovedsamtalen.
- **Komprimere midt i en runde.** Kun ved en rundes slut.
- **Ændre Claude Codes indstillinger eller miljøvariabler.** Dens egne indstillinger er modens, i `/config`.
- **Komprimere ved inaktivitet.** Det gør Claude Code selv, efter omkring en time.

## Omkostninger og data

- **Siden koster intet.** Den læser det forbrug, Claude Code rapporterer for sessionen; intet modelkald, intet netværkskald.
- **En komprimering koster et resumékald**, kørt i din session, som var det skrevet: omkring $0.41 ved 452k tokens på Claude Opus 5.5 i vores live-tjek (til API-priser).
- **Hvad den gemmer:** de globale indstillinger i Claude Codes brugerindstillinger (`/config`) og denne sessions to sæt indstillinger i sessionens optegnelse i modens eget lager. Ingen tekst fra samtalen.
