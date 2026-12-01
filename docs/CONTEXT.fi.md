# Konteksti

> **Uutta versiossa 0.2.0.** Paneelin kontekstin sivu: keskustelun konteksti yhdellä silmäyksellä, tiivistys yhdellä painalluksella ja, kun konteksti on kasvanut niin suureksi, että tiivistäminen kannattaa, itse tiivistys, tai kytkimellä pelkkä vihje. Se lukee, mitä Claude Code raportoi istunnosta. Versiosta 0.2.1 lähtien sen automaattinen tila on oletuksena päällä: se ajaa `/compact`, tiivistelmäkutsun, joka maksaa tokeneita. Pois päältä kytkettynä sivu ei aja mitään tokeneita maksavaa, ellet vahvista tiivistystä.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: kontekstin sivu, 1 minuutti 4 sekuntia"></a><br>Video, kesto 1:04, englanninkielinen selostus.</p>

Jokainen Claude Coden lähettämä pyyntö kantaa koko keskustelun. Kehotteen välimuisti tekee jokaisesta tokenista halvan, mutta keskustelu luetaan uudelleen jokaisella pyynnöllä, joten pitkä keskustelu maksaa enemmän joka kierroksella. Tiivistys korvaa keskustelun tiivistelmällä, ja jokainen sen jälkeinen pyyntö kantaa vähemmän. Claude Code tiivistää itse vain lähellä kontekstiikkunan rajaa tai noin tunnin joutilaisuuden jälkeen. 1M:n ikkunassa tämä jättää pitkän jakson, jolla jokainen pyyntö maksaa useista sadoista tuhansista tokeneista.

Kontekstin sivu näyttää, missä keskustelu on, ja kertoo, milloin tiivistys säästäisi enemmän kuin maksaa. Miten hinnoittelimme sen oikeilla tallenteilla, on sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tiivistys-kynnyksellä).

## Sisällys

