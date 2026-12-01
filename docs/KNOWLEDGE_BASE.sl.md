# Baza znanja

> **Novo v 0.2.0.** Štirje skilli in stran na plošči postavijo, pregledajo, razširjajo in optimizirajo navodila, ki jih Claude Code naloži v vsako sejo projekta. Tečejo le, ko jih zaženete, ali ko vklopite eno od dveh nastavitev, ki sta privzeto izklopljeni. Dele, ki še niso zgrajeni, navaja [Česa še ni](#česa-še-ni).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: baza znanja, 1 minuta 19 sekund"></a><br>Video dolžine 1:19 z angleško pripovedjo.</p>

Claude Code v vsako sejo naloži navodilno datoteko projekta. To je `CLAUDE.md` skupaj z vsemi datotekami, ki jih uvaža. Vsak splošni podagent in vsak agent workflowa jo naloži znova. Taka datoteka rada raste, dokler večina ni več o drugih nalogah kot tisti, ki je pri roki.

Baza znanja jo ohranja majhno. Ima dva dela:
- **jedro**, ki ga potrebuje vsaka naloga;
- **datoteke tem**, ki jih naloga prebere le, ko jih potrebuje.

Jedro vsebuje **kazalo**, ki imenuje naloge, ki morajo prebrati posamezno datoteko teme.

Metoda za tem, meritve in kaj stanejo so na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#optimizacija-baze-znanja).

## Vsebina

- [Postavitev](#postavitev)
- [Zakaj ohranjati jedro majhno](#zakaj-ohranjati-jedro-majhno)
- [Prvi koraki](#prvi-koraki)
- [Skilli](#skilli)
  - [forge-kb-init: postavitev](#forge-kb-init-postavitev)
  - [forge-kb-check: je v redu?](#forge-kb-check-je-v-redu)
  - [forge-kb-learn: da raste naprej](#forge-kb-learn-da-raste-naprej)
  - [forge-kb-optimize: razdeli, kjer se splača, uredi](#forge-kb-optimize-razdeli-kjer-se-splača-uredi)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Dve nastavitvi pravilnika](#dve-nastavitvi-pravilnika)
- [Stran plošče](#stran-plošče)
- [Varnost](#varnost)
- [Zahteve](#zahteve)
- [Stroški in podatki](#stroški-in-podatki)
- [Česa še ni](#česa-še-ni)

## Postavitev

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Jedro je `AGENTS.md`**, `CLAUDE.md` pa ga le uvaža, ker `AGENTS.md` berejo tudi druga orodja za programiranje.
- **Kazalo je tisto, zaradi česar deluje.** Vsaka vrstica imenuje datoteko teme in naloge, ki jo morajo prebrati najprej, na primer „dotik plačilnega toka ali povračilo“. Imenujte naloge in temo, ne le datotek: pri naših preizkusih sprožilec, ki je imenoval samo datoteke, ni zaznal naloge, ki je bila o njegovi temi.
- **„Always“** vsebuje nekaj enovrstičnih pravil, ki jih mora upoštevati vsaka naloga, vsako s kazalcem na datoteko s podrobnostmi. Pravilo, ki ga je drago prekršiti in prečka teme, sodi sem. Taka vrstica je delovala, tudi ko datoteka teme ni bila odprta.
- **Delite jo.** Commitajte `CLAUDE.md`, `AGENTS.md` in `AI/`, da vsi, ki delajo na projektu, dobijo ista navodila. Zunaj verzioniranja ostane le `AI/.kb/`. To postavi init, razen če zahtevate drugače.

## Zakaj ohranjati jedro majhno

- **Vsaka vrstica jedra se plačuje znova in znova.**
  - Ko se zažene seja ali agent ali ko predpomnilnik poizvedb poteče, se jedro zapiše v predpomnilnik. Claude Code uporablja enourno življenjsko dobo predpomnilnika, zapis vanj pa stane dvakratno vhodno ceno.
  - Pri vsaki drugi zahtevi se jedro bere iz predpomnilnika po majhnem delčku vhodne cene.
- **Dobiček je največji tam, kjer se veliko kontekstov začne hladno:** podagenti, agenti workflowa, brezglavi zagoni, potekel predpomnilnik. V dolgem pogovoru se jedro bere iz predpomnilnika, kar je poceni, zato je prihranek tam majhen. Vsaka seja pa vseeno pridobi prostor v svojem kontekstu.
- **Tudi branje datotek tem stane.** Datoteka teme, ki jo naloga prebere, ostane v njenem kontekstu, branje pa lahko vzame dodatne kroge. Razdelitev se splača le pri natančnih sprožilcih. Če vsaka naloga prebere vsako datoteko teme, se ne prihrani nič.
- **Brez obljub.**
  - Ne obljubljamo boljših odgovorov.
  - Pri naročnini ne moremo reči, za koliko počasneje se izčrpavajo omejitve porabe.

## Prvi koraki

1. **Namestite mod** (glej [README](README.sl.md#namestitev)). Skilli pridejo z njim.
2. **Odprite stran.** V mapi projekta odprite ploščo in pritisnite `t` (stran optimizacij). Dokler baza znanja ni postavljena, njena vrstica pravi `ni nastavljena · ← začni tukaj ▸`. Pritisnite jo.
   - Ali vnesite `/forge-agent-tree:forge-kb-init`: Claude Code navede skille pod imenom vtičnika.
3. **Sledite bloku `Prvi koraki`.** Oštevilči korake in označi tistega, ki ga je treba narediti: korak utripa, ob njem pa to pove opozorilo (`← začni tukaj`). Pregled, Učenje in Optimizacija se odprejo, ko Init zapiše okvir: jedro s pravilnikom. Šteje tudi jedro brez pravila učenja; stran tedaj pove, da se Claude uči le na zahtevo.
4. **Pritisnite `► Init`.**
   - Pregleda projekt in v enem sporočilu zastavi nekaj vprašanj. Vsako vprašanje je mogoče preskočiti, tudi „privzeto“ je odgovor.
   - Nato predlaga datoteke: njihovo drevo, namen in sprožilec vsake datoteke ter osnutek jedra. Še nič ne zapiše.
5. **Odobrite.** Preberite predlog, nato pritisnite `► zapiši` (utripa, `← ko bo Claude predlagal`) ali znova zaženite skill z `write`.
   - `► zapiši` se pojavi takoj, ko se konča krog initia, tudi po njegovih vprašanjih: stran ne loči vprašanj od predloga. Pritisnite ga, ko je Claude predlagal datoteke.
   - Če `write` ni zapisal ničesar, se `► zapiši` enkrat vrne, za primer, da je Claude namesto tega predlagal. Drugi `write`, ki ne zapiše ničesar, pomeni, da ni bilo česa zapisati, in gumb se ne vrne več.
   - Zakaj drugi pritisk: dovoljenja skilla trajajo le za krog, v katerem je bil zagnan.
   - Deluje tudi navaden „da“, vendar vas Claude Code nato vpraša za dovoljenje pred vsakim zapisom.
6. **Od takrat naprej** se prikaže cela stran:
   - `► hitro` utripa, z `naprej: prva ocena`, do prvega pregleda. Pregleda bazo znanja in poda oceno;
   - učenje jo ohranja ažurno (glej [spodaj](#forge-kb-learn-da-raste-naprej)).

## Skilli

Vsak skill teče kot navaden krog vaše seje, na njenem modelu, kot da bi ga vtipkali. Gumbi plošče ga vtipkajo namesto vas. Medtem ko je Claude zaseden, Claude Code zagon postavi v vrsto do konca kroga.

### forge-kb-init: postavitev

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Kar baza znanja doda, ni povzetek kode: koda opisuje sama sebe, kopija pa se od nje oddalji. Init zapiše tri stvari:
1. **Okvir:**
   - jedro s kazalom, pravila za njegovo vzdrževanje in pravilo za učenje;
   - `CLAUDE.md`, ki jedro le uvaža;
   - pravilnik;
   - datoteke tem za področja projekta.
2. **Kar vedo le ljudje:** čemu projekt služi, odločitve in zakaj, ter česa ne početi. Pride iz vaših odgovorov, nikoli iz ugibanja.
3. **Minimalni zemljevid projekta:** le tisto, kar je počasno ugotoviti. To pomeni, kako projekt zgraditi, preizkusiti in zagnati, njegove vstopne točke in kratko tabelo najvišjih map.

**Koraki:**
1. **Pregled.** Prebere, kaj naloži Claude Code, datoteke tem, pravilnik, navodilne datoteke drugih orodij, manifeste, CI, dokumente in mape ter velikost in starost zgodovine.
2. **Intervju**, vsako vprašanje je mogoče preskočiti:
   - čemu projekt služi in za koga;
   - jezik pogovora z vami (privzeto tisti, v katerem pišete) in jezik baze znanja (privzeto angleščina);
   - dosedanje odločitve, česa ne smemo početi in kaj se ne bo gradilo;
   - način dela;
   - konvencije, ki jih koda ne kaže;
   - ali naj bo baza znanja zunaj verzioniranja (privzeto ne);
   - način učenja (privzeto piše samodejno).
3. **Predlog** in ustavitev, dokler ga ne odobrite.
4. **Zapis**: najprej varnostna kopija, nato datoteke, nato varovalo (glej [Varnost](#varnost)).

**Na projektu, ki že ima navodila:**
- **Nikoli ne prepiše.** Kar doda, gre ob obstoječe besedilo, varovalo pa preveri, da je vsaka vrstica, ki je bila tam, še vedno tam. Vrstica se lahko tudi premakne v drugo datoteko.
- **`CLAUDE.md` z vsebino** ima besedilo premaknjeno od besede do besede v `AGENTS.md` in postane uvoz.
- **Obstoječi `AGENTS.md` ali pravilnik ostane.** Predlagani so le deli okvira, ki jim manjkajo, v njunem lastnem glasu.
- **Navodilne datoteke drugih orodij** (Copilot, Cursor, Gemini) se preberejo: njihova pravila projekta se predlagajo za jedro, z navedbo vira. Nobena se ne izbriše.
- **Ne razdeljuje in ne ureja.** Predlaga pregled, ki pove, ali je eno ali drugo potrebno.

**V drugem jeziku** je vsaka datoteka napisana v tem jeziku, z eno izjemo: vrstica z omejitvami velikosti v pravilniku ostane v angleščini, ker jo orodja berejo.

### forge-kb-check: je v redu?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Pregleda jedro in datoteke tem ter poda oceno.

**Kaj pregleda:**
- **Šteje skripta,** natančno in brezplačno:
  - velikosti, glede na omejitve velikosti projekta;
  - ponovitve, od besede do besede;
  - mrtve reference na datoteke in poti, ki ne obstajajo, in na razdelek samo po naslovu (`see "Sounds"`), kadar ta razdelek stoji v drugi datoteki, kot jih pusti razdelitev;
  - ali je `AI/.kb/` prezrta v verzioniranju;
  - kaj se je spremenilo, odkar je bila baza znanja zabeležena, na primer nov razdelek, dodan na koncu jedra.
- **Presoja model:**
  - ponovitve z drugimi besedami;
  - zastarelo besedilo;
  - protislovja;
  - kateri deli jedra sodijo le k eni temi: delež jedra, ki bi ga bilo mogoče razdeliti.
- **S `thorough`** preveri tudi do 10 trditev glede na kodo.

**Samo bere.** Piše svoje poročilo in nič drugega, pod `AI/.kb/`: `check-<time>.md` z `.json` ob njem in `check-latest.json` za ploščo.

**Ocene:**

| Ocena | Kdaj | Kaj storiti |
|---|---|---|
| ▲ **Razdeli** | Jedro je nad svojo omejitvijo velikosti in polovico ali več bi bilo mogoče razdeliti. Ta ocena je pred drugimi. | Zaženite [optimizator](#forge-kb-optimize-razdeli-kjer-se-splača-uredi): najprej oceni ravnotežje in besedilo premakne od besede do besede le, kjer se to splača. |
| ▲ **Razdeli dodatno** | Isto, kjer datoteke tem že obstajajo. | Isto. |
| ✓ **Pusti tako** | Jedro je znotraj svoje omejitve velikosti, z največ 5 ugotovitvami o ponovitvah ali zastarelem, in brez napake. | Nič. Poročilo našteje ugotovitve, če jih želite popraviti. |
| ✓ **Pusti tako, nad omejitvijo** | Isto, a jedro je nad svojo omejitvijo. | Dvignite omejitev velikosti jedra na vrednost, ki jo predlaga poročilo: velikost jedra plus desetina, zaokroženo navzgor na 5 KB. Uporabite vrstico strani `Omejitev velikosti jedra` ali uredite vrstico pravilnika. |
| ▲ **Uredi ročno** | Več kot 5 ugotovitev ali napaka, a skupaj največ 10. | Popravite navedene ugotovitve (vsaka ima `file:line`) ali prosite Claudea, naj jih popravi. |
| ▲ **Uredi** | Skupaj več kot 10. | Zaženite optimizator z `tidy`: za vsako ugotovitev predlaga popravek in uporabi tiste, ki jih obdržite. |

- **Napaka šteje ne glede na velikost:** mrtva referenca, protislovje ali trditev, ki ji koda nasprotuje.
- **Zadnje štiri ocene veljajo,** kadar je jedro znotraj svoje omejitve velikosti ali nad njo, a z manj kot polovico, ki bi jo bilo mogoče razdeliti.
- **Pragovi** (5, 10 in polovica) so presojene vrednosti. Določeni so bili na peščici projektov in so za vsak projekt enaki.

**Česa ocena ne upošteva** (novo v 0.2.1):
- **Naslovi in uvodna vrstica razdeljene datoteke** ne štejejo kot ponovitve: razdelitev namenoma pusti naslov premaknjenega razdelka na njegovem starem mestu.
- **Namenoma ohranjena ugotovitev:** ugotovitev, ki jo je urejanje optimizatorja ohranilo, kakršna je, z razlogom, se zabeleži v `AI/.kb/kept.json`. Poročilo jo navede pod „Kept on purpose“, ocena pa je ne upošteva, dokler se njeno besedilo ne spremeni. Tako se ocena ustali po enem urejanju.
- **Referenca prek starega mesta premaknjenega razdelka** še vedno vodi tja, prek opombe, ki je ostala na njegovem mestu. Poročilo jo navede za urejanje, ki jo lahko usmeri na novo datoteko.
- **Datoteke tem nad svojo omejitvijo velikosti** so navedene s korakom, ki jih razdeli (`plan` optimizatorja). Datoteka, ki jo je načrt ohranil celo, je navedena posebej, z razlogom.

**Ocenjeni prihranek.** Poročilo ocenjuje tudi, kaj bi prihranila razdelitev. Ponovi zabeleženo interaktivno delo projekta iz Claude Codovih lokalnih prepisov, kot da bi bil del jedra, ki ga je mogoče razdeliti, že v datotekah tem.
- Je projekcija, ne meritev, in ocena od nje ni odvisna.
- Projekt brez zgodovine dobi dobiček na dogodek (zahteva iz predpomnilnika, hladen zagon, nov agent) in primer dneva, kot tak označena.

**Branja datotek tem.** Kjer datoteke tem obstajajo, poročilo iz istih lokalnih prepisov šteje tudi, koliko najnovejših interaktivnih sej (do 30) je prebralo vsako datoteko teme. Datoteka, ki jo je prebralo vsaj polovica, ko je sej 10, je imenovana: morda sodi v jedro. To je meritev, je le navedena in ocena od nje ni odvisna. Štejejo se le branja glavne niti, ne podagenta.

**Dva načina štetja:**
- **`script`** (privzeto): šteje Node. Je natančen in porabi manj žetonov.
- **`model`**: model šteje sam, Node ni potreben. Stane več žetonov in je manj natančen.
- Kjer Node manjka, skill to pove in ponudi način modela. Sam nikoli ne preklopi.

### forge-kb-learn: da raste naprej

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Merilo.** Vnos pride noter le, če ga prihodnja seja iz kode ne bi ugotovila v petih minutah, tej seji pa bi prihranil ure. Primeri so meritev, zid, v katerega smo trčili, zavrnjena alternativa (in zakaj) ali past. „Nič vrednega ohranitve“ je veljaven in pogost odgovor.

**Učenje poteka na dva načina:**
1. **Ob koncu naloge, po pravilu učenja v jedru**, ki ga zapiše init. Claude se vpraša, ali je naloga naučila kaj, kar doseže merilo. Če je, to zapiše, kamor sodi, z dokazi, zabeleži in svoj odgovor konča z eno vrstico, kaj je zapisal. V načinu najprej predlaga namesto tega našteje kandidate. Če nič ne doseže merila, ne reče ničesar. To ne potrebuje posebnega zagona.
2. **Skill, za premišljeno žetev:**
   - te seje od njene zadnje žetve do zadnjega stiskanja (kar je prišlo po njem, je še v Claudeovem kontekstu);
   - ali pretekle seje projekta (`session <id>`).

**Kako skill deluje:**
- **Prebere povzetek prepisa seje:** besede obeh strani, eno vrstico za vsak klic orodja, prve vrstice napake in odgovore podagentov. Izpusti razmišljanje in rezultate orodij. Dolga seja se bere po delih.
- **Popravi, preden doda.** Kar je delo dokazalo kot napačno ali zastarelo, je na vrsti prvo, vsak popravek kot samostojen vnos.
- **Vsakega kandidata usmeri:**
  - v jedro, le za tisto, kar oblikuje vsako nalogo;
  - v datoteko teme, kjer bo bralec, ko jo potrebuje;
  - v komentar v kodi;
  - v osebni spomin asistenta, za to, kako rad dela posameznik. Te le našteje, ne zapiše;
  - ali nikamor.

**Dva načina,** nastavljena v pravilniku:
- **Piše samodejno** (privzeto): zapiše vnose in vsakega zabeleži v `AI/.kb/learn-log.md`, najnovejše prvo. Popravek ohrani staro besedilo v dnevniku.
- **Najprej predlaga:** našteje kandidate, oštevilčene, z dokazi, in se ustavi. `► zapiši` ali skill z `write 1 3` zapiše tiste, ki jih obdržite.
- **`propose`** vedno najprej našteje, ne glede na način.

**Spremlja, kar je zapisal** (novo v 0.2.0):
- **Detektor za pravilo o ukazu ali okolju** (program, ki manjka, oblika ali stikalo, ki ga ukaz potrebuje, pot, različica), nikoli za oblikovno odločitev. Glej [Dokazi za pravila](#dokazi-za-pravila).
- **Nikoli ne doda nazaj, kar ste odstranili.** Ko vnos, za katerega dnevnik pravi, da ga je dodal, izgine iz baze znanja, optimizator pa ga ni premaknil ali prepisal, učenje to šteje kot odstranitev z vaše strani in ga ne doda znova.

**Česa nikoli ne naredi:**
- **Nikoli ne odstrani ali razveljavi odločitve osebe**, na primer pravila, ki ste ga postavili, ali „ne bomo naredili“. Namesto tega vam odločitev našteje.
- **Nikoli ne commita.**

### forge-kb-optimize: razdeli, kjer se splača, uredi

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Dela dvoje in piše šele po vaši odobritvi:
1. **Razdelitev:** iz jedra v datoteke tem premakne, kar potrebujejo le nekatere naloge, od besede do besede, kjer se ravnotežje splača. Razdeli tudi datoteke tem, ki presegajo svojo omejitev velikosti.
2. **Urejanje:** popravi, kar je našel pregled (ponovitve, zastarelo besedilo, mrtve reference), ali pa na zahtevo gre skozi vsako vrstico.

**Zakaj najprej oceni.** Premik besedila iz jedra prihrani njegove žetone pri vsaki zahtevi seje, ki ga ne bere. Seja, ki ga bere, plača žetone datoteke nazaj, vsako branje pa vzame dodatne kroge, od katerih vsak znova prebere ves kontekst. Pri naših preizkusih je razdelitev na enem projektu prihranila 20%, na drugem pa stala 15% več: tam je malo besedila zapustilo jedro in večina nalog je nove datoteke prebrala nazaj eno za drugo. Zato optimizator pred vsakim predlogom oceni ravnotežje in ne predlaga ničesar, kadar se ne splača.

**`plan`** (privzeto) samo bere:
1. **Vzorec lastnih nalog projekta:** najnovejših 30 zahtev iz Claude Codovih lokalnih prepisov projekta (prva prava zahteva seje in vsaka po `/clear` ali dolgem premoru). Pri manj kot 10 model sam napiše 15 tipičnih nalog, poročilo pa to pove.
2. **Prehod modela:** cilj za vsak blok jedra (ostane, nova datoteka teme, obstoječa), ime in sprožilec vsake nove datoteke ter za vsako nalogo vzorca datoteke, ki bi jih prebrala. Naloga, katere besedilo ne pove, o čem je (odobritev, „nadaljuj“), je označena kot nejasna in izpuščena.
3. **Pravila, po skripti:**
   - datoteka, ki bi jo prebrala polovica nalog ali več, ostane v jedru;
   - dve datoteki, ki ju skupaj bere vsaj 70% nalog, ki berejo eno ali drugo, pri čemer je ena pod 3 KB, postaneta ena;
   - datoteka pod 2 KB se pridruži datoteki, s katero se bere najpogosteje, ali ostane v jedru;
   - vrstica vsake nove datoteke v kazalu se šteje tudi: naloži se v vsako sejo.
4. **Ravnotežje:** za vsako novo datoteko njeni žetoni pri vsaki zahtevi seje, ki je ne bere, nasproti 4 dodatnim krogom seje, v kateri se bere. Dolžina in kontekst seje sta mediani projekta samega, iz njegovih prepisov; pri manj kot 3 zabeleženih sejah privzeti vrednosti (40 zahtev, kontekst 80k žetonov), poročilo pa to pove. 4 krogi na branje so bili umerjeni na izmerjenih zagonih dveh projektov. Kjer datoteke tem že obstajajo in je zabeleženih dovolj sej, se uporabijo njihovi izmerjeni deleži branj.
5. **Ocena:** „razdeli“, ko neto prihranek doseže 10% tega, kar jedro stane sejo; sicer „pusti tako“ in, kjer je jedro nad svojo omejitvijo velikosti, nasvet, naj omejitev dvignete.

Poročilo (`AI/.kb/optimize-<time>.md`) podaja jedro pred in po, nove datoteke z njihovimi sprožilci in deleži, kaj ostane v jedru in zakaj ter ravnotežje. Ne kaže besedila nobene naloge, le števila in deleže.

**Datoteke tem nad svojo omejitvijo velikosti** (novo v 0.2.1). `plan` vzame tudi vsako datoteko teme, ki presega svojo omejitev velikosti, razen če jo je načrt ohranil celo:
- **Model dela iz orisa datoteke:** iz njenih razdelkov, razdelek nad omejitvijo pa vidi kot njegov uvodni del in njegove podrazdelke. Del prebere le, kjer naslov ne pove dovolj, nikoli cele datoteke.
- **Ena raven, brez drevesa.** Nova datoteka stoji ob svoji starševski datoteki, kazalo jedra pa jo imenuje v vrstici starševske datoteke, s tem, kdaj jo prebrati: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.“ Naslov premaknjenega razdelka ostane na starem mestu, pod njim pa „Moved word for word to `FRONTEND_DIALOGS.md` on …“, zato stare reference še vedno vodijo tja.
- **O predlogu odloča omejitev velikosti; ocena le obvešča.** Vsaka postavka pove, kaj bi razdelitev prihranila ali stala v žetonih na sejo, po ceni branja iz predpomnilnika. Datoteka teme se plača le, kadar jo naloga prebere, zato na veliki bazi znanja razdelitev pogosto prihrani malo, in poročilo to pove: „proposed for the size limit“.
- **Prostor v jedru.** Vsaka nova datoteka doda v kazalo jedra stavek, pri vsaki zahtevi. Model izve, koliko prostora jedru še ostane, in raje izbere nekaj širših datotek kot veliko ozkih. Poročilo ob vsaki postavki pove velikost jedra: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Ohranjeno celo:** datoteka, ki se ne da razdeliti (en razdelek brez podrazdelka ali arhiv, ki ga ne bere nobena naloga), ostane cela, z razlogom. Razdelitev, ki bi datoteko pustila nad omejitvijo, jo bodisi razdeli dodatno bodisi pove, zakaj ta datoteka ostane cela. Tudi razdelitev, ki jo izpustite iz številk, ostane cela, po vaši besedi. Vsaka se zabeleži v `AI/.kb/kept.json` in se ne predlaga znova, dokler datoteka ne zraste za desetino. Če jo želite znova načrtovati, jo imenujte: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Poročila ob vsaki datoteki, ohranjeni celi, izpišejo ta ukaz.

**`write`** je odobritev: znova zaženite skill z `write` ali pritisnite `► zapiši`. Če želite obdržati le nekatere postavke, navedite njihove številke: `write 2,4` ali `write 1-5`. Vse, kar ni številka ali razpon, se zavrne in nič se ne zapiše. Delo opravi skripta, brez modela:
- najprej varnostna kopija;
- bloki se premaknejo od besede do besede, pod naslovi, pod katerimi so stali; vsaka nova datoteka se odpre z naslovom in vrstico, ki pove, kdaj jo prebrati; kazalo dobi eno vrstico na datoteko, samo z datoteko in sprožilcem;
- vsaka datoteka ohrani svoje konce vrstic;
- **preverjanje vrstic:** vsaka vrstica starega jedra mora biti v novih datotekah od besede do besede. Ob zgrešku ali napaki varovala se zapis razveljavi in varnostna kopija povrne;
- ne zapiše ničesar, če se je baza znanja po načrtu spremenila;
- po razdelitvi datoteke teme navede reference, ki do premaknjenega razdelka pridejo prek njegovega starega mesta (naslednje urejanje jih ponudi usmeriti na novo datoteko), in datoteke zunaj baze znanja, ki imenujejo razdeljeno datoteko, na primer ukaz ali agenta, za ročni pregled.

**`tidy`** dela iz ugotovitev zadnjega pregleda. Če je pregled starejši od zadnje spremembe baze znanja, najprej zahteva pregled.
- Model za vsako ugotovitev predlaga popravek: natančno staro besedilo, novo besedilo, vrsto in zakaj.
- **Nikoli** ne izmisli pravila, ne omehča „mora“ in ne odstrani odločitve osebe ali vrstice „ne bomo naredili“. Oblikovna odločitev ostane, tudi kjer jo koda izvaja. Protislovje se navede za vas, nikoli ne razreši. Kjer je ena njegova stran vrstica učenja v pravilniku, ga vrstica `Učenje` na strani razreši z enim pritiskom.
- **Ugotovitev lahko ohrani, kakršna je,** z razlogom: na primer dva vnosa iste oblike, ki beležita različne stvari. `tidy write` jo zabeleži, pregled pa je ne upošteva, dokler se njeno besedilo ne spremeni.
- Dobite oštevilčen seznam. `tidy write`, s številkami tistih, ki jih obdržite (brez: vsi), ali `► zapiši` jih uporabi: varnostna kopija, vsak popravek le tam, kjer njegovo staro besedilo stoji natanko enkrat, ponovitev dnevnika (popravki, uporabljeni na staro besedilo, morajo dati novo besedilo natanko), varovalo in dnevnik sprememb (`AI/.kb/changes-<time>.md`).

**`tidy full`** je skrbni prehod čez vsako vrstico vsake datoteke, le na zahtevo: podagent na datoteko, z enakimi pravili in še enim preverjanjem, da je vsaka stara vrstica ali ohranjena ali utemeljena s popravkom.
- **Kdaj se splača:** le po velikem predelavanju, na primer ko je združenih veliko dokumentov, ob prvem urejanju starega projekta ali po veliki razdelitvi. Na ročno vzdrževani bazi znanja prinese malo: pri naši meritvi je eno naredil za 0.6% manjšo, njegova vrednost pa je bilo nekaj popravkov, eden od njih prava napaka, ki je pregled ni videl.
- **Kaj stane:** okoli $3–6 za bazo znanja velikosti 115 KB, več za večjo. Nad 200 KB se najprej ustavi s svojo oceno, `tidy full go` (ali `► zaženi` na strani) pa ga zažene.
- **Na kaj paziti:** preberite oštevilčen seznam, preden ga odobrite. Prepisuje besedilo, o protislovjih pa odločate vi.

**Česa ne naredi:** ne dela drevesa (vsaka datoteka teme ostane eno raven pod kazalom jedra), ne commita in ne teče sam: nobena nastavitev ga ne zažene. Polni prehod le preoblikuje: ničesar ne razdeli.

## Dokazi za pravila

Pravilo o ukazu ali okolju je mogoče preveriti glede na to, kaj počnejo vaše seje. Učenje takemu pravilu da **detektor**, pregled pa v vaših sejah šteje, kako pogosto se je pravilo pojavilo, držalo ali bilo izpodbito.

- **Detektor** imenuje svoje pravilo (datoteko in prve besede pravila, kot tam stojijo) in tri vzorce:
  - `scope`, na ukazih: kdaj je pravilo pomembno (`pytest`);
  - `confirm`, na takem ukazu in njegovem izpisu: pravilo je držalo (`python -m pytest` in njegovi testi so uspeli);
  - `contradict`, neobvezen: pravilo ni držalo, na primer način, pred katerim opozarja, je deloval. Napaka, ki je pravilo naučila, ga potrjuje, zato nikoli ni contradict.
- **Sprejme se le na podlagi dokazov.** Skripta učenja detektor ohrani le, kjer je njegov `confirm` držal v vsaj dveh najnovejših sejah projekta, in te seje navede sama. Vzorec se mora prevesti, ostati pod 200 znaki in ne sme vsebovati ponovljene skupine s ponovitvijo znotraj (ki bi lahko tekla v nedogled). Detektor, ki tega ne izpolni, je izpuščen, pravilo pa ostane, kot je napisano.
- **Sprejet je fiksen.** Pozneje se lahko spremeni le njegov `contradict`: popravek lahko pravilo le vzame iz dokazov, ga nikoli ne izmisli. Nov detektor potrebuje nov id.
- **Pregled ga šteje**, s skripto, čez najnovejših 30 interaktivnih sej: razdelek **Rule evidence** v njegovem poročilu, tabela pravil s tem, v koliko sejah se je vsako pojavilo, držalo in bilo izpodbito, ter pravila, ki se nikoli niso pojavila. Pravilo, izpodbito pozneje, kot je nazadnje držalo, je ugotovitev, od 10 sej naprej: morda je zastarelo. Ocena od tega ni odvisna.
- **Plošča** ga kaže pod `Zadnji pregled`: `pravila  12 spremljanih · ▲ 1 sporno`.
- **Detektorji so lokalni,** v `AI/.kb/detectors.json`, ob stanju drugih orodij. Način modela pregleda (brez Node) ne šteje nobenega.

## Dve nastavitvi pravilnika

Pravilnik (`AI/README.md`) pripada projektu. Pove:
- kaj je vredno zapisati in kam gre;
- kakšno obliko ima vnos: pravilo ali dejstvo, zakaj in kako vemo (izmerjeno, prebrano ali sklepano);
- da je treba popraviti, preden dodaš;
- kako pisati.

Dve njegovi vrstici sta nastavitvi, ki ju orodja berejo:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Način učenja** je `writes on its own` ali `proposes first`.
- **Omejitve velikosti:**
  - **Privzeti vrednosti sta 15 KB za jedro in 25 KB za datoteko teme.** Sta presojeni vrednosti, ne meritvi.
  - **Dobro organiziran velik projekt lahko trajno potrebuje večje jedro.** Pregled potem reče „pusti tako, nad omejitvijo“ in predlaga novo vrednost.
  - **Brez vrstice veljata privzeti vrednosti.** `► Init` vrstico doda ob obstoječe besedilo.
- **Spreminjanje:**
  - Stran obe nastavitvi spremeni s pritiskom in prej naredi varnostno kopijo pravilnika.
  - Omejitvi velikosti se spreminjata v korakih po 5 KB, v mejah 5–100 KB za jedro in 10–100 KB za datoteko teme.
  - Ali vrstico uredite ročno.
- **Obe vrstici se prepoznata le v angleščini, kot sta zapisani zgoraj.** V bazi znanja, napisani v drugem jeziku, ostaneta ti dve vrstici v angleščini.

## Stran plošče

`t` odpre stran optimizacij, vrstico za vsak način, kako porabiti manj žetonov. Njena vrstica `Baza znanja` odpre to stran. `h` pokaže pomoč strani.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Stran baze znanja v Forge HUD: hitri pregled počaka na krog, teče in oceno obrne iz uredi ročno v pusti tako"></p>

| Vrstica | Kaj kaže |
|---|---|
| `Vedno naloženo` | Datoteke jedra, njihova velikost in ocena njihovih žetonov. Pod njo `▲ nad omejitvijo velikosti 15 KB`, kadar je jedro nad svojo omejitvijo. |
| `Datoteke tem` | Koliko jih je, kje in njihova velikost. `▲ 1 nad 25 KB`, kadar je datoteka nad svojo omejitvijo; datoteka, ki jo je načrt ohranil celo, ne šteje, dokler ne zraste za desetino. |
| `Zadnji pregled` | Ocena z njenim znakom in kdaj je tekel. Pod njo ocenjeni prihranek, `samodejno · ≈$0.31`, kadar je pregled zagnal mod sam, in [dokazi za pravila](#dokazi-za-pravila) (`pravila  12 spremljanih · ▲ 1 sporno`), kjer je učenje zapisalo detektorje. Protislovje stoji pod njo kot `▲ 1 protislovje · odločiš ti`; kjer je ena njegova stran vrstica učenja v pravilniku, vrstica pove, da ga vrstica `Učenje` razreši z enim pritiskom. Dokler protislovje stoji, ocena nikoli ni označena kot opravljena. |
| `Nove spremembe` | Datoteke, urejene, odkar je bila baza znanja zabeležena, in nove (`+AI/x.md`). `▲ nov razdelek na koncu: …`, kadar je jedro zraslo na koncu, kar ni mesto za novo znanje. |
| `Pregled  ► hitro  ► temeljito` | Zažene pregled. |
| `Učenje  ► zdaj  ► predlagaj` | Zažene učenje. `► zdaj` zapiše ali našteje, kot pravi način projekta. Pod njim je zadnji vnos dnevnika učenja (`zadnje: ✓ 3 vnosi` ali `zadnje: nič ni ostalo`). |
| `► Init` | Zažene init. Ob njem `✓ okvir je popoln` ali kar okviru manjka (`manjka: pravilnik, …`). Jedro brez pravila učenja to pove z modro vrstico pod njim: Claude se tedaj uči le na zahtevo, `► Init` pa pravilo doda. |
| `► zapiši` | Pojavi se, ko se je `► Init` ali `► predlagaj` v tej seji končal, in odobri, kar je predlagal. |
| `Optimizacija  ► načrt  ► uredi  ► vse` | Zažene optimizator: načrt, ki razdeli jedro in datoteke tem nad omejitvijo, urejanje iz zadnjega pregleda ali polni prehod, ki le preoblikuje. Pod njo ocena polnega prehoda iz velikosti baze znanja in zadnji korak (`zadnje: ▲ načrt: razdeli · 89.5 KB → 10.3 KB · ≈ +50%`, `zadnje: ▲ načrt: razdeli 5 datotek · 7 novih`, `zadnje: ✓ zapisane spremembe: 2`, `zadnje: ▲ ohranjene ugotovitve za odobritev: 31`, `zadnje: ni česa popraviti · 1 protislovje zate`). Njeni gumbi čakajo na prvi pregled. |
| `► zapiši`, `► zaženi` (Optimizacija) | Odobritev, na katero čaka zadnji korak optimizatorja: `► zapiši` po načrtu, ki pravi razdeli, seznamu popravkov ali ugotovitvah, ohranjenih takšnih, kot so; `► zaženi` za polni prehod, ki se je ustavil pri svoji oceni. Utripa. |
| `Učenje  ● piše samodejno  ○ najprej predlaga` | Način učenja. Pritisk spremeni vrstico pravilnika. Prikazano, ko ima projekt pravilnik. |
| `Omejitev velikosti jedra  − 15 KB +` | Omejitev velikosti jedra. Pritisk spremeni vrstico pravilnika. Zatemnjena in ne gumb, dokler pravilnik nima take vrstice. |
| `Omejitev tematske datoteke  − 25 KB +` | Isto, za datoteko teme. |

- **Pritisk na gumb skilla:**
  - Medtem ko Claude dela, vrstica kaže `‖ v vrsti`.
  - Ko se zagon začne, vrstica kaže vrtavko, dokler se ne pojavi njegov rezultat.
- **Znaki:**
  - kar je mogoče pritisniti, je cianasto;
  - `●` označuje vrednost v uporabi, `○` pa drugo vrednost;
  - `▲` pomeni, da je treba nekaj pogledati.
- **Pod vsakim skillom** vrstica pove, kaj naredi z datotekami: `samo bere: …` (Pregled), `piše v AGENTS.md ali AI/; ► predlagaj najprej vpraša` (Učenje), `deli datoteke nad omejitvijo ali uredi; ► zapiši` in `► vse: le preoblikuje · ≈ $… · redko se splača` (Optimizacija), `predlaga, zapiše po ► zapiši; nikoli ne prepiše` (Init).
- **Kaj utripa**, vedno le eno: `► zapiši` ali `► zaženi` optimizatorja, medtem ko zadnji korak čaka na vas; sicer `► načrt` ob oceni „razdeli“, `► uredi` ob „uredi“ (razen če so ostala le protislovja, o katerih lahko odločite le vi), nato `► načrt`, kjer je datoteka teme nad svojo omejitvijo velikosti. Ko je optimizator odgovoril na pregled, miruje do naslednjega pregleda. Medtem ko teče Claudeov krog, nič ne utripa: pritisk bi le čakal v vrsti. `► vse` nikoli ne utripa: redko se splača.
- **Dokler baza znanja ni postavljena** (jedro s pravilnikom), blok `Prvi koraki` stoji na mestu skillov:
  - oštevilčeni koraki: `► Init`, nato Pregled, Učenje in Optimizacija, zatemnjeni in označeni s `po Init`, brez gumba, dokler init ni zapisal okvirja;
  - korak, ki ga je treba narediti, utripa, ob njem pa to pove opozorilo z besedami: `← začni tukaj` ob `► Init`, nato `← ko bo Claude predlagal` ob `► zapiši`;
  - pod `► Init` kar okviru manjka (`manjka: …`); projekt brez baze znanja sploh nad blokom pravi „V vsako sejo se še nič ne naloži.“;
  - način učenja in omejitve velikosti se pojavijo, ko je init zapisal pravilnik.
  - Vtipkan vsak skill še vedno teče: blok le vodi.
  - Ko je okvir postavljen, se stran prikaže v celoti, `► hitro` pa utripa z `naprej: prva ocena`, do prvega pregleda.
  - Pri izklopljeni nastavitvi Gibanje nič ne utripa; opozorila ostanejo.

**Njene nastavitve** stojijo na dnu strani. So tudi v `/config`, kot „Baza znanja: …“.

| Nastavitev | Privzeto | |
|---|---|---|
| Način pregleda | `script` | Kako šteje pregled, ko ga zažene gumb: `script` (Node; natančno, manj žetonov) ali `model` (brez Node; več žetonov, manj natančno). `off` ne kaže živih številk na strani, le tiste zadnjega poročila, in ne zažene nobene avtomatike. |
| Avtomatika | on | Številke strani prešteje znova enkrat ob začetku seje, po krogu, ki je urejal datoteko baze znanja, in na svojem časovniku. Težava postavi rumeni `▲` ob `t`. Samo bere datoteke in ne stane žetonov. |
| Časovnik | 10 minut | Ob vklopljeni avtomatiki šteje tudi vsakih toliko minut (0, 5, 10 ali 30), da se pokaže tudi urejanje v drugem urejevalniku. |
| Avtom. pregled | off | Ob vklopljeni avtomatiki mod, ko najde novo težavo, sam zažene `► hitro`. To stori enkrat za vsako stanje baze znanja, ko Claude miruje. **Stane žetone**: okoli $0.2–0.6 na Claude Opus 5.5 po cenah API. |
| Avtom. učenje | off | Ko je pogovor stisnjen, mod ob koncu kroga zažene učenje, enkrat na stiskanje. **Stane žetone.** Dokler je izklopljeno, `▲` po stiskanju pove, da bi bilo morda vredno zagnati učenje. |

## Varnost

- **Varnostna kopija pred vsakim zapisom.** Init, učenje, optimizator in obe nastavitvi strani najprej naredijo varnostno kopijo datotek, ki jih bodo spremenili, v `AI/.kb/backup-<time>/`. Navodilne datoteke so pogosto necommitane ali prezrte, zato se ni mogoče zanesti, da jih git vrne. Zagon, ki ni nič spremenil, svojo varnostno kopijo odstrani.
- **Varovalo po vsakem zapisu.** Init in učenje primerjata vrstice datotek pred in po.
  - **Za init so napake:**
    - odstranjena ali zamenjana vrstica (vrstica, premaknjena v drugo datoteko, je v redu);
    - označevalec mesta, ostal v besedilu;
    - datoteka teme, ki manjka v kazalu;
    - okvir, ki mu manjka del.
  - **Za učenje so napake:**
    - odstranjena odločitev osebe;
    - datoteka teme brez vrstice v kazalu.
  - **Popravek je dovoljen** in naveden za dnevnik.
  - **Razdelitev optimizatorja** se drži kot init (vrstica se lahko premakne, nikoli ne izgine), njegovo urejanje pa kot učenje. Ob napaki zapis razveljavi sam.
  - **Kaj se zgodi z napako:** skill jo popravi iz varnostne kopije in znova zažene varovalo.
- **Ozka dovoljenja.** Vsak skill sme pisati le te datoteke:
  - pregled: `AI/.kb/`;
  - init in učenje: `CLAUDE.md`, `AGENTS.md` in `AI/`;
  - init še `.gitignore`;
  - optimizator: `AI/.kb/` (njegovi odgovori); njegova skripta spremeni bazo znanja le v koraku `write`, ki ste ga zahtevali.
  - Vse drugo ni vnaprej odobreno: zanj veljajo Claude Codova običajna pravila dovoljenj.
- **Stran piše eno datoteko:** dve vrstici pravilnika, ob pritisku, po varnostni kopiji.
- **Nikoli:** commit, push, sprememba kode ali zagon gradnje ali testa.

## Zahteve

- **Claude Code 2.1.328 ali novejši**, z nameščenim modom.
- **Node.js 22.18 ali novejši** za skripte skillov, ki neposredno poganjajo TypeScript. Brez njega:
  - pregled ponudi svoj način modela;
  - init in učenje tečeta naprej brez skripte. Še vedno najprej naredita varnostno kopijo vsake datoteke, a ni varovala in zabeleženega stanja, in to povesta.
- Skilli so navadni skilli agentov. GitHub Copilot CLI jih je pri enem preizkusu naložil, a podprt je le Claude Code.

## Stroški in podatki

- **Zagon je navaden krog vaše seje, na njenem modelu.** Stane žetone po cenah API ali se pri naročnini všteje v omejitve porabe vašega paketa.
- **Kaj so zagoni stali pri naših preizkusih.** To so izmerjeni primeri, ne obljube: november 2026, Claude Opus 5.5, cene API, peščica projektov.
  - init: $0.6–1.0;
  - učenje: $0.25–0.8;
  - hitri pregled: $0.2–0.6;
  - načrt optimizatorja: $0.6–0.75; urejanje: okoli $0.25; korak `write`: $0.15–0.45 (krog; sam premik je skripta);
  - polni prehod: okoli $3–6 za 115 KB.
- **Avtomatika in njen časovnik samo bereta datoteke in ne staneta žetonov.** Zagone sama začneta le Avtom. pregled in Avtom. učenje, obe sta privzeto izklopljeni.
- **Kaj se bere:**
  - datoteke projekta;
  - za učenje in ocenjeni prihranek Claude Codovi lokalni prepisi tega projekta (`~/.claude/projects/<project>/`);
  - za načrt optimizatorja besedilo najnovejših zahtev v teh prepisih (največ 30, vsaka skrajšana na 400 znakov), kot njegov vzorec. Gre k modelu vaše seje kot vsaka datoteka, ki jo bere Claude; njegovo poročilo vsebuje le števila.
- **Kaj zapusti vaš računalnik:** nič poleg klicev modela same seje Claude Code. Glej [PRIVACY.md](../PRIVACY.md).

## Česa še ni

- **Ravnotežje optimizatorja je ocena.** Njegovi 4 krogi na branje so bili umerjeni na dveh projektih, njegov vzorec pa je presoja modela, katere datoteke bi prebrala vsaka naloga. Po razdelitvi razdelek pregleda „Topic file reads“ pokaže prava branja.
- **Datoteka teme se razdeli le pri svojih naslovih.** Razdelka nad omejitvijo velikosti brez podrazdelka ni mogoče razdeliti in ostane cel; če ga ročno razvrstite v podrazdelke, ga lahko poznejši načrt razdeli.
- **Razdelitev datoteke teme je bolj zaradi njene omejitve velikosti kot zaradi žetonov.** Datoteka teme se plača le, kadar jo naloga prebere, zato je njena ocena le vodilo: na našem drugem projektu je bila ocena za vsako predlagano razdelitev majhna izguba.
- **Pragovi in privzete omejitve velikosti so presojene vrednosti.** Izhajajo iz peščice projektov, od praznega do takega, katerega jedro je zraslo čez 50 KB.
- **Modelov del pregleda se lahko med zagoni razlikuje.** Del skripte je natančen.
