# Julkaisutiedot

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
