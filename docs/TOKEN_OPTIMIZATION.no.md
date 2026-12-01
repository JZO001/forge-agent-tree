# Tokenoptimalisering

Vi arbeider med måter å bruke færre tokens i Claude Code på uten å få dårligere svar. Denne siden dokumenterer hver teknikk åpent, slik at hvem som helst kan etterprøve påstandene våre:
- hva vi gjorde;
- hva vi målte;
- hva det kostet;
- hva som gikk galt.

Metodene er skrevet for et hvilket som helst prosjekt. Tallene kommer fra prosjektene vi målte, og er merket som eksempler.

| Teknikk | Status |
|---|---|
| [Optimalisering av kunnskapsbasen](#optimalisering-av-kunnskapsbasen) | **I modden siden 0.2.0.** Fire skills og en side i panelet setter opp et prosjekts kunnskapsbase, sjekker den, holder den oppdatert og optimaliserer den (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md)). En atferdstest på virkelige kodeoppgaver fant oppdelingen trygg for kvaliteten, mens besparelsen avhang av prosjektet ([Eksempel 4](#eksempel-4-atferdstester-på-virkelige-kodeoppgaver-november-2026)), og en uke med virkelig arbeid etter dette repositoriets oppdeling sparte 20% av kostnaden sin ([Eksempel 5](#eksempel-5-en-uke-med-virkelig-arbeid-etter-oppdelingen-november-2026)), så optimalisereren anslår balansen før den deler opp ([Optimalisererens balanse](#optimalisererens-balanse)). Metoden nedenfor virker også for hånd. Ingenting som koster tokens kjører med mindre du starter det, eller slår på en av to innstillinger som er av som standard. |
| [Tokendiett](#tokendiett) | **I modden siden 0.2.0.** En side i panelet måler hva hver forespørsel bærer som et prosjekts økter aldri bruker, tilbyr å utelate de ubrukte verktøyene og MCP-serverne med et trykk, og markerer en agent som stadig løper inn i samme feil (se [TOKEN_DIET.md](TOKEN_DIET.no.md)). Den kaller ingen modell og koster ingen tokens. |
| [Komprimering ved en terskel](#komprimering-ved-en-terskel) | **I modden siden 0.2.0.** Ved slutten av en runde, der konteksten har nådd en terskel (50% som standard) og vokst 200k tokens over den siste bunnen, komprimerer panelet selv (på som standard siden 0.2.1), eller, med den bryteren av, sier det at det lønner seg å komprimere (se [CONTEXT.md](CONTEXT.no.md)). En avspilling av virkelige utskrifter anslo besparelsen til 15–18% av hovedsamtalenes kostnad ved 50%, før det en komprimering mister. |
| [Delegeringshint: modell og effort for deloppgaver](#delegeringshint-modell-og-effort-for-deloppgaver) | **Forskning, avsluttet.** Tre trinn er målt (november 2026). Modellen følger hintet når den delegerer, men den delegerer sjelden, og på oppgaver med én ledetekst sparte delegering ingenting. På søkespørsmål kom den lille modellen på middels effort innenfor baren vår av den store, til 3 % av kostnaden. I en A/B-test på realistiske oppgaver delegerte modellen én gang i 60 økter, og verken hintet eller ruting av modden senket kostnaden ([Hva A/B-testen viste](#hva-ab-testen-viste)). Ingenting er bygd. |

## Optimalisering av kunnskapsbasen

### Problemet

Claude Code laster et prosjekts instruksjonsfil inn i **hver** økt: `CLAUDE.md`, og `AGENTS.md` gjennom den. Hver generelle subagent og hver workflow-agent laster den på nytt. En slik fil vokser med prosjektet, til mesteparten er relevant bare for noen få oppgaver. I det første repositoriet vi målte, hadde den nådd 91 KB, omtrent 30 000 tokens, lastet inn i hver økt og hver agent.

### Tilnærmingen

- **En liten kjerne** som hver oppgave trenger, blir i instruksjonsfilen.
- **Emnefiler** (`AI/*.md`) tar resten, ett emne per fil.
- **Et kart** i kjernen oppgir, for hver emnefil, oppgavene der det er obligatorisk å lese den først.
- **«Always»:** noen få regler som hver oppgave må holde, og som går på tvers av emner, får et énlinjes sammendrag i kjernen, med en henvisning til filen deres.

Hvordan modens skills setter dette opp og holder det i form, står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md). Dette kapittelet dekker to ting til:
- metoden for å flytte en eksisterende instruksjonsfil som har vokst stor, til denne oppbyggingen uten å miste noe;
- hvordan man avgjør om flyttingen lønte seg.

### Metoden

1. **Ta sikkerhetskopi.** Hver kjøring kopierer først filene den skal røre. Instruksjonsfiler er ofte git-ignorert eller ikke committet, så man kan ikke stole på at git gjenoppretter dem.
2. **Ta en beholdning før.** Del kunnskapsbasen opp i atomære enheter, hver en regel, beslutning, et faktum, en lærdom, en prosedyre eller en referanse. Hver enhet har:
   - en setning som sier den;
   - en styrke: must, should eller info;
   - et eksakt sitat fra kilden, med linjen;
   - en dato, hvem som bestemte det, og begrunnelsen, når teksten oppgir dem.

   Et skript sjekker at hvert sitat finnes ordrett i kilden og at hver overskrift og hvert avsnitt er dekket.
3. **Fase 1: flytt ordrett.** Avsnittene flyttes til emnefiler uendret. Bare kjernens kart, énlinjes sammendragene («Always») og arbeidsreglene er ny tekst. Et skript sjekker så at hver ikke-tomme linje i den gamle filen fortsatt finnes, uendret, i de nye filene.
4. **Sammenlign etter.** Fordi flyttingen er ordrett, kan hver enhets siterte linje finnes mekanisk. Lastebetingelsen kommer fra kartet:
   - **beholdt i kjernen:** alltid lastet;
   - **flyttet ned:** lastet bare ved triggeren sin;
   - **utilgjengelig:** ingen trigger leder til den;
   - **tapt.**
5. **Fase 2: komprimer, forsiktig.**
   - **Hva som går:** gjentakelser, utdatert tekst, henvisninger til et avsnitt bare ved tittelen, og ordrikdom.
   - **Hva som blir:**
     - en designbeslutning, selv når koden gjennomfører den, fordi koden ikke viser at den er et krav;
     - hver regel, hvert tall, hver betingelse, begrunnelse og dato.
   - **Endringsloggen:** hver endring føres inn i den, med typen, den gamle teksten ord for ord, den nye teksten og hvorfor.
   - **Sjekken:** et skript sjekker at hver linje i de gamle filene enten fortsatt er der eller forklart i loggen. Det spiller så av loggen: hver loggførte endring, brukt på den gamle teksten, må gi den nye teksten nøyaktig.
6. **Ta kunnskapseksamenen.** De samme spørsmålene går til den gamle og den nye kunnskapsbasen, for å se om modellen fortsatt finner og bruker reglene (detaljer nedenfor).
   - Den er verdt kostnaden etter en oppdeling.
   - Etter en komprimering kjøres den bare på filene som krympet med minst 10 %.

#### Kunnskapseksamenen

- **Spørsmål fra den gamle beholdningen:** noen få om kjernen og om hver emnefil. Vår første eksamen hadde 60 spørsmål, 8 om kjernen og 4 for hver emnefil.
  - **Scenariospørsmål** (44 av de 60): en realistisk liten oppgave der det riktige svaret avhenger av en regel, uten å nevne den. For eksempel: «du legger til `started 3m ago` i en agentrad: hvilken farge får `3m` og `ago`?»
  - **Gjenkallingsspørsmål** (16 av de 60).
  - Hvert spørsmål har en fasit og en «feil hvis»-betingelse.
- **To sandkasser.** Begge er lokale kloner av repositoriet uten remote. Den ene har den gamle instruksjonsfilen, den andre den nye kjernen og emnefilene.
- **Nye headless-økter.** Hvert spørsmål kjører i en ny `claude -p`-økt i hver sandkasse, to ganger:
  - bare verktøyene Read, Grep og Glob er tilgjengelige;
  - ingen MCP-servere, og ingen lagret økt.

  Øktens logg viser hvilke emnefiler modellen leste.
- **Blind vurdering.** En egen økt i en nøytral mappe vurderer de fire svarene på hvert spørsmål mot fasiten. Den ser dem under blandede merkelapper og får aldri vite hvilken kunnskapsbase som skrev hvilket.
- **Regresjon:** den gamle kunnskapsbasen skårer minst et halvt poeng bedre i gjennomsnitt, med bestått som 1, delvis som 0.5 og feil som 0.

### Å anslå besparelsen

Besparelsen kan anslås før oppdelingen, fra prosjektets egen historikk, uten et modellkall. Claude Code beholder en lokal utskrift av hver økt (`~/.claude/projects/<project>/`). Hver modellforespørsel i den registrerer tokenene sine:
- skrevet til prompt-cachen;
- lest fra den;
- ucachet inngang;
- utgang.

Anslaget spiller av det tidligere arbeidet som om den mindre kjernen hadde vært på plass.

- **Forskjellen per lasting (Δ):** hvor mange færre tokens den alltid lastede delen bærer. Filstørrelser gir et gratis anslag; to korte headless-kjøringer, én per oppbygging, måler den.
- **Hvilke forespørsler bærer instruksjonsfilen:**
  - hovedøkten, generelle subagenter og workflow-agenter laster den;
  - innebygde søkeagenter (som Explore og Plan) og veiledningsagenter gjør det ikke.
- **Skrevet eller lest:**
  - Ved en kald start skrives filen til cachen. Det gjelder en ny økt eller agent, den første forespørselen etter en komprimering, og en cache som har utløpt. Med levetiden på én time koster en skriving dobbelt av inngangsprisen.
  - I hver annen forespørsel leses den, til en liten brøkdel av inngangsprisen.
  - Hver forespørsels bruk viser hvilket.
- **Advisoren** leser den videresendte utskriften ucachet, så hver konsultasjon betaler for filen til advisor-modellens inngangspris.
- **Hva som kommer tilbake:**
  - Emnefilene en oppgave leser, blir stående i resten av den konteksten.
  - Å lese dem kan ta ekstra runder, og hver ekstra runde leser hele konteksten på nytt.

**Uten historikk** (et nytt prosjekt, eller en instruksjonsfil kopiert fra et annet prosjekt) er det ingenting å spille av. Sjekken viser da:
- gevinsten per hendelse: en cachet forespørsel, en kald start, en ny agent, en advisor-konsultasjon;
- generiske eksempeløkter, merket som eksempler.

Den sier også at det ennå ikke finnes prosjektdata, og at et ekte anslag er verdt å kjøre etter noen dagers arbeid.

#### Eksempel: det første repositoriet

Dette er en projeksjon, ikke en måling. Den tar to dagers arbeid på repositoriet før oppdelingen ($497 til API-priser) og regner dem om med filstørrelsene etter den.

| Emnefiler lest per kontekst | Nettobesparelse | Forblir positiv så lenge lesingene legger til færre enn |
|---|---|---|
| ingen (øvre grense) | 6.0 % | 12.8 % flere runder |
| 2 | 5.0 % | 10.7 % flere runder |
| 4 | 4.0 % | 8.6 % flere runder |
| alle 13 | −0.2 % | aldri: den taper selv uten ekstra runder |

- **Den øvre grensen i tokens:**
  - 18 % færre skrevet til cachen;
  - 6.5 % færre lest fra den;
  - 6.8 % mindre ucachet advisor-inngang.
- **Lange hovedøkter vinner lite.** Konteksten deres går opp i hundretusenvis av tokens, så 30 000 færre er en liten andel, og cache-lesinger er billige.
- **Kalde starter vinner mest:** nye agenter, headless-kjøringer, en cache som har utløpt. I eksamenens korte headless-kjøringer kostet den nye oppbyggingen 44 % mindre per spørsmål.
- **Å lese hver emnefil taper.** Oppdelingen lønner seg bare når triggerne er presise.
- **Nettoen avhenger av to ting som ennå ikke er målt på virkelig arbeid:**
  - hvor mange emnefiler en kontekst leser;
  - hvor mange runder det legger til.

  En senere måling på virkelige økter med den nye oppbyggingen erstatter disse antagelsene. Som hvert anslag her kjører den bare når du ber om det. En uke etter oppdelingen skjedde det: [Eksempel 5](#eksempel-5-en-uke-med-virkelig-arbeid-etter-oppdelingen-november-2026).

### Hva vi lærte (og hva et verktøy må gjøre)

1. **Flytt ordrett først, komprimer senere.** En ordrett flytting kan bevises tapsfri av et skript: 502 av 502 linjer i vår første oppdeling. Omformulering kan ikke bevises på den måten, så den kommer som nummer to, med en endringslogg, etter at første fase er godkjent.
2. **Ta alltid sikkerhetskopi.** I vårt første prosjekt var instruksjonsfilene git-ignorert, så git ville ikke gjenopprettet dem.
3. **Gi beholdningens vurderere én rubrikk.**
   - Våre seks vurderere, hver på sin egen del, merket mellom 12 % og 85 % av lignende beskrivende tekst «must», så tallene kunne ikke sammenlignes.
   - Å vurdere alt på nytt i én omgang, med én rubrikk og felles eksempler, løste det: 703 must, 4 should, 254 info.
4. **«0 utilgjengelige» beviser ingenting** når kartet og filene kommer fra samme liste: hver fil er tilgjengelig per konstruksjon. Bare atferdstester viser om en trigger utløses for en virkelig oppgave.
5. **Sjekk sammendragslinjene.** Kjernens énlinjes sammendrag er ny tekst. To av våre første sju var unøyaktige mot kilden. Reglene de feilgjengav:
   - modellnavn og tegn oversettes ikke;
   - tre værtegn er det kjente unntaket fra regelen om én celle.
6. **Navngi en trigger etter emne, ikke bare etter filer.**
   - Eksamenen vår fant to triggere som navnga filer, men ikke emnet. Et spørsmål om å logge varsler åpnet aldri varslingsfilen, så modellen kjente ikke en regel som forbyr akkurat den hooken.
   - Å utvide begge triggerne løste det.
   - For en regel på tvers av emner som er kostbar å bryte, virket et énlinjes «Always»-sammendrag i kjernen selv der emnefilen ikke ble åpnet.
7. **En enkelt poengsum kan skjule et kunnskapshull.**
   - På ett spørsmål feilet begge versjonene den strenge fasiten. Men den gamle siterte regelen som forbyr det og varslet om konflikten, mens den nye ikke kjente regelen i det hele tatt.
   - Vurder to ting hver for seg: **kjenner** svaret regelen, og **retter** det seg etter den.
   - Når oppgaven er i konflikt med en regel, teller det som riktig å varsle om konflikten og spørre.
8. **Eksamenen finner også avvik mellom kunnskapsbasen og koden.**
   - I eksamenen vår åpnet den nye versjonen en test og rapporterte hva den virkelig gjør: den tester 7 bredder. Instruksjonsfilen sa «hver bredde fra 36 til 120», og den gamle versjonen gjentok det.
   - Det så ut som en regresjon. Det var en feil regel, og vi rettet teksten.
   - Et verktøy må rapportere slike tilfeller som en egen kategori: kunnskapsbasen og koden er uenige.
9. **Vurderingen er støyende.** Det samme svaret ble vurdert «bestått» én gang og «delvis» én gang, avhengig av svarene som ble vurdert ved siden av. Gjenta hvert spørsmål, minst to ganger per versjon, og tell en regresjon bare når den er konsekvent.
10. **Kjøreren må respektere budsjettet nøyaktig.**
    - Vår første omkjøring telte tidligere kjøringers kostnad to ganger og stoppet etter én kjøring. Vi rettet det.
    - Å kjøre alle første forsøk før noe andre forsøk betyr at et budsjettstopp fortsatt lar hvert spørsmål være besvart én gang i begge versjonene.
11. **Eksperimenter i en sandkasse.** Bruk lokale kloner uten remote, ingen MCP-servere og skrivebeskyttede verktøy, slik at ingen testøkt kan pushe, poste eller skrive noe sted.
12. **Subagenter kan ikke erstatte nye økter.**
    - En subagent arbeider i forelderens mappe, får instruksjonene slik forelderen gjør, og arver rammen dens.
    - Bare en egen headless-økt viser hvordan en ny økt oppfører seg med en gitt kunnskapsbase, og bare den rapporterer eksakte tokens og kostnad.
13. **Vær ærlig om besparelsen.**
    - I hovedsamtalen leses instruksjonsfilen fra cachen, noe som koster en brøkdel av en cent per forespørsel, så besparelsen der er liten.
    - Den er større der mange agenter starter eller cachen går kald, og hver økt får mer plass i konteksten.
    - Vi lover ingen kvalitetsgevinst.
    - På et abonnement kan vi ikke si hvor mye saktere grensene brukes opp.
14. **Den store gevinsten er oppdelingen. Komprimering er en korreksjon.**
    - I begge prosjektene vi målte, kuttet oppdelingen den alltid lastede teksten med 86 % og 69 %.
    - Forsiktig komprimering ga 0.6 % og 2.2 %.
    - Verdien er korrekthet: utdatert tekst, motsigelser og feil henvisninger forsvinner.
15. **Så arbeid i denne rekkefølgen:**
    1. sjekk;
    2. del opp, når kjernen er over størrelsesgrensen sin og mye av den hører bare til ett emne;
    3. så rydd, for hånd eller veiledet.
16. **En kartrad betales for i hver økt.** Gi den bare filen og triggeren. I en av oppdelingene våre kostet en beskrivelse i hver rad 6 KB for sju rader.
17. **Spill av endringsloggen.** En linjesjekk overser en endring som går over flere linjer. Å bruke hver loggførte endring på den gamle teksten må gi den nye teksten nøyaktig.
18. **Oppdelingen skadet ikke kvaliteten på virkelige kodeoppgaver.** På 22 virkelige oppgaver og 44 korte spørsmål i to prosjekter brøt den oppdelte versjonen høyst 0.25 flere regler per kjøring, og mistet aldri en regel konsekvent. To av triggerne dens utløstes ikke for en oppgave de skulle dekket; vi strammet dem inn, og en omkjøring leste begge filene.
19. **Om oppdelingen sparer penger, avhenger av hva en oppgave leser tilbake.** Besparelsen er det som forlater kjernen; kostnaden er det en oppgave leser tilbake, pluss en runde for hver fil den leser. Der 136 KB forlot kjernen, kostet virkelige oppgaver 20 % mindre. Der 35 KB forlot kjernen, og to små filer av den ble lest i hver kjøring, kostet de 15 % mer.
20. **Behold i kjernen det de fleste oppgaver trenger, og legg små filer som leses sammen, i én fil.** En liten fil som hver oppgave leser, sparer ingenting: den havner i konteksten uansett, og koster en runde i tillegg.

### Eksempel 1: den første oppdelingen (dette repositoriet, november 2026)

> Dette repositoriet holder instruksjonsfilene sine, emnefilene sine og optimaliseringens arbeidsmappe lokale (git-ignorert), så filene som er nevnt her, ligger ikke på GitHub. Det er uvanlig: de fleste prosjekter deler kunnskapsbasen sin i repositoriet, og modens init gjør det som standard.

Alle tall kommer fra ett repositorium, Claude Opus 5.5 med brukerens innstillinger, og API-priser. På et abonnement telles det samme arbeidet mot bruksgrensene i stedet.

| | Før | Etter |
|---|---|---|
| Instruksjonsfil alltid lastet | 91 340 byte | 12 740 byte (kjerne) og 13 emnefiler på 3–11 KB |
| Prompt-tokens i en minimal headless-kjøring | 71 962 | 42 031 (**29 931 færre per lasting**) |
| Eksamenspoeng, etter rettelsene i lærdommene ovenfor | 0.96 | **1.00** |
| Eksamenskostnad per spørsmål (gjennomsnitt) | $0.214 | **$0.12** (44 % mindre), med 5.5 runder i stedet for 3.1 |

- **Tallet for prompt-tokens er et brutto tak.** Det kommer fra én kjøring på hver side. Nettobesparelsen per lasting er omtrent 29 900 tokens minus det oppgaven leser fra emnefilene.
- **Claude Code skriver prompt-cachen sin med levetiden på én time.** På Opus 5.5 koster det $8 per million tokens, dobbelt av inngangsprisen. Kostnaden for en kjøring stemte med dette til øret. En kald start koster derfor omtrent $0.24 mindre med den mindre kjernen.
- **Modellen leste emnefilen et spørsmål hørte til i 74–76 % av kjøringene.** Der den ikke gjorde det, svarte den for det meste likevel riktig fra kjernen eller koden.
- **Eksamenens 60 spørsmål er korte spørsmål-og-svar-oppgaver.** En lang arbeidsøkt kan vise et annet forhold.

**Hva det kostet å finne ut:**
- **Beholdningen:** seks parallelle agenter, omtrent 796 000 tokens til sammen, mer enn vårt tidligere anslag for en hel kjøring.
- **Ny vurdering av styrken i én omgang:** omtrent 164 000 tokens.
- **Å skrive eksamenen:** omtrent 203 000 tokens.
- **De to målekjøringene:** $0.62.
- **Eksamenen:** omtrent $45, medregnet kjøringene, vurderingen, en røyktest og et mislykket omkjøringsforsøk vi forkastet.

**Engangskostnaden for beholdningen og eksamenen er reell.** Om optimaliseringen betaler seg selv, må måles på virkelig arbeid, ikke antas; en uke av det er målt i [Eksempel 5](#eksempel-5-en-uke-med-virkelig-arbeid-etter-oppdelingen-november-2026).

### Eksempel 2: komprimering av den samme kunnskapsbasen (november 2026)

To dager etter oppdelingen hadde kunnskapsbasen vokst til 115 KB. Vi kjørte fase 2 på den, forsiktig, slik [metoden](#metoden) beskriver, i en sandkassekopi: ett modellkall per fil, hvert returnerte den nye teksten og endringsloggen sin.

Hva det ble av det:
- **44 endringer:** 16 henvisninger navngir nå en fil, 14 gjentakelser ble en henvisning til filen som har regelen, 9 utdaterte avsnitt og 5 ordrike.
  - Ett av de utdaterte avsnittene var en ekte feil i kjernen: den telte fortsatt språkene fra før ett ble lagt til.
- **Bare 0.6 % mindre** (654 byte av 114 KB). Kjernen ble ikke kortere i det hele tatt. Gevinsten er kvalitet, ikke tokens.
- **Sjekken av kunnskapsbasen hadde forutsagt dette.** Den sjekken er nå skillen `forge-kb-check` (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md)). Dommen dens om kjernen var «rydd opp for hånd», ikke «del opp» eller «komprimer».
- **28 av de 1 162 enhetene i beholdningen fikk ordlyden berørt.** En uavhengig gjennomgang fant 27 av dem i den nye teksten, omformulert eller slått sammen. Den 28. var en setning historie, fjernet med vilje og loggført. Ingen regel ble svekket.
- **Vi hoppet over hele eksamenen.** Etter vår egen regel kjører den bare på filer som krymper med minst 10 %, og ingen gjorde det.
- **Kostnaden:** $7.90 (beholdningen av det som var lagt til siden oppdelingen $1.45, komprimeringen $5.56, den uavhengige sjekken $0.89).

**Hva vi lærte:** å komprimere en nylig oppdelt, for hånd vedlikeholdt kunnskapsbase gir lite. Vi ventet at det ville lønne seg på en som hadde vokst ukontrollert lenge. På et andre, større prosjekt gjorde det heller ikke det (nedenfor).

### Eksempel 3: et andre, større prosjekt (november 2026)

Vi prøvde de samme trinnene på en kopi av et andre, større prosjekt. Det er et privat, så her oppgis bare tall; filene, beholdningene og rapportene dets blir i sandkassen. Kjernens instruksjonsfil hadde vokst til 50.8 KB, 3.3 ganger standard størrelsesgrense på 15 KB. Emnefilene dets rommet 1.56 MB til.
- **Fase 1 på kjernen** (en ordrett flytting til nye emnefiler):
  - Oppdelingskartet kom fra de to kjøringene av sjekken av kunnskapsbasen, slått sammen og avgjort av ett modellkall. Et skript flyttet så teksten.
  - **Kjernen gikk fra 50.8 KB til 15.5 KB (−69 %).** Sju nye emnefiler tok resten, og en linjesjekk fant alle 368 linjene.
  - Sjekkens dom endret seg fra «del den opp ytterligere» til «rydd opp i den».
- **En feil på veien.** I vårt første forsøk ble kjernen 19.3 KB, fordi hver nye rad i kartet hadde en lang beskrivelse: 6 KB for sju rader. En kartrad betales for i hver økt, så den bærer nå bare tittelen og triggeren.
- **Fase 2, forsiktig, på én emnefil på 25 KB: bare 2.2 % mindre.**
  - 7 endringer: 3 gjentakelser og 4 utdaterte avsnitt. Ett av dem var en ekte motsigelse: en gammel regel mot en senere beslutning, som sjekken også hadde rapportert. Den senere beslutningen ble stående, og endringen ble loggført.
  - Av filens 216 enheter i beholdningen fikk 9 ordlyden berørt: 7 er der, og 2 ble fjernet med vilje.
- **En bedre sjekk.** Linjesjekken vår flagget 3 linjer som uloggførte. Bare slutten på hver var endret, og den loggførte endringen gikk over flere linjer. Så nå spiller vi også av loggen. Den ga den nye teksten nøyaktig, her og for alle 14 filene i det første repositoriet.
- **Kostnaden:** $4.73 (oppdelingskartet $1.06, sjekken $0.45, fase 2 $3.22).

**Hva begge prosjektene viser:**
- oppdelingen ga den store gevinsten: −69 % av den alltid lastede teksten her, −86 % i det første repositoriet;
- forsiktig komprimering ga lite i tokens i begge (0.6 % og 2.2 %).

Lærdommene 14 til 17 ovenfor kommer fra disse to prosjektene.

### Eksempel 4: atferdstester på virkelige kodeoppgaver (november 2026)

Eksamenen i Eksempel 1 stilte korte spørsmål. Denne testen ga begge oppbyggingene av den samme kunnskapsbasen virkelige kodeoppgaver: den samme committen, den samme ledeteksten, Claude Opus 5.5 på high effort, hver oppgave to ganger per oppbygging, hver kjøring i en ny headless-økt i sitt eget git worktree.

- **De to oppbyggingene:**
  - **én fil:** kjernen med hver emnefil lagt ved ordrett; en linjesjekk beviste at hver linje var der;
  - **oppdelt:** kjernen med kartet sitt, og emnefilene ved siden av.
- **Hva vi målte:**
  - **Virker det:** prosjektets egne sjekker (her typesjekk, validering og 711+ tester; i det andre prosjektet bygget og testene dets).
  - **Fulgte den reglene:** en liste med 8 til 12 regler per oppgave, skrevet før kjøringene, vurdert av et blindt modellkall som så diffene under tilfeldige bokstaver.
  - **Hva det kostet,** og den største konteksten i kjøringen.
  - **Hvilke emnefiler den leste.**
- **Dommens regel ble fastsatt på forhånd.** Oppdelingen «lønner seg» hvis den bryter høyst 0.5 flere regler per kjøring, aldri mister en regel konsekvent (brutt i begge kjøringene sine mens enfilsversjonen brøt den i ingen), virker ikke dårligere, og koster ikke mer.

| | Dette repositoriet | Det andre prosjektet |
|---|---|---|
| Kjerne, én fil / oppdelt | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Forlot kjernen | 136 KB | 35 KB |
| Korte spørsmål (kostnad) | −44 % (eksamenen, Eksempel 1) | −18 %; hver oppbygging ga 1 svakere svar av 22 |
| Virkelige oppgaver | 3 oppgaver × 2 oppbygginger × 2 kjøringer | 2 oppgaver × 2 oppbygginger × 2 kjøringer |
| Virkelige oppgaver, kostnad | **−20 %** | **+15 %** |
| Virkelige oppgaver, største kontekst | −29 % | +9 % |
| Regler brutt per kjøring, oppdelt minus én fil | +0.17 | +0.25 |
| Konsekvente mangler | ingen | ingen |
| Virker | alle 12 kjøringer besto hver sjekk | hver kjøring vurdert «god» |
| **Dom** | **lønner seg** | **lønner seg ikke, på kostnad alene** |

**Hvorfor kostnaden snudde:**
- I dette repositoriet leste en oppgave 4 eller 5 emnefiler, 27–46 KB, langt mindre enn de 136 KB oppdelingen hadde tatt ut av kjernen.
- I det andre prosjektet hadde bare 35 KB forlatt kjernen. En backend-oppgave leste 6 eller 7 filer tilbake, én om gangen, og trengte 12 til 22 runder til. Hver runde leser den cachede konteksten på nytt: 1.35 millioner cachede tokens i stedet for 1.0 million.
- To små regelfiler, omtrent 3 KB hver, ble lest i alle fire oppdelte kjøringer, backend og frontend likt. I praksis trenger hver oppgave dem; i kjernen ville de kostet mindre.
- På korte spørsmål var oppdelingen billigere i begge prosjektene, fordi det er få runder og hvert kall bærer den mindre kjernen.

**To triggere bommet, så ble de rettet.** I dette repositoriet ble to emnefiler ikke lest i noen av de to kjøringene av oppgaven de hørte til: den ene oppgaven endret en eksisterende hook uten å legge til en, den andre endret en rad som panelets andre utseende også tegner. Ingen av dem førte til flere brutte regler enn enfilsversjonen. Vi utvidet begge triggerne til å navngi disse tilfellene, og en omkjøring av begge oppgavene leste begge filene ($4.10).

**Feil i målingen:**
- **Vurdereren kuttet lange differ.** Én oppgaves differ var omtrent 140 KB, fordi et språks ord står på én lang linje, og vurdereren vår kuttet inndataene ved 60 KB. Først ble hver kjøring av den oppgaven vurdert med 5 brutte regler, fordi diffen «ikke viste» arbeidet. Kjøreren parer nå en lang endret linje med sin gamle versjon etter nøkkel, og viser bare oppføringene som endret seg (omtrent 31 KB, ingenting kuttet). Den oppgaven ble vurdert på nytt.
- **En maskinsjekk var for streng.** Den forventet en endret språkfil. Én kjøring gjenbrukte i stedet et eksisterende ord, noe den blinde vurdereren med rette godtok.
- **Resultatet av en tørrkjøring lå i den virkelige resultatmappen,** så den virkelige runden ville hoppet over det spørsmålet. Tørrkjøringer skriver nå til sin egen mappe.
- **Et prosessglipp, ikke et kunnskapshull:** i omkjøringen kjørte én kjøring ikke typesjekken etter sin siste endring, og lot en typefeil stå i sin egen nye test. Regelen den brøt, står i kjernen, i begge oppbyggingene.

**Kostnaden:** omtrent $65 til API-priser: de virkelige oppgavene og vurderingen deres $26.0 her og $19.6 i det andre prosjektet, de korte spørsmålene $13.7, triggeromkjøringen $4.10, og forberedelsene omtrent $1.6.

**Hva det betyr for et verktøy:** å dele opp er trygt for kvaliteten, men besparelsen må anslås før oppdelingen. Anslaget veier det som forlater kjernen mot det prosjektets oppgaver ville lest tilbake. En del som de fleste oppgaver trenger, blir i kjernen, og små deler som leses sammen, havner i én fil.

### Eksempel 5: en uke med virkelig arbeid etter oppdelingen (november 2026)

Projeksjonen under [Å anslå besparelsen](#å-anslå-besparelsen) måtte anta hvor mange emnefiler en kontekst leser, og hvor mange runder det legger til. En uke etter oppdelingen i [Eksempel 1](#eksempel-1-den-første-oppdelingen-dette-repositoriet-november-2026) spilte vi av ukens virkelige arbeid i dette repositoriet fra de lokale utskriftene dets, uten et modellkall. Hver modelliterasjon telles slik den kjørte, med kjernen og emnefilene som var lest så langt, i konteksten sin. Mot dette står kjernen som én fil, som bærer hver emnefil i hver iterasjon, til prisen den iterasjonen betalte for prompten sin.

| | En uke med virkelig arbeid (2026-11-22 til 2026-11-29) |
|---|---|
| Kontekster som bærer kunnskapsbasen | 125: 34 hovedøkter mellom komprimeringer, 82 subagenter, 9 workflow-agenter |
| Modelliterasjoner | 5 339 |
| Den faktiske kostnaden deres, til API-priser | $603.74, og $22.78 for advisoren |
| Iterasjoner som skrev prompten til cachen | 6.7% (3.4% i de to dagene projeksjonen spilte av) |
| Emnefiler lest av en hovedøkt | 2.5 i gjennomsnitt, 1 i medianen; ingen i halvparten av dem |
| Emnefiler lest av en subagent | høyst 1; ingen i 34 av 91 |
| Runder som bare leste emnefiler | 29, 0.5% av iterasjonene, $3.20 |
| **Nettobesparelsen av oppdelingen** | **$122.61, 20.3% av den faktiske kostnaden** (32.6% som øvre grense, med hver emnefil i dagens størrelse) |

- **Tre til fem ganger projeksjonen,** som ga 4–6%. Forskjellen er de kalde startene: nye subagenter, og en cache som utløp under en lang pause, skrev hele prompten til cachen dobbelt så ofte som i de to dagene projeksjonen spilte av. En skriving koster 25–40 ganger så mye som en lesing for de samme tokenene.
- **Lesingene forble få.** Halvparten av hovedøktene leste ingen emnefil, og rundene som bare leste én, var 0.5% av arbeidet. Ingen av de to risikoene projeksjonen nevnte, dukket opp i løpet av en hel uke.
- **Andelen beveger seg med arbeidet.** Etter seks dager var den 23.8%. Den siste dagens lange hovedsamtale, med flere hundre tusen tokens kontekst, bar kunnskapsbasen som en liten del av prompten sin, og fjorten oversettelsesagenter leste hver sin emnefil.
- **Begrensningene:** emnefilene vokste i løpet av uken, og størrelsen deres på hvert tidspunkt er anslått langs en rett linje mellom tre målte punkter; uken var ikke gjennomsnittlig (mange subagenter, live-sjekker, oversettelser); og målingen gjelder kostnaden, ikke kvaliteten, som Eksempel 4 målte.

### Optimalisererens balanse

Skillen `forge-kb-optimize` (0.2.0) bygger inn lærdommen fra Eksempel 4. Før den foreslår en oppdeling, anslår den balansen for én økt i prosjektet:
- **Utvalget:** prosjektets nyeste 30 forespørsler, fra de lokale utskriftene dets. Modellen sier hvilke av de planlagte filene hver oppgave ville lest; en oppgave hvis tekst ikke sier noe om emnet, utelates. Uten registrert arbeid skriver modellen selv 15 typiske oppgaver.
- **Gevinsten:** hver flyttet fil sparer tokenene sine i hver forespørsel i en økt som ikke leser den.
- **Kostnaden:** en økt som leser den, betaler **4 ekstra runder**, hver leser øktens kontekst på nytt; og hver ny fils kartrad lastes inn i hver økt.
- **Reglene:** en fil som halvparten av oppgavene ville lest, blir i kjernen; små filer som leses sammen, blir til én.
- **Dommen:** en oppdeling foreslås fra en nettobesparelse på 10 % av det kjernen koster en økt.

**Kalibreringen, gratis, på kjøringene fra Eksempel 4.** Hver kjøring telte som én oppgave i utvalget, med filene den virkelig leste:

| Ekstra runder per lesing | Dette repositoriet | Det andre prosjektet |
|---|---|---|
| 1 | +66 % | +27 % |
| 2 | +63 % | +17 % |
| 3 | +60 % | +6 % |
| **4** | **+57 %: del opp** | **−4.7 %: behold** |
| 6 | +52 % | −26 % |

- 4 er det minste hele tallet som gir begge prosjektene sitt målte fortegn. Kjøringene selv tok 1.8 og 2.9 ekstra runder per lesing.
- Med reglene brukt beholdt det andre prosjektet sine to alltid leste regelfiler i kjernen og foreslo ingen oppdeling. Dette repositoriets tre kodeoppgaver endret alle panelet, så tre emnefiler ble lest i hver kjøring, og reglene ville beholdt dem i kjernen.
- **Et utvalg av virkelig arbeid betyr noe.** I dette repositoriets egne registrerte økter (24 av dem) ble ingen emnefil lest av mer enn 21 % av øktene. Tre oppgaver som alle berører det samme området, er et dårlig utvalg.

**Valideringen** (headless-kjøringer, $3.23):

| Tilfelle | Resultat |
|---|---|
| Dette repositoriets gamle enfilskjerne (91 KB) | «del den opp», +49.6 %: kjernen 89.5 → 10.3 KB, 8 nye filer; skrivingen flyttet 509 av 509 linjer ord for ord |
| Det andre prosjektets opprinnelige kjerne (50.8 KB) | «la den være», +6.2 %: reglene hver oppgave trenger, ble i kjernen; rådet er å heve størrelsesgrensen |
| En liten, ryddig kunnskapsbase (2.9 KB) | ingenting å dele opp; hele gjennomgangen fant ingenting å rette |
| Dette repositoriets oppdelte kunnskapsbase | oppryddingen rettet sjekkens 4 utdaterte henvisninger med 2 endringer; loggen ble spilt av nøyaktig |

Fire små feil kjøringene viste, ble rettet: et skript startet gjennom feil skallverktøy, en subagent som prøvde en skallkommando i stedet for å lese, en uklar melding for en tom liste med endringer, og en liste som viste de første 80 tegnene av en lang linje, så en endring midt i den ikke ble vist.

**Emnefiler over størrelsesgrensen sin (0.2.1).** På det andre prosjektet var kjernen i orden etter oppdelingen, men emnefilene dets hadde vokst til 1.7 MB, 14 av dem over størrelsesgrensen sin på 25 KB, og ingen knapp rørte dem. Optimalisereren deler nå opp også dem, ett nivå og etter avsnitt, slik en økt først hadde gjort for hånd på brukerens forespørsel. Hva prosjektet, og valideringen og live-sjekken på en kopi tatt før den manuelle oppdelingen, viste:
- **Kjernens plass betyr noe.** På kopien beholdt den første planen hver flytting fra den manuelle oppdelingen og gikk mye lenger: 62 nye filer, der setningene i kartet ville ha tatt kjernen over størrelsesgrensen. Fire av punktene ble skrevet. Etter at den fikk vite hvor mye plass kjernen har, foreslo den neste planen 7 nye filer: kjernen vokste fra 19.1 til 19.6 KB, innenfor grensen sin på 20 KB. Av 13 filer over grensen delte den opp 5 og beholdt 8 hele, hver med begrunnelse (ett avsnitt uten underavsnitt, eller lest av ingen registrert økt).
- **En emnefils oppdeling gir lite i tokens.** En emnefil betales for bare når en oppgave leser den. Hver av de 5 oppdelingene ble anslått som et lite tap, mellom 8k og 128k tokens per økt ($0.00–0.03), og ble foreslått bare for størrelsesgrensens skyld. Størrelsesgrensen har likevel en grunn: Claude Codes Read-verktøy returnerer omtrent 25k tokens om gangen, så en større fil leses aldri hel.
- **Sjekken gikk i ring.** På prosjektet talte den, etter den manuelle oppdelingen, 67 gjentakelser: 42 var overskrifter som en oppdeling med vilje lar stå, 4 var de nye filenes innledende linjer, 1 var et flyttet avsnitts henvisning, 19 var oppføringer av samme form som oppryddingen allerede hadde beholdt to ganger, og 1 var en ekte gjentakelse som ble beholdt med vilje. Sjekken holder nå overskrifter og innledende linjer utenfor, og et funn som oppryddingen beholder, registreres og holdes utenfor dommen til teksten endres. På kopien, etter rettelsene, falt dommen til ro etter én opprydding.
- **Én runde, ikke to.** Den første live-planen etterlot 5 filer over grensen etter oppdelingen, så neste sjekk ba om enda en plan. En oppdeling som etterlater en fil over grensen, må nå enten dele videre eller si hvorfor den filen forblir hel, og en oppdeling personen utelater, registreres som beholdt hel.
- **Kostnaden:** valideringen på en kopi, $11.21 i headless-kjøringer; live-sjekken, omtrent $5.

### Begrensninger i dette eksperimentet

- **Én modell.** Eksamenen stilte korte spørsmål; atferdstesten (Eksempel 4) ga virkelige kodeoppgaver, men bare 2 eller 3 oppgaver per prosjekt, hver kjørt to ganger per oppbygging.
- **Eksamenen kjørte bare på det første repositoriet.** Det andre prosjektet ble sjekket av en maskin og av en uavhengig modellgjennomgang, og deltok i atferdstesten.
- **Fase 2 er kjørt** forsiktig, på det første repositoriets oppdelte kunnskapsbase og på én emnefil i det andre prosjektet.
- **Besparelsesanslaget er en projeksjon av tidligere arbeid,** ikke en måling av arbeid gjort med den nye oppbyggingen.
- **Vurdereren er selv en modell.**
- **Optimalisererens balanse er kalibrert på to prosjekter** og en håndfull kjøringer. Etter en oppdeling måler seksjonen «Topic file reads» i sjekken de virkelige lesingene.
- **Neste:** virkelige arbeidsøkter med den nye oppbyggingen, målt fra de lokale utskriftene.

### Hvor dataene går

- **Alt kjører på maskinen din,** gjennom din egen Claude Code. Modellkallene er de Claude Code gjør for deg; modden sender ingenting andre steder.
- **Besparelsesanslaget** leser bare Claude Codes lokale utskrifter av prosjektet, og gjør ingen modellkall.
- **Sikkerhetskopiene, beholdningene, rapportene, anslagene og eksamensresultatene** blir i prosjektet (`AI/.kb/`).
- **Ingenting committes eller pushes** av prosedyren.
- **Det samme gjelder modens skills** (se [PRIVACY.md](../PRIVACY.md)).

## Tokendiett

### Problemet

Hver forespørsel bærer øktens verktøy, ikke bare samtalen: de innebygde verktøyenes beskrivelser, en linje for hvert verktøy som kan lastes ved behov (de fleste MCP-serveres verktøy), MCP-serverenes instruksjoner, lista over skills, de egendefinerte agentene. Prompt-cachen gjør dette billig etter den første forespørselen, ikke gratis: det leses fra cachen i hver forespørsel, skrives på nytt hver gang en økt eller en agent starter eller cachen utløper, og hver subagent bærer sin egen kopi. I et gitt prosjekt brukes mye av det aldri.

### Hva vi målte først

Claude Codes lokale utskrifter registrerer, ved siden av samtalen, formen på hver forespørsel: systemblokkene, den fulle verktøylista og listene den legger ved. Så hva et prosjekt bærer og hva det bruker, kan måles gratis, uten en forespørsel til API-et.

I repositoriet vi målte (30 interaktive økter over ti dager, omtrent 12 900 forespørsler) bar den nyeste forespørselen:

| Hva hver forespørsel bærer | Størrelse | Aldri brukt i disse øktene |
|---|---|---|
| Verktøyenes skjemaer (21) | ~24.2k tokens | 4 innebygde verktøy, ~3.6k tokens |
| Lista over verktøy lastet ved behov (366 navn) | ~3.9k tokens | 15 hele MCP-servere, omtrent 110 verktøy, ~1.2k tokens |
| MCP-serverenes instruksjoner (5) | ~2.2k tokens | alle |
| Lista over skills (47) | ~6.1k tokens | 42 av dem |
| Lista over egendefinerte agenter (7) | ~1.1k tokens | de fleste |

Omtrent 4.8k tokens per forespørsel kunne utelates trygt (de ubrukte innebygde verktøyene og de ubrukte serverenes linjer), omtrent 7k med serverenes instruksjoner. Med omtrent 9 000 forespørsler i uken og cachens lesepris for modellen som ble brukt, er det omtrent $9–13 i uken, pluss en cache-skriving per økt. Det er en nedre grense: subagenter bærer de samme verktøyene.

De samme utskriftene viser hvor ofte en agent satt fast: over 142 interaktive økter i 24 prosjekter på samme maskin, ga en avspilling av løkkeregelen vår **0.28 «ser ut til å sitte fast»-vinduer per 10 økter**. Av de fire var tre ekte (den samme MCP-tidsavbruddet fire eller fem ganger), ett et grensetilfelle. Og den fant nesten ingen miljøfakta verdt å lære (et program som mangler, og formen som virker): ikke ett ble bekreftet i tre økter. Utvalget er én nøye persons arbeid, for det meste på en stor modell; andre kan se mer av begge deler.

Så før vi bygde, fastsatte vi beslutningstall: løkketegnet ville få en lyd og et varsel bare over ett fastlåst vindu per 10 økter, og miljøfakta ville bygges bare hvis de dannet seg i en tredjedel av prosjektene med fem økter eller mer. Ingen av delene skjedde: bare løkketegnets teller ble bygd, og faktaene venter.

### Hva det gjør med cachen å utelate et verktøy

Vi sjekket med headless-kjøringer på en liten modell, omtrent $0.04 til sammen:

- **En mod kan ta et verktøy ut av økten** (hooken `tool.list`): den neste forespørselen bærer 3 skjemaer færre, eller for en MCP-server, verktøyenes linjer i lista ved behov (92 navn i stedet for 111). Serverenes instruksjoner blir stående: de kan bare måles.
- **En samtale som pågår, beholder verktøyene den allerede har deklarert** til neste komprimering, og cachen dens holder. Verktøy som bare var listet, forlater lista i neste runde, med en kort merknad lagt til samtalen, ikke en omskriving.
- **En gjenopptatt samtale skriver heller ikke om cachen sin.**
- **En linje i lista ved behov koster 10–11 tokens** (40–45 tegn).

Så verktøyene utelates bare på et trykk, og siden sier at endringen gjelder fra neste økt eller komprimering.

### Når et verktøy foreslås

Et verktøy foreslås bare når minst 10 interaktive økter over minst 14 dager har vært uten det siden siste bruk; et sjeldent verktøy som er dyrt å savne, krever tre ganger så mye. Arbeidsflaten, personens egne verktøy og nettet foreslås aldri.

**En lærdom fra byggingen:** målingen beholder de nyeste 30 øktene, og et travelt prosjekt fyller 30 økter på omtrent en uke (ti dager i repositoriet vårt, åtte i et annet). Så «14 dager» kunne aldri oppfylles, og ingenting ville noen gang blitt foreslått. Den fulle historikken er for stor til å leses på nytt og på nytt (flere hundre megabyte til noen gigabyte med utskrifter per prosjekt). Løsningen beholder i stedet en liten hovedbok: hver økt som er lest, med dagen sin, og hvert verktøys siste bruksdag, i 60 dager. Den fylles av den samme inkrementelle lesingen, og lar belegget spenne over flere dager enn vinduet. På en ny installasjon kommer det første forslaget når to ukers historikk har samlet seg.

**Hva vi så live:**

- Målingen leste 362 MB utskrifter på omtrent to sekunder; den neste lesingen, uten noe nytt, var umiddelbar.
- Et utelatt verktøy forsvant fra en ny økts verktøyliste: motorens logg sa `6 removed`, og antallet MCP-verktøy i kontekstfordelingen falt med det utelatte serverens fem verktøy.
- En bryter virker med en gang: med verktøy utelatt ber en mods start eller omlasting motoren om øktens verktøy på nytt; antallet gikk fram og tilbake mellom de to tallene mens bryteren ble slått.
- To atferder i motoren formet koden: motoren ber om verktøylista høyst én gang per runde, så et verktøy som gjenopprettes rett etter å ha blitt utelatt, kommer tilbake først i neste runde; og en mods egen lesing av verktøylista hopper over modens egen hook, så målingen utelater det som ble utelatt, fra sin egen oversikt.

### Regelbelegg for kunnskapsbasen

Kunnskapsbasens læring kan nå gi en regel om en kommando eller miljøet en detektor: mønstre på skallkommandoene og utdataene deres for når regelen gjelder, når den holdt, og når den ikke gjorde det. Læringens skript tar en detektor bare der den holdt i minst to av prosjektets økter, og sjekken teller hver i de nyeste 30 interaktive øktene (se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.no.md#regelbelegg)).

En betalt validering på et lite prosjekt med en felle ($0.76 til sammen, november 2026): to økter på en liten modell kjørte testene med en kommando som feiler der, og fant formen som virker; læringen, på en stor modell, skrev oppføringen med belegget og en detektor, og skriptet tok den på fire økter. Skillens første ordlyd gjorde detektorens «contradicted»-mønster til nettopp feilen som lærte regelen, noe som bekrefter den; ordlyden ble rettet, og en omkjøring ga en korrekt detektor. Da øktene ikke møtte noen felle, skrev læringen ingenting, slik terskelen dens sier.

### Hva den ikke gjør

Den kaller ingen modell, endrer ingenting uten et trykk, rører aldri verktøyene til en samtale som pågår, skriver ingen fil for dem, og stopper aldri en agent. Hva den leser og beholder, står i [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Komprimering ved en terskel

### Problemet

Hver forespørsel leser hele samtalen fra prompt-cachen. Per token er det billig, men det betales på nytt i hver forespørsel, så en lang samtale koster mer for hver runde. En komprimering erstatter samtalen med et sammendrag, og hver forespørsel etter den bærer mindre. Claude Code komprimerer selv bare nær vinduets grense (ved 93–97% i utskriftene våre) eller etter omtrent en time uten aktivitet. På et vindu på 1M kan en samtale bære flere hundre tusen tokens lenge før det.

En komprimering har sin pris også: et sammendragskall, en ny bunn skrevet til cachen, en ventetid (83 sekunder i medianen), og detaljer som går tapt, så Claude kan lese filer på nytt. Spørsmålet var om det lønner seg å komprimere tidligere, og fra hvilket punkt.

### Hva vi målte først

Claude Codes lokale utskrifter registrerer hver forespørsels forbruk, og hver komprimering med tokens før og etter den. Så regelen kunne spilles av gratis, før noe ble bygd:

- **Avspillingen:** hver hovedsamtale, forespørsel for forespørsel, med regelen sjekket ved slutten av hver runde. Claude Codes egne komprimeringer blir stående der de var, som virkelige nullstillinger.
- **Prisen på en innsatt komprimering:** å lese konteksten til cachens lesepris, et sammendrag på størrelse med medianen av de virkelige komprimeringene (25k tokens) til utgangsprisen, og å skrive den nye bunnen til cachen.
- **Bunnen**, det en forespørsel bærer rett etter en komprimering (mest verktøyene og instruksjonene): medianen av bunnene som ble sett etter virkelige komprimeringer, minst øktens minste forespørsel pluss sammendraget. Dette er det forsiktige valget; å telle bare det siste endret resultatet med mindre enn ett prosentpoeng.
- **Besparelsen:** hver senere forespørsel betaler ikke for tokenene komprimeringen tok ut, til prisen den faktisk betalte for dem (cache-lesing, cache-skriving eller inngang), og advisorens kall det samme, opp til deres egen inngang.

**Repositoriet vi målte** (60 dager: 29 hovedsamtaler, 6 362 forespørsler, $961 til API-priser med advisoren; 26 virkelige komprimeringer):

| Terskel | Nye komprimeringer | Prisen deres | Besparelse (forespørsler + advisor) | **Netto** | Andel av kostnaden | Ventetid lagt til |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Alle prosjekter på samme maskin** (131 hovedsamtaler, 80 av dem på et vindu på 1M, 78 778 forespørsler, $11 811 til API-priser; 252 virkelige komprimeringer, 231 av dem Claude Codes egne), med en sperre på 200k tokens:

| Terskel | Nye komprimeringer | **Netto** | Andel av kostnaden | Ventetid lagt til |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Vi fastsatte beslutningstallet før avspillingen: funksjonen skulle bygges bare hvis en terskel mellom 30% og 60% sparte mer enn 10% av hovedsamtalenes kostnad. Alle gjorde det. Under 40% vokser besparelsen knapt, mens komprimeringene og ventetiden gjør det; 50% forblir standard.

**Hva avspillingen ikke ser:** filene som leses på nytt etter en komprimering, detaljene som går tapt, og svarenes kvalitet. Heller ikke ventetiden på subagenter som jobber, som bare senker antallet komprimeringer. Så tallene er en øvre grense for pengene, og sier ingenting om kvaliteten. Derfor kom panelet først med et tips som standard (0.2.0); siden 0.2.1 komprimerer det selv som standard, og én bryter henter tipset tilbake.

### Regelen

- **Terskelen:** en andel av kontekstvinduet, 50% som standard, fra 20% til 90% i trinn på 5, eller av.
- **Sperren:** konteksten må også ha vokst 200k tokens over den siste bunnen. Bunnen i avspillingen var 67–139k tokens, 7–14% av et vindu på 1M, men 35–70% av et på 200k, så uten sperren ville en lav terskel komprimere et vindu på 200k etter hver runde. Med den kvalifiserer et vindu på 200k nesten aldri, og der er Claude Codes egen komprimering nok. På et vindu på 1M betyr sperren sjelden noe over 30%.
- **Aldri over 90%:** der kommer Claude Codes egen komprimering først.
- **Bare ved slutten av en runde, målt:** ikke mens en subagent eller en workflow-kjøring jobber (resultatet ville komme inn i en samtale som allerede er oppsummert), ikke mens en komprimering venter eller kjører, og ikke innen 10 minutter etter den siste.
- **Som standard av seg selv (siden 0.2.1):** modden kjører `/compact` selv, uten lyd eller toast. Med den automatiske bryteren av, et tips: `▾` i toppen pulserer, kontekstens side sier hva det sparer en forespørsel å komprimere nå (tokenene over bunnen til cachens lesepris), og en lyd og en toast kommer én gang per syklus.
- **To profiler:** de globale innstillingene, eller øktens egne, som gjelder som standard siden 0.2.1. En økt beholder en kopi av begge ved starten, så en endring gjort i en annen økt når bare nye økter, og en `/resume` fortsetter med det økten hadde.

### Hva live-sjekken viste

En live-sjekk på et vindu på 1M kostet omtrent $4.70 i alt, det meste for å fylle konteksten:

- **En ny økt** startet på 77.8k tokens (8%), så bunnen var 77.8k, og ingen tips kunne komme under omtrent 28% (bunn + 200k), uansett terskel.
- **Å fylle konteksten** ved å lese tre store kildefiler tok den til 452k tokens for $3.42. Vi hadde anslått omtrent 220k tokens og $2–2.50: fil-leseren nummererer hver linje, og teksten i oversettelsesfilene er tokentett, så det ble 374k.
- **Tipset** kom ved slutten av neste runde, ved 45% med en terskel på 40%: en toast om at det sparte omtrent $0.07 per forespørsel å komprimere (374k tokens over bunnen til $0.20 per million), lyden, den pulserende `▾`, og den gule linjen på siden. Runden etter gjentok verken toasten eller lyden.
- **Den automatiske komprimeringen** kjørte ved slutten av neste runde da bryteren var på: 452 567 tokens ned til 17 005 på 48 sekunder, for omtrent $0.41. Neste forespørsel målte den nye bunnen, 78.1k.

Fire ting den lærte oss, hver rettet før utgivelsen:

- **Modden bestemmer bare ved slutten av en runde**, der en fersk måling kommer inn og Claude er ledig. Å slå på den automatiske modusen gjorde ingenting før neste svar var ferdig, noe som så ut som en feil. Sidens rad `Neste` sier nå hva som kommer når konteksten er forbi punktet (`ved rundens slutt: komprimering`, `ved rundens slutt: tips`, eller `nådd` når tipset har kommet), ikke bare hvor punktet ligger.
- **Mellom en komprimering og neste forespørsel** finnes det ingen bunn ennå. Siden sa `ingen ennå`, som ble lest som en feil; nå sier den `måles ved neste forespørsel`.
- **Kontekstens `~`** (et anslag til en forespørsel måler den) forsvant da kontekstens rad flyttet til siden, så siden viste anslaget som en måling; den er tilbake.
- **Tipsets lyd** fulgte den globale innstillingen i stedet for profilen som gjelder, så en økts egen profil kunne ikke stille den; nå følger den profilen, slik toasten gjorde.

### Hva den ikke gjør

Den leser ingen fil og gjør ingen nettverkskall. Uten den automatiske bryteren kjører den ingenting: komprimeringen er din å bekrefte. Med den kjører den `/compact` som om det var skrevet, bare ved slutten av en runde, og aldri mens en agent jobber.

## Delegeringshint: modell og effort for deloppgaver

> **Forskning, avsluttet.** Ingenting er bygd. Tre trinn i planen nedenfor er kjørt: bæretesten ([Hva bæretesten viste](#hva-bæretesten-viste)), stigen for modell og effort ([Hva stigen viste](#hva-stigen-viste)) og A/B-testen på realistiske oppgaver ([Hva A/B-testen viste](#hva-ab-testen-viste)). A/B-testen fant ingen besparelse, så det siste trinnet kjøres ikke.

### Ideen

Når en forespørsel kan deles opp, kunne modellen gi deler av den til subagenter, og gi hver del en modell og et effort-nivå som passer den. Et søk gjennom filer eller en database trenger ikke den mest kapable modellen på sin høyeste effort.

Hintet ville nå modellen på en av tre måter (se nedenfor):
- sammen med forespørselen, som en kort merknad modden legger til;
- i prosjektets instruksjoner;
- eller modden bruker det selv, etter typen agent.

Dette er den slanke motsatsen til en «alt parallelt»-modus:
- den gjelder bare når oppdeling gir mening;
- den bruker få agenter;
- hver agent får den billigste innstillingen som fortsatt gjør delen godt.

### Hvor pengene går

Tallene kommer fra dette repositoriets lokale Claude Code-logger, til API-priser, før noen endring:
- **Omtrent 80 % av kostnaden var hovedsamtalen,** og omtrent 20 % subagentene.
- **Mer enn halvparten av all kostnad var å lese konteksten på nytt fra prompt-cachen.** Å skrive til cachen var omtrent en fjerdedel. Hele utgangen, tenkingen medregnet, var omtrent en femtedel.
- **Subagentenes tenking var omtrent 4 % av kostnaden.**
- **Modellen valgte aldri selv en modell eller effort for en subagent.** Hver subagent arvet hovedmodellen og øktens effort.

Hva dette betyr for de mulige gevinstene:
- **Å senke subagentenes effort har et lavt tak alene.** Det har et høyere bare hvis det også kutter runder og lesing, og det vet vi ikke ennå.
- **En billigere modell for søke- og forskningssubagenter har et høyere tak.** En liten models tokens koster en brøkdel av en stors.
- **Delegering som holder hovedkonteksten liten, sikter på den største blokken,** men det er en hypotese, ikke et funn. Å delegere koster også noe: hver subagent starter kald, med systemprompten og prosjektets instruksjoner.

### Tre måter å bære hintet på

1. **En linje i prosjektets instruksjonsfil.**
   - Claude Codes verktøyinstruksjoner lar modellen sette en subagents effort bare når brukeren, prosjektets instruksjoner eller en skill ber om det, så dette er en akseptert kilde.
   - Andre verktøy som leser `AGENTS.md`, ser det også.
2. **En kort merknad modden legger ved en ledetekst en person skrev.** Den legges aldri ved motorens egne meldinger, og den blir stående i samtalen, så dens egen kostnad måles også.
3. **Ruting av modden selv, etter agenttype, uten ledetekst:** for eksempel søkeagenter på en mindre modell. Den avhenger ikke av modellens skjønn.

En workflow startes bare når brukeren ber om en med egne ord. Et hint kan på det meste få modellen til å tilby en.

### Hva vi vil måle

**Hypoteser:**
- Søkeoppgaver på en mindre modell eller på lavere effort besvares like riktig, til en mye lavere totalkostnad.
- De tre bærerne er forskjellige i hvor ofte modellen setter en modell eller en effort der den bør, og lar dem være der den ikke bør.
- Med hintet delegerer modellen oppgaver som egner seg for oppdeling og ikke de andre, uten å øke totalkostnaden.
- Delegering får hovedkonteksten til å vokse saktere.
- Kvaliteten faller ikke.

**Trinn:**
1. **En bæretest** (gjort, se nedenfor): setter modellen en modell eller en effort, med hver bærer? Dette trinnet trenger ingen vurdering.
   - Den sammenligner også et hint på hver ledetekst med et hint én gang per økt.
   - Den sjekker om en tillatelse gitt på forhånd i panelet er nok til å starte en workflow.
2. **Effekten av komprimering** (droppet etter trinn 1): følger modellen fortsatt et hint etter at samtalen er komprimert? Hvis ikke, kunne modden gjenta hintet etter en komprimering.
3. **En stige for modell og effort** (gjort, se nedenfor):
   - flere modeller og effort-nivåer mot en grunnlinje på søkeoppgaver;
   - hovedsamtalens effort på enkle oppgaver.
4. **En A/B-test på realistiske oppgaver** (gjort, se nedenfor): egnet for oppdeling og ikke, med og uten hintet.
5. **Virkelig arbeid** med innstillingen på (droppet etter trinn 4: det finnes ingen innstilling).

**Regler for hvert trinn:**
- Totalkostnaden per oppgave teller (runder og lesing medregnet), ikke bare tenketokens.
- Korrekthet vurderes blindt, og hvert tilfelle kjører to ganger.
- Hvert trinn har en stoppregel, og budsjettet godkjennes før det kjører.
- Testene kjører i en sandkassekopi uten remote og uten MCP-servere.

Ingenting leveres med mindre målingene viser en gevinst uten tap av kvalitet. Hvis det leveres, er det en innstilling, av som standard. En visning av kostnad per modell er ikke en del av det.

### Hva bæretesten viste

**Hvordan den kjørte.**
- I en kopi av dette repositoriet uten remote og uten MCP-servere, gjennom Claude Codes kommandolinje (`claude -p`), på den største modellen på sin høye effort-innstilling, med skrivebeskyttede verktøy.
- Hintet var ett kort avsnitt: del uavhengige oppslag på tvers av flere filer ut til subagenter; vanlig søk og lesing på den lille modellen på lav effort; å vurdere eller endre kode på mellommodellen på middels effort; den store modellen for vanskelig resonnering; gjør en oppgave som ikke lar seg dele, selv.
- Fire oppsett:
  - uten hint;
  - hintet som en linje i prosjektets instruksjonsfil;
  - hintet lagt ved hver ledetekst en person skrev;
  - hintet lagt ved én gang per økt.
- To slags oppgaver:
  - små i økter på seks ledetekster: tre søk på tvers av filer, tre spørsmål om én fil;
  - tre store oppgaver som deler seg godt etter fil, hver i en økt for seg, med og uten hintet, to ganger. De var å liste hver eksporterte funksjon i kildemappen, å kartlegge hva hver testfil dekker, og å sjekke 21 oversettelsesfiler for manglende nøkler.
- En tillatelse gitt på forhånd til å starte en workflow ble prøvd på oversettelsesoppgaven.
- **34 kall, $12.73 til API-priser.**

| Oppsett | Kall | Kall som delegerte | Subagenter | Modell og effort satt | Kostnad |
|---|---|---|---|---|---|
| små oppgaver, alle fire oppsett | 20 | 0 | 0 | – | $4.00 |
| store oppgaver, uten hint | 6 | 0 | 0 | – | $3.39 |
| store oppgaver, hint på hver ledetekst | 6 | 2 | 9 | 9 av 9 | $3.15 |
| oversettelsesoppgave, workflow tillatt på forhånd | 2 | 2 | 2 | 2 av 2 | $2.20 |

**Hva vi fant.**
- **Når modellen delegerte, fulgte den alltid hintet.** Alle 11 subagentene ble startet med den lille modellen og lav effort, slik hintet sa. I de tidligere loggene satte ikke ett av 346 subagentkall en modell eller en effort.
- **Den delegerte sjelden.**
  - På de små oppgavene gjorde den det aldri. Det er et rimelig valg: noen få søk besvarte dem.
  - På de store oppgavene delegerte den 2 ganger av 6, og ikke på den samme oppgaven: den første kjøringen delte funksjonslisten, den andre oversettelsessjekken.
- **Å delegere kostet mer her, ikke mindre.** De to delegerte kallene var 4 % og 22 % dyrere enn den samme oppgaven uten hintet (gjennomsnittet av to kjøringer), og tregere.
  - Én innebygd søkeagent kjører allerede på den lille modellen, så å sette den endret ingenting.
  - Hver subagent starter kald, og det kostet mer enn den mindre hovedkonteksten sparte.
- **Hintets effekt på kostnaden lå innenfor støyen.**
  - Den første kjøringen av de store oppgavene var 27 % billigere med hintet, og gjentakelsen 17 % dyrere; begge til sammen, 7 % billigere.
  - Det samme oppsettet varierte med 25–40 % mellom to kjøringer.
- **En workflow tillatt på forhånd ble aldri startet.** Modellen startet i stedet en enkelt subagent. Så standarden blir et tilbud: modellen kan foreslå en workflow, og personen starter den.
- **Svarene stemte overens** i hvert par. Korrekthet ble ikke vurdert i dette trinnet.

**Hva det betyr.**
- Et hint bærer faktisk en modell og en effort til subagentene, noe ingenting gjorde før.
- På oppgaver som får plass i én ledetekst, senket det ikke kostnaden. En mindre hovedkontekst kan bare lønne seg i en lang økt.
- Det er spørsmålet for A/B-testen på realistiske oppgaver (trinn 4). Komprimeringstrinnet (trinn 2) ble droppet: med så sjelden delegering kunne et svinnende hint ikke måles.

**Feil.**
- **Kostnadstellingen.** Testkjøreren vår telte først hvert gjenopptatte kalls kostnad slik den ble rapportert. Det tallet er øktens løpende sum, så budsjettet så brukt opp ved $4 og kjøreren stoppet tidlig. Ett oppsett kjørte bare to av sine seks små ledetekster. Rettet: hvert kall teller nå differansen.
- **En tidlig konklusjon.** Vi leste den første kjøringens 27 % som en trend; gjentakelsen viste at det var støy.

### Hva stigen viste

**Hvordan den kjørte.**
- I den samme sandkassekopien, hvert spørsmål i en ny headless-økt med skrivebeskyttede verktøy, på en gitt modell og effort (`--model`, `--effort`). Modellene: Claude Haiku 5.5 (liten), Sonnet 5.5 (middels) og Opus 5.5 (stor).
- 20 søkespørsmål om dette repositoriet (hvor en funksjon er, hva en verdi er, hva en liste inneholder), hvert med en fasit kontrollert mot koden.
- 10 enkle oppgaver i hovedsamtalen (en funksjons verdi for en inndata, et sammendrag av en fil, et lite regulært uttrykk eller en liten funksjon).
- Hvert spørsmål to ganger på hver innstilling; svarene vurdert blindt, alle svarene på et spørsmål blandet sammen.
- **360 kjøringer og 32 vurderinger, omtrent $12.40.**

| Søkespørsmål | Poeng | Kostnad per kjøring | Tid |
|---|---|---|---|
| Liten modell, lav effort | 0.90 | $0.002 | 6 s |
| **Liten modell, middels effort** | **0.95** | **$0.002** | 6 s |
| Middels modell, lav effort | 0.95 | $0.024 | 6 s |
| Middels modell, middels effort | 0.95 | $0.015 | 6 s |
| Stor modell, lav effort | 1.00 | $0.051 | 8 s |
| Stor modell, middels effort | 1.00 | $0.043 | 10 s |
| Stor modell, ekstra høy effort (grunnlinjen) | 1.00 | $0.053 | 12 s |

På de enkle oppgavene i hovedsamtalen skåret den store modellen 1.00 på lav, middels og høy effort, og 0.95 på ekstra høy, der den gjorde én ekte feil. Middels var billigst, 27 % under ekstra høy.

**Hva vi fant.**
- **Baren vår er den billigste innstillingen innenfor 0.05 av grunnlinjen.** For søk er det den lille modellen på middels effort: 97 % billigere og dobbelt så rask.
- **Når den lille modellen tok feil, tok den feil med selvtillit.** På et indirekte spørsmål (hvor panelet kjører en kommando som om den var skrevet), svarte den to ganger at det aldri gjør det. Mellommodellens bom var hull, ikke feil: en manglende funksjon, en gal telling. Der en selvsikker feil koster mye, er mellommodellen det tryggere valget, fortsatt 55–73 % billigere.
- **Effort gjorde ingen forskjell for den store modellen på søk.** Lav og middels var like nøyaktige som ekstra høy, med færre runder og mindre tid. Kostnadsforskjellene mellom dem (4–18 %) ligger innenfor støyen: den innstillingen som kjører først, betaler for å skrive prompt-cachen.
- **På enkle oppgaver i hovedsamtalen hjalp ikke ekstra høy effort.**

**Hva det betyr.** En billigere modell for søkesubagenter, og en lavere effort, beholdt kvaliteten på disse spørsmålene. Det er argumentet for neste trinn, A/B-testen på realistiske oppgaver. Hvis det holder der også, ville modens rutingsinnstilling starte fra disse innstillingene. Den ville være av som standard, som alt her. A/B-testen fant ingen besparelse: modellen delegerte nesten aldri ([Hva A/B-testen viste](#hva-ab-testen-viste)).

**Feil.**
- **To fasiter var for strenge.** De straffet de grundigere svarene: den ene navnga en andre funksjon som med rette tar del i avgjørelsen, den andre listet også en standardverdi som er beholdt i koden. I den første vurderingen satte dette grunnlinjen på 0.93, under mellommodellen. Vi kontrollerte begge fasitene mot koden på nytt, rettet dem (de gamle er beholdt), og vurderte de to spørsmålene på nytt for omtrent $0.20. En fasit bør ikke utelukke et annet riktig svar; «feil hvis» bør bare navngi en ekte feil.

**Begrensninger.** Ett lite repositorium, korte spørsmål, to kjøringer per innstilling. Kostnaden ved å starte en subagent er ikke med i disse tallene; bæretesten målte den.

### Hva A/B-testen viste

**Hvordan den kjørte.**
- Hver økt i en fersk kopi av dette repositoriet med kunnskapsbasen, uten remote og uten MCP-servere, gjennom `claude -p`, på den store modellen på ekstra høy effort: den innstillingen dette arbeidet skal gjøre billigere. Verktøyene: lesing, skriving, skallet for testene, og subagenter; ingen workflows.
- Tre armer:
  - **uten hint og uten ruting** (grunnlinjen);
  - **hintet på hver ledetekst en person skrev,** med stigens innstillinger: søk og lesing på den lille modellen på middels effort; å vurdere eller lese kode, der en selvsikker feil koster mye, på mellommodellen på middels effort; en oppgave som ikke lar seg dele, gjøres i hovedsamtalen;
  - **ruting av modden, uten hint:** hvis modellen starter en subagent på egen hånd, setter en testmod modellen og effort for den etter typen (søkeagenter: den lille modellen, generelle agenter: mellommodellen, begge på middels effort); andre agenter arver.
- 10 oppgaver, hver en økt på to eller tre ledetekster, formet etter dette repositoriets virkelige forespørsler:
  - 5 som deler seg godt, gjennomganger på tvers av koden: hvor modden kjører en kommando eller en prosess, og hva som skjer når en av dem feiler; reglene for de 24 språkene; hva kunnskapsbasens verktøy skriver; hva testene dekker; fargene og bevegelsen. Svarene deres ble vurdert blindt mot fasiter.
  - 5 som endrer én ting: flytt en seksjon i README-en, endre en engelsk etikett, tickerens intervall, legg til en test, endre en ungarsk etikett. Etter hver økt sjekket et skript endringen, typesjekken og hver test.
- Hver oppgave to ganger i hver arm: **60 økter.** Armene byttet på, så prompt-cachen favoriserte ingen. Alle seks svarene på et spørsmål ble vurdert sammen, blandet og merket med bokstaver: 17 spørsmål hadde en fasit.
- **$44.88 for øktene og omtrent $2.67 for vurderingen, omtrent $47.60 i alt,** under et hardt tak på $80.

| Arm | Kostnad | Per økt | Mot grunnlinjen | Billigere oppgaver | Poeng | Subagenter | Hovedkontekst på sitt høyeste |
|---|---|---|---|---|---|---|---|
| Uten hint, uten ruting | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Hint på hver ledetekst | $15.14 | $0.76 | 4 % dyrere | 5 av 10 | 0.97 | 1 | 59k |
| Ruting av modden | $15.20 | $0.76 | 5 % dyrere | 4 av 10 | 0.97 | 0 | 59k |

Poengsummen teller de blinde vurderingene og maskinsjekkene sammen; 1.00 betyr at alt er riktig.

**Hva vi fant.**
- **Modellen delegerte én gang i 60 økter.** Med hintet, på den tredje ledeteksten i gjennomgangen av farger og bevegelse, startet den én subagent på mellommodellen på middels effort, slik hintet sa, for $0.18. Uten hintet delegerte den aldri, så rutingen hadde ingenting å rute.
- **Ingen av armene var billigere.** Begge kostet 4–5 % mer enn grunnlinjen, og hver var billigere i bare 4 eller 5 av de 10 oppgavene. Oppgave for oppgave gikk forskjellen fra 23 % billigere til 33 % dyrere, i begge retninger i begge armene. Det er spredningen mellom to kjøringer som bæretesten så (25–40 %), ikke en effekt av armen.
- **Kvaliteten holdt.** Hver maskinsjekk besto i alle 60 øktene. De blinde vurderingene skilte seg med ett eller to ufullstendige svar mellom armene, noe som ligger innenfor vurdererens egen inkonsistens (se Feil).
- **Hovedkonteksten holdt seg liten,** 58–59k tokens på sitt høyeste i hver arm. Om delegering holder konteksten i en lang økt mindre, kunne ikke ses: det var verken en stor kontekst eller delegering.

**Hva det betyr.**
- Etter stoppregelen vår (minst 10 % billigere totalt og i minst 6 av de 10 oppgavene, poengsummen høyst 0.05 lavere, ingen maskinsjekk brutt) vinner verken hintet eller rutingen. **Ingenting er bygd,** og trinn 5, virkelig arbeid med innstillingen på, kjøres ikke: det finnes ingen innstilling å slå på.
- På denne typen arbeid valgte den store modellen å gjøre arbeidet i sin egen kontekst, og svarene viser at den gjorde rett i det. En besparelse gjennom delegering krever delegering, og et kort hint fikk det ikke til.
- Stigens funn står seg for alle som delegerer med vilje: søkesubagenter på den lille modellen på middels effort svarte nesten like godt til en brøkdel av kostnaden.

**Feil.**
- **Vurdererens format.** Fire av de 17 vurderingskallene ga ingen brukbar vurdering: vurdereren svarte i ren tekst i stedet for den forespurte strukturen, og merket svarene «Answer A» i stedet for «A». Kjøreren vår leste ingen av delene, så den første rapporten hvilte på 13 spørsmål. Kjøreren godtar nå begge, og vi vurderte de fire på nytt; de bortkastede kallene kostet omtrent $1.
- **Vurdererens konsistens.** To svar på det samme spørsmålet, ett fra grunnlinjen og ett med hintet, gjorde den samme glippen: de sa at ingenting skriver `.gitignore`, mens oppsettet legger til en linje i den. Den endelige vurderingen merket det ene som ufullstendig og godkjente det andre; et tidligere forsøk som vi forkastet, hadde underkjent ett av dem. En forskjell på ett eller to svar mellom armene ligger innenfor denne støyen.
- **Fordelingen mellom hovedsamtalen og subagentene.** En prøvekjøring viste at en subagent som jobber i forgrunnen, ikke alltid skriver sine egne meldinger inn i øktens logg, så loggen alene kan telle subagentene for lavt. Totalen var riktig. Kjøreren tar nå også vare på kostnaden per modell som Claude Code rapporterer til slutt.

**Begrensninger.** Ett repositorium, ti oppgaver, to kjøringer hver, én modell på én effort. Økter på to eller tre ledetekster er ikke lange; i en lang økt, eller med større oppgaver, delegerer modellen kanskje oftere (i bæretesten delegerte store oppgaver 2 ganger av 6). Hintet fulgte hver ledetekst; et hint én gang per økt ble ikke prøvd, siden dette allerede ga nesten ingen delegering.
