# Context

> **Nieuw in 0.2.0.** De contextpagina in het paneel: de context van het gesprek in één oogopslag, een compressie met één druk, en, zodra de context zo ver is gegroeid dat comprimeren loont, de compressie zelf, of, met een schakelaar, alleen een tip. Ze leest wat Claude Code over de sessie meldt. Sinds 0.2.1 staat haar automatische modus standaard aan: die voert `/compact` uit, een samenvattingsaanroep die tokens kost. Uitgeschakeld voert de pagina niets uit dat tokens kost, tenzij je een compressie bevestigt.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: de contextpagina, 1 minuut 4 seconden"></a><br>Een video van 1:04 met Engelse uitleg.</p>

Elk verzoek dat Claude Code verstuurt, draagt het hele gesprek mee. De promptcache maakt elk token goedkoop, maar het gesprek wordt bij elk verzoek opnieuw gelezen, dus een lang gesprek kost met elke beurt meer. Een compressie vervangt het gesprek door een samenvatting, en elk verzoek daarna draagt minder mee. Claude Code comprimeert zelf alleen vlak bij de limiet van het contextvenster, of na ongeveer een uur inactiviteit. Bij een venster van 1M laat dat een lang stuk over waarin elk verzoek voor enkele honderdduizenden tokens betaalt.

De contextpagina toont waar het gesprek staat, en zegt wanneer een compressie meer zou besparen dan ze kost. Hoe we het op echte transcripten hebben doorgerekend, staat in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#compressie-vanaf-een-drempel).

## Inhoud

