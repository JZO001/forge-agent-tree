# Julkaisutiedot

## 0.2.1 (2026-11-30)

Kontekstin sivun oletukset, kaksi muutosta Tokenidieettiin sekä tietämyskannan suuret aihetiedostot.

- **Optimoija jakaa suuret aihetiedostot:** `► suunnitelma` ottaa nyt myös jokaisen kokorajansa ylittävän aihetiedoston ja jakaa sen osioittain, sanasta sanaan, samantasoisiin tiedostoihin; ytimen kartta nimeää jokaisen uuden tiedoston emotiedoston rivillä. Tiedosto, joka ei jakaudu, tiedosto, jonka jako jättäisi rajan yli, ja jako, jonka jätät pois, pidetään kokonaisina, eikä niitä ehdoteta uudelleen ennen kuin ne ovat kasvaneet kymmenesosalla. `plan` tiedoston polun kanssa suunnittelee sen uudelleen (katso [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md)).
- **Tarkistus vakiintuu yhden siivouksen jälkeen:** otsikot ja jaetun tiedoston alkurivi eivät enää ole toistoja, ja löydös, jonka siivous jättää tarkoituksella ennalleen, kirjataan ja jätetään arvion ulkopuolelle, kunnes sen teksti muuttuu.
- **Tietämyskantasivu kertoo, mitä se tekee:** optimoijan rivit mainitsevat aihetiedostojen jaon ja sen, että täysi läpikäynti vain muotoilee uudelleen; `► suunnitelma` sykkii kokorajansa ylittävän aihetiedoston kohdalla; ristiriita näkyy viimeisimmän tarkistuksen alla sinun ratkaistavanasi, ja kun se koskee käytännön oppimisriviä, sivu nimeää `Oppiminen`-rivin, joka ratkaisee sen. Clauden kierroksen aikana mikään sivulla ei syki.
- **Ydin ilman oppimissääntöä ei enää lukitse sivua:** ohjattu aloitus päättyy, kun on ydin käytäntöineen. Sininen rivi kertoo, että Claude oppii silloin vain pyydettäessä. Kun `write` ei kirjoittanut mitään, `► kirjoita` palaa vain kerran.

- **Tiivistys itsestään oletuksena:** kynnyksellä modi ajaa nyt `/compact` itse kierroksen lopussa (kontekstin sivun `Itse` on päällä). Kytke se pois, niin saat sen sijaan vihjeen. Tiivistys maksaa tiivistelmäkutsun, ja yksityiskohtia katoaa.
- **Tämän istunnon asetukset ovat oletuksena voimassa:** uusi istunto alkaa niin, että kontekstin sivulla on valittuna `Tämä istunto`, joten siellä tehty muutos jää siihen istuntoon. Jos haluat muuttaa asetuksia myös uusille istunnoille, valitse ensin `Yleinen` tai aseta ne komennolla `/config`.
- **Kontekstin sivun ohje** kertoo tämän.
- **Tokenidieetti pitäytyy projektin kansiossa:** kun asetusta muutettiin Clauden työskennellessä projektin alikansiossa, modi piti tätä alikansiota projektina. Silloin `Tokenidieetti`-sivu ei mitannut yhtään istuntoa eikä näyttänyt mitään pois jätettynä, ja pois jätetyt työkalut palasivat istuntoon, kunnes se käynnistettiin uudelleen. Modi pitäytyy nyt kansiossa, jossa istunto alkoi.
- **Tokenidieetti kerralla:** `Tokenidieetti`-sivulla ryhmän nimen vieressä oleva `► jätä kaikki pois` jättää pois kaikki ryhmän ehdotukset, ja `Pois jätetyt` -kohdan vieressä oleva `↺ palauta kaikki` tuo ne kaikki takaisin.
- **Videot:** neljä lyhyttä, englanniksi selostettua videota esittelee agenttipuun, tietämyskannan, kontekstin sivun ja Tokenidieetin. README ja kolme opasta linkittävät ne.

## 0.2.0 (2026-11-30)

Tietämyskannan skillit, optimointisivu, Tokenidieetti ja tiivistys paneelista.

