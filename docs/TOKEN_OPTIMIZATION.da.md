# Tokenoptimering

Vi arbejder på måder at bruge færre tokens i Claude Code uden at få dårligere svar. Denne side optegner hver teknik åbent, så enhver kan kontrollere vores påstande:
- hvad vi gjorde;
- hvad vi målte;
- hvad det kostede;
- hvad der gik galt.

Metoderne er skrevet til ethvert projekt. Tallene kommer fra de projekter, vi målte, og er mærket som eksempler.

| Teknik | Status |
|---|---|
| [Optimering af vidensbasen](#optimering-af-vidensbasen) | **I moden siden 0.2.0.** Fire skills og en side i panelet sætter et projekts vidensbase op, tjekker den, holder den ajour og optimerer den (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md)). En adfærdstest på rigtige kodningsopgaver fandt opdelingen sikker for kvaliteten, mens dens besparelse afhang af projektet ([Eksempel 4](#eksempel-4-adfærdstests-på-rigtige-kodningsopgaver-november-2026)), og en uges rigtigt arbejde efter dette repositoriums opdeling sparede 20% af sin omkostning ([Eksempel 5](#eksempel-5-en-uges-rigtigt-arbejde-efter-opdelingen-november-2026)), så optimereren anslår balancen, før den deler ([Optimererens balance](#optimererens-balance)). Metoden nedenfor virker også i hånden. Intet, der koster tokens, kører, medmindre du starter det eller slår en af to indstillinger til, der er slået fra som standard. |
| [Tokendiæt](#tokendiæt) | **I moden siden 0.2.0.** En side i panelet måler, hvad hver anmodning bærer, som et projekts sessioner aldrig bruger, tilbyder at udelade de ubrugte værktøjer og MCP-servere ved et tryk og markerer en agent, der bliver ved med at løbe ind i den samme fejl (se [TOKEN_DIET.md](TOKEN_DIET.da.md)). Den kalder ingen model og koster ingen tokens. |
| [Komprimering ved en tærskel](#komprimering-ved-en-tærskel) | **I moden siden 0.2.0.** Ved en rundes slut, hvor konteksten har nået en tærskel (50% som standard) og er vokset 200k tokens over den seneste bund, komprimerer panelet selv (slået til som standard siden 0.2.1), eller, med den kontakt slået fra, siger det, at det betaler sig at komprimere (se [CONTEXT.md](CONTEXT.da.md)). En genafspilning af rigtige udskrifter satte besparelsen til 15–18% af hovedsamtalernes omkostning ved 50%, før det, en komprimering mister. |
| [Delegeringshints: model og effort til delopgaver](#delegeringshints-model-og-effort-til-delopgaver) | **Forskning, afsluttet.** Tre trin er målt (november 2026). Modellen følger hintet, når den delegerer, men den delegerer sjældent, og på opgaver med én prompt sparede delegering intet. På søgespørgsmål kom den lille model på medium effort inden for vores barre af den store til 3% af prisen. I en A/B-test på realistiske opgaver delegerede modellen én gang i 60 sessioner, og hverken hintet eller routing af moden sænkede omkostningen ([Hvad A/B-testen viste](#hvad-ab-testen-viste)). Intet er bygget. |

## Optimering af vidensbasen

### Problemet

Claude Code indlæser et projekts instruktionsfil i **hver** session: `CLAUDE.md` og, gennem den, `AGENTS.md`. Hver generel subagent og hver workflow-agent indlæser den igen. En sådan fil vokser med projektet, til det meste af den kun er relevant for nogle få opgaver. I det første repositorium, vi målte, var den nået op på 91 KB, omkring 30 000 tokens, indlæst i hver session og hver agent.

### Fremgangsmåden

- **En lille kerne**, som hver opgave har brug for, bliver i instruktionsfilen.
- **Emnefiler** (`AI/*.md`) tager resten, ét emne pr. fil.
- **Et kort** i kernen angiver, for hver emnefil, de opgaver, hvor det er obligatorisk at læse den først.
- **„Always“:** nogle få regler, som hver opgave skal holde, og som går på tværs af emner, får et enlinjesresumé i kernen, med en henvisning til deres fil.

Hvordan modens skills sætter dette op og holder det i form, står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md). Dette kapitel dækker to ting mere:
- metoden til at flytte en eksisterende instruktionsfil, der er vokset sig stor, til denne opbygning, uden at miste noget;
- hvordan man afgør, om flytningen betalte sig.

### Metoden

1. **Tag backup.** Hver kørsel kopierer først de filer, den vil røre. Instruktionsfiler er ofte git-ignorerede eller ucommittede, så man kan ikke stole på, at git gendanner dem.
2. **Tag en opgørelse før.** Del vidensbasen i atomare poster, hver en regel, beslutning, et faktum, en lære, en procedure eller en reference. Hver post har:
   - et udsagn på én sætning;
   - en styrke: must, should eller info;
   - et nøjagtigt citat fra kilden, med dets linje;
   - en dato, hvem der besluttede det, og begrundelsen, når teksten angiver dem.

   Et script tjekker, at hvert citat findes ord for ord i kilden, og at hver overskrift og hvert afsnit er dækket.
3. **Fase 1: flyt ord for ord.** Afsnittene flytter uændret til emnefiler. Kun kernens kort, dens enlinjesresuméer („Always“) og dens arbejdsregler er ny tekst. Et script tjekker så, at hver ikke-tom linje i den gamle fil stadig findes, uændret, i de nye filer.
4. **Sammenlign efter.** Fordi flytningen er ord for ord, kan hver posts citerede linje findes mekanisk. Dens indlæsningsbetingelse kommer fra kortet:
   - **bevaret i kernen:** altid indlæst;
   - **nedrangeret:** indlæst kun ved sin trigger;
   - **uopnåelig:** ingen trigger fører til den;
   - **tabt.**
5. **Fase 2: komprimér, omhyggeligt.**
   - **Hvad der går:** gentagelser, forældet tekst, henvisninger til et afsnit alene ved dets titel og ordrighed.
   - **Hvad der bliver:**
     - en designbeslutning, selv når koden udfører den, fordi koden ikke viser, at den er et krav;
     - hver regel, hvert tal, hver betingelse, hver begrundelse og hver dato.
   - **Ændringsloggen:** hver ændring kommer i den, med sin art, den gamle tekst ord for ord, den nye tekst og hvorfor.
   - **Tjekket:** et script tjekker, at hver linje i de gamle filer enten stadig er der eller redegjort for i loggen. Det afspiller så loggen: hver loggeført ændring, anvendt på den gamle tekst, skal give den nye tekst nøjagtigt.
6. **Tag videnseksamen.** De samme spørgsmål går til den gamle og den nye vidensbase, for at se, om modellen stadig finder og anvender reglerne (detaljer nedenfor).
   - Den er sin pris værd efter en opdeling.
   - Efter en komprimering køres den kun på de filer, der skrumpede med mindst 10%.

#### Videnseksamen

- **Spørgsmål fra den gamle opgørelse:** nogle få om kernen og om hver emnefil. Vores første eksamen havde 60 spørgsmål, 8 om kernen og 4 for hver emnefil.
  - **Scenariespørgsmål** (44 af de 60): en realistisk lille opgave, hvis rigtige svar afhænger af en regel, uden at nævne den. For eksempel: „du tilføjer `started 3m ago` til en agentrække: hvilken farve får `3m` og `ago`?“
  - **Genkaldelsesspørgsmål** (16 af de 60).
  - Hvert spørgsmål har en svarnøgle og en „forkert hvis“-betingelse.
- **To sandkasser.** Begge er lokale kloner af repositoriet uden remote. Den ene rummer den gamle instruktionsfil, den anden den nye kerne og emnefilerne.
- **Friske headless-sessioner.** Hvert spørgsmål køres i en ny `claude -p`-session i hver sandkasse, to gange:
  - kun værktøjerne Read, Grep og Glob er tilgængelige;
  - ingen MCP-servere og ingen gemt session.

  Sessionens log viser, hvilke emnefiler modellen læste.
- **Blind bedømmelse.** En separat session i en neutral mappe bedømmer de fire svar på hvert spørgsmål mod nøglen. Den ser dem under blandede mærkater og får aldrig at vide, hvilken vidensbase der skrev hvilket.
- **Regression:** den gamle vidensbase scorer mindst et halvt point bedre i gennemsnit, når bestået tæller 1, delvist 0.5 og dumpet 0.

### At anslå besparelsen

Besparelsen kan anslås før opdelingen, ud fra projektets egen historik, uden et modelkald. Claude Code gemmer en lokal udskrift af hver session (`~/.claude/projects/<project>/`). Hver modelanmodning i den registrerer sine tokens:
- skrevet til prompt-cachen;
- læst fra den;
- ucachet input;
- output.

Overslaget afspiller det tidligere arbejde, som om den mindre kerne havde været på plads.

- **Forskellen pr. indlæsning (Δ):** hvor mange færre tokens den altid indlæste del bærer. Filstørrelser giver et gratis overslag; to korte headless-kørsler, én pr. opbygning, måler den.
- **Hvilke anmodninger bærer instruktionsfilen:**
  - hovedsessionen, generelle subagenter og workflow-agenter indlæser den;
  - indbyggede søgeagenter (såsom Explore og Plan) og guideagenter gør ikke.
- **Skrevet eller læst:**
  - Ved en koldstart skrives filen til cachen. Det dækker en ny session eller agent, den første anmodning efter en komprimering og en udløbet cache. Med den ene times levetid koster en skrivning dobbelt inputprisen.
  - Ved hver anden anmodning læses den, til en lille brøkdel af inputprisen.
  - Hver anmodnings forbrug viser, hvilket.
- **Advisoren** læser den videresendte udskrift ucachet, så hver rådspørgning betaler for filen til advisormodellens inputpris.
- **Hvad der kommer tilbage:**
  - De emnefiler, en opgave læser, bliver i resten af den kontekst.
  - At læse dem kan tage ekstra runder, og hver ekstra runde genlæser hele konteksten.

**Uden historik** (et nyt projekt, eller en instruktionsfil kopieret fra et andet projekt) er der intet at afspille. Tjekket viser så:
- gevinsten pr. hændelse: en cachet anmodning, en koldstart, en ny agent, en advisorrådspørgning;
- generiske eksempelsessioner, mærket som eksempler.

Det siger også, at der endnu ikke findes nogen projektdata, og at et rigtigt overslag er værd at køre efter nogle få dages arbejde.

#### Eksempel: det første repositorium

Dette er en fremskrivning, ikke en måling. Den tager to dages arbejde på repositoriet før opdelingen ($497 til API-priser) og genberegner dem med filstørrelserne efter den.

| Emnefiler læst pr. kontekst | Nettobesparelse | Forbliver positiv, så længe læsningerne tilføjer færre end |
|---|---|---|
| ingen (den øvre grænse) | 6.0% | 12.8% flere runder |
| 2 | 5.0% | 10.7% flere runder |
| 4 | 4.0% | 8.6% flere runder |
| alle 13 | −0.2% | aldrig: den taber selv uden ekstra runder |

- **Den øvre grænse i tokens:**
  - 18% færre skrevet til cachen;
  - 6.5% færre læst fra den;
  - 6.8% mindre ucachet advisorinput.
- **Lange hovedsessioner vinder lidt.** Deres kontekst løber op i hundredtusinder af tokens, så 30 000 færre er en lille andel, og cacheaflæsninger er billige.
- **Koldstarter vinder mest:** nye agenter, headless-kørsler, en udløbet cache. I eksamens korte headless-kørsler kostede den nye opbygning 44% mindre pr. spørgsmål.
- **At læse hver emnefil taber.** Opdelingen betaler sig kun, når triggerne er præcise.
- **Nettoen afhænger af to ting, der endnu ikke er målt på rigtigt arbejde:**
  - hvor mange emnefiler en kontekst læser;
  - hvor mange runder det tilføjer.

  En senere måling på rigtige sessioner med den nye opbygning erstatter disse antagelser. Som hvert overslag her kører den kun, når du beder om det. En uge efter opdelingen skete det: [Eksempel 5](#eksempel-5-en-uges-rigtigt-arbejde-efter-opdelingen-november-2026).

### Hvad vi lærte (og hvad et værktøj skal gøre)

1. **Flyt ord for ord først, komprimér senere.** En flytning ord for ord kan bevises tabsfri af et script: 502 af 502 linjer i vores første opdeling. Omformulering kan ikke bevises på den måde, så den kommer som nummer to, med en ændringslog, efter at første fase er godkendt.
2. **Tag altid backup.** I vores første projekt var instruktionsfilerne git-ignorerede, så git ville ikke have gendannet dem.
3. **Giv opgørelsens bedømmere ét rubrik.**
   - Vores seks bedømmere, hver på sin egen skive, mærkede mellem 12% og 85% af lignende beskrivende tekst „must“, så tallene kunne ikke sammenlignes.
   - At bedømme alt igen i ét gennemløb, med ét rubrik og fælles eksempler, rettede det: 703 must, 4 should, 254 info.
4. **„0 uopnåelige“ beviser intet,** når kortet og filerne kommer fra den samme liste: hver fil er opnåelig pr. konstruktion. Kun adfærdstests viser, om en trigger udløser for en rigtig opgave.
5. **Tjek resuméslinjerne.** Kernens enlinjesresuméer er ny tekst. To af vores første syv var unøjagtige i forhold til kilden. De regler, de forkert gengav:
   - modelnavne og tegn oversættes ikke;
   - tre vejrtegn er den kendte undtagelse fra reglen om én celle.
6. **Navngiv en trigger efter emnet, ikke kun efter filer.**
   - Vores eksamen fandt to triggere, der nævnte filer, men ikke emnet. Et spørgsmål om at logge notifikationer åbnede aldrig notifikationsfilen, så modellen kendte ikke en regel, der forbyder netop den hook.
   - At udvide begge triggere rettede det.
   - For en tværgående regel, der er dyr at bryde, virkede et enlinjes „Always“-resumé i kernen, selv hvor emnefilen ikke blev åbnet.
7. **En enkelt score kan skjule et videnshul.**
   - På ét spørgsmål dumpede begge versioner mod den strenge nøgle. Men den gamle citerede den forbydende regel og påpegede konflikten, mens den nye slet ikke kendte reglen.
   - Bedøm to ting hver for sig: **kender** svaret reglen, og **overholder** det den.
   - Når opgaven er i konflikt med en regel, tæller det som rigtigt at påpege konflikten og spørge.
8. **Eksamen finder også afdrift mellem vidensbasen og koden.**
   - I vores eksamen åbnede den nye version en test og rapporterede, hvad den virkelig gør: den tester 7 bredder. Instruktionsfilen sagde „hver bredde fra 36 til 120“, og den gamle version gentog det.
   - Det lignede en regression. Det var en forkert regel, og vi rettede teksten.
   - Et værktøj skal rapportere sådanne tilfælde som en kategori for sig: vidensbasen og koden er uenige.
9. **Bedømmelse er støjende.** Det samme svar blev bedømt „bestået“ én gang og „delvist“ én gang, afhængigt af de svar, der blev bedømt ved siden af. Gentag hvert spørgsmål, mindst to gange pr. version, og tæl først en regression, når den er konsekvent.
10. **Køreren skal overholde rammen nøjagtigt.**
    - Vores første genkørsel talte tidligere kørslers omkostninger to gange og stoppede efter én kørsel. Vi rettede det.
    - At køre alle første forsøg før noget andet forsøg betyder, at et stop på grund af rammen stadig efterlader hvert spørgsmål besvaret én gang i begge versioner.
11. **Eksperimentér i en sandkasse.** Brug lokale kloner uden remote, ingen MCP-servere og skrivebeskyttede værktøjer, så ingen testsession kan pushe, poste eller skrive nogen steder.
12. **Subagenter kan ikke træde i stedet for friske sessioner.**
    - En subagent arbejder i forælderens mappe, får instruktionerne på samme måde som forælderen og arver dens indramning.
    - Kun en separat headless-session viser, hvordan en ny session opfører sig med en given vidensbase, og kun den rapporterer sine nøjagtige tokens og omkostninger.
13. **Vær ærlig om besparelsen.**
    - I hovedsamtalen læses instruktionsfilen fra cachen, hvilket koster en brøkdel af en cent pr. anmodning, så besparelsen dér er lille.
    - Den er større, hvor mange agenter starter, eller cachen bliver kold, og hver session får mere plads i sin kontekst.
    - Vi lover ikke en kvalitetsgevinst.
    - På et abonnement kan vi ikke sige, hvor meget langsommere grænserne bruges.
14. **Den store gevinst er opdelingen. Komprimering er en rettelse.**
    - I begge projekter, vi målte, skar opdelingen den altid indlæste tekst med 86% og 69%.
    - Omhyggelig komprimering gav 0.6% og 2.2%.
    - Dens værdi er korrekthed: forældet tekst, modsigelser og forkerte henvisninger forsvinder.
15. **Så arbejd i denne rækkefølge:**
    1. tjek;
    2. del op, når kernen er over sin størrelsesgrænse, og meget af den kun hører til ét emne;
    3. ryd så op, i hånden eller guidet.
16. **En kortrække betales for i hver session.** Giv den kun filen og dens trigger. I en af vores opdelinger kostede en beskrivelse i hver række 6 KB for syv rækker.
17. **Afspil ændringsloggen.** Et linjetjek overser en ændring, der løber over flere linjer. At anvende hver loggeført ændring på den gamle tekst skal give den nye tekst nøjagtigt.
18. **Opdelingen skadede ikke kvaliteten på rigtige kodningsopgaver.** I 22 rigtige opgaver og 44 korte spørgsmål på to projekter brød den delte version højst 0.25 flere regler pr. kørsel og missede aldrig en regel konsekvent. To af dens triggere udløste ikke for en opgave, de burde have dækket; vi strammede dem, og en genkørsel læste begge filer.
19. **Om opdelingen sparer penge, afhænger af, hvad en opgave læser tilbage.** Besparelsen er det, der forlader kernen; omkostningen er det, en opgave læser tilbage, plus en runde for hver fil, den læser. Hvor 136 KB forlod kernen, kostede rigtige opgaver 20% mindre. Hvor 35 KB forlod kernen, og to små filer af den blev læst i hver kørsel, kostede de 15% mere.
20. **Behold i kernen det, de fleste opgaver har brug for, og læg små filer, der læses sammen, i én.** En lille fil, som hver opgave læser, sparer intet: den ender i konteksten alligevel og koster en runde ovenpå.

### Eksempel 1: den første opdeling (dette repositorium, november 2026)

> Dette repositorium holder sine instruktionsfiler, sine emnefiler og optimeringens arbejdsmappe lokale (git-ignorerede), så de filer, der nævnes her, ligger ikke på GitHub. Det er usædvanligt: de fleste projekter deler deres vidensbase i repositoriet, og modens init gør det som standard.

Alle tal kommer fra ét repositorium, Claude Opus 5.5 med brugerens indstillinger, og API-priser. På et abonnement tæller det samme arbejde i stedet mod forbrugsgrænserne.

| | Før | Efter |
|---|---|---|
| Altid indlæst instruktionsfil | 91 340 bytes | 12 740 bytes (kerne) og 13 emnefiler på 3–11 KB |
| Prompttokens i en minimal headless-kørsel | 71 962 | 42 031 (**29 931 færre pr. indlæsning**) |
| Eksamensscore, efter rettelserne i lærdommene ovenfor | 0.96 | **1.00** |
| Eksamensomkostning pr. spørgsmål (middel) | $0.214 | **$0.12** (44% mindre), med 5.5 runder i stedet for 3.1 |

- **Prompttokentallet er et bruttoloft.** Det kommer fra én kørsel på hver side. Nettobesparelsen pr. indlæsning er omkring 29 900 tokens minus det, opgaven læser fra emnefilerne.
- **Claude Code skriver sin prompt-cache med den ene times levetid.** På Opus 5.5 koster det $8 pr. million tokens, dobbelt inputprisen. En kørsels omkostning svarede til det på øret. En koldstart koster derfor omkring $0.24 mindre med den mindre kerne.
- **Modellen læste den emnefil, et spørgsmål hørte til, i 74–76% af kørslerne.** Hvor den ikke gjorde, svarede den for det meste stadig rigtigt ud fra kernen eller koden.
- **Eksamens 60 spørgsmål er korte spørgsmål-og-svar-opgaver.** En lang arbejdssession kan vise et andet forhold.

**Hvad det kostede at finde ud af:**
- **Opgørelsen:** seks parallelle agenter, omkring 796 000 tokens i alt, mere end vores tidligere overslag for en hel kørsel.
- **At bedømme styrken igen i ét gennemløb:** omkring 164 000 tokens.
- **At skrive eksamen:** omkring 203 000 tokens.
- **De to målekørsler:** $0.62.
- **Eksamen:** omkring $45, når man tæller kørslerne, bedømmelsen, en røgtest og et fejlbehæftet genkørselsforsøg, vi kasserede.

**Engangsomkostningen ved opgørelsen og eksamen er reel.** Om optimeringen betaler sig selv, skal måles på rigtigt arbejde, ikke antages; en uge af det er målt i [Eksempel 5](#eksempel-5-en-uges-rigtigt-arbejde-efter-opdelingen-november-2026).

### Eksempel 2: at komprimere den samme vidensbase (november 2026)

To dage efter opdelingen var vidensbasen vokset til 115 KB. Vi kørte fase 2 på den, omhyggeligt, som [metoden](#metoden) beskriver, i en sandkassekopi: ét modelkald pr. fil, hver returnerede den nye tekst og dens ændringslog.

Hvad der kom ud af det:
- **44 ændringer:** 16 henvisninger nævner nu en fil, 14 gentagelser blev til en henvisning til den fil, der rummer reglen, 9 forældede passager og 5 ordrige.
  - En af de forældede passager var en ægte fejl i kernen: den talte stadig sprogene fra før, et blev tilføjet.
- **Kun 0.6% mindre** (654 bytes af 114 KB). Kernen blev slet ikke kortere. Gevinsten er kvalitet, ikke tokens.
- **Vidensbasetjekket havde forudsagt det.** Det tjek er nu skillen `forge-kb-check` (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md)). Dets dom over kernen var „ryd op manuelt“, ikke „del op“ eller „komprimér“.
- **28 af de 1 162 poster i opgørelsen fik rørt deres ordlyd.** Et uafhængigt gennemløb fandt 27 af dem i den nye tekst, omformuleret eller slået sammen. Den 28. var en sætning historie, fjernet med vilje og loggeført. Ingen regel blev svækket.
- **Vi sprang den fulde eksamen over.** Efter vores egen regel køres den kun på filer, der skrumper med mindst 10%, og ingen gjorde.
- **Omkostningen:** $7.90 (opgørelsen af det, der var tilføjet siden opdelingen, $1.45, komprimeringen $5.56, det uafhængige tjek $0.89).

**Hvad vi lærte:** at komprimere en frisk opdelt, i hånden vedligeholdt vidensbase giver lidt. Vi havde forventet, at det ville betale sig på en, der var vokset ukontrolleret i lang tid. På et andet, større projekt gjorde det det heller ikke (nedenfor).

### Eksempel 3: et andet, større projekt (november 2026)

Vi prøvede de samme trin på en kopi af et andet, større projekt. Det er et privat, så kun tal gives her; dets filer, opgørelser og rapporter bliver i sandkassen. Dets kerneinstruktionsfil var vokset til 50.8 KB, 3.3 gange standardstørrelsesgrænsen på 15 KB. Dets emnefiler rummede yderligere 1.56 MB.
- **Fase 1 på kernen** (en flytning ord for ord til nye emnefiler):
  - Opdelingskortet kom fra vidensbasetjekkets to kørsler, slået sammen og afgjort af ét modelkald. Et script flyttede så teksten.
  - **Kernen gik fra 50.8 KB til 15.5 KB (−69%).** Syv nye emnefiler tog resten, og et linjetjek fandt alle 368 linjer.
  - Tjekkets dom ændrede sig fra „del den yderligere op“ til „ryd op i den“.
- **En fejl undervejs.** I vores første forsøg kom kernen ud på 19.3 KB, fordi hver ny kortrække bar en lang beskrivelse: 6 KB for syv rækker. En kortrække betales for i hver session, så den bærer nu kun titlen og triggeren.
- **Fase 2, omhyggeligt, på én emnefil på 25 KB: kun 2.2% mindre.**
  - 7 ændringer: 3 gentagelser og 4 forældede passager. En af dem var en ægte modsigelse: en gammel regel mod en senere beslutning, som tjekket også havde rapporteret. Den senere beslutning blev stående, og ændringen blev loggeført.
  - Af filens 216 poster i opgørelsen fik 9 rørt deres ordlyd: 7 er der, og 2 blev fjernet med vilje.
- **Et bedre tjek.** Vores linjetjek markerede 3 linjer som uloggede. Kun enden af hver var ændret, og den loggeførte ændring løb over flere linjer. Så vi afspiller nu også loggen. Den gav den nye tekst nøjagtigt, her og for alle 14 filer i det første repositorium.
- **Omkostningen:** $4.73 (opdelingskortet $1.06, tjekket $0.45, fase 2 $3.22).

**Hvad begge projekter viser:**
- opdelingen gav den store gevinst: −69% af den altid indlæste tekst her, −86% i det første repositorium;
- omhyggelig komprimering gav lidt i tokens i begge (0.6% og 2.2%).

Lærdom 14 til 17 ovenfor kommer fra disse to projekter.

### Eksempel 4: adfærdstests på rigtige kodningsopgaver (november 2026)

Eksamen i Eksempel 1 stillede korte spørgsmål. Denne test gav begge opbygninger af den samme vidensbase rigtige kodningsopgaver: den samme commit, den samme prompt, Claude Opus 5.5 på høj effort, hver opgave to gange pr. opbygning, hver kørsel i en frisk headless-session i sit eget git-worktree.

- **De to opbygninger:**
  - **én fil:** kernen med hver emnefil føjet til ord for ord; et linjetjek beviste, at hver linje var der;
  - **delt:** kernen med dens kort og emnefilerne ved siden af.
- **Hvad vi målte:**
  - **Virker det:** projektets egne tjek (her typetjek, validering og 711+ tests; i det andet projekt dets build og tests).
  - **Fulgte den reglerne:** en liste med 8 til 12 regler pr. opgave, skrevet før kørslerne, bedømt af et blindt modelkald, der så forskellene under tilfældige bogstaver.
  - **Hvad det kostede,** og kørslens største kontekst.
  - **Hvilke emnefiler den læste.**
- **Dommens regel blev fastsat på forhånd.** Opdelingen „betaler sig“, hvis den bryder højst 0.5 flere regler pr. kørsel, aldrig misser en regel konsekvent (brudt i begge sine kørsler, mens versionen med én fil ikke brød den i nogen), virker lige så godt og ikke koster mere.

| | Dette repositorium | Det andet projekt |
|---|---|---|
| Kerne, én fil / delt | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Forlod kernen | 136 KB | 35 KB |
| Korte spørgsmål (omkostning) | −44% (eksamen, Eksempel 1) | −18%; hver opbygning gav 1 svagere svar af 22 |
| Rigtige opgaver | 3 opgaver × 2 opbygninger × 2 kørsler | 2 opgaver × 2 opbygninger × 2 kørsler |
| Rigtige opgaver, omkostning | **−20%** | **+15%** |
| Rigtige opgaver, største kontekst | −29% | +9% |
| Regler brudt pr. kørsel, delt minus én fil | +0.17 | +0.25 |
| Konsekvente misser | ingen | ingen |
| Virker | alle 12 kørsler bestod hvert tjek | hver kørsel bedømt „god“ |
| **Dom** | **betaler sig** | **betaler sig ikke, alene på omkostning** |

**Hvorfor omkostningen vendte:**
- I dette repositorium læste en opgave 4 eller 5 emnefiler, 27–46 KB, langt mindre end de 136 KB, opdelingen havde taget ud af kernen.
- I det andet projekt var kun 35 KB forladt kernen. En backend-opgave læste 6 eller 7 filer tilbage, én ad gangen, og brugte 12 til 22 runder mere. Hver runde læser den cachede kontekst igen: 1.35 millioner cachede tokens i stedet for 1.0 million.
- To små regelfiler, omkring 3 KB hver, blev læst i alle fire delte kørsler, backend som frontend. I praksis har hver opgave brug for dem; i kernen ville de have kostet mindre.
- På korte spørgsmål var den delte billigere i begge projekter, fordi der er få runder, og hvert kald bærer den mindre kerne.

**To triggere missede, så rettet.** I dette repositorium blev to emnefiler ikke læst i nogen af de to kørsler af den opgave, de hørte til: den ene opgave ændrede en eksisterende hook uden at tilføje en, den anden ændrede en række, som panelets andet udseende også tegner. Ingen af dem gav flere brudte regler end versionen med én fil. Vi udvidede begge triggere til at nævne disse tilfælde, og en genkørsel af begge opgaver læste begge filer ($4.10).

**Fejl i målingen:**
- **Bedømmeren klippede lange forskelle.** Én opgaves forskelle var omkring 140 KB, fordi et sprogs ord står på én lang linje, og vores bedømmer klippede sit input ved 60 KB. Først blev hver kørsel af den opgave bedømt med 5 brudte regler, fordi forskellen „ikke viste“ arbejdet. Køreren parrer nu en lang ændret linje med dens gamle version via nøgle og viser kun de poster, der ændrede sig (omkring 31 KB, intet klippet). Den opgave blev bedømt igen.
- **Et maskintjek var for strengt.** Det forventede en ændret sprogfil. En kørsel genbrugte i stedet et eksisterende ord, hvilket den blinde bedømmer med rette accepterede.
- **En prøvekørsels resultat lå i den rigtige resultatmappe,** så den rigtige runde ville have sprunget det spørgsmål over. Prøvekørsler skriver nu til deres egen mappe.
- **En procesfejl, ikke et vidensgab:** i genkørslen kørte én kørsel ikke typetjekket efter sin sidste redigering og efterlod en typefejl i sin egen nye test. Reglen, den brød, står i kernen, i begge opbygninger.

**Omkostningen:** omkring $65 til API-priser: de rigtige opgaver og deres bedømmelse $26.0 her og $19.6 i det andet projekt, de korte spørgsmål $13.7, triggergenkørslen $4.10 og forberedelsen omkring $1.6.

**Hvad det betyder for et værktøj:** at dele op er sikkert for kvaliteten, men dets besparelse skal anslås før opdelingen. Overslaget vejer det, der forlader kernen, mod det, projektets opgaver ville læse tilbage. En del, som de fleste opgaver har brug for, bliver i kernen, og små dele, der læses sammen, går i én fil.

### Eksempel 5: en uges rigtigt arbejde efter opdelingen (november 2026)

Fremskrivningen under [At anslå besparelsen](#at-anslå-besparelsen) måtte antage, hvor mange emnefiler en kontekst læser, og hvor mange runder det tilføjer. En uge efter opdelingen i [Eksempel 1](#eksempel-1-den-første-opdeling-dette-repositorium-november-2026) afspillede vi ugens rigtige arbejde i dette repositorium igen ud fra dets lokale udskrifter, uden et modelkald. Hver modeliteration tæller, som den kørte, med kernen og de emnefiler, der var læst indtil da, i sin kontekst. Over for den står kernen som én fil, der bærer hver emnefil i hver iteration, til den pris, den iteration betalte for sin prompt.

| | En uges rigtigt arbejde (2026-11-22 til 2026-11-29) |
|---|---|
| Kontekster, der bærer vidensbasen | 125: 34 hovedsessioner mellem komprimeringer, 82 subagenter, 9 workflow-agenter |
| Modeliterationer | 5 339 |
| Deres faktiske omkostning, til API-priser | $603.74, og $22.78 for advisoren |
| Iterationer, der skrev prompten til cachen | 6.7% (3.4% i de to dage, fremskrivningen afspillede) |
| Emnefiler læst af en hovedsession | 2.5 i gennemsnit, 1 i medianen; ingen i halvdelen af dem |
| Emnefiler læst af en subagent | højst 1; ingen i 34 af 91 |
| Runder, der kun læste emnefiler | 29, 0.5% af iterationerne, $3.20 |
| **Opdelingens nettobesparelse** | **$122.61, 20.3% af den faktiske omkostning** (32.6% som øvre grænse, med hver emnefil i dagens størrelse) |

- **Tre til fem gange fremskrivningen,** som gav 4–6%. Forskellen er koldstarterne: nye subagenter og en cache, der udløb under en lang pause, skrev hele prompten til cachen dobbelt så ofte som i de to dage, fremskrivningen afspillede. En skrivning koster 25–40 gange så meget som en læsning for de samme tokens.
- **Læsningerne forblev få.** Halvdelen af hovedsessionerne læste ingen emnefil, og de runder, der kun læste én, var 0.5% af arbejdet. Ingen af de to risici, fremskrivningen nævnte, opstod i en hel uge.
- **Andelen flytter sig med arbejdet.** Efter seks dage var den 23.8%. Den sidste dags lange hovedsamtale, med flere hundredtusinde tokens kontekst, bar vidensbasen som en lille del af sin prompt, og fjorten oversættelsesagenter læste hver én emnefil.
- **Begrænsningerne:** emnefilerne voksede i løbet af ugen, og deres størrelse på hvert tidspunkt er anslået på en ret linje mellem tre målte punkter; ugen var ikke gennemsnitlig (mange subagenter, live-tjek, oversættelser); og målingen gælder omkostningen, ikke kvaliteten, som Eksempel 4 målte.

### Optimererens balance

Skillen `forge-kb-optimize` (0.2.0) bygger lærdommen fra Eksempel 4 ind. Før den foreslår en opdeling, anslår den balancen for én session i projektet:
- **Stikprøven:** projektets nyeste 30 anmodninger, fra dets lokale udskrifter. Modellen siger, hvilke af de planlagte filer hver opgave ville læse; en opgave, hvis tekst intet siger om dens emne, udelades. Uden registreret arbejde skriver modellen selv 15 typiske opgaver.
- **Gevinsten:** hver flyttet fil sparer sine tokens ved hver anmodning i en session, der ikke læser den.
- **Omkostningen:** en session, der læser den, betaler **4 ekstra runder**, hver genlæser sessionens kontekst; og hver ny fils kortrække indlæses i hver session.
- **Reglerne:** en fil, som halvdelen af opgaverne ville læse, bliver i kernen; små filer, der læses sammen, bliver til én.
- **Dommen:** en opdeling foreslås fra en nettobesparelse på 10% af det, kernen koster en session.

**Kalibreringen, gratis, på Eksempel 4's kørsler.** Hver kørsel talte som én opgave i stikprøven, med de filer, den virkelig læste:

| Ekstra runder pr. læsning | Dette repositorium | Det andet projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: del op** | **−4.7%: behold** |
| 6 | +52% | −26% |

- 4 er det mindste hele tal, der giver begge projekter deres målte fortegn. Selve kørslerne brugte 1.8 og 2.9 ekstra runder pr. læsning.
- Med reglerne anvendt beholdt det andet projekt sine to altid læste regelfiler i kernen og foreslog ingen opdeling. Dette repositoriums tre kodningsopgaver ændrede alle panelet, så tre emnefiler blev læst i hver kørsel, og reglerne ville have beholdt dem i kernen.
- **En stikprøve af rigtigt arbejde betyder noget.** I dette repositoriums egne registrerede sessioner (24 af dem) blev ingen emnefil læst af mere end 21% af sessionerne. Tre opgaver, der alle rører det samme område, er en dårlig stikprøve.

**Valideringen** (headless-kørsler, $3.23):

| Tilfælde | Resultat |
|---|---|
| Dette repositoriums gamle kerne i én fil (91 KB) | „del den op“, +49.6%: kernen 89.5 → 10.3 KB, 8 nye filer; skrivningen flyttede 509 af 509 linjer ord for ord |
| Det andet projekts oprindelige kerne (50.8 KB) | „lad den være, som den er“, +6.2%: de regler, hver opgave har brug for, blev i kernen; rådet er at hæve størrelsesgrænsen |
| En lille, ryddelig vidensbase (2.9 KB) | intet at dele; den fulde gennemgang fandt intet at rette |
| Dette repositoriums delte vidensbase | oprydningen rettede tjekkets 4 forældede henvisninger med 2 ændringer; loggen blev afspillet nøjagtigt |

Fire små fejl, kørslerne viste, blev rettet: et script startet gennem det forkerte shell-værktøj, en subagent, der prøvede en shell-kommando i stedet for at læse, en uklar besked ved en tom liste af ændringer og en liste, der viste de første 80 tegn af en lang linje, så en ændring midt i den ikke viste sig.

**Emnefiler over deres størrelsesgrænse (0.2.1).** På det andet projekt var kernen i orden efter opdelingen, men dets emnefiler var vokset til 1.7 MB, 14 af dem over deres størrelsesgrænse på 25 KB, og ingen knap rørte dem. Optimereren deler nu også dem op, ét niveau og efter afsnit, sådan som en session først havde gjort i hånden på brugerens anmodning. Hvad projektet, og dets validering og live-tjek på en kopi taget før den manuelle opdeling, viste:
- **Kernens plads betyder noget.** På kopien beholdt den første plan hver flytning fra den manuelle opdeling og gik meget længere: 62 nye filer, hvis sætninger i kortet ville have bragt kernen over dens størrelsesgrænse. Fire af dens punkter blev skrevet. Efter at den fik at vide, hvor meget plads kernen har, foreslog den næste plan 7 nye filer: kernen voksede fra 19.1 til 19.6 KB, inden for sin grænse på 20 KB. Af 13 filer over grænsen delte den 5 op og beholdt 8 hele, hver med sin begrundelse (ét afsnit uden underafsnit, eller læst af ingen registreret session).
- **En emnefils opdeling giver lidt i tokens.** En emnefil betales kun for, når en opgave læser den. Hver af de 5 opdelinger blev anslået som et lille tab, mellem 8k og 128k tokens pr. session ($0.00–0.03), og blev foreslået alene for størrelsesgrænsens skyld. Størrelsesgrænsen har stadig en grund: Claude Codes Read-værktøj returnerer omkring 25k tokens ad gangen, så en større fil læses aldrig hel.
- **Tjekket kørte i ring.** På projektet talte det, efter den manuelle opdeling, 67 gentagelser: 42 var overskrifter, som en opdeling med vilje lader stå, 4 var de nye filers indledende linjer, 1 var et flyttet afsnits henvisning, 19 var poster af samme form, som oprydningen allerede havde beholdt to gange, og 1 var en ægte gentagelse, der blev beholdt med vilje. Tjekket udelader nu overskrifter og indledende linjer, og et fund, som oprydningen beholder, registreres og udelades af dommen, indtil dets tekst ændres. På kopien faldt dommen, efter rettelserne, til ro efter én oprydning.
- **Én runde, ikke to.** Den første live-plan efterlod 5 filer over grænsen efter sin opdeling, så det næste tjek bad om endnu en plan. En opdeling, der efterlader en fil over grænsen, skal nu enten dele videre eller sige, hvorfor den fil forbliver hel, og en opdeling, som personen udelader, registreres som beholdt hel.
- **Omkostningen:** valideringen på en kopi, $11.21 i headless-kørsler; live-tjekket, omkring $5.

### Grænser for dette eksperiment

- **Én model.** Eksamen stillede korte spørgsmål; adfærdstesten (Eksempel 4) gav rigtige kodningsopgaver, men kun 2 eller 3 opgaver pr. projekt, hver kørt to gange pr. opbygning.
- **Eksamen kørte kun på det første repositorium.** Det andet projekt blev tjekket af maskine og af et uafhængigt modelgennemløb og deltog i adfærdstesten.
- **Fase 2 er kørt** omhyggeligt, på det første repositoriums delte vidensbase og på én emnefil i det andet projekt.
- **Besparelsesoverslaget er en fremskrivning af tidligere arbejde,** ikke en måling af arbejde udført med den nye opbygning.
- **Bedømmeren er selv en model.**
- **Optimererens balance er kalibreret på to projekter** og en håndfuld kørsler. Efter en opdeling måler tjekkets afsnit „Topic file reads“ de virkelige læsninger.
- **Næste:** rigtige arbejdssessioner med den nye opbygning, målt ud fra de lokale udskrifter.

### Hvor dataene går hen

- **Alt kører på din maskine,** gennem din egen Claude Code. Modelkaldene er dem, Claude Code foretager for dig; moden sender intet andre steder hen.
- **Besparelsesoverslaget** læser kun Claude Codes lokale udskrifter af projektet og foretager intet modelkald.
- **Backuppene, opgørelserne, rapporterne, overslagene og eksamensresultaterne** bliver i projektet (`AI/.kb/`).
- **Intet committes eller pushes** af proceduren.
- **Det samme gælder modens skills** (se [PRIVACY.md](../PRIVACY.md)).

## Tokendiæt

### Problemet

Hver anmodning bærer sessionens værktøjer, ikke kun samtalen: de indbyggede værktøjers beskrivelser, en linje for hvert værktøj, der kan indlæses efter behov (de fleste MCP-serveres værktøjer), MCP-serverernes instruktioner, skillsenes liste, de brugerdefinerede agenter. Prompt-cachen gør det billigt efter den første anmodning, ikke gratis: det læses fra cachen ved hver anmodning, skrives igen, hver gang en session eller en agent starter, eller cachen udløber, og hver subagent bærer sin egen kopi. I et givet projekt bliver meget af det aldrig brugt.

### Hvad vi målte først

Claude Codes lokale udskrifter registrerer, ved siden af samtalen, formen på hver anmodning: dens systemblokke, dens fulde værktøjsliste og de lister, den vedhæfter. Så hvad et projekt bærer, og hvad det bruger, kan måles gratis, uden en anmodning til API'et.

I det repositorium, vi målte (30 interaktive sessioner over ti dage, omkring 12 900 anmodninger), bar den nyeste anmodning:

| Hvad hver anmodning bærer | Størrelse | Aldrig brugt i de sessioner |
|---|---|---|
| Værktøjernes skemaer (21) | ~24.2k tokens | 4 indbyggede værktøjer, ~3.6k tokens |
| Listen over værktøjer indlæst efter behov (366 navne) | ~3.9k tokens | 15 hele MCP-servere, omkring 110 værktøjer, ~1.2k tokens |
| MCP-serverernes instruktioner (5) | ~2.2k tokens | alle |
| Skillsenes liste (47) | ~6.1k tokens | 42 af dem |
| De brugerdefinerede agenters liste (7) | ~1.1k tokens | de fleste af dem |

Omkring 4.8k tokens pr. anmodning kunne udelades sikkert (de ubrugte indbyggede værktøjer og de ubrugte serveres linjer), omkring 7k med serverernes instruktioner. Ved omkring 9 000 anmodninger om ugen og cachens læsepris for den brugte model er det omkring $9–13 om ugen, plus en cacheskrivning pr. session. Det er en nedre grænse: subagenter bærer de samme værktøjer.

De samme udskrifter viser, hvor ofte en agent satte sig fast: på tværs af 142 interaktive sessioner i 24 projekter på den samme maskine hævede en genafspilning af vores løkkeregel **0.28 „ser ud til at sidde fast“-vinduer pr. 10 sessioner**. Af de fire var tre ægte (den samme MCP-timeout fire eller fem gange), en et grænsetilfælde. Og den fandt næsten ingen miljøfakta, der var værd at lære (et program, der mangler, og den form, der virker): ikke ét blev bekræftet i tre sessioner. Stikprøven er én omhyggelig persons arbejde, mest på en stor model; andre kan se mere af begge dele.

Så før vi byggede, fastsatte vi beslutningstal: løkketegnet ville kun få en lyd og en notifikation over ét fastlåst vindue pr. 10 sessioner, og miljøfakta ville kun blive bygget, hvis de dannede sig i en tredjedel af projekterne med fem sessioner eller flere. Ingen af delene skete: kun løkketegnets tæller blev bygget, og fakta venter.

### Hvad det gør ved cachen at udelade et værktøj

Vi tjekkede med headless-kørsler på en lille model, omkring $0.04 i alt:

- **En mod kan tage et værktøj ud af sessionen** (dens `tool.list`-hook): den næste anmodning bærer 3 skemaer færre, eller for en MCP-server dens værktøjers linjer i listen efter behov (92 navne i stedet for 111). Serverens instruktioner bliver: de kan kun måles.
- **En kørende samtale beholder de værktøjer, den allerede har erklæret,** til sin næste komprimering, og dens cache holder. Værktøjer, der kun var på listen, forlader listen ved næste runde, med en kort note føjet til samtalen, ikke en omskrivning.
- **En genoptaget samtale omskriver heller ikke sin cache.**
- **Én linje i listen efter behov koster 10–11 tokens** (40–45 tegn).

Så værktøjerne udelades kun ved et tryk, og siden siger, at ændringen gælder fra næste session eller komprimering.

### Hvornår et værktøj foreslås

Et værktøj foreslås kun, når mindst 10 interaktive sessioner over mindst 14 dage er gået uden det, siden dets sidste brug; et sjældent værktøj, der er dyrt at undvære, kræver tre gange så meget. Arbejdsfladen, personens egne værktøjer og nettet foreslås aldrig.

**En lærdom ved at bygge det:** målingen beholder de nyeste 30 sessioner, og et travlt projekt fylder 30 sessioner på omkring en uge (ti dage i vores repositorium, otte i et andet). Så „14 dage“ kunne aldrig opfyldes, og intet ville nogensinde være blevet foreslået. Den fulde historik er for stor til at blive læst igen og igen (flere hundrede megabyte til nogle få gigabyte udskrifter pr. projekt). Rettelsen beholder i stedet en lille hovedbog: hver læst session, efter dens dag, og hvert værktøjs sidste brugsdag, i 60 dage. Den fyldes af den samme trinvise læsning og lader beviserne række over flere dage end vinduet. På en frisk installation kommer det første forslag, når to ugers historik er samlet.

**Hvad vi så live:**

- Målingen læste 362 MB udskrifter på omkring to sekunder; den næste læsning, uden noget nyt, var øjeblikkelig.
- Et udeladt værktøj forsvandt fra en ny sessions værktøjsliste: motorens log sagde `6 removed`, og kontekstopdelingens antal MCP-værktøjer faldt med det udeladte servers fem værktøjer.
- Et skift virker med det samme: med værktøjer udeladt beder en mods start eller genindlæsning motoren om sessionens værktøjer igen; antallet gik frem og tilbage mellem de to tal, mens der blev skiftet.
- To af motorens adfærd formede koden: motoren beder om værktøjslisten højst én gang pr. runde, så et værktøj, der gives tilbage lige efter at være udeladt, vender først tilbage ved næste runde; og en mods egen læsning af værktøjslisten springer modens egen hook over, så målingen udelader det udeladte fra sin egen optegnelse.

### Regelbelæg til vidensbasen

Vidensbasens læring kan nu give en regel om en kommando eller miljøet en detektor: mønstre på shell-kommandoerne og deres output for, hvornår reglen betyder noget, hvornår den holdt, og hvornår den ikke gjorde. Læringens script tager kun en detektor, hvor den holdt i mindst to af projektets sessioner, og tjekket tæller hver i de nyeste 30 interaktive sessioner (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.da.md#regelbelæg)).

En betalt validering på et lille projekt med en fælde ($0.76 i alt, november 2026): to sessioner på en lille model kørte testene med en kommando, der fejler dér, og fandt den form, der virker; læringen, på en stor model, skrev posten med dens belæg og en detektor, og scriptet tog den på fire sessioner. Skillens første formulering gjorde detektorens „contradicted“-mønster til selve den fejl, der lærte reglen, hvilket bekræfter den; formuleringen blev rettet, og en genkørsel gav en korrekt detektor. Da sessionerne ikke mødte nogen fælde, skrev læringen intet, som dens barre siger.

### Hvad den ikke gør

Den kalder ingen model, ændrer intet uden et tryk, rører aldrig en kørende samtales værktøjer, skriver ingen fil for dem og stopper aldrig en agent. Hvad den læser og gemmer, står i [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Komprimering ved en tærskel

### Problemet

Hver anmodning læser hele samtalen fra prompt-cachen. Pr. token er det billigt, men det betales igen ved hver anmodning, så en lang samtale koster mere for hver runde. En komprimering erstatter samtalen med et resumé, og hver anmodning efter den bærer mindre. Claude Code komprimerer kun selv nær vinduets grænse (ved 93–97% i vores udskrifter) eller efter omkring en times inaktivitet. På et vindue på 1M kan en samtale bære flere hundredtusinde tokens længe før det.

En komprimering har også sin pris: et resumékald, en ny bund skrevet til cachen, en ventetid (83 sekunder i medianen) og detaljer, der går tabt, så Claude måske læser filer igen. Spørgsmålet var, om det betaler sig at komprimere tidligere, og fra hvilket punkt.

### Hvad vi målte først

Claude Codes lokale udskrifter registrerer hver anmodnings forbrug og hver komprimering med tokens før og efter den. Så reglen kunne genafspilles gratis, før noget blev bygget:

- **Genafspilningen:** hver hovedsamtale, anmodning for anmodning, med reglen tjekket ved hver rundes slut. Claude Codes egne komprimeringer bliver, hvor de var, som rigtige nulstillinger.
- **En indsat komprimerings pris:** at læse konteksten til cachens læsepris, et resumé på størrelse med de rigtige komprimeringers median (25k tokens) til outputprisen, og at skrive den nye bund til cachen.
- **Bunden**, det en anmodning bærer lige efter en komprimering (mest værktøjerne og instruktionerne): medianen af de bunde, der er set efter rigtige komprimeringer, mindst sessionens mindste anmodning plus resuméet. Det er det forsigtige valg; at tælle kun det sidste ændrede resultatet med mindre end ét procentpoint.
- **Besparelsen:** hver senere anmodning betaler ikke for de tokens, komprimeringen tog ud, til den pris, den faktisk betalte for dem (cachelæsning, cacheskrivning eller input), og advisorens kald det samme, op til deres eget input.

**Det repositorium, vi målte** (60 dage: 29 hovedsamtaler, 6 362 anmodninger, $961 til API-priser med advisoren; 26 rigtige komprimeringer):

| Tærskel | Nye komprimeringer | Deres pris | Besparelse (anmodninger + advisor) | **Netto** | Andel af omkostningen | Tilføjet ventetid |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Alle projekter på den samme maskine** (131 hovedsamtaler, 80 af dem på et vindue på 1M, 78 778 anmodninger, $11 811 til API-priser; 252 rigtige komprimeringer, 231 af dem Claude Codes egne), med en spærre på 200k tokens:

| Tærskel | Nye komprimeringer | **Netto** | Andel af omkostningen | Tilføjet ventetid |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Vi fastsatte beslutningstallet før genafspilningen: funktionen ville kun blive bygget, hvis en tærskel mellem 30% og 60% sparede mere end 10% af hovedsamtalernes omkostning. Det gjorde de alle. Under 40% vokser besparelsen knap nok, mens komprimeringerne og ventetiden gør; 50% forbliver standarden.

**Hvad genafspilningen ikke ser:** de filer, der læses igen efter en komprimering, de detaljer, der går tabt, og svarenes kvalitet. Heller ikke ventetiden på subagenter i arbejde, som kun sænker antallet af komprimeringer. Så tallene er en øvre grænse for pengene og siger intet om kvaliteten. Derfor kom panelet først med et tip som standard (0.2.0); siden 0.2.1 komprimerer det selv som standard, og én kontakt bringer tippet tilbage.

### Reglen

- **Tærsklen:** en andel af kontekstvinduet, 50% som standard, fra 20% til 90% i trin på 5, eller fra.
- **Spærren:** konteksten skal også være vokset 200k tokens over den seneste bund. Bunden i genafspilningen var 67–139k tokens, 7–14% af et vindue på 1M, men 35–70% af et på 200k, så uden spærren ville en lav tærskel komprimere et vindue på 200k efter hver runde. Med den kvalificerer et vindue på 200k sig næsten aldrig, og dér er Claude Codes egen komprimering nok. På et vindue på 1M betyder spærren sjældent noget over 30%.
- **Aldrig over 90%:** dér kommer Claude Codes egen komprimering først.
- **Kun ved en rundes slut, målt:** ikke mens en subagent eller en workflow-kørsel arbejder (dens resultat ville komme ind i en samtale, der allerede er opsummeret), ikke mens en komprimering venter eller kører, og ikke inden for 10 minutter efter den seneste.
- **Som standard af sig selv (siden 0.2.1):** moden kører selv `/compact`, uden lyd eller toast. Med den automatiske kontakt slået fra et tip: headerens `▾` pulserer, kontekstens side siger, hvad det sparer en anmodning at komprimere nu (tokens over bunden til cachens læsepris), og en lyd og en toast kommer én gang pr. cyklus.
- **To profiler:** de globale indstillinger eller sessionens egne, som gælder som standard siden 0.2.1. En session beholder en kopi af begge ved sin start, så en ændring foretaget i en anden session kun når nye sessioner, og et `/resume` fortsætter med det, sessionen havde.

### Hvad live-tjekket viste

Et live-tjek på et vindue på 1M kostede omkring $4.70 i alt, det meste for at fylde konteksten:

- **En ny session** startede på 77.8k tokens (8%), så dens bund var 77.8k, og intet tip kunne komme under omkring 28% (bund + 200k), uanset tærsklen.
- **At fylde konteksten** ved at læse tre store kildefiler bragte den op på 452k tokens for $3.42. Vi havde anslået omkring 220k tokens og $2–2.50: fillæseren nummererer hver linje, og oversættelsesfilernes tekst er tokentæt, så det blev 374k.
- **Tippet** kom ved slutningen af den næste runde, ved 45% med en tærskel på 40%: en toast om, at det sparede omkring $0.07 pr. anmodning at komprimere (374k tokens over bunden til $0.20 pr. million), lyden, det pulserende `▾` og den gule linje på siden. Runden efter gentog hverken toasten eller lyden.
- **Den automatiske komprimering** kørte ved den næste rundes slut, da kontakten var slået til: 452 567 tokens ned til 17 005 på 48 sekunder, for omkring $0.41. Den næste anmodning målte den nye bund, 78.1k.

Fire ting, det lærte os, hver rettet før udgivelsen:

- **Moden beslutter kun ved en rundes slut**, hvor en frisk måling kommer ind, og Claude er inaktiv. At slå den automatiske tilstand til gjorde intet, før det næste svar sluttede, hvilket lignede en fejl. Sidens række `Næste` siger nu, hvad der kommer, når konteksten er forbi punktet (`ved rundens slut: komprimering`, `ved rundens slut: tip` eller `nået`, når tippet er kommet), ikke kun hvor punktet ligger.
- **Mellem en komprimering og den næste anmodning** er der endnu ingen bund. Siden sagde `ingen endnu`, hvilket læstes som en fejl; nu siger den `måles ved næste forespørgsel`.
- **Kontekstens `~`** (et overslag, indtil en anmodning måler den) forsvandt, da kontekstens række flyttede til siden, så siden viste overslaget som en måling; den er tilbage.
- **Tippets lyd** fulgte den globale indstilling i stedet for den gældende profil, så en sessions egen profil ikke kunne gøre den tavs; nu følger den profilen, som toasten gjorde.

### Hvad den ikke gør

Den læser ingen fil og foretager intet netværkskald. Uden den automatiske kontakt kører den intet: komprimeringen er din at bekræfte. Med den kører den `/compact`, som var det skrevet, kun ved en rundes slut og aldrig, mens en agent arbejder.

## Delegeringshints: model og effort til delopgaver

> **Forskning, afsluttet.** Intet er bygget. Tre trin af planen nedenfor er kørt: bærertesten ([Hvad bærertesten viste](#hvad-bærertesten-viste)), stigen af model og effort ([Hvad stigen viste](#hvad-stigen-viste)) og A/B-testen på realistiske opgaver ([Hvad A/B-testen viste](#hvad-ab-testen-viste)). A/B-testen fandt ingen besparelse, så det sidste trin kører ikke.

### Ideen

Når en anmodning kan deles, kunne modellen give dele af den videre til subagenter og give hver del en model og et effort-niveau, der passer til den. En søgning gennem filer eller en database behøver ikke den mest kapable model på dens højeste effort.

Hintet ville nå modellen på en af tre måder (se nedenfor):
- med anmodningen, som en kort note, moden tilføjer;
- i projektets instruktioner;
- eller moden anvender det selv, efter slags agent.

Dette er det slanke modstykke til en „alt parallelt“-tilstand:
- det gælder kun, når det giver mening at dele;
- det bruger få agenter;
- hver agent får den billigste indstilling, der stadig klarer sin del godt.

### Hvor pengene går hen

Tallene kommer fra dette repositoriums lokale Claude Code-logs, til API-priser, før nogen ændring:
- **Omkring 80% af omkostningen var hovedsamtalen,** og omkring 20% subagenterne.
- **Mere end halvdelen af al omkostning var genlæsning af konteksten fra prompt-cachen.** At skrive til cachen var omkring en fjerdedel. Alt output, tænkning medregnet, var omkring en femtedel.
- **Subagenternes tænkning var omkring 4% af omkostningen.**
- **Modellen valgte aldrig selv en model eller en effort til en subagent.** Hver subagent arvede hovedmodellen og sessionens effort.

Hvad det betyder for de mulige gevinster:
- **At sænke subagenternes effort har et lille loft alene.** Det har et større kun, hvis det også skærer i runder og læsning, og det ved vi ikke endnu.
- **En billigere model til søge- og forskningssubagenter har et større loft.** En lille models tokens koster en brøkdel af en stors.
- **Delegering, der holder hovedkonteksten lille, sigter mod den største blok,** men det er en hypotese, ikke et fund. Delegering koster også noget: hver subagent starter koldt, med systemprompten og projektinstruktionerne.

### Tre måder at bære hintet på

1. **En linje i projektets instruktionsfil.**
   - Claude Codes værktøjsinstruktioner lader kun modellen sætte en subagents effort, når brugeren, projektinstruktionerne eller en skill beder om det, så dette er en accepteret kilde.
   - Andre værktøjer, der læser `AGENTS.md`, ser den også.
2. **En kort note, moden hæfter på en prompt, et menneske skrev.** Den hæftes aldrig på motorens egne beskeder, og den bliver i samtalen, så dens egen omkostning også måles.
3. **Routing af moden selv, efter agenttype, uden prompt:** for eksempel søgeagenter på en mindre model. Det afhænger ikke af modellens vurdering.

En workflow startes kun, når brugeren selv beder om en med egne ord. Et hint kan højst få modellen til at tilbyde en.

### Hvad vi vil måle

**Hypoteser:**
- Søgeopgaver på en mindre model eller på lavere effort besvares lige så korrekt, til en meget lavere samlet omkostning.
- De tre bærere adskiller sig i, hvor ofte modellen sætter en model eller en effort, hvor den bør, og lader dem være, hvor den ikke bør.
- Med hintet delegerer modellen opgaver, der egner sig til deling, og ikke de andre, uden at hæve den samlede omkostning.
- Delegering får hovedkonteksten til at vokse langsommere.
- Kvaliteten falder ikke.

**Trin:**
1. **En bærertest** (færdig, se nedenfor): sætter modellen en model eller en effort, med hver bærer? Dette trin kræver ingen bedømmelse.
   - Den sammenligner også et hint på hver prompt med et hint én gang pr. session.
   - Den tjekker, om en på forhånd givet tilladelse i panelet er nok til at starte en workflow.
2. **Komprimeringens virkning** (droppet efter trin 1): følger modellen stadig et hint, efter at samtalen er komprimeret? Hvis ikke, kunne moden gentage hintet efter en komprimering.
3. **En stige af model og effort** (færdig, se nedenfor):
   - flere modeller og effort-niveauer mod en baseline på søgeopgaver;
   - hovedsamtalens effort på simple opgaver.
4. **En A/B-test på realistiske opgaver** (færdig, se nedenfor): egnet til deling og ikke, med og uden hintet.
5. **Rigtigt arbejde** med indstillingen slået til (droppet efter trin 4: der er ingen indstilling).

**Regler for hvert trin:**
- Den samlede omkostning pr. opgave tæller (runder og læsning medregnet), ikke tænketokens alene.
- Korrekthed bedømmes blindt, og hvert tilfælde køres to gange.
- Hvert trin har en stopregel, og dets ramme godkendes, før det kører.
- Testene kører i en sandkassekopi uden remote og uden MCP-servere.

Intet udgives, medmindre målingerne viser en gevinst uden tab af kvalitet. Hvis det udgives, er det en indstilling, slået fra som standard. En visning af omkostning pr. model er ikke en del af det.

### Hvad bærertesten viste

**Hvordan den kørte.**
- I en kopi af dette repositorium uden remote og uden MCP-servere, gennem Claude Codes kommandolinje (`claude -p`), på den største model på dens høje effort-indstilling, med skrivebeskyttede værktøjer.
- Hintet var ét kort afsnit: del uafhængige opslag på tværs af flere filer ud til subagenter; ren søgning og læsning på den lille model på lav effort; at bedømme eller ændre kode på mellemmodellen på medium effort; den store model til svær ræsonnering; gør selv en opgave, der ikke kan deles.
- Fire opsætninger:
  - intet hint;
  - hintet som en linje i projektets instruktionsfil;
  - hintet hæftet på hver prompt, et menneske skrev;
  - hintet hæftet én gang pr. session.
- To slags opgaver:
  - små i sessioner med seks prompts: tre søgninger på tværs af filer, tre spørgsmål om én fil;
  - tre store opgaver, der deler sig godt efter fil, hver i en session for sig, med og uden hintet, to gange. De var at liste hver eksporteret funktion i kildemappen, at kortlægge, hvad hver testfil dækker, og at tjekke 21 oversættelsesfiler for manglende nøgler.
- En på forhånd givet tilladelse til at starte en workflow blev prøvet på oversættelsesopgaven.
- **34 kald, $12.73 til API-priser.**

| Opsætning | Kald | Kald, der delegerede | Subagenter | Model og effort sat | Omkostning |
|---|---|---|---|---|---|
| små opgaver, alle fire opsætninger | 20 | 0 | 0 | – | $4.00 |
| store opgaver, intet hint | 6 | 0 | 0 | – | $3.39 |
| store opgaver, hint på hver prompt | 6 | 2 | 9 | 9 af 9 | $3.15 |
| oversættelsesopgave, workflow tilladt på forhånd | 2 | 2 | 2 | 2 af 2 | $2.20 |

**Hvad vi fandt.**
- **Når modellen delegerede, fulgte den altid hintet.** Alle 11 subagenter blev startet med den lille model og lav effort, som hintet sagde. I de tidligere logs satte ikke ét af 346 subagentkald en model eller en effort.
- **Den delegerede sjældent.**
  - På de små opgaver gjorde den det aldrig. Det er et rimeligt valg: nogle få søgninger besvarede dem.
  - På de store opgaver delegerede den 2 gange af 6, og ikke på den samme opgave: den første kørsel delte funktionslisten, den anden oversættelsestjekket.
- **Delegering kostede mere her, ikke mindre.** De to delegerede kald var 4% og 22% dyrere end den samme opgave uden hintet (gennemsnittet af to kørsler) og langsommere.
  - Én indbygget søgeagent kører allerede på den lille model, så at sætte den ændrede intet.
  - Hver subagent starter koldt, og det kostede mere, end den mindre hovedkontekst sparede.
- **Hintets virkning på omkostningen lå inden for støjen.**
  - Den første kørsel af de store opgaver var 27% billigere med hintet, og gentagelsen 17% dyrere; begge tilsammen 7% billigere.
  - Den samme opsætning varierede med 25–40% mellem to kørsler.
- **En workflow tilladt på forhånd blev aldrig startet.** Modellen startede i stedet én enkelt subagent. Så standarden forbliver et tilbud: modellen kan foreslå en workflow, og personen starter den.
- **Svarene stemte overens** i hvert par. Korrekthed blev ikke bedømt i dette trin.

**Hvad det betyder.**
- Et hint bærer faktisk en model og en effort til subagenterne, hvilket intet gjorde før.
- På opgaver, der er der plads til i én prompt, sænkede det ikke omkostningen. En mindre hovedkontekst kan kun betale sig i en lang session.
- Det er spørgsmålet til A/B-testen på realistiske opgaver (trin 4). Komprimeringstrinnet (trin 2) blev droppet: med så sjælden delegering kunne et falmende hint ikke måles.

**Fejl.**
- **Omkostningstællingen.** Vores testkører talte først hvert genoptaget kalds omkostning, som den blev rapporteret. Det tal er sessionens løbende sum, så rammen så brugt ud ved $4, og køreren stoppede tidligt. Én opsætning kørte kun to af sine seks små prompts. Rettet: hvert kald tæller nu forskellen.
- **En tidlig konklusion.** Vi læste den første kørsels 27% som en tendens; gentagelsen viste, at det var støj.

### Hvad stigen viste

**Hvordan den kørte.**
- I den samme sandkassekopi, hvert spørgsmål i en frisk headless-session med skrivebeskyttede værktøjer, på en given model og effort (`--model`, `--effort`). Modellerne: Claude Haiku 5.5 (lille), Sonnet 5.5 (mellem) og Opus 5.5 (stor).
- 20 søgespørgsmål om dette repositorium (hvor en funktion er, hvad en værdi er, hvad en liste rummer), hver med en svarnøgle tjekket mod koden.
- 10 simple hovedsamtaleopgaver (en funktions værdi for et input, et resumé af en fil, et lille regulært udtryk eller en lille funktion).
- Hvert spørgsmål to gange på hver indstilling; svarene bedømt blindt, alle et spørgsmåls svar blandet sammen.
- **360 kørsler og 32 bedømmelser, omkring $12.40.**

| Søgespørgsmål | Score | Omkostning pr. kørsel | Tid |
|---|---|---|---|
| Lille model, lav effort | 0.90 | $0.002 | 6 s |
| **Lille model, medium effort** | **0.95** | **$0.002** | 6 s |
| Mellemmodel, lav effort | 0.95 | $0.024 | 6 s |
| Mellemmodel, medium effort | 0.95 | $0.015 | 6 s |
| Stor model, lav effort | 1.00 | $0.051 | 8 s |
| Stor model, medium effort | 1.00 | $0.043 | 10 s |
| Stor model, ekstra høj effort (baselinen) | 1.00 | $0.053 | 12 s |

På de simple hovedsamtaleopgaver scorede den store model 1.00 på lav, medium og høj effort og 0.95 på ekstra høj, hvor den lavede én ægte fejl. Medium var den billigste, 27% under ekstra høj.

**Hvad vi fandt.**
- **Vores barre er den billigste indstilling inden for 0.05 af baselinen.** For søgning er det den lille model på medium effort: 97% billigere og dobbelt så hurtig.
- **Når den lille model tog fejl, tog den fejl med selvsikkerhed.** Spurgt om noget indirekte (hvor panelet kører en kommando, som var den skrevet), svarede den to gange, at det aldrig gør det. Mellemmodellens misser var huller, ikke fejl: en manglende funktion, et forkert antal. Hvor en selvsikker fejl koster meget, er mellemmodellen det sikreste valg, stadig 55–73% billigere.
- **Effort gjorde ingen forskel for den store model på søgning.** Lav og medium var lige så nøjagtige som ekstra høj, med færre runder og mindre tid. Omkostningsforskellene mellem dem (4–18%) ligger inden for støjen: den indstilling, der kører først, betaler for at skrive prompt-cachen.
- **På simple hovedsamtaleopgaver hjalp ekstra høj effort ikke.**

**Hvad det betyder.** En billigere model til søgesubagenter og en lavere effort bevarede kvaliteten på disse spørgsmål. Det er argumentet for næste trin, A/B-testen på realistiske opgaver. Hvis det også holder, ville modens routing-indstilling starte fra disse indstillinger. Den ville være slået fra som standard, som alt her. A/B-testen fandt ingen besparelse: modellen delegerede næsten aldrig ([Hvad A/B-testen viste](#hvad-ab-testen-viste)).

**Fejl.**
- **To svarnøgler var for strenge.** De straffede de mere grundige svar: den ene nævnte en anden funktion, der med rette deltager i afgørelsen, den anden anførte også en standard, der er bevaret i koden. I den første bedømmelse satte det baselinen på 0.93, under mellemmodellen. Vi tjekkede begge nøgler mod koden igen, rettede dem (de gamle er bevaret) og bedømte de to spørgsmål igen for omkring $0.20. En nøgle bør ikke udelukke et andet rigtigt svar; „forkert hvis“ bør kun nævne en ægte fejl.

**Grænser.** Ét lille repositorium, korte spørgsmål, to kørsler pr. indstilling. Omkostningen ved at starte en subagent er ikke med i disse tal; bærertesten målte den.

### Hvad A/B-testen viste

**Hvordan den kørte.**
- Hver session i en frisk kopi af dette repositorium med dets vidensbase, uden remote og uden MCP-servere, gennem `claude -p`, på den store model på ekstra høj effort: den indstilling, dette arbejde skal gøre billigere. Værktøjerne: læsning, skrivning, shellen til testene og subagenter; ingen workflows.
- Tre arme:
  - **intet hint og ingen routing** (baselinen);
  - **hintet på hver prompt, et menneske skrev,** med stigens indstillinger: søgning og læsning på den lille model på medium effort; at bedømme eller læse kode, hvor en selvsikker fejl koster meget, på mellemmodellen på medium effort; en opgave, der ikke kan deles, gøres i hovedsamtalen;
  - **routing af moden, uden hint:** hvis modellen selv starter en subagent, sætter en testmod dens model og effort efter dens type (søgeagenter: den lille model, generelle agenter: mellemmodellen, begge på medium effort); andre agenter arver.
- 10 opgaver, hver en session med to eller tre prompts, formet efter dette repositoriums rigtige anmodninger:
  - 5, der deler sig godt, gennemgange på tværs af koden: hvor moden kører en kommando eller en proces, og hvad der sker, når en af dem fejler; de 24 sprogs regler; hvad vidensbasens værktøjer skriver; hvad testene dækker; farverne og bevægelsen. Deres svar blev bedømt blindt mod svarnøgler.
  - 5, der ændrer én ting: flyt et afsnit i README'en, ændr en engelsk etiket, tickerens interval, tilføj en test, ændr en ungarsk etiket. Efter hver session tjekkede et script ændringen, typetjekket og hver test.
- Hver opgave to gange i hver arm: **60 sessioner.** Armene skiftedes, så prompt-cachen favoriserede ingen. Alle seks svar på et spørgsmål blev bedømt sammen, blandet og mærket med et bogstav: 17 spørgsmål havde en nøgle.
- **$44.88 til sessionerne og omkring $2.67 til bedømmelsen, omkring $47.60 i alt,** under et fast loft på $80.

| Arm | Omkostning | Pr. session | Mod baselinen | Billigere opgaver | Score | Subagenter | Hovedkontekst på sit højeste |
|---|---|---|---|---|---|---|---|
| Intet hint, ingen routing | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Hint på hver prompt | $15.14 | $0.76 | 4% dyrere | 5 af 10 | 0.97 | 1 | 59k |
| Routing af moden | $15.20 | $0.76 | 5% dyrere | 4 af 10 | 0.97 | 0 | 59k |

Scoren tæller de blinde bedømmelser og maskintjekkene sammen; 1.00 betyder, at alt er rigtigt.

**Hvad vi fandt.**
- **Modellen delegerede én gang i 60 sessioner.** Med hintet, på tredje prompt i gennemgangen af farver og bevægelse, startede den én subagent på mellemmodellen på medium effort, som hintet sagde, for $0.18. Uden hintet delegerede den aldrig, så routingen havde intet at route.
- **Ingen af armene var billigere.** Begge kostede 4–5% mere end baselinen, og hver var kun billigere i 4 eller 5 af de 10 opgaver. Opgave for opgave gik forskellen fra 23% billigere til 33% dyrere, i begge retninger i begge arme. Det er den spredning mellem to kørsler, som bærertesten så (25–40%), ikke en virkning af armen.
- **Kvaliteten holdt.** Hvert maskintjek bestod i alle 60 sessioner. De blinde bedømmelser afveg med et eller to ufuldstændige svar mellem armene, hvilket ligger inden for bedømmerens egen inkonsistens (se Fejl).
- **Hovedkonteksten forblev lille,** 58–59k tokens på sit højeste i hver arm. Om delegering holder en lang sessions kontekst mindre, kunne ikke ses: der var hverken en stor kontekst eller delegering.

**Hvad det betyder.**
- Efter vores stopregel (mindst 10% billigere i alt og i mindst 6 af de 10 opgaver, scoren højst 0.05 lavere, intet maskintjek brudt) vinder hverken hintet eller routingen. **Intet er bygget,** og trin 5, rigtigt arbejde med indstillingen slået til, kører ikke: der er ingen indstilling at slå til.
- På denne slags arbejde valgte den store model at gøre arbejdet i sin egen kontekst, og svarene viser, at det var det rigtige valg. En besparelse gennem delegering kræver delegering, og et kort hint fik den ikke til at ske.
- Stigens fund står ved magt for enhver, der delegerer med vilje: søgesubagenter på den lille model på medium effort svarede næsten lige så godt til en brøkdel af omkostningen.

**Fejl.**
- **Bedømmerens format.** Fire af de 17 bedømmelseskald gav ingen brugbar bedømmelse: bedømmeren svarede i almindelig tekst i stedet for den ønskede struktur og mærkede svarene „Answer A“ i stedet for „A“. Vores kører læste ingen af delene, så den første rapport hvilede på 13 spørgsmål. Køreren accepterer nu begge, og vi bedømte de fire igen; de spildte kald kostede omkring $1.
- **Bedømmerens konsistens.** To svar på det samme spørgsmål, det ene fra baselinen og det andet med hintet, begik den samme smutter: de sagde, at intet skriver `.gitignore`, hvor opsætningen tilføjer en linje til den. Den endelige bedømmelse markerede det ene som ufuldstændigt og godkendte det andet; et tidligere forsøg, som vi kasserede, havde dumpet det ene af dem. En forskel på et eller to svar mellem armene ligger inden for denne støj.
- **Fordelingen mellem hovedsamtalen og subagenterne.** En prøvekørsel viste, at en subagent, der arbejder i forgrunden, ikke altid skriver sine egne beskeder i sessionens log, så loggen alene kan tælle subagenterne for lavt. Totalen var rigtig. Køreren gemmer nu også omkostningen pr. model, som Claude Code rapporterer til sidst.

**Grænser.** Ét repositorium, ti opgaver, to kørsler hver, én model på én effort. Sessioner med to eller tre prompts er ikke lange; i en lang session eller på større opgaver delegerer modellen måske oftere (i bærertesten delegerede store opgaver 2 gange af 6). Hintet fulgte med hver prompt; et hint én gang pr. session blev ikke prøvet, da dette allerede gav næsten ingen delegering.

