# Agent Tree // Forge

**Vidite sve. Upravljajte svakim agentom. Trošite manje tokena.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalacija)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalacija)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalacija)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#pogledajte-na-delu)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#korišćenje)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#kako-se-ponaša)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#pogledajte-na-delu)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#korišćenje)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#baza-znanja)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokenska-dijeta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Vaš kontrolni centar za Claude Code.*

Posmatranje u realnom vremenu · Interaktivno upravljanje agentima · Izvorna integracija sa terminalom

**Agent Tree // Forge** je mod (plagin) za [Claude Code](https://claude.com/claude-code) koji u njegov terminal dodaje bočni panel uživo. Panel prikazuje sve što tekuća sesija pokreće kao jedno stablo: glavni razgovor, svakog podagenta i svako pokretanje workflow-a, kao i pozive advisora. Svaki dolazi sa svojim modelom, effortom, statusom, trenutnim alatom i potrošnjom konteksta, ispod zaglavlja sa kontekstom sesije, limitima korišćenja i cenom.

**Čemu služi**

**Vidite gde vam odlaze tokeni. Pa ih trošite manje.**

U dugoj Claude Code sesiji svaki zahtev ponovo plaća sve što nosi: uputstva projekta, spisak alata i ceo razgovor. Agent Tree // Forge pokazuje gde novac odlazi i odseca ono što nije potrebno.

