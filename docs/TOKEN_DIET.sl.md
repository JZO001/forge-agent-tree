# Žetonska dieta

> **Novo v 0.2.0.** Stran na plošči, ki izmeri, kaj vsaka zahteva projekta nosi, ne da bi tega uporabila, ponudi izpust orodij, ki jih projekt nikoli ne uporablja, in označi agenta, ki vedno znova naleti na isto napako. Bere le datoteke na vašem računalniku, ne kliče nobenega modela in ne stane žetonov. Nekaj spremeni le, ko pritisnete gumb na njeni strani. Dele, ki še niso zgrajeni, navaja [Česa še ni](#česa-še-ni).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Žetonska dieta, 1 minuta 34 sekund"></a><br>Video dolžine 1:34 z angleško pripovedjo.</p>

Vsaka zahteva, ki jo pošlje Claude Code, nosi več kot vaš pogovor: opise njegovih orodij, seznam orodij, ki jih lahko naloži po potrebi, navodila strežnikov MCP, seznam skillov. Večina tega je tam za primer, da bo potrebno. V posameznem projektu veliko tega ni nikoli.

Žetonska dieta pogleda, kaj so seje projekta dejansko uporabile, primerja s tem, kar nosi vsaka zahteva, in pokaže razliko, v žetonih na zahtevo in kot strošek tedna. Kjer so dokazi močni, ponudi, da orodje ali strežnik MCP izpusti iz sej tega projekta.

Kako smo merili in katere druge načine varčevanja z žetoni smo poskusili, je na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#žetonska-dieta).

## Vsebina

- [Kam gredo žetoni](#kam-gredo-žetoni)
- [Prvi koraki](#prvi-koraki)
- [Orodja](#orodja)
  - [Meritev](#meritev)
  - [Kdaj se orodje predlaga](#kdaj-se-orodje-predlaga)
  - [Izpusti, obdrži, vrni](#izpusti-obdrži-vrni)
  - [Če izpuščeno orodje vendarle potrebujete](#če-izpuščeno-orodje-vendarle-potrebujete)
- [Znak zanke](#znak-zanke)
- [Nastavitve](#nastavitve)
- [Prednosti in slabosti](#prednosti-in-slabosti)
- [Stran plošče](#stran-plošče)
- [Dokazi za pravila](#dokazi-za-pravila)
- [Varnost](#varnost)
- [Stroški in podatki](#stroški-in-podatki)
- [Primer](#primer)
- [Česa še ni](#česa-še-ni)

## Kam gredo žetoni

- **Vsaka zahteva nosi orodja seje.** Opis vgrajenega orodja ali, pri orodju, naloženem po potrebi, vrstico na seznamu takih orodij; enako za orodja vsakega strežnika MCP; navodila strežnikov MCP; seznam skillov; opise lastnih agentov.
- **Predpomnilnik poizvedb to naredi poceni, ne brezplačno.** Po prvi zahtevi seje se ti deli berejo iz predpomnilnika po delčku vhodne cene. Plačajo se še vedno pri vsaki zahtevi in se znova zapišejo v predpomnilnik, kadar se zažene seja ali agent ali ko predpomnilnik poteče. Vsak podagent nosi svojo kopijo.
- **Plošča se nikoli ne dotakne orodij tekočega pogovora.** Spreminjanje orodij sredi pogovora bi pokvarilo njegov predpomnilnik, kar stane več, kot prihrani. Izpuščeno orodje velja od naslednje seje ali od naslednjega stiskanja pogovora, ko se predpomnilnik tako ali tako zgradi znova.
- **Drugi, manjši vir je zataknjen krog:** agent, ki vedno znova požene isti neuspešni ukaz. Plošča ga označi, da lahko posežete vmes. Sama ne naredi ničesar.

## Prvi koraki

1. S `t` odprite stran optimizacij. Njena vrstica **Žetonska dieta** kaže neuporabljeni del, na primer `~2.4k neuporabljenih na zahtevo ▸`.
2. Pritisnite vrstico, da odprete njeno stran. Ob odprtju znova meri; prva meritev traja nekaj sekund.
3. To je vse. Stran sama meri enkrat na dan, malo po interaktivnem zagonu, in pove, kdaj je kaj vredno pogleda: rumeni `▲ 2 novi` na vrstici in `▲` ob `t` na drevesu.

Nov projekt kaže `še premalo sej: 1 od 3`, dokler niso zabeležene tri interaktivne seje, in ne predlaga ničesar, dokler ni spodnjih dokazov.

## Orodja

### Meritev

- **Kaj seja naloži**, pride iz samega Claude Code: seznam orodij seje in razčlenitev njenega konteksta, oboje prebrano lokalno, brez zahteve na API.
- **Kaj je projekt uporabil**, pride iz Claude Codovih lastnih prepisov tega projekta na tem računalniku: katera orodja so tekla, v glavnem pogovoru in v vsakem podagentu, kateri skilli so bili zagnani, katere vrste agentov.
- **Neuporabljeno** je tisto, kar seja naloži, nobena od najnovejših 30 interaktivnih sej pa tega ni uporabila. Stran to kaže po skupinah, orodja in strežnike MCP posamično, najtežje prvo:
  - **vgrajena orodja** in **strežniki MCP** (strežnik šteje le, kadar ni tekel nobeno njegovo orodje): te je mogoče izpustiti;
  - **navodila MCP**, **skilli** in **vrste agentov**: za zdaj samo izmerjeno.
- **Strošek tedna** je neuporabljeni del krat zahteve glavnega pogovora v zadnjih sedmih dneh, po ceni branja iz predpomnilnika, plus en zapis v predpomnilnik na sejo. Šteje le glavni pogovor, zato je spodnja meja, in stran to pove (`≥ $1.20 na teden · ocena`).
- Velikost, ki je Claude Code ne razčleni, se oceni iz imena orodja in označi z `~`.

### Kdaj se orodje predlaga

Orodje se predlaga za izpust le ob močnih dokazih:

- **od njegove zadnje uporabe je brez njega minilo vsaj 10 interaktivnih sej v vsaj 14 dneh**;
- orodje, ki je redko, a ga je drago pogrešati, zahteva trikrat toliko (`NotebookEdit`: 30 sej v 42 dneh);
- strežnik MCP se predlaga v celoti in le, kadar ni tekel nobeno njegovo orodje.

Stran hrani majhen zapis vsake prebrane seje in zadnjega dne uporabe vsakega orodja, 60 dni. Dokazi lahko tako zajemajo več dni, kot jih je 30 sej, ki jih meri, in noben prepis se ne prebere dvakrat. Na novi namestitvi pride prvi predlog, ko se nabere 14 dni zgodovine.

**Nikoli se ne predlagajo**, ne glede na dokaze: delovna površina (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), vaša lastna orodja (`AskUserQuestion`, način načrtovanja, seznam nalog, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) in splet (`WebFetch`, `WebSearch`). Orodje, ki bi manjkalo s tega seznama, bi sejo takoj poslabšalo.

### Izpusti, obdrži, vrni

Pod vsakim predlogom:

- **`► izpusti`** vzame orodje ali vsa orodja strežnika MCP iz sej tega projekta. Za projekt se hrani v lastni shrambi plošče; nobena datoteka se ne zapiše, nič v gitu se ne spremeni.
- **`✕ obdrži`** ga obdrži, stran pa ga nikoli več ne predlaga. Njegov `► izpusti` ostane, če si premislite.
- **`► izpusti vse`**, ob imenu skupine, izpusti vse predloge skupine naenkrat.

Kar je izpuščeno, se kaže pod **Izpuščeno**, s tem, kaj prihrani na zahtevo, in z **`↺ vrni`** pod vsakim; **`↺ vrni vse`** ob tem imenu vrne vse nazaj. Vrnjeno orodje se vrne in od takrat ostane obdržano.

**Kdaj začne veljati:** seznam orodij seje se spremeni takoj, tudi stikalo na strani. Tekoči pogovor obdrži orodja, ki jih je že deklariral, do svojega naslednjega stiskanja, da njegov predpomnilnik zdrži; orodje, ki ga je le navedel, zapusti seznam s kratko opombo modelu. Nova seja se začne brez njih.

### Če izpuščeno orodje vendarle potrebujete

Seja ga ne ponuja več, klic zanj pa je zavrnjen z razlogom. Odprite stran in pritisnite `↺ vrni`: naslednja seja ga ima spet. Izklop **Izpusti orodja** ali cele Žetonske diete vrne vsa orodja naenkrat. Enako velja za izklop moda ali njegovo odstranitev: kar je izpustil, živi le, dokler teče.

## Znak zanke

- **Kaj šteje:** zadnjih 40 klicev orodij vsakega agenta, tudi glavnega pogovora. Napaka je klic, ki se je končal z napako, po njeni prvi povedni vrstici, s prikritimi potmi, številkami in naslovi, da se ista napaka prepozna.
- **Kaj ni napaka:** dovoljenje, ki ste ga zavrnili, prekinitev (Esc) in iskanje brez zadetkov (`grep`, `rg`, `findstr`, `diff`, `test` brez izpisa).
- **`↻3`**, rumeno, ob agentovem imenu: ista napaka se je v njegovih zadnjih klicih vrnila trikrat. Vrstica pod imenom to pove z besedami: `ista napaka 3×`.
- **`kot da je obtičal`**: strožje branje, kadar je okno dolgo, se veliko datotek ureja vedno znova, so napake pogoste in se njihov dober del ponavlja.
- Znak glavnega pogovora se začne znova ob vašem naslednjem pozivu.
- **Samo opazuje.** Nikoli ne ustavi kroga ali agenta in ne pošlje sporočila. Je znak, da pogledate agentov prepis in posežete vmes.

## Nastavitve

Vse tri so privzeto vklopljene in vse tri so na vrhu strani Žetonske diete ter v `/config`.

| Nastavitev | Privzeto | Kaj naredi |
|---|---|---|
| Žetonska dieta (`tokenDiet`) | on | Cela stran: meritev, predlogi, znak zanke. Izklop: nič se ne bere ali meri. |
| Znak zanke (`dietLoops`) | on | `↻` ob agentu. |
| Izpusti orodja (`dietTools`) | on | Predlogi in njihovi gumbi ter kar je izpuščeno. Izklop: nič se ne predlaga ali izpusti, kar je bilo izpuščeno, se vrne. |

- **Izklopite znak zanke**, kadar vaše delo namenoma ponavlja neuspešen ukaz, na primer dolga seja razhroščevanja, ki vedno znova požene isti test.
- **Izklopite Izpusti orodja**, kadar orodja seje upravlja vaša organizacija ali ko jih raje sploh ne bi spreminjali. Meritev ostane.
- **Izklopite Žetonsko dieto**, kadar ne želite, da plošča sploh bere vaše prepise.

## Prednosti in slabosti

| Kaj pridobite | Kaj lahko stane |
|---|---|
| Manj žetonov pri vsaki zahtevi in v vsakem podagentu, za orodja, ki jih projekt nikoli ne uporabi | Izpuščeno orodje, ki bi ga uporabila poznejša naloga: seja zavrne njegov klic, dokler ga ne vrnete |
| Številka za to, kar seja nosi, po skupinah, iz vašega lastnega dela | Prepisi se berejo na vašem računalniku (hranijo se imena in števila, nikoli besedilo dela) |
| Znak, ko agent vedno znova naleti na isto oviro | Znak tam, kjer namenoma ponavljate napako (izklopite ga) |
| Brez klica modela, brez žetonov, nič spremenjeno brez pritiska | Prvi predlog šele po dveh tednih zgodovine |

## Stran plošče

<p align="center"><img src="hud-diet.gif" width="440" alt="Žetonska dieta v Forge HUD: štirje novi predlogi na strani optimizacij, nato njena stran; strežnik in orodje sta izpuščena, orodje je vrnjeno"></p>

- **Vrstica strani optimizacij:** `Žetonska dieta   ~2.4k neuporabljenih na zahtevo ▸`; med merjenjem vrtavka; `▲ 2 novi` rumeno za predloge, ki jih še niste videli, njen `▸` pa utripa, kadar na strani ne utripa nič drugega.
- **Stran Žetonske diete**, od vrha:
  - tri stikala, vsako z vrstico o njem;
  - **Orodja:** `Tu neuporabljeno` v žetonih na zahtevo, ocena tedna, skupine z orodji in strežniki posamično, vsak predlog z `► izpusti   ✕ obdrži`, obdržan z `obdržano`, in `► izpusti vse` ob skupini s predlogi;
  - **Izpuščeno**, z `↺ vrni vse` ob njem in z `↺ vrni` pod vsakim;
  - **Izmerjeno:** seje in dnevi, na katerih temelji, ter kdaj je merila;
  - opomba.
- **Na drevesu:** `↻n` ob agentu in `▲` ob `t`, medtem ko čakajo novi predlogi.
- **`h` na strani** odpre njeno pomoč, ki razloži vsako vrstico, znak in gumb.

## Dokazi za pravila

Učenje baze znanja zdaj lahko pravilu o ukazu ali okolju da **detektor**, pregled baze znanja pa šteje, kako pogosto so se taka pravila v vaših sejah pojavila, držala ali bila izpodbita. Pravilo, ki so mu seje pred kratkim nasprotovale, je na strani baze znanja označeno z `▲`. To je del orodij baze znanja: glej [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md#dokazi-za-pravila).

## Varnost

Česa Žetonska dieta nikoli ne naredi:

- **ne kliče modela** in ne porabi žetona;
- **ne spremeni ničesar brez pritiska:** orodja nikoli ne izpusti sama;
- **ne dotakne se orodij tekočega pogovora**, kar bi pokvarilo njegov predpomnilnik;
- **ne zapiše datoteke za orodja**, ne dotakne se vaših lastnih pravil dovoljenj ali gita;
- **ne ustavi kroga ali agenta** in ne pošlje sporočila nobenemu;
- **ne izpusti delovne površine, vaših lastnih orodij ali spleta.**

## Stroški in podatki

- **Je brezplačna.** Ne kliče nobenega modela.
- **Kaj bere:** Claude Codove prepise projekta, v katerem ste, pod `~/.claude/projects/` (ali `CLAUDE_CONFIG_DIR`), le novi del vsakega od zadnjega branja; seznam orodij seje in razčlenitev konteksta, oboje lokalno.
- **Kaj hrani,** v lastni shrambi plošče na tem računalniku (`~/.claude/plugins/store/`): za vsako od najnovejših 30 sej imena orodij, skillov in vrst agentov, ki jih je uporabila, in njene zahteve na dan; zapis zadnjih 60 dni (dan vsake seje, zadnji dan uporabe vsakega orodja); zadnjo meritev; kar ste izpustili, obdržali in videli. Nikoli besedila vašega dela.
- **Nič ne zapusti vašega računalnika.**
- **Za odstranitev:** izklopite Žetonsko dieto; kar hrani, se odstrani z shrambo moda.

## Primer

Na računalniku, na katerem je bila zgrajena, je en projekt ob prvem živem zagonu izmeril:

- neuporabljeno, na zahtevo: **~15.6k žetonov**: 21 vgrajenih orodij (~3.6k), 15 strežnikov MCP (~2.1k), navodila 5 strežnikov MCP (~2.2k), 46 skillov (~7.7k);
- strošek tedna, po ceni branja iz predpomnilnika, samo glavnega pogovora: **vsaj $13**;
- meritev je prebrala 362 MB prepisov v približno dveh sekundah.

To so številke enega računalnika, podane kot primer: vaše so odvisne od orodij, strežnikov MCP in skillov, ki jih imate nameščene, ter od tega, kako delate. Meritve za Žetonsko dieto so na [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#žetonska-dieta).

## Česa še ni

- **Izpust skillov, navodil MCP ali vrst agentov:** samo izmerjeno.
- **Zvok ali obvestilo za znak zanke** in že pripravljeno sporočilo zataknjenemu agentu: ponovitev naših lastnih sej je našla premalo zataknjenih krogov, da bi to upravičila, zato je bil zgrajen le znak.
- **Dejstva o okolju, naučena iz napak** (na primer program, ki manjka, in oblika, ki deluje): načrtovano, a v naših lastnih sejah za zdaj preredko, da bi zanj gradili.
- **Samodejni način**, ki izpusti orodje brez pritiska: ni načrtovan.
