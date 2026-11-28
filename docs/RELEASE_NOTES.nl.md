# Release-opmerkingen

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
