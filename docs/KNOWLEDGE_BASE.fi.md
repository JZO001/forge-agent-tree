# Tietämyskanta

> **Uutta versiossa 0.2.0.** Neljä skilliä ja paneelin sivu asettavat, tarkistavat, kasvattavat ja optimoivat ohjeet, jotka Claude Code lataa projektin jokaiseen istuntoon. Ne ajetaan vain, kun käynnistät ne tai kytket päälle jommankumman kahdesta asetuksesta, jotka ovat oletuksena pois päältä. Osat, joita ei ole vielä rakennettu, luetellaan kohdassa [Mitä se ei vielä tee](#mitä-se-ei-vielä-tee).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: tietämyskanta, 1 minuutti 19 sekuntia"></a><br>Video, kesto 1:19, englanninkielinen selostus.</p>

Claude Code lataa projektin ohjetiedoston jokaiseen istuntoon. Se on `CLAUDE.md` sekä jokainen tiedosto, jonka se tuo. Jokainen yleiskäyttöinen aliagentti ja jokainen workflow-agentti lataa sen uudelleen. Tällainen tiedosto kasvaa helposti, kunnes suurin osa siitä koskee muita tehtäviä kuin sitä, joka on käsillä.

Tietämyskanta pitää sen pienenä. Siinä on kaksi osaa:
- **ydin**, jota jokainen tehtävä tarvitsee;
- **aihetiedostot**, jotka tehtävä lukee vain tarvitessaan niitä.

Ytimessä on **kartta**, joka nimeää tehtävät, joiden on luettava kukin aihetiedosto.

Sen taustalla oleva menetelmä, mittaukset ja niiden kustannukset ovat sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tietämyskannan-optimointi).

## Sisällys

