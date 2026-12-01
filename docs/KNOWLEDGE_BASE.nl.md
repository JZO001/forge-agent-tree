# Kennisbank

> **Nieuw in 0.2.0.** Vier skills en een pagina in het paneel zetten de instructies op, controleren, laten groeien en optimaliseren de instructies die Claude Code in elke sessie van een project laadt. Ze draaien alleen als je ze start, of als je een van twee opties aanzet die standaard uit staan. De onderdelen die nog niet gebouwd zijn, staan onder [Wat het nog niet is](#wat-het-nog-niet-is).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: de kennisbank, 1 minuut 19 seconden"></a><br>Een video van 1:19 met Engelse uitleg.</p>

Claude Code laadt het instructiebestand van een project in elke sessie. Dat is `CLAUDE.md`, samen met elk bestand dat het importeert. Elke algemene subagent en elke workflow-agent laadt het opnieuw. Zo'n bestand groeit meestal tot het grootste deel over andere taken gaat dan die van het moment.

Een kennisbank houdt het klein. Ze heeft twee delen:
- een **kern** die elke taak nodig heeft;
- **themabestanden** die een taak alleen leest als ze nodig zijn.

De kern bevat een **kaart**, die de taken noemt die elk themabestand moeten lezen.

De methode erachter, de metingen en wat ze kosten staan op [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#kennisbankoptimalisatie).

## Inhoud

- [De indeling](#de-indeling)
- [Waarom de kern klein houden](#waarom-de-kern-klein-houden)
- [Aan de slag](#aan-de-slag)
- [De skills](#de-skills)
  - [forge-kb-init: opzetten](#forge-kb-init-opzetten)
  - [forge-kb-check: is het in orde?](#forge-kb-check-is-het-in-orde)
  - [forge-kb-learn: laten groeien](#forge-kb-learn-laten-groeien)
  - [forge-kb-optimize: splitsen waar het loont, opruimen](#forge-kb-optimize-splitsen-waar-het-loont-opruimen)
- [Bewijs voor regels](#bewijs-voor-regels)
- [De twee instellingen van het beleid](#de-twee-instellingen-van-het-beleid)
- [De pagina van het paneel](#de-pagina-van-het-paneel)
- [Veiligheid](#veiligheid)
- [Vereisten](#vereisten)
- [Kosten en gegevens](#kosten-en-gegevens)
- [Wat het nog niet is](#wat-het-nog-niet-is)

## De indeling

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **De kern is `AGENTS.md`**, en `CLAUDE.md` importeert het alleen, omdat andere codeertools ook `AGENTS.md` lezen.
- **De kaart maakt het werkend.** Elke rij noemt een themabestand en de taken die het eerst moeten lezen, bijvoorbeeld „het betalingsproces aanraken, of een terugbetaling”. Noem de taken en het thema, niet alleen de bestanden: in onze tests ging een trigger die alleen bestanden noemde niet af bij een taak die over het thema ging.
- **„Always”** bevat een paar regels van één regel die elke taak moet naleven, elk met een verwijzing naar het bestand met de details. Een regel die duur is om te breken en door meerdere thema's heen loopt, hoort hier. Zo'n regel werkte ook als het themabestand niet werd geopend.
- **Deel het.** Commit `CLAUDE.md`, `AGENTS.md` en `AI/`, zodat iedereen die aan het project werkt dezelfde instructies krijgt. Alleen `AI/.kb/` blijft buiten versiebeheer. Dit is wat de init opzet, tenzij je anders vraagt.

## Waarom de kern klein houden

- **Elke regel van de kern wordt steeds opnieuw betaald.**
  - Als een sessie of een agent start, of de promptcache is verlopen, wordt de kern naar de cache geschreven. Claude Code gebruikt de levensduur van één uur voor de cache, en schrijven kost tweemaal de invoerprijs.
  - Bij elk ander verzoek wordt de kern uit de cache gelezen tegen een kleine fractie van de invoerprijs.
- **De winst is het grootst waar veel contexten koud starten:** subagents, workflow-agents, headless runs, een verlopen cache. In een lang gesprek wordt de kern uit de cache gelezen, wat goedkoop is, dus de besparing daar is klein. Elke sessie wint wel ruimte in zijn context.
- **Themabestanden lezen kost ook.** Een themabestand dat een taak leest, blijft in zijn context, en lezen kan extra beurten kosten. Een splitsing loont alleen als de triggers precies zijn. Als elke taak elk themabestand leest, wordt niets bespaard.
- **Geen beloften.**
  - We beloven geen betere antwoorden.
  - Bij een abonnement kunnen we niet zeggen hoeveel langzamer de gebruikslimieten opraken.

## Aan de slag

1. **Installeer de mod** (zie de [README](README.nl.md#installeren)). De skills komen ermee mee.
2. **Open de pagina.** Open in de map van het project het paneel en druk op `t` (de optimalisatiepagina). Zolang de kennisbank niet is opgezet, zegt zijn rij `niet ingesteld · ← begin hier ▸`. Druk erop.
   - Of typ `/forge-agent-tree:forge-kb-init`: Claude Code toont de skills onder de naam van de plugin.
3. **Volg het blok `Aan de slag`.** Het nummert de stappen en markeert de stap die aan de beurt is: de stap pulseert, en een aanwijzing ernaast zegt het (`← begin hier`). Controle, Leren en Optimaliseren gaan open zodra Init het kader heeft geschreven: een kern met een beleid. Een kern zonder de leerregel telt ook; de pagina zegt dan dat Claude alleen op verzoek leert.
4. **Druk op `► Init`.**
   - Het verkent het project en stelt in één bericht een paar vragen. Elke vraag mag worden overgeslagen, en „de standaardwaarden” is ook een antwoord.
   - Dan stelt het de bestanden voor: hun boom, het doel en de trigger van elk bestand, en een ontwerp van de kern. Het schrijft nog niets.
5. **Keur het goed.** Lees het voorstel en druk dan op `► schrijven` (het pulseert, `← als Claude heeft voorgesteld`), of voer de skill opnieuw uit met `write`.
   - `► schrijven` verschijnt zodra de beurt van de init eindigt, ook na zijn vragen: de pagina kan vragen niet van een voorstel onderscheiden. Druk erop zodra Claude de bestanden heeft voorgesteld.
   - Als een `write` niets schreef, komt `► schrijven` één keer terug, voor het geval Claude in plaats daarvan voorstelde. Een tweede `write` die niets schrijft, betekent dat er niets te schrijven was, en dan komt hij niet terug.
   - Waarom een tweede druk: de rechten van een skill gelden alleen voor de beurt waarin hij werd gestart.
   - Een gewoon „ja” werkt ook, maar dan vraagt Claude Code je vóór elke schrijfactie om toestemming.
6. **Vanaf dan** toont de hele pagina:
   - `► snel` pulseert, met `← volgende: een eerste oordeel`, tot de eerste controle. Het controleert de kennisbank en geeft een oordeel;
   - het leren houdt haar actueel (zie [hieronder](#forge-kb-learn-laten-groeien)).

## De skills

Elke skill draait als een gewone beurt van je sessie, op zijn model, alsof je hem had getypt. De knoppen van het paneel typen hem voor je. Terwijl Claude bezig is, zet Claude Code de run in de wachtrij tot de beurt eindigt.

### forge-kb-init: opzetten

`/forge-agent-tree:forge-kb-init [write | antwoorden of wensen]`

Wat een kennisbank toevoegt is geen samenvatting van de code: de code beschrijft zichzelf, en een kopie raakt eraf. De init schrijft drie dingen:
1. **Het kader:**
   - de kern met zijn kaart, de regels om haar bij te houden en de regel voor het leren;
   - een `CLAUDE.md` die alleen de kern importeert;
   - het beleid;
   - themabestanden voor de gebieden van het project.
2. **Wat alleen mensen weten:** waar het project voor dient, de besluiten en waarom, en wat je niet moet doen. Het komt uit jouw antwoorden, nooit uit raden.
3. **Een minimale projectkaart:** alleen wat traag uit te zoeken is. Dat is hoe je het project bouwt, test en draait, zijn ingangen, en een korte tabel van de bovenste mappen.

**De stappen:**
1. **Een verkenning.** Het leest wat Claude Code laadt, de themabestanden, het beleid, de instructiebestanden van andere tools, de manifesten, CI, de documenten en mappen, en de omvang en leeftijd van de geschiedenis.
2. **Een interview**, elke vraag mag worden overgeslagen:
   - waar het project voor dient, en voor wie;
   - de taal waarin het met je praat (standaard die waarin je schrijft), en de taal van de kennisbank (standaard Engels);
   - de besluiten tot nu toe, wat niet mag, en wat niet zal worden gebouwd;
   - de werkwijze;
   - conventies die de code niet laat zien;
   - of de kennisbank buiten versiebeheer moet blijven (standaard nee);
   - de leermodus (standaard schrijft het zelf).
3. **Een voorstel**, en een stop tot je het goedkeurt.
4. **Het schrijven**: eerst een back-up, dan de bestanden, dan de bewaker (zie [Veiligheid](#veiligheid)).

**Bij een project dat al instructies heeft:**
- **Het overschrijft nooit.** Wat het toevoegt komt naast de bestaande tekst, en de bewaker controleert dat elke regel die er stond er nog is. Een regel mag ook naar een ander bestand zijn verhuisd.
- **Een `CLAUDE.md` met inhoud** krijgt zijn tekst woord voor woord naar `AGENTS.md` verplaatst, en wordt de import.
- **Een bestaande `AGENTS.md` of een bestaand beleid blijft.** Alleen de delen van het kader die ze missen, worden voorgesteld, in hun eigen stem.
- **De instructiebestanden van andere tools** (Copilot, Cursor, Gemini) worden gelezen: hun projectregels worden voorgesteld voor de kern, met hun bron. Geen ervan wordt verwijderd.
- **Het splitst of ruimt niet op.** Het stelt de controle voor, die zegt of een van beide nodig is.

**In een andere taal** wordt elk bestand in die taal geschreven, met één uitzondering: de regel met de groottelimieten van het beleid blijft in het Engels, omdat de tools hem lezen.

### forge-kb-check: is het in orde?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Het controleert de kern en de themabestanden, en geeft een oordeel.

**Wat het controleert:**
- **Geteld door een script,** exact en gratis:
  - de groottes, tegen de groottelimieten van het project;
  - herhalingen, woord voor woord;
  - dode verwijzingen naar bestanden en paden die niet bestaan, en naar een sectie met alleen haar titel (`see "Sounds"`) als die sectie in een ander bestand staat, zoals een splitsing ze achterlaat;
  - of `AI/.kb/` door versiebeheer wordt genegeerd;
  - wat er veranderde sinds de kennisbank werd vastgelegd, zoals een nieuwe sectie aan het eind van de kern.
- **Beoordeeld door het model:**
  - herhalingen in andere woorden;
  - verouderde tekst;
  - tegenstrijdigheden;
  - welke delen van de kern bij één thema alleen horen: het aandeel van de kern dat kan worden gesplitst.
- **Met `thorough`** toetst het ook maximaal 10 uitspraken aan de code.

**Het leest alleen.** Het schrijft zijn rapport en niets anders, onder `AI/.kb/`: `check-<time>.md` met een `.json` ernaast, en `check-latest.json` voor het paneel.

**De oordelen:**

| Oordeel | Wanneer | Wat te doen |
|---|---|---|
| ▲ **Opsplitsen** | De kern is boven zijn groottelimiet, en de helft of meer ervan kan worden gesplitst. Dit oordeel gaat voor de andere. | Voer [de optimalisator](#forge-kb-optimize-splitsen-waar-het-loont-opruimen) uit: hij schat eerst de balans, en verplaatst de tekst woord voor woord alleen waar dat loont. |
| ▲ **Verder opsplitsen** | Hetzelfde, waar al themabestanden bestaan. | Hetzelfde. |
| ✓ **Zo laten** | De kern is binnen zijn groottelimiet, met hoogstens 5 bevindingen van herhaling of veroudering, en zonder fout. | Niets. Het rapport somt de bevindingen op, als je ze wilt oplossen. |
| ✓ **Zo laten, boven de limiet** | Hetzelfde, maar de kern is boven zijn limiet. | Verhoog de groottelimiet van de kern naar de waarde die het rapport voorstelt: de grootte van de kern plus een tiende, naar boven afgerond op 5 KB. Gebruik de rij `Groottelimiet van de kern` van de pagina, of bewerk de regel van het beleid. |
| ▲ **Met de hand opruimen** | Meer dan 5 bevindingen, of een fout, maar hoogstens 10 in totaal. | Los de opgesomde bevindingen op (elk met `file:line`), of vraag Claude ze op te lossen. |
| ▲ **Opruimen** | Meer dan 10 in totaal. | Voer de optimalisator uit met `tidy`: hij stelt voor elke bevinding een wijziging voor, en past de wijzigingen toe die je houdt. |

- **Een fout telt, wat de grootte ook is:** een dode verwijzing, een tegenstrijdigheid, of een uitspraak die de code tegenspreekt.
- **De laatste vier oordelen gelden** als de kern binnen zijn groottelimiet is, of erboven met minder dan de helft die kan worden gesplitst.
- **De drempels** (5, 10 en een half) zijn oordeelswaarden. Ze zijn vastgesteld op een handvol projecten en zijn voor elk project hetzelfde.

**Wat hij buiten het oordeel laat** (nieuw in 0.2.1):
- **Koppen en de kopregel van een gesplitst bestand** tellen niet als herhalingen: een splitsing laat de kop van een verplaatste sectie bewust op zijn oude plek staan.
- **Een bevinding die bewust blijft:** een bevinding die de opruiming van de optimalisator liet zoals ze is, met haar reden, wordt vastgelegd in `AI/.kb/kept.json`. Het rapport somt haar op onder „Kept on purpose”, en het oordeel laat haar buiten beschouwing tot haar tekst verandert. Zo komt het oordeel na één opruiming tot rust.
- **Een verwijzing via de oude plek van een verplaatste sectie** leidt er nog steeds heen, via de verwijzer die op die plek achterbleef. Het rapport somt haar op voor de opruiming, die haar naar het nieuwe bestand kan laten wijzen.
- **Themabestanden boven hun groottelimiet** worden opgesomd met de stap die ze splitst (de `plan` van de optimalisator). Een bestand dat een plan heel liet, wordt apart opgesomd, met zijn reden.

**De geschatte besparing.** Het rapport schat ook wat een splitsing had bespaard. Het speelt het vastgelegde interactieve werk van het project opnieuw af uit de lokale transcripten van Claude Code, alsof het deel van de kern dat kan worden gesplitst al in themabestanden had gestaan.
- Het is een projectie, geen meting, en het oordeel hangt er niet van af.
- Een project zonder geschiedenis krijgt de winst per gebeurtenis (een verzoek uit de cache, een koude start, een nieuwe agent) en een voorbeelddag, als zodanig gelabeld.

**Leesacties van themabestanden.** Waar themabestanden bestaan, telt het rapport ook, uit dezelfde lokale transcripten, hoeveel van de nieuwste interactieve sessies (maximaal 30) elk themabestand lazen. Een bestand dat in minstens de helft ervan wordt gelezen, zodra er 10 sessies zijn, wordt genoemd: het hoort mogelijk in de kern. Dit is een meting, het wordt alleen vermeld, en het oordeel hangt er niet van af. Alleen de leesacties van de hoofdthread worden geteld, niet die van een subagent.

**Twee manieren om te tellen:**
- **`script`** (de standaard): Node telt. Het is exact en gebruikt minder tokens.
- **`model`**: het model telt zelf, zonder dat Node nodig is. Het kost meer tokens en is minder exact.
- Waar Node ontbreekt, zegt de skill dat en biedt de modelmodus aan. Hij schakelt nooit zelf over.

### forge-kb-learn: laten groeien

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**De lat.** Een item komt er alleen in als een toekomstige sessie het in vijf minuten niet uit de code kon opmaken, en het die sessie uren zou besparen. Voorbeelden zijn een meting, een muur waar je tegenaan liep, een alternatief dat werd verworpen (en waarom), of een valkuil. „Niets de moeite waard” is een geldig en veelvoorkomend antwoord.

**Het leren gebeurt op twee manieren:**
1. **Aan het eind van een taak, volgens de leerregel van de kern**, die de init schrijft. Claude vraagt zich af of de taak iets leerde dat de lat haalt. Zo ja, dan schrijft Claude het waar het hoort, met zijn bewijs, logt het, en sluit zijn antwoord af met één regel die zegt wat het schreef. In de modus „stelt eerst voor” somt het in plaats daarvan de kandidaten op. Als niets de lat haalt, zegt het niets. Dit vraagt geen aparte run.
2. **De skill, voor een bewuste oogst:**
   - van deze sessie sinds haar laatste oogst, tot de laatste compressie (wat daarna kwam, staat nog in de context van Claude);
   - of van een eerdere sessie van het project (`session <id>`).

**Hoe de skill werkt:**
- **Hij leest een samenvatting van het transcript van de sessie:** de woorden van beide kanten, één regel per toolaanroep, de eerste regels van een fout en de antwoorden van de subagents. Hij laat het denkwerk en de toolresultaten weg. Een lange sessie wordt in delen gelezen.
- **Hij herstelt voordat hij toevoegt.** Wat het werk onjuist of verouderd bleek, gaat voor, elke correctie als een item op zich.
- **Hij leidt elke kandidaat om:**
  - de kern, alleen voor wat elke taak vormt;
  - een themabestand, waar de lezer zal zijn als hij het nodig heeft;
  - een code-opmerking;
  - het persoonlijke geheugen van de assistent, voor hoe iemand graag werkt. Hij somt die alleen op, hij schrijft ze niet;
  - of nergens.

**De twee modi,** ingesteld in het beleid:
- **Schrijft zelf** (de standaard): hij schrijft de items en logt elk in `AI/.kb/learn-log.md`, de nieuwste eerst. Een correctie houdt de oude tekst in het log.
- **Stelt eerst voor:** hij somt de kandidaten genummerd op, met hun bewijs, en stopt. `► schrijven`, of de skill met `write 1 3`, schrijft degene die je houdt.
- **`propose`** somt altijd eerst op, wat de modus ook is.

**Hij bewaakt wat hij schreef** (nieuw in 0.2.0):
- **Een detector voor een regel over een commando of de omgeving** (een programma dat ontbreekt, een vorm of vlag die een commando nodig heeft, een pad, een versie), nooit voor een ontwerpbesluit. Zie [Bewijs voor regels](#bewijs-voor-regels).
- **Hij voegt nooit toe wat je verwijderde.** Als een item dat het log zegt te hebben toegevoegd uit de kennisbank is verdwenen, en de optimalisator het niet verplaatste of herschreef, beschouwt het leren het als door jou verwijderd en voegt het niet opnieuw toe.

**Wat hij nooit doet:**
- **Hij verwijdert of keert nooit het besluit van een mens om**, zoals een regel die jij stelde of een „won't do”. Hij somt het besluit in plaats daarvan voor jou op.
- **Hij commit nooit.**

### forge-kb-optimize: splitsen waar het loont, opruimen

`/forge-agent-tree:forge-kb-optimize [plan [themabestanden] | write [nummers] | tidy | tidy full [go] | tidy write [nummers]]`

Hij doet twee dingen, en schrijft pas nadat je goedkeurt:
1. **Splitsen:** hij verplaatst wat alleen sommige taken nodig hebben uit de kern naar themabestanden, woord voor woord, waar de balans loont. Hij splitst ook de themabestanden die boven hun groottelimiet zitten.
2. **Opruimen:** hij herstelt wat de controle vond (herhalingen, verouderde tekst, dode verwijzingen), of loopt op verzoek elke regel door.

**Waarom hij eerst schat.** Tekst uit de kern halen bespaart zijn tokens bij elk verzoek van een sessie die haar niet leest. Een sessie die haar wel leest, betaalt de tokens van het bestand terug, en elke leesactie kost extra beurten, die elk de hele context opnieuw lezen. In onze tests bespaarde een splitsing 20% bij het ene project en kostte ze 15% meer bij een ander: daar verliet weinig de kern, en de meeste taken lazen de nieuwe bestanden een voor een terug. Daarom schat de optimalisator de balans voordat hij iets voorstelt, en stelt hij niets voor als het niet loont.

**`plan`** (de standaard) leest alleen:
1. **Een steekproef van de eigen taken van het project:** de nieuwste 30 verzoeken uit de lokale transcripten van Claude Code van het project (het eerste echte verzoek van een sessie, en elk verzoek na `/clear` of een lange pauze). Bij minder dan 10 schrijft het model zelf 15 typische taken, en het rapport zegt dat.
2. **De ronde van het model:** een doel voor elk blok van de kern (blijven, een nieuw themabestand, een bestaand), de naam en trigger van elk nieuw bestand, en voor elke taak van de steekproef de bestanden die ze zou lezen. Een taak waarvan de tekst niet zegt waarover ze gaat (een goedkeuring, een „ga door”) wordt als onduidelijk gemarkeerd en weggelaten.
3. **De regels, door een script:**
   - een bestand dat de helft van de taken of meer zou lezen, blijft in de kern;
   - twee bestanden die samen worden gelezen door minstens 70% van de taken die een van beide lezen, waarvan een kleiner dan 3 KB, worden er één;
   - een bestand kleiner dan 2 KB voegt zich bij het bestand waarmee het het vaakst wordt gelezen, of blijft in de kern;
   - de rij van elk nieuw bestand in de kaart telt ook mee: ze wordt in elke sessie geladen.
4. **De balans:** voor elk nieuw bestand zijn tokens bij elk verzoek van een sessie die het niet leest, tegenover 4 extra beurten van de context van de sessie waar het wordt gelezen. De lengte en de context van de sessie zijn de eigen medianen van het project, uit zijn transcripten; bij minder dan 3 vastgelegde sessies standaardwaarden (40 verzoeken, een context van 80k tokens), en het rapport zegt dat. 4 beurten per leesactie werd gekalibreerd op gemeten runs van twee projecten. Waar al themabestanden bestaan en genoeg sessies zijn vastgelegd, worden hun gemeten leesaandelen gebruikt.
5. **Het oordeel:** „opsplitsen” als de nettobesparing 10% bereikt van wat de kern een sessie kost; anders „laat het zoals het is”, en, waar de kern boven zijn groottelimiet is, het advies om de limiet te verhogen.

Het rapport (`AI/.kb/optimize-<time>.md`) geeft de kern voor en na, de nieuwe bestanden met hun triggers en aandelen, wat in de kern blijft en waarom, en de balans. Het toont de tekst van geen enkele taak, alleen aantallen en aandelen.

**Themabestanden boven hun groottelimiet** (nieuw in 0.2.1). `plan` neemt ook elk themabestand dat boven zijn groottelimiet zit, tenzij een plan het heel liet:
- **Het model werkt vanuit de opbouw van het bestand:** zijn secties, en een sectie boven de limiet als haar openingsdeel en haar subsecties. Het leest een deel alleen waar een kop niet genoeg zegt, nooit het hele bestand.
- **Eén niveau, geen boom.** Een nieuw bestand staat naast zijn ouder, en de kaart van de kern noemt het in de rij van de ouder, met wanneer het te lezen: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.” De kop van een verplaatste sectie blijft op zijn oude plek staan, met „Moved word for word to `FRONTEND_DIALOGS.md` on …” eronder, zodat oude verwijzingen er nog steeds heen leiden.
- **De groottelimiet bepaalt wat wordt voorgesteld; de schatting informeert alleen.** Elk item zegt wat de splitsing per sessie in tokens zou besparen of kosten, tegen de prijs van lezen uit de cache. Een themabestand wordt alleen betaald als een taak het leest, dus bij een grote kennisbank bespaart een splitsing vaak weinig, en het rapport zegt dat: „proposed for the size limit”.
- **De ruimte van de kern.** Elk nieuw bestand voegt een zin toe aan de kaart van de kern, bij elk verzoek. Het model krijgt te horen hoeveel ruimte de kern nog heeft, en verkiest een paar brede bestanden boven veel smalle. Het rapport noemt bij elk item de grootte van de kern: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB”.
- **Heel gelaten:** een bestand dat zich niet laat delen (één sectie zonder subsectie, of een archief dat geen taak leest) blijft heel, met zijn reden. Een splitsing die een bestand boven de limiet zou laten, deelt verder of zegt waarom dat bestand heel blijft. Een splitsing die je buiten de nummers laat, blijft ook heel, op jouw woord. Elk wordt vastgelegd in `AI/.kb/kept.json` en wordt niet opnieuw voorgesteld tot het met een tiende is gegroeid. Om er een opnieuw te plannen, noem je het: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. De rapporten tonen die opdracht naast elk heel gelaten bestand.

**`write`** is de goedkeuring: voer de skill opnieuw uit met `write`, of druk op `► schrijven`. Om maar enkele items te houden, geef je hun nummers: `write 2,4` of `write 1-5`. Alles wat geen nummer of bereik is, wordt geweigerd, en er wordt niets geschreven. Een script doet het werk, zonder model:
- eerst een back-up;
- de blokken verhuizen woord voor woord, onder de koppen waaronder ze stonden; elk nieuw bestand opent met zijn titel en een regel die zegt wanneer het te lezen is; de kaart krijgt een rij per bestand, met alleen het bestand en zijn trigger;
- elk bestand houdt zijn regeleinden;
- **de regelcontrole:** elke regel van de oude kern moet woord voor woord in de nieuwe bestanden staan. Bij een misser, of een fout van de bewaker, wordt het schrijven ongedaan gemaakt en de back-up hersteld;
- het schrijft niets als de kennisbank sinds het plan veranderde;
- na de splitsing van een themabestand somt het de verwijzingen op die een verplaatste sectie via haar oude plek bereiken (de volgende opruiming biedt aan ze naar het nieuwe bestand te laten wijzen), en de bestanden buiten de kennisbank die een gesplitst bestand noemen, zoals een commando of een agent, om met de hand na te kijken.

**`tidy`** werkt vanuit de bevindingen van de laatste controle. Als de controle ouder is dan de laatste wijziging van de kennisbank, vraagt het eerst om een controle.
- Het model stelt voor elke bevinding een wijziging voor: de exacte oude tekst, de nieuwe tekst, de soort en waarom.
- **Het verzint nooit** een regel, verzwakt nooit een moet, en verwijdert nooit het besluit van een mens of een „won't do”-regel. Een ontwerpbesluit blijft, ook waar de code het uitvoert. Een tegenstrijdigheid wordt voor jou opgesomd, nooit beslecht. Waar een kant ervan de leerregel van het beleid is, beslecht de rij `Leren` van de pagina haar met één druk.
- **Het mag een bevinding laten zoals ze is,** met haar reden: twee items van dezelfde vorm die verschillende dingen vastleggen, bijvoorbeeld. `tidy write` legt haar vast, en de controle laat haar buiten beschouwing tot haar tekst verandert.
- Je krijgt een genummerde lijst. `tidy write`, met de nummers die je houdt (geen: alle), of `► schrijven`, past ze toe: een back-up, elke wijziging alleen waar haar oude tekst precies één keer staat, de replay van het log (de wijzigingen toegepast op de oude tekst moeten exact de nieuwe tekst geven), de bewaker, en een wijzigingslog (`AI/.kb/changes-<time>.md`).

**`tidy full`** is de zorgvuldige ronde over elke regel van elk bestand, alleen op verzoek: een subagent per bestand, met dezelfde regels, en nog een controle, dat elke oude regel ofwel is behouden ofwel door een wijziging wordt verantwoord.
- **Wanneer het de moeite waard is:** alleen na een grote verbouwing, zoals veel samengevoegde documenten, de eerste opruiming van een oud project, of een grote splitsing. Bij een kennisbank die met de hand wordt bijgehouden levert het weinig op: in onze meting maakte het er een 0.6% kleiner, en zijn waarde was een paar correcties, een ervan een echte fout die de controle niet had gezien.
- **Wat het kost:** ongeveer $3–6 voor een kennisbank van 115 KB, meer voor een grotere. Boven 200 KB stopt het eerst met zijn schatting, en `tidy full go` (of `► start` op de pagina) voert het uit.
- **Waar je op moet letten:** lees de genummerde lijst voordat je goedkeurt. Het herschrijft tekst, en over de tegenstrijdigheden beslis jij.

**Wat het niet doet:** het maakt geen boom (elk themabestand blijft één niveau onder de kaart van de kern), commit niet, en draait niet uit zichzelf: geen enkele optie start het. De volledige ronde herformuleert alleen: ze splitst niets.

## Bewijs voor regels

Een regel over een commando of de omgeving kan worden getoetst aan wat je sessies doen. Het leren geeft zo'n regel een **detector**, en de controle telt in je sessies hoe vaak de regel opkwam, standhield of werd weersproken.

- **Een detector** noemt zijn regel (het bestand, en de eerste woorden van de regel zoals ze er staan) en drie patronen:
  - `scope`, op de commando's: wanneer de regel ertoe doet (`pytest`);
  - `confirm`, op zo'n commando en zijn uitvoer: de regel hield stand (`python -m pytest` en zijn tests slaagden);
  - `contradict`, optioneel: de regel hield geen stand, bijvoorbeeld de manier waartegen hij waarschuwt werkte. De fout die de regel leerde bevestigt hem, dus die is nooit de contradict.
- **Hij wordt alleen op bewijs aangenomen.** Het script van het leren houdt een detector alleen aan waar zijn `confirm` standhield in minstens twee van de nieuwste sessies van het project, en noemt die sessies zelf. Een patroon moet compileren, onder 200 tekens blijven en geen herhaalde groep met een herhaling erin bevatten (die eindeloos kan lopen). Een detector die dit niet haalt, wordt weggelaten, en de regel blijft zoals geschreven.
- **Eenmaal aangenomen is hij vast.** Later mag alleen zijn `contradict` veranderen: een correctie kan een regel alleen uit het bewijs halen, nooit het verzinnen. Een nieuwe detector vraagt een nieuwe id.
- **De controle telt hem**, met het script, over de nieuwste 30 interactieve sessies: een sectie **Rule evidence** in zijn rapport, een tabel van de regels met in hoeveel sessies elk opkwam, standhield en werd weersproken, en de regels die nooit opkwamen. Een regel die recenter werd weersproken dan hij voor het laatst standhield, is een bevinding, vanaf 10 sessies: hij kan verouderd zijn. Het oordeel hangt er niet van af.
- **Het paneel** toont het onder `Laatste controle`: `regels  12 bewaakt · ▲ 1 weersproken`.
- **De detectors zijn lokaal,** in `AI/.kb/detectors.json`, naast de staat van de andere tools. De modelmodus van de controle (zonder Node) telt er geen.

## De twee instellingen van het beleid

Het beleid (`AI/README.md`) is van het project. Het zegt:
- wat het opschrijven waard is, en waar het heen gaat;
- welke vorm een item heeft: de regel of het feit, waarom, en hoe we het weten (gemeten, gelezen of afgeleid);
- dat je herstelt voordat je toevoegt;
- hoe je schrijft.

Twee van zijn regels zijn instellingen die de tools lezen:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **De leermodus** is `schrijft zelf` of `stelt eerst voor`.
- **De groottelimieten:**
  - **De standaardwaarden zijn 15 KB voor de kern en 25 KB voor een themabestand.** Het zijn oordeelswaarden, geen metingen.
  - **Een goed georganiseerd groot project heeft misschien blijvend een grotere kern nodig.** De controle zegt dan „zo laten, boven de limiet” en stelt een nieuwe waarde voor.
  - **Zonder de regel gelden de standaardwaarden.** `► Init` voegt de regel naast de bestaande tekst toe.
- **Ze wijzigen:**
  - De pagina wijzigt elke instelling met een druk, en maakt eerst een back-up van het beleid.
  - De groottelimieten veranderen in stappen van 5 KB, binnen 5–100 KB voor de kern en 10–100 KB voor een themabestand.
  - Of bewerk de regel met de hand.
- **Beide regels worden alleen in het Engels herkend, zoals hierboven geschreven.** In een kennisbank die in een andere taal is geschreven, blijven deze twee regels in het Engels.

## De pagina van het paneel

`t` opent de optimalisatiepagina, een rij voor elke manier om minder tokens te verbruiken. Zijn rij `Kennisbank` opent deze pagina. `h` toont de eigen help van de pagina.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="De kennisbankpagina in de Forge HUD: een snelle controle wacht op de beurt, draait, en zet het oordeel van met de hand opruimen naar zo laten"></p>

| Rij | Wat ze toont |
|---|---|
| `Altijd geladen` | De bestanden van de kern, hun grootte en een schatting van hun tokens. Eronder `▲ boven de groottelimiet van 15 KB` als de kern boven zijn limiet is. |
| `Themabestanden` | Hoeveel het er zijn, waar, en hun grootte. `▲ 1 boven 25 KB` als een bestand boven zijn limiet is; een bestand dat een plan heel liet, telt niet mee tot het met een tiende is gegroeid. |
| `Laatste controle` | Het oordeel met zijn teken, en wanneer het liep. Eronder de geschatte besparing, `uit zichzelf · ≈$0.31` als de mod de controle zelf startte, en het [bewijs voor regels](#bewijs-voor-regels) (`regels  12 bewaakt · ▲ 1 weersproken`) waar het leren detectors schreef. Een tegenstrijdigheid staat eronder als `▲ 1 conflict · jij beslist`; waar een kant ervan de leerregel van het beleid is, zegt een regel dat de rij `Leren` haar met één druk beslecht. Zolang er een tegenstrijdigheid staat, wordt het oordeel nooit als gedaan gemarkeerd. |
| `Gewijzigd sinds` | De bestanden die zijn bewerkt sinds de kennisbank werd vastgelegd, en de nieuwe (`+AI/x.md`). `▲ nieuwe sectie aan het eind: …` als de kern aan haar eind is gegroeid, wat niet is waar nieuwe kennis heen hoort. |
| `Controle  ► snel  ► grondig` | Voert de controle uit. |
| `Leren  ► nu  ► voorstellen` | Voert het leren uit. `► nu` schrijft of somt op, zoals de modus van het project zegt. Eronder het laatste item van het leerlog (`laatst: ✓ 3 items`, of `laatst: niets bewaard`). |
| `► Init` | Voert de init uit. Ernaast `✓ het kader is compleet`, of wat het kader mist (`ontbreekt: het beleid, …`). Een kern zonder de leerregel zegt dat in blauw eronder: Claude leert dan alleen op verzoek, en `► Init` voegt de regel toe. |
| `► schrijven` | Verschijnt zodra `► Init` of `► voorstellen` in deze sessie klaar is, en keurt goed wat het voorstelde. |
| `Optimaliseren  ► plan  ► opruimen  ► volledig` | Voert de optimalisator uit: een plan dat de kern en de themabestanden boven hun limiet splitst, een opruiming vanuit de laatste controle, of de volledige ronde, die alleen herformuleert. Eronder de schatting van de volledige ronde uit de grootte van de kennisbank, en de laatste stap (`laatst: ▲ plan: splitsen · 89.5 KB → 10.3 KB · ≈ +50%`, `laatst: ▲ plan: 5 thema’s splitsen · 7 nieuwe`, `laatst: ✓ wijzigingen geschreven: 2`, `laatst: ▲ zo gelaten, ter goedkeuring: 31`, `laatst: niets te herstellen · 1 conflict voor jou`). Zijn knoppen wachten op een eerste controle. |
| `► schrijven`, `► start` (Optimaliseren) | De goedkeuring waarop de laatste stap van de optimalisator wacht: `► schrijven` na een plan dat splitsen zegt, een lijst met wijzigingen, of bevindingen die zo gelaten zijn; `► start` voor de volledige ronde die bij zijn schatting stopte. Het pulseert. |
| `Leren  ● schrijft zelf  ○ stelt eerst voor` | De leermodus. Een druk wijzigt de regel van het beleid. Getoond zodra het project een beleid heeft. |
| `Groottelimiet van de kern  − 15 KB +` | De groottelimiet van de kern. Een druk wijzigt de regel van het beleid. Gedimd, en geen knop, zolang het beleid zo'n regel niet heeft. |
| `Groottelimiet van een onderwerpbestand  − 25 KB +` | Hetzelfde, voor een themabestand. |

- **Een knop van een skill indrukken:**
  - Terwijl Claude werkt, toont de rij `‖ in wachtrij`.
  - Als de run start, toont de rij een spinner tot zijn resultaat verschijnt.
- **De tekens:**
  - wat kan worden ingedrukt is cyaan;
  - `●` markeert de waarde in gebruik, en `○` een andere waarde;
  - `▲` betekent dat iets aandacht nodig heeft.
- **Onder elke skill** zegt een regel wat hij met de bestanden doet: `leest alleen: …` (Controle), `schrijft in AGENTS.md/AI/; ► voorstellen vraagt eerst` (Leren), `splitst te grote bestanden of ordent; ► schrijven` en `► volledig: redigeert · ≈ $… · zelden de moeite` (Optimaliseren), `voorstel, dan ► schrijven; overschrijft nooit` (Init).
- **Wat pulseert**, één tegelijk: de `► schrijven` of `► start` van de optimalisator terwijl zijn laatste stap op jou wacht; anders `► plan` bij een oordeel „opsplitsen”, `► opruimen` bij „opruimen” (tenzij er alleen tegenstrijdigheden over zijn, die alleen jij kunt beslechten), dan `► plan` waar een themabestand boven zijn groottelimiet zit. Zodra de optimalisator op de controle heeft geantwoord, rust hij tot de volgende controle. Terwijl de beurt van Claude loopt, pulseert niets: een druk zou alleen in de wachtrij staan. `► volledig` pulseert nooit: het loont zelden.
- **Tot de kennisbank is opgezet** (een kern met een beleid) staat een blok `Aan de slag` op de plaats van de skills:
  - genummerde stappen: `► Init`, dan Controle, Leren en Optimaliseren, gedimd en gemarkeerd met `na Init`, zonder knop tot de init het kader heeft geschreven;
  - de stap die aan de beurt is pulseert, en een aanwijzing in woorden ernaast zegt het: `← begin hier` naast `► Init`, dan `← als Claude heeft voorgesteld` naast `► schrijven`;
  - onder `► Init`, wat het kader mist (`ontbreekt: …`); een project zonder enige kennisbank zegt „Er wordt nog niets in elke sessie geladen.” boven het blok;
  - de leermodus en de groottelimieten verschijnen zodra de init het beleid heeft geschreven.
  - Getypt draait elke skill nog steeds: het blok begeleidt alleen.
  - Zodra het kader is opgezet, toont de pagina zich helemaal, en `► snel` pulseert met `← volgende: een eerste oordeel` tot de eerste controle.
  - Met de optie Beweging uit pulseert niets; de aanwijzingen blijven.

**Zijn opties** staan onderaan de pagina. Ze staan ook in `/config`, als „Kennisbank: …”.

| Optie | Standaard | |
|---|---|---|
| Controle met | `script` | Hoe de controle telt als een knop hem start: `script` (Node; exact, minder tokens) of `model` (geen Node; meer tokens, minder exact). `off` toont geen live cijfers op de pagina, alleen die van het laatste rapport, en draait geen automatisering. |
| Automatisering | aan | Telt de cijfers van de pagina opnieuw, één keer als een sessie start, na een beurt die een kennisbankbestand wijzigde, en op zijn timer. Problemen zetten een gele `▲` naast `t`. Het leest alleen bestanden en kost geen tokens. |
| Timer | 10 minuten | Met de automatisering aan telt hij ook elke zoveel minuten (0, 5, 10 of 30), zodat een wijziging in een andere editor ook verschijnt. |
| Auto-controle | uit | Met de automatisering aan start de mod, als hij nieuwe problemen vindt, zelf `► snel`. Hij doet dat één keer per toestand van de kennisbank, als Claude inactief is. **Het kost tokens**: ongeveer $0.2–0.6 op Claude Opus 5.5 tegen API-prijzen. |
| Auto-leren | uit | Nadat het gesprek is gecomprimeerd, start de mod het leren aan het eind van de beurt, één keer per compressie. **Het kost tokens.** Zolang het uit staat, zegt een `▲` na een compressie dat het leren misschien de moeite waard is. |

## Veiligheid

- **Een back-up vóór elke schrijfactie.** De init, het leren, de optimalisator en de twee instellingen van de pagina maken allemaal eerst een back-up van de bestanden die ze zullen wijzigen, naar `AI/.kb/backup-<time>/`. Instructiebestanden zijn vaak niet gecommit of genegeerd, dus op git kan niet worden gerekend om ze terug te brengen. Een run die niets wijzigde, verwijdert zijn back-up.
- **Een bewaker na elke schrijfactie.** De init en het leren vergelijken de regels van de bestanden voor en na.
  - **Voor de init zijn dit fouten:**
    - een regel verwijderd of vervangen (een regel verhuisd naar een ander bestand is goed);
    - een placeholder in de tekst achtergebleven;
    - een themabestand dat in de kaart ontbreekt;
    - een kader waarvan een deel ontbreekt.
  - **Voor het leren zijn dit fouten:**
    - het besluit van een mens verwijderd;
    - een themabestand zonder rij in de kaart.
  - **Een correctie is toegestaan**, en wordt voor het log opgesomd.
  - **De splitsing van de optimalisator** wordt bewaakt zoals de init (een regel mag verhuizen, nooit verdwijnen), en zijn opruiming zoals het leren. Bij een fout maakt hij het schrijven zelf ongedaan.
  - **Wat er met een fout gebeurt:** de skill herstelt hem uit de back-up en voert de bewaker opnieuw uit.
- **Smalle rechten.** Elke skill mag alleen deze bestanden schrijven:
  - de controle: `AI/.kb/`;
  - de init en het leren: `CLAUDE.md`, `AGENTS.md` en `AI/`;
  - en de init ook `.gitignore`;
  - de optimalisator: `AI/.kb/` (zijn antwoorden); zijn script wijzigt de kennisbank alleen in een `write`-stap waar je om vroeg.
  - Al het andere is niet vooraf goedgekeurd: de gebruikelijke toestemmingsregels van Claude Code gelden ervoor.
- **De pagina schrijft één bestand:** de twee regels van het beleid, op een druk, na een back-up.
- **Nooit:** een commit, een push, een wijziging aan de code, of het uitvoeren van een build of een test.

## Vereisten

- **Claude Code 2.1.328 of nieuwer**, met de mod geïnstalleerd.
- **Node.js 22.18 of nieuwer** voor de scripts van de skills, die TypeScript direct uitvoeren. Zonder:
  - biedt de controle zijn modelmodus aan;
  - gaan de init en het leren door zonder het script. Ze maken nog steeds eerst een back-up van elk bestand, maar er is geen bewaker en geen vastgelegde staat, en ze zeggen dat.
- De skills zijn gewone agent-skills. GitHub Copilot CLI laadde ze in één test, maar alleen Claude Code wordt ondersteund.

## Kosten en gegevens

- **Een run is een gewone beurt van je sessie, op zijn model.** Het kost tokens tegen API-prijzen, of telt mee voor de gebruikslimieten van je abonnement bij een abonnement.
- **Wat runs kostten in onze tests.** Dit zijn gemeten voorbeelden, geen beloften: november 2026, Claude Opus 5.5, API-prijzen, een handvol projecten.
  - een init: $0.6–1.0;
  - een leerronde: $0.25–0.8;
  - een snelle controle: $0.2–0.6;
  - een plan van de optimalisator: $0.6–0.75; een opruiming: ongeveer $0.25; een `write`-stap: $0.15–0.45 (de beurt; het verplaatsen zelf is een script);
  - een volledige ronde: ongeveer $3–6 voor 115 KB.
- **De automatisering en zijn timer lezen alleen bestanden en kosten geen tokens.** Alleen Auto-controle en Auto-leren starten zelf runs, en beide staan standaard uit.
- **Wat wordt gelezen:**
  - de bestanden van het project;
  - voor het leren en de geschatte besparing, de lokale transcripten van Claude Code van dit project (`~/.claude/projects/<project>/`);
  - voor het plan van de optimalisator, de tekst van de nieuwste verzoeken in die transcripten (maximaal 30, elk afgekapt op 400 tekens), als zijn steekproef. Die gaat naar het model van je sessie zoals elk bestand dat Claude leest; zijn rapport bevat alleen aantallen.
- **Wat je machine verlaat:** niets behalve de eigen modelaanroepen van je Claude Code-sessie. Zie [PRIVACY.md](../PRIVACY.md).

## Wat het nog niet is

- **De balans van de optimalisator is een schatting.** Zijn 4 beurten per leesactie werden gekalibreerd op twee projecten, en zijn steekproef is het oordeel van het model over welke bestanden elke taak zou lezen. Na een splitsing toont de sectie „Topic file reads” van de controle de echte leesacties.
- **Een themabestand wordt alleen bij zijn koppen gesplitst.** Een sectie boven de groottelimiet zonder subsectie kan niet worden gedeeld en blijft heel; haar met de hand onder subsecties groeperen laat een later plan haar splitsen.
- **De splitsing van een themabestand dient meer zijn groottelimiet dan de tokens.** Een themabestand wordt alleen betaald als een taak het leest, dus zijn schatting is een richtlijn: bij ons tweede project was de schatting voor elke voorgestelde splitsing een klein verlies.
- **De drempels en de standaard groottelimieten zijn oordeelswaarden.** Ze komen van een handvol projecten, van een leeg tot een waarvan de kern was gegroeid tot boven 50 KB.
- **Het deel van een controle dat het model doet, kan tussen runs verschillen.** Het deel van het script is exact.
