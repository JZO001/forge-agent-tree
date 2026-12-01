# Tokenidieetti

> **Uutta versiossa 0.2.0.** Paneelin sivu, joka mittaa, mitä projektin jokainen pyyntö kantaa käyttämättä sitä, tarjoutuu jättämään pois työkalut, joita projekti ei koskaan käytä, ja merkitsee agentin, joka törmää yhä uudelleen samaan virheeseen. Se lukee vain koneellasi olevia tiedostoja, ei kutsu mallia eikä kuluta tokeneita. Se muuttaa jotakin vain, kun painat sen sivulla painiketta. Osat, joita ei ole vielä rakennettu, luetellaan kohdassa [Mitä se ei vielä tee](#mitä-se-ei-vielä-tee).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokenidieetti, 1 minuutti 34 sekuntia"></a><br>Video, kesto 1:34, englanninkielinen selostus.</p>

Jokainen Claude Coden lähettämä pyyntö kantaa muutakin kuin keskustelusi: työkalujensa kuvaukset, listan työkaluista, jotka voi ladata tarvittaessa, MCP-palvelimien ohjeet, skillien listan. Suurin osa on mukana siltä varalta, että sitä tarvitaan. Tietyssä projektissa suurinta osaa ei koskaan tarvita.

Tokenidieetti katsoo, mitä projektin istunnot todella käyttivät, vertaa sitä siihen, mitä jokainen pyyntö kantaa, ja näyttää erotuksen: tokeneina pyyntöä kohden ja viikon kustannuksena. Missä näyttö on vahva, se tarjoutuu jättämään työkalun tai MCP-palvelimen pois kyseisen projektin istunnoista.

Miten mittasimme sen ja mitä muita tapoja säästää tokeneita kokeilimme, kerrotaan sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tokenidieetti).

## Sisällys

