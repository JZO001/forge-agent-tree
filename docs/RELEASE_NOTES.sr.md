# Beleške o izdanjima

## 0.2.0 (2026-11-29)

Skillovi baze znanja, stranica optimizacija, Tokenska dijeta i sažimanje iz panela.

- **Skillovi baze znanja:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` i `/forge-kb-optimize` postavljaju, proveravaju, dopunjuju i dele datoteke sa uputstvima koje Claude Code učitava u svaku sesiju (vidi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md)).
- **Stranica optimizacija** (`t`): red za svaku tehniku, bazu znanja, kontekst i Tokensku dijetu, svaki otvara svoju stranicu.
- **Stranica baze znanja:** ono što učitava svaka sesija, ocena poslednje provere, dugme za svaki skill, vođen početak za novu bazu znanja, ograničenja veličine svojstvena svakom projektu i opcije za samostalnu proveru ili učenje (podrazumevano isključene, jer koštaju tokene).
- **Tokenska dijeta:** meri ono što svaki zahtev nosi, a projekat to nikad ne koristi, i neiskorišćene alate i MCP servere izostavlja jednim pritiskom (`► izostavi`, `↺ vrati`). Agent koji stalno upada u istu grešku dobija žuti `↻` i broj (vidi [TOKEN_DIET.md](TOKEN_DIET.sr.md)).
- **Dokazi za pravila:** učenje za svako dodato pravilo piše mali detektor, a provera javlja pravila kojima poslednje sesije protivreče.
- **Sažimanje iz panela:** `▾` ispred udela konteksta otvara potvrdu, `► sažmi sada`.
- **Sažimanje na pragu:** stranica konteksta pokazuje kada se sažimanje isplati. Podrazumevano panel samo nagovesti (`▾` pulsira, jednom se oglasi zvuk i pojavi obaveštenje); sa uključenim prekidačem mod sažima sam na kraju kruga. Podešavanja mogu biti globalna ili svojstvena ovoj sesiji.
- **Svaka stranica ima svoju pomoć,** a svaka pomoć i stranica viša od panela listaju se tasterima `j` i `k`.
- **Boje stranica:** ono što može da se pritisne je cijan sa svojim znakom; rezultat dobija boju onoga što znači.
- **Trčeće svetlo traka** je veoma svetla nijansa sopstvene boje trake, lakše se vidi.
- **Sažimanje se primećuje bez kačenja na `session.compact`,** pa kuka drugog dodatka na taj događaj više ne donosi obaveštenje pri svakom sažimanju.
- **Vodiči** su prešli u `docs/` i prevedeni su na svih 24 jezika panela, kao i README, sa redom jezika na vrhu; pomoć stranice povezuje vodič na jeziku panela.

## 0.1.1 (2026-11-23)

Ispravke posle probe uživo prvog izdanja, plus novi jezik.

- **Promene teme odmah stižu do HUD-a.** Izgled (tema, smanjeno kretanje) čita se svake sekunde, pa `/theme` prebojava Forge HUD u roku od sekunde umesto do 10.
- **Red iznad prompta** (sa zatvorenim panelom) prepisuje se posle reda token-weathera: reč o vremenu, udeo konteksta, sparkline i promena poslednjeg kruga, sa trakom konteksta umesto token-weatherovih pruga. Kad je na ekranu token-weatherov red, naš se povlači; deo o agentima prikazuje se samo dok nešto radi ili čeka.
- **Listanje tastaturom drži fokus na dugmadima za listanje.** Ponovljeni pritisak na `▼` lista dalje, `+ još n` sleće na `▼`, a prsten fokusa više ne skače na `✎` reda ni na red tastera.
- **Nova opcija, Razmak obaveštenja** (stranica obaveštenja i `/config`): vreme između dva obaveštenja iste vrste, `0`, `5`, `10` (podrazumevano), `20`, `30` ili `60` s. Ranije je bilo fiksnih 30 s, što je drugo „Kraj kruga“ držalo predugo. Zadržavanje domaćina prati razmak.
- **Kraj glavnog kruga obaveštava i zvuči samo za krug koji ste vi pokrenuli.** Pritisak na Esc, ili buđenje zadatka u pozadini ili zakazanog prompta, završava krug tiho.
- **Rad koji traje preko `/clear` ili `/resume` više se ne gubi.** Pokretanja workflow-a koja rade (cela, sa završenim agentima) i agenti koji rade prelaze u novo stablo.
- **Agent koji čeka vašu dozvolu sada se prikazuje kao da čeka.** Spisak motora prijavljuje takvog agenta kao da radi tokom celog dijaloga, pa je red zadržavao spiner. Sada red prikazuje žuti `‖` koji trepće oko sekundu posle otvaranja dijaloga, sa unosom u dnevniku, sonarom i obaveštenjem „Agent čeka“, i vraća se na rad kada odgovorite. U auto režimu odluke klasifikatora ne prikazuju čekanje.
- **Hrvatski** (`hr`) se pridružuje jezicima: ukupno 24.
- Beleške o izdanjima (ova datoteka) i red sa verzijom u pomoći.

## 0.1.0 (2026-11-20)

Prvo izdanje.

- Bočni panel **Agent Tree // Forge**: agenti sesije kao stablo uživo, sa zaglavljem (model, effort, kontekst, limiti, advisor, tim), dnevnikom i redom tastera.
- Paneli za izbor glavnog modela, effort-a i advisora, za nove podagente i za podagenta koji radi; poruke podagentu.
- Pokretanja workflow-a kao po jedan red, sklopljena ili otvorena; celo stablo po stranicama.
- Izgled Forge HUD sa svojim kretanjem i sci-fi zvukovima.
- Obaveštenja (sopstveni kanal osobe, Windows obaveštenje tamo gde ga Claude Code nema), svaki događaj sa svojim prekidačem.
- 23 jezika, svetla i tamna tema, prekidač za smanjeno kretanje.
- Opciona dnevna provera novije verzije, isključuje se opcijom Automatsko ažuriranje.
