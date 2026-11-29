# Versionsanteckningar

## 0.2.0 (2026-11-29)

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
