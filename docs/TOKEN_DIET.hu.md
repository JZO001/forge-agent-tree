# Tokendiéta

> **Új a 0.2.0-ban.** Egy oldal a panelen, amely megméri, mit visz egy projekt minden kérése anélkül, hogy használná, felajánlja a projektben sosem használt eszközök kihagyását, és megjelöli azt az agentet, amely újra és újra ugyanabba a hibába fut. Csak a gépeden lévő fájlokat olvassa, modellt nem hív, és tokenbe sem kerül. Csak akkor változtat valamit, ha megnyomsz egy gombot az oldalán. A még el nem készült részeket az [Ami még nincs meg](#ami-még-nincs-meg) szakasz sorolja fel.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Videó: a Tokendiéta, 1 perc 34 másodperc"></a><br>Egy 1:34 hosszú videó, angol narrációval.</p>

A Claude Code minden kérése többet visz a beszélgetésednél: az eszközei leírását, az igény szerint betölthető eszközök listáját, az MCP-szerverek utasításait, a skillek listáját. Ennek nagy része arra az esetre van ott, ha szükség lenne rá. Egy adott projektben jó része soha nem kell.

A Tokendiéta megnézi, mit használtak valójában egy projekt munkamenetei, összeveti azzal, amit minden kérés visz, és megmutatja a különbséget: kérésenként tokenben és egy hét költségeként. Ahol a bizonyíték erős, felajánlja, hogy egy eszközt vagy egy MCP-szervert kihagy annak a projektnek a munkameneteiből.

Hogy hogyan mértük, és milyen más módokon próbáltunk tokent spórolni, azt a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#tokendiéta) írja le.

## Tartalom

- [Hová mennek a tokenek](#hová-mennek-a-tokenek)
- [Első lépések](#első-lépések)
- [Eszközök](#eszközök)
  - [A mérés](#a-mérés)
  - [Mikor javasol egy eszközt](#mikor-javasol-egy-eszközt)
  - [Kihagy, megtart, visszaad](#kihagy-megtart-visszaad)
  - [Ha mégis kell egy kihagyott eszköz](#ha-mégis-kell-egy-kihagyott-eszköz)
- [A hurokjel](#a-hurokjel)
- [A beállítások](#a-beállítások)
- [Előnyök és hátrányok](#előnyök-és-hátrányok)
- [Az oldal a panelen](#az-oldal-a-panelen)
- [Szabályok bizonyítékai](#szabályok-bizonyítékai)
- [Biztonság](#biztonság)
- [Költség és adatok](#költség-és-adatok)
- [Egy példa](#egy-példa)
- [Ami még nincs meg](#ami-még-nincs-meg)

## Hová mennek a tokenek

- **Minden kérés viszi a munkamenet eszközeit.** Egy beépített eszköz leírását, vagy egy igény szerint betöltött eszköznél egy sort az ilyen eszközök listájában; ugyanezt minden MCP-szerver eszközeinél; az MCP-szerverek utasításait; a skillek listáját; az egyéni agentek leírását.
- **A prompt-cache ezt olcsóvá teszi, nem ingyenessé.** A munkamenet első kérése után ezek a részek a cache-ből olvasódnak, a bemeneti ár töredékéért. Mégis minden kérésnél fizetni kell értük, és újra a cache-be íródnak, valahányszor egy munkamenet vagy egy agent indul, vagy a cache lejár. Minden subagent a saját példányát viszi.
- **A panel sosem nyúl egy futó beszélgetés eszközeihez.** Ha a beszélgetés közepén változnának az eszközök, az megtörné a cache-ét, ami többe kerül, mint amennyit spórol. Egy kihagyott eszköz a következő munkamenettől, vagy a beszélgetés következő tömörítésétől marad el, amikor a cache úgyis újraépül.
- **Egy második, kisebb forrás a beragadt kör:** egy agent, amely újra és újra ugyanazt a sikertelen parancsot futtatja. A panel megjelöli, hogy közbeléphess. Magától semmit nem tesz ellene.

## Első lépések

1. Nyisd meg a panel optimalizálások oldalát a `t` billentyűvel. A **Tokendiéta** sora mutatja a nem használt részt, például `~2.4k kérésenként fölösleges ▸`.
2. Nyomd meg a sort, hogy megnyíljon az oldala. Megnyitáskor újra mér; az első mérés néhány másodpercig tart.
3. Ennyi. Az oldal naponta egyszer magától mér, kicsivel egy interaktív indulás után, és jelzi, ha valamit érdemes megnézni: egy sárga `▲ 2 új` a soron, és egy `▲` a `t` mellett a fán.

Egy új projekt a `még kevés munkamenet: 1, 3 kell` szöveget mutatja, amíg három interaktív munkamenet nincs rögzítve, és semmit nem javasol, amíg az alább leírt bizonyíték össze nem gyűlik.

## Eszközök

### A mérés

- **Amit a munkamenet betölt**, azt maga a Claude Code adja: a munkamenet eszközlistáját és a kontextus bontását, mindkettőt helyben olvasva, API-kérés nélkül.
- **Amit a projekt használt**, az a Claude Code saját átirataiból jön erről a projektről, ezen a gépen: mely eszközök futottak, a fő beszélgetésben és minden subagentben, mely skillek indultak, mely agenttípusok.
- **Nem használt** az, amit a munkamenet betölt, de a legújabb 30 interaktív munkamenet egyike sem használt. Az oldal csoportonként mutatja, az eszközöket és az MCP-szervereket egyenként, a legnehezebbel kezdve:
  - **beépített eszközök** és **MCP-szerverek** (egy szerver csak akkor számít, ha egyik eszköze sem futott): ezek kihagyhatók;
  - **MCP-utasítások**, **skillek** és **agenttípusok**: egyelőre csak mérve.
- **A heti költség** a nem használt rész szorozva a fő beszélgetés utolsó hét napjának kéréseivel, a cache olvasási árán, plusz munkamenetenként egy cache-írás. Csak a fő beszélgetést számolja, így alsó becslés, és az oldal ezt jelzi is (`≥ $1.20 hetente · becslés`).
- Egy méretet, amelyet a Claude Code nem tételez, az oldal az eszköz nevéből becsül meg, és `~` jellel jelöl.

### Mikor javasol egy eszközt

Egy eszközt csak erős bizonyíték alapján javasol kihagyásra:

- **utolsó használata óta legalább 10 interaktív munkamenet, legalább 14 nap alatt** megvolt nélküle;
- egy ritkán használt, de nehezen nélkülözhető eszköz ennek háromszorosát kéri (`NotebookEdit`: 30 munkamenet 42 nap alatt);
- egy MCP-szervert egészben javasol, és csak akkor, ha egyik eszköze sem futott.

Az oldal kis nyilvántartást vezet minden beolvasott munkamenetről és minden eszköz utolsó használati napjáról, 60 napig. Így a bizonyíték több napot fedhet le, mint a 30 mért munkamenet, és egyetlen átiratot sem olvas be kétszer. Friss telepítésnél az első javaslat akkor jön, amikor 14 napnyi előzmény összegyűlt.

**Soha nem javasolja**, bármi legyen is a bizonyíték: a munkafelületet (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), a saját eszközeidet (`AskUserQuestion`, a terv mód, a feladatlista, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) és a webet (`WebFetch`, `WebSearch`). Ha ezek közül hiányozna egy eszköz, a munkamenet azonnal rosszabb lenne.

### Kihagy, megtart, visszaad

Minden javaslat alatt:

- **`► kihagy`**: kiveszi az eszközt, vagy az MCP-szerver minden eszközét, ennek a projektnek a munkameneteiből. A projekthez a panel saját tárolójában őrzi; fájlt nem ír, a gitben semmi nem változik.
- **`✕ megtart`**: megtartja, és az oldal többé nem javasolja. A `► kihagy` gombja megmarad, ha meggondolnád magad.
- **`► mindet kihagy`**: egy csoport neve mellett egyszerre kihagyja a csoport összes javaslatát.

A kihagyott eszközök a **Kihagyva** alatt látszanak, azzal, hogy kérésenként mennyit spórolnak, és mindegyik alatt egy **`↺ visszaad`** gombbal; a neve mellett a **`↺ mindet visszaad`** mindet visszahozza. A visszaadott eszköz visszatér, és onnantól megtartottnak számít.

**Mikor lép életbe:** a munkamenet eszközlistája azonnal változik, az oldal egy kapcsolójára is. Egy futó beszélgetés a már deklarált eszközeit a következő tömörítéséig megtartja, így a cache-e megmarad; egy csak listázott eszköz egy rövid, a modellnek szóló megjegyzéssel kikerül a listából. Egy új munkamenet már nélkülük indul.

### Ha mégis kell egy kihagyott eszköz

A munkamenet már nem kínálja, és a hívását indoklással elutasítja. Nyisd meg az oldalt, és nyomd meg a `↺ visszaad` gombot: a következő munkamenetben újra megvan. Az **Eszközök kihagyása** vagy az egész Tokendiéta kikapcsolása egyszerre minden eszközt visszaad. Ugyanígy a mod kikapcsolása vagy eltávolítása is: amit kihagyott, az csak addig érvényes, amíg a mod fut.

## A hurokjel

- **Mit számol:** minden agent utolsó 40 eszközhívását, a fő beszélgetését is. Hiba az a hívás, amely hibával végződött; az első árulkodó sora alapján ismeri fel, az elérési utakat, számokat és címeket elfedve, hogy ugyanaz a hiba felismerhető legyen.
- **Mi nem hiba:** egy általad elutasított engedély, egy megszakítás (Esc), és egy találat nélküli keresés (`grep`, `rg`, `findstr`, `diff`, `test` kimenet nélkül).
- **`↻3`**, sárgán, egy agent neve mellett: ugyanaz a hiba háromszor jött vissza az utolsó hívásaiban. A név alatti sor szavakkal is kimondja: `ugyanaz a hiba 3×`.
- **`beragadtnak tűnik`**: szigorúbb olvasat, amikor az ablak hosszú, sok fájlt szerkeszt újra és újra, gyakoriak a hibák, és jó részük ismétlődik.
- A fő beszélgetés jele a következő promptodnál nulláról indul.
- **Csak figyel.** Sosem állít le kört vagy agentet, és üzenetet sem küld. Jel neked, hogy nézd meg az agent átiratát, és lépj közbe.

## A beállítások

Mindhárom alapból be van kapcsolva, és mindhárom megtalálható a Tokendiéta oldalának tetején és a `/config`-ban.

| Beállítás | Alapérték | Mit tesz |
|---|---|---|
| Tokendiéta (`tokenDiet`) | be | Az egész oldal: a mérés, a javaslatok, a hurokjel. Kikapcsolva: semmit nem olvas és nem mér. |
| Hurokjel (`dietLoops`) | be | A `↻` egy agent mellett. |
| Eszközök kihagyása (`dietTools`) | be | A javaslatok és a gombjaik, és a kihagyott eszközök. Kikapcsolva: semmit nem javasol és nem hagy ki, és ami ki volt hagyva, visszajön. |

- **Kapcsold ki a hurokjelet**, ha a munkád szándékosan ismétel egy sikertelen parancsot, például egy hosszú hibakeresésnél, amely újra és újra ugyanazt a tesztet futtatja.
- **Kapcsold ki az Eszközök kihagyását**, ha a szervezeted kezeli a munkamenet eszközeit, vagy ha inkább egyáltalán nem változtatnál rajtuk. A mérés megmarad.
- **Kapcsold ki a Tokendiétát**, ha nem akarod, hogy a panel egyáltalán olvassa az átirataidat.

## Előnyök és hátrányok

| Amit nyersz | Amibe kerülhet |
|---|---|
| Kevesebb token minden kérésen és minden subagentben, olyan eszközökért, amelyeket a projekt sosem használ | Egy kihagyott eszköz, amelyet egy későbbi feladat használt volna: a munkamenet elutasítja a hívását, amíg vissza nem adod |
| Egy szám arra, mit visz a munkamenet, csoportonként, a saját munkádból | Az átiratokat a gépeden olvassa (neveket és darabszámokat őriz, a munka szövegét soha) |
| Egy jel, amikor egy agent újra és újra ugyanabba a falba ütközik | Egy jel ott is, ahol szándékosan ismételsz egy hibát (kapcsold ki) |
| Nincs modellhívás, nincs token, gombnyomás nélkül semmi nem változik | Az első javaslat csak kéthetes előzmény után |

## Az oldal a panelen

<p align="center"><img src="hud-diet.gif" width="440" alt="A Tokendiéta a Forge HUD-ban: négy új javaslat az optimalizálások oldalán, aztán a saját oldala; egy szerver és egy eszköz kimarad, az eszköz aztán visszakerül"></p>

- **Az optimalizálások oldalának sora:** `Tokendiéta   ~2.4k kérésenként fölösleges ▸`; mérés közben egy pörgő jel; `▲ 2 új` sárgán a még nem látott javaslatokért, és a `▸` lüktet, ha az oldalon semmi más nem lüktet.
- **A Tokendiéta oldala**, felülről:
  - a három kapcsoló, mindegyikhez egy magyarázó sorral;
  - **Eszközök:** `Itt nem használt` kérésenként tokenben, a heti becslés, a csoportok az eszközökkel és a szerverekkel egyenként, minden javaslat `► kihagy   ✕ megtart` gombokkal, egy megtartott `megtartva` jelzéssel, és a `► mindet kihagy` a javaslatot tartó csoportok neve mellett;
  - **Kihagyva**, mellette `↺ mindet visszaad`, mindegyik alatt `↺ visszaad`;
  - **Mérve:** a munkamenetek és a napok, amelyekre épül, és hogy mikor mért;
  - egy megjegyzés.
- **A fán:** `↻n` egy agent mellett, és egy `▲` a `t` mellett, amíg új javaslatok várnak.
- **A `h` az oldalon** megnyitja a súgóját, amely minden sort, jelet és gombot elmagyaráz.

## Szabályok bizonyítékai

A tudásbázis tanulása mostantól egy parancsról vagy a környezetről szóló szabályhoz **detektort** adhat, a tudásbázis felmérése pedig megszámolja, milyen gyakran került elő, teljesült vagy dőlt meg egy ilyen szabály a munkameneteidben. Azt a szabályt, amelynek a munkamenetek mostanában ellentmondtak, a tudásbázis oldalán `▲` jelöli. Ez a tudásbázis eszközeinek része: lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md#szabályok-bizonyítékai).

## Biztonság

Amit a Tokendiéta soha nem tesz:

- **modellt hív**, vagy tokent költ;
- **gombnyomás nélkül változtat bármin:** sosem hagy ki magától egy eszközt;
- **hozzányúl egy futó beszélgetés eszközeihez**, ami megtörné a cache-ét;
- **fájlt ír az eszközök miatt**, vagy hozzányúl a saját engedélyszabályaidhoz vagy a githez;
- **leállít egy kört vagy egy agentet**, vagy üzenetet küld neki;
- **kihagyja a munkafelületet, a saját eszközeidet vagy a webet.**

## Költség és adatok

- **Ingyenes.** Modellt nem hív.
- **Mit olvas:** a Claude Code átiratait arról a projektről, amelyben vagy, a `~/.claude/projects/` alatt (vagy a `CLAUDE_CONFIG_DIR` alatt), mindegyikből csak az utolsó olvasás óta keletkezett részt; a munkamenet eszközlistáját és kontextusbontását, mindkettőt helyben.
- **Mit őriz** a panel saját tárolójában ezen a gépen (`~/.claude/plugins/store/`): a legújabb 30 munkamenet mindegyikéről az általa használt eszközök, skillek és agenttípusok nevét és a napi kéréseit; az utolsó 60 nap nyilvántartását (minden munkamenet napját, minden eszköz utolsó használati napját); az utolsó mérést; amit kihagytál, megtartottál és láttál. A munkád szövegét soha.
- **Semmi nem hagyja el a gépedet.**
- **Az eltávolításhoz:** kapcsold ki a Tokendiétát; amit őriz, az a mod tárolójával együtt törlődik.

## Egy példa

Azon a gépen, ahol készült, egy projekt az első éles futáskor ezt mérte:

- nem használt, kérésenként: **~15.6k token**: 21 beépített eszköz (~3.6k), 15 MCP-szerver (~2.1k), 5 MCP-szerver utasításai (~2.2k), 46 skill (~7.7k);
- egy hét költsége a cache olvasási árán, csak a fő beszélgetésre: **legalább $13**;
- a mérés 362 MB átiratot olvasott be körülbelül két másodperc alatt.

Ezek egyetlen gép számai, példaként: a tieid a telepített eszközeidtől, MCP-szervereidtől és skilljeidtől függenek, és attól, hogyan dolgozol. A Tokendiéta mögötti mérések a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#tokendiéta) oldalon vannak.

## Ami még nincs meg

- **Skillek, MCP-utasítások vagy agenttípusok kihagyása:** csak mérve.
- **Hang vagy értesítés a hurokjelhez**, és egy kész üzenet egy beragadt agentnek: a saját munkameneteink visszajátszása túl kevés beragadt kört talált ahhoz, hogy indokolja őket, így csak a jel készült el.
- **A hibákból tanult környezeti tények** (például egy hiányzó program és a működő forma): tervben vannak, de a saját munkameneteinkben egyelőre túl ritkák ahhoz, hogy megépítsük.
- **Egy automatikus mód**, amely gombnyomás nélkül hagy ki egy eszközt: nincs tervben.
