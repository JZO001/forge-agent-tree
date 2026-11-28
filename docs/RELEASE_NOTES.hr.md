# Bilješke o izdanjima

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
