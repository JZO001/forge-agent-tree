# Kontekst

> **Novo u 0.2.0.** Stranica konteksta u panelu: kontekst razgovora na prvi pogled, sažimanje na pritisak i, kada kontekst naraste do tačke gde se sažimanje isplati, samostalno sažimanje ili, uz prekidač, samo savet. Čita ono što Claude Code javlja o sesiji. Od 0.2.1 njen automatski režim je podrazumevano uključen: pokreće `/compact`, poziv za sažetak koji troši tokene. Kada je isključen, stranica ne pokreće ništa što troši tokene osim ako ne potvrdite sažimanje.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: stranica konteksta, 1 minut 4 sekunde"></a><br>Video dužine 1:04 sa naracijom na engleskom.</p>

Svaki zahtev koji Claude Code pošalje nosi ceo razgovor. Keš prompta čini svaki token jeftinim, ali se razgovor iznova čita pri svakom zahtevu, pa dug razgovor košta više sa svakim krugom. Sažimanje zamenjuje razgovor sažetkom i svaki zahtev posle njega nosi manje. Claude Code sam sažima samo blizu granice kontekstnog prozora ili posle otprilike sat vremena neaktivnosti. Na prozoru od 1M to ostavlja dug period u kom svaki zahtev plaća nekoliko stotina hiljada tokena.

Stranica konteksta pokazuje gde razgovor stoji i kaže kada bi sažimanje uštedelo više nego što košta. Kako smo ga procenili na pravim zapisima nalazi se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#sažimanje-na-pragu).

## Sadržaj