- [Rakenne](#rakenne)
- [Miksi ydin pidetään pienenä](#miksi-ydin-pidetään-pienenä)
- [Aloitus](#aloitus)
- [Skillit](#skillit)
  - [forge-kb-init: aseta se](#forge-kb-init-aseta-se)
  - [forge-kb-check: onko se kunnossa?](#forge-kb-check-onko-se-kunnossa)
  - [forge-kb-learn: pidä se kasvamassa](#forge-kb-learn-pidä-se-kasvamassa)
  - [forge-kb-optimize: jaa osiin, missä se kannattaa, siivoa](#forge-kb-optimize-jaa-osiin-missä-se-kannattaa-siivoa)
- [Sääntöjen näyttö](#sääntöjen-näyttö)
- [Käytännön kaksi asetusta](#käytännön-kaksi-asetusta)
- [Paneelin sivu](#paneelin-sivu)
- [Turvallisuus](#turvallisuus)
- [Vaatimukset](#vaatimukset)
- [Kustannukset ja data](#kustannukset-ja-data)
- [Mitä se ei vielä tee](#mitä-se-ei-vielä-tee)

## Rakenne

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

- **Ydin on `AGENTS.md`**, ja `CLAUDE.md` vain tuo sen, koska muutkin koodaustyökalut lukevat `AGENTS.md`:n.
- **Kartta on se, mikä saa tämän toimimaan.** Jokainen rivi nimeää aihetiedoston ja tehtävät, joiden on luettava se ensin, esimerkiksi "maksuvirtaan tai hyvitykseen koskeminen". Nimeä tehtävät ja aihe, ei vain tiedostoja: testeissämme laukaisin, joka nimesi vain tiedostoja, ei lauennut tehtävälle, joka koski sen aihetta.
- **"Always"** sisältää muutaman yhden rivin säännön, jota jokaisen tehtävän on noudatettava, kukin viitaten tiedostoon, jossa tiedot ovat. Sääntö, jonka rikkominen on kallista ja joka leikkaa aiheiden läpi, kuuluu tänne. Tällainen rivi toimi silloinkin, kun aihetiedostoa ei avattu.
- **Jaa se.** Tee commit tiedostoista `CLAUDE.md`, `AGENTS.md` ja `AI/`, jotta jokainen projektissa työskentelevä saa samat ohjeet. Vain `AI/.kb/` jää versionhallinnan ulkopuolelle. Tämän init asettaa, ellet pyydä muuta.

## Miksi ydin pidetään pienenä

- **Ytimen jokaisesta rivistä maksetaan yhä uudelleen.**
  - Kun istunto tai agentti käynnistyy tai kehotteen välimuisti on vanhentunut, ydin kirjoitetaan välimuistiin. Claude Code käyttää tunnin välimuistin elinikää, ja sen kirjoittaminen maksaa kaksinkertaisen syöttöhinnan.
  - Jokaisella muulla pyynnöllä ydin luetaan välimuistista pienellä murto-osalla syöttöhinnasta.
- **Hyöty on suurin siellä, missä monta kontekstia käynnistyy kylmänä:** aliagentit, workflow-agentit, päättömät ajot, vanhentunut välimuisti. Pitkässä keskustelussa ydin luetaan välimuistista, mikä on halpaa, joten säästö siellä on pieni. Jokainen istunto saa silti lisää tilaa kontekstiinsa.
- **Myös aihetiedostojen lukeminen maksaa.** Aihetiedosto, jonka tehtävä lukee, pysyy sen kontekstissa, ja lukeminen voi vaatia lisäkierroksia. Jako kannattaa vain, kun laukaisimet ovat tarkkoja. Jos jokainen tehtävä lukee jokaisen aihetiedoston, mitään ei säästy.
- **Ei lupauksia.**
  - Emme lupaa parempia vastauksia.
  - Tilauksella emme voi sanoa, kuinka paljon hitaammin käyttörajat kuluvat.

## Aloitus

1. **Asenna modi** (katso [README](README.fi.md#asennus)). Skillit tulevat sen mukana.
2. **Avaa sivu.** Avaa projektin kansiossa paneeli ja paina `t` (optimointisivu). Kunnes tietämyskanta on asetettu, sen rivi sanoo `ei asetettu · ← aloita tästä ▸`. Paina sitä.
   - Tai kirjoita `/forge-agent-tree:forge-kb-init`: Claude Code listaa skillit liitännäisen nimen alla.
3. **Seuraa `Aloitus`-lohkoa.** Se numeroi vaiheet ja merkitsee otettavan: vaihe sykkii, ja sen vieressä oleva vihje sanoo sen (`← aloita tästä`). Tarkistus, Oppiminen ja Optimointi aukeavat, kun Init on kirjoittanut kehyksen: ytimen käytäntöineen. Myös ydin ilman oppimissääntöä kelpaa; sivu kertoo silloin, että Claude oppii vain pyydettäessä.
4. **Paina `► Init`.**
   - Se kartoittaa projektin ja esittää muutaman kysymyksen yhdessä viestissä. Jokaisen kysymyksen voi ohittaa, ja "oletukset" on myös vastaus.
   - Sitten se ehdottaa tiedostot: niiden puun, kunkin tiedoston tarkoituksen ja laukaisimen sekä ytimen luonnoksen. Mitään se ei vielä kirjoita.
5. **Hyväksy se.** Lue ehdotus ja paina sitten `► kirjoita` (se sykkii, `← kun Claude on ehdottanut`) tai aja skilli uudelleen argumentilla `write`.
   - `► kirjoita` ilmestyy heti, kun initin kierros päättyy, myös kysymysten jälkeen: sivu ei erota kysymyksiä ehdotuksesta. Paina sitä, kun Claude on ehdottanut tiedostot.
   - Jos `write` ei kirjoittanut mitään, `► kirjoita` palaa kerran siltä varalta, että Claude ehdottikin kirjoittamisen sijaan. Toinen `write`, joka ei kirjoita mitään, tarkoittaa, ettei kirjoitettavaa ollut, eikä painike enää palaa.
   - Miksi toinen painallus: skillin luvat kestävät vain sen kierroksen, jossa se käynnistettiin.
   - Pelkkä "kyllä" toimii myös, mutta silloin Claude Code kysyy sinulta luvan ennen jokaista kirjoitusta.
6. **Siitä lähtien** koko sivu näkyy:
   - `► nopea` sykkii vihjeellä `← seuraavaksi: ensimmäinen arvio` ensimmäiseen tarkistukseen asti. Se tarkistaa tietämyskannan ja antaa arvion;
   - oppiminen pitää sen ajan tasalla (katso [alla](#forge-kb-learn-pidä-se-kasvamassa)).

## Skillit

Jokainen skilli ajetaan istuntosi tavallisena kierroksena, sen mallilla, ikään kuin olisit kirjoittanut sen. Paneelin painikkeet kirjoittavat sen puolestasi. Kun Claude on kiireinen, Claude Code jonottaa ajon kierroksen loppuun asti.

### forge-kb-init: aseta se

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Tietämyskanta ei lisää koodin yhteenvetoa: koodi kuvaa itse itsensä, ja kopio ajautuu siitä erilleen. Init kirjoittaa kolme asiaa:
1. **Kehys:**
   - ydin karttoineen, säännöt sen ylläpitoon ja oppimissääntö;
   - `CLAUDE.md`, joka vain tuo ytimen;
   - käytäntö;
   - aihetiedostot projektin alueille.
2. **Se, minkä vain ihmiset tietävät:** mitä varten projekti on, päätökset ja niiden syyt sekä mitä ei saa tehdä. Se tulee vastauksistasi, ei koskaan arvailusta.
3. **Minimaalinen projektikartta:** vain se, minkä selvittäminen on hidasta. Se tarkoittaa, miten projekti rakennetaan, testataan ja ajetaan, sen aloituspisteet ja lyhyt taulukko ylimmistä kansioista.

**Vaiheet:**
1. **Kartoitus.** Se lukee sen, minkä Claude Code lataa, aihetiedostot, käytännön, muiden työkalujen ohjetiedostot, manifestit, CI:n, asiakirjat ja kansiot sekä historian koon ja iän.
2. **Haastattelu**, jokainen kysymys ohitettavissa:
   - mitä varten projekti on ja kenelle;
   - kieli, jolla sinulle puhutaan (oletuksena se, jolla kirjoitat), ja tietämyskannan kieli (oletuksena englanti);
   - tähänastiset päätökset, mitä ei saa tehdä ja mitä ei rakenneta;
   - työtapa;
   - käytännöt, joita koodi ei näytä;
   - pidetäänkö tietämyskanta versionhallinnan ulkopuolella (oletuksena ei);
   - oppimistila (oletuksena se kirjoittaa itse).
3. **Ehdotus**, ja pysäytys, kunnes hyväksyt sen.
4. **Kirjoitus**: ensin varmuuskopio, sitten tiedostot, sitten vartija (katso [Turvallisuus](#turvallisuus)).

**Projektissa, jossa on jo ohjeita:**
- **Se ei koskaan ylikirjoita.** Mitä se lisää, tulee olemassa olevan tekstin viereen, ja vartija tarkistaa, että jokainen siellä ollut rivi on yhä paikallaan. Rivi on voinut myös siirtyä toiseen tiedostoon.
- **Sisältöä sisältävän `CLAUDE.md`:n** teksti siirretään sanasta sanaan tiedostoon `AGENTS.md`, ja siitä tulee tuonti.
- **Olemassa oleva `AGENTS.md` tai käytäntö pysyy.** Vain kehyksen osat, joita niistä puuttuu, ehdotetaan, niiden omalla äänellä.
- **Muiden työkalujen ohjetiedostot** (Copilot, Cursor, Gemini) luetaan: niiden projektisäännöt ehdotetaan ytimeen lähteineen. Mitään niistä ei poisteta.
- **Se ei jaa eikä siivoa.** Se ehdottaa tarkistusta, joka kertoo, tarvitaanko kumpaakaan.

**Toisella kielellä** jokainen tiedosto kirjoitetaan sillä kielellä, yhtä poikkeusta lukuun ottamatta: käytännön kokorajojen rivi pysyy englanniksi, koska työkalut lukevat sen.

### forge-kb-check: onko se kunnossa?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Se tarkistaa ytimen ja aihetiedostot ja antaa arvion.

**Mitä se tarkistaa:**
- **Skripti laskee,** tarkasti ja ilmaiseksi:
  - koot suhteessa projektin kokorajoihin;
  - toistot sanasta sanaan;
  - kuolleet viittaukset tiedostoihin ja polkuihin, joita ei ole, sekä osioon pelkällä otsikollaan (`see "Sounds"`), kun osio on toisessa tiedostossa, kuten jako jättää ne;
  - onko `AI/.kb/` versionhallinnan ohittama;
  - mikä muuttui sen jälkeen, kun tietämyskanta kirjattiin, esimerkiksi ytimen loppuun lisätty uusi osio.
- **Malli arvioi:**
  - toistot toisin sanoin;
  - vanhentunut teksti;
  - ristiriidat;
  - mitkä ytimen osat kuuluvat vain yhdelle aiheelle: jaettavissa oleva osuus ytimestä.
- **`thorough`-argumentilla** se tarkistaa myös enintään 10 väitettä koodia vasten.

**Se vain lukee.** Se kirjoittaa raporttinsa eikä mitään muuta, hakemistoon `AI/.kb/`: `check-<time>.md` ja sen vieressä `.json` sekä `check-latest.json` paneelia varten.

**Arviot:**

| Arvio | Milloin | Mitä tehdä |
|---|---|---|
| ▲ **Jaa osiin** | Ydin ylittää kokorajansa, ja puolet siitä tai enemmän voitaisiin jakaa. Tämä arvio tulee ennen muita. | Aja [optimoija](#forge-kb-optimize-jaa-osiin-missä-se-kannattaa-siivoa): se arvioi ensin taseen ja siirtää tekstin sanasta sanaan vain siellä, missä se kannattaa. |
| ▲ **Jaa vielä pienemmiksi** | Sama, kun aihetiedostoja on jo olemassa. | Sama. |
| ✓ **Jätä ennalleen** | Ydin on kokorajansa sisällä, enintään 5 toisto- tai vanhentunutta löydöstä, eikä virhettä. | Ei mitään. Raportti listaa löydökset, jos haluat korjata ne. |
| ✓ **Jätä ennalleen, rajan yli** | Sama, mutta ydin ylittää rajansa. | Nosta ytimen kokoraja arvoon, jonka raportti ehdottaa: ytimen koko plus kymmenesosa, pyöristettynä ylöspäin 5 KB:iin. Käytä sivun riviä `Ytimen kokoraja` tai muokkaa käytännön riviä. |
| ▲ **Siisti käsin** | Yli 5 löydöstä tai virhe, mutta yhteensä enintään 10. | Korjaa listatut löydökset (kullakin on `file:line`) tai pyydä Claudea korjaamaan ne. |
| ▲ **Siisti** | Yli 10 yhteensä. | Aja optimoija argumentilla `tidy`: se ehdottaa muutoksen jokaiseen löytöön ja toteuttaa ne, jotka pidät. |

- **Virhe lasketaan koosta riippumatta:** kuollut viittaus, ristiriita tai väite, jonka koodi kumoaa.
- **Neljä viimeistä arviota pätevät,** kun ydin on kokorajansa sisällä tai sen yli niin, että alle puolet voitaisiin jakaa.
- **Kynnykset** (5, 10 ja puolet) ovat harkinta-arvoja. Ne asetettiin kourallisella projekteja, ja ne ovat samat jokaiselle projektille.

**Mitä se jättää arvion ulkopuolelle** (uutta versiossa 0.2.1):
- **Otsikoita ja jaetun tiedoston alkuriviä** ei lasketa toistoiksi: jako jättää siirretyn osion otsikon tarkoituksella vanhaan paikkaansa.
- **Tarkoituksella pidetty löydös:** löydös, jonka optimoijan siivous jätti ennalleen perusteluineen, kirjataan tiedostoon `AI/.kb/kept.json`. Raportti listaa sen kohdassa "Kept on purpose", ja arvio jättää sen huomiotta, kunnes sen teksti muuttuu. Näin arvio vakiintuu yhden siivouksen jälkeen.
- **Viittaus siirretyn osion vanhan paikan kautta** johtaa yhä perille, koska vanhaan paikkaan jätetty viittaus ohjaa eteenpäin. Raportti listaa sen siivousta varten, ja siivous voi ohjata sen uuteen tiedostoon.
- **Kokorajansa ylittävät aihetiedostot** listataan sen vaiheen kanssa, joka jakaa ne (optimoijan `plan`). Tiedosto, jonka suunnitelma piti kokonaisena, listataan erikseen perusteluineen.

**Arvioitu säästö.** Raportti arvioi myös, mitä jako olisi säästänyt. Se toistaa projektin kirjatun vuorovaikutteisen työn Claude Coden paikallisista tallenteista ikään kuin ytimen jaettavissa oleva osa olisi jo ollut aihetiedostoissa.
- Se on ennuste, ei mittaus, eikä arvio riipu siitä.
- Projekti, jolla ei ole historiaa, saa hyödyn tapahtumaa kohden (välimuistissa oleva pyyntö, kylmäkäynnistys, uusi agentti) ja esimerkkipäivän, siten merkittyinä.

**Aihetiedostojen lukemiset.** Kun aihetiedostoja on, raportti laskee samoista paikallisista tallenteista myös, kuinka moni uusimmista vuorovaikutteisista istunnoista (enintään 30) luki kunkin aihetiedoston. Tiedosto, jonka luki vähintään puolet, kun istuntoja on 10, nimetään: sen paikka voi olla ytimessä. Tämä on mittaus, se vain listataan, eikä arvio riipu siitä. Lasketaan vain pääsäikeen lukemiset, ei aliagentin.

**Kaksi tapaa laskea:**
- **`script`** (oletus): Node laskee. Se on tarkka ja kuluttaa vähemmän tokeneita.
- **`model`**: malli laskee itse, ilman Nodea. Se kuluttaa enemmän tokeneita ja on epätarkempi.
- Kun Nodea ei ole, skilli sanoo sen ja tarjoaa malli-tilaa. Se ei koskaan vaihda itsestään.

### forge-kb-learn: pidä se kasvamassa

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Kynnys.** Merkintä kirjataan vain, jos tuleva istunto ei voisi selvittää sitä koodista viidessä minuutissa ja se säästäisi sille tunteja. Esimerkkejä ovat mittaus, seinä, johon törmättiin, hylätty vaihtoehto (ja miksi) tai ansa. "Mitään säilyttämisen arvoista ei ole" on pätevä ja yleinen vastaus.

**Oppiminen tapahtuu kahdella tavalla:**
1. **Tehtävän lopussa, ytimen oppimissäännön mukaan**, jonka init kirjoittaa. Claude kysyy itseltään, opettiko tehtävä jotakin, mikä ylittää kynnyksen. Jos opetti, Claude kirjoittaa sen sinne, minne se kuuluu, todisteineen, kirjaa lokiin ja päättää vastauksensa yhteen riviin, joka kertoo, mitä se kirjoitti. Ehdottaa ensin -tilassa se listaa ehdokkaat. Jos mikään ei ylitä kynnystä, se ei sano mitään. Tämä ei vaadi erillistä ajoa.
2. **Skilli, tietoiseen sadonkorjuuseen:**
   - tämän istunnon viimeisen sadonkorjuun jälkeiseltä ajalta viimeiseen tiivistykseen asti (mitä sen jälkeen tuli, on yhä Clauden kontekstissa);
   - tai projektin menneestä istunnosta (`session <id>`).

**Miten skilli toimii:**
- **Se lukee istunnon tallenteen tiivisteen:** molempien osapuolten sanat, yksi rivi kutakin työkalukutsua kohden, virheen ensimmäiset rivit ja aliagenttien vastaukset. Se jättää pois ajattelun ja työkalujen tulokset. Pitkä istunto luetaan osissa.
- **Se korjaa ennen kuin lisää.** Mitä työ osoitti vääräksi tai vanhentuneeksi, tulee ensin, kukin korjaus omana merkintänään.
- **Se reitittää jokaisen ehdokkaan:**
  - ytimeen, vain sille, mikä muovaa jokaista tehtävää;
  - aihetiedostoon, sinne, missä lukija on tarvitessaan sitä;
  - koodikommenttiin;
  - avustajan henkilökohtaiseen muistiin, siihen, miten yksi ihminen haluaa työskennellä. Se vain listaa nämä, ei kirjoita niitä;
  - tai ei minnekään.

**Kaksi tilaa,** asetetaan käytännössä:
- **Kirjoittaa itse** (oletus): se kirjoittaa merkinnät ja kirjaa kunkin tiedostoon `AI/.kb/learn-log.md`, uusin ensin. Korjaus säilyttää vanhan tekstin lokissa.
- **Ehdottaa ensin:** se listaa ehdokkaat numeroituina todisteineen ja pysähtyy. `► kirjoita` tai skilli argumentilla `write 1 3` kirjoittaa ne, jotka pidät.
- **`propose`** listaa aina ensin, tilasta riippumatta.

**Se seuraa, mitä se kirjoitti** (uutta versiossa 0.2.0):
- **Tunnistin komentoa tai ympäristöä koskevalle säännölle** (puuttuva ohjelma, komennon tarvitsema muoto tai lippu, polku, versio), ei koskaan suunnittelupäätökselle. Katso [Sääntöjen näyttö](#sääntöjen-näyttö).
- **Se ei koskaan lisää takaisin sitä, minkä poistit.** Kun merkintä, jonka loki sanoo sen lisänneen, on poistunut tietämyskannasta eikä optimoija siirtänyt tai kirjoittanut sitä uudelleen, oppiminen katsoo sinun poistaneen sen eikä lisää sitä uudelleen.

**Mitä se ei koskaan tee:**
- **Se ei koskaan poista tai käännä ihmisen päätöstä**, kuten asettamaasi sääntöä tai "ei tehdä" -riviä. Se listaa päätöksen sinulle.
- **Se ei koskaan tee committia.**

### forge-kb-optimize: jaa osiin, missä se kannattaa, siivoa

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Se tekee kaksi asiaa ja kirjoittaa vasta hyväksyntäsi jälkeen:
1. **Jako:** se siirtää sen, mitä vain jotkin tehtävät tarvitsevat, ytimestä aihetiedostoihin sanasta sanaan, missä tase kannattaa. Se jakaa myös kokorajansa ylittävät aihetiedostot.
2. **Siivous:** se korjaa sen, minkä tarkistus löysi (toistot, vanhentunut teksti, kuolleet viittaukset) tai pyynnöstä käy läpi jokaisen rivin.

**Miksi se arvioi ensin.** Tekstin siirtäminen pois ytimestä säästää sen tokenit jokaisella sellaisen istunnon pyynnöllä, joka ei lue sitä. Istunto, joka lukee sen, maksaa tiedoston tokenit takaisin, ja jokainen lukeminen vie lisäkierroksia, joista kukin lukee koko kontekstin uudelleen. Testeissämme jako säästi 20% yhdessä projektissa ja maksoi 15% enemmän toisessa: siellä vain vähän lähti ytimestä, ja useimmat tehtävät lukivat uudet tiedostot takaisin yksi kerrallaan. Siksi optimoija arvioi taseen ennen kuin ehdottaa mitään, eikä ehdota mitään, kun se ei kannata.

**`plan`** (oletus) vain lukee:
1. **Otos projektin omista tehtävistä:** uusimmat 30 pyyntöä Claude Coden paikallisista projektin tallenteista (istunnon ensimmäinen todellinen pyyntö ja jokainen `/clear`-komennon tai pitkän tauon jälkeinen). Jos niitä on alle 10, malli kirjoittaa itse 15 tyypillistä tehtävää, ja raportti sanoo sen.
2. **Mallin läpikäynti:** kohde jokaiselle ytimen lohkolle (jää, uusi aihetiedosto, olemassa oleva), kunkin uuden tiedoston nimi ja laukaisin sekä otoksen jokaiselle tehtävälle tiedostot, jotka se lukisi. Tehtävä, jonka teksti ei kerro, mistä se kertoo (hyväksyntä, "jatka"), merkitään epäselväksi ja jätetään pois.
3. **Säännöt, skriptillä:**
   - tiedosto, jonka puolet tehtävistä tai useampi lukisi, jää ytimeen;
   - kaksi tiedostoa, jotka vähintään 70% kumpaa tahansa lukevista tehtävistä lukee yhdessä, ja joista toinen on alle 3 KB, yhdistetään yhdeksi;
   - alle 2 KB:n tiedosto liittyy tiedostoon, jonka kanssa sitä luetaan eniten, tai jää ytimeen;
   - myös kunkin uuden tiedoston rivi kartassa lasketaan: se ladataan jokaiseen istuntoon.
4. **Tase:** kunkin uuden tiedoston osalta sen tokenit jokaisella sellaisen istunnon pyynnöllä, joka ei lue sitä, suhteessa 4 lisäkierrokseen istunnon kontekstia siellä, missä se luetaan. Istunnon pituus ja konteksti ovat projektin omat mediaanit sen tallenteista; kun kirjattuja istuntoja on alle 3, oletukset (40 pyyntöä, 80k tokenin konteksti), ja raportti sanoo sen. 4 kierrosta lukemista kohden kalibroitiin kahden projektin mitatuilla ajoilla. Kun aihetiedostoja on jo ja istuntoja on kirjattu riittävästi, käytetään niiden mitattuja lukuosuuksia.
5. **Arvio:** "jaa osiin", kun nettosäästö saavuttaa 10% siitä, mitä ydin maksaa istunnolle; muuten "jätä ennalleen" ja, kun ydin ylittää kokorajansa, neuvo nostaa rajaa.

Raportti (`AI/.kb/optimize-<time>.md`) antaa ytimen ennen ja jälkeen, uudet tiedostot laukaisimineen ja osuuksineen, mikä jää ytimeen ja miksi, sekä taseen. Se ei näytä minkään tehtävän tekstiä, vain määriä ja osuuksia.

**Kokorajansa ylittävät aihetiedostot** (uutta versiossa 0.2.1). `plan` ottaa myös jokaisen kokorajansa ylittävän aihetiedoston, ellei jokin suunnitelma pitänyt sitä kokonaisena:
- **Malli työskentelee tiedoston jäsennyksen pohjalta:** sen osiot, ja rajan ylittävä osio alkuosanaan ja alaosioinaan. Se lukee osan vain, jos otsikko ei kerro tarpeeksi, eikä koskaan koko tiedostoa.
- **Yksi taso, ei puuta.** Uusi tiedosto sijoittuu emotiedostonsa viereen, ja ytimen kartta nimeää sen emotiedoston rivillä ja kertoo, milloin se luetaan: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." Siirretyn osion otsikko jää vanhaan paikkaansa, ja sen alla lukee "Moved word for word to `FRONTEND_DIALOGS.md` on …", joten vanhat viittaukset johtavat yhä perille.
- **Kokoraja ratkaisee, mitä ehdotetaan; arvio vain kertoo.** Jokainen kohta kertoo, mitä jako säästäisi tai maksaisi tokeneina istuntoa kohden, välimuistiluvun hinnalla laskettuna. Aihetiedostosta maksetaan vain, kun tehtävä lukee sen, joten suuressa tietämyskannassa jako säästää usein vähän, ja raportti sanoo sen: "proposed for the size limit".
- **Ytimen tila.** Jokainen uusi tiedosto lisää ytimen karttaan lauseen, jokaiseen pyyntöön. Mallille kerrotaan, paljonko tilaa ytimessä on jäljellä, ja se suosii muutamaa laajaa tiedostoa monen kapean sijaan. Raportti kertoo ytimen koon jokaisen kohdan kanssa: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Pidetään kokonaisena:** tiedosto, joka ei jakaudu (yksi osio ilman alaosioita tai arkisto, jota mikään tehtävä ei lue), pidetään kokonaisena perusteluineen. Jako, joka jättäisi tiedoston rajan yli, joko jakaa edelleen tai kertoo, miksi tiedosto pysyy kokonaisena. Jako, jonka jätät numeroista pois, pidetään myös kokonaisena, kuten päätit. Jokainen niistä kirjataan tiedostoon `AI/.kb/kept.json`, eikä sitä ehdoteta uudelleen ennen kuin se on kasvanut kymmenesosalla. Jos haluat suunnitella sen uudelleen, nimeä se: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Raportit tulostavat tuon komennon jokaisen kokonaisena pidetyn tiedoston viereen.

**`write`** on hyväksyntä: aja skilli uudelleen argumentilla `write` tai paina `► kirjoita`. Jos haluat pitää vain osan kohdista, anna niiden numerot: `write 2,4` tai `write 1-5`. Kaikki, mikä ei ole numero tai väli, hylätään, eikä mitään kirjoiteta. Työn tekee skripti, ilman mallia:
- ensin varmuuskopio;
- lohkot siirtyvät sanasta sanaan otsikoidensa alla; jokainen uusi tiedosto alkaa otsikollaan ja rivillä, joka kertoo, milloin se luetaan; kartta saa yhden rivin tiedostoa kohden, vain tiedosto ja sen laukaisin;
- jokainen tiedosto säilyttää rivinvaihtonsa;
- **rivitarkistus:** vanhan ytimen jokaisen rivin on oltava uusissa tiedostoissa sanasta sanaan. Jos jokin puuttuu tai vartija antaa virheen, kirjoitus perutaan ja varmuuskopio palautetaan;
- se ei kirjoita mitään, jos tietämyskanta muuttui suunnitelman jälkeen;
- aihetiedoston jaon jälkeen se listaa viittaukset, jotka osuvat siirrettyyn osioon sen vanhan paikan kautta (seuraava siivous tarjoutuu ohjaamaan ne uuteen tiedostoon), sekä tietämyskannan ulkopuoliset tiedostot, jotka nimeävät jaetun tiedoston, kuten komennon tai agentin, käsin tarkistettaviksi.

**`tidy`** toimii viimeisimmän tarkistuksen löydöistä. Jos tarkistus on vanhempi kuin tietämyskannan viimeisin muutos, se pyytää tarkistusta ensin.
- Malli ehdottaa muutoksen jokaiseen löytöön: tarkan vanhan tekstin, uuden tekstin, lajin ja syyn.
- **Se ei koskaan** keksi sääntöä, heikennä pakollista tai poista ihmisen päätöstä tai "ei tehdä" -riviä. Suunnittelupäätös pysyy silloinkin, kun koodi toteuttaa sen. Ristiriita listataan sinulle, sitä ei koskaan ratkaista. Kun sen toinen puoli on käytännön oppimisrivi, sivun `Oppiminen`-rivi ratkaisee sen yhdellä painalluksella.
- **Se voi jättää löydöksen ennalleen** perusteluineen: esimerkiksi kaksi samanmuotoista merkintää, jotka kirjaavat eri asioita. `tidy write` kirjaa sen, ja tarkistus jättää sen huomiotta, kunnes sen teksti muuttuu.
- Saat numeroidun listan. `tidy write` pidettävien numeroiden kanssa (ei mitään: kaikki) tai `► kirjoita` toteuttaa ne: varmuuskopio, jokainen muutos vain siellä, missä sen vanha teksti on täsmälleen kerran, lokin toisto (vanhaan tekstiin tehtyjen muutosten on tuotettava uusi teksti täsmälleen), vartija ja muutosloki (`AI/.kb/changes-<time>.md`).

**`tidy full`** on huolellinen läpikäynti jokaisen tiedoston jokaisen rivin yli, vain pyynnöstä: yksi aliagentti tiedostoa kohden, samoin säännöin ja yhdellä lisätarkistuksella: jokainen vanha rivi on joko säilytetty tai selitetty muutoksella.
- **Milloin se kannattaa:** vasta suuren uudistuksen jälkeen, kuten kun monta asiakirjaa on yhdistetty, vanhan projektin ensimmäisessä siivouksessa tai suuren jaon jälkeen. Käsin ylläpidetyssä tietämyskannassa se hyödyttää vähän: mittauksessamme se pienensi yhtä 0.6%, ja sen arvo oli muutama korjaus, joista yksi oli todellinen virhe, jota tarkistus ei ollut nähnyt.
- **Mitä se maksaa:** noin $3–6 115 KB:n tietämyskannalle, suuremmalle enemmän. Yli 200 KB:ssa se pysähtyy ensin arvioonsa, ja `tidy full go` (tai `► aja` sivulla) ajaa sen.
- **Mitä seurata:** lue numeroitu lista ennen kuin hyväksyt sen. Se kirjoittaa tekstiä uudelleen, ja ristiriidat ratkaiset sinä.

**Mitä se ei tee:** se ei tee puuta (jokainen aihetiedosto pysyy yhden tason ytimen kartan alla), ei tee committia eikä aja itsestään: mikään asetus ei käynnistä sitä. Täysi läpikäynti vain muotoilee uudelleen: se ei jaa mitään.

## Sääntöjen näyttö

Komentoa tai ympäristöä koskevan säännön voi tarkistaa sitä vasten, mitä istuntosi tekevät. Oppiminen antaa tällaiselle säännölle **tunnistimen**, ja tarkistus laskee istunnoistasi, kuinka usein sääntö tuli esiin, piti tai kiistettiin.

- **Tunnistin** nimeää sääntönsä (tiedosto ja säännön ensimmäiset sanat sellaisina kuin ne siellä ovat) ja kolme mallia:
  - `scope`, komennoille: milloin sääntö on merkityksellinen (`pytest`);
  - `confirm`, tällaiselle komennolle ja sen tulosteelle: sääntö piti (`python -m pytest` ja sen testit läpäistiin);
  - `contradict`, valinnainen: sääntö ei pitänyt, esimerkiksi tapa, jota vastaan se varoittaa, toimi. Virhe, joka opetti säännön, vahvistaa sen, joten se ei ole koskaan contradict.
- **Se otetaan vain todisteen perusteella.** Oppimisen skripti säilyttää tunnistimen vain, kun sen `confirm` piti vähintään kahdessa projektin uusimmista istunnoista, ja nimeää ne istunnot itse. Mallin on käännyttävä, oltava alle 200 merkkiä, eikä siinä saa olla toistuvaa ryhmää, jonka sisällä on toisto (joka voisi pyöriä ikuisesti). Tunnistin, joka ei täytä näitä, jätetään pois, ja sääntö pysyy kirjoitettuna.
- **Otettuna se on lukittu.** Myöhemmin vain sen `contradict` voi muuttua: korjaus voi vain ottaa säännön pois näytöstä, ei koskaan keksiä sitä. Uusi tunnistin tarvitsee uuden tunnuksen.
- **Tarkistus laskee sen** skriptillä uusimmista 30 vuorovaikutteisesta istunnosta: raportin **Rule evidence** -osio, taulukko säännöistä sen kanssa, kuinka monessa istunnossa kukin tuli esiin, piti ja kiistettiin, sekä säännöt, jotka eivät koskaan tulleet esiin. Sääntö, joka kiistettiin myöhemmin kuin se viimeksi piti, on löydös 10 istunnosta alkaen: se voi olla vanhentunut. Arvio ei riipu siitä.
- **Paneeli** näyttää sen kohdassa `Tarkistettu`: `säännöt  12 seurattua · ▲ 1 kiistettyä`.
- **Tunnistimet ovat paikallisia,** tiedostossa `AI/.kb/detectors.json`, muiden työkalujen tilan vieressä. Tarkistuksen malli-tila (ilman Nodea) ei laske mitään.

## Käytännön kaksi asetusta

Käytäntö (`AI/README.md`) kuuluu projektille. Se kertoo:
- mikä on kirjaamisen arvoista ja minne se kuuluu;
- minkä muodon merkintä saa: sääntö tai tosiasia, miksi ja mistä tiedämme (mitattu, luettu vai pääteltynä);
- että korjataan ennen kuin lisätään;
- miten kirjoitetaan.

Kaksi sen riviä on asetuksia, joita työkalut lukevat:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Oppimistila** on `writes on its own` tai `proposes first`.
- **Kokorajat:**
  - **Oletukset ovat 15 KB ytimelle ja 25 KB aihetiedostolle.** Ne ovat harkinta-arvoja, eivät mittauksia.
  - **Hyvin organisoitu suuri projekti voi tarvita pysyvästi suuremman ytimen.** Tarkistus sanoo silloin "jätä ennalleen, rajan yli" ja ehdottaa uutta arvoa.
  - **Ilman riviä oletukset pätevät.** `► Init` lisää rivin olemassa olevan tekstin viereen.
- **Niiden muuttaminen:**
  - Sivu muuttaa kumpaa tahansa asetusta painalluksella ja varmuuskopioi käytännön ensin.
  - Kokorajat muuttuvat 5 KB:n askelin, ytimelle 5–100 KB ja aihetiedostolle 10–100 KB.
  - Tai muokkaa riviä käsin.
- **Kumpikin rivi tunnistetaan vain englanniksi, kuten yllä on kirjoitettu.** Toisella kielellä kirjoitetussa tietämyskannassa nämä kaksi riviä pysyvät englanniksi.

## Paneelin sivu

`t` avaa optimointisivun, jolla on rivi jokaiselle tavalle käyttää vähemmän tokeneita. Sen `Tietämyskanta`-rivi avaa tämän sivun. `h` näyttää sivun oman ohjeen.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Tietämyskannan sivu Forge HUDissa: nopea tarkistus odottaa kierrosta, ajetaan ja muuttaa arvion siivoa käsin -tilasta tilaan jätä ennalleen"></p>

| Rivi | Mitä se näyttää |
|---|---|
| `Aina ladattu` | Ytimen tiedostot, niiden koko ja tokenien arvio. Sen alla `▲ 15 KB:n kokorajan yli`, kun ydin ylittää rajansa. |
| `Aihetiedostot` | Kuinka monta niitä on, missä ja niiden koko. `▲ 1 yli 25 KB:n`, kun tiedosto ylittää rajansa; tiedostoa, jonka suunnitelma piti kokonaisena, ei lasketa, ennen kuin se on kasvanut kymmenesosalla. |
| `Tarkistettu` | Arvio merkkineen ja milloin se ajettiin. Sen alla arvioitu säästö, `itsestään · ≈$0.31`, kun modi käynnisti tarkistuksen itse, sekä [sääntöjen näyttö](#sääntöjen-näyttö) (`säännöt  12 seurattua · ▲ 1 kiistettyä`), kun oppiminen on kirjoittanut tunnistimia. Ristiriita näkyy sen alla muodossa `▲ 1 ristiriita · sinä ratkaiset`; kun sen toinen puoli on käytännön oppimisrivi, rivi kertoo, että `Oppiminen`-rivi ratkaisee sen yhdellä painalluksella. Niin kauan kuin ristiriita on olemassa, arviota ei koskaan merkitä tehdyksi. |
| `Muuttuneet` | Tiedostot, joita on muokattu sen jälkeen, kun tietämyskanta kirjattiin, ja uudet (`+AI/x.md`). `▲ uusi osio lopussa: …`, kun ydin on kasvanut loppupäästään, mikä ei ole paikka uudelle tiedolle. |
| `Tarkistus  ► nopea  ► perusteellinen` | Ajaa tarkistuksen. |
| `Oppiminen  ► nyt  ► ehdota` | Ajaa oppimisen. `► nyt` kirjoittaa tai listaa, kuten projektin tila sanoo. Sen alla on oppimisloki viimeinen merkintä (`viimeksi: ✓ 3 merkintää` tai `viimeksi: mitään ei säilytetty`). |
| `► Init` | Ajaa initin. Sen vieressä `✓ kehys on valmis` tai mitä kehyksestä puuttuu (`puuttuu: käytäntö, …`). Jos ytimestä puuttuu oppimissääntö, sen alla lukee se sinisellä: Claude oppii silloin vain pyydettäessä, ja `► Init` lisää säännön. |
| `► kirjoita` | Ilmestyy, kun `► Init` tai `► ehdota` on päättynyt tässä istunnossa, ja hyväksyy sen, mitä se ehdotti. |
| `Optimointi  ► suunnitelma  ► siivous  ► kaikki` | Ajaa optimoijan: suunnitelman, joka jakaa ytimen ja rajansa ylittävät aihetiedostot, siivouksen viimeisimmästä tarkistuksesta tai täyden läpikäynnin, joka vain muotoilee uudelleen. Sen alla täyden läpikäynnin arvio tietämyskannan koosta ja viimeisin vaihe (`viimeksi: ▲ suunnitelma: jaa · 89.5 KB → 10.3 KB · ≈ +50%`, `viimeksi: ▲ suunnitelma: jaa 5 tiedostoa · 7 uutta`, `viimeksi: ✓ kirjoitettuja muutoksia: 2`, `viimeksi: ▲ 31 jätettyä ennalleen, hyväksyttäväksi`, `viimeksi: ei korjattavaa · 1 ristiriita on sinun`). Sen painikkeet odottavat ensimmäistä tarkistusta. |
| `► kirjoita`, `► aja` (Optimointi) | Hyväksyntä, jota optimoijan viimeisin vaihe odottaa: `► kirjoita` suunnitelman jälkeen, joka sanoo jaa, muutoslistan jälkeen tai kun löydöksiä on jätetty ennalleen; `► aja` täydelle läpikäynnille, joka pysähtyi arvioonsa. Se sykkii. |
| `Oppiminen  ● kirjoittaa itse  ○ ehdottaa ensin` | Oppimistila. Painallus muuttaa käytännön rivin. Näkyy, kun projektilla on käytäntö. |
| `Ytimen kokoraja  − 15 KB +` | Ytimen kokoraja. Painallus muuttaa käytännön rivin. Himmeä eikä painike, kun käytännössä ei ole tällaista riviä. |
| `Aihetiedoston kokoraja  − 25 KB +` | Sama aihetiedostolle. |

- **Skillin painikkeen painaminen:**
  - Kun Claude työskentelee, rivi näyttää `‖ jonossa`.
  - Kun ajo alkaa, rivi näyttää pyörivän merkin, kunnes sen tulos ilmestyy.
- **Merkit:**
  - painettava on syaani;
  - `●` merkitsee käytössä olevaa arvoa ja `○` toista arvoa;
  - `▲` tarkoittaa, että jokin kaipaa katsomista.
- **Jokaisen skillin alla** rivi kertoo, mitä se tekee tiedostoille: `vain lukee: …` (Tarkistus), `kirjoittaa AGENTS.md:hen tai AI/; ► ehdota kysyy ensin` (Oppiminen), `jakaa ylisuuret tiedostot tai siivoaa; ► kirjoita` ja `► kaikki: sanamuoto · ≈ $… · kannattaa harvoin` (Optimointi), `ehdottaa ensin; ► kirjoita kirjoittaa; ei ylikirjoita` (Init).
- **Mikä sykkii**, yksi kerrallaan: optimoijan `► kirjoita` tai `► aja`, kun sen viimeisin vaihe odottaa sinua; muuten `► suunnitelma` arviolla "jaa osiin", `► siivous` arviolla "siisti" (ellei jäljellä ole vain ristiriitoja, jotka vain sinä voit ratkaista), sitten `► suunnitelma`, kun aihetiedosto ylittää kokorajansa. Kun optimoija on vastannut tarkistukseen, se lepää seuraavaan tarkistukseen asti. Clauden kierroksen aikana mikään ei syki: painallus vain odottaisi jonossa. `► kaikki` ei koskaan sykki: se kannattaa harvoin.
- **Kunnes tietämyskanta on asetettu** (ydin käytäntöineen), `Aloitus`-lohko on skillien paikalla:
  - numeroidut vaiheet: `► Init`, sitten Tarkistus, Oppiminen ja Optimointi, himmeinä ja merkittyinä `Initin jälkeen`, ilman painiketta, kunnes init on kirjoittanut kehyksen;
  - otettava vaihe sykkii, ja sanallinen vihje sen vieressä sanoo sen: `← aloita tästä` `► Init`:n vieressä, sitten `← kun Claude on ehdottanut` `► kirjoita`:n vieressä;
  - `► Init`:n alla se, mitä kehyksestä puuttuu (`puuttuu: …`); projekti, jossa ei ole lainkaan tietämyskantaa, saa lohkon yläpuolelle tekstin "Mitään ei vielä ladata jokaiseen istuntoon.";
  - oppimistila ja kokorajat ilmestyvät, kun init on kirjoittanut käytännön.
  - Komentona kirjoitettuna jokainen skilli silti toimii: lohko vain opastaa.
  - Kun kehys on asetettu, sivu näkyy kokonaan, ja `► nopea` sykkii vihjeellä `← seuraavaksi: ensimmäinen arvio` ensimmäiseen tarkistukseen asti.
  - Kun Liike-asetus on pois, mikään ei sykki; vihjeet pysyvät.

**Sen asetukset** ovat sivun alaosassa. Ne ovat myös `/config`-komennossa muodossa "Tietämyskanta: …".

| Asetus | Oletus | |
|---|---|---|
| Tarkistustapa | `skripti` | Miten tarkistus laskee, kun painike käynnistää sen: `skripti` (Node; tarkka, vähemmän tokeneita) tai `malli` (ei Nodea; enemmän tokeneita, epätarkempi). `pois` ei näytä sivulla tuoreita lukuja, vain viimeisimmän raportin, eikä aja automaatiota. |
| Automaatio | päällä | Laskee sivun luvut uudelleen kerran, kun istunto alkaa, kierroksen jälkeen, joka muokkasi tietämyskannan tiedostoa, ja ajastimellaan. Ongelma nostaa keltaisen `▲`:n `t`:n viereen. Se vain lukee tiedostoja eikä kuluta tokeneita. |
| Ajastin | 10 minuuttia | Kun automaatio on päällä, se laskee myös aina näin monen minuutin välein (0, 5, 10 tai 30), jotta toisessa editorissa tehty muokkaus näkyy myös. |
| Autotarkistus | pois | Kun automaatio on päällä ja se löytää uuden ongelman, modi käynnistää `► nopea`:n itse. Se tekee sen kerran kutakin tietämyskannan tilaa kohden, kun Claude on jouten. **Se kuluttaa tokeneita**: noin $0.2–0.6 Claude Opus 5.5:llä API-hinnoin. |
| Auto-oppiminen | pois | Kun keskustelu on tiivistetty, modi käynnistää oppimisen kierroksen lopussa, kerran tiivistystä kohden. **Se kuluttaa tokeneita.** Kun se on pois, tiivistyksen jälkeinen `▲` kertoo, että oppimisen ajaminen voi olla kannattavaa. |

## Turvallisuus

- **Varmuuskopio ennen jokaista kirjoitusta.** Init, oppiminen, optimoija ja sivun kaksi asetusta varmuuskopioivat ensin tiedostot, joita ne muuttavat, hakemistoon `AI/.kb/backup-<time>/`. Ohjetiedostot ovat usein commitoimattomia tai ohitettuja, joten gitiin ei voi luottaa niiden palauttamisessa. Ajo, joka ei muuttanut mitään, poistaa varmuuskopionsa.
- **Vartija jokaisen kirjoituksen jälkeen.** Init ja oppiminen vertaavat tiedostojen rivejä ennen ja jälkeen.
  - **Initin kohdalla nämä ovat virheitä:**
    - poistettu tai korvattu rivi (toiseen tiedostoon siirtynyt rivi on kunnossa);
    - tekstiin jäänyt paikkamerkki;
    - kartasta puuttuva aihetiedosto;
    - kehys, josta puuttuu osa.
  - **Oppimisen kohdalla nämä ovat virheitä:**
    - poistettu ihmisen päätös;
    - aihetiedosto, jolla ei ole riviä kartassa.
  - **Korjaus sallitaan**, ja se listataan lokia varten.
  - **Optimoijan jakoa** pidetään kuten initiä (rivi voi siirtyä, ei koskaan kadota) ja sen siivousta kuten oppimista. Virheessä se peruu kirjoituksen itse.
  - **Mitä virheelle tapahtuu:** skilli korjaa sen varmuuskopiosta ja ajaa vartijan uudelleen.
- **Kapeat luvat.** Jokainen skilli saa kirjoittaa vain nämä tiedostot:
  - tarkistus: `AI/.kb/`;
  - init ja oppiminen: `CLAUDE.md`, `AGENTS.md` ja `AI/`;
  - ja init lisäksi `.gitignore`;
  - optimoija: `AI/.kb/` (sen vastaukset); sen skripti muuttaa tietämyskantaa vain `write`-vaiheessa, jota pyysit.
  - Mikään muu ei ole ennalta hyväksytty: Claude Coden tavalliset lupasäännöt pätevät siihen.
- **Sivu kirjoittaa yhden tiedoston:** käytännön kaksi riviä, painalluksesta, varmuuskopion jälkeen.
- **Ei koskaan:** committia, pushia, muutosta koodiin tai rakennuksen tai testin ajoa.

## Vaatimukset

- **Claude Code 2.1.328 tai uudempi**, modi asennettuna.
- **Node.js 22.18 tai uudempi** skillien skripteille, jotka ajavat TypeScriptiä suoraan. Ilman sitä:
  - tarkistus tarjoaa malli-tilaansa;
  - init ja oppiminen jatkavat ilman skriptiä. Ne varmuuskopioivat silti jokaisen tiedoston ensin, mutta vartijaa ja kirjattua tilaa ei ole, ja ne sanovat sen.
- Skillit ovat tavallisia agenttiskillejä. GitHub Copilot CLI latasi ne yhdessä testissä, mutta vain Claude Codea tuetaan.

## Kustannukset ja data

- **Ajo on istuntosi tavallinen kierros, sen mallilla.** Se kuluttaa tokeneita API-hinnoin tai kuluttaa suunnitelmasi käyttörajoja tilauksella.
- **Mitä ajot maksoivat testeissämme.** Nämä ovat mitattuja esimerkkejä, eivät lupauksia: marraskuu 2026, Claude Opus 5.5, API-hinnat, kourallinen projekteja.
  - init: $0.6–1.0;
  - oppiminen: $0.25–0.8;
  - nopea tarkistus: $0.2–0.6;
  - optimoijan suunnitelma: $0.6–0.75; siivous: noin $0.25; `write`-vaihe: $0.15–0.45 (kierros; itse siirto on skripti);
  - täysi läpikäynti: noin $3–6 115 KB:lle.
- **Automaatio ja sen ajastin vain lukevat tiedostoja eivätkä kuluta tokeneita.** Vain Autotarkistus ja Auto-oppiminen käynnistävät ajoja itse, ja molemmat ovat oletuksena pois.
- **Mitä luetaan:**
  - projektin tiedostot;
  - oppimista ja arvioitua säästöä varten Claude Coden paikalliset tämän projektin tallenteet (`~/.claude/projects/<project>/`);
  - optimoijan suunnitelmaa varten uusimpien pyyntöjen teksti niissä tallenteissa (enintään 30, kukin katkaistuna 400 merkkiin) sen otoksena. Se menee istuntosi mallille kuten mikä tahansa tiedosto, jonka Claude lukee; sen raportti sisältää vain määriä.
- **Mikä lähtee koneeltasi:** ei mitään Claude Code -istuntosi omien mallikutsujen lisäksi. Katso [PRIVACY.md](../PRIVACY.md).

## Mitä se ei vielä tee

- **Optimoijan tase on arvio.** Sen 4 kierrosta lukemista kohden kalibroitiin kahdella projektilla, ja sen otos on mallin arvio siitä, mitkä tiedostot kukin tehtävä lukisi. Jaon jälkeen tarkistuksen "Topic file reads" -osio näyttää todelliset lukemiset.
- **Aihetiedosto jakautuu vain otsikoidensa kohdalta.** Kokorajan ylittävää osiota, jolla ei ole alaosioita, ei voi jakaa, ja se pidetään kokonaisena; kun ryhmittelet sen käsin alaosioihin, myöhempi suunnitelma voi jakaa sen.
- **Aihetiedoston jako tehdään ennemmin kokorajan kuin tokenien vuoksi.** Aihetiedostosta maksetaan vain, kun tehtävä lukee sen, joten sen arvio on suuntaa antava: toisessa projektissamme arvio jokaiselle ehdotetulle jaolle oli pieni tappio.
- **Kynnykset ja oletuskokorajat ovat harkinta-arvoja.** Ne tulevat kourallisesta projekteja, tyhjästä sellaiseen, jonka ydin oli kasvanut yli 50 KB:n.
- **Tarkistuksen mallin osa voi vaihdella ajojen välillä.** Skriptin osa on tarkka.