| Funkcija | Šta nam je uštedela | Njena cena |
|---|---|---|
| [Baza znanja](#baza-znanja): malo jezgro; ostatak čita samo zadatak kome je potreban | **20% troška** tokom nedelje pravog rada ($123 od $604) | izvršavanja skillova, kada ih pokrenete |
| [Sažimanje na pragu](#sažimanje-na-pragu): na prozoru od 1M samostalno sažima pri 50% | **15–18% troška glavnih razgovora** u reprodukciji pravih zapisa (gornja granica) | jedan poziv za sažetak (kod nas oko $0.41, sa 452k tokena na 17k) |
| [Tokenska dijeta](#tokenska-dijeta): jednim pritiskom izostavlja ono što projekat nikad ne koristi | **oko 4.8k tokena iz svakog zahteva**, kod nas oko $9 nedeljno | ništa: ne poziva nijedan model |

Sve tri skraćuju različite delove zahteva (uputstva, razgovor, spisak alata), pa rade jedna uz drugu, ali su njihovi udeli od različitih celina i ne sabiraju se. Brojke dolaze iz našeg sopstvenog rada, a vaše se mogu razlikovati: zato optimizator baze znanja najpre iz sopstvenog rada vašeg projekta izračunava da li se podela isplati. Svako merenje je javno, sa metodom, troškom i greškama: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md).

**Pratite i upravljajte**
- **Šta Claude radi, uživo:** svaki agent, podagent i pokretanje workflow-a u jednom stablu, sa modelom, effortom, statusom i alatom koji trenutno pokreće.
- **Potrošnja na prvi pogled:** kontekstni prozor, limiti korišćenja od 5 sati i 7 dana sa vremenom reseta, procenjena cena i pozivi advisora.
- **Upravljanje iz panela:** promena modela, effort-a ili advisora sesije, izbor onoga što dobijaju novi podagenti, prebacivanje agenta koji radi na drugi model, slanje poruke agentu ili sažimanje jednim pritiskom.
- **Zaglavljen agent:** `↻3` pored agenta kada se ista greška vratila tri puta, pa ga vidite pre nego što potroši još tokena.
- **Uputstva projekta uvek ažurna:** skillovi koji iz samog rada postavljaju, proveravaju i dopunjuju bazu znanja koju Claude Code učitava u svaku sesiju.

**Gde i uz šta**
- Claude Code 2.1.328 ili noviji, u svom terminalskom interfejsu, na Windowsu, macOS-u ili Linuxu. Radi na mods API-ju Claude Code-a, koji je u ranom pristupu i može se menjati između izdanja.
- Panel se usidri pored razgovora u režimu preko celog ekrana kada je terminal dovoljno širok (oko 110 kolona); inače ga otvara `/tree` (pogledajte [Panel se ne pojavljuje?](#panel-se-ne-pojavljuje-ukucajte-tree)).
- Interfejs govori 24 jezika. Dolazi u sci-fi izgledu, Forge HUD-u, ili u klasičnom, sa opcionim zvukovima i obaveštenjima.

Samo posmatra i ništa ne menja dok u panelu ne izaberete nešto (ni alat koji Tokenska dijeta izostavlja, osim na vaš pritisak). Ne upućuje sopstvene pozive modelu: skillovi baze znanja i `/compact` rade u vašoj sesiji kada ih pritisnete, kada mod sažme razgovor na pragu (podrazumevano uključeno; isključuje se jednim prekidačem) ili, uz jednu od dve opcije koje su podrazumevano isključene, kada mod sam pokrene skill. Jedini mrežni poziv je dnevna provera sopstvenog ažuriranja, koju možete isključiti (pogledajte [Ažuriranja](#ažuriranja) i [PRIVACY.md](../PRIVACY.md)).

---

## Sadržaj

- [Šta je novo?](#šta-je-novo)
- [Pogledajte na delu](#pogledajte-na-delu)
- [Instalacija](#instalacija)
  - [Panel se ne pojavljuje? Ukucajte `/tree`](#panel-se-ne-pojavljuje-ukucajte-tree)
- [Kako se ponaša](#kako-se-ponaša)
- [Izgled i zvuk](#izgled-i-zvuk)
- [Obaveštenja na Windowsu](#obaveštenja-na-windowsu)
- [Korišćenje](#korišćenje)
- [Podešavanja](#podešavanja)
  - [Globalno ili samo ova sesija](#globalno-ili-samo-ova-sesija)
- [Ažuriranja](#ažuriranja)
- [Baza znanja](#baza-znanja)
- [Tokenska dijeta](#tokenska-dijeta)
- [Sažimanje na pragu](#sažimanje-na-pragu)
- [Optimizacija tokena](#optimizacija-tokena)
- [Razvoj](#razvoj)
- [Ključne reči](#ključne-reči)
- [Podržite projekat](#podržite-projekat)
- [Licenca](#licenca)

---

## Šta je novo?

Šta se promenilo u svakoj verziji, od najnovije, nalazi se u [RELEASE_NOTES.md](RELEASE_NOTES.sr.md). Vodiči za skillove baze znanja, Tokensku dijetu i stranicu konteksta takođe su u [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md), [TOKEN_DIET.md](TOKEN_DIET.sr.md), [CONTEXT.md](CONTEXT.sr.md), a kako merimo ono što štede, u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md).

## Pogledajte na delu

**Video snimak.** Kratak video snimak sa naracijom na engleskom prikazuje stablo agenata na delu. Klikom na sliku otvara se video na YouTube-u. Baza znanja, Tokenska dijeta i stranica konteksta imaju svaka svoj video u svom odeljku niže.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: stablo agenata, 1 minut 24 sekunde"></a></p>

**Stablo** (1:24). Svaki agent u jednom stablu, zaglavlje, agent koji čeka odobrenje ili zapne na grešci, upravljanje iz panela, pokretanje workflow-a.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD dok Claude radi: zaglavlje sa modelom, kontekstom, limitima i advisorom; stablo agenata sa kometom koja se spušta niz njegove linije; dnevnik u koji se upisuje najnoviji red"></p>

**Dok Claude radi.** Zaglavlje rezimira sesiju: model i effort, popunjenost konteksta, limite korišćenja i advisora. Ispod njega je svaki agent jedan red sa svojim modelom, trenutnim alatom i potrošnjom konteksta, a kroz linije stabla spušta se kometa. Agent koji stalno upada u istu grešku dobija žuti `↻` i broj (ovde istraživač, `↻4 · ista greška 4×`). Dnevnik na dnu ukucava ono što se upravo desilo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Panel za izbor koji se otvara ispod zaglavlja: model sesije, onaj koji se koristi je osvetljen"><br><b>Paneli za izbor.</b> <code>▾</code> otvara panel ispod zaglavlja: model, effort ili advisor sesije, ili ono što dobijaju novi podagenti. Izbor pokreće istu komandu koju biste sami ukucali (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), a zaglavlje je prikazuje kao na čekanju dok ne stupi na snagu.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panel za poruke na dnu panela: red za effort i poruka koja se ukucava agentu"><br><b>Poruka agentu.</b> <code>✎</code> u redu agenta otvara panel za poruke na dnu panela. Agent koji radi čita poruku pri sledećem koraku, a završeni se nastavlja sa njom, sa effortom izabranim iznad polja.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Pokretanje workflow-a kao jedan red sa agentima ispod njega i trakom odreda sa njihovim stanjima"><br><b>Pokretanja workflow-a.</b> Pokretanje workflow-a je jedan red: njegov naziv, agenti izbrojani po stanju, vreme i traka odreda sa njihovim stanjima. Agenti koji rade vise ispod njega, a pritisak na red prikazuje sve.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Prazno stablo sa radarom koji kruži pored reči Još nema podagenata"><br><b>Prazno stablo.</b> Dok ne krene prvi podagent, radar kruži pored „Još nema podagenata.“ Zaglavlje i dnevnik rade kao i uvek.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Stranica baze znanja: ono što svaka sesija učitava, presuda poslednje provere, dugmad skillova i podešavanja; brza provera čeka kraj kruga, radi i presuda prelazi u ostavi tako"><br><b>Stranica baze znanja.</b> <code>t</code>, pa <code>Baza znanja</code>: ono što svaka sesija učitava, presuda poslednje provere i šta se promenilo, sa dugmetom za svaki skill. Ovde <code>► brza</code> čeka kraj Claudeovog kruga, radi, a njena presuda prelazi iz „sredi ručno“ u „ostavi tako“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokenska dijeta: četiri nova predloga na stranici optimizacija, zatim njena stranica; izostavljaju se jedan server i jedan alat, a alat se vraća"><br><b>Tokenska dijeta.</b> <code>t</code>, pa <code>Tokenska dijeta</code>: ono što svaki zahtev nosi, a projekat nikad ne koristi. Ovde stranica optimizacija prikazuje <code>▲ 4 nova</code>; na stranici se jedan MCP server i jedan ugrađeni alat izostavljaju sa <code>► izostavi</code>, a alat se vraća sa <code>↺ vrati</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Sekvenca pokretanja: naslov se ukucava, sistemi javljaju OK, zatim se panel iscrtava"><br><b>Pokretanje.</b> Kad se panel prvi put otvori, Forge HUD se pokreće: naslov se ukucava, sistemi javljaju stanje, pa se panel iscrtava. Opcija Pokret, ili Claude Codeovo podešavanje smanjenog kretanja, umiruje ovo i svaki drugi efekat.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalacija

Iz terminala:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Unutar sesije:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Panel se ne pojavljuje? Ukucajte `/tree`

Panel se sam otvara samo kada sesija počne, u Claude Codeovom režimu preko celog ekrana, u terminalu širokom oko 110 kolona ili više. Svuda drugde isprva se ništa ne prikazuje, i to je očekivano:

- **Ukucajte `/tree` u prompt.** Otvara panel: pored razgovora u širokom terminalu preko celog ekrana, inače u liniji iznad prompta. `/tree close` ga zatvara, a `/tree` ga vraća.
- **Upravo instalirano unutar sesije koja radi?** Prvo pokrenite `/reload-plugins` ili ponovo pokrenite Claude Code, da se mod učita.
- **Nema komande `/tree`?** Ako to ime već koristi neki drugi plagin, komanda moda je `/forge-tree`.
- **Otvori pri pokretanju** (opcija, podrazumevano uključena; `o` u panelu ili `/config`) određuje da li se uopšte sam otvara.

## Kako se ponaša

Mod posmatra. Nešto menja samo kada to izaberete u panelu:
- model, effort ili advisor sesije (pokreće `/model`, `/effort` ili `/advisor` umesto vas, kao da ste ih ukucali);
- model i effort koje dobijaju novi podagenti, za sesiju;
- model podagenta koji radi, od njegovog sledećeg zahteva;
- poruku koju iz panela šaljete agentu i effort sa kojim ide;
- sopstvena podešavanja moda, na njegovoj stranici podešavanja (kao što ih postavlja `/config`);
- sažimanje razgovora, kada ga potvrdite u njegovom panelu (pokreće `/compact`, kao da je ukucan; krug koji radi drži ga do svog kraja);
- sažimanje na pragu koji postavite, sa uključenim prekidačem `Samo` (podrazumevano uključen; kada je isključen, umesto toga stiže savet; pogledajte [Sažimanje na pragu](#sažimanje-na-pragu));
- skill baze znanja, sa `►` na njegovoj stranici (pokreće skill, kao da je ukucan);
- dva podešavanja smernica baze znanja projekta (`AI/README.md`): režim učenja i ograničenja veličine, svako uz prethodnu rezervnu kopiju.

Samo tri opcije dozvoljavaju modu da sam nešto pokrene: dve skill baze znanja, obe podrazumevano isključene (pogledajte [Baza znanja](#baza-znanja)), i jedna sažimanje, podrazumevano uključena (pogledajte [Sažimanje na pragu](#sažimanje-na-pragu)). Svaki drugi hook prosleđuje svoj događaj nepromenjen, a tako i greška u modu.

## Izgled i zvuk

Dolazi u sci-fi izgledu, **Forge HUD-u**: naslovna traka sa statusnom lampom, označene šine između grupa, LED trake, glavna sesija kao ljubičasto jezgro u korenu stabla, paneli u ugaonim zagradama, neonska paleta i mornarsko plava ploča na tamnoj temi. I kreće se: kometa se spušta niz svaku liniju stabla, jezgro kuca dok Claude radi, novi redovi dnevnika sami se ukucavaju, ime novog agenta se materijalizuje, završeni bljesne, onaj koji nije uspeo ima smetnje, paneli se otvaraju, prolazi linija skeniranja, radar kruži nad praznim stablom, a panel se pokreće kada se prvi put otvori. Klasični izgled je jedna opcija dalje, a opcija Pokret umiruje sve to. Može i da pušta **sci-fi zvukove** za ono što se događa: poziv advisora, pokretanje, završetak, neuspeh ili čekanje agenta, kraj kruga, crvenu uzbunu, kontekst koji dostigne prag sažimanja, pokretanje panela. Podrazumevano su uključeni, osim poziva advisora i pokretanja novog agenta; svaki ima svoj prekidač.

Šalje i **obaveštenja** kroz sopstveni kanal obaveštenja Claude Code-a, pa stižu do vas i van terminala: kada vas agent čeka, agent ili pokretanje workflow-a ne uspe, pokretanje workflow-a se završi, glavni odgovor na vaš prompt bude gotov (ne kada ste ga zaustavili sa Esc, niti za krug koji je probudio zadatak u pozadini) ili se podigne crvena uzbuna. Jedna vrsta stiže najviše na svakih 10 sekundi (podešavanje Razmak na stranici obaveštenja: isključeno, 5, 10, 20, 30 ili 60 sekundi); ono što stigne u međuvremenu spaja se u sledeće. U Claude desktop aplikaciji obaveštenje se prikazuje samo ako se niste vratili u sesiju u roku od 20 sekundi (ili razmaka, ako je kraći); terminal ga prikazuje odmah, koliko mu kanal obaveštenja dozvoljava. Tamo gde Claude Code nema kanal u terminalu (na primer Windows Terminal), mod na Windowsu sam prikazuje obaveštenje kao Windows obaveštenje (pogledajte [Obaveštenja na Windowsu](#obaveštenja-na-windowsu)). Podrazumevano su uključena i svako ima svoj prekidač; stranica obaveštenja pokazuje šta je bilo sa poslednjim.

## Obaveštenja na Windowsu

Claude Code šalje obaveštenje kroz kanal koji navode njegova podešavanja (`/config` → Notifications). Kad je ostavljen na `auto`, taj kanal ne nalazi ništa u Windows Terminalu, pa se tamo sam od sebe nijedno obaveštenje ne bi prikazalo. U tom slučaju mod prikazuje svoja obaveštenja sam:

- **Kao Windows obaveštenje**, kroz Windows PowerShell, koji dolazi uz Windows 10 i 11 (nema modula za instalaciju). Windows ga navodi pod **Windows PowerShell**, sa naslovom `Agent Tree // Forge`.
- **Tiho**, jer za njega govore zvukovi samog moda (uz uključen Zvuk).
- **Jedno po vrsti** u centru za obaveštenja: novije zamenjuje starije, pa se ne gomilaju.
- **Odmah**: terminal nema „samo kada ste odsutni“, pa uz podrazumevane prekidače kraj svakog glavnog odgovora donosi jedno. Svaki događaj može se isključiti na stranici obaveštenja (`o`, pa `Događaji obaveštenja`).
- **Samo tamo gde Claude Code nema kanal**: nikad kada ste isključili obaveštenja u Claude Code-u, niti kada ste tamo izabrali kanal, na primer zvono terminala.
- **Windows odlučuje da li se baner prikazuje**: u režimu Ne uznemiravaj, ili sa isključenim obaveštenjima za Windows PowerShell, samo stiže u centar za obaveštenja.

Stranica obaveštenja pokazuje šta je bilo sa poslednjim pod svojim naslovom (`poslednje: ✓ poslato kao Windows obaveštenje`, ili zašto ništa nije prikazano), a `►` tamo odmah šalje probu bilo kog događaja.

## Korišćenje

- U režimu preko celog ekrana panel se otvara pored razgovora kada sesija počne, ako je terminal dovoljno širok (oko 110 kolona ili više).
- Inače, ili posle zatvaranja, otvorite ga sa `/tree`. Zatvorite ga sa `/tree close`.
- Pritisnite `ctrl+x tab` da fokusirate panel. Zatim:
  - `↑` / `↓` pomeraju se između dugmadi panela (red agenta ima dva ili tri: red, `✎` i model agenta koji radi).
  - `Enter` ili klik otvara zapis agenta u glavnom prikazu.
  - Red `main` vraća na razgovor.
  - `f` prikazuje ili sakriva završene agente.
  - `l` prikazuje ili sakriva dnevnik. I `f` i `l` pamte se za sledeće sesije.
  - `o` otvara stranicu podešavanja: svaka opcija moda, uključuje se ili menja korak po korak pritiskom (`uklj.`/`isklj.`, `− 5 +`), i jezik. Izbori idu u podešavanja Claude Code-a, kao što ih čuva `/config`, za svaku sesiju. Njen red `Zvučni događaji ▸` otvara stranicu zvukova: svaki zvuk sa `►` da se odmah čuje i sa sopstvenim prekidačem. Njen red `Događaji obaveštenja ▸` otvara stranicu obaveštenja: svako obaveštenje sa `►` da se odmah pošalje proba (toast kaže da li je poslata i kojim kanalom) i sa sopstvenim prekidačem.
  - `t` otvara stranicu optimizacija, red za svaki način da se potroši manje tokena. `Baza znanja` otvara stranicu baze znanja (pogledajte [Baza znanja](#baza-znanja)), a `Kontekst` stranicu konteksta: sažmi sada i prag od kog panel kaže da se sažimanje isplati (pogledajte [Sažimanje na pragu](#sažimanje-na-pragu)). Žuti `▲` pored `t` kaže da jednu od njih treba pogledati.
  - `h` otvara legendu; ona takođe kaže kako se zatvara panel (`/tree close`) i kako se ponovo otvara (`/tree`). Na stranici (podešavanja, zvukovi, obaveštenja, optimizacije, baza znanja, kontekst) `h` otvara pomoć te stranice, koja objašnjava svaki njen red i dugme.
  - Pomoć ili stranica viša od panela listaju se: `j` ide stranu dole, `k` stranu gore, a red `▲  ▼  9–16 / 34` iznad tastera radi isto. Ništa se ne izostavlja.
  - Na stranicama je ono što se može pritisnuti cijan: `►` odmah nešto pokreće, `●` označava vrednost koja se koristi, a `○` drugu, koju pritisak bira.
- `▾Opus 5.5 · ▾xhigh` u drugom redu: pritisnite model ili effort da u panelu ispod zaglavlja izaberete drugi. Panel umesto vas pokreće `/model` ili `/effort`, pa Claude Code takođe čuva izbor kao podrazumevani za nove sesije, kao kad ih sami ukucate. Dok ne stupi na snagu, red ga prikazuje kao na čekanju (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: pritisnite da izaberete advisora (Fable, Opus, Sonnet) ili da ga isključite; panel umesto vas pokreće `/advisor`.
- `▾47%` u redu konteksta: pritisnite da sažmete razgovor. Panel ispod zaglavlja kaže šta sažimanje čita i traži potvrdu (`► sažmi sada`); panel zatim umesto vas pokreće `/compact`. Dok Claude radi, čeka kraj kruga (`‖ na čekanju`), a zatim red kaže `sažimanje`. Gde je kontekst dostigao prag sažimanja, `▾` pulsira (pogledajte [Sažimanje na pragu](#sažimanje-na-pragu)).
- `agenti  model: ▾auto   effort: ▾auto`: ono što dobijaju novi podagenti, samo ova sesija. Ovde izabran model važi i tamo gde Claude traži drugi (ne i za forkove, nastavljena izvršavanja ili agente workflow-a). Ovde izabran effort ide uz svaki zahtev podagenata koji krenu posle; agenti koji već rade zadržavaju svoj. `/resume` vraća izbor sesije.
- `▾Haiku 5.5 · low` u redu podagenta koji radi: pritisnite model da tog agenta prebacite na drugi, od njegovog sledećeg zahteva (`auto` mu vraća njegov). Novi model ponovo čita kontekst agenta po sopstvenoj ceni. Ostatak reda i dalje otvara zapis agenta. Effort agenta koji radi ne može se menjati: Claude Code zadržava nivo sa kojim je njegovo izvršavanje počelo.
- `✎` u redu agenta: napišite tom agentu poruku. Na dnu panela otvara se uokvireni panel, sa effortom sa kojim se šalje (`auto` zadržava agentov) i ispod njega poljem od tri reda koje se pomera (`↑` / `↓` kreću se u njemu); `Enter` šalje, `Shift+Enter` počinje novi red, `×` zatvara. Agent koji radi čita je pri sledećem zahtevu; završeni se nastavlja sa njom. Dnevnik beleži svaku poslatu poruku; ona koja nije isporučena drži panel otvorenim i kaže zašto. Ono što ste ukucali ostaje dok je panel zatvoren.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` je pokretanje workflow-a: jedan red za celo izvršavanje, sa nazivom, kada je počelo (gde ima mesta), koliko je agenata pokrenulo i gde se nalaze, i njegovim vremenom. Ispod su agenti koji rade, čekaju ili nisu uspeli; završeni su samo prebrojani. Pritisnite red da prikažete sve njegove agente, i ponovo da ih sklopite (`f` prikazuje agente svih pokretanja). Opis skripte workflow-a nalazi se u liniji ispod. Dnevnik beleži kada pokretanje počne i kako se završi, ne svakog njegovog agenta. Agenti pokretanja ne primaju poruku ni promenu modela: u testu poruka poslata jednom od njih nije stigla do workflow-a, već je posle pokrenula drugo izvršavanje tog agenta.
- `+ još n` na dnu stabla, gde panel ne može da primi sve agente: pritisnite ga da listate celo stablo, red po agentu, dok zaglavlje i tasteri ostaju na mestu. `▲` i `▼` okreću stranu (svaka strana zadržava poslednji red prethodne), `×` vraća nazad. Kad se sve ponovo uklopi (viši panel, agenti koji završavaju), panel se sam vraća.
- `▾en` na kraju gornjeg reda je jezik panela. Pritisnite ga (klik, ili `ctrl+x tab`, strelice i `Enter`) i izaberite jedan od 24 u panelu koji se otvara ispod zaglavlja: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Izbor se pamti za svaku sesiju. Dok ne izaberete, panel prati Claude Codeovo podešavanje `language`, zatim jezik prikaza sistema, inače engleski.

| Znak | Značenje |
|---|---|
| `⠹` | radi (spiner je u boji modela) |
| `✓` | gotovo (zeleno) |
| `✗` | neuspešno |
| `■` | zaustavljeno (žuto) |
| `◌` | pokreće se (u boji modela) |
| `‖` | čeka |
| `○` | neaktivan (u boji modela) |
| `◆` | poziv advisora (alat na serveru; Claude odlučuje kada ga poziva). Odmah ispod reda konteksta, blok advisora prikazuje njegov model, koliko poziva su uputili glavna sesija i agenti, poslednji poziv (ko, pre koliko, koliko dugo) i prosečno trajanje poziva |
| `◆2` | pored agenta: dvaput je pitao advisora |
| `ctx` | udeo kontekstnog prozora kao vreme, skala token-weather: ☀ <25% žuto, ☁ <50% cijan, ☂ <75% plavo, ☇ <90% magenta, ↯ 90%+ crveno |
| `643.6k / 1M` | red konteksta: tokeni u upotrebi nad prozorom, kako ih piše traka token-weather |
| `▾47%` | udeo konteksta; pritisnite ga da sažmete razgovor (pokreće `/compact` kada potvrdite); pulsira gde se sažimanje isplati (savet za sažimanje) |
| `‖ na čekanju` / `sažimanje` | sažimanje koje ste tražili, čeka kraj kruga, pa radi; skill baze znanja prikazuje `‖ na čekanju`, zatim spiner, na isti način |
| `▲ +23.7k` / `▼` | kako je kontekst porastao ili se smanjio tokom poslednjeg glavnog kruga (sažimanje ga smanjuje) |
| `~` | udeo konteksta je lokalna procena: odmah posle pokretanja, `/resume`, `/clear` ili sažimanja, dok ga prvi odgovor ne izmeri |
| `≈$` | procena cene na strani klijenta, ne račun |
| `session` / `all` | korišćenje plana, red po prozoru (5 sati sesije; nedeljni, koji računa korišćenje svih modela): traka i iskorišćeni udeo (zeleno, žuto od 60%, crveno od 90%; oba su opcije), zatim kada se resetuje, lokalno vreme (drugi dan njegovim imenom: `petak 18:12`) i za koliko (`reset 16:24 · za 2h12min`). Uski paneli ih zovu `5h` i `7d`. Redovi se pojavljuju kada odgovor prijavi limite, i samo na pretplati; od početka sesije prikazuju se poslednji poznati, označeni sa `~` (već resetovani prozori izostavljeni), dok ih odgovor ne potvrdi. `/resume` ili `/clear` ih zadržava: pripadaju nalogu, ne sesiji |
| `▾en` | jezik panela; pritisnite ga da izaberete jedan od 24 |
| `▾Opus 5.5` / `▾xhigh` | model i effort sesije; pritisnite da ih promenite (pokreće `/model` / `/effort`) |
| `→ Sonnet` | model ili effort koji je panel tražio, dok ne stupi na snagu |
| `◆ ▾Fable 5.2` | advisor; pritisnite da ga promenite ili isključite (pokreće `/advisor`) |
| `agenti ▾auto` | ono što dobijaju novi podagenti, ova sesija: njihov model i effort |
| `▾Haiku 5.5` | u redu agenta koji radi: prebacuje njegov model od sledećeg zahteva |
| `▾→Sonnet` | prebacivanje agenta koji radi, dok sa njim nije otišao zahtev |
| `✎` | pored modela agenta: pošaljite mu poruku (završeni se nastavlja) |
| `▣` | pokretanje workflow-a, njegovi agenti ispod, u boji linije stabla (crveno kada nije uspelo); pritisnite da prikažete sve njegove agente |
| `× 6  4✓ 1⠹ 1✗` | agenti pokretanja workflow-a: koliko ih je pokrenuto, zatim koliko je gotovo (zeleno), radi (boja modela), nije uspelo (crveno); čeka `‖` i zaustavljeno `■` u žutom |
| `▲  ▼  9–16 / 34  ×` | celo stablo po stranicama, posle pritiska na `+ još n`: okreni stranu, koji se redovi vide od koliko, nazad |
| `▲  ▼  9–16 / 34` | pomoć ili stranica viša od panela; i `j` i `k` okreću stranu |
| `►` | na stranici: odmah nešto pokreće (skill, zvuk, probno obaveštenje, sažimanje) |
| `●` / `○` | na stranici: vrednost koja se koristi / druga, koju pritisak bira |
| `▲` pored `t` | jednu od stranica optimizacija treba pogledati: bazu znanja (premašeno ograničenje veličine, presuda koja traži rad, sažimanje iz kog se uči), Tokensku dijetu (novi predlozi) ili kontekst (savet za sažimanje) |
| `↻3` pored agenta | ista greška se vratila 3 puta u njegovim poslednjim pozivima (znak petlje Tokenske dijete; samo posmatra) |
| `· high` | effort, pored modela sesije i svakog agenta: low, med, high, xhigh, max (uski panel: lo, md, hi, xh, mx) |

## Podešavanja

Postavljaju se na stranici podešavanja panela (`o`) ili iz `/config`; oba ih čuvaju na isti način. **Globalna** su: Claude Code ih drži u vašim korisničkim podešavanjima (`~/.claude/settings.json`, pod `pluginConfigs`), za svaku sesiju i svaki projekat. Kopija pokrenuta sa `--plugin-dir` drži sopstvena (`forge-agent-tree@inline`), odvojeno od instalirane.

| Opcija | Podrazumevano | |
|---|---|---|
| Otvori pri pokretanju | uklj. | Otvara panel kada počne interaktivna sesija |
| Forge HUD | uklj. | Sci-fi izgled; isključeno: klasični izgled. Na svetloj ili ANSI temi zadržava imenovane boje Claude Code-a i ne crta ploču |
| Pokret | uklj. | Spiner dok Claude radi; svetlo koje trči po trakama od tri ili više ćelija i puls niz svaku liniju stabla, i u mirovanju. Podešavanje smanjenog kretanja Claude Code-a takođe ga isključuje |
| Širina | 56 | Kolone koje usidreni panel traži; širina povučena rukom pobeđuje |
| Redovi dnevnika | 5 | Koliko redova dnevnika panel prikazuje (0 do 20; uski prikaz najviše jedan); 0 sakriva dnevnik |
| Limiti: žuto od | 60 | Udeo (%) od kog traka sesije ili svih modela postaje žuta, a lampa HUD-a prikazuje CAUTION |
| Limiti: crveno od | 90 | Udeo (%) od kog postaje crvena, a lampa prikazuje CRITICAL; iznad žutog |
| Zvuk | uklj. | Svaki zvuk panela odjednom; svaki događaj ima svoj prekidač na stranici zvukova: agent gotov, greška agenta, agent čeka, kraj kruga, crvena uzbuna, sažimanje i pokretanje su uključeni, poziv advisora i pokretanje agenta isključeni. macOS ih pušta sam, Windows kroz PowerShell, Linux kroz `paplay` ili `aplay` |
| Obaveštenja | uklj. | Svako obaveštenje odjednom, kroz kanal obaveštenja Claude Code-a (`/config`); svaki događaj ima svoj prekidač na stranici obaveštenja, svi uključeni: agent čeka, greška, workflow gotov, kraj kruga, crvena uzbuna; a Razmak tamo, podrazumevano 10 sekundi, određuje koliko često najviše stiže jedna vrsta. Tekst navodi agenta, pokretanje workflow-a ili početak vašeg prompta. Na Windowsu, gde Claude Code nema kanal u terminalu, mod ga prikazuje kao Windows obaveštenje kroz PowerShell (pogledajte [Obaveštenja na Windowsu](#obaveštenja-na-windowsu)) |
| Red iznad prompta | uklj. | Dok je panel zatvoren, red iznad prompta čita se kao token-weatherov, sa kontekstnom trakom panela tamo gde token-weather crta svoj grafikon, a za njim agenti koji rade: `☁ Oblačno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k prethodni krug  ⠹ 2 radi · 1 čeka`. Gde je i token-weatherov red prisutan, ovaj zadržava samo agente koji rade |
| Automatsko ažuriranje | uklj. | Jednom dnevno kopija instalirana iz marketplace-a proverava GitHub za noviju verziju i instalira je (pogledajte [Ažuriranja](#ažuriranja)) |
| Baza znanja: provera preko | skripta | Kako provera baze znanja broji kada je pokrene njena stranica: `skripta` (Node; tačno, manje tokena) ili `model` (bez Node; više tokena, manje tačno). `isklj.` ne prikazuje žive brojeve na stranici, samo one iz poslednjeg izveštaja, i nema automatike (pogledajte [Baza znanja](#baza-znanja)) |
| Baza znanja: automatika | uklj. | Ponovo broji brojeve stranice baze znanja pri pokretanju, posle kruga koji je izmenio datoteku baze znanja i na svom tajmeru; problem stavlja žuti `▲` pored `t`. Samo čita datoteke i ne troši tokene |
| Baza znanja: tajmer | 10 | Sa uključenom automatikom broji i na svakih toliko minuta (0, 5, 10 ili 30), da se vidi i izmena napravljena u drugom uređivaču |
| Baza znanja: samostalna provera | isklj. | Sa uključenom automatikom, pri novom problemu mod sam pokreće brzu proveru, jednom za svako stanje baze znanja, kada je Claude neaktivan. Troši tokene |
| Baza znanja: učenje posle sažimanja | isklj. | Pošto se razgovor sažme, mod sam pokreće učenje na kraju kruga, jednom po sažimanju. Troši tokene |
| Tokenska dijeta | uklj. | Meri ono što svaki zahtev nosi, a ovaj projekat nikad ne koristi, iz lokalnih zapisa projekta; bez tokena (pogledajte [Tokenska dijeta](#tokenska-dijeta)) |
| Tokenska dijeta: znak petlje | uklj. | `↻n` pored agenta kada se ista greška vratila n puta u njegovih poslednjih 40 poziva; samo posmatra |
| Tokenska dijeta: izostavljanje alata | uklj. | Predlaže alate i MCP servere koje projekat nikad nije koristio; `► izostavi` jedan izvlači iz sesija ovog projekta, `↺ vrati` ga vraća. Isključeno: ništa se ne predlaže ni izostavlja |
| Sažimanje: prag | 50 | Na kraju kruga, od ovog udela (%) kontekstnog prozora, panel kaže da se sažimanje isplati: `▾` u zaglavlju pulsira, a zvuk i toast stižu jednom. Od 20 do 90 u koracima od 5, ili isključeno; nikad pre nego što kontekst poraste 200k tokena iznad poslednje osnove (pogledajte [Sažimanje na pragu](#sažimanje-na-pragu)) |
| Sažimanje: samo | uklj. | Na pragu mod sam pokreće `/compact` na kraju kruga, umesto saveta; nikad dok radi podagent ili pokretanje workflow-a. Košta jedan poziv za sažetak, a detalji se gube |
| Sažimanje: toast | uklj. | Toast saveta, jednom po ciklusu; nijedan dok mod sažima sam. Njegov zvuk je na stranici zvukova (`Sažimanje`) |

### Globalno ili samo ova sesija

Šta panel postavlja i koliko traje:

| Čuva se | Šta | Gde |
|---|---|---|
| **Globalno**, svaka sesija | gornja podešavanja | korisnička podešavanja Claude Code-a (`pluginConfigs`) |
| | jezik panela (`▾en`) | sopstvena pohrana moda |
| | model sesije (`▾Opus 5.5`), effort (`▾xhigh`) i advisor (`◆ ▾Fable`) | podešavanja Claude Code-a: panel pokreće `/model`, `/effort` i `/advisor`, koji ih čuvaju kao podrazumevane za nove sesije |
| | da li se završeni agenti (`f`) i dnevnik (`l`) prikazuju | sopstvena pohrana moda |
| | kada je poslednja provera ažuriranja radila (jednom dnevno, pogledajte [Ažuriranja](#ažuriranja)) | sopstvena pohrana moda |
| **Ovaj projekat** | režim učenja i ograničenja veličine baze znanja | smernice projekta, `AI/README.md`, koje menja stranica baze znanja (sa rezervnom kopijom pod `AI/.kb/`); dele ih svi koji rade na projektu čim se commit-uje |
| | koje je stanje baze znanja mod sam proverio (Baza znanja: samostalna provera) | sopstvena pohrana moda, po fascikli projekta |
| | merenje Tokenske dijete, alati koje ste izostavili ili zadržali | sopstvena pohrana moda, po fascikli projekta |
| **Samo ova sesija** | model i effort koje dobijaju novi podagenti (`agenti  model: ▾auto   effort: ▾auto`) | sopstvena pohrana moda, po sesiji: `/resume` ih vraća, nova sesija počinje sa `auto` |
| | podagent koji radi prebačen na drugi model | taj agent, dok radi |
| | effort poslat sa porukom podagentu | sledeći zahtevi tog agenta |
| | podešavanja sažimanja, gde na stranici konteksta važi `Ova sesija` (podrazumevano) | evidencija sesije: `/resume` ih vraća; nova sesija počinje sa kopijom globalnih |
| | pokretanja workflow-a otvorena ili sklopljena, prikaz koji se vidi (stablo, pomoć, stranica) | do kraja sesije |

## Ažuriranja

Claude Code ažurira plaginove iz marketplace-a samo tamo gde taj marketplace ima uključeno automatsko ažuriranje, a za marketplace-e koji nisu zvanični ono je isključeno. Zato mod proverava sam:

- **Kada:** jednom dnevno, kad počne interaktivna sesija; nikad ne zadržava pokretanje.
- **Kako:**
  1. `claude plugin list --json` kaže mu instaliranu verziju i da li je došla iz marketplace-a. Kopija pokrenuta iz fascikle (`--plugin-dir`) nikad se ne ažurira.
  2. Jedan zahtev čita verziju u `plugin.json` repozitorijuma na GitHubu.
  3. Samo kada je ona viša, pokreće `claude plugin update forge-agent-tree@<marketplace>`.
- **Posle:** obaveštenje kaže da je nova verzija instalirana; `/reload-plugins` ili ponovno pokretanje je učitava. Ako ažuriranje ne uspe, obaveštenje daje komandu koju treba pokrenuti ručno, a ta verzija se ne pokušava ponovo.
- **Isključivanje:** opcija Automatsko ažuriranje (stranica podešavanja ili `/config`), ili bilo koja od ovih postavljenih promenljivih: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privatnost:** šta provera šalje i kome nalazi se u [PRIVACY.md](../PRIVACY.md).

Claude Codeovo automatsko ažuriranje može se uključiti i za ovaj marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Baza znanja

Claude Code učitava datoteku sa uputstvima projekta (`CLAUDE.md` i ono što uvozi) u svaku sesiju i svakog agenta koga pokrene. Mod donosi četiri skilla koji tu datoteku drže malom i ažurnom:

- **`forge-kb-init`** postavlja malo jezgro (`AGENTS.md`) sa mapom datoteka tema, koje zadatak čita samo kada mu trebaju, smernice i pravilo učenja. Postavlja nekoliko pitanja, predlaže datoteke i upisuje ih tek pošto odobrite. Nikad ništa ne prepisuje.
- **`forge-kb-check`** proverava veličinu, ponavljanja, zastareli tekst, protivrečnosti i mrtve reference, i kaže da li treba ostaviti tako, srediti ili podeliti. Samo čita.
- **`forge-kb-learn`** čuva ono što je sesija naučila, po strogoj meri i sa dokazima. Upisuje samostalno i beleži to, ili prvo predlaže, kako kažu smernice projekta.
- **`forge-kb-optimize`** deli jezgro tamo gde se isplati: prvo procenjuje, iz nedavnih zadataka samog projekta, šta napušta jezgro naspram onoga što bi zadaci čitali nazad, i premešta tekst reč po reč samo gde se ravnoteža isplati. Takođe deli datoteke tema koje su preko svog ograničenja veličine, za jedan nivo i po odeljcima, sređuje ono što je provera našla, a na zahtev prolazi kroz svaki red. Upisuje tek pošto odobrite, uz rezervnu kopiju.

Pritisnite `t`, pa `Baza znanja`. Stranica prikazuje ono što svaka sesija učitava, presudu poslednje provere i šta se od tada promenilo, sa dugmetom za svaki skill, kao i režim učenja i ograničenja veličine iz smernica. Dok baza znanja nije postavljena, na njenom mestu blok `Prvi koraci` numeriše korake i označava onaj koji treba preduzeti. Pokretanje je običan krug vaše sesije i troši tokene. Ništa ne radi samo od sebe osim ako uključite jednu od dve opcije.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: baza znanja, 1 minut 19 sekundi"></a></p>

**Baza znanja** (1:19). Init pita i predlaže, provera daje presudu, rad je dopunjuje, a optimizator planira podelu.

Sve o njoj, od prvog postavljanja do presuda, nalazi se u [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sr.md).

## Tokenska dijeta

Svaki zahtev nosi alate sesije, spisak alata koje može da učita na zahtev, uputstva MCP servera i spisak skillova, koristio ih posao ili ne. Tokenska dijeta iz sesija samog projekta na vašem računaru meri šta svaki zahtev nosi, a projekat nikad ne koristi, u tokenima po zahtevu i kao nedeljni trošak.

- **Alati i MCP serveri** koje nijedna sesija nije koristila u najmanje 10 sesija tokom dve nedelje se predlažu: `► izostavi` jedan izvlači iz sesija ovog projekta, `✕ zadrži` zaustavlja predlog, `↺ vrati` ga vraća. Razgovor koji traje zadržava svoje alate do sledećeg sažimanja, pa mu keš ostaje.
- **Znak petlje:** `↻3` pored agenta kada se ista greška vratila tri puta u njegovim poslednjim pozivima. Samo posmatra.
- **Nema poziva modelu, nema tokena, nijedna datoteka se ne upisuje.** Radna površina, vaši sopstveni alati i veb nikad se ne predlažu.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokenska dijeta, 1 minut 34 sekunde"></a></p>

**Tokenska dijeta** (1:34). Šta svaki zahtev nosi, a projekat to nikad ne koristi: izostavlja se jednim pritiskom i jednako lako vraća.

Pritisnite `t`, pa `Tokenska dijeta`. Sve o njoj nalazi se u [TOKEN_DIET.md](TOKEN_DIET.sr.md).

## Sažimanje na pragu

Svaki zahtev čita ceo razgovor iz keša prompta. Na prozoru od 1M razgovor može da naraste na stotine hiljada tokena pre nego što ga Claude Code sam sažme (blizu granice prozora ili posle otprilike sat vremena neaktivnosti), a svaki zahtev plaća za sve to. Sažimanje umesto njega ostavlja sažetak, pa zahtevi posle njega nose manje.

- **Podrazumevano samostalno:** na kraju kruga, gde je kontekst dostigao prag (podrazumevano 50%), mod sam pokreće `/compact`, bez zvuka i toasta; dnevnik to beleži.
- **Savet, uz prekidač:** sa isključenim `Samo` umesto toga pulsira `▾` u zaglavlju, stranica konteksta kaže koliko sažimanje sada štedi po zahtevu, a zvuk i toast stižu jednom. Vi odlučujete: red `Kontekst` na toj stranici sažima posle potvrde.
- **Samo gde se isplati:** nikad pre nego što kontekst poraste 200k tokena iznad poslednje osnove (onoga što je zahtev nosio odmah posle poslednjeg sažimanja), nikad iznad 90% (prvo dolazi sopstveno sažimanje Claude Code-a), ne dok radi podagent ili pokretanje workflow-a, i ne u roku od 10 minuta od poslednjeg sažimanja. Na prozoru od 200k ovo skoro nikad ne važi, a sopstveno sažimanje Claude Code-a tamo je dovoljno.
- **Globalno ili ova sesija:** važe sopstvene opcije ove sesije (podrazumevano) ili globalne opcije (`/config`). Na početku sesije oba su ista, a sesija ih zadržava kroz `/resume`. Promena napravljena na stranici ostaje u ovoj sesiji; da biste ih promenili za nove sesije, prvo izaberite `Globalno` ili ih podesite u `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: stranica konteksta, 1 minut 4 sekunde"></a></p>

**Stranica konteksta** (1:04). Gde razgovor stoji, sažimanje na pragu na kraju kruga ili samo savet.

Sažimanje košta jedan poziv za sažetak, a detalji se gube: Claude će možda ponovo čitati datoteke. Pritisnite `t`, pa `Kontekst`. Sve o njemu nalazi se u [CONTEXT.md](CONTEXT.sr.md); kako smo ga procenili na pravim zapisima, u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md#sažimanje-na-pragu).

## Optimizacija tokena

Radimo na načinima da se potroši manje tokena bez lošijih odgovora.

- **Optimizacija baze znanja** drži malim ono što svaka sesija učitava: jezgro i datoteke tema koje se čitaju samo kada ih zadatak traži. Postavljanje, provera, učenje i optimizator dolaze uz mod (pogledajte [Baza znanja](#baza-znanja)); metod radi i ručno.
- **Tokenska dijeta** meri ono što svaki zahtev nosi, a projekat nikad ne koristi, i jednim pritiskom izostavlja neiskorišćene alate (pogledajte [Tokenska dijeta](#tokenska-dijeta)).
- **Sažimanje na pragu** sažima razgovor čim se sažimanje isplati (podrazumevano uključeno), ili, kada je taj prekidač isključen, kaže kada se isplati (pogledajte [Sažimanje na pragu](#sažimanje-na-pragu)).
- **Saveti za delegiranje** su još u fazi istraživanja. Kad se zadatak može podeliti, model bi delove prepuštao podagentima, svakog na modelu i nivou effort-a koji odgovaraju delu.

Dokumentujemo to otvoreno: metod, merenja, troškovi i greške nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sr.md).

## Razvoj

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Datoteke:
- `hooks/register.tsx`: hookovi.
- `hooks/model.ts`: promene stanja kao čiste funkcije.
- `hooks/layout.ts`: panel kao redovi prilagođeni njegovim kolonama i redovima.
- `hooks/format.ts`: imena, brojevi i širine; vremena na jeziku panela.
- `hooks/words.ts` i `hooks/langs-*.ts`: reči panela na svakom od njegovih 24 jezika.
- `hooks/update.ts`: dnevna provera ažuriranja, kao čiste odluke.
- `hooks/kb/`: odluke baze znanja kao čiste funkcije, koje dele skripte skillova i panel.
- `scripts/`: Node ulaz skillova (Node 22.18 ili noviji); samo čita i upisuje datoteke.
- `skills/forge-kb-*/`: skillovi baze znanja.
- `types/index.d.ts`: ugovor `$.state`.

## Ključne reči

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Podržite projekat

**Agent Tree // Forge** razvija se i održava nezavisno i besplatan je.

Ako vam ovaj plagin štedi vreme razvoja, pomaže vašem poslu ili olakšava svakodnevni rad, razmislite da repozitorijumu na GitHubu date ⭐.

- ⭐ [Označite repozitorijum zvezdicom](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Podelite povratne informacije i iskustva
- 🐛 [Prijavite greške i predložite poboljšanja](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Preporučite plagin drugim programerima
- ☕ Razmislite o sponzorisanju njegovog daljeg razvoja

I obična GitHub zvezdica je smislen način da se zahvalite.

**Otvoreni kod je besplatan za korišćenje, ali nije besplatan za stvaranje i održavanje.**

---

## Licenca

Apache-2.0