- [Wat een compressie doet](#wat-een-compressie-doet)
- [Aan de slag](#aan-de-slag)
- [Hoe het werkt](#hoe-het-werkt)
  - [De drempel en de basis](#de-drempel-en-de-basis)
  - [Wanneer het wacht](#wanneer-het-wacht)
  - [De tip](#de-tip)
  - [Uit zichzelf](#uit-zichzelf)
- [De instellingen](#de-instellingen)
  - [Globaal of deze sessie](#globaal-of-deze-sessie)
- [Wat je wint, en wanneer](#wat-je-wint-en-wanneer)
- [De pagina in het paneel](#de-pagina-in-het-paneel)
- [Risico's](#risicos)
- [Wat het niet doet](#wat-het-niet-doet)
- [Kosten en gegevens](#kosten-en-gegevens)

## Wat een compressie doet

- **Elk verzoek leest het hele gesprek** uit de promptcache. Bij Claude Opus 5.5 kost het lezen uit de cache $0.20 per miljoen tokens, dus een gesprek van 450k tokens kost ongeveer $0.09 per verzoek alleen om gelezen te worden, vóór enig werk.
- **`/compact` stuurt het gesprek één keer naar het model en vraagt om een samenvatting.** Het gesprek gaat verder vanaf de samenvatting. In onze livecontrole gingen 452 567 tokens omlaag naar 17 005 in 48 seconden, voor ongeveer $0.41.
- **Wat een verzoek direct daarna meedraagt, is de basis:** de tools, de instructies en de samenvatting. In onze transcripten was dat 67–139k tokens.
- **Een compressie heeft haar prijs:** de samenvattingsaanroep, de nieuwe basis die in de cache wordt geschreven, wachttijd (83 seconden in de mediaan van onze transcripten) en details die verloren gaan, zodat Claude misschien bestanden opnieuw leest.
- **Claude Code comprimeert zelf** vlak bij de limiet van het venster (bij 93–97% in onze transcripten), en na ongeveer een uur inactiviteit, net voordat de cache verloopt.

## Aan de slag

Druk in het paneel op `t`, dan op `Context`. Er is niets in te stellen: standaard comprimeert het paneel zelf bij 50%, met de eigen instellingen van deze sessie.

1. De eerste rij van de pagina, `Context`, toont het aandeel en de tokens. Druk erop om nu te comprimeren: een paneel vraagt je te bevestigen (`► nu comprimeren`).
2. Bij de drempel voert het paneel aan het eind van de beurt `/compact` uit; het log noteert het.
3. Om zelf te beslissen, zet je `Zelf` uit: dan komt in plaats daarvan een tip (een toast, een dalend klokkenspel, de pulserende `▾` van de header), en open je de pagina en beslis je.

De `▾` vóór het contextaandeel in de header opent dezelfde bevestiging vanuit de boom.

## Hoe het werkt

### De drempel en de basis

Aan het eind van elke hoofdbeurt leest het paneel de context die Claude Code voor die beurt heeft gemeten, en vergelijkt die met een punt:

- **Het punt** is de grootste van twee: het aandeel van het venster dat de drempel aangeeft (standaard 50%), en de laatste basis plus 200k tokens.
- **Nooit boven 90%:** daar komt de eigen compressie van Claude Code eerst, dus laat het paneel het daaraan over.

Drie voorbeelden, met een basis van 78k tokens:

| Venster | Drempel | Het punt |
|---|---|---|
| 1M | 50% | 500k tokens (de drempel) |
| 1M | 20% | 278k tokens (de basis + 200k) |
| 200k | elke | geen: de basis + 200k ligt boven 90%, dus de eigen compressie van Claude Code volstaat |

**De basis** is het eerste gemeten verzoek na een compressie. Zolang er geen compressie is gezien, is het de eerste meting van de sessie, hoogstens 100k tokens (een hervatte of herladen sessie meet eerst het hele gesprek). Tussen een compressie en het volgende verzoek is er nog geen: de pagina zegt `gemeten bij het volgende verzoek`.

### Wanneer het wacht

Het paneel beslist alleen aan het eind van een beurt, en alleen als dit allemaal geldt:

- de context is gemeten, niet de schatting met `~` die Claude Code vóór een antwoord geeft;
- er is geen subagent of workflow-run bezig: zijn resultaat zou in een al samengevat gesprek terechtkomen;
- er wacht of loopt geen compressie;
- de laatste compressie was minstens 10 minuten geleden.

`Zelf` aanzetten start dus op zichzelf niets: het einde van het volgende antwoord beslist. Zodra de context voorbij het punt is, zegt de rij `Volgende` van de pagina wat er komt: `einde beurt: compressie`, `einde beurt: tip`, of `bereikt` als de tip al is gekomen.

### De tip

Met `Zelf` uit zegt het paneel één keer per cyclus, dus tot de volgende compressie, dat comprimeren loont:

- **een toast:** `Context 52%: nu comprimeren bespaart ~$0.08 per verzoek · ▾ in de kop`;
- **een dalend klokkenspel** (`Compressie` op de geluidenpagina);
- **de `▾` van de header** vóór het contextaandeel pulseert, tot een compressie;
- **de contextpagina** toont het aandeel van de rij `Context` in geel met `▲`, en daaronder `▲ comprimeren loont: ~$0.08 minder per verzoek`; de rij `Context` van de optimalisatiepagina, en `t` in de toetsenrij, tonen ook een `▲`.

De besparing is het aantal tokens boven de basis tegen de leesprijs van de cache van het model. Het is een schatting, vóór wat de compressie verliest.

### Uit zichzelf

Met `Zelf` aan (de standaard) voert het paneel bij het punt aan het eind van de beurt zelf `/compact` uit, alsof je het had getypt. Er komt geen toast en geen geluid; het log noteert het (`gecomprimeerd (auto · 45%)`). Als het commando niet loopt, zegt een toast waarom.

## De instellingen

Op de contextpagina, onder haar status:

| Instelling | Standaard | |
|---|---|---|
| `Drempel` | 50% | Het aandeel van het venster vanaf waar comprimeren loont: 20% tot 90% in stappen van 5, of uit. |
| `Zelf` | aan | Bij het punt voert het paneel aan het eind van de beurt zelf `/compact` uit, in plaats van de tip. Het kost een samenvattingsaanroep. |
| `Geluid` | aan | Het klokkenspel van de tip, één keer per cyclus. De geluidenpagina schakelt het ook (`Compressie`). |
| `Toast` | aan | De toast van de tip, één keer per cyclus. |

Met de drempel uit wachten de andere drie: ze zijn gedimd en houden hun waarden. Met `Zelf` aan wachten het geluid en de toast. In `/config` heten de opties `compactAt`, `compactAuto`, `soundCompact` en `compactToast`.

### Globaal of deze sessie

De rij erboven, `Instellingen  ○ Globaal  ● Deze sessie`, kiest welke instellingen in deze sessie gelden:

- **Globaal:** de opties hierboven, in elke sessie dezelfde, zoals `/config` ze bewaart. Een wijziging hier gaat naar `/config`.
- **Deze sessie:** de eigen instellingen van de sessie, los van `/config`. Ze gelden standaard (sinds 0.2.1), dus een wijziging hier blijft in deze sessie.
- **Een sessie start met beide gelijk**, overgenomen uit de globale opties zoals ze op dat moment staan, waarbij haar eigen instellingen gelden, en bewaart ze in haar gegevens: een `/resume` gaat ermee verder. Een wijziging in een andere sessie bereikt nieuwe sessies alleen als ze in de globale is gemaakt.

## Wat je wint, en wanneer

Een replay van onze eigen lokale transcripten rekende de regel door voordat hij werd gebouwd (de methode en de tabellen staan in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.nl.md#compressie-vanaf-een-drempel)):

- **Bij 50%** bespaarde hij 15.2% van de kosten van de hoofdgesprekken in de repository die we maten, en voegde hij in 60 dagen 18 compressies en 24 minuten wachten toe; over alle projecten op dezelfde machine 17.5%.
- **Bij 40%** bespaarde hij ongeveer vijf procentpunten meer, maar met ongeveer de helft meer compressies en wachten (28 compressies in plaats van 18). Onder 40% groeit de besparing nauwelijks nog.
- **Eén compressie verdient zich in een lang gesprek snel terug.** In onze livecontrole kostte een verzoek bij 452k tokens ongeveer $0.09 aan lezen, en een bij de nieuwe basis van 78k ongeveer $0.016. De compressie, ongeveer $0.41, was na ongeveer zes verzoeken terugverdiend.

Het loont het meest in lange gesprekken op een venster van 1M die na de compressie doorgaan. Het loont weinig of niets in een kort gesprek, in een sessie die bijna afloopt, of op een venster van 200k, waar de ondergrens het tegenhoudt. En het kan meer kosten dan het bespaart waar het werk de net besproken details nodig heeft: een lang debuggesprek, een half afgemaakte wijziging over veel bestanden.

De cijfers van de replay zijn een bovengrens voor het geld: hij ziet niet de bestanden die na een compressie opnieuw worden gelezen, de verloren details of de kwaliteit van de antwoorden. Waar die zwaarder wegen, zet je `Zelf` uit: dan geeft het paneel alleen een tip.

## De pagina in het paneel

Druk op `t`, dan op `Context`. De pagina, van boven naar beneden:

| Rij | Wat ze toont |
|---|---|
| `Context` | Het aandeel en de tokens ten opzichte van het venster (`~` zolang geschat), `▲` en een geel aandeel vanaf 75% of met de tip. Druk erop om te comprimeren, na een bevestiging. Terwijl een compressie wacht of loopt: `‖ in wachtrij`, dan `comprimeert`. |
| `▲ comprimeren loont` | Met de tip: wat nu comprimeren per verzoek bespaart. |
| `Basis` | Wat een verzoek direct na de laatste compressie meedroeg, of `gemeten bij het volgende verzoek`. |
| `Volgende` | Waar het punt ligt (`vanaf ~500.0k`); zodra de context ervoorbij is, wat er aan het eind van de beurt komt; `die van Claude Code, bij de limiet` waar het punt boven 90% ligt. |
| `Laatste compressie` | Hoe lang geleden, wie haar ook startte. |
| `Instellingen` | Welke instellingen gelden: `Globaal` of `Deze sessie`. |
| `Drempel`, `Zelf`, `Geluid`, `Toast` | De geldende instellingen, elk met een regel erover. |

`h` opent de help van de pagina, die elke rij uitlegt; `t` gaat terug naar de optimalisatiepagina.

## Risico's

- **Een compressie haalt details weg.** Het model leest misschien bestanden opnieuw, vraagt opnieuw, en maakt soms een fout. Standaard comprimeert het paneel zelf, en de help zegt wat dat kost; waar het werk de details nodig heeft, zet je `Zelf` uit voor een tip in plaats daarvan.
- **Het wachten.** Een compressie duurt ongeveer 80 seconden. Ze start aan het eind van een beurt, en een bericht dat je intussen typt, wacht in de rij.
- **De tip zou kunnen zeuren** als hij vaak kwam. De ondergrens boven de basis en de tussenpoos van 10 minuten dunnen hem uit, en hij komt één keer per cyclus.
- **Claude Code kan zijn eigen compressie veranderen.** Het plafond van 90% en de meting van de basis hangen er niet van af hoe het comprimeert.

## Wat het niet doet

- **Meerdere vaste niveaus.** De ondergrens boven de laatste basis vervangt ze, op elk venster.
- **Subagents comprimeren.** Alleen het hoofdgesprek.
- **Tijdens een beurt comprimeren.** Alleen aan het eind van een beurt.
- **De instellingen of omgevingsvariabelen van Claude Code wijzigen.** Haar eigen opties zijn die van de mod, in `/config`.
- **Bij inactiviteit comprimeren.** Dat doet Claude Code zelf, na ongeveer een uur.

## Kosten en gegevens

- **De pagina kost niets.** Ze leest het verbruik dat Claude Code voor de sessie meldt; geen modelaanroep, geen netwerkaanroep.
- **Een compressie kost een samenvattingsaanroep**, uitgevoerd in je sessie alsof getypt: ongeveer $0.41 bij 452k tokens op Claude Opus 5.5 in onze livecontrole (tegen API-prijzen).
- **Wat ze bewaart:** de globale opties in de gebruikersinstellingen van Claude Code (`/config`), en de twee sets instellingen van deze sessie in de gegevens van de sessie in de eigen opslag van de mod. Geen tekst van het gesprek.
