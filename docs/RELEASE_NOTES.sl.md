# Opombe ob izdajah

## 0.2.0 (2026-11-30)

Skilli baze znanja, stran optimizacij, Žetonska dieta in stiskanje s plošče.

- **Skilli baze znanja:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` in `/forge-kb-optimize` postavijo, pregledajo, razširjajo in razdelijo navodilne datoteke, ki jih Claude Code naloži v vsako sejo (glej [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sl.md)).
- **Stran optimizacij** (`t`): vrstica za vsako tehniko, bazo znanja, kontekst in Žetonsko dieto, vsaka odpre svojo stran.
- **Stran baze znanja:** kar naloži vsaka seja, razsodba zadnjega pregleda, gumb za vsak skill, voden začetek za novo bazo znanja, lastne omejitve velikosti vsakega projekta ter nastavitvi za samodejni pregled ali učenje (privzeto izklopljeni, saj stanejo žetone).
- **Žetonska dieta:** izmeri, kaj nosi vsaka zahteva, čeprav projekt tega nikoli ne uporabi, in neuporabljena orodja ter strežnike MCP izpusti na pritisk (`► izpusti`, `↺ vrni`). Agent, ki vedno znova naleti na isto napako, dobi rumeni `↻` in število (glej [TOKEN_DIET.md](TOKEN_DIET.sl.md)).
- **Dokazi za pravila:** učenje za vsako dodano pravilo napiše majhen detektor, pregled pa poroča pravila, ki jim zadnje seje nasprotujejo.
- **Stiskanje s plošče:** `▾` pred deležem konteksta odpre potrditev, `► stisni zdaj`.
- **Stiskanje ob pragu:** stran konteksta kaže, kdaj se stiskanje izplača. Privzeto plošča le namigne (`▾` utripa, enkrat se oglasi zvok in pojavi obvestilo); z vklopljenim stikalom mod stisne sam ob koncu kroga. Nastavitve so lahko globalne ali last te seje.
- **Vsaka stran ima svojo pomoč,** vsaka pomoč in stran, višja od plošče, pa se lista s `j` in `k`.
- **Barve strani:** kar je mogoče pritisniti, je cian s svojim znakom; rezultat dobi barvo tega, kar pomeni.
- **Tekoča svetloba trakov** je zelo svetel odtenek lastne barve traku, laže jo je videti.
- **Stiskanje se zazna brez kljuke na `session.compact`,** zato kljuka drugega vtičnika na ta dogodek ob vsakem stiskanju ne prinese več obvestila.
- **Vodniki** so se preselili v `docs/` in so prevedeni v vseh 24 jezikov plošče, tudi README, z vrstico jezikov na vrhu; pomoč strani povezuje vodnik v jeziku plošče.

## 0.1.1 (2026-11-23)

Popravki po živem preizkusu prve izdaje in nov jezik.

- **Spremembe teme dosežejo HUD takoj.** Videz (tema, zmanjšano gibanje) se bere vsako sekundo, zato `/theme` obarva Forge HUD v sekundi namesto do 10.
- **Vrstica nad pozivom** (ko je plošča zaprta) je prepisana po vrstici token-weather: beseda vremena, delež konteksta, sparkline in sprememba zadnjega kroga, s trakom konteksta namesto trakov token-weather. Kadar je na zaslonu lastna vrstica token-weather, naša stopi vstran; del agentov se kaže le, dokler kaj dela ali čaka.
- **Listanje s tipkovnico ohrani obroč fokusa na gumbih za listanje.** Ponavljajoči se pritisk na `▼` listi naprej, `+ še n` pristane na `▼`, obroč pa ne skoči več na `✎` vrstice ali vrstico tipk.
- **Nova nastavitev, Presledek obvestil** (stran obvestil in `/config`): čas med dvema obvestiloma iste vrste, `0`, `5`, `10` (privzeto), `20`, `30` ali `60` s. Bil je fiksnih 30 s, kar je drugo „Turn complete“ zadrževalo predolgo. Zadržek gostitelja sledi presledku.
- **Konec glavnega kroga obvesti in zvoči le za krog, ki ste ga začeli vi.** Pritisk na Esc ali prebuditev opravila v ozadju ali načrtovanega poziva konča krog tiho.
- **Delo, ki teče čez `/clear` ali `/resume`, ni več izgubljeno.** Tekoči zagoni workflowov (celi, z njihovimi končanimi agenti) in tekoči agenti se preselijo v novo drevo.
- **Agent, ki čaka na vaše dovoljenje, se zdaj kaže kot čakajoč.** Seznam pogona poroča tak agent kot tekoč skozi ves pogovor, zato je vrstica obdržala vrtavko. Zdaj vrstica okoli sekundo po odprtju pogovora pokaže rumeni, utripajoči `‖`, z vnosom v dnevniku, sonarjem in obvestilom „Agent čaka“, in ko odgovorite, se vrne k delu. V samodejnem načinu odločitve klasifikatorja ne kažejo čakanja.
- **Hrvaščina** (`hr`) se pridruži jezikom: skupaj 24.
- Opombe ob izdajah (ta datoteka) in vrstica različice v pomoči.

## 0.1.0 (2026-11-20)

Prva izdaja.

- Stranska plošča **Agent Tree // Forge**: agenti seje kot drevo v živo, z glavo (model, effort, kontekst, omejitve, advisor, ekipa), dnevnikom in vrstico tipk.
- Izbirne plošče za glavni model, effort in advisorja, za nove podagente in za tekočega podagenta; sporočila podagentu.
- Zagoni workflowov kot ena vrstica vsak, zloženi ali odprti; vse drevo po stran naenkrat.
- Videz Forge HUD z gibanjem in znanstvenofantastični zvoki.
- Obvestila (lasten kanal osebe, obvestilo Windows, kjer ga Claude Code nima), vsak dogodek s svojim stikalom.
- 23 jezikov, svetla in temna tema, stikalo za zmanjšano gibanje.
- Neobvezno dnevno preverjanje novejše različice, izklopljeno z nastavitvijo Samodejna posodobitev.
