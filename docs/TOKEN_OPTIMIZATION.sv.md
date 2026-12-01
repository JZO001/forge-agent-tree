# Tokenoptimering

Vi arbetar på sätt att använda färre tokens i Claude Code utan att få sämre svar. Den här sidan redovisar varje teknik öppet, så att vem som helst kan kontrollera våra påståenden:
- vad vi gjorde;
- vad vi mätte;
- vad det kostade;
- vad som gick fel.

Metoderna är skrivna för vilket projekt som helst. Siffrorna kommer från de projekt vi mätte och är märkta som exempel.

| Teknik | Status |
|---|---|
| [Optimering av kunskapsbasen](#optimering-av-kunskapsbasen) | **I modden sedan 0.2.0.** Fyra skills och en sida i panelen sätter upp ett projekts kunskapsbas, kontrollerar den, håller den aktuell och optimerar den (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md)). Ett beteendetest på verkliga kodningsuppgifter fann uppdelningen säker för kvaliteten, medan dess besparing berodde på projektet ([Exempel 4](#exempel-4-beteendetester-på-verkliga-kodningsuppgifter-november-2026)), och en vecka av verkligt arbete efter det här arkivets uppdelning sparade 20% av sin kostnad ([Exempel 5](#exempel-5-en-vecka-av-verkligt-arbete-efter-uppdelningen-november-2026)), så optimeraren uppskattar balansen innan den delar upp ([Optimerarens balans](#optimerarens-balans)). Metoden nedan fungerar också för hand. Inget som kostar tokens körs om du inte startar det, eller slår på ett av två alternativ som är avstängda som standard. |
| [Tokendiet](#tokendiet) | **I modden sedan 0.2.0.** En sida i panelen mäter vad varje anrop bär som ett projekts sessioner aldrig använder, erbjuder sig att utelämna de oanvända verktygen och MCP-servrarna vid ett tryck och märker en agent som gång på gång kör in i samma fel (se [TOKEN_DIET.md](TOKEN_DIET.sv.md)). Den anropar ingen modell och kostar inga tokens. |
| [Komprimering vid en tröskel](#komprimering-vid-en-tröskel) | **I modden sedan 0.2.0.** Vid ett varvs slut, där kontexten har nått en tröskel (50% som standard) och vuxit 200k tokens över den senaste botten, komprimerar panelen själv (påslaget som standard sedan 0.2.1), eller, med den brytaren avstängd, säger att det lönar sig att komprimera (se [CONTEXT.md](CONTEXT.sv.md)). En omspelning av verkliga utskrifter satte besparingen till 15–18% av huvudkonversationernas kostnad vid 50%, före det en komprimering förlorar. |
| [Delegeringstips: modell och effort för deluppgifter](#delegeringstips-modell-och-effort-för-deluppgifter) | **Forskning, avslutad.** Tre steg är mätta (november 2026). Modellen följer tipset när den delegerar, men den delegerar sällan, och på uppgifter med en enda prompt sparade delegering ingenting. På sökfrågor kom den lilla modellen på medium effort inom vår ribba för den stora, till 3% av kostnaden. I ett A/B-test på realistiska uppgifter delegerade modellen en gång på 60 sessioner, och varken tipset eller routing av modden sänkte kostnaden ([Vad A/B-testet visade](#vad-ab-testet-visade)). Inget är byggt. |

## Optimering av kunskapsbasen

### Problemet

Claude Code läser in ett projekts instruktionsfil i **varje** session: `CLAUDE.md`, och genom den `AGENTS.md`. Varje allmän subagent och varje workflow-agent läser in den på nytt. En sådan fil växer med projektet, tills det mesta av den bara är relevant för några få uppgifter. I det första arkivet vi mätte hade den nått 91 KB, ungefär 30 000 tokens, inlästa i varje session och varje agent.

### Tillvägagångssättet

- **En liten kärna** som varje uppgift behöver stannar i instruktionsfilen.
- **Ämnesfiler** (`AI/*.md`) tar resten, ett ämne per fil.
- **En karta** i kärnan anger, för varje ämnesfil, de uppgifter före vilka det är obligatoriskt att läsa den.
- **"Always":** några regler som varje uppgift måste följa och som går tvärs över ämnen får en enradig sammanfattning i kärnan, med en hänvisning till sin fil.

Hur modens skills sätter upp detta och håller det i form står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md). Det här kapitlet tar upp två saker till:
- metoden för att flytta en befintlig instruktionsfil som vuxit stor till den här uppbyggnaden, utan att förlora något;
- hur man avgör om flytten lönade sig.

### Metoden

1. **Säkerhetskopiera.** Varje körning kopierar först de filer den ska röra. Instruktionsfiler är ofta git-ignorerade eller ocommittade, så man kan inte lita på att git återställer dem.
2. **Gör en inventering före.** Dela upp kunskapsbasen i atomära poster, var och en en regel, ett beslut, ett faktum, en lärdom, ett förfarande eller en referens. Varje post har:
   - ett enmeningspåstående;
   - en styrka: måste, bör eller info;
   - ett exakt citat ur källan, med dess rad;
   - ett datum, vem som beslutade det och skälet, när texten anger dem.

   Ett skript kontrollerar att varje citat finns ordagrant i källan och att varje rubrik och stycke är täckt.
3. **Fas 1: flytta ordagrant.** Avsnitten flyttas till ämnesfiler oförändrade. Bara kärnans karta, dess enradiga sammanfattningar ("Always") och dess arbetsregler är ny text. Ett skript kontrollerar sedan att varje icke-tom rad i den gamla filen fortfarande finns, oförändrad, i de nya filerna.
4. **Jämför efter.** Eftersom flytten är ordagrann kan varje posts citerade rad hittas mekaniskt. Dess inläsningsvillkor kommer från kartan:
   - **kvar i kärnan:** alltid inläst;
   - **nedflyttad:** inläst bara vid sin trigger;
   - **onåbar:** ingen trigger leder dit;
   - **förlorad.**
5. **Fas 2: komprimera, noggrant.**
   - **Vad som försvinner:** upprepningar, inaktuell text, hänvisningar till ett avsnitt enbart med dess rubrik, och ordrikedom.
   - **Vad som stannar:**
     - ett designbeslut, även när koden genomför det, eftersom koden inte visar att det är ett krav;
     - varje regel, tal, villkor, skäl och datum.
   - **Ändringsloggen:** varje ändring förs in i den, med sitt slag, den gamla texten ord för ord, den nya texten och varför.
   - **Kontrollen:** ett skript kontrollerar att varje rad i de gamla filerna antingen finns kvar eller redovisas i loggen. Sedan spelar det upp loggen: varje loggad ändring, tillämpad på den gamla texten, måste ge den nya texten exakt.
6. **Ta kunskapsprovet.** Samma frågor går till den gamla och den nya kunskapsbasen, för att se om modellen fortfarande hittar och tillämpar reglerna (detaljer nedan).
   - Det är värt sin kostnad efter en uppdelning.
   - Efter en komprimering kör man det bara på de filer som krympt med minst 10%.

#### Kunskapsprovet

- **Frågor ur den gamla inventeringen:** några om kärnan och om varje ämnesfil. Vårt första prov hade 60 frågor, 8 om kärnan och 4 för varje ämnesfil.
  - **Scenariofrågor** (44 av de 60): en realistisk liten uppgift vars rätta svar beror på en regel, utan att nämna den. Till exempel: "du lägger till `started 3m ago` på en agentrad: vilken färg får `3m` och `ago`?"
  - **Minnesfrågor** (16 av de 60).
  - Varje fråga har en svarsnyckel och ett "fel om"-villkor.
- **Två sandlådor.** Båda är lokala kloner av arkivet utan remote. Den ena innehåller den gamla instruktionsfilen, den andra den nya kärnan och ämnesfilerna.
- **Nya headless-sessioner.** Varje fråga körs i en ny `claude -p`-session i varje sandlåda, två gånger:
  - bara verktygen Read, Grep och Glob finns tillgängliga;
  - inga MCP-servrar, och ingen sparad session.

  Sessionens logg visar vilka ämnesfiler modellen läste.
- **Blind rättning.** En separat session i en neutral mapp rättar de fyra svaren på varje fråga mot nyckeln. Den ser dem under blandade etiketter och får aldrig veta vilken kunskapsbas som skrev vilket.
- **Regression:** den gamla kunskapsbasen får minst en halv poäng bättre i genomsnitt, där godkänt räknas som 1, delvis som 0.5 och underkänt som 0.

### Att uppskatta besparingen

Besparingen kan uppskattas före uppdelningen, ur projektets egen historik, utan modellanrop. Claude Code sparar en lokal utskrift av varje session (`~/.claude/projects/<project>/`). Varje modellanrop i den registrerar sina tokens:
- skrivna till promptcachen;
- lästa från den;
- ocachad inmatning;
- utmatning.

Uppskattningen spelar upp det tidigare arbetet som om den mindre kärnan hade funnits.

- **Skillnaden per inläsning (Δ):** hur många färre tokens den alltid inlästa delen bär. Filstorlekar ger en gratis uppskattning; två korta headless-körningar, en per uppbyggnad, mäter den.
- **Vilka anrop som bär instruktionsfilen:**
  - huvudsessionen, allmänna subagenter och workflow-agenter läser in den;
  - inbyggda sökagenter (som Explore och Plan) och guideagenter gör det inte.
- **Skriven eller läst:**
  - Vid en kallstart skrivs filen till cachen. Det gäller en ny session eller agent, det första anropet efter en komprimering och en utgången cache. Med livslängden på en timme kostar en skrivning dubbelt inmatningspriset.
  - Vid varje annat anrop läses den, till en liten bråkdel av inmatningspriset.
  - Varje anrops användning visar vilket.
- **Advisor** läser den vidarebefordrade utskriften ocachad, så varje konsultation betalar för filen till advisor-modellens inmatningspris.
- **Vad som kommer tillbaka:**
  - De ämnesfiler en uppgift läser blir kvar i resten av den kontexten.
  - Att läsa dem kan ta extra varv, och varje extra varv läser om hela kontexten.

**Utan historik** (ett nytt projekt, eller en instruktionsfil kopierad från ett annat projekt) finns inget att spela upp. Kontrollen visar då:
- vinsten per händelse: ett cachat anrop, en kallstart, en ny agent, en advisor-konsultation;
- generiska exempelsessioner, märkta som exempel.

Den säger också att inga projektdata finns än, och att en riktig uppskattning är värd att köra efter några dagars arbete.

#### Exempel: det första arkivet

Detta är en prognos, inte en mätning. Den tar två dagars arbete i arkivet före uppdelningen ($497 till API-priser) och räknar om dem med filstorlekarna efter den.

| Ämnesfiler lästa per kontext | Nettobesparing | Förblir positiv så länge läsningarna lägger till färre än |
|---|---|---|
| inga (den övre gränsen) | 6.0% | 12.8% fler varv |
| 2 | 5.0% | 10.7% fler varv |
| 4 | 4.0% | 8.6% fler varv |
| alla 13 | −0.2% | aldrig: den förlorar även utan extra varv |

- **Den övre gränsen i tokens:**
  - 18% färre skrivna till cachen;
  - 6.5% färre lästa från den;
  - 6.8% mindre ocachad advisor-inmatning.
- **Långa huvudsessioner vinner lite.** Deras kontext går upp i hundratusentals tokens, så 30 000 färre är en liten andel, och cacheläsningar är billiga.
- **Kallstarter vinner mest:** nya agenter, headless-körningar, en utgången cache. I provets korta headless-körningar kostade den nya uppbyggnaden 44% mindre per fråga.
- **Att läsa varje ämnesfil förlorar.** Uppdelningen lönar sig bara när triggerna är precisa.
- **Nettot beror på två saker som ännu inte mätts på verkligt arbete:**
  - hur många ämnesfiler en kontext läser;
  - hur många varv det lägger till.

  En senare mätning på verkliga sessioner med den nya uppbyggnaden ersätter dessa antaganden. Som varje uppskattning här körs den bara när du ber om det. En vecka efter uppdelningen skedde det: [Exempel 5](#exempel-5-en-vecka-av-verkligt-arbete-efter-uppdelningen-november-2026).

### Vad vi lärde oss (och vad ett verktyg måste göra)

1. **Flytta ordagrant först, komprimera senare.** En ordagrann flytt kan bevisas förlustfri av ett skript: 502 av 502 rader i vår första uppdelning. Omformulering kan inte bevisas så, så den kommer som nummer två, med en ändringslogg, efter att den första fasen godkänts.
2. **Säkerhetskopiera alltid.** I vårt första projekt var instruktionsfilerna git-ignorerade, så git hade inte återställt dem.
3. **Ge inventeringens bedömare en enda rubrik.**
   - Våra sex bedömare, var och en på sin egen del, betecknade mellan 12% och 85% av liknande beskrivande text som "måste", så antalen gick inte att jämföra.
   - Att bedöma allt på nytt i ett svep, med en rubrik och delade exempel, rättade det: 703 måste, 4 bör, 254 info.
4. **"0 onåbara" bevisar ingenting** när kartan och filerna kommer från samma lista: varje fil är nåbar per konstruktion. Bara beteendetester visar om en trigger utlöses för en verklig uppgift.
5. **Kontrollera sammanfattningsraderna.** Kärnans enradiga sammanfattningar är ny text. Två av våra första sju var oriktiga mot källan. Reglerna de återgav fel:
   - modellnamn och tecken översätts inte;
   - tre vädertecken är det kända undantaget från enrutsregeln.
6. **Ange en trigger efter ämne, inte bara efter filer.**
   - Vårt prov hittade två triggers som angav filer men inte ämnet. En fråga om att logga aviseringar öppnade aldrig aviseringsfilen, så modellen kände inte till en regel som förbjuder just den hooken.
   - Att vidga båda triggerna rättade det.
   - För en regel som går tvärs över ämnen och är dyr att bryta fungerade en enradig "Always"-sammanfattning i kärnan även där ämnesfilen inte öppnades.
7. **Ett enda betyg kan dölja en kunskapslucka.**
   - På en fråga misslyckades båda versionerna mot den strikta nyckeln. Men den gamla citerade den förbjudande regeln och flaggade konflikten, medan den nya inte kände till regeln alls.
   - Betygsätt två saker var för sig: **känner** svaret till regeln, och **följer** det den.
   - När uppgiften står i konflikt med en regel räknas det som rätt att flagga konflikten och fråga.
8. **Provet hittar också avvikelser mellan kunskapsbasen och koden.**
   - I vårt prov öppnade den nya versionen ett test och rapporterade vad det verkligen gör: det testar 7 bredder. Instruktionsfilen sa "varje bredd från 36 till 120", och den gamla versionen upprepade det.
   - Det såg ut som en regression. Det var en felaktig regel, och vi rättade texten.
   - Ett verktyg måste rapportera sådana fall som en egen kategori: kunskapsbasen och koden är oense.
9. **Rättningen är brusig.** Samma svar fick betyget "godkänt" en gång och "delvis" en gång, beroende på vilka svar som rättades bredvid det. Upprepa varje fråga, minst två gånger per version, och räkna en regression först när den är konsekvent.
10. **Körprogrammet måste respektera budgeten exakt.**
    - Vår första omkörning räknade tidigare körningars kostnad två gånger och stannade efter en körning. Vi rättade det.
    - Att köra alla första försök före något andra försök gör att ett budgetstopp ändå lämnar varje fråga besvarad en gång i båda versionerna.
11. **Experimentera i en sandlåda.** Använd lokala kloner utan remote, inga MCP-servrar och skrivskyddade verktyg, så att ingen testsession kan pusha, posta eller skriva någonstans.
12. **Subagenter kan inte ersätta nya sessioner.**
    - En subagent arbetar i förälderns mapp, får instruktionerna på samma sätt som föräldern och ärver dess inramning.
    - Bara en separat headless-session visar hur en ny session beter sig med en given kunskapsbas, och bara den rapporterar sina exakta tokens och sin kostnad.
13. **Var ärlig om besparingen.**
    - I huvudkonversationen läses instruktionsfilen från cachen, vilket kostar en bråkdel av ett öre per anrop, så besparingen där är liten.
    - Den är större där många agenter startar eller cachen blir kall, och varje session vinner kontextutrymme.
    - Vi lovar ingen kvalitetsvinst.
    - På en prenumeration kan vi inte säga hur mycket långsammare gränserna används.
14. **Den stora vinsten är uppdelningen. Komprimering är en rättelse.**
    - I båda projekten vi mätte minskade uppdelningen den alltid inlästa texten med 86% och 69%.
    - Noggrann komprimering vann 0.6% och 2.2%.
    - Dess värde är riktighet: inaktuell text, motsägelser och felaktiga hänvisningar försvinner.
15. **Arbeta alltså i den här ordningen:**
    1. kontrollera;
    2. dela upp, när kärnan är över sin storleksgräns och mycket av den hör till bara ett ämne;
    3. städa sedan, för hand eller guidat.
16. **En kartrad betalas i varje session.** Ge den bara filen och dess trigger. I en av våra uppdelningar kostade en beskrivning i varje rad 6 KB för sju rader.
17. **Spela upp ändringsloggen.** En radkontroll missar en ändring som löper över flera rader. Att tillämpa varje loggad ändring på den gamla texten måste ge den nya texten exakt.
18. **Uppdelningen skadade inte kvaliteten på verkliga kodningsuppgifter.** På 22 verkliga uppgifter och 44 korta frågor i två projekt bröt den uppdelade versionen högst 0.25 fler regler per körning och missade aldrig en regel konsekvent. Två av dess triggers utlöstes inte för en uppgift de borde ha täckt; vi skärpte dem, och en omkörning läste båda filerna.
19. **Om uppdelningen sparar pengar beror på vad en uppgift läser tillbaka.** Besparingen är det som lämnar kärnan; kostnaden är det en uppgift läser tillbaka, plus ett varv för varje fil den läser. Där 136 KB lämnade kärnan kostade verkliga uppgifter 20% mindre. Där 35 KB lämnade kärnan, och två små filer av den lästes i varje körning, kostade de 15% mer.
20. **Behåll i kärnan det de flesta uppgifter behöver, och lägg små filer som läses tillsammans i en.** En liten fil som varje uppgift läser sparar ingenting: den hamnar i kontexten ändå, och kostar ett varv till.

### Exempel 1: den första uppdelningen (det här arkivet, november 2026)

> Det här arkivet håller sina instruktionsfiler, sina ämnesfiler och optimeringens arbetsmapp lokala (git-ignorerade), så filerna som nämns här finns inte på GitHub. Det är ovanligt: de flesta projekt delar sin kunskapsbas i arkivet, och modens init gör så som standard.

Alla siffror kommer från ett arkiv, Claude Opus 5.5 med användarens inställningar, och API-priser. På en prenumeration räknas samma arbete mot användningsgränserna i stället.

| | Före | Efter |
|---|---|---|
| Alltid inläst instruktionsfil | 91 340 bytes | 12 740 bytes (kärna) och 13 ämnesfiler på 3–11 KB |
| Prompttokens i en minimal headless-körning | 71 962 | 42 031 (**29 931 färre per inläsning**) |
| Provpoäng, efter rättelserna i lärdomarna ovan | 0.96 | **1.00** |
| Provets kostnad per fråga (medel) | $0.214 | **$0.12** (44% mindre), med 5.5 varv i stället för 3.1 |

- **Prompttoken-siffran är ett brutto-tak.** Den kommer från en körning på vardera sidan. Nettobesparingen per inläsning är ungefär 29 900 tokens minus det uppgiften läser ur ämnesfilerna.
- **Claude Code skriver sin promptcache med livslängden på en timme.** På Opus 5.5 kostar det $8 per miljon tokens, dubbelt inmatningspriset. Kostnaden för en körning stämde med detta på öret. En kallstart kostar därför ungefär $0.24 mindre med den mindre kärnan.
- **Modellen läste den ämnesfil en fråga hörde till i 74–76% av körningarna.** Där den inte gjorde det svarade den oftast ändå rätt utifrån kärnan eller koden.
- **Provets 60 frågor är korta fråge-och-svar-uppgifter.** En lång arbetssession kan visa ett annat förhållande.

**Vad det kostade att ta reda på:**
- **Inventeringen:** sex parallella agenter, ungefär 796 000 tokens sammanlagt, mer än vår tidigare uppskattning för en hel körning.
- **Ny bedömning av styrkan i ett svep:** ungefär 164 000 tokens.
- **Att skriva provet:** ungefär 203 000 tokens.
- **De två mätkörningarna:** $0.62.
- **Provet:** ungefär $45, med körningarna, rättningen, ett rökprov och ett felaktigt omkörningsförsök som vi förkastade.

**Den engångskostnad inventeringen och provet innebär är verklig.** Om optimeringen betalar sig själv måste mätas på verkligt arbete, inte antas; en vecka av det mäts i [Exempel 5](#exempel-5-en-vecka-av-verkligt-arbete-efter-uppdelningen-november-2026).

### Exempel 2: komprimering av samma kunskapsbas (november 2026)

Två dagar efter uppdelningen hade kunskapsbasen vuxit till 115 KB. Vi körde fas 2 på den, noggrant, som [metoden](#metoden) beskriver, i en sandlådekopia: ett modellanrop per fil, vart och ett med den nya texten och dess ändringslogg som resultat.

Vad det gav:
- **44 ändringar:** 16 hänvisningar namnger nu en fil, 14 upprepningar blev en hänvisning till filen som innehåller regeln, 9 inaktuella stycken och 5 ordrika.
  - Ett av de inaktuella styckena var ett riktigt fel i kärnan: den räknade fortfarande språken från före det att ett lagts till.
- **Bara 0.6% mindre** (654 bytes av 114 KB). Kärnan blev inte kortare alls. Vinsten är kvalitet, inte tokens.
- **Kunskapsbaskontrollen hade förutsagt detta.** Den kontrollen är nu skillen `forge-kb-check` (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md)). Dess omdöme om kärnan var "städa den för hand", inte "dela upp" eller "komprimera".
- **28 av inventeringens 1 162 poster fick sin formulering rörd.** En oberoende genomgång hittade 27 av dem i den nya texten, omformulerade eller sammanslagna. Den 28:e var en mening historia, avsiktligt borttagen och loggad. Ingen regel försvagades.
- **Vi hoppade över hela provet.** Enligt vår egen regel körs det bara på filer som krymper med minst 10%, och ingen gjorde det.
- **Kostnaden:** $7.90 (inventeringen av vad som lagts till sedan uppdelningen $1.45, komprimeringen $5.56, den oberoende kontrollen $0.89).

**Vad vi lärde oss:** att komprimera en nyss uppdelad, för hand skött kunskapsbas ger lite. Vi väntade oss att det skulle löna sig på en som vuxit okontrollerad länge. På ett andra, större projekt gjorde det inte det heller (nedan).

### Exempel 3: ett andra, större projekt (november 2026)

Vi prövade samma steg på en kopia av ett andra, större projekt. Det är privat, så bara siffror anges här; dess filer, inventeringar och rapporter stannar i sandlådan. Dess instruktionsfil för kärnan hade vuxit till 50.8 KB, 3.3 gånger standardgränsen på 15 KB. Dess ämnesfiler innehöll ytterligare 1.56 MB.
- **Fas 1 på kärnan** (en ordagrann flytt till nya ämnesfiler):
  - Uppdelningskartan kom från kunskapsbaskontrollens två körningar, sammanslagna och avgjorda av ett modellanrop. Ett skript flyttade sedan texten.
  - **Kärnan gick från 50.8 KB till 15.5 KB (−69%).** Sju nya ämnesfiler tog resten, och en radkontroll fann alla 368 rader.
  - Kontrollens omdöme ändrades från "dela upp den ytterligare" till "städa den".
- **Ett misstag på vägen.** I vårt första försök blev kärnan 19.3 KB, eftersom varje ny rad i kartan bar en lång beskrivning: 6 KB för sju rader. En kartrad betalas i varje session, så den bär nu bara titeln och triggern.
- **Fas 2, noggrant, på en ämnesfil på 25 KB: bara 2.2% mindre.**
  - 7 ändringar: 3 upprepningar och 4 inaktuella stycken. Ett av dem var en verklig motsägelse: en gammal regel mot ett senare beslut, vilket kontrollen också hade rapporterat. Det senare beslutet stod kvar, och ändringen loggades.
  - Av filens 216 inventeringsposter fick 9 sin formulering rörd: 7 finns kvar, och 2 togs bort avsiktligt.
- **En bättre kontroll.** Vår radkontroll flaggade 3 rader som ologgade. Bara slutet på var och en hade ändrats, och den loggade ändringen löpte över flera rader. Därför spelar vi nu också upp loggen. Den gav den nya texten exakt, här och för alla 14 filerna i det första arkivet.
- **Kostnaden:** $4.73 (uppdelningskartan $1.06, kontrollen $0.45, fas 2 $3.22).

**Vad båda projekten visar:**
- uppdelningen gav den stora vinsten: −69% av den alltid inlästa texten här, −86% i det första arkivet;
- noggrann komprimering vann lite i tokens i båda (0.6% och 2.2%).

Lärdomarna 14 till 17 ovan kommer från dessa två projekt.

### Exempel 4: beteendetester på verkliga kodningsuppgifter (november 2026)

Provet i Exempel 1 ställde korta frågor. Det här testet gav båda uppbyggnaderna av samma kunskapsbas verkliga kodningsuppgifter: samma commit, samma prompt, Claude Opus 5.5 på hög effort, varje uppgift två gånger per uppbyggnad, varje körning i en ny headless-session i sin egen git worktree.

- **De två uppbyggnaderna:**
  - **en fil:** kärnan med varje ämnesfil tillagd ordagrant; en radkontroll bevisade att varje rad fanns där;
  - **uppdelad:** kärnan med sin karta, och ämnesfilerna bredvid.
- **Vad vi mätte:**
  - **Fungerar det:** projektets egna kontroller (här typkontroll, validering och 711+ tester; i det andra projektet dess build och tester).
  - **Följde den reglerna:** en lista på 8 till 12 regler per uppgift, skriven före körningarna, rättad av ett blint modellanrop som såg diffarna under slumpmässiga bokstäver.
  - **Vad det kostade,** och körningens största kontext.
  - **Vilka ämnesfiler den läste.**
- **Omdömesregeln fastställdes i förväg.** Uppdelningen "lönar sig" om den bryter högst 0.5 fler regler per körning, aldrig missar en regel konsekvent (bruten i båda sina körningar medan enfilsversionen inte bröt den i någon), fungerar inte sämre och inte kostar mer.

| | Det här arkivet | Det andra projektet |
|---|---|---|
| Kärna, en fil / uppdelad | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Lämnade kärnan | 136 KB | 35 KB |
| Korta frågor (kostnad) | −44% (provet, Exempel 1) | −18%; varje uppbyggnad gav 1 svagare svar av 22 |
| Verkliga uppgifter | 3 uppgifter × 2 uppbyggnader × 2 körningar | 2 uppgifter × 2 uppbyggnader × 2 körningar |
| Verkliga uppgifter, kostnad | **−20%** | **+15%** |
| Verkliga uppgifter, största kontext | −29% | +9% |
| Brutna regler per körning, uppdelad minus en fil | +0.17 | +0.25 |
| Konsekventa missar | inga | inga |
| Fungerar | alla 12 körningar klarade varje kontroll | varje körning betygsatt "bra" |
| **Omdöme** | **lönar sig** | **lönar sig inte, enbart på kostnad** |

**Varför kostnaden vände:**
- I det här arkivet läste en uppgift 4 eller 5 ämnesfiler, 27–46 KB, långt mindre än de 136 KB uppdelningen tagit ut ur kärnan.
- I det andra projektet hade bara 35 KB lämnat kärnan. En backend-uppgift läste 6 eller 7 filer tillbaka, en i taget, och behövde 12 till 22 varv till. Varje varv läser den cachade kontexten på nytt: 1.35 miljoner cachade tokens i stället för 1.0 miljon.
- Två små regelfiler, ungefär 3 KB vardera, lästes i alla fyra uppdelade körningar, både backend och frontend. I praktiken behöver varje uppgift dem; i kärnan hade de kostat mindre.
- På korta frågor var uppdelningen billigare i båda projekten, eftersom det är få varv och varje anrop bär den mindre kärnan.

**Två triggers missade, och rättades sedan.** I det här arkivet lästes två ämnesfiler inte i någon av körningarna av den uppgift de hörde till: en uppgift ändrade en befintlig hook utan att lägga till en, den andra ändrade en rad som panelens andra utseende också ritar. Ingen av dem gav fler brutna regler än enfilsversionen. Vi vidgade båda triggerna så att de nämner dessa fall, och en omkörning av båda uppgifterna läste båda filerna ($4.10).

**Misstag i mätningen:**
- **Rättaren kapade långa diffar.** En uppgifts diffar var ungefär 140 KB, eftersom ett språks ord står på en lång rad, och vår rättare kapade sin inmatning vid 60 KB. Först rättades varje körning av den uppgiften med 5 brutna regler, eftersom diffen "inte visade" arbetet. Körprogrammet parar nu en lång ändrad rad med dess gamla version efter nyckel och visar bara de poster som ändrats (ungefär 31 KB, inget kapat). Den uppgiften rättades på nytt.
- **En maskinkontroll var för strikt.** Den väntade sig en ändrad språkfil. En körning återanvände i stället ett befintligt ord, vilket den blinda rättaren med rätta godtog.
- **Resultatet av en torrkörning låg i den riktiga resultatmappen,** så den riktiga omgången hade hoppat över den frågan. Torrkörningar skriver nu till sin egen mapp.
- **Ett processmisstag, inte en kunskapslucka:** i omkörningen körde en körning inte typkontrollen efter sin sista ändring, och lämnade ett typfel i sitt eget nya test. Regeln den bröt finns i kärnan, i båda uppbyggnaderna.

**Kostnaden:** ungefär $65 till API-priser: de verkliga uppgifterna och deras rättning $26.0 här och $19.6 i det andra projektet, de korta frågorna $13.7, triggeromkörningen $4.10 och förberedelserna ungefär $1.6.

**Vad det betyder för ett verktyg:** att dela upp är säkert för kvaliteten, men dess besparing måste uppskattas före uppdelningen. Uppskattningen väger det som lämnar kärnan mot det projektets uppgifter skulle läsa tillbaka. En del som de flesta uppgifter behöver stannar i kärnan, och små delar som läses tillsammans går in i en fil.

### Exempel 5: en vecka av verkligt arbete efter uppdelningen (november 2026)

Prognosen under [Att uppskatta besparingen](#att-uppskatta-besparingen) fick anta hur många ämnesfiler en kontext läser, och hur många varv det lägger till. En vecka efter uppdelningen i [Exempel 1](#exempel-1-den-första-uppdelningen-det-här-arkivet-november-2026) spelade vi upp veckans verkliga arbete i det här arkivet ur dess lokala utskrifter, utan modellanrop. Varje modelliteration räknas som den kördes, med kärnan och de ämnesfiler som lästs dittills i sin kontext. Mot detta ställs kärnan som en enda fil, som bär varje ämnesfil i varje iteration, till det pris den iterationen betalade för sin prompt.

| | En vecka av verkligt arbete (2026-11-22 till 2026-11-29) |
|---|---|
| Kontexter som bär kunskapsbasen | 125: 34 huvudsessioner mellan komprimeringar, 82 subagenter, 9 workflow-agenter |
| Modelliterationer | 5 339 |
| Deras faktiska kostnad, till API-priser | $603.74, och $22.78 för advisorn |
| Iterationer som skrev prompten till cachen | 6.7% (3.4% under de två dagar prognosen spelade upp) |
| Ämnesfiler lästa av en huvudsession | 2.5 i genomsnitt, 1 i median; inga i hälften av dem |
| Ämnesfiler lästa av en subagent | högst 1; inga i 34 av 91 |
| Varv som bara läste ämnesfiler | 29, 0.5% av iterationerna, $3.20 |
| **Uppdelningens nettobesparing** | **$122.61, 20.3% av den faktiska kostnaden** (32.6% som övre gräns, med varje ämnesfil i dagens storlek) |

- **Tre till fem gånger prognosen,** som gav 4–6%. Skillnaden är kallstarterna: nya subagenter, och en cache som gått ut under en lång paus, skrev hela prompten till cachen dubbelt så ofta som under de två dagar prognosen spelade upp. En skrivning kostar 25–40 gånger så mycket som en läsning för samma tokens.
- **Läsningarna förblev få.** Hälften av huvudsessionerna läste ingen ämnesfil, och de varv som bara läste en var 0.5% av arbetet. Ingen av de två risker prognosen nämnde inträffade under en hel vecka.
- **Andelen rör sig med arbetet.** Efter sex dagar var den 23.8%. Den sista dagens långa huvudkonversation, med flera hundra tusen tokens kontext, bar kunskapsbasen som en liten del av sin prompt, och fjorton översättningsagenter läste en ämnesfil var.
- **Begränsningarna:** ämnesfilerna växte under veckan, och deras storlek vid varje tidpunkt är uppskattad på en rät linje mellan tre uppmätta punkter; veckan var inte genomsnittlig (många subagenter, livekontroller, översättningar); och mätningen gäller kostnaden, inte kvaliteten, som Exempel 4 mätte.

### Optimerarens balans

Skillen `forge-kb-optimize` (0.2.0) bygger in lärdomen från Exempel 4. Innan den föreslår en uppdelning uppskattar den balansen för en session i projektet:
- **Urvalet:** projektets 30 nyaste förfrågningar, ur dess lokala utskrifter. Modellen säger vilka av de planerade filerna varje uppgift skulle läsa; en uppgift vars text inte säger något om sitt ämne lämnas utanför. Utan registrerat arbete skriver modellen själv 15 typiska uppgifter.
- **Vinsten:** varje flyttad fil sparar sina tokens vid varje anrop i en session som inte läser den.
- **Kostnaden:** en session som läser den betalar **4 extra varv**, vart och ett omläsande sessionens kontext; och varje ny fils kartrad läses in i varje session.
- **Reglerna:** en fil som hälften av uppgifterna skulle läsa stannar i kärnan; små filer som läses tillsammans blir en.
- **Omdömet:** en uppdelning föreslås från en nettobesparing på 10% av vad kärnan kostar en session.

**Kalibreringen, gratis, på Exempel 4:s körningar.** Varje körning räknades som en uppgift i urvalet, med de filer den verkligen läste:

| Extra varv per läsning | Det här arkivet | Det andra projektet |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: dela upp** | **−4.7%: behåll** |
| 6 | +52% | −26% |

- 4 är det minsta heltal som ger båda projekten sitt uppmätta tecken. Körningarna själva tog 1.8 och 2.9 extra varv per läsning.
- Med reglerna tillämpade behöll det andra projektet sina två alltid lästa regelfiler i kärnan och föreslog ingen uppdelning. Det här arkivets tre kodningsuppgifter ändrade alla panelen, så tre ämnesfiler lästes i varje körning, och reglerna hade behållit dem i kärnan.
- **Ett urval av verkligt arbete spelar roll.** I det här arkivets egna registrerade sessioner (24 stycken) lästes ingen ämnesfil av fler än 21% av sessionerna. Tre uppgifter som alla rör samma område är ett dåligt urval.

**Valideringen** (headless-körningar, $3.23):

| Fall | Resultat |
|---|---|
| Det här arkivets gamla enfilskärna (91 KB) | "dela upp den", +49.6%: kärnan 89.5 → 10.3 KB, 8 nya filer; skrivningen flyttade 509 av 509 rader ord för ord |
| Det andra projektets ursprungliga kärna (50.8 KB) | "behåll den som den är", +6.2%: reglerna som varje uppgift behöver stannade i kärnan; rådet är att höja storleksgränsen |
| En liten, städad kunskapsbas (2.9 KB) | inget att dela upp; hela genomgången fann inget att rätta |
| Det här arkivets uppdelade kunskapsbas | städningen rättade kontrollens 4 inaktuella hänvisningar med 2 ändringar; loggen spelades upp exakt |

Fyra små fel som körningarna visade rättades: ett skript som startades via fel skalverktyg, en subagent som försökte ett skalkommando i stället för att läsa, ett oklart meddelande för en tom lista med ändringar och en lista som visade de första 80 tecknen av en lång rad, så en ändring i dess mitt syntes inte.

**Ämnesfiler över sin storleksgräns (0.2.1).** I det andra projektet var kärnan i ordning efter uppdelningen, men dess ämnesfiler hade vuxit till 1.7 MB, 14 av dem över sin storleksgräns på 25 KB, och ingen knapp rörde dem. Optimeraren delar nu upp även dem, en nivå och efter avsnitt, så som en session först hade gjort för hand på användarens begäran. Vad projektet, och valideringen och livekontrollen på en kopia tagen före den handgjorda uppdelningen, visade:
- **Kärnans utrymme spelar roll.** På kopian behöll den första planen varje flytt från den handgjorda uppdelningen och gick mycket längre: 62 nya filer, vars kartmeningar skulle ha tagit kärnan förbi dess storleksgräns. Fyra av dess punkter skrevs. Sedan modellen fått veta hur mycket utrymme kärnan har föreslog nästa plan 7 nya filer: kärnan växte från 19.1 till 19.6 KB, inom sin gräns på 20 KB. Av 13 filer över gränsen delade den upp 5 och behöll 8 hela, var och en med sitt skäl (ett avsnitt utan underavsnitt, eller läst av ingen registrerad session).
- **En ämnesfils uppdelning ger lite i tokens.** En ämnesfil betalas bara när en uppgift läser den. Var och en av de 5 uppdelningarna uppskattades som en liten förlust, mellan 8k och 128k tokens per session ($0.00–0.03), och föreslogs enbart för storleksgränsens skull. Storleksgränsen har ändå ett skäl: Claude Codes Read-verktyg returnerar ungefär 25k tokens åt gången, så en större fil läses aldrig hel.
- **Kontrollen gick runt i cirklar.** I projektet räknade den, efter den handgjorda uppdelningen, 67 upprepningar: 42 var rubriker som en uppdelning avsiktligt lämnar kvar, 4 var de nya filernas inledningsrader, 1 var ett flyttat avsnitts pekare, 19 var poster av samma form som städningen redan två gånger hade behållit, och 1 var en verklig upprepning som behållits avsiktligt. Kontrollen lämnar nu rubriker och inledningsrader utanför, och ett fynd som städningen behåller registreras och lämnas utanför omdömet tills dess text ändras. På kopian, efter rättelserna, blev omdömet stabilt efter en enda städning.
- **En runda, inte två.** Den första liveplanen lämnade 5 filer över gränsen efter sin uppdelning, så nästa kontroll bad om ännu en plan. En uppdelning som lämnar en fil över gränsen måste nu antingen dela vidare eller säga varför den filen förblir hel, och en uppdelning som personen lämnar utanför registreras som behållen hel.
- **Kostnaden:** valideringen på en kopia, $11.21 i headless-körningar; livekontrollen, ungefär $5.

### Det här experimentets gränser

- **En modell.** Provet ställde korta frågor; beteendetestet (Exempel 4) gav verkliga kodningsuppgifter, men bara 2 eller 3 uppgifter per projekt, varje körning två gånger per uppbyggnad.
- **Provet kördes bara på det första arkivet.** Det andra projektet kontrollerades maskinellt och med en oberoende modellgenomgång, och deltog i beteendetestet.
- **Fas 2 har körts** noggrant, på det första arkivets uppdelade kunskapsbas och på en ämnesfil i det andra projektet.
- **Besparingsuppskattningen är en prognos av tidigare arbete,** inte en mätning av arbete gjort med den nya uppbyggnaden.
- **Rättaren är i sig en modell.**
- **Optimerarens balans är kalibrerad på två projekt** och en handfull körningar. Efter en uppdelning mäter kontrollens avsnitt "Topic file reads" de verkliga läsningarna.
- **Härnäst:** verkliga arbetssessioner med den nya uppbyggnaden, mätta ur de lokala utskrifterna.

### Vart data tar vägen

- **Allt körs på din dator,** genom din egen Claude Code. Modellanropen är de som Claude Code gör åt dig; modden skickar inget någon annanstans.
- **Besparingsuppskattningen** läser bara Claude Codes lokala utskrifter av projektet, och gör inget modellanrop.
- **Säkerhetskopiorna, inventeringarna, rapporterna, uppskattningarna och provresultaten** stannar i projektet (`AI/.kb/`).
- **Inget committas eller pushas** av proceduren.
- **Detsamma gäller modens skills** (se [PRIVACY.md](../PRIVACY.md)).

## Tokendiet

### Problemet

Varje anrop bär sessionens verktyg, inte bara konversationen: de inbyggda verktygens beskrivningar, en rad för varje verktyg som kan läsas in vid behov (de flesta MCP-servrars verktyg), MCP-servrarnas instruktioner, skill-listan, de egna agenterna. Promptcachen gör detta billigt efter det första anropet, inte gratis: det läses från cachen vid varje anrop, skrivs på nytt varje gång en session eller en agent startar eller cachen löper ut, och varje subagent bär sin egen kopia. I ett givet projekt används mycket av det aldrig.

### Vad vi mätte först

Claude Codes lokala utskrifter registrerar, vid sidan av konversationen, formen på varje anrop: dess systemblock, dess fullständiga verktygslista och listorna den bifogar. Så vad ett projekt bär och vad det använder kan mätas gratis, utan ett anrop till API:et.

I arkivet vi mätte (30 interaktiva sessioner under tio dagar, ungefär 12 900 anrop) bar det nyaste anropet:

| Vad varje anrop bär | Storlek | Aldrig använt i de sessionerna |
|---|---|---|
| Verktygens scheman (21) | ~24.2k tokens | 4 inbyggda verktyg, ~3.6k tokens |
| Listan över verktyg som läses in vid behov (366 namn) | ~3.9k tokens | 15 hela MCP-servrar, ungefär 110 verktyg, ~1.2k tokens |
| MCP-servrarnas instruktioner (5) | ~2.2k tokens | alla |
| Skill-listan (47) | ~6.1k tokens | 42 av dem |
| Listan över egna agenter (7) | ~1.1k tokens | de flesta |

Ungefär 4.8k tokens per anrop kunde utelämnas säkert (de oanvända inbyggda verktygen och de oanvända servrarnas rader), ungefär 7k med servrarnas instruktioner. Vid ungefär 9 000 anrop i veckan och cachens läspris för den använda modellen blir det grovt $9–13 i veckan, plus en cacheskrivning per session. Det är en undre gräns: subagenter bär samma verktyg.

Samma utskrifter visar hur ofta en agent fastnade: över 142 interaktiva sessioner i 24 projekt på samma dator gav en omspelning av vår slingregel **0.28 "verkar ha fastnat"-fönster per 10 sessioner**. Av de fyra var tre verkliga (samma MCP-timeout fyra eller fem gånger), ett ett gränsfall. Och den fann nästan inga miljöfakta värda att lära sig (ett program som saknas, och den form som fungerar): inte ett enda bekräftades i tre sessioner. Urvalet är en noggrann persons arbete, mest på en stor modell; andra kan se mer av båda.

Så innan vi byggde fastställde vi beslutstal: slingtecknet skulle få ett ljud och en avisering först över ett fastnat fönster per 10 sessioner, och miljöfakta skulle byggas bara om de bildades i en tredjedel av projekten med fem sessioner eller fler. Ingetdera inträffade: bara slingtecknets räknare byggdes, och fakta får vänta.

### Vad det gör med cachen att utelämna ett verktyg

Vi kontrollerade med headless-körningar på en liten modell, ungefär $0.04 sammanlagt:

- **En mod kan ta ett verktyg ur sessionen** (dess `tool.list`-hook): nästa anrop bär 3 scheman färre, eller för en MCP-server, dess verktygs rader i listan vid behov (92 namn i stället för 111). Servrarnas instruktioner stannar: de kan bara mätas.
- **En pågående konversation behåller de verktyg den redan deklarerat** fram till nästa komprimering, och dess cache håller. Verktyg som bara listats lämnar listan vid nästa varv, med en kort not tillagd i konversationen, inte en omskrivning.
- **En återupptagen konversation skriver inte heller om sin cache.**
- **En rad i listan vid behov kostar 10–11 tokens** (40–45 tecken).

Därför utelämnas verktygen bara vid ett tryck, och sidan säger att ändringen gäller från nästa session eller komprimering.

### När ett verktyg föreslås

Ett verktyg föreslås bara när, sedan dess senaste användning, minst 10 interaktiva sessioner under minst 14 dagar gått utan det; ett sällsynt verktyg som är dyrt att sakna kräver tre gånger så mycket. Arbetsytan, personens egna verktyg och webben föreslås aldrig.

**En lärdom från bygget:** mätningen behåller de 30 nyaste sessionerna, och ett upptaget projekt fyller 30 sessioner på ungefär en vecka (tio dagar i vårt arkiv, åtta i ett annat). Så "14 dagar" kunde aldrig uppnås, och inget hade någonsin föreslagits. Hela historiken är för stor för att läsas om och om igen (flera hundra megabyte till några gigabyte utskrifter per projekt). Rättelsen behåller i stället en liten journal: varje läst session, efter sin dag, och varje verktygs senaste användningsdag, i 60 dagar. Den fylls av samma inkrementella läsning och låter belägget spänna över fler dagar än fönstret. På en nyinstallation kommer det första förslaget när två veckors historik har samlats.

**Vad vi såg live:**

- Mätningen läste 362 MB utskrifter på ungefär två sekunder; nästa läsning, utan något nytt, var omedelbar.
- Ett utelämnat verktyg försvann ur en ny sessions verktygslista: motorns logg sa `6 removed`, och kontextfördelningens antal MCP-verktyg sjönk med det utelämnade serverns fem verktyg.
- En brytare verkar genast: med verktyg utelämnade ber en mods start eller omladdning motorn om sessionens verktyg på nytt; antalet gick fram och tillbaka mellan de två talen när brytaren vreds.
- Två beteenden hos motorn formade koden: motorn ber om verktygslistan högst en gång per varv, så ett verktyg som återställs strax efter att det utelämnats kommer tillbaka först vid nästa varv; och en mods egen läsning av verktygslistan hoppar över modens egen hook, så mätningen utelämnar det som utelämnats ur sin egen journal.

### Regelbelägg för kunskapsbasen

Kunskapsbasens lärande kan nu ge en regel om ett kommando eller miljön en detektor: mönster på skalkommandona och deras utdata för när regeln spelar roll, när den höll och när den inte gjorde det. Lärandets skript tar en detektor bara där den höll i minst två av projektets sessioner, och kontrollen räknar var och en i de 30 nyaste interaktiva sessionerna (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md#regelbelägg)).

En betald validering på ett litet projekt med en fälla ($0.76 sammanlagt, november 2026): två sessioner på en liten modell körde testerna med ett kommando som misslyckas där, och fann den form som fungerar; lärandet, på en stor modell, skrev posten med sitt belägg och en detektor, och skriptet tog den på fyra sessioner. Skillens första formulering gjorde detektorns "motsagd"-mönster till själva felet som lärde ut regeln, vilket bekräftar den; formuleringen rättades, och en omkörning gav en korrekt detektor. När sessionerna inte mötte någon fälla skrev lärandet ingenting, som dess ribba säger.

### Vad den inte gör

Den anropar ingen modell, ändrar inget utan ett tryck, rör aldrig en pågående konversations verktyg, skriver ingen fil för dem och stoppar aldrig en agent. Vad den läser och sparar finns i [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Komprimering vid en tröskel

### Problemet

Varje anrop läser hela konversationen från promptcachen. Per token är det billigt, men det betalas på nytt vid varje anrop, så en lång konversation kostar mer för varje varv. En komprimering ersätter konversationen med en sammanfattning, och varje anrop efter den bär mindre. Claude Code komprimerar själv bara nära fönstrets gräns (vid 93–97% i våra utskrifter) eller efter ungefär en timmes inaktivitet. På ett fönster på 1M kan en konversation bära flera hundra tusen tokens långt innan dess.

En komprimering har också sitt pris: ett sammanfattningsanrop, en ny botten skriven till cachen, en väntan (83 sekunder i median) och detaljer som går förlorade, så Claude kan läsa filer på nytt. Frågan var om det lönar sig att komprimera tidigare, och från vilken punkt.

### Vad vi mätte först

Claude Codes lokala utskrifter registrerar varje anrops förbrukning, och varje komprimering med antalet tokens före och efter den. Så regeln kunde spelas om gratis, innan något byggdes:

- **Omspelningen:** varje huvudkonversation, anrop för anrop, med regeln prövad vid varje varvs slut. Claude Codes egna komprimeringar stannar där de var, som verkliga nollställningar.
- **En insatt komprimerings pris:** att läsa kontexten till cachens läspris, en sammanfattning lika stor som medianen av de verkliga komprimeringarna (25k tokens) till utmatningspriset, och att skriva den nya botten till cachen.
- **Botten**, vad ett anrop bär direkt efter en komprimering (mest verktygen och instruktionerna): medianen av de bottnar som sågs efter verkliga komprimeringar, minst sessionens minsta anrop plus sammanfattningen. Det är det försiktiga valet; att bara räkna det senare ändrade resultatet med mindre än en procentenhet.
- **Besparingen:** varje senare anrop betalar inte för de tokens som komprimeringen tog bort, till det pris det faktiskt betalade för dem (cacheläsning, cacheskrivning eller inmatning), och advisorns anrop likaså, upp till sin egen inmatning.

**Arkivet vi mätte** (60 dagar: 29 huvudkonversationer, 6 362 anrop, $961 till API-priser med advisorn; 26 verkliga komprimeringar):

| Tröskel | Nya komprimeringar | Deras pris | Besparing (anrop + advisor) | **Netto** | Andel av kostnaden | Tillagd väntan |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Varje projekt på samma dator** (131 huvudkonversationer, 80 av dem på ett fönster på 1M, 78 778 anrop, $11 811 till API-priser; 252 verkliga komprimeringar, 231 av dem Claude Codes egna), med en spärr på 200k tokens:

| Tröskel | Nya komprimeringar | **Netto** | Andel av kostnaden | Tillagd väntan |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Vi fastställde beslutstalet före omspelningen: funktionen skulle byggas bara om en tröskel mellan 30% och 60% sparade mer än 10% av huvudkonversationernas kostnad. Alla gjorde det. Under 40% växer besparingen knappt, medan komprimeringarna och väntan gör det; 50% förblir standard.

**Vad omspelningen inte ser:** de filer som läses på nytt efter en komprimering, de detaljer som går förlorade och svarens kvalitet. Inte heller väntan på subagenter som arbetar, som bara sänker antalet komprimeringar. Så siffrorna är en övre gräns för pengarna, och säger ingenting om kvaliteten. Därför levererades panelen först med ett tips som standard (0.2.0); sedan 0.2.1 komprimerar den själv som standard, och en brytare för tillbaka tipset.

### Regeln

- **Tröskeln:** en andel av kontextfönstret, 50% som standard, från 20% till 90% i steg om 5, eller av.
- **Spärren:** kontexten måste också ha vuxit 200k tokens över den senaste botten. Botten i omspelningen var 67–139k tokens, 7–14% av ett fönster på 1M, men 35–70% av ett på 200k, så utan spärren skulle en låg tröskel komprimera ett fönster på 200k efter varje varv. Med den kvalificerar sig ett fönster på 200k nästan aldrig, och där räcker Claude Codes egen komprimering. På ett fönster på 1M spelar spärren sällan någon roll över 30%.
- **Aldrig över 90%:** där kommer Claude Codes egen komprimering först.
- **Bara vid ett varvs slut, mätt:** inte medan en subagent eller en workflow-körning arbetar (dess resultat skulle komma in i en konversation som redan sammanfattats), inte medan en komprimering väntar eller körs, och inte inom 10 minuter efter den senaste.
- **Som standard på egen hand (sedan 0.2.1):** modden kör `/compact` själv, utan ljud eller toast. Med den automatiska brytaren av kommer ett tips: rubrikens `▾` pulserar, kontextsidan säger vad en komprimering nu sparar per anrop (tokens över botten till cachens läspris), och ett ljud och en toast kommer en gång per cykel.
- **Två profiler:** de globala alternativen, eller sessionens egna, som gäller som standard sedan 0.2.1. En session behåller en kopia av båda vid sin start, så en ändring gjord i en annan session når bara nya sessioner, och ett `/resume` fortsätter med det sessionen hade.

### Vad livekontrollen visade

En livekontroll på ett fönster på 1M kostade ungefär $4.70 sammanlagt, det mesta för att fylla kontexten:

- **En ny session** startade på 77.8k tokens (8%), så dess botten var 77.8k, och inget tips kunde komma under ungefär 28% (botten + 200k), oavsett tröskel.
- **Att fylla kontexten** genom att läsa tre stora källfiler tog den till 452k tokens för $3.42. Vi hade uppskattat ungefär 220k tokens och $2–2.50: filläsaren numrerar varje rad, och översättningsfilernas text är tät i tokens, så det blev 374k.
- **Tipset** kom vid slutet av nästa varv, vid 45% med en tröskel på 40%: en toast om att en komprimering sparade ungefär $0.07 per anrop (374k tokens över botten till $0.20 per miljon), ljudet, den pulserande `▾` och den gula raden på sidan. Varvet efter upprepade varken toasten eller ljudet.
- **Den automatiska komprimeringen** kördes vid nästa varvs slut när brytaren var på: 452 567 tokens ned till 17 005 på 48 sekunder, för ungefär $0.41. Nästa anrop mätte den nya botten, 78.1k.

Fyra saker den lärde oss, var och en rättad före releasen:

- **Modden beslutar bara vid ett varvs slut**, där en färsk mätning kommer in och Claude är inaktiv. Att slå på det automatiska läget gjorde ingenting förrän nästa svar tog slut, vilket såg ut som ett fel. Sidans rad `Nästa` säger nu vad som kommer när kontexten är förbi punkten (`vid varvets slut: komprimering`, `vid varvets slut: tips`, eller `nådd` när tipset har kommit), inte bara var punkten ligger.
- **Mellan en komprimering och nästa anrop** finns ingen botten än. Sidan sa `ingen än`, vilket lästes som ett fel; nu säger den `mäts vid nästa begäran`.
- **Kontextens `~`** (en uppskattning tills ett anrop mäter den) försvann när kontextens rad flyttade till sidan, så sidan visade uppskattningen som en mätning; den är tillbaka.
- **Tipsets ljud** följde det globala alternativet i stället för den profil som gäller, så en sessions egen profil kunde inte tysta det; nu följer det profilen, som toasten gjorde.

### Vad den inte gör

Den läser ingen fil och gör inget nätverksanrop. Utan den automatiska brytaren kör den ingenting: komprimeringen är din att bekräfta. Med den kör den `/compact` som om det skrivits, bara vid ett varvs slut, och aldrig medan en agent arbetar.

## Delegeringstips: modell och effort för deluppgifter

> **Forskning, avslutad.** Inget är byggt. Tre steg av planen nedan har körts: bärartestet ([Vad bärartestet visade](#vad-bärartestet-visade)), stegen för modell och effort ([Vad stegen visade](#vad-stegen-visade)) och A/B-testet på realistiska uppgifter ([Vad A/B-testet visade](#vad-ab-testet-visade)). A/B-testet fann ingen besparing, så det sista steget körs inte.

### Idén

När en förfrågan kan delas upp kunde modellen lämna delar av den till subagenter och ge varje del en modell och en effort-nivå som passar den. En sökning genom filer eller en databas behöver inte den mest kapabla modellen på dess högsta effort.

Tipset skulle nå modellen på ett av tre sätt (se nedan):
- tillsammans med förfrågan, som en kort not modden lägger till;
- i projektets instruktioner;
- eller så tillämpar modden det själv, efter slag av agent.

Detta är den magra motsatsen till ett "allt parallellt"-läge:
- det gäller bara när uppdelning är rimlig;
- det använder få agenter;
- varje agent får den billigaste inställning som ändå sköter sin del väl.

### Vart pengarna tar vägen

Siffrorna kommer från det här arkivets lokala Claude Code-loggar, till API-priser, före någon ändring:
- **Ungefär 80% av kostnaden var huvudkonversationen,** och ungefär 20% subagenterna.
- **Mer än hälften av all kostnad var omläsning av kontexten från promptcachen.** Skrivning till cachen var ungefär en fjärdedel. All utmatning, tänkande inräknat, var ungefär en femtedel.
- **Subagenternas tänkande var ungefär 4% av kostnaden.**
- **Modellen valde aldrig själv en modell eller en effort för en subagent.** Varje subagent ärvde huvudmodellen och sessionens effort.

Vad detta betyder för de möjliga vinsterna:
- **Att sänka subagenternas effort har ett lågt tak i sig självt.** Det har ett högre bara om det också skär ned varv och läsning, och det vet vi inte än.
- **En billigare modell för sök- och forskningssubagenter har ett högre tak.** En liten modells tokens kostar en bråkdel av en stor.
- **Delegering som håller huvudkontexten liten siktar på det största blocket,** men det är en hypotes, inte ett fynd. Delegering kostar också något: varje subagent startar kall, med systemprompten och projektets instruktioner.

### Tre sätt att bära tipset

1. **En rad i projektets instruktionsfil.**
   - Claude Codes verktygsinstruktioner låter modellen sätta en subagents effort bara när användaren, projektets instruktioner eller en skill ber om det, så detta är en godtagen källa.
   - Andra verktyg som läser `AGENTS.md` ser den också.
2. **En kort not som modden bifogar till en prompt som en person skrivit.** Den bifogas aldrig till motorns egna meddelanden, och den blir kvar i konversationen, så dess egen kostnad mäts också.
3. **Routing av modden själv, efter agenttyp, utan prompt:** till exempel sökagenter på en mindre modell. Det beror inte på modellens bedömning.

Ett workflow startas bara när användaren ber om ett med egna ord. Ett tips kan högst få modellen att erbjuda ett.

### Vad vi ska mäta

**Hypoteser:**
- Sökuppgifter på en mindre modell eller med lägre effort besvaras lika riktigt, till en mycket lägre totalkostnad.
- De tre bärarna skiljer sig i hur ofta modellen sätter en modell eller en effort där den ska, och lämnar dem där den inte ska.
- Med tipset delegerar modellen uppgifter som lämpar sig för uppdelning och inte de andra, utan att höja totalkostnaden.
- Delegering får huvudkontexten att växa långsammare.
- Kvaliteten sjunker inte.

**Steg:**
1. **Ett bärartest** (klart, se nedan): sätter modellen en modell eller en effort, med varje bärare? Det här steget behöver ingen rättning.
   - Det jämför också ett tips på varje prompt med ett tips en gång per session.
   - Det kontrollerar om ett förhandstillstånd i panelen räcker för att starta ett workflow.
2. **Komprimeringens effekt** (släppt efter steg 1): följer modellen fortfarande ett tips efter att konversationen komprimerats? Om inte kunde modden upprepa tipset efter en komprimering.
3. **Ett steg för modell och effort** (klart, se nedan):
   - flera modeller och effort-nivåer mot en baslinje på sökuppgifter;
   - huvudkonversationens effort på enkla uppgifter.
4. **Ett A/B-test på realistiska uppgifter** (klart, se nedan): som lämpar sig för uppdelning och inte, med och utan tipset.
5. **Verkligt arbete** med alternativet på (släppt efter steg 4: det finns inget alternativ).

**Regler för varje steg:**
- Totalkostnaden per uppgift räknas (varv och läsning inräknade), inte bara tänketokens.
- Riktigheten rättas blint, och varje fall körs två gånger.
- Varje steg har en stoppregel, och dess budget godkänns innan det körs.
- Testerna körs i en sandlådekopia utan remote och utan MCP-servrar.

Inget levereras om inte mätningarna visar en vinst utan kvalitetsförlust. Om det levereras är det ett alternativ, avstängt som standard. En kostnadsvy per modell ingår inte.

### Vad bärartestet visade

**Hur det kördes.**
- I en kopia av det här arkivet utan remote och utan MCP-servrar, via Claude Codes kommandorad (`claude -p`), på den största modellen med dess höga effort-inställning, med skrivskyddade verktyg.
- Tipset var ett kort stycke: dela oberoende uppslag över flera filer till subagenter; ren sökning och läsning på den lilla modellen på låg effort; bedömning eller ändring av kod på mellanmodellen på medium effort; den stora modellen för svårt resonerande; gör en uppgift som inte går att dela upp själv.
- Fyra uppsättningar:
  - inget tips;
  - tipset som en rad i projektets instruktionsfil;
  - tipset bifogat till varje prompt som en person skrev;
  - tipset bifogat en gång per session.
- Två slags uppgifter:
  - små i sessioner med sex prompter: tre sökningar över filer, tre enfilsfrågor;
  - tre stora uppgifter som delar sig väl efter fil, var och en i en egen session, med och utan tipset, två gånger. De var att lista varje exporterad funktion i källmappen, att kartlägga vad varje testfil täcker och att kontrollera 21 översättningsfiler efter saknade nycklar.
- Ett förhandstillstånd att starta ett workflow prövades på översättningsuppgiften.
- **34 anrop, $12.73 till API-priser.**

| Uppsättning | Anrop | Anrop som delegerade | Subagenter | Modell och effort satta | Kostnad |
|---|---|---|---|---|---|
| små uppgifter, alla fyra uppsättningarna | 20 | 0 | 0 | – | $4.00 |
| stora uppgifter, inget tips | 6 | 0 | 0 | – | $3.39 |
| stora uppgifter, tips på varje prompt | 6 | 2 | 9 | 9 av 9 | $3.15 |
| översättningsuppgift, workflow tillåtet i förväg | 2 | 2 | 2 | 2 av 2 | $2.20 |

**Vad vi fann.**
- **När modellen delegerade följde den alltid tipset.** Alla 11 subagenter startades med den lilla modellen och låg effort, som tipset sa. I de tidigare loggarna satte inte ett enda av 346 subagentanrop en modell eller en effort.
- **Den delegerade sällan.**
  - På de små uppgifterna gjorde den det aldrig. Det är ett rimligt val: några sökningar besvarade dem.
  - På de stora uppgifterna delegerade den 2 gånger av 6, och inte på samma uppgift: den första körningen delade funktionslistan, den andra översättningskontrollen.
- **Att delegera kostade mer här, inte mindre.** De två delegerade anropen var 4% och 22% dyrare än samma uppgift utan tipset (medelvärdet av två körningar), och långsammare.
  - En inbyggd sökagent kör redan på den lilla modellen, så att sätta den ändrade ingenting.
  - Varje subagent startar kall, och det kostade mer än den mindre huvudkontexten sparade.
- **Tipsets effekt på kostnaden låg inom bruset.**
  - Den första körningen av de stora uppgifterna var 27% billigare med tipset, och upprepningen 17% dyrare; båda tillsammans, 7% billigare.
  - Samma uppsättning varierade med 25–40% mellan två körningar.
- **Ett workflow tillåtet i förväg startades aldrig.** Modellen startade en enda subagent i stället. Så standard förblir ett erbjudande: modellen kan föreslå ett workflow, och personen startar det.
- **Svaren stämde överens** i varje par. Riktigheten rättades inte i det här steget.

**Vad det betyder.**
- Ett tips bär faktiskt en modell och en effort till subagenterna, vilket inget gjorde förut.
- På uppgifter som ryms i en prompt sänkte det inte kostnaden. En mindre huvudkontext kan bara löna sig i en lång session.
- Det är frågan för A/B-testet på realistiska uppgifter (steg 4). Komprimeringssteget (steg 2) släpptes: med så sällsynt delegering kunde ett bleknande tips inte mätas.

**Misstag.**
- **Kostnadsräkningen.** Vårt testkörprogram räknade först varje återupptaget anrops kostnad som rapporterad. Den siffran är sessionens löpande summa, så budgeten såg förbrukad ut vid $4 och körprogrammet stannade i förtid. En uppsättning körde bara två av sina sex små prompter. Rättat: varje anrop räknar nu skillnaden.
- **En förhastad slutsats.** Vi läste den första körningens 27% som en trend; upprepningen visade att det var brus.

### Vad stegen visade

**Hur det kördes.**
- I samma sandlådekopia, varje fråga i en ny headless-session med skrivskyddade verktyg, på en given modell och effort (`--model`, `--effort`). Modellerna: Claude Haiku 5.5 (liten), Sonnet 5.5 (mellan) och Opus 5.5 (stor).
- 20 sökfrågor om det här arkivet (var en funktion finns, vad ett värde är, vad en lista innehåller), var och en med en svarsnyckel kontrollerad mot koden.
- 10 enkla uppgifter för huvudkonversationen (en funktions värde för en indata, en sammanfattning av en fil, ett litet reguljärt uttryck eller en liten funktion).
- Varje fråga två gånger på varje inställning; svaren rättades blint, alla en frågas svar blandade tillsammans.
- **360 körningar och 32 rättningar, ungefär $12.40.**

| Sökfrågor | Poäng | Kostnad per körning | Tid |
|---|---|---|---|
| Liten modell, låg effort | 0.90 | $0.002 | 6 s |
| **Liten modell, medium effort** | **0.95** | **$0.002** | 6 s |
| Mellanmodell, låg effort | 0.95 | $0.024 | 6 s |
| Mellanmodell, medium effort | 0.95 | $0.015 | 6 s |
| Stor modell, låg effort | 1.00 | $0.051 | 8 s |
| Stor modell, medium effort | 1.00 | $0.043 | 10 s |
| Stor modell, extra hög effort (baslinjen) | 1.00 | $0.053 | 12 s |

På de enkla uppgifterna för huvudkonversationen fick den stora modellen 1.00 på låg, medium och hög effort, och 0.95 på extra hög, där den gjorde ett verkligt misstag. Medium var billigast, 27% under extra hög.

**Vad vi fann.**
- **Vår ribba är den billigaste inställningen inom 0.05 från baslinjen.** För sökning är det den lilla modellen på medium effort: 97% billigare och dubbelt så snabb.
- **När den lilla modellen hade fel hade den fel med säkerhet.** På en indirekt fråga (var panelen kör ett kommando som om det vore skrivet) svarade den två gånger att den aldrig gör det. Mellanmodellens missar var luckor, inte fel: en funktion som saknades, ett felaktigt antal. Där ett säkert misstag kostar mycket är mellanmodellen det säkrare valet, fortfarande 55–73% billigare.
- **Effort gjorde ingen skillnad för den stora modellen på sökning.** Låg och medium var lika riktiga som extra hög, med färre varv och mindre tid. Kostnadsskillnaderna mellan dem (4–18%) ligger inom bruset: den inställning som körs först betalar för att skriva promptcachen.
- **På enkla uppgifter för huvudkonversationen hjälpte inte extra hög effort.**

**Vad det betyder.** En billigare modell för söksubagenter, och en lägre effort, bevarade kvaliteten på de här frågorna. Det är argumentet för nästa steg, A/B-testet på realistiska uppgifter. Om det också håller skulle modens routingalternativ utgå från de här inställningarna. Det skulle vara avstängt som standard, som allt här. A/B-testet fann ingen besparing: modellen delegerade nästan aldrig ([Vad A/B-testet visade](#vad-ab-testet-visade)).

**Misstag.**
- **Två svarsnycklar var för strikta.** De straffade de grundligare svaren: den ena namngav en andra funktion som med rätta deltar i beslutet, den andra listade också ett standardvärde som finns kvar i koden. I den första rättningen satte detta baslinjen på 0.93, under mellanmodellen. Vi kontrollerade båda nycklarna mot koden igen, rättade dem (de gamla finns kvar) och rättade de två frågorna på nytt för ungefär $0.20. En nyckel ska inte utesluta ett annat riktigt svar; "fel om" ska bara namnge ett verkligt fel.

**Gränser.** Ett litet arkiv, korta frågor, två körningar per inställning. Kostnaden för att starta en subagent ingår inte i dessa siffror; bärartestet mätte den.

### Vad A/B-testet visade

**Hur det kördes.**
- Varje session i en ny kopia av det här arkivet med dess kunskapsbas, utan remote och utan MCP-servrar, via `claude -p`, på den stora modellen på extra hög effort: den inställning som det här arbetet ska göra billigare. Verktygen: läsning, skrivning, skalet för testerna och subagenter; inga workflows.
- Tre armar:
  - **inget tips och ingen routing** (baslinjen);
  - **tipset på varje prompt som en person skrev,** med stegens inställningar: sökning och läsning på den lilla modellen på medium effort; bedömning eller läsning av kod, där ett säkert misstag kostar mycket, på mellanmodellen på medium effort; en uppgift som inte går att dela upp görs i huvudkonversationen;
  - **routing av modden, utan tips:** om modellen startar en subagent på eget initiativ sätter en testmod dess modell och effort efter dess typ (sökagenter: den lilla modellen, allmänna agenter: mellanmodellen, båda på medium effort); andra agenter ärver.
- 10 uppgifter, var och en en session med två eller tre prompter, utformade efter det här arkivets verkliga förfrågningar:
  - 5 som delar sig väl, granskningar över koden: var modden kör ett kommando eller en process och vad som händer när en av dem misslyckas; de 24 språkens regler; vad kunskapsbasens verktyg skriver; vad testerna täcker; färgerna och rörelsen. Deras svar rättades blint mot svarsnycklar.
  - 5 som ändrar en sak: flytta ett avsnitt i README, ändra en engelsk etikett, tickerns intervall, lägg till ett test, ändra en ungersk etikett. Efter varje session kontrollerade ett skript ändringen, typkontrollen och varje test.
- Varje uppgift två gånger i varje arm: **60 sessioner.** Armarna turades om, så promptcachen gynnade ingen. Alla sex svaren på en fråga rättades tillsammans, blandade och märkta med bokstäver: 17 frågor hade en nyckel.
- **$44.88 för sessionerna och ungefär $2.67 för rättningen, ungefär $47.60 totalt,** under ett hårt tak på $80.

| Arm | Kostnad | Per session | Mot baslinjen | Billigare uppgifter | Poäng | Subagenter | Huvudkontexten som högst |
|---|---|---|---|---|---|---|---|
| Inget tips, ingen routing | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Tips på varje prompt | $15.14 | $0.76 | 4% dyrare | 5 av 10 | 0.97 | 1 | 59k |
| Routing av modden | $15.20 | $0.76 | 5% dyrare | 4 av 10 | 0.97 | 0 | 59k |

Poängen räknar de blinda rättningarna och maskinkontrollerna tillsammans; 1.00 betyder att allt är rätt.

**Vad vi fann.**
- **Modellen delegerade en gång på 60 sessioner.** Med tipset, på den tredje prompten i granskningen av färger och rörelse, startade den en subagent på mellanmodellen på medium effort, som tipset sa, för $0.18. Utan tipset delegerade den aldrig, så routingen hade inget att routa.
- **Ingen av armarna var billigare.** Båda kostade 4–5% mer än baslinjen, och var och en var billigare i bara 4 eller 5 av de 10 uppgifterna. Uppgift för uppgift gick skillnaden från 23% billigare till 33% dyrare, åt båda hållen i båda armarna. Det är spridningen mellan två körningar som bärartestet såg (25–40%), inte en effekt av armen.
- **Kvaliteten höll.** Varje maskinkontroll gick igenom i alla 60 sessioner. De blinda rättningarna skilde sig med ett eller två ofullständiga svar mellan armarna, vilket ligger inom rättarens egen inkonsekvens (se Misstag).
- **Huvudkontexten förblev liten,** 58–59k tokens som högst i varje arm. Om delegering håller en lång sessions kontext mindre gick inte att se: det fanns varken en stor kontext eller delegering.

**Vad det betyder.**
- Enligt vår stoppregel (minst 10% billigare totalt och i minst 6 av de 10 uppgifterna, poängen högst 0.05 lägre, ingen maskinkontroll bruten) vinner varken tipset eller routingen. **Inget är byggt,** och steg 5, verkligt arbete med alternativet på, körs inte: det finns inget alternativ att slå på.
- På den här sortens arbete valde den stora modellen att göra arbetet i sin egen kontext, och svaren visar att den gjorde rätt. En besparing genom delegering kräver delegering, och ett kort tips fick inte fram den.
- Stegens fynd står sig för den som delegerar med avsikt: söksubagenter på den lilla modellen på medium effort svarade nästan lika bra till en bråkdel av kostnaden.

**Misstag.**
- **Rättarens format.** Fyra av de 17 rättningsanropen gav ingen användbar rättning: rättaren svarade i vanlig text i stället för den begärda strukturen och märkte svaren "Answer A" i stället för "A". Vårt körprogram läste ingetdera, så den första rapporten vilade på 13 frågor. Körprogrammet godtar nu båda, och vi rättade om de fyra; de bortkastade anropen kostade ungefär $1.
- **Rättarens konsekvens.** Två svar på samma fråga, ett från baslinjen och ett med tipset, gjorde samma miss: de sa att inget skriver `.gitignore`, där uppsättningen lägger till en rad i den. Den slutliga rättningen markerade det ena som ofullständigt och godkände det andra; ett tidigare försök som vi kasserade hade underkänt ett av dem. En skillnad på ett eller två svar mellan armarna ligger inom detta brus.
- **Fördelningen mellan huvudkonversationen och subagenterna.** En provkörning visade att en subagent som arbetar i förgrunden inte alltid skriver sina egna meddelanden i sessionens logg, så loggen ensam kan räkna subagenterna för lågt. Totalen var rätt. Körprogrammet sparar nu också kostnaden per modell som Claude Code rapporterar i slutet.

**Gränser.** Ett arkiv, tio uppgifter, två körningar var, en modell på en effort. Sessioner med två eller tre prompter är inte långa; i en lång session, eller med större uppgifter, delegerar modellen kanske oftare (i bärartestet delegerade stora uppgifter 2 gånger av 6). Tipset följde med varje prompt; ett tips en gång per session prövades inte, eftersom det här redan gav nästan ingen delegering.
