# Optimizacija tokena

Radimo na načinima da se u Claude Codeu potroši manje tokena bez lošijih odgovora. Ova stranica otvoreno bilježi svaku tehniku, kako bi svatko mogao provjeriti naše tvrdnje:
- što smo napravili;
- što smo izmjerili;
- koliko je koštalo;
- što je pošlo po zlu.

Metode su napisane za bilo koji projekt. Brojke dolaze iz projekata koje smo mjerili i označene su kao primjeri.

| Tehnika | Stanje |
|---|---|
| [Optimizacija baze znanja](#optimizacija-baze-znanja) | **U modu od 0.2.0.** Četiri skilla i jedna stranica u panelu postavljaju bazu znanja projekta, provjeravaju je, drže ažurnom i optimiziraju (vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md)). Test ponašanja na stvarnim zadacima kodiranja pokazao je da je podjela sigurna za kvalitetu, dok je njezina ušteda ovisila o projektu ([Primjer 4](#primjer-4-testovi-ponašanja-na-stvarnim-zadacima-kodiranja-studeni-2026)), a tjedan stvarnog rada nakon podjele ovog repozitorija uštedio je 20% svojeg troška ([Primjer 5](#primjer-5-tjedan-stvarnog-rada-nakon-podjele-studeni-2026)), pa optimizator procjenjuje bilancu prije nego što podijeli ([Bilanca optimizatora](#bilanca-optimizatora)). Metoda u nastavku radi i ručno. Ništa što troši tokene ne pokreće se dok ga ne pokreneš ili ne uključiš jednu od dviju postavki koje su prema zadanim vrijednostima isključene. |
| [Tokenska dijeta](#tokenska-dijeta) | **U modu od 0.2.0.** Stranica u panelu mjeri što svaki zahtjev nosi, a sesije projekta nikad ne koriste, nudi da se neiskorišteni alati i MCP poslužitelji izostave jednim pritiskom i označava agenta koji stalno upada u istu grešku (vidi [TOKEN_DIET.md](TOKEN_DIET.hr.md)). Ne poziva model i ne troši tokene. |
| [Sažimanje na pragu](#sažimanje-na-pragu) | **U modu od 0.2.0.** Na kraju kruga, gdje je kontekst dosegnuo prag (prema zadanim vrijednostima 50%) i narastao 200k tokena iznad zadnje osnove, panel sažima sam (prema zadanim vrijednostima od 0.2.1) ili, kad je taj prekidač isključen, kaže da se sažimanje isplati (vidi [CONTEXT.md](CONTEXT.hr.md)). Ponovno izvođenje stvarnih zapisa procijenilo je uštedu na 15–18% troška glavnih razgovora pri 50%, prije onoga što sažimanje izgubi. |
| [Naputci za delegiranje: model i effort za podzadatke](#naputci-za-delegiranje-model-i-effort-za-podzadatke) | **Istraživanje, zaključeno.** Izmjerena su tri koraka (studeni 2026.). Model slijedi naputak kad delegira, ali rijetko delegira, a na zadacima od jednog prompta delegiranje nije ništa uštedjelo. Na pitanjima pretraživanja mali model na srednjem effortu stigao je unutar našeg praga velikog, uz 3% troška. U A/B testu na realističnim zadacima model je delegirao jednom u 60 sesija, a trošak nisu snizili ni naputak ni usmjeravanje moda ([Što je pokazao A/B test](#što-je-pokazao-ab-test)). Ništa nije izgrađeno. |

## Optimizacija baze znanja

### Problem

Claude Code u **svaku** sesiju učitava projektnu datoteku s uputama: `CLAUDE.md` i, preko njega, `AGENTS.md`. Svaki podagent opće namjene i svaki agent workflowa učitava je iznova. Takva datoteka raste s projektom dok se najveći dio ne odnosi samo na nekoliko zadataka. U prvom repozitoriju koji smo mjerili dosegla je 91 KB, oko 30 000 tokena, učitanih u svaku sesiju i svakog agenta.

### Pristup

- **Mala jezgra** koja treba svakom zadatku ostaje u datoteci s uputama.
- **Datoteke tema** (`AI/*.md`) preuzimaju ostatak, jedna tema po datoteci.
- **Karta** u jezgri za svaku datoteku teme navodi zadatke prije kojih je njezino čitanje obvezno.
- **„Always”:** nekoliko pravila koja mora poštovati svaki zadatak i koja presijecaju teme dobiva sažetak od jednog retka u jezgri, s uputom na njihovu datoteku.

Kako skillovi moda to postavljaju i drže u formi, nalazi se u [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md). Ovo poglavlje pokriva još dvije stvari:
- metodu za prebacivanje postojeće velike datoteke s uputama na ovaj raspored, bez gubitka ičega;
- kako utvrditi je li se prebacivanje isplatilo.

### Metoda

1. **Sigurnosna kopija.** Svako izvođenje najprije kopira datoteke koje će dirati. Datoteke s uputama često su ignorirane u gitu ili nisu commitane, pa se na git ne može osloniti da ih vrati.
2. **Napravi popis prije.** Razlomi bazu znanja na atomarne stavke, svaka je pravilo, odluka, činjenica, pouka, postupak ili referenca. Svaka stavka ima:
   - tvrdnju od jedne rečenice;
   - jačinu: must, should ili info;
   - točan citat iz izvora, s njegovim retkom;
   - datum, tko je odlučio i razlog, kad ih tekst navodi.

   Skripta provjerava da svaki citat postoji doslovno u izvoru i da je pokriven svaki naslov i odlomak.
3. **Faza 1: premjesti doslovno.** Odjeljci se premještaju u datoteke tema nepromijenjeni. Novi su tekst samo karta jezgre, njezini sažeci od jednog retka („Always”) i njezina radna pravila. Skripta zatim provjerava da svaki neprazan redak stare datoteke i dalje postoji, nepromijenjen, u novim datotekama.
4. **Usporedi poslije.** Budući da je premještaj doslovan, citirani redak svake stavke može se pronaći strojno. Uvjet njezina učitavanja dolazi iz karte:
   - **zadržana u jezgri:** uvijek učitana;
   - **spuštena:** učitana samo na svoj okidač;
   - **nedostižna:** nijedan okidač ne vodi do nje;
   - **izgubljena.**
5. **Faza 2: sažmi, pažljivo.**
   - **Što odlazi:** ponavljanja, zastarjeli tekst, reference na odjeljak samo po naslovu i opširnost.
   - **Što ostaje:**
     - projektna odluka, čak i kad je kod provodi, jer kod ne pokazuje da je ona zahtjev;
     - svako pravilo, broj, uvjet, razlog i datum.
   - **Zapisnik izmjena:** svaka izmjena ulazi u njega, s vrstom, starim tekstom od riječi do riječi, novim tekstom i zašto.
   - **Provjera:** skripta provjerava da je svaki redak starih datoteka ili još ondje ili obuhvaćen zapisnikom. Zatim ponovno izvodi zapisnik: svaka zapisana izmjena, primijenjena na stari tekst, mora dati točno novi tekst.
6. **Napravi ispit znanja.** Ista pitanja idu staroj i novoj bazi znanja, da se vidi nalazi li model i dalje pravila i primjenjuje li ih (pojedinosti u nastavku).
   - Isplati se nakon podjele.
   - Nakon sažimanja pokreni ga samo na datotekama koje su se smanjile za najmanje 10%.

#### Ispit znanja

- **Pitanja iz starog popisa:** nekoliko o jezgri i o svakoj datoteci teme. Naš prvi ispit imao je 60 pitanja, 8 o jezgri i 4 za svaku datoteku teme.
  - **Pitanja-scenariji** (44 od 60): realističan mali zadatak čiji točan odgovor ovisi o pravilu, a da ga ne imenuje. Na primjer: „retku agenta dodaješ `started 3m ago`: koju boju preuzimaju `3m` i `ago`?”
  - **Pitanja za dosjećanje** (16 od 60).
  - Svako pitanje ima ključ odgovora i uvjet „pogrešno ako”.
- **Dva sandboxa.** Oba su lokalni klonovi repozitorija bez udaljenog repozitorija. Jedan sadrži staru datoteku s uputama, drugi novu jezgru i datoteke tema.
- **Svježe sesije bez sučelja.** Svako pitanje izvodi se u novoj `claude -p` sesiji u svakom sandboxu, dvaput:
  - dostupni su samo alati Read, Grep i Glob;
  - nema MCP poslužitelja i nema spremljene sesije.

  Zapisnik sesije pokazuje koje je datoteke tema model pročitao.
- **Slijepo ocjenjivanje.** Zasebna sesija u neutralnoj mapi ocjenjuje četiri odgovora na svako pitanje naspram ključa. Vidi ih pod promiješanim oznakama i nikad ne sazna koja ih je baza znanja napisala.
- **Regresija:** stara baza znanja u prosjeku postiže najmanje pola boda više, pri čemu prolaz vrijedi 1, djelomično 0.5, a pad 0.

### Procjena uštede

Uštedu je moguće procijeniti prije podjele, iz povijesti samog projekta, bez poziva modelu. Claude Code čuva lokalni zapis svake sesije (`~/.claude/projects/<project>/`). Svaki zahtjev modelu u njemu bilježi svoje tokene:
- upisane u predmemoriju prompta;
- pročitane iz nje;
- ulaz bez predmemorije;
- izlaz.

Procjena ponavlja taj prošli rad kao da je manja jezgra bila na mjestu.

- **Razlika po učitavanju (Δ):** koliko manje tokena nosi uvijek učitani dio. Veličine datoteka daju besplatnu procjenu; dva kratka izvođenja bez sučelja, po jedno za svaki raspored, to mjere.
- **Koji zahtjevi nose datoteku s uputama:**
  - glavna sesija, podagenti opće namjene i agenti workflowa je učitavaju;
  - ugrađeni agenti za pretraživanje (kao Explore i Plan) i agenti vodiči ne.
- **Upisana ili pročitana:**
  - Pri hladnom startu datoteka se upisuje u predmemoriju. To obuhvaća novu sesiju ili agenta, prvi zahtjev nakon sažimanja i predmemoriju koja je istekla. Uz jednosatni vijek upis košta dvostruku cijenu ulaza.
  - Pri svakom drugom zahtjevu čita se, po malom djeliću cijene ulaza.
  - Potrošnja svakog zahtjeva pokazuje koji je slučaj.
- **Advisor** čita proslijeđeni zapis bez predmemorije, pa svako savjetovanje plaća datoteku po cijeni ulaza modela advisora.
- **Što se vraća:**
  - Datoteke tema koje zadatak pročita ostaju u ostatku tog konteksta.
  - Njihovo čitanje može zahtijevati dodatne krugove, a svaki dodatni krug ponovno čita cijeli kontekst.

**Bez povijesti** (novi projekt ili datoteka s uputama kopirana iz drugog projekta) nema se što ponoviti. Provjera tada prikazuje:
- dobitak po događaju: zahtjev iz predmemorije, hladan start, novi agent, savjetovanje advisora;
- opće primjere sesija, označene kao primjeri.

Također kaže da još nema podataka projekta i da vrijedi pokrenuti stvarnu procjenu nakon nekoliko dana rada.

#### Primjer: prvi repozitorij

Ovo je projekcija, ne mjerenje. Uzima dva dana rada na repozitoriju prije podjele ($497 po cijenama API-ja) i preračunava ih s veličinama datoteka nakon nje.

| Pročitanih datoteka tema po kontekstu | Neto ušteda | Ostaje pozitivna dok čitanja dodaju manje od |
|---|---|---|
| nijedna (gornja granica) | 6.0% | 12.8% više krugova |
| 2 | 5.0% | 10.7% više krugova |
| 4 | 4.0% | 8.6% više krugova |
| svih 13 | −0.2% | nikad: gubi čak i bez dodatnih krugova |

- **Gornja granica u tokenima:**
  - 18% manje upisanih u predmemoriju;
  - 6.5% manje pročitanih iz nje;
  - 6.8% manje ulaza advisora bez predmemorije.
- **Duge glavne sesije malo dobivaju.** Njihov kontekst doseže stotine tisuća tokena, pa je 30 000 manje mali udio, a čitanja iz predmemorije su jeftina.
- **Hladni startovi dobivaju najviše:** novi agenti, izvođenja bez sučelja, istekla predmemorija. U kratkim izvođenjima ispita bez sučelja novi je raspored koštao 44% manje po pitanju.
- **Čitanje svake datoteke teme gubi.** Podjela se isplati samo kad su okidači precizni.
- **Neto ovisi o dvije stvari koje još nisu izmjerene na stvarnom radu:**
  - koliko datoteka tema kontekst čita;
  - koliko to dodaje krugova.

  Kasnije mjerenje na stvarnim sesijama s novim rasporedom zamjenjuje te pretpostavke. Kao i svaka procjena ovdje, pokreće se samo kad to zatražiš. Tjedan dana nakon podjele to se i dogodilo: [Primjer 5](#primjer-5-tjedan-stvarnog-rada-nakon-podjele-studeni-2026).

### Što smo naučili (i što alat mora raditi)

1. **Najprije premjesti doslovno, sažimaj poslije.** Doslovan premještaj skripta može dokazati kao bez gubitaka: 502 od 502 retka u našoj prvoj podjeli. Preformuliranje se tako ne može dokazati, pa dolazi drugo, sa zapisnikom izmjena, nakon što je prva faza odobrena.
2. **Uvijek napravi sigurnosnu kopiju.** U našem prvom projektu datoteke s uputama bile su ignorirane u gitu, pa ih git ne bi vratio.
3. **Daj ocjenjivačima popisa jedan rubrik.**
   - Naših šest ocjenjivača, svaki na svojem dijelu, označilo je između 12% i 85% sličnog opisnog teksta kao „must”, pa se brojevi nisu mogli uspoređivati.
   - Ponovno ocjenjivanje svega u jednom prolazu, s jednim rubrikom i zajedničkim primjerima, to je ispravilo: 703 must, 4 should, 254 info.
4. **„0 nedostižnih” ne dokazuje ništa** kad karta i datoteke dolaze s istog popisa: svaka je datoteka po konstrukciji dostižna. Samo testovi ponašanja pokazuju pali li okidač za stvaran zadatak.
5. **Provjeri retke sažetaka.** Sažeci jezgre od jednog retka novi su tekst. Dva od naših prvih sedam bila su netočna naspram izvora. Pravila koja su krivo prikazala:
   - nazivi modela i znakovi ne prevode se;
   - tri vremenska znaka poznata su iznimka od pravila jedne ćelije.
6. **Okidač imenuj po temi, ne samo po datotekama.**
   - Naš je ispit našao dva okidača koja su navodila datoteke, ali ne temu. Pitanje o zapisivanju obavijesti nikad nije otvorilo datoteku obavijesti, pa model nije znao za pravilo koje zabranjuje upravo taj hook.
   - Proširenje oba okidača to je ispravilo.
   - Za pravilo koje presijeca teme i skupo je prekršiti sažetak „Always” od jednog retka u jezgri djelovao je čak i ondje gdje datoteka teme nije bila otvorena.
7. **Jedna ocjena može sakriti prazninu u znanju.**
   - Na jednom pitanju obje su verzije pale na strogom ključu. Ali stara je citirala pravilo koje zabranjuje i označila sukob, dok nova uopće nije znala za pravilo.
   - Ocjenjuj dvije stvari odvojeno: **zna** li odgovor pravilo i **poštuje** li ga.
   - Kad je zadatak u sukobu s pravilom, označiti sukob i pitati računa se kao ispravno.
8. **Ispit nalazi i odstupanje između baze znanja i koda.**
   - U našem je ispitu nova verzija otvorila test i izvijestila što on zaista radi: testira 7 širina. Datoteka s uputama kazala je „svaka širina od 36 do 120”, a stara verzija to je ponovila.
   - Izgledalo je kao regresija. Bilo je to pogrešno pravilo i ispravili smo tekst.
   - Alat takve slučajeve mora prijaviti kao zasebnu kategoriju: baza znanja i kod se ne slažu.
9. **Ocjenjivanje je bučno.** Isti je odgovor jednom ocijenjen kao „prolaz”, a jednom kao „djelomično”, ovisno o odgovorima ocijenjenim uz njega. Ponovi svako pitanje, najmanje dvaput po verziji, i regresiju računaj samo kad je dosljedna.
10. **Izvršitelj mora točno poštovati proračun.**
    - Naše je prvo ponovno izvođenje dvaput računalo trošak ranijih izvođenja i stalo nakon jednog. Ispravili smo to.
    - Izvođenje svih prvih pokušaja prije ijednog drugog znači da zaustavljanje proračuna ipak ostavlja svako pitanje odgovorenim jednom u obje verzije.
11. **Pokusi u sandboxu.** Koristi lokalne klonove bez udaljenog repozitorija, bez MCP poslužitelja i alate samo za čitanje, kako nijedna testna sesija ne bi mogla ništa push-ati, objavljivati ni pisati.
12. **Podagenti ne mogu zamijeniti svježe sesije.**
    - Podagent radi u roditeljevoj mapi, upute dobiva onako kako ih dobiva roditelj i nasljeđuje njegov okvir.
    - Samo zasebna sesija bez sučelja pokazuje kako se nova sesija ponaša s danom bazom znanja i samo ona izvješćuje svoje točne tokene i trošak.
13. **Budi iskren o uštedi.**
    - U glavnom se razgovoru datoteka s uputama čita iz predmemorije, što košta djelić centa po zahtjevu, pa je ušteda ondje mala.
    - Veća je ondje gdje krene mnogo agenata ili predmemorija postane hladna, a svaka sesija dobiva prostor u kontekstu.
    - Ne obećavamo dobitak u kvaliteti.
    - Na pretplati ne možemo reći koliko se sporije troše limiti.
14. **Veliki je dobitak podjela. Sažimanje je ispravak.**
    - U oba projekta koja smo mjerili podjela je smanjila uvijek učitani tekst za 86% i 69%.
    - Pažljivo sažimanje donijelo je 0.6% i 2.2%.
    - Njegova je vrijednost ispravnost: odlaze zastarjeli tekst, proturječja i pogrešne reference.
15. **Zato radi ovim redom:**
    1. provjera;
    2. podjela, kad je jezgra iznad svojeg ograničenja veličine i velik dio pripada samo jednoj temi;
    3. zatim sređivanje, ručno ili vođeno.
16. **Redak karte plaća se u svakoj sesiji.** Daj mu samo datoteku i njezin okidač. U jednoj našoj podjeli opis u svakom retku koštao je 6 KB za sedam redaka.
17. **Ponovno izvedi zapisnik izmjena.** Provjera redaka propušta izmjenu koja se proteže kroz više redaka. Primjena svake zapisane izmjene na stari tekst mora dati točno novi tekst.
18. **Podjela nije naštetila kvaliteti na stvarnim zadacima kodiranja.** U 22 stvarna zadatka i 44 kratka pitanja na dva projekta podijeljena je verzija kršila najviše 0.25 pravila više po izvođenju i nikad dosljedno nije propustila pravilo. Dva njezina okidača nisu pala za zadatak koji su trebali pokriti; pooštrili smo ih, a ponovno izvođenje pročitalo je obje datoteke.
19. **Hoće li podjela uštedjeti novac, ovisi o tome što zadatak čita natrag.** Ušteda je ono što napusti jezgru; trošak je ono što zadatak čita natrag plus krug za svaku datoteku koju pročita. Gdje je 136 KB napustilo jezgru, stvarni su zadaci koštali 20% manje. Gdje je 35 KB napustilo jezgru, a dvije male datoteke od toga čitale su se u svakom izvođenju, koštali su 15% više.
20. **U jezgri zadrži ono što treba većini zadataka, a male datoteke koje se čitaju zajedno stavi u jednu.** Mala datoteka koju čita svaki zadatak ne štedi ništa: ionako završi u kontekstu, a povrh toga košta krug.

### Primjer 1: prva podjela (ovaj repozitorij, studeni 2026.)

> Ovaj repozitorij drži svoje datoteke s uputama, svoje datoteke tema i radnu mapu optimizacije lokalnima (ignoriranima u gitu), pa ovdje navedene datoteke nisu na GitHubu. To je neobično: većina projekata dijeli svoju bazu znanja u repozitoriju, a init moda to prema zadanom i radi.

Sve brojke dolaze iz jednog repozitorija, Claude Opus 5.5 uz korisnikove postavke, cijene API-ja. Na pretplati se isti rad umjesto toga računa u limite korištenja.

| | Prije | Poslije |
|---|---|---|
| Uvijek učitana datoteka s uputama | 91 340 bajtova | 12 740 bajtova (jezgra) i 13 datoteka tema od 3–11 KB |
| Tokeni prompta minimalnog izvođenja bez sučelja | 71 962 | 42 031 (**29 931 manje po učitavanju**) |
| Rezultat ispita, nakon ispravaka iz gornjih pouka | 0.96 | **1.00** |
| Trošak ispita po pitanju (prosjek) | $0.214 | **$0.12** (44% manje), uz 5.5 krugova umjesto 3.1 |

- **Brojka tokena prompta je bruto gornja granica.** Dolazi iz jednog izvođenja sa svake strane. Neto ušteda po učitavanju je oko 29 900 tokena minus ono što zadatak čita iz datoteka tema.
- **Claude Code upisuje svoju predmemoriju prompta s jednosatnim vijekom.** Na Opusu 5.5 to košta $8 po milijunu tokena, dvostruku cijenu ulaza. Trošak izvođenja podudarao se s tim do centa. Hladan start stoga košta oko $0.24 manje uz manju jezgru.
- **Model je pročitao datoteku teme kojoj je pitanje pripadalo u 74–76% izvođenja.** Gdje nije, uglavnom je ipak točno odgovorio iz jezgre ili koda.
- **60 pitanja ispita su kratki zadaci pitanja i odgovora.** Duga radna sesija može pokazati drukčiji omjer.

**Što je koštalo da se to sazna:**
- **Popis:** šest paralelnih agenata, ukupno oko 796 000 tokena, više od naše ranije procjene za cijelo izvođenje.
- **Ponovno ocjenjivanje jačine u jednom prolazu:** oko 164 000 tokena.
- **Pisanje ispita:** oko 203 000 tokena.
- **Dva izvođenja mjerenja:** $0.62.
- **Ispit:** oko $45, uračunavši izvođenja, ocjenjivanje, probni test i neispravan pokušaj ponovnog izvođenja koji smo odbacili.

**Jednokratni trošak popisa i ispita je stvaran.** Isplati li se optimizacija sama, treba izmjeriti na stvarnom radu, a ne pretpostaviti; tjedan takvog rada mjeri [Primjer 5](#primjer-5-tjedan-stvarnog-rada-nakon-podjele-studeni-2026).

### Primjer 2: sažimanje iste baze znanja (studeni 2026.)

Dva dana nakon podjele baza znanja narasla je na 115 KB. Na njoj smo pokrenuli fazu 2, pažljivo, kako [metoda](#metoda) opisuje, u kopiji u sandboxu: jedan poziv modelu po datoteci, svaki je vraćao novi tekst i svoj zapisnik izmjena.

Što je iz toga proizašlo:
- **44 izmjene:** 16 referenci sada imenuje datoteku, 14 ponavljanja postalo je uputa na datoteku koja drži pravilo, 9 zastarjelih odlomaka i 5 opširnih.
  - Jedan od zastarjelih odlomaka bila je prava greška u jezgri: i dalje je brojio jezike iz vremena prije dodavanja jednog.
- **Samo 0.6% manja** (654 bajta od 114 KB). Jezgra uopće nije postala kraća. Dobitak je kvaliteta, ne tokeni.
- **Provjera baze znanja to je predvidjela.** Ta je provjera sada skill `forge-kb-check` (vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md)). Njezina ocjena jezgre bila je „sredi ručno”, a ne „podijeli” ni „sažmi”.
- **28 od 1 162 stavke popisa imalo je dotaknuto izričaj.** Neovisan prolaz našao je 27 od njih u novom tekstu, preformuliranih ili spojenih. 28. bila je rečenica povijesti, uklonjena namjerno i zapisana. Nijedno pravilo nije oslabljeno.
- **Preskočili smo cijeli ispit.** Po našem pravilu pokreće se samo na datotekama koje se smanje za najmanje 10%, a nijedna nije.
- **Trošak:** $7.90 (popis onoga što je dodano od podjele $1.45, sažimanje $5.56, neovisna provjera $0.89).

**Što smo naučili:** sažimanje tek podijeljene, ručno održavane baze znanja donosi malo. Očekivali smo da će se isplatiti na onoj koja je dugo rasla bez provjere. Na drugom, većem projektu nije ni ondje (dolje).

### Primjer 3: drugi, veći projekt (studeni 2026.)

Iste smo korake isprobali na kopiji drugog, većeg projekta. Privatan je, pa se ovdje daju samo brojevi; njegove datoteke, popisi i izvješća ostaju u sandboxu. Njegova jezgra datoteke s uputama narasla je na 50.8 KB, 3.3 puta više od zadanog ograničenja veličine od 15 KB. Njegove datoteke tema držale su još 1.56 MB.
- **Faza 1 na jezgri** (doslovan premještaj u nove datoteke tema):
  - Karta podjele došla je iz dva izvođenja provjere baze znanja, spojenih i riješenih jednim pozivom modelu. Skripta je zatim premjestila tekst.
  - **Jezgra je pala s 50.8 KB na 15.5 KB (−69%).** Sedam novih datoteka tema preuzelo je ostatak, a provjera redaka našla je svih 368 redaka.
  - Ocjena provjere promijenila se iz „podijeli dalje” u „sredi”.
- **Pogreška usput.** U našem prvom pokušaju jezgra je ispala 19.3 KB, jer je svaki novi redak karte nosio dugačak opis: 6 KB za sedam redaka. Redak karte plaća se u svakoj sesiji, pa sada nosi samo naslov i okidač.
- **Faza 2, pažljivo, na jednoj datoteci teme od 25 KB: samo 2.2% manja.**
  - 7 izmjena: 3 ponavljanja i 4 zastarjela odlomka. Jedan od njih bio je stvarno proturječje: staro pravilo naspram kasnije odluke, što je provjera također prijavila. Kasnija odluka je ostala, a izmjena je zapisana.
  - Od 216 stavki popisa te datoteke, 9 je imalo dotaknut izričaj: 7 ih je ondje, a 2 su namjerno uklonjene.
- **Bolja provjera.** Naša provjera redaka označila je 3 retka kao nezapisana. Promijenio se samo kraj svakog, a zapisana izmjena protezala se kroz nekoliko redaka. Zato sada i ponovno izvodimo zapisnik. Dao je točno novi tekst, ovdje i za svih 14 datoteka prvog repozitorija.
- **Trošak:** $4.73 (karta podjele $1.06, provjera $0.45, faza 2 $3.22).

**Što pokazuju oba projekta:**
- podjela je donijela veliki dobitak: −69% uvijek učitanog teksta ovdje, −86% u prvom repozitoriju;
- pažljivo sažimanje u tokenima je donijelo malo u oba (0.6% i 2.2%).

Pouke 14 do 17 gore dolaze iz ova dva projekta.

### Primjer 4: testovi ponašanja na stvarnim zadacima kodiranja (studeni 2026.)

Ispit iz Primjera 1 postavljao je kratka pitanja. Ovaj test dao je oba rasporeda iste baze znanja stvarnim zadacima kodiranja: isti commit, isti prompt, Claude Opus 5.5 na visokom effortu, svaki zadatak dvaput po rasporedu, svako izvođenje u svježoj sesiji bez sučelja u vlastitom git worktreeju.

- **Dva rasporeda:**
  - **jedna datoteka:** jezgra sa svakom datotekom teme dodanom doslovno; provjera redaka dokazala je da je svaki redak ondje;
  - **podijeljeno:** jezgra s kartom i datoteke tema uz nju.
- **Što smo mjerili:**
  - **Radi li:** vlastite provjere projekta (ovdje provjera tipova, validacija i 711+ testova; u drugom projektu njegova izgradnja i testovi).
  - **Je li slijedio pravila:** popis od 8 do 12 pravila po zadatku, napisan prije izvođenja, ocijenjen slijepim pozivom modelu koji je diffove vidio pod nasumičnim slovima.
  - **Koliko je koštalo,** i najveći kontekst izvođenja.
  - **Koje je datoteke tema pročitao.**
- **Pravilo ocjene bilo je određeno unaprijed.** Podjela se „isplati” ako krši najviše 0.5 pravila više po izvođenju, nikad dosljedno ne propušta pravilo (prekršeno u oba njezina izvođenja dok ga verzija s jednom datotekom nije prekršila ni u jednom), radi ne lošije i ne košta više.

| | Ovaj repozitorij | Drugi projekt |
|---|---|---|
| Jezgra, jedna datoteka / podijeljeno | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Napustilo jezgru | 136 KB | 35 KB |
| Kratka pitanja (trošak) | −44% (ispit, Primjer 1) | −18%; svaki je raspored dao 1 slabiji odgovor od 22 |
| Stvarni zadaci | 3 zadatka × 2 rasporeda × 2 izvođenja | 2 zadatka × 2 rasporeda × 2 izvođenja |
| Stvarni zadaci, trošak | **−20%** | **+15%** |
| Stvarni zadaci, najveći kontekst | −29% | +9% |
| Prekršena pravila po izvođenju, podijeljeno minus jedna datoteka | +0.17 | +0.25 |
| Dosljedni propusti | nema | nema |
| Radi | svih 12 izvođenja prošlo je svaku provjeru | svako izvođenje ocijenjeno „dobro” |
| **Ocjena** | **isplati se** | **ne isplati se, samo po trošku** |

**Zašto se trošak okrenuo:**
- U ovom repozitoriju zadatak je čitao 4 ili 5 datoteka tema, 27–46 KB, daleko manje od 136 KB koliko je podjela izvadila iz jezgre.
- U drugom je projektu iz jezgre otišlo samo 35 KB. Zadatak na poslužiteljskoj strani čitao je natrag 6 ili 7 datoteka, jednu po jednu, i trebao je 12 do 22 dodatna kruga. Svaki krug ponovno čita kontekst iz predmemorije: 1.35 milijuna tokena iz predmemorije umjesto 1.0 milijuna.
- Dvije male datoteke pravila, od oko 3 KB svaka, pročitane su u sva četiri podijeljena izvođenja, i na poslužiteljskoj i na klijentskoj strani. U praksi ih treba svaki zadatak; u jezgri bi koštale manje.
- Na kratkim je pitanjima podjela bila jeftinija u oba projekta, jer ima malo krugova, a svaki poziv nosi manju jezgru.

**Dva okidača su promašila, pa su ispravljena.** U ovom repozitoriju dvije datoteke tema nisu pročitane ni u jednom od dva izvođenja zadatka kojem su pripadale: jedan je zadatak mijenjao postojeći hook bez dodavanja novog, drugi je mijenjao redak koji crta i drugi izgled panela. Nijedno nije uzrokovalo više prekršenih pravila nego verzija s jednom datotekom. Proširili smo oba okidača da imenuju te slučajeve, a ponovno izvođenje oba zadatka pročitalo je obje datoteke ($4.10).

**Pogreške u mjerenju:**
- **Ocjenjivač je rezao duge diffove.** Diffovi jednog zadatka bili su oko 140 KB, jer riječi jednog jezika stoje u jednom dugom retku, a naš je ocjenjivač rezao ulaz na 60 KB. Isprva je svako izvođenje tog zadatka ocijenjeno s 5 prekršenih pravila, jer diff „nije pokazivao” rad. Izvršitelj sada dugi izmijenjeni redak uparuje sa starom verzijom po ključu i prikazuje samo stavke koje su se promijenile (oko 31 KB, ništa odrezano). Taj je zadatak ponovno ocijenjen.
- **Jedna strojna provjera bila je prestroga.** Očekivala je izmijenjenu jezičnu datoteku. Jedno je izvođenje umjesto toga ponovno upotrijebilo postojeću riječ, što je slijepi ocjenjivač s pravom prihvatio.
- **Rezultat probnog izvođenja stajao je u pravoj mapi rezultata,** pa bi pravi krug preskočio to pitanje. Probna izvođenja sada pišu u vlastitu mapu.
- **Propust procesa, ne praznina u znanju:** u ponovnom izvođenju jedno izvođenje nije pokrenulo provjeru tipova nakon svoje zadnje izmjene i ostavilo grešku tipa u vlastitom novom testu. Pravilo koje je prekršilo nalazi se u jezgri, u oba rasporeda.

**Trošak:** oko $65 po cijenama API-ja: stvarni zadaci i njihovo ocjenjivanje $26.0 ovdje i $19.6 u drugom projektu, kratka pitanja $13.7, ponovno izvođenje okidača $4.10 i priprema oko $1.6.

**Što to znači za alat:** podjela je sigurna za kvalitetu, ali njezinu uštedu treba procijeniti prije podjele. Procjena važe ono što napušta jezgru naspram onoga što bi zadaci projekta čitali natrag. Dio koji treba većini zadataka ostaje u jezgri, a male dijelove koji se čitaju zajedno treba staviti u jednu datoteku.

### Primjer 5: tjedan stvarnog rada nakon podjele (studeni 2026.)

Projekcija u odjeljku [Procjena uštede](#procjena-uštede) morala je pretpostaviti koliko datoteka tema kontekst čita i koliko to dodaje krugova. Tjedan dana nakon podjele iz [Primjera 1](#primjer-1-prva-podjela-ovaj-repozitorij-studeni-2026) ponovno smo izveli stvarni rad tog tjedna u ovom repozitoriju iz njegovih lokalnih zapisa, bez poziva modelu. Svaka iteracija modela računa se onako kako je prošla, s jezgrom i dosad pročitanim datotekama tema u svojem kontekstu. Nasuprot njoj stoji jezgra u jednoj datoteci, koja u svakoj iteraciji nosi svaku datoteku teme, po cijeni koju je ta iteracija platila za svoj prompt.

| | Tjedan stvarnog rada (2026-11-22 do 2026-11-29) |
|---|---|
| Konteksti koji nose bazu znanja | 125: 34 glavne sesije između sažimanja, 82 podagenta, 9 agenata workflowa |
| Iteracije modela | 5 339 |
| Njihov stvarni trošak po cijenama API-ja | $603.74 i $22.78 za advisora |
| Iteracije koje su upisale prompt u predmemoriju | 6.7% (3.4% u dva dana koja je projekcija ponovno izvela) |
| Datoteke tema koje je pročitala glavna sesija | prosječno 2.5, medijan 1; u polovici sesija nijedna |
| Datoteke tema koje je pročitao podagent | najviše 1; u 34 od 91 nijedna |
| Krugovi koji su samo čitali datoteke tema | 29, 0.5% iteracija, $3.20 |
| **Neto ušteda podjele** | **$122.61, 20.3% stvarnog troška** (32.6% kao gornja granica, sa svakom datotekom teme u današnjoj veličini) |

- **Tri do pet puta više od projekcije,** koja je dala 4–6%. Razliku čine hladni startovi: novi podagenti i predmemorija istekla tijekom duge stanke upisivali su cijeli prompt u predmemoriju dvaput češće nego u dva dana koja je projekcija ponovno izvela. Upis za iste tokene košta 25–40 puta više od čitanja.
- **Čitanja je ostalo malo.** Polovica glavnih sesija nije pročitala nijednu datoteku teme, a krugovi koji su samo čitali neku činili su 0.5% rada. Nijedan od dvaju rizika koje je projekcija navela nije se pojavio u cijelom tjednu.
- **Udio se mijenja s radom.** Nakon šest dana iznosio je 23.8%. Dugi glavni razgovor posljednjeg dana, s kontekstom od nekoliko stotina tisuća tokena, nosio je bazu znanja kao mali dio svojeg prompta, a četrnaest prevoditeljskih agenata pročitalo je po jednu datoteku teme.
- **Ograničenja mjerenja:** datoteke tema rasle su tijekom tjedna, a njihova je veličina u svakom trenutku procijenjena na pravcu između triju izmjerenih točaka; tjedan nije bio prosječan (mnogo podagenata, provjere uživo, prijevodi); i mjeri trošak, ne kvalitetu, koju je izmjerio Primjer 4.

### Bilanca optimizatora

Skill `forge-kb-optimize` (0.2.0) ugrađuje pouku Primjera 4. Prije nego što predloži podjelu, procjenjuje bilancu za jednu sesiju projekta:
- **Uzorak:** 30 najnovijih zahtjeva projekta, iz njegovih lokalnih zapisa. Model kaže koje bi od planiranih datoteka svaki zadatak pročitao; zadatak čiji tekst ne kaže ništa o svojoj temi izostavlja se. Bez zabilježenog rada model sam piše 15 tipičnih zadataka.
- **Dobitak:** svaka premještena datoteka štedi svoje tokene pri svakom zahtjevu sesije koja je ne čita.
- **Trošak:** sesija koja je čita plaća **4 dodatna kruga**, svaki ponovno čita kontekst sesije; a redak karte svake nove datoteke učitava se u svaku sesiju.
- **Pravila:** datoteka koju bi pročitala polovica zadataka ostaje u jezgri; male datoteke koje se čitaju zajedno postaju jedna.
- **Ocjena:** podjela se predlaže od neto uštede od 10% onoga što jezgra košta sesiju.

**Kalibracija, besplatna, na izvođenjima iz Primjera 4.** Svako izvođenje računalo se kao jedan zadatak uzorka, s datotekama koje je zaista pročitalo:

| Dodatnih krugova po čitanju | Ovaj repozitorij | Drugi projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: podijeli** | **−4.7%: ostavi** |
| 6 | +52% | −26% |

- 4 je najmanji cijeli broj koji oba projekta dovodi do njihova izmjerenog predznaka. Sama izvođenja trebala su 1.8 i 2.9 dodatnih krugova po čitanju.
- Uz primijenjena pravila drugi je projekt zadržao svoje dvije uvijek čitane datoteke pravila u jezgri i nije predložio podjelu. Tri zadatka kodiranja ovog repozitorija sva su mijenjala panel, pa su tri datoteke tema čitane u svakom izvođenju, a pravila bi ih zadržala u jezgri.
- **Uzorak stvarnog rada je važan.** U vlastitim zabilježenim sesijama ovog repozitorija (njih 24) nijednu datoteku teme nije pročitalo više od 21% sesija. Tri zadatka koja svi diraju isto područje loš su uzorak.

**Validacija** (izvođenja bez sučelja, $3.23):

| Slučaj | Rezultat |
|---|---|
| Stara jezgra ovog repozitorija s jednom datotekom (91 KB) | „podijeli”, +49.6%: jezgra 89.5 → 10.3 KB, 8 novih datoteka; upis je premjestio 509 od 509 redaka od riječi do riječi |
| Izvorna jezgra drugog projekta (50.8 KB) | „ostavi kako jest”, +6.2%: pravila koja treba svaki zadatak ostala su u jezgri; savjet je podići ograničenje veličine |
| Mala, uredna baza znanja (2.9 KB) | nema se što podijeliti; potpuni prolaz nije našao ništa za ispraviti |
| Podijeljena baza znanja ovog repozitorija | sređivanje je s 2 izmjene ispravilo 4 zastarjele reference iz provjere; zapisnik se točno ponovno izveo |

Ispravljene su četiri sitne greške koje su izvođenja pokazala: skripta pokrenuta preko pogrešnog alata ljuske, podagent koji je umjesto čitanja pokušao naredbu ljuske, nejasna poruka za prazan popis izmjena i popis koji je prikazivao prvih 80 znakova dugog retka, pa se izmjena u njegovoj sredini nije vidjela.

**Datoteke tema iznad svojeg ograničenja veličine (0.2.1).** Na drugom projektu jezgra je nakon podjele bila u redu, ali njezine su datoteke tema narasle na 1.7 MB, 14 njih iznad svojeg ograničenja veličine od 25 KB, i nijedan ih gumb nije dirao. Optimizator sada dijeli i njih, jednu razinu i po odjeljcima, kao što je to na korisnikov zahtjev najprije ručno učinila jedna sesija. Što su pokazali projekt te njegova validacija i provjera uživo na kopiji napravljenoj prije te ručne podjele:
- **Prostor u jezgri je važan.** Na kopiji je prvi plan zadržao svaki premještaj ručne podjele i otišao mnogo dalje: 62 nove datoteke, čije bi rečenice u karti odvele jezgru iznad njezina ograničenja veličine. Upisane su četiri njegove stavke. Otkad model zna koliko prostora jezgra ima, sljedeći je plan predložio 7 novih datoteka: jezgra je narasla s 19.1 na 19.6 KB, unutar svojeg ograničenja od 20 KB. Od 13 datoteka iznad ograničenja 5 je podijelio, a 8 zadržao cijelima, svaku s razlogom (jedan odjeljak bez pododjeljka ili je nije pročitala nijedna zabilježena sesija).
- **Podjela datoteke teme malo donosi u tokenima.** Datoteka teme plaća se samo kad je zadatak pročita. Svaka od 5 podjela procijenjena je kao mali gubitak, između 8k i 128k tokena po sesiji ($0.00–0.03), i predložena samo zbog ograničenja veličine. Ograničenje veličine ipak ima razlog: alat Read u Claude Codeu vraća odjednom oko 25k tokena, pa se veća datoteka nikad ne pročita cijela.
- **Provjera se vrtjela u krug.** Na projektu je nakon ručne podjele izbrojila 67 ponavljanja: 42 su bila naslovi koje podjela namjerno ostavlja na mjestu, 4 uvodni retci novih datoteka, 1 napomena na mjestu premještenog odjeljka, 19 unosi istog oblika koje je sređivanje već dvaput zadržalo, a 1 pravo ponavljanje zadržano namjerno. Provjera sada izostavlja naslove i uvodne retke, a nalaz koji sređivanje zadrži bilježi se i ocjena ga izostavlja dok se njegov tekst ne promijeni. Na kopiji se nakon ispravaka ocjena ustalila nakon jednog sređivanja.
- **Jedan krug, ne dva.** Prvi plan uživo ostavio je nakon svoje podjele 5 datoteka iznad ograničenja, pa je sljedeća provjera tražila novi plan. Podjela koja ostavlja datoteku iznad ograničenja sada mora ili dijeliti dalje ili reći zašto ta datoteka ostaje cijela, a podjela koju osoba izostavi bilježi se kao zadržana cijela.
- **Trošak:** validacija na kopiji, $11.21 u izvođenjima bez sučelja; provjera uživo, oko $5.

### Ograničenja ovog pokusa

- **Jedan model.** Ispit je postavljao kratka pitanja; test ponašanja (Primjer 4) dao je stvarne zadatke kodiranja, ali samo 2 ili 3 zadatka po projektu, svako dvaput po rasporedu.
- **Ispit je pokrenut samo na prvom repozitoriju.** Drugi je projekt provjeren strojno i neovisnim prolazom modela te je sudjelovao u testu ponašanja.
- **Faza 2 je pokrenuta** pažljivo, na podijeljenoj bazi znanja prvog repozitorija i na jednoj datoteci teme drugog projekta.
- **Procjena uštede je projekcija prošlog rada,** ne mjerenje rada učinjenog s novim rasporedom.
- **Ocjenjivač je i sam model.**
- **Bilanca optimizatora kalibrirana je na dva projekta** i šačici izvođenja. Nakon podjele odjeljak provjere „Čitanja datoteka tema” mjeri stvarna čitanja.
- **Sljedeće:** stvarne radne sesije s novim rasporedom, mjerene iz lokalnih zapisa.

### Kamo idu podaci

- **Sve radi na tvojem računalu,** preko tvojeg vlastitog Claude Codea. Pozivi modelu su oni koje Claude Code upućuje za tebe; mod ne šalje ništa nikamo drugamo.
- **Procjena uštede** samo čita Claude Codeove lokalne zapise projekta i ne upućuje poziv modelu.
- **Sigurnosne kopije, popisi, izvješća, procjene i rezultati ispita** ostaju u projektu (`AI/.kb/`).
- **Postupak ne radi ni commit ni push.**
- **Isto vrijedi za skillove moda** (vidi [PRIVACY.md](../PRIVACY.md)).

## Tokenska dijeta

### Problem

Svaki zahtjev nosi alate sesije, ne samo razgovor: opise ugrađenih alata, redak za svaki alat koji se može učitati na zahtjev (alati većine MCP poslužitelja), upute MCP poslužitelja, popis skillova, vlastite agente. Predmemorija prompta to čini jeftinim nakon prvog zahtjeva, ne besplatnim: čita se iz predmemorije pri svakom zahtjevu, ponovno se upisuje kad god krene sesija ili agent ili istekne predmemorija, a svaki podagent nosi vlastitu kopiju. U pojedinom projektu velik dio toga nikad se ne koristi.

### Što smo najprije izmjerili

Claude Codeovi lokalni zapisi bilježe, uz razgovor, i oblik svakog zahtjeva: njegove sistemske blokove, njegov puni popis alata i popise koje prilaže. Tako se što projekt nosi i što koristi može izmjeriti besplatno, bez zahtjeva prema API-ju.

U repozitoriju koji smo mjerili (30 interaktivnih sesija tijekom deset dana, oko 12 900 zahtjeva) najnoviji je zahtjev nosio:

| Što svaki zahtjev nosi | Veličina | Nikad korišteno u tim sesijama |
|---|---|---|
| Sheme alata (21) | ~24.2k tokena | 4 ugrađena alata, ~3.6k tokena |
| Popis alata koji se učitavaju na zahtjev (366 naziva) | ~3.9k tokena | 15 cijelih MCP poslužitelja, oko 110 alata, ~1.2k tokena |
| Upute MCP poslužitelja (5) | ~2.2k tokena | sve |
| Popis skillova (47) | ~6.1k tokena | 42 od njih |
| Popis vlastitih agenata (7) | ~1.1k tokena | većina |

Oko 4.8k tokena po zahtjevu moglo se sigurno izostaviti (neiskorišteni ugrađeni alati i retci neiskorištenih poslužitelja), oko 7k s uputama poslužitelja. Uz oko 9 000 zahtjeva tjedno i cijenu čitanja iz predmemorije korištenog modela to je otprilike $9–13 tjedno, plus upis u predmemoriju po sesiji. To je donja granica: podagenti nose iste alate.

Isti zapisi pokazuju koliko se često agent zaglavio: kroz 142 interaktivne sesije u 24 projekta na istom računalu ponovno izvođenje našeg pravila petlje podiglo je **0.28 prozora „čini se da je zapeo” na 10 sesija**. Od njih četiri, tri su bila stvarna (isti MCP istek vremena četiri ili pet puta), jedan granični slučaj. I našlo je gotovo nijednu činjenicu o okruženju vrijednu učenja (program koji nedostaje i oblik koji radi): nijedna nije potvrđena u tri sesije. Uzorak je rad jedne pažljive osobe, uglavnom na velikom modelu; drugi mogu vidjeti više od oboje.

Zato smo, prije gradnje, odredili brojeve odluke: znak petlje dobio bi zvuk i obavijest samo iznad jednog zapetog prozora na 10 sesija, a činjenice o okruženju gradile bi se samo ako se pojave u trećini projekata s pet ili više sesija. Nijedno se nije dogodilo: izgrađen je samo brojač znaka petlje, a činjenice čekaju.

### Što izostavljanje alata čini predmemoriji

Provjerili smo izvođenjima bez sučelja na malom modelu, ukupno oko $0.04:

- **Mod može izvaditi alat iz sesije** (njegov hook `tool.list`): sljedeći zahtjev nosi 3 sheme manje ili, za MCP poslužitelj, retke njegovih alata na popisu na zahtjev (92 naziva umjesto 111). Upute poslužitelja ostaju: mogu se samo mjeriti.
- **Razgovor koji je u tijeku zadržava alate koje je već prijavio** do sljedećeg sažimanja, a njegova predmemorija ostaje. Alati koji su samo navedeni napuštaju popis u sljedećem krugu, uz kratku napomenu dodanu razgovoru, ne prepisivanje.
- **Ni nastavljeni razgovor ne prepisuje svoju predmemoriju.**
- **Jedan redak popisa na zahtjev košta 10–11 tokena** (40–45 znakova).

Zato se alati izostavljaju samo pritiskom, a stranica kaže da se promjena primjenjuje od sljedeće sesije ili sažimanja.

### Kad se alat predlaže

Alat se predlaže samo kad je od njegove zadnje uporabe prošlo barem 10 interaktivnih sesija tijekom barem 14 dana bez njega; rijedak alat koji je skupo nemati traži trostruko toliko. Radna površina, tvoji vlastiti alati i web nikad se ne predlažu.

**Pouka iz gradnje:** mjerenje čuva 30 najnovijih sesija, a zauzet projekt napuni 30 sesija za otprilike tjedan dana (deset dana u našem repozitoriju, osam u drugom). Pa se „14 dana” nikad ne bi mogao ispuniti i ništa se nikad ne bi predložilo. Cijela povijest prevelika je da bi se čitala iznova i iznova (nekoliko stotina megabajta do nekoliko gigabajta zapisa po projektu). Ispravak umjesto toga čuva mali zapisnik: svaku pročitanu sesiju po njezinu danu i zadnji dan uporabe svakog alata, 60 dana. Puni ga isto inkrementalno čitanje, a dopušta da dokaz obuhvati više dana od prozora. Na svježoj instalaciji prvi prijedlog stiže kad se skupe dva tjedna povijesti.

**Što smo vidjeli uživo:**

- Mjerenje je pročitalo 362 MB zapisa za otprilike dvije sekunde; sljedeće čitanje, bez ičeg novog, bilo je trenutačno.
- Izostavljeni alat nestao je s popisa alata nove sesije: zapisnik motora rekao je `6 removed`, a broj MCP alata u raščlambi konteksta pao je za pet alata izostavljenog poslužitelja.
- Prekidač djeluje odmah: s izostavljenim alatima pokretanje ili ponovno učitavanje moda ponovno traži od motora alate sesije; broj je išao naprijed-natrag između dva broja dok se prekidač okretao.
- Dva ponašanja motora oblikovala su kod: motor traži popis alata najviše jednom u krugu, pa se alat vraćen odmah nakon izostavljanja vraća tek u sljedećem krugu; a vlastito čitanje popisa alata moda preskače hook samog moda, pa mjerenje izostavlja ono što je izostavljeno iz vlastitog zapisa.

### Dokazi za pravila baze znanja

Učenje baze znanja sada može pravilu o naredbi ili okruženju dati detektor: uzorke na naredbama ljuske i njihovu izlazu za kad je pravilo važno, kad je održalo i kad nije. Skripta učenja uzima detektor samo ondje gdje je održao u najmanje dvije sesije projekta, a provjera svaki broji u 30 najnovijih interaktivnih sesija (vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md#dokazi-za-pravila)).

Plaćena validacija na malom projektu sa zamkom ($0.76 ukupno, studeni 2026.): dvije sesije na malom modelu pokrenule su testove naredbom koja ondje ne uspijeva i našle oblik koji radi; učenje, na velikom modelu, napisalo je unos s dokazom i detektorom, a skripta ga je uzela na četiri sesije. Prva formulacija skilla činila je detektorov uzorak „opovrgnuto” upravo greškom koja je naučila pravilo, što ga potvrđuje; formulacija je ispravljena, a ponovno izvođenje dalo je ispravan detektor. Kad sesije nisu naišle na zamku, učenje nije napisalo ništa, kako kaže njegovo mjerilo.

### Što ne radi

Ne poziva model, ne mijenja ništa bez pritiska, nikad ne dira alate razgovora koji je u tijeku, ne piše datoteku za njih i nikad ne zaustavlja agenta. Što čita i čuva nalazi se u [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Sažimanje na pragu

### Problem

Svaki zahtjev čita cijeli razgovor iz predmemorije prompta. Po tokenu je to jeftino, ali se plaća iznova pri svakom zahtjevu, pa dugačak razgovor košta više sa svakim krugom. Sažimanje zamjenjuje razgovor sažetkom, a svaki zahtjev nakon njega nosi manje. Claude Code sam sažima samo blizu granice prozora (na 93–97% u našim zapisima) ili nakon otprilike sat vremena neaktivnosti. Na prozoru od 1M razgovor može nositi nekoliko stotina tisuća tokena dugo prije toga.

I sažimanje ima svoju cijenu: poziv za sažetak, novu osnovu upisanu u predmemoriju, čekanje (83 sekunde u medijanu) i pojedinosti koje se gube, pa će Claude možda ponovno čitati datoteke. Pitanje je bilo isplati li se ranije sažimanje i od koje točke.

### Što smo najprije izmjerili

Claude Codeovi lokalni zapisi bilježe potrošnju svakog zahtjeva i svako sažimanje s tokenima prije i poslije njega. Pravilo se tako moglo besplatno ponovno izvesti, prije nego što smo išta izgradili:

- **Ponovno izvođenje:** svaki glavni razgovor, zahtjev po zahtjev, s pravilom provjerenim na kraju svakog kruga. Vlastita sažimanja Claude Codea ostaju gdje su bila, kao stvarna resetiranja.
- **Cijena umetnutog sažimanja:** čitanje konteksta po cijeni čitanja iz predmemorije, sažetak veličine medijana stvarnih sažimanja (25k tokena) po cijeni izlaza i upis nove osnove u predmemoriju.
- **Osnova**, ono što zahtjev nosi odmah nakon sažimanja (uglavnom alati i upute): medijan osnova viđenih nakon stvarnih sažimanja, najmanje najmanji zahtjev sesije plus sažetak. To je oprezan izbor; kad smo brojili samo ovo drugo, rezultat se promijenio za manje od jednog postotnog boda.
- **Ušteda:** nijedan kasniji zahtjev ne plaća tokene koje je sažimanje uklonilo, po cijeni koju je za njih stvarno platio (čitanje iz predmemorije, upis u predmemoriju ili ulaz), a jednako i pozivi advisora, do njihova vlastitog ulaza.

**Repozitorij koji smo mjerili** (60 dana: 29 glavnih razgovora, 6 362 zahtjeva, $961 po cijenama API s advisorom; 26 stvarnih sažimanja):

| Prag | Nova sažimanja | Njihova cijena | Ušteda (zahtjevi + advisor) | **Neto** | Udio troška | Dodano čekanje |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Svi projekti na istom računalu** (131 glavni razgovor, od toga 80 na prozoru od 1M, 78 778 zahtjeva, $11 811 po cijenama API; 252 stvarna sažimanja, od toga 231 vlastito sažimanje Claude Codea), uz zaštitu od 200k tokena:

| Prag | Nova sažimanja | **Neto** | Udio troška | Dodano čekanje |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Broj za odluku odredili smo prije ponovnog izvođenja: značajka bi se izgradila samo ako bi prag između 30% i 60% uštedio više od 10% troška glavnih razgovora. Svi su uštedjeli. Ispod 40% ušteda jedva raste, dok sažimanja i čekanje rastu; 50% ostaje zadana vrijednost.

**Što ponovno izvođenje ne vidi:** datoteke ponovno pročitane nakon sažimanja, izgubljene pojedinosti i kvalitetu odgovora. Ni čekanja na podagente na poslu, koja samo smanjuju broj sažimanja. Brojke su dakle gornja granica za novac i ne govore ništa o kvaliteti. Zato je panel najprije izašao sa savjetom kao zadanim (0.2.0); od 0.2.1 prema zadanim vrijednostima sažima sam, a jedan prekidač vraća savjet.

### Pravilo

- **Prag:** udio kontekstnog prozora, prema zadanim vrijednostima 50%, od 20% do 90% u koracima od 5 ili isključeno.
- **Zaštita:** kontekst mora i narasti 200k tokena iznad zadnje osnove. Osnova je u ponovnom izvođenju bila 67–139k tokena, 7–14% prozora od 1M, ali 35–70% prozora od 200k, pa bi bez zaštite nizak prag sažimao prozor od 200k nakon svakog kruga. Uz nju prozor od 200k gotovo nikad ne ispunjava uvjet, a ondje je dovoljno vlastito sažimanje Claude Codea. Na prozoru od 1M zaštita iznad 30% rijetko ima utjecaja.
- **Nikad iznad 90%:** ondje prednost ima vlastito sažimanje Claude Codea.
- **Samo na kraju kruga, izmjereno:** ne dok radi podagent ili pokretanje workflowa (njegov bi rezultat stigao u razgovor koji je već sažet), ne dok sažimanje čeka ili se izvodi i ne unutar 10 minuta od zadnjeg.
- **Prema zadanim vrijednostima samostalno (od 0.2.1):** mod sam pokreće `/compact`, bez zvuka i toasta. Uz isključen automatski prekidač savjet: `▾` u zaglavlju pulsira, stranica konteksta kaže koliko sažimanje sada štedi po zahtjevu (tokeni iznad osnove po cijeni čitanja iz predmemorije), a zvuk i toast stižu jednom po ciklusu.
- **Dva profila:** globalne postavke ili vlastite postavke sesije, koje od 0.2.1 vrijede prema zadanim vrijednostima. Sesija na svojem početku čuva kopiju jednih i drugih, pa promjena učinjena u drugoj sesiji stiže samo do novih sesija, a `/resume` nastavlja s onim što je sesija imala.

### Što je pokazala provjera uživo

Provjera uživo na prozoru od 1M stajala je ukupno oko $4.70, najviše za punjenje konteksta:

- **Nova sesija** počela je na 77.8k tokena (8%), pa joj je osnova bila 77.8k i nijedan savjet nije mogao stići ispod otprilike 28% (osnova + 200k), bez obzira na prag.
- **Punjenje konteksta** čitanjem triju velikih izvornih datoteka dovelo ga je do 452k tokena za $3.42. Procijenili smo oko 220k tokena i $2–2.50: čitač datoteka numerira svaki redak, a tekst datoteka s prijevodima gust je u tokenima, pa je izašlo 374k.
- **Savjet** je stigao na kraju sljedećeg kruga, na 45% uz prag od 40%: toast da sažimanje štedi oko $0.07 po zahtjevu (374k tokena iznad osnove po $0.20 za milijun), zvuk, `▾` koji pulsira i žuti redak na stranici. Krug nakon njega nije ponovio ni toast ni zvuk.
- **Samostalno sažimanje** pokrenulo se na kraju sljedećeg kruga kad je prekidač bio uključen: 452 567 tokena dolje na 17 005 za 48 sekundi, za oko $0.41. Sljedeći je zahtjev izmjerio novu osnovu, 78.1k.

Četiri stvari koje nas je naučila, svaka ispravljena prije izdanja:

- **Mod odlučuje samo na kraju kruga**, gdje stiže svježe mjerenje, a Claude je neaktivan. Uključivanje automatskog načina nije činilo ništa dok sljedeći odgovor nije završio, što je izgledalo kao greška. Redak `Sljedeće` na stranici sada kaže što dolazi kad je kontekst prešao točku (`na kraju kruga: sažimanje`, `na kraju kruga: savjet` ili `dosegnuto` kad je savjet stigao), a ne samo gdje je točka.
- **Između sažimanja i sljedećeg zahtjeva** osnove još nema. Stranica je pisala `još nijedno`, što se čitalo kao greška; sada piše `mjeri se pri sljedećem zahtjevu`.
- **`~` konteksta** (procjena, dok je zahtjev ne izmjeri) izgubio se kad se redak konteksta preselio na stranicu, pa je stranica prikazivala procjenu kao mjerenje; vraćen je.
- **Zvuk savjeta** slijedio je globalnu postavku umjesto profila koji vrijedi, pa ga vlastiti profil sesije nije mogao utišati; sada slijedi profil, kao što je to činio toast.

### Što ne radi

Ne čita nijednu datoteku i ne upućuje nijedan mrežni poziv. Bez automatskog prekidača ne pokreće ništa: sažimanje potvrđuješ ti. S njim pokreće `/compact` kao da je upisan, samo na kraju kruga i nikad dok neki agent radi.

## Naputci za delegiranje: model i effort za podzadatke

> **Istraživanje, zaključeno.** Ništa nije izgrađeno. Tri koraka plana u nastavku su izvedena: test nositelja ([Što je pokazao test nositelja](#što-je-pokazao-test-nositelja)), ljestvica modela i efforta ([Što je pokazala ljestvica](#što-je-pokazala-ljestvica)) i A/B test na realističnim zadacima ([Što je pokazao A/B test](#što-je-pokazao-ab-test)). A/B test nije našao uštedu, pa se posljednji korak ne izvodi.

### Zamisao

Kad se zahtjev može podijeliti, model bi dijelove mogao prepustiti podagentima i svakom dati model i razinu efforta koji mu odgovaraju. Pretraživanje datoteka ili baze podataka ne treba najsposobniji model na njegovu najvišem effortu.

Naputak bi do modela stigao na jedan od tri načina (vidi dolje):
- sa zahtjevom, kao kratka napomena koju mod dodaje;
- u uputama projekta;
- ili ga mod primjenjuje sam, prema vrsti agenta.

To je vitka suprotnost načinu „sve paralelno”:
- primjenjuje se samo kad podjela ima smisla;
- koristi malo agenata;
- svaki agent dobiva najjeftiniju postavku koja još dobro obavlja njegov dio.

### Kamo ide novac

Brojke dolaze iz lokalnih Claude Code zapisa ovog repozitorija, po cijenama API-ja, prije ikakve promjene:
- **Oko 80% troška bio je glavni razgovor,** a oko 20% podagenti.
- **Više od polovice ukupnog troška bilo je ponovno čitanje konteksta iz predmemorije prompta.** Upis u predmemoriju bio je oko četvrtina. Sav izlaz, uključujući razmišljanje, bio je oko petina.
- **Razmišljanje podagenata bilo je oko 4% troška.**
- **Model nikad sam nije odabrao model ni effort za podagenta.** Svaki je podagent naslijedio glavni model i effort sesije.

Što to znači za moguće dobitke:
- **Snižavanje efforta podagenata samo po sebi ima nisku gornju granicu.** Višu ima samo ako smanji i krugove i čitanje, a to još ne znamo.
- **Jeftiniji model za podagente pretraživanja i istraživanja ima višu gornju granicu.** Tokeni malog modela koštaju djelić tokena velikog.
- **Delegiranje koje drži glavni kontekst malim cilja na najveći blok,** ali to je hipoteza, ne nalaz. Delegiranje također nešto košta: svaki podagent počinje hladno, sa sistemskim promptom i uputama projekta.

### Tri načina za prijenos naputka

1. **Redak u datoteci s uputama projekta.**
   - Claude Codeove upute za alat dopuštaju modelu da postavi effort podagenta samo kad to zatraže korisnik, upute projekta ili skill, pa je ovo prihvaćen izvor.
   - Vide ga i drugi alati koji čitaju `AGENTS.md`.
2. **Kratka napomena koju mod prilaže promptu koji je osoba upisala.** Nikad se ne prilaže vlastitim porukama motora i ostaje u razgovoru, pa se mjeri i njezin vlastiti trošak.
3. **Usmjeravanje samog moda, prema vrsti agenta, bez prompta:** na primjer, agenti pretraživanja na manjem modelu. Ne ovisi o prosudbi modela.

Workflow se pokreće samo kad ga korisnik zatraži vlastitim riječima. Naputak može najviše navesti model da ga ponudi.

### Što ćemo mjeriti

**Hipoteze:**
- Zadaci pretraživanja na manjem modelu ili nižem effortu odgovaraju se jednako točno, uz mnogo niži ukupni trošak.
- Tri nositelja razlikuju se po tome koliko često model postavlja model ili effort gdje treba i ostavlja ih gdje ne treba.
- S naputkom model delegira zadatke pogodne za podjelu, a ne ostale, bez povećanja ukupnog troška.
- Delegiranje čini da glavni kontekst raste sporije.
- Kvaliteta ne pada.

**Koraci:**
1. **Test nositelja** (gotovo, vidi dolje): postavlja li model model ili effort, sa svakim nositeljem? Ovaj korak ne treba ocjenjivanje.
   - Uspoređuje i naputak uz svaki prompt s naputkom jednom po sesiji.
   - Provjerava je li unaprijed dano dopuštenje u panelu dovoljno za pokretanje workflowa.
2. **Učinak sažimanja** (odbačeno nakon koraka 1): slijedi li model još naputak nakon sažimanja razgovora? Ako ne, mod bi mogao ponoviti naputak nakon sažimanja.
3. **Ljestvica modela i efforta** (gotovo, vidi dolje):
   - nekoliko modela i razina efforta naspram polazne točke na zadacima pretraživanja;
   - effort glavnog razgovora na jednostavnim zadacima.
4. **A/B test na realističnim zadacima** (gotovo, vidi dolje): pogodnima i nepogodnima za podjelu, s naputkom i bez njega.
5. **Stvaran rad** s uključenom postavkom (odbačeno nakon koraka 4: postavke nema).

**Pravila za svaki korak:**
- Računa se ukupni trošak po zadatku (uključujući krugove i čitanje), ne samo tokeni razmišljanja.
- Točnost se ocjenjuje slijepo, a svaki slučaj izvodi se dvaput.
- Svaki korak ima pravilo zaustavljanja, a njegov se proračun odobrava prije izvođenja.
- Testovi se izvode u kopiji u sandboxu bez udaljenog repozitorija i bez MCP poslužitelja.

Ništa se ne isporučuje ako mjerenja ne pokažu dobitak bez gubitka kvalitete. Ako se isporuči, to je postavka, prema zadanom isključena. Prikaz troška po modelu nije dio toga.

### Što je pokazao test nositelja

**Kako je tekao.**
- U kopiji ovog repozitorija bez udaljenog repozitorija i bez MCP poslužitelja, preko naredbenog retka Claude Codea (`claude -p`), na najvećem modelu na njegovoj visokoj postavci efforta, s alatima samo za čitanje.
- Naputak je bio jedan kratak odlomak: neovisna pretraživanja kroz više datoteka podijeli podagentima; običnu pretragu i čitanje prepusti malom modelu na niskom effortu; prosuđivanje ili mijenjanje koda srednjem modelu na srednjem effortu; veliki model za teško zaključivanje; zadatak koji se ne dijeli obavi sam.
- Četiri postavke:
  - bez naputka;
  - naputak kao redak u datoteci s uputama projekta;
  - naputak priložen svakom promptu koji je osoba upisala;
  - naputak priložen jednom po sesiji.
- Dvije vrste zadataka:
  - mali, u sesijama od šest prompta: tri pretraživanja kroz datoteke, tri pitanja o jednoj datoteci;
  - tri velika zadatka koji se dobro dijele po datotekama, svaki u vlastitoj sesiji, s naputkom i bez njega, dvaput. Bili su to popis svake izvezene funkcije u izvornoj mapi, mapiranje što svaka testna datoteka pokriva i provjera 21 datoteke prijevoda zbog nedostajućih ključeva.
- Unaprijed dano dopuštenje za pokretanje workflowa isprobano je na zadatku prijevoda.
- **34 poziva, $12.73 po cijenama API-ja.**

| Postavka | Pozivi | Pozivi koji su delegirali | Podagenti | Postavljen model i effort | Trošak |
|---|---|---|---|---|---|
| mali zadaci, sve četiri postavke | 20 | 0 | 0 | – | $4.00 |
| veliki zadaci, bez naputka | 6 | 0 | 0 | – | $3.39 |
| veliki zadaci, naputak uz svaki prompt | 6 | 2 | 9 | 9 od 9 | $3.15 |
| zadatak prijevoda, workflow unaprijed dopušten | 2 | 2 | 2 | 2 od 2 | $2.20 |

**Što smo našli.**
- **Kad je model delegirao, uvijek je slijedio naputak.** Svih 11 podagenata pokrenuto je s malim modelom i niskim effortom, kako je naputak rekao. U ranijim zapisima nijedan od 346 poziva podagenata nije postavio model ni effort.
- **Rijetko je delegirao.**
  - Na malim zadacima nikad. To je opravdana odluka: nekoliko pretraživanja ih je riješilo.
  - Na velikim zadacima delegirao je 2 puta od 6, i ne na istom zadatku: prvo je izvođenje podijelilo popis funkcija, drugo provjeru prijevoda.
- **Delegiranje je ovdje koštalo više, ne manje.** Dva delegirana poziva bila su 4% i 22% skuplja od istog zadatka bez naputka (prosjek dvaju izvođenja) i sporija.
  - Jedan ugrađeni agent pretraživanja već radi na malom modelu, pa njegovo postavljanje nije ništa promijenilo.
  - Svaki podagent počinje hladno, a to je koštalo više nego što je ušteđeno manjim glavnim kontekstom.
- **Učinak naputka na trošak bio je unutar šuma.**
  - Prvo izvođenje velikih zadataka bilo je 27% jeftinije s naputkom, a ponovljeno 17% skuplje; oba zajedno, 7% jeftinije.
  - Ista postavka varirala je 25–40% između dva izvođenja.
- **Workflow dopušten unaprijed nikad nije pokrenut.** Model je umjesto toga pokrenuo jednog podagenta. Zato zadano ostaje ponuda: model može predložiti workflow, a osoba ga pokreće.
- **Odgovori su se podudarali** u svakom paru. Točnost u ovom koraku nije ocjenjivana.

**Što to znači.**
- Naputak doista prenosi model i effort podagentima, što prije nije činilo ništa.
- Na zadacima koji stanu u jedan prompt nije snizio trošak. Manji glavni kontekst može se isplatiti samo u dugoj sesiji.
- To je pitanje za A/B test na realističnim zadacima (korak 4). Korak sažimanja (korak 2) je odbačen: uz tako rijetko delegiranje naputak koji blijedi ne bi se mogao izmjeriti.

**Pogreške.**
- **Brojanje troška.** Naš testni izvršitelj najprije je brojao trošak svakog nastavljenog poziva kako je prijavljen. Ta brojka je tekući zbroj sesije, pa se proračun činio potrošenim kod $4 i izvršitelj je rano stao. Jedna postavka izvela je samo dva od svojih šest malih prompta. Ispravljeno: svaki poziv sada broji razliku.
- **Rani zaključak.** Prvih 27% pročitali smo kao trend; ponovljeno izvođenje pokazalo je da je šum.

### Što je pokazala ljestvica

**Kako je tekla.**
- U istoj kopiji u sandboxu, svako pitanje u svježoj sesiji bez sučelja s alatima samo za čitanje, na zadanom modelu i effortu (`--model`, `--effort`). Modeli: Claude Haiku 5.5 (mali), Sonnet 5.5 (srednji) i Opus 5.5 (veliki).
- 20 pitanja pretraživanja o ovom repozitoriju (gdje je funkcija, koja je vrijednost, što popis sadrži), svako s ključem odgovora provjerenim naspram koda.
- 10 jednostavnih zadataka glavnog razgovora (vrijednost funkcije za ulaz, sažetak datoteke, mali regularni izraz ili funkcija).
- Svako pitanje dvaput na svakoj postavci; odgovori ocijenjeni slijepo, svi odgovori jednog pitanja promiješani zajedno.
- **360 izvođenja i 32 ocjenjivanja, oko $12.40.**

| Pitanja pretraživanja | Rezultat | Trošak po izvođenju | Vrijeme |
|---|---|---|---|
| Mali model, nizak effort | 0.90 | $0.002 | 6 s |
| **Mali model, srednji effort** | **0.95** | **$0.002** | 6 s |
| Srednji model, nizak effort | 0.95 | $0.024 | 6 s |
| Srednji model, srednji effort | 0.95 | $0.015 | 6 s |
| Veliki model, nizak effort | 1.00 | $0.051 | 8 s |
| Veliki model, srednji effort | 1.00 | $0.043 | 10 s |
| Veliki model, vrlo visok effort (polazna točka) | 1.00 | $0.053 | 12 s |

Na jednostavnim zadacima glavnog razgovora veliki je model postigao 1.00 na niskom, srednjem i visokom effortu, a 0.95 na vrlo visokom, gdje je napravio jednu pravu pogrešku. Srednji je bio najjeftiniji, 27% ispod vrlo visokog.

**Što smo našli.**
- **Naš prag je najjeftinija postavka unutar 0.05 od polazne točke.** Za pretraživanje to je mali model na srednjem effortu: 97% jeftiniji i dvaput brži.
- **Kad je mali model pogriješio, pogriješio je sa sigurnošću.** Upitan neizravnim pitanjem (gdje panel pokreće naredbu kao da je upisana), dvaput je odgovorio da to nikad ne radi. Promašaji srednjeg modela bili su praznine, ne pogreške: funkcija koja nedostaje, pogrešan broj. Gdje sigurna pogreška košta mnogo, srednji je model sigurniji izbor, i dalje 55–73% jeftiniji.
- **Effort nije napravio razliku velikom modelu na pretraživanju.** Nizak i srednji bili su točni kao vrlo visok, uz manje krugova i vremena. Razlike u trošku među njima (4–18%) su unutar šuma: koja god postavka krene prva, plaća upis prompta u predmemoriju.
- **Na jednostavnim zadacima glavnog razgovora vrlo visok effort nije pomogao.**

**Što to znači.** Jeftiniji model za podagente pretraživanja i niži effort zadržali su kvalitetu na ovim pitanjima. To je razlog za sljedeći korak, A/B test na realističnim zadacima. Ako i on drži, opcija usmjeravanja moda krenula bi od ovih postavki. Bila bi prema zadanom isključena, kao sve ovdje. A/B test nije našao uštedu: model gotovo nikad nije delegirao ([Što je pokazao A/B test](#što-je-pokazao-ab-test)).

**Pogreške.**
- **Dva ključa odgovora bila su prestroga.** Kažnjavala su temeljitije odgovore: jedan je imenovao drugu funkciju koja s pravom sudjeluje u odluci, drugi je naveo i zadanu vrijednost zadržanu u kodu. U prvom ocjenjivanju to je polaznu točku stavilo na 0.93, ispod srednjeg modela. Oba smo ključa ponovno provjerili naspram koda, ispravili ih (stari su sačuvani) i ponovno ocijenili ta dva pitanja za oko $0.20. Ključ ne bi smio isključivati drugi točan odgovor; „pogrešno ako” treba imenovati samo pravu pogrešku.

**Ograničenja.** Jedan mali repozitorij, kratka pitanja, dva izvođenja po postavci. Trošak pokretanja podagenta nije u ovim brojkama; izmjerio ga je test nositelja.

### Što je pokazao A/B test

**Kako je tekao.**
- Svaka sesija u svježoj kopiji ovog repozitorija s njegovom bazom znanja, bez udaljenog repozitorija i bez MCP poslužitelja, preko `claude -p`, na velikom modelu na vrlo visokom effortu: na postavci koju bi ovaj rad trebao učiniti jeftinijom. Alati: čitanje, pisanje, ljuska za testove i podagenti; bez workflowa.
- Tri varijante:
  - **bez naputka i bez usmjeravanja** (polazna točka);
  - **naputak uz svaki prompt koji je osoba upisala,** s postavkama ljestvice: pretraživanje i čitanje na malom modelu na srednjem effortu; prosuđivanje ili čitanje koda, gdje sigurna pogreška mnogo košta, na srednjem modelu na srednjem effortu; zadatak koji se ne dijeli ostaje u glavnom razgovoru;
  - **usmjeravanje moda, bez naputka:** ako model sam pokrene podagenta, testni mod postavlja mu model i effort prema njegovoj vrsti (agenti pretraživanja: mali model, agenti opće namjene: srednji model, oba na srednjem effortu); ostali agenti ih nasljeđuju.
- 10 zadataka, svaki sesija od dva ili tri prompta, oblikovanih prema stvarnim zahtjevima ovog repozitorija:
  - 5 koji se dobro dijele, pregledi kroz kod: gdje mod pokreće naredbu ili proces i što se događa kad neki ne uspije; pravila 24 jezika; što pišu alati baze znanja; što pokrivaju testovi; boje i pokret. Njihovi odgovori ocijenjeni su slijepo naspram ključeva odgovora.
  - 5 koji mijenjaju jednu stvar: premjesti odjeljak README-a, promijeni englesku oznaku, interval tajmera, dodaj test, promijeni mađarsku oznaku. Nakon svake sesije skripta je provjerila izmjenu, provjeru tipova i svaki test.
- Svaki zadatak dvaput u svakoj varijanti: **60 sesija.** Varijante su se izmjenjivale, pa predmemorija prompta nije pogodovala nijednoj. Svih šest odgovora na jedno pitanje ocijenjeno je zajedno, promiješano i označeno slovom: 17 pitanja imalo je ključ.
- **$44.88 za sesije i oko $2.67 za ocjenjivanje, ukupno oko $47.60,** uz čvrstu gornju granicu od $80.

| Varijanta | Trošak | Po sesiji | Naspram polazne točke | Jeftiniji zadaci | Rezultat | Podagenti | Glavni kontekst na vrhuncu |
|---|---|---|---|---|---|---|---|
| Bez naputka, bez usmjeravanja | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Naputak uz svaki prompt | $15.14 | $0.76 | 4% skuplje | 5 od 10 | 0.97 | 1 | 59k |
| Usmjeravanje moda | $15.20 | $0.76 | 5% skuplje | 4 od 10 | 0.97 | 0 | 59k |

Rezultat zbraja slijepe ocjene i strojne provjere; 1.00 znači da je sve točno.

**Što smo našli.**
- **Model je delegirao jednom u 60 sesija.** S naputkom, na trećem promptu pregleda boja i pokreta, pokrenuo je jednog podagenta na srednjem modelu na srednjem effortu, kako je naputak rekao, za $0.18. Bez naputka nikad nije delegirao, pa usmjeravanje nije imalo što usmjeriti.
- **Nijedna varijanta nije bila jeftinija.** Obje su koštale 4–5% više od polazne točke, a svaka je bila jeftinija na samo 4 ili 5 od 10 zadataka. Od zadatka do zadatka razlika se kretala od 23% jeftinije do 33% skuplje, u oba smjera u obje varijante. To je raspon između dva izvođenja koji je vidio test nositelja (25–40%), a ne učinak varijante.
- **Kvaliteta je održana.** Svaka strojna provjera prošla je u svih 60 sesija. Slijepe ocjene razlikovale su se između varijanti za jedan ili dva nepotpuna odgovora, što je unutar vlastite nedosljednosti ocjenjivača (vidi Pogreške).
- **Glavni kontekst ostao je malen,** 58–59k tokena na vrhuncu u svakoj varijanti. Drži li delegiranje kontekst duge sesije manjim, nije se moglo vidjeti: nije bilo ni velikog konteksta ni delegiranja.

**Što to znači.**
- Prema našem pravilu zaustavljanja (barem 10% jeftinije ukupno i na barem 6 od 10 zadataka, rezultat najviše 0.05 niži, nijedna strojna provjera ne padne) ne pobjeđuje ni naputak ni usmjeravanje. **Ništa nije izgrađeno,** a korak 5, stvaran rad s uključenom postavkom, ne izvodi se: nema postavke koja bi se uključila.
- Na ovoj vrsti posla veliki je model odlučio raditi u vlastitom kontekstu, a odgovori pokazuju da je bio u pravu. Ušteda kroz delegiranje traži delegiranje, a kratak naputak ga nije potaknuo.
- Nalaz ljestvice vrijedi za svakoga tko delegira namjerno: podagenti pretraživanja na malom modelu na srednjem effortu odgovarali su gotovo jednako dobro za djelić troška.

**Pogreške.**
- **Format ocjenjivača.** Četiri od 17 poziva ocjenjivanja nisu dala upotrebljivu ocjenu: ocjenjivač je odgovorio običnim tekstom umjesto tražene strukture i označio odgovore s „Answer A” umjesto „A”. Naš izvršitelj nije pročitao ni jedno ni drugo, pa se prvo izvješće oslanjalo na 13 pitanja. Izvršitelj sada prihvaća oboje, a ta smo četiri ponovno ocijenili; uzaludni pozivi koštali su oko $1.
- **Dosljednost ocjenjivača.** Dva odgovora na isto pitanje, jedan iz polazne točke i jedan s naputkom, napravila su isti propust: rekla su da ništa ne piše u `.gitignore`, a postavljanje baze znanja dodaje mu redak. Konačno ocjenjivanje jedan je označilo kao nepotpun, a drugi prihvatilo; raniji pokušaj, koji smo odbacili, jedan je od njih ocijenio kao pogrešan. Razlika od jednog ili dva odgovora između varijanti unutar je tog šuma.
- **Podjela između glavnog razgovora i podagenata.** Probno izvođenje pokazalo je da podagent koji radi u prvom planu ne upisuje uvijek vlastite poruke u zapis sesije, pa sam zapis može podcijeniti podagente. Ukupni iznos bio je točan. Izvršitelj sada čuva i trošak po modelu koji Claude Code prijavi na kraju.

**Ograničenja.** Jedan repozitorij, deset zadataka, po dva izvođenja, jedan model na jednom effortu. Sesije od dva ili tri prompta nisu duge; duga sesija ili veći zadaci možda delegiraju češće (u testu nositelja veliki su zadaci delegirali 2 puta od 6). Naputak je išao uz svaki prompt; naputak jednom po sesiji nije isproban, jer ni ovaj gotovo nije potaknuo delegiranje.

