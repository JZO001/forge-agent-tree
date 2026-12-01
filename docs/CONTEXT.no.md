# Kontekst

> **Nytt i 0.2.0.** Kontekstsiden i panelet: samtalens kontekst med ett blikk, en komprimering med ett trykk, og, når konteksten har vokst dit der det lønner seg å komprimere, selve komprimeringen, eller, med en bryter, bare et tips. Den leser det Claude Code rapporterer om økten. Siden 0.2.1 er den automatiske modusen på som standard: den kjører `/compact`, et sammendragskall som koster tokens. Slått av kjører siden ingenting som koster tokens med mindre du bekrefter en komprimering.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: kontekstsiden, 1 minutt 4 sekunder"></a><br>En video på 1:04, fortalt på engelsk.</p>

Hver forespørsel Claude Code sender, bærer hele samtalen. Prompt-cachen gjør hvert token billig, men samtalen leses på nytt i hver forespørsel, så en lang samtale koster mer for hver runde. En komprimering erstatter samtalen med et sammendrag, og hver forespørsel etter den bærer mindre. Claude Code komprimerer selv bare nær kontekstvinduets grense, eller etter omtrent en time uten aktivitet. På et vindu på 1M etterlater det en lang strekning der hver forespørsel betaler for flere hundre tusen tokens.

Kontekstsiden viser hvor samtalen står, og sier når en komprimering ville spare mer enn den koster. Hvordan vi priset den på virkelige utskrifter, står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#komprimering-ved-en-terskel).

## Innhold

