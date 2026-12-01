# Agent Tree // Forge

**Vidi sve. Upravljaj svakim agentom. Troši manje tokena.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalacija)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalacija)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalacija)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#pogledaj-na-djelu)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#uporaba)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#kako-se-ponaša)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#pogledaj-na-djelu)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#uporaba)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#baza-znanja)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokenska-dijeta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Tvoj kontrolni centar za Claude Code.*

Praćenje u stvarnom vremenu · Interaktivno upravljanje agentima · Izvorna integracija s terminalom

**Agent Tree // Forge** je mod (dodatak) za [Claude Code](https://claude.com/claude-code) koji njegovu terminalu dodaje živi bočni panel. Panel prikazuje sve što trenutačna sesija pokreće kao jedno stablo: glavni razgovor, svakog podagenta i svako pokretanje workflowa te pozive advisora. Svaki dolazi sa svojim modelom, effortom, stanjem, trenutačnim alatom i iskorištenošću konteksta, a iznad njih je zaglavlje s kontekstom sesije, limitima korištenja i troškom.

**Čemu služi**

**Vidi kamo ti odlaze tokeni. Pa ih troši manje.**

U dugoj sesiji Claude Codea svaki zahtjev iznova plaća sve što nosi: upute projekta, popis alata i cijeli razgovor. Agent Tree // Forge pokazuje kamo odlazi novac i reže ono što nije potrebno.

