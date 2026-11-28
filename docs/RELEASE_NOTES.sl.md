# Opombe ob izdajah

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
