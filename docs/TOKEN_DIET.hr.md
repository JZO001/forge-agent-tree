# Tokenska dijeta

> **Novo u 0.2.0.** Stranica u panelu koja mjeri što svaki zahtjev projekta nosi, a da to ne koristi, nudi izostavljanje alata koje projekt nikad ne koristi i označava agenta koji stalno upada u istu grešku. Čita samo datoteke na tvojem računalu, ne poziva nijedan model i ne troši tokene. Nešto mijenja samo kad pritisneš gumb na njezinoj stranici. Dijelovi koji još nisu izgrađeni navedeni su pod [Što još nema](#što-još-nema).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokenska dijeta, 1 minuta 34 sekunde"></a><br>Video duljine 1:34 s engleskom naracijom.</p>

Svaki zahtjev koji Claude Code šalje nosi više od tvojeg razgovora: opise svojih alata, popis alata koje može učitati na zahtjev, upute MCP poslužitelja, popis skillova. Većina toga tu je za slučaj da zatreba. U pojedinom projektu velik dio toga nikad ne zatreba.

Tokenska dijeta pogleda što su sesije projekta zaista koristile, usporedi to s onim što svaki zahtjev nosi i pokaže razliku, u tokenima po zahtjevu i kao tjedni trošak. Gdje je dokaz jak, nudi da se alat ili MCP poslužitelj izostavi iz sesija tog projekta.

Kako smo to mjerili i koje smo druge načine štednje tokena isprobali, nalazi se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#tokenska-dijeta).

## Sadržaj

- [Kamo idu tokeni](#kamo-idu-tokeni)
- [Prvi koraci](#prvi-koraci)
- [Alati](#alati)
  - [Mjerenje](#mjerenje)
  - [Kad se alat predlaže](#kad-se-alat-predlaže)
  - [Izostavi, zadrži, vrati](#izostavi-zadrži-vrati)
  - [Ako izostavljeni alat ipak zatreba](#ako-izostavljeni-alat-ipak-zatreba)
- [Znak petlje](#znak-petlje)
- [Postavke](#postavke)
- [Prednosti i nedostaci](#prednosti-i-nedostaci)
- [Stranica u panelu](#stranica-u-panelu)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Sigurnost](#sigurnost)
- [Trošak i podaci](#trošak-i-podaci)
- [Primjer](#primjer)
- [Što još nema](#što-još-nema)

## Kamo idu tokeni

- **Svaki zahtjev nosi alate sesije.** Opis ugrađenog alata ili, za alat koji se učitava na zahtjev, redak na popisu takvih alata; isto za alate svakog MCP poslužitelja; upute MCP poslužitelja; popis skillova; opise vlastitih agenata.
- **Predmemorija prompta to čini jeftinim, ali ne besplatnim.** Nakon prvog zahtjeva sesije ti se dijelovi čitaju iz predmemorije po djeliću cijene ulaza. I dalje se plaćaju pri svakom zahtjevu i ponovno upisuju u predmemoriju kad god krene sesija ili agent ili kad predmemorija istekne. Svaki podagent nosi vlastitu kopiju.
- **Panel nikad ne dira alate razgovora koji je u tijeku.** Promjena alata usred razgovora razbila bi njegovu predmemoriju, što košta više nego što štedi. Izostavljeni alat nestaje od sljedeće sesije ili od sljedećeg sažimanja razgovora, kad se predmemorija ionako gradi iznova.
- **Drugi, manji izvor je zapeo krug:** agent koji iznova pokreće istu naredbu koja ne uspijeva. Panel ga označava da možeš zahvatiti. Sam ništa ne poduzima.

## Prvi koraci

1. Stranicu optimizacija panela otvori s `t`. Njezin redak **Tokenska dijeta** prikazuje neiskorišteni dio, na primjer `~2.4k neiskorištenih po zahtjevu ▸`.
2. Pritisni redak da otvoriš njegovu stranicu. Pri otvaranju mjeri iznova; prvo mjerenje traje nekoliko sekundi.
3. To je sve. Stranica mjeri jednom dnevno sama, malo nakon interaktivnog pokretanja, i javlja kad nešto vrijedi pogledati: žuti `▲ 2 nova` na retku i `▲` pokraj `t` na stablu.

Novi projekt prikazuje `još premalo sesija: 1 od 3` dok se ne zabilježe tri interaktivne sesije i ne predlaže ništa dok ne postoji dolje navedeni dokaz.

## Alati

### Mjerenje

- **Što sesija učitava** dolazi od samog Claude Codea: popis alata sesije i raščlamba njezina konteksta, oboje se čita lokalno, bez zahtjeva prema API-ju.
- **Što je projekt koristio** dolazi iz Claude Codeovih vlastitih zapisa ovog projekta, na ovom računalu: koji su alati radili, u glavnom razgovoru i u svakom podagentu, koji su skillovi pokrenuti, koje vrste agenata.
- **Neiskorišteno** je ono što sesija učitava, a nijedna od 30 najnovijih interaktivnih sesija nije koristila. Stranica to prikazuje po skupinama, alate i MCP poslužitelje jedan po jedan, najteže prvo:
  - **ugrađeni alati** i **MCP poslužitelji** (poslužitelj se broji samo kad nijedan njegov alat nije radio): oni se mogu izostaviti;
  - **MCP upute**, **skillovi** i **vrste agenata**: za sada samo izmjereno.
- **Tjedni trošak** je neiskorišteni dio puta zahtjevi glavnog razgovora u zadnjih sedam dana, po cijeni čitanja iz predmemorije, plus jedan upis u predmemoriju po sesiji. Broji samo glavni razgovor, pa je donja granica, a stranica to i kaže (`≥ $1.20 tjedno · procjena`).
- Veličina koju Claude Code ne raščlanjuje procjenjuje se prema imenu alata i označava s `~`.

### Kad se alat predlaže

Alat se predlaže za izostavljanje samo uz jak dokaz:

- **od njegove zadnje uporabe prošle su barem 10 interaktivnih sesija tijekom barem 14 dana** bez njega;
- alat koji je rijedak, ali skup kad ga nema, traži trostruko toliko (`NotebookEdit`: 30 sesija tijekom 42 dana);
- MCP poslužitelj predlaže se cijeli, i to samo kad nijedan njegov alat nije radio.

Stranica 60 dana čuva mali zapis o svakoj sesiji koju je pročitala i o zadnjem danu uporabe svakog alata. Zato dokaz može obuhvatiti više dana od 30 sesija koje mjeri, a nijedan se zapis ne čita dvaput. Na svježoj instalaciji prvi prijedlog stiže kad se skupi 14 dana povijesti.

**Nikad se ne predlažu**, bez obzira na dokaz: radna površina (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), tvoji vlastiti alati (`AskUserQuestion`, plan mode, popis zadataka, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) i web (`WebFetch`, `WebSearch`). Alat koji nedostaje s ovog popisa odmah bi pogoršao sesiju.

### Izostavi, zadrži, vrati

Ispod svakog prijedloga:

- **`► izostavi`** uklanja alat, ili svaki alat MCP poslužitelja, iz sesija ovog projekta. Čuva se za projekt u vlastitoj pohrani panela; nijedna se datoteka ne upisuje, ništa se u gitu ne mijenja.
- **`✕ zadrži`** ga zadržava, a stranica ga više nikad ne predlaže. Njegov `► izostavi` ostaje, ako se predomisliš.
- **`► izostavi sve`**, pokraj imena skupine, izostavlja sve prijedloge skupine odjednom.

Što je izostavljeno prikazuje se pod **Izostavljeno**, s onim što štedi po zahtjevu, i s **`↺ vrati`** ispod svakog; **`↺ vrati sve`** pokraj tog imena vraća sve natrag. Vraćeni alat se vraća i od tada se zadržava.

**Kad stupa na snagu:** popis alata sesije mijenja se odmah, a isto i prekidač na stranici. Razgovor koji je u tijeku zadržava alate koje je već prijavio do sljedećeg sažimanja, pa njegova predmemorija ostaje; alat koji je samo naveden nestaje s popisa uz kratku napomenu modelu. Nova sesija počinje bez njih.

### Ako izostavljeni alat ipak zatreba

Sesija ga više ne nudi, a njegov poziv odbija se uz razlog. Otvori stranicu i pritisni `↺ vrati`: sljedeća sesija ga opet ima. Isključivanje postavke **Izostavljanje alata** ili cijele Tokenske dijete vraća sve alate odjednom. Isto čini isključivanje ili uklanjanje moda: ono što je izostavio živi samo dok on radi.

## Znak petlje

- **Što broji:** zadnjih 40 poziva alata svakog agenta, i glavnog razgovora. Greška je poziv koji je završio pogreškom, prema svojem prvom odrednom retku, uz maskirane staze, brojeve i adrese, kako bi se ista greška prepoznala.
- **Što nije greška:** dopuštenje koje si odbio, prekid (Esc) i pretraga koja nije ništa našla (`grep`, `rg`, `findstr`, `diff`, `test` bez izlaza).
- **`↻3`**, žuto, pokraj imena agenta: ista se greška vratila tri puta u njegovim zadnjim pozivima. Redak ispod imena to kaže riječima: `ista greška 3×`.
- **`čini se da je zapeo`**: strože čitanje, kad je prozor dug, mnoge se datoteke uređuju iznova i iznova, greške su česte, a velik dio njih se ponavlja.
- Znak glavnog razgovora počinje iznova pri tvojem sljedećem promptu.
- **Samo promatra.** Nikad ne zaustavlja krug ni agenta i ne šalje poruku. To je znak da pogledaš agentov zapis i zahvatiš.

## Postavke

Sve tri prema zadanim su vrijednostima uključene, sve tri su na vrhu stranice Tokenske dijete i u `/config`.

| Postavka | Zadano | Što radi |
|---|---|---|
| Tokenska dijeta (`tokenDiet`) | on | Cijela stranica: mjerenje, prijedlozi, znak petlje. Isključeno: ništa se ne čita niti mjeri. |
| Znak petlje (`dietLoops`) | on | `↻` pokraj agenta. |
| Izostavljanje alata (`dietTools`) | on | Prijedlozi i njihovi gumbi te ono što je izostavljeno. Isključeno: ništa se ne predlaže niti izostavlja, a što je bilo izostavljeno vraća se. |

- **Isključi znak petlje** kad tvoj posao namjerno ponavlja naredbu koja ne uspijeva, primjerice duga sesija otklanjanja pogrešaka koja iznova pokreće isti test.
- **Isključi Izostavljanje alata** kad alate sesije upravlja tvoja organizacija ili kad ih radije uopće ne mijenjaš. Mjerenje ostaje.
- **Isključi Tokensku dijetu** kad ne želiš da panel uopće čita tvoje zapise.

## Prednosti i nedostaci

| Što dobivaš | Što može koštati |
|---|---|
| Manje tokena u svakom zahtjevu i u svakom podagentu, za alate koje projekt nikad ne koristi | Izostavljen alat koji bi neki kasniji zadatak koristio: sesija odbija njegov poziv dok ga ne vratiš |
| Broj za ono što sesija nosi, po skupinama, iz tvojeg vlastitog rada | Zapisi se čitaju na tvojem računalu (čuvaju se nazivi i brojevi, nikad tekst posla) |
| Znak kad agent stalno nailazi na isti zid | Znak ondje gdje namjerno ponavljaš grešku (isključi ga) |
| Bez poziva modelu, bez tokena, ništa se ne mijenja bez pritiska | Prvi prijedlog tek nakon dva tjedna povijesti |

## Stranica u panelu

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokenska dijeta u Forge HUD-u: četiri nova prijedloga na stranici optimizacija, zatim njezina stranica; izostavljaju se jedan poslužitelj i jedan alat, a alat se zatim vraća"></p>

- **Redak stranice optimizacija:** `Tokenska dijeta   ~2.4k neiskorištenih po zahtjevu ▸`; dok mjeri, spinner; žuti `▲ 2 nova` za prijedloge koje još nisi vidio, a njegov `▸` pulsira kad ništa drugo na stranici ne pulsira.
- **Stranica Tokenske dijete**, od vrha:
  - tri prekidača, svaki s retkom o sebi;
  - **Alati:** `Ovdje neiskorišteno` u tokenima po zahtjevu, tjedna procjena, skupine s alatima i poslužiteljima jedan po jedan, svaki prijedlog s `► izostavi   ✕ zadrži`, zadržani s `zadržano`, i `► izostavi sve` pokraj skupine s prijedlozima;
  - **Izostavljeno**, s `↺ vrati sve` pokraj njega i s `↺ vrati` ispod svakog;
  - **Izmjereno:** sesije i dani na kojima počiva te kad je mjereno;
  - napomena.
- **Na stablu:** `↻n` pokraj agenta i `▲` pokraj `t` dok novi prijedlozi čekaju.
- **`h` na stranici** otvara njezinu pomoć, koja objašnjava svaki redak, znak i gumb.

## Dokazi za pravila

Učenje baze znanja sada može pravilu o naredbi ili okruženju dati **detektor**, a provjera baze znanja broji koliko su se često takva pravila pojavila, održala ili bila opovrgnuta u tvojim sesijama. Pravilo kojem su sesije u posljednje vrijeme proturječile označeno je s `▲` na stranici baze znanja. To je dio alata baze znanja: vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md#dokazi-za-pravila).

## Sigurnost

Što Tokenska dijeta nikad ne radi:

- **ne poziva model** niti troši token;
- **ne mijenja ništa bez pritiska:** nikad sama ne izostavlja alat;
- **ne dira alate razgovora koji je u tijeku**, što bi razbilo njegovu predmemoriju;
- **ne upisuje datoteku za alate**, ne dira tvoja vlastita pravila dopuštenja ni git;
- **ne zaustavlja krug ni agenta** niti im šalje poruku;
- **ne izostavlja radnu površinu, tvoje vlastite alate ni web.**

## Trošak i podaci

- **Besplatna je.** Ne poziva nijedan model.
- **Što čita:** Claude Codeove zapise projekta u kojem se nalaziš, pod `~/.claude/projects/` (ili `CLAUDE_CONFIG_DIR`), samo novi dio svakog od zadnjeg čitanja; popis alata sesije i raščlambu konteksta, oboje lokalno.
- **Što čuva,** u vlastitoj pohrani panela na ovom računalu (`~/.claude/plugins/store/`): za svaku od 30 najnovijih sesija nazive alata, skillova i vrsta agenata koje je koristila i njezine zahtjeve po danu; zapis zadnjih 60 dana (dan svake sesije, zadnji dan uporabe svakog alata); zadnje mjerenje; što si izostavio, zadržao i vidio. Nikad tekst tvojeg posla.
- **Ništa ne napušta tvoje računalo.**
- **Za uklanjanje:** isključi Tokensku dijetu; ono što čuva uklanja se s pohranom moda.

## Primjer

Na računalu na kojem je izgrađena, jedan je projekt pri prvom pokretanju uživo izmjeren ovako:

- neiskorišteno, po zahtjevu: **~15.6k tokena**: 21 ugrađeni alat (~3.6k), 15 MCP poslužitelja (~2.1k), upute 5 MCP poslužitelja (~2.2k), 46 skillova (~7.7k);
- tjedni trošak, po cijeni čitanja iz predmemorije, samo glavnog razgovora: **najmanje $13**;
- mjerenje je pročitalo 362 MB zapisa za otprilike dvije sekunde.

To su brojevi jednog računala, navedeni kao primjer: tvoji ovise o alatima, MCP poslužiteljima i skillovima koje imaš instalirane te o tome kako radiš. Mjerenja na kojima počiva Tokenska dijeta nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#tokenska-dijeta).

## Što još nema

- **Izostavljanje skillova, MCP uputa ili vrsta agenata:** samo izmjereno.
- **Zvuk ili obavijest za znak petlje** i gotova poruka zapetom agentu: ponovna reprodukcija naših vlastitih sesija našla je premalo zapetih krugova da bi to opravdala, pa je izgrađen samo znak.
- **Činjenice o okruženju naučene iz grešaka** (na primjer program koji nedostaje i oblik koji radi): planirano, ali prerijetko u našim vlastitim sesijama da bi se za sada gradilo.
- **Automatski način** koji izostavlja alat bez pritiska: nije planiran.