- [Minne tokenit menevät](#minne-tokenit-menevät)
- [Aloitus](#aloitus)
- [Työkalut](#työkalut)
  - [Mittaus](#mittaus)
  - [Milloin työkalua ehdotetaan](#milloin-työkalua-ehdotetaan)
  - [Jätä pois, pidä, palauta](#jätä-pois-pidä-palauta)
  - [Jos pois jätettyä työkalua tarvitaankin](#jos-pois-jätettyä-työkalua-tarvitaankin)
- [Silmukkamerkki](#silmukkamerkki)
- [Asetukset](#asetukset)
- [Hyödyt ja haitat](#hyödyt-ja-haitat)
- [Paneelin sivu](#paneelin-sivu)
- [Sääntöjen näyttö](#sääntöjen-näyttö)
- [Turvallisuus](#turvallisuus)
- [Kustannukset ja data](#kustannukset-ja-data)
- [Esimerkki](#esimerkki)
- [Mitä se ei vielä tee](#mitä-se-ei-vielä-tee)

## Minne tokenit menevät

- **Jokainen pyyntö kantaa istunnon työkalut.** Sisäisen työkalun kuvauksen tai, tarvittaessa ladattavan työkalun kohdalla, rivin tällaisten työkalujen listassa; samoin jokaisen MCP-palvelimen työkalut; MCP-palvelimien ohjeet; skillien listan; omien agenttien kuvaukset.
- **Kehotteen välimuisti tekee tästä edullista, ei ilmaista.** Istunnon ensimmäisen pyynnön jälkeen nämä osat luetaan välimuistista murto-osalla syöttöhinnasta. Niistä maksetaan silti joka pyynnöllä, ja ne kirjoitetaan välimuistiin uudelleen aina, kun istunto tai agentti käynnistyy tai välimuisti vanhenee. Jokainen aliagentti kantaa oman kopionsa.
- **Paneeli ei koskaan koske käynnissä olevan keskustelun työkaluihin.** Työkalujen muuttaminen kesken keskustelun rikkoisi sen välimuistin, mikä maksaa enemmän kuin säästää. Pois jätetty työkalu poistuu seuraavasta istunnosta tai keskustelun seuraavasta tiivistyksestä alkaen, jolloin välimuisti rakennetaan joka tapauksessa uudelleen.
- **Toinen, pienempi lähde on jumittunut kierros:** agentti, joka ajaa yhä uudelleen samaa epäonnistuvaa komentoa. Paneeli merkitsee sen, jotta voit puuttua asiaan. Se ei tee asialle mitään itse.

## Aloitus

1. Avaa paneelin optimointisivu näppäimellä `t`. Sen **Tokenidieetti**-rivi näyttää käyttämättömän osan, esimerkiksi `~2.4k/pyyntö käyttämättä ▸`.
2. Avaa sen sivu painamalla riviä. Se mittaa uudelleen avautuessaan; ensimmäinen mittaus kestää muutaman sekunnin.
3. Siinä kaikki. Sivu mittaa kerran päivässä itsestään, hieman vuorovaikutteisen käynnistyksen jälkeen, ja kertoo, kun jokin on katsomisen arvoinen: keltainen `▲ 2 uutta` rivillä ja `▲` `t`:n vieressä puussa.

Uusi projekti näyttää `vielä liian vähän istuntoja: 1/3`, kunnes kolme vuorovaikutteista istuntoa on tallennettu, eikä se ehdota mitään, ennen kuin alla oleva näyttö on koossa.

## Työkalut

### Mittaus

- **Mitä istunto lataa** tulee Claude Codelta itseltään: istunnon työkalulista ja sen kontekstijaottelu, molemmat luetaan paikallisesti, ilman pyyntöä API:lle.
- **Mitä projekti käytti** tulee Claude Coden omista tämän projektin tallenteista tällä koneella: mitkä työkalut ajettiin, pääkeskustelussa ja jokaisessa aliagentissa, mitkä skillit käynnistettiin, mitkä agenttityypit.
- **Käyttämätöntä** on se, minkä istunto lataa ja mitä yksikään uusimmista 30 vuorovaikutteisesta istunnosta ei käyttänyt. Sivu näyttää sen ryhmittäin, työkalut ja MCP-palvelimet yksitellen, raskaimmat ensin:
  - **sisäiset työkalut** ja **MCP-palvelimet** (palvelin lasketaan vain, jos yhtäkään sen työkalua ei ajettu): nämä voi jättää pois;
  - **MCP-ohjeet**, **skillit** ja **agenttityypit**: toistaiseksi vain mitattu.
- **Viikon kustannus** on käyttämätön osa kerrottuna pääkeskustelun viimeisen seitsemän päivän pyynnöillä, välimuistin lukuhinnalla, plus yksi välimuistin kirjoitus istuntoa kohden. Se laskee vain pääkeskustelun, joten se on alaraja, ja sivu sanoo sen (`≥ $1.20 viikossa · arvio`).
- Koko, jota Claude Code ei erittele, arvioidaan työkalun nimestä ja merkitään `~`.

### Milloin työkalua ehdotetaan

Työkalua ehdotetaan jätettäväksi pois vain vahvan näytön perusteella:

- **sen viimeisimmästä käytöstä lähtien vähintään 10 vuorovaikutteista istuntoa vähintään 14 päivän aikana** meni ilman sitä;
- harvinainen mutta kallis puuttua oleva työkalu vaatii kolminkertaisen määrän (`NotebookEdit`: 30 istuntoa 42 päivän aikana);
- MCP-palvelinta ehdotetaan kokonaisena, ja vain jos yhtäkään sen työkalua ei ajettu.

Sivu pitää 60 päivän ajan pientä kirjaa jokaisesta lukemastaan istunnosta ja kunkin työkalun viimeisestä käyttöpäivästä. Näyttö voi siis ulottua useammalle päivälle kuin ne 30 istuntoa, joita se mittaa, eikä mitään tallennetta lueta kahdesti. Tuoreessa asennuksessa ensimmäinen ehdotus tulee, kun 14 päivän historia on kertynyt.

**Ei koskaan ehdoteta**, näytöstä riippumatta: työpinta (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), omat työkalusi (`AskUserQuestion`, suunnittelutila, tehtävälista, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) ja verkko (`WebFetch`, `WebSearch`). Näistä puuttuva työkalu tekisi istunnosta heti huonomman.

### Jätä pois, pidä, palauta

Jokaisen ehdotuksen alla:

- **`► jätä pois`** ottaa työkalun, tai MCP-palvelimen jokaisen työkalun, pois tämän projektin istunnoista. Se säilytetään projektille paneelin omassa varastossa; tiedostoa ei kirjoiteta, gitissä ei muutu mikään.
- **`✕ pidä`** pitää sen, eikä sivu koskaan ehdota sitä enää. Sen `► jätä pois` jää paikalleen, jos muutat mielesi.
- **`► jätä kaikki pois`**, ryhmän nimen vieressä, jättää kaikki ryhmän ehdotukset pois kerralla.

Pois jätetyt näkyvät kohdassa **Pois jätetyt**, säästön kanssa pyyntöä kohden, ja kunkin alla on **`↺ palauta`**; kohdan nimen vieressä oleva **`↺ palauta kaikki`** tuo ne kaikki takaisin. Palautettu työkalu palaa ja pidetään siitä lähtien.

**Milloin se tulee voimaan:** istunnon työkalulista muuttuu heti, sivun kytkin myös. Käynnissä oleva keskustelu pitää jo ilmoittamansa työkalut seuraavaan tiivistykseen asti, jotta sen välimuisti säilyy; työkalu, jonka se vain listasi, poistuu listasta lyhyellä huomautuksella mallille. Uusi istunto käynnistyy ilman niitä.

### Jos pois jätettyä työkalua tarvitaankin

Istunto ei enää tarjoa sitä, ja sen kutsu hylätään perusteluineen. Avaa sivu ja paina `↺ palauta`: seuraavassa istunnossa se on taas käytettävissä. Kun **Jätä työkaluja pois** tai koko Tokenidieetti kytketään pois, kaikki työkalut palaavat kerralla. Samoin käy, jos modi kytketään pois tai poistetaan: mitä se jätti pois, on voimassa vain sen ollessa käynnissä.

## Silmukkamerkki

- **Mitä se laskee:** kunkin agentin viimeiset 40 työkalukutsua, myös pääkeskustelun. Virhe on kutsu, joka päättyi virheeseen, tunnistettuna sen ensimmäisen kertovan rivin perusteella, polut, numerot ja osoitteet peitettynä, jotta sama virhe tunnistetaan.
- **Mikä ei ole virhe:** hylkäämäsi lupa, keskeytys (Esc) ja haku, joka ei löytänyt mitään (`grep`, `rg`, `findstr`, `diff`, `test` ilman tulostetta).
- **`↻3`**, keltainen, agentin nimen vieressä: sama virhe palasi kolme kertaa sen viimeisissä kutsuissa. Nimen alla oleva rivi sanoo sen sanoin: `sama virhe 3×`.
- **`näyttää jumittuneen`**: tiukempi tulkinta, kun ikkuna on pitkä, monta tiedostoa muokataan yhä uudelleen, virheitä on usein ja hyvä osa niistä toistuu.
- Pääkeskustelun merkki alkaa alusta seuraavasta kehotteestasi.
- **Se vain seuraa.** Se ei koskaan pysäytä kierrosta tai agenttia eikä lähetä viestiä. Se on merkki sinulle: katso agentin tallennetta ja puutu asiaan.

## Asetukset

Kaikki kolme ovat oletuksena päällä, ja kaikki kolme ovat Tokenidieetti-sivun yläosassa sekä `/config`-komennossa.

| Asetus | Oletus | Mitä se tekee |
|---|---|---|
| Tokenidieetti (`tokenDiet`) | päällä | Koko sivu: mittaus, ehdotukset, silmukkamerkki. Pois: mitään ei lueta eikä mitata. |
| Silmukkamerkki (`dietLoops`) | päällä | `↻` agentin vieressä. |
| Jätä työkaluja pois (`dietTools`) | päällä | Ehdotukset painikkeineen ja pois jätetyt. Pois: mitään ei ehdoteta eikä jätetä pois, ja pois jätetyt palaavat. |

- **Kytke silmukkamerkki pois**, kun työsi toistaa epäonnistuvaa komentoa tarkoituksella, esimerkiksi pitkässä virheenetsinnässä, joka ajaa yhä uudelleen samaa testiä.
- **Kytke Jätä työkaluja pois pois**, kun organisaatiosi hallitsee istunnon työkaluja tai kun et halua muuttaa niitä lainkaan. Mittaus säilyy.
- **Kytke Tokenidieetti pois**, kun et halua paneelin lukevan tallenteitasi lainkaan.

## Hyödyt ja haitat

| Mitä saat | Mitä se voi maksaa |
|---|---|
| Vähemmän tokeneita jokaisessa pyynnössä ja jokaisessa aliagentissa työkaluista, joita projekti ei koskaan käytä | Pois jätetty työkalu, jota myöhempi tehtävä olisi käyttänyt: istunto hylkää sen kutsun, kunnes palautat sen |
| Luku sille, mitä istunto kantaa, ryhmittäin, omasta työstäsi | Tallenteet luetaan koneellasi (nimet ja määrät säilytetään, ei koskaan työn tekstiä) |
| Merkki, kun agentti törmää yhä uudelleen samaan seinään | Merkki, kun toistat virheen tarkoituksella (kytke se pois) |
| Ei mallikutsua, ei tokeneita, mikään ei muutu ilman painallusta | Ensimmäinen ehdotus vasta kahden viikon historian jälkeen |

## Paneelin sivu

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokenidieetti Forge HUDissa: neljä uutta ehdotusta optimointisivulla, sitten sen sivu; palvelin ja työkalu jätetään pois, ja työkalu palautetaan"></p>

- **Optimointisivun rivi:** `Tokenidieetti   ~2.4k/pyyntö käyttämättä ▸`; mittauksen aikana pyörivä merkki; `▲ 2 uutta` keltaisena ehdotuksille, joita et ole vielä nähnyt, ja sen `▸` sykkii, kun mikään muu sivulla ei sykki.
- **Tokenidieetti-sivu**, ylhäältä alkaen:
  - kolme kytkintä, kullakin rivi itsestään;
  - **Työkalut:** `Käyttämättä täällä` tokeneina pyyntöä kohden, viikon arvio, ryhmät työkaluineen ja palvelimineen yksitellen, kukin ehdotus `► jätä pois   ✕ pidä`, pidetty `pidetty`, ja `► jätä kaikki pois` ehdotuksia sisältävän ryhmän vieressä;
  - **Pois jätetyt**, sen vieressä `↺ palauta kaikki` ja kunkin alla `↺ palauta`;
  - **Mitattu:** istunnot ja päivät, joihin se perustuu, ja milloin se mittasi;
  - huomautus.
- **Puussa:** `↻n` agentin vieressä ja `▲` `t`:n vieressä, kun uudet ehdotukset odottavat.
- **`h` sivulla** avaa sen ohjeen, joka selittää jokaisen rivin, merkin ja painikkeen.

## Sääntöjen näyttö

Tietämyskannan oppiminen voi nyt antaa komentoa tai ympäristöä koskevalle säännölle **tunnistimen**, ja tietämyskannan tarkistus laskee, kuinka usein tällaiset säännöt tulivat esiin, pitivät tai kiistettiin istunnoissasi. Sääntö, jonka istunnot viime aikoina kiistivät, merkitään `▲`:lla tietämyskannan sivulla. Tämä kuuluu tietämyskannan työkaluihin: katso [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md#sääntöjen-näyttö).

## Turvallisuus

Mitä Tokenidieetti ei koskaan tee:

- **kutsu mallia** tai kuluta tokenia;
- **muuta mitään ilman painallusta:** se ei koskaan jätä työkalua pois itsestään;
- **koske käynnissä olevan keskustelun työkaluihin**, mikä rikkoisi sen välimuistin;
- **kirjoita tiedostoa työkaluille**, tai koske omiin lupasääntöihisi tai gitiin;
- **pysäytä kierrosta tai agenttia**, tai lähetä sille viestiä;
- **jätä pois työpintaa, omia työkalujasi tai verkkoa.**

## Kustannukset ja data

- **Se on ilmainen.** Se ei kutsu mallia.
- **Mitä se lukee:** Claude Coden tallenteet projektista, jossa olet, hakemistossa `~/.claude/projects/` (tai `CLAUDE_CONFIG_DIR`), vain kunkin uusi osa edellisen lukukerran jälkeen; istunnon työkalulista ja kontekstijaottelu, molemmat paikallisia.
- **Mitä se säilyttää** paneelin omassa varastossa tällä koneella (`~/.claude/plugins/store/`): uusimmista 30 istunnosta kustakin sen käyttämien työkalujen, skillien ja agenttityyppien nimet sekä pyyntöjen määrä päivässä; viimeisen 60 päivän kirjanpito (kunkin istunnon päivä, kunkin työkalun viimeinen käyttöpäivä); viimeisin mittaus; mitä jätit pois, pidit ja näit. Ei koskaan työsi tekstiä.
- **Mikään ei lähde koneeltasi.**
- **Poistaminen:** kytke Tokenidieetti pois; mitä se säilyttää, poistuu modin varaston mukana.

## Esimerkki

Koneella, jolla se rakennettiin, yksi projekti mittasi ensimmäisellä live-ajollaan:

- käyttämättä, pyyntöä kohden: **~15.6k tokenia**: 21 sisäistä työkalua (~3.6k), 15 MCP-palvelinta (~2.1k), 5 MCP-palvelimen ohjeet (~2.2k), 46 skilliä (~7.7k);
- viikon kustannus pelkän pääkeskustelun osalta, välimuistin lukuhinnalla: **vähintään $13**;
- mittaus luki 362 MB tallenteita noin kahdessa sekunnissa.

Nämä ovat yhden koneen lukuja esimerkkinä: omasi riippuvat asentamistasi työkaluista, MCP-palvelimista ja skilleistä sekä työtavoistasi. Tokenidieetin taustalla olevat mittaukset ovat sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tokenidieetti).

## Mitä se ei vielä tee

- **Skillien, MCP-ohjeiden tai agenttityyppien pois jättäminen:** vain mitattu.
- **Ääni tai ilmoitus silmukkamerkille**, ja valmis viesti jumittuneelle agentille: omien istuntojemme toisto löysi liian vähän jumittuneita kierroksia niiden perustelemiseksi, joten rakennettiin vain merkki.
- **Virheistä opitut ympäristötiedot** (esimerkiksi puuttuva ohjelma ja toimiva muoto): suunniteltu, mutta liian harvinaisia omissa istunnoissamme rakennettavaksi toistaiseksi.
- **Automaattinen tila**, joka jättää työkalun pois ilman painallusta: ei suunnitteilla.