- **Tietämyskannan skillit:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` ja `/forge-kb-optimize` perustavat, tarkistavat, kasvattavat ja jakavat ohjetiedostot, jotka Claude Code lataa jokaiseen istuntoon (ks. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fi.md)).
- **Optimointisivu** (`t`): rivi jokaiselle tekniikalle, tietämyskannalle, kontekstille ja Tokenidieetille, ja kukin avaa oman sivunsa.
- **Tietämyskantasivu:** mitä jokainen istunto lataa, viimeisen tarkistuksen tuomio, painike kullekin skillille, ohjattu aloitus uudelle tietämyskannalle, kunkin projektin omat kokorajat sekä asetukset, joilla tarkistus tai oppiminen ajetaan itsestään (oletuksena pois päältä, koska ne maksavat tokeneita).
- **Tokenidieetti:** se mittaa, mitä jokainen pyyntö kuljettaa ja mitä projekti ei koskaan käytä, ja jättää käyttämättömät työkalut ja MCP-palvelimet pois yhdellä painalluksella (`► jätä pois`, `↺ palauta`). Agentti, joka osuu yhä uudelleen samaan virheeseen, saa keltaisen `↻`-merkin ja lukumäärän (ks. [TOKEN_DIET.md](TOKEN_DIET.fi.md)).
- **Sääntöjen näyttö:** oppiminen kirjoittaa pienen tunnistimen jokaiselle lisäämälleen säännölle, ja tarkistus raportoi säännöt, joita viimeaikaiset istunnot rikkovat.
- **Tiivistys paneelista:** kontekstin osuuden edessä oleva `▾` avaa vahvistuksen, `► tiivistä nyt`.
- **Tiivistys kynnyksellä:** kontekstisivu näyttää, milloin tiivistys kannattaa. Oletuksena paneeli antaa vihjeen (`▾` sykkii, kerran ääni ja toast); kun kytkin on päällä, mod tiivistää itse vuoron lopussa. Asetukset voivat olla yleisiä tai vain tämän istunnon omia.
- **Jokaisella sivulla on oma ohjeensa,** ja jokainen ohje ja sivu, joka on paneelia korkeampi, sivuttuu näppäimillä `j` ja `k`.
- **Sivujen värit:** painettava on syaania ja sen merkki mukana; tulos saa värin sen mukaan, mitä se tarkoittaa.
- **Palkkien kulkeva valo** on palkin oman värin hyvin vaalea sävy, joten se erottuu paremmin.
- **Tiivistys havaitaan ilman `session.compact`-koukkua,** joten toisen lisäosan koukku tuohon tapahtumaan ei enää tuo ilmoitusta jokaisesta tiivistyksestä.
- **Oppaat** siirtyivät hakemistoon `docs/` ja on käännetty kaikille paneelin 24 kielelle, samoin README, jonka alussa on kielirivi; sivun ohje linkittää oppaansa paneelin kielellä.

## 0.1.1 (2026-11-23)

Korjauksia ensimmäisen julkaisun live-testistä sekä uusi kieli.

- **Teemanvaihdokset näkyvät HUDissa heti.** Ulkoasu (teema, vähennetty liike) luetaan joka sekunti, joten `/theme` värittää Forge HUDin uudelleen sekunnissa eikä enää enintään 10 sekunnissa.
- **Kehotteen yläpuolinen rivi** (kun paneeli on suljettu) kirjoitetaan uudelleen token-weatherin rivin jälkeen: säätä kuvaava sana, kontekstin osuus, sparkline ja viimeisen kierroksen muutos, ja kontekstipalkki token-weatherin raitojen tilalla. Kun token-weatherin oma rivi on näkyvissä, meidän rivimme väistyy; agenttien osa näkyy vain, kun jokin työstää tai odottaa.
- **Sivuttaminen näppäimistöllä pitää kohdistusrenkaan sivutuspainikkeissa.** `▼` toistuvasti painamalla sivu vaihtuu eteenpäin, `+ n lisää` päätyy kohtaan `▼`, eikä rengas enää hyppää rivin `✎`:hen tai näppäinriville.
- **Uusi asetus, Väli** (ilmoitussivu ja `/config`): aika kahden samanlajisen ilmoituksen välillä, `0`, `5`, `10` (oletus), `20`, `30` tai `60` s. Se oli kiinteä 30 s, mikä piti toisen "Vuoro valmis" -ilmoituksen pois liian kauan. Isännän pidätys seuraa väliä.
- **Pääkierroksen loppu ilmoittaa ja päästää äänen vain kierrokselle, jonka itse aloitit.** Esc:n painaminen tai taustatehtävän tai ajastetun kehotteen herätys päättää kierroksen hiljaa.
- **Työ, joka jatkuu `/clear`- tai `/resume`-komennon yli, ei enää katoa.** Käynnissä olevat workflow-ajot (kokonaisina, valmistuneine agentteineen) ja käynnissä olevat agentit siirtyvät uuteen puuhun.
- **Lupaasi odottava agentti näkyy nyt odottavana.** Moottorin lista ilmoittaa sellaisen agentin käynnissä olevaksi koko dialogin ajan, joten rivi piti pyörivän merkin. Nyt rivi näyttää keltaisen, vilkkuvan `‖`-merkin noin sekunnin kuluttua dialogin avautumisesta, ja mukana tulevat lokimerkintä, luotain ja "Agentti odottaa" -ilmoitus; vastattuasi rivi palaa työhön. Auto-tilassa luokittelijan päätökset eivät näytä odotusta.
- **Kroatia** (`hr`) liittyy kieliin: yhteensä 24.
- Julkaisutiedot (tämä tiedosto) ja ohjeen versiorivi.

## 0.1.0 (2026-11-20)

Ensimmäinen julkaisu.

- **Agent Tree // Forge** -sivupaneeli: istunnon agentit elävänä puuna, ylätunnisteineen (malli, effort, konteksti, rajat, advisor, tiimi), lokeineen ja näppäinriveineen.
- Valintapaneelit pääasialliselle mallille, effortille ja advisorille, uusille aliagenteille sekä käynnissä olevalle aliagentille; viestit aliagentille.
- Workflow-ajot yhtenä rivinä kukin, suljettuina tai avattuina; koko puu sivu kerrallaan.
- Forge HUD -ulkoasu liikkeineen sekä scifi-äänet.
- Ilmoitukset (henkilön oma kanava, Windows-ilmoitus siellä, missä Claude Codella ei sellaista ole), kullakin tapahtumalla oma kytkin.
- 23 kieltä, vaalea ja tumma teema, vähennetyn liikkeen kytkin.
- Valinnainen päivittäinen uuden version tarkistus, pois päältä Automaattinen päivitys -asetuksella.