- [Mitä tiivistys tekee](#mitä-tiivistys-tekee)
- [Aloitus](#aloitus)
- [Miten se toimii](#miten-se-toimii)
  - [Kynnys ja pohja](#kynnys-ja-pohja)
  - [Milloin se odottaa](#milloin-se-odottaa)
  - [Vihje](#vihje)
  - [Itse](#itse)
- [Asetukset](#asetukset)
  - [Yleinen tai tämä istunto](#yleinen-tai-tämä-istunto)
- [Mitä voitat, ja milloin](#mitä-voitat-ja-milloin)
- [Paneelin sivu](#paneelin-sivu)
- [Riskit](#riskit)
- [Mitä se ei tee](#mitä-se-ei-tee)
- [Kustannukset ja data](#kustannukset-ja-data)

## Mitä tiivistys tekee

- **Jokainen pyyntö lukee koko keskustelun** kehotteen välimuistista. Claude Opus 5.5:llä välimuistista luku maksaa $0.20 miljoonalta tokenilta, joten 450k tokenin keskustelu maksaa noin $0.09 pyyntöä kohden pelkästään luettavaksi, ennen mitään työtä.
- **`/compact` lähettää keskustelun mallille kerran ja pyytää tiivistelmää.** Keskustelu jatkuu tiivistelmästä. Live-tarkistuksessamme 452 567 tokenia tiivistyi 48 sekunnissa 17 005 tokeniin, noin $0.41:llä.
- **Se, mitä pyyntö kantaa heti sen jälkeen, on pohja:** työkalut, ohjeet ja tiivistelmä. Tallenteissamme se oli 67–139k tokenia.
- **Tiivistyksellä on hintansa:** tiivistelmäkutsu, uusi pohja kirjoitettuna välimuistiin, odotus (tallenteidemme mediaanina 83 sekuntia) ja yksityiskohdat, jotka katoavat, joten Claude saattaa lukea tiedostoja uudelleen.
- **Claude Code tiivistää itse** lähellä ikkunan rajaa (93–97%:ssa tallenteissamme) ja noin tunnin joutilaisuuden jälkeen, juuri ennen kuin välimuisti vanhenee.

## Aloitus

Paina paneelissa `t`, sitten `Konteksti`. Mitään ei tarvitse asettaa: oletuksena paneeli tiivistää itse 50%:ssa, tämän istunnon omilla asetuksilla.

1. Sivun ensimmäinen rivi, `Konteksti`, näyttää osuuden ja tokenit. Paina sitä tiivistääksesi nyt: paneeli pyytää vahvistamaan (`► tiivistä nyt`).
2. Kynnyksellä paneeli ajaa `/compact` kierroksen lopussa; loki kirjaa sen.
3. Jos haluat päättää itse, kytke `Itse` pois: sen sijaan tulee vihje (toast, laskeva kellonsoitto, ylätunnisteen sykkivä `▾`), ja avaat sivun ja päätät.

Ylätunnisteessa kontekstin osuuden edessä oleva `▾` avaa saman vahvistuksen puusta.

## Miten se toimii

### Kynnys ja pohja

Jokaisen pääkierroksen lopussa paneeli lukee kontekstin, jonka Claude Code mittasi sille kierrokselle, ja vertaa sitä kohtaan:

- **Kohta** on suurempi kahdesta: kynnyksen osuus ikkunasta (oletuksena 50%) ja viimeisin pohja plus 200k tokenia.
- **Ei koskaan yli 90%:n:** siellä Claude Coden oma tiivistys tulee ensin, joten paneeli jättää sen sille.

Kolme esimerkkiä 78k tokenin pohjalla:

| Ikkuna | Kynnys | Kohta |
|---|---|---|
| 1M | 50% | 500k tokenia (kynnys) |
| 1M | 20% | 278k tokenia (pohja + 200k) |
| 200k | mikä tahansa | ei mitään: pohja + 200k on yli 90%:n, joten Claude Coden oma tiivistys riittää |

**Pohja** on ensimmäinen mitattu pyyntö tiivistyksen jälkeen. Kunnes tiivistys on nähty, se on istunnon ensimmäinen mittaus, enintään 100k tokenia (jatkettu tai uudelleen ladattu istunto mittaa ensin koko keskustelun). Tiivistyksen ja seuraavan pyynnön välillä pohjaa ei vielä ole: sivu sanoo `mitataan seuraavassa pyynnössä`.

### Milloin se odottaa

Paneeli päättää vain kierroksen lopussa, ja vain kun kaikki nämä pätevät:

- konteksti on mitattu, ei arvio `~`, jonka Claude Code antaa ennen vastausta;
- yksikään aliagentti tai workflow-ajo ei ole työssä: sen tulos tulisi jo tiivistettyyn keskusteluun;
- mikään tiivistys ei odota eikä ole käynnissä;
- viimeisimmästä tiivistyksestä on vähintään 10 minuuttia.

Siksi `Itse`-kytkimen kytkeminen päälle ei käynnistä mitään sellaisenaan: seuraavan vastauksen loppu ratkaisee. Kun konteksti on ohittanut kohdan, sivun `Seuraava`-rivi kertoo, mitä tulee: `kierroksen lopussa: tiivistys`, `kierroksen lopussa: vihje` tai `saavutettu`, kun vihje on jo tullut.

### Vihje

Kun `Itse` on pois, paneeli kertoo kerran jaksossa, eli seuraavaan tiivistykseen asti, tiivistämisen kannattavan:

- **toast:** `Konteksti 52 %: tiivistäminen nyt säästää ~$0.08 pyyntöä kohti · ▾ otsikossa`;
- **laskeva kellonsoitto** (`Tiivistys` äänisivulla);
- **ylätunnisteen `▾`** kontekstin osuuden edessä sykkii tiivistykseen asti;
- **kontekstin sivu** näyttää `Konteksti`-rivin osuuden keltaisena ja `▲`-merkin kanssa, ja sen alla `▲ tiivistäminen kannattaa: ~$0.08 vähemmän pyyntöä kohti`; optimointisivun `Konteksti`-rivi ja näppäinrivin `t` näyttävät myös `▲`:n.

Säästö on pohjan ylittävät tokenit mallin välimuistista lukemisen hinnalla. Se on arvio, ennen sitä, mitä tiivistys menettää.

### Itse

Kun `Itse` on päällä (oletus), paneeli ajaa kohdassa `/compact` itse kierroksen lopussa, ikään kuin olisit kirjoittanut sen. Toastia tai ääntä ei tule; loki kirjaa sen (`tiivistetty (auto · 45 %)`). Jos komento ei käynnisty, toast kertoo miksi.

## Asetukset

Kontekstin sivulla, sen tilan alla:

| Asetus | Oletus | |
|---|---|---|
| `Kynnys` | 50% | Ikkunan osuus, josta alkaen tiivistäminen kannattaa: 20%:sta 90%:iin 5:n askelin, tai pois. |
| `Itse` | päällä | Kohdassa paneeli ajaa `/compact` itse kierroksen lopussa vihjeen sijaan. Se maksaa tiivistelmäkutsun. |
| `Ääni` | päällä | Vihjeen kellonsoitto, kerran jaksossa. Myös äänisivu kytkee sen (`Tiivistys`). |
| `Toast` | päällä | Vihjeen toast, kerran jaksossa. |

Kun kynnys on pois, muut kolme odottavat: ne ovat himmennettyjä ja pitävät arvonsa. Kun `Itse` on päällä, ääni ja toast odottavat. Asetuksissa `/config` niiden avaimet ovat `compactAt`, `compactAuto`, `soundCompact` ja `compactToast`.

### Yleinen tai tämä istunto

Niiden yläpuolella oleva rivi, `Asetukset  ○ Yleinen  ● Tämä istunto`, valitsee, mitkä asetukset ovat voimassa tässä istunnossa:

- **Yleinen:** yllä olevat asetukset, samat jokaisessa istunnossa, kuten `/config` ne pitää. Täällä tehty muutos menee asetuksiin `/config`.
- **Tämä istunto:** istunnon omat, erillään asetuksista `/config`. Se on oletuksena voimassa (versiosta 0.2.1 lähtien), joten täällä tehty muutos jää tähän istuntoon.
- **Istunto alkaa molemmat samanlaisina**, otettuina yleisistä asetuksista sellaisina kuin ne silloin ovat, istunnon omien ollessa voimassa, ja pitää ne tallenteessaan: `/resume` jatkaa niillä. Toisessa istunnossa tehty muutos ulottuu uusiin istuntoihin vain, jos se meni yleisiin asetuksiin.

## Mitä voitat, ja milloin

Omien paikallisten tallenteidemme toisto hinnoitteli säännön ennen kuin se rakennettiin (menetelmä ja taulukot ovat sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tiivistys-kynnyksellä)):

- **50%:ssa** se säästi 15.2% pääkeskustelujen kustannuksista mittaamassamme repositoriossa ja lisäsi 18 tiivistystä ja 24 minuuttia odotusta 60 päivässä; kaikissa saman koneen projekteissa 17.5%.
- **40%:ssa** se säästi noin viisi prosenttiyksikköä enemmän, mutta noin puolitoistakertaisella määrällä tiivistyksiä ja odotusta (28 tiivistystä 18:n sijaan). Alle 40%:n säästö tuskin kasvaa.
- **Yksi tiivistys maksaa itsensä nopeasti takaisin pitkässä keskustelussa.** Live-tarkistuksessamme 452k tokenin pyynnön lukeminen maksoi noin $0.09 ja uuden 78k:n pohjan pyynnön noin $0.016. Tiivistys, noin $0.41, oli maksanut itsensä takaisin noin kuuden pyynnön jälkeen.

Se kannattaa eniten pitkissä keskusteluissa 1M:n ikkunassa, jotka jatkuvat tiivistyksen jälkeen. Se kannattaa vähän tai ei lainkaan lyhyessä keskustelussa, pian päättyvässä istunnossa tai 200k:n ikkunassa, jossa suojaehto pitää sen poissa. Ja se voi maksaa enemmän kuin säästää, kun työ tarvitsee juuri käsiteltyjä yksityiskohtia: pitkä virheenjäljitysketju, puolivalmis muutos moneen tiedostoon.

Toiston luvut ovat rahan osalta yläraja: se ei näe tiivistyksen jälkeen uudelleen luettuja tiedostoja, kadonneita yksityiskohtia eikä vastausten laatua. Kun ne painavat enemmän, kytke `Itse` pois: paneeli antaa silloin vain vihjeen.

## Paneelin sivu

Paina `t`, sitten `Konteksti`. Sivu ylhäältä alkaen:

| Rivi | Mitä se näyttää |
|---|---|
| `Konteksti` | Osuus ja tokenit suhteessa ikkunaan (`~` niin kauan kuin se on arvio), `▲` ja keltainen osuus 75%:sta alkaen tai vihjeen kanssa. Paina sitä tiivistääksesi, vahvistuksen jälkeen. Kun tiivistys odottaa tai on käynnissä: `‖ jonossa`, sitten `tiivistää`. |
| `▲ tiivistäminen kannattaa` | Vihjeen kanssa: mitä tiivistäminen nyt säästää pyyntöä kohden. |
| `Pohja` | Mitä pyyntö kantoi heti viimeisimmän tiivistyksen jälkeen, tai `mitataan seuraavassa pyynnössä`. |
| `Seuraava` | Missä kohta on (`alkaen ~500.0k`); kun konteksti on ohittanut sen, mitä kierroksen lopussa tulee; `Claude Coden oma, lähellä rajaa`, kun kohta on yli 90%:n. |
| `Viimeisin tiivistys` | Kuinka kauan sitten, kuka sen sitten aloittikin. |
| `Asetukset` | Mitkä asetukset ovat voimassa: `Yleinen` tai `Tämä istunto`. |
| `Kynnys`, `Itse`, `Ääni`, `Toast` | Voimassa olevat asetukset, kukin oman selitysrivinsä kanssa. |

`h` avaa sivun ohjeen, joka selittää jokaisen rivin; `t` palaa optimointisivulle.

## Riskit

- **Tiivistys poistaa yksityiskohtia.** Malli saattaa lukea tiedostoja uudelleen, kysyä uudelleen ja joskus tehdä virheen. Paneeli tiivistää oletuksena itse, ja sivun ohje kertoo, mitä se maksaa; kun työ tarvitsee yksityiskohtia, kytke `Itse` pois, niin saat sen sijaan vihjeen.
- **Odotus.** Tiivistys kestää noin 80 sekuntia. Se alkaa kierroksen lopussa, ja sillä välin kirjoittamasi viesti odottaa jonossa.
- **Vihje voisi alkaa nalkuttaa**, jos se tulisi usein. Pohjan suojaehto ja 10 minuutin väli harventavat sitä, ja se tulee kerran jaksossa.
- **Claude Code voi muuttaa omaa tiivistystään.** 90%:n katto ja pohjan mittaus eivät riipu siitä, miten se tiivistää.

## Mitä se ei tee

- **Useat kiinteät tasot.** Viimeisimmän pohjan suojaehto korvaa ne, missä tahansa ikkunassa.
- **Aliagenttien tiivistäminen.** Vain pääkeskustelu.
- **Tiivistäminen kierroksen aikana.** Vain kierroksen lopussa.
- **Claude Coden asetusten tai ympäristömuuttujien muuttaminen.** Sen omat asetukset ovat modin, asetuksissa `/config`.
- **Tiivistäminen joutilaana.** Sen Claude Code tekee itse, noin tunnin jälkeen.

## Kustannukset ja data

- **Sivu ei maksa mitään.** Se lukee käytön, jonka Claude Code raportoi istunnosta; ei mallikutsua, ei verkkokutsua.
- **Tiivistys maksaa tiivistelmäkutsun**, joka ajetaan istunnossasi ikään kuin kirjoitettuna: live-tarkistuksessamme noin $0.41, kun kontekstia oli 452k tokenia, Claude Opus 5.5:llä (API-hinnoin).
- **Mitä se tallentaa:** yleiset asetukset Claude Coden käyttäjäasetuksiin (`/config`) ja tämän istunnon kaksi asetusjoukkoa istunnon tallenteeseen modin omassa varastossa. Ei keskustelun tekstiä.
