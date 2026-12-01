# Baza znanja

> **Novo u 0.2.0.** Četiri skilla i jedna stranica u panelu postavljaju, provjeravaju, dopunjuju i optimiziraju upute koje Claude Code učitava u svaku sesiju projekta. Pokreću se samo kad ih ti pokreneš ili kad uključiš jednu od dviju postavki koje su prema zadanim vrijednostima isključene. Dijelovi koji još nisu izgrađeni navedeni su pod [Što još nema](#što-još-nema).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: baza znanja, 1 minuta 19 sekundi"></a><br>Video duljine 1:19 s engleskom naracijom.</p>

Claude Code u svaku sesiju učitava projektnu datoteku s uputama. To je `CLAUDE.md` zajedno sa svakom datotekom koju uvozi. Svaki podagent opće namjene i svaki agent workflowa učitava je iznova. Takva datoteka raste dok se najveći dio ne odnosi na zadatke koji nisu onaj pred nama.

Baza znanja je drži malom. Ima dva dijela:
- **jezgru** koja treba svakom zadatku;
- **datoteke tema** koje zadatak čita samo kad ih treba.

Jezgra sadrži **kartu**, koja navodi zadatke koji moraju pročitati svaku datoteku teme.

Metoda koja stoji iza toga, mjerenja i njihov trošak nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#optimizacija-baze-znanja).

## Sadržaj

- [Raspored](#raspored)
- [Zašto jezgru držati malom](#zašto-jezgru-držati-malom)
- [Prvi koraci](#prvi-koraci)
- [Skillovi](#skillovi)
  - [forge-kb-init: postavljanje](#forge-kb-init-postavljanje)
  - [forge-kb-check: je li u formi?](#forge-kb-check-je-li-u-formi)
  - [forge-kb-learn: neka stalno raste](#forge-kb-learn-neka-stalno-raste)
  - [forge-kb-optimize: podijeli gdje se isplati, sredi](#forge-kb-optimize-podijeli-gdje-se-isplati-sredi)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Dvije postavke smjernica](#dvije-postavke-smjernica)
- [Stranica u panelu](#stranica-u-panelu)
- [Sigurnost](#sigurnost)
- [Zahtjevi](#zahtjevi)
- [Trošak i podaci](#trošak-i-podaci)
- [Što još nema](#što-još-nema)

## Raspored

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

- **Jezgra je `AGENTS.md`**, a `CLAUDE.md` je samo uvozi, jer `AGENTS.md` čitaju i drugi alati za kodiranje.
- **Karta je ono što čini da sve radi.** Svaki redak navodi datoteku teme i zadatke koji je moraju prvo pročitati, na primjer „zahvaćanje u tijek plaćanja ili povrat novca”. Navedi zadatke i temu, ne samo datoteke: u našim je testovima okidač koji je navodio samo datoteke zakazao kod zadatka koji se ticao njihove teme.
- **„Always”** sadrži nekoliko pravila u jednom retku koja mora poštovati svaki zadatak, svako s uputom na datoteku s pojedinostima. Ovdje pripada pravilo koje je skupo prekršiti i koje presijeca teme. Takav je redak djelovao čak i kad datoteka teme nije bila otvorena.
- **Podijeli je.** Commitaj `CLAUDE.md`, `AGENTS.md` i `AI/`, kako bi svi koji rade na projektu dobili iste upute. Samo `AI/.kb/` ostaje izvan verzioniranja. To init postavlja, osim ako ne zatražiš drukčije.

## Zašto jezgru držati malom

- **Svaki redak jezgre plaća se iznova i iznova.**
  - Kad krene sesija ili agent ili kad istekne predmemorija prompta, jezgra se upisuje u predmemoriju. Claude Code koristi jednosatni vijek predmemorije, a upis u nju košta dvostruku cijenu ulaza.
  - Pri svakom drugom zahtjevu jezgra se čita iz predmemorije po malom djeliću cijene ulaza.
- **Dobitak je najveći ondje gdje mnogo konteksta kreće hladno:** podagenti, agenti workflowa, izvođenja bez sučelja, predmemorija koja je istekla. U dugom razgovoru jezgra se čita iz predmemorije, što je jeftino, pa je ušteda ondje mala. Svaka sesija ipak dobiva prostor u kontekstu.
- **I čitanje datoteka tema košta.** Datoteka teme koju zadatak pročita ostaje u njegovu kontekstu, a čitanje može zahtijevati dodatne krugove. Podjela se isplati samo kad su okidači precizni. Ako svaki zadatak čita svaku datoteku teme, ništa se ne štedi.
- **Bez obećanja.**
  - Ne obećavamo bolje odgovore.
  - Na pretplati ne možemo reći koliko se sporije troše limiti korištenja.

## Prvi koraci

1. **Instaliraj mod** (vidi [README](README.hr.md#instalacija)). Skillovi dolaze s njim.
2. **Otvori stranicu.** U mapi projekta otvori panel i pritisni `t` (stranica optimizacija). Dok baza znanja nije postavljena, njezin redak kaže `nije postavljeno · ← počni ovdje ▸`. Pritisni ga.
   - Ili upiši `/forge-agent-tree:forge-kb-init`: Claude Code navodi skillove pod imenom dodatka.
3. **Slijedi blok `Prvi koraci`.** Numerira korake i označava onaj koji treba napraviti: korak pulsira, a znak pokraj njega to kaže (`← počni ovdje`). Provjera, Učenje i Optimizacija otvaraju se kad Init upiše okvir: jezgru sa smjernicama. Računa se i jezgra bez pravila učenja; stranica tada kaže da Claude uči samo na zahtjev.
4. **Pritisni `► Init`.**
   - Pregleda projekt i u jednoj poruci postavi nekoliko pitanja. Na svako se može preskočiti, a i „zadane vrijednosti” je odgovor.
   - Zatim predlaže datoteke: njihovo stablo, svrhu i okidač svake datoteke te nacrt jezgre. Još ništa ne upisuje.
5. **Odobri.** Pročitaj prijedlog, zatim pritisni `► upiši` (pulsira, `← kad Claude predloži`) ili ponovno pokreni skill s `write`.
   - `► upiši` pojavljuje se čim završi krug inita, i nakon njegovih pitanja: stranica ne razlikuje pitanja od prijedloga. Pritisni ga kad Claude predloži datoteke.
   - Ako `write` nije ništa upisao, `► upiši` vraća se jednom, za slučaj da je Claude umjesto toga predložio. Drugi `write` koji ništa ne upiše znači da nije bilo što upisati i gumb se više ne vraća.
   - Zašto drugi pritisak: dopuštenja skilla traju samo za krug u kojem je pokrenut.
   - Običan „da” također radi, ali tada te Claude Code traži dopuštenje prije svakog upisa.
6. **Od tada** vidi se cijela stranica:
   - `► brza` pulsira, uz `← sljedeće: prva ocjena`, do prve provjere. Provjerava bazu znanja i daje ocjenu;
   - učenje je održava ažurnom (vidi [dolje](#forge-kb-learn-neka-stalno-raste)).

## Skillovi

Svaki skill izvodi se kao običan krug tvoje sesije, na njezinu modelu, kao da si ga upisao. Gumbi panela upisuju ga umjesto tebe. Dok je Claude zauzet, Claude Code stavlja pokretanje u red do kraja kruga.

### forge-kb-init: postavljanje

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Ono što baza znanja dodaje nije sažetak koda: kod opisuje sam sebe, a kopija se od njega udaljava. Init upisuje tri stvari:
1. **Okvir:**
   - jezgru s kartom, pravila za njezino održavanje i pravilo za učenje;
   - `CLAUDE.md` koji samo uvozi jezgru;
   - smjernice;
   - datoteke tema za područja projekta.
2. **Ono što znaju samo ljudi:** čemu projekt služi, odluke i zašto, i što ne treba raditi. Dolazi iz tvojih odgovora, nikad iz nagađanja.
3. **Minimalnu kartu projekta:** samo ono što se sporo otkriva. To znači kako izgraditi, testirati i pokrenuti projekt, njegove ulazne točke i kratku tablicu glavnih mapa.

**Koraci:**
1. **Pregled.** Čita što Claude Code učitava, datoteke tema, smjernice, datoteke s uputama drugih alata, manifeste, CI, dokumente i mape te veličinu i starost povijesti.
2. **Intervju**, svako pitanje može se preskočiti:
   - čemu projekt služi i za koga;
   - jezik na kojem razgovara s tobom (prema zadanom, onaj na kojem pišeš) i jezik baze znanja (prema zadanom, engleski);
   - dosadašnje odluke, što se ne smije raditi i što se neće graditi;
   - način rada;
   - konvencije koje kod ne pokazuje;
   - treba li bazu znanja držati izvan verzioniranja (prema zadanom, ne);
   - način učenja (prema zadanom, piše samostalno).
3. **Prijedlog** i zaustavljanje dok ga ne odobriš.
4. **Upis**: najprije sigurnosna kopija, zatim datoteke, zatim zaštitna provjera (vidi [Sigurnost](#sigurnost)).

**Na projektu koji već ima upute:**
- **Nikad ne prepisuje.** Ono što dodaje ide uz postojeći tekst, a zaštitna provjera kontrolira da je svaki redak koji je ondje bio i dalje ondje. Redak je mogao i prijeći u drugu datoteku.
- **`CLAUDE.md` sa sadržajem** ima svoj tekst prenesen od riječi do riječi u `AGENTS.md` i postaje uvoz.
- **Postojeći `AGENTS.md` ili smjernice ostaju.** Predlažu se samo dijelovi okvira koje im nedostaju, u njihovu vlastitom glasu.
- **Datoteke s uputama drugih alata** (Copilot, Cursor, Gemini) se čitaju: njihova projektna pravila predlažu se za jezgru, uz izvor. Nijedna se ne briše.
- **Ne dijeli i ne sređuje.** Predlaže provjeru, koja kaže treba li ijedno od toga.

**Na drugom jeziku** svaka se datoteka piše na tom jeziku, uz jednu iznimku: redak smjernica s ograničenjima veličine ostaje na engleskom, jer ga alati čitaju.

### forge-kb-check: je li u formi?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Provjerava jezgru i datoteke tema te daje ocjenu.

**Što provjerava:**
- **Broji skripta,** točno i besplatno:
  - veličine, naspram ograničenja veličine projekta;
  - ponavljanja, od riječi do riječi;
  - mrtve reference na datoteke i staze koje ne postoje te na odjeljak samo po naslovu (`see "Sounds"`) kad taj odjeljak stoji u drugoj datoteci, kako ih podjela ostavlja;
  - ignorira li verzioniranje `AI/.kb/`;
  - što se promijenilo otkako je baza znanja zabilježena, primjerice novi odjeljak dodan na kraj jezgre.
- **Ocjenjuje model:**
  - ponavljanja drugim riječima;
  - zastarjeli tekst;
  - proturječja;
  - koji dijelovi jezgre pripadaju samo jednoj temi: udio jezgre koji bi se mogao podijeliti.
- **Uz `thorough`** provjerava i do 10 tvrdnji naspram koda.

**Samo čita.** Piše svoje izvješće i ništa drugo, pod `AI/.kb/`: `check-<time>.md` s `.json` uz njega i `check-latest.json` za panel.

**Ocjene:**

| Ocjena | Kad | Što učiniti |
|---|---|---|
| ▲ **Podijeli** | Jezgra je iznad svojeg ograničenja veličine, a polovica ili više mogla bi se podijeliti. Ova ocjena ima prednost pred ostalima. | Pokreni [optimizator](#forge-kb-optimize-podijeli-gdje-se-isplati-sredi): najprije procjenjuje bilancu i premješta tekst od riječi do riječi samo gdje se to isplati. |
| ▲ **Podijeli dalje** | Isto, ondje gdje datoteke tema već postoje. | Isto. |
| ✓ **Ostavi tako** | Jezgra je unutar svojeg ograničenja veličine, s najviše 5 nalaza ponavljanja ili zastarjelog teksta i bez greške. | Ništa. Izvješće navodi nalaze, ako ih želiš ispraviti. |
| ✓ **Ostavi tako, iznad ograničenja** | Isto, ali je jezgra iznad svojeg ograničenja. | Podigni ograničenje veličine jezgre na vrijednost koju izvješće predlaže: veličina jezgre plus desetina, zaokruženo na 5 KB. Koristi redak stranice `Ograničenje veličine jezgre` ili uredi redak smjernica. |
| ▲ **Sredi ručno** | Više od 5 nalaza ili greška, ali ukupno najviše 10. | Ispravi navedene nalaze (svaki dolazi s `file:line`) ili zatraži od Claudea da ih ispravi. |
| ▲ **Sredi** | Ukupno više od 10. | Pokreni optimizator s `tidy`: predlaže izmjenu za svaki nalaz i primjenjuje one koje zadržiš. |

- **Greška se računa bez obzira na veličinu:** mrtva referenca, proturječje ili tvrdnja koju kod opovrgava.
- **Posljednje četiri ocjene vrijede** kad je jezgra unutar svojeg ograničenja veličine ili iznad njega s manje od polovice koja bi se mogla podijeliti.
- **Pragovi** (5, 10 i polovica) su vrijednosti procjene. Postavljeni su na nekoliko projekata i isti su za svaki projekt.

**Što ocjena izostavlja** (novo u 0.2.1):
- **Naslovi i uvodni redak podijeljene datoteke** ne računaju se kao ponavljanja: podjela namjerno ostavlja naslov premještenog odjeljka na njegovu starom mjestu.
- **Nalaz zadržan namjerno:** nalaz koji je sređivanje optimizatora ostavilo kakav jest, s razlogom, bilježi se u `AI/.kb/kept.json`. Izvješće ga navodi pod „Kept on purpose” i ocjena ga izostavlja dok se njegov tekst ne promijeni. Tako se ocjena ustali nakon jednog sređivanja.
- **Referenca preko starog mjesta premještenog odjeljka** i dalje vodi onamo, preko napomene ostavljene na njegovu mjestu. Izvješće je navodi za sređivanje, koje je može usmjeriti na novu datoteku.
- **Datoteke tema iznad svojeg ograničenja veličine** navode se s korakom koji ih dijeli (`plan` optimizatora). Datoteka koju je plan zadržao cijelu navodi se zasebno, s razlogom.

**Procijenjena ušteda.** Izvješće procjenjuje i što bi podjela uštedjela. Ponavlja zabilježeni interaktivni rad projekta iz Claude Codeovih lokalnih zapisa, kao da su dio jezgre koji se može podijeliti već bili u datotekama tema.
- To je projekcija, ne mjerenje, a ocjena o njoj ne ovisi.
- Projekt bez povijesti dobiva dobitak po događaju (zahtjev iz predmemorije, hladan start, novi agent) i primjer dana, označene kao takve.

**Čitanja datoteka tema.** Ondje gdje datoteke tema postoje, izvješće iz istih lokalnih zapisa broji i koliko je od najnovijih interaktivnih sesija (do 30) pročitalo svaku datoteku teme. Datoteka pročitana u barem polovici njih, kad ima 10 sesija, navodi se: možda pripada u jezgru. To je mjerenje, samo se navodi, a ocjena o njemu ne ovisi. Broje se samo čitanja glavne niti, ne podagentova.

**Dva načina brojanja:**
- **`script`** (zadano): broji Node. Točno je i troši manje tokena.
- **`model`**: model broji sam, bez potrebe za Nodeom. Košta više tokena i manje je točno.
- Gdje Nodea nema, skill to kaže i nudi način model. Nikad se sam ne prebacuje.

### forge-kb-learn: neka stalno raste

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Mjerilo.** Unos ulazi samo ako budući razgovor to ne bi mogao otkriti iz koda za pet minuta, a uštedio bi mu sate. Primjeri su mjerenje, zid u koji se naišlo, odbačena alternativa (i zašto) ili zamka. „Ništa vrijedno čuvanja” valjan je i čest odgovor.

**Učenje se događa na dva načina:**
1. **Na kraju zadatka, po pravilu učenja u jezgri**, koje upisuje init. Claude se pita je li zadatak naučio nešto što zadovoljava mjerilo. Ako jest, Claude to upisuje ondje gdje pripada, s dokazom, bilježi to i završava odgovor jednim retkom koji kaže što je upisao. U načinu najprije predlaže umjesto toga navodi kandidate. Ako ništa ne zadovoljava mjerilo, ne kaže ništa. Za to nije potrebno posebno pokretanje.
2. **Skill, za namjernu žetvu:**
   - ove sesije od njezine zadnje žetve, do zadnjeg sažimanja (ono što je došlo poslije još je u Claudeovu kontekstu);
   - ili prošle sesije projekta (`session <id>`).

**Kako skill radi:**
- **Čita sažetak zapisa sesije:** riječi obiju strana, jedan redak za svaki poziv alata, prve retke pogreške i odgovore podagenata. Izostavlja razmišljanje i rezultate alata. Duga sesija čita se u dijelovima.
- **Popravlja prije nego što doda.** Ono što je rad dokazao pogrešnim ili zastarjelim dolazi prvo, svaki ispravak kao zaseban unos.
- **Usmjerava svakog kandidata:**
  - u jezgru, samo za ono što oblikuje svaki zadatak;
  - u datoteku teme, ondje gdje će čitatelj biti kad mu zatreba;
  - u komentar koda;
  - u osobnu memoriju asistenta, za ono kako netko voli raditi. Ovo samo navodi, ne upisuje;
  - ili nikamo.

**Dva načina,** postavljena u smjernicama:
- **Piše samostalno** (zadano): upisuje unose i svaki bilježi u `AI/.kb/learn-log.md`, najnoviji prvi. Ispravak zadržava stari tekst u zapisniku.
- **Najprije predlaže:** navodi kandidate, numerirane, s njihovim dokazom, i staje. `► upiši` ili skill s `write 1 3` upisuje one koje zadržiš.
- **`propose`** uvijek najprije navodi, bez obzira na način.

**Prati što je upisao** (novo u 0.2.0):
- **Detektor za pravilo o naredbi ili okruženju** (program koji nedostaje, oblik ili zastavica koju naredba treba, staza, verzija), nikad za projektnu odluku. Vidi [Dokazi za pravila](#dokazi-za-pravila).
- **Nikad ne vraća ono što si uklonio.** Kad unos za koji zapisnik kaže da ga je dodao nestane iz baze znanja, a optimizator ga nije premjestio ni prepisao, učenje to uzima kao da si ga ti uklonio i ne dodaje ga ponovno.

**Što nikad ne radi:**
- **Nikad ne uklanja i ne poništava ničiju odluku**, kao što je pravilo koje si postavio ili „neće se raditi”. Umjesto toga odluku navodi tebi.
- **Nikad ne radi commit.**

### forge-kb-optimize: podijeli gdje se isplati, sredi

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Radi dvije stvari i piše tek nakon tvojeg odobrenja:
1. **Podjela:** premješta iz jezgre u datoteke tema, od riječi do riječi, ono što treba samo nekim zadacima, ondje gdje se bilanca isplati. Dijeli i datoteke tema koje su iznad svojeg ograničenja veličine.
2. **Sređivanje:** ispravlja ono što je provjera našla (ponavljanja, zastarjeli tekst, mrtve reference) ili, na zahtjev, prolazi kroz svaki redak.

**Zašto najprije procjenjuje.** Premještanje teksta iz jezgre štedi njegove tokene pri svakom zahtjevu sesije koja ga ne čita. Sesija koja ga čita vraća tokene te datoteke, a svako čitanje traje dodatne krugove, od kojih svaki ponovno čita cijeli kontekst. U našim je testovima podjela na jednom projektu uštedjela 20%, a na drugom koštala 15% više: ondje je malo toga napustilo jezgru, a većina zadataka čitala je nove datoteke natrag jednu po jednu. Zato optimizator procjenjuje bilancu prije nego što išta predloži i ne predlaže ništa kad se ne isplati.

**`plan`** (zadano) samo čita:
1. **Uzorak vlastitih zadataka projekta:** 30 najnovijih zahtjeva iz Claude Codeovih lokalnih zapisa projekta (prvi pravi zahtjev sesije i svaki nakon `/clear` ili duge stanke). S manje od 10 model sam piše 15 tipičnih zadataka, što izvješće i kaže.
2. **Prolaz modela:** odredište za svaki blok jezgre (ostaje, nova datoteka teme, postojeća), naziv i okidač svake nove datoteke te za svaki zadatak uzorka datoteke koje bi pročitao. Zadatak čiji tekst ne kaže o čemu je riječ (odobrenje, „nastavi”) označava se nejasnim i izostavlja.
3. **Pravila, skriptom:**
   - datoteka koju bi pročitala polovica zadataka ili više ostaje u jezgri;
   - dvije datoteke koje zajedno čita najmanje 70% zadataka koji čitaju bilo koju od njih, uz jednu manju od 3 KB, postaju jedna;
   - datoteka manja od 2 KB pridružuje se datoteci s kojom se najčešće čita ili ostaje u jezgri;
   - računa se i redak svake nove datoteke u karti: on se učitava u svaku sesiju.
4. **Bilanca:** za svaku novu datoteku njezini tokeni pri svakom zahtjevu sesije koja je ne čita, naspram 4 dodatna kruga konteksta sesije ondje gdje se čita. Duljina i kontekst sesije su medijani samog projekta, iz njegovih zapisa; s manje od 3 zabilježene sesije koriste se zadane vrijednosti (40 zahtjeva, kontekst od 80k tokena), što izvješće i kaže. 4 kruga po čitanju kalibrirana su na izmjerenim izvođenjima dvaju projekata. Ondje gdje datoteke tema već postoje i zabilježeno je dovoljno sesija, koriste se njihovi izmjereni udjeli čitanja.
5. **Ocjena:** „podijeli” kad neto ušteda dosegne 10% onoga što jezgra košta sesiju; inače „ostavi kako jest” i, ondje gdje je jezgra iznad svojeg ograničenja veličine, savjet da se ograničenje podigne.

Izvješće (`AI/.kb/optimize-<time>.md`) daje jezgru prije i poslije, nove datoteke s njihovim okidačima i udjelima, što ostaje u jezgri i zašto te bilancu. Ne prikazuje tekst nijednog zadatka, samo brojeve i udjele.

**Datoteke tema iznad svojeg ograničenja veličine** (novo u 0.2.1). `plan` uzima i svaku datoteku teme koja je iznad svojeg ograničenja veličine, osim ako ju je plan zadržao cijelu:
- **Model radi iz strukture datoteke:** njezinih odjeljaka, a odjeljak iznad ograničenja vidi kao njegov uvodni dio i njegove pododjeljke. Dio čita samo ondje gdje naslov ne kaže dovoljno, nikad cijelu datoteku.
- **Jedna razina, bez stabla.** Nova datoteka stoji uz svoju roditeljsku, a karta jezgre navodi je u retku roditeljske datoteke, s time kad je čitati: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.” Naslov premještenog odjeljka ostaje na starom mjestu, a ispod njega „Moved word for word to `FRONTEND_DIALOGS.md` on …”, pa stare reference i dalje vode onamo.
- **O prijedlogu odlučuje ograničenje veličine; procjena samo informira.** Svaka stavka kaže koliko bi podjela uštedjela ili stajala u tokenima po sesiji, po cijeni čitanja iz predmemorije. Datoteka teme plaća se samo kad je zadatak pročita, pa na velikoj bazi znanja podjela često malo uštedi, i izvješće to kaže: „proposed for the size limit”.
- **Prostor u jezgri.** Svaka nova datoteka dodaje rečenicu u kartu jezgre, pri svakom zahtjevu. Model dobiva podatak koliko prostora jezgri preostaje i bira nekoliko širih datoteka umjesto mnogo uskih. Izvješće uz svaku stavku navodi veličinu jezgre: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB”.
- **Zadržano cijelo:** datoteka koja se ne može podijeliti (jedan odjeljak bez pododjeljka ili arhiva koju nijedan zadatak ne čita) ostaje cijela, s razlogom. Podjela koja bi ostavila datoteku iznad ograničenja ili dijeli dalje ili kaže zašto ta datoteka ostaje cijela. I podjela koju izostaviš iz brojeva zadržava se cijela, na tvoju riječ. Svaka se bilježi u `AI/.kb/kept.json` i ne predlaže se ponovno dok datoteka ne naraste za desetinu. Da je ponovno planiraš, navedi je: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Izvješća ispisuju tu naredbu uz svaku datoteku zadržanu cijelu.

**`write`** je odobrenje: ponovno pokreni skill s `write` ili pritisni `► upiši`. Da zadržiš samo neke stavke, navedi njihove brojeve: `write 2,4` ili `write 1-5`. Sve što nije broj ili raspon odbija se i ništa se ne upisuje. Posao radi skripta, bez modela:
- najprije sigurnosna kopija;
- blokovi se premještaju od riječi do riječi, pod naslovima pod kojima su stajali; svaka nova datoteka počinje svojim naslovom i retkom koji kaže kad je čitati; karta dobiva jedan redak po datoteci, samo s datotekom i njezinim okidačem;
- svaka datoteka zadržava svoje završetke redaka;
- **provjera redaka:** svaki redak stare jezgre mora biti u novim datotekama od riječi do riječi. Pri promašaju ili grešci zaštitne provjere upis se poništava, a sigurnosna kopija vraća;
- ne upisuje ništa ako se baza znanja promijenila nakon plana;
- nakon podjele datoteke teme navodi reference koje do premještenog odjeljka stižu preko njegova starog mjesta (sljedeće sređivanje nudi da ih usmjeri na novu datoteku) i datoteke izvan baze znanja koje spominju podijeljenu datoteku, na primjer naredbu ili agenta, za ručnu provjeru.

**`tidy`** radi prema nalazima zadnje provjere. Ako je provjera starija od zadnje promjene baze znanja, najprije traži provjeru.
- Model predlaže izmjenu za svaki nalaz: točan stari tekst, novi tekst, vrstu i zašto.
- **Nikad** ne izmišlja pravilo, ne slabi obvezu i ne uklanja ničiju odluku ni redak „neće se raditi”. Projektna odluka ostaje čak i ondje gdje je kod provodi. Proturječje se navodi tebi, nikad se ne rješava. Gdje je jedna njegova strana redak učenja u smjernicama, redak `Učenje` na stranici rješava ga jednim pritiskom.
- **Nalaz može ostaviti kakav jest,** s razlogom: na primjer dva unosa istog oblika koji bilježe različite stvari. `tidy write` ga bilježi, a provjera ga izostavlja dok se njegov tekst ne promijeni.
- Dobivaš numeriran popis. `tidy write`, s brojevima koje zadržavaš (nijedan: svi), ili `► upiši` primjenjuje ih: sigurnosna kopija, svaka izmjena samo ondje gdje njezin stari tekst stoji točno jednom, ponovna reprodukcija zapisnika (izmjene primijenjene na stari tekst moraju dati točno novi tekst), zaštitna provjera i zapisnik izmjena (`AI/.kb/changes-<time>.md`).

**`tidy full`** je pažljiv prolaz kroz svaki redak svake datoteke, samo na zahtjev: podagent po datoteci, s istim pravilima i još jednom provjerom, da je svaki stari redak ili zadržan ili obuhvaćen izmjenom.
- **Kad se isplati:** samo nakon velike prerade, kao što je spajanje mnogo dokumenata, prvo sređivanje starog projekta ili velika podjela. Na ručno održavanoj bazi znanja malo donosi: u našem je mjerenju jednu učinio 0.6% manjom, a vrijednost su mu bili nekoliko ispravaka, od kojih jedan stvarna pogreška koju provjera nije vidjela.
- **Što košta:** oko $3–6 za bazu znanja od 115 KB, više za veću. Iznad 200 KB najprije staje sa svojom procjenom, a `tidy full go` (ili `► pokreni` na stranici) ga pokreće.
- **Na što paziti:** pročitaj numerirani popis prije nego što ga odobriš. Prepisuje tekst, a o proturječjima odlučuješ ti.

**Što ne radi:** ne gradi stablo (svaka datoteka teme ostaje jednu razinu ispod karte jezgre), ne radi commit i ne pokreće se sam: nijedna ga postavka ne pokreće. Potpuni prolaz samo preoblikuje izričaj: ništa ne dijeli.

## Dokazi za pravila

Pravilo o naredbi ili okruženju može se provjeriti naspram onoga što rade tvoje sesije. Učenje takvom pravilu daje **detektor**, a provjera u tvojim sesijama broji koliko se često pravilo pojavilo, održalo ili bilo opovrgnuto.

- **Detektor** navodi svoje pravilo (datoteku i prve riječi pravila onako kako ondje stoje) i tri uzorka:
  - `scope`, na naredbama: kad je pravilo važno (`pytest`);
  - `confirm`, na takvoj naredbi i njezinu izlazu: pravilo je održalo (`python -m pytest` i njegovi testovi su prošli);
  - `contradict`, neobavezno: pravilo nije održalo, na primjer način pred kojim upozorava je uspio. Greška koja je naučila pravilo potvrđuje ga, pa nikad nije contradict.
- **Uzima se samo na temelju dokaza.** Skripta učenja zadržava detektor samo ondje gdje je njegov `confirm` održao u najmanje dvije od najnovijih sesija projekta i sama navodi te sesije. Uzorak se mora prevesti, ostati ispod 200 znakova i ne smije sadržavati ponovljenu skupinu s ponavljanjem unutra (koja bi mogla raditi zauvijek). Detektor koji to ne zadovoljava izostavlja se, a pravilo ostaje kako je napisano.
- **Kad je uzet, fiksan je.** Poslije se smije promijeniti samo njegov `contradict`: ispravak može pravilo samo izvaditi iz dokaza, nikad ga izmisliti. Novi detektor traži novu oznaku.
- **Provjera ga broji**, skriptom, nad 30 najnovijih interaktivnih sesija: odjeljak **Dokazi za pravila** u njezinu izvješću, tablica pravila s brojem sesija u kojima se svako pojavilo, održalo i bilo opovrgnuto te pravila koja se nikad nisu pojavila. Pravilo opovrgnuto novije nego što je zadnji put održalo nalaz je, od 10 sesija nadalje: možda je zastarjelo. Ocjena o tome ne ovisi.
- **Panel** to prikazuje pod `Zadnja provjera`: `pravila  12 pod nadzorom · ▲ 1 u sukobu`.
- **Detektori su lokalni,** u `AI/.kb/detectors.json`, uz stanje drugih alata. Način model provjere (bez Nodea) ne broji nijedan.

## Dvije postavke smjernica

Smjernice (`AI/README.md`) pripadaju projektu. Kažu:
- što vrijedi zapisati i kamo ide;
- koji oblik ima unos: pravilo ili činjenica, zašto i kako znamo (izmjereno, pročitano ili zaključeno);
- popravi prije nego što dodaš;
- kako pisati.

Dva njihova retka su postavke koje alati čitaju:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Način učenja** je `writes on its own` ili `proposes first`.
- **Ograničenja veličine:**
  - **Zadano je 15 KB za jezgru i 25 KB za datoteku teme.** To su vrijednosti procjene, ne mjerenja.
  - **Dobro organiziran velik projekt može trajno trebati veću jezgru.** Provjera tada kaže „ostavi tako, iznad ograničenja” i predlaže novu vrijednost.
  - **Bez retka vrijede zadane vrijednosti.** `► Init` dodaje redak uz postojeći tekst.
- **Mijenjanje:**
  - Stranica mijenja obje postavke pritiskom i prethodno sigurnosno kopira smjernice.
  - Ograničenja veličine mijenjaju se u koracima od 5 KB, unutar 5–100 KB za jezgru i 10–100 KB za datoteku teme.
  - Ili uredi redak ručno.
- **Oba retka prepoznaju se samo na engleskom, kako je gore napisano.** U bazi znanja napisanoj na drugom jeziku ta dva retka ostaju na engleskom.

## Stranica u panelu

`t` otvara stranicu optimizacija, redak za svaki način da potrošiš manje tokena. Njezin redak `Baza znanja` otvara ovu stranicu. `h` prikazuje pomoć same stranice.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Stranica baze znanja u Forge HUD-u: brza provjera čeka krug, pokrene se i ocjena prelazi iz sredi ručno u ostavi tako"></p>

| Redak | Što prikazuje |
|---|---|
| `Uvijek učitano` | Datoteke jezgre, njihova veličina i procjena njihovih tokena. Ispod, `▲ iznad ograničenja veličine od 15 KB` kad je jezgra iznad svojeg ograničenja. |
| `Datoteke tema` | Koliko ih ima, gdje su i njihova veličina. `▲ 1 iznad 25 KB` kad je datoteka iznad svojeg ograničenja; datoteka koju je plan zadržao cijelu ne računa se dok ne naraste za desetinu. |
| `Zadnja provjera` | Ocjena sa svojim znakom i kad je pokrenuta. Ispod, procijenjena ušteda, `samostalno · ≈$0.31` kad je provjeru sam pokrenuo mod i [dokazi za pravila](#dokazi-za-pravila) (`pravila  12 pod nadzorom · ▲ 1 u sukobu`) ondje gdje je učenje upisalo detektore. Proturječje stoji ispod kao `▲ 1 sukob · odluka je tvoja`; gdje je jedna njegova strana redak učenja u smjernicama, redak kaže da ga redak `Učenje` rješava jednim pritiskom. Dok proturječje stoji, ocjena nikad nije označena kao učinjena. |
| `Promjene od tada` | Datoteke uređene otkako je baza znanja zabilježena i nove (`+AI/x.md`). `▲ novi odjeljak na kraju: …` kad je jezgra narasla na svojem kraju, što nije mjesto za novo znanje. |
| `Provjera  ► brza  ► temeljita` | Pokreće provjeru. |
| `Učenje  ► sada  ► predloži` | Pokreće učenje. `► sada` upisuje ili navodi, kako kaže način projekta. Ispod je zadnji unos zapisnika učenja (`zadnje: ✓ 3 unosa` ili `zadnje: ništa nije zadržano`). |
| `► Init` | Pokreće init. Uz njega `✓ okvir je potpun` ili ono što okviru nedostaje (`nedostaje: smjernice, …`). Jezgra bez pravila učenja to kaže plavim retkom ispod njega: Claude tada uči samo na zahtjev, a `► Init` dodaje pravilo. |
| `► upiši` | Pojavljuje se kad `► Init` ili `► predloži` završi u ovoj sesiji i odobrava ono što je predložio. |
| `Optimizacija  ► plan  ► sredi  ► sve` | Pokreće optimizator: plan koji dijeli jezgru i datoteke tema iznad ograničenja, sređivanje prema zadnjoj provjeri ili potpuni prolaz, koji samo preoblikuje izričaj. Ispod, procjena potpunog prolaza prema veličini baze znanja i zadnji korak (`zadnje: ▲ plan: podijeli · 89.5 KB → 10.3 KB · ≈ +50%`, `zadnje: ▲ plan: podijeli 5 datoteka · 7 novih`, `zadnje: ✓ upisane izmjene: 2`, `zadnje: ▲ neizmijenjeni nalazi za odobrenje: 31`, `zadnje: nema se što popraviti · 1 sukob za tebe`). Njegovi gumbi čekaju prvu provjeru. |
| `► upiši`, `► pokreni` (Optimizacija) | Odobrenje koje čeka zadnji korak optimizatora: `► upiši` nakon plana koji kaže podijeli, nakon popisa izmjena ili nalaza ostavljenih kakvi jesu; `► pokreni` za potpuni prolaz koji je stao kod procjene. Pulsira. |
| `Učenje  ● piše samostalno  ○ najprije predlaže` | Način učenja. Pritisak mijenja redak smjernica. Prikazuje se kad projekt ima smjernice. |
| `Ograničenje veličine jezgre  − 15 KB +` | Ograničenje veličine jezgre. Pritisak mijenja redak smjernica. Prigušeno i nije gumb dok smjernice nemaju takav redak. |
| `Ograničenje tematske datoteke  − 25 KB +` | Isto, za datoteku teme. |

- **Pritisak na gumb skilla:**
  - Dok Claude radi, redak prikazuje `‖ na čekanju`.
  - Kad pokretanje počne, redak prikazuje spinner dok se ne pojavi rezultat.
- **Znakovi:**
  - ono što se može pritisnuti je cijan;
  - `●` označava vrijednost u uporabi, a `○` drugu vrijednost;
  - `▲` znači da nešto treba pogledati.
- **Ispod svakog skilla** redak kaže što radi s datotekama: `samo čita: …` (Provjera), `upisuje u AGENTS.md ili AI/; ► predloži najprije pita` (Učenje), `dijeli prevelike datoteke ili sređuje; ► upiši` i `► sve: samo izričaj · ≈ $… · rijetko se isplati` (Optimizacija), `predlaže, upisuje nakon ► upiši; nikad ne prepisuje` (Init).
- **Što pulsira**, uvijek samo jedno: `► upiši` ili `► pokreni` optimizatora dok njegov zadnji korak čeka tebe; inače `► plan` na ocjeni „podijeli”, `► sredi` na „sredi” (osim ako su ostala samo proturječja, koja samo ti možeš riješiti), zatim `► plan` ondje gdje je datoteka teme iznad svojeg ograničenja veličine. Kad optimizator odgovori na provjeru, miruje do sljedeće provjere. Dok traje Claudeov krug, ništa ne pulsira: pritisak bi samo čekao na red. `► sve` nikad ne pulsira: rijetko se isplati.
- **Dok baza znanja nije postavljena** (jezgra sa smjernicama), blok `Prvi koraci` stoji na mjestu skillova:
  - numerirani koraci: `► Init`, zatim Provjera, Učenje i Optimizacija, prigušeni i označeni s `nakon Init`, bez gumba dok init ne upiše okvir;
  - korak koji treba napraviti pulsira, a znak riječima pokraj njega to kaže: `← počni ovdje` pokraj `► Init`, zatim `← kad Claude predloži` pokraj `► upiši`;
  - ispod `► Init` što okviru nedostaje (`nedostaje: …`); projekt bez ikakve baze znanja iznad bloka kaže „Još se ništa ne učitava u svaku sesiju.”;
  - način učenja i ograničenja veličine pojavljuju se kad init upiše smjernice.
  - Upisan rukom, svaki skill i dalje radi: blok samo vodi.
  - Kad je okvir postavljen, stranica se prikazuje u cijelosti, a `► brza` pulsira uz `← sljedeće: prva ocjena` do prve provjere.
  - S isključenom postavkom Pokret ništa ne pulsira; znakovi ostaju.

**Njezine postavke** stoje na dnu stranice. Nalaze se i u `/config`, kao „Baza znanja: …”.

| Postavka | Zadano | |
|---|---|---|
| Provjera putem | `script` | Kako provjera broji kad je pokrene gumb: `script` (Node; točno, manje tokena) ili `model` (bez Nodea; više tokena, manje točno). `off` ne prikazuje žive brojeve na stranici, samo one iz zadnjeg izvješća, i ne pokreće automatiku. |
| Automatika | on | Ponovno broji brojeve stranice jednom kad sesija počne, nakon kruga koji je izmijenio datoteku baze znanja i po svojem mjeraču vremena. Problem stavlja žuti `▲` pokraj `t`. Samo čita datoteke i ne troši tokene. |
| Mjerač vremena | 10 minuta | Uz uključenu automatiku broji i svakih toliko minuta (0, 5, 10 ili 30), kako bi se prikazala i izmjena učinjena u drugom uredniku. |
| Auto provjera | off | Uz uključenu automatiku, kad nađe novi problem, mod sam pokreće `► brza`. Čini to jednom za svako stanje baze znanja, kad je Claude neaktivan. **Troši tokene**: oko $0.2–0.6 na Claude Opus 5.5 po cijenama API-ja. |
| Auto učenje | off | Nakon sažimanja razgovora mod na kraju kruga pokreće učenje, jednom po sažimanju. **Troši tokene.** Dok je isključeno, `▲` nakon sažimanja kaže da bi vrijedilo pokrenuti učenje. |

## Sigurnost

- **Sigurnosna kopija prije svakog upisa.** Init, učenje, optimizator i dvije postavke stranice prvo sigurnosno kopiraju datoteke koje će promijeniti, u `AI/.kb/backup-<time>/`. Datoteke s uputama često nisu commitane ili su ignorirane, pa se na git ne može osloniti da ih vrati. Pokretanje koje nije ništa promijenilo uklanja svoju kopiju.
- **Zaštitna provjera nakon svakog upisa.** Init i učenje uspoređuju retke datoteka prije i poslije.
  - **Za init ovo su greške:**
    - uklonjen ili zamijenjen redak (redak premješten u drugu datoteku je u redu);
    - rezervirano mjesto ostavljeno u tekstu;
    - datoteka teme koje nema u karti;
    - okvir kojem nedostaje dio.
  - **Za učenje ovo su greške:**
    - uklonjena ničija odluka;
    - datoteka teme bez retka u karti.
  - **Ispravak je dopušten** i navodi se za zapisnik.
  - **Podjela optimizatora** drži se kao init (redak se smije premjestiti, nikad izgubiti), a njegovo sređivanje kao učenje. Pri grešci sam poništava upis.
  - **Što se događa s greškom:** skill je ispravlja iz sigurnosne kopije i ponovno pokreće zaštitnu provjeru.
- **Uska dopuštenja.** Svaki skill smije pisati samo ove datoteke:
  - provjera: `AI/.kb/`;
  - init i učenje: `CLAUDE.md`, `AGENTS.md` i `AI/`;
  - a init i `.gitignore`;
  - optimizator: `AI/.kb/` (njegovi odgovori); njegova skripta mijenja bazu znanja samo u koraku `write` koji si zatražio.
  - Sve ostalo nije unaprijed odobreno: za to vrijede uobičajena pravila dopuštenja Claude Codea.
- **Stranica piše jednu datoteku:** dva retka smjernica, pritiskom, nakon sigurnosne kopije.
- **Nikad:** commit, push, promjena koda ni izvođenje izgradnje ili testa.

## Zahtjevi

- **Claude Code 2.1.328 ili noviji**, s instaliranim modom.
- **Node.js 22.18 ili noviji** za skripte skillova, koje izravno izvode TypeScript. Bez njega:
  - provjera nudi svoj način model;
  - init i učenje nastavljaju bez skripte. I dalje najprije sigurnosno kopiraju svaku datoteku, ali nema zaštitne provjere ni zabilježenog stanja, i to kažu.
- Skillovi su obični agentski skillovi. GitHub Copilot CLI ih je u jednom testu učitao, ali podržan je samo Claude Code.

## Trošak i podaci

- **Pokretanje je običan krug tvoje sesije, na njezinu modelu.** Košta tokene po cijenama API-ja ili se na pretplati računa u limite korištenja tvojeg plana.
- **Koliko su pokretanja koštala u našim testovima.** To su izmjereni primjeri, ne obećanja: studeni 2026., Claude Opus 5.5, cijene API-ja, nekoliko projekata.
  - init: $0.6–1.0;
  - učenje: $0.25–0.8;
  - brza provjera: $0.2–0.6;
  - plan optimizatora: $0.6–0.75; sređivanje: oko $0.25; korak `write`: $0.15–0.45 (krug; sam premještaj je skripta);
  - potpuni prolaz: oko $3–6 za 115 KB.
- **Automatika i njezin mjerač vremena samo čitaju datoteke i ne troše tokene.** Samo Auto provjera i Auto učenje sami pokreću izvođenja, a obje su prema zadanim vrijednostima isključene.
- **Što se čita:**
  - datoteke projekta;
  - za učenje i procijenjenu uštedu, Claude Codeovi lokalni zapisi ovog projekta (`~/.claude/projects/<project>/`);
  - za plan optimizatora, tekst najnovijih zahtjeva u tim zapisima (najviše 30, svaki skraćen na 400 znakova), kao njegov uzorak. Odlazi modelu tvoje sesije kao i svaka datoteka koju Claude čita; njegovo izvješće sadrži samo brojeve.
- **Što napušta tvoje računalo:** ništa osim poziva modelu same Claude Code sesije. Vidi [PRIVACY.md](../PRIVACY.md).

## Što još nema

- **Bilanca optimizatora je procjena.** Njegova 4 kruga po čitanju kalibrirana su na dva projekta, a njegov uzorak je procjena modela koje bi datoteke svaki zadatak čitao. Nakon podjele odjeljak provjere „Čitanja datoteka tema” prikazuje stvarna čitanja.
- **Datoteka teme dijeli se samo na svojim naslovima.** Odjeljak iznad ograničenja veličine bez pododjeljka ne može se podijeliti i ostaje cijel; ako ga ručno grupiraš u pododjeljke, kasniji plan može ga podijeliti.
- **Podjela datoteke teme više je zbog njezina ograničenja veličine nego zbog tokena.** Datoteka teme plaća se samo kad je zadatak pročita, pa je njezina procjena samo orijentir: na našem drugom projektu procjena za svaku predloženu podjelu bila je mali gubitak.
- **Pragovi i zadana ograničenja veličine su vrijednosti procjene.** Dolaze iz nekoliko projekata, od praznog do onog čija je jezgra narasla preko 50 KB.
- **Dio provjere koji radi model može se razlikovati između izvođenja.** Dio skripte je točan.
