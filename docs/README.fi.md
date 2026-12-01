# Agent Tree // Forge

**Näe kaikki. Hallitse jokaista agenttia. Kuluta vähemmän tokeneita.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#asennus)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#asennus)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#asennus)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#katso-se-toiminnassa)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#käyttö)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#miten-se-käyttäytyy)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#katso-se-toiminnassa)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#käyttö)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#tietämyskanta)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokenidieetti)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Claude Coden komentokeskus.*

Reaaliaikainen havainnointi · Vuorovaikutteinen agenttien hallinta · Natiivi päätteen integraatio

**Agent Tree // Forge** on [Claude Coden](https://claude.com/claude-code) modi (liitännäinen), joka lisää sen päätteeseen elävän sivupaneelin. Paneeli näyttää kaiken, mitä nykyinen istunto ajaa, yhtenä puuna: pääkeskustelun, jokaisen aliagentin ja workflow-ajon sekä advisorin kutsut. Jokaisella on mallinsa, effortinsa, tilansa, nykyinen työkalunsa ja kontekstin käyttönsä, ylätunnisteen alla, jossa on istunnon konteksti, käyttörajat ja kustannus.

**Mihin se kelpaa**

**Näe, mihin tokenisi menevät. Kuluta sitten vähemmän.**

Pitkässä Claude Code -istunnossa jokainen pyyntö maksaa uudelleen kaikesta, mitä se kantaa mukanaan: projektin ohjeista, työkalulistasta ja koko keskustelusta. Agent Tree // Forge näyttää, mihin rahat menevät, ja karsii sen, mitä ei tarvita.

