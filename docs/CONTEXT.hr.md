# Kontekst

> **Novo u 0.2.0.** Stranica konteksta u panelu: kontekst razgovora na prvi pogled, sažimanje jednim pritiskom i, kad kontekst naraste do točke u kojoj se sažimanje isplati, samostalno sažimanje ili, uz prekidač, samo savjet. Čita ono što Claude Code javlja o sesiji. Od 0.2.1 njezin je automatski način prema zadanim vrijednostima uključen: pokreće `/compact`, poziv za sažetak koji troši tokene. Kad je isključen, stranica ne pokreće ništa što troši tokene, osim ako potvrdiš sažimanje.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: stranica konteksta, 1 minuta 4 sekunde"></a><br>Video duljine 1:04 s engleskom naracijom.</p>

Svaki zahtjev koji Claude Code pošalje nosi cijeli razgovor. Predmemorija prompta čini svaki token jeftinim, ali se razgovor iznova čita pri svakom zahtjevu, pa dugačak razgovor košta više sa svakim krugom. Sažimanje zamjenjuje razgovor sažetkom, a svaki zahtjev nakon njega nosi manje. Claude Code sam sažima samo blizu granice kontekstnog prozora ili nakon otprilike sat vremena neaktivnosti. Na prozoru od 1M to ostavlja dugo razdoblje u kojem svaki zahtjev plaća nekoliko stotina tisuća tokena.

Stranica konteksta pokazuje gdje razgovor stoji i kaže kad bi sažimanje uštedjelo više nego što košta. Kako smo ga procijenili na stvarnim zapisima nalazi se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#sažimanje-na-pragu).

## Sadržaj