- [Šta sažimanje radi](#šta-sažimanje-radi)
- [Prvi koraci](#prvi-koraci)
- [Kako radi](#kako-radi)
  - [Prag i osnova](#prag-i-osnova)
  - [Kada čeka](#kada-čeka)
  - [Savet](#savet)
  - [Samo](#samo)
- [Podešavanja](#podešavanja)
  - [Globalno ili ova sesija](#globalno-ili-ova-sesija)
- [Šta dobijate, i kada](#šta-dobijate-i-kada)
- [Stranica panela](#stranica-panela)
- [Rizici](#rizici)
- [Šta ne radi](#šta-ne-radi)
- [Cena i podaci](#cena-i-podaci)

## Šta sažimanje radi

- **Svaki zahtev čita ceo razgovor** iz keša prompta. Na Claude Opus 5.5 čitanje iz keša košta $0.20 za milion tokena, pa razgovor od 450k tokena košta oko $0.09 po zahtevu samo da bi se pročitao, pre bilo kakvog rada.
- **`/compact` jednom šalje razgovor modelu i traži sažetak.** Razgovor se nastavlja od sažetka. U našoj proveri uživo 452 567 tokena postalo je 17 005 za 48 sekundi, za oko $0.41.
- **Ono što zahtev nosi odmah posle njega je osnova:** alati, uputstva i sažetak. U našim zapisima to je bilo 67–139k tokena.
- **Sažimanje ima svoju cenu:** poziv za sažetak, novu osnovu upisanu u keš, čekanje (83 sekunde u medijani naših zapisa) i detalje koji se gube, pa će Claude možda ponovo čitati datoteke.
- **Claude Code sažima sam** blizu granice prozora (na 93–97% u našim zapisima) i posle otprilike sat vremena neaktivnosti, neposredno pre nego što keš istekne.

## Prvi koraci

Pritisnite `t` u panelu, pa `Kontekst`. Nema ničega za podešavanje: podrazumevano panel sam sažima na 50%, sa sopstvenim podešavanjima ove sesije.

1. Prvi red stranice, `Kontekst`, prikazuje udeo i tokene. Pritisnite ga da sažmete odmah: panel traži potvrdu (`► sažmi sada`).
2. Na pragu panel pokreće `/compact` na kraju kruga; dnevnik to beleži.
3. Da biste odlučivali sami, isključite `Samo`: umesto toga stiže savet (toast, opadajuće zvono, `▾` u zaglavlju koji pulsira), a vi otvarate stranicu i odlučujete.

`▾` ispred udela konteksta u zaglavlju otvara istu potvrdu iz stabla.

## Kako radi

### Prag i osnova

Na kraju svakog glavnog kruga panel čita kontekst koji je Claude Code izmerio za taj krug i poredi ga sa tačkom:

- **Tačka** je veća od dve vrednosti: udeo prozora koji zadaje prag (podrazumevano 50%) i poslednja osnova plus 200k tokena.
- **Nikad iznad 90%:** tamo prvo dolazi sopstveno sažimanje Claude Code-a, pa ga panel ostavlja njemu.

Tri primera, sa osnovom od 78k tokena:

| Prozor | Prag | Tačka |
|---|---|---|
| 1M | 50% | 500k tokena (prag) |
| 1M | 20% | 278k tokena (osnova + 200k) |
| 200k | bilo koji | nema je: osnova + 200k je iznad 90%, pa je sopstveno sažimanje Claude Code-a dovoljno |

**Osnova** je prvi izmereni zahtev posle sažimanja. Dok se ne vidi nijedno sažimanje, to je prvo merenje sesije, najviše 100k tokena (nastavljena ili ponovo učitana sesija prvo meri ceo razgovor). Između sažimanja i sledećeg zahteva osnove još nema: stranica kaže `meri se pri sledećem zahtevu`.

### Kada čeka

Panel odlučuje samo na kraju kruga, i samo kada važi sve ovo:

- kontekst je izmeren, a ne procena `~` koju Claude Code daje pre odgovora;
- ne radi nijedan podagent ni pokretanje workflow-a: njegov rezultat stigao bi u razgovor koji je već sažet;
- nijedno sažimanje ne čeka niti radi;
- poslednje sažimanje bilo je pre najmanje 10 minuta.

Zato uključivanje `Samo` samo po sebi ništa ne pokreće: odlučuje kraj sledećeg odgovora. Kada kontekst pređe tačku, red `Sledeće` na stranici kaže šta dolazi: `na kraju kruga: sažimanje`, `na kraju kruga: savet` ili `dostignuto` kada je savet već stigao.

### Savet

Sa isključenim `Samo`, jednom po ciklusu, odnosno do sledećeg sažimanja, panel kaže da se sažimanje isplati:

- **toast:** `Kontekst 52%: sažimanje sada štedi ~$0.08 po zahtevu · ▾ u zaglavlju`;
- **opadajuće zvono** (`Sažimanje` na stranici zvukova);
- **`▾` u zaglavlju** ispred udela konteksta pulsira, sve do sažimanja;
- **stranica konteksta** prikazuje udeo reda `Kontekst` žutom bojom sa `▲`, a ispod njega `▲ isplati se sažeti: ~$0.08 manje po zahtevu`; red `Kontekst` na stranici optimizacija i `t` u redu tastera takođe prikazuju `▲`.

Ušteda su tokeni iznad osnove po ceni čitanja iz keša za taj model. To je procena, pre onoga što sažimanje izgubi.

### Samo

Sa uključenim `Samo` (podrazumevano) panel na tački sam pokreće `/compact` na kraju kruga, kao da ste ga ukucali. Ne stižu ni toast ni zvuk; dnevnik to beleži (`kontekst sažet (samo · 45%)`). Ako se komanda ne pokrene, toast kaže zašto.

## Podešavanja

Na stranici konteksta, ispod njegovog stanja:

| Podešavanje | Podrazumevano | |
|---|---|---|
| `Prag` | 50% | Udeo prozora od kog se sažimanje isplati: od 20% do 90% u koracima od 5, ili isključeno. |
| `Samo` | uklj. | Na tački panel sam pokreće `/compact` na kraju kruga, umesto saveta. Košta jedan poziv za sažetak. |
| `Zvuk` | uklj. | Zvono saveta, jednom po ciklusu. Uključuje ga i stranica zvukova (`Sažimanje`). |
| `Toast` | uklj. | Toast saveta, jednom po ciklusu. |

Kada je prag isključen, ostala tri čekaju: zatamnjena su i zadržavaju svoje vrednosti. Sa uključenim `Samo` čekaju zvuk i toast. U `/config` opcije su `compactAt`, `compactAuto`, `soundCompact` i `compactToast`.

### Globalno ili ova sesija

Red iznad njih, `Podešavanja  ○ Globalno  ● Ova sesija`, bira koja podešavanja važe za ovu sesiju:

- **Globalno:** gornje opcije, iste u svakoj sesiji, kako ih čuva `/config`. Promena ovde ide u `/config`.
- **Ova sesija:** sopstvena podešavanja sesije, odvojena od `/config`. Važi podrazumevano (od 0.2.1), pa promena ovde ostaje u ovoj sesiji.
- **Na početku sesije oba su ista**, preuzeta iz globalnih opcija kakve su u tom trenutku, pri čemu važe njena sopstvena, a sesija ih čuva u svom zapisu: `/resume` nastavlja sa njima. Promena napravljena u drugoj sesiji stiže do novih sesija samo ako je ušla u globalne opcije.

## Šta dobijate, i kada

Reprodukcija naših sopstvenih lokalnih zapisa procenila je pravilo pre nego što je napravljeno (metod i tabele su u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#sažimanje-na-pragu)):

- **Na 50%** uštedela je 15.2% troška glavnih razgovora u repozitorijumu koji smo merili, uz 18 dodatih sažimanja i 24 minuta čekanja tokom 60 dana; u svim projektima na istom računaru, 17.5%.
- **Na 40%** uštedela je oko pet procentnih poena više, ali uz otprilike upola više sažimanja i čekanja (28 sažimanja umesto 18). Ispod 40% ušteda jedva raste.
- **Jedno sažimanje se u dugom razgovoru brzo isplati.** U našoj proveri uživo zahtev na 452k tokena koštao je oko $0.09 za čitanje, a zahtev na novoj osnovi od 78k oko $0.016. Sažimanje, oko $0.41, isplatilo se posle otprilike šest zahteva.

Najviše se isplati u dugim razgovorima na prozoru od 1M koji se nastavljaju posle sažimanja. Malo ili nimalo se isplati u kratkom razgovoru, u sesiji koja se bliži kraju ili na prozoru od 200k, gde ga zaštita drži isključenim. A može da košta više nego što uštedi kada rad zahteva upravo pretresene detalje: dugo traženje greške, napola urađena izmena kroz mnogo datoteka.

Brojke reprodukcije su gornja granica za novac: ona ne vidi datoteke ponovo pročitane posle sažimanja, izgubljene detalje ni kvalitet odgovora. Gde su oni važniji, isključite `Samo`: panel tada samo daje savet.

## Stranica panela

Pritisnite `t`, pa `Kontekst`. Stranica, odozgo:

| Red | Šta prikazuje |
|---|---|
| `Kontekst` | Udeo i tokene u odnosu na prozor (`~` dok je procena), `▲` i žut udeo od 75% ili uz savet. Pritisnite ga da sažmete, posle potvrde. Dok sažimanje čeka ili radi: `‖ na čekanju`, pa `sažimanje`. |
| `▲ isplati se sažeti` | Uz savet: koliko sažimanje sada štedi po zahtevu. |
| `Osnova` | Ono što je zahtev nosio odmah posle poslednjeg sažimanja, ili `meri se pri sledećem zahtevu`. |
| `Sledeće` | Gde je tačka (`od ~500.0k`); kada je kontekst pređe, šta dolazi na kraju kruga; `sopstveno sažimanje Claude Code-a, blizu limita` gde je tačka iznad 90%. |
| `Poslednje sažimanje` | Pre koliko vremena, ko god da ga je pokrenuo. |
| `Podešavanja` | Koja podešavanja važe: `Globalno` ili `Ova sesija`. |
| `Prag`, `Samo`, `Zvuk`, `Toast` | Podešavanja koja važe, svako sa redom o sebi. |

`h` otvara pomoć stranice, koja objašnjava svaki red; `t` vraća na stranicu optimizacija.

## Rizici

- **Sažimanje uklanja detalje.** Model će možda ponovo čitati datoteke, ponovo pitati i ponekad pogrešiti. Panel podrazumevano sažima sam, a njegova pomoć kaže koliko to košta; gde su poslu potrebni detalji, isključite `Samo` i umesto toga dobićete savet.
- **Čekanje.** Sažimanje traje oko 80 sekundi. Počinje na kraju kruga, a poruka koju u međuvremenu ukucate čeka u redu.
- **Savet bi mogao da dosađuje** kada bi stizao često. Zaštita iznad osnove i razmak od 10 minuta ga proređuju, a stiže jednom po ciklusu.
- **Claude Code može da promeni sopstveno sažimanje.** Plafon od 90% i merenje osnove ne zavise od toga kako on sažima.

## Šta ne radi

- **Nekoliko fiksnih nivoa.** Zamenjuje ih zaštita iznad poslednje osnove, na bilo kom prozoru.
- **Sažimanje podagenata.** Samo glavnog razgovora.
- **Sažimanje tokom kruga.** Samo na kraju kruga.
- **Menjanje podešavanja ili promenljivih okruženja Claude Code-a.** Svoje opcije ima kao opcije moda, u `/config`.
- **Sažimanje tokom neaktivnosti.** To Claude Code radi sam, posle otprilike sat vremena.

## Cena i podaci

- **Stranica ne košta ništa.** Čita potrošnju koju Claude Code javlja za sesiju; nema poziva modela, nema mrežnog poziva.
- **Sažimanje košta jedan poziv za sažetak**, pokrenut u vašoj sesiji kao da je ukucan: oko $0.41 na 452k tokena na Claude Opus 5.5 u našoj proveri uživo (po cenama API).
- **Šta čuva:** globalne opcije u korisničkim podešavanjima Claude Code-a (`/config`) i dva skupa podešavanja ove sesije u zapisu sesije u sopstvenoj pohrani moda. Nijedan tekst razgovora.
