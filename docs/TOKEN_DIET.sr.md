# Tokenska dijeta

> **Novo u 0.2.0.** Stranica u panelu koja meri ono što svaki zahtev projekta nosi, a ne koristi, nudi da izostavi alate koje projekat nikad ne koristi i označava agenta koji stalno upada u istu grešku. Čita samo datoteke na vašem računaru, ne poziva nijedan model i ne troši tokene. Nešto menja samo kada pritisnete dugme na njenoj stranici. Delovi koji još nisu napravljeni navedeni su pod [Šta još ne radi](#šta-još-ne-radi).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokenska dijeta, 1 minut 34 sekunde"></a><br>Video dužine 1:34 sa naracijom na engleskom.</p>

Svaki zahtev koji Claude Code šalje nosi više od vašeg razgovora: opise svojih alata, spisak alata koje može da učita na zahtev, uputstva MCP servera i spisak skillova. Većina toga je tu za slučaj da zatreba. U datom projektu mnogo toga nikad ne zatreba.

Tokenska dijeta gleda šta su sesije projekta zaista koristile, poredi to sa onim što svaki zahtev nosi i prikazuje razliku, u tokenima po zahtevu i kao nedeljni trošak. Gde su dokazi jaki, nudi da alat ili MCP server izostavi iz sesija tog projekta.

Kako smo merili i koje smo druge načine štednje tokena isprobali, nalazi se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#tokenska-dijeta).

## Sadržaj

- [Gde odlaze tokeni](#gde-odlaze-tokeni)
- [Prvi koraci](#prvi-koraci)
- [Alati](#alati)
  - [Merenje](#merenje)
  - [Kada se alat predlaže](#kada-se-alat-predlaže)
  - [Izostavi, zadrži, vrati](#izostavi-zadrži-vrati)
  - [Ako izostavljeni alat ipak zatreba](#ako-izostavljeni-alat-ipak-zatreba)
- [Znak petlje](#znak-petlje)
- [Podešavanja](#podešavanja)
- [Prednosti i mane](#prednosti-i-mane)
- [Stranica panela](#stranica-panela)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Bezbednost](#bezbednost)
- [Cena i podaci](#cena-i-podaci)
- [Primer](#primer)
- [Šta još ne radi](#šta-još-ne-radi)

## Gde odlaze tokeni

- **Svaki zahtev nosi alate sesije.** Opis ugrađenog alata ili, za alat koji se učitava na zahtev, red u spisku takvih alata; isto važi za alate svakog MCP servera; uputstva MCP servera; spisak skillova; opise sopstvenih agenata.
- **Keš prompta ovo čini jeftinim, ne besplatnim.** Posle prvog zahteva sesije ovi delovi se čitaju iz keša po delu cene ulaza. I dalje se plaćaju pri svakom zahtevu i ponovo upisuju u keš kad god krene sesija ili agent, ili keš istekne. Svaki podagent nosi sopstvenu kopiju.
- **Panel nikad ne dira alate razgovora koji traje.** Menjanje alata usred razgovora pokvarilo bi njegov keš, što košta više nego što štedi. Izostavljeni alat nestaje od sledeće sesije ili od sledećeg sažimanja razgovora, kada se keš ionako gradi iznova.
- **Drugi, manji izvor je zaglavljen krug:** agent koji iznova pokreće istu komandu koja ne uspeva. Panel ga označava, da biste mogli da uskočite. Sam ništa ne preduzima.

## Prvi koraci

1. Otvorite stranicu optimizacija panela sa `t`. Njen red **Tokenska dijeta** prikazuje neiskorišćeni deo, na primer `~2.4k neiskorišćenih po zahtevu ▸`.
2. Pritisnite red da otvorite njegovu stranicu. Meri ponovo dok se otvara; prvo merenje traje nekoliko sekundi.
3. To je sve. Stranica sama meri jednom dnevno, malo posle interaktivnog pokretanja, i javlja kada vredi pogledati: žuti `▲ 2 nova` u redu i `▲` pored `t` na stablu.

Novi projekat prikazuje `još premalo sesija: 1 od 3` dok se ne zabeleže tri interaktivne sesije i ne predlaže ništa dok dole navedeni dokazi ne postoje.

## Alati

### Merenje

- **Ono što sesija učitava** dolazi od samog Claude Code-a: spisak alata sesije i raspodela konteksta, oba se čitaju lokalno, bez zahteva API-ju.
- **Ono što je projekat koristio** dolazi iz sopstvenih zapisa Claude Code-a o ovom projektu, na ovom računaru: koji su alati radili, u glavnom razgovoru i u svakom podagentu, koji su skillovi pokrenuti, koji tipovi agenata.
- **Neiskorišćeno** je ono što sesija učitava, a nijedna od 30 najnovijih interaktivnih sesija nije koristila. Stranica to prikazuje po grupama, a alate i MCP servere jedan po jedan, najteže prvo:
  - **ugrađeni alati** i **MCP serveri** (server se računa samo kada nijedan njegov alat nije radio): oni se mogu izostaviti;
  - **MCP uputstva**, **skillovi** i **tipovi agenata**: za sada samo izmereno.
- **Nedeljni trošak** je neiskorišćeni deo puta zahtevi glavnog razgovora u poslednjih sedam dana, po ceni čitanja iz keša, plus jedan upis u keš po sesiji. Računa samo glavni razgovor, pa je donja granica, i stranica to kaže (`≥ $1.20 nedeljno · procena`).
- Veličina koju Claude Code ne navodi pojedinačno procenjuje se iz imena alata i označava sa `~`.

### Kada se alat predlaže

Alat se predlaže za izostavljanje samo uz jake dokaze:

- **od njegove poslednje upotrebe, najmanje 10 interaktivnih sesija tokom najmanje 14 dana** prošlo je bez njega;
- alat koji je redak, ali skup kad nedostaje, traži tri puta toliko (`NotebookEdit`: 30 sesija tokom 42 dana);
- MCP server se predlaže ceo, i samo kada nijedan njegov alat nije radio.

Stranica 60 dana čuva mali zapis svake sesije koju je pročitala i poslednjeg dana upotrebe svakog alata. Zato dokazi mogu obuhvatiti više dana od 30 sesija koje meri, a nijedan zapis se ne čita dvaput. Na svežoj instalaciji prvi predlog stiže kad se skupi 14 dana istorije.

**Nikad se ne predlažu**, ma kakvi bili dokazi: radna površina (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), vaši sopstveni alati (`AskUserQuestion`, režim plana, lista zadataka, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) i veb (`WebFetch`, `WebSearch`). Alat koji bi nedostajao sa ovog spiska odmah bi pogoršao sesiju.

### Izostavi, zadrži, vrati

Ispod svakog predloga:

- **`► izostavi`** izvlači alat, ili svaki alat MCP servera, iz sesija ovog projekta. Čuva se za projekat u sopstvenoj pohrani panela; nijedna datoteka se ne upisuje, ništa se u gitu ne menja.
- **`✕ zadrži`** ga zadržava, i stranica ga više nikad ne predlaže. Njegovo `► izostavi` ostaje, ako se predomislite.
- **`► izostavi sve`**, pored imena grupe, izostavlja sve predloge grupe odjednom.

Ono što je izostavljeno prikazuje se pod **Izostavljeno**, sa onim što štedi po zahtevu, i **`↺ vrati`** ispod svakog; **`↺ vrati sve`** pored tog imena vraća sve nazad. Vraćen alat se vraća i od tada se zadržava.

**Kada stupa na snagu:** spisak alata sesije menja se odmah, a menja se i prekidač na stranici. Razgovor koji traje zadržava alate koje je već prijavio do sledećeg sažimanja, pa mu keš ostaje; alat koji je samo naveden napušta spisak uz kratku napomenu modelu. Nova sesija počinje bez njih.

### Ako izostavljeni alat ipak zatreba

Sesija ga više ne nudi, a njegov poziv se odbija uz razlog. Otvorite stranicu i pritisnite `↺ vrati`: sledeća sesija ga ponovo ima. Isključivanje **Izostavljanja alata**, ili cele Tokenske dijete, vraća svaki alat odjednom. Isto čini i isključivanje moda ili njegovo uklanjanje: ono što je izostavio živi samo dok mod radi.

## Znak petlje

- **Šta broji:** poslednjih 40 poziva alata svakog agenta, i glavnog razgovora. Greška je poziv koji se završio neuspehom, po svom prvom jasnom redu, uz maskirane putanje, brojeve i adrese, da bi se ista greška prepoznala.
- **Šta nije greška:** dozvola koju ste odbili, prekid (Esc) i pretraga koja ništa nije našla (`grep`, `rg`, `findstr`, `diff`, `test` bez izlaza).
- **`↻3`**, žuto, pored imena agenta: ista greška se vratila tri puta u njegovim poslednjim pozivima. Red ispod imena to kaže rečima: `ista greška 3×`.
- **`čini se zaglavljen`**: strože očitavanje, kada je prozor dug, mnoge datoteke se iznova menjaju, greške su česte i dobar deo njih se ponavlja.
- Znak glavnog razgovora počinje iznova pri vašem sledećem promptu.
- **Samo posmatra.** Nikad ne zaustavlja krug ni agenta i ne šalje poruku. To je znak da pogledate zapis agenta i uskočite.

## Podešavanja

Sva tri su podrazumevano uključena, sva tri su na vrhu stranice Tokenske dijete i u `/config`.

| Podešavanje | Podrazumevano | Šta radi |
|---|---|---|
| Tokenska dijeta (`tokenDiet`) | uklj. | Cela stranica: merenje, predlozi, znak petlje. Isključeno: ništa se ne čita ni ne meri. |
| Znak petlje (`dietLoops`) | uklj. | `↻` pored agenta. |
| Izostavljanje alata (`dietTools`) | uklj. | Predlozi i njihova dugmad, i ono što je izostavljeno. Isključeno: ništa se ne predlaže ni ne izostavlja, a ono što je izostavljeno se vraća. |

- **Isključite znak petlje** kada vaš rad namerno ponavlja komandu koja ne uspeva, na primer duga sesija otklanjanja grešaka koja iznova pokreće isti test.
- **Isključite Izostavljanje alata** kada alatima sesije upravlja vaša organizacija, ili kada ih radije uopšte ne biste menjali. Merenje ostaje.
- **Isključite Tokensku dijetu** kada ne želite da panel uopšte čita vaše zapise.

## Prednosti i mane

| Šta dobijate | Šta može da košta |
|---|---|
| Manje tokena u svakom zahtevu, i u svakom podagentu, za alate koje projekat nikad ne koristi | Izostavljeni alat koji bi kasniji zadatak koristio: sesija odbija njegov poziv dok ga ne vratite |
| Broj za ono što sesija nosi, po grupama, iz vašeg sopstvenog rada | Zapisi se čitaju na vašem računaru (čuvaju se imena i brojevi, nikad tekst rada) |
| Znak kada agent iznova udara u isti zid | Znak tamo gde namerno ponavljate grešku (isključite ga) |
| Nema poziva modelu, nema tokena, ništa se ne menja bez pritiska | Prvi predlog tek posle dve nedelje istorije |

## Stranica panela

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokenska dijeta u Forge HUD-u: četiri nova predloga na stranici optimizacija, zatim njena stranica; izostavljaju se jedan server i jedan alat, a alat se vraća"></p>

- **Red na stranici optimizacija:** `Tokenska dijeta   ~2.4k neiskorišćenih po zahtevu ▸`; dok meri, spiner; `▲ 2 nova` žuto za predloge koje još niste videli, a njegovo `▸` pulsira kada ništa drugo na stranici ne pulsira.
- **Stranica Tokenske dijete**, od vrha:
  - tri prekidača, svaki sa redom o sebi;
  - **Alati:** `Ovde neiskorišćeno` u tokenima po zahtevu, nedeljna procena, grupe sa alatima i serverima jedan po jedan, svaki predlog sa `► izostavi   ✕ zadrži`, zadržani sa `zadržano`, i `► izostavi sve` pored grupe sa predlozima;
  - **Izostavljeno**, sa `↺ vrati sve` pored njega i sa `↺ vrati` ispod svakog;
  - **Izmereno:** sesije i dani na kojima počiva i kada je mereno;
  - napomena.
- **Na stablu:** `↻n` pored agenta i `▲` pored `t` dok novi predlozi čekaju.
- **`h` na stranici** otvara njenu pomoć, koja objašnjava svaki red, znak i dugme.

## Dokazi za pravila

Učenje baze znanja sada može pravilu o komandi ili okruženju da da **detektor**, a provera baze znanja broji koliko su se često takva pravila javljala, važila ili bila osporena u vašim sesijama. Pravilo koje su sesije nedavno osporile označava se sa `▲` na stranici baze znanja. Ovo je deo alata baze znanja: pogledajte [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md#dokazi-za-pravila).

## Bezbednost

Šta Tokenska dijeta nikad ne radi:

- **ne poziva model** niti troši token;
- **ne menja ništa bez pritiska:** nikad sama ne izostavlja alat;
- **ne dira alate razgovora koji traje**, što bi pokvarilo njegov keš;
- **ne upisuje datoteku za alate**, ne dira vaša pravila dozvola ni git;
- **ne zaustavlja krug ni agenta**, niti im šalje poruku;
- **ne izostavlja radnu površinu, vaše sopstvene alate ni veb.**

## Cena i podaci

- **Besplatna je.** Ne poziva nijedan model.
- **Šta čita:** zapise Claude Code-a o projektu u kom ste, pod `~/.claude/projects/` (ili `CLAUDE_CONFIG_DIR`), samo novi deo svakog od poslednjeg čitanja; spisak alata sesije i raspodelu konteksta, oba lokalno.
- **Šta čuva,** u sopstvenoj pohrani panela na ovom računaru (`~/.claude/plugins/store/`): za svaku od 30 najnovijih sesija, imena alata, skillova i tipova agenata koje je koristila i njene zahteve po danu; zapis poslednjih 60 dana (dan svake sesije, poslednji dan upotrebe svakog alata); poslednje merenje; ono što ste izostavili, zadržali i videli. Nikad tekst vašeg rada.
- **Ništa ne napušta vaš računar.**
- **Za uklanjanje:** isključite Tokensku dijetu; ono što čuva uklanja se sa pohranom moda.

## Primer

Na računaru na kom je napravljena, jedan projekat je pri prvom pokretanju uživo izmeren ovako:

- neiskorišćeno, po zahtevu: **~15.6k tokena**: 21 ugrađeni alat (~3.6k), 15 MCP servera (~2.1k), uputstva 5 MCP servera (~2.2k), 46 skillova (~7.7k);
- nedeljni trošak, po ceni čitanja iz keša, samo glavnog razgovora: **najmanje $13**;
- merenje je pročitalo 362 MB zapisa za oko dve sekunde.

Ovo su brojevi jednog računara, dati kao primer: vaši zavise od alata, MCP servera i skillova koje imate instalirane i od načina na koji radite. Merenja iza Tokenske dijete nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#tokenska-dijeta).

## Šta još ne radi

- **Izostavljanje skillova, MCP uputstava ili tipova agenata:** samo izmereno.
- **Zvuk ili obaveštenje za znak petlje**, i gotova poruka zaglavljenom agentu: reprodukcija naših sopstvenih sesija našla je premalo zaglavljenih krugova da bi ih opravdala, pa je napravljen samo znak.
- **Činjenice o okruženju naučene iz grešaka** (na primer program koji nedostaje i oblik koji radi): planirano, ali previše retko u našim sesijama da bi se sada pravilo.
- **Automatski režim** koji izostavlja alat bez pritiska: nije planiran.
