# Utgivelsesnotater

## 0.2.1 (2026-12-01)

Kontekstsidens standardinnstillinger, to endringer i Tokendietten og kunnskapsbasens store emnefiler.

- **Optimalisereren deler opp store emnefiler:** `► plan` tar nå også hver emnefil over størrelsesgrensen sin og deler den opp etter avsnitt, ord for ord, i filer på samme nivå; kjernens kart nevner hver ny fil i forelderens rad. En fil som ikke lar seg dele, en fil som en oppdeling ville etterlate over grensen, og en oppdeling du utelater, beholdes hele og foreslås ikke på nytt før de har vokst med en tidel. `plan` med en fils sti planlegger en på nytt (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md)).
- **Sjekken faller til ro etter én opprydding:** overskrifter og en oppdelt fils innledende linje teller ikke lenger som gjentakelser, og et funn som oppryddingen beholder med vilje, registreres og holdes utenfor dommen til teksten endres.
- **Kunnskapsbasesiden sier hva den gjør:** optimalisererens linjer nevner oppdelingen av emnefilene, og at hele gjennomgangen bare skriver om; `► plan` pulserer for en emnefil over grensen sin; en motsigelse står under siste sjekk som din å avgjøre, og der den gjelder policyens læringslinje, nevner siden raden `Læring` som avgjør den. Mens Claudes runde pågår, pulserer ingenting på siden.
- **En kjerne uten læringsregelen låser ikke lenger siden:** den veiledede starten slutter så snart det finnes en kjerne med en policy. En blå linje sier at Claude da bare lærer på forespørsel. Etter en `write` som ikke skrev noe, kommer `► skriv` tilbake bare én gang.

- **Komprimering av seg selv som standard:** ved terskelen kjører modden nå `/compact` selv ved slutten av en runde (kontekstsidens `Selv` er på). Slå den av for å få tipset i stedet. En komprimering koster et sammendragskall, og detaljer går tapt.
- **Denne øktens innstillinger gjelder som standard:** en ny økt starter med `Denne økten` valgt på kontekstsiden, så en endring gjort der blir i den økten. For å endre innstillingene også for nye økter, velg `Global` først, eller still dem inn i `/config`.
- **Kontekstsidens hjelp** sier det.
- **Tokendietten holder seg til prosjektets mappe:** når en innstilling ble endret mens Claude arbeidet i en undermappe av prosjektet, oppfattet modden den undermappen som prosjektet. `Tokendiett`-siden målte da ingen økter og viste ingenting som utelatt, og de utelatte verktøyene kom tilbake i økten til den ble startet på nytt. Modden holder seg nå til mappen økten startet i.
- **Tokendietten, alt på én gang:** på `Tokendiett`-siden utelater `► utelat alle` ved siden av navnet på en gruppe alle gruppens forslag, og `↺ gjenopprett alle` ved siden av `Utelatt` gjenoppretter alle sammen.
- **Videoer:** fire korte videoer, fortalt på engelsk, viser agenttreet, kunnskapsbasen, kontekstsiden og Tokendietten. README og de tre veiledningene lenker til dem.

## 0.2.0 (2026-11-30)

Kunnskapsbase-skillene, optimeringssiden, Tokendiett og komprimering fra panelet.

