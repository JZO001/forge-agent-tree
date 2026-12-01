# Baza znanja

> **Novo u 0.2.0.** Četiri skilla i jedna stranica u panelu postavljaju, proveravaju, dopunjuju i optimizuju uputstva koja Claude Code učitava u svaku sesiju projekta. Rade samo kada ih pokrenete ili kada uključite jednu od dve opcije koje su podrazumevano isključene. Delovi koji još nisu napravljeni navedeni su pod [Šta još ne radi](#šta-još-ne-radi).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: baza znanja, 1 minut 19 sekundi"></a><br>Video dužine 1:19 sa naracijom na engleskom.</p>

Claude Code učitava datoteku sa uputstvima projekta u svaku sesiju. To je `CLAUDE.md`, zajedno sa svakom datotekom koju uvozi. Svaki podagent opšte namene i svaki agent workflow-a učitava je ponovo. Takva datoteka ima običaj da raste dok većina nje ne bude o zadacima koji nisu onaj pred vama.

Baza znanja je drži malom. Ima dva dela:
- **jezgro** koje treba svakom zadatku;
- **datoteke tema** koje zadatak čita samo kada mu trebaju.

Jezgro sadrži **mapu**, koja navodi zadatke koji moraju da pročitaju svaku datoteku teme.

Metod iza toga, merenja i šta koštaju nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#optimizacija-baze-znanja).

## Sadržaj

- [Raspored](#raspored)
- [Zašto jezgro držati malim](#zašto-jezgro-držati-malim)
- [Prvi koraci](#prvi-koraci)
- [Skillovi](#skillovi)
  - [forge-kb-init: postavljanje](#forge-kb-init-postavljanje)
  - [forge-kb-check: da li je u formi?](#forge-kb-check-da-li-je-u-formi)
  - [forge-kb-learn: da stalno raste](#forge-kb-learn-da-stalno-raste)
  - [forge-kb-optimize: podeli gde se isplati, sredi](#forge-kb-optimize-podeli-gde-se-isplati-sredi)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Dva podešavanja smernica](#dva-podešavanja-smernica)
- [Stranica panela](#stranica-panela)
- [Bezbednost](#bezbednost)
- [Zahtevi](#zahtevi)
- [Cena i podaci](#cena-i-podaci)
- [Šta još ne radi](#šta-još-ne-radi)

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

- **Jezgro je `AGENTS.md`**, a `CLAUDE.md` ga samo uvozi, jer i drugi alati za kodiranje čitaju `AGENTS.md`.
- **Mapa je ono što to pokreće.** Svaki red navodi datoteku teme i zadatke koji moraju prvo da je pročitaju, na primer „dirate tok plaćanja ili povraćaj novca“. Navedite zadatke i temu, ne samo datoteke: u našim probama okidač koji je navodio samo datoteke nije se aktivirao za zadatak koji je bio o njegovoj temi.
- **„Always“ (Uvek)** sadrži nekoliko pravila od jednog reda koja svaki zadatak mora da poštuje, svako sa pokazivačem na datoteku sa detaljima. Ovde spada pravilo koje je skupo prekršiti i koje preseca teme. Takav red je radio i kada datoteka teme nije bila otvorena.
- **Delite je.** Commit-ujte `CLAUDE.md`, `AGENTS.md` i `AI/`, da svi koji rade na projektu dobiju ista uputstva. Samo `AI/.kb/` ostaje van kontrole verzija. To postavlja init, osim ako ne zatražite drugačije.

## Zašto jezgro držati malim

- **Svaki red jezgra plaća se iznova i iznova.**
  - Kad krene sesija ili agent, ili keš prompta istekne, jezgro se upisuje u keš. Claude Code koristi jednosatni vek keša, a upis u njega košta dvostruku cenu ulaza.
  - Pri svakom drugom zahtevu jezgro se čita iz keša po malom delu cene ulaza.
- **Dobitak je najveći tamo gde mnogo konteksta počinje hladno:** podagenti, agenti workflow-a, headless izvršavanja, keš koji je istekao. U dugom razgovoru jezgro se čita iz keša, što je jeftino, pa je ušteda tamo mala. Svaka sesija ipak dobija prostor u svom kontekstu.
- **Čitanje datoteka tema takođe košta.** Datoteka teme koju zadatak pročita ostaje u njegovom kontekstu, a čitanje može da traži dodatne krugove. Podela se isplati samo kada su okidači precizni. Ako svaki zadatak čita svaku datoteku teme, ništa se ne štedi.
- **Bez obećanja.**
  - Ne obećavamo bolje odgovore.
  - Na pretplati ne možemo reći koliko se sporije troše limiti korišćenja.

## Prvi koraci

1. **Instalirajte mod** (pogledajte [README](README.sr.md#instalacija)). Skillovi dolaze uz njega.
2. **Otvorite stranicu.** U fascikli projekta otvorite panel i pritisnite `t` (stranica optimizacija). Dok baza znanja nije postavljena, njen red kaže `nije podešeno · ← počni ovde ▸`. Pritisnite ga.
   - Ili ukucajte `/forge-agent-tree:forge-kb-init`: Claude Code navodi skillove pod imenom plagina.
3. **Pratite blok `Prvi koraci`.** On numeriše korake i označava onaj koji treba preduzeti: korak pulsira, a znak pored njega to kaže (`← počni ovde`). Provera, Učenje i Optimizacija otvaraju se kad Init upiše okvir: jezgro sa smernicama. Računa se i jezgro bez pravila učenja; stranica tada kaže da Claude uči samo na zahtev.
4. **Pritisnite `► Init`.**
   - Pregleda projekat i u jednoj poruci postavlja nekoliko pitanja. Svako pitanje može da se preskoči, a i „podrazumevano“ je odgovor.
   - Zatim predlaže datoteke: njihovo stablo, svrhu i okidač svake datoteke i nacrt jezgra. Još ništa ne upisuje.
5. **Odobrite.** Pročitajte predlog, pa pritisnite `► upiši` (pulsira, `← kad Claude predloži`), ili ponovo pokrenite skill sa `write`.
   - `► upiši` se pojavljuje čim se završi krug inita, i posle njegovih pitanja: stranica ne može da razlikuje pitanja od predloga. Pritisnite ga kad Claude predloži datoteke.
   - Ako `write` nije ništa upisao, `► upiši` se vraća jednom, za slučaj da je Claude umesto toga predložio. Drugi `write` koji ništa ne upiše znači da nije bilo šta da se upiše, i dugme se više ne vraća.
   - Zašto drugi pritisak: dozvole skilla traju samo za krug u kom je pokrenut.
   - Običan „da“ takođe radi, ali tada Claude Code traži dozvolu pre svakog upisa.
6. **Od tada** prikazuje se cela stranica:
   - `► brza` pulsira, sa `← sledeće: prva ocena`, do prve provere. Proverava bazu znanja i daje presudu;
   - učenje je drži ažurnom (pogledajte [ispod](#forge-kb-learn-da-stalno-raste)).

## Skillovi

Svaki skill radi kao običan krug vaše sesije, na njenom modelu, kao da ste ga ukucali. Dugmad panela ukucava ga umesto vas. Dok je Claude zauzet, Claude Code stavlja pokretanje u red do kraja kruga.

### forge-kb-init: postavljanje

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Ono što baza znanja dodaje nije sažetak koda: kod opisuje sam sebe, a kopija se od njega udaljava. Init upisuje tri stvari:
1. **Okvir:**
   - jezgro sa mapom, pravila za njegovo održavanje i pravilo za učenje;
   - `CLAUDE.md` koji samo uvozi jezgro;
   - smernice;
   - datoteke tema za oblasti projekta.
2. **Ono što znaju samo ljudi:** čemu projekat služi, odluke i zašto, i šta ne raditi. Dolazi iz vaših odgovora, nikad iz nagađanja.
3. **Minimalna mapa projekta:** samo ono što se sporo otkriva. To znači kako se projekat gradi, testira i pokreće, njegove ulazne tačke i kratka tabela glavnih fascikli.

**Koraci:**
1. **Pregled.** Čita ono što Claude Code učitava, datoteke tema, smernice, datoteke uputstava drugih alata, manifeste, CI, dokumente i fascikle, te veličinu i starost istorije.
2. **Intervju**, svako pitanje može da se preskoči:
   - čemu projekat služi i za koga;
   - jezik na kom razgovara sa vama (podrazumevano, onaj na kom pišete) i jezik baze znanja (podrazumevano, engleski);
   - dosadašnje odluke, šta se ne sme raditi i šta se neće graditi;
   - način rada;
   - konvencije koje kod ne pokazuje;
   - da li bazu znanja držati van kontrole verzija (podrazumevano, ne);
   - režim učenja (podrazumevano, piše samostalno).
3. **Predlog**, i zaustavljanje dok ga ne odobrite.
4. **Upis**: prvo rezervna kopija, zatim datoteke, zatim stražar (pogledajte [Bezbednost](#bezbednost)).

**Na projektu koji već ima uputstva:**
- **Nikad ne prepisuje.** Ono što dodaje ide pored postojećeg teksta, a stražar proverava da je svaki red koji je bio tu i dalje tu. Red je takođe mogao da pređe u drugu datoteku.
- **`CLAUDE.md` sa sadržajem** ima svoj tekst premešten reč po reč u `AGENTS.md` i postaje uvoz.
- **Postojeći `AGENTS.md` ili smernice ostaju.** Predlažu se samo delovi okvira koji im nedostaju, njihovim glasom.
- **Datoteke uputstava drugih alata** (Copilot, Cursor, Gemini) se čitaju: njihova pravila projekta predlažu se za jezgro, sa izvorom. Nijedna se ne briše.
- **Ne deli i ne sređuje.** Predlaže proveru, koja kaže da li je jedno ili drugo potrebno.

**Na drugom jeziku** svaka datoteka se piše na tom jeziku, uz jedan izuzetak: red smernica sa ograničenjima veličine ostaje na engleskom, jer ga alati čitaju.

### forge-kb-check: da li je u formi?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Proverava jezgro i datoteke tema i daje presudu.

**Šta proverava:**
- **Broji skripta,** tačno i besplatno:
  - veličine, prema ograničenjima veličine projekta;
  - ponavljanja, reč po reč;
  - mrtve reference na datoteke i putanje koje ne postoje, i na odeljak samo po naslovu (`see "Sounds"`) kada taj odeljak stoji u drugoj datoteci, kako ih podela ostavlja;
  - da li kontrola verzija ignoriše `AI/.kb/`;
  - šta se promenilo od kada je baza znanja zabeležena, na primer novi odeljak dodat na kraj jezgra.
- **Ocenjuje model:**
  - ponavljanja drugim rečima;
  - zastareli tekst;
  - protivrečnosti;
  - koji delovi jezgra pripadaju samo jednoj temi: udeo jezgra koji bi se mogao podeliti.
- **Sa `thorough`** proverava i do 10 tvrdnji prema kodu.

**Samo čita.** Upisuje svoj izveštaj i ništa drugo, pod `AI/.kb/`: `check-<time>.md` sa `.json` pored njega i `check-latest.json` za panel.

**Presude:**

| Presuda | Kada | Šta učiniti |
|---|---|---|
| ▲ **Podeli** | Jezgro je preko svog ograničenja veličine, a polovina ili više njega mogla bi se podeliti. Ova presuda ima prednost nad ostalima. | Pokrenite [optimizator](#forge-kb-optimize-podeli-gde-se-isplati-sredi): prvo procenjuje ravnotežu i premešta tekst reč po reč samo gde se to isplati. |
| ▲ **Podeli dalje** | Isto, gde datoteke tema već postoje. | Isto. |
| ✓ **Ostavi tako** | Jezgro je u okviru svog ograničenja veličine, sa najviše 5 nalaza o ponavljanju ili zastarelosti i bez greške. | Ništa. Izveštaj navodi nalaze, ako želite da ih ispravite. |
| ✓ **Ostavi tako, preko ograničenja** | Isto, ali je jezgro preko svog ograničenja. | Podignite ograničenje veličine jezgra na vrednost koju izveštaj predlaže: veličina jezgra plus desetina, zaokruženo naviše na 5 KB. Koristite red stranice `Ograničenje veličine jezgra` ili uredite red smernica. |
| ▲ **Sredi ručno** | Više od 5 nalaza, ili greška, ali ukupno najviše 10. | Ispravite navedene nalaze (svaki dolazi sa `file:line`), ili zamolite Claudea da ih ispravi. |
| ▲ **Sredi** | Ukupno više od 10. | Pokrenite optimizator sa `tidy`: predlaže izmenu za svaki nalaz i primenjuje one koje zadržite. |

- **Greška se računa bez obzira na veličinu:** mrtva referenca, protivrečnost ili tvrdnja koju kod pobija.
- **Poslednje četiri presude važe** kada je jezgro u okviru svog ograničenja veličine, ili preko njega sa manje od polovine koja bi se mogla podeliti.
- **Pragovi** (5, 10 i polovina) su vrednosti procene. Postavljeni su na nekoliko projekata i isti su za svaki projekat.

**Šta presuda izostavlja** (novo u 0.2.1):
- **Naslovi i uvodni red podeljene datoteke** ne računaju se kao ponavljanja: podela namerno ostavlja naslov premeštenog odeljka na njegovom starom mestu.
- **Nalaz zadržan namerno:** nalaz koji je sređivanje optimizatora ostavilo kakav jeste, sa razlogom, beleži se u `AI/.kb/kept.json`. Izveštaj ga navodi pod „Kept on purpose“, a presuda ga izostavlja dok se njegov tekst ne promeni. Tako se presuda ustali posle jednog sređivanja.
- **Referenca preko starog mesta premeštenog odeljka** i dalje vodi tamo, preko napomene ostavljene na njegovom mestu. Izveštaj je navodi za sređivanje, koje može da je usmeri na novu datoteku.
- **Datoteke tema preko svog ograničenja veličine** navode se sa korakom koji ih deli (`plan` optimizatora). Datoteka koju je plan zadržao celu navodi se zasebno, sa razlogom.

**Procenjena ušteda.** Izveštaj takođe procenjuje šta bi podela uštedela. Reprodukuje zabeleženi interaktivni rad projekta iz lokalnih zapisa Claude Code-a, kao da je deo jezgra koji bi se mogao podeliti već bio u datotekama tema.
- To je projekcija, ne merenje, i presuda ne zavisi od nje.
- Projekat bez istorije dobija dobitak po događaju (keširan zahtev, hladan start, novi agent) i primer dana, tako označene.

**Čitanja datoteka tema.** Gde datoteke tema postoje, izveštaj iz istih lokalnih zapisa takođe broji koliko je od najnovijih interaktivnih sesija (do 30) pročitalo svaku datoteku teme. Datoteka pročitana u najmanje polovini njih, kada postoji 10 sesija, navodi se: možda pripada jezgru. To je merenje, samo se navodi, a presuda ne zavisi od njega. Broje se samo čitanja glavne niti, ne podagenta.

**Dva načina brojanja:**
- **`script`** (podrazumevano): broji Node. Tačno je i troši manje tokena.
- **`model`**: model broji sam, bez potrebe za Node. Košta više tokena i manje je tačno.
- Gde Node nedostaje, skill to kaže i nudi režim modela. Nikad ne prelazi sam.

### forge-kb-learn: da stalno raste

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Mera.** Unos ulazi samo ako budući sesija ne bi mogla da ga otkrije iz koda za pet minuta, a uštedeo bi joj sate. Primeri su merenje, zid u koji se udarilo, odbačena alternativa (i zašto) ili zamka. „Ništa vredno čuvanja“ je važeći i čest odgovor.

**Učenje se događa na dva načina:**
1. **Na kraju zadatka, po pravilu učenja jezgra**, koje upisuje init. Claude se pita da li je zadatak naučio nešto što zadovoljava meru. Ako jeste, Claude to upisuje tamo gde pripada, sa dokazom, beleži to i završava odgovor jednim redom koji kaže šta je upisao. U režimu prvo predlaže umesto toga navodi kandidate. Ako ništa ne zadovoljava meru, ne kaže ništa. Za to nije potrebno posebno pokretanje.
2. **Skill, za namernu žetvu:**
   - ove sesije od njene poslednje žetve, do poslednjeg sažimanja (ono što je posle ostaje u Claudeovom kontekstu);
   - ili prošle sesije projekta (`session <id>`).

**Kako skill radi:**
- **Čita sažetak zapisa sesije:** reči obe strane, jedan red za svaki poziv alata, prve redove greške i odgovore podagenata. Izostavlja razmišljanje i rezultate alata. Duga sesija čita se u delovima.
- **Prvo ispravlja, pa dodaje.** Ono što je rad dokazao kao pogrešno ili zastarelo ide prvo, svaka ispravka kao poseban unos.
- **Usmerava svakog kandidata:**
  - jezgro, samo za ono što oblikuje svaki zadatak;
  - datoteku teme, gde će čitalac biti kada mu zatreba;
  - komentar u kodu;
  - lično pamćenje asistenta, za to kako neko voli da radi. Ove samo navodi, ne upisuje;
  - ili nigde.

**Dva režima,** postavljena u smernicama:
- **Piše samostalno** (podrazumevano): upisuje unose i beleži svaki u `AI/.kb/learn-log.md`, najnoviji prvo. Ispravka zadržava stari tekst u dnevniku.
- **Prvo predlaže:** navodi kandidate, numerisane, sa dokazima, i staje. `► upiši`, ili skill sa `write 1 3`, upisuje one koje zadržite.
- **`propose`** uvek prvo navodi, bez obzira na režim.

**Prati ono što je upisao** (novo u 0.2.0):
- **Detektor za pravilo o komandi ili okruženju** (program koji nedostaje, oblik ili opcija koju komanda traži, putanja, verzija), nikad za projektnu odluku. Pogledajte [Dokazi za pravila](#dokazi-za-pravila).
- **Nikad ne dodaje ponovo ono što ste uklonili.** Kad unos za koji dnevnik kaže da ga je dodao nestane iz baze znanja, a optimizator ga nije premestio ni prepisao, učenje ga uzima kao uklonjenog od vas i ne dodaje ga ponovo.

**Šta nikad ne radi:**
- **Nikad ne uklanja i ne poništava odluku osobe**, kao pravilo koje ste postavili ili „won't do“. Umesto toga navodi odluku za vas.
- **Nikad ne commit-uje.**

### forge-kb-optimize: podeli gde se isplati, sredi

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Radi dve stvari i upisuje tek pošto odobrite:
1. **Podela:** premešta iz jezgra u datoteke tema, reč po reč, ono što treba samo nekim zadacima, gde se ravnoteža isplati. Deli i datoteke tema koje su preko svog ograničenja veličine.
2. **Sređivanje:** ispravlja ono što je provera našla (ponavljanja, zastareli tekst, mrtve reference) ili, na zahtev, prolazi kroz svaki red.

**Zašto prvo procenjuje.** Premeštanje teksta iz jezgra štedi njegove tokene pri svakom zahtevu sesije koja ga ne čita. Sesija koja ga čita vraća tokene datoteke, a svako čitanje traži dodatne krugove, od kojih svaki ponovo čita ceo kontekst. U našim probama podela je na jednom projektu uštedela 20%, a na drugom koštala 15% više: tamo je malo napustilo jezgro, a većina zadataka čitala je nove datoteke nazad jednu po jednu. Zato optimizator procenjuje ravnotežu pre nego što išta predloži, i ne predlaže ništa kada se ne isplati.

**`plan`** (podrazumevano) samo čita:
1. **Uzorak sopstvenih zadataka projekta:** najnovijih 30 zahteva iz lokalnih zapisa Claude Code-a o projektu (prvi stvarni zahtev sesije i svaki posle `/clear` ili duže pauze). Sa manje od 10, model sam piše 15 tipičnih zadataka, a izveštaj to kaže.
2. **Prolaz modela:** cilj za svaki blok jezgra (ostaje, nova datoteka teme, postojeća), ime i okidač svake nove datoteke, i za svaki zadatak uzorka datoteke koje bi čitao. Zadatak čiji tekst ne kaže o čemu je (odobrenje, „nastavi“) označava se nejasnim i izostavlja.
3. **Pravila, skriptom:**
   - datoteka koju bi čitala polovina zadataka ili više ostaje u jezgru;
   - dve datoteke koje zajedno čita najmanje 70% zadataka koji čitaju bilo koju, od kojih je jedna ispod 3 KB, postaju jedna;
   - datoteka ispod 2 KB pridružuje se datoteci sa kojom se najčešće čita, ili ostaje u jezgru;
   - i red svake nove datoteke u mapi se računa: učitava se u svaku sesiju.
4. **Ravnoteža:** za svaku novu datoteku, njeni tokeni pri svakom zahtevu sesije koja je ne čita, prema 4 dodatna kruga konteksta sesije gde se čita. Dužina i kontekst sesije su sopstvene medijane projekta, iz njegovih zapisa; sa manje od 3 zabeležene sesije, podrazumevane vrednosti (40 zahteva, kontekst od 80k tokena), a izveštaj to kaže. 4 kruga po čitanju kalibrisana su na izmerenim izvršavanjima dva projekta. Gde datoteke tema već postoje i zabeleženo je dovoljno sesija, koriste se njihovi izmereni udeli čitanja.
5. **Presuda:** „podeli“ kada neto ušteda dostigne 10% onoga što jezgro košta sesiju; inače „ostavi kako jeste“ i, gde je jezgro preko svog ograničenja veličine, savet da se ograničenje podigne.

Izveštaj (`AI/.kb/optimize-<time>.md`) daje jezgro pre i posle, nove datoteke sa okidačima i udelima, šta ostaje u jezgru i zašto, i ravnotežu. Ne prikazuje tekst nijednog zadatka, samo brojeve i udele.

**Datoteke tema preko svog ograničenja veličine** (novo u 0.2.1). `plan` uzima i svaku datoteku teme koja je preko svog ograničenja veličine, osim ako ju je plan zadržao celu:
- **Model radi iz strukture datoteke:** njenih odeljaka, a odeljak preko ograničenja vidi kao njegov uvodni deo i njegove pododeljke. Deo čita samo gde naslov ne kaže dovoljno, nikad celu datoteku.
- **Jedan nivo, bez stabla.** Nova datoteka stoji pored svoje roditeljske, a mapa jezgra je navodi u redu roditeljske datoteke, sa tim kada je čitati: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.“ Naslov premeštenog odeljka ostaje na starom mestu, a ispod njega „Moved word for word to `FRONTEND_DIALOGS.md` on …“, pa stare reference i dalje vode tamo.
- **O predlogu odlučuje ograničenje veličine; procena samo obaveštava.** Svaka stavka kaže koliko bi podela uštedela ili koštala u tokenima po sesiji, po ceni čitanja iz keša. Datoteka teme se plaća samo kada je zadatak čita, pa na velikoj bazi znanja podela često malo uštedi, i izveštaj to kaže: „proposed for the size limit“.
- **Prostor u jezgru.** Svaka nova datoteka dodaje rečenicu u mapu jezgra, pri svakom zahtevu. Model dobija podatak koliko prostora jezgru ostaje i bira nekoliko širih datoteka umesto mnogo uskih. Izveštaj uz svaku stavku navodi veličinu jezgra: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Zadržano celo:** datoteka koja se ne može podeliti (jedan odeljak bez pododeljka ili arhiva koju nijedan zadatak ne čita) ostaje cela, sa razlogom. Podela koja bi ostavila datoteku preko ograničenja ili deli dalje ili kaže zašto ta datoteka ostaje cela. I podela koju izostavite iz brojeva zadržava se cela, na vašu reč. Svaka se beleži u `AI/.kb/kept.json` i ne predlaže se ponovo dok datoteka ne naraste za desetinu. Da biste je ponovo planirali, navedite je: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Izveštaji ispisuju tu komandu pored svake datoteke zadržane cele.

**`write`** je odobrenje: ponovo pokrenite skill sa `write` ili pritisnite `► upiši`. Da biste zadržali samo neke stavke, navedite njihove brojeve: `write 2,4` ili `write 1-5`. Sve što nije broj ili opseg odbija se i ništa se ne upisuje. Posao radi skripta, bez modela:
- prvo rezervna kopija;
- blokovi se premeštaju reč po reč, pod naslovima pod kojima su stajali; svaka nova datoteka počinje svojim naslovom i redom koji kaže kada je čitati; mapa dobija jedan red po datoteci, samo sa datotekom i njenim okidačem;
- svaka datoteka zadržava svoje završetke redova;
- **provera redova:** svaki red starog jezgra mora biti u novim datotekama reč po reč. Pri promašaju ili grešci stražara upis se poništava i rezervna kopija vraća;
- ne upisuje ništa ako se baza znanja promenila od plana;
- posle podele datoteke teme navodi reference koje do premeštenog odeljka stižu preko njegovog starog mesta (sledeće sređivanje nudi da ih usmeri na novu datoteku) i datoteke van baze znanja koje pominju podeljenu datoteku, na primer komandu ili agenta, za ručnu proveru.

**`tidy`** radi iz nalaza poslednje provere. Ako je provera starija od poslednje promene baze znanja, traži prvo proveru.
- Model predlaže izmenu za svaki nalaz: tačan stari tekst, novi tekst, vrstu i razlog.
- **Nikad** ne izmišlja pravilo, ne slabi „mora“ i ne uklanja odluku osobe ni red „won't do“. Projektna odluka ostaje i gde je kod sprovodi. Protivrečnost se navodi za vas, nikad ne rešava. Gde je jedna njena strana red učenja u smernicama, red `Učenje` na stranici je rešava jednim pritiskom.
- **Nalaz može da ostavi kakav jeste,** sa razlogom: na primer dva unosa istog oblika koja beleže različite stvari. `tidy write` ga beleži, a provera ga izostavlja dok se njegov tekst ne promeni.
- Dobijate numerisanu listu. `tidy write`, sa brojevima koje zadržavate (nijedan: svi), ili `► upiši`, primenjuje ih: rezervna kopija, svaka izmena samo gde stari tekst stoji tačno jednom, reprodukcija dnevnika (izmene primenjene na stari tekst moraju dati novi tekst tačno), stražar i dnevnik izmena (`AI/.kb/changes-<time>.md`).

**`tidy full`** je pažljiv prolaz kroz svaki red svake datoteke, samo na zahtev: podagent po datoteci, sa istim pravilima i još jednom proverom, da je svaki stari red ili zadržan ili obuhvaćen izmenom.
- **Kada se isplati:** tek posle velike prerade, kao što je spajanje mnogo dokumenata, prvo sređivanje starog projekta ili velika podela. Na bazi znanja koja se održava ručno malo dobija: u našem merenju jednu je smanjio za 0.6%, a njegova vrednost bilo je nekoliko ispravki, od kojih je jedna prava greška koju provera nije videla.
- **Šta košta:** oko $3–6 za bazu znanja od 115 KB, više za veću. Preko 200 KB prvo staje sa svojom procenom, a `tidy full go` (ili `► pokreni` na stranici) ga pokreće.
- **Na šta paziti:** pročitajte numerisanu listu pre nego što je odobrite. Prepisuje tekst, a o protivrečnostima odlučujete vi.

**Šta ne radi:** ne pravi stablo (svaka datoteka teme ostaje jedan nivo ispod mape jezgra), ne commit-uje i ne pokreće se sam: nijedna opcija ga ne pokreće. Puni prolaz samo preformuliše: ništa ne deli.

## Dokazi za pravila

Pravilo o komandi ili okruženju može se proveriti prema onome što rade vaše sesije. Učenje daje takvom pravilu **detektor**, a provera u vašim sesijama broji koliko se često pravilo javilo, važilo ili bilo osporeno.

- **Detektor** navodi svoje pravilo (datoteku i prve reči pravila onako kako tamo stoje) i tri obrasca:
  - `scope`, na komandama: kada je pravilo važno (`pytest`);
  - `confirm`, na takvoj komandi i njenom izlazu: pravilo je važilo (`python -m pytest` i njegovi testovi su prošli);
  - `contradict`, opciono: pravilo nije važilo, na primer način pred kojim upozorava je radio. Greška koja je naučila pravilo potvrđuje ga, pa to nikad nije contradict.
- **Uzima se samo uz dokaz.** Skripta učenja zadržava detektor samo gde je njegov `confirm` važio u najmanje dve od najnovijih sesija projekta, i sama navodi te sesije. Obrazac mora da se prevede, ostane ispod 200 znakova i ne sme imati ponovljenu grupu sa ponavljanjem unutra (koje bi moglo da radi beskonačno). Detektor koji ovo ne ispuni izostavlja se, a pravilo ostaje kako je napisano.
- **Uzet, fiksiran je.** Kasnije se može menjati samo njegov `contradict`: ispravka može samo da izvuče pravilo iz dokaza, nikad da ga izmisli. Novi detektor traži novi id.
- **Provera ga broji**, skriptom, nad 30 najnovijih interaktivnih sesija: odeljak **Rule evidence** u svom izveštaju, tabela pravila sa brojem sesija u kojima se svako javilo, važilo i bilo osporeno, i pravila koja se nikad nisu javila. Pravilo osporeno skorije nego što je poslednji put važilo je nalaz, od 10 sesija: možda je zastarelo. Presuda ne zavisi od toga.
- **Panel** ga prikazuje pod `Zadnja provera`: `pravila  12 pod nadzorom · ▲ 1 u sukobu`.
- **Detektori su lokalni,** u `AI/.kb/detectors.json`, pored stanja drugih alata. Režim modela provere (bez Node) ne broji nijedan.

## Dva podešavanja smernica

Smernice (`AI/README.md`) pripadaju projektu. Kažu:
- šta vredi zapisati i gde ide;
- kakav oblik ima unos: pravilo ili činjenica, zašto i kako znamo (izmereno, pročitano ili zaključeno);
- da se ispravlja pre nego što se doda;
- kako pisati.

Dva njihova reda su podešavanja koja alati čitaju:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Režim učenja** je `piše samostalno` ili `prvo predlaže` (u smernicama: `writes on its own` ili `proposes first`).
- **Ograničenja veličine:**
  - **Podrazumevano je 15 KB za jezgro i 25 KB za datoteku teme.** To su vrednosti procene, ne merenja.
  - **Dobro organizovanom velikom projektu može trajno trebati veće jezgro.** Provera tada kaže „ostavi tako, preko ograničenja“ i predlaže novu vrednost.
  - **Bez reda važe podrazumevane vrednosti.** `► Init` dodaje red pored postojećeg teksta.
- **Menjanje:**
  - Stranica menja oba podešavanja pritiskom i prvo pravi rezervnu kopiju smernica.
  - Ograničenja veličine menjaju se u koracima od 5 KB, u rasponu 5–100 KB za jezgro i 10–100 KB za datoteku teme.
  - Ili uredite red ručno.
- **Oba reda se prepoznaju samo na engleskom, kako je gore napisano.** U bazi znanja pisanoj na drugom jeziku ova dva reda ostaju na engleskom.

## Stranica panela

`t` otvara stranicu optimizacija, red za svaki način da se potroši manje tokena. Njen red `Baza znanja` otvara ovu stranicu. `h` prikazuje pomoć same stranice.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Stranica baze znanja u Forge HUD-u: brza provera čeka krug, radi i presuda prelazi iz sredi ručno u ostavi tako"></p>

| Red | Šta prikazuje |
|---|---|
| `Uvek učitano` | Datoteke jezgra, njihova veličina i procena tokena. Ispod, `preko ograničenja veličine od 15 KB` kada je jezgro preko svog ograničenja. |
| `Datoteke tema` | Koliko ih ima, gde i njihova veličina. `1 preko 25 KB` kada je datoteka preko svog ograničenja; datoteka koju je plan zadržao celu ne računa se dok ne naraste za desetinu. |
| `Zadnja provera` | Presuda sa svojim znakom i kada je radila. Ispod, procenjena ušteda, `samostalno · ≈$0.31` kada je mod sam pokrenuo proveru, i [dokazi za pravila](#dokazi-za-pravila) (`pravila  12 pod nadzorom · ▲ 1 u sukobu`) gde je učenje upisalo detektore. Protivrečnost stoji ispod kao `▲ 1 sukob · odlučuješ ti`; gde je jedna njena strana red učenja u smernicama, red kaže da je red `Učenje` rešava jednim pritiskom. Dok protivrečnost stoji, presuda nikad nije označena kao urađena. |
| `Promene od tada` | Datoteke izmenjene od kada je baza znanja zabeležena i nove (`+AI/x.md`). `novi odeljak na kraju: …` kada je jezgro poraslo na svom kraju, što nije mesto za novo znanje. |
| `Provera  ► brza  ► temeljna` | Pokreće proveru. |
| `Učenje  ► sada  ► predloži` | Pokreće učenje. `► sada` upisuje ili navodi, kako kaže režim projekta. Ispod je poslednji unos dnevnika učenja (`poslednje: ✓ 3 unosa` ili `poslednje: ništa nije zadržano`). |
| `► Init` | Pokreće init. Pored njega, `okvir je potpun` ili šta okviru nedostaje (`nedostaje: smernice, …`). Jezgro bez pravila učenja to kaže plavim redom ispod njega: Claude tada uči samo na zahtev, a `► Init` dodaje pravilo. |
| `► upiši` | Pojavljuje se kad se `► Init` ili `► predloži` završi u ovoj sesiji i odobrava ono što je predložio. |
| `Optimizacija  ► plan  ► sredi  ► sve` | Pokreće optimizator: plan koji deli jezgro i datoteke tema preko ograničenja, sređivanje iz poslednje provere ili puni prolaz, koji samo preformuliše. Ispod, procena punog prolaza iz veličine baze znanja i poslednji korak (`poslednje: ▲ plan: podeli · 89.5 KB → 10.3 KB · ≈ +50%`, `poslednje: ▲ plan: podeli 5 datoteka · 7 novih`, `poslednje: ✓ upisane izmene: 2`, `poslednje: ▲ neizmenjeni nalazi za odobrenje: 31`, `poslednje: nema šta da se popravi · 1 sukob za tebe`). Njegova dugmad čeka prvu proveru. |
| `► upiši`, `► pokreni` (Optimizacija) | Odobrenje koje poslednji korak optimizatora čeka: `► upiši` posle plana koji kaže podeli, posle liste izmena ili nalaza ostavljenih kakvi jesu; `► pokreni` za puni prolaz koji je stao na svojoj proceni. Pulsira. |
| `Učenje  ● piše samostalno  ○ prvo predlaže` | Režim učenja. Pritisak menja red smernica. Prikazuje se kada projekat ima smernice. |
| `Ograničenje veličine jezgra  − 15 KB +` | Ograničenje veličine jezgra. Pritisak menja red smernica. Prigušeno i nije dugme dok smernice nemaju takav red. |
| `Ograničenje tematske datoteke  − 25 KB +` | Isto, za datoteku teme. |

- **Pritisak na dugme skilla:**
  - Dok Claude radi, red prikazuje `‖ na čekanju`.
  - Kad pokretanje počne, red prikazuje spiner dok se ne pojavi njegov rezultat.
- **Znakovi:**
  - ono što se može pritisnuti je cijan;
  - `●` označava vrednost koja se koristi, a `○` drugu vrednost;
  - `▲` znači da nešto treba pogledati.
- **Ispod svakog skilla** red kaže šta radi sa datotekama: `samo čita: …` (Provera), `upisuje u AGENTS.md ili AI/; ► predloži prvo pita` (Učenje), `deli prevelike datoteke ili sređuje; ► upiši` i `► sve: samo doteruje · ≈ $… · retko se isplati` (Optimizacija), `predlaže, upisuje posle ► upiši; nikad ne prepisuje` (Init).
- **Šta pulsira**, uvek samo jedno: `► upiši` ili `► pokreni` optimizatora dok njegov poslednji korak čeka vas; inače `► plan` na presudi „podeli“, `► sredi` na „sredi“ (osim ako su ostale samo protivrečnosti, koje samo vi možete da rešite), zatim `► plan` gde je datoteka teme preko svog ograničenja veličine. Kad optimizator odgovori na proveru, miruje do sledeće provere. Dok traje Claudeov krug, ništa ne pulsira: pritisak bi samo čekao na red. `► sve` nikad ne pulsira: retko se isplati.
- **Dok baza znanja nije postavljena** (jezgro sa smernicama), blok `Prvi koraci` stoji umesto skillova:
  - numerisani koraci: `► Init`, zatim Provera, Učenje i Optimizacija, prigušeni i označeni sa `posle Init`, bez dugmeta dok init ne upiše okvir;
  - korak koji treba preduzeti pulsira, a znak rečima pored njega to kaže: `← počni ovde` pored `► Init`, zatim `← kad Claude predloži` pored `► upiši`;
  - ispod `► Init`, šta okviru nedostaje (`nedostaje: …`); projekat bez ikakve baze znanja iznad bloka kaže „Još se ništa ne učitava u svaku sesiju.“;
  - režim učenja i ograničenja veličine pojavljuju se kada init upiše smernice.
  - Ukucan, svaki skill i dalje radi: blok samo vodi.
  - Kad je okvir postavljen, stranica se prikazuje u celini, a `► brza` pulsira sa `← sledeće: prva ocena` do prve provere.
  - Sa isključenom opcijom Pokret ništa ne pulsira; znakovi ostaju.

**Njena podešavanja** stoje na dnu stranice. Nalaze se i u `/config`, kao „Baza znanja: …“.

| Opcija | Podrazumevano | |
|---|---|---|
| Provera preko | `script` | Kako provera broji kada je pokrene dugme: `script` (Node; tačno, manje tokena) ili `model` (bez Node; više tokena, manje tačno). `off` ne prikazuje žive brojeve na stranici, samo one iz poslednjeg izveštaja, i ne pokreće automatiku. |
| Automatika | uklj. | Jednom ponovo broji brojeve stranice kad sesija počne, posle kruga koji je izmenio datoteku baze znanja i na svom tajmeru. Problem stavlja žuti `▲` pored `t`. Samo čita datoteke i ne troši tokene. |
| Tajmer | 10 minuta | Sa uključenom automatikom broji i na svakih toliko minuta (0, 5, 10 ili 30), da se vidi i izmena napravljena u drugom uređivaču. |
| Auto provera | isklj. | Sa uključenom automatikom, kad nađe novi problem, mod sam pokreće `► brza`. Čini to jednom za svako stanje baze znanja, kada je Claude neaktivan. **Troši tokene**: oko $0.2–0.6 na Claude Opus 5.5 po cenama API-ja. |
| Auto učenje | isklj. | Pošto se razgovor sažme, mod pokreće učenje na kraju kruga, jednom po sažimanju. **Troši tokene.** Dok je isključeno, `▲` posle sažimanja kaže da bi učenje moglo vredeti pokrenuti. |

## Bezbednost

- **Rezervna kopija pre svakog upisa.** Init, učenje, optimizator i dva podešavanja stranice prvo prave rezervnu kopiju datoteka koje će menjati, u `AI/.kb/backup-<time>/`. Datoteke uputstava su često necommit-ovane ili ignorisane, pa se na git ne može računati da ih vrati. Pokretanje koje ništa nije promenilo uklanja svoju kopiju.
- **Stražar posle svakog upisa.** Init i učenje upoređuju redove datoteka pre i posle.
  - **Za init, ovo su greške:**
    - uklonjen ili zamenjen red (red premešten u drugu datoteku je u redu);
    - rezervisano mesto ostavljeno u tekstu;
    - datoteka teme koje nema u mapi;
    - okvir kome nedostaje deo.
  - **Za učenje, ovo su greške:**
    - uklonjena odluka osobe;
    - datoteka teme bez reda u mapi.
  - **Ispravka je dozvoljena** i navodi se za dnevnik.
  - **Podela optimizatora** drži se kao init (red može da se premesti, nikad da nestane), a njegovo sređivanje kao učenje. Pri grešci sam poništava upis.
  - **Šta se dešava sa greškom:** skill je ispravlja iz rezervne kopije i ponovo pokreće stražara.
- **Uske dozvole.** Svaki skill sme da upisuje samo ove datoteke:
  - provera: `AI/.kb/`;
  - init i učenje: `CLAUDE.md`, `AGENTS.md` i `AI/`;
  - i init još `.gitignore`;
  - optimizator: `AI/.kb/` (svoje odgovore); njegova skripta menja bazu znanja samo u koraku `write` koji ste tražili.
  - Sve drugo nije unapred odobreno: za to važe uobičajena pravila dozvola Claude Code-a.
- **Stranica upisuje jednu datoteku:** dva reda smernica, na pritisak, posle rezervne kopije.
- **Nikad:** commit, push, promena koda ili pokretanje build-a ili testa.

## Zahtevi

- **Claude Code 2.1.328 ili noviji**, sa instaliranim modom.
- **Node.js 22.18 ili noviji** za skripte skillova, koje direktno izvršavaju TypeScript. Bez njega:
  - provera nudi svoj režim modela;
  - init i učenje nastavljaju bez skripte. I dalje prvo prave rezervnu kopiju svake datoteke, ali nema stražara ni zabeleženog stanja, i to kažu.
- Skillovi su obični skillovi agenata. GitHub Copilot CLI ih je učitao u jednoj probi, ali podržan je samo Claude Code.

## Cena i podaci

- **Pokretanje je običan krug vaše sesije, na njenom modelu.** Košta tokene po cenama API-ja, ili se na pretplati računa u limite korišćenja vašeg plana.
- **Šta su pokretanja koštala u našim probama.** Ovo su izmereni primeri, ne obećanja: novembar 2026, Claude Opus 5.5, cene API-ja, nekoliko projekata.
  - init: $0.6–1.0;
  - učenje: $0.25–0.8;
  - brza provera: $0.2–0.6;
  - plan optimizatora: $0.6–0.75; sređivanje: oko $0.25; korak `write`: $0.15–0.45 (krug; samo premeštanje je skripta);
  - puni prolaz: oko $3–6 za 115 KB.
- **Automatika i njen tajmer samo čitaju datoteke i ne troše tokene.** Samo Auto provera i Auto učenje pokreću izvršavanja sami, a obe su podrazumevano isključene.
- **Šta se čita:**
  - datoteke projekta;
  - za učenje i procenjenu uštedu, lokalni zapisi Claude Code-a o ovom projektu (`~/.claude/projects/<project>/`);
  - za plan optimizatora, tekst najnovijih zahteva u tim zapisima (najviše 30, svaki skraćen na 400 znakova), kao njegov uzorak. Ide modelu vaše sesije kao i svaka datoteka koju Claude čita; njegov izveštaj sadrži samo brojeve.
- **Šta napušta vaš računar:** ništa osim sopstvenih poziva modelu vaše sesije Claude Code-a. Pogledajte [PRIVACY.md](../PRIVACY.md).

## Šta još ne radi

- **Ravnoteža optimizatora je procena.** Njegova 4 kruga po čitanju kalibrisana su na dva projekta, a njegov uzorak je procena modela koje bi datoteke svaki zadatak čitao. Posle podele, odeljak „Topic file reads“ provere prikazuje stvarna čitanja.
- **Datoteka teme se deli samo na svojim naslovima.** Odeljak preko ograničenja veličine bez pododeljka ne može da se podeli i ostaje ceo; ako ga ručno grupišete u pododeljke, kasniji plan može da ga podeli.
- **Podela datoteke teme je više zbog njenog ograničenja veličine nego zbog tokena.** Datoteka teme se plaća samo kada je zadatak čita, pa je njena procena samo orijentir: na našem drugom projektu procena za svaku predloženu podelu bila je mali gubitak.
- **Pragovi i podrazumevana ograničenja veličine su vrednosti procene.** Potiču od nekoliko projekata, od praznog do onog čije je jezgro preraslo 50 KB.
- **Deo provere koji radi model može se razlikovati između pokretanja.** Deo koji radi skripta je tačan.
