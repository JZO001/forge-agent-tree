# Bilješke o izdanjima

## 0.2.0 (2026-11-29)

Skillovi baze znanja, stranica optimizacija, tokenska dijeta i sažimanje iz panela.

- **Skillovi baze znanja:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` i `/forge-kb-optimize` postavljaju, provjeravaju, šire i dijele datoteke s uputama koje Claude Code učitava u svaku sesiju (vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md)).
- **Stranica optimizacija** (`t`): redak za svaku tehniku, bazu znanja, kontekst i tokensku dijetu, a svaki otvara svoju stranicu.
- **Stranica baze znanja:** što svaka sesija učitava, presuda zadnje provjere, gumb za svaki skill, vođeni početak za novu bazu znanja, ograničenja veličine svakog projekta i opcije da sama provjerava ili uči (po zadanome isključene, jer troše tokene).
- **Tokenska dijeta:** mjeri što svaki zahtjev nosi, a projekt to ne koristi, te jednim pritiskom izostavlja neiskorištene alate i MCP poslužitelje (`► izostavi`, `↺ vrati`). Agent koji stalno nailazi na istu grešku dobiva žuti `↻` i broj (vidi [TOKEN_DIET.md](TOKEN_DIET.hr.md)).
- **Dokazi za pravila:** učenje piše mali detektor za svako pravilo koje doda, a provjera javlja pravila koja nedavne sesije proturječe.
- **Sažimanje iz panela:** `▾` ispred udjela konteksta otvara potvrdu, `► sažmi sada`.
- **Sažimanje na pragu:** stranica konteksta pokazuje kada se sažimanje isplati. Po zadanome panel daje savjet (`▾` pulsira, jednom se oglasi zvuk i obavijest); kad je prekidač uključen, mod sažima sam na kraju kruga. Postavke mogu biti globalne ili vlastite za ovu sesiju.
- **Svaka stranica ima vlastitu pomoć,** a svaka pomoć ili stranica viša od panela listaju se tipkama `j` i `k`.
- **Boje stranica:** ono što se može pritisnuti cijan je sa svojim znakom; rezultat poprima boju onoga što znači.
- **Svjetlo koje trči po trakama** vrlo je svijetla nijansa boje same trake, pa se lakše vidi.
- **Sažimanje se prepoznaje bez kvačenja na `session.compact`,** pa kvačica drugog dodatka na taj događaj više ne donosi obavijest pri svakom sažimanju.
- **Vodiči** su preseljeni u `docs/` i prevedeni na svih 24 jezika panela, a tako i README, s retkom jezika na vrhu; pomoć stranice povezuje svoj vodič na jeziku panela.

## 0.1.1 (2026-11-23)

Ispravci nakon probe uživo prvog izdanja, uz novi jezik.

- **Promjene teme odmah stižu u HUD.** Izgled (tema, smanjeno kretanje) čita se svake sekunde, pa `/theme` mijenja boje Forge HUD-a unutar sekunde, a ne tek nakon do 10.
- **Redak iznad prompta** (dok je panel zatvoren) prepisuje se nakon token-weatherova retka: riječ o vremenu, udio konteksta, sparkline i promjena zadnjeg kruga, s trakom konteksta umjesto token-weatherovih pruga. Kad je na zaslonu token-weatherov vlastiti redak, naš se povlači; dio s agentima prikazuje se samo dok nešto radi ili čeka.
- **Listanje tipkovnicom drži prsten fokusa na gumbima za listanje.** Ponovljeni pritisak na `▼` listanje nastavlja, `+ još n` stiže na `▼`, a prsten više ne skače na `✎` retka ni na redak tipki.
- **Nova postavka, Razmak obavijesti** (stranica obavijesti i `/config`): vrijeme između dvije obavijesti iste vrste, `0`, `5`, `10` (zadano), `20`, `30` ili `60` s. Prije je bio fiksnih 30 s, što je drugi „Kraj kruga” držalo predugo. Zadrška domaćina prati razmak.
- **Kraj glavnog kruga obavještava i oglašava se samo za krug koji si ti pokrenuo.** Pritisak na Esc, buđenje zadatka u pozadini ili zakazanog prompta završava krug tiho.
- **Posao koji prelazi preko `/clear` ili `/resume` više se ne gubi.** Pokretanja workflowa koja su u tijeku (cijela, s njihovim završenim agentima) i agenti koji rade sele u novo stablo.
- **Agent koji čeka tvoje dopuštenje sada se prikazuje kao da čeka.** Popis motora prijavljuje takvog agenta kao aktivnog tijekom cijelog dijaloga, pa je redak zadržavao spinner. Sada redak oko sekundu nakon otvaranja dijaloga prikazuje žuti `‖` koji treperi, uz unos u dnevnik, sonar i obavijest „Agent čeka”, a vraća se na rad kad odgovoriš. U automatskom načinu odluke klasifikatora ne prikazuju čekanje.
- **Hrvatski** (`hr`) pridružuje se jezicima: ukupno 24.
- Bilješke o izdanjima (ova datoteka) i redak verzije u pomoći.

## 0.1.0 (2026-11-20)

Prvo izdanje.

- Bočni panel **Agent Tree // Forge**: agenti sesije kao živo stablo, sa zaglavljem (model, effort, kontekst, limiti, advisor, tim), dnevnikom i retkom tipki.
- Paneli za odabir glavnog modela, efforta i advisora, za nove podagente i za aktivnog podagenta; poruke podagentu.
- Pokretanja workflowa kao po jedan redak, sklopljena ili otvorena; cijelo stablo stranicu po stranicu.
- Izgled Forge HUD sa svojim kretanjem i sci-fi zvukovi.
- Obavijesti (kanal same osobe, Windows obavijest gdje ga Claude Code nema), svaki događaj s vlastitim prekidačem.
- 23 jezika, svijetla i tamna tema, prekidač smanjenog kretanja.
- Neobavezna dnevna provjera novije verzije, isključuje se postavkom Automatsko ažuriranje.
