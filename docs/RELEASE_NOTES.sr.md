# Beleške o izdanjima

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