- **Kunnskapsbase-skills:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` og `/forge-kb-optimize` setter opp, sjekker, utvider og deler instruksjonsfilene som Claude Code laster inn i hver økt (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md)).
- **Optimeringssiden** (`t`): en rad for hver teknikk, kunnskapsbasen, konteksten og Tokendietten, og hver åpner sin egen side.
- **Kunnskapsbasesiden:** det hver økt laster inn, den siste sjekkens dom, en knapp for hver skill, en veiledet start for en ny kunnskapsbase, hvert prosjekts egne størrelsesgrenser og innstillinger for å sjekke eller lære på egen hånd (av som standard, siden de koster tokens).
- **Tokendietten:** den måler hva hver forespørsel bærer med seg som prosjektet aldri bruker, og utelater ubrukte verktøy og MCP-servere med ett trykk (`► utelat`, `↺ gjenopprett`). En agent som stadig støter på samme feil, får en gul `↻` og antallet (se [TOKEN_DIET.md](TOKEN_DIET.no.md)).
- **Regelbevis:** læringen skriver en liten detektor for hver regel den legger til, og sjekken melder reglene som nylige økter motsier.
- **Komprimering fra panelet:** `▾` foran kontekstandelen åpner en bekreftelse, `► komprimer nå`.
- **Komprimering ved en terskel:** kontekstsiden viser når komprimering lønner seg. Som standard gir panelet et hint (`▾` pulserer, én lyd og ett varsel); med en bryter på komprimerer modden selv ved slutten av en runde. Innstillingene kan være globale eller egne for denne økten.
- **Hver side har sin egen hjelp,** og hver hjelp og side som er høyere enn panelet, blas med `j` og `k`.
- **Sidenes farger:** det som kan trykkes, er cyan med sitt tegn; et resultat får fargen til det det betyr.
- **Stolpenes løpende lys** er en svært lys nyanse av stolpens egen farge, lettere å se.
- **En komprimering oppdages uten å hooke `session.compact`,** så en annen plugins hook på den hendelsen gir ikke lenger et varsel ved hver komprimering.
- **Veiledningene** flyttet til `docs/` og er oversatt til alle panelets 24 språk, README også, med en språklinje øverst; en sides hjelp lenker til veiledningen på panelets språk.

## 0.1.1 (2026-11-23)

Rettelser fra en live-test av den første utgivelsen, pluss et nytt språk.

- **Temaendringer når HUDen med en gang.** Utseendet (tema, redusert bevegelse) leses hvert sekund, så `/theme` gir Forge HUD nye farger i løpet av ett sekund i stedet for opptil 10.
- **Linjen over ledeteksten** (med panelet lukket) er skrevet om etter token-weathers linje: værordet, kontekstandelen, sparkline-grafen og den siste rundens endring, med kontekststolpen i stedet for token-weathers striper. Når token-weathers egen linje er på skjermen, viker vår; agentdelen vises bare mens noe jobber eller venter.
- **Blaing med tastaturet holder fokusringen på blaknappene.** Gjentatte trykk på `▼` blar videre, `+ n til` lander på `▼`, og ringen hopper ikke lenger til en rads `✎` eller til tasteraden.
- **En ny innstilling, Intervall for varsler** (varslingssiden og `/config`): tiden mellom to varsler av samme type, `0`, `5`, `10` (standard), `20`, `30` eller `60` s. Den var fast 30 s, noe som holdt et andre «Runde ferdig» tilbake for lenge. Vertens tilbakeholding følger intervallet.
- **Slutten på hovedrunden varsler og lager lyd bare for en runde du startet.** Et trykk på Esc, eller at en bakgrunnsoppgave eller en planlagt ledetekst vekker økten, avslutter en runde i stillhet.
- **Arbeid som kjører over `/clear` eller `/resume`, går ikke lenger tapt.** Workflow-kjøringer som pågår (hele, med de ferdige agentene sine) og agenter som kjører, flyttes over til det nye treet.
- **En agent som venter på din tillatelse, vises nå som ventende.** Motorens liste rapporterer en slik agent som kjørende gjennom hele dialogen, så raden beholdt spinneren. Nå viser raden den gule, blinkende `‖` omtrent ett sekund etter at dialogen åpnes, med loggoppføringen, sonaren og varselet «Agent venter», og går tilbake til arbeid når du svarer. I auto-modus viser klassifisererens beslutninger ingen venting.
- **Kroatisk** (`hr`) kommer med blant språkene: 24 i alt.
- Utgivelsesnotater (denne filen) og versjonslinjen i hjelpen.

## 0.1.0 (2026-11-20)

Første utgivelse.

- Sidepanelet **Agent Tree // Forge**: øktens agenter som et levende tre, med toppen (modell, effort, kontekst, grenser, advisor, team), loggen og tasteraden.
- Valgpaneler for hovedmodellen, effort og advisor, for nye subagenter og for en subagent som kjører; meldinger til en subagent.
- Workflow-kjøringer som én rad hver, foldet eller åpnet; hele treet en side om gangen.
- Utseendet Forge HUD med sin bevegelse, og sci-fi-lyder.
- Varsler (personens egen kanal, et Windows-varsel der Claude Code ikke har noen), hver hendelse med sin egen bryter.
- 23 språk, lyse og mørke temaer, en bryter for redusert bevegelse.
- En valgfri daglig sjekk etter en nyere versjon, slått av med innstillingen Automatisk oppdatering.
