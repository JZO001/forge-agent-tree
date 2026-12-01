# Release-opmerkingen

## 0.2.1 (2026-11-30)

De standaardwaarden van de contextpagina, twee wijzigingen aan het Tokendieet en de grote themabestanden van de kennisbank.

- **De optimalisator splitst grote themabestanden:** `► plan` neemt nu ook elk themabestand boven zijn groottelimiet en splitst het per sectie, woord voor woord, in bestanden op hetzelfde niveau; de kaart van de kern noemt elk nieuw bestand in de rij van zijn ouder. Een bestand dat zich niet laat delen, een bestand dat een splitsing boven de limiet zou laten, en een splitsing die je weglaat, blijven heel, en worden niet opnieuw voorgesteld tot ze met een tiende zijn gegroeid. `plan` met het pad van een bestand plant het opnieuw (zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md)).
- **De controle komt tot rust na één opruiming:** koppen en de kopregel van een gesplitst bestand tellen niet meer als herhalingen, en een bevinding die de opruiming bewust houdt, wordt vastgelegd en buiten het oordeel gelaten tot haar tekst verandert.
- **De kennisbankpagina zegt wat ze doet:** de regels van de optimalisator noemen de splitsing van de themabestanden, en dat de volledige ronde alleen herformuleert; `► plan` pulseert voor een themabestand boven zijn limiet; een tegenstrijdigheid staat onder de laatste controle als iets waarover jij beslist, en waar het de leerregel van het beleid is, noemt de pagina de rij `Leren` die haar beslecht. Terwijl de beurt van Claude loopt, pulseert er niets op de pagina.
- **Een kern zonder de leerregel blokkeert de pagina niet meer:** de begeleide start eindigt zodra er een kern met een beleid is. Een blauwe regel zegt dat Claude dan alleen op verzoek leert. Na een `write` die niets schreef, komt `► schrijven` maar één keer terug.

- **Standaard zelf comprimeren:** bij de drempel voert de mod nu aan het eind van een beurt zelf `/compact` uit (`Zelf` op de contextpagina staat aan). Zet het uit voor de tip in plaats daarvan. Een compressie kost een samenvattingsaanroep, en details gaan verloren.
- **Standaard gelden de instellingen van deze sessie:** een nieuwe sessie start met `Deze sessie` gekozen op de contextpagina, dus een wijziging daar blijft in die sessie. Om de instellingen ook voor nieuwe sessies te wijzigen, kies je eerst `Globaal`, of stel je ze in via `/config`.
- **De help van de contextpagina** zegt dat ook.
- **Het Tokendieet houdt zich aan de projectmap:** als er een optie veranderde terwijl Claude in een submap van het project werkte, zag de mod die submap aan voor het project. De pagina `Tokendieet` mat dan geen sessies en toonde niets als weggelaten, en de weggelaten tools kwamen terug in de sessie tot die opnieuw werd gestart. De mod houdt zich nu aan de map waarin de sessie startte.
- **Het Tokendieet, alles in één keer:** op de pagina `Tokendieet` laat `► alle weglaten` naast de naam van een groep alle voorstellen van die groep weg, en zet `↺ alle terugzetten` naast `Weggelaten` ze allemaal terug.
- **Video's:** vier korte video's met Engelse uitleg laten de agentboom, de kennisbank, de contextpagina en het Tokendieet zien. De README en de drie gidsen linken ernaar.

## 0.2.0 (2026-11-30)

De kennisbankskills, de optimalisatiepagina, het Tokendieet en comprimeren vanuit het paneel.

