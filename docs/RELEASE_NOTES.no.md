# Utgivelsesnotater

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
