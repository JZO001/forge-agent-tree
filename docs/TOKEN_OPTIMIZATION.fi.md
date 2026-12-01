# Tokenien optimointi

Etsimme tapoja kuluttaa Claude Codessa vähemmän tokeneita ilman huonompia vastauksia. Tälle sivulle kirjataan jokainen tekniikka avoimesti, jotta kuka tahansa voi tarkistaa väitteemme:
- mitä teimme;
- mitä mittasimme;
- mitä se maksoi;
- mikä meni pieleen.

Menetelmät on kirjoitettu mille tahansa projektille. Luvut tulevat projekteista, joita mittasimme, ja ne on merkitty esimerkeiksi.

| Tekniikka | Tila |
|---|---|
| [Tietämyskannan optimointi](#tietämyskannan-optimointi) | **Modissa versiosta 0.2.0.** Neljä skilliä ja paneelin sivu asettavat projektin tietämyskannan, tarkistavat sen, pitävät sen ajan tasalla ja optimoivat sen (katso [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md)). Käyttäytymistesti oikeilla koodaustehtävillä totesi jaon turvalliseksi laadulle, mutta sen säästö riippui projektista ([Esimerkki 4](#esimerkki-4-käyttäytymistestit-oikeilla-koodaustehtävillä-marraskuu-2026)), ja viikko oikeaa työtä tämän repositorion jaon jälkeen säästi 20% kustannuksistaan ([Esimerkki 5](#esimerkki-5-viikko-oikeaa-työtä-jaon-jälkeen-marraskuu-2026)), joten optimoija arvioi taseen ennen jakoa ([Optimoijan tase](#optimoijan-tase)). Alla oleva menetelmä toimii myös käsin. Mikään tokeneita kuluttava ei ajeta, ellet käynnistä sitä tai kytke päälle jompaakumpaa kahdesta asetuksesta, jotka ovat oletuksena pois päältä. |
| [Tokenidieetti](#tokenidieetti) | **Modissa versiosta 0.2.0.** Paneelin sivu mittaa, mitä jokainen pyyntö kantaa ja mitä projektin istunnot eivät koskaan käytä, tarjoutuu jättämään käyttämättömät työkalut ja MCP-palvelimet pois painalluksesta ja merkitsee agentin, joka törmää yhä uudelleen samaan virheeseen (katso [TOKEN_DIET.md](TOKEN_DIET.fi.md)). Se ei kutsu mallia eikä kuluta tokeneita. |
| [Tiivistys kynnyksellä](#tiivistys-kynnyksellä) | **Modissa versiosta 0.2.0.** Kierroksen lopussa, kun konteksti on saavuttanut kynnyksen (oletuksena 50%) ja kasvanut 200k tokenia viimeisimmän pohjan yli, paneeli tiivistää itse (oletuksena päällä versiosta 0.2.1 lähtien), tai, kun tuo kytkin on pois, kertoo tiivistämisen kannattavan (katso [CONTEXT.md](CONTEXT.fi.md)). Oikeiden tallenteiden toisto arvioi säästöksi 15–18% pääkeskustelujen kustannuksista 50%:n kynnyksellä, ennen sitä, mitä tiivistys menettää. |
| [Delegointivihjeet: malli ja effort osatehtäville](#delegointivihjeet-malli-ja-effort-osatehtäville) | **Tutkimus, päättynyt.** Kolme vaihetta on mitattu (marraskuu 2026). Malli noudattaa vihjettä, kun se delegoi, mutta se delegoi harvoin, ja yhden kehotteen tehtävissä delegointi ei säästänyt mitään. Hakukysymyksissä pieni malli medium-effortilla pääsi rajamme sisään suuren mallin kanssa 3%:lla kustannuksista. Realistisilla tehtävillä tehdyssä A/B-testissä malli delegoi kerran 60 istunnossa, eikä vihje tai modin reititys laskenut kustannusta ([Mitä A/B-testi osoitti](#mitä-ab-testi-osoitti)). Mitään ei ole rakennettu. |

## Tietämyskannan optimointi

### Ongelma

Claude Code lataa projektin ohjetiedoston **jokaiseen** istuntoon: `CLAUDE.md`:n ja sen kautta `AGENTS.md`:n. Jokainen yleiskäyttöinen aliagentti ja jokainen workflow-agentti lataa sen uudelleen. Tällainen tiedosto kasvaa projektin mukana, kunnes suurin osa siitä koskee vain muutamia tehtäviä. Ensimmäisessä mittaamassamme repositoriossa se oli kasvanut 91 KB:iin, noin 30 000 tokeniin, ladattuna jokaiseen istuntoon ja jokaiseen agenttiin.

### Lähestymistapa

- **Pieni ydin**, jota jokainen tehtävä tarvitsee, jää ohjetiedostoon.
- **Aihetiedostot** (`AI/*.md`) ottavat loput, yksi aihe tiedostoa kohden.
- **Kartta** ytimessä kertoo jokaiselle aihetiedostolle tehtävät, joiden edellä sen lukeminen on pakollista.
- **"Always":** muutama sääntö, jota jokaisen tehtävän on noudatettava ja joka leikkaa aiheiden läpi, saa yhden rivin tiivistelmän ytimeen ja osoittimen tiedostoonsa.

Miten modin skillit asettavat tämän ja pitävät sen kunnossa, kerrotaan sivulla [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md). Tämä luku käsittelee kaksi muuta asiaa:
- menetelmän, jolla suureksi kasvanut olemassa oleva ohjetiedosto siirretään tähän rakenteeseen ilman, että mitään katoaa;
- sen, miten voi tietää, kannattiko siirto.

### Menetelmä

1. **Varmuuskopioi.** Jokainen ajo kopioi ensin tiedostot, joihin se koskee. Ohjetiedostot ovat usein git-ohitettuja tai commitoimattomia, joten gitiin ei voi luottaa niiden palauttamisessa.
2. **Tee inventaario ennen.** Jaa tietämyskanta atomisiin kohteisiin, kukin sääntö, päätös, tosiasia, opetus, menettely tai viite. Jokaisella kohteella on:
   - yhden lauseen väite;
   - vahvuus: must, should tai info;
   - tarkka lainaus lähteestä riveineen;
   - päivämäärä, kuka päätti ja syy, kun teksti antaa ne.

   Skripti tarkistaa, että jokainen lainaus on sanasta sanaan lähteessä ja että jokainen otsikko ja kappale on katettu.
3. **Vaihe 1: siirrä sanasta sanaan.** Osiot siirtyvät aihetiedostoihin muuttumattomina. Vain ytimen kartta, sen yhden rivin tiivistelmät ("Always") ja sen työsäännöt ovat uutta tekstiä. Skripti tarkistaa sitten, että jokainen vanhan tiedoston ei-tyhjä rivi on yhä olemassa muuttumattomana uusissa tiedostoissa.
4. **Vertaa jälkeen.** Koska siirto on sanasta sanaan, jokaisen kohteen lainattu rivi löytyy koneellisesti. Sen latausehto tulee kartasta:
   - **jäi ytimeen:** ladataan aina;
   - **alennettu:** ladataan vain laukaisimestaan;
   - **tavoittamaton:** mikään laukaisin ei johda siihen;
   - **kadonnut.**
5. **Vaihe 2: tiivistä huolellisesti.**
   - **Mikä lähtee:** toistot, vanhentunut teksti, osioon viittaaminen pelkällä otsikolla ja monisanaisuus.
   - **Mikä jää:**
     - suunnittelupäätös, vaikka koodi toteuttaisi sen, koska koodi ei näytä, että se on vaatimus;
     - jokainen sääntö, luku, ehto, syy ja päivämäärä.
   - **Muutosloki:** jokainen muutos kirjataan siihen lajeineen, vanhan tekstin sanasta sanaan, uuden tekstin ja syyn kanssa.
   - **Tarkistus:** skripti tarkistaa, että jokainen vanhojen tiedostojen rivi on joko yhä olemassa tai selitetty lokissa. Sitten se toistaa lokin: jokaisen kirjatun muutoksen, tehtynä vanhaan tekstiin, on tuotettava uusi teksti täsmälleen.
6. **Tee tietämyskoe.** Samat kysymykset menevät vanhalle ja uudelle tietämyskannalle, jotta nähdään, löytääkö ja soveltaako malli yhä säännöt (tiedot alla).
   - Se on kustannuksensa väärti jaon jälkeen.
   - Tiivistyksen jälkeen aja se vain tiedostoille, jotka pienenivät vähintään 10%.

#### Tietämyskoe

- **Kysymykset vanhasta inventaariosta:** muutama ytimestä ja kustakin aihetiedostosta. Ensimmäisessä kokeessamme oli 60 kysymystä, 8 ytimestä ja 4 kutakin aihetiedostoa kohden.
  - **Skenaariokysymykset** (44 / 60): realistinen pieni tehtävä, jonka oikea vastaus riippuu säännöstä nimeämättä sitä. Esimerkiksi: "lisäät agenttiriville `started 3m ago`: minkä värin `3m` ja `ago` saavat?"
  - **Muistamiskysymykset** (16 / 60).
  - Jokaisella kysymyksellä on vastausavain ja "väärin jos" -ehto.
- **Kaksi hiekkalaatikkoa.** Molemmat ovat repositorion paikallisia kloonauksia ilman etäpalvelinta. Toisessa on vanha ohjetiedosto, toisessa uusi ydin ja aihetiedostot.
- **Tuoreet päättömät istunnot.** Jokainen kysymys ajetaan uudessa `claude -p` -istunnossa kummassakin hiekkalaatikossa, kahdesti:
  - käytettävissä vain Read-, Grep- ja Glob-työkalut;
  - ei MCP-palvelimia eikä tallennettua istuntoa.

  Istunnon loki näyttää, mitkä aihetiedostot malli luki.
- **Sokkoarviointi.** Erillinen istunto neutraalissa kansiossa arvioi jokaisen kysymyksen neljä vastausta avainta vasten. Se näkee ne sekoitetuilla tunnisteilla eikä koskaan opi, kumpi tietämyskanta kirjoitti minkäkin.
- **Regressio:** vanha tietämyskanta saa keskimäärin vähintään puoli pistettä paremman tuloksen, kun läpäisy lasketaan 1:ksi, osittainen 0.5:ksi ja hylkäys 0:ksi.

### Säästön arviointi

Säästö voidaan arvioida ennen jakoa projektin omasta historiasta ilman mallikutsua. Claude Code pitää paikallista tallennetta jokaisesta istunnosta (`~/.claude/projects/<project>/`). Jokainen sen malliin kohdistuva pyyntö kirjaa tokeninsa:
- kehotteen välimuistiin kirjoitetut;
- siitä luetut;
- välimuistiton syöte;
- tuloste.

Arvio toistaa sen menneen työn ikään kuin pienempi ydin olisi ollut käytössä.

- **Ero latausta kohden (Δ):** kuinka paljon vähemmän tokeneita aina ladattu osa kantaa. Tiedostokoot antavat ilmaisen arvion; kaksi lyhyttä päätöntä ajoa, yksi kummallekin rakenteelle, mittaa sen.
- **Mitkä pyynnöt kantavat ohjetiedostoa:**
  - pääistunto, yleiskäyttöiset aliagentit ja workflow-agentit lataavat sen;
  - sisäiset hakuagentit (kuten Explore ja Plan) ja opasagentit eivät.
- **Kirjoitettu vai luettu:**
  - Kylmäkäynnistyksessä tiedosto kirjoitetaan välimuistiin. Se kattaa uuden istunnon tai agentin, tiivistyksen jälkeisen ensimmäisen pyynnön ja vanhentuneen välimuistin. Tunnin eliniällä kirjoitus maksaa kaksinkertaisen syöttöhinnan.
  - Jokaisella muulla pyynnöllä se luetaan, pienellä murto-osalla syöttöhinnasta.
  - Jokaisen pyynnön käyttö kertoo, kumpi.
- **Advisor** lukee välitetyn tallenteen ilman välimuistia, joten jokainen konsultaatio maksaa tiedostosta advisor-mallin syöttöhinnan.
- **Mitä tulee takaisin:**
  - Aihetiedostot, jotka tehtävä lukee, jäävät kyseisen kontekstin loppuosaan.
  - Niiden lukeminen voi vaatia lisäkierroksia, ja jokainen lisäkierros lukee koko kontekstin uudelleen.

**Ilman historiaa** (uusi projekti tai toisesta projektista kopioitu ohjetiedosto) ei ole mitään toistettavaa. Tarkistus näyttää silloin:
- hyödyn tapahtumaa kohden: välimuistissa oleva pyyntö, kylmäkäynnistys, uusi agentti, advisor-konsultaatio;
- yleiset esimerkki-istunnot, esimerkeiksi merkittyinä.

Se myös sanoo, ettei projektidataa ole vielä olemassa ja että todellisen arvion ajaminen kannattaa muutaman työpäivän jälkeen.

#### Esimerkki: ensimmäinen repositorio

Tämä on ennuste, ei mittaus. Se ottaa kaksi päivää työtä repositoriossa ennen jakoa ($497 API-hinnoin) ja laskee ne uudelleen jaon jälkeisillä tiedostokooilla.

| Kontekstia kohden luetut aihetiedostot | Nettosäästö | Pysyy positiivisena, kun lukemiset lisäävät vähemmän kuin |
|---|---|---|
| ei yhtään (yläraja) | 6.0% | 12.8% lisää kierroksia |
| 2 | 5.0% | 10.7% lisää kierroksia |
| 4 | 4.0% | 8.6% lisää kierroksia |
| kaikki 13 | −0.2% | ei koskaan: se häviää jopa ilman lisäkierroksia |

- **Yläraja tokeneina:**
  - 18% vähemmän kirjoitettu välimuistiin;
  - 6.5% vähemmän siitä luettu;
  - 6.8% vähemmän välimuistitonta advisor-syötettä.
- **Pitkät pääistunnot hyötyvät vähän.** Niiden konteksti kasvaa satoihin tuhansiin tokeneihin, joten 30 000 vähemmän on pieni osuus, ja välimuistista luku on halpaa.
- **Kylmäkäynnistykset hyötyvät eniten:** uudet agentit, päättömät ajot, vanhentunut välimuisti. Kokeen lyhyissä päättömissä ajoissa uusi rakenne maksoi 44% vähemmän kysymystä kohden.
- **Jokaisen aihetiedoston lukeminen häviää.** Jako kannattaa vain, kun laukaisimet ovat tarkkoja.
- **Netto riippuu kahdesta asiasta, joita ei ole vielä mitattu oikeassa työssä:**
  - kuinka monta aihetiedostoa konteksti lukee;
  - kuinka monta kierrosta se lisää.

  Myöhempi mittaus oikeissa istunnoissa uudella rakenteella korvaa nämä oletukset. Kuten jokainen arvio täällä, se ajetaan vain, kun pyydät sitä. Viikko jaon jälkeen mittaus tehtiin: [Esimerkki 5](#esimerkki-5-viikko-oikeaa-työtä-jaon-jälkeen-marraskuu-2026).

### Mitä opimme (ja mitä työkalun on tehtävä)

1. **Siirrä ensin sanasta sanaan, tiivistä myöhemmin.** Sanasta sanaan -siirron voi todistaa häviöttömäksi skriptillä: 502 / 502 riviä ensimmäisessä jaossamme. Uudelleensanoitusta ei voi todistaa niin, joten se tulee toisena, muutoslokin kanssa, kun ensimmäinen vaihe on hyväksytty.
2. **Varmuuskopioi aina.** Ensimmäisessä projektissamme ohjetiedostot olivat git-ohitettuja, joten git ei olisi palauttanut niitä.
3. **Anna inventaarion arvioijille yksi ohjeistus.**
   - Kuusi arvioijaamme, kukin omalla osallaan, merkitsi 12–85% samankaltaisesta kuvailevasta tekstistä "must", joten lukuja ei voinut verrata.
   - Kaiken arvioiminen uudelleen yhdellä kertaa, yhdellä ohjeistuksella ja yhteisillä esimerkeillä, korjasi sen: 703 must, 4 should, 254 info.
4. **"0 tavoittamatonta" ei todista mitään,** kun kartta ja tiedostot tulevat samasta listasta: jokainen tiedosto on tavoitettavissa rakenteensa vuoksi. Vain käyttäytymistestit näyttävät, laukeaako laukaisin oikealle tehtävälle.
5. **Tarkista tiivistelmärivit.** Ytimen yhden rivin tiivistelmät ovat uutta tekstiä. Kaksi ensimmäisistä seitsemästä oli epätarkkoja lähdettä vasten. Säännöt, joita ne esittivät väärin:
   - mallien nimiä ja merkkejä ei käännetä;
   - kolme säämerkkiä ovat tunnettu poikkeus yhden solun sääntöön.
6. **Nimeä laukaisin aiheella, ei vain tiedostoilla.**
   - Kokeemme löysi kaksi laukaisinta, jotka nimesivät tiedostot mutta eivät aihetta. Kysymys ilmoitusten kirjaamisesta ei koskaan avannut ilmoitustiedostoa, joten malli ei tiennyt sääntöä, joka kieltää juuri sen koukun.
   - Molempien laukaisimien laajentaminen korjasi sen.
   - Aiheiden läpi leikkaavalle säännölle, jonka rikkominen on kallista, yhden rivin "Always"-tiivistelmä ytimessä toimi silloinkin, kun aihetiedostoa ei avattu.
7. **Yksi pistemäärä voi kätkeä tietoaukon.**
   - Yhdessä kysymyksessä molemmat versiot epäonnistuivat tiukalla avaimella. Mutta vanha siteerasi kieltävää sääntöä ja nosti ristiriidan esiin, kun taas uusi ei tiennyt sääntöä lainkaan.
   - Arvioi kaksi asiaa erikseen: **tietääkö** vastaus säännön ja **noudattaako** se sitä.
   - Kun tehtävä on ristiriidassa säännön kanssa, ristiriidan nostaminen esiin ja kysyminen lasketaan oikeaksi.
8. **Koe löytää myös ajautumisen tietämyskannan ja koodin välillä.**
   - Kokeessamme uusi versio avasi testin ja raportoi, mitä se todella tekee: se testaa 7 leveyttä. Ohjetiedosto sanoi "jokainen leveys 36:sta 120:een", ja vanha versio toisti sen.
   - Se näytti regressiolta. Se oli väärä sääntö, ja korjasimme tekstin.
   - Työkalun on raportoitava tällaiset tapaukset omana luokkanaan: tietämyskanta ja koodi ovat eri mieltä.
9. **Arviointi on kohinaista.** Sama vastaus arvioitiin kerran "läpäisty" ja kerran "osittainen", sen mukaan, minkä vastausten vieressä se arvioitiin. Toista jokainen kysymys vähintään kahdesti versiota kohden ja laske regressio vain, kun se on johdonmukainen.
10. **Ajajan on noudatettava budjettia täsmälleen.**
    - Ensimmäinen uusintaajomme laski aiempien ajojen kustannuksen kahdesti ja pysähtyi yhden ajon jälkeen. Korjasimme sen.
    - Kun kaikki ensimmäiset kokeet ajetaan ennen yhtään toista koetta, budjettipysäytys jättää silti jokaisen kysymyksen vastatuksi kerran kummassakin versiossa.
11. **Kokeile hiekkalaatikossa.** Käytä paikallisia kloonauksia ilman etäpalvelinta, ei MCP-palvelimia ja vain luku -työkaluja, jotta mikään testi-istunto ei voi tehdä pushia, julkaista tai kirjoittaa minnekään.
12. **Aliagentit eivät voi korvata tuoreita istuntoja.**
    - Aliagentti työskentelee vanhemman kansiossa, saa ohjeet kuten vanhempi ja perii sen kehyksen.
    - Vain erillinen päätön istunto näyttää, miten uusi istunto käyttäytyy tietyllä tietämyskannalla, ja vain se raportoi tarkat tokeninsa ja kustannuksensa.
13. **Ole rehellinen säästöstä.**
    - Pääkeskustelussa ohjetiedosto luetaan välimuistista, mikä maksaa murto-osan sentistä pyyntöä kohden, joten säästö siellä on pieni.
    - Se on suurempi siellä, missä monta agenttia käynnistyy tai välimuisti kylmenee, ja jokainen istunto saa lisää kontekstitilaa.
    - Emme lupaa laadun paranemista.
    - Tilauksella emme voi sanoa, kuinka paljon hitaammin rajat kuluvat.
14. **Suuri hyöty on jako. Tiivistys on korjaus.**
    - Kummassakin mittaamassamme projektissa jako leikkasi aina ladatun tekstin 86% ja 69%.
    - Huolellinen tiivistys sai 0.6% ja 2.2%.
    - Sen arvo on oikeellisuus: vanhentunut teksti, ristiriidat ja väärät viittaukset poistuvat.
15. **Työskentele siis tässä järjestyksessä:**
    1. tarkista;
    2. jaa, kun ydin ylittää kokorajansa ja suuri osa siitä kuuluu vain yhdelle aiheelle;
    3. siivoa sitten, käsin tai ohjatusti.
16. **Kartan rivistä maksetaan jokaisessa istunnossa.** Anna sille vain tiedosto ja sen laukaisin. Yhdessä jaossamme kuvaus jokaisella rivillä maksoi 6 KB seitsemästä rivistä.
17. **Toista muutosloki.** Rivitarkistus ei huomaa muutosta, joka ulottuu usealle riville. Kun jokainen kirjattu muutos tehdään vanhaan tekstiin, tuloksen on oltava uusi teksti täsmälleen.
18. **Jako ei vahingoittanut laatua oikeissa koodaustehtävissä.** 22 oikeassa tehtävässä ja 44 lyhyessä kysymyksessä kahdessa projektissa jaettu versio rikkoi enintään 0.25 sääntöä enemmän ajoa kohden, eikä koskaan ohittanut sääntöä johdonmukaisesti. Kaksi sen laukaisimista ei lauennut tehtävälle, jonka ne olisi pitänyt kattaa; tarkensimme ne, ja uusinta-ajo luki molemmat tiedostot.
19. **Se, säästääkö jako rahaa, riippuu siitä, mitä tehtävä lukee takaisin.** Säästö on se, mikä lähtee ytimestä; kustannus on se, mitä tehtävä lukee takaisin, plus kierros kutakin lukemaansa tiedostoa kohden. Kun 136 KB lähti ytimestä, oikeat tehtävät maksoivat 20% vähemmän. Kun 35 KB lähti ytimestä ja kaksi sen pientä tiedostoa luettiin jokaisessa ajossa, ne maksoivat 15% enemmän.
20. **Pidä ytimessä se, mitä useimmat tehtävät tarvitsevat, ja yhdistä yhdessä luettavat pienet tiedostot yhdeksi.** Pieni tiedosto, jonka jokainen tehtävä lukee, ei säästä mitään: se päätyy kontekstiin joka tapauksessa ja maksaa lisäksi kierroksen.

### Esimerkki 1: ensimmäinen jako (tämä repositorio, marraskuu 2026)

> Tämä repositorio pitää ohjetiedostonsa, aihetiedostonsa ja optimoinnin työkansion paikallisina (git-ohitettuina), joten tässä nimetyt tiedostot eivät ole GitHubissa. Se on epätavallista: useimmat projektit jakavat tietämyskantansa repositoriossa, ja modin init tekee niin oletuksena.

Kaikki luvut tulevat yhdestä repositoriosta, Claude Opus 5.5:llä käyttäjän asetuksilla ja API-hinnoin. Tilauksella sama työ lasketaan sen sijaan käyttörajoihin.

| | Ennen | Jälkeen |
|---|---|---|
| Aina ladattu ohjetiedosto | 91 340 tavua | 12 740 tavua (ydin) ja 13 aihetiedostoa, 3–11 KB |
| Minimaalisen päättömän ajon kehotetokenit | 71 962 | 42 031 (**29 931 vähemmän latausta kohden**) |
| Kokeen pistemäärä, yllä olevien opetusten korjausten jälkeen | 0.96 | **1.00** |
| Kokeen kustannus kysymystä kohden (keskiarvo) | $0.214 | **$0.12** (44% vähemmän), 5.5 kierroksella 3.1:n sijaan |

- **Kehotetokenien luku on karkea yläraja.** Se tulee yhdestä ajosta kummallakin puolella. Nettosäästö latausta kohden on noin 29 900 tokenia miinus se, mitä tehtävä lukee aihetiedostoista.
- **Claude Code kirjoittaa kehotteen välimuistinsa tunnin eliniällä.** Opus 5.5:llä se maksaa $8 miljoonalta tokenilta, kaksi kertaa syöttöhinnan. Ajon kustannus vastasi tätä sentilleen. Kylmäkäynnistys maksaa siis noin $0.24 vähemmän pienemmällä ytimellä.
- **Malli luki aihetiedoston, johon kysymys kuului, 74–76%:ssa ajoista.** Siellä, missä se ei lukenut, se vastasi enimmäkseen silti oikein ytimestä tai koodista.
- **Kokeen 60 kysymystä ovat lyhyitä kysymys-vastaus-tehtäviä.** Pitkä työistunto voi näyttää toisenlaisen suhteen.

**Mitä sen selvittäminen maksoi:**
- **Inventaario:** kuusi rinnakkaista agenttia, yhteensä noin 796 000 tokenia, enemmän kuin aiempi arviomme koko ajolle.
- **Vahvuuden arviointi uudelleen yhdellä kertaa:** noin 164 000 tokenia.
- **Kokeen kirjoittaminen:** noin 203 000 tokenia.
- **Kaksi mittausajoa:** $0.62.
- **Koe:** noin $45, ajot, arvioinnin, savutestin ja hylkäämämme virheellisen uusintayrityksen mukaan lukien.

**Inventaarion ja kokeen kertaluonteinen kustannus on todellinen.** Se, maksaako optimointi itsensä takaisin, on mitattava oikeassa työssä, ei oletettava; viikon verran sitä on mitattu [esimerkissä 5](#esimerkki-5-viikko-oikeaa-työtä-jaon-jälkeen-marraskuu-2026).

### Esimerkki 2: saman tietämyskannan tiivistys (marraskuu 2026)

Kaksi päivää jaon jälkeen tietämyskanta oli kasvanut 115 KB:iin. Ajoimme sille vaiheen 2 huolellisesti, kuten [menetelmä](#menetelmä) kuvaa, hiekkalaatikkokopiossa: yksi mallikutsu tiedostoa kohden, kukin palautti uuden tekstin ja sen muutoslokin.

Mitä siitä tuli:
- **44 muutosta:** 16 viitettä nimeää nyt tiedoston, 14 toistoa muuttui osoittimeksi tiedostoon, jossa sääntö on, 9 vanhentunutta kohtaa ja 5 monisanaista.
  - Yksi vanhentuneista kohdista oli todellinen virhe ytimessä: se laski yhä kielet ajalta ennen yhden lisäämistä.
- **Vain 0.6% pienempi** (654 tavua 114 KB:sta). Ydin ei lyhentynyt lainkaan. Hyöty on laatu, ei tokenit.
- **Tietämyskannan tarkistus oli ennustanut tämän.** Se tarkistus on nyt `forge-kb-check`-skilli (katso [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md)). Sen arvio ytimestä oli "siisti käsin", ei "jaa osiin" eikä "tiivistä".
- **1 162 inventaariokohteesta 28:n sanamuotoon koskettiin.** Riippumaton läpikäynti löysi niistä 27 uudesta tekstistä, uudelleensanoitettuina tai yhdistettyinä. 28. oli historian lause, poistettu tarkoituksella ja kirjattu. Yhtään sääntöä ei heikennetty.
- **Jätimme täyden kokeen väliin.** Oman sääntömme mukaan se ajetaan vain tiedostoille, jotka pienenevät vähintään 10%, eikä yksikään pienentynyt.
- **Kustannus:** $7.90 (inventaario siitä, mitä oli lisätty jaon jälkeen $1.45, tiivistys $5.56, riippumaton tarkistus $0.89).

**Mitä opimme:** vasta jaetun, käsin ylläpidetyn tietämyskannan tiivistys hyödyttää vähän. Odotimme sen kannattavan sellaisella, joka oli kasvanut valvomatta pitkään. Toisessa, suuremmassa projektissa se ei kannattanut sekään (alla).

### Esimerkki 3: toinen, suurempi projekti (marraskuu 2026)

Kokeilimme samoja vaiheita toisen, suuremman projektin kopiolla. Se on yksityinen, joten tässä annetaan vain lukuja; sen tiedostot, inventaariot ja raportit pysyvät hiekkalaatikossa. Sen ytimen ohjetiedosto oli kasvanut 50.8 KB:iin, 3.3 kertaa 15 KB:n oletuskokorajan. Sen aihetiedostoissa oli vielä 1.56 MB.
- **Vaihe 1 ytimelle** (siirto sanasta sanaan uusiin aihetiedostoihin):
  - Jakokartta tuli tietämyskannan tarkistuksen kahdesta ajosta, yhdistettynä ja ratkaistuna yhdellä mallikutsulla. Skripti siirsi sitten tekstin.
  - **Ydin pieneni 50.8 KB:sta 15.5 KB:iin (−69%).** Seitsemän uutta aihetiedostoa otti loput, ja rivitarkistus löysi kaikki 368 riviä.
  - Tarkistuksen arvio muuttui "jaa vielä pienemmiksi" -arviosta "siisti"-arvioksi.
- **Virhe matkalla.** Ensimmäisessä yrityksessämme ydin tuli 19.3 KB:ksi, koska jokaisella kartan uudella rivillä oli pitkä kuvaus: 6 KB seitsemästä rivistä. Kartan rivistä maksetaan jokaisessa istunnossa, joten nyt se sisältää vain otsikon ja laukaisimen.
- **Vaihe 2, huolellinen, yhdelle 25 KB:n aihetiedostolle: vain 2.2% pienempi.**
  - 7 muutosta: 3 toistoa ja 4 vanhentunutta kohtaa. Yksi niistä oli todellinen ristiriita: vanha sääntö myöhempää päätöstä vastaan, jonka tarkistus oli myös raportoinut. Myöhempi päätös jäi, ja muutos kirjattiin.
  - Tiedoston 216 inventaariokohteesta 9:n sanamuotoon koskettiin: 7 on paikallaan, ja 2 poistettiin tarkoituksella.
- **Parempi tarkistus.** Rivitarkistuksemme merkitsi 3 riviä kirjaamattomiksi. Vain kunkin loppu oli muuttunut, ja kirjattu muutos ulottui usealle riville. Siksi toistamme nyt myös lokin. Se tuotti uuden tekstin täsmälleen, tässä ja kaikille ensimmäisen repositorion 14 tiedostolle.
- **Kustannus:** $4.73 (jakokartta $1.06, tarkistus $0.45, vaihe 2 $3.22).

**Mitä kumpikin projekti osoittaa:**
- jako toi suuren hyödyn: −69% aina ladatusta tekstistä tässä, −86% ensimmäisessä repositoriossa;
- huolellinen tiivistys sai tokeneissa vähän kummassakin (0.6% ja 2.2%).

Yllä olevat opetukset 14–17 tulevat näistä kahdesta projektista.

### Esimerkki 4: käyttäytymistestit oikeilla koodaustehtävillä (marraskuu 2026)

Esimerkin 1 koe esitti lyhyitä kysymyksiä. Tämä testi antoi saman tietämyskannan molemmille rakenteille oikeita koodaustehtäviä: sama commit, sama kehote, Claude Opus 5.5 high-effortilla, kukin tehtävä kahdesti rakennetta kohden, kukin ajo tuoreessa päättömässä istunnossa omassa git-työpuussaan.

- **Kaksi rakennetta:**
  - **yksi tiedosto:** ydin, jonka perään jokainen aihetiedosto on liitetty sanasta sanaan; rivitarkistus todisti jokaisen rivin olevan paikallaan;
  - **jaettu:** ydin karttoineen ja aihetiedostot sen vieressä.
- **Mitä mittasimme:**
  - **Toimiiko se:** projektin omat tarkistukset (tässä tyyppitarkistus, validointi ja yli 711 testiä; toisessa projektissa sen rakennus ja testit).
  - **Noudattiko se sääntöjä:** 8–12 säännön lista tehtävää kohden, kirjoitettu ennen ajoja, arvioituna sokkona mallikutsulla, joka näki diffit satunnaisilla kirjaimilla.
  - **Mitä se maksoi,** ja ajon suurin konteksti.
  - **Mitkä aihetiedostot se luki.**
- **Arviosääntö kiinnitettiin etukäteen.** Jako "kannattaa", jos se rikkoo enintään 0.5 sääntöä enemmän ajoa kohden, ei koskaan ohita sääntöä johdonmukaisesti (rikottu molemmissa sen ajoissa, kun yhden tiedoston versio ei rikkonut sitä kummassakaan), toimii yhtä hyvin ja ei maksa enempää.

| | Tämä repositorio | Toinen projekti |
|---|---|---|
| Ydin, yksi tiedosto / jaettu | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Lähti ytimestä | 136 KB | 35 KB |
| Lyhyet kysymykset (kustannus) | −44% (koe, Esimerkki 1) | −18%; kumpikin rakenne antoi 1 heikomman vastauksen 22:sta |
| Oikeat tehtävät | 3 tehtävää × 2 rakennetta × 2 ajoa | 2 tehtävää × 2 rakennetta × 2 ajoa |
| Oikeat tehtävät, kustannus | **−20%** | **+15%** |
| Oikeat tehtävät, suurin konteksti | −29% | +9% |
| Rikotut säännöt ajoa kohden, jaettu miinus yksi tiedosto | +0.17 | +0.25 |
| Johdonmukaiset ohitukset | ei yhtään | ei yhtään |
| Toimii | kaikki 12 ajoa läpäisivät jokaisen tarkistuksen | jokainen ajo arvioitiin "hyväksi" |
| **Arvio** | **kannattaa** | **ei kannata, pelkästään kustannusten perusteella** |

**Miksi kustannus kääntyi:**
- Tässä repositoriossa tehtävä luki 4 tai 5 aihetiedostoa, 27–46 KB, paljon vähemmän kuin 136 KB, jotka jako oli ottanut pois ytimestä.
- Toisessa projektissa vain 35 KB oli lähtenyt ytimestä. Backend-tehtävä luki 6 tai 7 tiedostoa takaisin yksi kerrallaan ja tarvitsi 12–22 lisäkierrosta. Jokainen kierros lukee välimuistissa olevan kontekstin uudelleen: 1.35 miljoonaa välimuistitokenia 1.0 miljoonan sijaan.
- Kaksi pientä sääntötiedostoa, noin 3 KB kumpikin, luettiin kaikissa neljässä jaetun version ajossa, backendissä ja frontendissä. Käytännössä jokainen tehtävä tarvitsee ne; ytimessä ne olisivat maksaneet vähemmän.
- Lyhyissä kysymyksissä jako oli halvempi kummassakin projektissa, koska kierroksia on vähän ja jokainen kutsu kantaa pienempää ydintä.

**Kaksi laukaisinta ohitti, sitten korjattu.** Tässä repositoriossa kahta aihetiedostoa ei luettu kummassakaan siihen kuuluneen tehtävän ajossa: yksi tehtävä muutti olemassa olevaa koukkua lisäämättä uutta, toinen muutti rivin, jonka piirtää myös paneelin toinen ulkoasu. Kumpikaan ei aiheuttanut enempää rikottuja sääntöjä kuin yhden tiedoston versio. Laajensimme molemmat laukaisimet nimeämään nämä tapaukset, ja molempien tehtävien uusinta-ajo luki molemmat tiedostot ($4.10).

**Virheet mittauksessa:**
- **Arvioija leikkasi pitkät diffit.** Yhden tehtävän diffit olivat noin 140 KB, koska kielen sanat ovat yhdellä pitkällä rivillä, ja arvioijamme leikkasi syötteensä 60 KB:iin. Aluksi kaikki sen tehtävän ajot arvioitiin 5 rikotulla säännöllä, koska diff "ei näyttänyt" työtä. Ajaja nyt yhdistää pitkän muuttuneen rivin vanhaan versioonsa avaimen perusteella ja näyttää vain muuttuneet merkinnät (noin 31 KB, mitään ei leikattu). Se tehtävä arvioitiin uudelleen.
- **Koneellinen tarkistus oli liian tiukka.** Se odotti muuttunutta kielitiedostoa. Yksi ajo käytti sen sijaan olemassa olevaa sanaa, minkä sokkoarvioija aivan oikein hyväksyi.
- **Kuivan ajon tulos oli oikeiden tulosten kansiossa,** joten oikea kierros olisi ohittanut sen kysymyksen. Kuivat ajot kirjoittavat nyt omaan kansioonsa.
- **Prosessivirhe, ei tietoaukko:** uusinta-ajossa yksi ajo ei ajanut tyyppitarkistusta viimeisen muokkauksensa jälkeen ja jätti tyyppivirheen omaan uuteen testiinsä. Sääntö, jonka se rikkoi, on ytimessä, kummassakin rakenteessa.

**Kustannus:** noin $65 API-hinnoin: oikeat tehtävät ja niiden arviointi $26.0 täällä ja $19.6 toisessa projektissa, lyhyet kysymykset $13.7, laukaisimien uusinta-ajo $4.10 ja valmistelu noin $1.6.

**Mitä se tarkoittaa työkalulle:** jako on turvallinen laadulle, mutta sen säästö on arvioitava ennen jakoa. Arvio punnitsee sitä, mikä lähtee ytimestä, sitä vasten, mitä projektin tehtävät lukisivat takaisin. Osa, jota useimmat tehtävät tarvitsevat, jää ytimeen, ja yhdessä luettavat pienet osat menevät yhteen tiedostoon.

### Esimerkki 5: viikko oikeaa työtä jaon jälkeen (marraskuu 2026)

Kohdan [Säästön arviointi](#säästön-arviointi) ennusteen piti olettaa, kuinka monta aihetiedostoa konteksti lukee ja kuinka monta kierrosta se lisää. Viikko [esimerkin 1](#esimerkki-1-ensimmäinen-jako-tämä-repositorio-marraskuu-2026) jaon jälkeen toistimme sen viikon oikean työn tässä repositoriossa sen paikallisista tallenteista, ilman mallikutsua. Jokainen malli-iteraatio lasketaan sellaisena kuin se ajettiin, ja sen kontekstissa ovat ydin ja siihen mennessä luetut aihetiedostot. Sitä vastaan asetetaan yhden tiedoston ydin, joka kantaa jokaista aihetiedostoa jokaisella iteraatiolla, sillä hinnalla, jonka kyseinen iteraatio maksoi kehotteestaan.

| | Viikko oikeaa työtä (2026-11-22 – 2026-11-29) |
|---|---|
| Kontekstit, jotka kantavat tietämyskantaa | 125: 34 pääistuntoa tiivistysten välillä, 82 aliagenttia, 9 workflow-agenttia |
| Malli-iteraatiot | 5 339 |
| Niiden todellinen kustannus API-hinnoin | $603.74, ja advisorille $22.78 |
| Iteraatiot, jotka kirjoittivat kehotteen välimuistiin | 6.7% (3.4% niinä kahtena päivänä, jotka ennuste toisti) |
| Pääistunnon lukemat aihetiedostot | keskimäärin 2.5, mediaanina 1; ei yhtään puolessa niistä |
| Aliagentin lukemat aihetiedostot | enintään 1; ei yhtään 34:ssä 91:stä |
| Kierrokset, jotka vain lukivat aihetiedostoja | 29, 0.5% iteraatioista, $3.20 |
| **Jaon nettosäästö** | **$122.61, 20.3% todellisesta kustannuksesta** (32.6% ylärajana, jokainen aihetiedosto nykyisessä koossaan) |

- **Kolmesta viiteen kertaa niin paljon kuin ennuste,** joka antoi 4–6%. Ero tulee kylmäkäynnistyksistä: uudet aliagentit ja pitkän tauon aikana vanhentunut välimuisti kirjoittivat koko kehotteen välimuistiin kaksi kertaa niin usein kuin niinä kahtena päivänä, jotka ennuste toisti. Kirjoitus maksaa samoista tokeneista 25–40 kertaa lukemisen verran.
- **Lukemisia oli vähän.** Puolet pääistunnoista ei lukenut yhtään aihetiedostoa, ja kierrokset, jotka vain lukivat sellaisen, olivat 0.5% työstä. Kumpikaan ennusteen nimeämistä riskeistä ei toteutunut koko viikon aikana.
- **Osuus liikkuu työn mukana.** Kuuden päivän jälkeen se oli 23.8%. Viimeisen päivän pitkä pääkeskustelu, jonka konteksti oli useita satoja tuhansia tokeneita, kantoi tietämyskantaa pienenä osana kehotettaan, ja neljätoista käännösagenttia luki kukin yhden aihetiedoston.
- **Rajoitukset:** aihetiedostot kasvoivat viikon aikana, ja niiden koko kullakin hetkellä on arvioitu suoralla viivalla kolmen mitatun pisteen välillä; viikko ei ollut keskimääräinen (paljon aliagentteja, live-tarkistuksia, käännöksiä); ja mittaus koskee kustannusta, ei laatua, jonka esimerkki 4 mittasi.

### Optimoijan tase

`forge-kb-optimize`-skilli (0.2.0) rakentaa esimerkin 4 opetuksen sisäänsä. Ennen kuin se ehdottaa jakoa, se arvioi taseen projektin yhdelle istunnolle:
- **Otos:** projektin uusimmat 30 pyyntöä sen paikallisista tallenteista. Malli sanoo, mitkä suunnitelluista tiedostoista kukin tehtävä lukisi; tehtävä, jonka teksti ei kerro aiheestaan mitään, jätetään pois. Ilman kirjattua työtä malli kirjoittaa itse 15 tyypillistä tehtävää.
- **Hyöty:** jokainen siirretty tiedosto säästää tokeninsa jokaisella sellaisen istunnon pyynnöllä, joka ei lue sitä.
- **Kustannus:** istunto, joka lukee sen, maksaa **4 lisäkierrosta**, joista kukin lukee istunnon kontekstin uudelleen; ja jokaisen uuden tiedoston kartan rivi ladataan jokaiseen istuntoon.
- **Säännöt:** tiedosto, jonka puolet tehtävistä lukisi, jää ytimeen; yhdessä luettavat pienet tiedostot yhdistetään yhdeksi.
- **Arvio:** jako ehdotetaan, kun nettosäästö on 10% siitä, mitä ydin maksaa istunnolle.

**Kalibrointi, ilmainen, esimerkin 4 ajoilla.** Jokainen ajo laskettiin yhdeksi otoksen tehtäväksi niillä tiedostoilla, jotka se todella luki:

| Lisäkierroksia lukemista kohden | Tämä repositorio | Toinen projekti |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: jaa** | **−4.7%: jätä** |
| 6 | +52% | −26% |

- 4 on pienin kokonaisluku, joka antaa molemmille projekteille niiden mitatun merkin. Itse ajot veivät 1.8 ja 2.9 lisäkierrosta lukemista kohden.
- Sääntöjä soveltaen toinen projekti piti kaksi aina luettua sääntötiedostoaan ytimessä eikä ehdottanut jakoa. Tämän repositorion kolme koodaustehtävää muuttivat kaikki paneelia, joten kolme aihetiedostoa luettiin jokaisessa ajossa, ja säännöt olisivat pitäneet ne ytimessä.
- **Oikean työn otos on tärkeä.** Tämän repositorion omissa kirjatuissa istunnoissa (24 kappaletta) yhtäkään aihetiedostoa ei lukenut yli 21% istunnoista. Kolme tehtävää, jotka kaikki koskevat samaa aluetta, on huono otos.

**Validointi** (päättömät ajot, $3.23):

| Tapaus | Tulos |
|---|---|
| Tämän repositorion vanha yhden tiedoston ydin (91 KB) | "jaa osiin", +49.6%: ydin 89.5 → 10.3 KB, 8 uutta tiedostoa; kirjoitus siirsi 509 / 509 riviä sanasta sanaan |
| Toisen projektin alkuperäinen ydin (50.8 KB) | "jätä ennalleen", +6.2%: säännöt, joita jokainen tehtävä tarvitsee, jäivät ytimeen; neuvo on nostaa kokorajaa |
| Pieni, siisti tietämyskanta (2.9 KB) | ei mitään jaettavaa; täysi läpikäynti ei löytänyt korjattavaa |
| Tämän repositorion jaettu tietämyskanta | siivous korjasi tarkistuksen 4 vanhentunutta viitettä 2 muutoksella; loki toistui täsmälleen |

Neljä pientä vikaa, jotka ajot näyttivät, korjattiin: skripti käynnistettiin väärällä kuorityökalulla, aliagentti yritti kuorikomentoa lukemisen sijaan, tyhjän muutoslistan viesti oli epäselvä, ja lista näytti pitkän rivin ensimmäiset 80 merkkiä, joten sen keskellä oleva muutos ei näkynyt.

**Kokorajansa ylittävät aihetiedostot (0.2.1).** Toisessa projektissa ydin oli jaon jälkeen kunnossa, mutta sen aihetiedostot olivat kasvaneet 1.7 MB:iin, niistä 14 yli 25 KB:n kokorajansa, eikä mikään painike koskenut niihin. Optimoija jakaa nyt nekin, yhden tason verran ja osioittain, kuten eräs istunto oli ensin tehnyt käsin käyttäjän pyynnöstä. Mitä projekti sekä sen validointi ja live-tarkistus ennen tuota käsin tehtyä jakoa otetulla kopiolla osoittivat:
- **Ytimen tilalla on merkitystä.** Kopiolla ensimmäinen suunnitelma säilytti jokaisen käsin tehdyn jaon siirron ja meni paljon pidemmälle: 62 uutta tiedostoa, joiden karttalauseet olisivat vieneet ytimen yli sen kokorajan. Neljä sen kohdista kirjoitettiin. Kun mallille sittemmin kerrottiin, paljonko tilaa ytimessä on, seuraava suunnitelma ehdotti 7 uutta tiedostoa: ydin kasvoi 19.1:stä 19.6 KB:iin, 20 KB:n rajansa sisällä. Rajan ylittävistä 13 tiedostosta se jakoi 5 ja piti 8 kokonaisena, kunkin perusteluineen (yksi osio ilman alaosioita, tai yksikään kirjattu istunto ei lukenut sitä).
- **Aihetiedoston jako säästää vähän tokeneita.** Aihetiedostosta maksetaan vain, kun tehtävä lukee sen. Kaikki 5 jakoa arvioitiin pieneksi tappioksi, 8k:n ja 128k:n tokenin välillä istuntoa kohden ($0.00–0.03), ja ne ehdotettiin pelkän kokorajan vuoksi. Kokorajalla on silti syynsä: Claude Coden Read-työkalu palauttaa kerralla noin 25k tokenia, joten suurempaa tiedostoa ei koskaan lueta kokonaan.
- **Tarkistus kiersi kehää.** Projektissa se laski käsin tehdyn jaon jälkeen 67 toistoa: 42 oli otsikoita, jotka jako jättää paikalleen tarkoituksella, 4 oli uusien tiedostojen alkurivejä, 1 oli siirretyn osion viittaus, 19 oli samanmuotoisia merkintöjä, jotka siivous oli jo kahdesti jättänyt ennalleen, ja 1 oli todellinen toisto, joka jätettiin tarkoituksella. Tarkistus jättää nyt otsikot ja alkurivit pois, ja löydös, jonka siivous jättää ennalleen, kirjataan ja jätetään arvion ulkopuolelle, kunnes sen teksti muuttuu. Kopiolla arvio vakiintui korjausten jälkeen yhdellä siivouksella.
- **Yksi kierros, ei kaksi.** Ensimmäinen live-suunnitelma jätti jakonsa jälkeen 5 tiedostoa rajan yli, joten seuraava tarkistus pyysi uutta suunnitelmaa. Jaon, joka jättää tiedoston rajan yli, on nyt joko jaettava edelleen tai kerrottava, miksi tiedosto pysyy kokonaisena, ja jako, jonka käyttäjä jättää pois, kirjataan kokonaisena pidetyksi.
- **Kustannus:** validointi kopiolla, $11.21 päättömissä ajoissa; live-tarkistus, noin $5.

### Tämän kokeen rajat

- **Yksi malli.** Koe esitti lyhyitä kysymyksiä; käyttäytymistesti (Esimerkki 4) antoi oikeita koodaustehtäviä, mutta vain 2 tai 3 tehtävää projektia kohden, kukin ajettuna kahdesti rakennetta kohden.
- **Koe ajettiin vain ensimmäisessä repositoriossa.** Toinen projekti tarkistettiin koneellisesti ja riippumattomalla mallin läpikäynnillä, ja se osallistui käyttäytymistestiin.
- **Vaihe 2 on ajettu** huolellisesti, ensimmäisen repositorion jaetulle tietämyskannalle ja yhdelle toisen projektin aihetiedostolle.
- **Säästöarvio on ennuste menneestä työstä,** ei mittaus uudella rakenteella tehdystä työstä.
- **Arvioija on itsekin malli.**
- **Optimoijan tase on kalibroitu kahdella projektilla** ja kourallisella ajoja. Jaon jälkeen tarkistuksen "Topic file reads" -osio mittaa todelliset lukemiset.
- **Seuraavaksi:** oikeat työistunnot uudella rakenteella, mitattuna paikallisista tallenteista.

### Minne data menee

- **Kaikki ajetaan koneellasi,** oman Claude Codesi kautta. Mallikutsut ovat ne, jotka Claude Code tekee puolestasi; modi ei lähetä mitään minnekään muualle.
- **Säästöarvio** vain lukee Claude Coden paikallisia projektin tallenteita eikä tee mallikutsua.
- **Varmuuskopiot, inventaariot, raportit, arviot ja kokeen tulokset** pysyvät projektissa (`AI/.kb/`).
- **Menettely ei tee committia eikä pushia.**
- **Sama pätee modin skilleihin** (katso [PRIVACY.md](../PRIVACY.md)).

## Tokenidieetti

### Ongelma

Jokainen pyyntö kantaa istunnon työkalut, ei vain keskustelua: sisäisten työkalujen kuvaukset, rivin jokaiselle tarvittaessa ladattavalle työkalulle (useimpien MCP-palvelimien työkalut), MCP-palvelimien ohjeet, skillien listan ja omat agentit. Kehotteen välimuisti tekee tästä edullista ensimmäisen pyynnön jälkeen, ei ilmaista: se luetaan välimuistista jokaisella pyynnöllä, kirjoitetaan uudelleen aina, kun istunto tai agentti käynnistyy tai välimuisti vanhenee, ja jokainen aliagentti kantaa oman kopionsa. Tietyssä projektissa suurta osaa siitä ei koskaan käytetä.

### Mitä mittasimme ensin

Claude Coden paikalliset tallenteet kirjaavat keskustelun rinnalle kunkin pyynnön muodon: sen järjestelmälohkot, sen täyden työkalulistan ja listat, jotka se liittää mukaan. Siksi sen, mitä projekti kantaa ja mitä se käyttää, voi mitata ilmaiseksi, ilman pyyntöä API:lle.

Mittaamassamme repositoriossa (30 vuorovaikutteista istuntoa kymmenen päivän aikana, noin 12 900 pyyntöä) uusin pyyntö kantoi:

| Mitä jokainen pyyntö kantaa | Koko | Ei koskaan käytetty noissa istunnoissa |
|---|---|---|
| Työkalujen skeemat (21) | ~24.2k tokenia | 4 sisäistä työkalua, ~3.6k tokenia |
| Tarvittaessa ladattavien työkalujen lista (366 nimeä) | ~3.9k tokenia | 15 kokonaista MCP-palvelinta, noin 110 työkalua, ~1.2k tokenia |
| MCP-palvelimien ohjeet (5) | ~2.2k tokenia | kaikki |
| Skillien lista (47) | ~6.1k tokenia | 42 niistä |
| Omien agenttien lista (7) | ~1.1k tokenia | useimmat |

Noin 4.8k tokenia pyyntöä kohden voitaisiin jättää turvallisesti pois (käyttämättömät sisäiset työkalut ja käyttämättömien palvelimien rivit), noin 7k palvelimien ohjeineen. Noin 9 000 pyynnöllä viikossa ja käytetyn mallin välimuistin lukuhinnalla se on karkeasti $9–13 viikossa, plus välimuistin kirjoitus istuntoa kohden. Se on alaraja: aliagentit kantavat samat työkalut.

Samat tallenteet näyttävät, kuinka usein agentti jumittui: 142 vuorovaikutteisen istunnon yli 24 projektissa samalla koneella silmukkasääntömme toisto nosti **0.28 "näyttää jumittuneen" -ikkunaa 10 istuntoa kohden**. Neljästä kolme oli todellisia (sama MCP-aikakatkaisu neljä tai viisi kertaa), yksi rajatapaus. Eikä se löytänyt melkein lainkaan opittavan arvoista ympäristötietoa (puuttuva ohjelma ja toimiva muoto): yhtäkään ei vahvistettu kolmessa istunnossa. Otos on yhden huolellisen ihmisen työtä, enimmäkseen suurella mallilla; muut voivat nähdä enemmän kumpaakin.

Siksi ennen rakentamista kiinnitimme päätösluvut: silmukkamerkki saisi äänen ja ilmoituksen vain, jos jumittuneita ikkunoita olisi yli yksi 10 istuntoa kohden, ja ympäristötiedot rakennettaisiin vain, jos ne muodostuisivat kolmanneksessa projekteja, joissa on viisi istuntoa tai enemmän. Kumpikaan ei toteutunut: rakennettiin vain silmukkamerkin laskuri, ja tiedot odottavat.

### Mitä työkalun pois jättäminen tekee välimuistille

Tarkistimme päättömillä ajoilla pienellä mallilla, yhteensä noin $0.04:

- **Modi voi ottaa työkalun pois istunnosta** (sen `tool.list`-koukku): seuraava pyyntö kantaa 3 skeemaa vähemmän tai MCP-palvelimen kohdalla sen työkalujen rivit tarvittaessa ladattavien listassa (92 nimeä 111:n sijaan). Palvelimien ohjeet jäävät: ne voi vain mitata.
- **Käynnissä oleva keskustelu pitää jo ilmoittamansa työkalut** seuraavaan tiivistykseensä asti, ja sen välimuisti säilyy. Työkalut, jotka vain listattiin, poistuvat listasta seuraavalla kierroksella, keskusteluun liitetyllä lyhyellä huomautuksella, ei uudelleenkirjoituksella.
- **Jatkettu keskustelukaan ei kirjoita välimuistiaan uudelleen.**
- **Yksi rivi tarvittaessa ladattavien listassa maksaa 10–11 tokenia** (40–45 merkkiä).

Siksi työkalut jätetään pois vain painalluksesta, ja sivu sanoo, että muutos tulee voimaan seuraavasta istunnosta tai tiivistyksestä alkaen.

### Milloin työkalua ehdotetaan

Työkalua ehdotetaan vain, kun sen viimeisimmästä käytöstä lähtien vähintään 10 vuorovaikutteista istuntoa vähintään 14 päivän aikana meni ilman sitä; harvinainen työkalu, jota on kallista kaivata, vaatii kolminkertaisen määrän. Työpintaa, ihmisen omia työkaluja ja verkkoa ei koskaan ehdoteta.

**Opetus rakentamisesta:** mittaus pitää uusimmat 30 istuntoa, ja vilkas projekti täyttää 30 istuntoa noin viikossa (kymmenessä päivässä repositoriossamme, kahdeksassa toisessa). Siksi "14 päivää" ei voisi koskaan täyttyä, eikä mitään olisi koskaan ehdotettu. Koko historia on liian suuri luettavaksi yhä uudelleen (useita satoja megatavuja muutamaan gigatavuun tallenteita projektia kohden). Korjaus pitää sen sijaan pientä kirjanpitoa: jokainen luettu istunto päivänsä mukaan ja kunkin työkalun viimeinen käyttöpäivä, 60 päivän ajan. Se täytetään samalla inkrementaalisella lukemisella, ja se antaa näytön ulottua useammalle päivälle kuin ikkuna. Tuoreessa asennuksessa ensimmäinen ehdotus tulee, kun kaksi viikkoa historiaa on kertynyt.

**Mitä näimme livenä:**

- Mittaus luki 362 MB tallenteita noin kahdessa sekunnissa; seuraava luku, kun mitään uutta ei ollut, oli välitön.
- Pois jätetty työkalu katosi uuden istunnon työkalulistalta: moottorin loki sanoi `6 removed`, ja kontekstijaottelun MCP-työkalujen määrä laski pois jätetyn palvelimen viidellä työkalulla.
- Kytkin vaikuttaa heti: kun työkaluja on jätetty pois, modin käynnistys tai uudelleenlataus pyytää moottorilta istunnon työkalut uudelleen; määrä kävi edestakaisin kahden luvun välillä kytkintä käännettäessä.
- Kaksi moottorin käyttäytymistä muokkasi koodia: moottori pyytää työkalulistan enintään kerran kierroksella, joten heti pois jättämisen jälkeen palautettu työkalu palaa vasta seuraavalla kierroksella; ja modin oma työkalulistan luku ohittaa modin oman koukun, joten mittaus jättää pois sen, mitä on jätetty pois, omasta kirjanpidostaan.

### Sääntöjen näyttö tietämyskannalle

Tietämyskannan oppiminen voi nyt antaa komentoa tai ympäristöä koskevalle säännölle tunnistimen: mallit kuorikomennoille ja niiden tulosteelle sille, milloin sääntö on merkityksellinen, milloin se piti ja milloin ei. Oppimisen skripti ottaa tunnistimen vain, kun se piti vähintään kahdessa projektin istunnossa, ja tarkistus laskee kunkin uusimmista 30 vuorovaikutteisesta istunnosta (katso [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md#sääntöjen-näyttö)).

Maksullinen validointi pienellä projektilla, jossa oli ansa ($0.76 yhteensä, marraskuu 2026): kaksi istuntoa pienellä mallilla ajoi testit komennolla, joka epäonnistuu siellä, ja löysi toimivan muodon; oppiminen, suurella mallilla, kirjoitti merkinnän todisteineen ja tunnistimen, ja skripti otti sen neljän istunnon perusteella. Skillin ensimmäinen sanamuoto teki tunnistimen "kiistetty"-mallista juuri sen virheen, joka opetti säännön ja siis vahvistaa sen; sanamuoto korjattiin, ja uusinta-ajo antoi oikean tunnistimen. Kun istunnot eivät kohdanneet ansaa, oppiminen ei kirjoittanut mitään, kuten sen kynnys sanoo.

### Mitä se ei tee

Se ei kutsu mallia, ei muuta mitään ilman painallusta, ei koskaan koske käynnissä olevan keskustelun työkaluihin, ei kirjoita niille tiedostoa eikä koskaan pysäytä agenttia. Mitä se lukee ja säilyttää, on sivulla [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Tiivistys kynnyksellä

### Ongelma

Jokainen pyyntö lukee koko keskustelun kehotteen välimuistista. Tokenia kohden se on halpaa, mutta se maksetaan uudelleen jokaisella pyynnöllä, joten pitkä keskustelu maksaa enemmän joka kierroksella. Tiivistys korvaa keskustelun tiivistelmällä, ja jokainen sen jälkeinen pyyntö kantaa vähemmän. Claude Code tiivistää itse vain lähellä ikkunan rajaa (93–97%:ssa tallenteissamme) tai noin tunnin joutilaisuuden jälkeen. 1M:n ikkunassa keskustelu voi kantaa useita satoja tuhansia tokeneita kauan ennen sitä.

Tiivistyksellä on myös hintansa: tiivistelmäkutsu, uusi pohja kirjoitettuna välimuistiin, odotus (mediaanina 83 sekuntia) ja yksityiskohdat, jotka katoavat, joten Claude saattaa lukea tiedostoja uudelleen. Kysymys oli, kannattaako aikaisempi tiivistäminen, ja mistä kohdasta alkaen.

### Mitä mittasimme ensin

Claude Coden paikalliset tallenteet kirjaavat jokaisen pyynnön käytön ja jokaisen tiivistyksen tokeneineen ennen ja jälkeen. Siksi säännön saattoi toistaa ilmaiseksi, ennen kuin mitään rakennettiin:

- **Toisto:** jokainen pääkeskustelu pyyntö pyynnöltä, sääntö tarkistettuna jokaisen kierroksen lopussa. Claude Coden omat tiivistykset pysyvät paikoillaan oikeina nollauksina.
- **Lisätyn tiivistyksen hinta:** kontekstin lukeminen välimuistin lukuhinnalla, oikeiden tiivistysten mediaanin kokoinen tiivistelmä (25k tokenia) tulosteen hinnalla ja uuden pohjan kirjoittaminen välimuistiin.
- **Pohja**, se mitä pyyntö kantaa heti tiivistyksen jälkeen (enimmäkseen työkalut ja ohjeet): oikeiden tiivistysten jälkeen nähtyjen pohjien mediaani, vähintään istunnon pienin pyyntö plus tiivistelmä. Tämä on varovainen valinta; pelkän jälkimmäisen laskeminen muutti tulosta alle prosenttiyksikön.
- **Säästö:** jokainen myöhempi pyyntö jättää maksamatta tokenit, jotka tiivistys poisti, sillä hinnalla, jonka se niistä todella maksoi (välimuistista luku, välimuistiin kirjoitus tai syöte), ja advisorin kutsut samoin, omaan syötteeseensä asti.

**Mittaamamme repositorio** (60 päivää: 29 pääkeskustelua, 6 362 pyyntöä, $961 API-hinnoin advisor mukaan lukien; 26 oikeaa tiivistystä):

| Kynnys | Uudet tiivistykset | Niiden hinta | Säästö (pyynnöt + advisor) | **Netto** | Osuus kustannuksista | Lisätty odotus |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Kaikki saman koneen projektit** (131 pääkeskustelua, joista 80 1M:n ikkunassa, 78 778 pyyntöä, $11 811 API-hinnoin; 252 oikeaa tiivistystä, joista 231 Claude Coden omia), 200k tokenin suojaehdolla:

| Kynnys | Uudet tiivistykset | **Netto** | Osuus kustannuksista | Lisätty odotus |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Kiinnitimme päätösluvun ennen toistoa: ominaisuus rakennettaisiin vain, jos jokin kynnys 30%:n ja 60%:n väliltä säästäisi yli 10% pääkeskustelujen kustannuksista. Kaikki säästivät. Alle 40%:n säästö tuskin kasvaa, mutta tiivistykset ja odotus kasvavat; 50% pysyy oletuksena.

**Mitä toisto ei näe:** tiivistyksen jälkeen uudelleen luetut tiedostot, kadonneet yksityiskohdat ja vastausten laadun. Eikä työskentelevien aliagenttien odottamista, joka vain vähentää tiivistysten määrää. Luvut ovat siis rahan osalta yläraja eivätkä kerro laadusta mitään. Siksi paneelissa oli aluksi oletuksena vihje (0.2.0); versiosta 0.2.1 lähtien se tiivistää oletuksena itse, ja yksi kytkin tuo vihjeen takaisin.

### Sääntö

- **Kynnys:** osuus kontekstiikkunasta, oletuksena 50%, 20%:sta 90%:iin 5:n askelin, tai pois.
- **Suojaehto:** kontekstin on myös täytynyt kasvaa 200k tokenia viimeisimmän pohjan yli. Pohja oli toistossa 67–139k tokenia, 7–14% 1M:n ikkunasta mutta 35–70% 200k:n ikkunasta, joten ilman suojaehtoa matala kynnys tiivistäisi 200k:n ikkunan joka kierroksen jälkeen. Sen kanssa 200k:n ikkuna ei täytä ehtoja juuri koskaan, ja siellä Claude Coden oma tiivistys riittää. 1M:n ikkunassa suojaehdolla on harvoin merkitystä yli 30%:n.
- **Ei koskaan yli 90%:n:** siellä Claude Coden oma tiivistys tulee ensin.
- **Vain kierroksen lopussa, mitattuna:** ei aliagentin tai workflow-ajon työskennellessä (sen tulos tulisi jo tiivistettyyn keskusteluun), ei tiivistyksen odottaessa tai ajossa, eikä 10 minuutin sisällä edellisestä.
- **Oletuksena itse (versiosta 0.2.1 lähtien):** modi ajaa `/compact` itse, ilman ääntä tai toastia. Kun automaattinen kytkin on pois, vihje: ylätunnisteen `▾` sykkii, kontekstin sivu kertoo, mitä tiivistäminen nyt säästää pyyntöä kohden (pohjan ylittävät tokenit välimuistin lukuhinnalla), ja ääni ja toast tulevat kerran jaksossa.
- **Kaksi profiilia:** yleiset asetukset tai istunnon omat, jotka ovat oletuksena voimassa versiosta 0.2.1 lähtien. Istunto ottaa molemmista kopion alussa, joten toisessa istunnossa tehty muutos ulottuu vain uusiin istuntoihin, ja `/resume` jatkaa sillä, mitä istunnolla oli.

### Mitä live-tarkistus osoitti

Live-tarkistus 1M:n ikkunassa maksoi kaikkiaan noin $4.70, enimmäkseen kontekstin täyttämiseen:

- **Uusi istunto** alkoi 77.8k tokenista (8%), joten sen pohja oli 77.8k, eikä vihjettä voinut tulla alle noin 28%:n (pohja + 200k), kynnyksestä riippumatta.
- **Kontekstin täyttäminen** lukemalla kolme suurta lähdetiedostoa vei sen 452k tokeniin $3.42:lla. Olimme arvioineet noin 220k tokenia ja $2–2.50: tiedostonlukija numeroi jokaisen rivin, ja käännöstiedostojen teksti on tokeneiltaan tiheää, joten tulos oli 374k.
- **Vihje** tuli seuraavan kierroksen lopussa, 45%:ssa 40%:n kynnyksellä: toast, jonka mukaan tiivistäminen säästi noin $0.07 pyyntöä kohden (374k tokenia pohjan yli hintaan $0.20 miljoonalta), ääni, sykkivä `▾` ja keltainen rivi sivulla. Sitä seuraava kierros ei toistanut toastia eikä ääntä.
- **Automaattinen tiivistys** ajettiin seuraavan kierroksen lopussa, kun kytkin oli päällä: 452 567 tokenista 17 005 tokeniin 48 sekunnissa, noin $0.41:llä. Seuraava pyyntö mittasi uuden pohjan, 78.1k.

Neljä asiaa, jotka se opetti meille, kukin korjattu ennen julkaisua:

- **Modi päättää vain kierroksen lopussa**, jolloin tuore mittaus tulee ja Claude on jouten. Automaattitilan kytkeminen päälle ei tehnyt mitään ennen kuin seuraava vastaus päättyi, mikä näytti vialta. Sivun `Seuraava`-rivi kertoo nyt, mitä tulee, kun konteksti on ohittanut kohdan (`kierroksen lopussa: tiivistys`, `kierroksen lopussa: vihje` tai `saavutettu`, kun vihje on tullut), eikä vain sitä, missä kohta on.
- **Tiivistyksen ja seuraavan pyynnön välillä** pohjaa ei vielä ole. Sivu sanoi `ei vielä`, mikä luettiin virheeksi; nyt se sanoo `mitataan seuraavassa pyynnössä`.
- **Kontekstin `~`** (arvio, kunnes pyyntö mittaa sen) katosi, kun kontekstin rivi siirtyi sivulle, joten sivu näytti arvion mittauksena; se on palannut.
- **Vihjeen ääni** seurasi yleistä asetusta voimassa olevan profiilin sijaan, joten istunnon oma profiili ei voinut vaientaa sitä; nyt se seuraa profiilia, kuten toast teki.

### Mitä se ei tee

Se ei lue tiedostoja eikä tee verkkokutsuja. Ilman automaattista kytkintä se ei aja mitään: tiivistyksen vahvistat sinä. Sen kanssa se ajaa `/compact` ikään kuin kirjoitettuna, vain kierroksen lopussa, eikä koskaan agentin työskennellessä.

## Delegointivihjeet: malli ja effort osatehtäville

> **Tutkimus, päättynyt.** Mitään ei ole rakennettu. Kolme alla olevan suunnitelman vaihetta on ajettu: kantajatesti ([Mitä kantajatesti osoitti](#mitä-kantajatesti-osoitti)), mallin ja effortin tikapuut ([Mitä tikapuut osoittivat](#mitä-tikapuut-osoittivat)) ja A/B-testi realistisilla tehtävillä ([Mitä A/B-testi osoitti](#mitä-ab-testi-osoitti)). A/B-testi ei löytänyt säästöä, joten viimeistä vaihetta ei ajeta.

### Ajatus

Kun pyyntö voidaan jakaa, malli voisi antaa osia aliagenteille ja antaa kullekin osalle sopivan mallin ja effort-tason. Tiedostojen tai tietokannan läpi hakeminen ei tarvitse kyvykkäintä mallia korkeimmalla effortillaan.

Vihje tavoittaisi mallin yhdellä kolmesta tavasta (katso alla):
- pyynnön mukana, lyhyenä huomautuksena, jonka modi lisää;
- projektin ohjeissa;
- tai modi soveltaa sitä itse agentin lajin mukaan.

Tämä on kevyt vastakohta "kaikki rinnakkain" -tilalle:
- se pätee vain, kun jakaminen on järkevää;
- se käyttää vähän agentteja;
- jokainen agentti saa halvimman asetuksen, joka vielä hoitaa osansa hyvin.

### Minne raha menee

Luvut tulevat tämän repositorion paikallisista Claude Coden lokeista, API-hinnoin, ennen mitään muutosta:
- **Noin 80% kustannuksista oli pääkeskustelua,** ja noin 20% aliagentteja.
- **Yli puolet kaikista kustannuksista oli kontekstin uudelleenlukua kehotteen välimuistista.** Välimuistiin kirjoitus oli noin neljänneksen. Kaikki tuloste, ajattelu mukaan lukien, oli noin viidenneksen.
- **Aliagenttien ajattelu oli noin 4% kustannuksista.**
- **Malli ei koskaan valinnut mallia tai effortia aliagentille itse.** Jokainen aliagentti peri pääasiallisen mallin ja istunnon effortin.

Mitä tämä tarkoittaa mahdollisille hyödyille:
- **Aliagenttien effortin laskemisella on yksinään pieni katto.** Sillä on suurempi vain, jos se leikkaa myös kierroksia ja lukemista, emmekä tiedä sitä vielä.
- **Halvemmalla mallilla haku- ja tutkimusaliagenteille on suurempi katto.** Pienen mallin tokenit maksavat murto-osan suuren mallin tokeneista.
- **Delegointi, joka pitää pääkontekstin pienenä, tähtää suurimpaan lohkoon,** mutta se on hypoteesi, ei löydös. Delegointi maksaa myös jotakin: jokainen aliagentti käynnistyy kylmänä, järjestelmäkehotteen ja projektin ohjeiden kanssa.

### Kolme tapaa kantaa vihje

1. **Rivi projektin ohjetiedostossa.**
   - Claude Coden työkaluohjeet antavat mallin asettaa aliagentin effortin vain, kun käyttäjä, projektin ohjeet tai skilli pyytävät sitä, joten tämä on hyväksytty lähde.
   - Muutkin työkalut, jotka lukevat `AGENTS.md`:n, näkevät sen.
2. **Lyhyt huomautus, jonka modi liittää ihmisen kirjoittamaan kehotteeseen.** Sitä ei koskaan liitetä moottorin omiin viesteihin, ja se jää keskusteluun, joten sen oma kustannus mitataan myös.
3. **Modin oma reititys agentin lajin mukaan, ilman kehotetta:** esimerkiksi hakuagentit pienemmällä mallilla. Se ei riipu mallin harkinnasta.

Workflow käynnistetään vain, kun käyttäjä pyytää sellaista omin sanoin. Vihje voi enintään saada mallin tarjoamaan sellaista.

### Mitä mittaamme

**Hypoteesit:**
- Hakutehtäviin vastataan yhtä oikein pienemmällä mallilla tai matalammalla effortilla, paljon pienemmällä kokonaiskustannuksella.
- Kolme kantajaa eroavat siinä, kuinka usein malli asettaa mallin tai effortin siellä, missä pitäisi, ja jättää ne siellä, missä pitää.
- Vihjeen kanssa malli delegoi jakoon sopivat tehtävät eikä muita, nostamatta kokonaiskustannusta.
- Delegointi saa pääkontekstin kasvamaan hitaammin.
- Laatu ei laske.

**Vaiheet:**
1. **Kantajatesti** (tehty, katso alla): asettaako malli mallin tai effortin kunkin kantajan kanssa? Tämä vaihe ei vaadi arviointia.
   - Se vertaa myös vihjettä jokaisessa kehotteessa vihjeeseen kerran istunnossa.
   - Se tarkistaa, riittääkö paneelissa etukäteen annettu lupa workflow'n käynnistämiseen.
2. **Tiivistyksen vaikutus** (jätetty pois vaiheen 1 jälkeen): noudattaako malli yhä vihjettä, kun keskustelu on tiivistetty? Jos ei, modi voisi toistaa vihjeen tiivistyksen jälkeen.
3. **Mallin ja effortin tikapuut** (tehty, katso alla):
   - useita malleja ja effort-tasoja vertailukohtaa vasten hakutehtävissä;
   - pääkeskustelun effort yksinkertaisissa tehtävissä.
4. **A/B-testi realistisilla tehtävillä** (tehty, katso alla): jakoon sopivat ja ei-sopivat, vihjeen kanssa ja ilman.
5. **Oikea työ** asetus päällä (jätetty pois vaiheen 4 jälkeen: asetusta ei ole).

**Säännöt jokaiselle vaiheelle:**
- Tehtävän kokonaiskustannus lasketaan (kierrokset ja lukeminen mukaan lukien), ei pelkkiä ajattelutokeneita.
- Oikeellisuus arvioidaan sokkona, ja jokainen tapaus ajetaan kahdesti.
- Jokaisella vaiheella on pysäytyssääntö, ja sen budjetti hyväksytään ennen ajoa.
- Testit ajetaan hiekkalaatikkokopiossa ilman etäpalvelinta ja ilman MCP-palvelimia.

Mitään ei julkaista, ellei mittaus osoita hyötyä laadun laskematta. Jos julkaistaan, se on asetus, oletuksena pois. Mallikohtainen kustannusnäkymä ei kuulu siihen.

### Mitä kantajatesti osoitti

**Miten se ajettiin.**
- Tämän repositorion kopiossa ilman etäpalvelinta ja ilman MCP-palvelimia, Claude Coden komentorivin kautta (`claude -p`), suurimmalla mallilla sen high-effort-asetuksella, vain luku -työkaluilla.
- Vihje oli yksi lyhyt kappale: jaa riippumattomat haut useista tiedostoista aliagenteille; pelkkä haku ja lukeminen pienellä mallilla matalalla effortilla; koodin arviointi tai muuttaminen keskikokoisella mallilla medium-effortilla; suuri malli vaikeaan päättelyyn; tee tehtävä, jota ei voi jakaa, itse.
- Neljä asetelmaa:
  - ei vihjettä;
  - vihje rivinä projektin ohjetiedostossa;
  - vihje liitettynä jokaiseen ihmisen kirjoittamaan kehotteeseen;
  - vihje liitettynä kerran istunnossa.
- Kahdenlaisia tehtäviä:
  - pieniä kuuden kehotteen istunnoissa: kolme hakua tiedostojen yli, kolme yhden tiedoston kysymystä;
  - kolme suurta tehtävää, jotka jakautuvat hyvin tiedostoittain, kukin omassa istunnossaan, vihjeen kanssa ja ilman, kahdesti. Ne olivat lähdekansion jokaisen viedyn funktion listaaminen, sen kartoittaminen, mitä kukin testitiedosto kattaa, ja 21 käännöstiedoston tarkistus puuttuvien avainten varalta.
- Etukäteen annettua lupaa workflow'n käynnistämiseen kokeiltiin käännöstehtävässä.
- **34 kutsua, $12.73 API-hinnoin.**

| Asetelma | Kutsut | Kutsut, jotka delegoivat | Aliagentit | Malli ja effort asetettu | Kustannus |
|---|---|---|---|---|---|
| pienet tehtävät, kaikki neljä asetelmaa | 20 | 0 | 0 | – | $4.00 |
| suuret tehtävät, ei vihjettä | 6 | 0 | 0 | – | $3.39 |
| suuret tehtävät, vihje jokaisessa kehotteessa | 6 | 2 | 9 | 9 / 9 | $3.15 |
| käännöstehtävä, workflow sallittu etukäteen | 2 | 2 | 2 | 2 / 2 | $2.20 |

**Mitä löysimme.**
- **Kun malli delegoi, se noudatti aina vihjettä.** Kaikki 11 aliagenttia käynnistettiin pienellä mallilla ja matalalla effortilla, kuten vihje sanoi. Aiemmissa lokeissa yksikään 346 aliagenttikutsusta ei asettanut mallia tai effortia.
- **Se delegoi harvoin.**
  - Pienissä tehtävissä ei koskaan. Se on perusteltu valinta: muutama haku vastasi niihin.
  - Suurissa tehtävissä se delegoi 2 kertaa 6:sta, eikä samalla tehtävällä: ensimmäinen ajo jakoi funktiolistan, toinen käännöstarkistuksen.
- **Delegointi maksoi tässä enemmän, ei vähemmän.** Kaksi delegoitua kutsua olivat 4% ja 22% kalliimpia kuin sama tehtävä ilman vihjettä (kahden ajon keskiarvo), ja hitaampia.
  - Yksi sisäinen hakuagentti toimii jo pienellä mallilla, joten sen asettaminen ei muuttanut mitään.
  - Jokainen aliagentti käynnistyy kylmänä, ja se maksoi enemmän kuin pienempi pääkonteksti säästi.
- **Vihjeen vaikutus kustannuksiin oli kohinan sisällä.**
  - Suurten tehtävien ensimmäinen ajo oli 27% halvempi vihjeen kanssa ja toisto 17% kalliimpi; molemmat yhdessä 7% halvempi.
  - Sama asetelma vaihteli 25–40% kahden ajon välillä.
- **Etukäteen sallittua workflow'ta ei koskaan käynnistetty.** Malli käynnisti sen sijaan yhden aliagentin. Siksi oletus pysyy tarjouksena: malli voi ehdottaa workflow'ta, ja ihminen käynnistää sen.
- **Vastaukset vastasivat toisiaan** jokaisessa parissa. Oikeellisuutta ei arvioitu tässä vaiheessa.

**Mitä se tarkoittaa.**
- Vihje kuljettaa mallin ja effortin aliagenteille, mitä mikään ei aiemmin tehnyt.
- Yhteen kehotteeseen mahtuvissa tehtävissä se ei laskenut kustannusta. Pienempi pääkonteksti voi kannattaa vain pitkässä istunnossa.
- Se on kysymys realistisilla tehtävillä tehtävälle A/B-testille (vaihe 4). Tiivistysvaihe (vaihe 2) jätettiin pois: näin harvinaisella delegoinnilla haalistuvaa vihjettä ei voinut mitata.

**Virheet.**
- **Kustannuslaskenta.** Testiajajamme laski ensin kunkin jatketun kutsun kustannuksen sellaisena kuin se raportoitiin. Se luku on istunnon juokseva kokonaissumma, joten budjetti näytti kuluneen $4:ssa ja ajaja pysähtyi etuajassa. Yksi asetelma ajoi vain kaksi kuudesta pienestä kehotteestaan. Korjattu: jokainen kutsu laskee nyt erotuksen.
- **Ennenaikainen johtopäätös.** Luimme ensimmäisen ajon 27% suuntauksena; toisto osoitti sen kohinaksi.

### Mitä tikapuut osoittivat

**Miten se ajettiin.**
- Samassa hiekkalaatikkokopiossa, kukin kysymys tuoreessa päättömässä istunnossa vain luku -työkaluilla, annetulla mallilla ja effortilla (`--model`, `--effort`). Mallit: Claude Haiku 5.5 (pieni), Sonnet 5.5 (keskikokoinen) ja Opus 5.5 (suuri).
- 20 hakukysymystä tästä repositoriosta (missä funktio on, mikä arvo on, mitä lista sisältää), kullakin koodia vasten tarkistettu vastausavain.
- 10 yksinkertaista pääkeskustelun tehtävää (funktion arvo syötteellä, tiedoston yhteenveto, pieni säännöllinen lauseke tai funktio).
- Jokainen kysymys kahdesti jokaisella asetuksella; vastaukset arvioitiin sokkona, kaikki kysymyksen vastaukset sekoitettuina yhteen.
- **360 ajoa ja 32 arviointia, noin $12.40.**

| Hakukysymykset | Pisteet | Kustannus ajoa kohden | Aika |
|---|---|---|---|
| Pieni malli, matala effort | 0.90 | $0.002 | 6 s |
| **Pieni malli, medium effort** | **0.95** | **$0.002** | 6 s |
| Keskikokoinen malli, matala effort | 0.95 | $0.024 | 6 s |
| Keskikokoinen malli, medium effort | 0.95 | $0.015 | 6 s |
| Suuri malli, matala effort | 1.00 | $0.051 | 8 s |
| Suuri malli, medium effort | 1.00 | $0.043 | 10 s |
| Suuri malli, xhigh effort (vertailukohta) | 1.00 | $0.053 | 12 s |

Yksinkertaisissa pääkeskustelun tehtävissä suuri malli sai 1.00 matalalla, medium- ja high-effortilla ja 0.95 xhigh-effortilla, jolla se teki yhden todellisen virheen. Medium oli halvin, 27% xhighia alempi.

**Mitä löysimme.**
- **Rajamme on halvin asetus, joka on 0.05:n sisällä vertailukohdasta.** Haussa se on pieni malli medium-effortilla: 97% halvempi ja kaksi kertaa nopeampi.
- **Kun pieni malli erehtyi, se erehtyi varmasti.** Epäsuoraan kysymykseen (missä paneeli ajaa komennon ikään kuin kirjoitettuna) se vastasi kahdesti, ettei se koskaan tee niin. Keskikokoisen mallin ohitukset olivat aukkoja, eivät virheitä: puuttuva funktio, väärä määrä. Missä varma virhe maksaa paljon, keskikokoinen malli on turvallisempi valinta, yhä 55–73% halvempi.
- **Effort ei vaikuttanut suureen malliin haussa.** Matala ja medium olivat yhtä tarkkoja kuin xhigh, vähemmillä kierroksilla ja vähemmällä ajalla. Niiden väliset kustannuserot (4–18%) ovat kohinan sisällä: asetus, joka ajetaan ensin, maksaa kehotteen välimuistin kirjoittamisesta.
- **Yksinkertaisissa pääkeskustelun tehtävissä xhigh-effort ei auttanut.**

**Mitä se tarkoittaa.** Halvempi malli hakuaaliagenteille ja matalampi effort säilyttivät laadun näissä kysymyksissä. Se on peruste seuraavalle vaiheelle, A/B-testille realistisilla tehtävillä. Jos sekin pitää, modin reititysasetus lähtisi näistä asetuksista. Se olisi oletuksena pois, kuten kaikki täällä. A/B-testi ei löytänyt säästöä: malli ei juuri koskaan delegoinut ([Mitä A/B-testi osoitti](#mitä-ab-testi-osoitti)).

**Virheet.**
- **Kaksi vastausavainta oli liian tiukkaa.** Ne rankaisivat perusteellisempia vastauksia: toinen nimesi toisen funktion, joka aivan oikein osallistuu päätökseen, toinen listasi myös koodiin jätetyn oletuksen. Ensimmäisessä arvioinnissa tämä asetti vertailukohdan 0.93:een, keskikokoisen mallin alle. Tarkistimme molemmat avaimet koodia vasten uudelleen, korjasimme ne (vanhat säilytetään) ja arvioimme nuo kaksi kysymystä uudelleen noin $0.20:llä. Avain ei saa sulkea pois toista oikeaa vastausta; "väärin jos" pitää nimetä vain todellinen virhe.

**Rajat.** Yksi pieni repositorio, lyhyitä kysymyksiä, kaksi ajoa asetusta kohden. Aliagentin käynnistämisen kustannus ei ole näissä luvuissa; kantajatesti mittasi sen.

### Mitä A/B-testi osoitti

**Miten se ajettiin.**
- Jokainen istunto tämän repositorion tuoreessa kopiossa tietämyskantoineen, ilman etäpalvelinta ja ilman MCP-palvelimia, `claude -p` -komennolla, suurella mallilla xhigh-effortilla: asetuksella, jota tämän työn on tarkoitus halventaa. Työkalut: lukeminen, kirjoittaminen, komentotulkki testejä varten ja aliagentit; ei workflow'ta.
- Kolme haaraa:
  - **ei vihjettä eikä reititystä** (vertailukohta);
  - **vihje jokaisessa ihmisen kirjoittamassa kehotteessa,** tikapuiden asetuksin: haku ja lukeminen pienellä mallilla medium-effortilla; koodin arviointi tai lukeminen, missä varma virhe maksaa paljon, keskikokoisella mallilla medium-effortilla; tehtävä, jota ei voi jakaa, tehdään pääkeskustelussa;
  - **modin reititys ilman vihjettä:** jos malli käynnistää aliagentin omasta aloitteestaan, testimodi asettaa sen mallin ja effortin sen tyypin mukaan (hakuagentit: pieni malli, yleiskäyttöiset agentit: keskikokoinen malli, molemmat medium-effortilla); muut agentit perivät.
- 10 tehtävää, kukin kahden tai kolmen kehotteen istunto, tämän repositorion todellisten pyyntöjen mukaan muotoiltuina:
  - 5 hyvin jakautuvaa, katselmointeja koko koodin yli: missä modi ajaa komennon tai prosessin ja mitä tapahtuu, kun jokin niistä epäonnistuu; 24 kielen säännöt; mitä tietämyskannan työkalut kirjoittavat; mitä testit kattavat; värit ja liike. Niiden vastaukset arvioitiin sokkona vastausavaimia vasten.
  - 5 yhtä asiaa muuttavaa: siirrä README:n osio, muuta englanninkielinen nimike, tickerin aikaväli, lisää testi, muuta unkarinkielinen nimike. Jokaisen istunnon jälkeen skripti tarkisti muutoksen, tyyppitarkistuksen ja jokaisen testin.
- Jokainen tehtävä kahdesti jokaisessa haarassa: **60 istuntoa.** Haarat vuorottelivat, joten kehotteen välimuisti ei suosinut yhtäkään. Kysymyksen kaikki kuusi vastausta arvioitiin yhdessä, sekoitettuina ja kirjaimin merkittyinä: 17 kysymyksellä oli avain.
- **$44.88 istunnoista ja noin $2.67 arvioinnista, yhteensä noin $47.60,** $80:n ehdottoman ylärajan alla.

| Haara | Kustannus | Istuntoa kohden | Vertailukohtaan nähden | Halvemmat tehtävät | Pisteet | Aliagentit | Pääkonteksti huipussaan |
|---|---|---|---|---|---|---|---|
| Ei vihjettä, ei reititystä | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Vihje jokaisessa kehotteessa | $15.14 | $0.76 | 4% kalliimpi | 5 / 10 | 0.97 | 1 | 59k |
| Modin reititys | $15.20 | $0.76 | 5% kalliimpi | 4 / 10 | 0.97 | 0 | 59k |

Pisteet laskevat yhteen sokkoarvioinnit ja koneelliset tarkistukset; 1.00 tarkoittaa, että kaikki on oikein.

**Mitä löysimme.**
- **Malli delegoi kerran 60 istunnossa.** Vihjeen kanssa, värien ja liikkeen katselmoinnin kolmannessa kehotteessa, se käynnisti yhden aliagentin keskikokoisella mallilla medium-effortilla, kuten vihje sanoi, $0.18:lla. Ilman vihjettä se ei delegoinut koskaan, joten reitityksellä ei ollut mitään reititettävää.
- **Kumpikaan haara ei ollut halvempi.** Molemmat maksoivat 4–5% enemmän kuin vertailukohta, ja kumpikin oli halvempi vain 4 tai 5 tehtävässä 10:stä. Tehtävä tehtävältä ero vaihteli 23% halvemmasta 33% kalliimpaan, molempiin suuntiin molemmissa haaroissa. Se on kantajatestin havaitsema kahden ajon välinen hajonta (25–40%), ei haaran vaikutus.
- **Laatu säilyi.** Jokainen koneellinen tarkistus meni läpi kaikissa 60 istunnossa. Sokkoarvioinnit erosivat haarojen välillä yhdellä tai kahdella puutteellisella vastauksella, mikä on arvioijan oman epäjohdonmukaisuuden sisällä (katso Virheet).
- **Pääkonteksti pysyi pienenä,** huipussaan 58–59k tokenia jokaisessa haarassa. Sitä, pitääkö delegointi pitkän istunnon kontekstin pienempänä, ei voitu nähdä: ei ollut suurta kontekstia eikä delegointia.

**Mitä se tarkoittaa.**
- Pysäytyssääntömme mukaan (vähintään 10% halvempi yhteensä ja vähintään 6 tehtävässä 10:stä, pisteet enintään 0.05 alemmat, yhtään koneellista tarkistusta rikkomatta) kumpikaan, vihje tai reititys, ei voita. **Mitään ei ole rakennettu,** eikä vaihetta 5, oikeaa työtä asetus päällä, ajeta: ei ole asetusta, jonka voisi kytkeä päälle.
- Tällaisessa työssä suuri malli päätti tehdä työn omassa kontekstissaan, ja vastaukset osoittavat sen olleen oikea ratkaisu. Säästö delegoinnin kautta vaatii delegointia, eikä lyhyt vihje saanut sitä aikaan.
- Tikapuiden havainto pätee jokaiselle, joka delegoi tarkoituksella: hakualiagentit pienellä mallilla medium-effortilla vastasivat lähes yhtä hyvin murto-osalla kustannuksesta.

**Virheet.**
- **Arvioijan muoto.** Neljä 17 arviointikutsusta ei antanut käyttökelpoista arviota: arvioija vastasi pelkkänä tekstinä pyydetyn rakenteen sijaan ja merkitsi vastaukset "Answer A" eikä "A". Ajajamme ei lukenut kumpaakaan, joten ensimmäinen raportti perustui 13 kysymykseen. Ajaja hyväksyy nyt molemmat, ja arvioimme nuo neljä uudelleen; hukatut kutsut maksoivat noin $1.
- **Arvioijan johdonmukaisuus.** Kaksi vastausta samaan kysymykseen, toinen vertailukohdasta ja toinen vihjeen kanssa, tekivät saman lipsahduksen: ne sanoivat, ettei mikään kirjoita `.gitignore`-tiedostoa, vaikka käyttöönotto lisää siihen rivin. Lopullinen arviointi merkitsi toisen puutteelliseksi ja hyväksyi toisen; aiempi, hylkäämämme yritys oli reputtanut toisen niistä. Yhden tai kahden vastauksen ero haarojen välillä on tämän kohinan sisällä.
- **Jako pääkeskustelun ja aliagenttien kesken.** Koeajo osoitti, että etualalla työskentelevä aliagentti ei aina kirjoita omia viestejään istunnon lokiin, joten pelkästä lokista laskettuna aliagenttien osuus voi jäädä liian pieneksi. Kokonaissumma oli oikein. Ajaja tallentaa nyt myös mallikohtaisen kustannuksen, jonka Claude Code raportoi lopuksi.

**Rajat.** Yksi repositorio, kymmenen tehtävää, kaksi ajoa kustakin, yksi malli yhdellä effortilla. Kahden tai kolmen kehotteen istunnot eivät ole pitkiä; pitkässä istunnossa tai suuremmissa tehtävissä malli saattaa delegoida useammin (kantajatestissä malli delegoi suurissa tehtävissä 2 kertaa 6:sta). Vihje kulki jokaisen kehotteen mukana; vihjettä kerran istunnossa ei kokeiltu, koska tämä jo toi tuskin lainkaan delegointia.