- [Hva en komprimering gjør](#hva-en-komprimering-gjør)
- [Kom i gang](#kom-i-gang)
- [Slik virker det](#slik-virker-det)
  - [Terskelen og bunnen](#terskelen-og-bunnen)
  - [Når den venter](#når-den-venter)
  - [Tipset](#tipset)
  - [Selv](#selv)
- [Innstillingene](#innstillingene)
  - [Globalt eller denne økten](#globalt-eller-denne-økten)
- [Hva du vinner, og når](#hva-du-vinner-og-når)
- [Panelets side](#panelets-side)
- [Risikoer](#risikoer)
- [Hva den ikke gjør](#hva-den-ikke-gjør)
- [Kostnad og data](#kostnad-og-data)

## Hva en komprimering gjør

- **Hver forespørsel leser hele samtalen** fra prompt-cachen. På Claude Opus 5.5 koster en cache-lesing $0.20 per million tokens, så en samtale på 450k tokens koster omtrent $0.09 per forespørsel bare for å bli lest, før noe arbeid.
- **`/compact` sender samtalen til modellen én gang og ber om et sammendrag.** Samtalen fortsetter fra sammendraget. I live-sjekken vår ble 452 567 tokens til 17 005 på 48 sekunder, for omtrent $0.41.
- **Det en forespørsel bærer rett etter den, er bunnen:** verktøyene, instruksjonene og sammendraget. I utskriftene våre var den 67–139k tokens.
- **En komprimering har sin pris:** sammendragskallet, den nye bunnen skrevet til cachen, en ventetid (83 sekunder i medianen av utskriftene våre), og detaljer som går tapt, så Claude kan lese filer på nytt.
- **Claude Code komprimerer selv** nær vinduets grense (ved 93–97% i utskriftene våre), og etter omtrent en time uten aktivitet, rett før cachen utløper.

## Kom i gang

Trykk `t` i panelet, deretter `Kontekst`. Det er ingenting å sette opp: som standard komprimerer panelet selv ved 50%, med denne øktens egne innstillinger.

1. Sidens første rad, `Kontekst`, viser andelen og antallet tokens. Trykk på den for å komprimere nå: et panel ber deg bekrefte (`► komprimer nå`).
2. Ved terskelen kjører panelet `/compact` ved slutten av runden; loggen noterer det.
3. For å bestemme selv, slå av `Selv`: da kommer et tips i stedet (en toast, et fallende klokkespill, `▾` i toppen som pulserer), og du åpner siden og bestemmer deg.

`▾` foran kontekstandelen i toppen åpner den samme bekreftelsen fra treet.

## Slik virker det

### Terskelen og bunnen

Ved slutten av hver hovedrunde leser panelet konteksten Claude Code målte for den runden, og sammenligner den med et punkt:

- **Punktet** er det største av to: terskelens andel av vinduet (50% som standard), og den siste bunnen pluss 200k tokens.
- **Aldri over 90%:** der kommer Claude Codes egen komprimering først, så panelet overlater det til den.

Tre eksempler, med en bunn på 78k tokens:

| Vindu | Terskel | Punktet |
|---|---|---|
| 1M | 50% | 500k tokens (terskelen) |
| 1M | 20% | 278k tokens (bunnen + 200k) |
| 200k | hvilken som helst | ingen: bunnen + 200k ligger over 90%, så Claude Codes egen komprimering er nok |

**Bunnen** er den første målte forespørselen etter en komprimering. Inntil en komprimering er sett, er den øktens første måling, høyst 100k tokens (en økt som er gjenopptatt eller lastet inn på nytt, måler hele samtalen først). Mellom en komprimering og neste forespørsel finnes det ingen ennå: siden sier `måles ved neste forespørsel`.

### Når den venter

Panelet bestemmer bare ved slutten av en runde, og bare når alt dette holder:

- konteksten er målt, ikke anslaget `~` som Claude Code gir før et svar;
- ingen subagent eller workflow-kjøring jobber: resultatet ville komme inn i en samtale som allerede er oppsummert;
- ingen komprimering venter eller kjører;
- den siste komprimeringen var for minst 10 minutter siden.

Så å slå på `Selv` starter ingenting i seg selv: slutten av neste svar avgjør. Når konteksten er forbi punktet, sier sidens rad `Neste` hva som kommer: `ved rundens slutt: komprimering`, `ved rundens slutt: tips`, eller `nådd` når tipset allerede har kommet.

### Tipset

Med `Selv` av sier panelet én gang per syklus, det vil si fram til neste komprimering, at det lønner seg å komprimere:

- **en toast:** `Kontekst 52%: å komprimere nå sparer ~$0.08 per forespørsel · ▾ i toppen`;
- **et fallende klokkespill** (`Komprimering` på lydsiden);
- **`▾` i toppen** foran kontekstandelen pulserer, fram til en komprimering;
- **kontekstsiden** viser andelen på raden `Kontekst` i gult med `▲`, og under den `▲ det lønner seg å komprimere: ~$0.08 mindre per forespørsel`; optimeringssidens rad `Kontekst`, og `t` i tasteraden, viser også en `▲`.

Besparelsen er tokenene over bunnen, til modellens pris for cache-lesing. Den er et anslag, før det komprimeringen mister.

### Selv

Med `Selv` på (standard) kjører panelet `/compact` selv ved punktet, ved slutten av runden, som om du hadde skrevet det. Ingen toast og ingen lyd kommer; loggen noterer det (`komprimert (auto · 45%)`). Hvis kommandoen ikke kjører, sier en toast hvorfor.

## Innstillingene

På kontekstsiden, under tilstanden:

| Innstilling | Standard | |
|---|---|---|
| `Terskel` | 50% | Andelen av vinduet der det lønner seg å komprimere: 20% til 90% i trinn på 5, eller av. |
| `Selv` | på | Ved punktet kjører panelet `/compact` selv ved slutten av runden, i stedet for tipset. Det koster et sammendragskall. |
| `Lyd` | på | Tipsets klokkespill, én gang per syklus. Lydsiden slår det også av og på (`Komprimering`). |
| `Toast` | på | Tipsets toast, én gang per syklus. |

Med terskelen av venter de tre andre: de er dempet og beholder verdiene sine. Med `Selv` på venter lyden og toasten. I `/config` heter innstillingene `compactAt`, `compactAuto`, `soundCompact` og `compactToast`.

### Globalt eller denne økten

Raden over dem, `Innstillinger  ○ Global  ● Denne økten`, velger hvilke innstillinger som gjelder for denne økten:

- **Global:** innstillingene ovenfor, de samme i hver økt, slik `/config` lagrer dem. En endring her går inn i `/config`.
- **Denne økten:** øktens egne, atskilt fra `/config`. Den gjelder som standard (siden 0.2.1), så en endring her blir i denne økten.
- **En økt starter med begge like**, hentet fra de globale innstillingene slik de står da, med øktens egne som de gjeldende, og beholder dem i registreringen sin: en `/resume` fortsetter med dem. En endring gjort i en annen økt når nye økter bare der den gikk inn i de globale.

## Hva du vinner, og når

En avspilling av våre egne lokale utskrifter priset regelen før den ble bygd (metoden og tabellene står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#komprimering-ved-en-terskel)):

- **Ved 50%** sparte den 15.2% av hovedsamtalenes kostnad i repositoriet vi målte, og la til 18 komprimeringer og 24 minutter ventetid over 60 dager; på tvers av alle prosjekter på samme maskin 17.5%.
- **Ved 40%** sparte den omtrent fem prosentpoeng mer, men med omtrent halvparten flere komprimeringer og halvparten mer ventetid (28 komprimeringer i stedet for 18). Under 40% vokser besparelsen knapt.
- **Én komprimering betaler seg raskt tilbake i en lang samtale.** I live-sjekken vår kostet en forespørsel på 452k tokens omtrent $0.09 å lese, og en på den nye bunnen på 78k omtrent $0.016. Komprimeringen, omtrent $0.41, var betalt tilbake etter omtrent seks forespørsler.

Den lønner seg mest i lange samtaler på et vindu på 1M som fortsetter etter komprimeringen. Den lønner seg lite eller ingenting i en kort samtale, i en økt som snart er over, eller på et vindu på 200k, der sperren holder den unna. Og den kan koste mer enn den sparer der arbeidet trenger detaljene som nettopp ble diskutert: en lang feilsøkingstråd, en halvferdig endring på tvers av mange filer.

Avspillingens tall er en øvre grense for pengene: den ser ikke filene som leses på nytt etter en komprimering, detaljene som går tapt, eller svarenes kvalitet. Der de betyr mer, slå av `Selv`: panelet gir da bare et tips.

## Panelets side

Trykk `t`, deretter `Kontekst`. Siden, ovenfra:

| Rad | Hva den viser |
|---|---|
| `Kontekst` | Andelen og antallet tokens av vinduet (`~` mens det er anslått), `▲` og en gul andel fra 75% eller med tipset. Trykk på den for å komprimere, etter en bekreftelse. Mens en komprimering venter eller kjører: `‖ i kø`, deretter `komprimerer`. |
| `▲ det lønner seg å komprimere` | Med tipset: hva det sparer en forespørsel å komprimere nå. |
| `Bunn` | Det en forespørsel bar rett etter den siste komprimeringen, eller `måles ved neste forespørsel`. |
| `Neste` | Hvor punktet ligger (`fra ~500.0k`); når konteksten er forbi det, hva som kommer ved slutten av runden; `Claude Codes egen, nær grensen` der punktet ligger over 90%. |
| `Siste komprimering` | Hvor lenge siden, uansett hvem som startet den. |
| `Innstillinger` | Hvilke innstillinger som gjelder: `Global` eller `Denne økten`. |
| `Terskel`, `Selv`, `Lyd`, `Toast` | Innstillingene som gjelder, hver med en linje om seg selv. |

`h` åpner sidens hjelp, som forklarer hver rad; `t` går tilbake til optimeringssiden.

## Risikoer

- **En komprimering fjerner detaljer.** Modellen kan lese filer på nytt, spørre igjen og noen ganger gjøre en feil. Panelet komprimerer selv som standard, og sidens hjelp sier hva det koster; der arbeidet trenger detaljene, slå av `Selv` for et tips i stedet.
- **Ventetiden.** En komprimering tar omtrent 80 sekunder. Den starter ved slutten av en runde, og en melding du skriver i mellomtiden, venter i kø.
- **Tipset kunne bli masete** hvis det kom ofte. Sperren over bunnen og pausen på 10 minutter tynner det ut, og det kommer én gang per syklus.
- **Claude Code kan endre sin egen komprimering.** Taket på 90% og målingen av bunnen avhenger ikke av hvordan den komprimerer.

## Hva den ikke gjør

- **Flere faste nivåer.** Sperren over den siste bunnen erstatter dem, på et hvilket som helst vindu.
- **Komprimere subagenter.** Bare hovedsamtalen.
- **Komprimere midt i en runde.** Bare ved slutten av en runde.
- **Endre Claude Codes innstillinger eller miljøvariabler.** Dens egne innstillinger er moddens, i `/config`.
- **Komprimere ved inaktivitet.** Det gjør Claude Code selv, etter omtrent en time.

## Kostnad og data

- **Siden koster ingenting.** Den leser forbruket Claude Code rapporterer for økten; ingen modellkall, ingen nettverkskall.
- **En komprimering koster et sammendragskall**, kjørt i økten din som om det var skrevet: omtrent $0.41 ved 452k tokens på Claude Opus 5.5 i live-sjekken vår (til API-priser).
- **Hva den lagrer:** de globale innstillingene i Claude Codes brukerinnstillinger (`/config`), og denne øktens to sett med innstillinger i øktens registrering i moddens eget lager. Ingen tekst fra samtalen.
