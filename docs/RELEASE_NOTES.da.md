# Udgivelsesnoter

## 0.1.1 (2026-11-23)

Rettelser efter en live-test af den første udgivelse, plus et nyt sprog.

- **Temaskift når HUD'en med det samme.** Udseendet (tema, reduceret bevægelse) læses hvert sekund, så `/theme` farver Forge HUD om inden for et sekund i stedet for op til 10.
- **Linjen over prompten** (når panelet er lukket) er skrevet om efter token-weathers linje: vejrordet, kontekstandelen, sparklinen og den sidste rundes ændring, med kontekstbjælken i stedet for token-weathers striber. Når token-weathers egen linje er på skærmen, viger vores til side; agentdelen vises kun, mens noget arbejder eller venter.
- **Bladring med tastaturet holder fokusringen på bladreknapperne.** Gentagne tryk på `▼` bladrer videre, `+ n mere` lander på `▼`, og ringen springer ikke længere til en rækkes `✎` eller tasterækken.
- **En ny indstilling, Notifikationsinterval** (notifikationssiden og `/config`): tiden mellem to notifikationer af samme slags, `0`, `5`, `10` (standard), `20`, `30` eller `60` s. Det var fast 30 s, hvilket holdt en anden „Runde færdig“ tilbage for længe. Værtens tilbageholdelse følger intervallet.
- **Hovedrundens afslutning notificerer og lyder kun for en runde, du selv startede.** Et tryk på Esc, eller en baggrundsopgaves eller en planlagt prompts opvågning, afslutter en runde lydløst.
- **Arbejde, der løber hen over `/clear` eller `/resume`, går ikke længere tabt.** Kørende workflow-kørsler (hele, med deres færdige agenter) og kørende agenter flytter med over i det nye træ.
- **En agent, der venter på din tilladelse, vises nu som ventende.** Motorens liste melder en sådan agent som kørende gennem hele dialogen, så rækken beholdt spinneren. Nu viser rækken det gule, blinkende `‖` omkring et sekund efter, at dialogen åbner, med logposten, sonaren og notifikationen „Agent venter“, og går tilbage til arbejdet, når du svarer. I auto-tilstand viser klassifikatorens afgørelser ingen ventetid.
- **Kroatisk** (`hr`) kommer med blandt sprogene: 24 i alt.
- Udgivelsesnoter (denne fil) og hjælpens versionslinje.

## 0.1.0 (2026-11-20)

Første udgivelse.

- Sidepanelet **Agent Tree // Forge**: sessionens agenter som et levende træ, med headeren (model, effort, kontekst, grænser, advisor, team), loggen og tasterækken.
- Valgpaneler til hovedmodellen, effort og advisoren, til nye subagenter og til en kørende subagent; beskeder til en subagent.
- Workflow-kørsler som én række hver, foldede eller åbnede; hele træet en side ad gangen.
- Forge HUD-udseendet med dets bevægelse og sci-fi-lyde.
- Notifikationer (personens egen kanal, en Windows-notifikation, hvor Claude Code ingen har), hver hændelse med sin egen kontakt.
- 23 sprog, lyse og mørke temaer, en kontakt for reduceret bevægelse.
- Et valgfrit dagligt tjek efter en nyere version, slået fra med indstillingen Automatisk opdatering.
