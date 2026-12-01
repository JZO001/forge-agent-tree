# Agent Tree // Forge

**Poglejte vse. Nadzirajte vsakega agenta. Porabite manj žetonov.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#namestitev)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#namestitev)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#namestitev)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#poglejte-v-akciji)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#uporaba)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#kako-se-vede)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#poglejte-v-akciji)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#uporaba)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#baza-znanja)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#žetonska-dieta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Vaš nadzorni center za Claude Code.*

Opazovanje v realnem času · Interaktivno upravljanje agentov · Izvorna integracija v terminal

**Agent Tree // Forge** je mod (vtičnik) za [Claude Code](https://claude.com/claude-code), ki njegovemu terminalu doda stransko ploščo v živo. Plošča prikaže vse, kar teče v trenutni seji, kot eno drevo: glavni pogovor, vse podagente in zagone workflowov ter klice advisorja. Vsak ima svoj model, effort, stanje, trenutno orodje in porabo konteksta, nad njimi pa je glava s kontekstom seje, omejitvami porabe in stroški.

**Za kaj je dober**

**Poglejte, kam odtekajo vaši žetoni. Nato jih porabite manj.**

V dolgi seji Claude Code vsaka zahteva znova plača za vse, kar nosi: navodila projekta, seznam orodij in ves pogovor. Agent Tree // Forge pokaže, kam gre denar, in odreže, kar ni potrebno.

