# Versionsanteckningar

## 0.2.1 (2026-12-01)

Kontextsidans standardvärden, två ändringar i Tokendiet och kunskapsbasens stora ämnesfiler.

- **Optimeraren delar upp stora ämnesfiler:** `► plan` tar nu också varje ämnesfil över sin storleksgräns och delar upp den efter avsnitt, ord för ord, i filer på samma nivå; kärnans karta nämner varje ny fil i förälderns rad. En fil som inte går att dela, en fil som en uppdelning skulle lämna över gränsen och en uppdelning som du lämnar utanför behålls hela, och föreslås inte igen förrän de vuxit med en tiondel. `plan` med en fils sökväg planerar en igen (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md)).
- **Kontrollen blir stabil efter en städning:** rubriker och en uppdelad fils inledningsrad räknas inte längre som upprepningar, och ett fynd som städningen avsiktligt behåller registreras och lämnas utanför omdömet tills dess text ändras.
- **Kunskapsbassidan säger vad den gör:** optimerarens rader nämner ämnesfilernas uppdelning, och att hela genomgången bara skriver om; `► plan` pulserar för en ämnesfil över sin gräns; en motsägelse står under den senaste kontrollen som din att avgöra, och där den gäller policyns rad för lärande nämner sidan raden `Lärande` som avgör den. Medan Claudes varv pågår pulserar ingenting på sidan.
- **En kärna utan inlärningsregeln låser inte längre sidan:** den guidade starten slutar när det finns en kärna med en policy. En blå rad säger att Claude då lär sig bara på begäran. Efter ett `write` som inte skrev något kommer `► skriv` tillbaka bara en gång.

- **Komprimering på egen hand som standard:** vid tröskeln kör modden nu `/compact` själv i slutet av ett varv (kontextsidans `Själv` är på). Slå av den för att få tipset i stället. En komprimering kostar ett sammanfattningsanrop, och detaljer går förlorade.
- **Den här sessionens inställningar gäller som standard:** en ny session startar med `Denna session` vald på kontextsidan, så en ändring gjord där stannar i den sessionen. För att ändra inställningarna även för nya sessioner, välj `Global` först, eller ställ in dem i `/config`.
- **Kontextsidans hjälp** säger det.
- **Tokendiet håller sig till projektets mapp:** när ett alternativ ändrades medan Claude arbetade i en undermapp till projektet behandlade modden den undermappen som projektet. Sidan `Tokendiet` mätte då inga sessioner och visade inget utelämnat, och de utelämnade verktygen kom tillbaka in i sessionen tills den startades om. Modden håller sig nu till mappen som sessionen startade i.
- **Tokendiet, allt på en gång:** på sidan `Tokendiet` utelämnar `► utelämna alla` bredvid en grupps namn alla gruppens förslag, och `↺ återställ alla` bredvid `Utelämnade` återställer alla.
- **Videor:** fyra korta videor, berättade på engelska, visar agentträdet, kunskapsbasen, kontextsidan och Tokendiet. README och de tre guiderna länkar dem.

## 0.2.0 (2026-11-30)

Kunskapsbasens skills, optimeringssidan, Tokendiet och komprimering från panelen.

