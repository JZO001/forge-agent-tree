# Optimizacija tokena

Radimo na načinima da u Claude Code-u potrošimo manje tokena bez lošijih odgovora. Ova stranica otvoreno beleži svaku tehniku, da bi svako mogao da proveri naše tvrdnje:
- šta smo uradili;
- šta smo izmerili;
- šta je koštalo;
- šta je pošlo naopako.

Metode su pisane za bilo koji projekat. Brojke potiču iz projekata koje smo merili i označene su kao primeri.

| Tehnika | Stanje |
|---|---|
| [Optimizacija baze znanja](#optimizacija-baze-znanja) | **U modu od 0.2.0.** Četiri skilla i jedna stranica u panelu postavljaju bazu znanja projekta, proveravaju je, održavaju ažurnom i optimizuju (pogledajte [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md)). Probni rad na pravim zadacima kodiranja našao je da je podela bezbedna za kvalitet, dok je njena ušteda zavisila od projekta ([Primer 4](#primer-4-probe-ponašanja-na-pravim-zadacima-kodiranja-novembar-2026)), a nedelja pravog rada posle podele ovog repozitorijuma uštedela je 20% njegovog troška ([Primer 5](#primer-5-nedelja-pravog-rada-posle-podele-novembar-2026)), pa optimizator procenjuje ravnotežu pre podele ([Ravnoteža optimizatora](#ravnoteža-optimizatora)). Metod ispod radi i ručno. Ništa što troši tokene ne radi osim ako ga pokrenete ili uključite jednu od dve opcije koje su podrazumevano isključene. |
| [Tokenska dijeta](#tokenska-dijeta) | **U modu od 0.2.0.** Stranica u panelu meri ono što svaki zahtev nosi, a sesije projekta nikad ne koriste, jednim pritiskom nudi izostavljanje neiskorišćenih alata i MCP servera i označava agenta koji stalno upada u istu grešku (pogledajte [TOKEN_DIET.md](TOKEN_DIET.sr.md)). Ne poziva nijedan model i ne troši tokene. |
| [Sažimanje na pragu](#sažimanje-na-pragu) | **U modu od 0.2.0.** Na kraju kruga, gde je kontekst dostigao prag (podrazumevano 50%) i porastao 200k tokena iznad poslednje osnove, panel sažima sam (podrazumevano od 0.2.1) ili, kada je taj prekidač isključen, kaže da se sažimanje isplati (pogledajte [CONTEXT.md](CONTEXT.sr.md)). Reprodukcija pravih zapisa procenila je uštedu na 15–18% troška glavnih razgovora pri 50%, pre onoga što sažimanje izgubi. |
| [Saveti za delegiranje: model i effort za podzadatke](#saveti-za-delegiranje-model-i-effort-za-podzadatke) | **Istraživanje, zaključeno.** Izmerena su tri koraka (novembar 2026). Model sledi savet kad delegira, ali retko delegira, a na zadacima od jednog prompta delegiranje nije ništa uštedelo. Na pitanjima pretrage mali model na srednjem effortu stigao je u okvir naše mere velikog modela uz 3% cene. U A/B testu na realističnim zadacima model je delegirao jednom u 60 sesija, a cenu nisu snizili ni savet ni usmeravanje moda ([Šta je pokazao A/B test](#šta-je-pokazao-ab-test)). Ništa nije napravljeno. |

## Optimizacija baze znanja

### Problem

Claude Code učitava datoteku sa uputstvima projekta u **svaku** sesiju: `CLAUDE.md`, a kroz njega `AGENTS.md`. Svaki podagent opšte namene i svaki agent workflow-a učitava je ponovo. Takva datoteka raste sa projektom, dok većina nje ne postane važna samo za nekoliko zadataka. U prvom repozitorijumu koji smo merili dostigla je 91 KB, oko 30 000 tokena, učitanih u svaku sesiju i svakog agenta.

### Pristup

- **Malo jezgro** koje treba svakom zadatku ostaje u datoteci uputstava.
- **Datoteke tema** (`AI/*.md`) preuzimaju ostalo, jedna tema po datoteci.
- **Mapa** u jezgru navodi, za svaku datoteku teme, zadatke pre kojih je čitanje obavezno.
- **„Always“ (Uvek):** nekoliko pravila koja svaki zadatak mora da poštuje i koja preseku teme dobijaju sažetak od jednog reda u jezgru, sa pokazivačem na njihovu datoteku.

Kako skillovi moda ovo postavljaju i održavaju u formi, nalazi se u [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md). Ovo poglavlje pokriva još dve stvari:
- metod za premeštanje postojeće, narasle datoteke uputstava u ovaj raspored, bez gubitka ičega;
- kako utvrditi da li se premeštanje isplatilo.

### Metod

1. **Rezervna kopija.** Svako pokretanje prvo kopira datoteke koje će dirati. Datoteke uputstava su često ignorisane u gitu ili necommit-ovane, pa se na git ne može računati da ih vrati.
2. **Popis pre.** Razložite bazu znanja na atomske stavke, svaka je pravilo, odluka, činjenica, lekcija, postupak ili referenca. Svaka stavka ima:
   - tvrdnju od jedne rečenice;
   - jačinu: must, should ili info;
   - tačan citat iz izvora, sa njegovim redom;
   - datum, ko je odlučio i razlog, kada ih tekst navodi.

   Skripta proverava da svaki citat postoji doslovno u izvoru i da je svaki naslov i pasus pokriven.
3. **Faza 1: premeštanje doslovno.** Odeljci se premeštaju u datoteke tema nepromenjeni. Samo mapa jezgra, njegovi sažeci od jednog reda („Always“) i njegova radna pravila su novi tekst. Skripta zatim proverava da svaki neprazan red stare datoteke i dalje postoji, nepromenjen, u novim datotekama.
4. **Poređenje posle.** Pošto je premeštanje doslovno, citirani red svake stavke može se naći mehanički. Njegov uslov učitavanja dolazi iz mape:
   - **zadržano u jezgru:** uvek učitano;
   - **degradirano:** učitava se samo na svoj okidač;
   - **nedostižno:** nijedan okidač ne vodi do njega;
   - **izgubljeno.**
5. **Faza 2: sažimanje, pažljivo.**
   - **Šta odlazi:** ponavljanja, zastareli tekst, reference na odeljak samo po naslovu i razvučenost.
   - **Šta ostaje:**
     - projektna odluka, čak i kad je kod sprovodi, jer kod ne pokazuje da je to zahtev;
     - svako pravilo, broj, uslov, razlog i datum.
   - **Dnevnik izmena:** svaka izmena ulazi u njega, sa vrstom, starim tekstom reč po reč, novim tekstom i razlogom.
   - **Provera:** skripta proverava da je svaki red starih datoteka ili i dalje tu ili obuhvaćen dnevnikom. Zatim reprodukuje dnevnik: svaka zabeležena izmena, primenjena na stari tekst, mora tačno dati novi tekst.
6. **Polaganje ispita znanja.** Ista pitanja idu staroj i novoj bazi znanja, da se vidi da li model i dalje nalazi i primenjuje pravila (detalji ispod).
   - Isplati se posle podele.
   - Posle sažimanja pokrenite ga samo na datotekama koje su se smanjile za najmanje 10%.

#### Ispit znanja

- **Pitanja iz starog popisa:** nekoliko o jezgru i o svakoj datoteci teme. Naš prvi ispit imao je 60 pitanja, 8 o jezgru i 4 za svaku datoteku teme.
  - **Pitanja-scenariji** (44 od 60): realističan mali zadatak čiji tačan odgovor zavisi od pravila, bez njegovog imenovanja. Na primer: „dodajete `started 3m ago` u red agenta: koju boju uzimaju `3m` i `ago`?“
  - **Pitanja za prisećanje** (16 od 60).
  - Svako pitanje ima ključ odgovora i uslov „pogrešno ako“.
- **Dva peščanika.** Oba su lokalni klonovi repozitorijuma bez udaljenog repozitorijuma. Jedan drži staru datoteku uputstava, drugi novo jezgro i datoteke tema.
- **Sveže headless sesije.** Svako pitanje radi u novoj `claude -p` sesiji u svakom peščaniku, dvaput:
  - dostupni su samo alati Read, Grep i Glob;
  - nema MCP servera i nema sačuvane sesije.

  Dnevnik sesije pokazuje koje je datoteke tema model pročitao.
- **Slepo ocenjivanje.** Odvojena sesija u neutralnoj fascikli ocenjuje četiri odgovora na svako pitanje prema ključu. Vidi ih pod izmešanim oznakama i nikad ne saznaje koja je baza znanja napisala koji.
- **Regresija:** stara baza znanja u proseku ima najmanje pola poena bolji rezultat, računajući prolaz kao 1, delimično kao 0.5 i pad kao 0.

### Procena uštede

Ušteda se može proceniti pre podele, iz sopstvene istorije projekta, bez poziva modelu. Claude Code čuva lokalni zapis svake sesije (`~/.claude/projects/<project>/`). Svaki zahtev modelu u njemu beleži svoje tokene:
- upisane u keš prompta;
- pročitane iz njega;
- nekeširani ulaz;
- izlaz.

Procena reprodukuje taj prošli rad kao da je manje jezgro bilo na mestu.

- **Razlika po učitavanju (Δ):** za koliko manje tokena nosi uvek učitani deo. Veličine datoteka daju besplatnu procenu; dva kratka headless izvršavanja, po jedno za svaki raspored, mere je.
- **Koji zahtevi nose datoteku uputstava:**
  - glavna sesija, podagenti opšte namene i agenti workflow-a je učitavaju;
  - ugrađeni agenti za pretragu (kao što su Explore i Plan) i agenti vodiči ne učitavaju.
- **Upisano ili pročitano:**
  - Pri hladnom startu datoteka se upisuje u keš. To obuhvata novu sesiju ili agenta, prvi zahtev posle sažimanja i istekao keš. Sa jednosatnim vekom, upis košta dvostruku cenu ulaza.
  - Pri svakom drugom zahtevu čita se, po malom delu cene ulaza.
  - Potrošnja svakog zahteva pokazuje koje je od toga.
- **Advisor** čita prosleđeni zapis nekeširano, pa svaka konsultacija plaća datoteku po ceni ulaza modela advisora.
- **Šta se vraća:**
  - Datoteke tema koje zadatak čita ostaju u ostatku tog konteksta.
  - Njihovo čitanje može da traži dodatne krugove, a svaki dodatni krug ponovo čita ceo kontekst.

**Bez istorije** (novi projekat ili datoteka uputstava kopirana iz drugog projekta) nema šta da se reprodukuje. Provera tada prikazuje:
- dobitak po događaju: keširan zahtev, hladan start, novi agent, konsultacija advisora;
- generičke primere sesija, označene kao primeri.

Takođe kaže da podaci projekta još ne postoje i da je prava procena vredna pokretanja posle nekoliko dana rada.

#### Primer: prvi repozitorijum

Ovo je projekcija, ne merenje. Uzima dva dana rada na repozitorijumu pre podele ($497 po cenama API-ja) i ponovo ih računa sa veličinama datoteka posle nje.

| Pročitanih datoteka tema po kontekstu | Neto ušteda | Ostaje pozitivna dok čitanja dodaju manje od |
|---|---|---|
| nijedna (gornja granica) | 6.0% | 12.8% više krugova |
| 2 | 5.0% | 10.7% više krugova |
| 4 | 4.0% | 8.6% više krugova |
| svih 13 | −0.2% | nikad: gubi i bez dodatnih krugova |

- **Gornja granica u tokenima:**
  - 18% manje upisano u keš;
  - 6.5% manje pročitano iz njega;
  - 6.8% manje nekeširanog ulaza advisora.
- **Duge glavne sesije malo dobijaju.** Njihov kontekst ide do stotina hiljada tokena, pa je 30 000 manje mali udeo, a čitanja iz keša su jeftina.
- **Hladni startovi dobijaju najviše:** novi agenti, headless izvršavanja, istekao keš. U kratkim headless izvršavanjima ispita novi raspored koštao je 44% manje po pitanju.
- **Čitanje svake datoteke teme gubi.** Podela se isplati samo kada su okidači precizni.
- **Neto zavisi od dve stvari koje još nisu izmerene na pravom radu:**
  - koliko datoteka tema kontekst čita;
  - koliko krugova to dodaje.

  Kasnije merenje na pravim sesijama sa novim rasporedom zamenjuje ove pretpostavke. Kao svaka procena ovde, pokreće se samo kad to zatražite. Nedelju dana posle podele, to merenje je i urađeno: [Primer 5](#primer-5-nedelja-pravog-rada-posle-podele-novembar-2026).

### Šta smo naučili (i šta alat mora da radi)

1. **Prvo premeštaj doslovno, sažimaj kasnije.** Doslovno premeštanje može se dokazati kao bez gubitaka skriptom: 502 od 502 reda u našoj prvoj podeli. Prepisivanje se ne može tako dokazati, pa ide drugo, sa dnevnikom izmena, pošto se prva faza odobri.
2. **Uvek pravi rezervnu kopiju.** U našem prvom projektu datoteke uputstava bile su ignorisane u gitu, pa ih git ne bi vratio.
3. **Dajte ocenjivačima popisa jedan rubrik.**
   - Naših šest ocenjivača, svaki na svom delu, označilo je između 12% i 85% sličnog opisnog teksta sa „must“, pa se brojevi nisu mogli porediti.
   - Ponovno ocenjivanje svega u jednom prolazu, sa jednim rubrikom i zajedničkim primerima, ispravilo je to: 703 must, 4 should, 254 info.
4. **„0 nedostižnih“ ne dokazuje ništa** kada mapa i datoteke dolaze sa istog spiska: svaka datoteka je po konstrukciji dostižna. Samo probe ponašanja pokazuju da li se okidač aktivira za pravi zadatak.
5. **Proverite redove sa sažecima.** Sažeci jezgra od jednog reda su novi tekst. Dva od naših prvih sedam bila su netačna prema izvoru. Pravila koja su pogrešno iskazali:
   - imena modela i znakovi se ne prevode;
   - tri znaka vremena su poznati izuzetak od pravila jedne ćelije.
6. **Okidač imenujte po temi, ne samo po datotekama.**
   - Naš ispit je našao dva okidača koja su navodila datoteke, ali ne i temu. Pitanje o beleženju obaveštenja nikad nije otvorilo datoteku obaveštenja, pa model nije znao za pravilo koje zabranjuje upravo taj hook.
   - Proširivanje oba okidača to je ispravilo.
   - Za pravilo koje preseca teme i skupo je prekršiti, sažetak „Always“ od jednog reda u jezgru radio je čak i tamo gde datoteka teme nije otvorena.
7. **Jedna ocena može sakriti prazninu u znanju.**
   - Na jednom pitanju obe verzije su pale na strogom ključu. Ali stara je citirala pravilo koje zabranjuje i označila sukob, dok nova uopšte nije znala to pravilo.
   - Ocenjujte dve stvari odvojeno: da li odgovor **zna** pravilo i da li ga **poštuje**.
   - Kad zadatak ide protiv pravila, označavanje sukoba i pitanje računa se kao tačno.
8. **Ispit nalazi i odstupanje između baze znanja i koda.**
   - U našem ispitu nova verzija je otvorila test i prijavila šta on zaista radi: testira 7 širina. Datoteka uputstava je govorila „svaka širina od 36 do 120“, a stara verzija je to ponovila.
   - Izgledalo je kao regresija. Bilo je to pogrešno pravilo, i ispravili smo tekst.
   - Alat mora takve slučajeve da prijavi kao posebnu kategoriju: baza znanja i kod se ne slažu.
9. **Ocenjivanje je šumovito.** Isti odgovor ocenjen je jednom „prolaz“, jednom „delimično“, zavisno od odgovora ocenjenih pored njega. Ponovite svako pitanje, najmanje dvaput po verziji, i regresiju računajte samo kad je dosledna.
10. **Izvođač mora tačno da poštuje ograničenje troška.**
    - Naše prvo ponovno pokretanje dvaput je brojalo trošak ranijih izvršavanja i stalo posle jednog. Ispravili smo.
    - Pokretanje svih prvih pokušaja pre bilo kog drugog znači da zaustavljanje zbog ograničenja ipak ostavlja svako pitanje odgovoreno jednom u obe verzije.
11. **Eksperimentišite u peščaniku.** Koristite lokalne klonove bez udaljenog repozitorijuma, bez MCP servera i alate samo za čitanje, da nijedna probna sesija ne može da pošalje, objavi ili upiše bilo gde.
12. **Podagenti ne mogu zameniti sveže sesije.**
    - Podagent radi u fascikli roditelja, dobija uputstva kao roditelj i nasleđuje njegov okvir.
    - Samo odvojena headless sesija pokazuje kako se nova sesija ponaša sa datom bazom znanja, i samo ona prijavljuje svoje tačne tokene i cenu.
13. **Budite iskreni o uštedi.**
    - U glavnom razgovoru datoteka uputstava čita se iz keša, što košta delić centa po zahtevu, pa je ušteda tamo mala.
    - Veća je tamo gde kreće mnogo agenata ili se keš ohladi, a svaka sesija dobija prostor u kontekstu.
    - Ne obećavamo dobitak u kvalitetu.
    - Na pretplati ne možemo reći koliko se sporije troše limiti.
14. **Veliki dobitak je podela. Sažimanje je ispravka.**
    - U oba projekta koja smo merili podela je smanjila uvek učitani tekst za 86% i 69%.
    - Pažljivo sažimanje je dobilo 0.6% i 2.2%.
    - Njegova vrednost je ispravnost: odlazi zastareli tekst, protivrečnosti i pogrešne reference.
15. **Zato radite ovim redom:**
    1. provera;
    2. podela, kad je jezgro preko svog ograničenja veličine i mnogo njega pripada samo jednoj temi;
    3. zatim sređivanje, ručno ili vođeno.
16. **Red mape plaća se u svakoj sesiji.** Dajte mu samo datoteku i njen okidač. U jednoj od naših podela opis u svakom redu koštao je 6 KB za sedam redova.
17. **Reprodukujte dnevnik izmena.** Provera redova promašuje izmenu koja se proteže kroz više redova. Primena svake zabeležene izmene na stari tekst mora tačno dati novi tekst.
18. **Podela nije oštetila kvalitet na pravim zadacima kodiranja.** U 22 prava zadatka i 44 kratka pitanja na dva projekta, podeljena verzija je kršila najviše 0.25 pravila više po izvršavanju i nikad nije dosledno promašila pravilo. Dva njena okidača nisu se aktivirala za zadatak koji su trebala da pokriju; pooštrili smo ih, a ponovno izvršavanje pročitalo je obe datoteke.
19. **Da li podela štedi novac zavisi od onoga što zadatak čita nazad.** Ušteda je ono što napušta jezgro; trošak je ono što zadatak čita nazad, plus krug za svaku datoteku koju čita. Gde je 136 KB napustilo jezgro, pravi zadaci su koštali 20% manje. Gde je 35 KB napustilo jezgro, a dve male datoteke od toga čitane su u svakom izvršavanju, koštali su 15% više.
20. **Držite u jezgru ono što treba većini zadataka, a male datoteke koje se čitaju zajedno stavite u jednu.** Mala datoteka koju čita svaki zadatak ne štedi ništa: ionako završi u kontekstu, a košta još i krug.

### Primer 1: prva podela (ovaj repozitorijum, novembar 2026)

> Ovaj repozitorijum drži svoje datoteke uputstava, svoje datoteke tema i radnu fasciklu optimizacije lokalno (ignorisano u gitu), pa ovde navedene datoteke nisu na GitHubu. To je neobično: većina projekata deli svoju bazu znanja u repozitorijumu, a init moda to radi podrazumevano.

Sve brojke potiču iz jednog repozitorijuma, Claude Opus 5.5 sa podešavanjima korisnika, i cene API-ja. Na pretplati se isti rad računa u limite korišćenja.

| | Pre | Posle |
|---|---|---|
| Uvek učitana datoteka uputstava | 91 340 bajtova | 12 740 bajtova (jezgro) i 13 datoteka tema od 3–11 KB |
| Tokeni prompta minimalnog headless izvršavanja | 71 962 | 42 031 (**29 931 manje po učitavanju**) |
| Rezultat ispita, posle ispravki iz gornjih lekcija | 0.96 | **1.00** |
| Cena ispita po pitanju (prosek) | $0.214 | **$0.12** (44% manje), sa 5.5 krugova umesto 3.1 |

- **Brojka tokena prompta je bruto plafon.** Dolazi iz jednog izvršavanja sa svake strane. Neto ušteda po učitavanju je oko 29 900 tokena minus ono što zadatak čita iz datoteka tema.
- **Claude Code upisuje svoj keš prompta sa jednosatnim vekom.** Na Opus 5.5 to košta $8 po milionu tokena, dvostruku cenu ulaza. Cena izvršavanja poklopila se sa ovim do centa. Hladan start zato košta oko $0.24 manje sa manjim jezgrom.
- **Model je pročitao datoteku teme kojoj pitanje pripada u 74–76% izvršavanja.** Gde nije, uglavnom je ipak odgovorio tačno iz jezgra ili koda.
- **60 pitanja ispita su kratki zadaci pitanje-odgovor.** Duga radna sesija može pokazati drugačiji odnos.

**Šta je koštalo da se sazna:**
- **Popis:** šest paralelnih agenata, oko 796 000 tokena ukupno, više od naše ranije procene za ceo rad.
- **Ponovno ocenjivanje jačine u jednom prolazu:** oko 164 000 tokena.
- **Pisanje ispita:** oko 203 000 tokena.
- **Dva merna izvršavanja:** $0.62.
- **Ispit:** oko $45, računajući izvršavanja, ocenjivanje, probni test i neispravan pokušaj ponovnog pokretanja koji smo odbacili.

**Jednokratni trošak popisa i ispita je stvaran.** Da li se optimizacija sama isplaćuje mora se izmeriti na pravom radu, ne pretpostavljati; nedelja takvog rada izmerena je u [Primeru 5](#primer-5-nedelja-pravog-rada-posle-podele-novembar-2026).

### Primer 2: sažimanje iste baze znanja (novembar 2026)

Dva dana posle podele baza znanja je porasla na 115 KB. Pokrenuli smo na njoj fazu 2, pažljivo, kako [metod](#metod) opisuje, u kopiji u peščaniku: jedan poziv modelu po datoteci, svaki vraća novi tekst i svoj dnevnik izmena.

Šta je iz toga proisteklo:
- **44 izmene:** 16 referenci sada imenuje datoteku, 14 ponavljanja postalo je pokazivač na datoteku koja drži pravilo, 9 zastarelih pasusa i 5 razvučenih.
  - Jedan od zastarelih pasusa bio je prava greška u jezgru: i dalje je brojao jezike od pre dodavanja jednog.
- **Samo 0.6% manje** (654 bajta od 114 KB). Jezgro se uopšte nije skratilo. Dobitak je kvalitet, ne tokeni.
- **Provera baze znanja je ovo predvidela.** Ta provera je sada skill `forge-kb-check` (pogledajte [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md)). Njena presuda o jezgru bila je „sredi ručno“, ne „podeli“ niti „sažmi“.
- **Kod 28 od 1 162 stavke popisa dirnut je tekst.** Nezavisan prolaz našao je 27 od njih u novom tekstu, prepisanih ili spojenih. 28. je bila rečenica istorije, uklonjena namerno i zabeležena. Nijedno pravilo nije oslabljeno.
- **Preskočili smo pun ispit.** Po našem pravilu radi samo na datotekama koje se smanje za najmanje 10%, a nijedna nije.
- **Cena:** $7.90 (popis onoga što je dodato od podele $1.45, sažimanje $5.56, nezavisna provera $0.89).

**Šta smo naučili:** sažimanje sveže podeljene, ručno održavane baze znanja malo dobija. Očekivali smo da će se isplatiti na onoj koja je dugo nekontrolisano rasla. Na drugom, većem projektu ni tamo nije (ispod).

### Primer 3: drugi, veći projekat (novembar 2026)

Isprobali smo iste korake na kopiji drugog, većeg projekta. Privatan je, pa se ovde daju samo brojevi; njegove datoteke, popisi i izveštaji ostaju u peščaniku. Njegova jezgrovna datoteka uputstava narasla je na 50.8 KB, 3.3 puta više od podrazumevanog ograničenja veličine od 15 KB. Njegove datoteke tema držale su još 1.56 MB.
- **Faza 1 na jezgru** (doslovno premeštanje u nove datoteke tema):
  - Mapa podele došla je iz dva izvršavanja provere baze znanja, spojenih i rešenih jednim pozivom modelu. Skripta je zatim premestila tekst.
  - **Jezgro je palo sa 50.8 KB na 15.5 KB (−69%).** Sedam novih datoteka tema preuzelo je ostalo, a provera redova našla je svih 368 redova.
  - Presuda provere promenila se iz „podeli dalje“ u „sredi“.
- **Greška usput.** U našem prvom pokušaju jezgro je ispalo 19.3 KB, jer je svaki novi red mape nosio dug opis: 6 KB za sedam redova. Red mape plaća se u svakoj sesiji, pa sada nosi samo naslov i okidač.
- **Faza 2, pažljivo, na jednoj datoteci teme od 25 KB: samo 2.2% manje.**
  - 7 izmena: 3 ponavljanja i 4 zastarela pasusa. Jedan od njih bila je prava protivrečnost: staro pravilo naspram kasnije odluke, što je provera takođe prijavila. Kasnija odluka je ostala, a izmena je zabeležena.
  - Od 216 stavki popisa te datoteke, kod 9 je dirnut tekst: 7 je tu, a 2 su uklonjene namerno.
- **Bolja provera.** Naša provera redova označila je 3 reda kao nezabeležena. Promenjen je samo kraj svakog, a zabeležena izmena se protezala kroz nekoliko redova. Zato sada i reprodukujemo dnevnik. Dao je tačno novi tekst, ovde i za svih 14 datoteka prvog repozitorijuma.
- **Cena:** $4.73 (mapa podele $1.06, provera $0.45, faza 2 $3.22).

**Šta pokazuju oba projekta:**
- podela je donela veliki dobitak: −69% uvek učitanog teksta ovde, −86% u prvom repozitorijumu;
- pažljivo sažimanje je u oba malo dobilo u tokenima (0.6% i 2.2%).

Lekcije 14 do 17 gore potiču iz ova dva projekta.

### Primer 4: probe ponašanja na pravim zadacima kodiranja (novembar 2026)

Ispit u Primeru 1 postavljao je kratka pitanja. Ova proba je dala oba rasporeda iste baze znanja pravim zadacima kodiranja: isti commit, isti prompt, Claude Opus 5.5 na visokom effortu, svaki zadatak dvaput po rasporedu, svako izvršavanje u svežoj headless sesiji u sopstvenom git worktree-u.

- **Dva rasporeda:**
  - **jedna datoteka:** jezgro sa svakom datotekom teme dodatom doslovno; provera redova dokazala je da je svaki red tu;
  - **podeljeno:** jezgro sa svojom mapom i datoteke tema pored njega.
- **Šta smo merili:**
  - **Da li radi:** sopstvene provere projekta (ovde provera tipova, validacija i 711+ testova; u drugom projektu njegov build i testovi).
  - **Da li je poštovao pravila:** lista od 8 do 12 pravila po zadatku, napisana pre izvršavanja, ocenjena slepim pozivom modelu koji je video diffove pod nasumičnim slovima.
  - **Šta je koštalo,** i najveći kontekst izvršavanja.
  - **Koje je datoteke tema pročitao.**
- **Pravilo presude bilo je unapred utvrđeno.** Podela se „isplati“ ako krši najviše 0.5 pravila više po izvršavanju, nikad dosledno ne promašuje pravilo (prekršeno u oba njena izvršavanja dok ga verzija sa jednom datotekom nije prekršila ni u jednom), radi ne gore i ne košta više.

| | Ovaj repozitorijum | Drugi projekat |
|---|---|---|
| Jezgro, jedna datoteka / podeljeno | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Napustilo jezgro | 136 KB | 35 KB |
| Kratka pitanja (cena) | −44% (ispit, Primer 1) | −18%; svaki raspored dao je 1 slabiji odgovor od 22 |
| Pravi zadaci | 3 zadatka × 2 rasporeda × 2 izvršavanja | 2 zadatka × 2 rasporeda × 2 izvršavanja |
| Pravi zadaci, cena | **−20%** | **+15%** |
| Pravi zadaci, najveći kontekst | −29% | +9% |
| Prekršenih pravila po izvršavanju, podeljeno minus jedna datoteka | +0.17 | +0.25 |
| Dosledni promašaji | nijedan | nijedan |
| Radi | svih 12 izvršavanja prošlo je svaku proveru | svako izvršavanje ocenjeno „dobro“ |
| **Presuda** | **isplati se** | **ne isplati se, samo po ceni** |

**Zašto se cena okrenula:**
- U ovom repozitorijumu zadatak je čitao 4 ili 5 datoteka tema, 27–46 KB, daleko manje od 136 KB koje je podela izvukla iz jezgra.
- U drugom projektu samo je 35 KB napustilo jezgro. Backend zadatak čitao je nazad 6 ili 7 datoteka, jednu po jednu, i trebalo mu je 12 do 22 kruga više. Svaki krug ponovo čita keširan kontekst: 1.35 miliona keširanih tokena umesto 1.0 miliona.
- Dve male datoteke pravila, oko 3 KB svaka, pročitane su u sva četiri podeljena izvršavanja, backend i frontend podjednako. U praksi ih svaki zadatak treba; u jezgru bi koštale manje.
- Na kratkim pitanjima podela je bila jeftinija u oba projekta, jer ima malo krugova, a svaki poziv nosi manje jezgro.

**Dva okidača su promašila, zatim ispravljena.** U ovom repozitorijumu dve datoteke tema nisu pročitane ni u jednom od dva izvršavanja zadatka kome su pripadale: jedan zadatak menjao je postojeći hook bez dodavanja novog, drugi je menjao red koji crta i drugi izgled panela. Nijedan nije izazvao više prekršenih pravila od verzije sa jednom datotekom. Proširili smo oba okidača da imenuju ove slučajeve, a ponovno izvršavanje oba zadatka pročitalo je obe datoteke ($4.10).

**Greške u merenju:**
- **Ocenjivač je sekao duge diffove.** Diffovi jednog zadatka bili su oko 140 KB, jer reči jednog jezika stoje u jednom dugom redu, a naš ocenjivač je sekao ulaz na 60 KB. U početku je svako izvršavanje tog zadatka ocenjeno sa 5 prekršenih pravila, jer diff „nije pokazivao“ rad. Izvođač sada uparuje dugačak promenjen red sa njegovom starom verzijom po ključu i prikazuje samo unose koji su se promenili (oko 31 KB, ništa odsečeno). Taj zadatak je ocenjen ponovo.
- **Mašinska provera bila je prestroga.** Očekivala je promenjenu jezičku datoteku. Jedno izvršavanje ponovo je upotrebilo postojeću reč, što je slepi ocenjivač s pravom prihvatio.
- **Rezultat probnog izvršavanja stajao je u pravoj fascikli rezultata,** pa bi pravi krug preskočio to pitanje. Probna izvršavanja sada pišu u sopstvenu fasciklu.
- **Proceduralni propust, ne praznina u znanju:** u ponovnom izvršavanju jedno izvršavanje nije pokrenulo proveru tipova posle svoje poslednje izmene i ostavilo grešku tipa u sopstvenom novom testu. Pravilo koje je prekršilo nalazi se u jezgru, u oba rasporeda.

**Cena:** oko $65 po cenama API-ja: pravi zadaci i njihovo ocenjivanje $26.0 ovde i $19.6 u drugom projektu, kratka pitanja $13.7, ponovno izvršavanje okidača $4.10 i priprema oko $1.6.

**Šta to znači za alat:** podela je bezbedna za kvalitet, ali njena ušteda mora da se proceni pre podele. Procena odmerava ono što napušta jezgro naspram onoga što bi zadaci projekta čitali nazad. Deo koji treba većini zadataka ostaje u jezgru, a mali delovi koji se čitaju zajedno idu u jednu datoteku.

### Primer 5: nedelja pravog rada posle podele (novembar 2026)

Projekcija u delu [Procena uštede](#procena-uštede) morala je da pretpostavi koliko datoteka tema kontekst čita i koliko krugova to dodaje. Nedelju dana posle podele iz [Primera 1](#primer-1-prva-podela-ovaj-repozitorijum-novembar-2026) reprodukovali smo pravi rad te nedelje u ovom repozitorijumu iz njegovih lokalnih zapisa, bez poziva modelu. Svaka iteracija modela računa se onako kako je tekla, sa jezgrom i do tada pročitanim datotekama tema u svom kontekstu. Naspram nje stoji jezgro u jednoj datoteci, koje nosi svaku datoteku teme u svakoj iteraciji, po ceni koju je ta iteracija platila za svoj prompt.

| | Nedelja pravog rada (2026-11-22 do 2026-11-29) |
|---|---|
| Konteksti koji nose bazu znanja | 125: 34 glavne sesije između sažimanja, 82 podagenta, 9 agenata workflow-a |
| Iteracije modela | 5 339 |
| Njihov stvarni trošak, po cenama API-ja | $603.74, i $22.78 za advisora |
| Iteracije koje su upisale prompt u keš | 6.7% (3.4% u dva dana koja je projekcija reprodukovala) |
| Datoteke tema koje pročita glavna sesija | 2.5 u proseku, 1 u medijani; nijedna u polovini njih |
| Datoteke tema koje pročita podagent | najviše 1; nijedna u 34 od 91 |
| Krugovi koji su samo čitali datoteke tema | 29, 0.5% iteracija, $3.20 |
| **Neto ušteda podele** | **$122.61, 20.3% stvarnog troška** (32.6% kao gornja granica, sa svakom datotekom teme u današnjoj veličini) |

- **Tri do pet puta više od projekcije,** koja je dala 4–6%. Razlika su hladni startovi: novi podagenti i keš istekao tokom duge pauze upisivali su ceo prompt u keš dvaput češće nego u dva dana koja je projekcija reprodukovala. Upis košta 25–40 puta više od čitanja za iste tokene.
- **Čitanja su ostala retka.** Polovina glavnih sesija nije pročitala nijednu datoteku teme, a krugovi koji su samo čitali jednu bili su 0.5% rada. Nijedan od rizika koje je projekcija navela nije se pojavio za celu nedelju.
- **Udeo se menja sa radom.** Posle šest dana iznosio je 23.8%. Dugi glavni razgovor poslednjeg dana, sa kontekstom od nekoliko stotina hiljada tokena, nosio je bazu znanja kao mali deo svog prompta, a četrnaest agenata za prevod pročitalo je po jednu datoteku teme.
- **Ograničenja merenja:** datoteke tema su rasle tokom nedelje, a njihova veličina u svakom trenutku procenjena je na pravoj liniji između tri izmerene tačke; nedelja nije bila prosečna (mnogo podagenata, provere uživo, prevodi); i meri trošak, ne kvalitet, koji je merio Primer 4.

### Ravnoteža optimizatora

Skill `forge-kb-optimize` (0.2.0) ugrađuje lekciju Primera 4. Pre nego što predloži podelu, procenjuje ravnotežu za jednu sesiju projekta:
- **Uzorak:** najnovijih 30 zahteva projekta, iz njegovih lokalnih zapisa. Model kaže koje bi od planiranih datoteka svaki zadatak čitao; zadatak čiji tekst ništa ne kaže o njegovoj temi izostavlja se. Bez zabeleženog rada, model sam piše 15 tipičnih zadataka.
- **Dobitak:** svaka premeštena datoteka štedi svoje tokene pri svakom zahtevu sesije koja je ne čita.
- **Trošak:** sesija koja je čita plaća **4 dodatna kruga**, svaki ponovo čita kontekst sesije; a red mape svake nove datoteke učitava se u svaku sesiju.
- **Pravila:** datoteka koju bi čitala polovina zadataka ostaje u jezgru; male datoteke koje se čitaju zajedno postaju jedna.
- **Presuda:** podela se predlaže od neto uštede od 10% onoga što jezgro košta sesiju.

**Kalibracija, besplatna, na izvršavanjima Primera 4.** Svako izvršavanje računalo se kao jedan zadatak uzorka, sa datotekama koje je zaista pročitalo:

| Dodatnih krugova po čitanju | Ovaj repozitorijum | Drugi projekat |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: podeli** | **−4.7%: ostavi** |
| 6 | +52% | −26% |

- 4 je najmanji ceo broj koji daje oba projekta njihov izmereni predznak. Sama izvršavanja uzela su 1.8 i 2.9 dodatnih krugova po čitanju.
- Uz primenjena pravila, drugi projekat je zadržao svoje dve uvek čitane datoteke pravila u jezgru i nije predložio podelu. Sva tri zadatka kodiranja ovog repozitorijuma menjala su panel, pa su tri datoteke tema pročitane u svakom izvršavanju, a pravila bi ih zadržala u jezgru.
- **Uzorak pravog rada je bitan.** U zabeleženim sesijama ovog repozitorijuma (24 njih) nijednu datoteku teme nije pročitalo više od 21% sesija. Tri zadatka koja svi diraju istu oblast loš su uzorak.

**Validacija** (headless izvršavanja, $3.23):

| Slučaj | Rezultat |
|---|---|
| Staro jezgro ovog repozitorijuma sa jednom datotekom (91 KB) | „podeli“, +49.6%: jezgro 89.5 → 10.3 KB, 8 novih datoteka; upis je premestio 509 od 509 redova reč po reč |
| Originalno jezgro drugog projekta (50.8 KB) | „ostavi kako jeste“, +6.2%: pravila koja treba svakom zadatku ostala su u jezgru; savet je da se podigne ograničenje veličine |
| Mala, uredna baza znanja (2.9 KB) | nema šta da se podeli; pun prolaz nije našao šta da se ispravi |
| Podeljena baza znanja ovog repozitorijuma | sređivanje je ispravilo 4 zastarele reference provere sa 2 izmene; dnevnik je tačno reprodukovan |

Ispravljene su četiri male greške koje su izvršavanja pokazala: skripta pokrenuta kroz pogrešan alat ljuske, podagent koji je pokušao komandu ljuske umesto čitanja, nejasna poruka za praznu listu izmena i lista koja je prikazivala prvih 80 znakova dugog reda, pa se izmena u njegovoj sredini nije videla.

**Datoteke tema preko svog ograničenja veličine (0.2.1).** Na drugom projektu jezgro je posle podele bilo u redu, ali su njegove datoteke tema narasle na 1.7 MB, 14 od njih preko svog ograničenja veličine od 25 KB, i nijedno dugme ih nije diralo. Optimizator sada deli i njih, jedan nivo i po odeljcima, kao što je to na zahtev korisnika prvo ručno uradila jedna sesija. Šta su pokazali projekat i njegova validacija i provera uživo na kopiji napravljenoj pre te ručne podele:
- **Prostor u jezgru je bitan.** Na kopiji je prvi plan zadržao svaki premeštaj ručne podele i otišao mnogo dalje: 62 nove datoteke, čije bi rečenice u mapi odvele jezgro preko njegovog ograničenja veličine. Upisane su četiri njegove stavke. Otkako model zna koliko prostora jezgro ima, sledeći plan je predložio 7 novih datoteka: jezgro je naraslo sa 19.1 na 19.6 KB, u okviru svog ograničenja od 20 KB. Od 13 datoteka preko ograničenja, 5 je podelio, a 8 zadržao cele, svaku sa razlogom (jedan odeljak bez pododeljka, ili je nije pročitala nijedna zabeležena sesija).
- **Podela datoteke teme malo donosi u tokenima.** Datoteka teme se plaća samo kada je zadatak čita. Svaka od 5 podela procenjena je kao mali gubitak, između 8k i 128k tokena po sesiji ($0.00–0.03), i predložena samo zbog ograničenja veličine. Ograničenje veličine ipak ima razlog: alat Read u Claude Code vraća odjednom oko 25k tokena, pa se veća datoteka nikad ne pročita cela.
- **Provera se vrtela u krug.** Na projektu je posle ručne podele izbrojala 67 ponavljanja: 42 su bila naslovi koje podela namerno ostavlja na mestu, 4 uvodni redovi novih datoteka, 1 napomena na mestu premeštenog odeljka, 19 unosi istog oblika koje je sređivanje već dvaput zadržalo, a 1 pravo ponavljanje zadržano namerno. Provera sada izostavlja naslove i uvodne redove, a nalaz koji sređivanje zadrži beleži se i presuda ga izostavlja dok se njegov tekst ne promeni. Na kopiji se posle ispravki presuda ustalila posle jednog sređivanja.
- **Jedan krug, ne dva.** Prvi plan uživo ostavio je posle svoje podele 5 datoteka preko ograničenja, pa je sledeća provera tražila novi plan. Podela koja ostavlja datoteku preko ograničenja sada mora ili da deli dalje ili da kaže zašto ta datoteka ostaje cela, a podela koju osoba izostavi beleži se kao zadržana cela.
- **Trošak:** validacija na kopiji, $11.21 u headless izvršavanjima; provera uživo, oko $5.

### Ograničenja ovog eksperimenta

- **Jedan model.** Ispit je postavljao kratka pitanja; proba ponašanja (Primer 4) dala je prave zadatke kodiranja, ali samo 2 ili 3 zadatka po projektu, svaki dvaput po rasporedu.
- **Ispit je radio samo na prvom repozitorijumu.** Drugi projekat proveren je mašinski i nezavisnim prolazom modela, i učestvovao je u probi ponašanja.
- **Faza 2 je radila** pažljivo, na podeljenoj bazi znanja prvog repozitorijuma i na jednoj datoteci teme drugog projekta.
- **Procena uštede je projekcija prošlog rada,** ne merenje rada urađenog sa novim rasporedom.
- **Ocenjivač je i sam model.**
- **Ravnoteža optimizatora kalibrisana je na dva projekta** i šačici izvršavanja. Posle podele odeljak provere „Topic file reads“ meri stvarna čitanja.
- **Sledeće:** prave radne sesije sa novim rasporedom, mereno iz lokalnih zapisa.

### Kuda idu podaci

- **Sve radi na vašem računaru,** kroz vaš sopstveni Claude Code. Pozivi modelu su oni koje Claude Code upućuje za vas; mod ne šalje ništa nigde drugde.
- **Procena uštede** samo čita lokalne zapise Claude Code-a o projektu i ne upućuje poziv modelu.
- **Rezervne kopije, popisi, izveštaji, procene i rezultati ispita** ostaju u projektu (`AI/.kb/`).
- **Ništa se ne commit-uje niti šalje** postupkom.
- **Isto važi za skillove moda** (pogledajte [PRIVACY.md](../PRIVACY.md)).

## Tokenska dijeta

### Problem

Svaki zahtev nosi alate sesije, ne samo razgovor: opise ugrađenih alata, red za svaki alat koji se može učitati na zahtev (alati većine MCP servera), uputstva MCP servera, spisak skillova i sopstvene agente. Keš prompta ovo čini jeftinim posle prvog zahteva, ne besplatnim: čita se iz keša pri svakom zahtevu, ponovo upisuje kad god krene sesija ili agent ili keš istekne, a svaki podagent nosi sopstvenu kopiju. U datom projektu mnogo toga se nikad ne koristi.

### Šta smo prvo izmerili

Lokalni zapisi Claude Code-a beleže, pored razgovora, oblik svakog zahteva: njegove sistemske blokove, pun spisak alata i spiskove koje prilaže. Dakle, ono što projekat nosi i ono što koristi može se izmeriti besplatno, bez zahteva API-ju.

U repozitorijumu koji smo merili (30 interaktivnih sesija tokom deset dana, oko 12 900 zahteva) najnoviji zahtev je nosio:

| Šta svaki zahtev nosi | Veličina | Nikad korišćeno u tim sesijama |
|---|---|---|
| Šeme alata (21) | ~24.2k tokena | 4 ugrađena alata, ~3.6k tokena |
| Spisak alata koji se učitavaju na zahtev (366 imena) | ~3.9k tokena | 15 celih MCP servera, oko 110 alata, ~1.2k tokena |
| Uputstva MCP servera (5) | ~2.2k tokena | sva |
| Spisak skillova (47) | ~6.1k tokena | 42 od njih |
| Spisak sopstvenih agenata (7) | ~1.1k tokena | većina njih |

Oko 4.8k tokena po zahtevu moglo bi se bezbedno izostaviti (neiskorišćeni ugrađeni alati i redovi neiskorišćenih servera), oko 7k sa uputstvima servera. Uz oko 9 000 zahteva nedeljno i cenu čitanja iz keša korišćenog modela, to je otprilike $9–13 nedeljno, plus upis u keš po sesiji. To je donja granica: podagenti nose iste alate.

Isti zapisi pokazuju koliko često se agent zaglavio: kroz 142 interaktivne sesije u 24 projekta na istom računaru, reprodukcija našeg pravila petlje podigla je **0.28 prozora „čini se zaglavljen“ na 10 sesija**. Od četiri, tri su bila stvarna (isti MCP timeout četiri ili pet puta), jedan granični slučaj. I našla je skoro nijednu činjenicu o okruženju vrednu učenja (program koji nedostaje i oblik koji radi): nijedna nije potvrđena u tri sesije. Uzorak je rad jedne pažljive osobe, uglavnom na velikom modelu; drugi mogu videti više od oba.

Zato smo pre pravljenja utvrdili brojeve odluke: znak petlje dobio bi zvuk i obaveštenje samo iznad jednog zaglavljenog prozora na 10 sesija, a činjenice o okruženju bile bi pravljene samo ako se formiraju u trećini projekata sa pet sesija ili više. Nijedno nije: napravljen je samo brojač znaka petlje, a činjenice čekaju.

### Šta izostavljanje alata radi kešu

Proverili smo headless izvršavanjima na malom modelu, oko $0.04 ukupno:

- **Mod može da izvuče alat iz sesije** (njegov hook `tool.list`): sledeći zahtev nosi 3 šeme manje ili, za MCP server, redove njegovih alata u spisku na zahtev (92 imena umesto 111). Uputstva servera ostaju: mogu se samo meriti.
- **Razgovor koji traje zadržava alate koje je već prijavio** do sledećeg sažimanja, a njegov keš ostaje. Alati koji su samo navedeni napuštaju spisak pri sledećem krugu, uz kratku napomenu dodatu razgovoru, ne prepisivanje.
- **Ni nastavljen razgovor ne prepisuje svoj keš.**
- **Jedan red spiska na zahtev košta 10–11 tokena** (40–45 znakova).

Zato se alati izostavljaju samo na pritisak, a stranica kaže da se promena primenjuje od sledeće sesije ili sažimanja.

### Kada se alat predlaže

Alat se predlaže samo kada je, od njegove poslednje upotrebe, najmanje 10 interaktivnih sesija tokom najmanje 14 dana prošlo bez njega; redak alat koji je skup kad nedostaje traži tri puta toliko. Radna površina, vaši sopstveni alati i veb nikad se ne predlažu.

**Lekcija iz pravljenja:** merenje drži 30 najnovijih sesija, a zaposlen projekat napuni 30 sesija za oko nedelju dana (deset dana u našem repozitorijumu, osam u drugom). Dakle, „14 dana“ se nikad nije mogao ispuniti i ništa se nikad ne bi predložilo. Cela istorija je prevelika da bi se čitala iznova i iznova (nekoliko stotina megabajta do nekoliko gigabajta zapisa po projektu). Ispravka umesto toga drži mali registar: svaku pročitanu sesiju, po njenom danu, i poslednji dan upotrebe svakog alata, 60 dana. Puni ga isto inkrementalno čitanje i omogućava da dokazi obuhvate više dana od prozora. Na svežoj instalaciji prvi predlog stiže kad se skupe dve nedelje istorije.

**Šta smo videli uživo:**

- Merenje je pročitalo 362 MB zapisa za oko dve sekunde; sledeće čitanje, bez ičeg novog, bilo je trenutno.
- Izostavljeni alat nestao je sa spiska alata nove sesije: dnevnik motora rekao je `6 removed`, a broj MCP alata u raspodeli konteksta pao je za pet alata izostavljenog servera.
- Prekidač deluje odmah: sa izostavljenim alatima, pokretanje ili ponovno učitavanje moda ponovo traži od motora alate sesije; broj se pomerao napred-nazad između dva broja dok je prekidač okretan.
- Dva ponašanja motora oblikovala su kod: motor traži spisak alata najviše jednom po krugu, pa se alat vraćen odmah posle izostavljanja vraća tek pri sledećem krugu; a sopstveno čitanje spiska alata moda preskače sopstveni hook moda, pa merenje izostavlja ono što je izostavljeno iz sopstvenog zapisa.

### Dokazi za pravila baze znanja

Učenje baze znanja sada može pravilu o komandi ili okruženju da da detektor: obrasce na komandama ljuske i njihovom izlazu za slučajeve kada je pravilo važno, kada je važilo i kada nije. Skripta učenja uzima detektor samo gde je važio u najmanje dve sesije projekta, a provera broji svaki u 30 najnovijih interaktivnih sesija (pogledajte [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md#dokazi-za-pravila)).

Plaćena validacija na malom projektu sa zamkom ($0.76 ukupno, novembar 2026): dve sesije na malom modelu pokrenule su testove komandom koja tamo ne uspeva i našle oblik koji radi; učenje, na velikom modelu, napisalo je unos sa dokazom i detektorom, a skripta ga je uzela na četiri sesije. Prva formulacija skilla pravila je obrazac „osporeno“ detektora upravo greškom koja je naučila pravilo, što ga potvrđuje; formulacija je ispravljena, a ponovno izvršavanje dalo je ispravan detektor. Kada sesije nisu naišle na zamku, učenje nije napisalo ništa, kako kaže njegova mera.

### Šta ne radi

Ne poziva model, ne menja ništa bez pritiska, nikad ne dira alate razgovora koji traje, ne upisuje datoteku za njih i nikad ne zaustavlja agenta. Šta čita i čuva nalazi se u [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Sažimanje na pragu

### Problem

Svaki zahtev čita ceo razgovor iz keša prompta. Po tokenu je to jeftino, ali se plaća iznova pri svakom zahtevu, pa dug razgovor košta više sa svakim krugom. Sažimanje zamenjuje razgovor sažetkom i svaki zahtev posle njega nosi manje. Claude Code sam sažima samo blizu granice prozora (na 93–97% u našim zapisima) ili posle otprilike sat vremena neaktivnosti. Na prozoru od 1M razgovor može da nosi nekoliko stotina hiljada tokena mnogo pre toga.

I sažimanje ima svoju cenu: poziv za sažetak, novu osnovu upisanu u keš, čekanje (83 sekunde u medijani) i detalje koji se gube, pa će Claude možda ponovo čitati datoteke. Pitanje je bilo da li se ranije sažimanje isplati, i od koje tačke.

### Šta smo prvo izmerili

Lokalni zapisi Claude Code-a beleže potrošnju svakog zahteva i svako sažimanje sa tokenima pre i posle njega. Pravilo je, dakle, moglo da se reprodukuje besplatno, pre nego što išta napravimo:

- **Reprodukcija:** svaki glavni razgovor, zahtev po zahtev, sa pravilom proverenim na kraju svakog kruga. Sopstvena sažimanja Claude Code-a ostaju gde su bila, kao pravi reseti.
- **Cena umetnutog sažimanja:** čitanje konteksta po ceni čitanja iz keša, sažetak veličine medijane pravih sažimanja (25k tokena) po ceni izlaza i upis nove osnove u keš.
- **Osnova**, ono što zahtev nosi odmah posle sažimanja (uglavnom alati i uputstva): medijana osnova viđenih posle pravih sažimanja, najmanje najmanji zahtev sesije plus sažetak. Ovo je oprezan izbor; kada smo brojali samo ovo drugo, rezultat se promenio za manje od jednog procentnog poena.
- **Ušteda:** svaki kasniji zahtev ne plaća tokene koje je sažimanje izbacilo, po ceni koju je za njih zaista platio (čitanje iz keša, upis u keš ili ulaz), a isto i pozivi advisora, do njihovog sopstvenog ulaza.

**Repozitorijum koji smo merili** (60 dana: 29 glavnih razgovora, 6 362 zahteva, $961 po cenama API sa advisorom; 26 pravih sažimanja):

| Prag | Nova sažimanja | Njihova cena | Ušteda (zahtevi + advisor) | **Neto** | Udeo troška | Dodato čekanje |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Svi projekti na istom računaru** (131 glavni razgovor, od toga 80 na prozoru od 1M, 78 778 zahteva, $11 811 po cenama API; 252 prava sažimanja, od toga 231 sopstveno sažimanje Claude Code-a), sa zaštitom od 200k tokena:

| Prag | Nova sažimanja | **Neto** | Udeo troška | Dodato čekanje |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Broj za odluku utvrdili smo pre reprodukcije: funkcija bi se napravila samo ako bi prag između 30% i 60% uštedeo više od 10% troška glavnih razgovora. Svi su uštedeli. Ispod 40% ušteda jedva raste, dok sažimanja i čekanje rastu; 50% ostaje podrazumevana vrednost.

**Šta reprodukcija ne vidi:** datoteke ponovo pročitane posle sažimanja, izgubljene detalje i kvalitet odgovora. Ni čekanja na podagente koji rade, koja samo smanjuju broj sažimanja. Brojke su, dakle, gornja granica za novac i ne govore ništa o kvalitetu. Zato je panel prvo izašao sa savetom kao podrazumevanim (0.2.0); od 0.2.1 podrazumevano sažima sam, a jedan prekidač vraća savet.

### Pravilo

- **Prag:** udeo kontekstnog prozora, podrazumevano 50%, od 20% do 90% u koracima od 5, ili isključeno.
- **Zaštita:** kontekst mora i da poraste 200k tokena iznad poslednje osnove. Osnova je u reprodukciji bila 67–139k tokena, 7–14% prozora od 1M, ali 35–70% prozora od 200k, pa bi bez zaštite nizak prag sažimao prozor od 200k posle svakog kruga. Sa njom prozor od 200k skoro nikad ne ispunjava uslov, a sopstveno sažimanje Claude Code-a tamo je dovoljno. Na prozoru od 1M zaštita retko ima značaja iznad 30%.
- **Nikad iznad 90%:** tamo prvo dolazi sopstveno sažimanje Claude Code-a.
- **Samo na kraju kruga, izmereno:** ne dok radi podagent ili pokretanje workflow-a (njegov rezultat stigao bi u razgovor koji je već sažet), ne dok sažimanje čeka ili radi, i ne u roku od 10 minuta od poslednjeg.
- **Podrazumevano samostalno (od 0.2.1):** mod sam pokreće `/compact`, bez zvuka i toasta. Sa isključenim automatskim prekidačem savet: `▾` u zaglavlju pulsira, stranica konteksta kaže koliko sažimanje sada štedi po zahtevu (tokeni iznad osnove po ceni čitanja iz keša), a zvuk i toast stižu jednom po ciklusu.
- **Dva profila:** globalne opcije ili sopstvene opcije sesije, koje od 0.2.1 važe podrazumevano. Sesija na početku čuva kopiju oba, pa promena napravljena u drugoj sesiji stiže samo do novih sesija, a `/resume` nastavlja sa onim što je sesija imala.

### Šta je pokazala provera uživo

Provera uživo na prozoru od 1M koštala je ukupno oko $4.70, najviše za punjenje konteksta:

- **Nova sesija** počela je na 77.8k tokena (8%), pa joj je osnova bila 77.8k i nijedan savet nije mogao da stigne ispod otprilike 28% (osnova + 200k), bez obzira na prag.
- **Punjenje konteksta** čitanjem tri velike izvorne datoteke dovelo ga je do 452k tokena za $3.42. Procenili smo oko 220k tokena i $2–2.50: čitač datoteka numeriše svaki red, a tekst datoteka prevoda gust je u tokenima, pa je izašlo 374k.
- **Savet** je stigao na kraju sledećeg kruga, na 45% sa pragom od 40%: toast da sažimanje štedi oko $0.07 po zahtevu (374k tokena iznad osnove po $0.20 za milion), zvuk, `▾` koji pulsira i žuti red na stranici. Krug posle njega nije ponovio ni toast ni zvuk.
- **Samostalno sažimanje** pokrenulo se na kraju sledećeg kruga kada je prekidač bio uključen: 452 567 tokena dole na 17 005 za 48 sekundi, za oko $0.41. Sledeći zahtev izmerio je novu osnovu, 78.1k.

Četiri stvari koje nas je naučila, svaka ispravljena pre izdanja:

- **Mod odlučuje samo na kraju kruga**, gde stiže sveže merenje, a Claude je neaktivan. Uključivanje automatskog režima nije činilo ništa dok se sledeći odgovor nije završio, što je izgledalo kao greška. Red `Sledeće` na stranici sada kaže šta dolazi kada je kontekst prešao tačku (`na kraju kruga: sažimanje`, `na kraju kruga: savet` ili `dostignuto` kada je savet stigao), a ne samo gde je tačka.
- **Između sažimanja i sledećeg zahteva** osnove još nema. Stranica je govorila `još nijedno`, što se čitalo kao greška; sada kaže `meri se pri sledećem zahtevu`.
- **`~` konteksta** (procena, dok je zahtev ne izmeri) izgubio se kada se red konteksta preselio na stranicu, pa je stranica prikazivala procenu kao merenje; vraćen je.
- **Zvuk saveta** pratio je globalnu opciju umesto profila koji važi, pa sopstveni profil sesije nije mogao da ga utiša; sada prati profil, kao što je toast činio.

### Šta ne radi

Ne čita nijednu datoteku i ne upućuje nijedan mrežni poziv. Bez automatskog prekidača ne pokreće ništa: sažimanje potvrđujete vi. Sa njim pokreće `/compact` kao da je ukucan, samo na kraju kruga i nikad dok neki agent radi.

## Saveti za delegiranje: model i effort za podzadatke

> **Istraživanje, zaključeno.** Ništa nije napravljeno. Tri koraka dole navedenog plana su izvršena: probni test nosača ([Šta je pokazao test nosača](#šta-je-pokazao-test-nosača)), lestvica modela i effort-a ([Šta je pokazala lestvica](#šta-je-pokazala-lestvica)) i A/B test na realističnim zadacima ([Šta je pokazao A/B test](#šta-je-pokazao-ab-test)). A/B test nije našao uštedu, pa se poslednji korak ne izvršava.

### Ideja

Kada se zahtev može podeliti, model bi delove mogao da prepusti podagentima i da svakom delu da model i nivo effort-a koji mu odgovaraju. Pretraga datoteka ili baze podataka ne traži najsposobniji model na njegovom najvišem effortu.

Savet bi stigao do modela na jedan od tri načina (pogledajte ispod):
- uz zahtev, kao kratka napomena koju mod dodaje;
- u uputstvima projekta;
- ili mod primenjuje sam, po vrsti agenta.

Ovo je vitka suprotnost režimu „sve paralelno“:
- primenjuje se samo kad podela ima smisla;
- koristi malo agenata;
- svaki agent dobija najjeftinije podešavanje koje još dobro radi svoj deo.

### Gde odlazi novac

Brojke dolaze iz lokalnih zapisa Claude Code-a ovog repozitorijuma, po cenama API-ja, pre bilo kakve promene:
- **Oko 80% cene bio je glavni razgovor,** a oko 20% podagenti.
- **Više od polovine ukupne cene bilo je ponovno čitanje konteksta iz keša prompta.** Upis u keš bio je oko četvrtina. Sav izlaz, razmišljanje uključeno, bio je oko petina.
- **Razmišljanje podagenata bilo je oko 4% cene.**
- **Model nikad nije sam izabrao model ni effort za podagenta.** Svaki podagent nasledio je glavni model i effort sesije.

Šta ovo znači za moguće dobitke:
- **Snižavanje effort-a podagenata samo po sebi ima mali plafon.** Veći ima samo ako takođe smanji krugove i čitanje, a to još ne znamo.
- **Jeftiniji model za podagente pretrage i istraživanja ima veći plafon.** Tokeni malog modela koštaju delić velikog.
- **Delegiranje koje drži glavni kontekst malim cilja na najveći blok,** ali to je hipoteza, ne nalaz. Delegiranje takođe nešto košta: svaki podagent počinje hladno, sa sistemskim promptom i uputstvima projekta.

### Tri načina da se savet prenese

1. **Red u datoteci uputstava projekta.**
   - Uputstva alata Claude Code-a dozvoljavaju modelu da postavi effort podagenta samo kada korisnik, uputstva projekta ili skill to traže, pa je ovo prihvaćen izvor.
   - Drugi alati koji čitaju `AGENTS.md` takođe ga vide.
2. **Kratka napomena koju mod prilaže promptu koji je osoba ukucala.** Nikad se ne prilaže sopstvenim porukama motora i ostaje u razgovoru, pa se meri i njen sopstveni trošak.
3. **Usmeravanje samog moda, po vrsti agenta, bez prompta:** na primer, agenti pretrage na manjem modelu. Ne zavisi od procene modela.

Workflow se pokreće samo kada korisnik traži jedan sopstvenim rečima. Savet može najviše da natera model da ga ponudi.

### Šta ćemo meriti

**Hipoteze:**
- Zadaci pretrage na manjem modelu ili nižem effortu odgovaraju se podjednako tačno, uz mnogo nižu ukupnu cenu.
- Tri nosača se razlikuju u tome koliko često model postavlja model ili effort gde treba, a ostavlja ih gde ne treba.
- Uz savet, model delegira zadatke pogodne za podelu, a ne druge, bez povećanja ukupne cene.
- Delegiranje čini da glavni kontekst sporije raste.
- Kvalitet ne pada.

**Koraci:**
1. **Test nosača** (urađen, pogledajte ispod): da li model postavlja model ili effort, sa svakim nosačem? Ovaj korak ne traži ocenjivanje.
   - Takođe poredi savet uz svaki prompt sa savetom jednom po sesiji.
   - Proverava da li je dozvola data unapred u panelu dovoljna za pokretanje workflow-a.
2. **Efekat sažimanja** (odbačeno posle koraka 1): da li model i dalje sledi savet pošto se razgovor sažme? Ako ne, mod bi mogao da ponovi savet posle sažimanja.
3. **Lestvica modela i effort-a** (urađena, pogledajte ispod):
   - nekoliko modela i nivoa effort-a prema osnovi na zadacima pretrage;
   - effort glavnog razgovora na jednostavnim zadacima.
4. **A/B test na realističnim zadacima** (urađen, pogledajte ispod): pogodnim za podelu i ne, sa savetom i bez njega.
5. **Pravi rad** sa uključenom opcijom (odbačen posle koraka 4: opcije nema).

**Pravila za svaki korak:**
- Računa se ukupna cena po zadatku (krugovi i čitanje uključeni), ne samo tokeni razmišljanja.
- Tačnost se ocenjuje slepo, a svaki slučaj se izvršava dvaput.
- Svaki korak ima pravilo zaustavljanja, a njegov budžet se odobrava pre izvršavanja.
- Testovi rade u kopiji u peščaniku bez udaljenog repozitorijuma i bez MCP servera.

Ništa se ne isporučuje osim ako merenja ne pokažu dobitak bez gubitka kvaliteta. Ako se isporuči, to je opcija, podrazumevano isključena. Prikaz cene po modelu nije deo toga.

### Šta je pokazao test nosača

**Kako je tekao.**
- U kopiji ovog repozitorijuma bez udaljenog repozitorijuma i bez MCP servera, kroz komandnu liniju Claude Code-a (`claude -p`), na najvećem modelu na njegovom visokom effortu, sa alatima samo za čitanje.
- Savet je bio jedan kratak pasus: nezavisna pretraživanja kroz nekoliko datoteka podelite podagentima; običnu pretragu i čitanje na malom modelu na niskom effortu; procenu ili menjanje koda na srednjem modelu na srednjem effortu; veliki model za teško rasuđivanje; zadatak koji se ne deli radite sami.
- Četiri postavke:
  - bez saveta;
  - savet kao red u datoteci uputstava projekta;
  - savet priložen svakom promptu koji je osoba ukucala;
  - savet priložen jednom po sesiji.
- Dve vrste zadataka:
  - mali, u sesijama od šest prompta: tri pretrage kroz datoteke, tri pitanja o jednoj datoteci;
  - tri veliki zadatka koji se dobro dele po datotekama, svaki u sopstvenoj sesiji, sa savetom i bez njega, dvaput. Bili su: navođenje svake izvezene funkcije u izvornoj fascikli, mapiranje onoga što pokriva svaka test datoteka i provera 21 datoteke prevoda za ključeve koji nedostaju.
- Dozvola data unapred za pokretanje workflow-a isprobana je na zadatku prevoda.
- **34 poziva, $12.73 po cenama API-ja.**

| Postavka | Pozivi | Pozivi koji su delegirali | Podagenti | Postavljen model i effort | Cena |
|---|---|---|---|---|---|
| mali zadaci, sve četiri postavke | 20 | 0 | 0 | – | $4.00 |
| veliki zadaci, bez saveta | 6 | 0 | 0 | – | $3.39 |
| veliki zadaci, savet uz svaki prompt | 6 | 2 | 9 | 9 od 9 | $3.15 |
| zadatak prevoda, workflow dozvoljen unapred | 2 | 2 | 2 | 2 od 2 | $2.20 |

**Šta smo našli.**
- **Kad je model delegirao, uvek je sledio savet.** Svih 11 podagenata pokrenuto je sa malim modelom i niskim effortom, kako je savet rekao. U ranijim zapisima nijedan od 346 poziva podagenata nije postavio model ni effort.
- **Retko je delegirao.**
  - Na malim zadacima nikad. To je razuman izbor: nekoliko pretraga ih je rešilo.
  - Na velikim zadacima delegirao je 2 puta od 6, i ne na istom zadatku: prvo izvršavanje podelilo je spisak funkcija, drugo proveru prevoda.
- **Delegiranje je ovde koštalo više, ne manje.** Dva delegirana poziva bila su 4% i 22% skuplja od istog zadatka bez saveta (prosek dva izvršavanja), i sporija.
  - Jedan ugrađeni agent pretrage već radi na malom modelu, pa njegovo postavljanje nije ništa promenilo.
  - Svaki podagent počinje hladno, a to je koštalo više nego što je ušteđeno manjim glavnim kontekstom.
- **Efekat saveta na cenu bio je u okviru šuma.**
  - Prvo izvršavanje velikih zadataka bilo je 27% jeftinije sa savetom, a ponovljeno 17% skuplje; oba zajedno, 7% jeftinije.
  - Ista postavka varirala je 25–40% između dva izvršavanja.
- **Workflow dozvoljen unapred nikad nije pokrenut.** Model je umesto toga pokrenuo jednog podagenta. Zato podrazumevano ostaje ponuda: model može da predloži workflow, a osoba ga pokreće.
- **Odgovori su se poklopili** u svakom paru. Tačnost nije ocenjivana u ovom koraku.

**Šta to znači.**
- Savet zaista prenosi model i effort podagentima, što ranije nije radilo ništa.
- Na zadacima koji staju u jedan prompt nije snizio cenu. Manji glavni kontekst može se isplatiti samo u dugoj sesiji.
- To je pitanje za A/B test na realističnim zadacima (korak 4). Korak sažimanja (korak 2) odbačen je: sa ovako retkim delegiranjem savet koji bledi nije se mogao meriti.

**Greške.**
- **Brojanje cene.** Naš izvođač testa prvo je brojao cenu svakog nastavljenog poziva kako je prijavljena. Ta brojka je tekući zbir sesije, pa je budžet izgledao potrošen na $4 i izvođač je stao rano. Jedna postavka izvršila je samo dva od svojih šest malih prompta. Ispravljeno: svaki poziv sada računa razliku.
- **Rani zaključak.** Pročitali smo 27% prvog izvršavanja kao trend; ponavljanje je pokazalo da je šum.

### Šta je pokazala lestvica

**Kako je tekla.**
- U istoj kopiji u peščaniku, svako pitanje u svežoj headless sesiji sa alatima samo za čitanje, na datom modelu i effortu (`--model`, `--effort`). Modeli: Claude Haiku 5.5 (mali), Sonnet 5.5 (srednji) i Opus 5.5 (veliki).
- 20 pitanja pretrage o ovom repozitorijumu (gde je funkcija, kolika je vrednost, šta drži lista), svako sa ključem odgovora proverenim prema kodu.
- 10 jednostavnih zadataka glavnog razgovora (vrednost funkcije za ulaz, sažetak datoteke, mali regularni izraz ili funkcija).
- Svako pitanje dvaput na svakom podešavanju; odgovori ocenjeni slepo, svi odgovori jednog pitanja izmešani zajedno.
- **360 izvršavanja i 32 ocenjivanja, oko $12.40.**

| Pitanja pretrage | Rezultat | Cena po izvršavanju | Vreme |
|---|---|---|---|
| Mali model, nizak effort | 0.90 | $0.002 | 6 s |
| **Mali model, srednji effort** | **0.95** | **$0.002** | 6 s |
| Srednji model, nizak effort | 0.95 | $0.024 | 6 s |
| Srednji model, srednji effort | 0.95 | $0.015 | 6 s |
| Veliki model, nizak effort | 1.00 | $0.051 | 8 s |
| Veliki model, srednji effort | 1.00 | $0.043 | 10 s |
| Veliki model, ekstra visok effort (osnova) | 1.00 | $0.053 | 12 s |

Na jednostavnim zadacima glavnog razgovora veliki model je postigao 1.00 na niskom, srednjem i visokom effortu, a 0.95 na ekstra visokom, gde je napravio jednu pravu grešku. Srednji je bio najjeftiniji, 27% ispod ekstra visokog.

**Šta smo našli.**
- **Naša mera je najjeftinije podešavanje u okviru 0.05 od osnove.** Za pretragu to je mali model na srednjem effortu: 97% jeftinije i dvaput brže.
- **Kad je mali model grešio, grešio je sa samopouzdanjem.** Na posredno pitanje (gde panel pokreće komandu kao da je ukucana), dvaput je odgovorio da to nikad ne radi. Promašaji srednjeg modela bili su praznine, ne greške: funkcija koja nedostaje, pogrešan broj. Gde skupo košta samouvereno pogrešan odgovor, srednji model je bezbedniji izbor, i dalje 55–73% jeftiniji.
- **Effort nije napravio razliku velikom modelu na pretrazi.** Nizak i srednji bili su podjednako tačni kao ekstra visok, sa manje krugova i manje vremena. Razlike u ceni među njima (4–18%) su u okviru šuma: koje god podešavanje radi prvo plaća upis keša prompta.
- **Na jednostavnim zadacima glavnog razgovora ekstra visok effort nije pomogao.**

**Šta to znači.** Jeftiniji model za podagente pretrage i niži effort zadržali su kvalitet na ovim pitanjima. To je razlog za sledeći korak, A/B test na realističnim zadacima. Ako i on izdrži, opcija usmeravanja moda počela bi od ovih podešavanja. Bila bi podrazumevano isključena, kao sve ovde. A/B test nije našao uštedu: model skoro nikad nije delegirao ([Šta je pokazao A/B test](#šta-je-pokazao-ab-test)).

**Greške.**
- **Dva ključa odgovora bila su preterano stroga.** Kažnjavali su temeljnije odgovore: jedan je navodio drugu funkciju koja s pravom učestvuje u odluci, drugi je navodio i podrazumevanu vrednost zadržanu u kodu. U prvom ocenjivanju to je stavilo osnovu na 0.93, ispod srednjeg modela. Ponovo smo proverili oba ključa prema kodu, ispravili ih (stari se čuvaju) i ponovo ocenili ta dva pitanja za oko $0.20. Ključ ne bi smeo da isključuje drugi tačan odgovor; „pogrešno ako“ treba da navodi samo pravu grešku.

**Ograničenja.** Jedan mali repozitorijum, kratka pitanja, dva izvršavanja po podešavanju. Cena pokretanja podagenta nije u ovim brojevima; test nosača ju je izmerio.

### Šta je pokazao A/B test

**Kako je tekao.**
- Svaka sesija u svežoj kopiji ovog repozitorijuma sa njegovom bazom znanja, bez udaljenog repozitorijuma i bez MCP servera, kroz `claude -p`, na velikom modelu na ekstra visokom effortu: na podešavanju koje ovaj rad treba da učini jeftinijim. Alati: čitanje, pisanje, ljuska za testove i podagenti; bez workflow-a.
- Tri varijante:
  - **bez saveta i bez usmeravanja** (osnova);
  - **savet uz svaki prompt koji je osoba ukucala,** sa podešavanjima lestvice: pretraga i čitanje na malom modelu na srednjem effortu; procena ili čitanje koda, gde samouverena greška skupo košta, na srednjem modelu na srednjem effortu; zadatak koji se ne deli ostaje u glavnom razgovoru;
  - **usmeravanje moda, bez saveta:** ako model sam pokrene podagenta, test mod mu postavlja model i effort po njegovoj vrsti (agenti pretrage: mali model, agenti opšte namene: srednji model, oba na srednjem effortu); ostali agenti ih nasleđuju.
- 10 zadataka, svaki sesija od dva ili tri prompta, oblikovanih po stvarnim zahtevima ovog repozitorijuma:
  - 5 koji se dobro dele, pregledi kroz kod: gde mod pokreće komandu ili proces i šta se dešava kad neki ne uspe; pravila 24 jezika; šta pišu alati baze znanja; šta pokrivaju testovi; boje i pokret. Njihovi odgovori ocenjeni su slepo prema ključevima odgovora.
  - 5 koji menjaju jednu stvar: premesti odeljak README-a, promeni englesku oznaku, interval tajmera, dodaj test, promeni mađarsku oznaku. Posle svake sesije skripta je proverila izmenu, proveru tipova i svaki test.
- Svaki zadatak dvaput u svakoj varijanti: **60 sesija.** Varijante su se smenjivale, pa keš prompta nije išao na ruku nijednoj. Svih šest odgovora na jedno pitanje ocenjeno je zajedno, izmešano i označeno slovom: 17 pitanja imalo je ključ.
- **$44.88 za sesije i oko $2.67 za ocenjivanje, ukupno oko $47.60,** uz čvrstu gornju granicu od $80.

| Varijanta | Cena | Po sesiji | Prema osnovi | Jeftiniji zadaci | Rezultat | Podagenti | Glavni kontekst na vrhuncu |
|---|---|---|---|---|---|---|---|
| Bez saveta, bez usmeravanja | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Savet uz svaki prompt | $15.14 | $0.76 | 4% skuplje | 5 od 10 | 0.97 | 1 | 59k |
| Usmeravanje moda | $15.20 | $0.76 | 5% skuplje | 4 od 10 | 0.97 | 0 | 59k |

Rezultat sabira slepe ocene i mašinske provere; 1.00 znači da je sve tačno.

**Šta smo našli.**
- **Model je delegirao jednom u 60 sesija.** Uz savet, na trećem promptu pregleda boja i pokreta, pokrenuo je jednog podagenta na srednjem modelu na srednjem effortu, kako je savet rekao, za $0.18. Bez saveta nikad nije delegirao, pa usmeravanje nije imalo šta da usmeri.
- **Nijedna varijanta nije bila jeftinija.** Obe su koštale 4–5% više od osnove, a svaka je bila jeftinija na samo 4 ili 5 od 10 zadataka. Od zadatka do zadatka razlika se kretala od 23% jeftinije do 33% skuplje, u oba smera u obe varijante. To je raspon između dva izvršavanja koji je video test nosača (25–40%), a ne efekat varijante.
- **Kvalitet je izdržao.** Svaka mašinska provera prošla je u svih 60 sesija. Slepe ocene razlikovale su se između varijanti za jedan ili dva nepotpuna odgovora, što je u okviru sopstvene nedoslednosti ocenjivača (pogledajte Greške).
- **Glavni kontekst ostao je mali,** 58–59k tokena na vrhuncu u svakoj varijanti. Da li delegiranje drži kontekst duge sesije manjim, nije se moglo videti: nije bilo ni velikog konteksta ni delegiranja.

**Šta to znači.**
- Po našem pravilu zaustavljanja (najmanje 10% jeftinije ukupno i na najmanje 6 od 10 zadataka, rezultat najviše 0.05 niži, nijedna mašinska provera ne padne) ne pobeđuje ni savet ni usmeravanje. **Ništa nije napravljeno,** a korak 5, pravi rad sa uključenom opcijom, ne izvršava se: nema opcije koja bi se uključila.
- Na ovoj vrsti posla veliki model je izabrao da radi u sopstvenom kontekstu, a odgovori pokazuju da je bio u pravu. Ušteda kroz delegiranje traži delegiranje, a kratak savet ga nije podstakao.
- Nalaz lestvice važi za svakoga ko delegira namerno: podagenti pretrage na malom modelu na srednjem effortu odgovarali su skoro jednako dobro za delić cene.

**Greške.**
- **Format ocenjivača.** Četiri od 17 poziva ocenjivanja nisu dala upotrebljivu ocenu: ocenjivač je odgovorio običnim tekstom umesto tražene strukture i označio odgovore sa „Answer A“ umesto „A“. Naš izvođač nije pročitao ni jedno ni drugo, pa se prvi izveštaj oslanjao na 13 pitanja. Izvođač sada prihvata oba oblika, a ta četiri smo ponovo ocenili; uzaludni pozivi koštali su oko $1.
- **Doslednost ocenjivača.** Dva odgovora na isto pitanje, jedan iz osnove i jedan uz savet, napravila su isti propust: rekla su da ništa ne piše u `.gitignore`, a postavljanje baze znanja dodaje mu red. Konačno ocenjivanje jedan je označilo kao nepotpun, a drugi prihvatilo; raniji pokušaj, koji smo odbacili, jedan od njih je ocenio kao pogrešan. Razlika od jednog ili dva odgovora između varijanti je u okviru ovog šuma.
- **Podela između glavnog razgovora i podagenata.** Probno izvršavanje pokazalo je da podagent koji radi u prvom planu ne upisuje uvek sopstvene poruke u zapis sesije, pa sam zapis može da potceni podagente. Ukupan iznos bio je tačan. Izvođač sada čuva i cenu po modelu koju Claude Code prijavi na kraju.

**Ograničenja.** Jedan repozitorijum, deset zadataka, po dva izvršavanja, jedan model na jednom effortu. Sesije od dva ili tri prompta nisu duge; duga sesija ili veći zadaci možda češće delegiraju (u testu nosača veliki zadaci su delegirali 2 puta od 6). Savet je išao uz svaki prompt; savet jednom po sesiji nije isproban, jer ni ovaj skoro da nije podstakao delegiranje.