| Funkcija | Kaj nam je prihranila | Njena cena |
|---|---|---|
| [Baza znanja](#baza-znanja): majhno jedro; ostalo prebere le naloga, ki to potrebuje | **20% stroška** v tednu pravega dela ($123 od $604) | zagoni skillov, ko jih zaženete |
| [Stiskanje pri pragu](#stiskanje-pri-pragu): na oknu 1M stisne samodejno pri 50% | **15–18% stroška glavnih pogovorov** v ponovitvi pravih prepisov (zgornja meja) | en klic povzetka (pri nas približno $0.41, s 452k žetonov na 17k) |
| [Žetonska dieta](#žetonska-dieta): na pritisk izpusti, česar projekt nikoli ne uporabi | **približno 4.8k žetonov pri vsaki zahtevi**, pri nas približno $9 na teden | nič: ne kliče nobenega modela |

Vse tri krčijo različne dele zahteve (navodila, pogovor, seznam orodij), zato delujejo druga ob drugi, vendar so njihovi deleži od različnih celot in se ne seštevajo. Številke izhajajo iz našega lastnega dela in vaše se lahko razlikujejo: zato optimizator baze znanja najprej iz lastnega dela vašega projekta izračuna, ali se razdelitev izplača. Vsaka meritev je javna, z metodo, stroškom in napakami: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md).

**Spremljajte in upravljajte**
- **Kaj Claude počne, v živo:** vsak agent, podagent in zagon workflowa v enem drevesu, z modelom, effortom, stanjem in orodjem, ki ga trenutno izvaja.
- **Poraba na prvi pogled:** kontekstno okno, 5-urna in 7-dnevna omejitev porabe z urami ponastavitve, ocenjeni strošek in klici advisorja.
- **Upravljanje s plošče:** zamenjate model, effort ali advisorja seje, izberete, kaj dobijo novi podagenti, tekočega agenta prestavite na drug model, agentu pošljete sporočilo ali stisnete na pritisk.
- **Zataknjen agent:** `↻3` ob agentu, ko se je ista napaka vrnila trikrat, tako da ga opazite, preden zapravi še več žetonov.
- **Navodila projekta vedno ažurna:** skilli, ki iz samega dela postavijo, pregledajo in razširjajo bazo znanja, ki jo Claude Code naloži v vsako sejo.

**Kje in s čim**
- Claude Code 2.1.328 ali novejši, v terminalskem vmesniku, na Windows, macOS ali Linuxu. Teče na API-ju modov Claude Code, ki je v zgodnjem dostopu in se lahko med izdajami spremeni.
- Plošča se zasidra ob pogovor v celozaslonskem načinu, kadar je terminal dovolj širok (okoli 110 stolpcev); sicer jo odpre `/tree` (glej [Plošča se ne pokaže?](#plošča-se-ne-pokaže-vnesite-tree)).
- Vmesnik govori 24 jezikov. Na voljo je v znanstvenofantastičnem videzu, Forge HUD, ali v klasičnem, z neobveznimi zvoki in obvestili.

Samo opazuje in nič ne spremeni, če na plošči ne izberete česa (tudi orodje, ki ga Žetonska dieta izpusti, le na vaš pritisk). Sam ne kliče nobenega modela: skilli baze znanja in `/compact` tečejo v vaši seji, ko jih pritisnete, ko mod stisne pogovor pri pragu (privzeto vklopljeno; izklopi ga eno stikalo), ali pa, pri eni od dveh nastavitev, ki sta privzeto izklopljeni, ko mod sam zažene skill. Njegov edini omrežni klic je dnevno preverjanje lastne posodobitve, ki ga lahko izklopite (glej [Posodobitve](#posodobitve) in [PRIVACY.md](../PRIVACY.md)).

---

## Kazalo

- [Kaj je novega?](#kaj-je-novega)
- [Poglejte v akciji](#poglejte-v-akciji)
- [Namestitev](#namestitev)
  - [Plošča se ne pokaže? Vnesite `/tree`](#plošča-se-ne-pokaže-vnesite-tree)
- [Kako se vede](#kako-se-vede)
- [Videz in zvok](#videz-in-zvok)
- [Obvestila v sistemu Windows](#obvestila-v-sistemu-windows)
- [Uporaba](#uporaba)
- [Nastavitve](#nastavitve)
  - [Globalno ali samo ta seja](#globalno-ali-samo-ta-seja)
- [Posodobitve](#posodobitve)
- [Baza znanja](#baza-znanja)
- [Žetonska dieta](#žetonska-dieta)
- [Stiskanje pri pragu](#stiskanje-pri-pragu)
- [Optimizacija žetonov](#optimizacija-žetonov)
- [Razvoj](#razvoj)
- [Ključne besede](#ključne-besede)
- [Podprite projekt](#podprite-projekt)
- [Licenca](#licenca)

---

## Kaj je novega?

Kaj se je spremenilo v posamezni različici, najnovejše prvo, je v [RELEASE_NOTES.md](RELEASE_NOTES.sl.md). Vodniki po skillih baze znanja, po Žetonski dieti in po strani konteksta so tudi v [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md), [TOKEN_DIET.md](TOKEN_DIET.sl.md), [CONTEXT.md](CONTEXT.sl.md) ter kako merimo, kaj prihranijo, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md).

## Poglejte v akciji

**Video.** Kratek video z angleško pripovedjo prikazuje drevo agentov pri delu. S klikom na sliko se video odpre na YouTubu. Baza znanja, Žetonska dieta in stran konteksta imajo vsaka svoj video v svojem razdelku spodaj.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: drevo agentov, 1 minuta 24 sekund"></a></p>

**Drevo** (1:24). Vsi agenti v enem drevesu, glava, agent, ki čaka na odobritev ali obtiči pri napaki, upravljanje s plošče, zagon workflowa.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD med delom Claudea: glava z modelom, kontekstom, omejitvami in advisorjem; drevo agentov s kometom, ki teče po njegovih črtah; dnevnik, ki tipka svojo najnovejšo vrstico"></p>

**Med delom Claudea.** Glava povzame sejo: model in effort, polnost konteksta, omejitve porabe in advisorja. Pod njo je vsak agent vrstica s svojim modelom, trenutnim orodjem in porabo konteksta, po črtah drevesa pa teče komet. Agent, ki vedno znova naleti na isto napako, dobi rumeni `↻` in število (tu raziskovalec, `↻4 · ista napaka 4×`). Dnevnik na dnu tipka, kar se je pravkar zgodilo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Izbirna plošča, ki se razgrne pod glavo: model seje, tisti v uporabi je osvetljen"><br><b>Izbirne plošče.</b> <code>▾</code> odpre ploščo pod glavo: model, effort ali advisorja seje ali to, kar dobijo novi podagenti. Izbira požene isti ukaz, kot bi ga vtipkali (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), glava pa ga kaže kot čakajočega, dokler ne začne veljati.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Plošča za sporočilo na dnu plošče: vrstica z effortom in sporočilo, ki se tipka agentu"><br><b>Sporočilo agentu.</b> <code>✎</code> v agentovi vrstici odpre ploščo za sporočilo na dnu plošče. Tekoči agent sporočilo prebere ob naslednjem koraku, končani pa se z njim nadaljuje, z effortom, izbranim nad poljem.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Zagon workflowa kot ena vrstica z agenti pod njo in trakom stanj"><br><b>Zagoni workflowov.</b> Zagon workflowa je ena vrstica: njegovo ime, agenti, našteti po stanjih, njegov čas in trak stanj. Pod njim visijo agenti pri delu, pritisk na vrstico pa pokaže vse.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Prazno drevo z radarjem, ki kroži ob besedah Še ni podagentov"><br><b>Prazno drevo.</b> Dokler se ne zažene prvi podagent, ob „Še ni podagentov.“ kroži radar. Glava in dnevnik delujeta kot vedno.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Stran baze znanja: kaj naloži vsaka seja, ocena zadnjega pregleda, gumbi skillov in nastavitve; hitri pregled počaka na krog, teče in oceno obrne v pusti tako"><br><b>Stran baze znanja.</b> <code>t</code>, nato <code>Baza znanja</code>: kaj naloži vsaka seja, ocena zadnjega pregleda in kaj se je spremenilo, z gumbom za vsak skill. Tu <code>► hitro</code> počaka, da se konča krog Claudea, teče, njegova ocena pa se iz „uredi ročno“ obrne v „pusti tako“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Žetonska dieta: štirje novi predlogi na strani optimizacij, nato njena stran; strežnik in orodje sta izpuščena, orodje je vrnjeno"><br><b>Žetonska dieta.</b> <code>t</code>, nato <code>Žetonska dieta</code>: kaj nosi vsaka zahteva, a projekt tega nikoli ne uporabi. Tu stran optimizacij kaže <code>▲ 4 novi</code>; na strani sta strežnik MCP in vgrajeno orodje izpuščena z <code>► izpusti</code>, orodje pa je vrnjeno z <code>↺ vrni</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Zagonsko zaporedje: naslov se natipka, sistemi javijo OK, nato se plošča izriše"><br><b>Zagon.</b> Ob prvem odprtju plošče se Forge HUD zažene: naslov se natipka, sistemi javijo stanje, nato se plošča izriše. Nastavitev Gibanje ali Claude Codova nastavitev zmanjšanega gibanja umiri ta in vse druge učinke.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Namestitev

Iz terminala:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Znotraj seje:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Plošča se ne pokaže? Vnesite `/tree`

Plošča se sama odpre le ob začetku seje, v celozaslonskem načinu Claude Code, v terminalu, širokem okoli 110 stolpcev ali več. Drugje se sprva ne pokaže nič in to je pričakovano:

- **Vnesite `/tree` v poziv.** Odpre ploščo: ob pogovoru v širokem celozaslonskem terminalu, sicer vrstično nad pozivom. `/tree close` jo zapre, `/tree` jo vrne.
- **Ste mod namestili v tekoči seji?** Najprej zaženite `/reload-plugins` ali znova zaženite Claude Code, da se mod naloži.
- **Ni ukaza `/tree`?** Če ime že uporablja drug vtičnik, je ukaz moda `/forge-tree`.
- **Odpri ob zagonu** (nastavitev, privzeto vklopljena; `o` na plošči ali `/config`) določa, ali se sploh odpre sama.

## Kako se vede

Mod opazuje. Nekaj spremeni le, če to izberete na plošči:
- model, effort ali advisorja seje (zažene `/model`, `/effort` ali `/advisor` namesto vas, kot da bi ga vtipkali);
- model in effort, ki ju za to sejo dobijo novi podagenti;
- model tekočega podagenta, od njegove naslednje zahteve;
- sporočilo, ki ga s plošče pošljete agentu, in effort, s katerim gre;
- lastne nastavitve moda, na njegovi strani nastavitev (kot jih nastavi `/config`);
- stiskanje pogovora, ko ga potrdite v njegovi plošči (zažene `/compact`, kot da bi ga vtipkali; tekoči krog ga zadrži do svojega konca);
- stiskanje pri pragu, ki ga nastavite, z vklopljenim stikalom `Samodejno` (privzeto vklopljeno; ko je izklopljeno, namesto tega pride namig; glej [Stiskanje pri pragu](#stiskanje-pri-pragu));
- skill baze znanja, s `►` na njegovi strani (zažene skill, kot da bi ga vtipkali);
- obe nastavitvi pravilnika baze znanja projekta (`AI/README.md`): način učenja in omejitve velikosti, vsako s predhodno varnostno kopijo.

Le tri nastavitve dovolijo, da mod sam kaj zažene: dve skill baze znanja, obe privzeto izklopljeni (glej [Baza znanja](#baza-znanja)), in ena stiskanje, privzeto vklopljena (glej [Stiskanje pri pragu](#stiskanje-pri-pragu)). Vsak drug hook svoj dogodek preda naprej nespremenjen, in enako velja za napako v modu.

## Videz in zvok

Na voljo je v znanstvenofantastičnem videzu, **Forge HUD**: naslovna vrstica s stanjsko lučko, označene tirnice med skupinami, LED trakovi, glavna seja kot vijoličasto jedro v korenu drevesa, plošče v kotnih oklepajih, neonska paleta in mornarsko modra podlaga na temni temi. In giblje se: komet teče po vsaki črti drevesa, jedro utripa, medtem ko Claude dela, nove vrstice dnevnika se natipkajo, ime novega agenta se materializira, končani zasveti, odpovedani zaštruca, plošče se razgrnejo, preleti jih skenirna črta, radar kroži po praznem drevesu, plošča pa se ob prvem odprtju zažene. Klasični videz je oddaljen eno nastavitev, nastavitev Gibanje pa umiri vse. Za dogajanje lahko predvaja tudi **znanstvenofantastične zvoke**: klic advisorja, agent, ki se zažene, konča, odpove ali čaka, konec kroga, rdeči alarm, kontekst, ki doseže prag stiskanja, zagon plošče. Privzeto so vklopljeni, razen za klic advisorja in zagon novega agenta; vsak ima svoje stikalo.

Pošilja tudi **obvestila** prek Claude Codovega lastnega kanala za obvestila, tako da vas dosežejo tudi stran od terminala: ko agent čaka na vas, agent ali zagon workflowa odpove, zagon workflowa konča, je glavni odgovor na vaš poziv pripravljen (ne, če ste ga ustavili z Esc, niti za krog, ki ga je prebudilo opravilo v ozadju), ali se sproži rdeči alarm. Ena vrsta pride največ vsakih 10 sekund (nastavitev Presledek na strani obvestil: izklop, 5, 10, 20, 30 ali 60 sekund); kar pride vmes, se združi v naslednje. V namizni aplikaciji Claude se obvestilo pokaže le, če se v 20 sekundah niste vrnili v sejo (ali v presledku, kjer je krajši); terminal ga pokaže takoj, kot dopušča njegov kanal za obvestila. Kjer Claude Code v terminalu nima kanala (na primer Windows Terminal), ga mod v sistemu Windows pokaže sam kot obvestilo Windows (glej [Obvestila v sistemu Windows](#obvestila-v-sistemu-windows)). Privzeto so vklopljena in vsako ima svoje stikalo; stran obvestil kaže, kaj je bilo z zadnjim.

## Obvestila v sistemu Windows

Claude Code pošlje obvestilo prek kanala, ki ga imenujejo njegove nastavitve (`/config` → Notifications). Pri `auto` ta kanal v Windows Terminalu ne najde nič, zato tam sama od sebe obvestila ne bi bilo. V tem primeru mod obvestila pokaže sam:

- **Kot obvestilo Windows**, prek Windows PowerShell, ki je del sistemov Windows 10 in 11 (ni modula za namestitev). Windows ga navede pod **Windows PowerShell**, z naslovom `Agent Tree // Forge`.
- **Tiho**, saj zanj govorijo lastni zvoki moda (ob vklopljenem Zvoku).
- **Eno na vrsto** v centru obvestil: novejše nadomesti starejše, zato se ne kopičijo.
- **Takoj**: terminal nima „samo ko ste odsotni“, zato pri privzetih stikalih konec vsakega glavnega odgovora prinese tudi obvestilo. Vsak dogodek je mogoče izklopiti na strani obvestil (`o`, nato `Dogodki obvestil`).
- **Samo kjer Claude Code nima kanala**: nikoli, če ste obvestila izklopili v Claude Code, niti če ste tam izbrali kanal, na primer zvonec terminala.
- **Windows odloči, ali se pasica pokaže**: v načinu Ne moti ali z izklopljenimi obvestili za Windows PowerShell pristane le v centru obvestil.

Stran obvestil pod svojim naslovom kaže, kaj je bilo z zadnjim (`zadnje: ✓ poslano kot obvestilo Windows` ali zakaj se ni pokazalo nič), `►` tam pa zdaj pošlje preizkus katerega koli dogodka.

## Uporaba

- V celozaslonskem načinu se plošča ob začetku seje odpre ob pogovoru, če je terminal dovolj širok (okoli 110 stolpcev ali več).
- Sicer ali po zaprtju jo odprete z `/tree`. Zaprete jo z `/tree close`.
- Pritisnite `ctrl+x tab`, da plošči daste fokus. Nato:
  - `↑` / `↓` premikata med gumbi plošče (agentova vrstica ima dva ali tri: vrstico, `✎` in model tekočega agenta).
  - `Enter` ali klik odpre agentov prepis v glavnem pogledu.
  - Vrstica `main` vrne v pogovor.
  - `f` pokaže ali skrije končane agente.
  - `l` pokaže ali skrije dnevnik. `f` in `l` si zapomnita za naslednje seje.
  - `o` odpre stran nastavitev: vse nastavitve moda, preklopljene ali premaknjene s pritiskom (`on`/`off`, `− 5 +`), in jezik. Izbire gredo v nastavitve Claude Code, kot jih shrani `/config`, za vsako sejo. Njena vrstica `Zvočni dogodki ▸` odpre stran zvokov: vsak zvok s `►`, da ga zdaj slišite, in svojim stikalom. Njena vrstica `Dogodki obvestil ▸` odpre stran obvestil: vsako obvestilo s `►`, da zdaj pošlje preizkus (toast pove, ali je šlo ven in prek katerega kanala), in svojim stikalom.
  - `t` odpre stran optimizacij, vrstico za vsak način, kako porabiti manj žetonov. `Baza znanja` odpre stran baze znanja (glej [Baza znanja](#baza-znanja)), `Kontekst` pa stran konteksta: stisni zdaj in prag, pri katerem plošča pove, da se stiskanje izplača (glej [Stiskanje pri pragu](#stiskanje-pri-pragu)). Rumeni `▲` ob `t` pove, da je treba eno od njiju pogledati.
  - `h` odpre legendo; pove tudi, kako zapreti ploščo (`/tree close`) in jo spet odpreti (`/tree`). Na strani (nastavitve, zvoki, obvestila, optimizacije, baza znanja, kontekst) `h` odpre pomoč te strani, ki razloži vsako njeno vrstico in gumb.
  - Pomoč ali stran, višja od plošče, se lista: `j` gre eno stran naprej, `k` eno nazaj, in vrstica `▲  ▼  9–16 / 34` nad tipkami dela isto. Nič ni izpuščeno.
  - Na straneh je tisto, kar je mogoče pritisniti, cianasto: `►` zdaj nekaj požene, `●` označuje vrednost v uporabi, `○` pa drugo, ki jo izbere pritisk.
- `▾Opus 5.5 · ▾xhigh` v drugi vrstici: pritisnite model ali effort, da v plošči pod glavo izberete drugega. Plošča namesto vas zažene `/model` ali `/effort`, zato Claude Code izbiro shrani tudi kot privzeto za nove seje, kot ko ju vtipkate. Dokler ne začne veljati, jo vrstica kaže kot čakajočo (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: pritisnite, da izberete advisorja (Fable, Opus, Sonnet) ali ga izklopite; plošča namesto vas zažene `/advisor`.
- `▾47%` v vrstici konteksta: pritisnite, da stisnete pogovor. Plošča pod glavo pove, kaj stiskanje prebere, in vas prosi za potrditev (`► stisni zdaj`); plošča nato namesto vas zažene `/compact`. Medtem ko Claude dela, počaka na konec kroga (`‖ v vrsti`), nato vrstica pravi `stiskanje`. Kjer je kontekst dosegel prag stiskanja, `▾` utripa (glej [Stiskanje pri pragu](#stiskanje-pri-pragu)).
- `agenti  model: ▾auto   effort: ▾auto`: kaj dobijo novi podagenti, samo ta seja. Model, izbran tu, velja tudi tam, kjer Claude zahteva drugega (ne za forke, nadaljevane zagone ali agente workflowa). Effort, izbran tu, gre z vsako zahtevo podagentov, ki se zaženejo potem; agenti, ki že delajo, obdržijo svojega. `/resume` vrne izbiro seje.
- `▾Haiku 5.5 · low` v vrstici tekočega podagenta: pritisnite model, da agenta od naslednje zahteve naprej preklopite na drugega (`auto` mu vrne njegovega). Novi model znova prebere agentov kontekst po svoji ceni. Preostanek vrstice še vedno odpre agentov prepis. Effort tekočega agenta ni mogoče preklopiti: Claude Code obdrži raven, s katero se je njegov zagon začel.
- `✎` v agentovi vrstici: napišite temu agentu sporočilo. Na dnu plošče se odpre okvirjena plošča z effortom, s katerim ga poslati (`auto` obdrži agentovega), pod njim pa polje s tremi vrsticami, ki se pomika (`↑` / `↓` se premikata po njem); `Enter` pošlje, `Shift+Enter` začne novo vrstico, `×` zapre. Tekoči agent ga prebere ob naslednji zahtevi; končani se z njim nadaljuje. Dnevnik zabeleži vsako poslano sporočilo; tisto, ki ni bilo dostavljeno, ohrani ploščo odprto in pove zakaj. Kar ste vtipkali, se ohrani, medtem ko je plošča zaprta.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` je zagon workflowa: ena vrstica za ves zagon z njegovim imenom, časom začetka (kjer je prostor), številom agentov, ki jih je zagnal, in njihovim stanjem ter njegovim časom. Pod njim so agenti pri delu, čakajoči ali odpovedani; končani so le našteti. Pritisnite vrstico, da pokažete vse njegove agente, in znova, da jih zložite (`f` pokaže vse zagone). Opis skripte workflowa je v vrstici pod njim. Dnevnik zabeleži začetek zagona in kako se konča, ne pa vsakega njegovega agenta. Agenti zagona ne sprejemajo sporočil ali preklopa modela: pri preizkusu sporočilo, poslano enemu od njih, ni doseglo workflowa, ampak je pozneje zagnalo drugi zagon tega agenta.
- `+ še n` na dnu drevesa, kjer plošča ne more držati vseh agentov: pritisnite, da prelistate vse drevo, vrstica na agenta, glava in tipke pa ostanejo na mestu. `▲` in `▼` obrneta stran (vsaka stran obdrži zadnjo vrstico prejšnje), `×` vrne nazaj. Ko se spet vse prilega (višja plošča, agenti, ki končajo), se plošča sama vrne.
- `▾en` na koncu zgornje vrstice je jezik plošče. Pritisnite (klik ali `ctrl+x tab`, puščice in `Enter`) in izberite enega od 24 v plošči, ki se odpre pod glavo: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Izbira se ohrani za vsako sejo. Dokler ne izberete, plošča sledi Claude Codovi nastavitvi `language`, nato prikaznemu jeziku sistema, sicer angleščini.

| Znak | Pomen |
|---|---|
| `⠹` | teče (vrtavka je narisana v barvi modela) |
| `✓` | končano (zeleno) |
| `✗` | napaka |
| `■` | ustavljeno (rumeno) |
| `◌` | zaganjanje (v barvi modela) |
| `‖` | čaka |
| `○` | nedejaven (v barvi modela) |
| `◆` | klic advisorja (orodje na strežniku; Claude odloči, kdaj ga pokliče). Tik pod vrstico konteksta advisorjev blok kaže njegov model, koliko klicev sta naredila glavna seja in agenti, zadnji klic (kdo, kako dolgo nazaj, kako dolgo je trajal) in povprečno dolžino klicev |
| `◆2` | ob agentu: dvakrat je vprašal advisorja |
| `ctx` | delež kontekstnega okna kot vreme, lestvica token-weather: ☀ <25% rumeno, ☁ <50% cian, ☂ <75% modro, ☇ <90% magenta, ↯ 90%+ rdeče |
| `643.6k / 1M` | vrstica konteksta: porabljeni žetoni nad oknom, kot jih zapiše trak token-weather |
| `▾47%` | delež konteksta; pritisnite, da stisnete pogovor (zažene `/compact`, ko potrdite); utripa, kjer se stiskanje izplača (namig stiskanja) |
| `‖ v vrsti` / `stiskanje` | stiskanje, ki ste ga zahtevali, čaka na konec kroga, nato teče; skill baze znanja pokaže `‖ v vrsti`, nato vrtavko, na enak način |
| `▲ +23.7k` / `▼` | kako je kontekst zrasel ali upadel v zadnjem glavnem krogu (stiskanje ga skrči) |
| `~` | delež konteksta je lokalna ocena: takoj po zagonu, `/resume`, `/clear` ali stiskanju, dokler je prvi odgovor ne izmeri |
| `≈$` | strošek, ocenjen na strani odjemalca, ne račun |
| `seja` / `vse` | poraba paketa, vrstica na okno (5 ur seje; tedensko, ki šteje porabo vseh modelov): trak in porabljeni delež (zeleno, rumeno od 60%, rdeče od 90%; obe sta nastavitvi), nato kdaj se ponastavi, lokalni čas (drug dan z imenom: `petek 18:12`) in čez koliko (`ponastavitev 16:24 · čez 2h12min`). Ozke plošče ju imenujejo `5h` in `7d`. Vrstici se pojavita, ko je odgovor sporočil omejitve, in le na naročnini; od začetka seje se kažejo zadnje znane, označene z `~` (že ponastavljena okna izpuščena), dokler jih odgovor ne potrdi. /resume ali /clear ju ohrani: sta last računa, ne seje |
| `▾en` | jezik plošče; pritisnite, da izberete enega od 24 |
| `▾Opus 5.5` / `▾xhigh` | model in effort seje; pritisnite za spremembo (zažene `/model` / `/effort`) |
| `→ Sonnet` | model ali effort, ki ga je zahtevala plošča, dokler ne začne veljati |
| `◆ ▾Fable 5.2` | advisor; pritisnite za spremembo ali izklop (zažene `/advisor`) |
| `agenti ▾auto` | kaj dobijo novi podagenti v tej seji: njihov model in effort |
| `▾Haiku 5.5` | v vrstici tekočega agenta: preklopi njegov model od naslednje zahteve naprej |
| `▾→Sonnet` | preklop za tekočega agenta, dokler ni šla zahteva z njim |
| `✎` | ob agentovem modelu: pošlji mu sporočilo (končani se nadaljuje) |
| `▣` | zagon workflowa, njegovi agenti pod njim, v barvi črte drevesa (rdeče ob napaki); pritisnite, da pokažete vse njegove agente |
| `× 6  4✓ 1⠹ 1✗` | agenti zagona workflowa: koliko jih je zagnal, nato koliko jih je končanih (zeleno), pri delu (barva modela), neuspelih (rdeče); čakajoči `‖` in ustavljeni `■` rumeno |
| `▲  ▼  9–16 / 34  ×` | vse drevo po stran naenkrat, po pritisku na `+ še n`: obrni stran, katere vrstice se kažejo od koliko, nazaj |
| `▲  ▼  9–16 / 34` | pomoč ali stran, višja od plošče; `j` in `k` tudi obračata stran |
| `►` | na strani: zdaj nekaj požene (skill, zvok, preizkusno obvestilo, stiskanje) |
| `●` / `○` | na strani: vrednost v uporabi / druga, ki jo izbere pritisk |
| `▲` ob `t` | ena od strani optimizacij je vredna pogleda: baza znanja (presežena omejitev velikosti, ocena, ki zahteva delo, stiskanje, iz katerega se je vredno učiti), Žetonska dieta (novi predlogi) ali kontekst (namig stiskanja) |
| `↻3` ob agentu | ista napaka se je v njegovih zadnjih klicih vrnila 3-krat (znak zanke Žetonske diete; samo opazuje) |
| `· high` | effort, ob modelu seje in vsakega agenta: low, med, high, xhigh, max (ozka plošča: lo, md, hi, xh, mx) |

## Nastavitve

Nastavljajo se na strani nastavitev plošče (`o`) ali iz `/config`; obe jih shranita enako. So **globalne**: Claude Code jih hrani v vaših uporabniških nastavitvah (`~/.claude/settings.json`, pod `pluginConfigs`), za vsako sejo in vsak projekt. Kopija, zagnana z `--plugin-dir`, ima svoje (`forge-agent-tree@inline`), ločeno od nameščene.

| Nastavitev | Privzeto | |
|---|---|---|
| Odpri ob zagonu | on | Odpre ploščo ob začetku interaktivne seje |
| Forge HUD | on | Znanstvenofantastični videz; izklopljeno: klasični videz. Na svetli ali ANSI temi obdrži Claude Codove poimenovane barve in ne nariše podlage |
| Gibanje | on | Vrtavka med delom Claudea; luč, ki teče po trakovih s tremi celicami ali več, in utrip po vsaki črti drevesa, tudi v mirovanju. Claude Codova nastavitev zmanjšanega gibanja ga prav tako izklopi |
| Širina | 56 | Stolpci, ki jih zahteva zasidrana plošča; ročno povlečena širina prevlada |
| Vrstice dnevnika | 5 | Koliko vrstic dnevnika plošča kaže (0 do 20; ozki pogled največ eno); 0 skrije dnevnik |
| Omejitve: rumena od | 60 | Delež (%), od katerega trak seje ali vseh modelov postane rumen in lučka HUD kaže POZOR |
| Omejitve: rdeča od | 90 | Delež (%), od katerega postane rdeč in lučka kaže KRITIČNO; nad rumeno |
| Zvok | on | Vsi zvoki plošče naenkrat; vsak dogodek ima svoje stikalo na strani zvokov: agent končan, napaka agenta, agent čaka, konec kroga, rdeči alarm, stiskanje in zagon so vklopljeni, klic advisorja in nov agent sta izklopljena. macOS jih predvaja sam, Windows prek PowerShell, Linux prek `paplay` ali `aplay` |
| Obvestila | on | Vsa obvestila naenkrat, prek Claude Codovega kanala za obvestila (`/config`); vsak dogodek ima svoje stikalo na strani obvestil, vsa vklopljena: agent čaka, napaka, workflow končan, konec kroga, rdeči alarm; in Presledek tam, privzeto 10 sekund, je, kako pogosto največ pride ena vrsta. Besedilo imenuje agenta, zagon workflowa ali začetek vašega poziva. V sistemu Windows, kjer Claude Code v terminalu nima kanala, mod obvestilo pokaže kot obvestilo Windows prek PowerShell (glej [Obvestila v sistemu Windows](#obvestila-v-sistemu-windows)) |
| Vrstica nad pozivom | on | Medtem ko je plošča zaprta, vrstica nad pozivom bere kot token-weatherjeva, z lastnim trakom konteksta plošče tam, kjer token-weather riše svoj graf, in agenti pri delu za njo: `☁ Oblačno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k prejšnji krog  ⠹ 2 teče · 1 čaka`. Kjer je tam tudi token-weatherjeva vrstica, ta obdrži le agente pri delu |
| Samodejna posodobitev | on | Enkrat na dan kopija, nameščena iz marketplacea, na GitHubu preveri novejšo različico in jo namesti (glej [Posodobitve](#posodobitve)) |
| Baza znanja: način pregleda | script | Kako šteje pregled baze znanja, ko ga zažene njena stran: `script` (Node; natančno, manj žetonov) ali `model` (brez Node; več žetonov, manj natančno). `off` ne kaže živih številk na strani, le tiste zadnjega poročila, in brez avtomatike (glej [Baza znanja](#baza-znanja)) |
| Baza znanja: avtomatika | on | Ponovno prešteje številke strani baze znanja ob zagonu, po krogu, ki je urejal datoteko baze znanja, in na svojem časovniku; težava postavi rumeni `▲` ob `t`. Samo bere datoteke in ne stane žetonov |
| Baza znanja: časovnik | 10 | Ob vklopljeni avtomatiki šteje tudi vsakih toliko minut (0, 5, 10 ali 30), da se pokaže tudi urejanje v drugem urejevalniku |
| Baza znanja: samodejni pregled | off | Ob vklopljeni avtomatiki mod ob novi težavi sam zažene hitri pregled, enkrat za vsako stanje baze znanja, ko Claude miruje. Stane žetone |
| Baza znanja: učenje po stiskanju | off | Ko je pogovor stisnjen, mod ob koncu kroga sam zažene učenje, enkrat na stiskanje. Stane žetone |
| Žetonska dieta | on | Iz lokalnih prepisov projekta izmeri, kaj nosi vsaka zahteva, a ta projekt tega nikoli ne uporabi; brez žetonov (glej [Žetonska dieta](#žetonska-dieta)) |
| Žetonska dieta: znak zanke | on | `↻n` ob agentu, ko se je ista napaka vrnila n-krat v njegovih zadnjih 40 klicih; samo opazuje |
| Žetonska dieta: izpusti orodja | on | Predlaga orodja in strežnike MCP, ki jih projekt ni nikoli uporabil; `► izpusti` enega vzame iz sej tega projekta, `↺ vrni` ga vrne. Izklop: nič se ne predlaga ali izpusti |
| Stiskanje: prag | 50 | Ob koncu kroga, od tega deleža (%) kontekstnega okna, plošča pove, da se stiskanje izplača: `▾` v glavi utripa, enkrat se oglasita zvok in toast. Od 20 do 90 v korakih po 5 ali izklop; nikoli, preden kontekst nad zadnjim dnom zraste za 200k žetonov (glej [Stiskanje pri pragu](#stiskanje-pri-pragu)) |
| Stiskanje: samodejno | on | Pri pragu mod ob koncu kroga sam zažene `/compact`, namesto namiga; nikoli, medtem ko dela podagent ali zagon workflowa. Stane en klic povzetka, podrobnosti pa se izgubijo |
| Stiskanje: toast | on | Toast namiga, enkrat na cikel; nobenega, ko mod stiska sam. Njegov zvok je na strani zvokov (`Stiskanje`) |

### Globalno ali samo ta seja

Kaj plošča nastavi in kako dolgo traja:

| Ohranjeno | Kaj | Kje |
|---|---|---|
| **Globalno**, vsaka seja | zgornje nastavitve | Claude Codove uporabniške nastavitve (`pluginConfigs`) |
| | jezik plošče (`▾en`) | lastna shramba moda |
| | model seje (`▾Opus 5.5`), effort (`▾xhigh`) in advisor (`◆ ▾Fable`) | nastavitve Claude Code: plošča zažene `/model`, `/effort` in `/advisor`, ki jih shranijo kot privzete za nove seje |
| | ali se kažejo končani agenti (`f`) in dnevnik (`l`) | lastna shramba moda |
| | kdaj je tekel zadnji pregled posodobitve (enkrat na dan, glej [Posodobitve](#posodobitve)) | lastna shramba moda |
| **Ta projekt** | način učenja in omejitve velikosti baze znanja | pravilnik projekta, `AI/README.md`, ki ga spremeni stran baze znanja (z varnostno kopijo v `AI/.kb/`); ko je commitan, ga delijo vsi, ki delajo na projektu |
| | katero stanje baze znanja je mod preveril sam (Baza znanja: samodejni pregled) | lastna shramba moda, po mapi projekta |
| | meritev Žetonske diete, orodja, ki ste jih izpustili ali obdržali | lastna shramba moda, po mapi projekta |
| **Samo ta seja** | model in effort, ki ju dobijo novi podagenti (`agenti  model: ▾auto   effort: ▾auto`) | lastna shramba moda, po seji: `/resume` ju vrne, nova seja začne na `auto` |
| | tekoči podagent, preklopljen na drug model | ta agent, dokler teče |
| | effort, poslan s sporočilom podagentu | naslednje zahteve tega agenta |
| | nastavitve stiskanja, kjer na strani konteksta velja `Ta seja` (privzeto) | zapis seje: `/resume` jih vrne; nova seja začne s kopijo globalnih |
| | odprti ali zloženi zagoni workflowov, prikazani pogled (drevo, pomoč, stran) | do konca seje |

## Posodobitve

Claude Code posodablja vtičnike iz marketplacea le tam, kjer ima ta marketplace vklopljeno samodejno posodabljanje, pri drugih kot uradnih pa je izklopljeno. Zato mod preverja sam:

- **Kdaj:** enkrat na dan, ko se začne interaktivna seja; zagona nikoli ne zadržuje.
- **Kako:**
  1. `claude plugin list --json` mu pove nameščeno različico in ali je prišla iz marketplacea. Kopija, zagnana iz mape (`--plugin-dir`), se nikoli ne posodobi.
  2. Ena zahteva prebere različico v `plugin.json` repozitorija na GitHubu.
  3. Samo če je ta višja, zažene `claude plugin update forge-agent-tree@<marketplace>`.
- **Potem:** obvestilo pove, da je nova različica nameščena; `/reload-plugins` ali ponovni zagon jo naloži. Če posodobitev ne uspe, obvestilo poda ukaz za ročni zagon, ta različica pa se ne poskusi znova.
- **Izklop:** nastavitev Samodejna posodobitev (stran nastavitev ali `/config`) ali katera koli od teh nastavljenih: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Zasebnost:** kaj preverjanje pošlje in komu, je v [PRIVACY.md](../PRIVACY.md).

Claude Codovo samodejno posodabljanje je mogoče vklopiti tudi za ta marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Baza znanja

Claude Code v vsako sejo in vsakega agenta, ki ga zažene, naloži navodilno datoteko projekta (`CLAUDE.md` in to, kar uvaža). Mod prinaša štiri skille, ki to datoteko ohranjajo majhno in ažurno:

- **`forge-kb-init`** postavi majhno jedro (`AGENTS.md`) s kazalom datotek tem, ki jih naloga prebere le, ko jih potrebuje, pravilnik in pravilo učenja. Zastavi nekaj vprašanj, predlaga datoteke in jih zapiše šele po vaši odobritvi. Nikoli ne prepiše.
- **`forge-kb-check`** pregleda velikost, ponovitve, zastarelo besedilo, protislovja in mrtve reference ter pove, ali naj pustite tako, uredite ali razdelite. Samo bere.
- **`forge-kb-learn`** ohrani, kar je seja naučila, po strogem merilu in z dokazi. Piše sam in to zabeleži ali pa najprej predlaga, kot določa pravilnik projekta.
- **`forge-kb-optimize`** razdeli jedro, kjer se splača: najprej iz nedavnih nalog projekta oceni, kaj zapusti jedro in koliko bi ga naloge prebrale nazaj, in besedilo premakne od besede do besede le, kjer se ravnotežje splača. Razdeli tudi datoteke tem, ki presegajo svojo omejitev velikosti, za eno raven in po razdelkih, uredi, kar je našel pregled, in na zahtevo gre skozi vsako vrstico. Piše šele po vaši odobritvi, z varnostno kopijo.

Pritisnite `t`, nato `Baza znanja`. Stran kaže, kaj naloži vsaka seja, oceno zadnjega pregleda in kaj se je od takrat spremenilo, z gumbom za vsak skill, ter način učenja in omejitve velikosti iz pravilnika. Dokler baza znanja ni postavljena, blok `Prvi koraki` na njenem mestu oštevilči korake in označi tistega, ki ga je treba narediti. Zagon je navaden krog vaše seje in stane žetone. Nič ne teče samo, razen če vklopite eno od dveh nastavitev.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: baza znanja, 1 minuta 19 sekund"></a></p>

**Baza znanja** (1:19). Init vpraša in predlaga, pregled poda oceno, delo jo dopolnjuje, optimizator pa načrtuje razdelitev.

Vse o njej, od prve postavitve do ocen, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md).

## Žetonska dieta

Vsaka zahteva nosi orodja seje, seznam orodij, ki jih lahko naloži po potrebi, navodila strežnikov MCP in seznam skillov, ne glede na to, ali jih delo uporablja. Žetonska dieta iz sej projekta na vašem računalniku izmeri, kaj vsaka zahteva nosi, projekt pa tega nikoli ne uporabi, v žetonih na zahtevo in kot strošek tedna.

- **Orodja in strežniki MCP**, ki jih v vsaj 10 sejah v dveh tednih ni uporabila nobena seja, se predlagajo: `► izpusti` enega vzame iz sej tega projekta, `✕ obdrži` ustavi predlog, `↺ vrni` enega vrne. Tekoči pogovor obdrži svoja orodja do naslednjega stiskanja, tako da njegov predpomnilnik zdrži.
- **Znak zanke:** `↻3` ob agentu, ko se je ista napaka v njegovih zadnjih klicih vrnila trikrat. Samo opazuje.
- **Brez klica modela, brez žetonov, brez zapisane datoteke.** Delovna površina, vaša lastna orodja in splet se nikoli ne predlagajo.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Žetonska dieta, 1 minuta 34 sekund"></a></p>

**Žetonska dieta** (1:34). Kar nosi vsaka zahteva, projekt pa tega nikoli ne uporabi: z enim pritiskom se izpusti in prav tako zlahka vrne.

Pritisnite `t`, nato `Žetonska dieta`. Vse o njej je v [TOKEN_DIET.md](TOKEN_DIET.sl.md).

## Stiskanje pri pragu

Vsaka zahteva prebere ves pogovor iz predpomnilnika poizvedb. Na oknu 1M lahko pogovor zraste na več sto tisoč žetonov, preden ga Claude Code stisne sam (blizu meje okna ali po približno uri mirovanja), in vsaka zahteva plača za vse to. Stiskanje namesto njega pusti povzetek, zato zahteve za njim nosijo manj.

- **Privzeto samodejno:** ob koncu kroga, kjer je kontekst dosegel prag (privzeto 50%), mod sam zažene `/compact`, brez zvoka ali toasta; dnevnik to zabeleži.
- **Namig, ob stikalu:** z izklopljenim `Samodejno` namesto tega v glavi utripa `▾`, stran konteksta pove, koliko stiskanje zdaj prihrani na zahtevo, enkrat pa se oglasita zvok in toast. Odločite vi: vrstica `Kontekst` na tej strani stisne po potrditvi.
- **Le kjer se izplača:** nikoli, preden kontekst nad zadnjim dnom zraste za 200k žetonov (dno je to, kar je zahteva nosila takoj po zadnjem stiskanju), nikoli nad 90% (najprej pride lastno stiskanje Claude Code), ne medtem ko dela podagent ali zagon workflowa, in ne v 10 minutah po zadnjem stiskanju. Na oknu 200k to skoraj nikoli ne drži in tam zadošča lastno stiskanje Claude Code.
- **Globalno ali ta seja:** veljajo lastne nastavitve te seje (privzeto) ali globalne nastavitve (`/config`). Seja začne z obojimi enakimi in jih obdrži prek `/resume`. Sprememba na strani ostane v tej seji; če jih želite spremeniti za nove seje, najprej izberite `Globalno` ali jih nastavite v `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: stran konteksta, 1 minuta 4 sekunde"></a></p>

**Stran konteksta** (1:04). Kje je pogovor, stiskanje pri pragu ob koncu kroga ali le namig.

Stiskanje stane en klic povzetka, podrobnosti pa se izgubijo: Claude bo morda znova bral datoteke. Pritisnite `t`, nato `Kontekst`. Vse o njem je v [CONTEXT.md](CONTEXT.sl.md); kako smo ga ovrednotili na pravih prepisih, v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#stiskanje-pri-pragu).

## Optimizacija žetonov

Delamo na načinih, kako porabiti manj žetonov, ne da bi bili odgovori slabši.

- **Optimizacija baze znanja** ohranja majhno, kar naloži vsaka seja: jedro in datoteke tem, ki se preberejo le, ko jih naloga potrebuje. Postavitev, pregled, učenje in optimizator so del moda (glej [Baza znanja](#baza-znanja)); metoda deluje tudi ročno.
- **Žetonska dieta** izmeri, kaj nosi vsaka zahteva, projekt pa tega nikoli ne uporabi, in na pritisk izpusti neuporabljena orodja (glej [Žetonska dieta](#žetonska-dieta)).
- **Stiskanje pri pragu** stisne pogovor, ko se stiskanje izplača (privzeto vklopljeno), ali pa, ko je to stikalo izklopljeno, pove, kdaj se izplača (glej [Stiskanje pri pragu](#stiskanje-pri-pragu)).
- **Namigi za delegiranje** so še v fazi raziskave. Kadar je nalogo mogoče razdeliti, bi model dele predal podagentom, vsakega na modelu in ravni effort, ki ustreza delu.

Dokumentiramo odprto: metoda, meritve, stroški in napake so v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md).

## Razvoj

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Datoteke:
- `hooks/register.tsx`: hooki.
- `hooks/model.ts`: spremembe stanja kot čiste funkcije.
- `hooks/layout.ts`: plošča kot vrstice, prilagojene njenim stolpcem in vrsticam.
- `hooks/format.ts`: imena, številke in širine; časi v jeziku plošče.
- `hooks/words.ts` in `hooks/langs-*.ts`: besede plošče v vsakem od njenih 24 jezikov.
- `hooks/update.ts`: dnevno preverjanje posodobitve, kot čiste odločitve.
- `hooks/kb/`: odločitve baze znanja kot čiste funkcije, skupne skriptam skillov in plošči.
- `scripts/`: vstopna točka skillov v Node (Node 22.18 ali novejši); samo bere in piše datoteke.
- `skills/forge-kb-*/`: skilli baze znanja.
- `types/index.d.ts`: pogodba `$.state`.

## Ključne besede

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

## Podprite projekt

**Agent Tree // Forge** razvijamo in vzdržujemo neodvisno, na voljo pa je brezplačno.

Če vam ta vtičnik prihrani čas pri razvoju, pomaga vašemu poslu ali olajša vsakodnevno delo, razmislite, da repozitoriju na GitHubu date ⭐.

- ⭐ [Označite repozitorij z zvezdico](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Delite svoje povratne informacije in izkušnje
- 🐛 [Prijavite napake in predlagajte izboljšave](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Priporočite vtičnik drugim razvijalcem
- ☕ Razmislite o sponzoriranju njegovega nadaljnjega razvoja

Že preprosta zvezdica na GitHubu je pomemben način, da se zahvalite.

**Odprta koda je brezplačna za uporabo, a ni brezplačna za ustvarjanje in vzdrževanje.**

---

## Licenca

Apache-2.0