- **Kunskapsbasens skills:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` och `/forge-kb-optimize` sätter upp, kontrollerar, utökar och delar de instruktionsfiler som Claude Code läser in i varje session (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md)).
- **Optimeringssidan** (`t`): en rad för varje teknik, kunskapsbasen, kontexten och Tokendiet, och var och en öppnar sin egen sida.
- **Kunskapsbassidan:** vad varje session läser in, den senaste kontrollens utlåtande, en knapp för varje skill, en guidad start för en ny kunskapsbas, varje projekts egna storleksgränser samt alternativ för att kontrollera eller lära på egen hand (av som standard, eftersom de kostar tokens).
- **Tokendiet:** den mäter vad varje förfrågan bär på som projektet aldrig använder, och utelämnar oanvända verktyg och MCP-servrar med ett tryck (`► utelämna`, `↺ återställ`). En agent som gång på gång stöter på samma fel får ett gult `↻` och antalet (se [TOKEN_DIET.md](TOKEN_DIET.sv.md)).
- **Regelbelägg:** inlärningen skriver en liten detektor för varje regel den lägger till, och kontrollen rapporterar de regler som de senaste sessionerna motsäger.
- **Komprimering från panelen:** `▾` före kontextandelen öppnar en bekräftelse, `► komprimera nu`.
- **Komprimering vid en tröskel:** kontextsidan visar när det lönar sig att komprimera. Som standard ger panelen en pekpinne (`▾` pulserar, ett ljud och en toast en gång); med en brytare på komprimerar modden själv vid slutet av en tur. Inställningarna kan vara globala eller bara den här sessionens egna.
- **Varje sida har en egen hjälp,** och varje hjälp och sida som är högre än panelen bläddras med `j` och `k`.
- **Sidornas färger:** det som går att trycka på är cyan med sitt tecken; ett resultat får färgen av vad det betyder.
- **Stapelns löpande ljus** är en mycket ljus nyans av stapelns egen färg, lättare att se.
- **En komprimering upptäcks utan att haka i `session.compact`,** så en annan plugins hook på den händelsen ger inte längre en avisering vid varje komprimering.
- **Guiderna** flyttades till `docs/` och är översatta till alla panelens 24 språk, README också, med en rad med språk överst; en sidas hjälp länkar sin guide på panelens språk.

## 0.1.1 (2026-11-23)

Rättningar efter ett livetest av den första versionen, plus ett nytt språk.

- **Temaändringar når HUD:en direkt.** Utseendet (tema, minskad rörelse) läses varje sekund, så `/theme` färgar om Forge HUD inom en sekund i stället för inom upp till 10.
- **Raden ovanför prompten** (när panelen är stängd) skrivs om efter token-weathers rad: väderordet, kontextandelen, sparklinjen och förra varvets förändring, med kontextstapeln i stället för token-weathers ränder. När token-weathers egen rad syns på skärmen viker vår undan; agentdelen visas bara medan något arbetar eller väntar.
- **Bläddring med tangentbordet håller fokusringen kvar på bläddringsknapparna.** Upprepade tryck på `▼` bläddrar vidare, `+ n more` hamnar på `▼`, och ringen hoppar inte längre till en rads `✎` eller tangentraden.
- **Ett nytt alternativ, Intervall** (aviseringssidan och `/config`): tiden mellan två aviseringar av samma slag, `0`, `5`, `10` (standard), `20`, `30` eller `60` s. Den var fast 30 s, vilket höll tillbaka en andra "Tur klar" för länge. Värdens väntetid följer gapet.
- **Slutet på huvudvarvet avisar och ljuder bara för ett varv som du startade.** Esc, eller väckningen från en bakgrundsuppgift eller en schemalagd prompt, avslutar ett varv tyst.
- **Arbete som löper över `/clear` eller `/resume` går inte längre förlorat.** Pågående workflow-körningar (hela, med sina klara agenter) och pågående agenter flyttas till det nya trädet.
- **En agent som väntar på ditt tillstånd visas nu som väntande.** Motorns lista rapporterar en sådan agent som körande genom hela dialogen, så raden behöll snurran. Nu visar raden det gula, blinkande `‖` ungefär en sekund efter att dialogen öppnats, med loggposten, sonaren och aviseringen "Agent väntar", och går tillbaka till arbete när du svarar. I auto-läge visar klassificerarens beslut ingen väntan.
- **Kroatiska** (`hr`) ansluter till språken: 24 sammanlagt.
- Versionsanteckningar (den här filen) och hjälpens versionsrad.

## 0.1.0 (2026-11-20)

Första versionen.

- Sidopanelen **Agent Tree // Forge**: sessionens agenter som ett levande träd, med rubriken (modell, effort, kontext, gränser, advisor, team), loggen och tangentraden.
- Valpaneler för huvudmodellen, effort och advisor, för nya subagenter och för en pågående subagent; meddelanden till en subagent.
- Workflow-körningar som en rad vardera, hopfällda eller öppnade; hela trädet en sida i taget.
- Utseendet Forge HUD med sin rörelse, och sci-fi-ljud.
- Aviseringar (personens egen kanal, en Windows-avisering där Claude Code saknar en), varje händelse med sin egen brytare.
- 23 språk, ljusa och mörka teman, en brytare för minskad rörelse.
- En valfri daglig kontroll efter en nyare version, avstängd med alternativet Automatisk uppdatering.