| Ominaisuus | Mitä se säästi meille | Sen hinta |
|---|---|---|
| [Tietämyskanta](#tietämyskanta): pieni ydin; muun lukee vain tehtävä, joka sitä tarvitsee | **20% kustannuksista** viikon todellisessa työssä ($123 yhteensä $604:stä) | skillien ajot, kun käynnistät ne |
| [Tiivistys kynnyksellä](#tiivistys-kynnyksellä): 1M:n ikkunassa se tiivistää itsestään 50%:ssa | **15–18% pääkeskustelujen kustannuksista** oikeiden tallenteiden toistossa (yläraja) | tiivistelmäkutsu (meillä noin $0.41, 452k tokenista 17k:hon) |
| [Tokenidieetti](#tokenidieetti): painalluksesta se jättää pois sen, mitä projekti ei koskaan käytä | **noin 4.8k tokenia jokaisesta pyynnöstä**, meillä noin $9 viikossa | ei mitään: se ei kutsu mallia |

Nämä kolme karsivat pyynnön eri osia (ohjeita, keskustelua, työkalulistaa), joten ne toimivat rinnakkain, mutta niiden osuudet lasketaan eri kokonaisuuksista eivätkä ne summaudu yhteen. Luvut tulevat omasta työstämme, ja sinun lukusi voivat poiketa niistä: siksi tietämyskannan optimoija laskee ensin projektisi omasta työstä, kannattaako jako. Jokainen mittaus on julkinen, menetelmineen, kustannuksineen ja virheineen: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md).

**Näe ja ohjaa**
- **Mitä Claude tekee, reaaliajassa:** jokainen agentti, aliagentti ja workflow-ajo yhdessä puussa mallinsa, effortinsa, tilansa ja juuri nyt ajamansa työkalun kera.
- **Kulutus yhdellä silmäyksellä:** kontekstiikkuna, 5 tunnin ja 7 päivän käyttörajat nollausaikoineen, arvioitu kustannus ja advisorin kutsut.
- **Ohjaus paneelista:** vaihda istunnon malli, effort tai advisor, valitse, mitä uudet aliagentit saavat, siirrä käynnissä oleva agentti toiselle mallille, lähetä agentille viesti tai tiivistä painalluksella.
- **Jumiin jäänyt agentti:** `↻3` agentin vieressä, kun sama virhe on palannut kolme kertaa, jotta näet sen ennen kuin se polttaa lisää tokeneita.
- **Projektin ohjeet pysyvät ajan tasalla:** skillit, jotka itse työn pohjalta asettavat, tarkistavat ja kasvattavat tietämyskannan, jonka Claude Code lataa jokaiseen istuntoon.

**Missä ja millä**
- Claude Code 2.1.328 tai uudempi, sen päätekäyttöliittymässä, Windowsissa, macOS:ssä tai Linuxissa. Se toimii Claude Coden modi-API:lla, joka on varhaisessa käyttövaiheessa ja voi muuttua julkaisujen välillä.
- Paneeli kiinnittyy keskustelun viereen kokoruututilassa, kun pääte on riittävän leveä (noin 110 saraketta); muuten `/tree` avaa sen (katso [Paneeli ei näy?](#paneeli-ei-näy-kirjoita-tree)).
- Sen käyttöliittymä puhuu 24 kieltä. Se tulee scifi-ulkoasulla, Forge HUDilla, tai klassisella, valinnaisilla äänillä ja ilmoituksilla.

Se seuraa, eikä muuta mitään, ellet valitse jotakin paneelissa (Tokenidieetin pois jättämä työkalukin vain painalluksestasi). Se ei tee omia mallikutsuja: tietämyskannan skillit ja `/compact` ajetaan istunnossasi, kun painat niitä, kun modi tiivistää kynnyksellä (oletuksena päällä; yksi kytkin kytkee sen pois), tai, jollakin kahdesta oletuksena pois päältä olevasta asetuksesta, kun modi käynnistää skillin. Sen ainoa verkkokutsu on päivittäinen tarkistus omaa päivitystään varten, jonka voi kytkeä pois (katso [Päivitykset](#päivitykset) ja [PRIVACY.md](../PRIVACY.md)).

---

## Sisällysluettelo

- [Mitä uutta?](#mitä-uutta)
- [Katso se toiminnassa](#katso-se-toiminnassa)
- [Asennus](#asennus)
  - [Paneeli ei näy? Kirjoita `/tree`](#paneeli-ei-näy-kirjoita-tree)
- [Miten se käyttäytyy](#miten-se-käyttäytyy)
- [Ulkoasu ja ääni](#ulkoasu-ja-ääni)
- [Ilmoitukset Windowsissa](#ilmoitukset-windowsissa)
- [Käyttö](#käyttö)
- [Asetukset](#asetukset)
  - [Yleinen vai vain tämä istunto](#yleinen-vai-vain-tämä-istunto)
- [Päivitykset](#päivitykset)
- [Tietämyskanta](#tietämyskanta)
- [Tokenidieetti](#tokenidieetti)
- [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)
- [Tokenien optimointi](#tokenien-optimointi)
- [Kehitys](#kehitys)
- [Avainsanat](#avainsanat)
- [Tue projektia](#tue-projektia)
- [Lisenssi](#lisenssi)

---

## Mitä uutta?

Mitä kussakin versiossa muuttui, uusin ensin, on sivulla [RELEASE_NOTES.md](RELEASE_NOTES.fi.md). Oppaat tietämyskannan skilleihin, Tokenidieettiin ja kontekstin sivuun ovat myös hakemistossa [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md), [TOKEN_DIET.md](TOKEN_DIET.fi.md), [CONTEXT.md](CONTEXT.fi.md), sekä se, miten mittaamme niiden säästöt, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md).

## Katso se toiminnassa

**Video.** Lyhyt, englanniksi selostettu video näyttää agenttipuun työssä. Klikkaa kuvaa katsoaksesi sen YouTubessa. Tietämyskannalla, Tokenidieetillä ja kontekstin sivulla on kullakin oma videonsa omassa osiossaan alempana.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: agenttipuu, 1 minuutti 24 sekuntia"></a></p>

**Puu** (1:24). Jokainen agentti yhdessä puussa, otsikko, hyväksyntää odottava tai virheeseen jumiin jäänyt agentti, ohjaus paneelista, workflow-ajo.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD Clauden työskennellessä: ylätunniste malleineen, kontekstineen, rajoineen ja advisoreineen; agenttipuu, jonka linjoja pitkin komeetta kulkee; loki, joka kirjoittaa uusinta riviään"></p>

**Kun Claude työskentelee.** Ylätunniste tiivistää istunnon: mallin ja effortin, kontekstin täyttöasteen, käyttörajat ja advisorin. Sen alla jokainen agentti on rivi malleineen, nykyisine työkaluineen ja kontekstin käyttöineen, ja komeetta kulkee puun linjoja pitkin. Agentti, joka törmää yhä uudelleen samaan virheeseen, saa keltaisen `↻`:n ja määrän (tässä tutkija, `↻4 · sama virhe 4×`). Alareunan loki kirjoittaa sisään sen, mitä juuri tapahtui.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Valintapaneeli aukeaa ylätunnisteen alle: istunnon malli, käytössä oleva valaistuna"><br><b>Valintapaneelit.</b> <code>▾</code> avaa paneelin ylätunnisteen alle: istunnon mallin, effortin tai advisorin tai sen, mitä uudet aliagentit saavat. Valinta ajaa saman komennon, jonka kirjoittaisit (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), ja ylätunniste näyttää sen odottavana, kunnes se tulee voimaan.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Viestipaneeli paneelin alareunassa: effort-rivi ja agentille kirjoitettava viesti"><br><b>Viesti agentille.</b> Agentin rivin <code>✎</code> avaa viestipaneelin paneelin alareunaan. Käynnissä oleva agentti lukee viestin seuraavalla askeleellaan, ja valmistunut jatkaa sillä, kentän yllä valitulla effortilla.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Workflow-ajo yhtenä rivinä, sen agentit alla ja niiden tilojen joukkuepalkki"><br><b>Workflow-ajot.</b> Workflow-ajo on yksi rivi: sen nimi, sen agentit tiloittain laskettuina, sen aika ja niiden tilojen joukkuepalkki. Sen työskentelevät agentit riippuvat sen alla, ja rivin painallus näyttää ne kaikki.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Tyhjä puu, jossa tutka pyyhkäisee sanojen Ei vielä aliagentteja vieressä"><br><b>Tyhjä puu.</b> Kunnes ensimmäinen aliagentti käynnistyy, tutka pyyhkäisee tekstin “Ei vielä aliagentteja.” vieressä. Ylätunniste ja loki toimivat kuten aina.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Tietämyskannan sivu: mitä jokainen istunto lataa, viimeisimmän tarkistuksen arvio, skillien painikkeet ja asetukset; nopea tarkistus odottaa kierrosta, ajetaan ja muuttaa arvion tilaan jätä ennalleen"><br><b>Tietämyskannan sivu.</b> <code>t</code>, sitten <code>Tietämyskanta</code>: mitä jokainen istunto lataa, viimeisimmän tarkistuksen arvio ja mikä muuttui, painike jokaiselle skillille. Tässä <code>► nopea</code> odottaa Clauden kierroksen päättymistä, ajetaan, ja sen arvio muuttuu tilasta “siisti käsin” tilaan “jätä ennalleen”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokenidieetti: neljä uutta ehdotusta optimointisivulla, sitten sen sivu; palvelin ja työkalu jätetään pois, ja työkalu palautetaan"><br><b>Tokenidieetti.</b> <code>t</code>, sitten <code>Tokenidieetti</code>: mitä jokainen pyyntö kantaa ja mitä projekti ei koskaan käytä. Tässä optimointisivu näyttää <code>▲ 4 uutta</code>; sivulla MCP-palvelin ja sisäinen työkalu jätetään pois <code>► jätä pois</code> -painikkeella, ja työkalu palautetaan <code>↺ palauta</code> -painikkeella.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Käynnistysjakso: otsikko kirjoittuu sisään, järjestelmät raportoivat OK, sitten paneeli piirtyy esiin"><br><b>Käynnistys.</b> Kun paneeli avataan ensimmäisen kerran, Forge HUD käynnistyy: otsikko kirjoittuu sisään, järjestelmät raportoivat, sitten paneeli piirtyy esiin. Liike-asetus tai Claude Coden vähennetyn liikkeen asetus pysäyttää tämän ja jokaisen muun tehosteen.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Asennus

Päätteestä:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Istunnon sisällä:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Paneeli ei näy? Kirjoita `/tree`

Paneeli avautuu itsestään vain, kun istunto alkaa, Claude Coden kokoruututilassa, noin 110 saraketta leveässä tai leveämmässä päätteessä. Muualla mitään ei aluksi näy, ja se on odotettua:

- **Kirjoita `/tree` kehotteeseen.** Se avaa paneelin: keskustelun viereen leveässä kokoruutupäätteessä, muuten kehotteen yläpuolelle samalle riville. `/tree close` sulkee sen, ja `/tree` tuo sen takaisin.
- **Asensit sen juuri käynnissä olevan istunnon sisällä?** Aja ensin `/reload-plugins` tai käynnistä Claude Code uudelleen, jotta modi latautuu.
- **Ei `/tree`-komentoa?** Jos jokin toinen liitännäinen käyttää jo nimeä, modin komento on `/forge-tree`.
- **Avaa käynnistyksessä** (asetus, oletuksena päällä; `o` paneelissa tai `/config`) ratkaisee, avautuuko se itsestään lainkaan.

## Miten se käyttäytyy

Modi seuraa. Se muuttaa jotakin vain, kun valitset sen paneelissa:
- istunnon mallin, effortin tai advisorin (se ajaa `/model`, `/effort` tai `/advisor` puolestasi, ikään kuin kirjoitettuna);
- mallin ja effortin, jotka uudet aliagentit saavat, istunnolle;
- käynnissä olevan aliagentin mallin, sen seuraavasta pyynnöstä alkaen;
- viestin, jonka lähetät agentille paneelista, ja effortin, jolla se menee;
- modin omat asetukset sen asetussivulla (kuten `/config` asettaa ne);
- keskustelun tiivistyksen, kun vahvistat sen sen paneelissa (se ajaa `/compact`, ikään kuin kirjoitettuna; käynnissä oleva kierros pidättää sitä loppuunsa asti);
- tiivistyksen asettamallasi kynnyksellä, kun sen kytkin `Itse` on päällä (oletuksena päällä; pois kytkettynä tulee sen sijaan vihje; katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä));
- tietämyskannan skillin, sen sivun `►`:stä (se ajaa skillin, ikään kuin kirjoitettuna);
- projektin tietämyskannan käytännön (`AI/README.md`) kaksi asetusta: oppimistilan ja kokorajat, kumpikin varmuuskopion kanssa ensin.

Vain kolme asetusta antavat modin käynnistää jotakin itse: kaksi tietämyskannan skillin, molemmat oletuksena pois (katso [Tietämyskanta](#tietämyskanta)), ja yksi tiivistyksen, oletuksena päällä (katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)). Jokainen muu koukku välittää tapahtumansa eteenpäin muuttumattomana, samoin modin virhe.

## Ulkoasu ja ääni

Se tulee scifi-ulkoasulla, **Forge HUDilla**: otsikkopalkki tilavalolla, merkityt kiskot ryhmien välillä, LED-palkit, pääistunto violettina ytimenä puun juuressa, paneelit kulmasulkeissa, neonpaletti ja laivastonsininen levy tummalla teemalla. Ja se liikkuu: komeetta kulkee puun jokaista linjaa pitkin, ydin sykkii Clauden työskennellessä, uudet lokirivit kirjoittavat itsensä sisään, uuden agentin nimi materialisoituu, valmistunut välähtää, epäonnistunut vilkkuu häiriönä, paneelit avautuvat, pyyhkäisyviiva ohittaa, tutka pyyhkäisee tyhjää puuta, ja paneeli käynnistyy, kun se avataan ensimmäisen kerran. Klassinen ulkoasu on asetuksen päässä, ja Liike-asetus pysäyttää kaiken. Se voi myös soittaa **scifi-ääniä** tapahtumille: advisor-kutsu, agentin käynnistyminen, valmistuminen, epäonnistuminen tai odotus, kierroksen loppu, punainen hälytys, tiivistyksen kynnyksen saavuttaminen, paneelin käynnistyminen. Ne ovat oletuksena päällä, advisorin kutsua ja uuden agentin käynnistystä lukuun ottamatta; jokaisella on oma kytkimensä.

Se lähettää myös **ilmoituksia** Claude Coden oman ilmoituskanavan kautta, joten ne tavoittavat sinut päätteen ulkopuolellakin: kun agentti odottaa sinua, agentti tai workflow-ajo epäonnistuu, workflow-ajo valmistuu, päävastaus kehotteeseesi on valmis (ei kun pysäytit sen Esc:llä, eikä taustatehtävän herättämälle kierrokselle) tai punainen hälytys nousee. Yksi laji tulee enintään kerran 10 sekunnissa (Väli-asetus ilmoitussivulla: pois, 5, 10, 20, 30 tai 60 sekuntia); sillä välin tulleet yhdistetään seuraavaan. Claude-työpöytäsovelluksessa ilmoitus näkyy vain, jos et ole palannut istuntoon 20 sekunnin kuluessa (tai välin, kun se on lyhyempi); pääte näyttää sen heti, kuten sen ilmoituskanava sallii. Missä Claude Codella ei ole kanavaa päätteessä (esimerkiksi Windows Terminal), Windowsissa modi näyttää sen itse Windows-ilmoituksena (katso [Ilmoitukset Windowsissa](#ilmoitukset-windowsissa)). Ne ovat oletuksena päällä, ja jokaisella on oma kytkimensä; ilmoitussivu näyttää, miten viimeisimmälle kävi.

## Ilmoitukset Windowsissa

Claude Code lähettää ilmoituksen kanavan kautta, jonka sen asetukset nimeävät (`/config` → Notifications). Kun se on `auto`-tilassa, kanava ei löydä mitään Windows Terminalista, joten sellaisenaan ilmoitus ei näkyisi siellä. Siinä tapauksessa modi näyttää ilmoituksensa itse:

- **Windows-ilmoituksena**, Windows PowerShellin kautta, joka tulee Windows 10:n ja 11:n mukana (ei asennettavaa moduulia). Windows listaa sen nimellä **Windows PowerShell**, otsikolla `Agent Tree // Forge`.
- **Hiljaa**, koska modin omat äänet puhuvat sen puolesta (Ääni päällä).
- **Yksi lajia kohden** ilmoituskeskuksessa: uudempi korvaa vanhemman, joten ne eivät kasaudu.
- **Heti**: päätteessä ei ole "vain kun olet poissa", joten oletuskytkimillä jokaisen päävastauksen loppu tuo myös sellaisen. Minkä tahansa tapahtuman voi kytkeä pois ilmoitussivulla (`o`, sitten `Ilmoitustapahtumat`).
- **Vain siellä, missä Claude Codella ei ole kanavaa**: ei koskaan, kun kytkit ilmoitukset pois Claude Codessa, eikä kun valitsit siellä kanavan, kuten päätteen kellon.
- **Windows ratkaisee, näkyykö banneri**: Älä häiritse -tilassa tai kun Windows PowerShellin ilmoitukset on kytketty pois, se vain päätyy ilmoituskeskukseen.

Ilmoitussivu näyttää, miten viimeisimmälle kävi, otsikkonsa alla (`viimeksi: ✓ lähetetty Windows-ilmoituksena` tai miksi mitään ei näytetty), ja `►` siellä lähettää minkä tahansa tapahtuman testin heti.

## Käyttö

- Kokoruututilassa paneeli avautuu keskustelun viereen, kun istunto alkaa, jos pääte on riittävän leveä (noin 110 saraketta tai enemmän).
- Muuten tai sen sulkemisen jälkeen avaa se `/tree`-komennolla. Sulje se `/tree close`.
- Paina `ctrl+x tab` kohdistaaksesi paneelin. Sitten:
  - `↑` / `↓` liikkuvat paneelin painikkeiden välillä (agentin rivillä on kaksi tai kolme: rivi, `✎` ja käynnissä olevan agentin malli).
  - `Enter` tai napsautus avaa agentin tallenteen päänäkymässä.
  - `main`-rivi palaa keskusteluun.
  - `f` näyttää tai piilottaa valmistuneet agentit.
  - `l` näyttää tai piilottaa lokin. Sekä `f` että `l` muistetaan seuraaviin istuntoihin.
  - `o` avaa asetussivun: modin jokaisen asetuksen, kytkettävänä tai askellettavana painalluksella (`päällä`/`pois`, `− 5 +`), ja kielen. Valinnat menevät Claude Coden asetuksiin, kuten `/config` tallentaa ne, joka istuntoon. Sen `Äänitapahtumat ▸` -rivi avaa äänisivun: jokainen ääni `►`:llä kuultavaksi heti ja omalla kytkimellään. Sen `Ilmoitustapahtumat ▸` -rivi avaa ilmoitussivun: jokainen ilmoitus `►`:llä testin lähettämiseksi heti (ilmoitus kertoo, lähtikö se, ja minkä kanavan kautta) ja omalla kytkimellään.
  - `t` avaa optimointisivun, rivin jokaiselle tavalle käyttää vähemmän tokeneita. `Tietämyskanta` avaa tietämyskannan sivun (katso [Tietämyskanta](#tietämyskanta)) ja `Konteksti` kontekstin sivun: tiivistä nyt, ja kynnys, josta alkaen paneeli sanoo tiivistämisen kannattavan (katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)). Keltainen `▲` `t`:n vieressä kertoo, että jokin niistä kaipaa katsomista.
  - `h` avaa selitteen; se kertoo myös, miten paneeli suljetaan (`/tree close`) ja avataan uudelleen (`/tree`). Sivulla (asetukset, äänet, ilmoitukset, optimoinnit, tietämyskanta, konteksti) `h` avaa sen sivun oman ohjeen, joka selittää sen jokaisen rivin ja painikkeen.
  - Ohje tai sivu, joka on paneelia korkeampi, sivuttuu: `j` menee sivun alas, `k` sivun ylös, ja näppäinrivin yläpuolella oleva `▲  ▼  9–16 / 34` -rivi tekee saman. Mitään ei jätetä pois.
  - Sivuilla painettava on syaani: `►` ajaa jotakin heti, `●` merkitsee käytössä olevaa arvoa ja `○` toista, jonka painallus valitsee.
- `▾Opus 5.5 · ▾xhigh` toisella rivillä: paina mallia tai effortia valitaksesi toisen ylätunnisteen alla olevassa paneelissa. Paneeli ajaa `/model` tai `/effort` puolestasi, joten Claude Code tallentaa valinnan myös uusien istuntojen oletukseksi, kuten kun kirjoitat ne. Kunnes se on tullut voimaan, rivi näyttää sen odottavana (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: paina sitä valitaksesi advisorin (Fable, Opus, Sonnet) tai kytkeäksesi sen pois; paneeli ajaa `/advisor` puolestasi.
- `▾47%` kontekstirivillä: paina sitä tiivistääksesi keskustelun. Ylätunnisteen alla oleva paneeli kertoo, mitä tiivistys lukee, ja pyytää vahvistamaan (`► tiivistä nyt`); paneeli ajaa sitten `/compact` puolestasi. Kun Claude työskentelee, se odottaa kierroksen loppua (`‖ jonossa`), sitten rivi sanoo `tiivistää`. Kun konteksti on saavuttanut tiivistyksen kynnyksen, `▾` sykkii (katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)).
- `agentit  malli: ▾auto   effort: ▾auto`: mitä uudet aliagentit saavat, vain tämä istunto. Tässä valittu malli pätee sielläkin, missä Claude pyytää toista (ei forkkeihin, jatkettuihin ajoihin tai workflow-agentteihin). Tässä valittu effort kulkee mukana jokaisessa sen jälkeen käynnistyvien aliagenttien pyynnössä; jo työskentelevät agentit pitävät omansa. `/resume` tuo istunnon valinnan takaisin.
- `▾Haiku 5.5 · low` käynnissä olevan aliagentin rivillä: paina mallia vaihtaaksesi kyseisen agentin toiseen sen seuraavasta pyynnöstä alkaen (`auto` antaa sille takaisin sen oman). Uusi malli lukee agentin kontekstin uudelleen omalla hinnallaan. Rivin muu osa avaa yhä agentin tallenteen. Käynnissä olevan agentin effortia ei voi vaihtaa: Claude Code pitää tason, jolla sen ajo alkoi.
- `✎` agentin rivillä: kirjoita sille viesti. Kehystetty paneeli avautuu paneelin alareunaan, siinä effort, jolla lähetetään (`auto` pitää agentin oman), ja sen alla kolmen rivin kenttä, joka vierittyy (`↑` / `↓` liikkuvat siinä); `Enter` lähettää, `Shift+Enter` aloittaa uuden rivin, `×` sulkee. Käynnissä oleva agentti lukee sen seuraavalla pyynnöllään; valmistunut jatkaa sillä. Loki kirjaa jokaisen lähetetyn viestin; toimittamatta jäänyt pitää paneelin auki ja kertoo syyn. Mitä kirjoitit, säilyy, kun paneeli on suljettu.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` on workflow-ajo: yksi rivi koko ajolle, sen nimi, milloin se alkoi (missä on tilaa), kuinka monta agenttia se käynnisti ja missä ne ovat, sekä sen aika. Sen alla ovat työskentelevät, odottavat tai epäonnistuneet agentit; valmistuneet vain lasketaan. Paina riviä näyttääksesi kaikki sen agentit ja uudelleen taittaaksesi ne (`f` näyttää jokaisen ajon). Workflow-skriptin kuvaus on alapuolella olevalla rivillä. Loki kirjaa, kun ajo alkaa ja miten se päättyy, ei jokaista sen agenttia. Ajon agentit eivät ota viestiä eivätkä mallinvaihtoa: testissä yhdelle lähetetty viesti ei tavoittanut workflow'ta vaan käynnisti sen agentin toisen ajon sen jälkeen.
- `+ n lisää` puun alareunassa, missä paneeli ei mahduta jokaista agenttia: paina sitä selataksesi koko puuta, agentti rivillä, ylätunniste ja näppäimet paikoillaan. `▲` ja `▼` kääntävät sivua (jokainen sivu pitää edellisen viimeisen rivin), `×` palaa takaisin. Kun kaikki taas mahtuu (korkeampi paneeli, agentit valmistuvat), paneeli palaa itse.
- `▾en` ylärivin lopussa on paneelin kieli. Paina sitä (napsautus tai `ctrl+x tab`, nuolet ja `Enter`) ja valitse yksi 24:stä ylätunnisteen alle avautuvassa paneelissa: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Valinta säilyy joka istuntoon. Kunnes valitset, paneeli seuraa Claude Coden `language`-asetusta, sitten järjestelmän näyttökieltä, muuten englantia.

| Merkki | Merkitys |
|---|---|
| `⠹` | käynnissä (pyörivä merkki piirretään mallin värillä) |
| `✓` | valmis (vihreä) |
| `✗` | epäonnistui |
| `■` | pysäytetty (keltainen) |
| `◌` | käynnistyy (mallin värillä) |
| `‖` | odottaa |
| `○` | jouten (mallin värillä) |
| `◆` | advisor-kutsu (palvelimen työkalu; Claude päättää, milloin sitä kutsutaan). Heti kontekstirivin alla advisorin lohko näyttää sen mallin, kuinka monta kutsua pääistunto ja agentit tekivät, viimeisen kutsun (kuka, kuinka kauan sitten, kuinka kauan) ja kutsujen keskimääräisen keston |
| `◆2` | agentin vieressä: se kysyi advisorilta kahdesti |
| `ctx` | kontekstiikkunan osuus säänä, token-weatherin asteikko: ☀ <25% keltainen, ☁ <50% syaani, ☂ <75% sininen, ☇ <90% magenta, ↯ 90%+ punainen |
| `643.6k / 1M` | kontekstirivi: käytössä olevat tokenit ikkunan yli, kuten token-weatherin nauha ne kirjoittaa |
| `▾47%` | kontekstin osuus; paina sitä tiivistääksesi keskustelun (ajaa `/compact`, kun vahvistat); se sykkii, kun tiivistäminen kannattaa (tiivistyksen vihje) |
| `‖ jonossa` / `tiivistää` | pyytämäsi tiivistys, joka odottaa kierroksen loppua ja sitten ajaa; tietämyskannan skilli näyttää `‖ jonossa`, sitten pyörivän merkin, samoin |
| `▲ +23.7k` / `▼` | miten konteksti kasvoi tai pieneni viimeisen pääkierroksen aikana (tiivistys pienentää sitä) |
| `~` | kontekstin osuus on paikallinen arvio: heti käynnistyksen, `/resume`-, `/clear`- tai tiivistyksen jälkeen, kunnes ensimmäinen vastaus mittaa sen |
| `≈$` | asiakaspuolen kustannusarvio, ei lasku |
| `istunto` / `kaikki` | tilauksen käyttö, rivi ikkunaa kohden (istunnon 5 tuntia; viikon, joka laskee jokaisen mallin käytön): palkki ja käytetty osuus (vihreä, keltainen 60%:sta, punainen 90%:sta; molemmat ovat asetuksia), sitten milloin se nollautuu, paikallinen aika (toinen päivä nimellään: `perjantai 18:12`) ja kuinka kauan siihen (`nollaus 16:24 · 2h12min päästä`). Kapeat paneelit nimeävät ne `5h` ja `7pv`. Rivit ilmestyvät, kun vastaus on raportoinut rajat, ja vain tilauksella; istunnon alusta näkyvät viimeksi tunnetut, merkittyinä `~` (jo nollautuneet ikkunat jätetty pois), kunnes vastaus vahvistaa ne. `/resume` tai `/clear` säilyttää ne: ne ovat tilin, eivät istunnon |
| `▾en` | paneelin kieli; paina sitä valitaksesi yhden 24:stä |
| `▾Opus 5.5` / `▾xhigh` | istunnon malli ja effort; paina vaihtaaksesi ne (ajaa `/model` / `/effort`) |
| `→ Sonnet` | malli tai effort, jota paneeli pyysi, kunnes se on tullut voimaan |
| `◆ ▾Fable 5.2` | advisor; paina vaihtaaksesi sen tai kytkeäksesi pois (ajaa `/advisor`) |
| `agentit ▾auto` | mitä uudet aliagentit saavat, tämä istunto: niiden malli ja effort |
| `▾Haiku 5.5` | käynnissä olevan agentin rivillä: vaihda sen malli sen seuraavasta pyynnöstä alkaen |
| `▾→Sonnet` | käynnissä olevan agentin vaihto, kunnes pyyntö on lähtenyt sen mukana |
| `✎` | agentin mallin vieressä: lähetä sille viesti (valmistunut jatkaa) |
| `▣` | workflow-ajo, sen agentit alla, puun linjan värillä (punainen, kun epäonnistui); paina näyttääksesi kaikki sen agentit |
| `× 6  4✓ 1⠹ 1✗` | workflow-ajon agentit: kuinka monta se käynnisti, sitten kuinka moni on valmis (vihreä), työskentelee (mallin väri), epäonnistui (punainen); odottava `‖` ja pysäytetty `■` keltaisella |
| `▲  ▼  9–16 / 34  ×` | koko puu sivu kerrallaan, `+ n lisää` -painalluksen jälkeen: käännä sivua, mitkä rivit näkyvät kuinka monesta, takaisin |
| `▲  ▼  9–16 / 34` | paneelia korkeampi ohje tai sivu; `j` ja `k` kääntävät myös sivua |
| `►` | sivulla: ajaa jotakin heti (skilli, ääni, testi-ilmoitus, tiivistys) |
| `●` / `○` | sivulla: käytössä oleva arvo / toinen, jonka painallus valitsee |
| `▲` `t`:n vieressä | jokin optimointisivuista kaipaa katsomista: tietämyskanta (kokoraja ylitetty, työtä vaativa arvio, tiivistys, josta oppia), Tokenidieetti (uudet ehdotukset) tai konteksti (tiivistyksen vihje) |
| `↻3` agentin vieressä | sama virhe palasi 3 kertaa sen viimeisissä kutsuissa (Tokenidieetin silmukkamerkki; se vain seuraa) |
| `· high` | effort, istunnon ja jokaisen agentin mallin vieressä: low, med, high, xhigh, max (kapea paneeli: lo, md, hi, xh, mx) |

## Asetukset

Nämä asetetaan paneelin asetussivulla (`o`) tai `/config`-komennosta; molemmat tallentavat ne samalla tavalla. Ne ovat **yleisiä**: Claude Code pitää ne käyttäjäasetuksissasi (`~/.claude/settings.json`, kohdassa `pluginConfigs`), joka istuntoon ja jokaiseen projektiin. `--plugin-dir`-lipulla ajettu kopio pitää omansa (`forge-agent-tree@inline`), erillään asennetusta.

| Asetus | Oletus | |
|---|---|---|
| Avaa käynnistyksessä | päällä | Avaa paneeli, kun vuorovaikutteinen istunto alkaa |
| Forge HUD | päällä | Scifi-ulkoasu; pois: klassinen ulkoasu. Vaalealla tai ANSI-teemalla se pitää Claude Coden nimetyt värit eikä piirrä levyä |
| Liike | päällä | Pyörivä merkki Clauden työskennellessä; valo, joka kulkee kolmen solun tai pidempiä palkkeja pitkin, ja pulssi alas jokaista puun linjaa, jouten ollessakin. Claude Coden vähennetyn liikkeen asetus kytkee sen myös pois |
| Leveys | 56 | Sarakkeet, joita kiinnitetty paneeli pyytää; käsin vedetty leveys voittaa |
| Lokirivit | 5 | Kuinka monta lokiriviä paneeli näyttää (0–20; kapea näkymä enintään yhden); 0 piilottaa lokin |
| Rajat: keltainen alkaen | 60 | Osuus (%), josta istunnon tai kaikkien mallien palkki muuttuu keltaiseksi ja HUDin lamppu näyttää HUOMIO |
| Rajat: punainen alkaen | 90 | Osuus (%), josta se muuttuu punaiseksi ja lamppu näyttää KRIITTINEN; keltaista korkeampi |
| Ääni | päällä | Kaikki paneelin äänet kerralla; jokaisella tapahtumalla on oma kytkimensä äänisivulla: Agentti valmis, Agentti epäonnistui, Agentti odottaa, Vuoro valmis, Punainen hälytys, Tiivistys ja Käynnistys ovat päällä, Advisor-kutsu ja Agentti käynnistyi ovat pois. macOS soittaa ne itse, Windows PowerShellin kautta, Linux `paplay`- tai `aplay`-ohjelman kautta |
| Ilmoitukset | päällä | Kaikki ilmoitukset kerralla, Claude Coden ilmoituskanavan (`/config`) kautta; jokaisella tapahtumalla on oma kytkimensä ilmoitussivulla, kaikki päällä: Agentti odottaa, Virhe, Workflow valmis, Vuoro valmis, Punainen hälytys; ja siellä oleva Väli, oletuksena 10 sekuntia, on se, kuinka usein yksi laji tulee enintään. Teksti nimeää agentin, workflow-ajon tai kehotteesi alun. Windowsissa, missä Claude Codella ei ole kanavaa päätteessä, modi näyttää sen Windows-ilmoituksena PowerShellin kautta (katso [Ilmoitukset Windowsissa](#ilmoitukset-windowsissa)) |
| Rivi kehotteen yllä | päällä | Kun paneeli on suljettu, kehotteen yläpuolinen rivi lukee kuten token-weatherin, paneelin oman kontekstipalkin kanssa siellä, missä token-weather piirtää kaavionsa, ja työskentelevät agentit sen jälkeen: `☁ Pilvistä  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k edellinen kierros  ⠹ 2 käynnissä · 1 odottaa`. Kun token-weatherin oma rivi on myös paikalla, tämä pitää vain työskentelevät agentit |
| Automaattinen päivitys | päällä | Kerran päivässä marketplacesta asennettu kopio tarkistaa GitHubista uudemman version ja asentaa sen (katso [Päivitykset](#päivitykset)) |
| Tietämyskanta: Tarkistustapa | skripti | Miten tietämyskannan tarkistus laskee, kun sen sivu käynnistää sen: `skripti` (Node; tarkka, vähemmän tokeneita) tai `malli` (ei Nodea; enemmän tokeneita, epätarkempi). `pois` ei näytä sivulla tuoreita lukuja, vain viimeisimmän raportin, eikä automaatiota (katso [Tietämyskanta](#tietämyskanta)) |
| Tietämyskanta: Automaatio | päällä | Laskee tietämyskannan sivun luvut uudelleen käynnistyksessä, tietämyskannan tiedostoa muokanneen kierroksen jälkeen ja ajastimellaan; ongelma nostaa keltaisen `▲`:n `t`:n viereen. Se vain lukee tiedostoja eikä kuluta tokeneita |
| Tietämyskanta: Ajastin | 10 | Kun automaatio on päällä, se laskee myös aina näin monen minuutin välein (0, 5, 10 tai 30), jotta toisessa editorissa tehty muokkaus näkyy myös |
| Tietämyskanta: Autotarkistus | pois | Kun automaatio on päällä, uudesta ongelmasta modi käynnistää nopean tarkistuksen itse, kerran kutakin tietämyskannan tilaa kohden, kun Claude on jouten. Se kuluttaa tokeneita |
| Tietämyskanta: Auto-oppiminen | pois | Kun keskustelu on tiivistetty, modi käynnistää oppimisen itse kierroksen lopussa, kerran tiivistystä kohden. Se kuluttaa tokeneita |
| Tokenidieetti | päällä | Mittaa, mitä jokainen pyyntö kantaa ja mitä tämä projekti ei koskaan käytä, projektin paikallisista tallenteista; ei tokeneita (katso [Tokenidieetti](#tokenidieetti)) |
| Tokenidieetti: Silmukkamerkki | päällä | `↻n` agentin vieressä, kun sama virhe palasi n kertaa sen viimeisissä 40 kutsussa; se vain seuraa |
| Tokenidieetti: Jätä työkaluja pois | päällä | Ehdottaa työkaluja ja MCP-palvelimia, joita projekti ei koskaan käyttänyt; `► jätä pois` ottaa yhden pois tämän projektin istunnoista, `↺ palauta` tuo sen takaisin. Pois: mitään ei ehdoteta eikä jätetä pois |
| Tiivistys: Kynnys | 50 | Kierroksen lopussa tästä kontekstiikkunan osuudesta (%) alkaen paneeli sanoo, että tiivistäminen kannattaa: ylätunnisteen `▾` sykkii, ääni ja toast kerran. 20–90 5:n askelin, tai pois; ei koskaan ennen kuin konteksti on kasvanut 200k tokenia viimeisimmän pohjan yli (katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)) |
| Tiivistys: Itse | päällä | Kynnyksellä modi ajaa `/compact` itse kierroksen lopussa vihjeen sijaan; ei koskaan, kun aliagentti tai workflow-ajo työskentelee. Se maksaa tiivistelmäkutsun, ja yksityiskohtia katoaa |
| Tiivistys: Toast | päällä | Vihjeen toast, kerran jaksossa; ei yhtään, kun modi tiivistää itse. Sen ääni on äänisivulla (`Tiivistys`) |

### Yleinen vai vain tämä istunto

Mitä paneeli asettaa ja kuinka kauan se kestää:

| Säilyy | Mitä | Missä |
|---|---|---|
| **Yleinen**, joka istunto | yllä olevat asetukset | Claude Coden käyttäjäasetukset (`pluginConfigs`) |
| | paneelin kieli (`▾en`) | modin oma varasto |
| | istunnon malli (`▾Opus 5.5`), effort (`▾xhigh`) ja advisor (`◆ ▾Fable`) | Claude Coden asetukset: paneeli ajaa `/model`, `/effort` ja `/advisor`, jotka tallentavat ne uusien istuntojen oletuksiksi |
| | näkyvätkö valmistuneet agentit (`f`) ja loki (`l`) | modin oma varasto |
| | milloin viimeisin päivitystarkistus ajettiin (kerran päivässä, katso [Päivitykset](#päivitykset)) | modin oma varasto |
| **Tämä projekti** | tietämyskannan oppimistila ja kokorajat | projektin käytäntö, `AI/README.md`, jota tietämyskannan sivu muuttaa (varmuuskopion kanssa hakemistoon `AI/.kb/`); jokainen projektissa työskentelevä jakaa sen, kun se on commitoitu |
| | minkä tietämyskannan tilan modi on tarkistanut itse (Tietämyskanta: Autotarkistus) | modin oma varasto, projektikansion mukaan |
| | Tokenidieetin mittaus, työkalut, jotka jätit pois tai pidit | modin oma varasto, projektikansion mukaan |
| **Vain tämä istunto** | malli ja effort, jotka uudet aliagentit saavat (`agentit  malli: ▾auto   effort: ▾auto`) | modin oma varasto, istunnon mukaan: `/resume` tuo ne takaisin, uusi istunto alkaa `auto`-tilassa |
| | toiseen malliin vaihdettu käynnissä oleva aliagentti | kyseinen agentti, sen ajon ajan |
| | aliagentille viestin mukana lähetetty effort | kyseisen agentin seuraavat pyynnöt |
| | tiivistyksen asetukset, kun `Tämä istunto` on voimassa kontekstin sivulla (oletus) | istunnon tallenne: `/resume` tuo ne takaisin; uusi istunto alkaa kopiolla yleisistä |
| | avatut tai taitetut workflow-ajot, näytetty näkymä (puu, ohje, sivu) | istunnon loppuun asti |

## Päivitykset

Claude Code päivittää liitännäisiä marketplacesta vain siellä, missä kyseisellä marketplacella on automaattinen päivitys päällä, ja muille kuin viralliselle se on pois. Siksi modi tarkistaa itse:

- **Milloin:** kerran päivässä, kun vuorovaikutteinen istunto alkaa; se ei koskaan pidätä käynnistystä.
- **Miten:**
  1. `claude plugin list --json` kertoo sille asennetun version ja sen, tuliko se marketplacesta. Kansiosta (`--plugin-dir`) ajettua kopiota ei koskaan päivitetä.
  2. Yksi pyyntö lukee version repositorion `plugin.json`-tiedostosta GitHubissa.
  3. Vain kun tämä on korkeampi, se ajaa `claude plugin update forge-agent-tree@<marketplace>`.
- **Jälkeenpäin:** ilmoitus kertoo, että uusi versio on asennettu; `/reload-plugins` tai uudelleenkäynnistys lataa sen. Jos päivitys epäonnistuu, ilmoitus antaa komennon ajettavaksi käsin, eikä sitä versiota yritetä uudelleen.
- **Pois:** Automaattinen päivitys -asetus (asetussivu tai `/config`) tai jokin näistä asetettuna: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Yksityisyys:** mitä tarkistus lähettää ja kenelle, on sivulla [PRIVACY.md](../PRIVACY.md).

Claude Coden oman automaattisen päivityksen voi kytkeä päälle myös tälle marketplacelle: `/plugin` → Marketplaces → `forge-agent-tree` → ota automaattinen päivitys käyttöön.

## Tietämyskanta

Claude Code lataa projektin ohjetiedoston (`CLAUDE.md` ja sen tuomat tiedostot) jokaiseen istuntoon ja jokaiseen agenttiin, jonka se käynnistää. Modin mukana tulee neljä skilliä, jotka pitävät tuon tiedoston pienenä ja ajan tasalla:

- **`forge-kb-init`** asettaa pienen ytimen (`AGENTS.md`) aihetiedostojen karttoineen, jotka tehtävä lukee vain tarvitessaan niitä, sekä käytännön ja oppimissäännön. Se esittää muutaman kysymyksen, ehdottaa tiedostot ja kirjoittaa ne vasta hyväksyntäsi jälkeen. Se ei koskaan ylikirjoita.
- **`forge-kb-check`** tarkistaa koon, toistot, vanhentuneen tekstin, ristiriidat ja kuolleet viittaukset ja kertoo, jätetäänkö ennalleen, siivotaanko vai jaetaanko. Se vain lukee.
- **`forge-kb-learn`** säilyttää sen, mitä istunto opetti, tiukalla kynnyksellä ja todistein. Se kirjoittaa itse ja kirjaa lokiin tai ehdottaa ensin, kuten projektin käytäntö sanoo.
- **`forge-kb-optimize`** jakaa ytimen, missä se kannattaa: se arvioi ensin projektin omista viimeaikaisista tehtävistä, mitä ytimestä lähtee sitä vastaan, mitä tehtävät lukisivat takaisin, ja siirtää tekstin sanasta sanaan vain, missä tase kannattaa. Se jakaa myös kokorajansa ylittävät aihetiedostot, yhden tason verran ja osioittain, siivoaa sen, minkä tarkistus löysi, ja pyynnöstä käy läpi jokaisen rivin. Se kirjoittaa vasta hyväksyntäsi jälkeen, varmuuskopion kanssa.

Paina `t`, sitten `Tietämyskanta`. Sivu näyttää, mitä jokainen istunto lataa, viimeisimmän tarkistuksen arvion ja mikä on sen jälkeen muuttunut, painikkeen jokaiselle skillille sekä käytännön oppimistilan ja kokorajat. Kunnes tietämyskanta on asetettu, sen paikalla oleva `Aloitus`-lohko numeroi vaiheet ja merkitsee otettavan. Ajo on istuntosi tavallinen kierros ja kuluttaa tokeneita. Mikään ei ajeta itsestään, ellet kytke päälle jompaakumpaa kahdesta asetuksesta.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: tietämyskanta, 1 minuutti 19 sekuntia"></a></p>

**Tietämyskanta** (1:19). Init kysyy ja ehdottaa, tarkistus antaa arvionsa, työ täydentää kantaa, ja optimoija suunnittelee jaon.

Kaikki siitä, ensimmäisestä asetuksesta arvioihin, on sivulla [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md).

## Tokenidieetti

Jokainen pyyntö kantaa istunnon työkalut, listan työkaluista, jotka se voi ladata tarvittaessa, MCP-palvelimien ohjeet ja skillien listan, käyttääkö työ niitä vai ei. Tokenidieetti mittaa projektin omista istunnoista koneellasi, mitä kukin pyyntö kantaa ja mitä projekti ei koskaan käytä, tokeneina pyyntöä kohden ja viikon kustannuksena.

- **Työkaluja ja MCP-palvelimia,** joita yksikään istunto ei käyttänyt vähintään 10 istunnossa kahden viikon aikana, ehdotetaan: `► jätä pois` ottaa yhden pois tämän projektin istunnoista, `✕ pidä` lopettaa ehdotuksen, `↺ palauta` tuo yhden takaisin. Käynnissä oleva keskustelu pitää työkalunsa seuraavaan tiivistykseensä asti, joten sen välimuisti säilyy.
- **Silmukkamerkki:** `↻3` agentin vieressä, kun sama virhe palasi kolme kertaa sen viimeisissä kutsuissa. Se vain seuraa.
- **Ei mallikutsua, ei tokeneita, ei kirjoitettua tiedostoa.** Työpintaa, omia työkalujasi ja verkkoa ei koskaan ehdoteta.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokenidieetti, 1 minuutti 34 sekuntia"></a></p>

**Tokenidieetti** (1:34). Se, mitä jokainen pyyntö kantaa mukanaan mutta mitä projekti ei koskaan käytä: jätetään pois painalluksella ja palautetaan yhtä helposti.

Paina `t`, sitten `Tokenidieetti`. Kaikki siitä on sivulla [TOKEN_DIET.md](TOKEN_DIET.fi.md).

## Tiivistys kynnyksellä

Jokainen pyyntö lukee koko keskustelun kehotteen välimuistista. 1M:n ikkunassa keskustelu voi kasvaa satoihin tuhansiin tokeneihin ennen kuin Claude Code tiivistää sen itse (lähellä ikkunan rajaa tai noin tunnin joutilaisuuden jälkeen), ja jokainen pyyntö maksaa kaikesta siitä. Tiivistys jättää tilalle tiivistelmän, joten sen jälkeiset pyynnöt kantavat vähemmän.

- **Oletuksena itse:** kierroksen lopussa, kun konteksti on saavuttanut kynnyksen (oletuksena 50%), modi ajaa `/compact` itse, ilman ääntä tai toastia; loki kirjaa sen.
- **Vihje, kytkimellä:** kun `Itse` on pois, ylätunnisteen `▾` sykkii sen sijaan, kontekstin sivu kertoo, mitä tiivistäminen nyt säästää pyyntöä kohden, ja ääni ja toast tulevat kerran. Sinä päätät: sivun `Konteksti`-rivi tiivistää vahvistuksen jälkeen.
- **Vain kun se kannattaa:** ei koskaan ennen kuin konteksti on kasvanut 200k tokenia viimeisimmän pohjan yli (sen, mitä pyyntö kantoi heti viimeisimmän tiivistyksen jälkeen), ei koskaan yli 90%:n (Claude Coden oma tulee ensin), ei aliagentin tai workflow-ajon työskennellessä, eikä 10 minuutin sisällä viimeisimmästä tiivistyksestä. 200k:n ikkunassa tämä ei täyty juuri koskaan, ja siellä Claude Coden oma tiivistys riittää.
- **Yleinen tai tämä istunto:** asetukset ovat tämän istunnon omat (oletus) tai yleiset asetukset (`/config`). Istunto alkaa molemmat samanlaisina ja pitää ne `/resume`:n yli. Sivulla tehty muutos jää tähän istuntoon; jos haluat muuttaa niitä uusille istunnoille, valitse ensin `Yleinen` tai aseta ne komennolla `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: kontekstin sivu, 1 minuutti 4 sekuntia"></a></p>

**Kontekstin sivu** (1:04). Missä keskustelu on menossa, tiivistys kynnyksellä kierroksen lopussa tai pelkkä vihje.

Tiivistys maksaa tiivistelmäkutsun, ja yksityiskohtia katoaa: Claude saattaa lukea tiedostoja uudelleen. Paina `t`, sitten `Konteksti`. Kaikki siitä on sivulla [CONTEXT.md](CONTEXT.fi.md); miten hinnoittelimme sen oikeilla tallenteilla, sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md#tiivistys-kynnyksellä).

## Tokenien optimointi

Etsimme tapoja kuluttaa vähemmän tokeneita ilman huonompia vastauksia.

- **Tietämyskannan optimointi** pitää sen, minkä jokainen istunto lataa, pienenä: ydin ja aihetiedostot, jotka luetaan vain, kun tehtävä tarvitsee niitä. Asetus, tarkistus, oppiminen ja optimoija tulevat modin mukana (katso [Tietämyskanta](#tietämyskanta)); menetelmä toimii myös käsin.
- **Tokenidieetti** mittaa, mitä jokainen pyyntö kantaa ja mitä projekti ei koskaan käytä, ja jättää käyttämättömät työkalut pois painalluksesta (katso [Tokenidieetti](#tokenidieetti)).
- **Tiivistys kynnyksellä** tiivistää keskustelun heti, kun tiivistäminen kannattaa (oletuksena päällä), tai, kun tuo kytkin on pois, kertoo, milloin se kannattaa (katso [Tiivistys kynnyksellä](#tiivistys-kynnyksellä)).
- **Delegointivihjeet** ovat yhä tutkimusvaiheessa. Kun tehtävä voidaan jakaa, malli antaisi osia aliagenteille, kullekin osalle sopivalla mallilla ja effort-tasolla.

Dokumentoimme sen avoimesti: menetelmä, mittaukset, kustannukset ja virheet ovat sivulla [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fi.md).

## Kehitys

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Tiedostot:
- `hooks/register.tsx`: koukut.
- `hooks/model.ts`: tilanmuutokset puhtaina funktioina.
- `hooks/layout.ts`: paneeli sen sarakkeiden ja rivien mukaan mitoitettuina riveinä.
- `hooks/format.ts`: nimet, luvut ja leveydet; ajat paneelin kielellä.
- `hooks/words.ts` ja `hooks/langs-*.ts`: paneelin sanat sen jokaisella 24 kielellä.
- `hooks/update.ts`: päivittäinen päivitystarkistus puhtaina päätöksinä.
- `hooks/kb/`: tietämyskannan päätökset puhtaina funktioina, skillien skriptien ja paneelin jakamina.
- `scripts/`: skillien Node-sisäänkäynti (Node 22.18 tai uudempi); se vain lukee ja kirjoittaa tiedostoja.
- `skills/forge-kb-*/`: tietämyskannan skillit.
- `types/index.d.ts`: `$.state`-sopimus.

## Avainsanat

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

## Tue projektia

**Agent Tree // Forge** on kehitetty ja sitä ylläpidetään itsenäisesti, ja se tarjotaan ilmaiseksi.

Jos tämä liitännäinen säästää kehitysaikaasi, auttaa yritystäsi tai helpottaa päivittäistä työtäsi, harkitse tähden antamista repositoriolle GitHubissa ⭐.

- ⭐ [Anna repositoriolle tähti](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Jaa palautteesi ja kokemuksesi
- 🐛 [Ilmoita virheistä ja ehdota parannuksia](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Suosittele liitännäistä muille kehittäjille
- ☕ Harkitse sen jatkuvan kehityksen sponsorointia

Pelkkä GitHub-tähtikin on merkityksellinen tapa sanoa kiitos.

**Avoin lähdekoodi on vapaasti käytettävissä, mutta sen luominen ja ylläpito ei ole ilmaista.**

---

## Lisenssi

Apache-2.0
