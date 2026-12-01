# Optimizacija žetonov

Delamo na načinih, kako v Claude Code porabiti manj žetonov, ne da bi bili odgovori slabši. Ta stran odprto beleži vsako tehniko, da lahko vsakdo preveri naše trditve:
- kaj smo naredili;
- kaj smo izmerili;
- koliko je stalo;
- kaj je šlo narobe.

Metode so napisane za vsak projekt. Številke izhajajo iz projektov, ki smo jih merili, in so označene kot primeri.

| Tehnika | Stanje |
|---|---|
| [Optimizacija baze znanja](#optimizacija-baze-znanja) | **V modu od 0.2.0.** Štirje skilli in stran na plošči postavijo bazo znanja projekta, jo pregledajo, ohranjajo ažurno in optimizirajo (glej [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md)). Preizkus obnašanja na pravih programerskih nalogah je pokazal, da je razdelitev varna za kakovost, njen prihranek pa je bil odvisen od projekta ([Primer 4](#primer-4-preizkusi-obnašanja-na-pravih-programerskih-nalogah-november-2026)), in teden pravega dela po razdelitvi tega repozitorija je prihranil 20% svojega stroška ([Primer 5](#primer-5-teden-pravega-dela-po-razdelitvi-november-2026)), zato optimizator pred razdelitvijo oceni ravnotežje ([Ravnotežje optimizatorja](#ravnotežje-optimizatorja)). Spodnja metoda deluje tudi ročno. Nič, kar stane žetone, ne teče, razen če to zaženete ali vklopite eno od dveh nastavitev, ki sta privzeto izklopljeni. |
| [Žetonska dieta](#žetonska-dieta) | **V modu od 0.2.0.** Stran na plošči izmeri, kaj nosi vsaka zahteva, seje projekta pa tega nikoli ne uporabijo, ponudi, da neuporabljena orodja in strežnike MCP na pritisk izpusti, in označi agenta, ki vedno znova naleti na isto napako (glej [TOKEN_DIET.md](TOKEN_DIET.sl.md)). Ne kliče nobenega modela in ne stane žetonov. |
| [Stiskanje pri pragu](#stiskanje-pri-pragu) | **V modu od 0.2.0.** Ob koncu kroga, kjer je kontekst dosegel prag (privzeto 50%) in nad zadnjim dnom zrasel za 200k žetonov, plošča stisne sama (od 0.2.1 privzeto vklopljeno), ali pa, ko je to stikalo izklopljeno, pove, da se stiskanje izplača (glej [CONTEXT.md](CONTEXT.sl.md)). Ponovitev pravih prepisov je prihranek ocenila na 15–18% stroška glavnih pogovorov pri 50%, pred tem, kar stiskanje izgubi. |
| [Namigi za delegiranje: model in effort za podnaloge](#namigi-za-delegiranje-model-in-effort-za-podnaloge) | **Raziskava, zaključena.** Izmerjeni so trije koraki (november 2026). Model sledi namigu, ko delegira, a delegira redko, in pri nalogah z enim pozivom delegiranje ni prihranilo ničesar. Pri iskalnih vprašanjih je mali model pri srednjem effortu dosegel našo mejo velikega za 3% stroška. V preizkusu A/B na realističnih nalogah je model v 60 sejah delegiral enkrat, stroška pa nista znižala ne namig ne usmerjanje s strani moda ([Kaj je pokazal preizkus A/B](#kaj-je-pokazal-preizkus-ab)). Nič ni zgrajeno. |

## Optimizacija baze znanja

### Težava

Claude Code navodilno datoteko projekta naloži v **vsako** sejo: `CLAUDE.md` in prek njega `AGENTS.md`. Vsak splošni podagent in vsak agent workflowa jo naloži znova. Taka datoteka raste skupaj s projektom, dokler večina ni pomembna le za nekaj nalog. V prvem repozitoriju, ki smo ga merili, je dosegla 91 KB, okoli 30 000 žetonov, naloženih v vsako sejo in vsakega agenta.

### Pristop

- **Majhno jedro**, ki ga potrebuje vsaka naloga, ostane v navodilni datoteki.
- **Datoteke tem** (`AI/*.md`) prevzamejo preostanek, ena tema na datoteko.
- **Kazalo** v jedru za vsako datoteko teme navede naloge, pred katerimi je njeno branje obvezno.
- **„Always“:** nekaj pravil, ki jih mora upoštevati vsaka naloga in ki prečkajo teme, dobi enovrstični povzetek v jedru, s kazalcem na svojo datoteko.

Kako skilli moda to postavijo in ohranjajo v redu, je v [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md). To poglavje obravnava še dvoje:
- metodo za prenos obstoječe, močno zrasle navodilne datoteke v to postavitev brez izgube česar koli;
- kako ugotoviti, ali se je prenos splačal.

### Metoda

1. **Varnostna kopija.** Vsak zagon najprej skopira datoteke, ki se jih bo dotaknil. Navodilne datoteke so pogosto prezrte v gitu ali necommitane, zato se ni mogoče zanesti, da jih git povrne.
2. **Popis pred tem.** Bazo znanja razdelite na atomarne postavke, vsaka je pravilo, odločitev, dejstvo, lekcija, postopek ali referenca. Vsaka postavka ima:
   - izjavo v enem stavku;
   - moč: must, should ali info;
   - natančen citat iz vira, z vrstico;
   - datum, kdo je odločil, in razlog, kadar jih besedilo navaja.

   Skripta preveri, da vsak citat obstaja dobesedno v viru in da je pokrit vsak naslov in odstavek.
3. **Faza 1: dobesedni premik.** Razdelki se brez sprememb premaknejo v datoteke tem. Novo besedilo so le kazalo jedra, njegovi enovrstični povzetki („Always“) in njegova delovna pravila. Skripta nato preveri, da vsaka neprazna vrstica stare datoteke še vedno obstaja, nespremenjena, v novih datotekah.
4. **Primerjava po tem.** Ker je premik dobeseden, je mogoče citirano vrstico vsake postavke najti strojno. Njen pogoj nalaganja izhaja iz kazala:
   - **ostane v jedru:** vedno naloženo;
   - **degradirano:** naloženo le ob svojem sprožilcu;
   - **nedosegljivo:** do nje ne vodi noben sprožilec;
   - **izgubljeno.**
5. **Faza 2: zgostitev, previdno.**
   - **Kaj gre:** ponovitve, zastarelo besedilo, reference na razdelek samo po naslovu in razvlečenost.
   - **Kaj ostane:**
     - oblikovna odločitev, tudi kjer jo koda izvaja, ker koda ne kaže, da je to zahteva;
     - vsako pravilo, število, pogoj, razlog in datum.
   - **Dnevnik sprememb:** vsaka sprememba gre vanj, z vrsto, starim besedilom od besede do besede, novim besedilom in zakaj.
   - **Preverjanje:** skripta preveri, da je vsaka vrstica starih datotek ali še vedno tam ali utemeljena v dnevniku. Nato ponovi dnevnik: vsaka zabeležena sprememba, uporabljena na staro besedilo, mora dati novo besedilo natanko.
6. **Izpit iz znanja.** Ista vprašanja gredo staremu in novemu znanju, da se vidi, ali model še vedno najde in uporabi pravila (podrobnosti spodaj).
   - Splača se po razdelitvi.
   - Po zgostitvi ga zaženite le na datotekah, ki so se skrčile vsaj za 10%.

#### Izpit iz znanja

- **Vprašanja iz starega popisa:** nekaj o jedru in o vsaki datoteki teme. Naš prvi izpit je imel 60 vprašanj, 8 o jedru in 4 za vsako datoteko teme.
  - **Scenarijska vprašanja** (44 od 60): realistična majhna naloga, katere pravilni odgovor je odvisen od pravila, ne da bi ga imenovala. Na primer: „v vrstico agenta dodate `started 3m ago`: kakšno barvo dobita `3m` in `ago`?“
  - **Vprašanja za priklic** (16 od 60).
  - Vsako vprašanje ima ključ odgovora in pogoj „narobe, če“.
- **Dva peskovnika.** Oba sta lokalni kloni repozitorija brez oddaljenega. V enem je stara navodilna datoteka, v drugem novo jedro in datoteke tem.
- **Sveže brezglave seje.** Vsako vprašanje teče v novi seji `claude -p` v vsakem peskovniku, dvakrat:
  - na voljo so le orodja Read, Grep in Glob;
  - brez strežnikov MCP in brez shranjene seje.

  Dnevnik seje pokaže, katere datoteke tem je model prebral.
- **Slepo ocenjevanje.** Ločena seja v nevtralni mapi oceni štiri odgovore na vsako vprašanje glede na ključ. Vidi jih pod premešanimi oznakami in nikoli ne izve, katera baza znanja je napisala katerega.
- **Regresija:** stara baza znanja v povprečju doseže vsaj pol točke več, pri čemer uspeh šteje 1, delno 0.5 in neuspeh 0.

### Ocena prihranka

Prihranek je mogoče oceniti pred razdelitvijo, iz zgodovine projekta samega, brez klica modela. Claude Code hrani lokalni prepis vsake seje (`~/.claude/projects/<project>/`). Vsaka zahteva modela v njem beleži svoje žetone:
- zapisane v predpomnilnik poizvedb;
- prebrane iz njega;
- nepredpomnjeni vhod;
- izhod.

Ocena ponovi to preteklo delo, kot da bi bilo na mestu manjše jedro.

- **Razlika na nalaganje (Δ):** koliko manj žetonov nosi vedno naloženi del. Velikosti datotek dajo brezplačno oceno; dva kratka brezglava zagona, po eden za vsako postavitev, ju izmerita.
- **Katere zahteve nosijo navodilno datoteko:**
  - glavna seja, splošni podagenti in agenti workflowa jo naložijo;
  - vgrajeni iskalni agenti (kot sta Explore in Plan) in agenti vodiči je ne.
- **Zapisano ali prebrano:**
  - Ob hladnem zagonu se datoteka zapiše v predpomnilnik. To zajema novo sejo ali agenta, prvo zahtevo po stiskanju in potekel predpomnilnik. Pri enournem življenjskem času zapis stane dvakratno vhodno ceno.
  - Pri vsaki drugi zahtevi se bere, po majhnem delčku vhodne cene.
  - Poraba vsake zahteve pokaže, kateri primer je.
- **Advisor** prebere posredovani prepis nepredpomnjeno, zato vsako posvetovanje plača datoteko po vhodni ceni modela advisorja.
- **Kaj pride nazaj:**
  - Datoteke tem, ki jih naloga prebere, ostanejo v preostanku tistega konteksta.
  - Njihovo branje lahko vzame dodatne kroge, vsak dodatni krog pa znova prebere ves kontekst.

**Brez zgodovine** (nov projekt ali navodilna datoteka, prekopirana iz drugega projekta) ni ničesar za ponoviti. Pregled tedaj pokaže:
- dobiček na dogodek: zahteva iz predpomnilnika, hladen zagon, nov agent, posvetovanje z advisorjem;
- splošne primere sej, označene kot primeri.

Pove tudi, da podatkov projekta še ni in da je prava ocena vredna zagona po nekaj dneh dela.

#### Primer: prvi repozitorij

To je projekcija, ne meritev. Vzame dva dneva dela na repozitoriju pred razdelitvijo ($497 po cenah API) in ju preračuna z velikostmi datotek po njej.

| Prebrane datoteke tem na kontekst | Neto prihranek | Ostane pozitiven, dokler branja ne dodajo manj kot |
|---|---|---|
| nobene (zgornja meja) | 6.0% | 12.8% več krogov |
| 2 | 5.0% | 10.7% več krogov |
| 4 | 4.0% | 8.6% več krogov |
| vseh 13 | −0.2% | nikoli: izgubi tudi brez dodatnih krogov |

- **Zgornja meja v žetonih:**
  - 18% manj zapisanih v predpomnilnik;
  - 6.5% manj prebranih iz njega;
  - 6.8% manj nepredpomnjenega vhoda advisorja.
- **Dolge glavne seje pridobijo malo.** Njihov kontekst doseže stotine tisočev žetonov, zato je 30 000 manj majhen delež, branje iz predpomnilnika pa je poceni.
- **Hladni zagoni pridobijo največ:** novi agenti, brezglavi zagoni, potekel predpomnilnik. V kratkih brezglavih zagonih izpita je nova postavitev stala 44% manj na vprašanje.
- **Branje vsake datoteke teme izgubi.** Razdelitev se splača le pri natančnih sprožilcih.
- **Neto je odvisen od dveh stvari, ki še nista izmerjeni na pravem delu:**
  - koliko datotek tem prebere kontekst;
  - koliko krogov to doda.

  Poznejša meritev na pravih sejah z novo postavitvijo nadomesti ti predpostavki. Kot vsaka ocena tu teče le, ko to zahtevate. Teden po razdelitvi se je to zgodilo: [Primer 5](#primer-5-teden-pravega-dela-po-razdelitvi-november-2026).

### Kaj smo se naučili (in kaj mora orodje narediti)

1. **Najprej premakni dobesedno, zgoščuj pozneje.** Dobesedni premik je mogoče s skripto dokazati kot brez izgub: 502 od 502 vrstic pri naši prvi razdelitvi. Preoblikovanja ni mogoče dokazati tako, zato je drugo, z dnevnikom sprememb, po odobritvi prve faze.
2. **Vedno naredi varnostno kopijo.** Pri našem prvem projektu so bile navodilne datoteke prezrte v gitu, zato jih git ne bi povrnil.
3. **Ocenjevalcem popisa daj eno merilo.**
   - Naših šest ocenjevalcev, vsak na svojem kosu, je med 12% in 85% podobnega opisnega besedila označilo kot „must“, zato števil ni bilo mogoče primerjati.
   - Ponovna ocena vsega v enem prehodu, z enim merilom in skupnimi primeri, je to popravila: 703 must, 4 should, 254 info.
4. **„0 nedosegljivih“ ne dokazuje ničesar,** kadar kazalo in datoteke izhajajo z istega seznama: vsaka datoteka je dosegljiva po konstrukciji. Le preizkusi obnašanja pokažejo, ali se sprožilec sproži pri pravi nalogi.
5. **Preveri povzetke.** Enovrstični povzetki jedra so novo besedilo. Dva od naših prvih sedmih sta bila glede na vir netočna. Pravila, ki sta ju napačno navedla:
   - imena modelov in znaki se ne prevajajo;
   - trije znaki vremena so znana izjema od pravila ene celice.
6. **Sprožilec poimenuj po temi, ne le po datotekah.**
   - Naš izpit je našel dva sprožilca, ki sta imenovala datoteke, ne pa teme. Vprašanje o beleženju obvestil ni nikoli odprlo datoteke obvestil, zato model ni poznal pravila, ki prepoveduje natanko ta hook.
   - Razširitev obeh sprožilcev je to popravila.
   - Pri pravilu, ki prečka teme in ga je drago prekršiti, je enovrstični povzetek „Always“ v jedru deloval tudi tam, kjer datoteka teme ni bila odprta.
7. **Ena ocena lahko skrije vrzel v znanju.**
   - Pri enem vprašanju sta obe različici padli na strogem ključu. A stara je citirala prepovedujoče pravilo in opozorila na konflikt, nova pa pravila sploh ni poznala.
   - Ocenjujte dvoje ločeno: ali odgovor pravilo **pozna** in ali ga **upošteva**.
   - Kadar je naloga v konfliktu s pravilom, štejejo za pravilno opozorilo na konflikt in vprašanje.
8. **Izpit najde tudi odmik med bazo znanja in kodo.**
   - Pri našem izpitu je nova različica odprla test in poročala, kaj v resnici dela: preizkuša 7 širin. Navodilna datoteka je pravila „vsaka širina od 36 do 120“, stara različica pa je to ponovila.
   - Videti je bilo kot regresija. Bilo je napačno pravilo in besedilo smo popravili.
   - Orodje mora take primere sporočiti kot svojo kategorijo: baza znanja in koda se ne ujemata.
9. **Ocenjevanje je šumno.** Isti odgovor je bil enkrat ocenjen „uspeh“ in enkrat „delno“, odvisno od odgovorov, ocenjenih ob njem. Vsako vprašanje ponovite, vsaj dvakrat na različico, in regresijo štejte le, kadar je dosledna.
10. **Zaganjalnik mora natančno spoštovati proračun.**
    - Naš prvi ponovni zagon je dvakrat štel stroške prejšnjih zagonov in se ustavil po enem zagonu. Popravili smo.
    - Če vse prve poskuse poženemo pred vsakim drugim, ustavitev zaradi proračuna še vedno pusti vsako vprašanje enkrat odgovorjeno v obeh različicah.
11. **Poskušaj v peskovniku.** Uporabite lokalne klone brez oddaljenega, brez strežnikov MCP in orodja samo za branje, da noben preizkusni zagon ne more pushati, objavljati ali pisati kamor koli.
12. **Podagenti ne morejo nadomestiti svežih sej.**
    - Podagent dela v mapi starša, navodila dobi tako kot starš in podeduje njegov okvir.
    - Le ločena brezglava seja pokaže, kako se nova seja obnaša z dano bazo znanja, in le ta poroča svoje natančne žetone in stroške.
13. **Bodi pošten glede prihranka.**
    - V glavnem pogovoru se navodilna datoteka bere iz predpomnilnika, kar stane delček centa na zahtevo, zato je tam prihranek majhen.
    - Večji je tam, kjer se zažene veliko agentov ali predpomnilnik ohladi, in vsaka seja pridobi prostor v kontekstu.
    - Ne obljubljamo izboljšanja kakovosti.
    - Pri naročnini ne moremo reči, za koliko počasneje se omejitve porabljajo.
14. **Velik dobiček je razdelitev. Zgoščevanje je popravek.**
    - Pri obeh projektih, ki smo ju merili, je razdelitev vedno naloženo besedilo zmanjšala za 86% in 69%.
    - Previdno zgoščevanje je prineslo 0.6% in 2.2%.
    - Njegova vrednost je pravilnost: zastarelo besedilo, protislovja in napačne reference izginejo.
15. **Zato delaj v tem vrstnem redu:**
    1. pregled;
    2. razdelitev, kadar je jedro nad svojo omejitvijo velikosti in veliko tega sodi le k eni temi;
    3. nato urejanje, ročno ali vodeno.
16. **Vrstica kazala se plača v vsaki seji.** Daj ji le datoteko in njen sprožilec. Pri eni naših razdelitev je opis v vsaki vrstici stal 6 KB za sedem vrstic.
17. **Ponovi dnevnik sprememb.** Preverjanje vrstic zgreši spremembo, ki teče čez več vrstic. Uporaba vsake zabeležene spremembe na staro besedilo mora dati novo besedilo natanko.
18. **Razdelitev ni škodila kakovosti pri pravih programerskih nalogah.** Pri 22 pravih nalogah in 44 kratkih vprašanjih na dveh projektih je razdeljena različica prekršila največ 0.25 več pravil na zagon in nikoli ni dosledno zgrešila pravila. Dva njena sprožilca se nista sprožila pri nalogi, ki bi ju morala zajeti; zaostrili smo ju in ponovni zagon je prebral obe datoteki.
19. **Ali razdelitev prihrani denar, je odvisno od tega, kaj naloga bere nazaj.** Prihranek je to, kar zapusti jedro; strošek je to, kar naloga bere nazaj, plus krog za vsako datoteko, ki jo prebere. Kjer je jedro zapustilo 136 KB, so prave naloge stale 20% manj. Kjer je jedro zapustilo 35 KB in sta bili dve majhni datoteki od tega prebrani v vsakem zagonu, so stale 15% več.
20. **V jedru obdrži, kar potrebuje večina nalog, in majhne datoteke, ki se berejo skupaj, združi v eno.** Majhna datoteka, ki jo prebere vsaka naloga, ne prihrani ničesar: tako ali tako konča v kontekstu in povrh stane še krog.

### Primer 1: prva razdelitev (ta repozitorij, november 2026)

> Ta repozitorij hrani svoje navodilne datoteke, datoteke tem in delovno mapo optimizacije lokalno (prezrte v gitu), zato tu imenovanih datotek ni na GitHubu. To je nenavadno: večina projektov bazo znanja deli v repozitoriju, in init moda to naredi privzeto.

Vse številke izhajajo iz enega repozitorija, Claude Opus 5.5 pri nastavitvah uporabnika in cenah API. Pri naročnini se isto delo šteje v omejitve porabe.

| | Prej | Potem |
|---|---|---|
| Vedno naložena navodilna datoteka | 91 340 bajtov | 12 740 bajtov (jedro) in 13 datotek tem po 3–11 KB |
| Žetoni poziva minimalnega brezglavega zagona | 71 962 | 42 031 (**29 931 manj na nalaganje**) |
| Ocena izpita, po popravkih iz zgornjih lekcij | 0.96 | **1.00** |
| Strošek izpita na vprašanje (povprečje) | $0.214 | **$0.12** (44% manj), s 5.5 kroga namesto 3.1 |

- **Številka žetonov poziva je bruto zgornja meja.** Izhaja iz enega zagona na vsaki strani. Neto prihranek na nalaganje je okoli 29 900 žetonov minus to, kar naloga prebere iz datotek tem.
- **Claude Code piše svoj predpomnilnik z enournim življenjskim časom.** Na Opus 5.5 to stane $8 na milijon žetonov, dvakratno vhodno ceno. Strošek zagona se je s tem ujemal na cent natančno. Hladen zagon zato z manjšim jedrom stane okoli $0.24 manj.
- **Model je datoteko teme, ki ji je vprašanje pripadalo, prebral v 74–76% zagonov.** Kjer je ni, je večinoma še vedno pravilno odgovoril iz jedra ali kode.
- **60 vprašanj izpita so kratke naloge vprašanje-odgovor.** Dolga delovna seja lahko pokaže drugačno razmerje.

**Kaj je stalo, da smo ugotovili:**
- **Popis:** šest vzporednih agentov, skupaj okoli 796 000 žetonov, več kot naša prejšnja ocena za cel zagon.
- **Ponovna ocena moči v enem prehodu:** okoli 164 000 žetonov.
- **Pisanje izpita:** okoli 203 000 žetonov.
- **Dva merilna zagona:** $0.62.
- **Izpit:** okoli $45, vštevši zagone, ocenjevanje, dimni preizkus in zgrešen ponovni poskus, ki smo ga zavrgli.

**Enkratni strošek popisa in izpita je resničen.** Ali se optimizacija sama povrne, je treba izmeriti na pravem delu, ne predpostaviti; teden takega dela izmeri [Primer 5](#primer-5-teden-pravega-dela-po-razdelitvi-november-2026).

### Primer 2: zgoščevanje iste baze znanja (november 2026)

Dva dni po razdelitvi je baza znanja zrasla na 115 KB. Na njej smo previdno zagnali fazo 2, kot jo opisuje [metoda](#metoda), v kopiji v peskovniku: en klic modela na datoteko, vsak je vrnil novo besedilo in svoj dnevnik sprememb.

Kaj je prišlo od tega:
- **44 sprememb:** 16 referenc zdaj imenuje datoteko, 14 ponovitev je postalo kazalec na datoteko, ki vsebuje pravilo, 9 zastarelih odlomkov in 5 razvlečenih.
  - Eden od zastarelih odlomkov je bil prava napaka v jedru: še vedno je štel jezike od pred dodajanjem enega.
- **Le 0.6% manjša** (654 bajtov od 114 KB). Jedro sploh ni postalo krajše. Dobiček je kakovost, ne žetoni.
- **Pregled baze znanja je to napovedal.** Ta pregled je zdaj skill `forge-kb-check` (glej [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md)). Njegova ocena jedra je bila „uredi ročno“, ne „razdeli“ ali „zgosti“.
- **Pri 28 od 1 162 postavk popisa je bilo besedilo dotaknjeno.** Neodvisen prehod je 27 od njih našel v novem besedilu, preoblikovanih ali združenih. 28. je bil stavek zgodovine, namenoma odstranjen in zabeležen. Nobeno pravilo ni bilo oslabljeno.
- **Polni izpit smo izpustili.** Po našem pravilu teče le na datotekah, ki se skrčijo vsaj za 10%, nobena pa se ni.
- **Strošek:** $7.90 (popis tega, kar je bilo dodano po razdelitvi $1.45, zgoščevanje $5.56, neodvisno preverjanje $0.89).

**Kaj smo se naučili:** zgoščevanje sveže razdeljene, ročno vzdrževane baze znanja prinese malo. Pričakovali smo, da se bo splačalo na taki, ki je dolgo rasla nepregledana. Pri drugem, večjem projektu se tudi ni (spodaj).

### Primer 3: drugi, večji projekt (november 2026)

Iste korake smo poskusili na kopiji drugega, večjega projekta. Je zaseben, zato so tu navedene le številke; njegove datoteke, popisi in poročila ostanejo v peskovniku. Njegova jedrna navodilna datoteka je zrasla na 50.8 KB, 3.3-krat več od privzete omejitve velikosti 15 KB. Njegove datoteke tem so vsebovale še 1.56 MB.
- **Faza 1 na jedru** (dobesedni premik v nove datoteke tem):
  - Zemljevid razdelitve je prišel iz dveh zagonov pregleda baze znanja, združenih in usklajenih z enim klicem modela. Besedilo je nato premaknila skripta.
  - **Jedro se je skrčilo s 50.8 KB na 15.5 KB (−69%).** Sedem novih datotek tem je prevzelo preostanek, preverjanje vrstic pa je našlo vseh 368 vrstic.
  - Ocena pregleda se je spremenila iz „razdeli dodatno“ v „uredi“.
- **Napaka na poti.** Pri našem prvem poskusu je jedro izšlo na 19.3 KB, ker je vsaka nova vrstica kazala nosila dolg opis: 6 KB za sedem vrstic. Vrstica kazala se plača v vsaki seji, zato zdaj nosi le naslov in sprožilec.
- **Faza 2, previdno, na eni 25 KB datoteki teme: le 2.2% manjša.**
  - 7 sprememb: 3 ponovitve in 4 zastareli odlomki. Eden od njih je bilo pravo protislovje: staro pravilo proti poznejši odločitvi, kar je pregled tudi sporočil. Poznejša odločitev je ostala, sprememba pa je bila zabeležena.
  - Od 216 postavk popisa datoteke je bilo pri 9 besedilo dotaknjeno: 7 jih je tam, 2 pa sta bili namenoma odstranjeni.
- **Boljše preverjanje.** Naše preverjanje vrstic je 3 vrstice označilo kot nezabeležene. Spremenil se je le konec vsake, zabeležena sprememba pa je tekla čez več vrstic. Zato zdaj ponovimo tudi dnevnik. Dal je novo besedilo natanko, tu in za vseh 14 datotek prvega repozitorija.
- **Strošek:** $4.73 (zemljevid razdelitve $1.06, pregled $0.45, faza 2 $3.22).

**Kaj kažeta oba projekta:**
- razdelitev je prinesla velik dobiček: −69% vedno naloženega besedila tu, −86% v prvem repozitoriju;
- previdno zgoščevanje je pri obeh prineslo malo v žetonih (0.6% in 2.2%).

Lekcije 14 do 17 zgoraj izhajajo iz teh dveh projektov.

### Primer 4: preizkusi obnašanja na pravih programerskih nalogah (november 2026)

Izpit v Primeru 1 je zastavljal kratka vprašanja. Ta preizkus je obema postavitvama iste baze znanja dal prave programerske naloge: isti commit, isti poziv, Claude Opus 5.5 pri visokem effortu, vsaka naloga dvakrat na postavitev, vsak zagon v sveži brezglavi seji v svojem git worktreeju.

- **Dve postavitvi:**
  - **ena datoteka:** jedro z vsemi datotekami tem, dodanimi dobesedno; preverjanje vrstic je dokazalo, da je bila vsaka vrstica tam;
  - **razdeljeno:** jedro s kazalom in datoteke tem ob njem.
- **Kaj smo merili:**
  - **Ali deluje:** lastna preverjanja projekta (tu preverjanje tipov, validacija in 711+ testov; pri drugem projektu njegova gradnja in testi).
  - **Ali je sledil pravilom:** seznam 8 do 12 pravil na nalogo, napisan pred zagoni, ocenjen s slepim klicem modela, ki je diffe videl pod naključnimi črkami.
  - **Koliko je stalo,** in največji kontekst zagona.
  - **Katere datoteke tem je prebral.**
- **Pravilo ocene je bilo določeno vnaprej.** Razdelitev „se splača“, če prekrši največ 0.5 več pravil na zagon, nikoli dosledno ne zgreši pravila (prekršeno v obeh svojih zagonih, medtem ko različica z eno datoteko ni v nobenem), deluje nič slabše in ne stane več.

| | Ta repozitorij | Drugi projekt |
|---|---|---|
| Jedro, ena datoteka / razdeljeno | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Zapustilo jedro | 136 KB | 35 KB |
| Kratka vprašanja (strošek) | −44% (izpit, Primer 1) | −18%; vsaka postavitev je dala 1 šibkejši odgovor od 22 |
| Prave naloge | 3 naloge × 2 postavitvi × 2 zagona | 2 nalogi × 2 postavitvi × 2 zagona |
| Prave naloge, strošek | **−20%** | **+15%** |
| Prave naloge, največji kontekst | −29% | +9% |
| Prekršena pravila na zagon, razdeljeno minus ena datoteka | +0.17 | +0.25 |
| Dosledni zgrešeni | nobenega | nobenega |
| Deluje | vseh 12 zagonov je prestalo vsako preverjanje | vsak zagon ocenjen „dobro“ |
| **Ocena** | **se splača** | **se ne splača, samo po stroških** |

**Zakaj se je strošek obrnil:**
- V tem repozitoriju je naloga prebrala 4 ali 5 datotek tem, 27–46 KB, veliko manj kot 136 KB, ki jih je razdelitev vzela iz jedra.
- Pri drugem projektu je jedro zapustilo le 35 KB. Naloga zaledja je prebrala 6 ali 7 datotek nazaj, eno za drugo, in potrebovala 12 do 22 dodatnih krogov. Vsak krog znova prebere predpomnjeni kontekst: 1.35 milijona predpomnjenih žetonov namesto 1.0 milijona.
- Dve majhni datoteki s pravili, vsaka okoli 3 KB, sta bili prebrani v vseh štirih razdeljenih zagonih, zaledja in uporabniškega vmesnika. V praksi ju potrebuje vsaka naloga; v jedru bi stali manj.
- Pri kratkih vprašanjih je bila razdelitev pri obeh projektih cenejša, ker je malo krogov in vsak klic nosi manjše jedro.

**Dva sprožilca zgrešila, nato popravljena.** V tem repozitoriju dveh datotek tem ni prebral noben od obeh zagonov naloge, ki sta ji pripadali: ena naloga je spremenila obstoječi hook, ne da bi ga dodala, druga je spremenila vrstico, ki jo riše tudi drugi videz plošče. Nobena ni povzročila več prekršenih pravil kot različica z eno datoteko. Oba sprožilca smo razširili, da imenujeta ta primera, in ponovni zagon obeh nalog je prebral obe datoteki ($4.10).

**Napake pri meritvi:**
- **Ocenjevalec je rezal dolge diffe.** Diffi ene naloge so bili okoli 140 KB, ker besede jezika stojijo na eni dolgi vrstici, naš ocenjevalec pa je vhod rezal pri 60 KB. Sprva je bil vsak zagon te naloge ocenjen s 5 prekršenimi pravili, ker diff dela „ni pokazal“. Zaganjalnik zdaj dolgo spremenjeno vrstico poveže z njeno staro različico po ključu in pokaže le vnose, ki so se spremenili (okoli 31 KB, nič odrezanega). Ta naloga je bila ocenjena znova.
- **Strojno preverjanje je bilo preostro.** Pričakovalo je spremenjeno jezikovno datoteko. En zagon je namesto tega ponovno uporabil obstoječo besedo, kar je slepi ocenjevalec upravičeno sprejel.
- **Rezultat poskusnega zagona je ležal v pravi mapi rezultatov,** zato bi pravi krog to vprašanje preskočil. Poskusni zagoni zdaj pišejo v svojo mapo.
- **Spodrsljaj v postopku, ne vrzel v znanju:** pri ponovnem zagonu en zagon po zadnjem urejanju ni pognal preverjanja tipov in je v lastnem novem testu pustil napako tipa. Pravilo, ki ga je prekršil, je v jedru, v obeh postavitvah.

**Strošek:** okoli $65 po cenah API: prave naloge in njihovo ocenjevanje $26.0 tu in $19.6 pri drugem projektu, kratka vprašanja $13.7, ponovni zagon sprožilcev $4.10 in priprava okoli $1.6.

**Kaj to pomeni za orodje:** razdelitev je varna za kakovost, a njen prihranek je treba oceniti pred razdelitvijo. Ocena tehta, kaj zapusti jedro, proti temu, kaj bi naloge projekta prebrale nazaj. Del, ki ga potrebuje večina nalog, ostane v jedru, majhni deli, ki se berejo skupaj, pa gredo v eno datoteko.

### Primer 5: teden pravega dela po razdelitvi (november 2026)

Projekcija v razdelku [Ocena prihranka](#ocena-prihranka) je morala predpostaviti, koliko datotek tem prebere kontekst in koliko krogov to doda. Teden po razdelitvi iz [Primera 1](#primer-1-prva-razdelitev-ta-repozitorij-november-2026) smo pravo delo tistega tedna v tem repozitoriju ponovili iz njegovih lokalnih prepisov, brez klica modela. Vsaka iteracija modela šteje tako, kot je tekla, z jedrom in doslej prebranimi datotekami tem v svojem kontekstu. Nasproti ji stoji jedro v eni datoteki, ki v vsaki iteraciji nosi vse datoteke tem, po ceni, ki jo je ta iteracija plačala za svoj poziv.

| | Teden pravega dela (2026-11-22 do 2026-11-29) |
|---|---|
| Konteksti, ki nosijo bazo znanja | 125: 34 glavnih sej med stiskanji, 82 podagentov, 9 agentov workflowa |
| Iteracije modela | 5 339 |
| Njihov dejanski strošek po cenah API | $603.74 in $22.78 za advisorja |
| Iteracije, ki so poziv zapisale v predpomnilnik | 6.7% (3.4% v dveh dneh, ki ju je ponovila projekcija) |
| Datoteke tem, ki jih je prebrala glavna seja | povprečno 2.5, mediana 1; v polovici sej nobene |
| Datoteke tem, ki jih je prebral podagent | največ 1; v 34 od 91 nobene |
| Krogi, ki so le brali datoteke tem | 29, 0.5% iteracij, $3.20 |
| **Neto prihranek razdelitve** | **$122.61, 20.3% dejanskega stroška** (32.6% kot zgornja meja, z vsemi datotekami tem v današnji velikosti) |

- **Tri- do petkrat več od projekcije,** ki je dala 4–6%. Razliko naredijo hladni zagoni: novi podagenti in predpomnilnik, ki je potekel med dolgim premorom, so ves poziv zapisali v predpomnilnik dvakrat pogosteje kot v dveh dneh, ki ju je ponovila projekcija. Zapis stane za iste žetone 25–40-krat več kot branje.
- **Branj je ostalo malo.** Polovica glavnih sej ni prebrala nobene datoteke teme, krogi, ki so le brali kakšno, pa so bili 0.5% dela. Nobeno od obeh tveganj, ki ju je projekcija imenovala, se v celem tednu ni pojavilo.
- **Delež se premika z delom.** Po šestih dneh je bil 23.8%. Dolgi glavni pogovor zadnjega dne, s kontekstom več sto tisoč žetonov, je nosil bazo znanja kot majhen del svojega poziva, štirinajst prevajalskih agentov pa je prebralo vsak po eno datoteko teme.
- **Omejitve meritve:** datoteke tem so med tednom rasle, njihova velikost v vsakem trenutku pa je ocenjena na premici med tremi izmerjenimi točkami; teden ni bil povprečen (veliko podagentov, preizkusi v živo, prevodi); in meri strošek, ne kakovost, ki jo je izmeril Primer 4.

### Ravnotežje optimizatorja

Skill `forge-kb-optimize` (0.2.0) vgradi lekcijo Primera 4. Preden predlaga razdelitev, oceni ravnotežje za eno sejo projekta:
- **Vzorec:** najnovejših 30 zahtev projekta, iz njegovih lokalnih prepisov. Model pove, katere od načrtovanih datotek bi prebrala vsaka naloga; naloga, katere besedilo ne pove ničesar o njeni temi, je izpuščena. Brez zabeleženega dela model sam napiše 15 tipičnih nalog.
- **Dobiček:** vsaka premaknjena datoteka prihrani svoje žetone pri vsaki zahtevi seje, ki je ne bere.
- **Strošek:** seja, ki jo bere, plača **4 dodatne kroge**, vsak znova prebere kontekst seje; vrstica kazala vsake nove datoteke pa se naloži v vsako sejo.
- **Pravila:** datoteka, ki bi jo prebrala polovica nalog, ostane v jedru; majhne datoteke, ki se berejo skupaj, postanejo ena.
- **Ocena:** razdelitev se predlaga od neto prihranka 10% tega, kar jedro stane sejo.

**Umerjanje, brezplačno, na zagonih Primera 4.** Vsak zagon je štel kot ena naloga vzorca, z datotekami, ki jih je res prebral:

| Dodatni krogi na branje | Ta repozitorij | Drugi projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: razdeli** | **−4.7%: pusti tako** |
| 6 | +52% | −26% |

- 4 je najmanjše celo število, ki obema projektoma da njun izmerjeni predznak. Sami zagoni so vzeli 1.8 in 2.9 dodatnega kroga na branje.
- Ob uporabi pravil je drugi projekt obdržal svoji dve vedno prebrani datoteki s pravili v jedru in ni predlagal razdelitve. Vse tri programerske naloge tega repozitorija so spreminjale ploščo, zato so bile tri datoteke tem prebrane v vsakem zagonu, pravila pa bi jih obdržala v jedru.
- **Vzorec pravega dela je pomemben.** V zabeleženih sejah tega repozitorija samega (24) nobene datoteke teme ni prebralo več kot 21% sej. Tri naloge, ki se vse dotikajo istega področja, so slab vzorec.

**Validacija** (brezglavi zagoni, $3.23):

| Primer | Rezultat |
|---|---|
| Staro enodatotečno jedro tega repozitorija (91 KB) | „razdeli“, +49.6%: jedro 89.5 → 10.3 KB, 8 novih datotek; zapis je premaknil 509 od 509 vrstic od besede do besede |
| Izvirno jedro drugega projekta (50.8 KB) | „pusti tako“, +6.2%: pravila, ki jih potrebuje vsaka naloga, so ostala v jedru; nasvet je dvigniti omejitev velikosti |
| Majhna, urejena baza znanja (2.9 KB) | ni česa razdeliti; polni prehod ni našel ničesar za popraviti |
| Razdeljena baza znanja tega repozitorija | urejanje je 4 zastarele reference pregleda popravilo z 2 popravkoma; dnevnik se je ponovil natanko |

Popravljene so bile štiri majhne napake, ki so jih pokazali zagoni: skripta, zagnana prek napačnega lupinskega orodja, podagent, ki je poskusil ukaz lupine namesto branja, nejasno sporočilo za prazen seznam popravkov in seznam, ki je kazal prvih 80 znakov dolge vrstice, zato sprememba v njeni sredini ni bila vidna.

**Datoteke tem nad svojo omejitvijo velikosti (0.2.1).** Na drugem projektu je bilo jedro po razdelitvi v redu, njegove datoteke tem pa so zrasle na 1.7 MB, 14 od njih nad njihovo omejitvijo velikosti 25 KB, in noben gumb se jih ni dotaknil. Optimizator zdaj razdeli tudi te, eno raven in po razdelkih, kot je to na uporabnikovo željo najprej ročno naredila ena seja. Kaj so pokazali projekt ter njegova validacija in preverjanje v živo na kopiji, narejeni pred to ročno razdelitvijo:
- **Prostor v jedru je pomemben.** Na kopiji je prvi načrt ohranil vsak premik ročne razdelitve in šel veliko dlje: 62 novih datotek, katerih stavki v kazalu bi jedro potisnili čez njegovo omejitev velikosti. Zapisane so bile štiri njegove postavke. Odkar model izve, koliko prostora ima jedro, je naslednji načrt predlagal 7 novih datotek: jedro je zraslo z 19.1 na 19.6 KB, znotraj svoje omejitve 20 KB. Od 13 datotek nad omejitvijo jih je 5 razdelil, 8 pa ohranil celih, vsako z razlogom (en razdelek brez podrazdelka ali je ni prebrala nobena zabeležena seja).
- **Razdelitev datoteke teme v žetonih prinese malo.** Datoteka teme se plača le, kadar jo naloga prebere. Vsaka od 5 razdelitev je bila ocenjena kot majhna izguba, med 8k in 128k žetonov na sejo ($0.00–0.03), in predlagana le zaradi omejitve velikosti. Omejitev velikosti ima kljub temu razlog: orodje Read v Claude Code vrne naenkrat okoli 25k žetonov, zato večja datoteka nikoli ni prebrana cela.
- **Pregled se je vrtel v krogu.** Na projektu je po ročni razdelitvi naštel 67 ponovitev: 42 je bilo naslovov, ki jih razdelitev namenoma pusti na mestu, 4 so bile uvodne vrstice novih datotek, 1 je bila opomba na mestu premaknjenega razdelka, 19 je bilo vnosov iste oblike, ki jih je urejanje že dvakrat ohranilo, in 1 je bila prava ponovitev, namenoma ohranjena. Pregled zdaj naslove in uvodne vrstice izpusti, ugotovitev, ki jo urejanje ohrani, pa se zabeleži in ocena je ne upošteva, dokler se njeno besedilo ne spremeni. Na kopiji se je po popravkih ocena ustalila po enem urejanju.
- **En krog, ne dva.** Prvi načrt v živo je po svoji razdelitvi pustil 5 datotek nad omejitvijo, zato je naslednji pregled zahteval nov načrt. Razdelitev, ki datoteko pusti nad omejitvijo, mora zdaj bodisi razdeliti dodatno bodisi povedati, zakaj ta datoteka ostane cela, razdelitev, ki jo oseba izpusti, pa se zabeleži kot ohranjena cela.
- **Strošek:** validacija na kopiji, $11.21 v brezglavih zagonih; preverjanje v živo, okoli $5.

### Omejitve tega poskusa

- **En model.** Izpit je zastavljal kratka vprašanja; preizkus obnašanja (Primer 4) je dal prave programerske naloge, a le 2 ali 3 naloge na projekt, vsaka dvakrat na postavitev.
- **Izpit je tekel le na prvem repozitoriju.** Drugi projekt je bil preverjen strojno in z neodvisnim prehodom modela ter je sodeloval pri preizkusu obnašanja.
- **Faza 2 je tekla** previdno, na razdeljeni bazi znanja prvega repozitorija in na eni datoteki teme drugega projekta.
- **Ocena prihranka je projekcija preteklega dela,** ne meritev dela, opravljenega z novo postavitvijo.
- **Ocenjevalec je sam model.**
- **Ravnotežje optimizatorja je umerjeno na dveh projektih** in peščici zagonov. Po razdelitvi razdelek pregleda „Topic file reads“ izmeri prava branja.
- **Naprej:** prave delovne seje z novo postavitvijo, izmerjene iz lokalnih prepisov.

### Kam gredo podatki

- **Vse teče na vašem računalniku,** prek vašega lastnega Claude Code. Klici modela so tisti, ki jih Claude Code opravi za vas; mod ne pošilja ničesar nikamor drugam.
- **Ocena prihranka** samo bere Claude Codove lokalne prepise projekta in ne kliče modela.
- **Varnostne kopije, popisi, poročila, ocene in rezultati izpita** ostanejo v projektu (`AI/.kb/`).
- **Postopek nič ne commita in ne pusha.**
- **Enako velja za skille moda** (glej [PRIVACY.md](../PRIVACY.md)).

## Žetonska dieta

### Težava

Vsaka zahteva nosi orodja seje, ne le pogovora: opise vgrajenih orodij, vrstico za vsako orodje, ki ga je mogoče naložiti po potrebi (orodja večine strežnikov MCP), navodila strežnikov MCP, seznam skillov in lastne agente. Predpomnilnik poizvedb to po prvi zahtevi naredi poceni, ne brezplačno: bere se iz predpomnilnika pri vsaki zahtevi, znova se zapiše, kadar se zažene seja ali agent ali ko predpomnilnik poteče, vsak podagent pa nosi svojo kopijo. V posameznem projektu se veliko tega nikoli ne uporabi.

### Kaj smo izmerili najprej

Claude Codovi lokalni prepisi ob pogovoru beležijo obliko vsake zahteve: njene sistemske bloke, njen celoten seznam orodij in sezname, ki jih pripenja. Tako je mogoče brezplačno izmeriti, kaj projekt nosi in kaj uporablja, brez zahteve na API.

V repozitoriju, ki smo ga merili (30 interaktivnih sej v desetih dneh, okoli 12 900 zahtev), je najnovejša zahteva nosila:

| Kaj nosi vsaka zahteva | Velikost | Nikoli uporabljeno v teh sejah |
|---|---|---|
| Sheme orodij (21) | ~24.2k žetonov | 4 vgrajena orodja, ~3.6k žetonov |
| Seznam orodij, naloženih po potrebi (366 imen) | ~3.9k žetonov | 15 celih strežnikov MCP, okoli 110 orodij, ~1.2k žetonov |
| Navodila strežnikov MCP (5) | ~2.2k žetonov | vsa |
| Seznam skillov (47) | ~6.1k žetonov | 42 od njih |
| Seznam lastnih agentov (7) | ~1.1k žetonov | večina |

Okoli 4.8k žetonov na zahtevo bi bilo mogoče varno izpustiti (neuporabljena vgrajena orodja in vrstice neuporabljenih strežnikov), okoli 7k z navodili strežnikov. Pri okoli 9 000 zahtevah na teden in ceni branja iz predpomnilnika uporabljenega modela je to približno $9–13 na teden, plus zapis v predpomnilnik na sejo. Je spodnja meja: podagenti nosijo ista orodja.

Isti prepisi kažejo, kako pogosto se je agent zataknil: čez 142 interaktivnih sej v 24 projektih na istem računalniku je ponovitev našega pravila zanke dala **0.28 oken „kot da je obtičal“ na 10 sej**. Od štirih so bila tri resnična (isti časovni izklop MCP štiri ali petkrat), eno mejni primer. In našla je skoraj nobenega dejstva o okolju, vrednega učenja (program, ki manjka, in oblika, ki deluje): niti eno ni bilo potrjeno v treh sejah. Vzorec je delo ene skrbne osebe, večinoma na velikem modelu; drugi lahko vidijo več obojega.

Zato smo pred gradnjo določili številke za odločitev: znak zanke bi dobil zvok in obvestilo le nad enim zataknjenim oknom na 10 sej, dejstva o okolju pa bi se gradila le, če bi se oblikovala v tretjini projektov s petimi ali več sejami. Nič od tega se ni zgodilo: zgrajen je bil le števec znaka zanke, dejstva čakajo.

### Kaj izpust orodja naredi predpomnilniku

Preverili smo z brezglavimi zagoni na malem modelu, skupaj okoli $0.04:

- **Mod lahko orodje vzame iz seje** (njegov hook `tool.list`): naslednja zahteva nosi 3 sheme manj ali, pri strežniku MCP, vrstice njegovih orodij v seznamu po potrebi (92 imen namesto 111). Navodila strežnikov ostanejo: mogoče jih je le izmeriti.
- **Tekoči pogovor obdrži orodja, ki jih je že deklariral,** do svojega naslednjega stiskanja, njegov predpomnilnik pa zdrži. Orodja, ki so bila le navedena, zapustijo seznam ob naslednjem krogu, s kratko opombo, dodano pogovoru, ne prepisom.
- **Nadaljevan pogovor** prav tako ne prepiše svojega predpomnilnika.
- **Ena vrstica seznama po potrebi stane 10–11 žetonov** (40–45 znakov).

Zato se orodja izpustijo le na pritisk, stran pa pove, da sprememba velja od naslednje seje ali stiskanja.

### Kdaj se orodje predlaga

Orodje se predlaga le, kadar je od njegove zadnje uporabe brez njega minilo vsaj 10 interaktivnih sej v vsaj 14 dneh; redko orodje, ki ga je drago pogrešati, zahteva trikrat toliko. Delovna površina, osebna orodja in splet se nikoli ne predlagajo.

**Lekcija iz gradnje:** meritev hrani najnovejših 30 sej, zaposlen projekt pa 30 sej napolni v približno tednu (deset dneh v našem repozitoriju, osmih v drugem). „14 dni“ torej ni bilo nikoli mogoče doseči in nikoli ne bi bilo predlagano nič. Celotna zgodovina je prevelika, da bi jo brali znova in znova (več sto megabajtov do nekaj gigabajtov prepisov na projekt). Popravek namesto tega hrani majhno knjigo: vsako prebrano sejo po njenem dnevu in zadnji dan uporabe vsakega orodja, 60 dni. Polni jo isto inkrementalno branje in omogoča, da dokazi zajemajo več dni, kot jih je okno. Na novi namestitvi pride prvi predlog, ko se nabereta dva tedna zgodovine.

**Kaj smo videli v živo:**

- Meritev je prebrala 362 MB prepisov v približno dveh sekundah; naslednje branje, brez novega, je bilo trenutno.
- Izpuščeno orodje je izginilo s seznama orodij nove seje: dnevnik pogona je rekel `6 removed`, število orodij MCP v razčlenitvi konteksta pa je padlo za pet orodij izpuščenega strežnika.
- Stikalo deluje takoj: ko so orodja izpuščena, zagon ali ponovno nalaganje moda od pogona znova zahteva orodja seje; število je poskakovalo med obema številkama, ko smo obračali stikalo.
- Dve vedenji pogona sta oblikovali kodo: pogon zahteva seznam orodij največ enkrat na krog, zato se orodje, vrnjeno takoj po izpustu, vrne šele ob naslednjem krogu; in lastno branje seznama orodij s strani moda preskoči lasten hook moda, zato meritev izpusti to, kar je bilo izpuščeno, iz lastnega zapisa.

### Dokazi za pravila za bazo znanja

Učenje baze znanja lahko zdaj pravilu o ukazu ali okolju da detektor: vzorce na ukazih lupine in njihovem izpisu za to, kdaj je pravilo pomembno, kdaj je držalo in kdaj ne. Skripta učenja detektor sprejme le, kjer je držal v vsaj dveh sejah projekta, pregled pa vsakega šteje v najnovejših 30 interaktivnih sejah (glej [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md#dokazi-za-pravila)).

Plačana validacija na majhnem projektu s pastjo ($0.76 skupaj, november 2026): dve seji na malem modelu sta pognali teste z ukazom, ki tam odpove, in našli obliko, ki deluje; učenje je na velikem modelu zapisalo vnos z dokazi in detektorjem, skripta pa ga je sprejela na štirih sejah. Prva formulacija skilla je vzorec detektorja „izpodbito“ naredila prav za napako, ki je pravilo naučila, kar ga potrjuje; formulacija je bila popravljena in ponovni zagon je dal pravilen detektor. Ko seje niso naletele na past, učenje ni zapisalo ničesar, kot pravi njegovo merilo.

### Česa ne naredi

Ne kliče modela, ničesar ne spremeni brez pritiska, se nikoli ne dotakne orodij tekočega pogovora, zanje ne zapiše datoteke in nikoli ne ustavi agenta. Kaj bere in hrani, je v [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Stiskanje pri pragu

### Težava

Vsaka zahteva prebere ves pogovor iz predpomnilnika poizvedb. Na žeton je to poceni, a se plača znova pri vsaki zahtevi, zato dolg pogovor z vsakim krogom stane več. Stiskanje pogovor nadomesti s povzetkom in vsaka zahteva za njim nosi manj. Claude Code sam stisne le blizu meje okna (v naših prepisih pri 93–97%) ali po približno uri mirovanja. Na oknu 1M lahko pogovor že dolgo pred tem nosi več sto tisoč žetonov.

Tudi stiskanje ima svojo ceno: klic povzetka, novo dno, zapisano v predpomnilnik, čakanje (83 sekund v mediani) in podrobnosti, ki se izgubijo, zato bo Claude morda znova bral datoteke. Vprašanje je bilo, ali se zgodnejše stiskanje izplača, in od katere točke.

### Kaj smo izmerili najprej

Claude Codovi lokalni prepisi beležijo porabo vsake zahteve in vsako stiskanje z žetoni pred njim in po njem. Pravilo je bilo torej mogoče brezplačno ponoviti, preden smo karkoli zgradili:

- **Ponovitev:** vsak glavni pogovor, zahteva za zahtevo, s pravilom, preverjenim ob koncu vsakega kroga. Lastna stiskanja Claude Code ostanejo, kjer so bila, kot prave ponastavitve.
- **Cena vstavljenega stiskanja:** branje konteksta po ceni branja iz predpomnilnika, povzetek v velikosti mediane pravih stiskanj (25k žetonov) po ceni izhoda in zapis novega dna v predpomnilnik.
- **Dno**, to, kar zahteva nosi takoj po stiskanju (večinoma orodja in navodila): mediana den, opaženih po pravih stiskanjih, vsaj najmanjša zahteva seje plus povzetek. To je previdna izbira; če smo šteli le slednje, se je rezultat spremenil za manj kot eno odstotno točko.
- **Prihranek:** vsaka poznejša zahteva ne plača za žetone, ki jih je stiskanje odstranilo, po ceni, ki jo je zanje dejansko plačala (branje iz predpomnilnika, zapis v predpomnilnik ali vhod), enako pa klici advisorja, do njihovega lastnega vhoda.

**Repozitorij, ki smo ga merili** (60 dni: 29 glavnih pogovorov, 6 362 zahtev, $961 po cenah API z advisorjem; 26 pravih stiskanj):

| Prag | Nova stiskanja | Njihova cena | Prihranek (zahteve + advisor) | **Neto** | Delež stroška | Dodano čakanje |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Vsi projekti na istem računalniku** (131 glavnih pogovorov, 80 od njih na oknu 1M, 78 778 zahtev, $11 811 po cenah API; 252 pravih stiskanj, od tega 231 lastnih stiskanj Claude Code), z varovalom 200k žetonov:

| Prag | Nova stiskanja | **Neto** | Delež stroška | Dodano čakanje |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Številko za odločitev smo določili pred ponovitvijo: funkcija bi bila zgrajena le, če bi prag med 30% in 60% prihranil več kot 10% stroška glavnih pogovorov. Vsi so ga. Pod 40% prihranek skoraj ne raste, stiskanja in čakanje pa rastejo; 50% ostane privzeto.

**Česa ponovitev ne vidi:** datotek, prebranih znova po stiskanju, izgubljenih podrobnosti in kakovosti odgovorov. Prav tako ne čakanja na podagente pri delu, ki le zmanjša število stiskanj. Številke so torej zgornja meja za denar in o kakovosti ne povedo ničesar. Zato je plošča sprva izšla s privzetim namigom (0.2.0); od 0.2.1 privzeto stiska sama, eno stikalo pa vrne namig.

### Pravilo

- **Prag:** delež kontekstnega okna, privzeto 50%, od 20% do 90% v korakih po 5, ali izklop.
- **Varovalo:** kontekst mora poleg tega nad zadnjim dnom zrasti za 200k žetonov. Dno je bilo v ponovitvi 67–139k žetonov, 7–14% okna 1M, a 35–70% okna 200k, zato bi brez varovala nizek prag okno 200k stiskal po vsakem krogu. Z njim okno 200k skoraj nikoli ne izpolni pogoja in tam zadošča lastno stiskanje Claude Code. Na oknu 1M je varovalo nad 30% redko pomembno.
- **Nikoli nad 90%:** tam ima prednost lastno stiskanje Claude Code.
- **Le ob koncu kroga, izmerjeno:** ne medtem ko dela podagent ali zagon workflowa (njegov rezultat bi prišel v pogovor, ki je že povzet), ne medtem ko stiskanje čaka ali teče, in ne v 10 minutah po zadnjem.
- **Privzeto samodejno (od 0.2.1):** mod sam zažene `/compact`, brez zvoka ali toasta. Z izklopljenim samodejnim stikalom namig: `▾` v glavi utripa, stran konteksta pove, koliko stiskanje zdaj prihrani na zahtevo (žetoni nad dnom po ceni branja iz predpomnilnika), zvok in toast pa se oglasita enkrat na cikel.
- **Dva profila:** globalne nastavitve ali lastne nastavitve seje, ki od 0.2.1 veljajo privzeto. Seja ob zagonu obdrži kopijo obojih, zato sprememba v drugi seji doseže le nove seje, `/resume` pa nadaljuje s tem, kar je seja imela.

### Kaj je pokazal preizkus v živo

Preizkus v živo na oknu 1M je skupaj stal okoli $4.70, večinoma za polnjenje konteksta:

- **Sveža seja** je začela pri 77.8k žetonih (8%), zato je bilo njeno dno 77.8k in noben namig ni mogel priti pod približno 28% (dno + 200k), ne glede na prag.
- **Polnjenje konteksta** z branjem treh velikih izvornih datotek ga je pripeljalo na 452k žetonov za $3.42. Ocenili smo okoli 220k žetonov in $2–2.50: bralnik datotek oštevilči vsako vrstico, besedilo prevodnih datotek pa je gosto z žetoni, zato so datoteke nanesle 374k.
- **Namig** je prišel ob koncu naslednjega kroga, pri 45% s pragom 40%: toast, da stiskanje prihrani okoli $0.07 na zahtevo (374k žetonov nad dnom po $0.20 na milijon), zvok, utripajoči `▾` in rumena vrstica na strani. Krog za njim ni ponovil ne toasta ne zvoka.
- **Samodejno stiskanje** je steklo ob koncu naslednjega kroga, ko je bilo stikalo vklopljeno: 452 567 žetonov navzdol na 17 005 v 48 sekundah, za okoli $0.41. Naslednja zahteva je izmerila novo dno, 78.1k.

Štiri stvari, ki nas jih je naučil, vsaka popravljena pred izdajo:

- **Mod odloča le ob koncu kroga**, kjer pride sveža meritev in Claude miruje. Vklop samodejnega načina ni naredil ničesar, dokler se naslednji odgovor ni končal, kar je bilo videti kot napaka. Vrstica `Naslednje` na strani zdaj pove, kaj pride, ko je kontekst čez točko (`ob koncu kroga: stiskanje`, `ob koncu kroga: namig` ali `doseženo`, ko je namig prišel), ne le, kje točka leži.
- **Med stiskanjem in naslednjo zahtevo** dna še ni. Stran je kazala `še nobenega`, kar se je bralo kot napaka; zdaj kaže `izmeri se ob naslednji zahtevi`.
- **`~` konteksta** (ocena, dokler je zahteva ne izmeri) se je izgubil, ko se je vrstica konteksta preselila na stran, zato je stran oceno kazala kot meritev; spet je tu.
- **Zvok namiga** je sledil globalni nastavitvi namesto veljavnemu profilu, zato ga lastni profil seje ni mogel utišati; zdaj sledi profilu, kot je toast.

### Česa ne naredi

Ne bere nobene datoteke in ne opravi nobenega omrežnega klica. Brez samodejnega stikala ne zažene ničesar: stiskanje potrdite vi. Z njim zažene `/compact`, kot da bi ga vtipkali, le ob koncu kroga in nikoli, medtem ko dela agent.

## Namigi za delegiranje: model in effort za podnaloge

> **Raziskava, zaključena.** Nič ni zgrajeno. Trije koraki spodnjega načrta so tekli: preizkus nosilca ([Kaj je pokazal preizkus nosilca](#kaj-je-pokazal-preizkus-nosilca)), lestvica modela in efforta ([Kaj je pokazala lestvica](#kaj-je-pokazala-lestvica)) in preizkus A/B na realističnih nalogah ([Kaj je pokazal preizkus A/B](#kaj-je-pokazal-preizkus-ab)). Preizkus A/B ni našel prihranka, zato zadnji korak ne teče.

### Zamisel

Kadar je zahtevo mogoče razdeliti, bi model lahko dele predal podagentom in vsakemu delu dal model in raven effort, ki mu ustrezata. Iskanje po datotekah ali bazi podatkov ne potrebuje najzmogljivejšega modela pri najvišjem effortu.

Namig bi do modela prišel na enega od treh načinov (glej spodaj):
- z zahtevo, kot kratka opomba, ki jo doda mod;
- v navodilih projekta;
- ali mod sam to uporabi, po vrsti agenta.

To je vitka nasprotnost načina „vse vzporedno“:
- velja le, kadar je razdelitev smiselna;
- uporablja malo agentov;
- vsak agent dobi najcenejšo nastavitev, ki svoj del še dobro opravi.

### Kam gre denar

Številke izhajajo iz lokalnih dnevnikov Claude Code tega repozitorija, po cenah API, pred kakršno koli spremembo:
- **Okoli 80% stroška je bil glavni pogovor,** okoli 20% pa podagenti.
- **Več kot polovica vsega stroška je bilo ponovno branje konteksta iz predpomnilnika poizvedb.** Pisanje v predpomnilnik je bilo okoli četrtina. Ves izhod, razmišljanje vključno, je bil okoli petina.
- **Razmišljanje podagentov je bilo okoli 4% stroška.**
- **Model sam ni nikoli izbral modela ali efforta za podagenta.** Vsak podagent je podedoval glavni model in effort seje.

Kaj to pomeni za možne dobičke:
- **Znižanje efforta podagentov ima samo po sebi majhen strop.** Večjega ima le, če zmanjša tudi kroge in branje, tega pa še ne vemo.
- **Cenejši model za iskalne in raziskovalne podagente ima večji strop.** Žetoni malega modela stanejo delček žetonov velikega.
- **Delegiranje, ki ohranja glavni kontekst majhen, cilja na največji blok,** a je hipoteza, ne ugotovitev. Delegiranje tudi nekaj stane: vsak podagent se začne hladno, s sistemskim pozivom in navodili projekta.

### Trije načini prenosa namiga

1. **Vrstica v navodilni datoteki projekta.**
   - Navodila orodij Claude Code dovoljujejo modelu, da nastavi effort podagenta le, kadar to zahtevajo uporabnik, navodila projekta ali skill, zato je to sprejet vir.
   - Vidijo ga tudi druga orodja, ki berejo `AGENTS.md`.
2. **Kratka opomba, ki jo mod pripne pozivu, ki ga je vtipkala oseba.** Nikoli se ne pripne lastnim sporočilom pogona in ostane v pogovoru, zato se meri tudi njen lastni strošek.
3. **Usmerjanje s strani moda samega, po vrsti agenta, brez poziva:** na primer iskalni agenti na manjšem modelu. Ni odvisno od modelove presoje.

Workflow se zažene le, kadar ga uporabnik zahteva s svojimi besedami. Namig lahko kvečjemu naredi, da ga model ponudi.

### Kaj bomo merili

**Hipoteze:**
- Iskalne naloge na manjšem modelu ali pri nižjem effortu so odgovorjene enako pravilno, pri precej nižjem skupnem strošku.
- Trije nosilci se razlikujejo po tem, kako pogosto model nastavi model ali effort, kjer bi moral, in ju pusti, kjer ne bi smel.
- Z namigom model delegira naloge, primerne za razdelitev, ne pa drugih, ne da bi dvignil skupni strošek.
- Delegiranje povzroči, da glavni kontekst raste počasneje.
- Kakovost ne pade.

**Koraki:**
1. **Preizkus nosilca** (opravljen, glej spodaj): ali model nastavi model ali effort, pri vsakem nosilcu? Ta korak ne potrebuje ocenjevanja.
   - Primerja tudi namig pri vsakem pozivu z namigom enkrat na sejo.
   - Preveri, ali zadošča vnaprej dano dovoljenje na plošči za zagon workflowa.
2. **Učinek stiskanja** (opuščen po koraku 1): ali model še vedno sledi namigu, ko je pogovor stisnjen? Če ne, bi mod lahko ponovil namig po stiskanju.
3. **Lestvica modela in efforta** (opravljena, glej spodaj):
   - več modelov in ravni effort proti izhodišču pri iskalnih nalogah;
   - effort glavnega pogovora pri preprostih nalogah.
4. **Preizkus A/B na realističnih nalogah** (opravljen, glej spodaj): primernih za razdelitev in neprimernih, z namigom in brez.
5. **Pravo delo** z vklopljeno nastavitvijo (opuščeno po koraku 4: nastavitve ni).

**Pravila za vsak korak:**
- Šteje skupni strošek na nalogo (vštevši kroge in branje), ne le žetoni razmišljanja.
- Pravilnost se ocenjuje slepo in vsak primer teče dvakrat.
- Vsak korak ima pravilo ustavitve, njegov proračun pa je odobren, preden teče.
- Preizkusi tečejo v kopiji v peskovniku brez oddaljenega in brez strežnikov MCP.

Nič ne bo izdano, razen če meritve pokažejo dobiček brez izgube kakovosti. Če bo izdano, bo nastavitev, privzeto izklopljena. Pogled na stroške po modelih ni del tega.

### Kaj je pokazal preizkus nosilca

**Kako je tekel.**
- V kopiji tega repozitorija brez oddaljenega in brez strežnikov MCP, prek ukazne vrstice Claude Code (`claude -p`), na največjem modelu pri visoki nastavitvi efforta, z orodji samo za branje.
- Namig je bil en kratek odstavek: neodvisna iskanja po več datotekah razdeli podagentom; preprosto iskanje in branje na malem modelu pri nizkem effortu; presojanje ali spreminjanje kode na srednjem modelu pri srednjem effortu; veliki model za težko razmišljanje; nalogo, ki se ne razdeli, opravi sam.
- Štiri postavitve:
  - brez namiga;
  - namig kot vrstica v navodilni datoteki projekta;
  - namig, pripet vsakemu pozivu, ki ga je vtipkala oseba;
  - namig, pripet enkrat na sejo.
- Dve vrsti nalog:
  - majhne v sejah s šestimi pozivi: tri iskanja po datotekah, tri vprašanja o eni datoteki;
  - tri velike naloge, ki se dobro razdelijo po datotekah, vsaka v svoji seji, z namigom in brez, dvakrat. Bile so naštevanje vsake izvožene funkcije v izvorni mapi, preslikava, kaj pokriva vsaka testna datoteka, in preverjanje 21 prevodnih datotek za manjkajoče ključe.
- Vnaprej dano dovoljenje za zagon workflowa je bilo preizkušeno na prevodni nalogi.
- **34 klicev, $12.73 po cenah API.**

| Postavitev | Klici | Klici, ki so delegirali | Podagenti | Nastavljen model in effort | Strošek |
|---|---|---|---|---|---|
| majhne naloge, vse štiri postavitve | 20 | 0 | 0 | – | $4.00 |
| velike naloge, brez namiga | 6 | 0 | 0 | – | $3.39 |
| velike naloge, namig pri vsakem pozivu | 6 | 2 | 9 | 9 od 9 | $3.15 |
| prevodna naloga, workflow vnaprej dovoljen | 2 | 2 | 2 | 2 od 2 | $2.20 |

**Kaj smo ugotovili.**
- **Ko je model delegiral, je vedno sledil namigu.** Vseh 11 podagentov je bilo zagnanih z malim modelom in nizkim effortom, kot je rekel namig. V prejšnjih dnevnikih noben od 346 klicev podagentov ni nastavil modela ali efforta.
- **Delegiral je redko.**
  - Pri majhnih nalogah nikoli. To je pravilna odločitev: odgovorilo jih je nekaj iskanj.
  - Pri velikih nalogah je delegiral 2-krat od 6, in ne pri isti nalogi: prvi zagon je razdelil seznam funkcij, drugi preverjanje prevodov.
- **Delegiranje je tu stalo več, ne manj.** Oba delegirana klica sta bila 4% in 22% dražja od iste naloge brez namiga (povprečje dveh zagonov) in počasnejša.
  - En vgrajeni iskalni agent že teče na malem modelu, zato njegova nastavitev ni spremenila ničesar.
  - Vsak podagent se začne hladno, in to je stalo več, kot je prihranil manjši glavni kontekst.
- **Učinek namiga na strošek je bil znotraj šuma.**
  - Prvi zagon velikih nalog je bil z namigom 27% cenejši, ponovitev 17% dražja; oba skupaj 7% cenejša.
  - Ista postavitev se je med dvema zagonoma razlikovala za 25–40%.
- **Vnaprej dovoljen workflow ni bil nikoli zagnan.** Model je namesto tega zagnal enega podagenta. Zato privzeto ostane ponudba: model lahko predlaga workflow, oseba pa ga zažene.
- **Odgovori so se ujemali** v vsakem paru. Pravilnost v tem koraku ni bila ocenjevana.

**Kaj to pomeni.**
- Namig do podagentov res prenese model in effort, česar prej ni naredilo nič.
- Pri nalogah, ki stanejo v en poziv, stroška ni znižal. Manjši glavni kontekst se lahko izplača le v dolgi seji.
- To je vprašanje za preizkus A/B na realističnih nalogah (korak 4). Korak stiskanja (korak 2) je bil opuščen: pri tako redkem delegiranju bledečega namiga ni bilo mogoče izmeriti.

**Napake.**
- **Štetje stroškov.** Naš zaganjalnik preizkusov je najprej štel strošek vsakega nadaljevanega klica, kot je bil sporočen. Ta številka je tekoča vsota seje, zato je proračun izgledal porabljen pri $4 in se je zaganjalnik predčasno ustavil. Ena postavitev je pognala le dva od svojih šestih majhnih pozivov. Popravljeno: vsak klic zdaj šteje razliko.
- **Prehiter sklep.** 27% prvega zagona smo prebrali kot trend; ponovitev je pokazala, da je šum.

### Kaj je pokazala lestvica

**Kako je tekla.**
- V isti kopiji peskovnika vsako vprašanje v sveži brezglavi seji z orodji samo za branje, na danem modelu in effortu (`--model`, `--effort`). Modeli: Claude Haiku 5.5 (mali), Sonnet 5.5 (srednji) in Opus 5.5 (veliki).
- 20 iskalnih vprašanj o tem repozitoriju (kje je funkcija, kakšna je vrednost, kaj vsebuje seznam), vsako s ključem odgovora, preverjenim glede na kodo.
- 10 preprostih nalog glavnega pogovora (vrednost funkcije za vhod, povzetek datoteke, majhen regularni izraz ali funkcija).
- Vsako vprašanje dvakrat pri vsaki nastavitvi; odgovori ocenjeni slepo, vsi odgovori na vprašanje premešani skupaj.
- **360 zagonov in 32 ocenjevanj, okoli $12.40.**

| Iskalna vprašanja | Ocena | Strošek na zagon | Čas |
|---|---|---|---|
| Mali model, nizek effort | 0.90 | $0.002 | 6 s |
| **Mali model, srednji effort** | **0.95** | **$0.002** | 6 s |
| Srednji model, nizek effort | 0.95 | $0.024 | 6 s |
| Srednji model, srednji effort | 0.95 | $0.015 | 6 s |
| Veliki model, nizek effort | 1.00 | $0.051 | 8 s |
| Veliki model, srednji effort | 1.00 | $0.043 | 10 s |
| Veliki model, zelo visok effort (izhodišče) | 1.00 | $0.053 | 12 s |

Pri preprostih nalogah glavnega pogovora je veliki model dosegel 1.00 pri nizkem, srednjem in visokem effortu ter 0.95 pri zelo visokem, kjer je naredil eno pravo napako. Srednji je bil najcenejši, 27% pod zelo visokim.

**Kaj smo ugotovili.**
- **Naša meja je najcenejša nastavitev znotraj 0.05 izhodišča.** Pri iskanju je to mali model pri srednjem effortu: 97% cenejši in dvakrat hitrejši.
- **Kadar je bil mali model v zmoti, se je motil samozavestno.** Na posredno vprašanje (kje plošča požene ukaz, kot da bi bil vtipkan) je dvakrat odgovoril, da tega nikoli ne naredi. Zgrešitve srednjega modela so bile vrzeli, ne napake: manjkajoča funkcija, napačno število. Kjer samozavestna napaka stane veliko, je srednji model varnejša izbira, še vedno 55–73% cenejši.
- **Effort pri iskanju ni naredil razlike velikemu modelu.** Nizek in srednji sta bila enako natančna kot zelo visok, z manj krogi in manj časa. Razlike v stroških med njimi (4–18%) so znotraj šuma: katera nastavitev teče prva, plača pisanje predpomnilnika poizvedb.
- **Pri preprostih nalogah glavnega pogovora zelo visok effort ni pomagal.**

**Kaj to pomeni.** Cenejši model za iskalne podagente in nižji effort sta pri teh vprašanjih ohranila kakovost. To je argument za naslednji korak, preizkus A/B na realističnih nalogah. Če bo tudi to držalo, bi nastavitev usmerjanja moda izhajala iz teh nastavitev. Bila bi privzeto izklopljena, kot vse tu. Preizkus A/B ni našel prihranka: model skoraj nikoli ni delegiral ([Kaj je pokazal preizkus A/B](#kaj-je-pokazal-preizkus-ab)).

**Napake.**
- **Dva ključa odgovorov sta bila preostra.** Kaznovala sta temeljitejše odgovore: eden je imenoval drugo funkcijo, ki upravičeno sodeluje pri odločitvi, drugi je navedel tudi privzeto vrednost, ohranjeno v kodi. Pri prvem ocenjevanju je to postavilo izhodišče na 0.93, pod srednji model. Oba ključa smo znova preverili glede na kodo, ju popravili (stara sta ohranjena) in ti dve vprašanji ponovno ocenili za okoli $0.20. Ključ ne bi smel izključevati drugega pravilnega odgovora; „narobe, če“ naj imenuje le pravo napako.

**Omejitve.** En majhen repozitorij, kratka vprašanja, dva zagona na nastavitev. Stroška zagona podagenta v teh številkah ni; izmeril ga je preizkus nosilca.

### Kaj je pokazal preizkus A/B

**Kako je tekel.**
- Vsaka seja v sveži kopiji tega repozitorija z njegovo bazo znanja, brez oddaljenega in brez strežnikov MCP, prek `claude -p`, na velikem modelu pri zelo visokem effortu: pri nastavitvi, ki naj bi jo to delo pocenilo. Orodja: branje, pisanje, lupina za teste in podagenti; brez workflowov.
- Tri različice:
  - **brez namiga in brez usmerjanja** (izhodišče);
  - **namig pri vsakem pozivu, ki ga je vtipkala oseba,** z nastavitvami lestvice: iskanje in branje na malem modelu pri srednjem effortu; presojanje ali branje kode, kjer samozavestna napaka stane veliko, na srednjem modelu pri srednjem effortu; naloga, ki se ne razdeli, ostane v glavnem pogovoru;
  - **usmerjanje s strani moda, brez namiga:** če model sam zažene podagenta, mu preizkusni mod nastavi model in effort po njegovi vrsti (iskalni agenti: mali model, agenti za splošno rabo: srednji model, oboje pri srednjem effortu); drugi agenti ju podedujejo.
- 10 nalog, vsaka seja z dvema ali tremi pozivi, oblikovanih po resničnih zahtevah tega repozitorija:
  - 5, ki se dobro razdelijo, pregledi po kodi: kje mod zažene ukaz ali proces in kaj se zgodi, ko kateri spodleti; pravila 24 jezikov; kaj pišejo orodja baze znanja; kaj pokrivajo testi; barve in gibanje. Njihovi odgovori so bili ocenjeni slepo glede na ključe odgovorov.
  - 5, ki spremenijo eno stvar: premakni razdelek README, spremeni angleško oznako, interval časovnika, dodaj test, spremeni madžarsko oznako. Po vsaki seji je skript preveril spremembo, preverjanje tipov in vse teste.
- Vsaka naloga dvakrat v vsaki različici: **60 sej.** Različice so se izmenjevale, zato predpomnilnik poizvedb ni dajal prednosti nobeni. Vseh šest odgovorov na vprašanje je bilo ocenjenih skupaj, premešanih in označenih s črko: 17 vprašanj je imelo ključ.
- **$44.88 za seje in okoli $2.67 za ocenjevanje, skupaj okoli $47.60,** pod trdo zgornjo mejo $80.

| Različica | Strošek | Na sejo | Glede na izhodišče | Cenejše naloge | Ocena | Podagenti | Glavni kontekst na vrhuncu |
|---|---|---|---|---|---|---|---|
| Brez namiga, brez usmerjanja | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Namig pri vsakem pozivu | $15.14 | $0.76 | 4% dražje | 5 od 10 | 0.97 | 1 | 59k |
| Usmerjanje s strani moda | $15.20 | $0.76 | 5% dražje | 4 od 10 | 0.97 | 0 | 59k |

Ocena združuje slepe ocene in strojna preverjanja; 1.00 pomeni, da je vse pravilno.

**Kaj smo ugotovili.**
- **Model je delegiral enkrat v 60 sejah.** Z namigom je pri tretjem pozivu pregleda barv in gibanja zagnal enega podagenta na srednjem modelu pri srednjem effortu, kot je rekel namig, za $0.18. Brez namiga ni delegiral nikoli, zato usmerjanje ni imelo česa usmerjati.
- **Nobena različica ni bila cenejša.** Obe sta stali 4–5% več od izhodišča in vsaka je bila cenejša le pri 4 ali 5 od 10 nalog. Od naloge do naloge se je razlika gibala od 23% ceneje do 33% dražje, v obe smeri pri obeh različicah. To je razpon med dvema zagonoma, ki ga je videl preizkus nosilca (25–40%), ne učinek različice.
- **Kakovost je zdržala.** Vsako strojno preverjanje je uspelo v vseh 60 sejah. Slepe ocene so se med različicami razlikovale za enega ali dva nepopolna odgovora, kar je znotraj lastne nedoslednosti ocenjevalca (glej Napake).
- **Glavni kontekst je ostal majhen,** 58–59k žetonov na vrhuncu v vsaki različici. Ali delegiranje ohranja kontekst dolge seje manjši, ni bilo mogoče videti: ni bilo ne velikega konteksta ne delegiranja.

**Kaj to pomeni.**
- Po našem pravilu ustavitve (vsaj 10% ceneje skupaj in pri vsaj 6 od 10 nalog, ocena največ 0.05 nižja, nobeno strojno preverjanje ne spodleti) ne zmaga ne namig ne usmerjanje. **Nič ni zgrajeno,** korak 5, pravo delo z vklopljeno nastavitvijo, pa ne teče: ni nastavitve, ki bi jo lahko vklopili.
- Pri tej vrsti dela se je veliki model odločil delo opraviti v lastnem kontekstu, in odgovori kažejo, da je imel prav. Prihranek z delegiranjem potrebuje delegiranje, kratek namig pa ga ni sprožil.
- Ugotovitev lestvice velja za vsakogar, ki delegira namerno: iskalni podagenti na malem modelu pri srednjem effortu so odgovarjali skoraj enako dobro za delček stroška.

**Napake.**
- **Oblika ocenjevalca.** Štirje od 17 klicev ocenjevanja niso dali uporabne ocene: ocenjevalec je odgovoril z navadnim besedilom namesto zahtevane strukture in odgovore označil z „Answer A“ namesto „A“. Naš zaganjalnik ni prebral ne enega ne drugega, zato je prvo poročilo temeljilo na 13 vprašanjih. Zaganjalnik zdaj sprejme oboje, štiri pa smo ponovno ocenili; zapravljeni klici so stali okoli $1.
- **Doslednost ocenjevalca.** Dva odgovora na isto vprašanje, eden iz izhodišča in eden z namigom, sta naredila isti spodrsljaj: rekla sta, da v `.gitignore` ne piše nič, čeprav postavitev baze znanja vanj doda vrstico. Končno ocenjevanje je enega označilo kot nepopolnega, drugega pa sprejelo; prejšnji poskus, ki smo ga zavrgli, je enega od njiju ocenil kot napačnega. Razlika enega ali dveh odgovorov med različicami je znotraj tega šuma.
- **Delitev med glavnim pogovorom in podagenti.** Poskusni zagon je pokazal, da podagent, ki dela v ospredju, ne zapiše vedno svojih sporočil v dnevnik seje, zato lahko sam dnevnik podceni podagente. Skupni strošek je bil pravilen. Zaganjalnik zdaj hrani tudi strošek po modelih, ki ga Claude Code sporoči na koncu.

**Omejitve.** En repozitorij, deset nalog, dva zagona vsaka, en model pri enem effortu. Seje z dvema ali tremi pozivi niso dolge; dolga seja ali večje naloge morda delegirajo pogosteje (pri preizkusu nosilca so velike naloge delegirale 2-krat od 6). Namig je šel z vsakim pozivom; namiga enkrat na sejo nismo preizkusili, saj že ta skoraj ni prinesel delegiranja.