- [Što sažimanje radi](#što-sažimanje-radi)
- [Prvi koraci](#prvi-koraci)
- [Kako radi](#kako-radi)
  - [Prag i osnova](#prag-i-osnova)
  - [Kad čeka](#kad-čeka)
  - [Savjet](#savjet)
  - [Samo](#samo)
- [Postavke](#postavke)
  - [Globalno ili ova sesija](#globalno-ili-ova-sesija)
- [Što dobivaš, i kada](#što-dobivaš-i-kada)
- [Stranica u panelu](#stranica-u-panelu)
- [Rizici](#rizici)
- [Što ne radi](#što-ne-radi)
- [Trošak i podaci](#trošak-i-podaci)

## Što sažimanje radi

- **Svaki zahtjev čita cijeli razgovor** iz predmemorije prompta. Na Claude Opus 5.5 čitanje iz predmemorije stoji $0.20 za milijun tokena, pa razgovor od 450k tokena stoji oko $0.09 po zahtjevu samo da bi se pročitao, prije ikakva posla.
- **`/compact` jednom šalje razgovor modelu i traži sažetak.** Razgovor se nastavlja od sažetka. U našoj provjeri uživo 452 567 tokena postalo je 17 005 za 48 sekundi, za oko $0.41.
- **Ono što zahtjev nosi odmah nakon njega jest osnova:** alati, upute i sažetak. U našim zapisima to je bilo 67–139k tokena.
- **Sažimanje ima svoju cijenu:** poziv za sažetak, novu osnovu upisanu u predmemoriju, čekanje (83 sekunde u medijanu naših zapisa) i pojedinosti koje se gube, pa će Claude možda ponovno čitati datoteke.
- **Claude Code sažima sam** blizu granice prozora (na 93–97% u našim zapisima) i nakon otprilike sat vremena neaktivnosti, neposredno prije nego što predmemorija istekne.

## Prvi koraci

U panelu pritisni `t`, zatim `Kontekst`. Ništa ne treba postavljati: prema zadanim vrijednostima panel sam sažima na 50%, s vlastitim postavkama ove sesije.

1. Prvi redak stranice, `Kontekst`, prikazuje udio i tokene. Pritisni ga da odmah sažmeš: panel traži potvrdu (`► sažmi sada`).
2. Na pragu panel pokreće `/compact` na kraju kruga; dnevnik to bilježi.
3. Ako želiš sam odlučivati, isključi `Samo`: umjesto toga stiže savjet (toast, padajuće zvono, `▾` u zaglavlju koji pulsira), a ti otvaraš stranicu i odlučuješ.

`▾` ispred udjela konteksta u zaglavlju otvara istu potvrdu iz stabla.

## Kako radi

### Prag i osnova

Na kraju svakog glavnog kruga panel čita kontekst koji je Claude Code izmjerio za taj krug i uspoređuje ga s točkom:

- **Točka** je veća od dviju vrijednosti: udio prozora koji zadaje prag (prema zadanim vrijednostima 50%) i zadnja osnova plus 200k tokena.
- **Nikad iznad 90%:** ondje prednost ima vlastito sažimanje Claude Codea, pa ga panel prepušta njemu.

Tri primjera, uz osnovu od 78k tokena:

| Prozor | Prag | Točka |
|---|---|---|
| 1M | 50% | 500k tokena (prag) |
| 1M | 20% | 278k tokena (osnova + 200k) |
| 200k | bilo koji | nema je: osnova + 200k leži iznad 90%, pa je dovoljno vlastito sažimanje Claude Codea |

**Osnova** je prvi izmjereni zahtjev nakon sažimanja. Dok se ne zabilježi nijedno sažimanje, to je prvo mjerenje sesije, najviše 100k tokena (nastavljena ili ponovno učitana sesija najprije mjeri cijeli razgovor). Između sažimanja i sljedećeg zahtjeva osnove još nema: stranica piše `mjeri se pri sljedećem zahtjevu`.

### Kad čeka

Panel odlučuje samo na kraju kruga, i samo kad vrijedi sve ovo:

- kontekst je izmjeren, a ne procjena `~` koju Claude Code daje prije odgovora;
- ne radi nijedan podagent ni pokretanje workflowa: njegov bi rezultat stigao u razgovor koji je već sažet;
- nijedno sažimanje ne čeka niti se izvodi;
- zadnje sažimanje bilo je prije najmanje 10 minuta.

Zato uključivanje `Samo` samo po sebi ništa ne pokreće: odlučuje kraj sljedećeg odgovora. Kad kontekst prijeđe točku, redak `Sljedeće` na stranici kaže što dolazi: `na kraju kruga: sažimanje`, `na kraju kruga: savjet` ili `dosegnuto` kad je savjet već stigao.

### Savjet

Uz isključen `Samo`, jednom po ciklusu, odnosno do sljedećeg sažimanja, panel kaže da se sažimanje isplati:

- **toast:** `Kontekst 52%: sažimanje sada štedi ~$0.08 po zahtjevu · ▾ u zaglavlju`;
- **padajuće zvono** (`Sažimanje` na stranici zvukova);
- **`▾` u zaglavlju** ispred udjela konteksta pulsira, sve do sažimanja;
- **stranica konteksta** prikazuje udio retka `Kontekst` žutom bojom s `▲`, a ispod njega `▲ isplati se sažeti: ~$0.08 manje po zahtjevu`; redak `Kontekst` na stranici optimizacija i `t` u retku tipki također prikazuju `▲`.

Ušteda su tokeni iznad osnove po cijeni čitanja iz predmemorije za taj model. To je procjena, prije onoga što sažimanje izgubi.

### Samo

Uz uključen `Samo` (zadano) panel na točki sam pokreće `/compact` na kraju kruga, kao da si ga upisao. Ne stižu ni toast ni zvuk; dnevnik to bilježi (`kontekst sažet (samo · 45%)`). Ako se naredba ne pokrene, toast kaže zašto.

## Postavke

Na stranici konteksta, ispod njegova stanja:

| Postavka | Zadano | |
|---|---|---|
| `Prag` | 50% | Udio prozora od kojeg se sažimanje isplati: od 20% do 90% u koracima od 5 ili isključeno. |
| `Samo` | uklj. | Na točki panel sam pokreće `/compact` na kraju kruga, umjesto savjeta. Košta jedan poziv za sažetak. |
| `Zvuk` | uklj. | Zvono savjeta, jednom po ciklusu. Uključuje ga i stranica zvukova (`Sažimanje`). |
| `Toast` | uklj. | Toast savjeta, jednom po ciklusu. |

Kad je prag isključen, ostale tri čekaju: zatamnjene su i zadržavaju svoje vrijednosti. Uz uključen `Samo` čekaju zvuk i toast. U `/config` postavke su `compactAt`, `compactAuto`, `soundCompact` i `compactToast`.

### Globalno ili ova sesija

Redak iznad njih, `Postavke  ○ Globalno  ● Ova sesija`, bira koje postavke vrijede za ovu sesiju:

- **Globalno:** gornje postavke, iste u svakoj sesiji, kako ih čuva `/config`. Promjena ovdje ide u `/config`.
- **Ova sesija:** vlastite postavke sesije, odvojene od `/config`. Vrijedi prema zadanim vrijednostima (od 0.2.1), pa promjena ovdje ostaje u ovoj sesiji.
- **Na početku sesije jedne i druge su jednake**, preuzete iz globalnih postavki kakve su u tom trenutku, pri čemu vrijede njezine vlastite, a sesija ih čuva u svojem zapisu: `/resume` nastavlja s njima. Promjena učinjena u drugoj sesiji stiže do novih sesija samo ako je ušla u globalne postavke.

## Što dobivaš, i kada

Ponovno izvođenje naših vlastitih lokalnih zapisa procijenilo je pravilo prije nego što je izgrađeno (metoda i tablice nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#sažimanje-na-pragu)):

- **Na 50%** uštedjelo je 15.2% troška glavnih razgovora u repozitoriju koji smo mjerili, uz 18 dodanih sažimanja i 24 minute čekanja tijekom 60 dana; u svim projektima na istom računalu, 17.5%.
- **Na 40%** uštedjelo je oko pet postotnih bodova više, ali uz otprilike upola više sažimanja i čekanja (28 sažimanja umjesto 18). Ispod 40% ušteda jedva raste.
- **Jedno se sažimanje u dugačkom razgovoru brzo isplati.** U našoj provjeri uživo zahtjev na 452k tokena stajao je oko $0.09 za čitanje, a zahtjev na novoj osnovi od 78k oko $0.016. Sažimanje, oko $0.41, isplatilo se nakon otprilike šest zahtjeva.

Najviše se isplati u dugačkim razgovorima na prozoru od 1M koji se nastavljaju nakon sažimanja. Malo ili nimalo se isplati u kratkom razgovoru, u sesiji pri kraju ili na prozoru od 200k, gdje ga zaštita drži isključenim. A može stajati više nego što uštedi kad posao treba upravo raspravljene pojedinosti: dugo otklanjanje pogrešaka, napola dovršena izmjena u mnogo datoteka.

Brojke ponovnog izvođenja gornja su granica za novac: ono ne vidi datoteke ponovno pročitane nakon sažimanja, izgubljene pojedinosti ni kvalitetu odgovora. Gdje su oni važniji, isključi `Samo`: panel tada samo daje savjet.

## Stranica u panelu

Pritisni `t`, zatim `Kontekst`. Stranica, odozgo:

| Redak | Što prikazuje |
|---|---|
| `Kontekst` | Udio i tokene u odnosu na prozor (`~` dok je procjena), `▲` i žuti udio od 75% ili uz savjet. Pritisni ga da sažmeš, nakon potvrde. Dok sažimanje čeka ili se izvodi: `‖ na čekanju`, zatim `sažimanje`. |
| `▲ isplati se sažeti` | Uz savjet: koliko sažimanje sada štedi po zahtjevu. |
| `Osnova` | Ono što je zahtjev nosio odmah nakon zadnjeg sažimanja, ili `mjeri se pri sljedećem zahtjevu`. |
| `Sljedeće` | Gdje leži točka (`od ~500.0k`); kad je kontekst prijeđe, što dolazi na kraju kruga; `vlastito sažimanje Claude Codea, blizu ograničenja` gdje točka leži iznad 90%. |
| `Zadnje sažimanje` | Prije koliko vremena, tko god ga je pokrenuo. |
| `Postavke` | Koje postavke vrijede: `Globalno` ili `Ova sesija`. |
| `Prag`, `Samo`, `Zvuk`, `Toast` | Postavke koje vrijede, svaka s retkom o sebi. |

`h` otvara pomoć stranice, koja objašnjava svaki redak; `t` vraća na stranicu optimizacija.

## Rizici

- **Sažimanje uklanja pojedinosti.** Model će možda ponovno čitati datoteke, ponovno pitati i ponekad pogriješiti. Panel prema zadanim vrijednostima sažima sam, a njegova pomoć kaže koliko to košta; gdje su poslu potrebne pojedinosti, isključi `Samo` i umjesto toga dobit ćeš savjet.
- **Čekanje.** Sažimanje traje oko 80 sekundi. Počinje na kraju kruga, a poruka koju u međuvremenu upišeš čeka u redu.
- **Savjet bi mogao smetati** kad bi stizao često. Zaštita iznad osnove i razmak od 10 minuta prorjeđuju ga, a stiže jednom po ciklusu.
- **Claude Code može promijeniti vlastito sažimanje.** Strop od 90% i mjerenje osnove ne ovise o tome kako on sažima.

## Što ne radi

- **Nekoliko fiksnih razina.** Zamjenjuje ih zaštita iznad zadnje osnove, na bilo kojem prozoru.
- **Sažimanje podagenata.** Samo glavnog razgovora.
- **Sažimanje tijekom kruga.** Samo na kraju kruga.
- **Mijenjanje postavki ili varijabli okruženja Claude Codea.** Svoje postavke ima kao postavke moda, u `/config`.
- **Sažimanje tijekom neaktivnosti.** To Claude Code radi sam, nakon otprilike sat vremena.

## Trošak i podaci

- **Stranica ne stoji ništa.** Čita potrošnju koju Claude Code javlja za sesiju; nema poziva modela, nema mrežnog poziva.
- **Sažimanje stoji jedan poziv za sažetak**, pokrenut u tvojoj sesiji kao da je upisan: oko $0.41 na 452k tokena na Claude Opus 5.5 u našoj provjeri uživo (po cijenama API).
- **Što čuva:** globalne postavke u korisničkim postavkama Claude Codea (`/config`) i dva skupa postavki ove sesije u zapisu sesije u vlastitoj pohrani moda. Nikakav tekst razgovora.
