# Kunnskapsbase

> **Nytt i 0.2.0.** Fire skills og en side i panelet setter opp, sjekker, utvider og optimaliserer instruksjonene Claude Code laster inn i hver økt i et prosjekt. De kjører bare når du starter dem, eller når du slår på en av to innstillinger som er av som standard. Delene som ikke er bygd ennå, står oppført under [Hva den ikke gjør ennå](#hva-den-ikke-gjør-ennå).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: kunnskapsbasen, 1 minutt 19 sekunder"></a><br>En video på 1:19, fortalt på engelsk.</p>

Claude Code laster et prosjekts instruksjonsfil inn i hver økt. Det er `CLAUDE.md`, sammen med hver fil den importerer. Hver generelle subagent og hver workflow-agent laster den på nytt. En slik fil har en tendens til å vokse til mesteparten av den handler om andre oppgaver enn den som er for hånden.

En kunnskapsbase holder den liten. Den har to deler:
- en **kjerne** som hver oppgave trenger;
- **emnefiler** som en oppgave leser bare når den trenger dem.

Kjernen inneholder et **kart**, som navngir oppgavene som må lese hver emnefil.

Metoden bak den, målingene og hva de koster, står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.no.md#optimalisering-av-kunnskapsbasen).

## Innhold

- [Oppbyggingen](#oppbyggingen)
- [Hvorfor holde kjernen liten](#hvorfor-holde-kjernen-liten)
- [Kom i gang](#kom-i-gang)
- [Skillene](#skillene)
  - [forge-kb-init: sett den opp](#forge-kb-init-sett-den-opp)
  - [forge-kb-check: er den i form?](#forge-kb-check-er-den-i-form)
  - [forge-kb-learn: hold den voksende](#forge-kb-learn-hold-den-voksende)
  - [forge-kb-optimize: del den opp der det lønner seg, rydd i den](#forge-kb-optimize-del-den-opp-der-det-lønner-seg-rydd-i-den)
- [Regelbelegg](#regelbelegg)
- [Policyens to innstillinger](#policyens-to-innstillinger)
- [Panelets side](#panelets-side)
- [Sikkerhet](#sikkerhet)
- [Krav](#krav)
- [Kostnad og data](#kostnad-og-data)
- [Hva den ikke gjør ennå](#hva-den-ikke-gjør-ennå)

## Oppbyggingen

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

- **Kjernen er `AGENTS.md`**, og `CLAUDE.md` importerer den bare, fordi andre kodeverktøy også leser `AGENTS.md`.
- **Kartet er det som får det til å virke.** Hver rad navngir en emnefil og oppgavene som må lese den først, for eksempel «å røre betalingsflyten, eller en refusjon». Navngi oppgavene og emnet, ikke bare filene: i testene våre utløste ikke en trigger som bare navngav filer, for en oppgave som handlet om emnet.
- **«Always»** inneholder noen få énlinjes regler som hver oppgave må holde, hver med en henvisning til filen med detaljene. En regel som er kostbar å bryte og går på tvers av emner, hører hjemme her. En slik linje virket selv når emnefilen ikke ble åpnet.
- **Del den.** Commit `CLAUDE.md`, `AGENTS.md` og `AI/`, så alle som jobber på prosjektet får de samme instruksjonene. Bare `AI/.kb/` holdes utenfor versjonskontroll. Det er dette init setter opp, med mindre du ber om noe annet.

## Hvorfor holde kjernen liten

- **Hver linje i kjernen betales for igjen og igjen.**
  - Når en økt eller en agent starter, eller prompt-cachen har utløpt, skrives kjernen til cachen. Claude Code bruker cache-levetiden på én time, og å skrive til den koster dobbelt av inngangsprisen.
  - I hver annen forespørsel leses kjernen fra cachen til en liten brøkdel av inngangsprisen.
- **Gevinsten er størst der mange kontekster starter kalde:** subagenter, workflow-agenter, headless-kjøringer, en cache som har utløpt. I en lang samtale leses kjernen fra cachen, som er billig, så besparelsen der er liten. Hver økt får likevel mer plass i konteksten sin.
- **Å lese emnefiler koster også.** En emnefil som en oppgave leser, blir stående i konteksten dens, og lesingen kan ta ekstra runder. En oppdeling lønner seg bare når triggerne er presise. Hvis hver oppgave leser hver emnefil, spares ingenting.
- **Ingen løfter.**
  - Vi lover ikke bedre svar.
  - På et abonnement kan vi ikke si hvor mye saktere bruksgrensene går ned.

## Kom i gang

1. **Installer modden** (se [README](README.no.md#installer)). Skillene følger med.
2. **Åpne siden.** Åpne panelet i prosjektets mappe og trykk `t` (optimeringssiden). Til kunnskapsbasen er satt opp, står det `ikke satt opp · ← start her ▸` på raden dens. Trykk på den.
   - Eller skriv `/forge-agent-tree:forge-kb-init`: Claude Code lister skillene under pluginens navn.
3. **Følg blokken `Kom i gang`.** Den nummererer trinnene og markerer det du skal ta: trinnet pulserer, og en tekst ved siden av sier det (`← start her`). Sjekk, Læring og Optimaliser åpner når Init har skrevet rammen: en kjerne med en policy. En kjerne uten læringsregelen teller også; siden sier da at Claude bare lærer på forespørsel.
4. **Trykk `► Init`.**
   - Den kartlegger prosjektet og stiller noen spørsmål i én melding. Hvert spørsmål kan hoppes over, og «standardverdiene» er også et svar.
   - Så foreslår den filene: treet deres, hver fils formål og trigger, og et utkast til kjernen. Den skriver ingenting ennå.
5. **Godkjenn det.** Les forslaget, og trykk så `► skriv` (den pulserer, `← når Claude har foreslått`), eller kjør skillen på nytt med `write`.
   - `► skriv` vises så snart initens runde er slutt, også etter spørsmålene: siden kan ikke skille spørsmål fra et forslag. Trykk den når Claude har foreslått filene.
   - Hvis en `write` ikke skrev noe, kommer `► skriv` tilbake én gang, i tilfelle Claude foreslo i stedet. En andre `write` som ikke skriver noe, betyr at det ikke var noe å skrive, og da kommer den ikke tilbake.
   - Hvorfor et andre trykk: en skills tillatelser varer bare for runden den ble startet i.
   - Et vanlig «ja» virker også, men da ber Claude Code deg om tillatelse før hver skriving.
6. **Fra da av** viser hele siden:
   - `► rask` pulserer, med `← neste: en første dom`, til den første sjekken. Den sjekker kunnskapsbasen og gir en dom;
   - læringen holder den oppdatert (se [nedenfor](#forge-kb-learn-hold-den-voksende)).

## Skillene

Hver skill kjører som en vanlig runde i økten din, på modellen dens, som om du hadde skrevet den. Panelets knapper skriver den for deg. Mens Claude er opptatt, setter Claude Code kjøringen i kø til runden er slutt.

### forge-kb-init: sett den opp

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Det en kunnskapsbase tilfører, er ikke en oppsummering av koden: koden beskriver seg selv, og en kopi driver bort fra den. Init skriver tre ting:
1. **Rammen:**
   - kjernen med kartet sitt, reglene for å holde den og regelen for læring;
   - en `CLAUDE.md` som bare importerer kjernen;
   - policyen;
   - emnefiler for prosjektets områder.
2. **Det bare folk vet:** hva prosjektet er til for, beslutningene og hvorfor, og hva man ikke skal gjøre. Det kommer fra svarene dine, aldri fra gjetting.
3. **Et minimalt prosjektkart:** bare det som er tregt å finne ut. Det vil si hvordan man bygger, tester og kjører prosjektet, inngangspunktene, og en kort tabell over toppmappene.

**Trinnene:**
1. **En kartlegging.** Den leser det Claude Code laster inn, emnefilene, policyen, andre verktøys instruksjonsfiler, manifestene, CI, dokumentene og mappene, og historikkens størrelse og alder.
2. **Et intervju**, hvert spørsmål kan hoppes over:
   - hva prosjektet er til for, og for hvem;
   - språket å snakke til deg på (som standard det du skriver på), og kunnskapsbasens språk (som standard engelsk);
   - beslutningene så langt, hva som ikke må gjøres, og hva som ikke skal bygges;
   - måten å jobbe på;
   - konvensjoner som koden ikke viser;
   - om kunnskapsbasen skal holdes utenfor versjonskontroll (som standard nei);
   - læringsmodusen (som standard skriver den selv).
3. **Et forslag**, og et stopp til du godkjenner det.
4. **Skrivingen**: en sikkerhetskopi først, så filene, så vakten (se [Sikkerhet](#sikkerhet)).

**På et prosjekt som allerede har instruksjoner:**
- **Den overskriver aldri.** Det den legger til, havner ved siden av den eksisterende teksten, og vakten sjekker at hver linje som var der, fortsatt er der. En linje kan også ha flyttet til en annen fil.
- **En `CLAUDE.md` med innhold** får teksten flyttet ord for ord inn i `AGENTS.md`, og blir importen.
- **En eksisterende `AGENTS.md` eller policy blir stående.** Bare delene av rammen de mangler, foreslås, i deres egen stemme.
- **Andre verktøys instruksjonsfiler** (Copilot, Cursor, Gemini) leses: prosjektreglene deres foreslås for kjernen, med kilden. Ingen av dem slettes.
- **Den deler ikke opp og rydder ikke.** Den foreslår sjekken, som sier om noen av delene trengs.

**På et annet språk** skrives hver fil på det språket, med ett unntak: policyens linje med størrelsesgrenser blir stående på engelsk, fordi verktøyene leser den.

### forge-kb-check: er den i form?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Den sjekker kjernen og emnefilene, og gir en dom.

**Hva den sjekker:**
- **Talt av et skript,** nøyaktig og gratis:
  - størrelsene, mot prosjektets størrelsesgrenser;
  - gjentakelser, ord for ord;
  - døde henvisninger til filer og stier som ikke finnes, og til et avsnitt bare ved tittelen (`se «Lyder»`) når det avsnittet står i en annen fil, slik en oppdeling etterlater dem;
  - om `AI/.kb/` er ignorert av versjonskontroll;
  - hva som er endret siden kunnskapsbasen ble registrert, for eksempel et nytt avsnitt lagt til på slutten av kjernen.
- **Vurdert av modellen:**
  - gjentakelser med andre ord;
  - utdatert tekst;
  - motsigelser;
  - hvilke deler av kjernen som bare hører til ett emne: andelen av kjernen som kunne deles opp.
- **Med `thorough`** sjekker den også opptil 10 påstander mot koden.

**Den leser bare.** Den skriver rapporten sin og ingenting annet, under `AI/.kb/`: `check-<time>.md` med en `.json` ved siden av, og `check-latest.json` for panelet.

**Dommene:**

| Dom | Når | Hva du skal gjøre |
|---|---|---|
| ▲ **Del den opp** | Kjernen er over størrelsesgrensen sin, og halvparten av den eller mer kunne deles opp. Denne dommen kommer foran de andre. | Kjør [optimalisereren](#forge-kb-optimize-del-den-opp-der-det-lønner-seg-rydd-i-den): den anslår balansen først, og flytter teksten ord for ord bare der det lønner seg. |
| ▲ **Del den opp ytterligere** | Det samme, der emnefiler allerede finnes. | Det samme. |
| ✓ **La den være** | Kjernen er innenfor størrelsesgrensen sin, med høyst 5 funn av gjentakelser eller utdatert tekst, og ingen feil. | Ingenting. Rapporten lister funnene, hvis du vil rette dem. |
| ✓ **La den være, over grensen** | Det samme, men kjernen er over grensen sin. | Hev kjernens størrelsesgrense til verdien rapporten foreslår: kjernens størrelse pluss en tidel, rundet opp til 5 KB. Bruk sidens rad `Kjernens størrelsesgrense`, eller rediger policyens linje. |
| ▲ **Rydd opp for hånd** | Mer enn 5 funn, eller en feil, men høyst 10 i alt. | Rett de listede funnene (hvert kommer med `file:line`), eller be Claude rette dem. |
| ▲ **Rydd opp i den** | Mer enn 10 i alt. | Kjør optimalisereren med `tidy`: den foreslår en endring for hvert funn, og bruker dem du beholder. |

- **En feil teller uansett størrelse:** en død henvisning, en motsigelse, eller en påstand som koden motsier.
- **De fire siste dommene gjelder** når kjernen er innenfor størrelsesgrensen sin, eller over den med mindre enn halvparten som kunne deles opp.
- **Terskelene** (5, 10 og en halv) er skjønnsverdier. De ble satt på en håndfull prosjekter og er de samme for hvert prosjekt.

**Hva den holder utenfor dommen** (nytt i 0.2.1):
- **Overskrifter og en oppdelt fils innledende linje** telles ikke som gjentakelser: en oppdeling lar med vilje et flyttet avsnitts overskrift stå igjen på det gamle stedet.
- **Et funn som beholdes med vilje:** et funn som optimalisererens opprydding beholdt som det er, med begrunnelse, registreres i `AI/.kb/kept.json`. Rapporten lister det under «Kept on purpose», og dommen holder det utenfor til teksten endres. Slik faller dommen til ro etter én opprydding.
- **En henvisning via et flyttet avsnitts gamle sted** leder fortsatt dit, takket være henvisningen som står igjen på stedet. Rapporten lister den for oppryddingen, som kan peke den mot den nye filen.
- **Emnefiler over størrelsesgrensen sin** listes med trinnet som deler dem opp (optimalisererens `plan`). En fil som en plan beholdt hel, listes for seg, med begrunnelse.

**Den anslåtte besparelsen.** Rapporten anslår også hva en oppdeling ville ha spart. Den spiller av prosjektets registrerte interaktive arbeid fra Claude Codes lokale utskrifter, som om delen av kjernen som kunne deles opp, allerede hadde stått i emnefiler.
- Det er en projeksjon, ikke en måling, og dommen avhenger ikke av den.
- Et prosjekt uten historikk får gevinsten per hendelse (en cachet forespørsel, en kald start, en ny agent) og en eksempeldag, merket som det.

**Lesing av emnefiler.** Der emnefiler finnes, teller rapporten også, fra de samme lokale utskriftene, hvor mange av de nyeste interaktive øktene (opptil 30) som leste hver emnefil. En fil som er lest i minst halvparten av dem, når det er 10 økter, blir navngitt: den kan høre hjemme i kjernen. Dette er en måling, den bare listes, og dommen avhenger ikke av den. Bare hovedtrådens lesinger telles, ikke en subagents.

**To måter å telle på:**
- **`script`** (standard): Node teller. Det er nøyaktig og bruker færre tokens.
- **`model`**: modellen teller selv, uten at Node trengs. Det koster flere tokens og er mindre nøyaktig.
- Der Node mangler, sier skillen det og tilbyr modellmodusen. Den bytter aldri av seg selv.

### forge-kb-learn: hold den voksende

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Terskelen.** En oppføring kommer bare inn hvis en fremtidig økt ikke kunne funnet den ut fra koden på fem minutter, og den ville spart den økten timer. Eksempler er en måling, en vegg man traff, et alternativ som ble forkastet (og hvorfor), eller en felle. «Ingenting verdt å beholde» er et gyldig og vanlig svar.

**Læring skjer på to måter:**
1. **Ved slutten av en oppgave, etter kjernens læringsregel**, som init skriver. Claude spør seg selv om oppgaven lærte noe som klarer terskelen. Hvis den gjorde det, skriver Claude det der det hører hjemme, med belegget, logger det, og avslutter svaret med én linje som sier hva den skrev. I modusen foreslår først lister den kandidatene i stedet. Hvis ingenting klarer terskelen, sier den ingenting. Dette trenger ingen egen kjøring.
2. **Skillen, for en bevisst høsting:**
   - av denne økten siden siste høsting, opp til den siste komprimeringen (det som kom etter, ligger fortsatt i Claudes kontekst);
   - eller av en tidligere økt i prosjektet (`session <id>`).

**Slik virker skillen:**
- **Den leser et sammendrag av øktens utskrift:** ordene fra begge sider, én linje for hvert verktøykall, de første linjene av en feil, og subagentenes svar. Den utelater tenkingen og verktøyresultatene. En lang økt leses i deler.
- **Den retter før den legger til.** Det arbeidet viste var galt eller utdatert, kommer først, hver rettelse som en oppføring for seg.
- **Den ruter hver kandidat:**
  - kjernen, bare for det som former hver oppgave;
  - en emnefil, der leseren vil være når vedkommende trenger det;
  - en kodekommentar;
  - assistentens personlige minne, for hvordan en person liker å jobbe. Den lister disse bare, den skriver dem ikke;
  - eller ingen steder.

**De to modusene,** satt i policyen:
- **Skriver selv** (standard): den skriver oppføringene og logger hver i `AI/.kb/learn-log.md`, den nyeste først. En rettelse beholder den gamle teksten i loggen.
- **Foreslår først:** den lister kandidatene, nummerert, med belegget deres, og stopper. `► skriv`, eller skillen med `write 1 3`, skriver dem du beholder.
- **`propose`** lister alltid først, uansett modus.

**Den følger med på det den skrev** (nytt i 0.2.0):
- **En detektor for en regel om en kommando eller miljøet** (et program som mangler, en form eller et flagg en kommando trenger, en sti, en versjon), aldri for en designbeslutning. Se [Regelbelegg](#regelbelegg).
- **Den legger aldri tilbake det du fjernet.** Når en oppføring loggen sier at den la til, er borte fra kunnskapsbasen, og optimalisereren ikke flyttet eller skrev den om, tar læringen den som fjernet av deg, og legger den ikke til igjen.

**Hva den aldri gjør:**
- **Den fjerner eller reverserer aldri en persons beslutning**, som en regel du har satt eller en «won't do». Den lister beslutningen for deg i stedet.
- **Den committer aldri.**

### forge-kb-optimize: del den opp der det lønner seg, rydd i den

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Den gjør to ting, og skriver bare etter at du godkjenner:
1. **Dele opp:** den flytter det bare noen oppgaver trenger, ut av kjernen og inn i emnefiler, ord for ord, der balansen lønner seg. Den deler også opp emnefilene som er over størrelsesgrensen sin.
2. **Rydde:** den retter det sjekken fant (gjentakelser, utdatert tekst, døde henvisninger), eller, på forespørsel, går gjennom hver linje.

**Hvorfor den anslår først.** Å flytte tekst ut av kjernen sparer tokenene dens i hver forespørsel i en økt som ikke leser den. En økt som leser den, betaler filens tokens tilbake, og hver lesing tar ekstra runder, som hver leser hele konteksten på nytt. I testene våre sparte en oppdeling 20 % på ett prosjekt og kostet 15 % mer på et annet: der forlot lite kjernen, og de fleste oppgavene leste de nye filene tilbake én etter én. Så optimalisereren anslår balansen før den foreslår noe, og foreslår ingenting når det ikke lønner seg.

**`plan`** (standard) leser bare:
1. **Et utvalg av prosjektets egne oppgaver:** de nyeste 30 forespørslene fra Claude Codes lokale utskrifter av prosjektet (en økts første egentlige forespørsel, og hver en etter `/clear` eller en lang pause). Med færre enn 10 skriver modellen selv 15 typiske oppgaver, og rapporten sier det.
2. **Modellens gjennomgang:** et mål for hver blokk i kjernen (bli, en ny emnefil, en eksisterende), hver ny fils navn og trigger, og for hver oppgave i utvalget filene den ville lest. En oppgave hvis tekst ikke sier hva den handler om (en godkjenning, et «fortsett»), merkes uklar og utelates.
3. **Reglene, av et skript:**
   - en fil som halvparten av oppgavene eller flere ville lest, blir i kjernen;
   - to filer som leses sammen av minst 70 % av oppgavene som leser en av dem, hvorav den ene er under 3 KB, blir til én;
   - en fil under 2 KB slås sammen med filen den oftest leses sammen med, eller blir i kjernen;
   - hver ny fils rad i kartet telles også: den lastes inn i hver økt.
4. **Balansen:** for hver ny fil, tokenene dens i hver forespørsel i en økt som ikke leser den, mot 4 ekstra runder av øktens kontekst der den leses. Øktens lengde og kontekst er prosjektets egne medianer, fra utskriftene dens; med færre enn 3 registrerte økter brukes standardverdier (40 forespørsler, en kontekst på 80k tokens), og rapporten sier det. 4 runder per lesing ble kalibrert på målte kjøringer av to prosjekter. Der emnefiler allerede finnes og nok økter er registrert, brukes deres målte leseandeler.
5. **Dommen:** «del den opp» når nettobesparelsen når 10 % av det kjernen koster en økt; ellers «behold den som den er», og, der kjernen er over størrelsesgrensen sin, rådet om å heve grensen.

Rapporten (`AI/.kb/optimize-<time>.md`) gir kjernen før og etter, de nye filene med triggere og andeler, hva som blir i kjernen og hvorfor, og balansen. Den viser ingen oppgaves tekst, bare tall og andeler.

**Emnefiler over størrelsesgrensen sin** (nytt i 0.2.1). `plan` tar også hver emnefil som er over størrelsesgrensen sin, med mindre en plan beholdt den hel:
- **Modellen arbeider ut fra filens disposisjon:** avsnittene dens, og et avsnitt over grensen som innledningen og underavsnittene dets. Den leser en del bare der en overskrift ikke sier nok, aldri hele filen.
- **Ett nivå, ikke noe tre.** En ny fil står ved siden av forelderen sin, og kjernens kart nevner den i forelderens rad, med når den skal leses: «Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.» Et flyttet avsnitts overskrift blir stående på det gamle stedet, med «Moved word for word to `FRONTEND_DIALOGS.md` on …» under seg, så gamle henvisninger fortsatt leder dit.
- **Størrelsesgrensen avgjør hva som foreslås; anslaget bare informerer.** Hvert punkt sier hva oppdelingen ville spare eller koste i tokens per økt, regnet til prisen for cachelesing. En emnefil betales for bare når en oppgave leser den, så på en stor kunnskapsbase sparer en oppdeling ofte lite, og rapporten sier det: «proposed for the size limit».
- **Kjernens plass.** Hver ny fil legger til en setning i kjernens kart, i hver forespørsel. Modellen får vite hvor mye plass kjernen har igjen, og foretrekker noen få brede filer framfor mange smale. Rapporten oppgir kjernens størrelse ved hvert punkt: «The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB».
- **Beholdes hel:** en fil som ikke lar seg dele (ett avsnitt uten underavsnitt, eller et arkiv ingen oppgave leser), beholdes hel, med begrunnelse. En oppdeling som ville etterlate en fil over grensen, deler enten videre eller sier hvorfor den filen forblir hel. En oppdeling du utelater fra numrene, beholdes også hel, slik du har bestemt. Hver av dem registreres i `AI/.kb/kept.json` og foreslås ikke på nytt før den har vokst med en tidel. For å planlegge en på nytt, nevn den: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Rapportene skriver ut den kommandoen ved siden av hver fil som beholdes hel.

**`write`** er godkjenningen: kjør skillen på nytt med `write`, eller trykk `► skriv`. For å beholde bare noen punkter, oppgi numrene deres: `write 2,4` eller `write 1-5`. Alt som ikke er et tall eller et intervall, avvises, og ingenting skrives. Et skript gjør arbeidet, uten modell:
- en sikkerhetskopi først;
- blokkene flyttes ord for ord, under overskriftene de sto under; hver ny fil åpner med tittelen sin og en linje som sier når den skal leses; kartet får én rad per fil, med bare filen og triggeren;
- hver fil beholder sine linjeskift;
- **linjesjekken:** hver linje i den gamle kjernen må finnes i de nye filene ord for ord. Ved en mangel, eller en feil i vakten, angres skrivingen og sikkerhetskopien gjenopprettes;
- den skriver ingenting hvis kunnskapsbasen er endret siden planen;
- etter at en emnefil er delt opp, lister den henvisningene som når et flyttet avsnitt via det gamle stedet (neste opprydding tilbyr å peke dem mot den nye filen), og filene utenfor kunnskapsbasen som nevner en oppdelt fil, for eksempel en kommando eller en agent, som må sjekkes for hånd.

**`tidy`** arbeider ut fra funnene i siste sjekk. Hvis sjekken er eldre enn kunnskapsbasens siste endring, ber den om en sjekk først.
- Modellen foreslår en endring for hvert funn: den nøyaktige gamle teksten, den nye teksten, typen og hvorfor.
- **Den** finner aldri på en regel, svekker et «må», eller fjerner en persons beslutning eller en «won't do»-linje. En designbeslutning blir stående selv der koden gjennomfører den. En motsigelse listes for deg, aldri avgjort. Der den ene siden av den er policyens læringslinje, avgjør sidens rad `Læring` den med ett trykk.
- **Den kan beholde et funn som det er,** med begrunnelse: for eksempel to oppføringer av samme form som registrerer forskjellige ting. `tidy write` registrerer det, og sjekken holder det utenfor til teksten endres.
- Du får en nummerert liste. `tidy write`, med numrene som skal beholdes (ingen: alle), eller `► skriv`, bruker dem: en sikkerhetskopi, hver endring bare der den gamle teksten står nøyaktig én gang, avspillingen av loggen (endringene brukt på den gamle teksten må gi den nye teksten nøyaktig), vakten, og en endringslogg (`AI/.kb/changes-<time>.md`).

**`tidy full`** er den nøye gjennomgangen av hver linje i hver fil, bare på forespørsel: en subagent per fil, med de samme reglene, og én sjekk til, at hver gamle linje enten er beholdt eller forklart av en endring.
- **Når det lønner seg:** bare etter en stor ombygging, som mange dokumenter slått sammen, et gammelt prosjekts første opprydding, eller en stor oppdeling. På en kunnskapsbase som holdes ved like for hånd, gir den lite: i målingen vår gjorde den én 0.6 % mindre, og verdien var noen rettelser, hvorav én en ekte feil sjekken ikke hadde sett.
- **Hva det koster:** omtrent $3–6 for en kunnskapsbase på 115 KB, mer for en større. Over 200 KB stopper den først med overslaget sitt, og `tidy full go` (eller `► kjør` på siden) kjører den.
- **Hva du bør passe på:** les den nummererte listen før du godkjenner den. Den skriver om tekst, og motsigelsene er opp til deg å avgjøre.

**Hva den ikke gjør:** den lager ikke noe tre (hver emnefil blir stående ett nivå under kjernens kart), committer ikke, og kjører ikke av seg selv: ingen innstilling starter den. Hele gjennomgangen skriver bare om: den deler ikke opp noe.

## Regelbelegg

En regel om en kommando eller miljøet kan sjekkes mot det øktene dine gjør. Læringen gir en slik regel en **detektor**, og sjekken teller, i øktene dine, hvor ofte regelen kom opp, holdt eller ble motsagt.

- **En detektor** navngir regelen sin (filen, og regelens første ord slik de står der) og tre mønstre:
  - `scope`, på kommandoene: når regelen gjelder (`pytest`);
  - `confirm`, på en slik kommando og utdataene dens: regelen holdt (`python -m pytest` og testene besto);
  - `contradict`, valgfritt: regelen holdt ikke, for eksempel at måten den advarer mot, virket. Feilen som lærte regelen, bekrefter den, så den er aldri contradict.
- **Den tas bare på belegg.** Læringens skript beholder en detektor bare der `confirm` holdt i minst to av prosjektets nyeste økter, og navngir de øktene selv. Et mønster må kompilere, være under 200 tegn og ikke ha noen gjentatt gruppe med en gjentakelse inni (som kunne kjørt for evig). En detektor som ikke klarer dette, utelates, og regelen blir stående som skrevet.
- **Når den er tatt, er den fast.** Senere kan bare `contradict` endres: en rettelse kan bare ta en regel ut av belegget, aldri finne den på. En ny detektor trenger en ny id.
- **Sjekken teller den**, med skriptet, over de nyeste 30 interaktive øktene: en seksjon **Rule evidence** i rapporten, en tabell over reglene med hvor mange økter hver kom opp i, holdt i og ble motsagt i, og reglene som aldri kom opp. En regel som ble motsagt senere enn den sist holdt, er et funn, fra 10 økter: den kan være utdatert. Dommen avhenger ikke av den.
- **Panelet** viser det under `Siste sjekk`: `regler  12 overvåkede · ▲ 1 motsagt`.
- **Detektorene er lokale,** i `AI/.kb/detectors.json`, ved siden av de andre verktøyenes tilstand. Sjekkens modellmodus (uten Node) teller ingen.

## Policyens to innstillinger

Policyen (`AI/README.md`) tilhører prosjektet. Den sier:
- hva som er verdt å skrive ned, og hvor det hører hjemme;
- hvilken form en oppføring har: regelen eller faktaet, hvorfor, og hvordan vi vet det (målt, lest eller utledet);
- å rette før du legger til;
- hvordan man skriver.

To av linjene er innstillinger som verktøyene leser:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Læringsmodusen** er `skriver selv` eller `foreslår først`.
- **Størrelsesgrensene:**
  - **Standardverdiene er 15 KB for kjernen og 25 KB for en emnefil.** De er skjønnsverdier, ikke målinger.
  - **Et godt organisert stort prosjekt kan trenge en større kjerne for godt.** Sjekken sier da «la den være, over grensen» og foreslår en ny verdi.
  - **Uten linjen gjelder standardverdiene.** `► Init` legger linjen til ved siden av den eksisterende teksten.
- **Å endre dem:**
  - Siden endrer begge innstillingene med et trykk, og tar en sikkerhetskopi av policyen først.
  - Størrelsesgrensene endres i steg på 5 KB, innenfor 5–100 KB for kjernen og 10–100 KB for en emnefil.
  - Eller rediger linjen for hånd.
- **Begge linjene gjenkjennes bare på engelsk, som skrevet ovenfor.** I en kunnskapsbase skrevet på et annet språk blir disse to linjene stående på engelsk.

## Panelets side

`t` åpner optimeringssiden, en rad for hver måte å bruke færre tokens på. Raden `Kunnskapsbase` åpner denne siden. `h` viser sidens egen hjelp.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Kunnskapsbase-siden i Forge HUD: en rask sjekk venter på runden, kjører, og går fra dommen rydd opp for hånd til la den være"></p>

| Rad | Hva den viser |
|---|---|
| `Alltid lastet` | Kjernens filer, størrelsen deres og et anslag over tokenene deres. Under den, `▲ over størrelsesgrensen på 15 KB` når kjernen er over grensen sin. |
| `Emnefiler` | Hvor mange det er, hvor, og størrelsen deres. `▲ 1 over 25 KB` når en fil er over grensen sin; en fil som en plan beholdt hel, teller ikke før den har vokst med en tidel. |
| `Siste sjekk` | Dommen med tegnet sitt, og når den kjørte. Under den, den anslåtte besparelsen, `av seg selv · ≈$0.31` når modden startet sjekken selv, og [regelbelegget](#regelbelegg) (`regler  12 overvåkede · ▲ 1 motsagt`) der læringen skrev detektorer. En motsigelse står under den som `▲ 1 motsigelse · du avgjør`; der den ene siden er policyens læringslinje, sier en linje at raden `Læring` avgjør den med ett trykk. Så lenge en motsigelse står, merkes dommen aldri som gjort. |
| `Endret siden` | Filene som er redigert siden kunnskapsbasen ble registrert, og de nye (`+AI/x.md`). `▲ et nytt avsnitt til slutt: …` når kjernen har vokst på slutten, som ikke er der ny kunnskap skal inn. |
| `Sjekk  ► rask  ► grundig` | Kjører sjekken. |
| `Læring  ► nå  ► foreslå` | Kjører læringen. `► nå` skriver eller lister, slik prosjektets modus sier. Under den er læringsloggens siste oppføring (`sist: ✓ 3 oppføringer`, eller `sist: ingenting beholdt`). |
| `► Init` | Kjører init. Ved siden av, `✓ rammen er komplett`, eller hva rammen mangler (`mangler: policyen, …`). En kjerne uten læringsregelen sier det i blått under den: Claude lærer da bare på forespørsel, og `► Init` legger til regelen. |
| `► skriv` | Vises når `► Init` eller `► foreslå` er ferdig i denne økten, og godkjenner det den foreslo. |
| `Optimaliser  ► plan  ► rydd  ► alt` | Kjører optimalisereren: en plan som deler opp kjernen og emnefilene over grensen sin, en opprydding fra siste sjekk, eller hele gjennomgangen, som bare skriver om. Under den, hele gjennomgangens overslag fra kunnskapsbasens størrelse, og det siste trinnet (`sist: ▲ plan: del opp · 89.5 KB → 10.3 KB · ≈ +50%`, `sist: ▲ plan: del opp 5 emnefiler · 7 nye`, `sist: ✓ skrevne endringer: 2`, `sist: ▲ 31 beholdes som de er, til godkjenning`, `sist: ingenting å rette · 1 motsigelse avgjør du`). Knappene dens venter på en første sjekk. |
| `► skriv`, `► kjør` (Optimaliser) | Godkjenningen optimalisererens siste trinn venter på: `► skriv` etter en plan som sier del opp, en liste med endringer, eller funn som beholdes som de er; `► kjør` for hele gjennomgangen som stoppet ved overslaget sitt. Den pulserer. |
| `Læring  ● skriver selv  ○ foreslår først` | Læringsmodusen. Et trykk endrer policyens linje. Vises når prosjektet har en policy. |
| `Kjernens størrelsesgrense  − 15 KB +` | Kjernens størrelsesgrense. Et trykk endrer policyens linje. Dempet, og ikke en knapp, mens policyen ikke har en slik linje. |
| `Emnefilens størrelsesgrense  − 25 KB +` | Det samme, for en emnefil. |

- **Å trykke på en skills knapp:**
  - Mens Claude jobber, viser raden `‖ i kø`.
  - Når kjøringen starter, viser raden en spinner til resultatet vises.
- **Tegnene:**
  - det som kan trykkes, er cyan;
  - `●` markerer verdien som brukes, og `○` en annen verdi;
  - `▲` betyr at noe trenger et blikk.
- **Under hver skill** sier en linje hva den gjør med filene: `leser bare: …` (Sjekk), `skriver i AGENTS.md eller AI/; ► foreslå spør først` (Læring), `deler filer over grensen eller rydder opp; ► skriv` og `► alt: bare ordlyd · ≈ $… · lønner seg sjelden` (Optimaliser), `foreslår, skriver etter ► skriv; overskriver aldri` (Init).
- **Hva som pulserer**, én om gangen: optimalisererens `► skriv` eller `► kjør` mens det siste trinnet venter på deg; ellers `► plan` på dommen «del den opp», `► rydd` på «rydd opp i den» (med mindre bare motsigelser er igjen, som bare du kan avgjøre), deretter `► plan` der en emnefil er over størrelsesgrensen sin. Når optimalisereren har svart på sjekken, hviler den til neste sjekk. Mens Claudes runde pågår, pulserer ingenting: et trykk ville bare vente i kø. `► alt` pulserer aldri: det lønner seg sjelden.
- **Til kunnskapsbasen er satt opp** (en kjerne med en policy), står en blokk `Kom i gang` i stedet for skillene:
  - nummererte trinn: `► Init`, så Sjekk, Læring og Optimaliser, dempet og merket `etter Init`, uten knapp til init har skrevet rammen;
  - trinnet som skal tas, pulserer, og en tekst ved siden av sier det: `← start her` ved siden av `► Init`, så `← når Claude har foreslått` ved siden av `► skriv`;
  - under `► Init`, hva rammen mangler (`mangler: …`); et prosjekt helt uten kunnskapsbase sier «Ingenting lastes inn i hver økt ennå.» over blokken;
  - læringsmodusen og størrelsesgrensene vises når init har skrevet policyen.
  - Skrevet inn kjører hver skill likevel: blokken veileder bare.
  - Når rammen er satt opp, vises siden i sin helhet, og `► rask` pulserer med `← neste: en første dom` til den første sjekken.
  - Med innstillingen Bevegelse av pulserer ingenting; tekstene blir stående.

**Innstillingene** står nederst på siden. De finnes også i `/config`, som «Kunnskapsbase: …».

| Innstilling | Standard | |
|---|---|---|
| Sjekk med | `script` | Hvordan sjekken teller når en knapp starter den: `script` (Node; nøyaktig, færre tokens) eller `model` (uten Node; flere tokens, mindre nøyaktig). `off` viser ingen levende tall på siden, bare den siste rapportens, og kjører ingen automatikk. |
| Automatikk | på | Teller sidens tall på nytt en gang når en økt starter, etter en runde som redigerte en fil i kunnskapsbasen, og på tidtakeren sin. Problemer setter en gul `▲` ved siden av `t`. Den leser bare filer og koster ingen tokens. |
| Tidtaker | 10 minutter | Med automatikken på teller den også hvert så mange minutter (0, 5, 10 eller 30), så en endring gjort i en annen editor også vises. |
| Autosjekk | av | Med automatikken på starter modden `► rask` av seg selv når den finner nye problemer. Den gjør det en gang for hver tilstand i kunnskapsbasen, når Claude er ledig. **Det koster tokens**: omtrent $0.2–0.6 på Claude Opus 5.5 til API-priser. |
| Autolæring | av | Etter at samtalen er komprimert, starter modden læringen ved slutten av runden, en gang per komprimering. **Det koster tokens.** Mens den er av, sier en `▲` etter en komprimering at læringen kan være verdt å kjøre. |

## Sikkerhet

- **En sikkerhetskopi før hver skriving.** Init, læringen, optimalisereren og sidens to innstillinger tar først en sikkerhetskopi av filene de skal endre, til `AI/.kb/backup-<time>/`. Instruksjonsfiler er ofte ikke committet eller er ignorert, så man kan ikke stole på at git henter dem tilbake. En kjøring som ikke endret noe, fjerner sikkerhetskopien sin.
- **En vakt etter hver skriving.** Init og læringen sammenligner filenes linjer før og etter.
  - **For init er dette feil:**
    - en linje fjernet eller erstattet (en linje flyttet til en annen fil er greit);
    - en plassholder igjen i teksten;
    - en emnefil som mangler i kartet;
    - en ramme med en del som mangler.
  - **For læringen er dette feil:**
    - en persons beslutning fjernet;
    - en emnefil uten rad i kartet.
  - **En rettelse er tillatt**, og listes for loggen.
  - **Optimalisererens oppdeling** holdes som init (en linje kan flytte, aldri forsvinne), og dens opprydding som læringen. Ved en feil angrer den skrivingen selv.
  - **Hva som skjer med en feil:** skillen retter den fra sikkerhetskopien og kjører vakten på nytt.
- **Smale tillatelser.** Hver skill kan skrive bare disse filene:
  - sjekken: `AI/.kb/`;
  - init og læringen: `CLAUDE.md`, `AGENTS.md` og `AI/`;
  - og init også `.gitignore`;
  - optimalisereren: `AI/.kb/` (svarene dens); skriptet dens endrer kunnskapsbasen bare i et `write`-trinn du ba om.
  - Alt annet er ikke forhåndsgodkjent: Claude Codes vanlige tillatelsesregler gjelder for det.
- **Siden skriver én fil:** de to linjene i policyen, på et trykk, etter en sikkerhetskopi.
- **Aldri:** en commit, en push, en endring i koden, eller en kjøring av en build eller en test.

## Krav

- **Claude Code 2.1.328 eller nyere**, med modden installert.
- **Node.js 22.18 eller nyere** for skillenes skript, som kjører TypeScript direkte. Uten det:
  - tilbyr sjekken modellmodusen sin;
  - fortsetter init og læringen uten skriptet. De tar fortsatt en sikkerhetskopi av hver fil først, men det er ingen vakt og ingen registrert tilstand, og de sier det.
- Skillene er vanlige agent-skills. GitHub Copilot CLI lastet dem i én test, men bare Claude Code støttes.

## Kostnad og data

- **En kjøring er en vanlig runde i økten din, på modellen dens.** Den koster tokens til API-priser, eller teller mot planens bruksgrenser på et abonnement.
- **Hva kjøringer kostet i testene våre.** Dette er målte eksempler, ikke løfter: november 2026, Claude Opus 5.5, API-priser, en håndfull prosjekter.
  - en init: $0.6–1.0;
  - en læring: $0.25–0.8;
  - en rask sjekk: $0.2–0.6;
  - en optimalisererplan: $0.6–0.75; en opprydding: omtrent $0.25; et `write`-trinn: $0.15–0.45 (runden; selve flyttingen er et skript);
  - en full gjennomgang: omtrent $3–6 for 115 KB.
- **Automatikken og tidtakeren leser bare filer og koster ingen tokens.** Bare Autosjekk og Autolæring starter kjøringer av seg selv, og begge er av som standard.
- **Hva som leses:**
  - prosjektets filer;
  - for læringen og den anslåtte besparelsen, Claude Codes lokale utskrifter av dette prosjektet (`~/.claude/projects/<project>/`);
  - for optimalisererens plan, teksten i de nyeste forespørslene i de utskriftene (høyst 30, hver kuttet til 400 tegn), som utvalget. Den går til øktens modell som enhver fil Claude leser; rapporten inneholder bare tall.
- **Hva som forlater maskinen din:** ingenting utover øktens egne modellkall i Claude Code. Se [PRIVACY.md](../PRIVACY.md).

## Hva den ikke gjør ennå

- **Optimalisererens balanse er et anslag.** De 4 rundene per lesing ble kalibrert på to prosjekter, og utvalget er modellens vurdering av hvilke filer hver oppgave ville lest. Etter en oppdeling viser seksjonen «Topic file reads» i sjekken de virkelige lesingene.
- **En emnefil deles bare ved overskriftene sine.** Et avsnitt over størrelsesgrensen uten underavsnitt kan ikke deles, og beholdes helt; grupperer du det under underavsnitt for hånd, kan en senere plan dele det opp.
- **En emnefils oppdeling handler mer om størrelsesgrensen enn om tokens.** En emnefil betales for bare når en oppgave leser den, så anslaget er en rettesnor: på vårt andre prosjekt var anslaget for hver foreslåtte oppdeling et lite tap.
- **Tersklene og standard størrelsesgrenser er skjønnsverdier.** De kommer fra en håndfull prosjekter, fra et tomt til et der kjernen hadde vokst forbi 50 KB.
- **Modellens del av en sjekk kan variere mellom kjøringer.** Skriptets del er nøyaktig.
