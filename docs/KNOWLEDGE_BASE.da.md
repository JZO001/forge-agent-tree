# Vidensbase

> **Nyt i 0.2.0.** Fire skills og en side i panelet sætter de instruktioner op, tjekker dem, lader dem vokse og optimerer dem, som Claude Code indlæser i hver session i et projekt. De kører kun, når du starter dem, eller når du slår en af to indstillinger til, der er slået fra som standard. De dele, der ikke er bygget endnu, er opført under [Hvad den ikke kan endnu](#hvad-den-ikke-kan-endnu).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: vidensbasen, 1 minut 19 sekunder"></a><br>En video på 1:19, fortalt på engelsk.</p>

Claude Code indlæser et projekts instruktionsfil i hver session. Det er `CLAUDE.md` sammen med hver fil, den importerer. Hver generel subagent og hver workflow-agent indlæser den igen. En sådan fil har en tendens til at vokse, til det meste af den handler om andre opgaver end den, man har for hånden.

En vidensbase holder den lille. Den har to dele:
- en **kerne**, som hver opgave har brug for;
- **emnefiler**, som en opgave kun læser, når den har brug for dem.

Kernen rummer et **kort**, som nævner de opgaver, der skal læse hver emnefil.

Metoden bag den, målingerne og hvad de koster står på [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.da.md#optimering-af-vidensbasen).

## Indhold

- [Opbygningen](#opbygningen)
- [Hvorfor holde kernen lille](#hvorfor-holde-kernen-lille)
- [Kom i gang](#kom-i-gang)
- [Skillsene](#skillsene)
  - [forge-kb-init: sæt den op](#forge-kb-init-sæt-den-op)
  - [forge-kb-check: er den i form?](#forge-kb-check-er-den-i-form)
  - [forge-kb-learn: lad den vokse](#forge-kb-learn-lad-den-vokse)
  - [forge-kb-optimize: del den op, hvor det betaler sig, ryd op i den](#forge-kb-optimize-del-den-op-hvor-det-betaler-sig-ryd-op-i-den)
- [Regelbelæg](#regelbelæg)
- [Politikkens to indstillinger](#politikkens-to-indstillinger)
- [Panelets side](#panelets-side)
- [Sikkerhed](#sikkerhed)
- [Krav](#krav)
- [Omkostninger og data](#omkostninger-og-data)
- [Hvad den ikke kan endnu](#hvad-den-ikke-kan-endnu)

## Opbygningen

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

- **Kernen er `AGENTS.md`**, og `CLAUDE.md` importerer den kun, fordi andre kodeværktøjer også læser `AGENTS.md`.
- **Kortet er det, der får det til at virke.** Hver række nævner en emnefil og de opgaver, der først skal læse den, for eksempel „rører betalingsflowet, eller en refundering“. Nævn opgaverne og emnet, ikke kun filerne: i vores tests udløste en trigger, der kun nævnte filer, ikke for en opgave, der handlede om dens emne.
- **„Always“** rummer nogle få enlinjesregler, som hver opgave skal holde, hver med en henvisning til filen med detaljerne. En regel, der er dyr at bryde og går på tværs af emner, hører hjemme her. En sådan linje virkede, selv når emnefilen ikke blev åbnet.
- **Del den.** Commit `CLAUDE.md`, `AGENTS.md` og `AI/`, så alle, der arbejder på projektet, får de samme instruktioner. Kun `AI/.kb/` holdes uden for versionsstyring. Det er, hvad init sætter op, medmindre du beder om andet.

## Hvorfor holde kernen lille

- **Hver linje i kernen betales for igen og igen.**
  - Når en session eller en agent starter, eller prompt-cachen er udløbet, skrives kernen til cachen. Claude Code bruger cachens levetid på én time, og at skrive til den koster dobbelt inputprisen.
  - Ved hver anden anmodning læses kernen fra cachen til en lille brøkdel af inputprisen.
- **Gevinsten er størst, hvor mange kontekster starter koldt:** subagenter, workflow-agenter, headless-kørsler, en cache, der er udløbet. I en lang samtale læses kernen fra cachen, hvilket er billigt, så besparelsen dér er lille. Hver session får stadig mere plads i sin kontekst.
- **At læse emnefiler koster også.** En emnefil, som en opgave læser, bliver i dens kontekst, og at læse kan tage ekstra runder. En opdeling betaler sig kun, når triggerne er præcise. Hvis hver opgave læser hver emnefil, spares intet.
- **Ingen løfter.**
  - Vi lover ikke bedre svar.
  - På et abonnement kan vi ikke sige, hvor meget langsommere forbrugsgrænserne løber ned.

## Kom i gang

1. **Installér moden** (se [README](README.da.md#installation)). Skillsene følger med.
2. **Åbn siden.** Åbn panelet i projektets mappe og tryk `t` (optimeringssiden). Indtil vidensbasen er sat op, siger dens række `ikke sat op · ← start her ▸`. Tryk på den.
   - Eller skriv `/forge-agent-tree:forge-kb-init`: Claude Code lister skillsene under pluginets navn.
3. **Følg blokken `Kom i gang`.** Den nummererer trinnene og markerer det, der skal tages: trinnet pulserer, og et tegn ved siden af siger det (`← start her`). Tjek, Læring og Optimér åbner, når Init har skrevet rammen: en kerne med en politik. En kerne uden læringsreglen tæller også; siden siger så, at Claude kun lærer på opfordring.
4. **Tryk `► Init`.**
   - Den undersøger projektet og stiller et par spørgsmål i én besked. Hvert spørgsmål kan springes over, og „standardværdierne“ er også et svar.
   - Så foreslår den filerne: deres træ, hver fils formål og trigger og et udkast til kernen. Den skriver endnu intet.
5. **Godkend det.** Læs forslaget, tryk så `► skriv` (den pulserer, `← når Claude har foreslået`), eller kør skillen igen med `write`.
   - `► skriv` dukker op, så snart initens runde er slut, også efter dens spørgsmål: siden kan ikke skelne spørgsmål fra et forslag. Tryk på den, når Claude har foreslået filerne.
   - Hvis en `write` ikke skrev noget, kommer `► skriv` tilbage én gang, i tilfælde af at Claude foreslog i stedet. En anden `write`, der ikke skriver noget, betyder, at der ikke var noget at skrive, og så kommer den ikke tilbage.
   - Hvorfor et andet tryk: en skills tilladelser varer kun i den runde, den blev startet i.
   - Et almindeligt „ja“ virker også, men så spørger Claude Code dig om tilladelse før hver skrivning.
6. **Derfra** viser hele siden sig:
   - `► hurtig` pulserer, med `← næste: en første dom`, til det første tjek. Den tjekker vidensbasen og giver en dom;
   - læringen holder den ajour (se [nedenfor](#forge-kb-learn-lad-den-vokse)).

## Skillsene

Hver skill kører som en almindelig runde i din session, på dens model, som om du havde skrevet den. Panelets knapper skriver den for dig. Mens Claude har travlt, sætter Claude Code kørslen i kø, til runden er slut.

### forge-kb-init: sæt den op

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Det, en vidensbase tilføjer, er ikke et resumé af koden: koden beskriver sig selv, og en kopi driver væk fra den. Init skriver tre ting:
1. **Rammen:**
   - kernen med dens kort, reglerne for at holde den og reglen for læring;
   - en `CLAUDE.md`, der kun importerer kernen;
   - politikken;
   - emnefiler til projektets områder.
2. **Det, kun mennesker ved:** hvad projektet er til for, beslutningerne og hvorfor, og hvad man ikke skal gøre. Det kommer fra dine svar, aldrig fra gætværk.
3. **Et minimalt projektkort:** kun det, der er langsomt at finde ud af. Det vil sige, hvordan man bygger, tester og kører projektet, dets indgangspunkter og en kort tabel over de øverste mapper.

**Trinnene:**
1. **En undersøgelse.** Den læser, hvad Claude Code indlæser, emnefilerne, politikken, andre værktøjers instruktionsfiler, manifesterne, CI, dokumenterne og mapperne og historikkens størrelse og alder.
2. **Et interview**, hvert spørgsmål kan springes over:
   - hvad projektet er til for, og for hvem;
   - det sprog, der skal tales til dig på (som standard det, du skriver på), og vidensbasens sprog (som standard engelsk);
   - beslutningerne indtil nu, hvad der ikke må gøres, og hvad der ikke vil blive bygget;
   - arbejdsmåden;
   - konventioner, som koden ikke viser;
   - om vidensbasen skal holdes uden for versionsstyring (som standard nej);
   - læringstilstanden (som standard skriver den selv).
3. **Et forslag**, og et stop, til du godkender det.
4. **Skrivningen**: først en backup, så filerne, så vagten (se [Sikkerhed](#sikkerhed)).

**På et projekt, der allerede har instruktioner:**
- **Den overskriver aldrig.** Det, den tilføjer, kommer ved siden af den eksisterende tekst, og vagten tjekker, at hver linje, der var der, stadig er der. En linje kan også være flyttet til en anden fil.
- **En `CLAUDE.md` med indhold** får sin tekst flyttet ord for ord til `AGENTS.md` og bliver til importen.
- **En eksisterende `AGENTS.md` eller politik bliver stående.** Kun de dele af rammen, de mangler, foreslås, i deres egen stemme.
- **Andre værktøjers instruktionsfiler** (Copilot, Cursor, Gemini) læses: deres projektregler foreslås til kernen, med deres kilde. Ingen af dem slettes.
- **Den deler ikke op og rydder ikke op.** Den foreslår tjekket, som siger, om en af delene er nødvendig.

**På et andet sprog** skrives hver fil på det sprog, med én undtagelse: politikkens linje om størrelsesgrænser bliver på engelsk, fordi værktøjerne læser den.

### forge-kb-check: er den i form?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Den tjekker kernen og emnefilerne og giver en dom.

**Hvad den tjekker:**
- **Talt af et script,** præcist og gratis:
  - størrelserne, mod projektets størrelsesgrænser;
  - gentagelser, ord for ord;
  - døde henvisninger til filer og stier, der ikke findes, og til et afsnit alene ved dets titel (`see "Sounds"`), når afsnittet står i en anden fil, som en opdeling efterlader dem;
  - om `AI/.kb/` er ignoreret af versionsstyring;
  - hvad der er ændret, siden vidensbasen blev registreret, såsom et nyt afsnit tilføjet til sidst i kernen.
- **Vurderet af modellen:**
  - gentagelser med andre ord;
  - forældet tekst;
  - modsigelser;
  - hvilke dele af kernen der kun hører til ét emne: den andel af kernen, der kunne deles.
- **Med `thorough`** tjekker den også op til 10 udsagn mod koden.

**Den læser kun.** Den skriver sin rapport og intet andet, under `AI/.kb/`: `check-<time>.md` med en `.json` ved siden af og `check-latest.json` til panelet.

**Dommene:**

| Dom | Hvornår | Hvad man skal gøre |
|---|---|---|
| ▲ **Del den op** | Kernen er over sin størrelsesgrænse, og halvdelen af den eller mere kunne deles. Denne dom kommer før de andre. | Kør [optimereren](#forge-kb-optimize-del-den-op-hvor-det-betaler-sig-ryd-op-i-den): den anslår først balancen og flytter kun teksten ord for ord, hvor det betaler sig. |
| ▲ **Del den yderligere op** | Det samme, hvor emnefiler allerede findes. | Det samme. |
| ✓ **Lad den være** | Kernen er inden for sin størrelsesgrænse, med højst 5 fund af gentagelser eller forældet tekst og ingen fejl. | Intet. Rapporten lister fundene, hvis du vil rette dem. |
| ✓ **Lad den være, over grænsen** | Det samme, men kernen er over sin grænse. | Hæv kernens størrelsesgrænse til den værdi, rapporten foreslår: kernens størrelse plus en tiendedel, rundet op til 5 KB. Brug sidens række `Kernens størrelsesgrænse`, eller redigér politikkens linje. |
| ▲ **Ryd op manuelt** | Mere end 5 fund, eller en fejl, men højst 10 i alt. | Ret de anførte fund (hvert kommer med `file:line`), eller bed Claude rette dem. |
| ▲ **Ryd op i den** | Mere end 10 i alt. | Kør optimereren med `tidy`: den foreslår en ændring for hvert fund og anvender dem, du beholder. |

- **En fejl tæller uanset størrelsen:** en død henvisning, en modsigelse eller et udsagn, som koden modsiger.
- **De sidste fire domme gælder,** når kernen er inden for sin størrelsesgrænse, eller over den med mindre end halvdelen, der kunne deles.
- **Tærsklerne** (5, 10 og en halv) er skønsværdier. De blev sat på en håndfuld projekter og er de samme for hvert projekt.

**Hvad den udelader af dommen** (nyt i 0.2.1):
- **Overskrifter og en opdelt fils indledende linje** tælles ikke som gentagelser: en opdeling lader med vilje et flyttet afsnits overskrift stå på dets gamle plads.
- **Et fund, der beholdes med vilje:** et fund, som optimererens oprydning beholdt, som det er, med sin begrundelse, registreres i `AI/.kb/kept.json`. Rapporten lister det under „Kept on purpose“, og dommen udelader det, indtil dets tekst ændres. Så falder dommen til ro efter én oprydning.
- **En henvisning via et flyttet afsnits gamle plads** fører stadig derhen, takket være den henvisning, der står tilbage på dets plads. Rapporten lister den til oprydningen, som kan pege den mod den nye fil.
- **Emnefiler over deres størrelsesgrænse** listes med det trin, der deler dem op (optimererens `plan`). En fil, som en plan beholdt hel, listes for sig, med sin begrundelse.

**Den anslåede besparelse.** Rapporten anslår også, hvad en opdeling ville have sparet. Den afspiller projektets registrerede interaktive arbejde fra Claude Codes lokale udskrifter, som om den del af kernen, der kunne deles, allerede havde stået i emnefiler.
- Det er en fremskrivning, ikke en måling, og dommen afhænger ikke af den.
- Et projekt uden historik får gevinsten pr. hændelse (en cachet anmodning, en koldstart, en ny agent) og en eksempeldag, mærket som sådan.

**Emnefilernes læsninger.** Hvor emnefiler findes, tæller rapporten også, ud fra de samme lokale udskrifter, hvor mange af de nyeste interaktive sessioner (op til 30) der læste hver emnefil. En fil, der blev læst i mindst halvdelen af dem, når der er 10 sessioner, nævnes: den hører måske hjemme i kernen. Det er en måling, den lister kun, og dommen afhænger ikke af den. Kun hovedtrådens læsninger tælles, ikke en subagents.

**To måder at tælle på:**
- **`script`** (standard): Node tæller. Det er præcist og bruger færre tokens.
- **`model`**: modellen tæller selv, uden at der behøves Node. Det koster flere tokens og er mindre præcist.
- Hvor Node mangler, siger skillen det og tilbyder modeltilstanden. Den skifter aldrig af sig selv.

### forge-kb-learn: lad den vokse

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Barren.** En post kommer kun med, hvis en fremtidig session ikke kunne finde ud af det ud fra koden på fem minutter, og det ville spare den session timer. Eksempler er en måling, en mur, man ramte, et alternativ, der blev afvist (og hvorfor), eller en fælde. „Intet, der er værd at beholde“ er et gyldigt og almindeligt svar.

**Læring sker på to måder:**
1. **Ved afslutningen af en opgave, efter kernens læringsregel**, som init skriver. Claude spørger sig selv, om opgaven lærte noget, der klarer barren. Hvis den gjorde, skriver Claude det, hvor det hører hjemme, med dets belæg, logger det og afslutter sit svar med én linje, der siger, hvad den skrev. I tilstanden foreslår først lister den i stedet kandidaterne. Hvis intet klarer barren, siger den intet. Det kræver ingen særskilt kørsel.
2. **Skillen, til en bevidst høst:**
   - af denne session siden dens sidste høst, op til den seneste komprimering (det, der kom efter, er stadig i Claudes kontekst);
   - eller af en tidligere session i projektet (`session <id>`).

**Hvordan skillen virker:**
- **Den læser et uddrag af sessionens udskrift:** begge siders ord, én linje for hvert værktøjskald, de første linjer af en fejl og subagenternes svar. Den udelader tænkningen og værktøjsresultaterne. En lang session læses i dele.
- **Den retter, før den tilføjer.** Det, arbejdet viste var forkert eller forældet, kommer først, hver rettelse som en post for sig.
- **Den dirigerer hver kandidat:**
  - kernen, kun for det, der former hver opgave;
  - en emnefil, hvor læseren vil være, når vedkommende har brug for det;
  - en kodekommentar;
  - assistentens personlige hukommelse, for hvordan et enkelt menneske kan lide at arbejde. Den lister kun disse, den skriver dem ikke;
  - eller ingen steder.

**De to tilstande,** sat i politikken:
- **Skriver selv** (standard): den skriver posterne og logger hver i `AI/.kb/learn-log.md`, den nyeste først. En rettelse beholder den gamle tekst i loggen.
- **Foreslår først:** den lister kandidaterne, nummererede, med deres belæg, og stopper. `► skriv`, eller skillen med `write 1 3`, skriver dem, du beholder.
- **`propose`** lister altid først, uanset tilstanden.

**Den holder øje med det, den skrev** (nyt i 0.2.0):
- **En detektor for en regel om en kommando eller miljøet** (et program, der mangler, en form eller et flag, en kommando kræver, en sti, en version), aldrig for en designbeslutning. Se [Regelbelæg](#regelbelæg).
- **Den tilføjer aldrig det tilbage, du fjernede.** Når en post, som loggen siger, den tilføjede, er væk fra vidensbasen, og optimereren ikke flyttede eller omskrev den, tager læringen den som fjernet af dig og tilføjer den ikke igen.

**Hvad den aldrig gør:**
- **Den fjerner eller omstøder aldrig et menneskes beslutning**, såsom en regel, du satte, eller en „vil ikke bygges“. Den lister i stedet beslutningen til dig.
- **Den committer aldrig.**

### forge-kb-optimize: del den op, hvor det betaler sig, ryd op i den

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Den gør to ting og skriver først, når du har godkendt:
1. **Deling:** den flytter det, kun nogle opgaver har brug for, ud af kernen til emnefiler, ord for ord, hvor balancen betaler sig. Den deler også de emnefiler op, der er over deres størrelsesgrænse.
2. **Oprydning:** den retter det, tjekket fandt (gentagelser, forældet tekst, døde henvisninger), eller, efter anmodning, går hver linje igennem.

**Hvorfor den anslår først.** At flytte tekst ud af kernen sparer dens tokens ved hver anmodning i en session, der ikke læser den. En session, der læser den, betaler filens tokens tilbage, og hver læsning tager ekstra runder, som hver genlæser hele konteksten. I vores tests sparede en opdeling 20% på ét projekt og kostede 15% mere på et andet: dér forlod lidt kernen, og de fleste opgaver læste de nye filer tilbage én efter én. Så optimereren anslår balancen, før den foreslår noget, og foreslår intet, når det ikke betaler sig.

**`plan`** (standard) læser kun:
1. **En stikprøve af projektets egne opgaver:** de nyeste 30 anmodninger fra Claude Codes lokale udskrifter af projektet (en sessions første rigtige anmodning og hver efter `/clear` eller en lang pause). Med færre end 10 skriver modellen selv 15 typiske opgaver, og rapporten siger det.
2. **Modellens gennemgang:** et mål for hver blok i kernen (blive, en ny emnefil, en eksisterende), hver ny fils navn og trigger og, for hver opgave i stikprøven, de filer, den ville læse. En opgave, hvis tekst ikke siger, hvad den handler om (en godkendelse, et „fortsæt“), markeres som uklar og udelades.
3. **Reglerne, af et script:**
   - en fil, som halvdelen af opgaverne eller flere ville læse, bliver i kernen;
   - to filer, der læses sammen af mindst 70% af de opgaver, der læser en af dem, hvor den ene er under 3 KB, bliver til én;
   - en fil under 2 KB slutter sig til den fil, den oftest læses sammen med, eller bliver i kernen;
   - hver ny fils række i kortet tælles også med: den indlæses i hver session.
4. **Balancen:** for hver ny fil dens tokens ved hver anmodning i en session, der ikke læser den, mod 4 ekstra runder af sessionens kontekst, hvor den læses. Sessionens længde og kontekst er projektets egne medianer, fra dets udskrifter; med færre end 3 registrerede sessioner bruges standardværdier (40 anmodninger, en kontekst på 80k tokens), og rapporten siger det. 4 runder pr. læsning blev kalibreret på målte kørsler af to projekter. Hvor emnefiler allerede findes, og der er registreret nok sessioner, bruges deres målte læseandele.
5. **Dommen:** „del den op“, når nettobesparelsen når 10% af det, kernen koster en session; ellers „lad den være, som den er“, og, hvor kernen er over sin størrelsesgrænse, rådet om at hæve grænsen.

Rapporten (`AI/.kb/optimize-<time>.md`) angiver kernen før og efter, de nye filer med deres triggere og andele, hvad der bliver i kernen og hvorfor, og balancen. Den viser ingen opgaves tekst, kun antal og andele.

**Emnefiler over deres størrelsesgrænse** (nyt i 0.2.1). `plan` tager også hver emnefil, der er over sin størrelsesgrænse, medmindre en plan beholdt den hel:
- **Modellen arbejder ud fra filens disposition:** dens afsnit, og et afsnit over grænsen som dets indledende del og dets underafsnit. Den læser kun en del, hvor en overskrift ikke siger nok, aldrig hele filen.
- **Ét niveau, intet træ.** En ny fil står ved siden af sin forælder, og kernens kort nævner den i forælderens række, med hvornår den skal læses: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.“ Et flyttet afsnits overskrift bliver stående på sin gamle plads, med „Moved word for word to `FRONTEND_DIALOGS.md` on …“ under sig, så gamle henvisninger stadig fører derhen.
- **Størrelsesgrænsen afgør, hvad der foreslås; overslaget orienterer kun.** Hvert punkt siger, hvad opdelingen ville spare eller koste i tokens pr. session, regnet til prisen for cachelæsning. En emnefil betales kun for, når en opgave læser den, så på en stor vidensbase sparer en opdeling ofte lidt, og rapporten siger det: „proposed for the size limit“.
- **Kernens plads.** Hver ny fil tilføjer en sætning til kernens kort, ved hver anmodning. Modellen får at vide, hvor meget plads kernen har tilbage, og foretrækker få brede filer frem for mange smalle. Rapporten angiver kernens størrelse med hvert punkt: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Beholdes hel:** en fil, der ikke kan deles (ét afsnit uden underafsnit, eller et arkiv, som ingen opgave læser), beholdes hel, med sin begrundelse. En opdeling, der ville efterlade en fil over grænsen, deler enten videre eller siger, hvorfor den fil forbliver hel. En opdeling, du udelader af numrene, beholdes også hel, som du har bestemt. Hver af dem registreres i `AI/.kb/kept.json` og foreslås ikke igen, før den er vokset med en tiendedel. For at planlægge en igen skal du nævne den: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Rapporterne skriver den kommando ved siden af hver fil, der beholdes hel.

**`write`** er godkendelsen: kør skillen igen med `write`, eller tryk `► skriv`. For kun at beholde nogle punkter, angiv deres numre: `write 2,4` eller `write 1-5`. Alt, der ikke er et tal eller et interval, afvises, og intet skrives. Et script gør arbejdet, uden model:
- først en backup;
- blokkene flyttes ord for ord, under de overskrifter, de stod under; hver ny fil åbner med sin titel og en linje, der siger, hvornår den skal læses; kortet får én række pr. fil, kun med filen og dens trigger;
- hver fil beholder sine linjeskift;
- **linjetjekket:** hver linje i den gamle kerne skal stå i de nye filer ord for ord. Ved en mangel, eller en fejl i vagten, fortrydes skrivningen, og backuppen gendannes;
- den skriver intet, hvis vidensbasen er ændret siden planen;
- efter en emnefils opdeling lister den de henvisninger, der når et flyttet afsnit via dets gamle plads (næste oprydning tilbyder at pege dem mod den nye fil), og de filer uden for vidensbasen, der nævner en opdelt fil, såsom en kommando eller en agent, til at tjekke manuelt.

**`tidy`** arbejder ud fra det seneste tjeks fund. Hvis tjekket er ældre end vidensbasens sidste ændring, beder den om et tjek først.
- Modellen foreslår en ændring for hvert fund: den nøjagtige gamle tekst, den nye tekst, arten og hvorfor.
- **Den opfinder aldrig** en regel, svækker et skal eller fjerner et menneskes beslutning eller en „vil ikke bygges“-linje. En designbeslutning bliver stående, også hvor koden udfører den. En modsigelse lister den til dig, den afgør den aldrig. Hvor den ene side af den er politikkens læringslinje, afgør sidens række `Læring` den med ét tryk.
- **Den kan beholde et fund, som det er,** med sin begrundelse: for eksempel to poster af samme form, der registrerer forskellige ting. `tidy write` registrerer det, og tjekket udelader det, indtil dets tekst ændres.
- Du får en nummereret liste. `tidy write`, med de numre, der skal beholdes (ingen: alle), eller `► skriv`, anvender dem: en backup, hver ændring kun hvor dens gamle tekst står netop én gang, logbogens genafspilning (ændringerne anvendt på den gamle tekst skal give den nye tekst nøjagtigt), vagten og en ændringslog (`AI/.kb/changes-<time>.md`).

**`tidy full`** er den omhyggelige gennemgang af hver linje i hver fil, kun efter anmodning: en subagent pr. fil, med de samme regler og endnu et tjek, at hver gammel linje enten er beholdt eller redegjort for af en ændring.
- **Hvornår det er det værd:** kun efter en stor ombygning, såsom mange dokumenter slået sammen, et gammelt projekts første oprydning eller en stor opdeling. På en vidensbase, der holdes ved lige i hånden, giver det lidt: i vores måling gjorde det en 0.6% mindre, og dets værdi var nogle få rettelser, en af dem en ægte fejl, tjekket ikke havde set.
- **Hvad det koster:** omkring $3–6 for en vidensbase på 115 KB, mere for en større. Over 200 KB stopper den først med sit overslag, og `tidy full go` (eller `► kør` på siden) kører den.
- **Hvad man skal passe på:** læs den nummererede liste, før du godkender den. Den omskriver tekst, og modsigelserne er din at afgøre.

**Hvad den ikke gør:** den laver intet træ (hver emnefil bliver ét niveau under kernens kort), committer ikke og kører ikke af sig selv: ingen indstilling starter den. Den fulde gennemgang omformulerer kun: den deler intet op.

## Regelbelæg

En regel om en kommando eller miljøet kan tjekkes mod det, dine sessioner gør. Læringen giver sådan en regel en **detektor**, og tjekket tæller, i dine sessioner, hvor ofte reglen kom op, holdt eller blev modsagt.

- **En detektor** navngiver sin regel (filen og reglens første ord, som de står dér) og tre mønstre:
  - `scope`, på kommandoerne: hvornår reglen betyder noget (`pytest`);
  - `confirm`, på en sådan kommando og dens output: reglen holdt (`python -m pytest` og dens tests bestod);
  - `contradict`, valgfri: reglen holdt ikke, for eksempel virkede den måde, den advarer imod. Fejlen, der lærte reglen, bekræfter den, så den er aldrig contradict.
- **Den tages kun på belæg.** Læringens script beholder kun en detektor, hvor dens `confirm` holdt i mindst to af projektets nyeste sessioner, og nævner selv de sessioner. Et mønster skal kunne kompileres, være under 200 tegn og ikke rumme nogen gentaget gruppe med en gentagelse indeni (som kunne køre i det uendelige). En detektor, der fejler disse, udelades, og reglen bliver stående, som den er skrevet.
- **Når den er taget, er den fast.** Senere må kun dens `contradict` ændres: en rettelse kan kun tage en regel ud af belægget, aldrig opfinde det. En ny detektor kræver et nyt id.
- **Tjekket tæller den**, med scriptet, over de nyeste 30 interaktive sessioner: et afsnit **Rule evidence** i dets rapport, en tabel over reglerne med, i hvor mange sessioner hver kom op, holdt og blev modsagt, og de regler, der aldrig kom op. En regel, der er modsagt senere, end den sidst holdt, er et fund, fra 10 sessioner: den kan være forældet. Dommen afhænger ikke af den.
- **Panelet** viser den under `Seneste tjek`: `regler  12 overvågede · ▲ 1 modsagt`.
- **Detektorerne er lokale,** i `AI/.kb/detectors.json`, ved siden af de andre værktøjers tilstand. Tjekkets modeltilstand (uden Node) tæller ingen.

## Politikkens to indstillinger

Politikken (`AI/README.md`) tilhører projektet. Den siger:
- hvad der er værd at skrive ned, og hvor det hører hjemme;
- hvilken form en post har: reglen eller faktaet, hvorfor og hvordan vi ved det (målt, læst eller udledt);
- at rette, før man tilføjer;
- hvordan man skriver.

To af dens linjer er indstillinger, som værktøjerne læser:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Læringstilstanden** er `writes on its own` eller `proposes first`.
- **Størrelsesgrænserne:**
  - **Standardværdierne er 15 KB for kernen og 25 KB for en emnefil.** De er skønsværdier, ikke målinger.
  - **Et velorganiseret stort projekt kan have brug for en større kerne for stedse.** Tjekket siger så „lad den være, over grænsen“ og foreslår en ny værdi.
  - **Uden linjen gælder standardværdierne.** `► Init` tilføjer linjen ved siden af den eksisterende tekst.
- **At ændre dem:**
  - Siden ændrer begge indstillinger med et tryk og tager først en backup af politikken.
  - Størrelsesgrænserne ændres i trin på 5 KB, inden for 5–100 KB for kernen og 10–100 KB for en emnefil.
  - Eller redigér linjen i hånden.
- **Begge linjer genkendes kun på engelsk, som skrevet ovenfor.** I en vidensbase skrevet på et andet sprog bliver disse to linjer på engelsk.

## Panelets side

`t` åbner optimeringssiden, en række for hver måde at bruge færre tokens på. Dens række `Vidensbase` åbner denne side. `h` viser sidens egen hjælp.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Vidensbasesiden i Forge HUD: et hurtigt tjek venter på runden, kører og vender dommen fra ryd op manuelt til lad den være"></p>

| Række | Hvad den viser |
|---|---|
| `Altid indlæst` | Kernens filer, deres størrelse og et overslag over deres tokens. Under den `▲ over størrelsesgrænsen på 15 KB`, når kernen er over sin grænse. |
| `Emnefiler` | Hvor mange der er, hvor og deres størrelse. `▲ 1 over 25 KB`, når en fil er over sin grænse; en fil, som en plan beholdt hel, tæller ikke, før den er vokset med en tiendedel. |
| `Seneste tjek` | Dommen med dens tegn og hvornår den kørte. Under den den anslåede besparelse, `af sig selv · ≈$0.31`, når moden startede tjekket selv, og [regelbelægget](#regelbelæg) (`regler  12 overvågede · ▲ 1 modsagt`), hvor læringen skrev detektorer. En modsigelse står under den som `▲ 1 modsigelse · du afgør`; hvor den ene side er politikkens læringslinje, siger en linje, at rækken `Læring` afgør den med ét tryk. Så længe en modsigelse står, markeres dommen aldrig som gjort. |
| `Ændret siden` | De filer, der er redigeret, siden vidensbasen blev registreret, og de nye (`+AI/x.md`). `▲ et nyt afsnit til sidst: …`, når kernen er vokset i sin ende, hvilket ikke er, hvor ny viden skal hen. |
| `Tjek  ► hurtig  ► grundig` | Kører tjekket. |
| `Læring  ► nu  ► foreslå` | Kører læringen. `► nu` skriver eller lister, som projektets tilstand siger. Under den er læringslogbogens sidste post (`seneste: ✓ 3 poster`, eller `seneste: intet gemt`). |
| `► Init` | Kører init. Ved siden af den `✓ rammen er komplet`, eller hvad rammen mangler (`mangler: politikken, …`). En kerne uden læringsreglen siger det med blåt under den: Claude lærer så kun på opfordring, og `► Init` tilføjer reglen. |
| `► skriv` | Dukker op, når `► Init` eller `► foreslå` er færdig i denne session, og godkender det, den foreslog. |
| `Optimér  ► plan  ► ryd op  ► alt` | Kører optimereren: en plan, der deler kernen og emnefilerne over deres grænse op, en oprydning ud fra det seneste tjek eller den fulde gennemgang, som kun omformulerer. Under den den fulde gennemgangs overslag ud fra vidensbasens størrelse og det sidste trin (`seneste: ▲ plan: del op · 89.5 KB → 10.3 KB · ≈ +50%`, `seneste: ▲ plan: del 5 emnefiler op · 7 nye`, `seneste: ✓ skrevne ændringer: 2`, `seneste: ▲ 31 beholdes som de er, til godkendelse`, `seneste: intet at rette · 1 modsigelse afgør du`). Dens knapper venter på et første tjek. |
| `► skriv`, `► kør` (Optimér) | Den godkendelse, optimererens sidste trin venter på: `► skriv` efter en plan, der siger del op, en liste af ændringer eller fund, der beholdes, som de er; `► kør` for den fulde gennemgang, der stoppede ved sit overslag. Den pulserer. |
| `Læring  ● skriver selv  ○ foreslår først` | Læringstilstanden. Et tryk ændrer politikkens linje. Vises, når projektet har en politik. |
| `Kernens størrelsesgrænse  − 15 KB +` | Kernens størrelsesgrænse. Et tryk ændrer politikkens linje. Dæmpet og ikke en knap, mens politikken ikke har nogen sådan linje. |
| `Emnefilens størrelsesgrænse  − 25 KB +` | Det samme, for en emnefil. |

- **Når man trykker på en skills knap:**
  - Mens Claude arbejder, viser rækken `‖ i kø`.
  - Når kørslen starter, viser rækken en spinner, til dens resultat dukker op.
- **Tegnene:**
  - det, der kan trykkes på, er cyan;
  - `●` markerer den værdi, der er i brug, og `○` en anden værdi;
  - `▲` betyder, at noget trænger til et blik.
- **Under hver skill** siger en linje, hvad den gør ved filerne: `læser kun: …` (Tjek), `skriver i AGENTS.md eller AI/; ► foreslå spørger først` (Læring), `deler filer over grænsen eller rydder op; ► skriv` og `► alt: kun ordlyd · ≈ $… · betaler sig sjældent` (Optimér), `foreslår, skriver efter ► skriv; overskriver aldrig` (Init).
- **Hvad der pulserer**, én ad gangen: optimererens `► skriv` eller `► kør`, mens dens sidste trin venter på dig; ellers `► plan` ved en „del op“-dom, `► ryd op` ved „ryd op i den“ (medmindre kun modsigelser er tilbage, som kun du kan afgøre), og så `► plan`, hvor en emnefil er over sin størrelsesgrænse. Når optimereren har svaret på tjekket, hviler den til næste tjek. Mens Claudes runde kører, pulserer intet: et tryk ville kun vente i kø. `► alt` pulserer aldrig: det betaler sig sjældent.
- **Indtil vidensbasen er sat op** (en kerne med en politik) står en blok `Kom i gang` i skillsenes sted:
  - nummererede trin: `► Init`, så Tjek, Læring og Optimér, dæmpede og markeret `efter Init`, uden knap, til init har skrevet rammen;
  - det trin, der skal tages, pulserer, og et tegn i ord ved siden af siger det: `← start her` ved siden af `► Init`, så `← når Claude har foreslået` ved siden af `► skriv`;
  - under `► Init` hvad rammen mangler (`mangler: …`); et projekt uden nogen vidensbase overhovedet siger „Intet indlæses i hver session endnu.“ over blokken;
  - læringstilstanden og størrelsesgrænserne dukker op, når init har skrevet politikken.
  - Skrevet virker hver skill stadig: blokken guider kun.
  - Når rammen er sat op, viser siden sig fuldt ud, og `► hurtig` pulserer med `← næste: en første dom`, til det første tjek.
  - Med indstillingen Bevægelse slået fra pulserer intet; tegnene bliver.

**Dens indstillinger** står nederst på siden. De er også i `/config`, som „Vidensbase: …“.

| Indstilling | Standard | |
|---|---|---|
| Tjek med | `script` | Hvordan tjekket tæller, når en knap starter det: `script` (Node; præcist, færre tokens) eller `model` (uden Node; flere tokens, mindre præcist). `fra` viser ingen levende tal på siden, kun den seneste rapports, og kører ingen automatik. |
| Automatik | til | Tæller sidens tal om én gang, når en session starter, efter en runde, der redigerede en vidensbasefil, og på sin timer. Problemer sætter et gult `▲` ved siden af `t`. Den læser kun filer og koster ingen tokens. |
| Timer | 10 minutter | Med automatikken slået til tæller den også hvert så mange minutter (0, 5, 10 eller 30), så en ændring foretaget i en anden editor også vises. |
| Autotjek | fra | Med automatikken slået til starter moden selv `► hurtig`, når den finder nye problemer. Den gør det én gang for hver tilstand af vidensbasen, når Claude er inaktiv. **Det koster tokens**: omkring $0.2–0.6 på Claude Opus 5.5 til API-priser. |
| Autolæring | fra | Efter at samtalen er komprimeret, starter moden læringen ved rundens afslutning, én gang pr. komprimering. **Det koster tokens.** Mens den er slået fra, siger et `▲` efter en komprimering, at det måske er værd at køre læringen. |

## Sikkerhed

- **En backup før hver skrivning.** Init, læringen, optimereren og sidens to indstillinger tager alle først en backup af de filer, de vil ændre, til `AI/.kb/backup-<time>/`. Instruktionsfiler er ofte ucommittede eller ignorerede, så man kan ikke stole på, at git henter dem tilbage. En kørsel, der intet ændrede, fjerner sin backup.
- **En vagt efter hver skrivning.** Init og læringen sammenligner filernes linjer før og efter.
  - **For init er disse fejl:**
    - en linje fjernet eller erstattet (en linje flyttet til en anden fil er i orden);
    - en pladsholder, der er efterladt i teksten;
    - en emnefil, der mangler i kortet;
    - en ramme med en del, der mangler.
  - **For læringen er disse fejl:**
    - et menneskes beslutning fjernet;
    - en emnefil uden række i kortet.
  - **En rettelse er tilladt** og anført til loggen.
  - **Optimererens opdeling** holdes som init (en linje må flytte, aldrig forsvinde), og dens oprydning som læringen. Ved en fejl fortryder den selv skrivningen.
  - **Hvad der sker ved en fejl:** skillen retter den fra backuppen og kører vagten igen.
- **Snævre tilladelser.** Hver skill må kun skrive disse filer:
  - tjekket: `AI/.kb/`;
  - init og læringen: `CLAUDE.md`, `AGENTS.md` og `AI/`;
  - og init også `.gitignore`;
  - optimereren: `AI/.kb/` (dens svar); dens script ændrer kun vidensbasen i et `write`-trin, du bad om.
  - Alt andet er ikke forhåndsgodkendt: Claude Codes sædvanlige tilladelsesregler gælder for det.
- **Siden skriver én fil:** politikkens to linjer, på et tryk, efter en backup.
- **Aldrig:** en commit, et push, en ændring af koden eller en kørsel af en build eller en test.

## Krav

- **Claude Code 2.1.328 eller nyere**, med moden installeret.
- **Node.js 22.18 eller nyere** til skillsenes scripts, som kører TypeScript direkte. Uden det:
  - tilbyder tjekket sin modeltilstand;
  - fortsætter init og læringen uden scriptet. De tager stadig først en backup af hver fil, men der er ingen vagt og ingen registreret tilstand, og de siger det.
- Skillsene er almindelige agent-skills. GitHub Copilot CLI indlæste dem i én test, men kun Claude Code er understøttet.

## Omkostninger og data

- **En kørsel er en almindelig runde i din session, på dens model.** Den koster tokens til API-priser eller tæller med mod din plans forbrugsgrænser på et abonnement.
- **Hvad kørsler kostede i vores tests.** Det er målte eksempler, ikke løfter: november 2026, Claude Opus 5.5, API-priser, en håndfuld projekter.
  - en init: $0.6–1.0;
  - en læring: $0.25–0.8;
  - et hurtigt tjek: $0.2–0.6;
  - en optimerers plan: $0.6–0.75; en oprydning: omkring $0.25; et `write`-trin: $0.15–0.45 (runden; selve flytningen er et script);
  - en fuld gennemgang: omkring $3–6 for 115 KB.
- **Automatikken og dens timer læser kun filer og koster ingen tokens.** Kun Autotjek og Autolæring starter kørsler af sig selv, og begge er slået fra som standard.
- **Hvad der læses:**
  - projektets filer;
  - til læringen og den anslåede besparelse Claude Codes lokale udskrifter af dette projekt (`~/.claude/projects/<project>/`);
  - til optimererens plan teksten af de nyeste anmodninger i de udskrifter (højst 30, hver klippet til 400 tegn), som dens stikprøve. Den går til din sessions model som enhver fil, Claude læser; dens rapport rummer kun antal.
- **Hvad der forlader din maskine:** intet ud over din Claude Code-sessions egne modelkald. Se [PRIVACY.md](../PRIVACY.md).

## Hvad den ikke kan endnu

- **Optimererens balance er et overslag.** Dens 4 runder pr. læsning blev kalibreret på to projekter, og dens stikprøve er modellens vurdering af, hvilke filer hver opgave ville læse. Efter en opdeling viser tjekkets afsnit „Topic file reads“ de virkelige læsninger.
- **En emnefil deles kun ved sine overskrifter.** Et afsnit over størrelsesgrænsen uden underafsnit kan ikke deles og beholdes helt; grupperer du det under underafsnit i hånden, kan en senere plan dele det op.
- **En emnefils opdeling sker mere for størrelsesgrænsens skyld end for tokens.** En emnefil betales kun for, når en opgave læser den, så dens overslag er en rettesnor: på vores andet projekt var overslaget for hver foreslået opdeling et lille tab.
- **Tærsklerne og standardstørrelsesgrænserne er skønsværdier.** De kommer fra en håndfuld projekter, fra et tomt til et, hvis kerne var vokset forbi 50 KB.
- **Modellens del af et tjek kan afvige mellem kørsler.** Scriptets del er præcis.