| Značajka | Što nam je uštedjela | Njezina cijena |
|---|---|---|
| [Baza znanja](#baza-znanja): mala jezgra; ostatak čita samo zadatak kojemu je potreban | **20% troška** tijekom tjedna stvarnog rada ($123 od $604) | izvođenja skillova, kad ih pokreneš |
| [Sažimanje na pragu](#sažimanje-na-pragu): na prozoru od 1M samostalno sažima pri 50% | **15–18% troška glavnih razgovora** u ponovnom izvođenju stvarnih zapisa (gornja granica) | jedan poziv za sažetak (kod nas oko $0.41, s 452k tokena na 17k) |
| [Tokenska dijeta](#tokenska-dijeta): jednim pritiskom izostavlja ono što projekt nikad ne koristi | **oko 4.8k tokena iz svakog zahtjeva**, kod nas oko $9 tjedno | ništa: ne poziva nijedan model |

Sve tri skraćuju različite dijelove zahtjeva (upute, razgovor, popis alata), pa rade jedna uz drugu, ali su njihovi udjeli od različitih cjelina i ne zbrajaju se. Brojke dolaze iz našeg vlastitog rada, a tvoje se mogu razlikovati: zato optimizator baze znanja najprije iz vlastitog rada tvojeg projekta izračunava isplati li se podjela. Svako je mjerenje javno, s metodom, troškom i pogreškama: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md).

**Prati i upravljaj**
- **Što Claude radi, uživo:** svaki agent, podagent i pokretanje workflowa u jednom stablu, s modelom, effortom, stanjem i alatom koji upravo pokreće.
- **Potrošnja na prvi pogled:** kontekstni prozor, limiti korištenja od 5 sati i 7 dana s vremenom resetiranja, procijenjeni trošak i pozivi advisora.
- **Upravljanje iz panela:** promijeni model, effort ili advisora sesije, odaberi što dobivaju novi podagenti, prebaci aktivnog agenta na drugi model, pošalji agentu poruku ili sažmi jednim pritiskom.
- **Zaglavljen agent:** `↻3` pokraj agenta kad se ista greška vratila tri puta, pa ga vidiš prije nego što potroši još tokena.
- **Upute projekta uvijek ažurne:** skillovi koji iz samog rada postavljaju, provjeravaju i dopunjuju bazu znanja koju Claude Code učitava u svaku sesiju.

**Gdje i s čime**
- Claude Code 2.1.328 ili noviji, u svojem terminalskom sučelju, na Windowsima, macOS-u ili Linuxu. Radi na API-ju modova Claude Codea, koji je u ranom pristupu i može se promijeniti između izdanja.
- Panel se usidri uz razgovor u načinu rada preko cijelog zaslona kad je terminal dovoljno širok (oko 110 stupaca); inače ga otvara `/tree` (vidi [Panel se ne pojavljuje?](#panel-se-ne-pojavljuje-upiši-tree)).
- Sučelje govori 24 jezika. Dolazi u sci-fi izgledu, Forge HUD-u, ili u klasičnom, uz neobavezne zvukove i obavijesti.

Samo promatra i ništa ne mijenja dok u panelu ne odabereš nešto (ni alat koji Tokenska dijeta izostavlja, osim na tvoj pritisak). Ne upućuje nikakve vlastite pozive modelu: skillovi baze znanja i `/compact` pokreću se u tvojoj sesiji kad ih pritisneš, kad mod sažme razgovor na pragu (prema zadanim vrijednostima uključeno; isključuje ga jedan prekidač) ili, uz jednu od dviju postavki koje su prema zadanim vrijednostima isključene, kad mod sam pokrene skill. Jedini mu je mrežni poziv dnevna provjera vlastitog ažuriranja, koju možeš isključiti (vidi [Ažuriranja](#ažuriranja) i [PRIVACY.md](../PRIVACY.md)).

---

## Sadržaj

- [Što je novo?](#što-je-novo)
- [Pogledaj na djelu](#pogledaj-na-djelu)
- [Instalacija](#instalacija)
  - [Panel se ne pojavljuje? Upiši `/tree`](#panel-se-ne-pojavljuje-upiši-tree)
- [Kako se ponaša](#kako-se-ponaša)
- [Izgled i zvuk](#izgled-i-zvuk)
- [Obavijesti u sustavu Windows](#obavijesti-u-sustavu-windows)
- [Uporaba](#uporaba)
- [Postavke](#postavke)
  - [Globalno ili samo ova sesija](#globalno-ili-samo-ova-sesija)
- [Ažuriranja](#ažuriranja)
- [Baza znanja](#baza-znanja)
- [Tokenska dijeta](#tokenska-dijeta)
- [Sažimanje na pragu](#sažimanje-na-pragu)
- [Optimizacija tokena](#optimizacija-tokena)
- [Razvoj](#razvoj)
- [Ključne riječi](#ključne-riječi)
- [Podrži projekt](#podrži-projekt)
- [Licenca](#licenca)

---

## Što je novo?

Što se promijenilo u kojoj verziji, od najnovije prema starijima, nalazi se u [RELEASE_NOTES.md](RELEASE_NOTES.hr.md). Vodiči za skillove baze znanja, Tokensku dijetu i stranicu konteksta također su u mapi [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md), [TOKEN_DIET.md](TOKEN_DIET.hr.md), [CONTEXT.md](CONTEXT.hr.md) te, o tome kako mjerimo što štede, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md).

## Pogledaj na djelu

**Video.** Kratki video s engleskom naracijom prikazuje stablo agenata na djelu. Klikom na sliku video se otvara na YouTubeu. Baza znanja, Tokenska dijeta i stranica konteksta imaju svaka svoj video u vlastitom odjeljku niže.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: stablo agenata, 1 minuta 24 sekunde"></a></p>

**Stablo** (1:24). Svi agenti u jednom stablu, zaglavlje, agent koji čeka odobrenje ili zapne na pogrešci, upravljanje iz panela, pokretanje workflowa.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD dok Claude radi: zaglavlje s modelom, kontekstom, limitima i advisorom; stablo agenata s kometom koji trči niz njegove linije; dnevnik u kojem se upisuje najnoviji redak"></p>

**Dok Claude radi.** Zaglavlje sažima sesiju: model i effort, popunjenost konteksta, limite korištenja i advisora. Ispod njega je svaki agent jedan redak sa svojim modelom, trenutačnim alatom i iskorištenošću konteksta, a niz linije stabla trči komet. Agent koji stalno upada u istu grešku dobiva žuti `↻` i broj (ovdje istraživač, `↻4 · ista greška 4×`). Dnevnik na dnu upisuje ono što se upravo dogodilo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Panel za odabir koji se otvara ispod zaglavlja: model sesije, onaj u uporabi osvijetljen"><br><b>Paneli za odabir.</b> <code>▾</code> otvara panel ispod zaglavlja: model, effort ili advisor sesije ili ono što dobivaju novi podagenti. Odabir pokreće istu naredbu koju bi upisao (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), a zaglavlje je prikazuje kao nepotvrđenu dok ne stupi na snagu.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panel poruke na dnu panela: redak s effortom i poruka koja se upisuje agentu"><br><b>Poruka agentu.</b> <code>✎</code> u retku agenta otvara panel poruke na dnu panela. Aktivni agent poruku čita u sljedećem koraku, a završeni se nastavlja s njom, uz effort odabran iznad polja.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Pokretanje workflowa kao jedan redak s agentima ispod njega i trakom odreda sa stanjima agenata"><br><b>Pokretanja workflowa.</b> Pokretanje workflowa je jedan redak: njegov naziv, agenti prebrojani po stanju, njegovo vrijeme i traka odreda sa stanjima agenata. Njegovi agenti na poslu vise ispod njega, a pritisak na redak prikazuje sve.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Prazno stablo s radarom koji kruži pokraj riječi Još nema podagenata"><br><b>Prazno stablo.</b> Dok ne krene prvi podagent, radar kruži pokraj teksta „Još nema podagenata.” Zaglavlje i dnevnik rade kao i uvijek.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Stranica baze znanja: što svaka sesija učitava, ocjena zadnje provjere, gumbi skillova i postavke; brza provjera čeka krug, pokrene se i ocjena prelazi u ostavi tako"><br><b>Stranica baze znanja.</b> <code>t</code>, zatim <code>Baza znanja</code>: što svaka sesija učitava, ocjena zadnje provjere i što se promijenilo, s gumbom za svaki skill. Ovdje <code>► brza</code> čeka kraj Claudeova kruga, pokrene se, a njezina ocjena prelazi iz „sredi ručno” u „ostavi tako”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokenska dijeta: četiri nova prijedloga na stranici optimizacija, zatim njezina stranica; izostavljaju se jedan poslužitelj i jedan alat, a alat se zatim vraća"><br><b>Tokenska dijeta.</b> <code>t</code>, zatim <code>Tokenska dijeta</code>: što svaki zahtjev nosi, a projekt nikad ne koristi. Ovdje stranica optimizacija prikazuje <code>▲ 4 nova</code>; na stranici se jedan MCP poslužitelj i jedan ugrađeni alat izostavljaju s <code>► izostavi</code>, a alat se vraća s <code>↺ vrati</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Slijed pokretanja: naslov se upisuje, sustavi javljaju OK, zatim se panel iscrtava"><br><b>Pokretanje.</b> Kad se panel prvi put otvori, Forge HUD se pokreće: naslov se upisuje, sustavi javljaju stanje, zatim se panel iscrtava. Postavka Pokret ili Claude Codeova postavka smanjenog kretanja zaustavlja ovo i svaki drugi efekt.</td>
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

### Panel se ne pojavljuje? Upiši `/tree`

Panel se sam otvara samo pri pokretanju sesije, u Claude Codeovu načinu rada preko cijelog zaslona, u terminalu širokom oko 110 stupaca ili više. Drugdje se isprva ništa ne prikazuje, i to je očekivano:

- **Upiši `/tree` u prompt.** Otvara panel: uz razgovor u širokom terminalu preko cijelog zaslona, inače ugrađen iznad prompta. `/tree close` ga zatvara, a `/tree` ga vraća.
- **Upravo si ga instalirao unutar sesije koja radi?** Najprije pokreni `/reload-plugins` ili ponovno pokreni Claude Code kako bi se mod učitao.
- **Nema naredbe `/tree`?** Ako to ime već koristi drugi dodatak, naredba moda je `/forge-tree`.
- **Otvori pri pokretanju** (postavka, prema zadanim vrijednostima uključena; `o` u panelu ili `/config`) odlučuje otvara li se uopće sam.

## Kako se ponaša

Mod promatra. Nešto mijenja samo kad to odabereš u panelu:
- model, effort ili advisor sesije (pokreće `/model`, `/effort` ili `/advisor` umjesto tebe, kao da si ih upisao);
- model i effort koje dobivaju novi podagenti, za ovu sesiju;
- model aktivnog podagenta, od njegova sljedećeg zahtjeva;
- poruku koju iz panela šalješ agentu i effort s kojim ide;
- vlastite postavke moda, na njegovoj stranici postavki (kao što ih postavlja `/config`);
- sažimanje razgovora, nakon što ga potvrdiš u njegovu panelu (pokreće `/compact`, kao da je upisan; krug koji je u tijeku drži ga do svojeg kraja);
- sažimanje na pragu koji postaviš, uz uključen prekidač `Samo` (prema zadanim vrijednostima uključen; kad je isključen, umjesto toga stiže savjet; vidi [Sažimanje na pragu](#sažimanje-na-pragu));
- skill baze znanja, pritiskom na `►` njegove stranice (pokreće skill, kao da je upisan);
- dvije postavke smjernica baze znanja projekta (`AI/README.md`): način učenja i ograničenja veličine, svaku uz prethodnu sigurnosnu kopiju.

Samo tri postavke dopuštaju modu da sam nešto pokrene: dvije skill baze znanja, obje prema zadanim vrijednostima isključene (vidi [Baza znanja](#baza-znanja)), i jedna sažimanje, prema zadanim vrijednostima uključena (vidi [Sažimanje na pragu](#sažimanje-na-pragu)). Svaki drugi hook prosljeđuje svoj događaj nepromijenjen, a isto čini i pri grešci moda.

## Izgled i zvuk

Dolazi u sci-fi izgledu, **Forge HUD**: naslovna traka sa signalnom lampicom, označene tračnice između skupina, LED trake, glavna sesija kao ljubičasta jezgra u korijenu stabla, paneli u kutnim zagradama, neonska paleta i mornarski plava podloga na tamnoj temi. I kreće se: komet trči niz svaku liniju stabla, jezgra kuca dok Claude radi, novi retci dnevnika sami se upisuju, ime novog agenta se materijalizira, završeni bljesne, neuspjeli zaiskri, paneli se otvaraju, prođe linija skeniranja, radar kruži nad praznim stablom, a panel se pokreće pri prvom otvaranju. Klasični izgled udaljen je jednu postavku, a postavka Pokret zaustavlja sve to. Može i puštati **sci-fi zvukove** za ono što se događa: poziv advisora, pokretanje, završetak, neuspjeh ili čekanje agenta, kraj kruga, crvenu uzbunu, kontekst koji dosegne prag sažimanja, paljenje panela. Prema zadanim vrijednostima uključeni su, osim poziva advisora i pokretanja novog agenta; svaki ima vlastiti prekidač.

Šalje i **obavijesti** Claude Codeovim vlastitim kanalom za obavijesti, pa te stižu i kad nisi uz terminal: kad agent čeka tebe, agent ili pokretanje workflowa ne uspije, pokretanje workflowa završi, glavni odgovor na tvoj prompt bude gotov (ne kad si ga zaustavio tipkom Esc, niti za krug koji je probudio zadatak u pozadini) ili se podigne crvena uzbuna. Jedna vrsta stiže najviše svakih 10 sekundi (postavka Razmak na stranici obavijesti: isključeno, 5, 10, 20, 30 ili 60 sekundi); ono što stigne u međuvremenu spaja se u sljedeću. U desktop aplikaciji Claude obavijest se prikazuje samo ako se nisi vratio u sesiju unutar 20 sekundi (ili razmaka, ako je kraći); terminal je prikazuje odmah, koliko dopušta njegov kanal za obavijesti. Gdje Claude Code nema kanal u terminalu (primjerice Windows Terminal), mod je u sustavu Windows sam prikazuje kao Windows obavijest (vidi [Obavijesti u sustavu Windows](#obavijesti-u-sustavu-windows)). Prema zadanim vrijednostima su uključene, a svaka ima vlastiti prekidač; stranica obavijesti prikazuje što je bilo sa zadnjom.

## Obavijesti u sustavu Windows

Claude Code šalje obavijest kanalom koji navode njegove postavke (`/config` → Notifications). Kad je ostavljen na `auto`, taj kanal u Windows Terminalu ne nalazi ništa, pa se tamo sam od sebe ne bi prikazala nijedna obavijest. U tom slučaju mod svoje obavijesti prikazuje sam:

- **Kao Windows obavijest**, preko Windows PowerShella, koji dolazi sa sustavima Windows 10 i 11 (nema modula za instalaciju). Windows je navodi pod **Windows PowerShell**, s naslovom `Agent Tree // Forge`.
- **Tiho**, jer za nju govore vlastiti zvukovi moda (uz uključen Zvuk).
- **Jedna po vrsti** u centru za obavijesti: novija zamjenjuje stariju, pa se ne gomilaju.
- **Odmah**: terminal nema „samo kad si odsutan”, pa uz zadane prekidače i kraj svakog glavnog odgovora donosi jednu. Svaki se događaj može isključiti na stranici obavijesti (`o`, zatim `Događaji obavijesti`).
- **Samo gdje Claude Code nema kanal**: nikad kad si isključio obavijesti u Claude Codeu, niti kad si ondje odabrao kanal, primjerice zvono terminala.
- **Windows odlučuje hoće li se natpis prikazati**: u načinu Ne uznemiravaj ili s isključenim obavijestima za Windows PowerShell stiže samo u centar za obavijesti.

Stranica obavijesti pokazuje što je bilo sa zadnjom ispod svojeg naslova (`zadnje: ✓ poslano kao Windows obavijest` ili zašto se ništa nije prikazalo), a `►` ondje odmah šalje probu bilo kojeg događaja.

## Uporaba

- U načinu rada preko cijelog zaslona panel se otvara uz razgovor kad sesija počne, ako je terminal dovoljno širok (oko 110 stupaca ili više).
- Inače, ili nakon zatvaranja, otvori ga s `/tree`. Zatvori ga s `/tree close`.
- Pritisni `ctrl+x tab` za fokus na panel. Zatim:
  - `↑` / `↓` pomiču se među gumbima panela (redak agenta ima dva ili tri: redak, `✎` i model aktivnog agenta).
  - `Enter` ili klik otvara zapis agenta u glavnom prikazu.
  - Redak `main` vraća na razgovor.
  - `f` prikazuje ili skriva završene agente.
  - `l` prikazuje ili skriva dnevnik. I `f` i `l` pamte se za sljedeće sesije.
  - `o` otvara stranicu postavki: svaku postavku moda, uključenu ili pomaknutu pritiskom (`on`/`off`, `− 5 +`), i jezik. Odabiri idu u postavke Claude Codea, kao što ih sprema `/config`, za svaku sesiju. Njezin redak `Zvučni događaji ▸` otvara stranicu zvukova: svaki zvuk s `►` da ga odmah čuješ i vlastitim prekidačem. Njezin redak `Događaji obavijesti ▸` otvara stranicu obavijesti: svaka obavijest s `►` da odmah pošalješ probu (toast kaže je li otišla i kojim kanalom) i vlastitim prekidačem.
  - `t` otvara stranicu optimizacija, redak za svaki način da potrošiš manje tokena. `Baza znanja` otvara stranicu baze znanja (vidi [Baza znanja](#baza-znanja)), a `Kontekst` stranicu konteksta: sažmi sada i prag od kojeg panel kaže da se sažimanje isplati (vidi [Sažimanje na pragu](#sažimanje-na-pragu)). Žuti `▲` pokraj `t` kaže da jednu od njih treba pogledati.
  - `h` otvara legendu; ona kaže i kako zatvoriti panel (`/tree close`) i ponovno ga otvoriti (`/tree`). Na stranici (postavke, zvukovi, obavijesti, optimizacije, baza znanja, kontekst) `h` otvara pomoć te stranice, koja objašnjava svaki njezin redak i gumb.
  - Pomoć ili stranica viša od panela lista se: `j` ide stranicu dolje, `k` stranicu gore, a redak `▲  ▼  9–16 / 34` iznad redaka tipki radi isto. Ništa se ne izostavlja.
  - Na stranicama je cijan ono što se može pritisnuti: `►` odmah nešto pokreće, `●` označava vrijednost u uporabi, a `○` drugu, koju pritisak odabire.
- `▾Opus 5.5 · ▾xhigh` u drugom retku: pritisni model ili effort da u panelu ispod zaglavlja odabereš drugi. Panel umjesto tebe pokreće `/model` ili `/effort`, pa Claude Code odabir sprema i kao zadani za nove sesije, kao kad ih upišeš. Dok ne stupi na snagu, redak ga prikazuje kao nepotvrđenog (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: pritisni ga da odabereš advisora (Fable, Opus, Sonnet) ili ga isključiš; panel umjesto tebe pokreće `/advisor`.
- `▾47%` u retku konteksta: pritisni ga da sažmeš razgovor. Panel ispod zaglavlja kaže što sažimanje čita i traži potvrdu (`► sažmi sada`); panel zatim umjesto tebe pokreće `/compact`. Dok Claude radi, čeka kraj kruga (`‖ na čekanju`), a zatim redak kaže `sažimanje`. Gdje je kontekst dosegnuo prag sažimanja, `▾` pulsira (vidi [Sažimanje na pragu](#sažimanje-na-pragu)).
- `agents  model: ▾auto   effort: ▾auto`: što dobivaju novi podagenti, samo u ovoj sesiji. Model odabran ovdje vrijedi čak i gdje Claude traži drugi (ne za forkove, nastavljena pokretanja ni agente workflowa). Effort odabran ovdje ide sa svakim zahtjevom podagenata koji se pokrenu poslije; agenti koji već rade zadržavaju svoj. Naredba `/resume` vraća odabir sesije.
- `▾Haiku 5.5 · low` u retku aktivnog podagenta: pritisni model da tog agenta prebaciš na drugi, od njegova sljedećeg zahtjeva (`auto` mu vraća njegov). Novi model ponovno čita agentov kontekst po vlastitoj cijeni. Ostatak retka i dalje otvara agentov zapis. Effort aktivnog agenta ne može se promijeniti: Claude Code zadržava razinu s kojom je njegovo izvođenje počelo.
- `✎` u retku agenta: napiši tom agentu poruku. Na dnu panela otvara se uokvireni panel s effortom s kojim se šalje (`auto` zadržava agentov vlastiti), a ispod njega polje od tri retka koje se pomiče (`↑` / `↓` kreću se po njemu); `Enter` šalje, `Shift+Enter` počinje novi redak, `×` zatvara. Aktivni agent čita je pri sljedećem zahtjevu; završeni se nastavlja s njom. Dnevnik bilježi svaku poslanu poruku; ona koja nije isporučena drži panel otvorenim i kaže zašto. Što si upisao, ostaje sačuvano dok je panel zatvoren.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` je pokretanje workflowa: jedan redak za cijelo pokretanje, s njegovim nazivom, vremenom početka (gdje ima mjesta), koliko je agenata pokrenuo i kako stoje te njegovim vremenom. Ispod su agenti na poslu, koji čekaju ili nisu uspjeli; završeni su samo prebrojani. Pritisni redak da prikažeš sve njegove agente i ponovno da ih sklopiš (`f` prikazuje agente svih pokretanja). Opis skripte workflowa je u retku ispod. Dnevnik bilježi kad pokretanje počinje i kako završava, ne svakog njegova agenta. Agenti pokretanja ne primaju poruku ni promjenu modela: u jednom je testu poruka poslana jednom od njih stigla ne do workflowa, nego je poslije pokrenula drugo izvođenje tog agenta.
- `+ još n` na dnu stabla, gdje panel ne može primiti svakog agenta: pritisni ga da listaš cijelo stablo, svaki redak jedan agent, dok zaglavlje i redak tipki ostaju na mjestu. `▲` i `▼` okreću stranicu (svaka stranica zadržava zadnji redak prethodne), `×` vraća natrag. Kad se sve ponovno stane (viši panel, agenti koji završavaju), panel se sam vraća.
- `▾en` na kraju gornjeg retka je jezik panela. Pritisni ga (klik ili `ctrl+x tab`, strelice i `Enter`) i odaberi jedan od 24 u panelu koji se otvara ispod zaglavlja: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Odabir se pamti za svaku sesiju. Dok ne odabereš, panel slijedi Claude Codeovu postavku `language`, zatim jezik prikaza sustava, inače engleski.

| Znak | Značenje |
|---|---|
| `⠹` | radi (spinner je u boji modela) |
| `✓` | gotovo (zeleno) |
| `✗` | neuspješno |
| `■` | zaustavljeno (žuto) |
| `◌` | pokreće se (u boji modela) |
| `‖` | čeka |
| `○` | neaktivan (u boji modela) |
| `◆` | poziv advisora (alat na poslužitelju; Claude odlučuje kada ga poziva). Odmah ispod retka konteksta blok advisora prikazuje njegov model, koliko je poziva uputila glavna sesija i agenti, zadnji poziv (tko, prije koliko vremena, koliko je trajao) i prosječno trajanje poziva |
| `◆2` | pokraj agenta: dvaput je pitao advisora |
| `ctx` | udio kontekstnog prozora kao vrijeme, ljestvica token-weathera: ☀ <25% žuto, ☁ <50% cijan, ☂ <75% plavo, ☇ <90% magenta, ↯ 90%+ crveno |
| `643.6k / 1M` | redak konteksta: tokeni u uporabi nad prozorom, onako kako ih piše pojas token-weathera |
| `▾47%` | udio konteksta; pritisni ga da sažmeš razgovor (pokreće `/compact` kad potvrdiš); pulsira gdje se sažimanje isplati (savjet za sažimanje) |
| `‖ na čekanju` / `sažimanje` | sažimanje koje si zatražio, čeka kraj kruga, zatim se izvodi; skill baze znanja prikazuje `‖ na čekanju`, zatim spinner, na isti način |
| `▲ +23.7k` / `▼` | kako je kontekst narastao ili se smanjio u zadnjem glavnom krugu (sažimanje ga smanjuje) |
| `~` | udio konteksta je lokalna procjena: odmah nakon pokretanja, `/resume`, `/clear` ili sažimanja, dok je prvi odgovor ne izmjeri |
| `≈$` | procjena troška na strani klijenta, ne račun |
| `session` / `all` | korištenje pretplate, redak po prozoru (5 sati sesije; tjedni, koji broji korištenje svih modela): traka i iskorišteni udio (zeleno, žuto od 60%, crveno od 90%; obje su granice postavke), zatim kad se resetira, lokalno vrijeme (drugi dan njegovim imenom: `Friday 18:12`) i koliko je do tada (`resets 16:24 · in 2h12m`). Uski paneli nazivaju ih `5h` i `7d`. Retci se pojavljuju kad odgovor jednom javi limite, i to samo na pretplati; od početka sesije prikazuju se zadnji poznati, označeni s `~` (već resetirani prozori izostavljeni), dok ih odgovor ne potvrdi. `/resume` ili `/clear` ih zadržava: pripadaju računu, ne sesiji |
| `▾en` | jezik panela; pritisni ga da odabereš jedan od 24 |
| `▾Opus 5.5` / `▾xhigh` | model i effort sesije; pritisni da ih promijeniš (pokreće `/model` / `/effort`) |
| `→ Sonnet` | model ili effort koji je panel zatražio, dok ne stupi na snagu |
| `◆ ▾Fable 5.2` | advisor; pritisni da ga promijeniš ili isključiš (pokreće `/advisor`) |
| `agents ▾auto` | što dobivaju novi podagenti, u ovoj sesiji: njihov model i effort |
| `▾Haiku 5.5` | u retku aktivnog agenta: prebaci mu model od njegova sljedećeg zahtjeva |
| `▾→Sonnet` | promjena za aktivnog agenta, dok s njom ne ode zahtjev |
| `✎` | pokraj agentova modela: pošalji mu poruku (završeni se nastavlja) |
| `▣` | pokretanje workflowa, njegovi agenti ispod njega, u boji linije stabla (crveno kad nije uspjelo); pritisni da prikažeš sve njegove agente |
| `× 6  4✓ 1⠹ 1✗` | agenti pokretanja workflowa: koliko ih je pokrenuto, zatim koliko je gotovo (zeleno), radi (boja modela), nije uspjelo (crveno); čekanje `‖` i zaustavljeno `■` žuto |
| `▲  ▼  9–16 / 34  ×` | cijelo stablo stranicu po stranicu, nakon pritiska na `+ još n`: okreni stranicu, koji se retci prikazuju od koliko njih, natrag |
| `▲  ▼  9–16 / 34` | pomoć ili stranica viša od panela; `j` i `k` također okreću stranicu |
| `►` | na stranici: odmah nešto pokreće (skill, zvuk, probnu obavijest, sažimanje) |
| `●` / `○` | na stranici: vrijednost u uporabi / druga, koju pritisak odabire |
| `▲` pokraj `t` | jednu od stranica optimizacija treba pogledati: bazu znanja (prijeđeno ograničenje veličine, ocjena koja traži posao, sažimanje iz kojeg se može učiti), Tokensku dijetu (novi prijedlozi) ili kontekst (savjet za sažimanje) |
| `↻3` pokraj agenta | ista se greška vratila 3 puta u njegovim zadnjim pozivima (znak petlje Tokenske dijete; samo promatra) |
| `· high` | effort, pokraj modela sesije i svakog agenta: low, med, high, xhigh, max (uski panel: lo, md, hi, xh, mx) |

## Postavke

Postavljaju se na stranici postavki panela (`o`) ili iz `/config`; oboje ih sprema na isti način. **Globalne** su: Claude Code ih čuva u tvojim korisničkim postavkama (`~/.claude/settings.json`, pod `pluginConfigs`), za svaku sesiju i svaki projekt. Kopija pokrenuta s `--plugin-dir` čuva vlastite (`forge-agent-tree@inline`), odvojeno od instalirane.

| Postavka | Zadano | |
|---|---|---|
| Otvori pri pokretanju | on | Otvori panel kad počne interaktivna sesija |
| Forge HUD | on | Sci-fi izgled; isključeno: klasični izgled. Na svijetloj ili ANSI temi zadržava Claude Codeove imenovane boje i ne crta podlogu |
| Pokret | on | Spinner dok Claude radi; svjetlo koje trči duž traka od tri ili više ćelija i puls niz svaku liniju stabla, i u mirovanju. Isključuje ga i Claude Codeova postavka smanjenog kretanja |
| Širina | 56 | Stupci koje traži usidreni panel; ručno povučena širina ima prednost |
| Retci dnevnika | 5 | Koliko redaka dnevnika panel prikazuje (0 do 20; uski prikaz najviše jedan); 0 skriva dnevnik |
| Limiti: žuto od | 60 | Udio (%) od kojeg traka sesije ili svih modela postaje žuta, a lampica HUD-a pokazuje OPREZ |
| Limiti: crveno od | 90 | Udio (%) od kojeg postaje crvena, a lampica pokazuje KRITIČNO; iznad žutog |
| Zvuk | on | Svi zvukovi panela odjednom; svaki događaj ima vlastiti prekidač na stranici zvukova: agent gotov, greška agenta, agent čeka, kraj kruga, crvena uzbuna, sažimanje i pokretanje su uključeni, poziv advisora i novi agent isključeni. macOS ih sam pušta, Windows preko PowerShella, Linux preko `paplay` ili `aplay` |
| Obavijesti | on | Sve obavijesti odjednom, Claude Codeovim kanalom za obavijesti (`/config`); svaki događaj ima vlastiti prekidač na stranici obavijesti, svi uključeni: agent čeka, greška, workflow završen, kraj kruga, crvena uzbuna; a Razmak ondje, prema zadanim vrijednostima 10 sekundi, kaže koliko često najviše stiže jedna vrsta. Tekst navodi agenta, pokretanje workflowa ili početak tvojeg prompta. U sustavu Windows, gdje Claude Code nema kanal u terminalu, mod je prikazuje kao Windows obavijest preko PowerShella (vidi [Obavijesti u sustavu Windows](#obavijesti-u-sustavu-windows)) |
| Redak iznad prompta | on | Dok je panel zatvoren, redak iznad prompta čita se kao token-weatherov, s vlastitom trakom konteksta panela ondje gdje token-weather crta svoj grafikon, a iza nje agenti na poslu: `☁ Oblačno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k zadnji krug  ⠹ 2 radi · 1 čeka`. Gdje je i token-weatherov vlastiti redak, ovaj zadržava samo agente na poslu |
| Automatsko ažuriranje | on | Jednom dnevno kopija instalirana iz marketplacea provjerava na GitHubu postoji li novija verzija i instalira je (vidi [Ažuriranja](#ažuriranja)) |
| Baza znanja: Provjera putem | script | Kako provjera baze znanja broji kad je pokrene njezina stranica: `script` (Node; točno, manje tokena) ili `model` (bez Nodea; više tokena, manje točno). `off` ne prikazuje žive brojeve na stranici, samo one iz zadnjeg izvješća, i nema automatike (vidi [Baza znanja](#baza-znanja)) |
| Baza znanja: Automatika | on | Ponovno broji brojeve stranice baze znanja pri pokretanju, nakon kruga koji je izmijenio datoteku baze znanja i po svojem mjeraču vremena; problem stavlja žuti `▲` pokraj `t`. Samo čita datoteke i ne troši tokene |
| Baza znanja: Mjerač vremena | 10 | Uz uključenu automatiku broji i svakih toliko minuta (0, 5, 10 ili 30), kako bi se prikazala i izmjena učinjena u drugom uredniku |
| Baza znanja: Auto provjera | off | Uz uključenu automatiku mod pri novom problemu sam pokreće brzu provjeru, jednom za svako stanje baze znanja, kad je Claude neaktivan. Troši tokene |
| Baza znanja: Auto učenje | off | Nakon sažimanja razgovora mod na kraju kruga sam pokreće učenje, jednom po sažimanju. Troši tokene |
| Tokenska dijeta | on | Mjeri što svaki zahtjev nosi, a ovaj projekt nikad ne koristi, iz lokalnih zapisa projekta; bez tokena (vidi [Tokenska dijeta](#tokenska-dijeta)) |
| Tokenska dijeta: Znak petlje | on | `↻n` pokraj agenta kad se ista greška vratila n puta u njegovih zadnjih 40 poziva; samo promatra |
| Tokenska dijeta: Izostavljanje alata | on | Predlaže alate i MCP poslužitelje koje projekt nikad nije koristio; `► izostavi` jedan uklanja iz sesija ovog projekta, `↺ vrati` ga vraća. Isključeno: ništa se ne predlaže niti izostavlja |
| Sažimanje: Prag | 50 | Na kraju kruga, od ovog udjela (%) kontekstnog prozora, panel kaže da se sažimanje isplati: `▾` u zaglavlju pulsira, a zvuk i toast stižu jednom. Od 20 do 90 u koracima od 5 ili isključeno; nikad prije nego što kontekst naraste 200k tokena iznad zadnje osnove (vidi [Sažimanje na pragu](#sažimanje-na-pragu)) |
| Sažimanje: Samo | on | Na pragu mod na kraju kruga sam pokreće `/compact`, umjesto savjeta; nikad dok radi podagent ili pokretanje workflowa. Košta jedan poziv za sažetak, a pojedinosti se gube |
| Sažimanje: Toast | on | Toast savjeta, jednom po ciklusu; nijedan dok mod sažima sam. Njegov zvuk je na stranici zvukova (`Sažimanje`) |

### Globalno ili samo ova sesija

Što panel postavlja i koliko dugo traje:

| Čuva se | Što | Gdje |
|---|---|---|
| **Globalno**, svaka sesija | gornje postavke | Claude Codeove korisničke postavke (`pluginConfigs`) |
| | jezik panela (`▾en`) | vlastita pohrana moda |
| | model (`▾Opus 5.5`), effort (`▾xhigh`) i advisor (`◆ ▾Fable`) sesije | Claude Codeove postavke: panel pokreće `/model`, `/effort` i `/advisor`, koji ih spremaju kao zadane za nove sesije |
| | prikazuju li se završeni agenti (`f`) i dnevnik (`l`) | vlastita pohrana moda |
| | kad je zadnji put izvršena provjera ažuriranja (jednom dnevno, vidi [Ažuriranja](#ažuriranja)) | vlastita pohrana moda |
| **Ovaj projekt** | način učenja i ograničenja veličine baze znanja | smjernice projekta, `AI/README.md`, koje mijenja stranica baze znanja (uz sigurnosnu kopiju pod `AI/.kb/`); dijele ih svi koji rade na projektu čim je commitan |
| | koje je stanje baze znanja mod sam provjerio (Baza znanja: Auto provjera) | vlastita pohrana moda, po mapi projekta |
| | mjerenje Tokenske dijete, alati koje si izostavio ili zadržao | vlastita pohrana moda, po mapi projekta |
| **Samo ova sesija** | model i effort koje dobivaju novi podagenti (`agents  model: ▾auto   effort: ▾auto`) | vlastita pohrana moda, po sesiji: `/resume` ih vraća, nova sesija počinje na `auto` |
| | aktivni podagent prebačen na drugi model | taj agent, dok radi |
| | effort poslan s porukom podagentu | sljedeći zahtjevi tog agenta |
| | postavke sažimanja, gdje na stranici konteksta vrijedi `Ova sesija` (zadano) | evidencija sesije: `/resume` ih vraća; nova sesija počinje s kopijom globalnih postavki |
| | otvorena ili sklopljena pokretanja workflowa, prikazani prikaz (stablo, pomoć, stranica) | dok sesija ne završi |

## Ažuriranja

Claude Code ažurira dodatke iz marketplacea samo ondje gdje taj marketplace ima uključeno automatsko ažuriranje, a za marketplaceove koji nisu službeni ono je isključeno. Zato mod provjerava sam:

- **Kada:** jednom dnevno, kad počne interaktivna sesija; nikad ne zadržava pokretanje.
- **Kako:**
  1. `claude plugin list --json` mu kaže instaliranu verziju i je li došla iz marketplacea. Kopija pokrenuta iz mape (`--plugin-dir`) nikad se ne ažurira.
  2. Jedan zahtjev čita verziju u `plugin.json` repozitorija na GitHubu.
  3. Samo kad je ta viša, pokreće `claude plugin update forge-agent-tree@<marketplace>`.
- **Nakon toga:** obavijest kaže da je nova verzija instalirana; `/reload-plugins` ili ponovno pokretanje učitava je. Ako ažuriranje ne uspije, obavijest daje naredbu koju treba pokrenuti ručno, a ta se verzija ne pokušava ponovno.
- **Isključeno:** postavkom Automatsko ažuriranje (stranica postavki ili `/config`) ili ako je postavljena bilo koja od ovih: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privatnost:** što provjera šalje i kome nalazi se u [PRIVACY.md](../PRIVACY.md).

Claudeovo vlastito automatsko ažuriranje može se uključiti i za ovaj marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Baza znanja

Claude Code u svaku sesiju i svakog agenta koje pokrene učitava projektnu datoteku s uputama (`CLAUDE.md` i ono što uvozi). Mod donosi četiri skilla koji tu datoteku održavaju malom i ažurnom:

- **`forge-kb-init`** postavlja malu jezgru (`AGENTS.md`) s kartom datoteka tema, koje zadatak čita samo kad ih treba, te smjernice i pravilo učenja. Postavlja nekoliko pitanja, predlaže datoteke i upisuje ih tek nakon tvojeg odobrenja. Nikad ne prepisuje.
- **`forge-kb-check`** provjerava veličinu, ponavljanja, zastarjeli tekst, proturječja i mrtve reference te kaže treba li ostaviti tako, srediti ili podijeliti. Samo čita.
- **`forge-kb-learn`** čuva ono što je sesija naučila, po strogom mjerilu i s dokazima. Piše samostalno i to bilježi ili najprije predlaže, kako kažu smjernice projekta.
- **`forge-kb-optimize`** dijeli jezgru gdje se to isplati: najprije procjenjuje, iz nedavnih zadataka samog projekta, što napušta jezgru u odnosu na ono što bi zadaci ponovno čitali, i premješta tekst od riječi do riječi samo ondje gdje se ta bilanca isplati. Dijeli i datoteke tema koje su iznad svojega ograničenja veličine, za jednu razinu i po odjeljcima, sređuje ono što je provjera našla, a na zahtjev prolazi kroz svaki redak. Piše tek nakon tvojeg odobrenja, uz sigurnosnu kopiju.

Pritisni `t`, zatim `Baza znanja`. Stranica prikazuje što svaka sesija učitava, ocjenu zadnje provjere i što se od tada promijenilo, s gumbom za svaki skill, te način učenja i ograničenja veličine iz smjernica. Dok baza znanja nije postavljena, na njezinu mjestu blok `Prvi koraci` numerira korake i označava onaj koji treba napraviti. Pokretanje je običan krug tvoje sesije i troši tokene. Ništa se ne pokreće samo ako ne uključiš jednu od dviju postavki.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: baza znanja, 1 minuta 19 sekundi"></a></p>

**Baza znanja** (1:19). Init pita i predlaže, provjera daje ocjenu, rad je nadopunjuje, a optimizator planira podjelu.

Sve o tome, od prvog postavljanja do ocjena, nalazi se u [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hr.md).

## Tokenska dijeta

Svaki zahtjev nosi alate sesije, popis alata koje može učitati na zahtjev, upute MCP poslužitelja i popis skillova, koristi ih posao ili ne. Tokenska dijeta iz sesija samog projekta na tvojem računalu mjeri što svaki zahtjev nosi, a projekt nikad ne koristi, u tokenima po zahtjevu i kao tjedni trošak.

- **Alati i MCP poslužitelji** koje nijedna sesija nije koristila u najmanje 10 sesija tijekom dva tjedna predlažu se: `► izostavi` jedan uklanja iz sesija ovog projekta, `✕ zadrži` zaustavlja prijedlog, `↺ vrati` jedan vraća. Razgovor koji je u tijeku zadržava svoje alate do sljedećeg sažimanja, pa mu predmemorija ostaje.
- **Znak petlje:** `↻3` pokraj agenta kad se ista greška vratila tri puta u njegovim zadnjim pozivima. Samo promatra.
- **Bez poziva modelu, bez tokena, bez zapisane datoteke.** Radna površina, tvoji vlastiti alati i web nikad se ne predlažu.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokenska dijeta, 1 minuta 34 sekunde"></a></p>

**Tokenska dijeta** (1:34). Što svaki zahtjev nosi, a projekt to nikad ne koristi: izostavlja se jednim pritiskom i jednako lako vraća.

Pritisni `t`, zatim `Tokenska dijeta`. Sve o njoj nalazi se u [TOKEN_DIET.md](TOKEN_DIET.hr.md).

## Sažimanje na pragu

Svaki zahtjev čita cijeli razgovor iz predmemorije prompta. Na prozoru od 1M razgovor može narasti do stotina tisuća tokena prije nego što ga Claude Code sam sažme (blizu granice prozora ili nakon otprilike sat vremena neaktivnosti), a svaki zahtjev plaća za sve to. Sažimanje umjesto njega ostavlja sažetak, pa zahtjevi nakon njega nose manje.

- **Prema zadanim vrijednostima samostalno:** na kraju kruga, gdje je kontekst dosegnuo prag (prema zadanim vrijednostima 50%), mod sam pokreće `/compact`, bez zvuka i toasta; dnevnik to bilježi.
- **Savjet, uz prekidač:** uz isključen `Samo` umjesto toga pulsira `▾` u zaglavlju, stranica konteksta kaže koliko sažimanje sada štedi po zahtjevu, a zvuk i toast stižu jednom. Ti odlučuješ: redak `Kontekst` na toj stranici sažima nakon potvrde.
- **Samo gdje se isplati:** nikad prije nego što kontekst naraste 200k tokena iznad zadnje osnove (onoga što je zahtjev nosio odmah nakon zadnjeg sažimanja), nikad iznad 90% (prvo dolazi vlastito sažimanje Claude Codea), ne dok radi podagent ili pokretanje workflowa i ne unutar 10 minuta od zadnjeg sažimanja. Na prozoru od 200k to gotovo nikad ne vrijedi, a ondje je dovoljno vlastito sažimanje Claude Codea.
- **Globalno ili ova sesija:** vrijede vlastite postavke ove sesije (zadano) ili globalne postavke (`/config`). Na početku sesije jedne i druge su jednake, a sesija ih zadržava kroz `/resume`. Promjena učinjena na stranici ostaje u ovoj sesiji; da ih promijeniš za nove sesije, najprije odaberi `Globalno` ili ih postavi u `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: stranica konteksta, 1 minuta 4 sekunde"></a></p>

**Stranica konteksta** (1:04). Gdje razgovor stoji, sažimanje na pragu na kraju kruga ili samo savjet.

Sažimanje košta jedan poziv za sažetak, a pojedinosti se gube: Claude će možda ponovno čitati datoteke. Pritisni `t`, zatim `Kontekst`. Sve o njemu nalazi se u [CONTEXT.md](CONTEXT.hr.md); kako smo ga procijenili na stvarnim zapisima, u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md#sažimanje-na-pragu).

## Optimizacija tokena

Radimo na načinima da se potroši manje tokena bez lošijih odgovora.

- **Optimizacija baze znanja** drži malim ono što svaka sesija učitava: jezgru i datoteke tema koje se čitaju samo kad ih zadatak treba. Postavljanje, provjera, učenje i optimizator isporučuju se s modom (vidi [Baza znanja](#baza-znanja)); metoda radi i ručno.
- **Tokenska dijeta** mjeri što svaki zahtjev nosi, a projekt nikad ne koristi, i jednim pritiskom izostavlja neiskorištene alate (vidi [Tokenska dijeta](#tokenska-dijeta)).
- **Sažimanje na pragu** sažima razgovor čim se sažimanje isplati (prema zadanim vrijednostima uključeno) ili, kad je taj prekidač isključen, kaže kad se isplati (vidi [Sažimanje na pragu](#sažimanje-na-pragu)).
- **Naputci za delegiranje** još su u fazi istraživanja. Kad se zadatak može podijeliti, model bi dijelove prepuštao podagentima, svakog na modelu i razini effort koji odgovaraju tom dijelu.

Dokumentiramo to otvoreno: metoda, mjerenja, troškovi i pogreške nalaze se u [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hr.md).

## Razvoj

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Datoteke:
- `hooks/register.tsx`: hookovi.
- `hooks/model.ts`: promjene stanja kao čiste funkcije.
- `hooks/layout.ts`: panel kao retci prilagođeni njegovim stupcima i recima.
- `hooks/format.ts`: nazivi, brojevi i širine; vremena na jeziku panela.
- `hooks/words.ts` i `hooks/langs-*.ts`: riječi panela na svakom od njegovih 24 jezika.
- `hooks/update.ts`: dnevna provjera ažuriranja, kao čiste odluke.
- `hooks/kb/`: odluke baze znanja kao čiste funkcije, koje dijele skriptovi skillova i panel.
- `scripts/`: Node ulaz skillova (Node 22.18 ili noviji); samo čita i piše datoteke.
- `skills/forge-kb-*/`: skillovi baze znanja.
- `types/index.d.ts`: ugovor `$.state`.

## Ključne riječi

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

## Podrži projekt

**Agent Tree // Forge** razvija se i održava neovisno i nudi se besplatno.

Ako ti ovaj dodatak štedi vrijeme razvoja, pomaže tvojem poslovanju ili olakšava svakodnevni rad, razmisli o tome da repozitoriju daš ⭐ na GitHubu.

- ⭐ [Označi repozitorij zvjezdicom](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Podijeli svoje povratne informacije i iskustva
- 🐛 [Prijavi greške i predloži poboljšanja](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Preporuči dodatak drugim programerima
- ☕ Razmisli o sponzoriranju njegova daljnjeg razvoja

Čak i obična GitHub zvjezdica smislen je način da se zahvališ.

**Otvoreni kod besplatan je za uporabu, ali nije besplatan za izradu i održavanje.**

---

## Licenca

Apache-2.0