- **Kennisbankskills:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` en `/forge-kb-optimize` zetten de instructiebestanden op die Claude Code in elke sessie laadt, controleren ze, laten ze groeien en splitsen ze (zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md)).
- **De optimalisatiepagina** (`t`): een rij voor elke techniek, de kennisbank, de context en het Tokendieet, elk met een eigen pagina.
- **De kennisbankpagina:** wat elke sessie laadt, het oordeel van de laatste controle, een knop voor elke skill, een begeleide start voor een nieuwe kennisbank, de eigen groottelimieten van elk project en opties om zelf te controleren of te leren (standaard uit, omdat ze tokens kosten).
- **Het Tokendieet:** het meet wat elk verzoek meedraagt dat het project nooit gebruikt, en laat ongebruikte tools en MCP-servers met één druk weg (`► weglaten`, `↺ terugzetten`). Een agent die steeds tegen dezelfde fout aanloopt, krijgt een gele `↻` en de telling (zie [TOKEN_DIET.md](TOKEN_DIET.nl.md)).
- **Regelbewijs:** het leren schrijft voor elke regel die het toevoegt een kleine detector, en de controle meldt de regels die recente sessies tegenspreken.
- **Comprimeren vanuit het paneel:** de `▾` vóór het contextaandeel opent een bevestiging, `► nu comprimeren`.
- **Comprimeren bij een drempel:** de contextpagina toont wanneer comprimeren loont. Standaard geeft het paneel een hint (de `▾` pulseert, één keer een geluid en een toast); met een schakelaar aan comprimeert de mod zelf aan het einde van een beurt. De instellingen kunnen globaal zijn of van deze sessie zelf.
- **Elke pagina heeft een eigen help,** en elke help en pagina die hoger is dan het paneel bladert met `j` en `k`.
- **De kleuren van de pagina's:** wat ingedrukt kan worden is cyaan met zijn teken; een resultaat krijgt de kleur van wat het betekent.
- **Het lopende licht van de balken** is een zeer lichte tint van de eigen kleur van de balk, beter te zien.
- **Een comprimering wordt gezien zonder `session.compact` te hooken,** zodat de hook van een andere plugin op die gebeurtenis niet langer bij elke comprimering een melding brengt.
- **De gidsen** verhuisden naar `docs/` en zijn vertaald in alle 24 talen van het paneel, de README ook, met bovenaan een regel met talen; de help van een pagina verwijst naar de gids in de taal van het paneel.

## 0.1.1 (2026-11-23)

Fixes na een livetest van de eerste release, plus een nieuwe taal.

- **Themawijzigingen bereiken de HUD meteen.** De look (thema, verminderde beweging) wordt elke seconde gelezen, zodat `/theme` de Forge HUD binnen een seconde opnieuw kleurt in plaats van na maximaal 10.
- **De regel boven de prompt** (met het paneel gesloten) is herschreven naar de regel van token-weather: het weerwoord, het contextaandeel, de sparkline en de verandering van de laatste beurt, met de contextbalk in plaats van de strepen van token-weather. Als de eigen regel van token-weather in beeld is, stapt de onze opzij; het deel met de agents verschijnt alleen zolang er iets werkt of wacht.
- **Bladeren met het toetsenbord houdt de focusring op de bladerknoppen.** Herhaaldelijk op `▼` drukken bladert verder, `+ n meer` landt op `▼`, en de ring springt niet langer naar de `✎` van een rij of naar de toetsenrij.
- **Een nieuwe optie, Interval** (meldingenpagina en `/config`): de tijd tussen twee meldingen van één soort, `0`, `5`, `10` (standaard), `20`, `30` of `60` s. Het was een vaste 30 s, die een tweede „Beurt klaar” te lang tegenhield. De wachttijd van de host volgt het interval.
- **Het einde van de hoofdbeurt meldt en klinkt alleen voor een beurt die jij startte.** Esc indrukken, of het wekken door een achtergrondtaak of een geplande prompt, beëindigt een beurt stil.
- **Werk dat over `/clear` of `/resume` heen loopt, gaat niet meer verloren.** Lopende workflow-runs (heel, met hun klare agents) en lopende agents verhuizen naar de nieuwe boom.
- **Een agent die op je toestemming wacht, toont nu als wachtend.** De lijst van de engine meldt zo'n agent het hele dialoogvenster lang als bezig, zodat de rij de spinner hield. Nu toont de rij ongeveer een seconde nadat het dialoogvenster opent de gele, knipperende `‖`, met de logregel, de sonar en de melding „Agent wacht”, en gaat terug naar werken als je antwoordt. In de automodus tonen de beslissingen van de classifier geen wachttijd.
- **Kroatisch** (`hr`) komt erbij als taal: 24 in totaal.
- Release-opmerkingen (dit bestand) en de versieregel van de help.

## 0.1.0 (2026-11-20)

Eerste release.

- Het zijpaneel **Agent Tree // Forge**: de agents van de sessie als live boom, met de header (model, effort, context, limieten, advisor, team), het log en de toetsenrij.
- Keuzepanelen voor het hoofdmodel, de effort en de advisor, voor nieuwe subagents en voor een draaiende subagent; berichten aan een subagent.
- Workflow-runs als één rij elk, ingeklapt of geopend; de hele boom een pagina tegelijk.
- De Forge HUD-look met zijn beweging, en sci-fi-geluiden.
- Meldingen (het eigen kanaal van de gebruiker, een Windows-melding waar Claude Code er geen heeft), elke gebeurtenis met zijn eigen schakelaar.
- 23 talen, lichte en donkere thema's, een schakelaar voor verminderde beweging.
- Een optionele dagelijkse controle op een nieuwere versie, uit te zetten met de optie Automatisch bijwerken.
