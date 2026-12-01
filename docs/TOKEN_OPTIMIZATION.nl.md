# Tokenoptimalisatie

We werken aan manieren om in Claude Code minder tokens te verbruiken zonder slechtere antwoorden te krijgen. Deze pagina legt elke techniek openlijk vast, zodat iedereen onze beweringen kan nagaan:
- wat we deden;
- wat we maten;
- wat het kostte;
- wat er misging.

De methoden zijn voor elk project geschreven. De cijfers komen van de projecten die we maten, en zijn als voorbeelden gelabeld.

| Techniek | Status |
|---|---|
| [Kennisbankoptimalisatie](#kennisbankoptimalisatie) | **Sinds 0.2.0 in de mod.** Vier skills en een pagina in het paneel zetten de kennisbank van een project op, controleren haar, houden haar actueel en optimaliseren haar (zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md)). Een gedragstest op echte codeertaken vond de splitsing veilig voor de kwaliteit, terwijl de besparing van het project afhing ([Voorbeeld 4](#voorbeeld-4-gedragstests-op-echte-codeertaken-november-2026)), en een week echt werk na de splitsing van deze repository bespaarde 20% van de kosten ervan ([Voorbeeld 5](#voorbeeld-5-een-week-echt-werk-na-de-splitsing-november-2026)), dus de optimalisator schat de balans voordat hij splitst ([De balans van de optimalisator](#de-balans-van-de-optimalisator)). De methode hieronder werkt ook met de hand. Niets wat tokens kost draait tenzij je het start, of een van twee opties aanzet die standaard uit staan. |
| [Tokendieet](#tokendieet) | **Sinds 0.2.0 in de mod.** Een pagina in het paneel meet wat elk verzoek meedraagt dat de sessies van een project nooit gebruiken, biedt aan de ongebruikte tools en MCP-servers met een druk op de knop weg te laten, en markeert een agent die steeds tegen dezelfde fout aanloopt (zie [TOKEN_DIET.md](TOKEN_DIET.nl.md)). Het roept geen model aan en kost geen tokens. |
| [Compressie vanaf een drempel](#compressie-vanaf-een-drempel) | **Sinds 0.2.0 in de mod.** Aan het eind van een beurt, waar de context een drempel heeft bereikt (standaard 50%) en 200k tokens boven de laatste basis is gegroeid, comprimeert het paneel zelf (standaard aan sinds 0.2.1), of, met die schakelaar uit, zegt het dat comprimeren loont (zie [CONTEXT.md](CONTEXT.nl.md)). Een replay van echte transcripten schatte de besparing bij 50% op 15–18% van de kosten van de hoofdgesprekken, vóór wat een compressie verliest. |
| [Delegatiehints: model en effort voor deeltaken](#delegatiehints-model-en-effort-voor-deeltaken) | **Onderzoek, afgesloten.** Drie stappen zijn gemeten (november 2026). Het model volgt de hint als het delegeert, maar het delegeert zelden, en bij taken van één prompt bespaarde delegeren niets. Bij zoekvragen kwam het kleine model op gemiddelde effort binnen onze lat van het grote, tegen 3% van de kosten. In een A/B-test op realistische taken delegeerde het model één keer in 60 sessies, en noch de hint noch routering door de mod verlaagde de kosten ([Wat de A/B-test toonde](#wat-de-ab-test-toonde)). Er is niets gebouwd. |

## Kennisbankoptimalisatie

### Het probleem

Claude Code laadt het instructiebestand van een project in **elke** sessie: `CLAUDE.md`, en via dat bestand `AGENTS.md`. Elke algemene subagent en elke workflow-agent laadt het opnieuw. Zo'n bestand groeit met het project, tot het grootste deel maar voor enkele taken relevant is. In de eerste repository die we maten, was het 91 KB geworden, ongeveer 30 000 tokens, geladen in elke sessie en elke agent.

### De aanpak

- **Een kleine kern** die elke taak nodig heeft, blijft in het instructiebestand.
- **Themabestanden** (`AI/*.md`) nemen de rest, één thema per bestand.
- **Een kaart** in de kern noemt, voor elk themabestand, de taken waarvóór het lezen ervan verplicht is.
- **„Always”:** een paar regels die elke taak moet naleven, en die door thema's heen lopen, krijgen een samenvatting van één regel in de kern, met een verwijzing naar hun bestand.

Hoe de skills van de mod dit opzetten en op orde houden, staat in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md). Dit hoofdstuk behandelt nog twee dingen:
- de methode om een bestaand, groot geworden instructiebestand naar deze indeling te verplaatsen, zonder iets te verliezen;
- hoe je vaststelt of de verhuizing zich terugbetaalde.

### De methode

1. **Maak een back-up.** Elke run kopieert eerst de bestanden die hij zal aanraken. Instructiebestanden worden vaak door git genegeerd of zijn niet gecommit, dus op git kan niet worden gerekend om ze te herstellen.
2. **Maak vooraf een inventaris.** Breek de kennisbank op in atomaire items, elk een regel, besluit, feit, les, procedure of verwijzing. Elk item heeft:
   - een uitspraak van één zin;
   - een sterkte: must, should of info;
   - een exact citaat uit de bron, met zijn regel;
   - een datum, wie het besloot, en de reden, als de tekst ze geeft.

   Een script controleert dat elk citaat woordelijk in de bron staat en dat elke kop en alinea gedekt is.
3. **Fase 1: woordelijk verplaatsen.** De secties verhuizen ongewijzigd naar themabestanden. Alleen de kaart van de kern, haar samenvattingen van één regel („Always”) en haar werkregels zijn nieuwe tekst. Een script controleert dan dat elke niet-lege regel van het oude bestand ongewijzigd in de nieuwe bestanden staat.
4. **Vergelijk achteraf.** Omdat de verhuizing woordelijk is, kan de geciteerde regel van elk item mechanisch worden gevonden. Zijn laadvoorwaarde komt uit de kaart:
   - **in de kern gehouden:** altijd geladen;
   - **teruggezet naar een themabestand:** alleen op zijn trigger geladen;
   - **onbereikbaar:** geen enkele trigger leidt ernaartoe;
   - **verloren.**
5. **Fase 2: inkorten, zorgvuldig.**
   - **Wat weggaat:** herhalingen, verouderde tekst, verwijzingen naar een sectie met alleen haar titel, en omslachtigheid.
   - **Wat blijft:**
     - een ontwerpbesluit, ook als de code het uitvoert, omdat de code niet laat zien dat het een eis is;
     - elke regel, elk getal, elke voorwaarde, reden en datum.
   - **Het wijzigingslog:** elke wijziging komt erin, met haar soort, de oude tekst woord voor woord, de nieuwe tekst en waarom.
   - **De controle:** een script controleert dat elke regel van de oude bestanden er nog is of in het log is verantwoord. Het speelt het log dan opnieuw af: elke gelogde wijziging, toegepast op de oude tekst, moet exact de nieuwe tekst geven.
6. **Neem het kennisexamen af.** Dezelfde vragen gaan naar de oude en de nieuwe kennisbank, om te zien of het model de regels nog vindt en toepast (details hieronder).
   - Het is zijn kosten waard na een splitsing.
   - Voer het na een inkorting alleen uit op de bestanden die minstens 10% kleiner werden.

#### Het kennisexamen

- **Vragen uit de oude inventaris:** een paar over de kern en over elk themabestand. Ons eerste examen had 60 vragen, 8 over de kern en 4 per themabestand.
  - **Scenariovragen** (44 van de 60): een realistische kleine taak waarvan het juiste antwoord van een regel afhangt, zonder die te noemen. Bijvoorbeeld: „je voegt `started 3m ago` toe aan een agentrij: welke kleur krijgen `3m` en `ago`?”
  - **Herinneringsvragen** (16 van de 60).
  - Elke vraag heeft een antwoordsleutel en een „fout als”-voorwaarde.
- **Twee sandboxes.** Beide zijn lokale klonen van de repository zonder remote. De ene bevat het oude instructiebestand, de andere de nieuwe kern en themabestanden.
- **Verse headless sessies.** Elke vraag draait in een nieuwe `claude -p`-sessie in elke sandbox, tweemaal:
  - alleen de tools Read, Grep en Glob zijn beschikbaar;
  - geen MCP-servers, en geen opgeslagen sessie.

  Het log van de sessie toont welke themabestanden het model las.
- **Blind beoordelen.** Een aparte sessie in een neutrale map beoordeelt de vier antwoorden op elke vraag tegen de sleutel. Ze ziet ze onder door elkaar gehusselde labels en leert nooit welke kennisbank wat schreef.
- **Regressie:** de oude kennisbank scoort gemiddeld minstens een half punt beter, waarbij geslaagd als 1 telt, gedeeltelijk als 0.5 en mislukt als 0.

### De besparing schatten

De besparing kan vóór de splitsing worden geschat, uit de eigen geschiedenis van het project, zonder modelaanroep. Claude Code bewaart een lokaal transcript van elke sessie (`~/.claude/projects/<project>/`). Elk modelverzoek daarin legt zijn tokens vast:
- naar de promptcache geschreven;
- eruit gelezen;
- niet-gecachte invoer;
- uitvoer.

De schatting speelt dat eerdere werk opnieuw af alsof de kleinere kern er had gestaan.

- **Het verschil per lading (Δ):** hoeveel tokens minder het altijd geladen deel meedraagt. Bestandsgroottes geven een gratis schatting; twee korte headless runs, een per indeling, meten het.
- **Welke verzoeken het instructiebestand meedragen:**
  - de hoofdsessie, algemene subagents en workflow-agents laden het;
  - ingebouwde zoekagents (zoals Explore en Plan) en gidsagents niet.
- **Geschreven of gelezen:**
  - Bij een koude start wordt het bestand naar de cache geschreven. Dat geldt voor een nieuwe sessie of agent, het eerste verzoek na een compressie en een verlopen cache. Met de levensduur van één uur kost een schrijfactie tweemaal de invoerprijs.
  - Bij elk ander verzoek wordt het gelezen, tegen een kleine fractie van de invoerprijs.
  - Het gebruik van elk verzoek toont welk van de twee.
- **De advisor** leest het doorgestuurde transcript ongecachet, dus elke raadpleging betaalt voor het bestand tegen de invoerprijs van het advisormodel.
- **Wat terugkomt:**
  - De themabestanden die een taak leest, blijven in de rest van die context.
  - Ze lezen kan extra beurten kosten, en elke extra beurt leest de hele context opnieuw.

**Zonder geschiedenis** (een nieuw project, of een instructiebestand gekopieerd uit een ander project) valt er niets opnieuw af te spelen. De controle toont dan:
- de winst per gebeurtenis: een verzoek uit de cache, een koude start, een nieuwe agent, een advisorraadpleging;
- generieke voorbeeldsessies, als voorbeelden gelabeld.

Ze zegt ook dat er nog geen projectgegevens zijn, en dat het na een paar dagen werk de moeite waard is een echte schatting uit te voeren.

#### Voorbeeld: de eerste repository

Dit is een projectie, geen meting. Ze neemt twee dagen werk aan de repository vóór de splitsing ($497 tegen API-prijzen) en berekent ze opnieuw met de bestandsgroottes erna.

| Themabestanden gelezen per context | Nettobesparing | Blijft positief zolang de leesacties minder dan dit toevoegen |
|---|---|---|
| geen (de bovengrens) | 6.0% | 12.8% meer beurten |
| 2 | 5.0% | 10.7% meer beurten |
| 4 | 4.0% | 8.6% meer beurten |
| alle 13 | −0.2% | nooit: het verliest zelfs zonder extra beurten |

- **De bovengrens in tokens:**
  - 18% minder naar de cache geschreven;
  - 6.5% minder eruit gelezen;
  - 6.8% minder ongecachete advisorinvoer.
- **Lange hoofdsessies winnen weinig.** Hun context loopt op tot honderdduizenden tokens, dus 30 000 minder is een klein aandeel, en leesacties uit de cache zijn goedkoop.
- **Koude starts winnen het meest:** nieuwe agents, headless runs, een verlopen cache. In de korte headless runs van het examen kostte de nieuwe indeling 44% minder per vraag.
- **Elk themabestand lezen verliest.** De splitsing loont alleen als de triggers precies zijn.
- **Het netto hangt af van twee dingen die nog niet aan echt werk zijn gemeten:**
  - hoeveel themabestanden een context leest;
  - hoeveel beurten dat toevoegt.

  Een latere meting aan echte sessies met de nieuwe indeling vervangt deze aannames. Zoals elke schatting hier draait ze alleen als je erom vraagt. Een week na de splitsing gebeurde dat: [Voorbeeld 5](#voorbeeld-5-een-week-echt-werk-na-de-splitsing-november-2026).

### Wat we leerden (en wat een tool moet doen)

1. **Eerst woordelijk verplaatsen, later inkorten.** Een woordelijke verhuizing kan door een script als verliesloos worden bewezen: 502 van 502 regels bij onze eerste splitsing. Herformuleren kan niet zo worden bewezen, dus komt het tweede, met een wijzigingslog, nadat de eerste fase is goedgekeurd.
2. **Maak altijd een back-up.** In ons eerste project werden de instructiebestanden door git genegeerd, dus git zou ze niet hebben hersteld.
3. **Geef de beoordelaars van de inventaris één rubriek.**
   - Onze zes beoordelaars, elk met een eigen deel, labelden tussen 12% en 85% van vergelijkbare beschrijvende tekst „must”, zodat de tellingen niet vergelijkbaar waren.
   - Alles in één ronde opnieuw beoordelen, met één rubriek en gedeelde voorbeelden, loste het op: 703 must, 4 should, 254 info.
4. **„0 onbereikbaar” bewijst niets** als de kaart en de bestanden uit dezelfde lijst komen: elk bestand is per constructie bereikbaar. Alleen gedragstests tonen of een trigger afgaat bij een echte taak.
5. **Controleer de samenvattingsregels.** De samenvattingen van één regel van de kern zijn nieuwe tekst. Twee van onze eerste zeven waren onnauwkeurig tegenover de bron. De regels die ze verkeerd weergaven:
   - modelnamen en tekens worden niet vertaald;
   - drie weertekens zijn de bekende uitzondering op de regel van één cel.
6. **Noem een trigger naar thema, niet alleen naar bestanden.**
   - Ons examen vond twee triggers die bestanden noemden maar niet het thema. Een vraag over het loggen van meldingen opende nooit het meldingenbestand, dus het model kende een regel niet die precies die hook verbiedt.
   - Beide triggers verbreden loste het op.
   - Voor een regel die door thema's heen loopt en duur is om te breken, werkte een „Always”-samenvatting van één regel in de kern, ook waar het themabestand niet werd geopend.
7. **Eén score kan een kennislacune verbergen.**
   - Bij één vraag faalden beide versies de strikte sleutel. Maar de oude citeerde de verbiedende regel en signaleerde het conflict, terwijl de nieuwe de regel helemaal niet kende.
   - Beoordeel twee dingen apart: **kent** het antwoord de regel, en **houdt** het zich eraan.
   - Als de taak botst met een regel, telt het signaleren van het conflict en vragen als juist.
8. **Het examen vindt ook verloop tussen de kennisbank en de code.**
   - In ons examen opende de nieuwe versie een test en meldde wat hij werkelijk doet: hij test 7 breedtes. Het instructiebestand zei „elke breedte van 36 tot 120”, en de oude versie herhaalde dat.
   - Het leek een regressie. Het was een verkeerde regel, en we corrigeerden de tekst.
   - Een tool moet zulke gevallen als een eigen categorie melden: de kennisbank en de code zijn het oneens.
9. **Beoordelen is ruisig.** Hetzelfde antwoord werd eenmaal als „geslaagd” en eenmaal als „gedeeltelijk” beoordeeld, afhankelijk van de antwoorden die ernaast werden beoordeeld. Herhaal elke vraag, minstens tweemaal per versie, en tel een regressie alleen als ze consistent is.
10. **De runner moet het budget exact respecteren.**
    - Onze eerste herhaling telde de kosten van eerdere runs dubbel en stopte na één run. We repareerden het.
    - Alle eerste pogingen draaien vóór een tweede poging betekent dat een budgetstop nog steeds elke vraag eenmaal beantwoord laat in beide versies.
11. **Experimenteer in een sandbox.** Gebruik lokale klonen zonder remote, geen MCP-servers en alleen-lezen tools, zodat geen testsessie ergens kan pushen, posten of schrijven.
12. **Subagents kunnen verse sessies niet vervangen.**
    - Een subagent werkt in de map van de ouder, krijgt de instructies zoals de ouder, en erft zijn kader.
    - Alleen een aparte headless sessie toont hoe een nieuwe sessie zich met een bepaalde kennisbank gedraagt, en alleen die meldt zijn exacte tokens en kosten.
13. **Wees eerlijk over de besparing.**
    - In het hoofdgesprek wordt het instructiebestand uit de cache gelezen, wat een fractie van een cent per verzoek kost, dus de besparing daar is klein.
    - Ze is groter waar veel agents starten of de cache koud wordt, en elke sessie wint contextruimte.
    - We beloven geen kwaliteitswinst.
    - Bij een abonnement kunnen we niet zeggen hoeveel langzamer de limieten worden gebruikt.
14. **De grote winst is de splitsing. Inkorten is een correctie.**
    - In beide projecten die we maten, verminderde de splitsing de altijd geladen tekst met 86% en 69%.
    - Zorgvuldig inkorten won 0.6% en 2.2%.
    - Zijn waarde is juistheid: verouderde tekst, tegenstrijdigheden en verkeerde verwijzingen verdwijnen.
15. **Werk dus in deze volgorde:**
    1. controleren;
    2. splitsen, als de kern boven haar groottelimiet is en veel ervan bij één thema alleen hoort;
    3. dan opruimen, met de hand of begeleid.
16. **Een kaartrij wordt in elke sessie betaald.** Geef haar alleen het bestand en zijn trigger. Bij een van onze splitsingen kostte een beschrijving in elke rij 6 KB voor zeven rijen.
17. **Speel het wijzigingslog opnieuw af.** Een regelcontrole mist een wijziging die over regels heen loopt. Elke gelogde wijziging toepassen op de oude tekst moet exact de nieuwe tekst geven.
18. **De splitsing deed de kwaliteit bij echte codeertaken geen kwaad.** In 22 echte taken en 44 korte vragen in twee projecten brak de gesplitste versie hoogstens 0.25 regels per run meer, en miste nooit consistent een regel. Twee van haar triggers gingen niet af bij een taak die ze hadden moeten dekken; we scherpten ze aan, en een herhaling las beide bestanden.
19. **Of de splitsing geld bespaart, hangt af van wat een taak terugleest.** De besparing is wat de kern verlaat; de kosten zijn wat een taak terugleest, plus een beurt voor elk bestand dat ze leest. Waar 136 KB de kern verliet, kostten echte taken 20% minder. Waar 35 KB de kern verliet, en twee kleine bestanden ervan in elke run werden gelezen, kostten ze 15% meer.
20. **Houd in de kern wat de meeste taken nodig hebben, en zet kleine bestanden die samen worden gelezen in één bestand.** Een klein bestand dat elke taak leest, bespaart niets: het eindigt toch in de context, en kost er een beurt bovenop.

### Voorbeeld 1: de eerste splitsing (deze repository, november 2026)

> Deze repository houdt zijn instructiebestanden, zijn themabestanden en de werkmap van de optimalisatie lokaal (door git genegeerd), dus de hier genoemde bestanden staan niet op GitHub. Dat is ongebruikelijk: de meeste projecten delen hun kennisbank in de repository, en de init van de mod doet dat standaard.

Alle cijfers komen van één repository, Claude Opus 5.5 op de instellingen van de gebruiker, en API-prijzen. Bij een abonnement wordt hetzelfde werk in plaats daarvan op de gebruikslimieten geteld.

| | Voor | Na |
|---|---|---|
| Altijd geladen instructiebestand | 91 340 bytes | 12 740 bytes (kern) en 13 themabestanden van 3–11 KB |
| Prompttokens van een minimale headless run | 71 962 | 42 031 (**29 931 minder per lading**) |
| Examenscore, na de reparaties uit de lessen hierboven | 0.96 | **1.00** |
| Examenkosten per vraag (gemiddeld) | $0.214 | **$0.12** (44% minder), met 5.5 beurten in plaats van 3.1 |

- **Het cijfer voor prompttokens is een bruto plafond.** Het komt van één run aan elke kant. De nettobesparing per lading is ongeveer 29 900 tokens min wat de taak uit de themabestanden leest.
- **Claude Code schrijft zijn promptcache met de levensduur van één uur.** Op Opus 5.5 kost dat $8 per miljoen tokens, tweemaal de invoerprijs. De kosten van een run kwamen hiermee tot op de cent overeen. Een koude start kost daardoor ongeveer $0.24 minder met de kleinere kern.
- **Het model las het themabestand waartoe een vraag behoorde in 74–76% van de runs.** Waar het dat niet deed, antwoordde het meestal toch correct uit de kern of de code.
- **De 60 vragen van het examen zijn korte vraag-en-antwoordtaken.** Een lange werksessie kan een andere verhouding tonen.

**Wat het kostte om het uit te zoeken:**
- **De inventaris:** zes parallelle agents, in totaal ongeveer 796 000 tokens, meer dan onze eerdere schatting voor een hele run.
- **De sterkte in één ronde opnieuw beoordelen:** ongeveer 164 000 tokens.
- **Het examen schrijven:** ongeveer 203 000 tokens.
- **De twee meetruns:** $0.62.
- **Het examen:** ongeveer $45, met de runs, het beoordelen, een rooktest en een foutieve herhalingspoging die we weggooiden.

**De eenmalige kosten van de inventaris en het examen zijn echt.** Of de optimalisatie zichzelf terugbetaalt, moet aan echt werk worden gemeten, niet worden aangenomen; een week daarvan is gemeten in [Voorbeeld 5](#voorbeeld-5-een-week-echt-werk-na-de-splitsing-november-2026).

### Voorbeeld 2: dezelfde kennisbank inkorten (november 2026)

Twee dagen na de splitsing was de kennisbank gegroeid tot 115 KB. We voerden er fase 2 op uit, zorgvuldig, zoals [de methode](#de-methode) beschrijft, in een sandboxkopie: één modelaanroep per bestand, elk met de nieuwe tekst en zijn wijzigingslog als resultaat.

Wat eruit kwam:
- **44 wijzigingen:** 16 verwijzingen noemen nu een bestand, 14 herhalingen werden een verwijzing naar het bestand dat de regel bevat, 9 verouderde passages en 5 omslachtige.
  - Een van de verouderde passages was een echte fout in de kern: ze telde de talen nog van vóór er een werd toegevoegd.
- **Slechts 0.6% kleiner** (654 bytes van 114 KB). De kern werd helemaal niet korter. De winst is kwaliteit, geen tokens.
- **De kennisbankcontrole had dit voorspeld.** Die controle is nu de skill `forge-kb-check` (zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md)). Haar oordeel over de kern was „met de hand opruimen”, niet „splitsen” of „inkorten”.
- **Bij 28 van de 1 162 inventarisitems was de formulering aangeraakt.** Een onafhankelijke ronde vond er 27 terug in de nieuwe tekst, herformuleerd of samengevoegd. De 28e was een zin geschiedenis, met opzet verwijderd en gelogd. Geen enkele regel werd verzwakt.
- **We sloegen het volledige examen over.** Volgens onze eigen regel draait het alleen op bestanden die minstens 10% krimpen, en geen enkel bestand deed dat.
- **De kosten:** $7.90 (de inventaris van wat sinds de splitsing was toegevoegd $1.45, het inkorten $5.56, de onafhankelijke controle $0.89).

**Wat we leerden:** een pas gesplitste, met de hand bijgehouden kennisbank inkorten levert weinig op. We verwachtten dat het zou lonen bij een die lang ongecontroleerd was gegroeid. Bij een tweede, groter project deed het dat ook niet (hieronder).

### Voorbeeld 3: een tweede, groter project (november 2026)

We probeerden dezelfde stappen op een kopie van een tweede, groter project. Het is een privéproject, dus er worden hier alleen cijfers gegeven; zijn bestanden, inventarissen en rapporten blijven in de sandbox. Zijn kerninstructiebestand was gegroeid tot 50.8 KB, 3.3 keer de standaard groottelimiet van 15 KB. Zijn themabestanden bevatten nog eens 1.56 MB.
- **Fase 1 op de kern** (een woordelijke verhuizing naar nieuwe themabestanden):
  - De splitskaart kwam uit de twee runs van de kennisbankcontrole, samengevoegd en beslecht door één modelaanroep. Een script verplaatste daarna de tekst.
  - **De kern ging van 50.8 KB naar 15.5 KB (−69%).** Zeven nieuwe themabestanden namen de rest, en een regelcontrole vond alle 368 regels.
  - Het oordeel van de controle veranderde van „verder opsplitsen” naar „opruimen”.
- **Een fout onderweg.** In onze eerste poging kwam de kern uit op 19.3 KB, omdat elke nieuwe rij van de kaart een lange beschrijving droeg: 6 KB voor zeven rijen. Een kaartrij wordt in elke sessie betaald, dus ze draagt nu alleen de titel en de trigger.
- **Fase 2, zorgvuldig, op één themabestand van 25 KB: slechts 2.2% kleiner.**
  - 7 wijzigingen: 3 herhalingen en 4 verouderde passages. Een ervan was een echte tegenstrijdigheid: een oude regel tegen een later besluit, die de controle ook had gemeld. Het latere besluit bleef, en de wijziging werd gelogd.
  - Van de 216 inventarisitems van het bestand was bij 9 de formulering aangeraakt: 7 staan er nog, en 2 werden met opzet verwijderd.
- **Een betere controle.** Onze regelcontrole markeerde 3 regels als niet gelogd. Alleen het einde van elk was veranderd, en de gelogde wijziging liep over meerdere regels. Daarom spelen we het log nu ook opnieuw af. Het gaf exact de nieuwe tekst, hier en voor alle 14 bestanden van de eerste repository.
- **De kosten:** $4.73 (de splitskaart $1.06, de controle $0.45, fase 2 $3.22).

**Wat beide projecten tonen:**
- de splitsing bracht de grote winst: −69% van de altijd geladen tekst hier, −86% in de eerste repository;
- zorgvuldig inkorten won in beide weinig aan tokens (0.6% en 2.2%).

Les 14 tot en met 17 hierboven komen uit deze twee projecten.

### Voorbeeld 4: gedragstests op echte codeertaken (november 2026)

Het examen in Voorbeeld 1 stelde korte vragen. Deze test gaf beide indelingen van dezelfde kennisbank echte codeertaken: dezelfde commit, dezelfde prompt, Claude Opus 5.5 op hoge effort, elke taak tweemaal per indeling, elke run in een verse headless sessie in zijn eigen git-worktree.

- **De twee indelingen:**
  - **een bestand:** de kern met elk themabestand woordelijk eraan toegevoegd; een regelcontrole bewees dat elke regel erin stond;
  - **gesplitst:** de kern met zijn kaart, en de themabestanden ernaast.
- **Wat we maten:**
  - **Werkt het:** de eigen controles van het project (hier typecontrole, validatie en 711+ tests; in het tweede project zijn build en tests).
  - **Volgde het de regels:** een lijst van 8 tot 12 regels per taak, geschreven vóór de runs, beoordeeld door een blinde modelaanroep die de diffs onder willekeurige letters zag.
  - **Wat het kostte,** en de grootste context van de run.
  - **Welke themabestanden het las.**
- **De oordeelsregel werd vooraf vastgelegd.** De splitsing „loont” als ze hoogstens 0.5 regels per run meer breekt, nooit consistent een regel mist (gebroken in beide van haar runs terwijl de versie met één bestand hem in geen van beide brak), niet slechter werkt, en niet meer kost.

| | Deze repository | Het tweede project |
|---|---|---|
| Kern, een bestand / gesplitst | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Verliet de kern | 136 KB | 35 KB |
| Korte vragen (kosten) | −44% (het examen, Voorbeeld 1) | −18%; elke indeling gaf 1 zwakker antwoord van 22 |
| Echte taken | 3 taken × 2 indelingen × 2 runs | 2 taken × 2 indelingen × 2 runs |
| Echte taken, kosten | **−20%** | **+15%** |
| Echte taken, grootste context | −29% | +9% |
| Regels gebroken per run, gesplitst min een bestand | +0.17 | +0.25 |
| Consistente missers | geen | geen |
| Werkt | alle 12 runs slaagden voor elke controle | elke run beoordeeld als „goed” |
| **Oordeel** | **loont** | **loont niet, alleen op kosten** |

**Waarom de kosten omsloegen:**
- In deze repository las een taak 4 of 5 themabestanden, 27–46 KB, veel minder dan de 136 KB die de splitsing uit de kern had gehaald.
- In het tweede project had slechts 35 KB de kern verlaten. Een backendtaak las 6 of 7 bestanden terug, een voor een, en had 12 tot 22 extra beurten nodig. Elke beurt leest de gecachete context opnieuw: 1.35 miljoen gecachete tokens in plaats van 1.0 miljoen.
- Twee kleine regelbestanden, elk ongeveer 3 KB, werden in alle vier de gesplitste runs gelezen, backend en frontend allebei. In de praktijk heeft elke taak ze nodig; in de kern hadden ze minder gekost.
- Bij korte vragen was de splitsing in beide projecten goedkoper, omdat er weinig beurten zijn en elke aanroep de kleinere kern draagt.

**Twee triggers misten, daarna gerepareerd.** In deze repository werden twee themabestanden in geen van beide runs gelezen van de taak waartoe ze behoorden: een taak wijzigde een bestaande hook zonder er een toe te voegen, de andere wijzigde een rij die ook de tweede look van het paneel tekent. Geen van beide veroorzaakte meer gebroken regels dan de versie met één bestand. We verbreedden beide triggers zodat ze deze gevallen noemen, en een herhaling van beide taken las beide bestanden ($4.10).

**Fouten in de meting:**
- **De beoordelaar kapte lange diffs af.** De diffs van één taak waren ongeveer 140 KB, omdat de woorden van een taal op één lange regel staan, en onze beoordelaar kapte zijn invoer af op 60 KB. In het begin kreeg elke run van die taak 5 gebroken regels, omdat de diff het werk „niet toonde”. De runner koppelt nu een lange gewijzigde regel op sleutel aan zijn oude versie, en toont alleen de items die veranderden (ongeveer 31 KB, niets afgekapt). Die taak werd opnieuw beoordeeld.
- **Een machinecontrole was te streng.** Ze verwachtte een gewijzigd taalbestand. Een run hergebruikte in plaats daarvan een bestaand woord, wat de blinde beoordelaar terecht accepteerde.
- **Het resultaat van een proefrun stond in de echte resultatenmap,** dus de echte ronde zou die vraag hebben overgeslagen. Proefruns schrijven nu naar hun eigen map.
- **Een procesfout, geen kennislacune:** in de herhaling voerde een run na zijn laatste wijziging de typecontrole niet uit, en liet een typefout achter in zijn eigen nieuwe test. De regel die hij brak staat in de kern, in beide indelingen.

**De kosten:** ongeveer $65 tegen API-prijzen: de echte taken en hun beoordeling $26.0 hier en $19.6 in het tweede project, de korte vragen $13.7, de herhaling van de triggers $4.10, en de voorbereiding ongeveer $1.6.

**Wat het voor een tool betekent:** splitsen is veilig voor de kwaliteit, maar de besparing moet vóór de splitsing worden geschat. De schatting weegt wat de kern verlaat tegen wat de taken van het project zouden teruglezen. Een deel dat de meeste taken nodig hebben, blijft in de kern, en kleine delen die samen worden gelezen, gaan in één bestand.

### Voorbeeld 5: een week echt werk na de splitsing (november 2026)

De projectie onder [De besparing schatten](#de-besparing-schatten) moest aannemen hoeveel themabestanden een context leest, en hoeveel beurten dat toevoegt. Een week na de splitsing in [Voorbeeld 1](#voorbeeld-1-de-eerste-splitsing-deze-repository-november-2026) speelden we het echte werk van die week in deze repository opnieuw af uit zijn lokale transcripten, zonder modelaanroep. Elke modeliteratie telt zoals ze liep, met de kern en de tot dan toe gelezen themabestanden in haar context. Daartegenover staat de kern als één bestand, die bij elke iteratie elk themabestand meedraagt, tegen de prijs die die iteratie voor haar prompt betaalde.

| | Een week echt werk (2026-11-22 tot 2026-11-29) |
|---|---|
| Contexten die de kennisbank meedragen | 125: 34 hoofdsessies tussen compressies, 82 subagents, 9 workflow-agents |
| Modeliteraties | 5 339 |
| Hun werkelijke kosten, tegen API-prijzen | $603.74, en $22.78 voor de advisor |
| Iteraties die de prompt naar de cache schreven | 6.7% (3.4% in de twee dagen die de projectie opnieuw afspeelde) |
| Themabestanden gelezen door een hoofdsessie | gemiddeld 2.5, 1 in de mediaan; geen in de helft ervan |
| Themabestanden gelezen door een subagent | hoogstens 1; geen in 34 van de 91 |
| Beurten die alleen themabestanden lazen | 29, 0.5% van de iteraties, $3.20 |
| **Nettobesparing van de splitsing** | **$122.61, 20.3% van de werkelijke kosten** (32.6% als bovengrens, met elk themabestand op zijn huidige grootte) |

- **Drie tot vijf keer de projectie,** die 4–6% gaf. Het verschil zit in de koude starts: nieuwe subagents, en een cache die tijdens een lange pauze verliep, schreven de hele prompt twee keer zo vaak naar de cache als in de twee dagen die de projectie opnieuw afspeelde. Een schrijfactie kost voor dezelfde tokens 25–40 keer zoveel als een leesactie.
- **Het bleef bij weinig leesacties.** De helft van de hoofdsessies las geen themabestand, en de beurten die er alleen een lazen, waren 0.5% van het werk. Geen van beide risico's die de projectie noemde, deed zich in een volle week voor.
- **Het aandeel beweegt mee met het werk.** Na zes dagen was het 23.8%. Het lange hoofdgesprek van de laatste dag, met een context van enkele honderdduizenden tokens, droeg de kennisbank als een klein deel van zijn prompt, en veertien vertaalagents lazen elk één themabestand.
- **De grenzen:** de themabestanden groeiden tijdens de week, en hun grootte op elk moment is geschat op een rechte lijn tussen drie gemeten punten; de week was niet gemiddeld (veel subagents, livecontroles, vertalingen); en de meting gaat over de kosten, niet over de kwaliteit, die Voorbeeld 4 mat.

### De balans van de optimalisator

De skill `forge-kb-optimize` (0.2.0) bouwt de les van Voorbeeld 4 in. Voordat hij een splitsing voorstelt, schat hij de balans voor één sessie van het project:
- **De steekproef:** de nieuwste 30 verzoeken van het project, uit zijn lokale transcripten. Het model zegt welke van de geplande bestanden elke taak zou lezen; een taak waarvan de tekst niets over haar onderwerp zegt, wordt weggelaten. Zonder vastgelegd werk schrijft het model zelf 15 typische taken.
- **De winst:** elk verplaatst bestand bespaart zijn tokens bij elk verzoek van een sessie die het niet leest.
- **De kosten:** een sessie die het leest, betaalt **4 extra beurten**, elk met een nieuwe lezing van de context van de sessie; en de kaartrij van elk nieuw bestand wordt in elke sessie geladen.
- **De regels:** een bestand dat de helft van de taken zou lezen, blijft in de kern; kleine bestanden die samen worden gelezen, worden er één.
- **Het oordeel:** een splitsing wordt voorgesteld vanaf een nettobesparing van 10% van wat de kern een sessie kost.

**De kalibratie, gratis, op de runs van Voorbeeld 4.** Elke run telde als één taak van de steekproef, met de bestanden die hij werkelijk las:

| Extra beurten per leesactie | Deze repository | Het tweede project |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: splitsen** | **−4.7%: laten** |
| 6 | +52% | −26% |

- 4 is het kleinste gehele getal dat beide projecten hun gemeten teken geeft. De runs zelf namen 1.8 en 2.9 extra beurten per leesactie.
- Met de regels toegepast hield het tweede project zijn twee altijd gelezen regelbestanden in de kern en stelde geen splitsing voor. De drie codeertaken van deze repository wijzigden allemaal het paneel, dus drie themabestanden werden in elke run gelezen, en de regels hadden ze in de kern gehouden.
- **Een steekproef van echt werk is belangrijk.** In de eigen vastgelegde sessies van deze repository (24 stuks) werd geen enkel themabestand door meer dan 21% van de sessies gelezen. Drie taken die allemaal hetzelfde gebied raken, zijn een slechte steekproef.

**De validatie** (headless runs, $3.23):

| Geval | Resultaat |
|---|---|
| De oude kern in één bestand van deze repository (91 KB) | „opsplitsen”, +49.6%: de kern 89.5 → 10.3 KB, 8 nieuwe bestanden; het schrijven verplaatste 509 van 509 regels woord voor woord |
| De oorspronkelijke kern van het tweede project (50.8 KB) | „laat het zoals het is”, +6.2%: de regels die elke taak nodig heeft bleven in de kern; het advies is de groottelimiet te verhogen |
| Een kleine, nette kennisbank (2.9 KB) | niets te splitsen; de volledige ronde vond niets te herstellen |
| De gesplitste kennisbank van deze repository | de opruiming herstelde de 4 verouderde verwijzingen van de controle met 2 wijzigingen; het log speelde exact opnieuw af |

Vier kleine fouten die de runs toonden, werden hersteld: een script dat via de verkeerde shelltool werd gestart, een subagent die een shellcommando probeerde in plaats van te lezen, een onduidelijk bericht voor een lege lijst met wijzigingen, en een lijst die de eerste 80 tekens van een lange regel toonde, zodat een wijziging in het midden niet zichtbaar was.

**Themabestanden boven hun groottelimiet (0.2.1).** Bij het tweede project was de kern na de splitsing in orde, maar de themabestanden waren gegroeid tot 1.7 MB, 14 ervan boven hun groottelimiet van 25 KB, en geen enkele knop raakte ze aan. De optimalisator splitst die nu ook, op één niveau en per sectie, zoals een sessie eerst met de hand had gedaan op verzoek van de gebruiker. Wat het project, en zijn validatie en livecontrole op een kopie van vóór die handmatige splitsing, toonden:
- **De ruimte van de kern telt.** Op de kopie hield het eerste plan elke verplaatsing van de handmatige splitsing aan en ging het veel verder: 62 nieuwe bestanden, waarvan de kaartzinnen de kern boven zijn groottelimiet zouden hebben gebracht. Vier van zijn items werden geschreven. Sindsdien hoort het model hoeveel ruimte de kern heeft, en het volgende plan stelde 7 nieuwe bestanden voor: de kern groeide van 19.1 naar 19.6 KB, binnen zijn limiet van 20 KB. Van 13 bestanden boven de limiet splitste het er 5 en liet het er 8 heel, elk met zijn reden (één sectie zonder subsectie, of door geen enkele vastgelegde sessie gelezen).
- **De splitsing van een themabestand levert weinig tokens op.** Een themabestand wordt alleen betaald als een taak het leest. Elk van de 5 splitsingen werd geschat als een klein verlies, tussen 8k en 128k tokens per sessie ($0.00–0.03), en werd alleen voor de groottelimiet voorgesteld. De groottelimiet heeft toch een reden: de Read-tool van Claude Code geeft ongeveer 25k tokens tegelijk terug, dus een groter bestand wordt nooit in zijn geheel gelezen.
- **De controle draaide in rondjes.** Op het project telde hij na de handmatige splitsing 67 herhalingen: 42 waren koppen die een splitsing bewust laat staan, 4 waren de kopregels van de nieuwe bestanden, 1 was de verwijzer van een verplaatste sectie, 19 waren items van dezelfde vorm die de opruiming al twee keer had laten staan, en 1 was een echte herhaling die bewust bleef. De controle laat koppen en kopregels nu weg, en een bevinding die de opruiming laat staan, wordt vastgelegd en buiten het oordeel gelaten tot haar tekst verandert. Op de kopie kwam het oordeel na de correcties in één opruiming tot rust.
- **Eén keer, niet twee.** Het eerste live plan liet na zijn splitsing 5 bestanden boven de limiet, dus de volgende controle vroeg om nog een plan. Een splitsing die een bestand boven de limiet laat, moet nu verder delen of zeggen waarom dat bestand heel blijft, en een splitsing die de persoon weglaat, wordt vastgelegd als heel gelaten.
- **De kosten:** de validatie op een kopie, $11.21 in headless runs; de livecontrole, ongeveer $5.

### Grenzen van dit experiment

- **Eén model.** Het examen stelde korte vragen; de gedragstest (Voorbeeld 4) gaf echte codeertaken, maar slechts 2 of 3 taken per project, elke run tweemaal per indeling.
- **Het examen draaide alleen op de eerste repository.** Het tweede project werd door een machine en door een onafhankelijke modelronde gecontroleerd, en nam deel aan de gedragstest.
- **Fase 2 is uitgevoerd,** zorgvuldig, op de gesplitste kennisbank van de eerste repository en op één themabestand van het tweede project.
- **De besparingsschatting is een projectie van eerder werk,** geen meting van werk gedaan met de nieuwe indeling.
- **De beoordelaar is zelf een model.**
- **De balans van de optimalisator is gekalibreerd op twee projecten** en een handvol runs. Na een splitsing meet de sectie „Topic file reads” van de controle de echte leesacties.
- **Hierna:** echte werksessies met de nieuwe indeling, gemeten uit de lokale transcripten.

### Waar de gegevens heen gaan

- **Alles draait op je machine,** via je eigen Claude Code. De modelaanroepen zijn die welke Claude Code voor je doet; de mod stuurt nergens anders iets heen.
- **De besparingsschatting** leest alleen de lokale transcripten van Claude Code van het project, en doet geen modelaanroep.
- **De back-ups, inventarissen, rapporten, schattingen en examenresultaten** blijven in het project (`AI/.kb/`).
- **De procedure commit of pusht niets.**
- **Hetzelfde geldt voor de skills van de mod** (zie [PRIVACY.md](../PRIVACY.md)).

## Tokendieet

### Het probleem

Elk verzoek draagt de tools van de sessie mee, niet alleen het gesprek: de beschrijvingen van de ingebouwde tools, een regel voor elke tool die op aanvraag kan worden geladen (de tools van de meeste MCP-servers), de instructies van de MCP-servers, de lijst van skills, de eigen agents. De promptcache maakt dit na het eerste verzoek goedkoop, niet gratis: het wordt bij elk verzoek uit de cache gelezen, opnieuw geschreven telkens als een sessie of een agent start of de cache verloopt, en elke subagent draagt zijn eigen kopie. In een bepaald project wordt veel ervan nooit gebruikt.

### Wat we eerst maten

De lokale transcripten van Claude Code leggen, naast het gesprek, de vorm van elk verzoek vast: zijn systeemblokken, zijn volledige toollijst en de lijsten die het bijvoegt. Wat een project meedraagt en wat het gebruikt, kan dus gratis worden gemeten, zonder verzoek aan de API.

In de repository die we maten (30 interactieve sessies over tien dagen, ongeveer 12 900 verzoeken) droeg het nieuwste verzoek:

| Wat elk verzoek meedraagt | Grootte | Nooit gebruikt in die sessies |
|---|---|---|
| De schema's van de tools (21) | ~24.2k tokens | 4 ingebouwde tools, ~3.6k tokens |
| De lijst van op aanvraag geladen tools (366 namen) | ~3.9k tokens | 15 hele MCP-servers, ongeveer 110 tools, ~1.2k tokens |
| De instructies van de MCP-servers (5) | ~2.2k tokens | alle |
| De lijst van skills (47) | ~6.1k tokens | 42 ervan |
| De lijst van eigen agents (7) | ~1.1k tokens | de meeste |

Ongeveer 4.8k tokens per verzoek konden veilig worden weggelaten (de ongebruikte ingebouwde tools en de regels van de ongebruikte servers), ongeveer 7k met de instructies van de servers. Bij ongeveer 9 000 verzoeken per week en de leesprijs van de cache van het gebruikte model is dat ongeveer $9–13 per week, plus een cache-schrijfactie per sessie. Het is een ondergrens: subagents dragen dezelfde tools.

Dezelfde transcripten tonen hoe vaak een agent vastliep: over 142 interactieve sessies in 24 projecten op dezelfde machine gaf een replay van onze lusregel **0.28 „lijkt vast te zitten”-vensters per 10 sessies**. Van de vier waren er drie echt (dezelfde MCP-timeout vier of vijf keer), een een grensgeval. En het vond bijna geen omgevingsfeit dat het leren waard was (een programma dat ontbreekt, en de vorm die werkt): niet een werd in drie sessies bevestigd. De steekproef is het werk van één zorgvuldig persoon, meestal op een groot model; anderen zien er misschien meer van beide.

Dus legden we, vóór het bouwen, beslissingsgetallen vast: het lusteken zou pas boven één vastgelopen venster per 10 sessies een geluid en een melding krijgen, en omgevingsfeiten zouden alleen worden gebouwd als ze in een derde van de projecten met vijf sessies of meer ontstonden. Geen van beide gebeurde: alleen de teller van het lusteken werd gebouwd, en de feiten wachten.

### Wat een tool weglaten met de cache doet

We controleerden met headless runs op een klein model, ongeveer $0.04 in totaal:

- **Een mod kan een tool uit de sessie halen** (zijn hook `tool.list`): het volgende verzoek draagt 3 schema's minder, of bij een MCP-server de regels van zijn tools in de lijst op aanvraag (92 namen in plaats van 111). De instructies van de servers blijven: die kunnen alleen worden gemeten.
- **Een lopend gesprek houdt de tools die het al heeft gedeclareerd** tot zijn volgende compressie, en zijn cache blijft staan. Tools die alleen vermeld stonden, verlaten de lijst bij de volgende beurt, met een korte notitie aan het gesprek toegevoegd, geen herschrijving.
- **Een hervat gesprek herschrijft zijn cache** ook niet.
- **Een regel van de lijst op aanvraag kost 10–11 tokens** (40–45 tekens).

Dus worden tools alleen op een druk weggelaten, en de pagina zegt dat de wijziging vanaf de volgende sessie of compressie geldt.

### Wanneer een tool wordt voorgesteld

Een tool wordt alleen voorgesteld als sinds zijn laatste gebruik minstens 10 interactieve sessies over minstens 14 dagen zonder hem voorbijgingen; een zeldzame tool die duur is om te missen vraagt het drievoudige. Het werkoppervlak, de eigen tools van de persoon en het web worden nooit voorgesteld.

**Een les uit het bouwen:** de meting houdt de nieuwste 30 sessies bij, en een druk project vult 30 sessies in ongeveer een week (tien dagen in onze repository, acht in een andere). „14 dagen” kon dus nooit worden gehaald, en er zou nooit iets zijn voorgesteld. De volledige geschiedenis is te groot om steeds opnieuw te lezen (enkele honderden megabytes tot een paar gigabytes aan transcripten per project). De oplossing houdt in plaats daarvan een klein grootboek bij: elke gelezen sessie, op zijn dag, en de laatste gebruiksdag van elke tool, 60 dagen lang. Het wordt gevuld door dezelfde incrementele lezing, en laat het bewijs meer dagen beslaan dan het venster. Bij een verse installatie komt het eerste voorstel als twee weken geschiedenis zijn verzameld.

**Wat we live zagen:**

- De meting las 362 MB aan transcripten in ongeveer twee seconden; de volgende lezing, zonder iets nieuws, was onmiddellijk.
- Een weggelaten tool verdween uit de toollijst van een nieuwe sessie: het log van de engine zei `6 removed`, en het aantal MCP-tools in de contextverdeling daalde met de vijf tools van de weggelaten server.
- Een schakelaar werkt meteen: met weggelaten tools vraagt de start of herlading van een mod de engine opnieuw om de tools van de sessie; het aantal ging heen en weer tussen de twee getallen terwijl de schakelaar werd omgezet.
- Twee gedragingen van de engine bepaalden de code: de engine vraagt de toollijst hoogstens eens per beurt, dus een tool die direct na het weglaten wordt teruggezet, komt pas bij de volgende beurt terug; en een eigen lezing van de toollijst door een mod slaat de eigen hook van de mod over, dus de meting laat uit zijn eigen administratie weg wat was weggelaten.

### Bewijs voor regels in de kennisbank

Het leren van de kennisbank kan nu aan een regel over een commando of de omgeving een detector geven: patronen op de shellcommando's en hun uitvoer voor wanneer de regel ertoe doet, wanneer hij standhield en wanneer niet. Het script van het leren neemt een detector alleen aan waar hij in minstens twee van de sessies van het project standhield, en de controle telt elk in de nieuwste 30 interactieve sessies (zie [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.nl.md#bewijs-voor-regels)).

Een betaalde validatie op een klein project met een valkuil ($0.76 in totaal, november 2026): twee sessies op een klein model voerden de tests uit met een commando dat daar faalt, en vonden de vorm die werkt; het leren, op een groot model, schreef het item met zijn bewijs en een detector, en het script nam hem aan op vier sessies. De eerste formulering van de skill maakte het „contradicted”-patroon van de detector precies de fout die de regel leerde, wat hem bevestigt; de formulering werd gerepareerd, en een herhaling gaf een correcte detector. Toen de sessies geen valkuil tegenkwamen, schreef het leren niets, zoals zijn lat zegt.

### Wat het niet doet

Het roept geen model aan, verandert niets zonder een druk, raakt de tools van een lopend gesprek nooit aan, schrijft er geen bestand voor, en stopt nooit een agent. Wat het leest en bewaart, staat in [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compressie vanaf een drempel

### Het probleem

Elk verzoek leest het hele gesprek uit de promptcache. Per token is dat goedkoop, maar het wordt bij elk verzoek opnieuw betaald, dus een lang gesprek kost met elke beurt meer. Een compressie vervangt het gesprek door een samenvatting, en elk verzoek daarna draagt minder mee. Claude Code comprimeert zelf alleen vlak bij de limiet van het venster (bij 93–97% in onze transcripten) of na ongeveer een uur inactiviteit. Bij een venster van 1M kan een gesprek lang daarvoor al honderdduizenden tokens meedragen.

Ook een compressie heeft haar prijs: een samenvattingsaanroep, een nieuwe basis die in de cache wordt geschreven, wachttijd (83 seconden in de mediaan) en details die verloren gaan, zodat Claude misschien bestanden opnieuw leest. De vraag was of eerder comprimeren loont, en vanaf welk punt.

### Wat we eerst maten

De lokale transcripten van Claude Code leggen het verbruik van elk verzoek vast, en elke compressie met de tokens ervoor en erna. De regel kon dus gratis worden nagespeeld, voordat er iets werd gebouwd:

- **De replay:** elk hoofdgesprek, verzoek voor verzoek, met de regel gecontroleerd aan het eind van elke beurt. De eigen compressies van Claude Code blijven waar ze waren, als echte resets.
- **De prijs van een ingevoegde compressie:** het lezen van de context tegen de leesprijs van de cache, een samenvatting ter grootte van de mediaan van de echte compressies (25k tokens) tegen de outputprijs, en het schrijven van de nieuwe basis naar de cache.
- **De basis**, wat een verzoek direct na een compressie meedraagt (vooral de tools en de instructies): de mediaan van de bases die na echte compressies te zien waren, minstens het kleinste verzoek van de sessie plus de samenvatting. Dit is de voorzichtige keuze; alleen het laatste tellen veranderde het resultaat met minder dan één procentpunt.
- **De besparing:** elk later verzoek betaalt niet voor de tokens die de compressie eruit haalde, tegen de prijs die het er werkelijk voor betaalde (cache lezen, cache schrijven of input), en de aanroepen van de advisor evenzo, tot hun eigen input.

**De repository die we maten** (60 dagen: 29 hoofdgesprekken, 6 362 verzoeken, $961 tegen API-prijzen met de advisor; 26 echte compressies):

| Drempel | Nieuwe compressies | Hun prijs | Besparing (verzoeken + advisor) | **Netto** | Aandeel van de kosten | Extra wachttijd |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Alle projecten op dezelfde machine** (131 hoofdgesprekken, waarvan 80 op een venster van 1M, 78 778 verzoeken, $11 811 tegen API-prijzen; 252 echte compressies, waarvan 231 van Claude Code zelf), met een ondergrens van 200k tokens groei:

| Drempel | Nieuwe compressies | **Netto** | Aandeel van de kosten | Extra wachttijd |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

We legden het beslisgetal vóór de replay vast: de functie zou alleen worden gebouwd als een drempel tussen 30% en 60% meer dan 10% van de kosten van de hoofdgesprekken bespaarde. Dat deden ze allemaal. Onder 40% groeit de besparing nauwelijks nog, terwijl de compressies en het wachten wel toenemen; 50% blijft de standaard.

**Wat de replay niet ziet:** de bestanden die na een compressie opnieuw worden gelezen, de verloren details en de kwaliteit van de antwoorden. Ook niet het wachten op subagents die bezig zijn, wat alleen het aantal compressies verlaagt. De cijfers zijn dus een bovengrens voor het geld, en zeggen niets over de kwaliteit. Daarom kwam het paneel eerst uit met standaard een tip (0.2.0); sinds 0.2.1 comprimeert het standaard zelf, en één schakelaar brengt de tip terug.

### De regel

- **De drempel:** een aandeel van het contextvenster, standaard 50%, van 20% tot 90% in stappen van 5, of uit.
- **De ondergrens:** de context moet ook 200k tokens boven de laatste basis zijn gegroeid. De basis lag in de replay op 67–139k tokens, 7–14% van een venster van 1M, maar 35–70% van een venster van 200k, dus zonder de ondergrens zou een lage drempel een venster van 200k na elke beurt comprimeren. Met de ondergrens komt een venster van 200k bijna nooit in aanmerking, en daar volstaat de eigen compressie van Claude Code. Bij een venster van 1M doet de ondergrens boven 30% zelden ter zake.
- **Nooit boven 90%:** daar komt de eigen compressie van Claude Code eerst.
- **Alleen aan het eind van een beurt, gemeten:** niet terwijl een subagent of een workflow-run bezig is (zijn resultaat zou in een al samengevat gesprek terechtkomen), niet terwijl een compressie wacht of loopt, en niet binnen 10 minuten na de laatste.
- **Standaard zelf (sinds 0.2.1):** de mod voert zelf `/compact` uit, zonder geluid of toast. Met de automatische schakelaar uit een tip: de `▾` van de header pulseert, de contextpagina zegt wat nu comprimeren per verzoek bespaart (de tokens boven de basis tegen de leesprijs van de cache), en een geluid en een toast komen één keer per cyclus.
- **Twee profielen:** de globale opties, of de eigen instellingen van de sessie, die sinds 0.2.1 standaard gelden. Een sessie houdt bij haar start een kopie van beide, dus een wijziging in een andere sessie bereikt alleen nieuwe sessies, en een `/resume` gaat verder met wat de sessie had.

### Wat de livecontrole toonde

Een livecontrole op een venster van 1M kostte in totaal ongeveer $4.70, het meeste om de context te vullen:

- **Een verse sessie** startte op 77.8k tokens (8%), dus haar basis was 77.8k, en onder ongeveer 28% (basis + 200k) kon geen tip komen, welke drempel ook.
- **De context vullen** door drie grote bronbestanden te lezen bracht hem op 452k tokens, voor $3.42. We hadden ongeveer 220k tokens en $2–2.50 geschat: de bestandslezer nummert elke regel, en de tekst van de vertaalbestanden is dicht in tokens, dus het werd 374k.
- **De tip** kwam aan het eind van de volgende beurt, bij 45% met een drempel van 40%: een toast dat comprimeren ongeveer $0.07 per verzoek bespaarde (374k tokens boven de basis tegen $0.20 per miljoen), het geluid, de pulserende `▾` en de gele regel op de pagina. De beurt daarna herhaalde de toast noch het geluid.
- **De compressie uit zichzelf** liep aan het eind van de volgende beurt zodra de schakelaar aan stond: 452 567 tokens omlaag naar 17 005 in 48 seconden, voor ongeveer $0.41. Het volgende verzoek mat de nieuwe basis, 78.1k.

Vier dingen die het ons leerde, elk vóór de release opgelost:

- **De mod beslist alleen aan het eind van een beurt**, waar een verse meting binnenkomt en Claude inactief is. De automatische modus aanzetten deed niets tot het volgende antwoord eindigde, wat op een fout leek. De rij `Volgende` van de pagina zegt nu wat er komt zodra de context voorbij het punt is (`einde beurt: compressie`, `einde beurt: tip`, of `bereikt` zodra de tip kwam), niet alleen waar het punt ligt.
- **Tussen een compressie en het volgende verzoek** is er nog geen basis. De pagina zei `nog geen`, wat als een fout las; nu zegt ze `gemeten bij het volgende verzoek`.
- **De `~` van de context** (een schatting tot een verzoek hem meet) ging verloren toen de contextrij naar de pagina verhuisde, zodat de pagina de schatting als meting toonde; hij is terug.
- **Het geluid van de tip** volgde de globale optie in plaats van het geldende profiel, zodat het eigen profiel van een sessie het niet kon dempen; nu volgt het het profiel, zoals de toast al deed.

### Wat het niet doet

Het leest geen bestand en doet geen netwerkaanroep. Zonder de automatische schakelaar voert het niets uit: de compressie bevestig je zelf. Met de schakelaar voert het `/compact` uit alsof getypt, alleen aan het eind van een beurt, en nooit terwijl een agent bezig is.

## Delegatiehints: model en effort voor deeltaken

> **Onderzoek, afgesloten.** Er is niets gebouwd. Drie stappen van het plan hieronder zijn uitgevoerd: de dragertest ([Wat de dragertest toonde](#wat-de-dragertest-toonde)), de ladder van model en effort ([Wat de ladder toonde](#wat-de-ladder-toonde)) en de A/B-test op realistische taken ([Wat de A/B-test toonde](#wat-de-ab-test-toonde)). De A/B-test vond geen besparing, dus de laatste stap wordt niet uitgevoerd.

### Het idee

Als een verzoek kan worden gesplitst, zou het model delen ervan aan subagents kunnen geven, en elk deel een model en een effortniveau geven dat erbij past. Een zoektocht door bestanden of een database heeft niet het meest capabele model op zijn hoogste effort nodig.

De hint zou het model op een van drie manieren bereiken (zie hieronder):
- met het verzoek, als een korte notitie die de mod toevoegt;
- in de instructies van het project;
- of de mod past hem zelf toe, naar soort agent.

Dit is het slanke tegendeel van een „alles parallel”-modus:
- het geldt alleen als splitsen zinvol is;
- het gebruikt weinig agents;
- elke agent krijgt de goedkoopste instelling die zijn deel nog goed doet.

### Waar het geld heen gaat

De cijfers komen uit de lokale Claude Code-logs van deze repository, tegen API-prijzen, vóór enige wijziging:
- **Ongeveer 80% van de kosten was het hoofdgesprek,** en ongeveer 20% de subagents.
- **Meer dan de helft van alle kosten was het opnieuw lezen van de context uit de promptcache.** Naar de cache schrijven was ongeveer een kwart. Alle uitvoer, denkwerk inbegrepen, was ongeveer een vijfde.
- **Het denkwerk van de subagents was ongeveer 4% van de kosten.**
- **Het model koos nooit uit zichzelf een model of een effort voor een subagent.** Elke subagent erfde het hoofdmodel en de effort van de sessie.

Wat dit betekent voor de mogelijke winst:
- **De effort van de subagents verlagen heeft op zichzelf een klein plafond.** Het heeft alleen een groter plafond als het ook beurten en lezen vermindert, en dat weten we nog niet.
- **Een goedkoper model voor zoek- en onderzoekssubagents heeft een groter plafond.** De tokens van een klein model kosten een fractie van die van een groot.
- **Delegeren dat de hoofdcontext klein houdt, mikt op het grootste blok,** maar het is een hypothese, geen bevinding. Delegeren kost ook iets: elke subagent start koud, met de systeemprompt en de projectinstructies.

### Drie manieren om de hint te dragen

1. **Een regel in het instructiebestand van het project.**
   - De toolinstructies van Claude Code laten het model de effort van een subagent alleen instellen als de gebruiker, de projectinstructies of een skill erom vragen, dus dit is een geaccepteerde bron.
   - Andere tools die `AGENTS.md` lezen, zien hem ook.
2. **Een korte notitie die de mod aan een door een persoon getypte prompt hecht.** Ze wordt nooit aan de eigen berichten van de engine gehecht, en blijft in het gesprek, dus haar eigen kosten worden ook gemeten.
3. **Routering door de mod zelf, naar soort agent, zonder prompt:** bijvoorbeeld zoekagents op een kleiner model. Het hangt niet af van het oordeel van het model.

Een workflow wordt alleen gestart als de gebruiker er in eigen woorden om vraagt. Een hint kan het model hooguit een workflow laten aanbieden.

### Wat we gaan meten

**Hypotheses:**
- Zoektaken op een kleiner model of op lagere effort worden even juist beantwoord, tegen veel lagere totale kosten.
- De drie dragers verschillen in hoe vaak het model een model of effort instelt waar het moet, en ze laat staan waar het niet moet.
- Met de hint delegeert het model taken die zich lenen voor splitsen en de andere niet, zonder de totale kosten te verhogen.
- Delegeren laat de hoofdcontext langzamer groeien.
- De kwaliteit daalt niet.

**Stappen:**
1. **Een dragertest** (klaar, zie hieronder): stelt het model een model of een effort in, met elke drager? Deze stap hoeft niet te worden beoordeeld.
   - Hij vergelijkt ook een hint bij elke prompt met een hint eenmaal per sessie.
   - Hij controleert of een vooraf gegeven toestemming in het paneel genoeg is om een workflow te starten.
2. **Het effect van compressie** (laten vallen na stap 1): volgt het model een hint nog nadat het gesprek is gecomprimeerd? Zo niet, dan zou de mod de hint na een compressie kunnen herhalen.
3. **Een ladder van model en effort** (klaar, zie hieronder):
   - meerdere modellen en effortniveaus tegen een basislijn bij zoektaken;
   - de effort van het hoofdgesprek bij eenvoudige taken.
4. **Een A/B-test op realistische taken** (klaar, zie hieronder): wel en niet geschikt om te splitsen, met en zonder de hint.
5. **Echt werk** met de optie aan (laten vallen na stap 4: er is geen optie).

**Regels voor elke stap:**
- De totale kosten per taak tellen (beurten en lezen inbegrepen), niet alleen denktokens.
- De juistheid wordt blind beoordeeld, en elk geval draait tweemaal.
- Elke stap heeft een stopregel, en zijn budget wordt goedgekeurd voordat hij draait.
- De tests draaien in een sandboxkopie zonder remote en zonder MCP-servers.

Niets wordt uitgebracht tenzij de metingen een winst tonen zonder kwaliteitsverlies. Als het wordt uitgebracht, is het een optie, standaard uit. Een weergave van de kosten per model hoort er niet bij.

### Wat de dragertest toonde

**Hoe hij liep.**
- In een kopie van deze repository zonder remote en zonder MCP-servers, via de opdrachtregel van Claude Code (`claude -p`), op het grootste model op zijn hoge effortinstelling, met alleen-lezen tools.
- De hint was één korte alinea: onafhankelijke opzoekingen over meerdere bestanden aan subagents splitsen; gewoon zoeken en lezen op het kleine model op lage effort; code beoordelen of wijzigen op het middelste model op gemiddelde effort; het grote model voor moeilijk redeneren; een taak die niet splitst zelf doen.
- Vier opstellingen:
  - geen hint;
  - de hint als regel in het instructiebestand van het project;
  - de hint gehecht aan elke prompt die een persoon typte;
  - de hint eenmaal per sessie gehecht.
- Twee soorten taken:
  - kleine in sessies van zes prompts: drie zoektaken over bestanden, drie vragen over één bestand;
  - drie grote taken die zich goed per bestand laten splitsen, elk in een eigen sessie, met en zonder de hint, tweemaal. Het waren: elke geëxporteerde functie in de bronmap opsommen, in kaart brengen wat elk testbestand dekt, en 21 vertaalbestanden controleren op ontbrekende sleutels.
- Een vooraf gegeven toestemming om een workflow te starten werd geprobeerd bij de vertaaltaak.
- **34 aanroepen, $12.73 tegen API-prijzen.**

| Opstelling | Aanroepen | Aanroepen die delegeerden | Subagents | Model en effort ingesteld | Kosten |
|---|---|---|---|---|---|
| kleine taken, alle vier de opstellingen | 20 | 0 | 0 | – | $4.00 |
| grote taken, geen hint | 6 | 0 | 0 | – | $3.39 |
| grote taken, hint bij elke prompt | 6 | 2 | 9 | 9 van 9 | $3.15 |
| vertaaltaak, workflow vooraf toegestaan | 2 | 2 | 2 | 2 van 2 | $2.20 |

**Wat we vonden.**
- **Als het model delegeerde, volgde het altijd de hint.** Alle 11 subagents werden gestart met het kleine model en lage effort, zoals de hint zei. In de eerdere logs stelde geen van 346 subagentaanroepen een model of een effort in.
- **Het delegeerde zelden.**
  - Bij de kleine taken nooit. Dat is een terechte keuze: een paar zoekacties beantwoordden ze.
  - Bij de grote taken delegeerde het 2 keer van 6, en niet bij dezelfde taak: de eerste run splitste de functielijst, de tweede de vertaalcontrole.
- **Delegeren kostte hier meer, niet minder.** De twee gedelegeerde aanroepen waren 4% en 22% duurder dan dezelfde taak zonder de hint (het gemiddelde van twee runs), en langzamer.
  - Een ingebouwde zoekagent draait al op het kleine model, dus het instellen veranderde niets.
  - Elke subagent start koud, en dat kostte meer dan de kleinere hoofdcontext bespaarde.
- **Het effect van de hint op de kosten lag binnen de ruis.**
  - De eerste run van de grote taken was 27% goedkoper met de hint, en de herhaling 17% duurder; beide samen 7% goedkoper.
  - Dezelfde opstelling varieerde 25–40% tussen twee runs.
- **Een vooraf toegestane workflow werd nooit gestart.** Het model startte in plaats daarvan één subagent. Dus blijft de standaard een aanbod: het model mag een workflow voorstellen, en de persoon start hem.
- **De antwoorden kwamen overeen** in elk paar. De juistheid werd in deze stap niet beoordeeld.

**Wat het betekent.**
- Een hint brengt wel een model en een effort bij de subagents, wat niets eerder deed.
- Bij taken die in één prompt passen, verlaagde hij de kosten niet. Een kleinere hoofdcontext kan alleen in een lange sessie lonen.
- Dat is de vraag voor de A/B-test op realistische taken (stap 4). De compressiestap (stap 2) werd laten vallen: met zo zeldzaam delegeren kon een vervagende hint niet worden gemeten.

**Fouten.**
- **De kostentelling.** Onze testrunner telde de kosten van elke hervatte aanroep eerst zoals gemeld. Dat cijfer is het lopende totaal van de sessie, dus het budget leek bij $4 op en de runner stopte vroeg. Een opstelling voerde slechts twee van zijn zes kleine prompts uit. Gerepareerd: elke aanroep telt nu het verschil.
- **Een voorbarige conclusie.** We lazen de 27% van de eerste run als een trend; de herhaling toonde dat het ruis was.

### Wat de ladder toonde

**Hoe hij liep.**
- In dezelfde sandboxkopie, elke vraag in een verse headless sessie met alleen-lezen tools, op een gegeven model en effort (`--model`, `--effort`). De modellen: Claude Haiku 5.5 (klein), Sonnet 5.5 (middel) en Opus 5.5 (groot).
- 20 zoekvragen over deze repository (waar een functie is, wat een waarde is, wat een lijst bevat), elk met een antwoordsleutel die aan de code werd getoetst.
- 10 eenvoudige taken van het hoofdgesprek (de waarde van een functie voor een invoer, een samenvatting van een bestand, een kleine reguliere expressie of functie).
- Elke vraag tweemaal bij elke instelling; de antwoorden blind beoordeeld, alle antwoorden van een vraag door elkaar gehusseld.
- **360 runs en 32 beoordelingen, ongeveer $12.40.**

| Zoekvragen | Score | Kosten per run | Tijd |
|---|---|---|---|
| Klein model, lage effort | 0.90 | $0.002 | 6 s |
| **Klein model, gemiddelde effort** | **0.95** | **$0.002** | 6 s |
| Middelgroot model, lage effort | 0.95 | $0.024 | 6 s |
| Middelgroot model, gemiddelde effort | 0.95 | $0.015 | 6 s |
| Groot model, lage effort | 1.00 | $0.051 | 8 s |
| Groot model, gemiddelde effort | 1.00 | $0.043 | 10 s |
| Groot model, extra hoge effort (de basislijn) | 1.00 | $0.053 | 12 s |

Bij de eenvoudige taken van het hoofdgesprek scoorde het grote model 1.00 op lage, gemiddelde en hoge effort, en 0.95 op extra hoge, waar het één echte fout maakte. Gemiddeld was het goedkoopst, 27% onder extra hoog.

**Wat we vonden.**
- **Onze lat is de goedkoopste instelling binnen 0.05 van de basislijn.** Voor zoeken is dat het kleine model op gemiddelde effort: 97% goedkoper en twee keer zo snel.
- **Als het kleine model het fout had, had het het met zelfvertrouwen fout.** Gevraagd naar een indirecte vraag (waar het paneel een commando uitvoert alsof het getypt is), antwoordde het twee keer dat het dat nooit doet. De missers van het middelste model waren lacunes, geen fouten: een ontbrekende functie, een verkeerd aantal. Waar een zelfverzekerde fout veel kost, is het middelste model de veiligere keuze, nog steeds 55–73% goedkoper.
- **Effort maakte voor het grote model bij zoeken geen verschil.** Laag en gemiddeld waren even nauwkeurig als extra hoog, met minder beurten en minder tijd. De kostenverschillen daartussen (4–18%) liggen binnen de ruis: welke instelling het eerst draait, betaalt voor het schrijven van de promptcache.
- **Bij eenvoudige taken van het hoofdgesprek hielp extra hoge effort niet.**

**Wat het betekent.** Een goedkoper model voor zoeksubagents, en een lagere effort, behielden de kwaliteit bij deze vragen. Dat is de reden voor de volgende stap, de A/B-test op realistische taken. Als die ook standhoudt, zou de routeringsoptie van de mod met deze instellingen beginnen. Ze zou standaard uit staan, zoals alles hier. De A/B-test vond geen besparing: het model delegeerde bijna nooit ([Wat de A/B-test toonde](#wat-de-ab-test-toonde)).

**Fouten.**
- **Twee antwoordsleutels waren te streng.** Ze straften de grondigere antwoorden: de ene noemde een tweede functie die terecht aan de beslissing deelneemt, de andere noemde ook een standaardwaarde die in de code is bewaard. In de eerste beoordeling zette dit de basislijn op 0.93, onder het middelste model. We toetsten beide sleutels opnieuw aan de code, repareerden ze (de oude blijven bewaard), en beoordeelden die twee vragen opnieuw voor ongeveer $0.20. Een sleutel mag geen ander correct antwoord uitsluiten; „fout als” moet alleen een echte fout noemen.

**Grenzen.** Eén kleine repository, korte vragen, twee runs per instelling. De kosten van het starten van een subagent zitten niet in deze cijfers; de dragertest mat ze.

### Wat de A/B-test toonde

**Hoe hij liep.**
- Elke sessie in een verse kopie van deze repository met zijn kennisbank, zonder remote en zonder MCP-servers, via `claude -p`, op het grote model op extra hoge effort: de instelling die dit werk goedkoper moet maken. De tools: lezen, schrijven, de shell voor de tests, en subagents; geen workflows.
- Drie armen:
  - **geen hint en geen routering** (de basislijn);
  - **de hint bij elke prompt die een persoon typte,** met de instellingen van de ladder: zoeken en lezen op het kleine model op gemiddelde effort; code beoordelen of lezen, waar een zelfverzekerde fout veel kost, op het middelste model op gemiddelde effort; een taak die niet splitst gedaan in het hoofdgesprek;
  - **routering door de mod, zonder hint:** als het model uit zichzelf een subagent start, stelt een testmod zijn model en effort in naar zijn soort (zoekagents: het kleine model, algemene agents: het middelste model, beide op gemiddelde effort); andere agents erven.
- 10 taken, elk een sessie van twee of drie prompts, gevormd naar de echte verzoeken van deze repository:
  - 5 die zich goed laten splitsen, reviews door de hele code: waar de mod een commando of een proces uitvoert en wat er gebeurt als er een mislukt; de regels van de 24 talen; wat de tools van de kennisbank schrijven; wat de tests dekken; de kleuren en de beweging. Hun antwoorden werden blind beoordeeld tegen antwoordsleutels.
  - 5 die één ding wijzigen: een sectie van de README verplaatsen, een Engels label wijzigen, het interval van de ticker, een test toevoegen, een Hongaars label wijzigen. Na elke sessie controleerde een script de wijziging, de typecontrole en elke test.
- Elke taak tweemaal in elke arm: **60 sessies.** De armen wisselden elkaar af, zodat de promptcache geen enkele bevoordeelde. Alle zes antwoorden op een vraag werden samen beoordeeld, door elkaar gehusseld en met een letter gelabeld: 17 vragen hadden een sleutel.
- **$44.88 voor de sessies en ongeveer $2.67 voor de beoordeling, in totaal ongeveer $47.60,** onder een harde bovengrens van $80.

| Arm | Kosten | Per sessie | Tegenover de basislijn | Taken goedkoper | Score | Subagents | Hoofdcontext op zijn piek |
|---|---|---|---|---|---|---|---|
| Geen hint, geen routering | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Hint bij elke prompt | $15.14 | $0.76 | 4% duurder | 5 van 10 | 0.97 | 1 | 59k |
| Routering door de mod | $15.20 | $0.76 | 5% duurder | 4 van 10 | 0.97 | 0 | 59k |

De score telt de blinde beoordelingen en de machinecontroles samen; 1.00 betekent dat alles goed is.

**Wat we vonden.**
- **Het model delegeerde één keer in 60 sessies.** Met de hint startte het bij de derde prompt van de review van de kleuren en de beweging één subagent op het middelste model op gemiddelde effort, zoals de hint zei, voor $0.18. Zonder de hint delegeerde het nooit, dus de routering had niets te routeren.
- **Geen van de armen was goedkoper.** Beide kostten 4–5% meer dan de basislijn, en elk was in slechts 4 of 5 van de 10 taken goedkoper. Per taak liep het verschil van 23% goedkoper tot 33% duurder, in beide richtingen in beide armen. Dat is de spreiding tussen twee runs die de dragertest zag (25–40%), geen effect van de arm.
- **De kwaliteit hield stand.** Elke machinecontrole slaagde in alle 60 sessies. De blinde beoordelingen verschilden tussen de armen met een of twee onvolledige antwoorden, wat binnen de eigen inconsistentie van de beoordelaar valt (zie Fouten).
- **De hoofdcontext bleef klein,** 58–59k tokens op zijn piek in elke arm. Of delegeren de context van een lange sessie kleiner houdt, viel niet te zien: er was geen grote context en geen delegeren.

**Wat het betekent.**
- Volgens onze stopregel (in totaal minstens 10% goedkoper en in minstens 6 van de 10 taken, de score hoogstens 0.05 lager, geen machinecontrole gebroken) wint noch de hint noch de routering. **Er wordt niets gebouwd,** en stap 5, echt werk met de optie aan, wordt niet uitgevoerd: er is geen optie om aan te zetten.
- Bij dit soort werk koos het grote model ervoor het werk in zijn eigen context te doen, en de antwoorden tonen dat het daar gelijk in had. Een besparing door delegeren vraagt om delegeren, en een korte hint bracht dat niet tot stand.
- De bevinding van de ladder blijft staan voor wie bewust delegeert: zoeksubagents op het kleine model op gemiddelde effort antwoordden bijna even goed, tegen een fractie van de kosten.

**Fouten.**
- **Het formaat van de beoordelaar.** Vier van de 17 beoordelingsaanroepen gaven geen bruikbaar oordeel: de beoordelaar antwoordde in platte tekst in plaats van in de gevraagde structuur, en labelde de antwoorden „Answer A” in plaats van „A”. Onze runner las geen van beide, dus het eerste rapport rustte op 13 vragen. De runner accepteert nu beide, en we beoordeelden de vier opnieuw; de verspilde aanroepen kostten ongeveer $1.
- **De consistentie van de beoordelaar.** Twee antwoorden op dezelfde vraag, een uit de basislijn en een met de hint, maakten dezelfde vergissing: ze zeiden dat niets `.gitignore` schrijft, terwijl het opzetten er een regel aan toevoegt. De uiteindelijke beoordeling markeerde er een als onvolledig en liet de andere slagen; een eerdere poging die we verwierpen, had er een van laten zakken. Een verschil van een of twee antwoorden tussen de armen valt binnen deze ruis.
- **De verdeling tussen het hoofdgesprek en de subagents.** Een proefrun toonde dat een subagent die op de voorgrond werkt niet altijd zijn eigen berichten in het log van de sessie schrijft, dus het log alleen kan de subagents te laag tellen. Het totaal klopte. De runner bewaart nu ook de kosten per model die Claude Code aan het eind meldt.

**Grenzen.** Eén repository, tien taken, elk twee runs, één model op één effort. Sessies van twee of drie prompts zijn geen lange; een lange sessie, of grotere taken, delegeren misschien vaker (in de dragertest delegeerden grote taken 2 keer van 6). De hint ging mee met elke prompt; een hint eenmaal per sessie werd niet geprobeerd, omdat deze al bijna geen delegeren opleverde.

